/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.83d — 👑 CMD Decisions tab in the Tasks hub (Gate 206)
 * ----------------------------------------------------------------------------
 * CMD 19-Dec-2026: "Always in my tasks - separate tab. Always details and link to exact point of issue."
 *  • Everything waiting on CMD's decision, grouped into plain-English groups, each item with live ticket / wish
 *    details, the student it names (read-only fee ledger) and links to the EXISTING screens where the issue is.
 *  • CMD only: verified cookie identity (req.samyakVerifiedEmail via the post-auth lock), exact CMD match, no
 *    View-As, zero CMD fallback. Everyone else gets 403 and never sees the tab.
 *  • Deciding ONLY records the decision (status, decided_by, decided_at, note) in samyak_cmd_decisions_v12183.
 *    It never touches fee, receipt, cash, admission, ledger or custodian tables — approved items are applied later
 *    by the portal team through reviewed dry-run scripts, with a report back to CMD.
 *  • Seed list (refs / group / subtype / ₹ / next step; no personal names) is inserted ON CONFLICT DO NOTHING only
 *    when SAMYAK_CMD_DECISIONS_SEED_V12183 is '1' (default off). Kill switch: SAMYAK_V12183_CMD_DECISIONS=0.
 *  Env names only (values never logged): SAMYAK_CMD_DECISIONS_SEED_V12183, SAMYAK_V12183_CMD_DECISIONS.
 * ============================================================================ */
'use strict';

const VER_V12183 = 'v12.1.83d-CMD-DECISIONS';
const TABLE_V12183 = 'samyak_cmd_decisions_v12183';
const STATUSES_V12183 = ['PENDING', 'APPROVED', 'ON_HOLD', 'REJECTED', 'DONE'];
const DECISIONS_V12183 = ['APPROVED', 'ON_HOLD', 'REJECTED'];
const STUDENT_ID_RE_V12183 = /\b26\d\d-\d{5}\b/g;

/** Plain group names + what approving does + ₹ effect (static text from CMD's 19-Dec brief). */
const GROUPS_V12183 = Object.freeze([
  { groupNo: 1, name: 'Missing cash handovers — put back', approveDoes: 'Puts the missing handover back: cash moves from the branch to the custodian.', rupeeEffect: 'Total cash and revenue stay the same. Approve only with Zahid / Shankar proof.' },
  { groupNo: 2, name: 'Duplicate / wrong cash entries — remove the extra copy', approveDoes: 'Removes the extra copy of the cash entry.', rupeeEffect: 'Branch cash goes down by the duplicate amount. Only proven duplicates.' },
  { groupNo: 3, name: 'Cash in hand ≠ cash counted', approveDoes: 'Sets the branch cash to the amount Accounts counted.', rupeeEffect: 'Branch cash changes to the counted amount — item by item, after the Accounts count.' },
  { groupNo: 4, name: 'Student fee / paid / due corrections', approveDoes: 'Corrects the student\'s fee, paid or due amount.', rupeeEffect: 'Can lower or raise paid / revenue — one by one, with receipt proof.' },
  { groupNo: 5, name: 'Cancel admission & duplicate student IDs', approveDoes: 'Cancels through the normal cancel flow (or keeps the live ID and cancels the duplicate).', rupeeEffect: 'Dues drop; revenue unchanged unless a refund is approved.' },
  { groupNo: 6, name: 'Wrong course', approveDoes: 'Fixes the course through the correction form.', rupeeEffect: 'Fee / paid re-checked after the course change.' },
  { groupNo: 7, name: 'Other decisions', approveDoes: 'Records your go-ahead.', rupeeEffect: 'No money change by itself.' }
]);

