/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.44b — Bank-Grade Integrity + Unified Role-Based Tasks (Gate 161)
 * ----------------------------------------------------------------------------
 *  Track C  ✅ Tasks hub (role-scoped, I / We aware):
 *           My Tasks (TickTick-style: tasks, subtasks, dependencies), Corrections, Onboarding Approvals,
 *           Approvals & Flags, Discrepancies. Corrections / Onboarding actions reuse the existing
 *           /api/v76/corrections/act and /api/v12143/onboarding/act routes (maker-checker + zero salary).
 *  Track D  Read-only PG-vs-Sheets rupee diff (Cloud Run service account, zero personal OAuth),
 *           single 1-way Hisab outbox worker (DRY_RUN unless SAMYAK_V12144B_HISAB_OUTBOX_MODE=LIVE),
 *           hourly + 22:00 IST ₹1-tolerance integrity watchdog.
 *  Never creates tables (migrations 006–008); in-memory fallback until COMMIT. Never sends mail unless
 *  SAMYAK_V12144B_RECON_EMAIL_MODE=LIVE and a CMD / Accounts user presses Send.
 *  Env names (values never logged): SAMYAK_V12144B_TASKS_HUB, SAMYAK_V12144B_HISAB_OUTBOX_MODE,
 *  SAMYAK_V12144B_HISAB_TAB, SAMYAK_V12144B_RECON_EMAIL_MODE, SAMYAK_V12144B_SHEETS_DIFF.
 * ============================================================================ */
'use strict';

const crypto = require('crypto');

const VER_V12144B = 'v12.1.44b-BANK-GRADE-TASKS';

const SHEET_IDS_V12144B = Object.freeze({
  ADMISSIONS_2026: '1-EgMJYi3-5bj-dAHJLtKxbdbcnHUSbtKmCeGzH8yTdM',
  FEES_RECEIVED_2026: '1L-1w-VqKiI7ElO55D5JMQk9LqkQ_trzvNSkgA-dyOUc',
  HISAB_KITAB: '113VEkNIcCGdsG-3dm7Q5TFDipUrAe8lzo1vSj5JtT78'
});

const TASK_STATUSES_V12144B = ['OPEN', 'IN_PROGRESS', 'DONE', 'CANCELLED'];
const TASK_PRIORITIES_V12144B = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];
const ROLE_TAGS_V12144B = ['CMD', 'ADMIN', 'ACCOUNTS', 'AUDIT', 'HR'];
const HUB_TABS_V12144B = ['MY_TASKS', 'CORRECTIONS', 'ONBOARDING', 'APPROVALS', 'DISCREPANCIES'];

