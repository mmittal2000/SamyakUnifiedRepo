'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.76 (Gate 196) — "✅ Verify" (rebuilt to the CMD rules of 18-Dec-2026)
 * ============================================================================
 * The 999 loaded items (samyak_verify_items_v12176) are no longer sent to people one by one. The evidence engine
 * (samyak_v12176_verify_evidence_engine.js) closes most of them from evidence and leaves a small remainder:
 *   PROVEN_DUPLICATE · PARTNER_JV · RELEASE  — closed by us (one line, count, ₹; their money changes are prepared but
 *                                              switched OFF until the CMD says yes: POST /api/v12176/verify/settle)
 *   REAL_CONFLICT                            — Shankar (and the CMD) answer: tabs New · Due · Expense · Hisab ·
 *                                              Custodian · Bank, a few groups, ONE approve-all, plain Yes / No cards.
 * Only Shankar (Accounts head, found through his Hisab identity) and the CMD see and answer Verify; everyone else gets
 * has:false and no database read. Answers are only recorded (append-only samyak_verify_answers_v12176).
 * Also: GET /api/v12176/admission-dup-check — read-only same-day duplicate-admission warning for the NEW form.
 * ============================================================================
 */

const VER_V12176 = 'v12.1.76';
const GATE_V12176 = 196;
const STAGES_V12176 = Object.freeze(['ACCOUNTS', 'BRANCH', 'ARPITA', 'CMD']);   // table check values; only ACCOUNTS + CMD answer now
const EV = require('./samyak_v12176_verify_evidence_engine');
const CARDS_V12181 = require('./samyak_v12181_verify_cards');   // v12.1.81 (Gate 200): what differs + open the entry (pure)

