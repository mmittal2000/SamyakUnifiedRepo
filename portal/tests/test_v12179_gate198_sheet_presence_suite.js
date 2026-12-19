'use strict';
/* Gate 198 — v12.1.79: Sheet presence check (CMD 19-Dec-2026 "Fix the Sheets" → "Yes, read and list" → "Yes, do 79").
 *  The v12.1.77 alarm counted a portal entry as missing whenever the Sheet writer returned no row number. v12.1.79 looks
 *  on the Sheets (Fees NEW / DUE / Exp tabs, Hisab Kitab custodian tabs) with the portal's own Google access, READ-ONLY,
 *  and the alarm stops counting entries it FOUND. Nothing is sent to any Sheet; no money record changes.
 *  A. Header mapping          B. NEW / DUE matching      C. Exp matching (area + city)   D. Hisab matching
 *  E. Read-only towards Sheets, writes only its own table   F. Alarm wiring   G. Route + worker   H. Invariants + docs */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const PORTAL = path.join(__dirname, '..');
const REPO = path.join(PORTAL, '..');
const SERVER = path.join(PORTAL, 'server');
const read = (p) => fs.readFileSync(p, 'utf8');
let pass = 0; let fail = 0; const failures = [];
function check(name, cond, detail) {
  if (cond) { pass++; console.log('  ✅ ' + name); } else { fail++; failures.push(name); console.log('  ❌ ' + name + (detail ? ' — ' + String(detail).slice(0, 200) : '')); }
}

