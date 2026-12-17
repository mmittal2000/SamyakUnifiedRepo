'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.60 (Gate 179)
 *
 *  1. 3-Tier Auto-Approval Engine — LIVE / Dry-Run mode persisted in PostgreSQL (samyak_v12160_settings), audit-logged
 *     (samyak_v12160_settings_audit), instant on every instance (no redeploy):
 *       GET  /api/v12160/auto-approval/mode       any signed-in viewer (read-only pill); canToggle = CMD only
 *       PUT  /api/v12160/auto-approval/mode       CMD only (403 AUTO_APPROVAL_TOGGLE_CMD_ONLY_V12160 for everyone else)
 *       GET  /api/v12160/auto-approval/audit      CMD + Sub-Admin
 *     The v12.1.44 runner reads the persisted mode before every tick (RUNTIME_V12144.modeResolverV12160). Tier rules are
 *     unchanged: Tier 1 only after >= 6 working hours untouched (Mon–Sat 10–7 IST, Sundays + SAMYAK_APPROVAL_HOLIDAYS_IST
 *     paused), Tier 2 human batch only, Tier 3 never auto-approved.
 *     Boot seed: when no row exists, SAMYAK_V12160_AUTO_APPROVAL_DEFAULT (LIVE | DRY_RUN) is written once with actor
 *     "deploy:v12.1.60" (advisory lock 912160) — later CMD toggles always win.
 *  2. Franchise Leads mandatory filters (server-side, inside the v12.1.46 RBAC scope) — owners / temps / sourceBuckets /
 *     city / state / lastTalkedBy / callMin / callMax / followup / bolna → franchiseFilterSqlV12160; facets with live counts
 *     at GET /api/v12160/franchise/facets (Dev / Komal / Admins: every rep + Unassigned; Karan / Gautam / Shilpa: own +
 *     Unassigned — the same scope the list uses).
 *  3. Students server-side filters (statuses / course / dueMin / dueMax / admFrom / admTo) → studentFilterSqlV12160.
 *  4. Right-edge Smart Filter: GET /api/v12160/smart-filter/modules, /:module/facets, /:module/rows (tickets, tasks,
 *     partners, fees, attendance — 100 % PostgreSQL, RBAC-scoped) + Saved Functional Views (samyak_v12160_saved_views).
 *  5. Universal Activity & AI Pulse: GET /api/v12160/pulse/feed?scope=I|WE, /pulse/next-actions, /pulse/analytics.
 *     I = every signed-in staff member (own data only). WE = CMD, Sub-Admin (Meghna, Monika) org-wide; Franchise team
 *     leads (Dev / Komal) Franchise-only. Everyone else 403 PULSE_WE_FORBIDDEN_V12160. Monika / Priyanka never see
 *     salary / CTC / payroll items.
 *  6. GET /api/v12160/status → { version, gate, autoApproval, pulse, smartFilter }.
 * ============================================================================
 */

const VER_V12160 = 'v12.1.60';
const GATE_V12160 = 179;
const AA_KEY_V12160 = 'auto_approval_mode';
const AA_LOCK_V12160 = 912160;
const IST_MS = 19800000;
const MODES_V12160 = Object.freeze(['LIVE', 'DRY_RUN']);
const SALARY_RE_V12160 = /salary|ctc|payroll|increment|appraisal|compensation/i;

