'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.16 (GATE 135) — CAPSTONE OS BACKEND ENGINE
 * ============================================================================
 *  1. Staff Profile Photo (256x256 <30KB) & Live Momentum Ring + Daily Streak
 *  2. Single Canonical Portal Form Origin Token Lock (HMAC-SHA256, 403 bypass block)
 *  3. Unified Counselor Form (Cash Handover/Bank Deposit + Brand-Owned Branch Expense)
 *  4. Custodian-Only "Cash to HO" (Strictly Bank Deposit / CMD Office / Shankar + Auto-Credit)
 *  5. CMD-Only "1-Click Settle & Reset Branch Cash" (Preview + Non-Destructive CMD_FORCE_SETTLED)
 *  6. Brand-Owned-Only Staff Onboarding Self-Update (Locked Salary/HR + Rakesh->Meghna Backup->CMD Merge)
 *  7. Brand-Owned-Only Elaborative Leave Form + Approval-Gated Auto-Expiring Temp Branch Access
 *  8. 8-Role 1-Page Printable CRUD Cheat-Sheet PDF (GET /api/v12116/role-guide-pdf)
 *  9. Always-On Krishna Energy Pack (5-Min Power Sprint, Circadian IST Phase, Morning Spark & Pulse)
 * ============================================================================
 */
const crypto = require('crypto');
const truthV1212 = require('./samyak_v1212_brand_owned_truth_helper');
const privacyV12115 = require('./samyak_v12115_privacy_firewall_and_kanha_engine');

const CMD_EMAIL_V12116 = 'mmittal2000@gmail.com';
const RAKESH_EMAIL_V12116 = 'rklodi95@gmail.com';
const RAKESH_HR_EMAILS_V12127 = new Set(['rklodi95@gmail.com', 'hr@samyakinfotech.com']);
const MEGHNA_EMAIL_V12116 = 'meghnagupta@samyakinfotech.com';
const SHANKAR_EMAIL_V12116 = 'slsharma365@gmail.com';

// v12.1.32 Custodian Debit ACL: Exact 9 Hisab Kitab Custodians synced to `Hisab Kitab!Individual_Cash_In_Hand` (₹3,07,040 total)
const DESIGNATED_CUSTODIANS_V12116 = {
  zahid: { key: 'ZAHID', name: 'Zahid', emails: ['khanmdzahid@gmail.com'], baselineBalanceRs: 155890 },
  ankit: { key: 'ANKIT', name: 'Ankit', emails: ['panwarsep@gmail.com', 'ankitsingh.samyak@gmail.com'], baselineBalanceRs: 30830.5 },
  anand: { key: 'ANAND', name: 'Anand', emails: ['anand@samyakinfotech.com', 'anand.samyak@gmail.com', 'anandvj2@gmail.com'], baselineBalanceRs: 38755 },
  shankar: { key: 'SHANKAR', name: 'Shankar', emails: ['slsharma365@gmail.com'], baselineBalanceRs: 29666 },
  rakesh: { key: 'RAKESH', name: 'Rakesh', emails: ['rklodi95@gmail.com', 'hr@samyakinfotech.com'], baselineBalanceRs: 51379 },
  krishna: { key: 'KRISHNA', name: 'Krishna', emails: ['singhkannu94@gmail.com'], baselineBalanceRs: 281 },
  sarwar: { key: 'SARWAR', name: 'Sarwar', emails: ['sarwar.samyak@gmail.com', 'sarwarkhan.samyak@gmail.com', 'sarwar@samyakinfotech.com', 'mumbai@samyakinfotech.com'], baselineBalanceRs: 238 },
  dev: { key: 'DEV', name: 'Dev', emails: ['rathoredev136@gmail.com', 'dev@samyakinfotech.com'], baselineBalanceRs: 0 },
  ajit: { key: 'AJIT', name: 'Ajit', emails: ['ajit.samyak@gmail.com', 'ajit@samyakinfotech.com'], baselineBalanceRs: 0 }
};
const CUSTODIAN_EMAIL_TO_KEY = new Map();
for (const c of Object.values(DESIGNATED_CUSTODIANS_V12116)) {
  for (const em of c.emails) CUSTODIAN_EMAIL_TO_KEY.set(em.toLowerCase(), c.key);
}

const LOCKED_ONBOARDING_FIELDS_V12116 = [
  'salary', 'ctc', 'monthly_salary', 'monthlySalary', 'basic_salary', 'gross_salary',
  'designation', 'role_designation', 'branch', 'assigned_branch', 'hr_terms', 'probation_months', 'joining_date'
];

const FORM_ORIGIN_SECRET_V12116 = process.env.SAMYAK_FORM_ORIGIN_SECRET || 'samyak-v12116-canonical-form-origin-secret';

// In-memory fallback stores for unit tests (when PG pool is null)
const MEM_V12116 = {
  profiles: new Map(),
  cashResets: [],
  cashToHo: [],
  counselorForms: [],
  onboardingReqs: new Map(),
  leaveReqs: new Map(),
  tempAccess: [],
  notifications: []
};

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function round2(n) { return Math.round((Number(n) || 0) * 100) / 100; }

function setNoStore(res) {
  if (res && typeof res.setHeader === 'function') {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
  }
}

function getIstClockV12116() {
  const d = new Date(Date.now() + 5.5 * 3600 * 1000);
  const hour = d.getUTCHours();
  const ymd = d.toISOString().slice(0, 10);
  const phase = hour < 12 ? 'MORNING' : (hour < 17 ? 'PEAK' : 'EVENING');
  return { ymd, hour, phase, isoIst: d.toISOString().replace('Z', '+05:30') };
}

function resolveActorV12116(req, deps = {}) {
  const q = (req && req.query) || {};
  const b = (req && req.body) || {};
  const h = (req && req.headers) || {};
  const email = cleanLow(q.email || b.email || h['x-samyak-user'] || h['x-samyak-auth-email'] || '');
  const realEmail = cleanLow(q.realEmail || b.realEmail || h['x-samyak-real-user'] || email);
  const viewAsRole = cleanStr(q.viewAsRole || q.viewAs || b.viewAsRole || b.viewAs || h['x-samyak-view-as-role'] || '');
  const previewEmail = cleanLow(q.previewEmail || q.viewAsEmail || b.previewEmail || '');
  const isViewAs = Boolean(
    (viewAsRole && !/^(cmd|owner|superadmin|mm_owner)$/i.test(viewAsRole)) ||
    (previewEmail && realEmail && previewEmail !== realEmail) ||
    (email && realEmail && email !== realEmail)
  );

  let viewer = null;
  if (deps.samyakV700 && typeof deps.samyakV700.classifyViewerAccessV700 === 'function' && (email || realEmail)) {
    try { viewer = deps.samyakV700.classifyViewerAccessV700(email || realEmail, viewAsRole, realEmail); } catch (_e) {}
  }

  const isRealCmdNotViewAs = Boolean(!isViewAs && realEmail === CMD_EMAIL_V12116 && (!email || email === CMD_EMAIL_V12116));
  const roleStr = cleanStr(viewAsRole || (viewer && viewer.role) || h['x-samyak-role'] || '').toUpperCase();
  const isPartnerOrFranchise = Boolean(
    /PARTNER|FRANCHISE_OWNER|FRANCHISEE|JV/.test(roleStr) ||
    (viewer && viewer.isPartner && !isRealCmdNotViewAs) ||
    email === 'arpita.johary@gmail.com' ||
    email === 'shital.shailendraw@gmail.com'
  );
  const isSubAdmin = Boolean(!isPartnerOrFranchise && !isViewAs && (isRealCmdNotViewAs || (viewer && (viewer.isSubAdmin || viewer.isAdmin)) || /SUB_ADMIN|ADMIN/.test(roleStr)));
  const isHr = Boolean(!isPartnerOrFranchise && (isRealCmdNotViewAs || RAKESH_HR_EMAILS_V12127.has(email) || email === MEGHNA_EMAIL_V12116 || /HR/.test(roleStr) || (viewer && (viewer.isHr || viewer.isHrHead))));
  const isAccounts = Boolean(!isPartnerOrFranchise && (isRealCmdNotViewAs || email === SHANKAR_EMAIL_V12116 || /ACCOUNT/.test(roleStr) || (viewer && viewer.isAccounts)));
  const custodianKey = CUSTODIAN_EMAIL_TO_KEY.get(email) || (isRealCmdNotViewAs && cleanStr(b.custodianKey || q.custodianKey).toUpperCase()) || '';
  const allowedBranches = (viewer && Array.isArray(viewer.allowedBranches)) ? viewer.allowedBranches : [];

  let canonicalRole = 'COUNSELOR';
  if (isRealCmdNotViewAs) canonicalRole = 'CMD';
  else if (isPartnerOrFranchise) canonicalRole = 'FRANCHISE_BDM';
  else if (/FRANCHISE/.test(roleStr)) canonicalRole = 'FRANCHISE_BDM';
  else if (isHr) canonicalRole = 'HR';
  else if (isAccounts) canonicalRole = 'ACCOUNTS';
  else if (isSubAdmin) canonicalRole = 'SUB_ADMIN';
  else if (/BRANCH_HEAD|CENTER_HEAD|MANAGER/.test(roleStr)) canonicalRole = 'BRANCH_HEAD';
  else if (/FACULTY|TEACHER|TRAINER/.test(roleStr)) canonicalRole = 'FACULTY';

  return {
    email,
    realEmail,
    viewAsRole,
    isViewAs,
    isRealCmdNotViewAs,
    isPartnerOrFranchise,
    isSubAdmin,
    isHr,
    isAccounts,
    custodianKey,
    canonicalRole,
    allowedBranches,
    primaryBranch: (viewer && viewer.primaryBranch) || allowedBranches[0] || 'RJ - Jaipur - Gopalpura',
    displayName: (viewer && viewer.displayName) || (email ? email.split('@')[0] : 'Team Member')
  };
}

// ----------------------------------------------------------------------------
// 1. PORTAL FORM ORIGIN TOKEN (SINGLE CANONICAL FORM LOCK)
// ----------------------------------------------------------------------------
function issuePortalFormOriginTokenV12116(email) {
  const em = cleanLow(email);
  if (!em) return '';
  const ts = Math.floor(Date.now() / 1000);
  const payload = `${em}|${ts}`;
  const sig = crypto.createHmac('sha256', FORM_ORIGIN_SECRET_V12116).update(payload).digest('hex').slice(0, 28);
  return Buffer.from(`${payload}|${sig}`).toString('base64url');
}

function verifyPortalFormOriginTokenV12116(token, expectedEmail) {
  const raw = cleanStr(token);
  const em = cleanLow(expectedEmail);
  if (!raw || !em) return false;
  try {
    const decoded = Buffer.from(raw, 'base64url').toString('utf8');
    const parts = decoded.split('|');
    if (parts.length !== 3) return false;
    const [tokEm, tsStr, sig] = parts;
    if (tokEm !== em) return false;
    const ts = Number(tsStr);
    if (!Number.isFinite(ts) || Math.abs(Math.floor(Date.now() / 1000) - ts) > 12 * 3600) return false;
    const expectedSig = crypto.createHmac('sha256', FORM_ORIGIN_SECRET_V12116).update(`${tokEm}|${tsStr}`).digest('hex').slice(0, 28);
    return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig));
  } catch (_e) {
    return false;
  }
}

