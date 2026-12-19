'use strict';
/* Gate 199 — v12.1.80: Batch Management (CMD 19-Dec-2026: "Batch creation wizard … fully functional … for Rakesh, admins and
 *  branches and even Faculty … assigned faculty must mark attendance and manage batch and branch managers must see things well
 *  and must be able to audit/edit … a separate tab of batch management"; 11:37 answers 1-3; 11:51 "Yes, all 5").
 *  A. Pure rules            B. Who may do what (roles)   C. Routes: scope by area + city, faculty only their own batches
 *  D. Creation switch       E. Roll-call: idempotent, today-only for faculty, backdate flag, manager corrections + audit
 *  F. Students lifecycle    G. Writes: own tables only (+ blank Main Faculty, FLG-FAC close, Irregular task) — no fee / cash
 *  H. Schema + migration    I. Client tab + boot wiring  J. Invariants + docs */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const PORTAL = path.join(__dirname, '..');
const REPO = path.join(PORTAL, '..');
const SERVER = path.join(PORTAL, 'server');
const read = (p) => fs.readFileSync(p, 'utf8');
let pass = 0; let fail = 0; const failures = [];
function check(name, cond, detail) {
  if (cond) { pass++; console.log('  ✅ ' + name); } else { fail++; failures.push(name); console.log('  ❌ ' + name + (detail ? ' — ' + String(detail).slice(0, 240) : '')); }
}

const JVN = 'RJ - Jaipur - Vaishali Nagar';
const AVN = 'RJ - Ajmer - Vaishali Nagar';
const JRP = 'RJ - Jaipur - Raja Park';