// [ref, groupNo, subtype, amountRs, nextStep] — CMD-approved decision list, 19-Dec-2026 (no personal names).
const SEED_V12183 = Object.freeze([
  ['TKT-2026-1193', 5, 'cancel admission', '1000 paid / 10063 due', 'Cancel 2610-21277 via proper cancel flow; refund decision per policy'],
  ['TKT-2026-1194', 5, 'cancel admission', '1000 paid / 3000 due', 'Cancel via proper flow (or pause till Feb if student may return)'],
  ['TKT-2026-1224', 5, 'cancel admission', '2600 paid / 10400 due', 'Cancel via proper flow after branch confirms'],
  ['TKT-2026-1226', 5, 'cancel admission', '1000 paid / 12000 due', 'Cancel via proper flow'],
  ['TKT-2026-1227', 5, 'cancel admission', '1000 paid / 12000 due', 'Cancel via proper flow'],
  ['TKT-2026-1234', 5, 'cancel admission', '2000 paid / 2000 due', 'Cancel via proper flow'],
  ['TKT-2026-1048', 3, 'cash-in-hand correction', '1067', 'Accounts: check Pune Lohegaon branch cash ledger and reimburse/record Rs 1,067 expense'],
  ['TKT-2026-1075', 3, 'cash-in-hand correction', '4000', 'Accounts: check Raja Park custodian/branch cash after handover; confirm the Rs 4,000 position'],
  ['TKT-2026-1152', 3, 'cash-in-hand correction', '18000', 'Accounts: reconcile Gopalpura branch cash to Rs 18,000 physical'],
  ['TKT-2026-1156', 3, 'cash-in-hand correction', '16890', 'Accounts: check Pratap Nagar settlement view vs expense form source; may also be a display mismatch'],
  ['TKT-2026-1215', 3, 'cash-in-hand correction', '1450', 'Accounts: reconcile Sirsi Road branch cash'],
  ['TKT-2026-1167', 4, 'mark paid', '1000', ''],
  ['TKT-2026-1228', 4, 'mark paid', '4000', 'Accounts: ask for old receipt/proof, then post receipt; do not just zero the due'],
  ['TKT-2026-1232', 4, 'mark paid', '4000', 'Accounts: proof of payment, post receipt, then release hold'],
  ['TKT-2026-1233', 4, 'mark paid', '4000', 'Accounts: proof of payment, post receipt'],
  ['TKT-2026-1079', 4, 'amount change', '35000 total / 18750 paid', 'Get Student ID, then correction form via Accounts'],
  ['TKT-2026-1089', 4, 'amount change', '5000', 'Accounts: check receipt amount on 2612-22496 (was Rs 3,000 paid?) and correct'],
  ['TKT-2026-1129', 4, 'amount change', '6000', 'Get Student ID'],
  ['TKT-2026-1139', 4, 'paid amount', '500', 'Confirm with reporter and close'],
  ['TKT-2026-1143', 4, 'paid amount', '15000', 'Accounts: check the receipt; reporter says 5,000 + 5,000 paid'],
  ['TKT-2026-1225', 4, 'paid amount', '15000', 'Accounts: confirm student and check receipt amount'],
  ['TKT-2026-1211', 1, 'cash entry missing', '9900 (if same as Disrepency R23)', 'Accounts: locate the handover in custodian ledger / Hisab; re-enter if missing'],
  ['TKT-2026-1110', 5, 'duplicate IDs', '2000', 'No change: tell branch the live ID is 2612-24912 (receipt is on it). Do not swap'],
  ['TKT-2026-1160', 5, 'duplicate IDs', '3000', 'Cancel 2612-24986 (no receipt); keep 2612-26657; tell branch the ID'],
  ['TKT-2026-1120', 2, 'cash duplicate entry', '', 'Accounts/Verify: void the duplicate 17-Dec entry'],
  ['TKT-2026-1161', 2, 'cash duplicate entry', '', 'Accounts/Verify: void the duplicate'],
  ['TKT-2026-1149', 4, 'due mismatch', '8000', 'Get Student ID; Accounts compare ledger vs feedback form'],
  ['TKT-2026-1166', 4, 'due mismatch', '2000', ''],
  ['TKT-2026-1073', 2, 'cash entry wrong/duplicate', '11000', 'Accounts/Shankar via Verify: decide which Rs 11,000 entry is real; void the wrong copy; record the Rs 300 expe'],
  ['TKT-2026-1074', 4, 'due amount mismatch', '2000', 'Accounts: compare receipts with branch record; correct via correction form if a receipt is wrong'],
  ['TKT-2026-1097', 4, 'duplicate IDs + paid mismatch', '2000', 'Tell branch new ID is 2612-24940; Accounts check the 2 receipts on 2612-24940 for a double count of Rs 2,000'],
  ['TKT-2026-1127', 6, 'wrong course', '', 'Accounts: course change to MS Office via correction; check fee/paid after change'],
  ['TKT-2026-1128', 5, 'duplicate IDs + date fix', '6000', 'Accounts: check if the two Rs 6,000 receipts are one payment; cancel one ID; set admission date 05-10-2026'],
  ['TKT-2026-1138', 4, 'dues check', '6000', 'Confirm with reporter and close'],
  ['TKT-2026-1165', 4, 'missing receipt', '2000', 'Accounts: post the 15-Dec Rs 2,000 due receipt to fee_receipts (one of the two forms; the other is the Sheet c'],
  ['TKT-2026-1168', 6, 'wrong course + mark paid', '6000', 'Course change via correction, then re-check due'],
  ['TKT-2026-1214', 6, 'wrong course (certificate)', '', 'Certificates desk: verify admission form, correct course to DCS and re-issue if wrong'],
  ['WISH-476449', 5, 'delete/cancel student (REJECTED_POLICY)', '', 'If left/duplicate: cancel via proper flow'],
  ['TKT-2026-1241', 1, 'cash entry missing', '9900', 'Accounts: locate entry with proof; then CMD yes'],
  ['TKT-2026-1242', 1, 'cash entry missing', '78800', 'Accounts: locate entry with proof; then CMD yes'],
  ['TKT-2026-1243', 1, 'Accounts decision', '6035', 'Accounts: locate entry with proof; then CMD yes'],
  ['TKT-2026-1249', 1, 'cash entry missing', '', 'Accounts: locate entry with proof; then CMD yes'],
]);

