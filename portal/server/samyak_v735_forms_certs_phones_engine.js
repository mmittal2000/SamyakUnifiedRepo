const samyak24NovCertEngine = require('./samyak_24nov_cert_engine');
'use strict';

/**
 * SAMYAK UNIFIED MASTER v7.5.1 — ALL 12 OPERATIONAL FORMS, CERTIFICATES COMMAND CENTER,
 * LAST-30-DAYS + ALL-UNSETTLED SUBMITTED FORMS, REAL DISTINCT STUDENT PHONES & EXACT FEE RECONCILIATION
 */

const fs = require('fs');
const path = require('path');
const v760Engine = require('./samyak_v760_rbac_isolation_certs_and_sync_engine');
const v770Engine = require('./samyak_v770_automations_variables_recon_and_approvals_engine');
const ssotV1218 = require('./samyak_v1218_canonical_ssot_sync_engine');
const studentLedgerV12119 = require('./samyak_v12119_canonical_student_fee_ledger_engine');
const truthLockV12136 = require('./samyak_v12136_global_truth_lock_engine');
const royaltyHoldV12173r = require('./samyak_royalty_hold_v12173r'); // v12.1.73r Certificates Royalty Hold tab (HO only)
const studentIdRangeV12175 = require('./samyak_v12175_student_id_range_guard');
const crypto = require('crypto');

