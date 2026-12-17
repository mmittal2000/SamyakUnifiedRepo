'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.61 (Gate 180) — Bolna fleet hardening release
 *
 *  1. Startup migration: every character varying(N) column of the Bolna tables → TEXT (no more
 *     "value too long for type character varying(40)"), + initiated_by_name / initiated_by_email, wa_kit_wamid,
 *     desk llm_tier, franchise ai_revived_at / ai_revived_temp, agent snapshots table. Advisory-locked, idempotent.
 *  2. Webhook authenticity: Bolna never sends our secret (no signing / auth header in its webhook docs), so a
 *     post-call webhook without the secret is accepted ONLY after GET https://api.bolna.ai/executions/{id} with our
 *     BOLNA_API_KEY confirms the execution belongs to one of the 4 verified agents; the authoritative execution then
 *     replaces the posted fields. Caller attribution is stamped on every webhook row after the response.
 *  3. CMD-only hard lock: POST /api/v12138/bolna/call-batch, GET batch-meta (drives the Bulk buttons), every
 *     Auto-Pilot toggle → 403 for everyone except CMD (Sub-Admins / Dev / Komal / staff included).
 *  4. Partner zero-paid-features firewall: Bolna / Voice AI / paid WhatsApp Cloud API sends / SMS / Public Enrichment
 *     → 403 for Partners (Arpita included) and for staff scoped only to non-Brand-Owned centers (Arpita's 4 JV
 *     centers included). Old-Lead AI Caller (Row 11) retired → 403 for everyone.
 *  5. 🤖 AI Nurture Pool (cold / stale franchise leads only) + Priya Auto-Pilot lock to that pool.
 *  6. 📞 AI Call Logs master table (GET /api/v12138/bolna/call-logs, 50 / page, server-side PG).
 *  7. ⚡ Sync & Tune All 4 Agents (POST /api/v12138/bolna/sync-all-agents) + 🩺 Live Health Check
 *     (GET /api/v12138/bolna/health-check). Canvas prompts / extractions are never rewritten: PATCH carries only the
 *     documented patchable keys; task-level tuning (endpointing, backchanneling, noise) re-sends the agent's own
 *     prompts unchanged, is snapshotted to PG first and rolled back automatically if the prompts come back different.
 * ============================================================================
 */

const crypto = require('crypto');

const VER_V12161 = 'v12.1.61';
const GATE_V12161 = 180;
const CMD_EMAIL_V12161 = ['mmittal', '2000', '@', 'gmail.com'].join('');
const LOCK_KEY_V12161 = 912161;
const PUBLIC_BASE_V12161 = 'https://portal.samyakinfotech.com';
const WEBHOOK_URL_V12161 = `${PUBLIC_BASE_V12161}/api/v12138/bolna/webhook`;
const INBOUND_LOOKUP_BASE_V12161 = `${PUBLIC_BASE_V12161}/api/v12138/bolna/webhook/inbound-lookup`;
const BOLNA_API_V12161 = 'https://api.bolna.ai';

const FLEET_V12161 = Object.freeze({
  franchise: Object.freeze({ desk: 'franchise', persona: 'Priya', label: 'Franchise Sales', agentId: 'e0e8596b-45ea-4456-910c-a44252534161', number: '+917965862944', outbound: true, endpointingMs: 800, defaultTier: 'STANDARD' }),
  student_lead: Object.freeze({ desk: 'student_lead', persona: 'Riya', label: 'Student Leads', agentId: '584e8aea-c204-40d0-8eec-6b74ae85d030', number: '+917965863100', outbound: true, endpointingMs: 800, defaultTier: 'VALUE' }),
  student_alumni: Object.freeze({ desk: 'student_alumni', persona: 'Meera', label: 'Alumni & Students', agentId: '135916e5-251c-4f6c-9a93-ef21958e6574', number: '+917965863044', outbound: true, endpointingMs: 800, defaultTier: 'VALUE' }),
  student_support: Object.freeze({ desk: 'student_support', persona: 'Ananya', label: 'Student Support', agentId: '6562f182-4d19-40b6-8627-9576376bd22b', number: '+917965863044', outbound: false, endpointingMs: 1100, defaultTier: 'STANDARD' })
});
const DESK_KEYS_V12161 = Object.freeze(Object.keys(FLEET_V12161));
const AGENT_TO_DESK_V12161 = Object.freeze(DESK_KEYS_V12161.reduce((m, k) => { m[FLEET_V12161[k].agentId] = k; return m; }, {}));
const LLM_TIERS_V12161 = Object.freeze({
  STANDARD: Object.freeze({ key: 'STANDARD', label: 'Standard $0.06/min', perMinUsd: 0.06 }),
  VALUE: Object.freeze({ key: 'VALUE', label: 'Value $0.04/min · Gemma 4 26B', perMinUsd: 0.04 })
});
const PRONUNCIATION_RULES_V12161 = Object.freeze([
  { word: 'Samyak', say_as: 'Samyak' },
  { word: 'NIELIT', say_as: 'नाइलिट' },
  { word: 'RS-CIT', say_as: 'R S C I T' },
  { word: 'TallyPrime', say_as: 'Tally Prime' },
  { word: 'LOI', say_as: 'L O I' },
  { word: 'PRP', say_as: 'P R P' },
  { word: 'MCA', say_as: 'M C A' },
  { word: 'Jaipur', say_as: 'Jaipur' }
].map(Object.freeze));
const LISTEN_FIRST_V12161 = Object.freeze({
  ambient_noise: true, ambient_noise_track: 'office-ambience', noise_cancellation_level: 75, voicemail: false,
  backchanneling: true, backchanneling_message_gap: 5, backchanneling_start_delay: 5
});
const CALLING_GUARDRAILS_V12161 = Object.freeze({ call_start_hour: 10, call_end_hour: 20 });
const NURTURE_EXCLUDED_STAGES_V12161 = Object.freeze(['hot', 'proposal', 'zoom', 'visit', 'loi', 'deal_done', 'dealdone', 'converted', 'closed_won', 'dnc', 'do_not_call', 'invalid', 'student_wrong_number']);
const NURTURE_STAGE_RE_V12161 = `(^|_)(${NURTURE_EXCLUDED_STAGES_V12161.join('|')})(_|$)`;
const NURTURE_TOP_N_V12161 = 25;
const NURTURE_PURPOSE_V12161 = 'AI_NURTURE';
const REVIVED_LABEL_V12161 = '🔥 AI Revived — HOT/WARM';
const KIT_RESEND_DAYS_V12161 = 7;

const BOLNA_TABLES_V12161 = Object.freeze(['samyak_v12138_bolna_calls', 'samyak_v12138_bolna_batches', 'samyak_v12138_bolna_config', 'samyak_v12149_bolna_desks', 'samyak_v12149_human_calls']);