function cleanStr(v) { return v == null ? '' : String(v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function nowIstV12144b() { return new Date(Date.now() + 19800000).toISOString().slice(0, 16).replace('T', ' ') + ' IST'; }
function todayIstYmdV12144b() { return new Date(Date.now() + 19800000).toISOString().slice(0, 10); }
function hasPool(pool) { return Boolean(pool && typeof pool.query === 'function'); }
function newIdV12144b(prefix) {
  return `${prefix}-${todayIstYmdV12144b().slice(2).replace(/-/g, '')}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}
async function tableExistsV12144b(pool, name) {
  if (!hasPool(pool)) return false;
  try { const r = await pool.query('SELECT to_regclass($1) AS t', [name]); return Boolean(r.rows && r.rows[0] && r.rows[0].t); } catch (_e) { return false; }
}

// ============================================================================
// Viewer + role scoping (server-side only; the client never decides visibility)
// ============================================================================
function resolveViewerV12144b(req, deps) {
  let v = null;
  try { v = require('./samyak_v12144_mega_release_engine').resolveViewerV12144(req, deps); } catch (_e) { v = null; }
  return v;
}

/** Role tags a viewer acts for (tasks routed to a role are "assigned to me" for its members). */
function roleTagsForViewerV12144b(viewer) {
  if (!viewer) return [];
  const tags = new Set();
  if (viewer.isCmd) tags.add('CMD');
  if (viewer.isSubAdmin) tags.add('ADMIN');
  if (viewer.isAccounts || viewer.named === 'SHANKAR') tags.add('ACCOUNTS');
  if (viewer.isAudit) tags.add('AUDIT');
  if (viewer.isHr || viewer.named === 'MONIKA' || viewer.named === 'PRIYANKA') tags.add('HR');
  // v12.1.58 (Gate 177): owning-team tags so re-routed tickets reach the real team instead of CMD.
  if (viewer.isFranchiseTeam) tags.add('FRANCHISE');
  if (viewer.named === 'PRIYANKA') tags.add('PARTNER_SUPPORT');
  try {
    const hd = require('./samyak_v1219_helpdesk_ticketing_engine');
    if ((hd.ANKIT_EMAILS_V1219 || []).map(cleanLow).includes(cleanLow(viewer.email))) tags.add('TECH');
  } catch (_e) { /* ignore */ }
  if (!viewer.isCmd && !viewer.isSubAdmin) {
    for (const b of viewer.allowedBranches || []) if (cleanStr(b)) tags.add(`BRANCH:${cleanStr(b)}`);
  }
  return Array.from(tags);
}

function isOrgWideViewerV12144b(viewer) { return Boolean(viewer && (viewer.isCmd || viewer.isSubAdmin)); }
function canSeeDiscrepanciesV12144b(viewer) {
  return Boolean(viewer && (viewer.isCmd || viewer.isSubAdmin || viewer.isAccounts || viewer.isAudit || viewer.named === 'SHANKAR'));
}
function canSendReconEmailV12144b(viewer) {
  return Boolean(viewer && (viewer.isCmd || viewer.isAccounts || viewer.named === 'SHANKAR'));
}
function canSeeOnboardingV12144b(viewer) {
  // Mirrors the /api/v12143/onboarding/queue allow-list (HR = Monika / Priyanka; Rakesh = Gate 2) so the tab never 403s.
  return Boolean(viewer && (viewer.isCmd || viewer.isSubAdmin || ['MONIKA', 'PRIYANKA', 'RAKESH'].includes(viewer.named)));
}

/** The sub-tabs a role may open (Track C role matrix). Anything else → 403. */
function hubTabsForViewerV12144b(viewer) {
  if (!viewer) return [];
  if (viewer.isCmd || viewer.isSubAdmin) return HUB_TABS_V12144B.slice();
  const tabs = new Set(['MY_TASKS']);
  const tags = roleTagsForViewerV12144b(viewer);
  if (tags.includes('ACCOUNTS')) ['CORRECTIONS', 'APPROVALS', 'DISCREPANCIES'].forEach(t => tabs.add(t));
  if (tags.includes('AUDIT')) ['APPROVALS', 'CORRECTIONS', 'DISCREPANCIES'].forEach(t => tabs.add(t));
  if (canSeeOnboardingV12144b(viewer)) tabs.add('ONBOARDING');
  if (!tags.includes('ACCOUNTS') && !tags.includes('AUDIT') && !tags.includes('HR')) tabs.add('CORRECTIONS'); // own branch only
  return HUB_TABS_V12144B.filter(t => tabs.has(t));
}

function branchInScopeV12144b(viewer, branch) {
  if (isOrgWideViewerV12144b(viewer) || viewer.isAccounts || viewer.isAudit) return true;
  const b = cleanLow(branch);
  if (!b) return false;
  return (viewer.allowedBranches || []).some(x => cleanLow(x) === b || b.includes(cleanLow(x)) || cleanLow(x).includes(b));
}

// ============================================================================
// My Tasks — store (PG when migration 007 is committed, memory otherwise)
// ============================================================================
const MEM_V12144B = { tasks: new Map(), subtasks: new Map(), deps: [] };

function normTaskRowV12144b(r) {
  return {
    taskId: cleanStr(r.task_id),
    title: cleanStr(r.title),
    description: cleanStr(r.description),
    status: cleanStr(r.status) || 'OPEN',
    priority: cleanStr(r.priority) || 'MEDIUM',
    dueDate: r.due_date ? (r.due_date instanceof Date ? r.due_date.toISOString().slice(0, 10) : cleanStr(r.due_date).slice(0, 10)) : '',
    assigneeEmail: cleanLow(r.assignee_email),
    assigneeRole: cleanStr(r.assignee_role),
    branch: cleanStr(r.branch),
    createdBy: cleanLow(r.created_by),
    sourceType: cleanStr(r.source_type) || 'MANUAL',
    sourceRef: cleanStr(r.source_ref),
    completedAt: r.completed_at || null,
    completedBy: cleanLow(r.completed_by),
    createdAt: r.created_at || null,
    updatedAt: r.updated_at || null,
    auditLog: Array.isArray(r.audit_log) ? r.audit_log : []
  };
}

async function loadAllTasksV12144b(pool) {
  if (await tableExistsV12144b(pool, 'portal_tasks')) {
    const [t, s, d] = await Promise.all([
      pool.query(`SELECT * FROM portal_tasks WHERE status <> 'CANCELLED' ORDER BY (status = 'DONE'), due_date NULLS LAST, created_at DESC LIMIT 3000`),
      pool.query(`SELECT * FROM portal_task_subtasks ORDER BY task_id, sort_order, created_at LIMIT 20000`),
      pool.query(`SELECT task_id, depends_on_task_id FROM portal_task_dependencies LIMIT 20000`)
    ]);
    return {
      source: 'pg',
      tasks: (t.rows || []).map(normTaskRowV12144b),
      subtasks: (s.rows || []).map(x => ({ subtaskId: x.subtask_id, taskId: x.task_id, title: cleanStr(x.title), isDone: Boolean(x.is_done), assigneeEmail: cleanLow(x.assignee_email), dueDate: x.due_date ? new Date(x.due_date).toISOString().slice(0, 10) : '', sortOrder: Number(x.sort_order || 0) })),
      deps: (d.rows || []).map(x => ({ taskId: x.task_id, dependsOnTaskId: x.depends_on_task_id }))
    };
  }
  return {
    source: 'memory',
    tasks: Array.from(MEM_V12144B.tasks.values()).filter(t => t.status !== 'CANCELLED'),
    subtasks: Array.from(MEM_V12144B.subtasks.values()),
    deps: MEM_V12144B.deps.slice()
  };
}

function canSeeTaskV12144b(viewer, t, tags) {
  if (!viewer || !t) return false;
  if (isOrgWideViewerV12144b(viewer)) return true;
  const me = viewer.email;
  if (t.assigneeEmail === me || t.createdBy === me) return true;
  if (t.assigneeRole && tags.includes(t.assigneeRole)) return true;
  if (t.branch && branchInScopeV12144b(viewer, t.branch) && !viewer.isAccounts && !viewer.isAudit) return true;
  return false;
}
function canEditTaskV12144b(viewer, t, tags) {
  if (!viewer || !t) return false;
  if (isOrgWideViewerV12144b(viewer)) return true;
  return t.assigneeEmail === viewer.email || t.createdBy === viewer.email || Boolean(t.assigneeRole && tags.includes(t.assigneeRole));
}
function isAssignedToMeV12144b(viewer, t, tags) {
  return t.assigneeEmail === viewer.email || (!t.assigneeEmail && Boolean(t.assigneeRole) && tags.includes(t.assigneeRole));
}

// v12.1.58 (Gate 177): plain-English title / description, Department, P0-P2, why-assigned, 1-click next action.
function presentV12158(t, viewer) {
  try { return require('./samyak_v12158_franchise_standalone_engine').presentTaskV12158(t, viewer, todayIstYmdV12144b()); } catch (_e) { return {}; }
}

/** Pure: decorate + filter tasks for one viewer. filter ∈ ASSIGNED_TO_ME | ASSIGNED_BY_ME | BLOCKED | COMPLETED | TEAM */
function buildTaskViewV12144b(viewer, store, filter, scope) {
  const tags = roleTagsForViewerV12144b(viewer);
  const byId = new Map(store.tasks.map(t => [t.taskId, t]));
  const blockedBy = new Map();
  const blocks = new Map();
  for (const d of store.deps) {
    if (!blockedBy.has(d.taskId)) blockedBy.set(d.taskId, []);
    blockedBy.get(d.taskId).push(d.dependsOnTaskId);
    if (!blocks.has(d.dependsOnTaskId)) blocks.set(d.dependsOnTaskId, []);
    blocks.get(d.dependsOnTaskId).push(d.taskId);
  }
  const subByTask = new Map();
  for (const s of store.subtasks) {
    if (!subByTask.has(s.taskId)) subByTask.set(s.taskId, []);
    subByTask.get(s.taskId).push(s);
  }
  const decorate = (t) => {
    const openBlockers = (blockedBy.get(t.taskId) || []).filter(id => byId.has(id) && byId.get(id).status !== 'DONE');
    const subs = subByTask.get(t.taskId) || [];
    return Object.assign({}, t, {
      blockedBy: (blockedBy.get(t.taskId) || []).map(id => ({ taskId: id, title: byId.has(id) ? byId.get(id).title : id, done: byId.has(id) && byId.get(id).status === 'DONE' })),
      blocks: (blocks.get(t.taskId) || []).map(id => ({ taskId: id, title: byId.has(id) ? byId.get(id).title : id })),
      isBlocked: openBlockers.length > 0 && t.status !== 'DONE',
      subtasks: subs,
      subtaskDone: subs.filter(s => s.isDone).length,
      canEdit: canEditTaskV12144b(viewer, t, tags),
      isOverdue: Boolean(t.dueDate && t.status !== 'DONE' && t.dueDate < todayIstYmdV12144b())
    }, presentV12158(t, viewer));
  };
  const visible = store.tasks.filter(t => canSeeTaskV12144b(viewer, t, tags)).map(decorate);
  const isWe = cleanStr(scope).toUpperCase() === 'WE';
  const f = cleanStr(filter).toUpperCase() || 'ASSIGNED_TO_ME';
  const mine = (t) => isAssignedToMeV12144b(viewer, t, tags);
  const sets = {
    ASSIGNED_TO_ME: visible.filter(t => t.status !== 'DONE' && mine(t)),
    ASSIGNED_BY_ME: visible.filter(t => t.status !== 'DONE' && t.createdBy === viewer.email),
    BLOCKED: visible.filter(t => t.isBlocked && (isWe || mine(t) || t.createdBy === viewer.email)),
    COMPLETED: visible.filter(t => t.status === 'DONE' && (isWe || mine(t) || t.createdBy === viewer.email)),
    TEAM: isWe ? visible.filter(t => t.status !== 'DONE') : []
  };
  const counts = Object.fromEntries(Object.entries(sets).map(([k, v]) => [k, v.length]));
  return { filter: sets[f] ? f : 'ASSIGNED_TO_ME', items: sets[f] || sets.ASSIGNED_TO_ME, counts, roleTags: tags };
}

/** Pure: would adding task → dependsOn create a cycle? */
function wouldCreateCycleV12144b(deps, taskId, dependsOnId) {
  if (taskId === dependsOnId) return true;
  const adj = new Map();
  for (const d of deps) { if (!adj.has(d.taskId)) adj.set(d.taskId, []); adj.get(d.taskId).push(d.dependsOnTaskId); }
  const seen = new Set();
  const stack = [dependsOnId];
  while (stack.length) {
    const cur = stack.pop();
    if (cur === taskId) return true;
    if (seen.has(cur)) continue;
    seen.add(cur);
    for (const n of adj.get(cur) || []) stack.push(n);
  }
  return false;
}

function validateNewTaskV12144b(body) {
  const title = cleanStr(body && body.title).replace(/\s+/g, ' ');
  if (title.length < 3) return { ok: false, error: 'Title needs at least 3 characters.' };
  const priority = cleanStr(body.priority || 'MEDIUM').toUpperCase();
  if (!TASK_PRIORITIES_V12144B.includes(priority)) return { ok: false, error: 'Priority must be LOW, MEDIUM, HIGH or URGENT.' };
  const due = cleanStr(body.dueDate);
  if (due && !/^\d{4}-\d{2}-\d{2}$/.test(due)) return { ok: false, error: 'Due date must be YYYY-MM-DD.' };
  const assigneeEmail = cleanLow(body.assigneeEmail);
  const assigneeRole = cleanStr(body.assigneeRole).toUpperCase().startsWith('BRANCH:') ? cleanStr(body.assigneeRole) : cleanStr(body.assigneeRole).toUpperCase();
  if (assigneeEmail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(assigneeEmail)) return { ok: false, error: 'Assignee email is not valid.' };
  if (assigneeRole && !ROLE_TAGS_V12144B.includes(assigneeRole) && !/^BRANCH:.{2,}$/.test(assigneeRole)) return { ok: false, error: 'Unknown assignee role.' };
  return { ok: true, task: { title: title.slice(0, 240), description: cleanStr(body.description).slice(0, 2000), priority, dueDate: due, assigneeEmail, assigneeRole, branch: cleanStr(body.branch).slice(0, 120), dependsOn: cleanStr(body.dependsOnTaskId) } };
}

function auditEntryV12144b(by, action, extra) { return Object.assign({ at: new Date().toISOString(), by, action }, extra || {}); }

async function createTaskV12144b(pool, viewer, body) {
  const v = validateNewTaskV12144b(body || {});
  if (!v.ok) return { status: 400, body: { ok: false, error: v.error } };
  const t = v.task;
  if (!t.assigneeEmail && !t.assigneeRole) t.assigneeEmail = viewer.email; // default: assign to myself
  const taskId = newIdV12144b('PT');
  const audit = [auditEntryV12144b(viewer.email, 'CREATED', { assignee: t.assigneeEmail || t.assigneeRole })];
  const store = await loadAllTasksV12144b(pool);
  if (t.dependsOn && !store.tasks.some(x => x.taskId === t.dependsOn)) return { status: 400, body: { ok: false, error: 'Depends-on task not found.' } };
  if (store.source === 'pg') {
    await pool.query(
      `INSERT INTO portal_tasks (task_id, title, description, priority, due_date, assignee_email, assignee_role, branch, created_by, source_type, audit_log)
       VALUES ($1,$2,$3,$4,NULLIF($5,'')::date,NULLIF($6,''),NULLIF($7,''),$8,$9,'MANUAL',$10::jsonb)`,
      [taskId, t.title, t.description, t.priority, t.dueDate, t.assigneeEmail, t.assigneeRole, t.branch, viewer.email, JSON.stringify(audit)]);
    if (t.dependsOn) await pool.query(`INSERT INTO portal_task_dependencies (task_id, depends_on_task_id, created_by) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING`, [taskId, t.dependsOn, viewer.email]);
  } else {
    MEM_V12144B.tasks.set(taskId, { taskId, title: t.title, description: t.description, status: 'OPEN', priority: t.priority, dueDate: t.dueDate, assigneeEmail: t.assigneeEmail, assigneeRole: t.assigneeRole, branch: t.branch, createdBy: viewer.email, sourceType: 'MANUAL', sourceRef: '', completedAt: null, completedBy: '', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), auditLog: audit });
    if (t.dependsOn) MEM_V12144B.deps.push({ taskId, dependsOnTaskId: t.dependsOn });
  }
  return { status: 201, body: { ok: true, taskId, persisted: store.source } };
}

async function updateTaskV12144b(pool, viewer, taskId, body) {
  const store = await loadAllTasksV12144b(pool);
  const tags = roleTagsForViewerV12144b(viewer);
  const t = store.tasks.find(x => x.taskId === taskId);
  if (!t || !canSeeTaskV12144b(viewer, t, tags)) return { status: 404, body: { ok: false, error: 'Task not found.' } };
  if (!canEditTaskV12144b(viewer, t, tags)) return { status: 403, body: { ok: false, code: 'TASK_EDIT_403_V12144B', error: 'Only the assignee, the creator or an admin can change this task.' } };
  const patch = {};
  if (body.status != null) {
    const s = cleanStr(body.status).toUpperCase();
    if (!TASK_STATUSES_V12144B.includes(s)) return { status: 400, body: { ok: false, error: 'Bad status.' } };
    if (s === 'DONE') {
      const open = store.deps.filter(d => d.taskId === taskId).map(d => store.tasks.find(x => x.taskId === d.dependsOnTaskId)).filter(x => x && x.status !== 'DONE');
      if (open.length && !body.force) return { status: 409, body: { ok: false, code: 'TASK_BLOCKED_V12144B', error: `Blocked by ${open.length} open task(s): ${open.map(x => x.title).join('; ').slice(0, 200)}` } };
    }
    patch.status = s;
  }
  if (body.priority != null) {
    const p = cleanStr(body.priority).toUpperCase();
    if (!TASK_PRIORITIES_V12144B.includes(p)) return { status: 400, body: { ok: false, error: 'Bad priority.' } };
    patch.priority = p;
  }
  if (body.dueDate != null) {
    const d = cleanStr(body.dueDate);
    if (d && !/^\d{4}-\d{2}-\d{2}$/.test(d)) return { status: 400, body: { ok: false, error: 'Due date must be YYYY-MM-DD.' } };
    patch.dueDate = d;
  }
  if (body.title != null) {
    const ti = cleanStr(body.title).replace(/\s+/g, ' ');
    if (ti.length < 3) return { status: 400, body: { ok: false, error: 'Title needs at least 3 characters.' } };
    patch.title = ti.slice(0, 240);
  }
  if (body.assigneeEmail != null || body.assigneeRole != null) {
    const v = validateNewTaskV12144b({ title: 'xxx', assigneeEmail: body.assigneeEmail, assigneeRole: body.assigneeRole });
    if (!v.ok) return { status: 400, body: { ok: false, error: v.error } };
    patch.assigneeEmail = v.task.assigneeEmail;
    patch.assigneeRole = v.task.assigneeRole;
    if (!patch.assigneeEmail && !patch.assigneeRole) return { status: 400, body: { ok: false, error: 'A task needs an assignee or a role.' } };
  }
  if (!Object.keys(patch).length) return { status: 400, body: { ok: false, error: 'Nothing to change.' } };
  const audit = auditEntryV12144b(viewer.email, 'UPDATED', { changes: patch });
  if (store.source === 'pg') {
    const done = patch.status === 'DONE';
    await pool.query(
      `UPDATE portal_tasks SET
         status = COALESCE($2, status), priority = COALESCE($3, priority),
         due_date = CASE WHEN $4::text IS NULL THEN due_date ELSE NULLIF($4, '')::date END,
         title = COALESCE($5, title),
         assignee_email = CASE WHEN $6::boolean THEN NULLIF($7, '') ELSE assignee_email END,
         assignee_role = CASE WHEN $6::boolean THEN NULLIF($8, '') ELSE assignee_role END,
         completed_at = CASE WHEN $9::boolean THEN NOW() WHEN $2 IS NOT NULL AND $2 <> 'DONE' THEN NULL ELSE completed_at END,
         completed_by = CASE WHEN $9::boolean THEN $10 WHEN $2 IS NOT NULL AND $2 <> 'DONE' THEN NULL ELSE completed_by END,
         audit_log = audit_log || $11::jsonb, updated_at = NOW()
       WHERE task_id = $1`,
      [taskId, patch.status || null, patch.priority || null, patch.dueDate == null ? null : patch.dueDate, patch.title || null,
        'assigneeEmail' in patch, patch.assigneeEmail || '', patch.assigneeRole || '', done, viewer.email, JSON.stringify([audit])]);
  } else {
    const m = MEM_V12144B.tasks.get(taskId);
    Object.assign(m, patch, { updatedAt: new Date().toISOString() });
    if (patch.status === 'DONE') { m.completedAt = new Date().toISOString(); m.completedBy = viewer.email; } else if (patch.status) { m.completedAt = null; m.completedBy = ''; }
    m.auditLog = (m.auditLog || []).concat([audit]);
  }
  return { status: 200, body: { ok: true, taskId, changed: Object.keys(patch) } };
}

async function subtaskOpV12144b(pool, viewer, taskId, op, body, subtaskId) {
  const store = await loadAllTasksV12144b(pool);
  const tags = roleTagsForViewerV12144b(viewer);
  const t = store.tasks.find(x => x.taskId === taskId);
  if (!t || !canSeeTaskV12144b(viewer, t, tags)) return { status: 404, body: { ok: false, error: 'Task not found.' } };
  if (!canEditTaskV12144b(viewer, t, tags)) return { status: 403, body: { ok: false, code: 'TASK_EDIT_403_V12144B', error: 'Only the assignee, the creator or an admin can change this task.' } };
  const pg = store.source === 'pg';
  if (op === 'ADD') {
    const title = cleanStr(body.title).replace(/\s+/g, ' ').slice(0, 240);
    if (!title) return { status: 400, body: { ok: false, error: 'Subtask needs a title.' } };
    const due = cleanStr(body.dueDate);
    if (due && !/^\d{4}-\d{2}-\d{2}$/.test(due)) return { status: 400, body: { ok: false, error: 'Due date must be YYYY-MM-DD.' } };
    const sid = newIdV12144b('PST');
    const order = store.subtasks.filter(s => s.taskId === taskId).length;
    if (pg) {
      await pool.query(`INSERT INTO portal_task_subtasks (subtask_id, task_id, title, assignee_email, due_date, sort_order, created_by) VALUES ($1,$2,$3,NULLIF($4,''),NULLIF($5,'')::date,$6,$7)`,
        [sid, taskId, title, cleanLow(body.assigneeEmail), due, order, viewer.email]);
    } else {
      MEM_V12144B.subtasks.set(sid, { subtaskId: sid, taskId, title, isDone: false, assigneeEmail: cleanLow(body.assigneeEmail), dueDate: due, sortOrder: order });
    }
    return { status: 201, body: { ok: true, subtaskId: sid } };
  }
  const s = store.subtasks.find(x => x.subtaskId === subtaskId && x.taskId === taskId);
  if (!s) return { status: 404, body: { ok: false, error: 'Subtask not found.' } };
  if (op === 'TOGGLE') {
    const val = body.isDone == null ? !s.isDone : Boolean(body.isDone);
    if (pg) await pool.query(`UPDATE portal_task_subtasks SET is_done = $2, updated_at = NOW() WHERE subtask_id = $1`, [subtaskId, val]);
    else MEM_V12144B.subtasks.get(subtaskId).isDone = val;
    return { status: 200, body: { ok: true, subtaskId, isDone: val } };
  }
  if (op === 'DELETE') {
    if (pg) await pool.query(`DELETE FROM portal_task_subtasks WHERE subtask_id = $1`, [subtaskId]);
    else MEM_V12144B.subtasks.delete(subtaskId);
    return { status: 200, body: { ok: true, subtaskId, deleted: true } };
  }
  return { status: 400, body: { ok: false, error: 'Unknown subtask operation.' } };
}

async function dependencyOpV12144b(pool, viewer, taskId, op, dependsOnId) {
  const store = await loadAllTasksV12144b(pool);
  const tags = roleTagsForViewerV12144b(viewer);
  const t = store.tasks.find(x => x.taskId === taskId);
  const other = store.tasks.find(x => x.taskId === dependsOnId);
  if (!t || !canSeeTaskV12144b(viewer, t, tags)) return { status: 404, body: { ok: false, error: 'Task not found.' } };
  if (!canEditTaskV12144b(viewer, t, tags)) return { status: 403, body: { ok: false, code: 'TASK_EDIT_403_V12144B', error: 'Only the assignee, the creator or an admin can change this task.' } };
  if (op === 'ADD') {
    if (!other || !canSeeTaskV12144b(viewer, other, tags)) return { status: 404, body: { ok: false, error: 'Depends-on task not found.' } };
    if (wouldCreateCycleV12144b(store.deps, taskId, dependsOnId)) return { status: 409, body: { ok: false, code: 'TASK_DEP_CYCLE_V12144B', error: 'That link would create a loop (A blocked by B blocked by A).' } };
    if (store.source === 'pg') await pool.query(`INSERT INTO portal_task_dependencies (task_id, depends_on_task_id, created_by) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING`, [taskId, dependsOnId, viewer.email]);
    else if (!MEM_V12144B.deps.some(d => d.taskId === taskId && d.dependsOnTaskId === dependsOnId)) MEM_V12144B.deps.push({ taskId, dependsOnTaskId: dependsOnId });
    return { status: 201, body: { ok: true, taskId, dependsOnTaskId: dependsOnId } };
  }
  if (store.source === 'pg') await pool.query(`DELETE FROM portal_task_dependencies WHERE task_id = $1 AND depends_on_task_id = $2`, [taskId, dependsOnId]);
  else MEM_V12144B.deps = MEM_V12144B.deps.filter(d => !(d.taskId === taskId && d.dependsOnTaskId === dependsOnId));
  return { status: 200, body: { ok: true, taskId, dependsOnTaskId: dependsOnId, removed: true } };
}

// ============================================================================
// Discrepancies — paid > net_fee (live) with heuristic categories, highest excess first
// ============================================================================
const DISCREPANCY_CATEGORY_LABELS_V12144B = Object.freeze({
  AUTO: 'Auto-resolvable (exact sibling offset / rounding)',
  DOUBLE_COUNT: 'Same student, 2 enrolments showing the same payment',
  FEE_MASTER: 'Net fee looks like a placeholder / typo',
  SIBLING_SPLIT: 'Excess likely belongs to a same-mobile sibling with dues',
  NO_PROOF: 'No receipts in Portal',
  PAID_GT_PROOF: 'Paid exceeds Portal receipts (paid likely overstated)',
  FEE_UNDERSTATED: 'Receipts confirm payment (fee likely revised / understated)'
});

/** Pure classifier (mirrors /tmp/samyak_pg_sheets_diff_report.md categories). */
function classifyDiscrepancyV12144b(row) {
  const net = Number(row.net || 0);
  const paid = Number(row.paid || 0);
  const excess = paid - net;
  const receipts = Number(row.receipts || 0);
  const sibShort = Number(row.sibling_shortfall || 0);
  if ((sibShort > 0 && sibShort === excess) || (excess > 0 && excess <= 50)) return 'AUTO';
  if (Number(row.twin_same_paid || 0) > 0) return 'DOUBLE_COUNT';
  if (net > 0 && net <= paid * 0.2) return 'FEE_MASTER';
  if (sibShort > 0) return 'SIBLING_SPLIT';
  if (receipts <= 0) return 'NO_PROOF';
  if (receipts < paid) return 'PAID_GT_PROOF';
  return 'FEE_UNDERSTATED';
}

async function loadDiscrepanciesV12144b(pool) {
  const r = await pool.query(`
    WITH x AS (
      SELECT a.enrollment_id, a.student_name, a.branch_code, COALESCE(NULLIF(b.branch_name, ''), a.branch_code) AS branch,
             a.course_name, a.net_payable_fee AS net, a.total_paid AS paid, (a.total_paid - a.net_payable_fee) AS excess, a.mobile_hash
        FROM admissions a LEFT JOIN branches b ON b.branch_code = a.branch_code
       WHERE a.status <> 'CANCELLED' AND COALESCE(a.net_payable_fee, 0) > 0 AND a.total_paid > a.net_payable_fee
    )
    SELECT x.*,
           COALESCE(l.receipts_sum_dedup, 0) AS receipts,
           (SELECT COALESCE(MAX(s.net_payable_fee - s.total_paid), 0) FROM admissions s
             WHERE x.mobile_hash IS NOT NULL AND s.mobile_hash = x.mobile_hash AND s.enrollment_id <> x.enrollment_id
               AND s.status <> 'CANCELLED' AND s.total_paid < s.net_payable_fee) AS sibling_shortfall,
           (SELECT COUNT(*) FROM admissions s
             WHERE x.mobile_hash IS NOT NULL AND s.mobile_hash = x.mobile_hash AND s.enrollment_id <> x.enrollment_id
               AND s.status <> 'CANCELLED' AND s.total_paid = x.paid) AS twin_same_paid
      FROM x LEFT JOIN v_canonical_student_fee_ledger l ON l.enrollment_id = x.enrollment_id
     ORDER BY x.excess DESC, x.enrollment_id
     LIMIT 500`);
  const items = (r.rows || []).map(row => {
    const cat = classifyDiscrepancyV12144b(row);
    return {
      enrollmentId: row.enrollment_id, studentName: cleanStr(row.student_name), branch: cleanStr(row.branch), course: cleanStr(row.course_name),
      netFeeRs: Number(row.net), paidRs: Number(row.paid), excessRs: Number(row.excess), receiptsRs: Number(row.receipts),
      siblingShortfallRs: Number(row.sibling_shortfall || 0), category: cat, categoryLabel: DISCREPANCY_CATEGORY_LABELS_V12144B[cat]
    };
  }).sort((x, y) => y.excessRs - x.excessRs || String(x.enrollmentId).localeCompare(String(y.enrollmentId)));
  const byBranch = {};
  for (const it of items) {
    const b = byBranch[it.branch] || (byBranch[it.branch] = { branch: it.branch, cases: 0, excessRs: 0 });
    b.cases += 1; b.excessRs += it.excessRs;
  }
  return {
    items,
    totalCases: items.length,
    totalExcessRs: items.reduce((s, x) => s + x.excessRs, 0),
    branches: Object.values(byBranch).sort((a, b) => b.excessRs - a.excessRs),
    autoResolvable: items.filter(x => x.category === 'AUTO').length
  };
}

/** Pure: build the Shankar reconciliation email (branch-grouped, AUTO cases excluded). */
function buildReconEmailV12144b(disc, opts) {
  const cases = (disc.items || []).filter(x => x.category !== 'AUTO');
  const total = cases.reduce((s, x) => s + x.excessRs, 0);
  const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
  const groups = {};
  for (const c of cases) (groups[c.branch] = groups[c.branch] || []).push(c);
  const order = Object.keys(groups).sort((a, b) => groups[b].reduce((s, x) => s + x.excessRs, 0) - groups[a].reduce((s, x) => s + x.excessRs, 0));
  const ask = (c) => {
    switch (c.category) {
      case 'FEE_MASTER': return `PG net fee is ${inr(c.netFeeRs)} but paid ${inr(c.paidRs)} — what is the correct course fee?`;
      case 'DOUBLE_COUNT': return `${inr(c.paidRs)} paid also appears on a sibling enrolment — was one payment counted twice?`;
      case 'SIBLING_SPLIT': return `excess ${inr(c.excessRs)} — should it move to the same-mobile sibling that still shows dues?`;
      case 'NO_PROOF': return `${inr(c.paidRs)} paid vs ${inr(c.netFeeRs)} fee with zero receipts in Portal — please send receipts and confirm the real fee.`;
      case 'PAID_GT_PROOF': return `PG paid ${inr(c.paidRs)} but receipts only ${inr(c.receiptsRs)} (fee ${inr(c.netFeeRs)}) — is the paid figure overstated?`;
      default: return `receipts back ${inr(c.paidRs)} paid but fee is ${inr(c.netFeeRs)} — was the fee revised (update fee) or is a refund due?`;
    }
  };
  const lines = [
    'Hi Shankar,', '',
    `The Portal shows ${cases.length} enrolments where the amount paid exceeds the net course fee (${inr(total)} total). Please get a one-line answer from each branch below, with receipts where asked. Nothing changes in the Portal until each branch confirms.`, ''
  ];
  for (const b of order) {
    const g = groups[b];
    lines.push(`${b} — ${g.length} case(s), ${inr(g.reduce((s, x) => s + x.excessRs, 0))}`);
    for (const c of g) lines.push(`- ${c.enrollmentId} ${c.studentName}: ${ask(c)}`);
    lines.push('');
  }
  lines.push('Please reply branch-wise by tomorrow EOD so Accounts can close these before the weekly Hisab settlement.', '', 'Thanks,', 'CMD Office');
  return {
    subject: `Fee reconciliation — ${cases.length} enrolments where Paid > Course Fee (${inr(total)})`,
    body: lines.join('\n'),
    cases: cases.length,
    totalRs: total,
    branches: order.length,
    generatedAtIst: (opts && opts.nowIst) || nowIstV12144b()
  };
}

// ============================================================================
// Track D — read-only PG-vs-Sheets rupee diff (Cloud Run service account)
// ============================================================================
const DIFF_CACHE_V12144B = { at: 0, result: null, inflight: null };
const ID_HDR_RE = /(enrol+ment|enrol+|student\s*id|^id$|admission\s*no|roll\s*no)/i;
const PAID_HDR_RE = /(total\s*(fees?)?\s*(paid|received|recd|deposit)|fees?\s*(paid|received|recd)|^paid$|amount\s*paid|received\s*till)/i;
const NET_HDR_RE = /(total\s*fees?$|net\s*fees?|course\s*fees?|final\s*fees?|fees?\s*after\s*discount)/i;
const BRANCH_HDR_RE = /(branch|cent(er|re)|location)/i;
const AMOUNT_HDR_RE = /(amount|fees?\s*(paid|received)|received\s*amount|rs\.?$)/i;
const DATE_HDR_RE = /(timestamp|date)/i;
const CUSTODIAN_HDR_RE = /(custodian|name|person)/i;
const BALANCE_HDR_RE = /(cash\s*in\s*hand|balance|closing)/i;

function normEidV12144b(v) {
  const s = cleanStr(v).toUpperCase().replace(/\s+/g, '').replace(/^ID[:\-]?/, '');
  const m = s.match(/^(\d{4})-?(\d{4,6}[A-Z]?)$/);
  return m ? `${m[1]}-${m[2]}` : '';
}
function parseRsV12144b(v) {
  const n = Number(cleanStr(v).replace(/[₹,\s]/g, '').replace(/^rs\.?/i, ''));
  return Number.isFinite(n) ? n : null;
}

/** Pure: locate the header row (first of the top 8 rows matching an ID column) and map columns. */
function mapHeaderV12144b(values, want) {
  const rows = Array.isArray(values) ? values : [];
  for (let i = 0; i < Math.min(8, rows.length); i++) {
    const hdr = (rows[i] || []).map(cleanStr);
    const find = (re) => hdr.findIndex(h => re.test(h));
    const map = {};
    for (const [k, re] of Object.entries(want)) map[k] = find(re);
    if (Object.values(map).every(ix => ix >= 0) || (map.id >= 0 && Object.values(map).filter(ix => ix >= 0).length >= 2)) {
      return { headerRow: i, map, headers: Object.fromEntries(Object.entries(map).map(([k, ix]) => [k, ix >= 0 ? hdr[ix] : null])) };
    }
  }
  return null;
}

/** Pure: per-student + per-branch rupee diff between PG rows and Sheet rows. */
function diffStudentPaidV12144b(pgRows, sheetRows, toleranceRs) {
  const tol = Number(toleranceRs == null ? 1 : toleranceRs);
  const sheet = new Map();
  for (const s of sheetRows) {
    const id = normEidV12144b(s.id);
    if (!id) continue;
    const cur = sheet.get(id) || { paid: 0, branch: cleanStr(s.branch), rows: 0 };
    cur.paid += Number(s.paid || 0); cur.rows += 1;
    sheet.set(id, cur);
  }
  const branches = {};
  const students = [];
  let matched = 0; let missingInSheet = 0; let absDelta = 0; let netDelta = 0;
  for (const p of pgRows) {
    const id = normEidV12144b(p.enrollment_id);
    if (!id) continue;
    const s = sheet.get(id);
    const br = cleanStr(p.branch) || cleanStr(p.branch_code);
    const b = branches[br] || (branches[br] = { branch: br, students: 0, pgPaidRs: 0, sheetPaidRs: 0, deltaRs: 0, mismatches: 0, missingInSheet: 0 });
    b.students += 1; b.pgPaidRs += Number(p.total_paid || 0);
    if (!s) { missingInSheet += 1; b.missingInSheet += 1; continue; }
    matched += 1;
    b.sheetPaidRs += s.paid;
    const d = Number(p.total_paid || 0) - s.paid;
    if (Math.abs(d) > tol) {
      b.deltaRs += d; b.mismatches += 1; absDelta += Math.abs(d); netDelta += d;
      students.push({ enrollmentId: id, studentName: cleanStr(p.student_name), branch: br, pgPaidRs: Number(p.total_paid || 0), sheetPaidRs: s.paid, deltaRs: d });
    }
  }
  const pgIds = new Set(pgRows.map(p => normEidV12144b(p.enrollment_id)).filter(Boolean));
  let missingInPg = 0;
  for (const id of sheet.keys()) if (!pgIds.has(id)) missingInPg += 1;
  students.sort((a, b) => Math.abs(b.deltaRs) - Math.abs(a.deltaRs));
  return {
    matched, missingInSheet, missingInPg,
    mismatchedStudents: students.length,
    absDeltaRs: Math.round(absDelta), netDeltaRs: Math.round(netDelta),
    withinToleranceRs: tol,
    pass: students.length === 0,
    branches: Object.values(branches).filter(b => b.mismatches > 0 || b.missingInSheet > 0).sort((a, b) => Math.abs(b.deltaRs) - Math.abs(a.deltaRs)),
    topStudents: students.slice(0, 200)
  };
}

async function sheetsGetV12144b(token, sheetId, path) {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(sheetId)}${path}`;
  const r = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(20000) }).catch((e) => ({ ok: false, status: 0, _err: e && e.message }));
  if (!r || !r.ok) {
    let msg = r && r._err ? r._err : `HTTP_${r && r.status}`;
    try { const j = await r.json(); msg = (j && j.error && j.error.message) || msg; } catch (_e) {}
    return { ok: false, status: (r && r.status) || 0, error: cleanStr(msg).slice(0, 200) };
  }
  return { ok: true, body: await r.json() };
}

