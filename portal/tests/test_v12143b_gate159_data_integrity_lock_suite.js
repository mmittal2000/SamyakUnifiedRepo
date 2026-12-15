'use strict';
/**
 * GATE 159 — v12.1.43b P0 Data Integrity Lock (offline: mock pool, no network, no DB).
 *  159.1 STEP 1 Sheet→PG reverse overwrites OFF by default; legacy form webhook / sync trigger → 403 LEGACY_FORM_RETIRED;
 *        every sheet caller passes fromSheet; rich-cert + admissions sheet sync locked (forward-only stage / skipped).
 *  159.2 STEP 2 custodian RBAC: Admin + Accounts see all; designated custodian sees own only; Counselor / Partner →
 *        403 on custodian endpoints and amounts stripped elsewhere (hidePanels); writes never turned into 403.
 *  159.3 STEP 3 canonical overlay: Students Table == Student 360° for 2612-23633 (TKT-1059/1060); honesty badges
 *        (⚠️ Fee Missing / ⚠️ Overpaid / Audit) server + client; certificate course never a placeholder (409).
 *  159.4 STEP 4 hard write gates: fee ≤ 0 / placeholder name / duplicate UTR / duplicate receipt → 400; probes exempt;
 *        corrections cannot zero a fee or set a placeholder course / name; PG guard trigger DDL shape.
 *  159.5 STEP 6 invariants on /api/health/parity + revenue-parity (5 keys), admin-only status routes, cache-busters.
 */
process.env.DISABLE_BG_WORKERS = '1';
const fs = require('fs');
const path = require('path');
const http = require('http');
const express = require('../node_modules/express');

const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const eng = require('../server/samyak_v12143b_data_integrity_lock_engine');
const ledger = require('../server/samyak_v12119_canonical_student_fee_ledger_engine');
const capstone = require('../server/samyak_v12116_capstone_os_engine');
const v760 = require('../server/samyak_v760_rbac_isolation_certs_and_sync_engine');

let passes = 0;
let fails = 0;
const ok = (cond, label) => { console.log((cond ? 'PASS ' : 'FAIL ') + label); if (cond) passes++; else fails++; };

// ---- identities (synthetic; custodian address comes from the live custodian config, never printed) ----
const ADMIN = 'gate159-admin@test.local';
const ACCOUNTS = 'gate159-accounts@test.local';
const COUNSELOR = 'gate159-counselor@test.local';
const PARTNER = 'gate159-partner@test.local';
const CUSTODIAN = capstone.DESIGNATED_CUSTODIANS_V12116.zahid.emails[0];
const stubV700 = {
  classifyViewerAccessV700(asEmail) {
    const e = String(asEmail || '').toLowerCase();
    if (e === ADMIN) return { email: e, isAdmin: true };
    if (e === ACCOUNTS) return { email: e, isAccounts: true };
    if (e === PARTNER) return { email: e, isAdmin: true, isPartner: true };
    return { email: e };
  }
};

async function withServer(build, fn) {
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => { req.samyakVerifiedEmail = String(req.headers['x-test-auth'] || ''); next(); });
  build(app);
  const server = http.createServer(app);
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const call = async (method, url, email, body) => {
    const res = await fetch(`http://127.0.0.1:${port}${url}`, {
      method, headers: { 'Content-Type': 'application/json', 'x-test-auth': email || '' }, body: body ? JSON.stringify(body) : undefined
    });
    const text = await res.text();
    let json = {};
    try { json = JSON.parse(text); } catch (_e) {}
    return { status: res.status, body: json, text };
  };
  try { return await fn(call); } finally { server.close(); }
}

