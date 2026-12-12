'use strict';
/**
 * Automated Verification Suite:
 *  1. 100% Live Hisab / Sheet ₹ Reconciliation (0 mismatches across 34 branches + 10 custodians)
 *  2. Point-in-Time "Mark Settled (Till Now)" Branch Accounting + Auto-Flip SETTLED -> NEEDS_REVIEW + RBAC
 *  3. Batch C: Accounts!R30 Coloured Receipt + Compliance Gate, Students!R116 Original Receipt & Admin Revert,
 *     Students!R108/R111/R112/R114/R119 Red Zone & Branch Name Correction & Brand Certs, HR!R15 Samyak-Pulse RBAC
 */
const assert = require('assert');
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

const SERVER_DIR = path.join(__dirname, '..', 'server');
const samyakV700 = require(path.join(SERVER_DIR, 'samyak_v700_apple_os_engine'));
const samyakV735 = require(path.join(SERVER_DIR, 'samyak_v735_forms_certs_phones_engine'));
const samyakV760 = require(path.join(SERVER_DIR, 'samyak_v760_rbac_isolation_certs_and_sync_engine'));
const samyakV830 = require(path.join(SERVER_DIR, 'samyak_v830_saturday_8capabilities_and_eod_engine'));
const samyakV880 = require(path.join(SERVER_DIR, 'samyak_v880_unified_portal_issues_sims_care_hisab_engine'));
const samyakV1046 = require(path.join(SERVER_DIR, 'samyak_v1046_hisab_100pct_sheet_portal_sync_and_voice_engine'));
const samyakV1048 = require(path.join(SERVER_DIR, 'samyak_v1048_all_in_one_ccf_pulse_audit_partner_rbac_engine'));
const samyakV1057 = require(path.join(SERVER_DIR, 'samyak_v1057_hisab_reconcile_settlement_batchc_engine'));
const feeAckGate = require(path.join(SERVER_DIR, 'samyak_fee_ack_compliance_gate'));

function createMockExpressApp() {
  const routes = [];
  function reg(method, pattern, ...handlers) {
    const handler = handlers[handlers.length - 1];
    if (typeof pattern !== 'string' || typeof handler !== 'function') return;
    const paramNames = [];
    const regexStr = '^' + pattern.replace(/:([A-Za-z0-9_]+)/g, (_, p) => {
      paramNames.push(p);
      return '([^/]+)';
    }) + '$';
    routes.push({ method, pattern, regex: new RegExp(regexStr), paramNames, handler });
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
      for (const r of routes) {
        if (r.method !== method) continue;
        const m = pathname.match(r.regex);
        if (!m) continue;
        const params = {};
        r.paramNames.forEach((n, idx) => { params[n] = decodeURIComponent(m[idx + 1]); });
        let statusCode = 200;
        let payload = null;
        const req = { method, path: pathname, query, params, body, headers: {} };
        const res = {
          setHeader() {},
          on() {},
          status(c) { statusCode = c; return this; },
          json(obj) { payload = obj; return this; },
          send(obj) { payload = obj; return this; }
        };
        await r.handler(req, res);
        return { status: statusCode, data: payload };
      }
      return { status: 404, data: { ok: false, error: 'Route not found: ' + method + ' ' + pathname } };
    }
  };
}

