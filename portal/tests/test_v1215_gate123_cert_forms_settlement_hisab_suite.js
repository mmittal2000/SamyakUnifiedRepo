'use strict';
/**
 * ============================================================================
 * GATE 123 — SAMYAK ONE PORTAL v12.1.5 REGRESSION SUITE
 * ============================================================================
 * Verifies all 4 CMD-Approved Impact Sheet pillars:
 *  1. Canonical Certificate Lifecycle & Updated Fee Policy (₹0 1st Issue &
 *     1st Correction, ₹500 2nd Correction/Re-issue onward, ZERO ₹250 anywhere,
 *     BM approval -> official PDF + live ISO QR + Student 360 visibility).
 *  2. Foolproof New Admission (7 fields), Due Fee (auto-fetch + Razorpay QR,
 *     printed receipt waived ONLY on verified Razorpay), Student 360 4-Form
 *     Camera uploads & audited inline Student Gmail editor.
 *  3. Approved-Category Expense, Full & Partial Settlement (selected txns OR
 *     free-text amount), Strict Cash (4 Designated Custodians only) vs
 *     Non-Cash (Given To stripped + Deposit Proof mandatory).
 *  4. Closed-Loop Custodian Hisab-Kitab: Immutable Auto-Credits (403 on
 *     edit/delete), Mobile Spend Form with Mandatory Proof + AI Proof Scan
 *     (mismatch flagged without auto-rejecting low-light photos), exact
 *     Live Cash-in-Hand & strict custodian RBAC.
 * ============================================================================
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const http = require('http');
const express = require('express');

const v1215 = require('../server/samyak_v1215_cert_forms_settlement_hisab_engine');
const v950 = require('../server/samyak_v950_master_governance_joy_forensics_engine');
const v700 = require('../server/samyak_v700_apple_os_engine');

function httpReq(port, method, urlPath, body = null) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request({
      hostname: '127.0.0.1',
      port,
      path: urlPath,
      method,
      headers: payload ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } : {}
    }, (res) => {
      let data = '';
      res.on('data', (c) => { data += c; });
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(data); } catch (_e) {}
        resolve({ status: res.statusCode, json, body: data });
      });
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

(async function main() {
  console.log('=== [GATE 123] Samyak One Portal v12.1.5 Regression Suite ===');

  // -------------------------------------------------------------------------
  // 1. ZERO ₹250 Correction Fee Policy Check Across Codebase + v950 Policy
  // -------------------------------------------------------------------------
  const filesChecked = [
    path.join(__dirname, '..', 'server', 'samyak_v950_master_governance_joy_forensics_engine.js'),
    path.join(__dirname, '..', 'server', 'samyak_v1047_locked_hisab_form_rbac_ux_engine.js'),
    path.join(__dirname, '..', 'server', 'samyak_v999_portal_issues_access_and_24h_healer_engine.js'),
    path.join(__dirname, '..', 'public', 'portal-cdn', 'v260', 'samyak-v999-portal-issues-checklist-qr-hiring.js'),
    path.join(__dirname, '..', 'server', 'samyak_v1215_cert_forms_settlement_hisab_engine.js')
  ];
  for (const fp of filesChecked) {
    const txt = fs.readFileSync(fp, 'utf8');
    assert.ok(!/₹250|Rs\.?\s*250/i.test(txt), `Legacy ₹250 fee clause still found in ${path.basename(fp)}`);
  }
  const p1 = v1215.computeCertificateFeePolicyV1215(1);
  const p2 = v1215.computeCertificateFeePolicyV1215(2);
  const p3 = v1215.computeCertificateFeePolicyV1215(3);
  assert.strictEqual(p1.feeRequiredRs, 0, '1st issue must be ₹0');
  assert.strictEqual(p2.feeRequiredRs, 0, '1st correction must be ₹0');
  assert.strictEqual(p3.feeRequiredRs, 500, '2nd correction / re-issue onward must be ₹500');
  assert.strictEqual(v950.evaluateCertificateAttemptPolicyV950({ enrolmentId: 'TEST-1', course: 'Python', attemptNo: 3, paidReapplyFeeRs: 0 }).feeRequiredRs, 500);
  console.log('  [PASS] 1. Legacy ₹250 removed everywhere; ₹0 (1st Issue & 1st Correction) / ₹500 (2nd Correction+) enforced');

  // Spin up ephemeral Express app
  const app = express();
  app.use(express.json({ limit: '5mb' }));
  v1215.mountV1215CertFormsSettlementHisabRoutes(app, { getPool: () => null, samyakV700: v700 });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const port = server.address().port;

  try {
    // -----------------------------------------------------------------------
    // 2. Clean New Admission (7 fields), Receipt Rule, Due Auto-Fetch + Razorpay, Student 360 Camera & Gmail
    // -----------------------------------------------------------------------
    const rAdmNoPic = await httpReq(port, 'POST', '/api/v1215/forms/new-admission?email=counselor@gmail.com', {
      studentName: 'Kavya Mehta', mobile: '9829012345', course: 'Data Analytics & Python',
      branch: 'RJ - Jaipur - Pratap Nagar', totalFeeRs: 20000, paidNowRs: 12000, paymentMode: 'CASH'
    });
    assert.strictEqual(rAdmNoPic.status, 400);
    assert.strictEqual(rAdmNoPic.json.code, 'PRINTED_RECEIPT_PHOTO_REQUIRED');

    const rAdmCash = await httpReq(port, 'POST', '/api/v1215/forms/new-admission?email=counselor@gmail.com', {
      enrolmentId: '2612-99101', studentName: 'Kavya Mehta', mobile: '9829012345', course: 'Data Analytics & Python',
      branch: 'RJ - Jaipur - Pratap Nagar', totalFeeRs: 20000, paidNowRs: 12000, paymentMode: 'CASH',
      receiptPhotoDataUrl: 'data:image/jpeg;base64,/9j/4AAQ'
    });
    assert.strictEqual(rAdmCash.status, 201);
    assert.strictEqual(rAdmCash.json.status, 'SUBMITTED_CLEAN');
    assert.strictEqual(rAdmCash.json.holdReason, null);
    assert.strictEqual(rAdmCash.json.receiptPhotoWaived, false);

    // Verified Razorpay waives physical printed receipt automatically!
    const rAdmRzp = await httpReq(port, 'POST', '/api/v1215/forms/new-admission?email=counselor@gmail.com', {
      enrolmentId: '2612-99102', studentName: 'Rohan Jain', mobile: '9829054321', course: 'TallyPrime',
      branch: 'RJ - Jaipur - Pratap Nagar', totalFeeRs: 10000, paidNowRs: 10000, paymentMode: 'RAZORPAY',
      razorpayPaymentId: 'pay_Verified12345'
    });
    assert.strictEqual(rAdmRzp.status, 201);
    assert.strictEqual(rAdmRzp.json.receiptPhotoWaived, true, 'Verified Razorpay MUST waive printed receipt');

    // Due Lookup auto-fetches Kavya (₹8,000 pending due) + generates Razorpay Link
    const rLookup = await httpReq(port, 'GET', '/api/v1215/forms/due-lookup/2612-99101');
    assert.strictEqual(rLookup.status, 200);
    assert.strictEqual(rLookup.json.student.balanceDueRs, 8000);
    assert.ok(rLookup.json.razorpay.paymentLinkId.startsWith('plink_'));

    // Cert apply blocked while ₹8,000 due pending
    const rCertDueBlock = await httpReq(port, 'POST', '/api/v1215/certificates/apply?email=counselor@gmail.com', {
      enrolmentId: '2612-99101', course: 'Data Analytics & Python'
    });
    assert.strictEqual(rCertDueBlock.status, 402);
    assert.strictEqual(rCertDueBlock.json.code, 'CERT_FEE_DUE_PENDING');

    // Collect remaining ₹8,000 via verified Razorpay link (receipt waived!) -> Balance becomes ₹0
    const rDueRzp = await httpReq(port, 'POST', '/api/v1215/forms/due-fee?email=counselor@gmail.com', {
      enrolmentId: '2612-99101', amountRs: 8000, paymentMode: 'RAZORPAY',
      razorpayPaymentId: rLookup.json.razorpay.paymentLinkId
    });
    assert.strictEqual(rDueRzp.status, 201);
    assert.strictEqual(rDueRzp.json.receiptPhotoWaived, true);

    // Student 360 Camera Docs (4 forms) + Inline Editable Student Gmail + Audit Log
    for (const dt of ['ADMISSION_FORM', 'FEEDBACK_FORM', 'COMPLETION_FORM', 'APOLOGY_FORM']) {
      const rDoc = await httpReq(port, 'POST', '/api/v1215/student360/2612-99101/document?email=counselor@gmail.com', {
        docType: dt, dataUrl: 'data:image/jpeg;base64,/9j/4AAQ', fileName: `${dt}.jpg`, fileBytes: 120000
      });
      assert.strictEqual(rDoc.status, 201);
    }
    const rBadGmail = await httpReq(port, 'PATCH', '/api/v1215/student360/2612-99101/gmail?email=counselor@gmail.com', { newEmail: 'not-an-email' });
    assert.strictEqual(rBadGmail.status, 400);
    const rOkGmail = await httpReq(port, 'PATCH', '/api/v1215/student360/2612-99101/gmail?email=counselor@gmail.com', { newEmail: 'kavya.mehta@gmail.com' });
    assert.strictEqual(rOkGmail.status, 200);
    assert.strictEqual(rOkGmail.json.newEmail, 'kavya.mehta@gmail.com');
    console.log('  [PASS] 2. Clean Admission/Due Forms, Razorpay Receipt Waiver, Student 360 4-Form Camera & Audited Gmail');

    // -----------------------------------------------------------------------
    // 3. Canonical Certificate End-to-End Cycle (Validate -> BM Queue -> Approve -> ISO QR -> Student 360)
    // -----------------------------------------------------------------------
    const rCertMismatch = await httpReq(port, 'POST', '/api/v1215/certificates/apply?email=counselor@gmail.com', {
      enrolmentId: '2612-99101', course: 'AutoCAD Mechanical'
    });
    assert.strictEqual(rCertMismatch.status, 400);
    assert.strictEqual(rCertMismatch.json.code, 'CERT_COURSE_MISMATCH');

    const rCert1 = await httpReq(port, 'POST', '/api/v1215/certificates/apply?email=counselor@gmail.com', {
      enrolmentId: '2612-99101', course: 'Data Analytics & Python', studentGmail: 'kavya.mehta@gmail.com'
    });
    assert.strictEqual(rCert1.status, 201);
    assert.strictEqual(rCert1.json.application.feeRequiredRs, 0);
    const certId = rCert1.json.certId;

    // Counselor cannot approve own cert (403); CMD/Branch Manager approves cleanly!
    const rApp403 = await httpReq(port, 'POST', `/api/v1215/certificates/${certId}/approve?email=counselor@gmail.com`, {});
    assert.strictEqual(rApp403.status, 403);

    const rAppOk = await httpReq(port, 'POST', `/api/v1215/certificates/${certId}/approve?email=mmittal2000@gmail.com`, {});
    assert.strictEqual(rAppOk.status, 200);
    assert.strictEqual(rAppOk.json.status, 'ISSUED');
    assert.strictEqual(rAppOk.json.qrSelfVerified, true);
    assert.ok(rAppOk.json.verifyUrl.startsWith('https://samyakinfotech.com/verify?cert='));

    // Immediately visible inside Student 360!
    const rS360 = await httpReq(port, 'GET', '/api/v1215/student360/2612-99101/summary');
    assert.strictEqual(rS360.status, 200);
    assert.strictEqual(rS360.json.certificates[0].status, 'ISSUED');
    assert.strictEqual(rS360.json.docs.length, 4);

    // 2nd correction (attempt 3) requires ₹500
    const rCert3Unpaid = await httpReq(port, 'POST', '/api/v1215/certificates/apply?email=counselor@gmail.com', {
      enrolmentId: '2612-99101', course: 'Data Analytics & Python', attemptNo: 3, feePaidRs: 0
    });
    assert.strictEqual(rCert3Unpaid.status, 402);
    assert.strictEqual(rCert3Unpaid.json.feeRequiredRs, 500);
    console.log('  [PASS] 3. Canonical Cert Cycle (Validate -> BM Approve -> ISO QR Self-Verify -> Student 360 & ₹500 2nd Correction)');

    // -----------------------------------------------------------------------
    // 4. Expense, Full/Partial Settlement (Strict Cash Rule) & Closed-Loop Custodian Hisab-Kitab
    // -----------------------------------------------------------------------
    const rExpBad = await httpReq(port, 'POST', '/api/v1215/finance/expense?email=counselor@gmail.com', {
      category: 'Personal Shopping', amountRs: 500, branch: 'RJ - Jaipur - Pratap Nagar'
    });
    assert.strictEqual(rExpBad.status, 400);
    assert.strictEqual(rExpBad.json.code, 'UNAPPROVED_EXPENSE_CATEGORY');

    const rExpOk = await httpReq(port, 'POST', '/api/v1215/finance/expense?email=counselor@gmail.com', {
      category: 'Electricity & Internet Utility', amountRs: 2000, branch: 'RJ - Jaipur - Pratap Nagar', purpose: 'JVVNL Bill'
    });
    assert.strictEqual(rExpOk.status, 201);

    // Non-Cash settlement without deposit proof rejected (400); WITH proof succeeds & strips Given To!
    const rNonCashNoProof = await httpReq(port, 'POST', '/api/v1215/finance/settlement?email=counselor@gmail.com', {
      settlementType: 'PARTIAL', mode: 'BANK_DEPOSIT', amountRs: 5000, branch: 'RJ - Jaipur - Pratap Nagar', givenTo: 'Zahid'
    });
    assert.strictEqual(rNonCashNoProof.status, 400);
    assert.strictEqual(rNonCashNoProof.json.code, 'DEPOSIT_PROOF_REQUIRED');

    const rNonCashOk = await httpReq(port, 'POST', '/api/v1215/finance/settlement?email=counselor@gmail.com', {
      settlementType: 'PARTIAL', mode: 'BANK_DEPOSIT', amountRs: 5000, branch: 'RJ - Jaipur - Pratap Nagar', givenTo: 'Zahid',
      proofDataUrl: 'data:image/jpeg;base64,/9j/4AAQ'
    });
    assert.strictEqual(rNonCashOk.status, 201);
    assert.strictEqual(rNonCashOk.json.settlement.givenTo, null, 'Non-cash settlement MUST strip Given To completely');
    assert.strictEqual(rNonCashOk.json.autoCreditEntry, null);

    // Full Cash Settlement -> strictly one of 4 designated custodians (Zahid) -> IMMUTABLE AUTO-CREDIT (+)
    const rCashBadCust = await httpReq(port, 'POST', '/api/v1215/finance/settlement?email=counselor@gmail.com', {
      settlementType: 'FULL', mode: 'CASH', branch: 'RJ - Jaipur - Pratap Nagar', givenTo: 'Random Person'
    });
    assert.strictEqual(rCashBadCust.status, 400);
    assert.strictEqual(rCashBadCust.json.code, 'CASH_CUSTODIAN_REQUIRED');

    const rCashFull = await httpReq(port, 'POST', '/api/v1215/finance/settlement?email=counselor@gmail.com', {
      settlementType: 'FULL', mode: 'CASH', branch: 'RJ - Jaipur - Pratap Nagar', givenTo: 'Zahid'
    });
    assert.strictEqual(rCashFull.status, 201);
    // Receipts (12000 + 10000 + 8000 = 30000) - Approved Expense (2000) = 28000!
    assert.strictEqual(rCashFull.json.settlement.settledAmountRs, 28000);
    assert.ok(rCashFull.json.autoCreditEntry && rCashFull.json.autoCreditEntry.isSystemCredit === true);
    const creditId = rCashFull.json.autoCreditEntry.entryId;

    // Custodian CANNOT edit or delete system auto-credit (403 IMMUTABLE_SYSTEM_CREDIT)
    const rDelCredit = await httpReq(port, 'DELETE', `/api/v1215/hisab-kitab/entry/${creditId}?email=khanmdzahid@gmail.com`);
    assert.strictEqual(rDelCredit.status, 403);
    assert.strictEqual(rDelCredit.json.code, 'IMMUTABLE_SYSTEM_CREDIT');

    // Mobile Custodian Spend Form (Debit) — Mandatory Proof + AI Proof Scan (Mismatch Flag + Low-Light Accept)
    const rSpendNoProof = await httpReq(port, 'POST', '/api/v1215/hisab-kitab/spend?email=khanmdzahid@gmail.com', {
      custodianId: 'Zahid', amountRs: 8000, purpose: 'ICICI Cash Deposit'
    });
    assert.strictEqual(rSpendNoProof.status, 400);
    assert.strictEqual(rSpendNoProof.json.code, 'SPEND_PROOF_REQUIRED');

    const rSpendMismatch = await httpReq(port, 'POST', '/api/v1215/hisab-kitab/spend?email=khanmdzahid@gmail.com', {
      custodianId: 'Zahid', amountRs: 8000, purpose: 'ICICI Cash Deposit',
      proofDataUrl: 'data:image/jpeg;base64,/9j/4AAQ', proofHintText: 'ICICI Deposit Slip Rs. 7500 on 2026-12-13'
    });
    assert.strictEqual(rSpendMismatch.status, 201, 'Mismatch must be flagged for review, NOT auto-rejected');
    assert.strictEqual(rSpendMismatch.json.aiScan.mismatchFlag, true);
    assert.strictEqual(rSpendMismatch.json.entry.reviewStatus, 'FLAGGED_AMOUNT_MISMATCH');

    // Live Cash-in-Hand = 28000 Credit - 8000 Debit = ₹20,000 + Strict Custodian RBAC
    const rPbZahid = await httpReq(port, 'GET', '/api/v1215/hisab-kitab/passbook?email=khanmdzahid@gmail.com');
    assert.strictEqual(rPbZahid.status, 200);
    assert.strictEqual(rPbZahid.json.rollup.length, 1);
    assert.strictEqual(rPbZahid.json.rollup[0].liveCashInHandRs, 20000);

    const rPbZahidOther = await httpReq(port, 'GET', '/api/v1215/hisab-kitab/passbook?email=khanmdzahid@gmail.com&custodian=Ankit');
    assert.strictEqual(rPbZahidOther.status, 403, 'Zahid MUST NOT view Ankit passbook');

    const rPbCmd = await httpReq(port, 'GET', '/api/v1215/hisab-kitab/passbook?email=mmittal2000@gmail.com');
    assert.strictEqual(rPbCmd.status, 200);
    assert.strictEqual(rPbCmd.json.rollup.length, 4, 'CMD sees full 4-custodian rollup');
    console.log('  [PASS] 4. Expense, Full/Partial Settlement, Strict Cash Custodians, Immutable Auto-Credit, AI Proof Scan & Live Cash-in-Hand');
  } finally {
    server.close();
  }

  // Verify esbuild minified frontend asset
  const minJs = fs.readFileSync(path.join(__dirname, '..', 'public', 'portal-cdn', 'v260', 'samyak-v1215-cert-forms-settlement-hisab.min.js'), 'utf8');
  assert.ok(minJs.includes('SamyakV1215ImpactSuite') && !minJs.includes('₹250'), 'v12.1.5 minified bundle verified (0 ₹250 strings)');
  console.log('  [PASS] 5. esbuild v12.1.5 frontend bundle verified cleanly');
  console.log('=== [GATE 123] ALL 5/5 CHECKS PASSED ===');
})().catch((err) => {
  console.error('[GATE 123 FAILED]', err);
  process.exit(1);
});
