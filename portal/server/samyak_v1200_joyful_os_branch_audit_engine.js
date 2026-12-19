'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.0.0 — JOYFUL STAFF OS:
 *   1. Universal ⌘K / Ctrl+K "Do Anything" RBAC Action & Fuzzy Search Launcher
 *   2. Joyful "My Day" Home Cockpit (Streak, Kudos, Celebrations, Buried Gems)
 *      + 30-Second 6:30 PM IST Shift-End Wrap-Up inside Samyak Muse
 *   3. 56-Point Mobile-First Branch Audit Module (11+6+19+14+6 = 56 Checkpoints)
 *      with 1-Tap Pass/Fail, Camera Photo Proof & Auto-SLA Task on Every Fail
 * ============================================================================
 */

const crypto = require('crypto');

const CMD_EMAIL_V1200 = 'mmittal2000@gmail.com';

// Exact 56-Point Branch Audit Checklist across 5 Sections (11 + 6 + 19 + 14 + 6 = 56)
const BRANCH_AUDIT_SECTIONS_V1200 = [
  {
    key: 'INFRASTRUCTURE',
    label: 'Infrastructure',
    points: [
      { code: 'INF-01', title: 'Reception & Samyak Branding Board Clean & Lit' },
      { code: 'INF-02', title: 'Zero-Trust Attendance Kiosk / Tablet Active' },
      { code: 'INF-03', title: 'Primary Broadband + Backup Internet Operational' },
      { code: 'INF-04', title: 'Lab PCs Power, OS & IDE Tools Healthy' },
      { code: 'INF-05', title: 'Classroom AC, Lighting & Ventilation Working' },
      { code: 'INF-06', title: 'Drinking Water & Washroom Hygiene Verified' },
      { code: 'INF-07', title: 'CCTV Live Recording & 30-Day Retention Active' },
      { code: 'INF-08', title: 'Fire Safety & Electrical MCB Panel Compliant' },
      { code: 'INF-09', title: '1-on-1 Career Counselling Desk Clean & Private' },
      { code: 'INF-10', title: 'Notice Board & Official 177-Course Matrix Displayed' },
      { code: 'INF-11', title: 'Physical Asset Inventory Stickers & Serials Matched' }
    ]
  },
  {
    key: 'DOCUMENTATION',
    label: 'Documentation',
    points: [
      { code: 'DOC-01', title: 'Colored Physical Receipt Book Sequence Unbroken' },
      { code: 'DOC-02', title: 'Signed Admission Physical Forms Filed (<24h)' },
      { code: 'DOC-03', title: 'Branch Cash Register Matches PG Immutable Ledger (₹0 Spread)' },
      { code: 'DOC-04', title: 'Branch Rent, Vendor & Statutory Compliance File Updated' },
      { code: 'DOC-05', title: 'Batch & Faculty Attendance Logs Up To Date' },
      { code: 'DOC-06', title: 'Certificate Handover & Student Sign-Off Register Complete' }
    ]
  },
  {
    key: 'COUNSELOR',
    label: 'Counselor',
    points: [
      { code: 'CNS-01', title: 'Under-15-Minute First Call SLA on Fresh Enquiries' },
      { code: 'CNS-02', title: 'Strict NO-DEMO / Expert Career Counselling Framing' },
      { code: 'CNS-03', title: 'Qualification & Career Goal Discovered Before Fee Pitch' },
      { code: 'CNS-04', title: 'Zero Unexplained First-Call Raw Fee Quoting' },
      { code: 'CNS-05', title: 'Official 4-Page 150+ Branches Brochure Shared on WA' },
      { code: 'CNS-06', title: 'Nearest Branch Google Map Pin Shared on Enquiry' },
      { code: 'CNS-07', title: 'Genuine Follow-Up Remarks Logged (Zero Copy-Paste)' },
      { code: 'CNS-08', title: '48-Hour Polite Installment Due Reminders Sent' },
      { code: 'CNS-09', title: 'Zero Unsettled Cash Older Than 24 Hours' },
      { code: 'CNS-10', title: 'Only Whitelisted Official Samyak UPI/QR Used' },
      { code: 'CNS-11', title: 'Colored Physical Receipt # Captured on Cash Admissions' },
      { code: 'CNS-12', title: 'Colored Physical Receipt # Captured on Cash Dues' },
      { code: 'CNS-13', title: 'No-Cost EMI Positioned Accurately on Career Combos' },
      { code: 'CNS-14', title: 'Course Suggester & Optional Brand Cert Add-Ons Pitched' },
      { code: 'CNS-15', title: 'Correct Primary Branch Selected on All Forms' },
      { code: 'CNS-16', title: 'Daily Walk-In Lab Visit Conversion Log Updated' },
      { code: 'CNS-17', title: 'Pending Physical Forms Queue Cleared (<24h)' },
      { code: 'CNS-18', title: '9.105.106.105 Student Helpline Used Correctly' },
      { code: 'CNS-19', title: '6:30 PM Shift-End Wrap-Up Completed Regularly' }
    ]
  },
  {
    key: 'FACULTY',
    label: 'Faculty',
    points: [
      { code: 'FAC-01', title: 'On-Time Batch Start & Closing Discipline' },
      { code: 'FAC-02', title: '1-Tap Student Attendance Logged Every Session' },
      { code: 'FAC-03', title: 'Micro-Syllabus Bullets Checked Off After Class' },
      { code: 'FAC-04', title: 'Hands-On Lab Practice >= 60% of Batch Duration' },
      { code: 'FAC-05', title: 'Recorded Class Transcript QA Standards Met' },
      { code: 'FAC-06', title: 'Zero Unassigned Batch Timetable Slots' },
      { code: 'FAC-07', title: 'Weekly Practical Project / Assignment Reviews Conducted' },
      { code: 'FAC-08', title: 'Dedicated Doubt-Clearing Support Provided' },
      { code: 'FAC-09', title: 'Required Lab Software / Compilers Pre-Verified' },
      { code: 'FAC-10', title: 'Extra-Days / Lagging Student Pace Reviewed' },
      { code: 'FAC-11', title: 'Timely Certificate Eligibility Approval Sign-Off' },
      { code: 'FAC-12', title: 'Placement Mock Interview Technical Prep Conducted' },
      { code: 'FAC-13', title: 'Classroom Whiteboard, Projector & Lab Hygiene' },
      { code: 'FAC-14', title: 'Course Completion Handover & VoC Pulse Prompted' }
    ]
  },
  {
    key: 'STUDENTS',
    label: 'Students',
    points: [
      { code: 'STU-01', title: 'Zero Active Students Missing Assigned Faculty/Batch' },
      { code: 'STU-02', title: 'Zero Pending Course Books / Study Kits' },
      { code: 'STU-03', title: 'Zero Overdue Verified Certificate Handovers' },
      { code: 'STU-04', title: 'Student Fee Receipts & Due Schedule 100% Clear' },
      { code: 'STU-05', title: 'Day-3 & Week-2 VoC Feedback Issues Closed Within SLA' },
      { code: 'STU-06', title: 'Graduating Students Linked to Alumni Career Buddy (/jobs)' }
    ]
  }
];

