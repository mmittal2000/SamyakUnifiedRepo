'use strict';
/* Gate 196 — v12.1.76: "✅ Verify" rebuilt to the CMD rules of 18-Dec-2026.
 *  A. Evidence rules (fixtures): what counts as a PROVEN duplicate, what proves two entries different, what is left
 *     as a REAL conflict, Partner / JV precedence, sheet lumps, keeper choice, summary + groups + tabs, plain cards.
 *  B. Money writes: prepared, OFF by default; CMD-only + confirm phrase + backup table + audit row; dry run = ROLLBACK.
 *  C. Partner / JV entries off every Head Office approval queue (read filter, kill switch, wiring).
 *  D. Routes: only Shankar + CMD; badge without a DB read for everyone else; answers only recorded; approve-all;
 *     settle 423 while the switch is off; View-As read-only; 401 signed out; duplicate-admission check for staff.
 *  E. Invariants: no hard deletes, no CMD address / secrets, receipt pause + GAS untouched, assets / bundle /
 *     migrations wired, dry-run script read-only and prints no personal data. */
const fs = require('fs');
const path = require('path');
const http = require('http');
const { execFileSync } = require('child_process');

const PORTAL = path.join(__dirname, '..');
const REPO = path.join(PORTAL, '..');
const SERVER = path.join(PORTAL, 'server');
const V260 = path.join(PORTAL, 'public', 'portal-cdn', 'v260');
const read = (p) => fs.readFileSync(p, 'utf8');
let pass = 0; let fail = 0; const failures = [];
function check(name, cond, detail) {
  if (cond) { pass++; console.log('  ✅ ' + name); } else { fail++; failures.push(name); console.log('  ❌ ' + name + (detail ? ' — ' + String(detail).slice(0, 500) : '')); }
}

delete process.env.SAMYAK_V12176_SETTLE_WRITES;
delete process.env.SAMYAK_V12176_PARTNER_OFF_HO_QUEUES;
const EV = require(path.join(SERVER, 'samyak_v12176_verify_evidence_engine.js'));
const E = require(path.join(SERVER, 'samyak_v12176_verify_engine.js'));
const PS = require(path.join(SERVER, 'samyak_v12176_partner_scope.js'));
const engSrc = read(path.join(SERVER, 'samyak_v12176_verify_engine.js'));
const evSrc = read(path.join(SERVER, 'samyak_v12176_verify_evidence_engine.js'));
const psSrc = read(path.join(SERVER, 'samyak_v12176_partner_scope.js'));
const cliSrc = read(path.join(V260, 'samyak-v12176-verify.js'));
const idxSrc = read(path.join(SERVER, 'index.js'));
const mig1 = read(path.join(PORTAL, 'migrations', 'v12176', '001_verify_tab.sql'));
const mig2 = read(path.join(PORTAL, 'migrations', 'v12176', '002_settle_backup.sql'));
const drySrc = read(path.join(PORTAL, 'scripts', 'v12176_verify_dry_run.js'));

// Branch names the canonical branch master (snapshot) classifies — never a guess.
const BM = require(path.join(SERVER, 'samyak_v12163_branch_master.js')).LIVE_V12163;
const BO = BM.boNames[0];
const ARP = (BM.canonicalRows.find((r) => r.ownershipType === 'JV_ARPITA') || {}).canonical;
const MAM = (BM.canonicalRows.find((r) => r.ownershipType === 'JV_MAMTA') || {}).canonical;
const FRA = (BM.canonicalRows.find((r) => r.ownershipType === 'FRANCHISE' && r.status === 'ACTIVE') || {}).canonical;

const T0 = Date.parse('2026-12-10T05:00:00Z');
const MIN = 60000;
function form(id, o) {
  return Object.assign({ form_id: id, form_type: 'DUE_RECEIPT', enrolment_id: '2612-100', student_or_title: 'Asha', branch: BO, amount_rs: 5000, mode: 'UPI', submitted_by: 'Rita', submitted_date: '2026-12-10', settlement_status: 'SYNCED_VERIFIED_LEDGER', proof_url: '', remarks: '', payload_json: {}, created_at: new Date(T0).toISOString(), idempotency_key: '' }, o || {});
}
function item(id, ref, dup, o) {
  return Object.assign({ item_id: id, batch: 't', source: 'SUSPENSE', kind: 'Same entry twice? (DUE)', branch: BO, branch_group: 'Company-owned', stages: ['ACCOUNTS'], entered_by: 'Rita', student_id: '2612-100', student_name: 'Asha', amount_rs: 5000, entry_date: '2026-12-10', ref_type: 'FORM', ref_id: ref, dup_of: dup, question_en: 'Same entry twice?', question_hi: '', explain: 'x', recommendation: 'YES', confidence: 'Likely', suspicious: false, in_totals: false, snapshot_json: {} }, o || {});
}
function ctxOf(forms, extra) {
  const c = { forms: new Map(forms.map((f) => [f.form_id, f])), students: new Map(), shotsByForm: new Map(), receiptsByForm: new Map(), liveFormsByEid: new Map() };
  return Object.assign(c, extra || {});
}
const classify = (it, forms, extra) => EV.classifyItemV12176(it, ctxOf(forms, extra));
const HELD = 'VOID_DUPLICATE';