function cleanStr(v) { return v == null ? '' : String(v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function compact(v) { return cleanLow(v).replace(/[^a-z0-9]/g, ''); }
function mobile10(v) {
  let d = cleanStr(v).replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  d = d.slice(-10);
  return /^[6-9]\d{9}$/.test(d) ? d : '';
}
function maskMobile(m) { const d = cleanStr(m).replace(/\D/g, ''); return d.length >= 4 ? `••••••${d.slice(-4)}` : ''; }
function safeHttps(u) { const s = cleanStr(u).slice(0, 1000); return /^https:\/\/[^\s"'<>]+$/i.test(s) ? s : ''; }
function clone(o) { return o == null ? o : JSON.parse(JSON.stringify(o)); }
function log(tag, obj) { try { console.log(`[Bolna Webhook] ${tag} ${JSON.stringify(obj || {})}`); } catch (_e) { /* never throw from logging */ } }
function logErr(tag, obj) { try { console.error(`[Bolna Webhook] ${tag} ${JSON.stringify(obj || {})}`); } catch (_e) { /* never throw from logging */ } }

// ---------------------------------------------------------------------------
// 1. Startup migration (pure SQL builders + runner)
// ---------------------------------------------------------------------------
const ADD_COLUMNS_V12161 = Object.freeze([
  `ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS initiated_by_name TEXT NOT NULL DEFAULT ''`,
  `ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS initiated_by_email TEXT NOT NULL DEFAULT ''`,
  `ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS wa_kit_wamid TEXT NOT NULL DEFAULT ''`,
  `CREATE INDEX IF NOT EXISTS idx_v12161_bolna_calls_created ON samyak_v12138_bolna_calls (created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_v12161_bolna_calls_exec ON samyak_v12138_bolna_calls (bolna_execution_id) WHERE bolna_execution_id <> ''`,
  `ALTER TABLE samyak_v12149_bolna_desks ADD COLUMN IF NOT EXISTS llm_tier TEXT NOT NULL DEFAULT ''`,
  `ALTER TABLE franchise_b2b_leads_v854 ADD COLUMN IF NOT EXISTS ai_revived_at TIMESTAMPTZ`,
  `ALTER TABLE franchise_b2b_leads_v854 ADD COLUMN IF NOT EXISTS ai_revived_temp TEXT NOT NULL DEFAULT ''`,
  `CREATE TABLE IF NOT EXISTS samyak_v12161_bolna_agent_snapshots (
     snapshot_id BIGSERIAL PRIMARY KEY,
     desk TEXT NOT NULL,
     agent_id TEXT NOT NULL,
     snapshot_json JSONB NOT NULL,
     taken_by TEXT NOT NULL DEFAULT '',
     reason TEXT NOT NULL DEFAULT '',
     created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`,
  `CREATE INDEX IF NOT EXISTS idx_v12161_agent_snapshots ON samyak_v12161_bolna_agent_snapshots (agent_id, created_at DESC)`
]);

function varcharColumnsSqlV12161() {
  return `/*q:v12161-varchar-cols*/ SELECT table_name, column_name, character_maximum_length AS len FROM information_schema.columns
    WHERE table_schema = current_schema() AND table_name = ANY($1::text[]) AND data_type = 'character varying' ORDER BY table_name, ordinal_position`;
}
function quoteIdent(s) { return `"${String(s).replace(/"/g, '""')}"`; }
function alterToTextSqlV12161(table, column) {
  if (!BOLNA_TABLES_V12161.includes(table)) throw new Error('table not in the Bolna allow-list');
  return `ALTER TABLE ${quoteIdent(table)} ALTER COLUMN ${quoteIdent(column)} TYPE TEXT`;
}

const MIGRATION_STATE_V12161 = { ran: false, at: null, altered: [], failed: [], remaining: null, addColumnErrors: [], seeded: [] };

async function runMigrationV12161(pool) {
  if (!pool) return MIGRATION_STATE_V12161;
  try { await require('./samyak_v12138_bolna_franchise_engine').ensureBolnaTablesV12138(pool); } catch (_e) { /* base tables may already exist */ }
  let client = null;
  try {
    client = await pool.connect();
    const got = await client.query('SELECT pg_try_advisory_lock($1) AS ok', [LOCK_KEY_V12161]);
    if (!(got.rows && got.rows[0] && got.rows[0].ok)) { MIGRATION_STATE_V12161.note = 'another instance holds the migration lock'; return MIGRATION_STATE_V12161; }
    try {
      const cols = (await client.query(varcharColumnsSqlV12161(), [BOLNA_TABLES_V12161])).rows || [];
      for (const c of cols) {
        try {
          await client.query('BEGIN');
          await client.query(`SET LOCAL lock_timeout = '5s'`);
          await client.query(alterToTextSqlV12161(c.table_name, c.column_name));
          await client.query('COMMIT');
          MIGRATION_STATE_V12161.altered.push(`${c.table_name}.${c.column_name}(${c.len})`);
        } catch (e) {
          await client.query('ROLLBACK').catch(() => {});
          MIGRATION_STATE_V12161.failed.push({ column: `${c.table_name}.${c.column_name}`, error: cleanStr(e && e.message).slice(0, 200) });
        }
      }
      for (const stmt of ADD_COLUMNS_V12161) {
        await client.query(stmt).catch((e) => MIGRATION_STATE_V12161.addColumnErrors.push(cleanStr(e && e.message).slice(0, 160)));
      }
      // Desk defaults: LLM tier + the verified 3-number fleet where the number is still blank (never overwrites CMD values).
      for (const k of DESK_KEYS_V12161) {
        const f = FLEET_V12161[k];
        const r = await client.query(`UPDATE samyak_v12149_bolna_desks SET llm_tier = $2 WHERE desk_key = $1 AND COALESCE(llm_tier, '') = '' RETURNING desk_key`, [k, f.defaultTier]).catch(() => ({ rows: [] }));
        if (r.rows && r.rows.length) MIGRATION_STATE_V12161.seeded.push(`${k}.llm_tier=${f.defaultTier}`);
        if (k !== 'franchise') {
          const n = await client.query(`UPDATE samyak_v12149_bolna_desks SET caller_number = $2, updated_by = 'SEED_V12161', updated_at = NOW() WHERE desk_key = $1 AND COALESCE(caller_number, '') = '' RETURNING desk_key`, [k, f.number]).catch(() => ({ rows: [] }));
          if (n.rows && n.rows.length) MIGRATION_STATE_V12161.seeded.push(`${k}.caller_number`);
        }
      }
      const left = (await client.query(varcharColumnsSqlV12161(), [BOLNA_TABLES_V12161])).rows || [];
      MIGRATION_STATE_V12161.remaining = left.map((x) => `${x.table_name}.${x.column_name}(${x.len})`);
    } finally {
      await client.query('SELECT pg_advisory_unlock($1)', [LOCK_KEY_V12161]).catch(() => {});
    }
  } catch (e) {
    MIGRATION_STATE_V12161.error = cleanStr(e && e.message).slice(0, 200);
  } finally {
    if (client) client.release();
  }
  MIGRATION_STATE_V12161.ran = true;
  MIGRATION_STATE_V12161.at = new Date().toISOString();
  console.log(`[V12161_MIGRATION] altered=${MIGRATION_STATE_V12161.altered.length} failed=${MIGRATION_STATE_V12161.failed.length} remaining=${MIGRATION_STATE_V12161.remaining ? MIGRATION_STATE_V12161.remaining.length : 'n/a'} seeded=${MIGRATION_STATE_V12161.seeded.join(',') || '-'}`);
  return MIGRATION_STATE_V12161;
}

async function remainingVarcharV12161(pool) {
  if (!pool) return null;
  const r = await pool.query(varcharColumnsSqlV12161(), [BOLNA_TABLES_V12161]).catch(() => null);
  return r ? (r.rows || []).map((x) => `${x.table_name}.${x.column_name}(${x.len})`) : null;
}

// ---------------------------------------------------------------------------
// 2. Identity / RBAC helpers
// ---------------------------------------------------------------------------
function viewerOf(req, samyakV700) {
  const real = cleanLow(req && req.samyakVerifiedEmail);
  if (!real || !real.includes('@')) return null;
  const eff = cleanLow((req && req.samyakActorEmail) || real) || real;
  let v = null;
  try { v = samyakV700 && typeof samyakV700.classifyViewerAccessV700 === 'function' ? samyakV700.classifyViewerAccessV700(eff, '', real) : null; } catch (_e) { v = null; }
  const viewer = Object.assign({}, v || {}, { email: eff, realEmail: real });
  const isCmd = real === CMD_EMAIL_V12161 && eff === CMD_EMAIL_V12161;
  const isSubAdmin = Boolean(!isCmd && (viewer.isSubAdmin || viewer.isRealAuthSubAdmin) && eff === real);
  const isAdmin = Boolean(isCmd || isSubAdmin || viewer.isAdmin);
  let batchMgr = false;
  try { batchMgr = require('./samyak_v12138_bolna_franchise_engine').BATCH_MANAGER_EMAILS_V12143.has(eff); } catch (_e) { batchMgr = false; }
  return {
    email: eff, realEmail: real, name: cleanStr(viewer.displayName || eff.split('@')[0]),
    isCmd, isSubAdmin, isAdmin, isPartner: Boolean(viewer.isPartner),
    isFranchiseInternal: Boolean(!viewer.isPartner && (viewer.isFranchiseTeam || cleanStr(viewer.franchiseSubTeam))),
    isFranchiseBatchMgr: Boolean(!viewer.isPartner && batchMgr),
    canViewAllBranches: Boolean(viewer.canViewAllBranches),
    allowedBranches: Array.isArray(viewer.allowedBranches) ? viewer.allowedBranches : []
  };
}

/** Paid features are for Brand-Owned staff only. Pure: viewer + Brand-Owned compact hub set (null = not loaded yet). */
function paidFeatureDecisionV12161(viewer, boHubs) {
  if (!viewer) return { allowed: true, reason: 'NO_SESSION' };
  if (viewer.isPartner) return { allowed: false, reason: 'PARTNER' };
  if (viewer.isCmd || viewer.isAdmin || viewer.canViewAllBranches || viewer.isFranchiseInternal) return { allowed: true, reason: 'HQ' };
  const branches = (viewer.allowedBranches || []).map(compact).filter(Boolean);
  if (!branches.length) return { allowed: true, reason: 'NO_BRANCH_SCOPE' };
  if (!(boHubs instanceof Set) || !boHubs.size) return { allowed: false, reason: 'BRAND_OWNED_SET_NOT_LOADED' };
  return branches.some((b) => boHubs.has(b)) ? { allowed: true, reason: 'BRAND_OWNED_BRANCH' } : { allowed: false, reason: 'NON_BRAND_OWNED_CENTER' };
}

const PAID_ROUTE_RULES_V12161 = Object.freeze([
  /^\/api\/v12138\/bolna\/(?!webhook(\/|$)|autopilot-tick$)/,
  /^\/api\/v12138\/telephony\/call-student$/,
  /^\/api\/v12155\/bolna\//,
  /^\/api\/v12161\/franchise\/nurture-pool/,
  /^\/api\/v\d+[a-z]?\/voice-ai\/(?!mcube-webhook$|wa-quick-open\/)/,
  /^\/api\/v1050\/whatsapp-10777\/(reply|pick-or-resolve)$/,
  /^\/api\/v1145\/wa\/(threads\/[^/]+\/reply|sequences\/enroll)$/,
  /^\/api\/v1047\/whatsapp\/meta-franchise-10777$/,
  /^\/api\/v\d+[a-z]?\/(sms|whatsapp-cloud)\/(send|bulk|blast)/,
  /^\/api\/v12144\/enrichment\//,
  /^\/api\/v12146\/enrichment\//
]);
const RETIRED_ROUTES_V12161 = Object.freeze([/^\/api\/v93\/franchise\/partner-ai-caller$/]);

function isPaidRouteV12161(method, path) {
  const p = cleanStr(path);
  if (/^\/api\/v1047\/whatsapp\/meta-franchise-10777$/.test(p) && cleanStr(method).toUpperCase() === 'GET') return false;
  return PAID_ROUTE_RULES_V12161.some((re) => re.test(p));
}
function isRetiredRouteV12161(path) { return RETIRED_ROUTES_V12161.some((re) => re.test(cleanStr(path))); }

// ---------------------------------------------------------------------------
// 3. Nurture pool (pure SQL) + revived decision
// ---------------------------------------------------------------------------
/** Eligible = cold / stale only. $1 = limit. Column list kept small for the pill + drawer. */
function nurturePoolSqlV12161({ countOnly } = {}) {
  const where = `f.mobile_10 ~ '^[6-9][0-9]{9}$'
       AND COALESCE(f.created_at, NOW()) <= NOW() - INTERVAL '48 hours'
       AND regexp_replace(LOWER(COALESCE(f.stage, '')), '[^a-z0-9]+', '_', 'g') !~ '${NURTURE_STAGE_RE_V12161}'
       AND regexp_replace(LOWER(COALESCE(f.sub_stage, '')), '[^a-z0-9]+', '_', 'g') !~ '${NURTURE_STAGE_RE_V12161}'
       AND regexp_replace(LOWER(COALESCE(f.last_talked_temp, '')), '[^a-z0-9]+', '_', 'g') !~ '${NURTURE_STAGE_RE_V12161}'
       AND NOT (f.last_talked_at > NOW() - INTERVAL '7 days' AND COALESCE(f.last_talked_channel, '') <> 'ai_call' AND COALESCE(f.last_talked_by, '') NOT ILIKE 'AI %')
       AND (ai.last_ai_at IS NULL OR ai.last_ai_at < NOW() - INTERVAL '48 hours')
       AND COALESCE(ai.attempts, 0) < 3
       AND NOT COALESCE(ai.wrong_number, false)`;
  const ai = `LEFT JOIN (SELECT mobile_10,
                    COUNT(*) FILTER (WHERE initiated_by <> 'BOLNA_WEBHOOK')::int AS attempts,
                    MAX(created_at) AS last_ai_at,
                    BOOL_OR(UPPER(COALESCE(lead_temperature, '')) = 'STUDENT_WRONG_NUMBER' OR UPPER(COALESCE(ai_tag, '')) = 'STUDENT_WRONG_NUMBER') AS wrong_number
               FROM samyak_v12138_bolna_calls WHERE COALESCE(desk, 'franchise') = 'franchise' GROUP BY mobile_10) ai ON ai.mobile_10 = f.mobile_10`;
  if (countOnly) return `/*q:v12161-nurture-count*/ SELECT COUNT(*)::int AS n FROM franchise_b2b_leads_v854 f ${ai} WHERE ${where}`;
  return `/*q:v12161-nurture-rows*/ SELECT f.lead_id, f.investor_name, f.city, f.stage, f.owner_name, f.mobile_10, f.created_at, f.last_talked_at, f.last_talked_by,
            f.last_talked_temp, f.ai_revived_at, COALESCE(ai.attempts, 0) AS ai_attempts, ai.last_ai_at
       FROM franchise_b2b_leads_v854 f ${ai}
      WHERE ${where}
      ORDER BY (UPPER(COALESCE(f.last_talked_temp, '')) = 'WARM') DESC, COALESCE(ai.attempts, 0) ASC, f.created_at DESC, f.lead_id DESC
      LIMIT $1`;
}

/** Revived = an Auto-Pilot / Nurture-Pool dial that came back HOT or WARM. */
function revivedDecisionV12161({ purpose, initiatedBy, temperature } = {}) {
  const t = cleanStr(temperature).toUpperCase();
  const fromNurture = cleanStr(purpose).toUpperCase() === NURTURE_PURPOSE_V12161 || /^AUTOPILOT/i.test(cleanStr(initiatedBy)) || /^auto-pilot$/i.test(cleanStr(initiatedBy));
  return { revived: Boolean(fromNurture && (t === 'HOT' || t === 'WARM')), temperature: t };
}

/** Kit idempotency window: at most once per lead / mobile per 7 days. */
function kitSentRecentlySqlV12161() {
  return `/*q:v12161-kit-recent*/ SELECT 1 FROM samyak_v12138_bolna_calls
     WHERE call_id <> $3 AND wa_kit_status IN ('SENT', 'SENDING')
       AND COALESCE(wa_kit_sent_at, updated_at, created_at) > NOW() - INTERVAL '${KIT_RESEND_DAYS_V12161} days'
       AND ((COALESCE($1, '') <> '' AND lead_id = $1) OR (COALESCE($2, '') <> '' AND mobile_10 = $2)) LIMIT 1`;
}

// ---------------------------------------------------------------------------
// 4. Call logs (pure query builder)
// ---------------------------------------------------------------------------
const PERSONA_TO_DESK_V12161 = Object.freeze({ priya: 'franchise', riya: 'student_lead', meera: 'student_alumni', ananya: 'student_support' });

function istDayStartUtcV12161(day) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(cleanStr(day))) return null;
  return new Date(Date.parse(`${day}T00:00:00Z`) - 19800000).toISOString();
}

/** Returns { where, params } — every user value is bound. forceDesk pins the scope (Dev / Komal → franchise). */
function buildCallLogsQueryV12161(q, forceDesk) {
  const x = q || {};
  const params = [];
  const add = (v) => { params.push(v); return `$${params.length}`; };
  const conds = [`(c.initiated_by = 'BOLNA_WEBHOOK' OR COALESCE(c.bolna_execution_id, '') = '' OR NOT EXISTS (
      SELECT 1 FROM samyak_v12138_bolna_calls w WHERE w.initiated_by = 'BOLNA_WEBHOOK' AND w.bolna_execution_id = c.bolna_execution_id AND w.call_id <> c.call_id))`];
  const deskRaw = cleanLow(x.desk);
  const desk = forceDesk || PERSONA_TO_DESK_V12161[deskRaw] || (DESK_KEYS_V12161.includes(deskRaw) ? deskRaw : '');
  if (desk) conds.push(`COALESCE(c.desk, 'franchise') = ${add(desk)}`);
  const mood = cleanStr(x.mood || x.temp).toUpperCase().replace(/[^A-Z_]/g, '').slice(0, 40);
  if (mood) { const p = add(mood); conds.push(`(UPPER(COALESCE(c.ai_tag, '')) = ${p} OR UPPER(COALESCE(c.lead_temperature, '')) = ${p} OR UPPER(COALESCE(c.mood, '')) = ${p})`); }
  const by = cleanStr(x.triggeredBy).replace(/\u0000/g, '').slice(0, 80);
  if (by) { const p = add(`%${by.replace(/[%_\\]/g, (m) => `\\${m}`)}%`); conds.push(`(c.initiated_by_name ILIKE ${p} OR c.initiated_by_email ILIKE ${p})`); }
  const from = istDayStartUtcV12161(x.from);
  if (from) conds.push(`c.created_at >= ${add(from)}::timestamptz`);
  const to = istDayStartUtcV12161(x.to);
  if (to) conds.push(`c.created_at < (${add(to)}::timestamptz + INTERVAL '1 day')`);
  const s = cleanStr(x.q || x.search).replace(/\u0000/g, '').slice(0, 80);
  if (s) {
    const digits = s.replace(/\D/g, '');
    if (digits.length >= 4) conds.push(`c.mobile_10 LIKE ${add(`%${digits.slice(-10)}%`)}`);
    else { const p = add(`%${s.replace(/[%_\\]/g, (m) => `\\${m}`)}%`); conds.push(`(c.investor_name ILIKE ${p} OR c.summary ILIKE ${p} OR c.call_id ILIKE ${p})`); }
  }
  const page = Math.max(1, Math.min(10000, parseInt(x.page, 10) || 1));
  return { where: conds.join(' AND '), params, page, pageSize: 50, desk };
}

function presentCallLogRowV12161(r, opts) {
  const o = opts || {};
  const desk = DESK_KEYS_V12161.includes(r.desk) ? r.desk : 'franchise';
  const tel = (r.raw_payload_json && r.raw_payload_json.telephony_data) || {};
  const inbound = /inbound/i.test(cleanStr(tel.call_type));
  const by = cleanStr(r.initiated_by_name) || (r.initiated_by === 'BOLNA_WEBHOOK' ? (inbound ? 'Inbound' : 'Bolna') : (/^AUTOPILOT/i.test(cleanStr(r.initiated_by)) ? 'Auto-Pilot' : cleanStr(r.initiated_by)));
  const summary = cleanStr(r.call_summary || r.summary).replace(/\s+/g, ' ');
  return {
    callId: r.call_id, createdAt: r.created_at, desk, persona: FLEET_V12161[desk].persona,
    callerName: cleanStr(r.investor_name), mobile: o.fullMobile ? cleanStr(r.mobile_10) : maskMobile(r.mobile_10),
    triggeredBy: by, triggeredByEmail: o.fullMobile ? cleanStr(r.initiated_by_email) : '',
    durationSec: Number(r.duration_sec || 0), status: cleanStr(r.call_status || r.status),
    mood: cleanStr(r.mood), temp: cleanStr(r.ai_tag || r.lead_temperature),
    summary: summary.slice(0, 180), summaryFull: summary.slice(0, 2000),
    waKitStatus: cleanStr(r.wa_kit_status), waKitWamid: cleanStr(r.wa_kit_wamid || r.wa_kit_message_id),
    recordingUrl: safeHttps(r.recording_url), direction: inbound ? 'INBOUND' : 'OUTBOUND'
  };
}

// ---------------------------------------------------------------------------
// 5. Fleet tuner (pure builders)
// ---------------------------------------------------------------------------
/** GET /v2/agent may come back flat or wrapped — normalise to one flat object. */
function flatAgentV12161(g) {
  if (!g || typeof g !== 'object') return {};
  const base = g.data && typeof g.data === 'object' && !Array.isArray(g.data) ? g.data : g;
  return base.agent_config && typeof base.agent_config === 'object' ? Object.assign({}, base, base.agent_config) : base;
}

function mergePronunciationRulesV12161(existing, rules) {
  const out = [];
  const seen = new Map();
  for (const r of Array.isArray(existing) ? existing : []) {
    const word = cleanStr(r && r.word).slice(0, 50);
    const say = cleanStr(r && (r.say_as != null ? r.say_as : r.pronunciation)).slice(0, 100);
    if (!word || !say) continue;
    seen.set(word.toLowerCase(), out.length); out.push({ word, say_as: say });
  }
  for (const r of rules || PRONUNCIATION_RULES_V12161) {
    const k = r.word.toLowerCase();
    if (seen.has(k)) out[seen.get(k)] = { word: r.word, say_as: r.say_as };
    else { seen.set(k, out.length); out.push({ word: r.word, say_as: r.say_as }); }
  }
  return out.slice(0, 100);
}

function firstSynthesizerV12161(flat) {
  const tasks = Array.isArray(flat.tasks) ? flat.tasks : [];
  for (const t of tasks) { const s = t && t.tools_config && t.tools_config.synthesizer; if (s && typeof s === 'object') return s; }
  return flat.synthesizer && typeof flat.synthesizer === 'object' ? flat.synthesizer : null;
}

function inboundLookupUrlForV12161(agentId) { return `${INBOUND_LOOKUP_BASE_V12161}/agent/${encodeURIComponent(agentId)}`; }

/** PATCH body: only Bolna's documented patchable keys. The synthesizer is the agent's own, with the rules merged in. */
function buildPatchBodyV12161(desk, agentGet, secret) {
  const f = FLEET_V12161[desk];
  const flat = flatAgentV12161(agentGet);
  const cfg = { webhook_url: WEBHOOK_URL_V12161, call_summary_enabled: true };
  if (cleanStr(secret)) cfg.ingest_source_config = { source_type: 'api', source_url: inboundLookupUrlForV12161(f.agentId), source_auth_token: cleanStr(secret), source_name: `Samyak inbound lookup (${f.persona})` };
  if (f.outbound) cfg.calling_guardrails = Object.assign({}, CALLING_GUARDRAILS_V12161);
  const synth = firstSynthesizerV12161(flat);
  const notes = [];
  if (synth) cfg.synthesizer = Object.assign(clone(synth), { pronunciation_rules: mergePronunciationRulesV12161(synth.pronunciation_rules, PRONUNCIATION_RULES_V12161) });
  else notes.push('SYNTHESIZER_NOT_FOUND (pronunciation rules skipped so the voice is never reset)');
  if (!cleanStr(secret)) notes.push('BOLNA_WEBHOOK_SECRET missing (ingest_source_config skipped)');
  return { body: { agent_config: cfg }, notes };
}

/** Task-level Listen-First tuning on a deep copy of the agent's tasks. Prompts are never touched here. */
function tuneTasksV12161(desk, agentGet) {
  const f = FLEET_V12161[desk];
  const flat = flatAgentV12161(agentGet);
  const tasks = clone(Array.isArray(flat.tasks) ? flat.tasks : []);
  let touched = 0;
  for (const t of tasks) {
    if (!t || typeof t !== 'object') continue;
    t.task_config = Object.assign({}, t.task_config || {}, LISTEN_FIRST_V12161);
    if (t.tools_config && typeof t.tools_config === 'object') {
      if (t.tools_config.transcriber && typeof t.tools_config.transcriber === 'object') t.tools_config.transcriber.endpointing = f.endpointingMs;
      if (t.tools_config.synthesizer && typeof t.tools_config.synthesizer === 'object') {
        t.tools_config.synthesizer.pronunciation_rules = mergePronunciationRulesV12161(t.tools_config.synthesizer.pronunciation_rules, PRONUNCIATION_RULES_V12161);
      }
    }
    touched++;
  }
  return { tasks, touched };
}

const AGENT_META_KEYS_V12161 = Object.freeze(['id', 'agent_id', 'created_at', 'updated_at', 'agent_status', 'agent_prompts', 'tasks', 'agent_config', 'data', 'humanized_created_at', 'humanized_updated_at', 'user_id', 'organization_id']);

/** Full PUT body from the agent's own GET + our tuned tasks + PATCH keys. Returns null when it is not safe. */
function buildPutBodyV12161(desk, agentGet, tunedTasks, patchCfg) {
  const flat = flatAgentV12161(agentGet);
  const prompts = flat.agent_prompts;
  if (!prompts || typeof prompts !== 'object' || !Object.keys(prompts).length) return { body: null, reason: 'AGENT_PROMPTS_NOT_RETURNED_BY_GET' };
  if (!Array.isArray(tunedTasks) || !tunedTasks.length) return { body: null, reason: 'TASKS_NOT_RETURNED_BY_GET' };
  if (!cleanStr(flat.agent_name)) return { body: null, reason: 'AGENT_NAME_MISSING' };
  const cfg = {};
  for (const [k, v] of Object.entries(flat)) if (!AGENT_META_KEYS_V12161.includes(k)) cfg[k] = clone(v);
  Object.assign(cfg, clone((patchCfg && patchCfg.agent_config) || {}));
  delete cfg.synthesizer; // synthesizer lives inside each task's tools_config for PUT
  cfg.tasks = tunedTasks;
  return { body: { agent_config: cfg, agent_prompts: clone(prompts) }, reason: '' };
}

function stableJson(v) {
  if (Array.isArray(v)) return `[${v.map(stableJson).join(',')}]`;
  if (v && typeof v === 'object') return `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${stableJson(v[k])}`).join(',')}}`;
  return JSON.stringify(v);
}
function promptsEqualV12161(a, b) { return stableJson(flatAgentV12161(a).agent_prompts || null) === stableJson(flatAgentV12161(b).agent_prompts || null); }
function endpointingOfV12161(agentGet) {
  const t = (flatAgentV12161(agentGet).tasks || [])[0];
  return t && t.tools_config && t.tools_config.transcriber ? Number(t.tools_config.transcriber.endpointing) : null;
}

async function defaultHttpV12161(method, url, apiKey, body, timeoutMs) {
  const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
  const t = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs || 10000) : null;
  const t0 = Date.now();
  try {
    const r = await fetch(url, { method, headers: Object.assign({ Authorization: `Bearer ${apiKey}` }, body !== undefined ? { 'Content-Type': 'application/json' } : {}), body: body !== undefined ? JSON.stringify(body) : undefined, signal: ctrl ? ctrl.signal : undefined });
    const raw = await r.text().catch(() => '');
    let json = null; try { json = JSON.parse(raw); } catch (_e) { json = null; }
    return { status: r.status, json, raw: raw.slice(0, 2000), ms: Date.now() - t0 };
  } catch (e) {
    return { status: 0, json: null, raw: '', error: cleanStr(e && (e.name === 'AbortError' ? 'timeout' : e.message)).slice(0, 160), ms: Date.now() - t0 };
  } finally { if (t) clearTimeout(t); }
}

// ---------------------------------------------------------------------------
// 6. Routes
// ---------------------------------------------------------------------------
/** Early middleware (mount right after the auth middleware): partner paid-feature firewall + retired routes. */
function mountV12161EarlyGuards(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : (() => null);
  const samyakV700 = deps.samyakV700 || null;
  const hubs = { set: null, at: 0, pending: null };
  async function loadHubs() {
    if (hubs.set && Date.now() - hubs.at < 10 * 60 * 1000) return hubs.set;
    const pool = getPool();
    if (!pool) return hubs.set;
    if (!hubs.pending) {
      hubs.pending = pool.query(`/*q:v12161-bo-hubs*/ SELECT branch_name FROM samyak_brand_owned_hubs_v12140 WHERE is_active`)
        .then((r) => { const s = new Set((r.rows || []).map((x) => compact(x.branch_name)).filter(Boolean)); if (s.size) { hubs.set = s; hubs.at = Date.now(); } return hubs.set; })
        .catch(() => hubs.set).finally(() => { hubs.pending = null; });
    }
    return hubs.pending;
  }
  if (deps.boHubsForTest instanceof Set) { hubs.set = deps.boHubsForTest; hubs.at = Date.now() + 1e12; }
  else setTimeout(() => { loadHubs().catch(() => {}); }, 8000).unref?.();

  app.use(async (req, res, next) => {
    const p = req.path || '';
    if (!p.startsWith('/api/')) return next();
    if (isRetiredRouteV12161(p)) {
      return res.status(403).json({ ok: false, code: 'OLD_LEAD_AI_CALLER_RETIRED_V12161', error: 'The Old-Lead AI Caller (Row 11) has been permanently retired — paid AI calling is Brand-Owned only.' });
    }
    if (!isPaidRouteV12161(req.method, p)) return next();
    const v = viewerOf(req, samyakV700);
    if (!v) return next(); // signed-out → the route's own 401
    const set = (v.isPartner || v.isCmd || v.isAdmin || v.canViewAllBranches || v.isFranchiseInternal) ? hubs.set : await loadHubs();
    const d = paidFeatureDecisionV12161(v, set);
    if (d.allowed) return next();
    return res.status(403).json({ ok: false, code: 'PAID_FEATURE_PARTNER_BLOCKED_V12161', reason: d.reason, error: 'Paid AI calling, Voice AI, WhatsApp Cloud API, SMS and Public Enrichment are available to Brand-Owned centers only.' });
  });
  return { loadHubs };
}

/** Bolna pre-routes — mount BEFORE the v12.1.49 desk engine (which is before the v12.1.38 Priya engine). */
function mountV12161BolnaRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : (() => null);
  const samyakV700 = deps.samyakV700 || null;
  const env = deps.env || process.env;
  const http = typeof deps.httpImpl === 'function' ? deps.httpImpl : defaultHttpV12161;
  const iso = () => require('./samyak_v12159_release_engine');
  const verifiedExec = new Map(); // execution_id -> { at, agentId }
  const deny = (res, status, code, error) => res.status(status).json({ ok: false, code, error });

  function webhookSecret() { return cleanStr(env.BOLNA_WEBHOOK_SECRET); }
  function providedSecret(req) {
    const h = req.headers || {};
    return cleanStr(h['x-bolna-webhook-secret'] || h['x-webhook-secret'] || String(h.authorization || '').replace(/^Bearer\s+/i, '') || (req.query && req.query.secret));
  }
  function secretMatches(req) {
    const a = Buffer.from(providedSecret(req), 'utf8'); const b = Buffer.from(webhookSecret(), 'utf8');
    return Boolean(b.length && a.length === b.length && crypto.timingSafeEqual(a, b));
  }

  // ---- Inbound lookup by path: Bolna's ingest source URL carries the agent in the path (query appends stay clean).
  app.use((req, res, next) => {
    const m = /^\/api\/v12138\/bolna\/webhook\/inbound-lookup\/agent\/([0-9a-fA-F-]{36})\/?$/.exec(req.path || '');
    if (!m) return next();
    if (req.query && typeof req.query === 'object') req.query.agent_id = m[1].toLowerCase();
    const qi = req.url.indexOf('?');
    req.url = `/api/v12138/bolna/webhook/inbound-lookup${qi >= 0 ? req.url.slice(qi) : ''}`;
    return next();
  });

  // ---- 1. Webhook authenticity + structured logs + caller attribution ---------------------------
  app.post('/api/v12138/bolna/webhook', async (req, res, next) => {
    const b = req.body || {};
    const execId = cleanStr(b.execution_id || b.id || b.call_id || b.callId);
    const postedAgent = cleanLow(b.agent_id || (b.agent && b.agent.id) || (b.context_details && b.context_details.agent_id));
    let auth = 'NONE';
    try {
      if (!webhookSecret()) auth = 'NO_SECRET_CONFIGURED';
      else if (secretMatches(req)) { auth = 'SECRET'; req.samyakBolnaVerifiedV12161 = 'SECRET'; }
      else if (execId && /^[A-Za-z0-9_-]{6,80}$/.test(execId) && cleanStr(env.BOLNA_API_KEY)) {
        const hit = verifiedExec.get(execId);
        let agentId = hit && Date.now() - hit.at < 30 * 60 * 1000 ? hit.agentId : '';
        let exec = null;
        // Fetch when not yet verified, and always for terminal events (the authoritative final payload / extractions).
        if (!agentId || isCompletedish(b.status)) {
          const r = await http('GET', `${BOLNA_API_V12161}/executions/${encodeURIComponent(execId)}`, cleanStr(env.BOLNA_API_KEY), undefined, 6000);
          if (r.status === 200 && r.json && typeof r.json === 'object') { exec = r.json; agentId = cleanLow(exec.agent_id); }
          else log('AUTH_EXEC_LOOKUP_FAILED', { execId, http: r.status, error: r.error || '' });
        }
        if (agentId && AGENT_TO_DESK_V12161[agentId]) {
          auth = 'EXECUTION_VERIFIED';
          req.samyakBolnaVerifiedV12161 = 'EXECUTION';
          verifiedExec.set(execId, { at: Date.now(), agentId });
          if (verifiedExec.size > 3000) verifiedExec.delete(verifiedExec.keys().next().value);
          // The execution Bolna holds is authoritative and replaces the posted body; Bolna never sends top-level
          // leadId / lead_id, so posted ones are dropped (an unsigned body can never redirect a call to another lead).
          if (exec) req.body = Object.assign({}, exec, { execution_id: execId, agent_id: agentId });
          else { const nb = Object.assign({}, b); delete nb.leadId; delete nb.lead_id; req.body = nb; }
        } else auth = 'REJECTED_UNVERIFIED';
      } else auth = 'REJECTED_NO_SECRET_NO_EXECUTION';
    } catch (e) {
      auth = 'AUTH_ERROR';
      logErr('AUTH_ERROR', { execId, error: cleanStr(e && e.message).slice(0, 160) });
    }
    log('RECEIVED', { execId: execId.slice(0, 64), agent: (req.body && cleanLow(req.body.agent_id)) || postedAgent || '', status: cleanStr((req.body || {}).status).slice(0, 30), auth });
    const orig = res.json.bind(res);
    res.json = (body) => {
      const out = orig(body);
      try {
        log('RESPONDED', { execId: execId.slice(0, 64), http: res.statusCode, ok: Boolean(body && body.ok), desk: (body && body.desk) || '', callId: (body && body.callId) || '', kit: body && body.waKit ? (body.waKit.ok ? 'SENT' : body.waKit.reason) : '' });
        const pool = getPool();
        if (pool && body && body.ok && body.callId && !body.dryRun) stampWebhookAttribution(pool, cleanStr(body.callId).slice(0, 80)).catch((e) => logErr('ATTRIBUTION_FAILED', { callId: body.callId, error: cleanStr(e && e.message).slice(0, 160) }));
      } catch (_e) { /* logging only */ }
      return out;
    };
    return next();
  });
  function isCompletedish(s) { return /^(completed|call-disconnected|ended|failed|busy|no-answer|canceled|stopped|error)$/i.test(cleanStr(s)); }

  async function stampWebhookAttribution(pool, callId) {
    await pool.query(`/*q:v12161-attr-from-dial*/ UPDATE samyak_v12138_bolna_calls w SET
        initiated_by_name = COALESCE(NULLIF(d.initiated_by_name, ''), CASE WHEN d.initiated_by ILIKE 'AUTOPILOT%' THEN 'Auto-Pilot' ELSE d.initiated_by END),
        initiated_by_email = COALESCE(NULLIF(d.initiated_by_email, ''), CASE WHEN d.initiated_by LIKE '%@%' THEN d.initiated_by ELSE '' END)
      FROM samyak_v12138_bolna_calls d
      WHERE w.call_id = $1 AND COALESCE(w.initiated_by_name, '') = '' AND COALESCE(w.bolna_execution_id, '') <> ''
        AND d.bolna_execution_id = w.bolna_execution_id AND d.call_id <> w.call_id AND d.initiated_by <> 'BOLNA_WEBHOOK'`, [callId]);
    await pool.query(`/*q:v12161-attr-default*/ UPDATE samyak_v12138_bolna_calls SET
        initiated_by_name = CASE WHEN raw_payload_json->'telephony_data'->>'call_type' ILIKE 'inbound' THEN 'Inbound' ELSE 'Bolna Dashboard' END
      WHERE call_id = $1 AND COALESCE(initiated_by_name, '') = ''`, [callId]);
  }

  // ---- 2. CMD-only batch / Auto-Pilot hard lock ----------------------------------------------------
  app.post('/api/v12138/bolna/call-batch', async (req, res, next) => {
    const v = viewerOf(req, samyakV700);
    if (!v) return deny(res, 401, 'LOGIN_REQUIRED', 'Login required.');
    if (!v.isCmd) return deny(res, 403, 'BOLNA_BATCH_CMD_ONLY_V12161', 'Bulk AI calling is restricted to CMD. Use the single 🤖 AI Call button on a lead.');
    const b = req.body || {};
    if (cleanStr(b.source).toUpperCase() === 'AI_NURTURE_POOL') {
      const pool = getPool();
      if (!pool) return deny(res, 503, 'DB_UNAVAILABLE', 'DB unavailable');
      // Server re-checks eligibility: only leads that are in the pool right now survive.
      const top = (await pool.query(nurturePoolSqlV12161(), [500]).catch(() => ({ rows: [] }))).rows || [];
      const allowed = new Set(top.map((r) => r.lead_id));
      const want = Array.isArray(b.leadIds) && b.leadIds.length ? b.leadIds.map(cleanStr) : top.slice(0, NURTURE_TOP_N_V12161).map((r) => r.lead_id);
      const ids = Array.from(new Set(want.filter((id) => allowed.has(id)))).slice(0, NURTURE_TOP_N_V12161);
      if (!ids.length) return deny(res, 400, 'NURTURE_POOL_EMPTY_V12161', 'No AI Nurture Pool leads are eligible right now.');
      req.body = Object.assign({}, b, { desk: 'franchise', leadIds: ids, maxCount: ids.length, skipCalledLast24h: true, purpose: NURTURE_PURPOSE_V12161, useCurrentFilter: false });
    }
    req.samyakActorNameV12161 = v.name;
    return next();
  });
  app.get('/api/v12138/bolna/batch-meta', (req, res, next) => {
    const v = viewerOf(req, samyakV700);
    if (!v) return deny(res, 401, 'LOGIN_REQUIRED', 'Login required.');
    if (!v.isCmd) return deny(res, 403, 'BOLNA_BATCH_CMD_ONLY_V12161', 'Bulk AI calling is restricted to CMD.');
    return next();
  });
  app.post('/api/v12138/bolna/config', async (req, res, next) => {
    const b = req.body || {};
    if (!Array.isArray(b.desks)) return next();
    const v = viewerOf(req, samyakV700);
    if (!v) return deny(res, 401, 'LOGIN_REQUIRED', 'Login required.');
    const pool = getPool();
    if (!pool) return deny(res, 503, 'DB_UNAVAILABLE', 'DB unavailable');
    const cur = (await pool.query(`SELECT desk_key, autopilot_enabled, COALESCE(llm_tier, '') AS llm_tier FROM samyak_v12149_bolna_desks`).catch(() => ({ rows: [] }))).rows || [];
    const byKey = new Map(cur.map((r) => [r.desk_key, r]));
    for (const p of b.desks) {
      const key = cleanStr(p && p.desk);
      const row = byKey.get(key);
      const want = p && (p.autopilotEnabled !== undefined ? p.autopilotEnabled : p.autopilot_enabled);
      if (want !== undefined && row && Boolean(want) !== Boolean(row.autopilot_enabled) && !v.isCmd) {
        return deny(res, 403, 'AUTOPILOT_CMD_ONLY_V12161', 'Auto-Pilot can only be switched by CMD.');
      }
      const tier = p && p.llmTier !== undefined ? cleanStr(p.llmTier).toUpperCase() : '';
      if (tier && !LLM_TIERS_V12161[tier]) return deny(res, 400, 'LLM_TIER_INVALID_V12161', 'LLM tier must be STANDARD or VALUE.');
    }
    if (!v.isAdmin) return next(); // the v12.1.49 handler answers 403 with its own message
    const orig = res.json.bind(res);
    res.json = (body) => {
      if (!(body && body.ok)) return orig(body);
      Promise.all(b.desks.filter((p) => p && LLM_TIERS_V12161[cleanStr(p.llmTier).toUpperCase()] && DESK_KEYS_V12161.includes(cleanStr(p.desk)))
        .map((p) => pool.query(`UPDATE samyak_v12149_bolna_desks SET llm_tier = $2 WHERE desk_key = $1`, [cleanStr(p.desk), cleanStr(p.llmTier).toUpperCase()])))
        .then(() => loadTiers(pool)).then((tiers) => orig(Object.assign({}, body, { desks: (body.desks || []).map((d) => Object.assign({}, d, { llmTier: tiers[d.desk] || FLEET_V12161[d.desk].defaultTier })) })))
        .catch(() => orig(body));
      return res;
    };
    return next();
  });
  async function loadTiers(pool) {
    const r = await pool.query(`SELECT desk_key, COALESCE(llm_tier, '') AS llm_tier FROM samyak_v12149_bolna_desks`).catch(() => ({ rows: [] }));
    const out = {};
    for (const x of r.rows || []) out[x.desk_key] = LLM_TIERS_V12161[x.llm_tier] ? x.llm_tier : FLEET_V12161[x.desk_key] && FLEET_V12161[x.desk_key].defaultTier;
    return out;
  }
  // Config GET: decorate desks with tier + fleet facts + viewer flags (UI uses isCmd to lock Auto-Pilot).
  app.get('/api/v12138/bolna/config', async (req, res, next) => {
    const v = viewerOf(req, samyakV700);
    const pool = getPool();
    const tiers = pool ? await loadTiers(pool).catch(() => ({})) : {};
    const orig = res.json.bind(res);
    res.json = (body) => orig(body && body.ok ? Object.assign({}, body, {
      desks: (body.desks || []).map((d) => Object.assign({}, d, { llmTier: tiers[d.desk] || (FLEET_V12161[d.desk] || {}).defaultTier || 'STANDARD', fleetNumber: (FLEET_V12161[d.desk] || {}).number || '', nurtureOnly: d.desk === 'franchise' })),
      llmTiers: Object.values(LLM_TIERS_V12161), viewerIsCmd: Boolean(v && v.isCmd), versionV12161: VER_V12161
    }) : body);
    return next();
  });

  // ---- 3. 🤖 AI Nurture Pool ---------------------------------------------------------------------
  app.get('/api/v12161/franchise/nurture-pool', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = viewerOf(req, samyakV700);
    if (!v) return deny(res, 401, 'LOGIN_REQUIRED', 'Login required.');
    if (!(v.isCmd || v.isAdmin || v.isFranchiseBatchMgr) || v.isPartner) return deny(res, 403, 'NURTURE_POOL_FORBIDDEN_V12161', 'The AI Nurture Pool is for Dev, Komal, Admins & CMD.');
    const pool = getPool();
    if (!pool) return deny(res, 503, 'DB_UNAVAILABLE', 'DB unavailable');
    const lim = Math.max(1, Math.min(200, parseInt(req.query.limit, 10) || 50));
    try {
      // v12.1.69: the pool is the same for every viewer allowed here; identical in-flight reads are shared and kept 60 s
      // (a stale copy is served if a refresh times out), so a burst of clicks is one ~0.4 s scan instead of N.
      const memo = require('./samyak_v12169_release_engine').memoV12169;
      const [cm, rm] = await Promise.all([
        memo('v12161-nurture-count', 60000, async () => (await pool.query('/*q:v12161-nurture-count samyak:heavy-read*/ ' + nurturePoolSqlV12161({ countOnly: true }))).rows || []),
        req.query.countOnly === '1' ? Promise.resolve({ value: [] }) : memo(`v12161-nurture-rows|${lim}`, 60000, async () => (await pool.query('/*q:v12161-nurture-rows samyak:heavy-read*/ ' + nurturePoolSqlV12161(), [lim])).rows || [])
      ]);
      const c = { rows: cm.value }; const r = { rows: rm.value };
      const rows = (r.rows || []).map((x) => ({ leadId: x.lead_id, name: cleanStr(x.investor_name), city: cleanStr(x.city), stage: cleanStr(x.stage), owner: cleanStr(x.owner_name), mobile: maskMobile(x.mobile_10),
        createdAt: x.created_at, lastTalkedAt: x.last_talked_at, lastTalkedBy: cleanStr(x.last_talked_by), temp: cleanStr(x.last_talked_temp), aiAttempts: Number(x.ai_attempts || 0), lastAiAt: x.last_ai_at, revivedAt: x.ai_revived_at }));
      return res.json({ ok: true, count: Number((c.rows && c.rows[0] && c.rows[0].n) || 0), rows, topN: NURTURE_TOP_N_V12161, canBatch: v.isCmd,
        rules: { freshHoursExcluded: 48, humanTalkDaysExcluded: 7, aiCooldownHours: 48, maxAiAttempts: 3, excludedStages: NURTURE_EXCLUDED_STAGES_V12161 } });
    } catch (e) {
      console.error('[V12161_NURTURE_ERR]', e && e.message);
      // v12.1.70: the badge count is cosmetic — a slow scan on a cold instance answers "unknown", never 500.
      if (req.query.countOnly === '1') return res.json({ ok: true, count: null, partial: true, rows: [] });
      return deny(res, 500, 'NURTURE_POOL_FAILED_V12161', 'Could not load the AI Nurture Pool.');
    }
  });

  // ---- 4. 📞 AI Call Logs ---------------------------------------------------------------------------
  app.get('/api/v12138/bolna/call-logs', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = viewerOf(req, samyakV700);
    if (!v) return deny(res, 401, 'LOGIN_REQUIRED', 'Login required.');
    let forceDesk = '';
    if (v.isCmd || v.isAdmin) forceDesk = '';
    else if (v.isFranchiseBatchMgr) forceDesk = 'franchise';
    else return deny(res, 403, 'CALL_LOGS_FORBIDDEN_V12161', 'AI Call Logs are for CMD, Meghna, Monika & Admins (Dev / Komal: Franchise only).');
    const pool = getPool();
    if (!pool) return deny(res, 503, 'DB_UNAVAILABLE', 'DB unavailable');
    const q = buildCallLogsQueryV12161(req.query || {}, forceDesk);
    const cols = `c.call_id, c.created_at, c.desk, c.investor_name, c.mobile_10, c.initiated_by, c.initiated_by_name, c.initiated_by_email, c.duration_sec, c.status, c.call_status,
      c.mood, c.ai_tag, c.lead_temperature, c.summary, c.call_summary, c.wa_kit_status, c.wa_kit_wamid, c.wa_kit_message_id, c.recording_url,
      jsonb_build_object('telephony_data', jsonb_build_object('call_type', c.raw_payload_json->'telephony_data'->>'call_type')) AS raw_payload_json`;
    try {
      const off = (q.page - 1) * q.pageSize;
      const [rows, cnt, by] = await Promise.all([
        pool.query(`/*q:v12161-call-logs*/ SELECT ${cols} FROM samyak_v12138_bolna_calls c WHERE ${q.where} ORDER BY c.created_at DESC, c.call_id DESC LIMIT ${q.pageSize} OFFSET ${off}`, q.params),
        pool.query(`/*q:v12161-call-logs-count*/ SELECT COUNT(*)::int AS n FROM samyak_v12138_bolna_calls c WHERE ${q.where}`, q.params),
        pool.query(`/*q:v12161-call-logs-by*/ SELECT initiated_by_name AS name, COUNT(*)::int AS n FROM samyak_v12138_bolna_calls WHERE COALESCE(initiated_by_name, '') <> ''${forceDesk ? ` AND COALESCE(desk, 'franchise') = 'franchise'` : ''} GROUP BY 1 ORDER BY 2 DESC LIMIT 30`).catch(() => ({ rows: [] }))
      ]);
      const total = Number((cnt.rows && cnt.rows[0] && cnt.rows[0].n) || 0);
      return res.json({ ok: true, page: q.page, pageSize: q.pageSize, total, pages: Math.max(1, Math.ceil(total / q.pageSize)), scope: forceDesk ? 'FRANCHISE' : 'ALL',
        rows: (rows.rows || []).map((r) => presentCallLogRowV12161(r, { fullMobile: v.isCmd })), triggeredByOptions: (by.rows || []).map((x) => ({ name: x.name, count: x.n })) });
    } catch (e) {
      console.error('[V12161_CALL_LOGS_ERR]', e && e.message);
      return deny(res, 500, 'CALL_LOGS_FAILED_V12161', 'Could not load AI call logs.');
    }
  });

  // ---- 5. ⚡ Sync & Tune All 4 Agents ----------------------------------------------------------------
  async function syncOneDesk(pool, deskKey, actorEmail, tier, opts) {
    const f = FLEET_V12161[deskKey];
    const apiKey = cleanStr(env.BOLNA_API_KEY);
    const t0 = Date.now();
    const out = { desk: deskKey, persona: f.persona, agentId: f.agentId, endpointingMs: f.endpointingMs, llmTier: tier, ok: false, httpStatus: 0, latencyMs: 0, steps: {}, notes: [] };
    const get = await http('GET', `${BOLNA_API_V12161}/v2/agent/${f.agentId}`, apiKey, undefined, 10000);
    out.steps.get = { http: get.status, ms: get.ms };
    if (get.status !== 200 || !get.json) { out.httpStatus = get.status; out.notes.push(`GET agent failed: ${get.error || cleanStr(get.raw).slice(0, 140)}`); out.latencyMs = Date.now() - t0; return out; }
    const original = get.json;
    if (pool) await pool.query(`INSERT INTO samyak_v12161_bolna_agent_snapshots (desk, agent_id, snapshot_json, taken_by, reason) VALUES ($1,$2,$3::jsonb,$4,'pre-sync')`, [deskKey, f.agentId, JSON.stringify(original), actorEmail]).catch((e) => out.notes.push(`snapshot not stored: ${cleanStr(e && e.message).slice(0, 80)}`));
    const patch = buildPatchBodyV12161(deskKey, original, env.BOLNA_WEBHOOK_SECRET);
    out.notes.push(...patch.notes);
    const pr = await http('PATCH', `${BOLNA_API_V12161}/v2/agent/${f.agentId}`, apiKey, patch.body, 15000);
    out.steps.patch = { http: pr.status, ms: pr.ms, keys: Object.keys(patch.body.agent_config) };
    out.httpStatus = pr.status;
    if (pr.status < 200 || pr.status >= 300) out.notes.push(`PATCH failed: ${pr.error || cleanStr(pr.raw).slice(0, 160)}`);
    if (opts.taskLevel !== false && pr.status >= 200 && pr.status < 300) {
      // Re-read after PATCH so the PUT carries the freshly patched state, then tune tasks on a copy.
      const g2 = await http('GET', `${BOLNA_API_V12161}/v2/agent/${f.agentId}`, apiKey, undefined, 10000);
      const base = g2.status === 200 && g2.json ? g2.json : original;
      const tuned = tuneTasksV12161(deskKey, base);
      const put = buildPutBodyV12161(deskKey, base, tuned.tasks, patch.body);
      if (!put.body) { out.steps.put = { skipped: put.reason }; out.notes.push(`Task-level tuning skipped: ${put.reason}`); }
      else {
        const ur = await http('PUT', `${BOLNA_API_V12161}/v2/agent/${f.agentId}`, apiKey, put.body, 20000);
        out.steps.put = { http: ur.status, ms: ur.ms };
        if (ur.status >= 200 && ur.status < 300) {
          const g3 = await http('GET', `${BOLNA_API_V12161}/v2/agent/${f.agentId}`, apiKey, undefined, 10000);
          const promptsSame = g3.status === 200 && promptsEqualV12161(original, g3.json);
          const ep = g3.status === 200 ? endpointingOfV12161(g3.json) : null;
          out.steps.verify = { http: g3.status, promptsUnchanged: promptsSame, endpointingMs: ep };
          if (g3.status === 200 && !promptsSame) {
            // Never leave a changed prompt behind: restore the pre-sync agent exactly as it was.
            const restore = buildPutBodyV12161(deskKey, original, clone(flatAgentV12161(original).tasks || []), { agent_config: {} });
            const rr = restore.body ? await http('PUT', `${BOLNA_API_V12161}/v2/agent/${f.agentId}`, apiKey, restore.body, 20000) : { status: 0 };
            out.steps.rollback = { http: rr.status };
            out.notes.push('Prompts differed after the task-level update — the pre-sync agent was restored.');
          }
        } else out.notes.push(`PUT (task-level) failed: ${ur.error || cleanStr(ur.raw).slice(0, 160)}`);
      }
    }
    if (tier === 'VALUE' && opts.llm !== false) {
      // Bolna's Gemma path: a migration builds a new "Gemma (migrated)" version; the live version only changes when CMD
      // makes it live in Bolna. Run last — while a migration runs, agent updates answer 409.
      const mg = await http('POST', `${BOLNA_API_V12161}/v2/agent/${f.agentId}/gemma-migration`, apiKey, undefined, 10000);
      out.steps.llm = { tier, http: mg.status, note: mg.status === 202 ? 'Gemma migration started (~30 min; make the "Gemma (migrated)" version live in Bolna)' : cleanStr((mg.json && (mg.json.message || mg.json.detail)) || mg.raw || mg.error).slice(0, 160) };
    } else out.steps.llm = { tier, note: tier === 'STANDARD' ? 'Standard tier — live LLM unchanged' : 'skipped' };
    out.ok = pr.status >= 200 && pr.status < 300 && !(out.steps.put && out.steps.put.http && (out.steps.put.http < 200 || out.steps.put.http >= 300)) && !out.steps.rollback;
    out.latencyMs = Date.now() - t0;
    return out;
  }

  app.post('/api/v12138/bolna/sync-all-agents', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = viewerOf(req, samyakV700);
    if (!v) return deny(res, 401, 'LOGIN_REQUIRED', 'Login required.');
    if (!(v.isCmd || v.isSubAdmin)) return deny(res, 403, 'BOLNA_SYNC_ADMIN_ONLY_V12161', 'Fleet tuning is restricted to CMD & Sub-Admins.');
    if (!cleanStr(env.BOLNA_API_KEY)) return deny(res, 409, 'BOLNA_API_KEY_MISSING', 'BOLNA_API_KEY is not configured on the server.');
    const pool = getPool();
    const b = req.body || {};
    const only = Array.isArray(b.desks) && b.desks.length ? b.desks.filter((k) => DESK_KEYS_V12161.includes(k)) : DESK_KEYS_V12161;
    const tiers = pool ? await loadTiers(pool).catch(() => ({})) : {};
    const t0 = Date.now();
    const results = await Promise.all(only.map((k) => syncOneDesk(pool, k, v.email, tiers[k] || FLEET_V12161[k].defaultTier, { taskLevel: b.taskLevel, llm: b.llm }).catch((e) => ({ desk: k, persona: FLEET_V12161[k].persona, ok: false, httpStatus: 0, notes: [cleanStr(e && e.message).slice(0, 160)] }))));
    console.log(`[V12161_FLEET_SYNC] by=${v.email} ${results.map((r) => `${r.persona}:${r.httpStatus}${r.ok ? '' : '!'}`).join(' ')}`);
    return res.json({ ok: results.every((r) => r.ok), version: VER_V12161, elapsedMs: Date.now() - t0, results,
      tuning: { pronunciationRules: PRONUNCIATION_RULES_V12161, listenFirst: LISTEN_FIRST_V12161, endpointingMs: DESK_KEYS_V12161.reduce((m, k) => { m[FLEET_V12161[k].persona] = FLEET_V12161[k].endpointingMs; return m; }, {}), callingGuardrails: CALLING_GUARDRAILS_V12161, webhookUrl: WEBHOOK_URL_V12161 } });
  });

  // ---- 6. 🩺 Live Health Check ---------------------------------------------------------------------
  app.get('/api/v12138/bolna/health-check', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = viewerOf(req, samyakV700);
    if (!v) return deny(res, 401, 'LOGIN_REQUIRED', 'Login required.');
    if (!v.isAdmin) return deny(res, 403, 'BOLNA_HEALTH_ADMIN_ONLY_V12161', 'Health check is restricted to CMD & Admins.');
    const apiKey = cleanStr(env.BOLNA_API_KEY);
    const pool = getPool();
    const t0 = Date.now();
    const agentsP = Promise.all(DESK_KEYS_V12161.map(async (k) => {
      const f = FLEET_V12161[k];
      if (!apiKey) return { desk: k, persona: f.persona, ok: false, http: 0, note: 'BOLNA_API_KEY missing' };
      const r = await http('GET', `${BOLNA_API_V12161}/v2/agent/${f.agentId}`, apiKey, undefined, 8000);
      const flat = flatAgentV12161(r.json);
      return { desk: k, persona: f.persona, agentId: f.agentId, ok: r.status === 200, http: r.status, ms: r.ms, name: cleanStr(flat.agent_name), status: cleanStr(flat.agent_status), endpointingMs: r.status === 200 ? endpointingOfV12161(r.json) : null };
    }));
    const numbersP = apiKey ? http('GET', `${BOLNA_API_V12161}/phone-numbers/all`, apiKey, undefined, 8000) : Promise.resolve({ status: 0, json: null });
    const lookupP = (async () => {
      const s = Date.now();
      const ctx = await iso().lookupDeskIsolatedV12159(pool, 'student_support', '9000000000', undefined).catch(() => null);
      return { ok: Boolean(ctx), ms: Date.now() - s, budgetMs: 150 };
    })();
    const waP = (async () => {
      const tpl = cleanStr(env.WA_FRANCHISE_10777_KIT_TEMPLATE || require('./samyak_v12138_bolna_franchise_engine').KIT_TEMPLATE_DEFAULT_V12143);
      const waba = cleanStr(env.WA_FRANCHISE_10777_WABA_ID); const token = cleanStr(env.WA_FRANCHISE_10777_ACCESS_TOKEN);
      const configured = Boolean(cleanStr(env.WA_FRANCHISE_10777_PHONE_ID) && token);
      if (!waba || !token) return { configured, template: tpl, status: 'UNKNOWN', note: 'WA_FRANCHISE_10777_WABA_ID / ACCESS_TOKEN not set' };
      const r = await http('GET', `https://graph.facebook.com/v20.0/${encodeURIComponent(waba)}/message_templates?name=${encodeURIComponent(tpl)}&fields=name,status,language,category`, token, undefined, 8000);
      const rows = (r.json && Array.isArray(r.json.data)) ? r.json.data.filter((x) => x && x.name === tpl) : [];
      return { configured, template: tpl, http: r.status, status: rows.length ? rows.map((x) => `${x.status} (${x.language})`).join(', ') : (r.status === 200 ? 'NOT_FOUND' : 'UNKNOWN'), approved: rows.some((x) => x.status === 'APPROVED') };
    })();
    const [agents, nums, lookup, wa] = await Promise.all([agentsP, numbersP, lookupP, waP]);
    const list = Array.isArray(nums.json) ? nums.json : (nums.json && Array.isArray(nums.json.data) ? nums.json.data : []);
    const numbers = Array.from(new Set(DESK_KEYS_V12161.map((k) => FLEET_V12161[k].number))).map((n) => {
      const hit = list.find((x) => cleanStr(x && x.phone_number).replace(/\D/g, '').slice(-10) === n.replace(/\D/g, '').slice(-10));
      const linked = hit ? cleanLow(hit.agent_id) : '';
      return { number: n, desks: DESK_KEYS_V12161.filter((k) => FLEET_V12161[k].number === n).map((k) => FLEET_V12161[k].persona), inAccount: Boolean(hit), linkedAgent: linked ? ((FLEET_V12161[AGENT_TO_DESK_V12161[linked]] || {}).persona || 'other agent') : (hit ? 'none' : '') };
    });
    let c2c = { configured: false, missing: [] };
    try { c2c = require('./samyak_v12149_bolna_desks_engine').clickToCallConfigV12149(env); } catch (_e) { /* optional */ }
    return res.json({ ok: agents.every((a) => a.ok) && lookup.ok, version: VER_V12161, elapsedMs: Date.now() - t0, agents, numbers, numbersHttp: nums.status, inboundLookup: lookup, whatsapp10777: wa,
      recordedCallback: { provider: c2c.provider || '', configured: Boolean(c2c.configured), missing: c2c.missing || [], providers: ['Exotel', 'Tata Tele', 'Vobiz'] },
      migration: { remainingVarchar: await remainingVarcharV12161(pool), lastRun: MIGRATION_STATE_V12161.at } });
  });

  // ---- 7. Release status (viewer flags for the UI) -------------------------------------------------
  app.get('/api/v12161/status', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = viewerOf(req, samyakV700);
    if (!v) return deny(res, 401, 'LOGIN_REQUIRED', 'Login required.');
    const early = deps.earlyGuards;
    const hubSet = early && typeof early.loadHubs === 'function' ? await early.loadHubs().catch(() => null) : null;
    const paid = paidFeatureDecisionV12161(v, hubSet);
    const out = { ok: true, version: VER_V12161, gate: GATE_V12161, viewer: { isCmd: v.isCmd, isAdmin: v.isAdmin, isPartner: v.isPartner },
      paidFeatures: { allowed: paid.allowed, reason: paid.reason }, canBatch: v.isCmd, canNurture: Boolean(!v.isPartner && (v.isCmd || v.isAdmin || v.isFranchiseBatchMgr)),
      canCallLogs: Boolean(!v.isPartner && (v.isCmd || v.isAdmin || v.isFranchiseBatchMgr)), callLogsScope: v.isCmd || v.isAdmin ? 'ALL' : 'FRANCHISE', canSync: Boolean(v.isCmd || v.isSubAdmin) };
    if (v.isAdmin) {
      try { const c = require('./samyak_v12149_bolna_desks_engine').clickToCallConfigV12149(env); out.recordedCallback = { provider: c.provider || '', configured: Boolean(c.configured), missing: c.missing || [] }; } catch (_e) { /* optional */ }
    }
    if (v.isAdmin) out.migration = { altered: MIGRATION_STATE_V12161.altered.length, failed: MIGRATION_STATE_V12161.failed, remainingVarchar: await remainingVarcharV12161(getPool()), lastRun: MIGRATION_STATE_V12161.at, seeded: MIGRATION_STATE_V12161.seeded };
    return res.json(out);
  });

  return { syncOneDesk, stampWebhookAttribution, loadTiers };
}