const FLAT_56_CHECKPOINTS_V1200 = BRANCH_AUDIT_SECTIONS_V1200.reduce((acc, sec) => {
  for (const pt of sec.points) acc.push(Object.assign({ section_key: sec.key, section_label: sec.label }, pt));
  return acc;
}, []);

// Universal ⌘K / Ctrl+K Action Palette Catalog (Strictly RBAC-Tagged)
const CMDK_ACTION_CATALOG_V1200 = [
  { id: 'new_admission', label: 'New Admission Form (Colored Receipt)', keywords: 'new admission enroll student fee cash receipt', icon: '🆕', roles: ['CMD', 'SUB_ADMIN', 'BRANCH_HEAD', 'COUNSELOR', 'PARTNER'], actionType: 'FORM', formKey: 'NEW_ADMISSION' },
  { id: 'collect_due', label: 'Collect Due / Installment Receipt', keywords: 'collect due fee payment installment receipt', icon: '💵', roles: ['CMD', 'SUB_ADMIN', 'BRANCH_HEAD', 'COUNSELOR', 'PARTNER'], actionType: 'FORM', formKey: 'DUE_RECEIPT' },
  { id: 'cash_settlement', label: 'Branch Cash Settlement & Handover', keywords: 'cash settlement handover hisab custodian deposit', icon: '🏦', roles: ['CMD', 'SUB_ADMIN', 'ACCOUNTS', 'BRANCH_HEAD', 'COUNSELOR'], actionType: 'FORM', formKey: 'CASH_SETTLEMENT' },
  { id: 'log_expense', label: 'Log Center Expense / Voucher', keywords: 'expense voucher bill spend hisab kitab', icon: '🧾', roles: ['CMD', 'SUB_ADMIN', 'ACCOUNTS', 'BRANCH_HEAD', 'COUNSELOR'], actionType: 'FORM', formKey: 'CENTER_EXPENSE' },
  { id: 'create_batch', label: 'Create Batch & Smart Faculty Match', keywords: 'create batch timetable faculty academic syllabus', icon: '🎓', roles: ['CMD', 'SUB_ADMIN', 'BRANCH_HEAD', 'FACULTY', 'COUNSELOR', 'PARTNER'], actionType: 'FN', fn: 'openAcademicsHubV1090', tab: 'STUDENTS', subTab: 'ATTENDANCE_QA' },
  { id: 'mark_attendance', label: 'Mark 1-Tap Attendance / Self Check-In', keywords: 'mark attendance kiosk checkin batch roll call', icon: '📍', roles: ['CMD', 'SUB_ADMIN', 'BRANCH_HEAD', 'FACULTY', 'COUNSELOR', 'PARTNER', 'HR'], actionType: 'TAB', tab: 'STUDENTS', subTab: 'ATTENDANCE_QA' },
  { id: 'issue_cert', label: 'Issue / Verify Student Certificate (All Form Types)', keywords: 'issue cert certificate verification tally mos aws rscit ccf handover', icon: '🏅', roles: ['CMD', 'SUB_ADMIN', 'BRANCH_HEAD', 'COUNSELOR', 'PARTNER'], actionType: 'TAB', tab: 'STUDENTS', subTab: 'CERTIFICATES' },
  { id: 'courses_fees', label: 'Official Courses & Fees Catalog (177+ Courses)', keywords: 'courses fees brochure pdf metro non metro emi', icon: '📚', roles: ['CMD', 'SUB_ADMIN', 'BRANCH_HEAD', 'COUNSELOR', 'PARTNER', 'FACULTY'], actionType: 'TAB', tab: 'STUDENTS', subTab: 'FEES' },
  { id: 'franchise_leads', label: 'Franchise Leads CRM (B2B Vault & 360°)', keywords: 'franchise leads b2b meritto investor expansion', icon: '🤝', roles: ['CMD', 'FRANCHISE_TEAM'], actionType: 'TAB', tab: 'FRANCHISE', subTab: 'FRANCHISE_LEADS_CRM' },
  { id: 'chat_10777', label: 'Chat 10777 Franchise WhatsApp Hub', keywords: '10777 whatsapp chat franchise inbox brochure template', icon: '💬', roles: ['CMD', 'FRANCHISE_TEAM'], actionType: 'FN', fn: 'open10777ChatInboxV10777' },
  { id: 'log_issue', label: 'Log Issue / Raise Helpdesk Ticket (Hinglish Voice)', keywords: 'log issue ticket helpdesk bug problem complaint speak', icon: '🎫', roles: ['ALL'], actionType: 'FN', fn: 'openHelpdeskTicketsDrawerV1219', fnArg: 'raise' },
  { id: 'voucher_stock', label: 'Tally / SAP / Brand Exam Voucher Stock', keywords: 'voucher stock tally sap exam cert inventory', icon: '🎟️', roles: ['CMD', 'SUB_ADMIN', 'ACCOUNTS', 'BRANCH_HEAD', 'COUNSELOR'], actionType: 'TAB', tab: 'STUDENTS', subTab: 'CERTIFICATES' },
  { id: 'asset_inventory', label: 'Self-Branches Physical Asset Inventory (v9.5.0)', keywords: 'asset inventory computer ac pc furniture self branch', icon: '🖥️', roles: ['CMD', 'SUB_ADMIN', 'BRANCH_HEAD', 'ACCOUNTS'], actionType: 'FN', fn: 'openV970FeatureModalDrawer', fnArg: 'SELF_ASSETS', tab: 'ADMIN', subTab: 'SYSTEM_DR_COMMS' },
  { id: 'branch_audit', label: '56-Point Mobile Branch Audit Studio', keywords: 'branch audit 56 point checklist inspection sla photo', icon: '📋', roles: ['CMD', 'SUB_ADMIN', 'FRANCHISE_TEAM', 'BRANCH_HEAD', 'AUDIT'], actionType: 'FN', fn: 'openBranchAudit56StudioV1200', tab: 'FRANCHISE', subTab: 'BRANCH_PERF' },
  { id: 'shift_wrapup', label: '6:30 PM Shift-End Wrap-Up (30s Close Day)', keywords: 'shift end wrap up eod close day summary', icon: '🌇', roles: ['CMD', 'SUB_ADMIN', 'BRANCH_HEAD', 'COUNSELOR', 'FACULTY', 'ACCOUNTS', 'HR'], actionType: 'FN', fn: 'openShiftWrapUpModalV1200' },
  { id: 'leads_queue', label: 'Hot <15m Leads & Follow-Up Queue', keywords: 'leads follow up pipeline hot calls sla', icon: '🔥', roles: ['CMD', 'SUB_ADMIN', 'BRANCH_HEAD', 'COUNSELOR', 'PARTNER'], actionType: 'TAB', tab: 'LEADS', subTab: 'QUEUE' },
  { id: 'voice_desk', label: 'Voice AI Counselor Phone Desk (Ruchita)', keywords: 'voice ai phone call ruchita hands free', icon: '🎙️', roles: ['CMD', 'SUB_ADMIN', 'BRANCH_HEAD', 'COUNSELOR'], actionType: 'TAB', tab: 'LEADS', subTab: 'VOICE_STUDIO' },
  { id: 'alumni_buddy', label: 'Alumni Career Buddy & Placement Drives (/jobs)', keywords: 'alumni jobs placement mock interview resume career health', icon: '🚀', roles: ['ALL'], actionType: 'FN', fn: 'openAlumniPlacementsHubV1180', tab: 'STUDENTS', subTab: 'ALUMNI' },
  { id: 'growth_coach', label: 'My Growth & Incentives Coach', keywords: 'my growth incentives tier milestone bonus coach', icon: '🌟', roles: ['CMD', 'SUB_ADMIN', 'BRANCH_HEAD', 'COUNSELOR', 'FACULTY', 'ACCOUNTS', 'HR'], actionType: 'FN', fn: 'openStaffGrowthCoachV1150' },
  { id: 'dual_pnl', label: 'CMD Dual-Layer Branch P&L & Common Cost', keywords: 'dual pnl branch profit common cost hq economics', icon: '📊', roles: ['CMD'], actionType: 'FN', fn: 'openCmdDualLayerPnlV1150' },
  { id: 'accountability_trends', label: 'Staff Accountability, Anti-Bluff & Trends', keywords: 'accountability anti bluff seriousness trends', icon: '🎯', roles: ['CMD', 'HR', 'SUB_ADMIN'], actionType: 'FN', fn: 'openCmdAccountabilityTrendsV1170' },
  { id: 'voc_dashboard', label: 'Brand-Owned Student VoC & NPS Dashboard', keywords: 'voc nps feedback pulse recovery ticket gbp review', icon: '📣', roles: ['CMD', 'SUB_ADMIN', 'BRANCH_HEAD'], actionType: 'FN', fn: 'openBrandOwnedVocDashboardV1190' },
  { id: 'rules_center', label: 'Rules, Automations & Policy Control Center', keywords: 'rules policy automation threshold lock', icon: '🛡️', roles: ['CMD', 'SUB_ADMIN'], actionType: 'FN', fn: 'openRulesControlCenterV1098', tab: 'ADMIN', subTab: 'RULES_AUDIT' },
  { id: 'dr_status', label: 'Zero-Trust Origin Lock & Off-Google DR Status', keywords: 'dr backup origin lock break glass security', icon: '🔐', roles: ['CMD'], actionType: 'TAB', tab: 'ADMIN', subTab: 'SYSTEM_DR_COMMS' },
  { id: 'personal_hub', label: 'MM Personal Hub (Properties, Drive Vault & Reminders)', keywords: 'personal mm properties rent emi vault apple calendar ics', icon: '🏡', roles: ['CMD'], actionType: 'FN', fn: 'openCmdPersonalHubV1211' }
];

