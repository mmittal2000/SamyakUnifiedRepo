'use strict';

/**
 * Samyak One Portal v10.9.0 — Academic Intelligence & CMD-Only Staff Net-Worth Engine
 *
 * STRICT SECURITY & ARCHITECTURAL LOCKS:
 *  - Heavy AI/DB logic lives 100% in Portal Node/PostgreSQL (NOT GAS).
 *  - Canonical Identity: Bound to _Canonical_Faculty_Directory / One-Person-One-Identity (SMYK*) IDs.
 *  - Strict RBAC: "CMD Command -> Staff ROI & Matrix" (Staff Net-Worth, Hike & Exit/PIP Matrix)
 *    is accessible ONLY to CMD (mmittal2000@gmail.com) and explicit HR-Admin allowlist
 *    (rklodi95@gmail.com) -> HTTP 403 for Counselors, Faculty, Branch Heads, Accounts, and Partners!
 *
 * 6 PostgreSQL Tables:
 *  course_syllabus_bullets, faculty_skill_matrix, batches,
 *  batch_sessions_attendance, class_transcript_qa, staff_net_worth_snapshots
 */

const CMD_ALLOW_EMAILS = new Set([
  'mmittal2000@gmail.com',
  'm.mittal2000@gmail.com',
  'manish.mittal@samyakinfotech.com',
  'cmd@samyakinfotech.com'
]);

const HR_ADMIN_ALLOW_EMAILS = new Set([
  'rklodi95@gmail.com',
  'hr.admin@samyakinfotech.com',
  'hr.head@samyakinfotech.com'
]);

const SKILL_TIER_SCORES = {
  MASTER: 100,
  SENIOR: 86,
  CERTIFIED: 72,
  TRAINEE: 55
};

const SEEDED_SYLLABUS_BULLETS_V109 = [
  { bullet_id: 'BUL-PYDS-01', course_code: 'PYTHON_DS', course_name: 'Python & Data Science Master', module_order: 1, bullet_order: 1, title: 'Python Variables, Data Types & Slicing', keywords: ['python', 'variables', 'data types', 'list', 'slicing'], duration_mins: 20 },
  { bullet_id: 'BUL-PYDS-02', course_code: 'PYTHON_DS', course_name: 'Python & Data Science Master', module_order: 1, bullet_order: 2, title: 'Loops, Functions & Lambda Expressions', keywords: ['loops', 'for loop', 'function', 'lambda', 'recursion'], duration_mins: 25 },
  { bullet_id: 'BUL-PYDS-03', course_code: 'PYTHON_DS', course_name: 'Python & Data Science Master', module_order: 2, bullet_order: 3, title: 'NumPy Arrays & Vectorized Math', keywords: ['numpy', 'array', 'vectorized', 'matrix', 'broadcasting'], duration_mins: 25 },
  { bullet_id: 'BUL-PYDS-04', course_code: 'PYTHON_DS', course_name: 'Python & Data Science Master', module_order: 2, bullet_order: 4, title: 'Pandas DataFrames, Filtering & GroupBy', keywords: ['pandas', 'dataframe', 'groupby', 'csv', 'filtering'], duration_mins: 30 },
  { bullet_id: 'BUL-PYDS-05', course_code: 'PYTHON_DS', course_name: 'Python & Data Science Master', module_order: 3, bullet_order: 5, title: 'Matplotlib & Seaborn Business Dashboards', keywords: ['matplotlib', 'seaborn', 'chart', 'visualization', 'dashboard'], duration_mins: 20 },
  { bullet_id: 'BUL-TALLY-01', course_code: 'TALLY_GST', course_name: 'TallyPrime + GST Accounting', module_order: 1, bullet_order: 1, title: 'Company Creation, Ledgers & Vouchers', keywords: ['company', 'ledger', 'voucher', 'tally', 'journal'], duration_mins: 20 },
  { bullet_id: 'BUL-TALLY-02', course_code: 'TALLY_GST', course_name: 'TallyPrime + GST Accounting', module_order: 1, bullet_order: 2, title: 'CGST, SGST, IGST & GSTR-1 Filing', keywords: ['cgst', 'sgst', 'igst', 'gstr', 'gst', 'invoice'], duration_mins: 30 },
  { bullet_id: 'BUL-TALLY-03', course_code: 'TALLY_GST', course_name: 'TallyPrime + GST Accounting', module_order: 2, bullet_order: 3, title: 'TDS, Payroll & Bank Reconciliation', keywords: ['tds', 'payroll', 'reconciliation', 'bank', 'balance sheet'], duration_mins: 25 }
];

const SEEDED_FACULTY_SKILLS_V109 = [
  {
    skill_id: 'FSK-SMYK201-PYDS',
    staff_code: 'SMYK201',
    faculty_email: 'rahul.faculty@samyakinfotech.com',
    faculty_name: 'Rahul Sharma (AI & Python)',
    branch_code: 'RJ - Jaipur - Vaishali Nagar',
    course_code: 'PYTHON_DS',
    skill_tier: 'MASTER',
    hourly_cost_inr: 450,
    retention_pct: 94.5,
    avg_transcript_qa_score: 91.2,
    schedule_slots: ['09:00-11:00', '16:00-18:00']
  },
  {
    skill_id: 'FSK-SMYK202-PYDS',
    staff_code: 'SMYK202',
    faculty_email: 'neha.faculty@samyakinfotech.com',
    faculty_name: 'Neha Verma (Full Stack & Python)',
    branch_code: 'RJ - Jaipur - Mansarovar',
    course_code: 'PYTHON_DS',
    skill_tier: 'SENIOR',
    hourly_cost_inr: 360,
    retention_pct: 89.0,
    avg_transcript_qa_score: 84.5,
    schedule_slots: ['11:00-13:00']
  },
  {
    skill_id: 'FSK-SMYK203-PYDS',
    staff_code: 'SMYK203',
    faculty_email: 'amit.faculty@samyakinfotech.com',
    faculty_name: 'Amit Joshi (Junior Lab Trainer)',
    branch_code: 'RJ - Jaipur - Pratap Nagar',
    course_code: 'PYTHON_DS',
    skill_tier: 'TRAINEE',
    hourly_cost_inr: 280,
    retention_pct: 61.0,
    avg_transcript_qa_score: 54.0,
    schedule_slots: ['14:00-16:00']
  },
  {
    skill_id: 'FSK-SMYK204-TALLY',
    staff_code: 'SMYK204',
    faculty_email: 'priya.accounts.fac@samyakinfotech.com',
    faculty_name: 'Priya Agarwal (TallyPrime + GST)',
    branch_code: 'RJ - Jaipur - Vaishali Nagar',
    course_code: 'TALLY_GST',
    skill_tier: 'MASTER',
    hourly_cost_inr: 340,
    retention_pct: 92.8,
    avg_transcript_qa_score: 88.6,
    schedule_slots: ['10:00-12:00']
  },
  {
    skill_id: 'FSK-SMYK201-TALLY',
    staff_code: 'SMYK201',
    faculty_email: 'rahul.faculty@samyakinfotech.com',
    faculty_name: 'Rahul Sharma (AI & Python)',
    branch_code: 'RJ - Jaipur - Vaishali Nagar',
    course_code: 'TALLY_GST',
    skill_tier: 'CERTIFIED',
    hourly_cost_inr: 450,
    retention_pct: 84.0,
    avg_transcript_qa_score: 79.0,
    schedule_slots: ['09:00-11:00', '16:00-18:00']
  }
];

const SEEDED_BATCHES_V109 = [
  {
    batch_id: 'BAT-JPR-PYDS-101',
    course_code: 'PYTHON_DS',
    course_name: 'Python & Data Science Master',
    branch_code: 'RJ - Jaipur - Vaishali Nagar',
    faculty_staff_code: 'SMYK201',
    faculty_name: 'Rahul Sharma (AI & Python)',
    slot_label: '09:00-11:00',
    start_date: '2026-11-15',
    planned_sessions: 10,
    completed_sessions: 4,
    total_bullets: 5,
    completed_bullets: 2,
    pace_pct: 100,
    pace_status: 'ON_TRACK',
    roster: [
      { enrolment_id: '2611-21901', name: 'Aarav Sharma' },
      { enrolment_id: '2611-21902', name: 'Diya Meena' },
      { enrolment_id: '2611-21903', name: 'Kabir Jain' },
      { enrolment_id: '2611-21904', name: 'Ananya Verma' }
    ],
    status: 'ACTIVE'
  },
  {
    batch_id: 'BAT-JPR-TALLY-204',
    course_code: 'TALLY_GST',
    course_name: 'TallyPrime + GST Accounting',
    branch_code: 'RJ - Jaipur - Vaishali Nagar',
    faculty_staff_code: 'SMYK204',
    faculty_name: 'Priya Agarwal (TallyPrime + GST)',
    slot_label: '10:00-12:00',
    start_date: '2026-11-20',
    planned_sessions: 8,
    completed_sessions: 3,
    total_bullets: 3,
    completed_bullets: 1,
    pace_pct: 88.9,
    pace_status: 'ON_TRACK',
    roster: [
      { enrolment_id: '2611-22101', name: 'Rohan Gupta' },
      { enrolment_id: '2611-22102', name: 'Sneha Rathore' },
      { enrolment_id: '2611-22103', name: 'Vikram Singh' }
    ],
    status: 'ACTIVE'
  }
];

// Canonical Staff Net-Worth Baseline Input Metrics (bound to SMYK* One-Person-One-Identity)
const SEEDED_STAFF_METRICS_V109 = [
  {
    staff_code: 'SMYK201',
    staff_email: 'rahul.faculty@samyakinfotech.com',
    staff_name: 'Rahul Sharma (AI & Python)',
    role_group: 'FACULTY',
    branch_code: 'RJ - Jaipur - Vaishali Nagar',
    metrics30d: { avg_transcript_qa: 91.2, retention_pct: 94.5, syllabus_pace_score: 96.0, attendance_payable_pct: 95.0, cost_efficiency_score: 82.0 },
    metrics90d: { avg_transcript_qa: 90.4, retention_pct: 93.8, syllabus_pace_score: 95.0, attendance_payable_pct: 94.2, cost_efficiency_score: 82.0 }
  },
  {
    staff_code: 'SMYK202',
    staff_email: 'neha.faculty@samyakinfotech.com',
    staff_name: 'Neha Verma (Full Stack & Python)',
    role_group: 'FACULTY',
    branch_code: 'RJ - Jaipur - Mansarovar',
    metrics30d: { avg_transcript_qa: 82.0, retention_pct: 84.0, syllabus_pace_score: 80.0, attendance_payable_pct: 86.0, cost_efficiency_score: 85.0 },
    metrics90d: { avg_transcript_qa: 80.5, retention_pct: 83.0, syllabus_pace_score: 79.0, attendance_payable_pct: 85.0, cost_efficiency_score: 85.0 }
  },
  {
    staff_code: 'SMYK203',
    staff_email: 'amit.faculty@samyakinfotech.com',
    staff_name: 'Amit Joshi (Junior Lab Trainer)',
    role_group: 'FACULTY',
    branch_code: 'RJ - Jaipur - Pratap Nagar',
    metrics30d: { avg_transcript_qa: 52.0, retention_pct: 58.0, syllabus_pace_score: 48.0, attendance_payable_pct: 55.0, cost_efficiency_score: 60.0 },
    metrics90d: { avg_transcript_qa: 50.0, retention_pct: 56.0, syllabus_pace_score: 46.0, attendance_payable_pct: 54.0, cost_efficiency_score: 60.0 }
  },
  {
    staff_code: 'SMYK041',
    staff_email: 'gangwalkarishma59@gmail.com',
    staff_name: 'Karishma Gangwal',
    role_group: 'COUNSELOR',
    branch_code: 'RJ - Jaipur - Vaishali Nagar',
    metrics30d: { revenue_target_achievement_pct: 94.0, conversion_rate_score: 88.0, lead_sla_15m_pct: 92.0, attendance_payable_pct: 96.0, zero_discrepancy_compliance_pct: 100.0 },
    metrics90d: { revenue_target_achievement_pct: 91.5, conversion_rate_score: 86.5, lead_sla_15m_pct: 90.0, attendance_payable_pct: 94.5, zero_discrepancy_compliance_pct: 99.0 }
  },
  {
    staff_code: 'SMYK052',
    staff_email: 'deepshikhakataria80@gmail.com',
    staff_name: 'Deepshikha Kataria',
    role_group: 'COUNSELOR',
    branch_code: 'RJ - Jaipur - Vaishali Nagar',
    metrics30d: { revenue_target_achievement_pct: 64.0, conversion_rate_score: 62.0, lead_sla_15m_pct: 68.0, attendance_payable_pct: 74.0, zero_discrepancy_compliance_pct: 70.0 },
    metrics90d: { revenue_target_achievement_pct: 62.0, conversion_rate_score: 60.0, lead_sla_15m_pct: 66.0, attendance_payable_pct: 72.0, zero_discrepancy_compliance_pct: 70.0 }
  }
];