// ------------------------------------------------------------------ fake database (only what the module asks)
function makeDb() {
  const db = {
    batches: [], att: new Map(), diary: new Map(), audit: [], tasks: [{ task_id: 'FLG-FAC-5001', status: 'To Do', notes: '' }, { task_id: 'FLG-FAC-5009', status: 'Done', notes: '' }],
    admissions: [
      { eid: '5001', student_name: 'Asha', course_name: 'Tally', faculty_name: '', branch: JVN, mobile_raw: '9876500001' },
      { eid: '5002', student_name: 'Bilal', course_name: 'Tally', faculty_name: 'Old Sir', branch: JVN, mobile_raw: '9876500002' },
      { eid: '5003', student_name: 'Chetna', course_name: 'Excel', faculty_name: '', branch: JVN, mobile_raw: '9876500003' },
      { eid: '6001', student_name: 'Deepak', course_name: 'Tally', faculty_name: '', branch: AVN, mobile_raw: '9876500004' }
    ],
    staff: [
      { email: 'fac@t.in', full_name: 'Neha Faculty', role: 'Faculty', emp_code: 'F1', branch_code: 'JVN', branch: JVN },
      { email: 'fac2@t.in', full_name: 'Ravi Faculty', role: 'Faculty', emp_code: 'F2', branch_code: 'JVN', branch: JVN },
      { email: 'mgr@t.in', full_name: 'Jaipur Manager', role: 'Manager', emp_code: 'M1', branch_code: 'JVN', branch: JVN },
      { email: 'couns@t.in', full_name: 'Jaipur Counselor', role: 'Counselor', emp_code: 'C1', branch_code: 'JVN', branch: JVN },
      { email: 'mgra@t.in', full_name: 'Ajmer Manager', role: 'Manager', emp_code: 'M2', branch_code: 'AVN', branch: AVN }
    ],
    sql: [], ddl: [], haveSchema: true
  };
  const k3 = (b, e, d) => `${b}|${e}|${d}`;
  const marksOf = (b) => Array.from(db.att.values()).filter((m) => m.batch_id === b);
  const irr = (ids, n) => {
    const out = [];
    for (const b of ids) {
      const by = {}; for (const m of marksOf(b)) (by[m.enrollment_id] = by[m.enrollment_id] || []).push(m);
      for (const e of Object.keys(by)) { const l = by[e].sort((x, y) => (x.att_date < y.att_date ? 1 : -1)).slice(0, n); if (l.length === n && l.every((m) => m.status === 'A')) out.push({ batch_id: b, enrollment_id: e }); }
    }
    return out;
  };
  const find = (id) => db.batches.find((b) => b.batch_id === id || String(b.batch_code || '').toUpperCase() === String(id).toUpperCase());
  db.pool = {
    query: async (text, p = []) => {
      const s = String(text).replace(/\s+/g, ' ').trim(); db.sql.push(s);
      if (/^(ALTER|CREATE|DO )/i.test(s)) { db.ddl.push(s); return { rows: [] }; }
      if (/to_regclass\('public\.student_batches_v12163'\)/.test(s) && !/pg_trigger/.test(s)) return { rows: [{ ok: true }] };
      if (/pg_trigger WHERE tgname/.test(s)) return { rows: [{ ok: db.haveSchema }] };
      if (/q:v12180-staff/.test(s)) return { rows: db.staff };
      if (/q:v12180-list/.test(s)) return { rows: db.batches.slice() };
      if (/FROM samyak_batch_diary_v12180 WHERE diary_date = \$1 AND batch_id = ANY/.test(s)) return { rows: Array.from(db.diary.values()).filter((d) => d.diary_date === p[0] && p[1].includes(d.batch_id)) };
      if (/q:v12180-irr-one/.test(s)) return { rows: irr([p[0]], p[1]) };
      if (/q:v12180-irr\*/.test(s)) return { rows: irr(p[0], p[1]) };
      if (/q:v12180-courses/.test(s)) return { rows: [{ course_name: 'Tally', n: 2 }] };
      if (/SELECT batch_code FROM student_batches_v12163/.test(s)) return { rows: db.batches.filter((b) => b.batch_code).map((b) => ({ batch_code: b.batch_code })) };
      if (/jsonb_array_elements_text\(students_json\)/.test(s)) return { rows: db.batches.filter((b) => ['ACTIVE', 'PAUSED'].includes(b.status)).flatMap((b) => b.students_json.map((e) => ({ e }))) };
      if (/q:v12180-unbatched/.test(s)) return { rows: db.admissions.filter((a) => !p[0] || a.branch === p[0]).map((a) => ({ eid: a.eid, student_name: a.student_name, course_name: a.course_name, branch: a.branch, admission_date: null, canonical_fees_paid: 1000, canonical_total_fee: 20000, canonical_balance_due: 19000 })) };
      if (/q:v12180-students/.test(s)) return { rows: db.admissions.filter((a) => p[0].includes(a.eid)).map((a) => ({ eid: a.eid, student_name: a.student_name, course_name: a.course_name, faculty_name: a.faculty_name, branch: a.branch })) };
      if (/^SELECT batch_id, batch_code, faculty_email/.test(s)) return { rows: db.batches.slice() };
      if (/^INSERT INTO student_batches_v12163/.test(s)) {
        const r = { batch_id: p[0], batch_code: p[0], branch: p[1], course_name: p[2], module_subject: p[3], faculty_name: p[4], faculty_email: p[5], faculty_staff_code: p[6], slot_label: p[7], schedule_pattern: p[8], start_time: p[9], end_time: p[10], mode: p[11], meet_url: p[12], start_date: p[13], end_date: p[14], sessions_target: p[15], capacity: p[16], students_json: JSON.parse(p[17]), notes: p[18], created_by: p[19], updated_by: p[19], status: 'ACTIVE', student_status_json: {}, sessions_done: 0, avg_attendance_pct: null, pace_status: null, updated_at: new Date() };
        db.batches.push(r); return { rows: [r], rowCount: 1 };
      }
      if (/^INSERT INTO samyak_batch_audit_v12180/.test(s)) { db.audit.push({ batch_id: p[0], enrollment_id: p[1], att_date: p[2], action: p[3], old_value: p[4], new_value: p[5], reason: p[6], actor_email: p[7], actor_role: p[8], at: new Date().toISOString(), audit_id: db.audit.length + 1 }); return { rows: [], rowCount: 1 }; }
      if (/^UPDATE admissions SET faculty_name/.test(s)) { const hit = db.admissions.filter((a) => p[0].includes(a.eid) && !a.faculty_name); hit.forEach((a) => { a.faculty_name = p[1]; }); return { rows: hit.map((a) => ({ eid: a.eid })), rowCount: hit.length }; }
      if (/^UPDATE mumbai_tasks_4d_v51/.test(s)) { const hit = db.tasks.filter((t) => p[0].includes(t.task_id) && !['done', 'completed', 'closed', 'cancelled'].includes(t.status.toLowerCase())); hit.forEach((t) => { t.status = 'Done'; }); return { rows: hit.map((t) => ({ task_id: t.task_id })), rowCount: hit.length }; }
      if (/^INSERT INTO mumbai_tasks_4d_v51/.test(s)) { if (db.tasks.some((t) => t.task_id === p[0])) return { rows: [], rowCount: 0 }; db.tasks.push({ task_id: p[0], title: p[1], assignee_email: p[3], status: 'To Do' }); return { rows: [], rowCount: 1 }; }
      if (/^SELECT \* FROM student_batches_v12163 WHERE batch_id = \$1/.test(s)) { const b = find(p[0]); return { rows: b ? [b] : [] }; }
      if (/^UPDATE student_batches_v12163 SET branch = COALESCE/.test(s)) {
        const b = find(p[0]); const f = ['', 'branch', 'course_name', 'module_subject', 'faculty_name', 'faculty_email', 'faculty_staff_code', 'schedule_pattern', 'start_time', 'end_time', 'slot_label', 'mode', 'meet_url', 'start_date', 'end_date', 'sessions_target', 'capacity', 'notes'];
        for (let i = 1; i < f.length; i++) if (p[i] !== null && p[i] !== undefined) b[f[i]] = p[i];
        b.updated_by = p[18]; return { rows: [b], rowCount: 1 };
      }
      if (/^UPDATE student_batches_v12163 SET students_json/.test(s)) { const b = find(p[0]); b.students_json = JSON.parse(p[1]); b.student_status_json = JSON.parse(p[2]); b.updated_by = p[3]; return { rows: [b], rowCount: 1 }; }
      if (/^UPDATE student_batches_v12163 SET status = \$2, closed_at/.test(s)) { const b = find(p[0]); b.status = p[1]; b.closed_at = new Date(); return { rows: [b], rowCount: 1 }; }
      if (/^UPDATE student_batches_v12163 SET sessions_done/.test(s)) { const b = find(p[0]); b.sessions_done = p[1]; b.avg_attendance_pct = p[2]; b.pace_status = p[3]; return { rows: [], rowCount: 1 }; }
      if (/q:v12180-recalc/.test(s)) { const m = marksOf(p[0]); return { rows: [{ sessions: new Set(m.map((x) => x.att_date)).size, present: m.filter((x) => x.status !== 'A').length, marks: m.length }] }; }
      if (/^SELECT COUNT\(DISTINCT att_date\)::int AS n FROM samyak_batch_attendance_v12180/.test(s)) return { rows: [{ n: new Set(marksOf(p[0]).map((x) => x.att_date)).size }] };
      if (/FROM v_canonical_student_fee_ledger WHERE/.test(s)) return { rows: p[0].map((e) => ({ eid: e, canonical_fees_paid: e === '5001' ? 20000 : 1000, canonical_total_fee: 20000, canonical_balance_due: e === '5001' ? 0 : 19000 })) };
      if (/^SELECT enrollment_id, status, remark FROM samyak_batch_attendance_v12180 WHERE batch_id = \$1 AND att_date = \$2/.test(s)) return { rows: marksOf(p[0]).filter((m) => m.att_date === p[1]) };
      if (/^SELECT enrollment_id, to_char\(att_date, 'YYYY-MM-DD'\) AS date, status FROM samyak_batch_attendance_v12180 WHERE batch_id = \$1 AND att_date <= \$2/.test(s)) return { rows: marksOf(p[0]).filter((m) => m.att_date <= p[1]).map((m) => ({ enrollment_id: m.enrollment_id, date: m.att_date, status: m.status })) };
      if (/^SELECT topic, homework_url, flagged, marked_by FROM samyak_batch_diary_v12180/.test(s)) { const d = db.diary.get(`${p[0]}|${p[1]}`); return { rows: d ? [d] : [] }; }
      if (/a\.mobile_raw FROM admissions a WHERE/.test(s)) return { rows: db.admissions.filter((a) => p[0].includes(a.eid)).map((a) => ({ eid: a.eid, student_name: a.student_name, course_name: a.course_name, mobile_raw: a.mobile_raw })) };
      if (/^INSERT INTO samyak_batch_attendance_v12180/.test(s)) {
        const key = k3(p[0], p[1], p[2]); const old = db.att.get(key);
        db.att.set(key, { batch_id: p[0], enrollment_id: p[1], att_date: p[2], status: p[3], remark: p[4], marked_by: old ? old.marked_by : p[5], updated_by: p[5] });
        return { rows: [], rowCount: 1 };
      }
      if (/^INSERT INTO samyak_batch_diary_v12180/.test(s)) { db.diary.set(`${p[0]}|${p[1]}`, { batch_id: p[0], diary_date: p[1], topic: p[2], homework_url: p[3], present_count: p[4], absent_count: p[5], late_count: p[6], backdated_days: p[7], flagged: p[8], marked_by: p[9] }); return { rows: [], rowCount: 1 }; }
      if (/^SELECT enrollment_id, to_char\(att_date, 'YYYY-MM-DD'\) AS date, status, remark, marked_by, updated_by FROM samyak_batch_attendance_v12180/.test(s)) return { rows: marksOf(p[0]).map((m) => ({ enrollment_id: m.enrollment_id, date: m.att_date, status: m.status, remark: m.remark, marked_by: m.marked_by, updated_by: m.updated_by })) };
      if (/FROM samyak_batch_diary_v12180 WHERE batch_id = \$1 ORDER BY/.test(s)) return { rows: Array.from(db.diary.values()).filter((d) => d.batch_id === p[0]).map((d) => Object.assign({ date: d.diary_date }, d)) };
      if (/FROM samyak_batch_audit_v12180 WHERE batch_id = \$1 ORDER BY/.test(s)) return { rows: db.audit.filter((a) => a.batch_id === p[0]).map((a) => Object.assign({ date: a.att_date }, a)) };
      if (/^SELECT status FROM samyak_batch_attendance_v12180 WHERE batch_id = \$1 AND enrollment_id = \$2 AND att_date = \$3/.test(s)) { const m = db.att.get(k3(p[0], p[1], p[2])); return { rows: m ? [{ status: m.status }] : [] }; }
      throw new Error('unexpected SQL in test: ' + s.slice(0, 120));
    }
  };
  return db;
}

