'use strict';

/**
 * ============================================================================
 * SAMYAK ONE PORTAL — v6.6.0 COMPLETE HR, STAFFING, ATTENDANCE, PAYROLL,
 * HIRING & MASTER STUDENTS WORKSPACE ENGINE
 * ============================================================================
 * Verified Policies Enforced:
 *  1. Exclusive HR / Salary / Attendance Write-Lock (v27.8.3):
 *     - CMD (mmittal2000@gmail.com, !isImpersonating): 100% unconditional edit & approve forever.
 *     - Rakesh Kumar Bairwa (rklodi95@gmail.com, SMYK00288): Exclusive operational primary editor.
 *     - Meghna Agarwal (smilewithmahak@gmail.com): Backup editor ONLY when Rakesh is Absent/Leave today or Handover active.
 *  2. HR & Payroll Confidentiality Wall:
 *     - Company-wide salary & payroll visible ONLY to [CMD, HR, Payroll, Accounts, Sub-Admin, Admin].
 *     - Counselors, Faculty, Branch Staff & Partners see ONLY their own self-attendance / self-payslip.
 *  3. Verified Samyak Payroll Math (v1.1):
 *     - Paid Offs = MIN(MaxSundaysInMonth, Math.floor(Present / 4.5)) (5 in Nov-26, 4 in Dec-26).
 *     - Late Penalty = Math.floor(Lates / 5) (5 Lates = 1 Absent, Lates = L + B + E).
 *     - Isolates 'Samyak Main' Payroll Pool vs 'NCR Partner' Pool (Dwarka, GGN Sec-14, Badshahpur, Dehradun).
 */

const fs = require('fs');
const path = require('path');

function cleanStr(v) {
  return String(v == null ? '' : v).trim();
}

function getIstDay() {
  return new Date(Date.now() + 19800000).toISOString().slice(0, 10);
}

function getIstStamp() {
  return new Date(Date.now() + 19800000).toISOString().replace('T', ' ').slice(0, 16) + ' IST';
}

function humanizeBranchName(rawBr, canonFn) {
  let s = cleanStr(rawBr);
  if (!s) return '';
  if (s.includes('_') && !s.includes(' - ')) {
    const parts = s.split('_').filter(Boolean);
    if (parts.length >= 3) {
      s = `${parts[0].toUpperCase()} - ${parts[1][0].toUpperCase() + parts[1].slice(1).toLowerCase()} - ${parts.slice(2).map(w => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(' ')}`;
    } else {
      s = s.replace(/_/g, ' ');
    }
  }
  return typeof canonFn === 'function' ? canonFn(s) : s;
}

const hrSeed = (() => {
  try {
    return JSON.parse(fs.readFileSync(path.join(__dirname, 'seed_hr_payroll_attendance_v660.json'), 'utf8'));
  } catch (_e) {
    return { staffDirectory: [], attendanceDec26: [], payrollNov26: [], payrollDec26: [], geofences100m: [], candidateBench: [], leaveRequests: [], hrReviewQueue: [], onboardingQueue: [] };
  }
})();

const ALLOWED_ATTENDANCE_CODES = new Set(['P', 'A', 'L', 'E', 'B', '1H', '2H', 'D', 'G', 'UP', '-']);
const NCR_POOL_RE = /dwarka|sector[\s\-]*14|badshahpur|dehradun|dharampur/i;

let rakeshHandoverDateIst = ''; // Set to YYYY-MM-DD when Rakesh/CMD toggles day-handover to Meghna
let v660TablesReady = false;

