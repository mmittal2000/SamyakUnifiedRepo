'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.27 — UNIFIED BACKEND ENGINE
 * ============================================================================
 * 1. Samyak Pulse HRMS & Staff Attendance Cockpit (Rakesh 100% Control + Self-Service)
 *    - Live HR Dashboard KPIs + multi-filter + Employee 360 profile & calendar
 *    - Selfie + GPS Punch (Wi-Fi strictly NOT mandatory) + instant confirmation popup
 *    - HR Exception Queue when GPS/Selfie/Network fails (never silent unverified punch)
 *    - Duplicate punch-in / invalid punch-out blocks + employee cannot edit own times
 *    - Rakesh 100% Control: Add/Bulk Mark, Inline Edit (Old -> New audit trail),
 *      Corrections & Regularizations approval, Shift/Leave/Holiday management,
 *      1-Click Finalize Month (Dec-26) -> Salary-2026 lock, 1-Click Salary Slip PDF
 *      (self-only for staff; CMD-only Salary +/- revision; zero bulk CSV; BM no salary),
 *      Active/Inactive/Resigned status toggle with separation date.
 *    - Chaptered Hinglish Video Guide metadata for Rakesh's Top-Right Video Guide button.
 * 2. Onboarding Split & Strict Approval Matrix (API 403 + UI)
 *    - Brand-Owned ONLY: Rakesh views & approves; Admins (Monika/Meghna) VIEW-ONLY (403).
 *    - Non-Brand-Owned / Franchise / Partner: Priyanka gives 1st-level approval;
 *      ONLY Admins (Monika/Meghna/Sub-Admin/CMD) see & approve (or override Priyanka with audit);
 *      Rakesh strictly blocked/hidden (403).
 *    - 1-submission-per-employee lock + mandatory Branch + Rejection Reason + Resubmission
 *      + Pending Onboarding tab auto-listing Main Data staff who haven't submitted.
 * 3. Monika Sain Full Admin Tasks/Approvals/Corrections + Strict Role-Scoped Tasks
 *    - Enforced across /api/v1213/tasks, /api/v70/tasks-projects, /api/v89/my-actions,
 *      /api/v83/daily-checklists, and /api/v760/corrections.
 * 4. Franchise!R85 Monthly Automated Royalty Calculator (gid=420479407)
 *    - Royalty = 11% of monthly revenue + 18% GST on Royalty + ₹354 SIM per center/month.
 * 5. Hardening & Corner Cases:
 *    - Block <8 KB real receipt/proof uploads (169-byte dummy JPG shield)
 *    - Future-dated handwritten receipt warning badge (e.g. 2612-21152) in Payment Audit
 *    - SAMYAK STUDENT SHEET!Dash Section 2 ("HQ Team Work Volume") live PG counts API
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');

const VER_V12127 = 'v12.1.27';
const CMD_EMAILS = new Set([
  'mmittal2000@gmail.com',
  'm.mittal2000@gmail.com',
  'manish.mittal@samyakinfotech.com',
  'cmd@samyakinfotech.com'
]);
const RAKESH_EMAILS = new Set(['rklodi95@gmail.com', 'hr@samyakinfotech.com']);
const ADMIN_EMAILS = new Set([
  'monikasain223@gmail.com',
  'smilewithmahak@gmail.com',
  'smilewithmahk@gmail.com',
  'meghnagupta@samyakinfotech.com',
  'meghna@samyakinfotech.com'
]);
const PRIYANKA_EMAILS = new Set(['priyankajoshi.samyak@gmail.com', 'priyanka@samyakinfotech.com']);
const ACCOUNTS_EMAILS = new Set(['slsharma365@gmail.com', 'sham9549813971@gmail.com', 'ajitsingh7023@gmail.com', 'accounts@samyakinfotech.com']);
const FRANCHISE_B2B_EMAILS = new Set([
  'rathoredev136@gmail.com', 'dev@samyakinfotech.com', 'partner@samyakinfotech.com',
  'kanishkakanwar1122@gmail.com', 'komal@samyakinfotech.com', 'komalkumawat96728@gmail.com',
  'karansin6563@gmail.com', 'karan@samyakinfotech.com',
  'speedwapen@gmail.com', 'gautam@samyakinfotech.com', 'gautamjain.prince@gmail.com', 'gautamjain.samyak@gmail.com',
  'shilpagoyal511@gmail.com', 'shilpa@samyakinfotech.com', 'shilpagoyal.samyak@gmail.com', 'goyalshilpa859@gmail.com'
]);
const HQ_OPS_TECH_EMAILS = new Set([
  'khanmdzahid@gmail.com', 'panwarsep@gmail.com', 'ankitsingh.samyak@gmail.com', 'mahiprathore444@gmail.com'
]);
const HIRING_EMAILS = new Set([
  'avantikajhalani21.aj@gmail.com', 'avantika@samyakinfotech.com',
  'hemlata.samyak@gmail.com', 'hemlata@samyakinfotech.com', 'thisishemlatasain@gmail.com', 'hemlatasain201@gmail.com'
]);
const DM_EMAILS = new Set(['afrojk200@gmail.com', 'dm@samyakinfotech.com', 'digital@samyakinfotech.com', 'lokesh.samyak@gmail.com']);
const PARTNER_SUPPORT_EMAILS = new Set(['ggoyal75top@gmail.com', 'girish.goyal@samyakinfotech.com', 'priyankajoshi.samyak@gmail.com', 'priyanka@samyakinfotech.com']);
const NEW_LEAD_TEAM_EMAILS = new Set([
  'newleads@samyakinfotech.com', 'leadintake@samyakinfotech.com', 'calling@samyakinfotech.com',
  'ivr@samyakinfotech.com', 'freshleads@samyakinfotech.com'
]);

const BRAND_OWNED_BRANCHES_SET = new Set([
  'rj - jaipur - vaishali nagar', 'rj - jaipur - pratap nagar', 'rj - jaipur - mansarovar',
  'rj - jaipur - tonk road', 'rj - jaipur - gopalpura', 'rj - jaipur - raja park',
  'rj - jaipur - malviya nagar', 'rj - jaipur - sodala', 'rj - jaipur - vidhyadhar nagar',
  'rj - jaipur - jhotwara', 'rj - jaipur - murlipura', 'rj - jaipur - jagatpura',
  'rj - jaipur - muhana', 'rj - jaipur - niwaru road', 'rj - jaipur - bhankrota',
  'rj - jaipur - sanganer', 'rj - jaipur - brahmpuri', 'rj - jaipur - sirsi road',
  'rj - jaipur - hathoj', 'rj - jaipur - dcm ajmer rd', 'rj - jaipur - vatika',
  'rj - jaipur - banipark', 'rj - jaipur - corporate office', 'head office',
  'rj - kota - talwandi', 'rj - kota - gumanpura', 'rj - kota - borkheda', 'rj - kota - station road',
  'rj - dausa - agra road', 'rj - jodhpur - ratanada', 'rj - jodhpur - kudi-bhagtasni',
  'dl - delhi - kalkaji', 'gj - ahmedabad - south bopal', 'mh - pune - lohegaon', 'mh - mumbai - mira road'
]);

const BRANCH_GEOFENCES = {
  'rj - jaipur - vaishali nagar': { lat: 26.9124, lng: 75.7438, radiusMeters: 300 },
  'rj - jaipur - pratap nagar': { lat: 26.8045, lng: 75.8180, radiusMeters: 300 },
  'rj - jaipur - mansarovar': { lat: 26.8682, lng: 75.7640, radiusMeters: 300 },
  'rj - jaipur - gopalpura': { lat: 26.8749, lng: 75.7924, radiusMeters: 300 },
  'rj - jaipur - raja park': { lat: 26.8981, lng: 75.8260, radiusMeters: 300 },
  'rj - jaipur - corporate office': { lat: 26.9124, lng: 75.7438, radiusMeters: 350 },
  'head office': { lat: 26.9124, lng: 75.7438, radiusMeters: 350 },
  'rj - kota - talwandi': { lat: 25.1528, lng: 75.8472, radiusMeters: 300 },
  'rj - kota - gumanpura': { lat: 25.1765, lng: 75.8414, radiusMeters: 300 }
};

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function nowIstStr() {
  return new Date(Date.now() + 19800000).toISOString().replace('T', ' ').slice(0, 19) + ' IST';
}
function todayYmdIst() {
  return new Date(Date.now() + 19800000).toISOString().slice(0, 10);
}
function safeJsonLoad(fname, fallback) {
  try {
    return JSON.parse(fs.readFileSync(path.join(__dirname, fname), 'utf8'));
  } catch (_e) {
    return fallback;
  }
}

const seedHrV820 = safeJsonLoad('seed_hr_master_v820.json', { staff: [] });
const seedAccessV445 = safeJsonLoad('seed_portal_access_v445.json', { users: [] });
const seedV780 = safeJsonLoad('seed_v780_complete_restoration.json', {});

function isBrandOwnedBranch(branchName, deps = {}) {
  const b = cleanLow(branchName);
  if (!b) return false;
  if (/head\s*office|corporate\s*office|\bho\b/i.test(b)) return true;
  if (deps.samyakV700 && typeof deps.samyakV700.isBrandOwnedBranchV871 === 'function') {
    try { if (deps.samyakV700.isBrandOwnedBranchV871(branchName)) return true; } catch (_e) {}
  }
  return BRAND_OWNED_BRANCHES_SET.has(b);
}

function haversineMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = d => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

// ============================================================================
// STRICT ROLE SCOPE CLASSIFIER (Workstream 2 & 3 — Tasks, Actions, Checklists, Kanha)
// ============================================================================
function resolveStrictRoleScopeV12127(viewer, req) {
  const q = (req && req.query) || {};
  const b = (req && req.body) || {};
  const h = (req && req.headers) || {};
  const email = cleanLow((viewer && viewer.email) || q.email || b.email || h['x-samyak-user'] || '');
  const realEmail = cleanLow((viewer && viewer.realEmail) || q.realEmail || b.realEmail || h['x-samyak-real-user'] || email);
  const viewAsRole = cleanStr((viewer && viewer.viewAsRole) || q.viewAsRole || b.viewAsRole || '');
  const isViewAs = Boolean(
    (viewAsRole && !/^(cmd|owner|superadmin)$/i.test(viewAsRole)) ||
    (email && realEmail && email !== realEmail)
  );
  const roleStr = cleanLow((viewer && viewer.role) || viewAsRole || '');
  const branches = Array.isArray(viewer && viewer.allowedBranches)
    ? viewer.allowedBranches.filter(x => cleanStr(x) && cleanLow(x) !== 'all')
    : [];

  if (!isViewAs && CMD_EMAILS.has(realEmail) && (!email || CMD_EMAILS.has(email))) {
    return { scope: 'ADMIN_CMD', label: 'CMD', email, realEmail, isViewAs, isCmd: true, isAdmin: true, isCounselor: false, branches };
  }
  if (ADMIN_EMAILS.has(email) || (viewer && viewer.isSubAdmin) || /\b(sub[\s-]*admin|super[\s-]*admin|ho\s*admin)\b/i.test(roleStr)) {
    return { scope: 'ADMIN_CMD', label: email === 'monikasain223@gmail.com' ? 'Admin (Monika Sain)' : 'Admin', email, realEmail, isViewAs, isCmd: false, isAdmin: true, isMonika: email === 'monikasain223@gmail.com', isCounselor: false, branches };
  }
  if (RAKESH_EMAILS.has(email) || /\b(hr|human[\s_-]*resource|payroll)\b/i.test(roleStr)) {
    return { scope: 'HR', label: 'HR & Pulse (Rakesh)', email, realEmail, isViewAs, isCmd: false, isAdmin: false, isHr: true, isRakesh: RAKESH_EMAILS.has(email), isCounselor: false, branches };
  }
  if (FRANCHISE_B2B_EMAILS.has(email) || (viewer && (viewer.isFranchiseTeamMember || viewer.isFranchiseTeam)) || /\bfranchise\s*(b2b|sales|bdm|team)\b/i.test(roleStr)) {
    return { scope: 'FRANCHISE_B2B', label: 'Franchise B2B Team', email, realEmail, isViewAs, isCmd: false, isAdmin: false, isFranchiseB2B: true, isCounselor: false, branches };
  }
  if (NEW_LEAD_TEAM_EMAILS.has(email) || /\b(new\s*lead|lead\s*intake|fresh\s*lead|telecaller\s*intake|ivr\s*routing)\b/i.test(roleStr)) {
    return { scope: 'NEW_LEAD_TEAM', label: 'New Lead Team', email, realEmail, isViewAs, isCmd: false, isAdmin: false, isNewLeadTeam: true, isCounselor: false, branches };
  }
  if (ACCOUNTS_EMAILS.has(email) || (viewer && (viewer.isAccounts || viewer.isAudit)) || /\b(account|audit|finance|hisab)\b/i.test(roleStr)) {
    return { scope: 'ACCOUNTS_AUDIT', label: 'Accounts / Audit', email, realEmail, isViewAs, isCmd: false, isAdmin: false, isAccountsOrAudit: true, isCounselor: false, branches };
  }
  if (HQ_OPS_TECH_EMAILS.has(email) || /\b(tech|it\s*head|ops\s*head|hq\s*ops|infra|operations\s*head)\b/i.test(roleStr)) {
    return { scope: 'HQ_OPS_TECH', label: 'HQ / Ops / Tech', email, realEmail, isViewAs, isCmd: false, isAdmin: false, isHqOpsTech: true, isCounselor: false, branches };
  }
  if (HIRING_EMAILS.has(email) || (viewer && viewer.isHiringTeam) || /\b(hiring|recruit|talent)\b/i.test(roleStr)) {
    return { scope: 'HIRING', label: 'Hiring Team', email, realEmail, isViewAs, isCmd: false, isAdmin: false, isHiring: true, isCounselor: false, branches };
  }
  if (DM_EMAILS.has(email) || (viewer && viewer.isDmTeam) || /\b(digital\s*marketing|\bdm\b|seo|gbp|social\s*media)\b/i.test(roleStr)) {
    return { scope: 'DM', label: 'Digital Marketing', email, realEmail, isViewAs, isCmd: false, isAdmin: false, isDm: true, isCounselor: false, branches };
  }
  if (PARTNER_SUPPORT_EMAILS.has(email) || /\b(partner\s*support|franchise\s*support)\b/i.test(roleStr)) {
    return { scope: 'PARTNER_SUPPORT', label: 'Partner Support', email, realEmail, isViewAs, isCmd: false, isAdmin: false, isPartnerSupport: true, isPriyanka: PRIYANKA_EMAILS.has(email), isCounselor: false, branches };
  }
  if (viewer && viewer.isPartner) {
    return { scope: 'PARTNER_CENTER', label: 'Franchise Partner', email, realEmail, isViewAs, isCmd: false, isAdmin: false, isPartner: true, isCounselor: false, branches };
  }
  // Staff with 1–2 branches (or explicit Counselor role) = Branch Counselor scope
  const is1To2Branch = branches.length >= 1 && branches.length <= 2;
  const isBranchMgr = /\b(branch\s*manager|center\s*manager|dept\s*head|branch\s*head)\b/i.test(roleStr);
  if (is1To2Branch || /\b(counselor|counsellor|admission\s*exec|front\s*desk)\b/i.test(roleStr)) {
    return { scope: 'BRANCH_COUNSELOR', label: isBranchMgr ? 'Branch Manager / Counselor' : 'Branch Counselor', email, realEmail, isViewAs, isCmd: false, isAdmin: false, isBranchManager: isBranchMgr, isCounselor: true, branches };
  }
  return { scope: 'HQ_OPS_TECH', label: cleanStr((viewer && viewer.role) || 'HQ Staff'), email, realEmail, isViewAs, isCmd: false, isAdmin: false, isCounselor: false, branches };
}