(async () => {
  console.log('[A] Evidence rules');
  check('A0 fixture branches resolved from the canonical branch master (Mamta = Franchise, CMD 18-Dec)', BO && ARP && MAM && FRA && PS.branchOwnershipV12176(BO) === 'BRAND_OWNED' && PS.branchOwnershipV12176(ARP) === 'ARPITA_JV' && PS.branchOwnershipV12176(MAM) === 'FRANCHISE' && PS.branchOwnershipV12176(FRA) === 'FRANCHISE', JSON.stringify({ BO, ARP, MAM, FRA }));
  {
    const shots = new Map([['P-1', new Set(['h1'])], ['P-2', new Set(['h1'])]]);
    const r = classify(item('I1', 'P-2', 'P-1'), [form('P-1', { created_at: new Date(T0).toISOString() }), form('P-2', { settlement_status: HELD, created_at: new Date(T0 + 3 * 3600000).toISOString(), submitted_by: 'Other' })], { shotsByForm: shots });
    check('A1 same screenshot + same student/amount → PROVEN_DUPLICATE; copy already held, keeper live → nothing to change (settled)', r.category === 'PROVEN_DUPLICATE' && r.proof.includes('SAME_SCREENSHOT') && r.changes.length === 0 && r.settled, JSON.stringify(r));
  }
  {
    const r = classify(item('I2', 'A', 'B'), [form('A', { payload_json: { utrNo: 'UTR 4455 6677 88' } }), form('B', { payload_json: { utrNo: 'utr445566778 8' }, submitted_date: '2026-12-12', submitted_by: 'Other' })]);
    check('A2 same UTR (spaces / case ignored), dates ≤ 3 days apart → PROVEN; both live → VOID_COPY of one, ₹ impact negative', r.category === 'PROVEN_DUPLICATE' && r.proof.includes('SAME_UTR') && r.changes.length === 1 && r.changes[0].action === 'VOID_COPY' && r.impactRs === -5000, JSON.stringify(r));
  }
  {
    const same = classify(item('I3', 'A', 'B'), [form('A', { payload_json: { receiptNo: 'RB-1234' }, submitted_by: 'X' }), form('B', { payload_json: { receiptNo: 'RB-1234' }, submitted_by: 'Y' })]);
    const other = classify(item('I3b', 'A', 'B'), [form('A', { payload_json: { receiptNo: 'RB-1234' }, submitted_by: 'X' }), form('B', { payload_json: { receiptNo: 'RB-1234' }, submitted_date: '2026-12-11', submitted_by: 'Y' })]);
    const year = classify(item('I3c', 'A', 'B'), [form('A', { payload_json: { receiptNo: '2026' }, submitted_by: 'X' }), form('B', { payload_json: { receiptNo: '2026' }, submitted_by: 'Y' })]);
    check('A3 same real receipt number on the same date → PROVEN; next day → not proof; a year ("2026") is never a receipt number', same.category === 'PROVEN_DUPLICATE' && same.proof.includes('SAME_RECEIPT_NO') && !other.proof.includes('SAME_RECEIPT_NO') && year.category === 'REAL_CONFLICT', JSON.stringify([same.proof, other.proof, year.category]));
  }
  {
    const exp = (id, o) => form(id, Object.assign({ form_type: 'EXPENSE', enrolment_id: '', student_or_title: 'Electricity', remarks: 'HK-261202-0042 paid' }, o));
    const r = classify(item('I4', 'A', 'B', { kind: 'Same entry twice? (Expense (Hisab))' }), [exp('A', { submitted_date: '2026-12-02', submitted_by: 'X' }), exp('B', { submitted_date: '2026-12-08', submitted_by: 'Y' })]);
    const r2 = classify(item('I4b', 'A', 'B', { kind: 'Same entry twice? (Expense (Hisab))' }), [exp('A', { submitted_date: '2026-12-05', submitted_by: 'X' }), exp('B', { submitted_date: '2026-12-08', submitted_by: 'Y' })]);
    check('A4 same Hisab number whose own date matches one entry → PROVEN (Hisab tab); same number, neither date matches → not proof', r.category === 'PROVEN_DUPLICATE' && r.proof.includes('SAME_HISAB_REF') && r.tab === 'HISAB' && !r2.proof.includes('SAME_HISAB_REF'), JSON.stringify([r.proof, r.tab, r2.proof]));
  }
  {
    const nw = (id, o) => form(id, Object.assign({ form_type: 'NEW_ADMISSION', payload_json: { mobile: '98290 12345', course: 'Tally Prime' } }, o));
    const portal = classify(item('I5', 'NEW_-1-1', 'NEW_-2-2', { kind: 'Same entry twice? (NEW)' }), [nw('NEW_-1-1', { submitted_by: 'X' }), nw('NEW_-2-2', { submitted_by: 'Y', created_at: new Date(T0 + 20 * MIN).toISOString() })]);
    const sheet = classify(item('I5b', 'NEW-11', 'NEW-12', { kind: 'Same entry twice? (NEW)' }), [nw('NEW-11', { submitted_by: 'X' }), nw('NEW-12', { submitted_by: 'Y', created_at: new Date(T0 + 1 * MIN).toISOString() })]);
    check('A5 same mobile + course within 30 min → PROVEN for portal entries; never for two Sheet imports (their time is the import run)', portal.proof.includes('SAME_MOBILE_COURSE_MINUTES') && portal.category === 'PROVEN_DUPLICATE' && !sheet.proof.includes('SAME_MOBILE_COURSE_MINUTES'), JSON.stringify([portal.proof, sheet.proof]));
  }
  {
    const p = classify(item('I6', 'DUE_-1-1', 'DUE_-2-2'), [form('DUE_-1-1'), form('DUE_-2-2', { created_at: new Date(T0 + 4 * MIN).toISOString() })]);
    const late = classify(item('I6b', 'DUE_-1-1', 'DUE_-2-2'), [form('DUE_-1-1'), form('DUE_-2-2', { created_at: new Date(T0 + 40 * MIN).toISOString() })]);
    check('A6 same person sent both within 10 min (portal) → PROVEN; 40 min apart → not proof', p.proof.includes('SAME_SUBMITTER_MINUTES') && p.category === 'PROVEN_DUPLICATE' && !late.proof.includes('SAME_SUBMITTER_MINUTES'), JSON.stringify([p.proof, late.proof]));
  }
  {
    const r = classify(item('I7', 'SH1046-DUE-21', 'DUE-21'), [form('SH1046-DUE-21', { submitted_by: 'X' }), form('DUE-21', { submitted_by: 'Y', created_at: new Date(T0 + 86400000 * 2).toISOString() })]);
    check('A7 the same Sheet row imported twice (SH1046-DUE-21 / DUE-21) → PROVEN', r.category === 'PROVEN_DUPLICATE' && r.proof.includes('SAME_SHEET_ROW'), JSON.stringify(r.proof));
  }
  {
    const echo = classify(item('I8', 'DUE-901', 'DUE_-5-5'), [form('DUE-901', { created_at: new Date(T0 + 5 * 3600000).toISOString() }), form('DUE_-5-5')]);
    const before = classify(item('I8b', 'DUE-901', 'DUE_-5-5'), [form('DUE-901', { created_at: new Date(T0 - 5 * 3600000).toISOString() }), form('DUE_-5-5')]);
    const otherPerson = classify(item('I8c', 'DUE-901', 'DUE_-5-5'), [form('DUE-901', { submitted_by: 'Someone', created_at: new Date(T0 + 5 * 3600000).toISOString() }), form('DUE_-5-5')]);
    check('A8 Sheet copy of a portal entry (same person, same day, arrived after) → PROVEN, portal entry kept; arrived before or another person → not proof', echo.category === 'PROVEN_DUPLICATE' && echo.proof.includes('SHEET_ECHO_OF_PORTAL_ENTRY') && echo.changes[0] && echo.changes[0].id === 'DUE-901' && echo.changes[0].keepId === 'DUE_-5-5' && !before.proof.includes('SHEET_ECHO_OF_PORTAL_ENTRY') && !otherPerson.proof.includes('SHEET_ECHO_OF_PORTAL_ENTRY'), JSON.stringify([echo.proof, echo.changes, before.proof, otherPerson.proof]));
  }
  {
    const r = classify(item('I9', 'DUE-31', 'DUE-32'), [form('DUE-31', { submitted_by: 'X' }), form('DUE-32', { submitted_by: 'Y' })]);
    check('A9 same student + amount + date alone is NOT proof (monthly instalments) → REAL_CONFLICT', r.category === 'REAL_CONFLICT' && r.proof.length === 0 && !r.changes.length, JSON.stringify(r));
  }
  {
    const shots = new Map([['ADM-2612-100-1', new Set(['h9'])], ['NEW_-7-7', new Set(['h9'])]]);
    const r = classify(item('I10', 'ADM-2612-100-1', 'NEW_-7-7'), [form('ADM-2612-100-1', { form_type: 'NEW_ADMISSION' }), form('NEW_-7-7', { form_type: 'NEW_ADMISSION' })], { shotsByForm: shots });
    check('A10 an admissions-sheet lump (ADM-) is never cancelled on evidence (CMD 17-Dec rule) → REAL_CONFLICT, group SHEET_LUMP, recommend Yes', r.category === 'REAL_CONFLICT' && r.group === 'SHEET_LUMP' && r.card.recommend === 'YES' && !r.changes.length, JSON.stringify(r));
  }
  {
    const shots = new Map([['A', new Set(['h1'])], ['B', new Set(['h1'])]]);
    const r = classify(item('I11', 'A', 'B'), [form('A', { payload_json: { utrNo: '111122223333' }, submitted_by: 'X' }), form('B', { payload_json: { utrNo: '999988887777' }, submitted_by: 'Y' })], { shotsByForm: shots });
    check('A11 a "proof" contradicted by two different UTRs → REAL_CONFLICT (never auto-cancelled)', r.category === 'REAL_CONFLICT' && r.distinct.includes('DIFF_UTR'), JSON.stringify(r));
  }
  {
    const r = classify(item('I12', 'A', 'B', { amount_rs: 4000 }), [form('A', { amount_rs: 4000, settlement_status: HELD }), form('B')]);
    check('A12 different amount → RELEASE: the held entry shows live again (RESTORE_HELD ₹4,000)', r.category === 'RELEASE' && r.changes.length === 1 && r.changes[0].action === 'RESTORE_HELD' && r.changes[0].amountRs === 4000 && r.impactRs === 4000, JSON.stringify(r));
  }
  {
    const shots = new Map([['A', new Set(['h1'])], ['B', new Set(['h1'])]]);
    const r = classify(item('I13', 'A', 'B'), [form('A', { submitted_date: '2026-11-01', submitted_by: 'X' }), form('B', { submitted_by: 'Y' })], { shotsByForm: shots });
    check('A13 the same screenshot on payments 20+ days apart → REAL_CONFLICT (a reused screenshot is not proof of one payment)', r.category === 'REAL_CONFLICT' && r.distinct.includes('FAR_APART'), JSON.stringify(r));
  }
  {
    const a = classify(item('I14', 'A', 'B', { branch: FRA, branch_group: 'Franchise' }), [form('A', { branch: FRA, settlement_status: HELD, submitted_by: 'X' }), form('B', { branch: FRA, submitted_by: 'Y' })]);
    const m = classify(item('I14b', 'A', 'B', { branch: MAM, branch_group: '' }), [form('A', { branch: MAM, submitted_by: 'X' }), form('B', { branch: MAM, submitted_by: 'Y' })]);
    check('A14 Franchise / Mamta JV entries without proof → PARTNER_JV (held one shown live), never a Head Office question', a.category === 'PARTNER_JV' && a.partner && a.changes[0] && a.changes[0].action === 'RESTORE_HELD' && m.category === 'PARTNER_JV', JSON.stringify([a, m.category]));
  }
  {
    const shots = new Map([['A', new Set(['h1'])], ['B', new Set(['h1'])]]);
    const r = classify(item('I15', 'A', 'B', { source: 'ARPITA_JV', branch: ARP, branch_group: 'Arpita JV' }), [form('A', { branch: ARP }), form('B', { branch: ARP, submitted_by: 'Z' })], { shotsByForm: shots });
    check('A15 a proven duplicate in an Arpita JV branch is still PROVEN (proof first: royalty is on real money only)', r.category === 'PROVEN_DUPLICATE' && r.ownership === 'ARPITA_JV', JSON.stringify(r));
  }
  {
    const stu = (id, o) => Object.assign({ enrollment_id: id, student_name: 'Asha Verma', mobile_raw: '+91 98290 12345', course_name: 'Tally', branch_code: BO, status: 'ACTIVE', total_paid: 3000, created_at: new Date(T0).toISOString(), created_by: 'Rita' }, o || {});
    const students = new Map([['2612-200', stu('2612-200', { status: 'CANCELLED', created_at: new Date(T0 + 3 * 3600000).toISOString(), created_by: 'Other' })], ['2612-100', stu('2612-100')]]);
    const it = item('I16', '2612-200', '2612-100', { source: 'DOUBLE_REGISTRATION', ref_type: 'STUDENT' });
    const done = EV.classifyItemV12176(it, ctxOf([], { students }));
    const moved = EV.classifyItemV12176(it, ctxOf([], { students, liveFormsByEid: new Map([['2612200', { n: 1, rs: 7000 }]]) }));
    check('A16 student registered twice (same mobile, name, course, branch, same day): extra ID cancelled with nothing on it → PROVEN, settled', done.category === 'PROVEN_DUPLICATE' && done.proof.includes('SAME_PERSON_SAME_DAY') && done.settled && !done.changes.length, JSON.stringify(done));
    check('A17 … with a live payment still on the extra ID → MOVE_PAYMENTS_TO_KEEPER ₹7,000 (prepared, not run)', moved.changes.some((c) => c.action === 'MOVE_PAYMENTS_TO_KEEPER' && c.amountRs === 7000 && c.keepId === '2612-100'), JSON.stringify(moved.changes));
  }
  {
    const a = EV.formFactsV12176(form('EXP-77', { form_type: 'EXPENSE' }), ctxOf([]));
    const b = EV.formFactsV12176(form('PSET-1-1', { form_type: 'EXPENSE', created_at: new Date(T0 + 3600000).toISOString() }), ctxOf([]));
    const lump = EV.formFactsV12176(form('ADM-1-1'), ctxOf([]));
    const nat = EV.formFactsV12176(form('NEW_-1-1', { created_at: new Date(T0 + 86400000).toISOString() }), ctxOf([]));
    check('A18 keeper choice: the portal entry stays over a Sheet import; never a lump over a portal entry', EV.keeperOfV12176(a, b) === b && EV.keeperOfV12176(lump, nat) === nat);
  }
  check('A19 normalisers: UTR placeholders / short / no-digit refused; mobile needs 10 digits starting 6-9; a year is no receipt', EV.normUtrV12176('CASH') === '' && EV.normUtrV12176('12345') === '' && EV.normUtrV12176('ABCDEFGH') === '' && EV.normUtrV12176('000000000') === '' && EV.normUtrV12176('ref 4123 5567') === 'REF41235567' && EV.mobile10V12176('+91-98290-12345') === '9829012345' && EV.mobile10V12176('0141 2345678') === '' && EV.normReceiptV12176('2026') === '');
  {
    const shots = new Map([['P-1', new Set(['h1'])], ['P-2', new Set(['h1'])]]);
    const forms = [form('P-1'), form('P-2', { submitted_by: 'Z' }), form('Q-1', { amount_rs: 1000, settlement_status: HELD }), form('Q-2'), form('R-1', { submitted_by: 'X' }), form('R-2', { submitted_by: 'Y' }), form('S-1', { branch: FRA, settlement_status: HELD, submitted_by: 'X' }), form('S-2', { branch: FRA, submitted_by: 'Y' })];
    const its = [item('C1', 'P-2', 'P-1'), item('C1dup', 'P-1', 'P-2'), item('C2', 'Q-1', 'Q-2', { amount_rs: 1000 }), item('C3', 'R-1', 'R-2', { amount_rs: 5000 }), item('C4', 'S-1', 'S-2', { branch: FRA })];
    const cl = EV.classifyAllV12176(its, ctxOf(forms, { shotsByForm: shots }));
    const sum = EV.summarizeV12176(cl);
    const by = Object.fromEntries(sum.categories.map((c) => [c.key, c]));
    check('A20 summary: 4 categories in order with count + ₹ + one line + approve label; REAL_CONFLICT carries tabs and groups', sum.categories.map((c) => c.key).join() === 'PROVEN_DUPLICATE,PARTNER_JV,RELEASE,REAL_CONFLICT' && by.PROVEN_DUPLICATE.count === 2 && by.RELEASE.count === 1 && by.RELEASE.amountRs === 1000 && by.REAL_CONFLICT.count === 1 && by.REAL_CONFLICT.tabs.DUE && by.REAL_CONFLICT.groups.ONE_BY_ONE && by.PARTNER_JV.count === 1 && sum.categories.every((c) => c.title && c.line && c.approve) && sum.forAPerson === 1, JSON.stringify(sum));
    const plan = EV.settlePlanV12176(cl);
    check('A21 settle plan de-duplicates (the same pair listed twice voids one form once) and never revives a voided copy', plan.byAction.VOID_COPY && plan.byAction.VOID_COPY.count === 1 && plan.changes.filter((c) => c.id === 'P-2' || c.id === 'P-1').length === 1 && plan.byAction.RESTORE_HELD.count === 2, JSON.stringify(plan.byAction));
    const cards = cl.map((c) => c.card);
    const text = JSON.stringify(cards.map((c) => [c.issue, c.why, c.impact, c.recommendation]));
    check('A22 cards are plain English: issue · why · ₹ impact · recommendation · Yes/No — no codes, IDs or rule names', cards.every((c) => c.issue && c.why && c.impact && c.recommendation && ['YES', 'NO', ''].includes(c.recommend)) && !/[A-Z]{3,}_[A-Z]{2,}|P-\d|Q-\d|V12176|item_id/.test(text) && /₹/.test(text), text.slice(0, 400));
  }

  console.log('[B] Money writes: prepared, OFF by default');
  {
    let connected = 0;
    const pool = { connect: async () => { connected++; return { query: async () => ({ rows: [] }), release() {} }; }, query: async () => ({ rows: [] }) };
    const cmd = { isCmd: true, realEmail: 'cmd.t@example.com' };
    check('B1 switch is OFF by default (SAMYAK_V12176_SETTLE_WRITES unset)', EV.settleSwitchOnV12176() === false);
    const off = await EV.applySettlementV12176(pool, { changes: [{ action: 'VOID_COPY', table: 'samyak_submitted_forms_v751', id: 'X' }] }, { viewer: cmd, confirm: EV.SETTLE_CONFIRM_V12176, dryRun: false });
    check('B2 OFF → refused before touching the database (no connection taken)', !off.ok && off.code === 'SETTLE_SWITCH_OFF_V12176' && connected === 0, JSON.stringify(off));
    process.env.SAMYAK_V12176_SETTLE_WRITES = '1';
    const notCmd = await EV.applySettlementV12176(pool, { changes: [] }, { viewer: { isCmd: false, realEmail: 's@example.com' }, confirm: EV.SETTLE_CONFIRM_V12176 });
    const viewAs = await EV.applySettlementV12176(pool, { changes: [] }, { viewer: { isCmd: true, viewAs: true }, confirm: EV.SETTLE_CONFIRM_V12176 });
    const phrase = await EV.applySettlementV12176(pool, { changes: [] }, { viewer: cmd, confirm: 'yes' });
    check('B3 switch ON but not the CMD himself (or View-As) → refused; wrong confirm phrase → refused; still no connection', notCmd.code === 'CMD_ONLY_V12176' && viewAs.code === 'CMD_ONLY_V12176' && phrase.code === 'CONFIRM_PHRASE_V12176' && connected === 0);
    const log = [];
    const mk = (tables) => ({ connect: async () => ({ query: async (sql, p) => { log.push(String(sql)); if (/to_regclass/.test(sql)) return { rows: [{ b: tables, a: tables }] }; if (/SELECT \* FROM samyak_submitted_forms_v751/.test(sql)) return { rows: [{ form_id: p[0], settlement_status: p[0] === 'H' ? 'VOID_DUPLICATE' : 'SYNCED_VERIFIED_LEDGER', settled: false, payload_json: p[0] === 'H' ? { statusBeforeV12173: 'UNSETTLED_CASH_IN_HAND' } : {} }] }; return { rows: [] }; }, release() {} }) });
    const noBackup = await EV.applySettlementV12176(mk(false), { changes: [{ action: 'VOID_COPY', table: 'samyak_submitted_forms_v751', id: 'L' }] }, { viewer: cmd, confirm: EV.SETTLE_CONFIRM_V12176 });
    check('B4 backup table (migration 002) missing → refused, rolled back, no UPDATE', noBackup.code === 'BACKUP_TABLE_MISSING_V12176' && log.includes('ROLLBACK') && !log.some((s) => /^UPDATE/.test(s)), JSON.stringify(noBackup));
    log.length = 0;
    const dry = await EV.applySettlementV12176(mk(true), { changes: [{ action: 'VOID_COPY', table: 'samyak_submitted_forms_v751', id: 'L', category: 'PROVEN_DUPLICATE' }, { action: 'RESTORE_HELD', table: 'samyak_submitted_forms_v751', id: 'H', category: 'RELEASE' }, { action: 'MOVE_PAYMENTS_TO_KEEPER', table: 'admissions', id: 'S' }] }, { viewer: cmd, confirm: EV.SETTLE_CONFIRM_V12176 });
    const iB = log.findIndex((s) => /INSERT INTO samyak_verify_settle_backup_v12176/.test(s));
    const iA = log.findIndex((s) => /INSERT INTO samyak_data_fix_audit_v12173/.test(s));
    const iU = log.findIndex((s) => /^UPDATE samyak_submitted_forms_v751/.test(s));
    check('B5 all locks open, default = dry run: BEGIN … override … backup row → audit row → UPDATE … ROLLBACK (nothing kept)', dry.ok && dry.dryRun && log[0] === 'BEGIN' && log.some((s) => /SET LOCAL samyak\.integrity_override = 'on'/.test(s)) && iB >= 0 && iA > iB && iU > iA && log[log.length - 1] === 'ROLLBACK' && !log.includes('COMMIT'), JSON.stringify(log.slice(0, 12)));
    const res = (id) => (dry.results || []).find((x) => x.id === id) || {};
    check('B6 held entry goes back to its status before the hold; a live copy becomes VOID_DUPLICATE; other tables need their own step', res('H').to === 'UNSETTLED_CASH_IN_HAND' && res('L').to === 'VOID_DUPLICATE' && res('S').result === 'SKIPPED_NEEDS_OWN_STEP', JSON.stringify(dry.results));
    delete process.env.SAMYAK_V12176_SETTLE_WRITES;
    const fnBody = evSrc.slice(evSrc.indexOf('async function applySettlementV12176'), evSrc.indexOf('module.exports'));
    const outside = (evSrc.replace(fnBody, '') + engSrc).match(/\b(UPDATE\s+[a-z_0-9]+\s+SET|DELETE\s+FROM|INSERT\s+INTO\s+(?!samyak_verify_answers_v12176))/gi) || [];
    check('B7 the only money UPDATE lives inside applySettlementV12176; elsewhere the Verify code only INSERTs answers', outside.length === 0 && /UPDATE samyak_submitted_forms_v751/.test(fnBody), JSON.stringify(outside));
    const code = (x) => x.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    check('B8 nothing in the code turns the switch on (no assignment of SAMYAK_V12176_SETTLE_WRITES); only an exact "1" opens it', !/SAMYAK_V12176_SETTLE_WRITES['"\]]*\s*=[^=]/.test(code(engSrc + evSrc + idxSrc + cliSrc)) && !/process\.env\[[^\]]*SETTLE[^\]]*\]\s*=[^=]/.test(code(engSrc + evSrc + idxSrc)) && /process\.env\[SETTLE_SWITCH_ENV_V12176\] === '1'/.test(evSrc));
    check('B9 backup table: migration 002 only (engine never creates it); append-only trigger; actions match the plan', !/CREATE TABLE[^;]*samyak_verify_settle_backup_v12176/.test(engSrc + evSrc) && /CREATE TABLE IF NOT EXISTS samyak_verify_settle_backup_v12176/.test(mig2) && /append_only/.test(mig2) && /NOT APPLIED/.test(mig2) && ['VOID_COPY', 'RESTORE_HELD', 'RESTORE_KEEPER', 'MOVE_PAYMENTS_TO_KEEPER'].every((a) => mig2.includes(`'${a}'`)));
  }

  console.log('[C] Partner / JV off every Head Office queue');
  {
    const fee = (branch, o) => Object.assign({ category: 'FEE_PAYMENT', branch, title: 'Discount over limit', amountRs: 2000 }, o || {});
    check('C1 a fee / discount item of a Franchise, Arpita JV or Mamta JV branch is off HO queues', PS.isOffHoQueueItemV12176(fee(FRA)) && PS.isOffHoQueueItemV12176(fee(ARP)) && PS.isOffHoQueueItemV12176(fee(MAM)));
    check('C2 brand-owned, Head Office and unknown branches stay on the queue (never hidden on a guess)', !PS.isOffHoQueueItemV12176(fee(BO)) && !PS.isOffHoQueueItemV12176(fee('Head Office')) && !PS.isOffHoQueueItemV12176(fee('Nowhere Branch')) && !PS.isOffHoQueueItemV12176(fee('')));
    check('C3 only money approvals move: certificates, onboarding, leave / hiring, salary and Partner Support tickets stay', !PS.isOffHoQueueItemV12176(fee(FRA, { category: 'CERTIFICATE' })) && !PS.isOffHoQueueItemV12176(fee(FRA, { category: 'ONBOARDING' })) && !PS.isOffHoQueueItemV12176(fee(FRA, { category: 'HR_LEAVE_HIRING' })) && !PS.isOffHoQueueItemV12176(fee(FRA, { source: 'PARTNER_SUPPORT' })) && !PS.isOffHoQueueItemV12176(fee(FRA, { salary: true })) && PS.isOffHoQueueItemV12176(fee(FRA, { category: 'CORRECTION' })) && PS.isOffHoQueueItemV12176(fee(FRA, { category: 'AUDIT_FLAG' })));
    check('C4 a department-queue row without a category is mapped by its constraint code (DISCOUNT → fee)', PS.isOffHoQueueItemV12176({ branch: FRA, constraintCode: 'DISCOUNT_OVER_LIMIT', formType: 'NEW_ADMISSION' }) && !PS.isOffHoQueueItemV12176({ branch: FRA, constraintCode: 'CERT_DUE_CHECK' }));
    process.env.SAMYAK_V12176_PARTNER_OFF_HO_QUEUES = '0';
    check('C5 kill switch SAMYAK_V12176_PARTNER_OFF_HO_QUEUES=0 puts them back', !PS.isOffHoQueueItemV12176(fee(FRA)));
    delete process.env.SAMYAK_V12176_PARTNER_OFF_HO_QUEUES;
    const hub = require(path.join(SERVER, 'samyak_v12163_approvals_hub.js'));
    const items = [Object.assign(fee(FRA), { owner: 'CMD', key: 'a' }), Object.assign(fee(BO), { owner: 'CMD', key: 'b' }), Object.assign(fee(ARP, { category: 'CERTIFICATE' }), { owner: 'CMD', key: 'c' })];
    const cmdView = { isCmd: true, named: '' };
    const seen = hub.filterForViewerV12163(items, cmdView, 'team').map((i) => i.key).join();
    check('C6 Approvals hub (CMD, team): the Franchise fee item is gone; brand-owned fee and the partner certificate stay', seen === 'b,c', seen);
    const r173 = require(path.join(SERVER, 'samyak_v12173_release_engine.js'));
    check('C7 Zero-Wait hub routing returns nothing for the partner money item (CMD included)', r173.routeItemV12173(items[0], cmdView) === null && r173.routeItemV12173(items[1], cmdView) !== null);
    const v57 = read(path.join(SERVER, 'samyak_v12157_approvals_parity_engine.js'));
    const v44 = read(path.join(SERVER, 'samyak_v12144_mega_release_engine.js'));
    check('C8 also wired into the Sub-Admin / Shankar queue, the 11 AM digests and the older v12.1.44 queue; decide checks untouched', /itemVisibleV12157\(i, v\) && !pscope\.isOffHoQueueItemV12176\(i\)/.test(v57) && /hoQueueItemsV12176\(await loadQueueV12157/.test(v57) && /hoQueueItemsV12176\(\(await loadPendingApprovalsV12144/.test(v44) && !/isOffHoQueueItemV12176/.test(v57.slice(v57.indexOf('function canDecideV12157'), v57.indexOf('async function inspectDownstreamV12157'))));
    check('C9 read filter only: the partner-scope module has no SQL', !/\b(SELECT|INSERT|UPDATE|DELETE)\b/.test(psSrc.replace(/\/\*[\s\S]*?\*\//g, '')));
  }

  console.log('[D] Routes');
  const express = require('express');
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => { req.samyakVerifiedEmail = req.headers['x-test-email'] || ''; next(); });
  const PEOPLE = {
    'cmd.t@example.com': { role: 'CMD', displayName: 'CMD Test', isEffectiveCmd: true },
    'shankar.t@example.com': { role: 'Accounts', displayName: 'Shankar Test', isAccounts: true },
    'palak.t@example.com': { role: 'Accounts', displayName: 'Other Accounts', isAccounts: true },
    'arpita.t@example.com': { role: 'Partner', displayName: 'Arpita', isArpita: true, isPartner: true },
    'counselor.t@example.com': { role: 'Counselor', displayName: 'Counselor Test' }
  };
  const shots = new Map([['P-1', 'h1'], ['P-2', 'h1']]);
  const FORMS = [form('P-1'), form('P-2', { submitted_by: 'Z' }), form('R-1', { submitted_by: 'X' }), form('R-2', { submitted_by: 'Y' }), form('U-1', { submitted_by: 'X', amount_rs: 700 }), form('U-2', { submitted_by: 'Y', amount_rs: 700 }), form('Q-1', { amount_rs: 1000, settlement_status: HELD }), form('Q-2')];
  const ITEMS = [item('C1', 'P-2', 'P-1'), item('C2', 'R-1', 'R-2'), item('C3', 'U-1', 'U-2', { amount_rs: 700, recommendation: 'UNSURE' }), item('C4', 'Q-1', 'Q-2', { amount_rs: 1000 })];
  const answers = []; const sqlLog = []; let seq = 0;
  const pool = {
    query: async (sql, params) => {
      const s = String(sql); sqlLog.push(s);
      if (/to_regclass\('public\.samyak_verify_items_v12176'\)/.test(s)) return { rows: [{ i: true, a: true, t: true }] };
      if (/SELECT \* FROM samyak_verify_items_v12176/.test(s)) return { rows: ITEMS.map((r) => Object.assign({}, r)) };
      if (/v12176-ev-forms/.test(s)) return { rows: FORMS.filter((f) => params[0].includes(f.form_id)) };
      if (/samyak_form_attachments_v760/.test(s)) return { rows: Array.from(shots.entries()).filter(([k]) => params[0].includes(k)).map(([k, h]) => ({ form_id: k, h })) };
      if (/FROM fee_receipts/.test(s)) return { rows: [] };
      if (/FROM samyak_verify_items_v12176 i/.test(s)) {
        let rows = ITEMS;
        if (/WHERE i\.item_id = \$1/.test(s)) rows = rows.filter((r) => r.item_id === params[0]);
        return { rows: rows.map((r) => {
          const ans = {};
          answers.filter((a) => a.item_id === r.item_id).forEach((a) => { ans[a.stage] = { answer: a.answer, note: a.note, by: a.name, byEmail: a.email, role: a.role, at: a.at }; });
          return Object.assign({}, r, { answers: ans });
        }) };
      }
      if (/INSERT INTO samyak_verify_answers_v12176/.test(s) && /unnest/.test(s)) { params[0].forEach((id, i) => { seq++; answers.push({ item_id: id, stage: params[1], answer: params[6][i], note: params[2], email: params[3], name: params[4], role: params[5], at: new Date(Date.now() + seq).toISOString() }); }); return { rows: [], rowCount: params[0].length }; }
      if (/INSERT INTO samyak_verify_answers_v12176/.test(s)) { seq++; answers.push({ item_id: params[0], stage: params[1], answer: params[2], note: params[3], email: params[4], name: params[5], role: params[6], at: new Date(Date.now() + seq).toISOString() }); return { rows: [], rowCount: 1 }; }
      if (/FROM samyak_submitted_forms_v751 WHERE form_id = ANY/.test(s)) return { rows: params[0].map((id) => ({ form_id: id, form_type: 'DUE_RECEIPT', amount_rs: 5000, dead: false })) };
      if (/FROM admissions\s+WHERE mobile_last4/.test(s)) return { rows: params[1] === '9876543210' ? [{ enrollment_id: '2612-9', student_name: 'Riya', branch_code: 'RJ', course_name: 'Tally', total_paid: 5000, created_ist: '11:20' }] : [] };
      return { rows: [], rowCount: 0 };
    }
  };
  const samyakV700 = { classifyViewerAccessV700: (asEmail) => { const p = PEOPLE[asEmail]; return p ? Object.assign({ email: asEmail, allowedBranches: [] }, p) : null; } };
  E.mountV12176Routes(app, { getPool: () => pool, samyakV700, isShankar: (e) => e === 'shankar.t@example.com' });
  const srv = http.createServer(app);
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const port = srv.address().port;
  const call = (method, p, body, email, extra) => new Promise((resolve) => {
    const data = body ? JSON.stringify(body) : '';
    const req = http.request({ host: '127.0.0.1', port, path: p, method, headers: Object.assign({ 'content-type': 'application/json', 'content-length': Buffer.byteLength(data) }, email ? { 'x-test-email': email } : {}, extra || {}) }, (res) => {
      let b = ''; res.on('data', (c) => { b += c; }); res.on('end', () => { let j = null; try { j = JSON.parse(b); } catch (_e) { j = b; } resolve({ status: res.statusCode, body: j, headers: res.headers }); });
    });
    req.on('error', (e) => resolve({ status: 0, body: String(e) })); req.end(data);
  });
  try {
    const routes = [['GET', '/api/v12176/verify/count'], ['GET', '/api/v12176/verify/categories'], ['GET', '/api/v12176/verify/list'], ['GET', '/api/v12176/verify/compare?id=C1'], ['POST', '/api/v12176/verify/answer'], ['POST', '/api/v12176/verify/approve-all'], ['GET', '/api/v12176/verify/settle/plan'], ['POST', '/api/v12176/verify/settle'], ['GET', '/api/v12176/verify/summary'], ['GET', '/api/v12176/admission-dup-check?mobile=9876543210']];
    const anon = await Promise.all(routes.map(([m, p]) => call(m, p, m === 'POST' ? {} : null, '')));
    check('D1 every Verify route is 401 when signed out, no-store', anon.every((r) => r.status === 401 && /no-store/.test(r.headers['cache-control'] || '')), anon.map((r) => r.status).join(','));
    sqlLog.length = 0;
    const cc = await call('GET', '/api/v12176/verify/count', null, 'counselor.t@example.com');
    const pc = await call('GET', '/api/v12176/verify/count', null, 'palak.t@example.com');
    const ac = await call('GET', '/api/v12176/verify/count', null, 'arpita.t@example.com');
    check('D2 counselor, other Accounts staff and Arpita: has:false, pending 0, and no database read at all', [cc, pc, ac].every((r) => r.status === 200 && r.body.has === false && r.body.pending === 0) && sqlLog.length === 0, JSON.stringify([cc.body, sqlLog.length]));
    const sc = await call('GET', '/api/v12176/verify/count', null, 'shankar.t@example.com');
    check('D3 Shankar: has:true, badge = real conflicts waiting (2: one recommended, one unsure)', sc.body.has === true && sc.body.pending === 2, JSON.stringify(sc.body));
    const forb = await Promise.all(['counselor.t@example.com', 'arpita.t@example.com', 'palak.t@example.com'].map((e) => call('GET', '/api/v12176/verify/categories', null, e)));
    check('D4 categories / list are 403 for everyone but Shankar and CMD (Partner words stay with Head Office)', forb.every((r) => r.status === 403 && r.body.code === 'VERIFY_SHANKAR_CMD_ONLY_V12176'));
    const scat = await call('GET', '/api/v12176/verify/categories', null, 'shankar.t@example.com');
    const ccat = await call('GET', '/api/v12176/verify/categories', null, 'cmd.t@example.com');
    const sk = Object.fromEntries(((scat.body && scat.body.categories) || []).map((c) => [c.key, c]));
    check('D5 Shankar sees 4 categories: proven 1, release 1 (₹1,000), real conflicts 2 with tabs; switch OFF shown; no planned money changes for him', scat.status === 200 && scat.body.categories.length === 4 && sk.PROVEN_DUPLICATE.count === 1 && sk.RELEASE.count === 1 && sk.RELEASE.amountRs === 1000 && sk.REAL_CONFLICT.count === 2 && sk.REAL_CONFLICT.pending === 2 && sk.REAL_CONFLICT.tabs.length >= 1 && scat.body.settleSwitch === 'OFF' && sk.RELEASE.changes === undefined && scat.body.total === 4 && scat.body.forAPerson === 2, JSON.stringify(scat.body).slice(0, 600));
    const ck = Object.fromEntries(((ccat.body && ccat.body.categories) || []).map((c) => [c.key, c]));
    check('D6 CMD also sees what settling would change (count + ₹ per action)', ck.RELEASE && ck.RELEASE.changes && ck.RELEASE.changes.RESTORE_HELD && ck.RELEASE.changes.RESTORE_HELD.amountRs === 1000, JSON.stringify(ck.RELEASE));
    const list = await call('GET', '/api/v12176/verify/list?category=REAL_CONFLICT', null, 'shankar.t@example.com');
    const info = await call('GET', '/api/v12176/verify/list?category=PROVEN_DUPLICATE&view=all', null, 'shankar.t@example.com');
    const l0 = ((list.body && list.body.items) || [])[0] || {};
    check('D7 real-conflict cards: issue, why, impact, recommendation, Yes/No allowed; evidence categories are read-only info', list.status === 200 && list.body.items.length === 2 && l0.issue && l0.why && l0.impact && l0.recommendation && l0.canAnswer === true && info.body.items.length === 1 && info.body.items[0].canAnswer === false && info.body.items[0].proof.length === 1, JSON.stringify(list.body).slice(0, 500));
    const bad = await call('POST', '/api/v12176/verify/answer', { id: 'C1', answer: 'YES' }, 'shankar.t@example.com');
    check('D8 answering an item closed from evidence → 409 (nothing to answer)', bad.status === 409 && bad.body.code === 'WE_CLOSE_IT_V12176', JSON.stringify(bad.body));
    sqlLog.length = 0;
    const ok = await call('POST', '/api/v12176/verify/answer', { id: 'C2', answer: 'NO', note: 'two receipts' }, 'shankar.t@example.com');
    const writes = sqlLog.filter((s) => /^\s*(INSERT|UPDATE|DELETE)/i.test(s));
    check('D9 Shankar\'s Yes / No → exactly one INSERT into the append-only answers (stage ACCOUNTS), recordedOnly', ok.status === 200 && ok.body.recordedOnly === true && writes.length === 1 && /INSERT INTO samyak_verify_answers_v12176/.test(writes[0]) && answers[answers.length - 1].stage === 'ACCOUNTS', JSON.stringify([ok.body, writes]));
    const va = await call('POST', '/api/v12176/verify/answer', { id: 'C3', answer: 'YES' }, 'cmd.t@example.com', { 'x-samyak-user': 'shankar.t@example.com' });
    check('D10 View-As (CMD as Shankar) is read-only → 403', va.status === 403 && va.body.code === 'VIEW_AS_READ_ONLY_V12176', JSON.stringify(va.body));
    const ap = await call('POST', '/api/v12176/verify/approve-all', { category: 'PROVEN_DUPLICATE' }, 'shankar.t@example.com');
    check('D11 approve-all on an evidence category is not an answer → 409 (money changes go through the CMD-only settle)', ap.status === 409 && ap.body.code === 'USE_SETTLE_V12176');
    answers.length = 0; sqlLog.length = 0;
    const all = await call('POST', '/api/v12176/verify/approve-all', { category: 'REAL_CONFLICT' }, 'cmd.t@example.com');
    const w2 = sqlLog.filter((s) => /^\s*(INSERT|UPDATE|DELETE)/i.test(s));
    check('D12 ONE approve-all records our recommendation for every waiting conflict that has one (unsure ones left), one INSERT, stage CMD', all.status === 200 && all.body.recorded === 1 && all.body.recordedOnly && w2.length === 1 && /unnest/.test(w2[0]) && answers.length === 1 && answers[0].item_id === 'C2' && answers[0].stage === 'CMD' && answers[0].answer === 'YES', JSON.stringify([all.body, answers]));
    const st1 = await call('POST', '/api/v12176/verify/settle', { category: 'RELEASE', confirm: EV.SETTLE_CONFIRM_V12176 }, 'cmd.t@example.com');
    const st2 = await call('POST', '/api/v12176/verify/settle', { category: 'RELEASE' }, 'shankar.t@example.com');
    const pl = await call('GET', '/api/v12176/verify/settle/plan', null, 'cmd.t@example.com');
    check('D13 settle: CMD → 423 while the switch is OFF; Shankar → 403; the plan (read-only) shows OFF + counts', st1.status === 423 && st1.body.code === 'SETTLE_SWITCH_OFF_V12176' && st2.status === 403 && pl.status === 200 && pl.body.switch === 'OFF' && pl.body.byAction.RESTORE_HELD.count === 1, JSON.stringify([st1.body, st2.status, pl.body]));
    const sm = await call('GET', '/api/v12176/verify/summary', null, 'shankar.t@example.com');
    const sc2 = await call('GET', '/api/v12176/verify/summary', null, 'cmd.t@example.com');
    check('D14 summary is CMD-only', sm.status === 403 && sc2.status === 200 && Array.isArray(sc2.body.categories));
    const dup = await call('GET', '/api/v12176/admission-dup-check?mobile=98765-43210&course=Tally', null, 'counselor.t@example.com');
    check('D15 same-day duplicate-admission warning still works for any signed-in staff (read-only)', dup.status === 200 && dup.body.matches.length === 1, JSON.stringify(dup.body));
  } finally { srv.close(); }

  console.log('[E] Invariants');
  const BASE = (() => { try { return execFileSync('git', ['merge-base', 'HEAD', 'origin/main'], { cwd: REPO, encoding: 'utf8' }).trim(); } catch (_e) { return 'HEAD'; } })();
  const added = (() => { try { return execFileSync('git', ['diff', BASE, '--', 'portal/server/samyak_v12176_verify_engine.js', 'portal/server/samyak_v12176_verify_evidence_engine.js', 'portal/server/samyak_v12176_partner_scope.js', 'portal/public/portal-cdn/v260/samyak-v12176-verify.js', 'portal/scripts/v12176_verify_dry_run.js'], { cwd: REPO, encoding: 'utf8' }).split('\n').filter((l) => l.startsWith('+') && !l.startsWith('+++')).join('\n'); } catch (_e) { return engSrc + evSrc + psSrc + cliSrc + drySrc; } })();
  const CMD_LOCAL = ['mmittal', '2000'].join(''); const AT = '@';
  check('E1 no hard delete / truncate / drop in the Verify code', !/\b(DELETE\s+FROM|TRUNCATE|DROP\s+(TABLE|VIEW|INDEX))\b/i.test(engSrc + evSrc + psSrc));
  check('E2 no CMD address literal, no secret-looking literal, receipt pause untouched', !(added + engSrc + evSrc + psSrc + cliSrc + drySrc).includes(CMD_LOCAL + AT) && !/(sk-[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)/.test(added) && !/SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED/.test(added));
  const gasDiff = (() => { try { return execFileSync('git', ['diff', '--name-only', BASE, '--', 'gas'], { cwd: REPO, encoding: 'utf8' }).trim(); } catch (_e) { return ''; } })();
  check('E3 GAS frozen: no file under gas/ changed on this branch', gasDiff === '', gasDiff);
  const boot = JSON.parse(read(path.join(V260, 'samyak-bundles-v12154.json')));
  check('E4 assets wired: boot bundle lists the client; classic tag ?v=12176&g=196; index mounts the routes', JSON.stringify(boot).includes('samyak-v12176-verify.js') && /samyak-v12176-verify\.js\?v=12176&g=196/.test(read(path.join(SERVER, 'mumbai_v34_hybrid_engine.js'))) && /mountV12176Routes\(app/.test(idxSrc));
  const bundled = read(path.join(V260, boot.boot.file));
  check('E5 the built boot bundle carries this client (rebuilt after the change)', bundled.includes('s176AutoOpened') && bundled.includes('/api/v12176/verify/categories'));
  const norm = (x) => x.replace(/\s+/g, ' ').trim();
  check('E6 migration 001 = engine DDL (items + append-only answers)', E.SCHEMA_SQL_V12176.every((stmt) => norm(mig1).includes(norm(stmt).slice(0, 60))));
  check('E7 dry-run script: read-only connection (refuses otherwise), one connection, --out outside the repo, stdout has no names / phones / e-mails', /default_transaction_read_only=on/.test(drySrc) && /refusing/.test(drySrc) && /max: 1/.test(drySrc) && /must be outside the repository/.test(drySrc) && !/console\.log\([^)]*(student|name|mobile|phone|email)/i.test(drySrc) && !/console\.log\([^)]*(DATABASE_URL|dbUrl|raw)/.test(drySrc));
  check('E8 client: only Shankar / CMD see the pin; approve-all and Yes / No; money buttons disabled while the switch is off', /!signedIn\(\) \|\| !V\.has/.test(cliSrc) && /\/api\/v12176\/verify\/approve-all/.test(cliSrc) && /Switched off — needs the CMD/.test(cliSrc) && /data-s176-ans="YES"/.test(cliSrc));
  const hubSrc = read(path.join(SERVER, 'samyak_v12163_approvals_hub.js'));
  check('E9 the decide route of the approvals hub was not changed by the Partner / JV filter', !/isOffHoQueueItemV12176/.test(hubSrc.slice(hubSrc.indexOf("app.post('/api/v12163/approvals/decide'"))));

  console.log(`\nGate 196: ${pass}/${pass + fail} passed`);
  if (fail) { console.log('FAILED: ' + failures.join(' | ')); process.exit(1); }
  process.exit(0);
})().catch((e) => { console.error('Gate 196 crashed:', e && e.stack); process.exit(1); });