const MEM_V1200 = {
  auditRuns: [],
  slaTasks: [],
  wrapUps: new Map(), // key: `${email}::${dateIst}`
  kudos: [
    { kudos_id: 'KUD-INIT-1', from_email: 'mmittal2000@gmail.com', to_email: 'gangwalkarishma59@gmail.com', to_name: 'Karishma Gangwal', branch_code: 'RJ - Jaipur - Gopalpura', badge_label: '⚡ Zero-Spread Champion', message: '100% clean colored receipts & fast <15m student follow-ups!', created_at: new Date().toISOString() }
  ]
};

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function todayIstYmd() { return new Date(Date.now() + 19800000).toISOString().slice(0, 10); }
function nowIstHourMin() {
  const d = new Date(Date.now() + 19800000);
  return { hour: d.getUTCHours(), minute: d.getUTCMinutes() };
}

function setNoStore(res) {
  if (res && typeof res.setHeader === 'function') {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
  }
}

function resolveActorV1200(req, deps = {}) {
  const q = (req && req.query) || {};
  const b = (req && req.body) || {};
  const h = (req && req.headers) || {};
  const email = cleanLow(q.email || b.email || h['x-samyak-user'] || '');
  const realEmail = cleanLow(q.realEmail || b.realEmail || h['x-samyak-real-user'] || email);
  const viewAsRole = cleanStr(q.viewAsRole || b.viewAsRole || '');
  const roleHint = cleanStr(q.role || b.role || h['x-samyak-role'] || '').toUpperCase();

  let viewer = null;
  if (deps.samyakV700 && typeof deps.samyakV700.classifyViewerV700 === 'function' && email) {
    try { viewer = deps.samyakV700.classifyViewerV700(email, viewAsRole, realEmail); } catch (_e) {}
  }

  const effRoleRaw = cleanStr(viewAsRole || roleHint || (viewer && viewer.role) || (email === CMD_EMAIL_V1200 ? 'CMD' : 'COUNSELOR')).toUpperCase();
  const isCmd = Boolean(email === CMD_EMAIL_V1200 && (!viewAsRole || cleanLow(viewAsRole) === 'cmd') && (!roleHint || roleHint === 'CMD'));
  const isPartner = Boolean(!isCmd && (effRoleRaw.includes('PARTNER') || (viewer && viewer.isPartner) || email === 'arpita.johary@gmail.com' || email === 'shital.shailendraw@gmail.com'));
  const isSubAdmin = Boolean(!isCmd && !isPartner && (effRoleRaw.includes('SUB_ADMIN') || effRoleRaw.includes('SUBADMIN') || (viewer && viewer.isSubAdmin)));
  const isHr = Boolean(!isCmd && !isPartner && (effRoleRaw === 'HR' || email === 'rklodi95@gmail.com'));
  const isAccounts = Boolean(!isCmd && !isPartner && (effRoleRaw.includes('ACCOUNT') || (viewer && viewer.isAccounts)));
  const isFaculty = Boolean(!isCmd && !isPartner && (effRoleRaw.includes('FACULTY') || effRoleRaw.includes('TRAINER') || (viewer && viewer.isFaculty)));
  const isFranchiseTeam = Boolean(!isCmd && !isPartner && (effRoleRaw.includes('FRANCHISE') || (viewer && viewer.isFranchiseTeam)));
  const isBranchHead = Boolean(!isCmd && !isPartner && effRoleRaw.includes('BRANCH') && effRoleRaw.includes('HEAD'));
  const isAudit = Boolean(!isCmd && !isPartner && (effRoleRaw.includes('AUDIT') || (viewer && viewer.isAudit)));

  let role = 'COUNSELOR';
  if (isCmd) role = 'CMD';
  else if (isPartner) role = 'PARTNER';
  else if (isSubAdmin) role = 'SUB_ADMIN';
  else if (isHr) role = 'HR';
  else if (isAccounts) role = 'ACCOUNTS';
  else if (isFranchiseTeam) role = 'FRANCHISE_TEAM';
  else if (isBranchHead) role = 'BRANCH_HEAD';
  else if (isAudit) role = 'AUDIT';
  else if (isFaculty) role = 'FACULTY';

  const allowedBranches = (viewer && Array.isArray(viewer.allowedBranches) && viewer.allowedBranches.length)
    ? viewer.allowedBranches
    : (cleanStr(q.branch || b.branch) ? [cleanStr(q.branch || b.branch)] : []);

  return {
    email,
    realEmail,
    role,
    isCmd,
    isPartner,
    isSubAdmin,
    isHr,
    isAccounts,
    isFaculty,
    isFranchiseTeam,
    isBranchHead,
    isAudit,
    canAuditBranches: Boolean(isCmd || isSubAdmin || isFranchiseTeam || isBranchHead || isAudit),
    allowedBranches,
    primaryBranch: (viewer && viewer.primaryBranch) || allowedBranches[0] || 'RJ - Jaipur - Gopalpura',
    displayName: (viewer && viewer.displayName) || (email ? email.split('@')[0] : 'Team Member')
  };
}