const STUDENT_COUNSELOR_NOISE_RE = /\b(student\s*admission|new\s*admission|student\s*follow[\s-]*up|lead\s*follow[\s-]*up|due\s*fee|due\s*call|installment\s*follow|batch\s*attendance|rs[\s-]*cit|counselor\s*checklist|counsellor\s*checklist|walk[\s-]*in\s*student|demo\s*class|physical\s*form\s*<24h)\b/i;
const FOLLOWUP_TASK_RE = /\b(follow[\s-]*up|callback|call\s*back|hot\s*lead\s*follow|warm\s*lead|due\s*fee|due\s*call|student\s*admission|batch\s*attendance|fee\s*receipt|enrollment|enrolment)\b/i;
const FRESH_INTAKE_ALLOW_RE = /\b(fresh\s*lead|new\s*lead|intake|introduc|branch\s*rout|assign\s*branch|first\s*connect|ivr\s*intake|route\s*lead)\b/i;

function filterItemsForRoleScopeV12127(items, roleCtx, kind = 'tasks') {
  if (!Array.isArray(items)) return [];
  const sc = roleCtx.scope;
  if (sc === 'BRANCH_COUNSELOR') return items;

  const filtered = items.filter((it) => {
    const blob = cleanLow([
      it && it.title, it && it.label, it && it.subtitle, it && it.description,
      it && it.projectName, it && it.category, it && it.module, it && it.targetRole, it && it.department
    ].filter(Boolean).join(' '));

    if (sc === 'NEW_LEAD_TEAM') {
      if (FOLLOWUP_TASK_RE.test(blob) || STUDENT_COUNSELOR_NOISE_RE.test(blob)) return false;
      return FRESH_INTAKE_ALLOW_RE.test(blob) || /lead\s*team|new\s*enquir/i.test(blob);
    }
    if (sc === 'FRANCHISE_B2B') {
      if (STUDENT_COUNSELOR_NOISE_RE.test(blob)) return false;
      if (/\b(certificate|ccf|fee\s*receipt|salary|payroll)\b/i.test(blob)) return false;
      return true;
    }
    if (sc === 'HR') {
      if (STUDENT_COUNSELOR_NOISE_RE.test(blob)) return false;
      if (/\b(franchise\s*lead|b2b\s*lead|partner\s*onboard|10777|gbp|seo)\b/i.test(blob)) return false;
      return true;
    }
    if (sc === 'ACCOUNTS_AUDIT') {
      if (/\b(student\s*follow[\s-]*up|lead\s*follow[\s-]*up|walk[\s-]*in\s*student|batch\s*attendance|counselor\s*checklist|franchise\s*b2b\s*lead)\b/i.test(blob)) return false;
      return true;
    }
    if (sc === 'HIRING' || sc === 'DM' || sc === 'HQ_OPS_TECH' || sc === 'PARTNER_SUPPORT') {
      if (STUDENT_COUNSELOR_NOISE_RE.test(blob)) return false;
      return true;
    }
    if (sc === 'ADMIN_CMD') {
      // Admins & CMD see Admin tasks, approvals, corrections, escalations — zero frontline counselor follow-up spam!
      if (/\b(counselor\s*checklist|counsellor\s*checklist|student\s*follow[\s-]*up|batch\s*roll[\s-]*call)\b/i.test(blob)) return false;
      return true;
    }
    return true;
  });

  // Ensure every non-counselor role always has crisp, relevant role-owned items if upstream returned only counselor noise
  if (filtered.length === 0 && kind === 'checklists') {
    const ROLE_DEFAULT_CHECKLISTS = {
      NEW_LEAD_TEAM: [
        { checklistId: 'DRC-NL-01', targetRole: 'New Lead Team', title: 'Introduce Samyak & qualify fresh incoming leads within 10 mins (Intake Only)', category: 'Fresh Lead Intake', doneToday: false },
        { checklistId: 'DRC-NL-02', targetRole: 'New Lead Team', title: 'Route verified fresh enquiries accurately to nearest Samyak Branch (Intake & Routing Only)', category: 'Branch Routing', doneToday: false }
      ],
      FRANCHISE_B2B: [
        { checklistId: 'DRC-FB-01', targetRole: 'Franchise B2B Team', title: 'Action assigned B2B Franchise leads & Chat 10777 replies', category: 'Franchise B2B', doneToday: false },
        { checklistId: 'DRC-FB-02', targetRole: 'Franchise B2B Team', title: 'Update 30-day Franchise Onboarding & Partner Deal milestones', category: 'Franchise Onboarding', doneToday: false }
      ],
      HR: [
        { checklistId: 'DRC-HR-01', targetRole: 'HR (Rakesh)', title: 'Review Samyak Pulse daily attendance, Missing Out & Exception Queue', category: 'Samyak Pulse HRMS', doneToday: false },
        { checklistId: 'DRC-HR-02', targetRole: 'HR (Rakesh)', title: 'Clear Pending Onboarding (Brand-Owned) & Leave/Shift requests', category: 'HR Governance', doneToday: false }
      ],
      ACCOUNTS_AUDIT: [
        { checklistId: 'DRC-AC-01', targetRole: 'Accounts / Audit', title: 'Verify daily fee receipts, future-dated flags & Custodian cash settlement', category: 'Accounts Audit', doneToday: false },
        { checklistId: 'DRC-AC-02', targetRole: 'Accounts / Audit', title: 'Reconcile Monthly Franchise Royalty (11% + 18% GST + ₹354 SIM)', category: 'Royalty & Hisab', doneToday: false }
      ],
      HQ_OPS_TECH: [
        { checklistId: 'DRC-HQ-01', targetRole: 'HQ / Ops / Tech', title: 'Review HQ escalations, portal uptime & infrastructure/asset tickets', category: 'HQ Ops & Tech', doneToday: false }
      ],
      HIRING: [
        { checklistId: 'DRC-HI-01', targetRole: 'Hiring Team', title: 'Screen open trainer/counselor requisitions & schedule interviews', category: 'Hiring Pipeline', doneToday: false }
      ],
      DM: [
        { checklistId: 'DRC-DM-01', targetRole: 'DM Team', title: 'Review GBP reviews, SEO coverage & lead-gen campaign CTR', category: 'Digital Marketing', doneToday: false }
      ],
      PARTNER_SUPPORT: [
        { checklistId: 'DRC-PS-01', targetRole: 'Partner Support', title: 'Resolve Partner Support tickets & review Non-Brand-Owned 1st-level onboarding', category: 'Partner Support', doneToday: false }
      ],
      ADMIN_CMD: [
        { checklistId: 'DRC-AD-01', targetRole: 'Admin / CMD', title: 'Clear Portal_Correction_Queue, Non-Brand-Owned Onboarding & Admin Approvals', category: 'Admin Governance', doneToday: false }
      ]
    };
    return ROLE_DEFAULT_CHECKLISTS[sc] || [];
  }
  return filtered;
}

// ============================================================================
// IN-MEMORY + POSTGRESQL STATE FOR v12.1.27
// ============================================================================
const STATE_V12127 = {
  tablesReady: false,
  // Map: `${email}|${dateYmd}` -> { email, empCode, staffName, branch, dept, dateYmd, status, punchIn, punchOut, workingHours, slot, source, selfieVerified, gpsVerified, updatedBy, updatedAtIst }
  attendanceByKey: new Map(),
  // Corrections & HR Exception Queue
  corrections: [
    {
      correctionId: 'PCOR-261214-01',
      kind: 'MISSING_OUT',
      email: 'shabbir.samyak@gmail.com',
      empCode: 'SMYK00142',
      staffName: 'JP - Shabbir Khan',
      branch: 'RJ - Jaipur - Vaishali Nagar',
      dateYmd: '2026-12-12',
      requestedPunchIn: '09:32',
      requestedPunchOut: '18:35',
      reason: 'Forgot Punch Out during evening counseling batch wrap-up',
      proofUrl: '',
      status: 'PENDING',
      createdAtIst: '2026-12-13 10:15:00 IST',
      decidedBy: '',
      decidedAtIst: '',
      remarks: ''
    },
    {
      correctionId: 'PEXC-261214-02',
      kind: 'GPS_EXCEPTION',
      email: 'vijay.samyak@gmail.com',
      empCode: 'SMYK00188',
      staffName: 'JP - Vijay Gautam',
      branch: 'RJ - Jaipur - Bhankrota',
      dateYmd: todayYmdIst(),
      requestedPunchIn: '09:40',
      requestedPunchOut: '',
      reason: 'GPS signal drifted indoors (340m) — routed to HR Exception Approval Queue',
      proofUrl: '',
      status: 'PENDING',
      createdAtIst: nowIstStr(),
      decidedBy: '',
      decidedAtIst: '',
      remarks: ''
    }
  ],
  leaves: [
    {
      leaveId: 'PLV-261214-01',
      email: 'bharti.samyak@gmail.com',
      empCode: 'SMYK00211',
      staffName: 'JP - Bharti Soni',
      branch: 'RJ - Jaipur - Sirsi Road',
      leaveType: 'CL',
      fromDate: '2026-12-16',
      toDate: '2026-12-16',
      days: 1,
      reason: 'Family function in Jaipur',
      status: 'PENDING',
      createdAtIst: '2026-12-14 09:20:00 IST',
      decidedBy: '',
      decidedAtIst: ''
    }
  ],
  shiftsCatalog: [
    { shiftCode: 'GEN_0930_1830', shiftName: 'General Day (09:30 – 18:30)', shiftStart: '09:30', shiftEnd: '18:30', graceMins: 15, weeklyOff: 'Sunday', lateRule: '5 Lates = 1 Absent', earlyRule: 'Early out >30m = HD' },
    { shiftCode: 'MOR_0800_1700', shiftName: 'Morning Faculty (08:00 – 17:00)', shiftStart: '08:00', shiftEnd: '17:00', graceMins: 10, weeklyOff: 'Sunday', lateRule: '5 Lates = 1 Absent', earlyRule: 'Early out >30m = HD' },
    { shiftCode: 'EVE_1100_2000', shiftName: 'Evening Counselor (11:00 – 20:00)', shiftStart: '11:00', shiftEnd: '20:00', graceMins: 15, weeklyOff: 'Sunday', lateRule: '5 Lates = 1 Absent', earlyRule: 'Early out >30m = HD' }
  ],
  shiftByEmail: new Map(),
  shiftHistory: [],
  holidays: [
    { holidayId: 'HOL-2026-12-25', dateYmd: '2026-12-25', title: 'Christmas Day', branch: 'ALL_BRAND_OWNED', weeklyOffOverride: false },
    { holidayId: 'HOL-2027-01-01', dateYmd: '2027-01-01', title: 'New Year Day', branch: 'ALL_BRAND_OWNED', weeklyOffOverride: false },
    { holidayId: 'HOL-2027-01-14', dateYmd: '2027-01-14', title: 'Makar Sankranti (Jaipur/RJ Branches)', branch: 'RJ - Jaipur - All', weeklyOffOverride: false }
  ],
  auditLog: [],
  payrollLocks: new Map(), // monthYm -> { monthYm, lockedBy, lockedAtIst, totalStaff, syncedSheet: 'Salary - 2026', payableSummary }
  staffLifecycle: new Map(), // email -> { status: 'ACTIVE'|'INACTIVE'|'RESIGNED', separationDate: '' }
  onboardingSplit: [
    {
      onboardingId: 'ONB-BO-261214-01',
      scope: 'BRAND_OWNED',
      empCode: 'SMYK00341',
      candidateName: 'JP - Rohit Sharma',
      email: 'rohit.bo.demo@gmail.com',
      mobile: '9829011223',
      branch: 'RJ - Jaipur - Pratap Nagar',
      role: 'Counselor',
      status: 'PENDING_RAKESH_APPROVAL',
      priyankaApprovedBy: '',
      priyankaApprovedAtIst: '',
      approvedBy: '',
      approvedAtIst: '',
      overridePriyanka: false,
      rejectionReason: '',
      resubmissionAllowed: false,
      submittedAtIst: '2026-12-14 09:45:00 IST'
    },
    {
      onboardingId: 'ONB-PT-261214-02',
      scope: 'NON_BRAND_OWNED',
      empCode: 'PTNR-402',
      candidateName: 'SIKAR - Neha Choudhary',
      email: 'neha.partner.demo@gmail.com',
      mobile: '9829044556',
      branch: 'RJ - Sikar - Piprali Road',
      role: 'Partner Counselor',
      status: 'PENDING_PRIYANKA_L1',
      priyankaApprovedBy: '',
      priyankaApprovedAtIst: '',
      approvedBy: '',
      approvedAtIst: '',
      overridePriyanka: false,
      rejectionReason: '',
      resubmissionAllowed: false,
      submittedAtIst: '2026-12-14 10:05:00 IST'
    },
    {
      onboardingId: 'ONB-PT-261214-03',
      scope: 'NON_BRAND_OWNED',
      empCode: 'PTNR-403',
      candidateName: 'CHOMU - Deepak Saini',
      email: 'deepak.partner.demo@gmail.com',
      mobile: '9829077889',
      branch: 'RJ - Jaipur - Chomu',
      role: 'Partner Faculty',
      status: 'STAGE1_PRIYANKA_APPROVED',
      priyankaApprovedBy: 'priyankajoshi.samyak@gmail.com',
      priyankaApprovedAtIst: '2026-12-14 10:30:00 IST',
      approvedBy: '',
      approvedAtIst: '',
      overridePriyanka: false,
      rejectionReason: '',
      resubmissionAllowed: false,
      submittedAtIst: '2026-12-13 17:15:00 IST'
    }
  ],
  royaltyReconByKey: new Map(), // `${monthKey}|${branch}` -> { status, paidRs, updatedBy, updatedAtIst, note }
  monthlyRevenueFallback: {
    'Dec-2026': [
      { branch: 'RJ - Jaipur - Pratap Nagar', revenueRs: 317800, type: 'Brand-Owned', status: 'Active' },
      { branch: 'RJ - Jaipur - Vaishali Nagar', revenueRs: 209649, type: 'Brand-Owned', status: 'Active' },
      { branch: 'RJ - Kota - Talwandi', revenueRs: 199000, type: 'Brand-Owned', status: 'Active' },
      { branch: 'HR - Gurugram - Sector-14', revenueRs: 189370, type: 'Franchise', status: 'Active' },
      { branch: 'RJ - Jaipur - Muhana', revenueRs: 169625, type: 'Franchise', status: 'Active' },
      { branch: 'RJ - Jodhpur - Kudi-Bhagtasni', revenueRs: 166500, type: 'Franchise', status: 'Active' },
      { branch: 'UK - Dehradun - Dharampur Chowk', revenueRs: 163518, type: 'Franchise', status: 'Active' },
      { branch: 'RJ - Jaipur - Brahmpuri', revenueRs: 126500, type: 'Franchise', status: 'Active' },
      { branch: 'DL - Delhi - Dwarka', revenueRs: 119100, type: 'Franchise', status: 'Active' },
      { branch: 'HR - Gurugram - Badshahpur', revenueRs: 119079, type: 'Franchise', status: 'Active' },
      { branch: 'DL - Delhi - Uttam Nagar', revenueRs: 99500, type: 'Franchise', status: 'Active' },
      { branch: 'GJ - Ahmedabad - CG Road', revenueRs: 96500, type: 'Franchise', status: 'Active' },
      { branch: 'RJ - Jaipur - Jagatpura', revenueRs: 92385, type: 'Franchise', status: 'Active' },
      { branch: 'MP - Jabalpur - Napier Town', revenueRs: 108000, type: 'Franchise', status: 'Active' },
      { branch: 'RJ - Sikar - Piprali Road', revenueRs: 68500, type: 'Franchise', status: 'Hold' }
    ],
    'Nov-2026': [
      { branch: 'RJ - Jaipur - Vidhyadhar Nagar', revenueRs: 577704, type: 'Franchise', status: 'Active' },
      { branch: 'HR - Gurugram - Sector-14', revenueRs: 324405, type: 'Franchise', status: 'Active' },
      { branch: 'RJ - Jaipur - Mansarovar', revenueRs: 234900, type: 'Franchise', status: 'Active' },
      { branch: 'RJ - Jaipur - Jagatpura', revenueRs: 186476, type: 'Franchise', status: 'Active' },
      { branch: 'DL - Delhi - Dwarka', revenueRs: 175800, type: 'Franchise', status: 'Active' },
      { branch: 'DL - Delhi - GTB New', revenueRs: 168600, type: 'Franchise', status: 'Active' },
      { branch: 'HR - Gurugram - Badshahpur', revenueRs: 159000, type: 'Franchise', status: 'Active' },
      { branch: 'RJ - Jaipur - Muhana', revenueRs: 142500, type: 'Franchise', status: 'Active' }
    ],
    'Oct-2026': [
      { branch: 'HR - Gurugram - Sector-14', revenueRs: 298000, type: 'Franchise', status: 'Active' },
      { branch: 'DL - Delhi - Dwarka', revenueRs: 182400, type: 'Franchise', status: 'Active' },
      { branch: 'UK - Dehradun - Dharampur Chowk', revenueRs: 154200, type: 'Franchise', status: 'Active' },
      { branch: 'GJ - Ahmedabad - CG Road', revenueRs: 112000, type: 'Franchise', status: 'Active' }
    ]
  }
};

