'use strict';
/**
 * SAMYAK ONE PORTAL v12.1.63 (Gate 182) — Student Batches (Students → Attendance & Batches)
 * PostgreSQL student_batches_v12163 (the older in-memory LMS list lost every batch on restart).
 * Who can manage which batches:
 *   • CMD and Sub-Admins: every branch.
 *   • Rakesh (HR): every Brand-Owned + Head Office branch (Branch Master), full create / edit / close.
 *   • Branch staff: their own branches. Partners: their own centres only.
 * Students added to a batch must be enrolled at the same branch (checked against admissions).
 */

const VER_V12163_BT = 'v12.1.63-batches';
const branchMaster = require('./samyak_v12163_branch_master');
const MODES = ['CLASSROOM', 'ONLINE', 'HYBRID'];
const STATUSES = ['ACTIVE', 'PAUSED', 'COMPLETED', 'CANCELLED'];

function cleanStr(v) { return v == null ? '' : String(v).replace(/\u0000/g, '').trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function normEid(v) { return cleanStr(v).toUpperCase().replace(/^ID\s*[:-]?\s*/i, '').replace(/\s+/g, ''); }
function ymdOrNull(v) { const s = cleanStr(v); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null; }

/** Pure: which branches may this viewer manage? Returns { all: bool, set: Set<lower key> }. */
function batchScopeV12163(v) {
  if (!v) return { all: false, set: new Set() };
  if (v.isCmd || v.isSubAdmin) return { all: true, set: new Set() };
  const set = new Set();
  if (cleanStr(v.named).toUpperCase() === 'RAKESH') {
    for (const k of branchMaster.LIVE_V12163.boPlusHoSetLow) set.add(k);
  }
  for (const b of v.allowedBranches || []) set.add(branchMaster.keyOfV12163(b));
  return { all: false, set };
}
function canManageBranchV12163(scope, branch) {
  if (scope.all) return true;
  const k = branchMaster.keyOfV12163(branch);
  return Boolean(k) && (scope.set.has(k) || scope.set.has(cleanLow(branch)));
}

/** Pure: validate a create / edit body. */
function validateBatchV12163(b, partial) {
  const out = {};
  const errs = [];
  const take = (k, fn) => { if (b[k] !== undefined) out[k] = fn(b[k]); };
  take('branch', cleanStr); take('courseName', cleanStr); take('facultyName', cleanStr); take('slotLabel', cleanStr); take('notes', (x) => cleanStr(x).slice(0, 500));
  take('mode', (x) => cleanStr(x).toUpperCase()); take('status', (x) => cleanStr(x).toUpperCase());
  take('startDate', ymdOrNull); take('endDate', ymdOrNull);
  if (b.capacity !== undefined && b.capacity !== '' && b.capacity !== null) out.capacity = parseInt(b.capacity, 10);
  if (!partial) {
    if (!out.branch) errs.push('Choose a branch.');
    if (!out.courseName) errs.push('Choose a course.');
    if (!out.slotLabel) errs.push('Add a time slot (for example 10:00–11:30).');
  }
  if (out.mode && !MODES.includes(out.mode)) errs.push('Mode must be Classroom, Online or Hybrid.');
  if (out.status && !STATUSES.includes(out.status)) errs.push('Status must be Active, Paused, Completed or Cancelled.');
  if (out.capacity !== undefined && !(out.capacity >= 1 && out.capacity <= 200)) errs.push('Capacity must be 1–200.');
  if (out.startDate && out.endDate && out.endDate < out.startDate) errs.push('End date is before the start date.');
  return { ok: errs.length === 0, errors: errs, value: out };
}

function rowOut(r) {
  const st = Array.isArray(r.students_json) ? r.students_json : [];
  return {
    batchId: r.batch_id, branch: r.branch, courseName: r.course_name, facultyName: r.faculty_name || '', slotLabel: r.slot_label || '',
    mode: r.mode, startDate: r.start_date ? new Date(r.start_date).toISOString().slice(0, 10) : '', endDate: r.end_date ? new Date(r.end_date).toISOString().slice(0, 10) : '',
    capacity: r.capacity, status: r.status, students: st, studentCount: st.length, notes: r.notes || '',
    createdBy: cleanStr(r.created_by).split('@')[0], updatedAt: r.updated_at
  };
}

async function tablePresent(pool) {
  try { return (await pool.query(`SELECT to_regclass('public.student_batches_v12163') IS NOT NULL AS ok`)).rows[0].ok; } catch (_e) { return false; }
}

async function checkStudentsV12163(pool, branch, eids) {
  const ids = Array.from(new Set((eids || []).map(normEid).filter(Boolean))).slice(0, 200);
  if (!ids.length) return { ok: true, ids: [], missing: [], otherBranch: [] };
  const r = await pool.query(`SELECT UPPER(REGEXP_REPLACE(enrollment_id, '\\s+', '', 'g')) AS eid, a.branch_code,
        COALESCE(NULLIF(TRIM(b.canonical_branch), ''), b.branch_name) AS branch
      FROM admissions a LEFT JOIN branches b ON b.branch_code = a.branch_code
     WHERE UPPER(REGEXP_REPLACE(enrollment_id, '\\s+', '', 'g')) = ANY($1)`, [ids]);
  const found = new Map(r.rows.map((x) => [x.eid, x]));
  const missing = ids.filter((i) => !found.has(i));
  const bk = branchMaster.keyOfV12163(branch);
  const otherBranch = ids.filter((i) => found.has(i) && branchMaster.keyOfV12163(found.get(i).branch) !== bk);
  return { ok: !missing.length && !otherBranch.length, ids, missing, otherBranch };
}

function mountV12163BatchRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const v44 = require('./samyak_v12144_mega_release_engine');
  const viewerOf = (req) => { try { return v44.resolveViewerV12144(req, deps); } catch (_e) { return null; } };
  const need = async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = viewerOf(req);
    if (!v) { res.status(401).json({ ok: false, code: 'AUTH_REQUIRED_V12163', error: 'Sign in required.' }); return null; }
    if (v.isPartner || v.isArpita || v.isMamta) { res.status(403).json({ ok: false, code: 'PARTNER_FORBIDDEN_V12163', error: 'Batches are managed by the Samyak team.' }); return null; }
    const pool = getPool();
    if (!pool) { res.status(503).json({ ok: false, error: 'Database unavailable.' }); return null; }
    if (!(await tablePresent(pool))) { res.status(409).json({ ok: false, code: 'BATCHES_NOT_READY_V12163', error: 'Batches turn on after the release data step.' }); return null; }
    return { v, pool, scope: batchScopeV12163(v) };
  };

  app.get('/api/v12163/batches', async (req, res) => {
    const c = await need(req, res); if (!c) return;
    const status = cleanStr(req.query.status).toUpperCase();
    const q = cleanLow(req.query.q);
    const branch = cleanStr(req.query.branch);
    const r = await c.pool.query(`SELECT /* samyak:heavy-read */ * FROM student_batches_v12163 ORDER BY (status = 'ACTIVE') DESC, updated_at DESC LIMIT 2000`);
    let rows = r.rows.filter((x) => canManageBranchV12163(c.scope, x.branch)).map(rowOut);
    if (STATUSES.includes(status)) rows = rows.filter((x) => x.status === status);
    if (branch) rows = rows.filter((x) => branchMaster.keyOfV12163(x.branch) === branchMaster.keyOfV12163(branch));
    if (q) rows = rows.filter((x) => `${x.batchId} ${x.courseName} ${x.facultyName} ${x.slotLabel} ${x.branch} ${x.students.join(' ')}`.toLowerCase().includes(q));
    const branches = c.scope.all ? branchMaster.LIVE_V12163.boPlusHoNames.concat(branchMaster.LIVE_V12163.canonicalRows.filter((x) => x.ownershipType === 'FRANCHISE' && x.status === 'ACTIVE').map((x) => x.canonical))
      : branchMaster.LIVE_V12163.canonicalRows.filter((x) => canManageBranchV12163(c.scope, x.canonical)).map((x) => x.canonical);
    return res.json({ ok: true, version: VER_V12163_BT, canCreate: Boolean(c.scope.all || c.scope.set.size), branches: Array.from(new Set(branches)).sort(), modes: MODES, statuses: STATUSES, batches: rows });
  });

  app.post('/api/v12163/batches', async (req, res) => {
    const c = await need(req, res); if (!c) return;
    const val = validateBatchV12163(req.body || {}, false);
    if (!val.ok) return res.status(400).json({ ok: false, error: val.errors.join(' ') });
    const x = val.value;
    if (!canManageBranchV12163(c.scope, x.branch)) return res.status(403).json({ ok: false, code: 'BATCH_BRANCH_FORBIDDEN_V12163', error: 'You cannot create batches for this branch.' });
    const chk = await checkStudentsV12163(c.pool, x.branch, (req.body || {}).students);
    if (!chk.ok) return res.status(400).json({ ok: false, error: `${chk.missing.length ? `Not found: ${chk.missing.join(', ')}. ` : ''}${chk.otherBranch.length ? `Enrolled at another branch: ${chk.otherBranch.join(', ')}.` : ''}`.trim() });
    const id = `BAT-${new Date(Date.now() + 19800000).toISOString().slice(2, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;
    const r = await c.pool.query(`INSERT INTO student_batches_v12163 (batch_id, branch, course_name, faculty_name, slot_label, mode, start_date, end_date, capacity, students_json, notes, created_by, updated_by)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11, $12, $12) RETURNING *`,
    [id, x.branch, x.courseName, x.facultyName || null, x.slotLabel, x.mode || 'CLASSROOM', x.startDate || null, x.endDate || null, x.capacity || null, JSON.stringify(chk.ids), x.notes || null, cleanLow(c.v.email)]);
    return res.json({ ok: true, batch: rowOut(r.rows[0]) });
  });

  app.patch('/api/v12163/batches/:id', async (req, res) => {
    const c = await need(req, res); if (!c) return;
    const cur = (await c.pool.query(`SELECT * FROM student_batches_v12163 WHERE batch_id = $1`, [cleanStr(req.params.id)])).rows[0];
    if (!cur) return res.status(404).json({ ok: false, error: 'Batch not found.' });
    if (!canManageBranchV12163(c.scope, cur.branch)) return res.status(403).json({ ok: false, code: 'BATCH_BRANCH_FORBIDDEN_V12163', error: 'You cannot change batches of this branch.' });
    const b = req.body || {};
    const val = validateBatchV12163(b, true);
    if (!val.ok) return res.status(400).json({ ok: false, error: val.errors.join(' ') });
    const x = val.value;
    if (x.branch && !canManageBranchV12163(c.scope, x.branch)) return res.status(403).json({ ok: false, code: 'BATCH_BRANCH_FORBIDDEN_V12163', error: 'You cannot move a batch to that branch.' });
    let students = Array.isArray(cur.students_json) ? cur.students_json.slice() : [];
    if (Array.isArray(b.students)) students = b.students;
    if (Array.isArray(b.addStudents)) students = students.concat(b.addStudents);
    if (Array.isArray(b.removeStudents)) { const rm = new Set(b.removeStudents.map(normEid)); students = students.filter((s) => !rm.has(normEid(s))); }
    const chk = await checkStudentsV12163(c.pool, x.branch || cur.branch, students);
    if (!chk.ok) return res.status(400).json({ ok: false, error: `${chk.missing.length ? `Not found: ${chk.missing.join(', ')}. ` : ''}${chk.otherBranch.length ? `Enrolled at another branch: ${chk.otherBranch.join(', ')}.` : ''}`.trim() });
    const cap = x.capacity !== undefined ? x.capacity : cur.capacity;
    if (cap && chk.ids.length > cap) return res.status(400).json({ ok: false, error: `This batch is full (${cap}).` });
    const r = await c.pool.query(`UPDATE student_batches_v12163 SET
          branch = COALESCE($2, branch), course_name = COALESCE($3, course_name), faculty_name = COALESCE($4, faculty_name),
          slot_label = COALESCE($5, slot_label), mode = COALESCE($6, mode), start_date = COALESCE($7::date, start_date), end_date = COALESCE($8::date, end_date),
          capacity = COALESCE($9, capacity), status = COALESCE($10, status), notes = COALESCE($11, notes), students_json = $12::jsonb,
          updated_by = $13, updated_at = NOW()
        WHERE batch_id = $1 RETURNING *`,
    [cur.batch_id, x.branch || null, x.courseName || null, x.facultyName !== undefined ? x.facultyName : null, x.slotLabel || null, x.mode || null,
      x.startDate || null, x.endDate || null, x.capacity || null, x.status || null, x.notes !== undefined ? x.notes : null, JSON.stringify(chk.ids), cleanLow(c.v.email)]);
    return res.json({ ok: true, batch: rowOut(r.rows[0]) });
  });
}

module.exports = { VER_V12163_BT, batchScopeV12163, canManageBranchV12163, validateBatchV12163, mountV12163BatchRoutes };
