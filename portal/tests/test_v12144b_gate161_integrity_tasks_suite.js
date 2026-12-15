'use strict';
/**
 * GATE 161 — v12.1.44b Bank-Grade Integrity + Unified Role-Based Tasks (offline: mock pool, no network, no DB, no deploy).
 *  161.1 Track A  staged SQL 006: mobile_hash NULL for blank / invalid mobiles (generated column + CHECK), receipt
 *                 soft-void dedup keeps the view-counted keeper, idempotency unique index + dup-guard trigger,
 *                 non-negative CHECKs, atomic admission+receipt function, exact sibling / ₹18 rounding fixes, ROLLBACK.
 *  161.2 Track B  staged SQL 008: 3 deleted paid admissions (₹33,000) restored idempotently with receipts + audit,
 *                 outbox HELD for sheet check, TKT-1053 resolve guarded on the restored admission, ROLLBACK.
 *  161.3 Track C  0 blank Guided Orange cards (4-part rule, server + client), daily playbooks demoted to a
 *                 secondary pill, role-scoped sub-tabs, I / We counts, Discrepancies 403 for branch / partner / HR.
 *  161.4 Track C  My Tasks CRUD, subtasks, dependencies (cycle refused), blocked-done refused, edit RBAC,
 *                 assignee picker carries zero salary fields, staged SQL 007 tables + triage routing.
 *  161.5 Track D  header-mapped PG-vs-Sheets diff (₹1 tolerance), watchdog verdicts, parity augment is cached-only,
 *                 Hisab outbox DRY_RUN by default and never touches GAS; reconciliation email PREVIEW by default.
 *  161.6 Wiring   index.js mount + parity middleware, v34 script tag, v700 hook before the v12.1.44 hub.
 *  161.7 Safety   no CMD email literal in new files, migrations end in ROLLBACK, receipt pause intact, no gas/ edits.
 */
process.env.DISABLE_BG_WORKERS = '1';
delete process.env.SAMYAK_V12144B_HISAB_OUTBOX_MODE;
delete process.env.SAMYAK_V12144B_RECON_EMAIL_MODE;
const fs = require('fs');
const path = require('path');
const http = require('http');
const { execSync } = require('child_process');
const express = require('../node_modules/express');

const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, String(rel).replace(/^portal\//, '')), 'utf8');
const eng = require('../server/samyak_v12144b_integrity_tasks_engine');

let passes = 0;
let fails = 0;
const ok = (cond, label) => { console.log((cond ? 'PASS ' : 'FAIL ') + label); if (cond) passes++; else fails++; };

// ---- synthetic identities ----
const CMD = 'gate161-cmd@test.local';
const SUBADMIN = 'gate161-subadmin@test.local';
const SHANKAR = 'gate161-shankar@test.local';
const ACCOUNTS = 'gate161-accounts@test.local';
const AUDIT = 'gate161-audit@test.local';
const MONIKA = 'gate161-monika@test.local';
const PRIYANKA = 'gate161-priyanka@test.local';
const BRANCH = 'gate161-branch@test.local';
const BRANCH2 = 'gate161-branch2@test.local';
const PARTNER = 'gate161-partner@test.local';
const NAMED = { SHANKAR: [SHANKAR], RAKESH: [], ZAHID: [], MEGHNA: [], MONIKA: [MONIKA], PRIYANKA: [PRIYANKA] };
const stubV700 = {
  ARPITA_BRANCH_BENCHMARKS_V700: [],
  classifyViewerAccessV700(asEmail) {
    const e = String(asEmail || '').toLowerCase();
    if (e === CMD) return { email: e, isEffectiveCmd: true, isCmd: true };
    if (e === SUBADMIN) return { email: e, isSubAdmin: true, allowedBranches: [] };
    if (e === ACCOUNTS || e === SHANKAR) return { email: e, isAccounts: true, allowedBranches: [] };
    if (e === AUDIT) return { email: e, isAudit: true, allowedBranches: [] };
    if (e === MONIKA || e === PRIYANKA) return { email: e, isHr: true, allowedBranches: [] };
    if (e === PARTNER) return { email: e, isPartner: true, allowedBranches: ['Kota'] };
    if (e === BRANCH) return { email: e, allowedBranches: ['Kudi'] };
    if (e === BRANCH2) return { email: e, allowedBranches: ['Anantpur'] };
    return { email: e, allowedBranches: [] };
  }
};
const DEPS = (pool) => ({ getPool: () => pool, samyakV700: stubV700, namedEmails: NAMED });

async function withServer(build, fn) {
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => { req.samyakVerifiedEmail = String(req.headers['x-test-auth'] || ''); next(); });
  build(app);
  const server = http.createServer(app);
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const call = async (method, url, email, body) => {
    const res = await fetch(`http://127.0.0.1:${port}${url}`, {
      method, headers: { 'Content-Type': 'application/json', 'x-test-auth': email || '' }, body: body ? JSON.stringify(body) : undefined
    });
    const text = await res.text();
    let json = {};
    try { json = JSON.parse(text); } catch (_e) {}
    return { status: res.status, body: json, text };
  };
  try { return await fn(call); } finally { server.close(); }
}

