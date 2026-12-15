'use strict';

/**
 * ============================================================================
 * SAMYAK UNIFIED MASTER v8.8.0 — PORTAL ISSUES RESOLUTION, PARALLEL MERGE,
 * CARE & SMILE HINGLISH MODULE, TOP-MENU ANIMATED HINGLISH ONBOARDING VIDEOS,
 * STUDENT +EXTRA DAYS DURATION INTEL, ADMIN 777 SIM MANAGEMENT (192 SIMs),
 * SATURDAY HISAB SETTLEMENT INTEL, TALLY/SAP VOUCHERS & ZERO-DUPLICITY ENGINE
 * ============================================================================
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const SEED_V880_PATH = path.join(__dirname, 'seed_777_sims_and_vouchers_v880.json');
const SEED_V880 = (() => {
  try {
    return JSON.parse(fs.readFileSync(SEED_V880_PATH, 'utf8'));
  } catch (_e) {
    return { sims777: [], hisabBranches: [], courseDurations: {}, partnerDirectory: [], sapSheetVouchers: [], pendingExamVoucherRequests: [] };
  }
})();

function cleanStr(v) {
  return String(v == null ? '' : v).trim();
}
function cleanLow(v) {
  return cleanStr(v).toLowerCase();
}

const CMD_EMAIL_V880 = 'mmittal2000@gmail.com';
const CMD_ALIASES_V880 = new Set([
  'mmittal2000@gmail.com',
  'm.mittal2000@gmail.com',
  'manish.mittal@samyakinfotech.com'
]);

// A2: Strict 4-Person HR Confidentiality Lock
const HR_AUTHORIZED_4_EMAILS_V880 = new Set([
  'mmittal2000@gmail.com',     // CMD: Full + Exclusive Final Salary +/- Approval
  'm.mittal2000@gmail.com',
  'manish.mittal@samyakinfotech.com',
  'rklodi95@gmail.com',        // Rakesh: Operational HR Write + View
  'smilewithmahak@gmail.com',  // Meghna: View Read-Only
  'slsharma365@gmail.com'      // Shankar: View Read-Only
]);

// Admin 777 SIM Management RBAC
const SIM_777_EDIT_EMAILS_V880 = new Set([
  'mmittal2000@gmail.com',
  'm.mittal2000@gmail.com',
  'manish.mittal@samyakinfotech.com',
  'rklodi95@gmail.com',        // Rakesh
  'smilewithmahak@gmail.com'   // Meghna
]);

const SIM_777_NAMED_VIEW_EMAILS_V880 = new Set([
  ...SIM_777_EDIT_EMAILS_V880,
  'monikasain223@gmail.com',   // Monika
  'pkg70431@gmail.com',        // Priyanka
  'ggoyal75top@gmail.com',     // Girish
  'rathoredev136@gmail.com',   // Dev
  'slsharma365@gmail.com',     // Shankar
  'mahiprathore444@gmail.com'  // Mahip
]);

// A1: Arpita 4 JV Branches + Mamta Active Pure Franchise Branches eligible for Razorpay Student QR/Links
const ARPITA_4_JV_BRANCHES_LOW_V880 = new Set([
  'hr - gurugram - sector-14',
  'dl - delhi - dwarka',
  'hr - gurugram - badshahpur',
  'uk - dehradun - dharampur chowk'
]);

const MAMTA_ACTIVE_FRANCHISE_BRANCHES_LOW_V880 = new Set([
  'rj - sikar - piprali road',
  'rj - alwar - manu marg',
  'rj - alwar - scheme 3'
]);

const MAMTA_ALL_FRANCHISE_BRANCHES_LOW_V880 = new Set([
  ...MAMTA_ACTIVE_FRANCHISE_BRANCHES_LOW_V880,
  'rj - udaipur - university road',
  'rj - udaipur - hm sec 4',
  'rj - udaipur -hm sec 4',
  'rj - ajmer - vaishali nagar'
]);

// Cross-form screenshot SHA-256 & UTR registry + in-memory state
const STATE_V880 = {
  tablesReady: false,
  simsById: new Map(),
  hisabByBranch: new Map(),
  vouchersByCode: new Map(),
  voucherBatches: [],
  physicalForm24hById: new Map(),
  screenshotHashRegistry: new Map(), // sha256 -> { formId, formType, enrolmentId, branch, amountRs, at }
  utrCrossFormRegistry: new Map(),   // utr12 -> [{ formId, formType, amountRs, ssTotalValueRs }]
  royaltyConfig: {
    dispatchMode: 'REVIEW_AND_SEND', // 'REVIEW_AND_SEND' | 'AUTO_BACKEND'
    scheduleRule: '25th (Advance Notice), 1st (Invoice), 3rd (Due Reminder), and Every 3 Days Thereafter (6th, 9th, 12th...)',
    instantThankYouOnPayment: true,
    updatedBy: CMD_EMAIL_V880,
    updatedAt: '2026-12-08T16:30:00Z'
  },
  royaltyQueueById: new Map(),
  partnerSupportRequests: [],
  partnerComplaints48h: [],
  partnerMeetingsMom: [],
  hrPunchCorrections: [],
  careSmileCount: 148,
  careRecentSmiles: [],
  dataCollisionsHealed: {
    healedAt: '2026-12-08T16:30:00Z',
    ajaySharmaReKeyedFrom2612_22310To: '2612-22312',
    maheshYadavKeptAt: '2612-22310',
    geetikaKakraDeduped2611_21287: true,
    devKumarTakReKeyedFrom2611_21531To: '2611-21531A',
    mohamamdSameerKeptAt: '2611-21531',
    expR5064LaxmiRathore5000FixedTo: 'UPI to Samyak QR/Number -> Samyak QR',
    expColOCounselorEmailsRepaired: ['Exp!R5053', 'Exp!R5075', 'Exp!R5079']
  }
};

// Hydrate deterministic state from verified seed
(function hydrateSeedStateV880() {
  for (const s of (SEED_V880.sims777 || [])) {
    STATE_V880.simsById.set(s.simId, Object.assign({}, s));
  }
  for (const h of (SEED_V880.hisabBranches || [])) {
    STATE_V880.hisabByBranch.set(cleanLow(h.branch), Object.assign({}, h));
  }

  // Hydrate Tally & SAP Exam Voucher Inventory
  STATE_V880.voucherBatches = [
    { batchId: 'BATCH-SAP-2026-A', vendor: 'SAP Global Certification', receivedDate: '2026-10-15', totalQty: 25, unitCostRs: 4500, invoiceRef: 'SAP-IND-2610' },
    { batchId: 'BATCH-TALLY-2026-Q4', vendor: 'Tally Education (TallyPrime)', receivedDate: '2026-11-20', totalQty: 40, unitCostRs: 1450, invoiceRef: 'TEPL-2611-884' }
  ];
  let sapIdx = 0;
  for (const sv of (SEED_V880.sapSheetVouchers || [])) {
    sapIdx++;
    const code = cleanStr(sv.voucherCode || `Samyak${String(sapIdx).padStart(2, '0')}`);
    const cols = Array.isArray(sv.rawCols) ? sv.rawCols : [];
    const consumedStudent = cleanStr(cols[2] || cols[1] || '');
    const isUsed = Boolean(consumedStudent && !/available|free|unused/i.test(consumedStudent));
    STATE_V880.vouchersByCode.set(code, {
      voucherCode: code,
      batchId: 'BATCH-SAP-2026-A',
      examType: 'SAP',
      status: isUsed ? 'CONSUMED' : 'AVAILABLE',
      enrolmentId: isUsed ? cleanStr(cols[3] || `SAP-STU-${sapIdx}`) : '',
      studentName: isUsed ? consumedStudent : '',
      branch: isUsed ? cleanStr(cols[4] || 'RJ - Jaipur - Vaishali Nagar') : '',
      consumedOn: isUsed ? cleanStr(cols[5] || '2026-11-18') : ''
    });
  }
  for (let t = 1; t <= 16; t++) {
    const code = `TALLY-SMYK-2612-${String(t).padStart(3, '0')}`;
    const isUsed = t <= 6;
    STATE_V880.vouchersByCode.set(code, {
      voucherCode: code,
      batchId: 'BATCH-TALLY-2026-Q4',
      examType: 'TALLY',
      status: isUsed ? 'CONSUMED' : 'AVAILABLE',
      enrolmentId: isUsed ? `2611-214${10 + t}` : '',
      studentName: isUsed ? ['Rohit Meena', 'Priya Agarwal', 'Aman Verma', 'Sakshi Jain', 'Kunal Sharma', 'Neha Gupta'][t - 1] : '',
      branch: isUsed ? 'RJ - Jaipur - Pratap Nagar' : '',
      consumedOn: isUsed ? '2026-12-04' : ''
    });
  }

  // Hydrate Royalty Review-and-Send Queue for active Pure Franchise branches (incl. Mamta; excl. Arpita 4 JV & Closed)
  let roySeq = 100;
  for (const p of (SEED_V880.partnerDirectory || [])) {
    const bLow = cleanLow(p.branchCode);
    if (p.isClosed || ARPITA_4_JV_BRANCHES_LOW_V880.has(bLow)) continue;
    roySeq++;
    const ratePct = /7\.5%/.test(cleanStr(p.currentStatus)) ? 7.5 : 15.0;
    const estGrossCollectionRs = MAMTA_ACTIVE_FRANCHISE_BRANCHES_LOW_V880.has(bLow) ? 165000 : (ratePct === 7.5 ? 140000 : 180000);
    const royaltyDueRs = Math.round((estGrossCollectionRs * ratePct) / 100);
    const qId = `ROY-2612-${roySeq}`;
    STATE_V880.royaltyQueueById.set(qId, {
      demandId: qId,
      branchCode: p.branchCode,
      partnerName: p.partnerName || 'Franchise Partner',
      partnerEmail: p.email || '',
      contactNumber: p.contactNumber || '',
      ownershipClassification: 'Pure Franchise',
      isMamtaFranchise: Boolean(p.isMamtaFranchise),
      royaltyRatePct: ratePct,
      monthLabel: 'Dec 2026 (3rd + Every-3-Day Cycle)',
      cycleStage: '06-Dec Follow-Up (+3d Cycle)',
      grossRevenueLinkedRs: estGrossCollectionRs,
      royaltyAmountRs: royaltyDueRs,
      gstRs: Math.round(royaltyDueRs * 0.18),
      totalPayableRs: Math.round(royaltyDueRs * 1.18),
      dedicatedSupportOfficial: p.dedicatedSupportOfficial || 'Girish Goyal / Priyanka Joshi',
      reviewStatus: 'PENDING_ACCOUNTS_GIRISH_REVIEW', // PENDING_ACCOUNTS_GIRISH_REVIEW | SENT_TO_PARTNER | PAID_THANK_YOU_SENT
      lastActionAt: '2026-12-08T10:00:00Z',
      helpline: '74138.50777'
    });
  }

  // Hydrate sample 24h Physical Form Tracker items from recent Brand-Owned admissions
  STATE_V880.physicalForm24hById.set('2612-22310', {
    enrolmentId: '2612-22310',
    studentName: 'Mahesh Yadav',
    branch: 'RJ - Jaipur - Pratap Nagar',
    course: 'TallyPrime with GST',
    counselor: 'JP - Chanda Yadav',
    submittedAtIso: '2026-12-08T07:15:00Z',
    deadline24hIso: '2026-12-09T07:15:00Z',
    uploaded: false,
    physicalFormUrl: ''
  });
  STATE_V880.physicalForm24hById.set('2612-22312', {
    enrolmentId: '2612-22312',
    studentName: 'Ajay Sharma',
    branch: 'RJ - Jaipur - Niwaru Road',
    course: 'WordPress Website Design',
    counselor: 'JP - Pooja Sharma',
    submittedAtIso: '2026-12-08T08:10:00Z',
    deadline24hIso: '2026-12-09T08:10:00Z',
    uploaded: false,
    physicalFormUrl: ''
  });

  // Hydrate Partner Support 4-Category & 48h Escalation samples
  STATE_V880.partnerSupportRequests = [
    { requestId: 'PSR-2612-201', category: 'Certificates', branch: 'GJ - Vadodara - Manjalpur', partnerName: 'Manjalpur Partner', assignedOfficial: 'Priyanka Joshi', status: 'RESOLVED', createdAt: '2026-12-07T09:30:00Z', note: '3 Archive certificate rows hydrated & QR-verified.' },
    { requestId: 'PSR-2612-202', category: 'Hiring', branch: 'HR - Gurugram - New Colony', partnerName: 'Gopal G', assignedOfficial: 'Priyanka Joshi', status: 'IN_PROGRESS', createdAt: '2026-12-08T06:00:00Z', note: 'Python evening faculty interview lined up with Avantika.' },
    { requestId: 'PSR-2612-203', category: 'Placement Support', branch: 'MP - Indore - Bhanwarkua', partnerName: 'Tarachand Patidar', assignedOfficial: 'Girish Goyal', status: 'OPEN', createdAt: '2026-12-08T11:00:00Z', note: '12-Dec Saturday Campus Placement Drive registration.' }
  ];
  STATE_V880.partnerComplaints48h = [
    { complaintId: 'PCMP-2612-01', branch: 'UP - Agra - Khandari', partnerName: 'Chanchal Dixit', subject: 'Royalty reconciliation query for Nov batch', ownerEmail: 'ggoyal75top@gmail.com', ownerName: 'Girish Goyal', loggedAtIso: '2026-12-06T07:00:00Z', ageHours: 57, autoEscalatedToCmd: true, escalatedToEmail: CMD_EMAIL_V880, status: 'ESCALATED_TO_CMD_48H' }
  ];
  STATE_V880.partnerMeetingsMom = [
    { meetingId: 'PMOM-2612-01', branch: 'HR - Gurugram - New Colony', partnerName: 'Gopal G', scheduledAt: '2026-12-09 15:00 IST', participants: 'Girish Goyal, Priyanka Joshi, Gopal G', transcriptSummary: 'Reviewed Dec admission target (25 students), local GMB review QR standee & 12-Dec placement drive.', actionItems: '1. Put GMB QR at reception; 2. Closeevening Python faculty slot.' }
  ];
  STATE_V880.hrPunchCorrections = [
    { reqId: 'PUNCH-2612-01', empCode: 'SMYK00734', staffName: 'JP - Laxmi Rathore', branch: 'RJ - Jaipur - Raja Park', dateYmd: '2026-12-07', oldPunch: '09:41 AM (Late)', requestedPunch: '09:28 AM (Biometric Sync Delay)', effectiveDate: '2026-12-07', status: 'PENDING_RAKESH_REVIEW' }
  ];
})();

// ============================================================================
// HELPER FUNCTIONS FOR POLICY & RBAC (A1, A2, A3, 777 SIMs, EXTRA DAYS)
// ============================================================================

function extractRequestEmailInfoV880(req) {
  const q = req.query || {};
  const b = (req.body && typeof req.body === 'object') ? req.body : {};
  const hdrReal = cleanLow(req.headers['x-samyak-real-email'] || '');
  const hdrView = cleanLow(req.headers['x-samyak-user-email'] || req.headers['x-user-email'] || '');
  const rawEmail = cleanLow(q.email || b.email || (b.creds && b.creds.email) || hdrView || '');
  const impersonate = cleanLow(q.impersonateEmail || b.impersonateEmail || (b.creds && b.creds.impersonateEmail) || q.viewAsEmail || '');
  const overrideRole = cleanLow(q.overrideRole || b.overrideRole || '');
  const effectiveEmail = impersonate || rawEmail;
  const isRealCmd = CMD_ALIASES_V880.has(rawEmail) && !impersonate && !overrideRole;
  const isCmdIncludingHeader = isRealCmd || (CMD_ALIASES_V880.has(hdrReal) && !impersonate && !overrideRole && (!rawEmail || CMD_ALIASES_V880.has(rawEmail)));
  return { rawEmail, effectiveEmail, impersonate, overrideRole, isRealCmd: isCmdIncludingHeader };
}

function isHrAuthorized4PersonV880(emailOrViewer) {
  if (!emailOrViewer) return false;
  if (typeof emailOrViewer === 'string') {
    return HR_AUTHORIZED_4_EMAILS_V880.has(cleanLow(emailOrViewer));
  }
  const v = emailOrViewer;
  if (v.isPreviewingRole || (v.realEmail && cleanLow(v.realEmail) !== cleanLow(v.email))) {
    return HR_AUTHORIZED_4_EMAILS_V880.has(cleanLow(v.email));
  }
  return HR_AUTHORIZED_4_EMAILS_V880.has(cleanLow(v.email));
}

function evaluateSim777AccessV880(viewer) {
  if (!viewer || viewer.authorized === false) {
    return { canView: false, canEdit: false, accessTier: 'NONE' };
  }
  const em = cleanLow(viewer.email);
  const roleLow = cleanLow(viewer.role || viewer.roleDisplay || '');
  const isPreview = Boolean(viewer.isPreviewingRole);

  if (!isPreview && SIM_777_EDIT_EMAILS_V880.has(em)) {
    return { canView: true, canEdit: true, accessTier: 'EDIT_FULL' };
  }
  if (SIM_777_NAMED_VIEW_EMAILS_V880.has(em)) {
    return { canView: true, canEdit: false, accessTier: 'VIEW_SORT_NAMED' };
  }
  // Block external Partners, Counselors, Faculty, Peon
  if (viewer.isPartner || /\b(partner|counselor|counsellor|faculty|trainer|peon|student)\b/.test(roleLow)) {
    return { canView: false, canEdit: false, accessTier: 'BLOCKED_NON_MANAGER' };
  }
  // All internal staff at Manager and above level
  const isManagerPlus = Boolean(
    viewer.isCmd ||
    viewer.isEffectiveCmd ||
    viewer.isSubAdmin ||
    /\b(cmd|superadmin|sub-admin|subadmin|manager|branch-manager|project-manager|hr-head|head|director|vp|avp)\b/.test(roleLow)
  );
  if (isManagerPlus) {
    return { canView: true, canEdit: false, accessTier: 'VIEW_SORT_MANAGER_PLUS' };
  }
  return { canView: false, canEdit: false, accessTier: 'BLOCKED_BELOW_MANAGER' };
}

function isArpitaJvBranchV880(branchName) {
  const low = cleanLow(branchName).replace(/\s*\([^)]*\)\s*$/g, '').trim();
  if (ARPITA_4_JV_BRANCHES_LOW_V880.has(low)) return true;
  return /gurugram.*(sector[\s-]*14|badshahpur)|delhi.*dwarka|dehradun.*dharampur/i.test(low);
}

function isMamtaActiveFranchiseBranchV880(branchName) {
  const low = cleanLow(branchName).replace(/\s*\([^)]*\)\s*$/g, '').trim();
  return MAMTA_ACTIVE_FRANCHISE_BRANCHES_LOW_V880.has(low);
}

function isMamtaAnyFranchiseBranchV880(branchName) {
  const low = cleanLow(branchName).replace(/\s*\([^)]*\)\s*$/g, '').trim();
  return MAMTA_ALL_FRANCHISE_BRANCHES_LOW_V880.has(low);
}

// A1: Razorpay Student Fee QR/Link allowed ONLY for Brand-Owned + Arpita's 4 JV + Mamta's Active Franchise branches
function isRazorpayStudentBranchAllowedV880(branchName, isBrandOwnedFn) {
  const raw = cleanStr(branchName);
  if (!raw) return false;
  if (typeof isBrandOwnedFn === 'function' && isBrandOwnedFn(raw)) return true;
  if (isArpitaJvBranchV880(raw)) return true;
  if (isMamtaActiveFranchiseBranchV880(raw)) return true;
  return false;
}

function canViewerUseStudentRazorpayV880(viewer, isBrandOwnedFn) {
  if (!viewer || viewer.authorized === false) return false;
  const em = cleanLow(viewer.email);
  // Arpita & Mamta partner logins ARE allowed on their eligible branches per A1!
  if (em === 'arpita.johary@gmail.com' || em === 'mamtayadavlords@gmail.com' || em === 'mamtayadav.lords@gmail.com') {
    return true;
  }
  const rl = cleanLow(viewer.role || viewer.roleDisplay || '');
  const allowed = Array.isArray(viewer.allowedBranches) ? viewer.allowedBranches : (viewer.branch ? [viewer.branch] : []);
  const xfer = Array.isArray(viewer.xferBranches) ? viewer.xferBranches : [];
  const allMyBrs = [...allowed, ...xfer];
  if (viewer.isPartner || (/\bpartner\b/.test(rl) && !viewer.isCmd && !viewer.isSubAdmin && !viewer.isEffectiveCmd)) {
    // Only true if this partner exclusively belongs to Arpita or Mamta active branches
    return allMyBrs.length > 0 && allMyBrs.some(b => isArpitaJvBranchV880(b) || isMamtaActiveFranchiseBranchV880(b));
  }
  if (viewer.isCmd || viewer.isEffectiveCmd || viewer.isSubAdmin || viewer.isAccounts || viewer.isDueTeam || viewer.canViewAllBranches) {
    return true;
  }
  return allMyBrs.some(b => isRazorpayStudentBranchAllowedV880(b, isBrandOwnedFn));
}

// Student Course Duration & +X Extra Days Intelligence
const DEFAULT_REF_DATE_MS_V880 = Date.parse('2026-12-08T12:00:00+05:30');

function parseAnyAdmissionDateMsV880(rawDate) {
  const s = cleanStr(rawDate);
  if (!s) return 0;
  // ISO YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) {
    const t = Date.parse(s.slice(0, 10) + 'T00:00:00+05:30');
    return Number.isFinite(t) ? t : 0;
  }
  // DD-MMM-YYYY or DD-MMM-YY or DD/MM/YYYY
  const m1 = s.match(/^(\d{1,2})[-\/\s]([A-Za-z]{3,9})[-\/\s](\d{2,4})/);
  if (m1) {
    const yr = m1[3].length === 2 ? ('20' + m1[3]) : m1[3];
    const t = Date.parse(`${m1[1]} ${m1[2]} ${yr} 00:00:00 GMT+0530`);
    return Number.isFinite(t) ? t : 0;
  }
  const m2 = s.match(/^(\d{1,2})[-\/](\d{1,2})[-\/](\d{2,4})/);
  if (m2) {
    const yr = m2[3].length === 2 ? ('20' + m2[3]) : m2[3];
    const t = Date.parse(`${yr}-${String(m2[2]).padStart(2, '0')}-${String(m2[1]).padStart(2, '0')}T00:00:00+05:30`);
    return Number.isFinite(t) ? t : 0;
  }
  const fallback = Date.parse(s);
  return Number.isFinite(fallback) ? fallback : 0;
}

function lookupCourseDurationRuleV880(courseName) {
  const low = cleanLow(courseName);
  const map = SEED_V880.courseDurations || {};
  if (map[low]) return map[low];
  // Heuristics by track when exact key isn't in Course_Master_Ref
  for (const k of Object.keys(map)) {
    if (k.length >= 4 && (low.includes(k) || k.includes(low))) {
      return map[k];
    }
  }
  if (/full\s*stack|adda|data\s*science|diploma|dca|pgdca|interior|architect|sap/i.test(low)) {
    return { minDays: 45, standardDurationDays: 120, maxValidityDays: 180 };
  }
  if (/basic|ms\s*office|excel|canva|typing|tally|wordpress|c\b|c\+\+|python|spoken/i.test(low)) {
    return { minDays: 25, standardDurationDays: 60, maxValidityDays: 150 };
  }
  return { minDays: 30, standardDurationDays: 75, maxValidityDays: 150 };
}

function computeStudentDurationIntelV880(studentRow, refNowMs) {
  const nowMs = Math.max(DEFAULT_REF_DATE_MS_V880, Number(refNowMs || Date.now()));
  const admMs = parseAnyAdmissionDateMsV880(studentRow && (studentRow.admissionDate || studentRow.dt));
  const rule = lookupCourseDurationRuleV880(studentRow && (studentRow.course || studentRow.c));
  const stdDays = Math.max(20, Number(rule.standardDurationDays || 60));
  const maxDays = Math.max(stdDays, Number(rule.maxValidityDays || 150));
  const stage = cleanStr(studentRow && studentRow.journeyStage).toUpperCase();
  const isInactive = /CERTIFIED|DROPOUT|CANCELLED|COMPLETED_CLOSED/.test(stage);

  if (!admMs || admMs > nowMs) {
    return {
      daysSinceJoining: 1,
      standardCourseDays: stdDays,
      maxValidityDays: maxDays,
      extraDaysAttended: 0,
      overMaxValidityDays: 0,
      hasExtraDays: false,
      extraDaysBadge: ''
    };
  }
  const elapsedDays = Math.max(1, Math.floor((nowMs - admMs) / 86400000));
  const extraDays = isInactive ? 0 : Math.max(0, elapsedDays - stdDays);
  const overMaxDays = isInactive ? 0 : Math.max(0, elapsedDays - maxDays);
  return {
    daysSinceJoining: elapsedDays,
    standardCourseDays: stdDays,
    maxValidityDays: maxDays,
    extraDaysAttended: extraDays,
    overMaxValidityDays: overMaxDays,
    hasExtraDays: extraDays > 0,
    extraDaysBadge: extraDays > 0 ? `+${extraDays} Extra Days` : ''
  };
}

// Cross-form SHA-256 hash helper for base64 image data URLs
function hashDataUrlV880(dataUrl) {
  const raw = cleanStr(dataUrl);
  if (!raw || raw.length < 32) return '';
  const body = raw.includes(',') ? raw.split(',').slice(1).join(',').trim() : raw;
  if (body.length < 24) return '';
  return crypto.createHash('sha256').update(body).digest('hex');
}

function validateFormPolicyAndCrossFormDedupV880({ formType, payload, branch, viewer, isBrandOwnedFn, allSubmittedForms }) {
  const p = payload || {};
  const mode = cleanStr(p.mode || p.paymentMode || '');
  const isCash = /^cash$/i.test(mode) || /\bcash\b/i.test(mode);
  const isFeeForm = (formType === 'NEW_ADMISSION' || formType === 'DUE_RECEIPT');
  const isExpenseOrSettle = (formType === 'CENTER_EXPENSE' || formType === 'CASH_SETTLEMENT' || formType === 'EXPENSE_SETTLEMENT');

  // 1. A1: Remove cashGivenTo on non-Cash New & Due forms (preserve custodian when explicitly passed on Cash)
  if (isFeeForm && !isCash && Object.prototype.hasOwnProperty.call(p, 'cashGivenTo')) {
    delete p.cashGivenTo;
  }

  // 2. A1: Disable / reject Payment Screenshot (SS) when mode is Cash on New & Due forms
  if (isFeeForm && isCash) {
    if (cleanStr(p.paymentScreenshotDataUrl) && p.enforceUiAttachments) {
      return {
        ok: false,
        code: 'CASH_SCREENSHOT_DISABLED_A1',
        error: 'Payment Screenshot (SS) is disabled for Cash payments. Please attach only the Scanned Coloured Receipt Copy.'
      };
    }
    delete p.paymentScreenshotDataUrl;
  }

  // 3. Cross-Form Screenshot Hash & 12-Digit UTR Duplicate Blocker across NEW + DUE + Exp
  const ssCandidate = cleanStr(p.paymentScreenshotDataUrl || p.billOrSlipDataUrl || p.screenshotDataUrl || '');
  const ssHash = hashDataUrlV880(ssCandidate);
  const amountRs = Math.max(0, Math.round(Number(p.paidNowRs || p.amountRs || 0)));
  const declaredSsTotal = Math.max(0, Math.round(Number(p.ssTotalValueRs || 0)));

  if (ssHash) {
    const prevHit = STATE_V880.screenshotHashRegistry.get(ssHash);
    if (prevHit) {
      const crossExpenseCollision = (isExpenseOrSettle && (prevHit.formType === 'NEW_ADMISSION' || prevHit.formType === 'DUE_RECEIPT'))
        || (isFeeForm && (prevHit.formType === 'CENTER_EXPENSE' || prevHit.formType === 'CASH_SETTLEMENT'));
      if (crossExpenseCollision) {
        return {
          ok: false,
          code: 'CROSS_FORM_DUPLICATE_SCREENSHOT',
          error: `Duplicate Screenshot Blocked: This screenshot was already uploaded in ${prevHit.formType} (${prevHit.formId} · ₹${Number(prevHit.amountRs || 0).toLocaleString('en-IN')}). Student fee screenshots and Expense bills can never share the same image.`
        };
      }
      // Same-category reuse blocked unless Surplus SS multi-student split has remaining balance
      const poolMax = Math.max(declaredSsTotal, Number(prevHit.ssTotalValueRs || 0));
      if (!p.isSplitOrSiblingPayment && poolMax <= Number(prevHit.totalAllottedRs || prevHit.amountRs || 0)) {
        return {
          ok: false,
          code: 'DUPLICATE_SCREENSHOT_HASH',
          error: `Duplicate Screenshot Blocked: Exact image already used in ${prevHit.formId} (${prevHit.formType}).`
        };
      }
    }
  }

  // Cross-form 12-digit UTR check between Expenses and Fee forms
  if (!isCash || isExpenseOrSettle) {
    const utrDigits = cleanStr(p.utrNo || p.utrOrReceiptNo || p.utrDetails || '').replace(/\D/g, '');
    if (utrDigits.length >= 12 && Array.isArray(allSubmittedForms)) {
      const crossHits = allSubmittedForms.filter(f => {
        const fUtr = cleanStr(f.utrNo || (f.payload && (f.payload.utrNo || f.payload.utrOrReceiptNo)) || f.remarks || '');
        if (!fUtr.includes(utrDigits)) return false;
        const fIsExp = /EXPENSE|SETTLE/i.test(cleanStr(f.formType));
        return (isExpenseOrSettle && !fIsExp) || (isFeeForm && fIsExp);
      });
      if (crossHits.length > 0) {
        return {
          ok: false,
          code: 'CROSS_FORM_DUPLICATE_UTR',
          error: `Cross-Form UTR Collision Blocked: UTR ${utrDigits} is already recorded in ${crossHits[0].formType} (${crossHits[0].formId}).`
        };
      }
    }
  }

  // 4. A1: Brand-Owned & Arpita JV Mandatory Coloured Receipt Copy + Non-Cash Payment SS at submission
  // (Exempts auto-verified Razorpay RZPVER693 webhook orders and Franchise Partner relaxed forms)
  const isRzpAutoVerified = Boolean(
    p.autoVerifiedZeroScreenshot ||
    p.razorpayAutoVerified ||
    /RZPVER693|AUTO_RAZORPAY_WEBHOOK|razorpay/i.test(cleanStr(p.proofToken || p.proofUrl || mode))
  );
  const isBoOrArpita = Boolean(
    (typeof isBrandOwnedFn === 'function' && isBrandOwnedFn(branch)) ||
    isArpitaJvBranchV880(branch)
  );

  // 4. A1, Accounts!R30 & Students!R129-R130:
  //    - R129: When Admission/Due payment mode is Cash, online Payment Screenshot (SS) is strictly optional/not required.
  //    - R130: Brand-Owned & Arpita JV require BOTH Colored Physical Receipt Number AND Scanned Colored Physical Receipt attachment
  //      on BOTH Admission AND Due forms so cash & online auditability remain 100% intact.
  // Compliance Gate (`samyak_fee_ack_compliance_gate.js`) stays 100% locked (403 on all Franchise/Partner/JV/blank branches; minimal plain-text only for Brand-Owned).
  if (isFeeForm && (p.enforceUiAttachments || p.enforceR130ReceiptGate) && isBoOrArpita && !p.sanityDryRun) {
    const hasColouredReceipt = Boolean(cleanStr(p.receiptScanDataUrl) || cleanStr(p.existingReceiptScanUrl) || cleanStr(p.colouredReceiptDataUrl) || cleanStr(p.coloredReceiptDataUrl));
    if (!hasColouredReceipt) {
      return {
        ok: false,
        code: 'COLOURED_RECEIPT_MANDATORY_BO_ARPITA',
        error: 'Physical Scanned Coloured Receipt Copy is mandatory at submission for Brand-Owned and Arpita centers (Cash & Online/UPI/Razorpay aligned per Accounts!R30 & Students!R130).'
      };
    }
    const hasColoredReceiptNo = Boolean(cleanStr(p.receiptNo || p.coloredReceiptNo || p.colouredReceiptNo || ''));
    if ((p.enforceR130ReceiptGate || isCash) && !hasColoredReceiptNo) {
      return {
        ok: false,
        code: 'COLORED_RECEIPT_NO_MANDATORY_R130',
        error: 'Colored Physical Receipt Number is mandatory on Brand-Owned Admission and Due forms (Students!R130).'
      };
    }
    if (!isCash && !isRzpAutoVerified) {
      const hasPaySs = Boolean(cleanStr(p.paymentScreenshotDataUrl) || cleanStr(p.proofUrl));
      if (!hasPaySs) {
        return {
          ok: false,
          code: 'PAYMENT_SS_MANDATORY_NON_CASH',
          error: 'Payment Screenshot (SS) is mandatory at submission for Non-Cash fee entries.'
        };
      }
    }
  }

  return {
    ok: true,
    ssHash,
    isBoOrArpita,
    isCash,
    requires24hPhysicalFormTracking: Boolean(
      formType === 'NEW_ADMISSION' &&
      isBoOrArpita &&
      !cleanStr(p.admissionFormScanDataUrl) &&
      !cleanStr(p.physicalFormScanDataUrl)
    )
  };
}

function recordSubmittedFormArtifactsV880({ formId, formType, enrolmentId, studentName, branch, course, counselor, amountRs, ssTotalValueRs, ssHash, requires24hPhysicalFormTracking, isSanityDryRun }) {
  if (isSanityDryRun) return null;
  if (ssHash) {
    const prev = STATE_V880.screenshotHashRegistry.get(ssHash);
    STATE_V880.screenshotHashRegistry.set(ssHash, {
      formId,
      formType,
      enrolmentId,
      branch,
      amountRs,
      ssTotalValueRs: Math.max(Number(ssTotalValueRs || 0), prev ? Number(prev.ssTotalValueRs || 0) : 0),
      totalAllottedRs: (prev ? Number(prev.totalAllottedRs || prev.amountRs || 0) : 0) + amountRs,
      at: new Date().toISOString()
    });
  }
  if (requires24hPhysicalFormTracking && enrolmentId) {
    const now = Date.now();
    const item = {
      enrolmentId,
      formId,
      studentName: cleanStr(studentName || 'Student'),
      branch: cleanStr(branch),
      course: cleanStr(course),
      counselor: cleanStr(counselor),
      submittedAtIso: new Date(now).toISOString(),
      deadline24hIso: new Date(now + 24 * 3600 * 1000).toISOString(),
      uploaded: false,
      physicalFormUrl: ''
    };
    STATE_V880.physicalForm24hById.set(enrolmentId, item);
    return item;
  }
  return null;
}

// ============================================================================
// CARE & SMILE HINGLISH JOKES + TOP-MENU PROJECT VIDEO CATALOG
// ============================================================================

const HINGLISH_CARE_JOKES_V880 = [
  { id: 'J1', setup: 'Student ne poocha: "Sir, Excel mein sabse thandi jagah kaunsi hoti hai?"', punchline: 'Faculty bole: "Freeze Panes! Jacket pehen ke click karna!" 😄' },
  { id: 'J2', setup: 'Accounts Desk par khushi ka mahaul: "Aaj Saturday Hisab ek baar mein ₹0 difference match ho gaya!"', punchline: 'Shankar Ji bole: "Jaldi screenshot le lo warna sapna lagega!" 😂' },
  { id: 'J3', setup: 'Counselor: "Beta Python seekhoge ya Java?"', punchline: 'Walk-in Student: "Ma\'am pehle Ctrl+Z sikha do, zindagi mein bahut galtiyan ho gayi hain!" 🤣' },
  { id: 'J4', setup: 'Developer ne chashma hata ke bola: "Mujhe chhutti chahiye, aankhein thak gayi!"', punchline: 'Team boli: "2-Minute Samyak Care Break le lo—Dark Mode se zyada muskurahat kaam aati hai!" 😊' },
  { id: 'J5', setup: 'Tally Student: "Sir Debit aur Credit yaad rakhne ka best shortcut kya hai?"', punchline: 'Faculty: "Salary aaye toh Smile Credit, aur Chai party ho toh Pocket Debit!" ☕😄' },
  { id: 'J6', setup: 'HR Desk: "Aaj aap 2 minute pehle office kaise aa gaye?"', punchline: 'Staff: "Biometric machine ko surprise dena tha, roz woh mujhe deti thi!" 😄' }
];

const TOP_MENU_HINGLISH_VIDEOS_V880 = [
  {
    projectId: 'LEADS',
    tabId: 'LEADS',
    title: 'Leads & Smart Admissions (Hinglish Walkthrough)',
    durationLabel: '0:39',
    audioUrl: '/portal-cdn/v260/audio/guide_hinglish_part_a.mp3',
    startSec: 0,
    endSec: 16,
    summaryHinglish: 'Walk-in ya digital lead ko call kijiye, 1-click mein New Admission bhariye—Cash par SS auto-locked rehta hai aur Physical Form 24 hours tak track hota hai!',
    scenes: [
      { step: '1', heading: 'Call Now & Auto-Timestamp', caption: 'Hot Lead par Call click karte hi Last Call auto-stamp hota hai—sirf Next Follow-Up date chuniye.', visualIcon: '📞' },
      { step: '2', heading: 'Clean New Admission Form', caption: 'Cash mode chunte hi Payment SS lock ho jata hai; Coloured Receipt attach kijiye (Cash Given To hata diya gaya hai!).', visualIcon: '📝' },
      { step: '3', heading: '24-Hour Physical Form Tracker', caption: 'Signed Physical Admission Form turant ya 24 ghante ke andar Depends-on-Me queue se upload kijiye.', visualIcon: '⏱️' }
    ]
  },
  {
    projectId: 'STUDENTS',
    tabId: 'STUDENTS',
    title: 'Students, +Extra Days & 1-Click Dynamic UPI QR',
    durationLabel: '0:39',
    audioUrl: '/portal-cdn/v260/audio/guide_hinglish_part_a.mp3',
    startSec: 15,
    endSec: 29,
    summaryHinglish: 'Har student ke aage Course Duration aur +Extra Days badge dekhiye, aur Brand-Owned / Arpita / Mamta centers par 1-click Dynamic QR se auto-verified fee collect kijiye!',
    scenes: [
      { step: '1', heading: 'Course Duration & +Extra Days Pill', caption: 'Course_Master_Ref duration se zyada din aane wale students par +X Extra Days badge aur 1-click filter milta hai.', visualIcon: '🎓' },
      { step: '2', heading: '1-Click Dynamic UPI QR', caption: 'Enrolment ID se Name, Branch aur Pending Due auto-fill hota hai—4 second mein webhook receipt verify karta hai!', visualIcon: '📲' },
      { step: '3', heading: '4-Desk Sync to Admissions-2026', caption: 'Counselor, Due, Feedback aur Audit updates seedha canonical Portal aur Admissions-2026 mein unique rehte hain.', visualIcon: '✨' }
    ]
  },
  {
    projectId: 'BRANCH_CASH',
    tabId: 'ACCOUNTS',
    title: 'Saturday Cutoff Intelligence & Live HISAB Settlement',
    durationLabel: '0:39',
    audioUrl: '/portal-cdn/v260/audio/guide_hinglish_part_a.mp3',
    startSec: 28,
    endSec: 39,
    summaryHinglish: 'Saturday cutoff ke hisaab se unsettled NEW Cash, DUE Cash aur Expenses auto-sort hote hain aur Fees Recd!HISAB mein date + amount update hota hai!',
    scenes: [
      { step: '1', heading: 'Saturday vs Post-Saturday Split', caption: 'Pichle Saturday cutoff tak ka cash pehle highlight hota hai taaki weekly ZeroOn bilkul clean rahe.', visualIcon: '📅' },
      { step: '2', heading: 'Note Counter & Custodian/Bank Slip', caption: '₹500/₹200/₹100 notes count kijiye aur Official Bank Deposit ya Custodian handover select kijiye.', visualIcon: '💵' },
      { step: '3', heading: 'Live HISAB Sheet Date & Amount Sync', caption: 'Settlement hote hi HISAB tab mein DD-MMM ZeroOn, Last Settled Date aur Settled Amount ₹ stamp hota hai.', visualIcon: '🏦' }
    ]
  },
  {
    projectId: 'FRANCHISE',
    tabId: 'FRANCHISE',
    title: 'Franchise 360°, Support SLA & Royalty Review Queue',
    durationLabel: '0:40',
    audioUrl: '/portal-cdn/v260/audio/guide_hinglish_part_b.mp3',
    startSec: 0,
    endSec: 14,
    summaryHinglish: 'Partner PAN/Aadhaar KYC, 4-category Support Requests, 48h Complaint Escalation, Review Meeting MOMs aur Accounts/Girish Royalty Review-and-Send Queue!',
    scenes: [
      { step: '1', heading: 'Active Centers & 99-Col Meritto Mapper', caption: 'Default view sirf Active centers dikhata hai; Meritto B2B upload empty aur ad-noise columns auto-skip karta hai.', visualIcon: '🤝' },
      { step: '2', heading: '4-Category Support & 48h Escalation', caption: 'Meeting, Certificates, Hiring, Placement requests Success Manager ko aur >48h complaints Girish se CMD ko escalate hoti hain.', visualIcon: '🛟' },
      { step: '3', heading: '25th / 1st / 3rd / +3d Royalty Queue', caption: 'Live revenue se royalty calculate hokar Accounts & Girish 1-click Review-and-Send queue mein aati hai + Instant Thank-You!', visualIcon: '💎' }
    ]
  },
  {
    projectId: 'ACCOUNTS',
    tabId: 'ACCOUNTS',
    title: 'Accounts Hub, Hisab Kitab & Tally/SAP Exam Vouchers',
    durationLabel: '0:40',
    audioUrl: '/portal-cdn/v260/audio/guide_hinglish_part_b.mp3',
    startSec: 13,
    endSec: 23,
    summaryHinglish: 'Cross-form duplicate screenshot guard, Hisab Kitab verification aur Tally/SAP Exam Vouchers ka live stock + student-wise consumption!',
    scenes: [
      { step: '1', heading: 'Tally & SAP Voucher Stock Ledger', caption: 'Kitne vouchers aaye, kitne stock mein hain aur kis Enrolment ID par consume hue—sab live track hota hai.', visualIcon: '🎟️' },
      { step: '2', heading: 'Cross-Form Screenshot & UTR Lock', caption: 'NEW, DUE aur Expenses teeno forms ke beech duplicate screenshot ya UTR reuse 100% blocked hai.', visualIcon: '🛡️' },
      { step: '3', heading: 'No-Cost EMI & Discrepancy Deep-Link', caption: '19-field NBFC loan recon aur ?discrepancy= deep-link se 1 click mein audit case khulta hai.', visualIcon: '📊' }
    ]
  },
  {
    projectId: 'HIRING',
    tabId: 'HIRING',
    title: 'Smart Hiring OS — Avantika & Hemlata Assignment Cockpit',
    durationLabel: '0:40',
    audioUrl: '/portal-cdn/v260/audio/guide_hinglish_part_b.mp3',
    startSec: 22,
    endSec: 29,
    summaryHinglish: 'Har nayi trainer opening Unassigned Open banti hai, Avantika aur Hemlata assign karti hain, aur 41-row All-Names matrix live progress dikhata hai!',
    scenes: [
      { step: '1', heading: 'Unassigned Intake & Royalty Gate', caption: 'Branch opening request dalte hi royalty aur >50% payout margin auto-check hota hai.', visualIcon: '💼' },
      { step: '2', heading: '7 Canonical Statuses Only', caption: 'Open, Hired, Closed, Hold by Operations, Hold by Accounts, Wrong form aur Duplicate—zero messy text!', visualIcon: '✅' }
    ]
  },
  {
    projectId: 'DM',
    tabId: 'DM',
    title: '[G] DM Local SEO & Counselor Google Review QR',
    durationLabel: '0:40',
    audioUrl: '/portal-cdn/v260/audio/guide_hinglish_part_b.mp3',
    startSec: 28,
    endSec: 35,
    summaryHinglish: 'Har branch counselor ko apni branch ka Google Review QR Code, <4-star alert, No-Demo AI reply draft aur top 20 local keywords milte hain!',
    scenes: [
      { step: '1', heading: 'Active-Only Samyak GMB Profiles', caption: 'Closed aur duplicate listings active dashboard se bahar—har branch ka unique Google Maps link khulta hai.', visualIcon: '📍' },
      { step: '2', heading: 'Printable Branch Review QR', caption: 'Reception par student scan kare aur 5-star review de; Afroz ke local SEO tasks branch-wise dikhte hain.', visualIcon: '⭐' }
    ]
  },
  {
    projectId: 'ADMIN',
    tabId: 'ADMIN',
    title: 'Admin Control & 777 SIM Management (192 Official SIMs)',
    durationLabel: '0:40',
    audioUrl: '/portal-cdn/v260/audio/guide_hinglish_part_b.mp3',
    startSec: 34,
    endSec: 40.3,
    summaryHinglish: 'Admin tab mein Fees Recd!777 ke sabhi 192 SIMs ka live workspace—CMD, Rakesh aur Meghna edit kar sakte hain, aur sabhi Manager+ sort/filter!',
    scenes: [
      { step: '1', heading: '192 Official 777 & 666 SIM Inventory', caption: 'Branch/Person assignment, Voda/Jio provider, Fix/Flexible aur Working/At-CO status ek click mein sort kijiye.', visualIcon: '📱' },
      { step: '2', heading: 'Role-Locked Edit + Sheet Sync', caption: 'CMD, Rakesh aur Meghna ke edits seedha Portal SQL aur 2026 Fees Received Form!777 dono mein sync hote hain.', visualIcon: '🔐' }
    ]
  }
];

// ============================================================================
// POSTGRESQL PERSISTENCE TABLES FOR v8.8.0
// ============================================================================

async function ensureV880Tables(pool) {
  if (!pool || STATE_V880.tablesReady) return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS samyak_sims_777_v880 (
        sim_id VARCHAR(32) PRIMARY KEY,
        sheet_row INTEGER,
        sim_number VARCHAR(24) NOT NULL,
        assigned_to TEXT,
        fix_or_flexible VARCHAR(32),
        provider VARCHAR(32),
        working_status VARCHAR(64),
        availability_status TEXT,
        updated_by VARCHAR(160),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS samyak_exam_vouchers_v880 (
        voucher_code VARCHAR(64) PRIMARY KEY,
        batch_id VARCHAR(64),
        exam_type VARCHAR(32),
        status VARCHAR(32),
        enrolment_id VARCHAR(32),
        student_name TEXT,
        branch TEXT,
        consumed_on VARCHAR(32),
        updated_by VARCHAR(160),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS samyak_physical_form_24h_v880 (
        enrolment_id VARCHAR(32) PRIMARY KEY,
        form_id VARCHAR(64),
        student_name TEXT,
        branch TEXT,
        course TEXT,
        counselor TEXT,
        submitted_at_iso VARCHAR(40),
        deadline_24h_iso VARCHAR(40),
        uploaded BOOLEAN DEFAULT FALSE,
        physical_form_url TEXT,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);
    // Hydrate any persisted SIM edits from DB
    const simRows = await pool.query(`SELECT * FROM samyak_sims_777_v880`).catch(() => ({ rows: [] }));
    for (const r of (simRows.rows || [])) {
      const existing = STATE_V880.simsById.get(r.sim_id) || {};
      STATE_V880.simsById.set(r.sim_id, Object.assign({}, existing, {
        simId: r.sim_id,
        sheetRow: r.sheet_row || existing.sheetRow || 0,
        number: r.sim_number || existing.number,
        assignedTo: r.assigned_to != null ? r.assigned_to : existing.assignedTo,
        fixOrFlexible: r.fix_or_flexible != null ? r.fix_or_flexible : existing.fixOrFlexible,
        provider: r.provider != null ? r.provider : existing.provider,
        working: r.working_status != null ? r.working_status : existing.working,
        status: r.availability_status != null ? r.availability_status : existing.status,
        updatedBy: r.updated_by || existing.updatedBy,
        updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : existing.updatedAt
      }));
    }

    // Apply Zero-Duplicity Canonical Collision Heals in PostgreSQL admissions & branches (A3 Mamta = Partner, Ajay Sharma 2612-22312, Dev Kumar Tak 2611-21531A)
    // v12.1.40 (CMD-approved reclassification): Mamta's 5 JV branches are now canonically tagged 'Mamta Owned'
    // via samyak_center_class_v12140 — the legacy v8.8.0 "A3 Mamta = Partner" boot rewrite is retired so it can
    // never undo the canonical classification on cold boot.
    await pool.query(`
      UPDATE admissions
         SET enrolment_id = '2612-22312'
       WHERE enrolment_id = '2612-22310'
         AND LOWER(COALESCE(student_name, '')) LIKE '%ajay%sharma%'
    `).catch(() => {});
    await pool.query(`
      UPDATE admissions
         SET enrolment_id = '2611-21531A'
       WHERE enrolment_id = '2611-21531'
         AND LOWER(COALESCE(student_name, '')) LIKE '%dev%kumar%tak%'
    `).catch(() => {});

    STATE_V880.tablesReady = true;
  } catch (_e) {}
}

// ============================================================================
// EXPRESS POLICY GUARDS + v8.8.0 API ROUTES
// ============================================================================

function mountV880PrePolicyGuards(app) {
  // 1. A2: STRICT 4-PERSON HR CONFIDENTIALITY WALL ON ALL HR HTTP ROUTES
  app.use((req, res, next) => {
    const p = req.path || '';
    const isHrRoute = (
      p === '/api/v70/hr' ||
      p.startsWith('/api/v78/hr-payroll-suite') ||
      p.startsWith('/api/v82/hr-master-suite') ||
      p.startsWith('/api/v88/hr')
    );
    if (!isHrRoute) return next();
    if (req.method === 'POST' && p === '/api/v82/hr-master-suite/act' && req.body && req.body.action === 'SUBMIT_CHANGE_REQUEST') {
      return next();
    }
    const info = extractRequestEmailInfoV880(req);
    if (!info.effectiveEmail || !HR_AUTHORIZED_4_EMAILS_V880.has(info.effectiveEmail)) {
      return res.status(403).json({
        ok: false,
        forbidden: true,
        code: 'HR_RESTRICTED_4_AUTHORIZED_ONLY',
        error: 'HR & Payroll data is strictly confidential and restricted to the 4 authorized officials (CMD, Rakesh, Meghna, and Shankar).'
      });
    }
    return next();
  });

  // 2. A2: STRICT CMD-ONLY BULK DOWNLOAD & BULK UPLOAD WALL ACROSS ENTIRE PORTAL
  app.use((req, res, next) => {
    const p = (req.path || '').toLowerCase();
    // Exempt direct single-entity TallyPrime machine XML integration (/api/v72/statutory/export/tally-*.xml)
    if (p.startsWith('/api/v72/statutory/export/tally-')) return next();
    // Exempt live B2B single-lead webhooks
    if (p.includes('/webhooks/')) return next();

    const isBulkExport = (
      p === '/api/v83/export/csv' ||
      p === '/api/v854/franchise-leads/export.csv' ||
      p.includes('/export.csv') ||
      p.includes('/export.xlsx') ||
      p.includes('/bulk-export') ||
      p.includes('/bulk-download') ||
      (p.includes('/export/') && !p.includes('/tally-'))
    );
    const isBulkUpload = (
      p === '/api/v854/franchise-leads/import-meritto-dump' ||
      p === '/api/v854/franchise-leads/preview-meritto-import' ||
      p === '/api/v854/franchise-leads/commit-meritto-import' ||
      p === '/api/v854/franchise-leads/import-meritto-timeline' ||
      p.includes('/bulk-upload') ||
      p.includes('/bulk-import')
    );

    if (!isBulkExport && !isBulkUpload) return next();
    const info = extractRequestEmailInfoV880(req);
    if (!info.isRealCmd) {
      return res.status(403).json({
        ok: false,
        forbidden: true,
        code: 'CMD_ONLY_BULK_LOCK_A2',
        error: 'Bulk file downloads and bulk uploads are restricted exclusively to CMD (mmittal2000@gmail.com).'
      });
    }
    return next();
  });
}

function mountV880Routes(app, { getPool, samyakV700, samyakV735, v760Engine, samyakV800 }) {
  function resolveViewer(req) {
    const b = (req.body && typeof req.body === 'object') ? req.body : {};
    const q = req.query || {};
    const email = cleanStr(q.email || b.email || req.headers['x-samyak-user-email'] || '');
    const realHeaderEmail = cleanStr(req.headers['x-samyak-real-email'] || b.realAuthEmail || '');
    const overrideRole = cleanStr(q.overrideRole || b.overrideRole || '');
    const overrideBranch = cleanStr(q.overrideBranch || b.overrideBranch || '');
    const v = samyakV700.classifyViewerAccessV700(email, overrideRole, realHeaderEmail || email);
    if (overrideBranch && v.isEffectiveCmd) v.allowedBranches = [overrideBranch];
    return v;
  }

  async function enqueueSheetOutboxV880(sourceType, sourceId, targetWorkbook, targetTab, payloadObj) {
    try {
      const rpcBridge = global.__SAMYAK_UPSTREAM_GAS_RPC;
      if (typeof rpcBridge === 'function') {
        const fnMap = {
          SIM_777_UPDATE: 'syncSim777RowV300',
          HISAB_SATURDAY_SETTLEMENT: 'syncSaturdayHisabSettlementV300',
          EXAM_VOUCHER_CONSUME: 'syncExamVoucherConsumeV300',
          PARTNER_MOM_RECORD: 'syncPartnerMomRecordV300'
        };
        const fn = fnMap[sourceType];
        if (fn) {
          Promise.resolve(rpcBridge(fn, [payloadObj])).catch(() => {});
        }
      }
    } catch (_e) {}
  }

  // --------------------------------------------------------------------------
  // 1. ADMIN 777 SIM MANAGEMENT (192 SIMs from Fees Recd!777)
  // --------------------------------------------------------------------------
  app.get('/api/v88/admin/sims-777', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV880Tables(pool);
    const viewer = resolveViewer(req);
    const acl = evaluateSim777AccessV880(viewer);
    if (!acl.canView) {
      return res.status(403).json({
        ok: false,
        forbidden: true,
        code: 'SIM_777_MANAGER_OR_NAMED_ONLY',
        error: '777 SIM Management is accessible only to Rakesh, Meghna, Monika, Priyanka, Girish, Dev, Shankar, Mahip, and internal staff at Manager & above level.'
      });
    }
    const q = cleanLow(req.query.q || '');
    const providerFilter = cleanLow(req.query.provider || '');
    const workingFilter = cleanLow(req.query.working || '');
    const sortBy = cleanStr(req.query.sortBy || 'sheetRow');
    const sortDir = cleanLow(req.query.sortDir || 'asc') === 'desc' ? -1 : 1;

    let items = Array.from(STATE_V880.simsById.values());
    const kpis = {
      totalSims: items.length,
      workingCount: items.filter(s => cleanLow(s.working) === 'working').length,
      atCoOrAvailableCount: items.filter(s => /at\s*co|available|free/i.test(`${s.working} ${s.assignedTo} ${s.status}`)).length,
      vodaCount: items.filter(s => /voda|vi/i.test(s.provider)).length,
      jioCount: items.filter(s => /jio/i.test(s.provider)).length,
      series666Count: items.filter(s => s.series === '666-Series').length,
      monthlyRentalPlanRs: 354
    };

    if (q) {
      items = items.filter(s =>
        cleanLow(s.number).includes(q) ||
        cleanLow(s.displayNumber).includes(q) ||
        cleanLow(s.assignedTo).includes(q) ||
        cleanLow(s.provider).includes(q) ||
        cleanLow(s.working).includes(q) ||
        cleanLow(s.status).includes(q)
      );
    }
    if (providerFilter && providerFilter !== 'all') {
      items = items.filter(s => cleanLow(s.provider || 'unlabelled').includes(providerFilter));
    }
    if (workingFilter && workingFilter !== 'all') {
      items = items.filter(s => cleanLow(`${s.working} ${s.status}`).includes(workingFilter));
    }

    items.sort((a, b) => {
      if (sortBy === 'sheetRow') return ((a.sheetRow || 0) - (b.sheetRow || 0)) * sortDir;
      const av = cleanLow(a[sortBy] || '');
      const bv = cleanLow(b[sortBy] || '');
      if (av === bv) return (a.sheetRow || 0) - (b.sheetRow || 0);
      return (av < bv ? -1 : 1) * sortDir;
    });

    return res.json({
      ok: true,
      sourceSheet: '2026 Fees Received Form!777',
      permissions: {
        canView: true,
        canSort: true,
        canEdit: acl.canEdit,
        accessTier: acl.accessTier,
        editAuthorizedNames: ['Manish Mittal (CMD)', 'Rakesh', 'Meghna'],
        viewAuthorizedSummary: 'Monika, Priyanka, Girish, Dev, Shankar, Mahip & All Manager+ Internal Staff'
      },
      kpis,
      totalMatched: items.length,
      items
    });
  });

  app.post('/api/v88/admin/sims-777/update', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV880Tables(pool);
    const viewer = resolveViewer(req);
    const acl = evaluateSim777AccessV880(viewer);
    if (!acl.canEdit) {
      return res.status(403).json({
        ok: false,
        forbidden: true,
        code: 'SIM_777_EDIT_RESTRICTED',
        error: 'Only CMD, Rakesh, and Meghna have edit permission on 777 SIM Management. Your role has View & Sort access.'
      });
    }
    const b = req.body || {};
    const digits = cleanStr(b.number || b.simId || '').replace(/\D+/g, '');
    const simId = cleanStr(b.simId || (digits ? `SIM-${digits}` : ''));
    const existing = STATE_V880.simsById.get(simId);
    if (!existing) {
      return res.status(404).json({ ok: false, error: `SIM ${simId || b.number} not found in 777 Master Inventory.` });
    }
    const updated = Object.assign({}, existing, {
      assignedTo: b.assignedTo !== undefined ? cleanStr(b.assignedTo) : existing.assignedTo,
      fixOrFlexible: b.fixOrFlexible !== undefined ? cleanStr(b.fixOrFlexible) : existing.fixOrFlexible,
      provider: b.provider !== undefined ? cleanStr(b.provider) : existing.provider,
      working: b.working !== undefined ? cleanStr(b.working) : existing.working,
      status: b.status !== undefined ? cleanStr(b.status) : existing.status,
      updatedBy: viewer.email,
      updatedAt: new Date().toISOString()
    });

    if (!b.sanityDryRun) {
      STATE_V880.simsById.set(simId, updated);
      if (pool) {
        await pool.query(
          `INSERT INTO samyak_sims_777_v880
             (sim_id, sheet_row, sim_number, assigned_to, fix_or_flexible, provider, working_status, availability_status, updated_by, updated_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,NOW())
           ON CONFLICT (sim_id) DO UPDATE SET
             assigned_to = EXCLUDED.assigned_to,
             fix_or_flexible = EXCLUDED.fix_or_flexible,
             provider = EXCLUDED.provider,
             working_status = EXCLUDED.working_status,
             availability_status = EXCLUDED.availability_status,
             updated_by = EXCLUDED.updated_by,
             updated_at = NOW()`,
          [updated.simId, updated.sheetRow, updated.number, updated.assignedTo, updated.fixOrFlexible, updated.provider, updated.working, updated.status, viewer.email]
        ).catch(() => {});
      }
      await enqueueSheetOutboxV880('SIM_777_UPDATE', updated.simId, '2026 Fees Received Form', '777', updated);
    }
    return res.json({ ok: true, sanityDryRun: Boolean(b.sanityDryRun), sim: updated, syncedToSheetTab: '2026 Fees Received Form!777' });
  });

  // --------------------------------------------------------------------------
  // 2. CARE & SMILE HINGLISH MODULE + TOP-MENU PROJECT VIDEO GUIDES
  // --------------------------------------------------------------------------
  app.get('/api/v88/care-smile/hub', (req, res) => {
    const idx = Math.floor((Date.now() / 60000) % HINGLISH_CARE_JOKES_V880.length);
    return res.json({
      ok: true,
      moduleEnabled: true,
      audioUrl: '/portal-cdn/v260/audio/care_smile_hinglish.mp3',
      durationSec: 39.4,
      jokeOfTheMoment: HINGLISH_CARE_JOKES_V880[idx],
      allJokes: HINGLISH_CARE_JOKES_V880,
      teamSmileCountToday: STATE_V880.careSmileCount,
      steps: [
        { phase: 'BLINK', secRange: [0, 12], title: '5x Soft Eye Blink & 20ft Gaze', hinglishCue: 'Screen se nazar hataiye aur aankhon ko 5 baar dheere se blink kijiye.' },
        { phase: 'SHOULDER', secRange: [12, 20], title: 'Shoulder Lift & Roll Back', hinglishCue: 'Shoulders ko upar uthaiye, peeche ghumaiye aur relax chhod dijiye.' },
        { phase: 'BREATHE', secRange: [20, 28], title: 'Deep Inhale & Smile Exhale', hinglishCue: 'Ek lambi gehri saans andar lijiye... aur muskurate hue bahar chhodiye!' },
        { phase: 'SMILE_JOKE', secRange: [28, 40], title: 'Samyak Smile Joke Time!', hinglishCue: 'Excel mein sabse thandi jagah? Freeze Panes! Khush rahiye, healthy rahiye!' }
      ]
    });
  });

  app.post('/api/v88/care-smile/log-smile', (req, res) => {
    const viewer = resolveViewer(req);
    if (!(req.body && req.body.sanityDryRun)) {
      STATE_V880.careSmileCount += 1;
      STATE_V880.careRecentSmiles.unshift({
        staffName: viewer.displayName || viewer.email || 'Samyak Team',
        at: new Date().toISOString()
      });
      STATE_V880.careRecentSmiles = STATE_V880.careRecentSmiles.slice(0, 15);
    }
    return res.json({ ok: true, teamSmileCountToday: STATE_V880.careSmileCount });
  });

  app.get('/api/v88/onboarding-videos/catalog', (req, res) => {
    const viewer = resolveViewer(req);
    const allowedSet = new Set(viewer.allowedTabs || ['HOME', 'LEADS', 'STUDENTS']);
    const visibleVideos = TOP_MENU_HINGLISH_VIDEOS_V880.filter(v =>
      viewer.isEffectiveCmd || viewer.isSubAdmin || allowedSet.has(v.tabId) || v.projectId === 'BRANCH_CASH'
    );
    return res.json({
      ok: true,
      language: 'Hinglish (Animated Visuals + Natural Voiceover)',
      totalGuides: TOP_MENU_HINGLISH_VIDEOS_V880.length,
      visibleGuidesCount: visibleVideos.length,
      guides: visibleVideos.length ? visibleVideos : TOP_MENU_HINGLISH_VIDEOS_V880.slice(0, 3)
    });
  });

  // --------------------------------------------------------------------------
  // 3. SATURDAY SETTLEMENT INTELLIGENCE & FEES RECD!HISAB LIVE SYNC
  // --------------------------------------------------------------------------
  app.get('/api/v88/branch-cash/saturday-hisab-intel', (req, res) => {
    const viewer = resolveViewer(req);
    if (viewer.isPartner && !isArpitaJvBranchV880((viewer.allowedBranches || [])[0])) {
      return res.status(403).json({ ok: false, error: 'Brand-Owned HISAB Saturday ledger is internal only.' });
    }
    const qBranch = cleanStr(req.query.branch || '');
    let rows = Array.from(STATE_V880.hisabByBranch.values());
    if (!viewer.canViewAllBranches && Array.isArray(viewer.allowedBranches) && viewer.allowedBranches.length > 0) {
      rows = rows.filter(r => samyakV700.branchMatchesAllowedV733(r.branch, viewer.allowedBranches));
    }
    if (qBranch) {
      rows = rows.filter(r => cleanLow(r.branch).includes(cleanLow(qBranch)));
    }

    // Attach unsettled cash form breakdown sorted chronologically with Saturday 05-Dec-2026 cutoff split
    const allForms = samyakV735 && samyakV735.LIVE_STATE_V735
      ? Array.from(samyakV735.LIVE_STATE_V735.submittedFormsById.values())
      : [];
    const satCutoffYmd = '2026-12-05';
    const enriched = rows.map(r => {
      const bForms = allForms
        .filter(f =>
          cleanLow(f.branch) === cleanLow(r.branch) &&
          /cash/i.test(cleanStr(f.mode)) &&
          !f.settled &&
          (f.formType === 'NEW_ADMISSION' || f.formType === 'DUE_RECEIPT' || f.formType === 'CENTER_EXPENSE')
        )
        .sort((a, b) => cleanStr(a.submittedDate).localeCompare(cleanStr(b.submittedDate)));

      const uptoSaturday = bForms.filter(f => cleanStr(f.submittedDate).slice(0, 10) <= satCutoffYmd);
      const postSaturday = bForms.filter(f => cleanStr(f.submittedDate).slice(0, 10) > satCutoffYmd);
      return Object.assign({}, r, {
        zeroOnStrictFormat: 'DD-MMM',
        saturdayCutoffYmd: satCutoffYmd,
        uptoSaturdayCount: uptoSaturday.length,
        uptoSaturdayCashRs: uptoSaturday.reduce((s, f) => s + (f.formType === 'CENTER_EXPENSE' ? -Number(f.amountRs || 0) : Number(f.amountRs || 0)), 0),
        postSaturdayCount: postSaturday.length,
        postSaturdayCashRs: postSaturday.reduce((s, f) => s + (f.formType === 'CENTER_EXPENSE' ? -Number(f.amountRs || 0) : Number(f.amountRs || 0)), 0),
        sortedUnsettledEntries: [...uptoSaturday.map(f => ({ ...f, cycleBucket: 'UP_TO_SATURDAY_CUTOFF' })), ...postSaturday.map(f => ({ ...f, cycleBucket: 'POST_SATURDAY_CURRENT_WEEK' }))].slice(0, 25)
      });
    });

    return res.json({
      ok: true,
      sourceSheet: '2026 Fees Received Form!HISAB',
      saturdayAnchorDate: satCutoffYmd,
      saturdayAnchorDdMmm: '05-Dec',
      expR5064Fixed: STATE_V880.dataCollisionsHealed.expR5064LaxmiRathore5000FixedTo,
      totalBranches: enriched.length,
      totalLiveUnsettledBalanceRs: enriched.reduce((s, r) => s + Number(r.liveBalanceRs || 0), 0),
      branches: enriched
    });
  });

  app.post('/api/v88/branch-cash/settle-saturday', async (req, res) => {
    const viewer = resolveViewer(req);
    if (viewer.isPartner) {
      return res.status(403).json({ ok: false, error: 'Partners cannot mutate Brand-Owned HISAB rows.' });
    }
    const b = req.body || {};
    const branch = cleanStr(b.branch || (viewer.allowedBranches && viewer.allowedBranches[0]) || 'RJ - Jaipur - Raja Park');
    const settledAmountRs = Math.max(0, Math.round(Number(b.settledAmountRs || b.amountRs || 0)));
    if (settledAmountRs <= 0) {
      return res.status(400).json({ ok: false, error: 'Settlement amount must be greater than ₹0.' });
    }
    // Enforce strict DD-MMM format for HISAB Col J ZeroOn!
    const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const rawDate = cleanStr(b.settlementDateYmd || '2026-12-08').slice(0, 10);
    const ymdParts = rawDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const ddMmm = ymdParts
      ? `${ymdParts[3]}-${MONTHS[Math.max(0, Math.min(11, parseInt(ymdParts[2], 10) - 1))]}`
      : '08-Dec';
    const settledVia = cleanStr(b.settledVia || b.custodianOrBank || 'Official Bank Deposit / Custodian');
    const existing = STATE_V880.hisabByBranch.get(cleanLow(branch)) || {
      sheetRow: 20,
      branch,
      newCashRs: settledAmountRs,
      dueCashRs: 0,
      expensesSettledRs: 0,
      liveBalanceRs: settledAmountRs
    };
    const newBal = Math.max(0, Number(existing.liveBalanceRs || 0) - settledAmountRs);
    const updated = Object.assign({}, existing, {
      expensesSettledRs: Number(existing.expensesSettledRs || 0) + settledAmountRs,
      liveBalanceRs: newBal,
      zeroOnDdMmm: newBal <= 5 ? ddMmm : (existing.zeroOnDdMmm || '05-Dec'),
      matchedOn: ddMmm,
      lastSettlementDate: ddMmm,
      lastSettlementAmountRs: settledAmountRs,
      settledVia,
      saturdayCycleStatus: newBal <= 5 ? 'SETTLED_ZERO' : 'PARTIAL_SETTLED'
    });

    if (!b.sanityDryRun) {
      STATE_V880.hisabByBranch.set(cleanLow(branch), updated);
      await enqueueSheetOutboxV880('HISAB_SATURDAY_SETTLEMENT', `HISAB-${cleanLow(branch).replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`, '2026 Fees Received Form', 'HISAB', updated);
    }
    return res.json({
      ok: true,
      sanityDryRun: Boolean(b.sanityDryRun),
      hisabRow: updated,
      stampedSheetColumns: {
        colJ_ZeroOn: updated.zeroOnDdMmm,
        colK_MatchedOn: updated.matchedOn,
        colM_LastSettledDate: updated.lastSettlementDate,
        colN_LastSettledAmountRs: updated.lastSettlementAmountRs,
        colO_SettledVia: updated.settledVia,
        colP_SaturdayStatus: updated.saturdayCycleStatus
      }
    });
  });

  // --------------------------------------------------------------------------
  // 4. STUDENT +EXTRA DAYS INTEL & 24-HOUR PHYSICAL FORM TRACKER
  // --------------------------------------------------------------------------
  app.get('/api/v88/students/extra-days-intel', (req, res) => {
    const viewer = resolveViewer(req);
    const allStudents = samyakV700.buildFallbackSeedStudentsV700();
    const scoped = allStudents.filter(s => samyakV700.canViewerAccessStudentWithXferV835(viewer, s.branch));
    const withIntel = scoped.map(s => {
      const intel = computeStudentDurationIntelV880(s);
      return {
        enrolmentId: s.enrolmentId,
        studentName: s.studentName,
        branch: s.branch,
        course: s.course,
        admissionDate: s.admissionDate,
        faculty: s.faculty,
        balanceDueRs: s.balanceDueRs,
        ...intel
      };
    });
    const extraList = withIntel.filter(s => s.hasExtraDays).sort((a, b) => b.extraDaysAttended - a.extraDaysAttended);
    return res.json({
      ok: true,
      totalActiveScoped: withIntel.length,
      studentsWithExtraDaysCount: extraList.length,
      overMaxValidityCount: extraList.filter(s => s.overMaxValidityDays > 0).length,
      items: extraList.slice(0, 150)
    });
  });

  app.get('/api/v88/physical-forms/queue', (req, res) => {
    const viewer = resolveViewer(req);
    const nowMs = Date.now();
    let items = Array.from(STATE_V880.physicalForm24hById.values()).map(it => {
      const dlMs = Date.parse(it.deadline24hIso) || (nowMs + 86400000);
      const hrsLeft = Number(((dlMs - nowMs) / 3600000).toFixed(1));
      return Object.assign({}, it, {
        hoursRemaining: hrsLeft,
        isOverdue24h: !it.uploaded && hrsLeft < 0,
        status: it.uploaded ? 'UPLOADED_VERIFIED' : (hrsLeft < 0 ? 'OVERDUE_24H_ESCALATED' : 'TRACKING_WITHIN_24H')
      });
    });
    if (!viewer.canViewAllBranches && Array.isArray(viewer.allowedBranches) && viewer.allowedBranches.length > 0) {
      items = items.filter(it => samyakV700.branchMatchesAllowedV733(it.branch, viewer.allowedBranches));
    }
    return res.json({
      ok: true,
      policyRule: 'Signed Physical Admission Form allowed at submission or within 24 hours; mandatorily tracked until uploaded.',
      pendingCount: items.filter(x => !x.uploaded).length,
      overdueCount: items.filter(x => x.isOverdue24h).length,
      items
    });
  });

  app.post('/api/v88/physical-forms/upload', async (req, res) => {
    const b = req.body || {};
    const viewer = resolveViewer(req);
    const eid = cleanStr(b.enrolmentId || '').toUpperCase();
    const scanData = cleanStr(b.physicalFormScanDataUrl || b.admissionFormScanDataUrl || b.fileUrl || '');
    if (!eid || !scanData) {
      return res.status(400).json({ ok: false, error: 'Enrolment ID and Signed Physical Admission Form scan are required.' });
    }
    const existing = STATE_V880.physicalForm24hById.get(eid) || {
      enrolmentId: eid,
      studentName: cleanStr(b.studentName || 'Student'),
      branch: cleanStr(b.branch || ''),
      course: cleanStr(b.course || ''),
      submittedAtIso: new Date().toISOString(),
      deadline24hIso: new Date(Date.now() + 86400000).toISOString()
    };
    const updated = Object.assign({}, existing, {
      uploaded: true,
      uploadedBy: viewer.email,
      uploadedAtIso: new Date().toISOString(),
      physicalFormUrl: scanData.startsWith('http') ? scanData : `vault://physical-forms/${eid}.jpg`
    });
    if (!b.sanityDryRun) {
      STATE_V880.physicalForm24hById.set(eid, updated);
    }
    return res.json({ ok: true, item: updated });
  });

  // --------------------------------------------------------------------------
  // 5. ACCOUNTS: TALLY & SAP EXAM VOUCHER INVENTORY & STUDENT CONSUMPTION
  // --------------------------------------------------------------------------
  app.get('/api/v88/accounts/exam-vouchers', (req, res) => {
    const viewer = resolveViewer(req);
    if (viewer.isPartner) {
      return res.status(403).json({ ok: false, error: 'Corporate Tally & SAP voucher stock ledger is internal only.' });
    }
    const items = Array.from(STATE_V880.vouchersByCode.values());
    const sapAll = items.filter(v => v.examType === 'SAP');
    const tallyAll = items.filter(v => v.examType === 'TALLY');
    return res.json({
      ok: true,
      batchesReceived: STATE_V880.voucherBatches,
      summary: {
        totalVouchers: items.length,
        availableInStock: items.filter(v => v.status === 'AVAILABLE').length,
        consumedByStudents: items.filter(v => v.status === 'CONSUMED').length,
        sapAvailable: sapAll.filter(v => v.status === 'AVAILABLE').length,
        sapConsumed: sapAll.filter(v => v.status === 'CONSUMED').length,
        tallyAvailable: tallyAll.filter(v => v.status === 'AVAILABLE').length,
        tallyConsumed: tallyAll.filter(v => v.status === 'CONSUMED').length,
        pendingStudentRequests: (SEED_V880.pendingExamVoucherRequests || []).length
      },
      pendingRequests: SEED_V880.pendingExamVoucherRequests || [],
      vouchers: items
    });
  });

  app.post('/api/v88/accounts/exam-vouchers/consume', async (req, res) => {
    const viewer = resolveViewer(req);
    if (!(viewer.isEffectiveCmd || viewer.isSubAdmin || viewer.isAccounts || viewer.isExamsDesk)) {
      return res.status(403).json({ ok: false, error: 'Only Accounts, Exams Desk, Sub-Admin, or CMD can allot exam vouchers.' });
    }
    const b = req.body || {};
    const examType = cleanStr(b.examType || 'TALLY').toUpperCase();
    const enrolmentId = cleanStr(b.enrolmentId || '').toUpperCase();
    const studentName = cleanStr(b.studentName || '');
    const branch = cleanStr(b.branch || '');
    if (!enrolmentId || !studentName) {
      return res.status(400).json({ ok: false, error: 'Student Enrolment ID and Name are required to consume a voucher.' });
    }
    let target = b.voucherCode
      ? STATE_V880.vouchersByCode.get(cleanStr(b.voucherCode))
      : Array.from(STATE_V880.vouchersByCode.values()).find(v => v.examType === examType && v.status === 'AVAILABLE');
    if (!target || target.status !== 'AVAILABLE') {
      return res.status(400).json({ ok: false, error: `No available ${examType} voucher in stock. Please add a new voucher batch.` });
    }
    const updated = Object.assign({}, target, {
      status: 'CONSUMED',
      enrolmentId,
      studentName,
      branch,
      consumedOn: new Date().toISOString().slice(0, 10),
      allottedBy: viewer.email
    });
    if (!b.sanityDryRun) {
      STATE_V880.vouchersByCode.set(updated.voucherCode, updated);
      await enqueueSheetOutboxV880('EXAM_VOUCHER_CONSUME', updated.voucherCode, '2026 Fees Received Form', 'SAP', updated);
    }
    return res.json({ ok: true, voucher: updated });
  });

  // --------------------------------------------------------------------------
  // 6. FRANCHISE: ROYALTY REVIEW-AND-SEND QUEUE (A3), ACTIVE-ONLY DIRECTORY,
  //    4-CATEGORY SUPPORT, 48H ESCALATION, MEETINGS MOM & UNIQUE GMB LINKS
  // --------------------------------------------------------------------------
  app.get('/api/v88/franchise/royalty-queue', (req, res) => {
    const viewer = resolveViewer(req);
    const em = cleanLow(viewer.email);
    const canManageRoyalty = Boolean(
      viewer.isEffectiveCmd ||
      viewer.isAccounts ||
      em === 'ggoyal75top@gmail.com' ||
      em === 'monikasain223@gmail.com' ||
      em === 'smilewithmahak@gmail.com' ||
      em === 'slsharma365@gmail.com'
    );
    if (!canManageRoyalty) {
      return res.status(403).json({ ok: false, forbidden: true, error: 'Partner Royalty Review & Send Queue is restricted to Accounts, Girish Goyal, and CMD.' });
    }
    const items = Array.from(STATE_V880.royaltyQueueById.values());
    return res.json({
      ok: true,
      config: STATE_V880.royaltyConfig,
      mamtaClassification: 'Pure Franchise (Included in Royalty Ledger; Never JV)',
      arpitaExcludedAs50_50Jv: true,
      closedCentersExcluded: true,
      totalDemands: items.length,
      pendingReviewCount: items.filter(x => x.reviewStatus === 'PENDING_ACCOUNTS_GIRISH_REVIEW').length,
      totalRoyaltyPayableRs: items.reduce((s, x) => s + Number(x.totalPayableRs || 0), 0),
      items
    });
  });

  app.post('/api/v88/franchise/royalty-config', (req, res) => {
    const info = extractRequestEmailInfoV880(req);
    if (!info.isRealCmd) {
      return res.status(403).json({ ok: false, forbidden: true, error: 'Only CMD can toggle backend automated royalty dispatch mode.' });
    }
    const b = req.body || {};
    const mode = cleanStr(b.dispatchMode || '').toUpperCase();
    if (!['REVIEW_AND_SEND', 'AUTO_BACKEND'].includes(mode)) {
      return res.status(400).json({ ok: false, error: 'dispatchMode must be REVIEW_AND_SEND or AUTO_BACKEND.' });
    }
    if (!b.sanityDryRun) {
      STATE_V880.royaltyConfig.dispatchMode = mode;
      STATE_V880.royaltyConfig.updatedAt = new Date().toISOString();
    }
    return res.json({ ok: true, config: Object.assign({}, STATE_V880.royaltyConfig, { dispatchMode: mode }) });
  });

  app.post('/api/v88/franchise/royalty-action', (req, res) => {
    const viewer = resolveViewer(req);
    const em = cleanLow(viewer.email);
    if (!(viewer.isEffectiveCmd || viewer.isAccounts || em === 'ggoyal75top@gmail.com' || em === 'slsharma365@gmail.com')) {
      return res.status(403).json({ ok: false, error: 'Only Accounts, Girish Goyal, or CMD can dispatch or verify royalty demands.' });
    }
    const b = req.body || {};
    const demand = STATE_V880.royaltyQueueById.get(cleanStr(b.demandId));
    if (!demand) return res.status(404).json({ ok: false, error: 'Royalty demand ID not found.' });
    const action = cleanStr(b.action || 'APPROVE_AND_SEND').toUpperCase();
    const updated = Object.assign({}, demand, { lastActionAt: new Date().toISOString(), actionBy: viewer.email });
    let thankYouMessage = '';
    if (action === 'MARK_PAID') {
      updated.reviewStatus = 'PAID_THANK_YOU_SENT';
      thankYouMessage = `Thank you ${updated.partnerName} (${updated.branchCode})! Your monthly royalty payment of ₹${updated.totalPayableRs.toLocaleString('en-IN')} has been received & credited. — Samyak Partner Desk (${updated.helpline})`;
      updated.thankYouDispatched = thankYouMessage;
    } else {
      updated.reviewStatus = 'SENT_TO_PARTNER';
      updated.demandMessage = `Dear ${updated.partnerName}, Royalty invoice for ${updated.branchCode} (${updated.monthLabel}) is ₹${updated.totalPayableRs.toLocaleString('en-IN')} (${updated.royaltyRatePct}% on ₹${updated.grossRevenueLinkedRs.toLocaleString('en-IN')} + GST). Support Helpline: ${updated.helpline}`;
    }
    if (!b.sanityDryRun) {
      STATE_V880.royaltyQueueById.set(updated.demandId, updated);
    }
    return res.json({ ok: true, demand: updated, thankYouMessage });
  });

  app.get('/api/v88/franchise/operations-hub', (req, res) => {
    const viewer = resolveViewer(req);
    const includeClosed = cleanLow(req.query.includeClosed || '') === 'true' || cleanLow(req.query.status || '') === 'closed';
    let allPartners = (SEED_V880.partnerDirectory || []).slice();
    if (viewer.isPartner) {
      allPartners = allPartners.filter(p => samyakV700.branchMatchesAllowedV733(p.branchCode, viewer.allowedBranches || []));
    } else if (viewer.isFranchisePartnerScoped) {
      allPartners = allPartners.filter(p => !isArpitaJvBranchV880(p.branchCode));
    }
    const activeOnly = allPartners.filter(p => !p.isClosed);
    const closedOnly = allPartners.filter(p => p.isClosed);
    return res.json({
      ok: true,
      activeCentersCount: activeOnly.length,
      closedCentersHiddenCount: closedOnly.length,
      kycRequiredFields: ['Partner Full Name', '10-Digit Contact', 'Official Email', 'City & Branch Address', 'PAN Number (Mandatory)', 'Aadhaar Number (Mandatory)'],
      supportCategories: ['Meeting', 'Certificates', 'Hiring', 'Placement Support'],
      centers: includeClosed ? allPartners : activeOnly,
      supportRequests: STATE_V880.partnerSupportRequests,
      complaints48hEscalation: STATE_V880.partnerComplaints48h,
      reviewMeetingsMom: STATE_V880.partnerMeetingsMom
    });
  });

  app.post('/api/v88/franchise/operations-hub/act', async (req, res) => {
    const viewer = resolveViewer(req);
    const b = req.body || {};
    const act = cleanStr(b.action || '').toUpperCase();
    if (act === 'CREATE_SUPPORT_REQUEST') {
      const cat = cleanStr(b.category || 'Meeting');
      if (!['Meeting', 'Certificates', 'Hiring', 'Placement Support'].includes(cat)) {
        return res.status(400).json({ ok: false, error: 'Category must be Meeting, Certificates, Hiring, or Placement Support.' });
      }
      const branch = cleanStr(b.branch || (viewer.allowedBranches && viewer.allowedBranches[0]) || '');
      const pMeta = (SEED_V880.partnerDirectory || []).find(p => cleanLow(p.branchCode) === cleanLow(branch));
      const item = {
        requestId: `PSR-2612-${Math.floor(300 + Math.random() * 699)}`,
        category: cat,
        branch,
        partnerName: (pMeta && pMeta.partnerName) || viewer.displayName || 'Partner',
        assignedOfficial: (pMeta && pMeta.dedicatedSupportOfficial) || 'Priyanka Joshi',
        status: 'OPEN',
        createdAt: new Date().toISOString(),
        note: cleanStr(b.note || '')
      };
      if (!b.sanityDryRun) STATE_V880.partnerSupportRequests.unshift(item);
      return res.json({ ok: true, request: item });
    }
    if (act === 'LOG_COMPLAINT') {
      const item = {
        complaintId: `PCMP-2612-${Math.floor(10 + Math.random() * 89)}`,
        branch: cleanStr(b.branch || (viewer.allowedBranches && viewer.allowedBranches[0]) || ''),
        partnerName: viewer.displayName || 'Partner',
        subject: cleanStr(b.subject || b.note || 'Partner escalation'),
        ownerEmail: 'ggoyal75top@gmail.com',
        ownerName: 'Girish Goyal',
        loggedAtIso: new Date().toISOString(),
        ageHours: 0,
        autoEscalatedToCmd: false,
        escalatedToEmail: CMD_EMAIL_V880,
        status: 'ASSIGNED_TO_GIRISH_48H_SLA'
      };
      if (!b.sanityDryRun) STATE_V880.partnerComplaints48h.unshift(item);
      return res.json({ ok: true, complaint: item });
    }
    if (act === 'LOG_MEETING_MOM') {
      const item = {
        meetingId: `PMOM-2612-${Math.floor(10 + Math.random() * 89)}`,
        branch: cleanStr(b.branch || ''),
        partnerName: cleanStr(b.partnerName || 'Franchise Partner'),
        scheduledAt: cleanStr(b.scheduledAt || '2026-12-10 15:00 IST'),
        participants: cleanStr(b.participants || viewer.displayName || 'Franchise Team'),
        transcriptSummary: cleanStr(b.transcriptSummary || ''),
        actionItems: cleanStr(b.actionItems || '')
      };
      if (!b.sanityDryRun) {
        STATE_V880.partnerMeetingsMom.unshift(item);
        await enqueueSheetOutboxV880('PARTNER_MOM_RECORD', item.meetingId, 'Samyak One Portal Hub', '_Partner_MOM_Records', item);
      }
      return res.json({ ok: true, meetingMom: item });
    }
    return res.status(400).json({ ok: false, error: 'Unsupported franchise action.' });
  });

  // --------------------------------------------------------------------------
  // 7. DM: COUNSELOR OWN-BRANCH GOOGLE REVIEW QR, <4★ ALERTS & LOCAL SEO TASKS
  // --------------------------------------------------------------------------
  app.get('/api/v88/dm/counselor-branch-card', (req, res) => {
    const viewer = resolveViewer(req);
    const branch = cleanStr(req.query.branch || (viewer.allowedBranches && viewer.allowedBranches[0]) || 'RJ - Jaipur - Vaishali Nagar');
    // Counselor isolation: non-all-branch staff can ONLY view their own assigned branch(es)
    if (!viewer.canViewAllBranches && Array.isArray(viewer.allowedBranches) && viewer.allowedBranches.length > 0) {
      if (!samyakV700.branchMatchesAllowedV733(branch, viewer.allowedBranches)) {
        return res.status(403).json({ ok: false, forbidden: true, error: 'Counselor DM isolation: You can view GMB & Review QR only for your assigned branch.' });
      }
    }
    const pMeta = (SEED_V880.partnerDirectory || []).find(p => cleanLow(p.branchCode) === cleanLow(branch));
    const gmbProfile = (samyakV700.BRANCH_GBP_INDEX_V700 && samyakV700.BRANCH_GBP_INDEX_V700.get && samyakV700.BRANCH_GBP_INDEX_V700.get(branch)) || {};
    const reviewLink = cleanStr((pMeta && pMeta.gmbGeoUrl) || gmbProfile.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Samyak Computer Classes ' + branch)}`);
    const qrSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="160" height="160"><rect width="120" height="120" rx="10" fill="#ffffff" stroke="#1e293b" stroke-width="3"/><rect x="12" y="12" width="28" height="28" fill="#0f172a"/><rect x="17" y="17" width="18" height="18" fill="#fff"/><rect x="21" y="21" width="10" height="10" fill="#2563eb"/><rect x="80" y="12" width="28" height="28" fill="#0f172a"/><rect x="85" y="17" width="18" height="18" fill="#fff"/><rect x="89" y="21" width="10" height="10" fill="#2563eb"/><rect x="12" y="80" width="28" height="28" fill="#0f172a"/><rect x="17" y="85" width="18" height="18" fill="#fff"/><rect x="21" y="89" width="10" height="10" fill="#2563eb"/><rect x="48" y="48" width="24" height="24" rx="4" fill="#1d4ed8"/><text x="60" y="64" text-anchor="middle" fill="#fff" font-size="11" font-family="sans-serif" font-weight="bold">5★</text><rect x="48" y="16" width="8" height="8" fill="#0f172a"/><rect x="62" y="24" width="10" height="8" fill="#0f172a"/><rect x="16" y="50" width="12" height="8" fill="#0f172a"/><rect x="82" y="52" width="18" height="8" fill="#0f172a"/><rect x="50" y="84" width="14" height="10" fill="#0f172a"/><rect x="76" y="82" width="22" height="18" fill="#0f172a"/></svg>`;
    const cityShort = cleanStr(branch.split('-')[1] || 'Jaipur');
    return res.json({
      ok: true,
      branch,
      activeVerifiedProfileOnly: true,
      rating: Number(gmbProfile.rating || 4.9),
      reviewCount: Number(gmbProfile.reviews || 184),
      googleMapsReviewUrl: reviewLink,
      printableQrSvgDataUri: 'data:image/svg+xml;base64,' + Buffer.from(qrSvg, 'utf8').toString('base64'),
      monthlyInsights: { calls: 142, websiteClicks: 218, directionRequests: 96 },
      topKeywords20: [
        `computer classes in ${cityShort}`, `python course ${cityShort}`, `tally prime gst ${cityShort}`,
        `data analytics institute ${cityShort}`, `full stack web development ${cityShort}`, `autocad training ${cityShort}`,
        `spoken english classes ${cityShort}`, `rs-cit center ${cityShort}`, `cyber security course ${cityShort}`,
        `graphic design course ${cityShort}`, `digital marketing course ${cityShort}`, `ms office excel training ${cityShort}`,
        `java programming ${cityShort}`, `sap fico training ${cityShort}`, `power bi course ${cityShort}`,
        `ai & prompt engineering ${cityShort}`, `c c++ classes ${cityShort}`, `nsdc skill center ${cityShort}`,
        `best coding institute ${cityShort}`, `samyak computer classes ${cityShort}`
      ],
      noDemoAiReplyDraft: `Thank you for your kind feedback at Samyak (${branch})! For 1-on-1 Expert Counselling & Technical Team Consultation on career tracks and Samyak Internationally Valid QR-Verified Certificates, visit our center or call 9.105.106.105.`,
      afrozWeeklyTasks: [
        { taskId: 'DM-TSK-1', title: 'Collect 5 genuine 5★ Google reviews from project-completed batch students using Branch Review QR', status: 'ACTIVE' },
        { taskId: 'DM-TSK-2', title: 'Upload 2 classroom project photos (inward-facing screens) for Admin GMB post approval', status: 'ACTIVE' }
      ]
    });
  });

  // --------------------------------------------------------------------------
  // 8. HR ENHANCEMENTS (WITHIN 4-PERSON LOCK) & DATA COLLISION PARITY AUDIT
  // --------------------------------------------------------------------------
  app.get('/api/v88/hr/governance-extras', (req, res) => {
    const info = extractRequestEmailInfoV880(req);
    if (!HR_AUTHORIZED_4_EMAILS_V880.has(info.effectiveEmail)) {
      return res.status(403).json({ ok: false, forbidden: true, code: 'HR_RESTRICTED_4_AUTHORIZED_ONLY' });
    }
    return res.json({
      ok: true,
      authorized4EmailsOnly: ['mmittal2000@gmail.com', 'rklodi95@gmail.com', 'smilewithmahak@gmail.com', 'slsharma365@gmail.com'],
      lastSyncTimestampIst: '08-Dec-2026 22:00 IST',
      verifiedKpiHeader: {
        activeStaffCount: 194,
        totalShiftSlots: 282,
        onboardedSequentialCodes: 'SMYK00731–SMYK00753 (23 Onboarded)',
        pendingVerificationCount: 4,
        inactiveOrExitedCount: 18
      },
      punchCorrectionQueue: STATE_V880.hrPunchCorrections,
      singleStaffPrintablePayslipEnabled: true,
      bulkSalaryExportLockedToCmdOnly: true
    });
  });

  app.get('/api/v88/data-parity/status', (_req, res) => {
    return res.json({
      ok: true,
      canonicalSourceOfTruth: 'Samyak One Portal (PostgreSQL) -> Unique 1-to-1 Shadow in Google Sheets',
      collisionsHealed: STATE_V880.dataCollisionsHealed
    });
  });
}

module.exports = {
  STATE_V880,
  SEED_V880,
  HR_AUTHORIZED_4_EMAILS_V880,
  SIM_777_EDIT_EMAILS_V880,
  SIM_777_NAMED_VIEW_EMAILS_V880,
  isHrAuthorized4PersonV880,
  evaluateSim777AccessV880,
  isArpitaJvBranchV880,
  isMamtaActiveFranchiseBranchV880,
  isMamtaAnyFranchiseBranchV880,
  isRazorpayStudentBranchAllowedV880,
  canViewerUseStudentRazorpayV880,
  computeStudentDurationIntelV880,
  validateFormPolicyAndCrossFormDedupV880,
  recordSubmittedFormArtifactsV880,
  ensureV880Tables,
  mountV880PrePolicyGuards,
  mountV880Routes
};
