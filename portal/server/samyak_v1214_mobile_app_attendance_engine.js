'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.4 — ROLE-WISE MOBILE APP MODE, 1-TAP SELF PUNCH
 * & 1-TAP STUDENT BATCH ATTENDANCE BACKEND ENGINE
 * ============================================================================
 * Persists directly into existing PostgreSQL tables:
 *   - staff_presence_events (v10.9.5) for 1-tap Self Punch In / Punch Out
 *   - batches & batch_sessions_attendance (v10.9.0) for 1-tap [P]/[A] ticks
 * Strictly enforces View As RBAC (MM Personal Hub strictly real CMD only!).
 * ============================================================================
 */

const crypto = require('crypto');

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }

function getIstPartsV1214(dateObj = new Date()) {
  const ist = new Date(dateObj.getTime() + 19800000);
  const ymd = ist.toISOString().slice(0, 10);
  const hh = ist.getUTCHours();
  const mm = String(ist.getUTCMinutes()).padStart(2, '0');
  const ampm = hh >= 12 ? 'PM' : 'AM';
  const h12 = String((hh % 12) || 12).padStart(2, '0');
  return {
    ymd,
    time12: `${h12}:${mm} ${ampm} IST`,
    isoIst: `${ymd}T${String(hh).padStart(2, '0')}:${mm}:${String(ist.getUTCSeconds()).padStart(2, '0')}+05:30`
  };
}

/**
 * Role-Wise Mobile Bottom Dock resolver (strictly respects View As RBAC).
 */
function resolveMobileDockConfigV1214({ email = '', realEmail = '', viewAsRole = '', role = '', allowedBranches = [] } = {}) {
  const em = cleanLow(email);
  const realEm = cleanLow(realEmail || email);
  const vaRole = cleanStr(viewAsRole);
  const isViewAs = Boolean(vaRole || (realEm && em && realEm !== em));
  const effRoleLow = cleanLow(vaRole || role || '');
  const isStrictRealCmd = realEm === 'mmittal2000@gmail.com' && !isViewAs && (!vaRole || effRoleLow === 'cmd' || effRoleLow === 'superadmin');

  let persona = 'Counselor';
  if (isStrictRealCmd) {
    persona = 'CMD';
  } else if (effRoleLow.includes('partner') || effRoleLow.includes('franchise')) {
    persona = 'Partner';
  } else if (effRoleLow.includes('faculty') || effRoleLow.includes('trainer') || effRoleLow.includes('teacher')) {
    persona = 'Faculty';
  } else if (
    effRoleLow.includes('account') || effRoleLow.includes('hisab') || effRoleLow.includes('finance') ||
    effRoleLow.includes('sub-admin') || effRoleLow.includes('subadmin') || effRoleLow.includes('admin') || effRoleLow.includes('audit')
  ) {
    persona = 'Accounts / Sub-Admin';
  } else {
    persona = 'Counselor';
  }

  const DOCK_BY_PERSONA = {
    CMD: [
      { id: 'pulse', label: 'Pulse', icon: '⚡' },
      { id: 'approvals_risk', label: 'Approvals & Risk', icon: '🛡️' },
      { id: 'mm_personal', label: 'MM Personal', icon: '🏠' },
      { id: 'reminders', label: 'Reminders', icon: '✅' }
    ],
    Counselor: [
      { id: 'home_punch', label: 'Home / Punch', icon: '🏠' },
      { id: 'leads', label: 'Leads', icon: '📞' },
      { id: 'quick_forms', label: 'Quick Forms', icon: '📝' },
      { id: 'reminders', label: 'Reminders', icon: '✅' }
    ],
    Faculty: [
      { id: 'home_punch', label: 'Home / Punch', icon: '🏠' },
      { id: 'batch_attendance', label: 'Attendance', icon: '✔️' },
      { id: 'syllabus_tick', label: 'Syllabus', icon: '📚' },
      { id: 'reminders', label: 'Reminders', icon: '✅' }
    ],
    Partner: [
      { id: 'pulse', label: 'Pulse', icon: '⚡' },
      { id: 'leads', label: 'Leads', icon: '📞' },
      { id: 'quick_forms', label: 'Quick Forms', icon: '📝' },
      { id: 'student_ticks', label: 'Student Ticks', icon: '🎓' }
    ],
    'Accounts / Sub-Admin': [
      { id: 'home_punch', label: 'Home / Punch', icon: '🏠' },
      { id: 'approvals', label: 'Approvals', icon: '✔️' },
      { id: 'dues', label: 'Dues', icon: '💰' },
      { id: 'reminders', label: 'Reminders', icon: '✅' }
    ]
  };

  const dockItems = DOCK_BY_PERSONA[persona] || DOCK_BY_PERSONA.Counselor;
  const primaryBranch = (Array.isArray(allowedBranches) && allowedBranches[0]) || 'RJ - Jaipur - Corporate Office';

  return {
    persona,
    isViewAs,
    allowPersonalHub: isStrictRealCmd,
    showSelfPunch: persona !== 'Partner',
    dockItems,
    primaryBranch,
    todayIstYmd: getIstPartsV1214().ymd
  };
}