function cleanStr(v) { return v == null ? '' : String(v).replace(/\u0000/g, '').trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function hasPool(p) { return Boolean(p && typeof p.query === 'function'); }
function brKey(b) { return cleanLow(b).replace(/[^a-z0-9]/g, ''); }
function personKey(n) { return cleanLow(n).replace(/^[a-z]{2,4}\s*-\s*/, '').replace(/[^a-z]/g, ''); }

// ============================================================================
// Schema (idempotent, additive; same DDL as portal/migrations/v12176/001_verify_tab.sql)
// ============================================================================
const SCHEMA_SQL_V12176 = [
  `CREATE TABLE IF NOT EXISTS samyak_verify_items_v12176 (
     item_id TEXT PRIMARY KEY,
     batch TEXT NOT NULL,
     source TEXT NOT NULL CHECK (source IN ('SUSPENSE', 'ARPITA_JV', 'DOUBLE_REGISTRATION', 'CASE')),
     kind TEXT NOT NULL,
     branch TEXT NOT NULL DEFAULT '',
     branch_group TEXT NOT NULL DEFAULT '',
     stages TEXT[] NOT NULL,
     entered_by TEXT NOT NULL DEFAULT '',
     student_id TEXT NOT NULL DEFAULT '',
     student_name TEXT NOT NULL DEFAULT '',
     amount_rs NUMERIC NOT NULL DEFAULT 0,
     entry_date TEXT NOT NULL DEFAULT '',
     ref_type TEXT NOT NULL DEFAULT 'FORM' CHECK (ref_type IN ('FORM', 'STUDENT')),
     ref_id TEXT NOT NULL DEFAULT '',
     dup_of TEXT NOT NULL DEFAULT '',
     question_en TEXT NOT NULL,
     question_hi TEXT NOT NULL DEFAULT '',
     explain TEXT NOT NULL DEFAULT '',
     recommendation TEXT NOT NULL CHECK (recommendation IN ('YES', 'NO', 'UNSURE')),
     confidence TEXT NOT NULL DEFAULT '',
     suspicious BOOLEAN NOT NULL DEFAULT FALSE,
     in_totals BOOLEAN,
     snapshot_json JSONB NOT NULL DEFAULT '{}'::jsonb,
     created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
     CHECK (stages <@ ARRAY['ACCOUNTS', 'BRANCH', 'ARPITA', 'CMD']::text[] AND cardinality(stages) >= 1))`,
  `CREATE INDEX IF NOT EXISTS samyak_verify_items_branch_v12176 ON samyak_verify_items_v12176 (branch)`,
  `CREATE TABLE IF NOT EXISTS samyak_verify_answers_v12176 (
     answer_id BIGSERIAL PRIMARY KEY,
     item_id TEXT NOT NULL REFERENCES samyak_verify_items_v12176 (item_id),
     stage TEXT NOT NULL CHECK (stage IN ('ACCOUNTS', 'BRANCH', 'ARPITA', 'CMD')),
     answer TEXT NOT NULL CHECK (answer IN ('YES', 'NO')),
     note TEXT NOT NULL DEFAULT '',
     answered_by_email TEXT NOT NULL,
     answered_by_name TEXT NOT NULL DEFAULT '',
     answered_by_role TEXT NOT NULL DEFAULT '',
     answered_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`,
  `CREATE INDEX IF NOT EXISTS samyak_verify_answers_item_v12176 ON samyak_verify_answers_v12176 (item_id, stage, answered_at DESC)`,
  `CREATE OR REPLACE FUNCTION samyak_verify_answers_append_only_v12176() RETURNS trigger LANGUAGE plpgsql AS $f$
   BEGIN RAISE EXCEPTION 'samyak_verify_answers_v12176 is append-only (v12.1.76): a changed answer is a new row'; END $f$`,
  `DO $d$ BEGIN
     IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'samyak_verify_answers_append_only_v12176') THEN
       CREATE TRIGGER samyak_verify_answers_append_only_v12176 BEFORE UPDATE OR DELETE ON samyak_verify_answers_v12176
         FOR EACH ROW EXECUTE FUNCTION samyak_verify_answers_append_only_v12176();
     END IF; END $d$`
];
let schemaPromiseV12176 = null;
let schemaReadyV12176 = false;
async function ensureSchemaV12176(pool) {
  if (!hasPool(pool)) return { ok: false };
  if (schemaReadyV12176) return { ok: true, existed: true };
  if (schemaPromiseV12176) return schemaPromiseV12176;
  // Already there (live after the release migration; read-only test copies): no DDL at all. A failed check (busy pool)
  // is not remembered — the next request simply checks again.
  let present = false;
  try {
    const r = await pool.query(`/*q:v12176 samyak:heavy-read*/ SELECT to_regclass('public.samyak_verify_items_v12176') IS NOT NULL AS i, to_regclass('public.samyak_verify_answers_v12176') IS NOT NULL AS a,
        EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'samyak_verify_answers_append_only_v12176') AS t`);
    const x = r && r.rows && r.rows[0];
    if (!x) return { ok: false };
    present = Boolean(x.i && x.a && x.t);
  } catch (_e) { return { ok: false }; }
  if (present) { schemaReadyV12176 = true; return { ok: true, existed: true }; }
  if (schemaPromiseV12176) return schemaPromiseV12176;
  schemaPromiseV12176 = (async () => {
    let client = null;
    try {
      // one instance at a time (several Cloud Run instances boot together): advisory lock inside one transaction
      client = typeof pool.connect === 'function' ? await pool.connect() : null;
      const db = client || pool;
      await db.query('BEGIN');
      await db.query(`SELECT pg_advisory_xact_lock(hashtext('samyak_verify_schema_v12176'))`);
      for (const s of SCHEMA_SQL_V12176) await db.query(s);
      await db.query('COMMIT');
      return { ok: true };
    } catch (e) {
      if (client) { try { await client.query('ROLLBACK'); } catch (_r) { /* ignore */ } }
      const t = setTimeout(() => { schemaPromiseV12176 = null; }, 60000); if (t.unref) t.unref();
      return { ok: false, error: cleanStr(e && e.message).slice(0, 160) };
    } finally { if (client) client.release(); }
  })();
  return schemaPromiseV12176;
}

// ============================================================================
// Viewer: only Shankar (Accounts head) and the CMD answer Verify (CMD 18-Dec-2026)
// ============================================================================
function isShankarV12176(email, deps) {
  if (deps && typeof deps.isShankar === 'function') return Boolean(deps.isShankar(email));
  try { return Boolean(require('./samyak_v12174_privacy_lock_engine').isAccountsHeadShankarV12174(email)); } catch (_e) { return false; }
}
function viewerV12176(req, deps) {
  const real = cleanLow(req && req.samyakVerifiedEmail);
  if (!real || !real.includes('@')) return null;
  const asEmail = cleanLow(req.headers && req.headers['x-samyak-user']) || real;
  let v = null;
  try { v = deps.samyakV700.classifyViewerAccessV700(asEmail, '', real); } catch (_e) { v = null; }
  if (!v) return null;
  const email = cleanLow(v.email || real);
  const isCmd = Boolean(v.isEffectiveCmd);
  const isShankar = !isCmd && !v.isPartner && isShankarV12176(email, deps);
  // v12.1.76 (CMD 19-Dec-2026: "Shankar and admins should get full insight and simple yes/no"): the Sub-Admins
  // (Monika, Meghna) see and answer Verify too; their answer is recorded at the ACCOUNTS stage with their own name/role.
  const isAdmin = !isCmd && !isShankar && !v.isPartner && Boolean(v.isSubAdmin) && !v.isPreviewingRole;
  return {
    email, realEmail: real, viewAs: email !== real, isCmd, isShankar, isAdmin, role: cleanStr(v.role),
    name: cleanStr(v.displayName) || email.split('@')[0],
    answers: isCmd || isShankar || isAdmin, stage: isCmd ? 'CMD' : ((isShankar || isAdmin) ? 'ACCOUNTS' : '')
  };
}
function roleLabelV12176(v) { return v.isCmd ? 'CMD' : (v.isShankar ? 'Accounts (Shankar)' : (v.isAdmin ? 'Sub-Admin' : (v.role || 'Staff'))); }

// ============================================================================
// Items + answers (latest answer by Shankar or CMD wins)
// ============================================================================
async function loadItemsWithStateV12176(pool, where, params) {
  const r = await pool.query(`/*q:v12176 samyak:heavy-read*/
    SELECT i.*, COALESCE(a.ans, '{}'::jsonb) AS answers
      FROM samyak_verify_items_v12176 i
      LEFT JOIN LATERAL (
        SELECT jsonb_object_agg(x.stage, jsonb_build_object('answer', x.answer, 'note', x.note, 'by', x.answered_by_name, 'byEmail', x.answered_by_email, 'role', x.answered_by_role, 'at', x.answered_at)) AS ans
          FROM (SELECT DISTINCT ON (stage) stage, answer, note, answered_by_name, answered_by_email, answered_by_role, answered_at
                  FROM samyak_verify_answers_v12176 WHERE item_id = i.item_id ORDER BY stage, answered_at DESC, answer_id DESC) x
      ) a ON TRUE
     ${where || ''}
     ORDER BY i.branch, i.entry_date, i.item_id`, params || []);
  return (r.rows || []).map(withStateV12176);
}
/** The answer that counts: the latest of Shankar's (ACCOUNTS) and the CMD's. */
function withStateV12176(row) {
  const answers = row.answers || {};
  let latest = null;
  for (const st of ['ACCOUNTS', 'CMD']) {
    const a = answers[st];
    if (a && (!latest || String(a.at) > String(latest.at))) latest = Object.assign({ stage: st }, a);
  }
  return Object.assign(row, { answers, answer: latest });
}
// One shared read of the items + answers per instance for 15 s; an answer clears it.
// v12.1.81 (Gate 200): the last good rows are served while a refresh runs (as the classification cache does), so a
// busy pool (PG_POOL_FAST_GUARD_V983_6500MS on a fresh instance) no longer fails a load that has rows to show. After
// an answer (clearAllCacheV12176) the next load waits for fresh rows, so the person sees their own answer.
const ALL_TTL_MS_V12176 = 15000;
let allCacheV12176 = { at: 0, rows: null, p: null, dirty: false };
function copyRowsV12176(rows) { return rows.map((r) => Object.assign({}, r)); }
function loadAllCachedV12176(pool) {
  const c = allCacheV12176;
  if (c.rows && !c.dirty && Date.now() - c.at < ALL_TTL_MS_V12176) return Promise.resolve(copyRowsV12176(c.rows));
  if (!c.p) {
    const p = loadItemsWithStateV12176(pool).then((rows) => {
      if (allCacheV12176.p === p) allCacheV12176 = { at: Date.now(), rows, p: null, dirty: false };
      return rows;
    });
    p.catch(() => { if (allCacheV12176.p === p) allCacheV12176.p = null; });   // handled here: a stale answer may have no waiter
    c.p = p;
  }
  if (c.rows && !c.dirty) return Promise.resolve(copyRowsV12176(c.rows));   // stale while the refresh runs
  return c.p.then(copyRowsV12176);
}
function clearAllCacheV12176() { allCacheV12176 = { at: 0, rows: allCacheV12176.rows, p: null, dirty: true }; }

// The evidence classification reads the live forms / screenshots / admissions behind each item: heavier, so one
// shared result per instance for 10 minutes (served stale while a refresh runs). Answers never change it.
const CLASS_TTL_MS_V12176 = 10 * 60 * 1000;
let classCacheV12176 = { at: 0, data: null, p: null };
async function classifyFreshV12176(pool) {
  const items = (await pool.query(`/*q:v12176-cls samyak:heavy-read*/ SELECT * FROM samyak_verify_items_v12176 ORDER BY item_id`)).rows || [];
  const ctx = await EV.loadEvidenceContextV12176(pool, items);
  const classified = EV.classifyAllV12176(items, ctx);
  const byId = new Map(classified.map((c) => [c.id, c]));
  const itemById = new Map(items.map((i) => [i.item_id, i]));
  return { at: Date.now(), byId, classified, ctx, itemById, summary: EV.summarizeV12176(classified), plan: EV.settlePlanV12176(classified), autoPlan: EV.autoVerifyPlanV12176(classified) };
}
function classifiedCachedV12176(pool) {
  const now = Date.now();
  const fresh = classCacheV12176.data && now - classCacheV12176.at < CLASS_TTL_MS_V12176;
  if (fresh) return Promise.resolve(classCacheV12176.data);
  if (!classCacheV12176.p) {
    const p = classifyFreshV12176(pool)
      .then((d) => { classCacheV12176 = { at: Date.now(), data: d, p: null }; return d; })
      .catch((e) => { classCacheV12176.p = null; throw e; });
    p.catch(() => {});   // v12.1.81: while stale data is served nobody waits on the refresh — its failure is handled, not unhandled
    classCacheV12176.p = p;
  }
  return classCacheV12176.data ? Promise.resolve(classCacheV12176.data) : classCacheV12176.p;
}
function clearClassCacheV12176() { classCacheV12176 = { at: 0, data: null, p: null }; }

/** Plain card for the screen. Names / IDs only where the person needs them to look the entry up.
 *  v12.1.81: with the evidence context, the card also carries `compare` (both entries, field by field, ₹ effect,
 *  where to open each entry — samyak_v12181_verify_cards.js). */
function publicItemV12176(item, cls, v, ctx) {
  const a = item.answer;
  const card = (cls && cls.card) || {};
  return {
    id: item.item_id, category: cls ? cls.category : '', tab: cls ? cls.tab : '', tabLabel: cls ? EV.TAB_LABEL_V12176[cls.tab] : '', group: cls ? cls.group : '',
    branch: item.branch, student: item.student_name, amountRs: Number(item.amount_rs) || 0, date: item.entry_date,
    issue: card.issue || item.question_en, why: card.why || item.explain, impact: card.impact || '', recommendation: card.recommendation || '', recommend: card.recommend || '',
    proof: cls ? cls.proof.map((p) => EV.PROOF_TEXT_V12176[p]).filter(Boolean) : [],
    hasTwin: Boolean(item.dup_of), refType: item.ref_type,
    settled: Boolean(cls && cls.settled), canAnswer: Boolean(v.answers && !v.viewAs && cls && cls.category === 'REAL_CONFLICT'),
    answer: a ? { answer: a.answer, note: a.note, by: a.by, at: a.at } : null,
    compare: ctx ? CARDS_V12181.verifyCompareV12181(item, ctx) : undefined
  };
}

function categoriesForViewerV12176(data, items, v) {
  const answered = new Set(items.filter((i) => i.answer).map((i) => i.item_id));
  const cats = data.summary.categories.map((c) => {
    const out = {
      key: c.key, title: c.title, line: c.line, approveLabel: c.approve, count: c.count, amountRs: c.amountRs,
      settledAlready: c.settledAlready, weCloseIt: c.key !== 'REAL_CONFLICT',
      tabs: Object.values(c.tabs), groups: Object.values(c.groups)
    };
    if (c.key === 'REAL_CONFLICT') {
      out.answered = data.classified.filter((r) => r.category === 'REAL_CONFLICT' && answered.has(r.id)).length;
      out.pending = c.count - out.answered;
    } else {
      out.changes = v.isCmd ? c.changes : undefined;   // what settling would change (CMD)
    }
    return out;
  });
  return cats;
}

// ============================================================================
// Decisions (CMD 19-Dec-2026): one card per item a person decides, Yes (count it) / No (it's a duplicate);
// the system's own settlements listed under "Auto-verified / Action taken".
// ============================================================================
const DECIDE_TAG_V12176 = Object.freeze({ COUNT: 'COUNT', DUPLICATE: 'DUPLICATE' });
/** The decision behind a stored answer: a decide-route answer carries "COUNT:" / "DUPLICATE:" in its note. */
function decisionOfAnswerV12176(a) {
  if (!a) return null;
  const m = /^(COUNT|DUPLICATE):\s?/.exec(cleanStr(a.note));
  return { decision: m ? m[1] : '', legacy: !m, answer: a.answer, note: m ? cleanStr(a.note).slice(m[0].length) : cleanStr(a.note), by: a.by, at: a.at };
}
function writesStateV12176() {
  return { settleWrites: EV.settleSwitchOnV12176() ? 'ON' : 'OFF', autoVerify: EV.autoVerifyModeV12176(), settleEnv: EV.SETTLE_SWITCH_ENV_V12176, autoEnv: EV.AUTO_VERIFY_ENV_V12176 };
}
function decisionItemV12176(it, cls, data, v) {
  const card = EV.decisionCardV12176(it, cls, data.ctx);
  const out = Object.assign({ id: it.item_id, kind: cls.decision.kind, state: cls.decision.state, category: cls.category, partnerJv: Boolean(cls.partner), canDecide: Boolean(v.answers && !v.viewAs && cls.decision.kind === 'ASK'), answer: decisionOfAnswerV12176(it.answer) }, card);
  // v12.1.81 (Gate 200): cards a person decides say what differs and open each entry ("this entry" vs "clashes with")
  if (cls.decision.kind === 'ASK') out.compare = CARDS_V12181.verifyCompareV12181(it, data.ctx, compareIdsV12181(it, card));
  return out;
}
/** The two entries a decision card is about: its subject and what it clashes with (else the item's other entry). */
function compareIdsV12181(it, card) {
  if (it.ref_type === 'STUDENT') return { aId: it.ref_id, bId: it.dup_of || '' };
  const aId = cleanStr((card && card.what && card.what.formId) || it.ref_id);
  const bId = (card && card.clash && cleanStr(card.clash.formId)) || [it.ref_id, it.dup_of].map(cleanStr).filter((x) => x && x !== aId)[0] || '';
  return { aId, bId };
}
/** A busy database (the index.js pool guard or a connect / statement timeout) — answered 503 "busy, try again". */
function isPoolBusyErrorV12181(e) {
  if (!e) return false;
  if (e.code === '57014') return true;   // statement cancelled (statement_timeout)
  return /PG_POOL_FAST_GUARD_V983_\d+MS|timeout exceeded when trying to connect|Query read timeout|statement timeout|Connection terminated due to connection timeout/i.test(cleanStr(e.message));
}
async function auditRowsV12176(pool) {
  const r = await pool.query(`/*q:v12176-audit samyak:heavy-read*/ SELECT fix_batch, table_name, record_id, action, change_json, reason, created_at
      FROM samyak_data_fix_audit_v12173 WHERE fix_batch LIKE 'v12176%' ORDER BY created_at DESC, audit_id DESC LIMIT 500`).catch(() => ({ rows: [] }));
  return (r.rows || []).map((x) => {
    const c = x.change_json && typeof x.change_json === 'object' ? x.change_json : {};
    return { batch: cleanStr(x.fix_batch), formId: cleanStr(x.record_id), action: cleanStr(x.action), to: cleanStr(c.settlement_status), twin: cleanStr(c.keptFormId || c.keepId || c.twin || ''), proof: cleanStr(c.proof).slice(0, 80), item: cleanStr(c.item), amountRs: Number(c.amountRs) || 0, reason: cleanStr(x.reason).slice(0, 160), at: x.created_at };
  });
}

// ============================================================================
// Compare: live read of the entry and its suspected twin (read-only)
// ============================================================================
async function compareV12176(pool, item) {
  const ids = [item.ref_id, item.dup_of].filter(Boolean);
  const out = { refType: item.ref_type, entries: [] };
  if (item.ref_type === 'STUDENT') {
    const r = await pool.query(`/*q:v12176 samyak:heavy-read*/ SELECT enrollment_id, student_name, mobile_last4, branch_code, course_name, net_payable_fee, total_paid, status,
        TO_CHAR(admission_date, 'YYYY-MM-DD') AS admission_date, TO_CHAR(created_at AT TIME ZONE 'Asia/Kolkata', 'DD-Mon HH24:MI') AS created_ist
        FROM admissions WHERE enrollment_id = ANY($1::text[])`, [ids]);
    for (const id of ids) {
      const a = (r.rows || []).find((x) => x.enrollment_id === id);
      out.entries.push(a ? {
        id, rows: [['Student', a.student_name], ['Mobile (last 4)', a.mobile_last4 ? '••••' + a.mobile_last4 : '—'], ['Branch', a.branch_code], ['Course', a.course_name],
          ['Fee', Number(a.net_payable_fee) || 0], ['Paid shown', Number(a.total_paid) || 0], ['Admission date', a.admission_date], ['ID created', a.created_ist], ['Status', a.status]]
      } : { id, rows: [['Status', 'not found']] });
    }
    return out;
  }
  const r = await pool.query(`/*q:v12176 samyak:heavy-read*/ SELECT form_id, form_type, enrolment_id, student_or_title, branch, amount_rs, mode, submitted_by, submitted_date,
      settlement_status, settled, remarks, COALESCE(payload_json->>'receiptNo', '') AS receipt_no, COALESCE(payload_json->>'utr', '') AS utr,
      TO_CHAR(created_at AT TIME ZONE 'Asia/Kolkata', 'DD-Mon HH24:MI') AS created_ist, samyak_v751_is_dead_v12173(settlement_status, payload_json) AS dead
      FROM samyak_submitted_forms_v751 WHERE form_id = ANY($1::text[])`, [ids]).catch(() => ({ rows: [] }));
  for (const id of ids) {
    const f = (r.rows || []).find((x) => x.form_id === id);
    out.entries.push(f ? {
      id, rows: [['Type', f.form_type], ['Student / title', cleanStr(f.student_or_title).slice(0, 80)], ['Student ID', f.enrolment_id || '—'], ['Branch', f.branch],
        ['Amount', Number(f.amount_rs) || 0], ['Mode', f.mode || '—'], ['Date', f.submitted_date || '—'], ['Entered by', f.submitted_by || '—'], ['Entered at', f.created_ist],
        ['Receipt no.', f.receipt_no || '—'], ['UTR', f.utr || '—'], ['Remarks', cleanStr(f.remarks).slice(0, 140) || '—'],
        ['Counted in totals?', f.dead ? 'No (removed / in Suspense)' : 'Yes'], ['Settlement', f.settled ? 'Settled' : 'Not settled']]
    } : { id, rows: [['Status', 'not found']] });
  }
  return out;
}

// ============================================================================
// Routes
// ============================================================================
function mountV12176Routes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  // soft: the pending badge is polled on every screen — a busy database keeps the last badge (200 ok:false), never a 5xx.
  const guard = (fn, opts = {}) => async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = viewerV12176(req, deps);
    if (!v) return res.status(401).json({ ok: false, code: 'AUTH_REQUIRED_V12176', error: 'Sign in required.' });
    if (opts.verifier && !v.answers) return res.status(403).json({ ok: false, code: 'VERIFY_SHANKAR_CMD_ONLY_V12176', error: 'Verify is answered by Shankar (Accounts), the Sub-Admins and the CMD only.' });
    if (opts.cmd && !v.isCmd) return res.status(403).json({ ok: false, code: 'CMD_ONLY_V12176', error: 'This is for the CMD only.' });
    const pool = getPool();
    const fail = (status, error) => (opts.soft ? res.json({ ok: false, degraded: true, pending: null, error }) : res.status(status).json({ ok: false, error }));
    if (!hasPool(pool)) return fail(503, 'Database unavailable.');
    try {
      const sch = await ensureSchemaV12176(pool);
      if (!sch.ok) return fail(503, 'Verify list is starting — try again in a minute.');
      return await fn(req, res, v, pool);
    } catch (e) {
      if (e && e.http) return res.status(e.http).json({ ok: false, code: e.code, error: cleanStr(e.message) });
      // v12.1.81 (Gate 200): a busy pool is not a server error — 503 "busy, try again" (soft routes: 200 ok:false as before)
      if (isPoolBusyErrorV12181(e)) {
        console.warn('[V12176_ROUTE_BUSY]', req.method, req.path, cleanStr(e && e.message).slice(0, 80));
        if (opts.soft) return fail(503, 'Verify is busy — try again in a few seconds.');
        res.setHeader('Retry-After', '5');
        return res.status(503).json({ ok: false, busy: true, code: 'VERIFY_BUSY_V12181', error: 'Verify is busy — try again in a few seconds.' });
      }
      console.error('[V12176_ROUTE_ERR]', req.method, req.path, cleanStr(e && e.message).slice(0, 160));
      return fail(500, 'Verify: could not load — try again.');
    }
  };

  // Badge. Everyone but Shankar / CMD: has:false, no database read at all.
  app.get('/api/v12176/verify/count', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = viewerV12176(req, deps);
    if (!v) return res.status(401).json({ ok: false, code: 'AUTH_REQUIRED_V12176', error: 'Sign in required.' });
    if (!v.answers) return res.json({ ok: true, version: VER_V12176, has: false, pending: 0, role: roleLabelV12176(v) });
    return guard(async (_q, r2, vv, pool) => {
      const [data, items] = await Promise.all([classifiedCachedV12176(pool), loadAllCachedV12176(pool)]);
      // waiting = every item a person decides (Yes / No) that nobody has answered yet
      const pending = items.filter((it) => !it.answer && ((data.byId.get(it.item_id) || {}).decision || {}).kind === 'ASK').length;
      return r2.json({ ok: true, version: VER_V12176, has: true, pending, role: roleLabelV12176(vv), isCmd: vv.isCmd });
    }, { soft: true })(req, res);
  });

  app.get('/api/v12176/verify/categories', guard(async (req, res, v, pool) => {
    const [data, items] = await Promise.all([classifiedCachedV12176(pool), loadAllCachedV12176(pool)]);
    return res.json({
      ok: true, version: VER_V12176, role: roleLabelV12176(v), name: v.name, viewAs: v.viewAs, isCmd: v.isCmd,
      total: data.summary.total, forAPerson: data.summary.forAPerson, classifiedAt: new Date(data.at).toISOString(),
      categories: categoriesForViewerV12176(data, items, v),
      settleSwitch: EV.settleSwitchOnV12176() ? 'ON' : 'OFF',
      note: 'We close the first three groups ourselves from evidence. Money changes stay switched off until the CMD says yes.'
    });
  }, { verifier: true }));

  app.get('/api/v12176/verify/list', guard(async (req, res, v, pool) => {
    const category = cleanStr(req.query.category).toUpperCase() || 'REAL_CONFLICT';
    const tab = cleanStr(req.query.tab).toUpperCase();
    const group = cleanStr(req.query.group).toUpperCase();
    const view = cleanStr(req.query.view) === 'answered' ? 'answered' : (cleanStr(req.query.view) === 'all' ? 'all' : 'pending');
    const q = cleanLow(req.query.q).slice(0, 60);
    const limit = Math.min(200, Math.max(10, parseInt(req.query.limit, 10) || 100));
    const offset = Math.max(0, parseInt(req.query.offset, 10) || 0);
    if (!EV.CATEGORIES_V12176.includes(category)) return res.status(400).json({ ok: false, error: 'Unknown category.' });
    const [data, items] = await Promise.all([classifiedCachedV12176(pool), loadAllCachedV12176(pool)]);
    let list = items.map((it) => ({ it, cls: data.byId.get(it.item_id) })).filter((x) => x.cls && x.cls.category === category);
    if (tab) list = list.filter((x) => x.cls.tab === tab);
    if (group) list = list.filter((x) => x.cls.group === group);
    const counts = { all: list.length, pending: list.filter((x) => !x.it.answer).length, answered: list.filter((x) => x.it.answer).length };
    if (category === 'REAL_CONFLICT' && view !== 'all') list = list.filter((x) => (view === 'answered' ? x.it.answer : !x.it.answer));
    if (q) list = list.filter((x) => [x.it.item_id, x.it.ref_id, x.it.dup_of, x.it.student_name, x.it.student_id, x.it.branch].some((s) => cleanLow(s).includes(q)));
    list.sort((a, b) => (Number(b.it.amount_rs) || 0) - (Number(a.it.amount_rs) || 0) || cleanStr(a.it.branch).localeCompare(cleanStr(b.it.branch)));
    counts.matched = list.length;
    return res.json({
      ok: true, version: VER_V12176, category, tab, group, view, counts, offset, limit, isCmd: v.isCmd, viewAs: v.viewAs,
      items: list.slice(offset, offset + limit).map((x) => publicItemV12176(x.it, x.cls, v, data.ctx))
    });
  }, { verifier: true }));

  app.get('/api/v12176/verify/compare', guard(async (req, res, v, pool) => {
    const id = cleanStr(req.query.id).slice(0, 120);
    const it = (await loadItemsWithStateV12176(pool, 'WHERE i.item_id = $1', [id]))[0];
    if (!it) return res.status(404).json({ ok: false, error: 'Item not found.' });
    return res.json(Object.assign({ ok: true, id }, await compareV12176(pool, it)));
  }, { verifier: true }));

  // One Yes / No on a real conflict. Recorded only (append-only); nothing in the money data changes.
  app.post('/api/v12176/verify/answer', guard(async (req, res, v, pool) => {
    if (v.viewAs) return res.status(403).json({ ok: false, code: 'VIEW_AS_READ_ONLY_V12176', error: 'View-As is read-only. Sign in as yourself to answer.' });
    const body = req.body || {};
    const id = cleanStr(body.id).slice(0, 120);
    const answer = cleanStr(body.answer).toUpperCase();
    const note = cleanStr(body.note).slice(0, 500);
    if (!['YES', 'NO'].includes(answer)) return res.status(400).json({ ok: false, error: 'Answer must be Yes or No.' });
    const data = await classifiedCachedV12176(pool);
    const cls = data.byId.get(id);
    if (!cls) return res.status(404).json({ ok: false, error: 'Item not found.' });
    if (cls.category !== 'REAL_CONFLICT') return res.status(409).json({ ok: false, code: 'WE_CLOSE_IT_V12176', error: 'This one is closed from evidence — nothing to answer.' });
    await pool.query(`INSERT INTO samyak_verify_answers_v12176 (item_id, stage, answer, note, answered_by_email, answered_by_name, answered_by_role) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [id, v.stage, answer, note, v.realEmail, v.name, roleLabelV12176(v)]);
    clearAllCacheV12176();
    return res.json({ ok: true, id, answer, recordedOnly: true });
  }, { verifier: true }));

  // ONE approve-all for the real conflicts (optionally one tab / group): records our recommended answer for every
  // unanswered item that has one. Answers only — no money change.
  app.post('/api/v12176/verify/approve-all', guard(async (req, res, v, pool) => {
    if (v.viewAs) return res.status(403).json({ ok: false, code: 'VIEW_AS_READ_ONLY_V12176', error: 'View-As is read-only.' });
    const body = req.body || {};
    const category = cleanStr(body.category).toUpperCase();
    if (category !== 'REAL_CONFLICT') return res.status(409).json({ ok: false, code: 'USE_SETTLE_V12176', error: 'This group is closed from evidence; its money changes need the CMD (settle).' });
    const tab = cleanStr(body.tab).toUpperCase(); const group = cleanStr(body.group).toUpperCase();
    const [data, items] = await Promise.all([classifiedCachedV12176(pool), loadItemsWithStateV12176(pool)]);
    const rows = items.map((it) => ({ it, cls: data.byId.get(it.item_id) }))
      .filter((x) => x.cls && x.cls.category === 'REAL_CONFLICT' && !x.it.answer && (!tab || x.cls.tab === tab) && (!group || x.cls.group === group) && x.cls.card && ['YES', 'NO'].includes(x.cls.card.recommend));
    if (!rows.length) return res.json({ ok: true, recorded: 0, recordedOnly: true });
    await pool.query(`INSERT INTO samyak_verify_answers_v12176 (item_id, stage, answer, note, answered_by_email, answered_by_name, answered_by_role)
      SELECT x.id, $2, x.ans, $3, $4, $5, $6 FROM unnest($1::text[], $7::text[]) AS x(id, ans)`,
      [rows.map((x) => x.it.item_id), v.stage, 'Approve-all (our recommendation)', v.realEmail, v.name, roleLabelV12176(v), rows.map((x) => x.cls.card.recommend)]);
    clearAllCacheV12176();
    return res.json({ ok: true, recorded: rows.length, amountRs: rows.reduce((s, x) => s + (Number(x.it.amount_rs) || 0), 0), recordedOnly: true });
  }, { verifier: true }));

  // Full insight: one card per item a person decides + what the system settled itself (read-only).
  app.get('/api/v12176/verify/decisions', guard(async (req, res, v, pool) => {
    const [data, items, audit] = await Promise.all([classifiedCachedV12176(pool), loadAllCachedV12176(pool), auditRowsV12176(pool)]);
    const rows = items.map((it) => ({ it, cls: data.byId.get(it.item_id) })).filter((x) => x.cls && x.cls.decision);
    const pick = (k) => rows.filter((x) => x.cls.decision.kind === k).map((x) => decisionItemV12176(x.it, x.cls, data, v));
    const ask = pick('ASK').sort((a, b) => Number(Boolean(a.answer)) - Number(Boolean(b.answer)) || b.what.amountRs - a.what.amountRs);
    const auto = pick('AUTO_TWIN').sort((a, b) => b.what.amountRs - a.what.amountRs);
    const info = pick('INFO').filter((x) => x.state === 'THIRD_LIVE_COPY').sort((a, b) => b.what.amountRs - a.what.amountRs);
    // settled by an approved clean-up (keptFormId / voidedBy v12176-verify-cmd-yes-…): reason, twin and proof from its audit row
    const auditBy = new Map(); for (const x of audit) if (!auditBy.has(x.formId)) auditBy.set(x.formId, x);
    const byAction = pick('INFO').filter((x) => x.state === 'SETTLED_BY_ACTION').map((x) => {
      const au = auditBy.get(x.what.formId) || null;
      return Object.assign(x, { audit: au ? { batch: au.batch, reason: au.reason, twin: au.twin, proof: au.proof, at: au.at } : null });
    }).sort((a, b) => b.what.amountRs - a.what.amountRs);
    const already = rows.filter((x) => x.cls.decision.kind === 'INFO' && !['THIRD_LIVE_COPY', 'SETTLED_BY_ACTION'].includes(x.cls.decision.state)).length;
    return res.json({
      ok: true, version: VER_V12176, isCmd: v.isCmd, viewAs: v.viewAs, writes: writesStateV12176(),
      counts: { ask: ask.length, waiting: ask.filter((x) => !x.answer).length, autoTwins: auto.length, thirdCopy: info.length, settledByAction: byAction.length, provenAlready: already, actionsTaken: audit.length },
      ask, autoVerified: auto, thirdCopy: info, settledByAction: byAction, actionsTaken: audit,
      note: EV.settleSwitchOnV12176() ? 'Writes are ON: the CMD can apply recorded decisions.' : 'Your Yes / No is saved as your decision. Money changes happen only when the CMD turns writes on.'
    });
  }, { verifier: true }));

  // Yes (count it) / No (it's a duplicate) on one item that needs a person. Recorded only (append-only answers);
  // money changes need the CMD's writes switch. A read-only database (test copy) answers 200 saved:false, never 5xx.
  app.post('/api/v12176/verify/decide', guard(async (req, res, v, pool) => {
    if (v.viewAs) return res.status(403).json({ ok: false, code: 'VIEW_AS_READ_ONLY_V12176', error: 'View-As is read-only. Sign in as yourself to answer.' });
    const body = req.body || {};
    const id = cleanStr(body.id).slice(0, 120);
    const decision = cleanStr(body.decision).toUpperCase();
    const note = cleanStr(body.note).slice(0, 480);
    if (!DECIDE_TAG_V12176[decision]) return res.status(400).json({ ok: false, error: 'Choose Yes (count it) or No (it is a duplicate).' });
    const data = await classifiedCachedV12176(pool);
    const cls = data.byId.get(id);
    if (!cls) return res.status(404).json({ ok: false, error: 'Item not found.' });
    if (!cls.decision || cls.decision.kind !== 'ASK') return res.status(409).json({ ok: false, code: 'SYSTEM_SETTLED_V12176', error: 'The system settles this one — nothing to answer.' });
    try {
      await pool.query(`INSERT INTO samyak_verify_answers_v12176 (item_id, stage, answer, note, answered_by_email, answered_by_name, answered_by_role) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [id, v.stage, decision === 'COUNT' ? 'YES' : 'NO', `${decision}: ${note}`.trim(), v.realEmail, v.name, roleLabelV12176(v)]);
    } catch (e) {
      if (e && (e.code === '25006' || /read-only transaction/i.test(cleanStr(e.message)))) return res.json({ ok: true, saved: false, readOnly: true, id, decision, message: 'Not saved: this copy of the database is read-only.' });
      throw e;
    }
    clearAllCacheV12176();
    return res.json({ ok: true, saved: true, id, decision, recordedOnly: true, moneyApplied: false,
      message: EV.settleSwitchOnV12176() ? 'Saved. The CMD applies it with the writes switch on.' : 'Saved as your decision. Money changes happen only when the CMD turns writes on.' });
  }, { verifier: true }));

  // The system's own twin settle (CMD; status only, ₹0). Needs SAMYAK_V12176_AUTO_VERIFY_TWINS=on AND every settle lock
  // (SAMYAK_V12176_SETTLE_WRITES=1, the CMD himself, confirm phrase, backup table); dry run unless dryRun:false.
  app.post('/api/v12176/verify/auto-verify', guard(async (req, res, v, pool) => {
    const mode = EV.autoVerifyModeV12176();
    if (mode !== 'on') return res.status(423).json({ ok: false, code: 'AUTO_VERIFY_NOT_ON_V12176', mode, error: `Automatic twin settle is "${mode}" — it lists what it would settle; the CMD turns it on.` });
    if (!EV.settleSwitchOnV12176()) return res.status(423).json({ ok: false, code: 'SETTLE_SWITCH_OFF_V12176', error: 'Money changes are switched off. They need the CMD\'s explicit yes (server switch).' });
    const body = req.body || {};
    const data = await classifyFreshV12176(pool);
    const r = await EV.applySettlementV12176(pool, data.autoPlan, { viewer: v, confirm: body.confirm, dryRun: body.dryRun !== false, batch: `v12176-autotwin-${new Date().toISOString().slice(0, 10)}` });
    if (r.ok && !r.dryRun) { clearClassCacheV12176(); clearAllCacheV12176(); }
    return res.status(r.ok ? 200 : (r.code === 'CMD_ONLY_V12176' ? 403 : 409)).json(r);
  }, { cmd: true }));

  // What settling the evidence groups WOULD change (CMD; read-only).
  app.get('/api/v12176/verify/settle/plan', guard(async (req, res, v, pool) => {
    const data = await classifiedCachedV12176(pool);
    return res.json({ ok: true, version: VER_V12176, switch: EV.settleSwitchOnV12176() ? 'ON' : 'OFF', switchEnv: EV.SETTLE_SWITCH_ENV_V12176, byAction: data.plan.byAction, changes: data.plan.changes.length });
  }, { cmd: true }));

  // Money changes (cancel proven copies, show held entries live). CMD only, switch OFF by default, confirm phrase,
  // dry run (BEGIN … ROLLBACK) unless dryRun:false. Full-row backup + audit row per change.
  app.post('/api/v12176/verify/settle', guard(async (req, res, v, pool) => {
    if (!EV.settleSwitchOnV12176()) return res.status(423).json({ ok: false, code: 'SETTLE_SWITCH_OFF_V12176', error: 'Money changes are switched off. They need the CMD\'s explicit yes (server switch).' });
    const body = req.body || {};
    const cats = (Array.isArray(body.categories) ? body.categories : [body.category]).map((c) => cleanStr(c).toUpperCase()).filter((c) => ['PROVEN_DUPLICATE', 'RELEASE', 'PARTNER_JV'].includes(c));
    if (!cats.length) return res.status(400).json({ ok: false, error: 'Choose PROVEN_DUPLICATE, RELEASE or PARTNER_JV.' });
    const data = await classifyFreshV12176(pool);
    const plan = EV.settlePlanV12176(data.classified, cats);
    const r = await EV.applySettlementV12176(pool, plan, { viewer: v, confirm: body.confirm, dryRun: body.dryRun !== false });
    if (r.ok && !r.dryRun) { clearClassCacheV12176(); clearAllCacheV12176(); }
    return res.status(r.ok ? 200 : (r.code === 'CMD_ONLY_V12176' ? 403 : 409)).json(r);
  }, { cmd: true }));

  // CMD summary: the categories plus who answered what.
  app.get('/api/v12176/verify/summary', guard(async (req, res, v, pool) => {
    const [data, items] = await Promise.all([classifiedCachedV12176(pool), loadAllCachedV12176(pool)]);
    const answered = items.filter((it) => it.answer);
    const byPerson = {};
    for (const it of answered) { const k = it.answer.by || it.answer.stage; const p = byPerson[k] || (byPerson[k] = { person: k, answered: 0, yes: 0, no: 0 }); p.answered += 1; if (it.answer.answer === 'YES') p.yes += 1; else p.no += 1; }
    return res.json({ ok: true, version: VER_V12176, at: new Date().toISOString(), categories: categoriesForViewerV12176(data, items, v), answeredTotal: answered.length, byPerson: Object.values(byPerson), plan: data.plan.byAction, settleSwitch: EV.settleSwitchOnV12176() ? 'ON' : 'OFF' });
  }, { cmd: true }));

  // Same-day duplicate-admission warning for the NEW admission form (read-only; never blocks the submit).
  app.get('/api/v12176/admission-dup-check', guard(async (req, res, v, pool) => {
    const digits = cleanStr(req.query.mobile).replace(/\D/g, '').slice(-10);
    const course = cleanStr(req.query.course).slice(0, 160);
    if (digits.length < 10) return res.json({ ok: true, matches: [] });
    const r = await pool.query(`/*q:v12176 samyak:heavy-read*/ SELECT enrollment_id, student_name, branch_code, course_name, total_paid,
        TO_CHAR(created_at AT TIME ZONE 'Asia/Kolkata', 'HH24:MI') AS created_ist
        FROM admissions
       WHERE mobile_last4 = $1 AND COALESCE(status, 'ACTIVE') = 'ACTIVE'
         AND created_at >= NOW() - INTERVAL '36 hours'
         AND (created_at AT TIME ZONE 'Asia/Kolkata')::date = (NOW() AT TIME ZONE 'Asia/Kolkata')::date
         AND regexp_replace(COALESCE(mobile_raw, ''), '\\D', '', 'g') LIKE '%' || $2
       ORDER BY created_at DESC LIMIT 5`, [digits.slice(-4), digits]).catch(() => ({ rows: [] }));
    const sameCourse = (x) => !course || cleanLow(x.course_name) === cleanLow(course);
    const matches = (r.rows || []).filter(sameCourse).map((x) => ({ id: x.enrollment_id, student: x.student_name, branch: x.branch_code, course: x.course_name, paidRs: Number(x.total_paid) || 0, createdAt: x.created_ist }));
    return res.json({ ok: true, matches });
  }));
}

function startV12176BootJobs(deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const t = setTimeout(() => { const p = getPool(); if (hasPool(p)) ensureSchemaV12176(p).catch(() => {}); }, 20000);
  if (t.unref) t.unref();
}

module.exports = {
  VER_V12176, GATE_V12176, STAGES_V12176, SCHEMA_SQL_V12176,
  mountV12176Routes, startV12176BootJobs, ensureSchemaV12176,
  viewerV12176, withStateV12176, clearAllCacheV12176, decisionOfAnswerV12176, writesStateV12176, clearClassCacheV12176, publicItemV12176, categoriesForViewerV12176, brKey, personKey,
  loadAllCachedV12176, isPoolBusyErrorV12181, compareIdsV12181
};
