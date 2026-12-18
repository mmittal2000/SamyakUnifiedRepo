'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.76 (Gate 193) — "✅ Verify" tab
 * ============================================================================
 * One tab for every signed-in person. Each row is one item that person can confirm: one exact yes / no question,
 * a one-line plain explanation (Hinglish for branch staff), and — for a suspected duplicate — a "duplicate of"
 * entry that opens inline for comparison.
 *
 * ANSWERS ARE ONLY RECORDED. This engine writes only samyak_verify_items_v12176 (loaded by a release data step)
 * and samyak_verify_answers_v12176 (append-only). It never writes a student, form, fee, receipt, cash, custodian,
 * ledger or settlement table. CMD decides what to do with the compiled answers.
 *
 * Who sees what (server-side, from the verified cookie identity; View-As shows the target's list read-only):
 *   ACCOUNTS stage → Accounts team (Shankar's Suspense list)
 *   BRANCH stage   → counselors / branch managers / partners whose allowed branches include the item's branch
 *   ARPITA stage   → Arpita (JV partner), after the counselor has answered
 *   CMD stage      → CMD (only items marked suspicious, after Arpita)
 * CMD also gets the Summary: answered / pending by branch, role and person, and answers that disagree with
 * the recommendation.
 * Also: GET /api/v12176/admission-dup-check — read-only same-day duplicate-admission warning for the NEW form.
 * ============================================================================
 */

const VER_V12176 = 'v12.1.76';
const GATE_V12176 = 193;
const STAGES_V12176 = Object.freeze(['ACCOUNTS', 'BRANCH', 'ARPITA', 'CMD']);
const STAGE_LABEL_V12176 = Object.freeze({ ACCOUNTS: 'Accounts', BRANCH: 'Branch counselor', ARPITA: 'Arpita (JV partner)', CMD: 'CMD' });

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
// Viewer → audience
// ============================================================================
function viewerV12176(req, deps) {
  const real = cleanLow(req && req.samyakVerifiedEmail);
  if (!real || !real.includes('@')) return null;
  const asEmail = cleanLow(req.headers && req.headers['x-samyak-user']) || real;
  let v = null;
  try { v = deps.samyakV700.classifyViewerAccessV700(asEmail, '', real); } catch (_e) { v = null; }
  if (!v) return null;
  const email = cleanLow(v.email || real);
  const role = cleanStr(v.role);
  const isCmd = Boolean(v.isEffectiveCmd);
  const isArpita = Boolean(v.isArpita);
  const isAccounts = Boolean(v.isAccounts) && !isCmd;
  const branchRole = /counsel|branch|partner|manager/i.test(role) && !/sub-admin|superadmin|franchise team|equal-partner/i.test(role);
  const isBranch = !isCmd && !isArpita && !isAccounts && !v.isAudit && branchRole;
  const branches = (Array.isArray(v.allowedBranches) ? v.allowedBranches : []).map(cleanStr).filter(Boolean);
  const stages = [];
  if (isCmd) stages.push('CMD');
  if (isAccounts) stages.push('ACCOUNTS');
  if (isArpita) stages.push('ARPITA');
  if (isBranch && branches.length) stages.push('BRANCH');
  return {
    email, realEmail: real, viewAs: email !== real, isCmd, isArpita, isAccounts, isBranch, role,
    name: cleanStr(v.displayName) || email.split('@')[0], branches, branchKeys: branches.map(brKey), stages
  };
}
function roleLabelV12176(v) {
  if (v.isCmd) return 'CMD';
  if (v.isAccounts) return 'Accounts';
  if (v.isArpita) return 'Arpita (JV partner)';
  if (v.isBranch) return v.role || 'Branch';
  return v.role || 'Staff';
}

// ============================================================================
// Item state: answers per stage (latest wins) → current stage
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
// One shared read of all items per instance for 15 s (count / list / summary are polled by every signed-in person);
// an answer clears it, and the answer route itself always reads fresh.
const ALL_TTL_MS_V12176 = 15000;
let allCacheV12176 = { at: 0, p: null };
function loadAllCachedV12176(pool) {
  const now = Date.now();
  if (allCacheV12176.p && now - allCacheV12176.at < ALL_TTL_MS_V12176) return allCacheV12176.p.then((rows) => rows.map((r) => Object.assign({}, r)));
  const p = loadItemsWithStateV12176(pool);
  allCacheV12176 = { at: now, p };
  p.catch(() => { if (allCacheV12176.p === p) allCacheV12176 = { at: 0, p: null }; });
  return p.then((rows) => rows.map((r) => Object.assign({}, r)));
}
function clearAllCacheV12176() { allCacheV12176 = { at: 0, p: null }; }
function withStateV12176(row) {
  const answers = row.answers || {};
  const stages = Array.isArray(row.stages) ? row.stages : [];
  let current = '';
  for (const s of stages) { if (!answers[s]) { current = s; break; } }
  return Object.assign(row, { answers, currentStage: current, complete: !current });
}
function visibleToV12176(item, v) {
  if (v.isCmd) return true;
  if (v.isAccounts && item.stages.includes('ACCOUNTS')) return true;
  if (v.isArpita && item.stages.includes('ARPITA')) return true;
  if (v.isBranch && item.stages.includes('BRANCH') && v.branchKeys.includes(brKey(item.branch))) return true;
  return false;
}
function stageMatchV12176(st, item, v) {
  if (!item.stages.includes(st)) return false;
  if (st === 'CMD') return v.isCmd;
  if (st === 'ACCOUNTS') return v.isAccounts;
  if (st === 'ARPITA') return v.isArpita;
  return st === 'BRANCH' && v.isBranch && v.branchKeys.includes(brKey(item.branch));
}
/** The stage this viewer answers for this item: the one they already answered (they may change it until the next
 *  stage answers), else the current stage when it is theirs, else '' (waiting on someone else). */
function myStageV12176(item, v) {
  for (const st of v.stages) if (item.answers[st] && stageMatchV12176(st, item, v)) return st;
  const s = item.currentStage;
  return s && stageMatchV12176(s, item, v) ? s : '';
}
function lockedV12176(item, st) {
  const idx = item.stages.indexOf(st);
  return idx >= 0 && item.stages.slice(idx + 1).some((x) => item.answers[x]);
}
function publicItemV12176(item, v) {
  const st = myStageV12176(item, v);
  const mine = Boolean(st);
  const answered = st ? item.answers[st] : null;
  const showRec = v.isCmd || v.isAccounts || v.isArpita;   // branch staff answer from memory, without a hint
  const prior = {};
  for (const s of item.stages) {
    if (s === st) break;
    if (item.answers[s] && (v.isCmd || v.isArpita || v.isAccounts)) prior[s] = { answer: item.answers[s].answer, by: item.answers[s].by, note: item.answers[s].note };
  }
  return {
    id: item.item_id, source: item.source, kind: item.kind, branch: item.branch, group: item.branch_group,
    enteredBy: item.entered_by, studentId: item.student_id, student: item.student_name, amountRs: Number(item.amount_rs) || 0,
    date: item.entry_date, refType: item.ref_type, refId: item.ref_id, dupOf: item.dup_of,
    question: item.question_en, questionHi: item.question_hi, explain: item.explain,
    recommendation: showRec ? item.recommendation : undefined, confidence: showRec ? item.confidence : undefined,
    suspicious: v.isCmd || v.isArpita ? Boolean(item.suspicious) : undefined,
    inTotals: item.in_totals, stages: item.stages, currentStage: item.currentStage, complete: item.complete,
    myStage: st, locked: Boolean(st && lockedV12176(item, st)), canAnswer: mine && !v.viewAs && !(st && lockedV12176(item, st)), myAnswer: answered ? { answer: answered.answer, note: answered.note, at: answered.at } : null,
    yours: Boolean(item.entered_by && personKey(item.entered_by) === personKey(v.name)), prior
  };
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
// Summary (CMD)
// ============================================================================
function summaryV12176(items) {
  const byBranch = new Map(); const byStage = new Map(); const byPerson = new Map(); const pendingByEntered = new Map();
  const disagree = []; let answered = 0; let pending = 0; let complete = 0;
  const bump = (m, k, f) => { if (!m.has(k)) m.set(k, f()); return m.get(k); };
  for (const it of items) {
    if (it.complete) complete += 1;
    const b = bump(byBranch, it.branch || '(no branch)', () => ({ branch: it.branch || '(no branch)', group: it.branch_group, items: 0, complete: 0, waitingOn: {} }));
    b.items += 1; if (it.complete) b.complete += 1; else b.waitingOn[it.currentStage] = (b.waitingOn[it.currentStage] || 0) + 1;
    for (const s of it.stages) {
      const g = bump(byStage, s, () => ({ stage: s, label: STAGE_LABEL_V12176[s], answered: 0, pending: 0 }));
      const a = it.answers[s];
      if (a) { g.answered += 1; answered += 1; } else if (it.currentStage === s) { g.pending += 1; pending += 1; }
      if (a) {
        const p = bump(byPerson, cleanLow(a.byEmail), () => ({ person: a.by, role: a.role, answered: 0, yes: 0, no: 0, disagree: 0 }));
        p.answered += 1; if (a.answer === 'YES') p.yes += 1; else p.no += 1;
        if (it.recommendation !== 'UNSURE' && a.answer !== it.recommendation) {
          p.disagree += 1;
          disagree.push({ id: it.item_id, source: it.source, branch: it.branch, stage: s, question: it.question_en, recommendation: it.recommendation, answer: a.answer, by: a.by, note: a.note, amountRs: Number(it.amount_rs) || 0, at: a.at });
        }
      }
    }
    if (!it.complete && it.currentStage === 'BRANCH' && it.entered_by) {
      const e = bump(pendingByEntered, `${it.branch}|${personKey(it.entered_by)}`, () => ({ person: it.entered_by, branch: it.branch, pending: 0 }));
      e.pending += 1;
    }
  }
  const srt = (a, k) => a.sort((x, y) => (y[k] || 0) - (x[k] || 0));
  return {
    totals: { items: items.length, complete, answersRecorded: answered, waiting: pending, disagreements: disagree.length },
    byBranch: Array.from(byBranch.values()).map((b) => Object.assign(b, { pending: b.items - b.complete })).sort((a, b) => b.pending - a.pending || a.branch.localeCompare(b.branch)),
    byRole: Array.from(byStage.values()),
    byPerson: srt(Array.from(byPerson.values()), 'answered'),
    pendingByPerson: srt(Array.from(pendingByEntered.values()), 'pending').slice(0, 300),
    disagreements: disagree.sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, 500)
  };
}

// ============================================================================
// Routes
// ============================================================================
function mountV12176Routes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  // soft: the pending badge is polled on every screen — a busy database keeps the last badge (200 ok:false), never a 5xx.
  const guard = (fn, soft) => async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = viewerV12176(req, deps);
    if (!v) return res.status(401).json({ ok: false, code: 'AUTH_REQUIRED_V12176', error: 'Sign in required.' });
    const pool = getPool();
    const fail = (status, error) => (soft ? res.json({ ok: false, degraded: true, pending: null, error }) : res.status(status).json({ ok: false, error }));
    if (!hasPool(pool)) return fail(503, 'Database unavailable.');
    try {
      const sch = await ensureSchemaV12176(pool);
      if (!sch.ok) return fail(503, 'Verify list is starting — try again in a minute.');
      return await fn(req, res, v, pool);
    } catch (e) {
      if (e && e.http) return res.status(e.http).json({ ok: false, code: e.code, error: cleanStr(e.message) });
      console.error('[V12176_ROUTE_ERR]', req.method, req.path, cleanStr(e && e.message).slice(0, 160));
      return fail(500, 'Verify: could not load — try again.');
    }
  };
  const visibleItems = async (pool, v) => {
    if (!v.stages.length) return [];
    return (await loadAllCachedV12176(pool)).filter((it) => visibleToV12176(it, v));
  };

  app.get('/api/v12176/verify/count', guard(async (req, res, v, pool) => {
    const items = await visibleItems(pool, v);
    const pending = items.filter((it) => { const st = myStageV12176(it, v); return st && !it.answers[st]; }).length;
    return res.json({ ok: true, version: VER_V12176, pending, role: roleLabelV12176(v), isCmd: v.isCmd });
  }, true));

  app.get('/api/v12176/verify/list', guard(async (req, res, v, pool) => {
    const view = cleanStr(req.query.view) === 'answered' ? 'answered' : 'pending';
    const q = cleanLow(req.query.q).slice(0, 60);
    const limit = Math.min(200, Math.max(10, parseInt(req.query.limit, 10) || 100));
    const offset = Math.max(0, parseInt(req.query.offset, 10) || 0);
    const items = await visibleItems(pool, v);
    const mineAll = items.map((it) => publicItemV12176(it, v)).filter((p) => p.myStage);
    const pendingAll = mineAll.filter((p) => !p.myAnswer);
    const answeredAll = mineAll.filter((p) => p.myAnswer);
    let list = view === 'answered' ? answeredAll : pendingAll;
    if (q) list = list.filter((p) => [p.id, p.refId, p.dupOf, p.student, p.studentId, p.branch, p.enteredBy, p.kind].some((x) => cleanLow(x).includes(q)));
    list.sort((a, b) => (Number(b.yours) - Number(a.yours)) || a.branch.localeCompare(b.branch) || String(a.date).localeCompare(String(b.date)));
    return res.json({
      ok: true, version: VER_V12176, role: roleLabelV12176(v), name: v.name, viewAs: v.viewAs, isCmd: v.isCmd, stages: v.stages,
      counts: { pending: pendingAll.length, answered: answeredAll.length, matched: list.length },
      view, offset, limit, items: list.slice(offset, offset + limit),
      note: v.stages.length ? '' : 'Nothing to verify for your role.'
    });
  }));

  app.get('/api/v12176/verify/compare', guard(async (req, res, v, pool) => {
    const id = cleanStr(req.query.id).slice(0, 120);
    const items = await loadItemsWithStateV12176(pool, 'WHERE i.item_id = $1', [id]);
    const it = items[0];
    if (!it || !visibleToV12176(it, v)) return res.status(404).json({ ok: false, error: 'Item not found in your list.' });
    return res.json(Object.assign({ ok: true, id }, await compareV12176(pool, it)));
  }));

  app.post('/api/v12176/verify/answer', guard(async (req, res, v, pool) => {
    if (v.viewAs) return res.status(403).json({ ok: false, code: 'VIEW_AS_READ_ONLY_V12176', error: 'View-As is read-only. Sign in as yourself to answer.' });
    const body = req.body || {};
    const id = cleanStr(body.id).slice(0, 120);
    const answer = cleanStr(body.answer).toUpperCase();
    const note = cleanStr(body.note).slice(0, 500);
    if (!['YES', 'NO'].includes(answer)) return res.status(400).json({ ok: false, error: 'Answer must be Yes or No.' });
    const items = await loadItemsWithStateV12176(pool, 'WHERE i.item_id = $1', [id]);
    const it = items[0];
    if (!it || !visibleToV12176(it, v)) return res.status(404).json({ ok: false, error: 'Item not found in your list.' });
    const st = myStageV12176(it, v);
    if (!st) return res.status(409).json({ ok: false, code: 'NOT_YOUR_TURN_V12176', error: 'This item is waiting on someone else right now.' });
    // a branch answer can still be changed until the next stage has answered
    if (lockedV12176(it, st)) return res.status(409).json({ ok: false, code: 'LOCKED_V12176', error: 'The next person has already answered — this answer is locked.' });
    await pool.query(`INSERT INTO samyak_verify_answers_v12176 (item_id, stage, answer, note, answered_by_email, answered_by_name, answered_by_role) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [id, st, answer, note, v.realEmail, v.name, roleLabelV12176(v)]);
    clearAllCacheV12176();
    const after = (await loadItemsWithStateV12176(pool, 'WHERE i.item_id = $1', [id]))[0];
    return res.json({ ok: true, id, stage: st, answer, recordedOnly: true, item: after ? publicItemV12176(after, v) : null });
  }));

  app.get('/api/v12176/verify/summary', guard(async (req, res, v, pool) => {
    if (!v.isCmd) return res.status(403).json({ ok: false, code: 'CMD_ONLY_V12176', error: 'The Verify summary is for CMD only.' });
    const items = await loadAllCachedV12176(pool);
    return res.json(Object.assign({ ok: true, version: VER_V12176, at: new Date().toISOString() }, summaryV12176(items)));
  }));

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
  viewerV12176, withStateV12176, clearAllCacheV12176, visibleToV12176, myStageV12176, publicItemV12176, summaryV12176, brKey, personKey
};
