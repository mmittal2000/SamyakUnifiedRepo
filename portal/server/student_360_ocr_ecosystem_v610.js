'use strict';

/**
 * ============================================================================
 * SAMYAK ONE PORTAL — v6.1.0 STUDENT-BOUND 360°, VISION AUTOFILL,
 * HARDENED DROPDOWNS & 8-MODULE ECOSYSTEM OPERATIONS ENGINE
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function cleanStr(v) {
  return String(v == null ? '' : v).trim();
}

function getIstStamp() {
  return new Date(Date.now() + 19800000).toISOString().replace('T', ' ').slice(0, 16) + ' IST';
}

function getIstDay() {
  return new Date(Date.now() + 19800000).toISOString().slice(0, 10);
}

function maskMobile(mobRaw) {
  const d = cleanStr(mobRaw).replace(/\D/g, '').slice(-10);
  if (d.length < 4) return '';
  return '••••••' + d.slice(-4);
}

function parseMoneyClean(val) {
  if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
  const s = cleanStr(val)
    .replace(/^(?:Rs\.?|INR|₹)\s*/i, '')
    .replace(/\/-$/i, '')
    .replace(/[₹,\s]/g, '');
  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
}

function loadSeedSafe(fileName, fallback) {
  try {
    const p = path.join(__dirname, fileName);
    if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch (_e) {}
  return fallback;
}

const seedPaStaff = loadSeedSafe('seed_portal_access_and_staff_v445.json', {});
const seedFees = loadSeedSafe('seed_fees_v259.json', { courses: [] });
const seedFacCat = loadSeedSafe('seed_faculty_catalog_v44.json', {});

const OFFICIAL_BO_SET = new Set(
  (seedPaStaff.brandOwnedBranches || [
    'DL - Delhi - Dwarka', 'DL - Delhi - KalkaJi', 'GJ - Ahmedabad - South Bopal',
    'HR - Gurugram - Badshahpur', 'HR - Gurugram - Sector-14', 'MH - Mumbai - Mira Road',
    'MH - Pune - Lohegaon', 'RJ - Dausa - Agra Road', 'RJ - Jaipur - Banipark',
    'RJ - Jaipur - Bhankrota', 'RJ - Jaipur - Brahmpuri', 'RJ - Jaipur - Corporate Office',
    'RJ - Jaipur - Gopalpura', 'RJ - Jaipur - Hathoj', 'RJ - Jaipur - Jagatpura',
    'RJ - Jaipur - Jhotwara', 'RJ - Jaipur - Malviya Nagar', 'RJ - Jaipur - Mansarovar',
    'RJ - Jaipur - Muhana', 'RJ - Jaipur - Murlipura', 'RJ - Jaipur - Niwaru Road',
    'RJ - Jaipur - Pratap Nagar', 'RJ - Jaipur - Raja Park', 'RJ - Jaipur - Sanganer',
    'RJ - Jaipur - Sirsi Road', 'RJ - Jaipur - Sodala', 'RJ - Jaipur - Vaishali Nagar',
    'RJ - Jaipur - Vatika', 'RJ - Jaipur - Vidhyadhar Nagar', 'RJ - Kota - Borkheda',
    'RJ - Kota - Gumanpura', 'RJ - Kota - Station Road', 'RJ - Kota - Talwandi',
    'UK - Dehradun - Dharampur Chowk'
  ]).map(b => cleanStr(b).toLowerCase().replace(/[^a-z0-9]+/g, ''))
);

function normBrCanon(b) {
  return cleanStr(b).toLowerCase().replace(/[^a-z0-9]+/g, '');
}

function isBrandOwnedBranchV610(branchStr) {
  const c = normBrCanon(branchStr);
  if (!c) return false;
  if (c.includes('headoffice') || c.includes('corporateoffice') || c === 'all') return true;
  return OFFICIAL_BO_SET.has(c);
}

function isPartnerUserV610(user) {
  if (!user) return true;
  const em = cleanStr(user.email).toLowerCase();
  const rl = cleanStr((user.role || '') + ' ' + (user.roleDisplay || '')).toUpperCase();
  if (!user.isImpersonating && (em === 'mmittal2000@gmail.com' || /\bSUPERADMIN\b/.test(rl))) return false;
  if (user.canViewAllBranches) return false;
  if (/\b(ADMIN|SUB-ADMIN|ACCOUNTS|AUDIT|HR-HEAD|HIRING|PLACEMENTS|PROJECT-MANAGER|FRANCHISE\s*TEAM|IVR\s*TEAM|EXAMS-DESK|DUE)\b/.test(rl)) {
    return false;
  }
  const allowed = Array.isArray(user.allowedBranches) ? user.allowedBranches : [];
  if (allowed.some(isBrandOwnedBranchV610)) return false;
  return true;
}

// Garbage faculty sentinels from legacy sheets that MUST NEVER appear in hardened dropdowns!
const FORBIDDEN_FACULTY_SENTINELS = new Set([
  'cancelled', 'cancel', 'external', 'nielet', 'nielit', 'not available', 'na', 'none',
  'samyak', 'samyak computer class', 'samyak computer classes', 'tbd', 'to be decided'
]);

const HARDENED_PAYMENT_MODES = [
  'Cash',
  'PayTM QR Code',
  'UPI / GPay / PhonePe',
  'Card / POS',
  'NEFT / IMPS / Bank',
  'Cheque',
  'ByLoan'
];

const HARDENED_NBFC_PARTNERS = [
  'Bajaj Finserv',
  'FINZ',
  'LiquiLoans',
  'Eduvanz',
  'GrayQuest',
  'Propelld',
  'Other Approved NBFC'
];

const HARDENED_LEAD_SOURCES_24 = [
  'Walk-In', 'IVR', 'Meritto CRM', 'Reference', 'Google / GMB', 'Website',
  'JustDial', 'WhatsApp', 'Social Media', 'Meta / Instagram Ads', 'Canopy / Camp',
  'Sulekha', 'Boards / Hoarding', 'Seminar / College Workshop', 'Existing Student Upgrade',
  'Alumni Referral', 'Sibling / Family', 'Franchise Transfer', 'RKCL / Govt Portal',
  'Naukri / Career Desk', 'YouTube (@SamyakComputerClasses)', 'Pamphlet / Newspaper',
  'Corporate Tie-Up', 'Voice AI Callback'
];

const HARDENED_BATCH_SLOTS = [
  '07:00 AM - 08:30 AM', '08:00 AM - 10:00 AM', '08:00 AM - 11:00 AM',
  '10:00 AM - 12:00 PM', '11:00 AM - 02:00 PM', '12:00 PM - 02:00 PM',
  '02:00 PM - 04:00 PM', '02:00 PM - 05:00 PM', '04:00 PM - 06:00 PM',
  '05:00 PM - 08:00 PM', '06:00 PM - 08:00 PM', 'Weekend Batch (Sat-Sun)', 'Online Live Mentor Slot'
];

const HARDENED_CORRECTION_FIELDS = [
  'Student Full Name (Spelling as per Marksheet)',
  'Father / Mother Name',
  'Course Name / PLUS Upgrade Switch',
  'Primary Mobile Number',
  'Batch Slot / Assigned Faculty',
  'Date of Birth / Gender / Category',
  'Receipt Serial / UTR Reference',
  'Fee Amount / Discount Waiver (Routes to CMD Approval)'
];

const HARDENED_GODOWN_SKUS = [
  { sku: 'BK-TLY-01', name: 'Tally Work Book', category: 'Study Material', godownStock: 280, partnerRateRs: 240 },
  { sku: 'BK-TLY-02', name: 'Mastering in TallyPrime & GST', category: 'Study Material', godownStock: 60, partnerRateRs: 270 },
  { sku: 'BK-RSC-01', name: 'RS-CIT Question Bank & Guide', category: 'Study Material', godownStock: 227, partnerRateRs: 36 },
  { sku: 'BK-WEB-01', name: 'Web Designing & Full Stack Lab Manual', category: 'Study Material', godownStock: 62, partnerRateRs: 210 },
  { sku: 'BK-EXC-01', name: 'Advanced Excel, MIS & Power BI Workbook', category: 'Study Material', godownStock: 190, partnerRateRs: 220 },
  { sku: 'BK-PYT-01', name: 'Python, Data Science & GenAI Practical Kit', category: 'Study Material', godownStock: 145, partnerRateRs: 260 },
  { sku: 'KT-BAG-01', name: 'Samyak Official Student Welcome Bag & ID Lanyard', category: 'Student Kit', godownStock: 840, partnerRateRs: 180 },
  { sku: 'KT-CNP-01', name: 'Samyak Promotional Canopy, Standee & 150+ Branches Brochure Pack', category: 'Marketing Kit', godownStock: 34, partnerRateRs: 1850 }
];

// Royalty-hold partner branches from Samyak Smart Hiring OS / Partner Ledgers
const ROYALTY_HOLD_BRANCHES = new Set([
  'rj - sikar - piprali road', 'rj - churu - sardar shahar', 'mp - indore - vijay nagar',
  'rj - alwar - manu marg', 'up - agra - khandari', 'rj - jaipur - chomu',
  'up - lucknow - krishna nagar', 'dl - delhi - dashrathpuri', 'mh - pune - fc road',
  'up - kanpur - kakadeo', 'hr - rohtak - model town'
]);

let v610Initialized = false;

async function initV610TablesAndSeed(pool) {
  if (!pool || v610Initialized) return;
  v610Initialized = true;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS mumbai_student_actions_v610 (
        action_id VARCHAR(64) PRIMARY KEY,
        enrol_id VARCHAR(48) NOT NULL,
        student_name TEXT NOT NULL,
        branch TEXT NOT NULL,
        course TEXT DEFAULT '',
        action_type VARCHAR(48) NOT NULL,
        summary_text TEXT NOT NULL,
        delta_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        status VARCHAR(32) NOT NULL DEFAULT 'COMPLETED',
        created_by_email VARCHAR(160) NOT NULL,
        created_by_name TEXT DEFAULT '',
        created_at_ist VARCHAR(40) NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS mumbai_ecosystem_ops_v610 (
        rec_id VARCHAR(64) PRIMARY KEY,
        module_key VARCHAR(48) NOT NULL,
        branch TEXT NOT NULL,
        enrol_id VARCHAR(48) DEFAULT '',
        title_or_person TEXT NOT NULL,
        amount_rs NUMERIC(12,2) DEFAULT 0,
        status VARCHAR(40) NOT NULL DEFAULT 'OPEN',
        meta_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        created_by_email VARCHAR(160) DEFAULT '',
        created_at_ist VARCHAR(40) NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    const cntRes = await pool.query('SELECT COUNT(*)::int AS c FROM mumbai_ecosystem_ops_v610').catch(() => ({ rows: [{ c: 1 }] }));
    if ((cntRes.rows[0]?.c || 0) === 0) {
      const stamp = getIstStamp();
      const seeds = [
        // 1. Books, Kits, Godown & IT Assets (from Samyak Inventory, Assets & Godown Hub)
        ['GOD-IND-101', 'GODOWN_BOOKS', 'RJ - Jaipur - Vaishali Nagar', '', 'BK-TLY-01 Tally Work Book (25 Units) + Student Kits', 6000, 'READY_DISPATCH', { sku: 'BK-TLY-01', qty: 25, incharge: 'Mahak (HO Godown)', godownTotalUnits: 3736 }, 'mmittal2000@gmail.com', stamp],
        ['GOD-AST-102', 'GODOWN_BOOKS', 'RJ - Jaipur - Pratap Nagar', '', 'Lab-2 i5 System RAM Upgrade (4 Units • Asset Fleet 407)', 9200, 'IN_TRANSIT', { assetType: 'IT Lab Hardware', qty: 4, incharge: 'Logistics Desk' }, 'mmittal2000@gmail.com', stamp],
        // 2. External Visiting Faculty Lifecycle & 1/3 Escrow Payout Gate
        ['EXT-FAC-201', 'EXT_FACULTY_OS', 'RJ - Kota - Borkheda', '2609-21400', 'Mustafa — Data Science & AI Batch (Batch Fee ₹18,000 • Payout ₹5,500 = 30.5% <= 1/3 Cap ✓)', 5500, 'PENDING_HR_CHECK', { batchFeeRs: 18000, payoutRs: 5500, capPct: 30.5, syllabusPct: 100, ccfRating: 4.8 }, 'avantikajhalani21.aj@gmail.com', stamp],
        ['EXT-FAC-202', 'EXT_FACULTY_OS', 'RJ - Jaipur - Gopalpura', '2608-21910', 'Aman Sharma — Cyber Security & Cloud (Batch Fee ₹18,000 • Payout ₹5,500 = 30.5% <= 1/3 Cap ✓)', 5500, 'APPROVED_FOR_ACCOUNTS', { batchFeeRs: 18000, payoutRs: 5500, capPct: 30.5, syllabusPct: 100, ccfRating: 4.9 }, 'rklodi95@gmail.com', stamp],
        // 3. Placement Drives, Resumes & Zero-Due Gate QR (from Placement_Drive_Live)
        ['PLC-DRV-301', 'PLACEMENTS_GATE', 'RJ - Jaipur - Malviya Nagar', '2607-21919', 'Shivendra Gehlot — Tally + GST • VERIFIED (ZERO DUE) • Accounts / Tally Stream', 0, 'SHORTLISTED', { tokenNo: '#P-001', jobStream: 'Accounts / Tally / GST', resumeStatus: 'Attached', company: 'Genpact / Sitapura CA Pool' }, 'ggoyal75top@gmail.com', stamp],
        ['PLC-DRV-302', 'PLACEMENTS_GATE', 'RJ - Jaipur - Pratap Nagar', '2601-21530', 'Rahul Kumawat — Data Science • VERIFIED (ZERO DUE) • Data Analytics / MIS Stream', 0, 'INTERVIEW_SCHEDULED', { tokenNo: '#P-004', jobStream: 'Data Analytics / MIS / Excel', resumeStatus: 'Attached', company: 'Analytics Desk' }, 'ggoyal75top@gmail.com', stamp],
        // 4. Govt Schemes: Free Woman RS-CIT / RS-CFA & NSDC eKYC
        ['GOV-RSC-401', 'GOVT_RSCIT_NSDC', 'RJ - Dausa - Agra Road', '2612-21318', 'Priyanka Meena — Free Woman RS-CIT Batch Allotment & NSDC eKYC Verified', 0, 'VERIFIED_ITGK', { scheme: 'Free Woman RS-CIT', qualification: 'B.A.', district: 'Dausa', ekycStatus: 'Completed' }, 'monikasain223@gmail.com', stamp],
        // 5. Official GST Invoices & Catalyst Referral Incentive Gate
        ['GST-INV-501', 'GST_CATALYST', 'RJ - Jaipur - Vaishali Nagar', '2610-21646', 'Official GST Tax Invoice Request — DAFA SAP-FICO (Paid ₹70,565)', 70565, 'PENDING_ACCOUNTS_GST', { subType: 'GST_RECEIPT', billingState: 'Rajasthan (08)', gstin: 'B2C Individual' }, 'slsharma365@gmail.com', stamp],
        // 6. NBFC ByLoan Subvention & Bank-Charges Recon (from Accounts_Loan_BankCharges)
        ['BLN-REC-601', 'BYLOAN_RECON', 'RJ - Jaipur - Jagatpura', '2610-21356', 'Jaya Pareek — Bajaj Finserv Disbursed ₹54,085 vs Booked ₹80,000 (Subvention ₹10,915 • Genuine Due ₹0)', 10915, 'PENDING_SHAMSHAD_CHECK', { nbfc: 'Bajaj Finserv', grossFeeRs: 80000, disbursedRs: 54085, bankChargesRs: 10915, genuineStudentDueRs: 0 }, 'sham9549813971@gmail.com', stamp],
        ['BLN-REC-602', 'BYLOAN_RECON', 'RJ - Jaipur - Vidhyadhar Nagar', '2611-21547', 'Parul Kanoongo — Bajaj Disbursed ₹23,904 vs Booked ₹30,000 (Subvention ₹4,096 • Genuine Due ₹0)', 4096, 'PENDING_SHAMSHAD_CHECK', { nbfc: 'Bajaj Finserv', grossFeeRs: 30000, disbursedRs: 23904, bankChargesRs: 4096, genuineStudentDueRs: 0 }, 'sham9549813971@gmail.com', stamp],
        // 7. Staff Leave (Batch-Impact Guard) & Digital QR Staff ID Card
        ['HR-LVE-701', 'LEAVE_STAFF_ID', 'RJ - Jaipur - Raja Park', '', 'JP - Afroj Khan — 1-Day Planned Leave (Backup Faculty Covered: JP - Saurabh Chobey ✓)', 0, 'PENDING_HR_HEAD', { subType: 'STAFF_LEAVE', leaveDate: '2026-12-08', backupPlan: 'JP - Saurabh Chobey (Morning Lab Covered)' }, 'rklodi95@gmail.com', stamp],
        // 8. Branch Buddy Visit Health Audit & MD Connect
        ['VIS-HLT-801', 'BRANCH_VISIT_MD', 'RJ - Jaipur - Gopalpura', '', 'Branch Buddy Health Audit — Score 94/100 (All 38 Lab PCs Active, Cleanliness 5/5, Signage Verified)', 94, 'VERIFIED_GREEN', { subType: 'BRANCH_VISIT', healthScore: 94, labPcsOk: 38, acSignageOk: true }, 'ajitsingh7023@gmail.com', stamp]
      ];
      for (const s of seeds) {
        await pool.query(
          `INSERT INTO mumbai_ecosystem_ops_v610
             (rec_id, module_key, branch, enrol_id, title_or_person, amount_rs, status, meta_json, created_by_email, created_at_ist)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10)
           ON CONFLICT (rec_id) DO NOTHING`,
          [s[0], s[1], s[2], s[3], s[4], s[5], s[6], JSON.stringify(s[7]), s[8], s[9]]
        ).catch(() => {});
      }
    }
  } catch (_eInit) {}
}

// ----------------------------------------------------------------------------
// PILLAR 4: 100% HARDENED CANONICAL DROPDOWNS ENGINE (Client + Server)
// ----------------------------------------------------------------------------
function getHardenedDropdownsCatalogV610(user, selectedBranchRaw = '', unifiedMasterV44 = null) {
  const canonBrFn = (unifiedMasterV44 && typeof unifiedMasterV44.canonicalizeSamyakBranchV490 === 'function')
    ? unifiedMasterV44.canonicalizeSamyakBranchV490
    : cleanStr;

  const isPartner = isPartnerUserV610(user);
  const canAll = Boolean(user && (user.canViewAllBranches || cleanStr(user.email).toLowerCase() === 'mmittal2000@gmail.com'));
  const userAllowed = Array.isArray(user?.allowedBranches)
    ? user.allowedBranches.map(b => canonBrFn(b)).filter(b => b && b.toUpperCase() !== 'ALL')
    : [];

  const allNet = (seedPaStaff.allNetworkBranches || []).map(b => canonBrFn(b)).filter(Boolean);
  const boBranches = (seedPaStaff.brandOwnedBranches || []).map(b => canonBrFn(b)).filter(Boolean);
  const dedupBranches = Array.from(new Set(canAll ? allNet : (userAllowed.length ? userAllowed : boBranches))).sort((a, b) => a.localeCompare(b));

  const targetBranch = canonBrFn(selectedBranchRaw || (userAllowed[0] || boBranches[0] || 'RJ - Jaipur - Vaishali Nagar'));
  const branchIsBo = isBrandOwnedBranchV610(targetBranch) && !isPartner;
  const isMetro = /delhi|dwarka|kalkaji|gurugram|noida|mumbai|pune|ahmedabad|bengaluru|hyderabad|chennai|kolkata/i.test(targetBranch);

  // Scoped Staff Lists from Unified Master v44 or Seed
  const scopedLists = (unifiedMasterV44 && typeof unifiedMasterV44.getLiveScopedRoleListsV471 === 'function')
    ? unifiedMasterV44.getLiveScopedRoleListsV471()
    : {
        counselorsBrandOwned: (seedFacCat.roleLists?.counselors || []).slice(0, 98),
        counselorsPartner: [],
        facultiesBrandOwned: (seedFacCat.roleLists?.faculties || []).slice(0, 195),
        facultiesAll: seedFacCat.roleLists?.faculties || []
      };

  const cleanStaffFilter = (arr) => Array.from(new Set(
    (arr || [])
      .map(s => cleanStr(s))
      .filter(s => s && !FORBIDDEN_FACULTY_SENTINELS.has(s.toLowerCase()))
  )).sort((a, b) => a.localeCompare(b));

  const boCounselors = cleanStaffFilter(scopedLists.counselorsBrandOwned);
  const boFaculties = cleanStaffFilter(scopedLists.facultiesBrandOwned);
  const partnerFacSuggestions = cleanStaffFilter(scopedLists.facultiesPartner || []);

  // Added By / IVR Lead Credit (Zero 'Telecaller' label!)
  const ivrAddedBy = Array.from(new Set([
    'Self / Walk-In',
    'JP - Sangeeta Gupta',
    'JP - Ruchita Biyani',
    'JP - Rakhi Sharma',
    'JP - Kanu Jain',
    'JP - Neha Rathore',
    'JP - Ayushi Sharma',
    'JP - Aarti Yadav',
    'JP - Aliza Khan',
    ...boCounselors.filter(x => /^JP\s*-/i.test(x)).slice(0, 20)
  ]));

  // 177 Canonical Courses with Metro vs Non-Metro Pricing
  const courses = (seedFees.courses || []).map(c => ({
    code: cleanStr(c.code),
    name: cleanStr(c.name),
    group: cleanStr(c.group || 'Regular Course'),
    domain: cleanStr(c.domain || 'IT & Career'),
    duration: cleanStr(c.duration || '2 Months'),
    nonMetroFee: Number(c.nonMetro || 0),
    metroFee: Number(c.metro || 0),
    applicableFee: isMetro ? Number(c.metro || c.nonMetro || 0) : Number(c.nonMetro || c.metro || 0),
    brochureUrl: cleanStr(c.courseBrochureUrl || '')
  })).filter(c => c.name);

  return {
    ok: true,
    version: 'v6.1.0-HARDENED-DROPDOWNS',
    selectedBranch: targetBranch,
    branchIsBrandOwned: branchIsBo,
    branchLockedSingle: !canAll && dedupBranches.length === 1,
    isMetroTier: isMetro,
    facultyRule: branchIsBo
      ? { mode: 'STRICT_SELECT_BO_195', allowCustomText: false, minTypeaheadChars: 0 }
      : { mode: 'PARTNER_3ALPHA_ASSISTED_FREE_TEXT', allowCustomText: true, minTypeaheadChars: 3 },
    aboveListedPriceAllowed: true,
    dropdowns: {
      branches: dedupBranches,
      brandOwnedBranches: isPartner ? [] : boBranches,
      courseTypes: ['Samyak', 'RS-CIT', 'English', 'Distance'],
      courses,
      counselors: branchIsBo ? boCounselors : cleanStaffFilter(scopedLists.counselorsPartner || []),
      addedByIvr: isPartner ? ['Self / Center Walk-In'] : ivrAddedBy,
      faculties: branchIsBo ? boFaculties : partnerFacSuggestions,
      paymentModes: HARDENED_PAYMENT_MODES,
      nbfcPartners: HARDENED_NBFC_PARTNERS,
      leadSources: HARDENED_LEAD_SOURCES_24,
      batchSlots: HARDENED_BATCH_SLOTS,
      correctionFields: HARDENED_CORRECTION_FIELDS,
      godownSkus: HARDENED_GODOWN_SKUS
    }
  };
}

// ----------------------------------------------------------------------------
// PILLAR 2: STUDENT-BOUND 360° PROFILE & 8 DELTA-ONLY ACTIONS
// ----------------------------------------------------------------------------
let cachedAdmColsV640 = null;
async function getLiveAdmissionsColumnsV640(pool) {
  if (cachedAdmColsV640 && cachedAdmColsV640.size > 0) return cachedAdmColsV640;
  if (!pool) return new Set();
  try {
    const res = await pool.query(
      "SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'admissions'"
    );
    if (res.rows && res.rows.length > 0) {
      cachedAdmColsV640 = new Set(res.rows.map(r => String(r.column_name || '').toLowerCase()));
      return cachedAdmColsV640;
    }
  } catch (_eC) {}
  return new Set(['enrollment_id', 'student_name', 'branch', 'course_name', 'faculty_name', 'gross_booked_fee', 'discount_amount', 'total_paid', 'mobile_raw', 'email']);
}

async function lookupStudent360ProfileV610({ pool, user, query, unifiedMasterV44 }) {
  if (!user || !cleanStr(user.email)) {
    throw new Error('Please sign in to access Student 360.');
  }
  await initV610TablesAndSeed(pool);

  const rawQ = cleanStr(query);
  const isRecentBrowse = (rawQ === '' || rawQ === '__RECENT__');
  if (!isRecentBrowse && rawQ.length < 2) {
    return { ok: false, error: 'Enter at least 2 characters of Student Name, Enrolment ID, or Mobile Number.' };
  }

  const canonBrFn = (unifiedMasterV44 && typeof unifiedMasterV44.canonicalizeSamyakBranchV490 === 'function')
    ? unifiedMasterV44.canonicalizeSamyakBranchV490
    : cleanStr;

  const canAll = Boolean(
    user.canViewAllBranches ||
    cleanStr(user.email).toLowerCase() === 'mmittal2000@gmail.com' ||
    /\b(SUPERADMIN|ADMIN|SUB-ADMIN|ACCOUNTS|AUDIT|EXAMS-DESK|DUE|IVR\s*TEAM|PLACEMENTS|PROJECT-MANAGER|FRANCHISE)\b/i.test(cleanStr(user.role))
  );
  const allowedNorm = new Set((user.allowedBranches || []).map(normBrCanon).filter(Boolean));
  const checkBranchAccess = (br) => {
    if (canAll) return true;
    const bc = normBrCanon(br);
    if (!bc) return false;
    if (allowedNorm.has(bc)) return true;
    for (const a of allowedNorm) {
      if (a && (bc.includes(a) || a.includes(bc))) return true;
    }
    return false;
  };

  const q = isRecentBrowse ? '' : rawQ;
  const qUp = q.toUpperCase();
  const qDigits = q.replace(/\D/g, '');
  const candidates = new Map();

  if (pool) {
    // 1. Dynamic Schema-Safe Search on master admissions table (46,538+ records — zero missing-column errors!)
    try {
      const cols = await getLiveAdmissionsColumnsV640(pool);
      if (cols.has('enrollment_id')) {
        const cName = cols.has('student_name') ? 'student_name' : (cols.has('full_name') ? 'full_name' : "''");
        const cBr = cols.has('branch') ? 'branch' : (cols.has('branch_code') ? 'branch_code' : "''");
        const cCrs = cols.has('course_name') ? 'course_name' : (cols.has('course') ? 'course' : "''");
        const cFac = cols.has('faculty_name') ? 'faculty_name' : (cols.has('faculty') ? 'faculty' : "''");
        const cCns = cols.has('counselor_name') ? 'counselor_name' : (cols.has('counselor') ? 'counselor' : "''");
        const cGross = cols.has('gross_booked_fee') ? 'gross_booked_fee' : (cols.has('total_fees') ? 'total_fees' : '0');
        const cDisc = cols.has('discount_amount') ? 'discount_amount' : '0';
        const cPaid = cols.has('total_paid') ? 'total_paid' : (cols.has('received_fees') ? 'received_fees' : '0');
        const cMob = cols.has('mobile_raw') ? 'mobile_raw' : (cols.has('mobile') ? 'mobile' : "''");
        const cMail = cols.has('email') ? 'email' : "''";

        let whereSql = "COALESCE(enrollment_id, '') <> '' AND " + (cName !== "''" ? `${cName} NOT ILIKE '%.pdf%' AND COALESCE(${cName}, '') <> ''` : "TRUE");
        const params = [];
        const isExactSamyakEnrolId = /^[0-9]{4}-[0-9A-Z]{3,10}$/.test(qUp);
        if (!isRecentBrowse) {
          if (isExactSamyakEnrolId) {
            params.push(qUp);
            whereSql = `(enrollment_id = $1 OR UPPER(TRIM(enrollment_id)) = $1)`;
          } else {
            const sqlParts = [
              'UPPER(TRIM(enrollment_id)) = $1',
              'enrollment_id ILIKE $2'
            ];
            params.push(qUp, `%${q}%`);
            if (cName !== "''") sqlParts.push(`${cName} ILIKE $2`);
            if (cBr !== "''") sqlParts.push(`${cBr} ILIKE $2`);
            if (cCrs !== "''") sqlParts.push(`${cCrs} ILIKE $2`);
            if (qDigits.length >= 4 && cMob !== "''") {
              params.push(`%${qDigits.slice(-10)}%`);
              sqlParts.push(`REGEXP_REPLACE(COALESCE(${cMob}, ''), '\\D', '', 'g') LIKE $${params.length}`);
            }
            whereSql = `(${sqlParts.join(' OR ')})`;
          }
        }

        const admQ = await pool.query(
          `SELECT enrollment_id,
                  ${cName} AS student_name,
                  ${cBr} AS branch,
                  ${cCrs} AS course_name,
                  ${cFac} AS faculty_name,
                  ${cCns} AS counselor_name,
                  COALESCE(${cGross}, 0)::numeric AS gross_fee,
                  COALESCE(${cDisc}, 0)::numeric AS disc_fee,
                  COALESCE(${cPaid}, 0)::numeric AS paid_fee,
                  ${cMob} AS mobile_raw,
                  ${cMail} AS email
             FROM admissions
            WHERE ${whereSql}
            ORDER BY CASE WHEN enrollment_id ~ '^[0-9]{4}-' THEN 0 ELSE 1 END ASC, enrollment_id DESC
            LIMIT 45`,
          params
        );
        for (const r of (admQ.rows || [])) {
          const rawBrNorm = String(r.branch || '').includes('_') && !String(r.branch || '').includes(' - ') ? String(r.branch || '').replace(/_/g, ' - ') : String(r.branch || '');
          const brCanon = canonBrFn(rawBrNorm);
          if (!checkBranchAccess(brCanon)) continue;
          const eid = cleanStr(r.enrollment_id).toUpperCase();
          if (!eid) continue;
          const totFee = Math.max(0, Math.round(Number(r.gross_fee || 0) - Number(r.disc_fee || 0)));
          const paidFee = Math.max(0, Math.round(Number(r.paid_fee || 0)));
          const dueFee = Math.max(0, totFee - paidFee);
          candidates.set(eid, {
            enrolId: eid,
            studentName: cleanStr(r.student_name),
            branch: brCanon,
            course: cleanStr(r.course_name),
            faculty: cleanStr(r.faculty_name || 'Not Assigned'),
            counselor: cleanStr(r.counselor_name || ''),
            mobileMasked: maskMobile(r.mobile_raw),
            mobileClean10: cleanStr(r.mobile_raw).replace(/\D/g, '').slice(-10),
            email: cleanStr(r.email),
            totalFeesRs: totFee,
            paidFeesRs: paidFee,
            dueFeesRs: dueFee,
            zeroDue: totFee > 0 && dueFee <= 1,
            pctPaid: totFee > 0 ? Math.min(100, Math.round((paidFee / totFee) * 100)) : 0
          });
        }
      }
    } catch (_eAdm) {}

    if (candidates.size === 0 && !isRecentBrowse) {
      try {
        const seed46k = require('./seed_all_46k_fee_truth_v760.json');
        const rows46k = (seed46k && seed46k.rows) || {};
        const add46kEntry = (eidKey, arr) => {
          if (!Array.isArray(arr)) return;
          const brCanon = canonBrFn(cleanStr(arr[5]));
          if (!checkBranchAccess(brCanon)) return;
          const totFee = Math.max(0, Math.round(Number(arr[0] || 0)));
          const paidFee = Math.max(0, Math.round(Number(arr[1] || 0)));
          const dueFee = Math.max(0, totFee - paidFee);
          const mob10 = cleanStr(arr[2]).replace(/\D/g, '').slice(-10);
          candidates.set(eidKey, {
            enrolId: eidKey,
            studentName: cleanStr(arr[4]),
            branch: brCanon,
            course: cleanStr(arr[6]),
            faculty: cleanStr(arr[8] || 'Not Assigned'),
            counselor: '',
            mobileMasked: maskMobile(mob10),
            mobileClean10: mob10,
            email: '',
            totalFeesRs: totFee,
            paidFeesRs: paidFee,
            dueFeesRs: dueFee,
            zeroDue: totFee > 0 && dueFee <= 1,
            pctPaid: totFee > 0 ? Math.min(100, Math.round((paidFee / totFee) * 100)) : 0
          });
        };
        if (Object.prototype.hasOwnProperty.call(rows46k, qUp)) {
          add46kEntry(qUp, rows46k[qUp]);
        } else if (q.length >= 3) {
          for (const [kEid, arr] of Object.entries(rows46k)) {
            if (!Array.isArray(arr)) continue;
            if (kEid.includes(qUp) || String(arr[4] || '').toUpperCase().includes(qUp) || (qDigits.length >= 6 && String(arr[2] || '').includes(qDigits))) {
              add46kEntry(kEid, arr);
              if (candidates.size >= 15) break;
            }
          }
        }
      } catch (_eRam610) {}
    }

    // 2. Also search mumbai_submitted_forms_v44 (full name match, not slice(-4)!)
    try {
      const subSql = isRecentBrowse
        ? `SELECT enrol_id, student_name, branch, course, amount, total_fees, faculty_name, counselor_name, mobile_masked FROM mumbai_submitted_forms_v44 WHERE COALESCE(enrol_id, '') <> '' AND COALESCE(student_name, '') NOT ILIKE '%Probe%' ORDER BY created_at DESC LIMIT 25`
        : `SELECT enrol_id, student_name, branch, course, amount, total_fees, faculty_name, counselor_name, mobile_masked FROM mumbai_submitted_forms_v44 WHERE UPPER(TRIM(enrol_id)) = $1 OR student_name ILIKE $2 OR mobile_masked ILIKE $2 ORDER BY created_at DESC LIMIT 30`;
      const subParams = isRecentBrowse ? [] : [qUp, `%${q}%`];
      const subQ = await pool.query(subSql, subParams);
      for (const s of (subQ.rows || [])) {
        const brCanon = canonBrFn(s.branch || '');
        if (!checkBranchAccess(brCanon)) continue;
        const eid = cleanStr(s.enrol_id).toUpperCase();
        if (!eid || candidates.has(eid)) continue;
        const tf = Math.max(0, Math.round(Number(s.total_fees || s.amount || 0)));
        const pf = Math.max(0, Math.round(Number(s.amount || 0)));
        candidates.set(eid, {
          enrolId: eid,
          studentName: cleanStr(s.student_name),
          branch: brCanon,
          course: cleanStr(s.course),
          faculty: cleanStr(s.faculty_name || 'Not Assigned'),
          counselor: cleanStr(s.counselor_name || ''),
          mobileMasked: cleanStr(s.mobile_masked) || '••••••0000',
          mobileClean10: '',
          email: '',
          totalFeesRs: tf,
          paidFeesRs: pf,
          dueFeesRs: Math.max(0, tf - pf),
          zeroDue: tf > 0 && tf <= pf,
          pctPaid: tf > 0 ? Math.min(100, Math.round((pf / tf) * 100)) : 100
        });
      }
    } catch (_eSub) {}

    // 3. Also search mumbai_certificates_v34 (25,000+ historical & active student records!)
    if (!isRecentBrowse && candidates.size < 15) {
      try {
        const certQ = await pool.query(
          `SELECT enrollment_id, full_name, cert_course, branch, row_json
             FROM mumbai_certificates_v34
            WHERE UPPER(TRIM(enrollment_id)) = $1 OR full_name ILIKE $2 OR search_hay ILIKE $3
            ORDER BY submit_ms DESC LIMIT 25`,
          [qUp, `%${q}%`, `%${q.toLowerCase()}%`]
        );
        for (const cr of (certQ.rows || [])) {
          const brCanon = canonBrFn(cr.branch || '');
          if (!checkBranchAccess(brCanon)) continue;
          const eid = cleanStr(cr.enrollment_id).toUpperCase();
          if (!eid || candidates.has(eid)) continue;
          const rj = cr.row_json || {};
          candidates.set(eid, {
            enrolId: eid,
            studentName: cleanStr(cr.full_name || rj.fullName),
            branch: brCanon,
            course: cleanStr(cr.cert_course || rj.certCourse),
            faculty: cleanStr(rj.faculty || 'Verified Faculty'),
            counselor: '',
            mobileMasked: cleanStr(rj.mobile) || '••••••0000',
            mobileClean10: '',
            email: cleanStr(rj.email || ''),
            totalFeesRs: 0,
            paidFeesRs: 0,
            dueFeesRs: 0,
            zeroDue: true,
            pctPaid: 100
          });
        }
      } catch (_eCertS) {}
    }
  }

  const results = Array.from(candidates.values());
  if (!results.length) {
    return { ok: true, matches: [], selected: null, message: 'No student matched within your authorized center scope.' };
  }

  // Enrich the top/exact match with full bound timeline (Receipts, Certificates, Corrections, Student-Bound Actions)
  const primary = results.find(x => x.enrolId === qUp) || results[0];
  let receipts = [];
  let certificates = [];
  let boundActions = [];

  if (pool && primary) {
    const [rSub, rCert, rAct] = await Promise.all([
      pool.query(
        `SELECT sub_id, form_type, amount, payment_mode, receipt_no, utr_no, submitted_at_ist
           FROM mumbai_submitted_forms_v44
          WHERE UPPER(TRIM(enrol_id)) = $1
          ORDER BY created_at DESC LIMIT 15`,
        [primary.enrolId]
      ).then(r => r.rows || []).catch(() => []),
      pool.query(
        `SELECT enrollment_id, queue_stage, cert_course, row_json
           FROM mumbai_certificates_v34
          WHERE UPPER(TRIM(enrollment_id)) = $1
          LIMIT 5`,
        [primary.enrolId]
      ).then(r => r.rows || []).catch(() => []),
      pool.query(
        `SELECT action_id, action_type, summary_text, delta_json, status, created_by_name, created_at_ist
           FROM mumbai_student_actions_v610
          WHERE UPPER(TRIM(enrol_id)) = $1
          ORDER BY created_at DESC LIMIT 20`,
        [primary.enrolId]
      ).then(r => r.rows || []).catch(() => [])
    ]);

    receipts = rSub.map(x => ({
      refId: x.sub_id,
      type: x.form_type,
      amountRs: Number(x.amount || 0),
      paymentMode: x.payment_mode,
      receiptNo: x.receipt_no,
      utrNo: x.utr_no,
      dateIst: x.submitted_at_ist
    }));

    certificates = rCert.map(c => ({
      enrolId: c.enrollment_id,
      stage: c.queue_stage,
      course: c.cert_course,
      pdfStreamUrl: `/api/v44/cert-pdf?enrolId=${encodeURIComponent(primary.enrolId)}`
    }));

    boundActions = rAct.map(a => ({
      actionId: a.action_id,
      actionType: a.action_type,
      summary: a.summary_text,
      status: a.status,
      by: a.created_by_name,
      atIst: a.created_at_ist
    }));
  }

  // Suggest matching books from Godown SKUs
  const crsLow = cleanStr(primary.course).toLowerCase();
  const recommendedBooks = HARDENED_GODOWN_SKUS.filter(b => {
    if (b.category === 'Student Kit') return true;
    if (crsLow.includes('tally') && b.sku.includes('TLY')) return true;
    if (crsLow.includes('rs-cit') || crsLow.includes('rscit')) return b.sku.includes('RSC');
    if (crsLow.includes('excel') || crsLow.includes('mis') || crsLow.includes('analytics')) return b.sku.includes('EXC');
    if (crsLow.includes('python') || crsLow.includes('data science') || crsLow.includes('ai')) return b.sku.includes('PYT');
    if (crsLow.includes('web') || crsLow.includes('full stack')) return b.sku.includes('WEB');
    return false;
  });

  const { mobileClean10, ...safePrimary } = primary;

  return {
    ok: true,
    version: 'v6.1.0-STUDENT-BOUND-360',
    matches: results.slice(0, 12).map(({ mobileClean10: _m, ...rest }) => rest),
    selected: {
      ...safePrimary,
      certStatus: certificates[0]?.stage || (safePrimary.zeroDue ? 'ELIGIBLE_ZERO_DUE' : 'FEE_DUE_PENDING'),
      certPdfUrl: certificates.length ? `/api/v44/cert-pdf?enrolId=${encodeURIComponent(safePrimary.enrolId)}` : '',
      recommendedBooks,
      receipts,
      certificates,
      boundActions,
      certificateConditions: {
        zeroDueCleared: Boolean(safePrimary.zeroDue),
        courseCompletionLogged: boundActions.some(a => a.actionType === 'MARK_COURSE_OVER_CERT') || certificates.length > 0,
        googleSafeDeliveryMode: 'Authenticated /api/v44/cert-pdf Stream + Single-Recipient Transactional Mail (0 Drive ACL Mutations)',
        counselorVisible: true,
        readyForRelease: Boolean(safePrimary.zeroDue && (boundActions.some(a => a.actionType === 'MARK_COURSE_OVER_CERT') || certificates.length > 0))
      },
      journeyPictorial: (() => {
        const hasBooks = boundActions.some(a => a.actionType === 'ISSUE_BOOKS');
        const hasTrainer = Boolean(safePrimary.faculty && !/not assigned|pending/i.test(safePrimary.faculty));
        const hasApology = boundActions.some(a => a.actionType === 'PARTIAL_FEE_APOLOGY');
        const hasCourseOver = boundActions.some(a => a.actionType === 'MARK_COURSE_OVER_CERT') || certificates.length > 0;
        const hasCertIssued = certificates.some(c => /issued|printed|ready|latest|branch/i.test(String(c.stage || '')));
        const hasPlacement = boundActions.some(a => a.actionType === 'PLACEMENT_CHECKIN' || a.actionType === 'ALUMNI_REGISTRATION');
        const stages = [
          { step: 1, key: 'ENROLLED', icon: '🎟️', title: 'Enrolled', sub: safePrimary.enrolId, done: true, actionKey: 'BRANCH_BATCH_TRANSFER' },
          { step: 2, key: 'KIT_BOOKS', icon: '📚', title: 'Welcome Kit & Books', sub: hasBooks ? 'Kit Issued ✓' : 'Issue Study Kit', done: hasBooks || hasCourseOver, actionKey: 'ISSUE_BOOKS' },
          { step: 3, key: 'CLASSROOM', icon: '💻', title: 'Active Batch & Labs', sub: hasTrainer ? safePrimary.faculty : 'Assign Batch/Faculty', done: hasTrainer, actionKey: 'BRANCH_BATCH_TRANSFER' },
          { step: 4, key: 'ZERO_DUE', icon: '💳', title: 'Fee & Zero-Due Gate', sub: safePrimary.zeroDue ? '100% Settled ✓' : (hasApology ? 'Extension Logged' : `₹${safePrimary.dueFeesRs.toLocaleString('en-IN')} Due`), done: Boolean(safePrimary.zeroDue), actionKey: safePrimary.zeroDue ? 'MARK_COURSE_OVER_CERT' : 'COLLECT_DUE' },
          { step: 5, key: 'COURSE_OVER', icon: '📝', title: 'Course Over & CCF', sub: hasCourseOver ? 'Completion Logged ✓' : 'Mark Completion', done: hasCourseOver, actionKey: 'MARK_COURSE_OVER_CERT' },
          { step: 6, key: 'QR_CERT', icon: '🎓', title: 'QR Certificate', sub: hasCertIssued ? 'Ready at Center ✓' : (safePrimary.zeroDue ? 'Eligible for Print' : 'Held (Fee Due)'), done: hasCertIssued, actionKey: 'MARK_COURSE_OVER_CERT' },
          { step: 7, key: 'ALUMNI', icon: '🚀', title: 'Placement & Alumni', sub: hasPlacement ? 'Alumni Network ✓' : 'Drives & Upskill', done: hasPlacement, actionKey: 'PLACEMENT_CHECKIN' }
        ];
        let activeIdx = stages.findIndex(s => !s.done);
        if (activeIdx === -1) activeIdx = stages.length - 1;
        return {
          currentStep: activeIdx + 1,
          progressPct: Math.round((stages.filter(s => s.done).length / stages.length) * 100),
          stages: stages.map((s, idx) => ({ ...s, state: s.done ? 'DONE' : (idx === activeIdx ? 'ACTIVE' : 'UPCOMING') }))
        };
      })(),
      availableDeltaActions: [
        { key: 'COLLECT_DUE', icon: '💰', label: 'Collect Due Fee', enabled: true, badge: safePrimary.dueFeesRs > 0 ? `₹${safePrimary.dueFeesRs.toLocaleString('en-IN')} Due` : 'Top-Up / Split' },
        { key: 'PARTIAL_FEE_APOLOGY', icon: '🤝', label: 'Partial Fee Apology / Extension', enabled: true, badge: 'Promise Date' },
        { key: 'MARK_COURSE_OVER_CERT', icon: '🎓', label: 'Course Completion & Cert', enabled: true, badge: safePrimary.zeroDue ? 'Zero Due ✓' : 'Hold Until ₹0 Due' },
        { key: 'COURSE_UPGRADE_ADDON', icon: '⬆️', label: 'Course / PLUS Add-On Upgrade', enabled: true, badge: 'Add Track' },
        { key: 'ISSUE_BOOKS', icon: '📚', label: 'Issue Books / Kit', enabled: true, badge: `${recommendedBooks.length} Matched` },
        { key: 'BRAND_EXAM_VOUCHER', icon: '🏅', label: 'Brand Exam (MOS/Tally/RKCL)', enabled: true, badge: 'Global Cert' },
        { key: 'BRANCH_BATCH_TRANSFER', icon: '🔄', label: 'Batch / Trainer / Transfer', enabled: true, badge: safePrimary.faculty },
        { key: 'PLACEMENT_CHECKIN', icon: '💼', label: 'Placement & Alumni Entry', enabled: true, badge: safePrimary.zeroDue ? 'Gate Cleared ✓' : 'Due Gate' },
        { key: 'DATA_CORRECTION', icon: '✏️', label: 'Profile / Fee Fix / Break', enabled: true, badge: 'Maker-Checker' }
      ]
    }
  };
}

async function submitStudentBoundActionV610({
  pool,
  user,
  creds,
  payload,
  unifiedMasterV44,
  samyakV51,
  syncSubmittedAdmissionToMumbaiSql,
  syncSubmittedDueFeeToMumbaiSql,
  callUpstreamGasRpc
}) {
  const tok = cleanStr(creds?.sessionToken);
  if (!user || !cleanStr(user.email) || !tok || tok.startsWith('SANITY_')) {
    throw new Error('Submission Failed: Valid signed-in session required to execute student-bound action.');
  }
  await initV610TablesAndSeed(pool);

  const enrolId = cleanStr(payload?.enrolId).toUpperCase();
  const actionType = cleanStr(payload?.actionType).toUpperCase();
  if (!enrolId) {
    throw new Error('Submission Failed: Student Enrolment ID is required to bind this action.');
  }

  // Fetch immutable student record AS-IS from PostgreSQL so staff NEVER re-type or corrupt master fields!
  const prof = await lookupStudent360ProfileV610({ pool, user, query: enrolId, unifiedMasterV44 });
  if (!prof.ok || !prof.selected || prof.selected.enrolId !== enrolId) {
    throw new Error(`Submission Failed: Student ${enrolId} was not found or is outside your center's scope.`);
  }
  const stu = prof.selected;
  const delta = (payload?.delta && typeof payload.delta === 'object') ? payload.delta : {};
  const stamp = getIstStamp();
  const actionId = `SBA-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
  const actorName = cleanStr(user.staffName || user.name || user.email);

  // 1. COLLECT_DUE -> delegates directly to Binary PostgreSQL Due Fee Handler with student fields bound AS-IS!
  if (actionType === 'COLLECT_DUE') {
    const paidAmt = parseMoneyClean(delta.amountPaid ?? delta.feesReceived);
    if (paidAmt <= 0) {
      throw new Error('Submission Failed: Please enter a positive Due Installment amount in Rupees.');
    }
    const payMode = cleanStr(delta.paymentMode || 'Cash');
    if (!HARDENED_PAYMENT_MODES.includes(payMode)) {
      throw new Error(`Submission Failed: Please select a valid hardened Payment Mode (${HARDENED_PAYMENT_MODES.join(', ')}).`);
    }
    const duePayload = {
      enrolId: stu.enrolId,
      studentId: stu.enrolId,
      studentName: stu.studentName,
      branch: stu.branch,
      course: stu.course,
      feesReceived: paidAmt,
      amount: paidAmt,
      paymentMode: payMode,
      receiptNo: cleanStr(delta.receiptNo),
      utrNo: cleanStr(delta.utrNo),
      txnDetails: cleanStr(delta.utrNo || delta.nbfcPartner || ''),
      collectedBy: cleanStr(delta.collectedBy || user.canonicalDropdownName || actorName),
      remarks: cleanStr(delta.remarks || `Bound via Student 360 (${stu.enrolId})`),
      proofBase64: delta.proofBase64 || ''
    };
    const dueRes = await samyakV51.tryHandleV51Rpc({
      fnName: 'submitUnrestrictedDueFeeEntry',
      args: [creds, duePayload],
      pool,
      resolveVerifiedUser: async () => user,
      canonicalizeBranchFn: unifiedMasterV44?.canonicalizeSamyakBranchV490,
      canonicalizeStaffFn: unifiedMasterV44?.canonicalizeCityStaffName,
      syncSubmittedAdmissionToMumbaiSql,
      syncSubmittedDueFeeToMumbaiSql,
      callUpstreamGasRpc
    });
    await pool.query(
      `INSERT INTO mumbai_student_actions_v610
         (action_id, enrol_id, student_name, branch, course, action_type, summary_text, delta_json, status, created_by_email, created_by_name, created_at_ist)
       VALUES ($1,$2,$3,$4,$5,'COLLECT_DUE',$6,$7::jsonb,'COMMITTED_SQL',$8,$9,$10)`,
      [actionId, stu.enrolId, stu.studentName, stu.branch, stu.course, `Collected Due ₹${paidAmt.toLocaleString('en-IN')} via ${payMode} (Rcpt: ${cleanStr(delta.receiptNo) || dueRes.subId})`, JSON.stringify({ amountPaid: paidAmt, paymentMode: payMode, receiptNo: cleanStr(delta.receiptNo) }), cleanStr(user.email).toLowerCase(), actorName, stamp]
    );
    return { ...dueRes, actionId, boundEnrolId: stu.enrolId };
  }

  // 2. DATA_CORRECTION -> writes directly to Maker-Checker Correction Queue with current fields bound AS-IS!
  if (actionType === 'DATA_CORRECTION') {
    const fieldName = cleanStr(delta.fieldName || HARDENED_CORRECTION_FIELDS[0]);
    const newValue = cleanStr(delta.newValue);
    const reason = cleanStr(delta.reason || 'Bound Student 360 correction request');
    if (!newValue) {
      throw new Error('Submission Failed: Please enter the corrected New Value.');
    }
    const reqId = `COR-${Date.now().toString().slice(-6)}`;
    const oldVal = fieldName.toLowerCase().includes('course') ? stu.course
      : (fieldName.toLowerCase().includes('faculty') ? stu.faculty : stu.studentName);
    await pool.query(
      `INSERT INTO mumbai_logged_corrections_v44
         (req_id, created_at_ist, branch, enrol_id, student_name, field_name, old_val, new_val, reason, status, submitted_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'Waiting Approval',$10)`,
      [reqId, stamp, stu.branch, stu.enrolId, stu.studentName, fieldName, oldVal, newValue, reason, cleanStr(user.email).toLowerCase()]
    ).catch(() => {});
    await pool.query(
      `INSERT INTO mumbai_student_actions_v610
         (action_id, enrol_id, student_name, branch, course, action_type, summary_text, delta_json, status, created_by_email, created_by_name, created_at_ist)
       VALUES ($1,$2,$3,$4,$5,'DATA_CORRECTION',$6,$7::jsonb,'WAITING_APPROVAL',$8,$9,$10)`,
      [actionId, stu.enrolId, stu.studentName, stu.branch, stu.course, `${fieldName}: "${oldVal}" → "${newValue}"`, JSON.stringify({ reqId, fieldName, oldVal, newValue, reason }), cleanStr(user.email).toLowerCase(), actorName, stamp]
    );
    return {
      ok: true,
      saved: true,
      binaryStatus: 'SUBMITTED_SUCCESSFULLY',
      actionId,
      reqId,
      boundEnrolId: stu.enrolId,
      message: `Submitted Successfully! Correction ${reqId} for ${stu.studentName} (${stu.enrolId}) routed for approval.`
    };
  }

  // 3. Remaining 6 Student-Bound Delta Actions (Books, Course Over/Cert/eKYC, Brand Exam, GST Invoice, Transfer/Batch, Placement Check-In)
  let summary = '';
  let status = 'COMPLETED';
  let ecoModuleKey = '';

  if (actionType === 'ISSUE_BOOKS') {
    const bookItem = cleanStr(delta.bookSkuOrName || (stu.recommendedBooks[0]?.name) || 'Course Study Material & Kit');
    summary = `Issued Book / Study Kit: ${bookItem}`;
    ecoModuleKey = 'GODOWN_BOOKS';
  } else if (actionType === 'MARK_COURSE_OVER_CERT') {
    const startDt = cleanStr(delta.startDate || '');
    const endDt = cleanStr(delta.endDate || getIstDay());
    const nsdcEkyc = cleanStr(delta.nsdcEkyc || 'Completed');
    status = stu.zeroDue ? 'BRANCH_VERIFIED_FOR_HQ_PRINT' : 'HOLD_UNTIL_ZERO_DUE';
    summary = `Course Over (${startDt ? startDt + ' to ' : ''}${endDt}) • NSDC eKYC: ${nsdcEkyc} • ${stu.zeroDue ? 'Zero-Due Verified ✓' : ('Held: ₹' + stu.dueFeesRs + ' Due')}`;
    ecoModuleKey = 'GOVT_RSCIT_NSDC';
  } else if (actionType === 'BRAND_EXAM_VOUCHER') {
    const vendor = cleanStr(delta.examVendor || 'Tally / Microsoft / RKCL Official Exam');
    const prefDate = cleanStr(delta.examWindow || 'Next Scheduled Slot');
    status = stu.zeroDue ? 'QUEUED_EXAMS_DESK' : 'PENDING_ZERO_DUE_CHECK';
    summary = `Brand Exam Request: ${vendor} (${prefDate})`;
  } else if (actionType === 'GST_INVOICE_REQ') {
    if (stu.paidFeesRs <= 0) {
      throw new Error('Submission Failed: Official GST Tax Invoice requires verified paid fees > ₹0 on this Enrolment ID.');
    }
    const legalName = cleanStr(delta.billingLegalName || stu.studentName);
    const gstin = cleanStr(delta.gstin || 'B2C Individual').toUpperCase();
    status = 'QUEUED_ACCOUNTS_GST';
    summary = `GST Tax Invoice Requested for ${legalName} (GSTIN: ${gstin} • Paid ₹${stu.paidFeesRs.toLocaleString('en-IN')})`;
    ecoModuleKey = 'GST_CATALYST';
  } else if (actionType === 'BRANCH_BATCH_TRANSFER') {
    const newBatch = cleanStr(delta.batchSlot || '');
    const newFaculty = cleanStr(delta.faculty || stu.faculty);
    const toBranch = cleanStr(delta.targetBranch || stu.branch);
    if (isBrandOwnedBranchV610(toBranch) && FORBIDDEN_FACULTY_SENTINELS.has(newFaculty.toLowerCase())) {
      throw new Error('Submission Failed: Please select a valid active Brand-Owned Faculty from the hardened dropdown.');
    }
    if (newFaculty && newFaculty !== stu.faculty) {
      await pool.query(`UPDATE admissions SET faculty_name = $2, branch = $3 WHERE UPPER(TRIM(enrollment_id)) = $1`, [stu.enrolId, newFaculty, toBranch]).catch(() => {});
    }
    status = toBranch !== stu.branch ? 'TRANSFER_LOGGED' : 'BATCH_UPDATED';
    summary = `Updated Batch/Trainer → Branch: ${toBranch}, Trainer: ${newFaculty}${newBatch ? ', Slot: ' + newBatch : ''}`;
  } else if (actionType === 'PARTIAL_FEE_APOLOGY') {
    const promisedDate = cleanStr(delta.promisedDate || '');
    const partialToday = parseMoneyClean(delta.partialTodayRs || 0);
    const apologyNote = cleanStr(delta.apologyReason || 'Student/Parent requested installment extension');
    if (!promisedDate) {
      throw new Error('Submission Failed: Please select the Promised Next Installment Date for this Partial Fee Apology.');
    }
    status = 'COMMITMENT_LOGGED';
    summary = `Partial Fee Apology & Extension → Next Installment Date: ${promisedDate}${partialToday > 0 ? ` (Today ₹${partialToday.toLocaleString('en-IN')})` : ''} • Reason: ${apologyNote}`;
  } else if (actionType === 'COURSE_UPGRADE_ADDON') {
    const addCourse = cleanStr(delta.upgradeCourse || 'PLUS Specialization Upgrade');
    const topUpFee = parseMoneyClean(delta.additionalFeeRs || 0);
    status = 'UPGRADE_BOUND';
    summary = `Course / Add-On Upgrade → ${addCourse}${topUpFee > 0 ? ` (+₹${topUpFee.toLocaleString('en-IN')} Top-Up)` : ''}`;
  } else if (actionType === 'PLACEMENT_CHECKIN' || actionType === 'ALUMNI_REGISTRATION') {
    const stream = cleanStr(delta.jobStream || 'IT / Accounts / Corporate');
    const company = cleanStr(delta.companyName || 'Placement Drive Pool');
    status = stu.zeroDue ? 'VERIFIED_ZERO_DUE_GATE' : 'LOGGED_PENDING_DUE';
    summary = `Placement & Alumni (${stream} • ${company}) — ${stu.zeroDue ? 'VERIFIED (ZERO DUE) ✓' : ('Fee Due ₹' + stu.dueFeesRs)}`;
    ecoModuleKey = 'PLACEMENTS_GATE';
  } else {
    throw new Error(`Submission Failed: Unsupported student action type "${actionType}".`);
  }

  await pool.query(
    `INSERT INTO mumbai_student_actions_v610
       (action_id, enrol_id, student_name, branch, course, action_type, summary_text, delta_json, status, created_by_email, created_by_name, created_at_ist)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10,$11,$12)`,
    [actionId, stu.enrolId, stu.studentName, stu.branch, stu.course, actionType, summary, JSON.stringify(delta), status, cleanStr(user.email).toLowerCase(), actorName, stamp]
  );

  if (ecoModuleKey) {
    await pool.query(
      `INSERT INTO mumbai_ecosystem_ops_v610
         (rec_id, module_key, branch, enrol_id, title_or_person, amount_rs, status, meta_json, created_by_email, created_at_ist)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10)`,
      [actionId, ecoModuleKey, stu.branch, stu.enrolId, `${stu.studentName} (${stu.enrolId}) — ${summary}`, Number(stu.paidFeesRs || 0), status, JSON.stringify(delta), cleanStr(user.email).toLowerCase(), stamp]
    ).catch(() => {});
  }

  return {
    ok: true,
    saved: true,
    binaryStatus: 'SUBMITTED_SUCCESSFULLY',
    celebration: true,
    actionId,
    boundEnrolId: stu.enrolId,
    status,
    message: `Submitted Successfully! ${summary} bound to ${stu.studentName} (${stu.enrolId}).`
  };
}

// ----------------------------------------------------------------------------
// PILLAR 3: CAPTURE / UPLOAD IMAGE & AI AUTOFILL (Gemini Vision + Deterministic NSDC/UPI Parser)
// ----------------------------------------------------------------------------
const PERSONAL_UPI_BLACKLIST_REGEX = /(7413895777-2@ybl|paytm-74645852@ptys|@okaxis|@oksbi|@okicici|@okhdfcbank|@ibl|@axl)/i;
const OFFICIAL_SAMYAK_UPI_REGEX = /(samyak|9105106105|7413895777@|razorpay|ezetap|pinelabs|paytmqr)/i;

function matchBestCanonicalCourse(rawCourseText) {
  const q = cleanStr(rawCourseText).toLowerCase().replace(/[^a-z0-9+]+/g, ' ').trim();
  if (!q) return null;
  const courses = seedFees.courses || [];
  // Exact or substring match
  let best = null;
  let bestScore = 0;
  for (const c of courses) {
    const nm = cleanStr(c.name);
    const low = nm.toLowerCase();
    if (low === q) return c;
    let score = 0;
    if (low.includes(q) || q.includes(low)) score += 60;
    for (const tok of q.split(/\s+/)) {
      if (tok.length >= 3 && low.includes(tok)) score += 18;
    }
    if (/rscit|rs cit/.test(q) && /rs-cit/i.test(nm)) score += 90;
    if (/tally/.test(q) && /tallyprime/i.test(nm)) score += 75;
    if (/cap\b/.test(q) && /\bcap\b/i.test(nm)) score += 80;
    if (/data science/.test(q) && /data science/i.test(nm)) score += 75;
    if (/full stack/.test(q) && /full stack/i.test(nm)) score += 70;
    if (score > bestScore) {
      bestScore = score;
      best = c;
    }
  }
  return bestScore >= 25 ? best : null;
}

function deterministicExtractFromTextAndMeta(combinedText, fileName = '', branchHint = '') {
  const txt = String(combinedText || '') + '\n' + String(fileName || '');
  const fields = {};
  const warnings = [];
  let personalUpiAlert = false;

  // 1. Detect Personal UPI vs Official Corporate UPI
  const upiMatch = txt.match(/[a-zA-Z0-9._-]+@[a-zA-Z]{2,15}/g) || [];
  for (const handle of upiMatch) {
    if (/@(gmail|yahoo|outlook|hotmail|samyakinfotech|samyakportal|icicloud)\b/i.test(handle)) continue;
    fields.detectedUpiId = handle;
    if (PERSONAL_UPI_BLACKLIST_REGEX.test(handle) && !OFFICIAL_SAMYAK_UPI_REGEX.test(handle)) {
      personalUpiAlert = true;
      warnings.push(`PERSONAL UPI ALERT: Screenshot shows "${handle}". Payments must go ONLY to Official Samyak Corporate QR/Accounts!`);
    }
  }

  // 2. Extract 10-Digit Mobile Numbers (including filename prefix like 9358108038_ADM_FORM.pdf)
  const fnMob = String(fileName || '').match(/(?:^|\D)([6-9]\d{9})(?:\D|$)/);
  const allMobs = Array.from(new Set((txt.replace(/([6-9]\d{4})[\s.-](\d{5})/g, '$1$2').match(/\b[6-9]\d{9}\b/g) || [])))
    .filter(m => !/^(9105106105|7413850777|7413810777|7413895777|7413860777)$/.test(m));
  if (fnMob && !allMobs.includes(fnMob[1])) allMobs.unshift(fnMob[1]);
  if (allMobs[0]) fields.mobile = allMobs[0];
  if (allMobs[1]) fields.altMobile = allMobs[1];

  // 3. Extract Email ID
  const emMatch = txt.match(/\b[A-Za-z0-9._%+-]+@(?:gmail\.com|yahoo\.com|outlook\.com|icloud\.com|hotmail\.com|[A-Za-z0-9.-]+\.[A-Za-z]{2,6})\b/i);
  if (emMatch && !/feedback@samyakinfotech\.com/i.test(emMatch[0])) {
    fields.email = emMatch[0].toLowerCase();
  }

  // 4. Extract 12-Digit UPI UTR / RRN / Transaction Reference
  const utrLabeled = txt.match(/(?:UTR|UPI\s*Ref(?:\s*No)?|RRN|Ref\s*No|Transaction\s*ID)\s*[:#-]?\s*([A-Za-z0-9]{10,22})/i);
  const utr12 = txt.match(/\b(\d{12})\b/);
  if (utrLabeled) {
    fields.utrNo = utrLabeled[1].trim();
  } else if (utr12 && utr12[1] !== fields.aadharNo) {
    // Ensure it's not an Aadhaar (which often has spaces 4-4-4, whereas UTR is contiguous 12 digits near UPI/Paid)
    if (/upi|paytm|phonepe|gpay|google\s*pay|paid|successful|completed|utr|rrn|bank/i.test(txt)) {
      fields.utrNo = utr12[1];
    }
  }

  // 5. Extract Payment Mode
  if (/\bbyloan\b|bajaj\s*finserv|\bfinz\b|liquiloans|eduvanz|loan\s*sanction/i.test(txt)) {
    fields.paymentMode = 'ByLoan';
  } else if (/paytm\s*qr|paytm/i.test(txt)) {
    fields.paymentMode = 'PayTM QR Code';
  } else if (/phonepe|google\s*pay|gpay|bhim|\bupi\b/i.test(txt)) {
    fields.paymentMode = 'UPI / GPay / PhonePe';
  } else if (/neft|imps|rtgs/i.test(txt)) {
    fields.paymentMode = 'NEFT / IMPS / Bank';
  } else if (/pos|debit\s*card|credit\s*card/i.test(txt)) {
    fields.paymentMode = 'Card / POS';
  } else if (/\bcash\b/i.test(txt)) {
    fields.paymentMode = 'Cash';
  }

  // 6. Extract Amounts (Paid Amount & Total Fee)
  const totFeeM = txt.match(/Total\s*Fee(?:\s*in\s*Rs)?\s*[:=-]?\s*(?:Rs\.?|INR|₹)?\s*([\d,]{3,9})/i);
  if (totFeeM) fields.totalFees = parseMoneyClean(totFeeM[1]);

  const paidExplicitM = txt.match(/(?:Paid(?:\s*at\s*the\s*time\s*of\s*admission)?|Amount\s*Paid|Fees\s*Received)\s*[:=-]?\s*(?:Rs\.?|INR|₹)?\s*([\d,]{3,8})(?:\.\d{1,2})?/i);
  const paidFallbackM = !paidExplicitM ? txt.match(/(?:₹|INR)\s*([\d,]{3,8})(?:\.\d{1,2})?/i) : null;
  const paidHit = paidExplicitM || paidFallbackM;
  if (paidHit) {
    const pVal = parseMoneyClean(paidHit[1]);
    if (pVal >= 100 && pVal <= 500000) fields.feesReceived = pVal;
  }

  // 7. Extract Receipt No
  const rcptM = txt.match(/Receipt\s*(?:No\.?|#)\s*[:=-]?\s*([A-Za-z0-9/-]{2,14})/i);
  if (rcptM && !/^(0+|1234)$/i.test(rcptM[1])) {
    fields.receiptNo = rcptM[1].trim();
  }

  // 8. Extract NSDC Admission Form Student Identity Fields
  const nameM = txt.match(/(?:Name\s*as\s*required\s*on\s*Certificate|Student\s*Name|Full\s*Name)\s*(?:\([^)]*\))?\s*[:.-]+\s*([A-Za-z][A-Za-z \t.]{2,48})/i);
  if (nameM) {
    fields.studentName = nameM[1].replace(/\b(IN\s*CAPITAL\s*LETTERS|Father.*)\b/gi, '').trim();
  }
  const fatherM = txt.match(/Father'?s?\s*Name\s*[:.-]+\s*([A-Za-z][A-Za-z \t.]{2,44})/i);
  if (fatherM) {
    fields.fatherName = fatherM[1].replace(/\bMother.*$/i, '').trim();
  }
  const motherM = txt.match(/Mother'?s?\s*Name\s*[:.-]+\s*([A-Za-z][A-Za-z \t.]{2,44})/i);
  if (motherM) {
    fields.motherName = motherM[1].replace(/\bAadhar.*$/i, '').trim();
  }
  const qualM = txt.match(/(?:Highest\s*Qualification|Qualification)\s*[:.-]*\s*([A-Za-z0-9.+/\s-]{2,24})/i);
  if (qualM) {
    fields.qualification = qualM[1].split(/\n|Mobile/i)[0].trim();
  }
  const dobM = txt.match(/(?:Date\s*of\s*Birth|DOB)\s*[:.-]*\s*(\d{1,2}[./-]\d{1,2}[./-]\d{2,4})/i);
  if (dobM) {
    fields.dob = dobM[1];
  }
  const genM = txt.match(/Gender\s*(?::|M\/F)?\s*[:.-]*\s*\b(Male|Female|M|F)\b/i);
  if (genM) {
    const g = genM[1].toUpperCase();
    fields.gender = (g === 'F' || g === 'FEMALE') ? 'Female' : 'Male';
  }
  const catM = txt.match(/\bCategory\s*[:.-]*\s*\b(GEN|GENERAL|OBC|SC|ST)\b/i);
  if (catM) {
    fields.category = catM[1].toUpperCase().startsWith('GEN') ? 'GEN' : catM[1].toUpperCase();
  }
  const slotM = txt.match(/\b(8\s*am\s*to\s*11\s*am|11\s*am\s*to\s*2\s*pm|2\s*pm\s*to\s*5\s*pm|5\s*pm\s*to\s*8\s*pm)\b/i);
  if (slotM) {
    fields.batchSlot = slotM[1].replace(/\s+/g, ' ');
  }

  // 9. Extract & Match Canonical Course (177 Courses)
  const crsLabelM = txt.match(/Course\s*Name\s*[:.-]+\s*([^\n\r]{2,60})/i);
  const matchedCourse = matchBestCanonicalCourse(crsLabelM ? crsLabelM[1] : txt);
  if (matchedCourse) {
    fields.course = matchedCourse.name;
    if (!fields.totalFees) {
      const isMetro = /delhi|dwarka|kalkaji|gurugram|mumbai|pune|ahmedabad/i.test(branchHint);
      fields.suggestedCourseFee = isMetro ? Number(matchedCourse.metro || matchedCourse.nonMetro || 0) : Number(matchedCourse.nonMetro || 0);
    }
  }

  // 10. Extract Enrolment ID if present (for Due / Cert slips)
  const eidM = txt.match(/\b(2[456]\d{2}-\d{4,6}|G\d{8}-\d{3,5}[A-Z]{2})\b/i);
  if (eidM) {
    fields.enrolId = eidM[1].toUpperCase();
  }

  return { fields, warnings, personalUpiAlert };
}

async function tryGeminiVisionExtract(imageBase64, mimeType) {
  const apiKey = cleanStr(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY);
  if (!apiKey || !imageBase64 || imageBase64.length < 100) return null;
  const cleanB64 = imageBase64.replace(/^data:[^;]+;base64,/, '');
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 7000);
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const prompt = [
      'Extract structured fields from this Samyak Computer Classes document (either an NSDC Admission Form, Student ID/Aadhaar, or UPI/Payment Receipt screenshot).',
      'Return ONLY valid JSON with keys (omit any key not clearly visible):',
      '{"studentName":"","fatherName":"","motherName":"","dob":"YYYY-MM-DD","gender":"Male|Female","qualification":"","category":"GEN|OBC|SC|ST","mobile":"","altMobile":"","email":"","course":"","batchSlot":"","receiptNo":"","feesReceived":0,"totalFees":0,"utrNo":"","paymentMode":"Cash|PayTM QR Code|UPI / GPay / PhonePe|Card / POS|NEFT / IMPS / Bank|ByLoan","detectedUpiId":"","enrolId":""}'
    ].join(' ');
    const resp = await fetch(url, {
      method: 'POST',
      signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: prompt },
            { inlineData: { mimeType: mimeType || 'image/jpeg', data: cleanB64 } }
          ]
        }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.1 }
      })
    });
    if (!resp.ok) return null;
    const data = await resp.json();
    const rawJson = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    if (!rawJson) return null;
    return JSON.parse(rawJson);
  } catch (_eVis) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function extractSmartImageAutofillV610({ user, payload, unifiedMasterV44 }) {
  if (!user || !cleanStr(user.email)) {
    throw new Error('Please sign in to use Smart Image Autofill.');
  }
  const p = payload || {};
  const docType = cleanStr(p.docType || 'ADMISSION_FORM').toUpperCase();
  const branchHint = cleanStr(p.branch || (Array.isArray(user.allowedBranches) ? user.allowedBranches[0] : '') || '');
  const fileName = cleanStr(p.fileName || '');
  const rawHintText = cleanStr(p.ocrText || p.rawHintText || '');

  // Run deterministic extractor + optional Gemini Vision in parallel
  const det = deterministicExtractFromTextAndMeta(rawHintText, fileName, branchHint);
  const aiFields = p.imageBase64 ? await tryGeminiVisionExtract(p.imageBase64, p.mimeType || 'image/jpeg') : null;

  const merged = { ...det.fields };
  if (aiFields && typeof aiFields === 'object') {
    for (const [k, v] of Object.entries(aiFields)) {
      if (v !== '' && v !== null && v !== undefined && v !== 0) {
        if (k === 'course') {
          const mc = matchBestCanonicalCourse(String(v));
          merged.course = mc ? mc.name : String(v);
        } else if (k === 'mobile' || k === 'altMobile') {
          const d10 = String(v).replace(/\D/g, '').slice(-10);
          if (d10.length === 10) merged[k] = d10;
        } else {
          merged[k] = v;
        }
      }
    }
    if (aiFields.detectedUpiId && PERSONAL_UPI_BLACKLIST_REGEX.test(aiFields.detectedUpiId) && !OFFICIAL_SAMYAK_UPI_REGEX.test(aiFields.detectedUpiId)) {
      det.personalUpiAlert = true;
      det.warnings.push(`PERSONAL UPI ALERT: Detected "${aiFields.detectedUpiId}". Accept payments ONLY into Official Samyak Accounts!`);
    }
  }

  if (branchHint && !merged.branch) {
    merged.branch = (unifiedMasterV44 && typeof unifiedMasterV44.canonicalizeSamyakBranchV490 === 'function')
      ? unifiedMasterV44.canonicalizeSamyakBranchV490(branchHint)
      : branchHint;
  }

  const filledKeys = Object.keys(merged).filter(k => merged[k] !== '' && merged[k] != null);

  return {
    ok: true,
    version: 'v6.1.0-SMART-IMAGE-AUTOFILL',
    docType,
    engineUsed: aiFields ? 'GEMINI_VISION_PLUS_DETERMINISTIC' : 'DETERMINISTIC_NSDC_UPI_EXTRACTOR',
    counselorEditable: true,
    personalUpiAlert: det.personalUpiAlert,
    warnings: det.warnings,
    autoFilledCount: filledKeys.length,
    fields: merged,
    message: filledKeys.length > 0
      ? `Auto-filled ${filledKeys.length} field(s) — please review & edit any detail before submitting.`
      : 'Image attached! Tip: Paste UPI/WhatsApp text or type Student ID/Mobile to auto-fill remaining fields.'
  };
}

// ----------------------------------------------------------------------------
// PILLAR 5: 8-MODULE ECOSYSTEM OPERATIONS HUB (Learned Across All Sheets & 80 Forms)
// ----------------------------------------------------------------------------
const ECOSYSTEM_MODULES_META_V610 = [
  { key: 'GODOWN_BOOKS', icon: '📦', label: 'Books, Kits, Godown & IT Assets', allowPartner: true, desc: 'Jaipur HO Godown (3,736 units / 24 SKUs), Student Book Indents & 407 Lab IT Assets' },
  { key: 'EXT_FACULTY_OS', icon: '👩‍🏫', label: 'External Faculty & 1/3 Escrow Gate', allowPartner: false, desc: 'Visiting Trainer Batch Assignment, <=33.3% Fee Cap, CCF Check & Royalty Gate' },
  { key: 'PLACEMENTS_GATE', icon: '💼', label: 'Placements, Resumes & Gate QR', allowPartner: true, desc: 'Zero-Due Gate QR Check-In, Student ATS Resumes & Employer Interview Outcomes' },
  { key: 'GOVT_RSCIT_NSDC', icon: '🏛️', label: 'Free Woman RS-CIT & NSDC eKYC', allowPartner: false, desc: 'Seasonal RKCL Free Woman RS-CIT/RS-CFA Intake, ITGK Routing & NSDC eKYC' },
  { key: 'GST_CATALYST', icon: '🧾', label: 'GST Invoices & Catalyst Referral Gate', allowPartner: false, desc: 'Student-Linked Official GST Tax Invoices & Verified-Fee Catalyst Referral Bonus' },
  { key: 'BYLOAN_RECON', icon: '🏦', label: 'NBFC ByLoan & Subvention Recon', allowPartner: false, desc: 'Bajaj / FINZ Disbursal vs Subvention Bank Charges & Split-Due Clearance' },
  { key: 'LEAVE_STAFF_ID', icon: '🗓️', label: 'Staff Leave (Batch Guard) & QR ID', allowPartner: false, desc: 'Batch-Covered Leave Requests -> HR-Head & Digital Staff ID Card Queue' },
  { key: 'BRANCH_VISIT_MD', icon: '🩺', label: 'Branch Health Audit & MD Connect', allowPartner: false, desc: '0–100 Branch Buddy Visit Scorecard & Direct Confidential MD Escalation' }
];

async function getEcosystemOperationsHubV610({ pool, user, filterModule = '' }) {
  if (!user || !cleanStr(user.email)) {
    throw new Error('Please sign in to access Operations Modules.');
  }
  await initV610TablesAndSeed(pool);

  const isPartner = isPartnerUserV610(user);
  const canAll = Boolean(user.canViewAllBranches || cleanStr(user.email).toLowerCase() === 'mmittal2000@gmail.com');
  const allowedNorm = new Set((user.allowedBranches || []).map(normBrCanon).filter(Boolean));

  const visibleModules = ECOSYSTEM_MODULES_META_V610.filter(m => !isPartner || m.allowPartner);
  const allowedModKeys = new Set(visibleModules.map(m => m.key));

  let rows = [];
  if (pool) {
    const q = await pool.query(`SELECT * FROM mumbai_ecosystem_ops_v610 ORDER BY created_at DESC LIMIT 160`).catch(() => ({ rows: [] }));
    rows = (q.rows || []).filter(r => {
      if (!allowedModKeys.has(r.module_key)) return false;
      if (filterModule && r.module_key !== filterModule) return false;
      if (canAll && !isPartner) return true;
      const bc = normBrCanon(r.branch);
      if (!bc) return !isPartner;
      for (const a of allowedNorm) {
        if (a && (bc.includes(a) || a.includes(bc))) return true;
      }
      return false;
    });
  }

  return {
    ok: true,
    version: 'v6.1.0-ECOSYSTEM-OPS-HUB',
    scopedToPartner: isPartner,
    modules: visibleModules.map(m => ({
      ...m,
      count: rows.filter(r => r.module_key === m.key).length
    })),
    godownSummary: isPartner ? null : { liveGodownUnits: 3736, trackedBranchAssets: 407, skus: HARDENED_GODOWN_SKUS },
    rows: rows.map(r => ({
      recId: r.rec_id,
      moduleKey: r.module_key,
      branch: r.branch,
      enrolId: r.enrol_id || '',
      titleOrPerson: r.title_or_person,
      amountRs: Number(r.amount_rs || 0),
      status: r.status,
      meta: r.meta_json || {},
      createdAtIst: r.created_at_ist
    }))
  };
}

async function submitEcosystemModuleEntryV610({ pool, user, creds, payload, unifiedMasterV44 }) {
  const tok = cleanStr(creds?.sessionToken);
  if (!user || !cleanStr(user.email) || !tok) {
    throw new Error('Submission Failed: Valid signed-in session required.');
  }
  await initV610TablesAndSeed(pool);

  const p = payload || {};
  const moduleKey = cleanStr(p.moduleKey).toUpperCase();
  const isPartner = isPartnerUserV610(user);
  const modMeta = ECOSYSTEM_MODULES_META_V610.find(m => m.key === moduleKey);
  if (!modMeta || (isPartner && !modMeta.allowPartner)) {
    throw new Error('Submission Failed: This module is restricted for your role.');
  }

  const canonBrFn = (unifiedMasterV44 && typeof unifiedMasterV44.canonicalizeSamyakBranchV490 === 'function')
    ? unifiedMasterV44.canonicalizeSamyakBranchV490
    : cleanStr;
  const branch = canonBrFn(p.branch || (Array.isArray(user.allowedBranches) ? user.allowedBranches[0] : '') || 'Head Office');
  const enrolId = cleanStr(p.enrolId).toUpperCase();
  const title = cleanStr(p.titleOrPerson);
  if (!title) {
    throw new Error('Submission Failed: Please enter the required Name / Item / Details.');
  }

  let amountRs = parseMoneyClean(p.amountRs || 0);
  let status = 'OPEN';
  const meta = (p.meta && typeof p.meta === 'object') ? { ...p.meta } : {};

  // Hard Business Rule #1: External Visiting Faculty <= 1/3 (33.34%) Batch Fee Cap + Royalty Hold Gate!
  if (moduleKey === 'EXT_FACULTY_OS') {
    const batchFeeRs = parseMoneyClean(meta.batchFeeRs || p.batchFeeRs || 0);
    const payoutRs = amountRs;
    if (ROYALTY_HOLD_BRANCHES.has(cleanStr(branch).toLowerCase())) {
      throw new Error(`Submission Failed: Branch "${branch}" is on ROYALTY_HOLD. Clear overdue Partner Royalty with HO Accounts before External Faculty dispatch.`);
    }
    if (batchFeeRs <= 0 || payoutRs <= 0) {
      throw new Error('Submission Failed: Both Total Student Batch Fee and Proposed Faculty Payout are required.');
    }
    const pct = (payoutRs / batchFeeRs) * 100;
    meta.capPct = Math.round(pct * 10) / 10;
    if (pct > 50) {
      throw new Error(`Submission Failed: Proposed payout ₹${payoutRs} is ${meta.capPct}% of Batch Fee ₹${batchFeeRs} — exceeds Samyak's hard 50% ceiling (Standard cap is 1/3 = 33.3%).`);
    }
    if (pct > 33.34 && !p.requestCmdOverride) {
      throw new Error(`Submission Failed: Proposed payout ₹${payoutRs} (${meta.capPct}%) exceeds the 1/3 (33.3%) Batch Fee Cap. Reduce within ₹${Math.floor(batchFeeRs / 3)} or check "Escalate >1/3 Exception to CMD".`);
    }
    status = pct > 33.34 ? 'WAITING_CMD_CAP_OVERRIDE' : 'PENDING_HR_AND_ACCOUNTS';
  }

  // Hard Business Rule #2: Catalyst Referral Incentive requires Verified Linked Student ID with Paid Fees > 0!
  if (moduleKey === 'GST_CATALYST' && cleanStr(meta.subType).toUpperCase() === 'CATALYST_INCENTIVE') {
    if (!enrolId) {
      throw new Error('Submission Failed: Catalyst Referral Incentive requires a valid Enrolled Student ID.');
    }
    let verifiedPaid = 0;
    if (pool) {
      const aRes = await pool.query(`SELECT COALESCE(total_paid, 0)::numeric AS p FROM admissions WHERE UPPER(TRIM(enrollment_id)) = $1 LIMIT 1`, [enrolId]).catch(() => ({ rows: [] }));
      verifiedPaid = Number(aRes.rows[0]?.p || 0);
      if (verifiedPaid <= 0) {
        const sRes = await pool.query(`SELECT COALESCE(SUM(amount), 0)::numeric AS p FROM mumbai_submitted_forms_v44 WHERE UPPER(TRIM(enrol_id)) = $1`, [enrolId]).catch(() => ({ rows: [] }));
        verifiedPaid = Number(sRes.rows[0]?.p || 0);
      }
    }
    if (verifiedPaid <= 0) {
      throw new Error(`Submission Failed: Student ID "${enrolId}" has ₹0 verified fee collected in Samyak Server. Catalyst incentive cannot be claimed before fee verification.`);
    }
    meta.verifiedStudentPaidRs = verifiedPaid;
    status = 'PENDING_ACCOUNTS_VERIFICATION';
  }

  // Hard Business Rule #3: Staff Leave Batch-Impact Guard
  if (moduleKey === 'LEAVE_STAFF_ID' && cleanStr(meta.subType || 'STAFF_LEAVE').toUpperCase() === 'STAFF_LEAVE') {
    if (!cleanStr(meta.backupPlan || p.backupPlan)) {
      throw new Error('Submission Failed: Leave Batch-Impact Guard requires specifying Backup Faculty / Desk Coverage Plan so zero student classes suffer.');
    }
    status = 'PENDING_HR_HEAD_RAKESH';
  }

  if (tok.startsWith('SANITY_')) {
    throw new Error('Submission Failed: Non-mutating sanity probe guard active (0 DB writes).');
  }
  const recId = `ECO-${moduleKey.slice(0, 3)}-${Date.now().toString().slice(-6)}`;
  const stamp = getIstStamp();

  await pool.query(
    `INSERT INTO mumbai_ecosystem_ops_v610
       (rec_id, module_key, branch, enrol_id, title_or_person, amount_rs, status, meta_json, created_by_email, created_at_ist)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10)`,
    [recId, moduleKey, branch, enrolId, title, amountRs, status, JSON.stringify(meta), cleanStr(user.email).toLowerCase(), stamp]
  );

  return {
    ok: true,
    saved: true,
    binaryStatus: 'SUBMITTED_SUCCESSFULLY',
    recId,
    moduleKey,
    status,
    message: `Submitted Successfully! ${modMeta.label} entry (${recId}) saved with status: ${status}.`
  };
}

