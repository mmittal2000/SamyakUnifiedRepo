'use strict';
/* Gate 200 — v12.1.81: Verify cards say what differs + open the entry.
 *  Staff (CMD forwarded, 19-Dec-2026): "in the Verify tab, it is not clearly mentioned what the actual discrepancy is.
 *  Additionally, when clicking on a displayed discrepancy, the corresponding entry should open directly".
 *  A. Pure comparison (samyak_v12181_verify_cards.js): both IDs, field by field (amount, date, student, student ID,
 *     receipt no., UTR, Hisab no., branch, entered by), what differs / matches in English + short Hindi, ₹ effect,
 *     where each entry opens (existing screens only; held / missing entries → read-only details), no email / phone.
 *  B. Routes with a fake pool: decisions / list cards carry the comparison; a busy pool (PG_POOL_FAST_GUARD_V983_6500MS)
 *     answers 503 "busy, try again" (soft badge 200 ok:false); the last good rows are served while a refresh runs;
 *     after an answer the next load waits for fresh rows; GET routes write nothing; who sees Verify is unchanged.
 *  C. Client: the two-column table, entry-ID buttons, open = Submitted Forms (searched + expanded) / Student 360 /
 *     read-only details; never a digital-receipt route; bundle rebuilt.
 *  D. Invariants: no new DB write, switches untouched, receipt pause + GAS untouched, docs in the same change.
 *  E. Staff blockers TKT-2026-1218 / TKT-2026-1216: Verify never opens by itself, any route change closes it, non-CMD
 *     viewers do not see the CMD-only evidence groups, empty tabs are hidden. */
const fs = require('fs');
const path = require('path');
const http = require('http');
const vm = require('vm');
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
let unhandled = 0;
process.on('unhandledRejection', () => { unhandled += 1; });

delete process.env.SAMYAK_V12176_SETTLE_WRITES;
delete process.env.SAMYAK_V12176_AUTO_VERIFY_TWINS;
const C = require(path.join(SERVER, 'samyak_v12181_verify_cards.js'));
const E = require(path.join(SERVER, 'samyak_v12176_verify_engine.js'));
const BM = require(path.join(SERVER, 'samyak_v12163_branch_master.js')).LIVE_V12163;
const BO = BM.boNames[0];
const cardsSrc = read(path.join(SERVER, 'samyak_v12181_verify_cards.js'));
const engSrc = read(path.join(SERVER, 'samyak_v12176_verify_engine.js'));
const cliSrc = read(path.join(V260, 'samyak-v12176-verify.js'));
const BASE = (() => { for (const ref of ['6f51f2b', 'origin/main']) { try { return execFileSync('git', ['merge-base', 'HEAD', ref], { cwd: REPO, encoding: 'utf8' }).trim(); } catch (_e) { /* next */ } } return 'HEAD'; })();
const CMD_LOCAL = ['mmittal', '2000'].join(''); const AT = String.fromCharCode(64);
const MOBILE = ['98765', '43210'].join('');

const T0 = Date.parse('2026-12-10T05:00:00Z');
function form(id, o) {
  return Object.assign({ form_id: id, form_type: 'DUE_RECEIPT', enrolment_id: '2612-100', student_or_title: 'Asha', branch: BO, amount_rs: 5000, mode: 'UPI', submitted_by: 'Rita', submitted_date: '2026-12-10', settlement_status: 'SYNCED_VERIFIED_LEDGER', proof_url: '', remarks: '', payload_json: {}, created_at: new Date(T0).toISOString(), idempotency_key: '' }, o || {});
}
function item(id, ref, dup, o) {
  return Object.assign({ item_id: id, batch: 't', source: 'SUSPENSE', kind: 'Same entry twice? (DUE)', branch: BO, branch_group: 'Company-owned', stages: ['ACCOUNTS'], entered_by: 'Rita', student_id: '2612-100', student_name: 'Asha', amount_rs: 5000, entry_date: '2026-12-10', ref_type: 'FORM', ref_id: ref, dup_of: dup, question_en: 'Same entry twice?', question_hi: '', explain: 'x', recommendation: 'YES', confidence: 'Likely', suspicious: false, in_totals: false, snapshot_json: {} }, o || {});
}
function ctxOf(forms, extra) { return Object.assign({ forms: new Map(forms.map((f) => [f.form_id, f])), students: new Map(), shotsByForm: new Map(), receiptsByForm: new Map(), liveFormsByEid: new Map(), receiptNos: new Set() }, extra || {}); }
const HELD = 'VOID_DUPLICATE';