(async () => {
  const app = createMockExpressApp();
  samyakV1046.reconcileAuthoritativeFormsMapSyncV1046({ samyakV735, samyakV880 });
  samyakV1048.mountSamyakV1048Routes(app, { getPool: () => null, samyakV700, samyakV735, samyakV760 });
  samyakV1057.mountV1057HisabReconcileSettlementBatchCRoutes(app, {
    getPool: () => null, samyakV700, samyakV735, samyakV760, samyakV830, samyakV880, samyakV1046Sync: samyakV1046
  });

  const CMD = 'mmittal2000@gmail.com';
  const ACCOUNTS = 'slsharma365@gmail.com';
  const SUBADMIN = 'monikasain223@gmail.com';
  const HR = 'rklodi95@gmail.com';
  const COUNSELOR = 'gangwalkarishma59@gmail.com';
  const PARTNER = 'shital.shailendraw@gmail.com';
  const FRANCHISE_TEAM = 'rathoredev136@gmail.com';

  console.log('=== 1. LIVE HISAB / SHEET ₹ RECONCILIATION (0 MISMATCHES) ===');
  const syncRes = await app.invoke('POST', '/api/accounts/reconciliation/sync-branch', { email: CMD, branch: 'ALL' });
  assert.strictEqual(syncRes.status, 200);
  const discRes = await app.invoke('GET', `/api/accounts/reconciliation/discrepancies?email=${encodeURIComponent(CMD)}`);
  assert.strictEqual(discRes.status, 200);
  assert.strictEqual(discRes.data.istTimezone, 'Asia/Kolkata');
  assert.strictEqual(discRes.data.summary.totalBranchesChecked, 34);
  assert.strictEqual(discRes.data.summary.mismatchBranchCount, 0, 'Must have 0 branch mismatches across all 34 branches');
  assert.strictEqual(discRes.data.summary.sheetTotals.newCashRs, 180500);
  assert.strictEqual(discRes.data.summary.sheetTotals.dueCashRs, 217496);
  assert.strictEqual(discRes.data.summary.sheetTotals.expensesRs, 339433);
  assert.strictEqual(discRes.data.summary.sheetTotals.balanceRs, 116263);
  assert.strictEqual(discRes.data.summary.portalTotals.expensesRs, 339433, 'Ajmer Rs.57,700 expense must match live Sheet 100%');
  assert.strictEqual(discRes.data.summary.custodianTotalRs, 318540, 'Hisab Kitab 10 custodians must match live Sheet Rs.3,18,540');
  // Non-authorized roles blocked on reconcile
  const discBlk = await app.invoke('GET', `/api/accounts/reconciliation/discrepancies?email=${encodeURIComponent(COUNSELOR)}`);
  assert.strictEqual(discBlk.status, 403);
  console.log('PASS [Reconciliation]: 34/34 branches matched 100% (NEW=₹1,80,500, DUE=₹2,17,496, EXP=₹3,39,433, BAL=₹1,16,263, Custodians=₹3,18,540, 0 diffs)');

  console.log('\n=== 2. POINT-IN-TIME "MARK SETTLED (TILL NOW)" + AUTO-FLIP ===');
  const TEST_BR = 'RJ - Jaipur - Jagatpura';
  // RBAC: Counselor, Partner, HR, Franchise Team MUST get 403
  for (const deniedEm of [COUNSELOR, PARTNER, HR, FRANCHISE_TEAM]) {
    const d1 = await app.invoke('POST', '/api/accounts/branch-settlement', { email: deniedEm, branch: TEST_BR });
    const d2 = await app.invoke('GET', `/api/accounts/branch-settlements?email=${encodeURIComponent(deniedEm)}&branch=${encodeURIComponent(TEST_BR)}`);
    assert.strictEqual(d1.status, 403, `POST settlement must 403 for ${deniedEm}`);
    assert.strictEqual(d2.status, 403, `GET settlements must 403 for ${deniedEm}`);
  }
  // Authorized Accounts marks branch settled
  const set1 = await app.invoke('POST', '/api/accounts/branch-settlement', { email: ACCOUNTS, branch: TEST_BR, note: 'Evening cash verified' });
  assert.strictEqual(set1.status, 200);
  assert.strictEqual(set1.data.status, 'SETTLED');
  assert.strictEqual(set1.data.newTxnCount, 0);
  assert(set1.data.statusPillLabel.startsWith('Settled till '), 'Pill must show Settled till <DD MMM, HH:MM>');

  // Add a new ₹3,500 transaction AFTER settled_at -> MUST automatically flip to NEEDS_REVIEW!
  samyakV1057.recordBranchTxnActivityV1057({
    branch: TEST_BR,
    amountRs: 3500,
    kind: 'DUE_RECEIPT',
    formId: 'DUE-POST-SETTLE-1',
    actor: COUNSELOR,
    tsMs: Date.now() + 2500
  });
  const afterTxn = await app.invoke('GET', `/api/accounts/branch-settlements?email=${encodeURIComponent(CMD)}&branch=${encodeURIComponent(TEST_BR)}`);
  assert.strictEqual(afterTxn.status, 200);
  assert.strictEqual(afterTxn.data.status, 'NEEDS_REVIEW', 'New transaction after settled_at MUST flip status to NEEDS_REVIEW');
  assert.strictEqual(afterTxn.data.newTxnCount, 1);
  assert.strictEqual(afterTxn.data.deltaAmountRs, 3500);
  assert(afterTxn.data.statusPillLabel.includes('New activity since') && afterTxn.data.statusPillLabel.includes('3,500'), 'Pill must show New activity since +₹3,500');

  // Reopen explicitly -> append-only history preserved!
  const reopenRes = await app.invoke('POST', '/api/accounts/branch-settlement/reopen', { email: CMD, branch: TEST_BR, note: 'Re-checking post-settlement entry' });
  assert.strictEqual(reopenRes.status, 200);
  assert.strictEqual(reopenRes.data.status, 'NEEDS_REVIEW');
  assert.strictEqual(reopenRes.data.history.length, 2, 'Append-only settlement history must retain both SETTLED & REOPENED rows');
  console.log(`PASS [Point-in-Time Settlement]: RBAC=403 for 4 non-authorized roles, SETTLED -> post-txn auto-flip NEEDS_REVIEW (+₹3,500, 1 txn) -> append-only history=${reopenRes.data.history.length}`);

  console.log('\n=== 3. BATCH C VERIFICATION (Accounts!R30, Students!R108/111/112/114/116/119, HR!R15) ===');
  // 3a. Accounts!R30 Coloured Receipt Alignment + Compliance Gate preserved
  const rzpNoColoured = samyakV880.validateFormPolicyAndCrossFormDedupV880({
    formType: 'DUE_RECEIPT',
    branch: 'RJ - Jaipur - Vaishali Nagar',
    payload: {
      paymentMode: 'Razorpay UPI',
      autoVerifiedZeroScreenshot: true,
      enforceUiAttachments: true
    },
    isBrandOwnedFn: () => true
  });
  assert.strictEqual(rzpNoColoured.ok, false, 'Online/Razorpay on Brand-Owned MUST still require physical coloured receipt copy');
  assert.strictEqual(rzpNoColoured.code, 'COLOURED_RECEIPT_MANDATORY_BO_ARPITA');

  const rzpWithColoured = samyakV880.validateFormPolicyAndCrossFormDedupV880({
    formType: 'DUE_RECEIPT',
    branch: 'RJ - Jaipur - Vaishali Nagar',
    payload: {
      paymentMode: 'Razorpay UPI',
      autoVerifiedZeroScreenshot: true,
      receiptScanDataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk',
      enforceUiAttachments: true
    },
    isBrandOwnedFn: () => true
  });
  assert.strictEqual(rzpWithColoured.ok, true, 'Brand-Owned online receipt with physical coloured receipt copy must pass');

  // Compliance Gate untouched: Franchise/Partner/JV/blank -> 403 block; Brand-Owned -> minimal plain text
  const partnerGate = feeAckGate.evaluateOutboundFeeAckCompliance({ channel: 'WHATSAPP', branch: 'MH - Ahmednagar - Savedi', isFeeReceipt: true, amountRs: 5000, mode: 'UPI' });
  assert.strictEqual(partnerGate.allowed, false);
  assert.strictEqual(partnerGate.status, 403);
  const blankGate = feeAckGate.evaluateOutboundFeeAckCompliance({ channel: 'WHATSAPP', branch: '', isFeeReceipt: true, amountRs: 5000, mode: 'UPI' });
  assert.strictEqual(blankGate.allowed, false);
  assert.strictEqual(blankGate.status, 403);
  const boGate = feeAckGate.evaluateOutboundFeeAckCompliance({ channel: 'WHATSAPP', branch: 'RJ - Jaipur - Jagatpura', isFeeReceipt: true, amountRs: 5000, mode: 'UPI' });
  assert.strictEqual(boGate.allowed, true);
  assert(boGate.text.startsWith('Payment received: Rs. 5,000'));
  console.log('PASS [Accounts!R30]: Online receipts aligned with mandatory coloured receipt + Compliance Gate 100% locked');

  // 3b. Students!R111 Red Zone Courses
  const rzRes = await app.invoke('GET', '/api/v1057/red-zone-courses');
  assert.strictEqual(rzRes.status, 200);
  assert(rzRes.data.courses.length >= 6);
  assert(samyakV1057.isRedZoneCourseV1057('Ethical Hacking & Cyber Security'));
  assert(samyakV1057.isRedZoneCourseV1057('SAP FICO S/4HANA'));
  console.log(`PASS [Students!R111 Red Zone]: ${rzRes.data.courses.length} Red Zone courses in Portal Fee Sheet + flag detector verified`);

  // 3c. Students!R108, R112, R114, R116 Admin Revert / Re-correct & Brand Cert Exam Forms (R119)
  const revSubAdmin = await app.invoke('POST', '/api/v1057/student-360/revert-or-recorrect', {
    email: SUBADMIN,
    enrolmentId: '2612-21801',
    branch: 'RJ - Jaipur - Jagatpura',
    actionType: 'REVERT_DECISION',
    fieldLabel: 'Branch Name Correction',
    oldValue: 'RJ - Jaipur - Sanganer',
    newValue: 'RJ - Jaipur - Jagatpura',
    reason: 'Verified counselor transfer'
  });
  assert.strictEqual(revSubAdmin.status, 200, 'Sub-Admin Monika must be able to revert/re-correct');
  const revCounselor = await app.invoke('POST', '/api/v1057/student-360/revert-or-recorrect', {
    email: COUNSELOR,
    enrolmentId: '2612-21801',
    actionType: 'REVERT_DECISION'
  });
  assert.strictEqual(revCounselor.status, 403, 'Counselor must get 403 on Admin Revert/Re-correct');
  const certTab = await app.invoke('GET', `/api/v1057/submitted-forms/brand-cert-exams?email=${encodeURIComponent(SUBADMIN)}`);
  assert.strictEqual(certTab.status, 200);
  assert.strictEqual(certTab.data.canAdminRevert, true);
  console.log('PASS [Students!R108/112/114/116/119]: Admin Revert/Re-correct (CMD/Sub-Admin=200, Counselor=403) + Brand Certs Tab OK');

  // 3d. HR!R15 Samyak-Pulse Strict RBAC (HR, Sub-Admin, CMD ONLY!)
  for (const okEm of [CMD, HR, SUBADMIN, 'smilewithmahak@gmail.com']) {
    const pOk = await app.invoke('GET', `/api/v1048/pulse/my-attendance?email=${encodeURIComponent(okEm)}`);
    assert.strictEqual(pOk.status, 200, `Samyak-Pulse MUST allow ${okEm}`);
  }
  for (const blkEm of [COUNSELOR, PARTNER, ACCOUNTS, FRANCHISE_TEAM]) {
    const pBlk = await app.invoke('GET', `/api/v1048/pulse/my-attendance?email=${encodeURIComponent(blkEm)}`);
    const dBlk = await app.invoke('GET', `/api/v1048/pulse/hr-dashboard?email=${encodeURIComponent(blkEm)}`);
    assert.strictEqual(pBlk.status, 403, `Samyak-Pulse MUST 403 for ${blkEm}`);
    assert.strictEqual(dBlk.status, 403, `Samyak-Pulse HR dashboard MUST 403 for ${blkEm}`);
  }
  console.log('PASS [HR!R15 Samyak-Pulse RBAC]: Allowed=[CMD, HR, Sub-Admin Monika/Meghna], Blocked 403=[Counselor, Partner, Accounts, Franchise Team]');

  console.log('\nALL HISAB RECONCILIATION, POINT-IN-TIME SETTLEMENT & BATCH C TESTS PASSED 100%!');
})().catch(err => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