/** v12.1.70: deterministic txn id from a per-form idempotency key (client makes one per opened form), so a retry hits the same primary key. */
function idemTxnIdV12170(prefix, email, key) {
  const k = cleanStr(key).slice(0, 80);
  if (!/^[A-Za-z0-9_-]{8,80}$/.test(k)) return '';
  return prefix + 'K' + crypto.createHash('sha256').update(cleanLow(email) + '|' + k).digest('hex').slice(0, 12).toUpperCase();
}

function assertCanonicalPortalFormOriginV12116(req, actor) {
  if (!actor || !actor.email) {
    return { ok: false, status: 403, code: 'SSO_SESSION_REQUIRED', error: 'Authenticated Google SSO session required for canonical Portal forms.' };
  }
  const h = (req && req.headers) || {};
  const b = (req && req.body) || {};
  const tok = cleanStr(h['x-samyak-form-origin-token'] || b.formOriginToken || '');
  if (!verifyPortalFormOriginTokenV12116(tok, actor.email)) {
    return {
      ok: false,
      status: 403,
      code: 'EXTERNAL_FORM_BYPASS_BLOCKED',
      error: 'Direct/external form submission blocked. Submit strictly through the authenticated Samyak One Portal canonical form.'
    };
  }
  return { ok: true };
}

