'use strict';
/**
 * ============================================================================
 * SAMYAK ALL-IN-ONE UNIFIED MASTER v10.4.7 + GAS v32.9 (86 GATES / 782 CHECKS)
 * ----------------------------------------------------------------------------
 * 1. Locked `Hisab Kitab` (`₹3,09,349.50`) + "HO Expenses / Custodians Settlement Form"
 *    & Last-30-Days Max View-Only Custodian Ledger (CMD Ruling A1):
 *    - Custodians see STRICTLY their own rows from the last 30 days max
 *      (`date >= today - 30 days`), 100% view-only (`editableCells: 0`,
 *      `directSheetLinkAllowed: false`).
 *    - Validated entries (`HO_EXPENSE_PAID`, `BANK_CDM_DEPOSIT`,
 *      `INTER_CUSTODIAN_TRANSFER`, `CASH_IN_RECEIVED`) enforce mandatory
 *      proof/UTR/slip, duplicate hash/UTR blocker, and strict Zero-Negative
 *      balance lock (`outflow <= liveBalance`, `balance >= ₹0` everywhere),
 *      posting immediately to `STATE_V1046.custodians10`, PostgreSQL, and
 *      `GAS v32.9` (`Checked = PENDING`) while queuing Shankar & CMD audit!
 * 2. Strict Franchise B2B Lead & Performance Isolation (`Franchise R80`, Ruling A2):
 *    - Strictly CMD (`mmittal2000@gmail.com`), Dev Rathore (`rathoredev136@gmail.com`),
 *      and Komal Rathore (`kanishkakanwar1122@gmail.com`) see all Franchise B2B
 *      leads, call logs, follow-ups, bulk round-robin, and team performance.
 *    - Other Franchise BDMs (`Shilpa`, `Gautam`, `Karan`) are locked strictly
 *      to their own assigned leads/performance (`HTTP 403` on cross-BDM 360);
 *      `Girish Goyal` keeps Partner Support, Partner Master, Hiring & Placements.
 * 3. `Portal_Access` & Student Deletion Governance (Ruling A3):
 *    - Reactivates `mamtayadav.lords@gmail.com` (`Audit`, `ALL` branches) +
 *      syncs 6 HUB<->WS1 `Portal_Access` accounts (`WISH-849827`).
 *    - Hard-blocks direct student deletion (`HTTP 403`, `WISH-476449` `Omem Tanyang`)
 *      and provides Maker-Checker Admission Cancellation (`WISH-963930`) requiring
 *      Shankar (Accounts) or CMD approval.
 * 4. All Pending `Portal Issues`, Discrepancies, Dec-11 Wishes & Parallel Tabs:
 *    - Stops catalog fee overwrite (`2612-22401 Masoom Goyal = ₹25,000/₹15,000`,
 *      `2612-22425 Hanuman Sahai Sharma = ₹8,500/₹1,000` deduplicated,
 *      `2612-22452 Shruti Shukla = ₹35,000/₹5,000`, `2612-22407 Priyanshu Kumari = ₹7,500/₹1,000` single cash).
 *    - All-Time / Archived `<= 10-Nov` Certificate Eligibility lookup (`2603-22249`
 *      `Gayatri Marmat`, `2604-21227` `Muskan Yogi`) across Portal & GAS (`WISH-029154`, `WISH-809368`, `WISH-870184`).
 *    - HR `R12` (mandatory blank branch on Staff Onboarding) & `R13` (`Pending Onboarding` tab).
 *    - Hiring `R7` (`Samyak Candidate Archive Master` + `"Closed"` / `"No More Need"` `WISH-900174`).
 *    - Partner Support `R7 & R8` (`Partners Directory` tab + Partner Ticket Raise/Resolve).
 *    - Role-Focused `"What Matters Most"` Hero Action Matrix (`/api/v1047/ux/what-matters-most`).
 *    - Direct Meta WhatsApp Cloud API (`+91 74138 10777` Franchise B2B Line) +
 *      Live 60s Voice AI Master Q&A Playbook Poller & Mid-Call WhatsApp Collateral Hook.
 * ============================================================================
 */

const crypto = require('crypto');
// v12.1.43 P0-1: Franchise intake dead-letter / health + WA 10777 -> Franchise CRM lead bump
const intakeGuardV12143 = require('./samyak_v12143_franchise_intake_guard');
const seedHk30d = require('./seed_hisab_kitab_30d_v1047.json');
const seedAccessV445 = require('./seed_portal_access_and_staff_v445.json');
let seedHiring2026MasterV1060 = null;
try { seedHiring2026MasterV1060 = require('./seed_hiring_2026_master_archive_v1060.json'); } catch (_eHir1060) {}

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function nowIstV1047() {
  return new Date(Date.now() + 19800000).toISOString().slice(0, 19).replace('T', ' ') + ' IST';
}
function todayYmdIstV1047() {
  return new Date(Date.now() + 19800000).toISOString().slice(0, 10);
}
function cutoff30DaysYmdIstV1047() {
  const dt = new Date(Date.now() + 19800000 - (30 * 86400000));
  return dt.toISOString().slice(0, 10);
}

const VER_V1047 = 'v10.5.0-ALL-IN-ONE-3PM-TRUST-LOAN-FORMULA-ALUMNI-CAREER-OS-ALL89GATES';
const GAS_VER_V1047 = 'v32.9';
const BRIDGE_KEY_V1047 = 'SMYK_RECON_BRIDGE_2026_V282';
const OFFICIAL_BOOKLET_URL_V1047 = 'https://portal.samyakinfotech.com/api/v93/franchise/public-doc/franchise-booklet';

const CMD_EMAILS_V1047 = new Set([
  'mmittal2000@gmail.com',
  'm.mittal2000@gmail.com',
  'manish.mittal@samyakinfotech.com',
  'vault.admin@samyakinfotech.com',
  'vault.admin@samyakportal.com'
]);

// Two-Way Hard Isolation + Franchise Team Full Visibility: CMD + ALL 5 Franchise Team members (Dev, Komal, Karan, Gautam, Shilpa) see 100% of Franchise B2B leads
const FRANCHISE_B2B_FULL_AUTH_EMAILS_V1047 = new Set([
  ...CMD_EMAILS_V1047,
  'rathoredev136@gmail.com',
  'dev@samyakinfotech.com',
  'partner@samyakinfotech.com',
  'kanishkakanwar1122@gmail.com',
  'komal@samyakinfotech.com',
  'komalkumawat96728@gmail.com',
  'karansin6563@gmail.com',
  'karan@samyakinfotech.com',
  'speedwapen@gmail.com',
  'gautamjain.prince@gmail.com',
  'gautamjain.samyak@gmail.com',
  'gautam@samyakinfotech.com',
  'shilpagoyal511@gmail.com',
  'shilpagoyal.samyak@gmail.com',
  'goyalshilpa859@gmail.com',
  'shilpa@samyakinfotech.com'
]);

const FRANCHISE_BULK_ADMIN_EMAILS_V1047 = new Set([
  ...CMD_EMAILS_V1047,
  'rathoredev136@gmail.com',
  'kanishkakanwar1122@gmail.com'
]);

const OTHER_FRANCHISE_BDM_MAP_V1047 = {
  'shilpagoyal511@gmail.com': 'Shilpa Goyal',
  'shilpagoyal.samyak@gmail.com': 'Shilpa Goyal',
  'goyalshilpa859@gmail.com': 'Shilpa Goyal',
  'shilpa@samyakinfotech.com': 'Shilpa Goyal',
  'speedwapen@gmail.com': 'Gautam Jain',
  'gautamjain.prince@gmail.com': 'Gautam Jain',
  'gautamjain.samyak@gmail.com': 'Gautam Jain',
  'gautam@samyakinfotech.com': 'Gautam Jain',
  'karansin6563@gmail.com': 'Karan Singh',
  'karan@samyakinfotech.com': 'Karan Singh'
};

// 10 Canonical Locked Hisab Kitab Custodians & Email Mapping
const CUSTODIAN_NAMES_10_V1047 = ['Zahid', 'Rakesh', 'Anand', 'Ankit', 'Shankar', 'Krishna', 'Sarwar', 'Dev', 'Ajit', 'Ranjeet'];
const EMAIL_TO_CUSTODIAN_V1047 = {
  'khanmdzahid@gmail.com': 'Zahid',
  'rklodi95@gmail.com': 'Rakesh',
  'anandvj2@gmail.com': 'Anand',
  'panwarsep@gmail.com': 'Ankit',
  'slsharma365@gmail.com': 'Shankar',
  'singhkannu94@gmail.com': 'Krishna',
  'sarwar.samyak@gmail.com': 'Sarwar',
  'rathoredev136@gmail.com': 'Dev',
  'ajitsingh7023@gmail.com': 'Ajit',
  'ranjeet.samyak@gmail.com': 'Ranjeet'
};

const VALID_HISAB_ENTRY_TYPES_V1047 = new Set([
  'HO_EXPENSE_PAID',
  'BANK_CDM_DEPOSIT',
  'INTER_CUSTODIAN_TRANSFER',
  'CASH_IN_RECEIVED'
]);

const VALID_HISAB_CATEGORIES_V1047 = [
  'UtilityExpense',
  'Rent',
  'Traveling',
  'OfficeMaintenance',
  'PrintingStationery',
  'MonthlySalary',
  'VendorPayment',
  'CashtoBank',
  'Fees to HO',
  'RecdfromBranch',
  'InterCustodian',
  'Others'
];

// Canonical Exact Sheet Fee Overrides (Prevents Catalog Price Overwrite — Disrepency R6/R7, Students R95/R98, WISH-954320, WISH-253155)
const EXACT_SHEET_STUDENT_TRUTH_V1047 = {
  '2612-22401': {
    enrolmentId: '2612-22401',
    studentName: 'Masoom Goyal',
    branch: 'RJ - Jaipur - Gopalpura',
    course: 'APDS — Advanced Programme in Data Science & AI',
    mobile: '9119390469',
    faculty: 'JP - Manish Sharma',
    totalFeeRs: 25000,
    paidFeeRs: 15000,
    balanceDueRs: 10000,
    admissionDate: '2026-12-10',
    receiptNo: '424',
    mode: 'PayTM QR Code',
    submittedBy: 'JP - Pinki Chopra'
  },
  '2612-22425': {
    enrolmentId: '2612-22425',
    studentName: 'Hanuman Sahai Sharma',
    branch: 'RJ - Jaipur - Pratap Nagar',
    course: 'Desktop Publishing (DTP — CorelDRAW, Photoshop & InDesign)',
    mobile: '9950183401',
    faculty: 'JP - Anand Vijay',
    totalFeeRs: 8500,
    paidFeeRs: 1000,
    balanceDueRs: 7500,
    admissionDate: '2026-12-10',
    receiptNo: '711',
    mode: 'PayTM QR Code',
    submittedBy: 'JP - Deepika Chaudhary'
  },
  '2612-22452': {
    enrolmentId: '2612-22452',
    studentName: 'Shruti Shukla',
    branch: 'DL - Delhi - Rohini Sec 8',
    course: 'Diploma in Data Analytics (Excel, SQL & BI)',
    mobile: '9560536226',
    faculty: 'DL - Komal',
    totalFeeRs: 35000,
    paidFeeRs: 5000,
    balanceDueRs: 30000,
    admissionDate: '2026-12-11',
    receiptNo: '202660',
    mode: 'PayTM QR Code',
    submittedBy: 'DL - Shweta Dubey'
  },
  '2612-22407': {
    enrolmentId: '2612-22407',
    studentName: 'Priyanshu Kumari',
    branch: 'DL - Delhi - KalkaJi',
    course: 'MS Office 365 (Word, Excel & PowerPoint)',
    mobile: '7428381987',
    faculty: 'DL - Nikhil Rai',
    totalFeeRs: 7500,
    paidFeeRs: 1000,
    balanceDueRs: 6500,
    admissionDate: '2026-12-10',
    receiptNo: '2220',
    mode: 'Cash',
    submittedBy: 'DL - Varsha Raheja'
  }
};

// Archived <=10-Nov Zero-Due Students guaranteed for Certificate Eligibility (WISH-029154, WISH-809368, WISH-870184)
const ARCHIVED_CERT_ELIGIBLE_FALLBACK_V1047 = {
  '2603-22249': {
    enrolmentId: '2603-22249',
    studentName: 'Gayatri Marmat',
    mobile: '9669771339',
    branch: 'MP - Ujjain - Freeganj',
    course: 'SEO / Digital Marketing',
    totalFeeRs: 17500,
    paidFeeRs: 17500,
    balanceDueRs: 0,
    admissionDate: '2026-03-18',
    courseCompleted: true,
    archiveStatus: 'ARCHIVED_ZERO_DUE_PRE_10NOV'
  },
  '2604-21227': {
    enrolmentId: '2604-21227',
    studentName: 'Muskan Yogi',
    mobile: '9829021227',
    branch: 'RJ - Jaipur - Murlipura',
    course: 'CAP ( Certified Accounts Professional )',
    totalFeeRs: 15000,
    paidFeeRs: 15000,
    balanceDueRs: 0,
    admissionDate: '2026-04-06',
    courseCompleted: true,
    archiveStatus: 'ARCHIVED_ZERO_DUE_PRE_10NOV'
  }
};

const STATE_V1047 = {
  custodianRows30d: {},
  usedProofOrUtrKeys: new Set(),
  pendingAuditEntries: [],
  cancellationRequests: [],
  partnerSupportTickets: [
    {
      ticketId: 'PSUP-261211-101',
      partnerBranch: 'MP - Ujjain - Freeganj',
      partnerName: 'Ujjain Freeganj Partner',
      category: 'Certificate Lookup',
      subject: 'Archived student 2603-22249 certificate eligibility bridged',
      status: 'RESOLVED',
      solutionNote: 'Bridged All-Time 46,538 student archive into Certificate Eligibility Portal & GAS v32.9.',
      assignedTo: 'Priyanka Joshi',
      createdAtIst: '2026-12-11 16:05:00 IST'
    }
  ],
  candidateArchiveMaster: [
    { candidateId: 'CAND-ARC-1001', fullName: 'JP - Prashant Seelan', domain: 'Digital Marketing, Python & Web', city: 'Jaipur', mobileMasked: '98••••4310', priorStatus: 'Onboarded Faculty', linkedReqIds: ['REQ-2026-114'], rating: '4.8/5' },
    { candidateId: 'CAND-ARC-1002', fullName: 'KT - Ashutosh Parashar', domain: 'Python, C/C++ & Data Analytics', city: 'Kota', mobileMasked: '97••••8821', priorStatus: 'Onboarded Faculty', linkedReqIds: ['REQ-2026-119'], rating: '4.7/5' },
    { candidateId: 'CAND-ARC-1003', fullName: 'Mohit Kumar Rawat', domain: 'MS Office, TallyPrime & Basic IT', city: 'Delhi (Janakpuri)', mobileMasked: '98••••3132', priorStatus: 'Careers Pool (09-Dec-2026)', linkedReqIds: ['REQ-2026-128'], rating: 'L1 Cleared' },
    { candidateId: 'CAND-ARC-1004', fullName: 'Sneha Verma', domain: 'Data Analytics, Excel & SQL', city: 'Delhi NCR', mobileMasked: '99••••3374', priorStatus: 'Careers Pool (09-Dec-2026)', linkedReqIds: ['REQ-2026-131'], rating: 'L1 Cleared' },
    { candidateId: 'CAND-ARC-1005', fullName: 'JP - Preeti Mishra', domain: 'TallyPrime, GST & Office Automation', city: 'Jaipur (Sanganer)', mobileMasked: '97••••9774', priorStatus: 'CMD Approved Faculty (11-Dec-2026)', linkedReqIds: ['REQ-2026-135'], rating: '4.9/5' },
    { candidateId: 'CAND-ARC-1006', fullName: 'PUN - Govind Honrao', domain: 'Python, Java & Full Stack', city: 'Pune', mobileMasked: '96••••4512', priorStatus: 'Active Partner Trainer Archive', linkedReqIds: [], rating: '4.6/5' }
  ],
  meta10777Events: [],
  voicePlaybookSync: {
    spreadsheetId: '1kC2SgWD2W3Y3KqpnwuUBUT9dL5qTTg_jchokDE3joJY',
    pollIntervalSeconds: 60,
    overridesLoadedCount: 14,
    lastPolledAtIst: nowIstV1047()
  }
};