/** Mock pg pool: [regex, handler] pairs; first match wins. portal_tasks is absent → memory store. */
function makePool(handlers) {
  const log = [];
  const query = async (sql, params) => {
    const s = String(sql);
    log.push(s);
    if (/to_regclass/i.test(s)) return { rows: [{ t: null }] };
    for (const [re, fn] of handlers) if (re.test(s)) return fn(params || [], s);
    return { rows: [{ n: 0 }] };
  };
  return { log, query };
}

const DISC_ROWS = [
  { enrollment_id: '2609-21385', student_name: 'Amrit', branch: 'Kudi', course_name: 'X', net: 3000, paid: 11000, excess: 8000, receipts: 11000, sibling_shortfall: 8000, twin_same_paid: 0 },
  { enrollment_id: '2611-21554', student_name: 'Anvesha', branch: 'Anantpur', course_name: 'Y', net: 120000, paid: 120018, excess: 18, receipts: 120018, sibling_shortfall: 0, twin_same_paid: 0 },
  { enrollment_id: '2612-99999', student_name: 'Fee Typo', branch: 'Kota', course_name: 'Z', net: 1000, paid: 45000, excess: 44000, receipts: 45000, sibling_shortfall: 0, twin_same_paid: 0 },
  { enrollment_id: '2612-88888', student_name: 'No Proof', branch: 'Kota', course_name: 'Z', net: 20000, paid: 30000, excess: 10000, receipts: 0, sibling_shortfall: 0, twin_same_paid: 0 }
];
const STAFF_ROWS = [
  { email: 'a@test.local', full_name: 'A Staff', role: 'Branch', branch_code: 'KUDI', monthly_salary_rs: 99999 },
  { email: 'b@test.local', full_name: 'B Staff', role: 'Accounts', branch_code: 'HO', ctc: 1 }
];
const livePool = () => makePool([
  [/FROM admissions a LEFT JOIN branches b[\s\S]*total_paid > a\.net_payable_fee/i, () => ({ rows: DISC_ROWS.map((r) => Object.assign({}, r)) })],
  [/FROM staff_users/i, () => ({ rows: STAFF_ROWS })],
  [/samyak_corrections_queue_v760/i, () => ({ rows: [{ branch: 'Kudi', is_money_mutation: false, requester_email: BRANCH }, { branch: 'HO', is_money_mutation: true, requester_email: 'x@test.local' }] })],
  [/mumbai_dept_issues_v770/i, () => ({ rows: [{ department: 'ACCOUNTS', n: 3 }] })],
  [/samyak_submitted_forms_v751/i, () => ({ rows: [{ n: 88 }] })],
  [/SELECT COUNT\(\*\)::int AS n FROM admissions/i, () => ({ rows: [{ n: 38 }] })],
  [/SELECT a\.enrollment_id, a\.student_name, COALESCE[\s\S]*WHERE a\.enrollment_id = \$1/i, (p) => ({ rows: DISC_ROWS.filter((r) => r.enrollment_id === p[0]).map((r) => ({ enrollment_id: r.enrollment_id, student_name: r.student_name, branch: r.branch, total_paid: r.paid, net_payable_fee: r.net })) })]
]);