function cleanStr(v) { return v == null ? '' : String(v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function num(v) { const n = Number(String(v == null ? '' : v).replace(/[₹,\s]/g, '')); return Number.isFinite(n) ? n : 0; }
function istYmd(ms) { return new Date((ms == null ? Date.now() : ms) + IST_MS).toISOString().slice(0, 10); }
function ymdOk(v) { const s = cleanStr(v); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : ''; }
function hasPool(p) { return Boolean(p && typeof p.query === 'function'); }
function csv(raw, max, len) {
  const list = Array.isArray(raw) ? raw : cleanStr(raw).split(',');
  return Array.from(new Set(list.map((x) => cleanStr(x).slice(0, len || 64)).filter(Boolean))).slice(0, max || 20);
}
function intOrNull(v) { const s = cleanStr(v); if (!/^\d{1,6}$/.test(s)) return null; return parseInt(s, 10); }
function noStore(res) { res.setHeader('Cache-Control', 'private, no-store'); }
function envModeV12160(name) { const v = cleanStr(process.env[name]).toUpperCase().replace('-', '_'); return MODES_V12160.includes(v) ? v : ''; }

// ---------------------------------------------------------------------------
// Viewer
// ---------------------------------------------------------------------------
function v44() { return require('./samyak_v12144_mega_release_engine'); }
function viewerV12160(req, deps) {
  let v = null;
  try { v = v44().resolveViewerV12144(req, deps); } catch (_e) { v = null; }
  if (!v) return null;
  let raw = null;
  try {
    const asEmail = cleanLow(req.headers && req.headers['x-samyak-user']) || cleanLow(req.samyakVerifiedEmail);
    raw = deps.samyakV700 ? deps.samyakV700.classifyViewerAccessV700(asEmail, '', cleanLow(req.samyakVerifiedEmail)) : null;
  } catch (_e) { raw = null; }
  let fr = { allowed: false };
  try { fr = (deps.v854 || require('./samyak_v854_franchise_meritto_b2b_crm_engine')).resolveFranchiseB2bAclV854(raw || v) || { allowed: false }; } catch (_e) { fr = { allowed: false }; }
  return Object.assign({}, v, { raw: raw || {}, franchise: fr });
}
function isSalaryLockedV12160(v) { return Boolean(v && !v.isCmd && ['MONIKA', 'PRIYANKA'].includes(v.named)); }
function isOrgWideV12160(v) { return Boolean(v && (v.isCmd || v.isSubAdmin)); }
/** WE (team) scope: 'ORG' for CMD / Sub-Admin, 'FRANCHISE' for Franchise team leads, '' = not allowed. */
function weScopeV12160(v) {
  if (!v) return '';
  if (isOrgWideV12160(v)) return 'ORG';
  if (v.franchise && v.franchise.allowed && v.franchise.canViewAllOwners && !v.isPartner) return 'FRANCHISE';
  return '';
}

// ---------------------------------------------------------------------------
// Tables (created on first use; no migration file — same pattern as v12.1.54 / v12.1.58)
// ---------------------------------------------------------------------------
let ensuredV12160 = null;
function ensureTablesV12160(pool) {
  if (!hasPool(pool)) return Promise.resolve(false);
  if (!ensuredV12160) {
    ensuredV12160 = (async () => {
      await pool.query(`CREATE TABLE IF NOT EXISTS samyak_v12160_settings (
        setting_key TEXT PRIMARY KEY, value_json JSONB NOT NULL, updated_by TEXT NOT NULL DEFAULT '', updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`);
      await pool.query(`CREATE TABLE IF NOT EXISTS samyak_v12160_settings_audit (
        audit_id BIGSERIAL PRIMARY KEY, setting_key TEXT NOT NULL, old_value JSONB, new_value JSONB NOT NULL,
        actor_email TEXT NOT NULL, real_email TEXT NOT NULL DEFAULT '', reason TEXT NOT NULL DEFAULT '', created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`);
      await pool.query(`CREATE INDEX IF NOT EXISTS samyak_v12160_settings_audit_key_idx ON samyak_v12160_settings_audit (setting_key, created_at DESC)`);
      await pool.query(`CREATE TABLE IF NOT EXISTS samyak_v12160_saved_views (
        view_id TEXT PRIMARY KEY, owner_email TEXT NOT NULL, module TEXT NOT NULL, name TEXT NOT NULL, filters_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), UNIQUE (owner_email, module, name))`);
      return true;
    })().catch((e) => { ensuredV12160 = null; throw e; });
  }
  return ensuredV12160;
}

// ---------------------------------------------------------------------------
// 1. Auto-approval mode (PG-persisted, audit-logged, instant)
// ---------------------------------------------------------------------------
const AA_CACHE_V12160 = { mode: '', at: 0, updatedBy: '', updatedAt: null };
const AA_TTL_MS_V12160 = 15000;

function fallbackModeV12160() {
  try { const m = cleanStr(v44().RUNTIME_V12144.runnerMode).toUpperCase(); if (MODES_V12160.includes(m)) return m; } catch (_e) { /* ignore */ }
  return envModeV12160('SAMYAK_V12144_AUTO_APPROVER_MODE') || 'DRY_RUN';
}
function applyRuntimeModeV12160(mode) {
  try { if (MODES_V12160.includes(mode)) v44().RUNTIME_V12144.runnerMode = mode; } catch (_e) { /* ignore */ }
}
/** The mode every instance must use. PG row wins; no row → in-memory / env default. Never throws. */
async function readAutoApprovalModeV12160(pool, opts = {}) {
  const now = Date.now();
  if (!opts.fresh && AA_CACHE_V12160.mode && now - AA_CACHE_V12160.at < AA_TTL_MS_V12160) return AA_CACHE_V12160.mode;
  if (!hasPool(pool)) return fallbackModeV12160();
  try {
    await ensureTablesV12160(pool);
    const r = await pool.query(`SELECT value_json, updated_by, updated_at FROM samyak_v12160_settings WHERE setting_key = $1`, [AA_KEY_V12160]);
    const row = r.rows && r.rows[0];
    const m = row ? cleanStr(row.value_json && row.value_json.mode).toUpperCase() : '';
    const mode = MODES_V12160.includes(m) ? m : fallbackModeV12160();
    Object.assign(AA_CACHE_V12160, { mode, at: now, updatedBy: row ? cleanStr(row.updated_by) : '', updatedAt: row ? row.updated_at : null, persisted: Boolean(row) });
    applyRuntimeModeV12160(mode);
    return mode;
  } catch (_e) {
    return AA_CACHE_V12160.mode || fallbackModeV12160();
  }
}
/** CMD (or the boot seed) writes the mode + one audit row in ONE transaction. */
async function setAutoApprovalModeV12160(pool, mode, actor = {}) {
  const m = cleanStr(mode).toUpperCase();
  if (!MODES_V12160.includes(m)) return { ok: false, status: 400, code: 'AUTO_APPROVAL_MODE_INVALID_V12160', error: 'mode must be LIVE or DRY_RUN.' };
  if (!hasPool(pool) || typeof pool.connect !== 'function') return { ok: false, status: 503, error: 'Database unavailable.' };
  await ensureTablesV12160(pool);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    if (actor.seedOnly) {
      const lk = await client.query('SELECT pg_try_advisory_xact_lock($1) AS ok', [AA_LOCK_V12160]);
      if (!(lk.rows && lk.rows[0] && lk.rows[0].ok)) { await client.query('ROLLBACK'); return { ok: true, skipped: 'LOCKED' }; }
    }
    const cur = await client.query(`SELECT value_json FROM samyak_v12160_settings WHERE setting_key = $1 FOR UPDATE`, [AA_KEY_V12160]);
    const old = cur.rows && cur.rows[0] ? cur.rows[0].value_json : null;
    if (actor.seedOnly && old) { await client.query('ROLLBACK'); return { ok: true, skipped: 'ALREADY_SET', mode: cleanStr(old.mode).toUpperCase() }; }
    const val = { mode: m, version: VER_V12160 };
    await client.query(`INSERT INTO samyak_v12160_settings (setting_key, value_json, updated_by, updated_at) VALUES ($1, $2::jsonb, $3, NOW())
      ON CONFLICT (setting_key) DO UPDATE SET value_json = EXCLUDED.value_json, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
    [AA_KEY_V12160, JSON.stringify(val), cleanStr(actor.email).slice(0, 200)]);
    await client.query(`INSERT INTO samyak_v12160_settings_audit (setting_key, old_value, new_value, actor_email, real_email, reason) VALUES ($1, $2::jsonb, $3::jsonb, $4, $5, $6)`,
      [AA_KEY_V12160, old ? JSON.stringify(old) : null, JSON.stringify(val), cleanStr(actor.email).slice(0, 200), cleanStr(actor.realEmail).slice(0, 200), cleanStr(actor.reason).slice(0, 300)]);
    await client.query('COMMIT');
    Object.assign(AA_CACHE_V12160, { mode: m, at: Date.now(), updatedBy: cleanStr(actor.email), updatedAt: new Date(), persisted: true });
    applyRuntimeModeV12160(m);
    return { ok: true, mode: m, previous: old ? cleanStr(old.mode).toUpperCase() : null };
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {});
    throw e;
  } finally { client.release(); }
}
function installAutoApprovalHooksV12160(getPool) {
  try {
    const rt = v44().RUNTIME_V12144;
    rt.modeResolverV12160 = () => readAutoApprovalModeV12160(getPool());
    rt.persistModeV12160 = (mode, viewer) => setAutoApprovalModeV12160(getPool(), mode, { email: viewer && viewer.email, realEmail: viewer && viewer.realEmail, reason: 'POST /api/v12144/approvals/settings' });
    return true;
  } catch (_e) { return false; }
}

// ---------------------------------------------------------------------------
// 2. Franchise Leads filters (pure SQL builders — used INSIDE listLeadsV12146's RBAC scope)
// ---------------------------------------------------------------------------
const FR_TEMPS_V12160 = Object.freeze(['HOT', 'WARM', 'NEW', 'COLD']);
const FR_FOLLOWUPS_V12160 = Object.freeze(['OVERDUE', 'TODAY', 'UPCOMING', 'NOT_CONTACTED', 'NONE']);
const FR_BOLNA_V12160 = Object.freeze(['AI_HOT', 'AI_CALLED', 'NO_AI']);
const UNASSIGNED_KEY_V12160 = '__UNASSIGNED__';
const TODAY_IST_SQL = `(NOW() AT TIME ZONE 'Asia/Kolkata')::date`;
/** Same rules as temperatureV12146 (franchise branch), as SQL. */
const FR_TEMP_SQL_V12160 = `(CASE WHEN UPPER(COALESCE(last_talked_temp,'')) = 'HOT' OR stage = 'HighInterest' THEN 'HOT'
  WHEN UPPER(COALESCE(last_talked_temp,'')) = 'WARM' OR stage IN ('Interested','Good Lead') THEN 'WARM'
  WHEN UPPER(COALESCE(last_talked_temp,'')) = 'COLD' OR stage IN ('Never','NumberIssue','Later','Average','NotPicked','Misrouted') THEN 'COLD'
  WHEN COALESCE(assigned_at, created_at) IS NULL OR COALESCE(assigned_at, created_at) >= NOW() - INTERVAL '7 days' THEN 'NEW' ELSE 'COLD' END)`;
const FR_FU_SQL_V12160 = `(CASE WHEN samyak_v12146_fu_date(next_follow_up) < ${TODAY_IST_SQL} THEN 'OVERDUE'
  WHEN samyak_v12146_fu_date(next_follow_up) = ${TODAY_IST_SQL} THEN 'TODAY'
  WHEN samyak_v12146_fu_date(next_follow_up) > ${TODAY_IST_SQL} THEN 'UPCOMING'
  WHEN last_talked_at IS NULL AND COALESCE(call_count,0) = 0 THEN 'NOT_CONTACTED' ELSE 'NONE' END)`;
const FR_OWNER_SQL_V12160 = `(CASE WHEN (COALESCE(TRIM(owner_email),'') = '' AND LOWER(TRIM(COALESCE(owner_name,''))) IN ('','unassigned')) OR LOWER(TRIM(COALESCE(owner_name,''))) = 'unassigned'
  THEN '${UNASSIGNED_KEY_V12160}' ELSE regexp_replace(TRIM(owner_name), '^JP\\s*-\\s*', '', 'i') END)`;
const FR_BOLNA_SQL_V12160 = `(CASE WHEN EXISTS (SELECT 1 FROM samyak_v12138_bolna_calls bc WHERE bc.lead_id = franchise_b2b_leads_v854.lead_id AND UPPER(COALESCE(bc.lead_temperature,'')) = 'HOT') THEN 'AI_HOT'
  WHEN EXISTS (SELECT 1 FROM samyak_v12138_bolna_calls bc WHERE bc.lead_id = franchise_b2b_leads_v854.lead_id) THEN 'AI_CALLED' ELSE 'NO_AI' END)`;

function sourceBucketIdsV12160() {
  try { const s = require('./samyak_v12146_sales_cockpit_engine'); return s.SOURCE_BUCKETS_V12146.map((b) => b.id).concat(['OTHER']); } catch (_e) { return ['OTHER']; }
}
function FRANCHISE_SOURCE_NAMES_V12166() { try { return require('./samyak_v12166_release_engine').FRANCHISE_SOURCES_V12166.map((x) => x.name).concat(['Other sources']); } catch (_e) { return []; } }
function parseFranchiseFiltersV12160(q = {}) {
  const up = (a) => a.map((x) => x.toUpperCase());
  const buckets = sourceBucketIdsV12160();
  const f = {
    owners: csv(q.owners, 20, 64),
    temps: up(csv(q.temps, 4, 12)).filter((t) => FR_TEMPS_V12160.includes(t)),
    sourceBuckets: up(csv(q.sourceBuckets, 12, 24)).filter((b) => buckets.includes(b)),
    sources: csv(q.sources, 13, 40).filter((x) => FRANCHISE_SOURCE_NAMES_V12166().includes(x)), // v12.1.66 R98: the 12 named lead sources
    followups: up(csv(q.followups || q.followup, 5, 16)).filter((t) => FR_FOLLOWUPS_V12160.includes(t)),
    bolna: up(csv(q.bolna, 3, 12)).filter((t) => FR_BOLNA_V12160.includes(t)),
    city: cleanStr(q.city).slice(0, 60),
    state: cleanStr(q.state).slice(0, 60),
    lastTalkedBy: cleanStr(q.lastTalkedBy).slice(0, 60),
    callMin: intOrNull(q.callMin),
    callMax: intOrNull(q.callMax)
  };
  f.active = Boolean(f.owners.length || f.temps.length || f.sourceBuckets.length || f.sources.length || f.followups.length || f.bolna.length || f.city || f.state || f.lastTalkedBy || f.callMin != null || f.callMax != null);
  return f;
}
/** Returns SQL conditions (ANDed by the caller) — every value bound through add(). */
function franchiseFilterSqlV12160(K, add, f) {
  if (!f || !f.active) return [];
  const out = [];
  if (f.owners.length) out.push(`${FR_OWNER_SQL_V12160} = ANY(${add(f.owners)}::text[])`);
  if (f.temps.length) out.push(`${FR_TEMP_SQL_V12160} = ANY(${add(f.temps)}::text[])`);
  if (f.sourceBuckets.length) {
    let sb = null; try { sb = require('./samyak_v12146_sales_cockpit_engine').sourceBucketSqlV12146(K); } catch (_e) { sb = null; }
    if (sb) out.push(`${sb} = ANY(${add(f.sourceBuckets)}::text[])`);
  }
  if (f.sources && f.sources.length) { try { out.push(`${require('./samyak_v12166_release_engine').franchiseSourceSqlV12166()} = ANY(${add(f.sources)}::text[])`); } catch (_e) { /* v12166 absent */ } }
  if (f.followups.length) out.push(`${FR_FU_SQL_V12160} = ANY(${add(f.followups)}::text[])`);
  if (f.bolna.length) out.push(`${FR_BOLNA_SQL_V12160} = ANY(${add(f.bolna)}::text[])`);
  if (f.city) out.push(`COALESCE(city,'') ILIKE ${add(`%${f.city}%`)}`);
  if (f.state) out.push(`COALESCE(state,'') ILIKE ${add(`%${f.state}%`)}`);
  if (f.lastTalkedBy) out.push(`COALESCE(last_talked_by,'') ILIKE ${add(`%${f.lastTalkedBy}%`)}`);
  if (f.callMin != null) out.push(`COALESCE(call_count,0) >= ${add(f.callMin)}::int`);
  if (f.callMax != null) out.push(`COALESCE(call_count,0) <= ${add(f.callMax)}::int`);
  return out;
}

// ---------------------------------------------------------------------------
// 3. Students filters (alias a = admissions)
// ---------------------------------------------------------------------------
function parseStudentFiltersV12160(q = {}) {
  const f = {
    statuses: csv(q.statuses, 8, 24).map((s) => s.toUpperCase()).filter((s) => /^[A-Z_ -]{2,24}$/.test(s)),
    course: cleanStr(q.course).slice(0, 60),
    dueMin: q.dueMin != null && cleanStr(q.dueMin) !== '' && Number.isFinite(Number(q.dueMin)) ? Math.max(0, Number(q.dueMin)) : null,
    dueMax: q.dueMax != null && cleanStr(q.dueMax) !== '' && Number.isFinite(Number(q.dueMax)) ? Math.max(0, Number(q.dueMax)) : null,
    admFrom: ymdOk(q.admFrom),
    admTo: ymdOk(q.admTo)
  };
  f.active = Boolean(f.statuses.length || f.course || f.dueMin != null || f.dueMax != null || f.admFrom || f.admTo);
  return f;
}
function studentFilterSqlV12160(add, f) {
  if (!f || !f.active) return [];
  const out = [];
  if (f.statuses.length) out.push(`UPPER(COALESCE(a.status,'')) = ANY(${add(f.statuses)}::text[])`);
  if (f.course) out.push(`COALESCE(a.course_name,'') ILIKE ${add(`%${f.course}%`)}`);
  if (f.dueMin != null) out.push(`GREATEST(0, COALESCE(a.balance_due,0)) >= ${add(f.dueMin)}::numeric`);
  if (f.dueMax != null) out.push(`GREATEST(0, COALESCE(a.balance_due,0)) <= ${add(f.dueMax)}::numeric`);
  if (f.admFrom) out.push(`a.admission_date >= ${add(f.admFrom)}::date`);
  if (f.admTo) out.push(`a.admission_date <= ${add(f.admTo)}::date`);
  return out;
}

// ---------------------------------------------------------------------------
// 4. Smart Filter modules (server-side PG, RBAC-scoped)
// ---------------------------------------------------------------------------
const TASK_DUE_SQL = `(CASE WHEN t.due_date ~ '^\\d{4}-\\d{2}-\\d{2}' THEN LEFT(t.due_date, 10)::date END)`;
const TICKET_SLA_SQL = `(CASE WHEN k.status IN ('OPEN','REOPENED','IN_PROGRESS') AND k.sla_due_at < NOW() THEN 'OVERDUE' WHEN k.status IN ('OPEN','REOPENED','IN_PROGRESS') THEN 'ON_TRACK' ELSE 'DONE' END)`;
const TASK_SLA_SQL = `(CASE WHEN COALESCE(t.status,'') <> 'DONE' AND ${TASK_DUE_SQL} < ${TODAY_IST_SQL} THEN 'OVERDUE' WHEN COALESCE(t.status,'') <> 'DONE' THEN 'ON_TRACK' ELSE 'DONE' END)`;

/** Module registry. scope(v, add) → { ok, conds } | { ok:false, status, code }. Facets are expressions over the FROM alias. */
const MODULES_V12160 = {
  tickets: {
    label: '🎫 Tickets',
    from: 'samyak_v1219_tickets k',
    scope: (v, add) => (isOrgWideV12160(v) ? { ok: true, conds: [] } : { ok: true, conds: [`(LOWER(TRIM(COALESCE(k.reporter_email,''))) = ${add(v.email)} OR ${add(v.email)} = ANY(k.assigned_to_emails))`] }),
    facets: { status: 'k.status', priority: 'k.urgency', sla: TICKET_SLA_SQL, department: 'k.category', branch: 'k.branch', reporter: 'k.reporter_name' },
    text: ['k.ticket_id', 'k.title', 'k.description', 'k.reporter_name', 'k.branch'],
    date: 'k.created_at',
    order: `CASE WHEN k.status IN ('OPEN','REOPENED','IN_PROGRESS') THEN 0 WHEN k.status = 'RESOLVED' THEN 1 ELSE 2 END, k.sla_due_at ASC NULLS LAST, k.created_at DESC`,
    cols: `k.ticket_id AS id, k.title, k.status, k.urgency AS priority, ${TICKET_SLA_SQL} AS sla, k.category AS department, k.branch, k.reporter_name AS person, k.created_at AS at, k.sla_due_at AS due_at`,
    link: (r) => `/#/tickets?focus=${encodeURIComponent(r.id)}`
  },
  tasks: {
    label: '✅ Tasks',
    from: 'samyak_v1213_tasks t',
    scope: (v, add) => (isOrgWideV12160(v) ? { ok: true, conds: [] } : { ok: true, conds: [`(LOWER(TRIM(COALESCE(t.owner_email,''))) = ${add(v.email)} OR ${add(v.email)} = ANY(COALESCE(t.co_owner_emails, ARRAY[]::text[])) OR LOWER(TRIM(COALESCE(t.assigned_by,''))) = ${add(v.email)})`] }),
    facets: { status: 't.status', priority: 't.priority', sla: TASK_SLA_SQL, department: 't.project_name', branch: 't.branch', role: 't.target_role' },
    text: ['t.task_id', 't.title', 't.notes', 't.project_name', 't.branch'],
    date: 't.created_at',
    order: `(COALESCE(t.status,'') = 'DONE'), ${TASK_DUE_SQL} ASC NULLS LAST, t.created_at DESC`,
    cols: `t.task_id AS id, t.title, t.status, t.priority, ${TASK_SLA_SQL} AS sla, t.project_name AS department, t.branch, t.owner_email AS person, t.created_at AS at, t.due_date AS due_at`,
    link: (r) => `/#/tasks?focus=${encodeURIComponent(r.id)}`
  },
  partners: {
    label: '🤝 Partners',
    from: 'samyak_partner_master_ssot_v12135 p',
    // Partner isolation: only HO (CMD / Sub-Admin / Accounts) may list the partner master; partners and branch staff never.
    scope: (v) => ((isOrgWideV12160(v) || v.isAccounts) && !v.isPartner ? { ok: true, conds: [] } : { ok: false, status: 403, code: 'SMART_FILTER_PARTNERS_HO_ONLY_V12160' }),
    facets: { status: 'p.current_status', state: 'p.state', city: 'p.city', centerType: 'p.center_type', support: 'p.dedicated_support_official' },
    text: ['p.branch_code', 'p.branch_name', 'p.city', 'p.partner_contact_person'],
    date: 'p.updated_at',
    order: 'p.branch_name ASC',
    cols: `p.branch_code AS id, p.branch_name AS title, p.current_status AS status, p.center_type AS priority, NULL::text AS sla, p.state AS department, p.city AS branch, p.dedicated_support_official AS person, p.updated_at AS at, NULL::text AS due_at`,
    link: (r) => `/#/partners?focus=${encodeURIComponent(r.id)}`
  },
  fees: {
    label: '💰 Fees / Receipts',
    from: 'fee_receipts f LEFT JOIN branches b ON b.branch_code = f.branch_code',
    scope: (v, add) => {
      if (isOrgWideV12160(v) || v.isAccounts) return { ok: true, conds: [] };
      const allowed = (v.allowedBranches || []).map(cleanLow).filter((b) => b && b !== 'all');
      if (!allowed.length) return { ok: false, status: 403, code: 'SMART_FILTER_FEES_NO_SCOPE_V12160' };
      return { ok: true, conds: [`(LOWER(TRIM(COALESCE(b.branch_name, f.branch_label, ''))) = ANY(${add(allowed)}::text[]) OR LOWER(f.branch_code) = ANY(${add(allowed)}::text[]))`] };
    },
    facets: { mode: 'f.payment_mode', type: 'f.receipt_type', audit: 'f.audit_status', branch: `COALESCE(b.branch_name, f.branch_label, f.branch_code)` },
    text: ['f.receipt_no', 'f.enrollment_id', 'f.student_name', 'f.utr_number'],
    date: 'f.created_at',
    order: 'f.created_at DESC',
    cols: `f.receipt_no AS id, COALESCE(f.student_name, f.enrollment_id) AS title, f.audit_status AS status, f.payment_mode AS priority, NULL::text AS sla, f.receipt_type AS department, COALESCE(b.branch_name, f.branch_label, f.branch_code) AS branch, f.collected_by AS person, f.created_at AS at, f.amount::text AS due_at`,
    link: (r) => `/#/fees?q=${encodeURIComponent(r.id)}`
  },
  attendance: {
    label: '🕒 HR / Attendance',
    from: 'mumbai_hr_attendance_v660 h',
    scope: (v, add) => (isOrgWideV12160(v) || v.isHr ? { ok: true, conds: [] }
      : { ok: true, conds: [`h.emp_code IN (SELECT emp_code FROM staff_users WHERE LOWER(TRIM(email)) = ${add(v.email)})`] }),
    facets: { month: 'h.month_tag', branch: 'h.branch', role: 'h.role', timing: 'h.timing' },
    text: ['h.emp_code', 'h.full_name', 'h.branch'],
    date: 'h.updated_at',
    order: 'h.month_tag DESC, h.full_name ASC',
    cols: `h.slot_uid AS id, h.full_name AS title, h.month_tag AS status, h.role AS priority, NULL::text AS sla, h.timing AS department, h.branch, h.emp_code AS person, h.updated_at AS at, (h.present_mtd::text || ' P / ' || h.absent_mtd::text || ' A / ' || h.lates_mtd::text || ' L') AS due_at`,
    link: (r) => `/#/hr?focus=${encodeURIComponent(r.id)}`
  }
};
/** Modules whose list is the v12.1.46 cockpit (the drawer drives the cockpit itself). */
const COCKPIT_MODULES_V12160 = Object.freeze({ franchise: '🏢 Franchise Leads', student_leads: '🔥 Student Leads', students: '🎓 Students', activity: '🛰 Activity & AI Pulse' });

function smartModulesForV12160(v) {
  const out = [];
  if (v.franchise && v.franchise.allowed) out.push({ id: 'franchise', label: COCKPIT_MODULES_V12160.franchise, mode: 'cockpit' });
  const retail = (() => { try { return require('./samyak_v12146_sales_cockpit_engine').retailScopeV12146(v.raw || v); } catch (_e) { return { ok: false }; } })();
  if (retail.ok) { out.push({ id: 'student_leads', label: COCKPIT_MODULES_V12160.student_leads, mode: 'cockpit' }); out.push({ id: 'students', label: COCKPIT_MODULES_V12160.students, mode: 'cockpit' }); }
  for (const [id, m] of Object.entries(MODULES_V12160)) {
    const s = m.scope(v, () => '$0');
    if (s.ok) out.push({ id, label: m.label, mode: 'drawer' });
  }
  out.push({ id: 'activity', label: COCKPIT_MODULES_V12160.activity, mode: 'pulse' });
  return out;
}
function parseSmartFiltersV12160(M, q) {
  const f = { facets: {}, q: cleanStr(q.q).slice(0, 80), from: ymdOk(q.from), to: ymdOk(q.to) };
  for (const k of Object.keys(M.facets)) { const vals = csv(q[k], 20, 80); if (vals.length) f.facets[k] = vals; }
  return f;
}
function smartWhereV12160(M, v, f, params) {
  const add = (x) => { params.push(x); return `$${params.length}`; };
  const s = M.scope(v, add);
  if (!s.ok) return s;
  const conds = s.conds.slice();
  for (const [k, vals] of Object.entries(f.facets || {})) conds.push(`COALESCE((${M.facets[k]})::text, '') = ANY(${add(vals)}::text[])`);
  if (f.q) { const p = add(`%${f.q}%`); conds.push(`(${M.text.map((c) => `COALESCE(${c}::text,'') ILIKE ${p}`).join(' OR ')})`); }
  if (f.from) conds.push(`(${M.date} AT TIME ZONE 'Asia/Kolkata')::date >= ${add(f.from)}::date`);
  if (f.to) conds.push(`(${M.date} AT TIME ZONE 'Asia/Kolkata')::date <= ${add(f.to)}::date`);
  return { ok: true, where: conds.length ? `WHERE ${conds.join(' AND ')}` : '' };
}
async function smartFacetsV12160(pool, M, v, f) {
  const out = {};
  await Promise.all(Object.entries(M.facets).map(async ([k, expr]) => {
    const params = [];
    // Facet counts honour every OTHER active facet (classic faceted search) + text + dates, never their own.
    const ff = Object.assign({}, f, { facets: Object.fromEntries(Object.entries(f.facets || {}).filter(([kk]) => kk !== k)) });
    const w = smartWhereV12160(M, v, ff, params);
    if (!w.ok) return;
    const r = await pool.query(`/*q:v12160-facet*/ SELECT COALESCE((${expr})::text, '') AS k, COUNT(*)::int AS n FROM ${M.from} ${w.where} GROUP BY 1 ORDER BY 2 DESC, 1 ASC LIMIT 60`, params);
    out[k] = (r.rows || []).map((x) => ({ value: x.k, count: num(x.n) }));
  }));
  return out;
}

// ---------------------------------------------------------------------------
// Saved functional views
// ---------------------------------------------------------------------------
const VIEW_MODULES_V12160 = Object.freeze(['franchise', 'student_leads', 'students', 'tickets', 'tasks', 'partners', 'fees', 'attendance', 'activity']);
const PRESETS_V12160 = Object.freeze({
  franchise: [
    { id: 'preset:fr-hot-overdue', name: '🔥 Hot + overdue follow-up', filters: { temps: ['HOT', 'WARM'], followups: ['OVERDUE'] } },
    { id: 'preset:fr-untouched', name: '🆕 Not contacted yet', filters: { followups: ['NOT_CONTACTED'] } },
    { id: 'preset:fr-unassigned', name: '🟧 Unassigned', filters: { owners: [UNASSIGNED_KEY_V12160] } },
    { id: 'preset:fr-ai-hot', name: '🤖 AI-qualified HOT', filters: { bolna: ['AI_HOT'] } },
    { id: 'preset:fr-meta', name: '📣 Meta Ads leads', filters: { sourceBuckets: ['META_ADS'] } }
  ],
  students: [
    { id: 'preset:st-due', name: '🔴 Fee due > ₹0', filters: { dueMin: 1, statuses: ['ACTIVE'] } },
    { id: 'preset:st-active', name: '🟢 Active only', filters: { statuses: ['ACTIVE'] } }
  ],
  tickets: [
    { id: 'preset:tk-overdue', name: '⏰ Overdue SLA', filters: { sla: ['OVERDUE'] } },
    { id: 'preset:tk-open', name: '📬 Open', filters: { status: ['OPEN', 'REOPENED', 'IN_PROGRESS'] } }
  ],
  tasks: [
    { id: 'preset:ts-overdue', name: '⏰ Overdue', filters: { sla: ['OVERDUE'] } },
    { id: 'preset:ts-urgent', name: '🚨 Urgent open', filters: { priority: ['URGENT'], status: ['OPEN'] } }
  ],
  activity: [
    { id: 'preset:ac-ai', name: '🤖 AI actions only', filters: { actor: 'AI' } },
    { id: 'preset:ac-human', name: '🙋 Human actions only', filters: { actor: 'HUMAN' } }
  ]
});

// ---------------------------------------------------------------------------
// 5. Activity & AI Pulse
// ---------------------------------------------------------------------------
function pulseRangeV12160(q, defDays) {
  const to = ymdOk(q.to) || istYmd();
  const from = ymdOk(q.from) || istYmd(Date.now() - (defDays - 1) * 86400000);
  return from <= to ? { from, to } : { from: to, to: from };
}
async function ownerAliasesV12160(pool, v, deps) {
  try { const id = await require('./samyak_v12146_sales_cockpit_engine').resolveOwnerIdentityV12146(pool, v.email, deps); return (id && id.aliases && id.aliases.length) ? id.aliases : [v.email]; } catch (_e) { return [v.email]; }
}
function frOwnedSqlV12160(alias, p) {
  return `(LOWER(TRIM(COALESCE(${alias}.owner_email,''))) = ANY(${p}::text[]) OR LOWER(TRIM(COALESCE(${alias}.owner_name,''))) = ANY(${p}::text[]))`;
}
function redactSalaryV12160(v, items) {
  if (!isSalaryLockedV12160(v)) return items;
  return items.filter((it) => !SALARY_RE_V12160.test(`${it.title} ${it.detail} ${it.module}`));
}
async function safeRows(pool, sql, params) { try { const r = await pool.query(sql, params); return r.rows || []; } catch (e) { if (!['42P01', '42703'].includes(e && e.code)) console.warn('[v12160] pulse source code:', (e && e.code) || 'n/a'); return []; } }

/** Merged Human + AI feed. scope 'I' → the viewer's own records; 'ORG' / 'FRANCHISE' → team scope. */
async function pulseFeedV12160(pool, v, opts, deps) {
  const { from, to } = opts.range;
  const lim = Math.min(300, Math.max(20, opts.limit || 150));
  const scope = opts.scope;
  const frOk = Boolean(v.franchise && v.franchise.allowed);
  const aliases = await ownerAliasesV12160(pool, v, deps);
  const mods = opts.modules && opts.modules.length ? opts.modules : null;
  const want = (m) => !mods || mods.includes(m);
  const actorWant = (t) => !opts.actor || opts.actor === 'ALL' || opts.actor === t;
  const person = cleanLow(opts.person);
  const tasks = [];
  const base = [from, to];
  const dateCond = (col) => `(${col} AT TIME ZONE 'Asia/Kolkata')::date BETWEEN $1::date AND $2::date`;

  // a) Lead talk events (human calls / WhatsApp / notes; ai_call rows are the AI side of the same timeline)
  if (want('franchise') || want('student_leads')) {
    const kinds = []; if (want('franchise') && (frOk || scope === 'ORG')) kinds.push('FRANCHISE'); if (want('student_leads') && scope !== 'FRANCHISE') kinds.push('RETAIL');
    if (kinds.length) {
      const params = base.concat([kinds, aliases]);
      let sc = '';
      if (scope === 'I') sc = `AND (LOWER(TRIM(COALESCE(e.actor_email,''))) = ANY($4::text[]) OR (e.lead_kind = 'FRANCHISE' AND EXISTS (SELECT 1 FROM franchise_b2b_leads_v854 l WHERE l.lead_id = e.lead_id AND ${frOwnedSqlV12160('l', '$4')})))`;
      if (person) { params.push(`%${person}%`); sc += ` AND (LOWER(COALESCE(e.actor_name,'')) LIKE $${params.length} OR LOWER(COALESCE(e.actor_email,'')) LIKE $${params.length})`; }
      tasks.push(safeRows(pool, `/*q:v12160-pulse-talk*/ SELECT e.event_id, e.lead_kind, e.lead_id, e.channel, e.actor_name, e.actor_email, e.outcome, e.occurred_at, e.source
          FROM samyak_v12146_talk_events e WHERE ${dateCond('e.occurred_at')} AND e.lead_kind = ANY($3::text[]) AND cardinality($4::text[]) >= 0 ${sc}
          ORDER BY e.occurred_at DESC LIMIT ${lim}`, params).then((rows) => rows.map((r) => {
        const ai = cleanLow(r.channel) === 'ai_call';
        const icon = ai ? '🤖' : r.channel === 'whatsapp' ? '💬' : r.channel === 'note' ? '📝' : '📞';
        return {
          at: r.occurred_at, actorType: ai ? 'AI' : 'HUMAN', actor: ai ? 'AI Priya (Bolna)' : (cleanStr(r.actor_name) || cleanStr(r.actor_email) || 'Team'),
          module: r.lead_kind === 'FRANCHISE' ? 'franchise' : 'student_leads', kind: ai ? 'AI_CALL' : `HUMAN_${cleanStr(r.channel).toUpperCase() || 'CALL'}`,
          title: `${icon} ${ai ? 'AI call' : cleanStr(r.channel) === 'whatsapp' ? 'WhatsApp' : cleanStr(r.channel) === 'note' ? 'Note' : 'Call'} · ${cleanStr(r.lead_id)}`,
          detail: cleanStr(r.outcome).slice(0, 200), ref: { type: r.lead_kind === 'FRANCHISE' ? 'franchise_lead' : 'student_lead', id: r.lead_id, link: r.lead_kind === 'FRANCHISE' ? `/franchise-workspace?lead=${encodeURIComponent(r.lead_id)}` : `/#/leads?q=${encodeURIComponent(r.lead_id)}` }
        };
      })));
    }
  }
  // b) Bolna AI calls (duration, outcome, summary, recording) — Franchise desk only for franchise scopes
  if (want('franchise') && actorWant('AI') && (frOk || scope === 'ORG')) {
    const params = base.concat([aliases, cleanLow(v.email)]);
    let sc = '';
    if (scope === 'I') sc = `AND (LOWER(COALESCE(c.initiated_by,'')) = $4 OR EXISTS (SELECT 1 FROM franchise_b2b_leads_v854 l WHERE l.lead_id = c.lead_id AND ${frOwnedSqlV12160('l', '$3')}))`;
    else if (scope === 'FRANCHISE') sc = `AND COALESCE(c.desk,'franchise') = 'franchise'`;
    tasks.push(safeRows(pool, `/*q:v12160-pulse-bolna*/ SELECT c.call_id, c.lead_id, c.investor_name, c.status, c.duration_sec, COALESCE(NULLIF(c.call_summary,''), c.summary) AS summary, c.recording_url,
        c.lead_temperature, c.next_action, c.desk, c.initiated_by, c.created_at FROM samyak_v12138_bolna_calls c
        WHERE ${dateCond('c.created_at')} AND cardinality($3::text[]) >= 0 AND $4::text IS NOT NULL ${sc} ORDER BY c.created_at DESC LIMIT ${lim}`, params).then((rows) => rows.map((r) => ({
      at: r.created_at, actorType: 'AI', actor: 'AI Priya (Bolna)', module: 'franchise', kind: 'AI_CALL',
      title: `🤖 Bolna AI call · ${cleanStr(r.investor_name) || cleanStr(r.lead_id)} · ${cleanStr(r.status) || 'INITIATED'}${r.duration_sec ? ` · ${Math.round(num(r.duration_sec))}s` : ''}${r.lead_temperature ? ` · ${cleanStr(r.lead_temperature).toUpperCase()}` : ''}`,
      detail: cleanStr(r.summary).slice(0, 280) || cleanStr(r.next_action).slice(0, 200),
      ref: { type: 'franchise_lead', id: r.lead_id, link: `/franchise-workspace?lead=${encodeURIComponent(r.lead_id || '')}` },
      meta: { recordingUrl: /^https:\/\//i.test(cleanStr(r.recording_url)) ? cleanStr(r.recording_url) : '', callId: r.call_id, desk: r.desk || 'franchise' }
    }))));
  }
  // c) AI auto-approvals (with Reject / Reconsider)
  if (want('approvals') && actorWant('AI') && scope !== 'FRANCHISE') {
    const params = base.slice();
    let sc = '';
    if (scope === 'I') { if (!v.named) sc = 'AND FALSE'; else { params.push(v.named); sc = `AND UPPER(COALESCE(a.owner_queue,'')) = $${params.length}`; } }
    tasks.push(safeRows(pool, `/*q:v12160-pulse-auto*/ SELECT a.action_id, a.source_id, a.tier, a.decision, a.owner_queue, a.amount_rs, a.working_hours_waited, a.reason, a.created_at
        FROM samyak_v12144_auto_approval_actions a WHERE ${dateCond('a.created_at')} ${sc} ORDER BY a.created_at DESC LIMIT ${lim}`, params).then((rows) => rows.map((r) => ({
      at: r.created_at, actorType: 'AI', actor: 'AI Auto-Approver', module: 'approvals', kind: 'AI_AUTO_APPROVAL',
      title: `✅ AI ${cleanStr(r.decision).replace(/_/g, ' ').toLowerCase()} · ${cleanStr(r.source_id)} · ₹${Math.round(num(r.amount_rs)).toLocaleString('en-IN')}`,
      detail: `${cleanStr(r.reason)} · queue ${cleanStr(r.owner_queue)}`.slice(0, 240),
      ref: { type: 'approval', id: r.source_id, link: `/#/tasks/approvals?tier=AUTO&focus=${encodeURIComponent(r.source_id)}` },
      meta: { reconsider: true }
    }))));
  }
  // d) Tickets raised / resolved
  if (want('tickets') && actorWant('HUMAN') && scope !== 'FRANCHISE') {
    const params = base.slice();
    let sc = '';
    if (scope === 'I') { params.push(cleanLow(v.email)); sc = `AND (LOWER(TRIM(COALESCE(k.reporter_email,''))) = $3 OR $3 = ANY(k.assigned_to_emails))`; }
    tasks.push(safeRows(pool, `/*q:v12160-pulse-tickets*/ SELECT k.ticket_id, k.title, k.status, k.reporter_name, k.branch, k.created_at, k.resolved_at, k.resolution_note FROM samyak_v1219_tickets k
        WHERE (${dateCond('k.created_at')} OR (k.resolved_at IS NOT NULL AND ${dateCond('k.resolved_at')})) ${sc} ORDER BY GREATEST(k.created_at, COALESCE(k.resolved_at, k.created_at)) DESC LIMIT ${lim}`, params).then((rows) => {
      const out = [];
      for (const r of rows) {
        out.push({ at: r.created_at, actorType: 'HUMAN', actor: cleanStr(r.reporter_name) || 'Staff', module: 'tickets', kind: 'TICKET_RAISED', title: `🎫 Ticket raised · ${r.ticket_id}`, detail: `${cleanStr(r.title)} · ${cleanStr(r.branch)}`.slice(0, 200), ref: { type: 'ticket', id: r.ticket_id, link: `/#/tickets?focus=${encodeURIComponent(r.ticket_id)}` } });
        if (r.resolved_at) out.push({ at: r.resolved_at, actorType: 'HUMAN', actor: 'Helpdesk', module: 'tickets', kind: 'TICKET_RESOLVED', title: `✔ Ticket ${cleanStr(r.status).toLowerCase()} · ${r.ticket_id}`, detail: cleanStr(r.resolution_note).slice(0, 200), ref: { type: 'ticket', id: r.ticket_id, link: `/#/tickets?focus=${encodeURIComponent(r.ticket_id)}` } });
      }
      return out;
    }));
  }
  // e) Fee receipts (fee updates) — org scope or the collector's own
  if (want('fees') && actorWant('HUMAN') && scope !== 'FRANCHISE' && !v.isFranchiseTeam) {
    const params = base.slice();
    let sc = '';
    if (scope === 'I') { params.push(cleanLow(v.email)); params.push(cleanLow(v.raw && v.raw.displayName)); sc = `AND (LOWER(COALESCE(f.collected_by,'')) = $3 OR ($4 <> '' AND LOWER(COALESCE(f.collected_by,'')) = $4))`; }
    tasks.push(safeRows(pool, `/*q:v12160-pulse-fees*/ SELECT f.receipt_no, f.student_name, f.amount, f.payment_mode, f.collected_by, f.branch_label, f.created_at FROM fee_receipts f
        WHERE ${dateCond('f.created_at')} ${sc} ORDER BY f.created_at DESC LIMIT ${lim}`, params).then((rows) => rows.map((r) => ({
      at: r.created_at, actorType: 'HUMAN', actor: cleanStr(r.collected_by) || 'Branch', module: 'fees', kind: 'FEE_RECEIPT',
      title: `💰 Fee ₹${Math.round(num(r.amount)).toLocaleString('en-IN')} · ${cleanStr(r.payment_mode)} · ${cleanStr(r.student_name)}`, detail: cleanStr(r.branch_label),
      ref: { type: 'fee_receipt', id: r.receipt_no, link: `/#/fees?q=${encodeURIComponent(r.receipt_no || '')}` }
    }))));
  }
  // f) Tasks completed
  if (want('tasks') && actorWant('HUMAN') && scope !== 'FRANCHISE') {
    const params = base.slice();
    let sc = '';
    if (scope === 'I') { params.push(cleanLow(v.email)); sc = `AND (LOWER(TRIM(COALESCE(t.owner_email,''))) = $3 OR $3 = ANY(COALESCE(t.co_owner_emails, ARRAY[]::text[])))`; }
    tasks.push(safeRows(pool, `/*q:v12160-pulse-tasks*/ SELECT t.task_id, t.title, t.owner_email, t.completed_at FROM samyak_v1213_tasks t
        WHERE t.completed_at IS NOT NULL AND ${dateCond('t.completed_at')} ${sc} ORDER BY t.completed_at DESC LIMIT ${lim}`, params).then((rows) => rows.map((r) => ({
      at: r.completed_at, actorType: 'HUMAN', actor: cleanStr(r.owner_email).split('@')[0] || 'Staff', module: 'tasks', kind: 'TASK_DONE',
      title: `☑ Task done · ${cleanStr(r.task_id)}`, detail: cleanStr(r.title).slice(0, 200), ref: { type: 'task', id: r.task_id, link: `/#/tasks?focus=${encodeURIComponent(r.task_id)}` }
    }))));
  }
  const all = (await Promise.all(tasks)).flat().filter((it) => it && it.at && actorWant(it.actorType));
  all.sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
  return redactSalaryV12160(v, all).slice(0, lim).map((it) => Object.assign({}, it, { at: new Date(it.at).toISOString() }));
}

/** "What you need to do next" — plain-English, prioritised, each with a 1-click jump. */
async function nextActionsV12160(pool, v, deps) {
  const out = [];
  const frOk = Boolean(v.franchise && v.franchise.allowed);
  const aliases = await ownerAliasesV12160(pool, v, deps);
  const jobs = [];
  if (frOk) {
    jobs.push(safeRows(pool, `/*q:v12160-next-fu*/ SELECT lead_id, investor_name, next_follow_up, samyak_v12146_fu_date(next_follow_up) AS fu FROM franchise_b2b_leads_v854 l
        WHERE ${frOwnedSqlV12160('l', '$1')} AND stage NOT IN ('Never','NumberIssue','Misrouted','DealDone') AND samyak_v12146_fu_date(next_follow_up) < ${TODAY_IST_SQL}
        ORDER BY samyak_v12146_fu_date(next_follow_up) ASC LIMIT 25`, [aliases]).then((rows) => rows.forEach((r) => out.push({
      priority: 1, kind: 'OVERDUE_FOLLOWUP', text: `Call back ${cleanStr(r.investor_name) || r.lead_id} — follow-up was due ${cleanStr(r.next_follow_up)}.`, link: `/franchise-workspace?lead=${encodeURIComponent(r.lead_id)}`, ref: r.lead_id
    }))));
    jobs.push(safeRows(pool, `/*q:v12160-next-hot*/ SELECT DISTINCT ON (c.lead_id) c.lead_id, c.investor_name, c.created_at, c.next_action FROM samyak_v12138_bolna_calls c
        JOIN franchise_b2b_leads_v854 l ON l.lead_id = c.lead_id
        WHERE UPPER(COALESCE(c.lead_temperature,'')) = 'HOT' AND c.created_at >= NOW() - INTERVAL '7 days' AND (l.last_talked_at IS NULL OR l.last_talked_at < c.created_at OR COALESCE(l.last_talked_channel,'') = 'ai_call')
          AND ${frOwnedSqlV12160('l', '$1')} ORDER BY c.lead_id, c.created_at DESC LIMIT 25`, [aliases]).then((rows) => rows.forEach((r) => out.push({
      priority: 0, kind: 'HOT_AI_CALLBACK', text: `AI qualified ${cleanStr(r.investor_name) || r.lead_id} as HOT — call them now${r.next_action ? ` (${cleanStr(r.next_action).slice(0, 80)})` : ''}.`, link: `/franchise-workspace?lead=${encodeURIComponent(r.lead_id)}`, ref: r.lead_id
    }))));
  }
  jobs.push(safeRows(pool, `/*q:v12160-next-tickets*/ SELECT ticket_id, title, sla_due_at, status FROM samyak_v1219_tickets WHERE $1 = ANY(assigned_to_emails) AND status IN ('OPEN','REOPENED','IN_PROGRESS')
      ORDER BY sla_due_at ASC NULLS LAST LIMIT 25`, [cleanLow(v.email)]).then((rows) => rows.forEach((r) => out.push({
    priority: r.sla_due_at && new Date(r.sla_due_at).getTime() < Date.now() ? 1 : 2, kind: 'TICKET_ASSIGNED', text: `Resolve ticket ${r.ticket_id}: ${cleanStr(r.title).slice(0, 90)}${r.sla_due_at && new Date(r.sla_due_at).getTime() < Date.now() ? ' (SLA overdue)' : ''}.`, link: `/#/tickets?focus=${encodeURIComponent(r.ticket_id)}`, ref: r.ticket_id
  }))));
  jobs.push(safeRows(pool, `/*q:v12160-next-tasks*/ SELECT task_id, title, due_date FROM samyak_v1213_tasks t WHERE LOWER(TRIM(COALESCE(owner_email,''))) = $1 AND COALESCE(status,'') <> 'DONE' AND ${TASK_DUE_SQL} < ${TODAY_IST_SQL}
      ORDER BY ${TASK_DUE_SQL} ASC LIMIT 25`, [cleanLow(v.email)]).then((rows) => rows.forEach((r) => out.push({
    priority: 2, kind: 'TASK_OVERDUE', text: `Finish task "${cleanStr(r.title).slice(0, 90)}" — due ${cleanStr(r.due_date).slice(0, 10)}.`, link: `/#/tasks?focus=${encodeURIComponent(r.task_id)}`, ref: r.task_id
  }))));
  // Pending Tier 2 / Tier 3 approvals in this viewer's queue (Tier 1 waits for the 6-working-hour SLA on its own).
  jobs.push((async () => {
    try {
      const v57 = require('./samyak_v12157_approvals_parity_engine');
      const items = await v57.loadQueueV12157(pool, Date.now(), deps);
      const sc = v57.scopeForViewerV12157(v);
      if (!sc.queues.length) return; // not an approver → nothing to approve
      const mine = items.filter((it) => sc.queues.includes(it.queue) && v57.itemVisibleV12157(it, v));
      const t2 = mine.filter((i) => i.tier === 2); const t3 = mine.filter((i) => i.tier === 3);
      const lockSalary = isSalaryLockedV12160(v);
      const t3v = lockSalary ? t3.filter((i) => !i.salary && !SALARY_RE_V12160.test(`${i.title} ${i.formType}`)) : t3;
      if (t2.length) out.push({ priority: 1, kind: 'APPROVALS_T2', text: `${t2.length} Tier 2 approval${t2.length === 1 ? '' : 's'} ready — review and Approve All in one click.`, link: '/#/tasks/approvals?tier=T2', ref: 'T2' });
      if (t3v.length) out.push({ priority: 1, kind: 'APPROVALS_T3', text: `${t3v.length} Tier 3 high-risk item${t3v.length === 1 ? '' : 's'} need your decision (never auto-approved).`, link: '/#/tasks/approvals?tier=T3', ref: 'T3' });
    } catch (_e) { /* approvals module unavailable → skip */ }
  })());
  await Promise.all(jobs);
  out.sort((a, b) => a.priority - b.priority);
  const visible = isSalaryLockedV12160(v) ? out.filter((x) => !SALARY_RE_V12160.test(x.text)) : out;
  return visible.slice(0, 60);
}

async function pulseAnalyticsV12160(pool, v, opts) {
  const { from, to } = opts.range;
  const fr = opts.scope === 'FRANCHISE';
  const base = [from, to];
  const dc = (col) => `(${col} AT TIME ZONE 'Asia/Kolkata')::date BETWEEN $1::date AND $2::date`;
  const one = async (sql, params) => { const r = await safeRows(pool, sql, params || base); return r[0] || {}; };
  const [talk, ai, auto, manual, reps, conv, res, sla] = await Promise.all([
    one(`SELECT COUNT(*) FILTER (WHERE channel = 'call')::int AS calls, COUNT(*) FILTER (WHERE channel = 'whatsapp')::int AS wa, COUNT(*) FILTER (WHERE channel = 'ai_call')::int AS ai_timeline
         FROM samyak_v12146_talk_events WHERE ${dc('occurred_at')}${fr ? ` AND lead_kind = 'FRANCHISE'` : ''}`),
    one(`SELECT COUNT(*)::int AS ai_calls, COUNT(*) FILTER (WHERE status = 'COMPLETED')::int AS completed, COALESCE(ROUND(AVG(NULLIF(duration_sec,0))),0)::int AS avg_sec,
         COUNT(*) FILTER (WHERE UPPER(COALESCE(lead_temperature,'')) = 'HOT')::int AS hot FROM samyak_v12138_bolna_calls WHERE ${dc('created_at')}`),
    fr ? Promise.resolve({ n: null }) : one(`SELECT COUNT(*)::int AS n FROM samyak_v12144_auto_approval_actions WHERE decision = 'AUTO_APPROVED' AND ${dc('created_at')}`),
    fr ? Promise.resolve({ n: null }) : one(`SELECT COUNT(*)::int AS n FROM mumbai_dept_issues_v770 WHERE status IN ('APPROVED','REJECTED','SENT_BACK_FOR_SS') AND ${dc('created_at')}`),
    safeRows(pool, `SELECT COALESCE(NULLIF(actor_name,''), actor_email, 'Team') AS rep, COUNT(*)::int AS n FROM samyak_v12146_talk_events
         WHERE ${dc('occurred_at')} AND channel <> 'ai_call'${fr ? ` AND lead_kind = 'FRANCHISE'` : ''} GROUP BY 1 ORDER BY 2 DESC LIMIT 8`, base),
    one(`SELECT COUNT(*)::int AS created, COUNT(*) FILTER (WHERE stage = 'DealDone' OR COALESCE(converted_deal_id,'') <> '')::int AS converted,
         COUNT(*) FILTER (WHERE first_response_at IS NOT NULL)::int AS responded,
         COALESCE(ROUND(AVG(EXTRACT(EPOCH FROM (first_response_at - created_at)) / 60) FILTER (WHERE first_response_at > created_at)), 0)::int AS avg_first_response_min
         FROM franchise_b2b_leads_v854 WHERE ${dc('created_at')}`),
    fr ? Promise.resolve({}) : one(`SELECT COUNT(*) FILTER (WHERE resolved_at IS NOT NULL AND ${dc('resolved_at')})::int AS resolved,
         COALESCE(ROUND(AVG(EXTRACT(EPOCH FROM (resolved_at - created_at)) / 3600) FILTER (WHERE resolved_at IS NOT NULL AND ${dc('resolved_at')}), 1), 0)::float AS avg_hours FROM samyak_v1219_tickets`),
    one(`SELECT (SELECT COUNT(*)::int FROM samyak_v1219_tickets WHERE status IN ('OPEN','REOPENED','IN_PROGRESS') AND sla_due_at < NOW()) AS tickets_overdue,
         (SELECT COUNT(*)::int FROM samyak_v1219_tickets WHERE status IN ('OPEN','REOPENED','IN_PROGRESS')) AS tickets_open,
         (SELECT COUNT(*)::int FROM samyak_v1213_tasks t WHERE COALESCE(t.status,'') <> 'DONE' AND ${TASK_DUE_SQL} < ${TODAY_IST_SQL}) AS tasks_overdue,
         (SELECT COUNT(*)::int FROM franchise_b2b_leads_v854 WHERE stage NOT IN ('Never','NumberIssue','Misrouted','DealDone') AND samyak_v12146_fu_date(next_follow_up) < ${TODAY_IST_SQL}) AS franchise_followups_overdue,
         (SELECT COUNT(*)::int FROM mumbai_dept_issues_v770 WHERE status = 'PENDING_DEPT_APPROVAL') AS approvals_pending`, [])
  ]);
  const humanCalls = num(talk.calls) + num(talk.wa);
  return {
    range: opts.range,
    kpis: [
      { key: 'calls_human', label: 'Human calls + WhatsApp', value: humanCalls },
      { key: 'calls_ai', label: 'AI calls (Bolna)', value: num(ai.ai_calls), sub: `${num(ai.completed)} completed · avg ${num(ai.avg_sec)}s · ${num(ai.hot)} HOT` },
      fr ? null : { key: 'approvals_ai', label: 'AI auto-approvals', value: num(auto.n) },
      fr ? null : { key: 'approvals_manual', label: 'Manual approvals', value: num(manual.n) },
      { key: 'franchise_conv', label: 'Franchise leads → converted', value: `${num(conv.converted)} / ${num(conv.created)}`, sub: `first response avg ${num(conv.avg_first_response_min)} min` },
      fr ? null : { key: 'ticket_velocity', label: 'Tickets resolved', value: num(res.resolved), sub: `avg ${num(res.avg_hours)} h to resolve` }
    ].filter(Boolean),
    humanVsAi: { human: humanCalls, ai: num(ai.ai_calls) },
    topReps: reps.map((r) => ({ rep: cleanStr(r.rep), actions: num(r.n) })),
    bottlenecks: fr
      ? [{ key: 'franchise_followups_overdue', label: 'Franchise follow-ups overdue', value: num(sla.franchise_followups_overdue) }]
      : [
        { key: 'tickets_overdue', label: 'Tickets past SLA', value: num(sla.tickets_overdue), of: num(sla.tickets_open) },
        { key: 'approvals_pending', label: 'Approvals pending', value: num(sla.approvals_pending) },
        { key: 'tasks_overdue', label: 'Tasks overdue', value: num(sla.tasks_overdue) },
        { key: 'franchise_followups_overdue', label: 'Franchise follow-ups overdue', value: num(sla.franchise_followups_overdue) }
      ]
  };
}

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
function mountV12160Routes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  installAutoApprovalHooksV12160(getPool);
  const guard = (fn) => async (req, res) => {
    noStore(res);
    const v = viewerV12160(req, deps);
    if (!v) return res.status(401).json({ ok: false, code: 'AUTH_REQUIRED_V12160', error: 'Sign in required.' });
    const pool = getPool();
    if (!hasPool(pool)) return res.status(503).json({ ok: false, error: 'Database unavailable.' });
    try { return await fn(req, res, v, pool); } catch (e) {
      console.error('[v12160] route error code:', (e && e.code) || 'n/a', req.method, req.route && req.route.path); // SQLSTATE only — never values
      return res.status(500).json({ ok: false, error: 'v12.1.60 error.' });
    }
  };

  app.get('/api/v12160/status', guard(async (req, res, v, pool) => {
    const mode = await readAutoApprovalModeV12160(pool);
    return res.json({ ok: true, version: VER_V12160, gate: GATE_V12160,
      autoApproval: { mode, canToggle: Boolean(v.isCmd) },
      pulse: { i: true, we: Boolean(weScopeV12160(v)), weScope: weScopeV12160(v) || null },
      smartFilter: { modules: smartModulesForV12160(v) } });
  }));

  // ---- 1. Auto-approval mode ----
  app.get('/api/v12160/auto-approval/mode', guard(async (req, res, v, pool) => {
    const mode = await readAutoApprovalModeV12160(pool, { fresh: true });
    return res.json({ ok: true, mode, canToggle: Boolean(v.isCmd), persisted: Boolean(AA_CACHE_V12160.persisted), updatedBy: v.isCmd || v.isSubAdmin ? AA_CACHE_V12160.updatedBy : undefined, updatedAt: AA_CACHE_V12160.updatedAt,
      rules: { tier1: 'auto-approve after >= 6 working hours untouched (Mon–Sat 10–7 IST; Sundays + holidays paused)', tier2: 'human 1-click Approve All / per-row uncheck', tier3: 'never auto-approved' } });
  }));
  app.put('/api/v12160/auto-approval/mode', guard(async (req, res, v, pool) => {
    if (!v.isCmd) return res.status(403).json({ ok: false, code: 'AUTO_APPROVAL_TOGGLE_CMD_ONLY_V12160', error: 'Only CMD can switch the auto-approver between LIVE and Dry-Run.' });
    const r = await setAutoApprovalModeV12160(pool, req.body && req.body.mode, { email: v.email, realEmail: v.realEmail, reason: cleanStr(req.body && req.body.reason) || 'Tasks → Approvals & Flags pill' });
    if (!r.ok) return res.status(r.status || 400).json(r);
    return res.json({ ok: true, mode: r.mode, previous: r.previous, effective: 'instant (every instance re-reads within 15 s; the runner re-reads before each tick)' });
  }));
  app.get('/api/v12160/auto-approval/audit', guard(async (req, res, v, pool) => {
    if (!isOrgWideV12160(v)) return res.status(403).json({ ok: false, code: 'AUTO_APPROVAL_AUDIT_ADMIN_ONLY_V12160', error: 'Forbidden.' });
    await ensureTablesV12160(pool);
    const r = await pool.query(`SELECT old_value, new_value, actor_email, reason, created_at FROM samyak_v12160_settings_audit WHERE setting_key = $1 ORDER BY created_at DESC LIMIT 50`, [AA_KEY_V12160]);
    return res.json({ ok: true, items: (r.rows || []).map((x) => ({ from: x.old_value && x.old_value.mode, to: x.new_value && x.new_value.mode, by: x.actor_email, reason: x.reason, at: x.created_at })) });
  }));

  // ---- 2. Franchise facets (same RBAC scope as the list) ----
  const FACET_CACHE_V12169 = new Map();
  app.get('/api/v12160/franchise/facets', guard(async (req, res, v, pool) => {
    const s146 = require('./samyak_v12146_sales_cockpit_engine');
    const S = await s146.buildScopeV12146('franchise', Object.assign({}, req, { query: {} }), Object.assign({ samyakV700: deps.samyakV700 }, deps), pool);
    if (S.deny) return res.status(S.deny.status).json({ ok: false, code: S.deny.code, error: S.deny.error });
    const conds = S.conds.slice(); const params = S.params.slice();
    if (['1', 'true'].includes(cleanLow(req.query.onlyMe))) conds.push(s146.mineSqlV12146(S.K, S.pAl));
    const where = conds.join(' AND ');
    // v12.1.69: 7 GROUP BY counts per request; one slow count answered 500 for the whole call (UX Robot + live 5xx).
    // Heavy-read cap (6.5 s), identical calls share one result for 60 s, and a facet that still fails comes back
    // empty (partial: true) instead of failing the filter bar.
    let partialV12169 = false;
    const facetKeyV12169 = (expr) => `${S.K.table}|${where}|${JSON.stringify(params)}|${expr}`;
    const facet = async (expr) => {
      const key = facetKeyV12169(expr); const hit = FACET_CACHE_V12169.get(key);
      if (hit && Date.now() - hit.at < 60000) return hit.rows;
      if (hit && hit.pending) return hit.pending;
      const pending = pool.query(`/*q:v12160-fr-facet samyak:heavy-read*/ SELECT ${expr} AS k, COUNT(*)::int AS n FROM ${S.K.table} WHERE ${where} GROUP BY 1 ORDER BY 2 DESC LIMIT 80`, params)
        .then((r) => { const rows = (r && r.rows) || []; FACET_CACHE_V12169.set(key, { at: Date.now(), rows }); if (FACET_CACHE_V12169.size > 400) FACET_CACHE_V12169.delete(FACET_CACHE_V12169.keys().next().value); return rows; })
        .catch(() => { partialV12169 = true; FACET_CACHE_V12169.delete(key); return (hit && hit.rows) || []; });
      FACET_CACHE_V12169.set(key, Object.assign({}, hit || { at: 0, rows: null }, { pending }));
      return pending;
    };
    let s166 = null; try { s166 = require('./samyak_v12166_release_engine'); } catch (_e) { s166 = null; }
    const [stages, owners, sources, temps, followups, bolna, named] = await Promise.all([
      facet(`COALESCE(stage,'')`), facet(FR_OWNER_SQL_V12160), facet(s146.sourceBucketSqlV12146(S.K)), facet(FR_TEMP_SQL_V12160), facet(FR_FU_SQL_V12160), facet(FR_BOLNA_SQL_V12160),
      s166 ? facet(s166.franchiseSourceSqlV12166()) : Promise.resolve([])
    ]);
    const srcLabel = (id) => { const b = s146.SOURCE_BUCKETS_V12146.find((x) => x.id === id); return b ? b.label : 'Telecalling / Other'; };
    const map = (rows, label) => rows.map((r) => ({ value: cleanStr(r.k), label: label ? label(cleanStr(r.k)) : cleanStr(r.k), count: num(r.n) }));
    return res.json({ ok: true, version: VER_V12160, partial: partialV12169,
      rbac: { canViewAllOwners: Boolean(S.acl.canViewAllOwners), canBulkManage: Boolean(S.acl.canBulkManage), canMultiOwner: Boolean(S.acl.canViewAllOwners || S.acl.canBulkManage) },
      facets: {
        stages: map(stages),
        // v12.1.66 R99: the 5 Franchise BDMs + Unassigned only (old owners stay reachable through search / All).
        owners: map(owners.filter((r) => !s166 || r.k === UNASSIGNED_KEY_V12160 || s166.FRANCHISE_OWNERS_V12166.includes(cleanStr(r.k))), (k) => (k === UNASSIGNED_KEY_V12160 ? '🟧 Unassigned' : k)),
        // v12.1.66 R98: the 12 named lead sources (+ Other sources), each with a live count.
        sources: s166 ? s166.FRANCHISE_SOURCES_V12166.map((x) => x.name).concat(['Other sources']).map((nm) => { const hit = named.find((r) => cleanStr(r.k) === nm); return { value: nm, label: nm, count: hit ? num(hit.n) : 0 }; }) : [],
        sourceBuckets: map(sources, srcLabel),
        temps: map(temps),
        followups: map(followups),
        bolna: map(bolna)
      },
      roster: S.acl.canBulkManage ? ['Dev', 'Komal', 'Karan', 'Gautam', 'Shilpa'] : [] });
  }));

  // ---- 4. Smart Filter ----
  app.get('/api/v12160/smart-filter/modules', guard(async (req, res, v) => res.json({ ok: true, modules: smartModulesForV12160(v) })));
  app.get('/api/v12160/smart-filter/:module/facets', guard(async (req, res, v, pool) => {
    const M = MODULES_V12160[cleanLow(req.params.module)];
    if (!M) return res.status(404).json({ ok: false, code: 'SMART_FILTER_UNKNOWN_MODULE_V12160', error: 'Unknown module.' });
    const f = parseSmartFiltersV12160(M, req.query || {});
    const probe = M.scope(v, () => '$0');
    if (!probe.ok) return res.status(probe.status || 403).json({ ok: false, code: probe.code, error: 'Not available for your role.' });
    return res.json({ ok: true, module: cleanLow(req.params.module), label: M.label, facets: await smartFacetsV12160(pool, M, v, f) });
  }));
  app.get('/api/v12160/smart-filter/:module/rows', guard(async (req, res, v, pool) => {
    const key = cleanLow(req.params.module);
    const M = MODULES_V12160[key];
    if (!M) return res.status(404).json({ ok: false, code: 'SMART_FILTER_UNKNOWN_MODULE_V12160', error: 'Unknown module.' });
    const f = parseSmartFiltersV12160(M, req.query || {});
    const params = [];
    const w = smartWhereV12160(M, v, f, params);
    if (!w.ok) return res.status(w.status || 403).json({ ok: false, code: w.code, error: 'Not available for your role.' });
    const pageSize = Math.min(200, Math.max(10, parseInt(req.query.pageSize || '50', 10) || 50));
    const page = Math.max(1, parseInt(req.query.page || '1', 10) || 1);
    const t0 = Date.now();
    const cnt = await pool.query(`/*q:v12160-smart-count*/ SELECT COUNT(*)::int AS n FROM ${M.from} ${w.where}`, params);
    const total = num(cnt.rows && cnt.rows[0] && cnt.rows[0].n);
    const r = await pool.query(`/*q:v12160-smart-rows*/ SELECT ${M.cols} FROM ${M.from} ${w.where} ORDER BY ${M.order} LIMIT ${pageSize} OFFSET ${(page - 1) * pageSize}`, params);
    let items = (r.rows || []).map((x) => Object.assign({}, x, { at: x.at ? new Date(x.at).toISOString() : null, link: M.link(x) }));
    if (isSalaryLockedV12160(v)) items = items.filter((x) => !SALARY_RE_V12160.test(`${x.title} ${x.department}`));
    return res.json({ ok: true, module: key, total, page, pageSize, items, filters: f, queryMs: Date.now() - t0 });
  }));

  // ---- Saved views ----
  app.get('/api/v12160/saved-views', guard(async (req, res, v, pool) => {
    const mod = cleanLow(req.query.module);
    if (!VIEW_MODULES_V12160.includes(mod)) return res.status(400).json({ ok: false, code: 'SAVED_VIEW_MODULE_V12160', error: 'Unknown module.' });
    await ensureTablesV12160(pool);
    const r = await pool.query(`SELECT view_id, name, filters_json, updated_at FROM samyak_v12160_saved_views WHERE owner_email = $1 AND module = $2 ORDER BY updated_at DESC LIMIT 30`, [cleanLow(v.email), mod]);
    return res.json({ ok: true, module: mod, presets: PRESETS_V12160[mod] || [], views: (r.rows || []).map((x) => ({ id: x.view_id, name: x.name, filters: x.filters_json || {}, updatedAt: x.updated_at })) });
  }));
  app.post('/api/v12160/saved-views', guard(async (req, res, v, pool) => {
    const b = req.body || {};
    const mod = cleanLow(b.module); const name = cleanStr(b.name).slice(0, 60);
    if (!VIEW_MODULES_V12160.includes(mod)) return res.status(400).json({ ok: false, code: 'SAVED_VIEW_MODULE_V12160', error: 'Unknown module.' });
    if (name.length < 2) return res.status(400).json({ ok: false, code: 'SAVED_VIEW_NAME_V12160', error: 'Give the view a name (2–60 characters).' });
    const filters = b.filters && typeof b.filters === 'object' && !Array.isArray(b.filters) ? b.filters : {};
    const json = JSON.stringify(filters);
    if (json.length > 4096) return res.status(400).json({ ok: false, code: 'SAVED_VIEW_TOO_BIG_V12160', error: 'Too many filters in one view.' });
    await ensureTablesV12160(pool);
    const c = await pool.query(`SELECT COUNT(*)::int AS n FROM samyak_v12160_saved_views WHERE owner_email = $1 AND module = $2`, [cleanLow(v.email), mod]);
    if (num(c.rows[0] && c.rows[0].n) >= 30) return res.status(400).json({ ok: false, code: 'SAVED_VIEW_LIMIT_V12160', error: 'Up to 30 saved views per list — delete one first.' });
    const id = `SV-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    const r = await pool.query(`INSERT INTO samyak_v12160_saved_views (view_id, owner_email, module, name, filters_json) VALUES ($1,$2,$3,$4,$5::jsonb)
      ON CONFLICT (owner_email, module, name) DO UPDATE SET filters_json = EXCLUDED.filters_json, updated_at = NOW() RETURNING view_id`, [id, cleanLow(v.email), mod, name, json]);
    return res.json({ ok: true, id: r.rows[0].view_id, name, module: mod });
  }));
  app.delete('/api/v12160/saved-views/:id', guard(async (req, res, v, pool) => {
    await ensureTablesV12160(pool);
    const r = await pool.query(`DELETE FROM samyak_v12160_saved_views WHERE view_id = $1 AND owner_email = $2`, [cleanStr(req.params.id).slice(0, 64), cleanLow(v.email)]);
    if (!r.rowCount) return res.status(404).json({ ok: false, code: 'SAVED_VIEW_NOT_FOUND_V12160', error: 'View not found (you can delete only your own views).' });
    return res.json({ ok: true, deleted: cleanStr(req.params.id) });
  }));

  // ---- 5. Activity & AI Pulse ----
  app.get('/api/v12160/pulse/feed', guard(async (req, res, v, pool) => {
    const want = cleanStr(req.query.scope).toUpperCase() === 'WE' ? 'WE' : 'I';
    let scope = 'I';
    if (want === 'WE') { scope = weScopeV12160(v); if (!scope) return res.status(403).json({ ok: false, code: 'PULSE_WE_FORBIDDEN_V12160', error: 'The combined (We) view is for CMD, Sub-Admins and team leads. Your (I) view shows everything on your own data.' }); }
    const actor = (cleanStr(req.query.actor).toUpperCase() || 'ALL').replace(/[^A-Z]/g, '');
    const items = await pulseFeedV12160(pool, v, { scope, range: pulseRangeV12160(req.query, 7), actor: ['AI', 'HUMAN'].includes(actor) ? actor : 'ALL', modules: csv(req.query.modules || req.query.module, 8, 24).map(cleanLow), person: scope === 'I' ? '' : cleanStr(req.query.person).slice(0, 60), limit: parseInt(req.query.limit || '150', 10) || 150 }, deps);
    return res.json({ ok: true, version: VER_V12160, scope: want, teamScope: scope === 'I' ? null : scope, count: items.length, items });
  }));
  app.get('/api/v12160/pulse/next-actions', guard(async (req, res, v, pool) => res.json({ ok: true, version: VER_V12160, items: await nextActionsV12160(pool, v, deps) })));
  app.get('/api/v12160/pulse/analytics', guard(async (req, res, v, pool) => {
    const scope = weScopeV12160(v);
    if (!scope) return res.status(403).json({ ok: false, code: 'PULSE_WE_FORBIDDEN_V12160', error: 'Analytics are part of the combined (We) view.' });
    return res.json(Object.assign({ ok: true, version: VER_V12160, teamScope: scope }, await pulseAnalyticsV12160(pool, v, { scope, range: pulseRangeV12160(req.query, 30) })));
  }));
}

/** Boot: seed the persisted mode once (env default) and keep RUNTIME_V12144.runnerMode in step on every instance. */
function startV12160BootJobs(deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  if (process.env.SAMYAK_V12160_BOOT === '0') return null;
  const seed = async () => {
    const pool = getPool();
    if (!hasPool(pool)) return;
    const def = envModeV12160('SAMYAK_V12160_AUTO_APPROVAL_DEFAULT');
    try {
      if (def) {
        const r = await setAutoApprovalModeV12160(pool, def, { email: 'deploy:v12.1.60', realEmail: 'deploy:v12.1.60', reason: `boot seed from SAMYAK_V12160_AUTO_APPROVAL_DEFAULT=${def}`, seedOnly: true });
        if (r && r.mode && !r.skipped) console.log('[V12160_AUTO_APPROVAL_SEEDED]', r.mode);
      }
      await readAutoApprovalModeV12160(pool, { fresh: true });
    } catch (e) { console.warn('[v12160] boot seed code:', (e && e.code) || 'n/a'); }
  };
  const t0 = setTimeout(seed, 4000); if (t0.unref) t0.unref();
  const timer = setInterval(() => { readAutoApprovalModeV12160(getPool(), { fresh: true }).catch(() => {}); }, 30000);
  if (timer.unref) timer.unref();
  return timer;
}

module.exports = {
  VER_V12160,
  GATE_V12160,
  MODES_V12160,
  FR_TEMPS_V12160,
  FR_FOLLOWUPS_V12160,
  FR_BOLNA_V12160,
  UNASSIGNED_KEY_V12160,
  FR_TEMP_SQL_V12160,
  FR_FU_SQL_V12160,
  FR_OWNER_SQL_V12160,
  MODULES_V12160,
  VIEW_MODULES_V12160,
  PRESETS_V12160,
  AA_CACHE_V12160,
  ensureTablesV12160,
  readAutoApprovalModeV12160,
  setAutoApprovalModeV12160,
  installAutoApprovalHooksV12160,
  parseFranchiseFiltersV12160,
  franchiseFilterSqlV12160,
  parseStudentFiltersV12160,
  studentFilterSqlV12160,
  parseSmartFiltersV12160,
  smartWhereV12160,
  smartModulesForV12160,
  weScopeV12160,
  isSalaryLockedV12160,
  redactSalaryV12160,
  pulseFeedV12160,
  nextActionsV12160,
  pulseAnalyticsV12160,
  viewerV12160,
  mountV12160Routes,
  startV12160BootJobs
};