const PEOPLE = {
  'cmd@t.in': { isEffectiveCmd: true, role: 'Superadmin', allowedBranches: [] },
  'sub@t.in': { isSubAdmin: true, role: 'Sub-Admin', allowedBranches: [] },
  'rakesh@t.in': { isHr: true, role: 'HR-Head', allowedBranches: [] },
  'mgr@t.in': { role: 'Manager', allowedBranches: [JVN] },
  'mgra@t.in': { role: 'Manager', allowedBranches: [AVN] },
  'couns@t.in': { role: 'Counselor', allowedBranches: [JVN] },
  'fac@t.in': { role: 'Faculty', allowedBranches: [JVN] },
  'fac2@t.in': { role: 'Faculty', allowedBranches: [JVN] },
  'audit@t.in': { isAudit: true, role: 'Audit', allowedBranches: [JVN] },
  'acct@t.in': { isAccounts: true, role: 'Accounts', allowedBranches: [JVN] },
  'partner@t.in': { isPartner: true, role: 'Partner', allowedBranches: [JRP] },
  'arpita@t.in': { isArpita: true, role: 'JV Partner', allowedBranches: [JRP] },
  'mamta@t.in': { isMamta: true, role: 'Franchise Owner', allowedBranches: [JRP] },
  'fr@t.in': { isFranchiseTeam: true, role: 'Franchise Team', allowedBranches: [] }
};
const samyakV700 = { classifyViewerAccessV700: (asEmail) => { const p = PEOPLE[asEmail]; return p ? Object.assign({ email: asEmail }, p) : { email: asEmail, role: 'Staff', allowedBranches: [] }; } };