async function readTabV12144b(token, sheetId, tabPreferRe, maxCols) {
  const meta = await sheetsGetV12144b(token, sheetId, '?fields=sheets.properties.title');
  if (!meta.ok) return { ok: false, error: meta.error, status: meta.status };
  const titles = ((meta.body && meta.body.sheets) || []).map(s => s.properties && s.properties.title).filter(Boolean);
  const tab = titles.find(t => tabPreferRe.test(t)) || titles[0];
  if (!tab) return { ok: false, error: 'NO_TABS' };
  const range = `'${tab.replace(/'/g, "''")}'!A1:${maxCols || 'CZ'}`;
  const vals = await sheetsGetV12144b(token, sheetId, `/values/${encodeURIComponent(range)}?valueRenderOption=UNFORMATTED_VALUE&majorDimension=ROWS`);
  if (!vals.ok) return { ok: false, error: vals.error, status: vals.status, tab };
  return { ok: true, tab, tabs: titles, values: (vals.body && vals.body.values) || [] };
}

async function getSheetsTokenV12144b() {
  try {
    const h = require('./samyak_v12138_direct_google_mail_helper');
    const t = await h.getGoogleSaTokenDirectV12138();
    return t && t.ok ? { ok: true, token: t.token, source: t.source } : { ok: false, error: (t && t.error) || 'NO_TOKEN' };
  } catch (e) { return { ok: false, error: cleanStr(e && e.message) || 'NO_TOKEN' }; }
}