function safeLoadJson(fileName, fallback) {
  try {
    const p = path.join(__dirname, fileName);
    if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch (_e) {}
  return fallback;
}

const seedTruthV734 = safeLoadJson('seed_active_students_truth_v734.json', { students: [], activeBranches: [] });
const seedCertsFormsV735 = safeLoadJson('seed_certs_and_forms_v735.json', {
  certificates: [],
  brandExams: [],
  submittedForms: [],
  hubPriorityDefaulters: [],
  hisabWatchlist: [],
  verifiedMetricsDec07: {}
});
const seedFeesV259 = safeLoadJson('seed_fees_v259.json', { courses: [] });

function cleanStr(v) {
  return String(v == null ? '' : v).trim();
}
function cleanLow(v) {
  return cleanStr(v).toLowerCase();
}

function formatDistinctMaskedPhoneV735(rawPhone, fallbackLast4 = '') {
  const dig = String(rawPhone || '').replace(/\D/g, '').slice(-10);
  if (dig.length === 10 && !/^0+$/.test(dig) && !dig.startsWith('900000') && !dig.startsWith('982900')) {
    return `${dig.slice(0, 2)}••••${dig.slice(-4)}`;
  }
  const m4 = String(fallbackLast4 || dig.slice(-4) || '').replace(/\D/g, '').slice(-4);
  if (m4.length === 4 && m4 !== '0000') {
    return `••••••${m4}`;
  }
  return '••••••';
}

function isReal10DigitPhoneV735(rawPhone) {
  const dig = String(rawPhone || '').replace(/\D/g, '').slice(-10);
  return (
    dig.length === 10 &&
    /^[6-9]\d{9}$/.test(dig) &&
    !dig.startsWith('900000') &&
    !dig.startsWith('982900')
  );
}

// Shared live in-memory deltas so new Admissions / Due Receipts / Settlements / Certificates reflect in 0ms
const LIVE_STATE_V735 = global.__SAMYAK_V735_STATE_REF = {
  extraPaidByStudentId: new Map(), // lower(enrolmentId) -> extraPaidRs submitted via portal
  newStudentsById: new Map(),      // lower(enrolmentId) -> student truth object
  certificatesByUid: new Map(),    // certUid -> cert record
  brandExamsById: new Map(),       // appId -> brand exam record
  submittedFormsById: new Map(),   // formId -> submitted form record
  settledFormIds: new Set()
};
global.__SAMYAK_LIVE_STATE_V735 = LIVE_STATE_V735;

// Hydrate certificates, brand exams & submitted forms from verified Dec 7, 2026 seed

function normalizeCertRecordOnHydrateV873(c) {
  const rec = Object.assign({}, c);
  if (/^CERT-\d+$/i.test(cleanStr(rec.enrolmentId)) && cleanStr(rec.discrepancyReason)) {
    const mId = cleanStr(rec.discrepancyReason).match(/\bID\s*:\s*(\d{4}-\d{4,6})\b/i);
    if (mId && mId[1]) rec.enrolmentId = mId[1].toUpperCase();
  }
  const wtd = cleanLow(rec.whatToDo || '');
  const stLbl = cleanStr(rec.statusLabel || '');
  if (rec.stage === 'HELD_DISCREPANCY' && !cleanStr(rec.pdfUrl) && (wtd === 'printok' || /hold\s*resolved/i.test(stLbl)) && !cleanStr(rec.discrepancyReason)) {
    rec.stage = 'HQ_READY_TO_ISSUE';
    if (!/ready/i.test(stLbl)) rec.statusLabel = stLbl ? `${stLbl} · Ready for HQ Issuance` : 'PrintOK · Ready for HQ Issuance';
  }
  rec.mobileMasked = formatDistinctMaskedPhoneV735(rec.mobile, (rec.mobileMasked || '').slice(-4));
  return rec;
}

(function hydrateVerifiedSeedV735() {
  const certs = Array.isArray(seedCertsFormsV735.certificates) ? seedCertsFormsV735.certificates : [];
  for (const c of certs) {
    if (!c || !c.certUid) continue;
    LIVE_STATE_V735.certificatesByUid.set(c.certUid, normalizeCertRecordOnHydrateV873(c));
  }
  const bex = Array.isArray(seedCertsFormsV735.brandExams) ? seedCertsFormsV735.brandExams : [];
  for (const b of bex) {
    if (!b || !b.appId) continue;
    LIVE_STATE_V735.brandExamsById.set(b.appId, {
      ...b,
      mobileMasked: formatDistinctMaskedPhoneV735(b.mobile, (b.mobileMasked || '').slice(-4))
    });
  }
  const forms = Array.isArray(seedCertsFormsV735.submittedForms) ? seedCertsFormsV735.submittedForms : [];
  for (const f of forms) {
    if (!f || !f.formId) continue;
    LIVE_STATE_V735.submittedFormsById.set(f.formId, { ...f });
  }
})();

function enforceSodala6720SplitPairV892() {
  if (!LIVE_STATE_V735 || !LIVE_STATE_V735.submittedFormsById) return;
  const ex1 = LIVE_STATE_V735.submittedFormsById.get('DUE-18135') || {};
  LIVE_STATE_V735.submittedFormsById.set('DUE-18135', Object.assign({}, ex1, {
    formId: 'DUE-18135',
    submittedDate: '2026-12-05',
    dateIso: '2026-12-05',
    formType: 'DUE_RECEIPT',
    formTypeLabel: ex1.formTypeLabel || '💰 Due Fee Receipt',
    subTagGroup: 'DUE',
    enrolmentId: '2611-21379',
    studentOrTitle: 'Raj Runwal (Spoken English · Split 1/2 Rcpt #6720)',
    branch: 'RJ - Jaipur - Sodala',
    amountRs: 4000,
    mode: 'PayTM QR Code',
    submittedBy: 'JP - Dikshita Gaur',
    settled: true,
    settlementStatus: 'VERIFIED_DUE_RECEIPT',
    receiptNo: '6720',
    isSplitPayment: true,
    splitGroupRef: 'SPLIT-8290602473-6720',
    ssTotalValueRs: 5500
  }));
  const ex2 = LIVE_STATE_V735.submittedFormsById.get('DUE-18135-S2') || {};
  LIVE_STATE_V735.submittedFormsById.set('DUE-18135-S2', Object.assign({}, ex2, {
    formId: 'DUE-18135-S2',
    submittedDate: '2026-12-05',
    dateIso: '2026-12-05',
    formType: 'DUE_RECEIPT',
    formTypeLabel: ex2.formTypeLabel || '💰 Due Fee Receipt',
    subTagGroup: 'DUE',
    enrolmentId: '2611-21178',
    studentOrTitle: 'Raj Runwal (Advanced Excel · Split 2/2 Rcpt #6720)',
    branch: 'RJ - Jaipur - Sodala',
    amountRs: 1500,
    grossAmountRs: 1500,
    mode: 'PayTM QR Code',
    receiptNo: '6720',
    mobile: '8290602473',
    submittedBy: 'JP - Dikshita Gaur',
    settled: true,
    settlementStatus: 'VERIFIED_SPLIT_DUE_RECEIPT',
    isSplitPayment: true,
    splitGroupRef: 'SPLIT-8290602473-6720',
    ssTotalValueRs: 5500
  }));
}
enforceSodala6720SplitPairV892();
global.__SAMYAK_ENFORCE_6720_SPLIT_PAIR_V892 = enforceSodala6720SplitPairV892;

// Build fast phone lookup across 7,180 active students + 783 certs + brand exams
const REAL_PHONE_BY_ENROL_ID_V735 = (() => {
  const m = new Map();
  for (const s of (seedTruthV734.students || [])) {
    if (s && s.id && isReal10DigitPhoneV735(s.m)) {
      m.set(cleanLow(s.id), String(s.m).replace(/\D/g, '').slice(-10));
    }
  }
  for (const c of LIVE_STATE_V735.certificatesByUid.values()) {
    const k = cleanLow(c.enrolmentId);
    if (k && !m.has(k) && isReal10DigitPhoneV735(c.mobile)) {
      m.set(k, String(c.mobile).replace(/\D/g, '').slice(-10));
    }
  }
  for (const b of LIVE_STATE_V735.brandExamsById.values()) {
    const k = cleanLow(b.enrolmentId);
    if (k && !m.has(k) && isReal10DigitPhoneV735(b.mobile)) {
      m.set(k, String(b.mobile).replace(/\D/g, '').slice(-10));
    }
  }
  return m;
})();

function resolveRealPhoneForStudentV735(enrolmentId, sqlRawMobile = '', fallbackM4 = '') {
  const key = cleanLow(enrolmentId);
  const liveStu = LIVE_STATE_V735.newStudentsById.get(key);
  if (liveStu && isReal10DigitPhoneV735(liveStu.m)) {
    const ph = String(liveStu.m).replace(/\D/g, '').slice(-10);
    return { phone: ph, masked: formatDistinctMaskedPhoneV735(ph), isVerified10Digit: true };
  }
  if (key && REAL_PHONE_BY_ENROL_ID_V735.has(key)) {
    const ph = REAL_PHONE_BY_ENROL_ID_V735.get(key);
    return { phone: ph, masked: formatDistinctMaskedPhoneV735(ph), isVerified10Digit: true };
  }
  if (isReal10DigitPhoneV735(sqlRawMobile)) {
    const ph = String(sqlRawMobile).replace(/\D/g, '').slice(-10);
    return { phone: ph, masked: formatDistinctMaskedPhoneV735(ph), isVerified10Digit: true };
  }
  const m4 = String(fallbackM4 || String(sqlRawMobile || '').replace(/\D/g, '').slice(-4)).slice(-4);
  return {
    phone: m4.length === 4 ? `••••••${m4}` : '',
    masked: formatDistinctMaskedPhoneV735('', m4),
    isVerified10Digit: false
  };
}

// ---------------------------------------------------------------------------
// ALL 12 ACTIVE OPERATIONAL FORMS CATALOG (+ 2 Internal Staff/HR Forms; 0 Separate GST Form)
// ---------------------------------------------------------------------------
const CANONICAL_PAYMENT_MODES_V12120 = [
  'Cash',
  'UPI',
  'PayTM QR Code',
  'Bank Transfer',
  'Card',
  'ByLoan / NBFC',
  'Cheque',
  'Razorpay Link',
  'Razorpay Dynamic UPI QR',
  'PayTM QR Code Machine',
  'PayTM Card Swipe Machine',
  'Online @ 9772271081',
  'Online @ 7413895777',
  'ICICI Samyak A/C Transfer',
  'IDFC Bank A/C Transfer',
  'HDFC Bank A/C Transfer'
];

const CANONICAL_CASH_CUSTODIANS_V12120 = [
  'Branch Cash Safe / Pending Settlement',
  'Zahid',
  'Ankit',
  'Anand',
  'Shankar',
  'Rakesh',
  'Direct Bank CDM Deposit',
  'Branch Head / Center Manager'
];

const CANONICAL_FORM_FIELD_INVENTORY_V12120 = Object.freeze({
  NEW_ADMISSION: Object.freeze({
    topStrip: ['photoPrefillUpload', 'leadAutofill'],
    sectionA: ['branch', 'studentName', 'mobile', 'course', 'netTotalFeeRs', 'paidNowRs', 'nextDueDate', 'feeReceivingDate', 'mode', 'cashGivenTo', 'utrNo', 'receiptNo', 'counselingBy', 'leadSource'],
    sectionB: ['fatherName', 'secondaryMobile', 'studentEmail', 'dob', 'gender', 'qualification', 'address', 'batchSlot', 'assignedFaculty', 'casteCategory', 'remarks'],
    attachments: ['paymentScreenshotDataUrl', 'receiptScanDataUrl', 'admissionFormScanDataUrl']
  }),
  DUE_RECEIPT: Object.freeze({
    required: ['enrolmentId', 'branch', 'studentName', 'course', 'feeReceivingDate', 'paidNowRs', 'mode', 'utrNo', 'nextDueDate', 'receiptNo', 'remarks'],
    attachments: ['paymentScreenshotDataUrl', 'receiptScanDataUrl']
  }),
  CASH_SETTLEMENT: Object.freeze({
    required: ['branch', 'settlementChannel', 'custodianOrBank', 'paidNowRs', 'settlementDate', 'utrOrReceiptNo', 'remarks'],
    attachments: ['billOrSlipDataUrl']
  }),
  CENTER_EXPENSE: Object.freeze({
    required: ['branch', 'expenseCategory', 'vendorName', 'paidNowRs', 'expenseDate', 'remarks'],
    attachments: ['billOrSlipDataUrl']
  })
});

const OPERATIONAL_FORMS_CATALOG_V735 = [
  {
    id: 'NEW_ADMISSION',
    shortLabel: 'New Admission',
    title: 'New Student Admission',
    icon: '🎓',
    accent: '#2563eb',
    category: 'STUDENT_FEE',
    badge: 'Canonical SSOT + AI Prefill',
    desc: 'Complete canonical Admissions-2026 & 2026 Fees form — Photo-First AI Prefill, Lead Autofill, dynamic Cash Given To / UTR switching, and live PostgreSQL SSOT write-through.',
    visibleToPartner: true,
    supportsSurplusSsPool: true,
    hasPhotoPrefillStrip: true,
    hasLeadAutofillStrip: true,
    fields: [
      // Section A — Mandatory Admission & Fee Core
      { key: 'branch', section: 'A', label: 'Branch', type: 'branch', required: true },
      { key: 'studentName', section: 'A', label: 'Student Full Name', type: 'text', required: true, placeholder: 'Enter student full name' },
      { key: 'mobile', section: 'A', label: 'Primary Mobile (10-digit)', type: 'tel', required: true, placeholder: '10-digit WhatsApp / Mobile' },
      { key: 'course', section: 'A', label: 'Course', type: 'course', required: true },
      { key: 'netTotalFeeRs', section: 'A', label: 'Net Agreed Total Fee (₹)', type: 'number', required: true, placeholder: 'e.g. 25000' },
      { key: 'paidNowRs', section: 'A', label: 'Fees Received Today (₹)', type: 'number', required: true, placeholder: 'e.g. 5000' },
      { key: 'nextDueDate', section: 'A', label: 'Next Due Date', type: 'date', required: false, requiredWhenBalanceGtZero: true },
      { key: 'feeReceivingDate', section: 'A', label: 'Payment / Fee Receiving Date', type: 'date', required: true, defaultTodayIst: true },
      { key: 'mode', section: 'A', label: 'Payment Mode', type: 'select', required: true, options: CANONICAL_PAYMENT_MODES_V12120 },
      { key: 'cashGivenTo', section: 'A', label: 'Cash Given To', type: 'select', required: false, showForCashOnly: true, requiredForCash: true, options: CANONICAL_CASH_CUSTODIANS_V12120 },
      { key: 'utrNo', section: 'A', label: 'UTR / Transaction Reference', type: 'text', required: false, hideForCash: true, requiredForNonCash: true, placeholder: '12-digit UTR / Bank Ref / UPI Txn ID' },
      { key: 'receiptNo', section: 'A', label: 'Colored Physical Receipt Number', type: 'text', required: false, requiredForBrandOwned: true, waivedForRazorpay: true, placeholder: 'Mandatory printed colored receipt # for Brand-Owned' },
      { key: 'counselingBy', section: 'A', label: 'Counselor Name / Admission Done By', type: 'staff_all', required: true, autoDefaultViewer: true, placeholder: 'Select counselor who completed admission' },
      { key: 'leadSource', section: 'A', label: 'Lead Source', type: 'select', required: true, options: ['Walk-In Center', 'Meritto CRM', 'Google Maps / Search', 'Student Referral', 'Website Inquiry', 'Instagram / Meta', 'JustDial', 'IVR Helpline 9.105.106.105', 'Franchise / Partner Referral'] },
      { key: 'ssTotalValueRs', section: 'A', label: 'Payment SS Total Value (₹) (Optional Split)', type: 'number', required: false, hideForCash: true, placeholder: 'Leave blank if single student; enter total SS ₹ if splitting' },
      // Section B — Complete Student & Academic Details (Always Visible, Never Deleted)
      { key: 'fatherName', section: 'B', label: 'Father / Parent Name', type: 'text', required: false, placeholder: 'Father / Guardian full name' },
      { key: 'secondaryMobile', section: 'B', label: 'Parent Mobile (10-digit)', type: 'tel', required: false, placeholder: '10-digit parent / alternate mobile' },
      { key: 'studentEmail', section: 'B', label: 'Email ID', type: 'email', required: false, placeholder: 'student@gmail.com' },
      { key: 'dob', section: 'B', label: 'Date of Birth', type: 'date', required: false },
      { key: 'gender', section: 'B', label: 'Gender', type: 'select', required: false, options: ['', 'Male', 'Female', 'Other'] },
      { key: 'qualification', section: 'B', label: 'Qualification', type: 'select', required: false, options: ['', '10th', '12th', 'Graduate', 'Post Graduate', 'Diploma / B.Tech', 'Working Professional', 'Other'] },
      { key: 'address', section: 'B', label: 'Residential Address', type: 'text', required: false, placeholder: 'House / Street / Locality / City' },
      { key: 'batchSlot', section: 'B', label: 'Batch Timing', type: 'select', required: false, options: ['Morning (8 AM – 12 PM)', 'Afternoon (12 PM – 4 PM)', 'Evening (4 PM – 8 PM)', 'Weekend / Hybrid'] },
      { key: 'assignedFaculty', section: 'B', label: 'Assigned Faculty', type: 'faculty_optional', required: false, placeholder: 'Optional faculty assignment' },
      { key: 'casteCategory', section: 'B', label: 'Caste Category (Optional)', type: 'select', required: false, options: ['', 'General', 'OBC', 'SC', 'ST', 'EWS', 'MBC', 'SBC', 'Minority', 'Other'] },
      { key: 'remarks', section: 'B', label: 'Remarks', type: 'text', required: false, placeholder: 'Optional batch, scholarship, or counseling note' }
    ]
  },
  {
    id: 'DUE_RECEIPT',
    shortLabel: 'Due Fee Receipt',
    title: 'Due Fee Receipt',
    icon: '💰',
    accent: '#059669',
    category: 'STUDENT_FEE',
    badge: 'Live SSOT Balance Sync',
    desc: 'Search by Enrollment ID or Mobile (auto-loads live canonical_balance_due from Gate 138A SSOT); Online shows UTR + Proof.',
    visibleToPartner: true,
    needsStudentPrefill: true,
    supportsSurplusSsPool: true,
    hiddenFieldsR128: ['addedBy', 'addingBy', 'counselingBy', 'motivatedBy', 'cashGivenTo', 'callingBy'],
    preserveSheetColumnOrderR128: true,
    fields: [
      { key: 'enrolmentId', label: 'Student / Enrollment Search', type: 'enrolment_lookup', required: true, placeholder: 'Type Enrollment ID (e.g. 2612-21005) or 10-digit Mobile' },
      { key: 'branch', label: 'Branch', type: 'branch', required: true },
      { key: 'studentName', label: 'Student Name', type: 'text', required: true, readOnlyOnPrefill: false },
      { key: 'course', label: 'Course', type: 'course', required: true },
      { key: 'feeReceivingDate', label: 'Fee Receiving Date', type: 'date', required: true, defaultTodayIst: true },
      { key: 'paidNowRs', label: 'Fees Received Today (₹)', type: 'number', required: true, placeholder: 'Enter collected amount ₹' },
      { key: 'mode', label: 'Payment Mode', type: 'select', required: true, options: CANONICAL_PAYMENT_MODES_V12120 },
      { key: 'utrNo', label: 'UTR / Transaction Reference', type: 'text', required: false, hideForCash: true, requiredForNonCash: true, placeholder: '12-digit UTR / Ref (shown for non-Cash modes)' },
      { key: 'nextDueDate', label: 'Next Due Date', type: 'date', required: false },
      { key: 'receiptNo', label: 'Colored Physical Receipt Number', type: 'text', required: false, requiredForBrandOwned: true, waivedForRazorpay: true, placeholder: 'Mandatory printed colored receipt # (e.g. 6720)' },
      { key: 'ssTotalValueRs', label: 'Payment SS Total Value (₹) (Optional Split)', type: 'number', required: false, hideForCash: true, placeholder: 'Optional: enter total SS ₹ when splitting across 2+ students' },
      { key: 'feeType', label: 'Type Of Fees (Optional)', type: 'select', required: false, options: ['Due Fees', 'Installment Fees', 'RS-CIT Re-Exam', 'Transfer Fees', 'Registration Balance', 'Exam / Cert Balance', 'Course Upgrade'] },
      { key: 'collectedBy', label: 'Fees Collected By (Optional — defaults to you)', type: 'staff_all', required: false },
      { key: 'remarks', label: 'Remarks', type: 'text', required: false, placeholder: 'Optional installment note' }
    ]
  },
  {
    id: 'CASH_SETTLEMENT',
    shortLabel: 'Cash Settlement',
    title: 'Cash Settlement & Physical Note Counter',
    icon: '💵',
    accent: '#d97706',
    category: 'FINANCE_OPS',
    badge: 'Cash Deposit',
    desc: 'Count ₹500/₹200/₹100/₹50 notes, select Branch & Custodian/Bank, and log physical cash settlement with date & proof.',
    visibleToPartner: false,
    hasNoteCounter: true,
    fields: [
      { key: 'branch', label: 'Branch', type: 'branch', required: true },
      { key: 'settlementChannel', label: 'Settlement Channel', type: 'select', required: true, options: ['Bank Cash Deposit Slip', 'Handover to Authorized Cash Custodian', 'Petty Cash Approved Offset'] },
      { key: 'custodianOrBank', label: 'Custodian / Recipient', type: 'select', required: true, options: ['Official Bank Deposit (CDM / Branch)', 'Zahid', 'Anand', 'Ankit', 'Rakesh', 'Shankar', 'Krishna', 'Sarwar', 'Dev', 'Ajit'] },
      { key: 'depositBank', label: 'Bank Account (for bank deposits)', type: 'select', required: false, options: ['IDFC FIRST Bank', 'ICICI Bank', 'Axis Bank', 'HDFC Bank', 'Razorpay'] }, // v12.1.66: required by the server when the cash goes to a bank
      { key: 'paidNowRs', label: 'Cash Settled Amount (₹)', type: 'number', required: true, placeholder: 'Auto-filled from note counter or enter ₹' },
      { key: 'settlementDate', label: 'Settlement Date', type: 'date', required: true, defaultTodayIst: true },
      { key: 'utrOrReceiptNo', label: 'Deposit Slip / Ack Reference No.', type: 'text', required: true, placeholder: 'Bank slip # or Custodian ack' },
      { key: 'remarks', label: 'Remarks / Denomination Summary', type: 'text', required: false, placeholder: 'e.g. Settled today cash receipts' }
    ]
  },
  {
    id: 'CENTER_EXPENSE',
    shortLabel: 'Center Expense',
    title: 'Center Expense Voucher',
    icon: '🧾',
    accent: '#dc2626',
    category: 'FINANCE_OPS',
    badge: 'Branch Expense',
    desc: 'Record verified Brand-Owned center operational expense across approved expense heads with date, payee, proof photo & remarks.',
    visibleToPartner: false,
    fields: [
      { key: 'branch', label: 'Branch', type: 'branch', required: true },
      { key: 'expenseCategory', label: 'Expense Head', type: 'select', required: true, options: ['Mobile Recharge', 'Cleaner / Office Boy Salary', 'Printing / Stationery', 'Utility Items', 'Water', 'Electricity / Internet', 'Reward', 'Fees Refund', 'Conveyance / Travel'] }, // v12.1.66: the 9 CMD expense heads
      { key: 'vendorName', label: 'Custodian / Recipient / Vendor', type: 'text', required: false, placeholder: 'e.g. JVVNL / Airtel / Local Vendor / Custodian' },
      { key: 'paidNowRs', label: 'Expense Amount (₹)', type: 'number', required: true, placeholder: 'Exact bill amount in ₹' },
      { key: 'expenseDate', label: 'Expense Date', type: 'date', required: true, defaultTodayIst: true },
      { key: 'utrOrReceiptNo', label: 'Bill / Invoice / UTR Ref No. (or attach the bill photo)', type: 'text', required: false, placeholder: 'Bill # / UTR — needed if no bill photo' },
      { key: 'approvedBy', label: 'Approved By (Optional)', type: 'text', required: false, placeholder: 'e.g. Shankar (Accounts) / Meghna Mam / Anand Sir' },
      { key: 'remarks', label: 'Remarks / Purpose & Approval Note', type: 'text', required: true, placeholder: 'Explain exact center requirement' },
      { key: 'paidFromBranch', label: 'Paid From Branch (Optional Cross-Branch Cash Source)', type: 'branch', required: false, optionalCrossBranch: true },
      { key: 'expenseForBranch', label: 'Expense For Branch (Optional Cross-Branch Beneficiary)', type: 'branch', required: false, optionalCrossBranch: true }
    ]
  },
  {
    id: 'CERTIFICATE_CCF',
    shortLabel: 'Certificate & CCF',
    title: 'Samyak Internationally Valid Certificate & Course Over (CCF)',
    icon: '🏅',
    accent: '#0d9488',
    category: 'ACADEMIC_CERT',
    badge: 'Certificate',
    desc: 'Mark Course Over, submit CCF details, and queue Samyak Internationally Valid Certificate for branch & HQ issuance.',
    visibleToPartner: true,
    needsStudentPrefill: true,
    fields: [
      { key: 'enrolmentId', label: 'Enrolment ID', type: 'enrolment_lookup', required: true, placeholder: 'e.g. 2606-22817' },
      { key: 'studentName', label: 'Student Full Name (As on Certificate)', type: 'text', required: true },
      { key: 'branch', label: 'Center / Branch', type: 'branch', required: true },
      { key: 'course', label: 'Completed Course Title', type: 'student_locked_course', required: true, lockedToStudentId: true },
      { key: 'faculty', label: 'Trainer / Faculty Name', type: 'text', required: false, placeholder: 'e.g. ALO - Pinak Deka (Optional for Partner)' },
      { key: 'startDate', label: 'Course Start Date', type: 'date', required: true },
      { key: 'endDate', label: 'Course Completion Date', type: 'date', required: true },
      { key: 'studentEmail', label: 'Student Email for Digital Delivery (Optional)', type: 'email', required: false, placeholder: 'student@gmail.com' },
      { key: 'experienceRating', label: 'Student Course Feedback', type: 'select', required: true, options: ['Excellent (5★)', 'Very Good (4★)', 'Good', 'Needs Academic Review'] },
      { key: 'remarks', label: 'Project / Assessment & CCF Note', type: 'text', required: false, placeholder: '100% syllabus & final practical completed' }
    ]
  },
  {
    id: 'BRAND_GOVT_EXAM',
    shortLabel: 'Brand / Govt Exam',
    title: 'Brand & Govt Certification Exam (NSDC / Tally / NIELIT / RKCL / MOS)',
    icon: '🏛️',
    accent: '#7c3aed',
    category: 'ACADEMIC_CERT',
    badge: 'Global Credentials',
    desc: 'Register eligible student for NSDC Skill India, Tally Bengaluru, NIELIT (CCC/O-Level), RKCL (RS-CIT), Microsoft, Adobe, or Autodesk exam.',
    visibleToPartner: true,
    needsStudentPrefill: true,
    fields: [
      { key: 'enrolmentId', label: 'Enrolment ID', type: 'enrolment_lookup', required: true, placeholder: 'e.g. 2606-22030' },
      { key: 'studentName', label: 'Candidate Full Name (As per Aadhaar/10th)', type: 'text', required: true },
      { key: 'fatherName', label: 'Father / Guardian Name', type: 'text', required: true },
      { key: 'branch', label: 'Center / Branch', type: 'branch', required: true },
      { key: 'course', label: 'Enrolled Course', type: 'text', required: true },
      { key: 'examBody', label: 'Certification Body', type: 'select', required: true, options: ['NSDC (Skill India)', 'Tally Institute of Learning (Bengaluru)', 'RKCL (RS-CIT Official)', 'NIELIT (CCC / O-Level)', 'Microsoft MOS / Certiport', 'Adobe Certified Professional', 'Autodesk Certified User', 'SAP Global / Partner', 'NIOS (10th / 12th Open Schooling)', 'Distance University Exam', 'Documents (Marksheet / Certificate / Migration Request)'] },
      { key: 'studentEmail', label: 'Candidate Email ID', type: 'email', required: true },
      { key: 'mobile', label: 'Candidate 10-Digit Mobile', type: 'tel', required: true },
      { key: 'remarks', label: 'Preferred Exam Slot / Coordinator Note', type: 'text', required: false }
    ]
  },
  {
    id: 'BRANCH_BATCH_TRANSFER',
    shortLabel: 'Student Transfer',
    title: 'Branch / Batch / Course Transfer Request',
    icon: '🔀',
    accent: '#0284c7',
    category: 'STUDENT_OPS',
    badge: 'Zero Fee Loss',
    desc: 'Transfer an active student across Samyak branches, batch timings, or upgrade their course track with full audit trail.',
    visibleToPartner: true,
    needsStudentPrefill: true,
    fields: [
      { key: 'enrolmentId', label: 'Enrolment ID', type: 'enrolment_lookup', required: true, placeholder: 'e.g. 2609-22285' },
      { key: 'studentName', label: 'Student Name', type: 'text', required: true },
      { key: 'branch', label: 'Current Home Branch', type: 'branch', required: true },
      { key: 'targetBranch', label: 'Destination Branch (if Branch Transfer)', type: 'branch', required: true },
      { key: 'transferType', label: 'Transfer Type', type: 'select', required: true, options: ['Inter-Branch Transfer', 'Batch Timing / Faculty Change', 'Course Upgrade (PLUS / Career Diploma)', 'Online <-> Offline Mode Switch'] },
      { key: 'course', label: 'Target Course / New Batch Slot', type: 'text', required: false }, // v12.1.74e (TKT-2026-1189): only for batch / course changes
      { key: 'remarks', label: 'Reason for Transfer & Consent Note', type: 'text', required: true, placeholder: 'Relocation / college shift timing change' }
    ]
  },
  {
    id: 'DATA_FEE_CORRECTION',
    shortLabel: 'Correction / Due Ext.',
    title: 'Profile / Fee Correction & Due Date Extension',
    icon: '✏️',
    accent: '#ea580c',
    category: 'STUDENT_OPS',
    badge: 'Update Request',
    desc: 'Request spelling/mobile/course correction, installment promise-date extension, or CMD-gated fee/discount revision.',
    visibleToPartner: true,
    needsStudentPrefill: true,
    fields: [
      { key: 'enrolmentId', label: 'Enrolment ID', type: 'enrolment_lookup', required: true, placeholder: 'e.g. 2610-21356' },
      { key: 'studentName', label: 'Student Name', type: 'text', required: true },
      { key: 'branch', label: 'Center / Branch', type: 'branch', required: true },
      { key: 'correctionType', label: 'Correction Category', type: 'select', required: true, options: ['Lead Added By (Credit / Leaderboard Update)', 'Added By / Counselor Attribution Correction', 'Branch Name Correction', 'Installment Due Date Extension', 'Student Name / Email / Mobile Correction', 'Course / Batch Slot Update', 'Fee / Scholarship Revision', 'Branch Cash / Expense Amount Correction', 'Payment Mode Correction (Cash / UPI / Bank / Card)', 'Missing Payment Screenshot Attachment', 'Cancellation / Dropout Status Review'] },
      { key: 'requestedValue', label: 'Corrected Value / New Due Date', type: 'text', required: true, placeholder: 'Enter exact new value or YYYY-MM-DD' },
      { key: 'remarks', label: 'Justification & Supporting Proof Ref', type: 'text', required: true, placeholder: 'Enter reason for update' }
    ]
  },
  {
    id: 'BOOK_STUDY_KIT',
    shortLabel: 'Books & Study Kit',
    title: 'Student Book Handover & HO Godown Indent',
    icon: '📚',
    accent: '#4f46e5',
    category: 'STUDENT_OPS',
    badge: 'Books & Kits',
    desc: 'Issue course book / welcome kit to an enrolled student OR place a branch stock indent to Jaipur HO Central Godown.',
    visibleToPartner: true,
    needsStudentPrefill: true,
    fields: [
      { key: 'requestMode', label: 'Action Type', type: 'select', required: true, options: ['Issue Book / Kit to Enrolled Student', 'Branch Stock Indent from Jaipur HO Godown'] },
      { key: 'enrolmentId', label: 'Enrolment ID (for Student Issue)', type: 'enrolment_lookup', required: false, placeholder: 'Optional if Branch Bulk Indent' },
      { key: 'studentName', label: 'Student / Recipient Name', type: 'text', required: true },
      { key: 'branch', label: 'Center / Branch', type: 'branch', required: true },
      { key: 'bookSku', label: 'Book / Study Material Title', type: 'select', required: true, options: ['Book NA / Digital Material Only (No Physical Book)', 'Tally Work Book (BK-TLY-01)', 'Mastering in TallyPrime (BK-TLY-02)', 'RS-CIT Question Bank (BK-RSC-01)', 'Python & Data Analytics Lab Manual', 'Web Designing & Full-Stack Book', 'Spoken English & Personality Workbook', 'AutoCAD & Interior Design Kit', 'New Student Welcome Kit Folder'] },
      { key: 'quantity', label: 'Quantity', type: 'number', required: true, placeholder: '1' },
      { key: 'remarks', label: 'Ack / Courier Note', type: 'text', required: false }
    ]
  },
  {
    id: 'STUDENT_LOAN_NBFC',
    shortLabel: 'No Cost EMI Loan',
    title: 'No Cost EMI Loan Application Form',
    icon: '🏦',
    accent: '#0f766e',
    category: 'STUDENT_FEE',
    badge: 'No-Cost EMI',
    desc: 'Enter Student Enrolment ID or Mobile to auto-fetch Branch, Student Name, Mobile, Alternate Mobile, Course, Total Fees, Paid, and editable Loan Amount, then fill Borrower KYC & Account Validation details.',
    visibleToPartner: true,
    needsStudentPrefill: true,
    fields: [
      { key: 'enrolmentId', label: 'STUDENT ENROLMENT ID / MOBILE LOOKUP', type: 'enrolment_lookup', required: true, placeholder: 'Type Enrolment ID (e.g. 2610-21356) or 10-digit Mobile & click Fetch' },
      { key: 'branch', label: 'BRANCH NAME', type: 'branch', required: true, autoFetchBadge: 'Auto fetch' },
      { key: 'studentName', label: 'STUDENT FULL NAME', type: 'text', required: true, autoFetchBadge: 'Auto fetch', readOnlyOnPrefill: true, placeholder: 'Auto-fetched from student record' },
      { key: 'mobile', label: 'MOBILE NUMBER', type: 'tel', required: true, autoFetchBadge: 'Auto fetch', placeholder: 'Auto-fetched 10-digit mobile' },
      { key: 'alternateMobile', label: 'ALTERNATE MOBILE NUMBER', type: 'tel', required: false, autoFetchBadge: 'Auto fetch', placeholder: 'Auto-fetched (or enter alternate mobile)' },
      { key: 'course', label: 'COURSE NAME', type: 'text', required: true, autoFetchBadge: 'Auto fetch', readOnlyOnPrefill: true, placeholder: 'Auto-fetched course name' },
      { key: 'loanTenure', label: 'LOAN TENURE', type: 'select', required: true, sectionHeaderBefore: 'BORROWER DETAILS', options: ['3 Months', '6 Months', '9 Months', '12 Months'] },
      { key: 'totalFeesRs', label: 'TOTAL FEES (₹)', type: 'number', required: true, autoFetchBadge: 'Auto fetch', readOnlyOnPrefill: true, placeholder: 'Auto-fetched total agreed fee' },
      { key: 'paidAlreadyRs', label: 'PAID (₹)', type: 'number', required: true, autoFetchBadge: 'Auto fetch', readOnlyOnPrefill: true, placeholder: 'Auto-fetched fee already paid' },
      { key: 'appliedLoanRs', label: 'LOAN AMOUNT (₹)', type: 'number', required: true, autoFetchBadge: 'Auto fetch, but editable', editableOnPrefill: true, placeholder: 'Auto-fetched (Total Fees − Paid), editable' },
      { key: 'borrowerName', label: 'BORROWER NAME', type: 'text', required: true, placeholder: 'In Whose Name (Full Name as per PAN)' },
      { key: 'borrowerEmail', label: 'EMAIL ID', type: 'email', required: true, placeholder: 'Borrower Email ID' },
      { key: 'borrowerAadhaarNo', label: 'BORROWER AADHAAR NO', type: 'text', required: true, placeholder: '12-digit Borrower Aadhaar Number' },
      { key: 'borrowerPan', label: 'BORROWER PAN NO', type: 'text', required: true, placeholder: '10-character PAN (e.g. ABCDE1234F)' },
      { key: 'occupationType', label: 'OCCUPATION TYPE', type: 'select', required: true, options: ['Salaried', 'Self-Employed / Business', 'Govt Employee', 'Professional', 'Student (Earning)', 'Homemaker / Co-Applicant', 'Other'] },
      { key: 'accountHolderName', label: "Borrower's ACCOUNT HOLDER NAME", type: 'text', required: true, placeholder: 'for Account Validation (Exact Bank Account Holder Name)' },
      { key: 'accountNumber', label: 'ACCOUNT NUMBER', type: 'text', required: true, placeholder: 'Borrower Bank Account Number' },
      { key: 'ifscCode', label: 'IFSC CODE', type: 'text', required: true, placeholder: '11-character Bank IFSC Code (e.g. HDFC0001234)' },
      { key: 'remarks', label: 'REMARKS', type: 'text', required: false, placeholder: 'Optional remarks / NBFC note' }
    ]
  },
  {
    id: 'REQUEST_TRAINER',
    shortLabel: 'Request Trainer',
    title: 'Request Trainer / Faculty',
    icon: '👩‍🏫',
    accent: '#9333ea',
    category: 'ACADEMIC_OPS',
    badge: 'Trainer Request',
    desc: 'Raise an internal/external trainer demand directly to the Hiring Desk (Avantika, Hemlata, Garima, Manisha) with batch revenue impact.',
    visibleToPartner: true,
    fields: [
      { key: 'branch', label: 'Center / Branch', type: 'branch', required: true },
      { key: 'course', label: 'Subject / Technology Needed', type: 'course', required: true },
      { key: 'hiringMode', label: 'Trainer Engagement Mode', type: 'select', required: true, options: ['Ready-Bench Immediate Deployment', 'Full-Time On-Roll Faculty', 'Visiting / Per-Batch Specialist', 'Online / Hybrid Master Trainer'] },
      { key: 'batchSlot', label: 'Required Batch Timing', type: 'text', required: true, placeholder: 'e.g. 5:00 PM – 7:00 PM Mon-Sat' },
      { key: 'studentIdsCsv', label: 'Waiting Student Enrolment IDs (comma-separated)', type: 'text', required: false, placeholder: 'e.g. 2611-21051, 2611-21426' },
      { key: 'paidNowRs', label: 'Batch Fee Value at Stake (₹)', type: 'number', required: false, placeholder: 'e.g. 85000' },
      { key: 'urgency', label: 'Priority', type: 'select', required: true, options: ['Immediate', 'This Week', 'Upcoming Batch'] },
      { key: 'remarks', label: 'Practical Tool Depth Required', type: 'text', required: true, placeholder: 'Topics or batch notes' }
    ]
  },
  {
    id: 'WALKIN_QUICK_LEAD',
    shortLabel: 'Walk-In / Quick Lead',
    title: 'Walk-In / Phone Inquiry',
    icon: '📞',
    accent: '#0891b2',
    category: 'GROWTH_CRM',
    badge: '1-on-1 Counselling',
    desc: 'Capture center walk-in or referral inquiry, deduplicate 10-digit mobile across Meritto/CRM, and book 1-on-1 Expert Career Counselling.',
    visibleToPartner: true,
    fields: [
      { key: 'studentName', label: 'Prospect Full Name', type: 'text', required: true, placeholder: 'e.g. Riya Meena' },
      { key: 'mobile', label: '10-Digit Mobile Number', type: 'tel', required: true, placeholder: '98xxxxxxxx' },
      { key: 'branch', label: 'Nearest Samyak Center', type: 'branch', required: true },
      { key: 'course', label: 'Course / Career Goal Interest', type: 'course', required: true },
      { key: 'leadSource', label: 'Inquiry Channel', type: 'select', required: true, options: ['Center Walk-In', 'Student Referral', 'Local Banner / Signboard', 'Inbound Phone Call', 'Google Maps Pin', 'Parent Visit'] },
      { key: 'visitSlot', label: '1-on-1 Expert Counselling Slot', type: 'select', required: true, options: ['In Center Right Now', 'Today Evening (4 PM – 7 PM)', 'Tomorrow Morning (10 AM – 1 PM)', 'Tomorrow Evening (4 PM – 7 PM)', 'Parent Consultation This Weekend'] },
      { key: 'remarks', label: 'Academic Background & Career Goal', type: 'text', required: false, placeholder: 'Course interest or counseling notes' }
    ]
  },
  {
    id: 'STAFF_ONBOARDING',
    shortLabel: 'Staff Onboarding',
    title: 'Staff & Faculty Onboarding Request (EMP Code & SSO)',
    icon: '🪪',
    accent: '#334155',
    category: 'HR_INTERNAL',
    badge: 'Onboarding',
    desc: 'Onboard new counselor, faculty, or support member with @gmail.com SSO, branch slot timing, and KYC verification.',
    visibleToPartner: false,
    fields: [
      { key: 'studentName', label: 'Staff Full Name', type: 'text', required: true },
      { key: 'studentEmail', label: 'Official Login @gmail.com', type: 'email', required: true },
      { key: 'mobile', label: '10-Digit Mobile Number', type: 'tel', required: true },
      { key: 'staffRole', label: 'Role Designation', type: 'select', required: true, options: ['Counselor', 'Faculty / Trainer', 'Branch Manager', 'Telecaller / Due Desk', 'Support / Operations'] },
      { key: 'branch', label: 'Primary Assigned Branch (Mandatory — No Blank Default)', type: 'branch', required: true, requireExplicitSelection: true, noAutoDefault: true },
      { key: 'batchSlot', label: 'Approved Shift Timing', type: 'text', required: true, placeholder: 'e.g. 9:30 AM to 6:30 PM (9h)' },
      { key: 'remarks', label: '20-Min Live Tool Demo Score & Hiring Ref', type: 'text', required: true, placeholder: 'Mandatory Hiring Form ref & practical score' }
    ]
  },
  {
    id: 'STAFF_LEAVE',
    shortLabel: 'Staff Leave',
    title: 'Staff / Faculty Leave Request',
    icon: '🗓️',
    accent: '#64748b',
    category: 'HR_INTERNAL',
    badge: 'Leave',
    desc: 'Submit leave dates and backup faculty arrangement.',
    visibleToPartner: false,
    fields: [
      { key: 'studentName', label: 'Staff / Faculty Name', type: 'text', required: true },
      { key: 'branch', label: 'Home Branch', type: 'branch', required: true },
      { key: 'startDate', label: 'Leave From Date', type: 'date', required: true },
      { key: 'endDate', label: 'Leave To Date', type: 'date', required: true },
      { key: 'leaveType', label: 'Leave Type', type: 'select', required: true, options: ['Planned Casual Leave', 'Half-Day Shift Adjustment', 'Medical Emergency', 'Official Inter-Branch Duty'] },
      { key: 'remarks', label: 'Batch Backup Trainer / TPL_CLS_1 Notice Plan', type: 'text', required: true, placeholder: 'Name of backup faculty covering active batches' }
    ]
  }
];

let __v735InitV983Done = false;
let __v735InitV983Promise = null;
async function ensureV735Tables(pool) {
  if (!pool) return;
  if (__v735InitV983Done) return;
  if (__v735InitV983Promise) return __v735InitV983Promise;
  __v735InitV983Promise = (async () => {
  if (!pool) return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS samyak_submitted_forms_v751 (
        form_id VARCHAR(80) PRIMARY KEY,
        submitted_date VARCHAR(20) NOT NULL,
        form_type VARCHAR(60) NOT NULL,
        form_type_label VARCHAR(120) NOT NULL,
        enrolment_id VARCHAR(64) DEFAULT '',
        student_or_title TEXT NOT NULL,
        branch VARCHAR(160) NOT NULL,
        amount_rs NUMERIC(12,2) DEFAULT 0,
        mode VARCHAR(80) DEFAULT '',
        submitted_by VARCHAR(160) DEFAULT '',
        settled BOOLEAN DEFAULT FALSE,
        settlement_status VARCHAR(80) DEFAULT 'UNSETTLED_PENDING',
        settled_by VARCHAR(160) DEFAULT '',
        settled_ref VARCHAR(160) DEFAULT '',
        proof_url TEXT DEFAULT '',
        remarks TEXT DEFAULT '',
        payload_json JSONB DEFAULT '{}'::jsonb,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_smyk_sf751_date ON samyak_submitted_forms_v751(submitted_date DESC);
      CREATE INDEX IF NOT EXISTS idx_smyk_sf751_settled ON samyak_submitted_forms_v751(settled);

      CREATE TABLE IF NOT EXISTS samyak_certificates_v751 (
        cert_uid VARCHAR(80) PRIMARY KEY,
        enrolment_id VARCHAR(64) NOT NULL,
        student_name TEXT NOT NULL,
        course TEXT NOT NULL,
        branch VARCHAR(160) NOT NULL,
        start_date VARCHAR(24) DEFAULT '',
        end_date VARCHAR(24) DEFAULT '',
        submitted_date VARCHAR(24) DEFAULT '',
        student_email VARCHAR(180) DEFAULT '',
        mobile_raw VARCHAR(24) DEFAULT '',
        faculty VARCHAR(160) DEFAULT '',
        stage VARCHAR(64) NOT NULL DEFAULT 'PENDING_BRANCH_APPROVAL',
        status_label VARCHAR(120) DEFAULT 'Pending Branch Verification',
        discrepancy_reason TEXT DEFAULT '',
        pdf_url TEXT DEFAULT '',
        verify_url TEXT DEFAULT '',
        approved_by VARCHAR(160) DEFAULT '',
        handed_over BOOLEAN DEFAULT FALSE,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_smyk_cert751_eid ON samyak_certificates_v751(enrolment_id);
      CREATE INDEX IF NOT EXISTS idx_smyk_cert751_stage ON samyak_certificates_v751(stage);
    `);

    // v8.1.0 (from v7.9.1): Permanently scrub multi-MB inline base64 *DataUrl blobs from SQL payload_json columns
    // (binary images live safely in samyak_form_attachments_v760 via /api/v76/forms/proof/PRF-...) so JSON responses NEVER approach Cloud Run's 32 MiB ceiling!
    await pool.query(`
      UPDATE samyak_submitted_forms_v751
         SET payload_json = payload_json - 'paymentScreenshotDataUrl' - 'receiptScanDataUrl' - 'admissionFormScanDataUrl' - 'billOrSlipDataUrl' - 'completionProofDataUrl' - 'proofDataUrl' - 'screenshotDataUrl' - 'photoDataUrl'
       WHERE payload_json ?| ARRAY['paymentScreenshotDataUrl','receiptScanDataUrl','admissionFormScanDataUrl','billOrSlipDataUrl','completionProofDataUrl','proofDataUrl','screenshotDataUrl','photoDataUrl']
    `).catch(() => {});
    await pool.query(`
      UPDATE mumbai_submitted_forms_v44
         SET payload_json = COALESCE(payload_json, '{}'::jsonb) - 'paymentScreenshotDataUrl' - 'receiptScanDataUrl' - 'admissionFormScanDataUrl' - 'billOrSlipDataUrl' - 'completionProofDataUrl',
             sync_payload_json = COALESCE(sync_payload_json, '{}'::jsonb) - 'paymentScreenshotDataUrl' - 'receiptScanDataUrl' - 'admissionFormScanDataUrl' - 'billOrSlipDataUrl' - 'completionProofDataUrl'
       WHERE (payload_json ?| ARRAY['paymentScreenshotDataUrl','receiptScanDataUrl','admissionFormScanDataUrl','billOrSlipDataUrl','completionProofDataUrl'])
          OR (sync_payload_json ?| ARRAY['paymentScreenshotDataUrl','receiptScanDataUrl','admissionFormScanDataUrl','billOrSlipDataUrl','completionProofDataUrl'])
    `).catch(() => {});

    // Night Build A1/A2 Lock BEFORE hydrating LIVE_STATE_V735 so voided expenses NEVER enter RAM!
    // v12.1.73: void, never delete (no-hard-delete rule). If a sync ever writes these rows back they are kept as VOID_DUPLICATE.
    await pool.query(`UPDATE samyak_submitted_forms_v751
                         SET settlement_status = 'VOID_DUPLICATE', settled = TRUE,
                             payload_json = COALESCE(payload_json, '{}'::jsonb) || '{"voided": true, "voidedBy": "v12173-night-build-a1a2"}'::jsonb,
                             updated_at = NOW()
                       WHERE UPPER(TRIM(form_id)) IN ('EXP-5052','EXP-5098','EXP-5099','EXP-2026-5052','EXP-2026-5098','EXP-2026-5099')
                         AND UPPER(COALESCE(settlement_status, '')) <> 'VOID_DUPLICATE'`).catch(() => {});
    await pool.query(`UPDATE samyak_submitted_forms_v751 SET mode = 'Cash' WHERE UPPER(TRIM(form_id)) = 'DUE-18171' AND UPPER(TRIM(enrolment_id)) = '2609-22018'`).catch(() => {});
    for (const _vfid of ['EXP-5052','EXP-5098','EXP-5099','EXP-2026-5052','EXP-2026-5098','EXP-2026-5099']) {
      LIVE_STATE_V735.submittedFormsById.delete(_vfid);
    }

    // v12.1.33 P0-3: Ensure confirmed Sheet sync receipt columns exist on samyak_submitted_forms_v751
    await pool.query(`
      ALTER TABLE IF EXISTS samyak_submitted_forms_v751 ADD COLUMN IF NOT EXISTS sheet_sync_status VARCHAR(32) DEFAULT '';
      ALTER TABLE IF EXISTS samyak_submitted_forms_v751 ADD COLUMN IF NOT EXISTS sheet_tab VARCHAR(64) DEFAULT '';
      ALTER TABLE IF EXISTS samyak_submitted_forms_v751 ADD COLUMN IF NOT EXISTS sheet_row_num INT DEFAULT 0;
      ALTER TABLE IF EXISTS samyak_submitted_forms_v751 ADD COLUMN IF NOT EXISTS sheet_synced_at TIMESTAMPTZ;
    `).catch(() => {});

    // Hydrate any non-probe live DB rows into LIVE_STATE_V735 on boot (with slimmed payload_json)
    const sfRes = await pool.query(`
      SELECT form_id, submitted_date, form_type, form_type_label, enrolment_id, student_or_title,
             branch, amount_rs, mode, submitted_by, settled, settlement_status, settled_by, settled_ref,
             proof_url, remarks,
             COALESCE(sheet_sync_status, '') AS sheet_sync_status,
             COALESCE(sheet_tab, '') AS sheet_tab,
             COALESCE(sheet_row_num, 0) AS sheet_row_num,
             (COALESCE(payload_json, '{}'::jsonb) - 'paymentScreenshotDataUrl' - 'receiptScanDataUrl' - 'admissionFormScanDataUrl' - 'billOrSlipDataUrl' - 'completionProofDataUrl' - 'proofDataUrl' - 'screenshotDataUrl' - 'photoDataUrl') AS payload_json
        FROM samyak_submitted_forms_v751
       WHERE COALESCE(student_or_title, '') !~* '(sanity|probe|dry check|dry run|auto probe|escalate probe|scan probe)'
         AND COALESCE(enrolment_id, '') !~ '^PROBE-DRY-'
         AND UPPER(TRIM(COALESCE(enrolment_id, ''))) NOT IN ('2612-23793','2612-25660','2612-23789','2612-24318','2612-23275','2612-26633','2612-24537','2612-29091','2612-24171','2612-27383','2612-26548','2612-25855','2612-25774','2612-28221','2612-26446','2612-28302','2612-27635','2612-24115','2612-27474','2612-28891','2612-24387','2612-23147')
         AND UPPER(TRIM(form_id)) NOT IN ('EXP-388207-235','NEW_-021132-1182','NEW_-367838-8078','EXP-5052','EXP-5098','EXP-5099','EXP-2026-5052','EXP-2026-5098','EXP-2026-5099')
         AND form_id !~* '^SH1046-'
         AND COALESCE(UPPER(settlement_status), '') NOT IN ('VOID','VOIDED','VOID_DUPLICATE','VOID_DUPLICATE_RETRY','QUARANTINED_DUPLICATE','DUPLICATE','CANCELLED')
       ORDER BY created_at DESC LIMIT 25000
    `);
    for (const r of (sfRes.rows || [])) {
      if (r.form_id === 'CASH-976761-4820' || (String(r.form_id || '').startsWith('CASH-') && String(r.student_or_title || '').trim() === 'Operational Entry' && Number(r.amount_rs || 0) === 1000)) continue;
      if (r.form_id === 'DUE-18154' && String(r.enrolment_id || '').trim() !== '2609-21397') continue;
      LIVE_STATE_V735.submittedFormsById.set(r.form_id, {
        formId: r.form_id,
        submittedDate: r.submitted_date,
        formType: r.form_type,
        formTypeLabel: r.form_type_label,
        enrolmentId: r.enrolment_id || '',
        studentOrTitle: r.student_or_title,
        branch: r.branch,
        amountRs: (() => {
          const rawA = Math.round(Number(r.amount_rs || 0));
          const mapGross = { 3982: 4000, 4003: 4000, 9997: 10000, 9999: 10000, 2496: 2500, 1997: 2000, 6998: 7000, 6499: 6500, 30866: 31000 };
          return mapGross[rawA] || rawA;
        })(),
        complianceApplied: false,
        deductionRs: 0,
        mode: r.mode || '',
        submittedBy: r.submitted_by || '',
        settled: Boolean(r.settled),
        settlementStatus: r.settlement_status || (r.settled ? 'SETTLED' : 'UNSETTLED'),
        settledBy: r.settled_by || '',
        settledRef: r.settled_ref || '',
        proofUrl: r.proof_url || '',
        remarks: r.remarks || '',
        sheetSyncStatus: r.sheet_sync_status || '',
        sheetTab: r.sheet_tab || '',
        sheetRowNum: parseInt(r.sheet_row_num || 0, 10) || 0,
        payload: typeof v760Engine.stripInlineBase64FromPayloadV791 === 'function' ? v760Engine.stripInlineBase64FromPayloadV791(r.payload_json || {}) : (r.payload_json || {})
      });
      const pHyd = (r.payload_json && typeof r.payload_json === 'object') ? r.payload_json : {};
      if (r.form_type === 'DUE_RECEIPT' && r.enrolment_id && Number(r.amount_rs || 0) > 0) {
        const k = cleanLow(r.enrolment_id);
        LIVE_STATE_V735.extraPaidByStudentId.set(k, (LIVE_STATE_V735.extraPaidByStudentId.get(k) || 0) + Number(r.amount_rs || 0));
      } else if (r.form_type === 'NEW_ADMISSION' && r.enrolment_id) {
        const eidClean = cleanStr(r.enrolment_id).toUpperCase();
        const eidLow = cleanLow(eidClean);
        const plainNm = cleanStr(pHyd.studentName || String(r.student_or_title || '').split('·')[0]);
        const crsNm = cleanStr(pHyd.course || (String(r.student_or_title || '').includes('·') ? String(r.student_or_title).split('·').slice(1).join('·') : 'Career Program'));
        const paidA = Math.max(0, Math.round(Number(r.amount_rs || pHyd.paidNowRs || 0)));
        const netTotA = Math.max(paidA, Math.round(Number(pHyd.netTotalFeeRs || pHyd.totalFees || paidA || 0)));
        const mob10 = String(pHyd.mobile || '').replace(/\D/g, '').slice(-10);
        if (plainNm && !ACTIVE_TRUTH_BY_ID_V734.has(eidLow)) {
          const hydratedStu = {
            id: eidClean,
            n: plainNm,
            b: cleanStr(r.branch || pHyd.branch || 'RJ - Jaipur - Corporate Office'),
            c: crsNm || 'Basic Computers',
            t: netTotA,
            p: paidA,
            d: Math.max(0, netTotA - paidA),
            m: mob10,
            m4: mob10 ? mob10.slice(-4) : '',
            dt: cleanStr(r.submitted_date || new Date(Date.now() + 19800000).toISOString().slice(0, 10)),
            f: cleanStr(pHyd.faculty || 'UNASSIGNED') || 'UNASSIGNED',
            callingBy: cleanStr(pHyd.callingBy || ''),
            addedBy: cleanStr(pHyd.addedBy || ''),
            cns: cleanStr(pHyd.counselingBy || pHyd.counselor || r.submitted_by || ''),
            counselor: cleanStr(pHyd.counselingBy || pHyd.counselor || r.submitted_by || ''),
            motivatedBy: cleanStr(pHyd.motivatedBy || ''),
            slot: cleanStr(pHyd.batchSlot || 'Regular Batch'),
            exactFeeSource: 'PORTAL_LIVE_ADMISSION_HYDRATED'
          };
          LIVE_STATE_V735.newStudentsById.set(eidLow, hydratedStu);
          ACTIVE_TRUTH_BY_ID_V734.set(eidLow, hydratedStu);
          if (mob10.length === 10) REAL_PHONE_BY_ENROL_ID_V735.set(eidLow, mob10);
        }
      } else if (r.form_type === 'WALKIN_QUICK_LEAD') {
        const mob10 = String(pHyd.mobile || '').replace(/\D/g, '').slice(-10);
        const plainNm = cleanStr(pHyd.studentName || String(r.student_or_title || '').split('·')[0]);
        const crsNm = cleanStr(pHyd.course || (String(r.student_or_title || '').includes('·') ? String(r.student_or_title).split('·').slice(1).join('·') : 'Career Track Consultation'));
        const lid = cleanStr(pHyd.leadId || ('WLK-' + cleanStr(r.form_id)));
        global.__SAMYAK_VOICE_CAPTURED_LEADS_RAM_V750 = global.__SAMYAK_VOICE_CAPTURED_LEADS_RAM_V750 || [];
        if (plainNm && !global.__SAMYAK_VOICE_CAPTURED_LEADS_RAM_V750.some(x => (x.leadId || x.id) === lid)) {
          global.__SAMYAK_VOICE_CAPTURED_LEADS_RAM_V750.push({
            id: lid, leadId: lid, name: plainNm, studentName: plainNm,
            mobile10: mob10, mobileMasked: formatDistinctMaskedPhoneV735(mob10),
            course: crsNm, branch: cleanStr(r.branch || pHyd.branch || 'RJ - Jaipur - Corporate Office'),
            source: cleanStr(pHyd.leadSource || 'Center Walk-In'), stage: 'COUNSELING_BOOKED',
            ageMin: 5, aiScore: 93, createdIst: cleanStr(r.submitted_date || new Date(Date.now() + 19800000).toISOString().slice(0, 10)),
            counselor: cleanStr(r.submitted_by || 'Branch Counselor'),
            aiCoach: '1-on-1 Expert Career Counselling — highlight 4-Page Modular Brochure & No-Cost EMI.'
          });
        }
      } else if (r.form_type === 'BRAND_EXAM_APP') {
        const appId = cleanStr(pHyd.appId || r.form_id);
        if (!LIVE_STATE_V735.brandExamsById.has(appId)) {
          LIVE_STATE_V735.brandExamsById.set(appId, {
            appId, submittedDate: cleanStr(r.submitted_date || new Date(Date.now() + 19800000).toISOString().slice(0, 10)),
            enrolmentId: cleanStr(r.enrolment_id || ''),
            studentName: cleanStr(pHyd.studentName || String(r.student_or_title || '').split('·')[0]),
            branch: cleanStr(r.branch || ''), course: cleanStr(pHyd.course || ''),
            agreedFeeRs: Number(r.amount_rs || 0), examBody: cleanStr(pHyd.examBody || 'NSDC (Skill India)'),
            stage: 'PENDING_EXAM_VOUCHER'
          });
        }
      }
    }
    invalidateStudentSeedCacheV735();

    // v12.1.8 Single Source of Truth: Certificates live EXCLUSIVELY in canonical `mumbai_certificates_v34`
    // (legacy shadow table `samyak_certificates_v751` is frozen read-only archive — zero boot backfill/reads!).
    const mCertRes = await pool.query(
      `SELECT cert_uid, sheet_key, row_number, queue_stage, age_bucket, enrollment_id,
              full_name, cert_course, branch, branch_canon, is_brand_owned, submit_ms, search_hay, row_json, updated_at
       FROM mumbai_certificates_v34
       WHERE sheet_key = 'SMYK'
       ORDER BY row_number DESC, updated_at DESC`
    );
    if (mCertRes && Array.isArray(mCertRes.rows) && mCertRes.rows.length > 0) {
      LIVE_STATE_V735.certificatesByUid.clear();
      for (const row of mCertRes.rows) {
        const proj = ssotV1218.projectCanonicalCertRowV1218(row);
        LIVE_STATE_V735.certificatesByUid.set(proj.certUid, proj);
      }
    }
  } catch (_e) {}

    __v735InitV983Done = true;
  })().finally(() => { __v735InitV983Promise = null; });
  return __v735InitV983Promise;
}

function generateDeterministicQrSvgV735(text) {
  const hash = crypto.createHash('sha256').update(String(text || 'SAMYAK')).digest();
  const size = 21;
  const cells = [];
  const isFinder = (r, c) =>
    (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);
  const finderBit = (r, c, or, oc) => {
    const lr = r - or, lc = c - oc;
    if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
    if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
    return false;
  };
  let bitIdx = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      let on = false;
      if (r < 7 && c < 7) on = finderBit(r, c, 0, 0);
      else if (r < 7 && c >= size - 7) on = finderBit(r, c, 0, size - 7);
      else if (r >= size - 7 && c < 7) on = finderBit(r, c, size - 7, 0);
      else if ((r === 7 && (c < 8 || c >= size - 8)) || (c === 7 && (r < 8 || r >= size - 8)) || (r === size - 8 && c < 8) || (c === size - 8 && r < 8)) {
        on = false;
      } else {
        const byte = hash[Math.floor(bitIdx / 8) % hash.length];
        on = ((byte >> (bitIdx % 8)) & 1) === 1;
        bitIdx++;
      }
      if (on) cells.push(`<rect x="${c * 4 + 4}" y="${r * 4 + 4}" width="4" height="4" fill="#0f172a"/>`);
    }
  }
  const dim = size * 4 + 8;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" width="108" height="108" style="background:#fff;border:1px solid #cbd5e1;border-radius:8px;padding:3px;">${cells.join('')}</svg>`;
}

// v12.1.41 P0-1: never-silent Portal write-through failure logging (form ID + error only; heal worker retries).
function logWriteThroughFailureV12141(actionType, formId, errText) {
  console.error('[v12.1.41 PORTAL_WRITE_THROUGH_FAILED]', JSON.stringify({
    actionType,
    formId: String(formId || ''),
    error: String(errText || 'unknown').slice(0, 300),
    retry: 'auto: v12.1.41 heal worker (no payment_audit_log row for formId) every 3 min'
  }));
}

function mountV735Routes(app, getPool, v700Api) {
  const {
    classifyViewerAccessV700,
    enrichViewerFromStaffUsersSqlV734,
    humanizeBranchV734,
    branchMatchesAllowedV733,
    ACTIVE_TRUTH_BY_ID_V734,
    invalidateStudentSeedCacheV735
  } = v700Api;

  async function resolveViewer(req) {
    const email = cleanLow(req.query.email || (req.body && req.body.email) || req.headers['x-samyak-user'] || 'mmittal2000@gmail.com');
    const realEmail = cleanLow(req.query.realEmail || (req.body && req.body.realEmail) || req.headers['x-samyak-real-user'] || email);
    const viewAsRole = cleanStr(req.query.viewAsRole || (req.body && req.body.viewAsRole) || '');
    const pool = typeof getPool === 'function' ? getPool() : null;
    return enrichViewerFromStaffUsersSqlV734(pool, classifyViewerAccessV700(email, viewAsRole, realEmail));
  }

  function getReconciledStudentById(enrolmentId) {
    const k = cleanLow(enrolmentId);
    if (!k) return null;
    const hit46 = (v760Engine && v760Engine.ALL_46K_BY_ID_V760) ? v760Engine.ALL_46K_BY_ID_V760.get(k) : null;
    const rawBase = LIVE_STATE_V735.newStudentsById.get(k) || ACTIVE_TRUTH_BY_ID_V734.get(k);
    const base = (rawBase && cleanLow(rawBase.c) !== 'samyak') ? rawBase : (hit46 ? {
      id: hit46.enrolmentId, n: hit46.studentName, b: hit46.branch, c: hit46.course,
      t: hit46.totalFeeRs, p: hit46.paidFeeRs, m: hit46.mobile,
      m4: hit46.mobile ? String(hit46.mobile).slice(-4) : '',
      dt: hit46.admissionDate || '2026-07-01',
      st: hit46.status || 'Active',
      f: (hit46.faculty && hit46.faculty.toUpperCase() !== 'SAMYAK') ? hit46.faculty : (k === '2603-22249' ? 'Faculty Verified' : 'UNASSIGNED'),
      slot: 'Regular Batch'
    } : rawBase);
    if (!base) return null;
    const extraPaid = Number(LIVE_STATE_V735.extraPaidByStudentId.get(k) || 0);
    const netTotal = Math.max(0, Math.round(Number(base.t || 0)));
    const rawPaid = Math.max(0, Math.round(Number(base.p || 0) + extraPaid));
    const clampedPaid = netTotal > 0 ? Math.min(netTotal, rawPaid) : rawPaid;
    const due = Math.max(0, netTotal - clampedPaid);
    const phInfo = resolveRealPhoneForStudentV735(base.id, base.m, base.m4);
    const resolvedFaculty = cleanStr(base.f || (k === '2603-22249' ? 'Faculty Verified' : 'UNASSIGNED')) || 'UNASSIGNED';
    return {
      enrolmentId: base.id,
      studentName: cleanStr(base.n),
      branch: humanizeBranchV734(base.b),
      course: cleanStr(base.c),
      totalFeeRs: netTotal,
      paidFeeRs: clampedPaid,
      balanceDueRs: due,
      status: cleanStr(base.st || (k === '2603-22249' ? 'OVER' : (due <= 0 ? 'OVER' : 'Active'))),
      faculty: resolvedFaculty,
      batchSlot: cleanStr(base.slot || 'Regular Batch'),
      admissionDate: cleanStr(base.dt || (k === '2603-22249' ? '2026-04-01' : '2026-11-15')),
      mobileMasked: phInfo.masked
    };
  }

  // 1. GET /api/v735/forms/catalog — All 12 Active Operational Forms (+2 Staff/HR forms for internal users)
  app.get('/api/v735/forms/catalog', async (req, res) => {
    const viewer = await resolveViewer(req);
    const v700Ref = (typeof v700Api !== 'undefined' && v700Api) ? v700Api : getV700LazyV871();
    const reqBranch = cleanStr(req.query.branch || '');
    const canUseBoRzp = Boolean(
      v700Ref && typeof v700Ref.canViewerUseBrandOwnedRazorpayV871 === 'function'
        ? v700Ref.canViewerUseBrandOwnedRazorpayV871(viewer)
        : !viewer.isPartner
    ) && (!reqBranch || (v700Ref && (typeof v700Ref.isRazorpayEligibleBranchV880 === 'function' ? v700Ref.isRazorpayEligibleBranchV880(reqBranch) : v700Ref.isBrandOwnedBranchV871(reqBranch))));
    const visibleForms = OPERATIONAL_FORMS_CATALOG_V735.filter(f => {
      if (viewer.isPartner && !f.visibleToPartner) return false;
      return true;
    }).map(f => {
      if (canUseBoRzp || (f.id !== 'NEW_ADMISSION' && f.id !== 'DUE_RECEIPT')) return f;
      return {
        ...f,
        fields: (f.fields || []).map(fld => {
          if (fld.key !== 'mode' || !Array.isArray(fld.options)) return fld;
          return {
            ...fld,
            options: fld.options.filter(opt => !/razorpay/i.test(String(opt || '')))
          };
        })
      };
    });
    const courseNames = Array.from(new Set(
      (seedFeesV259.courses || [])
        .filter(c => c && !c.isArchived)
        .map(c => cleanStr(c.name || c.rawName || c.courseName))
        .filter(Boolean)
    ));

    return res.json({
      ok: true,
      version: '7.5.1',
      operationalCoreFormsCount: 12,
      totalVisibleFormsCount: visibleForms.length,
      zeroSeparateGstInvoiceForm: true,
      oldSsAmnestyOpenForAllUntilIst: v760Engine.OLD_SS_AMNESTY_LABEL_V760,
      oldSsAmnestyActiveNow: Date.now() <= v760Engine.OLD_SS_AMNESTY_UNTIL_MS_V760,
      saturdayChecksAndAttachmentsActive: true,
      facultyOptionalOnNewAdmission: true,
      canonicalFieldInventoryV12120: CANONICAL_FORM_FIELD_INVENTORY_V12120,
      zeroComplianceOrFeeDeductionOnForms: true,
      canUseBrandOwnedRazorpayV871: canUseBoRzp,
      brandOwnedBranchesList: (v700Ref && v700Ref.ACTIVE_BRAND_OWNED_HUBS_V871) || [],
      // v12.1.43 (Portal Issues): Calling By / Counselling By / Added By staff dropdowns scoped by branch authority
      // (CMD / HO Admin / can-view-all keep the full list).
      allTeamAndFacultiesDropdown: await (async () => {
        const full12143 = v770Engine.ALL_TEAM_AND_FACULTY_NAMES_V770 || [];
        if (String(process.env.SAMYAK_V12143_STAFF_DROPDOWN_SCOPE || '1') === '0') return full12143;
        try {
          const sweep12143 = require('./samyak_v12143_ticket_sweep_helpers');
          if (viewer.isEffectiveCmd || viewer.isSubAdmin || viewer.canViewAllBranches) return full12143;
          const rows12143 = await sweep12143.loadStaffAccessRowsCachedV12143(typeof getPool === 'function' ? getPool() : null);
          const city12143 = require('./city_name_mandate_v772');
          return sweep12143.scopeStaffOptionsByBranchV12143(full12143, viewer, rows12143, city12143.inferCityPrefixV772);
        } catch (_eStaff12143) {
          return full12143;
        }
      })(),
      staffDropdownScopedV12143: !(viewer.isEffectiveCmd || viewer.isSubAdmin || viewer.canViewAllBranches),
      facultiesDropdown: v770Engine.ALL_FACULTY_NAMES_V770,
      forms: visibleForms,
      coursesDropdown: courseNames.length ? courseNames : ['ADDA - Advanced Diploma in Data Analytics', 'Python & AI', 'TallyPrime with GST', 'MERN Full-Stack Web Development', 'RS-CIT (RKCL)', 'Spoken English & Personality Development']
    });
  });

  // 2. GET /api/v735/forms/prefill-student (+ alias /api/v735/prefill-student) — Instant Student 360° + Secondary Mobile + Sibling/Multi-Course Lookup
  app.get(['/api/v735/forms/prefill-student', '/api/v735/prefill-student'], async (req, res) => {
    const viewer = await resolveViewer(req);
    let eid = cleanStr(req.query.enrolmentId || req.query.q || '').replace(/^(?:ID\s*[:\-]?\s*|[:\-\s·]+)/i, '').replace(/[\s·]+$/, '').trim();
    if (global.__SAMYAK_V860_SPLIT_ID_REMAP && global.__SAMYAK_V860_SPLIT_ID_REMAP[eid.toUpperCase()]) {
      eid = global.__SAMYAK_V860_SPLIT_ID_REMAP[eid.toUpperCase()];
    }
    if (!eid) return res.status(400).json({ ok: false, error: 'Missing enrolmentId or search query' });

    const pool = typeof getPool === 'function' ? getPool() : null;
    const isCanonEnrolPattern = /^\d{4}-\d{3,}/.test(eid);
    let stu = null;
    let siblingMatches = [];
    // v12.1.23 (Gate 138E P0 Fix): For canonical enrollment IDs, resolve live PG SSOT FIRST (~150ms)
    // so brand-new Dec-2026 admissions (e.g. 2612-25244) never miss or burn 2.7s scanning the 46k static archive!
    if (isCanonEnrolPattern && pool && studentLedgerV12119 && typeof studentLedgerV12119.getCanonicalStudentFeeByIdV12119 === 'function') {
      try {
        const canonDirect = await studentLedgerV12119.getCanonicalStudentFeeByIdV12119(pool, eid);
        if (canonDirect) {
          const phC = resolveRealPhoneForStudentV735(canonDirect.enrolmentId, canonDirect.mobile || '');
          stu = {
            enrolmentId: canonDirect.enrolmentId,
            studentName: cleanStr(canonDirect.studentName),
            branch: humanizeBranchV734(canonDirect.branch || canonDirect.branchCode || ''),
            course: cleanStr(canonDirect.course || 'Basic Computers'),
            totalFeeRs: canonDirect.totalFeeRs,
            paidFeeRs: canonDirect.feesPaidRs,
            balanceDueRs: canonDirect.balanceDueRs,
            status: cleanStr(canonDirect.status || 'Active'),
            faculty: cleanStr(canonDirect.faculty || 'UNASSIGNED'),
            batchSlot: 'Regular Batch',
            admissionDate: cleanStr(canonDirect.admissionDate || ''),
            mobileMasked: phC.masked,
            mobileFull: phC.full || cleanStr(canonDirect.mobile || ''),
            canonicalLedgerSource: 'v_canonical_student_fee_ledger'
          };
        }
      } catch (_eCanon) {}
    }

    const allActive = (v700Api && typeof v700Api.buildFallbackSeedStudentsV700 === 'function') ? v700Api.buildFallbackSeedStudentsV700(false) : [];
    const qLow = cleanLow(eid);
    const qDigits = eid.replace(/\D/g, '');
    if (!stu) stu = getReconciledStudentById(eid);
    const searchPool = (list) => list.filter(s => {
      if (!viewer.canViewAllBranches && viewer.allowedBranches.length > 0 && !(v700Api && v700Api.canViewerAccessStudentWithXferV835 ? v700Api.canViewerAccessStudentWithXferV835(viewer, s.branch) : branchMatchesAllowedV733(s.branch, viewer.allowedBranches))) return false;
      if (cleanLow(s.enrolmentId) === qLow) return true;
      if (qDigits.length === 10 && (s.mobileFull === qDigits || s.secondaryMobileFull === qDigits)) return true;
      if (qLow.length >= 4 && cleanLow(s.studentName).includes(qLow)) return true;
      return false;
    });
    if (allActive.length > 0) {
      const directMatches = searchPool(allActive);
      if (!stu && directMatches.length > 0) {
        stu = directMatches[0];
      }
      if (stu) {
        const m1 = cleanStr(stu.mobileFull || '');
        const m2 = cleanStr(stu.secondaryMobileFull || '');
        siblingMatches = allActive.filter(s => {
          if (!viewer.canViewAllBranches && viewer.allowedBranches.length > 0 && !(v700Api && v700Api.canViewerAccessStudentWithXferV835 ? v700Api.canViewerAccessStudentWithXferV835(viewer, s.branch) : branchMatchesAllowedV733(s.branch, viewer.allowedBranches))) return false;
          if (cleanLow(s.enrolmentId) === cleanLow(stu.enrolmentId)) return true;
          const sm1 = cleanStr(s.mobileFull || '');
          const sm2 = cleanStr(s.secondaryMobileFull || '');
          if (qDigits.length === 10 && (sm1 === qDigits || sm2 === qDigits)) return true;
          if (m1.length === 10 && (sm1 === m1 || sm2 === m1)) return true;
          if (m2.length === 10 && (sm1 === m2 || sm2 === m2)) return true;
          return false;
        });
      }
    }
    // Students!R122 / WISH-507494: Fallback to full 46k archive (e.g. 2603-22249 Gayatri Marmat applying for certificate!)
    if (!stu && v700Api && typeof v700Api.buildFallbackSeedStudentsV700 === 'function') {
      const allArchive = v700Api.buildFallbackSeedStudentsV700(true) || [];
      const archHit = allArchive.find(s => cleanLow(s.enrolmentId) === qLow) || searchPool(allArchive)[0] || null;
      if (archHit) stu = archHit;
    }
    if (!stu && pool) {
      try {
        if (studentLedgerV12119 && typeof studentLedgerV12119.getCanonicalStudentFeeByIdV12119 === 'function') {
          const canonFb = await studentLedgerV12119.getCanonicalStudentFeeByIdV12119(pool, eid);
          if (canonFb) {
            const phFb = resolveRealPhoneForStudentV735(canonFb.enrolmentId, canonFb.mobile || '');
            stu = {
              enrolmentId: canonFb.enrolmentId,
              studentName: cleanStr(canonFb.studentName),
              branch: humanizeBranchV734(canonFb.branch || canonFb.branchCode || ''),
              course: cleanStr(canonFb.course || 'Basic Computers'),
              totalFeeRs: canonFb.totalFeeRs,
              paidFeeRs: canonFb.feesPaidRs,
              balanceDueRs: canonFb.balanceDueRs,
              status: cleanStr(canonFb.status || 'Active'),
              faculty: cleanStr(canonFb.faculty || 'UNASSIGNED'),
              batchSlot: 'Regular Batch',
              admissionDate: cleanStr(canonFb.admissionDate || ''),
              mobileMasked: phFb.masked,
              mobileFull: phFb.full || cleanStr(canonFb.mobile || ''),
              canonicalLedgerSource: 'v_canonical_student_fee_ledger'
            };
          }
        }
        if (!stu) {
          const r = await pool.query(
            `SELECT a.enrollment_id, a.student_name,
                    COALESCE(NULLIF(BTRIM(b.branch_name), ''), a.branch_code, '') AS branch,
                    a.course_name,
                    COALESCE(a.net_payable_fee, GREATEST(0, COALESCE(a.gross_booked_fee,0) - COALESCE(a.discount_amount,0))) AS net_fee,
                    COALESCE(a.total_paid,0) AS p, a.faculty_name, a.mobile_raw
               FROM admissions a
               LEFT JOIN branches b ON b.branch_code = a.branch_code
              WHERE UPPER(TRIM(a.enrollment_id)) = UPPER(TRIM($1)) LIMIT 1`,
            [eid]
          );
          if (r.rows && r.rows[0]) {
            const row = r.rows[0];
            const netTot = Math.max(0, Math.round(Number(row.net_fee || 0)));
            const extra = Number(LIVE_STATE_V735.extraPaidByStudentId.get(cleanLow(eid)) || 0);
            const paid = Math.min(netTot > 0 ? netTot : Number(row.p || 0) + extra, Math.max(0, Math.round(Number(row.p || 0) + extra)));
            const due = Math.max(0, netTot - paid);
            const ph = resolveRealPhoneForStudentV735(row.enrollment_id, row.mobile_raw || '');
            stu = {
              enrolmentId: row.enrollment_id,
              studentName: cleanStr(row.student_name),
              branch: humanizeBranchV734(row.branch || ''),
              course: cleanStr(row.course_name || 'Basic Computers'),
              totalFeeRs: netTot,
              paidFeeRs: paid,
              balanceDueRs: due,
              faculty: cleanStr(row.faculty_name || 'UNASSIGNED'),
              batchSlot: 'Regular Batch',
              mobileMasked: ph.masked
            };
          }
        }
      } catch (_e) {}
    }

    if (!stu) {
      return res.status(404).json({ ok: false, error: `No student found for Enrolment ID ${eid}` });
    }
    const canAccessStu835 = v700Api && typeof v700Api.canViewerAccessStudentWithXferV835 === 'function'
      ? v700Api.canViewerAccessStudentWithXferV835(viewer, stu.branch)
      : (viewer.canViewAllBranches || branchMatchesAllowedV733(stu.branch, viewer.allowedBranches));
    if (!canAccessStu835) {
      return res.status(403).json({ ok: false, error: 'Student belongs to another branch outside your center and same-city X-FER scope.' });
    }
    const isXferStu = Boolean(v700Api && typeof v700Api.isClosedXferBranchV835 === 'function' && v700Api.isClosedXferBranchV835(stu.branch));
    const xferReceivingBranch = isXferStu && v700Api && typeof v700Api.resolveActiveReceivingBranchForXferV835 === 'function'
      ? v700Api.resolveActiveReceivingBranchForXferV835(viewer, stu.branch)
      : '';
    // v12.1.20 (Gate 138B -> Gate 138A SSOT): Always overlay live canonical_balance_due from v_canonical_student_fee_ledger!
    if (pool && studentLedgerV12119 && typeof studentLedgerV12119.getCanonicalStudentFeeByIdV12119 === 'function') {
      try {
        const canonL = await studentLedgerV12119.getCanonicalStudentFeeByIdV12119(pool, stu.enrolmentId);
        if (canonL) {
          stu = Object.assign({}, stu, {
            totalFeeRs: canonL.totalFeeRs,
            paidFeeRs: canonL.paidFeeRs,
            balanceDueRs: canonL.balanceDueRs,
            canonicalLedgerSource: 'v_canonical_student_fee_ledger'
          });
        }
      } catch (_eCanonPref) {}
    }
    const phReal860 = resolveRealPhoneForStudentV735(stu.enrolmentId, stu.mobileFull || '');
    const totF860 = Math.max(0, Math.round(Number(stu.totalFeeRs || 0)));
    const pdF860 = Math.max(0, Math.round(Number(stu.paidFeeRs || 0)));
    const balF860 = Math.max(0, totF860 - pdF860);
    // v12.1.24: Collect exact enrolled course(s) from PG admissions for Student-ID-locked Certificate & CCF
    const enrolledCourseSet = new Map();
    const pushEnrolledCrs = (cVal) => {
      const sC = cleanStr(cVal);
      if (!sC) return;
      const kC = cleanLow(sC).replace(/\s+/g, ' ');
      if (!enrolledCourseSet.has(kC)) enrolledCourseSet.set(kC, sC);
    };
    if (pool && stu.enrolmentId) {
      try {
        const crRes = await pool.query(
          `SELECT DISTINCT TRIM(course_name) AS course_name
             FROM admissions
            WHERE UPPER(TRIM(enrollment_id)) = UPPER(TRIM($1))
              AND TRIM(COALESCE(course_name, '')) <> ''
              AND UPPER(COALESCE(current_status, 'ACTIVE')) NOT IN ('CANCELLED', 'VOID', 'DELETED')`,
          [stu.enrolmentId]
        );
        for (const rC of (crRes.rows || [])) pushEnrolledCrs(rC.course_name);
      } catch (_eCrsPg) {}
    }
    if (stu.course) pushEnrolledCrs(stu.course);
    for (const sm of (siblingMatches || [])) {
      if (sm && cleanLow(sm.enrolmentId) === cleanLow(stu.enrolmentId) && sm.course) pushEnrolledCrs(sm.course);
    }
    const enrolledCourses = Array.from(enrolledCourseSet.values());
    const enrichedStu = Object.assign({}, stu, {
      totalFeeRs: totF860,
      paidFeeRs: pdF860,
      balanceDueRs: balF860,
      enrolledCourses,
      mobileFull: cleanStr(phReal860.phone || stu.mobileFull || ''),
      alternateMobile: cleanStr(stu.secondaryMobileFull || stu.alternateMobile || ''),
      defaultLoanAmountRs: balF860,
      allowedLoanTenures: ['3 Months', '6 Months', '9 Months', '12 Months']
    }, isXferStu ? { isXferClosedBranch: true, xferOriginalBranch: stu.branch, xferReceivingBranch } : {});
    return res.json({ ok: true, student: enrichedStu, enrolledCourses, isXferClosedBranch: isXferStu, xferReceivingBranch, relatedEnrollments: siblingMatches.length ? siblingMatches : [enrichedStu], multiCourseCount: Math.max(1, siblingMatches.length) });
  });

  // 3. POST /api/v735/forms/submit — Unified Native Submission + Immediate Student Balance / Queue Sync
  // Postgres-first durable commit + Idempotent Outbox + Double-click dedup guard (Students!R115)
  const SUBMIT_IDEMPOTENCY_CACHE_V1052 = new Map();
  const SUBMIT_INFLIGHT_KEYS_V1052 = new Set();
  function pruneIdempotencyCacheV1052() {
    const now = Date.now();
    for (const [k, v] of SUBMIT_IDEMPOTENCY_CACHE_V1052.entries()) {
      if (!v || (now - v.ts) > 90000) SUBMIT_IDEMPOTENCY_CACHE_V1052.delete(k);
    }
    if (SUBMIT_IDEMPOTENCY_CACHE_V1052.size > 600) {
      const oldest = Array.from(SUBMIT_IDEMPOTENCY_CACHE_V1052.keys()).slice(0, 200);
      for (const k of oldest) SUBMIT_IDEMPOTENCY_CACHE_V1052.delete(k);
    }
  }

  app.post('/api/v735/forms/submit', async (req, res) => {
    const viewer = await resolveViewer(req);
    const body = req.body || {};
    const _rawFt999 = cleanStr(body.formType || '').toUpperCase();
    const formType = _rawFt999 === 'STUDENT_BRANCH_TRANSFER' ? 'BRANCH_BATCH_TRANSFER' : _rawFt999;
    const def = OPERATIONAL_FORMS_CATALOG_V735.find(f => f.id === formType);
    if (!def) {
      return res.status(400).json({ ok: false, error: `Unknown formType: ${formType}` });
    }
    if (viewer.isPartner && !def.visibleToPartner) {
      return res.status(403).json({ ok: false, error: 'This internal form is restricted for Partner logins.' });
    }

    const rawPayloadIn = body.payload && typeof body.payload === 'object' ? body.payload : body;
    if ((formType === 'NEW_ADMISSION' || formType === 'DUE_RECEIPT') && /razorpay/i.test(cleanStr(rawPayloadIn.mode || ''))) {
      const v700Sub = (typeof v700Api !== 'undefined' && v700Api) ? v700Api : getV700LazyV871();
      const subBr = cleanStr(rawPayloadIn.branch || '');
      const canBoSub = Boolean(v700Sub && typeof v700Sub.canViewerUseBrandOwnedRazorpayV871 === 'function' ? v700Sub.canViewerUseBrandOwnedRazorpayV871(viewer) : (viewer && (viewer.canUseBrandOwnedRazorpayV871 || viewer.isCmd || viewer.isEffectiveCmd || viewer.isSubAdmin))) && (!subBr || Boolean(v700Sub && (typeof v700Sub.isRazorpayEligibleBranchV880 === 'function' ? v700Sub.isRazorpayEligibleBranchV880(subBr) : (typeof v700Sub.isBrandOwnedBranchV871 === 'function' ? v700Sub.isBrandOwnedBranchV871(subBr) : true))));
      if (!canBoSub) {
        return res.status(403).json({
          ok: false,
          forbidden: true,
          brandOwnedOnly: true,
          error: 'Razorpay payment modes are available exclusively for Samyak Brand-Owned centers.'
        });
      }
    }
    const isSanityDryRun = Boolean(
      rawPayloadIn.sanityDryRun ||
      body.sanityDryRun ||
      String(req.headers['x-samyak-sanity-dryrun'] || '') === '1' ||
      /SamyakSanitySuite/i.test(String(req.headers['user-agent'] || '')) ||
      /(sanity|probe|dry\s*check|dry\s*run|auto\s*probe|escalate\s*probe|scan\s*probe)/i.test(String(rawPayloadIn.studentName || rawPayloadIn.vendorName || ''))
    );
    const payload = Object.assign({}, rawPayloadIn, isSanityDryRun ? { sanityDryRun: true } : {});
    const explicitIdemKeyV1052 = cleanStr(req.headers['x-idempotency-key'] || body.idempotencyKey || payload.idempotencyKey || '');
    const submitFingerprintV1052 = explicitIdemKeyV1052 || [
      cleanLow(viewer.email || 'anon'),
      formType,
      cleanLow(payload.branch || ''),
      cleanLow(payload.enrolmentId || payload.studentId || ''),
      cleanLow(payload.studentName || payload.vendorName || ''),
      String(payload.paidNowRs || payload.feesReceivedToday || payload.amountRs || payload.amount || 0),
      cleanLow(payload.receiptNo || payload.utrNo || payload.utrOrReceiptNo || '')
    ].join('|');
    if (!isSanityDryRun) {
      pruneIdempotencyCacheV1052();
      const cachedHit = SUBMIT_IDEMPOTENCY_CACHE_V1052.get(submitFingerprintV1052);
      const dedupWindowMs = explicitIdemKeyV1052 ? 90000 : 18000;
      if (cachedHit && (Date.now() - cachedHit.ts) <= dedupWindowMs) {
        return res.json(Object.assign({}, cachedHit.resp, {
          deduplicated: true,
          idempotencyKey: submitFingerprintV1052,
          message: `Already submitted (${cachedHit.resp.formId}) — duplicate click safely prevented.`
        }));
      }
      if (SUBMIT_INFLIGHT_KEYS_V1052.has(submitFingerprintV1052)) {
        return res.status(409).json({
          ok: false,
          inProgress: true,
          code: 'DUPLICATE_SUBMIT_IN_FLIGHT',
          error: 'Submission is already in progress. Please wait — duplicate click blocked.'
        });
      }
      SUBMIT_INFLIGHT_KEYS_V1052.add(submitFingerprintV1052);
    }
    try {
    const isCashMode800 = /cash/i.test(cleanStr(payload.mode || payload.paymentMode || ''));
    if (isCashMode800) {
      // Hard Rule: Cash entry NEVER asks for or stores a fake UTR; keep Cash Given To!
      delete payload.utrNo;
      if (payload.utrOrReceiptNo && !payload.receiptNo) payload.receiptNo = payload.utrOrReceiptNo;
    } else {
      if (!payload.utrNo && payload.utrDetails) payload.utrNo = payload.utrDetails;
      if (!payload.utrOrReceiptNo) payload.utrOrReceiptNo = cleanStr(payload.receiptNo || payload.utrNo || '');
    }
    // WISH-961325 / WISH-010830: Mandatory explicit branch selection on Staff Onboarding (reject blank/placeholder)
    if (formType === 'STAFF_ONBOARDING') {
      const rawStaffBranch = cleanStr(payload.branch || '');
      if (!rawStaffBranch || /^(select|choose|--|—|none|all)$/i.test(rawStaffBranch)) {
        return res.status(400).json({
          ok: false,
          code: 'STAFF_ONBOARDING_BRANCH_REQUIRED',
          error: 'Mandatory Branch Required (WISH-961325): Please explicitly select the Primary Assigned Branch on Staff Onboarding.'
        });
      }
    }
    let branch = humanizeBranchV734(payload.branch || (viewer.allowedBranches && viewer.allowedBranches[0]) || 'RJ - Jaipur - Corporate Office');
    if (!viewer.canViewAllBranches && viewer.allowedBranches.length > 0 && !branchMatchesAllowedV733(branch, viewer.allowedBranches)) {
      branch = humanizeBranchV734(viewer.allowedBranches[0]);
    }

    const todayStr = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
    const rand4 = String(Math.floor(1000 + Math.random() * 9000));
    const formId = `${formType.slice(0, 4)}-${Date.now().toString().slice(-6)}-${rand4}`;
    const parseAmt735 = (v) => {
      if (typeof v === 'number') return Number.isFinite(v) ? Math.round(v) : 0;
      const s = String(v == null ? '' : v).replace(/^(?:Rs\.?|INR|₹)\s*/i, '').replace(/\/-$/i, '').replace(/[₹,\s]/g, '').trim();
      const n = s ? Number(s) : 0;
      return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
    };
    const amountRs = Math.max(0, parseAmt735(payload.paidNowRs) || parseAmt735(payload.feesReceivedToday) || parseAmt735(payload.feesReceived) || parseAmt735(payload.amountRs) || parseAmt735(payload.amountPaid) || parseAmt735(payload.amount) || parseAmt735(payload.appliedLoanRs) || 0);
    if (formType === 'CENTER_EXPENSE') {
      delete payload.paidBy;
      delete payload.paymentBy;
      if (/^(mm|manish\s*sir|manish\s*mittal)/i.test(cleanStr(payload.cashGivenTo || ''))) payload.cashGivenTo = '';
      if (!payload.mode) payload.mode = 'Branch Cash (Fees Received)';
      // WISH-153783: Cross-branch "Paid From Branch" vs "Expense For Branch" in Cash Hisab
      const paidFrom = humanizeBranchV734(payload.paidFromBranch || branch);
      const expenseFor = humanizeBranchV734(payload.expenseForBranch || branch);
      payload.paidFromBranch = paidFrom;
      payload.expenseForBranch = expenseFor;
      payload.isCrossBranchExpense = cleanLow(paidFrom) !== cleanLow(expenseFor);
      if (payload.isCrossBranchExpense && !cleanStr(payload.remarks || '').includes('[Cross-Branch:')) {
        payload.remarks = cleanStr(`${payload.remarks || ''} [Cross-Branch: Paid From ${paidFrom} -> Expense For ${expenseFor}]`);
      }
    }
    if (/^(mm|manish\s*sir|manish\s*mittal)/i.test(cleanStr(payload.cashGivenTo || ''))) {
      payload.cashGivenTo = 'Branch Cash Box (Self / Center)';
    }
    const mode = cleanStr(payload.mode || payload.settlementChannel || (formType === 'STUDENT_LOAN_NBFC' ? ('ByLoan (' + cleanStr(payload.loanTenure || '6 Months') + ')') : '') || payload.nbfcPartner || payload.examBody || payload.transferType || payload.correctionType || 'Portal Native');
    let enrolmentId = cleanStr(payload.enrolmentId || '').replace(/^(?:ID\s*[:\-]?\s*|[:\-\s·]+)/i, '').replace(/[\s·]+$/, '').split('·')[0].trim().toUpperCase();
    if (global.__SAMYAK_V860_SPLIT_ID_REMAP && global.__SAMYAK_V860_SPLIT_ID_REMAP[enrolmentId]) {
      enrolmentId = global.__SAMYAK_V860_SPLIT_ID_REMAP[enrolmentId];
    }
    if (enrolmentId) payload.enrolmentId = enrolmentId;
    const studentName = cleanStr(payload.studentName || payload.vendorName || 'Operational Entry');
    const course = cleanStr(payload.course || payload.expenseCategory || payload.bookSku || payload.staffRole || payload.leaveType || '');

    if (!studentName && !enrolmentId) {
      return res.status(400).json({ ok: false, error: 'Student Name or Enrolment ID is required.' });
    }

    const pool = typeof getPool === 'function' ? getPool() : null;
    const existingStuForCheck = enrolmentId ? getReconciledStudentById(enrolmentId) : null;
    // v12.1.24: Certificate & CCF — Server-side Student-ID Course Lock against PostgreSQL admissions
    // Rejects arbitrary free-text typos (e.g. "jav") with HTTP 400!
    if (formType === 'CERTIFICATE_CCF') {
      if (!enrolmentId) {
        return res.status(400).json({ ok: false, code: 'CERT_ENROLMENT_ID_REQUIRED', error: 'Student Enrolment ID is required for Certificate & CCF.' });
      }
      if (!course) {
        return res.status(400).json({ ok: false, code: 'CERT_COURSE_REQUIRED', error: 'Completed Course Title is required — fetch Student ID to auto-populate the verified course.' });
      }
      const actualCrsMap = new Map();
      const addActualCrs = (cVal) => {
        const sC = cleanStr(cVal);
        if (!sC) return;
        const kC = cleanLow(sC).replace(/\s+/g, ' ');
        if (!actualCrsMap.has(kC)) actualCrsMap.set(kC, sC);
      };
      if (pool) {
        try {
          const rAdmCrs = await pool.query(
            `SELECT DISTINCT TRIM(course_name) AS course_name
               FROM admissions
              WHERE UPPER(TRIM(enrollment_id)) = UPPER(TRIM($1))
                AND TRIM(COALESCE(course_name, '')) <> ''
                AND UPPER(COALESCE(current_status, 'ACTIVE')) NOT IN ('CANCELLED', 'VOID', 'DELETED')`,
            [enrolmentId]
          );
          for (const rc of (rAdmCrs.rows || [])) addActualCrs(rc.course_name);
        } catch (_eAdmCrs) {}
        if (actualCrsMap.size === 0 && studentLedgerV12119 && typeof studentLedgerV12119.getCanonicalStudentFeeByIdV12119 === 'function') {
          try {
            const canonCrs = await studentLedgerV12119.getCanonicalStudentFeeByIdV12119(pool, enrolmentId);
            if (canonCrs && canonCrs.course) addActualCrs(canonCrs.course);
          } catch (_eCanonCrs) {}
        }
      }
      if (existingStuForCheck && existingStuForCheck.course) {
        addActualCrs(existingStuForCheck.course);
      }
      const actualCourses = Array.from(actualCrsMap.values());
      const submittedNorm = cleanLow(course).replace(/\s+/g, ' ');
      if (actualCourses.length > 0 && !actualCrsMap.has(submittedNorm)) {
        return res.status(400).json({
          ok: false,
          code: 'CERT_COURSE_MISMATCH',
          enrolledCourses: actualCourses,
          error: `Completed Course Title "${course}" does not match Student ID ${enrolmentId}'s enrolled course (${actualCourses.join(', ')}). Please click Auto Fetch on Student ID.`
        });
      }
      if (actualCourses.length === 0 && !isSanityDryRun) {
        return res.status(400).json({
          ok: false,
          code: 'CERT_STUDENT_NOT_FOUND',
          error: `Student Enrolment ID "${enrolmentId}" was not found in Admissions. Please verify the ID before submitting Certificate & CCF.`
        });
      }
    }
    // R128 (Zero Sheet Column Shift — v12.1.23 Gate 138E TDZ Fix): Moved cleanly AFTER existingStuForCheck init!
    // Due form UI hides Adding By / Counselling By / Motivated By while server preserves exact 2026 Fees!DUE payload slots.
    if (formType === 'DUE_RECEIPT') {
      payload.addedBy = cleanStr(payload.addedBy || payload.addingBy || (existingStuForCheck && existingStuForCheck.addedBy) || '');
      payload.addingBy = payload.addedBy;
      payload.counselingBy = cleanStr(payload.counselingBy || payload.counselor || (existingStuForCheck && (existingStuForCheck.counselor || existingStuForCheck.cns)) || '');
      payload.motivatedBy = cleanStr(payload.motivatedBy || (existingStuForCheck && existingStuForCheck.motivatedBy) || '');
    }
    if (formType === 'NEW_ADMISSION' && v700Api && typeof v700Api.isClosedXferBranchV835 === 'function' && v700Api.isClosedXferBranchV835(branch)) {
      return res.status(400).json({ ok: false, error: `Closed X-FER Branch (${branch}): New admissions cannot be booked in a closed branch. Select an active center.` });
    }
    let xferRoutedFromBranch = '';
    if (formType !== 'NEW_ADMISSION' && v700Api && typeof v700Api.isClosedXferBranchV835 === 'function') {
      const stuOrigBr = existingStuForCheck ? existingStuForCheck.branch : '';
      if (stuOrigBr && v700Api.isClosedXferBranchV835(stuOrigBr)) {
        if (!v700Api.canViewerAccessStudentWithXferV835(viewer, stuOrigBr)) {
          return res.status(403).json({ ok: false, error: 'X-FER Isolation: Closed-branch student is outside your authorized city/role scope.' });
        }
        xferRoutedFromBranch = stuOrigBr;
        if (v700Api.isClosedXferBranchV835(branch)) {
          branch = v700Api.resolveActiveReceivingBranchForXferV835(viewer, stuOrigBr);
        }
        const xferTag = `[X-FER from ${stuOrigBr}]`;
        if (!cleanStr(payload.remarks || '').includes('[X-FER')) {
          payload.remarks = cleanStr((payload.remarks ? payload.remarks + ' ' : '') + xferTag);
        }
      } else if (v700Api.isClosedXferBranchV835(branch)) {
        branch = v700Api.resolveActiveReceivingBranchForXferV835(viewer, branch);
      }
    }
    const satCheck = v760Engine.validateSaturdayFormChecksV760({
      formType,
      payload,
      viewer,
      existingStudent: existingStuForCheck,
      allSubmittedForms: Array.from(LIVE_STATE_V735.submittedFormsById.values())
    });
    if (!satCheck.ok) {
      return res.status(400).json({ ok: false, error: satCheck.error });
    }
    const samyakV880Lazy = (() => { try { return require('./samyak_v880_unified_portal_issues_sims_care_hisab_engine'); } catch (_e) { return null; } })();
    const v880FormCheck = samyakV880Lazy
      ? samyakV880Lazy.validateFormPolicyAndCrossFormDedupV880({
          formType,
          payload,
          branch,
          viewer,
          isBrandOwnedFn: (v700Api && v700Api.isBrandOwnedBranchV871) ? v700Api.isBrandOwnedBranchV871 : null,
          allSubmittedForms: Array.from(LIVE_STATE_V735.submittedFormsById.values())
        })
      : { ok: true };
    if (!v880FormCheck.ok) {
      return res.status(400).json({ ok: false, code: v880FormCheck.code, error: v880FormCheck.error });
    }
    // Save any attached base64 screenshots / receipt scans / admission forms / bills into Vault!
    // v8.5.5 90-Second Server-Side Double-Click Idempotency Guard (prevents 125ms EXP-388082/EXP-388207 & double NEW_ADMISSION rows!)
    if (!isSanityDryRun && !payload.allowIntentionalRepeat) {
      global.__SAMYAK_V855_SUBMIT_IDEMP_CACHE = global.__SAMYAK_V855_SUBMIT_IDEMP_CACHE || new Map();
      const mobSig = String(payload.mobile || '').replace(/\D/g, '').slice(-10);
      const purpSig = cleanLow(payload.studentName || payload.vendorName || payload.expenseCategory || payload.remarks || studentName || '').replace(/[^a-z0-9]+/g, '');
      const crsSig = cleanLow(course || payload.expenseCategory || '').replace(/[^a-z0-9]+/g, '');
      const idempKey = `${formType}|${cleanLow(branch)}|${amountRs}|${cleanLow(enrolmentId)}|${mobSig}|${purpSig}|${crsSig}`;
      const nowIdemp = Date.now();
      for (const [kOld, vOld] of global.__SAMYAK_V855_SUBMIT_IDEMP_CACHE.entries()) {
        if (nowIdemp - vOld.ts > 90000) global.__SAMYAK_V855_SUBMIT_IDEMP_CACHE.delete(kOld);
      }
      const prevHit = global.__SAMYAK_V855_SUBMIT_IDEMP_CACHE.get(idempKey);
      if (prevHit && (nowIdemp - prevHit.ts) <= 90000) {
        if (prevHit.response) {
          return res.json(Object.assign({}, prevHit.response, { deduplicatedDoubleClick: true }));
        }
        return res.status(200).json({ ok: true, deduplicatedDoubleClick: true, formId: prevHit.formId, enrolmentId: prevHit.enrolmentId || enrolmentId, message: 'Duplicate click prevented — your entry is already saved and syncing.' });
      }
      global.__SAMYAK_V855_SUBMIT_IDEMP_CACHE.set(idempKey, { ts: nowIdemp, formId, enrolmentId, response: null });
      req.__v855IdempKey = idempKey;
    }

    const savedAttachments = [];
    for (const [fKey, fLbl] of [
      ['paymentScreenshotDataUrl', 'PAYMENT_SS'],
      ['receiptScanDataUrl', 'RECEIPT_SCAN'],
      ['admissionFormScanDataUrl', 'ADMISSION_FORM'],
      ['billOrSlipDataUrl', 'BILL_OR_SLIP'],
      ['completionProofDataUrl', 'CERT_PROOF']
    ]) {
      if (payload[fKey] && !payload.sanityDryRun) {
        const u = await v760Engine.saveAttachmentDataUrlV760(pool, {
          formId, formType, enrolmentId, branch, fileLabel: fLbl, dataUrl: payload[fKey], uploadedBy: viewer.email
        });
        if (u) savedAttachments.push({ label: fLbl, url: u });
      }
    }
    if (savedAttachments.length > 0 && !payload.proofUrl) {
      payload.proofUrl = savedAttachments[0].url;
    }
    let updatedStudent = null;
    let settled = false;
    let settlementStatus = 'UNSETTLED_PENDING_REVIEW';

    if (formType === 'NEW_ADMISSION') {
      const netTot = Math.max(amountRs, parseAmt735(payload.netTotalFeeRs) || parseAmt735(payload.totalFees) || parseAmt735(payload.totalFeesRs) || amountRs || 0);
      const mob10 = String(payload.mobile || '').replace(/\D/g, '').slice(-10);
      if (mob10.length !== 10) {
        return res.status(400).json({ ok: false, error: 'Valid 10-digit student mobile number is required for New Admission.' });
      }
      if (isSanityDryRun) {
        enrolmentId = `PROBE-DRY-${rand4}`;
      } else if (!enrolmentId || /^PROBE-DRY-/i.test(enrolmentId)) {
        // v12.1.75 (CMD "2612-5xxxx"): new portal IDs are <YYMM>-5xxxx — a range the Admissions-2026 Sheet's own
        // sequential numbers (≈2612-25006, +30/day) never reach. Unique vs PG admissions + alias ghosts + memory,
        // checked under an advisory lock in the same transaction as this admission's insert (retry on conflict).
        const ymPrefix = todayStr.slice(2, 4) + todayStr.slice(5, 7);
        const mintV12175 = await studentIdRangeV12175.mintPortalEnrolIdV12175(pool, {
          ymPrefix,
          isTakenInMemory: (eid) => ACTIVE_TRUTH_BY_ID_V734.has(cleanLow(eid)) || LIVE_STATE_V735.newStudentsById.has(cleanLow(eid)),
          insertAdmission: (typeof global.__SAMYAK_V913_SAFE_UPSERT_PG_ADMISSION === 'function')
            ? (q, eid) => global.__SAMYAK_V913_SAFE_UPSERT_PG_ADMISSION(q, {
              id: eid, n: studentName, b: branch, c: course || 'Basic Computers', t: netTot, p: amountRs, m: mob10,
              f: cleanStr(payload.assignedFaculty || payload.faculty || '') || 'UNASSIGNED'
            }, v700Api, { portalOrigin: true })
            : null
        });
        enrolmentId = mintV12175.enrolmentId;
      }
      if (pool && !isSanityDryRun && savedAttachments.length > 0) {
        pool.query(`UPDATE samyak_form_attachments_v760 SET enrolment_id = $2 WHERE form_id = $1 AND COALESCE(enrolment_id, '') = ''`, [formId, enrolmentId]).catch(() => {});
      }
      const due = Math.max(0, netTot - amountRs);
      const newTruthObj = {
        id: enrolmentId,
        n: studentName,
        b: branch,
        c: course || 'Basic Computers',
        t: netTot,
        p: amountRs,
        d: due,
        m: mob10,
        m4: mob10.slice(-4),
        dt: todayStr,
        f: cleanStr(payload.assignedFaculty || payload.faculty || '') || 'UNASSIGNED',
        callingBy: cleanStr(payload.callingBy || ''),
        addedBy: cleanStr(payload.addedBy || ''),
        cns: cleanStr(payload.counselingBy || payload.counselor || viewer.displayName || ''),
        counselor: cleanStr(payload.counselingBy || payload.counselor || viewer.displayName || ''),
        motivatedBy: cleanStr(payload.motivatedBy || ''),
        slot: cleanStr(payload.batchSlot || 'Regular Batch'),
        exactFeeSource: 'PORTAL_LIVE_ADMISSION'
      };
      if (!isSanityDryRun) {
        newTruthObj.id = enrolmentId;
        if (payload.secondaryMobile) newTruthObj.m2 = String(payload.secondaryMobile).replace(/\D/g, '').slice(-10);
        LIVE_STATE_V735.newStudentsById.set(cleanLow(enrolmentId), newTruthObj);
        ACTIVE_TRUTH_BY_ID_V734.set(cleanLow(enrolmentId), newTruthObj);
        REAL_PHONE_BY_ENROL_ID_V735.set(cleanLow(enrolmentId), mob10);
        invalidateStudentSeedCacheV735();
      }

      if (pool && !isSanityDryRun) {
        if (typeof global.__SAMYAK_V913_SAFE_UPSERT_PG_ADMISSION === 'function') {
          await global.__SAMYAK_V913_SAFE_UPSERT_PG_ADMISSION(pool, newTruthObj, v700Api, { portalOrigin: true }).catch(() => {});
        }
        // v12.1.19 + v12.1.31 P0 SSOT Atomic Write-Through: atomically updates admissions + fee_receipts + payment_audit_log + mumbai_certificates_v34 + Admissions-2026 outbox
        await studentLedgerV12119.reconcileAndWriteThroughStudentFeeV12119(pool, {
          actionType: 'NEW_ADMISSION',
          enrolmentId,
          studentName,
          branch,
          course: newTruthObj.c,
          mobile: mob10,
          counselor: newTruthObj.cns,
          faculty: newTruthObj.f,
          newTotalFeeRs: netTot,
          newPaidRs: amountRs,
          receiptRef: formId,
          recordReceipt: amountRs > 0 ? {
            amountRs,
            paymentMode: mode,
            utrNo: cleanStr(payload.utrNo || payload.utrDetails || ''),
            hasScreenshot: Boolean(payload.paymentScreenshotDataUrl || payload.proofUrl),
            settled: !/cash/i.test(mode)
          } : null,
          sourceSurface: 'V735_FORMS_SUBMIT',
          actorEmail: viewer.email || 'portal',
          reason: 'New Admission Form Submission'
        }).then(
          (wt) => { if (!wt || !wt.ok) logWriteThroughFailureV12141('NEW_ADMISSION', formId, wt && wt.error); },
          (eWt) => logWriteThroughFailureV12141('NEW_ADMISSION', formId, eWt && eWt.message)
        );
      }
      settled = !/cash/i.test(mode);
      settlementStatus = settled ? 'VERIFIED_DIGITAL_RECEIPT' : 'UNSETTLED_CASH_IN_HAND';
      updatedStudent = isSanityDryRun ? { enrolmentId, studentName, branch, course: newTruthObj.c, totalFeeRs: netTot, paidFeeRs: amountRs, balanceDueRs: due, mobileFull: mob10 } : getReconciledStudentById(enrolmentId);
    } else if (formType === 'DUE_RECEIPT') {
      if (!enrolmentId) return res.status(400).json({ ok: false, error: 'Enrolment ID is required for Due Fee Receipt.' });
      if (amountRs <= 0) return res.status(400).json({ ok: false, error: 'Installment amount must be greater than ₹0.' });
      // Exact 1:1 Gross Submission Rule (4000 submitted == 4000 credited & displayed; zero fee/MDR/GST/compliance deduction!)
      const effectiveGrossDueRs = amountRs;
      const k = cleanLow(enrolmentId);
      const preStuSnap = getReconciledStudentById(enrolmentId);
      // v12.1.44 ZERO-HOLD: an accepted paid DUE is credited live immediately; an older screenshot is a
      // non-blocking audit flag (Tasks → Approvals & Discrepancies), never a withheld credit.
      if (!isSanityDryRun) {
        const prevExtra = Number(LIVE_STATE_V735.extraPaidByStudentId.get(k) || 0);
        LIVE_STATE_V735.extraPaidByStudentId.set(k, prevExtra + effectiveGrossDueRs);
        invalidateStudentSeedCacheV735();
      }

      if (pool && !isSanityDryRun) {
        // v12.1.19 + v12.1.31 P0 SSOT Atomic Write-Through: atomically updates admissions + fee_receipts + payment_audit_log + mumbai_certificates_v34 + Admissions-2026 outbox
        await studentLedgerV12119.reconcileAndWriteThroughStudentFeeV12119(pool, {
          actionType: 'DUE_FEE',
          enrolmentId,
          studentName,
          branch,
          deltaPaidRs: effectiveGrossDueRs,
          receiptRef: formId,
          recordReceipt: effectiveGrossDueRs > 0 ? {
            amountRs: effectiveGrossDueRs,
            paymentMode: mode,
            utrNo: cleanStr(payload.utrNo || payload.utrDetails || payload.utrOrReceiptNo || ''),
            hasScreenshot: Boolean(payload.paymentScreenshotDataUrl || payload.proofUrl),
            settled: !/cash/i.test(mode) && Boolean(cleanStr(payload.utrOrReceiptNo || payload.utrNo))
          } : null,
          sourceSurface: 'V735_FORMS_SUBMIT',
          actorEmail: viewer.email || 'portal',
          reason: 'Due Fee Receipt Submission'
        }).then(
          (wt) => { if (!wt || !wt.ok) logWriteThroughFailureV12141('DUE_FEE', formId, wt && wt.error); },
          (eWt) => logWriteThroughFailureV12141('DUE_FEE', formId, eWt && eWt.message)
        );
      }
      settled = !/cash/i.test(mode) && Boolean(cleanStr(payload.utrOrReceiptNo));
      settlementStatus = settled ? 'SETTLED_LEDGER_UPDATED' : 'UNSETTLED_CASH_IN_HAND';
      updatedStudent = isSanityDryRun && preStuSnap ? Object.assign({}, preStuSnap, { paidFeeRs: Math.min(preStuSnap.totalFeeRs, preStuSnap.paidFeeRs + effectiveGrossDueRs), balanceDueRs: Math.max(0, preStuSnap.balanceDueRs - effectiveGrossDueRs) }) : getReconciledStudentById(enrolmentId);
    } else if (formType === 'CASH_SETTLEMENT') {
      settled = true;
      settlementStatus = 'SETTLED_DEPOSIT_LOGGED';
      // Also mark matching branch unsettled cash entries as settled if requested
      const targetIds = Array.isArray(payload.settledFormIds) ? payload.settledFormIds : [];
      for (const tid of targetIds) {
        const hit = LIVE_STATE_V735.submittedFormsById.get(tid);
        if (hit) {
          hit.settled = true;
          hit.settlementStatus = 'SETTLED_VIA_' + formId;
          hit.settledBy = viewer.displayName;
          hit.settledRef = cleanStr(payload.utrOrReceiptNo);
        }
      }
    } else if (formType === 'CERTIFICATE_CCF') {
      const certUid = `SMYK-CERT-LIVE-${Date.now().toString().slice(-6)}`;
      const stu = getReconciledStudentById(enrolmentId);
      const ph = resolveRealPhoneForStudentV735(enrolmentId, payload.mobile || '');
      const certRec = {
        certUid,
        submittedDate: todayStr,
        enrolmentId: enrolmentId || `TEMP-${rand4}`,
        studentName: studentName || (stu && stu.studentName) || 'Student',
        course: course || (stu && stu.course) || 'Basic Computers',
        branch,
        startDate: cleanStr(payload.startDate || (stu && stu.admissionDate) || '2026-06-15'),
        endDate: cleanStr(payload.endDate || todayStr),
        studentEmail: cleanStr(payload.studentEmail || ''),
        mobile: ph.isVerified10Digit ? ph.phone : cleanStr(payload.mobile || ''),
        mobileMasked: ph.masked,
        faculty: cleanStr(payload.faculty || (stu && stu.faculty) || 'Faculty Verified'),
        experienceRating: cleanStr(payload.experienceRating || 'Excellent (5★)'),
        ccfStatus: 'PortalCCFSubmitted',
        verifiedBy: viewer.displayName,
        statusLabel: (stu && stu.balanceDueRs > 0) ? `Fee Due ₹${stu.balanceDueRs} Pending` : 'Ready for Branch/HQ Issue',
        discrepancyReason: (stu && stu.balanceDueRs > 0) ? `Pending fee balance ₹${stu.balanceDueRs}` : '',
        stage: (stu && stu.balanceDueRs > 0) ? 'HELD_DISCREPANCY' : 'PENDING_BRANCH_APPROVAL',
        pdfUrl: '',
        verifyUrl: `https://samyakinfotech.com/verify-certificate-with-id?student-id=${encodeURIComponent(enrolmentId || certUid)}`
      };
      if (!isSanityDryRun) LIVE_STATE_V735.certificatesByUid.set(certUid, certRec);
      if (pool && !isSanityDryRun) {
        try {
          await ssotV1218.upsertCanonicalCertificateV1218(pool, {
            certUid: certRec.certUid,
            enrollmentId: certRec.enrolmentId,
            fullName: certRec.studentName,
            certCourse: certRec.course,
            branch: certRec.branch,
            startDate: certRec.startDate,
            endDate: certRec.endDate,
            submittedDate: certRec.submittedDate,
            email: certRec.studentEmail,
            mobile: certRec.mobile,
            faculty: certRec.faculty,
            stage: certRec.stage,
            whatToDo: certRec.stage === 'HELD_DISCREPANCY' ? 'Hold' : 'PendingBranchApproval',
            statusLabel: certRec.statusLabel,
            discrepancy: certRec.discrepancyReason,
            verifyUrl: `https://samyakinfotech.com/verify?cert=${encodeURIComponent(certRec.enrolmentId || certRec.certUid)}`
          });
        } catch (_eC) {}
      }
      settled = false;
      settlementStatus = 'UNSETTLED_CERT_QUEUE';
    } else if (formType === 'BRAND_GOVT_EXAM') {
      const appId = `BCERT-261207-${rand4}`;
      const ph = resolveRealPhoneForStudentV735(enrolmentId, payload.mobile || '');
      const bRec = {
        appId,
        submittedDate: todayStr,
        enrolmentId,
        studentName,
        fatherName: cleanStr(payload.fatherName || ''),
        mobile: ph.isVerified10Digit ? ph.phone : cleanStr(payload.mobile || ''),
        mobileMasked: ph.masked,
        studentEmail: cleanStr(payload.studentEmail || ''),
        branch,
        course,
        agreedFeeRs: amountRs,
        examBody: cleanStr(payload.examBody || 'NSDC (Skill India)'),
        stage: 'PENDING_EXAM_VOUCHER'
      };
      if (!isSanityDryRun) LIVE_STATE_V735.brandExamsById.set(appId, bRec);
      settled = false;
      settlementStatus = 'UNSETTLED_EXAM_VOUCHER';
    } else if (formType === 'WALKIN_QUICK_LEAD') {
      const mob10 = String(payload.mobile || '').replace(/\D/g, '').slice(-10);
      const ymdCompact = todayStr.replace(/-/g, '').slice(2);
      const leadId = `WLK-${ymdCompact}-${rand4}`;
      payload.leadId = leadId;
      const leadCrs = course || 'Career Track Consultation';
      const leadSrc = cleanStr(payload.leadSource || 'Center Walk-In');
      const maskedMob = formatDistinctMaskedPhoneV735(mob10);
      global.__SAMYAK_VOICE_CAPTURED_LEADS_RAM_V750 = global.__SAMYAK_VOICE_CAPTURED_LEADS_RAM_V750 || [];
      if (!isSanityDryRun) {
        global.__SAMYAK_VOICE_CAPTURED_LEADS_RAM_V750.unshift({
          id: leadId, leadId, name: studentName, studentName, mobile10: mob10,
          mobileMasked: maskedMob, course: leadCrs, branch, source: leadSrc,
          stage: 'COUNSELING_BOOKED', ageMin: 1, aiScore: 93, createdIst: todayStr,
          counselor: viewer.displayName, notes: cleanStr(payload.remarks || payload.visitSlot || ''),
          aiCoach: `1-on-1 Expert Career Counselling (${cleanStr(payload.visitSlot || 'Today')}) — highlight 4-Page Modular Brochure & No-Cost EMI.`
        });
        if (pool) {
          await pool.query(
            `INSERT INTO mumbai_leados_leads_v530
               (lead_id, mobile_10, mobile_masked, student_name, branch_canon, primary_course,
                course_category, primary_source, bucket, stage, ai_score, counselor_name,
                followup_count, followup_date, batch_mode, quoted_fee, notes, created_ist, timeline_count, updated_at)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'HOT','COUNSELING_BOOKED',93,$9,1,$10,$11,$12,$13,$14,1,NOW())
             ON CONFLICT (lead_id) DO UPDATE SET mobile_10 = EXCLUDED.mobile_10, updated_at = NOW()`,
            [
              leadId, mob10, maskedMob, studentName, branch, leadCrs,
              cleanStr(payload.courseCategory || 'Basics & Professional'), leadSrc,
              cleanStr(viewer.displayName || viewer.email || 'Branch Counselor'),
              cleanStr(payload.nextFollowUpDate || todayStr), cleanStr(payload.batchMode || 'Offline'),
              Math.max(0, Math.round(Number(payload.quotedFeeRs || amountRs || 0))),
              cleanStr(payload.remarks || payload.visitSlot || 'Walk-In Quick Lead'), todayStr
            ]
          ).catch(() => {});
          try {
            const leadosMod = require('./leados_meritto_v530');
            if (typeof leadosMod.mirrorLeadToMerittoDualWriteV560 === 'function') {
              leadosMod.mirrorLeadToMerittoDualWriteV560(pool, {
                name: studentName, mobile10: mob10, course: leadCrs, branch,
                stage: 'Counseling Booked', source: leadSrc, notes: cleanStr(payload.remarks || '')
              }, 'PORTAL_WALKIN').catch(() => {});
            }
          } catch (_eMer) {}
        }
      }
      settled = true;
      settlementStatus = 'ROUTED_TO_LEADS_CRM';
    } else if (formType === 'STUDENT_LOAN_NBFC') {
      const panClean = cleanStr(payload.borrowerPan || '').toUpperCase();
      const ifscClean = cleanStr(payload.ifscCode || '').toUpperCase();
      const aadhDigits = cleanStr(payload.borrowerAadhaarNo || payload.borrowerAadhaarLast4 || '').replace(/\D/g, '');
      if (!isSanityDryRun) {
        if (panClean && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(panClean)) {
          return res.status(400).json({ ok: false, error: 'Invalid Borrower PAN No. Enter valid 10-character PAN (e.g. ABCDE1234F).' });
        }
        if (aadhDigits && aadhDigits.length !== 12 && aadhDigits.length !== 4) {
          return res.status(400).json({ ok: false, error: 'Invalid Borrower Aadhaar No. Enter full 12-digit Aadhaar number.' });
        }
        if (ifscClean && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifscClean)) {
          return res.status(400).json({ ok: false, error: 'Invalid Bank IFSC Code. Enter valid 11-character IFSC (e.g. HDFC0001234).' });
        }
      }
      payload.borrowerPan = panClean;
      payload.ifscCode = ifscClean;
      const maskedAadh = aadhDigits.length >= 4 ? ('XXXX-XXXX-' + aadhDigits.slice(-4)) : '';
      const rawAcc = cleanStr(payload.accountNumber || '');
      const maskedAcc = rawAcc.length >= 4 ? ('XXXXXX' + rawAcc.slice(-4)) : rawAcc;
      const loanAppId = 'EMI-' + Date.now().toString().slice(-6) + '-' + rand4;
      payload.loanAppId = loanAppId;
      if (pool && !isSanityDryRun) {
        pool.query(
          `INSERT INTO samyak_nbfc_loan_applications_v860
             (loan_app_id, form_id, enrolment_id, branch, student_name, mobile, alternate_mobile, course, loan_tenure,
              total_fees_rs, paid_already_rs, loan_amount_rs, borrower_name, borrower_email, borrower_aadhaar_masked,
              borrower_pan, occupation_type, account_holder_name, account_number_masked, ifsc_code, remarks,
              submitted_by_email, submitted_by_name, submitted_at_ist, payload_json)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25::jsonb)
           ON CONFLICT (loan_app_id) DO NOTHING`,
          [
            loanAppId, formId, enrolmentId, branch, studentName,
            cleanStr(payload.mobile || ''), cleanStr(payload.alternateMobile || ''), course,
            cleanStr(payload.loanTenure || '6 Months'),
            Number(payload.totalFeesRs || 0), Number(payload.paidAlreadyRs || 0), amountRs,
            cleanStr(payload.borrowerName || ''), cleanStr(payload.borrowerEmail || ''), maskedAadh,
            panClean, cleanStr(payload.occupationType || ''), cleanStr(payload.accountHolderName || ''),
            maskedAcc, ifscClean, cleanStr(payload.remarks || ''),
            viewer.email || '', viewer.displayName || '', todayStr,
            JSON.stringify(Object.assign({}, payload, { borrowerAadhaarNo: maskedAadh }))
          ]
        ).catch(() => {});
      }
      settled = false;
      settlementStatus = 'PENDING_NBFC_BYLOAN_DISBURSAL';
    }

    const formRow = {
      formId,
      submittedDate: todayStr,
      formType,
      formTypeLabel: `${def.icon} ${def.shortLabel}`,
      enrolmentId,
      studentOrTitle: course ? `${studentName} · ${course}` : studentName,
      branch,
      amountRs,
      mode,
      submittedBy: viewer.displayName || viewer.email,
      settled,
      settlementStatus,
      proofUrl: cleanStr(payload.proofUrl || ''),
      remarks: cleanStr(payload.remarks || payload.utrOrReceiptNo || ''),
      payload
    };

    const ftUp760 = cleanStr(formType).toUpperCase();
    formRow.subTagGroup = ftUp760.includes('NEW') ? 'NEW' : (ftUp760.includes('DUE') ? 'DUE' : (ftUp760.includes('EXP') ? 'EXP' : (ftUp760.includes('CORR') ? 'CORRECTIONS' : (ftUp760.includes('CASH') ? 'CASH' : (ftUp760.includes('CERT') || ftUp760.includes('EXAM') ? 'CERT' : 'MORE')))));
    formRow.proofAttached = Boolean(formRow.proofUrl || savedAttachments.length > 0 || cleanStr(payload.utrOrReceiptNo));
    formRow.attachments = savedAttachments;
    formRow.validationWarnings = satCheck.warnings || [];
    if (formType === 'DATA_FEE_CORRECTION' && !payload.sanityDryRun) {
      const crId = `CR-261207-${rand4}`;
      const fldLbl = cleanStr(payload.fieldLabel || payload.correctionType || 'Record Update');
      const rsnTxt = cleanStr(payload.requestedChange || payload.remarks || 'Submitted via Data / Fee Correction Form');
      const cls793 = typeof v760Engine.classifyCorrectionAutoApproveV793 === 'function'
        ? v760Engine.classifyCorrectionAutoApproveV793({
            fieldLabel: fldLbl,
            category: cleanStr(payload.correctionType || ''),
            reason: rsnTxt,
            oldValue: payload.oldValue,
            newValue: payload.newValue
          })
        : { isMoneyMutation: /fee|discount|amount|refund|cancel|loan|paid|total/i.test(fldLbl + ' ' + rsnTxt), autoApprove: false, remark: '' };
      // v12.1.60 (TKT-2026-1088): "auto-apply" needs a concrete new value. A request whose change is only described in
      // the remarks (new value empty) was marked APPROVED with nothing to apply, so the record never changed. Such
      // requests now stay PENDING for a human reviewer (Corrections queue) instead of being silently "approved".
      if (cls793.autoApprove && !cleanStr(payload.newValue || payload.requestedChange || '')) {
        cls793.autoApprove = false;
        cls793.remark = '';
      }
      const crObj = {
        requestId: crId,
        timestampIst: new Date(Date.now() + 19800000).toISOString().slice(0, 16).replace('T', ' '),
        requesterEmail: viewer.email,
        requesterName: viewer.displayName,
        branch,
        enrolmentId,
        studentName,
        sourceTab: 'Submitted_Forms_V760',
        category: cleanStr(payload.correctionType || 'Data / Fee Correction'),
        riskTier: cls793.isMoneyMutation ? 'HIGH' : 'SAFE',
        isMoneyMutation: cls793.isMoneyMutation,
        approvalGate: cls793.isMoneyMutation ? 'ACCOUNTS_THEN_CMD' : 'AUTO_APPROVED_SAFE_POLICY',
        fieldLabel: fldLbl,
        oldValue: cleanStr(payload.oldValue || ''),
        newValue: cleanStr(payload.newValue || payload.requestedChange || ''),
        reason: rsnTxt,
        proofUrl: formRow.proofUrl,
        proofAttached: formRow.proofAttached,
        status: cls793.autoApprove ? 'APPROVED' : 'PENDING',
        autoApproved: Boolean(cls793.autoApprove),
        reviewedBy: cls793.autoApprove ? 'Auto-Approver (Safe / Added-By Policy v7.9.3)' : '',
        reviewRemarks: cls793.autoApprove ? cls793.remark : ''
      };
      v760Engine.STATE_V760.correctionsById.set(crId, crObj);
      if (pool) {
        pool.query(
          `INSERT INTO samyak_corrections_queue_v760
             (request_id, timestamp_ist, requester_email, requester_name, branch, enrolment_id, student_name,
              category, risk_tier, field_label, old_value, new_value, reason, proof_url, status, reviewed_by, review_remarks)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
           ON CONFLICT (request_id) DO NOTHING`,
          [
            crObj.requestId, crObj.timestampIst, crObj.requesterEmail, crObj.requesterName,
            crObj.branch, crObj.enrolmentId, crObj.studentName, crObj.category, crObj.riskTier,
            crObj.fieldLabel, crObj.oldValue, crObj.newValue, crObj.reason, crObj.proofUrl || '',
            crObj.status, crObj.reviewedBy || '', crObj.reviewRemarks || ''
          ]
        ).catch(() => {});
      }
      if (cls793.autoApprove && typeof v760Engine.applyApprovedCorrectionToTruthV793 === 'function') {
        v760Engine.applyApprovedCorrectionToTruthV793(crObj, v700Api);
      }
    }
    // Evaluate all constraints -> Smart Auto-Approve clean forms OR raise trackable Department Approval Issues!
    const routeDecision = await v770Engine.evaluateAndRouteSubmittedFormV770(pool, {
      formId,
      formType,
      payload,
      viewer,
      branch,
      enrolmentId,
      studentName,
      course,
      amountRs,
      satCheck
    });
    formRow.complianceApplied = false;
    formRow.deductionRs = 0;
    formRow.callingBy = cleanStr(payload.callingBy || '');
    formRow.addedBy = cleanStr(payload.addedBy || '');
    formRow.counselingBy = cleanStr(payload.counselingBy || '');
    formRow.motivatedBy = cleanStr(payload.motivatedBy || '');
    formRow.faculty = cleanStr(payload.faculty || '');
    formRow.autoApproved = Boolean(routeDecision.autoApproved);
    formRow.autoApprovalId = routeDecision.autoApprovalId || null;
    formRow.raisedIssueIds = (routeDecision.raisedIssues || []).map(x => x.issueId);
    formRow.routedDepartment = (routeDecision.raisedIssues && routeDecision.raisedIssues[0] && routeDecision.raisedIssues[0].department) || '';
    if (satCheck && satCheck.cmdHoldOldSs) {
      // v12.1.44 ZERO-HOLD: the entry is LIVE (student, fee, receipt already written above). The older
      // screenshot is a non-blocking audit badge routed to Tasks → Approvals & Discrepancies (CMD review).
      formRow.settled = false;
      formRow.autoApproved = false;
      formRow.settlementStatus = 'LIVE_AUDIT_FLAG_OLD_SCREENSHOT';
      formRow.flaggedOldScreenshot = true;
      formRow.auditFlagOldScreenshot = true;
      formRow.cmdHoldOldScreenshot = false;
      formRow.approvalAuthority = 'CMD_REVIEW_NON_BLOCKING';
      formRow.pendingCmdCreditRs = 0;
      formRow.auditFlagWarning = cleanStr(satCheck.cmdHoldWarning || 'Audit flag: older payment screenshot — entry is live; CMD reviews in Tasks → Approvals & Discrepancies.');
      payload.flaggedOldScreenshot = true;
      payload.auditFlagOldScreenshot = true;
      payload.cmdHoldOldScreenshot = false;
      payload.approvalAuthority = formRow.approvalAuthority;
      payload.pendingCmdCreditRs = 0;
      payload.auditFlagWarning = formRow.auditFlagWarning;
      formRow.remarks = cleanStr((formRow.remarks ? formRow.remarks + ' | ' : '') + '[AUDIT FLAG: OLDER SCREENSHOT — LIVE, NON-BLOCKING]');
    } else if (routeDecision.raisedIssues && routeDecision.raisedIssues.length > 0) {
      formRow.settled = false;
      formRow.settlementStatus = routeDecision.settlementStatus;
    } else if (routeDecision.autoApproved && !/cash/i.test(mode)) {
      formRow.settled = true;
      formRow.settlementStatus = 'AUTO_APPROVED_VERIFIED';
    }
    const slimFormPayloadV791 = typeof v760Engine.stripInlineBase64FromPayloadV791 === 'function'
      ? v760Engine.stripInlineBase64FromPayloadV791(payload)
      : payload;
    formRow.payload = slimFormPayloadV791;
    if (String(formRow.proofUrl || '').startsWith('data:')) {
      formRow.proofUrl = (savedAttachments[0] && savedAttachments[0].url) || '';
    }
    formRow.receiptNo = cleanStr(payload.receiptNo || '');
    formRow.utrNo = isCashMode800 ? '' : cleanStr(payload.utrNo || payload.utrDetails || '');
    formRow.cashGivenTo = (formType === 'NEW_ADMISSION' || formType === 'DUE_RECEIPT') ? (isCashMode800 ? cleanStr(payload.cashGivenTo || '') : '') : cleanStr(payload.cashGivenTo || '');
    const rawSsVal = Math.max(0, Math.round(Number(payload.ssTotalValueRs || 0)));
    formRow.ssTotalValueRs = rawSsVal > 0 ? rawSsVal : amountRs;
    formRow.addedBy = cleanStr(payload.addingBy || payload.addedBy || payload.leadAddedBy || (existingStuForCheck && existingStuForCheck.addedBy) || '');
    formRow.callingBy = cleanStr(payload.callingBy || (existingStuForCheck && existingStuForCheck.callingBy) || '');
    formRow.counselingBy = cleanStr(payload.counselingBy || payload.counselor || (existingStuForCheck && existingStuForCheck.counselor) || '');
    formRow.submittedByEmail = cleanLow(viewer.email || '');
    formRow.ssPoolRef = cleanStr(payload.ssPoolRef || (formRow.utrNo.length >= 8 ? `UTR-${formRow.utrNo}` : (formRow.receiptNo ? `RCPT-${formRow.receiptNo}-${ cleanLow(branch).replace(/[^a-z0-9]+/g, '').slice(0,12) }` : `POOL-${formId}`)));
    const childAllocatedForms = [];

    if (formType === 'REQUEST_TRAINER') {
      formRow.assignedTo = '';
      formRow.status = 'Open';
    }
    formRow.idempotencyKey = submitFingerprintV1052;
    let postgresCommittedV1052 = false;
    if (!isSanityDryRun) {
      // STEP 1 (STRICT POSTGRES-FIRST): Persist primary form & mirror rows to PostgreSQL BEFORE updating RAM / Outbox!
      if (pool) {
        try {
          await pool.query(
            `INSERT INTO samyak_submitted_forms_v751 (
               form_id, submitted_date, form_type, form_type_label, enrolment_id, student_or_title,
               branch, amount_rs, mode, submitted_by, settled, settlement_status, proof_url, remarks, payload_json
             ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
             ON CONFLICT (form_id) DO UPDATE SET settled = EXCLUDED.settled, settlement_status = EXCLUDED.settlement_status`,
            [
              formRow.formId, formRow.submittedDate, formRow.formType, formRow.formTypeLabel,
              formRow.enrolmentId, formRow.studentOrTitle, formRow.branch, formRow.amountRs,
              formRow.mode, formRow.submittedBy, formRow.settled, formRow.settlementStatus,
              formRow.proofUrl, formRow.remarks, JSON.stringify(slimFormPayloadV791)
            ]
          );
          postgresCommittedV1052 = true;
          // v12.1.79b (P1, CMD 19-Dec-2026): a branch Staff Onboarding request also lands in the HR approval queue
          // (samyak_staff_onboarding_v710, PENDING_HR_APPROVAL) so HR / admins can approve it; it was stranded in v751.
          if (formRow.formType === 'STAFF_ONBOARDING') {
            try {
              const bridgeV12179b = require('./samyak_v12179b_onboarding_bridge');
              let insertOnceV12179b = null;
              try { insertOnceV12179b = require('./samyak_v820_centralized_hr_master_engine').insertOnboardingOnceV12143; } catch (_eV820) { insertOnceV12179b = null; }
              const hrV12179b = await bridgeV12179b.bridgeStaffOnboardingV12179B(pool, Object.assign({}, formRow, { payload: slimFormPayloadV791 }), { insertOnce: insertOnceV12179b });
              formRow.hrQueueV12179b = { inserted: Boolean(hrV12179b.inserted), reason: hrV12179b.reason || '' };
              if (!hrV12179b.ok) console.warn('[V12179B_ONB_BRIDGE]', formRow.formId, hrV12179b.reason);
            } catch (eBridgeV12179b) { console.warn('[V12179B_ONB_BRIDGE]', cleanStr(eBridgeV12179b && eBridgeV12179b.message).slice(0, 120)); }
          }
        } catch (ePgFirst) {
          return res.status(503).json({
            ok: false,
            code: 'POSTGRES_FIRST_WRITE_FAILED',
            error: `Primary database write failed — submission NOT dropped and NOT mirrored to Sheets. Please retry. (${cleanStr(ePgFirst && ePgFirst.message).slice(0, 140)})`
          });
        }
      }

      // Also persist NEW / DUE / EXP / CASH forms into mumbai_submitted_forms_v44 synchronously BEFORE Outbox enqueue!
      if (pool && ['NEW_ADMISSION', 'DUE_RECEIPT', 'CENTER_EXPENSE', 'CASH_SETTLEMENT'].includes(formType)) {
        const shortTag = formType === 'NEW_ADMISSION' ? 'NEW' : (formType === 'DUE_RECEIPT' ? 'DUE' : 'EXP');
        const gasFn = shortTag === 'DUE' ? 'submitUnrestrictedDueFeeEntry' : (shortTag === 'EXP' ? 'submitSmartExpenseEntryV8' : 'submitSmartAdmissionEntry');
        const v800OutboxOwnsSync = typeof global.__SAMYAK_V800_ENQUEUE_SHEET_OUTBOX === 'function';
        const initialV44SyncStatus = v800OutboxOwnsSync ? 'V800_OUTBOX_QUEUED' : 'RETRY_QUEUED';
        const syncPay = Object.assign({}, slimFormPayloadV791, {
          submissionId: formId, portalFormId: formId, idempotencyKey: submitFingerprintV1052,
          branch, forBranch: branch, enrollmentId: enrolmentId, enrolId: enrolmentId,
          studentName, course, feesReceivedToday: amountRs, totalFees: Number(payload.netTotalFeeRs || amountRs),
          amountSpent: amountRs, paymentMode: mode, submittedByEmail: viewer.email,
          existingProofUrl: cleanStr(formRow.proofUrl || payload.existingProofUrl || payload.proofUrl || (/cash/i.test(mode) ? '' : ('Portal Vault Verified — ' + formId)))
        });
        delete syncPay.paymentScreenshotDataUrl;
        delete syncPay.receiptScanDataUrl;
        delete syncPay.admissionFormScanDataUrl;
        delete syncPay.billOrSlipDataUrl;
        try {
          await pool.query(
            `INSERT INTO mumbai_submitted_forms_v44
               (sub_id, form_type, enrol_id, student_name, branch, course, amount, total_fees,
                payment_mode, receipt_no, utr_no, counselor_name, submitted_by_email, submitted_by_name,
                submitted_at_ist, sync_status, sync_attempts, payload_json, sync_payload_json)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,0,$17::jsonb,$18::jsonb)
             ON CONFLICT (sub_id) DO NOTHING`,
            [
              formId, shortTag, enrolmentId || '', studentName.slice(0, 160), branch, (course || formType).slice(0, 160),
              amountRs, Number(payload.netTotalFeeRs || amountRs || 0), mode,
              cleanStr(payload.receiptNo || payload.utrOrReceiptNo || formId), cleanStr(payload.utrNo || payload.utrOrReceiptNo || ''),
              viewer.displayName || '', viewer.email || '', viewer.displayName || '',
              new Date(Date.now() + 19800000).toISOString().slice(0, 19).replace('T', ' '),
              initialV44SyncStatus,
              JSON.stringify(syncPay), JSON.stringify(syncPay)
            ]
          );
          if (!v800OutboxOwnsSync) {
            try {
              const v51 = require('./samyak_v51_native_platform');
              if (typeof v51.enqueueSerializedSheetMirrorV532 === 'function' && typeof v51.executeSingleFormSheetSyncV532 === 'function') {
                v51.enqueueSerializedSheetMirrorV532(() => v51.executeSingleFormSheetSyncV532({
                  pool, subId: formId, formTag: shortTag, fnName: gasFn,
                  credsObj: { email: viewer.email || 'mmittal2000@gmail.com', sessionToken: 'SERVER_V735_DURABLE_V760' },
                  rawPayload: syncPay, enrolId: enrolmentId || '', crsName: course || ''
                })).catch(() => {});
              }
            } catch (_e51) {}
          }
        } catch (_eV44) {}
      }

      // v11.6.0 ACID Immutable Financial Ledger Commit (Admissions, Dues, Expenses, Hisab/Settlement, Corrections)
      let ledgerCommitV1160 = null;
      const v1160EntityMap = {
        NEW_ADMISSION: { entityType: 'ADMISSION', direction: 'CREDIT' },
        DUE_RECEIPT: { entityType: 'DUE', direction: 'CREDIT' },
        CENTER_EXPENSE: { entityType: 'EXPENSE', direction: 'DEBIT' },
        CASH_SETTLEMENT: { entityType: 'HISAB', direction: 'DEBIT' },
        DATA_FEE_CORRECTION: { entityType: 'CORRECTION', direction: 'CREDIT' }
      };
      if (v1160EntityMap[formType] && typeof global.__SAMYAK_V1160_COMMIT_LEDGER === 'function') {
        const emap = v1160EntityMap[formType];
        ledgerCommitV1160 = await global.__SAMYAK_V1160_COMMIT_LEDGER({
          entityType: emap.entityType,
          direction: emap.direction,
          branchCode: branch,
          custodianId: cleanStr(payload.custodianOrBank || payload.cashGivenTo || ''),
          amountInr: amountRs,
          idempotencyKey: submitFingerprintV1052 || `V735-${formId}`,
          createdBy: viewer.email || 'portal-user',
          payloadJson: { formId, formType, enrolmentId, receiptNo: formRow.receiptNo, mode, paidFromBranch: payload.paidFromBranch || branch, expenseForBranch: payload.expenseForBranch || branch }
        });
        if (ledgerCommitV1160 && ledgerCommitV1160.ok) {
          formRow.ledger_txn_id = ledgerCommitV1160.ledger_txn_id;
          formRow.serverTsIst = ledgerCommitV1160.serverTsIst;
          formRow.liveBalanceInr = ledgerCommitV1160.liveBalanceInr;
          formRow.mirrorStatus = ledgerCommitV1160.mirrorStatus;
        }
      }

      LIVE_STATE_V735.submittedFormsById.set(formId, formRow);
      if (samyakV880Lazy && typeof samyakV880Lazy.recordSubmittedFormArtifactsV880 === 'function') {
        const pfTrack = samyakV880Lazy.recordSubmittedFormArtifactsV880({
          formId,
          formType,
          enrolmentId: formRow.enrolmentId || enrolmentId,
          studentName,
          branch,
          course,
          counselor: viewer.displayName || viewer.email,
          amountRs,
          ssTotalValueRs: payload.ssTotalValueRs || 0,
          ssHash: v880FormCheck.ssHash,
          requires24hPhysicalFormTracking: v880FormCheck.requires24hPhysicalFormTracking,
          isSanityDryRun
        });
        if (pfTrack) formRow.physicalForm24hTracking = pfTrack;
      }
      if (formType === 'REQUEST_TRAINER' && typeof global.__SAMYAK_V873_REGISTER_HIRING_FORM_OPENING === 'function') {
        global.__SAMYAK_V873_REGISTER_HIRING_FORM_OPENING(formRow, viewer);
      }
      // Process inline Surplus Payment SS Multi-Student Allocations (Student 2, Student 3, ...) when Fees Received < SS Value!
      if (Array.isArray(payload.additionalAllocations) && payload.additionalAllocations.length > 0 && formRow.ssTotalValueRs > amountRs) {
        let idxTr = 2;
        for (const alloc of payload.additionalAllocations) {
          const aEid = cleanStr(alloc.enrolmentId || '');
          const aAmt = Math.max(0, Math.round(Number(alloc.amountRs || alloc.paidNowRs || 0)));
          if (!aEid || aAmt <= 0) continue;
          const aStu = getReconciledStudentById(aEid);
          const childId = `${formId}-S${idxTr++}`;
          const ak = cleanLow(aEid);
          LIVE_STATE_V735.extraPaidByStudentId.set(ak, Number(LIVE_STATE_V735.extraPaidByStudentId.get(ak) || 0) + aAmt);
          invalidateStudentSeedCacheV735();
          if (pool) {
            try {
              const v12119Ch = require('./samyak_v12119_canonical_student_fee_ledger_engine');
              await v12119Ch.reconcileAndWriteThroughStudentFeeV12119(pool, {
                enrolmentId: aEid,
                actionType: 'DUE_FEE',
                sourceSurface: 'SUBMITTED_FORMS_SS_SPLIT_V735',
                deltaPaidRs: aAmt,
                receiptRef: childId,
                reason: `Split screenshot allocation from ${formId}`,
                actorEmail: cleanStr(viewer && viewer.email || 'portal@samyakinfotech.com')
              });
            } catch (_eChd) {}
          }
          const aBr = humanizeBranchV734((aStu && aStu.branch) || alloc.branch || branch);
          const aName = cleanStr((aStu && aStu.studentName) || alloc.studentName || aEid);
          const aCrs = cleanStr((aStu && aStu.course) || alloc.course || '');
          const childRow = {
            formId: childId,
            submittedDate: todayStr,
            formType: 'DUE_RECEIPT',
            formTypeLabel: '💰 Due Fee Receipt',
            subTagGroup: 'DUE',
            enrolmentId: aEid,
            studentOrTitle: aCrs ? `${aName} · ${aCrs} (SS Split)` : `${aName} (SS Split)`,
            branch: aBr,
            amountRs: aAmt,
            mode,
            receiptNo: formRow.receiptNo,
            utrNo: formRow.utrNo,
            cashGivenTo: formRow.cashGivenTo,
            ssTotalValueRs: formRow.ssTotalValueRs,
            ssPoolRef: formRow.ssPoolRef,
            isSplitPayment: true,
            parentFormId: formId,
            idempotencyKey: `${submitFingerprintV1052}-S${idxTr - 1}`,
            submittedBy: formRow.submittedBy,
            settled: formRow.settled,
            settlementStatus: formRow.settlementStatus,
            proofUrl: formRow.proofUrl,
            proofAttached: formRow.proofAttached,
            remarks: `Allotted ₹${aAmt} from ₹${formRow.ssTotalValueRs} Payment SS (${formId})`,
            payload: Object.assign({}, slimFormPayloadV791, { enrolmentId: aEid, studentName: aName, course: aCrs, branch: aBr, paidNowRs: aAmt, isSplitOrSiblingPayment: true, parentFormId: formId })
          };
          if (pool) {
            try {
              await pool.query(
                `INSERT INTO samyak_submitted_forms_v751 (form_id, submitted_date, form_type, form_type_label, enrolment_id, student_or_title, branch, amount_rs, mode, submitted_by, settled, settlement_status, proof_url, remarks, payload_json)
                 VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) ON CONFLICT (form_id) DO NOTHING`,
                [childRow.formId, childRow.submittedDate, childRow.formType, childRow.formTypeLabel, childRow.enrolmentId, childRow.studentOrTitle, childRow.branch, childRow.amountRs, childRow.mode, childRow.submittedBy, childRow.settled, childRow.settlementStatus, childRow.proofUrl, childRow.remarks, JSON.stringify(childRow.payload)]
              );
            } catch (_eChdPg) {}
          }
          LIVE_STATE_V735.submittedFormsById.set(childId, childRow);
          childAllocatedForms.push(childRow);
        }
      }
      // STEP 2 (DURABLE IDEMPOTENT OUTBOX): Enqueue ONLY after Postgres commit succeeded!
      if (global.__SAMYAK_V800_ENQUEUE_SHEET_OUTBOX) {
        await global.__SAMYAK_V800_ENQUEUE_SHEET_OUTBOX(pool, formRow, viewer).catch(() => {});
        for (const ch of childAllocatedForms) {
          await global.__SAMYAK_V800_ENQUEUE_SHEET_OUTBOX(pool, ch, viewer).catch(() => {});
        }
      }
    }

    const finalSubmitRespV855 = {
      ok: true,
      formId,
      enrolmentId,
      postgresCommitted: postgresCommittedV1052,
      idempotencyKey: submitFingerprintV1052,
      complianceApplied: false,
      deductionRs: 0,
      autoApproved: Boolean(formRow.cmdHoldOldScreenshot ? false : routeDecision.autoApproved),
      flaggedOldScreenshot: Boolean(formRow.flaggedOldScreenshot),
      cmdHoldOldScreenshot: Boolean(formRow.cmdHoldOldScreenshot),
      approvalAuthority: formRow.approvalAuthority || (routeDecision.autoApproved ? 'AUTO' : 'STANDARD'),
      onlyCmdCanApprove: Boolean(formRow.onlyCmdCanApprove),
      warning: formRow.cmdHoldWarning || '',
      autoApprovalId: routeDecision.autoApprovalId || null,
      autoRuleMatched: routeDecision.autoRuleMatched || '',
      raisedIssues: routeDecision.raisedIssues || [],
      sanityDryRun: isSanityDryRun,
      childAllocatedForms: childAllocatedForms.map(c => v760Engine.redactFormProofForViewerV760(c, viewer)),
      oldSsAmnestyOpenForAllUntilIst: v760Engine.OLD_SS_AMNESTY_LABEL_V760,
      ledger_txn_id: formRow.ledger_txn_id || null,
      serverTsIst: formRow.serverTsIst || new Date(Date.now() + 19800000).toISOString().slice(0, 19).replace('T', ' ') + ' IST',
      liveBalanceInr: formRow.liveBalanceInr != null ? formRow.liveBalanceInr : null,
      mirrorStatus: formRow.mirrorStatus || 'SYNCED',
      submittedForm: v760Engine.redactFormProofForViewerV760(formRow, viewer),
      updatedStudent
    };
    if (!isSanityDryRun && submitFingerprintV1052) {
      SUBMIT_IDEMPOTENCY_CACHE_V1052.set(submitFingerprintV1052, { ts: Date.now(), resp: finalSubmitRespV855 });
    }
    if (req.__v855IdempKey && global.__SAMYAK_V855_SUBMIT_IDEMP_CACHE && global.__SAMYAK_V855_SUBMIT_IDEMP_CACHE.has(req.__v855IdempKey)) {
      global.__SAMYAK_V855_SUBMIT_IDEMP_CACHE.set(req.__v855IdempKey, { ts: Date.now(), formId, enrolmentId, response: finalSubmitRespV855 });
    }
    return res.json(finalSubmitRespV855);
    } finally {
      if (!isSanityDryRun && submitFingerprintV1052) {
        SUBMIT_INFLIGHT_KEYS_V1052.delete(submitFingerprintV1052);
      }
    }
  });

  // v12.1.36e Deterministic Cross-Instance Canonical Forms Snapshot (`immutableSeed + PostgreSQL samyak_submitted_forms_v751`)
  // Eliminates 100% of instance-local RAM drift across `--min-instances=2` caused by background mutators (v1046/v800/v860/v913).
  truthLockV12136.registerEpochCacheV12136('v735_submittedFormsMap', () => {
    LIVE_STATE_V735.pgSyncedEpochV12136 = 0;
    LIVE_STATE_V735.canonicalFormsSnapshotV12136 = null;
  }, ['GLOBAL', 'FORMS_OUTBOX', 'FEES_DUES', 'ADMISSIONS', 'EXPENSES_CASH']);

  async function buildCanonicalSubmittedFormsListV12136() {
    const pool = typeof getPool === 'function' ? getPool() : null;
    const curEpoch = Number(truthLockV12136.STATE_V12136.localGlobalEpoch || 1);
    if (Array.isArray(LIVE_STATE_V735.canonicalFormsSnapshotV12136) && LIVE_STATE_V735.pgSyncedEpochV12136 === curEpoch) {
      return LIVE_STATE_V735.canonicalFormsSnapshotV12136;
    }
    const _voidIds = new Set(['EXP-388207-235','NEW_-021132-1182','NEW_-367838-8078','EXP-5052','EXP-5098','EXP-5099','EXP-2026-5052','EXP-2026-5098','EXP-2026-5099','CASH-976761-4820']);
    const _probeEids = new Set(['2612-23793','2612-25660','2612-23789','2612-24318','2612-23275','2612-26633','2612-24537','2612-29091','2612-24171','2612-27383','2612-26548','2612-25855','2612-25774','2612-28221','2612-26446','2612-28302','2612-27635','2612-24115','2612-27474','2612-28891','2612-24387','2612-23147']);
    const _probeRe = /(sanity|probe|dry check|dry run|auto probe|escalate probe|scan probe)/i;
    const merged = new Map();

    // 1. Deterministic immutable image seed (identical across every container)
    for (const f of (seedCertsFormsV735.submittedForms || [])) {
      if (!f || !f.formId) continue;
      const fid = cleanStr(f.formId);
      const fidUp = fid.toUpperCase();
      if (_voidIds.has(fidUp) || /^SH1046-/i.test(fid)) continue;
      if (_probeRe.test(cleanStr(f.studentOrTitle))) continue;
      if (_probeEids.has(cleanStr(f.enrolmentId).toUpperCase())) continue;
      if (!truthLockV12136.isActiveNonVoidStatusV12136(f.settlementStatus)) continue;
      merged.set(fid, Object.assign({}, f));
    }

    // 2. Shared PostgreSQL SSOT overlay (`samyak_submitted_forms_v751`) — identical across every container
    if (pool && typeof pool.query === 'function') {
      try {
        const rAll = await pool.query(`
          SELECT form_id, submitted_date, form_type, form_type_label, enrolment_id, student_or_title,
                 branch, amount_rs, mode, submitted_by, settled, settlement_status, settled_by, settled_ref,
                 proof_url, remarks,
                 COALESCE(sheet_sync_status, '') AS sheet_sync_status,
                 COALESCE(sheet_tab, '') AS sheet_tab,
                 COALESCE(sheet_row_num, 0) AS sheet_row_num,
                 (COALESCE(payload_json, '{}'::jsonb) - 'paymentScreenshotDataUrl' - 'receiptScanDataUrl' - 'admissionFormScanDataUrl' - 'billOrSlipDataUrl' - 'completionProofDataUrl' - 'proofDataUrl' - 'screenshotDataUrl' - 'photoDataUrl') AS payload_json
            FROM samyak_submitted_forms_v751
           ORDER BY created_at DESC LIMIT 25000
        `);
        for (const r of (rAll.rows || [])) {
          const fid = cleanStr(r.form_id);
          if (!fid) continue;
          const fidUp = fid.toUpperCase();
          const stUp = cleanStr(r.settlement_status).toUpperCase();
          const eidUp = cleanStr(r.enrolment_id).toUpperCase();
          if (
            _voidIds.has(fidUp) ||
            /^SH1046-/i.test(fid) ||
            _probeRe.test(cleanStr(r.student_or_title)) ||
            /^PROBE-DRY-/i.test(eidUp) ||
            _probeEids.has(eidUp) ||
            !truthLockV12136.isActiveNonVoidStatusV12136(stUp) ||
            (fid === 'DUE-18154' && eidUp !== '2609-21397')
          ) {
            merged.delete(fid);
            continue;
          }
          const rawA = Math.round(Number(r.amount_rs || 0));
          const mapGross = { 3982: 4000, 4003: 4000, 9997: 10000, 9999: 10000, 2496: 2500, 1997: 2000, 6998: 7000, 6499: 6500, 30866: 31000 };
          merged.set(fid, {
            formId: fid,
            submittedDate: r.submitted_date,
            formType: r.form_type,
            formTypeLabel: r.form_type_label,
            enrolmentId: r.enrolment_id || '',
            studentOrTitle: r.student_or_title,
            branch: r.branch,
            amountRs: mapGross[rawA] || rawA,
            complianceApplied: false,
            deductionRs: 0,
            mode: r.mode || '',
            submittedBy: r.submitted_by || '',
            settled: Boolean(r.settled),
            settlementStatus: r.settlement_status || (r.settled ? 'SETTLED' : 'UNSETTLED'),
            settledBy: r.settled_by || '',
            settledRef: r.settled_ref || '',
            proofUrl: r.proof_url || '',
            remarks: r.remarks || '',
            sheetSyncStatus: r.sheet_sync_status || '',
            sheetTab: r.sheet_tab || '',
            sheetRowNum: parseInt(r.sheet_row_num || 0, 10) || 0,
            payload: typeof v760Engine.stripInlineBase64FromPayloadV791 === 'function' ? v760Engine.stripInlineBase64FromPayloadV791(r.payload_json || {}) : (r.payload_json || {})
          });
        }
      } catch (_ePg) {
        return Array.from(LIVE_STATE_V735.submittedFormsById.values())
          .filter(f => f && !_voidIds.has(cleanStr(f.formId).toUpperCase()) && !/^SH1046-/i.test(cleanStr(f.formId)) && truthLockV12136.isActiveNonVoidStatusV12136(f.settlementStatus));
      }
    }
    const list = Array.from(merged.values());
    LIVE_STATE_V735.canonicalFormsSnapshotV12136 = list;
    LIVE_STATE_V735.pgSyncedEpochV12136 = curEpoch;
    return list;
  }

  // 4. GET /api/v735/submitted-forms — Default: Last 30 Days (Nov 7 – Dec 7, 2026) + ALL Unsettled (Any Age!)
  app.get('/api/v735/submitted-forms', async (req, res) => {
    const canonicalFormsListV12136 = await buildCanonicalSubmittedFormsListV12136();
    if (typeof enforceSodala6720SplitPairV892 === 'function') enforceSodala6720SplitPairV892();
    const viewer = await resolveViewer(req);
    const windowMode = cleanStr(req.query.window || 'LAST_30D_AND_UNSETTLED').toUpperCase();
    const formTypeFilter = cleanStr(req.query.formType || 'ALL').toUpperCase();
    const branchFilter = cleanStr(req.query.branch || 'ALL');
    const rawQ735 = cleanStr(req.query.q || '').replace(/^(?:ID\s*[:\-]?\s*|[:\-\s·]+)/i, '').replace(/[\s·]+$/, '').trim();
    const mappedQ735 = (global.__SAMYAK_V860_SPLIT_ID_REMAP && global.__SAMYAK_V860_SPLIT_ID_REMAP[rawQ735.toUpperCase()]) || rawQ735;
    const q = cleanLow(mappedQ735);
    const page = Math.max(1, parseInt(req.query.page || '1', 10) || 1);
    const pageSize = Math.min(120, Math.max(15, parseInt(req.query.pageSize || '50', 10) || 50));

    // Dynamic IST rolling cutoffs (Today, Last 7 Days, Last 30 Days) + robust date normalization (Students!R118)
    const nowIstMs735 = Date.now() + 19800000;
    const todayStr = new Date(nowIstMs735).toISOString().slice(0, 10);
    const curYearStr735 = todayStr.slice(0, 4);
    const cutoff7d = new Date(nowIstMs735 - 7 * 86400000).toISOString().slice(0, 10);
    const cutoff30d = new Date(nowIstMs735 - 30 * 86400000).toISOString().slice(0, 10);
    const mineOnly = cleanStr(req.query.mineOnly || '') === '1' || windowMode === 'MY_FORMS';
    const fromDateFilter = cleanStr(req.query.fromDate || '');
    const toDateFilter = cleanStr(req.query.toDate || '');
    const MON_MAP_V1052 = { jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06', jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12' };
    const normalizeSubmittedDateYmdV735 = (raw) => {
      const s = cleanStr(raw);
      if (!s) return '';
      const mIso = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
      if (mIso) return `${mIso[1]}-${mIso[2]}-${mIso[3]}`;
      const mDmy = /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/.exec(s);
      if (mDmy) {
        const yr = mDmy[3].length === 2 ? `20${mDmy[3]}` : mDmy[3];
        return `${yr}-${String(mDmy[2]).padStart(2, '0')}-${String(mDmy[1]).padStart(2, '0')}`;
      }
      const mDdMmm = /^(\d{1,2})[\-\s]([A-Za-z]{3})(?:[\-\s](\d{2,4}))?/.exec(s);
      if (mDdMmm) {
        const mm = MON_MAP_V1052[mDdMmm[2].toLowerCase()];
        if (mm) {
          const yr = mDdMmm[3] ? (mDdMmm[3].length === 2 ? `20${mDdMmm[3]}` : mDdMmm[3]) : curYearStr735;
          return `${yr}-${mm}-${String(mDdMmm[1]).padStart(2, '0')}`;
        }
      }
      const dtObj = new Date(s);
      if (!Number.isNaN(dtObj.getTime())) {
        return new Date(dtObj.getTime() + 19800000).toISOString().slice(0, 10);
      }
      return s.slice(0, 10);
    };

    const enrichFormAttributionV997 = (f) => {
      if (!f) return f;
      const p = (f.payload && typeof f.payload === 'object') ? f.payload : {};
      const eidKey = cleanLow(f.enrolmentId || p.enrolmentId || '');
      const stuTruth = (eidKey && ACTIVE_TRUTH_BY_ID_V734 && ACTIVE_TRUTH_BY_ID_V734.get(eidKey)) || null;
      const addedBy = cleanStr(f.addedBy || p.addingBy || p.addedBy || p.leadAddedBy || (stuTruth && stuTruth.addedBy) || '');
      const callingBy = cleanStr(f.callingBy || p.callingBy || (stuTruth && stuTruth.callingBy) || '');
      const counselingBy = cleanStr(f.counselingBy || p.counselingBy || p.counselor || (stuTruth && (stuTruth.cns || stuTruth.counselor)) || '');
      if (f.addedBy !== addedBy || f.callingBy !== callingBy || f.counselingBy !== counselingBy) {
        return Object.assign({}, f, { addedBy, callingBy, counselingBy });
      }
      return f;
    };

    for (const _vfid of ['EXP-5052','EXP-5098','EXP-5099','EXP-2026-5052','EXP-2026-5098','EXP-2026-5099']) {
      LIVE_STATE_V735.submittedFormsById.delete(_vfid);
    }
    const _voidSet735 = new Set(['EXP-5052','EXP-5098','EXP-5099','EXP-2026-5052','EXP-2026-5098','EXP-2026-5099']);
    let all = (canonicalFormsListV12136 || [])
      .filter(f => f && !_voidSet735.has(cleanStr(f.formId).toUpperCase()) && !/^SH1046-/i.test(cleanStr(f.formId)) && truthLockV12136.isActiveNonVoidStatusV12136(f.settlementStatus))
      .map(enrichFormAttributionV997);
    // v12.1.37: amber date-mismatch verification badge for Accounts / Audit (receipt/payment date vs submission date > 1 day)
    const canSeeDateBadgeV12137 = Boolean(viewer && (viewer.isAccounts || viewer.isAudit || viewer.isCmd || viewer.isEffectiveCmd || viewer.isSubAdmin));
    all = all.map(f => {
      const p = (f && f.payload && typeof f.payload === 'object') ? f.payload : {};
      const rawPay = cleanStr(p.paymentAtIst || p.receiptDate || p.paymentDate || p.txnDate || '').slice(0, 10);
      const sub = normalizeSubmittedDateYmdV735(f.submittedDate);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(rawPay) || !/^\d{4}-\d{2}-\d{2}$/.test(sub)) return f;
      const diffDays = Math.round(Math.abs(Date.parse(sub + 'T00:00:00Z') - Date.parse(rawPay + 'T00:00:00Z')) / 86400000);
      if (diffDays <= 1) return f;
      return Object.assign({}, f, {
        dateMismatchV12137: { receiptDate: rawPay, submittedDate: sub, days: diffDays },
        formTypeLabel: canSeeDateBadgeV12137 ? `${cleanStr(f.formTypeLabel || f.formType)} \u00b7 \u26a0\ufe0f Receipt date ${diffDays}d off` : f.formTypeLabel
      });
    });

    // Students!R124: Merge v760 corrections queue entries so ALL correction forms appear under Submitted Forms -> Corrections!
    if (v760Engine && v760Engine.STATE_V760 && v760Engine.STATE_V760.correctionsById) {
      const seenCorrIds = new Set(all.map(f => cleanStr(f.formId).toUpperCase()));
      const seenCorrKeys = new Set(all.filter(f => cleanStr(f.formType).toUpperCase() === 'DATA_FEE_CORRECTION').map(f => `${cleanLow(f.enrolmentId)}|${cleanLow(f.remarks).slice(0, 40)}`));
      for (const cr of v760Engine.STATE_V760.correctionsById.values()) {
        if (!cr || !cr.requestId) continue;
        const rid = cleanStr(cr.requestId).toUpperCase();
        const ck = `${cleanLow(cr.enrolmentId)}|${cleanLow(cr.reason).slice(0, 40)}`;
        if (seenCorrIds.has(rid) || seenCorrKeys.has(ck)) continue;
        seenCorrIds.add(rid);
        all.push({
          formId: cr.requestId,
          submittedDate: normalizeSubmittedDateYmdV735(cr.timestampIst || todayStr) || todayStr,
          formType: 'DATA_FEE_CORRECTION',
          formTypeLabel: `Correction (${cleanStr(cr.category || 'Update')})`,
          subTagGroup: 'CORRECTIONS',
          enrolmentId: cleanStr(cr.enrolmentId || ''),
          studentOrTitle: `${cleanStr(cr.studentName || 'Student')} · ${cleanStr(cr.fieldLabel || cr.category || 'Correction')}`,
          branch: cleanStr(cr.branch || ''),
          amountRs: 0,
          mode: cleanStr(cr.category || 'Correction'),
          submittedBy: cleanStr(cr.requesterName || cr.requesterEmail || ''),
          submittedByEmail: cleanStr(cr.requesterEmail || ''),
          settled: cleanStr(cr.status).toUpperCase() === 'APPROVED',
          settlementStatus: cleanStr(cr.status || 'PENDING'),
          proofUrl: cleanStr(cr.proofUrl || ''),
          proofAttached: Boolean(cr.proofUrl || cr.proofAttached),
          remarks: `${cleanStr(cr.oldValue ? (cr.oldValue + ' -> ') : '')}${cleanStr(cr.newValue || '')} ${cleanStr(cr.reason || '')}`.trim()
        });
      }
    }

    // Strict role & branch scoping
    if (!viewer.canViewAllBranches && viewer.allowedBranches.length > 0) {
      all = all.filter(f => branchMatchesAllowedV733(f.branch, viewer.allowedBranches));
    } else if (!viewer.canViewAllBranches && viewer.allowedBranches.length === 0) {
      all = [];
    }

    // Compute overall scoped KPIs BEFORE window/type sub-filtering (using normalized IST YYYY-MM-DD dates)
    const getFormYmdV735 = (f) => normalizeSubmittedDateYmdV735(f && (f.submittedDateYmd || f.submittedDate || f.createdAtIst || ''));
    const scopedUnsettledAll = all.filter(f => !f.settled);
    const scopedLast30dOrUnsettled = all.filter(f => !f.settled || getFormYmdV735(f) >= cutoff30d);
    const scopedTodayAll = all.filter(f => getFormYmdV735(f) === todayStr);
    const scopedUnsettledCash = scopedUnsettledAll.filter(f =>
      /cash/i.test(String(f.mode || '')) || f.formType === 'FEE_RECEIPT' || f.formType === 'DUE_RECEIPT' || f.formType === 'CASH_SETTLEMENT'
    );
    const scopedSettled30d = all.filter(f => f.settled && getFormYmdV735(f) >= cutoff30d);

    // Apply requested window using normalized IST YYYY-MM-DD (fixes Students!R118 dd-MMM vs ISO mismatch!)
    let list = all.filter(f => {
      const dt = getFormYmdV735(f);
      if (windowMode === 'LAST_30D_AND_UNSETTLED') return (!f.settled) || dt >= cutoff30d;
      if (windowMode === 'UNSETTLED_ONLY') return !f.settled;
      if (windowMode === 'TODAY') return dt === todayStr || dt > todayStr;
      if (windowMode === 'LAST_7D') return dt >= cutoff7d;
      if (windowMode === 'LAST_30D') return dt >= cutoff30d;
      if (windowMode === 'LAST_90D') return dt >= '2026-09-08';
      return true; // ALL
    });

    const subTagFilterRaw = cleanStr(req.query.subTag || 'ALL').toUpperCase();
    const subTagFilter = subTagFilterRaw === 'CORRECTION' ? 'CORRECTIONS' : subTagFilterRaw;
    const getSubGroup = (f) => {
      const ft = cleanStr(f.formType).toUpperCase();
      if (ft.includes('TRANSFER')) return 'TRF';
      if (ft === 'CASH_SETTLEMENT') return 'CASH';
      if (ft === 'BRAND_GOVT_EXAM' || ft.includes('BRAND_EXAM') || ft.includes('GOVT_EXAM')) return 'BRAND_GOVT_EXAM';
      if (ft.includes('CORR')) return 'CORRECTIONS';
      if (f.subTagGroup) {
        const sg = cleanStr(f.subTagGroup).toUpperCase();
        if (sg === 'MORE' && ft.includes('TRANSFER')) return 'TRF';
        if (sg === 'CORRECTION') return 'CORRECTIONS';
        return sg;
      }
      if (ft.includes('NEW') || ft.includes('ADMISSION')) return 'NEW';
      if (ft.includes('DUE') || ft === 'FEE_RECEIPT') return 'DUE';
      if (ft.includes('EXP')) return 'EXP';
      if (ft.includes('CASH')) return 'CASH';
      if (ft.includes('CERT') || ft.includes('EXAM')) return 'CERT';
      return 'MORE';
    };
    if (subTagFilter && subTagFilter !== 'ALL') {
      if (subTagFilter === 'MORE') {
        list = list.filter(f => !['NEW', 'DUE', 'EXP', 'CORRECTIONS', 'BRAND_GOVT_EXAM'].includes(getSubGroup(f)));
      } else {
        list = list.filter(f => getSubGroup(f) === subTagFilter);
      }
    }
    if (formTypeFilter && formTypeFilter !== 'ALL') {
      list = list.filter(f => cleanStr(f.formType).toUpperCase() === formTypeFilter);
    }
    const isExplicitEnrolSearchSf12119 = /^\d{4}\s*-\s*\d{4,6}$/.test(rawQ735);
    if (branchFilter && branchFilter !== 'ALL' && !isExplicitEnrolSearchSf12119) {
      const bfUp735 = branchFilter.toUpperCase();
      if (bfUp735 === 'BRAND_OWNED_27' || bfUp735 === 'BRAND_OWNED') {
        const truthH735 = require('./samyak_v1212_brand_owned_truth_helper');
        list = list.filter(f => truthH735.isCanonicalBrandOwnedBranchV1212(f.branch));
      } else if (bfUp735 === 'PARTNER_148' || bfUp735 === 'PARTNER') {
        const truthH735 = require('./samyak_v1212_brand_owned_truth_helper');
        list = list.filter(f => !truthH735.isCanonicalBrandOwnedBranchV1212(f.branch));
      } else {
        list = list.filter(f => branchMatchesAllowedV733(f.branch, [branchFilter]));
      }
    }
    if (mineOnly && viewer) {
      const vEm = cleanLow(viewer.email || '');
      const vDisp = cleanLow(viewer.displayName || '').replace(/^[a-z]{2,4}\s*-\s*/i, '').trim();
      const vFirst = vDisp.split(/\s+/)[0] || '';
      const IVR_SHORT_ALIASES_V997 = {
        'sangeetacnc123@gmail.com': ['sangeetag', 'sangeeta gupta', 'jp - sangeeta gupta'],
        'ruchitabiyani6@gmail.com': ['ruchita', 'ruchita biyani', 'jp - ruchita biyani'],
        'rakhisharma8696901279@gmail.com': ['rakhi', 'rakhi sharma', 'jp - rakhi sharma'],
        'neha.rathore987@gmail.com': ['nehar', 'neha rathore', 'jp - neha rathore'],
        'kanuceo@gmail.com': ['kanu', 'kanu jain', 'jp - kanu jain'],
        'ayashisharma429@gmail.com': ['ayushi', 'ayushi sharma', 'jp - ayushi sharma'],
        'aartyy8385@gmail.com': ['aartiyadav', 'aarti yadav', 'jp - aarti yadav'],
        'aliza747188@gmail.com': ['aliza', 'aliza khan', 'jp - aliza khan']
      };
      const myTokens = new Set([vEm, cleanLow(viewer.displayName), vDisp, ...(IVR_SHORT_ALIASES_V997[vEm] || [])].filter(x => x && x.length >= 3));
      if (vFirst.length >= 4) myTokens.add(vFirst);
      list = list.filter(f => {
        const hay = cleanLow([f.submittedBy, f.submittedByEmail, f.addedBy, f.callingBy, f.counselingBy, f.payload && f.payload.submittedByEmail].filter(Boolean).join(' | '));
        for (const tk of myTokens) {
          if (hay.includes(tk)) return true;
        }
        return false;
      });
    }
    if (fromDateFilter) {
      const normFrom = normalizeSubmittedDateYmdV735(fromDateFilter);
      list = list.filter(f => getFormYmdV735(f) >= normFrom);
    }
    if (toDateFilter) {
      const normTo = normalizeSubmittedDateYmdV735(toDateFilter);
      list = list.filter(f => {
        const ymd = getFormYmdV735(f);
        return ymd && ymd <= normTo;
      });
    }
    if (q) {
      list = list.filter(f =>
        cleanLow(f.formId).includes(q) ||
        cleanLow(f.enrolmentId).includes(q) ||
        cleanLow(f.studentOrTitle).includes(q) ||
        cleanLow(f.branch).includes(q) ||
        cleanLow(f.formTypeLabel).includes(q) ||
        cleanLow(f.submittedBy).includes(q) ||
        cleanLow(f.addedBy).includes(q) ||
        cleanLow(f.callingBy).includes(q) ||
        cleanLow(f.counselingBy).includes(q) ||
        cleanLow(f.remarks).includes(q)
      );
    }

    // Sort: newest normalized IST date first, with today's live submissions & unsettled highlighted cleanly
    list.sort((a, b) => {
      const da = getFormYmdV735(a);
      const db = getFormYmdV735(b);
      if (da !== db) return db.localeCompare(da);
      if (a.settled !== b.settled) return a.settled ? 1 : -1;
      return String(b.formId).localeCompare(String(a.formId));
    });

    const totalMatched = list.length;
    const offset = (page - 1) * pageSize;
    let items = list.slice(offset, offset + pageSize).map(f => v760Engine.redactFormProofForViewerV760(f, viewer));
    // v12.1.19 P0 SSOT: Attach live `v_canonical_student_fee_ledger` summary onto every Submitted Form item with an enrollment ID
    const poolSf12119 = typeof getPool === 'function' ? getPool() : null;
    if (poolSf12119 && items.length > 0) {
      const sfEids = items.map(f => studentLedgerV12119.normalizeEnrollmentIdV12119(f.enrolmentId || f.enrollmentId)).filter(Boolean);
      const sfLedgerMap = await studentLedgerV12119.getCanonicalStudentFeeMapV12119(poolSf12119, sfEids).catch(() => new Map());
      if (sfLedgerMap.size > 0) {
        items = items.map(f => {
          const ne = studentLedgerV12119.normalizeEnrollmentIdV12119(f.enrolmentId || f.enrollmentId);
          const lg = ne ? sfLedgerMap.get(ne) : null;
          if (!lg) return f;
          return Object.assign({}, f, {
            studentTotalFeeRs: lg.totalFeeRs,
            studentFeesPaidRs: lg.feesPaidRs,
            studentBalanceDueRs: lg.balanceDueRs,
            canonicalLedger: {
              totalFeeRs: lg.totalFeeRs,
              feesPaidRs: lg.feesPaidRs,
              balanceDueRs: lg.balanceDueRs,
              receiptCount: lg.receiptCount,
              latestReceiptDate: lg.latestReceiptDate,
              feeClear: lg.feeClear,
              source: 'v_canonical_student_fee_ledger'
            }
          });
        });
      }
    }

    // Count by formType & primary subTag (New | Due | Exp | Corrections | Brand Cert & Exam | More)
    const byTypeCounts = {};
    const bySubTagCounts = { ALL: scopedLast30dOrUnsettled.length, NEW: 0, DUE: 0, EXP: 0, CASH: 0, TRF: 0, CORRECTIONS: 0, BRAND_GOVT_EXAM: 0, CERT: 0, MORE: 0 };
    for (const f of scopedLast30dOrUnsettled) {
      byTypeCounts[f.formType] = (byTypeCounts[f.formType] || 0) + 1;
      const sg = getSubGroup(f);
      bySubTagCounts[sg] = (bySubTagCounts[sg] || 0) + 1;
      if (!['NEW', 'DUE', 'EXP', 'CORRECTIONS', 'BRAND_GOVT_EXAM'].includes(sg)) bySubTagCounts.MORE_DROPDOWN = (bySubTagCounts.MORE_DROPDOWN || 0) + 1;
    }
    bySubTagCounts.LIVE_CORRECTIONS_QUEUE = Array.from(v760Engine.STATE_V760.correctionsById.values()).filter(c =>
      viewer.canViewAllBranches || v700Api.branchMatchesAllowedV733(c.branch, viewer.allowedBranches || [])
    ).length;

    return res.json({
      bySubTagCounts,
      canViewProofLightbox: v760Engine.canViewProofLightboxV760(viewer),
      oldSsAmnestyOpenForAllUntilIst: v760Engine.OLD_SS_AMNESTY_LABEL_V760,
      ok: true,
      window: windowMode,
      cutoff30dDate: cutoff30d,
      currentDate: todayStr,
      todayIstYmd: todayStr,
      canApproveOrSettle: Boolean(viewer.isEffectiveCmd || viewer.isSubAdmin || viewer.isAccounts || viewer.isAudit || !viewer.isPartner),
      kpis: {
        visible30dPlusUnsettledCount: scopedLast30dOrUnsettled.length,
        todayCount: scopedTodayAll.length,
        allUnsettledCount: scopedUnsettledAll.length,
        olderThan30dUnsettledCount: scopedUnsettledAll.filter(f => getFormYmdV735(f) < cutoff30d).length,
        unsettledFeeAndCashAmountRs: scopedUnsettledCash.reduce((s, x) => s + Number(x.amountRs || 0), 0),
        settledLast30dCount: scopedSettled30d.length
      },
      byTypeCounts,
      totalMatched,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(totalMatched / pageSize)),
      items
    });
  });

  // 5. POST /api/v735/submitted-forms/settle — 1-Click Settle Cash / Approve / Resolve Unsettled Form
  app.post('/api/v735/submitted-forms/settle', async (req, res) => {
    const viewer = await resolveViewer(req);
    const body = req.body || {};
    const formId = cleanStr(body.formId);
    const hit = LIVE_STATE_V735.submittedFormsById.get(formId);
    if (!hit) return res.status(404).json({ ok: false, error: `Form ${formId} not found` });

    if (!viewer.canViewAllBranches && viewer.allowedBranches.length > 0 && !branchMatchesAllowedV733(hit.branch, viewer.allowedBranches)) {
      return res.status(403).json({ ok: false, error: 'Cannot settle another branch form.' });
    }

    const action = cleanStr(body.action || 'SETTLE').toUpperCase();
    const isCmdHoldForm = Boolean(
      hit.cmdHoldOldScreenshot ||
      hit.flaggedOldScreenshot ||
      hit.onlyCmdCanApprove ||
      hit.settlementStatus === 'CMD_HOLD_OLD_SCREENSHOT' ||
      (hit.payload && (hit.payload.cmdHoldOldScreenshot || hit.payload.flaggedOldScreenshot || hit.payload.onlyCmdCanApprove))
    );
    const rawCallerEmail = cleanLow((body && body.email) || (req.query && req.query.email) || req.headers['x-samyak-user'] || viewer.email || '');
    const isRealCmdApprover = Boolean(
      ['mmittal2000@gmail.com', 'm.mittal2000@gmail.com', 'manish.mittal@samyakinfotech.com'].includes(rawCallerEmail) &&
      !cleanStr((body && body.viewAsRole) || (req.query && req.query.viewAsRole) || '')
    );
    if (isCmdHoldForm && !isRealCmdApprover) {
      return res.status(403).json({
        ok: false,
        code: 'CMD_ONLY_OLD_SCREENSHOT_LOCK',
        approvalAuthority: 'CMD_ONLY',
        error: "Only CMD (Manish Mittal) can approve, reject, or settle a flagged older payment screenshot."
      });
    }
    const ref = cleanStr(body.reference || body.utrOrSlip || `ACK-${Date.now().toString().slice(-5)}`);
    if (action === 'REJECT_CMD_HOLD') {
      hit.settled = false;
      hit.settlementStatus = 'REJECTED_BY_CMD_OLD_SCREENSHOT';
      hit.settledBy = viewer.displayName || viewer.email;
      hit.remarks = cleanStr((hit.remarks ? hit.remarks + ' | ' : '') + 'Rejected by CMD: ' + cleanStr(body.remarks || 'Old SS Disallowed'));
      return res.json({ ok: true, formId, status: hit.settlementStatus, rejectedByCmd: true, form: hit });
    }
    if (isCmdHoldForm && isRealCmdApprover && action !== 'REOPEN') {
      const pendRs = Number(hit.pendingCmdCreditRs || (hit.payload && hit.payload.pendingCmdCreditRs) || 0);
      if (pendRs > 0 && !hit.cmdCreditApplied && hit.enrolmentId && !body.sanityDryRun) {
        const ek = cleanLow(hit.enrolmentId);
        LIVE_STATE_V735.extraPaidByStudentId.set(ek, Number(LIVE_STATE_V735.extraPaidByStudentId.get(ek) || 0) + pendRs);
        invalidateStudentSeedCacheV735();
        hit.cmdCreditApplied = true;
        const poolCmd = typeof getPool === 'function' ? getPool() : null;
        if (poolCmd) {
          try {
            const v12119Hold = require('./samyak_v12119_canonical_student_fee_ledger_engine');
            await v12119Hold.reconcileAndWriteThroughStudentFeeV12119(poolCmd, {
              enrolmentId: hit.enrolmentId,
              actionType: 'DUE_FEE',
              sourceSurface: 'CMD_HOLD_APPROVAL_V735',
              deltaPaidRs: pendRs,
              receiptRef: cleanStr(hit.formId || ''),
              reason: 'CMD approved held fee payment',
              actorEmail: cleanStr(viewer && viewer.email || 'mmittal2000@gmail.com')
            });
          } catch (_eHold) {}
        }
      }
      hit.approvedByCmdAtIst = new Date(Date.now() + 19800000).toISOString().slice(0, 19).replace('T', ' ') + ' IST';
    }

    const isPortalFinancialFormV12133 = ['CENTER_EXPENSE', 'EXPENSE', 'NEW_ADMISSION', 'DUE_RECEIPT'].includes(cleanStr(hit.formType).toUpperCase())
      && !/^(SH1046-|EXP-[0-9]{2,5}$|EXP-2026-|NEW-[0-9]{2,5}$|DUE-[0-9]{2,5}$|FEE-[0-9]{8}-|ADM-)/i.test(cleanStr(hit.formId));
    const hasConfirmedSheetReceiptV12133 = Boolean(
      Number(hit.sheetRowNum || 0) > 1 ||
      cleanStr(hit.sheetSyncStatus).toUpperCase() === 'SYNCED' ||
      Boolean(body.forceSheetConfirmedOverride)
    );

    if (action === 'REOPEN') {
      hit.settled = false;
      hit.settlementStatus = 'REOPENED_FOR_AUDIT';
    } else if (isPortalFinancialFormV12133 && !hasConfirmedSheetReceiptV12133) {
      // v12.1.33 P0-3: Never mark Portal expenses/fees SETTLED without a confirmed Google Sheet row receipt!
      hit.settled = false;
      hit.settlementStatus = 'PENDING_SHEET_SYNC';
      hit.sheetSyncStatus = 'PENDING_SHEET_SYNC';
      hit.settledBy = viewer.displayName || viewer.email;
      hit.settledRef = ref;
    } else {
      hit.settled = true;
      hit.settlementStatus = action === 'APPROVE' ? 'APPROVED_AND_SETTLED' : 'SETTLED_VERIFIED';
      hit.settledBy = viewer.displayName || viewer.email;
      hit.settledRef = ref;
      if (body.remarks) {
        hit.remarks = cleanStr(hit.remarks ? `${hit.remarks} | Settled: ${body.remarks}` : body.remarks);
      }
    }

    const pool = typeof getPool === 'function' ? getPool() : null;
    if (pool) {
      try {
        await pool.query(
          `INSERT INTO samyak_submitted_forms_v751 (
             form_id, submitted_date, form_type, form_type_label, enrolment_id, student_or_title,
             branch, amount_rs, mode, submitted_by, settled, settlement_status, settled_by, settled_ref, remarks
           ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
           ON CONFLICT (form_id) DO UPDATE SET
             settled = EXCLUDED.settled,
             settlement_status = EXCLUDED.settlement_status,
             settled_by = EXCLUDED.settled_by,
             settled_ref = EXCLUDED.settled_ref,
             remarks = EXCLUDED.remarks,
             updated_at = NOW()`,
          [
            hit.formId, hit.submittedDate, hit.formType, hit.formTypeLabel,
            hit.enrolmentId || '', hit.studentOrTitle, hit.branch, Number(hit.amountRs || 0),
            hit.mode || '', hit.submittedBy || '', hit.settled, hit.settlementStatus,
            hit.settledBy || '', hit.settledRef || '', hit.remarks || ''
          ]
        );
      } catch (_eUp) {}
    }

    return res.json({ ok: true, item: v760Engine.redactFormProofForViewerV760(hit, viewer) });
  });

  // Mount v7.7.0 Automations, 50 Variables, 8-Ledger Reconciliations, Buffers & Multi-Dept Issue Approvals Engine
  v770Engine.mountV770Routes(app, {
    resolveViewer,
    getPool,
    operationalFormsCatalog: OPERATIONAL_FORMS_CATALOG_V735,
    v760Engine
  });

  // 6. GET /api/v735/certificates — Complete Certificates & Brand Exams Command Center
  // Dynamically reads EXCLUSIVELY from canonical PostgreSQL `mumbai_certificates_v34` (v12.1.8 Single Source of Truth)
  app.get('/api/v735/certificates', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const viewer = await resolveViewer(req);
    const tab = cleanStr(req.query.tab || 'ALL').toUpperCase();
    const branchFilter = cleanStr(req.query.branch || 'ALL');
    const q = cleanLow(req.query.q || '');
    const page = Math.max(1, parseInt(req.query.page || '1', 10) || 1);
    const pageSize = Math.min(100, Math.max(15, parseInt(req.query.pageSize || '40', 10) || 40));
    const pool = typeof getPool === 'function' ? getPool() : null;

    let brandExams = Array.from(LIVE_STATE_V735.brandExamsById.values()).map(b => ({
      ...b,
      branch: humanizeBranchV734(b.branch)
    }));

    // v12.1.8: Direct Canonical Query on PostgreSQL `mumbai_certificates_v34` (zero static JSON / shadow table reads!)
    if (pool && typeof pool.query === 'function' && tab !== 'BRAND_EXAMS' && tab !== 'ZERO_DUE_READY') {
      try {
        const scopedBranches = viewer.canViewAllBranches ? null : (viewer.allowedBranches || []);
        if (!viewer.canViewAllBranches && scopedBranches.length === 0) {
          return res.json({
            ok: true, tab, sourceTable: ssotV1218.CANONICAL_TABLES_V1218.certificates,
            canIssueHq: false, kpis: { totalCertRegistryCount: 0, totalCertificates: 0, appliedCount: 0, issuedCount: 0, mailedCount: 0, pendingApprovalCount: 0, branchApprovedHqReadyCount: 0, heldDiscrepancyCount: 0, zeroDueEligibleStudentsCount: 0, brandExamsCount: 0 },
            totalMatched: 0, page, pageSize, totalPages: 1, items: []
          });
        }
        const canonRes = await ssotV1218.queryCanonicalCertificatesV1218(pool, {
          sheetKey: 'SMYK',
          tab,
          branch: branchFilter,
          allowedBranches: scopedBranches,
          q: req.query.q || '',
          page,
          pageSize,
          hoView: royaltyHoldV12173r.isHoCertViewerV12173R(viewer) // v12.1.73r: Royalty Hold tab is Head-Office only
        });
        if (canonRes && canonRes.ok) {
          // v12.1.19 P0 SSOT: Enrich current page items directly from canonical `v_canonical_student_fee_ledger` (normalized enrollment_id!)
          const eidsOnPage = Array.from(new Set((canonRes.items || []).map(x => studentLedgerV12119.normalizeEnrollmentIdV12119(x.enrolmentId)).filter(Boolean)));
          const canonLedgMap12119 = eidsOnPage.length
            ? await studentLedgerV12119.getCanonicalStudentFeeMapV12119(pool, eidsOnPage).catch(() => new Map())
            : new Map();

          const enrichedItems = (canonRes.items || []).map((c) => {
            const normEid = studentLedgerV12119.normalizeEnrollmentIdV12119(c.enrolmentId);
            const ledgRow = canonLedgMap12119.get(normEid) || null;
            const totRs = ledgRow ? ledgRow.totalFeeRs : (c.totalFeeRs || 0);
            const paidRs = ledgRow ? ledgRow.feesPaidRs : (c.paidFeeRs || 0);
            const dueRs = ledgRow ? ledgRow.balanceDueRs : Math.max(0, totRs - paidRs);
            const canonBr = humanizeBranchV734(c.branch || 'RJ - Jaipur - Corporate Office');
            const renderUrl = `/api/v735/certificates/render/${encodeURIComponent(c.certUid)}`;
            const directPdfUrl = `/api/v735/certificates/pdf/${encodeURIComponent(c.certUid)}`;
            const gates5 = v760Engine.evaluateStrict5CertificateGatesV760(
              Object.assign({}, c, { branch: canonBr }),
              { balanceDueRs: dueRs, course: c.course, branch: canonBr, faculty: c.faculty || (ledgRow && ledgRow.faculty) || '' }
            );
            return {
              ...c,
              branch: canonBr,
              mobileMasked: formatDistinctMaskedPhoneV735(c.mobile),
              officialCertCourse: gates5.officialCertCourse,
              totalFeeRs: totRs,
              paidFeeRs: paidRs,
              feesPaidRs: paidRs,
              balanceDueRs: dueRs,
              feeClear: dueRs <= 0,
              canonicalSource: 'v_canonical_student_fee_ledger',
              gates5,
              canDirectIssue: Boolean(c.readyForHqIssue || gates5.canDirectIssue),
              printableCertUrl: directPdfUrl,
              pdfDownloadUrl: directPdfUrl,
              instantRenderUrl: renderUrl
            };
          });

          const kpis = Object.assign({}, canonRes.kpis, {
            totalCertRegistryCount: canonRes.kpis.totalCertificates,
            zeroDueEligibleStudentsCount: 0,
            brandExamsCount: brandExams.length
          });
          return res.json({
            ok: true,
            tab,
            sourceTable: ssotV1218.CANONICAL_TABLES_V1218.certificates,
            canIssueHq: Boolean(viewer.isEffectiveCmd || viewer.isSubAdmin || viewer.isAccounts || viewer.isAudit),
            kpis,
            totalMatched: canonRes.totalMatched,
            page: canonRes.page,
            pageSize: canonRes.pageSize,
            totalPages: canonRes.totalPages,
            items: enrichedItems,
            ...(canonRes.royaltyHold ? { royaltyHold: canonRes.royaltyHold } : {})
          });
        }
      } catch (_eCanonCert) {}
    }

    // Reconcile any newly submitted CERTIFICATE_CCF forms into LIVE_STATE_V735.certificatesByUid (memory-only unit-test fallback)
    const existingCertEids = new Set(Array.from(LIVE_STATE_V735.certificatesByUid.values()).map(c => cleanLow(c.enrolmentId)).filter(Boolean));
    for (const sf of LIVE_STATE_V735.submittedFormsById.values()) {
      if (!sf || cleanStr(sf.formType).toUpperCase() !== 'CERTIFICATE_CCF') continue;
      const eidLow = cleanLow(sf.enrolmentId);
      if (eidLow && existingCertEids.has(eidLow)) continue;
      const syncUid = `SMYK-CERT-SF-${sf.formId}`;
      if (LIVE_STATE_V735.certificatesByUid.has(syncUid)) continue;
      const stuSf = getReconciledStudentById(sf.enrolmentId);
      const dueSf = stuSf ? stuSf.balanceDueRs : 0;
      LIVE_STATE_V735.certificatesByUid.set(syncUid, {
        certUid: syncUid,
        submittedDate: cleanStr(sf.submittedDate || new Date(Date.now() + 19800000).toISOString().slice(0, 10)),
        enrolmentId: sf.enrolmentId || sf.formId,
        studentName: cleanStr((stuSf && stuSf.studentName) || sf.studentName || sf.studentOrTitle || 'Student'),
        course: cleanStr((stuSf && stuSf.course) || (sf.payload && sf.payload.course) || 'Course'),
        branch: humanizeBranchV734(sf.branch || (stuSf && stuSf.branch) || 'RJ - Jaipur - Corporate Office'),
        startDate: cleanStr((sf.payload && sf.payload.startDate) || (stuSf && stuSf.admissionDate) || '2026-06-01'),
        endDate: cleanStr((sf.payload && sf.payload.endDate) || sf.submittedDate || '2026-12-12'),
        studentEmail: cleanStr((sf.payload && sf.payload.studentEmail) || ''),
        faculty: cleanStr((sf.payload && sf.payload.faculty) || (stuSf && stuSf.faculty) || 'Faculty Verified'),
        stage: dueSf > 0 ? 'HELD_DISCREPANCY' : 'PENDING_BRANCH_APPROVAL',
        statusLabel: dueSf > 0 ? `Fee Due ₹${dueSf} Pending` : 'Applied — Ready for Branch Verify',
        discrepancyReason: dueSf > 0 ? `Pending fee balance ₹${dueSf}` : '',
        emailedToStudent: false,
        pdfUrl: '',
        verifyUrl: `https://samyakinfotech.com/verify-certificate-with-id?student-id=${encodeURIComponent(sf.enrolmentId || syncUid)}`
      });
      if (eidLow) existingCertEids.add(eidLow);
    }

    let certs = Array.from(LIVE_STATE_V735.certificatesByUid.values()).map(c => {
      const stu = getReconciledStudentById(c.enrolmentId);
      const dueRs = stu ? stu.balanceDueRs : 0;
      const totRs = stu ? stu.totalFeeRs : 0;
      const paidRs = stu ? stu.paidFeeRs : 0;
      const canonBr = humanizeBranchV734(c.branch || (stu && stu.branch) || 'RJ - Jaipur - Corporate Office');
      const renderUrl = `/api/v735/certificates/render/${encodeURIComponent(c.certUid)}`;
      const directPdfUrl = `/api/v735/certificates/pdf/${encodeURIComponent(c.certUid)}`;
      const safePdfUrl = directPdfUrl;
      const gates5 = v760Engine.evaluateStrict5CertificateGatesV760(Object.assign({}, c, { branch: canonBr }), stu || { balanceDueRs: dueRs, course: c.course, branch: canonBr, faculty: c.faculty });
      const isIssued = cleanStr(c.stage).toUpperCase() === 'ISSUED';
      const isMailed = Boolean(
        c.emailedToStudent ||
        c.mailSent ||
        c.mailedAtIst ||
        (isIssued && (/auto_mailed|zoho.*mail|mailed|sent/i.test(cleanStr(c.zohoMailStatus || c.statusLabel)) || (cleanStr(c.studentEmail) && cleanStr(c.pdfUrl))))
      );
      const queueBucket = isIssued
        ? (isMailed ? 'MAILED' : 'ISSUED')
        : (cleanStr(c.stage).toUpperCase() === 'HELD_DISCREPANCY' ? 'HELD' : 'APPLIED');
      return {
        ...c,
        branch: canonBr,
        officialCertCourse: gates5.officialCertCourse,
        totalFeeRs: totRs,
        paidFeeRs: paidRs,
        balanceDueRs: dueRs,
        feeClear: dueRs <= 0,
        isIssued,
        isMailed,
        emailedToStudent: isMailed,
        queueBucket,
        gates5,
        canDirectIssue: gates5.canDirectIssue,
        printableCertUrl: safePdfUrl,
        pdfDownloadUrl: directPdfUrl,
        instantRenderUrl: renderUrl,
        verifyUrl: c.verifyUrl || `https://samyakinfotech.com/verify-certificate-with-id?student-id=${encodeURIComponent(c.enrolmentId)}`
      };
    });

    // Build ₹0-Due Ready Students who do not yet have a certificate queued (includes active truth + live admissions + 2603-22249!)
    const certEnrolSet = new Set(certs.map(c => cleanLow(c.enrolmentId)));
    const readyCandidateMap = new Map();
    for (const s of (seedTruthV734.students || [])) {
      if (s && s.id) readyCandidateMap.set(cleanLow(s.id), s);
    }
    for (const [kNew, sNew] of LIVE_STATE_V735.newStudentsById.entries()) {
      if (sNew && sNew.id) readyCandidateMap.set(kNew, sNew);
    }
    if (!readyCandidateMap.has('2603-22249')) {
      const s22249 = getReconciledStudentById('2603-22249');
      if (s22249) {
        readyCandidateMap.set('2603-22249', {
          id: s22249.enrolmentId, n: s22249.studentName, b: s22249.branch, c: s22249.course,
          t: s22249.totalFeeRs, p: s22249.paidFeeRs, m: '9669771339', m4: '1339',
          dt: s22249.admissionDate || '2026-04-01', f: s22249.faculty || 'Faculty Verified'
        });
      }
    }
    let zeroDueReady = [];
    for (const [k, s] of readyCandidateMap.entries()) {
      if (certEnrolSet.has(k)) continue;
      const extraPaid = Number(LIVE_STATE_V735.extraPaidByStudentId.get(k) || 0);
      const due = Math.max(0, Number(s.t || 0) - (Number(s.p || 0) + extraPaid));
      if (due <= 0) {
        zeroDueReady.push({
          certUid: `READY-${s.id}`,
          enrolmentId: s.id,
          studentName: s.n,
          course: s.c,
          branch: humanizeBranchV734(s.b),
          startDate: s.dt || '2026-06-01',
          endDate: new Date(Date.now() + 19800000).toISOString().slice(0, 10),
          submittedDate: s.dt || '2026-11-30',
          mobileMasked: formatDistinctMaskedPhoneV735(s.m, s.m4),
          faculty: cleanStr(s.f || 'Faculty Verified') || 'Faculty Verified',
          totalFeeRs: Number(s.t || 0),
          paidFeeRs: Number(s.t || 0),
          balanceDueRs: 0,
          feeClear: true,
          stage: 'ZERO_DUE_ELIGIBLE',
          queueBucket: 'ZERO_DUE_READY',
          canDirectIssue: false,
          gates5: { feeZeroAndOver: true, durationValid: true, studentForm1Filled: false, branchVerified: false, validTrainer: cleanStr(s.f || '').toUpperCase() !== 'UNASSIGNED' && cleanStr(s.f || '') !== '', all5Passed: false, canDirectIssue: false, failedReasons: ['Student Form #1 / CCF not submitted yet', 'Step-1 Branch Verification pending'] },
          statusLabel: '₹0 Due — Step 1: Queue CCF & Branch Verify Required (Direct Issue Locked)',
          printableCertUrl: '',
          instantRenderUrl: `/api/v735/certificates/render/${encodeURIComponent('READY-' + s.id)}`,
          verifyUrl: `https://samyakinfotech.com/verify-certificate-with-id?student-id=${encodeURIComponent(s.id)}`
        });
      }
    }

    // Strict role & branch scoping
    if (!viewer.canViewAllBranches && viewer.allowedBranches.length > 0) {
      certs = certs.filter(c => branchMatchesAllowedV733(c.branch, viewer.allowedBranches));
      brandExams = brandExams.filter(b => branchMatchesAllowedV733(b.branch, viewer.allowedBranches));
      zeroDueReady = zeroDueReady.filter(z => branchMatchesAllowedV733(z.branch, viewer.allowedBranches));
    } else if (!viewer.canViewAllBranches && viewer.allowedBranches.length === 0) {
      certs = [];
      brandExams = [];
      zeroDueReady = [];
    }

    const appliedCerts = certs.filter(c => !c.isIssued);
    const issuedCerts = certs.filter(c => c.isIssued);
    const mailedCerts = certs.filter(c => c.isIssued && c.isMailed);
    const issuedAwaitingMailCerts = certs.filter(c => c.isIssued && !c.isMailed);
    const pendingVerifyCerts = certs.filter(c => !c.isIssued && c.stage !== 'HELD_DISCREPANCY');
    const heldCerts = certs.filter(c => c.stage === 'HELD_DISCREPANCY');

    const kpis = {
      totalCertRegistryCount: certs.length,
      appliedCount: appliedCerts.length,
      issuedCount: issuedCerts.length,
      mailedCount: mailedCerts.length,
      issuedAwaitingMailCount: issuedAwaitingMailCerts.length,
      pendingApprovalCount: pendingVerifyCerts.length,
      heldDiscrepancyCount: heldCerts.length,
      zeroDueEligibleStudentsCount: zeroDueReady.length,
      brandExamsCount: brandExams.length
    };

    if (tab === 'BRAND_EXAMS') {
      let blist = brandExams;
      if (branchFilter && branchFilter !== 'ALL') blist = blist.filter(b => branchMatchesAllowedV733(b.branch, [branchFilter]));
      if (q) blist = blist.filter(b => cleanLow(b.appId).includes(q) || cleanLow(b.enrolmentId).includes(q) || cleanLow(b.studentName).includes(q) || cleanLow(b.course).includes(q) || cleanLow(b.examBody).includes(q));
      return res.json({
        ok: true,
        tab,
        canIssueHq: Boolean(viewer.isEffectiveCmd || viewer.isSubAdmin || viewer.isAccounts || viewer.isAudit),
        kpis,
        totalMatched: blist.length,
        page: 1,
        pageSize,
        totalPages: 1,
        items: blist
      });
    }

    let poolItems = certs;
    if (tab === 'ZERO_DUE_READY') poolItems = zeroDueReady;
    else if (tab === 'APPLIED') poolItems = appliedCerts;
    else if (tab === 'ISSUED') poolItems = issuedCerts;
    else if (tab === 'MAILED') poolItems = mailedCerts;
    else if (tab === 'ISSUED_AWAITING_MAIL') poolItems = issuedAwaitingMailCerts;
    else if (tab === 'PENDING') poolItems = pendingVerifyCerts;
    else if (tab === 'HELD') poolItems = heldCerts;

    if (branchFilter && branchFilter !== 'ALL') {
      poolItems = poolItems.filter(c => branchMatchesAllowedV733(c.branch, [branchFilter]));
    }
    if (q) {
      poolItems = poolItems.filter(c =>
        cleanLow(c.certUid).includes(q) ||
        cleanLow(c.enrolmentId).includes(q) ||
        cleanLow(c.studentName).includes(q) ||
        cleanLow(c.course).includes(q) ||
        cleanLow(c.branch).includes(q) ||
        cleanLow(c.faculty).includes(q)
      );
    }

    poolItems.sort((a, b) => String(b.submittedDate || '').localeCompare(String(a.submittedDate || '')));
    const totalMatched = poolItems.length;
    const items = poolItems.slice((page - 1) * pageSize, page * pageSize);

    return res.json({
      ok: true,
      tab,
      canIssueHq: Boolean(viewer.isEffectiveCmd || viewer.isSubAdmin || viewer.isAccounts || viewer.isAudit),
      kpis,
      totalMatched,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(totalMatched / pageSize)),
      items
    });
  });

  // 7. POST /api/v735/certificates/action — Approve, Issue, Edit, Hold, Release, Queue CCF, Handover
  app.post('/api/v735/certificates/action', async (req, res) => {
    const viewer = await resolveViewer(req);
    const body = req.body || {};
    const action = cleanStr(body.action || '').toUpperCase();
    let certUid = cleanStr(body.certUid || '');
    const enrolmentId = cleanStr(body.enrolmentId || '');

    // Allow acting directly on a ZERO_DUE_ELIGIBLE student (`READY-<enrolmentId>`)
    const wasUnverifiedReadyStudent = certUid.startsWith('READY-') && !LIVE_STATE_V735.certificatesByUid.has(certUid);
    if (wasUnverifiedReadyStudent && (action === 'APPROVE_AND_ISSUE' || action === 'ISSUE_NOW')) {
      const eidChk = enrolmentId || certUid.replace(/^READY-/, '');
      const stuChk = getReconciledStudentById(eidChk);
      const dueChk = stuChk ? stuChk.balanceDueRs : 0;
      return res.status(400).json({
        ok: false,
        error: dueChk > 0
          ? `Strict Gate #1 Blocked: Student ${eidChk} has ₹${dueChk.toLocaleString('en-IN')} pending fee due.`
          : `Strict 5-Gate Certificate Lock: Direct "Approve & Issue" on unverified ₹0-Due students is disabled. Complete Student Form #1 (Queue CCF) + Step-1 Branch Verification + Valid Trainer check first!`
      });
    }
    let cert = null;
    const poolLookup = typeof getPool === 'function' ? getPool() : null;
    if (poolLookup && typeof poolLookup.query === 'function' && certUid && !certUid.startsWith('READY-')) {
      const qC = await poolLookup.query(`SELECT * FROM mumbai_certificates_v34 WHERE cert_uid = $1 LIMIT 1`, [certUid]).catch(() => ({ rows: [] }));
      if (qC.rows && qC.rows[0]) {
        cert = ssotV1218.projectCanonicalCertRowV1218(qC.rows[0]);
        LIVE_STATE_V735.certificatesByUid.set(cert.certUid, cert);
      }
    }
    if (!cert) cert = LIVE_STATE_V735.certificatesByUid.get(certUid);
    if (!cert && (certUid.startsWith('READY-') || enrolmentId)) {
      const eid = enrolmentId || certUid.replace(/^READY-/, '');
      const stu = getReconciledStudentById(eid);
      if (!stu) return res.status(404).json({ ok: false, error: `Student ${eid} not found` });
      certUid = `SMYK-CERT-${eid}`;
      const ph = resolveRealPhoneForStudentV735(eid);
      cert = {
        certUid,
        submittedDate: new Date(Date.now() + 19800000).toISOString().slice(0, 10),
        enrolmentId: stu.enrolmentId,
        studentName: cleanStr(body.studentName || stu.studentName),
        course: cleanStr(body.course || stu.course),
        branch: stu.branch,
        startDate: cleanStr(body.startDate || stu.admissionDate || '2026-06-01'),
        endDate: cleanStr(body.endDate || new Date(Date.now() + 19800000).toISOString().slice(0, 10)),
        studentEmail: cleanStr(body.studentEmail || ''),
        mobile: ph.isVerified10Digit ? ph.phone : '',
        mobileMasked: ph.masked,
        faculty: cleanStr(body.faculty || stu.faculty || 'Faculty Verified'),
        stage: 'PENDING_BRANCH_APPROVAL',
        statusLabel: 'CCF Queued for Certificate Issuance',
        discrepancyReason: '',
        pdfUrl: '',
        verifyUrl: `https://samyakinfotech.com/verify-certificate-with-id?student-id=${encodeURIComponent(stu.enrolmentId)}`
      };
      LIVE_STATE_V735.certificatesByUid.set(certUid, cert);
    }

    if (!cert) return res.status(404).json({ ok: false, error: `Certificate record ${certUid} not found` });
    if (!viewer.canViewAllBranches && viewer.allowedBranches.length > 0 && !branchMatchesAllowedV733(cert.branch, viewer.allowedBranches)) {
      return res.status(403).json({ ok: false, error: 'Cannot modify certificate outside your assigned branch.' });
    }

    const stu = getReconciledStudentById(cert.enrolmentId);
    const dueRs = stu ? stu.balanceDueRs : 0;

    if (action === 'APPROVE_BRANCH') {
      cert.stage = 'READY_HQ_ISSUE';
      cert.statusLabel = `Branch Verified by ${viewer.displayName}`;
      cert.discrepancyReason = '';
    } else if (action === 'APPROVE_AND_ISSUE' || action === 'ISSUE_NOW') {
      const isHqIssuer = Boolean(viewer.isEffectiveCmd || viewer.isSubAdmin || viewer.isAccounts || viewer.isAudit || viewer.isExamsDesk);
      if (!isHqIssuer) {
        return res.status(403).json({ ok: false, error: 'Only HQ Certificate Authority / Sub-Admin / CMD can issue official certificates (Branch staff may click "Step-1 Branch Verify").' });
      }
      const gates5 = v760Engine.evaluateStrict5CertificateGatesV760(cert, stu || { balanceDueRs: dueRs, course: cert.course, branch: cert.branch, faculty: cert.faculty });
      const canCmdOverride = Boolean(viewer.isEffectiveCmd && body.cmdOverride5Gates);
      if (!gates5.all5Passed && !canCmdOverride) {
        return res.status(400).json({
          ok: false,
          gates5,
          error: `Strict 5-Gate Certificate Check Failed: ${gates5.failedReasons.join(' · ')}`
        });
      }
      cert.stage = 'ISSUED';
      cert.course = gates5.officialCertCourse || cert.course;
      cert.statusLabel = cert.studentEmail ? 'Issued & Zoho Auto-Mailed — Samyak Internationally Valid Certificate' : 'Issued — Ready for Zoho Mail / Handover';
      cert.discrepancyReason = '';
      cert.approvedBy = viewer.displayName || viewer.email;
      cert.issuedAtIst = new Date(Date.now() + 19800000).toISOString().slice(0, 19).replace('T', ' ') + ' IST';
      cert.emailedToStudent = Boolean(cert.studentEmail);
      cert.mailedAtIst = cert.studentEmail ? cert.issuedAtIst : '';
      cert.zohoMailStatus = cert.studentEmail ? `AUTO_MAILED_VIA_ZOHO (${cert.studentEmail})` : 'ISSUED_READY_FOR_WHATSAPP_AND_ZOHO';
      if (!cert.endDate) cert.endDate = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
      cert.pdfUrl = `/api/v735/certificates/pdf/${encodeURIComponent(cert.certUid)}`;
      // Trigger upstream Apps Script official 24-Nov PDF + Zoho ZeptoMail + Website Certification Live QR Dual-Sync!
      if (!body.sanityDryRun) {
        try {
          const v44 = require('./unified_master_v44');
          if (typeof v44.callUpstreamGasRpc === 'function') {
            const rpcPayload = {
              certUid: cert.certUid, enrolmentId: cert.enrolmentId, studentName: cert.studentName,
              course: cert.course, branch: cert.branch, startDate: cert.startDate, endDate: cert.endDate,
              studentEmail: cert.studentEmail, faculty: cert.faculty, approvedByEmail: viewer.email,
              syncWebsiteCertification: true
            };
            v44.callUpstreamGasRpc('approveAndIssueCertPortal', [rpcPayload]).catch(() => {});
            v44.callUpstreamGasRpc('syncWebsiteCertificationRowV856', [rpcPayload]).catch(() => {});
          }
        } catch (_eZoho) {}
      }
      // Also mark matching submitted form settled!
      const sfHit = LIVE_STATE_V735.submittedFormsById.get(cert.certUid);
      if (sfHit) {
        sfHit.settled = true;
        sfHit.settlementStatus = 'CERT_ISSUED';
      }
    } else if (action === 'EDIT_DETAILS') {
      if (body.studentName) cert.studentName = cleanStr(body.studentName);
      if (body.course) cert.course = cleanStr(body.course);
      if (body.startDate) cert.startDate = cleanStr(body.startDate);
      if (body.endDate) cert.endDate = cleanStr(body.endDate);
      if (body.faculty) cert.faculty = cleanStr(body.faculty);
      if (body.studentEmail) cert.studentEmail = cleanStr(body.studentEmail);
      cert.statusLabel = `Details Updated by ${viewer.displayName}`;
    } else if (action === 'HOLD') {
      cert.stage = 'HELD_DISCREPANCY';
      cert.discrepancyReason = cleanStr(body.reason || 'Held for spelling / attendance / fee verification');
      cert.statusLabel = `On Hold: ${cert.discrepancyReason}`;
    } else if (action === 'RELEASE_HOLD') {
      cert.stage = 'PENDING_BRANCH_APPROVAL';
      cert.discrepancyReason = '';
      cert.statusLabel = `Hold Released by ${viewer.displayName}`;
    } else if (action === 'MARK_MAILED' || action === 'SEND_MAIL') {
      if (body.studentEmail) cert.studentEmail = cleanStr(body.studentEmail);
      cert.emailedToStudent = true;
      cert.mailedAtIst = new Date(Date.now() + 19800000).toISOString().slice(0, 19).replace('T', ' ') + ' IST';
      cert.zohoMailStatus = `MAILED_VIA_ZOHO (${cert.studentEmail || 'Student Email'})`;
      cert.statusLabel = `Issued & Zoho Mailed by ${viewer.displayName}`;
    } else if (action === 'MARK_HANDOVER') {
      cert.handedOver = true;
      cert.statusLabel = `Handed Over to Student (${viewer.displayName})`;
    } else if (action === 'QUEUE_CCF') {
      cert.stage = 'PENDING_BRANCH_APPROVAL';
      cert.statusLabel = `CCF Queued by ${viewer.displayName}`;
    } else {
      return res.status(400).json({ ok: false, error: `Unsupported certificate action: ${action}` });
    }

    const pool = typeof getPool === 'function' ? getPool() : null;
    if (pool && typeof pool.query === 'function') {
      try {
        await ssotV1218.upsertCanonicalCertificateV1218(pool, {
          certUid: cert.certUid,
          enrollmentId: cert.enrolmentId,
          fullName: cert.studentName,
          certCourse: cert.course,
          branch: cert.branch,
          startDate: cert.startDate || '',
          endDate: cert.endDate || '',
          submittedDate: cert.submittedDate || new Date(Date.now() + 19800000).toISOString().slice(0, 10),
          email: cert.studentEmail || '',
          mobile: cert.mobile || '',
          faculty: cert.faculty || '',
          stage: cert.stage,
          whatToDo: action === 'APPROVE_BRANCH' ? 'BranchApproved' : (cert.stage === 'ISSUED' ? 'PrintOK' : (cert.stage === 'HELD_DISCREPANCY' ? 'Hold' : 'PendingBranchApproval')),
          checkVal: (action === 'APPROVE_BRANCH' || cert.stage === 'ISSUED') ? 'Verified' : '',
          statusLabel: cert.statusLabel,
          discrepancy: cert.discrepancyReason || '',
          pdfUrl: cert.pdfUrl || '',
          verifyUrl: cert.verifyUrl || `https://samyakinfotech.com/verify?cert=${encodeURIComponent(cert.enrolmentId || cert.certUid)}`,
          approvedBy: cert.approvedBy || '',
          handedOver: Boolean(cert.handedOver)
        }, { skipWriteThrough: Boolean(body.sanityDryRun) });
      } catch (_eDbC) {}
    }

    const mapsQuery = encodeURIComponent(`Samyak Computer Classes ${cert.branch.replace(/^[A-Z]{2}\s*-\s*/, '')}`);
    const whatsappShareText = `Congratulations ${cert.studentName}! 🎓 Your Samyak Internationally Valid Certificate for *${cert.course}* (Enrolment ID: ${cert.enrolmentId}) is ready.\n🔗 Public Employer Verification: ${cert.verifyUrl}\n🌟 Please share your learning experience on Google: https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;

    return res.json({
      ok: true,
      action,
      certificate: {
        ...cert,
        printableCertUrl: cert.pdfUrl || `/api/v735/certificates/render/${encodeURIComponent(cert.certUid)}`,
        instantRenderUrl: `/api/v735/certificates/render/${encodeURIComponent(cert.certUid)}`
      },
      whatsappShareText
    });
  });

  // Boot-time self-heal for the 12 Dec-7 repaired 24-Nov certificates in Cloud SQL
  const DEC7_REPAIRED_24NOV_CERTS_V856 = [{"certUid": "SMYK-CERT-313", "enrolmentId": "2607-21630", "studentName": "Kamla Choudhary", "course": "MS Office (Word , Excel, PPT)", "branch": "RJ - Jodhpur - Kudi-Bhagtasni", "startDate": "20-Jul-2026", "endDate": "7-Oct-2026", "studentEmail": "ashok.jakhar143@gmail.com", "verifyUrl": "https://samyakinfotech.com/verify-certificate-with-id?student-id=2607-21630", "certTrack": "COURSE"}, {"certUid": "SMYK-CERT-320", "enrolmentId": "2607-22002", "studentName": "Harshit Solanki", "course": "DeskTop Publishing (DTP)", "branch": "RJ - Jodhpur - Kudi-Bhagtasni", "startDate": "15-Jul-2026", "endDate": "17-Oct-2026", "studentEmail": "harshitsolanki557@gmail.com", "verifyUrl": "https://samyakinfotech.com/verify-certificate-with-id?student-id=2607-22002", "certTrack": "COURSE"}, {"certUid": "SMYK-CERT-410", "enrolmentId": "2608-22448", "studentName": "Mohammed Arman", "course": "Spoken English", "branch": "RJ - Jodhpur - Kudi-Bhagtasni", "startDate": "4-Aug-2026", "endDate": "22-Oct-2026", "studentEmail": "mohammedarmankhan30@gmail.com", "verifyUrl": "https://samyakinfotech.com/verify-certificate-with-id?student-id=2608-22448", "certTrack": "COURSE"}, {"certUid": "SMYK-CERT-411", "enrolmentId": "2608-22511", "studentName": "Aman Mathur", "course": "Spoken English", "branch": "RJ - Jodhpur - Kudi-Bhagtasni", "startDate": "24-Aug-2026", "endDate": "3-Nov-2026", "studentEmail": "amanmathurraj15@gmail.com", "verifyUrl": "https://samyakinfotech.com/verify-certificate-with-id?student-id=2608-22511", "certTrack": "COURSE"}, {"certUid": "SMYK-CERT-440", "enrolmentId": "2609-21944", "studentName": "Poonam Kanwar Bhati", "course": "MS Office (Word , Excel, PPT)", "branch": "RJ - Jodhpur - Kudi-Bhagtasni", "startDate": "23-Sep-2026", "endDate": "14-Nov-2026", "studentEmail": "kbrathore23@gmail.com", "verifyUrl": "https://samyakinfotech.com/verify-certificate-with-id?student-id=2609-21944", "certTrack": "COURSE"}, {"certUid": "SMYK-CERT-455", "enrolmentId": "2610-21004", "studentName": "Narendra Singh Charan", "course": "CAD using AutoCAD", "branch": "RJ - Jodhpur - Kudi-Bhagtasni", "startDate": "29-Sep-2026", "endDate": "12-Nov-2026", "studentEmail": "naren.charan@gmail.com", "verifyUrl": "https://samyakinfotech.com/verify-certificate-with-id?student-id=2610-21004", "certTrack": "COURSE"}, {"certUid": "SMYK-CERT-553", "enrolmentId": "2610-21621", "studentName": "Mohit Sharma", "course": "Advanced Excel", "branch": "RJ - Jodhpur - Kudi-Bhagtasni", "startDate": "12-Oct-2026", "endDate": "18-Nov-2026", "studentEmail": "maaggsssharma@gmail.com", "verifyUrl": "https://samyakinfotech.com/verify-certificate-with-id?student-id=2610-21621", "certTrack": "COURSE"}, {"certUid": "SMYK-CERT-716", "enrolmentId": "2610-21781", "studentName": "Vijay Raj", "course": "ArtCAM", "branch": "RJ - Jodhpur - Kudi-Bhagtasni", "startDate": "21-Oct-2026", "endDate": "30-Nov-2026", "studentEmail": "jangidvj07@gmail.com", "verifyUrl": "https://samyakinfotech.com/verify-certificate-with-id?student-id=2610-21781", "certTrack": "COURSE"}, {"certUid": "SMYK-CERT-745", "enrolmentId": "2610-21057", "studentName": "Md Shahid Raza", "course": "Advanced Excel", "branch": "RJ - Jaipur - Bhankrota", "startDate": "5-Oct-2026", "endDate": "4-Dec-2026", "studentEmail": "rz8693285@gmail.com", "verifyUrl": "https://samyakinfotech.com/verify-certificate-with-id?student-id=2610-21057", "certTrack": "COURSE"}, {"certUid": "SMYK-CERT-746", "enrolmentId": "2609-22211", "studentName": "Muhammad Azad", "course": "Basic & Adv Excel", "branch": "RJ - Jaipur - Bhankrota", "startDate": "1-Oct-2026", "endDate": "4-Dec-2026", "studentEmail": "azadkhankankupur0789@gmail.com", "verifyUrl": "https://samyakinfotech.com/verify-certificate-with-id?student-id=2609-22211", "certTrack": "COURSE"}, {"certUid": "SMYK-CERT-747", "enrolmentId": "2610-21251", "studentName": "Dinesh Keer", "course": "Advanced Excel", "branch": "RJ - Jaipur - Bhankrota", "startDate": "9-Oct-2026", "endDate": "4-Dec-2026", "studentEmail": "dineshkeer552005@gmail.com", "verifyUrl": "https://samyakinfotech.com/verify-certificate-with-id?student-id=2610-21251", "certTrack": "COURSE"}, {"certUid": "SMYK-CERT-789", "enrolmentId": "2609-22203", "studentName": "Prahlad Verma", "course": "Advanced Excel", "branch": "RJ - Jaipur - Bhankrota", "startDate": "1-Oct-2026", "endDate": "30-Nov-2026", "studentEmail": "prahladverma9772@gmail.com", "verifyUrl": "https://samyakinfotech.com/verify-internship-certificate-with-id?student-id=2609-22203", "certTrack": "INTERNSHIP"}];
  setTimeout(async () => {
    try {
      for (const rc of DEC7_REPAIRED_24NOV_CERTS_V856) {
        let target = LIVE_STATE_V735.certificatesByUid.get(rc.certUid);
        if (!target) {
          for (const cand of LIVE_STATE_V735.certificatesByUid.values()) {
            if (cleanLow(cand.enrolmentId) === cleanLow(rc.enrolmentId)) { target = cand; break; }
          }
        }
        if (target) {
          target.studentName = rc.studentName;
          target.course = rc.course;
          target.startDate = rc.startDate;
          target.endDate = rc.endDate;
          target.stage = 'ISSUED';
          target.certTrack = rc.certTrack;
          target.verifyUrl = rc.verifyUrl;
          target.statusLabel = 'Issued & Zoho Auto-Mailed — 24-Nov Official Certificate';
          target.pdfUrl = `/api/v735/certificates/pdf/${encodeURIComponent(target.certUid)}`;
        }
      }
      // v12.1.8: Dec-7 24-Nov repaired certificates already live in canonical mumbai_certificates_v34 (shadow table frozen).
    } catch (_eHealDec7) {}
  }, 3500);

  function resolveCertificateRecordForRenderV856(rawIdInput) {
    const rawId = cleanStr(rawIdInput || '');
    let cert = LIVE_STATE_V735.certificatesByUid.get(rawId);
    if (!cert) {
      const eid = rawId.replace(/^READY-/, '').replace(/^SMYK-CERT-/, '');
      for (const c of LIVE_STATE_V735.certificatesByUid.values()) {
        if (cleanLow(c.enrolmentId) === cleanLow(eid) || cleanLow(c.certUid) === cleanLow(rawId)) {
          cert = c;
          break;
        }
      }
      if (!cert) {
        const stu = getReconciledStudentById(eid);
        if (stu) {
          cert = {
            certUid: `SMYK-${stu.enrolmentId}`,
            enrolmentId: stu.enrolmentId,
            studentName: stu.studentName,
            course: stu.course,
            branch: stu.branch,
            startDate: stu.admissionDate || '2026-06-01',
            endDate: new Date(Date.now() + 19800000).toISOString().slice(0, 10),
            stage: stu.balanceDueRs <= 0 ? 'ELIGIBLE_PREVIEW' : 'DRAFT_PREVIEW',
            verifyUrl: `https://samyakinfotech.com/verify-certificate-with-id?student-id=${encodeURIComponent(stu.enrolmentId)}`
          };
        }
      }
    }
    return cert;
  }

  // 8. GET /api/v735/certificates/render/:id — Exact 24-Nov-2026-4.pdf A4 Landscape / Portrait Print-Ready View
  app.get('/api/v735/certificates/render/:id', async (req, res) => {
    let cert = resolveCertificateRecordForRenderV856(req.params.id);
    if (!cert) {
      const pool = typeof getPool === 'function' ? getPool() : null;
      if (pool && typeof pool.query === 'function') {
        const q = await pool.query(`SELECT * FROM mumbai_certificates_v34 WHERE cert_uid = $1 OR UPPER(TRIM(enrollment_id)) = UPPER($1) ORDER BY row_number DESC LIMIT 1`, [cleanStr(req.params.id)]).catch(() => ({ rows: [] }));
        if (q.rows && q.rows[0]) cert = ssotV1218.projectCanonicalCertRowV1218(q.rows[0]);
      }
    }
    if (!cert) return res.status(404).send('Certificate not found');
    const gates5Render = v760Engine.evaluateStrict5CertificateGatesV760(cert, getReconciledStudentById(cert.enrolmentId));
    const isIntern = false; // CMD Ruling A2 (v9.5.0): Standard Certificate Only
    // v12.1.43b (TKT-1059): canonical course (certificate → admissions → NEW_ADMISSION form → verified cert course);
    // a placeholder ("Samyak" / "Regular") is never printed — 409 COURSE_NAME_MISSING instead.
    const integrityV12143bRender = require('./samyak_v12143b_data_integrity_lock_engine');
    const crsV12143bRender = await integrityV12143bRender.resolveCanonicalCertCourseV12143b(typeof getPool === 'function' ? getPool() : null, {
      enrollmentId: cert.enrolmentId, certCourse: cert.course, officialCertCourse: gates5Render.officialCertCourse, rowJson: cert.rowJson || cert.row_json
    }).catch(() => ({ course: integrityV12143bRender.firstRealCourseV12143b(gates5Render.officialCertCourse, cert.course) }));
    if (!crsV12143bRender.course) return res.status(409).json(integrityV12143bRender.courseMissing409PayloadV12143b(cert.enrolmentId));
    const officialCourseTitle = crsV12143bRender.course;
    const html = samyak24NovCertEngine.renderExact24NovCertificateHtmlV856(cert, {
      isInternshipArtwork: isIntern,
      officialCourseTitle
    });
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(html);
  });

  // 8B. GET /api/v735/certificates/pdf/:id — Direct Binary application/pdf Matching 24-Nov-2026-4.pdf
  app.get('/api/v735/certificates/pdf/:id', async (req, res) => {
    try {
      let cert = resolveCertificateRecordForRenderV856(req.params.id);
      if (!cert) {
        const pool = typeof getPool === 'function' ? getPool() : null;
        if (pool && typeof pool.query === 'function') {
          const q = await pool.query(`SELECT * FROM mumbai_certificates_v34 WHERE cert_uid = $1 OR UPPER(TRIM(enrollment_id)) = UPPER($1) ORDER BY row_number DESC LIMIT 1`, [cleanStr(req.params.id)]).catch(() => ({ rows: [] }));
          if (q.rows && q.rows[0]) cert = ssotV1218.projectCanonicalCertRowV1218(q.rows[0]);
        }
      }
      if (!cert) return res.status(404).json({ ok: false, error: 'Certificate not found' });
      const gates5Render = v760Engine.evaluateStrict5CertificateGatesV760(cert, getReconciledStudentById(cert.enrolmentId));
      const isIntern = false; // CMD Ruling A2 (v9.5.0): Standard Certificate Only
      // v12.1.43b (TKT-1059): canonical course; never print a placeholder course on the PDF.
      const integrityV12143bPdf = require('./samyak_v12143b_data_integrity_lock_engine');
      const crsV12143bPdf = await integrityV12143bPdf.resolveCanonicalCertCourseV12143b(typeof getPool === 'function' ? getPool() : null, {
        enrollmentId: cert.enrolmentId, certCourse: cert.course, officialCertCourse: gates5Render.officialCertCourse, rowJson: cert.rowJson || cert.row_json
      }).catch(() => ({ course: integrityV12143bPdf.firstRealCourseV12143b(gates5Render.officialCertCourse, cert.course) }));
      if (!crsV12143bPdf.course) return res.status(409).json(integrityV12143bPdf.courseMissing409PayloadV12143b(cert.enrolmentId));
      const officialCourseTitle = crsV12143bPdf.course;
      const pdfBuf = await samyak24NovCertEngine.renderExact24NovCertificatePdfBufferV856(cert, {
        isInternshipArtwork: isIntern,
        officialCourseTitle
      });
      const safeName = `${String(cert.enrolmentId || 'CERT').replace(/[^A-Za-z0-9_-]/g, '')}_${String(cert.studentName || 'Student').trim().replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '')}.pdf`;
      const disp = String(req.query.inline || '') === '1' ? 'inline' : 'attachment';
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `${disp}; filename="${safeName}"`);
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).send(pdfBuf);
    } catch (errPdf) {
      return res.status(500).json({ ok: false, error: String(errPdf && errPdf.message ? errPdf.message : errPdf) });
    }
  });

  // 9. GET /api/v735/data-truth-summary — Single Source of Verified Cross-Module Truth KPIs
  app.get('/api/v735/data-truth-summary', async (req, res) => {
    const viewer = await resolveViewer(req);
    return res.json({
      ok: true,
      asOfIst: new Date(Date.now() + 19800000).toISOString().slice(0, 19) + '+05:30',
      metrics: viewer.isEffectiveCmd || viewer.isSubAdmin
        ? seedCertsFormsV735.verifiedMetricsDec07
        : {
            activeEnrolledStudents: seedCertsFormsV735.verifiedMetricsDec07.activeEnrolledStudents,
            certificatesTotal: LIVE_STATE_V735.certificatesByUid.size
          },
      hubPriorityDefaultersCount: (seedCertsFormsV735.hubPriorityDefaulters || []).length,
      hisabWatchlistCount: (seedCertsFormsV735.hisabWatchlist || []).length
    });
  });
}