const APPLY_NOTE_V12183 = 'Approve = go-ahead to apply with proof. Money changes only after the team applies it; you\'ll get a report.';
const APPLY_NOTE_HI_V12183 = 'Approve ka matlab: team proof ke saath apply karegi — paisa tabhi badlega, aapko report milegi.';

function cleanStr(v) { return v == null ? '' : String(v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function hasPool(pool) { return Boolean(pool && typeof pool.query === 'function'); }
function seedEnabledV12183(env = process.env) { return cleanStr(env.SAMYAK_CMD_DECISIONS_SEED_V12183) === '1'; }
function itemIdForRefV12183(ref) { return `CD183-${cleanStr(ref).toUpperCase()}`; }

// ---------------------------------------------------------------------------- identity (CMD only)
/** The CMD address: CMD_EMAIL when set, else the branch master's built-in CMD identity (never a header). */
function cmdEmailV12183(env = process.env) {
  const fromEnv = cleanLow(env.CMD_EMAIL);
  if (fromEnv.includes('@')) return fromEnv;
  try { return cleanLow(require('./samyak_v12163_branch_master').cmdEmailV12163()); } catch (_e) { return ''; }
}
/** Real CMD only: verified cookie email equals the CMD address, and no View-As / actor identity for someone else. */
function isCmdDecisionsViewerV12183(req) {
  const real = cleanLow(req && req.samyakVerifiedEmail);
  if (!real || !real.includes('@')) return false;
  const asEmail = cleanLow(req.headers && req.headers['x-samyak-user']);
  if (asEmail && asEmail !== real) return false;
  const actor = cleanLow(req.samyakActorEmail);
  if (actor && actor !== real) return false;
  const cmd = cmdEmailV12183();
  return Boolean(cmd) && real === cmd;
}

// ---------------------------------------------------------------------------- table + optional seed
const ENSURED_V12183 = new WeakSet();
async function ensureCmdDecisionsTableV12183(pool, env = process.env) {
  if (!hasPool(pool)) return { ok: false, error: 'Database unavailable.' };
  if (ENSURED_V12183.has(pool)) return { ok: true, cached: true };
  await pool.query(`CREATE TABLE IF NOT EXISTS ${TABLE_V12183} (
      item_id TEXT PRIMARY KEY,
      ref TEXT NOT NULL,
      group_no INTEGER NOT NULL DEFAULT 7,
      subtype TEXT NOT NULL DEFAULT '',
      amount_rs TEXT NOT NULL DEFAULT '',
      next_step TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','APPROVED','ON_HOLD','REJECTED','DONE')),
      decided_by TEXT,
      decided_at TIMESTAMPTZ,
      decision_note TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`);
  let seeded = 0;
  if (seedEnabledV12183(env)) seeded = await seedCmdDecisionsV12183(pool);
  ENSURED_V12183.add(pool);
  return { ok: true, seeded };
}

/** Inserts the seed list; existing rows (and any decision already recorded) are never overwritten. */
async function seedCmdDecisionsV12183(pool) {
  const vals = []; const params = [];
  SEED_V12183.forEach(([ref, groupNo, subtype, amountRs, nextStep], i) => {
    const b = i * 6;
    vals.push(`($${b + 1}, $${b + 2}, $${b + 3}, $${b + 4}, $${b + 5}, $${b + 6}, 'PENDING')`);
    params.push(itemIdForRefV12183(ref), ref, Number(groupNo) || 7, subtype, amountRs, nextStep);
  });
  if (!vals.length) return 0;
  const r = await pool.query(`INSERT INTO samyak_cmd_decisions_v12183 (item_id, ref, group_no, subtype, amount_rs, next_step, status) VALUES ${vals.join(', ')} ON CONFLICT (item_id) DO NOTHING`, params);
  return Number((r && r.rowCount) || 0);
}

// ---------------------------------------------------------------------------- links (existing screens only)
function studentIdsInTextV12183(...parts) {
  const out = [];
  for (const p of parts) for (const m of cleanStr(p).match(STUDENT_ID_RE_V12183) || []) if (!out.includes(m)) out.push(m);
  return out;
}

/** "https://portal…/#/students/submitted_forms" or "/#/students/directory" → { module: 'STUDENTS', sub: 'SUBMITTED_FORMS' }. */
function portalPageFromUrlV12183(url) {
  const u = cleanStr(url);
  if (!u) return null;
  const host = (u.match(/^https?:\/\/([^/#?]+)/i) || [])[1];
  if (host && !/^portal\.samyakinfotech\.com$/i.test(host)) return null;
  const m = u.match(/#\/([a-z0-9_]{2,40})\/([a-z0-9_]{2,60})\/?$/i) || u.match(/#\/([a-z0-9_]{2,40})\/?$/i);
  if (!m) return null;
  const module = m[1].toUpperCase();
  const sub = m[2] && m[2].toLowerCase() !== 'default' ? m[2].toUpperCase() : '';
  return { module, sub, hash: `#/${m[1].toLowerCase()}/${(m[2] || 'default').toLowerCase()}` };
}

function buildLinksV12183(ref, src, studentIds) {
  const links = [];
  const r = cleanStr(ref).toUpperCase();
  if (/^TKT-/.test(r)) links.push({ kind: 'TICKET', id: r, label: `🎫 Open ticket ${r}` });
  if (/^WISH-/.test(r)) links.push({ kind: 'WISH', id: r, module: 'ADMIN', sub: 'WISHES_QUEUE', label: `💡 Open Portal Issues (${r})` });
  for (const sid of studentIds || []) links.push({ kind: 'STUDENT', id: sid, label: `👤 Student 360 · ${sid}` });
  const page = portalPageFromUrlV12183(src && src.pageUrl);
  if (page) links.push({ kind: 'PAGE', module: page.module, sub: page.sub, id: (studentIds || [])[0] || '', hash: page.hash, label: '📍 Screen where it was raised' });
  return links;
}

// ---------------------------------------------------------------------------- read model
function normDecisionRowV12183(x) {
  return {
    itemId: cleanStr(x.item_id), ref: cleanStr(x.ref), groupNo: Number(x.group_no) || 7, subtype: cleanStr(x.subtype),
    amountRs: cleanStr(x.amount_rs), nextStep: cleanStr(x.next_step), status: STATUSES_V12183.includes(cleanStr(x.status)) ? cleanStr(x.status) : 'PENDING',
    decidedBy: cleanLow(x.decided_by), decidedAt: x.decided_at || null, decisionNote: cleanStr(x.decision_note), createdAt: x.created_at || null
  };
}

async function loadSourcesV12183(pool, refs) {
  const tickets = new Map(); const wishes = new Map();
  const tk = refs.filter((r) => /^TKT-/i.test(r)); const wi = refs.filter((r) => /^WISH-/i.test(r));
  if (tk.length) {
    const r = await pool.query(`SELECT ticket_id, title, description, branch, reporter_name, created_at, status, page_url, category FROM samyak_v1219_tickets WHERE ticket_id = ANY($1::text[])`, [tk]).catch(() => ({ rows: [] }));
    for (const x of r.rows || []) tickets.set(cleanStr(x.ticket_id).toUpperCase(), { title: cleanStr(x.title), description: cleanStr(x.description).slice(0, 1200), branch: cleanStr(x.branch), reporterName: cleanStr(x.reporter_name), createdAt: x.created_at || null, status: cleanStr(x.status), pageUrl: cleanStr(x.page_url), category: cleanStr(x.category) });
  }
  if (wi.length) {
    const r = await pool.query(`SELECT wish_id, submitted_by, module, request_text, created_at, cmd_decision, jump_tab FROM samyak_portal_wish_queue_v710 WHERE wish_id = ANY($1::text[])`, [wi]).catch(() => ({ rows: [] }));
    for (const x of r.rows || []) wishes.set(cleanStr(x.wish_id).toUpperCase(), { title: cleanStr(x.request_text).slice(0, 120), description: cleanStr(x.request_text).slice(0, 1200), branch: '', reporterName: cleanStr(x.submitted_by), createdAt: x.created_at || null, status: cleanStr(x.cmd_decision) || 'OPEN', pageUrl: '', module: cleanStr(x.module) });
  }
  return { tickets, wishes };
}

/** Read-only student lookup: canonical fee ledger view first, admissions as fallback. */
async function loadStudentsV12183(pool, ids) {
  const out = new Map();
  if (!ids.length) return out;
  let r = await pool.query(`SELECT enrollment_id, student_name, course_name, COALESCE(NULLIF(branch_name, ''), branch_code) AS branch, status, canonical_total_fee AS total_fee, canonical_fees_paid AS paid, canonical_balance_due AS due FROM v_canonical_student_fee_ledger WHERE enrollment_id = ANY($1::text[])`, [ids]).catch(() => null);
  if (!r) r = await pool.query(`SELECT enrollment_id, student_name, course_name, branch_code AS branch, status, net_payable_fee AS total_fee, total_paid AS paid, balance_due AS due FROM admissions WHERE enrollment_id = ANY($1::text[])`, [ids]).catch(() => ({ rows: [] }));
  for (const x of (r && r.rows) || []) {
    out.set(cleanStr(x.enrollment_id), { studentId: cleanStr(x.enrollment_id), name: cleanStr(x.student_name), course: cleanStr(x.course_name), branch: cleanStr(x.branch), status: cleanStr(x.status), totalRs: Number(x.total_fee || 0), paidRs: Number(x.paid || 0), dueRs: Number(x.due || 0) });
  }
  return out;
}

function groupItemsV12183(items) {
  return GROUPS_V12183.map((g) => {
    const list = items.filter((x) => x.groupNo === g.groupNo);
    const waiting = list.filter((x) => x.status === 'PENDING' || x.status === 'ON_HOLD').length;
    return Object.assign({}, g, { count: list.length, waiting, items: list });
  }).filter((g) => g.count > 0);
}

async function loadCmdDecisionsV12183(pool, env = process.env) {
  let tableOk = true; let tableError = '';
  try { await ensureCmdDecisionsTableV12183(pool, env); } catch (e) { tableOk = false; tableError = cleanStr(e && e.message).slice(0, 160); }
  const r = await pool.query(`SELECT item_id, ref, group_no, subtype, amount_rs, next_step, status, decided_by, decided_at, decision_note, created_at FROM ${TABLE_V12183} ORDER BY group_no, ref`).catch(() => ({ rows: [] }));
  const rows = (r.rows || []).map(normDecisionRowV12183);
  const src = await loadSourcesV12183(pool, rows.map((x) => x.ref.toUpperCase()));
  const sidsByItem = new Map(); const allSids = [];
  for (const it of rows) {
    const s = src.tickets.get(it.ref.toUpperCase()) || src.wishes.get(it.ref.toUpperCase()) || null;
    const sids = studentIdsInTextV12183(s && s.title, s && s.description, it.nextStep);
    sidsByItem.set(it.itemId, sids); sids.forEach((x) => { if (!allSids.includes(x)) allSids.push(x); });
  }
  const students = await loadStudentsV12183(pool, allSids.slice(0, 300));
  const items = rows.map((it) => {
    const s = src.tickets.get(it.ref.toUpperCase()) || src.wishes.get(it.ref.toUpperCase()) || null;
    const sids = sidsByItem.get(it.itemId) || [];
    return Object.assign(it, {
      source: s ? { kind: /^WISH-/i.test(it.ref) ? 'WISH' : 'TICKET', title: s.title, description: s.description, branch: s.branch, reporterName: s.reporterName, createdAt: s.createdAt, status: s.status, pageUrl: s.pageUrl } : null,
      students: sids.map((id) => students.get(id) || { studentId: id, name: '', notFound: true }),
      links: buildLinksV12183(it.ref, s, sids)
    });
  });
  const counts = STATUSES_V12183.reduce((o, k) => { o[k] = items.filter((x) => x.status === k).length; return o; }, {});
  return { ok: true, version: VER_V12183, tableOk, tableError: tableOk ? undefined : tableError, seedEnabled: seedEnabledV12183(env), applyNote: APPLY_NOTE_V12183, applyNoteHi: APPLY_NOTE_HI_V12183, total: items.length, waiting: counts.PENDING + counts.ON_HOLD, counts, groups: groupItemsV12183(items) };
}

async function pendingCountV12183(pool) {
  if (!hasPool(pool)) return 0;
  const r = await pool.query(`SELECT COUNT(*)::int AS n FROM ${TABLE_V12183} WHERE status IN ('PENDING','ON_HOLD')`).catch(() => null);
  return Number((r && r.rows && r.rows[0] && r.rows[0].n) || 0);
}

// ---------------------------------------------------------------------------- decide (records only)
function validateDecideBodyV12183(body) {
  const b = body || {};
  const decision = cleanStr(b.decision).toUpperCase();
  if (!DECISIONS_V12183.includes(decision)) return { error: 'decision must be APPROVED, ON_HOLD or REJECTED.' };
  const note = cleanStr(b.note).slice(0, 500);
  const ids = Array.isArray(b.itemIds) ? Array.from(new Set(b.itemIds.map(cleanStr).filter((x) => /^[A-Za-z0-9_-]{3,80}$/.test(x)))).slice(0, 100) : [];
  const groupNo = Number(b.groupNo);
  if (ids.length) return { decision, note, itemIds: ids };
  if (Number.isInteger(groupNo) && groupNo >= 1 && groupNo <= 7) return { decision, note, groupNo };
  return { error: 'Choose the items (itemIds) or a group (groupNo 1–7).' };
}

/** Writes ONLY to samyak_cmd_decisions_v12183. Group decisions touch items still waiting (PENDING / ON_HOLD); DONE is never changed. */
async function decideCmdDecisionsV12183(pool, email, body, env = process.env) {
  const v = validateDecideBodyV12183(body);
  if (v.error) return { status: 400, body: { ok: false, code: 'CMD_DECISIONS_BAD_INPUT_V12183', error: v.error } };
  await ensureCmdDecisionsTableV12183(pool, env);
  const by = cleanLow(email);
  const r = v.itemIds
    ? await pool.query(`UPDATE samyak_cmd_decisions_v12183 SET status = $1, decided_by = $2, decided_at = NOW(), decision_note = $3, updated_at = NOW() WHERE item_id = ANY($4::text[]) AND status <> 'DONE' RETURNING item_id, status`, [v.decision, by, v.note, v.itemIds])
    : await pool.query(`UPDATE samyak_cmd_decisions_v12183 SET status = $1, decided_by = $2, decided_at = NOW(), decision_note = $3, updated_at = NOW() WHERE group_no = $4 AND status IN ('PENDING','ON_HOLD') RETURNING item_id, status`, [v.decision, by, v.note, v.groupNo]);
  const updated = (r.rows || []).map((x) => cleanStr(x.item_id));
  return { status: 200, body: { ok: true, version: VER_V12183, decision: v.decision, updated, count: updated.length, note: APPLY_NOTE_V12183 } };
}

// ---------------------------------------------------------------------------- Tasks hub summary: the tab
const HUB_SUMMARY_PATH_V12183 = '/api/v12144b/tasks-hub/summary';
/**
 * Runs just before the v12.1.44b summary route (that engine is not edited): for the real CMD only, the summary answer
 * gets 'CMD_DECISIONS' as its first tab plus the waiting count. Everyone else's answer is passed through untouched, so
 * the client (which never decides visibility) cannot render the tab for them.
 */
function createHubSummaryTabMiddlewareV12183(deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  return async function hubSummaryTabV12183(req, res, next) {
    try {
      if (process.env.SAMYAK_V12183_CMD_DECISIONS === '0' || req.method !== 'GET' || String(req.path || '').replace(/\/+$/, '') !== HUB_SUMMARY_PATH_V12183 || !isCmdDecisionsViewerV12183(req)) return next();
      const n = await pendingCountV12183(getPool());
      const json = res.json.bind(res);
      res.json = (body) => {
        if (body && body.ok && Array.isArray(body.tabs)) {
          body.tabs = ['CMD_DECISIONS'].concat(body.tabs.filter((t) => t !== 'CMD_DECISIONS'));
          body.counts = Object.assign({}, body.counts, { CMD_DECISIONS: n });
          body.badge = Number(body.badge || 0) + n;
        }
        return json(body);
      };
    } catch (_e) { /* tab simply not offered */ }
    return next();
  };
}

// ---------------------------------------------------------------------------- routes
function mountCmdDecisionsRoutesV12183(app, deps = {}) {
  if (process.env.SAMYAK_V12183_CMD_DECISIONS === '0') return;
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const guard = (handler) => async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!isCmdDecisionsViewerV12183(req)) return res.status(403).json({ ok: false, code: 'CMD_ONLY_V12183', error: 'CMD only.' });
    const pool = getPool();
    if (!hasPool(pool)) return res.status(503).json({ ok: false, code: 'CMD_DECISIONS_DB_V12183', error: 'Database unavailable.' });
    try { return await handler(req, res, pool); } catch (e) {
      return res.status(500).json({ ok: false, code: 'CMD_DECISIONS_FAILED_V12183', error: `CMD Decisions: ${cleanStr(e && e.message).slice(0, 160)}` });
    }
  };
  app.get('/api/v12183/cmd-decisions', guard(async (req, res, pool) => res.json(await loadCmdDecisionsV12183(pool))));
  app.post('/api/v12183/cmd-decisions/decide', guard(async (req, res, pool) => {
    const out = await decideCmdDecisionsV12183(pool, req.samyakVerifiedEmail, req.body || {});
    return res.status(out.status).json(out.body);
  }));
}

module.exports = {
  VER_V12183,
  TABLE_V12183,
  STATUSES_V12183,
  DECISIONS_V12183,
  GROUPS_V12183,
  SEED_V12183,
  APPLY_NOTE_V12183,
  seedEnabledV12183,
  itemIdForRefV12183,
  cmdEmailV12183,
  isCmdDecisionsViewerV12183,
  ensureCmdDecisionsTableV12183,
  seedCmdDecisionsV12183,
  studentIdsInTextV12183,
  portalPageFromUrlV12183,
  buildLinksV12183,
  groupItemsV12183,
  loadCmdDecisionsV12183,
  pendingCountV12183,
  validateDecideBodyV12183,
  decideCmdDecisionsV12183,
  mountCmdDecisionsRoutesV12183,
  createHubSummaryTabMiddlewareV12183,
  _ENSURED_V12183: ENSURED_V12183
};
