'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.62 (Gate 181) — Franchise bulk reassign + AI Practice & Feedback Lab
 *
 *  1. Franchise Bulk Reassign (POST /api/v12162/franchise/bulk-reassign): Dev, Komal, Sub-Admins & CMD only
 *     (Karan / Gautam / Shilpa / Partners → 403). Two modes — ONE_OWNER (one BDM or Unassigned) and ROUND_ROBIN
 *     (2–5 BDMs, dealt evenly in the order picked). One PostgreSQL transaction (all-or-nothing), every lead's timeline
 *     gets "Reassigned from <Old> → <New> by <Actor>", the in-memory v854 cache is re-synced from the returned rows.
 *  2. Role-based Bolna web practice calls (POST /api/v12138/bolna/web-call/session): the desk → agent map lives only
 *     here (client agent_id is ignored). Support (Ananya) → CMD + Sub-Admins (Meghna / Monika); Franchise (Priya) →
 *     the 5 Franchise BDMs + CMD; Student Leads (Riya) / Alumni (Meera) → Counselors + New Leads / IVR team + CMD.
 *     Partners (Arpita's 4 JV centers included) → 403 everywhere. Every attempt is logged in samyak_v12138_bolna_calls
 *     with call_channel = 'web_practice'. Bolna's JSON + HTTP status are returned unchanged (429 at_capacity kept).
 *  3. Practice feedback loop (bolna_practice_feedback): POST (authorized staff) / GET (own rows; CMD all desks with
 *     filters + recording link) / PATCH (CMD only: status + cmd_notes).
 *  4. Added By rank (TKT-2026-1076): IVR / New Leads team only, names merged across branch prefixes ("JP - X" = "X").
 *  5. GET /api/v12162/status: viewer flags for the UI (bulk reassign, practice desks, feedback queue).
 * ============================================================================
 */

const crypto = require('crypto');

const VER_V12162 = 'v12.1.62';
const GATE_V12162 = 181;
const BOLNA_WEB_CALL_URL_V12162 = 'https://api.bolna.ai/web-call/session';

/** Public desk key → fleet desk key + agent. The ONLY place a practice agent is resolved. */
const PRACTICE_DESKS_V12162 = Object.freeze({
  support: Object.freeze({ key: 'support', fleetDesk: 'student_support', persona: 'Ananya', label: 'Student Support', agentId: '6562f182-4d19-40b6-8627-9576376bd22b' }),
  franchise: Object.freeze({ key: 'franchise', fleetDesk: 'franchise', persona: 'Priya', label: 'Franchise Sales', agentId: 'e0e8596b-45ea-4456-910c-a44252534161' }),
  student_leads: Object.freeze({ key: 'student_leads', fleetDesk: 'student_lead', persona: 'Riya', label: 'Student Leads', agentId: '584e8aea-c204-40d0-8eec-6b74ae85d030' }),
  alumni: Object.freeze({ key: 'alumni', fleetDesk: 'student_alumni', persona: 'Meera', label: 'Alumni & Students', agentId: '135916e5-251c-4f6c-9a93-ef21958e6574' })
});
const PRACTICE_DESK_KEYS_V12162 = Object.freeze(Object.keys(PRACTICE_DESKS_V12162));
const ISSUE_TAGS_V12162 = Object.freeze(['Pronunciation/Accent', 'Slow/Pause', 'Wrong Samyak Info', 'Interrupted Too Fast', 'Tone/Script']);
const FEEDBACK_STATUSES_V12162 = Object.freeze(['open', 'fixed_in_prompt', 'dismissed']);
const PRACTICE_MAX_SECONDS_V12162 = 300;
const BULK_MAX_V12162 = 1000;
const ROUND_ROBIN_MIN_V12162 = 2;
const ROUND_ROBIN_MAX_V12162 = 5;

function cleanStr(v) { return v == null ? '' : String(v).replace(/\u0000/g, '').trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function shortOwner(n) { const s = cleanStr(n).replace(/^[A-Z]{1,4}\s*-\s*/i, ''); return s || 'Unassigned'; }
const deny = (res, status, code, error) => res.status(status).json({ ok: false, code, error });

// ---------------------------------------------------------------------------
// 1. Idempotent schema
// ---------------------------------------------------------------------------
const DDL_V12162 = Object.freeze([
  `ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS call_channel TEXT NOT NULL DEFAULT ''`,
  `ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS started_at TIMESTAMPTZ`,
  `CREATE INDEX IF NOT EXISTS idx_v12162_bolna_calls_channel ON samyak_v12138_bolna_calls (call_channel, created_at DESC) WHERE call_channel <> ''`,
  `CREATE TABLE IF NOT EXISTS bolna_practice_feedback (
     id SERIAL PRIMARY KEY,
     desk TEXT NOT NULL,
     agent_id TEXT NOT NULL DEFAULT '',
     bolna_execution_id TEXT NOT NULL DEFAULT '',
     tester_name TEXT NOT NULL DEFAULT '',
     tester_email TEXT NOT NULL DEFAULT '',
     rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
     issue_tags TEXT[] NOT NULL DEFAULT '{}',
     what_ai_said TEXT NOT NULL DEFAULT '',
     what_it_should_say TEXT NOT NULL DEFAULT '',
     status TEXT NOT NULL DEFAULT 'open',
     cmd_notes TEXT NOT NULL DEFAULT '',
     created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`,
  `ALTER TABLE bolna_practice_feedback ADD COLUMN IF NOT EXISTS practice_call_id TEXT NOT NULL DEFAULT ''`,
  `ALTER TABLE bolna_practice_feedback ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ`,
  `ALTER TABLE bolna_practice_feedback ADD COLUMN IF NOT EXISTS reviewed_by TEXT NOT NULL DEFAULT ''`,
  `CREATE INDEX IF NOT EXISTS idx_bolna_practice_feedback_created ON bolna_practice_feedback (created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_bolna_practice_feedback_tester ON bolna_practice_feedback (tester_email, created_at DESC)`
]);
const SCHEMA_V12162 = { done: false, pending: null, errors: [], skipped: 0 };
async function ensureSchemaV12162(pool) {
  if (!pool || SCHEMA_V12162.done) return SCHEMA_V12162;
  if (!SCHEMA_V12162.pending) {
    SCHEMA_V12162.pending = (async () => {
      try { await require('./samyak_v12138_bolna_franchise_engine').ensureBolnaTablesV12138(pool); } catch (_e) { /* base table may already exist */ }
      // Post-incident: read the catalog first and skip every ALTER / CREATE INDEX that is already applied, so a booting
      // instance never queues an ACCESS EXCLUSIVE lock on samyak_v12138_bolna_calls behind live traffic. Anything that
      // still has to run goes through the pool guard (lock_timeout 3s).
      const g = require('./samyak_v12162_startup_lock_guard');
      let cols = null; let idx = null;
      try {
        const [c, i] = await Promise.all([
          pool.query(`/*q:v12162-schema-cols*/ SELECT table_name, column_name FROM information_schema.columns WHERE table_schema = ANY (current_schemas(false)) AND table_name IN ('samyak_v12138_bolna_calls', 'bolna_practice_feedback')`),
          pool.query(`/*q:v12162-schema-ix*/ SELECT indexname FROM pg_indexes WHERE schemaname = ANY (current_schemas(false)) AND tablename IN ('samyak_v12138_bolna_calls', 'bolna_practice_feedback')`)
        ]);
        cols = new Set((c.rows || []).map((r) => `${String(r.table_name).toLowerCase()}.${String(r.column_name).toLowerCase()}`));
        idx = new Set((i.rows || []).map((r) => String(r.indexname).toLowerCase()));
      } catch (_e) { cols = null; idx = null; }
      for (const s of DDL_V12162) {
        if (cols && idx) {
          const ix = g.parseCreateIndexIfNotExistsV12162(s);
          if (ix && idx.has(ix)) { SCHEMA_V12162.skipped = (SCHEMA_V12162.skipped || 0) + 1; continue; }
          const add = g.parseAddColumnsIfNotExistsV12162(s);
          if (add && add.columns.every((col) => cols.has(`${add.table}.${col}`))) { SCHEMA_V12162.skipped = (SCHEMA_V12162.skipped || 0) + 1; continue; }
          if (/^\s*CREATE\s+TABLE\s+IF\s+NOT\s+EXISTS\s+bolna_practice_feedback\b/i.test(s) && Array.from(cols).some((k) => k.startsWith('bolna_practice_feedback.'))) { SCHEMA_V12162.skipped = (SCHEMA_V12162.skipped || 0) + 1; continue; }
        }
        await pool.query(s).catch((e) => SCHEMA_V12162.errors.push(cleanStr(e && e.message).slice(0, 160)));
      }
      SCHEMA_V12162.done = true;
    })().finally(() => { SCHEMA_V12162.pending = null; });
  }
  await SCHEMA_V12162.pending;
  return SCHEMA_V12162;
}

// ---------------------------------------------------------------------------
// 2. Identity helpers (pure on a classified viewer)
// ---------------------------------------------------------------------------
function classify(samyakV700, email, realEmail) {
  try { return (samyakV700 && typeof samyakV700.classifyViewerAccessV700 === 'function' && samyakV700.classifyViewerAccessV700(email, '', realEmail)) || {}; } catch (_e) { return {}; }
}
function cmdEmailV12162() { return ['mmittal', '2000', '@', 'gmail.com'].join(''); }

/**
 * Identity for v12.1.62 routes. View-As never grants: the effective identity must equal the cookie identity
 * (CMD previewing another role is treated as that role only for reads elsewhere — never here).
 */
function identityV12162(req, samyakV700) {
  const real = cleanLow(req && req.samyakVerifiedEmail);
  if (!real || !real.includes('@')) return null;
  const eff = cleanLow((req && req.samyakActorEmail) || real) || real;
  const raw = classify(samyakV700, eff, real);
  const isCmd = real === cmdEmailV12162() && eff === real;
  const sameIdentity = eff === real;
  return {
    email: eff, realEmail: real, sameIdentity, raw,
    name: cleanStr(raw.displayName) || eff.split('@')[0],
    isCmd,
    isSubAdmin: Boolean(!isCmd && sameIdentity && (raw.isSubAdmin || raw.isRealAuthSubAdmin)),
    isPartner: Boolean(raw.isPartner || raw.isArpita || raw.isMamta || raw.isFranchisePartnerScoped),
    role: cleanStr(raw.role),
    isNewLeadsIvr: Boolean(raw.isNewLeadsIvr),
    isFranchiseTeam: Boolean(raw.isFranchiseTeam || raw.isFranchiseTeamMember)
  };
}

function franchiseRosterMemberV12162(email) {
  try { return require('./samyak_v854_franchise_meritto_b2b_crm_engine').resolveStrictFiveRosterMemberV12126(email); } catch (_e) { return null; }
}
const COUNSELOR_ROLE_RE_V12162 = /(counsel+or|counsellor|telecaller|front\s*desk|center\s*head|centre\s*head|branch\s*manager)/i;

function isAllDeskSubAdminV12165(email) {
  const em = cleanLow(email);
  if (!em) return false;
  try {
    const named = require('./samyak_v12144_mega_release_engine').loadNamedEmailsV12144({});
    return (named.MEGHNA || []).includes(em) || (named.MONIKA || []).includes(em);
  } catch (_e) { return false; }
}

/** Pure: which practice desks may this identity open? Partners: none. */
function practiceDesksForV12162(id, rosterMember) {
  if (!id || !id.sameIdentity && !id.isCmd) return [];
  if (id.isPartner) return [];
  if (id.isCmd) return PRACTICE_DESK_KEYS_V12162.slice();
  // v12.1.65: Meghna + Monika (Sub-Admin parity) practise on all 4 desks, like CMD. Bulk / Auto-Pilot stays CMD only.
  if (id.sameIdentity && isAllDeskSubAdminV12165(id.email)) return PRACTICE_DESK_KEYS_V12162.slice();
  const out = [];
  if (id.isSubAdmin) out.push('support');
  if (rosterMember) out.push('franchise');
  const studentSide = !rosterMember && !id.isFranchiseTeam && (id.isNewLeadsIvr || COUNSELOR_ROLE_RE_V12162.test(id.role));
  if (studentSide) out.push('student_leads', 'alumni');
  return out;
}

/** Pure: bulk-reassign permission. acl = resolveFranchiseB2bAclV854(viewer). */
function bulkReassignAllowedV12162(id, acl) {
  if (!id || id.isPartner) return { allowed: false, reason: 'PARTNER' };
  if (id.isCmd) return { allowed: true, reason: 'CMD' };
  if (!id.sameIdentity) return { allowed: false, reason: 'VIEW_AS' };
  if (id.isSubAdmin) return { allowed: true, reason: 'SUB_ADMIN' };
  if (acl && acl.allowed && acl.canBulkManage) return { allowed: true, reason: 'FRANCHISE_LEAD_MANAGER' };
  return { allowed: false, reason: acl && acl.allowed ? 'BDM_NO_BULK' : 'NOT_FRANCHISE_TEAM' };
}

// ---------------------------------------------------------------------------
// 3. Bulk reassign (pure plan + SQL)
// ---------------------------------------------------------------------------
/**
 * Pure: resolve the target owners. Returns { ok, owners: [{name,email}] , error }.
 *  ONE_OWNER:  toOwner = a roster BDM or 'Unassigned'.
 *  ROUND_ROBIN: toOwners = 2–5 distinct roster BDMs (order kept).
 */
function resolveBulkTargetsV12162(mode, body, resolveMember) {
  const b = body || {};
  const res = typeof resolveMember === 'function' ? resolveMember : franchiseRosterMemberV12162;
  if (mode === 'ONE_OWNER') {
    const t = cleanStr(b.toOwner);
    if (/^unassigned$/i.test(t)) return { ok: true, owners: [{ name: 'Unassigned', email: '' }] };
    const m = res(t);
    if (!m) return { ok: false, error: 'Pick one owner: Dev, Komal, Karan, Gautam, Shilpa or Unassigned.' };
    return { ok: true, owners: [{ name: m.name, email: m.email }] };
  }
  if (mode === 'ROUND_ROBIN') {
    const seen = new Set(); const owners = [];
    for (const nm of (Array.isArray(b.toOwners) ? b.toOwners : []).slice(0, 10)) {
      const m = res(nm);
      if (!m) return { ok: false, error: 'Every round-robin owner must be one of the 5 Franchise BDMs.' };
      if (!seen.has(cleanLow(m.email))) { seen.add(cleanLow(m.email)); owners.push({ name: m.name, email: m.email }); }
    }
    if (owners.length < ROUND_ROBIN_MIN_V12162 || owners.length > ROUND_ROBIN_MAX_V12162) return { ok: false, error: 'Tick 2 to 5 BDMs for round-robin.' };
    return { ok: true, owners };
  }
  return { ok: false, error: 'mode must be ONE_OWNER or ROUND_ROBIN.' };
}

/** Pure: deal leadIds across owners in order (lead i → owner i mod n). */
function planBulkV12162(leadIds, owners) {
  return leadIds.map((id, i) => ({ leadId: id, owner: owners[i % owners.length] }));
}

function bulkUpdateSqlV12162() {
  // One statement over unnest(): owners differ per lead in round-robin; the old owner is read inside the same row
  // lock so the timeline note always names the owner that was actually replaced.
  return `/*q:v12162-bulk-reassign*/ WITH plan AS (
      SELECT * FROM unnest($1::text[], $2::text[], $3::text[]) AS p(lead_id, owner_name, owner_email)
    ), old AS (
      SELECT f.lead_id, COALESCE(NULLIF(TRIM(f.owner_name), ''), 'Unassigned') AS old_owner
        FROM franchise_b2b_leads_v854 f JOIN plan p ON p.lead_id = f.lead_id FOR UPDATE OF f
    )
    UPDATE franchise_b2b_leads_v854 f SET
        owner_name = p.owner_name,
        owner_email = p.owner_email,
        owner_active = (p.owner_email <> '' OR p.owner_name = 'Unassigned'), -- same as normalizeOwnerInputV854
        timeline_json = COALESCE(CASE WHEN jsonb_typeof(f.timeline_json::jsonb) = 'array' THEN f.timeline_json::jsonb END, '[]'::jsonb)
          || jsonb_build_array(jsonb_build_object(
               'ts', $4::text, 'type', 'BULK_REASSIGNED', 'actor', $5::text, 'stage', COALESCE(f.stage, ''),
               'note', 'Reassigned from ' || regexp_replace(o.old_owner, '^[A-Za-z]{1,4}\\s*-\\s*', '') || ' → ' ||
                       regexp_replace(p.owner_name, '^[A-Za-z]{1,4}\\s*-\\s*', '') || ' by ' || $5::text)),
        updated_at = NOW()
      FROM plan p JOIN old o ON o.lead_id = p.lead_id
     WHERE f.lead_id = p.lead_id
     RETURNING f.*, o.old_owner AS v12162_old_owner`;
}

function nowIstStampV12162() {
  const d = new Date(Date.now() + 19800000);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())}`;
}

// ---------------------------------------------------------------------------
// 4. Added By rank — IVR / New Leads team only, names merged across branch prefixes (TKT-2026-1076)
// ---------------------------------------------------------------------------
function nameKeyV12162(n) { return cleanLow(cleanStr(n).replace(/^[A-Z]{1,4}\s*-\s*/i, '').replace(/\s*\(.*?\)\s*/g, ' ')).replace(/[^a-z]+/g, ' ').trim(); }

/** Pure: merge rows whose names differ only by a branch prefix ("JP - Deepika" = "Deepika"); then keep IVR names only. */
function addedByIvrOnlyV12162(rows, ivrNameKeys) {
  const merged = new Map();
  for (const r of Array.isArray(rows) ? rows : []) {
    const k = nameKeyV12162(r && r.name);
    if (!k) continue;
    const cur = merged.get(k);
    if (!cur) { merged.set(k, Object.assign({}, r, { name: shortOwner(r.name), count: Number(r.count || 0), _amt: r._amt == null ? null : Number(r._amt || 0) })); continue; }
    cur.count += Number(r.count || 0);
    if (cur._amt != null || r._amt != null) cur._amt = Number(cur._amt || 0) + Number(r._amt || 0);
    const br = new Set(String(cur.branches || '').split(',').concat(String(r.branches || '').split(',')).map(cleanStr).filter(Boolean));
    cur.branches = Array.from(br).join(', ');
  }
  let out = Array.from(merged.values());
  // v12.1.63 (TKT-1076): fail closed — no known IVR / New Leads names means an empty rank, never everyone.
  if (!(ivrNameKeys instanceof Set) || !ivrNameKeys.size) return [];
  out = out.filter((r) => ivrNameKeys.has(nameKeyV12162(r.name)));
  return out;
}

const IVR_NAMES_V12162 = { set: null, at: 0 };
function ivrNameKeysV12162(samyakV700) {
  if (IVR_NAMES_V12162.set && Date.now() - IVR_NAMES_V12162.at < 30 * 60 * 1000) return IVR_NAMES_V12162.set;
  const s = new Set();
  let emails = [];
  try { emails = Array.from((samyakV700 && samyakV700.IVR_TEAM_EMAILS_V997) || require('./samyak_v700_apple_os_engine').IVR_TEAM_EMAILS_V997 || []); } catch (_e) { emails = []; }
  for (const e of emails) {
    const v = classify(samyakV700, e, e);
    const k = nameKeyV12162(v.displayName);
    if (k && !/@/.test(cleanStr(v.displayName)) && k !== nameKeyV12162(String(e).split('@')[0])) s.add(k);
  }
  IVR_NAMES_V12162.set = s; IVR_NAMES_V12162.at = Date.now();
  return s;
}

// ---------------------------------------------------------------------------
// 5. Practice feedback (pure validation + query builder)
// ---------------------------------------------------------------------------
function validateFeedbackV12162(b) {
  const x = b || {};
  const desk = cleanLow(x.desk);
  if (!PRACTICE_DESKS_V12162[desk]) return { ok: false, error: 'desk must be support, franchise, student_leads or alumni.' };
  const rating = parseInt(x.rating, 10);
  if (!(rating >= 1 && rating <= 5)) return { ok: false, error: 'Rating must be 1 to 5.' };
  const tags = Array.from(new Set((Array.isArray(x.issueTags) ? x.issueTags : (Array.isArray(x.issue_tags) ? x.issue_tags : [])).map(cleanStr).filter((t) => ISSUE_TAGS_V12162.includes(t))));
  const execId = cleanStr(x.bolnaExecutionId || x.bolna_execution_id || x.runId).slice(0, 120);
  return {
    ok: true,
    row: {
      desk, rating, tags,
      agentId: PRACTICE_DESKS_V12162[desk].agentId,
      execId: /^[A-Za-z0-9_.:-]*$/.test(execId) ? execId : '',
      practiceCallId: /^WEB-[A-Za-z0-9-]{6,60}$/.test(cleanStr(x.practiceCallId)) ? cleanStr(x.practiceCallId) : '',
      said: cleanStr(x.whatAiSaid || x.what_ai_said).slice(0, 2000),
      should: cleanStr(x.whatItShouldSay || x.what_it_should_say).slice(0, 2000)
    }
  };
}

/** { where, params } — CMD sees all with filters; staff are pinned to their own email. Every value is bound. */
function buildFeedbackQueryV12162(q, viewer) {
  const x = q || {};
  const params = [];
  const add = (v) => { params.push(v); return `$${params.length}`; };
  const conds = ['TRUE'];
  if (!viewer.isCmd) conds.push(`f.tester_email = ${add(viewer.email)}`);
  const desk = cleanLow(x.desk);
  if (PRACTICE_DESKS_V12162[desk]) conds.push(`f.desk = ${add(desk)}`);
  const st = cleanLow(x.status);
  if (FEEDBACK_STATUSES_V12162.includes(st)) conds.push(`f.status = ${add(st)}`);
  const staff = cleanStr(x.staff).slice(0, 80);
  if (viewer.isCmd && staff) { const p = add(`%${staff.replace(/[%_\\]/g, (m) => `\\${m}`)}%`); conds.push(`(f.tester_name ILIKE ${p} OR f.tester_email ILIKE ${p})`); }
  const page = Math.max(1, Math.min(1000, parseInt(x.page, 10) || 1));
  return { where: conds.join(' AND '), params, page, pageSize: 50 };
}

function safeHttps(u) { const s = cleanStr(u).slice(0, 1000); return /^https:\/\/[^\s"'<>]+$/i.test(s) ? s : ''; }

// ---------------------------------------------------------------------------
// 6. HTTP
// ---------------------------------------------------------------------------
async function defaultHttpV12162(method, url, apiKey, body, timeoutMs) {
  const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
  const t = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs || 10000) : null;
  try {
    const r = await fetch(url, { method, headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' }, body: body !== undefined ? JSON.stringify(body) : undefined, signal: ctrl ? ctrl.signal : undefined });
    const raw = await r.text().catch(() => '');
    let json = null; try { json = JSON.parse(raw); } catch (_e) { json = null; }
    return { status: r.status, json, raw: raw.slice(0, 4000) };
  } catch (e) {
    return { status: 0, json: null, raw: '', error: cleanStr(e && (e.name === 'AbortError' ? 'timeout' : e.message)).slice(0, 160) };
  } finally { if (t) clearTimeout(t); }
}

// ---------------------------------------------------------------------------
// 7. Routes
// ---------------------------------------------------------------------------
/** Mount BEFORE the v12.1.49 / v12.1.38 Bolna engines (the paths are new; order only matters for the shared prefix). */
function mountV12162Routes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : (() => null);
  const samyakV700 = deps.samyakV700 || null;
  const env = deps.env || process.env;
  const http = typeof deps.httpImpl === 'function' ? deps.httpImpl : defaultHttpV12162;
  const v854 = () => deps.v854 || require('./samyak_v854_franchise_meritto_b2b_crm_engine');
  const rosterOf = typeof deps.rosterOf === 'function' ? deps.rosterOf : franchiseRosterMemberV12162;

  // ---- 1. Franchise bulk reassign -----------------------------------------------------------------
  function franchiseAclFor(id) {
    try { return v854().resolveFranchiseB2bAclV854(Object.assign({}, id.raw, { email: id.email })) || { allowed: false }; } catch (_e) { return { allowed: false }; }
  }
  app.post('/api/v12162/franchise/bulk-reassign', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const id = identityV12162(req, samyakV700);
    if (!id) return deny(res, 401, 'LOGIN_REQUIRED', 'Login required.');
    const perm = bulkReassignAllowedV12162(id, franchiseAclFor(id));
    if (!perm.allowed) return deny(res, 403, 'BULK_REASSIGN_FORBIDDEN_V12162', 'Bulk reassign is for Dev, Komal, Sub-Admins & CMD.');
    const b = req.body || {};
    const mode = cleanStr(b.mode).toUpperCase();
    const ids = Array.from(new Set((Array.isArray(b.leadIds) ? b.leadIds : []).map(cleanStr).filter((x) => /^[A-Za-z0-9_.:-]{1,80}$/.test(x))));
    if (!ids.length) return deny(res, 400, 'NO_LEADS_SELECTED_V12162', 'Select at least one lead.');
    if (ids.length > BULK_MAX_V12162) return deny(res, 400, 'TOO_MANY_LEADS_V12162', `At most ${BULK_MAX_V12162} leads per reassign.`);
    const t = resolveBulkTargetsV12162(mode, b, rosterOf);
    if (!t.ok) return deny(res, 400, 'BULK_TARGET_INVALID_V12162', t.error);
    const pool = getPool();
    if (!pool) return deny(res, 503, 'DB_UNAVAILABLE', 'Database unavailable.');
    const plan = planBulkV12162(ids, t.owners);
    let client = null; let rows = [];
    try {
      client = await pool.connect();
      await client.query('BEGIN');
      await client.query(`SET LOCAL lock_timeout = '5s'`);
      const r = await client.query(bulkUpdateSqlV12162(), [plan.map((p) => p.leadId), plan.map((p) => p.owner.name), plan.map((p) => p.owner.email), nowIstStampV12162(), id.name]);
      rows = r.rows || [];
      if (rows.length !== ids.length) {
        await client.query('ROLLBACK');
        const found = new Set(rows.map((x) => x.lead_id));
        return deny(res, 409, 'BULK_LEADS_MISSING_V12162', `${ids.length - rows.length} selected lead(s) no longer exist — nothing was changed. Refresh and try again. (${ids.filter((x) => !found.has(x)).slice(0, 5).join(', ')})`);
      }
      await client.query('COMMIT');
    } catch (e) {
      if (client) await client.query('ROLLBACK').catch(() => {});
      console.error('[V12162_BULK_REASSIGN_ERR]', e && e.message);
      return deny(res, 500, 'BULK_REASSIGN_FAILED_V12162', 'Reassign failed — nothing was changed.');
    } finally { if (client) client.release(); }
    // Re-sync the in-memory list cache from the committed rows (list + detail must agree immediately).
    try { const m = v854(); if (typeof m.syncLeadFromPgRowV12158 === 'function') rows.forEach((row) => m.syncLeadFromPgRowV12158(row)); } catch (_e) { /* cache refreshes on next hydrate */ }
    const distribution = {};
    const items = rows.map((row) => { const n = shortOwner(row.owner_name); distribution[n] = (distribution[n] || 0) + 1; return { leadId: row.lead_id, from: shortOwner(row.v12162_old_owner), to: n }; });
    console.log(`[V12162_BULK_REASSIGN] by=${id.email} mode=${mode} n=${rows.length} ${Object.entries(distribution).map(([k, v]) => `${k}:${v}`).join(' ')}`);
    return res.json({ ok: true, version: VER_V12162, mode, updatedCount: rows.length, distribution, items });
  });

  // ---- 2. Bolna web practice session --------------------------------------------------------------
  app.post('/api/v12138/bolna/web-call/session', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const id = identityV12162(req, samyakV700);
    if (!id) return deny(res, 401, 'LOGIN_REQUIRED', 'Login required.');
    if (id.isPartner) return deny(res, 403, 'PRACTICE_PARTNER_BLOCKED_V12162', 'AI practice calls are not available for partner accounts.');
    const b = req.body || {};
    const deskKey = cleanLow(b.desk);
    const desk = PRACTICE_DESKS_V12162[deskKey];
    if (!desk) return deny(res, 400, 'PRACTICE_DESK_INVALID_V12162', 'desk must be support, franchise, student_leads or alumni.');
    const allowed = practiceDesksForV12162(id, rosterOf(id.email));
    if (!allowed.includes(deskKey)) return deny(res, 403, 'PRACTICE_DESK_FORBIDDEN_V12162', `The ${desk.label} practice desk is not part of your role.`);
    const apiKey = cleanStr(env.BOLNA_API_KEY);
    if (!apiKey) return deny(res, 503, 'BOLNA_API_KEY_MISSING', 'AI practice is not configured on the server.');
    // Only flat, short, string scenario values pass through; agent_id from the client is never read.
    const scenario = {};
    const ud = (b.user_data && typeof b.user_data === 'object' && !Array.isArray(b.user_data)) ? b.user_data : {};
    for (const [k, v] of Object.entries(ud).slice(0, 12)) {
      if (!/^[a-z][a-z0-9_]{0,39}$/.test(k) || ['agent_id', 'practice_mode', 'tester_name'].includes(k)) continue;
      if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') scenario[k] = typeof v === 'string' ? cleanStr(v).slice(0, 120) : v;
    }
    const payload = { agent_id: desk.agentId, user_data: Object.assign({}, scenario, { practice_mode: true, tester_name: id.name }) };
    const practiceCallId = `WEB-${Date.now().toString(36)}-${crypto.randomBytes(4).toString('hex')}`;
    const r = await http('POST', BOLNA_WEB_CALL_URL_V12162, apiKey, payload, 15000);
    const pool = getPool();
    if (pool) {
      ensureSchemaV12162(pool).then(() => pool.query(`/*q:v12162-practice-log*/ INSERT INTO samyak_v12138_bolna_calls
          (call_id, desk, agent_id, initiated_by, initiated_by_name, initiated_by_email, status, call_status, purpose, call_channel, started_at, bolna_execution_id, raw_payload_json, created_at, updated_at)
          VALUES ($1, $2, $3, 'WEB_PRACTICE', $4, $5, $6, $6, 'PRACTICE', 'web_practice', NOW(), $7, $8::jsonb, NOW(), NOW())`,
        [practiceCallId, desk.fleetDesk, desk.agentId, id.name, id.email, r.status >= 200 && r.status < 300 ? 'PRACTICE_SESSION' : `PRACTICE_HTTP_${r.status || 0}`,
          cleanStr((r.json && (r.json.execution_id || r.json.run_id || r.json.id)) || '').slice(0, 120),
          JSON.stringify({ practice: true, desk: deskKey, scenarioKeys: Object.keys(scenario), bolnaHttp: r.status })]))
        .catch((e) => console.error('[V12162_PRACTICE_LOG_ERR]', e && e.message));
    }
    console.log(`[V12162_PRACTICE_SESSION] desk=${deskKey} by=${id.email} http=${r.status}`);
    res.setHeader('X-Samyak-Practice-Call-Id', practiceCallId);
    res.setHeader('X-Samyak-Practice-Max-Seconds', String(PRACTICE_MAX_SECONDS_V12162));
    if (!r.status) return deny(res, 502, 'BOLNA_UNREACHABLE_V12162', 'Could not reach the AI voice service. Try again in a minute.');
    if (r.json != null) return res.status(r.status).json(r.json);
    return res.status(r.status).type('text/plain').send(cleanStr(r.raw).slice(0, 2000));
  });

  // ---- 3. Practice feedback -------------------------------------------------------------------------
  app.post('/api/v12138/bolna/practice-feedback', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const id = identityV12162(req, samyakV700);
    if (!id) return deny(res, 401, 'LOGIN_REQUIRED', 'Login required.');
    if (id.isPartner) return deny(res, 403, 'PRACTICE_PARTNER_BLOCKED_V12162', 'AI practice is not available for partner accounts.');
    const v = validateFeedbackV12162(req.body);
    if (!v.ok) return deny(res, 400, 'FEEDBACK_INVALID_V12162', v.error);
    if (!practiceDesksForV12162(id, rosterOf(id.email)).includes(v.row.desk)) return deny(res, 403, 'PRACTICE_DESK_FORBIDDEN_V12162', 'This practice desk is not part of your role.');
    const pool = getPool();
    if (!pool) return deny(res, 503, 'DB_UNAVAILABLE', 'Database unavailable.');
    try {
      await ensureSchemaV12162(pool);
      const r = await pool.query(`/*q:v12162-fb-insert*/ INSERT INTO bolna_practice_feedback (desk, agent_id, bolna_execution_id, tester_name, tester_email, rating, issue_tags, what_ai_said, what_it_should_say, practice_call_id)
          VALUES ($1, $2, $3, $4, $5, $6, $7::text[], $8, $9, $10) RETURNING id, created_at`,
        [v.row.desk, v.row.agentId, v.row.execId, id.name, id.email, v.row.rating, v.row.tags, v.row.said, v.row.should, v.row.practiceCallId]);
      if (v.row.execId && v.row.practiceCallId) {
        pool.query(`/*q:v12162-practice-exec*/ UPDATE samyak_v12138_bolna_calls SET bolna_execution_id = $1, updated_at = NOW() WHERE call_id = $2 AND initiated_by_email = $3 AND COALESCE(bolna_execution_id, '') = ''`, [v.row.execId, v.row.practiceCallId, id.email]).catch(() => {});
      }
      return res.json({ ok: true, id: r.rows && r.rows[0] && r.rows[0].id, createdAt: r.rows && r.rows[0] && r.rows[0].created_at });
    } catch (e) {
      console.error('[V12162_FEEDBACK_ERR]', e && e.message);
      return deny(res, 500, 'FEEDBACK_SAVE_FAILED_V12162', 'Could not save feedback.');
    }
  });

  app.get('/api/v12138/bolna/practice-feedback', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const id = identityV12162(req, samyakV700);
    if (!id) return deny(res, 401, 'LOGIN_REQUIRED', 'Login required.');
    if (id.isPartner) return deny(res, 403, 'PRACTICE_PARTNER_BLOCKED_V12162', 'AI practice is not available for partner accounts.');
    if (!id.isCmd && !practiceDesksForV12162(id, rosterOf(id.email)).length) return deny(res, 403, 'PRACTICE_FORBIDDEN_V12162', 'AI practice is not part of your role.');
    const pool = getPool();
    if (!pool) return deny(res, 503, 'DB_UNAVAILABLE', 'Database unavailable.');
    const q = buildFeedbackQueryV12162(req.query || {}, id);
    try {
      await ensureSchemaV12162(pool);
      const off = (q.page - 1) * q.pageSize;
      const [rows, cnt] = await Promise.all([
        pool.query(`/*q:v12162-fb-list*/ SELECT f.*, c.recording_url, c.call_id AS log_call_id, (COALESCE(c.transcript, '') <> '') AS has_transcript
            FROM bolna_practice_feedback f
            LEFT JOIN LATERAL (SELECT b.recording_url, b.call_id, b.transcript FROM samyak_v12138_bolna_calls b
                                WHERE (f.bolna_execution_id <> '' AND b.bolna_execution_id = f.bolna_execution_id)
                                   OR (f.practice_call_id <> '' AND b.call_id = f.practice_call_id)
                                ORDER BY (b.initiated_by = 'BOLNA_WEBHOOK') DESC, b.created_at DESC LIMIT 1) c ON TRUE
           WHERE ${q.where} ORDER BY f.created_at DESC, f.id DESC LIMIT ${q.pageSize} OFFSET ${off}`, q.params),
        pool.query(`/*q:v12162-fb-count*/ SELECT COUNT(*)::int AS n, COUNT(*) FILTER (WHERE f.status = 'open')::int AS open_n FROM bolna_practice_feedback f WHERE ${q.where}`, q.params)
      ]);
      const c0 = (cnt.rows && cnt.rows[0]) || {};
      return res.json({
        ok: true, scope: id.isCmd ? 'ALL' : 'MINE', page: q.page, pageSize: q.pageSize, total: Number(c0.n || 0), open: Number(c0.open_n || 0),
        canReview: id.isCmd, desks: PRACTICE_DESK_KEYS_V12162.map((k) => ({ key: k, persona: PRACTICE_DESKS_V12162[k].persona, label: PRACTICE_DESKS_V12162[k].label })),
        issueTags: ISSUE_TAGS_V12162, statuses: FEEDBACK_STATUSES_V12162,
        rows: (rows.rows || []).map((r) => ({
          id: r.id, desk: r.desk, persona: (PRACTICE_DESKS_V12162[r.desk] || {}).persona || '', rating: r.rating, issueTags: r.issue_tags || [],
          whatAiSaid: r.what_ai_said, whatItShouldSay: r.what_it_should_say, status: r.status, cmdNotes: r.cmd_notes,
          testerName: r.tester_name, testerEmail: id.isCmd ? r.tester_email : '', executionId: id.isCmd ? r.bolna_execution_id : '',
          recordingUrl: id.isCmd ? safeHttps(r.recording_url) : '', hasTranscript: Boolean(id.isCmd && r.has_transcript), logCallId: id.isCmd ? cleanStr(r.log_call_id) : '',
          createdAt: r.created_at, reviewedBy: id.isCmd ? r.reviewed_by : ''
        }))
      });
    } catch (e) {
      console.error('[V12162_FEEDBACK_LIST_ERR]', e && e.message);
      return deny(res, 500, 'FEEDBACK_LIST_FAILED_V12162', 'Could not load practice feedback.');
    }
  });

  app.patch('/api/v12138/bolna/practice-feedback/:id', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const id = identityV12162(req, samyakV700);
    if (!id) return deny(res, 401, 'LOGIN_REQUIRED', 'Login required.');
    if (!id.isCmd) return deny(res, 403, 'FEEDBACK_REVIEW_CMD_ONLY_V12162', 'Only CMD reviews practice feedback.');
    const fid = parseInt(req.params.id, 10);
    if (!(fid > 0)) return deny(res, 400, 'FEEDBACK_ID_INVALID_V12162', 'Invalid feedback id.');
    const b = req.body || {};
    const st = b.status === undefined ? null : cleanLow(b.status);
    if (st !== null && !FEEDBACK_STATUSES_V12162.includes(st)) return deny(res, 400, 'FEEDBACK_STATUS_INVALID_V12162', 'status must be open, fixed_in_prompt or dismissed.');
    const notes = b.cmdNotes === undefined && b.cmd_notes === undefined ? null : cleanStr(b.cmdNotes !== undefined ? b.cmdNotes : b.cmd_notes).slice(0, 2000);
    if (st === null && notes === null) return deny(res, 400, 'FEEDBACK_NOTHING_TO_UPDATE_V12162', 'Send status and/or cmdNotes.');
    const pool = getPool();
    if (!pool) return deny(res, 503, 'DB_UNAVAILABLE', 'Database unavailable.');
    try {
      await ensureSchemaV12162(pool);
      const r = await pool.query(`/*q:v12162-fb-patch*/ UPDATE bolna_practice_feedback SET status = COALESCE($2, status), cmd_notes = COALESCE($3, cmd_notes), reviewed_by = $4, updated_at = NOW()
          WHERE id = $1 RETURNING id, status, cmd_notes, updated_at`, [fid, st, notes, id.name]);
      if (!r.rows || !r.rows.length) return deny(res, 404, 'FEEDBACK_NOT_FOUND_V12162', 'Feedback not found.');
      return res.json({ ok: true, row: { id: r.rows[0].id, status: r.rows[0].status, cmdNotes: r.rows[0].cmd_notes, updatedAt: r.rows[0].updated_at } });
    } catch (e) {
      console.error('[V12162_FEEDBACK_PATCH_ERR]', e && e.message);
      return deny(res, 500, 'FEEDBACK_UPDATE_FAILED_V12162', 'Could not update feedback.');
    }
  });

  // ---- 4. Status (viewer flags for the UI) ---------------------------------------------------------
  app.get('/api/v12162/status', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const id = identityV12162(req, samyakV700);
    if (!id) return deny(res, 401, 'LOGIN_REQUIRED', 'Login required.');
    const desks = practiceDesksForV12162(id, rosterOf(id.email));
    const bulk = bulkReassignAllowedV12162(id, franchiseAclFor(id));
    return res.json({
      ok: true, version: VER_V12162, gate: GATE_V12162,
      viewer: { isCmd: id.isCmd, isPartner: id.isPartner, name: id.name },
      bulkReassign: { allowed: bulk.allowed, owners: ['Dev', 'Komal', 'Karan', 'Gautam', 'Shilpa'], max: BULK_MAX_V12162 },
      practice: { desks: desks.map((k) => ({ key: k, persona: PRACTICE_DESKS_V12162[k].persona, label: PRACTICE_DESKS_V12162[k].label })), maxSeconds: PRACTICE_MAX_SECONDS_V12162, issueTags: ISSUE_TAGS_V12162 },
      feedbackQueue: id.isCmd
    });
  });

  return { ensureSchema: () => ensureSchemaV12162(getPool()) };
}

function startV12162BootJobs({ getPool } = {}) {
  if (cleanStr(process.env.SAMYAK_V12162_BOOT) === '0') return null;
  const t = setTimeout(() => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    if (pool) ensureSchemaV12162(pool).then((s) => console.log(`[V12162_SCHEMA] ok errors=${s.errors.length} skipped=${s.skipped || 0}`)).catch((e) => console.error('[V12162_SCHEMA_ERR]', e && e.message));
  }, Number(process.env.SAMYAK_V12162_BOOT_DELAY_MS || 25000));
  if (t.unref) t.unref();
  return t;
}

module.exports = {
  VER_V12162, GATE_V12162, PRACTICE_DESKS_V12162, PRACTICE_DESK_KEYS_V12162, ISSUE_TAGS_V12162, FEEDBACK_STATUSES_V12162,
  PRACTICE_MAX_SECONDS_V12162, BOLNA_WEB_CALL_URL_V12162, DDL_V12162, SCHEMA_V12162,
  identityV12162, practiceDesksForV12162, isAllDeskSubAdminV12165, bulkReassignAllowedV12162, resolveBulkTargetsV12162, planBulkV12162, bulkUpdateSqlV12162, nowIstStampV12162,
  nameKeyV12162, addedByIvrOnlyV12162, ivrNameKeysV12162, validateFeedbackV12162, buildFeedbackQueryV12162, ensureSchemaV12162,
  mountV12162Routes, startV12162BootJobs
};
