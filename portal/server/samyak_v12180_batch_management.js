'use strict';
/**
 * SAMYAK ONE PORTAL v12.1.80 (Gate 199) — Batch Management (CMD 19-Dec-2026).
 *
 * CMD's words (11:34–11:37 IST): a separate, fully working "Batch Management" tab for HR (Rakesh), admins, branches,
 * counselors and faculty, each seeing their own scope. Anyone may create a batch for now (switch → later only branch
 * counselors). Timing is flexible and overlapping batches are allowed. Faculty mark attendance, manage students AND
 * change timing / details of their batches. Branch managers see past attendance and correct it any time, with a
 * who-changed-what trail.
 *
 * One batch store: student_batches_v12163 (v12.1.63), extended with ADD COLUMN IF NOT EXISTS. New tables only for what
 * did not exist: per-student daily attendance keyed (batch_id, enrollment_id, att_date), the daily class diary, and an
 * append-only audit. Attendance was never linked to these batches before (0 rows ever saved), so nothing is migrated.
 *
 * Never touches fees, receipts, cash or custodian records. Fee status is a read-only advisory from
 * v_canonical_student_fee_ledger (amber when paid ≤ ₹2,500 and < 50 %), never blocking. The only writes outside its own
 * tables: admissions.faculty_name when it is blank (assigning a batch with a faculty), closing the open
 * "FLG-FAC-<enrolment>" Assign-Main-Trainer task, and one "Irregular Attendance" task per student — each audited.
 *
 * Defaults CMD may change (each one line):
 *   SAMYAK_BATCH_CREATE_V12180 = all (default) | counselor   — who may create batches
 *   PARTNERS_ALLOWED_V12180 = false                           — partners / Arpita JV / Mamta franchise: 403
 *   FACULTY_EDIT_TODAY_ONLY_V12180 = true                     — faculty change marks of today (IST) only
 *   LOW_ATTENDANCE_PCT_V12180 = 75                            — below this: warning only, never blocks a certificate
 *   IRREGULAR_ABSENCES_V12180 = 3                             — consecutive absences → badge + counselor task + WhatsApp link
 *   BACKDATE_FLAG_DAYS_V12180 = 3                             — roll-call for an older day is allowed, flagged
 *   STUDENT_VIEW_V12180 = false                               — no student-login attendance view in this release
 */

const VER_V12180_BM = 'v12.1.80-batch-management';
const branchMaster = require('./samyak_v12163_branch_master');
const B63 = require('./samyak_v12163_batches');

const PARTNERS_ALLOWED_V12180 = false;
const FACULTY_EDIT_TODAY_ONLY_V12180 = true;
const LOW_ATTENDANCE_PCT_V12180 = 75;
const IRREGULAR_ABSENCES_V12180 = 3;
const BACKDATE_FLAG_DAYS_V12180 = 3;
const STUDENT_VIEW_V12180 = false;
const FEE_ADVISORY_PAID_RS_V12180 = 2500;
const DEFAULT_SESSIONS_V12180 = 24;
const MODES_V12180 = ['CLASSROOM', 'ONLINE', 'HYBRID'];
const PATTERNS_V12180 = { DAILY: 'Daily (Mon–Sat)', MWF: 'Mon · Wed · Fri', TTS: 'Tue · Thu · Sat', WEEKEND: 'Weekend (Sat · Sun)', FLEX: 'Flexible' };
const PATTERN_DAYS_V12180 = { DAILY: [1, 2, 3, 4, 5, 6], MWF: [1, 3, 5], TTS: [2, 4, 6], WEEKEND: [0, 6], FLEX: [1, 2, 3, 4, 5, 6] };
const MARKS_V12180 = ['P', 'A', 'L'];
const STUDENT_STATES_V12180 = ['ACTIVE', 'PAUSED', 'COMPLETED', 'TRANSFERRED'];
const T_ATT = 'samyak_batch_attendance_v12180';
const T_DIARY = 'samyak_batch_diary_v12180';
const T_AUDIT = 'samyak_batch_audit_v12180';
const WA_TEMPLATE_V12180 = 'TPL_ATT_1';

