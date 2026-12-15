'use strict';
/**
 * ============================================================================
 * GATE 152 — v12.1.43 ADMIN PENDING · ONBOARDING GATES · CLOSED-BRANCH CERTS ·
 *            ZERO SALARY LEAK · UNIVERSITY FEE TRUTH
 * ============================================================================
 * 152.a Monika: Sub-Admin, BO Gate 1, Partner approve/override, Closed BO cert → Monika, zero salary leak
 * 152.b Priyanka: Partner-only onboarding + Closed Partner cert; 403 on Brand-Owned / Arpita JV / salary
 * 152.c Rakesh: Brand-Owned Gate 2 only (Gate 1 first), 403 on Non-BO
 * 152.d Closed-branch pre-submission validation (enrolment, dues, course, branch status)
 * 152.e MBA (Manipal University Jaipur) SMYK-478 = ₹1,80,000; University courses never in Govt pill
 * Runs offline (mock pool), no network, no live DB.
 * ============================================================================
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const http = require('http');
const express = require('../node_modules/express');

const eng = require('../server/samyak_v12143_admin_pending_onboarding_certs_engine');
const v700 = require('../server/samyak_v700_apple_os_engine');

const ROOT = path.resolve(__dirname, '..');
const MONIKA = eng.MONIKA_EMAIL_V12143;
const PRIYANKA = eng.PRIYANKA_EMAIL_V12143;
const RAKESH = eng.RAKESH_EMAIL_V12143;

const BO_BRANCH = 'RJ - Jaipur - Mansarovar';
const PARTNER_BRANCH = 'MP - Jabalpur - Napier Town';
const ARPITA_BRANCH = 'DL - Delhi - Dwarka';

function mockPool() {
  const onboarding = [
    { onboarding_id: 'ONB-BO-1', email: 'bo1@example.com', full_name: 'Bo Staff', role_name: 'Counselor', home_branch: BO_BRANCH, monthly_salary_rs: 18000, approval_status: 'PENDING_HR_APPROVAL', created_at: '2026-12-14' },
    { onboarding_id: 'ONB-PT-1', email: 'pt1@example.com', full_name: 'Partner Staff', role_name: 'Faculty', home_branch: PARTNER_BRANCH, monthly_salary_rs: 12000, approval_status: 'PENDING_HR_APPROVAL', created_at: '2026-12-14' },
    { onboarding_id: 'ONB-AR-1', email: 'ar1@example.com', full_name: 'Arpita Staff', role_name: 'Counselor', home_branch: ARPITA_BRANCH, monthly_salary_rs: 15000, approval_status: 'PENDING_HR_APPROVAL', created_at: '2026-12-14' }
  ];
  const gates = [];
  const writes = [];
  return {
    writes,
    gates,
    async query(sql, params = []) {
      const q = String(sql);
      if (/^\s*CREATE/i.test(q)) return { rows: [] };
      if (/FROM samyak_staff_onboarding_v710 WHERE onboarding_id = \$1/i.test(q)) return { rows: onboarding.filter(r => r.onboarding_id === params[0]) };
      if (/FROM samyak_staff_onboarding_v710/i.test(q)) return { rows: onboarding.slice() };
      if (/SELECT onboarding_id, gate, decision, actor_email/i.test(q)) return { rows: gates.filter(g => (params[0] || []).includes(g.onboarding_id)) };
      if (/SELECT gate, decision FROM samyak_onboarding_gates_v12143/i.test(q)) return { rows: gates.filter(g => g.onboarding_id === params[0]) };
      if (/INSERT INTO samyak_onboarding_gates_v12143/i.test(q)) { gates.push({ onboarding_id: params[0], gate: params[1], decision: params[2], actor_email: params[3] }); writes.push(q); return { rows: [] }; }
      if (/^\s*(UPDATE|INSERT)/i.test(q)) { writes.push(q); return { rows: [] }; }
      return { rows: [] }; // approvals / certs / partner master: empty in this suite
    }
  };
}

async function withServer(pool, fn) {
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => { req.samyakVerifiedEmail = String(req.headers['x-test-auth'] || ''); next(); });
  app.use(eng.createSalaryStripMiddlewareV12143());
  eng.mountV12143AdminPendingRoutes(app, { getPool: () => pool, getEnv: () => ({ CF_ORIGIN_SECRET: 'test-origin-key' }), samyakV700: v700 });
  app.get('/api/test/salary-echo', (_req, res) => res.json({ ok: true, staff: [{ name: 'X', monthlySalaryRs: 25000, ctc: 300000, nested: { payroll_pool: 'A', baseSalary: 1 } }], canSeeSalaryFigures: true, totalFeeRs: 5000 }));
  const server = http.createServer(app);
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const call = async (method, url, email, body, headers = {}) => {
    const res = await fetch(`http://127.0.0.1:${port}${url}`, {
      method, headers: Object.assign({ 'Content-Type': 'application/json', 'x-test-auth': email || '' }, headers),
      body: body ? JSON.stringify(body) : undefined
    });
    return { status: res.status, body: await res.json().catch(() => ({})) };
  };
  try { return await fn(call); } finally { server.close(); }
}

(async () => {
  console.log('\n=== GATE 152 (v12.1.43 ADMIN PENDING · ONBOARDING GATES · CLOSED-BRANCH CERTS · SALARY STRIP · UNIVERSITY FEES) ===');

  // Branch classification ground truth used by every check below.
  assert.strictEqual(eng.classifyBranchV12143(BO_BRANCH, { samyakV700: v700 }), 'BRAND_OWNED');
  assert.strictEqual(eng.classifyBranchV12143(PARTNER_BRANCH, { samyakV700: v700 }), 'PARTNER');
  assert.strictEqual(eng.classifyBranchV12143(ARPITA_BRANCH, { samyakV700: v700 }), 'ARPITA_JV');

  // ---------------------------------------------------------------- 152.a Monika
  {
    const viewer = eng.resolveViewerV12143({ samyakVerifiedEmail: MONIKA, headers: {} }, { samyakV700: v700 });
    assert.ok(viewer && viewer.isMonika && viewer.isSubAdmin, '152.a Monika resolves as Sub-Admin');
    assert.strictEqual(viewer.canSeeSalary, false, '152.a Monika never sees salary');
    assert.deepStrictEqual(eng.allowedGatesV12143(viewer, 'BRAND_OWNED'), ['GATE1'], '152.a Monika = BO Gate 1 only');
    assert.ok(eng.allowedGatesV12143(viewer, 'PARTNER').includes('OVERRIDE') && eng.allowedGatesV12143(viewer, 'PARTNER').includes('L1'), '152.a Monika approves/overrides Partner');
    const r = eng.decideCertRouteV12143({ checks: [{ key: 'ENROLMENT_MATCH', pass: true }], branchClass: 'BRAND_OWNED', branchClosed: true, branchLabel: BO_BRANCH });
    assert.strictEqual(r.owner, MONIKA, '152.a Closed Brand-Owned cert → Monika');
    assert.strictEqual(r.badge, 'Closed Branch — HO Validation');

    await withServer(mockPool(), async (call) => {
      const q = await call('GET', '/api/v12143/onboarding/queue', MONIKA);
      assert.strictEqual(q.status, 200, '152.a Monika queue 200');
      assert.strictEqual(q.body.items.length, 3, '152.a Monika sees BO + Partner + Arpita submissions');
      assert.ok(!/salary|ctc|payroll/i.test(JSON.stringify(q.body)), '152.a zero salary keys in Monika onboarding payload');
      const echo = await call('GET', '/api/test/salary-echo', MONIKA);
      assert.ok(!/salary|ctc|payroll/i.test(JSON.stringify(echo.body).replace(/canSeeSalaryFigures/g, '')), '152.a salary strip removes compensation keys on any /api/ JSON');
      assert.strictEqual(echo.body.canSeeSalaryFigures, false);
      assert.strictEqual(echo.body.totalFeeRs, 5000, '152.a student fee keys are untouched');
      const g2 = await call('POST', '/api/v12143/onboarding/act', MONIKA, { onboardingId: 'ONB-BO-1', gate: 'GATE2', decision: 'APPROVE' });
      assert.strictEqual(g2.status, 403, '152.a Monika cannot act on BO Gate 2');
      const g1 = await call('POST', '/api/v12143/onboarding/act', MONIKA, { onboardingId: 'ONB-BO-1', gate: 'GATE1', decision: 'APPROVE' });
      assert.strictEqual(g1.status, 200, '152.a Monika approves BO Gate 1');
      const ap = await call('GET', '/api/v12143/admin-pending', MONIKA);
      assert.strictEqual(ap.status, 200, '152.a Admin Pending visible to Monika');
      assert.ok(typeof ap.body.counts.total === 'number');
    });
    console.log('  ✅ 152.a Monika: Sub-Admin, BO Gate 1, Partner override, Closed BO cert → Monika, zero salary leak');
  }

  // ---------------------------------------------------------------- 152.b Priyanka
  {
    const viewer = eng.resolveViewerV12143({ samyakVerifiedEmail: PRIYANKA, headers: {} }, { samyakV700: v700 });
    assert.ok(viewer && viewer.isPriyanka && !viewer.isSubAdmin && !viewer.canSeeSalary);
    assert.strictEqual(eng.canViewerSeeClassV12143(viewer, 'PARTNER'), true);
    assert.strictEqual(eng.canViewerSeeClassV12143(viewer, 'BRAND_OWNED'), false, '152.b Priyanka blind to Brand-Owned');
    assert.strictEqual(eng.canViewerSeeClassV12143(viewer, 'ARPITA_JV'), false, '152.b Priyanka blind to Arpita JV');
    assert.deepStrictEqual(eng.allowedGatesV12143(viewer, 'BRAND_OWNED'), []);
    assert.deepStrictEqual(eng.allowedGatesV12143(viewer, 'ARPITA_JV'), []);
    assert.deepStrictEqual(eng.allowedGatesV12143(viewer, 'PARTNER'), ['L1']);
    const r = eng.decideCertRouteV12143({ checks: [{ key: 'ENROLMENT_MATCH', pass: true }], branchClass: 'PARTNER', branchClosed: true, branchLabel: PARTNER_BRANCH });
    assert.strictEqual(r.owner, PRIYANKA, '152.b Closed Partner cert → Priyanka');

    await withServer(mockPool(), async (call) => {
      const q = await call('GET', '/api/v12143/onboarding/queue', PRIYANKA);
      assert.strictEqual(q.status, 200);
      assert.deepStrictEqual(q.body.items.map(x => x.onboardingId), ['ONB-PT-1'], '152.b Priyanka sees Partner rows only');
      assert.ok(!/salary|ctc|payroll/i.test(JSON.stringify(q.body)), '152.b zero salary keys for Priyanka');
      const bo = await call('POST', '/api/v12143/onboarding/act', PRIYANKA, { onboardingId: 'ONB-BO-1', gate: 'L1', decision: 'APPROVE' });
      assert.strictEqual(bo.status, 403, '152.b Priyanka 403 on Brand-Owned');
      const ar = await call('POST', '/api/v12143/onboarding/act', PRIYANKA, { onboardingId: 'ONB-AR-1', gate: 'L1', decision: 'APPROVE' });
      assert.strictEqual(ar.status, 403, '152.b Priyanka 403 on Arpita JV');
      const pt = await call('POST', '/api/v12143/onboarding/act', PRIYANKA, { onboardingId: 'ONB-PT-1', gate: 'L1', decision: 'APPROVE' });
      assert.strictEqual(pt.status, 200, '152.b Priyanka L1-approves Partner');
      assert.strictEqual(pt.body.approvalStatus, 'APPROVED_ACTIVE');
      const echo = await call('GET', '/api/test/salary-echo', PRIYANKA);
      assert.ok(!/monthlySalaryRs|ctc|payroll|baseSalary/.test(JSON.stringify(echo.body)), '152.b salary strip for Priyanka');
    });
    console.log('  ✅ 152.b Priyanka: Partner-only L1 + Closed Partner cert; 403 on Brand-Owned / Arpita JV / salary');
  }

  // ---------------------------------------------------------------- 152.c Rakesh
  {
    const viewer = eng.resolveViewerV12143({ samyakVerifiedEmail: RAKESH, headers: {} }, { samyakV700: v700 });
    assert.ok(viewer && viewer.isRakesh && viewer.canSeeSalary);
    assert.deepStrictEqual(eng.allowedGatesV12143(viewer, 'BRAND_OWNED'), ['GATE2']);
    assert.deepStrictEqual(eng.allowedGatesV12143(viewer, 'PARTNER'), []);
    await withServer(mockPool(), async (call) => {
      const q = await call('GET', '/api/v12143/onboarding/queue', RAKESH);
      assert.deepStrictEqual(q.body.items.map(x => x.onboardingId), ['ONB-BO-1'], '152.c Rakesh sees Brand-Owned only');
      const early = await call('POST', '/api/v12143/onboarding/act', RAKESH, { onboardingId: 'ONB-BO-1', gate: 'GATE2', decision: 'APPROVE' });
      assert.strictEqual(early.status, 409, '152.c Gate 2 blocked until Gate 1');
      const pt = await call('POST', '/api/v12143/onboarding/act', RAKESH, { onboardingId: 'ONB-PT-1', gate: 'L1', decision: 'APPROVE' });
      assert.strictEqual(pt.status, 403, '152.c Rakesh 403 on Non-BO');
      await call('POST', '/api/v12143/onboarding/act', MONIKA, { onboardingId: 'ONB-BO-1', gate: 'GATE1', decision: 'APPROVE' });
      const ok = await call('POST', '/api/v12143/onboarding/act', RAKESH, { onboardingId: 'ONB-BO-1', gate: 'GATE2', decision: 'APPROVE' });
      assert.strictEqual(ok.status, 200, '152.c Rakesh Gate 2 after Gate 1');
      assert.strictEqual(ok.body.approvalStatus, 'APPROVED_ACTIVE');
    });
    console.log('  ✅ 152.c Rakesh: Brand-Owned Gate 2 only (after Gate 1); Non-BO 403');
  }

  // ---------------------------------------------------------------- 152.d validation
  {
    const adm = { enrollment_id: '2611-21602', student_name: 'Aaryan Sharma', mobile_last4: '1234', course_name: 'Spoken English', status: 'ACTIVE', balance_due: 0 };
    const app = { studentId: '2611-21602', fullName: 'Aaryan', phone: '9000001234', courseName: 'Spoken English Advanced' };
    const allPass = eng.evaluateCertChecksV12143(app, adm, 0);
    assert.ok(allPass.every(c => c.pass), '152.d clean application passes all checks');
    const dues = eng.evaluateCertChecksV12143(app, adm, 2000);
    assert.strictEqual(dues.find(c => c.key === 'DUES_CLEARED').pass, false, '152.d pending dues fail DUES_CLEARED');
    const wrongCourse = eng.evaluateCertChecksV12143(Object.assign({}, app, { courseName: 'Tally Prime' }), adm, 0);
    assert.strictEqual(wrongCourse.find(c => c.key === 'COURSE_MATCH').pass, false, '152.d course mismatch fails');
    const missing = eng.evaluateCertChecksV12143(app, null, null);
    assert.strictEqual(missing[0].pass, false, '152.d unknown enrolment fails');
    assert.strictEqual(eng.decideCertRouteV12143({ checks: missing, branchClass: 'PARTNER', branchClosed: false }).status, 'HELD_VALIDATION');
    assert.strictEqual(eng.decideCertRouteV12143({ checks: allPass, branchClass: 'PARTNER', branchClosed: false, branchLabel: PARTNER_BRANCH }).status, 'PENDING_BRANCH_VERIFICATION');
    assert.strictEqual(eng.decideCertRouteV12143({ checks: allPass, branchClass: 'PARTNER', branchClosed: true }).status, 'HO_VALIDATION_CLOSED_BRANCH', '152.d closed branch always held for HO');
    await withServer(mockPool(), async (call) => {
      const noKey = await call('POST', '/api/v1219/public/cert-application', '', { studentId: 'X123', fullName: 'A', phone: '9000001234', courseName: 'C' });
      assert.strictEqual(noKey.status, 403, '152.d website intake needs origin key');
      const bad = await call('POST', '/api/v1219/public/cert-application', '', { studentId: 'X1', fullName: '', phone: '12', courseName: '' }, { 'x-samyak-origin-key': 'test-origin-key' });
      assert.strictEqual(bad.status, 400, '152.d website intake validates input');
    });
    const wsPath = path.join(process.env.HOME || '', 'SamyakWebsite', 'src', 'pages', 'api', 'apply-certificate.ts');
    if (fs.existsSync(wsPath)) {
      const ws = fs.readFileSync(wsPath, 'utf8');
      assert.ok(!/script\.google\.com/.test(ws), '152.d website certificate form never posts to GAS');
      assert.ok(/\/api\/v1219\/public\/cert-application/.test(ws), '152.d website posts to Portal intake');
    }
    console.log('  ✅ 152.d Closed-branch pre-submission validation (enrolment, mobile, dues, course, branch status)');
  }

  // ---------------------------------------------------------------- 152.e fees
  {
    const cat = v700.buildColorCodedFeesCatalogV700(new Map(), null);
    const items = cat.courses || cat.items || [];
    const mba = items.find(x => x.code === 'SMYK-478');
    assert.ok(mba, '152.e SMYK-478 present');
    assert.strictEqual(mba.metroFeeRs, 180000, '152.e MBA Manipal metro = ₹1,80,000');
    assert.strictEqual(mba.nonMetroFeeRs, 180000, '152.e MBA Manipal non-metro = ₹1,80,000');
    const expect = { 'SMYK-479': 158000, 'SMYK-480': 108000, 'SMYK-481': 80000, 'SMYK-482': 99000, 'SMYK-483': 139500, 'SMYK-484': 139500, 'SMYK-485': 120000 };
    for (const [code, fee] of Object.entries(expect)) {
      const it = items.find(x => x.code === code);
      assert.ok(it && it.metroFeeRs === fee, `152.e ${code} = ₹${fee}`);
    }
    const uni = items.filter(x => /manipal|vgu distance|ugc entitled/i.test(x.name));
    assert.ok(uni.length >= 8 && uni.every(x => x.fieldGroup === 'University & Distance' && !x.isGovtCourse), '152.e University courses never in Govt pill');
    assert.strictEqual(v700.parseFeeNumV734('1,80,000 (45000/- x 4 Sem)'), 180000, '152.e Indian-comma parse');
    assert.strictEqual(v700.parseFeeNumV734('₹1,39,500'), 139500);
    const seed = JSON.parse(fs.readFileSync(path.join(ROOT, 'server', 'seed_fees_v259.json'), 'utf8'));
    assert.strictEqual(seed.courses.find(c => c.code === 'SMYK-478').metro, 180000, '152.e seed SMYK-478 fixed');
    const ui = fs.readFileSync(path.join(ROOT, 'public', 'portal-cdn', 'v260', 'samyak-v700-apple-os.js'), 'utf8');
    assert.ok(/isGlobalSearch12143/.test(ui) && /'University & Distance'/.test(ui), '152.e global search resets pill to All + University pill');
    assert.ok(/__unmaskTimersV12143/.test(ui), '152.e phone unmask shows number with countdown');
    console.log('  ✅ 152.e MBA (Manipal University Jaipur) = ₹1,80,000; Distance fees match; University ≠ Govt');
  }

  console.log('\n🟢 GATE 152 PASSED\n');
  process.exit(0);
})().catch((e) => {
  console.error('\n🔴 GATE 152 FAILED:', e && e.message);
  process.exit(1);
});