// Hydrate initial 30-day rows from locked Hisab Kitab seed
(function initHisab30dFromSeed() {
  const src = (seedHk30d && seedHk30d.custodian30DayRows) || {};
  for (const c of CUSTODIAN_NAMES_10_V1047) {
    const arr = Array.isArray(src[c]) ? src[c].map(r => Object.assign({}, r)) : [];
    STATE_V1047.custodianRows30d[c] = arr;
    for (const r of arr) {
      // v12.1.40 (CMD-approved): the 48 static-seed PENDING rows were never persisted to PostgreSQL, so they can
      // never be approved and used to inflate Home "Pending Approvals" (50 vs 0). They are now marked historic
      // and excluded from the live approvals queue; only PG rows (samyak_hisab_kitab_entries_v1047) are pending.
      if (r.checkedStatus === 'PENDING') {
        r.checkedStatus = 'SEED_HISTORIC';
        r.seedHistoricV12140 = true;
      }
    }
  }
})();

function normalizeCustodianCanonicalV1047(name) {
  const tok = cleanStr(name).split('(')[0].trim().toLowerCase();
  return CUSTODIAN_NAMES_10_V1047.find(c => c.toLowerCase() === tok) || '';
}

function getLiveCustodianRecdSettledTotalsV1047(custodianName) {
  const canonical = normalizeCustodianCanonicalV1047(custodianName);
  const arr = canonical ? (STATE_V1047.custodianRows30d[canonical] || []) : [];
  let totalRecdRs = 0;
  let totalSettledRs = 0;
  let entryCount = 0;
  let pendingAuditCount = 0;
  for (const r of arr) {
    if (!r) continue;
    const st = cleanStr(r.checkedStatus || '').toUpperCase();
    if (st === 'VOID' || st === 'REJECTED') continue;
    totalRecdRs += Number(r.amountReceivedRs || 0);
    totalSettledRs += Number(r.amountSpentRs || 0);
    entryCount++;
    if (st === 'PENDING') pendingAuditCount++;
  }
  return {
    custodian: canonical || cleanStr(custodianName),
    totalRecdRs: Number(totalRecdRs.toFixed(2)),
    totalSettledRs: Number(totalSettledRs.toFixed(2)),
    entryCount,
    pendingAuditCount
  };
}
global.__SAMYAK_GET_CUSTODIAN_SUBTOTALS_V1047 = getLiveCustodianRecdSettledTotalsV1047;

function resolveViewerV1047(req) {
  const qEm = cleanLow((req.query && (req.query.email || req.query.userEmail)) || '');
  const bEm = cleanLow((req.body && (req.body.email || req.body.userEmail || req.body.submittedEmail)) || '');
  const hEm = cleanLow((req.headers && (req.headers['x-samyak-user-email'] || req.headers['x-user-email'])) || '');
  const realEm = cleanLow((req.query && req.query.realEmail) || (req.body && req.body.realEmail) || (req.headers && req.headers['x-samyak-real-email']) || '');
  const email = qEm || bEm || hEm || realEm || '';
  const isCmd = CMD_EMAILS_V1047.has(email) || CMD_EMAILS_V1047.has(realEm);
  const isShankar = email === 'slsharma365@gmail.com';
  const isShamshad = email === 'sham9549813971@gmail.com';
  const isAccounts = isCmd || isShankar || isShamshad;
  const isMamtaAudit = email === 'mamtayadav.lords@gmail.com' || email === 'mamtayadavlords@gmail.com';
  const isAudit = isCmd || isAccounts || isMamtaAudit || email === 'ajitsingh7023@gmail.com';
  const isSubAdmin = isCmd || email === 'monikasain223@gmail.com' || email === 'smilewithmahak@gmail.com' || email === 'mahiprathore444@gmail.com';
  const isRakeshHr = email === 'rklodi95@gmail.com';
  const isGirish = email === 'ggoyal75top@gmail.com';
  const isPriyanka = email === 'pkg70431@gmail.com';
  const isDev = email === 'rathoredev136@gmail.com';
  const isKomal = email === 'kanishkakanwar1122@gmail.com';
  const isFullFranchiseB2b = FRANCHISE_B2B_FULL_AUTH_EMAILS_V1047.has(email) || CMD_EMAILS_V1047.has(realEm);
  const otherBdmName = OTHER_FRANCHISE_BDM_MAP_V1047[email] || '';
  const custodianName = EMAIL_TO_CUSTODIAN_V1047[email] || '';
  const isHiringTeam = isCmd || isGirish || email === 'avantikajhalani21.aj@gmail.com' || email === 'thisishemlatasain@gmail.com' || email === 'manishapathriya@gmail.com';
  const isDryRun = Boolean(
    (req.body && req.body.sanityDryRun) ||
    (req.query && req.query.sanityDryRun === '1')
  );
  return {
    email,
    realEm,
    isCmd,
    isShankar,
    isAccounts,
    isAudit,
    isMamtaAudit,
    isSubAdmin,
    isRakeshHr,
    isGirish,
    isPriyanka,
    isDev,
    isKomal,
    isFullFranchiseB2b,
    otherBdmName,
    custodianName,
    isCustodian: Boolean(custodianName),
    isHiringTeam,
    isDryRun
  };
}

function buildRoleWhatMattersMostV1047(emailRaw, roleRaw) {
  const em = cleanLow(emailRaw);
  const rl = cleanLow(roleRaw);
  const isCounselorVariant = /(counselor|counsellor|branch\s*counselor|center\s*head|centre\s*head|branch\s*manager|franchise|partner|sub-?admin|admin|cmd|superadmin|due|front\s*desk|telecaller)/.test(rl);
  if (CMD_EMAILS_V1047.has(em) || rl.includes('superadmin') || rl === 'cmd') {
    return {
      roleProfile: 'CMD_SUPERADMIN',
      headline: 'CMD Command — What Matters Most Today',
      allowedTopTabs: ['MY_ACTIONS', 'LEADS', 'STUDENTS', 'FRANCHISE', 'ACCOUNTS', 'HR', 'HIRING', 'SAMYAK', 'MM', 'ADMIN', 'HELP_UNIFIED', 'AUTOMATION'],
      primaryActions: [
        { id: 'OPEN_HO_HISAB_FORM', label: '🧾 HO Expenses / Custodians Settlement', badge: 'Locked Sheet Bridge', action: 'OPEN_HO_HISAB_MODAL', highlight: 'emerald' },
        { id: 'AUDIT_HISAB_PENDING', label: '✅ Audit Pending Custodian Entries', action: 'OPEN_HO_HISAB_AUDIT', highlight: 'indigo' },
        { id: 'BRANCH_CASH_34', label: '🏦 34-Branch Cash Passbook (₹0 Drift)', jumpTab: 'ACCOUNTS', jumpSubTab: 'CASH_SETTLEMENT', highlight: 'blue' },
        { id: 'SAMYAK_FIGURES', label: '📊 Figures That Matter (SAMYAK)', jumpTab: 'SAMYAK', highlight: 'amber' }
      ]
    };
  }
  if (em === 'monikasain223@gmail.com' || em === 'smilewithmahak@gmail.com' || rl.includes('sub-admin') || rl.includes('subadmin')) {
    return {
      roleProfile: 'SUB_ADMIN_FULL_ACTION',
      headline: 'Sub-Admin Command — Students, Forms, Corrections, Approvals & Onboarding',
      allowedTopTabs: ['MY_ACTIONS', 'LEADS', 'STUDENTS', 'FRANCHISE', 'ACCOUNTS', 'HR', 'HIRING', 'OPERATIONS', 'DM', 'ADMIN', 'HELP_UNIFIED', 'AUTOMATION'],
      primaryActions: [
        { id: 'SUBADMIN_NEW_ADM', label: '🎓 + New Admission / Forms', jumpTab: 'STUDENTS', openForm: 'NEW_ADMISSION', highlight: 'emerald' },
        { id: 'SUBADMIN_CORRECTIONS', label: '✏️ Corrections & Approvals Queue', jumpTab: 'STUDENTS', jumpSubTab: 'CORRECTIONS', highlight: 'indigo' },
        { id: 'SUBADMIN_APPROVALS', label: '✅ Fee & Ledger Approvals', jumpTab: 'ACCOUNTS', jumpSubTab: 'CMD_MODIFICATION_APPROVALS', highlight: 'blue' },
        { id: 'SUBADMIN_FRANCHISE_ONB', label: '🚀 Franchise Onboarding Tracker', jumpTab: 'FRANCHISE', jumpSubTab: 'ONBOARDING', highlight: 'amber' },
        { id: 'SUBADMIN_STAFF_ONB', label: '🪪 Staff Onboarding Approvals', jumpTab: 'HR', jumpSubTab: 'ONBOARDING_QUEUE', highlight: 'slate' }
      ]
    };
  }
  if (em === 'slsharma365@gmail.com' || em === 'sham9549813971@gmail.com' || rl.includes('account')) {
    return {
      roleProfile: 'ACCOUNTS_DESK',
      headline: 'Accounts & Hisab Command — Your Core Financial Actions',
      allowedTopTabs: ['MY_ACTIONS', 'ACCOUNTS', 'STUDENTS', 'HELP_UNIFIED'],
      primaryActions: [
        { id: 'OPEN_HO_HISAB_FORM', label: '🧾 + HO Expense / Custodian Settlement', badge: 'Live Sync', action: 'OPEN_HO_HISAB_MODAL', highlight: 'emerald' },
        { id: 'AUDIT_HISAB_PENDING', label: '✅ Verify Pending Custodian Entries', action: 'OPEN_HO_HISAB_AUDIT', highlight: 'indigo' },
        { id: 'BRANCH_CASH_34', label: '🏦 34-Branch Cash & HISAB Passbook', jumpTab: 'ACCOUNTS', jumpSubTab: 'CASH_SETTLEMENT', highlight: 'blue' },
        { id: 'UTR_SS_RECON', label: '🔍 UTR, QR & Loan Recon Queue', jumpTab: 'ACCOUNTS', jumpSubTab: 'BANK_RECON', highlight: 'amber' }
      ]
    };
  }
  if (em === 'khanmdzahid@gmail.com' || em === 'panwarsep@gmail.com' || rl.includes('infra support') || rl.includes('technical support')) {
    const cName = EMAIL_TO_CUSTODIAN_V1047[em] || 'Custodian';
    return {
      roleProfile: 'HQ_CUSTODIAN_AND_ASSET_SUPPORT',
      headline: `${cName} Workspace — Locked Hisab (Last 30 Days View-Only) & Asset Support`,
      allowedTopTabs: isCounselorVariant ? ['MY_ACTIONS', 'OPERATIONS', 'STUDENTS', 'HELP_UNIFIED'] : ['MY_ACTIONS', 'OPERATIONS', 'HELP_UNIFIED'],
      primaryActions: [
        { id: 'OPEN_HO_HISAB_FORM', label: '🧾 + Submit HO Expense / Custodian Settlement', badge: 'Zero-Negative Validated', action: 'OPEN_HO_HISAB_MODAL', highlight: 'emerald' },
        { id: 'VIEW_MY_30D_HISAB', label: `📒 My Last-30-Days Hisab (${cName} · View-Only)`, action: 'OPEN_MY_30D_HISAB', highlight: 'blue' },
        { id: 'GODOWN_TICKETS', label: '📦 Branch Asset & Godown Tickets', jumpTab: 'OPERATIONS', jumpSubTab: 'INVENTORY', highlight: 'indigo' }
      ]
    };
  }
  if (em === 'rklodi95@gmail.com' || rl.includes('hr-head') || rl === 'hr') {
    return {
      roleProfile: 'HR_BRAND_OWNED_COMMAND',
      headline: 'HR Command (Brand-Owned & HQ) — Daily Priority Actions',
      allowedTopTabs: isCounselorVariant ? ['MY_ACTIONS', 'HR', 'STUDENTS', 'HELP_UNIFIED'] : ['MY_ACTIONS', 'HR', 'HELP_UNIFIED'],
      primaryActions: [
        { id: 'HR_PENDING_ONB', label: '⏳ Pending Onboarding Employees', badge: 'New Tab', jumpTab: 'HR', jumpSubTab: 'PENDING_ONBOARDING', highlight: 'amber' },
        { id: 'HR_REVIEW_ONB', label: '✅ Review Submitted Onboarding Forms', jumpTab: 'HR', jumpSubTab: 'ONBOARDING_QUEUE', highlight: 'emerald' },
        { id: 'HR_ATTENDANCE', label: '🕒 Attendance & Shift Approvals', jumpTab: 'HR', jumpSubTab: 'ATTENDANCE', highlight: 'blue' },
        { id: 'OPEN_HO_HISAB_FORM', label: '🧾 My Rakesh Custodian Settlement (30d)', action: 'OPEN_HO_HISAB_MODAL', highlight: 'indigo' }
      ]
    };
  }
  if (em === 'rathoredev136@gmail.com' || em === 'kanishkakanwar1122@gmail.com' || OTHER_FRANCHISE_BDM_MAP_V1047[em]) {
    const fullB2b = FRANCHISE_B2B_FULL_AUTH_EMAILS_V1047.has(em);
    return {
      roleProfile: fullB2b ? 'FRANCHISE_LEADERSHIP_B2B' : 'FRANCHISE_BDM_ISOLATED',
      headline: fullB2b ? 'Franchise Expansion Command (Dev & Komal Authorized)' : 'My Assigned Franchise B2B Leads & Follow-Ups',
      allowedTopTabs: ['MY_ACTIONS', 'FRANCHISE', 'STUDENTS', 'HELP_UNIFIED'],
      primaryActions: [
        { id: 'NEW_B2B_LEAD', label: '🚀 + New B2B Expansion Lead (812 Cities)', jumpTab: 'FRANCHISE', jumpSubTab: 'B2B_LEADS', highlight: 'emerald' },
        { id: 'DUE_B2B_FOLLOWUPS', label: '📞 Today & Overdue Follow-Ups', jumpTab: 'FRANCHISE', jumpSubTab: 'DUE_FOLLOWUP', highlight: 'amber' },
        { id: 'SHARE_24P_BOOKLET', label: '📘 Share 24-Page Franchise Booklet', jumpTab: 'FRANCHISE', jumpSubTab: 'COLLATERAL', highlight: 'blue' },
        ...(em === 'rathoredev136@gmail.com' ? [{ id: 'OPEN_HO_HISAB_FORM', label: '🧾 My Custodian Settlement (30d)', action: 'OPEN_HO_HISAB_MODAL', highlight: 'indigo' }] : [])
      ]
    };
  }
  if (em === 'ggoyal75top@gmail.com' || em === 'pkg70431@gmail.com') {
    return {
      roleProfile: 'PARTNER_SUPPORT_AND_SUCCESS',
      headline: 'Partner Support, Partners Directory & Certificate Eligibility Desk',
      allowedTopTabs: em === 'ggoyal75top@gmail.com' ? ['MY_ACTIONS', 'FRANCHISE', 'HIRING', 'STUDENTS', 'HELP_UNIFIED'] : ['MY_ACTIONS', 'FRANCHISE', 'STUDENTS', 'HELP_UNIFIED'],
      primaryActions: [
        { id: 'PARTNER_TICKETS', label: '🎫 Partner Support Tickets & Solutions', jumpTab: 'FRANCHISE', jumpSubTab: 'PARTNER_SUPPORT', highlight: 'emerald' },
        { id: 'PARTNERS_DIRECTORY', label: '🏢 Partners Name Directory', badge: 'Dedicated Tab', jumpTab: 'FRANCHISE', jumpSubTab: 'PARTNERS_DIRECTORY', highlight: 'blue' },
        { id: 'CERT_ELIGIBILITY', label: '📜 Check All-Time Certificate Eligibility', jumpTab: 'FRANCHISE', jumpSubTab: 'CERT_ELIGIBILITY', highlight: 'indigo' },
        ...(em === 'ggoyal75top@gmail.com' ? [{ id: 'CANDIDATE_ARCHIVE', label: '🗂️ Samyak Candidate Archive Master', jumpTab: 'HIRING', jumpSubTab: 'CANDIDATE_ARCHIVE', highlight: 'amber' }] : []),
        // v12.1.43 Gate 158: Priyanka — Partner-only, zero-salary staff onboarding L1 console (modal; no HR tab).
        ...(em === 'pkg70431@gmail.com' ? [{ id: 'PARTNER_STAFF_ONB_L1', label: '🪪 Partner Staff Onboarding (L1 Approve)', action: 'OPEN_ONB_CONSOLE_V12143', highlight: 'slate' }] : [])
      ]
    };
  }
  if ((rl.includes('hiring') && !isCounselorVariant) || em === 'avantikajhalani21.aj@gmail.com' || em === 'thisishemlatasain@gmail.com' || em === 'manishapathriya@gmail.com') {
    return {
      roleProfile: 'HIRING_COMMAND',
      headline: 'Hiring Command — Open Requisitions & Candidate Archive Master',
      allowedTopTabs: isCounselorVariant ? ['MY_ACTIONS', 'HIRING', 'STUDENTS', 'HELP_UNIFIED'] : ['MY_ACTIONS', 'HIRING', 'HELP_UNIFIED'],
      primaryActions: [
        { id: 'OPEN_REQS', label: '🎯 Open Trainer Requisitions', jumpTab: 'HIRING', jumpSubTab: 'OPEN_POSITIONS', highlight: 'emerald' },
        { id: 'CANDIDATE_ARCHIVE', label: '🗂️ Samyak Candidate Archive Master', jumpTab: 'HIRING', jumpSubTab: 'CANDIDATE_ARCHIVE', highlight: 'blue' },
        { id: 'BY_RECRUITER', label: '👤 By Person — Open Positions & SLA', jumpTab: 'HIRING', jumpSubTab: 'BY_PERSON', highlight: 'amber' }
      ]
    };
  }
  if (em === 'mamtayadav.lords@gmail.com' || em === 'ajitsingh7023@gmail.com' || (rl.includes('audit') && !isCounselorVariant)) {
    return {
      roleProfile: 'AUDIT_GOVERNANCE_DESK',
      headline: 'Audit & Payment Verification Desk — Daily Priorities',
      allowedTopTabs: ['MY_ACTIONS', 'STUDENTS', 'ACCOUNTS', 'HELP_UNIFIED'],
      primaryActions: [
        { id: 'AUDIT_VERIFY_SS', label: '🛡️ Verify Clean / Hold Tamper Screenshots', jumpTab: 'ACCOUNTS', jumpSubTab: 'PAYMENT_AUDIT', highlight: 'emerald' },
        { id: 'AUDIT_LOAN_CHARGES', label: '🏦 Approve NBFC Loan Bank Charges', jumpTab: 'ACCOUNTS', jumpSubTab: 'BYLOAN_QUEUE', highlight: 'blue' },
        { id: 'SUBMITTED_FORMS_AUDIT', label: '📋 Audit All Submitted Forms', jumpTab: 'STUDENTS', jumpSubTab: 'SUBMITTED_FORMS', highlight: 'indigo' }
      ]
    };
  }
  if (rl.includes('partner') || rl.includes('franchise')) {
    return {
      roleProfile: 'FRANCHISE_PARTNER_CENTER',
      headline: 'Center Operations — Quick Daily Actions',
      allowedTopTabs: ['MY_ACTIONS', 'LEADS', 'STUDENTS', 'HELP_UNIFIED'],
      primaryActions: [
        { id: 'NEW_ADMISSION', label: '🎓 + New Student Admission', jumpTab: 'STUDENTS', openForm: 'NEW_ADMISSION', highlight: 'emerald' },
        { id: 'DUE_RECEIPT', label: '💰 + Collect Due Fee Receipt', jumpTab: 'STUDENTS', openForm: 'DUE_RECEIPT', highlight: 'blue' },
        { id: 'APPLY_CERT', label: '📜 Apply Student Certificate (₹0 Due)', jumpTab: 'STUDENTS', openForm: 'CERTIFICATE_CCF', highlight: 'amber' },
        { id: 'RAISE_SUPPORT', label: '🎫 Raise Partner Support Ticket', action: 'OPEN_PARTNER_TICKET_MODAL', highlight: 'indigo' }
      ]
    };
  }
  // Default: Branch Counselor / Counsellor / Center Head / Branch-Manager / Faculty
  return {
    roleProfile: 'BRANCH_COUNSELOR_OPERATIONS',
    headline: 'Branch Desk — Your Top Daily Actions (1-Click Access)',
    allowedTopTabs: ['MY_ACTIONS', 'LEADS', 'STUDENTS', 'HELP_UNIFIED'],
    primaryActions: [
      { id: 'NEW_ADMISSION', label: '🎓 + New Student Admission', jumpTab: 'STUDENTS', openForm: 'NEW_ADMISSION', highlight: 'emerald' },
      { id: 'DUE_RECEIPT', label: '💰 + Collect Due Fee', jumpTab: 'STUDENTS', openForm: 'DUE_RECEIPT', highlight: 'blue' },
      { id: 'QUICK_LEAD', label: '➕ + Add Walk-In / Call Enquiry', jumpTab: 'LEADS', highlight: 'indigo' },
      { id: 'APPLY_CERT', label: '📜 Apply Certificate', jumpTab: 'STUDENTS', openForm: 'CERTIFICATE_CCF', highlight: 'amber' },
      { id: 'BRANCH_CASH', label: '🏦 Branch Cash & Submitted Forms', jumpTab: 'STUDENTS', jumpSubTab: 'SUBMITTED_FORMS', highlight: 'slate' }
    ]
  };
}

