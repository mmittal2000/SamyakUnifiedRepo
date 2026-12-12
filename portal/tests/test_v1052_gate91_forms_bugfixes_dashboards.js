'use strict';

/**
 * Local Automated Verification Suite — Gate 91 (v10.5.2 + GAS v33.4)
 * Verifies every CMD-approved form rule (R128-R130), afternoon bug fix,
 * audit-safe dedup (WISH-970958 / WISH-516399), role-guarded dashboards
 * (WISH-010683, WISH-411740, Hiring!R8, General!R2), GAS v33.4 parity & 0 backticks.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const Module = require('module');

const origLoad = Module._load;
Module._load = function (request, parent, isMain) {
  if (request === 'express') {
    const fn = () => ({});
    fn.json = () => (_req, _res, next) => next && next();
    return fn;
  }
  return origLoad.apply(this, arguments);
};

const ROOT_DIR = path.join(__dirname, '..', '..');
const SERVER_DIR = path.join(__dirname, '..', 'server');
const CDN_DIR = path.join(__dirname, '..', 'public', 'portal-cdn', 'v260');

const samyakV700 = require(path.join(SERVER_DIR, 'samyak_v700_apple_os_engine'));
const samyakV735 = require(path.join(SERVER_DIR, 'samyak_v735_forms_certs_phones_engine'));
const samyakV880 = require(path.join(SERVER_DIR, 'samyak_v880_unified_portal_issues_sims_care_hisab_engine'));
const samyakV1047 = require(path.join(SERVER_DIR, 'samyak_v1047_locked_hisab_form_rbac_ux_engine'));
const samyakV1052Af = require(path.join(SERVER_DIR, 'samyak_v1052_afternoon_fixes_and_dashboards_engine'));
const samyakV1057 = require(path.join(SERVER_DIR, 'samyak_v1057_hisab_reconcile_settlement_batchc_engine'));

function createMockApp() {
  const routes = [];
  function reg(method, pattern, ...handlers) {
    const handler = handlers[handlers.length - 1];
    if (typeof pattern !== 'string' || typeof handler !== 'function') return;
    routes.push({ method, pattern, handler });
  }
  return {
    use() {},
    get: (p, ...h) => reg('GET', p, ...h),
    post: (p, ...h) => reg('POST', p, ...h),
    async invoke(method, url, body = {}) {
      const [pathname, qs] = url.split('?');
      const query = {};
      if (qs) {
        for (const kv of qs.split('&')) {
          const [k, v] = kv.split('=');
          if (k) query[decodeURIComponent(k)] = decodeURIComponent(v || '');
        }
      }
      const r = routes.find(x => x.method === method && x.pattern === pathname);
      if (!r) return { status: 404, data: { ok: false, error: 'Not found: ' + pathname } };
      let status = 200, data = null;
      const req = { method, path: pathname, query, body, headers: { 'x-samyak-user': query.email || body.email || '' } };
      const res = {
        setHeader() {},
        status(c) { status = c; return this; },
        json(j) { data = j; return this; },
        send(s) { data = s; return this; }
      };
      await r.handler(req, res);
      return { status, data };
    }
  };
}

(async () => {
  const app = createMockApp();
  samyakV1047.mountSamyakV1047Routes(app, { getPool: () => null, samyakV700 });
  samyakV1052Af.mountV1052AfternoonFixesAndDashboardsRoutes(app, {
    getPool: () => null,
    samyakV700,
    samyakV735,
    samyakV1057HisabBatchC: samyakV1057
  });

  // 1. R128 + R129 + R130 Form Rules (Zero Column Shift + Cash Optional SS + Mandatory Colored Physical Receipt # & Scan)
  const cashNoRcptNo = samyakV880.validateFormPolicyAndCrossFormDedupV880({
    formType: 'NEW_ADMISSION',
    branch: 'RJ - Jaipur - Vaishali Nagar',
    viewer: { email: 'gangwalkarishma59@gmail.com' },
    isBrandOwnedFn: () => true,
    payload: { mode: 'Cash', enforceUiAttachments: true, receiptScanDataUrl: 'data:image/png;base64,AAA' }
  });
  assert.strictEqual(cashNoRcptNo.ok, false);
  assert.strictEqual(cashNoRcptNo.code, 'COLORED_RECEIPT_NO_MANDATORY_R130');

  const cashWithColoredRcptOk = samyakV880.validateFormPolicyAndCrossFormDedupV880({
    formType: 'NEW_ADMISSION',
    branch: 'RJ - Jaipur - Vaishali Nagar',
    viewer: { email: 'gangwalkarishma59@gmail.com' },
    isBrandOwnedFn: () => true,
    payload: { mode: 'Cash', enforceUiAttachments: true, receiptNo: 'CR-9912', receiptScanDataUrl: 'data:image/png;base64,BBB' }
  });
  assert.strictEqual(cashWithColoredRcptOk.ok, true, 'Cash Admission with Colored Receipt # + scan (no online SS) must pass R129+R130');

  const dueNoScanBlk = samyakV880.validateFormPolicyAndCrossFormDedupV880({
    formType: 'DUE_RECEIPT',
    branch: 'RJ - Jaipur - Jagatpura',
    viewer: { email: 'gangwalkarishma59@gmail.com' },
    isBrandOwnedFn: () => true,
    payload: { mode: 'Cash', enforceUiAttachments: true, receiptNo: 'CR-9913' }
  });
  assert.strictEqual(dueNoScanBlk.ok, false);
  assert.strictEqual(dueNoScanBlk.code, 'COLOURED_RECEIPT_MANDATORY_BO_ARPITA');
  console.log('PASS [1. R128-R130 Form Rules]: Cash optional SS + Mandatory Colored Physical Receipt # & scan verified on Admission & Due');

  // 2. WISH-970958 & WISH-516399 Dedup Ledger + ₹0.00 Spread
  const ddCmd = await app.invoke('GET', '/api/v1052/audit/dedup-ledger?email=mmittal2000@gmail.com');
  assert.strictEqual(ddCmd.status, 200);
  assert.strictEqual(ddCmd.data.hisabSpreadRs, 0);
  assert.strictEqual(ddCmd.data.hisabKitabSpreadRs, 0);
  assert.strictEqual(ddCmd.data.hisab34BranchesCount, 34);
  assert.strictEqual(ddCmd.data.custodians10Count, 10);
  assert(ddCmd.data.cases.some(c => c.wishId === 'WISH-970958' && c.canonicalCount === 1 && c.voidedDuplicatesCount === 3));
  assert(ddCmd.data.cases.some(c => c.wishId === 'WISH-516399' && c.canonicalCount === 1 && c.voidedDuplicatesCount === 1));
  const ddPrt = await app.invoke('GET', '/api/v1052/audit/dedup-ledger?email=shital.shailendraw@gmail.com');
  assert.strictEqual(ddPrt.status, 403);
  console.log('PASS [2. WISH-970958 & WISH-516399 Dedup]: 1 canonical row each, voided duplicates in _Log, ₹0.00 HISAB/Hisab Kitab parity');

  // 3. WISH-145651 Capture Payment + R125 Pooja Leuva 2604-21674
  const capOk = await app.invoke('POST', '/api/v1052/payments/capture', {
    email: 'gangwalkarishma59@gmail.com', enrolmentId: '2612-22436', amountRs: 5000, mode: 'Cash', receiptNo: 'CR-1052', idempotencyKey: 'TEST-CAP-1'
  });
  assert.strictEqual(capOk.status, 200);
  const capDup = await app.invoke('POST', '/api/v1052/payments/capture', {
    email: 'gangwalkarishma59@gmail.com', enrolmentId: '2612-22436', amountRs: 5000, mode: 'Cash', receiptNo: 'CR-1052', idempotencyKey: 'TEST-CAP-1'
  });
  assert.strictEqual(capDup.data.deduplicated, true);
  const pl = await app.invoke('GET', '/api/v1052/certs/pooja-leuva-sync?email=mmittal2000@gmail.com');
  assert.strictEqual(pl.status, 200);
  assert.strictEqual(pl.data.record.enrolmentId, '2604-21674');
  assert.strictEqual(pl.data.record.whatToDo, 'BranchApproved');
  assert.strictEqual(pl.data.record.verificationStatus, 'Verified');
  console.log('PASS [3. WISH-145651 Capture Payment & R125 Pooja Leuva]: Idempotent capture + Pooja Leuva BranchApproved/Verified OK');

  // 4. Role-Guarded Dashboards (WISH-010683, WISH-411740, Hiring!R8)
  const saMonika = await app.invoke('GET', '/api/v1052/dashboards/sub-admin?email=monikasain223@gmail.com');
  assert.strictEqual(saMonika.status, 200);
  assert.strictEqual(saMonika.data.containsPartnerConfidentialLedger, false);
  assert.strictEqual(saMonika.data.containsHrSalaryColumns, false);
  const saCnsBlk = await app.invoke('GET', '/api/v1052/dashboards/sub-admin?email=gangwalkarishma59@gmail.com');
  assert.strictEqual(saCnsBlk.status, 403);
  const saPrtBlk = await app.invoke('GET', '/api/v1052/dashboards/sub-admin?email=shital.shailendraw@gmail.com');
  assert.strictEqual(saPrtBlk.status, 403);

  const bcKarishma = await app.invoke('GET', '/api/v1052/dashboards/branch-counselor?email=gangwalkarishma59@gmail.com');
  assert.strictEqual(bcKarishma.status, 200);
  assert.strictEqual(bcKarishma.data.strictBranchIsolation, true);
  assert.strictEqual(bcKarishma.data.brandOwnedBranchRanking.peerPiiOrCashExposed, false);
  const bcFranBlk = await app.invoke('GET', '/api/v1052/dashboards/branch-counselor?email=speedwapen@gmail.com');
  assert.strictEqual(bcFranBlk.status, 403);
  const bcPrtBlk = await app.invoke('GET', '/api/v1052/dashboards/branch-counselor?email=shital.shailendraw@gmail.com');
  assert.strictEqual(bcPrtBlk.status, 403);

  const hrGirish = await app.invoke('GET', '/api/v1052/hiring/candidate-archive?email=ggoyal75top@gmail.com');
  assert.strictEqual(hrGirish.status, 200);
  assert.strictEqual(hrGirish.data.readOnly, true);
  assert.strictEqual(hrGirish.data.zeroSalaryColumns, true);
  assert.strictEqual(hrGirish.data.zeroDriveSharing, true);
  const hrPrtBlk = await app.invoke('GET', '/api/v1052/hiring/candidate-archive?email=shital.shailendraw@gmail.com');
  assert.strictEqual(hrPrtBlk.status, 403);
  console.log('PASS [4. Role-Guarded Dashboards & Hiring!R8]: Sub-Admin (Monika=200/Cns=403), Counselor (Karishma=200/Fran=403), Hiring!R8 (Girish=200/Prt=403)');

  // 5. GAS v33.4 Parity (100% identical, 0 backticks, <780KB, nightly summary + write-back) + UI guards
  const gasLive = fs.readFileSync(path.join(ROOT_DIR, 'gas', 'SamyakUnifiedMasterService_v29_4_permanent_sync.js'), 'utf8');
  const gasMirror = fs.readFileSync(path.join(ROOT_DIR, 'portal', 'gas', 'SamyakUnifiedMasterService.js'), 'utf8');
  assert.strictEqual(gasLive, gasMirror, 'gas/ and portal/gas/ SamyakUnifiedMasterService must be 100% byte-identical');
  assert(!gasLive.includes('`'), 'GAS v33.4 must have 0 backticks');
  assert(gasLive.length < 780000, 'GAS v33.4 must stay under 780KB Gate 90.10 limit');
  assert(gasLive.includes('sendSamyakDailyTeamAndCounselorSummaryV334') && gasLive.includes('writeBackPortalIssuesDeployedV334'));

  const v700Js = fs.readFileSync(path.join(CDN_DIR, 'samyak-v700-apple-os.js'), 'utf8');
  assert(v700Js.includes('window.getUserPrimaryBranchV1052'), 'WISH-192708 primary branch default helper required');
  assert(v700Js.includes('window.handleCapturePaymentClickV1052'), 'WISH-145651 Capture Payment handler required');
  assert(v700Js.includes('Brand Certificate &amp; Exam Forms'), 'WISH-316440 dedicated Brand Cert & Exam sub-tab required');
  assert(v700Js.includes('Branch Name Correction'), 'WISH-398644 + R124 Branch Name Correction required');
  console.log('PASS [5. GAS v33.4 Sync & UI Checks]: 100% identical GAS files, 0 backticks, nightly summary & UI guards verified');

  console.log('\nALL GATE 91 (v10.5.2 + GAS v33.4) LOCAL VERIFICATION CHECKS PASSED 100%!');
})().catch(err => {
  console.error('GATE 91 LOCAL TEST FAILED:', err);
  process.exit(1);
});