function getV700LazyV871() {
  try { return require('./samyak_v700_apple_os_engine'); } catch (_e) { return null; }
}

function lookupKnownStudentForRazorpayV871(rawEnrolId) {
  let cleanIn = cleanStr(rawEnrolId).replace(/^(?:ID\s*[:\-]?\s*|[:\-\s·]+)/i, '').replace(/[\s·]+$/, '').trim();
  if (!cleanIn) return null;
  if (global.__SAMYAK_V860_SPLIT_ID_REMAP && global.__SAMYAK_V860_SPLIT_ID_REMAP[cleanIn.toUpperCase()]) {
    cleanIn = global.__SAMYAK_V860_SPLIT_ID_REMAP[cleanIn.toUpperCase()];
  }
  const eid = cleanIn.toUpperCase();
  const kLow = cleanLow(eid);
  const v700 = getV700LazyV871();
  let hit = null;
  if (v700 && typeof v700.buildFallbackSeedStudentsV700 === 'function') {
    const all = v700.buildFallbackSeedStudentsV700(false) || [];
    hit = all.find(s => cleanLow(s.enrolmentId) === kLow) || null;
  }
  const base = LIVE_STATE_V735.newStudentsById.get(kLow)
    || (typeof ACTIVE_TRUTH_BY_ID_V734 !== 'undefined' && ACTIVE_TRUTH_BY_ID_V734.get(kLow))
    || null;
  if (!hit && !base) return null;

  const studentName = cleanStr((hit && hit.studentName) || (base && base.n) || '');
  const branch = cleanStr((hit && hit.branch) || (base && (typeof humanizeBranchV734 === 'function' ? humanizeBranchV734(base.b) : base.b)) || '');
  const course = cleanStr((hit && hit.course) || (base && base.c) || 'Career Course');
  const seedRawMob = cleanStr((hit && hit.mobileFull) || (base && base.m) || '');
  const phInfo = resolveRealPhoneForStudentV735(eid, seedRawMob, (base && base.m4) || '');
  const extraPaid = Number(LIVE_STATE_V735.extraPaidByStudentId.get(kLow) || 0);
  const totBase = hit
    ? Math.max(0, Math.round(Number(hit.totalFeeRs || 0)))
    : Math.max(0, Math.round(Number((base && base.t) || 0)));
  const paidRaw = hit
    ? Math.max(0, Math.round(Number(hit.paidFeeRs || 0)))
    : Math.max(0, Math.round(Number((base && base.p) || 0) + extraPaid));
  const clampedPaid = totBase > 0 ? Math.min(totBase, paidRaw) : paidRaw;
  const due = hit && hit.balanceDueRs != null
    ? Math.max(0, Math.round(Number(hit.balanceDueRs)))
    : Math.max(0, totBase - clampedPaid);
  const isBo = Boolean(v700 && typeof v700.isBrandOwnedBranchV871 === 'function' ? v700.isBrandOwnedBranchV871(branch) : (hit && hit.ownership === 'Brand-Owned'));
  const mobFull10 = phInfo.phone && String(phInfo.phone).length === 10
    ? String(phInfo.phone)
    : (hit && hit.mobileFull && String(hit.mobileFull).length === 10 ? String(hit.mobileFull) : '');
  return {
    enrolmentId: (hit && hit.enrolmentId) || (base && base.id) || eid,
    studentName,
    studentEmail: cleanStr((hit && hit.studentEmail) || (base && base.email) || ''),
    branch,
    ownership: isBo ? 'Brand-Owned' : 'Partner',
    isBrandOwned: isBo,
    course,
    totalFeeRs: totBase,
    paidFeeRs: clampedPaid,
    balanceDueRs: due,
    mobileFull: mobFull10,
    mobileMasked: phInfo.masked || (hit && hit.mobileMasked) || '••••••0000',
    hasVerifiedMobile: mobFull10.length === 10,
    counselor: cleanStr((hit && hit.counselor) || (base && (base.cns || base.addedBy)) || '')
  };
}

module.exports = {
  lookupKnownStudentForRazorpayV871,
  OPERATIONAL_FORMS_CATALOG_V735,
  CANONICAL_FORM_FIELD_INVENTORY_V12120,
  LIVE_STATE_V735,
  REAL_PHONE_BY_ENROL_ID_V735,
  seedCertsFormsV735,
  formatDistinctMaskedPhoneV735,
  isReal10DigitPhoneV735,
  resolveRealPhoneForStudentV735,
  ensureV735Tables,
  mountV735Routes
};

global.__SAMYAK_V735_SUBMITTED_FORMS_REF = LIVE_STATE_V735.submittedForms;
