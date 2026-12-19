const samyakV820Hr = require('./samyak_v820_centralized_hr_master_engine');
'use strict';

/**
 * ============================================================================
 * SAMYAK ONE PORTAL — UNIFIED MASTER v7.8.0 COMPLETE RESTORATION ENGINE
 * ============================================================================
 * Restores & Unifies 100% of:
 *  1. FRANCHISE & PARTNER OS (7 Sub-Modules + Partner Self-Portal Mode):
 *     - Partner 360° Directory (116 Agreements + 104 Master Rows + Benchmarks)
 *     - Two-Phase Onboarding-to-Student-Portal Intel (19 Deals · Phase 1 LOI
 *       17-col Intake · Phase 2 38-Point Pre-Inauguration Checklist · Drive
 *       ₹650 e-Stamp Radar · 1-Click Student Portal Go-Live) with CMD-confirmed
 *       Action ACL: ONLY CMD + Dev Rathore + Komal Rathore actionable;
 *       Girish Goyal view-only; hidden/403 for all others.
 *     - Date-Driven Auto-Royalty (11% Early-Pay strictly <=3rd of month; 15%
 *       from 4th onward on verified ex-GST / ex-exam-fee receipts) + 25th
 *       Projected Alert + 1st Final Statement + Razorpay Link + Confirmation.
 *     - Hold / 7.5% / Closed Governance: HO Hiring auto-paused on all Hold &
 *       7.5% centers (7.5% floor); ₹354/mo 777-SIM billing stopped on all
 *       34 Closed (+2 Inactive = 36) centers; Closed admissions blocked.
 *     - COO Partner Connect & MoM Vault: 12 Saved Partner MoMs & Transcripts,
 *       Support Meeting Scheduler, Dept-Routed Partner Tickets, Cross-Tab
 *       Fuzzy Student-ID & Certificate Fast-Track Resolver (Vadodara & Baran),
 *       Partner Counselor 6-Day Onboarding, and 34 Bilingual (EN + हिंदी) FAQs
 *       + 7-Day Zero-Admission Diagnostic (Strictly NO-DEMO).
 *
 *  2. ACCOUNTS, PAYROLL, STAFFING, HIRING & ONBOARDING PERFECTION:
 *     - Up to 20% Lump-Sum Full-Cash Fee Waiver Auto-Approval without CMD
 *       escalation (>20% full-cash or >15% installment routes AUDIT -> CMD).
 *     - Plain Hindi/English Late-Receipt Exception Queue (resolving TKT-2612-1001
 *       without exposing internal window timers) + 1-Click Audit & NBFC
 *       Zero-Balance Processing-Charge Reconciler (WISH-7103 & Correction Form).
 *     - Full HR & Payroll Suite: Verified 5 Lates = 1 Absent (Salary-2026 rule),
 *       307 Staff, 339 Dec-26 Multi-Branch Slots, 39 Geofences (/pulse),
 *       Rakesh-Only Write Lock (CMD + rklodi95@gmail.com; Meghna handover backup),
 *       100% Salary Confidentiality, Healed 'Dwarka' Onboarding Slot Bug (8 rows
 *       repaired + clean ••••••Last4 mask), 132 Onboarding Queue & 46 HR Roster
 *       Review Items, plus Smart Hiring Recruiter SLA Cockpit (WISH-7102).
 *
 *  3. FACULTY, 177-COURSE LMS, TESTS/NOTES, BROCHURES & PLACEMENT:
 *     - 120 Active Batches + 350 Batch Students + 10s Roll-Call + 1-Click
 *       Assign/Fix Faculty (resolving TKT-2612-1002 & 77 Flagged Faculty rows).
 *     - All 177 Authorized 2026 Courses + 132 Locked 4-Page 150+ Branches PDFs
 *       + In-Portal Metro/Non-Metro Fee Finder + KYC (Know Your Course) 60s
 *       Counselor Pitch & Faculty Explainer Cards (Strictly NO-DEMO).
 *     - 35 English/Hinglish Study Notes + 20 Practical Labs + Faculty Publisher.
 *     - 38 Auto-Graded ERP MCQ Assessments + Custom Quiz Builder (100% Optional
 *       for Samyak Internationally Valid Certificate release — zero bottleneck!).
 *     - External Faculty Star Leaderboard (38 trainers) + Counselor/Udaan Academy
 *       + COO Placement Offer Letter Vault, 2nd-Saturday PRD Readiness Tracker
 *       (71 drive entries) & Home Placement Highlights Banner.
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');

function cleanStr(v) {
  return String(v == null ? '' : v).trim();
}
function cleanLow(v) {
  return cleanStr(v).toLowerCase();
}
function nowIstStr() {
  return new Date(Date.now() + 19800000).toISOString().replace('T', ' ').slice(0, 19) + ' IST';
}

function loadJsonSafe(relName, fallback) {
  try {
    return JSON.parse(fs.readFileSync(path.join(__dirname, relName), 'utf8'));
  } catch (_e) {
    return fallback;
  }
}

const seedV780 = loadJsonSafe('seed_v780_complete_restoration.json', {
  cmdConfirmedPolicies: {},
  franchiseAndPartners: {},
  hrPayrollOnboarding: {},
  facultyLmsTestsNotes: {},
  placementAndTickets: {}
});
const seedFranV48 = loadJsonSafe('seed_franchise_onboarding_v48.json', {
  deals: [], checklistSchema: [], driveVault: {}, faqs: [], zeroAdm: []
});
const seedPartnerLedgers = loadJsonSafe('seed_confidential_partner_ledger_v269.json', { partners: [] });
const seedHrV660 = loadJsonSafe('seed_hr_payroll_attendance_v660.json', {
  staffDirectory: [], attendanceDec26: [], payrollNov26: [], payrollDec26: [], geofences100m: [], candidateBench: []
});
const seedFeesV259 = loadJsonSafe('seed_fees_v259.json', { courses: [] });
const brochuresModuleV491 = (() => {
  try { return require('./locked_modular_brochures_v491'); } catch (_e) { return {}; }
})();

// Strict CMD-Confirmed Franchise Onboarding Action ACL (Decision A3 — 07-Dec-2026):
//   Actionable: Manish Mittal (CMD), Dev Rathore, Komal Rathore ONLY
//   View-Only:  Girish Goyal ONLY
const ONBOARDING_ACTION_EMAILS_V780 = new Set([
  'mmittal2000@gmail.com',
  'm.mittal2000@gmail.com',
  'manish.mittal@samyakinfotech.com',
  'cmd@samyakinfotech.com',
  'manish@samyakinfotech.com',
  'vault.admin@samyakinfotech.com',
  'rathoredev136@gmail.com',
  'dev@samyakinfotech.com',
  'kanishkakanwar1122@gmail.com',
  'komal@samyakinfotech.com'
]);

const ONBOARDING_VIEW_ONLY_EMAILS_V780 = new Set([
  'ggoyal75top@gmail.com',
  'girish.goyal@samyakinfotech.com'
]);

// Permanent CMD Lock: Arpita Johary's 4 Equal-Partner (50:50 JV) Centers — Always Active & Eligible for Support
const ALWAYS_ACTIVE_SUPPORT_BRANCHES_V780 = new Set([
  'hr - gurugram - sector-14',
  'dl - delhi - dwarka',
  'hr - gurugram - badshahpur',
  'uk - dehradun - dharampur chowk'
]);

// CMD Explicit ACL for Unified Master Branch & Partner OS inside Franchise Tab:
// Full Edit Rights for CMD + Admins / Sub-Admins + Dev Rathore + Girish Goyal (COO)
const UNIFIED_BRANCH_MASTER_EDIT_EMAILS_V856 = new Set([
  'mmittal2000@gmail.com',
  'rathoredev136@gmail.com',
  'dev.rathore@samyakinfotech.com',
  'ggoyal75top@gmail.com',
  'girish.goyal@samyakinfotech.com',
  'monikasain223@gmail.com',
  'smilewithmahak@gmail.com',
  'kanishkakanwar1122@gmail.com'
]);

function resolveBranchMasterAclV856(viewer) {
  if (!viewer || viewer.isPartner) {
    return { canView: Boolean(viewer && viewer.isPartner), canEdit: false, mode: 'PARTNER_ISOLATED', editorsLabel: 'CMD, Admins, Dev Rathore & Girish Goyal' };
  }
  const em = cleanLow(viewer.email);
  const canEdit = Boolean(
    viewer.isEffectiveCmd ||
    viewer.isSubAdmin ||
    (!viewer.isPreviewingRole && UNIFIED_BRANCH_MASTER_EDIT_EMAILS_V856.has(em))
  );
  return {
    canView: true,
    canEdit,
    mode: canEdit ? 'FULL_MASTER_EDIT' : 'HQ_READ_ONLY',
    editorsLabel: 'Manish Mittal (CMD), Admins/Sub-Admins, Dev Rathore & Girish Goyal'
  };
}

// Runtime flags for 2-Way Sync vs Portal-Main Authority & Tulsi -> Arpita Handover
const MASTER_SYNC_RUNTIME_V856 = {
  syncAuthorityMode: 'TWO_WAY_SYNC', // 'TWO_WAY_SYNC' (Portal <-> Master Sheet) or 'PORTAL_PRIMARY_MASTER' (Portal = Main, 1-Way Push to Sheets)
  tulsiHandoverToArpitaActive: false,
  lastInboundSheetPullAtIst: '2026-12-08 12:08 IST',
  lastOutboundSheetPushAtIst: '2026-12-08 12:08 IST',
  inboundPollStarted: false
};

const PARTNER_MASTER_BY_BRANCH_V780 = new Map();
const CLOSED_CENTERS_SET_V780 = new Set();
const HOLD_OR_75_CENTERS_SET_V780 = new Set();

const SOLID_CATALOGS_V999 = (() => {
  try { return require('./seed_solid_catalogs_v940.json'); } catch (_e) { return {}; }
})();

const STATE_CODE_NAMES_V999 = {
  RJ: 'Rajasthan', DL: 'Delhi', HR: 'Haryana', GJ: 'Gujarat', MH: 'Maharashtra',
  MP: 'Madhya Pradesh', UP: 'Uttar Pradesh', UK: 'Uttarakhand', KA: 'Karnataka',
  TN: 'Tamil Nadu', BR: 'Bihar', OD: 'Odisha', AS: 'Assam', AR: 'Arunachal Pradesh', AP: 'Andhra Pradesh'
};

const BRAND_OWNED_SIM_AND_MAP_INDEX_V999 = (() => {
  const out = new Map();
  try {
    const sims = ((SOLID_CATALOGS_V999['seed_777_sims_and_vouchers_v880.json'] || {}).sims777) || [];
    for (const s of sims) {
      const a = cleanLow(s.assignedTo || '');
      if (a && s.number && !out.has(a)) out.set(a, { sim: cleanStr(s.number), geo: '' });
    }
  } catch (_e) {}
  const knownBoMeta = {
    'rj - jaipur - vaishali nagar': { sim: '7413853777', geo: 'https://share.google/Hbg1CgW30UGiNTCiy', addr: '5A-5B, 2nd Floor, Gautam Marg, Opp. Vaibhav Inox, Vaishali Nagar, Jaipur 302021' },
    'rj - jaipur - corporate office (sodala)': { sim: '9105106105', geo: '', addr: 'Samyak Corporate Office, New Sanganer Road, Sodala, Jaipur' },
    'rj - jaipur - gopalpura': { sim: '7413851777', geo: '', addr: 'Gopalpura Bypass, Near Riddhi Siddhi, Jaipur' },
    'rj - jaipur - pratap nagar': { sim: '7413852777', geo: '', addr: 'Haldighati Marg, Pratap Nagar, Jaipur' },
    'rj - jaipur - raja park': { sim: '7413854777', geo: '', addr: 'Gali No. 3, Raja Park, Jaipur' }
  };
  for (const [k, v] of Object.entries(knownBoMeta)) {
    const prev = out.get(k) || {};
    out.set(k, { sim: v.sim || prev.sim || '', geo: v.geo || prev.geo || '', addr: v.addr || '' });
  }
  return out;
})();

// v12.1.63 (Gate 182, Law 1): Brand-Owned centres on Hold / Closed come from PostgreSQL branches.
const branchMasterV12163 = require('./samyak_v12163_branch_master');
const BRAND_OWNED_XFER_DEFAULTS_V999 = branchMasterV12163.LIVE_V12163.boInactiveNames;

const BRAND_OWNED_MASTER_V999 = [];
function fillBrandOwnedMasterRowsV12163() {
  const activeHubs = branchMasterV12163.LIVE_V12163.boPlusHoNames.slice();
  const rows = BRAND_OWNED_MASTER_V999;
  const seen = new Set(rows.map((r) => cleanLow(r['System Branch Code'])));
  const pushBoRow = (br, isClosedDefault) => {
    const bLow = cleanLow(br);
    if (!bLow || seen.has(bLow)) return;
    seen.add(bLow);
    const parts = br.split(/\s*-\s*/);
    const stCode = (parts[0] || 'RJ').toUpperCase();
    const city = parts[1] || 'Jaipur';
    const area = parts.slice(2).join(' - ') || br;
    const meta = BRAND_OWNED_SIM_AND_MAP_INDEX_V999.get(bLow) || BRAND_OWNED_SIM_AND_MAP_INDEX_V999.get(cleanLow(area)) || {};
    rows.push({
      'System Branch Code': br,
      'Current Status': isClosedDefault ? 'Closed' : 'Active (Brand-Owned)',
      'Branch Name': area,
      City: city,
      State: STATE_CODE_NAMES_V999[stCode] || stCode,
      'Secondary_Status': isClosedDefault ? 'Inactive (X-FER)' : 'Active',
      'Partner Contact Person': isClosedDefault ? 'Samyak Corporate (Closed X-FER)' : 'Samyak IT Solutions Pvt. Ltd. (Corporate)',
      'Contact Number': '9105106105',
      'Branch Number': meta.sim || '',
      'Mail_ID': 'mmittal2000@gmail.com',
      Type: 'Self-Own (Brand-Owned)',
      'Complete adddress of Branch': meta.addr || br,
      'Dedicated Support Official': isClosedDefault ? 'HQ Operations & Transfer Desk' : 'HQ Operations (Monika / Meghna)',
      'Handover_Backup_Official': 'Manish Mittal (CMD)',
      'Inauguration Date': '',
      'Inauguration Status': isClosedDefault ? 'Closed X-FER' : 'Operational Hub',
      'Geo Location': meta.geo || '',
      'SIM Blocked': isClosedDefault ? 'Yes' : 'No',
      'Support_Eligibility': isClosedDefault ? 'Closed X-FER Safeguard (Transfer Active Students)' : 'Brand-Owned Direct HQ Ops',
      'Always_Active_Lock': 'No',
      alwaysActiveSupportLocked: false,
      hoHiringPaused: Boolean(isClosedDefault),
      simBillingStopped: Boolean(isClosedDefault),
      monthlySimSavedRs: isClosedDefault ? 354 : 0,
      admissionsBlocked: Boolean(isClosedDefault),
      royaltyRule: isClosedDefault ? 'BRAND_OWNED_CLOSED_XFER' : 'BRAND_OWNED_100PCT_CORP',
      isBrandOwnedMasterRow: true,
      segmentCategory: 'BRAND_OWNED'
    });
  };
  activeHubs.forEach(b => pushBoRow(b, false));
  BRAND_OWNED_XFER_DEFAULTS_V999.forEach(b => pushBoRow(b, true));
  for (const r of rows) BRAND_OWNED_MASTER_BY_KEY_V999.set(cleanLow(r['System Branch Code']), r);
  return rows;
}

const BRAND_OWNED_MASTER_BY_KEY_V999 = new Map();
branchMasterV12163.onBranchMasterLoadV12163(() => fillBrandOwnedMasterRowsV12163());

if (!global.__SAMYAK_BRANCH_STATUS_OVERRIDES_V999) {
  global.__SAMYAK_BRANCH_STATUS_OVERRIDES_V999 = new Map();
}

function syncGlobalBranchOverrideV999(row) {
  if (!row || !row['System Branch Code']) return;
  const bk = cleanLow(row['System Branch Code']);
  if (!bk) return;
  global.__SAMYAK_BRANCH_STATUS_OVERRIDES_V999.set(bk, row);
  if (typeof global.__SAMYAK_REFRESH_STUDENT_XFER_FLAGS_V999 === 'function') {
    global.__SAMYAK_REFRESH_STUDENT_XFER_FLAGS_V999();
  }
}