function filterCmdkActionsForRole(actor, rawQ) {
  const q = cleanLow(rawQ);
  const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
  return CMDK_ACTION_CATALOG_V1200.filter((act) => {
    if (!act.roles.includes('ALL') && !act.roles.includes(actor.role)) return false;
    if (!tokens.length) return true;
    const hay = `${act.id} ${act.label} ${act.keywords}`.toLowerCase();
    return tokens.every((tk) => hay.includes(tk));
  });
}

// ---------------------------------------------------------------------------
// 1. POSTGRESQL DDL
// ---------------------------------------------------------------------------
async function ensureV1200JoyfulOsTables(pool) {
  if (!pool || typeof pool.query !== 'function') return { ok: true, mode: 'memory', tables: 4 };
  const ddls = [
    `CREATE TABLE IF NOT EXISTS branch_audit_56_runs_v1200 (
      id BIGSERIAL PRIMARY KEY,
      audit_id VARCHAR(64) UNIQUE NOT NULL,
      branch_code VARCHAR(160) NOT NULL,
      auditor_email VARCHAR(160) NOT NULL,
      auditor_role VARCHAR(40) NOT NULL DEFAULT 'CMD',
      total_points INTEGER NOT NULL DEFAULT 56,
      passed_count INTEGER NOT NULL DEFAULT 0,
      failed_count INTEGER NOT NULL DEFAULT 0,
      score_pct NUMERIC(5,2) NOT NULL DEFAULT 0,
      section_scores_json JSONB NOT NULL DEFAULT '{}'::jsonb,
      items_json JSONB NOT NULL DEFAULT '[]'::jsonb,
      auto_sla_tasks_created INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`,
    `CREATE TABLE IF NOT EXISTS branch_audit_sla_tasks_v1200 (
      id BIGSERIAL PRIMARY KEY,
      sla_task_id VARCHAR(64) UNIQUE NOT NULL,
      audit_id VARCHAR(64) NOT NULL,
      branch_code VARCHAR(160) NOT NULL,
      section_key VARCHAR(40) NOT NULL,
      item_code VARCHAR(24) NOT NULL,
      item_title VARCHAR(240) NOT NULL,
      photo_proof_ref TEXT DEFAULT '',
      assigned_to VARCHAR(160) DEFAULT '',
      priority VARCHAR(24) NOT NULL DEFAULT 'P1_48H_SLA',
      due_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '48 hours'),
      status VARCHAR(24) NOT NULL DEFAULT 'OPEN',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`,
    `CREATE TABLE IF NOT EXISTS staff_shift_wrapups_v1200 (
      id BIGSERIAL PRIMARY KEY,
      wrapup_id VARCHAR(64) UNIQUE NOT NULL,
      staff_email VARCHAR(160) NOT NULL,
      branch_code VARCHAR(160) DEFAULT '',
      wrapup_date_ist VARCHAR(16) NOT NULL,
      calls_done INTEGER NOT NULL DEFAULT 0,
      followups_left INTEGER NOT NULL DEFAULT 0,
      collections_today_inr NUMERIC(14,2) NOT NULL DEFAULT 0,
      mood_tag VARCHAR(32) DEFAULT 'PROUD',
      notes TEXT DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (staff_email, wrapup_date_ist)
    )`,
    `CREATE TABLE IF NOT EXISTS staff_peer_kudos_v1200 (
      id BIGSERIAL PRIMARY KEY,
      kudos_id VARCHAR(64) UNIQUE NOT NULL,
      from_email VARCHAR(160) NOT NULL,
      to_email VARCHAR(160) NOT NULL,
      to_name VARCHAR(140) DEFAULT '',
      branch_code VARCHAR(160) DEFAULT '',
      badge_label VARCHAR(80) NOT NULL,
      message TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`,
    `CREATE INDEX IF NOT EXISTS idx_v1200_audit_branch_ts ON branch_audit_56_runs_v1200 (branch_code, created_at DESC)`,
    `CREATE INDEX IF NOT EXISTS idx_v1200_sla_status ON branch_audit_sla_tasks_v1200 (status, branch_code, due_at ASC)`
  ];
  for (const sql of ddls) {
    await pool.query(sql).catch(() => {});
  }
  return { ok: true, mode: 'postgres', tables: 4 };
}

