'use strict';
/**
 * GATE 158 — v12.1.43 Monika & Priyanka Zero-Salary Onboarding Approval Console (offline: mock pool, no network, no DB).
 *  158.1 GET /api/v12143/onboarding/queue?scope=all returns decided rows too (All / Pending / Approved pills).
 *  158.2 Monika: ALL Brand-Owned + Arpita JV + Partner rows; Gate 1 (BO) + Approve/Override (Partner); zero salary keys / ₹.
 *  158.3 Priyanka: Partner rows ONLY (0 Brand-Owned / 0 Arpita JV rows and counts, server-side); L1 only; 403 elsewhere.
 *  158.4 Explicit zero-salary projection strips salary / ctc / expected_salary / sheet_salary / salary_mismatch /
 *        salary_sheet_status / discrepancy keys and any ₹ text; Rakesh (salary viewer) keeps salary.
 *  158.5 Client console: exact Monika banner, 3 filter pills, live search, Gate 1 / Approve / Override / Partner L1 buttons,
 *        NO "Main Data & Salary Sheet Check" column and NO "Salary Sheet: YES/NO" text.
 *  158.6 v700 HR wiring: console only for Monika / Priyanka; CMD / Rakesh / Meghna / Shankar keep the v820 table + salary check.
 *  158.7 Ask Kanha clearance on the HR tab (STATUS & APPROVAL column); Priyanka My Actions → console modal; cache-busts.
 */
const fs = require('fs');
const path = require('path');
const http = require('http');
const vm = require('vm');
const express = require('../node_modules/express');

const ROOT = path.resolve(__dirname, '..');
const eng = require('../server/samyak_v12143_admin_pending_onboarding_certs_engine');
const v700 = require('../server/samyak_v700_apple_os_engine');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

let passes = 0;
let fails = 0;
const ok = (cond, label) => { console.log((cond ? 'PASS ' : 'FAIL ') + label); if (cond) passes++; else fails++; };

const MONIKA = eng.MONIKA_EMAIL_V12143;
const PRIYANKA = eng.PRIYANKA_EMAIL_V12143;
const RAKESH = eng.RAKESH_EMAIL_V12143;
const BO_BRANCH = 'RJ - Jaipur - Mansarovar';
const PARTNER_BRANCH = 'MP - Jabalpur - Napier Town';
const ARPITA_BRANCH = 'DL - Delhi - Dwarka';
const SAL_LEAK_RE = /salary|ctc|payroll|discrepan|mismatch|₹/i;