function cleanStr(v) { return v == null ? '' : String(v).replace(/\u0000/g, '').trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function normEid(v) { return cleanStr(v).toUpperCase().replace(/^ID\s*[:-]?\s*/i, '').replace(/\s+/g, ''); }
function ymd(v) { const s = cleanStr(v); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : ''; }
function hhmm(v) { const s = cleanStr(v); return /^([01]\d|2[0-3]):[0-5]\d$/.test(s) ? s : ''; }
function todayIstV12180(now) { return new Date((now || Date.now()) + 19800000).toISOString().slice(0, 10); }
/** DATE columns arrive as local-midnight Date objects (node-postgres): read local parts, so IST machines do not shift a day. */
function dstrV12180(x) {
  if (!x) return '';
  if (x instanceof Date) return isNaN(x) ? '' : `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
  return ymd(String(x).slice(0, 10));
}
function daysBetween(a, b) { return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000); }

function createModeV12180(env = process.env) { return cleanLow(env.SAMYAK_BATCH_CREATE_V12180) === 'counselor' ? 'counselor' : 'all'; }

// ------------------------------------------------------------------ who is asking
/**
 * Pure: the viewer's batch role. kind ∈ admin | rakesh | audit | manager | counselor | faculty | staff | accounts | partner | franchise.
 * CMD 19-Dec-2026 12:29 IST: "Audit - edit / Accounts - view and infact they donr need to see / Rakesh and admins need to have all access".
 * roleText = the classifier role + the staff_users role (both, so 'Faculty + Counselor' counts as counselor).
 */
function batchRoleV12180(v, roleText) {
  if (!v) return { kind: 'none' };
  const r = cleanLow(roleText);
  if (v.isCmd || v.isSubAdmin) return { kind: 'admin' };
  if (v.isPartner || v.isArpita || v.isMamta || /\b(equal-)?partner\b/.test(r)) return { kind: 'partner' };
  if (cleanStr(v.named).toUpperCase() === 'RAKESH') return { kind: 'rakesh' };
  if (v.isFranchiseTeam && !/manager|counsel|faculty|branch/.test(r)) return { kind: 'franchise' };
  if (v.isAudit || /\baudit/.test(r)) return { kind: 'audit' };
  // Accounts staff do not see Batch Management at all, unless they also hold an academic job (then that job decides).
  if ((v.isAccounts || /\baccount/.test(r)) && !/manager|centre head|center head|branch head|\bbranch\b|\bhq\b|counsel|faculty|trainer|teacher|instructor/.test(r)) return { kind: 'accounts' };
  if (/manager|centre head|center head|branch head|\bbranch\b|\bhq\b/.test(r)) return { kind: 'manager' };
  if (/counsel/.test(r)) return { kind: 'counselor' };
  if (/faculty|trainer|teacher|instructor/.test(r)) return { kind: 'faculty' };
  return { kind: 'staff' };
}

/** Pure: what this role may do. */
function capsV12180(kind, env = process.env) {
  const mode = createModeV12180(env);
  const blocked = kind === 'partner' ? !PARTNERS_ALLOWED_V12180 : ['franchise', 'accounts', 'none'].includes(kind);
  if (blocked) return { allowed: false };
  // Rakesh and admins: every action, whatever the creation switch says.
  const creatorKinds = mode === 'counselor' ? ['admin', 'rakesh', 'counselor'] : ['admin', 'rakesh', 'audit', 'manager', 'counselor', 'faculty', 'staff'];
  return {
    allowed: true,
    create: creatorKinds.includes(kind),
    edit: ['admin', 'rakesh', 'audit', 'manager', 'counselor', 'faculty', 'staff'].includes(kind),
    rollCall: ['admin', 'rakesh', 'audit', 'manager', 'faculty'].includes(kind),
    correctPast: ['admin', 'rakesh', 'audit', 'manager'].includes(kind),
    seeFees: kind !== 'faculty',
    contact: ['admin', 'rakesh', 'manager', 'counselor'].includes(kind),
    onlyOwnBatches: kind === 'faculty',
    readOnly: false,
    createMode: mode
  };
}

/** Pure: is this batch assigned to this faculty (staff e-mail first; the free-text name for batches made before v12.1.80). */
function isAssignedFacultyV12180(batch, me) {
  if (!batch || !me) return false;
  const fe = cleanLow(batch.faculty_email || batch.facultyEmail);
  if (fe) return fe === cleanLow(me.email);
  const fn = cleanLow(batch.faculty_name || batch.facultyName).replace(/^[a-z]{2,4}\s*-\s*/, '');
  const mine = [me.staffName, me.fullName].map((x) => cleanLow(x).replace(/^[a-z]{2,4}\s*-\s*/, '')).filter(Boolean);
  return Boolean(fn) && mine.includes(fn);
}

// ------------------------------------------------------------------ pure rules
/** Pure: BAT-<CITY3><AREA3>-<MMMYY>-<NN>; NN = next free among codes already used. */
function suggestCodeV12180(branch, startDate, usedCodes) {
  const parts = cleanStr(branch).split(/\s+-\s+/).map((x) => x.replace(/[^A-Za-z]/g, '').toUpperCase());
  const city = (parts.length >= 3 ? parts[1] : parts[0] || 'BR').slice(0, 3);
  const area = (parts.length >= 3 ? parts.slice(2).join('') : parts[1] || '').slice(0, 3);
  const d = ymd(startDate) || todayIstV12180();
  const mmm = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][Number(d.slice(5, 7)) - 1];
  const prefix = `BAT-${city}${area}-${mmm}${d.slice(2, 4)}-`;
  const used = new Set((usedCodes || []).map((c) => cleanStr(c).toUpperCase()));
  for (let n = 1; n < 1000; n++) { const c = prefix + String(n).padStart(2, '0'); if (!used.has(c)) return c; }
  return prefix + Date.now().toString().slice(-4);
}

/** Pure: validate a create / edit body. Overlap is never an error. */
function validateBatchV12180(b, partial) {
  const out = {}; const errs = [];
  const has = (k) => b[k] !== undefined && b[k] !== null;
  if (has('branch')) out.branch = cleanStr(b.branch);
  if (has('courseName')) out.courseName = cleanStr(b.courseName).slice(0, 200);
  if (has('moduleSubject')) out.moduleSubject = cleanStr(b.moduleSubject).slice(0, 200);
  if (has('facultyEmail')) out.facultyEmail = cleanLow(b.facultyEmail);
  if (has('facultyName')) out.facultyName = cleanStr(b.facultyName).slice(0, 120);
  if (has('pattern')) out.pattern = cleanStr(b.pattern).toUpperCase();
  if (has('startTime')) out.startTime = hhmm(b.startTime);
  if (has('endTime')) out.endTime = hhmm(b.endTime);
  if (has('startDate')) out.startDate = ymd(b.startDate);
  if (has('endDate')) out.endDate = ymd(b.endDate);
  if (has('mode')) { const m = cleanStr(b.mode).toUpperCase(); out.mode = m === 'OFFLINE' ? 'CLASSROOM' : m; }
  if (has('meetUrl')) out.meetUrl = cleanStr(b.meetUrl).slice(0, 400);
  if (has('sessionsTarget') && b.sessionsTarget !== '') out.sessionsTarget = parseInt(b.sessionsTarget, 10);
  if (has('capacity') && b.capacity !== '') out.capacity = parseInt(b.capacity, 10);
  if (has('notes')) out.notes = cleanStr(b.notes).slice(0, 500);
  if (!partial) {
    if (!out.branch) errs.push('Choose a branch.');
    if (!out.courseName) errs.push('Choose a course.');
    if (!out.pattern) out.pattern = 'DAILY';
    if (!out.startTime) errs.push('Add a start time.');
    if (!out.startDate) errs.push('Add a start date.');
  }
  if (b.startTime !== undefined && b.startTime !== '' && !out.startTime) errs.push('Start time must look like 10:00.');
  if (b.endTime !== undefined && b.endTime !== '' && !out.endTime) errs.push('End time must look like 11:30.');
  if (out.pattern && !PATTERNS_V12180[out.pattern]) errs.push('Choose a schedule: Daily, Mon-Wed-Fri, Tue-Thu-Sat, Weekend or Flexible.');
  if (out.mode && !MODES_V12180.includes(out.mode)) errs.push('Mode must be Offline, Online or Hybrid.');
  if (out.meetUrl && !/^https:\/\//i.test(out.meetUrl)) errs.push('The class link must start with https://');
  if (out.sessionsTarget !== undefined && !(out.sessionsTarget >= 1 && out.sessionsTarget <= 500)) errs.push('Sessions must be 1–500.');
  if (out.capacity !== undefined && !(out.capacity >= 1 && out.capacity <= 200)) errs.push('Capacity must be 1–200.');
  if (out.startDate && out.endDate && out.endDate < out.startDate) errs.push('End date is before the start date.');
  if (out.startTime && out.endTime && out.endTime <= out.startTime) errs.push('End time is before the start time.');
  return { ok: errs.length === 0, errors: errs, value: out };
}

/** Pure: faculty clash = same faculty, overlapping time on a shared weekday, both active. A warning, never a block. */
function facultyClashesV12180(candidate, batches) {
  const fe = cleanLow(candidate.facultyEmail); const fn = cleanLow(candidate.facultyName);
  if ((!fe && !fn) || !candidate.startTime) return [];
  const days = new Set(PATTERN_DAYS_V12180[candidate.pattern || 'DAILY'] || []);
  const end = candidate.endTime || candidate.startTime;
  return (batches || []).filter((b) => {
    if (b.batch_id === candidate.batchId || b.status !== 'ACTIVE') return false;
    const same = fe ? cleanLow(b.faculty_email) === fe : cleanLow(b.faculty_name) === fn;
    if (!same || !b.start_time) return false;
    if (!(PATTERN_DAYS_V12180[b.schedule_pattern || 'DAILY'] || []).some((d) => days.has(d))) return false;
    const bEnd = b.end_time || b.start_time;
    return candidate.startTime < bEnd && b.start_time < end || candidate.startTime === b.start_time;
  }).map((b) => ({ batchId: b.batch_id, code: b.batch_code || b.batch_id, time: `${b.start_time}${b.end_time ? '–' + b.end_time : ''}` }));
}

/** Pure: sessions expected by `today` for a schedule (class days from start, capped at the target). */
function expectedSessionsV12180(pattern, startDate, today, target) {
  const s = ymd(startDate); const t = ymd(today);
  if (!s || !t || t < s) return 0;
  const days = new Set(PATTERN_DAYS_V12180[pattern || 'DAILY'] || PATTERN_DAYS_V12180.DAILY);
  let n = 0; const end = Date.parse(t + 'T00:00:00Z');
  for (let d = Date.parse(s + 'T00:00:00Z'); d <= end && n < 2000; d += 86400000) if (days.has(new Date(d).getUTCDay())) n++;
  return target ? Math.min(n, target) : n;
}

/** Pure: On Track / Lagging / Overdue. */
function paceStatusV12180(b, sessionsDone, today) {
  const t = ymd(today) || todayIstV12180();
  const target = Number(b.sessions_target || b.sessionsTarget) || DEFAULT_SESSIONS_V12180;
  const end = b.end_date ? dstrV12180(b.end_date) : ymd(b.endDate);
  if (sessionsDone >= target) return 'Done';
  if (end && t > end) return 'Overdue';
  const exp = expectedSessionsV12180(b.schedule_pattern || b.pattern, b.start_date ? dstrV12180(b.start_date) : b.startDate, t, target);
  if (!exp) return 'Not started';
  return sessionsDone >= Math.floor(exp * 0.9) ? 'On Track' : 'Lagging';
}

/** Pure: per-student stats from that student's marks (oldest → newest). */
function studentStatsV12180(marks) {
  const list = (marks || []).slice().sort((a, b) => (a.date < b.date ? -1 : 1));
  const counted = list.filter((m) => MARKS_V12180.includes(m.status));
  const present = counted.filter((m) => m.status === 'P' || m.status === 'L').length;
  let consecutiveAbsences = 0;
  for (let i = counted.length - 1; i >= 0 && counted[i].status === 'A'; i--) consecutiveAbsences++;
  const last = counted.filter((m) => m.status !== 'A').pop();
  const pct = counted.length ? Math.round((present / counted.length) * 100) : null;
  return {
    sessions: counted.length, present, attendancePct: pct, lastAttended: last ? last.date : '', consecutiveAbsences,
    irregular: consecutiveAbsences >= IRREGULAR_ABSENCES_V12180, lowAttendance: pct !== null && pct < LOW_ATTENDANCE_PCT_V12180
  };
}

/** Pure: read-only fee advisory + certificate wording. Never blocks anything here. */
function feeAdvisoryV12180(f) {
  if (!f) return null;
  const paid = Number(f.canonical_fees_paid != null ? f.canonical_fees_paid : f.paid) || 0;
  const total = Number(f.canonical_total_fee != null ? f.canonical_total_fee : f.total) || 0;
  const due = Math.max(0, Math.round(Number(f.canonical_balance_due != null ? f.canonical_balance_due : f.due) || 0));
  const paidPct = total > 0 ? Math.round((paid / total) * 100) : null;
  return {
    paidPct, dueRs: due, amber: paid <= FEE_ADVISORY_PAID_RS_V12180 && (paidPct === null || paidPct < 50),
    certificate: due === 0 ? 'Eligible for Certificate' : `Clear ₹${due.toLocaleString('en-IN')} Due Before Certificate`
  };
}

/** Pure: can `role` change an existing mark for `date`? */
function canChangeMarkV12180(caps, date, today) {
  if (!caps || !caps.rollCall) return { ok: false, code: 'ROLLCALL_FORBIDDEN_V12180' };
  if (date === today) return { ok: true };
  if (caps.correctPast) return { ok: true, needsReason: true };
  if (!FACULTY_EDIT_TODAY_ONLY_V12180) return { ok: true, needsReason: true };
  return { ok: false, code: 'ATT_CORRECTION_NEEDS_MANAGER_V12180' };
}

function waLinkV12180(mobile, studentName, batchCode, absences) {
  const m = cleanStr(mobile).replace(/\D/g, '').slice(-10);
  if (m.length !== 10) return '';
  const text = `Namaste ${cleanStr(studentName).split(' ')[0] || ''}, we missed you in class (${batchCode}) for ${absences} days. Is everything okay? Please join the next class or call your branch. — Samyak`;
  return `https://wa.me/91${m}?text=${encodeURIComponent(text)}`;
}

// ------------------------------------------------------------------ schema
const SCHEMA_SQL_V12180 = [
  `ALTER TABLE student_batches_v12163 ADD COLUMN IF NOT EXISTS batch_code TEXT`,
  `ALTER TABLE student_batches_v12163 ADD COLUMN IF NOT EXISTS faculty_email TEXT`,
  `ALTER TABLE student_batches_v12163 ADD COLUMN IF NOT EXISTS faculty_staff_code TEXT`,
  `ALTER TABLE student_batches_v12163 ADD COLUMN IF NOT EXISTS schedule_pattern TEXT`,
  `ALTER TABLE student_batches_v12163 ADD COLUMN IF NOT EXISTS start_time TEXT`,
  `ALTER TABLE student_batches_v12163 ADD COLUMN IF NOT EXISTS end_time TEXT`,
  `ALTER TABLE student_batches_v12163 ADD COLUMN IF NOT EXISTS meet_url TEXT`,
  `ALTER TABLE student_batches_v12163 ADD COLUMN IF NOT EXISTS sessions_target INTEGER`,
  `ALTER TABLE student_batches_v12163 ADD COLUMN IF NOT EXISTS module_subject TEXT`,
  `ALTER TABLE student_batches_v12163 ADD COLUMN IF NOT EXISTS sessions_done INTEGER NOT NULL DEFAULT 0`,
  `ALTER TABLE student_batches_v12163 ADD COLUMN IF NOT EXISTS avg_attendance_pct NUMERIC(5,1)`,
  `ALTER TABLE student_batches_v12163 ADD COLUMN IF NOT EXISTS pace_status TEXT`,
  `ALTER TABLE student_batches_v12163 ADD COLUMN IF NOT EXISTS student_status_json JSONB NOT NULL DEFAULT '{}'::jsonb`,
  `ALTER TABLE student_batches_v12163 ADD COLUMN IF NOT EXISTS closed_at TIMESTAMPTZ`,
  `CREATE UNIQUE INDEX IF NOT EXISTS student_batches_v12163_code_active ON student_batches_v12163 (UPPER(batch_code)) WHERE batch_code IS NOT NULL AND status IN ('ACTIVE', 'PAUSED')`,
  `CREATE TABLE IF NOT EXISTS ${T_ATT} (
     batch_id TEXT NOT NULL, enrollment_id TEXT NOT NULL, att_date DATE NOT NULL,
     status TEXT NOT NULL CHECK (status IN ('P', 'A', 'L')), remark TEXT,
     marked_by TEXT NOT NULL, marked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_by TEXT, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
     PRIMARY KEY (batch_id, enrollment_id, att_date))`,
  `CREATE INDEX IF NOT EXISTS ${T_ATT}_eid ON ${T_ATT} (enrollment_id, att_date)`,
  `CREATE TABLE IF NOT EXISTS ${T_DIARY} (
     batch_id TEXT NOT NULL, diary_date DATE NOT NULL, topic TEXT NOT NULL CHECK (length(btrim(topic)) > 0), homework_url TEXT,
     present_count INTEGER NOT NULL DEFAULT 0, absent_count INTEGER NOT NULL DEFAULT 0, late_count INTEGER NOT NULL DEFAULT 0,
     backdated_days INTEGER NOT NULL DEFAULT 0, flagged BOOLEAN NOT NULL DEFAULT FALSE,
     marked_by TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_by TEXT, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
     PRIMARY KEY (batch_id, diary_date))`,
  `CREATE TABLE IF NOT EXISTS ${T_AUDIT} (
     audit_id BIGSERIAL PRIMARY KEY, batch_id TEXT NOT NULL, enrollment_id TEXT, att_date DATE, action TEXT NOT NULL,
     old_value TEXT, new_value TEXT, reason TEXT, actor_email TEXT NOT NULL, actor_role TEXT, at TIMESTAMPTZ NOT NULL DEFAULT NOW())`,
  `CREATE INDEX IF NOT EXISTS ${T_AUDIT}_batch ON ${T_AUDIT} (batch_id, at DESC)`,
  `CREATE OR REPLACE FUNCTION ${T_AUDIT}_append_only() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION '${T_AUDIT} is append-only'; END $$`,
  `DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = '${T_AUDIT}_no_change') THEN
     CREATE TRIGGER ${T_AUDIT}_no_change BEFORE UPDATE OR DELETE ON ${T_AUDIT} FOR EACH ROW EXECUTE FUNCTION ${T_AUDIT}_append_only(); END IF; END $$`
];
const STATE_V12180 = { schemaReady: false, schemaError: '', schemaTriedAt: 0, staff: null, staffAt: 0 };

async function ensureSchemaV12180(pool) {
  if (STATE_V12180.schemaReady) return true;
  if (STATE_V12180.schemaTriedAt && Date.now() - STATE_V12180.schemaTriedAt < 60000) return false;
  STATE_V12180.schemaTriedAt = Date.now();
  try {
    const base = (await pool.query(`SELECT to_regclass('public.student_batches_v12163') IS NOT NULL AS ok`)).rows[0];
    if (!base || !base.ok) { STATE_V12180.schemaError = 'BASE_TABLE_MISSING'; return false; }
    // Already in place (migration applied)? Then run no DDL at all — read-only copies (the release robot) work too.
    const have = (await pool.query(`SELECT to_regclass('public.${T_ATT}') IS NOT NULL AND to_regclass('public.${T_DIARY}') IS NOT NULL AND to_regclass('public.${T_AUDIT}') IS NOT NULL
        AND EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'student_batches_v12163' AND column_name = 'closed_at')
        AND EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = '${T_AUDIT}_no_change') AS ok`)).rows[0];
    if (have && have.ok) { STATE_V12180.schemaReady = true; STATE_V12180.schemaError = ''; return true; }
    for (const s of SCHEMA_SQL_V12180) await pool.query(s);
    STATE_V12180.schemaReady = true; STATE_V12180.schemaError = '';
    return true;
  } catch (e) { STATE_V12180.schemaError = cleanStr(e && e.message).slice(0, 160); return false; }
}

async function staffDirectoryV12180(pool) {
  if (STATE_V12180.staff && Date.now() - STATE_V12180.staffAt < 300000) return STATE_V12180.staff;
  const r = await pool.query(`/*q:v12180-staff*/ SELECT LOWER(s.email) AS email, s.full_name, s.role, s.emp_code, s.branch_code,
         COALESCE(NULLIF(TRIM(b.canonical_branch), ''), b.branch_name) AS branch
       FROM staff_users s LEFT JOIN branches b ON b.branch_code = s.branch_code
      WHERE s.is_active AND s.email LIKE '%@%'`).catch(() => ({ rows: [] }));
  const byEmail = new Map();
  for (const x of r.rows || []) { if (!byEmail.has(x.email)) byEmail.set(x.email, x); }
  STATE_V12180.staff = { byEmail, rows: r.rows || [] }; STATE_V12180.staffAt = Date.now();
  return STATE_V12180.staff;
}

async function audit(pool, batchId, e) {
  await pool.query(`INSERT INTO ${T_AUDIT} (batch_id, enrollment_id, att_date, action, old_value, new_value, reason, actor_email, actor_role)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
  [batchId, e.eid || null, e.date || null, e.action, e.old == null ? null : String(e.old).slice(0, 2000), e.new == null ? null : String(e.new).slice(0, 2000), e.reason || null, e.actor, e.role || null]);
}

function rowOutV12180(r, extra) {
  const st = Array.isArray(r.students_json) ? r.students_json : [];
  const ss = (r.student_status_json && typeof r.student_status_json === 'object') ? r.student_status_json : {};
  const active = st.filter((e) => !ss[e] || ss[e].status === 'ACTIVE' || ss[e].status === 'PAUSED');
  const d = dstrV12180;
  return Object.assign({
    batchId: r.batch_id, code: r.batch_code || r.batch_id, branch: r.branch, courseName: r.course_name, moduleSubject: r.module_subject || '',
    facultyName: r.faculty_name || '', facultyEmail: r.faculty_email || '', pattern: r.schedule_pattern || 'DAILY',
    patternLabel: PATTERNS_V12180[r.schedule_pattern || 'DAILY'] || '', startTime: r.start_time || '', endTime: r.end_time || '',
    slotLabel: r.slot_label || '', mode: r.mode, meetUrl: r.meet_url || '', startDate: d(r.start_date), endDate: d(r.end_date),
    sessionsTarget: r.sessions_target || DEFAULT_SESSIONS_V12180, sessionsDone: r.sessions_done || 0,
    avgAttendancePct: r.avg_attendance_pct == null ? null : Number(r.avg_attendance_pct), paceStatus: r.pace_status || '',
    capacity: r.capacity, status: r.status, students: st, studentStatus: ss, enrolledCount: active.length, notes: r.notes || '',
    createdBy: cleanStr(r.created_by).split('@')[0], updatedAt: r.updated_at
  }, extra || {});
}

async function studentsAtBranchV12180(pool, branch, eids) {
  const ids = Array.from(new Set((eids || []).map(normEid).filter(Boolean))).slice(0, 200);
  if (!ids.length) return { ok: true, ids: [], missing: [], otherBranch: [], rows: [] };
  const r = await pool.query(`/*q:v12180-students*/ SELECT UPPER(REGEXP_REPLACE(a.enrollment_id, '\\s+', '', 'g')) AS eid, a.student_name, a.course_name, a.faculty_name,
         COALESCE(NULLIF(TRIM(b.canonical_branch), ''), b.branch_name) AS branch
       FROM admissions a LEFT JOIN branches b ON b.branch_code = a.branch_code
      WHERE UPPER(REGEXP_REPLACE(a.enrollment_id, '\\s+', '', 'g')) = ANY($1)`, [ids]);
  const found = new Map(r.rows.map((x) => [x.eid, x]));
  const bk = branchMaster.keyOfV12163(branch);
  return {
    ids, rows: r.rows,
    missing: ids.filter((i) => !found.has(i)),
    otherBranch: ids.filter((i) => found.has(i) && branchMaster.keyOfV12163(found.get(i).branch) !== bk),
    get ok() { return !this.missing.length && !this.otherBranch.length; }
  };
}

async function recalcBatchV12180(pool, batch) {
  const a = (await pool.query(`/*q:v12180-recalc*/ SELECT COUNT(DISTINCT att_date)::int AS sessions,
        COUNT(*) FILTER (WHERE status IN ('P', 'L'))::int AS present, COUNT(*)::int AS marks
      FROM ${T_ATT} WHERE batch_id = $1`, [batch.batch_id])).rows[0] || {};
  const done = Number(a.sessions) || 0;
  const avg = a.marks ? Math.round((a.present / a.marks) * 1000) / 10 : null;
  const pace = paceStatusV12180(batch, done, todayIstV12180());
  await pool.query(`UPDATE student_batches_v12163 SET sessions_done = $2, avg_attendance_pct = $3, pace_status = $4 WHERE batch_id = $1`, [batch.batch_id, done, avg, pace]);
  return { sessionsDone: done, avgAttendancePct: avg, paceStatus: pace };
}

// ------------------------------------------------------------------ routes
function mountBatchManagementRoutesV12180(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const v44 = require('./samyak_v12144_mega_release_engine');

  const ctx = async (req, res, need) => {
    res.setHeader('Cache-Control', 'no-store');
    let v = null; let raw = null;
    try { v = v44.resolveViewerV12144(req, deps); } catch (_e) { v = null; }
    if (!v) { res.status(401).json({ ok: false, code: 'AUTH_REQUIRED_V12180', error: 'Sign in required.' }); return null; }
    try { raw = deps.samyakV700 && deps.samyakV700.classifyViewerAccessV700(v.email, '', v.realEmail); } catch (_e) { raw = null; }
    if (raw) { v.isArpita = Boolean(raw.isArpita); v.isMamta = Boolean(raw.isMamta); }
    const pool = getPool();
    if (!pool) { res.status(503).json({ ok: false, error: 'Database unavailable.' }); return null; }
    const staff = await staffDirectoryV12180(pool);
    const me = staff.byEmail.get(cleanLow(v.email)) || {};
    const role = batchRoleV12180(v, `${(raw && raw.role) || ''} ${me.role || ''}`);
    const caps = capsV12180(role.kind);
    if (!caps.allowed) { res.status(403).json({ ok: false, code: 'BATCHES_FORBIDDEN_V12180', error: role.kind === 'partner' ? 'Batches are managed by the Samyak team.' : 'Batch Management is for the academic team.' }); return null; }
    if (need && !caps[need]) { res.status(403).json({ ok: false, code: `BATCH_${need.toUpperCase()}_FORBIDDEN_V12180`, error: need === 'create' && caps.createMode === 'counselor' ? 'Only branch counselors create batches now.' : 'Your role cannot do this.' }); return null; }
    if (!(await ensureSchemaV12180(pool))) { res.status(409).json({ ok: false, code: 'BATCHES_NOT_READY_V12180', error: 'Batch Management turns on after the release data step.' }); return null; }
    const viewer = Object.assign({}, v, { allowedBranches: (v.allowedBranches || []).concat(me.branch ? [me.branch] : []) });
    const scope = B63.batchScopeV12163(viewer);
    const meInfo = { email: cleanLow(v.email), staffName: me.full_name || (raw && raw.displayName) || '', fullName: me.full_name || '', empCode: me.emp_code || '' };
    return { v, pool, role: role.kind, caps, scope, me: meInfo };
  };
  const inScope = (c, b) => B63.canManageBranchV12163(c.scope, b.branch) && (!c.caps.onlyOwnBatches || isAssignedFacultyV12180(b, c.me) || cleanLow(b.created_by) === c.me.email);
  const loadBatch = async (c, res, id) => {
    const b = (await c.pool.query(`SELECT * FROM student_batches_v12163 WHERE batch_id = $1 OR UPPER(batch_code) = UPPER($1) LIMIT 1`, [cleanStr(id)])).rows[0];
    if (!b) { res.status(404).json({ ok: false, error: 'Batch not found.' }); return null; }
    if (!inScope(c, b)) { res.status(403).json({ ok: false, code: 'BATCH_SCOPE_FORBIDDEN_V12180', error: 'This batch is outside your branches.' }); return null; }
    return b;
  };
  const err = (res, e) => res.status(500).json({ ok: false, error: cleanStr(e && e.message).slice(0, 200) || 'Something went wrong.' });

  // List + KPIs + filters + search
  app.get('/api/v12180/batches', async (req, res) => {
    const c = await ctx(req, res); if (!c) return;
    try {
      const all = (await c.pool.query(`/*q:v12180-list*/ SELECT /* samyak:heavy-read */ * FROM student_batches_v12163 ORDER BY (status = 'ACTIVE') DESC, updated_at DESC LIMIT 3000`)).rows;
      let rows = all.filter((b) => inScope(c, b));
      const today = todayIstV12180();
      const ids = rows.map((b) => b.batch_id);
      const done = ids.length ? new Set((await c.pool.query(`SELECT batch_id FROM ${T_DIARY} WHERE diary_date = $1 AND batch_id = ANY($2)`, [today, ids])).rows.map((x) => x.batch_id)) : new Set();
      const irr = ids.length ? (await c.pool.query(`/*q:v12180-irr*/ WITH m AS (SELECT batch_id, enrollment_id, status, ROW_NUMBER() OVER (PARTITION BY batch_id, enrollment_id ORDER BY att_date DESC) AS rn FROM ${T_ATT} WHERE batch_id = ANY($1))
           SELECT batch_id, enrollment_id FROM m WHERE rn <= $2 GROUP BY 1, 2 HAVING COUNT(*) = $2 AND BOOL_AND(status = 'A')`, [ids, IRREGULAR_ABSENCES_V12180])).rows : [];
      const irrBy = {}; for (const x of irr) (irrBy[x.batch_id] = irrBy[x.batch_id] || []).push(x.enrollment_id);
      const q = cleanLow(req.query.q); const f = req.query || {};
      let out = rows.map((b) => rowOutV12180(b, { rollCallToday: done.has(b.batch_id), irregular: irrBy[b.batch_id] || [], mine: isAssignedFacultyV12180(b, c.me) }));
      if (f.status) out = out.filter((x) => x.status === cleanStr(f.status).toUpperCase());
      if (f.branch) out = out.filter((x) => branchMaster.keyOfV12163(x.branch) === branchMaster.keyOfV12163(f.branch));
      if (f.course) out = out.filter((x) => cleanLow(x.courseName) === cleanLow(f.course));
      if (f.faculty) out = out.filter((x) => cleanLow(x.facultyEmail || x.facultyName) === cleanLow(f.faculty));
      if (f.mode) out = out.filter((x) => x.mode === cleanStr(f.mode).toUpperCase());
      if (f.pace) out = out.filter((x) => cleanLow(x.paceStatus) === cleanLow(f.pace));
      if (f.rollcall === 'pending') out = out.filter((x) => x.status === 'ACTIVE' && !x.rollCallToday);
      if (f.rollcall === 'done') out = out.filter((x) => x.rollCallToday);
      if (q) out = out.filter((x) => `${x.code} ${x.batchId} ${x.courseName} ${x.facultyName} ${x.branch} ${x.students.join(' ')}`.toLowerCase().includes(q));
      const active = rows.filter((b) => b.status === 'ACTIVE');
      const kpi = {
        activeBatches: active.length,
        studentsInBatches: new Set(active.flatMap((b) => (Array.isArray(b.students_json) ? b.students_json : []))).size,
        rollCallsDone: active.filter((b) => done.has(b.batch_id)).length,
        rollCallsPending: active.filter((b) => !done.has(b.batch_id)).length,
        irregular: irr.length
      };
      const branches = branchMaster.LIVE_V12163.canonicalRows.filter((x) => x.status === 'ACTIVE' && B63.canManageBranchV12163(c.scope, x.canonical)).map((x) => x.canonical);
      return res.json({ ok: true, version: VER_V12180_BM, role: c.role, caps: c.caps, today, kpi, branches: Array.from(new Set(branches)).sort(),
        patterns: PATTERNS_V12180, modes: MODES_V12180, lowAttendancePct: LOW_ATTENDANCE_PCT_V12180, batches: out });
    } catch (e) { return err(res, e); }
  });

  // Wizard helpers: faculty, courses, suggested code, unbatched students
  app.get('/api/v12180/batches/options', async (req, res) => {
    const c = await ctx(req, res); if (!c) return;
    try {
      const branch = cleanStr(req.query.branch);
      if (branch && !B63.canManageBranchV12163(c.scope, branch)) return res.status(403).json({ ok: false, code: 'BATCH_BRANCH_FORBIDDEN_V12180', error: 'You cannot use this branch.' });
      const staff = await staffDirectoryV12180(c.pool);
      const bk = branchMaster.keyOfV12163(branch);
      const faculty = staff.rows.filter((s) => /faculty|trainer|teacher/i.test(s.role || ''))
        .map((s) => ({ email: s.email, name: s.full_name, branch: s.branch || '', here: Boolean(bk) && branchMaster.keyOfV12163(s.branch) === bk }))
        .sort((a, b) => (a.here === b.here ? cleanStr(a.name).localeCompare(cleanStr(b.name)) : a.here ? -1 : 1));
      const courses = branch ? (await c.pool.query(`/*q:v12180-courses*/ SELECT a.course_name, COUNT(*)::int AS n FROM admissions a LEFT JOIN branches b ON b.branch_code = a.branch_code
           WHERE a.status = 'ACTIVE' AND COALESCE(NULLIF(TRIM(b.canonical_branch), ''), b.branch_name) = $1 AND COALESCE(a.course_name, '') <> ''
           GROUP BY 1 ORDER BY 2 DESC LIMIT 150`, [branch])).rows.map((x) => x.course_name) : [];
      const used = (await c.pool.query(`SELECT batch_code FROM student_batches_v12163 WHERE batch_code IS NOT NULL`)).rows.map((x) => x.batch_code);
      return res.json({ ok: true, faculty: c.caps.onlyOwnBatches ? faculty.filter((x) => x.email === c.me.email).concat(faculty.filter((x) => x.email !== c.me.email)) : faculty,
        courses, suggestedCode: branch ? suggestCodeV12180(branch, ymd(req.query.startDate), used) : '', patterns: PATTERNS_V12180, modes: MODES_V12180, defaultSessions: DEFAULT_SESSIONS_V12180 });
    } catch (e) { return err(res, e); }
  });

  app.get('/api/v12180/batches/unbatched', async (req, res) => {
    const c = await ctx(req, res); if (!c) return;
    try {
      const inBatch = new Set((await c.pool.query(`SELECT jsonb_array_elements_text(students_json) AS e FROM student_batches_v12163 WHERE status IN ('ACTIVE', 'PAUSED')`)).rows.map((x) => normEid(x.e)));
      const branch = cleanStr(req.query.branch);
      if (branch && !B63.canManageBranchV12163(c.scope, branch)) return res.status(403).json({ ok: false, code: 'BATCH_BRANCH_FORBIDDEN_V12180', error: 'You cannot use this branch.' });
      const r = await c.pool.query(`/*q:v12180-unbatched*/ SELECT /* samyak:heavy-read */ UPPER(REGEXP_REPLACE(a.enrollment_id, '\\s+', '', 'g')) AS eid, a.student_name, a.course_name, a.admission_date,
           COALESCE(NULLIF(TRIM(b.canonical_branch), ''), b.branch_name) AS branch, f.canonical_fees_paid, f.canonical_total_fee, f.canonical_balance_due
         FROM admissions a LEFT JOIN branches b ON b.branch_code = a.branch_code
         LEFT JOIN v_canonical_student_fee_ledger f ON f.enrollment_id = a.enrollment_id
        WHERE a.status = 'ACTIVE' AND a.actual_course_over_date IS NULL AND a.certificate_issued_date IS NULL
          AND COALESCE(a.admission_date, a.created_at::date) >= (CURRENT_DATE - INTERVAL '12 months')
          ${branch ? `AND COALESCE(NULLIF(TRIM(b.canonical_branch), ''), b.branch_name) = $1` : ''}
        ORDER BY a.admission_date DESC NULLS LAST LIMIT 3000`, branch ? [branch] : []);
      const out = r.rows.filter((x) => !inBatch.has(x.eid) && B63.canManageBranchV12163(c.scope, x.branch)).slice(0, 800).map((x) => Object.assign(
        { enrollmentId: x.eid, name: x.student_name, course: x.course_name, branch: x.branch, admissionDate: dstrV12180(x.admission_date) },
        c.caps.seeFees ? { fee: feeAdvisoryV12180(x) } : {}));
      return res.json({ ok: true, count: out.length, students: out });
    } catch (e) { return err(res, e); }
  });

  // Create
  app.post('/api/v12180/batches', async (req, res) => {
    const c = await ctx(req, res, 'create'); if (!c) return;
    try {
      const body = req.body || {};
      const val = validateBatchV12180(body, false);
      if (!val.ok) return res.status(400).json({ ok: false, error: val.errors.join(' ') });
      const x = val.value;
      if (!B63.canManageBranchV12163(c.scope, x.branch)) return res.status(403).json({ ok: false, code: 'BATCH_BRANCH_FORBIDDEN_V12180', error: 'You cannot create batches for this branch.' });
      if (c.caps.onlyOwnBatches && !x.facultyEmail) { x.facultyEmail = c.me.email; x.facultyName = x.facultyName || c.me.staffName; }
      const staff = await staffDirectoryV12180(c.pool);
      if (x.facultyEmail) { const s = staff.byEmail.get(x.facultyEmail); if (!s) return res.status(400).json({ ok: false, error: 'Choose the faculty from the list.' }); x.facultyName = s.full_name || x.facultyName; x.facultyCode = s.emp_code || ''; }
      const chk = await studentsAtBranchV12180(c.pool, x.branch, body.students);
      if (!chk.ok) return res.status(400).json({ ok: false, error: `${chk.missing.length ? `Not found: ${chk.missing.join(', ')}. ` : ''}${chk.otherBranch.length ? `Enrolled at another branch: ${chk.otherBranch.join(', ')}.` : ''}`.trim() });
      if (x.capacity && chk.ids.length > x.capacity) return res.status(400).json({ ok: false, error: `More students than the capacity (${x.capacity}).` });
      const existing = (await c.pool.query(`SELECT batch_id, batch_code, faculty_email, faculty_name, start_time, end_time, schedule_pattern, status FROM student_batches_v12163`)).rows;
      const clashes = facultyClashesV12180(x, existing);
      let code = cleanStr(body.code).toUpperCase();
      const used = existing.filter((b) => ['ACTIVE', 'PAUSED'].includes(b.status)).map((b) => b.batch_code).concat(existing.map((b) => b.batch_id));
      if (!code || used.map((u) => cleanStr(u).toUpperCase()).includes(code)) code = suggestCodeV12180(x.branch, x.startDate, used);
      const slot = `${PATTERNS_V12180[x.pattern]} ${x.startTime}${x.endTime ? '–' + x.endTime : ''}`;
      const r = await c.pool.query(`INSERT INTO student_batches_v12163 (batch_id, batch_code, branch, course_name, module_subject, faculty_name, faculty_email, faculty_staff_code,
            slot_label, schedule_pattern, start_time, end_time, mode, meet_url, start_date, end_date, sessions_target, capacity, students_json, notes, created_by, updated_by)
          VALUES ($1, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18::jsonb, $19, $20, $20) RETURNING *`,
      [code, x.branch, x.courseName, x.moduleSubject || null, x.facultyName || null, x.facultyEmail || null, x.facultyCode || null, slot, x.pattern, x.startTime, x.endTime || null,
        x.mode || 'CLASSROOM', x.meetUrl || null, x.startDate, x.endDate || null, x.sessionsTarget || DEFAULT_SESSIONS_V12180, x.capacity || null, JSON.stringify(chk.ids), x.notes || null, c.me.email]);
      await audit(c.pool, code, { action: 'CREATE', new: JSON.stringify({ branch: x.branch, course: x.courseName, faculty: x.facultyEmail || x.facultyName, students: chk.ids.length }), actor: c.me.email, role: c.role });
      const filled = await afterAssignV12180(c, r.rows[0], chk.ids);
      return res.json({ ok: true, batch: rowOutV12180(r.rows[0]), warnings: clashes.length ? [`Faculty already teaches at this time: ${clashes.map((k) => `${k.code} (${k.time})`).join(', ')}. Saved anyway — overlapping batches are allowed.`] : [], mainFacultyFilled: filled.filled, tasksClosed: filled.closed });
    } catch (e) { return err(res, e); }
  });

  // Edit details / timing (faculty may edit their own batches)
  app.patch('/api/v12180/batches/:id', async (req, res) => {
    const c = await ctx(req, res, 'edit'); if (!c) return;
    try {
      const cur = await loadBatch(c, res, req.params.id); if (!cur) return;
      const val = validateBatchV12180(req.body || {}, true);
      if (!val.ok) return res.status(400).json({ ok: false, error: val.errors.join(' ') });
      const x = val.value;
      if (x.branch && !B63.canManageBranchV12163(c.scope, x.branch)) return res.status(403).json({ ok: false, code: 'BATCH_BRANCH_FORBIDDEN_V12180', error: 'You cannot move a batch to that branch.' });
      if (x.branch && branchMaster.keyOfV12163(x.branch) !== branchMaster.keyOfV12163(cur.branch) && (cur.students_json || []).length) return res.status(400).json({ ok: false, error: 'Move the students first: a batch with students cannot change branch.' });
      if (x.facultyEmail) { const s = (await staffDirectoryV12180(c.pool)).byEmail.get(x.facultyEmail); if (!s) return res.status(400).json({ ok: false, error: 'Choose the faculty from the list.' }); x.facultyName = s.full_name || x.facultyName; x.facultyCode = s.emp_code || ''; }
      const merged = { batchId: cur.batch_id, facultyEmail: x.facultyEmail || cur.faculty_email, facultyName: x.facultyName || cur.faculty_name, pattern: x.pattern || cur.schedule_pattern, startTime: x.startTime || cur.start_time, endTime: x.endTime || cur.end_time };
      const existing = (await c.pool.query(`SELECT batch_id, batch_code, faculty_email, faculty_name, start_time, end_time, schedule_pattern, status FROM student_batches_v12163`)).rows;
      const clashes = facultyClashesV12180(merged, existing);
      const slot = (x.pattern || x.startTime || x.endTime) ? `${PATTERNS_V12180[merged.pattern || 'DAILY']} ${merged.startTime || ''}${merged.endTime ? '–' + merged.endTime : ''}`.trim() : null;
      const r = await c.pool.query(`UPDATE student_batches_v12163 SET
          branch = COALESCE($2, branch), course_name = COALESCE($3, course_name), module_subject = COALESCE($4, module_subject),
          faculty_name = COALESCE($5, faculty_name), faculty_email = COALESCE($6, faculty_email), faculty_staff_code = COALESCE($7, faculty_staff_code),
          schedule_pattern = COALESCE($8, schedule_pattern), start_time = COALESCE($9, start_time), end_time = COALESCE($10, end_time), slot_label = COALESCE($11, slot_label),
          mode = COALESCE($12, mode), meet_url = COALESCE($13, meet_url), start_date = COALESCE($14::date, start_date), end_date = COALESCE($15::date, end_date),
          sessions_target = COALESCE($16, sessions_target), capacity = COALESCE($17, capacity), notes = COALESCE($18, notes), updated_by = $19, updated_at = NOW()
        WHERE batch_id = $1 RETURNING *`,
      [cur.batch_id, x.branch || null, x.courseName || null, x.moduleSubject !== undefined ? x.moduleSubject : null, x.facultyName || null, x.facultyEmail || null, x.facultyCode || null,
        x.pattern || null, x.startTime || null, x.endTime || null, slot, x.mode || null, x.meetUrl !== undefined ? x.meetUrl : null, x.startDate || null, x.endDate || null,
        x.sessionsTarget || null, x.capacity || null, x.notes !== undefined ? x.notes : null, c.me.email]);
      await audit(c.pool, cur.batch_id, { action: 'EDIT', old: JSON.stringify(pick(cur, Object.keys(x))), new: JSON.stringify(x), actor: c.me.email, role: c.role });
      return res.json({ ok: true, batch: rowOutV12180(r.rows[0]), warnings: clashes.length ? [`Faculty already teaches at this time: ${clashes.map((k) => `${k.code} (${k.time})`).join(', ')}. Saved anyway.`] : [] });
    } catch (e) { return err(res, e); }
  });

  // Students: add / transfer / pause / resume / complete
  app.post('/api/v12180/batches/:id/students', async (req, res) => {
    const c = await ctx(req, res, 'edit'); if (!c) return;
    try {
      const cur = await loadBatch(c, res, req.params.id); if (!cur) return;
      const b = req.body || {}; const action = cleanStr(b.action).toUpperCase(); const eids = (Array.isArray(b.students) ? b.students : [b.student]).map(normEid).filter(Boolean);
      if (!eids.length) return res.status(400).json({ ok: false, error: 'Choose at least one student.' });
      if (!['ACTIVE', 'PAUSED'].includes(cur.status)) return res.status(400).json({ ok: false, error: 'This batch is closed.' });
      const students = Array.isArray(cur.students_json) ? cur.students_json.slice() : [];
      const ss = Object.assign({}, cur.student_status_json || {});
      const stamp = new Date().toISOString();
      if (action === 'ADD') {
        const chk = await studentsAtBranchV12180(c.pool, cur.branch, eids);
        if (!chk.ok) return res.status(400).json({ ok: false, error: `${chk.missing.length ? `Not found: ${chk.missing.join(', ')}. ` : ''}${chk.otherBranch.length ? `Enrolled at another branch: ${chk.otherBranch.join(', ')}.` : ''}`.trim() });
        for (const e of chk.ids) { if (!students.includes(e)) students.push(e); ss[e] = { status: 'ACTIVE', at: stamp, by: c.me.email }; }
        const activeCount = students.filter((e) => !ss[e] || ['ACTIVE', 'PAUSED'].includes(ss[e].status)).length;
        if (cur.capacity && activeCount > cur.capacity) return res.status(400).json({ ok: false, error: `This batch is full (${cur.capacity}).` });
      } else if (['PAUSE', 'RESUME', 'COMPLETE'].includes(action)) {
        for (const e of eids) { if (!students.includes(e)) return res.status(400).json({ ok: false, error: `${e} is not in this batch.` }); ss[e] = { status: action === 'PAUSE' ? 'PAUSED' : action === 'RESUME' ? 'ACTIVE' : 'COMPLETED', at: stamp, by: c.me.email, ...(action === 'COMPLETE' ? { coursePct: 100 } : {}) }; }
      } else if (action === 'TRANSFER') {
        const to = (await c.pool.query(`SELECT * FROM student_batches_v12163 WHERE batch_id = $1 OR UPPER(batch_code) = UPPER($1) LIMIT 1`, [cleanStr(b.toBatchId)])).rows[0];
        if (!to || to.batch_id === cur.batch_id) return res.status(400).json({ ok: false, error: 'Choose the batch to move to.' });
        if (!inScope(c, to) && !B63.canManageBranchV12163(c.scope, to.branch)) return res.status(403).json({ ok: false, code: 'BATCH_SCOPE_FORBIDDEN_V12180', error: 'That batch is outside your branches.' });
        if (branchMaster.keyOfV12163(to.branch) !== branchMaster.keyOfV12163(cur.branch)) return res.status(400).json({ ok: false, error: 'Students can move only to a batch of the same branch.' });
        const toStudents = Array.isArray(to.students_json) ? to.students_json.slice() : []; const toSs = Object.assign({}, to.student_status_json || {});
        for (const e of eids) { if (!students.includes(e)) return res.status(400).json({ ok: false, error: `${e} is not in this batch.` }); ss[e] = { status: 'TRANSFERRED', to: to.batch_id, at: stamp, by: c.me.email }; if (!toStudents.includes(e)) toStudents.push(e); toSs[e] = { status: 'ACTIVE', from: cur.batch_id, at: stamp, by: c.me.email }; }
        await c.pool.query(`UPDATE student_batches_v12163 SET students_json = $2::jsonb, student_status_json = $3::jsonb, updated_by = $4, updated_at = NOW() WHERE batch_id = $1`, [to.batch_id, JSON.stringify(toStudents), JSON.stringify(toSs), c.me.email]);
        await audit(c.pool, to.batch_id, { action: 'STUDENT_TRANSFER_IN', new: eids.join(','), old: cur.batch_id, actor: c.me.email, role: c.role });
      } else return res.status(400).json({ ok: false, error: 'Action must be add, transfer, pause, resume or complete.' });
      const r = await c.pool.query(`UPDATE student_batches_v12163 SET students_json = $2::jsonb, student_status_json = $3::jsonb, updated_by = $4, updated_at = NOW() WHERE batch_id = $1 RETURNING *`, [cur.batch_id, JSON.stringify(students), JSON.stringify(ss), c.me.email]);
      await audit(c.pool, cur.batch_id, { action: `STUDENT_${action}`, new: eids.join(','), actor: c.me.email, role: c.role, reason: cleanStr(b.reason) || null });
      const filled = action === 'ADD' ? await afterAssignV12180(c, r.rows[0], eids) : { filled: 0, closed: 0 };
      return res.json({ ok: true, batch: rowOutV12180(r.rows[0]), mainFacultyFilled: filled.filled, tasksClosed: filled.closed });
    } catch (e) { return err(res, e); }
  });

  // Unbatched → assign to a batch (also used from the Students row menu)
  app.post('/api/v12180/batches/assign', async (req, res) => {
    const c = await ctx(req, res, 'edit'); if (!c) return;
    try {
      const body = req.body || {};
      if (!cleanStr(body.batchId)) return res.status(400).json({ ok: false, error: 'Choose a batch.' });
      const cur = await loadBatch(c, res, body.batchId); if (!cur) return;
      if (!['ACTIVE', 'PAUSED'].includes(cur.status)) return res.status(400).json({ ok: false, error: 'This batch is closed.' });
      const eids = (Array.isArray(body.students) ? body.students : [body.student]).map(normEid).filter(Boolean);
      const chk = await studentsAtBranchV12180(c.pool, cur.branch, eids);
      if (!eids.length || !chk.ok) return res.status(400).json({ ok: false, error: !eids.length ? 'Choose a student.' : `${chk.missing.length ? `Not found: ${chk.missing.join(', ')}. ` : ''}${chk.otherBranch.length ? `Enrolled at another branch: ${chk.otherBranch.join(', ')}.` : ''}`.trim() });
      const students = Array.isArray(cur.students_json) ? cur.students_json.slice() : []; const ss = Object.assign({}, cur.student_status_json || {});
      for (const e of chk.ids) { if (!students.includes(e)) students.push(e); ss[e] = { status: 'ACTIVE', at: new Date().toISOString(), by: c.me.email }; }
      const r = await c.pool.query(`UPDATE student_batches_v12163 SET students_json = $2::jsonb, student_status_json = $3::jsonb, updated_by = $4, updated_at = NOW() WHERE batch_id = $1 RETURNING *`, [cur.batch_id, JSON.stringify(students), JSON.stringify(ss), c.me.email]);
      await audit(c.pool, cur.batch_id, { action: 'STUDENT_ADD', new: chk.ids.join(','), actor: c.me.email, role: c.role });
      const filled = await afterAssignV12180(c, r.rows[0], chk.ids);
      return res.json({ ok: true, batch: rowOutV12180(r.rows[0]), mainFacultyFilled: filled.filled, tasksClosed: filled.closed });
    } catch (e) { return err(res, e); }
  });

  // Close a batch (COMPLETED; CANCELLED when no class was ever held) + certificate wording per student
  app.post('/api/v12180/batches/:id/close', async (req, res) => {
    const c = await ctx(req, res, 'edit'); if (!c) return;
    try {
      const cur = await loadBatch(c, res, req.params.id); if (!cur) return;
      if (!['ACTIVE', 'PAUSED'].includes(cur.status)) return res.status(400).json({ ok: false, error: 'This batch is already closed.' });
      const sessions = (await c.pool.query(`SELECT COUNT(DISTINCT att_date)::int AS n FROM ${T_ATT} WHERE batch_id = $1`, [cur.batch_id])).rows[0].n;
      const status = sessions > 0 ? 'COMPLETED' : 'CANCELLED';
      const r = await c.pool.query(`UPDATE student_batches_v12163 SET status = $2, closed_at = NOW(), updated_by = $3, updated_at = NOW() WHERE batch_id = $1 RETURNING *`, [cur.batch_id, status, c.me.email]);
      await audit(c.pool, cur.batch_id, { action: 'CLOSE', old: cur.status, new: status, reason: cleanStr((req.body || {}).reason) || null, actor: c.me.email, role: c.role });
      let certificates = [];
      if (c.caps.seeFees) {
        const ids = (cur.students_json || []).map(normEid);
        const f = ids.length ? (await c.pool.query(`SELECT UPPER(REGEXP_REPLACE(enrollment_id, '\\s+', '', 'g')) AS eid, canonical_fees_paid, canonical_total_fee, canonical_balance_due FROM v_canonical_student_fee_ledger WHERE UPPER(REGEXP_REPLACE(enrollment_id, '\\s+', '', 'g')) = ANY($1)`, [ids])).rows : [];
        certificates = f.map((x) => ({ enrollmentId: x.eid, certificate: feeAdvisoryV12180(x).certificate }));
      }
      return res.json({ ok: true, batch: rowOutV12180(r.rows[0]), status, certificates, note: status === 'CANCELLED' ? 'No class was held, so the batch is closed as Cancelled (kept, not deleted).' : '' });
    } catch (e) { return err(res, e); }
  });

  // Roll-call: read a day
  app.get('/api/v12180/batches/:id/rollcall', async (req, res) => {
    const c = await ctx(req, res); if (!c) return;
    try {
      const b = await loadBatch(c, res, req.params.id); if (!b) return;
      const date = ymd(req.query.date) || todayIstV12180();
      const ss = b.student_status_json || {};
      const ids = (b.students_json || []).map(normEid).filter((e) => !ss[e] || ['ACTIVE', 'PAUSED', 'COMPLETED'].includes(ss[e].status));
      const [marks, hist, diary, names] = await Promise.all([
        c.pool.query(`SELECT enrollment_id, status, remark FROM ${T_ATT} WHERE batch_id = $1 AND att_date = $2`, [b.batch_id, date]),
        c.pool.query(`SELECT enrollment_id, to_char(att_date, 'YYYY-MM-DD') AS date, status FROM ${T_ATT} WHERE batch_id = $1 AND att_date <= $2`, [b.batch_id, date]),
        c.pool.query(`SELECT topic, homework_url, flagged, marked_by FROM ${T_DIARY} WHERE batch_id = $1 AND diary_date = $2`, [b.batch_id, date]),
        ids.length ? c.pool.query(`SELECT UPPER(REGEXP_REPLACE(a.enrollment_id, '\\s+', '', 'g')) AS eid, a.student_name, a.course_name, a.mobile_raw FROM admissions a WHERE UPPER(REGEXP_REPLACE(a.enrollment_id, '\\s+', '', 'g')) = ANY($1)`, [ids]) : { rows: [] }
      ]);
      const byE = new Map(marks.rows.map((m) => [normEid(m.enrollment_id), m]));
      const histBy = {}; for (const h of hist.rows) (histBy[normEid(h.enrollment_id)] = histBy[normEid(h.enrollment_id)] || []).push(h);
      const nameBy = new Map(names.rows.map((n) => [n.eid, n]));
      const today = todayIstV12180();
      const students = ids.map((e) => {
        const st = studentStatsV12180(histBy[e] || []); const n = nameBy.get(e) || {};
        return Object.assign({ enrollmentId: e, name: n.student_name || '', course: n.course_name || '', state: (ss[e] && ss[e].status) || 'ACTIVE', mark: (byE.get(e) || {}).status || '', remark: (byE.get(e) || {}).remark || '' }, st,
          c.caps.contact && st.irregular ? { whatsApp: waLinkV12180(n.mobile_raw, n.student_name, b.batch_code || b.batch_id, st.consecutiveAbsences), waTemplate: WA_TEMPLATE_V12180 } : {});
      });
      const change = canChangeMarkV12180(c.caps, date, today);
      return res.json({ ok: true, batch: rowOutV12180(b), date, today, backdatedDays: Math.max(0, daysBetween(date, today)), canMark: c.caps.rollCall && (byE.size === 0 || change.ok),
        canCorrect: c.caps.correctPast, needsReason: Boolean(change.needsReason && byE.size), diary: diary.rows[0] || null, students });
    } catch (e) { return err(res, e); }
  });

  // Roll-call: save a day (idempotent upsert per student per day)
  app.put('/api/v12180/batches/:id/rollcall', async (req, res) => {
    const c = await ctx(req, res, 'rollCall'); if (!c) return;
    try {
      const b = await loadBatch(c, res, req.params.id); if (!b) return;
      const body = req.body || {};
      const today = todayIstV12180();
      const date = ymd(body.date) || today;
      if (date > today) return res.status(400).json({ ok: false, error: 'Roll-call cannot be for a future day.' });
      if (!['ACTIVE', 'PAUSED'].includes(b.status) && !c.caps.correctPast) return res.status(400).json({ ok: false, error: 'This batch is closed. Ask the branch manager to correct its attendance.' });
      const topic = cleanStr(body.topic).slice(0, 400);
      if (!topic) return res.status(400).json({ ok: false, error: 'Write the topic covered today.' });
      const homework = cleanStr(body.homeworkUrl).slice(0, 400);
      if (homework && !/^https:\/\//i.test(homework)) return res.status(400).json({ ok: false, error: 'The homework link must start with https://' });
      const ss = b.student_status_json || {};
      const members = new Set((b.students_json || []).map(normEid).filter((e) => !ss[e] || ['ACTIVE', 'PAUSED', 'COMPLETED'].includes(ss[e].status)));
      const marks = (Array.isArray(body.marks) ? body.marks : []).map((m) => ({ eid: normEid(m.enrollmentId || m.eid), status: cleanStr(m.status).toUpperCase(), remark: cleanStr(m.remark).slice(0, 200) }));
      if (!marks.length) return res.status(400).json({ ok: false, error: 'Mark at least one student.' });
      for (const m of marks) {
        if (!members.has(m.eid)) return res.status(400).json({ ok: false, error: `${m.eid} is not in this batch.` });
        if (!MARKS_V12180.includes(m.status)) return res.status(400).json({ ok: false, error: 'Each mark must be P, A or L.' });
      }
      const prev = new Map((await c.pool.query(`SELECT enrollment_id, status, remark FROM ${T_ATT} WHERE batch_id = $1 AND att_date = $2`, [b.batch_id, date])).rows.map((x) => [normEid(x.enrollment_id), x]));
      const changes = marks.filter((m) => prev.has(m.eid) && (prev.get(m.eid).status !== m.status || cleanStr(prev.get(m.eid).remark) !== m.remark));
      const reason = cleanStr(body.reason).slice(0, 300);
      if (changes.length) {
        const can = canChangeMarkV12180(c.caps, date, today);
        if (!can.ok) return res.status(403).json({ ok: false, code: can.code, error: 'Only the branch manager can change an older roll-call.' });
        if (can.needsReason && !reason) return res.status(400).json({ ok: false, code: 'ATT_REASON_REQUIRED_V12180', error: 'Write why you are changing an older roll-call.' });
      }
      for (const m of marks) {
        await c.pool.query(`INSERT INTO ${T_ATT} (batch_id, enrollment_id, att_date, status, remark, marked_by, updated_by) VALUES ($1, $2, $3, $4, $5, $6, $6)
            ON CONFLICT (batch_id, enrollment_id, att_date) DO UPDATE SET status = EXCLUDED.status, remark = EXCLUDED.remark, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
        [b.batch_id, m.eid, date, m.status, m.remark || null, c.me.email]);
      }
      for (const m of changes) await audit(c.pool, b.batch_id, { eid: m.eid, date, action: date === today ? 'ATT_CHANGE_SAMEDAY' : 'ATT_CORRECT', old: prev.get(m.eid).status, new: m.status, reason: reason || null, actor: c.me.email, role: c.role });
      const backdated = Math.max(0, daysBetween(date, today));
      const flagged = backdated > BACKDATE_FLAG_DAYS_V12180;
      const cnt = (s) => marks.filter((m) => m.status === s).length;
      await c.pool.query(`INSERT INTO ${T_DIARY} (batch_id, diary_date, topic, homework_url, present_count, absent_count, late_count, backdated_days, flagged, marked_by, updated_by)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $10)
          ON CONFLICT (batch_id, diary_date) DO UPDATE SET topic = EXCLUDED.topic, homework_url = EXCLUDED.homework_url, present_count = EXCLUDED.present_count,
            absent_count = EXCLUDED.absent_count, late_count = EXCLUDED.late_count, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
      [b.batch_id, date, topic, homework || null, cnt('P'), cnt('A'), cnt('L'), backdated, flagged, c.me.email]);
      if (flagged) await audit(c.pool, b.batch_id, { date, action: 'ROLLCALL_BACKDATED', new: `${backdated} days back`, actor: c.me.email, role: c.role });
      const stats = await recalcBatchV12180(c.pool, b);
      const irregular = await irregularTasksV12180(c, b);
      return res.json({ ok: true, saved: marks.length, changed: changes.length, date, backdatedDays: backdated, flaggedForSubAdmins: flagged, batch: stats, irregularNew: irregular });
    } catch (e) { return err(res, e); }
  });

  // Attendance history (a batch, or one student) + the audit trail
  app.get('/api/v12180/batches/:id/history', async (req, res) => {
    const c = await ctx(req, res); if (!c) return;
    try {
      const b = await loadBatch(c, res, req.params.id); if (!b) return;
      const eid = normEid(req.query.student);
      const rows = (await c.pool.query(`SELECT enrollment_id, to_char(att_date, 'YYYY-MM-DD') AS date, status, remark, marked_by, updated_by FROM ${T_ATT}
          WHERE batch_id = $1 ${eid ? 'AND enrollment_id = $2' : ''} ORDER BY att_date DESC, enrollment_id LIMIT 5000`, eid ? [b.batch_id, eid] : [b.batch_id])).rows;
      const diary = (await c.pool.query(`SELECT to_char(diary_date, 'YYYY-MM-DD') AS date, topic, homework_url, present_count, absent_count, late_count, backdated_days, flagged, marked_by FROM ${T_DIARY} WHERE batch_id = $1 ORDER BY diary_date DESC LIMIT 400`, [b.batch_id])).rows;
      const trail = (await c.pool.query(`SELECT audit_id, enrollment_id, to_char(att_date, 'YYYY-MM-DD') AS date, action, old_value, new_value, reason, actor_email, actor_role, at FROM ${T_AUDIT} WHERE batch_id = $1 ORDER BY at DESC LIMIT 500`, [b.batch_id])).rows;
      const who = (e) => cleanStr(e).split('@')[0];
      return res.json({ ok: true, batch: rowOutV12180(b), canCorrect: c.caps.correctPast,
        attendance: rows.map((r) => ({ enrollmentId: r.enrollment_id, date: r.date, status: r.status, remark: r.remark || '', markedBy: who(r.marked_by), changedBy: who(r.updated_by) })),
        diary: diary.map((d) => Object.assign(d, { marked_by: who(d.marked_by) })),
        audit: trail.map((t) => ({ id: t.audit_id, student: t.enrollment_id || '', date: t.date || '', action: t.action, from: t.old_value || '', to: t.new_value || '', reason: t.reason || '', by: who(t.actor_email), role: t.actor_role || '', at: t.at })) });
    } catch (e) { return err(res, e); }
  });

  // Correction by a branch manager / admin: any day, reason required, audited
  app.post('/api/v12180/batches/:id/attendance/correct', async (req, res) => {
    const c = await ctx(req, res, 'correctPast'); if (!c) return;
    try {
      const b = await loadBatch(c, res, req.params.id); if (!b) return;
      const x = req.body || {}; const eid = normEid(x.enrollmentId); const date = ymd(x.date); const status = cleanStr(x.status).toUpperCase(); const reason = cleanStr(x.reason).slice(0, 300);
      if (!eid || !date || !MARKS_V12180.includes(status)) return res.status(400).json({ ok: false, error: 'Choose the student, the day and P, A or L.' });
      if (!reason) return res.status(400).json({ ok: false, code: 'ATT_REASON_REQUIRED_V12180', error: 'Write why you are correcting this.' });
      if (date > todayIstV12180()) return res.status(400).json({ ok: false, error: 'Cannot correct a future day.' });
      if (!(b.students_json || []).map(normEid).includes(eid)) return res.status(400).json({ ok: false, error: `${eid} is not in this batch.` });
      const prev = (await c.pool.query(`SELECT status FROM ${T_ATT} WHERE batch_id = $1 AND enrollment_id = $2 AND att_date = $3`, [b.batch_id, eid, date])).rows[0];
      await c.pool.query(`INSERT INTO ${T_ATT} (batch_id, enrollment_id, att_date, status, remark, marked_by, updated_by) VALUES ($1, $2, $3, $4, $5, $6, $6)
          ON CONFLICT (batch_id, enrollment_id, att_date) DO UPDATE SET status = EXCLUDED.status, remark = EXCLUDED.remark, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
      [b.batch_id, eid, date, status, `Corrected: ${reason}`.slice(0, 200), c.me.email]);
      await audit(c.pool, b.batch_id, { eid, date, action: 'ATT_CORRECT', old: prev ? prev.status : '(not marked)', new: status, reason, actor: c.me.email, role: c.role });
      const stats = await recalcBatchV12180(c.pool, b);
      return res.json({ ok: true, corrected: { enrollmentId: eid, date, from: prev ? prev.status : '', to: status }, batch: stats });
    } catch (e) { return err(res, e); }
  });

  app.get('/api/v12180/batches-meta', async (req, res) => {
    const c = await ctx(req, res); if (!c) return;
    return res.json({ ok: true, version: VER_V12180_BM, role: c.role, caps: c.caps, studentView: STUDENT_VIEW_V12180, schemaReady: STATE_V12180.schemaReady });
  });
}