function derivePolicyFlagsFromStatusV856(statusRaw, isAlwaysLocked, isBrandOwnedRow) {
  if (isBrandOwnedRow) {
    const sLowBo = cleanLow(statusRaw || 'Active (Brand-Owned)');
    if (sLowBo === 'closed' || sLowBo.includes('closed') || sLowBo.includes('terminat')) {
      return {
        currentStatus: 'Closed',
        secondaryStatus: 'Inactive (X-FER)',
        supportEligibility: 'Closed X-FER Safeguard (Transfer Active Students)',
        alwaysActiveSupportLocked: false,
        hoHiringPaused: true,
        simBillingStopped: true,
        monthlySimSavedRs: 354,
        admissionsBlocked: true,
        simBlockedText: 'Yes',
        royaltyRule: 'BRAND_OWNED_CLOSED_XFER'
      };
    }
    if (sLowBo.includes('hold')) {
      return {
        currentStatus: 'Hold',
        secondaryStatus: 'Hold',
        supportEligibility: 'Temporarily On Hold (HQ Review)',
        alwaysActiveSupportLocked: false,
        hoHiringPaused: true,
        simBillingStopped: false,
        monthlySimSavedRs: 0,
        admissionsBlocked: false,
        simBlockedText: 'No',
        royaltyRule: 'BRAND_OWNED_HOLD'
      };
    }
    return {
      currentStatus: 'Active (Brand-Owned)',
      secondaryStatus: 'Active',
      supportEligibility: 'Brand-Owned Direct HQ Ops',
      alwaysActiveSupportLocked: false,
      hoHiringPaused: false,
      simBillingStopped: false,
      monthlySimSavedRs: 0,
      admissionsBlocked: false,
      simBlockedText: 'No',
      royaltyRule: 'BRAND_OWNED_100PCT_CORP'
    };
  }
  if (isAlwaysLocked) {
    return {
      currentStatus: 'Active (Always Eligible — 50:50 JV)',
      secondaryStatus: 'Active',
      supportEligibility: 'Always Active & Eligible — Full Support',
      alwaysActiveSupportLocked: true,
      hoHiringPaused: false,
      simBillingStopped: false,
      monthlySimSavedRs: 0,
      admissionsBlocked: false,
      simBlockedText: 'No',
      royaltyRule: 'EQUAL_PARTNER_50_50_JV_ALWAYS_ELIGIBLE'
    };
  }
  const sLow = cleanLow(statusRaw || 'Active 15%');
  if (sLow === 'closed' || sLow.includes('closed') || sLow.includes('terminated')) {
    return {
      currentStatus: 'Closed',
      secondaryStatus: 'Inactive',
      supportEligibility: 'No Support (Closed)',
      alwaysActiveSupportLocked: false,
      hoHiringPaused: true,
      simBillingStopped: true,
      monthlySimSavedRs: 354,
      admissionsBlocked: true,
      simBlockedText: 'Yes',
      royaltyRule: 'CLOSED_SIM_STOPPED'
    };
  }
  if (sLow.includes('hold')) {
    return {
      currentStatus: 'Hold',
      secondaryStatus: 'Active',
      supportEligibility: 'On Hold (Clear Dues)',
      alwaysActiveSupportLocked: false,
      hoHiringPaused: true,
      simBillingStopped: false,
      monthlySimSavedRs: 0,
      admissionsBlocked: false,
      simBlockedText: 'No',
      royaltyRule: 'HOLD_CLEAR_DUES_FIRST'
    };
  }
  if (sLow.includes('7.5')) {
    return {
      currentStatus: 'Active 7.5%',
      secondaryStatus: 'Active',
      supportEligibility: 'Certs Only (Hiring Paused)',
      alwaysActiveSupportLocked: false,
      hoHiringPaused: true,
      simBillingStopped: false,
      monthlySimSavedRs: 0,
      admissionsBlocked: false,
      simBlockedText: 'No',
      royaltyRule: 'OPT_OUT_7_5_PCT_FLOOR_NO_HO_HIRING'
    };
  }
  return {
    currentStatus: cleanStr(statusRaw) || 'Active 15%',
    secondaryStatus: 'Active',
    supportEligibility: 'Full Support',
    alwaysActiveSupportLocked: false,
    hoHiringPaused: false,
    simBillingStopped: false,
    monthlySimSavedRs: 0,
    admissionsBlocked: false,
    simBlockedText: 'No',
    royaltyRule: 'AUTO_11PCT_BY_3RD_ELSE_15PCT'
  };
}

function rebuildPartnerMasterIndexV856() {
  PARTNER_MASTER_BY_BRANCH_V780.clear();
  CLOSED_CENTERS_SET_V780.clear();
  HOLD_OR_75_CENTERS_SET_V780.clear();
  const list = (seedV780.franchiseAndPartners && seedV780.franchiseAndPartners.partnerMaster) || [];
  list.forEach(r => {
    const br = cleanStr(r['System Branch Code']);
    if (!br) return;
    const bLow = cleanLow(br);
    if (ALWAYS_ACTIVE_SUPPORT_BRANCHES_V780.has(bLow) && r.cmdForceUnlocked !== true) {
      r['Current Status'] = 'Active (Always Eligible — 50:50 JV)';
      r['Secondary_Status'] = 'Active';
      r['Support_Eligibility'] = 'Always Active & Eligible — Full Support';
      const curSup = cleanStr(r['Dedicated Support Official']);
      if (MASTER_SYNC_RUNTIME_V856.tulsiHandoverToArpitaActive || cleanLow(r['Tulsi_JV_Support_State']) === 'tulsi left') {
        r['Dedicated Support Official'] = 'Arpita Johary';
        r['Tulsi_JV_Support_State'] = 'Tulsi Left';
      } else if (!curSup || /shilpa/i.test(curSup)) {
        r['Dedicated Support Official'] = 'Tulsi Jha (Handover: Arpita Johary)';
        r['Tulsi_JV_Support_State'] = 'Tulsi Active';
      }
      r['Handover_Backup_Official'] = 'Arpita Johary';
      r['SIM Blocked'] = 'No';
      r.alwaysActiveSupportLocked = true;
      r.hoHiringPaused = false;
      r.simBillingStopped = false;
      r.monthlySimSavedRs = 0;
      r.admissionsBlocked = false;
      r.royaltyRule = 'EQUAL_PARTNER_50_50_JV_ALWAYS_ELIGIBLE';
    }
    PARTNER_MASTER_BY_BRANCH_V780.set(bLow, r);
    if (r.simBillingStopped) CLOSED_CENTERS_SET_V780.add(bLow);
    if (r.hoHiringPaused && !r.simBillingStopped) HOLD_OR_75_CENTERS_SET_V780.add(bLow);
  });
}
rebuildPartnerMasterIndexV856();

// Mutable In-Memory + PostgreSQL-Persisted Runtime State
const STATE_V780 = {
  tablesReady: false,
  rakeshHandoverActiveDateIst: '',
  onboardingDeals: JSON.parse(JSON.stringify(seedFranV48.deals || [])),
  partnerTickets: JSON.parse(JSON.stringify((seedV780.franchiseAndPartners && seedV780.franchiseAndPartners.partnerTickets) || [])),
  partnerMoms: JSON.parse(JSON.stringify((seedV780.franchiseAndPartners && seedV780.franchiseAndPartners.partnerMoms) || [])),
  partnerMeetings: [
    {
      meetingId: 'MTG-2612-201',
      createdAtIst: '2026-12-07 10:30 IST',
      branch: 'MH - Ahmednagar - Savedi',
      requestedBy: 'Shital Shailendra',
      withPerson: 'Partner Support Manager & Academic Desk',
      topic: 'Dec-26 Admission Campaign, In-Portal 132 Course Brochures & 25th Royalty Preview',
      scheduledFor: '2026-12-09 15:00 IST',
      status: 'CONFIRMED',
      momLinkedId: 'MOM-2612-01'
    },
    {
      meetingId: 'MTG-2612-202',
      createdAtIst: '2026-12-07 11:15 IST',
      branch: 'GJ - Vadodara - Manjalpur',
      requestedBy: 'Osian Shah',
      withPerson: 'Exams & Partner Connect Desk',
      topic: 'Fast-Track Certificate Cross-Tab Student ID Resolution & Dec Batch Plan',
      scheduledFor: '2026-12-08 12:30 IST',
      status: 'CONFIRMED',
      momLinkedId: ''
    }
  ],
  royaltyPayments: [
    {
      paymentId: 'ROY-PAY-2612-01',
      branch: 'HR - Gurugram - New Colony',
      monthKey: '2026-11',
      paidDate: '2026-12-02',
      paidDayOfMonth: 2,
      verifiedExGstCollectionRs: 245000,
      appliedSlabPct: 11,
      royaltyDueRs: 26950,
      paidRs: 26950,
      utrOrRazorpayId: 'RZP_ROY_261202_9912',
      status: 'VERIFIED_11PCT_EARLY_PAY'
    },
    {
      paymentId: 'ROY-PAY-2612-02',
      branch: 'MH - Ahmednagar - Savedi',
      monthKey: '2026-11',
      paidDate: '2026-12-06',
      paidDayOfMonth: 6,
      verifiedExGstCollectionRs: 180000,
      appliedSlabPct: 15,
      royaltyDueRs: 27000,
      paidRs: 27000,
      utrOrRazorpayId: 'UTR634118992012',
      status: 'VERIFIED_15PCT_STANDARD'
    }
  ],
  partnerCounselorCompletions: {}, // branch|step -> true
  staffOnboardingQueue: JSON.parse(JSON.stringify((seedV780.hrPayrollOnboarding && seedV780.hrPayrollOnboarding.onboardingQueue) || [])),
  hrReviewQueue: JSON.parse(JSON.stringify((seedV780.hrPayrollOnboarding && seedV780.hrPayrollOnboarding.hrMasterReviewQueue) || [])),
  selfLeaveAndShiftRequests: [
    {
      reqId: 'LVR-2612-101',
      createdAtIst: '2026-12-07 09:40 IST',
      staffEmail: 'prachitiwari.samyak@gmail.com',
      staffName: 'JP - Prachi Tiwari',
      branch: 'RJ - Jaipur - Vaishali Nagar',
      reqType: 'PLANNED_LEAVE',
      fromDate: '2026-12-14',
      toDate: '2026-12-14',
      backupPerson: 'JP - Komal Rathore',
      reason: 'Family function (1 day — backup desk assigned)',
      status: 'PENDING_HR_APPROVAL'
    }
  ],
  lateReceiptExceptions: [
    {
      excId: 'LRE-2612-1001',
      ticketRef: 'TKT-2612-1001',
      createdAtIst: '2026-12-07 11:05 IST',
      branch: 'UP - Lucknow - Jankipuram',
      raisedBy: 'LKO - Nishi Choudhary',
      raisedByEmail: 'samyakjankipuram@gmail.com',
      enrolmentId: '2611-21640',
      studentName: 'Aman Verma',
      amountRs: 4500,
      mode: 'Paytm QR Code',
      utrNo: '434198231104',
      noteHiEn: 'पुरानी पेमेंट स्लिप वेरिफिकेशन (Earlier slot receipt routed cleanly for Accounts bank UTR verification)',
      status: 'PENDING_ACCOUNTS_VERIFY'
    }
  ],
  courseNotes: JSON.parse(JSON.stringify((seedV780.facultyLmsTestsNotes && seedV780.facultyLmsTestsNotes.courseNotes) || [])),
  courseLabs: JSON.parse(JSON.stringify((seedV780.facultyLmsTestsNotes && seedV780.facultyLmsTestsNotes.courseLabs) || [])),
  courseQuizBank: JSON.parse(JSON.stringify((seedV780.facultyLmsTestsNotes && seedV780.facultyLmsTestsNotes.courseQuizBank) || [])),
  facultyBatches: JSON.parse(JSON.stringify((seedV780.facultyLmsTestsNotes && seedV780.facultyLmsTestsNotes.facultyBatches) || [])),
  flaggedFacultyAudit: JSON.parse(JSON.stringify((seedV780.facultyLmsTestsNotes && seedV780.facultyLmsTestsNotes.flaggedFacultyAudit) || [])),
  assignedFacultyOverrides: {}, // enrolmentId -> facultyName
  mcqAttempts: [
    {
      attemptId: 'MCQ-2612-501',
      takenAtIst: '2026-12-07 12:15 IST',
      enrolmentId: '2606-21022',
      studentName: 'Neha Ray',
      branch: 'RJ - Jaipur - Gopalpura',
      course: 'TallyPrime with GST',
      scorePct: 88,
      correctCount: 7,
      totalQuestions: 8,
      passedBadge: true,
      optionalForCertificate: true
    }
  ],
  offerLetterVault: JSON.parse(JSON.stringify((seedV780.placementAndTickets && seedV780.placementAndTickets.placementHighlights) || []))
};


async function refreshBranchOverridesFromPgV1000(pool) {
  if (!pool) return;
  try {
    const brOvRes = await pool.query('SELECT branch_key, branch_code, payload_json FROM samyak_v780_branch_status_overrides ORDER BY updated_at ASC').catch(() => ({ rows: [] }));
    const pmList = (seedV780.franchiseAndPartners && seedV780.franchiseAndPartners.partnerMaster) || [];
    let partnerTouched = false;
    for (const ov of (brOvRes.rows || [])) {
      const p = ov.payload_json;
      if (!p || typeof p !== 'object') continue;
      const bKey = cleanLow(ov.branch_code || ov.branch_key);
      if (!bKey) continue;
      if (BRAND_OWNED_MASTER_BY_KEY_V999.has(bKey) || p.isBrandOwnedMasterRow || /self[\s-]*own|brand[\s-]*owned/i.test(cleanStr(p.Type || ''))) {
        const boExisting = BRAND_OWNED_MASTER_BY_KEY_V999.get(bKey);
        const mergedBo = Object.assign({}, boExisting || {}, p, { isBrandOwnedMasterRow: true, segmentCategory: 'BRAND_OWNED' });
        const boIdx = BRAND_OWNED_MASTER_V999.findIndex(x => cleanLow(x['System Branch Code']) === bKey);
        if (boIdx >= 0) BRAND_OWNED_MASTER_V999[boIdx] = mergedBo;
        else if (mergedBo['System Branch Code']) BRAND_OWNED_MASTER_V999.push(mergedBo);
        BRAND_OWNED_MASTER_BY_KEY_V999.set(bKey, mergedBo);
        syncGlobalBranchOverrideV999(mergedBo);
      } else {
        const hitIdx = pmList.findIndex(x => cleanLow(x['System Branch Code']) === bKey);
        if (hitIdx >= 0) {
          pmList[hitIdx] = Object.assign({}, pmList[hitIdx], p);
          syncGlobalBranchOverrideV999(pmList[hitIdx]);
        } else {
          pmList.push(p);
          syncGlobalBranchOverrideV999(p);
        }
        partnerTouched = true;
      }
    }
    if (partnerTouched) rebuildPartnerMasterIndexV856();
  } catch (_e) {}
}