/** Boot: migration (leader-free, advisory-locked) + one-time attribution backfill. SAMYAK_V12161_BOOT=0 disables. */
function startV12161BootJobs({ getPool, samyakV700 } = {}) {
  if (cleanStr(process.env.SAMYAK_V12161_BOOT) === '0') return null;
  const t = setTimeout(async () => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    if (!pool) return;
    await runMigrationV12161(pool).catch((e) => console.error('[V12161_MIGRATION_ERR]', e && e.message));
    try {
      await pool.query(`/*q:v12161-backfill-auto*/ UPDATE samyak_v12138_bolna_calls SET initiated_by_name = 'Auto-Pilot' WHERE COALESCE(initiated_by_name, '') = '' AND initiated_by ILIKE 'AUTOPILOT%'`);
      const em = (await pool.query(`SELECT DISTINCT initiated_by AS e FROM samyak_v12138_bolna_calls WHERE COALESCE(initiated_by_name, '') = '' AND initiated_by LIKE '%@%' LIMIT 300`)).rows || [];
      for (const r of em) {
        let name = cleanStr(r.e).split('@')[0];
        try { const v = samyakV700 && samyakV700.classifyViewerAccessV700 ? samyakV700.classifyViewerAccessV700(cleanLow(r.e), '', cleanLow(r.e)) : null; if (v && cleanStr(v.displayName)) name = cleanStr(v.displayName); } catch (_e) { /* fallback name */ }
        await pool.query(`UPDATE samyak_v12138_bolna_calls SET initiated_by_name = $2, initiated_by_email = $1 WHERE initiated_by = $1 AND COALESCE(initiated_by_name, '') = ''`, [r.e, name]);
      }
      await pool.query(`/*q:v12161-backfill-webhook*/ UPDATE samyak_v12138_bolna_calls w SET initiated_by_name = COALESCE(NULLIF(d.initiated_by_name, ''), d.initiated_by), initiated_by_email = d.initiated_by_email
          FROM samyak_v12138_bolna_calls d WHERE COALESCE(w.initiated_by_name, '') = '' AND w.initiated_by = 'BOLNA_WEBHOOK' AND COALESCE(w.bolna_execution_id, '') <> ''
            AND d.bolna_execution_id = w.bolna_execution_id AND d.call_id <> w.call_id AND d.initiated_by <> 'BOLNA_WEBHOOK' AND COALESCE(d.initiated_by_name, '') <> ''`);
      await pool.query(`/*q:v12161-backfill-inbound*/ UPDATE samyak_v12138_bolna_calls SET initiated_by_name = CASE WHEN raw_payload_json->'telephony_data'->>'call_type' ILIKE 'inbound' THEN 'Inbound' ELSE 'Bolna Dashboard' END
          WHERE COALESCE(initiated_by_name, '') = '' AND initiated_by = 'BOLNA_WEBHOOK'`);
      console.log('[V12161_ATTRIBUTION_BACKFILL] done');
    } catch (e) { console.error('[V12161_ATTRIBUTION_BACKFILL_ERR]', e && e.message); }
  }, Number(process.env.SAMYAK_V12161_BOOT_DELAY_MS || 20000));
  if (t.unref) t.unref();
  return t;
}