function pick(o, keys) {
  const map = { branch: 'branch', courseName: 'course_name', moduleSubject: 'module_subject', facultyEmail: 'faculty_email', facultyName: 'faculty_name', pattern: 'schedule_pattern', startTime: 'start_time', endTime: 'end_time', startDate: 'start_date', endDate: 'end_date', mode: 'mode', meetUrl: 'meet_url', sessionsTarget: 'sessions_target', capacity: 'capacity', notes: 'notes' };
  const out = {}; for (const k of keys) if (map[k]) out[k] = o[map[k]]; return out;
}

/** Assigning students to a batch with a faculty: fill a blank Main Faculty and close the open FLG-FAC-<id> task. Audited. */
async function afterAssignV12180(c, batch, eids) {
  const out = { filled: 0, closed: 0 };
  if (!batch || !batch.faculty_name || !(eids || []).length) return out;
  try {
    const f = await c.pool.query(`UPDATE admissions SET faculty_name = $2, updated_at = NOW()
        WHERE UPPER(REGEXP_REPLACE(enrollment_id, '\\s+', '', 'g')) = ANY($1) AND COALESCE(TRIM(faculty_name), '') = '' RETURNING UPPER(REGEXP_REPLACE(enrollment_id, '\\s+', '', 'g')) AS eid`, [eids, batch.faculty_name]);
    out.filled = f.rowCount || 0;
    for (const r of f.rows || []) await audit(c.pool, batch.batch_id, { eid: r.eid, action: 'MAIN_FACULTY_FILLED', old: '', new: batch.faculty_name, actor: c.me.email, role: c.role });
  } catch (_e) { /* admissions write is best-effort; the batch is already saved */ }
  try {
    const t = await c.pool.query(`UPDATE mumbai_tasks_4d_v51 SET status = 'Done', notes = COALESCE(notes, '') || $2, updated_at = NOW()
        WHERE task_id = ANY($1) AND LOWER(COALESCE(status, '')) NOT IN ('done', 'completed', 'closed', 'cancelled') RETURNING task_id`,
    [eids.map((e) => `FLG-FAC-${e}`), `\n[v12.1.80] Assigned to batch ${batch.batch_code || batch.batch_id} (${batch.faculty_name}) by ${c.me.email.split('@')[0]}`]);
    out.closed = t.rowCount || 0;
    for (const r of t.rows || []) await audit(c.pool, batch.batch_id, { action: 'FLG_FAC_TASK_CLOSED', new: r.task_id, actor: c.me.email, role: c.role });
  } catch (_e) { /* best-effort */ }
  return out;
}