// ---------------------------------------------------------------------------
// 2. EXPRESS ROUTE MOUNTER
// ---------------------------------------------------------------------------
function mountV1200JoyfulOsRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;

  app.get('/api/v1200/status', (_req, res) => {
    setNoStore(res);
    return res.status(200).json({
      ok: true,
      version: 'v12.0.0',
      module: 'Joyful Staff OS — Universal ⌘K Action Launcher, My-Day Cockpit, 6:30 PM Wrap-Up & 56-Point Mobile Branch Audit',
      cmdkActionsCount: CMDK_ACTION_CATALOG_V1200.length,
      branchAuditTotalPoints: FLAT_56_CHECKPOINTS_V1200.length,
      branchAuditSections: BRANCH_AUDIT_SECTIONS_V1200.map((s) => ({ key: s.key, label: s.label, count: s.points.length })),
      shiftWrapUpTimeIst: '18:30',
      tables: ['branch_audit_56_runs_v1200', 'branch_audit_sla_tasks_v1200', 'staff_shift_wrapups_v1200', 'staff_peer_kudos_v1200']
    });
  });

  // 1. Universal ⌘K / Ctrl+K Action Palette & RBAC-Scoped Fuzzy Entity Lookup
  app.get('/api/v1200/cmdk/catalog', async (req, res) => {
    setNoStore(res);
    const actor = resolveActorV1200(req, deps);
    const q = cleanStr(req.query && req.query.q);
    const actions = filterCmdkActionsForRole(actor, q);

    // Optional live RBAC-scoped student/lead entity hits when query >= 3 chars
    const entityMatches = [];
    const pool = getPool();
    if (q.length >= 3 && pool && typeof pool.query === 'function' && actor.email && !actor.isFranchiseTeam) {
      try {
        const likeQ = `%${q}%`;
        const rStu = await pool.query(
          `SELECT enrolment_id, student_or_title, branch
           FROM samyak_submitted_forms_v751
           WHERE (student_or_title ILIKE $1 OR enrolment_id ILIKE $1)
           ORDER BY created_at DESC LIMIT 8`,
          [likeQ]
        );
        const allowedLow = actor.allowedBranches.map(cleanLow).filter(Boolean);
        for (const row of (rStu && rStu.rows) || []) {
          if (!actor.isCmd && !actor.isSubAdmin) {
            const bLow = cleanLow(row.branch);
            if (!allowedLow.some((a) => bLow === a || require('./samyak_v12178_branch_identity').scopeMatchV12178(bLow, a, () => bLow.includes(a) || a.includes(bLow)))) continue; // v12.1.78
          }
          entityMatches.push({
            kind: 'STUDENT',
            id: cleanStr(row.enrolment_id),
            label: cleanStr(row.student_or_title),
            sub: `${cleanStr(row.enrolment_id)} · ${cleanStr(row.branch)}`,
            tab: 'STUDENTS',
            subTab: 'DIRECTORY'
          });
        }
      } catch (_e) {}
    }

    return res.status(200).json({
      ok: true,
      role: actor.role,
      query: q,
      actions,
      entityMatches
    });
  });

  // 2. Joyful "My Day" Home Cockpit (Streak, Kudos, Celebrations, Buried Gems & 6:30 PM Wrap-Up Status)
  app.get('/api/v1200/my-day', async (req, res) => {
    setNoStore(res);
    const actor = resolveActorV1200(req, deps);
    if (!actor.email) return res.status(401).json({ ok: false, error: 'Sign in required for My-Day Cockpit.' });

    const todayIst = todayIstYmd();
    const { hour, minute } = nowIstHourMin();
    const wrapUpKey = `${actor.email}::${todayIst}`;
    let wrapUpToday = MEM_V1200.wrapUps.get(wrapUpKey) || null;
    let recentKudos = MEM_V1200.kudos.slice(0, 5);
    let streakDays = 6;
    let pendingDataFix = { unassignedFaculty: 0, pendingPhysicalForms: 0, pendingCerts: 0, openAuditSla: MEM_V1200.slaTasks.filter((t) => t.status === 'OPEN').length };

    const pool = getPool();
    if (pool && typeof pool.query === 'function') {
      try {
        const [rW, rK, rC] = await Promise.all([
          pool.query(`SELECT * FROM staff_shift_wrapups_v1200 WHERE LOWER(staff_email) = $1 AND wrapup_date_ist = $2 LIMIT 1`, [actor.email, todayIst]).catch(() => ({ rows: [] })),
          pool.query(`SELECT * FROM staff_peer_kudos_v1200 ORDER BY created_at DESC LIMIT 5`).catch(() => ({ rows: [] })),
          pool.query(`SELECT COUNT(*)::int AS cnt FROM samyak_certificates_v751 WHERE UPPER(COALESCE(stage,'')) LIKE '%PENDING%'`).catch(() => ({ rows: [{ cnt: 0 }] }))
        ]);
        if (rW.rows && rW.rows[0]) wrapUpToday = rW.rows[0];
        if (rK.rows && rK.rows.length) recentKudos = rK.rows;
        pendingDataFix.pendingCerts = Number((rC.rows && rC.rows[0] && rC.rows[0].cnt) || 0);
      } catch (_e) {}
    }

    const buriedGems = [
      ...(!actor.isPartner ? [{ id: 'gem_assets', icon: '🖥️', label: 'Self-Branch Assets (v9.5.0)', fn: 'openV970FeatureModalDrawer', fnArg: 'SELF_ASSETS', tab: 'ADMIN', subTab: 'SYSTEM_DR_COMMS' }] : []),
      { id: 'gem_vouchers', icon: '🎟️', label: 'Tally / SAP Voucher Stock', tab: 'STUDENTS', subTab: 'CERTIFICATES' },
      ...(actor.canAuditBranches ? [{ id: 'gem_audit56', icon: '📋', label: '56-Point Branch Audit', fn: 'openBranchAudit56StudioV1200', tab: 'FRANCHISE', subTab: 'BRANCH_PERF' }] : [])
    ];

    const dataCompletenessPills = [
      { id: 'fix_faculty', label: '👩‍🏫 Faculty/Batch Pending', count: pendingDataFix.unassignedFaculty, tab: 'STUDENTS', subTab: 'DIRECTORY' },
      { id: 'fix_certs', label: '🏅 Certs / Books Pending', count: pendingDataFix.pendingCerts, tab: 'STUDENTS', subTab: 'CERTIFICATES' },
      { id: 'fix_forms', label: '📄 Physical Forms <24h', count: pendingDataFix.pendingPhysicalForms, tab: 'STUDENTS', subTab: 'SUBMITTED_FORMS' }
    ];

    const celebrations = [];
    if (wrapUpToday) celebrations.push('🎉 Shift Closed Cleanly Today');
    if (streakDays >= 5) celebrations.push(`🔥 ${streakDays}-Day Clean Streak`);
    if (pendingDataFix.openAuditSla === 0) celebrations.push('✨ Zero Open Audit SLA Overdues');

    return res.status(200).json({
      ok: true,
      version: 'v12.0.0',
      role: actor.role,
      branch_code: actor.primaryBranch,
      today_ist: todayIst,
      streak_days: streakDays,
      celebrations,
      kudos: recentKudos,
      buried_gems: buriedGems,
      data_completeness_pills: dataCompletenessPills,
      shift_wrapup: {
        due_at_ist: '18:30',
        prompt_active_now: Boolean(!wrapUpToday && (hour > 18 || (hour === 18 && minute >= 30))),
        completed_today: Boolean(wrapUpToday),
        record: wrapUpToday
      }
    });
  });

  // 3. 30-Second 6:30 PM Shift-End Wrap-Up (1-Click Close Day)
  app.post('/api/v1200/my-day/wrap-up', async (req, res) => {
    setNoStore(res);
    const actor = resolveActorV1200(req, deps);
    if (!actor.email) return res.status(401).json({ ok: false, error: 'Sign in required to submit Shift-End Wrap-Up.' });
    const b = req.body || {};
    const todayIst = todayIstYmd();
    const rec = {
      wrapup_id: `WRP-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      staff_email: actor.email,
      branch_code: cleanStr(b.branch_code || actor.primaryBranch),
      wrapup_date_ist: todayIst,
      calls_done: Math.max(0, Number(b.calls_done || 0)),
      followups_left: Math.max(0, Number(b.followups_left || 0)),
      collections_today_inr: Math.max(0, Number(b.collections_today_inr || 0)),
      mood_tag: cleanStr(b.mood_tag || 'PROUD').toUpperCase(),
      notes: cleanStr(b.notes),
      created_at: new Date().toISOString()
    };
    MEM_V1200.wrapUps.set(`${actor.email}::${todayIst}`, rec);

    const pool = getPool();
    if (pool && typeof pool.query === 'function') {
      await pool.query(
        `INSERT INTO staff_shift_wrapups_v1200 (wrapup_id, staff_email, branch_code, wrapup_date_ist, calls_done, followups_left, collections_today_inr, mood_tag, notes)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
         ON CONFLICT (staff_email, wrapup_date_ist) DO UPDATE SET
           calls_done = EXCLUDED.calls_done,
           followups_left = EXCLUDED.followups_left,
           collections_today_inr = EXCLUDED.collections_today_inr,
           mood_tag = EXCLUDED.mood_tag,
           notes = EXCLUDED.notes`,
        [rec.wrapup_id, rec.staff_email, rec.branch_code, rec.wrapup_date_ist, rec.calls_done, rec.followups_left, rec.collections_today_inr, rec.mood_tag, rec.notes]
      ).catch(() => {});
    }

    return res.status(200).json({
      ok: true,
      celebration_badge: rec.followups_left === 0 ? '🌟 Inbox Zero Closer!' : '🌇 Day Closed Cleanly!',
      wrapup: rec
    });
  });

  // 4. Send Peer Kudos
  app.post('/api/v1200/my-day/kudos', async (req, res) => {
    setNoStore(res);
    const actor = resolveActorV1200(req, deps);
    if (!actor.email) return res.status(401).json({ ok: false, error: 'Sign in required to send Peer Kudos.' });
    const b = req.body || {};
    const toName = cleanStr(b.to_name || b.to_email);
    const msg = cleanStr(b.message);
    if (!toName || msg.length < 4) return res.status(400).json({ ok: false, error: 'Teammate name and kudos message (>= 4 chars) required.' });
    const rec = {
      kudos_id: `KUD-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      from_email: actor.email,
      to_email: cleanLow(b.to_email || toName),
      to_name: toName,
      branch_code: cleanStr(b.branch_code || actor.primaryBranch),
      badge_label: cleanStr(b.badge_label || '🌟 Team Star'),
      message: msg,
      created_at: new Date().toISOString()
    };
    MEM_V1200.kudos.unshift(rec);
    const pool = getPool();
    if (pool && typeof pool.query === 'function') {
      await pool.query(
        `INSERT INTO staff_peer_kudos_v1200 (kudos_id, from_email, to_email, to_name, branch_code, badge_label, message)
         VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [rec.kudos_id, rec.from_email, rec.to_email, rec.to_name, rec.branch_code, rec.badge_label, rec.message]
      ).catch(() => {});
    }
    return res.status(200).json({ ok: true, kudos: rec });
  });

  // 5. 56-Point Mobile Branch Audit Checklist Metadata
  app.get('/api/v1200/branch-audit/checklist', (_req, res) => {
    setNoStore(res);
    return res.status(200).json({
      ok: true,
      version: 'v12.0.0',
      totalPoints: FLAT_56_CHECKPOINTS_V1200.length,
      sections: BRANCH_AUDIT_SECTIONS_V1200
    });
  });

  // 6. Submit 56-Point Mobile Branch Audit (1-Tap Pass/Fail + Optional Photo Proof + Auto-SLA Task on Every FAIL!)
  app.post('/api/v1200/branch-audit/submit', async (req, res) => {
    setNoStore(res);
    const actor = resolveActorV1200(req, deps);
    if (!actor.email) return res.status(401).json({ ok: false, error: 'Sign in required to submit a 56-Point Branch Audit.' });
    if (!actor.canAuditBranches) {
      return res.status(403).json({ ok: false, code: 'BRANCH_AUDIT_FORBIDDEN', error: 'Submitting 56-Point Branch Audits is restricted to CMD, Sub-Admin, Franchise Team, Audit, and Branch Heads.' });
    }
    const b = req.body || {};
    const branchCode = cleanStr(b.branch_code || actor.primaryBranch);
    if (!branchCode) return res.status(400).json({ ok: false, error: 'branch_code is required.' });

    const rawItems = Array.isArray(b.items) ? b.items : [];
    const itemMap = new Map();
    for (const it of rawItems) {
      if (it && it.code) itemMap.set(String(it.code).toUpperCase(), it);
    }

    const auditId = `AUD56-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const evaluatedItems = [];
    const sectionScores = {};
    const autoCreatedSlaTasks = [];
    let passedCount = 0;
    let failedCount = 0;

    for (const sec of BRANCH_AUDIT_SECTIONS_V1200) {
      let sPass = 0;
      let sFail = 0;
      for (const pt of sec.points) {
        const sub = itemMap.get(pt.code) || {};
        const verdict = String(sub.status || 'PASS').toUpperCase() === 'FAIL' ? 'FAIL' : 'PASS';
        const photoRef = cleanStr(sub.photo_proof_ref || sub.photo_url || '');
        const note = cleanStr(sub.note || '');
        if (verdict === 'FAIL') {
          failedCount += 1;
          sFail += 1;
          const slaTask = {
            sla_task_id: `ASLA-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
            audit_id: auditId,
            branch_code: branchCode,
            section_key: sec.key,
            item_code: pt.code,
            item_title: pt.title,
            photo_proof_ref: photoRef,
            assigned_to: cleanStr(b.branch_head_email) || actor.email,
            priority: sec.key === 'DOCUMENTATION' || sec.key === 'INFRASTRUCTURE' ? 'P0_24H_SLA' : 'P1_48H_SLA',
            due_at: new Date(Date.now() + (sec.key === 'DOCUMENTATION' ? 24 : 48) * 3600000).toISOString(),
            status: 'OPEN',
            created_at: new Date().toISOString()
          };
          autoCreatedSlaTasks.push(slaTask);
          MEM_V1200.slaTasks.unshift(slaTask);
        } else {
          passedCount += 1;
          sPass += 1;
        }
        evaluatedItems.push({ code: pt.code, section_key: sec.key, title: pt.title, status: verdict, photo_proof_ref: photoRef, note });
      }
      sectionScores[sec.key] = {
        label: sec.label,
        total: sec.points.length,
        passed: sPass,
        failed: sFail,
        score_pct: Math.round((sPass / sec.points.length) * 100)
      };
    }

    const totalPoints = FLAT_56_CHECKPOINTS_V1200.length;
    const scorePct = Math.round((passedCount / totalPoints) * 10000) / 100;
    const runRec = {
      audit_id: auditId,
      branch_code: branchCode,
      auditor_email: actor.email,
      auditor_role: actor.role,
      total_points: totalPoints,
      passed_count: passedCount,
      failed_count: failedCount,
      score_pct: scorePct,
      section_scores: sectionScores,
      auto_sla_tasks_created: autoCreatedSlaTasks.length,
      created_at: new Date().toISOString()
    };
    MEM_V1200.auditRuns.unshift(runRec);

    const pool = getPool();
    if (pool && typeof pool.query === 'function') {
      await pool.query(
        `INSERT INTO branch_audit_56_runs_v1200 (audit_id, branch_code, auditor_email, auditor_role, total_points, passed_count, failed_count, score_pct, section_scores_json, items_json, auto_sla_tasks_created)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10::jsonb,$11)`,
        [runRec.audit_id, runRec.branch_code, runRec.auditor_email, runRec.auditor_role, runRec.total_points, runRec.passed_count, runRec.failed_count, runRec.score_pct, JSON.stringify(sectionScores), JSON.stringify(evaluatedItems), autoCreatedSlaTasks.length]
      ).catch(() => {});
      for (const t of autoCreatedSlaTasks) {
        await pool.query(
          `INSERT INTO branch_audit_sla_tasks_v1200 (sla_task_id, audit_id, branch_code, section_key, item_code, item_title, photo_proof_ref, assigned_to, priority, due_at, status)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'OPEN')`,
          [t.sla_task_id, t.audit_id, t.branch_code, t.section_key, t.item_code, t.item_title, t.photo_proof_ref, t.assigned_to, t.priority, t.due_at]
        ).catch(() => {});
      }
    }

    return res.status(200).json({
      ok: true,
      audit: runRec,
      auto_sla_tasks: autoCreatedSlaTasks
    });
  });

  // 7. Branch Audit History & Open Auto-SLA Tasks
  app.get('/api/v1200/branch-audit/history', async (req, res) => {
    setNoStore(res);
    const actor = resolveActorV1200(req, deps);
    if (!actor.email) return res.status(401).json({ ok: false, error: 'Sign in required.' });
    if (!actor.canAuditBranches) return res.status(403).json({ ok: false, error: 'Restricted to Audit / Branch Head / Franchise / CMD.' });

    const pool = getPool();
    let runs = MEM_V1200.auditRuns.slice(0, 30);
    let tasks = MEM_V1200.slaTasks.slice(0, 60);
    if (pool && typeof pool.query === 'function') {
      try {
        const [rRuns, rTasks] = await Promise.all([
          pool.query(`SELECT audit_id, branch_code, auditor_email, auditor_role, total_points, passed_count, failed_count, score_pct, section_scores_json AS section_scores, auto_sla_tasks_created, created_at FROM branch_audit_56_runs_v1200 ORDER BY created_at DESC LIMIT 30`),
          pool.query(`SELECT * FROM branch_audit_sla_tasks_v1200 ORDER BY created_at DESC LIMIT 60`)
        ]);
        if (rRuns.rows && rRuns.rows.length) runs = rRuns.rows;
        if (rTasks.rows && rTasks.rows.length) tasks = rTasks.rows;
      } catch (_e) {}
    }

    return res.status(200).json({ ok: true, runs, open_sla_tasks: tasks.filter((t) => t.status === 'OPEN') });
  });
}

module.exports = {
  BRANCH_AUDIT_SECTIONS_V1200,
  FLAT_56_CHECKPOINTS_V1200,
  CMDK_ACTION_CATALOG_V1200,
  filterCmdkActionsForRole,
  ensureV1200JoyfulOsTables,
  mountV1200JoyfulOsRoutes
};