(async () => {
  const BM = require(path.join(SERVER, 'samyak_v12180_batch_management.js'));
  const SRC = read(path.join(SERVER, 'samyak_v12180_batch_management.js'));
  const CODE = SRC.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const branchMaster = require(path.join(SERVER, 'samyak_v12163_branch_master.js'));
  branchMaster.LIVE_V12163.boPlusHoSetLow.add(branchMaster.keyOfV12163(JRP));

  console.log('A. Pure rules');
  check('A1 code suggestion BAT-<CITY3><AREA3>-<MMMYY>-<NN>', BM.suggestCodeV12180(JVN, '2026-12-21', []) === 'BAT-JAIVAI-DEC26-01');
  check('A2 next free number among codes already used', BM.suggestCodeV12180(JVN, '2026-12-21', ['BAT-JAIVAI-DEC26-01', 'bat-jaivai-dec26-02']) === 'BAT-JAIVAI-DEC26-03');
  check('A3 Ajmer and Jaipur Vaishali Nagar get different codes (area + city)', BM.suggestCodeV12180(AVN, '2026-12-21', []) === 'BAT-AJMVAI-DEC26-01');
  const ok = BM.validateBatchV12180({ branch: JVN, courseName: 'Tally', startTime: '10:00', endTime: '11:30', startDate: '2026-12-21', mode: 'Offline' }, false);
  check('A4 valid create: pattern defaults to DAILY, Offline → CLASSROOM', ok.ok && ok.value.pattern === 'DAILY' && ok.value.mode === 'CLASSROOM', JSON.stringify(ok));
  check('A5 missing branch / course / start time / start date → plain errors', BM.validateBatchV12180({}, false).errors.length === 4);
  check('A6 end time before start, end date before start, bad link → refused', !BM.validateBatchV12180({ branch: JVN, courseName: 'X', startTime: '10:00', endTime: '09:00', startDate: '2026-12-21', endDate: '2026-12-01', meetUrl: 'http://x' }, false).ok);
  const clash = BM.facultyClashesV12180({ facultyEmail: 'fac@t.in', pattern: 'MWF', startTime: '10:30', endTime: '11:30' }, [{ batch_id: 'B1', batch_code: 'B1', faculty_email: 'fac@t.in', schedule_pattern: 'DAILY', start_time: '10:00', end_time: '11:00', status: 'ACTIVE' }, { batch_id: 'B2', faculty_email: 'fac@t.in', schedule_pattern: 'TTS', start_time: '10:00', end_time: '11:00', status: 'ACTIVE' }]);
  check('A7 faculty clash = same faculty, shared weekday, overlapping time (TTS vs MWF is no clash)', clash.length === 1 && clash[0].batchId === 'B1', JSON.stringify(clash));
  check('A8 expected sessions follow the pattern (MWF from Mon 21-Dec to Sun 27-Dec = 3)', BM.expectedSessionsV12180('MWF', '2026-12-21', '2026-12-27', 24) === 3);
  check('A9 pace: On Track / Lagging / Overdue / Done', BM.paceStatusV12180({ schedule_pattern: 'DAILY', startDate: '2026-12-01', sessions_target: 24 }, 15, '2026-12-19') === 'On Track' &&
    BM.paceStatusV12180({ schedule_pattern: 'DAILY', startDate: '2026-12-01', sessions_target: 24 }, 5, '2026-12-19') === 'Lagging' &&
    BM.paceStatusV12180({ schedule_pattern: 'DAILY', startDate: '2026-11-01', endDate: '2026-12-10', sessions_target: 24 }, 5, '2026-12-19') === 'Overdue' &&
    BM.paceStatusV12180({ sessions_target: 24 }, 24, '2026-12-19') === 'Done');
  const st = BM.studentStatsV12180([{ date: '2026-12-15', status: 'P' }, { date: '2026-12-16', status: 'A' }, { date: '2026-12-17', status: 'A' }, { date: '2026-12-18', status: 'A' }]);
  check('A10 3 absences in a row → Irregular; 25% → below 75% (warning only)', st.irregular && st.consecutiveAbsences === 3 && st.attendancePct === 25 && st.lowAttendance && st.lastAttended === '2026-12-15');
  check('A11 Late counts as attended', BM.studentStatsV12180([{ date: '2026-12-15', status: 'L' }]).attendancePct === 100);
  const fa = BM.feeAdvisoryV12180({ canonical_fees_paid: 2000, canonical_total_fee: 20000, canonical_balance_due: 18000 });
  check('A12 fee advisory: amber at ≤ ₹2,500 and < 50 %; wording "Clear ₹X Due Before Certificate"', fa.amber && fa.certificate === 'Clear ₹18,000 Due Before Certificate');
  check('A13 nothing due → "Eligible for Certificate"', BM.feeAdvisoryV12180({ canonical_fees_paid: 20000, canonical_total_fee: 20000, canonical_balance_due: 0 }).certificate === 'Eligible for Certificate');
  check('A14 WhatsApp link is prefilled wa.me, never sent by the portal', /^https:\/\/wa\.me\/919876500001\?text=/.test(BM.waLinkV12180('98765 00001', 'Asha K', 'BAT-1', 3)) && !/sendMessage|graph\.facebook|api\.whatsapp/i.test(CODE));
  check('A15 DATE values read in local time (no IST day shift)', BM.dstrV12180(new Date(2026, 11, 21)) === '2026-12-21' && BM.dstrV12180('2026-12-21') === '2026-12-21');

  console.log('B. Who may do what');
  const kind = (v, r) => BM.batchRoleV12180(v, r).kind;
  check('B1 CMD and sub-admins → admin', kind({ isCmd: true }, '') === 'admin' && kind({ isSubAdmin: true }, '') === 'admin');
  check('B2 partners, Arpita (JV) and Mamta (franchise) → partner → 403', ['partner'].includes(kind({ isPartner: true }, '')) && kind({ isArpita: true }, '') === 'partner' && kind({ isMamta: true }, '') === 'partner' && !BM.capsV12180('partner').allowed && BM.PARTNERS_ALLOWED_V12180 === false);
  check('B3 franchise sales / support team (not branch staff) → no access (no leakage)', kind({ isFranchiseTeam: true }, 'Franchise Team') === 'franchise' && !BM.capsV12180('franchise').allowed);
  check('B4 Rakesh by name, manager / branch / HQ, counselor, faculty by role', kind({ named: 'RAKESH' }, 'HR-Head') === 'rakesh' && kind({}, 'Manager') === 'manager' && kind({}, 'Branch') === 'manager' && kind({}, 'Counselor') === 'counselor' && kind({}, 'Faculty') === 'faculty' && kind({}, 'Faculty + Counselor') === 'counselor');
  const cf = BM.capsV12180('faculty', {});
  check('B5 faculty: create, edit details/timing, students, roll-call — own batches only, no fees, no old corrections', cf.create && cf.edit && cf.rollCall && cf.onlyOwnBatches && !cf.seeFees && !cf.correctPast);
  const cm = BM.capsV12180('manager', {});
  check('B6 branch manager: corrects past attendance; counselor: no roll-call, no past corrections', cm.correctPast && cm.rollCall && !BM.capsV12180('counselor').correctPast && !BM.capsV12180('counselor').rollCall);
  const ca = BM.capsV12180('audit', {});
  check('B7 CMD 19-Dec: audit edits (details, roll-call, older corrections); accounts do not see the tab', kind({ isAudit: true }, 'Audit') === 'audit' && ca.allowed && ca.edit && ca.rollCall && ca.correctPast && !ca.onlyOwnBatches
    && kind({ isAccounts: true }, 'Accounts') === 'accounts' && !BM.capsV12180('accounts').allowed && kind({ isAccounts: true }, 'Accounts + Faculty') === 'faculty');
  const cr = BM.capsV12180('rakesh', { SAMYAK_BATCH_CREATE_V12180: 'counselor' });
  check('B7b CMD 19-Dec: Rakesh and admins have every action, whatever the creation switch', ['create', 'edit', 'rollCall', 'correctPast', 'contact', 'seeFees'].every((k) => cr[k] && BM.capsV12180('admin', { SAMYAK_BATCH_CREATE_V12180: 'counselor' })[k]) && !cr.onlyOwnBatches);
  check('B8 faculty may change a mark of today only; an older change needs a manager', BM.canChangeMarkV12180(cf, '2026-12-19', '2026-12-19').ok && !BM.canChangeMarkV12180(cf, '2026-12-18', '2026-12-19').ok && BM.canChangeMarkV12180(cm, '2026-12-01', '2026-12-19').needsReason && BM.FACULTY_EDIT_TODAY_ONLY_V12180 === true);
  check('B9 assigned faculty by staff e-mail; old batches by name ("JP - Neha Faculty" = Neha Faculty)', BM.isAssignedFacultyV12180({ faculty_email: 'fac@t.in' }, { email: 'fac@t.in' }) && !BM.isAssignedFacultyV12180({ faculty_email: 'fac2@t.in', faculty_name: 'Neha Faculty' }, { email: 'fac@t.in', staffName: 'Neha Faculty' }) && BM.isAssignedFacultyV12180({ faculty_name: 'JP - Neha Faculty' }, { email: 'fac@t.in', staffName: 'Neha Faculty' }));
  check('B10 defaults are named constants (one-line CMD changes)', BM.LOW_ATTENDANCE_PCT_V12180 === 75 && BM.IRREGULAR_ABSENCES_V12180 === 3 && BM.BACKDATE_FLAG_DAYS_V12180 === 3 && BM.STUDENT_VIEW_V12180 === false);

  console.log('C. Routes — scope (area + city) and faculty limits');
  const db = makeDb();
  const routes = {};
  const app = {}; ['get', 'post', 'put', 'patch', 'delete'].forEach((m) => { app[m] = (p, h) => { routes[m.toUpperCase() + ' ' + p] = h; }; });
  const deps = { getPool: () => db.pool, samyakV700, __named: { RAKESH: ['rakesh@t.in'] } };
  BM.mountBatchManagementRoutesV12180(app, deps);
  check('C0 no DELETE route at all (no hard deletes)', !Object.keys(routes).some((k) => k.startsWith('DELETE ')) && !/DELETE FROM/i.test(CODE));
  const call = async (method, p, who, opts = {}) => {
    let code = 200; let body = null; const headers = {};
    const res = { setHeader(k, v) { headers[k] = v; }, status(c) { code = c; return this; }, json(b) { body = b; return this; } };
    const req = { samyakVerifiedEmail: who || '', headers: opts.headers || {}, query: opts.query || {}, params: opts.params || {}, body: opts.body || {} };
    await routes[method + ' ' + p](req, res); return { code, body };
  };
  const today = BM.todayIstV12180();
  const dayBack = (n) => new Date(Date.now() + 19800000 - n * 86400000).toISOString().slice(0, 10);
  check('C1 signed out → 401', (await call('GET', '/api/v12180/batches', '')).code === 401);
  for (const who of ['partner@t.in', 'arpita@t.in', 'mamta@t.in', 'fr@t.in']) {
    const r = await call('GET', '/api/v12180/batches', who);
    check(`C2 ${who.split('@')[0]} → 403 on the list`, r.code === 403 && r.body.code === 'BATCHES_FORBIDDEN_V12180');
  }
  const partnerCreate = await call('POST', '/api/v12180/batches', 'partner@t.in', { body: { branch: JRP, courseName: 'Tally', startTime: '10:00', startDate: today } });
  check('C3 partner cannot create either (403)', partnerCreate.code === 403);
  const base = { courseName: 'Tally', pattern: 'DAILY', startTime: '10:00', endTime: '11:00', startDate: today, mode: 'CLASSROOM' };
  const mgrCreate = await call('POST', '/api/v12180/batches', 'mgr@t.in', { body: Object.assign({ branch: JVN, facultyEmail: 'fac@t.in', students: ['5001', '5002'] }, base) });
  check('C4 Jaipur VN manager creates a Jaipur VN batch with a faculty and 2 students', mgrCreate.code === 200 && mgrCreate.body.batch.enrolledCount === 2 && mgrCreate.body.batch.facultyEmail === 'fac@t.in' && /^BAT-JAIVAI-/.test(mgrCreate.body.batch.code), JSON.stringify(mgrCreate.body));
  const B1 = mgrCreate.body.batch.batchId;
  const ajmerTry = await call('POST', '/api/v12180/batches', 'mgr@t.in', { body: Object.assign({ branch: AVN }, base) });
  check('C5 the same manager cannot create for Ajmer Vaishali Nagar (same area, other city) → 403', ajmerTry.code === 403 && ajmerTry.body.code === 'BATCH_BRANCH_FORBIDDEN_V12180');
  const wrongStudent = await call('POST', '/api/v12180/batches', 'mgr@t.in', { body: Object.assign({ branch: JVN, students: ['6001'] }, base) });
  check('C6 an Ajmer student cannot join a Jaipur batch (enrolled at another branch)', wrongStudent.code === 400 && /another branch/.test(wrongStudent.body.error));
  const ajmerList = await call('GET', '/api/v12180/batches', 'mgra@t.in');
  check('C7 Ajmer manager does not see the Jaipur VN batch', ajmerList.code === 200 && ajmerList.body.batches.length === 0);
  const ajmerOpen = await call('GET', '/api/v12180/batches/:id/rollcall', 'mgra@t.in', { params: { id: B1 } });
  check('C8 … nor open it by id (403)', ajmerOpen.code === 403 && ajmerOpen.body.code === 'BATCH_SCOPE_FORBIDDEN_V12180');
  const cmdList = await call('GET', '/api/v12180/batches', 'cmd@t.in');
  check('C9 CMD sees every branch; KPI strip present', cmdList.code === 200 && cmdList.body.batches.length === 1 && cmdList.body.kpi.activeBatches === 1 && cmdList.body.kpi.studentsInBatches === 2 && cmdList.body.kpi.rollCallsPending === 1);
  const rkCreate = await call('POST', '/api/v12180/batches', 'rakesh@t.in', { body: Object.assign({ branch: JRP }, base, { startTime: '15:00', endTime: '16:00' }) });
  check('C10 Rakesh creates in a Brand-Owned branch (BO + HO scope)', rkCreate.code === 200, JSON.stringify(rkCreate.body));
  check('C11 Rakesh cannot create for a branch outside BO + HO', (await call('POST', '/api/v12180/batches', 'rakesh@t.in', { body: Object.assign({ branch: AVN }, base) })).code === 403);
  const fac2Create = await call('POST', '/api/v12180/batches', 'fac2@t.in', { body: Object.assign({ branch: JVN, students: ['5003'] }, base, { courseName: 'Excel', startTime: '12:00', endTime: '13:00' }) });
  check('C12 faculty creates a batch: becomes its faculty automatically', fac2Create.code === 200 && fac2Create.body.batch.facultyEmail === 'fac2@t.in');
  const B2 = fac2Create.body.batch.batchId;
  const facList = await call('GET', '/api/v12180/batches', 'fac@t.in');
  check('C13 faculty sees only batches assigned to them (not a colleague\'s batch in the same branch)', facList.code === 200 && facList.body.batches.length === 1 && facList.body.batches[0].batchId === B1 && facList.body.batches[0].mine === true);
  check('C14 faculty cannot open a colleague\'s batch (403)', (await call('GET', '/api/v12180/batches/:id/history', 'fac@t.in', { params: { id: B2 } })).code === 403);
  const facUnb = await call('GET', '/api/v12180/batches/unbatched', 'fac@t.in');
  check('C15 faculty never receives fee figures', facUnb.code === 200 && facUnb.body.students.every((s) => !('fee' in s)));
  const mgrUnb = await call('GET', '/api/v12180/batches/unbatched', 'mgr@t.in');
  check('C16 unbatched list: own branches only, students already in a batch left out, fee advisory for managers', mgrUnb.code === 200 && mgrUnb.body.students.length === 0 && (await call('GET', '/api/v12180/batches/unbatched', 'cmd@t.in')).body.students.some((s) => s.enrollmentId === '6001' && s.fee && s.fee.amber));
  const ovl = await call('POST', '/api/v12180/batches', 'mgr@t.in', { body: Object.assign({ branch: JVN, facultyEmail: 'fac@t.in' }, base, { startTime: '10:30', endTime: '11:30' }) });
  check('C17 overlapping time for the same faculty: saved, with a warning only', ovl.code === 200 && ovl.body.warnings.length === 1 && /overlapping batches are allowed/.test(ovl.body.warnings[0]));
  const auditTry = await call('PATCH', '/api/v12180/batches/:id', 'audit@t.in', { params: { id: B2 }, body: { notes: 'Checked by audit' } });
  check('C18 audit login: looks and edits a batch (audited); accounts login: 403, tab hidden', auditTry.code === 200 && db.audit.some((a) => a.action === 'EDIT' && a.actor_email === 'audit@t.in')
    && (await call('GET', '/api/v12180/batches', 'audit@t.in')).code === 200 && (await call('GET', '/api/v12180/batches-meta', 'acct@t.in')).code === 403);
  const viewAs = await call('GET', '/api/v12180/batches', 'cmd@t.in', { headers: { 'x-samyak-user': 'partner@t.in' } });
  check('C19 View-As a partner is judged as the partner (403)', viewAs.code === 403);
  const facEdit = await call('PATCH', '/api/v12180/batches/:id', 'fac@t.in', { params: { id: B1 }, body: { startTime: '09:00', endTime: '10:00', pattern: 'MWF' } });
  check('C20 assigned faculty changes the timing / days of their batch (audited)', facEdit.code === 200 && facEdit.body.batch.startTime === '09:00' && facEdit.body.batch.pattern === 'MWF' && db.audit.some((a) => a.action === 'EDIT' && a.actor_email === 'fac@t.in'));
  check('C21 … but not a colleague\'s batch (403)', (await call('PATCH', '/api/v12180/batches/:id', 'fac@t.in', { params: { id: B2 }, body: { startTime: '08:00' } })).code === 403);

  console.log('D. Creation switch (SAMYAK_BATCH_CREATE_V12180)');
  check('D1 default all: anyone in the academic team creates', BM.createModeV12180({}) === 'all' && BM.capsV12180('faculty', {}).create && BM.capsV12180('manager', {}).create && BM.capsV12180('rakesh', {}).create);
  const envC = { SAMYAK_BATCH_CREATE_V12180: 'counselor' };
  check('D2 counselor: only branch counselors + CMD / sub-admins + Rakesh create', BM.capsV12180('counselor', envC).create && BM.capsV12180('admin', envC).create && BM.capsV12180('rakesh', envC).create && !BM.capsV12180('faculty', envC).create && !BM.capsV12180('manager', envC).create);
  process.env.SAMYAK_BATCH_CREATE_V12180 = 'counselor';
  const swF = await call('POST', '/api/v12180/batches', 'fac@t.in', { body: Object.assign({ branch: JVN }, base) });
  const swC = await call('POST', '/api/v12180/batches', 'couns@t.in', { body: Object.assign({ branch: JVN }, base, { startTime: '17:00', endTime: '18:00' }) });
  delete process.env.SAMYAK_BATCH_CREATE_V12180;
  check('D3 with the switch on, the route refuses faculty and accepts the counselor', swF.code === 403 && /counselors/.test(swF.body.error) && swC.code === 200, JSON.stringify([swF.body, swC.body]));
  check('D4 faculty still runs their batches with the switch on (edit + roll-call stay)', BM.capsV12180('faculty', envC).edit && BM.capsV12180('faculty', envC).rollCall);

  console.log('E. Roll-call');
  const rcGet = await call('GET', '/api/v12180/batches/:id/rollcall', 'fac@t.in', { params: { id: B1 } });
  check('E1 roll-call opens for the assigned faculty with the class list', rcGet.code === 200 && rcGet.body.students.length === 2 && rcGet.body.canMark === true);
  const marks = [{ enrollmentId: '5001', status: 'P' }, { enrollmentId: '5002', status: 'A', remark: 'sick' }];
  check('E2 topic is required', (await call('PUT', '/api/v12180/batches/:id/rollcall', 'fac@t.in', { params: { id: B1 }, body: { marks } })).code === 400);
  const r1 = await call('PUT', '/api/v12180/batches/:id/rollcall', 'fac@t.in', { params: { id: B1 }, body: { marks, topic: 'Ledgers', homeworkUrl: 'https://drive.example/hw' } });
  const n1 = db.att.size; const a1 = db.audit.length;
  const r2 = await call('PUT', '/api/v12180/batches/:id/rollcall', 'fac@t.in', { params: { id: B1 }, body: { marks, topic: 'Ledgers', homeworkUrl: 'https://drive.example/hw' } });
  check('E3 saving the same roll-call twice: one mark per student per day, no audit noise (idempotent)', r1.code === 200 && r2.code === 200 && db.att.size === 2 && n1 === 2 && db.audit.length === a1 && r2.body.changed === 0, JSON.stringify(r1.body));
  check('E4 the batch counters update (sessions done, attendance %)', r2.body.batch.sessionsDone === 1 && r2.body.batch.avgAttendancePct === 50);
  const same = await call('PUT', '/api/v12180/batches/:id/rollcall', 'fac@t.in', { params: { id: B1 }, body: { marks: [{ enrollmentId: '5002', status: 'L' }], topic: 'Ledgers' } });
  check('E5 faculty changes a mark of today → saved + audit row (old → new)', same.code === 200 && same.body.changed === 1 && db.audit.some((a) => a.action === 'ATT_CHANGE_SAMEDAY' && a.old_value === 'A' && a.new_value === 'L' && a.actor_email === 'fac@t.in'));
  const y = dayBack(1);
  const back1 = await call('PUT', '/api/v12180/batches/:id/rollcall', 'fac@t.in', { params: { id: B1 }, body: { date: y, marks, topic: 'Intro' } });
  check('E6 first-time roll-call for yesterday is allowed (not flagged at 1 day)', back1.code === 200 && back1.body.flaggedForSubAdmins === false);
  const facOld = await call('PUT', '/api/v12180/batches/:id/rollcall', 'fac@t.in', { params: { id: B1 }, body: { date: y, marks: [{ enrollmentId: '5001', status: 'A' }], topic: 'Intro' } });
  check('E7 faculty cannot change yesterday\'s marks (manager only)', facOld.code === 403 && facOld.body.code === 'ATT_CORRECTION_NEEDS_MANAGER_V12180');
  const old5 = dayBack(5);
  const back5 = await call('PUT', '/api/v12180/batches/:id/rollcall', 'fac@t.in', { params: { id: B1 }, body: { date: old5, marks, topic: 'Basics' } });
  check('E8 a roll-call more than 3 days back: allowed, flagged + audited', back5.code === 200 && back5.body.flaggedForSubAdmins === true && db.audit.some((a) => a.action === 'ROLLCALL_BACKDATED'));
  check('E9 future day refused', (await call('PUT', '/api/v12180/batches/:id/rollcall', 'fac@t.in', { params: { id: B1 }, body: { date: '2099-01-01', marks, topic: 'x' } })).code === 400);
  check('E10 counselor cannot take the roll-call (403)', (await call('PUT', '/api/v12180/batches/:id/rollcall', 'couns@t.in', { params: { id: B1 }, body: { marks, topic: 'x' } })).code === 403);
  check('E11 a student not in the batch is refused', (await call('PUT', '/api/v12180/batches/:id/rollcall', 'fac@t.in', { params: { id: B1 }, body: { marks: [{ enrollmentId: '5003', status: 'P' }], topic: 'x' } })).code === 400);
  const facCorr = await call('POST', '/api/v12180/batches/:id/attendance/correct', 'fac@t.in', { params: { id: B1 }, body: { enrollmentId: '5001', date: y, status: 'A', reason: 'x' } });
  check('E12 faculty cannot use the correction route (403)', facCorr.code === 403);
  const noReason = await call('POST', '/api/v12180/batches/:id/attendance/correct', 'mgr@t.in', { params: { id: B1 }, body: { enrollmentId: '5001', date: y, status: 'A' } });
  check('E13 manager correction needs a reason', noReason.code === 400 && noReason.body.code === 'ATT_REASON_REQUIRED_V12180');
  const before = db.audit.length;
  const corr = await call('POST', '/api/v12180/batches/:id/attendance/correct', 'mgr@t.in', { params: { id: B1 }, body: { enrollmentId: '5001', date: y, status: 'A', reason: 'Student was at the exam centre' } });
  const row = db.audit[db.audit.length - 1];
  check('E14 manager corrects any day → saved + one audit row (who, when, old, new, reason)', corr.code === 200 && db.audit.length === before + 1 && row.action === 'ATT_CORRECT' && row.old_value === 'P' && row.new_value === 'A' && row.reason === 'Student was at the exam centre' && row.actor_email === 'mgr@t.in' && row.actor_role === 'manager' && db.att.get(`${B1}|5001|${y}`).status === 'A');
  const mgrRc = await call('PUT', '/api/v12180/batches/:id/rollcall', 'mgr@t.in', { params: { id: B1 }, body: { date: old5, marks: [{ enrollmentId: '5002', status: 'P' }], topic: 'Basics' } });
  const mgrRcReason = await call('PUT', '/api/v12180/batches/:id/rollcall', 'mgr@t.in', { params: { id: B1 }, body: { date: old5, marks: [{ enrollmentId: '5002', status: 'P' }], topic: 'Basics', reason: 'Register checked' } });
  check('E15 manager changing an old day from the roll-call also needs a reason, then audits', mgrRc.code === 400 && mgrRcReason.code === 200 && db.audit.some((a) => a.action === 'ATT_CORRECT' && a.reason === 'Register checked'));
  const hist = await call('GET', '/api/v12180/batches/:id/history', 'mgr@t.in', { params: { id: B1 } });
  check('E16 history shows marks, diary and the who-changed-what list; manager may correct', hist.code === 200 && hist.body.attendance.length >= 6 && hist.body.diary.length === 3 && hist.body.audit.some((a) => a.action === 'ATT_CORRECT' && a.by === 'mgr') && hist.body.canCorrect === true);
  check('E17 audit table is append-only (trigger refuses UPDATE / DELETE)', /BEFORE UPDATE OR DELETE ON \$\{T_AUDIT\}/.test(SRC) && /append-only/.test(SRC));
  // irregular: 5002 absent 3 class days in a row → one task for the branch counselor + WhatsApp link (non-faculty only)
  for (const d of [dayBack(3), dayBack(2)]) await call('PUT', '/api/v12180/batches/:id/rollcall', 'fac@t.in', { params: { id: B1 }, body: { date: d, marks: [{ enrollmentId: '5001', status: 'P' }, { enrollmentId: '5002', status: 'A' }], topic: 'Practice' } });
  await call('POST', '/api/v12180/batches/:id/attendance/correct', 'mgr@t.in', { params: { id: B1 }, body: { enrollmentId: '5002', date: y, status: 'A', reason: 'was absent' } });
  await call('POST', '/api/v12180/batches/:id/attendance/correct', 'mgr@t.in', { params: { id: B1 }, body: { enrollmentId: '5002', date: today, status: 'A', reason: 'left early' } });
  const irrRc = await call('PUT', '/api/v12180/batches/:id/rollcall', 'fac@t.in', { params: { id: B1 }, body: { marks: [{ enrollmentId: '5002', status: 'A' }], topic: 'Ledgers' } });
  const irrTask = db.tasks.filter((t) => /^IRR-ATT-/.test(t.task_id));
  check('E18 3+ absences in a row → one "Irregular Attendance" task for the branch counselor', irrRc.code === 200 && irrTask.length === 1 && irrTask[0].assignee_email === 'couns@t.in' && /Irregular Attendance/.test(irrTask[0].title), JSON.stringify(db.tasks));
  await call('PUT', '/api/v12180/batches/:id/rollcall', 'fac@t.in', { params: { id: B1 }, body: { marks: [{ enrollmentId: '5002', status: 'A' }], topic: 'Ledgers' } });
  check('E19 no duplicate task on the next save', db.tasks.filter((t) => /^IRR-ATT-/.test(t.task_id)).length === 1);
  const mgrRcView = await call('GET', '/api/v12180/batches/:id/rollcall', 'mgr@t.in', { params: { id: B1 } });
  const facRcView = await call('GET', '/api/v12180/batches/:id/rollcall', 'fac@t.in', { params: { id: B1 } });
  const s2m = mgrRcView.body.students.find((s) => s.enrollmentId === '5002'); const s2f = facRcView.body.students.find((s) => s.enrollmentId === '5002');
  check('E20 badge for everyone; one-tap WhatsApp link for manager / counselor, not faculty (never auto-sent)', s2m.irregular && /^https:\/\/wa\.me\//.test(s2m.whatsApp) && s2f.irregular && !s2f.whatsApp);

  console.log('F. Students lifecycle + close');
  const add = await call('POST', '/api/v12180/batches/:id/students', 'fac@t.in', { params: { id: B1 }, body: { action: 'ADD', students: ['5003'] } });
  check('F1 assigned faculty adds a student', add.code === 200 && add.body.batch.students.includes('5003'));
  const pause = await call('POST', '/api/v12180/batches/:id/students', 'fac@t.in', { params: { id: B1 }, body: { action: 'PAUSE', students: ['5003'] } });
  check('F2 pause keeps the student, status PAUSED', pause.code === 200 && pause.body.batch.studentStatus['5003'].status === 'PAUSED');
  const tr = await call('POST', '/api/v12180/batches/:id/students', 'mgr@t.in', { params: { id: B1 }, body: { action: 'TRANSFER', students: ['5003'], toBatchId: B2 } });
  const b2 = db.batches.find((b) => b.batch_id === B2);
  check('F3 transfer keeps history (TRANSFERRED in the old batch, ACTIVE in the new one)', tr.code === 200 && tr.body.batch.studentStatus['5003'].status === 'TRANSFERRED' && b2.student_status_json['5003'].status === 'ACTIVE' && b2.student_status_json['5003'].from === B1);
  check('F4 transfer only within the same branch', (await call('POST', '/api/v12180/batches/:id/students', 'cmd@t.in', { params: { id: B1 }, body: { action: 'TRANSFER', students: ['5001'], toBatchId: rkCreate.body.batch.batchId } })).code === 400);
  const comp = await call('POST', '/api/v12180/batches/:id/students', 'fac@t.in', { params: { id: B1 }, body: { action: 'COMPLETE', students: ['5001'] } });
  check('F5 mark completed = 100 %', comp.code === 200 && comp.body.batch.studentStatus['5001'].status === 'COMPLETED' && comp.body.batch.studentStatus['5001'].coursePct === 100);
  const asg = await call('POST', '/api/v12180/batches/assign', 'cmd@t.in', { body: { batchId: rkCreate.body.batch.batchId, students: ['6001'] } });
  check('F6 Assign to Batch checks the branch (Ajmer student → Raja Park batch refused)', asg.code === 400);
  const closeF = await call('POST', '/api/v12180/batches/:id/close', 'mgr@t.in', { params: { id: B1 } });
  check('F7 close → COMPLETED (classes were held), kept not deleted, certificate wording per student', closeF.code === 200 && closeF.body.status === 'COMPLETED' && db.batches.some((b) => b.batch_id === B1 && b.status === 'COMPLETED') && closeF.body.certificates.some((c) => c.enrollmentId === '5001' && c.certificate === 'Eligible for Certificate') && closeF.body.certificates.some((c) => /Clear ₹19,000 Due Before Certificate/.test(c.certificate)));
  const closeE = await call('POST', '/api/v12180/batches/:id/close', 'rakesh@t.in', { params: { id: rkCreate.body.batch.batchId } });
  check('F8 close with no class ever held → CANCELLED (the table allows ACTIVE / PAUSED / COMPLETED / CANCELLED)', closeE.code === 200 && closeE.body.status === 'CANCELLED');
  check('F9 a closed batch takes no new students', (await call('POST', '/api/v12180/batches/:id/students', 'mgr@t.in', { params: { id: B1 }, body: { action: 'ADD', students: ['5003'] } })).code === 400);

  console.log('G. Writes — own tables only; never fee / receipt / cash');
  const writes = db.sql.filter((s) => /^(INSERT|UPDATE|DELETE)/i.test(s)).map((s) => s.match(/^(?:INSERT INTO|UPDATE|DELETE FROM)\s+(\S+)/i)[1]);
  const allowedW = new Set(['student_batches_v12163', 'samyak_batch_attendance_v12180', 'samyak_batch_diary_v12180', 'samyak_batch_audit_v12180', 'admissions', 'mumbai_tasks_4d_v51']);
  check('G1 every write in this run went to the batch tables, admissions (Main Faculty) or tasks', writes.length > 20 && writes.every((t) => allowedW.has(t)), Array.from(new Set(writes)).join(','));
  check('G2 no fee / receipt / cash / ledger / custodian write anywhere in the module', !/(INSERT INTO|UPDATE|DELETE FROM)\s+(fee_receipts|financial_ledger|samyak_v12132|cash_|custodian|settlement|mumbai_cash|hisab)/i.test(CODE));
  check('G3 admissions: only faculty_name, only when blank', /UPDATE admissions SET faculty_name = \$2, updated_at = NOW\(\)\s+WHERE [^;]*COALESCE\(TRIM\(faculty_name\), ''\) = ''/.test(CODE) && (CODE.match(/UPDATE admissions/g) || []).length === 1);
  check('G4 blank Main Faculty filled (5001), an existing one kept (5002)', db.admissions.find((a) => a.eid === '5001').faculty_name === 'Neha Faculty' && db.admissions.find((a) => a.eid === '5002').faculty_name === 'Old Sir' && db.audit.some((a) => a.action === 'MAIN_FACULTY_FILLED' && a.enrollment_id === '5001'));
  check('G5 open FLG-FAC-<id> "Assign Main Trainer" task closed and audited; a done one untouched', db.tasks.find((t) => t.task_id === 'FLG-FAC-5001').status === 'Done' && mgrCreate.body.tasksClosed === 1 && db.audit.some((a) => a.action === 'FLG_FAC_TASK_CLOSED'));
  check('G6 no GAS, no Sheet write, no e-mail, no message sending', !/script\.google\.com|clasp|sheets\.googleapis|spreadsheets\/|nodemailer|gmail|sendMail/i.test(CODE));
  check('G7 verified cookie identity only (resolveViewerV12144); no email from query / body', /resolveViewerV12144\(req, deps\)/.test(SRC) && !/req\.(query|body)\.email/.test(CODE));
  check('G8 fee figures only as a read-only advisory (SELECT from the canonical ledger view)', (CODE.match(/v_canonical_student_fee_ledger/g) || []).length >= 1 && !/(INSERT INTO|UPDATE)\s+v_canonical/i.test(CODE));

  console.log('H. Schema + migration');
  const db2 = makeDb(); db2.haveSchema = false; BM.STATE_V12180.schemaReady = false; BM.STATE_V12180.schemaTriedAt = 0;
  const okS = await BM.ensureSchemaV12180(db2.pool);
  check('H1 first use creates its own tables / columns (IF NOT EXISTS) — and nothing else', okS && db2.ddl.length === BM.SCHEMA_SQL_V12180.length && db2.ddl.every((s) => /student_batches_v12163|samyak_batch_(attendance|diary|audit)_v12180/.test(s) && /IF NOT EXISTS|CREATE OR REPLACE FUNCTION samyak_batch_audit_v12180_append_only|DO \$\$/.test(s)));
  const db3 = makeDb(); BM.STATE_V12180.schemaReady = false; BM.STATE_V12180.schemaTriedAt = 0;
  await BM.ensureSchemaV12180(db3.pool);
  check('H2 when the schema is already there: no DDL at all (read-only copies work)', db3.ddl.length === 0 && BM.STATE_V12180.schemaReady);
  const db4 = { pool: { query: async (s) => { if (/to_regclass\('public\.student_batches_v12163'\)/.test(s) && !/pg_trigger/.test(s)) return { rows: [{ ok: true }] }; if (/pg_trigger/.test(s)) return { rows: [{ ok: false }] }; throw new Error('cannot execute ALTER TABLE in a read-only transaction'); } } };
  BM.STATE_V12180.schemaReady = false; BM.STATE_V12180.schemaTriedAt = 0;
  check('H3 DDL refused → routes answer 409 "turns on after the release data step" (no crash)', (await BM.ensureSchemaV12180(db4.pool)) === false && /turns on after the release data step/.test(SRC));
  BM.STATE_V12180.schemaReady = true;
  const MIG = read(path.join(PORTAL, 'migrations', 'v12180', '001_batch_management.sql'));
  check('H4 migration file mirrors the server statements and carries an undo note + when it was applied', BM.SCHEMA_SQL_V12180.every((s) => MIG.includes(s.split('\n')[0].trim())) && /UNDO/.test(MIG) && /APPLIED on live 19-Dec-2026/.test(MIG));
  check('H5 attendance keyed (batch_id, enrollment_id, att_date); diary topic required; status P / A / L', /PRIMARY KEY \(batch_id, enrollment_id, att_date\)/.test(SRC) && /topic TEXT NOT NULL CHECK/.test(SRC) && /CHECK \(status IN \('P', 'A', 'L'\)\)/.test(SRC));
  check('H6 batch code unique among ACTIVE / PAUSED batches', /UNIQUE INDEX IF NOT EXISTS student_batches_v12163_code_active[^`]*status IN \('ACTIVE', 'PAUSED'\)/.test(SRC));

  console.log('I. Client tab + boot wiring');
  const CLI = read(path.join(PORTAL, 'public', 'portal-cdn', 'v260', 'samyak-v12180-batches.js'));
  const CLICODE = CLI.replace(/\/\*[\s\S]*?\*\//g, '');
  check('I1 separate "Batch Management" tab: pin in the top bar (float on phones), full-screen sheet with × and Esc', /id = 's180Pin'/.test(CLI) && /Batch Management/.test(CLI) && /s180-pin--float/.test(CLI) && /data-s180-close aria-label="Close">×/.test(CLI) && /ev\.key === 'Escape'/.test(CLI));
  check('I2 the tab shows only when the server says yes (partners never see it)', /\/api\/v12180\/batches-meta/.test(CLI) && /B\.has = Boolean\(r\.ok\)/.test(CLI));
  check('I3 wizard steps Branch → Course → Faculty → Days & time → Students → Review', /\['Branch', 'Course', 'Faculty', 'Days & time', 'Students', 'Review'\]/.test(CLI));
  check('I4 roll-call drawer: P / A / L, Mark All Present, remark, topic, homework', /Mark All Present/.test(CLI) && /\['P', 'A', 'L'\]/.test(CLI) && /data-rc-rem/.test(CLI) && /data-rc-topic/.test(CLI) && /data-rc-hw/.test(CLI));
  check('I5 My Batches, KPI strip, history + correction + audit list, unbatched → Assign to Batch', /My Batches/.test(CLI) && /Roll-Calls Pending/.test(CLI) && /Who changed what/.test(CLI) && /attendance\/correct/.test(CLI) && /Assign to Batch/.test(CLI));
  check('I6 no window.prompt / confirm / alert', !/\b(window\.)?(prompt|confirm|alert)\s*\(/.test(CLICODE));
  check('I7 phone layout rules (≤ 820 px) and 40 px+ tap targets', /@media \(max-width: 820px\)/.test(CLI) && /min-height:40px/.test(CLI));
  check('I8 the sheet never hides the page underneath (robot: no hidden stage)', !/data-s176-hidden|AppleOsStage[^\n]*setAttribute/.test(CLICODE) && /position:fixed; inset:0/.test(CLI));
  check('I9 Students → "Attendance & Batches" gets an "Open Batch Management" button (old list kept)', /s163Batches/.test(CLI) && /Open Batch Management/.test(CLI));
  const V970 = read(path.join(PORTAL, 'public', 'portal-cdn', 'v260', 'samyak-v970-muse3d-clean-ui-roles.js'));
  check('I10 the old "🗓️ Batches" pill opens the new tab (in-memory list only as a fallback)', /featureKey === 'BATCHES' && window\.SamyakV12180[^\n]*openTab\(\)/.test(V970));
  const BOOT = read(path.join(SERVER, 'samyak_v12154_boot_assets.js'));
  const HY = read(path.join(SERVER, 'mumbai_v34_hybrid_engine.js'));
  check('I11 loaded like the Verify tab: boot list + classic tag, right after samyak-v12176-verify.js', /samyak-v12176-verify\.js',\s*\n\s*'\/portal-cdn\/v260\/samyak-v12180-batches\.js'/.test(BOOT) && /samyak-v12176-verify\.js\?v=12176&g=196"><\/script>\n<script defer src="\/portal-cdn\/v260\/samyak-v12180-batches\.js\?v=12180&g=199">/.test(HY));
  const MAN = JSON.parse(read(path.join(PORTAL, 'public', 'portal-cdn', 'v260', 'samyak-bundles-v12154.json')));
  const bootFile = path.join(PORTAL, 'public', 'portal-cdn', 'v260', String((MAN.boot && (MAN.boot.file || MAN.boot.url)) || '').split('/').pop());
  check('I12 boot bundle rebuilt and contains the new tab', fs.existsSync(bootFile) && read(bootFile).includes('window.SamyakV12180'), bootFile);
  const IDX = read(path.join(SERVER, 'index.js'));
  check('I13 index.js mounts the routes after v12.1.79 with the v700 classifier', /mountSheetPresenceRoutesV12179\(app[^\n]*\n[^\n]*v12\.1\.80[^\n]*\n[^\n]*require\('\.\/samyak_v12180_batch_management'\);\n[^\n]*mountBatchManagementRoutesV12180\(app, \{ getPool: \(\) => pool, samyakV700 \}\)/.test(IDX));
  check('I14 no student-login attendance view in this release', BM.STUDENT_VIEW_V12180 === false && !/student-login|studentPortal/i.test(CLICODE));

  console.log('J. Invariants + docs');
  let gasDiff = '';
  try { gasDiff = execFileSync('git', ['-C', REPO, 'diff', '--name-only', 'origin/main', '--', 'gas'], { encoding: 'utf8' }).trim(); } catch (e) { gasDiff = 'git-error'; }
  check('J1 gas/ unchanged vs origin/main (GAS @352 frozen)', gasDiff === '', gasDiff);
  const RCPT = read(path.join(SERVER, 'samyak_v12132_admin_peaceful_receipt_engine.js'));
  check('J2 digital fee receipt pause untouched (disabledByCmd)', /disabledByCmd:\s*true/.test(RCPT));
  const BIBLE = read(path.join(REPO, 'docs', 'SAMYAK_PORTAL_BIBLE.md'));
  const REG = read(path.join(REPO, 'docs', 'VALIDATIONS_AND_RULES_REGISTRY.md'));
  check('J3 Bible documents v12.1.80 (routes, tables, switch)', /v12\.1\.80/.test(BIBLE) && /\/api\/v12180\/batches/.test(BIBLE) && /samyak_batch_attendance_v12180/.test(BIBLE) && /samyak_batch_audit_v12180/.test(BIBLE) && /SAMYAK_BATCH_CREATE_V12180/.test(BIBLE));
  check('J4 Registry documents the v12.1.80 rules', /v12\.1\.80/.test(REG) && /SAMYAK_BATCH_CREATE_V12180/.test(REG) && /BATCHES_FORBIDDEN_V12180/.test(REG) && /ATT_CORRECTION_NEEDS_MANAGER_V12180/.test(REG));

  console.log(`\nGate 199 (v12.1.80 Batch Management): ${pass}/${pass + fail} passed`);
  if (fail) { console.log('FAILED: ' + failures.join(' | ')); process.exit(1); }
  process.exit(0);
})().catch((e) => { console.error('Gate 199 crashed:', e && e.stack); process.exit(1); });
