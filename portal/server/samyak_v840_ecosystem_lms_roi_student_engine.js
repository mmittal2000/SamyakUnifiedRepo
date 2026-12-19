'use strict';

/**
 * ============================================================================
 * SAMYAK UNIFIED MASTER v8.4.0 — ECOSYSTEM REAL-DATA WORKSPACES, STRICT
 * PEACEFUL ROLE-BASED MODULE VISIBILITY, FULL LMS / FREE-FACULTY MATRIX /
 * OFFICE PULSE / SALARY-WORTH ROI & STUDENT CAREER READINESS PORTAL
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function loadSeedV840() {
  try {
    return JSON.parse(fs.readFileSync(path.join(__dirname, 'seed_v840_ecosystem_lms_roi_student.json'), 'utf8'));
  } catch (_e) {
    return {
      operationsAndInfra: { kpis: {}, godownSkus: [], branchAssets: [], assetMovements: [], branchBookStock: [], indentsDispatches: [], godownGrns: [], visitingTrainerContracts: [], placementDrives: [], placementCandidates2026: [], nbfcLoanCases: [], govtSchemeCenters: [], tallyExamCenters: [] },
      franchiseExpansionIntel: { hotLeadsCount: 0, linkedinB2bOutreachCount: 0, topLinkedinCities: [], hotLeads: [] },
      talentOsSummary: {},
      lmsAndFacultyIntelligence: { canonical9Slots: [], kpis: {}, facultySlotMatrix: [], officeActivityBranches: [], liveOfficeFeed: [] },
      salaryWorthRoiConfidential: { kpis: {}, rows: [] },
      studentPortalAndCareerLab: { prescribedYoutube: { officialChannel: {}, videos: [] }, careerLab: { readingCapsules: [], writingPrompts: [], dressingAndGroomingChecklist: {}, rolePlayTracks: [] } }
    };
  }
}

const seedV840 = loadSeedV840();
const seedAll46kRowsV760 = (() => {
  try {
    const d = JSON.parse(fs.readFileSync(path.join(__dirname, 'seed_all_46k_fee_truth_v760.json'), 'utf8'));
    const map = new Map();
    const rows = (d && d.rows) || {};
    for (const k of Object.keys(rows)) {
      map.set(String(k).trim().toLowerCase(), { rawId: k, arr: rows[k] });
    }
    return map;
  } catch (_e) {
    return new Map();
  }
})();
const seedQuizV780 = (() => {
  try {
    const d = JSON.parse(fs.readFileSync(path.join(__dirname, 'seed_v780_complete_restoration.json'), 'utf8'));
    return ((d && d.facultyLmsTestsNotes && d.facultyLmsTestsNotes.courseQuizBank) || []);
  } catch (_e) {
    return [];
  }
})();

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function escHtml(v) {
  return cleanStr(v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function nowIstStampV840() {
  return new Date(Date.now() + 330 * 60 * 1000).toISOString().slice(0, 19).replace('T', ' ') + ' IST';
}
function todayIstYmdV840() {
  return new Date(Date.now() + 330 * 60 * 1000).toISOString().slice(0, 10);
}

function isSanityDryRunV840(req, body) {
  if (String((req && req.headers && req.headers['x-samyak-sanity-dryrun']) || '') === '1') return true;
  if (body && (body.dryRun === true || body._sanityDryRun === true || body.sanityDryRun === true)) return true;
  return false;
}

// ----------------------------------------------------------------------------
// 1. ASSIGNABLE MODULES CATALOG & RUNTIME PEACEFUL ASSIGNMENT STORE
// ----------------------------------------------------------------------------
const ASSIGNABLE_MODULES_CATALOG_V840 = [
  { id: 'FRANCHISE', label: 'Franchise & Partner Hub', icon: '🤝', defaultOwners: 'CMD, Sub-Admin, Franchise Team, Partners (Own Hub), Accounts', cmdOnly: false },
  { id: 'ACCOUNTS', label: 'Accounts, Audit & Due Desk', icon: '🏦', defaultOwners: 'CMD, Sub-Admin, Accounts, Audit, Due Team', cmdOnly: false },
  { id: 'HR', label: 'HR, Attendance & Onboarding', icon: '🪪', defaultOwners: 'CMD, Sub-Admin, HR Head (Rakesh), Salary Read-Only Tier', cmdOnly: false },
  { id: 'HIRING', label: 'Smart Hiring & TalentOS Bench', icon: '💼', defaultOwners: 'CMD, Sub-Admin, Hiring Team, HR Head, Partners (Request Trainer)', cmdOnly: false },
  { id: 'OPERATIONS', label: 'Center Operations (Books, Loans, Placements, Schemes)', icon: '⚙️', defaultOwners: 'CMD, Sub-Admin, Accounts, HR Head, Exams Desk, Franchise Team', cmdOnly: false },
  { id: 'INFRA', label: 'Labs, IT Assets & Hardware Movements', icon: '🏢', defaultOwners: 'CMD, Sub-Admin & Assigned IT/Ops Incharges', cmdOnly: false },
  { id: 'PROJECTS', label: 'Strategic HQ Projects (18)', icon: '🚀', defaultOwners: 'CMD, Sub-Admin, DM Lead & Assigned Project Leads', cmdOnly: false },
  { id: 'DM', label: 'Google Reviews (GBP) & SEO Growth', icon: 'G', defaultOwners: 'CMD, Sub-Admin, DM Team, Partners (Own Branch Kit), Franchise Team', cmdOnly: false },
  { id: 'RAZORPAY', label: 'Razorpay Auto-Fee & UPI QR Studio', icon: '⚡', defaultOwners: 'CMD, Sub-Admin, Accounts & Assigned Fee Counters', cmdOnly: false },
  { id: 'VOICE_AI', label: 'Live Voice AI & Call Miner Studio', icon: '🎙️', defaultOwners: 'CMD, Sub-Admin, New Leads/IVR, DM Lead & Assigned Callers', cmdOnly: false },
  { id: 'STAFF_ONB', label: 'Staff Onboarding Queue', icon: '🆕', defaultOwners: 'CMD, Sub-Admin, HR Head & Hiring Team', cmdOnly: false },
  { id: 'SALARY_ROI', label: 'Salary vs Revenue Worth / ROI Chart (Confidential)', icon: '📈', defaultOwners: 'CMD & 4-Tier Payroll Confidentiality List Only', cmdOnly: true }
];

const STATE_V840 = {
  // key: `USER|email` or `ROLE|rolecode` -> Map(moduleId -> { granted, assignedBy, note, updatedAtIst })
  moduleAssignments: new Map(),
  liveBatchSlotAssignments: [],
  liveAttendanceLogs: [],
  liveOpsEntries: [],
  branchQualityAudits: [
    { auditId: 'BQA-101', branch: 'RJ - Jaipur - Vaishali Nagar', dateIst: '2026-12-07', auditor: 'JP - Monika Sain', labPcScore: 96, cleanlinessScore: 95, acUpsScore: 94, signageGbpQrScore: 98, overallScore: 96, status: 'EXCELLENT', notes: 'All 28 lab systems SSD-fast; GBP review QR standee on reception.' },
    { auditId: 'BQA-102', branch: 'RJ - Jaipur - Gopalpura', dateIst: '2026-12-07', auditor: 'JP - Anand Vijay', labPcScore: 92, cleanlinessScore: 90, acUpsScore: 94, signageGbpQrScore: 92, overallScore: 92, status: 'EXCELLENT', notes: '5 expansion Dell i5 desktops installed and verified in Lab-2.' },
    { auditId: 'BQA-103', branch: 'RJ - Jaipur - Pratap Nagar', dateIst: '2026-12-06', auditor: 'JP - Rakesh Lodi', labPcScore: 89, cleanlinessScore: 92, acUpsScore: 88, signageGbpQrScore: 94, overallScore: 91, status: 'GOOD', notes: 'Biometric eSSL punch synced; TallyPrime 6.0 updated on all PCs.' },
    { auditId: 'BQA-104', branch: 'DL - Delhi - KalkaJi', dateIst: '2026-12-05', auditor: 'DL - Ravikant', labPcScore: 94, cleanlinessScore: 91, acUpsScore: 90, signageGbpQrScore: 90, overallScore: 91, status: 'GOOD', notes: '14 Dell i7 SSD workstations verified in Main Lab.' },
    { auditId: 'BQA-105', branch: 'HR - Gurugram - Sector-14', dateIst: '2026-12-05', auditor: 'GGN - Center Desk', labPcScore: 93, cleanlinessScore: 94, acUpsScore: 92, signageGbpQrScore: 95, overallScore: 94, status: 'EXCELLENT', notes: 'ADDA Python & AutoCAD 2026 labs ready.' }
  ],
  studentReferralsAndUpgrades: [
    { refId: 'UPG-2612-01', kind: 'COURSE_UPGRADE', studentName: 'Neha Lakhera', enrolmentId: '2609-22195', branch: 'RJ - Jaipur - Vaishali Nagar', fromCourse: 'Basic & TallyPrime', toCourse: 'ADDA — Data Analytics & Python', addedFeeRs: 28500, scholarshipCreditRs: 2000, status: 'ACTIVE_UPGRADED', loggedBy: 'Counselor Desk' },
    { refId: 'REF-2612-02', kind: 'STUDENT_REFERRAL', studentName: 'Dhruv Saboo -> Referred Harshvardhan', enrolmentId: '2011-21022', branch: 'RJ - Jaipur - Vidhyadhar Nagar', fromCourse: 'Full-Stack Alumni Ambassador', toCourse: 'Python & Full-Stack Web', addedFeeRs: 32000, scholarshipCreditRs: 1500, status: 'VERIFIED_ADMITTED', loggedBy: 'JP - Nidhi Jain' },
    { refId: 'UPG-2612-03', kind: 'COURSE_UPGRADE', studentName: 'Sagar Sain', enrolmentId: '2611-21406', branch: 'RJ - Jaipur - Raja Park', fromCourse: 'SEO / Digital Marketing', toCourse: 'AI Performance Marketing + Graphic Suite', addedFeeRs: 14500, scholarshipCreditRs: 1000, status: 'COUNSELING_APPROVED', loggedBy: 'JP - Afroj Khan' },
    { refId: 'REF-2612-04', kind: 'STUDENT_REFERRAL', studentName: 'Bhavika Singh -> Referred Riya Rathore', enrolmentId: '2605-22200', branch: 'RJ - Baran - Deendayal Park Rd', fromCourse: 'Python Certified', toCourse: 'Python & SQL Analytics', addedFeeRs: 16500, scholarshipCreditRs: 1000, status: 'VERIFIED_ADMITTED', loggedBy: 'Branch Counselor' }
  ],
  staffLeaveBackupRequests: [
    { reqId: 'LV-8401', staffName: 'JP - Aditya Jangid', role: 'ProgrammingFaculty', branch: 'RJ - Jaipur - Mansarovar', leaveDates: '2026-12-10 (1 Day)', affectedBatches: 'Python 10:00 AM, Java 4:00 PM', backupFaculty: 'JP - Saurabh Chobey (Confirmed Free Slot)', zeroCancelVerified: true, status: 'BACKUP_LOCKED_APPROVED' },
    { reqId: 'LV-8402', staffName: 'JP - Abhishek Mishra', role: 'AccountsFaculty', branch: 'RJ - Jaipur - Brahmpuri', leaveDates: '2026-12-13 (Half Day Morning)', affectedBatches: 'TallyPrime 8:30 AM', backupFaculty: 'JP - Anand Vijay (Live Hybrid Cover)', zeroCancelVerified: true, status: 'BACKUP_LOCKED_APPROVED' }
  ],
  studentPortalProgress: new Map(),
  tablesReady: false
};

async function ensureV840Tables(pool) {
  if (!pool) return;
  const stmts = [
    `CREATE TABLE IF NOT EXISTS samyak_module_assignments_v840 (
      assignment_key VARCHAR(220) PRIMARY KEY,
      target_type VARCHAR(24) NOT NULL,
      target_value VARCHAR(180) NOT NULL,
      module_id VARCHAR(64) NOT NULL,
      granted BOOLEAN NOT NULL DEFAULT TRUE,
      assigned_by VARCHAR(160) NOT NULL,
      note TEXT,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`,
    `CREATE TABLE IF NOT EXISTS samyak_lms_batch_assignments_v840 (
      assign_id VARCHAR(80) PRIMARY KEY,
      faculty_code VARCHAR(80) NOT NULL,
      faculty_name VARCHAR(160) NOT NULL,
      branch VARCHAR(160) NOT NULL,
      slot_id VARCHAR(40) NOT NULL,
      slot_label VARCHAR(60) NOT NULL,
      course_title VARCHAR(200) NOT NULL,
      enrolment_id VARCHAR(48),
      student_name VARCHAR(160),
      assigned_by VARCHAR(160) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`,
    `CREATE TABLE IF NOT EXISTS samyak_student_attendance_logs_v840 (
      att_id VARCHAR(96) PRIMARY KEY,
      att_date VARCHAR(16) NOT NULL,
      batch_id VARCHAR(80) NOT NULL,
      branch VARCHAR(160) NOT NULL,
      faculty_name VARCHAR(160) NOT NULL,
      present_count INTEGER NOT NULL DEFAULT 0,
      absent_count INTEGER NOT NULL DEFAULT 0,
      topic_covered TEXT,
      logged_by VARCHAR(160) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`,
    `CREATE TABLE IF NOT EXISTS samyak_ops_domain_entries_v840 (
      entry_id VARCHAR(80) PRIMARY KEY,
      domain_id VARCHAR(64) NOT NULL,
      branch VARCHAR(160) NOT NULL,
      ref_code VARCHAR(80),
      title TEXT NOT NULL,
      amount_rs NUMERIC(12,2) DEFAULT 0,
      payload_json JSONB,
      created_by VARCHAR(160) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`,
    `CREATE TABLE IF NOT EXISTS samyak_student_portal_progress_v840 (
      progress_key VARCHAR(180) PRIMARY KEY,
      enrolment_id VARCHAR(48) NOT NULL,
      activity_kind VARCHAR(48) NOT NULL,
      score_pct INTEGER DEFAULT 0,
      detail_json JSONB,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`
  ];
  for (const s of stmts) {
    try { await pool.query(s); } catch (_e) {}
  }
  // Hydrate persisted module assignments into RAM for <1ms synchronous bootstrap ACL
  try {
    const res = await pool.query('SELECT * FROM samyak_module_assignments_v840');
    for (const r of (res.rows || [])) {
      const scopeKey = `${cleanStr(r.target_type).toUpperCase()}|${cleanLow(r.target_value)}`;
      if (!STATE_V840.moduleAssignments.has(scopeKey)) STATE_V840.moduleAssignments.set(scopeKey, new Map());
      STATE_V840.moduleAssignments.get(scopeKey).set(cleanStr(r.module_id).toUpperCase(), {
        granted: Boolean(r.granted),
        assignedBy: cleanStr(r.assigned_by),
        note: cleanStr(r.note || ''),
        updatedAtIst: r.updated_at ? new Date(r.updated_at).toISOString().slice(0, 16).replace('T', ' ') + ' IST' : nowIstStampV840()
      });
    }
  } catch (_e2) {}
  STATE_V840.tablesReady = true;
}

// ----------------------------------------------------------------------------
// 2. STRICT ROLE-BASED MODULE VISIBILITY & PEACEFUL ASSIGNMENT RESOLVER
// ----------------------------------------------------------------------------
function getAssignmentOverridesForViewerV840(email, roleStr, rolesArray) {
  const emKey = `USER|${cleanLow(email)}`;
  const granted = new Set();
  const revoked = new Set();

  const applyMap = (m) => {
    if (!m) return;
    for (const [modId, info] of m.entries()) {
      if (info && info.granted) {
        granted.add(modId);
        revoked.delete(modId);
      } else if (info && info.granted === false) {
        revoked.add(modId);
        granted.delete(modId);
      }
    }
  };

  // Role-level overrides first, then specific user-level overrides take precedence
  const roleTokens = new Set([cleanLow(roleStr), ...((rolesArray || []).map(r => cleanLow(r)))].filter(Boolean));
  for (const rt of roleTokens) {
    applyMap(STATE_V840.moduleAssignments.get(`ROLE|${rt}`));
  }
  applyMap(STATE_V840.moduleAssignments.get(emKey));
  return { granted: Array.from(granted), revoked: Array.from(revoked) };
}

function applyStrictPeacefulModuleAccessV840(viewer, canonicalTopTabs) {
  if (!viewer) return viewer;
  const em = cleanLow(viewer.email);
  const roleLow = cleanLow(viewer.role);
  const isFullAuthority = Boolean(viewer.isCmd || viewer.isSubAdmin);

  // Detect pure Faculty vs pure Counselor when no HQ domain flag is present
  const hasSpecializedHqRole = Boolean(
    isFullAuthority ||
    viewer.isPartner ||
    viewer.isFranchiseTeam ||
    viewer.isAccounts ||
    viewer.isAudit ||
    viewer.isDueTeam ||
    viewer.isAfrozOrDm ||
    viewer.isHiringTeam ||
    viewer.isExamsDesk ||
    viewer.isNewLeadsIvr ||
    em === 'rklodi95@gmail.com' ||
    /\bhr[\s_-]*head\b/i.test(viewer.role || '')
  );

  const isPureFaculty = !hasSpecializedHqRole && /\bfaculty|trainer|instructor|teacher\b/i.test(roleLow) && !/\bcounsel|manager|head\b/i.test(roleLow);
  const isPureCounselorOrBranchStaff = !hasSpecializedHqRole && !isPureFaculty;

  const strictTabSet = new Set(['HOME']);
  const menuToolsSet = new Set(['FACULTY_LMS', 'EOD', 'MOBILE_COMPANION', 'STUDENT_PORTAL_PREVIEW']);

  if (isFullAuthority) {
    ['LEADS', 'STUDENTS', 'FRANCHISE', 'ACCOUNTS', 'HR', 'HIRING', 'FACULTY_LMS', 'OPERATIONS', 'INFRA', 'PROJECTS', 'DM', 'TASKS', 'HISAB', 'ADMIN'].forEach(t => strictTabSet.add(t));
    ['HR', 'STAFF_ONB', 'FACULTY_LMS', 'FRANCHISE', 'OPERATIONS', 'HISAB', 'RAZORPAY', 'VOICE_AI', 'EOD', 'DM', 'INFRA', 'ACCOUNTS', 'HIRING', 'PROJECTS', 'MOBILE_COMPANION', 'STUDENT_PORTAL_PREVIEW'].forEach(m => menuToolsSet.add(m));
  } else {
    const isHrHead = (em === 'rklodi95@gmail.com') || /\bhr[\s_-]*head\b/i.test(viewer.role || '');
    if (viewer.isPartner) {
      ['LEADS', 'STUDENTS', 'FRANCHISE', 'FACULTY_LMS', 'HIRING', 'DM', 'TASKS'].forEach(t => strictTabSet.add(t));
      ['FRANCHISE', 'HIRING', 'DM', 'PROJECTS'].forEach(m => menuToolsSet.add(m));
    }
    if (viewer.isFranchiseTeam) {
      ['FRANCHISE', 'STUDENTS', 'FACULTY_LMS', 'OPERATIONS', 'DM', 'TASKS'].forEach(t => strictTabSet.add(t));
      ['FRANCHISE', 'OPERATIONS', 'DM', 'VOICE_AI', 'PROJECTS'].forEach(m => menuToolsSet.add(m));
    }
    if (viewer.isAccounts) {
      ['STUDENTS', 'ACCOUNTS', 'FRANCHISE', 'OPERATIONS', 'HISAB', 'TASKS'].forEach(t => strictTabSet.add(t));
      if (viewer.canSeeSalaryFigures) strictTabSet.add('HR');
      ['ACCOUNTS', 'FRANCHISE', 'OPERATIONS', 'HISAB', 'RAZORPAY'].forEach(m => menuToolsSet.add(m));
      if (viewer.canSeeSalaryFigures) menuToolsSet.add('HR');
    }
    if (isHrHead) {
      ['HR', 'HIRING', 'STUDENTS', 'FACULTY_LMS', 'OPERATIONS', 'TASKS'].forEach(t => strictTabSet.add(t));
      ['HR', 'STAFF_ONB', 'HIRING', 'OPERATIONS'].forEach(m => menuToolsSet.add(m));
    }
    if (viewer.isAudit) {
      ['STUDENTS', 'ACCOUNTS', 'FACULTY_LMS', 'TASKS'].forEach(t => strictTabSet.add(t));
      ['ACCOUNTS'].forEach(m => menuToolsSet.add(m));
    }
    if (viewer.isDueTeam) {
      ['STUDENTS', 'ACCOUNTS', 'LEADS', 'TASKS'].forEach(t => strictTabSet.add(t));
      ['ACCOUNTS', 'RAZORPAY'].forEach(m => menuToolsSet.add(m));
    }
    if (viewer.isAfrozOrDm) {
      ['DM', 'LEADS', 'STUDENTS', 'PROJECTS', 'TASKS'].forEach(t => strictTabSet.add(t));
      ['DM', 'PROJECTS', 'VOICE_AI'].forEach(m => menuToolsSet.add(m));
    }
    if (viewer.isHiringTeam) {
      ['HIRING', 'STUDENTS', 'FACULTY_LMS', 'TASKS'].forEach(t => strictTabSet.add(t));
      ['HIRING', 'STAFF_ONB'].forEach(m => menuToolsSet.add(m));
    }
    if (viewer.isExamsDesk) {
      ['STUDENTS', 'FACULTY_LMS', 'OPERATIONS', 'TASKS'].forEach(t => strictTabSet.add(t));
      ['OPERATIONS'].forEach(m => menuToolsSet.add(m));
    }
    if (viewer.isNewLeadsIvr) {
      ['LEADS', 'STUDENTS', 'FACULTY_LMS', 'TASKS'].forEach(t => strictTabSet.add(t));
      ['VOICE_AI'].forEach(m => menuToolsSet.add(m));
    }
    if (isPureFaculty) {
      // Pure Faculty sees ONLY their focused Classroom, Students & Tasks modules by default!
      ['FACULTY_LMS', 'STUDENTS', 'TASKS'].forEach(t => strictTabSet.add(t));
    } else if (isPureCounselorOrBranchStaff && strictTabSet.size === 1) {
      // Pure Branch Counselor sees ONLY daily Counseling, Students, Branch Cash, Courses/LMS & Tasks — ZERO Franchise/HR/Infra/Hiring/Ops clutter!
      ['LEADS', 'STUDENTS', 'FACULTY_LMS', 'HISAB', 'TASKS'].forEach(t => strictTabSet.add(t));
      ['HISAB', 'RAZORPAY'].forEach(m => menuToolsSet.add(m));
    }

    if (!viewer.isPartner && !isPureFaculty && !viewer.isNewLeadsIvr && (viewer.hisabCustodian || viewer.isAccounts || viewer.isAudit || (viewer.allowedBranches && viewer.allowedBranches.length > 0))) {
      strictTabSet.add('HISAB');
      menuToolsSet.add('HISAB');
    }
  }

  // Apply Peaceful Admin Module Assignments (Grants & Revocations)
  const overrides = getAssignmentOverridesForViewerV840(em, viewer.role, viewer.rolesArray);
  if (!isFullAuthority) {
    for (const g of overrides.granted) {
      if (g === 'ADMIN') continue; // Never grant ADMIN to non-admins
      if (g === 'SALARY_ROI') continue; // Handled separately below with strict CMD check
      strictTabSet.add(g);
      menuToolsSet.add(g);
    }
    for (const rv of overrides.revoked) {
      if (rv !== 'HOME') {
        strictTabSet.delete(rv);
        menuToolsSet.delete(rv);
      }
    }
  }

  // Strict 4-Tier Salary & Worth/ROI Gate
  const userMap = STATE_V840.moduleAssignments.get(`USER|${em}`);
  const explicitCmdRoiGrant = Boolean(
    userMap &&
    userMap.get('SALARY_ROI') &&
    userMap.get('SALARY_ROI').granted === true &&
    ['mmittal2000@gmail.com', 'vault.admin@samyakinfotech.com'].includes(cleanLow(userMap.get('SALARY_ROI').assignedBy))
  );
  const canSeeSalaryWorthRoi = Boolean(viewer.canSeeSalaryFigures || explicitCmdRoiGrant);
  if (canSeeSalaryWorthRoi) {
    menuToolsSet.add('SALARY_ROI');
  }

  const orderedTabs = (canonicalTopTabs || []).map(t => t.id).filter(id => strictTabSet.has(id));
  viewer.allowedTabs = orderedTabs;
  viewer.allowedMenuModulesV840 = Array.from(menuToolsSet);
  viewer.peacefulModuleOverridesV840 = overrides;
  viewer.canSeeSalaryWorthRoi = canSeeSalaryWorthRoi;
  viewer.isPureFacultyV840 = isPureFaculty;
  viewer.isPureCounselorV840 = isPureCounselorOrBranchStaff;
  return viewer;
}

function viewerHasModuleAccessV840(viewer, modId) {
  if (!viewer) return false;
  if (viewer.isCmd || viewer.isSubAdmin) {
    if (modId === 'SALARY_ROI') return Boolean(viewer.canSeeSalaryWorthRoi || viewer.canSeeSalaryFigures);
    return true;
  }
  if (modId === 'SALARY_ROI') return Boolean(viewer.canSeeSalaryWorthRoi || viewer.canSeeSalaryFigures);
  const tabs = new Set(viewer.allowedTabs || []);
  const menu = new Set(viewer.allowedMenuModulesV840 || []);
  return tabs.has(modId) || menu.has(modId);
}

// ----------------------------------------------------------------------------
// 3. STUDENT PORTAL RECORD RESOLVER & INTERACTIVE EVALUATORS
// ----------------------------------------------------------------------------
function resolveStudentForPortalV840(enrolmentId, mobileLast4, allowStaffPreview, deps) {
  const eidLow = cleanLow(enrolmentId);
  if (!eidLow) return { ok: false, status: 400, error: 'Please enter your Samyak Enrolment ID (e.g. 2609-22195).' };

  let found = null;
  if (deps && deps.ACTIVE_TRUTH_BY_ID_V734 && deps.ACTIVE_TRUTH_BY_ID_V734.has(eidLow)) {
    const s = deps.ACTIVE_TRUTH_BY_ID_V734.get(eidLow);
    found = {
      enrolmentId: cleanStr(s.id),
      studentName: cleanStr(s.n),
      branch: cleanStr(s.b),
      course: cleanStr(s.c),
      totalFeeRs: Number(s.t || 0),
      paidFeeRs: Number(s.p || 0),
      balanceDueRs: Math.max(0, Number(s.d != null ? s.d : (Number(s.t || 0) - Number(s.p || 0)))),
      mobileLast4: cleanStr(s.m4 || cleanStr(s.m).slice(-4)),
      admissionDate: cleanStr(s.dt || '2026'),
      faculty: cleanStr(s.f && !/^(unassigned|not available)$/i.test(s.f) ? s.f : 'Center Academic Faculty'),
      batchSlot: cleanStr(s.slot || 'Regular Practical Batch'),
      counselor: cleanStr(s.cns || 'Samyak Career Desk')
    };
  }

  if (!found && seedAll46kRowsV760.has(eidLow)) {
    const hit46 = seedAll46kRowsV760.get(eidLow);
    const a = hit46.arr || [];
    const tot = Number(a[0] || 0);
    const pd = Number(a[1] || 0);
    const mob = cleanStr(a[2] || '').replace(/\D/g, '');
    found = {
      enrolmentId: cleanStr(hit46.rawId),
      studentName: cleanStr(a[4] || 'Samyak Student'),
      branch: cleanStr(a[5] || 'RJ - Jaipur - Corporate Office'),
      course: cleanStr(a[6] || 'Samyak Career Program'),
      totalFeeRs: tot,
      paidFeeRs: pd,
      balanceDueRs: Math.max(0, tot - pd),
      mobileLast4: mob.slice(-4),
      admissionDate: cleanStr(a[7] || '2026'),
      faculty: cleanStr(a[8] || 'Center Academic Faculty'),
      batchSlot: 'Completed / Regular Practical Batch',
      counselor: 'Samyak Career Desk'
    };
  }

  if (!found && deps && typeof deps.buildFallbackSeedStudentsV700 === 'function') {
    const all46k = deps.buildFallbackSeedStudentsV700(true) || [];
    const hit = all46k.find(x => cleanLow(x.enrolmentId || x.id) === eidLow);
    if (hit) {
      const rawMob = cleanStr(hit.mobile || hit.m || '').replace(/\D/g, '');
      found = {
        enrolmentId: cleanStr(hit.enrolmentId || hit.id),
        studentName: cleanStr(hit.studentName || hit.n),
        branch: cleanStr(hit.branch || hit.b),
        course: cleanStr(hit.course || hit.c),
        totalFeeRs: Number(hit.totalFeeRs != null ? hit.totalFeeRs : (hit.t || 0)),
        paidFeeRs: Number(hit.paidFeeRs != null ? hit.paidFeeRs : (hit.p || 0)),
        balanceDueRs: Math.max(0, Number(hit.balanceDueRs != null ? hit.balanceDueRs : (hit.d || 0))),
        mobileLast4: cleanStr(hit.m4 || rawMob.slice(-4)),
        admissionDate: cleanStr(hit.admissionDate || hit.dt || '2026'),
        faculty: cleanStr(hit.faculty || hit.f || 'Center Academic Faculty'),
        batchSlot: cleanStr(hit.batchSlot || hit.slot || 'Regular Practical Batch'),
        counselor: cleanStr(hit.counselor || hit.cns || 'Samyak Career Desk')
      };
    }
  }

  if (!found) {
    return { ok: false, status: 404, error: 'Enrolment ID not found. Please check your receipt or call Samyak Student Helpline 9.105.106.105.' };
  }

  if (!allowStaffPreview) {
    const m4In = cleanStr(mobileLast4).replace(/\D/g, '');
    if (!m4In || m4In.length !== 4) {
      return { ok: false, status: 401, error: 'Please enter the last 4 digits of your registered mobile number.' };
    }
    if (found.mobileLast4 && found.mobileLast4.length === 4 && m4In !== found.mobileLast4) {
      return { ok: false, status: 401, error: 'Mobile last-4 digits do not match this Enrolment ID.' };
    }
  }

  // Gather receipts & certificates for this student
  const receipts = [];
  const certs = [];
  if (deps && deps.samyakV735 && deps.samyakV735.LIVE_STATE_V735) {
    const ls = deps.samyakV735.LIVE_STATE_V735;
    if (ls.submittedFormsById) {
      for (const fm of ls.submittedFormsById.values()) {
        if (cleanLow(fm.enrolmentId) === eidLow && ['NEW', 'DUE'].includes(cleanStr(fm.subTagGroup))) {
          receipts.push({
            formId: fm.formId,
            dateIst: fm.dateIso || cleanStr(fm.submittedAtIst).slice(0, 10),
            typeLabel: fm.formTypeLabel || 'Fee Receipt',
            amountRs: Number(fm.grossAmountRs || fm.amountRs || 0),
            mode: fm.mode || 'Digital / Cash',
            receiptNo: fm.receiptNo || fm.formId
          });
        }
      }
    }
    if (ls.certificatesByUid) {
      for (const ct of ls.certificatesByUid.values()) {
        if (cleanLow(ct.enrolmentId) === eidLow) {
          certs.push({
            certUid: ct.certUid,
            course: ct.course || found.course,
            branch: ct.branch || found.branch,
            status: ct.status || 'ISSUED',
            issuedDate: ct.submittedDate || todayIstYmdV840(),
            officialTitle: 'Samyak Internationally Valid Certificate (Online Web-Verifiable at samyakinfotech.com with embedded QR)',
            verifyUrl: `https://samyakinfotech.com/verify?cert=${encodeURIComponent(ct.certUid)}&id=${encodeURIComponent(found.enrolmentId)}`
          });
        }
      }
    }
  }

  if (certs.length === 0 && found.balanceDueRs <= 0 && found.paidFeeRs > 0) {
    const synthUid = 'SMYK-VRF-' + found.enrolmentId.replace(/[^A-Z0-9]/gi, '');
    certs.push({
      certUid: synthUid,
      course: found.course,
      branch: found.branch,
      status: 'ELIGIBLE_ZERO_DUE_VERIFIED',
      issuedDate: todayIstYmdV840(),
      officialTitle: 'Samyak Internationally Valid Certificate (Online Web-Verifiable at samyakinfotech.com with embedded QR)',
      verifyUrl: `https://samyakinfotech.com/verify?cert=${encodeURIComponent(synthUid)}&id=${encodeURIComponent(found.enrolmentId)}`
    });
  }

  // Build course-matched 8-module learning roadmap + mock test bank
  const crsLow = cleanLow(found.course);
  let recommendedTrackId = 'HR_CONFIDENCE_FRESHER';
  if (/python|data|adda|sql|power\s*bi|excel|mis|ai/i.test(crsLow)) recommendedTrackId = 'DATA_PYTHON';
  else if (/tally|account|gst|finance|commerce/i.test(crsLow)) recommendedTrackId = 'TALLY_ACCOUNTS';
  else if (/web|full\s*stack|mern|java|c\+\+|react|software|program/i.test(crsLow)) recommendedTrackId = 'FULLSTACK_DEV';

  const matchedQuizzes = seedQuizV780.filter(q => {
    const qc = cleanLow(q.Course);
    if (recommendedTrackId === 'DATA_PYTHON') return /excel|python|sql|data/i.test(qc);
    if (recommendedTrackId === 'TALLY_ACCOUNTS') return /tally|account|gst|excel/i.test(qc);
    if (recommendedTrackId === 'FULLSTACK_DEV') return /web|java|python|c\+\+|html|react/i.test(qc);
    return true;
  });
  const finalQuizzes = (matchedQuizzes.length >= 6 ? matchedQuizzes : [...matchedQuizzes, ...seedQuizV780]).slice(0, 12).map((q, idx) => ({
    qId: cleanStr(q.Q_ID || `MQ-${idx + 1}`),
    course: cleanStr(q.Course || found.course),
    moduleTitle: cleanStr(q.Module_Title || 'Practical Skill Check'),
    question: cleanStr(q.Question),
    options: {
      A: cleanStr(q.Opt_A),
      B: cleanStr(q.Opt_B),
      C: cleanStr(q.Opt_C),
      D: cleanStr(q.Opt_D)
    }
  }));

  return {
    ok: true,
    student: found,
    feeLedger: {
      totalCourseFeeRs: found.totalFeeRs,
      totalPaidFeeRs: found.paidFeeRs,
      pendingBalanceRs: found.balanceDueRs,
      feeClearedPct: found.totalFeeRs > 0 ? Math.min(100, Math.round((found.paidFeeRs / found.totalFeeRs) * 100)) : 100,
      certificateFeeGatePassed: found.balanceDueRs <= 0,
      receipts
    },
    certificates: certs,
    recommendedRolePlayTrackId: recommendedTrackId,
    mockTestQuestions: finalQuizzes,
    savedProgress: Array.from(STATE_V840.studentPortalProgress.values()).filter(p => cleanLow(p.enrolmentId) === eidLow)
  };
}

function evaluateWritingPracticeV840(promptId, textRaw) {
  const txt = cleanStr(textRaw);
  const words = txt ? txt.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const sentences = txt.split(/[.!?]+/).map(s => s.trim()).filter(Boolean);
  const prompts = ((seedV840.studentPortalAndCareerLab && seedV840.studentPortalAndCareerLab.careerLab && seedV840.studentPortalAndCareerLab.careerLab.writingPrompts) || []);
  const pr = prompts.find(p => p.id === promptId) || prompts[0] || { minWords: 40, mustIncludeKeywords: ['practical', 'skills'], sampleModel: '' };

  if (wordCount < 10) {
    return {
      ok: false,
      error: 'Please write at least 2–3 complete sentences (10+ words) so the Writing Coach can evaluate your draft.'
    };
  }

  const low = txt.toLowerCase();
  const fillersFound = ['umm', 'uhh', 'actually basically', 'you know', 'etc etc', 'gonna', 'wanna'].filter(f => low.includes(f));
  const hasGreetingOrOpening = /\b(good morning|hello|dear|subject:|hi\b|today i|my name is)\b/i.test(txt);
  const hasClosingOrAction = /\b(regards|sincerely|thank you|excited to|for example|therefore|result)\b/i.test(txt);
  const matchedKeywords = (pr.mustIncludeKeywords || []).filter(k => low.includes(k.toLowerCase()));

  let score = 48;
  if (wordCount >= (pr.minWords || 40)) score += 18;
  else if (wordCount >= 25) score += 10;
  if (sentences.length >= 3) score += 12;
  if (hasGreetingOrOpening) score += 8;
  if (hasClosingOrAction) score += 8;
  score += Math.min(12, matchedKeywords.length * 4);
  score -= fillersFound.length * 6;
  score = Math.max(25, Math.min(98, score));

  const strengths = [];
  const improvements = [];
  if (wordCount >= (pr.minWords || 40)) strengths.push(`Good depth (${wordCount} words across ${sentences.length} clear sentence(s)).`);
  else improvements.push(`Expand slightly to ${pr.minWords || 45}+ words by adding 1 concrete tool or project example.`);

  if (hasGreetingOrOpening) strengths.push('Strong professional opening sets a confident tone.');
  else improvements.push('Start with a crisp greeting or topic sentence in line 1.');

  if (fillersFound.length === 0) strengths.push('Zero casual slang or filler words (`gonna`, `wanna`, `umm`) — clean corporate tone!');
  else improvements.push(`Replace casual filler words (${fillersFound.join(', ')}) with crisp formal phrasing.`);

  if (!hasClosingOrAction) improvements.push('Close with a measurable outcome, real-world use case, or polite sign-off (`Warm regards`).');

  return {
    ok: true,
    promptId: pr.id,
    wordCount,
    sentenceCount: sentences.length,
    clarityScorePct: score,
    gradeBadge: score >= 85 ? '🌟 Job-Ready Articulation' : (score >= 70 ? '✅ Solid Draft — Polish 1 Detail' : '✍️ Good Start — Add Specifics'),
    strengths,
    improvements,
    modelSample: pr.sampleModel
  };
}

function evaluateInterviewerRolePlayV840(trackId, roundNum, answerRaw) {
  const tracks = ((seedV840.studentPortalAndCareerLab && seedV840.studentPortalAndCareerLab.careerLab && seedV840.studentPortalAndCareerLab.careerLab.rolePlayTracks) || []);
  const track = tracks.find(t => t.trackId === trackId) || tracks[0];
  if (!track) return { ok: false, error: 'Role-play track not found' };
  const questions = track.questions || [];
  const rIdx = Math.max(0, Math.min(questions.length - 1, Number(roundNum || 1) - 1));
  const curQ = questions[rIdx];
  const ans = cleanStr(answerRaw);
  const words = ans ? ans.split(/\s+/).filter(Boolean) : [];
  if (words.length < 6) {
    return { ok: false, error: 'Speak or type a full answer (at least 6 words) just as you would to a real interviewer!' };
  }

  const low = ans.toLowerCase();
  const signals = curQ.expectedSignals || [];
  let matchedSignals = 0;
  for (const sig of signals) {
    const tokens = sig.toLowerCase().split(/[^a-z0-9+]+/).filter(t => t.length >= 3);
    if (tokens.some(tk => low.includes(tk))) matchedSignals++;
  }

  const hasStarOrExample = /\b(project|built|practiced|example|lab|samyak|reconciled|tested|verified|solved|team|result)\b/i.test(ans);
  const hesitantWords = ['maybe', 'not sure', 'umm', 'idk', 'nothing'].filter(w => low.includes(w));

  const confidenceScore = Math.min(98, Math.max(45, 64 + (words.length >= 25 ? 16 : 6) + (hasStarOrExample ? 12 : 0) - hesitantWords.length * 8));
  const technicalScore = Math.min(98, Math.max(40, 52 + Math.round((matchedSignals / Math.max(1, signals.length)) * 42)));
  const clarityScore = Math.min(98, Math.max(48, 66 + (ans.split(/[.!?]+/).filter(Boolean).length >= 2 ? 18 : 6) - hesitantWords.length * 5));
  const overallScore = Math.round((confidenceScore * 0.35) + (technicalScore * 0.40) + (clarityScore * 0.25));

  const coachPraise = [];
  const coachTips = [];
  if (hasStarOrExample) coachPraise.push('You grounded your answer in real hands-on lab/project work — interviewers love practical proof.');
  else coachTips.push('Mention a concrete practical lab or real scenario you practiced at Samyak to prove hands-on readiness.');

  if (matchedSignals >= Math.ceil(signals.length / 2)) coachPraise.push(`Strong domain vocabulary (${matchedSignals}/${signals.length} key technical signals covered).`);
  else coachTips.push(`Weave in key domain terms expected for this question: ${signals.slice(0, 3).join(', ')}.`);

  if (hesitantWords.length > 0) coachTips.push(`Drop tentative words (${hesitantWords.join(', ')}) — state what you know with calm certainty.`);
  else coachPraise.push('Confident, steady phrasing with zero hesitant filler words.');

  const nextQ = (rIdx + 1 < questions.length) ? questions[rIdx + 1] : null;

  return {
    ok: true,
    trackId: track.trackId,
    trackLabel: track.label,
    evaluatedRound: curQ.round,
    questionAsked: curQ.question,
    scores: {
      overallScore,
      confidenceScore,
      technicalScore,
      clarityScore
    },
    verdictBadge: overallScore >= 82 ? '🏆 Strong Hire Signal' : (overallScore >= 68 ? '👍 Good Answer — Refine 1 Point' : '🎯 Practice With Model Answer Below'),
    coachPraise,
    coachTips,
    modelAnswer: curQ.modelAnswer,
    isInterviewComplete: !nextQ,
    nextQuestion: nextQ
  };
}

// ----------------------------------------------------------------------------
// 4. STANDALONE STUDENT PORTAL HTML SHELL (`GET /student` & `/?student=1`)
// ----------------------------------------------------------------------------
function renderStandaloneStudentPortalHtmlV840() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Samyak Student Portal — Fees, Certificates, Mock Tests, YouTube Lab &amp; Job Interview Coach</title>
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png?v=840" />
<style>
  :root { --bg:#f4f7fb; --card:#ffffff; --ink:#0f172a; --muted:#475569; --line:#dbe3ef; --brand:#0066cc; --emerald:#059669; --violet:#6d28d9; --amber:#d97706; }
  * { box-sizing:border-box; }
  body { margin:0; font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Roboto,sans-serif; background:var(--bg); color:var(--ink); }
  .stu-hdr { position:sticky; top:0; z-index:100; background:rgba(255,255,255,0.94); backdrop-filter:blur(14px); border-bottom:1px solid var(--line); padding:10px 18px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; }
  .stu-brand { display:flex; align-items:center; gap:10px; font-weight:900; font-size:17px; }
  .stu-brand img { width:30px; height:30px; border-radius:8px; }
  .stu-wrap { max-width:1220px; margin:18px auto 48px; padding:0 16px; }
  .stu-card { background:var(--card); border:1px solid var(--line); border-radius:16px; padding:18px; box-shadow:0 6px 22px rgba(15,23,42,0.04); margin-bottom:16px; }
  .stu-tabs { display:flex; gap:8px; overflow-x:auto; padding-bottom:6px; margin-bottom:16px; }
  .stu-tab { border:1px solid var(--line); background:#fff; color:var(--ink); padding:9px 14px; border-radius:999px; font-weight:800; font-size:13px; cursor:pointer; white-space:nowrap; transition:all .15s; }
  .stu-tab.active { background:linear-gradient(135deg,#0066cc,#2563eb); color:#fff; border-color:#1d4ed8; box-shadow:0 4px 12px rgba(37,99,235,0.22); }
  .stu-kpis { display:grid; grid-template-columns:repeat(auto-fit,minmax(210px,1fr)); gap:12px; margin-bottom:16px; }
  .stu-kpi { background:#fff; border:1px solid var(--line); border-top:4px solid var(--brand); border-radius:14px; padding:14px; }
  .stu-btn { border:none; border-radius:10px; padding:9px 15px; font-weight:800; font-size:13px; cursor:pointer; background:#0066cc; color:#fff; }
  .stu-btn.emerald { background:#059669; }
  .stu-btn.violet { background:#6d28d9; }
  .stu-btn.soft { background:#eef2f7; color:#0f172a; border:1px solid #cbd5e1; }
  .stu-in { width:100%; padding:10px 12px; border:1px solid #cbd5e1; border-radius:10px; font-size:13.5px; font-family:inherit; }
  .stu-grid2 { display:grid; grid-template-columns:repeat(auto-fit,minmax(320px,1fr)); gap:14px; }
  .stu-pill { display:inline-block; padding:3px 9px; border-radius:999px; font-size:11px; font-weight:800; background:#dcfce7; color:#166534; }
  .stu-pill.warn { background:#fef3c7; color:#92400e; }
  .stu-pill.info { background:#dbeafe; color:#1e40af; }
  table.stu-tbl { width:100%; border-collapse:collapse; font-size:13px; }
  table.stu-tbl th, table.stu-tbl td { text-align:left; padding:9px 10px; border-bottom:1px solid #e2e8f0; }
  table.stu-tbl th { font-size:11.5px; text-transform:uppercase; color:#475569; background:#f8fafc; }
</style>
</head>
<body>
<header class="stu-hdr">
  <div class="stu-brand">
    <img src="/favicon-32x32.png?v=840" alt="Samyak" />
    <div>
      <div>Samyak Student Career &amp; Learning Portal</div>
      <div style="font-size:11.5px;font-weight:700;color:#475569;">150+ Branches · Student Helpline: 9.105.106.105 · Verifiable Certificates &amp; Job Prep</div>
    </div>
  </div>
  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;"><a href="/jobs" class="stu-btn emerald" style="text-decoration:none;display:inline-flex;align-items:center;gap:6px;">💼 Live Jobs &amp; Placements ↗</a><div id="stuHdrRight" style="display:flex;align-items:center;gap:8px;"></div></div>
</header>
<main class="stu-wrap" id="stuPortalAppRoot">
  <div class="stu-card" style="max-width:520px;margin:34px auto;">
    <span class="stu-pill info">🎓 SAMYAK STUDENT SELF-SERVICE</span>
    <h2 style="margin:10px 0 6px;font-size:22px;">Sign In to Your Learning &amp; Career Hub</h2>
    <p style="margin:0 0 16px;font-size:13.5px;color:#475569;">Check your fee ledger, view your Samyak Internationally Valid Certificate, practice Mock Tests, Read &amp; Write Labs, Prescribed YouTube classes, Dressing/Confidence tips &amp; Live Interviewer Role-Play.</p>
    <div style="display:flex;flex-direction:column;gap:11px;">
      <label style="font-size:12px;font-weight:800;">Enrolment ID *
        <input id="stuLoginEid" class="stu-in" style="margin-top:4px;" placeholder="e.g. 2609-22195 or 2011-21022" />
      </label>
      <label style="font-size:12px;font-weight:800;">Last 4 Digits of Registered Mobile *
        <input id="stuLoginM4" class="stu-in" maxlength="4" style="margin-top:4px;" placeholder="e.g. 3570" onkeydown="if(event.key==='Enter')window.smykStudentLoginV840()" />
      </label>
      <div id="stuLoginErr" style="color:#dc2626;font-size:12.5px;font-weight:700;display:none;"></div>
      <button type="button" class="stu-btn" style="padding:11px;font-size:14px;" onclick="window.smykStudentLoginV840()">🚀 Open My Student Portal →</button>
      <a href="/jobs" class="stu-btn emerald" style="padding:10px;font-size:13.5px;text-align:center;text-decoration:none;">💼 Explore 219+ Verified Jobs &amp; 3rd-Saturday Drives (No Login Needed) →</a>
    </div>
  </div>
</main>
<script src="/portal-cdn/v260/samyak-v840-ecosystem-lms-student.js?v=8600"></script>
<script>
  if (window.bootStandaloneStudentPortalV840) window.bootStandaloneStudentPortalV840();
</script>
<script src="/portal-cdn/v260/samyak-v12175-student-kanha.js?v=12175" defer></script>
</body>
</html>`;
}

// ----------------------------------------------------------------------------
// 5. MOUNT ALL v8.4.0 ROUTES
// ----------------------------------------------------------------------------
function mountV840Routes(app, deps) {
  if (!app || app._smykV840Mounted) return;
  app._smykV840Mounted = true;

  const getPool = (deps && deps.getPool) || (() => null);
  const samyakV700 = (deps && deps.samyakV700) || null;
  const v760Engine = (deps && deps.v760Engine) || null;
  const samyakV735 = (deps && deps.samyakV735) || null;

  function resolveViewer(req) {
    const email = cleanLow((req.query && req.query.email) || (req.body && req.body.email) || req.headers['x-samyak-user'] || 'mmittal2000@gmail.com');
    const realEmail = cleanLow((req.query && req.query.realEmail) || (req.body && req.body.realEmail) || req.headers['x-samyak-real-user'] || email);
    const viewAsRole = cleanStr((req.query && req.query.viewAsRole) || (req.body && req.body.viewAsRole) || '');
    return samyakV700.classifyViewerAccessV700(email, viewAsRole, realEmail);
  }

  function filterByViewerBranches(rows, branchField, viewer) {
    if (!Array.isArray(rows)) return [];
    if (!viewer || viewer.canViewAllBranches || viewer.isCmd || viewer.isSubAdmin) return rows;
    const allowed = viewer.allowedBranches || [];
    if (!allowed.length) return rows;
    return rows.filter(r => {
      const br = cleanStr(r && r[branchField]);
      if (!br) return false;
      if (samyakV700 && typeof samyakV700.branchMatchesAllowedV733 === 'function') {
        return samyakV700.branchMatchesAllowedV733(br, allowed);
      }
      return allowed.some(a => cleanLow(a) === cleanLow(br));
    });
  }

  // Standalone Student Self-Service Portal Gateway (`GET /student`)
  app.get('/student', (_req, res) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).send(renderStandaloneStudentPortalHtmlV840());
  });

  // 5A. Peaceful Module Access Matrix & Assignment API (Admin Only!)
  app.get('/api/v84/module-access', (req, res) => {
    const viewer = resolveViewer(req);
    if (!viewer.isRealAuthCmd && !viewer.isRealAuthSubAdmin && !viewer.isCmd && !viewer.isSubAdmin) {
      return res.status(403).json({ ok: false, error: 'Restricted: Only CMD and authorized Sub-Admins can manage Module Access Assignments.' });
    }
    const assignmentsList = [];
    for (const [scopeKey, modMap] of STATE_V840.moduleAssignments.entries()) {
      const [targetType, targetValue] = scopeKey.split('|');
      for (const [moduleId, info] of modMap.entries()) {
        if (!viewer.isRealAuthCmd && moduleId === 'SALARY_ROI') continue;
        assignmentsList.push({
          targetType,
          targetValue,
          moduleId,
          granted: info.granted,
          assignedBy: info.assignedBy,
          note: info.note,
          updatedAtIst: info.updatedAtIst
        });
      }
    }

    const catalog = ASSIGNABLE_MODULES_CATALOG_V840.filter(m => viewer.isRealAuthCmd || !m.cmdOnly);
    const defaultRoleSummary = [
      { role: 'Counselor (Branch Default)', visibleModules: ['HOME', 'LEADS', 'STUDENTS', 'HISAB (Branch Cash)', 'FACULTY_LMS', 'TASKS', 'EOD'], hiddenByDefault: ['FRANCHISE', 'HR', 'ACCOUNTS', 'HIRING', 'OPERATIONS', 'INFRA', 'DM', 'VOICE_AI', 'SALARY_ROI'] },
      { role: 'Faculty / Trainer (Classroom Default)', visibleModules: ['HOME', 'FACULTY_LMS', 'STUDENTS (Own Branch)', 'TASKS', 'EOD'], hiddenByDefault: ['LEADS', 'HISAB', 'FRANCHISE', 'HR', 'ACCOUNTS', 'HIRING', 'OPERATIONS', 'INFRA', 'DM', 'RAZORPAY', 'VOICE_AI', 'SALARY_ROI'] },
      { role: 'Partner / Franchise Owner', visibleModules: ['HOME', 'FRANCHISE (My Partner Hub)', 'LEADS', 'STUDENTS', 'FACULTY_LMS', 'HIRING (Request Trainer)', 'DM (My Branch Kit)', 'TASKS'], hiddenByDefault: ['HR', 'ACCOUNTS', 'HISAB', 'OPERATIONS (HO Godown)', 'INFRA', 'RAZORPAY', 'VOICE_AI', 'SALARY_ROI'] },
      { role: 'Audit Team', visibleModules: ['HOME', 'STUDENTS', 'ACCOUNTS (Audit Desk)', 'FACULTY_LMS', 'HISAB', 'TASKS'], hiddenByDefault: ['FRANCHISE', 'HR', 'HIRING', 'INFRA', 'SALARY_ROI'] },
      { role: 'Due Recovery Team', visibleModules: ['HOME', 'STUDENTS', 'ACCOUNTS (Due Queue)', 'LEADS', 'TASKS'], hiddenByDefault: ['FRANCHISE', 'HR', 'HIRING', 'OPERATIONS', 'INFRA', 'DM', 'SALARY_ROI'] }
    ];

    return res.json({
      ok: true,
      version: 'v8.4.0-PEACEFUL-RBAC',
      isRealCmd: Boolean(viewer.isRealAuthCmd),
      assignableModules: catalog,
      activeAssignmentsCount: assignmentsList.length,
      assignments: assignmentsList,
      defaultRoleMatrix: defaultRoleSummary
    });
  });

  app.post('/api/v84/module-access/assign', async (req, res) => {
    const body = req.body || {};
    const viewer = resolveViewer(req);
    if (!viewer.isRealAuthCmd && !viewer.isRealAuthSubAdmin) {
      return res.status(403).json({ ok: false, error: 'Restricted: Only CMD and Sub-Admins can assign or revoke modules.' });
    }
    const targetType = cleanStr(body.targetType || 'USER').toUpperCase() === 'ROLE' ? 'ROLE' : 'USER';
    const targetValue = cleanLow(body.targetValue || body.targetEmail || '');
    const moduleId = cleanStr(body.moduleId || '').toUpperCase();
    const granted = body.granted !== false;
    const note = cleanStr(body.note || '').slice(0, 240);

    if (!targetValue || !moduleId) {
      return res.status(400).json({ ok: false, error: 'targetValue (staff email or role) and moduleId are required.' });
    }
    if (!viewer.isRealAuthCmd && (moduleId === 'SALARY_ROI' || moduleId === 'ADMIN' || targetValue === 'mmittal2000@gmail.com')) {
      return res.status(403).json({ ok: false, error: 'Hierarchy Guard: Only CMD can grant Salary-vs-Revenue ROI or Admin privileges.' });
    }

    const dryRun = isSanityDryRunV840(req, body);
    const scopeKey = `${targetType}|${targetValue}`;
    const assignmentKey = `${scopeKey}|${moduleId}`;
    const record = {
      targetType,
      targetValue,
      moduleId,
      granted,
      assignedBy: viewer.realEmail || viewer.email,
      note,
      updatedAtIst: nowIstStampV840()
    };

    if (!dryRun) {
      if (!STATE_V840.moduleAssignments.has(scopeKey)) STATE_V840.moduleAssignments.set(scopeKey, new Map());
      if (body.clearOverride === true) {
        STATE_V840.moduleAssignments.get(scopeKey).delete(moduleId);
      } else {
        STATE_V840.moduleAssignments.get(scopeKey).set(moduleId, record);
      }
      const pool = getPool();
      if (pool) {
        if (body.clearOverride === true) {
          await pool.query('DELETE FROM samyak_module_assignments_v840 WHERE assignment_key = $1', [assignmentKey]).catch(() => {});
        } else {
          await pool.query(
            `INSERT INTO samyak_module_assignments_v840 (assignment_key, target_type, target_value, module_id, granted, assigned_by, note, updated_at)
             VALUES ($1,$2,$3,$4,$5,$6,$7,NOW())
             ON CONFLICT (assignment_key) DO UPDATE SET granted = EXCLUDED.granted, assigned_by = EXCLUDED.assigned_by, note = EXCLUDED.note, updated_at = NOW()`,
            [assignmentKey, targetType, targetValue, moduleId, granted, record.assignedBy, note]
          ).catch(() => {});
        }
      }
    }

    // Preview target viewer's updated effective tabs immediately
    const previewEffective = targetType === 'USER'
      ? samyakV700.classifyViewerAccessV700(targetValue, '', targetValue)
      : null;

    return res.json({
      ok: true,
      dryRunIsolated: dryRun,
      assignment: record,
      targetEffectiveTabs: previewEffective ? previewEffective.allowedTabs : null,
      targetAllowedMenuModules: previewEffective ? previewEffective.allowedMenuModulesV840 : null
    });
  });

  // 5B. Rich Real-Data Non-Student Workspaces (`OPERATIONS` & `INFRA`)
  app.get('/api/v84/operations-workspace', (req, res) => {
    const viewer = resolveViewer(req);
    const hasOps = viewerHasModuleAccessV840(viewer, 'OPERATIONS');
    const hasInfra = viewerHasModuleAccessV840(viewer, 'INFRA');
    if (!hasOps && !hasInfra) {
      return res.status(403).json({ ok: false, error: 'Module Restricted: Operations & Infra Hub is visible only to authorized roles or peacefully assigned staff.' });
    }
    const oi = seedV840.operationsAndInfra || {};
    const brFilter = cleanStr(req.query.branch || 'ALL');
    const applyBr = (arr, field) => {
      let scoped = filterByViewerBranches(arr, field, viewer);
      if (brFilter && brFilter !== 'ALL') {
        scoped = scoped.filter(x => cleanLow(x[field]).includes(cleanLow(brFilter)));
      }
      return scoped;
    };

    return res.json({
      ok: true,
      version: 'v8.4.0-REAL-OPERATIONS-INFRA',
      canSeeGodownVendorCosts: Boolean(viewer.isEffectiveCmd || viewer.isSubAdmin || viewer.isAccounts),
      kpis: oi.kpis || {},
      godownSkus: (oi.godownSkus || []).map(s => (viewer.isEffectiveCmd || viewer.isSubAdmin || viewer.isAccounts) ? s : Object.assign({}, s, { vendorCostRs: null })),
      branchBookStock: applyBr(oi.branchBookStock || [], 'branch'),
      indentsDispatches: applyBr(oi.indentsDispatches || [], 'branch'),
      godownGrns: (viewer.isPartner ? [] : (oi.godownGrns || [])),
      branchAssets: applyBr(oi.branchAssets || [], 'branch'),
      assetMovements: (viewer.isPartner ? [] : (oi.assetMovements || [])),
      visitingTrainerContracts: (viewer.isPartner ? [] : (oi.visitingTrainerContracts || [])),
      placementDrives: oi.placementDrives || [],
      placementCandidates2026: oi.placementCandidates2026 || [],
      resumeDomainBreakdown: oi.resumeDomainBreakdown || [],
      resumeCityBreakdown: oi.resumeCityBreakdown || [],
      nbfcLoanCases: applyBr(oi.nbfcLoanCases || [], 'branch'),
      govtSchemeCenters: applyBr(oi.govtSchemeCenters || [], 'branch'),
      tallyExamCenters: oi.tallyExamCenters || [],
      branchQualityAudits: applyBr(STATE_V840.branchQualityAudits, 'branch'),
      studentReferralsAndUpgrades: applyBr(STATE_V840.studentReferralsAndUpgrades, 'branch'),
      staffLeaveBackupRequests: applyBr(STATE_V840.staffLeaveBackupRequests, 'branch'),
      liveOpsEntries: applyBr(STATE_V840.liveOpsEntries, 'branch')
    });
  });

  app.post('/api/v84/operations-workspace/act', async (req, res) => {
    const body = req.body || {};
    const viewer = resolveViewer(req);
    if (!viewerHasModuleAccessV840(viewer, 'OPERATIONS') && !viewerHasModuleAccessV840(viewer, 'INFRA')) {
      return res.status(403).json({ ok: false, error: 'Unauthorized for Operations / Infra mutations.' });
    }
    const domainId = cleanStr(body.domainId || 'BOOKS_STOCK').toUpperCase();
    const branch = cleanStr(body.branch || (viewer.allowedBranches && viewer.allowedBranches[0]) || 'RJ - Jaipur - Corporate Office');
    const title = cleanStr(body.title || body.itemsSummary || body.details || '').slice(0, 300);
    const amountRs = Number(body.amountRs || 0);
    const batchFeeRs = Number(body.linkedBatchFeeRs || 0);
    if (!title) return res.status(400).json({ ok: false, error: 'Action summary / item details required.' });

    let feeShareGuardAlert = null;
    if (domainId === 'TRAINER_PAYOUTS' && batchFeeRs > 0) {
      const pct = Number(((amountRs / batchFeeRs) * 100).toFixed(1));
      if (pct > 33.3) {
        feeShareGuardAlert = `EXCESS_33_3_PCT_GUARD (${pct}% > 33.3% cap — Routed for CMD Approval)`;
      }
    }

    const dryRun = isSanityDryRunV840(req, body);
    const entry = {
      entryId: 'OPS84-' + Date.now().toString().slice(-6),
      domainId,
      branch,
      refCode: cleanStr(body.refCode || body.skuCode || body.enrolmentId || ''),
      title,
      amountRs,
      feeShareGuardAlert,
      status: feeShareGuardAlert ? 'HELD_FOR_CMD_33PCT_APPROVAL' : 'LOGGED_ACTIVE',
      createdBy: viewer.displayName || viewer.email,
      createdAtIst: nowIstStampV840()
    };

    if (!dryRun) {
      STATE_V840.liveOpsEntries.unshift(entry);
      if (domainId === 'BRANCH_VISIT') {
        STATE_V840.branchQualityAudits.unshift({
          auditId: entry.entryId,
          branch,
          dateIst: todayIstYmdV840(),
          auditor: entry.createdBy,
          labPcScore: Math.min(100, Math.max(40, amountRs || 92)),
          cleanlinessScore: Math.min(100, Math.max(40, amountRs || 92)),
          acUpsScore: 90,
          signageGbpQrScore: 94,
          overallScore: Math.min(100, Math.max(40, amountRs || 92)),
          status: (amountRs || 92) >= 85 ? 'EXCELLENT' : 'ACTION_NEEDED',
          notes: title
        });
      }
      const pool = getPool();
      if (pool) {
        await pool.query(
          `INSERT INTO samyak_ops_domain_entries_v840 (entry_id, domain_id, branch, ref_code, title, amount_rs, payload_json, created_by)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
          [entry.entryId, domainId, branch, entry.refCode, title, amountRs, JSON.stringify(entry), entry.createdBy]
        ).catch(() => {});
      }
    }
    return res.json({ ok: true, dryRunIsolated: dryRun, entry });
  });

  // 5C. Franchise Expansion Hot Leads CRM (v12.1.26: Merged & deduplicated into Canonical Franchise Leads CRM v854; duplicate widget removed)
  app.get('/api/v84/franchise-expansion-leads', (req, res) => {
    const viewer = resolveViewer(req);
    if (viewer.isPartner || (!viewer.isCmd && !viewer.isSubAdmin && !viewer.isFranchiseTeam)) {
      return res.status(403).json({ ok: false, error: 'Confidential B2B Pipeline: Franchise Expansion Hot Leads are restricted to CMD, Sub-Admins & HQ Franchise Team.' });
    }
    const rawIntel = seedV840.franchiseExpansionIntel || {};
    const STRICT_5 = new Set(['dev', 'komal', 'karan', 'gautam', 'shilpa']);
    const cleanedHot = (rawIntel.hotLeads || []).map(l => {
      const oLow = String(l.owner || '').trim().toLowerCase().split(/\s+/)[0];
      return Object.assign({}, l, { owner: STRICT_5.has(oLow) ? l.owner : 'Unassigned' });
    });
    return res.json({
      ok: true,
      version: 'v12.1.26-MERGED-INTO-CANONICAL-FRANCHISE-CRM',
      deprecatedWidget: true,
      mergedIntoCanonicalCrm: true,
      franchiseHelpline: '74138.50777 & 74138.10777',
      intel: Object.assign({}, rawIntel, { hotLeads: cleanedHot })
    });
  });

  // 5D. Complete LMS Intelligence: Free-Faculty Slot Matrix (7 AM–8:30 PM), Student Studying Attendance & Live Office Activity Pulse
  app.get('/api/v84/lms-intelligence', (req, res) => {
    const viewer = resolveViewer(req);
    const lms = seedV840.lmsAndFacultyIntelligence || {};
    const brFilter = cleanStr(req.query.branch || 'ALL');
    const domainFilter = cleanStr(req.query.domain || 'ALL');
    const slotFilter = cleanStr(req.query.slotId || 'ALL');
    const freeOnly = String(req.query.freeOnly || '') === '1';
    const q = cleanLow(req.query.q || '');

    let matrix = (lms.facultySlotMatrix || []).map(f => {
      // Overlay any live 1-click slot assignments made during runtime
      const liveHits = STATE_V840.liveBatchSlotAssignments.filter(a => cleanLow(a.facultyCode) === cleanLow(f.facultyCode) || cleanLow(a.facultyName) === cleanLow(f.fullName));
      if (!liveHits.length) return f;
      const clonedSlots = (f.slots9 || []).map(sl => {
        const hit = liveHits.find(h => h.slotId === sl.slotId);
        if (!hit) return sl;
        return Object.assign({}, sl, {
          state: 'TEACHING',
          branch: hit.branch || sl.branch,
          detail: `${hit.courseTitle} (${hit.studentName || 'New Batch'})`
        });
      });
      const freeLabels = clonedSlots.filter(s => s.state === 'FREE').map(s => s.label);
      const busyCnt = clonedSlots.filter(s => s.state === 'TEACHING').length;
      const onShift = clonedSlots.filter(s => s.state !== 'OFF_SHIFT').length;
      return Object.assign({}, f, {
        slots9: clonedSlots,
        freeSlotsCount: freeLabels.length,
        freeSlotsLabels: freeLabels,
        busySlotsCount: busyCnt,
        utilizationPct: Math.round((busyCnt / Math.max(1, onShift)) * 100),
        assignedStudentsCount: f.assignedStudentsCount + liveHits.length
      });
    });

    if (!viewer.canViewAllBranches && !viewer.isCmd && !viewer.isSubAdmin && (viewer.allowedBranches || []).length > 0) {
      matrix = matrix.filter(f => {
        const facBrs = [f.homeBranch, ...(f.assignedBranches || [])].filter(Boolean);
        return facBrs.some(b => samyakV700.branchMatchesAllowedV733(b, viewer.allowedBranches));
      });
    }
    if (brFilter && brFilter !== 'ALL') {
      matrix = matrix.filter(f => [f.homeBranch, ...(f.assignedBranches || [])].some(b => cleanLow(b).includes(cleanLow(brFilter))));
    }
    if (domainFilter && domainFilter !== 'ALL') {
      matrix = matrix.filter(f => cleanLow(f.domain).includes(cleanLow(domainFilter)));
    }
    if (slotFilter && slotFilter !== 'ALL') {
      matrix = matrix.filter(f => (f.slots9 || []).some(s => s.slotId === slotFilter && (freeOnly ? s.state === 'FREE' : s.state !== 'OFF_SHIFT')));
    } else if (freeOnly) {
      matrix = matrix.filter(f => f.freeSlotsCount > 0);
    }
    if (q) {
      matrix = matrix.filter(f => cleanLow(`${f.fullName} ${f.empCode} ${f.domain} ${f.homeBranch}`).includes(q));
    }

    // Build branch-scoped 48h absentee / unassigned-faculty student rescue queue from real active students
    const rescueQueue = [];
    if (samyakV700 && samyakV700.ACTIVE_TRUTH_BY_ID_V734) {
      for (const s of samyakV700.ACTIVE_TRUTH_BY_ID_V734.values()) {
        if (rescueQueue.length >= 40) break;
        const br = cleanStr(s.b);
        if (!viewer.canViewAllBranches && !viewer.isCmd && !viewer.isSubAdmin && (viewer.allowedBranches || []).length > 0) {
          if (!samyakV700.branchMatchesAllowedV733(br, viewer.allowedBranches)) continue;
        }
        if (brFilter && brFilter !== 'ALL' && !cleanLow(br).includes(cleanLow(brFilter))) continue;
        const facRaw = cleanStr(s.f);
        const needsFacOrCare = !facRaw || /^(unassigned|not available|na|-)$/i.test(facRaw) || Number(s.d || 0) > 15000;
        if (needsFacOrCare) {
          rescueQueue.push({
            enrolmentId: s.id,
            studentName: s.n,
            branch: br,
            course: s.c,
            faculty: (!facRaw || /^(unassigned|not available)$/i.test(facRaw)) ? 'UNASSIGNED — Needs Slot' : facRaw,
            slot: cleanStr(s.slot || 'Regular'),
            mobileMasked: s.m ? `${String(s.m).slice(0, 2)}••••${String(s.m).slice(-4)}` : '••••••',
            attendanceAlert: (!facRaw || /^(unassigned|not available)$/i.test(facRaw)) ? 'Assign Free Faculty Slot' : '48h Attendance & Study Check-In'
          });
        }
      }
    }

    const offices = filterByViewerBranches(lms.officeActivityBranches || [], 'branch', viewer)
      .filter(o => !brFilter || brFilter === 'ALL' || cleanLow(o.branch).includes(cleanLow(brFilter)));
    const officeFeed = filterByViewerBranches(lms.liveOfficeFeed || [], 'branch', viewer).slice(0, 28);

    return res.json({
      ok: true,
      version: 'v8.4.0-LMS-SLOTS-ATTENDANCE-OFFICE-PULSE',
      canSeeSalaryWorthRoiTab: Boolean(viewer.canSeeSalaryWorthRoi || viewer.canSeeSalaryFigures),
      canonical9Slots: lms.canonical9Slots || [],
      kpis: Object.assign({}, lms.kpis || {}, {
        matchedFacultiesCount: matrix.length,
        matchedFreeSlotsCount: matrix.reduce((acc, f) => acc + Number(f.freeSlotsCount || 0), 0),
        liveAssignmentsToday: STATE_V840.liveBatchSlotAssignments.length,
        liveRollCallsLogged: STATE_V840.liveAttendanceLogs.length
      }),
      facultySlotMatrix: matrix,
      studentRescueAndUnassignedQueue: rescueQueue,
      officeActivityBranches: offices,
      liveOfficeFeed: officeFeed,
      recentAttendanceLogs: filterByViewerBranches(STATE_V840.liveAttendanceLogs, 'branch', viewer).slice(0, 25),
      liveBatchSlotAssignments: filterByViewerBranches(STATE_V840.liveBatchSlotAssignments, 'branch', viewer).slice(0, 25)
    });
  });

  app.post('/api/v84/lms-intelligence/assign-slot', async (req, res) => {
    const body = req.body || {};
    const viewer = resolveViewer(req);
    if (viewer.isPartner && !viewer.allowedBranches.length) {
      return res.status(403).json({ ok: false, error: 'Branch scope required.' });
    }
    const facultyCode = cleanStr(body.facultyCode || '');
    const facultyName = cleanStr(body.facultyName || facultyCode);
    const slotId = cleanStr(body.slotId || 'S3_1000_1130');
    const slotLabel = cleanStr(body.slotLabel || '10:00–11:30 AM');
    const branch = cleanStr(body.branch || (viewer.allowedBranches && viewer.allowedBranches[0]) || 'RJ - Jaipur - Gopalpura');
    const courseTitle = cleanStr(body.courseTitle || 'Practical Classroom Batch');
    const enrolmentId = cleanStr(body.enrolmentId || '');
    const studentName = cleanStr(body.studentName || (enrolmentId ? `Student ${enrolmentId}` : 'Batch Group'));

    if (!facultyName || !courseTitle) {
      return res.status(400).json({ ok: false, error: 'facultyName and courseTitle are required.' });
    }
    const dryRun = isSanityDryRunV840(req, body);
    const rec = {
      assignId: 'SLT84-' + Date.now().toString().slice(-6),
      facultyCode: facultyCode || facultyName.replace(/\s+/g, ''),
      facultyName,
      branch,
      slotId,
      slotLabel,
      courseTitle,
      enrolmentId,
      studentName,
      assignedBy: viewer.displayName || viewer.email,
      createdAtIst: nowIstStampV840()
    };

    if (!dryRun) {
      STATE_V840.liveBatchSlotAssignments.unshift(rec);
      if (enrolmentId && samyakV700 && samyakV700.ACTIVE_TRUTH_BY_ID_V734 && samyakV700.ACTIVE_TRUTH_BY_ID_V734.has(cleanLow(enrolmentId))) {
        const st = samyakV700.ACTIVE_TRUTH_BY_ID_V734.get(cleanLow(enrolmentId));
        st.f = facultyName;
        st.slot = slotLabel;
      }
      const pool = getPool();
      if (pool) {
        await pool.query(
          `INSERT INTO samyak_lms_batch_assignments_v840 (assign_id, faculty_code, faculty_name, branch, slot_id, slot_label, course_title, enrolment_id, student_name, assigned_by)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
          [rec.assignId, rec.facultyCode, rec.facultyName, rec.branch, rec.slotId, rec.slotLabel, rec.courseTitle, rec.enrolmentId, rec.studentName, rec.assignedBy]
        ).catch(() => {});
      }
    }
    return res.json({ ok: true, dryRunIsolated: dryRun, assignment: rec });
  });

  app.post('/api/v84/lms-intelligence/rollcall', async (req, res) => {
    const body = req.body || {};
    const viewer = resolveViewer(req);
    const batchId = cleanStr(body.batchId || 'BAT-LIVE');
    const branch = cleanStr(body.branch || (viewer.allowedBranches && viewer.allowedBranches[0]) || 'RJ - Jaipur - Vaishali Nagar');
    const facultyName = cleanStr(body.facultyName || viewer.displayName || 'Faculty');
    const presentCount = Math.max(0, Number(body.presentCount || 14));
    const absentCount = Math.max(0, Number(body.absentCount || 2));
    const topicCovered = cleanStr(body.topicCovered || 'Practical Module Lab & Viva Check').slice(0, 240);
    const dryRun = isSanityDryRunV840(req, body);

    const rec = {
      attId: 'ATT84-' + Date.now().toString().slice(-6),
      attDate: todayIstYmdV840(),
      batchId,
      branch,
      facultyName,
      presentCount,
      absentCount,
      attendancePct: Math.round((presentCount / Math.max(1, presentCount + absentCount)) * 100),
      topicCovered,
      loggedBy: viewer.displayName || viewer.email,
      createdAtIst: nowIstStampV840()
    };

    if (!dryRun) {
      STATE_V840.liveAttendanceLogs.unshift(rec);
      const pool = getPool();
      if (pool) {
        await pool.query(
          `INSERT INTO samyak_student_attendance_logs_v840 (att_id, att_date, batch_id, branch, faculty_name, present_count, absent_count, topic_covered, logged_by)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
          [rec.attId, rec.attDate, rec.batchId, rec.branch, rec.facultyName, rec.presentCount, rec.absentCount, rec.topicCovered, rec.loggedBy]
        ).catch(() => {});
      }
    }
    return res.json({ ok: true, dryRunIsolated: dryRun, rollCall: rec });
  });

  // 5E. STRICT 4-TIER CONFIDENTIALITY: Salary vs Revenue ("Is This Salary Worth It?") Comparative Analytics
  app.get('/api/v84/salary-worth-roi', (req, res) => {
    const viewer = resolveViewer(req);
    if (!viewer.isCmd && !viewer.isRealAuthCmd) {
      return res.status(403).json({
        ok: false,
        error: 'STRICT 4-TIER SALARY LOCK: Salary-vs-Revenue Worth/ROI Comparative Chart is restricted strictly to CMD and authorized Payroll leadership.'
      });
    }
    const roiData = seedV840.salaryWorthRoiConfidential || { kpis: {}, rows: [] };
    const trackFilter = cleanStr(req.query.track || 'ALL');
    const tierFilter = cleanStr(req.query.tier || 'ALL');
    const brFilter = cleanStr(req.query.branch || 'ALL');
    const q = cleanLow(req.query.q || '');

    let rows = (roiData.rows || []).slice();
    if (trackFilter && trackFilter !== 'ALL') rows = rows.filter(r => r.track === trackFilter);
    if (tierFilter && tierFilter !== 'ALL') rows = rows.filter(r => r.worthTier === tierFilter);
    if (brFilter && brFilter !== 'ALL') rows = rows.filter(r => cleanLow(r.branch).includes(cleanLow(brFilter)));
    if (q) rows = rows.filter(r => cleanLow(`${r.fullName} ${r.empCode} ${r.role} ${r.branch}`).includes(q));

    const maxRev = Math.max(100000, ...rows.slice(0, 25).map(r => Math.max(r.monthlyRevenueOrValueRs, r.monthlyBaseSalaryRs)));
    const comparativeBars = rows.slice(0, 20).map(r => ({
      empCode: r.empCode,
      fullName: r.fullName,
      role: r.role,
      branch: r.branch,
      track: r.track,
      monthlySalaryRs: r.monthlyBaseSalaryRs,
      monthlyRevenueRs: r.monthlyRevenueOrValueRs,
      salaryBarWidthPct: Math.max(4, Math.round((r.monthlyBaseSalaryRs / maxRev) * 100)),
      revenueBarWidthPct: Math.max(4, Math.round((r.monthlyRevenueOrValueRs / maxRev) * 100)),
      roiMultiplier: r.roiMultiplier,
      worthTier: r.worthTier,
      worthLabel: r.worthLabel
    }));

    return res.json({
      ok: true,
      version: 'v8.4.0-SALARY-WORTH-ROI-CONFIDENTIAL',
      strictConfidentialTier: viewer.isEffectiveCmd ? 'TIER1_CMD_SUPERUSER' : 'TIER2_AUTHORIZED_PAYROLL_VIEW',
      kpis: roiData.kpis || {},
      filteredCount: rows.length,
      comparativeChartBars: comparativeBars,
      rows: rows.slice(0, 120)
    });
  });

  // 5F. Student Self-Service, Learning & Career Readiness Portal APIs
  app.post('/api/v84/student-portal/login', (req, res) => {
    const body = req.body || {};
    const eid = cleanStr(body.enrolmentId || '');
    const m4 = cleanStr(body.mobileLast4 || '');
    const staffPreview = Boolean(body.staffPreview) && Boolean(body.staffEmail || req.headers['x-samyak-user']);
    let allowStaff = false;
    if (staffPreview) {
      const sv = resolveViewer(req);
      allowStaff = Boolean(sv && sv.email && !sv.isDeactivated);
    }
    const resolved = resolveStudentForPortalV840(eid, m4, allowStaff, {
      ACTIVE_TRUTH_BY_ID_V734: samyakV700.ACTIVE_TRUTH_BY_ID_V734,
      buildFallbackSeedStudentsV700: samyakV700.buildFallbackSeedStudentsV700,
      samyakV735
    });
    if (!resolved.ok) {
      return res.status(resolved.status || 401).json({ ok: false, error: resolved.error });
    }
    const sp = seedV840.studentPortalAndCareerLab || {};
    return res.json(Object.assign({}, resolved, {
      version: 'v8.4.0-STUDENT-CAREER-PORTAL',
      helpline: '9.105.106.105',
      placementEmployersPool: 562,
      prescribedYoutube: sp.prescribedYoutube || {},
      careerLab: sp.careerLab || {}
    }));
  });

  app.get('/api/v84/student-portal/catalog', (_req, res) => {
    const sp = seedV840.studentPortalAndCareerLab || {};
    return res.json({
      ok: true,
      version: 'v8.4.0-STUDENT-CAREER-CATALOG',
      helpline: '9.105.106.105',
      officialCertificateTitle: 'Samyak Internationally Valid Certificate (Online Web-Verifiable at samyakinfotech.com with embedded QR)',
      placementEmployersPool: 562,
      prescribedYoutube: sp.prescribedYoutube || {},
      careerLab: sp.careerLab || {}
    });
  });

  app.post('/api/v84/student-portal/mock-test/submit', async (req, res) => {
    const body = req.body || {};
    const answers = body.answers && typeof body.answers === 'object' ? body.answers : {};
    const eid = cleanStr(body.enrolmentId || 'GUEST');
    const dryRun = isSanityDryRunV840(req, body);

    const qIds = Object.keys(answers);
    if (!qIds.length) {
      return res.status(400).json({ ok: false, error: 'Please select at least 1 answer before submitting your Mock Test.' });
    }

    const qMap = new Map();
    seedQuizV780.forEach((q, idx) => qMap.set(cleanStr(q.Q_ID || `MQ-${idx + 1}`), q));

    let correctCount = 0;
    const breakdown = [];
    for (const qid of qIds) {
      const qObj = qMap.get(qid);
      const picked = cleanStr(answers[qid]).toUpperCase();
      if (!qObj) continue;
      const ansKey = cleanStr(qObj.Correct_Option || qObj.Answer || 'B').toUpperCase().slice(0, 1) || 'B';
      const isRight = picked === ansKey;
      if (isRight) correctCount++;
      breakdown.push({
        qId: qid,
        question: cleanStr(qObj.Question),
        pickedOption: picked,
        correctOption: ansKey,
        correctText: cleanStr(qObj['Opt_' + ansKey] || ''),
        isCorrect: isRight,
        explanation: cleanStr(qObj.Explanation || `Correct answer is ${ansKey}: ${cleanStr(qObj['Opt_' + ansKey] || '')}.`)
      });
    }

    const totalAttempted = Math.max(1, breakdown.length);
    const scorePct = Math.round((correctCount / totalAttempted) * 100);
    const result = {
      enrolmentId: eid,
      attemptedCount: breakdown.length,
      correctCount,
      scorePct,
      badge: scorePct >= 80 ? '🏆 Distinction Ready' : (scorePct >= 60 ? '✅ Good Progress' : '📖 Revise Notes & Retry'),
      breakdown,
      submittedAtIst: nowIstStampV840()
    };

    if (!dryRun && eid !== 'GUEST') {
      const pKey = `${eid}|MOCK_TEST`;
      STATE_V840.studentPortalProgress.set(pKey, { enrolmentId: eid, activityKind: 'MOCK_TEST', scorePct, updatedAtIst: result.submittedAtIst });
      const pool = getPool();
      if (pool) {
        await pool.query(
          `INSERT INTO samyak_student_portal_progress_v840 (progress_key, enrolment_id, activity_kind, score_pct, detail_json, updated_at)
           VALUES ($1,$2,'MOCK_TEST',$3,$4,NOW())
           ON CONFLICT (progress_key) DO UPDATE SET score_pct = GREATEST(samyak_student_portal_progress_v840.score_pct, EXCLUDED.score_pct), detail_json = EXCLUDED.detail_json, updated_at = NOW()`,
          [pKey, eid, scorePct, JSON.stringify({ attemptedCount: breakdown.length, correctCount, badge: result.badge })]
        ).catch(() => {});
      }
    }

    return res.json(Object.assign({ ok: true, dryRunIsolated: dryRun }, result));
  });

  app.post('/api/v84/student-portal/writing/evaluate', async (req, res) => {
    const body = req.body || {};
    const ev = evaluateWritingPracticeV840(cleanStr(body.promptId || 'WRT-01'), body.text || '');
    if (!ev.ok) return res.status(400).json(ev);
    const eid = cleanStr(body.enrolmentId || 'GUEST');
    const dryRun = isSanityDryRunV840(req, body);
    if (!dryRun && eid !== 'GUEST') {
      const pKey = `${eid}|WRITING_${ev.promptId}`;
      STATE_V840.studentPortalProgress.set(pKey, { enrolmentId: eid, activityKind: 'WRITING_LAB', scorePct: ev.clarityScorePct, updatedAtIst: nowIstStampV840() });
    }
    return res.json(Object.assign({ dryRunIsolated: dryRun }, ev));
  });

  app.post('/api/v84/student-portal/roleplay/respond', async (req, res) => {
    const body = req.body || {};
    const ev = evaluateInterviewerRolePlayV840(cleanStr(body.trackId || 'DATA_PYTHON'), Number(body.round || 1), body.answer || '');
    if (!ev.ok) return res.status(400).json(ev);
    const eid = cleanStr(body.enrolmentId || 'GUEST');
    const dryRun = isSanityDryRunV840(req, body);
    if (!dryRun && eid !== 'GUEST') {
      const pKey = `${eid}|ROLEPLAY_${ev.trackId}_R${ev.evaluatedRound}`;
      STATE_V840.studentPortalProgress.set(pKey, { enrolmentId: eid, activityKind: 'INTERVIEW_ROLEPLAY', scorePct: ev.scores.overallScore, updatedAtIst: nowIstStampV840() });
    }
    return res.json(Object.assign({ dryRunIsolated: dryRun }, ev));
  });
}

module.exports = {
  seedV840,
  ASSIGNABLE_MODULES_CATALOG_V840,
  STATE_V840,
  ensureV840Tables,
  applyStrictPeacefulModuleAccessV840,
  viewerHasModuleAccessV840,
  renderStandaloneStudentPortalHtmlV840,
  mountV840Routes
};