async function computeSheetsDiffV12144b(pool) {
  const started = Date.now();
  const out = { ok: true, version: VER_V12144B, computedAtIst: nowIstV12144b(), toleranceRs: 1, sources: {}, totals: {} };
  const tok = await getSheetsTokenV12144b();
  if (!tok.ok) return Object.assign(out, { ok: false, blocked: true, reason: `No service-account token (${tok.error}) — runs on Cloud Run only.` });

  // 1. Admissions-2026 vs PG admissions.total_paid (FY-26 IDs)
  const adm = await readTabV12144b(tok.token, SHEET_IDS_V12144B.ADMISSIONS_2026, /admissions-?2026|^samyak$/i, 'CZ');
  if (!adm.ok) out.sources.admissions2026 = { ok: false, error: adm.error, status: adm.status, needsShare: adm.status === 403 };
  else {
    const h = mapHeaderV12144b(adm.values, { id: ID_HDR_RE, paid: PAID_HDR_RE, branch: BRANCH_HDR_RE });
    if (!h || h.map.paid < 0) out.sources.admissions2026 = { ok: false, tab: adm.tab, error: 'HEADER_UNMAPPED', firstRow: (adm.values[0] || []).slice(0, 40).map(cleanStr) };
    else {
      const sheetRows = adm.values.slice(h.headerRow + 1).map(r => ({ id: r[h.map.id], paid: parseRsV12144b(r[h.map.paid]) || 0, branch: h.map.branch >= 0 ? r[h.map.branch] : '' }));
      const pg = await pool.query(`SELECT a.enrollment_id, a.student_name, a.branch_code, COALESCE(NULLIF(b.branch_name, ''), a.branch_code) AS branch, a.total_paid
                                     FROM admissions a LEFT JOIN branches b ON b.branch_code = a.branch_code
                                    WHERE a.status <> 'CANCELLED' AND a.enrollment_id ~ '^26[0-9]{2}-'`);
      const d = diffStudentPaidV12144b(pg.rows || [], sheetRows.filter(r => /^26\d{2}-?\d/.test(cleanStr(r.id))), 1);
      out.sources.admissions2026 = Object.assign({ ok: true, tab: adm.tab, mapping: h.headers, sheetRows: sheetRows.length }, d);
    }
  }

  // 2. 2026 Fees Received Form vs PG fee_receipts (month-to-date ₹ per branch)
  const fees = await readTabV12144b(tok.token, SHEET_IDS_V12144B.FEES_RECEIVED_2026, /form\s*responses|responses|fees\s*received/i, 'AZ');
  if (!fees.ok) out.sources.feesReceived2026 = { ok: false, error: fees.error, status: fees.status, needsShare: fees.status === 403 };
  else {
    const h = mapHeaderV12144b(fees.values, { id: ID_HDR_RE, amount: AMOUNT_HDR_RE, date: DATE_HDR_RE, branch: BRANCH_HDR_RE });
    if (!h || h.map.amount < 0 || h.map.date < 0) out.sources.feesReceived2026 = { ok: false, tab: fees.tab, error: 'HEADER_UNMAPPED', firstRow: (fees.values[0] || []).slice(0, 40).map(cleanStr) };
    else {
      const month = todayIstYmdV12144b().slice(0, 7);
      const serialToYmd = (v) => {
        if (typeof v === 'number' && v > 30000) return new Date(Math.round((v - 25569) * 86400000)).toISOString().slice(0, 10);
        const s = cleanStr(v);
        const m1 = s.match(/^(\d{4})-(\d{2})-(\d{2})/); if (m1) return `${m1[1]}-${m1[2]}-${m1[3]}`;
        const m2 = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); if (m2) return `${m2[3]}-${String(m2[2]).padStart(2, '0')}-${String(m2[1]).padStart(2, '0')}`;
        return '';
      };
      let sheetMtd = 0; let sheetRowsMtd = 0;
      for (const r of fees.values.slice(h.headerRow + 1)) {
        if (serialToYmd(r[h.map.date]).slice(0, 7) !== month) continue;
        sheetMtd += parseRsV12144b(r[h.map.amount]) || 0; sheetRowsMtd += 1;
      }
      const pg = await pool.query(`SELECT COALESCE(SUM(receipts_sum_dedup), 0) AS rs FROM v_canonical_student_fee_ledger WHERE COALESCE(latest_receipt_date, '') LIKE $1`, [`${month}%`]).catch(() => ({ rows: [{ rs: null }] }));
      const pgMtd = Number((pg.rows[0] || {}).rs || 0);
      out.sources.feesReceived2026 = { ok: true, tab: fees.tab, mapping: h.headers, month, sheetRowsMtd, sheetMtdRs: Math.round(sheetMtd), pgLedgerMtdRs: pgMtd, deltaRs: Math.round(pgMtd - sheetMtd), note: 'PG side = canonical dedup receipts of students whose latest receipt is this month (indicative; per-receipt match lands with the outbox worker).' };
    }
  }

  // 3. Hisab Kitab custodian balances vs PG hisab mirror (opening + recd − spent)
  const hisab = await readTabV12144b(tok.token, SHEET_IDS_V12144B.HISAB_KITAB, /individual_?cash_?in_?hand/i, 'Z');
  if (!hisab.ok) out.sources.hisabKitab = { ok: false, error: hisab.error, status: hisab.status, needsShare: hisab.status === 403 };
  else {
    const h = mapHeaderV12144b(hisab.values, { id: CUSTODIAN_HDR_RE, balance: BALANCE_HDR_RE });
    if (!h || h.map.balance < 0) out.sources.hisabKitab = { ok: false, tab: hisab.tab, error: 'HEADER_UNMAPPED', firstRow: (hisab.values[0] || []).slice(0, 26).map(cleanStr) };
    else {
      const sheetBal = {};
      for (const r of hisab.values.slice(h.headerRow + 1)) {
        const k = cleanLow(r[h.map.id]).split(/\s+/)[0];
        const v = parseRsV12144b(r[h.map.balance]);
        if (k && v != null) sheetBal[k] = (sheetBal[k] || 0) + v;
      }
      const pg = await pool.query(`SELECT lower(split_part(custodian_key, ' ', 1)) AS k, SUM(COALESCE(amount_recd, 0) - COALESCE(amount_spent, 0)) AS net FROM mumbai_hisab_entries_v37 GROUP BY 1`).catch(() => ({ rows: [] }));
      const rows = [];
      for (const p of pg.rows || []) {
        const k = cleanLow(p.k);
        if (!(k in sheetBal)) continue;
        rows.push({ custodian: k, pgNetRs: Math.round(Number(p.net || 0)), sheetBalanceRs: Math.round(sheetBal[k]), deltaRs: Math.round(Number(p.net || 0) - sheetBal[k]) });
      }
      out.sources.hisabKitab = { ok: true, tab: hisab.tab, mapping: h.headers, custodians: rows, note: 'PG side is the Hisab mirror movement (recd − spent); opening balances live only in the Sheet, so a constant per-custodian offset is expected.' };
    }
  }

  const a = out.sources.admissions2026 || {};
  out.totals = {
    studentAbsDeltaRs: a.ok ? a.absDeltaRs : null,
    mismatchedStudents: a.ok ? a.mismatchedStudents : null,
    feesMtdDeltaRs: (out.sources.feesReceived2026 || {}).ok ? out.sources.feesReceived2026.deltaRs : null
  };
  out.blocked = !a.ok && !(out.sources.feesReceived2026 || {}).ok && !(out.sources.hisabKitab || {}).ok;
  out.pass = Boolean(a.ok && a.absDeltaRs <= 1);
  out.ms = Date.now() - started;
  return out;
}