module.exports = {
  VER_V12161, GATE_V12161, FLEET_V12161, DESK_KEYS_V12161, AGENT_TO_DESK_V12161, LLM_TIERS_V12161, PRONUNCIATION_RULES_V12161, LISTEN_FIRST_V12161,
  CALLING_GUARDRAILS_V12161, WEBHOOK_URL_V12161, NURTURE_EXCLUDED_STAGES_V12161, NURTURE_PURPOSE_V12161, NURTURE_TOP_N_V12161, REVIVED_LABEL_V12161,
  KIT_RESEND_DAYS_V12161, BOLNA_TABLES_V12161, ADD_COLUMNS_V12161, MIGRATION_STATE_V12161,
  varcharColumnsSqlV12161, alterToTextSqlV12161, runMigrationV12161, viewerOf, paidFeatureDecisionV12161, isPaidRouteV12161, isRetiredRouteV12161,
  nurturePoolSqlV12161, revivedDecisionV12161, kitSentRecentlySqlV12161, buildCallLogsQueryV12161, presentCallLogRowV12161, flatAgentV12161,
  mergePronunciationRulesV12161, buildPatchBodyV12161, tuneTasksV12161, buildPutBodyV12161, promptsEqualV12161, endpointingOfV12161, inboundLookupUrlForV12161,
  mountV12161EarlyGuards, mountV12161BolnaRoutes, startV12161BootJobs
};