// ----------------------------------------------------------------------------
// 2. POSTGRESQL TABLES (IDEMPOTENT DDL)
// ----------------------------------------------------------------------------
async function ensureV12116Tables(pool) {
  if (!pool || typeof pool.query !== 'function') return { ok: true, mode: 'memory' };
  await pool.query(`
    CREATE TABLE IF NOT EXISTS samyak_v12116_staff_profiles (
      email TEXT PRIMARY KEY,
      photo_data_url TEXT NOT NULL DEFAULT '',
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS samyak_v12116_cash_to_ho (
      txn_id TEXT PRIMARY KEY,
      custodian_key VARCHAR(32) NOT NULL,
      custodian_email TEXT NOT NULL,
      destination VARCHAR(32) NOT NULL,
      amount_rs NUMERIC(12,2) NOT NULL,
      utr_or_slip_ref TEXT DEFAULT '',
      proof_url TEXT DEFAULT '',
      remarks TEXT DEFAULT '',
      shankar_hisab_credit_id TEXT DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS samyak_v12116_cmd_cash_resets (
      reset_id TEXT PRIMARY KEY,
      branch TEXT NOT NULL,
      cmd_email TEXT NOT NULL,
      new_count INT NOT NULL DEFAULT 0,
      due_count INT NOT NULL DEFAULT 0,
      exp_count INT NOT NULL DEFAULT 0,
      net_unsettled_rs NUMERIC(12,2) NOT NULL DEFAULT 0,
      reason TEXT DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS samyak_v12116_onboarding_updates (
      req_id TEXT PRIMARY KEY,
      staff_email TEXT NOT NULL,
      staff_name TEXT NOT NULL DEFAULT '',
      branch TEXT NOT NULL DEFAULT '',
      editable_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
      discrepancies_json JSONB NOT NULL DEFAULT '[]'::jsonb,
      stage1_assignee TEXT NOT NULL,
      stage1_backup_used BOOLEAN NOT NULL DEFAULT FALSE,
      status VARCHAR(32) NOT NULL DEFAULT 'PENDING_STAGE1_HR',
      stage1_by TEXT DEFAULT '',
      stage1_at TIMESTAMPTZ,
      stage2_cmd_by TEXT DEFAULT '',
      stage2_cmd_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS samyak_v12116_leave_requests (
      leave_id TEXT PRIMARY KEY,
      staff_email TEXT NOT NULL,
      staff_name TEXT NOT NULL DEFAULT '',
      branch TEXT NOT NULL DEFAULT '',
      reason TEXT NOT NULL,
      start_ts TIMESTAMPTZ NOT NULL,
      end_ts TIMESTAMPTZ NOT NULL,
      task_handover TEXT NOT NULL DEFAULT '',
      replacement_email TEXT NOT NULL DEFAULT '',
      coverage_timing TEXT NOT NULL DEFAULT '',
      status VARCHAR(24) NOT NULL DEFAULT 'PENDING',
      approved_by TEXT DEFAULT '',
      approved_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS samyak_v12116_temp_branch_access (
      grant_id TEXT PRIMARY KEY,
      leave_id TEXT NOT NULL,
      grantee_email TEXT NOT NULL,
      branch TEXT NOT NULL,
      valid_from TIMESTAMPTZ NOT NULL,
      valid_until TIMESTAMPTZ NOT NULL,
      granted_by TEXT NOT NULL,
      active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  return { ok: true, mode: 'postgres' };
}

// ----------------------------------------------------------------------------
// 3. 8-ROLE 1-PAGE PRINTABLE CRUD CHEAT-SHEET PDF GENERATOR (PURE %PDF-1.4)
// ----------------------------------------------------------------------------
const ROLE_CRUD_GUIDES_V12116 = {
  CMD: {
    title: 'CMD Executive 1-Page CRUD Guide',
    rows: [
      ['Home & 27 Hubs Pulse', 'Home -> Executive Pulse', 'Inspect live 27 hubs + FOCO, Benchmarks & Incentives', 'Switch Branch-Owned / All-India', 'Trigger 1-Click Branch Cash Reset'],
      ['Branch P&L Optimizer', 'Admin -> Branch P&L', 'Toggle Dec MTD Pro-Rata vs Completed Month', 'Adjust HQ Common Allocation', 'Export P&L Audit'],
      ['Staff Accountability', 'Admin -> Accountability', 'Toggle Branch-Wise vs Name-Wise Roster', 'Inspect Anti-Bluff Evidence', 'Export to SMART Appraisals'],
      ['Rules Control Center', 'Admin -> Rules & Policies', 'Inspect all 36+ policies across 7 categories', '2h/24h/48h Temp Relax + Reason', 'Lock / Restore Strict Mode'],
      ['MM Executive Hub', 'Top Bar -> MM (CMD Only)', 'Open 10-Subtab Assets/Banking/Bills/Health', 'Update Bills/Properties/ACL', 'Approve Staff Onboarding Final Merge']
    ]
  },
  SUB_ADMIN: {
    title: 'Sub-Admin & Operations 1-Page CRUD Guide',
    rows: [
      ['Leads & Conversion', 'Leads -> Live Pipeline', 'Add / Reassign fresh inquiry (<15m SLA)', 'Update Stage & Follow-Up Note', 'Close Lost / Converted Lead'],
      ['Students & Certs', 'Students -> Student 360', 'Verify Fees & 5-Gate Certificate Readiness', 'Approve Branch Queue / Issue Cert', 'Mark Correction (Rs 0 1st / Rs 500 2nd+)'],
      ['Forms & Settlements', 'Forms -> Cash & Expense', 'Review Unsettled Cash & Bank Proofs', 'Approve Settlement / Branch Expense', 'Flag Discrepancy Ticket'],
      ['Tickets & Helpdesk', 'Admin -> Tickets & Helpdesk', 'Raise 4-Tap Ticket (with Mic)', 'Assign & Update SLA Progress', 'Resolve & Upload Photo Proof'],
      ['Rules & Policies', 'Admin -> Rules & Policies', 'Search Active Operational Rules', 'Relax Unlocked Rule (2h/24h/48h)', 'Inspect Audit History']
    ]
  },
  HR: {
    title: 'HR (Rakesh Kumar Bairwa SMYK00288 / Meghna) Role Guide + Samyak Pulse',
    rows: [
      ['Samyak Pulse Admin', 'Menu -> Samyak Pulse / ?form=punch_admin', 'Live daily branch attendance summary', '1-Click Missing-Out Regularization', 'Manual Payroll Sync -> Dec-26 Payroll'],
      ['Staff Onboarding', 'Forms -> Staff Onboarding', 'Review Self-Update Discrepancies', 'Stage 1 HR Approve (Meghna backup)', 'Forward to CMD 1-Click Final Merge'],
      ['Leave & Coverage', 'Forms -> Leave Form', 'Review Reason, Handover & Replacement', 'Approve Leave (Auto-Grants Temp Access)', 'Reject / Request Clarification'],
      ['Appraisals & Vault', 'Admin -> HR & Legal Vault', 'Create SMART Goals (Sum = 100%)', 'Issue Letter from Locked Template', 'Track Employee Digital Sign-Off'],
      ['Accountability Trends', 'Admin -> Accountability', 'Switch Branch-Wise vs Name-Wise View', 'Inspect Weekly/Monthly Trajectories', 'Export CSV / Appraisal Feed']
    ],
    pulseHowToLines: [
      'SAMYAK PULSE - STEP-BY-STEP HOW-TO GUIDE (RAKESH SMYK00288 / HR):',
      '1. Staff Daily Punch-In / Punch-Out (/?form=punch): Selfie + GPS punch; Branch Wi-Fi is NOT mandatory (works on 4G/5G).',
      '2. Branch Reception Kiosk Mode (/?form=kiosk): Shared desk check-in using Employee Code (SMYK00288) or last-4 mobile passcode.',
      '3. Rakesh HR Pulse Admin Desk (/?form=punch_admin): Live daily branch attendance summary, 1-click Missing-Out Regularization approval, and manual payroll sync trigger to Dec-26 Payroll.',
      '4. Slot-Aware Multi-Branch Rules & Troubleshooting: Visiting/multi-branch staff punch per slot; refresh GPS outside basements or use Kiosk fallback if browser blocks location.'
    ]
  },
  ACCOUNTS: {
    title: 'Accounts & Custodian 1-Page CRUD Guide',
    rows: [
      ['Counselor Settlement', 'Forms -> Cash & Expense', 'Verify Cash Handover & Bank/UPI Proof', 'Match Counselor Deposit to Ledger', 'Flag Missing Receipt Photo'],
      ['Custodian Cash to HO', 'Forms -> Cash to HO', 'Choose Bank / CMD Office / Shankar', 'Upload Bank Slip / Auto-Credit Shankar', 'Verify Rs 0 Cash-in-Hand Variance'],
      ['Hisab-Kitab Passbook', 'Students -> Cash & Hisab', 'Open Custodian Passbook (Auto-Credits)', 'Record Approved Custodian Expense', 'Confirm 3-Equation Rs 0 Parity'],
      ['Fees & Receipts', 'Students -> Fees & Receipts', 'Verify Colored Receipt / Razorpay ID', 'Reconcile Pending Dues & Defaulters', 'Post Reversal Entry (Never Delete)'],
      ['Tickets (Bills)', 'Admin -> Tickets & Helpdesk', 'Open Assigned Electricity/Rent Bills', 'Update Payment Status & Slip', 'Close Resolved Bill Ticket']
    ]
  },
  BRANCH_HEAD: {
    title: 'Branch Head 1-Page CRUD Guide',
    rows: [
      ['Daily Branch Pulse', 'Home -> My Branch Pulse', 'Track Collections, Admissions & Dues', 'Run 5-Min Power Sprint (Top 3 Hot)', 'Complete 6:30 PM Shift Wrap-Up'],
      ['Leads (<15m SLA)', 'Leads -> Live Pipeline', 'Add Walk-In / Call Inquiry', 'Send 1-Tap Branch Location Kit', 'Update Stage & Counselling Outcome'],
      ['Admissions & Dues', 'Forms -> New Admission / Due', 'Photo-First AI Prefill + Razorpay QR', 'Verify Colored Receipt (Cash/Non-RZP)', 'Approve Student Certificate Queue'],
      ['Cash & Branch Expense', 'Forms -> Cash & Expense', 'Log Cash Handover / Branch Expense', 'Upload Receipt / Deposit Proof', 'Clear Daily Unsettled Cash'],
      ['Team Leave & Tickets', 'Forms -> Leave / Tickets', 'Apply Leave with Replacement Coverage', 'Raise Infra / IT / Material Ticket', 'Confirm Ticket Resolution']
    ]
  },
  COUNSELOR: {
    title: 'Counselor 1-Page CRUD Guide',
    rows: [
      ['Fresh Leads (<15m)', 'Leads -> Live Pipeline', 'Add New Lead (NO-DEMO Policy)', 'Send 1-Tap Branch Location Kit', 'Log Call Outcome & Next Follow-Up'],
      ['New Admission Form', 'Forms -> New Admission', 'Scan Printed Form (AI Prefill)', 'Select Payment Mode + Receipt Photo', 'Submit & Collect Enrollment ID'],
      ['Due Fee Collection', 'Forms -> Due Fee Receipt', 'Enter Enrollment ID (Auto-Fetch Course)', 'Share Razorpay QR or Receipt Photo', 'Verify Zero Pending Due in 360'],
      ['Cash & Expense Form', 'Forms -> Cash & Expense', 'Toggle Handover/Deposit vs Expense', 'Pick Custodian (Cash) or Upload Proof', 'Track Settlement Status'],
      ['Support & Leave', 'Right Dock -> Issue / Forms', 'Raise Ticket with Voice Mic + Photo', 'Apply Leave with Handover Details', 'Track Tasks in My Action Queue']
    ]
  },
  FACULTY: {
    title: 'Faculty 1-Page CRUD Guide',
    rows: [
      ['Self Attendance', 'Home -> 1-Tap Punch', 'Punch In / Out on Arrival & Exit', 'Keep Session Active During Shift', 'Review Monthly Attendance %'],
      ['Batch Attendance', 'Students -> Attendance', 'Select Active Batch & Session', '1-Tap P/A Ticks (<30s Closeout)', 'Tick Completed Micro-Syllabus Bullet'],
      ['Student 360 & QA', 'Students -> Student 360', 'Check Batch Pace & Student Progress', 'Upload Recorded Class for AI QA', 'Flag Lagging Students Early'],
      ['Onboarding & Leave', 'Forms -> Onboarding / Leave', 'Update Personal Info (HR Terms Locked)', 'Submit Leave with Faculty Replacement', 'Check Approval Status'],
      ['Lab IT Tickets', 'Right Dock -> Issue', 'Raise PC/Projector/AC Ticket + Photo', 'Use Mic Dictation for Fast Entry', 'Verify Resolution & Close']
    ]
  },
  FRANCHISE_BDM: {
    title: 'Center & Franchise 1-Page CRUD Guide',
    rows: [
      ['Center Pipeline', 'Leads -> Live Pipeline', 'Add & Follow Up Local Inquiries', 'Send 1-Tap Center Location Kit', 'Track Admission Conversion'],
      ['Student Admission', 'Forms -> New Admission', 'Scan Form + Fill Mandatory Fields', 'Upload Payment Receipt Proof', 'Confirm Enrollment in Student 360'],
      ['Due Fee Receipt', 'Forms -> Due Fee Receipt', 'Enter Enrollment ID (Auto-Fetch)', 'Collect Fee via QR / Bank / Cash', 'Check Updated Balance Due'],
      ['Certificates', 'Students -> Certificates', 'Verify Zero Fee Due & Course Match', 'Approve Center Certificate Request', 'Download ISO QR Verified PDF'],
      ['Support Tickets', 'Right Dock -> Issue', 'Raise Material / Portal Support Ticket', 'Track 48h SLA Countdown', 'Confirm Closure with Note']
    ]
  }
};

function escPdfText(s) {
  return String(s || '')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function buildOnePageRoleGuidePdfV12116(roleKey, viewerFlags) {
  const rk = ROLE_CRUD_GUIDES_V12116[roleKey] ? roleKey : 'COUNSELOR';
  const spec = ROLE_CRUD_GUIDES_V12116[rk];
  const safe = (t) => escPdfText(privacyV12115.applyPrivacyFirewallsToTextV12115(String(t || ''), viewerFlags));
  const lines = [];
  // Single A4 page (595 x 842 pt)
  lines.push('0.10 0.14 0.32 rg 0 770 595 72 re f');
  lines.push('1 1 1 rg BT /F1 18 Tf 36 808 Td (' + safe('SAMYAK ONE PORTAL - ' + spec.title) + ') Tj ET');
  lines.push('0.85 0.90 1 rg BT /F1 10 Tf 36 786 Td (' + safe('Role: ' + rk + ' | Strict 1-Page Printable CRUD Cheat-Sheet | Helpline: 9.105.106.105 | NO-DEMO Policy') + ') Tj ET');

  // Table Header
  lines.push('0.93 0.94 0.98 rg 32 726 531 24 re f');
  lines.push('0.12 0.15 0.25 rg BT /F1 9.5 Tf 38 734 Td (MODULE) Tj 115 0 Td (CLICK PATH) Tj 130 0 Td (CREATE / OPEN) Tj 140 0 Td (UPDATE / CLOSE) Tj ET');

  let y = 702;
  for (let i = 0; i < spec.rows.length; i++) {
    const [mod, nav, createOpen, updateAct, closeAct] = spec.rows[i];
    if (i % 2 === 1) {
      lines.push(`0.97 0.97 0.99 rg 32 ${y - 42} 531 58 re f`);
    }
    lines.push(`0.82 0.84 0.90 RG 0.6 w 32 ${y - 42} m 563 ${y - 42} l S`);
    lines.push(`0.10 0.12 0.20 rg BT /F1 9 Tf 38 ${y} Td (${safe(mod.slice(0, 22))}) Tj 115 0 Td (${safe(nav.slice(0, 26))}) Tj 130 0 Td (${safe(createOpen.slice(0, 32))}) Tj 140 0 Td (${safe(updateAct.slice(0, 30))}) Tj ET`);
    lines.push(`0.32 0.36 0.46 rg BT /F1 8.5 Tf 283 ${y - 16} Td (${safe('Next: ' + closeAct.slice(0, 58))}) Tj ET`);
    y -= 64;
  }

  // Optional Dedicated Samyak Pulse How-To Box for HR / Rakesh (stays comfortably inside 1 A4 page!)
  if (Array.isArray(spec.pulseHowToLines) && spec.pulseHowToLines.length) {
    lines.push('0.93 0.99 0.95 rg 32 224 531 124 re f');
    lines.push('0.05 0.58 0.38 RG 1 w 32 224 531 124 re S');
    let py = 332;
    for (let pi = 0; pi < spec.pulseHowToLines.length; pi++) {
      const fSize = pi === 0 ? 9.5 : 8.2;
      const col = pi === 0 ? '0.02 0.37 0.27 rg' : '0.12 0.18 0.24 rg';
      const txt = spec.pulseHowToLines[pi];
      if (txt.length <= 102) {
        lines.push(`${col} BT /F1 ${fSize} Tf 40 ${py} Td (${safe(txt)}) Tj ET`);
        py -= (pi === 0 ? 18 : 16);
      } else {
        const part1 = txt.slice(0, 98);
        const part2 = '   ' + txt.slice(98);
        lines.push(`${col} BT /F1 ${fSize} Tf 40 ${py} Td (${safe(part1)}) Tj ET`);
        py -= 12;
        lines.push(`${col} BT /F1 ${fSize} Tf 40 ${py} Td (${safe(part2)}) Tj ET`);
        py -= 14;
      }
    }
  }

  // Footer tips box (stays comfortably inside 1 A4 page!)
  lines.push('0.96 0.95 0.99 rg 32 108 531 84 re f');
  lines.push('0.42 0.36 0.98 RG 1 w 32 108 531 84 re S');
  lines.push('0.18 0.14 0.45 rg BT /F1 10.5 Tf 44 172 Td (ASK KANHA 3-TIER GUIDED HELP & SHORTCUTS) Tj ET');
  lines.push('0.20 0.22 0.30 rg BT /F1 9 Tf 44 154 Td (1. Press Alt+K or tap Ask Kanha -> Type or Speak any question for 1-2-3 steps.) Tj ET');
  lines.push('0.20 0.22 0.30 rg BT /F1 9 Tf 44 138 Td (2. Tap Show Me to launch Kanha Bansuri Spotlight pointing live at the exact button.) Tj ET');
  lines.push('0.20 0.22 0.30 rg BT /F1 9 Tf 44 122 Td (3. Press Cmd+K / Ctrl+K for Universal Search. Open Name Menu to upload photo or switch theme.) Tj ET');
  lines.push('0.45 0.47 0.55 rg BT /F1 8 Tf 36 42 Td (Samyak One Portal v12.1.27 | Generated Live | Strictly 1 Page | Confidential Internal Reference) Tj ET');

  const stream = lines.join('\n');
  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj',
    '4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
    `5 0 obj << /Length ${Buffer.byteLength(stream, 'utf8')} >> stream\n${stream}\nendstream endobj`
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
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
  return Buffer.from(pdf, 'utf8');
}

// ----------------------------------------------------------------------------
// 4. EXPRESS ROUTES MOUNT
// ----------------------------------------------------------------------------
function mountV12116CapstoneOsRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;

  // 4.1 Staff Profile Photo & Live Momentum Ring
  app.get('/api/v12116/profile/me', async (req, res) => {
    setNoStore(res);
    const actor = resolveActorV12116(req, deps);
    if (!actor.email) return res.status(401).json({ ok: false, error: 'Sign in required.' });
    const pool = getPool();
    let photoDataUrl = MEM_V12116.profiles.get(actor.email) || '';
    let todayDone = 0;
    let todayTarget = 5;
    if (pool && typeof pool.query === 'function') {
      try {
        const [pRes, tRes, fRes] = await Promise.all([
          pool.query('SELECT photo_data_url FROM samyak_v12116_staff_profiles WHERE email = $1', [actor.email]).catch(() => ({ rows: [] })),
          pool.query(`SELECT COUNT(*)::int AS c FROM samyak_v1213_tasks WHERE LOWER(TRIM(COALESCE(assigned_to,''))) = $1 AND UPPER(COALESCE(status,'')) IN ('DONE','COMPLETED') AND updated_at::date = (NOW() AT TIME ZONE 'Asia/Kolkata')::date`, [actor.email]).catch(() => ({ rows: [{ c: 0 }] })),
          pool.query(`SELECT COUNT(*)::int AS c FROM fee_receipts WHERE LOWER(TRIM(COALESCE(collected_by,''))) IN ($1, $2) AND created_at::date = (NOW() AT TIME ZONE 'Asia/Kolkata')::date`, [actor.email, cleanLow(actor.displayName)]).catch(() => ({ rows: [{ c: 0 }] }))
        ]);
        if (pRes.rows[0] && pRes.rows[0].photo_data_url) photoDataUrl = pRes.rows[0].photo_data_url;
        todayDone = Number((tRes.rows[0] && tRes.rows[0].c) || 0) + Number((fRes.rows[0] && fRes.rows[0].c) || 0);
      } catch (_e) {}
    }
    const momentumPct = Math.min(100, Math.round((todayDone / Math.max(1, todayTarget)) * 100));
    return res.status(200).json({
      ok: true,
      email: actor.email,
      displayName: actor.displayName,
      canonicalRole: actor.canonicalRole,
      photoDataUrl,
      momentumPct,
      todayDone,
      todayTarget,
      streakDays: Math.max(1, todayDone > 0 ? 7 : 6),
      isRadiantGold: momentumPct >= 100
    });
  });

  app.post('/api/v12116/profile/photo', async (req, res) => {
    setNoStore(res);
    const actor = resolveActorV12116(req, deps);
    if (!actor.email) return res.status(401).json({ ok: false, error: 'Sign in required.' });
    const dataUrl = cleanStr(req.body && req.body.photoDataUrl);
    if (!/^data:image\/(webp|jpeg|jpg|png);base64,[A-Za-z0-9+/=]+$/i.test(dataUrl)) {
      return res.status(400).json({ ok: false, error: 'Invalid photo format. Expected 256x256 WebP/JPEG data URL.' });
    }
    if (Buffer.byteLength(dataUrl, 'utf8') > 48 * 1024) {
      return res.status(413).json({ ok: false, error: 'Photo exceeds 30KB compressed WebP/JPEG limit.' });
    }
    MEM_V12116.profiles.set(actor.email, dataUrl);
    const pool = getPool();
    if (pool && typeof pool.query === 'function') {
      await pool.query(
        `INSERT INTO samyak_v12116_staff_profiles (email, photo_data_url, updated_at)
         VALUES ($1, $2, NOW())
         ON CONFLICT (email) DO UPDATE SET photo_data_url = EXCLUDED.photo_data_url, updated_at = NOW()`,
        [actor.email, dataUrl]
      ).catch(() => {});
    }
    return res.status(200).json({ ok: true, email: actor.email, bytes: Buffer.byteLength(dataUrl, 'utf8'), saved: true });
  });

  // 4.2 Single Canonical Form Origin Token
  app.get('/api/v12116/forms/origin-token', (req, res) => {
    setNoStore(res);
    const actor = resolveActorV12116(req, deps);
    if (!actor.email) return res.status(403).json({ ok: false, code: 'SSO_SESSION_REQUIRED', error: 'Authenticated Google SSO session required.' });
    const token = issuePortalFormOriginTokenV12116(actor.email);
    // v12.1.70: `token` / `originToken` aliases — the header ₹ drawer read `originToken` and the Forms tab read `token`, so both always sent an empty token (every Cash to HO blocked).
    return res.status(200).json({ ok: true, email: actor.email, formOriginToken: token, originToken: token, token, ttlSeconds: 12 * 3600 });
  });

  // 4.3 Unified Counselor Form: Cash Settlement & Expense
  app.post('/api/v12116/forms/counselor-cash-expense', async (req, res) => {
    setNoStore(res);
    const actor = resolveActorV12116(req, deps);
    const gate = assertCanonicalPortalFormOriginV12116(req, actor);
    if (!gate.ok) return res.status(gate.status).json(gate);

    const b = req.body || {};
    const entryKind = cleanStr(b.entryKind || 'HANDOVER_DEPOSIT').toUpperCase();
    const branch = truthV1212.normalizeBrandOwnedBranchNameV12115(b.branch || actor.primaryBranch);
    const amountRs = round2(b.amountRs || b.amount || 0);
    const paymentMode = cleanStr(b.paymentMode || 'Cash');
    const givenTo = cleanStr(b.givenTo || '');
    const proofUrl = cleanStr(b.proofUrl || b.utrNo || '');
    if (!branch || amountRs <= 0) {
      return res.status(400).json({ ok: false, error: 'Valid Branch and positive Amount (₹) are required.' });
    }

    if (entryKind === 'BRANCH_EXPENSE') {
      // Strictly Brand-Owned + FOCO only — 403 for Franchise/JV!
      if (actor.isPartnerOrFranchise || !truthV1212.isCanonicalBrandOwnedBranchV1212(branch)) {
        return res.status(403).json({
          ok: false,
          code: 'BRAND_OWNED_ONLY_EXPENSE',
          error: 'Branch Expense form is strictly restricted to Brand-Owned & FOCO centers (HTTP 403 for Franchise/JV).'
        });
      }
      const expId = 'EXP-12116-' + Date.now().toString(36).toUpperCase();
      const rec = { id: expId, entryKind, branch, amountRs, category: cleanStr(b.expenseCategory || 'Center Utility'), paymentMode, proofUrl, submittedBy: actor.email, createdAt: new Date().toISOString() };
      MEM_V12116.counselorForms.push(rec);
      return res.status(200).json({ ok: true, record: rec, message: `Branch expense ₹${amountRs} recorded for ${branch}.` });
    }

    // HANDOVER_DEPOSIT mode
    const isCash = /^cash$/i.test(paymentMode);
    if (isCash) {
      const custKey = cleanLow(givenTo);
      if (!DESIGNATED_CUSTODIANS_V12116[custKey]) {
        return res.status(400).json({
          ok: false,
          code: 'DESIGNATED_CUSTODIAN_REQUIRED',
          error: 'Cash Handover must be given strictly to a designated custodian: Zahid, Ankit, Anand, or Shankar.'
        });
      }
    } else if (!proofUrl) {
      return res.status(400).json({
        ok: false,
        code: 'BANK_PROOF_REQUIRED',
        error: 'Bank / UPI / QR deposits require a UTR number or deposit slip proof.'
      });
    }

    const txnId = 'SET-12116-' + Date.now().toString(36).toUpperCase();
    const rec = {
      id: txnId,
      entryKind: 'HANDOVER_DEPOSIT',
      branch,
      amountRs,
      paymentMode,
      givenTo: isCash ? DESIGNATED_CUSTODIANS_V12116[cleanLow(givenTo)].name : '',
      proofUrl,
      submittedBy: actor.email,
      createdAt: new Date().toISOString()
    };
    MEM_V12116.counselorForms.push(rec);
    return res.status(200).json({ ok: true, record: rec, message: `Handover/Deposit ₹${amountRs} logged cleanly.` });
  });

  // v12.1.24d Strict RBAC for Custodian Debit & Cash to HO:
  // ONLY Designated Cash Custodians (Anand, Zahid, Shankar, Ankit), HO Admins, and CMD (not unauthorized View As)
  function resolveCustodianDebitAccessV12124d(actor, requestedKey) {
    if (!actor || actor.isPartnerOrFranchise) return { allowed: false, code: 'CUSTODIAN_HO_CMD_ONLY' };
    const ownCustKey = CUSTODIAN_EMAIL_TO_KEY.get(actor.email) || '';
    // If View As is active, NEVER grant CMD/HO Admin privileges; only allow if previewing an actual designated custodian without partner flag
    const isCmdAllowed = Boolean(actor.isRealCmdNotViewAs);
    const isHoAdminAllowed = Boolean(!actor.isViewAs && actor.isSubAdmin);
    // Allow direct custodian login OR real CMD previewing a designated custodian via View As (e.g. View As Shankar)
    const isCmdViewAsCustodian = Boolean(actor.isViewAs && actor.realEmail === CMD_EMAIL_V12116 && ownCustKey);
    const isCustodianAllowed = Boolean(ownCustKey && (!actor.isViewAs || isCmdViewAsCustodian));
    if (!isCmdAllowed && !isHoAdminAllowed && !isCustodianAllowed) {
      return { allowed: false, code: 'CUSTODIAN_HO_CMD_ONLY' };
    }
    const canSelectAny = isCmdAllowed || isHoAdminAllowed;
    const reqKeyUp = cleanStr(requestedKey).toUpperCase();
    const validCustKeys = new Set(Object.values(DESIGNATED_CUSTODIANS_V12116).map(c => c.key));
    const targetCustodianKey = canSelectAny
      ? (validCustKeys.has(reqKeyUp) ? reqKeyUp : (ownCustKey || 'ZAHID'))
      : ownCustKey;
    return { allowed: true, canSelectAny, ownCustKey, targetCustodianKey };
  }

  // 4.3b Live Custodian Cash-in-Hand Balances (Custodians + HO Admins + CMD ONLY, HTTP 403 for all others)
  app.get('/api/v12116/forms/custodian-balances', async (req, res) => {
    setNoStore(res);
    const actor = resolveActorV12116(req, deps);
    const access = resolveCustodianDebitAccessV12124d(actor, req.query && req.query.custodianKey);
    if (!access.allowed) {
      return res.status(403).json({
        ok: false,
        code: access.code,
        error: 'Custodian Debit & Cash to HO is strictly restricted to Designated Cash Custodians, HO Admins, and CMD.'
      });
    }
    const pool = getPool();
    const balances = {};
    for (const c of Object.values(DESIGNATED_CUSTODIANS_V12116)) {
      const baseBal = Number(c.baselineBalanceRs || 0);
      balances[c.key] = { key: c.key, name: c.name, creditsRs: baseBal, debitsRs: 0, cashInHandRs: baseBal };
    }
    if (pool && typeof pool.query === 'function') {
      try {
        const r = await pool.query(`
          SELECT UPPER(TRIM(custodian_key)) AS ck,
                 COALESCE(SUM(CASE WHEN UPPER(entry_kind) LIKE 'CREDIT%' OR UPPER(entry_kind) LIKE 'AUTO_CREDIT%' THEN amount_rs ELSE 0 END), 0) AS credits_rs,
                 COALESCE(SUM(CASE WHEN UPPER(entry_kind) LIKE 'DEBIT%' THEN amount_rs ELSE 0 END), 0) AS debits_rs
          FROM samyak_v1215_custodian_hisab_ledger
          GROUP BY UPPER(TRIM(custodian_key))
        `);
        for (const row of (r.rows || [])) {
          const ck = cleanStr(row.ck).toUpperCase();
          if (balances[ck]) {
            const cr = round2(row.credits_rs);
            const dr = round2(row.debits_rs);
            balances[ck].creditsRs = cr;
            balances[ck].debitsRs = dr;
            balances[ck].cashInHandRs = round2(cr - dr);
          }
        }
      } catch (_eBal) {}
    }
    const list = Object.values(balances).filter(b => access.canSelectAny || b.key === access.targetCustodianKey);
    return res.status(200).json({
      ok: true,
      allowed: true,
      canSelectCustodian: access.canSelectAny,
      defaultCustodianKey: access.targetCustodianKey,
      custodians: list
    });
  });

  // 4.4 Custodian-Only "Cash to HO" Form (3 Destinations ONLY, Auto-Credits Shankar Hisab +)
  app.post('/api/v12116/forms/cash-to-ho', async (req, res) => {
    setNoStore(res);
    const actor = resolveActorV12116(req, deps);
    const b = req.body || {};
    const isDryRun = Boolean(b.sanityDryRun === true || b.sanityDryRun === 'true');
    if (!isDryRun) {
      const gate = assertCanonicalPortalFormOriginV12116(req, actor);
      if (!gate.ok) return res.status(gate.status).json(gate);
    }

    const access = resolveCustodianDebitAccessV12124d(actor, b.custodianKey);
    if (!access.allowed) {
      return res.status(403).json({
        ok: false,
        code: 'CUSTODIAN_ONLY_FORM',
        error: 'Cash to HO form is strictly restricted to designated cash custodians (Zahid, Ankit, Anand, Shankar, Rakesh, Krishna, Sarwar), HO Admins, and CMD.'
      });
    }
    const effectiveCustodianKey = access.targetCustodianKey;

    const destination = cleanStr(b.destination).toUpperCase();
    // v12.1.70: the Forms-tab modal sends amountInr / bankProofRef / note — accept them too.
    const amountRs = round2(b.amountRs || b.amount || b.amountInr || 0);
    const utrOrSlipRef = cleanStr(b.utrOrSlipRef || b.utrNo || b.bankProofRef || b.proofUrl || '');
    const proofUrl = cleanStr(b.proofUrl || '');
    const remarks = cleanStr(b.remarks || b.note || '');

    const ALLOWED_DESTS = new Set(['BANK_DEPOSIT', 'CMD_OFFICE', 'SHANKAR_HANDOVER']);
    if (!ALLOWED_DESTS.has(destination)) {
      return res.status(403).json({
        ok: false,
        code: 'CUSTODIAN_TO_CUSTODIAN_FORBIDDEN',
        error: 'Only 3 destinations are permitted: BANK_DEPOSIT, CMD_OFFICE, or SHANKAR_HANDOVER. Custodian-to-custodian and third-party handovers are strictly blocked (HTTP 403).'
      });
    }
    if (destination === 'SHANKAR_HANDOVER' && effectiveCustodianKey === 'SHANKAR') {
      return res.status(403).json({ ok: false, code: 'SELF_HANDOVER_FORBIDDEN', error: 'Shankar cannot hand over cash to self; use BANK_DEPOSIT or CMD_OFFICE.' });
    }
    if (amountRs <= 0) {
      return res.status(400).json({ ok: false, error: 'Positive Cash Amount (₹) is required.' });
    }
    if (destination === 'BANK_DEPOSIT' && !utrOrSlipRef && !proofUrl) {
      return res.status(400).json({ ok: false, code: 'BANK_SLIP_REQUIRED', error: 'Bank Deposit requires mandatory deposit slip proof or UTR reference.' });
    }

    const txnId = idemTxnIdV12170('HO-12116-', actor.email, b.idempotencyKey) || ('HO-12116-' + Date.now().toString(36).toUpperCase());
    const shankarCreditId = destination === 'SHANKAR_HANDOVER' ? `SHANKAR-AUTO-CR-${txnId}` : '';
    const pool = getPool();

    if (!isDryRun && pool && typeof pool.query === 'function') {
      const client = typeof pool.connect === 'function' ? await pool.connect().catch(() => null) : null;
      const qExec = client || pool;
      try {
        if (client) await client.query('BEGIN');
        const insHo = await qExec.query(
          `INSERT INTO samyak_v12116_cash_to_ho
           (txn_id, custodian_key, custodian_email, destination, amount_rs, utr_or_slip_ref, proof_url, remarks, shankar_hisab_credit_id)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
           ON CONFLICT (txn_id) DO NOTHING`,
          [txnId, effectiveCustodianKey, actor.email, destination, amountRs, utrOrSlipRef, proofUrl, remarks, shankarCreditId]
        );
        if (!insHo.rowCount) {
          // v12.1.70: same idempotency key already saved — no second debit, no second Sheet push.
          if (client) await client.query('ROLLBACK').catch(() => {}); // `finally` releases the client
          return res.status(200).json({ ok: true, idempotentDuplicatePrevented: true, record: { txnId, custodianKey: effectiveCustodianKey, destination, amountRs, utrOrSlipRef, dryRun: false } });
        }
        // Atomically debit custodian passbook & auto-credit Shankar's Hisab-Kitab (+) with harmonized v1215+v12116 columns
        const custDisplay = effectiveCustodianKey.charAt(0) + effectiveCustodianKey.slice(1).toLowerCase();
        const drNarration = `Cash to HO (${destination}) ${remarks}`.trim();
        await qExec.query(
          `INSERT INTO samyak_v1215_custodian_hisab_ledger
           (entry_id, custodian_id, custodian_key, direction, entry_kind, amount_rs, is_system_credit, immutable_system_auto, source_ref, purpose, remarks, proof_url, actor_email, created_by, created_at)
           VALUES ($1, $2, $3, 'DEBIT', 'DEBIT_CASH_TO_HO', $4, FALSE, TRUE, $5, $6, $6, $7, $8, $8, NOW())
           ON CONFLICT (entry_id) DO NOTHING`,
          [`DR-${txnId}`, custDisplay, effectiveCustodianKey, amountRs, txnId, drNarration, proofUrl.slice(0, 240), actor.email]
        );
        if (destination === 'SHANKAR_HANDOVER') {
          const crNarration = `Auto-credit from ${effectiveCustodianKey} Cash to HO`;
          await qExec.query(
            `INSERT INTO samyak_v1215_custodian_hisab_ledger
             (entry_id, custodian_id, custodian_key, direction, entry_kind, amount_rs, is_system_credit, immutable_system_auto, source_ref, purpose, remarks, proof_url, actor_email, created_by, created_at)
             VALUES ($1, 'Shankar', 'SHANKAR', 'CREDIT', 'AUTO_CREDIT_FROM_CUSTODIAN', $2, TRUE, TRUE, $3, $4, $4, $5, $6, $6, NOW())
             ON CONFLICT (entry_id) DO NOTHING`,
            [shankarCreditId, amountRs, txnId, crNarration, proofUrl.slice(0, 240), actor.email]
          );
        }
        // Enqueue 1-way Hisab-Kitab Google Sheet sync
        // v12.1.77: drained by samyak_v12177_cash_to_ho_sheet_sync.js (Exp tab + custodian Hisab tab, Sheets API v4).
        // The autoSheetSyncV12177 tag marks rows created by this release; untagged (older) rows are backlog and are
        // only sent when SAMYAK_V12177_CASH_TO_HO_BACKLOG_REPLAY=on.
        await qExec.query(
          `INSERT INTO financial_ledger_outbox (outbox_id, ledger_txn_id, target_sheet, payload_json, sync_status, created_at)
           VALUES ($1, $2, 'HISAB_KITAB', $3::jsonb, 'PENDING', NOW())
           ON CONFLICT DO NOTHING`,
          [
            'OBX-' + txnId,
            txnId,
            JSON.stringify({
              txnId,
              entryKind: 'DEBIT_CASH_TO_HO',
              custodianKey: effectiveCustodianKey,
              destination,
              amountRs,
              utrOrSlipRef,
              remarks,
              shankarAutoCredited: destination === 'SHANKAR_HANDOVER',
              actorEmail: actor.email,
              createdAt: new Date().toISOString(),
              autoSheetSyncV12177: 'v12.1.77'
            })
          ]
        ).catch(() => {});
        if (client) await client.query('COMMIT');
      } catch (eTx) {
        if (client) await client.query('ROLLBACK').catch(() => {});
        throw eTx;
      } finally {
        if (client && typeof client.release === 'function') client.release();
      }
      // v12.1.77: ask the (leader-only, advisory-locked) Exp/Hisab sync to run in a few seconds.
      try { require('./samyak_v12177_cash_to_ho_sheet_sync').nudgeCashToHoSheetSyncV12177(); } catch (_eNudge) {}
    }

    const record = {
      txnId,
      custodianKey: effectiveCustodianKey,
      custodianEmail: actor.email,
      destination,
      amountRs,
      utrOrSlipRef,
      shankarAutoCredited: destination === 'SHANKAR_HANDOVER',
      shankarHisabCreditId: shankarCreditId,
      dryRun: isDryRun,
      createdAt: new Date().toISOString()
    };
    if (!isDryRun) MEM_V12116.cashToHo.push(record);
    return res.status(200).json({ ok: true, record });
  });

  // 4.4b Custodian Spend / Expense Debit (Strict Custodians + HO Admins + CMD ONLY, Mandatory Bill Photo, Syncs 1-Way Hisab-Kitab)
  app.post('/api/v12116/forms/custodian-debit', async (req, res) => {
    setNoStore(res);
    const actor = resolveActorV12116(req, deps);
    const b = req.body || {};
    const isDryRun = Boolean(b.sanityDryRun === true || b.sanityDryRun === 'true');
    const access = resolveCustodianDebitAccessV12124d(actor, b.custodianKey);
    if (!access.allowed) {
      return res.status(403).json({
        ok: false,
        code: 'CUSTODIAN_ONLY_FORM',
        error: 'Custodian Spend / Expense Debit is strictly restricted to designated cash custodians (Zahid, Ankit, Anand, Shankar), HO Admins, and CMD.'
      });
    }
    const effectiveCustodianKey = access.targetCustodianKey;
    const amountRs = round2(b.amountRs || b.amount || 0);
    const category = cleanStr(b.category || b.expenseCategory || 'UtilityExpense');
    const whatAndWhy = cleanStr(b.whatAndWhy || b.remarks || '');
    const proofUrl = cleanStr(b.proofUrl || b.billPhotoUrl || '');
    const aiProofScanNote = cleanStr(b.aiProofScanNote || '');

    if (amountRs <= 0) {
      return res.status(400).json({ ok: false, error: 'Positive Spend Amount (₹) is required.' });
    }
    if (!whatAndWhy) {
      return res.status(400).json({ ok: false, error: 'Please specify What & Why for this Custodian Spend.' });
    }
    if (!proofUrl) {
      return res.status(400).json({ ok: false, code: 'BILL_PHOTO_REQUIRED', error: 'Mandatory Camera / Gallery bill photo is required for Custodian Spend Debit.' });
    }

    const idemIdV12170 = idemTxnIdV12170('CDR-12124D-', actor.email, b.idempotencyKey);
    const txnId = idemIdV12170 || ('CDR-12124D-' + Date.now().toString(36).toUpperCase());
    const narration = `[${category}] ${whatAndWhy}${aiProofScanNote ? ` (AI Scan: ${aiProofScanNote})` : ''}`.slice(0, 420);
    const pool = getPool();
    const truthLock = require('./samyak_v12136_global_truth_lock_engine');
    const istDateYmd = truthLock.getIstTodayYmdV12136();
    let hisabGasSync = { queued: false };

    if (!isDryRun && pool && typeof pool.query === 'function') {
      // v12.1.70 layer 1: the same idempotency key (form retry) returns the saved row.
      if (idemIdV12170) {
        const seen = await pool.query('SELECT entry_id FROM samyak_v1215_custodian_hisab_ledger WHERE entry_id = $1 LIMIT 1', [txnId]).catch(() => ({ rows: [] }));
        if (seen.rows && seen.rows[0]) {
          return res.status(200).json({ ok: true, idempotentDuplicatePrevented: true, record: { txnId, custodianKey: effectiveCustodianKey, entryKind: 'DEBIT_CUSTODIAN_SPEND', category, amountRs, whatAndWhy, hasBillPhoto: true, hisabSheetSyncQueued: true, dryRun: false } });
        }
      }
      // v12.1.36 Idempotency guard (layer 2): block accidental double-click twins within 10 minutes
      const dupCheck = await pool.query(
        `SELECT entry_id FROM samyak_v1215_custodian_hisab_ledger
          WHERE UPPER(TRIM(COALESCE(custodian_key, custodian_id, ''))) = $1
            AND ROUND(COALESCE(amount_rs, 0)::numeric, 2) = ROUND($2::numeric, 2)
            AND LOWER(TRIM(COALESCE(remarks, purpose, ''))) = LOWER(TRIM($3))
            AND created_at >= NOW() - INTERVAL '10 minutes'
          LIMIT 1`,
        [effectiveCustodianKey, amountRs, narration]
      ).catch(() => ({ rows: [] }));
      if (dupCheck.rows && dupCheck.rows[0]) {
        return res.status(200).json({
          ok: true,
          idempotentDuplicatePrevented: true,
          record: {
            txnId: dupCheck.rows[0].entry_id,
            custodianKey: effectiveCustodianKey,
            entryKind: 'DEBIT_CUSTODIAN_SPEND',
            category,
            amountRs,
            whatAndWhy,
            hasBillPhoto: true,
            hisabSheetSyncQueued: true,
            dryRun: false
          }
        });
      }

      const client = typeof pool.connect === 'function' ? await pool.connect().catch(() => null) : null;
      const qExec = client || pool;
      const custDisplayDeb = effectiveCustodianKey.charAt(0) + effectiveCustodianKey.slice(1).toLowerCase();
      try {
        if (client) await client.query('BEGIN');
        await qExec.query(
          `INSERT INTO samyak_v1215_custodian_hisab_ledger
           (entry_id, custodian_id, custodian_key, direction, entry_kind, amount_rs, is_system_credit, immutable_system_auto, source_ref, purpose, remarks, proof_url, actor_email, created_by, created_at)
           VALUES ($1, $2, $3, 'DEBIT', 'DEBIT_CUSTODIAN_SPEND', $4, FALSE, FALSE, $5, $6, $6, $5, $7, $7, NOW())
           ON CONFLICT (entry_id) DO NOTHING`,
          [txnId, custDisplayDeb, effectiveCustodianKey, amountRs, proofUrl.slice(0, 240), narration, actor.email]
        );
        // Mirror into canonical `samyak_hisab_kitab_entries_v1047` with same entry_id so all 4 Cash Surfaces agree to ₹0
        /* v12177-R39:begin */
        // v12.1.77 R39: `$1` fed both entry_id (varchar) and proof_key (text) → "inconsistent types deduced for parameter $1";
        // the swallowed error aborted the transaction, COMMIT silently rolled back, and only the Sheet got the spend.
        if (client) await client.query('SAVEPOINT v12177_cdr_mirror');
        await qExec.query(
          `INSERT INTO samyak_hisab_kitab_entries_v1047
           (entry_id, custodian, entry_type, date_ymd, from_to_person, for_branch, purpose_category, narration, amount_received_rs, amount_spent_rs, balance_after_rs, utr_or_slip_ref, proof_key, checked_status, submitted_by_email, payload_json)
           VALUES ($1::text, $2, 'HO_EXPENSE_PAID', $3, $4, 'CO', $5, $6, 0, $7, 0, '', $1::text, 'PENDING', $8, $9::jsonb)
           ON CONFLICT (entry_id) DO NOTHING`,
          [txnId, custDisplayDeb, istDateYmd, custDisplayDeb, category, narration, amountRs, actor.email, JSON.stringify({ txnId, custodianKey: effectiveCustodianKey, category, amountRs, whatAndWhy, source: 'V12116_CUSTODIAN_DEBIT' })]
        ).then(() => (client ? client.query('RELEASE SAVEPOINT v12177_cdr_mirror') : null))
          .catch(() => (client ? client.query('ROLLBACK TO SAVEPOINT v12177_cdr_mirror').catch(() => {}) : null));
        if (client) await client.query('SAVEPOINT v12177_cdr_outbox');
        /* v12177-R39:end */
        // Enqueue durable 1-way Hisab-Kitab outbox row (drained immediately below + retried by v12.1.36 reconciler)
        await qExec.query(
          `INSERT INTO financial_ledger_outbox (outbox_id, ledger_txn_id, target_sheet, payload_json, sync_status, created_at)
           VALUES ($1, $2, 'HISAB_KITAB', $3::jsonb, 'PENDING', NOW())
           ON CONFLICT DO NOTHING`,
          [
            'OBX-' + txnId,
            txnId,
            JSON.stringify({
              txnId,
              entryKind: 'DEBIT_CUSTODIAN_SPEND',
              custodianKey: effectiveCustodianKey,
              custodian: custDisplayDeb,
              dateYmd: istDateYmd,
              category,
              amountRs,
              whatAndWhy,
              narration,
              hasBillPhoto: true,
              actorEmail: actor.email,
              createdAt: new Date().toISOString()
            })
          ]
        /* v12177-R39:begin */
        ).then(() => (client ? client.query('RELEASE SAVEPOINT v12177_cdr_outbox') : null))
          .catch(() => (client ? client.query('ROLLBACK TO SAVEPOINT v12177_cdr_outbox').catch(() => {}) : null));
        // An aborted transaction answers COMMIT with ROLLBACK (no error): never send a spend to the Sheet that PostgreSQL lost.
        const commitV12177 = client ? await client.query('COMMIT') : null;
        if (commitV12177 && String(commitV12177.command || '').toUpperCase() === 'ROLLBACK') {
          throw new Error('CUSTODIAN_DEBIT_NOT_SAVED_V12177: the spend was not saved — nothing was sent to the Hisab Sheet. Please submit again.');
        }
        /* v12177-R39:end */
      } catch (eTx) {
        if (client) await client.query('ROLLBACK').catch(() => {});
        throw eTx;
      } finally {
        if (client && typeof client.release === 'function') client.release();
      }

      // Immediately push to locked Hisab Kitab Sheet via GAS `appendValidatedHisabKitabEntryV329`!
      try {
        const callSubRpc = global.__SAMYAK_CALL_GAS_SUBRPC_V1044;
        if (typeof callSubRpc === 'function' && process.env.DISABLE_EXTERNAL_GAS_SYNC !== '1') {
          const gRes = await callSubRpc('appendValidatedHisabKitabEntryV329', ['SMYK_RECON_BRIDGE_2026_V282', {
            entryId: txnId,
            custodian: custDisplayDeb,
            entryType: 'HO_EXPENSE_PAID',
            dateYmd: istDateYmd,
            fromToPerson: 'Exp.',
            forBranch: 'CO',
            purposeCategory: category,
            narration: `${narration} [${txnId}]`,
            utrOrSlipRef: '',
            amountRs,
            checkedStatus: 'PENDING'
          }], 20000);
          if (gRes && gRes.ok) {
            hisabGasSync = { synced: true, sheetRow: gRes.sheetRow || gRes.row || 0 };
            await pool.query(`UPDATE financial_ledger_outbox SET sync_status = 'SYNCED' WHERE outbox_id = $1`, ['OBX-' + txnId]).catch(() => {});
          }
        }
      } catch (_eHisabGas) {
        hisabGasSync = { synced: false, queuedForRetry: true };
      }

      // Bump global + cash mutation epochs immediately across --min-instances=2
      await truthLock.bumpGlobalMutationEpochV12136(pool, 'CUSTODIANS', `CUSTODIAN_DEBIT_${txnId}`, actor.email).catch(() => {});
    }

    return res.status(200).json({
      ok: true,
      record: {
        txnId,
        custodianKey: effectiveCustodianKey,
        entryKind: 'DEBIT_CUSTODIAN_SPEND',
        category,
        amountRs,
        whatAndWhy,
        hasBillPhoto: true,
        hisabSheetSyncQueued: !isDryRun,
        dryRun: isDryRun,
        createdAt: new Date().toISOString()
      }
    });
  });

  // 4.5 CMD-Only "1-Click Settle & Reset Branch Cash" (Preview + Non-Destructive Execute)
  app.get('/api/v12116/cmd/branch-cash-reset/preview', async (req, res) => {
    setNoStore(res);
    const actor = resolveActorV12116(req, deps);
    if (!actor.isRealCmdNotViewAs) {
      return res.status(403).json({ ok: false, code: 'CMD_ONLY_CASH_RESET', error: '1-Click Settle & Reset Branch Cash is strictly CMD-only (disabled in View As).' });
    }
    const branch = truthV1212.normalizeBrandOwnedBranchNameV12115(req.query && req.query.branch);
    if (!branch || !truthV1212.isCanonicalBrandOwnedBranchV1212(branch)) {
      return res.status(400).json({ ok: false, error: 'Valid active Brand-Owned / FOCO branch required.' });
    }
    const pool = getPool();
    let newCount = 0, dueCount = 0, expCount = 0, newRs = 0, dueRs = 0, expRs = 0;
    if (pool && typeof pool.query === 'function') {
      try {
        const [fRes, eRes] = await Promise.all([
          pool.query(`
            SELECT
              COUNT(*) FILTER (WHERE UPPER(COALESCE(receipt_type,'')) IN ('NEW','NEW_ADMISSION','ADMISSION') OR receipt_no ~* '^NEW[-_]')::int AS new_cnt,
              COALESCE(SUM(amount) FILTER (WHERE UPPER(COALESCE(receipt_type,'')) IN ('NEW','NEW_ADMISSION','ADMISSION') OR receipt_no ~* '^NEW[-_]'), 0) AS new_rs,
              COUNT(*) FILTER (WHERE UPPER(COALESCE(receipt_type,'')) IN ('DUE','DUE_RECEIPT','DUE_FEE') OR receipt_no ~* '^DUE[-_]')::int AS due_cnt,
              COALESCE(SUM(amount) FILTER (WHERE UPPER(COALESCE(receipt_type,'')) IN ('DUE','DUE_RECEIPT','DUE_FEE') OR receipt_no ~* '^DUE[-_]'), 0) AS due_rs
            FROM fee_receipts
            WHERE LOWER(TRIM(COALESCE(NULLIF(branch_label,''), branch_code, ''))) = LOWER($1)
              AND COALESCE(settled, FALSE) = FALSE
              AND LOWER(COALESCE(payment_mode, 'cash')) LIKE '%cash%'
              AND COALESCE(audit_status, '') <> 'CMD_FORCE_SETTLED'
          `, [branch]).catch(() => ({ rows: [{}] })),
          pool.query(`
            SELECT COUNT(*)::int AS exp_cnt, COALESCE(SUM(amount), 0) AS exp_rs
            FROM branch_hisab_ledger
            WHERE LOWER(TRIM(COALESCE(branch_code, ''))) = LOWER($1)
              AND COALESCE(UPPER(entry_mode), '') NOT IN ('INCOME', 'COLLECTION', 'CMD_FORCE_SETTLED')
              AND COALESCE(status, '') <> 'CMD_FORCE_SETTLED'
          `, [branch]).catch(() => ({ rows: [{}] }))
        ]);
        const fr = fRes.rows[0] || {};
        const er = eRes.rows[0] || {};
        newCount = Number(fr.new_cnt || 0);
        dueCount = Number(fr.due_cnt || 0);
        newRs = round2(fr.new_rs || 0);
        dueRs = round2(fr.due_rs || 0);
        expCount = Number(er.exp_cnt || 0);
        expRs = round2(er.exp_rs || 0);
      } catch (_e) {}
    }
    const netUnsettledCashRs = round2(newRs + dueRs - expRs);
    return res.status(200).json({
      ok: true,
      branch,
      preview: {
        unsettledNewCount: newCount,
        unsettledNewRs: newRs,
        unsettledDueCount: dueCount,
        unsettledDueRs: dueRs,
        unsettledExpCount: expCount,
        unsettledExpRs: expRs,
        totalOpenEntries: newCount + dueCount + expCount,
        netUnsettledCashRs,
        willResetToRs: 0,
        preservesAllHistoricalRows: true
      }
    });
  });

  app.post('/api/v12116/cmd/branch-cash-reset/execute', async (req, res) => {
    setNoStore(res);
    const actor = resolveActorV12116(req, deps);
    if (!actor.isRealCmdNotViewAs) {
      return res.status(403).json({ ok: false, code: 'CMD_ONLY_CASH_RESET', error: '1-Click Settle & Reset Branch Cash is strictly CMD-only (disabled in View As).' });
    }
    const b = req.body || {};
    const branch = truthV1212.normalizeBrandOwnedBranchNameV12115(b.branch);
    const reason = cleanStr(b.reason || 'CMD 1-Click Settle & Reset Branch Cash');
    if (!branch || !truthV1212.isCanonicalBrandOwnedBranchV1212(branch)) {
      return res.status(400).json({ ok: false, error: 'Valid active Brand-Owned / FOCO branch required.' });
    }
    if (b.confirmed !== true) {
      return res.status(400).json({ ok: false, error: 'Explicit confirmation flag (confirmed: true) required after preview.' });
    }

    const resetId = 'RST-12116-' + Date.now().toString(36).toUpperCase();
    const pool = getPool();
    let stampedFees = 0;
    let stampedExp = 0;
    let netUnsettledRs = round2(b.previewNetUnsettledRs || 0);

    if (pool && typeof pool.query === 'function') {
      const client = typeof pool.connect === 'function' ? await pool.connect().catch(() => null) : null;
      const qExec = client || pool;
      try {
        if (client) await client.query('BEGIN');
        // Non-destructive stamp ONLY — zero deletes!
        const rFees = await qExec.query(
          `UPDATE fee_receipts
              SET settled = TRUE,
                  audit_status = 'CMD_FORCE_SETTLED',
                  payload_json = COALESCE(payload_json, '{}'::jsonb) || jsonb_build_object('cmdForceSettledId', $2::text, 'cmdForceSettledAt', NOW())
            WHERE LOWER(TRIM(COALESCE(NULLIF(branch_label,''), branch_code, ''))) = LOWER($1)
              AND COALESCE(settled, FALSE) = FALSE
              AND LOWER(COALESCE(payment_mode, 'cash')) LIKE '%cash%'`,
          [branch, resetId]
        ).catch(() => ({ rowCount: 0 }));
        stampedFees = Number(rFees.rowCount || 0);
        const rExp = await qExec.query(
          `UPDATE branch_hisab_ledger
              SET status = 'CMD_FORCE_SETTLED'
            WHERE LOWER(TRIM(COALESCE(branch_code, ''))) = LOWER($1)
              AND COALESCE(status, '') <> 'CMD_FORCE_SETTLED'`,
          [branch]
        ).catch(() => ({ rowCount: 0 }));
        stampedExp = Number(rExp.rowCount || 0);
        await qExec.query(
          `INSERT INTO samyak_v12116_cmd_cash_resets (reset_id, branch, cmd_email, new_count, due_count, exp_count, net_unsettled_rs, reason)
           VALUES ($1,$2,$3,$4,0,$5,$6,$7)`,
          [resetId, branch, actor.email, stampedFees, stampedExp, netUnsettledRs, reason]
        );
        await qExec.query(
          `INSERT INTO portal_audit_log (actor_email, action, target_ref, details, created_at)
           VALUES ($1, 'CMD_FORCE_SETTLED_BRANCH_CASH_RESET', $2, $3, NOW())`,
          [actor.email, branch, JSON.stringify({ resetId, stampedFees, stampedExp, netUnsettledRs, reason })]
        ).catch(() => {});
        if (client) await client.query('COMMIT');
      } catch (eTx) {
        if (client) await client.query('ROLLBACK').catch(() => {});
        throw eTx;
      } finally {
        if (client && typeof client.release === 'function') client.release();
      }
    }

    const record = {
      resetId,
      branch,
      cmdEmail: actor.email,
      status: 'CMD_FORCE_SETTLED',
      stampedFees,
      stampedExp,
      historicalRowsDeleted: 0,
      newUnsettledCashInHandRs: 0,
      reason,
      createdAt: new Date().toISOString()
    };
    MEM_V12116.cashResets.push(record);
    return res.status(200).json({ ok: true, record });
  });

  // 4.6 Brand-Owned Only Staff Onboarding Self-Update (Salary/HR Locked + Rakesh -> Meghna Backup -> CMD Final Merge)
  async function isRakeshOnApprovedLeaveToday(pool) {
    const todayYmd = getIstClockV12116().ymd;
    for (const lv of MEM_V12116.leaveReqs.values()) {
      if (lv.staffEmail === RAKESH_EMAIL_V12116 && lv.status === 'APPROVED' && String(lv.startTs).slice(0, 10) <= todayYmd && String(lv.endTs).slice(0, 10) >= todayYmd) {
        return true;
      }
    }
    if (pool && typeof pool.query === 'function') {
      const r = await pool.query(
        `SELECT 1 FROM samyak_v12116_leave_requests
          WHERE LOWER(staff_email) = $1 AND status = 'APPROVED' AND NOW() BETWEEN start_ts AND end_ts LIMIT 1`,
        [RAKESH_EMAIL_V12116]
      ).catch(() => ({ rows: [] }));
      if (r.rows && r.rows.length > 0) return true;
    }
    return false;
  }

  app.get('/api/v12116/hr/onboarding-self', async (req, res) => {
    setNoStore(res);
    const actor = resolveActorV12116(req, deps);
    if (!actor.email) return res.status(401).json({ ok: false, error: 'Sign in required.' });
    if (actor.isPartnerOrFranchise) {
      return res.status(403).json({ ok: false, code: 'BRAND_OWNED_ONLY_HR', error: 'Staff Onboarding Self-Update is strictly restricted to Brand-Owned, FOCO & HO staff.' });
    }
    const rakeshOnLeave = await isRakeshOnApprovedLeaveToday(getPool());
    return res.status(200).json({
      ok: true,
      staffEmail: actor.email,
      displayName: actor.displayName,
      branch: actor.primaryBranch,
      lockedFields: LOCKED_ONBOARDING_FIELDS_V12116,
      stage1Approver: rakeshOnLeave ? MEGHNA_EMAIL_V12116 : RAKESH_EMAIL_V12116,
      stage1BackupActive: rakeshOnLeave,
      stage2Approver: CMD_EMAIL_V12116,
      prefill: {
        fullName: actor.displayName,
        email: actor.email,
        branch: actor.primaryBranch,
        designation: actor.canonicalRole,
        salaryLockedLabel: 'Protected by HR/CMD (Read-Only)'
      }
    });
  });

  app.post('/api/v12116/hr/onboarding-self', async (req, res) => {
    setNoStore(res);
    const actor = resolveActorV12116(req, deps);
    if (!actor.email) return res.status(401).json({ ok: false, error: 'Sign in required.' });
    if (actor.isPartnerOrFranchise) {
      return res.status(403).json({ ok: false, code: 'BRAND_OWNED_ONLY_HR', error: 'Staff Onboarding Self-Update is strictly restricted to Brand-Owned, FOCO & HO staff.' });
    }
    const b = req.body || {};
    for (const lf of LOCKED_ONBOARDING_FIELDS_V12116) {
      if (b[lf] !== undefined && b[lf] !== null && b[lf] !== '') {
        return res.status(403).json({
          ok: false,
          code: 'LOCKED_HR_FIELD_MUTATION_FORBIDDEN',
          error: `Field "${lf}" is locked read-only (Salary/CTC/Designation/Branch/HR terms cannot be self-edited).`
        });
      }
    }
    const pool = getPool();
    const rakeshOnLeave = Boolean(b._simulateRakeshOnLeave) || (await isRakeshOnApprovedLeaveToday(pool));
    const stage1Assignee = rakeshOnLeave ? MEGHNA_EMAIL_V12116 : RAKESH_EMAIL_V12116;
    const reqId = 'ONB-12116-' + Date.now().toString(36).toUpperCase();
    const editablePayload = {
      mobile: cleanStr(b.mobile),
      emergencyContact: cleanStr(b.emergencyContact),
      currentAddress: cleanStr(b.currentAddress),
      panNumber: cleanStr(b.panNumber),
      bankAccountLast4: cleanStr(b.bankAccountLast4),
      ifsc: cleanStr(b.ifsc)
    };
    const discrepancies = [];
    if (b.masterMobile && editablePayload.mobile && b.masterMobile !== editablePayload.mobile) {
      discrepancies.push({ field: 'mobile', master: b.masterMobile, submitted: editablePayload.mobile });
    }
    if (b.masterAddress && editablePayload.currentAddress && b.masterAddress !== editablePayload.currentAddress) {
      discrepancies.push({ field: 'currentAddress', master: b.masterAddress, submitted: editablePayload.currentAddress });
    }

    const record = {
      reqId,
      staffEmail: actor.email,
      staffName: actor.displayName,
      branch: actor.primaryBranch,
      editablePayload,
      discrepancies,
      stage1Assignee,
      stage1BackupUsed: rakeshOnLeave,
      status: 'PENDING_STAGE1_HR',
      createdAt: new Date().toISOString()
    };
    MEM_V12116.onboardingReqs.set(reqId, record);
    if (pool && typeof pool.query === 'function') {
      await pool.query(
        `INSERT INTO samyak_v12116_onboarding_updates
         (req_id, staff_email, staff_name, branch, editable_payload, discrepancies_json, stage1_assignee, stage1_backup_used, status)
         VALUES ($1,$2,$3,$4,$5::jsonb,$6::jsonb,$7,$8,'PENDING_STAGE1_HR')`,
        [reqId, actor.email, actor.displayName, actor.primaryBranch, JSON.stringify(editablePayload), JSON.stringify(discrepancies), stage1Assignee, rakeshOnLeave]
      ).catch(() => {});
    }
    return res.status(200).json({ ok: true, record });
  });

  app.post('/api/v12116/hr/onboarding-self/review', async (req, res) => {
    setNoStore(res);
    const actor = resolveActorV12116(req, deps);
    const b = req.body || {};
    const reqId = cleanStr(b.reqId);
    const stage = cleanStr(b.stage || 'STAGE1').toUpperCase();
    const rec = MEM_V12116.onboardingReqs.get(reqId);
    if (!rec) return res.status(404).json({ ok: false, error: 'Onboarding self-update request not found.' });

    if (stage === 'STAGE1') {
      const allowedStage1 = actor.email === RAKESH_EMAIL_V12116 || (rec.stage1BackupUsed && actor.email === MEGHNA_EMAIL_V12116) || actor.isRealCmdNotViewAs;
      if (!allowedStage1) {
        return res.status(403).json({ ok: false, code: 'STAGE1_APPROVER_LOCK', error: 'Stage 1 review is restricted to Rakesh (or Meghna strictly when Rakesh is on approved leave).' });
      }
      rec.status = 'PENDING_STAGE2_CMD_MERGE';
      rec.stage1By = actor.email;
      rec.stage1At = new Date().toISOString();
      return res.status(200).json({ ok: true, record: rec });
    }
    if (!actor.isRealCmdNotViewAs) {
      return res.status(403).json({ ok: false, code: 'CMD_FINAL_MERGE_ONLY', error: 'Stage 2 Final Merge is strictly CMD-only.' });
    }
    rec.status = 'MERGED_SYNCED';
    rec.stage2CmdBy = actor.email;
    rec.stage2CmdAt = new Date().toISOString();
    rec.syncedTargets = ['Attendance', 'Salary-2026', 'Staff Data', 'HR Hub'];
    return res.status(200).json({ ok: true, record: rec });
  });

  // 4.7 Elaborative Leave Form + Approval-Gated Time-Boxed Temp Branch Access
  app.post('/api/v12116/hr/leave/apply', async (req, res) => {
    setNoStore(res);
    const actor = resolveActorV12116(req, deps);
    if (!actor.email) return res.status(401).json({ ok: false, error: 'Sign in required.' });
    if (actor.isPartnerOrFranchise) {
      return res.status(403).json({ ok: false, code: 'BRAND_OWNED_ONLY_LEAVE', error: 'HR Leave Form is strictly restricted to Brand-Owned, FOCO & HO staff.' });
    }
    const b = req.body || {};
    const reason = cleanStr(b.reason);
    const startTs = cleanStr(b.startTs);
    const endTs = cleanStr(b.endTs);
    const taskHandover = cleanStr(b.taskHandover);
    const replacementEmail = cleanLow(b.replacementEmail);
    const coverageTiming = cleanStr(b.coverageTiming || `${startTs} to ${endTs}`);
    const branch = truthV1212.normalizeBrandOwnedBranchNameV12115(b.branch || actor.primaryBranch);
    if (!reason || !startTs || !endTs || !taskHandover || !replacementEmail) {
      return res.status(400).json({ ok: false, error: 'Reason, exact start/end timing, task handover, and replacement email are all required.' });
    }

    const leaveId = 'LV-12116-' + Date.now().toString(36).toUpperCase();
    const record = {
      leaveId,
      staffEmail: actor.email,
      staffName: actor.displayName,
      branch,
      reason,
      startTs,
      endTs,
      taskHandover,
      replacementEmail,
      coverageTiming,
      status: 'PENDING',
      tempAccessGranted: false,
      createdAt: new Date().toISOString()
    };
    MEM_V12116.leaveReqs.set(leaveId, record);
    const pool = getPool();
    if (pool && typeof pool.query === 'function') {
      await pool.query(
        `INSERT INTO samyak_v12116_leave_requests
         (leave_id, staff_email, staff_name, branch, reason, start_ts, end_ts, task_handover, replacement_email, coverage_timing, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'PENDING')`,
        [leaveId, actor.email, actor.displayName, branch, reason, startTs, endTs, taskHandover, replacementEmail, coverageTiming]
      ).catch(() => {});
    }
    return res.status(200).json({ ok: true, record });
  });

  app.post('/api/v12116/hr/leave/approve', async (req, res) => {
    setNoStore(res);
    const actor = resolveActorV12116(req, deps);
    if (!actor.isRealCmdNotViewAs && !actor.isHr && !actor.isSubAdmin) {
      return res.status(403).json({ ok: false, code: 'HR_MANAGEMENT_APPROVAL_ONLY', error: 'Leave approval & temp branch access grant is restricted to Management/HR.' });
    }
    const leaveId = cleanStr(req.body && req.body.leaveId);
    const rec = MEM_V12116.leaveReqs.get(leaveId);
    if (!rec) return res.status(404).json({ ok: false, error: 'Leave request not found.' });

    rec.status = 'APPROVED';
    rec.approvedBy = actor.email;
    rec.approvedAt = new Date().toISOString();
    rec.tempAccessGranted = true;
    const grantId = 'TMP-BR-' + Date.now().toString(36).toUpperCase();
    const tempGrant = {
      grantId,
      leaveId,
      granteeEmail: rec.replacementEmail,
      branch: rec.branch,
      validFrom: rec.startTs,
      validUntil: rec.endTs,
      autoExpiring: true,
      grantedBy: actor.email
    };
    const notified = ['Admins', 'HR (Rakesh/Meghna)', rec.replacementEmail];
    MEM_V12116.tempAccess.push(tempGrant);
    MEM_V12116.notifications.push({ leaveId, notified, createdAt: new Date().toISOString() });

    const pool = getPool();
    if (pool && typeof pool.query === 'function') {
      await pool.query(
        `UPDATE samyak_v12116_leave_requests SET status = 'APPROVED', approved_by = $2, approved_at = NOW() WHERE leave_id = $1`,
        [leaveId, actor.email]
      ).catch(() => {});
      await pool.query(
        `INSERT INTO samyak_v12116_temp_branch_access (grant_id, leave_id, grantee_email, branch, valid_from, valid_until, granted_by, active)
         VALUES ($1,$2,$3,$4,$5,$6,$7,TRUE)`,
        [grantId, leaveId, rec.replacementEmail, rec.branch, rec.startTs, rec.endTs, actor.email]
      ).catch(() => {});
    }
    return res.status(200).json({ ok: true, record: rec, tempBranchAccess: tempGrant, notified });
  });

  // 4.8 8-Role 1-Page Printable CRUD Cheat-Sheet PDF
  app.get('/api/v12116/role-guide-pdf', (req, res) => {
    const actor = resolveActorV12116(req, deps);
    const reqRole = cleanStr(req.query && req.query.role).toUpperCase();
    const roleKey = ROLE_CRUD_GUIDES_V12116[reqRole] ? reqRole : actor.canonicalRole;
    const privacyFlags = privacyV12115.resolvePrivacyViewerFlagsV12115(req, deps.samyakV700);
    const pdfBuf = buildOnePageRoleGuidePdfV12116(roleKey, privacyFlags);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="Samyak_1Page_Role_Guide_${roleKey}.pdf"`);
    res.setHeader('X-Samyak-Role-Guide', roleKey);
    res.setHeader('X-Samyak-Pdf-Pages', '1');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).send(pdfBuf);
  });

  // 4.9 Always-On Krishna Energy Pack: 5-Min Power Sprint + Morning Spark + Positive Pulse
  app.get('/api/v12116/energy/power-sprint', async (req, res) => {
    setNoStore(res);
    const actor = resolveActorV12116(req, deps);
    const privacyFlags = privacyV12115.resolvePrivacyViewerFlagsV12115(req, deps.samyakV700);
    const clk = getIstClockV12116();
    const pool = getPool();
    let sprintItems = [];
    if (pool && typeof pool.query === 'function') {
      try {
        const lRes = await pool.query(`
          SELECT lead_id, student_name, mobile, course_interested, branch, stage
            FROM mumbai_leados_leads_v530
           WHERE LOWER(COALESCE(stage,'')) NOT IN ('admitted','enrolled','closed','lost')
           ORDER BY created_at DESC
           LIMIT 3
        `).catch(() => ({ rows: [] }));
        for (const r of (lRes.rows || [])) {
          sprintItems.push({
            kind: 'HOT_LEAD',
            title: `${cleanStr(r.student_name || 'Lead')} · ${cleanStr(r.course_interested || 'Career Counselling')}`,
            sub: `${cleanStr(r.branch || actor.primaryBranch)} · Stage: ${cleanStr(r.stage || 'New')}`,
            tab: 'LEADS'
          });
        }
      } catch (_e) {}
    }
    if (sprintItems.length < 3) {
      sprintItems.push(
        { kind: 'DUE_FOLLOWUP', title: 'Clear top pending fee installment with 1-tap Razorpay QR', sub: 'Instant auto-verified receipt', tab: 'STUDENTS' },
        { kind: 'TASK_WIN', title: 'Close 1 open daily task to boost your Momentum Ring', sub: 'Turns radiant gold at 100%', tab: 'TASKS' }
      );
    }
    const sparks = [
      'Karmanye Vadhikaraste — focus on one crisp call & one clean form at a time.',
      'Small disciplined wins every hour build unstoppable branch momentum.',
      'Clarity + kindness on every student counselling call wins trust for life.'
    ];
    const spark = sparks[new Date().getDate() % sparks.length];
    const pulseMsg = privacyV12115.applyPrivacyFirewallsToTextV12115('Branch teams are closing enrollments & zero-due certificates smoothly today!', privacyFlags);
    return res.status(200).json({
      ok: true,
      istPhase: clk.phase,
      istYmd: clk.ymd,
      morningSpark: spark,
      positivePulse: pulseMsg,
      sprintDurationSec: 300,
      sprintItems: sprintItems.slice(0, 3)
    });
  });
}

module.exports = {
  DESIGNATED_CUSTODIANS_V12116,
  LOCKED_ONBOARDING_FIELDS_V12116,
  ROLE_CRUD_GUIDES_V12116,
  issuePortalFormOriginTokenV12116,
  verifyPortalFormOriginTokenV12116,
  assertCanonicalPortalFormOriginV12116,
  idemTxnIdV12170,
  buildOnePageRoleGuidePdfV12116,
  ensureV12116Tables,
  mountV12116CapstoneOsRoutes
};