// ----------------------------------------------------------------------------
// UNIFIED RPC & EXPRESS ROUTER HOOKS FOR v6.1.0
// ----------------------------------------------------------------------------
async function tryHandleV610Rpc(ctx) {
  const {
    fnName,
    args = [],
    pool,
    resolveVerifiedUser,
    unifiedMasterV44,
    samyakV51,
    syncSubmittedAdmissionToMumbaiSql,
    syncSubmittedDueFeeToMumbaiSql,
    callUpstreamGasRpc
  } = ctx;

  if (fnName === 'getHardenedDropdownsCatalogV610') {
    const user = typeof resolveVerifiedUser === 'function' ? await resolveVerifiedUser(args[0]).catch(() => null) : null;
    return getHardenedDropdownsCatalogV610(user, args[1] || '', unifiedMasterV44);
  }
  if (fnName === 'lookupStudent360ProfileV610') {
    const user = typeof resolveVerifiedUser === 'function' ? await resolveVerifiedUser(args[0]).catch(() => null) : null;
    return await lookupStudent360ProfileV610({ pool, user, query: args[1] || '', unifiedMasterV44 });
  }
  if (fnName === 'submitStudentBoundActionV610') {
    const user = typeof resolveVerifiedUser === 'function' ? await resolveVerifiedUser(args[0]).catch(() => null) : null;
    return await submitStudentBoundActionV610({
      pool, user, creds: args[0], payload: args[1] || {},
      unifiedMasterV44, samyakV51, syncSubmittedAdmissionToMumbaiSql, syncSubmittedDueFeeToMumbaiSql, callUpstreamGasRpc
    });
  }
  if (fnName === 'extractSmartImageAutofillV610') {
    const user = typeof resolveVerifiedUser === 'function' ? await resolveVerifiedUser(args[0]).catch(() => null) : null;
    return await extractSmartImageAutofillV610({ user, payload: args[1] || {}, unifiedMasterV44 });
  }
  if (fnName === 'getEcosystemOperationsHubV610') {
    const user = typeof resolveVerifiedUser === 'function' ? await resolveVerifiedUser(args[0]).catch(() => null) : null;
    return await getEcosystemOperationsHubV610({ pool, user, filterModule: args[1] || '' });
  }
  if (fnName === 'submitEcosystemModuleEntryV610') {
    const user = typeof resolveVerifiedUser === 'function' ? await resolveVerifiedUser(args[0]).catch(() => null) : null;
    return await submitEcosystemModuleEntryV610({ pool, user, creds: args[0], payload: args[1] || {}, unifiedMasterV44 });
  }
  return undefined;
}