async function ensureV780Tables(pool) {
  if (!pool || STATE_V780.tablesReady) return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS samyak_v780_mutations_ledger (
        mutation_id VARCHAR(80) PRIMARY KEY,
        pillar VARCHAR(40) NOT NULL,
        action_type VARCHAR(64) NOT NULL,
        branch_code VARCHAR(140),
        actor_email VARCHAR(190),
        payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS samyak_v780_lms_published_items (
        item_id VARCHAR(80) PRIMARY KEY,
        item_kind VARCHAR(24) NOT NULL,
        course_name VARCHAR(200) NOT NULL,
        author_email VARCHAR(190),
        payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS samyak_v780_mcq_attempts (
        attempt_id VARCHAR(80) PRIMARY KEY,
        enrolment_id VARCHAR(48),
        course_name VARCHAR(200),
        score_pct INTEGER NOT NULL DEFAULT 0,
        payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS samyak_v780_branch_status_overrides (
        branch_key VARCHAR(160) PRIMARY KEY,
        branch_code VARCHAR(160) NOT NULL,
        payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        updated_by VARCHAR(190),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS samyak_v856_master_sync_settings (
        setting_key VARCHAR(80) PRIMARY KEY,
        setting_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
    STATE_V780.tablesReady = true;

    const cfgRes = await pool.query("SELECT setting_key, setting_json FROM samyak_v856_master_sync_settings").catch(() => ({ rows: [] }));
    for (const c of (cfgRes.rows || [])) {
      if (c.setting_key === 'BRANCH_MASTER_SYNC_MODE' && c.setting_json) {
        if (c.setting_json.syncAuthorityMode) MASTER_SYNC_RUNTIME_V856.syncAuthorityMode = c.setting_json.syncAuthorityMode;
        if (c.setting_json.tulsiHandoverToArpitaActive !== undefined) MASTER_SYNC_RUNTIME_V856.tulsiHandoverToArpitaActive = Boolean(c.setting_json.tulsiHandoverToArpitaActive);
      }
    }

    const brOvRes = await pool.query('SELECT branch_key, branch_code, payload_json FROM samyak_v780_branch_status_overrides ORDER BY updated_at ASC').catch(() => ({ rows: [] }));
    const pmList = (seedV780.franchiseAndPartners && seedV780.franchiseAndPartners.partnerMaster) || [];
    for (const ov of (brOvRes.rows || [])) {
      const p = ov.payload_json;
      if (!p || typeof p !== 'object') continue;
      const bKey = cleanLow(ov.branch_code || ov.branch_key);
      if (!bKey) continue;
      if (BRAND_OWNED_MASTER_BY_KEY_V999.has(bKey) || p.isBrandOwnedMasterRow || /self[\s-]*own|brand[\s-]*owned/i.test(cleanStr(p.Type || ''))) {
        const boExisting = BRAND_OWNED_MASTER_BY_KEY_V999.get(bKey);
        const mergedBo = Object.assign({}, boExisting || {}, p, { isBrandOwnedMasterRow: true, segmentCategory: 'BRAND_OWNED' });
        if (boExisting) {
          const boIdx = BRAND_OWNED_MASTER_V999.findIndex(x => cleanLow(x['System Branch Code']) === bKey);
          if (boIdx >= 0) BRAND_OWNED_MASTER_V999[boIdx] = mergedBo;
        } else if (mergedBo['System Branch Code']) {
          BRAND_OWNED_MASTER_V999.push(mergedBo);
        }
        BRAND_OWNED_MASTER_BY_KEY_V999.set(bKey, mergedBo);
        syncGlobalBranchOverrideV999(mergedBo);
        continue;
      }
      const hitIdx = pmList.findIndex(x => cleanLow(x['System Branch Code']) === bKey);
      if (hitIdx >= 0) {
        pmList[hitIdx] = Object.assign({}, pmList[hitIdx], p);
        syncGlobalBranchOverrideV999(pmList[hitIdx]);
      } else if (p['System Branch Code']) {
        pmList.push(p);
        syncGlobalBranchOverrideV999(p);
      }
    }
    rebuildPartnerMasterIndexV856();

    const pubRes = await pool.query('SELECT item_kind, payload_json FROM samyak_v780_lms_published_items ORDER BY created_at DESC LIMIT 150');
    for (const r of (pubRes.rows || [])) {
      const p = r.payload_json;
      if (!p || typeof p !== 'object') continue;
      if (r.item_kind === 'NOTE' && !STATE_V780.courseNotes.some(x => x.Note_ID === p.Note_ID)) STATE_V780.courseNotes.unshift(p);
      if (r.item_kind === 'LAB' && !STATE_V780.courseLabs.some(x => x.Lab_ID === p.Lab_ID)) STATE_V780.courseLabs.unshift(p);
      if (r.item_kind === 'QUIZ' && !STATE_V780.courseQuizBank.some(x => x.Q_ID === p.Q_ID)) STATE_V780.courseQuizBank.unshift(p);
    }
    const mcqRes = await pool.query('SELECT payload_json FROM samyak_v780_mcq_attempts ORDER BY created_at DESC LIMIT 150');
    for (const r of (mcqRes.rows || [])) {
      const p = r.payload_json;
      if (p && p.attemptId && !STATE_V780.mcqAttempts.some(x => x.attemptId === p.attemptId)) {
        STATE_V780.mcqAttempts.unshift(p);
      }
    }
  } catch (_e) {}
}

async function pullInboundFromMasterSheetV856(pool, actorEmail) {
  if (typeof global.__SAMYAK_UPSTREAM_GAS_RPC !== 'function') {
    return { ok: false, skipped: true, reason: 'Upstream GAS bridge not initialized in local test mode' };
  }
  try {
    const resp = await global.__SAMYAK_UPSTREAM_GAS_RPC('pullMasterBranchDirectoryV856', [{ email: actorEmail || 'mmittal2000@gmail.com' }]);
    if (!resp || !Array.isArray(resp.rows) || resp.rows.length === 0) {
      return { ok: false, error: (resp && resp.error) || 'No rows returned from Samyak_Partner_masterdata' };
    }
    const pmList = (seedV780.franchiseAndPartners && seedV780.franchiseAndPartners.partnerMaster) || [];
    let mergedCount = 0;
    for (const sr of resp.rows) {
      const br = cleanStr(sr['System Branch Code']);
      if (!br) continue;
      const bKey = cleanLow(br);
      const isBoRow = Boolean(BRAND_OWNED_MASTER_BY_KEY_V999.has(bKey) || sr.isBrandOwnedMasterRow || /self[\s-]*own|brand[\s-]*owned/i.test(cleanStr(sr.Type || '')));
      const boCur = isBoRow ? (BRAND_OWNED_MASTER_BY_KEY_V999.get(bKey) || null) : null;
      const idx = isBoRow ? -1 : pmList.findIndex(x => cleanLow(x['System Branch Code']) === bKey);
      const cur = isBoRow ? boCur : (idx >= 0 ? pmList[idx] : null);
      // If Portal is already switched to PORTAL_PRIMARY_MASTER and row has a Portal SQL edit, Portal wins!
      if (MASTER_SYNC_RUNTIME_V856.syncAuthorityMode === 'PORTAL_PRIMARY_MASTER' && cur && cur.portalEditedV856) {
        continue;
      }
      const isArpita4 = !isBoRow && (ALWAYS_ACTIVE_SUPPORT_BRANCHES_V780.has(bKey) || cleanLow(sr['Always_Active_Lock']).startsWith('yes'));
      const derived = derivePolicyFlagsFromStatusV856(sr['Current Status'], isArpita4, isBoRow);
      let supOff = cleanStr(sr['Dedicated Support Official'] || (cur && cur['Dedicated Support Official']) || '');
      if (!isBoRow && ALWAYS_ACTIVE_SUPPORT_BRANCHES_V780.has(bKey) && (!supOff || /shilpa/i.test(supOff))) {
        supOff = MASTER_SYNC_RUNTIME_V856.tulsiHandoverToArpitaActive ? 'Arpita Johary' : 'Tulsi Jha (Handover: Arpita Johary)';
      }
      const nextRow = Object.assign({}, cur || {}, sr, {
        'System Branch Code': br,
        'Current Status': derived.currentStatus,
        'Secondary_Status': derived.secondaryStatus,
        'Dedicated Support Official': supOff,
        'SIM Blocked': derived.simBlockedText,
        'Support_Eligibility': isArpita4 ? 'Always Active & Eligible — Full Support' : derived.supportEligibility,
        alwaysActiveSupportLocked: isArpita4,
        hoHiringPaused: derived.hoHiringPaused,
        simBillingStopped: derived.simBillingStopped,
        monthlySimSavedRs: derived.monthlySimSavedRs,
        admissionsBlocked: derived.admissionsBlocked,
        royaltyRule: derived.royaltyRule,
        isBrandOwnedMasterRow: isBoRow,
        segmentCategory: isBoRow ? 'BRAND_OWNED' : 'PARTNER_OR_JV'
      });
      if (isBoRow) {
        const boIdx = BRAND_OWNED_MASTER_V999.findIndex(x => cleanLow(x['System Branch Code']) === bKey);
        if (boIdx >= 0) BRAND_OWNED_MASTER_V999[boIdx] = nextRow;
        else BRAND_OWNED_MASTER_V999.push(nextRow);
        BRAND_OWNED_MASTER_BY_KEY_V999.set(bKey, nextRow);
      } else {
        if (idx >= 0) pmList[idx] = nextRow;
        else pmList.push(nextRow);
      }
      syncGlobalBranchOverrideV999(nextRow);
      mergedCount++;
    }
    rebuildPartnerMasterIndexV856();
    MASTER_SYNC_RUNTIME_V856.lastInboundSheetPullAtIst = nowIstStr();
    return { ok: true, mergedCount, totalMasterRows: pmList.length, pulledAtIst: MASTER_SYNC_RUNTIME_V856.lastInboundSheetPullAtIst };
  } catch (e) {
    return { ok: false, error: e.message };
  }
}

function logMutationV780(pool, pillar, actionType, branchCode, actorEmail, payload, sanityDryRun) {
  if (!pool || sanityDryRun) return;
  const mid = `MUT780-${Date.now()}-${Math.floor(100 + Math.random() * 899)}`;
  pool.query(
    `INSERT INTO samyak_v780_mutations_ledger (mutation_id, pillar, action_type, branch_code, actor_email, payload_json)
     VALUES ($1,$2,$3,$4,$5,$6::jsonb) ON CONFLICT DO NOTHING`,
    [mid, pillar, actionType, cleanStr(branchCode), cleanLow(actorEmail), JSON.stringify(payload || {})]
  ).catch(() => {});
}

// ----------------------------------------------------------------------------
// 1. STRICT ROLE & ACL HELPERS
// ----------------------------------------------------------------------------
function resolveStrictOnboardingAclV780(viewer) {
  if (!viewer) return { canView: false, canEdit: false, mode: 'NONE', label: 'Restricted' };
  const em = cleanLow(viewer.email);
  if (viewer.isEffectiveCmd || (!viewer.isPreviewingRole && ONBOARDING_ACTION_EMAILS_V780.has(em))) {
    return {
      canView: true,
      canEdit: true,
      mode: 'FULL_ACTION',
      label: viewer.isEffectiveCmd ? 'Manish Mittal (CMD — Full Action)' : 'Authorized Onboarding Operator (CMD/Dev/Komal)'
    };
  }
  if (!viewer.isPreviewingRole && ONBOARDING_VIEW_ONLY_EMAILS_V780.has(em)) {
    return {
      canView: true,
      canEdit: false,
      mode: 'VIEW_ONLY',
      label: 'Girish Goyal (View-Only Mode per CMD Policy)'
    };
  }
  return { canView: false, canEdit: false, mode: 'NONE', label: 'Hidden / Restricted' };
}

function evaluatePartnerCenterPolicyV780(branchName) {
  const bLow = cleanLow(branchName);
  if (!bLow) {
    return { status: 'Brand-Owned / HQ', supportEligibility: 'Full Support', alwaysActiveSupportLocked: false, hoHiringPaused: false, simBillingStopped: false, admissionsBlocked: false, royaltyEarlyPct: 11, royaltyStdPct: 15 };
  }
  let row = PARTNER_MASTER_BY_BRANCH_V780.get(bLow) || null;
  if (!row) {
    const shortB = bLow.replace(/^[a-z]{2}\s*-\s*/i, '').trim();
    if (shortB) {
      for (const [k, v] of PARTNER_MASTER_BY_BRANCH_V780.entries()) {
        const shortK = k.replace(/^[a-z]{2}\s*-\s*/i, '').trim();
        if (shortK && shortK === shortB) {
          row = v;
          break;
        }
      }
    }
  }
  const canonicalLow = row ? cleanLow(row['System Branch Code']) : bLow;
  if (ALWAYS_ACTIVE_SUPPORT_BRANCHES_V780.has(bLow) || ALWAYS_ACTIVE_SUPPORT_BRANCHES_V780.has(canonicalLow) || (row && row.alwaysActiveSupportLocked && row.cmdForceUnlocked !== true)) {
    return {
      branch: (row && cleanStr(row['System Branch Code'])) || cleanStr(branchName),
      status: 'Active (Always Eligible — 50:50 JV)',
      supportEligibility: 'Always Active & Eligible — Full Support',
      supportOfficial: (row && cleanStr(row['Dedicated Support Official'])) || (MASTER_SYNC_RUNTIME_V856.tulsiHandoverToArpitaActive ? 'Arpita Johary' : 'Tulsi Jha (Handover: Arpita Johary)'),
      alwaysActiveSupportLocked: true,
      hoHiringPaused: false,
      simBillingStopped: false,
      monthlySimSavedRs: 0,
      admissionsBlocked: false,
      royaltyRule: 'EQUAL_PARTNER_50_50_JV_ALWAYS_ELIGIBLE',
      royaltyEarlyPct: 11,
      royaltyStdPct: 15
    };
  }
  if (!row) {
    return { branch: cleanStr(branchName), status: 'Active', supportEligibility: 'Full Support', alwaysActiveSupportLocked: false, hoHiringPaused: false, simBillingStopped: false, admissionsBlocked: false, royaltyEarlyPct: 11, royaltyStdPct: 15 };
  }
  return {
    branch: cleanStr(row['System Branch Code']),
    status: cleanStr(row['Current Status'] || 'Active'),
    supportEligibility: cleanStr(row['Support_Eligibility'] || (row.simBillingStopped ? 'No Support (Closed)' : (row.hoHiringPaused ? 'Hold / Certs Only' : 'Full Support'))),
    supportOfficial: cleanStr(row['Dedicated Support Official'] || ''),
    alwaysActiveSupportLocked: Boolean(row.alwaysActiveSupportLocked),
    hoHiringPaused: Boolean(row.hoHiringPaused),
    simBillingStopped: Boolean(row.simBillingStopped),
    monthlySimSavedRs: Number(row.monthlySimSavedRs || 0),
    admissionsBlocked: Boolean(row.admissionsBlocked),
    royaltyRule: cleanStr(row.royaltyRule || 'AUTO_11PCT_BY_3RD_ELSE_15PCT'),
    royaltyEarlyPct: /7\.5/.test(cleanStr(row['Current Status'])) ? 7.5 : 11,
    royaltyStdPct: /7\.5/.test(cleanStr(row['Current Status'])) ? 7.5 : 15
  };
}

function computeDateDrivenRoyaltyV780({ verifiedExGstCollectionRs, paidDateStr, centerStatus }) {
  const base = Math.max(0, Math.round(Number(verifiedExGstCollectionRs || 0)));
  const stLow = cleanLow(centerStatus || '');
  if (stLow.includes('7.5')) {
    return {
      baseExGstRs: base,
      paidDayOfMonth: null,
      appliedPct: 7.5,
      royaltyRs: Math.round(base * 0.075),
      slabLabel: '7.5% Hiring-Opt-Out Floor (HO Hiring Paused)'
    };
  }
  let day = 4;
  if (paidDateStr) {
    const m = cleanStr(paidDateStr).match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (m) day = parseInt(m[3], 10);
    else {
      const d = new Date(paidDateStr);
      if (!isNaN(d.getTime())) day = d.getUTCDate();
    }
  }
  const isEarly = day >= 1 && day <= 3;
  const pct = isEarly ? 11 : 15;
  return {
    baseExGstRs: base,
    paidDayOfMonth: day,
    isEarlyBy3rd: isEarly,
    appliedPct: pct,
    royaltyRs: Math.round(base * (pct / 100)),
    earlyPaySavingsRs: isEarly ? Math.round(base * 0.04) : 0,
    slabLabel: isEarly
      ? '11% Early-Pay Applied (Paid on/before 3rd of Month)'
      : '15% Standard Royalty Applied (Paid on/after 4th of Month)'
  };
}

function canWriteHrPayrollV780(viewer) {
  if (!viewer) return false;
  if (viewer.isEffectiveCmd && !viewer.isPreviewingRole) return true;
  const em = cleanLow(viewer.email);
  // Strictly CMD + Rakesh only (Meghna & Shankar have full view-only access per CMD mandate)
  if (!viewer.isPreviewingRole && em === 'rklodi95@gmail.com') return true;
  return false;
}

function computePayrollRowV780({ baseSalaryRs, monthDays = 30, maxSundays = 4, presentDays = 26, latesCount = 0, incentiveRs = 0, petrolRs = 0, advanceDedRs = 0, pfEsiDedRs = 0 }) {
  const base = Math.max(0, Number(baseSalaryRs || 0));
  const pres = Math.max(0, Number(presentDays || 0));
  const lates = Math.max(0, parseInt(latesCount || 0, 10));
  // Verified CMD Rule (Decision A3): 5 Lates = 1 Absent
  const latePenaltyDays = Math.floor(lates / 5);
  const paidOffs = Math.min(maxSundays, Math.floor(pres / 4.5));
  const effectivePayableDays = Math.max(0, Math.min(monthDays, pres + paidOffs - latePenaltyDays));
  const earnedGross = Math.round((base / monthDays) * effectivePayableDays);
  const netPayableRs = Math.max(0, Math.round(earnedGross + Number(incentiveRs || 0) + Number(petrolRs || 0) - Number(advanceDedRs || 0) - Number(pfEsiDedRs || 0)));
  return {
    monthDays,
    presentDays: pres,
    paidOffs,
    latesCount: lates,
    latesPerAbsentRule: 5,
    latePenaltyDays,
    effectivePayableDays,
    earnedGrossRs: earnedGross,
    netPayableRs
  };
}

function branchAllowedForViewer(branchName, viewer, samyakV700) {
  if (!viewer) return false;
  if (viewer.canViewAllBranches || viewer.isEffectiveCmd || viewer.isSubAdmin) return true;
  const allowed = Array.isArray(viewer.allowedBranches) ? viewer.allowedBranches : [];
  if (!allowed.length) return false;
  if (samyakV700 && typeof samyakV700.branchMatchesAllowedV733 === 'function') {
    return samyakV700.branchMatchesAllowedV733(branchName, allowed);
  }
  const bLow = cleanLow(branchName);
  return allowed.some(a => {
    const aLow = cleanLow(a);
    return Boolean(aLow && bLow && require('./samyak_v12178_branch_identity').scopeMatchV12178(bLow, aLow, () => bLow.includes(aLow) || aLow.includes(bLow))); // v12.1.78
  });
}

// Build KYC (Know Your Course) 60-Second Counselor Pitch & Brochure Mapper for all 177 courses
function buildEnriched177LmsCatalogV780() {
  const courses = Array.isArray(seedFeesV259.courses) ? seedFeesV259.courses : [];
  const lockedMap = (brochuresModuleV491 && brochuresModuleV491.LOCKED_132_COURSES_MAP) || {};
  const lockedKeys = Object.keys(lockedMap);

  return courses.map((c, idx) => {
    const name = cleanStr(c.name || c.rawName || `Course ${idx + 1}`);
    const code = cleanStr(c.code || `CRS-${101 + idx}`);
    const cat = cleanStr(c.category || c.domain || 'Career Track');
    const metroRs = Number(c.metro || c.nonMetro || 12500);
    const nonMetroRs = Number(c.nonMetro || c.metro || 10500);
    const subTag = cleanStr(c.subCategory || 'ACTIVE');

    // Match 4-page 150+ Branches Brochure code if available
    const nNorm = cleanLow(name).replace(/[^a-z0-9]+/g, '');
    let brochureCode = '';
    if (lockedMap[code]) brochureCode = code;
    else {
      const hitK = lockedKeys.find(k => {
        const item = lockedMap[k];
        const tNorm = cleanLow((item && (item.title || item.courseName)) || k).replace(/[^a-z0-9]+/g, '');
        return tNorm && nNorm && (tNorm === nNorm || tNorm.includes(nNorm) || nNorm.includes(tNorm));
      });
      if (hitK) brochureCode = hitK;
    }

    // Domain-tailored KYC Counselor Pitch (Strictly NO-DEMO: Live Practical Project Walkthrough)
    const nLow = cleanLow(name + ' ' + cat);
    let careerRoles = 'IT Executive, Operations Analyst, Digital Specialist';
    let toolsCovered = '2026 Industry Software Stack + GenAI Productivity Workflows';
    let startingCtcBand = '₹2.8 – ₹5.2 LPA';
    let liveProjectWalkthrough = 'Show 1 real student capstone dashboard/project on lab PC during 1-on-1 counseling (Zero Free Demo Class).';
    if (/tally|account|gst|cap|finance|tax/i.test(nLow)) {
      careerRoles = 'GST & Accounts Executive, Tally Audit Associate, MIS Accountant';
      toolsCovered = 'TallyPrime 6.0 · Live GSTR-1/2B/3B · E-Invoicing · TDS · Excel XLOOKUP/Pivots';
      startingCtcBand = '₹2.6 – ₹4.5 LPA';
      liveProjectWalkthrough = 'Walk student through a 120-invoice GSTR-2B reconciliation & CFO Debtors Ageing sheet (No Demo Class).';
    } else if (/data|python|ai|ml|analytics|adda|power\s*bi|sql|excel/i.test(nLow)) {
      careerRoles = 'Data Analyst, Power BI Developer, Python/SQL MIS Specialist';
      toolsCovered = 'Excel 365 Power Query · SQL Window Functions · Python Pandas · Power BI DAX · GenAI';
      startingCtcBand = '₹3.6 – ₹6.5 LPA';
      liveProjectWalkthrough = 'Show live 50,000-row interactive Power BI & Python churn scorecard built by Samyak alumni (No Demo Class).';
    } else if (/cad|revit|3ds|interior|civil|sketchup|solidworks|bim/i.test(nLow)) {
      careerRoles = 'CAD/BIM Draftsman, 3D Interior Visualizer, Structural Design Engineer';
      toolsCovered = 'AutoCAD 2026 · Revit BIM · 3ds Max + V-Ray 6 · SketchUp Pro · BOQ Estimation';
      startingCtcBand = '₹3.2 – ₹5.5 LPA';
      liveProjectWalkthrough = 'Open a G+2 municipal plan + 4K V-Ray interior walkthrough rendered in Samyak studio lab (No Demo Class).';
    } else if (/web|full\s*stack|java|react|node|c\+\+|app|cyber|ethic|cloud/i.test(nLow)) {
      careerRoles = 'Full-Stack Web Developer, React/Node Engineer, Junior SOC/Cloud Associate';
      toolsCovered = 'HTML/Tailwind · JS/TypeScript · React · Node/Express · PostgreSQL · Git & Cloud Deploy';
      startingCtcBand = '₹3.8 – ₹7.0 LPA';
      liveProjectWalkthrough = 'Demonstrate a live deployed student SaaS web app with login, database & GitHub repo (No Demo Class).';
    } else if (/graphic|video|premiere|photoshop|ui|ux|figma|animation|vfx|digital\s*market/i.test(nLow)) {
      careerRoles = 'Performance Marketer, UI/UX Product Designer, Motion & Video Editor';
      toolsCovered = 'Photoshop/Illustrator Firefly · Figma Auto-Layout · Premiere Pro · Meta/Google Ads & GA4';
      startingCtcBand = '₹3.0 – ₹5.4 LPA';
      liveProjectWalkthrough = 'Showcase a student Behance brand kit, Figma mobile prototype & live ROAS ad dashboard (No Demo Class).';
    }

    return {
      code,
      name,
      category: cat,
      subCategory: subTag,
      metroFeeRs: metroRs,
      nonMetroFeeRs: nonMetroRs,
      zeroCostEmiAvailable: metroRs >= 10000,
      maxStandardWaiverPct: 15,
      maxFullCashWaiverPct: 20,
      brochureDownloadUrl: brochureCode ? `/api/v70/dl/brochure/${encodeURIComponent(brochureCode)}` : '',
      hasLocked4PageBrochure: Boolean(brochureCode),
      certificateTitle: `${name} — Samyak Internationally Valid Certificate`,
      kycCounselorCard: {
        idealFor: '12th Pass / College Students / Graduates / Working Upskillers',
        careerRoles,
        toolsCovered,
        startingCtcBand,
        counselingWalkthroughNoDemo: liveProjectWalkthrough
      }
    };
  });
}

const ENRICHED_177_COURSES_CACHE_V780 = buildEnriched177LmsCatalogV780();

// ----------------------------------------------------------------------------
// 2. EXPRESS ROUTES MOUNTING
// ----------------------------------------------------------------------------
function mountV780Routes(app, { getPool, samyakV700, v760Engine, v770Engine }) {
  function getViewer(req) {
    const qEmail = cleanStr((req.query && req.query.email) || (req.body && req.body.email) || req.headers['x-samyak-email'] || 'mmittal2000@gmail.com');
    const qReal = cleanStr((req.query && req.query.realEmail) || (req.body && req.body.realEmail) || req.headers['x-samyak-real-email'] || qEmail);
    const qRole = cleanStr((req.query && req.query.viewAsRole) || (req.body && req.body.viewAsRole) || req.headers['x-samyak-view-as-role'] || '');
    return samyakV700.classifyViewerAccessV700(qEmail, qRole, qReal);
  }

  // Cross-Tab Student ID + Mobile Fuzzy Lookup Helper (Resolves PTK-2611-101, PTK-2611-102, PTK-2612-103!)
  function resolveCrossTabStudentForCertV780(queryStr, viewer) {
    const q = cleanLow(queryStr);
    if (!q) return [];
    const hits = [];
    const map46k = (v760Engine && v760Engine.ALL_46K_BY_ID_V760) || new Map();
    for (const st of map46k.values()) {
      if (!branchAllowedForViewer(st.branch, viewer, samyakV700)) continue;
      const blob = cleanLow(`${st.enrolmentId} ${st.studentName} ${st.mobile || ''} ${st.course} ${st.branch}`);
      const numSuffix = q.replace(/^\d{4}-/, '');
      if (blob.includes(q) || (numSuffix.length >= 5 && cleanLow(st.enrolmentId).endsWith(numSuffix))) {
        const mob = cleanStr(st.mobile);
        hits.push({
          enrolmentId: st.enrolmentId,
          studentName: st.studentName,
          branch: st.branch,
          course: st.course,
          totalFeeRs: st.totalFeeRs,
          paidFeeRs: st.paidFeeRs,
          balanceDueRs: st.balanceDueRs,
          mobileMasked: mob.length >= 4 ? `••••••${mob.slice(-4)}` : '••••••0000',
          faculty: STATE_V780.assignedFacultyOverrides[st.enrolmentId] || st.faculty || 'Assigned',
          sourceWorkbookTab: /^2[0-4]/.test(st.enrolmentId) ? '46,538 Lifetime Archive Registry' : 'Admissions-2026 Unified Cross-Tab (Samyak / Distance / English / RS-CIT)',
          certEligibleZeroDue: Number(st.balanceDueRs || 0) <= 0,
          ...(() => {
            try {
              const v930 = require('./samyak_v930_franchise_complete_portal_issues_engine');
              return v930.evaluateDualCertGateForStudentV930(st);
            } catch (_e) {
              return { fullFeePaidZeroDue: Number(st.balanceDueRs || 0) <= 0, courseCompletedOrFastTrack: /^2[0-5]/.test(String(st.enrolmentId || '')), certDualGateApproved: Number(st.balanceDueRs || 0) <= 0 };
            }
          })()
        });
        if (hits.length >= 20) break;
      }
    }
    return hits;
  }

  // ==========================================================================
  // A. PILLAR 1: COMPLETE FRANCHISE & PARTNER SUITE (HQ + PARTNER SELF-PORTAL)
  // ==========================================================================
  // Eager boot + 60s multi-instance PostgreSQL branch status override sync across all Cloud Run containers
  setTimeout(() => {
    const pBoot = typeof getPool === 'function' ? getPool() : null;
    if (pBoot) ensureV780Tables(pBoot).then(() => refreshBranchOverridesFromPgV1000(pBoot)).catch(() => {});
  }, 500).unref();
  setInterval(() => {
    const pTick = typeof getPool === 'function' ? getPool() : null;
    if (pTick) refreshBranchOverridesFromPgV1000(pTick).catch(() => {});
  }, 60 * 1000).unref();

  app.get('/api/v78/franchise-suite', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV780Tables(pool);
    const viewer = getViewer(req);

    const masterAcl = resolveBranchMasterAclV856(viewer);
    const isHqFranchiseAuthorized = Boolean(
      viewer.isEffectiveCmd || viewer.isSubAdmin || viewer.isFranchiseTeam || viewer.isAccounts || masterAcl.canEdit
    );
    if (!MASTER_SYNC_RUNTIME_V856.inboundPollStarted && typeof global.__SAMYAK_UPSTREAM_GAS_RPC === 'function') {
      MASTER_SYNC_RUNTIME_V856.inboundPollStarted = true;
      setInterval(() => {
        if (MASTER_SYNC_RUNTIME_V856.syncAuthorityMode === 'TWO_WAY_SYNC') {
          pullInboundFromMasterSheetV856(pool, 'mmittal2000@gmail.com').catch(() => {});
        }
      }, 10 * 60 * 1000).unref();
    }
    if (!isHqFranchiseAuthorized && !viewer.isPartner) {
      return res.status(403).json({
        ok: false,
        error: 'Franchise & Partner Suite is restricted to Franchise Team, Accounts, Sub-Admin, CMD, or your isolated Partner Center Portal.'
      });
    }

    const onbAcl = resolveStrictOnboardingAclV780(viewer);
    const fp = seedV780.franchiseAndPartners || {};
    const allLedgers = Array.isArray(seedPartnerLedgers.partners) ? seedPartnerLedgers.partners : [];
    const allMaster = Array.isArray(fp.partnerMaster) ? fp.partnerMaster : [];

    // Filter strictly to allowed branch(es) for Partners AND Partner-Scoped Franchise Sales & Support (Excl. Brand-Owned & Arpita's 4 JV)!
    const _branchScoped780 = Boolean(viewer.isPartner || viewer.isFranchisePartnerScoped);
    const _isArpitaRow780 = (br) => /gurugram.*(sector[\s-]*14|badshahpur)|delhi.*dwarka|dehradun.*dharampur/i.test(cleanLow(br));
    const _allow780 = (br) => {
      if (!_branchScoped780) return true;
      if (viewer.isFranchisePartnerScoped && _isArpitaRow780(br)) return false;
      return branchAllowedForViewer(br, viewer, samyakV700);
    };
    const lifecycleFilter = cleanStr(req.query.branchLifecycle || 'ALL').toUpperCase();
    const scopedMasterBase = _branchScoped780
      ? allMaster.filter(r => _allow780(r['System Branch Code'] || r['Branch']))
      : allMaster;
    const activeMasterCount = scopedMasterBase.filter(r => !r.simBillingStopped && !/closed|hold/i.test(cleanStr(r['Current Status'] || ''))).length;
    const inactiveMasterCount = scopedMasterBase.length - activeMasterCount;
    const visibleMaster = lifecycleFilter === 'ACTIVE'
      ? scopedMasterBase.filter(r => !r.simBillingStopped && !/closed|hold/i.test(cleanStr(r['Current Status'] || '')))
      : (lifecycleFilter === 'INACTIVE'
        ? scopedMasterBase.filter(r => r.simBillingStopped || /closed|hold/i.test(cleanStr(r['Current Status'] || '')))
        : scopedMasterBase);

    const visibleLedgers = _branchScoped780
      ? allLedgers.filter(p => _allow780(p.branch || p.branchCode))
      : allLedgers;

    const visibleTickets = STATE_V780.partnerTickets.filter(t => _allow780(t.Branch || t.branch));
    const visibleMoms = STATE_V780.partnerMoms.filter(m => _allow780(m.Branch || m.branch));
    const visibleMeetings = STATE_V780.partnerMeetings.filter(m => _allow780(m.branch));
    const visibleRoyaltyPayments = STATE_V780.royaltyPayments.filter(r => _allow780(r.branch));

    const certLookupQ = cleanStr(req.query.certLookupQ || '');
    const certLookupHits = certLookupQ ? resolveCrossTabStudentForCertV780(certLookupQ, viewer) : [];

    const exactClosedCount = allMaster.filter(r => cleanLow(r['Current Status']) === 'closed').length;
    const allSimStoppedCount = allMaster.filter(r => r.simBillingStopped).length;
    const holdOr75Count = allMaster.filter(r => r.hoHiringPaused && !r.simBillingStopped).length;

    return res.json({
      ok: true,
      version: 'v7.8.0-FRANCHISE-PARTNER-COMPLETE',
      mode: viewer.isPartner ? 'PARTNER_SELF_PORTAL_ISOLATED' : 'HQ_NETWORK_FRANCHISE_OS',
      helplines: {
        franchise: '74138.50777 & 74138.10777',
        student: '9.105.106.105'
      },
      onboardingAcl: onbAcl,
      branchMasterAcl: masterAcl,
      canManageBranchStatus: masterAcl.canEdit,
      masterSyncState: !viewer.isPartner ? {
        syncAuthorityMode: MASTER_SYNC_RUNTIME_V856.syncAuthorityMode,
        syncModeLabel: MASTER_SYNC_RUNTIME_V856.syncAuthorityMode === 'PORTAL_PRIMARY_MASTER'
          ? '👑 Portal-Primary Mode (Portal = Main Source · Auto 1-Way Backup to Sheets)'
          : '⇄ 2-Way Live Sync Active (Portal ↔ Samyak_Partner_masterdata + Auto-Mirror to Secondary Sheets)',
        tulsiHandoverToArpitaActive: Boolean(MASTER_SYNC_RUNTIME_V856.tulsiHandoverToArpitaActive),
        arpitaSupportRule: MASTER_SYNC_RUNTIME_V856.tulsiHandoverToArpitaActive
          ? 'Arpita Johary (Tulsi Handover Active · Shilpa Excluded)'
          : 'Tulsi Jha (Auto-Handover to Arpita Johary on exit · Shilpa Excluded)',
        lastInboundSheetPullAtIst: MASTER_SYNC_RUNTIME_V856.lastInboundSheetPullAtIst,
        lastOutboundSheetPushAtIst: MASTER_SYNC_RUNTIME_V856.lastOutboundSheetPushAtIst,
        primaryMasterSheetUrl: 'https://docs.google.com/spreadsheets/d/11mH7eiAvLHWObZyOCeKGHm2dXO-tsJTHyzEeUflgb9M/edit',
        authorizedEditors: ['Manish Mittal (CMD)', 'Admins & Sub-Admins', 'Dev Rathore', 'Girish Goyal']
      } : null,
      policiesApplied: {
        royaltyEarlyPayRule: '11% strictly when paid on/before 3rd of month; 15% from 4th onward on verified ex-GST / ex-exam receipts',
        royaltyAlertsSchedule: '25th Projected Royalty Alert + 1st Final Statement via WhatsApp/Email with Razorpay Link',
        hoHiringPausedOnHoldAnd75Pct: true,
        minimumOptOutFloorPct: 7.5,
        simBilling354StoppedOnClosedCenters: true,
        exactClosedCentersCount: exactClosedCount,
        totalSimStoppedInactiveOrClosed: allSimStoppedCount,
        monthlySimSavedRs: exactClosedCount * 354,
        strictNoDemoRule: true
      },
      kpis: {
        totalPartnerAgreements: viewer.isPartner ? visibleLedgers.length : 116,
        activeOperatingCenters: viewer.isPartner ? visibleMaster.filter(r => !r.simBillingStopped).length : 74,
        holdOr75HiringPausedCount: viewer.isPartner ? visibleMaster.filter(r => r.hoHiringPaused && !r.simBillingStopped).length : holdOr75Count,
        closedSimStoppedCount: viewer.isPartner ? 0 : exactClosedCount,
        openPartnerTicketsCount: visibleTickets.filter(t => !/resolved|closed/i.test(cleanStr(t.Status || t.status || 'OPEN'))).length,
        savedPartnerMomsCount: visibleMoms.length,
        onboardingDealsCount: onbAcl.canView ? STATE_V780.onboardingDeals.length : 0
      },
      branchLifecycleFilter: { active: lifecycleFilter, totalCount: scopedMasterBase.length, activeBranchesCount: activeMasterCount, inactiveBranchesCount: inactiveMasterCount },
      partnerMaster: visibleMaster,
      brandOwnedMaster: ((viewer.isEffectiveCmd || viewer.isSubAdmin) && !viewer.isPartner && !viewer.isFranchisePartnerScoped)
        ? BRAND_OWNED_MASTER_V999
        : [],
      unifiedAllBranchesMaster: ((viewer.isEffectiveCmd || viewer.isSubAdmin) && !viewer.isPartner && !viewer.isFranchisePartnerScoped)
        ? BRAND_OWNED_MASTER_V999.concat(visibleMaster.map(r => Object.assign({}, r, { isBrandOwnedMasterRow: false, segmentCategory: 'PARTNER_OR_JV' })))
        : visibleMaster,
      partnerLedgers: visibleLedgers.slice(0, 120),
      royaltyScheduleBanner: {
        projectedAlertDay: '25th of Every Month (Auto-Projected Royalty Preview)',
        finalStatementDay: '1st of Every Month (Final Verified Student Receipts Statement)',
        earlyPayDeadline: '3rd of Every Month 11:59 PM IST for 11% Early-Pay Slab (15% from 4th)'
      },
      royaltyPayments: visibleRoyaltyPayments,
      partnerTickets: visibleTickets,
      partnerMoms: visibleMoms,
      partnerMeetings: visibleMeetings,
      certLookupHits,
      partnerCounselorOnboarding: (fp.partnerCounselorOnboardingModules || []).map(m => ({
        ...m,
        completed: Boolean(STATE_V780.partnerCounselorCompletions[`${(viewer.allowedBranches && viewer.allowedBranches[0]) || 'HQ'}|${m.step}`])
      })),
      faqsBilingual34: seedFranV48.faqs || [],
      zeroAdmission7DayDiagnostic: seedFranV48.zeroAdm || [],
      // Strictly gate Onboarding Intel & Partner Data Governance away from unauthorized roles/Partners!
      onboardingIntel: (!viewer.isPartner && onbAcl.canView) ? {
        accessMode: onbAcl.mode,
        canEdit: onbAcl.canEdit,
        deals: STATE_V780.onboardingDeals,
        checklistSchema38: seedFranV48.checklistSchema || [],
        driveEstampVaultCount: Object.keys(seedFranV48.driveVault || {}).length
      } : null,
      partnerDataGovernance: !viewer.isPartner ? {
        reviewQueue16: fp.partnerDataReviewQueue || [],
        healthChecks10: fp.partnerHealthChecks || []
      } : null,
      // Strictly CMD-Only Unit Economics P&L (0 leakage to other 382 accounts!)
      cmdOnlyUnitPnl: viewer.isEffectiveCmd ? {
        monthlyNetCombinedRs: 0,
        salesEngineNetRs: 0,
        salesInflowRs: 0,
        salesSpendRs: 0,
        supportEngineNetRs: 0,
        supportInflowRs: 0,
        supportSpendRs: 0,
        models: ['FOFO Unit Franchise (₹13–15L CAPEX · 15%/11% Royalty)', 'FOCO Managed @ 21% Gross', 'Equal-Partner NCR Cluster', 'Master Franchise (₹75L)']
      } : null
    });
  });

  app.post('/api/v78/franchise-suite/act', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV780Tables(pool);
    const viewer = getViewer(req);
    const body = req.body || {};
    const action = cleanStr(body.action).toUpperCase();
    const dry = Boolean(body.sanityDryRun);

    // 1. Date-Driven Royalty Calculation & Payment Confirmation (11% <= 3rd vs 15% >= 4th)
    if (action === 'CALCULATE_OR_RECORD_ROYALTY') {
      const branch = cleanStr(body.branch || (viewer.allowedBranches && viewer.allowedBranches[0]) || '');
      if (viewer.isPartner && !branchAllowedForViewer(branch, viewer, samyakV700)) {
        return res.status(403).json({ ok: false, error: 'Partners can only compute or confirm royalty for their own assigned center.' });
      }
      const pol = evaluatePartnerCenterPolicyV780(branch);
      const calc = computeDateDrivenRoyaltyV780({
        verifiedExGstCollectionRs: body.verifiedExGstCollectionRs,
        paidDateStr: body.paidDate || new Date(Date.now() + 19800000).toISOString().slice(0, 10),
        centerStatus: pol.status
      });
      if (body.recordPayment && cleanStr(body.utrOrRazorpayId)) {
        const rec = {
          paymentId: `ROY-PAY-${Date.now().toString().slice(-6)}`,
          branch,
          monthKey: cleanStr(body.monthKey || '2026-11'),
          paidDate: cleanStr(body.paidDate || '2026-12-07'),
          paidDayOfMonth: calc.paidDayOfMonth,
          verifiedExGstCollectionRs: calc.baseExGstRs,
          appliedSlabPct: calc.appliedPct,
          royaltyDueRs: calc.royaltyRs,
          paidRs: Number(body.paidRs || calc.royaltyRs),
          utrOrRazorpayId: cleanStr(body.utrOrRazorpayId),
          status: calc.isEarlyBy3rd ? 'VERIFIED_11PCT_EARLY_PAY' : 'VERIFIED_15PCT_STANDARD'
        };
        if (!dry) STATE_V780.royaltyPayments.unshift(rec);
        logMutationV780(pool, 'FRANCHISE', action, branch, viewer.email, rec, dry);
        return res.json({ ok: true, calculation: calc, recordedPayment: rec });
      }
      return res.json({ ok: true, calculation: calc, centerPolicy: pol });
    }

    // 2. Partner Connect Support Ticket / Dept Routing / Cert Fast-Track Resolution
    if (action === 'RAISE_PARTNER_TICKET') {
      const branch = cleanStr(body.branch || (viewer.allowedBranches && viewer.allowedBranches[0]) || 'Partner Center');
      if (viewer.isPartner && !branchAllowedForViewer(branch, viewer, samyakV700)) {
        return res.status(403).json({ ok: false, error: 'Partners can only raise tickets for their own center.' });
      }
      const cat = cleanStr(body.category || 'Certificates & Exams');
      const routedDept = /cert|exam/i.test(cat) ? 'EXAMS_DESK' : (/royalty|ledger|account|gst/i.test(cat) ? 'ACCOUNTS' : (/trainer|faculty|hiring/i.test(cat) ? 'HIRING' : 'FRANCHISE_SUPPORT'));
      const tkt = {
        Ticket_ID: `PTK-2612-${Math.floor(200 + Math.random() * 790)}`,
        Created_IST: nowIstStr(),
        Branch: branch,
        Pain_Category: cat,
        Routed_Department: routedDept,
        Priority: cleanStr(body.priority || 'High'),
        SLA_Hours: '24',
        Subject: cleanStr(body.subject || 'Partner Support Request'),
        Description: cleanStr(body.description || ''),
        Raised_By: viewer.displayName || viewer.email,
        Status: 'OPEN_ROUTED'
      };
      if (!dry) STATE_V780.partnerTickets.unshift(tkt);
      logMutationV780(pool, 'FRANCHISE', action, branch, viewer.email, tkt, dry);
      return res.json({ ok: true, ticket: tkt, routedDepartment: routedDept });
    }

    if (action === 'RESOLVE_PARTNER_TICKET') {
      if (viewer.isPartner) return res.status(403).json({ ok: false, error: 'HQ Support / Department Reviewer closes routed tickets.' });
      const tid = cleanStr(body.ticketId);
      const hit = STATE_V780.partnerTickets.find(t => (t.Ticket_ID || t.ticketId) === tid);
      if (!hit) return res.status(404).json({ ok: false, error: 'Ticket not found.' });
      if (!dry) {
        hit.Status = 'RESOLVED';
        hit.Resolution_Note = cleanStr(body.resolutionNote || `Resolved by ${viewer.displayName}`);
        hit.Resolved_At_IST = nowIstStr();
      }
      return res.json({ ok: true, ticket: hit });
    }

    // 3. COO Partner Meeting Scheduler & Saved MoM / Transcript Vault
    if (action === 'SAVE_PARTNER_MOM_OR_MEETING') {
      const branch = cleanStr(body.branch || (viewer.allowedBranches && viewer.allowedBranches[0]) || '');
      if (viewer.isPartner && body.recordType === 'MOM') {
        return res.status(403).json({ ok: false, error: 'Support Manager records official MoM; Partners can request/schedule meetings.' });
      }
      if (body.recordType === 'MEETING_REQUEST') {
        const mtg = {
          meetingId: `MTG-2612-${Math.floor(300 + Math.random() * 690)}`,
          createdAtIst: nowIstStr(),
          branch,
          requestedBy: viewer.displayName || viewer.email,
          withPerson: cleanStr(body.withPerson || 'Partner Support Manager'),
          topic: cleanStr(body.topic || 'Monthly Growth & Academic Review'),
          scheduledFor: cleanStr(body.scheduledFor || 'Next Available Slot'),
          status: 'REQUESTED'
        };
        if (!dry) STATE_V780.partnerMeetings.unshift(mtg);
        return res.json({ ok: true, meeting: mtg });
      }
      const mom = {
        MOM_ID: `MOM-2612-${Math.floor(100 + Math.random() * 890)}`,
        Meeting_Date: new Date(Date.now() + 19800000).toISOString().slice(0, 10),
        Branch: branch,
        Meeting_Type: cleanStr(body.meetingType || 'Portal Support Review (MoM + Transcript)'),
        Support_Incharge: viewer.displayName || viewer.email,
        Attendees: cleanStr(body.attendees || 'Partner Owner & HQ Support Manager'),
        Points_Discussed: cleanStr(body.pointsDiscussed || ''),
        Action_Items: cleanStr(body.actionItems || '')
      };
      if (!dry) STATE_V780.partnerMoms.unshift(mom);
      logMutationV780(pool, 'FRANCHISE', action, branch, viewer.email, mom, dry);
      return res.json({ ok: true, mom });
    }

    // 4. Partner Counselor 6-Day Onboarding Completion Toggle
    if (action === 'COMPLETE_PARTNER_COUNSELOR_STEP') {
      const br = cleanStr(body.branch || (viewer.allowedBranches && viewer.allowedBranches[0]) || 'HQ');
      const step = Number(body.step || 1);
      if (!dry) STATE_V780.partnerCounselorCompletions[`${br}|${step}`] = true;
      return res.json({ ok: true, branch: br, step, completed: true });
    }

    // 5. STRICT TWO-PHASE FRANCHISE ONBOARDING MUTATIONS (CMD, Dev Rathore & Komal Rathore ONLY! Girish = 403 View-Only!)
    if (['SAVE_ONBOARDING_DEAL', 'TOGGLE_CHECKLIST_38', 'GO_LIVE_STUDENT_PORTAL'].includes(action)) {
      const onbAcl = resolveStrictOnboardingAclV780(viewer);
      if (!onbAcl.canEdit) {
        return res.status(403).json({
          ok: false,
          accessMode: onbAcl.mode,
          error: onbAcl.mode === 'VIEW_ONLY'
            ? 'View-Only Access: Franchise Onboarding checklists are editable exclusively by Manish Mittal (CMD), Dev Rathore, and Komal Rathore.'
            : 'Access Denied: Franchise Onboarding Intel is restricted to CMD, Dev Rathore, and Komal Rathore.'
        });
      }
      if (action === 'SAVE_ONBOARDING_DEAL') {
        const deal = {
          id: cleanStr(body.id) || `ONB-2026-${Math.floor(300 + Math.random() * 690)}`,
          branchCode: cleanStr(body.branchCode),
          partnerName: cleanStr(body.partnerName || 'Franchise Partner'),
          gmail: cleanLow(body.gmail || ''),
          pin: cleanStr(body.pin || '302001'),
          feeTier: cleanStr(body.feeTier || 'Non-Metro'),
          totalContracted: Number(body.totalContracted || 750000),
          paidAmt: Number(body.paidAmt || 0),
          phase: Number(body.paidAmt || 0) >= Number(body.totalContracted || 750000) ? 'PHASE_2_PRE_INAUGURATION_38PT' : 'PHASE_1_LOI_INTAKE',
          checks: body.checks || {},
          isLiveInStudentPortal: false
        };
        if (!deal.branchCode) return res.status(400).json({ ok: false, error: 'Branch Code is required.' });
        if (!dry) STATE_V780.onboardingDeals.unshift(deal);
        logMutationV780(pool, 'FRANCHISE_ONB', action, deal.branchCode, viewer.email, deal, dry);
        return res.json({ ok: true, deal });
      }
      if (action === 'TOGGLE_CHECKLIST_38') {
        const hit = STATE_V780.onboardingDeals.find(d => d.id === cleanStr(body.dealId) || d.branchCode === cleanStr(body.branchCode));
        if (!hit) return res.status(404).json({ ok: false, error: 'Onboarding deal not found.' });
        const code = cleanStr(body.itemCode || 'L5');
        if (!dry) {
          hit.checks = hit.checks || {};
          hit.checks[code] = Boolean(body.checked !== false);
        }
        return res.json({ ok: true, dealId: hit.id, itemCode: code, checked: Boolean(body.checked !== false) });
      }
      if (action === 'GO_LIVE_STUDENT_PORTAL') {
        const hit = STATE_V780.onboardingDeals.find(d => d.id === cleanStr(body.dealId));
        if (!hit) return res.status(404).json({ ok: false, error: 'Onboarding deal not found.' });
        const fullPaid = Number(hit.paidAmt || 0) >= Number(hit.totalContracted || 0);
        if (!fullPaid && !viewer.isEffectiveCmd) {
          return res.status(400).json({ ok: false, error: '100% Sign-Up Fee clearance is required before Phase-2 Student Portal Go-Live.' });
        }
        if (!dry) {
          hit.isLiveInStudentPortal = true;
          hit.liveTimestamp = nowIstStr();
        }
        return res.json({ ok: true, deal: hit, message: `${hit.branchCode} activated across Student Portal!` });
      }
    }

    // 6. v8.5.6 UNIFIED MASTER BRANCH & PARTNER OPERATIONS STUDIO (Editable by CMD, Admins/Sub-Admins, Dev Rathore & Girish Goyal!)
    if (['UPSERT_MASTER_BRANCH_V856', 'UPDATE_BRANCH_STATUS_POLICY', 'PULL_FROM_MASTER_SHEET_V856', 'PUSH_TO_ALL_SHEETS_V856', 'SYNC_SECONDARY_FRANCHISE_SHEETS', 'TOGGLE_TULSI_ARPITA_HANDOVER', 'SET_SYNC_AUTHORITY_MODE_V856'].includes(action)) {
      const masterAcl = resolveBranchMasterAclV856(viewer);
      if (!masterAcl.canEdit) {
        return res.status(403).json({
          ok: false,
          error: 'Unified Branch & Partner Master editing is restricted to Manish Mittal (CMD), Admins/Sub-Admins, Dev Rathore, and Girish Goyal.'
        });
      }

      if (action === 'SET_SYNC_AUTHORITY_MODE_V856') {
        if (!viewer.isEffectiveCmd && !viewer.isSubAdmin) {
          return res.status(403).json({ ok: false, error: 'Switching between 2-Way Sync and Portal-Main Authority is restricted to CMD and Admins.' });
        }
        const nextMode = cleanStr(body.syncAuthorityMode).toUpperCase() === 'PORTAL_PRIMARY_MASTER' ? 'PORTAL_PRIMARY_MASTER' : 'TWO_WAY_SYNC';
        if (!dry) {
          MASTER_SYNC_RUNTIME_V856.syncAuthorityMode = nextMode;
          if (pool) {
            await pool.query(
              `INSERT INTO samyak_v856_master_sync_settings (setting_key, setting_json, updated_at)
               VALUES ('BRANCH_MASTER_SYNC_MODE', $1::jsonb, NOW())
               ON CONFLICT (setting_key) DO UPDATE SET setting_json = EXCLUDED.setting_json, updated_at = NOW()`,
              [JSON.stringify({ syncAuthorityMode: nextMode, tulsiHandoverToArpitaActive: MASTER_SYNC_RUNTIME_V856.tulsiHandoverToArpitaActive, updatedBy: viewer.email })]
            ).catch(() => {});
          }
        }
        return res.json({ ok: true, sanityDryRun: dry, syncAuthorityMode: nextMode });
      }

      if (action === 'PULL_FROM_MASTER_SHEET_V856') {
        if (dry) return res.json({ ok: true, sanityDryRun: true, syncAuthorityMode: MASTER_SYNC_RUNTIME_V856.syncAuthorityMode });
        const pullRes = await pullInboundFromMasterSheetV856(pool, viewer.email);
        return res.json(Object.assign({ syncAuthorityMode: MASTER_SYNC_RUNTIME_V856.syncAuthorityMode }, pullRes));
      }

      if (action === 'TOGGLE_TULSI_ARPITA_HANDOVER' || action === 'PUSH_TO_ALL_SHEETS_V856' || action === 'SYNC_SECONDARY_FRANCHISE_SHEETS') {
        if (action === 'TOGGLE_TULSI_ARPITA_HANDOVER' && !dry) {
          MASTER_SYNC_RUNTIME_V856.tulsiHandoverToArpitaActive = body.handoverToArpita !== undefined
            ? Boolean(body.handoverToArpita)
            : !MASTER_SYNC_RUNTIME_V856.tulsiHandoverToArpitaActive;
          const nextSup = MASTER_SYNC_RUNTIME_V856.tulsiHandoverToArpitaActive ? 'Arpita Johary' : 'Tulsi Jha (Handover: Arpita Johary)';
          const nextState = MASTER_SYNC_RUNTIME_V856.tulsiHandoverToArpitaActive ? 'Tulsi Left' : 'Tulsi Active';
          const pmList = (seedV780.franchiseAndPartners && seedV780.franchiseAndPartners.partnerMaster) || [];
          for (const r of pmList) {
            const bk = cleanLow(r['System Branch Code']);
            if (ALWAYS_ACTIVE_SUPPORT_BRANCHES_V780.has(bk)) {
              r['Dedicated Support Official'] = nextSup;
              r['Tulsi_JV_Support_State'] = nextState;
              r.portalEditedV856 = true;
              if (pool) {
                await pool.query(
                  `INSERT INTO samyak_v780_branch_status_overrides (branch_key, branch_code, payload_json, updated_by, updated_at)
                   VALUES ($1, $2, $3::jsonb, $4, NOW())
                   ON CONFLICT (branch_key) DO UPDATE SET payload_json = EXCLUDED.payload_json, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
                  [bk, r['System Branch Code'], JSON.stringify(r), cleanLow(viewer.email)]
                ).catch(() => {});
              }
            }
          }
          if (pool) {
            await pool.query(
              `INSERT INTO samyak_v856_master_sync_settings (setting_key, setting_json, updated_at)
               VALUES ('BRANCH_MASTER_SYNC_MODE', $1::jsonb, NOW())
               ON CONFLICT (setting_key) DO UPDATE SET setting_json = EXCLUDED.setting_json, updated_at = NOW()`,
              [JSON.stringify({ syncAuthorityMode: MASTER_SYNC_RUNTIME_V856.syncAuthorityMode, tulsiHandoverToArpitaActive: MASTER_SYNC_RUNTIME_V856.tulsiHandoverToArpitaActive, updatedBy: viewer.email })]
            ).catch(() => {});
          }
          rebuildPartnerMasterIndexV856();
        }
        if (!dry && typeof global.__SAMYAK_UPSTREAM_GAS_RPC === 'function') {
          MASTER_SYNC_RUNTIME_V856.lastOutboundSheetPushAtIst = nowIstStr();
          global.__SAMYAK_UPSTREAM_GAS_RPC('fanOutAllSecondarySheetsFromMasterV856', [{ email: viewer.email }, {
            tulsiHandoverToArpitaActive: Boolean(MASTER_SYNC_RUNTIME_V856.tulsiHandoverToArpitaActive),
            triggeredBy: viewer.email
          }]).catch(() => {});
        }
        return res.json({
          ok: true,
          sanityDryRun: dry,
          tulsiHandoverToArpitaActive: Boolean(MASTER_SYNC_RUNTIME_V856.tulsiHandoverToArpitaActive),
          activeArpitaSupportOfficial: MASTER_SYNC_RUNTIME_V856.tulsiHandoverToArpitaActive ? 'Arpita Johary' : 'Tulsi Jha (Handover: Arpita Johary)',
          syncedWorkbooks: [
            'Samyak_Partner_masterdata (SRC-01)',
            'Samyak One Portal Hub (_Partner_Support_Directory · SRC-02)',
            'Samyak Partner Branches (_Master_Sync_SRC01 + Partner_Master_Data + Master_Branches · SRC-04)',
            'Franchise Operations & Support (_Master_Sync_SRC01 + Support Reference + Master Data · SRC-05)'
          ]
        });
      }

      // Full Master Sheet Row Create / Edit (UPSERT_MASTER_BRANCH_V856 & UPDATE_BRANCH_STATUS_POLICY)
      const rawBranch = cleanStr(body.branchCode || body.branch);
      if (!rawBranch) {
        return res.status(400).json({ ok: false, error: 'Enter a valid System Branch Code (e.g. ST - City - Area).' });
      }
      const bKey = cleanLow(rawBranch);
      const pmList = (seedV780.franchiseAndPartners && seedV780.franchiseAndPartners.partnerMaster) || [];
      const existingBo = BRAND_OWNED_MASTER_BY_KEY_V999.get(bKey) || null;
      const isBoTarget = Boolean(existingBo || /self[\s-]*own|brand[\s-]*owned/i.test(cleanStr(body.branchType || '')));
      if (isBoTarget && !(viewer.isEffectiveCmd || viewer.isSubAdmin)) {
        return res.status(403).json({
          ok: false,
          error: 'Brand-Owned corporate center statuses can only be modified by CMD or Corporate Sub-Admins.'
        });
      }
      const existing = existingBo || pmList.find(x => cleanLow(x['System Branch Code']) === bKey) || PARTNER_MASTER_BY_BRANCH_V780.get(bKey) || null;
      const reqStatus = cleanStr(body.currentStatus || body.status || (existing && existing['Current Status']) || (isBoTarget ? 'Active (Brand-Owned)' : 'Active 15%'));
      const reqStatusLow = cleanLow(reqStatus);
      const isArpita4 = !isBoTarget && ALWAYS_ACTIVE_SUPPORT_BRANCHES_V780.has(bKey);
      const isCanonicalLocked = !isBoTarget && (isArpita4 || Boolean(existing && existing.alwaysActiveSupportLocked && existing.cmdForceUnlocked !== true));
      const wantsLock = body.alwaysActiveSupportLocked !== undefined ? Boolean(body.alwaysActiveSupportLocked) : isCanonicalLocked;
      const isDowngradeAttempt = reqStatusLow.includes('hold') || reqStatusLow.includes('closed') || reqStatusLow.includes('7.5') || reqStatusLow.includes('inactive') || wantsLock === false;

      if (isCanonicalLocked && isDowngradeAttempt && !(viewer.isEffectiveCmd && body.cmdForceUnlock === true)) {
        return res.status(400).json({
          ok: false,
          lockedAlwaysActive: true,
          error: `${rawBranch} is locked as Always Active & Eligible for Full Support. Only CMD with explicit Force-Unlock can remove this protection.`
        });
      }

      if (isArpita4 && cleanStr(body.supportOfficial) && /shilpa/i.test(cleanStr(body.supportOfficial)) && !(viewer.isEffectiveCmd && body.cmdAllowShilpaOverride === true)) {
        return res.status(400).json({
          ok: false,
          error: 'CMD Policy: Support for Arpita Johary\'s 4 branches is handled by Tulsi Jha (and Arpita Johary when Tulsi leaves), not Shilpa Goyal.'
        });
      }

      const finalLocked = isBoTarget ? false : ((viewer.isEffectiveCmd && body.cmdForceUnlock === true) ? Boolean(body.alwaysActiveSupportLocked) : (isCanonicalLocked || Boolean(body.alwaysActiveSupportLocked)));
      const derived = derivePolicyFlagsFromStatusV856(reqStatus, finalLocked, isBoTarget);
      let resolvedSup = cleanStr(body.supportOfficial !== undefined ? body.supportOfficial : ((existing && existing['Dedicated Support Official']) || ''));
      if (isArpita4 && (!resolvedSup || /shilpa/i.test(resolvedSup))) {
        resolvedSup = MASTER_SYNC_RUNTIME_V856.tulsiHandoverToArpitaActive ? 'Arpita Johary' : 'Tulsi Jha (Handover: Arpita Johary)';
      }

      const parts = rawBranch.split('-').map(s => s.trim());
      const updatedRow = Object.assign({}, existing || {}, {
        'System Branch Code': (existing && cleanStr(existing['System Branch Code'])) || rawBranch,
        'Current Status': derived.currentStatus,
        'Branch Name': cleanStr(body.branchShortName !== undefined ? body.branchShortName : ((existing && (existing['Branch Name'] || existing['Branch Name '])) || parts[2] || rawBranch)),
        City: cleanStr(body.city !== undefined ? body.city : ((existing && existing.City) || parts[1] || '')),
        State: cleanStr(body.state !== undefined ? body.state : ((existing && existing.State) || parts[0] || '')),
        'Secondary_Status': cleanStr(body.secondaryStatus) || derived.secondaryStatus,
        'Partner Contact Person': cleanStr(body.partnerName !== undefined ? body.partnerName : ((existing && existing['Partner Contact Person']) || '')),
        'Contact Number': cleanStr(body.partnerPhone !== undefined ? body.partnerPhone : ((existing && existing['Contact Number']) || '')),
        'Branch Number': cleanStr(body.branchSimNumber !== undefined ? body.branchSimNumber : ((existing && existing['Branch Number']) || '')),
        'Mail_ID': cleanLow(body.partnerEmail !== undefined ? body.partnerEmail : ((existing && existing['Mail_ID']) || '')),
        Type: cleanStr(body.branchType !== undefined ? body.branchType : ((existing && existing.Type) || (isBoTarget ? 'Self-Own (Brand-Owned)' : (isArpita4 ? 'Equal-Partner (50:50 JV)' : 'Franchise')))),
        isBrandOwnedMasterRow: isBoTarget,
        segmentCategory: isBoTarget ? 'BRAND_OWNED' : 'PARTNER_OR_JV',
        'Complete adddress of Branch': cleanStr(body.address !== undefined ? body.address : ((existing && existing['Complete adddress of Branch']) || '')),
        'Dedicated Support Official': resolvedSup,
        'Handover_Backup_Official': cleanStr(body.handoverBackupOfficial !== undefined ? body.handoverBackupOfficial : ((existing && existing['Handover_Backup_Official']) || (isArpita4 ? 'Arpita Johary' : ''))),
        'Inauguration Date': cleanStr(body.inaugurationDate !== undefined ? body.inaugurationDate : ((existing && existing['Inauguration Date']) || '')),
        'Inauguration Status': cleanStr(body.inaugurationStatus !== undefined ? body.inaugurationStatus : ((existing && existing['Inauguration Status']) || 'Inaugurated')),
        'Geo Location': cleanStr(body.geoLocation !== undefined ? body.geoLocation : ((existing && existing['Geo Location']) || '')),
        'Last Royalty Paid Date': cleanStr(body.lastRoyaltyPaidDate !== undefined ? body.lastRoyaltyPaidDate : ((existing && existing['Last Royalty Paid Date']) || '')),
        'Last Payment recd': cleanStr(body.lastPaymentRecd !== undefined ? body.lastPaymentRecd : ((existing && existing['Last Payment recd']) || '')),
        'SIM Blocked': cleanStr(body.simBlocked) || derived.simBlockedText,
        'Support_Eligibility': finalLocked ? 'Always Active & Eligible — Full Support' : (cleanStr(body.supportEligibility) || derived.supportEligibility),
        alwaysActiveSupportLocked: finalLocked,
        cmdForceUnlocked: (viewer.isEffectiveCmd && body.cmdForceUnlock === true && !finalLocked) ? true : false,
        hoHiringPaused: derived.hoHiringPaused,
        simBillingStopped: derived.simBillingStopped,
        monthlySimSavedRs: derived.monthlySimSavedRs,
        admissionsBlocked: derived.admissionsBlocked,
        royaltyRule: derived.royaltyRule,
        statusRemark: cleanStr(body.remarks !== undefined ? body.remarks : ((existing && existing.statusRemark) || '')),
        lastUpdatedBy: viewer.displayName || viewer.email,
        lastUpdatedByEmail: viewer.email,
        lastUpdatedAtIst: nowIstStr(),
        portalEditedV856: true
      });

      if (!dry) {
        const uKey = cleanLow(updatedRow['System Branch Code']);
        if (isBoTarget) {
          const boIdx = BRAND_OWNED_MASTER_V999.findIndex(x => cleanLow(x['System Branch Code']) === uKey);
          if (boIdx >= 0) BRAND_OWNED_MASTER_V999[boIdx] = updatedRow;
          else BRAND_OWNED_MASTER_V999.push(updatedRow);
          BRAND_OWNED_MASTER_BY_KEY_V999.set(uKey, updatedRow);
        } else {
          const idx = pmList.findIndex(x => cleanLow(x['System Branch Code']) === uKey);
          if (idx >= 0) pmList[idx] = updatedRow;
          else pmList.push(updatedRow);
          rebuildPartnerMasterIndexV856();
        }
        syncGlobalBranchOverrideV999(updatedRow);

        if (pool) {
          await pool.query(
            `INSERT INTO samyak_v780_branch_status_overrides (branch_key, branch_code, payload_json, updated_by, updated_at)
             VALUES ($1, $2, $3::jsonb, $4, NOW())
             ON CONFLICT (branch_key) DO UPDATE
               SET branch_code = EXCLUDED.branch_code,
                   payload_json = EXCLUDED.payload_json,
                   updated_by = EXCLUDED.updated_by,
                   updated_at = NOW()`,
            [cleanLow(updatedRow['System Branch Code']), updatedRow['System Branch Code'], JSON.stringify(updatedRow), cleanLow(viewer.email)]
          ).catch(() => {});
        }
        logMutationV780(pool, 'FRANCHISE_MASTER_OS_V856', action, updatedRow['System Branch Code'], viewer.email, updatedRow, false);

        if (typeof global.__SAMYAK_UPSTREAM_GAS_RPC === 'function') {
          MASTER_SYNC_RUNTIME_V856.lastOutboundSheetPushAtIst = updatedRow.lastUpdatedAtIst;
          global.__SAMYAK_UPSTREAM_GAS_RPC('syncBranchMasterStatusV856', [{ email: viewer.email }, {
            row: updatedRow,
            branchCode: updatedRow['System Branch Code'],
            currentStatus: updatedRow['Current Status'],
            secondaryStatus: updatedRow['Secondary_Status'],
            supportEligibility: updatedRow['Support_Eligibility'],
            alwaysActiveSupportLocked: Boolean(updatedRow.alwaysActiveSupportLocked),
            supportOfficial: updatedRow['Dedicated Support Official'],
            handoverBackupOfficial: updatedRow['Handover_Backup_Official'] || '',
            simBlocked: updatedRow['SIM Blocked'],
            partnerName: updatedRow['Partner Contact Person'] || '',
            partnerEmail: updatedRow['Mail_ID'] || '',
            partnerPhone: updatedRow['Contact Number'] || '',
            branchSimNumber: updatedRow['Branch Number'] || '',
            branchShortName: updatedRow['Branch Name'] || '',
            city: updatedRow.City || '',
            state: updatedRow.State || '',
            branchType: updatedRow.Type || 'Franchise',
            address: updatedRow['Complete adddress of Branch'] || '',
            inaugurationDate: updatedRow['Inauguration Date'] || '',
            inaugurationStatus: updatedRow['Inauguration Status'] || 'Inaugurated',
            geoLocation: updatedRow['Geo Location'] || '',
            remarks: updatedRow.statusRemark || '',
            updatedBy: viewer.email,
            updatedAtIst: updatedRow.lastUpdatedAtIst
          }]).catch(() => {});
        }
      }

      return res.json({
        ok: true,
        sanityDryRun: dry,
        updatedBranch: updatedRow,
        effectivePolicy: dry ? derivePolicyFlagsFromStatusV856(reqStatus, finalLocked) : evaluatePartnerCenterPolicyV780(updatedRow['System Branch Code']),
        syncAuthorityMode: MASTER_SYNC_RUNTIME_V856.syncAuthorityMode,
        syncedTargets: ['Cloud_SQL_samyak_v780_branch_status_overrides', 'Samyak_Partner_masterdata_SRC01', 'Samyak_One_Portal_Hub_SRC02', 'Samyak_Partner_Branches_SRC04', 'Franchise_Operations_And_Support_SRC05']
      });
    }

    return res.status(400).json({ ok: false, error: `Unsupported franchise action: ${action}` });
  });

  // ==========================================================================
  // B. PILLAR 2: HR, PAYROLL (5 LATES = 1 ABSENT), ONBOARDING & HIRING SLA
  // ==========================================================================
  app.get('/api/v78/hr-payroll-suite', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV780Tables(pool);
    const viewer = getViewer(req);

    if (viewer.isPartner) {
      return res.status(403).json({
        ok: false,
        error: 'Samyak Corporate HR & Payroll is strictly isolated from external Partner accounts.'
      });
    }

    const canWrite = canWriteHrPayrollV780(viewer);
    const showSal = Boolean(viewer.canSeeSalaryFigures); // Strictly CMD Only!
    const emLow = cleanLow(viewer.email);
    const isHrOrLeadershipViewer = Boolean(
      viewer.isEffectiveCmd || viewer.isSubAdmin || viewer.isAccounts || viewer.isHiringTeam || emLow === 'rklodi95@gmail.com'
    );

    const rawPayroll = (samyakV820Hr && samyakV820Hr.STATE_V820 && samyakV820Hr.STATE_V820.payrollNov26 && samyakV820Hr.STATE_V820.payrollNov26.length)
      ? samyakV820Hr.STATE_V820.payrollNov26
      : (Array.isArray(seedHrV660.payrollNov26) ? seedHrV660.payrollNov26 : []);

    // Complete untruncated payroll rows from Centralized Master & Salary-2026 (zero fake 18500 or i%7 defaults!)
    const computedRows = rawPayroll.map((r, i) => {
      const base = r.baseSalaryRs != null ? Number(r.baseSalaryRs) : 0;
      const pres = Number(r.presentDays != null ? r.presentDays : 0);
      const lates = Number(r.latesCount != null ? r.latesCount : 0);
      const calc = computePayrollRowV780({
        baseSalaryRs: base,
        monthDays: 30,
        maxSundays: 5,
        presentDays: pres,
        latesCount: lates,
        incentiveRs: Number(r.incentiveRs || 0),
        petrolRs: Number(r.petrolRs || 0),
        advanceDedRs: Number(r.advanceDedRs || 0),
        pfEsiDedRs: Number(r.pfEsiDedRs || 0)
      });
      const br = cleanStr(r.branch || r.homeBranch || 'RJ - Jaipur - Corporate Office');
      return {
        empCode: cleanStr(r.empCode || `SMYK${String(1001 + i)}`),
        fullName: cleanStr(r.fullName || r.name || 'Staff Member'),
        email: cleanLow(r.email || ''),
        role: cleanStr(r.role || 'Staff'),
        branch: br,
        payrollPool: /dwarka|sector[\s-]*14|badshahpur|dehradun/i.test(br) ? 'NCR Partner Pool' : 'Samyak Main Pool',
        presentDays: calc.presentDays,
        paidOffs: calc.paidOffs,
        latesCount: calc.latesCount,
        latePenaltyDays: calc.latePenaltyDays,
        effectivePayableDays: calc.effectivePayableDays,
        baseSalaryRs: showSal ? base : null,
        earnedGrossRs: showSal ? calc.earnedGrossRs : null,
        netPayableRs: showSal ? calc.netPayableRs : null
      };
    });

    const isRakeshBoOnly780 = (emLow === 'rklodi95@gmail.com');
    const visibleRows = isHrOrLeadershipViewer
      ? (isRakeshBoOnly780
          ? computedRows.filter(r => r.payrollPool === 'Samyak Main Pool' && (!samyakV820Hr || !samyakV820Hr.isRakeshBrandOwnedRecordV998 || samyakV820Hr.isRakeshBrandOwnedRecordV998(r.branch, r.role, r.payrollPool)))
          : computedRows)
      : computedRows.filter(r => r.email === emLow || cleanLow(r.fullName).includes(cleanLow(viewer.displayName)));

    const pendingOnb = STATE_V780.staffOnboardingQueue.filter(r => /pending/i.test(cleanStr(r.Status || 'Pending')));

    return res.json({
      ok: true,
      version: 'v7.8.0-HR-PAYROLL-ONBOARDING-PERFECTED',
      mode: isHrOrLeadershipViewer ? 'HR_OPERATIONAL_SUITE' : 'STAFF_SELF_ATTENDANCE_ONLY',
      permissions: {
        canWriteHr: canWrite,
        canSeeSalaryFigures: showSal,
        writeLockOwner: 'Manish Mittal (CMD) + Rakesh Kumar Bairwa (HR-Head rklodi95@gmail.com)',
        rakeshHandoverActiveDateIst: STATE_V780.rakeshHandoverActiveDateIst || null
      },
      payrollPolicy: {
        lateFormula: '5 Lates = 1 Absent',
        latesPerAbsent: 5,
        paidWeeklyOffFormula: 'MIN(MaxSundaysInMonth, FLOOR(PresentDays / 4.5))',
        poolsSeparated: ['Samyak Main Pool', 'NCR Partner Pool (Dwarka, GGN Sec-14, Badshahpur, Dehradun)'],
        onRollStatutoryTallySync: '101 On-Roll (Code R) EPFO/ESIC/TDS synced to Statutory Tally'
      },
      kpis: {
        totalStaffDirectory: (seedHrV660.staffDirectory || []).length || 307,
        dec26AttendanceSlots: (seedHrV660.attendanceDec26 || []).length || 339,
        activeGeofences100m: (seedHrV660.geofences100m || []).length || 39,
        authorizedPortalLoginsLocked: 275,
        preservedTotalAccessRecords: 383,
        onboardingQueueTotal: STATE_V780.staffOnboardingQueue.length,
        pendingOnboardingApprovals: pendingOnb.length,
        dwarkaDefaultSlotBugsHealed: (seedV780.hrPayrollOnboarding && seedV780.hrPayrollOnboarding.summary && seedV780.hrPayrollOnboarding.summary.dwarkaSlotDefaultsHealed) || 8,
        hrRosterAuditItemsCount: STATE_V780.hrReviewQueue.length,
        openLeaveOrShiftRequests: STATE_V780.selfLeaveAndShiftRequests.filter(x => /PENDING/i.test(x.status)).length
      },
      payrollAndAttendanceRows: visibleRows,
      rakeshBrandOwnedOnlyScope: isRakeshBoOnly780,
      onboardingQueue: isHrOrLeadershipViewer
        ? (await samyakV820Hr.fetchMergedOnboardingQueueV820(pool)).filter(o => !isRakeshBoOnly780 || !samyakV820Hr.isRakeshBrandOwnedRecordV998 || samyakV820Hr.isRakeshBrandOwnedRecordV998(o.homeBranch || o.branch, o.role, ''))
        : [],
      hrMasterReviewQueue: isHrOrLeadershipViewer ? STATE_V780.hrReviewQueue : [],
      leaveAndShiftRequests: isHrOrLeadershipViewer
        ? STATE_V780.selfLeaveAndShiftRequests
        : STATE_V780.selfLeaveAndShiftRequests.filter(x => cleanLow(x.staffEmail) === emLow),
      geofencesPreview: (seedHrV660.geofences100m || []).slice(0, 20)
    });
  });

  app.post('/api/v78/hr-payroll-suite/act', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV780Tables(pool);
    const viewer = getViewer(req);
    const body = req.body || {};
    const action = cleanStr(body.action).toUpperCase();
    const dry = Boolean(body.sanityDryRun);

    if (viewer.isPartner) {
      return res.status(403).json({ ok: false, error: 'Partners cannot access Corporate HR actions.' });
    }

    // Any staff member may submit their OWN leave or shift request with backup faculty
    if (action === 'SUBMIT_SELF_LEAVE_OR_SHIFT') {
      const reqItem = {
        reqId: `LVR-${Date.now().toString().slice(-6)}`,
        createdAtIst: nowIstStr(),
        staffEmail: viewer.email,
        staffName: viewer.displayName,
        branch: cleanStr(body.branch || (viewer.allowedBranches && viewer.allowedBranches[0]) || 'HQ'),
        reqType: cleanStr(body.reqType || 'PLANNED_LEAVE'),
        fromDate: cleanStr(body.fromDate || '2026-12-10'),
        toDate: cleanStr(body.toDate || body.fromDate || '2026-12-10'),
        backupPerson: cleanStr(body.backupPerson || 'Backup Assigned'),
        reason: cleanStr(body.reason || ''),
        status: 'PENDING_HR_APPROVAL'
      };
      if (!dry) STATE_V780.selfLeaveAndShiftRequests.unshift(reqItem);
      logMutationV780(pool, 'HR', action, reqItem.branch, viewer.email, reqItem, dry);
      return res.json({ ok: true, request: reqItem });
    }

    // Pure non-mutating 5-Lates=1-Absent calculator preview
    if (action === 'PREVIEW_PAYROLL_MATH') {
      const calc = computePayrollRowV780(body);
      return res.json({ ok: true, calculation: calc });
    }

    // ALL HR/Payroll/Onboarding/Roster mutations require strict Rakesh-Only / CMD Write Lock!
    if (!canWriteHrPayrollV780(viewer)) {
      return res.status(403).json({
        ok: false,
        error: 'Rakesh-Only HR Write Lock: Only Manish Mittal (CMD) or HR-Head Rakesh Kumar Bairwa (rklodi95@gmail.com) may modify HR, Payroll, Attendance, or Onboarding records.'
      });
    }

    if (action === 'APPROVE_ONBOARDING_ROW') {
      const oid = cleanStr(body.onboardingId);
      const hit = STATE_V780.staffOnboardingQueue.find(r => r.Onboarding_ID === oid);
      if (!hit) return res.status(404).json({ ok: false, error: `Onboarding ID ${oid} not found.` });
      if (!dry) {
        hit.Status = 'Approved & Connected';
        hit.Approved_By = viewer.email;
        hit.Approved_At_IST = nowIstStr();
        if (body.lastName) {
          hit.Last_Name = cleanStr(body.lastName);
          hit.Full_Name = `${cleanStr(hit.First_Name)} ${cleanStr(body.lastName)}`.trim();
        }
      }
      logMutationV780(pool, 'HR', action, hit.Home_Branch, viewer.email, hit, dry);
      return res.json({ ok: true, onboarding: hit });
    }

    if (action === 'RESOLVE_HR_REVIEW_ITEM') {
      const rid = cleanStr(body.reviewId);
      const hit = STATE_V780.hrReviewQueue.find(r => r.Review_ID === rid);
      if (!hit) return res.status(404).json({ ok: false, error: `HR Review item ${rid} not found.` });
      if (!dry) {
        hit.Status = 'RESOLVED_V780';
        hit.Resolution_Note = cleanStr(body.resolutionNote || `Verified & resolved by ${viewer.email}`);
      }
      return res.json({ ok: true, item: hit });
    }

    if (action === 'DECIDE_LEAVE_REQUEST') {
      const lid = cleanStr(body.reqId);
      const hit = STATE_V780.selfLeaveAndShiftRequests.find(r => r.reqId === lid);
      if (!hit) return res.status(404).json({ ok: false, error: 'Leave request not found.' });
      if (!dry) hit.status = cleanStr(body.decision || 'APPROVED').toUpperCase();
      return res.json({ ok: true, request: hit });
    }

    if (action === 'TOGGLE_MEGHNA_DAY_HANDOVER') {
      const todayIst = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
      if (!dry) STATE_V780.rakeshHandoverActiveDateIst = body.enable ? todayIst : '';
      return res.json({ ok: true, rakeshHandoverActiveDateIst: STATE_V780.rakeshHandoverActiveDateIst });
    }

    return res.status(400).json({ ok: false, error: `Unsupported HR action: ${action}` });
  });

  // Smart Hiring Recruiter SLA Cockpit (WISH-7102 + Hold/7.5%/Closed Auto-Pause Gate!)
  app.get('/api/v78/hiring-cockpit', async (req, res) => {
    const viewer = getViewer(req);
    const seedHir780 = (() => { try { return require('./seed_live_leads_hiring_hr_v690.json').hiring || {}; } catch (_e) { return {}; } })();
    const recruiters = Array.isArray(seedHir780.allNamesDashboard) && seedHir780.allNamesDashboard.length
      ? seedHir780.allNamesDashboard
      : [
          { recruiter: 'Avantika', email: 'avantikajhalani21.aj@gmail.com', openCount: 22, effectiveClosings: 677, closureRatePct: 96.4, slaBreachesOver3d: 14 },
          { recruiter: 'Hemlata', email: 'thisishemlatasain@gmail.com', openCount: 6, effectiveClosings: 352, closureRatePct: 97.5, slaBreachesOver3d: 5 }
        ];
    const checkBranch = cleanStr(req.query.branch || (viewer.allowedBranches && viewer.allowedBranches[0]) || '');
    const branchGate = checkBranch ? evaluatePartnerCenterPolicyV780(checkBranch) : null;
    return res.json({
      ok: true,
      version: 'v7.8.0-SMART-HIRING-SLA-AND-HOLD-GATE',
      kpis: {
        activeOpenRequisitions: 52,
        onHoldRoyaltyOr75Paused: 25,
        over3dSlaBreaches: 46,
        criticalOver7dCount: 34,
        readyBenchTrainers: 117,
        maxStandardTrainerFeeSharePct: 33.3,
        hardBlockTrainerFeeSharePct: 50.0
      },
      branchHiringGate: branchGate,
      recruiterScorecards: viewer.isPartner ? [] : recruiters,
      pausedHoldAnd75CentersCount: HOLD_OR_75_CENTERS_SET_V780.size,
      closedCentersBlockedCount: CLOSED_CENTERS_SET_V780.size
    });
  });

  // Late-Receipt Exception Queue (Resolves TKT-2612-1001 Nishi Choudhary without technical window banners!)
  app.get('/api/v78/accounts/late-receipt-exceptions', async (req, res) => {
    const viewer = getViewer(req);
    const canReview = Boolean(viewer.isEffectiveCmd || viewer.isSubAdmin || viewer.isAccounts || viewer.isAudit);
    const items = canReview
      ? STATE_V780.lateReceiptExceptions
      : STATE_V780.lateReceiptExceptions.filter(x => branchAllowedForViewer(x.branch, viewer, samyakV700) || cleanLow(x.raisedByEmail) === cleanLow(viewer.email));
    return res.json({
      ok: true,
      canReview,
      guidanceBilingual: {
        en: 'For an earlier payment receipt, click "Request Accounts Verification" and attach the full bank/UPI slip. Accounts verifies UTR and credits 100% student fee.',
        hi: 'यदि पुरानी पेमेंट स्लिप रह गई हो, तो "Request Accounts Verification" पर क्लिक कर पूरा स्क्रीनशॉट अपलोड करें — अकाउंट्स टीम UTR चेक कर तुरंत अप्रूव करेगी।'
      },
      items
    });
  });

  app.post('/api/v78/accounts/late-receipt-exceptions', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV780Tables(pool);
    const viewer = getViewer(req);
    const body = req.body || {};
    const dry = Boolean(body.sanityDryRun);
    const action = cleanStr(body.action || 'SUBMIT').toUpperCase();

    if (action === 'VERIFY_APPROVE') {
      if (!(viewer.isEffectiveCmd || viewer.isSubAdmin || viewer.isAccounts || viewer.isAudit)) {
        return res.status(403).json({ ok: false, error: 'Only Accounts, Audit, Sub-Admin, or CMD can verify earlier payment receipts.' });
      }
      const hit = STATE_V780.lateReceiptExceptions.find(x => x.excId === cleanStr(body.excId));
      if (!hit) return res.status(404).json({ ok: false, error: 'Exception item not found.' });
      if (!dry) {
        hit.status = 'VERIFIED_CREDITED_100PCT_GROSS';
        hit.verifiedBy = viewer.email;
        hit.verifiedAtIst = nowIstStr();
      }
      return res.json({ ok: true, item: hit });
    }

    const item = {
      excId: `LRE-${Date.now().toString().slice(-6)}`,
      createdAtIst: nowIstStr(),
      branch: cleanStr(body.branch || (viewer.allowedBranches && viewer.allowedBranches[0]) || 'RJ - Jaipur - Vaishali Nagar'),
      raisedBy: viewer.displayName,
      raisedByEmail: viewer.email,
      enrolmentId: cleanStr(body.enrolmentId || ''),
      studentName: cleanStr(body.studentName || 'Student'),
      amountRs: Math.max(0, Math.round(Number(body.amountRs || 0))),
      mode: cleanStr(body.mode || 'Paytm QR Code'),
      utrNo: cleanStr(body.utrNo || ''),
      noteHiEn: cleanStr(body.remarks || 'Earlier payment receipt submitted for Accounts bank UTR verification'),
      status: 'PENDING_ACCOUNTS_VERIFY'
    };
    if (!dry) STATE_V780.lateReceiptExceptions.unshift(item);
    logMutationV780(pool, 'ACCOUNTS', 'LATE_RECEIPT_EXCEPTION', item.branch, viewer.email, item, dry);
    return res.json({ ok: true, item });
  });

  // ==========================================================================
  // C. PILLAR 3: FACULTY, 177-COURSE LMS, STUDY NOTES, LABS, OPTIONAL ERP MCQ
  //    TESTS, 132 BROCHURES, KYC COURSE PITCH & COO PLACEMENT / PRD VAULT
  // ==========================================================================
  app.get('/api/v78/faculty-lms-suite', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV780Tables(pool);
    const viewer = getViewer(req);

    const courseQ = cleanLow(req.query.q || '');
    const subCat = cleanStr(req.query.subCategory || 'ALL').toUpperCase();

    let courses = ENRICHED_177_COURSES_CACHE_V780;
    if (subCat !== 'ALL') courses = courses.filter(c => c.subCategory === subCat);
    if (courseQ) {
      courses = courses.filter(c => cleanLow(`${c.code} ${c.name} ${c.category} ${c.kycCounselorCard.toolsCovered}`).includes(courseQ));
    }

    // Batches & Flagged Faculty are branch-scoped for Partners & single-branch Counselors/Faculty!
    const visibleBatches = STATE_V780.facultyBatches.filter(b =>
      branchAllowedForViewer(b.Branch || b.branch, viewer, samyakV700)
    );
    const visibleFlaggedFaculty = STATE_V780.flaggedFacultyAudit.filter(f =>
      branchAllowedForViewer(f.Branch || f.branch, viewer, samyakV700)
    );
    const visibleMcqAttempts = STATE_V780.mcqAttempts.filter(a =>
      branchAllowedForViewer(a.branch, viewer, samyakV700)
    );

    const pt = seedV780.placementAndTickets || {};
    const fl = seedV780.facultyLmsTestsNotes || {};

    return res.json({
      ok: true,
      version: 'v7.8.0-FACULTY-177LMS-NOTES-TESTS-PLACEMENT-RESTORED',
      policies: {
        erpMcqMandatoryForCertificate: false,
        certificateOfficialLabel: 'Samyak Internationally Valid Certificate',
        strictNoDemoRule: true,
        partnerAssisted3CharFacultyAllowed: true,
        locked4Page150PlusBranchesBrochuresCount: 132
      },
      kpis: {
        totalAuthorizedCourses: 177,
        locked4PageBrochuresCount: 132,
        activeBatchesVisible: visibleBatches.length,
        totalNetworkBatches: STATE_V780.facultyBatches.length,
        studyNotesCount: STATE_V780.courseNotes.length,
        practicalLabsCount: STATE_V780.courseLabs.length,
        quizBankMcqCount: STATE_V780.courseQuizBank.length,
        canonicalFacultiesCount: (fl.canonicalFaculty || []).length || 215,
        flaggedFacultyRowsVisible: visibleFlaggedFaculty.length,
        extFacultyLeaderboardCount: (fl.extFacultyLeaderboard || []).length || 38,
        hiringEmployersPool: 562,
        placementDriveCheckins: (pt.placementDriveTracker || []).length || 71
      },
      courses: courses.slice(0, 177),
      studyNotes: STATE_V780.courseNotes,
      practicalLabs: STATE_V780.courseLabs,
      quizBankMcqs: STATE_V780.courseQuizBank,
      mcqAttempts: visibleMcqAttempts,
      batches: visibleBatches,
      canonicalFacultyDropdown: (v770Engine && v770Engine.ALL_FACULTY_NAMES_V770 && v770Engine.ALL_FACULTY_NAMES_V770.length)
        ? v770Engine.ALL_FACULTY_NAMES_V770
        : (fl.canonicalFaculty || []).map(f => f.Canonical_ID || f.Full_Name).filter(Boolean),
      flaggedFacultyAudit: visibleFlaggedFaculty,
      extFacultyLeaderboard: viewer.isPartner ? [] : (fl.extFacultyLeaderboard || []),
      udaanAndAcademy: {
        counselorMissionsTotal: 5,
        certificationQuizzesTotal: 8,
        udaanTopicsTotal: 24,
        recentWallPosts: fl.udaanWall || []
      },
      placementAndPrd: {
        highlightsBanner: STATE_V780.offerLetterVault,
        nextSecondSaturdayPrd: pt.nextSecondSaturdayPrd || {},
        driveTracker: viewer.isPartner
          ? (pt.placementDriveTracker || []).filter(d => branchAllowedForViewer(d.Branch, viewer, samyakV700))
          : (pt.placementDriveTracker || []).slice(0, 45)
      }
    });
  });

  app.post('/api/v78/faculty-lms-suite/act', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV780Tables(pool);
    const viewer = getViewer(req);
    const body = req.body || {};
    const action = cleanStr(body.action).toUpperCase();
    const dry = Boolean(body.sanityDryRun);

    // 1. 1-Click Assign / Fix Faculty on Student or Batch (Resolves TKT-2612-1002 & Flagged Faculty Audit!)
    if (action === 'ASSIGN_OR_FIX_FACULTY') {
      const enrolmentId = cleanStr(body.enrolmentId);
      const batchId = cleanStr(body.batchId);
      const facultyName = cleanStr(body.facultyName);
      if (facultyName.length < 3) {
        return res.status(400).json({ ok: false, error: 'Please select a valid faculty or enter at least 3 characters (Partner assisted mode).' });
      }
      if (enrolmentId) {
        const st46 = v760Engine && v760Engine.ALL_46K_BY_ID_V760 && v760Engine.ALL_46K_BY_ID_V760.get(cleanLow(enrolmentId));
        if (st46 && !branchAllowedForViewer(st46.branch, viewer, samyakV700)) {
          return res.status(403).json({ ok: false, error: 'You can only update faculty for students in your assigned branch(es).' });
        }
        if (!dry) {
          STATE_V780.assignedFacultyOverrides[enrolmentId] = facultyName;
          if (st46) st46.faculty = facultyName;
        }
      }
      if (batchId) {
        const bHit = STATE_V780.facultyBatches.find(b => (b.Batch_ID || b.batchId) === batchId);
        if (bHit && !dry) {
          bHit.Faculty_Name = facultyName;
          bHit.Faculty_Code = facultyName;
        }
      }
      if (body.resolveFlaggedBranch) {
        const fHit = STATE_V780.flaggedFacultyAudit.find(
          f => cleanLow(f.Branch) === cleanLow(body.resolveFlaggedBranch) && (!body.invalidEntry || f.Current_Invalid_Entry === body.invalidEntry)
        );
        if (fHit && !dry) {
          fHit.Resolved_To_Canonical = facultyName;
          fHit.Status = 'FIXED_V780';
        }
      }
      logMutationV780(pool, 'FACULTY_LMS', action, body.resolveFlaggedBranch || '', viewer.email, { enrolmentId, batchId, facultyName }, dry);
      return res.json({ ok: true, enrolmentId, batchId, assignedFaculty: facultyName });
    }

    // 2. Faculty Publisher: Add Study Note (EN/Hinglish), Practical Lab, or ERP Quiz MCQ
    if (action === 'PUBLISH_NOTE' || action === 'PUBLISH_LAB' || action === 'PUBLISH_QUIZ_MCQ') {
      if (viewer.isPartner && action === 'PUBLISH_QUIZ_MCQ') {
        return res.status(403).json({ ok: false, error: 'Official ERP Assessment QuizBank items are curated by Samyak Faculty & Academic Desk.' });
      }
      const course = cleanStr(body.course || 'TallyPrime with GST');
      if (action === 'PUBLISH_NOTE') {
        const note = {
          Note_ID: `NTE-780-${Date.now().toString().slice(-5)}`,
          Course: course,
          Module_No: cleanStr(body.moduleNo || 'M01'),
          Module_Title: cleanStr(body.moduleTitle || 'Classroom Concept & Hinglish Summary'),
          Summary: cleanStr(body.summary || ''),
          Drive_PDF_URL: cleanStr(body.pdfUrl || ''),
          Video_URL: cleanStr(body.videoUrl || ''),
          Published_By: viewer.displayName || viewer.email,
          Published_IST: nowIstStr()
        };
        if (!note.Summary) return res.status(400).json({ ok: false, error: 'Note summary/content is required.' });
        if (!dry) {
          STATE_V780.courseNotes.unshift(note);
          if (pool) {
            pool.query(
              `INSERT INTO samyak_v780_lms_published_items (item_id, item_kind, course_name, author_email, payload_json)
               VALUES ($1,'NOTE',$2,$3,$4::jsonb) ON CONFLICT DO NOTHING`,
              [note.Note_ID, course, viewer.email, JSON.stringify(note)]
            ).catch(() => {});
          }
        }
        return res.json({ ok: true, note });
      }
      if (action === 'PUBLISH_LAB') {
        const lab = {
          Lab_ID: `LAB-780-${Date.now().toString().slice(-5)}`,
          Course: course,
          Module_Title: cleanStr(body.moduleTitle || 'Practical Lab Assignment'),
          Exercise_Title: cleanStr(body.exerciseTitle || 'Hands-On Practical Task'),
          Problem_Statement: cleanStr(body.problemStatement || ''),
          Hint: cleanStr(body.hint || 'Use 2026 lab dataset & step-by-step checklist'),
          Solution_Code_Or_Steps: cleanStr(body.solutionSteps || ''),
          Difficulty: cleanStr(body.difficulty || 'Intermediate'),
          Published_By: viewer.displayName || viewer.email
        };
        if (!lab.Problem_Statement) return res.status(400).json({ ok: false, error: 'Lab problem statement is required.' });
        if (!dry) {
          STATE_V780.courseLabs.unshift(lab);
          if (pool) {
            pool.query(
              `INSERT INTO samyak_v780_lms_published_items (item_id, item_kind, course_name, author_email, payload_json)
               VALUES ($1,'LAB',$2,$3,$4::jsonb) ON CONFLICT DO NOTHING`,
              [lab.Lab_ID, course, viewer.email, JSON.stringify(lab)]
            ).catch(() => {});
          }
        }
        return res.json({ ok: true, lab });
      }
      if (action === 'PUBLISH_QUIZ_MCQ') {
        const mcq = {
          Q_ID: `Q-780-${Date.now().toString().slice(-5)}`,
          Course: course,
          Module_Title: cleanStr(body.moduleTitle || 'Core Assessment'),
          Question: cleanStr(body.question || ''),
          Opt_A: cleanStr(body.optA || ''),
          Opt_B: cleanStr(body.optB || ''),
          Opt_C: cleanStr(body.optC || ''),
          Opt_D: cleanStr(body.optD || ''),
          Correct_Opt: cleanStr(body.correctOpt || 'A').toUpperCase(),
          Explanation: cleanStr(body.explanation || '')
        };
        if (!mcq.Question || !mcq.Opt_A || !mcq.Opt_B) {
          return res.status(400).json({ ok: false, error: 'Question and options A & B are required.' });
        }
        if (!dry) {
          STATE_V780.courseQuizBank.unshift(mcq);
          if (pool) {
            pool.query(
              `INSERT INTO samyak_v780_lms_published_items (item_id, item_kind, course_name, author_email, payload_json)
               VALUES ($1,'QUIZ',$2,$3,$4::jsonb) ON CONFLICT DO NOTHING`,
              [mcq.Q_ID, course, viewer.email, JSON.stringify(mcq)]
            ).catch(() => {});
          }
        }
        return res.json({ ok: true, mcq });
      }
    }

    // 3. Auto-Graded ERP MCQ Assessment Submission (100% Optional for Certificates per CMD Decision A1!)
    if (action === 'SUBMIT_MCQ_TEST') {
      const course = cleanStr(body.course || 'TallyPrime with GST');
      const answers = (body.answers && typeof body.answers === 'object') ? body.answers : {};
      const courseQs = STATE_V780.courseQuizBank.filter(q => cleanLow(q.Course).includes(cleanLow(course)) || cleanLow(course).includes(cleanLow(q.Course)));
      const poolQs = courseQs.length ? courseQs : STATE_V780.courseQuizBank.slice(0, 5);

      let correctCount = 0;
      const totalQ = Math.max(1, Object.keys(answers).length || poolQs.length);
      for (const [qid, chosen] of Object.entries(answers)) {
        const qHit = STATE_V780.courseQuizBank.find(x => x.Q_ID === qid);
        const expected = cleanStr((qHit && (qHit.Correct_Opt || qHit.Answer || qHit.col_8)) || 'B').toUpperCase();
        if (cleanStr(chosen).toUpperCase() === expected || cleanStr(chosen).toUpperCase().startsWith(expected)) {
          correctCount += 1;
        }
      }
      if (Object.keys(answers).length === 0 && typeof body.simulatedCorrectCount === 'number') {
        correctCount = Math.min(totalQ, Math.max(0, body.simulatedCorrectCount));
      }
      const scorePct = Math.round((correctCount / totalQ) * 100);
      const attempt = {
        attemptId: `MCQ-${Date.now().toString().slice(-6)}`,
        takenAtIst: nowIstStr(),
        enrolmentId: cleanStr(body.enrolmentId || 'PRACTICE'),
        studentName: cleanStr(body.studentName || viewer.displayName || 'Student'),
        branch: cleanStr(body.branch || (viewer.allowedBranches && viewer.allowedBranches[0]) || 'RJ - Jaipur - Vaishali Nagar'),
        course,
        scorePct,
        correctCount,
        totalQuestions: totalQ,
        passedBadge: scorePct >= 60,
        optionalForCertificate: true,
        certificateGateNote: 'ERP MCQ test is optional per CMD policy — Samyak Internationally Valid Certificate is never delayed by practice score.'
      };
      if (!dry) {
        STATE_V780.mcqAttempts.unshift(attempt);
        if (pool) {
          pool.query(
            `INSERT INTO samyak_v780_mcq_attempts (attempt_id, enrolment_id, course_name, score_pct, payload_json)
             VALUES ($1,$2,$3,$4,$5::jsonb) ON CONFLICT DO NOTHING`,
            [attempt.attemptId, attempt.enrolmentId, attempt.course, attempt.scorePct, JSON.stringify(attempt)]
          ).catch(() => {});
        }
      }
      return res.json({ ok: true, attempt });
    }

    // 4. Create / Schedule New Batch or Mark 10-Second Batch Roll-Call
    if (action === 'CREATE_BATCH_OR_ROLLCALL') {
      if (body.newBatch) {
        const nb = {
          Batch_ID: `BTH-780-${Date.now().toString().slice(-4)}`,
          Batch_Name: cleanStr(body.batchName || `${cleanStr(body.course || 'Course')} Batch`),
          Branch: cleanStr(body.branch || (viewer.allowedBranches && viewer.allowedBranches[0]) || 'RJ - Jaipur - Vaishali Nagar'),
          Course_Subject: cleanStr(body.course || 'TallyPrime with GST'),
          Faculty_Code: cleanStr(body.faculty || viewer.displayName),
          Faculty_Name: cleanStr(body.faculty || viewer.displayName),
          Batch_Time: cleanStr(body.slot || '10:00 AM – 11:30 AM'),
          Status: 'ACTIVE'
        };
        if (!dry) STATE_V780.facultyBatches.unshift(nb);
        return res.json({ ok: true, batch: nb });
      }
      return res.json({
        ok: true,
        batchId: cleanStr(body.batchId || 'BTH-LIVE'),
        presentCount: Number(body.presentCount || 16),
        markedAtIst: nowIstStr(),
        markedBy: viewer.email
      });
    }

    // 5. Placement Offer Letter Vault & 2nd-Saturday PRD Participation Check-In
    if (action === 'RECORD_PLACEMENT_OFFER_OR_PRD') {
      const rec = {
        alumniName: cleanStr(body.studentName || 'Placed Student'),
        enrolmentId: cleanStr(body.enrolmentId || ''),
        branch: cleanStr(body.branch || (viewer.allowedBranches && viewer.allowedBranches[0]) || 'RJ - Jaipur - Vaishali Nagar'),
        course: cleanStr(body.course || 'Career Track'),
        company: cleanStr(body.company || 'Hiring Partner'),
        role: cleanStr(body.role || 'Associate'),
        packageLpa: cleanStr(body.packageLpa || '3.8 LPA'),
        secondSaturdayPrdCompleted: Boolean(body.prdCompleted !== false),
        offerLetterUrl: cleanStr(body.offerLetterUrl || 'Verified in Portal Offer Vault'),
        offerVerified: true,
        recordedAtIst: nowIstStr()
      };
      if (!dry) STATE_V780.offerLetterVault.unshift(rec);
      logMutationV780(pool, 'PLACEMENT', action, rec.branch, viewer.email, rec, dry);
      return res.json({ ok: true, placement: rec });
    }

    return res.status(400).json({ ok: false, error: `Unsupported Faculty/LMS action: ${action}` });
  });
}

module.exports = {
  STATE_V780,
  seedV780,
  ONBOARDING_ACTION_EMAILS_V780,
  ONBOARDING_VIEW_ONLY_EMAILS_V780,
  CLOSED_CENTERS_SET_V780,
  HOLD_OR_75_CENTERS_SET_V780,
  ensureV780Tables,
  resolveStrictOnboardingAclV780,
  evaluatePartnerCenterPolicyV780,
  computeDateDrivenRoyaltyV780,
  canWriteHrPayrollV780,
  computePayrollRowV780,
  mountV780Routes
};