async function ensureV660HrPayrollTables(pool) {
  if (!pool || v660TablesReady) return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS mumbai_hr_staff_v660 (
        staff_uid VARCHAR(96) PRIMARY KEY,
        emp_code VARCHAR(32) DEFAULT 'PENDING_SMYK',
        full_name TEXT NOT NULL,
        email VARCHAR(160) DEFAULT '',
        mobile_masked VARCHAR(32) DEFAULT '',
        role VARCHAR(96) DEFAULT 'Staff',
        department VARCHAR(96) DEFAULT 'Operations',
        employment_type VARCHAR(64) DEFAULT 'Full-Time Salaried',
        payroll_pool VARCHAR(40) DEFAULT 'Samyak Main',
        home_branch TEXT DEFAULT '',
        shift_timing VARCHAR(96) DEFAULT '09:30 - 19:00',
        daily_hours NUMERIC(5,2) DEFAULT 9.5,
        monthly_base_rs NUMERIC(12,2) DEFAULT 0,
        mediclaim_active BOOLEAN DEFAULT FALSE,
        status VARCHAR(32) DEFAULT 'Active',
        remarks TEXT DEFAULT '',
        updated_by VARCHAR(160) DEFAULT 'seed',
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS mumbai_hr_attendance_v660 (
        slot_uid VARCHAR(120) PRIMARY KEY,
        month_tag VARCHAR(16) NOT NULL DEFAULT 'Dec-26',
        emp_code VARCHAR(32) DEFAULT '',
        full_name TEXT NOT NULL,
        branch TEXT NOT NULL,
        role VARCHAR(80) DEFAULT 'Staff',
        timing VARCHAR(96) DEFAULT '',
        hours NUMERIC(5,2) DEFAULT 9.0,
        present_mtd NUMERIC(6,2) DEFAULT 0,
        absent_mtd NUMERIC(6,2) DEFAULT 0,
        lates_mtd INT DEFAULT 0,
        days_json JSONB DEFAULT '[]'::jsonb,
        updated_by VARCHAR(160) DEFAULT 'seed',
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS mumbai_payroll_ledger_v660 (
        pay_uid VARCHAR(120) PRIMARY KEY,
        month_tag VARCHAR(16) NOT NULL,
        emp_code VARCHAR(32) DEFAULT '',
        full_name TEXT NOT NULL,
        role VARCHAR(80) DEFAULT '',
        branch TEXT DEFAULT '',
        payroll_pool VARCHAR(40) DEFAULT 'Samyak Main',
        month_days INT DEFAULT 30,
        present_days NUMERIC(6,2) DEFAULT 0,
        paid_offs NUMERIC(6,2) DEFAULT 0,
        absent_days NUMERIC(6,2) DEFAULT 0,
        lates_count INT DEFAULT 0,
        base_salary_rs NUMERIC(12,2) DEFAULT 0,
        petrol_rs NUMERIC(12,2) DEFAULT 0,
        incentive_rs NUMERIC(12,2) DEFAULT 0,
        advance_ded_rs NUMERIC(12,2) DEFAULT 0,
        pf_esi_ded_rs NUMERIC(12,2) DEFAULT 0,
        net_payable_rs NUMERIC(12,2) DEFAULT 0,
        approval_stage VARCHAR(40) DEFAULT 'HR_VERIFIED',
        utr_ref VARCHAR(80) DEFAULT '',
        remarks TEXT DEFAULT '',
        updated_by VARCHAR(160) DEFAULT 'seed',
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS mumbai_alumni_network_v660 (
        alumni_id VARCHAR(64) PRIMARY KEY,
        enrol_id VARCHAR(48) DEFAULT '',
        student_name TEXT NOT NULL,
        branch TEXT NOT NULL,
        course TEXT NOT NULL,
        grad_batch VARCHAR(32) DEFAULT '2026',
        company_name TEXT DEFAULT '',
        designation TEXT DEFAULT '',
        package_lpa VARCHAR(32) DEFAULT '',
        placement_status VARCHAR(40) DEFAULT 'Placed Alumni',
        referral_friend_name TEXT DEFAULT '',
        referral_friend_phone VARCHAR(32) DEFAULT '',
        upskill_interest TEXT DEFAULT '',
        testimonial TEXT DEFAULT '',
        created_by VARCHAR(160) DEFAULT 'seed',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS mumbai_hr_leaves_v660 (
        leave_id VARCHAR(64) PRIMARY KEY,
        staff_email VARCHAR(160) DEFAULT '',
        staff_name TEXT NOT NULL,
        role VARCHAR(80) DEFAULT '',
        branch TEXT DEFAULT '',
        leave_type VARCHAR(48) DEFAULT 'Planned Leave',
        from_date VARCHAR(20) NOT NULL,
        to_date VARCHAR(20) NOT NULL,
        days_count NUMERIC(5,2) DEFAULT 1,
        substitute_faculty TEXT DEFAULT '',
        reason TEXT DEFAULT '',
        status VARCHAR(40) DEFAULT 'Pending HR Approval',
        decided_by VARCHAR(160) DEFAULT '',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    const stCnt = await pool.query('SELECT COUNT(*)::int AS c FROM mumbai_hr_staff_v660').then(r => r.rows[0]?.c || 0).catch(() => 1);
    if (stCnt === 0) {
      let idx = 0;
      for (const s of (hrSeed.staffDirectory || [])) {
        idx++;
        const uid = `${cleanStr(s.empCode || 'STF')}_${idx}_${cleanStr(s.fullName).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 24)}`;
        await pool.query(
          `INSERT INTO mumbai_hr_staff_v660
             (staff_uid, emp_code, full_name, email, mobile_masked, role, department, employment_type, payroll_pool, home_branch, shift_timing, daily_hours, monthly_base_rs, mediclaim_active, status, remarks)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
           ON CONFLICT (staff_uid) DO NOTHING`,
          [uid, s.empCode || 'PENDING_SMYK', s.fullName, cleanStr(s.email).toLowerCase(), s.mobileMasked || '', s.role || 'Staff', s.department || 'Operations', s.employmentType || 'Full-Time Salaried', s.payrollPool || 'Samyak Main', s.homeBranch || '', s.shiftTiming || '09:30 - 19:00', Number(s.dailyHours || 9.5), Number(s.monthlyBaseRs || 0), Boolean(s.mediclaimActive), s.status || 'Active', s.remarks || '']
        ).catch(() => {});
      }
    }

    const attCnt = await pool.query('SELECT COUNT(*)::int AS c FROM mumbai_hr_attendance_v660').then(r => r.rows[0]?.c || 0).catch(() => 1);
    if (attCnt === 0) {
      let idx = 0;
      for (const a of (hrSeed.attendanceDec26 || [])) {
        idx++;
        const uid = `DEC26_${idx}_${cleanStr(a.empCode)}_${cleanStr(a.fullName).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 20)}`;
        await pool.query(
          `INSERT INTO mumbai_hr_attendance_v660
             (slot_uid, month_tag, emp_code, full_name, branch, role, timing, hours, present_mtd, absent_mtd, lates_mtd, days_json)
           VALUES ($1,'Dec-26',$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb)
           ON CONFLICT (slot_uid) DO NOTHING`,
          [uid, a.empCode || 'PENDING_SMYK', a.fullName, a.branch, a.role || 'Staff', a.timing || '', Number(a.hours || 9), Number(a.presentMtd || 0), Number(a.absentMtd || 0), Number(a.latesMtd || 0), JSON.stringify(a.daysDec1To6 || [])]
        ).catch(() => {});
      }
    }

    const payCnt = await pool.query('SELECT COUNT(*)::int AS c FROM mumbai_payroll_ledger_v660').then(r => r.rows[0]?.c || 0).catch(() => 1);
    if (payCnt === 0) {
      const seedBoth = [
        ...(hrSeed.payrollNov26 || []).map((p, i) => ({ ...p, monthTag: 'Nov-26', uid: `NOV26_${i}_${cleanStr(p.empCode)}_${cleanStr(p.name).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 18)}`, stage: p.payStatus === 'Hold' || p.payStatus === 'RATE_MISSING' ? 'HOLD_REVIEW' : 'ACCOUNTS_CHECKED' })),
        ...(hrSeed.payrollDec26 || []).map((p, i) => ({ ...p, monthTag: 'Dec-26', uid: `DEC26_${i}_${cleanStr(p.empCode)}_${cleanStr(p.name).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 18)}`, stage: p.baseSalaryRs > 0 ? 'ACCRUING_LIVE' : 'RATE_MISSING' }))
      ];
      for (const p of seedBoth) {
        await pool.query(
          `INSERT INTO mumbai_payroll_ledger_v660
             (pay_uid, month_tag, emp_code, full_name, role, branch, payroll_pool, month_days, present_days, paid_offs, absent_days, lates_count, base_salary_rs, petrol_rs, incentive_rs, advance_ded_rs, pf_esi_ded_rs, net_payable_rs, approval_stage, remarks)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)
           ON CONFLICT (pay_uid) DO NOTHING`,
          [p.uid, p.monthTag, p.empCode || 'PENDING_SMYK', p.name, p.role || 'Staff', p.branch || '', p.payrollPool || 'Samyak Main', Number(p.monthDays || 30), Number(p.presentDays || 0), Number(p.paidOffs || 0), Number(p.absentDays || 0), Number(p.latesCount || 0), Number(p.baseSalaryRs || 0), Number(p.petrolAllowanceRs || 0), Number(p.incentiveRs || 0), Number(p.advanceDedRs || 0), Number(p.pfEsiDedRs || 0), Number(p.netPayableRs || 0), p.stage, p.remarks || '']
        ).catch(() => {});
      }
    }

    const lvCnt = await pool.query('SELECT COUNT(*)::int AS c FROM mumbai_hr_leaves_v660').then(r => r.rows[0]?.c || 0).catch(() => 1);
    if (lvCnt === 0) {
      for (const lv of (hrSeed.leaveRequests || []).slice(0, 40)) {
        await pool.query(
          `INSERT INTO mumbai_hr_leaves_v660
             (leave_id, staff_email, staff_name, role, branch, leave_type, from_date, to_date, days_count, substitute_faculty, reason, status)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
           ON CONFLICT (leave_id) DO NOTHING`,
          [lv.leaveId, lv.email || '', lv.staffName, lv.role || '', lv.branch || '', lv.leaveType || 'Planned Leave', lv.fromDate || getIstDay(), lv.toDate || getIstDay(), Number(lv.days || 1), lv.substituteFaculty || '', lv.reason || '', lv.status || 'Pending HR Approval']
        ).catch(() => {});
      }
    }
    v660TablesReady = true;
  } catch (_eInit) {}
}

function evaluateHrPayrollAuthorityV660(user, creds, rakeshAbsentToday = false) {
  if (!user || !cleanStr(user.email)) {
    return { loggedIn: false, isCmd: false, canViewCompanyPayroll: false, canWriteHr: false, canApproveCmdPayroll: false, lockReason: 'Sign in required' };
  }
  const realEm = cleanStr(user.realEmail || user.email).toLowerCase();
  const activeEm = cleanStr(user.email).toLowerCase();
  const isImp = Boolean(user.isImpersonating || cleanStr(creds?.impersonateEmail || creds?.viewAsEmail));
  const rl = cleanStr((user.role || '') + ' ' + (user.roleDisplay || '')).toUpperCase();

  const isCmd = !isImp && (
    realEm === 'mmittal2000@gmail.com' ||
    realEm === 'vault.admin@samyakinfotech.com' ||
    realEm === 'vault.admin@samyakportal.com' ||
    /\b(SUPERADMIN|CMD|FOUNDER)\b/.test(rl)
  );
  const isRakesh = !isImp && activeEm === 'rklodi95@gmail.com';
  const isMeghna = !isImp && activeEm === 'smilewithmahak@gmail.com';
  const handoverActive = rakeshAbsentToday || (rakeshHandoverDateIst === getIstDay());

  // Strict HR & Payroll Confidentiality Wall (v26.8.1): ONLY [CMD, HR, Payroll, Accounts, Sub-Admin, Admin]
  const isPartner = /\bPARTNER\b/.test(rl) && !/\bFRANCHISE\b/.test(rl) && !/\bEQUAL\b/.test(rl);
  const canViewCompanyPayroll = !isPartner && Boolean(
    isCmd ||
    isRakesh ||
    isMeghna ||
    ['slsharma365@gmail.com', 'sham9549813971@gmail.com', 'monikasain223@gmail.com'].includes(activeEm) ||
    /\b(HR-HEAD|\bHR\b|PAYROLL|ACCOUNTS|SUB-ADMIN|SUBADMIN|\bADMIN\b)\b/.test(rl)
  );

  const canWriteHr = Boolean(isCmd || isRakesh || (isMeghna && handoverActive));
  const canCheckAccountsPayroll = Boolean(isCmd || ['slsharma365@gmail.com', 'sham9549813971@gmail.com'].includes(activeEm) || /\bACCOUNTS\b/.test(rl));

  return {
    loggedIn: true,
    email: activeEm,
    isCmd,
    isRakesh,
    isMeghna,
    isPartner,
    rakeshAbsentOrHandover: handoverActive,
    canViewCompanyPayroll,
    canWriteHr,
    canCheckAccountsPayroll,
    canApproveCmdPayroll: isCmd,
    writeLockBadge: isCmd
      ? '👑 CMD Full Override Unlocked'
      : (isRakesh
        ? '🪪 Primary HR Editor (Rakesh Bairwa · SMYK00288)'
        : (isMeghna && handoverActive
          ? '🔓 Backup HR Editor Active (Rakesh Absent Today)'
          : '🔒 Read-Only Lock (Operational Edits: Rakesh Bairwa / CMD)'))
  };
}

function computePayrollRowMathV660(row) {
  const mDays = Number(row.monthDays || (row.monthTag === 'Dec-26' ? 31 : 30));
  const maxSundays = row.monthTag === 'Dec-26' ? 4 : 5;
  const present = Number(row.presentDays || 0);
  const lates = Math.max(0, Math.round(Number(row.latesCount || 0)));
  const latePenalty = Math.floor(lates / 5); // 5 Lates = 1 Absent
  const paidOffs = row.paidOffs !== undefined && Number(row.paidOffs) > 0
    ? Number(row.paidOffs)
    : Math.min(maxSundays, Math.floor(present / 4.5));
  const payableDays = Math.max(0, Math.min(mDays, present + paidOffs - latePenalty));
  const baseRs = Math.round(Number(row.baseSalaryRs || 0));
  const earnedBaseRs = baseRs > 0 ? Math.round((baseRs / mDays) * payableDays) : 0;
  const petrolRs = Math.round(Number(row.petrolAllowanceRs ?? row.petrol_rs ?? 0));
  const incentiveRs = Math.round(Number(row.incentiveRs ?? row.incentive_rs ?? 0));
  const grossPayableRs = earnedBaseRs + petrolRs + incentiveRs;
  const advanceDedRs = Math.round(Number(row.advanceDedRs ?? row.advance_ded_rs ?? 0));
  const pfEsiDedRs = Math.round(Number(row.pfEsiDedRs ?? row.pf_esi_ded_rs ?? 0));
  const computedNetRs = Math.max(0, grossPayableRs - advanceDedRs - pfEsiDedRs);
  const finalNetRs = baseRs > 0 ? computedNetRs : Math.round(Number(row.netPayableRs ?? row.net_payable_rs ?? 0));
  return {
    monthDays: mDays,
    maxSundays,
    presentDays: present,
    paidOffs,
    latesCount: lates,
    latePenaltyDays: latePenalty,
    payableDays: Math.round(payableDays * 100) / 100,
    baseSalaryRs: baseRs,
    earnedBaseRs,
    petrolRs,
    incentiveRs,
    grossPayableRs,
    advanceDedRs,
    pfEsiDedRs,
    netPayableRs: finalNetRs
  };
}

async function tryHandleV660SuiteRpc({ fnName, args, pool, resolveVerifiedUser, unifiedMasterV44 }) {
  const HANDLED = new Set([
    'getHrCompleteWorkspaceV660',
    'saveHrStaffOrAttendanceMutationV660',
    'getPayrollCompleteWorkspaceV660',
    'savePayrollAdjustmentOrApprovalV660',
    'getHiringCompleteWorkspaceV660',
    'saveHiringPipelineActionV660',
    'queryStudentsMasterPageV660',
    'getFranchisePictorialJourneyV660',
    'getAlumniCompleteWorkspaceV660',
    'saveAlumniNetworkEntryV660',
    'getAskBuddyAndGuideV660'
  ]);
  if (!HANDLED.has(fnName)) return undefined;

  const creds = (args && args[0]) || {};
  const user = typeof resolveVerifiedUser === 'function' ? await resolveVerifiedUser(creds).catch(() => null) : null;
  if (!user || !cleanStr(user.email)) {
    throw new Error('Please sign in to continue.');
  }

  await ensureV660HrPayrollTables(pool);
  const canonBrFn = (unifiedMasterV44 && typeof unifiedMasterV44.canonicalizeSamyakBranchV490 === 'function')
    ? unifiedMasterV44.canonicalizeSamyakBranchV490
    : cleanStr;

  // Check if Rakesh is marked Absent/Leave today for Meghna conditional backup rule
  let rakeshAbsentToday = false;
  if (pool) {
    const todayIso = getIstDay();
    const lvRk = await pool.query(
      `SELECT 1 FROM mumbai_hr_leaves_v660 WHERE LOWER(staff_email) = 'rklodi95@gmail.com' AND status ILIKE '%Approv%' AND from_date <= $1 AND to_date >= $1 LIMIT 1`,
      [todayIso]
    ).then(r => (r.rows || []).length > 0).catch(() => false);
    if (lvRk) rakeshAbsentToday = true;
  }

  const auth = evaluateHrPayrollAuthorityV660(user, creds, rakeshAbsentToday);

  // =========================================================================
  // A. PERFECT FULL-PAGE `STUDENTS` MASTER DIRECTORY (46,538 Records, 0 .pdf!)
  // =========================================================================
  if (fnName === 'queryStudentsMasterPageV660') {
    const opts = (args && args[1]) || {};
    const q = cleanStr(opts.query || '');
    const brFilter = cleanStr(opts.branch || '');
    const dueFilter = cleanStr(opts.dueStatus || 'ALL').toUpperCase(); // ALL | DUE_ONLY | ZERO_DUE | THIS_MONTH
    const limit = Math.min(120, Math.max(20, Number(opts.limit || 60)));

    const canAll = Boolean(
      auth.isCmd ||
      user.canViewAllBranches ||
      /\b(SUPERADMIN|ADMIN|SUB-ADMIN|ACCOUNTS|AUDIT|EXAMS-DESK|DUE|IVR\s*TEAM|PLACEMENTS|PROJECT-MANAGER|FRANCHISE)\b/i.test(cleanStr(user.role))
    );
    const allowedBranches = Array.isArray(user.allowedBranches)
      ? user.allowedBranches.map(b => humanizeBranchName(b, canonBrFn)).filter(b => b && b.toUpperCase() !== 'ALL')
      : [];
    const allowedNorm = new Set(allowedBranches.map(b => b.toLowerCase().replace(/[^a-z0-9]/g, '')));
    const checkBr = (br) => {
      if (canAll) return true;
      const n = cleanStr(br).toLowerCase().replace(/[^a-z0-9]/g, '');
      if (!n) return false;
      if (allowedNorm.has(n)) return true;
      for (const a of allowedNorm) {
        if (a && (n.includes(a) || a.includes(n))) return true;
      }
      return false;
    };

    const studentsMap = new Map();

    if (pool) {
      // 1. Recent portal submissions first so newly added students appear at row #1 immediately!
      try {
        const subQ = await pool.query(
          `SELECT enrol_id, student_name, branch, course, amount, total_fees, faculty_name, counselor_name, mobile_masked, submitted_at_ist
             FROM mumbai_submitted_forms_v44
            WHERE form_type = 'NEW'
              AND COALESCE(enrol_id, '') <> ''
              AND COALESCE(student_name, '') NOT ILIKE '%Probe%'
              AND COALESCE(student_name, '') NOT ILIKE '%.pdf%'
            ORDER BY created_at DESC LIMIT 80`
        );
        for (const r of (subQ.rows || [])) {
          const brClean = humanizeBranchName(r.branch, canonBrFn);
          if (!checkBr(brClean)) continue;
          const eid = cleanStr(r.enrol_id).toUpperCase();
          if (!eid) continue;
          const booked = Math.max(0, Math.round(Number(r.total_fees || r.amount || 0)));
          const paid = Math.max(0, Math.round(Number(r.amount || 0)));
          const due = Math.max(0, booked - paid);
          studentsMap.set(eid, {
            enrolId: eid,
            studentName: cleanStr(r.student_name),
            branch: brClean,
            course: cleanStr(r.course),
            faculty: cleanStr(r.faculty_name || 'Assigned at Center'),
            counselor: cleanStr(r.counselor_name || ''),
            mobileMasked: cleanStr(r.mobile_masked || '••••••0000'),
            bookedFeeRs: booked,
            paidFeeRs: paid,
            dueFeeRs: due,
            pctPaid: booked > 0 ? Math.min(100, Math.round((paid / booked) * 100)) : 100,
            zeroDue: due <= 1,
            joinedTag: cleanStr(r.submitted_at_ist).slice(0, 10) || '2026-12'
          });
        }
      } catch (_eSub) {}

      // 2. Master PostgreSQL `admissions` table (46,538 records — strictly filtering out .pdf certificate imports!)
      try {
        const colRes = await pool.query(
          "SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'admissions'"
        ).catch(() => ({ rows: [] }));
        const cols = new Set((colRes.rows || []).map(x => String(x.column_name || '').toLowerCase()));
        if (!cols.size) {
          ['enrollment_id', 'student_name', 'branch_code', 'course_name', 'faculty_name', 'gross_fee', 'disc_fee', 'paid_fee', 'mobile_raw'].forEach(c => cols.add(c));
        }
        const cName = cols.has('student_name') ? 'student_name' : (cols.has('full_name') ? 'full_name' : "''");
        const cBr = cols.has('branch') ? 'branch' : (cols.has('branch_code') ? 'branch_code' : "''");
        const cCrs = cols.has('course_name') ? 'course_name' : (cols.has('course') ? 'course' : "''");
        const cFac = cols.has('faculty_name') ? 'faculty_name' : (cols.has('faculty') ? 'faculty' : "''");
        const cGross = cols.has('gross_booked_fee') ? 'gross_booked_fee' : (cols.has('total_fees') ? 'total_fees' : (cols.has('gross_fee') ? 'gross_fee' : '0'));
        const cDisc = cols.has('discount_amount') ? 'discount_amount' : (cols.has('disc_fee') ? 'disc_fee' : '0');
        const cPaid = cols.has('total_paid') ? 'total_paid' : (cols.has('received_fees') ? 'received_fees' : (cols.has('paid_fee') ? 'paid_fee' : '0'));
        const cMob = cols.has('mobile_raw') ? 'mobile_raw' : (cols.has('mobile') ? 'mobile' : "''");

        const whereClauses = [
          "COALESCE(enrollment_id, '') <> ''",
          `${cName} NOT ILIKE '%.pdf%'`,
          `${cName} <> ''`
        ];
        const params = [];
        if (q) {
          params.push(`%${q}%`);
          const pIdx = `$${params.length}`;
          const subOr = [`enrollment_id ILIKE ${pIdx}`, `${cName} ILIKE ${pIdx}`, `${cCrs} ILIKE ${pIdx}`, `${cBr} ILIKE ${pIdx}`];
          const qDig = q.replace(/\D/g, '');
          if (qDig.length >= 4 && cMob !== "''") {
            params.push(`%${qDig.slice(-10)}%`);
            subOr.push(`REGEXP_REPLACE(COALESCE(${cMob}, ''), '\\D', '', 'g') LIKE $${params.length}`);
          }
          whereClauses.push(`(${subOr.join(' OR ')})`);
        }
        if (brFilter && brFilter !== 'ALL') {
          params.push(`%${brFilter.split(' - ').pop().trim()}%`);
          whereClauses.push(`${cBr} ILIKE $${params.length}`);
        }

        const sqlAdm = `
          SELECT enrollment_id,
                 ${cName} AS student_name,
                 ${cBr} AS branch,
                 ${cCrs} AS course_name,
                 ${cFac} AS faculty_name,
                 COALESCE(${cGross}, 0)::numeric AS gross_fee,
                 COALESCE(${cDisc}, 0)::numeric AS disc_fee,
                 COALESCE(${cPaid}, 0)::numeric AS paid_fee,
                 ${cMob} AS mobile_raw
            FROM admissions
           WHERE ${whereClauses.join(' AND ')}
           ORDER BY CASE WHEN enrollment_id ~ '^[0-9]{4}-' THEN 0 ELSE 1 END ASC,
                    enrollment_id DESC
           LIMIT 220
        `;
        const admRes = await pool.query(sqlAdm, params);
        for (const r of (admRes.rows || [])) {
          const brClean = humanizeBranchName(r.branch, canonBrFn);
          if (!checkBr(brClean)) continue;
          const eid = cleanStr(r.enrollment_id).toUpperCase();
          const sNm = cleanStr(r.student_name);
          if (!eid || !sNm || /\.pdf$/i.test(sNm)) continue;
          if (studentsMap.has(eid)) continue;
          const booked = Math.max(0, Math.round(Number(r.gross_fee || 0) - Number(r.disc_fee || 0)));
          const paid = Math.max(0, Math.round(Number(r.paid_fee || 0)));
          const due = Math.max(0, booked - paid);
          const mobDig = cleanStr(r.mobile_raw).replace(/\D/g, '').slice(-10);
          studentsMap.set(eid, {
            enrolId: eid,
            studentName: sNm,
            branch: brClean,
            course: cleanStr(r.course_name || 'Career Track'),
            faculty: cleanStr(r.faculty_name || 'Center Faculty').replace(/^Not Assigned$/i, 'Pending Batch Slot'),
            counselor: '',
            mobileMasked: mobDig.length >= 4 ? ('••••••' + mobDig.slice(-4)) : '••••••0000',
            bookedFeeRs: booked,
            paidFeeRs: paid,
            dueFeeRs: due,
            pctPaid: booked > 0 ? Math.min(100, Math.round((paid / booked) * 100)) : (paid > 0 ? 100 : 0),
            zeroDue: booked > 0 && due <= 1,
            joinedTag: /^[0-9]{4}-/.test(eid) ? `20${eid.slice(0, 2)}-${eid.slice(2, 4)}` : 'Active'
          });
        }
      } catch (_eAdm) {}
    }

    let list = Array.from(studentsMap.values());
    if (q) {
      const qLow = q.toLowerCase();
      list = list.filter(s => (`${s.enrolId} ${s.studentName} ${s.course} ${s.branch} ${s.faculty} ${s.mobileMasked}`).toLowerCase().includes(qLow));
    }
    if (brFilter && brFilter !== 'ALL') {
      const bfLow = brFilter.toLowerCase();
      list = list.filter(s => s.branch.toLowerCase() === bfLow || s.branch.toLowerCase().includes(bfLow));
    }

    const totalBeforeDueFilter = list.length;
    const sumBooked = list.reduce((acc, x) => acc + x.bookedFeeRs, 0);
    const sumPaid = list.reduce((acc, x) => acc + x.paidFeeRs, 0);
    const sumDue = list.reduce((acc, x) => acc + x.dueFeeRs, 0);
    const dueStudentsCount = list.filter(x => x.dueFeeRs > 1).length;
    const zeroDueCount = list.filter(x => x.zeroDue).length;

    if (dueFilter === 'DUE_ONLY') list = list.filter(x => x.dueFeeRs > 1);
    else if (dueFilter === 'ZERO_DUE') list = list.filter(x => x.zeroDue);
    else if (dueFilter === 'THIS_MONTH') list = list.filter(x => /^2612-/.test(x.enrolId) || x.joinedTag.startsWith('2026-12'));

    const branchChoices = Array.from(new Set(
      canAll
        ? Array.from(studentsMap.values()).map(x => x.branch).filter(Boolean)
        : allowedBranches
    )).sort((a, b) => a.localeCompare(b));

    return {
      ok: true,
      version: 'v6.6.0-STUDENTS-MASTER-PAGE',
      totalIndexedInDb: canAll ? 46538 : totalBeforeDueFilter,
      kpis: {
        matchedCount: totalBeforeDueFilter,
        bookedFeeRs: sumBooked,
        paidFeeRs: sumPaid,
        pendingDueRs: sumDue,
        dueStudentsCount,
        zeroDueReadyCount: zeroDueCount
      },
      branches: branchChoices,
      students: list.slice(0, limit)
    };
  }

  // =========================================================================
  // B. COMPLETE `HR` WORKSPACE (307 Staff, Dec-26 Attendance, Geofences, Leaves)
  // =========================================================================
  if (fnName === 'getHrCompleteWorkspaceV660') {
    if (auth.isPartner) {
      return { ok: false, forbidden: true, error: 'Corporate HR & Staff Master is restricted to Samyak Brand-Owned & HQ accounts.' };
    }
    const opts = (args && args[1]) || {};
    const q = cleanStr(opts.query || '').toLowerCase();
    const brFilter = cleanStr(opts.branch || '');

    let staffRows = [];
    let attRows = [];
    let leaveRows = [];

    if (pool) {
      staffRows = await pool.query('SELECT * FROM mumbai_hr_staff_v660 ORDER BY status ASC, full_name ASC').then(r => r.rows || []).catch(() => []);
      attRows = await pool.query("SELECT * FROM mumbai_hr_attendance_v660 WHERE month_tag = 'Dec-26' ORDER BY branch ASC, full_name ASC").then(r => r.rows || []).catch(() => []);
      leaveRows = await pool.query('SELECT * FROM mumbai_hr_leaves_v660 ORDER BY created_at DESC LIMIT 60').then(r => r.rows || []).catch(() => []);
    }
    if (!staffRows.length) {
      staffRows = (hrSeed.staffDirectory || []).map((s, i) => ({
        staff_uid: `SEED_${i}`, emp_code: s.empCode, full_name: s.fullName, email: s.email, mobile_masked: s.mobileMasked,
        role: s.role, department: s.department, employment_type: s.employmentType, payroll_pool: s.payrollPool,
        home_branch: s.homeBranch, shift_timing: s.shiftTiming, daily_hours: s.dailyHours,
        monthly_base_rs: s.monthlyBaseRs, mediclaim_active: s.mediclaimActive, status: s.status, remarks: s.remarks
      }));
    }
    if (!attRows.length) {
      attRows = (hrSeed.attendanceDec26 || []).map((a, i) => ({
        slot_uid: `ATT_${i}`, month_tag: 'Dec-26', emp_code: a.empCode, full_name: a.fullName, branch: a.branch,
        role: a.role, timing: a.timing, hours: a.hours, present_mtd: a.presentMtd, absent_mtd: a.absentMtd,
        lates_mtd: a.latesMtd, days_json: a.daysDec1To6 || []
      }));
    }

    // Strict Confidentiality Wall: Non-HR/Accounts/CMD staff see ONLY their own personal attendance & profile, with ZERO other staff salaries!
    if (!auth.canViewCompanyPayroll) {
      const myEm = auth.email;
      const myNm = cleanStr(user.staffName || user.name || '').replace(/^[A-Z]{2,4}\s*-\s*/i, '').toLowerCase();
      staffRows = staffRows.filter(s => cleanStr(s.email).toLowerCase() === myEm || (myNm && cleanStr(s.full_name).toLowerCase() === myNm));
      attRows = attRows.filter(a => myNm && cleanStr(a.full_name).toLowerCase().includes(myNm));
      leaveRows = leaveRows.filter(l => cleanStr(l.staff_email).toLowerCase() === myEm);
    }

    const mappedStaff = staffRows
      .filter(s => (!q || (`${s.emp_code} ${s.full_name} ${s.role} ${s.home_branch} ${s.email}`).toLowerCase().includes(q)) && (!brFilter || cleanStr(s.home_branch).toLowerCase().includes(brFilter.toLowerCase())))
      .map(s => ({
        staffUid: s.staff_uid,
        empCode: s.emp_code || 'PENDING_SMYK',
        fullName: s.full_name,
        email: s.email || '',
        mobileMasked: s.mobile_masked || '',
        role: s.role,
        department: s.department,
        employmentType: s.employment_type,
        payrollPool: s.payroll_pool,
        homeBranch: s.home_branch,
        shiftTiming: s.shift_timing,
        dailyHours: Number(s.daily_hours || 9.5),
        // Hide salary column unless authorized by HR & Payroll Confidentiality Wall!
        monthlyBaseRs: auth.canViewCompanyPayroll ? Math.round(Number(s.monthly_base_rs || 0)) : null,
        mediclaimActive: Boolean(s.mediclaim_active),
        status: s.status || 'Active',
        remarks: s.remarks || ''
      }));

    const mappedAtt = attRows
      .filter(a => (!q || (`${a.emp_code} ${a.full_name} ${a.branch} ${a.role}`).toLowerCase().includes(q)) && (!brFilter || cleanStr(a.branch).toLowerCase().includes(brFilter.toLowerCase())))
      .map(a => {
        const pr = Number(a.present_mtd || 0);
        const lt = Number(a.lates_mtd || 0);
        return {
          slotUid: a.slot_uid,
          empCode: a.emp_code || 'PENDING_SMYK',
          fullName: a.full_name,
          branch: a.branch,
          role: a.role,
          timing: a.timing,
          hours: Number(a.hours || 9),
          presentMtd: pr,
          absentMtd: Number(a.absent_mtd || 0),
          latesMtd: lt,
          paidOffsEarned: Math.min(4, Math.floor(pr / 4.5)),
          latePenaltyDays: Math.floor(lt / 5),
          daysDec1To6: Array.isArray(a.days_json) ? a.days_json : []
        };
      });

    const branches = Array.from(new Set(staffRows.map(x => cleanStr(x.home_branch)).filter(Boolean))).sort();

    return {
      ok: true,
      version: 'v6.6.0-HR-PEOPLE-OS',
      authority: auth,
      policyRules: hrSeed.policyRules || {},
      kpis: {
        totalStaffCount: mappedStaff.length,
        activeOnRollsCount: mappedStaff.filter(x => x.status === 'Active').length,
        multiSlotFacultyCount: mappedStaff.filter(x => /multi/i.test(x.employmentType) || x.dailyHours < 6).length,
        dec26AttendanceSlots: mappedAtt.length,
        pendingSmykCodesCount: mappedStaff.filter(x => !/^SMYK\d+/i.test(x.empCode)).length,
        openLeavesCount: leaveRows.filter(l => /pending/i.test(l.status)).length,
        geofencedBranchesCount: (hrSeed.geofences100m || []).length
      },
      branches,
      staffDirectory: mappedStaff.slice(0, 260),
      attendanceDec26: mappedAtt.slice(0, 260),
      leaveRequests: leaveRows.map(l => ({
        leaveId: l.leave_id,
        staffEmail: l.staff_email,
        staffName: l.staff_name,
        role: l.role,
        branch: l.branch,
        leaveType: l.leave_type,
        fromDate: l.from_date,
        toDate: l.to_date,
        daysCount: Number(l.days_count || 1),
        substituteFaculty: l.substitute_faculty,
        reason: l.reason,
        status: l.status
      })),
      onboardingQueue: auth.canViewCompanyPayroll ? (hrSeed.onboardingQueue || []) : [],
      hrReviewQueue: auth.canViewCompanyPayroll ? (hrSeed.hrReviewQueue || []) : [],
      geofences100m: hrSeed.geofences100m || []
    };
  }

  if (fnName === 'saveHrStaffOrAttendanceMutationV660') {
    const p = (args && args[1]) || {};
    const action = cleanStr(p.action).toUpperCase();

    // Self Leave Application is allowed for any signed-in staff (with mandatory batch-backup check for Faculty!)
    if (action === 'APPLY_LEAVE') {
      const subFac = cleanStr(p.substituteFaculty);
      const isFac = /faculty|trainer/i.test(cleanStr(user.role));
      if (isFac && !subFac) {
        throw new Error('Batch-Impact Guard: Faculty leave requires specifying a Substitute / Backup Faculty so zero student batches go unattended.');
      }
      const lid = 'LVE-' + Date.now().toString().slice(-6);
      if (pool) {
        await pool.query(
          `INSERT INTO mumbai_hr_leaves_v660 (leave_id, staff_email, staff_name, role, branch, leave_type, from_date, to_date, days_count, substitute_faculty, reason, status)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'Pending HR Approval')`,
          [lid, auth.email, cleanStr(user.staffName || user.name || auth.email), cleanStr(user.role || 'Staff'), cleanStr(p.branch || (user.allowedBranches && user.allowedBranches[0]) || 'Head Office'), cleanStr(p.leaveType || 'Planned Leave'), cleanStr(p.fromDate || getIstDay()), cleanStr(p.toDate || getIstDay()), Math.max(0.5, Number(p.daysCount || 1)), subFac, cleanStr(p.reason || 'Personal')]
        );
      }
      return { ok: true, leaveId: lid, message: 'Leave request submitted cleanly to HR-Head (Rakesh Kumar Bairwa).' };
    }

    // Toggle Day-Scoped Backup Handover (Rakesh or CMD only)
    if (action === 'TOGGLE_MEGHNA_BACKUP_HANDOVER') {
      if (!auth.isCmd && !auth.isRakesh) {
        return { ok: false, forbidden: true, error: 'Only CMD (Manish Mittal) or HR-Head (Rakesh Kumar Bairwa) can toggle today\'s backup HR handover.' };
      }
      rakeshHandoverDateIst = rakeshHandoverDateIst === getIstDay() ? '' : getIstDay();
      return { ok: true, handoverActiveToday: Boolean(rakeshHandoverDateIst), message: rakeshHandoverDateIst ? 'Meghna Agarwal unlocked as Backup HR Editor for today!' : 'Primary Rakesh-Only HR Write-Lock restored.' };
    }

    // All Staff Master / Attendance / Leave Approval mutations strictly enforce Exclusive HR Write-Lock!
    if (!auth.canWriteHr) {
      return {
        ok: false,
        forbidden: true,
        error: 'Exclusive HR Write-Lock: Only CMD (Manish Mittal) or HR-Head Rakesh Kumar Bairwa (SMYK00288; or Meghna Agarwal when Rakesh is Absent) can modify Staff, Attendance, or HR records.'
      };
    }

    if (action === 'MARK_ATTENDANCE_SLOT' && pool) {
      const slotUid = cleanStr(p.slotUid);
      const code = cleanStr(p.code || 'P').toUpperCase();
      if (!ALLOWED_ATTENDANCE_CODES.has(code)) {
        throw new Error('Invalid attendance code. Allowed Samyak codes: P, A, L, E, B, 1H, 2H, D, G, UP.');
      }
      const cur = await pool.query('SELECT * FROM mumbai_hr_attendance_v660 WHERE slot_uid = $1 LIMIT 1', [slotUid]).then(r => r.rows[0] || null);
      if (!cur) throw new Error('Attendance slot not found.');
      const days = Array.isArray(cur.days_json) ? [...cur.days_json] : [];
      const dayIdx = Math.max(0, Math.min(30, Number(p.dayIndex ?? (days.length - 1))));
      while (days.length <= dayIdx) days.push('-');
      days[dayIdx] = code;

      let pr = 0, ab = 0, lt = 0;
      for (const c of days) {
        if (c === 'P' || c === 'D' || c === 'G') pr += 1;
        else if (c === '1H' || c === '2H') { pr += 0.5; ab += 0.5; }
        else if (c === 'L' || c === 'E' || c === 'B') { pr += 1; lt += 1; }
        else if (c === 'UP') { pr = Math.max(0, pr - 1); ab += 2; }
        else if (c === 'A') ab += 1;
      }
      await pool.query(
        `UPDATE mumbai_hr_attendance_v660
            SET days_json = $2::jsonb, present_mtd = $3, absent_mtd = $4, lates_mtd = $5, updated_by = $6, updated_at = NOW()
          WHERE slot_uid = $1`,
        [slotUid, JSON.stringify(days), pr, ab, lt, auth.email]
      );
      return { ok: true, slotUid, code, presentMtd: pr, absentMtd: ab, latesMtd: lt, message: `Marked ${cur.full_name} as '${code}' (5 Lates = 1 Absent auto-recomputed).` };
    }

    if (action === 'SAVE_STAFF_RECORD' && pool) {
      const fullName = cleanStr(p.fullName);
      if (!fullName) throw new Error('Employee Full Name is required.');
      const empCode = cleanStr(p.empCode || 'SMYK' + String(Math.floor(10800 + Math.random() * 900)).slice(-5)).toUpperCase();
      const staffUid = cleanStr(p.staffUid) || `${empCode}_${Date.now()}`;
      const br = cleanStr(p.homeBranch || 'RJ - Jaipur - Corporate Office');
      const poolName = NCR_POOL_RE.test(br) ? 'NCR Partner' : 'Samyak Main';
      const baseRs = Math.max(0, Math.round(Number(String(p.monthlyBaseRs || 0).replace(/[₹,\s]/g, '')) || 0));
      await pool.query(
        `INSERT INTO mumbai_hr_staff_v660
           (staff_uid, emp_code, full_name, email, role, department, employment_type, payroll_pool, home_branch, shift_timing, daily_hours, monthly_base_rs, status, updated_by, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,NOW())
         ON CONFLICT (staff_uid) DO UPDATE SET
           emp_code = EXCLUDED.emp_code,
           full_name = EXCLUDED.full_name,
           email = EXCLUDED.email,
           role = EXCLUDED.role,
           home_branch = EXCLUDED.home_branch,
           payroll_pool = EXCLUDED.payroll_pool,
           shift_timing = EXCLUDED.shift_timing,
           daily_hours = EXCLUDED.daily_hours,
           monthly_base_rs = EXCLUDED.monthly_base_rs,
           status = EXCLUDED.status,
           updated_by = EXCLUDED.updated_by,
           updated_at = NOW()`,
        [staffUid, empCode, fullName, cleanStr(p.email).toLowerCase(), cleanStr(p.role || 'Counselor'), cleanStr(p.department || 'Center Operations'), cleanStr(p.employmentType || 'Full-Time Salaried'), poolName, br, cleanStr(p.shiftTiming || '09:30 - 19:00'), Number(p.dailyHours || 9.5), baseRs, cleanStr(p.status || 'Active'), auth.email]
      );
      return { ok: true, staffUid, empCode, message: `Saved ${fullName} (${empCode}) in Samyak HR Staff Master!` };
    }

    if (action === 'DECIDE_LEAVE' && pool) {
      const lid = cleanStr(p.leaveId);
      const nextSt = cleanStr(p.status || 'Approved by HR');
      await pool.query('UPDATE mumbai_hr_leaves_v660 SET status = $2, decided_by = $3 WHERE leave_id = $1', [lid, nextSt, auth.email]);
      return { ok: true, leaveId: lid, status: nextSt, message: `Leave ${lid} marked ${nextSt}.` };
    }

    return { ok: true, message: 'HR update saved.' };
  }

  // =========================================================================
  // C. COMPLETE `PAYROLL` WORKSPACE (Nov-26 & Dec-26, Pool Isolation, Payslips)
  // =========================================================================
  if (fnName === 'getPayrollCompleteWorkspaceV660') {
    const opts = (args && args[1]) || {};
    const monthTag = cleanStr(opts.monthTag || 'Nov-26') === 'Dec-26' ? 'Dec-26' : 'Nov-26';
    const poolFilter = cleanStr(opts.payrollPool || 'Samyak Main'); // 'Samyak Main' | 'NCR Partner' | 'ALL'
    const q = cleanStr(opts.query || '').toLowerCase();

    let rows = [];
    if (pool) {
      rows = await pool.query('SELECT * FROM mumbai_payroll_ledger_v660 WHERE month_tag = $1 ORDER BY net_payable_rs DESC, full_name ASC', [monthTag]).then(r => r.rows || []).catch(() => []);
    }
    if (!rows.length) {
      const src = monthTag === 'Dec-26' ? (hrSeed.payrollDec26 || []) : (hrSeed.payrollNov26 || []);
      rows = src.map((p, i) => ({
        pay_uid: `${monthTag}_${i}`, month_tag: monthTag, emp_code: p.empCode, full_name: p.name, role: p.role,
        branch: p.branch, payroll_pool: p.payrollPool, month_days: p.monthDays, present_days: p.presentDays,
        paid_offs: p.paidOffs, absent_days: p.absentDays, lates_count: p.latesCount, base_salary_rs: p.baseSalaryRs,
        petrol_rs: p.petrolAllowanceRs, incentive_rs: p.incentiveRs, advance_ded_rs: p.advanceDedRs,
        pf_esi_ded_rs: p.pfEsiDedRs, net_payable_rs: p.netPayableRs, approval_stage: p.payStatus || 'HR_VERIFIED', remarks: p.remarks
      }));
    }

    // Strict Confidentiality Wall: Non-authorized staff ONLY see their own personal payslip row (never colleagues' salaries)!
    if (!auth.canViewCompanyPayroll) {
      const myNm = cleanStr(user.staffName || user.name || '').replace(/^[A-Z]{2,4}\s*-\s*/i, '').toLowerCase();
      rows = rows.filter(r => myNm && cleanStr(r.full_name).toLowerCase() === myNm);
    }

    const computedAll = rows.map(r => {
      const math = computePayrollRowMathV660({
        monthTag: r.month_tag,
        monthDays: r.month_days,
        presentDays: r.present_days,
        paidOffs: r.paid_offs,
        latesCount: r.lates_count,
        baseSalaryRs: r.base_salary_rs,
        petrol_rs: r.petrol_rs,
        incentive_rs: r.incentive_rs,
        advance_ded_rs: r.advance_ded_rs,
        pf_esi_ded_rs: r.pf_esi_ded_rs,
        net_payable_rs: r.net_payable_rs
      });
      return {
        payUid: r.pay_uid,
        monthTag: r.month_tag,
        empCode: r.emp_code || 'PENDING_SMYK',
        fullName: r.full_name,
        role: r.role,
        branch: r.branch,
        payrollPool: r.payroll_pool || 'Samyak Main',
        ...math,
        absentDays: Number(r.absent_days || 0),
        approvalStage: r.approval_stage || 'HR_VERIFIED',
        utrRef: r.utr_ref || '',
        remarks: r.remarks || ''
      };
    });

    const samyakMainRows = computedAll.filter(x => x.payrollPool === 'Samyak Main');
    const ncrPartnerRows = computedAll.filter(x => x.payrollPool === 'NCR Partner');

    let filtered = computedAll;
    if (poolFilter === 'Samyak Main') filtered = samyakMainRows;
    else if (poolFilter === 'NCR Partner') filtered = ncrPartnerRows;
    if (q) {
      filtered = filtered.filter(x => (`${x.empCode} ${x.fullName} ${x.role} ${x.branch} ${x.approvalStage}`).toLowerCase().includes(q));
    }

    // Visiting faculty <= 1/3 batch fee cap rows from mumbai_ecosystem_ops_v610
    let visitingPayouts = [];
    if (pool && auth.canViewCompanyPayroll) {
      visitingPayouts = await pool.query("SELECT * FROM mumbai_ecosystem_ops_v610 WHERE module_key = 'EXT_FACULTY_OS' ORDER BY created_at DESC LIMIT 30").then(r => r.rows || []).catch(() => []);
    }

    return {
      ok: true,
      version: 'v6.6.0-PAYROLL-ENGINE',
      authority: auth,
      monthTag,
      selectedPool: poolFilter,
      selfPayslipOnly: !auth.canViewCompanyPayroll,
      poolSummary: {
        samyakMainCount: samyakMainRows.length,
        samyakMainNetRs: samyakMainRows.reduce((s, x) => s + x.netPayableRs, 0),
        samyakMainBaseRs: samyakMainRows.reduce((s, x) => s + x.baseSalaryRs, 0),
        ncrPartnerCount: ncrPartnerRows.length,
        ncrPartnerNetRs: ncrPartnerRows.reduce((s, x) => s + x.netPayableRs, 0),
        rateMissingCount: filtered.filter(x => x.baseSalaryRs <= 0).length,
        cmdApprovedCount: filtered.filter(x => x.approvalStage === 'CMD_APPROVED' || x.approvalStage === 'DISBURSED').length
      },
      rows: filtered.slice(0, 260),
      visitingFacultyPayouts: visitingPayouts.map(v => ({
        recId: v.rec_id,
        branch: v.branch,
        title: v.title_or_person,
        payoutRs: Number(v.amount_rs || 0),
        status: v.status,
        meta: v.meta_json || {}
      }))
    };
  }

  if (fnName === 'savePayrollAdjustmentOrApprovalV660') {
    const p = (args && args[1]) || {};
    const op = cleanStr(p.operation || 'UPDATE_ROW').toUpperCase();

    if (op === 'APPROVE_STAGE') {
      const nextStage = cleanStr(p.nextStage || 'HR_VERIFIED').toUpperCase();
      if ((nextStage === 'CMD_APPROVED' || nextStage === 'DISBURSED') && !auth.canApproveCmdPayroll) {
        return { ok: false, forbidden: true, error: 'Final Payroll Approval & Disbursement Release is restricted strictly to Founder & CMD (Manish Mittal).' };
      }
      if (nextStage === 'ACCOUNTS_CHECKED' && !auth.canCheckAccountsPayroll && !auth.canWriteHr) {
        return { ok: false, forbidden: true, error: 'Accounts Check is restricted to Accounts Head (Shankar Sharma), HR-Head, or CMD.' };
      }
      if (nextStage === 'HR_VERIFIED' && !auth.canWriteHr) {
        return { ok: false, forbidden: true, error: 'HR Verification is restricted to HR-Head (Rakesh Kumar Bairwa) or CMD.' };
      }
      if (pool && p.payUid) {
        await pool.query(
          'UPDATE mumbai_payroll_ledger_v660 SET approval_stage = $2, utr_ref = COALESCE(NULLIF($3, \'\'), utr_ref), updated_by = $4, updated_at = NOW() WHERE pay_uid = $1',
          [cleanStr(p.payUid), nextStage, cleanStr(p.utrRef || ''), auth.email]
        );
      } else if (pool && p.bulkMonthTag && auth.isCmd) {
        await pool.query(
          "UPDATE mumbai_payroll_ledger_v660 SET approval_stage = $2, updated_by = $3, updated_at = NOW() WHERE month_tag = $1 AND payroll_pool = $4 AND base_salary_rs > 0",
          [cleanStr(p.bulkMonthTag), nextStage, auth.email, cleanStr(p.payrollPool || 'Samyak Main')]
        );
      }
      return { ok: true, nextStage, message: `Payroll status updated to ${nextStage}!` };
    }

    if (!auth.canWriteHr) {
      return { ok: false, forbidden: true, error: 'Exclusive Salary Write-Lock: Only CMD (Manish Mittal) or HR-Head (Rakesh Kumar Bairwa) can modify salary components.' };
    }

    const payUid = cleanStr(p.payUid);
    if (!payUid || !pool) throw new Error('Payroll row ID is required.');
    const cur = await pool.query('SELECT * FROM mumbai_payroll_ledger_v660 WHERE pay_uid = $1 LIMIT 1', [payUid]).then(r => r.rows[0] || null);
    if (!cur) throw new Error('Payroll record not found.');

    const baseSalaryRs = p.baseSalaryRs !== undefined ? Math.max(0, Math.round(Number(p.baseSalaryRs || 0))) : Number(cur.base_salary_rs || 0);
    const petrolRs = p.petrolRs !== undefined ? Math.max(0, Math.round(Number(p.petrolRs || 0))) : Number(cur.petrol_rs || 0);
    const incentiveRs = p.incentiveRs !== undefined ? Math.max(0, Math.round(Number(p.incentiveRs || 0))) : Number(cur.incentive_rs || 0);
    const advanceDedRs = p.advanceDedRs !== undefined ? Math.max(0, Math.round(Number(p.advanceDedRs || 0))) : Number(cur.advance_ded_rs || 0);
    const pfEsiDedRs = p.pfEsiDedRs !== undefined ? Math.max(0, Math.round(Number(p.pfEsiDedRs || 0))) : Number(cur.pf_esi_ded_rs || 0);

    const math = computePayrollRowMathV660({
      monthTag: cur.month_tag,
      monthDays: cur.month_days,
      presentDays: cur.present_days,
      paidOffs: cur.paid_offs,
      latesCount: cur.lates_count,
      baseSalaryRs,
      petrol_rs: petrolRs,
      incentive_rs: incentiveRs,
      advance_ded_rs: advanceDedRs,
      pf_esi_ded_rs: pfEsiDedRs,
      net_payable_rs: cur.net_payable_rs
    });

    await pool.query(
      `UPDATE mumbai_payroll_ledger_v660
          SET base_salary_rs = $2, petrol_rs = $3, incentive_rs = $4, advance_ded_rs = $5, pf_esi_ded_rs = $6,
              net_payable_rs = $7, approval_stage = CASE WHEN $2 > 0 AND approval_stage = 'RATE_MISSING' THEN 'HR_VERIFIED' ELSE approval_stage END,
              updated_by = $8, updated_at = NOW()
        WHERE pay_uid = $1`,
      [payUid, baseSalaryRs, petrolRs, incentiveRs, advanceDedRs, pfEsiDedRs, math.netPayableRs, auth.email]
    );
    return { ok: true, payUid, netPayableRs: math.netPayableRs, message: `Updated ${cur.full_name} — Net Bank Payable: ₹${math.netPayableRs.toLocaleString('en-IN')}` };
  }

  // =========================================================================
  // D. COMPLETE `HIRING` WORKSPACE (72h Requisitions + 120-Candidate Bench)
  // =========================================================================
  if (fnName === 'getHiringCompleteWorkspaceV660') {
    const canAll = Boolean(auth.isCmd || user.canViewAllBranches || /\b(HR|HIRING|PLACEMENTS|SUB-ADMIN|ADMIN|PROJECT-MANAGER)\b/i.test(cleanStr(user.role)));
    const allowedLow = (user.allowedBranches || []).map(b => cleanStr(b).toLowerCase());

    let reqs = [];
    if (pool) {
      const rq = await pool.query('SELECT * FROM mumbai_hiring_requisitions_v274 ORDER BY created_at DESC LIMIT 80').catch(() => ({ rows: [] }));
      reqs = rq.rows || [];
    }
    if (!reqs.length) {
      reqs = [
        { req_id: 'REQ-2612-101', branch_name: 'RJ - Jaipur - Vaishali Nagar', course_or_role: 'Data Analytics, Power BI & Python Trainer', hiring_type: 'Full-Time / Multi-Slot', shift_slot: '10:00 AM - 06:00 PM', urgency: 'High (72h SLA)', requested_by: 'monikasain223@gmail.com', status: 'Demo Scheduled' },
        { req_id: 'REQ-2612-102', branch_name: 'RJ - Jaipur - Pratap Nagar', course_or_role: 'TallyPrime, GST & SAP FICO Faculty', hiring_type: 'Visiting Batch (<=1/3 Cap)', shift_slot: '04:00 PM - 07:00 PM', urgency: 'Urgent', requested_by: 'anandvj2@gmail.com', status: 'In Progress' },
        { req_id: 'REQ-2612-103', branch_name: 'DL - Delhi - KalkaJi', course_or_role: 'Senior Career Counselor', hiring_type: 'Full-Time Salaried', shift_slot: '09:30 AM - 07:30 PM', urgency: 'Normal', requested_by: 'varsha.rahejaa@gmail.com', status: 'In Progress' },
        { req_id: 'REQ-2612-104', branch_name: 'GJ - Ahmedabad - South Bopal', course_or_role: 'Digital Marketing & GenAI Faculty', hiring_type: 'Part-Time Slot', shift_slot: '05:00 PM - 08:00 PM', urgency: 'High (72h SLA)', requested_by: 'ggoyal75top@gmail.com', status: 'Selected / Offer' }
      ];
    }

    if (!canAll) {
      reqs = reqs.filter(r => {
        const bLow = cleanStr(r.branch_name).toLowerCase();
        return cleanStr(r.requested_by).toLowerCase() === auth.email || allowedLow.some(ab => bLow.includes(ab) || ab.includes(bLow));
      });
    }

    const bench = canAll ? (hrSeed.candidateBench || []) : [];

    return {
      ok: true,
      version: 'v6.6.0-HIRING-ATS',
      canManagePipeline: canAll,
      kpis: {
        openRequisitions: reqs.filter(r => !/closed|joined/i.test(cleanStr(r.status))).length,
        demoStageCount: reqs.filter(r => /demo|offer|select/i.test(cleanStr(r.status))).length,
        readyBenchCandidates: bench.length,
        slaTargetHours: 72
      },
      requisitions: reqs.map(r => ({
        reqId: r.req_id,
        branch: r.branch_name,
        courseOrRole: r.course_or_role,
        hiringType: r.hiring_type || 'Full-Time',
        shiftSlot: r.shift_slot || 'Flexible',
        urgency: r.urgency || 'Normal',
        requestedBy: r.requested_by || '',
        status: r.status || 'In Progress'
      })),
      candidateBench: bench.slice(0, 120)
    };
  }

  if (fnName === 'saveHiringPipelineActionV660') {
    const p = (args && args[1]) || {};
    const op = cleanStr(p.operation || 'CREATE_REQ').toUpperCase();
    if (op === 'CREATE_REQ') {
      const courseOrRole = cleanStr(p.courseOrRole);
      const branch = cleanStr(p.branch || (user.allowedBranches && user.allowedBranches[0]) || 'RJ - Jaipur - Vaishali Nagar');
      if (!courseOrRole) throw new Error('Please specify the Role or Course Subject needed.');
      const reqId = 'REQ-' + Date.now().toString().slice(-6);
      if (pool) {
        await pool.query(
          `INSERT INTO mumbai_hiring_requisitions_v274 (req_id, mode, branch_name, course_or_role, hiring_type, shift_slot, urgency, requested_by, payload_json, status)
           VALUES ($1,'REQUISITION',$2,$3,$4,$5,$6,$7,$8::jsonb,'Open')`,
          [reqId, branch, courseOrRole, cleanStr(p.hiringType || 'Full-Time'), cleanStr(p.shiftSlot || '09:30 AM - 07:30 PM'), cleanStr(p.urgency || 'High (72h SLA)'), auth.email, JSON.stringify({ submittedByEmail: auth.email, assignedTo: '', status: 'Open', notes: cleanStr(p.notes || '') })]
        );
      }
      if (typeof global.__SAMYAK_V873_REGISTER_HIRING_FORM_OPENING === 'function') {
        global.__SAMYAK_V873_REGISTER_HIRING_FORM_OPENING({ reqId, branch, courseOrRole, hiringMode: cleanStr(p.hiringType || 'Full-Time'), shiftTiming: cleanStr(p.shiftSlot || '09:30 AM - 07:30 PM'), urgency: cleanStr(p.urgency || 'High (72h SLA)'), requestedByEmail: auth.email }, user);
      }
      return { ok: true, reqId, assignee: '', status: 'Open', message: `Hiring Requisition ${reqId} created as Open & Unassigned (ready for Avantika / Hemlata to assign)!` };
    }
    if (op === 'UPDATE_STAGE') {
      const canManage = Boolean(auth.isCmd || /\b(HR|HIRING|PLACEMENTS|SUB-ADMIN|ADMIN)\b/i.test(cleanStr(user.role)));
      if (!canManage) return { ok: false, forbidden: true, error: 'Only Hiring, Placements, HR, or CMD can change requisition status.' };
      const v873St = (typeof global.__SAMYAK_V873_GET_HIRING_STATE === 'function') ? global.__SAMYAK_V873_GET_HIRING_STATE() : null;
      const canonSt = v873St ? v873St.validateRequestedHiringStatusV873(p.status || 'Open') : cleanStr(p.status || 'Open');
      if (!canonSt) return { ok: false, error: 'Invalid status. Allowed: Open, Hired, Closed, Hold by Operations, Hold by Accounts, Wrong form, Duplicate.' };
      if (pool) await pool.query('UPDATE mumbai_hiring_requisitions_v274 SET status = $2 WHERE req_id = $1', [cleanStr(p.reqId), canonSt]);
      return { ok: true, status: canonSt, message: `Requisition ${p.reqId} updated to ${canonSt}!` };
    }
    return { ok: true };
  }

  // =========================================================================
  // E. FRANCHISE DAY-1 TO INAUGURATION 7-STAGE PICTORIAL JOURNEY (38 REAL STEPS)
  // =========================================================================
  if (fnName === 'getFranchisePictorialJourneyV660') {
    const franSeed = (() => {
      try {
        return JSON.parse(fs.readFileSync(path.join(__dirname, 'seed_franchise_onboarding_v48.json'), 'utf8'));
      } catch (_e) {
        return { deals: [], checklistSchema: [], classroom6d: [], bookAllocation: [] };
      }
    })();

    const allDeals = Array.isArray(franSeed.deals) ? franSeed.deals : [];
    const schema = Array.isArray(franSeed.checklistSchema) ? franSeed.checklistSchema : [];
    const allowedLow = (user.allowedBranches || []).map(b => cleanStr(b).toLowerCase());

    // Partners see ONLY their own onboarding center; Franchise/PM/CMD/Accounts see all 18 launch centers
    const visibleDeals = auth.isPartner
      ? allDeals.filter(dl => allowedLow.some(ab => cleanStr(dl.branchCode).toLowerCase().includes(ab) || ab.includes(cleanStr(dl.branchCode).toLowerCase())))
      : allDeals;

    const reqDealId = cleanStr((args && args[1] && args[1].dealId) || '');
    const selectedDeal = visibleDeals.find(d => d.id === reqDealId || d.branchCode === reqDealId) || visibleDeals[0] || null;

    const ICON_MAP = {
      ACCOUNTS: { icon: '🏦', shortTitle: 'Day-1 Token & Fee Gate' },
      LEGAL: { icon: '⚖️', shortTitle: 'PIN Lock & Agreement' },
      INFRA: { icon: '🏗️', shortTitle: 'Lab, CCTV & 777 SIM' },
      DIGITAL: { icon: '📡', shortTitle: 'GMB, Ads & 15m CRM' },
      HIRING: { icon: '👩‍🏫', shortTitle: 'Hiring & 3-Day Mastery' },
      PORTAL: { icon: '🛡️', shortTitle: 'Portal & Slab Pre-Flight' }
    };

    let stations = [];
    let totalChecks = 0;
    let totalDone = 0;

    if (selectedDeal) {
      const checks = selectedDeal.checks || {};
      stations = schema.map((sec, idx) => {
        const items = (sec.items || []).map(it => {
          const done = Boolean(checks[it.id]);
          totalChecks += 1;
          if (done) totalDone += 1;
          return { id: it.id, label: it.label, done };
        });
        const doneCnt = items.filter(x => x.done).length;
        const meta = ICON_MAP[sec.deptKey] || { icon: '📍', shortTitle: sec.title };
        return {
          stationNo: idx + 1,
          deptKey: sec.deptKey,
          icon: meta.icon,
          shortTitle: meta.shortTitle,
          fullTitle: sec.title,
          owner: cleanStr(sec.owner).replace(/\(COO\)/gi, '(Placements & Franchise)'),
          doneCount: doneCnt,
          totalCount: items.length,
          allDone: items.length > 0 && doneCnt === items.length,
          items
        };
      });

      const inaugurationLive = Boolean(selectedDeal.isLiveInStudentPortal || (totalChecks > 0 && totalDone === totalChecks));
      stations.push({
        stationNo: 7,
        deptKey: 'INAUGURATION',
        icon: '🎉',
        shortTitle: 'Grand Inauguration!',
        fullTitle: '7. Grand Inauguration & Live First Student Batch',
        owner: 'Partner Owner + Samyak Leadership',
        doneCount: inaugurationLive ? 1 : 0,
        totalCount: 1,
        allDone: inaugurationLive,
        items: [
          { id: 'G1', label: inaugurationLive ? `Center LIVE on Student Portal (${selectedDeal.liveTimestamp || 'Active'})` : 'Complete remaining pre-flight checks to push LIVE to Student Portal & host Inauguration', done: inaugurationLive }
        ]
      });

      let activeIdx = stations.findIndex(s => !s.allDone);
      if (activeIdx === -1) activeIdx = stations.length - 1;
      stations = stations.map((s, idx) => ({
        ...s,
        state: s.allDone ? 'DONE' : (idx === activeIdx ? 'ACTIVE' : 'UPCOMING')
      }));
    }

    return {
      ok: true,
      version: 'v6.6.0-FRANCHISE-PICTORIAL-JOURNEY',
      dealsSummary: visibleDeals.map(d => {
        const ch = d.checks || {};
        const dn = Object.values(ch).filter(Boolean).length;
        return {
          id: d.id,
          branchCode: d.branchCode,
          partnerName: d.partnerName,
          feeTier: d.feeTier,
          doneSteps: dn,
          totalSteps: 38,
          pct: Math.round((dn / 38) * 100),
          isLive: Boolean(d.isLiveInStudentPortal)
        };
      }),
      selectedDeal: selectedDeal ? {
        id: selectedDeal.id,
        branchCode: selectedDeal.branchCode,
        partnerName: selectedDeal.partnerName,
        city: selectedDeal.city,
        state: selectedDeal.state,
        feeTier: selectedDeal.feeTier,
        dealDate: selectedDeal.dealDate,
        successManager: selectedDeal.successManager || 'Priyanka Joshi / Franchise Desk',
        doneSteps: totalDone,
        totalSteps: totalChecks || 38,
        progressPct: Math.round((totalDone / Math.max(1, totalChecks)) * 100),
        isLiveInStudentPortal: Boolean(selectedDeal.isLiveInStudentPortal)
      } : null,
      stations,
      classroom6d: franSeed.classroom6d || [],
      bookAllocation: franSeed.bookAllocation || []
    };
  }

  // =========================================================================
  // F. COMPLETE `ALUMNI` & PLACEMENTS SUCCESS NETWORK (v6.6.0)
  // =========================================================================
  if (fnName === 'getAlumniCompleteWorkspaceV660') {
    const SEED_ALUMNI = [
      { alumni_id: 'ALM-2601', enrol_id: '2508-18412', student_name: 'Aarav Sharma', branch: 'RJ - Jaipur - Vaishali Nagar', course: 'Data Analytics, Python & Power BI PLUS', grad_batch: '2026', company_name: 'Genpact India', designation: 'MIS & Data Analyst', package_lpa: '4.8 LPA', placement_status: 'Placed Alumni', testimonial: 'Hands-on Power BI & SQL labs helped me crack Genpact in Round 1!' },
      { alumni_id: 'ALM-2602', enrol_id: '2507-16904', student_name: 'Priya Khandelwal', branch: 'RJ - Jaipur - Pratap Nagar', course: 'Corporate Accounting, TallyPrime & GST', grad_batch: '2026', company_name: 'Teleperformance / FinOps', designation: 'Executive Accounts & GST', package_lpa: '3.6 LPA', placement_status: 'Placed Alumni', testimonial: 'Real GST portal & Tally return filing practice gave total confidence.' },
      { alumni_id: 'ALM-2603', enrol_id: '2506-15219', student_name: 'Rohit Verma', branch: 'DL - Delhi - KalkaJi', course: 'Full Stack Web Development (MERN)', grad_batch: '2026', company_name: ' GirnarSoft / CarDekho Tech', designation: 'Frontend React Developer', package_lpa: '5.4 LPA', placement_status: 'Placed Alumni', testimonial: 'Built 4 live projects and cleared technical interview smoothly.' },
      { alumni_id: 'ALM-2604', enrol_id: '2509-19881', student_name: 'Neha Rathore', branch: 'RJ - Jaipur - Mansarovar', course: 'Digital Marketing & GenAI Mastery', grad_batch: '2026', company_name: 'Thrillophilia', designation: 'Performance Marketing Assoc.', package_lpa: '4.2 LPA', placement_status: 'Placed Alumni', testimonial: 'Meta & Google Ads live campaign labs made all the difference.' },
      { alumni_id: 'ALM-2605', enrol_id: '2505-14022', student_name: 'Karan Patel', branch: 'GJ - Ahmedabad - South Bopal', course: 'AutoCAD, Revit & 3Ds Max Interior', grad_batch: '2025', company_name: 'Studio Lotus / PSP Projects', designation: 'BIM & CAD Designer', package_lpa: '4.5 LPA', placement_status: 'Placed Alumni', testimonial: 'Portfolio review & placement cell connected me directly to top studios.' },
      { alumni_id: 'ALM-2606', enrol_id: '2510-20411', student_name: 'Sakshi Jain', branch: 'RJ - Udaipur - Hiran Magri', course: 'Banking, BFSI & Advanced Excel', grad_batch: '2026', company_name: 'AU Small Finance Bank', designation: 'Relationship Officer', package_lpa: '3.8 LPA', placement_status: 'Placed Alumni', testimonial: '2nd-Saturday mock interviews prepared me thoroughly.' }
    ];

    if (pool) {
      const cnt = await pool.query('SELECT COUNT(*)::int AS c FROM mumbai_alumni_network_v660').then(r => r.rows[0]?.c || 0).catch(() => 0);
      if (cnt === 0) {
        for (const a of SEED_ALUMNI) {
          await pool.query(
            `INSERT INTO mumbai_alumni_network_v660 (alumni_id, enrol_id, student_name, branch, course, grad_batch, company_name, designation, package_lpa, placement_status, testimonial)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) ON CONFLICT (alumni_id) DO NOTHING`,
            [a.alumni_id, a.enrol_id, a.student_name, a.branch, a.course, a.grad_batch, a.company_name, a.designation, a.package_lpa, a.placement_status, a.testimonial]
          ).catch(() => {});
        }
      }
    }

    let alumniRows = pool
      ? await pool.query('SELECT * FROM mumbai_alumni_network_v660 ORDER BY created_at DESC LIMIT 120').then(r => r.rows || []).catch(() => SEED_ALUMNI)
      : SEED_ALUMNI;

    if (!alumniRows.length) alumniRows = SEED_ALUMNI;

    const allowedLow = (user.allowedBranches || []).map(b => cleanStr(b).toLowerCase());
    if (auth.isPartner) {
      alumniRows = alumniRows.filter(a => allowedLow.some(ab => cleanStr(a.branch).toLowerCase().includes(ab) || ab.includes(cleanStr(a.branch).toLowerCase())));
    }

    const activeDrives = [
      { driveId: 'DRV-2612-01', company: 'Genpact & EXL Analytics', role: 'MIS, Advanced Excel & Power BI Analyst', packageLpa: '3.8 – 5.2 LPA', schedule: '2nd Saturday Placement Drive', eligibility: 'Zero-Due + Course Over / Final Month', seats: 25 },
      { driveId: 'DRV-2612-02', company: 'AU Bank & HDFC FinOps Partners', role: 'Accounts, TallyPrime & GST Executive', packageLpa: '3.0 – 4.2 LPA', schedule: 'Every Wednesday & 2nd Saturday', eligibility: 'Zero-Due + TallyPrime/CAP', seats: 30 },
      { driveId: 'DRV-2612-03', company: 'Jaipur & NCR IT Partner Studios', role: 'Full Stack / Python / UI-UX & Digital Mktg', packageLpa: '4.0 – 6.5 LPA', schedule: ' Portfolio Shortlist + Technical Round', eligibility: 'Zero-Due + Live Capstone Project', seats: 18 }
    ];

    return {
      ok: true,
      version: 'v6.6.0-ALUMNI-PLACEMENTS-HUB',
      kpis: {
        verifiedAlumniCount: alumniRows.length,
        placedCount: alumniRows.filter(x => /placed/i.test(x.placement_status)).length,
        referralsLoggedCount: alumniRows.filter(x => cleanStr(x.referral_friend_name)).length,
        activeCorporateDrives: activeDrives.length,
        alumniUpskillBenefit: '20% Alumni Loyalty Scholarship on PLUS / Next Career Track'
      },
      alumni: alumniRows.map(a => ({
        alumniId: a.alumni_id,
        enrolId: a.enrol_id,
        studentName: a.student_name,
        branch: a.branch,
        course: a.course,
        gradBatch: a.grad_batch || '2026',
        companyName: a.company_name || '',
        designation: a.designation || '',
        packageLpa: a.package_lpa || '',
        placementStatus: a.placement_status || 'Alumni Member',
        referralFriendName: a.referral_friend_name || '',
        upskillInterest: a.upskill_interest || '',
        testimonial: a.testimonial || ''
      })),
      activeDrives
    };
  }

  if (fnName === 'saveAlumniNetworkEntryV660') {
    const p = (args && args[1]) || {};
    const studentName = cleanStr(p.studentName);
    if (!studentName) throw new Error('Alumni Student Name is required.');
    const almId = 'ALM-' + Date.now().toString().slice(-6);
    const branch = cleanStr(p.branch || (user.allowedBranches && user.allowedBranches[0]) || 'RJ - Jaipur - Vaishali Nagar');
    if (pool) {
      await pool.query(
        `INSERT INTO mumbai_alumni_network_v660
           (alumni_id, enrol_id, student_name, branch, course, grad_batch, company_name, designation, package_lpa, placement_status, referral_friend_name, referral_friend_phone, upskill_interest, testimonial, created_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
        [
          almId,
          cleanStr(p.enrolId).toUpperCase(),
          studentName,
          branch,
          cleanStr(p.course || 'Career Track'),
          cleanStr(p.gradBatch || '2026'),
          cleanStr(p.companyName),
          cleanStr(p.designation),
          cleanStr(p.packageLpa),
          cleanStr(p.placementStatus || (p.companyName ? 'Placed Alumni' : 'Alumni Referral / Upskill')),
          cleanStr(p.referralFriendName),
          cleanStr(p.referralFriendPhone),
          cleanStr(p.upskillInterest),
          cleanStr(p.testimonial),
          auth.email
        ]
      );
    }
    return {
      ok: true,
      alumniId: almId,
      message: p.referralFriendName
        ? `Thank you! Alumni referral (${p.referralFriendName}) logged & routed to Leads Counselor Desk!`
        : `Registered ${studentName} in Samyak Alumni & Placements Network!`
    };
  }

  // =========================================================================
  // G. UPDATED `GUIDE, HELP & ASK BUDDY` v6.6 (Interactive Q&A + Role Playbooks)
  // =========================================================================
  if (fnName === 'getAskBuddyAndGuideV660') {
    const q = cleanStr((args && args[1] && args[1].question) || '').toLowerCase();
    const KB = [
      { id: 'KB-STU360', keywords: ['student', 'apology', 'partial', 'update', 'course over', 'completion', 'addon', 'add on', '360', 'ctrl+k', 'cmd+k'], title: 'How to Update Any Student Anytime (Partial Fee Apology, Course Over, Books, GST, Upgrade)', answer: 'Press Ctrl+K / ⌘K (or open Students → Student 360°), search by Student Name/ID/Mobile, and choose from the 10 Update / Add-On Formats: Collect Due, Partial Fee Apology & Extension Date, Course Completion & Cert, Course/PLUS Upgrade, Issue Books, Brand Exam, GST Invoice, Batch/Trainer Change, Placement/Alumni, or Profile Correction.', jumpModule: 'STUDENT_360', jumpLabel: 'Open Student 360° →' },
      { id: 'KB-CERT', keywords: ['certificate', 'cert', 'qr', 'hold', 'google', 'mail', 'compliance', 'ekyc'], title: 'Certificate Release Conditions & Google-Safe Delivery', answer: 'Certificates unlock automatically when: (1) Pending Due is ₹0 (or Accounts-verified ByLoan UTR), and (2) Course Completion / CCF Feedback is logged. Counselors see QR Certificates directly for their center and stream PDFs via /api/v44/cert-pdf with zero Google Drive permission prompts or bulk-email compliance risks.', jumpModule: 'CERTIFICATES', jumpLabel: 'Open QR Certificates →' },
      { id: 'KB-FRAN', keywords: ['franchise', 'partner', 'inauguration', 'day 1', 'day-1', '38', 'onboarding', 'royalty'], title: 'Franchise Day-1 to Grand Inauguration Pictorial Journey (38 Steps)', answer: 'Open Franchise → Franchise Sales Dashboard to view the 7-Station Pictorial Launch Tracker: 1) Day-1 Sign-Up & Accounts Gate → 2) PIN Lock & Stamp Agreement → 3) Lab, Audio-CCTV & 777 SIM → 4) GMB, Social & 15m CRM → 5) Staff Hiring & 3-Day Mastery → 6) Portal Pre-Flight → 7) Grand Inauguration & First Batch!', jumpModule: 'FRANCHISE', jumpLabel: 'Open Franchise Journey →' },
      { id: 'KB-HRPAY', keywords: ['attendance', 'late', '5 lates', 'paid off', 'sunday', 'payroll', 'salary', 'rakesh', 'ncr', 'geofence'], title: 'Attendance & Payroll Rules (5 Lates = 1 Absent, Paid Offs & Write-Lock)', answer: 'Daily attendance codes {P, A, L, E, B, 1H, 2H, D, G, UP} auto-compute: Late Penalty = INT(Lates / 5) (5 Lates = 1 Absent) and Paid Offs = MIN(Sundays, INT(Present / 4.5)). Samyak Main and NCR Partner pools are strictly isolated. Operational HR/Salary edits are locked to Rakesh Bairwa (SMYK00288) and CMD.', jumpModule: 'HR', jumpLabel: 'Open HR & Attendance →' },
      { id: 'KB-BMK', keywords: ['benchmark', 'pro rata', 'prorata', 'achieved', 'target', 'incentive', 'shortfall'], title: 'CMD & Sub-Admin Benchmark Tracker (% Achieved & ₹ Left: Absolute vs Pro-Rata)', answer: 'On the Home Dashboard, CMD, Sub-Admins & Accounts see live Brand-Owned Benchmark analytics: % Achieved (Absolute & Pro-Rata), % Variance from Benchmark, and exact ₹ Amount Left to meet both today\'s Pro-Rata target and the Full-Month ₹80.65L target across all 27 BO centers.', jumpModule: 'DASHBOARD', jumpLabel: 'View Dashboard Benchmarks →' },
      { id: 'KB-LOGIN', keywords: ['login', 'sso', 'otp', 'mail', 'gmail', 'sign in'], title: 'Google SSO & Admin/Non-SSO Email OTP Login', answer: 'All @gmail.com team & partner accounts sign in with 1 click via Google SSO (zero OTP delay or Gmail quota issues). Admins, Sub-Admins, CMD, and non-Gmail exception accounts can also use the 6-digit Email OTP fallback on the login card.', jumpModule: 'DASHBOARD', jumpLabel: 'Go to Dashboard →' },
      { id: 'KB-ALUMNI', keywords: ['alumni', 'placement', 'job', 'drive', 'referral', 'upskill'], title: 'Alumni & Placements Success Network', answer: 'Open Alumni (from Students bar, Menu, or Ctrl+K) to view Placed Alumni, 2nd-Saturday Corporate Drives (Girish Goyal), log Alumni Friend Referrals, and apply the 20% Alumni PLUS Upskill Scholarship.', jumpModule: 'ALUMNI', jumpLabel: 'Open Alumni Network →' }
    ];

    let matched = KB;
    if (q) {
      matched = KB.filter(item =>
        item.title.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.keywords.some(kw => q.includes(kw) || kw.includes(q))
      );
      if (!matched.length) matched = KB.slice(0, 4);
    }

    return {
      ok: true,
      version: 'v6.6.0-ASK-BUDDY-AND-GUIDE',
      roleSummary: {
        viewerName: cleanStr(user.staffName || user.name || user.email),
        viewerRole: cleanStr(user.role || 'Staff'),
        visibilityRule: 'Counselors see Students, Student 360°, Anytime Add-Ons, QR Certificates, Leads, 132 Courses & Alumni; Audit, Accounts, Sub-Admins & CMD see Hisab, Cash Passbook, ByLoan, Money Approvals, Compliance & Benchmarks.'
      },
      answers: matched,
      moduleReadiness: [
        { module: 'Students & Student 360° (Pictorial + 10 Add-Ons)', status: 'LIVE v6.6', note: '46,538 records, 0 .pdf rows, Partial Apology, Completion & Ctrl+K' },
        { module: 'Franchise (Day-1 to Inauguration Pictorial + P&L)', status: 'LIVE v6.6', note: '165 closures, 18 launch deals (38 steps), 116 ledgers, CMD-only P&L' },
        { module: 'Leads & Live Mic Voice Assistant', status: 'LIVE v6.6', note: 'Browser SpeechRecognition (hi-IN/en-IN) + 25-intent counselor brain' },
        { module: 'HR, Attendance & 100m Geofencing', status: 'LIVE v6.6', note: '307 staff, 339 Dec-26 slots, 39 geofences, Rakesh/CMD write-lock' },
        { module: 'Payroll (Samyak Main vs NCR Pool + Payslips)', status: 'LIVE v6.6', note: 'Nov-26 & Dec-26 sheets, 5-Lates/Paid-Off math, NEFT CSV' },
        { module: 'Hiring (72h Requisitions + 120 Bench)', status: 'LIVE v6.6', note: 'Live stage progression & public ?form=hiring intake' },
        { module: 'Alumni & Placements Network', status: 'LIVE v6.6', note: 'Placed wall, 2nd-Sat drives, Referrals & 20% PLUS Scholarship' },
        { module: 'Hisab (Full-Page Custodian Cash Ledger)', status: 'LIVE v6.6', note: 'Full-page view (zero pop-up), 1-click Audit check & >30d safe flush' },
        { module: 'Tasks (Project Level) & My/Team\'s Actions', status: 'LIVE v6.6', note: 'Auto-Approver v6.4 + plain-English stakeholder routing' }
      ]
    };
  }

  return undefined;
}


// v6.9.0 Strict Salary Masking (Visible ONLY to Admins & Payroll: CMD, Rakesh, Girish, Mahip, ADMIN/PAYROLL roles)
function canUnmaskSalaryV690(user, _rawCreds) {
  if (!user || !user.email) return false;
  const em = String(user.email).trim().toLowerCase();
  const realEm = String(user.realEmail || em).trim().toLowerCase();
  const isImp = Boolean(user.isImpersonating);
  if ((realEm === 'mmittal2000@gmail.com' && !isImp) || (em === 'mmittal2000@gmail.com' && !isImp)) return true;
  if (['rklodi95@gmail.com', 'ggoyal75top@gmail.com', 'mahiprathore444@gmail.com'].includes(em)) return true;
  const rl = String((user && user.role) || '').toUpperCase();
  return /\b(CMD|SUPERADMIN|ADMIN|SUB-ADMIN|SUBADMIN|PAYROLL)\b/.test(rl) && !/\b(PARTNER|COUNSELOR|FACULTY|TRAINER|RECRUITER)\b/.test(rl);
}
function maskSalaryPayloadV690(obj, allowed) {
  if (allowed || !obj || typeof obj !== 'object') return obj;
  const clone = JSON.parse(JSON.stringify(obj));
  const salaryKeyRe = /(salary|pay|ctc|gross|netPay|takeHome|stipend|payout|incentiveRs|monthlyRs|budgetRs|expectedPay)/i;
  function walkMask(node) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) { node.forEach(walkMask); return; }
    for (const k of Object.keys(node)) {
      if (salaryKeyRe.test(k) && k !== 'payrollPool' && k !== 'payrollRowsActive') {
        node[k] = typeof node[k] === 'number' ? null : '₹••••••';
        node[k + 'Masked'] = '₹••••••';
      } else if (typeof node[k] === 'object') {
        walkMask(node[k]);
      }
    }
  }
  walkMask(clone);
  clone.salaryMasked = true;
  return clone;
}

const _origTryHandleV660SuiteRpc = tryHandleV660SuiteRpc;
async function tryHandleV660SuiteRpcMasked(ctx) {
  const res = await _origTryHandleV660SuiteRpc(ctx);
  if (res === undefined) return undefined;
  const u = typeof ctx.resolveVerifiedUser === 'function' ? await ctx.resolveVerifiedUser(ctx.args && ctx.args[0]).catch(() => null) : null;
  return maskSalaryPayloadV690(res, canUnmaskSalaryV690(u, ctx.args && ctx.args[0]));
}
module.exports = {
  ensureV660HrPayrollTables,
  evaluateHrPayrollAuthorityV660,
  computePayrollRowMathV660,
  tryHandleV660SuiteRpc: tryHandleV660SuiteRpcMasked
};