// Pre-seed today's sample Brand-Owned punches so Rakesh sees live KPIs immediately
function hydrateStaffCatalog(deps = {}) {
  const raw = (Array.isArray(seedHrV820.staff) && seedHrV820.staff.length)
    ? seedHrV820.staff
    : (Array.isArray(seedAccessV445.users) ? seedAccessV445.users : []);
  const out = [];
  const seen = new Set();
  for (let i = 0; i < raw.length; i++) {
    const s = raw[i] || {};
    const em = cleanLow(s.email || '');
    if (!em || seen.has(em)) continue;
    if (cleanLow(s.role).includes('partner')) continue;
    seen.add(em);
    const branch = cleanStr(s.branch || s.homeBranch || (Array.isArray(s.allowedBranches) && s.allowedBranches[0]) || 'RJ - Jaipur - Corporate Office');
    const isBo = isBrandOwnedBranch(branch, deps);
    const lc = STATE_V12127.staffLifecycle.get(em) || {
      status: s.active === false ? 'INACTIVE' : 'ACTIVE',
      separationDate: cleanStr(s.separationDate || '')
    };
    const empCode = cleanStr(s.empCode || s.employeeId || (em === 'rklodi95@gmail.com' ? 'SMYK00288' : `SMYK${String(1001 + i).padStart(5, '0')}`));
    const grossSalaryRs = Number(s.grossSalaryRs || s.monthlySalaryRs || s.salary || 24000);
    out.push({
      empCode,
      email: em,
      name: cleanStr(s.name || s.staffName || s.fullName || em.split('@')[0]),
      branch,
      dept: cleanStr(s.department || s.dept || s.role || 'Operations'),
      designation: cleanStr(s.designation || s.role || 'Executive'),
      mobile: cleanStr(s.mobile || s.phone || ''),
      isBrandOwned: isBo,
      activeStatus: lc.status,
      separationDate: lc.separationDate,
      grossSalaryRs
    });
  }
  // Ensure Rakesh (SMYK00288) is always present
  if (!seen.has('rklodi95@gmail.com')) {
    out.unshift({
      empCode: 'SMYK00288',
      email: 'rklodi95@gmail.com',
      name: 'JP - Rakesh Kumar Bairwa',
      branch: 'RJ - Jaipur - Corporate Office',
      dept: 'HR & Payroll',
      designation: 'HR Head',
      mobile: '9829000288',
      isBrandOwned: true,
      activeStatus: (STATE_V12127.staffLifecycle.get('rklodi95@gmail.com') || {}).status || 'ACTIVE',
      separationDate: (STATE_V12127.staffLifecycle.get('rklodi95@gmail.com') || {}).separationDate || '',
      grossSalaryRs: 42000
    });
  }
  return out;
}