async function getSheetsDiffCachedV12144b(pool, opts) {
  const ttl = 15 * 60 * 1000;
  if (!opts || !opts.refresh) { if (DIFF_CACHE_V12144B.result && Date.now() - DIFF_CACHE_V12144B.at < ttl) return DIFF_CACHE_V12144B.result; }
  if (DIFF_CACHE_V12144B.inflight) return DIFF_CACHE_V12144B.inflight;
  DIFF_CACHE_V12144B.inflight = computeSheetsDiffV12144b(pool)
    .then((r) => { DIFF_CACHE_V12144B.result = r; DIFF_CACHE_V12144B.at = Date.now(); return r; })
    .catch((e) => ({ ok: false, error: cleanStr(e && e.message).slice(0, 200) }))
    .finally(() => { DIFF_CACHE_V12144B.inflight = null; });
  return DIFF_CACHE_V12144B.inflight;
}

function sheetsDiffSummaryV12144b() {
  const r = DIFF_CACHE_V12144B.result;
  if (!r) return { computed: false };
  const a = (r.sources && r.sources.admissions2026) || {};
  return {
    computed: true, computedAtIst: r.computedAtIst, blocked: Boolean(r.blocked), pass: Boolean(r.pass), toleranceRs: 1,
    studentAbsDeltaRs: r.totals ? r.totals.studentAbsDeltaRs : null,
    mismatchedStudents: r.totals ? r.totals.mismatchedStudents : null,
    missingInSheet: a.ok ? a.missingInSheet : null,
    feesMtdDeltaRs: r.totals ? r.totals.feesMtdDeltaRs : null,
    sources: Object.fromEntries(Object.entries(r.sources || {}).map(([k, v]) => [k, v.ok ? 'OK' : (v.error || 'ERROR')]))
  };
}

// ============================================================================
// Track D — single 1-way Hisab outbox worker (replaces the GAS Hisab hop; never touches GAS)
// ============================================================================
const OUTBOX_V12144B = { lastTick: null, planned: [], lastError: '' };
function hisabOutboxModeV12144b() { return cleanStr(process.env.SAMYAK_V12144B_HISAB_OUTBOX_MODE).toUpperCase() === 'LIVE' ? 'LIVE' : 'DRY_RUN'; }