(async () => {
  const SP = require(path.join(SERVER, 'samyak_v12179_sheet_presence.js'));
  const SRC = read(path.join(SERVER, 'samyak_v12179_sheet_presence.js'));
  const NEW_HEADER = ['Timestamp', 'Payment Collected by (Name)', 'Full Name of Student', 'Lead Original Source', 'Status', 'Student Came Through ?', 'Admission Date', 'Branch Name', 'Type Of Admission', 'Alternate Mobile', 'Primary Mobile Number', 'Possible Slots', 'Name of Course', '@', 'Name of Faculty', 'Total Fees, including GST', 'Student Enrolment ID', 'Accounted On', 'Fees Received today ?', 'How was payment done ?', 'Next (2nd) installment date'];
  const row = (ts, name, eid, amt) => { const r = new Array(NEW_HEADER.length).fill(''); r[0] = ts; r[2] = name; r[16] = eid; r[18] = amt; r[15] = '30000'; r[6] = '01-Jan-2026'; return r; };

  console.log('A. Header mapping');
  const m = SP.mapFeeTabHeaderV12179(NEW_HEADER, 'NEW');
  check('A1 NEW tab: Timestamp / Student Enrolment ID / Full Name of Student / Fees Received today ? are picked', m && m.map.timestamp === 0 && m.map.enrolment === 16 && m.map.name === 2 && m.map.amount === 18, JSON.stringify(m && m.map));
  check('A2 amount never picks "Total Fees" or an installment column', m && m.map.amount !== 15 && m.map.amount !== 20);
  check('A3 date never picks "Admission Date" (the Timestamp is the entry date)', m && m.map.timestamp !== 6);
  check('A4 a tab with no date column is not guessed (LAYOUT)', SP.mapFeeTabHeaderV12179(['Name', 'Amount'], 'DUE') === null);
  const dueM = SP.mapFeeTabHeaderV12179(['Timestamp', 'Student Enrolment ID', 'Name of Student', 'Total Fees', 'Due Fees Received', 'Balance'], 'DUE');
  check('A5 DUE-style header: amount = the received column, not Total / Balance', dueM && dueM.map.amount === 4, JSON.stringify(dueM && dueM.map));

  console.log('B. NEW / DUE matching');
  const vals = [NEW_HEADER, row('17-Dec-2026', 'Pooja Leuva', '2612-30001', '3000'), row('18-Dec-2026', 'Ravi Kumar', '', '1000'), row('18-Dec-2026', 'Ravi Kumar', '', '1000'), row('10-Dec-2026', 'Anil Sharma', '2612-30003', '5000')];
  const idx = SP.indexFeeTabV12179(vals, 'NEW');
  check('B1 index reads every dated row', idx.ok && idx.rows.length === 4);
  const f = (id, eid, nm, amt, day) => ({ form_id: id, enrolment_id: eid, student_or_title: nm, amount_rs: amt, day });
  let used = new Set();
  check('B2 same Student ID + amount, date within ±3 days → FOUND', SP.matchFeeFormV12179(f('NEW_-1', '2612-30001', 'X', 3000, '2026-12-19'), idx, used).status === 'FOUND');
  check('B3 same name + amount + date (no Student ID) → FOUND', SP.matchFeeFormV12179(f('NEW_-2', '', 'Ravi  Kumar (2612)', 1000, '2026-12-18'), idx, used).status === 'FOUND');
  check('B4 a second identical portal entry takes the second identical Sheet row, not the same row', SP.matchFeeFormV12179(f('NEW_-3', '', 'Ravi Kumar', 1000, '2026-12-18'), idx, used).sheetRow === 4);
  check('B5 a third identical portal entry is NOT vouched for by an already used row', SP.matchFeeFormV12179(f('NEW_-4', '', 'Ravi Kumar', 1000, '2026-12-18'), idx, used).status !== 'FOUND');
  used = new Set();
  check('B6 student on the tab but amount differs → NEEDS_LOOK (a person decides)', SP.matchFeeFormV12179(f('NEW_-5', '2612-30003', 'Anil Sharma', 4000, '2026-12-10'), idx, used).status === 'NEEDS_LOOK');
  check('B7 student on the tab but 9 days away → NEEDS_LOOK', SP.matchFeeFormV12179(f('NEW_-6', '2612-30003', 'Anil Sharma', 5000, '2026-12-19'), idx, used).status === 'NEEDS_LOOK');
  check('B8 nobody like it → NOT_FOUND', SP.matchFeeFormV12179(f('NEW_-7', '2612-39999', 'Zeta Q', 700, '2026-12-18'), idx, used).status === 'NOT_FOUND');
  check('B9 unreadable tab → LAYOUT, never FOUND', SP.matchFeeFormV12179(f('NEW_-8', '2612-30001', 'Pooja Leuva', 3000, '2026-12-17'), { ok: false, rows: [] }, new Set()).status === 'LAYOUT');
  check('B10 name key: letters only, first 8, ignores "(…)" and "·…"', SP.nameKeyV12179('Pooja  Leuva (2604-21674)') === 'poojaleu' && SP.nameKeyV12179('Ravi · Jaipur') === 'ravi');

  console.log('C. Exp matching (branch = area + city)');
  const exp = SP.indexExpTabV12179([['Timestamp', 'Branch', 'Amount', 'Expense Head', 'Narration', 'Form ID'],
    ['2026-12-12', 'RJ - Jaipur - Vaishali Nagar', '1200', 'Rent', 'paid', ''],
    ['2026-12-12', 'RJ - Ajmer - Vaishali Nagar', '800', 'Tea', '', 'EXP_-555-1'],
    ['2026-12-13', '', '450', 'Misc', '', '']]);
  check('C1 Exp header read via the v12.1.63 map', exp.ok && exp.rows.length === 3);
  let ue = new Set();
  check('C2 portal id written on the row → FOUND', SP.matchExpFormV12179({ form_id: 'EXP_-555-1', amount_rs: 800, day: '2026-12-12', branch: 'x' }, exp, ue).status === 'FOUND');
  ue = new Set();
  check('C3 same amount + date + same centre (Jaipur Vaishali Nagar) → FOUND', SP.matchExpFormV12179({ form_id: 'EXP_-9', amount_rs: 1200, day: '2026-12-13', branch: 'RJ - Jaipur - Vaishali Nagar' }, exp, ue).status === 'FOUND');
  ue = new Set();
  check('C4 Ajmer Vaishali Nagar never matches a Jaipur Vaishali Nagar row (area alone is not a branch) → NEEDS_LOOK', SP.matchExpFormV12179({ form_id: 'EXP_-10', amount_rs: 1200, day: '2026-12-12', branch: 'RJ - Ajmer - Vaishali Nagar' }, exp, ue).status === 'NEEDS_LOOK');
  check('C5 amount + date with no branch on the row → NEEDS_LOOK, not FOUND', SP.matchExpFormV12179({ form_id: 'EXP_-11', amount_rs: 450, day: '2026-12-13', branch: 'RJ - Jaipur - Raja Park' }, exp, new Set()).status === 'NEEDS_LOOK');
  check('C6 nothing near → NOT_FOUND', SP.matchExpFormV12179({ form_id: 'EXP_-12', amount_rs: 999, day: '2026-12-13', branch: 'RJ - Jaipur - Raja Park' }, exp, new Set()).status === 'NOT_FOUND');

  console.log('D. Hisab matching');
  const tab = { ok: true, tab: 'Shankar', rows: [
    { sheetRow: 10, ymd: '2026-12-18', recd: 4000, spent: 0, portalRef: 'PSET-100743-731' },
    { sheetRow: 11, ymd: '2026-12-18', recd: 0, spent: 300, portalRef: '' }] };
  let uh = new Set();
  check('D1 portal ref on the row → FOUND', SP.matchHisabEntryV12179({ hk_ref: 'PSET-100743-731', direction: 'CREDIT', amount_rs: 4000, day: '2026-12-18' }, tab, uh).status === 'FOUND');
  check('D2 same row cannot vouch twice', SP.matchHisabEntryV12179({ hk_ref: 'PSET-100743-731', direction: 'CREDIT', amount_rs: 4000, day: '2026-12-18' }, tab, uh).status === 'NOT_FOUND');
  uh = new Set();
  check('D3 debit matched on the paid side by amount + date (±2)', SP.matchHisabEntryV12179({ hk_ref: 'HK-1', direction: 'DEBIT', amount_rs: 300, day: '2026-12-19' }, tab, uh).status === 'FOUND');
  check('D4 a credit never matches a paid-out amount', SP.matchHisabEntryV12179({ hk_ref: 'HK-2', direction: 'CREDIT', amount_rs: 300, day: '2026-12-18' }, tab, new Set()).status === 'NOT_FOUND');
  check('D5 no custodian tab → LAYOUT', SP.matchHisabEntryV12179({ hk_ref: 'HK-3', direction: 'DEBIT', amount_rs: 1, day: '2026-12-18' }, { ok: false, error: 'NO_TAB', rows: [] }, new Set()).status === 'LAYOUT');

  console.log('E. Read-only towards Sheets; writes only its own table');
  const code = SRC.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  check('E1 no Sheets write call (append / update / batchUpdate / clear)', !/:append|values:batchUpdate|:batchUpdate|:clear|valueInputOption/i.test(code));
  check('E2 every fetch in the module is a GET', !/method:\s*'(POST|PUT|PATCH|DELETE)'/i.test(code) && (code.match(/method:\s*'GET'/g) || []).length >= 2);
  check('E3 no GAS bridge call (GAS @352 stays frozen)', !/script\.google\.com|gas_fn_name\s*=|callGas|GAS_SYNC_BRIDGE/i.test(code));
  const writes = code.replace(/DO UPDATE SET/g, '').match(/\b(INSERT\s+INTO|UPDATE|DELETE\s+FROM)\s+([A-Za-z0-9_${}.]+)/gi) || [];
  check('E4 the only SQL writes go to samyak_sheet_presence_v12179', writes.length >= 1 && writes.every((w) => /TABLE_V12179_SP|samyak_sheet_presence_v12179/i.test(w)), writes.join(' | '));
  check('E5 no money table touched (fee_receipts / admissions / custodian ledger / forms writes)', !/(INSERT INTO|UPDATE|DELETE FROM)\s+(fee_receipts|admissions|custodian_ledger_v12163|samyak_submitted_forms_v751|financial_ledger_immutable|samyak_sheets_sync_outbox_v800)\b/i.test(code));
  check('E6 portal-side reads use the same 30-day / 2-hour window and filters as the v12.1.77 alarm', /INTERVAL '30 days'/.test(SP.FORMS_ROWS_SQL_V12179) && /INTERVAL '2 hours'/.test(SP.FORMS_ROWS_SQL_V12179) && /- 30/.test(SP.HISAB_ROWS_SQL_V12179));
  check('E7 schema: one row per entry, status limited to FOUND / NEEDS_LOOK / NOT_FOUND / LAYOUT', /item_key TEXT PRIMARY KEY/.test(SP.SCHEMA_SQL_V12179) && /CHECK \(status IN \('FOUND', 'NEEDS_LOOK', 'NOT_FOUND', 'LAYOUT'\)\)/.test(SP.SCHEMA_SQL_V12179));
  // dry run with a fake pool: no write when dryRun
  const q = [];
  const fakePool = { query: async (sql) => { q.push(sql); if (/v12179-presence-forms/.test(sql)) return { rows: [{ form_id: 'NEW_-1', form_type: 'NEW_ADMISSION', enrolment_id: '2612-30001', student_or_title: 'Pooja Leuva', amount_rs: 3000, day: '2026-12-18' }] }; return { rows: [] }; } };
  const fakeFetch = async (url) => {
    const u = decodeURIComponent(url);
    if (/'NEW'!1:1/.test(u)) return { ok: true, json: async () => ({ values: [NEW_HEADER] }) };
    if (/batchGet/.test(u)) { const cols = [...u.matchAll(/'NEW'!([A-Z]+):\1/g)].map((x) => x[1]); const ci = (L) => L.split('').reduce((a, ch) => a * 26 + ch.charCodeAt(0) - 64, 0) - 1; return { ok: true, json: async () => ({ valueRanges: cols.map((L) => ({ values: [vals.map((r) => r[ci(L)] || '')] })) }) }; }
    return { ok: false, status: 404, json: async () => ({}) };
  };
  const dry = await SP.runPresenceCheckV12179(fakePool, { token: 't', fetchImpl: fakeFetch, dryRun: true });
  check('E8 dry run: FOUND counted, nothing written', dry.summary.byStatus.FOUND && dry.summary.byStatus.FOUND.n === 1 && !q.some((s) => /\bINSERT\s+INTO|\bCREATE\s+TABLE/i.test(s)));
  const q2 = []; const fakePool2 = { query: async (sql, v) => { q2.push(sql); if (/to_regclass/.test(sql)) return { rows: [{ ok: true }] }; return fakePool.query(sql, v); } };
  SP._state.last = null;
  await SP.runPresenceCheckV12179(fakePool2, { token: 't', fetchImpl: fakeFetch });
  check('E9 real run writes its result rows to its own table only', q2.some((s) => /INSERT INTO samyak_sheet_presence_v12179/.test(s)) && !q2.some((s) => /INSERT INTO (?!samyak_sheet_presence_v12179)/.test(s)));

  console.log('F. Alarm wiring (v12.1.77 watch)');
  const W = require(path.join(SERVER, 'samyak_v12177_sheet_truth_watch.js'));
  const WSRC = read(path.join(SERVER, 'samyak_v12177_sheet_truth_watch.js'));
  const sample = "SELECT 1 FROM t s WHERE a = 1\n   GROUP BY 1, 2";
  const out = W.withBeforeGroupByV12179(sample, SP.notFoundOnSheetSqlV12179('s.form_id'));
  check('F1 the FOUND filter goes before GROUP BY', /AND NOT EXISTS \(SELECT 1 FROM samyak_sheet_presence_v12179 pz WHERE pz\.item_key = s\.form_id AND pz\.status = 'FOUND'\)\s+GROUP BY/.test(out), out);
  check('F2 forms keyed by form id, Hisab by LEDGER-<ledger_id> (same keys the check writes)', /notFoundOnSheetSqlV12179\('s\.form_id'\)/.test(WSRC) && /'LEDGER-' \|\| l\.ledger_id/.test(WSRC) && /item_key: `LEDGER-\$\{h\.ledger_id\}`/.test(SRC));
  check('F3 only when the check is on AND its table exists (else the v12.1.77 numbers, unchanged)', /modeV12179\(\) === 'on' && await sp\.tableExistsV12179\(pool\)/.test(WSRC));
  check('F4 only FOUND is excluded — NEEDS_LOOK / NOT_FOUND / LAYOUT still count as missing', (SP.notFoundOnSheetSqlV12179('x').match(/status = '([A-Z_]+)'/g) || []).join() === "status = 'FOUND'");
  check('F5 the alarm itself still never writes', !/(INSERT INTO|UPDATE |DELETE FROM)\s+(samyak_sheet_presence_v12179|fee_receipts|admissions)/i.test(WSRC.replace(/\/\*[\s\S]*?\*\//g, '')));

  console.log('G. Route + worker');
  const routes = {};
  SP.mountSheetPresenceRoutesV12179({ get: (p, h) => { routes[p] = h; } }, { getPool: () => fakePool2 });
  const call = async (req) => { let code2 = 200; let body = null; const res = { set() {}, status(c) { code2 = c; return this; }, json(b) { body = b; return this; } }; await routes['/api/v12179/sheet-presence'](req, res); return { code: code2, body }; };
  const anon = await call({ query: {} });
  check('G1 GET /api/v12179/sheet-presence: signed-out → 403', anon.code === 403);
  const staff = await call({ query: {}, samyakVerifiedEmail: 'someone@samyak.example' });
  check('G2 any non-CMD staff → 403 (CMD only)', staff.code === 403);
  check('G3 the route reads; only ?run=1 starts a (read-only) check', /req\.query\.run === '1'/.test(SRC));
  check('G4 worker: active revision leader only, off switch honoured, not in tests', /isLeader/.test(SRC) && /DISABLE_BG_WORKERS === '1'/.test(SRC) && /modeV12179\(\) === 'off'/.test(SRC));
  check('G5 switch: SAMYAK_SHEET_PRESENCE_V12179 off|on, default on', SP.modeV12179({}) === 'on' && SP.modeV12179({ SAMYAK_SHEET_PRESENCE_V12179: 'off' }) === 'off');
  const IDX = read(path.join(SERVER, 'index.js'));
  check('G6 index.js mounts the route and starts the worker with the active-revision lease', /mountSheetPresenceRoutesV12179\(app/.test(IDX) && /startSheetPresenceWorkerV12179\(\{[\s\S]{0,200}isActiveRevisionWorkerLeaderV12136/.test(IDX));

  console.log('I. Certificate import duplicate guards (v12.1.77 importer, tightened in v12.1.79)');
  const CI = require(path.join(PORTAL, 'server', 'samyak_v12177_cert_sheet_import.js'));
  const crow = (eid, ts, course, extra) => { const c = new Array(31).fill(''); c[1] = ts; c[3] = eid; c[4] = course; c[5] = 'Student ' + eid; c[17] = 'RJ - Jaipur - Hathoj'; Object.assign(c, extra || {}); return c; };
  const d = (s) => CI.parseSheetTimestampMsV12177(s);
  check('I1 every portal write-through row is skipped (PORTAL_V855 staff form, PORTAL_V1218 sync)',
    CI.mapSheetRowV12177(crow('2612-50001', '2026-12-16', 'Regular', { 30: 'Submitted (PORTAL_V855)' }), 900).skip === 'PORTAL_WRITE_THROUGH_ROW' &&
    CI.mapSheetRowV12177(crow('2612-50001', '2026-12-16', 'Regular', { 30: 'Submitted (PORTAL_V1218)' }), 901).skip === 'PORTAL_WRITE_THROUGH_ROW' &&
    Boolean(CI.mapSheetRowV12177(crow('2612-50001', '16-Dec-2026', 'Regular', { 30: 'Submitted (STUDENT_DIRECT)' }), 902).cert));
  check('I2 both Sheet date formats read as the same day', d('2026-12-16') === d('16-Dec-2026') && d('2026-12-16') > 0);
  check('I3 course key ignores case, spaces and punctuation', CI.courseKeyV12179('CAP ( Certified Accounts Professional )') === CI.courseKeyV12179('cap (certified accounts professional)'));
  const day = (s) => d(s);
  const certPg = [
    { cert_uid: 'X1', sheet_key: 'SMYK', row_number: 0, eid: '2612-50010', course: 'basic & adv excel', queue_stage: 'ISSUED', ts: '', submit_ms: day('17-Dec-2026') + 3600000 },
    { cert_uid: 'X2', sheet_key: 'SMYK', row_number: 0, eid: '2612-50011', course: 'tally prime + gst (tally authorized bengaluru cert)', queue_stage: 'ISSUED', ts: '', submit_ms: day('18-Dec-2026') },
    { cert_uid: 'X3', sheet_key: 'OLD', row_number: 3204, eid: '2612-50012', course: 'banking', queue_stage: 'ISSUED', ts: '', submit_ms: Date.UTC(2026, 0, 1) },
    { cert_uid: 'X4', sheet_key: 'OLD', row_number: 77, eid: '2612-50013', course: 'python', queue_stage: 'ISSUED', ts: '', submit_ms: Date.UTC(2025, 5, 1) }
  ];
  const cq = [];
  const cPool = { query: async (text) => { cq.push(String(text)); if (!/^\s*(\/\*[^*]*\*\/\s*)?SELECT/i.test(text)) throw new Error('write attempted'); return { rows: certPg }; } };
  const cRows = [
    { rowNumber: 981, cells: crow('2612-50010', '17-Dec-2026', 'Basic & Adv Excel', { 30: 'Submitted (STUDENT_DIRECT)' }) },  // same course issued in the portal the same day → skip
    { rowNumber: 985, cells: crow('2612-50011', '17-Dec-2026', 'Tally with GST', { 30: 'Submitted (STUDENT_DIRECT)' }) },     // other wording, same student, issued next day → look
    { rowNumber: 1004, cells: crow('2612-50012', '18-Dec-2026', 'Banking Diploma', { 30: 'Submitted (STUDENT_DIRECT)' }) },   // 'Banking' already issued → look
    { rowNumber: 1013, cells: crow('2612-50014', '2026-12-18', 'Regular', { 30: 'Submitted (PORTAL_V855)' }) },              // portal's own row → skip
    { rowNumber: 1018, cells: crow('2612-50013', '18-Dec-2026', 'Advanced Excel', { 30: 'Submitted (STUDENT_DIRECT)' }) },     // old Python cert only → new
    { rowNumber: 1022, cells: crow('2612-50015', '18-Dec-2026', 'Computer Basics', { 30: 'Submitted (STUDENT_DIRECT)' }) }     // nothing in PG → new
  ];
  const cp = await CI.planCertSheetImportV12177(cPool, cRows);
  check('I4 only genuinely new applications are planned; portal rows / same course skipped; look-alikes listed, never inserted',
    cp.toInsert.map((c) => c.rowNumber).join(',') === '1018,1022' && cp.skipped.PORTAL_WRITE_THROUGH_ROW === 1 && cp.skipped.SAME_COURSE_RECENT_IN_PG === 1 &&
    (cp.lookRows || []).join(',') === '985,1004' && cp.skipped.SAME_STUDENT_RECENT_IN_PG === 1 && cp.skipped.SIMILAR_COURSE_ISSUED_IN_PG === 1, JSON.stringify({ i: cp.toInsert.map((c) => c.rowNumber), s: cp.skipped, l: cp.lookRows }));
  check('I5 the plan is still one read-only SELECT', cq.length === 1 && /FROM mumbai_certificates_v34/.test(cq[0]) && /submit_ms/.test(cq[0]));
  const cr = await CI.runCertSheetImportV12177(cPool, { sheetRows: cRows, env: { SAMYAK_CERT_SHEET_IMPORT_V12177: 'dryrun' } });
  check('I6 run summary lists look rows by Sheet row number only (no names / e-mails)', cr.wouldImport === 2 && cr.lookRowNumbers.join(',') === '985,1004' && !/Student 2612|@/.test(JSON.stringify(cr)));
  console.log('H. Invariants + docs');
  let gasDiff = '';
  try { gasDiff = execFileSync('git', ['-C', REPO, 'diff', '--name-only', 'origin/main', '--', 'gas'], { encoding: 'utf8' }).trim(); } catch (e) { gasDiff = 'git-error'; }
  check('H1 gas/ unchanged vs origin/main (GAS @352 frozen)', gasDiff === '', gasDiff);
  const RCPT = read(path.join(SERVER, 'samyak_v12132_admin_peaceful_receipt_engine.js'));
  check('H2 digital fee receipt pause untouched (disabledByCmd)', /disabledByCmd:\s*true/.test(RCPT));
  const BIBLE = read(path.join(REPO, 'docs', 'SAMYAK_PORTAL_BIBLE.md'));
  const REG = read(path.join(REPO, 'docs', 'VALIDATIONS_AND_RULES_REGISTRY.md'));
  check('H3 Bible documents v12.1.79 (route, table, switch)', /v12\.1\.79/.test(BIBLE) && /\/api\/v12179\/sheet-presence/.test(BIBLE) && /samyak_sheet_presence_v12179/.test(BIBLE) && /SAMYAK_SHEET_PRESENCE_V12179/.test(BIBLE));
  check('H4 Registry documents the v12.1.79 rules', /v12\.1\.79/.test(REG) && /samyak_sheet_presence_v12179/.test(REG) && /NEEDS_LOOK/.test(REG));

  console.log(`\nGate 198 (v12.1.79 Sheet presence): ${pass}/${pass + fail} passed`);
  if (fail) { console.log('FAILED: ' + failures.join(' | ')); process.exit(1); }
  process.exit(0);
})().catch((e) => { console.error('Gate 198 crashed:', e && e.stack); process.exit(1); });