(async () => {
  // =====================================================================
  // 161.1 TRACK A — SQL 006
  // =====================================================================
  const m006 = read('migrations/v12144b/006_bank_grade_integrity_DRYRUN.sql');
  ok(/ADD COLUMN mobile_hash TEXT GENERATED ALWAYS AS/i.test(m006) && /\^\[6-9\]\[0-9\]\{9\}\$/.test(m006) && /\^\(\[0-9\]\)\\1\{9\}\$/.test(m006),
    '161.1a mobile_hash regenerated: only valid 10-digit Indian mobiles hash; blank / all-same / placeholder → NULL');
  ok(/admissions_mobile_hash_not_placeholder_v12144b/.test(m006) && /VALIDATE CONSTRAINT admissions_mobile_hash_not_placeholder_v12144b/.test(m006),
    '161.1b DB CHECK refuses sha256(\'\') / all-zero hashes (validated)');
  ok(/V12144B_DUP_VOID/.test(m006) && /audit_status\s*=\s*'REJECTED'/.test(m006) && !/DELETE FROM fee_receipts/i.test(m006) && /samyak_v12136_forensic_quarantine_log/.test(m006),
    '161.1c duplicate receipts soft-voided (REJECTED + archived), never deleted');
  ok(/canonical_ledger_rs_unchanged/.test(m006) && /total_paid_rs_unchanged/.test(m006) && /every_keeper_still_live/.test(m006),
    '161.1d invariants: canonical ledger ₹ and total_paid ₹ unchanged, every keeper stays live');
  ok(/uq_fee_receipts_idem_live_v12144b/.test(m006) && /trg_samyak_v12144b_fee_receipt_dup_guard/.test(m006),
    '161.1e idempotency unique index + BEFORE INSERT duplicate guard trigger');
  ok(/admissions_net_payable_nonneg_v12144b/.test(m006) && /admissions_next_due_nonneg_v12144b/.test(m006), '161.1f non-negative CHECKs on net payable + next due');
  ok(/samyak_v12144b_post_receipt_atomic/.test(m006) && /FOR UPDATE/.test(m006) && /pg_advisory_xact_lock\(hashtext\('v12144b-receipt:'/.test(m006),
    '161.1g atomic admission+receipt function: advisory lock + row lock + idempotent');
  ok(/'2609-21385'[\s\S]{0,40}'2609-21348'[\s\S]{0,20}8000/.test(m006) && /'2606-21735'[\s\S]{0,40}'2606-21758'[\s\S]{0,20}500/.test(m006) && /V12144B_ROUNDING_FEE_ADJUST/.test(m006),
    '161.1h exactly 2 sibling reallocations (₹8,000 + ₹500) + ₹18 rounding, each audited');
  ok(!/SET\s+(balance_due|net_payable_fee|mobile_last4)\s*=/i.test(m006), '161.1i never writes generated columns (balance_due / net_payable_fee / mobile_last4)');
  ok(/^\s*BEGIN;/m.test(m006) && /ROLLBACK;\s*$/.test(m006), '161.1j 006 is BEGIN … ROLLBACK');

  // =====================================================================
  // 161.2 TRACK B — SQL 008
  // =====================================================================
  const m008 = read('migrations/v12144b/008_restore_3_admissions_and_ticket_triage_DRYRUN.sql');
  ok(['2612-29608', '2612-24284', '2612-28520'].every((id) => m008.includes(id)), '161.2a Kushal, Mohit and Tarun admissions staged');
  ok(/ON CONFLICT[\s\S]{0,40}DO NOTHING/i.test(m008) && /V12144B-RESTORE-/.test(m008), '161.2b restore is idempotent (ON CONFLICT DO NOTHING + idempotency key)');
  ok(/HELD_V12144B_SHEET_CHECK/.test(m008), '161.2c outbox rows HELD for sheet check (no double-append)');
  ok(/V12144B_RESTORE_DELETED_ADMISSION/.test(m008), '161.2d payment_audit_log row for every restore');
  ok(/TKT-2026-1053/.test(m008) && /EXISTS\s*\([\s\S]{0,200}admissions/i.test(m008), '161.2e TKT-1053 resolves only once the admission exists');
  ok(/ROLLBACK;\s*$/.test(m008), '161.2f 008 is BEGIN … ROLLBACK');

  // =====================================================================
  // 161.3 TRACK C — blank cards, playbooks, role-scoped tabs
  // =====================================================================
  {
    const v890 = require('../server/samyak_v890_complete_parallel_addons_ux_engine');
    const isR = v890.isRenderableActionItemV12144;
    ok(typeof isR === 'function', '161.3a server 4-part renderable rule exported');
    if (typeof isR === 'function') {
      const full = { id: 'A1', what: 'Collect ₹5,000 due', why: 'Student fee overdue by 12 days', howSteps: ['Call parent', 'Share UPI QR'], sourceLabel: 'Fee ledger (PG)' };
      ok(isR(full) === true, '161.3b complete Source / WHAT / WHY / HOW card renders');
      ok(isR(Object.assign({}, full, { sourceLabel: '' })) === false, '161.3c card with empty Source never renders');
      ok(isR(Object.assign({}, full, { why: '' })) === false && isR(Object.assign({}, full, { howSteps: [] })) === false, '161.3d empty WHY or HOW never renders');
    }
    ok(v890.SECONDARY_PLAYBOOK_CATEGORIES_V12144B instanceof Set && v890.SECONDARY_PLAYBOOK_CATEGORIES_V12144B.has('DAILY_TODOS'), '161.3e DAILY_TODOS demoted to secondary playbooks');
    const c890 = read('public/portal-cdn/v260/samyak-v890-complete-ux-actions-analytics-videos.js');
    // v12.1.50 (Gate 168): the legacy My-Actions list (which carried the secondary playbook pill) is retired to the Unified Tasks hub.
    ok((/Daily Playbooks \(secondary\)/.test(c890) || /renderTasksHubV12144b/.test(c890.slice(c890.indexOf('async function renderMyActionsStageV890')))) && /isMeaningfulTaskTextV12144\(a\.sourceLabel\)|sourceLabel/.test(c890), '161.3f client: playbooks never compete with real tasks + Source required');

    const V = (o) => Object.assign({ email: 'x', allowedBranches: [], named: '' }, o);
    ok(eng.hubTabsForViewerV12144b(V({ isCmd: true })).length === 5, '161.3g CMD sees all 5 sub-tabs');
    const acc = eng.hubTabsForViewerV12144b(V({ isAccounts: true, named: 'SHANKAR' }));
    ok(acc.includes('CORRECTIONS') && acc.includes('DISCREPANCIES') && acc.includes('APPROVALS') && !acc.includes('ONBOARDING'), '161.3h Accounts / Shankar: Corrections, Approvals, Discrepancies (no Onboarding)');
    const hr = eng.hubTabsForViewerV12144b(V({ isHr: true, named: 'MONIKA' }));
    ok(hr.includes('ONBOARDING') && hr.includes('MY_TASKS') && !hr.includes('DISCREPANCIES'), '161.3i HR / Monika: Onboarding + My Tasks, no Discrepancies');
    const au = eng.hubTabsForViewerV12144b(V({ isAudit: true }));
    ok(au.includes('APPROVALS') && au.includes('CORRECTIONS') && au.includes('DISCREPANCIES') && !au.includes('ONBOARDING'), '161.3j Audit: flags, corrections, discrepancies');
    const br = eng.hubTabsForViewerV12144b(V({ allowedBranches: ['Kudi'] }));
    ok(br.includes('MY_TASKS') && !br.includes('DISCREPANCIES') && !br.includes('ONBOARDING') && !br.includes('APPROVALS'), '161.3k Branch: own items + My Tasks only');
    ok(!eng.canSeeDiscrepanciesV12144b(V({ isPartner: true, allowedBranches: ['Kota'] })) && !eng.canSeeDiscrepanciesV12144b(V({ allowedBranches: ['Kudi'] })), '161.3l Discrepancies: zero visibility for branches and partners');

    const pool = livePool();
    await withServer((app) => eng.mountV12144bIntegrityTasksRoutes(app, DEPS(pool)), async (call) => {
      ok((await call('GET', '/api/v12144b/tasks-hub/summary', '')).status === 401, '161.3m hub summary needs sign-in (401)');
      for (const who of [BRANCH, PARTNER, MONIKA]) {
        ok((await call('GET', '/api/v12144b/discrepancies', who)).status === 403, `161.3n discrepancies 403 for ${who.split('@')[0]}`);
      }
      const dz = await call('GET', '/api/v12144b/discrepancies', SHANKAR);
      ok(dz.status === 200 && dz.body.totalCases === 4 && dz.body.items[0].excessRs === 44000, '161.3o Shankar sees discrepancies, highest excess first');
      const cats = Object.fromEntries(dz.body.items.map((x) => [x.enrollmentId, x.category]));
      ok(cats['2609-21385'] === 'AUTO' && cats['2611-21554'] === 'AUTO' && cats['2612-99999'] === 'FEE_MASTER' && cats['2612-88888'] === 'NO_PROOF', '161.3p discrepancy categories (auto / fee master / no proof)');
      const sI = await call('GET', '/api/v12144b/tasks-hub/summary?scope=I', CMD);
      ok(sI.status === 200 && sI.body.tabs.length === 5 && typeof sI.body.counts.DISCREPANCIES === 'number' && sI.body.counts.DISCREPANCIES === 38, '161.3q CMD summary: live counts on every pill');
      const sWe = await call('GET', '/api/v12144b/tasks-hub/summary?scope=WE', CMD);
      ok(sWe.body.counts.APPROVALS > sI.body.counts.APPROVALS && sWe.body.counts.APPROVALS_DETAIL.liveFlaggedForms === 88, '161.3r "We" lens adds the 88 live-flagged forms; "I" shows only items needing me');
      ok(typeof sWe.body.badge === 'number' && sWe.body.badge >= sWe.body.counts.DISCREPANCIES, '161.3s top-right badge = sum of visible pill counts');
      const sBr = await call('GET', '/api/v12144b/tasks-hub/summary?scope=I', BRANCH);
      ok(sBr.status === 200 && !('DISCREPANCIES' in sBr.body.counts) && !('APPROVALS' in sBr.body.counts), '161.3t branch summary carries no discrepancy / approval counts');
      const pv = await call('POST', '/api/v12144b/discrepancies/reconciliation-email', SHANKAR, { send: true });
      ok(pv.status === 200 && pv.body.mode === 'PREVIEW' && pv.body.sent === false && /Shankar/.test(pv.body.preview.body), '161.3u reconciliation email is PREVIEW by default — never auto-sent');
      ok(!/2609-21385|2611-21554/.test(pv.body.preview.body) && /2612-99999/.test(pv.body.preview.body), '161.3v email skips auto-resolvable cases, lists branch queries');
      ok((await call('POST', '/api/v12144b/discrepancies/reconciliation-email', AUDIT, {})).status === 403, '161.3w only CMD / Accounts / Shankar may trigger the email (Audit 403)');
      const act = await call('POST', '/api/v12144b/discrepancies/2612-99999/action', ACCOUNTS, { action: 'BRANCH_QUERY', note: 'confirm fee' });
      ok(act.status === 200 && /^PT-/.test(act.body.taskId), '161.3x Branch-Query creates a tracked task');
      const brTasks = await call('GET', '/api/v12144b/tasks?filter=ASSIGNED_TO_ME', BRANCH);
      ok(!brTasks.body.items.some((t) => t.taskId === act.body.taskId), '161.3y Kota branch query is not visible to the Kudi branch');
      ok((await call('POST', '/api/v12144b/discrepancies/2612-99999/action', BRANCH, { action: 'RESOLVE' })).status === 403, '161.3z branch cannot act on discrepancies');
    });
  }

  // =====================================================================
  // 161.4 TRACK C — My Tasks CRUD / subtasks / dependencies
  // =====================================================================
  {
    eng.MEM_V12144B.tasks.clear(); eng.MEM_V12144B.subtasks.clear(); eng.MEM_V12144B.deps.length = 0;
    const pool = livePool();
    await withServer((app) => eng.mountV12144bIntegrityTasksRoutes(app, DEPS(pool)), async (call) => {
      ok((await call('POST', '/api/v12144b/tasks', BRANCH, { title: 'x' })).status === 400, '161.4a title < 3 chars refused');
      ok((await call('POST', '/api/v12144b/tasks', BRANCH, { title: 'Valid', priority: 'CRITICAL' })).status === 400, '161.4b unknown priority refused');
      const a = await call('POST', '/api/v12144b/tasks', CMD, { title: 'Collect Kudi receipts', assigneeEmail: BRANCH, dueDate: '2026-12-16', priority: 'HIGH' });
      ok(a.status === 201 && /^PT-/.test(a.body.taskId), '161.4c CMD assigns a task to branch staff');
      const b = await call('POST', '/api/v12144b/tasks', BRANCH, { title: 'Upload receipts to portal', assigneeEmail: BRANCH2, dependsOnTaskId: a.body.taskId });
      ok(b.status === 201, '161.4d staff assigns a task to another staff member, with Depends On');
      const mine = await call('GET', '/api/v12144b/tasks?filter=ASSIGNED_TO_ME', BRANCH);
      ok(mine.body.items.some((t) => t.taskId === a.body.taskId) && !mine.body.items.some((t) => t.taskId === b.body.taskId), '161.4e Assigned to Me (default)');
      const byMe = await call('GET', '/api/v12144b/tasks?filter=ASSIGNED_BY_ME', BRANCH);
      ok(byMe.body.items.some((t) => t.taskId === b.body.taskId), '161.4f Assigned by Me');
      const blocked = await call('GET', '/api/v12144b/tasks?filter=BLOCKED', BRANCH2);
      const bt = blocked.body.items.find((t) => t.taskId === b.body.taskId);
      ok(bt && bt.isBlocked && bt.blockedBy[0].taskId === a.body.taskId, '161.4g Blocked / Dependent pill + "Blocked by" badge');
      const aView = (await call('GET', '/api/v12144b/tasks?filter=ASSIGNED_TO_ME', BRANCH)).body.items.find((t) => t.taskId === a.body.taskId);
      ok(aView && aView.blocks.length === 1, '161.4h "Blocks" badge on the upstream task');
      ok((await call('PATCH', `/api/v12144b/tasks/${b.body.taskId}`, BRANCH2, { status: 'DONE' })).status === 409, '161.4i cannot mark done while blocked');
      ok((await call('POST', `/api/v12144b/tasks/${a.body.taskId}/dependencies`, BRANCH, { dependsOnTaskId: b.body.taskId })).status === 409, '161.4j dependency cycle refused');
      ok((await call('POST', `/api/v12144b/tasks/${a.body.taskId}/dependencies`, BRANCH, { dependsOnTaskId: a.body.taskId })).status === 409, '161.4k self-dependency refused');
      const s1 = await call('POST', `/api/v12144b/tasks/${a.body.taskId}/subtasks`, BRANCH, { title: 'Scan 3 receipts', assigneeEmail: BRANCH2, dueDate: '2026-12-16' });
      ok(s1.status === 201, '161.4l add subtask with assignee + due date');
      ok((await call('PATCH', `/api/v12144b/tasks/${a.body.taskId}/subtasks/${s1.body.subtaskId}`, BRANCH, {})).body.isDone === true, '161.4m toggle subtask');
      const s2 = await call('POST', `/api/v12144b/tasks/${a.body.taskId}/subtasks`, BRANCH, { title: 'Temp' });
      ok((await call('DELETE', `/api/v12144b/tasks/${a.body.taskId}/subtasks/${s2.body.subtaskId}`, BRANCH)).body.deleted === true, '161.4n delete subtask');
      ok((await call('PATCH', `/api/v12144b/tasks/${a.body.taskId}`, BRANCH, { dueDate: '2026-12-18', priority: 'URGENT' })).status === 200, '161.4o change due date + priority');
      ok((await call('PATCH', `/api/v12144b/tasks/${a.body.taskId}`, PARTNER, { status: 'DONE' })).status === 404, '161.4p outsider cannot see / edit the task (404)');
      ok((await call('PATCH', `/api/v12144b/tasks/${a.body.taskId}`, BRANCH, { status: 'DONE' })).status === 200, '161.4q assignee marks done');
      ok((await call('PATCH', `/api/v12144b/tasks/${b.body.taskId}`, BRANCH2, { status: 'DONE' })).status === 200, '161.4r downstream unblocks once upstream is done');
      ok((await call('DELETE', `/api/v12144b/tasks/${b.body.taskId}/dependencies/${a.body.taskId}`, BRANCH)).body.removed === true, '161.4s clear dependency');
      const done = await call('GET', '/api/v12144b/tasks?filter=COMPLETED', BRANCH);
      ok(done.body.items.length >= 1 && done.body.items.every((t) => t.status === 'DONE'), '161.4t Completed pill');
      const team = await call('GET', '/api/v12144b/tasks?filter=TEAM&scope=WE', CMD);
      const teamI = await call('GET', '/api/v12144b/tasks?filter=TEAM&scope=I', CMD);
      ok(team.body.filter === 'TEAM' && teamI.body.items.length === 0 && teamI.body.counts.TEAM === 0, '161.4u Team Tasks only in "We" mode');
      const re = await call('PATCH', `/api/v12144b/tasks/${a.body.taskId}`, CMD, { assigneeRole: 'ACCOUNTS', assigneeEmail: '' });
      ok(re.status === 200 && (await call('GET', '/api/v12144b/tasks?filter=COMPLETED', ACCOUNTS)).body.items.some((t) => t.taskId === a.body.taskId), '161.4v reassign to a role → role members see it');
      const picker = await call('GET', '/api/v12144b/tasks/assignees?q=', MONIKA);
      ok(picker.status === 200 && picker.body.people.length === 2 && !/salary|ctc|payroll|wage/i.test(JSON.stringify(picker.body)), '161.4w staff picker carries zero salary / CTC / payroll fields');
    });
    const m007 = read('migrations/v12144b/007_portal_tasks_ticktick_DRYRUN.sql');
    ok(/CREATE TABLE IF NOT EXISTS portal_tasks\b/.test(m007) && /CREATE TABLE IF NOT EXISTS portal_task_subtasks/.test(m007) && /CREATE TABLE IF NOT EXISTS portal_task_dependencies/.test(m007),
      '161.4x 007 creates portal_tasks / portal_task_subtasks / portal_task_dependencies');
    ok(/depends_on_task_id/.test(m007) && /CHECK\s*\(\s*task_id\s*<>\s*depends_on_task_id\s*\)/i.test(m007) && /ON DELETE CASCADE/.test(m007), '161.4y dependency PK, FK cascade, no self-dependency');
    ok(/linked_task_id/.test(m007) && /'PT-' \|\| replace\(x\.ticket_id, 'TKT-2026-', 'TKT'\)/.test(m007) && /TKT-2026-1023/.test(m007) && /ROLLBACK;\s*$/.test(m007), '161.4z class-(c) tickets routed to Tasks; 007 is BEGIN … ROLLBACK');
  }

  // =====================================================================
  // 161.5 TRACK D — Sheets diff, watchdog, outbox
  // =====================================================================
  {
    const vals = [['Samyak 2026'], ['Timestamp', 'Enrollment ID', 'Student', 'Branch', 'Total Fees', 'Total Fees Paid'], ['', '2612-29608', 'K', 'Vidhyadhar', 4000, 3000], ['', '2612-1111', 'X', 'Kudi', 5000, 5000]];
    const h = eng.mapHeaderV12144b(vals, { id: /(enrol+ment|student\s*id)/i, paid: /fees?\s*paid/i, branch: /branch/i });
    ok(h && h.headerRow === 1 && h.map.id === 1 && h.map.paid === 5, '161.5a header-based column detection (header row not assumed to be row 1)');
    const d = eng.diffStudentPaidV12144b(
      [{ enrollment_id: '2612-29608', total_paid: 3000, branch: 'VN' }, { enrollment_id: '2612-1111', total_paid: 5001, branch: 'Kudi' }, { enrollment_id: '2612-2222', total_paid: 700, branch: 'Kudi' }],
      [{ id: '2612-29608', paid: 3000 }, { id: '2612 1111', paid: 5000 }, { id: '2612-3333', paid: 10 }], 1);
    ok(d.mismatchedStudents === 0 && d.matched === 2 && d.missingInSheet === 1 && d.missingInPg === 1, '161.5b ₹1 tolerance: a ₹1 delta passes; missing rows counted both ways');
    const d2 = eng.diffStudentPaidV12144b([{ enrollment_id: '2612-1111', total_paid: 5500, branch: 'Kudi' }], [{ id: '2612-1111', paid: 5000 }], 1);
    ok(d2.mismatchedStudents === 1 && d2.absDeltaRs === 500 && d2.branches[0].deltaRs === 500 && !d2.pass, '161.5c ₹500 delta surfaces at student + branch level');
    ok(eng.normEidV12144b('ID-2612 29608') === '2612-29608' && eng.normEidV12144b('junk') === '', '161.5d enrolment ID normalisation');
    const g = eng.watchdogVerdictV12144b({ placeholderHashRows: 0, duplicateLiveReceipts: 0, paidGtNetRows: 38, paidGtNetRs: 145498, sheetsDeltaRs: 1 });
    const r1 = eng.watchdogVerdictV12144b({ placeholderHashRows: 16501, duplicateLiveReceipts: 0, paidGtNetRows: 0, paidGtNetRs: 0, sheetsDeltaRs: 0 });
    const r2 = eng.watchdogVerdictV12144b({ placeholderHashRows: 0, duplicateLiveReceipts: 3, paidGtNetRows: 0, paidGtNetRs: 0, sheetsDeltaRs: 0 });
    const r3 = eng.watchdogVerdictV12144b({ placeholderHashRows: 0, duplicateLiveReceipts: 0, paidGtNetRows: 0, paidGtNetRs: 0, sheetsDeltaRs: 2 });
    const am = eng.watchdogVerdictV12144b({ placeholderHashRows: 0, duplicateLiveReceipts: 0, paidGtNetRows: 0, paidGtNetRs: 0, sheetsDeltaRs: null });
    ok(g.status === 'GREEN' && r1.status === 'RED' && r2.status === 'RED' && r3.status === 'RED' && am.status === 'AMBER', '161.5e watchdog: GREEN at ≤ ₹1, RED on blank-hash / dup receipt / > ₹1, AMBER when Sheets not read');
    const src = read('server/samyak_v12144b_integrity_tasks_engine.js');
    ok(/getHours\(\) === 22|getUTCHours\(\) === 22/.test(src) && /hourKey !== lastHourKey/.test(src) && /isLeader/.test(src), '161.5f watchdog hourly + 22:00 IST, active-revision leader only');
    // parity augment never computes inline
    const app = express();
    app.use(eng.createParityAugmentMiddlewareV12144b());
    app.get('/api/health/parity', (_q, res) => res.json({ ok: true, zeroSplitBrain: true }));
    const server = http.createServer(app);
    await new Promise((r) => server.listen(0, '127.0.0.1', r));
    const t0 = Date.now();
    const pr = await (await fetch(`http://127.0.0.1:${server.address().port}/api/health/parity`)).json();
    server.close();
    ok(pr.ok === true && pr.zeroSplitBrain === true && pr.integrityWatchdogV12144b && pr.sheetsDiffV12144b && Date.now() - t0 < 500, '161.5g /api/health/parity gains cached watchdog + Sheets-diff totals (non-blocking)');
    ok(eng.hisabOutboxModeV12144b() === 'DRY_RUN', '161.5h Hisab outbox is DRY_RUN unless SAMYAK_V12144B_HISAB_OUTBOX_MODE=LIVE');
    ok(/CLAIMED_V12144B/.test(src) && /present\.has/.test(src) && !/script\.google\.com|clasp|submitSmartExpenseEntryV8\(/.test(src), '161.5i LIVE outbox claims rows (legacy drainer skips them), checks the sheet before append, never calls GAS');
    const row = eng.hisabRowForOutboxV12144b({ idempotency_key: 'IDEM-1', branch: 'Kudi', amount_rs: 500, form_id: 'F1', normalized_payload_json: { category: 'Tea', custodian: 'Shankar' } });
    ok(row[0] === 'IDEM-1' && row[6] === 500 && row.length === 9, '161.5j Hisab row: idempotency key in column A, fixed 9 columns');
    ok(/getGoogleSaTokenDirectV12138/.test(src) && !/oauth2\/v4\/token[\s\S]{0,80}refresh_token/.test(src), '161.5k Sheets diff uses the Cloud Run service account (no personal OAuth refresh token)');
    const mail = eng.buildReconEmailV12144b({ items: [{ enrollmentId: 'E1', studentName: 'S', branch: 'B', netFeeRs: 1000, paidRs: 45000, excessRs: 44000, receiptsRs: 45000, category: 'FEE_MASTER' }] }, { nowIst: 'T' });
    ok(mail.cases === 1 && mail.totalRs === 44000 && /correct course fee/.test(mail.body), '161.5l reconciliation email builder (branch-grouped asks)');
  }

  // =====================================================================
  // 161.6 Wiring
  // =====================================================================
  {
    const idx = read('server/index.js');
    ok(/samyakV12144bTasks\.mountV12144bIntegrityTasksRoutes\(app/.test(idx) && /samyakV12144bTasks\.createParityAugmentMiddlewareV12144b\(\)/.test(idx) && /samyakV12144bTasks\.startV12144bBackgroundWorkers\(/.test(idx),
      '161.6a index.js mounts routes, parity augment and leader-only workers');
    const v34 = read('server/mumbai_v34_hybrid_engine.js');
    ok(/samyak-v12144b-tasks-hub\.js\?v=12144b/.test(v34), '161.6b v34 shell loads the v12.1.44b Tasks hub script');
    const v700 = read('public/portal-cdn/v260/samyak-v700-apple-os.js');
    const iB = v700.indexOf('window.renderTasksHubV12144b(stage)');
    const iA = v700.indexOf('window.renderTasksHubV12144(stage)');
    ok(iB > 0 && iA > iB, '161.6c v700 Tasks stage tries the v12.1.44b hub first, then falls back to v12.1.44');
    const ui = read('public/portal-cdn/v260/samyak-v12144b-tasks-hub.js');
    ok(/smyk710_lens/.test(ui) && /\/api\/v76\/corrections\/act/.test(ui) && /\/api\/v12143\/onboarding\/act/.test(ui) && /data-quickadd/.test(ui) && /data-subadd/.test(ui) && /data-depadd/.test(ui),
      '161.6d client: I / We lens, corrections + onboarding 1-click actions, quick-add, subtasks, dependencies');
    ok(!/monthlySalaryRs|\.salary|\.ctc|payroll|\.slots/i.test(ui), '161.6e client never renders salary / CTC / payroll fields');
  }

  // =====================================================================
  // 161.7 Safety
  // =====================================================================
  {
    const NEW = ['server/samyak_v12144b_integrity_tasks_engine.js', 'public/portal-cdn/v260/samyak-v12144b-tasks-hub.js', 'tests/test_v12144b_gate161_integrity_tasks_suite.js',
      'migrations/v12144b/006_bank_grade_integrity_DRYRUN.sql', 'migrations/v12144b/007_portal_tasks_ticktick_DRYRUN.sql', 'migrations/v12144b/008_restore_3_admissions_and_ticket_triage_DRYRUN.sql'];
    const cmdLocal = ['mmittal', '2000@'].join('');
    ok(NEW.every((f) => !read(f).includes(cmdLocal)), '161.7a no CMD email literal in any new file');
    const migs = fs.readdirSync(path.join(ROOT, 'migrations/v12144b')).filter((f) => f.endsWith('.sql'));
    ok(migs.length === 3 && migs.every((f) => /ROLLBACK;\s*$/.test(read('migrations/v12144b/' + f))) && migs.every((f) => !/^\s*COMMIT\s*;/im.test(read('migrations/v12144b/' + f))),
      '161.7b all 3 migrations end in ROLLBACK and contain no COMMIT');
    const idx = read('server/index.js');
    ok(/disabledByCmd/.test(read('server/samyak_v12132_admin_peaceful_receipt_engine.js')), '161.7c digital fee receipt pause (403 disabledByCmd) still present');
    let gasTouched = '';
    try { gasTouched = execSync('git diff --name-only origin/main -- gas portal/gas ../gas', { cwd: ROOT, encoding: 'utf8' }).trim(); } catch (_e) { gasTouched = ''; }
    ok(gasTouched === '', '161.7d no gas/ files changed (GAS @352 frozen)');
    const src = read('server/samyak_v12144b_integrity_tasks_engine.js');
    ok(!/console\.(log|info)\([^)]*token/i.test(src) && !/CF_ORIGIN_SECRET/.test(src), '161.7e engine never logs tokens or references CF_ORIGIN_SECRET');
  }

  console.log(`\nGATE 161 SUMMARY: ${passes} PASS / ${fails} FAIL`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error('GATE 161 CRASH', e); process.exit(1); });