// ---- canonical ledger stub (what v_canonical_student_fee_ledger returns) ----
const N = (id) => (typeof ledger.normalizeEnrollmentIdV12119 === 'function' ? ledger.normalizeEnrollmentIdV12119(id) : String(id).toUpperCase());
const LEDGER_ROWS = {
  '2612-23633': { enrolmentId: '2612-23633', studentName: 'Diksha Mahawar', totalFeeRs: 3500, feesPaidRs: 3500, balanceDueRs: 0, course: 'Basic Computer & MS Office' },
  '2612-22550': { enrolmentId: '2612-22550', studentName: 'Vanshika Khatri', totalFeeRs: 0, feesPaidRs: 0, balanceDueRs: 0, course: 'Imported' },
  '2611-21659': { enrolmentId: '2611-21659', studentName: 'Overpaid Row', totalFeeRs: 6000, feesPaidRs: 12000, balanceDueRs: 0, course: 'Tally with GST' },
  '2606-21780': { enrolmentId: '2606-21780', studentName: 'Devilal', totalFeeRs: 9000, feesPaidRs: 9000, balanceDueRs: 0, course: 'Samyak' }
};
ledger.getCanonicalStudentFeeMapV12119 = async (_pool, ids) => {
  const m = new Map();
  for (const id of ids) { const r = LEDGER_ROWS[String(id).toUpperCase()]; if (r) m.set(N(id), Object.assign({}, r)); }
  return m;
};
function overlayPool() {
  return {
    async query(sql) {
      const q = String(sql);
      if (/FROM mumbai_certificates_v34/i.test(q)) return { rows: [{ eid: '2606-21780', course: 'Tally with GST' }] };
      return { rows: [] };
    }
  };
}