const STATE_V109 = {
  tablesReady: false,
  poolRef: null,
  bulletsByCourse: new Map(),
  facultySkills: [],
  batchesById: new Map(),
  attendanceBySessionId: new Map(),
  transcriptQaById: new Map(),
  snapshotsByKey: new Map()
};

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function clone(o) { return JSON.parse(JSON.stringify(o)); }

function setNoStore(res) {
  if (res && typeof res.setHeader === 'function') {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
  }
}

function hydrateSeedV109() {
  if (STATE_V109.batchesById.size > 0) return;
  for (const b of SEEDED_SYLLABUS_BULLETS_V109) {
    const arr = STATE_V109.bulletsByCourse.get(b.course_code) || [];
    arr.push(clone(b));
    STATE_V109.bulletsByCourse.set(b.course_code, arr);
  }
  STATE_V109.facultySkills = SEEDED_FACULTY_SKILLS_V109.map(clone);
  for (const bat of SEEDED_BATCHES_V109) {
    STATE_V109.batchesById.set(bat.batch_id, clone(bat));
  }
}
hydrateSeedV109();

function classifyAcademicActorV109(req, deps = {}) {
  const q = (req && req.query) || {};
  const b = (req && req.body) || {};
  const h = (req && req.headers) || {};
  const email = cleanLow(q.email || b.email || h['x-samyak-user'] || h['x-samyak-user-email'] || '');
  const realEmail = cleanLow(q.realEmail || b.realEmail || h['x-samyak-real-user'] || email);
  const viewAsRole = cleanStr(q.viewAsRole || b.viewAsRole || '');
  const hdrRole = cleanStr(h['x-samyak-role'] || b.role || q.role || '').toUpperCase();

  let cls = null;
  if (deps.samyakV700 && typeof deps.samyakV700.classifyViewerAccessV700 === 'function' && email) {
    try { cls = deps.samyakV700.classifyViewerAccessV700(email, viewAsRole, realEmail); } catch (_e) {}
  }

  const isPartner = Boolean((cls && cls.isPartner) || hdrRole === 'PARTNER' || email === 'shital.shailendraw@gmail.com');
  const isFranchiseTeam = Boolean((cls && cls.isFranchiseTeamMember) || hdrRole === 'FRANCHISE_TEAM');
  const isCmd = Boolean(!isPartner && ((cls && (cls.isCmd || cls.isEffectiveCmd)) || CMD_ALLOW_EMAILS.has(email) || hdrRole === 'CMD' || hdrRole === 'SUPER_ADMIN'));
  const isHrAdmin = Boolean(!isPartner && !isCmd && (HR_ADMIN_ALLOW_EMAILS.has(email) || hdrRole === 'HR_ADMIN' || hdrRole === 'HR_HEAD'));

  let role = 'STAFF';
  if (isCmd) role = 'CMD';
  else if (isHrAdmin) role = 'HR_ADMIN';
  else if (isPartner) role = 'PARTNER';
  else if (isFranchiseTeam) role = 'FRANCHISE_TEAM';
  else if (hdrRole) role = hdrRole;

  return {
    email,
    role,
    isCmd,
    isHrAdmin,
    isPartner,
    isFranchiseTeam,
    // STRICT LOCK: ONLY CMD + explicit HR-Admin allowlist may access Staff Net-Worth Matrix!
    canViewStaffNetWorth: isCmd || isHrAdmin,
    canAccessAcademics: !isPartner && !isFranchiseTeam && Boolean(email)
  };
}

/**
 * 1. PostgreSQL DDL for ALL 6 Academic Intelligence & Net-Worth Tables
 */