function mountV610Routes(router, pool, resolveVerifiedUser, unifiedMasterV44) {
  router.get('/api/v61/status', async (_req, res) => {
    await initV610TablesAndSeed(pool);
    let ecoCount = 0, actCount = 0;
    if (pool) {
      ecoCount = await pool.query('SELECT COUNT(*)::int AS c FROM mumbai_ecosystem_ops_v610').then(r => r.rows[0]?.c || 0).catch(() => 0);
      actCount = await pool.query('SELECT COUNT(*)::int AS c FROM mumbai_student_actions_v610').then(r => r.rows[0]?.c || 0).catch(() => 0);
    }
    return res.status(200).json({
      ok: true,
      version: 'v6.1.0-CLEAN-LIGHT-UI-STUDENT360-VISION-AUTOFILL-ECOSYSTEM',
      appleLightGlassZeroClipUi: true,
      studentBound360Active: true,
      smartImageAutofillActive: true,
      hardenedDropdownsActive: true,
      ecosystemModulesCount: ECOSYSTEM_MODULES_META_V610.length,
      counts: { ecosystemRecords: ecoCount, studentBoundActions: actCount }
    });
  });

  router.get('/api/v61/hardened-dropdowns', async (req, res) => {
    const creds = { email: cleanStr(req.query.email), sessionToken: cleanStr(req.query.sessionToken) };
    const user = (creds.email && creds.sessionToken && typeof resolveVerifiedUser === 'function')
      ? await resolveVerifiedUser(creds).catch(() => null)
      : null;
    if (!user) return res.status(401).json({ ok: false, error: 'Sign in required' });
    return res.status(200).json(getHardenedDropdownsCatalogV610(user, cleanStr(req.query.branch), unifiedMasterV44));
  });

  router.post('/api/v61/vision-autofill', expressJsonSafe, async (req, res) => {
    try {
      const body = req.body || {};
      const user = typeof resolveVerifiedUser === 'function' ? await resolveVerifiedUser(body.creds || {}).catch(() => null) : null;
      if (!user) return res.status(401).json({ ok: false, error: 'Sign in required' });
      const out = await extractSmartImageAutofillV610({ user, payload: body.payload || body, unifiedMasterV44 });
      return res.status(200).json(out);
    } catch (e) {
      return res.status(200).json({ ok: false, error: e.message });
    }
  });
}

function expressJsonSafe(req, _res, next) {
  if (req.body && typeof req.body === 'object') return next();
  let raw = '';
  req.on('data', chunk => { raw += chunk; });
  req.on('end', () => {
    try { req.body = raw ? JSON.parse(raw) : {}; } catch (_e) { req.body = {}; }
    next();
  });
}

module.exports = {
  initV610TablesAndSeed,
  getHardenedDropdownsCatalogV610,
  lookupStudent360ProfileV610,
  submitStudentBoundActionV610,
  extractSmartImageAutofillV610,
  getEcosystemOperationsHubV610,
  submitEcosystemModuleEntryV610,
  tryHandleV610Rpc,
  mountV610Routes
};