function mockPool() {
  const onboarding = [
    { onboarding_id: 'ONB-BO-1', email: 'bo1@example.com', full_name: 'Bo Pending', role_name: 'Counselor', home_branch: BO_BRANCH, monthly_salary_rs: 18000, slots_json: [{ salary: 1 }], approval_status: 'PENDING_HR_APPROVAL', created_at: '2026-12-14T05:00:00Z' },
    { onboarding_id: 'ONB-BO-2', email: 'bo2@example.com', full_name: 'Bo Approved', role_name: 'Faculty', home_branch: BO_BRANCH, monthly_salary_rs: 21000, approval_status: 'APPROVED_ACTIVE', created_at: '2026-12-10T05:00:00Z' },
    { onboarding_id: 'ONB-PT-1', email: 'pt1@example.com', full_name: 'Partner Pending', role_name: 'Faculty', home_branch: PARTNER_BRANCH, monthly_salary_rs: 12000, approval_status: 'PENDING_HR_APPROVAL', created_at: '2026-12-13T05:00:00Z' },
    { onboarding_id: 'ONB-PT-2', email: 'pt2@example.com', full_name: 'Partner Approved', role_name: 'Counselor', home_branch: PARTNER_BRANCH, monthly_salary_rs: 9000, approval_status: 'APPROVED_ACTIVE', created_at: '2026-12-09T05:00:00Z' },
    { onboarding_id: 'ONB-AR-1', email: 'ar1@example.com', full_name: 'Arpita Pending', role_name: 'Counselor', home_branch: ARPITA_BRANCH, monthly_salary_rs: 15000, approval_status: 'PENDING_HR_APPROVAL', created_at: '2026-12-12T05:00:00Z' }
  ];
  const gates = [];
  const sqls = [];
  return {
    sqls,
    gates,
    async query(sql, params = []) {
      const q = String(sql);
      sqls.push(q);
      if (/^\s*CREATE/i.test(q)) return { rows: [] };
      if (/FROM samyak_staff_onboarding_v710 WHERE onboarding_id = \$1/i.test(q)) return { rows: onboarding.filter(r => r.onboarding_id === params[0]) };
      if (/FROM samyak_staff_onboarding_v710/i.test(q)) {
        const pendingOnly = /approval_status ~\* '\^PENDING'/.test(q);
        return { rows: onboarding.filter(r => !pendingOnly || /^PENDING/.test(r.approval_status)) };
      }
      if (/SELECT onboarding_id, gate, decision, actor_email/i.test(q)) return { rows: gates.filter(g => (params[0] || []).includes(g.onboarding_id)) };
      if (/SELECT gate, decision FROM samyak_onboarding_gates_v12143/i.test(q)) return { rows: gates.filter(g => g.onboarding_id === params[0]) };
      if (/INSERT INTO samyak_onboarding_gates_v12143/i.test(q)) { gates.push({ onboarding_id: params[0], gate: params[1], decision: params[2], actor_email: params[3], note: params[4] }); return { rows: [] }; }
      if (/^\s*(UPDATE|INSERT)/i.test(q)) {
        if (/UPDATE samyak_staff_onboarding_v710 SET approval_status/i.test(q)) { const r = onboarding.find(x => x.onboarding_id === params[0]); if (r) r.approval_status = params[1]; }
        return { rows: [] };
      }
      return { rows: [] };
    }
  };
}

async function withServer(pool, fn) {
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => { req.samyakVerifiedEmail = String(req.headers['x-test-auth'] || ''); next(); });
  app.use(eng.createSalaryStripMiddlewareV12143());
  eng.mountV12143AdminPendingRoutes(app, { getPool: () => pool, getEnv: () => ({}), samyakV700: v700 });
  const server = http.createServer(app);
  await new Promise(r => server.listen(0, '127.0.0.1', r));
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