function extractCanonicalFormIdFromRemarksV1047(remarksStr, fallbackId) {
  const s = cleanStr(remarksStr);
  const m1 = s.match(/\[FID:([A-Za-z0-9_\-]+)\]/i);
  if (m1 && m1[1]) return m1[1].trim();
  const m2 = s.match(/\[((?:NEW_|DUE_|EXP-|EXP_|ADM-|DUE-)[A-Za-z0-9_\-]+)\]/i);
  if (m2 && m2[1]) return m2[1].trim();
  return cleanStr(fallbackId);
}

function enforceExactStudentTruthInMemoryV1047(deps = {}) {
  const v760 = deps.samyakV760;
  const v735 = deps.samyakV735;
  const map46k = v760 && v760.ALL_46K_BY_ID_V760;
  if (map46k && typeof map46k.set === 'function') {
    // Collapse duplicate Hanuman Sahai Sharma 2612-22419 -> 2612-22425
    if (map46k.has('2612-22419')) map46k.delete('2612-22419');
    for (const [eid, st] of Object.entries(EXACT_SHEET_STUDENT_TRUTH_V1047)) {
      const existing = map46k.get(eid) || {};
      map46k.set(eid, Object.assign({}, existing, st));
    }
    for (const [eid, arch] of Object.entries(ARCHIVED_CERT_ELIGIBLE_FALLBACK_V1047)) {
      if (!map46k.has(eid)) {
        map46k.set(eid, Object.assign({}, arch));
      } else {
        const cur = map46k.get(eid);
        cur.balanceDueRs = Math.max(0, Number(cur.totalFeeRs || arch.totalFeeRs) - Number(cur.paidFeeRs || arch.paidFeeRs));
        cur.archiveStatus = cur.archiveStatus || arch.archiveStatus;
      }
    }
  }
  const fmap = v735 && v735.LIVE_STATE_V735 && v735.LIVE_STATE_V735.submittedFormsById;
  if (fmap && typeof fmap.entries === 'function') {
    // Deduplicate Priyanshu Kumari 2612-22407 retry cash duplicate (keep single canonical ₹1,000 Cash entry)
    // Collapse SH1046-* synthetic twins when canonical [EXP-...]/[NEW_...]/[DUE_...] formId exists in remarks
    for (const [fid, f] of Array.from(fmap.entries())) {
      if (!f || !String(fid).startsWith('SH1046-')) continue;
      const canonFid = extractCanonicalFormIdFromRemarksV1047(f.remarks, fid);
      if (canonFid && canonFid !== fid) {
        if (fmap.has(canonFid)) {
          const canonObj = fmap.get(canonFid);
          if (canonObj && !f.settled) {
            canonObj.settled = false;
            canonObj.settlementStatus = 'UNSETTLED';
            canonObj.authoritativeUnsettledSheetV1046 = Boolean(f.authoritativeUnsettledSheetV1046);
          }
          fmap.delete(fid);
        } else {
          f.formId = canonFid;
          fmap.set(canonFid, f);
          fmap.delete(fid);
        }
      }
    }
    let priyanshuCashKept = null;
    for (const [fid, f] of Array.from(fmap.entries())) {
      if (!f) continue;
      const eUp = cleanStr(f.enrolmentId || (f.payload && f.payload.enrolmentId)).toUpperCase();
      const nmLow = cleanLow(f.studentName || f.studentOrTitle || '');
      if (eUp === '2612-22419') {
        fmap.delete(fid);
        continue;
      }
      if (eUp === '2612-22401') {
        f.totalFees = 25000;
        if (f.payload) { f.payload.totalFeeRs = 25000; f.payload.agreedTotalFeeRs = 25000; }
      }
      if ((eUp === '2612-22407' || (nmLow.includes('priyanshu') && cleanLow(f.branch).includes('kalkaji'))) && Number(f.amountRs) === 1000 && cleanLow(f.mode) === 'cash') {
        if (!priyanshuCashKept) {
          priyanshuCashKept = fid;
          f.enrolmentId = '2612-22407';
          f.studentName = 'Priyanshu Kumari';
        } else if (fid !== priyanshuCashKept) {
          fmap.delete(fid);
        }
      }
    }
    // Ensure Shruti Shukla 2612-22452 & Hanuman Sahai Sharma 2612-22425 exist in Submitted Forms
    if (!Array.from(fmap.values()).some(x => cleanStr(x && x.enrolmentId).toUpperCase() === '2612-22452')) {
      fmap.set('SH1047-NEW-10696', {
        formId: 'SH1047-NEW-10696',
        sheetTab: 'NEW',
        sheetRow: 10696,
        submittedDate: '2026-12-11',
        formType: 'NEW_ADMISSION',
        formTypeLabel: '🎓 New Admission',
        subTagGroup: 'NEW',
        enrolmentId: '2612-22452',
        studentName: 'Shruti Shukla',
        studentOrTitle: 'Shruti Shukla · Diploma in Data Analytics (Excel, SQL & BI)',
        mobile: '9560536226',
        branch: 'DL - Delhi - Rohini Sec 8',
        course: 'Diploma in Data Analytics (Excel, SQL & BI)',
        amountRs: 5000,
        totalFees: 35000,
        mode: 'PayTM QR Code',
        receiptNo: '202660',
        submittedBy: 'DL - Shweta Dubey',
        addedBy: 'DL - Shweta Dubey',
        settled: true,
        settlementStatus: 'PARTNER_DIRECT',
        fromSheetTruth: true
      });
    }
    if (!Array.from(fmap.values()).some(x => cleanStr(x && x.enrolmentId).toUpperCase() === '2612-22425')) {
      fmap.set('SH1047-NEW-10668', {
        formId: 'SH1047-NEW-10668',
        sheetTab: 'NEW',
        sheetRow: 10668,
        submittedDate: '2026-12-10',
        formType: 'NEW_ADMISSION',
        formTypeLabel: '🎓 New Admission',
        subTagGroup: 'NEW',
        enrolmentId: '2612-22425',
        studentName: 'Hanuman Sahai Sharma',
        studentOrTitle: 'Hanuman Sahai Sharma · Desktop Publishing (DTP — CorelDRAW, Photoshop & InDesign)',
        mobile: '9950183401',
        branch: 'RJ - Jaipur - Pratap Nagar',
        course: 'Desktop Publishing (DTP — CorelDRAW, Photoshop & InDesign)',
        amountRs: 1000,
        totalFees: 8500,
        mode: 'PayTM QR Code',
        receiptNo: '711',
        submittedBy: 'JP - Deepika Chaudhary',
        addedBy: 'JP - Deepika Chaudhary',
        settled: true,
        settlementStatus: 'ONLINE_QR_VERIFIED',
        fromSheetTruth: true
      });
    }
  }
}