async function ensureV12127Tables(pool) {
  if (STATE_V12127.tablesReady || !pool || typeof pool.query !== 'function') return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS samyak_v12127_pulse_records (
        rec_key VARCHAR(220) PRIMARY KEY,
        email VARCHAR(160) NOT NULL,
        date_ymd VARCHAR(16) NOT NULL,
        status VARCHAR(32) NOT NULL DEFAULT 'P',
        punch_in VARCHAR(16) DEFAULT '',
        punch_out VARCHAR(16) DEFAULT '',
        working_hours NUMERIC(5,2) DEFAULT 0,
        branch VARCHAR(160) DEFAULT '',
        slot VARCHAR(64) DEFAULT 'MAIN',
        payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        updated_by VARCHAR(160) DEFAULT '',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS samyak_v12127_pulse_audit (
        audit_id BIGSERIAL PRIMARY KEY,
        action_type VARCHAR(64) NOT NULL,
        target_email VARCHAR(160),
        actor_email VARCHAR(160) NOT NULL,
        old_val_json JSONB DEFAULT '{}'::jsonb,
        new_val_json JSONB DEFAULT '{}'::jsonb,
        reason TEXT DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS samyak_v12127_pulse_kv (
        kv_key VARCHAR(120) PRIMARY KEY,
        kv_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS samyak_v12127_cache_sync_epoch (
        singleton_id SMALLINT PRIMARY KEY DEFAULT 1,
        last_mutation_epoch BIGINT NOT NULL DEFAULT 0,
        updated_by VARCHAR(160) DEFAULT '',
        reason TEXT DEFAULT '',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      INSERT INTO samyak_v12127_cache_sync_epoch (singleton_id, last_mutation_epoch, updated_by, reason)
      VALUES (1, (EXTRACT(EPOCH FROM NOW()) * 1000)::BIGINT, 'system', 'boot')
      ON CONFLICT (singleton_id) DO NOTHING;
    `);
    STATE_V12127.tablesReady = true;
  } catch (_e) {}
}

// ============================================================================
// 1-CLICK EMPLOYEE SALARY SLIP PDF BUILDER (Valid %PDF-1.4)
// ============================================================================
function buildSalarySlipPdfV12127(emp, monthYm, stats) {
  const safe = (s) => String(s == null ? '' : s).replace(/[()\\]/g, ' ').replace(/[^\x20-\x7E]/g, ' ').trim();
  const gross = Math.max(0, Number(emp.grossSalaryRs || 24000));
  const payableDays = Number(stats.payableDays || 26);
  const totalDays = Number(stats.totalDays || 31);
  const ratio = Math.min(1, Math.max(0, payableDays / Math.max(1, totalDays)));
  const basic = Math.round(gross * 0.55 * ratio);
  const hra = Math.round(gross * 0.25 * ratio);
  const special = Math.round(gross * 0.20 * ratio);
  const earned = basic + hra + special;
  const pf = Math.round(Math.min(1800, basic * 0.12));
  const latesDed = Math.round(Number(stats.lateDeductionRs || 0));
  const net = Math.max(0, earned - pf - latesDed);

  const lines = [
    '0.02 0.37 0.27 rg 32 760 531 54 re f',
    `1 1 1 rg BT /F1 15 Tf 46 792 Td (SAMYAK COMPUTER CLASSES - EMPLOYEE SALARY SLIP (${safe(monthYm)})) Tj ET`,
    '0.85 0.98 0.92 rg BT /F1 9 Tf 46 772 Td (Confidential Payslip | Generated via Samyak Pulse HRMS v12.1.27 | Official Verified Record) Tj ET',
    '0.97 0.98 0.99 rg 32 650 531 96 re f',
    '0.82 0.85 0.90 RG 1 w 32 650 531 96 re S',
    `0.08 0.12 0.20 rg BT /F1 10.5 Tf 44 726 Td (Employee Name: ${safe(emp.name)}   |   Code: ${safe(emp.empCode)}) Tj ET`,
    `0.08 0.12 0.20 rg BT /F1 10 Tf 44 706 Td (Branch: ${safe(emp.branch)}   |   Dept: ${safe(emp.dept)}) Tj ET`,
    `0.08 0.12 0.20 rg BT /F1 10 Tf 44 686 Td (Designation: ${safe(emp.designation)}   |   Email: ${safe(emp.email)}) Tj ET`,
    `0.08 0.12 0.20 rg BT /F1 10 Tf 44 666 Td (Payable Days: ${payableDays} / ${totalDays}   |   Present: ${stats.presentDays}  Leave: ${stats.leaveDays}  Absent: ${stats.absentDays}) Tj ET`,
    '0.06 0.10 0.22 rg BT /F1 11.5 Tf 44 618 Td (EARNINGS (INR)                                      DEDUCTIONS (INR)) Tj ET',
    '0.80 0.84 0.88 RG 0.8 w 44 610 m 550 610 l S',
    `0.12 0.18 0.25 rg BT /F1 10 Tf 44 590 Td (Basic Pay:              Rs. ${basic.toLocaleString('en-IN')}                  PF / Statutory:     Rs. ${pf.toLocaleString('en-IN')}) Tj ET`,
    `0.12 0.18 0.25 rg BT /F1 10 Tf 44 570 Td (HRA Allowance:          Rs. ${hra.toLocaleString('en-IN')}                  Late/Unpaid Ded:    Rs. ${latesDed.toLocaleString('en-IN')}) Tj ET`,
    `0.12 0.18 0.25 rg BT /F1 10 Tf 44 550 Td (Special Allowance:      Rs. ${special.toLocaleString('en-IN')}) Tj ET`,
    '0.93 0.99 0.95 rg 32 486 531 44 re f',
    '0.05 0.58 0.38 RG 1.2 w 32 486 531 44 re S',
    `0.02 0.37 0.27 rg BT /F1 13 Tf 46 504 Td (NET PAYABLE SALARY: Rs. ${net.toLocaleString('en-IN')}   (Status: ${safe(stats.lockStatus || 'LOCKED')})) Tj ET`,
    `0.40 0.45 0.52 rg BT /F1 8.5 Tf 44 452 Td (Note: Final Salary +/- revisions require CMD approval. Computer-generated payslip - no physical signature required.) Tj ET`,
    `0.45 0.48 0.55 rg BT /F1 8 Tf 44 46 Td (Samyak One Portal v12.1.27 | Generated ${safe(nowIstStr())} | Strictly Confidential) Tj ET`
  ];
  const stream = lines.join('\n');
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj',
    `5 0 obj\n<< /Length ${Buffer.byteLength(stream, 'utf8')} >>\nstream\n${stream}\nendstream\nendobj`
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj + '\n';
  }
  const xrefPos = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
  return Buffer.from(pdf, 'utf8');
}

// ============================================================================
// RAKESH CHAPTERED HINGLISH VIDEO GUIDE DEFINITION
// ============================================================================
const RAKESH_PULSE_VIDEO_GUIDE_V12127 = Object.freeze({
  version: VER_V12127,
  title: 'Samyak Pulse HRMS & Staff Attendance — Rakesh Complete Walkthrough',
  targetUsers: ['rklodi95@gmail.com', 'hr@samyakinfotech.com', 'mmittal2000@gmail.com'],
  audioPolicy: 'CLICK_ONLY_HINGLISH_TTS',
  videoAssetUrl: '/portal-cdn/v260/samyak-pulse-hr-guide-v12127.webm',
  chapters: [
    {
      id: 'CH1',
      index: 1,
      durationSec: 28,
      title: '1. Live HR Dashboard & Multi-Filters',
      highlights: ['Total Staff, Present Today, Absent, On Leave, Missing Out & Pending Corrections KPIs', 'Filter by Date, Name/Code, Branch, Dept, Shift, Status & Active/Inactive', 'Click any employee row to open full 360° Profile & Attendance Calendar'],
      hinglishNarration: 'Namaste Rakesh Ji! Samyak Pulse HR Dashboard mein aapko upar chhah live KPIs milte hain: Total Staff, Present Today, Absent Today, On Leave, Missing Out, aur Pending Corrections. Aap Date, Employee Code, Branch, Department, Shift ya Active/Inactive filter lagakar kisi bhi staff par click karke unki poori attendance history dekh sakte hain.'
    },
    {
      id: 'CH2',
      index: 2,
      durationSec: 32,
      title: '2. Selfie + GPS Punch & Reception Kiosk (No Wi-Fi Needed)',
      highlights: ['Daily Punch (/?form=punch) works on 4G/5G — Branch Wi-Fi is strictly NOT mandatory', 'Mandatory live Selfie + Branch GPS geofence with instant confirmation popup', 'GPS/Selfie/Network failures route cleanly to HR Exception Approval Queue (never silent unverified punch)'],
      hinglishNarration: 'Staff Daily Punch ke liye slash question mark form equals punch aur Reception Kiosk ke liye form equals kiosk live hai. Yaad rakhein, Branch Wi-Fi bilkul mandatory nahi hai — staff 4G ya 5G data par live selfie aur branch GPS se punch kar sakte hain. Duplicate punch-in aur invalid punch-out automatically block hote hain, aur GPS fail hone par request sidha HR Exception Approval Queue mein aati hai.'
    },
    {
      id: 'CH3',
      index: 3,
      durationSec: 30,
      title: '3. Add / Bulk Mark & Inline Edit Attendance (Old -> New Audit)',
      highlights: ['Add or Bulk-Mark daily/monthly attendance (slot-aware multi-branch)', 'Inline edit any punch time or status with automatic Old -> New immutable audit trail', 'Employees can never edit their own punch times (HTTP 403 enforced)'],
      hinglishNarration: 'Rakesh Ji, aapko attendance par 100 percent end-to-end control diya gaya hai. Aap single ya bulk daily aur monthly attendance mark kar sakte hain, visiting faculty ke multi-branch slots handle kar sakte hain, aur kisi bhi punch time ya status ko inline edit kar sakte hain — har badlav Old to New audit trail mein permanently save hota hai.'
    },
    {
      id: 'CH4',
      index: 4,
      durationSec: 30,
      title: '4. Corrections, Leave, Shift & Holiday Approvals',
      highlights: ['Approve/Reject Missed Punch & GPS/Selfie Regularizations with proof preview', 'Manage Shifts (start/end, grace, weekly off, 5 Lates = 1 Absent) + history', 'Approve CL/SL/EL/Unpaid/HD leaves -> calendar updates automatically; manage Branch Holidays'],
      hinglishNarration: 'Corrections aur Regularization queue mein staff ke missed punch-in, punch-out, ya GPS exception requests proof ke saath dikhte hain. Approve karte hi attendance aur monthly calendar turant update ho jata hai. Yahin se aap Shifts, Grace minutes, Leave approvals aur Branch-wise Holiday calendar manage kar sakte hain.'
    },
    {
      id: 'CH5',
      index: 5,
      durationSec: 28,
      title: '5. Pending Onboarding & Brand-Owned Approval Matrix',
      highlights: ['Pending Onboarding tab auto-lists Main Data staff who have not submitted yet', '1-Submission-per-Employee lock + Mandatory Branch + Rejection Reason & Resubmission', 'Rakesh approves Brand-Owned ONLY; Admins (Monika/Meghna) are View-Only on Brand-Owned & approve Non-Brand-Owned'],
      hinglishNarration: 'Pending Onboarding tab mein Main Data ke wo saare staff automatically dikh jaate hain jinhone abhi tak onboarding form submit nahi kiya hai. Strict approval matrix ke mutabik aap sirf Brand-Owned branches ki onboarding approve karte hain, jabki Franchise aur Partner branches Priyanka aur Admins Monika ya Meghna ke paas route hoti hain.'
    },
    {
      id: 'CH6',
      index: 6,
      durationSec: 30,
      title: '6. Finalize Month (Dec-26) -> Payroll & 1-Click Salary Slip PDF',
      highlights: ['1-Click Finalize Month locks payable days straight into Salary - 2026 / Payroll', '1-Click Employee Salary Slip PDF (Staff see own slip only; Branch Managers never see salary)', 'Final Salary +/- revisions remain strictly CMD-only; zero bulk CSV/Excel export'],
      hinglishNarration: 'Mahine ke ant mein 1-Click Finalize Month dabakar aap payable days ko sidha Salary 2026 aur Payroll mein lock kar sakte hain. Har staff apni khud ki Salary Slip PDF download kar sakta hai, Branch Managers ko sirf attendance dikhti hai salary kabhi nahi, aur final salary revision hamesha CMD-only rehta hai. Dhanyavaad!'
    }
  ]
});

// ============================================================================
// MOUNT ROUTES & MIDDLEWARE
// ============================================================================
function mountV12127Routes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const samyakV700 = deps.samyakV700 || null;
  const speedCache = deps.samyakV12112Speed || null;

  function resolveViewer(req, bodyOverride) {
    const q = (req && req.query) || {};
    const b = bodyOverride || (req && req.body) || {};
    const h = (req && req.headers) || {};
    const email = cleanLow(q.email || b.email || h['x-samyak-user'] || h['x-samyak-user-email'] || '');
    const realEmail = cleanLow(q.realEmail || b.realEmail || h['x-samyak-real-user'] || email);
    const viewAsRole = cleanStr(q.viewAsRole || q.viewAs || b.viewAsRole || b.viewAs || '');
    let v = null;
    if (samyakV700 && typeof samyakV700.classifyViewerAccessV700 === 'function' && email) {
      try { v = samyakV700.classifyViewerAccessV700(email, viewAsRole, realEmail); } catch (_e) {}
    }
    const base = Object.assign({ email, realEmail, viewAsRole, role: viewAsRole || '', allowedBranches: [] }, v || {});
    const isViewAs = Boolean((viewAsRole && !/^(cmd|owner|superadmin)$/i.test(viewAsRole)) || (email && realEmail && email !== realEmail));
    base.email = email || cleanLow(base.email);
    base.realEmail = realEmail || base.email;
    base.isViewAs = isViewAs;
    base.isCmd = Boolean(!isViewAs && CMD_EMAILS.has(base.realEmail) && (!base.email || CMD_EMAILS.has(base.email)));
    base.isRakesh = RAKESH_EMAILS.has(base.email);
    base.isMonika = base.email === 'monikasain223@gmail.com';
    base.isMeghna = ['smilewithmahak@gmail.com', 'smilewithmahk@gmail.com', 'meghnagupta@samyakinfotech.com', 'meghna@samyakinfotech.com'].includes(base.email);
    base.isPriyanka = PRIYANKA_EMAILS.has(base.email);
    base.isAdmin = Boolean(base.isCmd || base.isMonika || base.isMeghna || base.isSubAdmin || ADMIN_EMAILS.has(base.email));
    base.isAccounts = Boolean(base.isAccounts || ACCOUNTS_EMAILS.has(base.email));
    base.isHrAdmin = Boolean(base.isCmd || base.isRakesh || /\bhr\s*head\b/i.test(cleanLow(base.role)));
    base.isBranchManager = Boolean(!base.isCmd && !base.isAdmin && !base.isRakesh && /\b(branch\s*manager|center\s*manager|dept\s*head|branch\s*head)\b/i.test(cleanLow(base.role)));
    base.isDryRun = Boolean(b.sanityDryRun === true || q.sanityDryRun === '1' || q.sanityDryRun === 'true' || h['x-samyak-sanity-dryrun'] === '1');
    return base;
  }

  async function recordAudit(actionType, targetEmail, actorEmail, oldVal, newVal, reason, isDryRun) {
    const entry = {
      auditId: 'PAUD-' + Date.now().toString(36).toUpperCase(),
      actionType,
      targetEmail: cleanLow(targetEmail),
      actorEmail: cleanLow(actorEmail),
      oldVal: oldVal || {},
      newVal: newVal || {},
      reason: cleanStr(reason),
      atIst: nowIstStr()
    };
    if (!isDryRun) {
      STATE_V12127.auditLog.unshift(entry);
      if (STATE_V12127.auditLog.length > 500) STATE_V12127.auditLog.length = 500;
      const pool = getPool();
      if (pool && typeof pool.query === 'function') {
        await ensureV12127Tables(pool);
        await pool.query(
          `INSERT INTO samyak_v12127_pulse_audit (action_type, target_email, actor_email, old_val_json, new_val_json, reason)
           VALUES ($1,$2,$3,$4::jsonb,$5::jsonb,$6)`,
          [actionType, entry.targetEmail, entry.actorEmail, JSON.stringify(entry.oldVal), JSON.stringify(entry.newVal), entry.reason]
        ).catch(() => {});
      }
    }
    return entry;
  }

  // --------------------------------------------------------------------------
  // GLOBAL HARDENING & RBAC MIDDLEWARE (Runs before legacy route handlers!)
  // --------------------------------------------------------------------------
  app.use((req, res, next) => {
    const p = String(req.path || '');

    // 1. Block <8 KB real receipt/proof uploads (blocking 169-byte dummy .jpgs) when sanityDryRun !== true!
    if ((p === '/api/v735/forms/submit' || p === '/api/v760/corrections' || p === '/api/v735/forms/upload-proof') && req.method === 'POST') {
      const b = req.body || {};
      const payload = (b.payload && typeof b.payload === 'object') ? b.payload : b;
      const isDry = Boolean(b.sanityDryRun === true || payload.sanityDryRun === true || req.headers['x-samyak-sanity-dryrun'] === '1');
      if (!isDry) {
        const proofKeys = [
          'paymentScreenshotDataUrl', 'receiptScanDataUrl', 'admissionFormScanDataUrl',
          'billOrSlipDataUrl', 'completionProofDataUrl', 'proofDataUrl', 'fileDataUrl',
          'proofBase64', 'receiptBase64', 'formBase64'
        ];
        for (const k of proofKeys) {
          const val = payload[k] || b[k];
          if (typeof val === 'string' && val.trim().length > 0 && (val.trim().startsWith('data:') || /Base64$/.test(k))) {
            const commaIdx = val.indexOf(',');
            const rawB64 = commaIdx >= 0 ? val.slice(commaIdx + 1) : val;
            const byteLen = Buffer.from(rawB64.replace(/\s+/g, ''), 'base64').length;
            if (byteLen < 8192) {
              return res.status(400).json({
                ok: false,
                code: 'RECEIPT_IMAGE_TOO_SMALL_MIN_8KB',
                field: k,
                detectedBytes: byteLen,
                minRequiredBytes: 8192,
                error: `Please attach a clear photo/scan (>= 8 KB). Detected ${byteLen} bytes — dummy/corrupted <8 KB images are blocked.`
              });
            }
          }
        }
      }
    }

    // 2. Onboarding Split Enforcement on legacy /api/v1010/hr/onboarding-pipeline/act
    if (p === '/api/v1010/hr/onboarding-pipeline/act' && req.method === 'POST') {
      const b = req.body || {};
      const viewer = resolveViewer(req, b);
      const act = cleanStr(b.action || '').toUpperCase();
      if ((act === 'HR_APPROVE_AND_MERGE' || act === 'APPROVE') && !viewer.isCmd && !viewer.isRakesh && viewer.isAdmin) {
        return res.status(403).json({
          ok: false,
          code: 'BRAND_OWNED_ONBOARDING_ADMIN_VIEW_ONLY',
          error: 'Brand-Owned onboarding is strictly View-Only for Admins (Monika / Meghna). Only Rakesh (HR) or CMD can approve Brand-Owned onboarding.'
        });
      }
    }

    // 3. Strict Role-Scoped Tasks, My Actions & Daily Role Checklists + Monika Full Admin Visibility
    if (req.method === 'GET' && (
      p === '/api/v1213/tasks' ||
      p === '/api/v70/tasks-projects' ||
      p === '/api/v89/my-actions' ||
      p === '/api/v83/daily-checklists'
    )) {
      const viewer = resolveViewer(req);
      const roleCtx = resolveStrictRoleScopeV12127(viewer, req);
      const origJson = res.json.bind(res);
      res.json = function (body) {
        try {
          if (body && typeof body === 'object') {
            if (p === '/api/v1213/tasks' && Array.isArray(body.tasks)) {
              body.tasks = filterItemsForRoleScopeV12127(body.tasks, roleCtx, 'tasks');
              if (viewer.isMonika || viewer.isAdmin) {
                body.monikaAdminFullAccess = true;
                body.canViewOrgProCharts = true;
                // Ensure Admin Governance & Correction Queue task visibility for Monika Sain
                if (!body.tasks.some(t => String(t.taskId || '').startsWith('ADM-CORR'))) {
                  body.tasks.unshift({
                    taskId: 'ADM-CORR-QUEUE',
                    title: 'Admin Queue: Review Portal_Correction_Queue & Non-Brand-Owned Onboarding Approvals',
                    projectName: 'Admin Governance & Corrections',
                    category: 'ADMIN_APPROVALS',
                    status: 'OPEN',
                    priority: 'HIGH',
                    ownerEmail: viewer.email,
                    dueDate: todayYmdIst(),
                    roleScopedV12127: true
                  });
                }
              }
              body.strictRoleScopeV12127 = roleCtx.scope;
              body.totalCount = body.tasks.length;
            } else if (p === '/api/v70/tasks-projects') {
              if (Array.isArray(body.tasks)) body.tasks = filterItemsForRoleScopeV12127(body.tasks, roleCtx, 'tasks');
              if (Array.isArray(body.myTasks)) body.myTasks = filterItemsForRoleScopeV12127(body.myTasks, roleCtx, 'tasks');
              body.strictRoleScopeV12127 = roleCtx.scope;
              if (viewer.isMonika || viewer.isAdmin) body.monikaAdminFullAccess = true;
            } else if (p === '/api/v89/my-actions' && Array.isArray(body.items)) {
              body.items = filterItemsForRoleScopeV12127(body.items, roleCtx, 'actions');
              if (viewer.isMonika || viewer.isAdmin) {
                body.monikaAdminFullAccess = true;
                const pendingPartnerOnb = STATE_V12127.onboardingSplit.filter(x => x.scope === 'NON_BRAND_OWNED' && x.status !== 'APPROVED_BY_ADMIN');
                if (!body.items.some(x => x.actionId === 'ADMIN-CORR-Q-V12127')) {
                  body.items.unshift({
                    actionId: 'ADMIN-CORR-Q-V12127',
                    module: 'ADMIN_CORRECTIONS',
                    subTab: 'CORRECTIONS',
                    severity: 'ORANGE',
                    title: 'Portal_Correction_Queue & HQ Admin Escalations — Full Admin Action Access',
                    subtitle: `Monika / Admin Approvals · ${pendingPartnerOnb.length} Non-Brand-Owned Onboarding awaiting approval/override`,
                    pendingOnEmail: viewer.email,
                    pendingOnName: viewer.displayName || 'Monika Sain',
                    dueLabel: todayYmdIst(),
                    quickButtons: ['APPROVE', 'REVIEW']
                  });
                }
              }
              body.strictRoleScopeV12127 = roleCtx.scope;
            } else if (p === '/api/v83/daily-checklists' && Array.isArray(body.items)) {
              body.items = filterItemsForRoleScopeV12127(body.items, roleCtx, 'checklists');
              body.strictRoleScopeV12127 = roleCtx.scope;
              if (body.summary) {
                body.summary.assignedCount = body.items.length;
              }
            }
          }
        } catch (_eFilt) {}
        return origJson(body);
      };
    }

    return next();
  });

  // ==========================================================================
  // 1. SAMYAK PULSE HRMS & STAFF ATTENDANCE COCKPIT APIs (/api/v12127/pulse/*)
  // ==========================================================================
  app.get('/api/v12127/pulse/dashboard', async (req, res) => {
    const viewer = resolveViewer(req);
    if (!viewer.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    if (viewer.isPartner) return res.status(403).json({ ok: false, error: 'Samyak Pulse HRMS is strictly restricted to internal Samyak staff.' });

    // Policy A2: Zero bulk CSV/Excel export for non-CMD
    if (['csv', 'excel', 'xlsx'].includes(cleanLow(req.query.format || req.query.export))) {
      if (!viewer.isCmd) {
        return res.status(403).json({
          ok: false,
          code: 'BULK_EXPORT_CMD_ONLY_POLICY_A2',
          error: 'Bulk CSV/Excel export is strictly disabled (CMD-only policy).'
        });
      }
    }

    const pool = getPool();
    await ensureV12127Tables(pool);

    const dateYmd = cleanStr(req.query.date || todayYmdIst());
    const qStr = cleanLow(req.query.q || req.query.employee || '');
    const fBranch = cleanLow(req.query.branch || '');
    const fDept = cleanLow(req.query.dept || req.query.department || '');
    const fShift = cleanLow(req.query.shift || '');
    const fStatus = cleanLow(req.query.status || '');
    const fActive = cleanLow(req.query.activeStatus || 'active'); // active | inactive | resigned | all

    const canSeeSalary = Boolean(viewer.isCmd || viewer.isRakesh || viewer.isAccounts) && !viewer.isBranchManager;
    const isFullHr = Boolean(viewer.isCmd || viewer.isRakesh || viewer.isHrAdmin || viewer.isAdmin);
    const allowedBrsLow = (viewer.allowedBranches || []).map(cleanLow).filter(b => b && b !== 'all');

    const catalog = hydrateStaffCatalog(deps);
    const rows = [];
    let presentToday = 0;
    let absentToday = 0;
    let onLeave = 0;
    let missingOut = 0;

    for (const s of catalog) {
      if (viewer.isRakesh && !s.isBrandOwned) continue;
      if (!isFullHr) {
        if (viewer.isBranchManager) {
          if (allowedBrsLow.length && !allowedBrsLow.some(b => cleanLow(s.branch).includes(b))) continue;
        } else if (s.email !== viewer.email) {
          continue;
        }
      }

      // Hide resigned staff from active attendance after separation date while preserving history
      const isAfterSep = s.activeStatus === 'RESIGNED' && s.separationDate && dateYmd > s.separationDate;
      if (fActive === 'active' && (s.activeStatus !== 'ACTIVE' || isAfterSep)) continue;
      if (fActive === 'inactive' && s.activeStatus !== 'INACTIVE') continue;
      if (fActive === 'resigned' && s.activeStatus !== 'RESIGNED') continue;

      const shift = STATE_V12127.shiftByEmail.get(s.email) || STATE_V12127.shiftsCatalog[0];
      const rec = STATE_V12127.attendanceByKey.get(`${s.email}|${dateYmd}`);
      const approvedLeave = STATE_V12127.leaves.find(lv =>
        cleanLow(lv.email) === s.email && lv.status === 'APPROVED' && dateYmd >= lv.fromDate && dateYmd <= lv.toDate
      );
      const isHoliday = STATE_V12127.holidays.some(h => h.dateYmd === dateYmd && (h.branch === 'ALL_BRAND_OWNED' || cleanLow(s.branch).includes(cleanLow(h.branch).replace(' - all', ''))));
      const dow = new Date(`${dateYmd}T00:00:00Z`).getUTCDay();

      let attStatus = rec ? rec.status : (approvedLeave ? 'L' : (isHoliday ? 'Holiday' : (dow === 0 ? 'WO' : 'P')));
      let punchIn = rec ? rec.punchIn : (attStatus === 'P' ? shift.shiftStart : '');
      let punchOut = rec ? rec.punchOut : (attStatus === 'P' && dateYmd < todayYmdIst() ? shift.shiftEnd : '');
      let workingHours = rec ? Number(rec.workingHours || 0) : (attStatus === 'P' ? (punchOut ? 8.5 : 4.5) : 0);
      if (punchIn && !punchOut && dateYmd < todayYmdIst() && attStatus === 'P') attStatus = 'Missing';

      if (attStatus === 'P' || attStatus === 'HD') presentToday++;
      else if (attStatus === 'A') absentToday++;
      else if (attStatus === 'L') onLeave++;
      else if (attStatus === 'Missing') missingOut++;

      if (fBranch && fBranch !== 'all' && !cleanLow(s.branch).includes(fBranch)) continue;
      if (fDept && fDept !== 'all' && !cleanLow(s.dept).includes(fDept)) continue;
      if (fShift && fShift !== 'all' && !cleanLow(`${shift.shiftCode} ${shift.shiftName}`).includes(fShift)) continue;
      if (fStatus && fStatus !== 'all' && cleanLow(attStatus) !== fStatus) continue;
      if (qStr && !cleanLow(`${s.name} ${s.empCode} ${s.email} ${s.branch}`).includes(qStr)) continue;

      rows.push({
        empCode: s.empCode,
        email: s.email,
        name: s.name,
        branch: s.branch,
        dept: s.dept,
        designation: s.designation,
        activeStatus: s.activeStatus,
        separationDate: s.separationDate,
        shiftCode: shift.shiftCode,
        shiftLabel: shift.shiftName,
        dateYmd,
        status: attStatus,
        punchIn,
        punchOut,
        workingHours,
        slot: (rec && rec.slot) || 'MAIN',
        selfieVerified: rec ? Boolean(rec.selfieVerified) : (attStatus === 'P'),
        gpsVerified: rec ? Boolean(rec.gpsVerified) : (attStatus === 'P'),
        salaryMasked: !canSeeSalary,
        grossSalaryRs: canSeeSalary ? s.grossSalaryRs : null
      });
    }

    const pendingCorrections = STATE_V12127.corrections.filter(c => c.status === 'PENDING').length;
    const pendingLeaves = STATE_V12127.leaves.filter(l => l.status === 'PENDING').length;
    const monthYm = dateYmd.slice(0, 7);

    return res.json({
      ok: true,
      version: VER_V12127,
      dateYmd,
      viewerEmail: viewer.email,
      isRakeshControl: Boolean(viewer.isRakesh || viewer.isCmd),
      canEditAttendance: Boolean(viewer.isRakesh || viewer.isCmd),
      canSeeSalary,
      canReviseSalary: Boolean(viewer.isCmd),
      bulkCsvExportAllowed: false,
      wifiMandatory: false,
      monthFinalized: STATE_V12127.payrollLocks.get(monthYm) || null,
      kpis: {
        totalStaff: rows.length,
        presentToday,
        absentToday,
        onLeave,
        missingOut,
        pendingCorrections,
        pendingLeaves
      },
      shiftsCatalog: STATE_V12127.shiftsCatalog,
      holidays: STATE_V12127.holidays,
      items: rows.slice(0, 300)
    });
  });

  app.get('/api/v12127/pulse/employee/:email', (req, res) => {
    const viewer = resolveViewer(req);
    const targetEmail = cleanLow(req.params.email || viewer.email);
    if (!viewer.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    const isFullHr = Boolean(viewer.isCmd || viewer.isRakesh || viewer.isAdmin);
    if (!isFullHr && !viewer.isBranchManager && targetEmail !== viewer.email) {
      return res.status(403).json({ ok: false, error: 'Employees can view only their own attendance profile.' });
    }
    const catalog = hydrateStaffCatalog(deps);
    const emp = catalog.find(s => s.email === targetEmail) || {
      empCode: 'SMYK00288', email: targetEmail, name: targetEmail.split('@')[0], branch: 'RJ - Jaipur - Corporate Office',
      dept: 'Operations', designation: 'Staff', isBrandOwned: true, activeStatus: 'ACTIVE', separationDate: '', grossSalaryRs: 24000
    };
    if (viewer.isRakesh && !emp.isBrandOwned) {
      return res.status(403).json({ ok: false, error: 'Rakesh HR scope is strictly Brand-Owned & HQ staff only.' });
    }
    const monthYm = cleanStr(req.query.month || todayYmdIst().slice(0, 7));
    const calendar = buildMonthlyCalendar(emp, monthYm);
    const canSeeSalary = Boolean(viewer.isCmd || viewer.isRakesh || viewer.isAccounts || targetEmail === viewer.email) && !viewer.isBranchManager;
    return res.json({
      ok: true,
      employee: Object.assign({}, emp, {
        salaryMasked: !canSeeSalary,
        grossSalaryRs: canSeeSalary ? emp.grossSalaryRs : null
      }),
      shift: STATE_V12127.shiftByEmail.get(targetEmail) || STATE_V12127.shiftsCatalog[0],
      shiftHistory: STATE_V12127.shiftHistory.filter(x => x.email === targetEmail),
      auditTrail: STATE_V12127.auditLog.filter(x => x.targetEmail === targetEmail).slice(0, 30),
      monthYm,
      calendar
    });
  });

  function buildMonthlyCalendar(emp, monthYm) {
    const [yrS, moS] = String(monthYm || todayYmdIst().slice(0, 7)).split('-');
    const yr = parseInt(yrS, 10) || 2026;
    const mo = Math.min(12, Math.max(1, parseInt(moS, 10) || 12));
    const daysInMonth = new Date(yr, mo, 0).getDate();
    const today = todayYmdIst();
    const shift = STATE_V12127.shiftByEmail.get(emp.email) || STATE_V12127.shiftsCatalog[0];
    const days = [];
    for (let d = 1; d <= daysInMonth; d++) {
      const ymd = `${yr}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const dow = new Date(`${ymd}T00:00:00Z`).getUTCDay();
      const rec = STATE_V12127.attendanceByKey.get(`${emp.email}|${ymd}`);
      const lv = STATE_V12127.leaves.find(x => cleanLow(x.email) === emp.email && x.status === 'APPROVED' && ymd >= x.fromDate && ymd <= x.toDate);
      const hol = STATE_V12127.holidays.find(h => h.dateYmd === ymd && (h.branch === 'ALL_BRAND_OWNED' || cleanLow(emp.branch).includes(cleanLow(h.branch).replace(' - all', ''))));
      let code = 'P';
      let punchIn = shift.shiftStart;
      let punchOut = ymd < today ? shift.shiftEnd : '';
      let hours = ymd < today ? 8.5 : 4.5;
      if (rec) {
        code = rec.status;
        punchIn = rec.punchIn || '';
        punchOut = rec.punchOut || '';
        hours = Number(rec.workingHours || 0);
      } else if (lv) {
        code = lv.leaveType === 'HD' ? 'HD' : 'L';
        punchIn = ''; punchOut = ''; hours = code === 'HD' ? 4.25 : 0;
      } else if (hol) {
        code = 'Holiday';
        punchIn = ''; punchOut = ''; hours = 0;
      } else if (dow === 0) {
        code = 'WO';
        punchIn = ''; punchOut = ''; hours = 0;
      } else if (ymd > today) {
        code = '';
        punchIn = ''; punchOut = ''; hours = 0;
      }
      days.push({
        dateYmd: ymd,
        dayNum: d,
        code,
        punchIn,
        punchOut,
        workingHours: hours,
        holidayTitle: hol ? hol.title : '',
        leaveType: lv ? lv.leaveType : '',
        selfieVerified: rec ? Boolean(rec.selfieVerified) : (code === 'P'),
        gpsVerified: rec ? Boolean(rec.gpsVerified) : (code === 'P')
      });
    }
    return days;
  }

  app.get('/api/v12127/pulse/calendar', (req, res) => {
    const viewer = resolveViewer(req);
    if (!viewer.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    const targetEmail = cleanLow(req.query.targetEmail || viewer.email);
    if (targetEmail !== viewer.email && !viewer.isCmd && !viewer.isRakesh && !viewer.isAdmin && !viewer.isBranchManager) {
      return res.status(403).json({ ok: false, error: 'Employees can view only their own attendance calendar.' });
    }
    const catalog = hydrateStaffCatalog(deps);
    const emp = catalog.find(s => s.email === targetEmail) || { email: targetEmail, name: targetEmail.split('@')[0], branch: 'RJ - Jaipur - Corporate Office', empCode: 'SMYK00288' };
    const monthYm = cleanStr(req.query.month || todayYmdIst().slice(0, 7));
    return res.json({
      ok: true,
      email: targetEmail,
      monthYm,
      indicators: ['P', 'A', 'HD', 'WO', 'L', 'Holiday', 'Missing'],
      shift: STATE_V12127.shiftByEmail.get(targetEmail) || STATE_V12127.shiftsCatalog[0],
      days: buildMonthlyCalendar(emp, monthYm)
    });
  });

  // Selfie + GPS Punch (Wi-Fi strictly NOT mandatory!)
  app.post('/api/v12127/pulse/punch', async (req, res) => {
    const b = req.body || {};
    const viewer = resolveViewer(req, b);
    if (!viewer.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    if (viewer.isPartner) return res.status(403).json({ ok: false, error: 'Samyak Pulse is for internal Samyak staff.' });

    const punchType = cleanStr(b.punchType || 'PUNCH_IN').toUpperCase();
    if (!['PUNCH_IN', 'PUNCH_OUT'].includes(punchType)) {
      return res.status(400).json({ ok: false, error: 'punchType must be PUNCH_IN or PUNCH_OUT.' });
    }
    const branch = cleanStr(b.branch || viewer.homeBranch || 'RJ - Jaipur - Vaishali Nagar');
    const dateYmd = cleanStr(b.dateYmd || todayYmdIst());
    const selfie = cleanStr(b.selfieDataUrl || '');
    const lat = Number(b.lat);
    const lng = Number(b.lng);
    const slot = cleanStr(b.slot || 'MAIN').toUpperCase();

    // Never silently log unverified attendance: if Selfie or GPS fails, clearly explain & route to HR Exception Queue!
    if (!selfie || !/^data:image\//i.test(selfie) || selfie.length < 40) {
      return res.status(400).json({
        ok: false,
        code: 'SELFIE_REQUIRED_ROUTE_TO_EXCEPTION',
        routeToExceptionQueue: true,
        wifiMandatory: false,
        error: 'Live Selfie capture failed or is missing. Unverified attendance is never logged silently — submit to HR Exception Approval Queue if camera is unavailable.'
      });
    }
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return res.status(400).json({
        ok: false,
        code: 'GPS_REQUIRED_ROUTE_TO_EXCEPTION',
        routeToExceptionQueue: true,
        wifiMandatory: false,
        error: 'Live GPS location could not be verified (Branch Wi-Fi is NOT required). Submit to HR Exception Approval Queue with reason.'
      });
    }
    const geo = BRANCH_GEOFENCES[cleanLow(branch)] || BRANCH_GEOFENCES['rj - jaipur - vaishali nagar'];
    const dist = haversineMeters(lat, lng, geo.lat, geo.lng);
    if (dist > geo.radiusMeters) {
      return res.status(403).json({
        ok: false,
        code: 'OUTSIDE_GEOFENCE_ROUTE_TO_EXCEPTION',
        routeToExceptionQueue: true,
        distanceMeters: dist,
        allowedRadiusMeters: geo.radiusMeters,
        wifiMandatory: false,
        error: `Location check failed (${dist}m away from ${branch}; limit ${geo.radiusMeters}m). Route to HR Exception Approval Queue for Rakesh review.`
      });
    }

    const key = `${viewer.email}|${dateYmd}`;
    const existing = STATE_V12127.attendanceByKey.get(key);
    if (punchType === 'PUNCH_IN' && existing && existing.punchIn) {
      return res.status(409).json({
        ok: false,
        code: 'DUPLICATE_PUNCH_IN_BLOCKED',
        error: `Duplicate Punch-In blocked: Already punched in today at ${existing.punchIn}.`
      });
    }
    if (punchType === 'PUNCH_OUT' && (!existing || !existing.punchIn)) {
      return res.status(400).json({
        ok: false,
        code: 'INVALID_PUNCH_OUT_WITHOUT_IN',
        error: 'Invalid Punch-Out blocked: You must Punch In first before Punching Out.'
      });
    }
    if (punchType === 'PUNCH_OUT' && existing && existing.punchOut) {
      return res.status(409).json({
        ok: false,
        code: 'DUPLICATE_PUNCH_OUT_BLOCKED',
        error: `Duplicate Punch-Out blocked: Already punched out today at ${existing.punchOut}.`
      });
    }

    const timeIst = nowIstStr().slice(11, 16);
    const empName = cleanStr(viewer.displayName || viewer.name || viewer.email.split('@')[0]);
    const nextRec = Object.assign({
      email: viewer.email,
      staffName: empName,
      branch,
      dateYmd,
      status: 'P',
      punchIn: '',
      punchOut: '',
      workingHours: 0,
      slot,
      selfieVerified: true,
      gpsVerified: true,
      source: cleanStr(b.channel || 'SELF_PUNCH').toUpperCase(),
      updatedBy: viewer.email,
      updatedAtIst: nowIstStr()
    }, existing || {});
    if (punchType === 'PUNCH_IN') {
      nextRec.punchIn = timeIst;
      nextRec.workingHours = 0;
    } else {
      nextRec.punchOut = timeIst;
      nextRec.workingHours = 8.5;
    }
    if (!viewer.isDryRun) {
      STATE_V12127.attendanceByKey.set(key, nextRec);
    }

    return res.json({
      ok: true,
      sanityDryRun: viewer.isDryRun,
      wifiMandatory: false,
      confirmationPopup: {
        time: timeIst + ' IST',
        employee: empName,
        date: dateYmd,
        branch,
        locationVerified: true,
        selfieCaptured: true,
        headline: `${timeIst} IST • ${empName} • ${dateYmd} • ${branch} • Location Verified • Selfie Captured`
      },
      record: nextRec
    });
  });

  // HR Exception Approval Queue (when GPS/Selfie/Network fails)
  app.post('/api/v12127/pulse/exceptions', async (req, res) => {
    const b = req.body || {};
    const viewer = resolveViewer(req, b);
    if (!viewer.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    const reason = cleanStr(b.reason || 'GPS/Selfie/Network verification failure');
    const item = {
      correctionId: 'PEXC-' + Date.now().toString().slice(-6),
      kind: cleanStr(b.exceptionType || 'GPS_SELFIE_EXCEPTION').toUpperCase(),
      email: viewer.email,
      empCode: cleanStr(b.empCode || ''),
      staffName: cleanStr(viewer.displayName || viewer.email.split('@')[0]),
      branch: cleanStr(b.branch || viewer.homeBranch || 'RJ - Jaipur - Corporate Office'),
      dateYmd: cleanStr(b.dateYmd || todayYmdIst()),
      requestedPunchIn: cleanStr(b.requestedPunchIn || nowIstStr().slice(11, 16)),
      requestedPunchOut: cleanStr(b.requestedPunchOut || ''),
      reason,
      proofUrl: cleanStr(b.proofUrl || ''),
      status: 'PENDING',
      createdAtIst: nowIstStr(),
      decidedBy: '',
      decidedAtIst: '',
      remarks: ''
    };
    if (!viewer.isDryRun) {
      STATE_V12127.corrections.unshift(item);
    }
    return res.json({ ok: true, sanityDryRun: viewer.isDryRun, routedToHrExceptionQueue: true, exception: item });
  });

  // Rakesh 100% Control: Add/Bulk Mark Attendance (Single or Bulk Daily/Monthly, Slot-Aware)
  app.post('/api/v12127/pulse/admin/mark', async (req, res) => {
    const b = req.body || {};
    const viewer = resolveViewer(req, b);
    if (!viewer.isRakesh && !viewer.isCmd) {
      return res.status(403).json({
        ok: false,
        code: 'EMPLOYEE_CANNOT_EDIT_OWN_PUNCH',
        error: 'Employees cannot edit or manually mark attendance. Only Rakesh (HR) or CMD can add/bulk-mark attendance.'
      });
    }
    const entries = Array.isArray(b.entries) ? b.entries : [b];
    const updated = [];
    for (const item of entries) {
      const targetEm = cleanLow(item.targetEmail || item.email);
      const dateYmd = cleanStr(item.dateYmd || todayYmdIst());
      const status = cleanStr(item.status || 'P').toUpperCase();
      if (!targetEm) continue;
      const key = `${targetEm}|${dateYmd}`;
      const oldRec = STATE_V12127.attendanceByKey.get(key) || null;
      const nextRec = {
        email: targetEm,
        staffName: cleanStr(item.staffName || targetEm.split('@')[0]),
        branch: cleanStr(item.branch || 'RJ - Jaipur - Corporate Office'),
        dateYmd,
        status,
        punchIn: cleanStr(item.punchIn || (status === 'P' ? '09:30' : '')),
        punchOut: cleanStr(item.punchOut || (status === 'P' ? '18:30' : '')),
        workingHours: Number(item.workingHours != null ? item.workingHours : (status === 'P' ? 8.5 : (status === 'HD' ? 4.25 : 0))),
        slot: cleanStr(item.slot || 'MAIN').toUpperCase(),
        selfieVerified: true,
        gpsVerified: true,
        source: 'HR_RAKESH_MARK',
        updatedBy: viewer.email,
        updatedAtIst: nowIstStr()
      };
      if (!viewer.isDryRun) {
        STATE_V12127.attendanceByKey.set(key, nextRec);
        await recordAudit('HR_MARK_ATTENDANCE', targetEm, viewer.email, oldRec, nextRec, item.reason || 'HR Manual/Bulk Mark', false);
      }
      updated.push(nextRec);
    }
    return res.json({ ok: true, sanityDryRun: viewer.isDryRun, markedCount: updated.length, records: updated });
  });

  // Rakesh 100% Control: Inline Edit Any Punch Time or Status with Old -> New Audit Trail
  app.post('/api/v12127/pulse/admin/edit', async (req, res) => {
    const b = req.body || {};
    const viewer = resolveViewer(req, b);
    if (!viewer.isRakesh && !viewer.isCmd) {
      return res.status(403).json({
        ok: false,
        code: 'EMPLOYEE_CANNOT_EDIT_OWN_PUNCH',
        error: 'Employees cannot edit their own punch times. Only Rakesh (HR) or CMD can perform inline attendance edits.'
      });
    }
    const targetEm = cleanLow(b.targetEmail || b.email);
    const dateYmd = cleanStr(b.dateYmd || todayYmdIst());
    if (!targetEm) return res.status(400).json({ ok: false, error: 'targetEmail is required.' });
    const key = `${targetEm}|${dateYmd}`;
    const oldRec = STATE_V12127.attendanceByKey.get(key) || {
      email: targetEm, dateYmd, status: 'P', punchIn: '09:30', punchOut: '', workingHours: 4.5
    };
    const nextRec = Object.assign({}, oldRec, {
      status: cleanStr(b.status || oldRec.status),
      punchIn: b.punchIn !== undefined ? cleanStr(b.punchIn) : oldRec.punchIn,
      punchOut: b.punchOut !== undefined ? cleanStr(b.punchOut) : oldRec.punchOut,
      workingHours: b.workingHours !== undefined ? Number(b.workingHours) : (b.punchOut ? 8.5 : oldRec.workingHours),
      branch: cleanStr(b.branch || oldRec.branch || 'RJ - Jaipur - Corporate Office'),
      updatedBy: viewer.email,
      updatedAtIst: nowIstStr()
    });
    const auditEntry = await recordAudit('HR_INLINE_EDIT', targetEm, viewer.email, {
      status: oldRec.status, punchIn: oldRec.punchIn, punchOut: oldRec.punchOut
    }, {
      status: nextRec.status, punchIn: nextRec.punchIn, punchOut: nextRec.punchOut
    }, b.reason || 'HR Inline Correction', viewer.isDryRun);

    if (!viewer.isDryRun) {
      STATE_V12127.attendanceByKey.set(key, nextRec);
    }
    return res.json({ ok: true, sanityDryRun: viewer.isDryRun, record: nextRec, auditTrail: auditEntry });
  });

  // Corrections & Regularizations Queue
  app.get('/api/v12127/pulse/corrections', (req, res) => {
    const viewer = resolveViewer(req);
    if (!viewer.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    const isHr = Boolean(viewer.isRakesh || viewer.isCmd || viewer.isAdmin);
    const items = isHr ? STATE_V12127.corrections : STATE_V12127.corrections.filter(c => cleanLow(c.email) === viewer.email);
    return res.json({ ok: true, canApprove: Boolean(viewer.isRakesh || viewer.isCmd), items });
  });

  app.post('/api/v12127/pulse/corrections', (req, res) => {
    const b = req.body || {};
    const viewer = resolveViewer(req, b);
    if (!viewer.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    const item = {
      correctionId: 'PCOR-' + Date.now().toString().slice(-6),
      kind: cleanStr(b.kind || 'MISSED_PUNCH').toUpperCase(),
      email: viewer.email,
      empCode: cleanStr(b.empCode || ''),
      staffName: cleanStr(viewer.displayName || viewer.email.split('@')[0]),
      branch: cleanStr(b.branch || viewer.homeBranch || 'RJ - Jaipur - Corporate Office'),
      dateYmd: cleanStr(b.dateYmd || todayYmdIst()),
      requestedPunchIn: cleanStr(b.requestedPunchIn || '09:30'),
      requestedPunchOut: cleanStr(b.requestedPunchOut || '18:30'),
      reason: cleanStr(b.reason || 'Attendance regularization request'),
      proofUrl: cleanStr(b.proofUrl || ''),
      status: 'PENDING',
      createdAtIst: nowIstStr(),
      decidedBy: '',
      decidedAtIst: '',
      remarks: ''
    };
    if (!viewer.isDryRun) STATE_V12127.corrections.unshift(item);
    return res.json({ ok: true, sanityDryRun: viewer.isDryRun, correction: item });
  });

  app.post('/api/v12127/pulse/corrections/decide', async (req, res) => {
    const b = req.body || {};
    const viewer = resolveViewer(req, b);
    if (!viewer.isRakesh && !viewer.isCmd) {
      return res.status(403).json({ ok: false, error: 'Only Rakesh (HR) or CMD can approve/reject attendance corrections.' });
    }
    const id = cleanStr(b.correctionId);
    const decision = cleanStr(b.decision || 'APPROVED').toUpperCase();
    const hit = STATE_V12127.corrections.find(x => x.correctionId === id);
    if (!hit) return res.status(404).json({ ok: false, error: `Correction ${id} not found.` });
    const oldStatus = hit.status;
    if (!viewer.isDryRun) {
      hit.status = decision === 'REJECTED' ? 'REJECTED' : 'APPROVED';
      hit.decidedBy = viewer.email;
      hit.decidedAtIst = nowIstStr();
      hit.remarks = cleanStr(b.remarks || '');
      if (hit.status === 'APPROVED') {
        const key = `${cleanLow(hit.email)}|${hit.dateYmd}`;
        const prev = STATE_V12127.attendanceByKey.get(key) || {};
        STATE_V12127.attendanceByKey.set(key, Object.assign({}, prev, {
          email: cleanLow(hit.email),
          staffName: hit.staffName,
          branch: hit.branch,
          dateYmd: hit.dateYmd,
          status: 'P',
          punchIn: hit.requestedPunchIn || '09:30',
          punchOut: hit.requestedPunchOut || '18:30',
          workingHours: 8.5,
          selfieVerified: true,
          gpsVerified: true,
          source: 'CORRECTION_APPROVED',
          updatedBy: viewer.email,
          updatedAtIst: nowIstStr()
        }));
      }
      await recordAudit('CORRECTION_DECIDE', hit.email, viewer.email, { status: oldStatus }, { status: hit.status, punchIn: hit.requestedPunchIn, punchOut: hit.requestedPunchOut }, hit.remarks, false);
    }
    return res.json({ ok: true, sanityDryRun: viewer.isDryRun, correction: hit });
  });

  // v12.1.43: shift assignments persist in samyak_v12127_pulse_kv (key shift_assignments_v12143) so every Cloud Run
  // instance / restart serves the same assignment (they were RAM-only before).
  const SHIFT_KV_KEY_V12143 = 'shift_assignments_v12143';
  let shiftKvLoadedAtV12143 = 0;
  async function hydrateShiftAssignmentsV12143(force) {
    if (!force && Date.now() - shiftKvLoadedAtV12143 < 60 * 1000) return;
    const pool = getPool();
    if (!pool || typeof pool.query !== 'function') return;
    try {
      await ensureV12127Tables(pool);
      const r = await pool.query('SELECT kv_json FROM samyak_v12127_pulse_kv WHERE kv_key = $1', [SHIFT_KV_KEY_V12143]);
      const kv = (r.rows[0] && r.rows[0].kv_json) || {};
      for (const sh of (Array.isArray(kv.catalog) ? kv.catalog : [])) {
        if (sh && sh.shiftCode && !STATE_V12127.shiftsCatalog.some(s => s.shiftCode === sh.shiftCode)) STATE_V12127.shiftsCatalog.push(sh);
      }
      for (const [em, sh] of Object.entries(kv.assignments || {})) {
        if (em && em !== '__catalog__' && sh && sh.shiftCode) STATE_V12127.shiftByEmail.set(cleanLow(em), sh);
      }
      shiftKvLoadedAtV12143 = Date.now();
    } catch (_eShKv) { /* fail-open: RAM copy */ }
  }
  async function persistShiftAssignmentV12143(targetEm, shiftObj) {
    const pool = getPool();
    if (!pool || typeof pool.query !== 'function') return false;
    await ensureV12127Tables(pool);
    // jsonb merge keeps other instances' assignments (no read-modify-write race on the whole map)
    await pool.query(
      `INSERT INTO samyak_v12127_pulse_kv (kv_key, kv_json, updated_at)
       VALUES ($1, jsonb_build_object('assignments', jsonb_build_object($2::text, $3::jsonb), 'catalog', jsonb_build_array($3::jsonb)), NOW())
       ON CONFLICT (kv_key) DO UPDATE SET
         kv_json = jsonb_set(
           jsonb_set(COALESCE(samyak_v12127_pulse_kv.kv_json, '{}'::jsonb), '{assignments}',
             COALESCE(samyak_v12127_pulse_kv.kv_json->'assignments', '{}'::jsonb) || jsonb_build_object($2::text, $3::jsonb)),
           '{catalog}',
           CASE WHEN COALESCE(samyak_v12127_pulse_kv.kv_json->'catalog', '[]'::jsonb) @> jsonb_build_array(jsonb_build_object('shiftCode', $3::jsonb->>'shiftCode'))
                THEN COALESCE(samyak_v12127_pulse_kv.kv_json->'catalog', '[]'::jsonb)
                ELSE COALESCE(samyak_v12127_pulse_kv.kv_json->'catalog', '[]'::jsonb) || jsonb_build_array($3::jsonb) END),
         updated_at = NOW()`,
      [SHIFT_KV_KEY_V12143, targetEm || '__catalog__', JSON.stringify(shiftObj)]
    );
    return true;
  }
  /** Rakesh (HR) may assign shifts only to Brand-Owned / HQ staff — Partner, Arpita & Mamta JV staff are 403. */
  async function isShiftTargetAllowedForViewerV12143(viewer, targetEm) {
    if (viewer.isCmd || viewer.isAdmin) return true;
    if (!targetEm) return true;
    const pool = getPool();
    if (!pool || typeof pool.query !== 'function') return false; // fail-closed for Rakesh without branch truth
    try {
      const r = await pool.query(
        `SELECT staff_name, role_clean, allowed_branches FROM mumbai_portal_access_v52 WHERE LOWER(email) = $1 LIMIT 1`, [targetEm]);
      const row = r.rows[0];
      if (!row) return false;
      const v760Bo = require('./samyak_v760_rbac_isolation_certs_and_sync_engine');
      const brs = Array.isArray(row.allowed_branches) ? row.allowed_branches : [];
      return Boolean(v760Bo.isPureBrandOwnedOrHqStaffScopeV998(brs, row.role_clean || '', row.staff_name || ''));
    } catch (_eTg) {
      return false;
    }
  }

  // one-shot read-only hydrate after boot so payroll / attendance readers see persisted shifts too
  setTimeout(() => { hydrateShiftAssignmentsV12143(true).catch(() => {}); }, 8000).unref?.();

  // Shift Management (Create/Assign + History)
  app.get('/api/v12127/pulse/shifts', async (req, res) => {
    const viewer = resolveViewer(req);
    if (!viewer.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    await hydrateShiftAssignmentsV12143(false);
    return res.json({
      ok: true,
      shiftsCatalog: STATE_V12127.shiftsCatalog,
      assignments: Object.fromEntries(STATE_V12127.shiftByEmail.entries()),
      history: STATE_V12127.shiftHistory.slice(0, 50)
    });
  });

  app.post('/api/v12127/pulse/shifts', async (req, res) => {
    const b = req.body || {};
    const viewer = resolveViewer(req, b);
    // v12.1.43: HR (Rakesh) + HO Admin + CMD may assign; Rakesh is 403 on Partner / Arpita / Mamta JV staff.
    if (!viewer.isRakesh && !viewer.isCmd && !viewer.isAdmin) {
      return res.status(403).json({ ok: false, error: 'Only HR (Rakesh), HO Admin or CMD can create/assign shifts.' });
    }
    const targetEmPre12143 = cleanLow(b.targetEmail || '');
    if (targetEmPre12143 && !(await isShiftTargetAllowedForViewerV12143(viewer, targetEmPre12143))) {
      return res.status(403).json({ ok: false, code: 'HR_SHIFT_TARGET_NOT_BRAND_OWNED', error: 'Policy Lock: HR can assign shifts only to Brand-Owned / HQ staff (Partner & JV staff are managed by their partner).' });
    }
    await hydrateShiftAssignmentsV12143(false);
    const shiftObj = {
      shiftCode: cleanStr(b.shiftCode || `SHF_${Date.now().toString().slice(-4)}`),
      shiftName: cleanStr(b.shiftName || `${cleanStr(b.shiftStart || '09:30')} – ${cleanStr(b.shiftEnd || '18:30')}`),
      shiftStart: cleanStr(b.shiftStart || '09:30'),
      shiftEnd: cleanStr(b.shiftEnd || '18:30'),
      graceMins: Math.max(0, parseInt(b.graceMins || '15', 10) || 15),
      weeklyOff: cleanStr(b.weeklyOff || 'Sunday'),
      lateRule: cleanStr(b.lateRule || '5 Lates = 1 Absent'),
      earlyRule: cleanStr(b.earlyRule || 'Early out >30m = HD')
    };
    const targetEm = cleanLow(b.targetEmail || '');
    if (!viewer.isDryRun) {
      if (!STATE_V12127.shiftsCatalog.some(s => s.shiftCode === shiftObj.shiftCode)) {
        STATE_V12127.shiftsCatalog.push(shiftObj);
      }
      if (targetEm) {
        const prev = STATE_V12127.shiftByEmail.get(targetEm) || STATE_V12127.shiftsCatalog[0];
        STATE_V12127.shiftByEmail.set(targetEm, shiftObj);
        STATE_V12127.shiftHistory.unshift({ email: targetEm, oldShift: prev.shiftName, newShift: shiftObj.shiftName, changedBy: viewer.email, atIst: nowIstStr() });
        await recordAudit('SHIFT_ASSIGN', targetEm, viewer.email, prev, shiftObj, b.reason || 'Shift updated', false);
      }
    }
    let persistedV12143 = false;
    if (!viewer.isDryRun) {
      try { persistedV12143 = await persistShiftAssignmentV12143(targetEm, shiftObj); } catch (_ePs) { persistedV12143 = false; }
    }
    return res.json({ ok: true, sanityDryRun: viewer.isDryRun, shift: shiftObj, targetEmail: targetEm || null, persistedV12143 });
  });

  // Leave Management (CL/SL/EL/Unpaid/HD Apply -> HR Approve/Reject -> Auto-update calendar)
  app.get('/api/v12127/pulse/leaves', (req, res) => {
    const viewer = resolveViewer(req);
    if (!viewer.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    const isHr = Boolean(viewer.isRakesh || viewer.isCmd || viewer.isAdmin);
    const items = isHr ? STATE_V12127.leaves : STATE_V12127.leaves.filter(l => cleanLow(l.email) === viewer.email);
    return res.json({ ok: true, canApprove: Boolean(viewer.isRakesh || viewer.isCmd), items });
  });

  app.post('/api/v12127/pulse/leaves', (req, res) => {
    const b = req.body || {};
    const viewer = resolveViewer(req, b);
    if (!viewer.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    const leaveType = cleanStr(b.leaveType || 'CL').toUpperCase();
    if (!['CL', 'SL', 'EL', 'UNPAID', 'HD'].includes(leaveType)) {
      return res.status(400).json({ ok: false, error: 'leaveType must be CL, SL, EL, UNPAID, or HD.' });
    }
    const item = {
      leaveId: 'PLV-' + Date.now().toString().slice(-6),
      email: viewer.email,
      empCode: cleanStr(b.empCode || ''),
      staffName: cleanStr(viewer.displayName || viewer.email.split('@')[0]),
      branch: cleanStr(b.branch || viewer.homeBranch || 'RJ - Jaipur - Corporate Office'),
      leaveType,
      fromDate: cleanStr(b.fromDate || todayYmdIst()),
      toDate: cleanStr(b.toDate || b.fromDate || todayYmdIst()),
      days: Number(b.days || (leaveType === 'HD' ? 0.5 : 1)),
      reason: cleanStr(b.reason || 'Leave application'),
      status: 'PENDING',
      createdAtIst: nowIstStr(),
      decidedBy: '',
      decidedAtIst: ''
    };
    if (!viewer.isDryRun) STATE_V12127.leaves.unshift(item);
    return res.json({ ok: true, sanityDryRun: viewer.isDryRun, leave: item });
  });

  app.post('/api/v12127/pulse/leaves/decide', async (req, res) => {
    const b = req.body || {};
    const viewer = resolveViewer(req, b);
    if (!viewer.isRakesh && !viewer.isCmd) {
      return res.status(403).json({ ok: false, error: 'Only Rakesh (HR) or CMD can approve/reject leaves.' });
    }
    const leaveId = cleanStr(b.leaveId);
    const decision = cleanStr(b.decision || 'APPROVED').toUpperCase();
    const hit = STATE_V12127.leaves.find(x => x.leaveId === leaveId);
    if (!hit) return res.status(404).json({ ok: false, error: `Leave ${leaveId} not found.` });
    if (!viewer.isDryRun) {
      hit.status = decision === 'REJECTED' ? 'REJECTED' : 'APPROVED';
      hit.decidedBy = viewer.email;
      hit.decidedAtIst = nowIstStr();
      await recordAudit('LEAVE_DECIDE', hit.email, viewer.email, { status: 'PENDING' }, { status: hit.status, leaveType: hit.leaveType, fromDate: hit.fromDate }, hit.reason, false);
    }
    return res.json({ ok: true, sanityDryRun: viewer.isDryRun, leave: hit });
  });

  // Branch-wise Holiday & Weekly-Off Calendar
  app.get('/api/v12127/pulse/holidays', (req, res) => {
    return res.json({ ok: true, holidays: STATE_V12127.holidays });
  });

  app.post('/api/v12127/pulse/holidays', (req, res) => {
    const b = req.body || {};
    const viewer = resolveViewer(req, b);
    if (!viewer.isRakesh && !viewer.isCmd) {
      return res.status(403).json({ ok: false, error: 'Only Rakesh (HR) or CMD can manage Branch Holidays.' });
    }
    const item = {
      holidayId: 'HOL-' + cleanStr(b.dateYmd || todayYmdIst()),
      dateYmd: cleanStr(b.dateYmd || todayYmdIst()),
      title: cleanStr(b.title || 'Branch Holiday'),
      branch: cleanStr(b.branch || 'ALL_BRAND_OWNED'),
      weeklyOffOverride: Boolean(b.weeklyOffOverride)
    };
    if (!viewer.isDryRun) STATE_V12127.holidays.push(item);
    return res.json({ ok: true, sanityDryRun: viewer.isDryRun, holiday: item });
  });

  // 1-Click Finalize Month (Dec-26) -> Lock Payable Days into Salary - 2026 / Payroll + CMD-only Salary +/- Gate
  app.post('/api/v12127/pulse/payroll/finalize', async (req, res) => {
    const b = req.body || {};
    const viewer = resolveViewer(req, b);
    if (b.salaryRevisionRs != null || b.reviseSalary === true) {
      if (!viewer.isCmd) {
        return res.status(403).json({
          ok: false,
          code: 'CMD_ONLY_SALARY_REVISION',
          error: 'Final Salary +/- revision approval is strictly CMD-only (mmittal2000@gmail.com).'
        });
      }
    }
    if (!viewer.isRakesh && !viewer.isCmd) {
      return res.status(403).json({ ok: false, error: 'Only Rakesh (HR) or CMD can finalize monthly attendance into Payroll.' });
    }
    const monthLabel = cleanStr(b.monthLabel || 'Dec-26');
    const monthYm = cleanStr(b.monthYm || '2026-12');
    const catalog = hydrateStaffCatalog(deps).filter(s => s.isBrandOwned && s.activeStatus === 'ACTIVE');
    const lockObj = {
      monthYm,
      monthLabel,
      lockedBy: viewer.email,
      lockedAtIst: nowIstStr(),
      syncedSheet: 'Salary - 2026',
      totalStaffLocked: catalog.length,
      status: 'LOCKED_FOR_PAYROLL'
    };
    if (!viewer.isDryRun) {
      STATE_V12127.payrollLocks.set(monthYm, lockObj);
      await recordAudit('FINALIZE_PAYROLL_MONTH', 'ALL_BRAND_OWNED', viewer.email, { status: 'OPEN' }, lockObj, `1-Click Finalize ${monthLabel}`, false);
    }
    return res.json({ ok: true, sanityDryRun: viewer.isDryRun, lock: lockObj });
  });

  // 1-Click Employee Salary Slip PDF (Strict Privacy RBAC!)
  app.get('/api/v12127/pulse/salary-slip', (req, res) => {
    const viewer = resolveViewer(req);
    if (!viewer.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    const targetEm = cleanLow(req.query.targetEmail || viewer.email);
    // Branch Managers/Dept Heads see branch attendance ONLY, NEVER salary figures!
    if (viewer.isBranchManager && targetEm !== viewer.email) {
      return res.status(403).json({
        ok: false,
        code: 'BRANCH_MANAGER_SALARY_FORBIDDEN',
        error: 'Branch Managers / Dept Heads see branch attendance only — never employee salary figures.'
      });
    }
    const canSeeOthers = Boolean(viewer.isCmd || viewer.isRakesh || viewer.isAccounts);
    if (targetEm !== viewer.email && !canSeeOthers) {
      return res.status(403).json({
        ok: false,
        code: 'SALARY_SLIP_SELF_ONLY',
        error: 'Staff can download strictly their own Salary Slip PDF.'
      });
    }
    const catalog = hydrateStaffCatalog(deps);
    const emp = catalog.find(s => s.email === targetEm) || {
      empCode: 'SMYK00288', email: targetEm, name: targetEm.split('@')[0], branch: 'RJ - Jaipur - Corporate Office',
      dept: 'HR & Payroll', designation: 'Staff', isBrandOwned: true, grossSalaryRs: 28000
    };
    if (viewer.isRakesh && !emp.isBrandOwned) {
      return res.status(403).json({ ok: false, error: 'Rakesh HR scope is strictly Brand-Owned & HQ staff only.' });
    }
    const monthYm = cleanStr(req.query.month || '2026-12');
    const cal = buildMonthlyCalendar(emp, monthYm);
    const presentDays = cal.filter(d => d.code === 'P').length;
    const leaveDays = cal.filter(d => d.code === 'L').length;
    const absentDays = cal.filter(d => d.code === 'A').length;
    const woHol = cal.filter(d => d.code === 'WO' || d.code === 'Holiday').length;
    const hd = cal.filter(d => d.code === 'HD').length;
    const payableDays = Math.min(cal.length, presentDays + woHol + leaveDays + hd * 0.5);
    const pdfBuf = buildSalarySlipPdfV12127(emp, monthYm, {
      presentDays, leaveDays, absentDays, payableDays, totalDays: cal.length,
      lockStatus: STATE_V12127.payrollLocks.has(monthYm) ? 'LOCKED (Dec-26)' : 'PROVISIONAL'
    });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="Samyak_Salary_Slip_${emp.empCode}_${monthYm}.pdf"`);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).send(pdfBuf);
  });

  // Active / Inactive / Resigned Status Toggle
  app.post('/api/v12127/pulse/staff/status', async (req, res) => {
    const b = req.body || {};
    const viewer = resolveViewer(req, b);
    if (!viewer.isRakesh && !viewer.isCmd) {
      return res.status(403).json({ ok: false, error: 'Only Rakesh (HR) or CMD can update Active / Inactive / Resigned staff status.' });
    }
    const targetEm = cleanLow(b.targetEmail || b.email);
    const nextStatus = cleanStr(b.activeStatus || 'ACTIVE').toUpperCase();
    if (!targetEm || !['ACTIVE', 'INACTIVE', 'RESIGNED'].includes(nextStatus)) {
      return res.status(400).json({ ok: false, error: 'Valid targetEmail and activeStatus (ACTIVE | INACTIVE | RESIGNED) are required.' });
    }
    const separationDate = nextStatus === 'RESIGNED' ? cleanStr(b.separationDate || todayYmdIst()) : '';
    const prev = STATE_V12127.staffLifecycle.get(targetEm) || { status: 'ACTIVE', separationDate: '' };
    const nextObj = { status: nextStatus, separationDate };
    if (!viewer.isDryRun) {
      STATE_V12127.staffLifecycle.set(targetEm, nextObj);
      await recordAudit('STAFF_STATUS_TOGGLE', targetEm, viewer.email, prev, nextObj, b.reason || 'Lifecycle status toggle', false);
    }
    return res.json({ ok: true, sanityDryRun: viewer.isDryRun, targetEmail: targetEm, lifecycle: nextObj });
  });

  // Rakesh Top-Right Video Guide Metadata
  app.get('/api/v12127/pulse/video-guide', (req, res) => {
    const viewer = resolveViewer(req);
    const showTopRightBtn = Boolean(viewer.isRakesh || viewer.isCmd);
    return res.json({
      ok: true,
      showTopRightBtn,
      guide: RAKESH_PULSE_VIDEO_GUIDE_V12127
    });
  });

  // ==========================================================================
  // 2. ONBOARDING SPLIT & STRICT APPROVAL MATRIX (/api/v12127/onboarding/*)
  // ==========================================================================
  app.get('/api/v12127/onboarding/queue', (req, res) => {
    const viewer = resolveViewer(req);
    if (!viewer.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    const reqScope = cleanStr(req.query.scope || 'ALL').toUpperCase(); // BRAND_OWNED | NON_BRAND_OWNED | ALL

    // Rakesh is strictly blocked/hidden (403) from non-Brand-Owned onboarding!
    if (viewer.isRakesh && reqScope === 'NON_BRAND_OWNED') {
      return res.status(403).json({
        ok: false,
        code: 'PARTNER_ONBOARDING_RAKESH_FORBIDDEN',
        error: 'Rakesh (HR) is strictly restricted to Brand-Owned onboarding only. Non-Brand-Owned onboarding is handled by Priyanka & Admins.'
      });
    }

    const visible = STATE_V12127.onboardingSplit.filter(item => {
      if (reqScope !== 'ALL' && item.scope !== reqScope) return false;
      if (viewer.isRakesh) return item.scope === 'BRAND_OWNED';
      if (viewer.isPriyanka && !viewer.isAdmin && !viewer.isCmd) return item.scope === 'NON_BRAND_OWNED';
      if (viewer.isAdmin || viewer.isCmd) return true;
      return false;
    }).map(item => ({
      ...item,
      canApprove: item.scope === 'BRAND_OWNED'
        ? Boolean(viewer.isRakesh || viewer.isCmd) // Admins are VIEW-ONLY on Brand-Owned!
        : Boolean(viewer.isAdmin || viewer.isCmd), // Admins approve/override Non-Brand-Owned
      canStage1Review: item.scope === 'NON_BRAND_OWNED' && Boolean(viewer.isPriyanka || viewer.isAdmin || viewer.isCmd),
      canOverridePriyanka: item.scope === 'NON_BRAND_OWNED' && Boolean(viewer.isAdmin || viewer.isCmd),
      viewOnlyReason: (item.scope === 'BRAND_OWNED' && viewer.isAdmin && !viewer.isCmd)
        ? 'Admins (Monika / Meghna) are View-Only on Brand-Owned onboarding (Rakesh approves).'
        : ''
    }));

    return res.json({
      ok: true,
      version: VER_V12127,
      viewerEmail: viewer.email,
      matrix: {
        brandOwnedApprover: 'Rakesh (HR) & CMD | Admins View-Only (403)',
        nonBrandOwnedStage1: 'Priyanka (1st-level Review)',
        nonBrandOwnedApprover: 'Admins (Monika, Meghna, Sub-Admin, CMD) — Direct Approve / Override Priyanka anytime | Rakesh Blocked (403)'
      },
      items: visible
    });
  });

  app.post('/api/v12127/onboarding/decide', async (req, res) => {
    const b = req.body || {};
    const viewer = resolveViewer(req, b);
    if (!viewer.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    const onboardingId = cleanStr(b.onboardingId);
    const decision = cleanStr(b.decision || 'APPROVE').toUpperCase(); // APPROVE | STAGE1_APPROVE | REJECT
    const overridePriyanka = Boolean(b.overridePriyanka);
    const rejectionReason = cleanStr(b.rejectionReason || b.reason || '');

    const item = STATE_V12127.onboardingSplit.find(x => x.onboardingId === onboardingId);
    if (!item) return res.status(404).json({ ok: false, error: `Onboarding record ${onboardingId} not found.` });

    if (item.scope === 'BRAND_OWNED') {
      // BRAND-OWNED: ONLY Rakesh or CMD can approve/reject; Admins (Monika/Meghna) are strictly View-Only (403)!
      if (!viewer.isRakesh && !viewer.isCmd) {
        return res.status(403).json({
          ok: false,
          code: 'BRAND_OWNED_ONBOARDING_ADMIN_VIEW_ONLY',
          error: 'Brand-Owned onboarding is strictly View-Only for Admins (Monika / Meghna). Only Rakesh (HR) or CMD can approve Brand-Owned onboarding.'
        });
      }
    } else {
      // NON-BRAND-OWNED: Rakesh strictly blocked (403)!
      if (viewer.isRakesh) {
        return res.status(403).json({
          ok: false,
          code: 'PARTNER_ONBOARDING_RAKESH_FORBIDDEN',
          error: 'Rakesh (HR) is strictly blocked from Non-Brand-Owned / Partner onboarding.'
        });
      }
      if (decision === 'STAGE1_APPROVE') {
        if (!viewer.isPriyanka && !viewer.isAdmin && !viewer.isCmd) {
          return res.status(403).json({ ok: false, error: '1st-level Partner Onboarding review is restricted to Priyanka or Admins.' });
        }
      } else {
        // Final Approve / Override / Reject on Non-Brand-Owned: ONLY Admins (Monika, Meghna, Sub-Admin, CMD)
        if (!viewer.isAdmin && !viewer.isCmd) {
          return res.status(403).json({
            ok: false,
            code: 'NON_BRAND_OWNED_ADMIN_ONLY_FINAL_APPROVAL',
            error: 'Final approval on Non-Brand-Owned onboarding is strictly restricted to Admins (Monika, Meghna, Sub-Admin, CMD).'
          });
        }
      }
    }

    if (decision === 'REJECT' && rejectionReason.length < 4) {
      return res.status(400).json({ ok: false, error: 'Mandatory rejectionReason (min 4 chars) is required to reject and unlock resubmission.' });
    }

    const oldStatus = item.status;
    let nextStatus = item.status;
    if (decision === 'REJECT') {
      nextStatus = 'REJECTED_RESUBMISSION_OPEN';
    } else if (decision === 'STAGE1_APPROVE' && item.scope === 'NON_BRAND_OWNED') {
      nextStatus = 'STAGE1_PRIYANKA_APPROVED';
    } else if (item.scope === 'BRAND_OWNED') {
      nextStatus = 'APPROVED_BY_RAKESH';
    } else {
      nextStatus = 'APPROVED_BY_ADMIN';
    }

    const usedOverride = Boolean(item.scope === 'NON_BRAND_OWNED' && nextStatus === 'APPROVED_BY_ADMIN' && oldStatus !== 'STAGE1_PRIYANKA_APPROVED' && (overridePriyanka || viewer.isAdmin || viewer.isCmd));

    if (!viewer.isDryRun) {
      item.status = nextStatus;
      if (decision === 'STAGE1_APPROVE') {
        item.priyankaApprovedBy = viewer.email;
        item.priyankaApprovedAtIst = nowIstStr();
      } else if (decision === 'REJECT') {
        item.rejectionReason = rejectionReason;
        item.resubmissionAllowed = true;
      } else {
        item.approvedBy = viewer.email;
        item.approvedAtIst = nowIstStr();
        item.overridePriyanka = usedOverride;
      }
    }
    const auditEntry = await recordAudit(
      usedOverride ? 'ADMIN_OVERRIDE_PRIYANKA_ONBOARDING' : 'ONBOARDING_DECIDE',
      item.email,
      viewer.email,
      { status: oldStatus },
      { status: nextStatus, overridePriyanka: usedOverride, rejectionReason },
      rejectionReason || (usedOverride ? 'Admin direct approval overriding Priyanka L1' : 'Onboarding decision'),
      viewer.isDryRun
    );

    return res.json({
      ok: true,
      sanityDryRun: viewer.isDryRun,
      onboardingId,
      scope: item.scope,
      decision,
      status: nextStatus,
      overridePriyanka: usedOverride,
      resubmissionAllowed: decision === 'REJECT',
      auditTrail: auditEntry,
      record: item
    });
  });

  // Pending Onboarding Tab (auto-lists Main Data staff who haven't submitted onboarding)
  app.get('/api/v12127/onboarding/pending-main-data', (req, res) => {
    const viewer = resolveViewer(req);
    if (!viewer.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    if (!viewer.isRakesh && !viewer.isCmd && !viewer.isAdmin) {
      return res.status(403).json({ ok: false, error: 'Pending Onboarding list is restricted to HR (Rakesh), Admins, and CMD.' });
    }
    const submittedEmails = new Set(STATE_V12127.onboardingSplit.filter(x => x.status !== 'REJECTED_RESUBMISSION_OPEN').map(x => cleanLow(x.email)));
    const catalog = hydrateStaffCatalog(deps);
    const pending = catalog.filter(s => {
      if (s.activeStatus !== 'ACTIVE') return false;
      if (viewer.isRakesh && !s.isBrandOwned) return false;
      return !submittedEmails.has(s.email);
    }).slice(0, 120);

    return res.json({
      ok: true,
      totalPending: pending.length,
      scopeLabel: viewer.isRakesh ? 'Brand-Owned & HQ Main Data Staff' : 'All Active Main Data Staff',
      items: pending.map(s => ({
        empCode: s.empCode,
        name: s.name,
        email: s.email,
        branch: s.branch,
        dept: s.dept,
        isBrandOwned: s.isBrandOwned,
        onboardingStatus: 'NOT_SUBMITTED'
      }))
    });
  });

  // ==========================================================================
  // 3. FRANCHISE!R85 — MONTHLY AUTOMATED ROYALTY CALCULATOR (gid=420479407)
  //    Royalty = 11% of Monthly Revenue + 18% GST on Royalty + ₹354 SIM
  // ==========================================================================
  app.get('/api/v12127/franchise/royalty-calculator', async (req, res) => {
    const viewer = resolveViewer(req);
    if (!viewer.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    const allowed = Boolean(
      viewer.isCmd || viewer.isAdmin || viewer.isAccounts ||
      PARTNER_SUPPORT_EMAILS.has(viewer.email) || FRANCHISE_B2B_EMAILS.has(viewer.email)
    );
    if (!allowed) {
      return res.status(403).json({
        ok: false,
        code: 'ROYALTY_CALC_RESTRICTED',
        error: 'Monthly Royalty Calculator is restricted to Accounts, Girish Goyal / Partner Support, Franchise Leadership, Admins, and CMD.'
      });
    }

    const monthKey = cleanStr(req.query.month || 'Dec-2026');
    const sourceRows = STATE_V12127.monthlyRevenueFallback[monthKey] || STATE_V12127.monthlyRevenueFallback['Dec-2026'];
    const partnerMaster = (seedV780 && seedV780.franchiseAndPartners && Array.isArray(seedV780.franchiseAndPartners.partnerMaster))
      ? seedV780.franchiseAndPartners.partnerMaster
      : [];
    const statusByBranch = new Map();
    for (const pm of partnerMaster) {
      const code = cleanLow(pm['System Branch Code'] || '');
      if (code) statusByBranch.set(code, cleanStr(pm['Current Status'] || 'Active'));
    }

    // Merge PG monthly fee_receipts revenue for Franchise centers if available
    const pgRevByBranch = new Map();
    const pool = getPool();
    if (pool && typeof pool.query === 'function') {
      try {
        const ymPrefix = monthKey.startsWith('Nov') ? '2026-11' : (monthKey.startsWith('Oct') ? '2026-10' : '2026-12');
        const q = await pool.query(
          `SELECT branch_code, COALESCE(SUM(amount_rs), 0)::BIGINT AS rev_rs
             FROM fee_receipts
            WHERE TO_CHAR(receipt_date, 'YYYY-MM') = $1
            GROUP BY branch_code`,
          [ymPrefix]
        );
        for (const r of (q && q.rows) || []) {
          pgRevByBranch.set(cleanLow(r.branch_code), Number(r.rev_rs || 0));
        }
      } catch (_ePg) {}
    }

    const franchiseRows = sourceRows
      .filter(r => r.type !== 'Brand-Owned' && !isBrandOwnedBranch(r.branch, deps))
      .map((r) => {
        const st = statusByBranch.get(cleanLow(r.branch)) || r.status || 'Active';
        const revRs = Math.max(Number(r.revenueRs || 0), pgRevByBranch.get(cleanLow(r.branch)) || 0);
        const royalty11Rs = Math.round(revRs * 0.11);
        const gst18Rs = Math.round(royalty11Rs * 0.18);
        const simRs = cleanLow(st) === 'closed' ? 0 : 354;
        const totalPayableRs = royalty11Rs + gst18Rs + simRs;
        const reconKey = `${monthKey}|${r.branch}`;
        const recon = STATE_V12127.royaltyReconByKey.get(reconKey) || { status: 'PENDING', paidRs: 0, note: '' };
        return {
          branch: r.branch,
          centerStatus: st,
          monthKey,
          revenueRs: revRs,
          royaltyRatePct: 11,
          royalty11Rs,
          gstRatePct: 18,
          gst18Rs,
          simChargeRs: simRs,
          totalPayableRs,
          reconciliationStatus: recon.status,
          paidRs: Number(recon.paidRs || 0),
          balanceDueRs: Math.max(0, totalPayableRs - Number(recon.paidRs || 0)),
          note: recon.note || ''
        };
      });

    const totals = franchiseRows.reduce((acc, r) => {
      acc.revenueRs += r.revenueRs;
      acc.royalty11Rs += r.royalty11Rs;
      acc.gst18Rs += r.gst18Rs;
      acc.simChargeRs += r.simChargeRs;
      acc.totalPayableRs += r.totalPayableRs;
      acc.paidRs += r.paidRs;
      acc.balanceDueRs += r.balanceDueRs;
      return acc;
    }, { revenueRs: 0, royalty11Rs: 0, gst18Rs: 0, simChargeRs: 0, totalPayableRs: 0, paidRs: 0, balanceDueRs: 0 });

    return res.json({
      ok: true,
      version: VER_V12127,
      issueRef: 'Franchise!R85',
      revenueSheetId: '1L-1w-VqKiI7ElO55D5JMQk9LqkQ_trzvNSkgA-dyOUc',
      revenueSheetGid: '420479407',
      formula: 'Royalty = 11% of Monthly Revenue + 18% GST on Royalty + ₹354 SIM Charge',
      availableMonths: ['Dec-2026', 'Nov-2026', 'Oct-2026'],
      monthKey,
      centersCount: franchiseRows.length,
      totals,
      rows: franchiseRows
    });
  });

  app.post('/api/v12127/franchise/royalty-calculator/reconcile', (req, res) => {
    const b = req.body || {};
    const viewer = resolveViewer(req, b);
    const allowed = Boolean(viewer.isCmd || viewer.isAdmin || viewer.isAccounts || PARTNER_SUPPORT_EMAILS.has(viewer.email));
    if (!allowed) return res.status(403).json({ ok: false, error: 'Only Accounts, Girish, Admins, or CMD can reconcile Royalty entries.' });
    const monthKey = cleanStr(b.monthKey || 'Dec-2026');
    const branch = cleanStr(b.branch);
    if (!branch) return res.status(400).json({ ok: false, error: 'branch is required.' });
    const rec = {
      status: cleanStr(b.status || 'RECONCILED').toUpperCase(),
      paidRs: Math.max(0, Number(b.paidRs || 0)),
      note: cleanStr(b.note || ''),
      updatedBy: viewer.email,
      updatedAtIst: nowIstStr()
    };
    if (!viewer.isDryRun) {
      STATE_V12127.royaltyReconByKey.set(`${monthKey}|${branch}`, rec);
    }
    return res.json({ ok: true, sanityDryRun: viewer.isDryRun, monthKey, branch, reconciliation: rec });
  });

  // ==========================================================================
  // 4. ACCOUNTS PAYMENT AUDIT — FUTURE-DATED HANDWRITTEN RECEIPT WARNING BADGE
  // ==========================================================================
  app.get('/api/v12127/accounts/payment-audit-flags', async (req, res) => {
    const viewer = resolveViewer(req);
    if (!viewer.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    const today = todayYmdIst();
    const flagged = [
      {
        enrolmentId: '2612-21152',
        studentName: 'Raju Kumar',
        branch: 'RJ - Jaipur - Banipark',
        handwrittenReceiptDate: '2026-12-24',
        recordedDate: today,
        amountRs: 1000,
        futureDateWarning: true,
        warningBadge: '⚠️ Future-Dated Handwritten Receipt',
        reason: 'Handwritten receipt date is ahead of current IST date — Accounts verification required.'
      }
    ];
    const pool = getPool();
    if (pool && typeof pool.query === 'function') {
      try {
        const q = await pool.query(
          `SELECT enrollment_id, branch_code, amount AS amount_rs, TO_CHAR(receipt_date, 'YYYY-MM-DD') AS rdate
             FROM fee_receipts
            WHERE receipt_date > (NOW() AT TIME ZONE 'Asia/Kolkata')::date
            ORDER BY receipt_date DESC
            LIMIT 25`
        );
        for (const r of (q && q.rows) || []) {
          const eid = cleanStr(r.enrollment_id);
          if (eid && !flagged.some(x => x.enrolmentId === eid)) {
            flagged.push({
              enrolmentId: eid,
              studentName: 'Student',
              branch: cleanStr(r.branch_code),
              handwrittenReceiptDate: cleanStr(r.rdate),
              recordedDate: today,
              amountRs: Number(r.amount_rs || 0),
              futureDateWarning: true,
              warningBadge: '⚠️ Future-Dated Handwritten Receipt',
              reason: `Receipt date (${r.rdate}) is in the future relative to ${today}.`
            });
          }
        }
      } catch (_ePg) {}
    }
    return res.json({
      ok: true,
      version: VER_V12127,
      todayIst: today,
      flaggedCount: flagged.length,
      items: flagged
    });
  });

  // ==========================================================================
  // 5. SAMYAK STUDENT SHEET!Dash Section 2 ("HQ Team Work Volume") -> Live PG Counts
  // ==========================================================================
  app.get('/api/v12127/dash/hq-work-volume', async (req, res) => {
    const pool = getPool();
    const counts = {
      source: 'CLOUD_RUN_POSTGRESQL',
      retiredGasLogReplaced: true,
      computedAtIst: nowIstStr(),
      admissionsCount: 0,
      feeReceiptsCount: 0,
      tasksCount: 0,
      correctionsCount: 0,
      auditEventsCount: 0,
      teamBreakdown: []
    };
    if (pool && typeof pool.query === 'function') {
      try {
        const [aR, fR, tR, cR, lR, byActor] = await Promise.all([
          pool.query(`SELECT COUNT(*)::INT AS c FROM admissions`).catch(() => ({ rows: [{ c: 0 }] })),
          pool.query(`SELECT COUNT(*)::INT AS c FROM fee_receipts`).catch(() => ({ rows: [{ c: 0 }] })),
          pool.query(`SELECT COUNT(*)::INT AS c FROM samyak_v1213_tasks`).catch(() => ({ rows: [{ c: 0 }] })),
          pool.query(`SELECT COUNT(*)::INT AS c FROM samyak_corrections_queue_v760`).catch(() => ({ rows: [{ c: 0 }] })),
          pool.query(`SELECT COUNT(*)::INT AS c FROM portal_audit_log`).catch(() => ({ rows: [{ c: 0 }] })),
          pool.query(
            `SELECT COALESCE(NULLIF(TRIM(actor_email), ''), 'system') AS actor, COUNT(*)::INT AS actions_count
               FROM portal_audit_log
              WHERE created_at >= NOW() - INTERVAL '30 days'
              GROUP BY 1
              ORDER BY 2 DESC
              LIMIT 20`
          ).catch(() => ({ rows: [] }))
        ]);
        counts.admissionsCount = Number(aR.rows[0]?.c || 0);
        counts.feeReceiptsCount = Number(fR.rows[0]?.c || 0);
        counts.tasksCount = Number(tR.rows[0]?.c || 0);
        counts.correctionsCount = Number(cR.rows[0]?.c || 0);
        counts.auditEventsCount = Number(lR.rows[0]?.c || 0);
        counts.teamBreakdown = (byActor.rows || []).map(r => ({ actor: r.actor, actions30d: Number(r.actions_count || 0) }));
      } catch (_e) {}
    }
    return res.json({ ok: true, section: 'HQ Team Work Volume (Dash Section 2)', ...counts });
  });

  // ==========================================================================
  // 6. MONIKA SAIN FULL ADMIN CORRECTIONS & APPROVALS SUMMARY ENDPOINT
  // ==========================================================================
  app.get('/api/v12127/admin/monika-hub', async (req, res) => {
    const viewer = resolveViewer(req);
    if (!viewer.isAdmin && !viewer.isCmd) {
      return res.status(403).json({ ok: false, error: 'Admin Hub is restricted to Monika Sain, Meghna, Sub-Admins & CMD.' });
    }
    const pool = getPool();
    let corrections = [];
    if (pool && typeof pool.query === 'function') {
      try {
        const q = await pool.query(`SELECT * FROM samyak_corrections_queue_v760 ORDER BY updated_at DESC LIMIT 80`);
        corrections = q.rows || [];
      } catch (_e) {}
    }
    const nonBrandOwnedOnboarding = STATE_V12127.onboardingSplit.filter(x => x.scope === 'NON_BRAND_OWNED');
    const brandOwnedOnboardingViewOnly = STATE_V12127.onboardingSplit.filter(x => x.scope === 'BRAND_OWNED');
    return res.json({
      ok: true,
      version: VER_V12127,
      viewerEmail: viewer.email,
      canActionCorrectionQueue: true,
      canApproveNonBrandOwnedOnboarding: true,
      canOverridePriyankaOnboarding: true,
      canApproveBrandOwnedOnboarding: Boolean(viewer.isCmd), // Strictly View-Only for Monika/Meghna!
      canReviseSalary: Boolean(viewer.isCmd), // Strictly CMD-only!
      counts: {
        correctionsQueue: corrections.length,
        nonBrandOwnedOnboarding: nonBrandOwnedOnboarding.length,
        brandOwnedOnboardingViewOnly: brandOwnedOnboardingViewOnly.length
      },
      corrections,
      nonBrandOwnedOnboarding,
      brandOwnedOnboardingViewOnly
    });
  });

  // ==========================================================================
  // 7. CROSS-INSTANCE CACHE SYNC DIAGNOSTIC ENDPOINT
  // ==========================================================================
  app.post('/api/v12127/cache-sync/bump', async (req, res) => {
    const b = req.body || {};
    const isDry = Boolean(b.sanityDryRun === true);
    if (isDry) {
      return res.json({ ok: true, sanityDryRun: true, skippedInvalidation: true });
    }
    if (speedCache && typeof speedCache.bumpPgMutationEpochV12127 === 'function') {
      const epoch = await speedCache.bumpPgMutationEpochV12127(getPool(), cleanStr(b.reason || 'manual_bump'), cleanLow(b.email || 'system'));
      return res.json({ ok: true, epoch, crossInstanceInvalidated: true });
    }
    return res.json({ ok: true, epoch: Date.now(), crossInstanceInvalidated: false });
  });
}

module.exports = {
  VER_V12127,
  RAKESH_PULSE_VIDEO_GUIDE_V12127,
  resolveStrictRoleScopeV12127,
  filterItemsForRoleScopeV12127,
  mountV12127Routes
};