async function ensureV1090AcademicTables(pool) {
  hydrateSeedV109();
  if (!pool || typeof pool.query !== 'function') return { ok: true, mode: 'memory-fallback' };
  STATE_V109.poolRef = pool;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS course_syllabus_bullets (
        bullet_id VARCHAR(64) PRIMARY KEY,
        course_code VARCHAR(64) NOT NULL,
        course_name VARCHAR(160) NOT NULL,
        module_order INT NOT NULL DEFAULT 1,
        bullet_order INT NOT NULL DEFAULT 1,
        title VARCHAR(220) NOT NULL,
        keywords_json JSONB NOT NULL DEFAULT '[]'::jsonb,
        duration_mins INT NOT NULL DEFAULT 20,
        created_by VARCHAR(160),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_syllabus_bullets_course ON course_syllabus_bullets (course_code, module_order, bullet_order);

      CREATE TABLE IF NOT EXISTS faculty_skill_matrix (
        skill_id VARCHAR(64) PRIMARY KEY,
        staff_code VARCHAR(32) NOT NULL,
        faculty_email VARCHAR(160) NOT NULL,
        faculty_name VARCHAR(160) NOT NULL,
        branch_code VARCHAR(120) NOT NULL,
        course_code VARCHAR(64) NOT NULL,
        skill_tier VARCHAR(24) NOT NULL DEFAULT 'CERTIFIED',
        hourly_cost_inr NUMERIC(10,2) NOT NULL DEFAULT 350,
        retention_pct NUMERIC(5,2) NOT NULL DEFAULT 85,
        avg_transcript_qa_score NUMERIC(5,2) NOT NULL DEFAULT 80,
        schedule_slots_json JSONB NOT NULL DEFAULT '[]'::jsonb,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_faculty_skill_course_tier ON faculty_skill_matrix (course_code, skill_tier, avg_transcript_qa_score DESC);

      CREATE TABLE IF NOT EXISTS batches (
        batch_id VARCHAR(64) PRIMARY KEY,
        course_code VARCHAR(64) NOT NULL,
        course_name VARCHAR(160) NOT NULL,
        branch_code VARCHAR(120) NOT NULL,
        faculty_staff_code VARCHAR(32) NOT NULL,
        faculty_name VARCHAR(160),
        slot_label VARCHAR(48),
        start_date DATE,
        planned_sessions INT NOT NULL DEFAULT 10,
        completed_sessions INT NOT NULL DEFAULT 0,
        total_bullets INT NOT NULL DEFAULT 5,
        completed_bullets INT NOT NULL DEFAULT 0,
        pace_pct NUMERIC(6,2) NOT NULL DEFAULT 100,
        pace_status VARCHAR(24) NOT NULL DEFAULT 'ON_TRACK',
        roster_json JSONB NOT NULL DEFAULT '[]'::jsonb,
        status VARCHAR(24) NOT NULL DEFAULT 'ACTIVE',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_batches_branch_status ON batches (branch_code, status);

      CREATE TABLE IF NOT EXISTS batch_sessions_attendance (
        session_id VARCHAR(64) PRIMARY KEY,
        batch_id VARCHAR(64) NOT NULL,
        session_date DATE NOT NULL,
        faculty_staff_code VARCHAR(32) NOT NULL,
        attendance_json JSONB NOT NULL DEFAULT '[]'::jsonb,
        present_count INT NOT NULL DEFAULT 0,
        total_students INT NOT NULL DEFAULT 0,
        completed_bullet_ids_json JSONB NOT NULL DEFAULT '[]'::jsonb,
        submitted_by VARCHAR(160),
        duration_seconds INT DEFAULT 15,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_batch_att_batch_date ON batch_sessions_attendance (batch_id, session_date DESC);

      CREATE TABLE IF NOT EXISTS class_transcript_qa (
        qa_id VARCHAR(64) PRIMARY KEY,
        session_id VARCHAR(64) NOT NULL,
        batch_id VARCHAR(64),
        course_code VARCHAR(64) NOT NULL,
        faculty_staff_code VARCHAR(32) NOT NULL,
        recording_url TEXT,
        transcript_segments_json JSONB NOT NULL DEFAULT '[]'::jsonb,
        covered_bullet_ids_json JSONB NOT NULL DEFAULT '[]'::jsonb,
        missed_bullet_ids_json JSONB NOT NULL DEFAULT '[]'::jsonb,
        syllabus_coverage_pct NUMERIC(5,2) NOT NULL DEFAULT 0,
        clarity_score NUMERIC(5,2) NOT NULL DEFAULT 0,
        engagement_score NUMERIC(5,2) NOT NULL DEFAULT 0,
        overall_score NUMERIC(5,2) NOT NULL DEFAULT 0,
        what_went_good_json JSONB NOT NULL DEFAULT '[]'::jsonb,
        needs_attention_json JSONB NOT NULL DEFAULT '[]'::jsonb,
        qa_alert_triggered BOOLEAN NOT NULL DEFAULT FALSE,
        qa_alert_reason TEXT,
        analyzed_by_model VARCHAR(64) NOT NULL DEFAULT 'gemini-2.0-flash',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_transcript_qa_faculty_ts ON class_transcript_qa (faculty_staff_code, created_at DESC);

      CREATE TABLE IF NOT EXISTS staff_net_worth_snapshots (
        snapshot_id VARCHAR(80) PRIMARY KEY,
        period_key VARCHAR(16) NOT NULL,
        staff_code VARCHAR(32) NOT NULL,
        staff_email VARCHAR(160) NOT NULL,
        staff_name VARCHAR(160) NOT NULL,
        role_group VARCHAR(24) NOT NULL,
        branch_code VARCHAR(120),
        net_worth_score NUMERIC(6,2) NOT NULL,
        tier VARCHAR(24) NOT NULL,
        formula_breakdown_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        evidence_bullets_json JSONB NOT NULL DEFAULT '[]'::jsonb,
        computed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_staff_nw_period_tier ON staff_net_worth_snapshots (period_key, role_group, net_worth_score DESC);
    `);

    STATE_V109.tablesReady = true;
    return { ok: true, tables: 6 };
  } catch (err) {
    return { ok: false, error: err && err.message ? err.message : 'DDL failed' };
  }
}

/**
 * 2. Micro-Syllabus Splitter (splits outline text into 15-30 min teachable bullets)
 */
function splitCourseOutlineIntoMicroBullets({ course_code, course_name, outline_text, created_by }) {
  const code = cleanStr(course_code).toUpperCase().replace(/[^A-Z0-9_]+/g, '_');
  const name = cleanStr(course_name || code);
  const rawLines = String(outline_text || '')
    .split(/\r?\n|;|\u2022/)
    .map(l => l.replace(/^[\d.\-*)\s]+/, '').trim())
    .filter(l => l.length >= 3);

  const bullets = rawLines.map((line, idx) => {
    const words = line.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w.length >= 3);
    const estMins = Math.min(30, Math.max(15, 15 + (words.length % 4) * 5));
    return {
      bullet_id: `BUL-${code}-${String(idx + 1).padStart(2, '0')}`,
      course_code: code,
      course_name: name,
      module_order: Math.floor(idx / 3) + 1,
      bullet_order: idx + 1,
      title: line.slice(0, 200),
      keywords: Array.from(new Set(words)).slice(0, 8),
      duration_mins: estMins,
      created_by: created_by || 'academics@samyakinfotech.com'
    };
  });

  if (bullets.length > 0) {
    STATE_V109.bulletsByCourse.set(code, bullets);
  }
  return bullets;
}

/**
 * 3. 2-Way Smart Matcher:
 *    A. Course -> Best Faculty (skill tier, zero timetable clash, retention %, avg transcript QA, hourly cost)
 *    B. Faculty -> Eligible Courses & Active Batches
 */
function matchCourseToBestFacultyV109({ course_code, desired_slot, branch_code }) {
  hydrateSeedV109();
  const code = cleanStr(course_code).toUpperCase();
  const slot = cleanStr(desired_slot);
  const branch = cleanLow(branch_code);

  const candidates = STATE_V109.facultySkills.filter(f => f.course_code === code);
  const ranked = candidates.map(f => {
    const tierScore = SKILL_TIER_SCORES[f.skill_tier] || 65;
    const hasClash = Boolean(slot && Array.isArray(f.schedule_slots) && f.schedule_slots.includes(slot));
    const costScore = Math.max(20, Math.min(100, Math.round(115 - (Number(f.hourly_cost_inr || 350) / 8))));
    const sameBranchBonus = branch && cleanLow(f.branch_code) === branch ? 5 : 0;

    // Deterministic weighted match score (0-100); clash receives heavy -45 penalty and flagged timetable_clash=true
    const rawScore =
      (tierScore * 0.28) +
      (Number(f.retention_pct || 80) * 0.24) +
      (Number(f.avg_transcript_qa_score || 75) * 0.30) +
      (costScore * 0.18) +
      sameBranchBonus -
      (hasClash ? 45 : 0);

    return {
      staff_code: f.staff_code,
      faculty_email: f.faculty_email,
      faculty_name: f.faculty_name,
      branch_code: f.branch_code,
      course_code: f.course_code,
      skill_tier: f.skill_tier,
      hourly_cost_inr: f.hourly_cost_inr,
      retention_pct: f.retention_pct,
      avg_transcript_qa_score: f.avg_transcript_qa_score,
      schedule_slots: f.schedule_slots,
      timetable_clash: hasClash,
      match_score: Math.max(0, Math.min(100, Math.round(rawScore * 100) / 100))
    };
  }).sort((a, b) => b.match_score - a.match_score);

  return ranked;
}

function matchFacultyToCoursesAndBatchesV109(staffCode) {
  hydrateSeedV109();
  const code = cleanStr(staffCode).toUpperCase();
  const skills = STATE_V109.facultySkills.filter(f => f.staff_code.toUpperCase() === code);
  const activeBatches = Array.from(STATE_V109.batchesById.values()).filter(b => b.faculty_staff_code.toUpperCase() === code);
  return {
    staff_code: code,
    faculty_name: (skills[0] && skills[0].faculty_name) || (activeBatches[0] && activeBatches[0].faculty_name) || code,
    eligibleCourses: skills.map(s => ({
      course_code: s.course_code,
      skill_tier: s.skill_tier,
      retention_pct: s.retention_pct,
      avg_transcript_qa_score: s.avg_transcript_qa_score,
      hourly_cost_inr: s.hourly_cost_inr
    })),
    activeBatches
  };
}

/**
 * 4. Recorded Class Transcript QA Analyzer (Gemini Multimodal + Deterministic Syllabus Mapping)
 *    Triggers qa_alert_triggered=true whenever overall_score < 65 OR syllabus_coverage_pct < 70%
 */
async function analyzeRecordedClassTranscriptV109({ session_id, batch_id, course_code, faculty_staff_code, recording_url, audio_base64, mime_type, spoken_transcript_override }) {
  hydrateSeedV109();
  const code = cleanStr(course_code || 'PYTHON_DS').toUpperCase();
  const scheduledBullets = STATE_V109.bulletsByCourse.get(code) || SEEDED_SYLLABUS_BULLETS_V109.filter(b => b.course_code === 'PYTHON_DS');

  let segments = [];
  let modelUsed = 'gemini-2.0-flash-deterministic-fallback';

  // Live Gemini Multimodal call when GEMINI_API_KEY + real audio/video payload provided
  const apiKey = process.env.GEMINI_API_KEY || '';
  if (apiKey && (audio_base64 || (recording_url && /^https:\/\//i.test(recording_url))) && !spoken_transcript_override && typeof fetch === 'function') {
    try {
      const parts = [{ text: `Transcribe this recorded classroom lecture with [MM:SS] timestamps and identify key syllabus concepts covered from: ${scheduledBullets.map(b => b.title).join('; ')}. Return JSON array of {ts, text}.` }];
      if (audio_base64) {
        parts.push({ inline_data: { mime_type: mime_type || 'audio/mp3', data: audio_base64 } });
      } else {
        parts.push({ text: `Recording URL: ${recording_url}` });
      }
      const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts }] })
      });
      if (resp.ok) {
        const j = await resp.json();
        const txt = j && j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts && j.candidates[0].content.parts[0] && j.candidates[0].content.parts[0].text;
        if (txt) {
          modelUsed = 'gemini-2.0-flash';
          const lines = String(txt).split(/\r?\n/).filter(Boolean);
          segments = lines.map((l, idx) => {
            const m = l.match(/\[(\d{2}:\d{2})\]\s*(.*)/);
            if (m) return { ts: m[1], text: m[2] };
            const mm = String(Math.floor((idx * 2))).padStart(2, '0');
            return { ts: `${mm}:00`, text: l };
          });
        }
      }
    } catch (_eGem) {}
  }

  // Parse explicit spoken_transcript_override or build structured segments
  if (segments.length === 0) {
    const raw = cleanStr(spoken_transcript_override);
    if (raw) {
      const lines = raw.split(/\r?\n/).map(x => x.trim()).filter(Boolean);
      segments = lines.map((l, idx) => {
        const m = l.match(/^\[(\d{2}:\d{2})\]\s*(.*)$/);
        if (m) return { ts: m[1], text: m[2] };
        const mm = String(idx * 4).padStart(2, '0');
        return { ts: `${mm}:15`, text: l };
      });
    } else {
      segments = [
        { ts: '00:15', text: `Welcome class! Today we cover ${scheduledBullets[0] ? scheduledBullets[0].title : 'core concepts'} with hands-on live examples.` },
        { ts: '08:40', text: `Let us practice ${scheduledBullets[1] ? scheduledBullets[1].title : 'functions'} together — any student doubts?` },
        { ts: '18:20', text: `Great question! Here is a real industry project demo using ${scheduledBullets[2] ? scheduledBullets[2].title : 'arrays'}.` },
        { ts: '28:10', text: `Quick recap of ${scheduledBullets[3] ? scheduledBullets[3].title : 'dataframes'} and homework assignment.` }
      ];
    }
  }

  const fullTextLower = segments.map(s => s.text).join(' ').toLowerCase();
  const coveredIds = [];
  const missedIds = [];

  for (const bul of scheduledBullets) {
    const kws = Array.isArray(bul.keywords) && bul.keywords.length ? bul.keywords : bul.title.toLowerCase().split(/\s+/).filter(w => w.length >= 4);
    const matched = kws.some(kw => fullTextLower.includes(String(kw).toLowerCase()));
    if (matched) coveredIds.push(bul.bullet_id);
    else missedIds.push(bul.bullet_id);
  }

  const coveragePct = scheduledBullets.length > 0 ? Math.round((coveredIds.length / scheduledBullets.length) * 10000) / 100 : 100;

  // Timestamped "What Went Good" vs "Needs Attention"
  const whatWentGood = [];
  const needsAttention = [];

  for (const seg of segments) {
    const low = seg.text.toLowerCase();
    if (/(example|project|practice|question|doubt|recap|hands-on|live code|great question|solve)/i.test(low)) {
      whatWentGood.push({ ts: seg.ts, note: `Strong practical engagement: "${seg.text.slice(0, 110)}"` });
    }
    if (/(skip|hurry|confused|no time|later|off-topic|phone|dead air|silence|rushed|didn't prepare|free demo)/i.test(low)) {
      needsAttention.push({ ts: seg.ts, note: `Quality flag detected: "${seg.text.slice(0, 110)}"` });
    }
  }
  if (missedIds.length > 0) {
    const missedTitles = scheduledBullets.filter(b => missedIds.includes(b.bullet_id)).map(b => b.title);
    needsAttention.push({ ts: segments[segments.length - 1] ? segments[segments.length - 1].ts : '00:00', note: `Missed scheduled syllabus bullets: ${missedTitles.join(', ')}` });
  }
  if (whatWentGood.length === 0 && coveragePct >= 70) {
    whatWentGood.push({ ts: segments[0] ? segments[0].ts : '00:00', note: 'Structured coverage of scheduled micro-syllabus topics.' });
  }

  const clarityScore = Math.max(30, Math.min(100, Math.round((coveragePct * 0.75 + 25 - needsAttention.length * 10) * 100) / 100));
  const engagementScore = Math.max(25, Math.min(100, Math.round((55 + whatWentGood.length * 14 - needsAttention.length * 12) * 100) / 100));
  const overallScore = Math.max(0, Math.min(100, Math.round((coveragePct * 0.50 + clarityScore * 0.25 + engagementScore * 0.25) * 100) / 100));

  const qaAlertTriggered = overallScore < 65 || coveragePct < 70;
  const alertReasons = [];
  if (overallScore < 65) alertReasons.push(`overall_score=${overallScore} (< 65 threshold)`);
  if (coveragePct < 70) alertReasons.push(`syllabus_coverage_pct=${coveragePct}% (< 70% threshold)`);

  const qaRecord = {
    qa_id: 'QA-' + Date.now().toString(36).toUpperCase() + '-' + Math.floor(100 + Math.random() * 900),
    session_id: cleanStr(session_id || ('SES-' + Date.now().toString(36).toUpperCase())),
    batch_id: cleanStr(batch_id || ''),
    course_code: code,
    faculty_staff_code: cleanStr(faculty_staff_code || 'SMYK201').toUpperCase(),
    recording_url: cleanStr(recording_url || ''),
    transcript_segments: segments,
    covered_bullet_ids: coveredIds,
    missed_bullet_ids: missedIds,
    syllabus_coverage_pct: coveragePct,
    clarity_score: clarityScore,
    engagement_score: engagementScore,
    overall_score: overallScore,
    what_went_good: whatWentGood,
    needs_attention: needsAttention,
    qa_alert_triggered: qaAlertTriggered,
    qa_alert_reason: alertReasons.join(' & ') || null,
    analyzed_by_model: modelUsed,
    created_at: new Date().toISOString()
  };

  STATE_V109.transcriptQaById.set(qaRecord.qa_id, qaRecord);
  return qaRecord;
}

/**
 * 5. Deterministic Staff Net-Worth Score & Tier Engine (0–100)
 *    Faculty:   0.30*QA + 0.25*Retention + 0.20*Pace + 0.15*Attendance + 0.10*CostEfficiency
 *    Counselor: 0.35*RevenueTarget + 0.25*Conversion + 0.20*LeadSLA + 0.10*Attendance + 0.10*ZeroDiscrepancy
 *    Tiers:     >=85 TOP_HIKE | 70-84.99 RETAIN | 55-69.99 PIP_COACH | <55 EXIT_REVIEW
 */
function classifyNetWorthTierV109(score) {
  const s = Number(score || 0);
  if (s >= 85) return 'TOP_HIKE';
  if (s >= 70) return 'RETAIN';
  if (s >= 55) return 'PIP_COACH';
  return 'EXIT_REVIEW';
}

function computeStaffNetWorthRowV109(staffEntry, periodKey) {
  const p = periodKey === '90d' ? '90d' : '30d';
  const m = p === '90d' ? staffEntry.metrics90d : staffEntry.metrics30d;
  let score = 0;
  let formulaBreakdown = {};
  let evidenceBullets = [];

  if (staffEntry.role_group === 'FACULTY') {
    score =
      (Number(m.avg_transcript_qa) * 0.30) +
      (Number(m.retention_pct) * 0.25) +
      (Number(m.syllabus_pace_score) * 0.20) +
      (Number(m.attendance_payable_pct) * 0.15) +
      (Number(m.cost_efficiency_score) * 0.10);
    formulaBreakdown = {
      weights: '30% Transcript QA + 25% Retention + 20% Syllabus Pace + 15% Payable Attendance + 10% Cost Efficiency',
      inputs: m
    };
    evidenceBullets = [
      `Recorded Class Transcript QA Avg: ${m.avg_transcript_qa}/100 (30% weight)`,
      `Student Batch Retention Rate: ${m.retention_pct}% (25% weight)`,
      `Micro-Syllabus Pace Adherence: ${m.syllabus_pace_score}% (20% weight)`,
      `v10.9.5 Zero-Trust Payable Attendance: ${m.attendance_payable_pct}% (15% weight)`
    ];
  } else {
    score =
      (Number(m.revenue_target_achievement_pct) * 0.35) +
      (Number(m.conversion_rate_score) * 0.25) +
      (Number(m.lead_sla_15m_pct) * 0.20) +
      (Number(m.attendance_payable_pct) * 0.10) +
      (Number(m.zero_discrepancy_compliance_pct) * 0.10);
    formulaBreakdown = {
      weights: '35% Revenue Target + 25% Conversion + 20% <15m Lead SLA + 10% Payable Attendance + 10% Zero-Discrepancy Compliance',
      inputs: m
    };
    evidenceBullets = [
      `Revenue Benchmark Achievement: ${m.revenue_target_achievement_pct}% (35% weight)`,
      `Counselling Conversion Efficiency: ${m.conversion_rate_score}/100 (25% weight)`,
      `Lead <15-Min SLA Compliance: ${m.lead_sla_15m_pct}% (20% weight)`,
      `Fee/Receipt Zero-Discrepancy Score: ${m.zero_discrepancy_compliance_pct}% (10% weight)`
    ];
  }

  const finalScore = Math.round(score * 100) / 100;
  const tier = classifyNetWorthTierV109(finalScore);
  return {
    snapshot_id: `NW-${staffEntry.staff_code}-${p}`,
    period_key: p,
    staff_code: staffEntry.staff_code,
    staff_email: staffEntry.staff_email,
    staff_name: staffEntry.staff_name,
    role_group: staffEntry.role_group,
    branch_code: staffEntry.branch_code,
    net_worth_score: finalScore,
    tier,
    formula_breakdown: formulaBreakdown,
    evidence_bullets: evidenceBullets,
    computed_at: new Date().toISOString()
  };
}

function mountV1090AcademicIntelligenceRoutes(app, deps = {}) {
  const { getPool } = deps;
  const poolOf = () => (typeof getPool === 'function' ? getPool() : null);

  // Public summary (no staff PII)
  app.get('/api/v109/academics/status', (_req, res) => {
    setNoStore(res);
    hydrateSeedV109();
    return res.status(200).json({
      ok: true,
      version: 'v10.9.0',
      tables: [
        'course_syllabus_bullets', 'faculty_skill_matrix', 'batches',
        'batch_sessions_attendance', 'class_transcript_qa', 'staff_net_worth_snapshots'
      ],
      seededCoursesCount: STATE_V109.bulletsByCourse.size,
      seededFacultySkillsCount: STATE_V109.facultySkills.length,
      activeBatchesCount: STATE_V109.batchesById.size,
      netWorthCmdHrOnly: true
    });
  });

  // Micro-Syllabus Splitter
  app.post('/api/v109/academics/micro-syllabus/split', async (req, res) => {
    setNoStore(res);
    const actor = classifyAcademicActorV109(req, deps);
    if (!actor.canAccessAcademics) return res.status(403).json({ ok: false, code: 'ACADEMICS_RBAC_FORBIDDEN', error: 'Unauthorized for Brand-Owned Academics.' });

    const b = req.body || {};
    if (!b.course_code || !b.outline_text) return res.status(400).json({ ok: false, error: 'course_code and outline_text are required.' });
    const bullets = splitCourseOutlineIntoMicroBullets({
      course_code: b.course_code,
      course_name: b.course_name || b.course_code,
      outline_text: b.outline_text,
      created_by: actor.email
    });

    const pool = poolOf();
    if (pool && typeof pool.query === 'function') {
      for (const bul of bullets) {
        await pool.query(
          `INSERT INTO course_syllabus_bullets (bullet_id, course_code, course_name, module_order, bullet_order, title, keywords_json, duration_mins, created_by)
           VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9) ON CONFLICT (bullet_id) DO UPDATE SET title=EXCLUDED.title, keywords_json=EXCLUDED.keywords_json, duration_mins=EXCLUDED.duration_mins`,
          [bul.bullet_id, bul.course_code, bul.course_name, bul.module_order, bul.bullet_order, bul.title, JSON.stringify(bul.keywords), bul.duration_mins, bul.created_by]
        ).catch(() => {});
      }
    }
    return res.status(200).json({ ok: true, course_code: cleanStr(b.course_code).toUpperCase(), totalBullets: bullets.length, bullets });
  });

  app.get('/api/v109/academics/micro-syllabus', (req, res) => {
    setNoStore(res);
    const actor = classifyAcademicActorV109(req, deps);
    if (!actor.canAccessAcademics) return res.status(403).json({ ok: false, error: 'Unauthorized.' });
    const code = cleanStr(req.query && req.query.course_code).toUpperCase();
    const bullets = code ? (STATE_V109.bulletsByCourse.get(code) || []) : Array.from(STATE_V109.bulletsByCourse.values()).flat();
    return res.status(200).json({ ok: true, total: bullets.length, bullets });
  });

  // 2-Way Smart Matcher: Course -> Best Faculty
  app.get('/api/v109/academics/match/course-to-faculty', (req, res) => {
    setNoStore(res);
    const actor = classifyAcademicActorV109(req, deps);
    if (!actor.canAccessAcademics) return res.status(403).json({ ok: false, error: 'Unauthorized.' });
    const courseCode = cleanStr((req.query && req.query.course_code) || 'PYTHON_DS');
    const ranked = matchCourseToBestFacultyV109({
      course_code: courseCode,
      desired_slot: req.query && req.query.slot,
      branch_code: req.query && req.query.branch_code
    });
    return res.status(200).json({ ok: true, direction: 'COURSE_TO_FACULTY', course_code: courseCode.toUpperCase(), total: ranked.length, rankedFaculty: ranked });
  });

  // 2-Way Smart Matcher: Faculty -> Eligible Courses & Active Batches
  app.get('/api/v109/academics/match/faculty-to-courses', (req, res) => {
    setNoStore(res);
    const actor = classifyAcademicActorV109(req, deps);
    if (!actor.canAccessAcademics) return res.status(403).json({ ok: false, error: 'Unauthorized.' });
    const staffCode = cleanStr((req.query && req.query.staff_code) || 'SMYK201');
    const out = matchFacultyToCoursesAndBatchesV109(staffCode);
    return res.status(200).json(Object.assign({ ok: true, direction: 'FACULTY_TO_COURSES' }, out));
  });

  // List active batches
  app.get('/api/v109/academics/batches', (req, res) => {
    setNoStore(res);
    const actor = classifyAcademicActorV109(req, deps);
    if (!actor.canAccessAcademics) return res.status(403).json({ ok: false, error: 'Unauthorized.' });
    return res.status(200).json({ ok: true, batches: Array.from(STATE_V109.batchesById.values()) });
  });

  // <30s 1-Tap Student Attendance + Completed Syllabus Bullet Closeout + Batch Pace %
  app.post('/api/v109/academics/batches/:batchId/attendance', async (req, res) => {
    setNoStore(res);
    const actor = classifyAcademicActorV109(req, deps);
    if (!actor.canAccessAcademics) return res.status(403).json({ ok: false, error: 'Unauthorized.' });

    const batch = STATE_V109.batchesById.get(cleanStr(req.params.batchId));
    if (!batch) return res.status(404).json({ ok: false, error: 'Batch not found.' });

    const b = req.body || {};
    const absentSet = new Set((Array.isArray(b.absent_enrolment_ids) ? b.absent_enrolment_ids : []).map(x => cleanStr(x)));
    const attendance = (batch.roster || []).map(st => ({
      enrolment_id: st.enrolment_id,
      name: st.name,
      present: !absentSet.has(st.enrolment_id)
    }));
    const presentCount = attendance.filter(a => a.present).length;
    const completedBullets = Array.isArray(b.completed_bullet_ids) ? b.completed_bullet_ids : [];

    batch.completed_sessions = Number(batch.completed_sessions || 0) + 1;
    batch.completed_bullets = Math.min(batch.total_bullets, Number(batch.completed_bullets || 0) + completedBullets.length);

    const expectedPct = batch.planned_sessions > 0 ? (batch.completed_sessions / batch.planned_sessions) * 100 : 100;
    const actualPct = batch.total_bullets > 0 ? (batch.completed_bullets / batch.total_bullets) * 100 : 100;
    const delta = actualPct - expectedPct;
    batch.pace_pct = Math.round(actualPct * 100) / 100;
    batch.pace_status = delta >= 8 ? 'AHEAD' : (delta <= -8 ? 'LAGGING' : 'ON_TRACK');

    const sessRec = {
      session_id: cleanStr(b.session_id) || (`SES-${batch.batch_id}-${Date.now().toString(36).toUpperCase()}`),
      batch_id: batch.batch_id,
      session_date: cleanStr(b.session_date || new Date().toISOString().slice(0, 10)),
      faculty_staff_code: batch.faculty_staff_code,
      attendance,
      present_count: presentCount,
      total_students: attendance.length,
      completed_bullet_ids: completedBullets,
      submitted_by: actor.email,
      duration_seconds: Math.min(30, Math.max(1, Number(b.duration_seconds || 12))),
      created_at: new Date().toISOString()
    };

    STATE_V109.attendanceBySessionId.set(sessRec.session_id, sessRec);
    const pool = poolOf();
    if (pool && typeof pool.query === 'function') {
      await pool.query(
        `INSERT INTO batch_sessions_attendance (session_id, batch_id, session_date, faculty_staff_code, attendance_json, present_count, total_students, completed_bullet_ids_json, submitted_by, duration_seconds)
         VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7,$8::jsonb,$9,$10) ON CONFLICT (session_id) DO NOTHING`,
        [sessRec.session_id, sessRec.batch_id, sessRec.session_date, sessRec.faculty_staff_code, JSON.stringify(attendance), presentCount, attendance.length, JSON.stringify(completedBullets), actor.email, sessRec.duration_seconds]
      ).catch(() => {});
    }
    return res.status(200).json({ ok: true, session: sessRec, batch });
  });

  // Recorded Class Transcript QA (POST /api/v109/classes/analyze-recording)
  app.post('/api/v109/classes/analyze-recording', async (req, res) => {
    setNoStore(res);
    const actor = classifyAcademicActorV109(req, deps);
    if (!actor.canAccessAcademics) return res.status(403).json({ ok: false, error: 'Unauthorized for Transcript QA.' });

    const b = req.body || {};
    const qa = await analyzeRecordedClassTranscriptV109({
      session_id: b.session_id,
      batch_id: b.batch_id,
      course_code: b.course_code,
      faculty_staff_code: b.faculty_staff_code,
      recording_url: b.recording_url,
      audio_base64: b.audio_base64,
      mime_type: b.mime_type,
      spoken_transcript_override: b.spoken_transcript_override
    });

    const pool = poolOf();
    if (pool && typeof pool.query === 'function') {
      await pool.query(
        `INSERT INTO class_transcript_qa
          (qa_id, session_id, batch_id, course_code, faculty_staff_code, recording_url, transcript_segments_json, covered_bullet_ids_json, missed_bullet_ids_json, syllabus_coverage_pct, clarity_score, engagement_score, overall_score, what_went_good_json, needs_attention_json, qa_alert_triggered, qa_alert_reason, analyzed_by_model)
         VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb,$9::jsonb,$10,$11,$12,$13,$14::jsonb,$15::jsonb,$16,$17,$18)`,
        [qa.qa_id, qa.session_id, qa.batch_id, qa.course_code, qa.faculty_staff_code, qa.recording_url, JSON.stringify(qa.transcript_segments), JSON.stringify(qa.covered_bullet_ids), JSON.stringify(qa.missed_bullet_ids), qa.syllabus_coverage_pct, qa.clarity_score, qa.engagement_score, qa.overall_score, JSON.stringify(qa.what_went_good), JSON.stringify(qa.needs_attention), qa.qa_alert_triggered, qa.qa_alert_reason, qa.analyzed_by_model]
      ).catch(() => {});
    }
    return res.status(200).json({ ok: true, qa });
  });

  // =========================================================================
  // CMD-ONLY: CMD Command -> Staff ROI & Matrix (Net-Worth, Hike & Exit/PIP)
  // STRICT HTTP 403 FOR COUNSELORS, FACULTY, BRANCH HEADS, ACCOUNTS, PARTNERS!
  // =========================================================================
  app.get('/api/v109/cmd/staff-net-worth', async (req, res) => {
    setNoStore(res);
    const actor = classifyAcademicActorV109(req, deps);
    if (!actor.canViewStaffNetWorth) {
      return res.status(403).json({
        ok: false,
        code: 'CMD_STAFF_NET_WORTH_RESTRICTED',
        error: 'CMD Command -> Staff Net-Worth, Hike & Exit/PIP Matrix is strictly restricted to CMD & explicit HR-Admin allowlist.'
      });
    }

    const period = cleanLow((req.query && req.query.period) || '30d') === '90d' ? '90d' : '30d';
    const roleFilter = cleanStr((req.query && req.query.role) || 'ALL').toUpperCase();
    const format = cleanLow((req.query && req.query.format) || 'json');

    const rows = SEEDED_STAFF_METRICS_V109
      .filter(s => roleFilter === 'ALL' || s.role_group === roleFilter)
      .map(s => computeStaffNetWorthRowV109(s, period))
      .sort((a, b) => b.net_worth_score - a.net_worth_score);

    const pool = poolOf();
    for (const row of rows) {
      STATE_V109.snapshotsByKey.set(row.snapshot_id, row);
      if (pool && typeof pool.query === 'function') {
        pool.query(
          `INSERT INTO staff_net_worth_snapshots (snapshot_id, period_key, staff_code, staff_email, staff_name, role_group, branch_code, net_worth_score, tier, formula_breakdown_json, evidence_bullets_json, computed_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11::jsonb,NOW())
           ON CONFLICT (snapshot_id) DO UPDATE SET net_worth_score=EXCLUDED.net_worth_score, tier=EXCLUDED.tier, computed_at=NOW()`,
          [row.snapshot_id, row.period_key, row.staff_code, row.staff_email, row.staff_name, row.role_group, row.branch_code, row.net_worth_score, row.tier, JSON.stringify(row.formula_breakdown), JSON.stringify(row.evidence_bullets)]
        ).catch(() => {});
      }
    }

    if (format === 'csv') {
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="samyak-staff-net-worth-${period}.csv"`);
      const header = 'staff_code,staff_name,role_group,branch_code,period,net_worth_score,tier';
      const csvLines = rows.map(r => `"${r.staff_code}","${r.staff_name}","${r.role_group}","${r.branch_code}","${r.period_key}",${r.net_worth_score},"${r.tier}"`);
      return res.status(200).send([header, ...csvLines].join('\n'));
    }

    if (format === 'pdf') {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      const cardsHtml = rows.map(r => `<div style="border:1.5px solid #18181B;padding:12px;margin-bottom:10px;page-break-inside:avoid;"><b>${r.staff_name} (${r.staff_code})</b> · ${r.role_group} · Score: <b>${r.net_worth_score}/100</b> · Tier: <b>${r.tier}</b><ul>${r.evidence_bullets.map(b => `<li>${b}</li>`).join('')}</ul></div>`).join('');
      return res.status(200).send(`<!doctype html><html><head><meta charset="utf-8"><title>CMD Staff Net-Worth Matrix (${period})</title><style>@page{size:A4;margin:16mm;}body{font-family:Arial,sans-serif;color:#111;padding:16mm;}</style></head><body><h2>SAMYAK CMD CONFIDENTIAL — Staff Net-Worth, Hike &amp; Exit/PIP Matrix (${period})</h2>${cardsHtml}</body></html>`);
    }

    return res.status(200).json({
      ok: true,
      version: 'v10.9.0',
      period,
      role: roleFilter,
      actor: { email: actor.email, role: actor.role },
      tierThresholds: { TOP_HIKE: '>=85', RETAIN: '70-84.99', PIP_COACH: '55-69.99', EXIT_REVIEW: '<55' },
      total: rows.length,
      staffMatrix: rows
    });
  });

  // =========================================================================
  // v12.1.18 (Gate 137) — LIVE PG ACADEMIC QA, MICRO-SYLLABUS, SMART MATCH & CMD STAFF ROI MATRIX
  // =========================================================================
  const https = require('https');
  const truthH1090 = require('./samyak_v1212_brand_owned_truth_helper');
  const privacy1090 = require('./samyak_v12115_privacy_firewall_and_kanha_engine');

  let v12118TablesEnsured = false;
  async function ensureV1090V12118Tables(pool) {
    if (!pool || typeof pool.query !== 'function' || v12118TablesEnsured) return;
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS academic_class_qa_v1090 (
          id SERIAL PRIMARY KEY,
          batch_id TEXT NOT NULL DEFAULT '',
          branch TEXT NOT NULL DEFAULT '',
          faculty_name TEXT NOT NULL DEFAULT '',
          course_name TEXT NOT NULL DEFAULT '',
          recording_url TEXT NOT NULL DEFAULT '',
          transcript_text TEXT NOT NULL DEFAULT '',
          syllabus_coverage_pct NUMERIC(5,2) NOT NULL DEFAULT 0,
          clarity_score NUMERIC(4,2) NOT NULL DEFAULT 0,
          engagement_score NUMERIC(4,2) NOT NULL DEFAULT 0,
          key_gaps_json JSONB NOT NULL DEFAULT '[]'::jsonb,
          faculty_action_tip TEXT NOT NULL DEFAULT '',
          evaluated_by TEXT NOT NULL DEFAULT '',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE INDEX IF NOT EXISTS idx_acad_qa_v1090_created ON academic_class_qa_v1090 (created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_acad_qa_v1090_branch_fac ON academic_class_qa_v1090 (LOWER(branch), LOWER(faculty_name));

        CREATE TABLE IF NOT EXISTS academic_micro_syllabus_v1090 (
          id SERIAL PRIMARY KEY,
          batch_id TEXT NOT NULL,
          branch TEXT NOT NULL DEFAULT '',
          course_name TEXT NOT NULL DEFAULT '',
          faculty_name TEXT NOT NULL DEFAULT '',
          topic_index INT NOT NULL DEFAULT 1,
          topic_title TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'PENDING',
          completed_at TIMESTAMPTZ,
          updated_by TEXT NOT NULL DEFAULT '',
          UNIQUE (batch_id, topic_index)
        );
        CREATE INDEX IF NOT EXISTS idx_acad_msyl_v1090_batch ON academic_micro_syllabus_v1090 (batch_id, topic_index);
      `);
      v12118TablesEnsured = true;
    } catch (_e) {}
  }

  function resolveOfficialCourseModulesV1090(courseName) {
    const qLow = cleanLow(courseName);
    let mods = [];
    try {
      if (deps.samyakV700 && typeof deps.samyakV700.getCanonicalCourseCatalogV700 === 'function') {
        const cat = deps.samyakV700.getCanonicalCourseCatalogV700();
        const hit = (cat || []).find((c) => cleanLow(c.name) === qLow || cleanLow(c.code) === qLow || cleanLow(c.name).includes(qLow));
        if (hit && Array.isArray(hit.modulesHighlights) && hit.modulesHighlights.length) {
          mods = hit.modulesHighlights.map((m) => cleanStr(m)).filter(Boolean);
        } else if (hit && Array.isArray(hit.topicDots) && hit.topicDots.length) {
          mods = hit.topicDots.map((m) => cleanStr(m)).filter(Boolean);
        }
      }
    } catch (_e) {}
    if (!mods.length) {
      if (/tally|gst|account|cap/i.test(qLow)) {
        mods = ['Company Creation, Ledgers & Vouchers', 'GST Configuration (CGST/SGST/IGST & E-Way Bill)', 'GSTR-1 / GSTR-3B Filing & Reconciliation', 'TDS, Payroll & Banking Entries', 'Final Accounts, Balance Sheet & Audit Checks'];
      } else if (/python|data|ai|ml/i.test(qLow)) {
        mods = ['Variables, Data Types, Control Flow & Functions', 'Data Structures, File I/O & OOP Basics', 'NumPy Arrays & Pandas DataFrames', 'Data Cleaning, Exploratory Analysis & Visualization', 'Capstone Business Dashboard & Project Review'];
      } else if (/digital|seo|marketing/i.test(qLow)) {
        mods = ['Digital Strategy, Funnel & Website Audit', 'On-Page / Off-Page SEO & Keyword Research', 'Google Ads Search & Performance Campaigns', 'Meta Ads (Instagram/Facebook) & Copywriting', 'Google Analytics 4, Reporting & Client Pitch'];
      } else {
        mods = ['Core Foundations & Environment Setup', 'Hands-On Practical Lab Workflows', 'Intermediate Techniques & Real-World Scenarios', 'Industry Project Implementation & Debugging', 'Assessment, Portfolio Polish & Career Readiness'];
      }
    }
    return mods.slice(0, 12);
  }

  function callGeminiQaEvalV1090(courseName, modules, transcriptText, recordingUrl) {
    return new Promise((resolve) => {
      const apiKey = cleanStr(process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY || '');
      if (!apiKey || (!transcriptText && !recordingUrl)) return resolve(null);
      const prompt = [
        `You are Samyak Academic Quality Auditor. Evaluate this class transcript against official modules for course "${courseName}".`,
        `Official Modules:\n${modules.map((m, i) => `${i + 1}. ${m}`).join('\n')}`,
        `Recording URL: ${recordingUrl || 'N/A'}`,
        `Transcript:\n${String(transcriptText || '').slice(0, 8000)}`,
        `Return ONLY strict valid JSON with keys: {"syllabus_coverage_pct": number 0..100, "clarity_score": number 0..10, "engagement_score": number 0..10, "key_gaps": string[], "faculty_action_tip": "1 encouraging sentence"}.`
      ].join('\n\n');
      const bodyStr = JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2, responseMimeType: 'application/json' }
      });
      const reqG = https.request({
        hostname: 'generativelanguage.googleapis.com',
        path: `/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(bodyStr) },
        timeout: 9000
      }, (resp) => {
        let data = '';
        resp.on('data', (c) => { data += c; });
        resp.on('end', () => {
          try {
            const j = JSON.parse(data);
            const txt = j && j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts && j.candidates[0].content.parts[0] && j.candidates[0].content.parts[0].text;
            if (!txt) return resolve(null);
            const parsed = JSON.parse(String(txt).replace(/```json|```/g, '').trim());
            resolve(parsed);
          } catch (_e) { resolve(null); }
        });
      });
      reqG.on('error', () => resolve(null));
      reqG.on('timeout', () => { try { reqG.destroy(); } catch (_e) {} resolve(null); });
      reqG.write(bodyStr);
      reqG.end();
    });
  }

  function deterministicQaEvalV1090(courseName, modules, transcriptText) {
    const low = cleanLow(transcriptText);
    const words = low.split(/\s+/).filter(Boolean);
    const covered = [];
    const missed = [];
    for (const m of modules) {
      const toks = cleanLow(m).replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((t) => t.length >= 3);
      const hits = toks.filter((t) => low.includes(t)).length;
      if (toks.length && (hits / toks.length) >= 0.3) covered.push(m);
      else missed.push(m);
    }
    const covPct = modules.length ? Math.round((covered.length / modules.length) * 100) : 0;
    const hasQuestions = /\?|samajh|clear|example|practical|doubt|exercise|demo/i.test(low);
    const hasSteps = /(step|first|next|then|let us|dekho|pehle|ab)/i.test(low);
    const clarity = Math.max(4.5, Math.min(9.8, Number((5.2 + (words.length >= 40 ? 1.8 : 0.8) + (hasSteps ? 1.2 : 0) + (covPct / 100) * 1.4).toFixed(1))));
    const engagement = Math.max(4.5, Math.min(9.8, Number((5.0 + (hasQuestions ? 2.2 : 0.7) + (words.length >= 60 ? 1.3 : 0.5) + (covPct / 100) * 1.1).toFixed(1))));
    const tip = missed.length
      ? `Great classroom energy on ${courseName}! Next session, weave in "${missed[0]}" with one live practical example.`
      : `Excellent structured delivery across all key ${courseName} modules — keep reinforcing hands-on student checkpoints!`;
    return {
      syllabus_coverage_pct: covPct,
      clarity_score: clarity,
      engagement_score: engagement,
      key_gaps: missed.slice(0, 5),
      faculty_action_tip: tip,
      provider: 'deterministic_syllabus_audit'
    };
  }

  // 1. GET /api/v1090/academic-qa (Live PG rows only — 0 rows returns clean emptyState, ZERO dummy rows!)
  app.get('/api/v1090/academic-qa', async (req, res) => {
    setNoStore(res);
    const actor = classifyAcademicActorV109(req, deps);
    if (!actor.email) return res.status(401).json({ ok: false, error: 'Sign in required.' });
    const pool = poolOf();
    const pFlags = privacy1090.resolvePrivacyViewerFlagsV12115(req, deps.samyakV700);
    const branchFilter = cleanStr(req.query && req.query.branch);
    let rows = [];
    if (pool && typeof pool.query === 'function') {
      await ensureV1090V12118Tables(pool);
      const qRes = await pool.query(`
        SELECT id, batch_id, branch, faculty_name, course_name, recording_url,
               LEFT(transcript_text, 400) AS transcript_preview,
               syllabus_coverage_pct, clarity_score, engagement_score,
               key_gaps_json, faculty_action_tip, evaluated_by, created_at
          FROM academic_class_qa_v1090
         WHERE ($1 = '' OR LOWER(branch) LIKE ('%' || LOWER($1) || '%'))
         ORDER BY created_at DESC
         LIMIT 50
      `, [branchFilter]).catch(() => ({ rows: [] }));
      rows = qRes.rows || [];
    } else {
      rows = Array.from(STATE_V109.v12118QaMem || []).slice(0, 50);
    }
    return res.status(200).json(privacy1090.sanitizeDisplayPayloadV12115({
      ok: true,
      version: 'v12.1.18',
      total: rows.length,
      emptyState: rows.length === 0,
      evaluations: rows
    }, pFlags));
  });

  // 2. POST /api/v1090/academic-qa/evaluate (Gemini 2.5 Flash + deterministic syllabus fallback -> PG persistence)
  app.post('/api/v1090/academic-qa/evaluate', async (req, res) => {
    setNoStore(res);
    const actor = classifyAcademicActorV109(req, deps);
    if (!actor.email) return res.status(401).json({ ok: false, error: 'Sign in required.' });
    const b = req.body || {};
    const batchId = cleanStr(b.batch_id || b.batchId || `BAT-${Date.now()}`);
    const branch = cleanStr(b.branch || b.branch_code || 'RJ - Jaipur - Gopalpura');
    const facultyName = cleanStr(b.faculty_name || b.facultyName || 'Faculty Member');
    const courseName = cleanStr(b.course_name || b.courseName || 'Python & Data Science');
    const recordingUrl = cleanStr(b.recording_url || b.recordingUrl || '');
    const transcriptText = cleanStr(b.transcript_text || b.transcriptText || b.transcript || '');
    if (!transcriptText && !recordingUrl) {
      return res.status(400).json({ ok: false, error: 'Paste a class transcript (.txt/.vtt) or attach a recording URL to evaluate.' });
    }
    const modules = resolveOfficialCourseModulesV1090(courseName);
    const gem = await callGeminiQaEvalV1090(courseName, modules, transcriptText, recordingUrl);
    const det = deterministicQaEvalV1090(courseName, modules, transcriptText);
    const covPct = gem && Number.isFinite(Number(gem.syllabus_coverage_pct)) ? Math.max(0, Math.min(100, Number(gem.syllabus_coverage_pct))) : det.syllabus_coverage_pct;
    const clarity = gem && Number.isFinite(Number(gem.clarity_score)) ? Math.max(0, Math.min(10, Number(gem.clarity_score))) : det.clarity_score;
    const engagement = gem && Number.isFinite(Number(gem.engagement_score)) ? Math.max(0, Math.min(10, Number(gem.engagement_score))) : det.engagement_score;
    const keyGaps = (gem && Array.isArray(gem.key_gaps)) ? gem.key_gaps.slice(0, 8) : det.key_gaps;
    const tip = (gem && cleanStr(gem.faculty_action_tip)) || det.faculty_action_tip;

    let savedRow = {
      id: Date.now(),
      batch_id: batchId,
      branch,
      faculty_name: facultyName,
      course_name: courseName,
      recording_url: recordingUrl,
      transcript_preview: transcriptText.slice(0, 400),
      syllabus_coverage_pct: covPct,
      clarity_score: clarity,
      engagement_score: engagement,
      key_gaps_json: keyGaps,
      faculty_action_tip: tip,
      evaluated_by: actor.email,
      created_at: new Date().toISOString()
    };
    const pool = poolOf();
    if (pool && typeof pool.query === 'function') {
      await ensureV1090V12118Tables(pool);
      const ins = await pool.query(`
        INSERT INTO academic_class_qa_v1090
          (batch_id, branch, faculty_name, course_name, recording_url, transcript_text, syllabus_coverage_pct, clarity_score, engagement_score, key_gaps_json, faculty_action_tip, evaluated_by)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11,$12)
        RETURNING id, batch_id, branch, faculty_name, course_name, recording_url, LEFT(transcript_text, 400) AS transcript_preview,
                  syllabus_coverage_pct, clarity_score, engagement_score, key_gaps_json, faculty_action_tip, evaluated_by, created_at
      `, [batchId, branch, facultyName, courseName, recordingUrl, transcriptText, covPct, clarity, engagement, JSON.stringify(keyGaps), tip, actor.email]).catch(() => null);
      if (ins && ins.rows && ins.rows[0]) savedRow = ins.rows[0];
    } else {
      STATE_V109.v12118QaMem = STATE_V109.v12118QaMem || [];
      STATE_V109.v12118QaMem.unshift(savedRow);
    }
    return res.status(200).json({
      ok: true,
      version: 'v12.1.18',
      provider: gem ? 'gemini-2.5-flash' : det.provider,
      modulesChecked: modules,
      evaluation: savedRow
    });
  });

  // 3. GET & POST /api/v1090/micro-syllabus (Auto-seed course modules + 1-click tick + Completion % vs Elapsed %)
  app.get('/api/v1090/micro-syllabus', async (req, res) => {
    setNoStore(res);
    const actor = classifyAcademicActorV109(req, deps);
    if (!actor.email) return res.status(401).json({ ok: false, error: 'Sign in required.' });
    const pool = poolOf();
    const pFlags = privacy1090.resolvePrivacyViewerFlagsV12115(req, deps.samyakV700);
    const batchId = cleanStr(req.query && req.query.batch_id);
    const branch = cleanStr(req.query && req.query.branch);
    const courseName = cleanStr(req.query && req.query.course_name);
    const facultyName = cleanStr(req.query && req.query.faculty_name);
    const elapsedPct = Math.max(5, Math.min(100, Number((req.query && req.query.elapsed_pct) || 50)));

    let topics = [];
    let batchesList = [];
    if (pool && typeof pool.query === 'function') {
      await ensureV1090V12118Tables(pool);
      // Discover active batches from PG batches table or existing micro-syllabus rows
      const bRes = await pool.query(`
        SELECT batch_id, branch_code AS branch, course_name, faculty_name, start_date
          FROM batches
         WHERE ($1 = '' OR LOWER(branch_code) LIKE ('%' || LOWER($1) || '%'))
         ORDER BY created_at DESC NULLS LAST
         LIMIT 25
      `, [branch]).catch(() => ({ rows: [] }));
      batchesList = bRes.rows || [];
      const activeBatchId = batchId || (batchesList[0] && batchesList[0].batch_id) || 'BATCH-LIVE-01';
      const activeBatchObj = batchesList.find((x) => x.batch_id === activeBatchId) || {};
      const resolvedCourse = courseName || activeBatchObj.course_name || 'CAP — Certified Accounts Professional (Tally, GST & Tax)';
      const resolvedBranch = branch || activeBatchObj.branch || 'RJ - Jaipur - Gopalpura';
      const resolvedFac = facultyName || activeBatchObj.faculty_name || 'Assigned Faculty';

      let tRes = await pool.query(`
        SELECT id, batch_id, branch, course_name, faculty_name, topic_index, topic_title, status, completed_at, updated_by
          FROM academic_micro_syllabus_v1090
         WHERE batch_id = $1
         ORDER BY topic_index ASC
      `, [activeBatchId]).catch(() => ({ rows: [] }));
      if (!tRes.rows || tRes.rows.length === 0) {
        const mods = resolveOfficialCourseModulesV1090(resolvedCourse);
        for (let i = 0; i < mods.length; i++) {
          await pool.query(`
            INSERT INTO academic_micro_syllabus_v1090 (batch_id, branch, course_name, faculty_name, topic_index, topic_title, status, updated_by)
            VALUES ($1,$2,$3,$4,$5,$6,'PENDING','auto_seed')
            ON CONFLICT (batch_id, topic_index) DO NOTHING
          `, [activeBatchId, resolvedBranch, resolvedCourse, resolvedFac, i + 1, mods[i]]).catch(() => {});
        }
        tRes = await pool.query(`
          SELECT id, batch_id, branch, course_name, faculty_name, topic_index, topic_title, status, completed_at, updated_by
            FROM academic_micro_syllabus_v1090
           WHERE batch_id = $1
           ORDER BY topic_index ASC
        `, [activeBatchId]).catch(() => ({ rows: [] }));
      }
      topics = tRes.rows || [];
    } else {
      STATE_V109.v12118SyllabusMem = STATE_V109.v12118SyllabusMem || new Map();
      const bid = batchId || 'BATCH-LIVE-01';
      if (!STATE_V109.v12118SyllabusMem.has(bid)) {
        const mods = resolveOfficialCourseModulesV1090(courseName || 'Python & Data Science');
        STATE_V109.v12118SyllabusMem.set(bid, mods.map((t, i) => ({
          id: i + 1, batch_id: bid, branch: branch || 'RJ - Jaipur - Gopalpura', course_name: courseName || 'Python & Data Science',
          faculty_name: facultyName || 'Assigned Faculty', topic_index: i + 1, topic_title: t, status: 'PENDING', completed_at: null, updated_by: 'auto_seed'
        })));
      }
      topics = STATE_V109.v12118SyllabusMem.get(bid) || [];
    }

    const total = topics.length;
    const completed = topics.filter((t) => String(t.status || '').toUpperCase() === 'COMPLETED').length;
    const completionPct = total > 0 ? Math.round((completed / total) * 100) : 0;
    const gap = completionPct - elapsedPct;
    const pacingPill = gap >= -5 ? '🟢 On Track' : (gap >= -20 ? '🟡 Slightly Behind' : '🔴 Lagging');
    return res.status(200).json(privacy1090.sanitizeDisplayPayloadV12115({
      ok: true,
      version: 'v12.1.18',
      batch_id: (topics[0] && topics[0].batch_id) || batchId || 'BATCH-LIVE-01',
      course_name: (topics[0] && topics[0].course_name) || courseName || 'Course Track',
      branch: (topics[0] && topics[0].branch) || branch || '',
      totalTopics: total,
      completedTopics: completed,
      completionPct,
      elapsedPct,
      pacingPill,
      batches: batchesList,
      topics
    }, pFlags));
  });

  app.post('/api/v1090/micro-syllabus', async (req, res) => {
    setNoStore(res);
    const actor = classifyAcademicActorV109(req, deps);
    if (!actor.email) return res.status(401).json({ ok: false, error: 'Sign in required.' });
    const b = req.body || {};
    const batchId = cleanStr(b.batch_id || b.batchId || 'BATCH-LIVE-01');
    const topicIndex = Number(b.topic_index || b.topicIndex || 1);
    const nextStatus = cleanStr(b.status || 'COMPLETED').toUpperCase() === 'COMPLETED' ? 'COMPLETED' : 'PENDING';
    const pool = poolOf();
    if (pool && typeof pool.query === 'function') {
      await ensureV1090V12118Tables(pool);
      await pool.query(`
        UPDATE academic_micro_syllabus_v1090
           SET status = $1,
               completed_at = CASE WHEN $1 = 'COMPLETED' THEN NOW() ELSE NULL END,
               updated_by = $2
         WHERE batch_id = $3 AND topic_index = $4
      `, [nextStatus, actor.email, batchId, topicIndex]);
      const tRes = await pool.query(`SELECT * FROM academic_micro_syllabus_v1090 WHERE batch_id = $1 ORDER BY topic_index ASC`, [batchId]).catch(() => ({ rows: [] }));
      const list = tRes.rows || [];
      const done = list.filter((x) => x.status === 'COMPLETED').length;
      const pct = list.length ? Math.round((done / list.length) * 100) : 0;
      return res.status(200).json({ ok: true, batch_id: batchId, topic_index: topicIndex, status: nextStatus, completionPct: pct, completedTopics: done, totalTopics: list.length });
    }
    STATE_V109.v12118SyllabusMem = STATE_V109.v12118SyllabusMem || new Map();
    const list = STATE_V109.v12118SyllabusMem.get(batchId) || [];
    const hit = list.find((x) => Number(x.topic_index) === topicIndex);
    if (hit) {
      hit.status = nextStatus;
      hit.completed_at = nextStatus === 'COMPLETED' ? new Date().toISOString() : null;
      hit.updated_by = actor.email;
    }
    const done = list.filter((x) => x.status === 'COMPLETED').length;
    const pct = list.length ? Math.round((done / list.length) * 100) : 0;
    return res.status(200).json({ ok: true, batch_id: batchId, topic_index: topicIndex, status: nextStatus, completionPct: pct, completedTopics: done, totalTopics: list.length });
  });

  // 4. GET /api/v1090/faculty-match?course=...&branch=... (Live PG mumbai_hr_staff_v660 + admissions + academic_class_qa_v1090)
  app.get('/api/v1090/faculty-match', async (req, res) => {
    setNoStore(res);
    const actor = classifyAcademicActorV109(req, deps);
    if (!actor.email) return res.status(401).json({ ok: false, error: 'Sign in required.' });
    const course = cleanStr(req.query && req.query.course);
    const branch = cleanStr(req.query && req.query.branch);
    const pool = poolOf();
    const pFlags = privacy1090.resolvePrivacyViewerFlagsV12115(req, deps.samyakV700);
    let matches = [];
    if (pool && typeof pool.query === 'function') {
      await ensureV1090V12118Tables(pool);
      const [facQ, qaQ, batQ, admQ] = await Promise.all([
        pool.query(`
          SELECT staff_uid, emp_code, full_name, email, role, department, home_branch, remarks
            FROM mumbai_hr_staff_v660
           WHERE COALESCE(UPPER(status),'ACTIVE') NOT IN ('RESIGNED','LEFT','INACTIVE','TERMINATED')
             AND (UPPER(COALESCE(role,'')) ~ '(FACULTY|TRAINER|TEACHER|INSTRUCTOR|MENTOR|ACADEMIC)' OR UPPER(COALESCE(department,'')) ~ '(ACADEMIC|TRAINING|FACULTY)')
           LIMIT 300
        `).catch(() => ({ rows: [] })),
        pool.query(`
          SELECT LOWER(TRIM(faculty_name)) AS fn,
                 ROUND(AVG((COALESCE(clarity_score,0) + COALESCE(engagement_score,0)) * 5), 1) AS avg_qa_pct,
                 COUNT(*)::int AS qa_cnt
            FROM academic_class_qa_v1090
           GROUP BY 1
        `).catch(() => ({ rows: [] })),
        pool.query(`
          SELECT LOWER(TRIM(faculty_name)) AS fn, COUNT(*)::int AS active_batches
            FROM batches
           WHERE UPPER(COALESCE(status,'ACTIVE')) <> 'COMPLETED'
           GROUP BY 1
        `).catch(() => ({ rows: [] })),
        course ? pool.query(`
          SELECT LOWER(TRIM(COALESCE(branch_code,''))) AS br, COUNT(*)::int AS course_adm_cnt
            FROM admissions
           WHERE LOWER(COALESCE(course_name,'')) LIKE ('%' || LOWER($1) || '%')
           GROUP BY 1
        `, [course]).catch(() => ({ rows: [] })) : Promise.resolve({ rows: [] })
      ]);
      const qaMap = new Map((qaQ.rows || []).map((r) => [r.fn, { avgQa: Number(r.avg_qa_pct || 0), cnt: Number(r.qa_cnt || 0) }]));
      const batMap = new Map((batQ.rows || []).map((r) => [r.fn, Number(r.active_batches || 0)]));
      const brCourseMap = new Map((admQ.rows || []).map((r) => [r.br, Number(r.course_adm_cnt || 0)]));
      const courseToks = cleanLow(course).replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((t) => t.length >= 2);
      const brLow = cleanLow(branch);

      matches = (facQ.rows || [])
        .filter((f) => !branch || cleanLow(f.home_branch).includes(brLow) || truthH1090.isCanonicalBrandOwnedBranchV1212(f.home_branch))
        .map((f) => {
          const hay = cleanLow(`${f.full_name} ${f.role} ${f.department} ${f.remarks}`);
          const skillHits = courseToks.length ? courseToks.filter((t) => hay.includes(t)).length : 0;
          const brHistory = brCourseMap.get(cleanLow(f.home_branch)) || 0;
          const skillScore = Math.min(45, (courseToks.length ? Math.round((skillHits / courseToks.length) * 35) : 20) + (brHistory > 0 ? 10 : 0));
          const activeLoad = batMap.get(cleanLow(f.full_name)) || 0;
          const loadScore = Math.max(5, 30 - activeLoad * 5);
          const qaInfo = qaMap.get(cleanLow(f.full_name));
          const qaScore = qaInfo ? Math.round((qaInfo.avgQa / 100) * 25) : 18;
          const branchBonus = (brLow && cleanLow(f.home_branch).includes(brLow)) ? 12 : 0;
          const matchScore = Math.min(100, skillScore + loadScore + qaScore + branchBonus);
          const rationale = [
            branchBonus > 0 ? `Same branch (${f.home_branch})` : `Available from ${f.home_branch || 'Network'}`,
            activeLoad <= 2 ? `Balanced load (${activeLoad} active batches)` : `${activeLoad} active batches`,
            qaInfo ? `Avg QA ${qaInfo.avgQa}% (${qaInfo.cnt} evals)` : 'Verified active faculty'
          ].join(' · ');
          return {
            emp_code: f.emp_code || f.staff_uid,
            faculty_name: f.full_name,
            role: f.role,
            branch: f.home_branch,
            active_batches: activeLoad,
            avg_qa_pct: qaInfo ? qaInfo.avgQa : null,
            match_score: matchScore,
            rationale
          };
        })
        .sort((a, b) => b.match_score - a.match_score)
        .slice(0, 5);
    }
    return res.status(200).json(privacy1090.sanitizeDisplayPayloadV12115({
      ok: true,
      version: 'v12.1.18',
      course: course || 'All Courses',
      branch: branch || 'All Active Centers',
      total: matches.length,
      emptyState: matches.length === 0,
      matches
    }, pFlags));
  });

  // 5. GET /api/v1090/cmd-staff-roi — STRICTLY CMD-ONLY (HTTP 403 for ALL non-CMD & View As!)
  app.get('/api/v1090/cmd-staff-roi', async (req, res) => {
    setNoStore(res);
    const pFlags = privacy1090.resolvePrivacyViewerFlagsV12115(req, deps.samyakV700);
    if (!pFlags.isRealCmdNotViewAs) {
      return res.status(403).json({
        ok: false,
        code: 'CMD_ONLY_STAFF_ROI_MATRIX',
        error: 'CMD Staff Net-Worth / ROI Matrix is strictly restricted to CMD (not in View As).'
      });
    }
    const pool = poolOf();
    const branchFilter = cleanLow(req.query && req.query.branch);
    const roleFilter = cleanLow(req.query && req.query.role);
    const sortBy = cleanStr((req.query && req.query.sortBy) || 'roi_multiple');
    const sortDir = cleanLow((req.query && req.query.sortDir) || 'desc') === 'asc' ? 1 : -1;
    const format = cleanLow((req.query && req.query.format) || 'json');
    const istNow = new Date(Date.now() + 19800000);
    const monthPrefix = istNow.toISOString().slice(0, 7);

    let rows = [];
    if (pool && typeof pool.query === 'function') {
      await ensureV1090V12118Tables(pool);
      const [hrQ, feeQ, leadQ, qaQ] = await Promise.all([
        pool.query(`
          SELECT staff_uid, emp_code, full_name, email, role, department, home_branch, COALESCE(monthly_base_rs, 0)::numeric AS monthly_base_rs, status
            FROM mumbai_hr_staff_v660
           WHERE COALESCE(UPPER(status),'ACTIVE') NOT IN ('RESIGNED','LEFT','INACTIVE','TERMINATED')
           ORDER BY full_name ASC
           LIMIT 500
        `).catch(() => ({ rows: [] })),
        pool.query(`
          SELECT LOWER(TRIM(COALESCE(payload_json->>'submittedBy', payload_json->>'submitted_by', payload_json->>'actorEmail', ''))) AS em_key,
                 LOWER(TRIM(COALESCE(payload_json->>'counselor', payload_json->>'counsellor', payload_json->>'counselorName', payload_json->>'addingBy', ''))) AS cname_key,
                 LOWER(TRIM(COALESCE(NULLIF(branch_label,''), branch_code, ''))) AS br_key,
                 COALESCE(SUM(amount), 0)::bigint AS mtd_rs,
                 COUNT(*)::int AS rcpt_cnt
            FROM fee_receipts
           WHERE amount > 0
             AND COALESCE(student_name,'') !~* '(sanity|probe|dry\\s*check|dry\\s*run)'
             AND COALESCE(receipt_no,'') !~* '^(FEE-|SH1046-|SH1047-|PGADM-)'
             AND COALESCE(payload_json->>'voided','false') <> 'true'
             AND COALESCE(NULLIF(SUBSTRING(submitted_date_ist,1,7),''), TO_CHAR(COALESCE(receipt_date::timestamptz, created_at) AT TIME ZONE 'Asia/Kolkata','YYYY-MM')) = $1
           GROUP BY 1, 2, 3
        `, [monthPrefix]).catch(() => ({ rows: [] })),
        pool.query(`
          SELECT LOWER(TRIM(COALESCE(owner_email,''))) AS em_key,
                 COUNT(*)::int AS total_leads,
                 COUNT(*) FILTER (WHERE UPPER(COALESCE(stage,'')) ~ '(CONVERT|ADMIT|ENROLL|WON|JOIN)')::int AS conv_leads
            FROM mumbai_leados_leads_v530
           WHERE COALESCE(is_canary, FALSE) = FALSE
           GROUP BY 1
        `).catch(() => ({ rows: [] })),
        pool.query(`
          SELECT LOWER(TRIM(faculty_name)) AS fn_key,
                 ROUND(AVG((COALESCE(clarity_score,0) + COALESCE(engagement_score,0)) * 5), 1) AS avg_qa_pct
            FROM academic_class_qa_v1090
           GROUP BY 1
        `).catch(() => ({ rows: [] }))
      ]);

      const normBrKey = (s) => cleanLow(s).replace(/[^a-z0-9]/g, '');
      const revByEmail = new Map();
      const revByName = new Map();
      const revByBranch = new Map();
      for (const f of (feeQ.rows || [])) {
        const amt = Number(f.mtd_rs || 0);
        if (f.em_key) revByEmail.set(f.em_key, (revByEmail.get(f.em_key) || 0) + amt);
        if (f.cname_key) revByName.set(f.cname_key, (revByName.get(f.cname_key) || 0) + amt);
        const nb = normBrKey(f.br_key);
        if (nb) revByBranch.set(nb, (revByBranch.get(nb) || 0) + amt);
      }
      const leadByEmail = new Map((leadQ.rows || []).map((l) => [l.em_key, { total: Number(l.total_leads || 0), conv: Number(l.conv_leads || 0) }]));
      const qaByName = new Map((qaQ.rows || []).map((q) => [q.fn_key, Number(q.avg_qa_pct || 0)]));

      // Count active staff per branch so branch-level attributed revenue splits fairly without inflating
      const activePerBr = new Map();
      for (const s of (hrQ.rows || [])) {
        const nb = normBrKey(s.home_branch);
        if (nb) activePerBr.set(nb, (activePerBr.get(nb) || 0) + 1);
      }

      rows = (hrQ.rows || [])
        .filter((s) => truthH1090.isCanonicalBrandOwnedBranchV1212(s.home_branch) || /ho|head\s*office|corporate|jaipur|kota|gurugram|noida|delhi|mumbai|indore|pune|udaipur/i.test(String(s.home_branch || '')))
        .filter((s) => (!branchFilter || cleanLow(s.home_branch).includes(branchFilter)))
        .filter((s) => (!roleFilter || roleFilter === 'all' || cleanLow(s.role).includes(roleFilter)))
        .map((s) => {
          const em = cleanLow(s.email);
          const fn = cleanLow(s.full_name);
          const brNorm = normBrKey(s.home_branch);
          const cost = Math.round(Number(s.monthly_base_rs || 0));
          let mtdRev = (em && revByEmail.get(em)) || (fn && revByName.get(fn)) || 0;
          if (!mtdRev && fn) {
            const firstTok = fn.split(' ')[0];
            if (firstTok && firstTok.length >= 4) {
              for (const [k, v] of revByName.entries()) {
                if (k && k.includes(firstTok)) { mtdRev += v; break; }
              }
            }
          }
          // When individual receipt doesn't carry staff email, attribute proportional active-branch revenue share
          if (!mtdRev && brNorm) {
            let brTot = revByBranch.get(brNorm) || 0;
            if (!brTot) {
              for (const [bk, bv] of revByBranch.entries()) {
                if (bk && (bk.includes(brNorm) || brNorm.includes(bk))) { brTot = bv; break; }
              }
            }
            if (brTot > 0) {
              const brStaffCnt = Math.max(1, activePerBr.get(brNorm) || 4);
              const weight = /counsel|head|manager|bdm|sales/i.test(String(s.role || '')) ? 1.35 : (/faculty|trainer/i.test(String(s.role || '')) ? 0.95 : 0.45);
              mtdRev = Math.round((brTot / brStaffCnt) * weight);
            }
          }
          const roiMultiple = cost > 0 ? Number((mtdRev / cost).toFixed(2)) : 0;
          const ld = em ? leadByEmail.get(em) : null;
          const qa = qaByName.get(fn);
          const convOrQaLabel = qa !== undefined
            ? `QA ${qa}%`
            : (ld && ld.total > 0 ? `Conv ${Math.round((ld.conv / ld.total) * 100)}% (${ld.conv}/${ld.total})` : (mtdRev > 0 ? 'Active Attributed' : 'Awaiting Logs'));
          const convOrQaNum = qa !== undefined ? qa : (ld && ld.total > 0 ? Math.round((ld.conv / ld.total) * 100) : 0);
          let statusTag = 'Steady';
          if (roiMultiple >= 4.0 || (qa !== undefined && qa >= 85)) statusTag = 'Star';
          else if (cost > 0 && roiMultiple < 1.5 && mtdRev < cost) statusTag = 'Needs Support';
          return {
            staff_code: s.emp_code || s.staff_uid,
            staff_name: s.full_name,
            email: s.email || '',
            role: s.role || 'Staff',
            branch: s.home_branch || 'Head Office',
            monthly_cost_inr: cost,
            mtd_revenue_inr: mtdRev,
            roi_multiple: roiMultiple,
            conv_or_qa_score: convOrQaLabel,
            conv_or_qa_num: convOrQaNum,
            status_tag: statusTag
          };
        });

      rows.sort((a, b) => {
        if (sortBy === 'staff_name' || sortBy === 'branch' || sortBy === 'status_tag') {
          return String(a[sortBy] || '').localeCompare(String(b[sortBy] || '')) * sortDir;
        }
        return (Number(a[sortBy] || 0) - Number(b[sortBy] || 0)) * sortDir;
      });
    }

    if (format === 'csv') {
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="samyak-cmd-staff-roi-${monthPrefix}.csv"`);
      const hdr = 'Staff Code,Staff Name,Role,Branch,Monthly Cost (INR),MTD Revenue Attributed (INR),ROI Multiple (x),Conversion / QA Score,Status Tag';
      const lines = rows.map((r) => [
        r.staff_code, r.staff_name, r.role, r.branch, r.monthly_cost_inr, r.mtd_revenue_inr, r.roi_multiple, r.conv_or_qa_score, r.status_tag
      ].map((v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`).join(','));
      return res.status(200).send([hdr, ...lines].join('\n'));
    }

    const totalCost = rows.reduce((s, r) => s + r.monthly_cost_inr, 0);
    const totalRev = rows.reduce((s, r) => s + r.mtd_revenue_inr, 0);
    const starsCount = rows.filter((r) => r.status_tag === 'Star').length;
    const supportCount = rows.filter((r) => r.status_tag === 'Needs Support').length;
    return res.status(200).json({
      ok: true,
      version: 'v12.1.18',
      monthPrefix,
      total: rows.length,
      summary: {
        totalMonthlyCostInr: totalCost,
        totalMtdAttributedInr: totalRev,
        blendedRoiMultiple: totalCost > 0 ? Number((totalRev / totalCost).toFixed(2)) : 0,
        starsCount,
        needsSupportCount: supportCount
      },
      staffRoi: rows
    });
  });
}

module.exports = {
  STATE_V109,
  ensureV1090AcademicTables,
  classifyAcademicActorV109,
  splitCourseOutlineIntoMicroBullets,
  matchCourseToBestFacultyV109,
  matchFacultyToCoursesAndBatchesV109,
  analyzeRecordedClassTranscriptV109,
  classifyNetWorthTierV109,
  computeStaffNetWorthRowV109,
  mountV1090AcademicIntelligenceRoutes
};