/** Pure: Sheet row for a Hisab-bound outbox item (fixed column order; idempotency key in col A). */
function hisabRowForOutboxV12144b(o) {
  const p = (o && o.normalized_payload_json) || {};
  return [
    cleanStr(o.idempotency_key || o.sync_id),
    cleanStr(p.submittedDate || p.date || (o.created_at ? new Date(new Date(o.created_at).getTime() + 19800000).toISOString().slice(0, 10) : '')),
    cleanStr(o.branch || p.branch),
    cleanStr(p.custodian || p.cashGivenTo || p.paidTo || ''),
    cleanStr(p.category || p.purpose || o.form_type),
    cleanStr(p.remarks || p.narration || o.student_or_title).slice(0, 300),
    Number(o.amount_rs || p.amountRs || 0),
    cleanStr(o.form_id),
    'PORTAL_V12144B'
  ];
}

async function runHisabOutboxTickV12144b(pool) {
  const mode = hisabOutboxModeV12144b();
  const tab = cleanStr(process.env.SAMYAK_V12144B_HISAB_TAB);
  const rows = await pool.query(`
    SELECT sync_id, form_id, form_type, enrolment_id, student_or_title, branch, amount_rs, normalized_payload_json, idempotency_key, sync_status, created_at
      FROM samyak_sheets_sync_outbox_v800
     WHERE (target_workbook ~* 'hisab' OR gas_fn_name ~* 'hisab')
       AND UPPER(COALESCE(sync_status, '')) IN ('QUEUED', 'RETRY_BACKOFF', 'PENDING_SHEET_ROW_CONFIRM')
     ORDER BY created_at ASC LIMIT 25`).catch(() => ({ rows: [] }));
  const planned = (rows.rows || []).map(o => ({ syncId: o.sync_id, formId: o.form_id, status: o.sync_status, amountRs: Number(o.amount_rs || 0), branch: cleanStr(o.branch), row: hisabRowForOutboxV12144b(o) }));
  OUTBOX_V12144B.planned = planned;
  OUTBOX_V12144B.lastTick = { atIst: nowIstV12144b(), mode, candidates: planned.length, tab: tab || null };
  if (mode !== 'LIVE' || !planned.length) return OUTBOX_V12144B.lastTick;
  if (!tab) { OUTBOX_V12144B.lastError = 'SAMYAK_V12144B_HISAB_TAB not set — LIVE refused'; return OUTBOX_V12144B.lastTick; }
  const tok = await getSheetsTokenV12144b();
  if (!tok.ok) { OUTBOX_V12144B.lastError = tok.error; return OUTBOX_V12144B.lastTick; }
  // Idempotency: read column A once; rows already present are marked SYNCED without a second append.
  const colA = await sheetsGetV12144b(tok.token, SHEET_IDS_V12144B.HISAB_KITAB, `/values/${encodeURIComponent(`'${tab.replace(/'/g, "''")}'!A:A`)}`);
  if (!colA.ok) { OUTBOX_V12144B.lastError = colA.error; return OUTBOX_V12144B.lastTick; }
  const present = new Set(((colA.body && colA.body.values) || []).map(r => cleanStr(r[0])));
  let appended = 0; let already = 0;
  for (const p of planned) {
    // Claim first so the legacy v800 drainer (QUEUED / RETRY_BACKOFF / PENDING_SHEET_ROW_CONFIRM) can never double-send.
    const claim = await pool.query(`UPDATE samyak_sheets_sync_outbox_v800 SET sync_status = 'CLAIMED_V12144B', updated_at = NOW() WHERE sync_id = $1 AND sync_status = $2 RETURNING sync_id`, [p.syncId, p.status]).catch(() => ({ rows: [] }));
    if (!claim.rows || !claim.rows.length) continue;
    if (present.has(cleanStr(p.row[0]))) {
      await pool.query(`UPDATE samyak_sheets_sync_outbox_v800 SET sync_status = 'SYNCED', last_error = 'ALREADY_IN_SHEET_V12144B', updated_at = NOW() WHERE sync_id = $1`, [p.syncId]).catch(() => {});
      already += 1; continue;
    }
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(SHEET_IDS_V12144B.HISAB_KITAB)}/values/${encodeURIComponent(`'${tab.replace(/'/g, "''")}'!A:I`)}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`;
    const r = await fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${tok.token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ values: [p.row] }), signal: AbortSignal.timeout(15000) }).catch(() => null);
    if (r && r.ok) {
      const j = await r.json().catch(() => ({}));
      const m = cleanStr(j && j.updates && j.updates.updatedRange).match(/!A(\d+)/);
      await pool.query(`UPDATE samyak_sheets_sync_outbox_v800 SET sync_status = 'SYNCED', sheet_row = $2, last_error = '', synced_at_ist = $3, updated_at = NOW() WHERE sync_id = $1`, [p.syncId, m ? Number(m[1]) : 0, nowIstV12144b()]).catch(() => {});
      present.add(cleanStr(p.row[0])); appended += 1;
    } else {
      await pool.query(`UPDATE samyak_sheets_sync_outbox_v800 SET sync_status = 'RETRY_BACKOFF', attempts = COALESCE(attempts, 0) + 1, last_error = $2, updated_at = NOW() WHERE sync_id = $1`, [p.syncId, `V12144B_APPEND_HTTP_${r ? r.status : 0}`]).catch(() => {});
    }
  }
  Object.assign(OUTBOX_V12144B.lastTick, { appended, already });
  return OUTBOX_V12144B.lastTick;
}

// ============================================================================
// Track D — ₹1-tolerance integrity watchdog (hourly + 22:00 IST)
// ============================================================================
const WATCHDOG_V12144B = { last: null, history: [] };

/** Pure verdict over the four watchdog checks. */
function watchdogVerdictV12144b(m) {
  const checks = {
    blankMobileHashCollisions: { value: m.placeholderHashRows, pass: m.placeholderHashRows === 0 },
    duplicateLiveReceipts: { value: m.duplicateLiveReceipts, pass: m.duplicateLiveReceipts === 0 },
    paidGtNetFee: { value: m.paidGtNetRows, rs: m.paidGtNetRs, pass: true, note: 'tracked (resolved case-by-case via Tasks → Discrepancies)' },
    pgVsSheetsDeltaRs: { value: m.sheetsDeltaRs, pass: m.sheetsDeltaRs == null ? null : Math.abs(m.sheetsDeltaRs) <= 1 }
  };
  const hardFail = !checks.blankMobileHashCollisions.pass || !checks.duplicateLiveReceipts.pass || checks.pgVsSheetsDeltaRs.pass === false;
  return { status: hardFail ? 'RED' : (checks.pgVsSheetsDeltaRs.pass == null ? 'AMBER' : 'GREEN'), checks };
}

/* v12177-DUP:begin */
/** Same enrolment-id normalisation as v_canonical_student_fee_ledger (strip an "ID:" prefix and all spaces, upper-case). */
function ADM_NORM_ID_SQL_V12177(col) {
  return `UPPER(BTRIM(REGEXP_REPLACE(REGEXP_REPLACE(COALESCE(${col}, ''), '^ID\\s*[:\\-]?\\s*', '', 'i'), '\\s+', '', 'g')))`;
}
/* v12177-DUP:end */

async function runIntegrityWatchdogV12144b(pool, reason) {
  const q = await pool.query(`
    SELECT
      (SELECT COUNT(*) FROM admissions
        WHERE mobile_hash IS NOT NULL
          AND (right(regexp_replace(mobile_raw, '\\D', '', 'g'), 10) !~ '^[6-9][0-9]{9}$'
               OR right(regexp_replace(mobile_raw, '\\D', '', 'g'), 10) ~ '^([0-9])\\1{9}$')) AS placeholder_hash_rows,
      (SELECT COALESCE(SUM(n - 1), 0) FROM (
         SELECT COUNT(*) n FROM fee_receipts
          WHERE audit_status <> 'REJECTED' AND COALESCE(amount, 0) > 0
            AND COALESCE(payload_json->>'voided', 'false') <> 'true'
            /* v12177-DUP:begin */
            -- v12.1.77: mirror the canonical ledger's ADM rule (v_canonical_student_fee_ledger drops an ADM-… lump from the
            -- Admissions sheet when the same student — normalised enrolment id — has any native, non-ADM receipt), so a
            -- native NEW receipt + its ADM lump is not counted as a duplicate the ledger never counts.
            AND NOT (COALESCE(receipt_no, '') ~* '^ADM-'
                     AND ${ADM_NORM_ID_SQL_V12177('fee_receipts.enrollment_id')} IN (
                       SELECT ${ADM_NORM_ID_SQL_V12177('t.enrollment_id')} FROM fee_receipts t
                        WHERE COALESCE(t.receipt_no, '') !~* '^ADM-' AND COALESCE(t.enrollment_id, '') <> ''
                          AND t.audit_status <> 'REJECTED' AND COALESCE(t.amount, 0) > 0
                          AND COALESCE(t.payload_json->>'voided', 'false') <> 'true'))
            /* v12177-DUP:end */
          GROUP BY enrollment_id,
                   (receipt_no ~* '^(NEW[-_]|ADM-|SH104[67]-NEW-)' OR UPPER(COALESCE(receipt_type, '')) IN ('NEW', 'NEW_ADMISSION', 'ADMISSION')),
                   COALESCE(NULLIF(SUBSTRING(COALESCE(submitted_date_ist, ''), 1, 10), ''), TO_CHAR(receipt_date, 'YYYY-MM-DD'), ''),
                   ROUND(amount)
         HAVING COUNT(*) > 1) d) AS duplicate_live_receipts,
      (SELECT COUNT(*) FROM admissions WHERE status <> 'CANCELLED' AND COALESCE(net_payable_fee, 0) > 0 AND total_paid > net_payable_fee) AS paid_gt_net_rows,
      (SELECT COALESCE(SUM(total_paid - net_payable_fee), 0) FROM admissions WHERE status <> 'CANCELLED' AND COALESCE(net_payable_fee, 0) > 0 AND total_paid > net_payable_fee) AS paid_gt_net_rs`);
  const row = q.rows[0] || {};
  const diff = sheetsDiffSummaryV12144b();
  const metrics = {
    placeholderHashRows: Number(row.placeholder_hash_rows || 0),
    duplicateLiveReceipts: Number(row.duplicate_live_receipts || 0),
    paidGtNetRows: Number(row.paid_gt_net_rows || 0),
    paidGtNetRs: Number(row.paid_gt_net_rs || 0),
    sheetsDeltaRs: diff.computed && !diff.blocked && diff.studentAbsDeltaRs != null ? diff.studentAbsDeltaRs : null
  };
  const verdict = watchdogVerdictV12144b(metrics);
  const rec = Object.assign({ version: VER_V12144B, atIst: nowIstV12144b(), reason: reason || 'manual', toleranceRs: 1, metrics }, verdict);
  WATCHDOG_V12144B.last = rec;
  WATCHDOG_V12144B.history.unshift(rec);
  WATCHDOG_V12144B.history = WATCHDOG_V12144B.history.slice(0, 48);
  return rec;
}

/** Adds cached `integrityWatchdogV12144b` + `sheetsDiffV12144b` summaries to /api/health/parity (never computes inline). */
function createParityAugmentMiddlewareV12144b() {
  return function parityAugmentV12144b(req, res, next) {
    if (req.method !== 'GET' || cleanStr(req.path) !== '/api/health/parity') return next();
    const origJson = res.json.bind(res);
    res.json = function (payload) {
      if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
        const w = WATCHDOG_V12144B.last;
        payload = Object.assign({}, payload, {
          integrityWatchdogV12144b: w ? { status: w.status, atIst: w.atIst, metrics: w.metrics } : { status: 'PENDING_FIRST_RUN' },
          sheetsDiffV12144b: sheetsDiffSummaryV12144b()
        });
      }
      return origJson(payload);
    };
    return next();
  };
}

// ============================================================================
// Hub summary (live counts for every pill + top-right badge)
// ============================================================================
async function hubSummaryV12144b(pool, viewer, scope, deps) {
  const tabs = hubTabsForViewerV12144b(viewer);
  const isWe = cleanStr(scope).toUpperCase() === 'WE';
  const counts = {};
  const unavailable = [];
  const tags = roleTagsForViewerV12144b(viewer);
  if (tabs.includes('MY_TASKS')) {
    try {
      const v = buildTaskViewV12144b(viewer, await loadAllTasksV12144b(pool), 'ASSIGNED_TO_ME', isWe ? 'WE' : 'I');
      counts.MY_TASKS = isWe ? v.counts.TEAM : v.counts.ASSIGNED_TO_ME;
      counts.MY_TASKS_DETAIL = v.counts;
    } catch (_e) { unavailable.push('MY_TASKS'); }
  }
  if (tabs.includes('CORRECTIONS')) {
    try {
      const r = await pool.query(`SELECT branch, is_money_mutation, approval_gate, requester_email FROM samyak_corrections_queue_v760 WHERE status ~* 'PENDING' OR status = 'ACCOUNTS_VERIFIED'`);
      const rows = (r.rows || []).filter(x => branchInScopeV12144b(viewer, x.branch) || cleanLow(x.requester_email) === viewer.email);
      counts.CORRECTIONS = isWe ? rows.length : rows.filter(x => {
        if (viewer.isCmd) return true;
        if (x.is_money_mutation) return tags.includes('ACCOUNTS');
        return tags.includes('AUDIT') || viewer.isSubAdmin || cleanLow(x.requester_email) === viewer.email;
      }).length;
    } catch (_e) { unavailable.push('CORRECTIONS'); }
  }
  if (tabs.includes('ONBOARDING')) {
    try {
      const v43 = require('./samyak_v12143_admin_pending_onboarding_certs_engine');
      const vw = { email: viewer.email, realEmail: viewer.realEmail, isCmd: viewer.isCmd, isSubAdmin: viewer.isSubAdmin, isMonika: viewer.named === 'MONIKA', isSubAdminParity: Boolean(viewer.named === 'MONIKA' || (viewer.isSubAdmin && process.env.SAMYAK_V12157_SUBADMIN_FINAL !== '0')), isPriyanka: viewer.named === 'PRIYANKA', isRakesh: viewer.named === 'RAKESH' };
      const r = await v43.loadOnboardingScopedV12143(pool, vw, deps, {});
      const items = r.items || [];
      // v12.1.57: "mine" = the NEXT gate is one this viewer can act on (not just any gate) — no more phantom 409s.
      counts.ONBOARDING = isWe ? items.length : items.filter(x => (x.actionableGates || []).includes(x.nextGate)).length;
    } catch (_e) { unavailable.push('ONBOARDING'); }
  }
  if (tabs.includes('APPROVALS')) {
    try {
      const v44 = require('./samyak_v12144_mega_release_engine');
      const queues = v44.visibleQueuesV12144(viewer);
      const r = await pool.query(`SELECT department, COUNT(*)::int AS n FROM mumbai_dept_issues_v770 WHERE status = 'PENDING_DEPT_APPROVAL' GROUP BY 1`);
      let issues = 0;
      for (const x of r.rows || []) if (viewer.isCmd || queues.includes(v44.queueKeyForDeptV12144(x.department))) issues += Number(x.n || 0);
      const lf = await pool.query(`SELECT COUNT(*)::int AS n FROM samyak_submitted_forms_v751 WHERE settlement_status LIKE 'LIVE\\_FLAGGED\\_%'`);
      let spr = 0;
      if (await tableExistsV12144b(pool, 'staff_payment_requests')) {
        const s = await pool.query(`SELECT status, COUNT(*)::int AS n FROM staff_payment_requests WHERE status IN ('PENDING_SHANKAR_SCRUTINY', 'PENDING_CMD_APPROVAL', 'APPROVED_PENDING_PAYMENT', 'RETURNED_TO_STAFF') GROUP BY 1`);
        for (const x of s.rows || []) {
          const st = cleanStr(x.status);
          const mineNow = (st === 'PENDING_CMD_APPROVAL' && viewer.isCmd) || (['PENDING_SHANKAR_SCRUTINY', 'APPROVED_PENDING_PAYMENT'].includes(st) && (viewer.named === 'SHANKAR' || viewer.isCmd));
          if (mineNow || (isWe && (viewer.isCmd || tags.includes('ACCOUNTS')))) spr += Number(x.n || 0);
        }
      }
      const liveFlagged = (viewer.isCmd || tags.includes('AUDIT') || tags.includes('ACCOUNTS')) ? Number((lf.rows[0] || {}).n || 0) : 0;
      counts.APPROVALS = issues + spr + (isWe ? liveFlagged : 0);
      counts.APPROVALS_DETAIL = { deptIssues: issues, staffPayments: spr, liveFlaggedForms: liveFlagged };
    } catch (_e) { unavailable.push('APPROVALS'); }
  }
  if (tabs.includes('DISCREPANCIES')) {
    try {
      const r = await pool.query(`SELECT COUNT(*)::int AS n FROM admissions WHERE status <> 'CANCELLED' AND COALESCE(net_payable_fee, 0) > 0 AND total_paid > net_payable_fee`);
      const d = sheetsDiffSummaryV12144b();
      counts.DISCREPANCIES = Number((r.rows[0] || {}).n || 0) + (d.computed && !d.blocked && d.mismatchedStudents ? d.mismatchedStudents : 0);
    } catch (_e) { unavailable.push('DISCREPANCIES'); }
  }
  const badge = tabs.reduce((s, t) => s + (typeof counts[t] === 'number' ? counts[t] : 0), 0);
  return { tabs, counts, badge, unavailable, scope: isWe ? 'WE' : 'I', roleTags: tags };
}

// ============================================================================
// Routes
// ============================================================================
function mountV12144bIntegrityTasksRoutes(app, deps = {}) {
  if (process.env.SAMYAK_V12144B_TASKS_HUB === '0') return;
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const guard = (handler, allow) => async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const viewer = resolveViewerV12144b(req, deps);
    if (!viewer) return res.status(401).json({ ok: false, code: 'AUTH_REQUIRED_V12144B', error: 'Sign in required.' });
    if (allow && !allow(viewer)) return res.status(403).json({ ok: false, code: 'V12144B_FORBIDDEN', error: 'Not available for your role.' });
    const pool = getPool();
    if (!hasPool(pool)) return res.status(503).json({ ok: false, error: 'Database unavailable.' });
    try { return await handler(req, res, viewer, pool); } catch (e) {
      return res.status(500).json({ ok: false, error: `v12.1.44b: ${cleanStr(e && e.message).slice(0, 200)}` });
    }
  };
  const send = (res, r) => res.status(r.status).json(r.body);

  app.get('/api/v12144b/tasks-hub/summary', guard(async (req, res, viewer, pool) => {
    const s = await hubSummaryV12144b(pool, viewer, req.query && req.query.scope, deps);
    return res.json(Object.assign({ ok: true, version: VER_V12144B }, s));
  }));

  // ---- My Tasks ----
  app.get('/api/v12144b/tasks', guard(async (req, res, viewer, pool) => {
    const store = await loadAllTasksV12144b(pool);
    const v = buildTaskViewV12144b(viewer, store, req.query && req.query.filter, req.query && req.query.scope);
    // v12.1.69 (Portal Issues → Hiring R13): ?dept=HIRING returns Hiring tasks only (items AND counts), server-side.
    if (cleanStr(req.query && req.query.dept).toUpperCase() === 'HIRING') {
      const rel = require('./samyak_v12169_release_engine');
      return res.json({ ok: true, persisted: store.source, dept: 'HIRING', ...rel.hiringOnlyTaskViewV12169(viewer, store, buildTaskViewV12144b, req.query.filter, req.query.scope) });
    }
    return res.json({ ok: true, persisted: store.source, ...v });
  }));
  app.post('/api/v12144b/tasks', guard(async (req, res, viewer, pool) => send(res, await createTaskV12144b(pool, viewer, req.body || {}))));
  app.patch('/api/v12144b/tasks/:taskId', guard(async (req, res, viewer, pool) => send(res, await updateTaskV12144b(pool, viewer, cleanStr(req.params.taskId), req.body || {}))));
  app.post('/api/v12144b/tasks/:taskId/subtasks', guard(async (req, res, viewer, pool) => send(res, await subtaskOpV12144b(pool, viewer, cleanStr(req.params.taskId), 'ADD', req.body || {}))));
  app.patch('/api/v12144b/tasks/:taskId/subtasks/:subtaskId', guard(async (req, res, viewer, pool) => send(res, await subtaskOpV12144b(pool, viewer, cleanStr(req.params.taskId), 'TOGGLE', req.body || {}, cleanStr(req.params.subtaskId)))));
  app.delete('/api/v12144b/tasks/:taskId/subtasks/:subtaskId', guard(async (req, res, viewer, pool) => send(res, await subtaskOpV12144b(pool, viewer, cleanStr(req.params.taskId), 'DELETE', {}, cleanStr(req.params.subtaskId)))));
  app.post('/api/v12144b/tasks/:taskId/dependencies', guard(async (req, res, viewer, pool) => send(res, await dependencyOpV12144b(pool, viewer, cleanStr(req.params.taskId), 'ADD', cleanStr((req.body || {}).dependsOnTaskId)))));
  app.delete('/api/v12144b/tasks/:taskId/dependencies/:dependsOnTaskId', guard(async (req, res, viewer, pool) => send(res, await dependencyOpV12144b(pool, viewer, cleanStr(req.params.taskId), 'REMOVE', cleanStr(req.params.dependsOnTaskId)))));
  app.get('/api/v12144b/tasks/assignees', guard(async (req, res, viewer, pool) => {
    const q = cleanLow(req.query && req.query.q);
    const r = await pool.query(`SELECT lower(email) AS email, full_name, role, branch_code FROM staff_users
                                 WHERE is_active AND email ~ '@' AND ($1 = '' OR lower(email) LIKE '%' || $1 || '%' OR lower(full_name) LIKE '%' || $1 || '%')
                                 ORDER BY full_name LIMIT 40`, [q.slice(0, 60)]).catch(() => ({ rows: [] }));
    // Staff picker only: email, name, role, branch. Never salary / CTC / payroll.
    return res.json({ ok: true, roles: ROLE_TAGS_V12144B, people: (r.rows || []).map(x => ({ email: x.email, name: cleanStr(x.full_name), role: cleanStr(x.role), branch: cleanStr(x.branch_code) })) });
  }));

  // ---- Discrepancies (Accounts / Shankar, Audit, Admins, CMD only) ----
  const discAllow = (v) => canSeeDiscrepanciesV12144b(v);
  app.get('/api/v12144b/discrepancies', guard(async (req, res, viewer, pool) => {
    const d = await loadDiscrepanciesV12144b(pool);
    const diff = DIFF_CACHE_V12144B.result;
    const a = diff && diff.sources && diff.sources.admissions2026;
    return res.json({ ok: true, version: VER_V12144B, ...d, sheetsDiff: { summary: sheetsDiffSummaryV12144b(), branches: a && a.ok ? a.branches.slice(0, 60) : [], topStudents: a && a.ok ? a.topStudents.slice(0, 100) : [] } });
  }, discAllow));
  app.post('/api/v12144b/discrepancies/:enrollmentId/action', guard(async (req, res, viewer, pool) => {
    const eid = cleanStr(req.params.enrollmentId);
    const action = cleanStr((req.body || {}).action).toUpperCase();
    const note = cleanStr((req.body || {}).note).slice(0, 500);
    if (!['RESOLVE', 'REASSIGN', 'BRANCH_QUERY'].includes(action)) return res.status(400).json({ ok: false, error: 'action must be RESOLVE, REASSIGN or BRANCH_QUERY.' });
    const a = await pool.query(`SELECT a.enrollment_id, a.student_name, COALESCE(NULLIF(b.branch_name, ''), a.branch_code) AS branch, a.total_paid, a.net_payable_fee FROM admissions a LEFT JOIN branches b ON b.branch_code = a.branch_code WHERE a.enrollment_id = $1`, [eid]);
    const row = a.rows && a.rows[0];
    if (!row) return res.status(404).json({ ok: false, error: 'Enrolment not found.' });
    const excess = Number(row.total_paid) - Number(row.net_payable_fee);
    const title = action === 'BRANCH_QUERY'
      ? `Branch query: ${eid} ${cleanStr(row.student_name)} paid ₹${Number(row.total_paid).toLocaleString('en-IN')} vs fee ₹${Number(row.net_payable_fee).toLocaleString('en-IN')} — confirm the correct fee or the receipt`
      : `Discrepancy ${eid} ${cleanStr(row.student_name)}: excess ₹${excess.toLocaleString('en-IN')} — ${action === 'RESOLVE' ? 'resolved' : 'reassigned'}${note ? ` (${note})` : ''}`;
    const assignee = action === 'BRANCH_QUERY' ? { assigneeRole: `BRANCH:${cleanStr(row.branch)}` } : (action === 'REASSIGN' ? { assigneeEmail: cleanLow((req.body || {}).assigneeEmail), assigneeRole: cleanStr((req.body || {}).assigneeRole) } : { assigneeEmail: viewer.email });
    const created = await createTaskV12144b(pool, viewer, Object.assign({ title, description: note, priority: action === 'BRANCH_QUERY' ? 'HIGH' : 'MEDIUM', branch: cleanStr(row.branch) }, assignee));
    if (created.status >= 300) return send(res, created);
    if (action === 'RESOLVE') await updateTaskV12144b(pool, viewer, created.body.taskId, { status: 'DONE' });
    return res.json({ ok: true, enrollmentId: eid, action, taskId: created.body.taskId, note: 'Recorded as a task with audit log; admissions were not changed.' });
  }, discAllow));
  app.post('/api/v12144b/discrepancies/reconciliation-email', guard(async (req, res, viewer, pool) => {
    const d = await loadDiscrepanciesV12144b(pool);
    const mail = buildReconEmailV12144b(d);
    const mode = cleanStr(process.env.SAMYAK_V12144B_RECON_EMAIL_MODE).toUpperCase() === 'LIVE' ? 'LIVE' : 'PREVIEW';
    const wantSend = Boolean((req.body || {}).send);
    if (!wantSend || mode !== 'LIVE') return res.json({ ok: true, mode, sent: false, preview: mail, note: mode === 'LIVE' ? 'Preview only — press Send to deliver.' : 'PREVIEW mode: nothing is sent until CMD sets SAMYAK_V12144B_RECON_EMAIL_MODE=LIVE.' });
    let named = {};
    try { named = deps.__named || {}; } catch (_e) {}
    const shankar = (named.SHANKAR || [])[0] || '';
    let cmdCc = [];
    try { cmdCc = Array.from(require('./samyak_v890_complete_parallel_addons_ux_engine').CMD_EMAILS_V890 || []).slice(0, 1); } catch (_e) {}
    if (!shankar) return res.status(409).json({ ok: false, error: 'Shankar email is not configured.' });
    const helper = require('./samyak_v12138_direct_google_mail_helper');
    const out = await helper.sendEscalationAlertDirectV12138(pool, { recipients: [shankar].concat(cmdCc), subject: mail.subject, body: mail.body, formId: `RECON-${todayIstYmdV12144b()}`, branch: 'Head Office' }).catch((e) => ({ ok: false, error: e && e.message }));
    return res.json({ ok: true, mode, sent: Boolean(out && (out.sent || out.ok)), gateway: out && out.gateway, cases: mail.cases, totalRs: mail.totalRs });
  }, canSendReconEmailV12144b));

  // ---- Track D: Sheets diff, outbox, watchdog ----
  app.get('/api/v12144b/sheets-diff', guard(async (req, res, viewer, pool) => {
    const refresh = viewer.isCmd && cleanStr(req.query && req.query.refresh) === '1';
    const r = await getSheetsDiffCachedV12144b(pool, { refresh });
    return res.json(r);
  }, discAllow));
  app.get('/api/v12144b/outbox/hisab', guard(async (req, res) => res.json({ ok: true, mode: hisabOutboxModeV12144b(), lastTick: OUTBOX_V12144B.lastTick, lastError: OUTBOX_V12144B.lastError, planned: OUTBOX_V12144B.planned.slice(0, 25) }), (v) => v.isCmd || v.isAccounts || v.named === 'SHANKAR'));
  app.get('/api/v12144b/integrity/watchdog', guard(async (req, res, viewer, pool) => {
    if (cleanStr(req.query && req.query.run) === '1' && viewer.isCmd) await runIntegrityWatchdogV12144b(pool, 'manual');
    return res.json({ ok: true, last: WATCHDOG_V12144B.last, history: WATCHDOG_V12144B.history.slice(0, 24) });
  }, discAllow));
}

// ============================================================================
// Background workers (active-revision leader only)
// ============================================================================
let WORKERS_STARTED_V12144B = false;
function startV12144bBackgroundWorkers(deps = {}) {
  if (WORKERS_STARTED_V12144B || process.env.SAMYAK_V12144B_TASKS_HUB === '0') return;
  WORKERS_STARTED_V12144B = true;
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const isLeader = typeof deps.isLeader === 'function' ? deps.isLeader : async () => true;
  let lastHourKey = '';
  let lastNightlyKey = '';
  const tick = async () => {
    const pool = getPool();
    if (!hasPool(pool)) return;
    let leader = false;
    try { leader = await isLeader(pool); } catch (_e) { leader = false; }
    if (!leader) return;
    const ist = new Date(Date.now() + 19800000);
    const ymd = ist.toISOString().slice(0, 10);
    const hourKey = `${ymd}T${ist.getUTCHours()}`;
    try { await runHisabOutboxTickV12144b(pool); } catch (e) { OUTBOX_V12144B.lastError = cleanStr(e && e.message).slice(0, 200); }
    if (hourKey !== lastHourKey) {
      lastHourKey = hourKey;
      if (process.env.SAMYAK_V12144B_SHEETS_DIFF !== '0') await getSheetsDiffCachedV12144b(pool, { refresh: true }).catch(() => {});
      await runIntegrityWatchdogV12144b(pool, 'hourly').catch(() => {});
    }
    if (ist.getUTCHours() === 22 && lastNightlyKey !== ymd) {
      lastNightlyKey = ymd;
      await runIntegrityWatchdogV12144b(pool, 'nightly_2200_ist').catch(() => {});
    }
  };
  const t0 = setTimeout(() => { tick().catch(() => {}); }, 45000);
  if (t0.unref) t0.unref();
  const iv = setInterval(() => { tick().catch(() => {}); }, 5 * 60 * 1000);
  if (iv.unref) iv.unref();
}

module.exports = {
  VER_V12144B,
  SHEET_IDS_V12144B,
  HUB_TABS_V12144B,
  roleTagsForViewerV12144b,
  hubTabsForViewerV12144b,
  canSeeDiscrepanciesV12144b,
  canSendReconEmailV12144b,
  canSeeOnboardingV12144b,
  buildTaskViewV12144b,
  wouldCreateCycleV12144b,
  validateNewTaskV12144b,
  createTaskV12144b,
  updateTaskV12144b,
  subtaskOpV12144b,
  dependencyOpV12144b,
  loadAllTasksV12144b,
  loadDiscrepanciesV12144b,
  runHisabOutboxTickV12144b,
  classifyDiscrepancyV12144b,
  buildReconEmailV12144b,
  normEidV12144b,
  mapHeaderV12144b,
  diffStudentPaidV12144b,
  hisabRowForOutboxV12144b,
  hisabOutboxModeV12144b,
  watchdogVerdictV12144b,
  runIntegrityWatchdogV12144b,
  sheetsDiffSummaryV12144b,
  createParityAugmentMiddlewareV12144b,
  hubSummaryV12144b,
  mountV12144bIntegrityTasksRoutes,
  startV12144bBackgroundWorkers,
  MEM_V12144B,
  DIFF_CACHE_V12144B,
  WATCHDOG_V12144B,
  OUTBOX_V12144B
};