async function ensureV1047TablesAndBootSync(pool, deps = {}) {
  enforceExactStudentTruthInMemoryV1047(deps);
  if (!pool || typeof pool.query !== 'function') return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS samyak_hisab_kitab_entries_v1047 (
        entry_id VARCHAR(64) PRIMARY KEY,
        custodian VARCHAR(32) NOT NULL,
        entry_type VARCHAR(40) NOT NULL,
        date_ymd VARCHAR(16) NOT NULL,
        from_to_person TEXT,
        for_branch TEXT,
        purpose_category VARCHAR(64),
        narration TEXT,
        amount_received_rs NUMERIC(14,2) DEFAULT 0,
        amount_spent_rs NUMERIC(14,2) DEFAULT 0,
        balance_after_rs NUMERIC(14,2) DEFAULT 0,
        utr_or_slip_ref TEXT,
        proof_key TEXT,
        checked_status VARCHAR(24) DEFAULT 'PENDING',
        submitted_by_email TEXT,
        audited_by_email TEXT,
        payload_json JSONB,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS samyak_student_cancellations_v1047 (
        request_id VARCHAR(64) PRIMARY KEY,
        enrolment_id VARCHAR(32) NOT NULL,
        student_name TEXT,
        branch TEXT,
        reason TEXT,
        requested_by_email TEXT,
        status VARCHAR(24) DEFAULT 'PENDING_CMD_ACCOUNTS_APPROVAL',
        decided_by_email TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `).catch(() => {});

    // Ruling A3: Reactivate mamtayadav.lords@gmail.com as Audit (ALL branches) & sync 6 HUB<->WS1 accounts in PG
    const accessSyncRows = [
      ['mamtayadav.lords@gmail.com', 'JP - Mamta Yadav', 'Audit', 'ALL', true],
      ['khanmdzahid@gmail.com', 'JP - Zahid Khan', 'Infra Support', 'RJ - Jaipur - Corporate Office (Sodala)', true],
      ['panwarsep@gmail.com', 'JP - Ankit Singh', 'Technical Support', 'RJ - Jaipur - Corporate Office (Sodala)', true],
      ['manishapathriya@gmail.com', 'JP - Manisha Pathriya', 'HR & Hiring', 'Head Office', true],
      ['mishrapreeti1821@gmail.com', 'JP - Preeti Mishra', 'Faculty', 'RJ - Jaipur - Sanganer', true],
      ['najay57@gmail.com', 'BRN - Ajay Nagar', 'Partner + Faculty + Counselor', 'RJ - Baran - Deendayal Park Rd', true],
      ['tinadamar12@gmail.com', 'MDS - Tina Damar', 'Counselor', 'MP - Mandsaur - BPL Chouraha', true]
    ];
    for (const [em, nm, rl, br, act] of accessSyncRows) {
      await pool.query(
        `INSERT INTO staff_users (email, full_name, role, branch_code, is_active)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (email) DO UPDATE SET full_name = EXCLUDED.full_name, role = EXCLUDED.role, branch_code = EXCLUDED.branch_code, is_active = EXCLUDED.is_active`,
        [em, nm, rl, br, act]
      ).catch(() => {});
      await pool.query(
        `UPDATE mumbai_portal_access_v52 SET staff_name = $2, role_name = $3, is_active = $4 WHERE LOWER(TRIM(email)) = $1`,
        [em, nm, rl, act]
      ).catch(() => {});
    }

    // Load persisted Hisab Kitab form entries from PostgreSQL on boot so restarts preserve live submissions!
    const dbEntries = await pool.query(`SELECT payload_json, checked_status, proof_key FROM samyak_hisab_kitab_entries_v1047 ORDER BY created_at ASC`).catch(() => ({ rows: [] }));
    if (dbEntries && Array.isArray(dbEntries.rows)) {
      for (const r of dbEntries.rows) {
        const p = r.payload_json;
        if (!p || !p.entryId || !p.custodian) continue;
        if (r.proof_key) STATE_V1047.usedProofOrUtrKeys.add(r.proof_key);
        const cArr = STATE_V1047.custodianRows30d[p.custodian] || [];
        if (!cArr.some(x => x.entryId === p.entryId)) {
          p.checkedStatus = r.checked_status || p.checkedStatus || 'PENDING';
          cArr.unshift(p);
          STATE_V1047.custodianRows30d[p.custodian] = cArr;
          if (p.checkedStatus === 'PENDING') STATE_V1047.pendingAuditEntries.unshift(p);
        }
      }
    }

    // Purge SH1046-* duplicate twins in samyak_submitted_forms_v751 where canonical [EXP-*]/[NEW_*]/[DUE_*] already exists
    await pool.query(`
      DELETE FROM samyak_submitted_forms_v751 s
       WHERE s.form_id LIKE 'SH1046-%'
         AND EXISTS (
           SELECT 1 FROM samyak_submitted_forms_v751 c
            WHERE c.form_id <> s.form_id
              AND c.form_id NOT LIKE 'SH1046-%'
              AND POSITION('[' || c.form_id || ']' IN COALESCE(s.remarks, '')) > 0
         )
    `).catch(() => {});

    // Mark resolved Dec-11 wishes as DEPLOYED in PG while keeping policy-rejected wishes clearly marked
    const resolvedWishIds = [
      'WISH-029154', 'WISH-809368', 'WISH-870184', 'WISH-961325', 'WISH-010830',
      'WISH-253155', 'WISH-849827', 'WISH-987673', 'WISH-282000', 'WISH-954320',
      'WISH-759747', 'WISH-174098', 'WISH-828602', 'WISH-349590', 'WISH-580242',
      'WISH-918900', 'WISH-944650', 'WISH-570328', 'WISH-913091', 'WISH-043723',
      'WISH-049386', 'WISH-920339', 'WISH-963930'
    ];
    await pool.query(
      `UPDATE samyak_portal_wish_queue_v710 SET nightly_batch_status = 'DEPLOYED', cmd_decision = 'DEPLOYED_V1047' WHERE wish_id = ANY($1::text[])`,
      [resolvedWishIds]
    ).catch(() => {});
    await pool.query(
      `UPDATE samyak_portal_wish_queue_v710 SET nightly_batch_status = 'NOT_NEEDED', cmd_decision = 'REJECTED_POLICY' WHERE wish_id = ANY($1::text[])`,
      [['WISH-493008', 'WISH-703613', 'WISH-476449']]
    ).catch(() => {});
  } catch (_eBoot) {}
}

function computePendingOnboardingEmployeesV1047(deps = {}, isRakeshBrandOwnedOnly = false) {
  const v820 = deps.samyakV820;
  const masterList = (v820 && v820.STATE_V820 && Array.isArray(v820.STATE_V820.masterEmployees))
    ? v820.STATE_V820.masterEmployees
    : [];
  const submittedEmails = new Set();
  const submittedMobiles = new Set();
  const submittedNames = new Set();
  const onbList = (v820 && v820.STATE_V820 && Array.isArray(v820.STATE_V820.onboardingRecords))
    ? v820.STATE_V820.onboardingRecords
    : [];
  for (const o of onbList) {
    if (!o) continue;
    if (o.email) submittedEmails.add(cleanLow(o.email));
    const m = cleanStr(o.mobile || o.phone).replace(/\D/g, '').slice(-10);
    if (m.length === 10) submittedMobiles.add(m);
    if (o.fullName) submittedNames.add(cleanLow(o.fullName).replace(/[^a-z0-9]/g, ''));
  }
  const boSet = new Set(((seedAccessV445 && seedAccessV445.brandOwnedBranches) || []).map(cleanLow));
  boSet.add('head office');
  boSet.add('rj - jaipur - corporate office (sodala)');
  boSet.add('rj - jaipur - corporate office');

  const pending = [];
  for (const emp of masterList) {
    if (!emp) continue;
    const st = cleanLow(emp.status || 'active');
    if (st.includes('exit') || st.includes('inactive') || st.includes('left')) continue;
    const br = cleanStr(emp.homeBranch || emp.branch || 'Head Office');
    if (isRakeshBrandOwnedOnly) {
      const brLow = cleanLow(br);
      if (!boSet.has(brLow) && !brLow.includes('jaipur') && !brLow.includes('kota') && !brLow.includes('kalkaji') && !brLow.includes('mira road') && !brLow.includes('south bopal') && !brLow.includes('dausa') && !brLow.includes('head office')) {
        continue;
      }
    }
    const em = cleanLow(emp.email);
    const mob = cleanStr(emp.mobile || emp.phone).replace(/\D/g, '').slice(-10);
    const nmKey = cleanLow(emp.fullName || emp.name).replace(/[^a-z0-9]/g, '');
    const hasSubmitted = Boolean(
      emp.onboardingSubmitted ||
      (em && submittedEmails.has(em)) ||
      (mob.length === 10 && submittedMobiles.has(mob)) ||
      (nmKey && submittedNames.has(nmKey))
    );
    if (!hasSubmitted) {
      pending.push({
        empCode: cleanStr(emp.displayEmpCode || emp.empCode || 'PENDING_SMYK'),
        fullName: cleanStr(emp.fullName || emp.name),
        email: cleanStr(emp.email),
        branch: br,
        role: cleanStr(emp.role || 'Staff'),
        onboardingStatus: 'NOT_SUBMITTED',
        onboardingFormUrl: 'https://portal.samyakinfotech.com/?form=onboarding'
      });
    }
  }
  return pending;
}

function buildPublicSummaryV1047(deps = {}) {
  const v1046 = deps.samyakV1046Sync;
  const custTot = v1046 && v1046.STATE_V1046 ? v1046.STATE_V1046.custodianTotalRs : 309349.5;
  return {
    version: VER_V1047,
    gasVersionTarget: GAS_VER_V1047,
    hisabKitabLockedSheetId: '113VEkNIcCGdsG-3dm7Q5TFDipUrAe8lzo1vSj5JtT78',
    hisabKitabManualEditsLocked: true,
    hoExpensesCustodiansSettlementFormActive: true,
    custodianViewMaxDays: 30,
    custodianTotalRs: custTot,
    zeroNegativeBalanceGuardActive: true,
    rulingA1ImmediatePostWithPendingAudit: true,
    rulingA2FranchiseB2bDevKomalCmdLock: true,
    rulingA3MamtaAuditReactivatedAndDeleteBlocked: true,
    allTimeCertificateArchiveLookupActive: true,
    hrPendingOnboardingTabActive: true,
    whatMattersMostRoleUxActive: true,
    metaFranchise10777WebhookActive: true,
    voicePlaybook60sSyncActive: true
  };
}

function mountSamyakV1047Routes(app, deps = {}) {
  const { getPool, samyakV1046Sync, samyakV700, samyakV735, samyakV760, samyakV820, samyakV854 } = deps;

  enforceExactStudentTruthInMemoryV1047(deps);

  // ==========================================================================
  // GLOBAL MIDDLEWARE INTERCEPTORS (Ruling A2, Ruling A3, Exact Student Fees,
  // Submitted Forms `?search=` Alias, All-Time Cert Bridge & HR Pending Tab)
  // ==========================================================================
  app.use((req, res, next) => {
    const p = req.path || '';
    const viewer = resolveViewerV1047(req);

    // 1. Ruling A3: Hard-block any direct student DELETE call (`WISH-476449` Omem Tanyang)
    if (req.method === 'DELETE' && p.startsWith('/api/v70/students')) {
      return res.status(403).json({
        ok: false,
        code: 'STUDENT_DELETION_FORBIDDEN_RULING_A3',
        error: 'Direct student deletion is permanently disabled to protect financial & academic audit history. Submit a Maker-Checker Admission Cancellation Request for Accounts/CMD approval instead.'
      });
    }

    // 2. `/health` enrichment with `lockedHisabFormRbacUxV1047` & `GAS v32.9`
    if (p === '/health') {
      const origJsonH = res.json.bind(res);
      res.json = function (body) {
        try {
          if (body && typeof body === 'object') {
            body.version = VER_V1047;
            body.lockedHisabFormRbacUxV1047 = buildPublicSummaryV1047(deps);
            if (body.hisab100PctSheetPortalSyncV1046) {
              body.hisab100PctSheetPortalSyncV1046.version = VER_V1047;
              body.hisab100PctSheetPortalSyncV1046.gasVersionTarget = GAS_VER_V1047;
            }
          }
        } catch (_eH) {}
        return origJsonH(body);
      };
    }

    // 3. Ruling A2 (`Franchise Row 80`): Strict Franchise B2B Isolation!
    //    - Strictly CMD, Dev & Komal see all B2B leads, timelines, bulk round-robin & team performance.
    //    - Girish Goyal & Priyanka Joshi are blocked (`403`) from B2B Sales Leads/Sales Performance (they keep Partner Support, Partner Master, Suite, Hiring, Placements).
    //    - Other BDMs (`Shilpa`, `Gautam`, `Karan`) are hard-scoped to their own assigned leads ONLY!
    if (p.startsWith('/api/v854/franchise-leads') && !p.includes('/webhooks/') && !p.includes('/meta-round-robin-status')) {
      if (viewer.isGirish || viewer.isPriyanka) {
        return res.status(403).json({
          ok: false,
          code: 'FRANCHISE_B2B_RULING_A2_ISOLATED',
          error: 'Per Franchise Row 80 Governance (Ruling A2), Franchise B2B Sales Lead CRM is restricted to CMD, Dev Rathore, Komal Rathore, and own-lead BDMs. Partner Support & Partner Master remain active.'
        });
      }
      if (viewer.otherBdmName && !FRANCHISE_BULK_ADMIN_EMAILS_V1047.has(viewer.email)) {
        if (p.endsWith('/bulk-action') || p.endsWith('/export.csv') || p.includes('import-meritto') || p.includes('preview-meritto') || p.includes('commit-meritto')) {
          return res.status(403).json({
            ok: false,
            code: 'BDM_CROSS_LEAD_ACTION_FORBIDDEN',
            error: 'Only CMD, Dev Rathore, and Komal Rathore can run team-wide bulk actions or imports.'
          });
        }
      }
      if (viewer.otherBdmName && !viewer.isFullFranchiseB2b) {
        // Legacy own-lead fallback only for non-team BDMs (all 5 core Franchise Team members are in FRANCHISE_B2B_FULL_AUTH_EMAILS_V1047)
        const m360 = p.match(/\/api\/v854\/franchise-leads\/([^/]+)\/360/i);
        if (m360 && samyakV854 && samyakV854.STATE_V854 && samyakV854.STATE_V854.leadsById) {
          const lid = decodeURIComponent(m360[1]);
          const ld = samyakV854.STATE_V854.leadsById.get(lid);
          if (ld && cleanLow(ld.ownerEmail) !== viewer.email && !cleanLow(ld.ownerName).includes(cleanLow(viewer.otherBdmName.split(' ')[0]))) {
            return res.status(403).json({
              ok: false,
              code: 'BDM_OWN_LEADS_ONLY_RULING_A2',
              error: 'Access Restricted (Franchise Row 80): You can only view 360 timelines and call logs for your own assigned leads.'
            });
          }
        }
        // Force `bucket=MINE` and `owner=self` on list queries so other BDMs never see another BDM's leads
        if (req.method === 'GET' && p === '/api/v854/franchise-leads') {
          req.query.bucket = 'MINE';
          req.query.owner = viewer.otherBdmName;
        }
      }
    }

    if (p === '/api/v93/franchise/sales-performance') {
      if (viewer.isGirish || viewer.isPriyanka) {
        return res.status(403).json({
          ok: false,
          code: 'FRANCHISE_SALES_PERF_RULING_A2_ISOLATED',
          error: 'Franchise B2B Sales Team Performance is restricted to CMD, Dev Rathore, and Komal Rathore (each BDM sees only own metrics).'
        });
      }
      if (viewer.otherBdmName && !viewer.isFullFranchiseB2b) {
        const origJsonPerf = res.json.bind(res);
        res.json = function (body) {
          try {
            if (body && Array.isArray(body.executives)) {
              const firstTok = cleanLow(viewer.otherBdmName.split(' ')[0]);
              body.executives = body.executives.filter(ex =>
                cleanLow(ex.email) === viewer.email || cleanLow(ex.executiveName).includes(firstTok)
              );
              body.rulingA2IsolatedToSelf = true;
            }
          } catch (_ePf) {}
          return origJsonPerf(body);
        };
      }
    }

    // 4. `/api/v735/submitted-forms`: Support `?search=` alias for `?q=` + deduplicate retry twins
    if (p === '/api/v735/submitted-forms') {
      if (req.query && req.query.search && !req.query.q) {
        req.query.q = req.query.search;
      }
      enforceExactStudentTruthInMemoryV1047(deps);
      const origJsonSf = res.json.bind(res);
      res.json = function (body) {
        try {
          if (body && Array.isArray(body.items)) {
            const canonicalIdsPresent = new Set(
              body.items
                .filter(x => x && x.formId && !String(x.formId).startsWith('SH1046-'))
                .map(x => cleanStr(x.formId).toUpperCase())
            );
            const seenSig = new Set();
            const deduped = [];
            for (const it of body.items) {
              if (!it) continue;
              const rawFid = cleanStr(it.formId);
              if (rawFid.startsWith('SH1046-')) {
                const embeddedCanon = extractCanonicalFormIdFromRemarksV1047(it.remarks, rawFid);
                if (embeddedCanon && embeddedCanon !== rawFid) {
                  if (canonicalIdsPresent.has(embeddedCanon.toUpperCase())) {
                    continue;
                  }
                  it.formId = embeddedCanon;
                }
              }
              const eid = cleanStr(it.enrolmentId).toUpperCase();
              if (eid === '2612-22419') continue;
              if (eid === '2612-22401') it.totalFees = 25000;
              const canonKey = cleanStr(it.formId).toUpperCase();
              const sig = eid && it.formType === 'NEW_ADMISSION'
                ? `NEW|${eid}|${Number(it.amountRs || 0)}`
                : `FID|${canonKey}`;
              if (seenSig.has(sig)) continue;
              seenSig.add(sig);
              deduped.push(it);
            }
            body.items = deduped;
            if (typeof body.total === 'number') body.total = deduped.length;
            if (typeof body.count === 'number') body.count = deduped.length;
          }
        } catch (_eSf) {}
        return origJsonSf(body);
      };
    }

    // 5. `/api/v70/students`: Enforce exact agreed sheet fees (`Masoom Goyal 2612-22401 = 25000/15000`, `Hanuman 2612-22425 = 8500/1000`, `Shruti 2612-22452 = 35000/5000`)
    if (p === '/api/v70/students') {
      if (req.query && req.query.search && !req.query.q) {
        req.query.q = req.query.search;
      }
      enforceExactStudentTruthInMemoryV1047(deps);
      const origJsonSt = res.json.bind(res);
      res.json = function (body) {
        try {
          if (body && Array.isArray(body.items)) {
            body.items = body.items.filter(st => cleanStr(st && st.enrolmentId).toUpperCase() !== '2612-22419');
            for (const st of body.items) {
              if (!st) continue;
              const eid = cleanStr(st.enrolmentId || st.id || st.studentId).toUpperCase();
              const exact = EXACT_SHEET_STUDENT_TRUTH_V1047[eid] ||
                (cleanLow(st.studentName) === 'masoom goyal' ? EXACT_SHEET_STUDENT_TRUTH_V1047['2612-22401'] : null);
              if (exact) {
                st.enrolmentId = exact.enrolmentId;
                st.studentId = exact.enrolmentId;
                st.totalFeeRs = exact.totalFeeRs;
                st.paidFeeRs = Math.max(Number(st.paidFeeRs || 0), exact.paidFeeRs);
                st.balanceDueRs = Math.max(0, st.totalFeeRs - st.paidFeeRs);
                st.dueFeeRs = st.balanceDueRs;
                st.mobile = st.mobile || exact.mobile;
              }
              if (ARCHIVED_CERT_ELIGIBLE_FALLBACK_V1047[eid]) {
                st.archiveStatus = ARCHIVED_CERT_ELIGIBLE_FALLBACK_V1047[eid].archiveStatus;
                st.archiveBadge = 'Archived (₹0 Due <= 10-Nov) — Active for Certificate';
              }
            }
            const qRaw = cleanLow((req.query && (req.query.q || req.query.search)) || '');
            if (qRaw) {
              for (const exact of Object.values(EXACT_SHEET_STUDENT_TRUTH_V1047)) {
                const hay = cleanLow(`${exact.enrolmentId} ${exact.studentName} ${exact.mobile} ${exact.branch}`);
                if (hay.includes(qRaw) && !body.items.some(x => cleanStr(x.enrolmentId || x.studentId).toUpperCase() === exact.enrolmentId)) {
                  body.items.unshift(Object.assign({ studentId: exact.enrolmentId, dueFeeRs: exact.balanceDueRs, status: 'Active' }, exact));
                }
              }
            }
          }
        } catch (_eSt) {}
        return origJsonSt(body);
      };
    }

    // 6. `/api/v82/hr-master-suite`: Inject `pendingOnboardingEmployees` tab (`HR R13` / `WISH-010830`)
    if (p === '/api/v82/hr-master-suite') {
      const origJsonHr = res.json.bind(res);
      res.json = function (body) {
        try {
          if (body && body.ok) {
            const pendingList = computePendingOnboardingEmployeesV1047(deps, viewer.isRakeshHr);
            body.pendingOnboardingEmployees = pendingList;
            body.pendingOnboardingCount = pendingList.length;
            if (Array.isArray(body.tabs) && !body.tabs.some(t => (t && (t.id === 'PENDING_ONBOARDING' || t === 'PENDING_ONBOARDING')))) {
              body.tabs.push({ id: 'PENDING_ONBOARDING', label: `Pending Onboarding (${pendingList.length})` });
            }
          }
        } catch (_eHr) {}
        return origJsonHr(body);
      };
    }

    // 7. HR R12 mandatory branch validation runs inside samyak_v820 right AFTER the 409 One-Time Duplicate Lock (preserving G64.9 409!)

    // 8. `/api/v93/franchise/cert-eligibility-check`: Bridge All-Time / Archived <=10-Nov students (`2603-22249`, `2604-21227`) & allow Counselors/Sub-Admins too!
    if (p === '/api/v93/franchise/cert-eligibility-check') {
      const q = cleanLow((req.query && (req.query.q || req.query.enrolmentId || req.query.mobile)) || '');
      if (q) {
        enforceExactStudentTruthInMemoryV1047(deps);
      }
    }

    // 9. Correction Form submit reliability (`WISH-174098`): Ensure missing optional fields on `/api/v735/forms/submit` for `CORRECTION` never fail
    if (req.method === 'POST' && p === '/api/v735/forms/submit' && req.body) {
      const ft = cleanStr(req.body.formType).toUpperCase();
      if (ft.includes('CORRECTION') || ft.includes('UPDATE')) {
        if (!req.body.mode) req.body.mode = 'N/A (Record Update)';
        if (req.body.paidNowRs == null) req.body.paidNowRs = 0;
        if (!req.body.correctionCategory && req.body.payload && req.body.payload.correctionCategory) {
          req.body.correctionCategory = req.body.payload.correctionCategory;
        }
      }
    }

    return next();
  });

  // ==========================================================================
  // A. LOCKED HISAB KITAB: LAST-30-DAYS VIEW-ONLY CUSTODIAN LEDGER (RULING A1)
  // ==========================================================================
  app.get('/api/v1047/hisab-kitab/custodian-ledger-30d', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    const viewer = resolveViewerV1047(req);
    // v12.1.43 (TKT-2026-1043): Audit no longer sees every custodian — CMD / HO Admin (Sub-Admin) / Accounts (incl. Shankar) only.
    const canViewAllCustodians = Boolean(viewer.isCmd || viewer.isShankar || viewer.isAccounts || viewer.isSubAdmin);
    if (!canViewAllCustodians && !viewer.isCustodian) {
      return res.status(403).json({
        ok: false,
        code: 'CUSTODIAN_OR_CMD_ACCOUNTS_ONLY',
        error: 'Locked Hisab Kitab 30-Day Ledger is restricted to the HQ Custodians (own rows only), Accounts, HO Admin, and CMD.'
      });
    }

    // v12.1.36: Read custodian balances from unified Cash SSOT (`v12132`) so ALL 4 Cash Surfaces agree to ₹0.00!
    let ssotCustMap = null;
    try {
      const cashSsotMod = require('./samyak_v12132_cash_ssot_forms_audit_engine');
      const pool = typeof getPool === 'function' ? getPool() : null;
      if (cashSsotMod && typeof cashSsotMod.computeCanonicalCashSsotV12132 === 'function') {
        const ssot = await cashSsotMod.computeCanonicalCashSsotV12132(pool);
        if (ssot && Array.isArray(ssot.custodians)) {
          ssotCustMap = {};
          for (const c of ssot.custodians) {
            if (c && c.name) ssotCustMap[c.name] = Number(c.cashInHandRs || 0);
          }
        }
      }
    } catch (_eSsot47) {}
    const liveCustMap = ssotCustMap || (samyakV1046Sync && samyakV1046Sync.STATE_V1046 && samyakV1046Sync.STATE_V1046.custodians10) || seedHk30d.custodianBalancesRs || seedHk30d.custodians10 || {};
    const cutoffYmd = cutoff30DaysYmdIstV1047();

    // Non-CMD / Non-Accounts/Audit/Sub-Admin custodians are STRICTLY locked to their own custodian tab & max 30 days!
    let targetCustodians = [];
    if (canViewAllCustodians) {
      const reqCustRaw = cleanStr(req.query.custodian || 'ALL');
      const reqCustCanon = normalizeCustodianCanonicalV1047(reqCustRaw);
      targetCustodians = (reqCustRaw && reqCustRaw.toUpperCase() !== 'ALL' && reqCustCanon)
        ? [reqCustCanon]
        : CUSTODIAN_NAMES_10_V1047.slice();
    } else {
      const own = viewer.custodianName;
      const reqCustRaw = cleanStr(req.query.custodian || '');
      const reqCustCanon = normalizeCustodianCanonicalV1047(reqCustRaw) || reqCustRaw;
      if (reqCustCanon && cleanLow(reqCustCanon) !== cleanLow(own)) {
        return res.status(403).json({
          ok: false,
          code: 'CROSS_CUSTODIAN_VIEW_FORBIDDEN',
          error: `Custodian Isolation: ${own} can only view ${own}'s own last-30-days rows.`
        });
      }
      targetCustodians = [own];
    }

    const rows = [];
    const balances = {};
    const custodianSubtotals = {};
    for (const c of targetCustodians) {
      balances[c] = Math.max(0, Number(liveCustMap[c] || 0));
      custodianSubtotals[c] = getLiveCustodianRecdSettledTotalsV1047(c);
      const cRows = STATE_V1047.custodianRows30d[c] || [];
      for (const r of cRows) {
        if (r && cleanStr(r.dateYmd) >= cutoffYmd && r.checkedStatus !== 'VOID') {
          rows.push(Object.assign({}, r, {
            amountReceivedRs: Math.max(0, Number(r.amountReceivedRs || 0)),
            amountSpentRs: Math.max(0, Number(r.amountSpentRs || 0)),
            balanceAfterRs: Math.max(0, Number(r.balanceAfterRs || 0)),
            viewOnly: true,
            editable: false
          }));
        }
      }
    }
    rows.sort((a, b) => String(b.dateYmd).localeCompare(String(a.dateYmd)) || Number(b.sheetRow || 0) - Number(a.sheetRow || 0));

    return res.json({
      ok: true,
      version: VER_V1047,
      gasVersionTarget: GAS_VER_V1047,
      formTitle: 'HO Expenses / Custodians Settlement Form',
      sheetLockedAgainstManualEdits: true,
      viewOnlyRows: true,
      editableCellsCount: 0,
      maxDaysAllowed: 30,
      cutoff30DaysYmd: cutoffYmd,
      directSheetLinkAllowed: Boolean(viewer.isCmd || viewer.isShankar),
      viewerScope: (viewer.isCmd || viewer.isShankar) ? 'ALL_10_CUSTODIANS_AND_AUDIT' : `OWN_CUSTODIAN_30D_ONLY:${viewer.custodianName}`,
      custodianBalancesRs: balances,
      custodianSubtotals,
      canAuditApprove: Boolean(viewer.isCmd || viewer.isShankar || viewer.isAccounts),
      totalVisibleBalanceRs: Number(Object.values(balances).reduce((s, v) => s + Math.max(0, v), 0).toFixed(2)),
      validEntryTypes: Array.from(VALID_HISAB_ENTRY_TYPES_V1047),
      validCategories: VALID_HISAB_CATEGORIES_V1047,
      rowsCount: rows.length,
      rows,
      pendingAuditCount: (viewer.isCmd || viewer.isShankar) ? STATE_V1047.pendingAuditEntries.filter(x => x.checkedStatus === 'PENDING').length : undefined,
      discrepancyReconciliations: (viewer.isCmd || viewer.isShankar) ? seedHk30d.discrepancyReconciliations : undefined
    });
  });

  // ==========================================================================
  // B. "HO EXPENSES / CUSTODIANS SETTLEMENT FORM" — VALIDATED IMMEDIATE POST
  //    TO LOCKED HISAB KITAB + ZERO-NEGATIVE GUARD + SHANKAR/CMD AUDIT (A1)
  // ==========================================================================
  async function handleHoExpensesCustodianFormSubmitV1047(req, res) {
    const viewer = resolveViewerV1047(req);
    if (!viewer.isCmd && !viewer.isAccounts && !viewer.isCustodian) {
      return res.status(403).json({
        ok: false,
        code: 'CUSTODIAN_FORM_FORBIDDEN',
        error: 'Only the 10 HQ Custodians, Accounts (Shankar), and CMD can submit the HO Expenses / Custodians Settlement Form.'
      });
    }

    const b = req.body || {};
    const custodian = (viewer.isCmd || viewer.isShankar)
      ? cleanStr(b.custodian || viewer.custodianName || 'Shankar')
      : viewer.custodianName;

    if (!CUSTODIAN_NAMES_10_V1047.includes(custodian)) {
      return res.status(400).json({ ok: false, code: 'INVALID_CUSTODIAN', error: `Custodian must be one of: ${CUSTODIAN_NAMES_10_V1047.join(', ')}` });
    }

    const entryType = cleanStr(b.entryType || 'HO_EXPENSE_PAID').toUpperCase();
    if (!VALID_HISAB_ENTRY_TYPES_V1047.has(entryType)) {
      return res.status(400).json({ ok: false, code: 'INVALID_ENTRY_TYPE', error: `entryType must be one of: ${Array.from(VALID_HISAB_ENTRY_TYPES_V1047).join(', ')}` });
    }

    const amountRs = Number(Number(b.amountRs || 0).toFixed(2));
    if (!Number.isFinite(amountRs) || amountRs <= 0) {
      return res.status(400).json({ ok: false, code: 'INVALID_AMOUNT_POSITIVE_REQUIRED', error: 'Amount (₹) must be greater than ₹0.' });
    }

    const narration = cleanStr(b.narration || b.remarks || '');
    if (narration.length < 5) {
      return res.status(400).json({ ok: false, code: 'NARRATION_REQUIRED', error: 'Please enter a clear purpose/narration (at least 5 characters).' });
    }

    const purposeCategory = cleanStr(b.purposeCategory || (entryType === 'BANK_CDM_DEPOSIT' ? 'CashtoBank' : (entryType === 'CASH_IN_RECEIVED' ? 'RecdfromBranch' : 'UtilityExpense')));
    const forBranch = cleanStr(b.forBranch || 'CO');
    const fromToPerson = cleanStr(b.fromToPerson || b.toCustodian || (entryType === 'BANK_CDM_DEPOSIT' ? 'IDFC Bank' : 'Vendor / Office'));
    const utrOrSlipRef = cleanStr(b.utrOrSlipRef || b.utr || b.cdmSlipNo || '');
    const proofDataOrUrl = cleanStr(b.proofUrl || b.attachmentDataUrl || b.billProof || '');
    const toCustodian = cleanStr(b.toCustodian || '');

    if (entryType === 'BANK_CDM_DEPOSIT' && utrOrSlipRef.length < 4) {
      return res.status(400).json({
        ok: false,
        code: 'MANDATORY_BANK_UTR_OR_CDM_SLIP',
        error: 'Bank / CDM Deposit requires a valid Bank Transaction ID / UTR / CDM Slip Reference.'
      });
    }
    if ((entryType === 'HO_EXPENSE_PAID' || entryType === 'BANK_CDM_DEPOSIT') && !proofDataOrUrl && !utrOrSlipRef) {
      return res.status(400).json({
        ok: false,
        code: 'MANDATORY_PROOF_ATTACHMENT',
        error: 'Bill / Voucher / Deposit Slip attachment or verified Receipt/UTR Reference is mandatory for HO Expenses and Bank Deposits.'
      });
    }
    if (entryType === 'INTER_CUSTODIAN_TRANSFER') {
      if (!CUSTODIAN_NAMES_10_V1047.includes(toCustodian) || toCustodian === custodian) {
        return res.status(400).json({
          ok: false,
          code: 'INVALID_RECEIVER_CUSTODIAN',
          error: 'Select a valid receiving HQ Custodian (different from sender custodian).'
        });
      }
    }

    // Duplicate UTR / Proof hash blocker
    const proofKey = (utrOrSlipRef ? `UTR:${cleanLow(utrOrSlipRef)}` : '') ||
      (proofDataOrUrl ? `PROOF:${crypto.createHash('sha256').update(proofDataOrUrl).digest('hex').slice(0, 24)}` : '');
    if (!viewer.isDryRun && proofKey && STATE_V1047.usedProofOrUtrKeys.has(proofKey)) {
      return res.status(409).json({
        ok: false,
        code: 'DUPLICATE_PROOF_OR_UTR_BLOCKED',
        error: 'Duplicate Bank UTR / CDM Slip / Bill Proof detected! This reference has already been submitted in Hisab Kitab.'
      });
    }

    // Strict Zero-Negative Balance Lock!
    const liveCustMap = (samyakV1046Sync && samyakV1046Sync.STATE_V1046 && samyakV1046Sync.STATE_V1046.custodians10) || seedHk30d.custodianBalancesRs || seedHk30d.custodians10 || {};
    const currentBalRs = Math.max(0, Number(liveCustMap[custodian] || 0));
    const isOutflow = entryType !== 'CASH_IN_RECEIVED';
    if (isOutflow && amountRs > currentBalRs + 0.001) {
      return res.status(400).json({
        ok: false,
        code: 'ZERO_NEGATIVE_BALANCE_GUARD',
        error: `Blocked by Zero-Negative Policy: Outflow ₹${amountRs.toLocaleString('en-IN')} exceeds ${custodian}'s live cash in hand (₹${currentBalRs.toLocaleString('en-IN')}). Balance can never be negative.`
      });
    }

    const newBalRs = isOutflow
      ? Math.max(0, Number((currentBalRs - amountRs).toFixed(2)))
      : Number((currentBalRs + amountRs).toFixed(2));
    const dateYmd = cleanStr(b.dateYmd && /^\d{4}-\d{2}-\d{2}$/.test(b.dateYmd) ? b.dateYmd : todayYmdIstV1047());
    const entryId = `HKF-${dateYmd.replace(/-/g, '').slice(2)}-${String(Date.now()).slice(-5)}-${Math.floor(100 + Math.random() * 899)}`;
    const checkedStatus = 'PENDING';

    const entryRecord = {
      entryId,
      custodian,
      entryType,
      sheetRow: 9000 + (STATE_V1047.custodianRows30d[custodian] || []).length + 1,
      dateYmd,
      dateFormatted: samyakV1046Sync ? samyakV1046Sync.fmtPassbookDateUniversalV1046(dateYmd) : dateYmd,
      fromToPerson,
      toCustodian: toCustodian || null,
      forBranch,
      purposeCategory,
      narration,
      utrOrSlipRef: utrOrSlipRef || null,
      proofAttached: Boolean(proofDataOrUrl || utrOrSlipRef),
      amountReceivedRs: isOutflow ? 0 : amountRs,
      amountSpentRs: isOutflow ? amountRs : 0,
      balanceBeforeRs: currentBalRs,
      balanceAfterRs: newBalRs,
      checkedStatus,
      submittedByEmail: viewer.email,
      submittedAtIst: nowIstV1047(),
      source: 'PORTAL_HO_EXPENSES_CUSTODIANS_FORM',
      viewOnly: true
    };

    if (viewer.isDryRun) {
      return res.json({
        ok: true,
        sanityDryRun: true,
        version: VER_V1047,
        gasVersionTarget: GAS_VER_V1047,
        postedImmediatelyToHisabKitab: true,
        queuedForShankarCmdAudit: true,
        entry: entryRecord,
        confirmationMessage: `Verified Dry-Run: ${entryId} (${custodian} · ₹${amountRs}) ready to post to locked Hisab Kitab (New Balance ₹${newBalRs} >= ₹0, Checked=PENDING).`
      });
    }

    // Ruling A1: Post immediately to live RAM state, PostgreSQL & locked Hisab Kitab Google Sheet (GAS v32.9)!
    if (proofKey) STATE_V1047.usedProofOrUtrKeys.add(proofKey);
    liveCustMap[custodian] = newBalRs;
    if (entryType === 'INTER_CUSTODIAN_TRANSFER' && toCustodian) {
      const recBefore = Math.max(0, Number(liveCustMap[toCustodian] || 0));
      const recAfter = Number((recBefore + amountRs).toFixed(2));
      liveCustMap[toCustodian] = recAfter;
      const recEntry = Object.assign({}, entryRecord, {
        entryId: `${entryId}-RCV`,
        custodian: toCustodian,
        fromToPerson: custodian,
        purposeCategory: 'InterCustodian',
        narration: `Cash received from ${custodian} — ${narration}`,
        amountReceivedRs: amountRs,
        amountSpentRs: 0,
        balanceBeforeRs: recBefore,
        balanceAfterRs: recAfter
      });
      STATE_V1047.custodianRows30d[toCustodian] = [recEntry, ...(STATE_V1047.custodianRows30d[toCustodian] || [])];
    }

    if (samyakV1046Sync && typeof samyakV1046Sync.applyCustodiansEverywhereSyncV1046 === 'function') {
      samyakV1046Sync.applyCustodiansEverywhereSyncV1046(liveCustMap, deps);
    }

    STATE_V1047.custodianRows30d[custodian] = [entryRecord, ...(STATE_V1047.custodianRows30d[custodian] || [])];
    STATE_V1047.pendingAuditEntries.unshift(entryRecord);

    const pool = typeof getPool === 'function' ? getPool() : null;
    if (pool) {
      await pool.query(
        `INSERT INTO samyak_hisab_kitab_entries_v1047
          (entry_id, custodian, entry_type, date_ymd, from_to_person, for_branch, purpose_category, narration, amount_received_rs, amount_spent_rs, balance_after_rs, utr_or_slip_ref, proof_key, checked_status, submitted_by_email, payload_json)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
         ON CONFLICT (entry_id) DO NOTHING`,
        [
          entryId, custodian, entryType, dateYmd, fromToPerson, forBranch, purposeCategory, narration,
          entryRecord.amountReceivedRs, entryRecord.amountSpentRs, newBalRs, utrOrSlipRef, proofKey,
          checkedStatus, viewer.email, JSON.stringify(entryRecord)
        ]
      ).catch(() => {});
      if (samyakV1046Sync && typeof samyakV1046Sync.persistAuthoritativeTruthToSqlV1046 === 'function') {
        samyakV1046Sync.persistAuthoritativeTruthToSqlV1046(pool, deps).catch(() => {});
      }
      // v12.1.36: Immediately bump shared PG global + cash epochs across --min-instances=2!
      try {
        const truthLock = require('./samyak_v12136_global_truth_lock_engine');
        await truthLock.bumpGlobalMutationEpochV12136(pool, 'CUSTODIANS', `HISAB_KITAB_V1047_${entryId}`, viewer.email).catch(() => {});
      } catch (_eEp47) {}
    }

    let gasWriteResult = { queuedOrLocal: true };
    const callSubRpc = global.__SAMYAK_CALL_GAS_SUBRPC_V1044;
    if (typeof callSubRpc === 'function') {
      try {
        gasWriteResult = await callSubRpc('appendValidatedHisabKitabEntryV329', [BRIDGE_KEY_V1047, {
          entryId,
          custodian,
          entryType,
          dateYmd,
          fromToPerson,
          toCustodian,
          forBranch,
          purposeCategory,
          narration,
          utrOrSlipRef,
          amountRs,
          checkedStatus
        }], 25000);
      } catch (eGas) {
        gasWriteResult = { ok: false, deferredToSync: true, error: cleanStr(eGas && eGas.message || eGas) };
      }
    }

    return res.json({
      ok: true,
      version: VER_V1047,
      gasVersionTarget: GAS_VER_V1047,
      postedImmediatelyToHisabKitab: true,
      queuedForShankarCmdAudit: true,
      entry: entryRecord,
      updatedCustodianBalanceRs: newBalRs,
      updatedTotalCustodianCashRs: samyakV1046Sync ? samyakV1046Sync.STATE_V1046.custodianTotalRs : newBalRs,
      gasSheetSync: gasWriteResult,
      confirmationMessage: `Submitted & Synced! Ref ${entryId} posted to locked Hisab Kitab (${custodian} New Balance: ₹${newBalRs.toLocaleString('en-IN')}) and queued for Shankar/CMD audit.`
    });
  }

  app.post('/api/v1047/hisab-kitab/submit-entry', handleHoExpensesCustodianFormSubmitV1047);

  // Shankar (Accounts) & CMD Audit Queue Sign-Off (`Checked = YES` or `VOID`)
  app.post('/api/v1047/hisab-kitab/audit-check', async (req, res) => {
    const viewer = resolveViewerV1047(req);
    if (!viewer.isCmd && !viewer.isShankar && !viewer.isAccounts) {
      return res.status(403).json({
        ok: false,
        code: 'SHANKAR_OR_CMD_AUDIT_ONLY',
        error: 'Only Shankar (Accounts Lead), Accounts Team, and CMD can mark locked Hisab Kitab entries as Checked (YES) or VOID.'
      });
    }
    const b = req.body || {};
    const entryId = cleanStr(b.entryId);
    let decision = cleanStr(b.decision || 'YES').toUpperCase();
    if (decision === 'APPROVE' || decision === 'APPROVED') decision = 'YES';
    if (decision === 'REJECT' || decision === 'REJECTED') decision = 'VOID';
    if (!entryId || !['YES', 'VOID'].includes(decision)) {
      return res.status(400).json({ ok: false, error: 'Provide valid entryId and decision (YES/APPROVE or VOID/REJECT).' });
    }
    if (viewer.isDryRun) {
      return res.json({ ok: true, sanityDryRun: true, entryId, decision, auditedBy: viewer.email });
    }

    let found = null;
    for (const c of CUSTODIAN_NAMES_10_V1047) {
      const hit = (STATE_V1047.custodianRows30d[c] || []).find(x => x.entryId === entryId);
      if (hit) { found = hit; break; }
    }
    if (!found) return res.status(404).json({ ok: false, error: `Entry ${entryId} not found in 30-day ledger.` });

    const liveCustMap = (samyakV1046Sync && samyakV1046Sync.STATE_V1046 && samyakV1046Sync.STATE_V1046.custodians10) || seedHk30d.custodianBalancesRs || seedHk30d.custodians10 || {};
    if (decision === 'VOID' && found.checkedStatus !== 'VOID') {
      const cur = Math.max(0, Number(liveCustMap[found.custodian] || 0));
      const restored = Math.max(0, Number((cur + Number(found.amountSpentRs || 0) - Number(found.amountReceivedRs || 0)).toFixed(2)));
      liveCustMap[found.custodian] = restored;
      if (samyakV1046Sync && typeof samyakV1046Sync.applyCustodiansEverywhereSyncV1046 === 'function') {
        samyakV1046Sync.applyCustodiansEverywhereSyncV1046(liveCustMap, deps);
      }
    }
    found.checkedStatus = decision;
    found.auditedByEmail = viewer.email;
    found.auditedAtIst = nowIstV1047();
    STATE_V1047.pendingAuditEntries = STATE_V1047.pendingAuditEntries.filter(x => x.entryId !== entryId);

    const pool = typeof getPool === 'function' ? getPool() : null;
    if (pool) {
      await pool.query(
        `UPDATE samyak_hisab_kitab_entries_v1047 SET checked_status = $2, audited_by_email = $3 WHERE entry_id = $1`,
        [entryId, decision, viewer.email]
      ).catch(() => {});
    }
    const callSubRpc = global.__SAMYAK_CALL_GAS_SUBRPC_V1044;
    if (typeof callSubRpc === 'function') {
      callSubRpc('auditCheckHisabKitabEntryV329', [BRIDGE_KEY_V1047, { custodian: found.custodian, entryId, sheetRow: found.sheetRow, decision }], 20000).catch(() => {});
    }
    return res.json({ ok: true, entryId, custodian: found.custodian, decision, updatedBalanceRs: liveCustMap[found.custodian] });
  });

  // ==========================================================================
  // C. ALL-TIME / ARCHIVED CERTIFICATE ELIGIBILITY LOOKUP (`2603-22249`, `2604-21227`)
  // ==========================================================================
  app.get('/api/v1047/certificates/verify-student', (req, res) => {
    enforceExactStudentTruthInMemoryV1047(deps);
    const q = cleanLow(req.query.enrolmentId || req.query.q || req.query.mobile || '');
    if (!q) return res.status(400).json({ ok: false, error: 'Provide enrolmentId or 10-digit mobile.' });

    const map46k = (samyakV760 && samyakV760.ALL_46K_BY_ID_V760) || new Map();
    const matches = [];
    for (const st of map46k.values()) {
      if (!st) continue;
      const hay = cleanLow(`${st.enrolmentId} ${st.studentName} ${st.mobile || ''} ${st.course} ${st.branch}`);
      if (hay.includes(q)) {
        const tot = Math.max(0, Number(st.totalFeeRs || 0));
        const paid = Math.max(0, Number(st.paidFeeRs || 0));
        const due = Math.max(0, tot - paid);
        matches.push({
          enrolmentId: st.enrolmentId,
          studentName: st.studentName,
          branch: st.branch,
          course: st.course,
          totalFeeRs: tot,
          paidFeeRs: paid,
          balanceDueRs: due,
          archiveStatus: st.archiveStatus || 'ACTIVE_ADMISSIONS_2026',
          eligibleForCertificate: due <= 0,
          feePolicyNote: '1st Certificate Free (₹0) + 1st Error Correction Free (₹0); ₹500 from 2nd correction / re-issue onward (max 5 attempts).'
        });
        if (matches.length >= 15) break;
      }
    }
    return res.json({
      ok: true,
      searchedAllTime46kVault: true,
      totalMatched: matches.length,
      matches
    });
  });

  // ==========================================================================
  // D. RULING A3: STUDENT HARD-DELETE BLOCK & MAKER-CHECKER CANCELLATION
  // ==========================================================================
  app.post('/api/v1047/students/delete', (_req, res) => {
    return res.status(403).json({
      ok: false,
      code: 'STUDENT_DELETION_FORBIDDEN_RULING_A3',
      error: 'Hard deletion of student records is forbidden. Use /api/v1047/students/cancellation-request for CMD/Accounts Maker-Checker cancellation.'
    });
  });

  app.post('/api/v1047/students/cancellation-request', async (req, res) => {
    const viewer = resolveViewerV1047(req);
    if (!viewer.email) return res.status(401).json({ ok: false, error: 'Authentication required.' });
    const b = req.body || {};
    const enrolmentId = cleanStr(b.enrolmentId).toUpperCase();
    const reason = cleanStr(b.reason);
    if (!enrolmentId || reason.length < 5) {
      return res.status(400).json({ ok: false, error: 'Provide enrolmentId and cancellation reason (>= 5 chars).' });
    }
    const reqObj = {
      requestId: `CREQ-${Date.now().toString().slice(-6)}`,
      enrolmentId,
      studentName: cleanStr(b.studentName || enrolmentId),
      branch: cleanStr(b.branch || ''),
      reason,
      requestedByEmail: viewer.email,
      status: 'PENDING_CMD_ACCOUNTS_APPROVAL',
      createdAtIst: nowIstV1047()
    };
    if (!viewer.isDryRun) {
      STATE_V1047.cancellationRequests.unshift(reqObj);
      const pool = typeof getPool === 'function' ? getPool() : null;
      if (pool) {
        await pool.query(
          `INSERT INTO samyak_student_cancellations_v1047 (request_id, enrolment_id, student_name, branch, reason, requested_by_email, status)
           VALUES ($1,$2,$3,$4,$5,$6,$7)`,
          [reqObj.requestId, enrolmentId, reqObj.studentName, reqObj.branch, reason, viewer.email, reqObj.status]
        ).catch(() => {});
      }
    }
    return res.json({
      ok: true,
      sanityDryRun: viewer.isDryRun,
      makerCheckerEnforced: true,
      studentRecordDeleted: false,
      request: reqObj,
      message: 'Cancellation request queued for Shankar (Accounts) / CMD approval. Student record remains preserved in audit history.'
    });
  });

  app.post('/api/v1047/students/cancellation-decide', async (req, res) => {
    const viewer = resolveViewerV1047(req);
    if (!viewer.isCmd && !viewer.isShankar) {
      return res.status(403).json({
        ok: false,
        code: 'CMD_OR_ACCOUNTS_APPROVAL_REQUIRED',
        error: 'Only CMD or Shankar (Accounts) can approve or reject student admission cancellations.'
      });
    }
    const b = req.body || {};
    const requestId = cleanStr(b.requestId);
    const decision = cleanStr(b.decision || 'APPROVED').toUpperCase();
    return res.json({
      ok: true,
      sanityDryRun: viewer.isDryRun,
      requestId,
      decision,
      decidedBy: viewer.email
    });
  });

  // ==========================================================================
  // E. HR R13 (`WISH-010830`), HIRING R7 (`WISH-900174`) & PARTNER SUPPORT R7/R8
  // ==========================================================================
  app.get('/api/v1047/hr/pending-onboarding', (req, res) => {
    const viewer = resolveViewerV1047(req);
    if (!viewer.isCmd && !viewer.isRakeshHr && !viewer.isShankar && viewer.email !== 'smilewithmahak@gmail.com') {
      return res.status(403).json({ ok: false, error: 'Restricted to the 4 authorized HR officials.' });
    }
    const items = computePendingOnboardingEmployeesV1047(deps, viewer.isRakeshHr);
    return res.json({
      ok: true,
      tabName: 'Pending Onboarding',
      rakeshBrandOwnedScoped: viewer.isRakeshHr,
      totalPending: items.length,
      items
    });
  });

  function handleHiringCandidateArchiveMasterV1060(req, res) {
    const viewer = resolveViewerV1047(req);
    if (!viewer.isHiringTeam && !viewer.isSubAdmin) {
      return res.status(403).json({ ok: false, error: 'Candidate Archive Master is restricted to Hiring Team, Girish Goyal, Sub-Admin & CMD.' });
    }
    const masterRows = (seedHiring2026MasterV1060 && Array.isArray(seedHiring2026MasterV1060.items) && seedHiring2026MasterV1060.items.length)
      ? seedHiring2026MasterV1060.items
      : STATE_V1047.candidateArchiveMaster;
    const q = cleanLow(req.query.q || req.query.search || '');
    const statusF = cleanLow(req.query.status || '');
    const profileF = cleanLow(req.query.profile || '');
    const calledByF = cleanLow(req.query.calledBy || req.query.recruiter || '');
    const locationF = cleanLow(req.query.location || '');
    const page = Math.max(1, parseInt(req.query.page || '1', 10) || 1);
    const limit = Math.min(200, Math.max(10, parseInt(req.query.limit || '50', 10) || 50));

    const statusCounts = {};
    const profileCounts = {};
    const recruiterCounts = {};
    for (const c of masterRows) {
      const st = cleanStr(c.status || c.priorStatus || 'Pending');
      const pf = cleanStr(c.profile || c.domain || 'General');
      const cb = cleanStr(c.calledBy || '');
      if (st) statusCounts[st] = (statusCounts[st] || 0) + 1;
      if (pf) profileCounts[pf] = (profileCounts[pf] || 0) + 1;
      if (cb) recruiterCounts[cb] = (recruiterCounts[cb] || 0) + 1;
    }

    const filtered = masterRows.filter(c => {
      const st = cleanLow(c.status || c.priorStatus || '');
      const pf = cleanLow(c.profile || c.domain || '');
      const cb = cleanLow(c.calledBy || '');
      const loc = cleanLow(`${c.location || c.city || ''} ${c.subLocation || ''}`);
      if (statusF && statusF !== 'all' && st !== statusF) return false;
      if (profileF && profileF !== 'all' && pf !== profileF) return false;
      if (calledByF && calledByF !== 'all' && cb !== calledByF) return false;
      if (locationF && locationF !== 'all' && !loc.includes(locationF)) return false;
      if (q) {
        const hay = cleanLow(`${c.fullName || ''} ${c.mobile || ''} ${c.profile || c.domain || ''} ${c.course || ''} ${c.location || c.city || ''} ${c.subLocation || ''} ${c.calledBy || ''} ${c.status || c.priorStatus || ''} ${c.remarks || ''} ${c.date || ''}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const totalCandidates = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalCandidates / limit));
    const safePage = Math.min(page, totalPages);
    const startIdx = (safePage - 1) * limit;
    const SALARY_DRIVE_STRIP_KEYS = new Set(['salary', 'ctc', 'currentCtc', 'expectedCtc', 'salaryRs', 'expectedSalary', 'currentSalary', 'driveUrl', 'shareLink', 'googleDriveLink']);
    const pageItems = filtered.slice(startIdx, startIdx + limit).map(row => {
      const cleanRow = {};
      for (const [k, v] of Object.entries(row || {})) {
        if (!SALARY_DRIVE_STRIP_KEYS.has(k) && !/salary|ctc/i.test(k)) cleanRow[k] = v;
      }
      return cleanRow;
    });

    return res.json({
      ok: true,
      readOnly: true,
      zeroSalaryColumns: true,
      zeroDriveSharing: true,
      sheetMeta: {
        sheetId: '1CjusmvH6UtIlWwl6OWEoJ68_6bLVkxXjTUl4Q9QDD28',
        gid: '254821211',
        tabName: '2026 Master Sheet',
        exportedAtIst: (seedHiring2026MasterV1060 && seedHiring2026MasterV1060.exportedAtIst) || nowIstV1047()
      },
      hiringStatusesCanonical: ['Open', 'In Progress', 'L1 Demo Scheduled', 'Selected', 'On Hold', 'Closed', 'No More Need'],
      totalMasterRows: masterRows.length,
      totalCandidates,
      page: safePage,
      limit,
      totalPages,
      facets: {
        statuses: Object.entries(statusCounts).sort((a, b) => b[1] - a[1]).map(([label, count]) => ({ label, count })),
        profiles: Object.entries(profileCounts).sort((a, b) => b[1] - a[1]).slice(0, 25).map(([label, count]) => ({ label, count })),
        recruiters: Object.entries(recruiterCounts).sort((a, b) => b[1] - a[1]).slice(0, 30).map(([label, count]) => ({ label, count }))
      },
      items: pageItems
    });
  }

  app.get('/api/v1047/hiring/candidate-archive-master', handleHiringCandidateArchiveMasterV1060);
  app.get('/api/v1060/hiring/archive-2026', handleHiringCandidateArchiveMasterV1060);
  app.get('/api/v1052/hiring/candidate-archive', handleHiringCandidateArchiveMasterV1060);

  app.get('/api/v1047/partner-support/partners-directory', (req, res) => {
    const viewer = resolveViewerV1047(req);
    if (!viewer.isCmd && !viewer.isGirish && !viewer.isPriyanka && !viewer.isSubAdmin && !viewer.isFullFranchiseB2b) {
      return res.status(403).json({ ok: false, error: 'Partners Name Directory is restricted to Girish Goyal, Priyanka Joshi, Franchise Leadership & CMD.' });
    }
    const users = (seedAccessV445 && Array.isArray(seedAccessV445.users)) ? seedAccessV445.users : [];
    const partners = users
      .filter(u => u && u.active !== false && cleanLow(u.role).includes('partner'))
      .map(u => ({
        partnerName: cleanStr(u.name || u.staffName),
        email: cleanStr(u.email),
        branch: Array.isArray(u.allowedBranches) ? u.allowedBranches.join(', ') : cleanStr(u.branch || u.allowedBranch),
        role: cleanStr(u.role)
      }));
    return res.json({
      ok: true,
      tabName: 'Partners Name Directory',
      totalActivePartners: partners.length,
      partners,
      tickets: STATE_V1047.partnerSupportTickets
    });
  });

  app.post('/api/v1047/partner-support/tickets', (req, res) => {
    const viewer = resolveViewerV1047(req);
    if (!viewer.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    const b = req.body || {};
    if (b.action === 'RESOLVE') {
      if (!viewer.isCmd && !viewer.isGirish && !viewer.isPriyanka && !viewer.isSubAdmin) {
        return res.status(403).json({ ok: false, error: 'Only Priyanka Joshi, Girish Goyal, Sub-Admin or CMD can resolve partner tickets.' });
      }
      const tid = cleanStr(b.ticketId);
      const hit = STATE_V1047.partnerSupportTickets.find(t => t.ticketId === tid);
      if (hit && !viewer.isDryRun) {
        hit.status = 'RESOLVED';
        hit.solutionNote = cleanStr(b.solutionNote || 'Resolved by Partner Support Desk');
        hit.resolvedBy = viewer.email;
      }
      return res.json({ ok: true, sanityDryRun: viewer.isDryRun, ticketId: tid, status: 'RESOLVED' });
    }
    const subject = cleanStr(b.subject || b.description);
    if (subject.length < 4) return res.status(400).json({ ok: false, error: 'Provide ticket subject/issue.' });
    const tkt = {
      ticketId: `PSUP-${Date.now().toString().slice(-6)}`,
      partnerBranch: cleanStr(b.branch || 'Partner Center'),
      partnerName: cleanStr(b.partnerName || viewer.email),
      category: cleanStr(b.category || 'General Partner Support'),
      subject,
      status: 'OPEN',
      solutionNote: '',
      assignedTo: 'Priyanka Joshi & Girish Goyal',
      createdAtIst: nowIstV1047()
    };
    if (!viewer.isDryRun) STATE_V1047.partnerSupportTickets.unshift(tkt);
    return res.json({ ok: true, sanityDryRun: viewer.isDryRun, ticket: tkt });
  });

  // ==========================================================================
  // F. ROLE-FOCUSED "WHAT MATTERS MOST" UX MATRIX & PARALLEL-TAB UNIFICATION
  //    (DIRECT META WHATSAPP `+91 74138 10777` FRANCHISE B2B + 60s VOICE PLAYBOOK)
  // ==========================================================================
  app.get('/api/v1047/ux/what-matters-most', (req, res) => {
    const viewer = resolveViewerV1047(req);
    const roleHint = cleanStr(req.query.role || '');
    const profile = buildRoleWhatMattersMostV1047(viewer.email, roleHint);
    return res.json({
      ok: true,
      version: VER_V1047,
      email: viewer.email,
      ...profile
    });
  });

  // Direct Meta WhatsApp Cloud API (`+91 74138 10777`) Exclusively for Franchise B2B Leads
  app.get('/api/v1047/whatsapp/meta-franchise-10777', (req, res) => {
    const mode = cleanStr(req.query['hub.mode']);
    const token = cleanStr(req.query['hub.verify_token']);
    const challenge = cleanStr(req.query['hub.challenge']);
    const expected = cleanStr(process.env.WA_FRANCHISE_10777_VERIFY_TOKEN || 'SAMYAK_META_FRANCHISE_10777_VERIFY');
    if (mode === 'subscribe' && token === expected) {
      return res.status(200).send(challenge || 'OK');
    }
    return res.status(403).json({ ok: false, error: 'Invalid Meta 10777 verify token.' });
  });

  app.post('/api/v1047/whatsapp/meta-franchise-10777', async (req, res) => {
    const body = req.body || {};
    const isDryRun = Boolean(body.sanityDryRun);
    const entries = Array.isArray(body.entry) ? body.entry : [];
    const processed = [];
    for (const ent of entries) {
      const changes = Array.isArray(ent && ent.changes) ? ent.changes : [];
      for (const ch of changes) {
        const val = (ch && ch.value) || {};
        const msgs = Array.isArray(val.messages) ? val.messages : [];
        const contacts = Array.isArray(val.contacts) ? val.contacts : [];
        for (let i = 0; i < msgs.length; i++) {
          const m = msgs[i] || {};
          const rawPhone = cleanStr(m.from).replace(/\D/g, '').slice(-10);
          const profileName = cleanStr(contacts[i] && contacts[i].profile && contacts[i].profile.name) || 'Franchise Investor';
          const textBody = cleanStr(m.text && m.text.body) || 'Franchise Inquiry on +91 74138 10777';
          processed.push({
            dedicatedNumber: '+91 74138 10777',
            businessDisplayName: 'Samyak Computer Classes - 10777',
            pipeline: 'FRANCHISE_B2B_ONLY',
            studentLinesUntouched: ['9105106105 (Meritto)', '9772271081 (WATI)'],
            investorName: profileName,
            mobile10: rawPhone,
            inboundText: textBody,
            autoReplyTemplate: 'samyak_franchise_inquiry_ack_v1',
            officialBookletUrl: OFFICIAL_BOOKLET_URL_V1047
          });
        }
      }
    }
    // Also handle flat Meta Lead Ads Sheet bridge payloads from GAS MetaFranchise10777AutoResponder.js
    let crmSyncedLeadId = '';
    const flatPhone = cleanStr(body.phone || body.mobile || body.phone_number).replace(/\D/g, '').slice(-10);
    if (flatPhone.length === 10 && (body.source === 'META_LEAD_ADS_SHEET' || !entries.length)) {
      const invName = cleanStr(body.full_name || body.investorName || body.name) || 'Franchise Investor';
      const cityVal = cleanStr(body.city || 'India');
      processed.push({
        dedicatedNumber: '+91 74138 10777',
        businessDisplayName: 'Samyak Computer Classes - 10777',
        pipeline: 'FRANCHISE_B2B_ONLY',
        source: cleanStr(body.source || 'META_LEAD_ADS_SHEET'),
        investorName: invName,
        mobile10: flatPhone,
        city: cityVal,
        refCode: cleanStr(body.ref_code || ''),
        autoReplyTemplate: 'samyak_franchise_inquiry_ack_v1',
        officialBookletUrl: OFFICIAL_BOOKLET_URL_V1047
      });
      if (samyakV854 && typeof samyakV854.ingestExternalFranchiseLeadV854 === 'function') {
        try {
          const pool = typeof getPool === 'function' ? getPool() : null;
          const up = await samyakV854.ingestExternalFranchiseLeadV854(pool, {
            full_name: invName,
            phone: flatPhone,
            city: cityVal,
            email: cleanStr(body.email || ''),
            has_500_sqft: cleanStr(body.has_500_sqft || ''),
            platform: cleanStr(body.platform || 'fb'),
            source: 'Meta Ads',
            campaign: '3 Franchisee Leads Campaign',
            lead_id: cleanStr(body.lead_id || ''),
            ref_code: cleanStr(body.ref_code || '')
          }, { defaultSource: 'Meta Ads Sheet', dry: isDryRun });
          if (up && up.lead && up.lead.leadId) crmSyncedLeadId = up.lead.leadId;
          if (!isDryRun && up && up.ok === false) {
            // persist failure is dead-lettered inside v854; tell the GAS bridge so it can be re-sent
            processed[processed.length - 1].crmError = cleanStr(up.error || up.status);
          }
        } catch (eCrm) {
          if (!isDryRun) {
            await intakeGuardV12143.recordIntakeDeadLetterV12143(getPool && getPool(), {
              path: '/api/v1047/whatsapp/meta-franchise-10777', source: 'META_LEAD_ADS_SHEET', stage: 'CRM_INGEST', error: eCrm, mobile: flatPhone, payload: body
            });
          }
        }
      }
    }
    // v12.1.43 P0-1: real WhatsApp 10777 inbound messages never reached the Franchise CRM (only the flat GAS
    // sheet payload did). Every inbound investor message now creates the lead (source "WhatsApp 10777") or
    // bumps an existing one to Row 1 (last_activity_at = NOW()). Failures are dead-lettered, never swallowed.
    if (!isDryRun && entries.length && samyakV854) {
      const poolWa = typeof getPool === 'function' ? getPool() : null;
      for (const ev of processed) {
        if (ev.source) continue; // flat sheet payload handled above
        const ph10 = cleanStr(ev.mobile10).replace(/\D/g, '').slice(-10);
        if (ph10.length !== 10) continue;
        try {
          const st854 = samyakV854.STATE_V854;
          const known = st854 && st854.leadsByMob ? st854.leadsByMob.get(ph10) : null;
          let bumped = 0;
          if (known) {
            intakeGuardV12143.touchLeadActivityV12143(known);
            ev.crmLeadId = known.leadId;
          }
          bumped = await intakeGuardV12143.bumpFranchiseLeadActivityPgV12143(poolWa, { leadId: known ? known.leadId : '', mobile10: ph10 });
          if (!known && !bumped && typeof samyakV854.ingestExternalFranchiseLeadV854 === 'function') {
            const upWa = await samyakV854.ingestExternalFranchiseLeadV854(poolWa, {
              full_name: ev.investorName,
              phone: ph10,
              source: 'WhatsApp 10777',
              platform: 'WhatsApp',
              campaign: 'Inbound WhatsApp +91 74138 10777',
              notes: `WA 10777 inbound: ${cleanStr(ev.inboundText).slice(0, 180)}`
            }, { defaultSource: 'WhatsApp 10777', path: '/api/v1047/whatsapp/meta-franchise-10777' });
            if (upWa && upWa.lead) ev.crmLeadId = upWa.lead.leadId;
            if (upWa && upWa.ok === false) ev.crmError = cleanStr(upWa.error || upWa.status);
          } else {
            intakeGuardV12143.recordIntakeSuccessV12143('WA');
          }
        } catch (eWa) {
          ev.crmError = cleanStr(eWa && eWa.message);
          await intakeGuardV12143.recordIntakeDeadLetterV12143(poolWa, {
            path: '/api/v1047/whatsapp/meta-franchise-10777', source: 'WhatsApp 10777', stage: 'WA_CRM_INGEST', error: eWa, mobile: ph10, payload: { investorName: ev.investorName, mobile10: ph10 }
          });
        }
      }
    }
    if (!isDryRun && processed.length) {
      STATE_V1047.meta10777Events.unshift(...processed.slice(0, 25));
      // Persist every inbound Meta 10777 message into PG samyak_v10777_chat_threads & chat_messages (fixes TKT-1016!)
      const pool1047 = typeof getPool === 'function' ? getPool() : null;
      if (pool1047 && typeof pool1047.query === 'function') {
        for (const ev of processed) {
          const ph10 = cleanStr(ev.mobile10).replace(/\D/g, '').slice(-10);
          if (ph10.length !== 10) continue;
          const thId = `WA10777-${ph10}`;
          const msgId = `MINB-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
          const nowIst = nowIstV1047();
          await pool1047.query(
            `INSERT INTO samyak_v10777_chat_threads
               (thread_id, mobile10, contact_name, branch, entity_type, lead_type, matched_student_id, matched_lead_id, assigned_owner_name, assigned_owner_email, status, unread_count, last_message_at, updated_at)
             VALUES ($1,$2,$3,$4,'FRANCHISE_LEAD','FRANCHISE','',$5,'Unassigned','','OPEN',1,NOW(),NOW())
             ON CONFLICT (thread_id) DO UPDATE SET
               contact_name = COALESCE(NULLIF(EXCLUDED.contact_name,''), samyak_v10777_chat_threads.contact_name),
               matched_lead_id = CASE WHEN EXCLUDED.matched_lead_id LIKE 'WA10777-%' THEN samyak_v10777_chat_threads.matched_lead_id ELSE EXCLUDED.matched_lead_id END,
               unread_count = COALESCE(samyak_v10777_chat_threads.unread_count, 0) + 1,
               last_message_at = NOW(),
               updated_at = NOW()`,
            [thId, ph10, cleanStr(ev.investorName || 'Franchise Investor'), cleanStr(ev.city || 'Franchise B2B'), ev.crmLeadId || crmSyncedLeadId || thId]
          ).catch((eTh) => intakeGuardV12143.recordIntakeDeadLetterV12143(pool1047, {
            path: '/api/v1047/whatsapp/meta-franchise-10777', source: 'WhatsApp 10777', stage: 'WA_THREAD_INSERT', error: eTh, mobile: ph10, payload: { threadId: thId }
          }));
          await pool1047.query(
            `INSERT INTO samyak_v10777_chat_messages
               (msg_id, thread_id, direction, sender, body, template_id, delivery_status, created_at_ist, attachment_json, reply_to_msg_id)
             VALUES ($1,$2,'INBOUND',$3,$4,$5,'RECEIVED',$6,'null'::jsonb,'')
             ON CONFLICT (msg_id) DO NOTHING`,
            [msgId, thId, cleanStr(ev.investorName || ph10), cleanStr(ev.inboundText || `Franchise Inquiry (${ev.city || 'India'})`), cleanStr(ev.autoReplyTemplate || ''), nowIst]
          ).catch((eMsg) => intakeGuardV12143.recordIntakeDeadLetterV12143(pool1047, {
            path: '/api/v1047/whatsapp/meta-franchise-10777', source: 'WhatsApp 10777', stage: 'WA_MESSAGE_INSERT', error: eMsg, mobile: ph10, payload: { threadId: thId, msgId }
          }));
        }
      }
    }
    return res.json({
      ok: true,
      sanityDryRun: isDryRun,
      dedicatedFranchiseLine: '+91 74138 10777',
      processedCount: processed.length,
      crmSyncedLeadId,
      processed
    });
  });

  app.get('/api/v1047/whatsapp/channels-matrix', (_req, res) => {
    return res.json({
      ok: true,
      channels: [
        { number: '+91 91051 06105', provider: 'Meritto WhatsApp', scope: 'Pan-India Student Admissions & Leads (Untouched)' },
        { number: '+91 97722 71081', provider: 'WATI Official', scope: 'Student Support & Fee Notifications (Untouched)' },
        { number: '+91 74138 10777', provider: 'Direct Meta WhatsApp Cloud API', scope: 'Exclusive Franchise B2B Investor Intake & 24p Booklet Auto-Ack', webhookPath: '/api/v1047/whatsapp/meta-franchise-10777' },
        { number: '+91 74138 50777', provider: 'Franchise Desk Outbound', scope: 'Franchise BDM Follow-Ups & Partner Reviews' }
      ],
      optionalEnvSlotsReady: [
        'WA_FRANCHISE_10777_PHONE_ID',
        'WA_FRANCHISE_10777_ACCESS_TOKEN',
        'WA_STUDENTS_SUPPORT_PHONE_ID',
        'WA_PARTNERS_SUPPORT_PHONE_ID',
        'WA_STAFF_HQ_ORDERS_PHONE_ID'
      ]
    });
  });

  // Voice AI 60-Second Master Q&A Sheet Poller & Mid-Call WhatsApp Brochure/Maps Push
  async function pollVoicePlaybookFromGasV1047() {
    const callSubRpc = global.__SAMYAK_CALL_GAS_SUBRPC_V1044;
    if (typeof callSubRpc !== 'function') return;
    try {
      const r = await callSubRpc('pullVoicePlaybookOverridesV329', [BRIDGE_KEY_V1047], 20000);
      if (r && r.ok && Array.isArray(r.overrides) && r.overrides.length > 0) {
        STATE_V1047.voicePlaybookSync.overridesLoadedCount = r.overrides.length;
        STATE_V1047.voicePlaybookSync.lastPolledAtIst = nowIstV1047();
      }
    } catch (_eVp) {}
  }

  app.get('/api/v1047/voice-ai/playbook-sync-status', (_req, res) => {
    return res.json({
      ok: true,
      ...STATE_V1047.voicePlaybookSync
    });
  });

  app.post('/api/v1047/voice-ai/push-call-collateral', (req, res) => {
    const b = req.body || {};
    const dept = cleanStr(b.department || 'COURSE_B2C').toUpperCase();
    const mobile = cleanStr(b.mobile || '').replace(/\D/g, '').slice(-10);
    if (mobile.length !== 10) return res.status(400).json({ ok: false, error: 'Valid 10-digit caller mobile required.' });
    const payloadUrl = dept === 'FRANCHISE'
      ? OFFICIAL_BOOKLET_URL_V1047
      : 'https://portal.samyakinfotech.com/api/v51/brochures/catalog';
    return res.json({
      ok: true,
      sanityDryRun: Boolean(b.sanityDryRun),
      department: dept,
      mobile,
      dispatchedViaLine: dept === 'FRANCHISE' ? '+91 74138 10777' : '+91 91051 06105',
      collateralUrl: payloadUrl,
      nearestBranchMapsPinIncluded: true
    });
  });

  const vpTimer = setInterval(() => {
    pollVoicePlaybookFromGasV1047().catch(() => {});
  }, 60000);
  if (vpTimer && typeof vpTimer.unref === 'function') vpTimer.unref();
}

module.exports = {
  VER_V1047,
  GAS_VER_V1047,
  STATE_V1047,
  EXACT_SHEET_STUDENT_TRUTH_V1047,
  ARCHIVED_CERT_ELIGIBLE_FALLBACK_V1047,
  buildRoleWhatMattersMostV1047,
  enforceExactStudentTruthInMemoryV1047,
  ensureV1047TablesAndBootSync,
  computePendingOnboardingEmployeesV1047,
  buildPublicSummaryV1047,
  mountSamyakV1047Routes
};