/** 3+ consecutive absences → one open task per student for the branch counselor (manager if none). Never a message. */
async function irregularTasksV12180(c, batch) {
  try {
    const r = await c.pool.query(`/*q:v12180-irr-one*/ WITH m AS (SELECT enrollment_id, status, ROW_NUMBER() OVER (PARTITION BY enrollment_id ORDER BY att_date DESC) AS rn FROM ${T_ATT} WHERE batch_id = $1)
        SELECT enrollment_id FROM m WHERE rn <= $2 GROUP BY 1 HAVING COUNT(*) = $2 AND BOOL_AND(status = 'A')`, [batch.batch_id, IRREGULAR_ABSENCES_V12180]);
    if (!r.rows.length) return 0;
    const staff = await staffDirectoryV12180(c.pool);
    const bk = branchMaster.keyOfV12163(batch.branch);
    const local = staff.rows.filter((s) => branchMaster.keyOfV12163(s.branch) === bk);
    const owner = local.find((s) => /counsel/i.test(s.role || '')) || local.find((s) => /manager/i.test(s.role || '')) || local.find((s) => /branch/i.test(s.role || '')) || null;
    let n = 0;
    for (const x of r.rows) {
      const id = `IRR-ATT-${batch.batch_id}-${normEid(x.enrollment_id)}`.slice(0, 120);
      const ins = await c.pool.query(`INSERT INTO mumbai_tasks_4d_v51 (task_id, project_name, title, domain, department, assignee_name, assignee_email, created_by_name, created_by_email, priority, status, notes)
          VALUES ($1, 'Batch Management', $2, 'PORTAL', 'Academics — Batch Attendance', $3, $4, 'Batch Management', 'system', 'High', 'To Do', $5) ON CONFLICT (task_id) DO NOTHING`,
      [id, `Irregular Attendance: ${normEid(x.enrollment_id)} absent ${IRREGULAR_ABSENCES_V12180}+ classes in a row (${batch.batch_code || batch.batch_id})`, owner ? owner.full_name || '' : '', owner ? owner.email : '',
        `Batch ${batch.batch_code || batch.batch_id} · ${batch.course_name} · ${batch.branch}. Call the student; the WhatsApp link (${WA_TEMPLATE_V12180}) is in Batch Management → roll-call.`]);
      if (ins.rowCount) { n++; await audit(c.pool, batch.batch_id, { eid: normEid(x.enrollment_id), action: 'IRREGULAR_TASK', new: id, actor: c.me.email, role: c.role }); }
    }
    return n;
  } catch (_e) { return 0; }
}

module.exports = {
  VER_V12180_BM, PARTNERS_ALLOWED_V12180, FACULTY_EDIT_TODAY_ONLY_V12180, LOW_ATTENDANCE_PCT_V12180, IRREGULAR_ABSENCES_V12180, BACKDATE_FLAG_DAYS_V12180,
  STUDENT_VIEW_V12180, FEE_ADVISORY_PAID_RS_V12180, DEFAULT_SESSIONS_V12180, PATTERNS_V12180, MODES_V12180, T_ATT, T_DIARY, T_AUDIT, SCHEMA_SQL_V12180, STATE_V12180,
  createModeV12180, batchRoleV12180, capsV12180, isAssignedFacultyV12180, suggestCodeV12180, validateBatchV12180, facultyClashesV12180,
  expectedSessionsV12180, paceStatusV12180, dstrV12180, studentStatsV12180, feeAdvisoryV12180, canChangeMarkV12180, waLinkV12180, todayIstV12180,
  ensureSchemaV12180, mountBatchManagementRoutesV12180
};