(async () => {
  console.log('[A] What differs (pure)');
  {
    const ctx = ctxOf([form('DUE-1', { payload_json: { receiptNo: 'RB-11' } }), form('DUE-2', { submitted_by: 'Meena', payload_json: { receiptNo: 'RB-12' }, settlement_status: HELD })], { receiptNos: new Set(['DUE-1']) });
    const c = C.verifyCompareV12181(item('I1', 'DUE-2', 'DUE-1'), ctx);
    const byKey = Object.fromEntries(c.rows.map((r) => [r.key, r]));
    check('A1 both entry IDs named; amount, date, student, student ID and branch match; receipt no. and entered by differ (both values side by side)', c.a.id === 'DUE-2' && c.b.id === 'DUE-1' && ['Amount', 'Payment date', 'Student / title', 'Student ID', 'Branch'].every((l) => c.match.includes(l)) && c.differ.join('|') === 'Receipt no.|Entered by' && byKey.receiptNo.a === 'RB-12' && byKey.receiptNo.b === 'RB-11' && byKey.enteredBy.same === false && byKey.amount.a === '₹5,000', JSON.stringify(c.rows));
    check('A2 one line says it plainly (English with values, short Hindi)', /^What differs: receipt no\. \(RB-12 vs RB-11\) and entered by \(Meena vs Rita\)\. Same: amount, payment date, student \/ title, student id and branch\.$/.test(c.summaryEn) && c.summaryHi === 'अलग: रसीद नं., किसने भरा · एक जैसा: राशि, तारीख, छात्र / विवरण, छात्र ID, शाखा', c.summaryEn + ' / ' + c.summaryHi);
    check('A3 open: held entry → read-only details (Submitted Forms lists counted entries only); live fee form → Submitted Forms + its receipt row + Student 360', c.a.open.primary.kind === 'DETAILS' && /Submitted Forms/.test(c.a.open.primary.note) && c.b.open.primary.kind === 'FORM' && c.b.open.primary.id === 'DUE-1' && c.b.open.more.some((m) => m.kind === 'RECEIPT' && m.id === 'DUE-1') && c.b.open.more.some((m) => m.kind === 'STUDENT' && m.id === '2612-100') && c.a.details.length >= 12 && c.a.details.some((d) => d[0] === 'Counted in totals now?' && /^No/.test(d[1])), JSON.stringify([c.a.open, c.b.open]));
    check('A4 ₹ effect from what is counted now: held vs live → "same money: nothing changes" / "two payments: ₹5,000 more counted"', /^Nothing changes: the held entry DUE-2/.test(c.effect.sameMoney) && /^₹5,000 more is counted in fees \/ revenue \(DUE-2 goes live\)/.test(c.effect.twoPayments), JSON.stringify(c.effect));
  }
  {
    const ctx = ctxOf([form('D-1'), form('D-2', { amount_rs: 4500, submitted_date: '2026-12-12', payload_json: { utrNo: '312345678901' } })]);
    const c = C.verifyCompareV12181(item('I2', 'D-1', 'D-2'), ctx);
    check('A5 amount and date differ (₹5,000 vs ₹4,500); a UTR on one side only cannot be compared (same: null), its digits shown in full', c.differ.includes('Amount') && c.differ.includes('Payment date') && /amount \(₹5,000 vs ₹4,500\)/.test(c.summaryEn) && c.rows.find((r) => r.key === 'utr').same === null && c.rows.find((r) => r.key === 'utr').b === '312345678901', JSON.stringify(c.rows));
    check('A6 both live → same money: totals drop by ₹5,000; two payments: nothing changes (both counted)', /drop by ₹5,000/.test(c.effect.sameMoney) && /^Nothing changes: both stay counted \(₹9,500 in total\)/.test(c.effect.twoPayments), JSON.stringify(c.effect));
  }
  {
    const ex = (id, o) => form(id, Object.assign({ form_type: 'EXPENSE', enrolment_id: '', student_or_title: 'Rent', amount_rs: 14550, remarks: 'HK-261210-0007' }, o || {}));
    const c = C.verifyCompareV12181(item('I3', 'EXP-1', 'EXP-2'), ctxOf([ex('EXP-1'), ex('EXP-2', { remarks: 'HK-261210-0008' })]));
    check('A7 expense: Hisab numbers compared (differ), "Expenses drop", opens in Submitted Forms, no receipt / student link', c.differ.includes('Hisab no.') && /^Expenses drop by ₹14,550/.test(c.effect.sameMoney) && c.a.open.primary.kind === 'FORM' && c.a.open.more.length === 0 && c.a.type === 'Expense', JSON.stringify([c.differ, c.effect, c.a.open]));
  }
  {
    const c = C.verifyCompareV12181(item('I4', 'P-1', 'GONE-9'), ctxOf([form('P-1', { settlement_status: HELD })]));
    check('A8 the other entry no longer exists → said so, its column is "—", nothing compared, it opens read-only details', c.b && c.b.found === false && /The other entry \(GONE-9\) is no longer in the portal/.test(c.summaryEn) && c.rows.every((r) => r.b === '—' && r.same === null) && c.b.open.primary.kind === 'DETAILS', JSON.stringify(c).slice(0, 400));
  }
  {
    const adm = (id, o) => Object.assign({ enrollment_id: id, student_name: 'Riya Sharma', mobile_raw: '+91 ' + MOBILE, course_name: 'Tally Prime', branch_code: BO, status: 'ACTIVE', total_paid: 3000, created_at: new Date(T0).toISOString(), created_by: 'staff.x' + AT + 'example.com' }, o || {});
    const ctx = ctxOf([], { students: new Map([['2612-1', adm('2612-1')], ['2612-2', adm('2612-2', { course_name: 'Excel', total_paid: 0 })]]) });
    const c = C.verifyCompareV12181(item('I5', '2612-2', '2612-1', { ref_type: 'STUDENT' }), ctx);
    const json = JSON.stringify(c);
    check('A9 two student IDs: name / mobile / branch / course / paid compared; mobile only "same", never shown; creator email shown as its name part only', c.match.includes('Student') && c.match.includes('Mobile') && c.differ.includes('Course') && c.differ.includes('Paid on this ID') && !json.includes(MOBILE) && !json.includes(MOBILE.slice(-6)) && !json.includes(AT) && c.a.open.primary.kind === 'STUDENT' && c.a.open.primary.id === '2612-2', json.slice(0, 500));
  }
  {
    const s = C.safeTextV12181('call ' + MOBILE + ' or a.b' + AT + 'x.com, UTR 312345678901');
    const c = C.verifyCompareV12181(item('I6', 'R-1', 'R-2'), ctxOf([form('R-1', { remarks: 'Paid by ' + MOBILE, submitted_by: 'desk' + AT + 'example.com' }), form('R-2')]));
    check('A10 free text: an email → name part, a mobile → ••••last 4, a 12-digit UTR stays whole; no email / phone anywhere in a card', s === 'call ••••3210 or a.b, UTR 312345678901' && !JSON.stringify(c).includes(MOBILE) && !JSON.stringify(c).includes(AT), s);
  }
  check('A11 the comparison module is pure: no query, no SQL write word, no route, no fetch', !/\.query\(|\bapp\.(get|post)\(|fetch\(|\b(INSERT\s+INTO|UPDATE\s+[a-z_]+\s+SET|DELETE\s+FROM)\b/i.test(cardsSrc));
  const openFn = cardsSrc.slice(cardsSrc.indexOf('function openTargetsV12181'), cardsSrc.indexOf('\n}\n', cardsSrc.indexOf('function openTargetsV12181')));
  const kinds = (openFn.match(/kind: '([A-Z_]+)'/g) || []).map((m) => m.slice(7, -1));
  check('A12 open targets are existing-screen kinds only (FORM / RECEIPT / STUDENT / DETAILS)', kinds.length >= 4 && ['FORM', 'RECEIPT', 'STUDENT', 'DETAILS'].every((k) => kinds.includes(k)) && kinds.every((k) => ['FORM', 'RECEIPT', 'STUDENT', 'DETAILS'].includes(k)), kinds.join());

  console.log('[B] Routes (fake pool)');
  const express = require('express');
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => { req.samyakVerifiedEmail = req.headers['x-test-email'] || ''; next(); });
  const PEOPLE = {
    'cmd.t@example.com': { role: 'CMD', displayName: 'CMD Test', isEffectiveCmd: true },
    'shankar.t@example.com': { role: 'Accounts', displayName: 'Shankar Test', isAccounts: true },
    'monika.t@example.com': { role: 'Sub-Admin', displayName: 'Monika Test', isSubAdmin: true },
    'counselor.t@example.com': { role: 'Counselor', displayName: 'Counselor Test' },
    'palak.t@example.com': { role: 'Accounts', displayName: 'Other Accounts', isAccounts: true }
  };
  const FORMS = [form('R-1', { submitted_by: 'X', payload_json: { receiptNo: 'RB-1' } }), form('R-2', { submitted_by: 'Y' }), form('Q-1', { amount_rs: 1000, settlement_status: HELD }), form('Q-2')];
  const ITEMS = [item('C2', 'R-1', 'R-2'), item('C4', 'Q-1', 'Q-2', { amount_rs: 1000 })];
  const answers = []; const sqlLog = []; let seq = 0; let mode = 'ok';
  const pool = {
    query: async (sql, params) => {
      const s = String(sql); sqlLog.push(s);
      if (/to_regclass\('public\.samyak_verify_items_v12176'\)/.test(s)) return { rows: [{ i: true, a: true, t: true }] };
      if (/samyak_verify_items_v12176/.test(s) && !/INSERT/.test(s)) {
        if (mode === 'busy') throw new Error('PG_POOL_FAST_GUARD_V983_6500MS');
        if (mode === 'boom') throw new Error('relation exploded');
      }
      if (/FROM samyak_data_fix_audit_v12173/.test(s)) return { rows: [] };
      if (/SELECT \* FROM samyak_verify_items_v12176/.test(s)) return { rows: ITEMS.map((r) => Object.assign({}, r)) };
      if (/v12176-ev-forms/.test(s)) return { rows: FORMS.filter((f) => params[0].includes(f.form_id)) };
      if (/samyak_form_attachments_v760/.test(s)) return { rows: [] };
      if (/FROM fee_receipts/.test(s)) return { rows: /v12176-ev-rcptall/.test(s) ? [{ receipt_no: 'R-2' }] : [] };
      if (/FROM samyak_verify_items_v12176 i/.test(s)) {
        return { rows: ITEMS.map((r) => {
          const ans = {};
          answers.filter((a) => a.item_id === r.item_id).forEach((a) => { ans[a.stage] = { answer: a.answer, note: a.note, by: a.name, at: a.at }; });
          return Object.assign({}, r, { answers: ans });
        }) };
      }
      if (/INSERT INTO samyak_verify_answers_v12176/.test(s)) { seq++; answers.push({ item_id: params[0], stage: params[1], answer: params[2], note: params[3], name: params[5], at: new Date(Date.now() + seq).toISOString() }); return { rows: [], rowCount: 1 }; }
      return { rows: [], rowCount: 0 };
    }
  };
  const samyakV700 = { classifyViewerAccessV700: (asEmail) => { const p = PEOPLE[asEmail]; return p ? Object.assign({ email: asEmail, allowedBranches: [] }, p) : null; } };
  E.mountV12176Routes(app, { getPool: () => pool, samyakV700, isShankar: (e) => e === 'shankar.t@example.com' });
  const srv = http.createServer(app);
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const port = srv.address().port;
  const call = (method, p, body, email) => new Promise((resolve) => {
    const data = body ? JSON.stringify(body) : '';
    const req = http.request({ host: '127.0.0.1', port, path: p, method, headers: Object.assign({ 'content-type': 'application/json', 'content-length': Buffer.byteLength(data) }, email ? { 'x-test-email': email } : {}) }, (res) => {
      let b = ''; res.on('data', (c) => { b += c; }); res.on('end', () => { let j = null; try { j = JSON.parse(b); } catch (_e) { j = b; } resolve({ status: res.statusCode, body: j, headers: res.headers }); });
    });
    req.on('error', (e) => resolve({ status: 0, body: String(e) })); req.end(data);
  });
  const realNow = Date.now; let shift = 0;
  Date.now = () => realNow() + shift;
  const SH = 'shankar.t@example.com';
  const tick = () => new Promise((r) => setTimeout(r, 30));
  try {
    mode = 'busy';
    const b1 = await call('GET', '/api/v12176/verify/categories', null, SH);
    const b1d = await call('GET', '/api/v12176/verify/decisions', null, SH);
    const b1c = await call('GET', '/api/v12176/verify/count', null, SH);
    check('B1 a fresh instance whose first load hits the pool guard: 503 "busy, try again" (Retry-After 5), never 500; the soft badge stays 200 ok:false', b1.status === 503 && b1.body.busy === true && b1.body.code === 'VERIFY_BUSY_V12181' && /busy — try again/i.test(b1.body.error) && b1.headers['retry-after'] === '5' && b1d.status === 503 && b1c.status === 200 && b1c.body.ok === false, JSON.stringify([b1.status, b1.body, b1d.status, b1c.status, b1c.body]));
    mode = 'ok'; sqlLog.length = 0;
    const d = await call('GET', '/api/v12176/verify/decisions', null, SH);
    const l = await call('GET', '/api/v12176/verify/list?category=REAL_CONFLICT', null, SH);
    const askC4 = ((d.body && d.body.ask) || []).find((x) => x.id === 'C4') || {};
    const askC2 = ((d.body && d.body.ask) || []).find((x) => x.id === 'C2') || {};
    check('B2 decision cards carry the comparison: "this entry" = the held Q-1, "clashes with" = the live Q-2, amount differs (₹1,000 vs ₹5,000)', d.status === 200 && askC4.compare && askC4.compare.a.id === 'Q-1' && askC4.compare.b.id === 'Q-2' && askC4.compare.differ.includes('Amount') && /amount \(₹1,000 vs ₹5,000\)/.test(askC4.compare.summaryEn) && askC4.compare.a.open.primary.kind === 'DETAILS' && askC4.compare.b.open.primary.kind === 'FORM', JSON.stringify(askC4).slice(0, 600));
    const rcRow = askC2.compare && askC2.compare.rows.find((r) => r.key === 'receiptNo');
    check('B3 two live entries, nothing proves it either way: entered by differs; the receipt no. is on one entry only (RB-1 vs —, not compared); R-2 has a receipt on file → its receipt row opens in Submitted Forms', askC2.compare && askC2.compare.differ.join() === 'Entered by' && rcRow && rcRow.a === 'RB-1' && rcRow.b === '—' && rcRow.same === null && askC2.compare.b.open.more.some((m) => m.kind === 'RECEIPT' && m.id === 'R-2') && askC2.compare.a.open.more.some((m) => m.kind === 'RECEIPT' && m.id === 'R-1'), JSON.stringify(askC2.compare || {}).slice(0, 500));
    const l0 = ((l.body && l.body.items) || []).find((x) => x.id === 'C2') || {};
    check('B4 list cards carry it too, with the ₹ effect of "same money" vs "two real payments"', l.status === 200 && l0.compare && l0.compare.a.id === 'R-1' && l0.compare.b.id === 'R-2' && /drop by ₹5,000/.test(l0.compare.effect.sameMoney) && /Nothing changes/.test(l0.compare.effect.twoPayments), JSON.stringify(l0).slice(0, 500));
    check('B5 the GET routes wrote nothing (no INSERT / UPDATE / DELETE)', !sqlLog.some((s) => /^\s*(INSERT|UPDATE|DELETE)\b/i.test(s)), sqlLog.filter((s) => /^\s*(INSERT|UPDATE|DELETE)/i.test(s)).join(' | '));
    mode = 'busy'; shift = 20000; unhandled = 0;   // item cache (15 s) expired, classification (10 min) still fresh
    const s1 = await call('GET', '/api/v12176/verify/list?category=REAL_CONFLICT', null, SH);
    const s2 = await call('GET', '/api/v12176/verify/decisions', null, SH);
    await tick();
    check('B6 while a refresh runs into a busy pool, the last good rows are served (200, same cards), and the failed refresh is handled (no unhandled rejection)', s1.status === 200 && s1.body.items.length === l.body.items.length && s1.body.items.length >= 1 && s2.status === 200 && s2.body.ask.length === d.body.ask.length && unhandled === 0, JSON.stringify([s1.status, s2.status, unhandled]));
    shift = 11 * 60 * 1000;
    const s3 = await call('GET', '/api/v12176/verify/categories', null, SH);
    await tick();
    check('B7 the classification (10 min) is also served stale while its refresh fails — still 200, no unhandled rejection', s3.status === 200 && s3.body.total === 2 && unhandled === 0, JSON.stringify([s3.status, unhandled]));
    mode = 'ok'; shift = 12 * 60 * 1000;
    await call('GET', '/api/v12176/verify/categories', null, SH); await tick();
    const dec = await call('POST', '/api/v12176/verify/decide', { id: 'C2', decision: 'DUPLICATE', note: 'same receipt' }, SH);
    mode = 'busy';
    const s4 = await call('GET', '/api/v12176/verify/list?category=REAL_CONFLICT&view=all', null, SH);
    mode = 'ok';
    const s5 = await call('GET', '/api/v12176/verify/list?category=REAL_CONFLICT&view=all', null, SH);
    const c2 = ((s5.body && s5.body.items) || []).find((x) => x.id === 'C2') || {};
    check('B8 after an answer the next load waits for fresh rows (no stale list without the answer): busy → 503, then 200 with the answer shown', dec.status === 200 && dec.body.saved === true && s4.status === 503 && s5.status === 200 && c2.answer && c2.answer.answer === 'NO', JSON.stringify([dec.body, s4.status, s5.status, c2.answer]));
    E.clearAllCacheV12176(); mode = 'boom';
    const s6 = await call('GET', '/api/v12176/verify/list?category=REAL_CONFLICT', null, SH);
    mode = 'ok';
    check('B9 any other error is still a 500 "could not load" (only a busy pool is 503)', s6.status === 500 && /could not load/.test(s6.body.error), JSON.stringify([s6.status, s6.body]));
    check('B10 busy detector: pool guard, connect timeout, statement timeout (57014) → busy; a SQL error / unique violation → not busy', E.isPoolBusyErrorV12181(new Error('PG_POOL_FAST_GUARD_V983_6500MS')) && E.isPoolBusyErrorV12181(new Error('timeout exceeded when trying to connect')) && E.isPoolBusyErrorV12181(Object.assign(new Error('canceling statement due to statement timeout'), { code: '57014' })) && !E.isPoolBusyErrorV12181(new Error('syntax error at or near')) && !E.isPoolBusyErrorV12181(Object.assign(new Error('duplicate key'), { code: '23505' })) && !E.isPoolBusyErrorV12181(null));
    const cc = await call('GET', '/api/v12176/verify/count', null, 'counselor.t@example.com');
    const cd = await call('GET', '/api/v12176/verify/decisions', null, 'counselor.t@example.com');
    const pd = await call('GET', '/api/v12176/verify/list', null, 'palak.t@example.com');
    const md = await call('GET', '/api/v12176/verify/decisions', null, 'monika.t@example.com');
    const an = await call('GET', '/api/v12176/verify/decisions', null, '');
    check('B11 who sees Verify is unchanged: counselor / other Accounts 403 (badge has:false), Sub-Admin and Shankar 200, signed out 401', cc.body.has === false && cd.status === 403 && pd.status === 403 && md.status === 200 && an.status === 401, JSON.stringify([cc.body, cd.status, pd.status, md.status, an.status]));
    const baseEng = (() => { try { return execFileSync('git', ['show', BASE + ':portal/server/samyak_v12176_verify_engine.js'], { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 26 }); } catch (_e) { return ''; } })();
    const fnOf = (src, name) => { const i = src.indexOf('function ' + name); return i < 0 ? '' : src.slice(i, src.indexOf('\n}\n', i)); };
    check('B12 the viewer rule (Shankar, Sub-Admins Monika / Meghna, CMD) and the decide / answer writes are byte-identical to v12.1.79', baseEng && fnOf(baseEng, 'viewerV12176(') === fnOf(engSrc, 'viewerV12176(') && fnOf(baseEng, 'isShankarV12176(') === fnOf(engSrc, 'isShankarV12176(') && (baseEng.match(/INSERT INTO [a-z_0-9]+/g) || []).join() === (engSrc.match(/INSERT INTO [a-z_0-9]+/g) || []).join());
  } finally {
    Date.now = realNow;
    srv.close();
  }

  console.log('[C] Client');
  {
    const calls = { jump: [], s360: [], fetch: [], toast: [], nav: [] };
    const fakeEl = () => ({ remove() {}, setAttribute() {}, getAttribute() { return null; }, appendChild() {}, classList: { add() {}, toggle() {} }, style: { setProperty() {} }, querySelector() { return null; }, querySelectorAll() { return []; }, addEventListener() {} });
    const STATE = { v751: { subFormsFilter: { window: 'LAST_30D_AND_UNSETTLED', formType: 'ALL', branch: 'BRAND_OWNED_27', q: '', page: 3 }, expandedFormId: '' }, v760: { subFormsSubTag: 'NEW' } };
    const doc = { body: Object.assign(fakeEl(), { getAttribute: () => 'authenticated', contains: () => true }), head: fakeEl(), documentElement: Object.assign(fakeEl(), { classList: { contains: () => false } }), getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], createElement: fakeEl, addEventListener() {}, removeEventListener() {} };
    const win = {
      STATE, matchMedia: () => ({ matches: false }), innerWidth: 1440,
      jumpAndResolveV760: (t, s, id) => { calls.jump.push([t, s, id]); return Promise.resolve(); },
      openStudent360ModalV12144: (id) => { calls.s360.push(id); return Promise.resolve(); },
      navV700: (t, s) => { calls.nav.push([t, s]); },
      showToastV700: (m) => { calls.toast.push(m); }
    };
    const sandbox = { window: win, document: doc, sessionStorage: { getItem() { return '1'; }, setItem() {} }, setInterval() {}, setTimeout, fetch: (u) => { calls.fetch.push(u); return new Promise(() => {}); }, getComputedStyle: () => ({ position: 'static' }), console };
    win.window = win;
    let loadErr = '';
    try { vm.runInNewContext(cliSrc, sandbox, { filename: 'samyak-v12176-verify.js' }); } catch (e) { loadErr = e.message; }
    const api = win.SamyakV12176 || {};
    const ctx = ctxOf([form('DUE-1', { payload_json: { receiptNo: 'RB-11' } }), form('DUE-2', { submitted_by: 'Meena', payload_json: { receiptNo: 'RB-12' }, settlement_status: HELD })], { receiptNos: new Set(['DUE-1']) });
    const cmp = C.verifyCompareV12181(item('I1', 'DUE-2', 'DUE-1'), ctx);
    const html = typeof api._compareHtml === 'function' ? api._compareHtml(cmp, 'd:I1', 'list') : '';
    check('C1 the client loads and renders the card: summary (English + Hindi), two-column table (yellow rows = differ), both IDs as buttons (↗ open / ▾ details), ₹ effect, student + receipt links', !loadErr && /What differs: receipt no\. \(RB-12 vs RB-11\)/.test(html) && /अलग: रसीद नं\./.test(html) && (html.match(/class="is-diff"/g) || []).length === 2 && /data-s181-open="DETAILS" data-s181-id="DUE-2"/.test(html) && /data-s181-open="FORM" data-s181-id="DUE-1"/.test(html) && /data-s181-open="RECEIPT" data-s181-id="DUE-1"/.test(html) && /data-s181-open="STUDENT" data-s181-id="2612-100"/.test(html) && /If they are the same money:/.test(html) && /If they are two real payments:/.test(html), loadErr || html.slice(0, 600));
    const host = { hidden: true, innerHTML: '', attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, getAttribute(k) { return this.attrs[k] || null; } };
    const wrap = { getAttribute: (k) => (k === 'data-s181-cmp' ? 'd:I1' : null), querySelector: () => host };
    const click = (kind, id) => api._onEntryClick({ preventDefault() {}, target: { closest: (sel) => (sel === '[data-s181-open]' ? { getAttribute: (k) => (k === 'data-s181-open' ? kind : id), closest: () => wrap } : null) } });
    click('FORM', 'DUE-1');
    const sf = STATE.v751.subFormsFilter;
    check('C2 tapping a live entry ID opens Students → Submitted Forms searched by that ID (all dates, all branches, page 1) and expanded — via the existing jumpAndResolveV760', calls.jump.length === 1 && calls.jump[0].join('|') === 'STUDENTS|SUBMITTED_FORMS|DUE-1' && sf.q === 'DUE-1' && sf.window === 'ALL' && sf.branch === 'ALL' && sf.page === 1 && STATE.v751.expandedFormId === 'DUE-1' && STATE.v760.subFormsSubTag === 'ALL' && /Opened DUE-1/.test(calls.toast[0] || ''), JSON.stringify([calls.jump, sf, calls.toast]));
    click('STUDENT', '2612-100');
    click('RECEIPT', 'DUE-1');
    check('C3 a student ID opens Student 360 (openStudent360ModalV12144); a receipt opens its row in Submitted Forms (the 🧾 button is there) — no digital-receipt route is fetched', calls.s360.join() === '2612-100' && calls.jump.length === 2 && calls.jump[1][2] === 'DUE-1' && !calls.fetch.some((u) => /\/api\/v12132\/receipts|verify-receipt/.test(String(u))), JSON.stringify(calls));
    click('DETAILS', 'DUE-2');
    check('C4 a held entry shows its full details in the card, read-only, and says why (not listed in Submitted Forms)', host.hidden === false && /Held entries are not listed in Submitted Forms/.test(host.innerHTML) && /Counted in totals now\?/.test(host.innerHTML) && /RB-12/.test(host.innerHTML) && calls.jump.length === 2, host.innerHTML.slice(0, 300));
    const fetched = (cliSrc.match(/api\('(GET|POST)', '([^'?]+)/g) || []).map((m) => m.replace(/^api\('(GET|POST)', '/, ''));
    check('C5 the client calls no new data route (only the existing Verify routes + the duplicate-admission check) and never the paused receipt routes or the official-receipt renderer', fetched.length > 0 && fetched.every((u) => /^\/api\/v12176\/(verify\/|admission-dup-check)/.test(u)) && !/\/api\/v12132\/receipts|verify-receipt|openOfficialFeeReceiptV830/.test(cliSrc), fetched.join(', '));
    const boot = JSON.parse(read(path.join(V260, 'samyak-bundles-v12154.json')));
    const bundled = read(path.join(V260, boot.boot.file));
    let bundleOk = false;
    try { execFileSync(process.execPath, [path.join(PORTAL, 'scripts', 'build_boot_bundles_v12154.js'), '--check'], { cwd: PORTAL, stdio: 'pipe' }); bundleOk = true; } catch (_e) { bundleOk = false; }
    check('C6 the boot bundle was rebuilt with this client (carries data-s181-open; build --check clean)', bundled.includes('data-s181-open') && bundled.includes('jumpAndResolveV760') && bundleOk);
  }

  console.log('[E] Staff blockers TKT-2026-1218 ("can\'t click any button" on Submitted Forms) / TKT-2026-1216 ("don\'t show what I can\'t verify")');
  {
    const ticks = []; const winListeners = {}; const appended = []; const stored = []; const navCalls = [];
    const fakeEl = () => ({ id: '', remove() {}, setAttribute() {}, getAttribute() { return null; }, appendChild() {}, classList: { add() {}, toggle() {} }, style: { setProperty() {} }, querySelector() { return null; }, querySelectorAll() { return []; }, addEventListener() {}, set innerHTML(_v) {}, get innerHTML() { return ''; } });
    const body = Object.assign(fakeEl(), { getAttribute: () => 'authenticated', contains: () => true, appendChild: (el) => { appended.push(el && el.id); } });
    const doc = { body, head: fakeEl(), documentElement: Object.assign(fakeEl(), { classList: { contains: () => false } }), getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], createElement: fakeEl, addEventListener() {}, removeEventListener() {} };
    const origNav = function (t, sub) { navCalls.push([t, sub]); return 'navigated'; };
    origNav.__s167 = true;   // another module's marker (v12.1.67 re-hooks navV700 on a timer)
    const win = { matchMedia: () => ({ matches: false }), innerWidth: 1440, navV700: origNav, addEventListener: (ev, fn) => { (winListeners[ev] = winListeners[ev] || []).push(fn); } };
    const sandbox = {
      window: win, document: doc, console, setTimeout, getComputedStyle: () => ({ position: 'static' }),
      sessionStorage: { getItem() { return null; }, setItem(k) { stored.push(k); } },
      setInterval: (fn) => { ticks.push(fn); },
      fetch: (u) => Promise.resolve({ status: 200, ok: true, json: () => Promise.resolve(/verify\/count/.test(String(u)) ? { ok: true, has: true, pending: 3, isCmd: false, role: 'Sub-Admin' } : { ok: false }) })
    };
    win.window = win;
    let err = '';
    try { vm.runInNewContext(cliSrc, sandbox, { filename: 'samyak-v12176-verify.js' }); } catch (e) { err = e.message; }
    const api = win.SamyakV12176 || {}; const st = api._state || {};
    try { ticks[0](); } catch (e) { err = err || e.message; }
    await new Promise((r) => setTimeout(r, 30));
    const refreshSrc = cliSrc.slice(cliSrc.indexOf('function refreshCount'), cliSrc.indexOf('function pin()'));
    check('E1 Verify never opens by itself: the count (3 waiting) arrives, the pin + badge are kept, but no panel opens and no once-per-session key is stored', !err && st.has === true && st.pending === 3 && st.on === false && !appended.includes('s176Tab') && stored.length === 0 && !/openTab\(/.test(refreshSrc) && !/s176AutoOpened/.test(cliSrc), err || JSON.stringify({ on: st.on, has: st.has, pending: st.pending, appended, stored }));
    st.on = true; (winListeners.hashchange || []).forEach((fn) => fn());
    const afterHash = st.on;
    st.on = true; (winListeners.popstate || []).forEach((fn) => fn());
    const afterPop = st.on;
    check('E2 any route change closes the panel: hashchange and popstate (e.g. #/students/submitted_forms)', (winListeners.hashchange || []).length === 1 && (winListeners.popstate || []).length === 1 && afterHash === false && afterPop === false, JSON.stringify({ afterHash, afterPop }));
    st.on = true;
    const r = typeof win.navV700 === 'function' ? win.navV700('STUDENTS', 'SUBMITTED_FORMS') : null;
    check('E3 every window.navV700 call closes it too, then navigates as before (result passed through); other modules\' markers kept so nobody re-wraps in a loop', win.navV700 !== origNav && win.navV700.__s181CloseVerify === true && win.navV700.__s167 === true && st.on === false && r === 'navigated' && navCalls.length === 1 && navCalls[0].join('|') === 'STUDENTS|SUBMITTED_FORMS', JSON.stringify({ on: st.on, r, navCalls }));
    const cats = [{ key: 'PROVEN_DUPLICATE', weCloseIt: true }, { key: 'PARTNER_JV', weCloseIt: true }, { key: 'RELEASE', weCloseIt: true }, { key: 'REAL_CONFLICT', weCloseIt: false }];
    const sub = typeof api._visibleCats === 'function' ? api._visibleCats({ isCmd: false, categories: cats }).map((c) => c.key) : [];
    const cmd = typeof api._visibleCats === 'function' ? api._visibleCats({ isCmd: true, categories: cats }).map((c) => c.key) : [];
    check('E4 Shankar / Sub-Admins no longer see the evidence groups only the CMD can act on (no disabled "CMD decides" cards); the CMD still sees all four', sub.join() === 'REAL_CONFLICT' && cmd.length === 4, JSON.stringify({ sub, cmd }));
    const tabs = typeof api._tabsHtml === 'function' ? api._tabsHtml({ tabs: [{ tab: 'NEW', count: 2 }, { tab: 'DUE', count: 0 }, { tab: 'HISAB', count: 1 }] }) : '';
    check('E5 empty tabs are not shown (no disabled 0-item buttons): New (2) and Hisab (1) only', /New \(2\)/.test(tabs) && /Hisab \(1\)/.test(tabs) && !/Due|Expense|Custodian|Bank/.test(tabs) && !/disabled/.test(tabs) && !/\(0\)/.test(tabs), tabs);
    check('E6 who sees / answers Verify is unchanged (server viewer rule byte-identical — B12 — and the pin still needs has:true from the count route)', /!signedIn\(\) \|\| !V\.has/.test(cliSrc) && /\/api\/v12176\/verify\/count/.test(cliSrc));
  }

  console.log('[D] Invariants');
  const diff = (paths) => { try { return execFileSync('git', ['diff', BASE, '--'].concat(paths), { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 26 }); } catch (_e) { return ''; } };
  const addedLines = (txt) => txt.split('\n').filter((x) => x.startsWith('+') && !x.startsWith('+++')).join('\n');
  const codeAdded = addedLines(diff(['portal/server/samyak_v12176_verify_engine.js', 'portal/public/portal-cdn/v260/samyak-v12176-verify.js'])) + '\n' + cardsSrc;
  check('D1 no new DB write anywhere in the change (no INSERT / UPDATE / DELETE / DDL added)', !/\b(INSERT\s+INTO|UPDATE\s+[a-z_0-9]+\s+SET|DELETE\s+FROM|CREATE\s+TABLE|ALTER\s+TABLE|TRUNCATE|DROP\s+(TABLE|VIEW|INDEX))\b/i.test(codeAdded));
  check('D2 the money switches stay untouched (SAMYAK_V12176_SETTLE_WRITES / SAMYAK_V12176_AUTO_VERIFY_TWINS never assigned) and are OFF / preview here', !/SAMYAK_V12176_(SETTLE_WRITES|AUTO_VERIFY_TWINS)['"\]]*\s*=[^=]/.test(codeAdded) && !/process\.env\[[^\]]+\]\s*=[^=]/.test(codeAdded) && process.env.SAMYAK_V12176_SETTLE_WRITES === undefined && require(path.join(SERVER, 'samyak_v12176_verify_evidence_engine.js')).autoVerifyModeV12176() === 'preview');
  const gasDiff = (() => { try { return execFileSync('git', ['diff', '--name-only', BASE, '--', 'gas', 'portal/gas'], { cwd: REPO, encoding: 'utf8' }).trim(); } catch (_e) { return 'ERR'; } })();
  check('D3 GAS @352 frozen; the digital fee receipt pause untouched; no CMD address or secret literal added', gasDiff === '' && !/SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED/.test(codeAdded) && !codeAdded.includes(CMD_LOCAL + AT) && !/(sk-[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)/.test(codeAdded), gasDiff);
  const bible = read(path.join(REPO, 'docs', 'SAMYAK_PORTAL_BIBLE.md'));
  const reg = read(path.join(REPO, 'docs', 'VALIDATIONS_AND_RULES_REGISTRY.md'));
  const bi = bible.indexOf('### 2.55 `v12.1.81` Verify cards say what differs + open the entry (Gate 200)');
  const ri = reg.indexOf('## 60. v12.1.81');
  check('D4 docs in the same change: Bible §2.55 after §2.53, Registry §60 after §58, both naming the module and Gate 200', bi > bible.indexOf('### 2.53 `v12.1.79`') && bible.indexOf('### 2.53 `v12.1.79`') > 0 && ri > reg.indexOf('## 58. v12.1.79') && reg.indexOf('## 58. v12.1.79') > 0 && /samyak_v12181_verify_cards\.js/.test(bible.slice(bi, bi + 6000)) && /VERIFY_BUSY_V12181/.test(reg.slice(ri, ri + 8000)));
  check('D5 version constants: module v12.1.81 / Gate 200; client exposes VER181', C.VER_V12181 === 'v12.1.81' && C.GATE_V12181 === 200 && /VER181: 'v12\.1\.81'/.test(cliSrc));

  console.log(`\nGate 200: ${pass}/${pass + fail} passed`);
  if (fail) { console.log('FAILED: ' + failures.join(' | ')); process.exit(1); }
  process.exit(0);
})().catch((e) => { console.error('Gate 200 crashed:', e && e.stack); process.exit(1); });