(async () => {
  console.log('\n=== GATE 159 (v12.1.43b P0 DATA INTEGRITY LOCK) ===');

  // ------------------------------------------------------------------ 159.1 STEP 1
  ok(eng.isSheetToPgReverseSyncEnabledV12143b() === false, '159.1a Sheet→PG reverse overwrite is OFF by default (SAMYAK_SHEET_TO_PG_REVERSE_SYNC unset)');
  ok(eng.isLegacyFormWebhookEnabledV12143b() === false, '159.1b legacy Google Form webhook is OFF by default');
  const lr = eng.legacyFormRetiredPayloadV12143b('test');
  ok(lr && lr.code === 'LEGACY_FORM_RETIRED' && lr.ok === false, '159.1c LEGACY_FORM_RETIRED payload shape');
  const s1218 = read('server/samyak_v1218_canonical_ssot_sync_engine.js');
  const whIdx = s1218.indexOf("'/api/v1218/sync/sheet-webhook'");
  const whSeg = s1218.slice(whIdx, whIdx + 1500);
  ok(whIdx > 0 && /isLegacyFormWebhookEnabledV12143b\(\)/.test(whSeg) && /status\(403\)/.test(whSeg) && /legacyFormRetiredPayloadV12143b|LEGACY_FORM_RETIRED/.test(whSeg),
    '159.1d /api/v1218/sync/sheet-webhook → 403 LEGACY_FORM_RETIRED before any write');
  const trIdx = s1218.indexOf("'/api/v1218/sync/trigger'");
  const trSeg = s1218.slice(trIdx, trIdx + 1800);
  ok(trIdx > 0 && /samyakVerifiedEmail/.test(trSeg) && !/req\.body\.email|req\.query\.email|req\.body && req\.body\.email/.test(trSeg),
    '159.1e /api/v1218/sync/trigger identity = verified cookie only (no body / query email spoof)');
  const fromSheetCalls = (s1218.match(/fromSheet: true/g) || []).length;
  ok(fromSheetCalls >= 6, `159.1f all sheet callers mark fromSheet (found ${fromSheetCalls})`);
  ok(/isSheetSourcedLockedV12143b/.test(s1218) && /sheetGuardExistingRowV12143b/.test(s1218), '159.1g existing PG rows are never overwritten from a sheet (cert / lead / receipt upserts)');
  const um = read('server/unified_master_v44.js');
  ok(/legacyAdmissionSheetSyncSkipped/.test(um) && /isSheetToPgReverseSyncEnabledV12143b/.test(um), '159.1h periodic Admissions sheet→PG sync skipped unless reverse sync re-enabled');
  ok(/samyak\.integrity_override/.test(um), '159.1i approved FEES_NEW delete runs with the scoped integrity override');
  const hy = read('server/mumbai_v34_hybrid_engine.js');
  ok(/certSheetLockedV12143b/.test(hy) && /stageFromSheetV12143b/.test(hy), '159.1j rich certificate sheet sync is insert-new + forward-only stage');

  // ------------------------------------------------------------------ 159.2 STEP 2 custodian RBAC
  const CASH_SUMMARY = { ok: true, totalCashRs: 500, custodianSummary: { ZAHID: { balanceRs: 155890 }, ANKIT: { balanceRs: 30830 } }, custodians: [{ key: 'ZAHID', balanceRs: 155890 }, { key: 'ANKIT', balanceRs: 30830 }] };
  await withServer((app) => {
    app.use(eng.createCustodianRbacMiddlewareV12143b({ samyakV700: stubV700 }));
    app.get('/api/v12132/cash/summary', (_req, res) => res.json(JSON.parse(JSON.stringify(CASH_SUMMARY))));
    app.get('/api/v12116/forms/custodian-balances', (_req, res) => res.json(JSON.parse(JSON.stringify(CASH_SUMMARY))));
    app.post('/api/v12116/forms/custodian-settle', (_req, res) => res.json({ ok: true, saved: true }));
    mountRoutes(app);
  }, async (call) => {
    for (const [who, label] of [[ADMIN, 'Admin'], [ACCOUNTS, 'Accounts']]) {
      const a = await call('GET', '/api/v12132/cash/summary', who);
      ok(a.status === 200 && a.body.custodianSummary && a.body.custodianSummary.ANKIT && a.body.custodians.length === 2 && !a.body.custodianRbacV12143b,
        `159.2a ${label} sees ALL custodian balances`);
    }
    const cu = await call('GET', '/api/v12132/cash/summary', CUSTODIAN);
    ok(cu.status === 200 && cu.body.custodianSummary && cu.body.custodianSummary.ZAHID && !cu.body.custodianSummary.ANKIT
      && cu.body.custodians.length === 1 && cu.body.custodians[0].key === 'ZAHID' && cu.body.custodianRbacV12143b && cu.body.custodianRbacV12143b.scope === 'OWN',
      '159.2b designated custodian sees ONLY own balance / ledger');
    for (const [who, label] of [[COUNSELOR, 'Counselor'], [PARTNER, 'Partner (even with admin flag)'], ['', 'anonymous']]) {
      const s = await call('GET', '/api/v12132/cash/summary', who);
      ok(s.status === 200 && !('custodianSummary' in s.body) && !('custodians' in s.body) && !/155890|30830/.test(s.text)
        && s.body.custodianRbacV12143b && s.body.custodianRbacV12143b.hidePanels === true,
        `159.2c ${label}: custodian amounts stripped + hidePanels on cash surfaces`);
      const f = await call('GET', '/api/v12116/forms/custodian-balances', who);
      ok(f.status === 403 && f.body.code === 'CUSTODIAN_RBAC_403' && !/155890/.test(f.text), `159.2d ${label}: 403 CUSTODIAN_RBAC_403 on custodian endpoint`);
    }
    const w = await call('POST', '/api/v12116/forms/custodian-settle', COUNSELOR, { x: 1 });
    ok(w.status === 200 && w.body.saved === true, '159.2e a write the route accepted is never re-labelled 403');
    const st = await call('GET', '/api/v12143b/integrity/status', COUNSELOR);
    const st2 = await call('GET', '/api/v12143b/integrity/student/2612-23633', CUSTODIAN);
    ok(st.status === 403 && st2.status === 403, '159.2f /api/v12143b/integrity/* is admin-only (Counselor / custodian 403)');
  });
  const cl = eng.classifyCustodianViewerV12143b({ samyakVerifiedEmail: '', headers: { 'x-samyak-user': ADMIN } }, stubV700);
  ok(cl.cls === 'NONE', '159.2g no verified cookie identity → NONE (x-samyak-user header alone never grants FULL)');
  const v700c = read('public/portal-cdn/v260/samyak-v700-apple-os.js');
  ok(/data-custodian-rbac-v12143b/.test(v700c) && /\[data-custodian-card\]/.test(v700c), '159.2h client hides custodian panels when the server marks the response stripped');

  // ------------------------------------------------------------------ 159.3 STEP 3 canonical overlay
  const pool = overlayPool();
  await withServer((app) => {
    app.use(eng.createCanonicalOverlayMiddlewareV12143b(() => pool));
    app.get('/api/v70/students', (_req, res) => res.json({ ok: true, items: [
      { enrolmentId: '2612-23633', studentName: 'Diksha Mahawar', course: 'Basic Computers', totalFeeRs: 1500, paidFeeRs: 0, balanceDueRs: 1500 },
      { enrolmentId: '2612-22550', studentName: 'Vanshika Khatri', course: 'Imported', totalFeeRs: 0, paidFeeRs: 0, balanceDueRs: 0 },
      { enrolmentId: '2611-21659', studentName: 'Overpaid Row', course: 'Tally', totalFeeRs: 6000, paidFeeRs: 12000, balanceDueRs: 0 }
    ] }));
    app.get('/api/v83/student-360/:id', (req, res) => res.json({ ok: true,
      student: { enrolmentId: req.params.id, studentName: 'Diksha Mahawar', course: 'Professional Course', totalFeeRs: 1500, paidFeeRs: 1500, balanceDueRs: 0 },
      stages7: [{ key: 'FIRST_FEE_VERIFIED' }, { key: 'MID_50_FEE_GATE' }, { key: 'COMPLETION_100', done: true }] }));
    app.get('/api/v735/certificates', (_req, res) => res.json({ ok: true, items: [
      { enrolmentId: '2606-21780', course: 'Samyak', totalFeeRs: 9000 },
      { enrolmentId: '2612-23633', course: 'MS Office Certificate', totalFeeRs: 1500 }
    ] }));
  }, async (call) => {
    const t = await call('GET', '/api/v70/students', ADMIN);
    const h = await call('GET', '/api/v83/student-360/2612-23633', ADMIN);
    const tr = (t.body.items || []).find((x) => x.enrolmentId === '2612-23633') || {};
    const hs = h.body.student || {};
    ok(tr.course === hs.course && tr.totalFeeRs === hs.totalFeeRs && tr.paidFeeRs === hs.paidFeeRs && tr.balanceDueRs === hs.balanceDueRs
      && tr.course === 'Basic Computer & MS Office' && tr.totalFeeRs === 3500 && tr.paidFeeRs === 3500,
      `159.3a 2612-23633 identical on Students Table and Student 360° (${tr.course} ₹${tr.totalFeeRs}/₹${tr.paidFeeRs})`);
    ok(tr.canonicalSource && hs.canonicalSource && h.body.canonicalOverlayV12143b && t.body.canonicalOverlayV12143b, '159.3b both surfaces stamped with the canonical v12119 ledger source');
    const z = (t.body.items || []).find((x) => x.enrolmentId === '2612-22550') || {};
    ok(z.feeIntegrity === 'FEE_MISSING' && z.feeIntegrityLabel === '⚠️ Fee Missing' && z.feeClear === false && z.course === '⚠️ Course Missing',
      '159.3c fee ≤ 0 → ⚠️ Fee Missing (never ✓ ₹0 Due); placeholder course → ⚠️ Course Missing');
    const o = (t.body.items || []).find((x) => x.enrolmentId === '2611-21659') || {};
    ok(o.feeIntegrity === 'OVERPAID_AUDIT' && o.feeIntegrityLabel === '⚠️ Overpaid / Audit', '159.3d paid > total → ⚠️ Overpaid / Audit');
    const st = h.body.stages7 || [];
    ok(st.find((s) => s.key === 'FIRST_FEE_VERIFIED').done === true && /3,500/.test(st.find((s) => s.key === 'FIRST_FEE_VERIFIED').detail), '159.3e 360° stage tracker re-derived from the canonical ledger');
    const c = await call('GET', '/api/v735/certificates', ADMIN);
    const cd = (c.body.items || []).find((x) => x.enrolmentId === '2606-21780') || {};
    const cx = (c.body.items || []).find((x) => x.enrolmentId === '2612-23633') || {};
    ok(cd.course === 'Tally with GST' && cx.course === 'MS Office Certificate', '159.3f cert list: placeholder course replaced (TKT-1059 Devilal → Tally with GST); official titles kept');
  });
  const rc = await eng.resolveCanonicalCertCourseV12143b(pool, { enrollmentId: '2606-21780', certCourse: 'Samyak', rowJson: {} });
  ok(rc.course === 'Tally with GST', `159.3g certificate PDF course resolver → "${rc.course}" (never "Training in Samyak")`);
  const rn = await eng.resolveCanonicalCertCourseV12143b(pool, { enrollmentId: '2612-22550', certCourse: 'Regular', rowJson: {} });
  const p409 = eng.courseMissing409PayloadV12143b('2612-22550');
  ok(rn.course === '' && p409.code === 'COURSE_NAME_MISSING', '159.3h no real course → 409 COURSE_NAME_MISSING (PDF refuses to print a placeholder)');
  const s735 = read('server/samyak_v735_forms_certs_phones_engine.js');
  ok((s735.match(/resolveCanonicalCertCourseV12143b/g) || []).length >= 2 && (s735.match(/courseMissing409PayloadV12143b/g) || []).length >= 2, '159.3i render + pdf routes both use the canonical resolver / 409');
  const g1 = v760.evaluateStrict5CertificateGatesV760({ stage: 'HOLD', course: 'Samyak', officialCertCourse: '' }, { totalFeeRs: 0, balanceDueRs: 0 });
  ok(g1.feeMissing === true && g1.courseMissing === true && g1.all5Passed === false && g1.failedReasons.some((r) => /Fee Missing/.test(r)) && g1.failedReasons.some((r) => /Course name missing/.test(r)),
    '159.3j v760 5-gate: ₹0 fee + placeholder course → not issuable, honest reasons');
  const g2 = v760.evaluateStrict5CertificateGatesV760({ stage: 'HOLD', course: 'Tally with GST' }, { totalFeeRs: 9000, balanceDueRs: 0 });
  ok(g2.feeMissing === false && g2.courseMissing === false && g2.officialCertCourse !== 'Basic Computers', '159.3k v760: real course + fee → no false flags, no "Basic Computers" default');
  ok(/smykFeeBadgeV12143b\(s\) \|\| '✓ ₹0 Due'/.test(v700c) && /smykFeeBadgeV12143b\(s\) \|\| '✓ ₹0'/.test(v700c) && /'FEE_MISSING'/.test(v700c) && /!g5\.feeMissing/.test(v700c) && /!g5\.courseMissing/.test(v700c),
    '159.3l client: Students Table / 360 / cert queue never render a green ₹0 when fee missing or overpaid');
  const vm = require('vm');
  const ctx = { window: {}, document: { addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; }, createElement() { return { style: {} }; }, head: { appendChild() {} }, body: { setAttribute() {} } } };
  try {
    const flagSrc = v700c.slice(v700c.indexOf('window.smykFeeFlagV12143b = function'), v700c.indexOf('// v12.1.43 P0-3'));
    vm.runInNewContext(flagSrc, ctx);
    ok(/Fee Missing/.test(ctx.window.smykFeeBadgeV12143b({ totalFeeRs: 0, paidFeeRs: 1500 })) && /Overpaid/.test(ctx.window.smykFeeBadgeV12143b({ totalFeeRs: 1500, paidFeeRs: 3000 }))
      && ctx.window.smykFeeBadgeV12143b({ totalFeeRs: 3500, paidFeeRs: 3500 }) === '' && ctx.window.smykFeeBadgeV12143b({ feeIntegrity: 'OK', totalFeeRs: 0 }) === '',
      '159.3m client badge helper: Fee Missing / Overpaid / OK (server flag wins)');
  } catch (e) { ok(false, '159.3m client badge helper evaluates: ' + e.message); }

  // ------------------------------------------------------------------ 159.4 STEP 4 write gates
  ok(eng.validateAdmissionWriteV12143b({ studentName: 'Asha Verma', totalFeeRs: 0 }).code === 'ADMISSION_TOTAL_FEE_REQUIRED', '159.4a total fee 0 → 400 ADMISSION_TOTAL_FEE_REQUIRED');
  ok(eng.validateAdmissionWriteV12143b({ studentName: 'Asha Verma' }).code === 'ADMISSION_TOTAL_FEE_REQUIRED', '159.4b missing fee → 400');
  ok(eng.validateAdmissionWriteV12143b({ studentName: 'Student', totalFeeRs: 5000 }).code === 'ADMISSION_STUDENT_NAME_REQUIRED'
    && eng.validateAdmissionWriteV12143b({ studentName: 'Portal Entry', totalFeeRs: 5000 }).code === 'ADMISSION_STUDENT_NAME_REQUIRED'
    && eng.validateAdmissionWriteV12143b({ studentName: '  ', totalFeeRs: 5000 }).code === 'ADMISSION_STUDENT_NAME_REQUIRED', '159.4c blank / placeholder name → 400 ADMISSION_STUDENT_NAME_REQUIRED');
  ok(eng.validateAdmissionWriteV12143b({ payload: { studentName: 'Asha Verma', netTotalFeeRs: '₹12,000' } }).ok === true, '159.4d real name + ₹ fee passes');
  const dupPool = {
    async query(sql, params) {
      const q = String(sql);
      if (/utr_number/.test(q) && params[0] === 'UTR6447123456') return { rows: [{ receipt_no: 'DUE_-119258-9530', enrollment_id: '2612-22534' }] };
      if (/UPPER\(TRIM\(receipt_no\)\)/.test(q) && String(params[0]).toUpperCase() === 'RCPT-0375' && params[2] === 'rj - jaipur - mansarovar') return { rows: [{ receipt_no: 'RCPT-0375', enrollment_id: '2612-21788' }] };
      return { rows: [] };
    }
  };
  ok((await eng.findDuplicateReceiptOrUtrV12143b(dupPool, { utr: 'UTR6447123456', mode: 'UPI', enrollmentId: '2612-23633' })).kind === 'UTR', '159.4e duplicate UTR detected');
  ok((await eng.findDuplicateReceiptOrUtrV12143b(dupPool, { utr: 'UTR6447123456', mode: 'Cash', enrollmentId: '2612-23633' })) === null, '159.4f cash mode never UTR-matched');
  ok((await eng.findDuplicateReceiptOrUtrV12143b(dupPool, { receiptNo: 'RCPT-0375', branch: 'RJ - Jaipur - Mansarovar' })).kind === 'RECEIPT_NO'
    && (await eng.findDuplicateReceiptOrUtrV12143b(dupPool, { receiptNo: 'RCPT-0375', branch: 'MP - Jabalpur - Napier Town' })) === null, '159.4g receipt no duplicate only within same branch / student');
  await withServer((app) => {
    app.use(eng.createAdmissionWriteGateMiddlewareV12143b(() => dupPool));
    app.post('/api/v735/forms/submit', (_req, res) => res.json({ ok: true, saved: true }));
    app.post('/api/v1215/forms/new-admission', (_req, res) => res.json({ ok: true, saved: true }));
  }, async (call) => {
    const a = await call('POST', '/api/v735/forms/submit', ADMIN, { formType: 'NEW_ADMISSION', payload: { studentName: 'Asha Verma', netTotalFeeRs: 0 } });
    ok(a.status === 400 && a.body.code === 'ADMISSION_TOTAL_FEE_REQUIRED', '159.4h POST v735 NEW_ADMISSION fee 0 → HTTP 400');
    const b = await call('POST', '/api/v1215/forms/new-admission', ADMIN, { studentName: 'Student', totalFeeRs: 9000 });
    ok(b.status === 400 && b.body.code === 'ADMISSION_STUDENT_NAME_REQUIRED', '159.4i POST v1215 new-admission placeholder name → HTTP 400');
    const d = await call('POST', '/api/v735/forms/submit', ADMIN, { formType: 'NEW_ADMISSION', payload: { studentName: 'Asha Verma', netTotalFeeRs: 9000, utrNo: 'UTR6447123456', paymentMode: 'UPI', enrolmentId: '2612-23633' } });
    ok(d.status === 400 && d.body.code === 'DUPLICATE_UTR' && d.body.duplicateOf === 'DUE_-119258-9530', '159.4j duplicate UTR → HTTP 400 DUPLICATE_UTR');
    const g = await call('POST', '/api/v735/forms/submit', ADMIN, { formType: 'NEW_ADMISSION', payload: { studentName: 'Asha Verma', netTotalFeeRs: 9000, utrNo: 'UTR9999999999', paymentMode: 'UPI' } });
    ok(g.status === 200 && g.body.saved === true, '159.4k valid new admission passes through');
    const pr = await call('POST', '/api/v735/forms/submit', ADMIN, { formType: 'NEW_ADMISSION', payload: { studentName: 'Sanity Probe', netTotalFeeRs: 0, sanityDryRun: true } });
    ok(pr.status === 200, '159.4l sanity / dry-run probes exempt (no persistence path)');
    const due = await call('POST', '/api/v735/forms/submit', ADMIN, { formType: 'DUE_RECEIPT', payload: { studentName: 'Student', amountRs: 500 } });
    ok(due.status === 200, '159.4m non-admission forms untouched by the admission gate');
    const c1 = await call('POST', '/api/v735/forms/submit', ADMIN, { formType: 'DATA_FEE_CORRECTION', payload: { fieldLabel: 'Total Fee', newValue: '0' } });
    const c2 = await call('POST', '/api/v735/forms/submit', ADMIN, { formType: 'DATA_FEE_CORRECTION', payload: { fieldLabel: 'Course', newValue: 'Samyak' } });
    const c3 = await call('POST', '/api/v735/forms/submit', ADMIN, { formType: 'DATA_FEE_CORRECTION', payload: { fieldLabel: 'Student Name', newValue: 'Portal Entry' } });
    const c4 = await call('POST', '/api/v735/forms/submit', ADMIN, { formType: 'DATA_FEE_CORRECTION', payload: { fieldLabel: 'Discount', newValue: '0' } });
    ok(c1.body.code === 'CORRECTION_FEE_TO_ZERO_BLOCKED' && c2.body.code === 'CORRECTION_PLACEHOLDER_COURSE_BLOCKED' && c3.body.code === 'CORRECTION_PLACEHOLDER_NAME_BLOCKED' && c4.status === 200,
      '159.4n corrections cannot zero a fee or set a placeholder course / name (discount → 0 allowed)');
  });
  const ddl = eng.INTEGRITY_GUARD_DDL_V12143B;
  ok(/BEFORE UPDATE ON admissions/i.test(ddl) || /samyak_admissions_guard_v12143b/.test(ddl), '159.4o PG BEFORE UPDATE guard on admissions');
  ok(/gross_booked_fee/.test(ddl) && /discount_amount/.test(ddl) && /course_name/.test(ddl) && /student_name/.test(ddl) && /cert_course/.test(ddl) && /samyak\.integrity_override/.test(ddl)
    && /CANCEL\|VOID\|DROP\|REFUND/.test(ddl) && /samyak_integrity_blocked_writes_v12143b/.test(ddl),
    '159.4p guard restores fee / net / course / name (+ cert course) unless cancelled / refund or scoped override; every block logged');

  // ------------------------------------------------------------------ 159.5 STEP 6 invariants
  const invPool = {
    async query(sql) {
      const q = String(sql);
      if (/AS active_zero_fee/.test(q)) return { rows: [{ active_zero_fee: 0, paid_gt_net: 0, placeholder_name: 0, placeholder_course_26xx: 3, legacy_zero_fee: 16295 }] };
      return { rows: [{ n: 0 }] };
    }
  };
  await withServer((app) => {
    app.use(eng.createParityInvariantsMiddlewareV12143b(() => invPool));
    app.get('/api/health/parity', (_req, res) => res.json({ ok: true, parity: 'PASS' }));
    app.get('/api/health/revenue-parity', (_req, res) => res.json({ ok: true, pass: true, missingTotalRs: 0 }));
  }, async (call) => {
    for (const p of ['/api/health/parity', '/api/health/revenue-parity']) {
      const r = await call('GET', p, '');
      const inv = (r.body.integrityLockV12143b || {}).invariants || {};
      const keys = ['active_zero_fee_count', 'table_vs_360_mismatch_count', 'paid_gt_net_anomaly_count', 'placeholder_portal_entry_count', 'sheet_to_pg_reverse_sync_enabled'];
      ok(r.status === 200 && r.body.ok === true && keys.every((k) => k in inv) && inv.sheet_to_pg_reverse_sync_enabled === false && r.body.integrityLockV12143b.pass === true,
        `159.5a ${p} carries the 5 integrity invariants (legacy ok untouched)`);
    }
  });
  const idx = read('server/index.js');
  const order = ['createAdmissionWriteGateMiddlewareV12143b', 'createCustodianRbacMiddlewareV12143b', 'createParityInvariantsMiddlewareV12143b', 'createCanonicalOverlayMiddlewareV12143b', 'mountV12143bDataIntegrityLockRoutes'].map((k) => idx.indexOf(k));
  ok(order.every((i, n) => i > 0 && (n === 0 || i > order[n - 1])), '159.5b index.js mounts write gate → custodian RBAC → invariants → overlay → routes, in order');
  const firstRouteMount = Math.min(...['mountV700', 'samyakV700.mount', 'mountV1215'].map((k) => { const i = idx.indexOf(k); return i < 0 ? Infinity : i; }));
  ok(order[0] < firstRouteMount, '159.5c integrity middleware is mounted before the target route engines');
  ok(/p=158&q=159/.test(hy), '159.5d SSR v700 cache-buster bumped (q=159, Gate 158 p=158 preserved)');

  console.log(`\nGATE 159: ${passes}/${passes + fails} PASS`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error('GATE 159 CRASH', e && e.stack); process.exit(1); });

function mountRoutes(app) {
  eng.mountV12143bDataIntegrityLockRoutes(app, { getPool: () => overlayPool(), samyakV700: stubV700 });
}