(async () => {
  console.log('\n=== GATE 158 (v12.1.43 MONIKA & PRIYANKA ZERO-SALARY ONBOARDING APPROVAL CONSOLE) ===');
  ok(eng.classifyBranchV12143(BO_BRANCH, { samyakV700: v700 }) === 'BRAND_OWNED' && eng.classifyBranchV12143(PARTNER_BRANCH, { samyakV700: v700 }) === 'PARTNER' && eng.classifyBranchV12143(ARPITA_BRANCH, { samyakV700: v700 }) === 'ARPITA_JV',
    '158.0 branch classification ground truth (BO / Partner / Arpita JV)');

  // ------------------------------------------------------------------ 158.1 + 158.2 Monika
  await withServer(mockPool(), async (call) => {
    const pend = await call('GET', '/api/v12143/onboarding/queue', MONIKA);
    const all = await call('GET', '/api/v12143/onboarding/queue?scope=all', MONIKA);
    ok(pend.status === 200 && pend.body.items.length === 3 && all.status === 200 && all.body.items.length === 5 && all.body.includeDecided === true,
      '158.1 default queue = pending only (back-compat); ?scope=all adds decided rows (5)');
    ok(all.body.viewerScope === 'SUB_ADMIN_ALL' && all.body.redactedView === true && ['BRAND_OWNED', 'ARPITA_JV', 'PARTNER'].every(c => all.body.items.some(x => x.branchClass === c)),
      '158.2a Monika sees ALL Brand-Owned + Arpita JV + Partner submissions (redactedView)');
    ok(!SAL_LEAK_RE.test(all.text) && !/"slots"/.test(all.text) && !/monthlySalary/i.test(all.text), '158.2b Monika payload: zero salary / CTC / payroll / mismatch keys and no ₹');
    const bo = all.body.items.find(x => x.onboardingId === 'ONB-BO-1');
    const pt = all.body.items.find(x => x.onboardingId === 'ONB-PT-1');
    ok(JSON.stringify(bo.actionableGates) === JSON.stringify(['GATE1']) && bo.nextGate === 'GATE1' && pt.actionableGates.includes('L1') && pt.actionableGates.includes('OVERRIDE'),
      '158.2c Monika actions: Brand-Owned Gate 1 only; Partner Approve (L1) + Override');
    const g1 = await call('POST', '/api/v12143/onboarding/act', MONIKA, { onboardingId: 'ONB-BO-1', gate: 'GATE1', decision: 'APPROVE' });
    const g2 = await call('POST', '/api/v12143/onboarding/act', MONIKA, { onboardingId: 'ONB-BO-1', gate: 'GATE2', decision: 'APPROVE' });
    const ov = await call('POST', '/api/v12143/onboarding/act', MONIKA, { onboardingId: 'ONB-PT-1', gate: 'OVERRIDE', decision: 'APPROVE' });
    ok(g1.status === 200 && g2.status === 403 && ov.status === 200 && ov.body.approvalStatus === 'APPROVED_ACTIVE', '158.2d Monika: Gate 1 approve 200, Gate 2 403 (Rakesh / CMD only), Partner override 200');
    const after = await call('GET', '/api/v12143/onboarding/queue?scope=all', MONIKA);
    const bo1 = after.body.items.find(x => x.onboardingId === 'ONB-BO-1');
    ok(bo1.nextGate === 'GATE2' && bo1.gates.GATE1 && bo1.gates.GATE1.decision === 'APPROVE', '158.2e after Gate 1 the BO row waits on HR Gate 2 (two-gate lock intact)');
  });

  // ------------------------------------------------------------------ 158.3 Priyanka
  await withServer(mockPool(), async (call) => {
    const all = await call('GET', '/api/v12143/onboarding/queue?scope=all', PRIYANKA);
    ok(all.status === 200 && all.body.viewerScope === 'PARTNER_L1' && all.body.items.length === 2 && all.body.items.every(x => x.branchClass === 'PARTNER'),
      '158.3a Priyanka sees Partner rows ONLY (2 of 5), server-side');
    ok(all.body.networkSplit.BRAND_OWNED === 0 && all.body.networkSplit.ARPITA_JV === 0 && all.body.networkSplit.PARTNER === 2 && !/ONB-BO-|ONB-AR-|Mansarovar|Dwarka/.test(all.text),
      '158.3b zero Brand-Owned / Arpita JV rows AND counts leak to Priyanka');
    ok(!SAL_LEAK_RE.test(all.text), '158.3c Priyanka payload: zero salary / ₹');
    const pt = all.body.items.find(x => x.onboardingId === 'ONB-PT-1');
    ok(JSON.stringify(pt.actionableGates) === JSON.stringify(['L1']), '158.3d Priyanka actions: Partner L1 only');
    const bo = await call('POST', '/api/v12143/onboarding/act', PRIYANKA, { onboardingId: 'ONB-BO-1', gate: 'L1', decision: 'APPROVE' });
    const ar = await call('POST', '/api/v12143/onboarding/act', PRIYANKA, { onboardingId: 'ONB-AR-1', gate: 'L1', decision: 'APPROVE' });
    const ovr = await call('POST', '/api/v12143/onboarding/act', PRIYANKA, { onboardingId: 'ONB-PT-1', gate: 'OVERRIDE', decision: 'APPROVE' });
    const l1 = await call('POST', '/api/v12143/onboarding/act', PRIYANKA, { onboardingId: 'ONB-PT-1', gate: 'L1', decision: 'APPROVE' });
    ok(bo.status === 403 && ar.status === 403 && ovr.status === 403 && l1.status === 200, '158.3e Priyanka: 403 on BO / Arpita JV / Override; Partner L1 approve 200');
  });

  // ------------------------------------------------------------------ 158.4 explicit projection + salary viewers intact
  const red = eng.redactZeroSalaryOnboardingV12143([{
    onboardingId: 'X', salary: 1, ctc: 2, expected_salary: 3, sheet_salary: 4, salary_mismatch: true, salary_sheet_status: 'YES', inSalarySheet: true,
    salaryVerification: 'MISMATCH', hasDiscrepancy: true, mismatchCodes: ['A'], monthlySalaryRs: 9, slots: [1], note: 'Form ₹18,000', gates: { L1: { note: 'ok ₹5', decision: 'APPROVE' } }, homeBranch: 'B'
  }])[0];
  ok(Object.keys(red).sort().join(',') === 'gates,homeBranch,note,onboardingId' && red.note === '' && red.gates.L1.note === '' && red.gates.L1.decision === 'APPROVE',
    '158.4a projection strips salary / ctc / expected_salary / sheet_salary / salary_mismatch / salary_sheet_status / discrepancy keys and ₹ text');
  ok(eng.isZeroSalaryConsoleViewerV12143({ isMonika: true }) && eng.isZeroSalaryConsoleViewerV12143({ isPriyanka: true }) && !eng.isZeroSalaryConsoleViewerV12143({ isRakesh: true }) && !eng.isZeroSalaryConsoleViewerV12143({ isCmd: true, isMonika: true }),
    '158.4b zero-salary projection applies to Monika / Priyanka only (never CMD / Rakesh)');
  await withServer(mockPool(), async (call) => {
    const rk = await call('GET', '/api/v12143/onboarding/queue?scope=all', RAKESH);
    ok(rk.status === 200 && rk.body.items.length > 0 && rk.body.items.every(x => x.branchClass === 'BRAND_OWNED') && rk.body.items.some(x => x.monthlySalaryRs === 18000) && rk.body.redactedView === false,
      '158.4c Rakesh (HR Gate 2) keeps Brand-Owned scope + salary figures (existing salary checks intact)');
    const anon = await call('GET', '/api/v12143/onboarding/queue?scope=all', '');
    const rand = await call('GET', '/api/v12143/onboarding/queue?scope=all', 'random.staff@example.com');
    ok(anon.status === 401 && rand.status === 403, '158.4d anonymous 401, unrelated staff 403');
  });

  // ------------------------------------------------------------------ 158.5 client console (vm sandbox)
  const AP = read('public/portal-cdn/v260/samyak-v12143-admin-pending.js');
  const listeners = {};
  const fakeDoc = {
    body: { classList: { toggle() {}, remove() {}, contains() { return false; } }, contains() { return true; }, appendChild() {} },
    head: { appendChild() {} }, documentElement: { appendChild() {} },
    createElement: () => ({ style: {}, setAttribute() {}, appendChild() {} }),
    addEventListener(k, f) { listeners[k] = f; }, querySelector() { return null; }, getElementById() { return null; }, activeElement: null
  };
  const sb = { STATE: { bootstrap: { viewer: { email: MONIKA } } }, addEventListener() {}, innerWidth: 1400, document: fakeDoc, requestAnimationFrame: () => 0, fetch: async () => ({ ok: true, json: async () => ({}) }), console, setTimeout, clearTimeout, Date, confirm: () => true, prompt: () => '' };
  sb.window = sb;
  vm.createContext(sb);
  vm.runInContext(AP, sb);
  const W = sb;
  ok(typeof W.renderOnboardingConsoleV12143 === 'function' && typeof W.openOnboardingConsoleV12143 === 'function' && W.isOnboardingConsoleViewerV12143() === true, '158.5a console API exported; Monika recognised as console viewer');
  W.STATE.bootstrap.viewer = { email: MONIKA, isEffectiveCmd: true };
  ok(W.isOnboardingConsoleViewerV12143() === false, '158.5b CMD (incl. View-As) never gets the reduced console');
  W.STATE.bootstrap.viewer = { email: 'rklodi95@gmail.com' };
  ok(W.isOnboardingConsoleViewerV12143() === false, '158.5c Rakesh / Meghna / Shankar keep the full v820 view');

  let monikaData;
  await withServer(mockPool(), async (call) => { monikaData = (await call('GET', '/api/v12143/onboarding/queue?scope=all', MONIKA)).body; });
  let priyankaData;
  await withServer(mockPool(), async (call) => { priyankaData = (await call('GET', '/api/v12143/onboarding/queue?scope=all', PRIYANKA)).body; });
  const host = { innerHTML: '' };
  W.STATE.bootstrap.viewer = { email: MONIKA };
  sb.fetch = async () => ({ ok: true, json: async () => monikaData });
  await W.renderOnboardingConsoleV12143(host);
  W.setOnbConsoleFilterV12143('filter', 'ALL');
  const htmlAll = host.innerHTML;
  ok(htmlAll.includes('Sub-Admin Onboarding Queue — Monika (Brand-Owned Gate 1 Portal Access + Partner Approve/Override · Zero Salary View)'), '158.5d exact Monika banner');
  ok(htmlAll.includes('All Submitted Forms (5)') && htmlAll.includes('⏳ Pending Verification (3)') && htmlAll.includes('✅ Approved (2)') && htmlAll.includes('id="smyk12143OnbSearch"'),
    '158.5e filter pills All Submitted Forms / Pending Verification / Approved + live search');
  ok(!/Salary Sheet|Main Data &amp; Salary|Main Data & Salary|SALARY SHEET|₹/i.test(htmlAll) && htmlAll.includes('Status &amp; Approval'),
    '158.5f NO "Main Data & Salary Sheet Check" column, NO "Salary Sheet: YES/NO", no ₹ — Status & Approval kept');
  ok(/data-smyk12143-onb-act="GATE1"[^>]*>✅ Gate 1 Approve \(Portal Access\)/.test(htmlAll) && /data-smyk12143-onb-act="L1"[^>]*>✅ Approve \(Partner\)/.test(htmlAll) && /data-smyk12143-onb-act="OVERRIDE"[^>]*>⚡ Override Approve/.test(htmlAll),
    '158.5g Monika buttons: Gate 1 Approve (BO) + Approve / Override (Partner)');
  W.setOnbConsoleFilterV12143('filter', 'APPROVED');
  const htmlAp = host.innerHTML;
  W.setOnbConsoleFilterV12143('filter', 'ALL');
  W.setOnbConsoleFilterV12143('q', 'jabalpur');
  const htmlQ = host.innerHTML;
  ok((htmlAp.match(/data-smyk12143-onb-row=/g) || []).length === 2 && !/data-smyk12143-onb-act/.test(htmlAp) && (htmlQ.match(/data-smyk12143-onb-row=/g) || []).length === 2,
    '158.5h Approved pill shows only decided rows (no action buttons); live search filters by branch');
  W.setOnbConsoleFilterV12143('q', '');
  W.STATE.bootstrap.viewer = { email: PRIYANKA };
  sb.fetch = async () => ({ ok: true, json: async () => priyankaData });
  await W.reloadOnbConsoleV12143(true);
  const htmlP = host.innerHTML;
  ok(htmlP.includes('Partner Onboarding Queue — Priyanka') && /data-smyk12143-onb-act="L1"[^>]*>✅ Partner L1 Approve/.test(htmlP) && !/OVERRIDE|Gate 1 Approve|Brand-Owned<|Arpita JV</.test(htmlP) && !/Salary Sheet|₹/.test(htmlP),
    '158.5i Priyanka console: Partner rows + Partner L1 Approve only, no salary text');

  // ------------------------------------------------------------------ 158.6 v700 wiring
  const V700 = read('public/portal-cdn/v260/samyak-v700-apple-os.js');
  ok(/const onbConsoleV12143 = Boolean\(!canSeeAll && typeof window\.isOnboardingConsoleViewerV12143 === 'function'/.test(V700) &&
     /else if \(sub === 'ONBOARDING_QUEUE' && onbConsoleV12143\) \{\s*tabBodyHtml = '<div id="smyk12143OnbConsoleHost"/.test(V700) &&
     /window\.renderOnboardingConsoleV12143\(onbHost\)/.test(V700),
    '158.6a HR → Onboarding renders the console for Monika / Priyanka (never when canSeeAllHr)');
  const v820Idx = V700.indexOf("else if (sub === 'ONBOARDING_QUEUE') {");
  const v820Body = V700.slice(v820Idx, V700.indexOf("else if (sub === 'CHANGE_REQUESTS')", v820Idx));
  ok(v820Idx > 0 && v820Body.includes('<th>Main Data &amp; Salary Sheet Check</th>') && v820Body.includes('Salary Sheet: <strong>') && v820Body.includes('approveOnboardingRecordV820'),
    '158.6b CMD / Rakesh / Meghna / Shankar keep the v820 table, Salary Sheet check & Approve & Merge (unchanged)');
  ok(/🪪 Onboarding Approvals/.test(V700), '158.6c Monika gets an "Onboarding Approvals" HR sub-tab');

  // ------------------------------------------------------------------ 158.7 Kanha + Priyanka entry + cache-bust
  ok(/KANHA_CLEAR_TABS_V12143 = \['STUDENTS', 'HR'\]/.test(AP) && /body\.smyk12143-hr-view #smyk700AppleOsStage \{ padding-right: 92px !important; \}/.test(AP) && /smyk12143-onb-status-col \{ min-width: 210px/.test(AP),
    '158.7a Ask Kanha cleared off the STATUS & APPROVAL column on the HR tab (dodge + right gutter)');
  const V1047S = read('server/samyak_v1047_locked_hisab_form_rbac_ux_engine.js');
  const V1047C = read('public/portal-cdn/v260/samyak-v1047-locked-hisab-rbac-ux.js');
  ok(/em === 'pkg70431@gmail\.com' \? \[\{ id: 'PARTNER_STAFF_ONB_L1'[^\]]*action: 'OPEN_ONB_CONSOLE_V12143'/.test(V1047S) && /act\.action === 'OPEN_ONB_CONSOLE_V12143' && typeof window\.openOnboardingConsoleV12143 === 'function'/.test(V1047C),
    '158.7b Priyanka My Actions → "Partner Staff Onboarding (L1 Approve)" opens the console modal (no HR tab)');
  const SSR = read('server/mumbai_v34_hybrid_engine.js');
  ok(SSR.includes('samyak-v12143-admin-pending.js?v=12143&p=158') && SSR.includes('samyak-v700-apple-os.js?v=12143&b=12143&z=12143&r=12143&p=158') && SSR.includes('samyak-v1047-locked-hisab-rbac-ux.js?v=12140&b=12140&r=12140&p=158'),
    '158.7c SSR cache-busts bumped (&p=158) for the 3 changed bundles');
  ok(eng.isSalaryStripRequestV12143({ samyakVerifiedEmail: MONIKA, headers: {} }) && eng.isSalaryStripRequestV12143({ samyakVerifiedEmail: PRIYANKA, headers: {} }),
    '158.7d global /api/ salary-strip middleware still covers Monika & Priyanka');

  console.log(`\nGATE 158: ${passes}/${passes + fails} PASS`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error('GATE 158 CRASH', e && e.stack); process.exit(1); });