// In-memory fallbacks strictly for isolated unit testing without PostgreSQL
const MEM_PUNCH_EVENTS_V1214 = [];
const MEM_BATCH_ATT_V1214 = [];

function mountV1214MobileAppAttendanceRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const samyakV700 = deps.samyakV700 || null;

  function resolveReqViewer(req) {
    const email = cleanLow((req.query && req.query.email) || (req.body && req.body.email) || (req.headers && req.headers['x-samyak-user']) || '');
    const realEmail = cleanLow((req.query && req.query.realEmail) || (req.body && req.body.realEmail) || (req.headers && req.headers['x-samyak-real-user']) || email);
    const viewAsRole = cleanStr((req.query && req.query.viewAsRole) || (req.body && req.body.viewAsRole) || '');
    if (samyakV700 && typeof samyakV700.classifyViewerAccessV700 === 'function') {
      const v = samyakV700.classifyViewerAccessV700(email, viewAsRole, realEmail);
      return Object.assign({}, v, { email: email || v.email, realEmail: realEmail || email || v.email, viewAsRole });
    }
    return {
      email,
      realEmail: realEmail || email,
      viewAsRole,
      role: viewAsRole || (email === 'mmittal2000@gmail.com' ? 'CMD' : 'Counselor'),
      staffName: email,
      canViewAllBranches: email === 'mmittal2000@gmail.com' && !viewAsRole,
      allowedBranches: ['RJ - Jaipur - Corporate Office']
    };
  }

  // -------------------------------------------------------------------------
  // 1. Role-Wise Mobile Dock & App Shell Configuration
  // -------------------------------------------------------------------------
  app.get('/api/v1214/mobile/dock-config', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = resolveReqViewer(req);
    if (!v.email) {
      return res.status(401).json({ ok: false, whatFailed: 'Sign in required.', why: 'Mobile dock is role-scoped.', howToFix: 'Sign in with Google.' });
    }
    const cfg = resolveMobileDockConfigV1214({
      email: v.email,
      realEmail: v.realEmail,
      viewAsRole: v.viewAsRole,
      role: v.roleDisplay || v.role,
      allowedBranches: v.allowedBranches || []
    });
    return res.status(200).json(Object.assign({ ok: true, version: 'v12.1.4' }, cfg));
  });

  // -------------------------------------------------------------------------
  // 2. 1-Tap Staff Self Punch In / Punch Out (Persisted to staff_presence_events)
  // -------------------------------------------------------------------------
  app.get('/api/v1214/mobile/self-punch/today', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = resolveReqViewer(req);
    if (!v.email) return res.status(401).json({ ok: false, whatFailed: 'Sign in required.', why: 'Attendance is tied to your staff email.', howToFix: 'Sign in with Google.' });
    const ist = getIstPartsV1214();
    const pool = getPool();

    try {
      let events = [];
      if (pool && typeof pool.query === 'function') {
        const r = await pool.query(
          `SELECT event_id, event_type, event_ts, branch_code, trust_status
             FROM staff_presence_events
            WHERE LOWER(TRIM(staff_email)) = $1
              AND TO_CHAR((event_ts AT TIME ZONE 'Asia/Kolkata'), 'YYYY-MM-DD') = $2
            ORDER BY event_ts DESC
            LIMIT 20`,
          [v.email, ist.ymd]
        ).catch(() => ({ rows: [] }));
        events = (r.rows || []).map((row) => ({
          eventId: row.event_id,
          action: cleanStr(row.event_type).toUpperCase(),
          branchCode: row.branch_code,
          timeIst: getIstPartsV1214(new Date(row.event_ts)).time12,
          eventTs: row.event_ts
        }));
      } else {
        events = MEM_PUNCH_EVENTS_V1214.filter((e) => e.staffEmail === v.email && e.ymd === ist.ymd);
      }

      const last = events[0] || null;
      const isPunchedIn = Boolean(last && (last.action === 'PUNCH_IN' || last.action === 'CHECK_IN'));
      return res.status(200).json({
        ok: true,
        todayYmd: ist.ymd,
        nowIst: ist.time12,
        status: isPunchedIn ? 'PUNCHED_IN' : 'PUNCHED_OUT',
        nextAction: isPunchedIn ? 'PUNCH_OUT' : 'PUNCH_IN',
        lastEvent: last,
        todayEvents: events
      });
    } catch (err) {
      return res.status(500).json({ ok: false, whatFailed: 'Could not read today\'s punch status.', why: err.message, howToFix: 'Tap Refresh and try again.' });
    }
  });

  app.post('/api/v1214/mobile/self-punch', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = resolveReqViewer(req);
    if (!v.email) return res.status(401).json({ ok: false, whatFailed: 'Sign in required.', why: 'Cannot punch without an active session.', howToFix: 'Sign in with Google.' });

    const body = req.body || {};
    const actionRaw = cleanStr(body.action || 'PUNCH_IN').toUpperCase();
    const action = (actionRaw === 'PUNCH_OUT' || actionRaw === 'CHECK_OUT' || actionRaw === 'OUT') ? 'PUNCH_OUT' : 'PUNCH_IN';
    const branchCode = cleanStr(body.branch || (Array.isArray(v.allowedBranches) && v.allowedBranches[0]) || 'RJ - Jaipur - Corporate Office');
    const now = new Date();
    const ist = getIstPartsV1214(now);
    const eventId = `MPUNCH-${ist.ymd.replace(/-/g, '')}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const clientIp = cleanStr((req.headers && (req.headers['cf-connecting-ip'] || req.headers['x-forwarded-for'])) || req.ip || 'mobile').split(',')[0].trim();

    const pool = getPool();
    try {
      if (pool && typeof pool.query === 'function') {
        await pool.query(
          `INSERT INTO staff_presence_events
             (event_id, staff_email, staff_name, branch_code, event_type, event_ts, client_ip, kiosk_fingerprint, liveness_verified, trust_status, meta_json)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, TRUE, 'MOBILE_1TAP_V1214', $9::jsonb)`,
          [
            eventId,
            v.email,
            cleanStr(v.staffName || v.name || v.email),
            branchCode,
            action,
            now.toISOString(),
            clientIp,
            cleanStr(body.deviceFingerprint || 'mobile-pwa-v1214'),
            JSON.stringify({ source: 'MOBILE_APP_MODE_V1214', istTime: ist.time12, branch: branchCode })
          ]
        );
      } else {
        MEM_PUNCH_EVENTS_V1214.unshift({
          eventId,
          staffEmail: v.email,
          action,
          branchCode,
          ymd: ist.ymd,
          timeIst: ist.time12,
          eventTs: now.toISOString()
        });
      }

      return res.status(201).json({
        ok: true,
        eventId,
        action,
        status: action === 'PUNCH_IN' ? 'PUNCHED_IN' : 'PUNCHED_OUT',
        nextAction: action === 'PUNCH_IN' ? 'PUNCH_OUT' : 'PUNCH_IN',
        branchCode,
        timeIst: ist.time12,
        todayYmd: ist.ymd,
        message: `${action === 'PUNCH_IN' ? 'Punched In' : 'Punched Out'} at ${ist.time12}`
      });
    } catch (err) {
      return res.status(500).json({
        ok: false,
        whatFailed: 'Punch could not be saved.',
        why: err.message,
        howToFix: 'Check internet connection and tap Punch again.'
      });
    }
  });

  // -------------------------------------------------------------------------
  // 3. Mobile-First 1-Tap Student Batch Attendance ([P] / [A] Ticks)
  // -------------------------------------------------------------------------
  app.get('/api/v1214/mobile/batches', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = resolveReqViewer(req);
    if (!v.email) return res.status(401).json({ ok: false, whatFailed: 'Sign in required.', why: 'Batches are branch-scoped.', howToFix: 'Sign in with Google.' });

    const allowed = Array.isArray(v.allowedBranches) ? v.allowedBranches.filter(Boolean) : [];
    const allowedLow = new Set(allowed.map(cleanLow));
    const canAll = Boolean(v.canViewAllBranches && !v.viewAsRole);
    const pool = getPool();

    try {
      let batches = [];
      if (pool && typeof pool.query === 'function') {
        const bRes = await pool.query(
          `SELECT batch_id, course_code, course_name, branch_code, faculty_staff_code, faculty_name, slot_label, roster_json, status
             FROM batches
            WHERE UPPER(COALESCE(status, 'ACTIVE')) = 'ACTIVE'
            ORDER BY updated_at DESC
            LIMIT 40`
        ).catch(() => ({ rows: [] }));

        for (const row of (bRes.rows || [])) {
          if (!canAll && allowedLow.size > 0 && !allowedLow.has(cleanLow(row.branch_code))) continue;
          const roster = Array.isArray(row.roster_json) ? row.roster_json : [];
          batches.push({
            batchId: row.batch_id,
            courseCode: row.course_code,
            courseName: row.course_name,
            branchCode: row.branch_code,
            facultyName: row.faculty_name || 'Assigned Faculty',
            slotLabel: row.slot_label || 'Morning 10:00 AM',
            roster: roster.map((s) => ({
              enrolmentId: cleanStr(s.enrolmentId || s.enrolment_id || s.id),
              studentName: cleanStr(s.studentName || s.student_name || s.name || 'Student')
            })).filter((s) => s.enrolmentId)
          });
        }

        // If no formal batches exist yet for this branch, build live active-student batch slots from PostgreSQL admissions
        if (!batches.length) {
          const targetBranch = allowed[0] || '';
          const aRes = await pool.query(
            `SELECT a.enrollment_id, a.student_name, COALESCE(a.course_name, 'Active Course') AS course_name,
                    COALESCE(b.branch_name, a.branch_code, 'Active Branch') AS branch_label
               FROM admissions a
               LEFT JOIN branches b ON b.branch_code = a.branch_code
              WHERE COALESCE(a.student_name, '') !~* '(sanity|probe|dry check|dry run|auto probe)'
                AND COALESCE(a.status, '') !~* '(cancel|void|drop)'
                AND ($1 = '' OR LOWER(TRIM(COALESCE(b.branch_name, a.branch_code, ''))) = LOWER(TRIM($1)))
              ORDER BY a.created_at DESC NULLS LAST
              LIMIT 25`,
            [canAll ? '' : targetBranch]
          ).catch(() => ({ rows: [] }));

          const grouped = new Map();
          for (const row of (aRes.rows || [])) {
            const key = `${row.branch_label}::${row.course_name}`;
            if (!grouped.has(key)) {
              grouped.set(key, {
                batchId: `LIVE-${crypto.createHash('md5').update(key).digest('hex').slice(0, 8).toUpperCase()}`,
                courseCode: 'LIVE',
                courseName: row.course_name,
                branchCode: row.branch_label,
                facultyName: cleanStr(v.staffName || 'Branch Faculty'),
                slotLabel: 'Active Batch',
                roster: []
              });
            }
            grouped.get(key).roster.push({
              enrolmentId: cleanStr(row.enrollment_id),
              studentName: cleanStr(row.student_name)
            });
          }
          batches = Array.from(grouped.values()).slice(0, 12);
        }
      } else {
        batches = [
          {
            batchId: 'BAT-TEST-101',
            courseCode: 'DA-PY',
            courseName: 'Data Analytics & Python',
            branchCode: allowed[0] || 'RJ - Jaipur - Pratap Nagar',
            facultyName: cleanStr(v.staffName || 'Faculty'),
            slotLabel: '10:00 AM – 11:30 AM',
            roster: [
              { enrolmentId: '2612-30001', studentName: 'Aarav Sharma' },
              { enrolmentId: '2612-30002', studentName: 'Diya Verma' },
              { enrolmentId: '2612-30003', studentName: 'Rohan Gupta' }
            ]
          }
        ];
      }

      return res.status(200).json({
        ok: true,
        todayYmd: getIstPartsV1214().ymd,
        batches
      });
    } catch (err) {
      return res.status(500).json({ ok: false, whatFailed: 'Could not load batches.', why: err.message, howToFix: 'Pull to refresh or tap Retry.' });
    }
  });

  app.post('/api/v1214/mobile/batch-attendance', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = resolveReqViewer(req);
    if (!v.email) return res.status(401).json({ ok: false, whatFailed: 'Sign in required.', why: 'Session expired.', howToFix: 'Sign in with Google.' });

    const body = req.body || {};
    const batchId = cleanStr(body.batchId);
    const marks = Array.isArray(body.marks) ? body.marks : [];
    if (!batchId || !marks.length) {
      return res.status(400).json({
        ok: false,
        code: 'ATTENDANCE_MARKS_REQUIRED',
        whatFailed: 'No student attendance marks to save.',
        why: 'Select a batch and mark at least one student as Present [P] or Absent [A].',
        howToFix: 'Tap [P] or [A] beside students and tap Save Attendance.'
      });
    }

    const sessionDate = cleanStr(body.sessionDate || getIstPartsV1214().ymd).slice(0, 10);
    const normalized = marks.map((m) => ({
      enrolmentId: cleanStr(m.enrolmentId || m.id),
      studentName: cleanStr(m.studentName || m.name),
      status: cleanStr(m.status || 'P').toUpperCase() === 'A' ? 'A' : 'P'
    })).filter((m) => m.enrolmentId || m.studentName);

    const presentCount = normalized.filter((m) => m.status === 'P').length;
    const absentCount = normalized.length - presentCount;
    const sessionId = `MSESS-${sessionDate.replace(/-/g, '')}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const facultyCode = cleanStr(body.facultyStaffCode || v.facultyCode || v.email.split('@')[0]).slice(0, 32);
    const summary = `${presentCount} Present · ${absentCount} Absent saved`;

    const pool = getPool();
    try {
      if (pool && typeof pool.query === 'function') {
        await pool.query(
          `INSERT INTO batch_sessions_attendance
             (session_id, batch_id, session_date, faculty_staff_code, attendance_json, present_count, total_students, completed_bullet_ids_json, submitted_by, duration_seconds)
           VALUES ($1, $2, $3::date, $4, $5::jsonb, $6, $7, $8::jsonb, $9, $10)`,
          [
            sessionId,
            batchId,
            sessionDate,
            facultyCode,
            JSON.stringify(normalized),
            presentCount,
            normalized.length,
            JSON.stringify(Array.isArray(body.completedBullets) ? body.completedBullets : []),
            v.email,
            Math.max(1, Math.min(600, Number(body.durationSeconds || 12)))
          ]
        );
        await pool.query(
          `UPDATE batches SET completed_sessions = completed_sessions + 1, updated_at = NOW() WHERE batch_id = $1`,
          [batchId]
        ).catch(() => {});
      } else {
        MEM_BATCH_ATT_V1214.unshift({
          sessionId,
          batchId,
          sessionDate,
          presentCount,
          absentCount,
          totalStudents: normalized.length,
          submittedBy: v.email
        });
      }

      return res.status(201).json({
        ok: true,
        sessionId,
        batchId,
        sessionDate,
        presentCount,
        absentCount,
        totalStudents: normalized.length,
        summary,
        message: summary
      });
    } catch (err) {
      return res.status(500).json({
        ok: false,
        whatFailed: 'Attendance could not be saved.',
        why: err.message,
        howToFix: 'Check your network and tap Save Attendance again.'
      });
    }
  });
}

module.exports = {
  resolveMobileDockConfigV1214,
  getIstPartsV1214,
  mountV1214MobileAppAttendanceRoutes
};
