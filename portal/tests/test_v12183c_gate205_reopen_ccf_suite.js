'use strict';
/**
 * Gate 205 — v12.1.83c two production bugs (pure checks, fake pools, no DB).
 *   A  Reopened ticket → its linked task(s) reopen in the same transaction (portal_tasks PT-TKT… + samyak_v1213_tasks),
 *      idempotent, other tasks untouched, rollback on failure.
 *   B  Public Student CCF submit (POST /api/v1048/ccf/student-submit) works without a staff cookie: exact route only,
 *      per-IP rate limit (429 + Retry-After), shape checks, identity stripped, mobile must match, no cookie set;
 *      every other mutation route still answers 401.
 *   C  Safety  no gas/, receipt pause untouched, gate module pure.
 * Run: node portal/tests/test_v12183c_gate205_reopen_ccf_suite.js
 */
process.env.NODE_ENV = 'test';
process.env.SAMYAK_V12148_WORKER = '0';
const fs = require('fs');
const path = require('path');
const http = require('http');
const { execFileSync } = require('child_process');
const express = require('../node_modules/express');

const ROOT = path.join(__dirname, '..');
const REPO = path.join(ROOT, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

let pass = 0; let fail = 0; const failed = [];
function check(name, ok, info) { if (ok) { pass++; console.log('  ✅', name); } else { fail++; failed.push(name); console.log('  ❌', name, info ? '— ' + info : ''); } }

// ---------------------------------------------------------------------------- A. fake pg (pool + client)
function makeDb(state, opts = {}) {
  const log = []; // { conn, sql, params }
  const DONE = (s) => ['DONE', 'COMPLETED'].includes(String(s || '').toUpperCase());
  function exec(conn, sql, params = []) {
    const s = String(sql); log.push({ conn, sql: s, params });
    if (/^\s*(BEGIN|COMMIT|ROLLBACK)\s*$/i.test(s)) return { rows: [], rowCount: 0 };
    if (/SELECT \* FROM samyak_v1219_tickets WHERE ticket_id = \$1/.test(s)) { const t = state.tickets[params[0]]; return { rows: t ? [Object.assign({}, t)] : [] }; }
    if (/UPDATE samyak_v1219_tickets\s+SET status = \$2,\s+urgency = \$3/.test(s)) {
      const t = state.tickets[params[0]];
      Object.assign(t, { status: params[1], urgency: params[2], sla_due_at: params[3], resolution_note: params[4], resolution_photo_url: params[5], resolved_at: params[6], closed_at: params[7] });
      return { rows: [Object.assign({}, t)] };
    }
    if (/to_regclass\('public\.portal_tasks'\)/.test(s)) return { rows: [{ has_portal: true, has_v1213: true }] };
    if (/UPDATE portal_tasks\s+SET status = 'OPEN'/.test(s)) {
      if (opts.failPortalReopen) throw new Error('simulated portal_tasks failure');
      const [tid, lid, note] = params; const rows = [];
      for (const p of state.portal) {
        if (DONE(p.status) && ((p.source_type === 'TICKET' && p.source_ref === tid) || (lid !== '' && p.task_id === lid))) {
          p.status = 'OPEN'; p.completed_at = null; p.completed_by = null; p.audit_log = (p.audit_log || []).concat(JSON.parse(note)); rows.push({ task_id: p.task_id });
        }
      }
      return { rows, rowCount: rows.length };
    }
    if (/UPDATE samyak_v1213_tasks\s+SET status = 'OPEN', completed_at = NULL/.test(s)) {
      const [tid, lid] = params; const rows = [];
      for (const k of state.v1213) {
        if (DONE(k.status) && (k.linked_ticket_id === tid || (lid !== '' && k.task_id === lid))) { k.status = 'OPEN'; k.completed_at = null; rows.push({ task_id: k.task_id }); }
      }
      return { rows, rowCount: rows.length };
    }
    if (/UPDATE samyak_v1213_tasks\s+SET status = \$2,\s+priority = \$3/.test(s)) { // syncTicketUpdateToTaskV1219
      for (const k of state.v1213) if (k.task_id === params[0]) { k.status = params[1]; k.priority = params[2]; k.completed_at = params[6]; }
      return { rows: [], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }
  const released = { n: 0 };
  const pool = { log, released, query: async (sql, params) => exec('pool', sql, params) };
  if (!opts.noConnect) pool.connect = async () => ({ query: async (sql, params) => exec('client', sql, params), release: () => { released.n++; } });
  return pool;
}
function routeApp() {
  const routes = {}; const app = {};
  ['get', 'post', 'patch', 'put', 'delete'].forEach((m) => { app[m] = (p, ...h) => { routes[m.toUpperCase() + ' ' + p] = h[h.length - 1]; }; });
  return { app, routes };
}
function mockRes() {
  const r = { code: 200, body: null, headers: {} };
  r.status = (c) => { r.code = c; return r; };
  r.json = (b) => { r.body = b; return r; };
  r.setHeader = (k, v) => { r.headers[k] = v; };
  return r;
}
const REPORTER = 'gate205-reporter@test.local';
const ASSIGNEE = 'gate205-owner@test.local';
function seed() {
  const iso = new Date(Date.now() - 3600e3).toISOString();
  return {
    tickets: {
      'TKT-2026-1048': { ticket_id: 'TKT-2026-1048', status: 'RESOLVED', urgency: 'normal_48h', title: 'Fan broken', reporter_email: REPORTER, assigned_to_emails: [ASSIGNEE], assigned_to_roles: [], linked_task_id: 'PT-TKT1048', sla_due_at: new Date(Date.now() + 86400e3).toISOString(), resolved_at: iso, closed_at: null, resolution_note: 'fixed' },
      'TKT-2026-1241': { ticket_id: 'TKT-2026-1241', status: 'CLOSED', urgency: 'normal_48h', title: 'Printer', reporter_email: REPORTER, assigned_to_emails: [ASSIGNEE], assigned_to_roles: [], linked_task_id: 'TSK-TKT-2026-1241', sla_due_at: new Date(Date.now() + 86400e3).toISOString(), resolved_at: iso, closed_at: iso, resolution_note: 'fixed' }
    },
    portal: [
      { task_id: 'PT-TKT1048', status: 'DONE', source_type: 'TICKET', source_ref: 'TKT-2026-1048', completed_at: iso, completed_by: ASSIGNEE },
      { task_id: 'PT-TKT1241', status: 'DONE', source_type: 'TICKET', source_ref: 'TKT-2026-1241', completed_at: iso, completed_by: ASSIGNEE },
      { task_id: 'PT-OTHER-1', status: 'DONE', source_type: 'MANUAL', source_ref: 'TKT-2026-1048', completed_at: iso, completed_by: ASSIGNEE }, // not a ticket mirror
      { task_id: 'PT-TKT1050', status: 'DONE', source_type: 'TICKET', source_ref: 'TKT-2026-1050', completed_at: iso, completed_by: ASSIGNEE }, // other ticket
      { task_id: 'PT-TKT1048-X', status: 'CANCELLED', source_type: 'TICKET', source_ref: 'TKT-2026-1048', completed_at: null, completed_by: null } // cancelled stays cancelled
    ],
    v1213: [
      { task_id: 'TSK-TKT-2026-1048', status: 'DONE', linked_ticket_id: 'TKT-2026-1048', completed_at: iso },
      { task_id: 'TSK-TKT-2026-1241', status: 'DONE', linked_ticket_id: 'TKT-2026-1241', completed_at: iso },
      { task_id: 'TSK-TKT-2026-1050', status: 'DONE', linked_ticket_id: 'TKT-2026-1050', completed_at: iso },
      { task_id: 'TSK-MANUAL-9', status: 'DONE', linked_ticket_id: '', completed_at: iso }
    ]
  };
}
async function patchTicket(pool, ticketId, body, who) {
  const hd = require('../server/samyak_v1219_helpdesk_ticketing_engine');
  const { app, routes } = routeApp();
  hd.mountV1219HelpdeskTicketingRoutes(app, { getPool: () => pool });
  const res = mockRes();
  await routes['PATCH /api/v1219/tickets/:ticketId']({ params: { ticketId }, body, query: {}, headers: {}, samyakVerifiedEmail: who || REPORTER }, res);
  return res;
}

// ---------------------------------------------------------------------------- B. CCF app
const STUDENTS = new Map([['2612-90001', { enrolmentId: '2612-90001', studentName: 'Test Student', branch: 'RJ - Jaipur - Gopalpura', course: 'Tally Prime', mobile: '9876501234', totalFeeRs: 10000, paidFeeRs: 10000 }]]);
function ccfApp(spy) {
  const inserts = [];
  const pool = { query: async (sql, params) => { if (/INSERT INTO samyak_v1048_ccf_applications/.test(String(sql))) inserts.push(params); return { rows: [], rowCount: 0 }; } };
  const app = express();
  app.use(express.json({ limit: '45mb' }));
  // Test stand-in for the cookie verifier: a header names the verified staff email (never sent by the student page).
  app.use((req, _res, next) => { if (req.headers['x-gate205-verified']) req.samyakVerifiedEmail = String(req.headers['x-gate205-verified']); next(); });
  app.use(require('../server/samyak_v12138_post_auth_lock_middleware').createPostAuthIdentityLockMiddlewareV12138());
  app.use((req, _res, next) => { if (req.path === '/api/v1048/ccf/student-submit') spy.push({ email: req.body && req.body.email, role: req.body && req.body.role, hdrUser: req.headers['x-samyak-user'], goog: req.headers['x-goog-authenticated-user-email'], verified: req.samyakVerifiedEmail, publicFlag: Boolean(req.samyakPublicCcfStudentV12183C), dry: req.body && req.body.sanityDryRun }); next(); });
  require('../server/samyak_v1048_all_in_one_ccf_pulse_audit_partner_rbac_engine').mountSamyakV1048Routes(app, { samyakV760: { ALL_46K_BY_ID_V760: STUDENTS }, getPool: () => pool });
  // Representative guarded mutations (handlers never reached when the guard works).
  const reached = [];
  ['/api/v1219/tickets', '/api/v12144b/tasks', '/api/v1048/certificates/stage', '/api/v1048/ccf/student-submit-bulk', '/api/v1048/ccf/student-submit/extra', '/api/v1048/ccf'].forEach((p) => app.post(p, (_q, r) => { reached.push(p); r.json({ ok: true }); }));
  app.patch('/api/v1219/tickets/:id', (_q, r) => { reached.push('patch'); r.json({ ok: true }); });
  return { app, inserts, reached };
}
function call(port, method, p, body, headers) {
  return new Promise((resolve) => {
    const data = body == null ? '' : JSON.stringify(body);
    const req = http.request({ host: '127.0.0.1', port, method, path: p, headers: Object.assign({ 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) }, headers || {}) }, (res) => {
      let buf = ''; res.on('data', (c) => { buf += c; });
      res.on('end', () => { let j = null; try { j = JSON.parse(buf); } catch (_e) { j = null; } resolve({ status: res.statusCode, headers: res.headers, body: j }); });
    });
    req.on('error', (e) => resolve({ status: 0, error: e.message }));
    req.end(data);
  });
}
const SIGNED = 'data:image/jpeg;base64,' + 'A'.repeat(64);
const goodBody = (o) => Object.assign({ submittedViaPublicStudentGateway: true, enrolmentId: '2612-90001', mobileDigits: '1234', stage: '100%_COMPLETION_CCF', startDate: '2026-10-01', finishDate: '2026-12-15', ccfSignedAttachment: SIGNED, ccfSignedFileName: 'ccf.jpg', comment: 'Great course' }, o || {});

(async () => {
  console.log('\n=== GATE 205 (v12.1.83c REOPEN → TASK + PUBLIC CCF SUBMIT) ===');

  // ---------------------------------------------------------------- A
  console.log('A. Reopened ticket reopens its linked task(s)');
  {
    const hd = require('../server/samyak_v1219_helpdesk_ticketing_engine');
    check('A0 reopen helper exported', typeof hd.reopenLinkedTasksForTicketV12183c === 'function');

    const st = seed(); const pool = makeDb(st);
    const res = await patchTicket(pool, 'TKT-2026-1048', { action: 'reopen', reopenReason: 'fan still broken' });
    const pt = (id) => st.portal.find((x) => x.task_id === id);
    const kt = (id) => st.v1213.find((x) => x.task_id === id);
    check('A1 reporter reopen → 200, ticket REOPENED', res.code === 200 && res.body && res.body.ticket && res.body.ticket.status === 'REOPENED', JSON.stringify(res.body).slice(0, 200));
    check('A2 Tasks-hub task PT-TKT1048 (the ticket\'s linked_task_id) back to OPEN, completed time / by cleared, audit entry added',
      pt('PT-TKT1048').status === 'OPEN' && pt('PT-TKT1048').completed_at === null && pt('PT-TKT1048').completed_by === null && (pt('PT-TKT1048').audit_log || []).some((a) => a.action === 'REOPENED' && a.by === 'system:v12183c-ticket-reopen'));
    check('A3 v1213 mirror TSK-TKT-2026-1048 (linked_ticket_id) back to OPEN', kt('TSK-TKT-2026-1048').status === 'OPEN' && kt('TSK-TKT-2026-1048').completed_at === null);
    check('A4 other tasks untouched: other ticket\'s mirrors, a MANUAL task sharing the ref, a CANCELLED mirror, an unlinked task',
      pt('PT-TKT1050').status === 'DONE' && pt('PT-OTHER-1').status === 'DONE' && pt('PT-TKT1048-X').status === 'CANCELLED' && pt('PT-TKT1241').status === 'DONE'
      && kt('TSK-TKT-2026-1050').status === 'DONE' && kt('TSK-MANUAL-9').status === 'DONE' && kt('TSK-TKT-2026-1241').status === 'DONE');
    check('A5 response lists the reopened tasks', res.body.reopenedTasks && res.body.reopenedTasks.portalTasks.join() === 'PT-TKT1048' && res.body.reopenedTasks.v1213Tasks.join() === 'TSK-TKT-2026-1048', JSON.stringify(res.body.reopenedTasks));
    const L = pool.log.map((x) => x.conn + ':' + (/^\s*(BEGIN|COMMIT|ROLLBACK)/.test(x.sql) ? x.sql.trim() : /UPDATE samyak_v1219_tickets\s+SET status = \$2,\s+urgency = \$3/.test(x.sql) ? 'TICKET' : /UPDATE portal_tasks\s+SET status = 'OPEN'/.test(x.sql) ? 'PT' : /UPDATE samyak_v1213_tasks\s+SET status = 'OPEN', completed_at = NULL/.test(x.sql) ? 'K' : '-')).filter((x) => !/:-$/.test(x));
    check('A6 one transaction on one client: BEGIN → ticket → portal_tasks → v1213 → COMMIT; client released', L.join(' ') === 'client:BEGIN client:TICKET client:PT client:K client:COMMIT' && pool.released.n === 1, L.join(' '));

    // Idempotent: reopen again
    const before = JSON.stringify(st.portal) + JSON.stringify(st.v1213.filter((k) => k.task_id !== 'TSK-TKT-2026-1048'));
    const res2 = await patchTicket(pool, 'TKT-2026-1048', { action: 'reopen' });
    check('A7 second reopen is a no-op for tasks (nothing listed, rows unchanged)', res2.code === 200 && res2.body.reopenedTasks.portalTasks.length === 0 && res2.body.reopenedTasks.v1213Tasks.length === 0
      && before === JSON.stringify(st.portal) + JSON.stringify(st.v1213.filter((k) => k.task_id !== 'TSK-TKT-2026-1048')));

    // CLOSED ticket with v1213 linked_task_id: reopen via status REOPENED
    const res3 = await patchTicket(pool, 'TKT-2026-1241', { status: 'REOPENED' });
    check('A8 CLOSED ticket reopened via status REOPENED → both its mirrors OPEN', res3.code === 200 && pt('PT-TKT1241').status === 'OPEN' && kt('TSK-TKT-2026-1241').status === 'OPEN');

    // Generic status back to OPEN on a RESOLVED ticket also counts as reopen
    const stG = seed(); const poolG = makeDb(stG);
    const resG = await patchTicket(poolG, 'TKT-2026-1048', { status: 'IN_PROGRESS' }, ASSIGNEE);
    check('A9 RESOLVED → IN_PROGRESS by the assignee also reopens the Tasks-hub task', resG.code === 200 && stG.portal.find((x) => x.task_id === 'PT-TKT1048').status === 'OPEN');

    // Non-reopen actions never call the helper
    const stN = seed(); stN.tickets['TKT-2026-1048'].status = 'OPEN'; const poolN = makeDb(stN);
    await patchTicket(poolN, 'TKT-2026-1048', { status: 'IN_PROGRESS' }, ASSIGNEE);
    await patchTicket(poolN, 'TKT-2026-1048', { status: 'RESOLVED' }, ASSIGNEE);
    check('A10 start / resolve on an open ticket: no transaction, no reopen UPDATE', !poolN.log.some((x) => /BEGIN|to_regclass|SET status = 'OPEN', completed_at = NULL/.test(x.sql)));

    // Rollback when a task update fails
    const stR = seed(); const poolR = makeDb(stR, { failPortalReopen: true });
    const resR = await patchTicket(poolR, 'TKT-2026-1048', { action: 'reopen' });
    check('A11 task reopen fails → ROLLBACK, 500, client released (ticket and tasks stay together)', resR.code === 500 && poolR.log.some((x) => x.conn === 'client' && /^\s*ROLLBACK/.test(x.sql)) && !poolR.log.some((x) => /^\s*COMMIT/.test(x.sql)) && poolR.released.n === 1);

    // Pool without connect() (fake pools / memory) still reopens
    const stP = seed(); const poolP = makeDb(stP, { noConnect: true });
    const resP = await patchTicket(poolP, 'TKT-2026-1048', { action: 'reopen' });
    check('A12 pool without connect(): reopen still restores the task, no stray BEGIN on the shared pool', resP.code === 200 && stP.portal.find((x) => x.task_id === 'PT-TKT1048').status === 'OPEN' && !poolP.log.some((x) => /^\s*BEGIN/.test(x.sql)));

    const src = read('server/samyak_v1219_helpdesk_ticketing_engine.js');
    const helper = (src.match(/async function reopenLinkedTasksForTicketV12183c[\s\S]*?\n\}\n/) || [''])[0];
    check('A13 helper SQL: only DONE / COMPLETED rows, ticket mirrors by source_type TICKET + source_ref or the exact linked_task_id', /UPPER\(COALESCE\(status, ''\)\) IN \('DONE', 'COMPLETED'\)[\s\S]*source_type = 'TICKET' AND source_ref = \$1\) OR \(\$2::text <> '' AND task_id = \$2\)/.test(helper)
      && /linked_ticket_id = \$1 OR \(\$2::text <> '' AND task_id = \$2\)/.test(helper) && !/DELETE|INSERT/.test(helper));
  }

  // ---------------------------------------------------------------- B
  console.log('B. Public Student CCF submit without a staff cookie');
  {
    const G = require('../server/samyak_v12183c_public_ccf_gate');
    check('B0 path matcher: exact route only (trailing slash / case like Express), never a prefix or neighbour',
      G.isPublicCcfSubmitPathV12183C('/api/v1048/ccf/student-submit') && G.isPublicCcfSubmitPathV12183C('/api/v1048/ccf/student-submit/') && G.isPublicCcfSubmitPathV12183C('/API/V1048/CCF/Student-Submit')
      && !['/api/v1048/ccf/student-submit-bulk', '/api/v1048/ccf/student-submit/extra', '/api/v1048/ccf', '/api/v1048/ccf/student-lookup', '/api/v1048/certificates/stage', '/x/api/v1048/ccf/student-submit', ''].some(G.isPublicCcfSubmitPathV12183C));
    G.resetPublicCcfRateV12183C();
    const t0 = 1e12; let ok = 0; for (let i = 0; i < 9; i++) if (G.publicCcfRateCheckV12183C('9.9.9.9', t0 + i).ok) ok++;
    const blk = G.publicCcfRateCheckV12183C('9.9.9.9', t0 + 50);
    check('B1 rate limit: 6 submits per IP per 10 min, then blocked with a retry time ≤ 600 s', ok === 6 && !blk.ok && blk.retryAfterSec > 0 && blk.retryAfterSec <= 600, ok + ' ' + JSON.stringify(blk));
    check('B2 rate limit: other IPs unaffected; window resets after 10 min', G.publicCcfRateCheckV12183C('8.8.8.8', t0).ok && G.publicCcfRateCheckV12183C('9.9.9.9', t0 + 10 * 60 * 1000 + 1).ok);
    G.resetPublicCcfRateV12183C();
    const S = G.publicCcfShapeCheckV12183C;
    check('B3 shape: page body accepted (CCF + mid pulse); missing gateway flag / Student ID / mobile, bad stage, non-object, huge attachment refused',
      S(goodBody()).ok && S(goodBody({ stage: 'MID_50_PULSE', ccfSignedAttachment: '' })).ok
      && !S(goodBody({ submittedViaPublicStudentGateway: 'true' })).ok && !S(goodBody({ enrolmentId: '' })).ok && !S(goodBody({ enrolmentId: '<script>' })).ok
      && !S(goodBody({ mobileDigits: '12' })).ok && !S(goodBody({ stage: 'ADMIN_OVERRIDE' })).ok && !S(null).ok && !S([]).ok && !S(goodBody({ ccfSignedAttachment: { a: 1 } })).ok);

    const spy = []; const { app, inserts, reached } = ccfApp(spy);
    const server = http.createServer(app); await new Promise((r) => server.listen(0, '127.0.0.1', r)); const port = server.address().port;
    try {
      const r1 = await call(port, 'POST', '/api/v1048/ccf/student-submit', goodBody(), { 'X-Forwarded-For': '10.0.0.1' });
      check('B4 no cookie → 200, CCF routed to Branch Verification, application row written as the student', r1.status === 200 && r1.body && r1.body.ok === true && r1.body.pipelineStage === 'BRANCH_VERIFICATION' && inserts.length === 1 && /STUDENT_EXTERNAL_DIRECT/.test(inserts[0][6]), JSON.stringify(r1.body).slice(0, 200));
      check('B5 no cookie is set on the public answer', !r1.headers['set-cookie']);

      const r2 = await call(port, 'POST', '/api/v1048/ccf/student-submit', goodBody({ email: 'gate205-bm@test.local', role: 'Branch Manager', realEmail: 'gate205-bm@test.local', sanityDryRun: true }), { 'X-Forwarded-For': '10.0.0.2', 'X-Samyak-User': 'gate205-bm@test.local', 'X-Goog-Authenticated-User-Email': 'accounts.google.com:gate205-bm@test.local' });
      const sp = spy[spy.length - 1] || {};
      check('B6 identity fields in body / headers are stripped: the public call is always an anonymous student (never staff, no dry-run skip)',
        r2.status === 200 && sp.publicFlag === true && !sp.email && !sp.role && !sp.hdrUser && !sp.goog && sp.verified === '' && sp.dry === undefined && inserts.length === 2, JSON.stringify(sp));

      const r3 = await call(port, 'POST', '/api/v1048/ccf/student-submit', goodBody({ mobileDigits: '9999' }), { 'X-Forwarded-For': '10.0.0.3' });
      check('B7 wrong mobile for the Student ID → 403 STUDENT_MOBILE_MISMATCH, nothing written', r3.status === 403 && r3.body && r3.body.code === 'STUDENT_MOBILE_MISMATCH' && inserts.length === 2);
      const r4 = await call(port, 'POST', '/api/v1048/ccf/student-submit', goodBody({ submittedViaPublicStudentGateway: undefined }), { 'X-Forwarded-For': '10.0.0.4' });
      const r4b = await call(port, 'POST', '/api/v1048/ccf/student-submit', goodBody({ mobileDigits: '' }), { 'X-Forwarded-For': '10.0.0.4' });
      check('B8 bad shape (no gateway flag / no mobile) → 400 CCF_PUBLIC_BAD_REQUEST_V12183C, nothing written', r4.status === 400 && r4b.status === 400 && r4.body.code === 'CCF_PUBLIC_BAD_REQUEST_V12183C' && inserts.length === 2);
      const r5 = await call(port, 'POST', '/api/v1048/ccf/student-submit', goodBody({ ccfSignedAttachment: '' }), { 'X-Forwarded-For': '10.0.0.5' });
      check('B9 the handler\'s own rules still apply (R100 signed CCF attachment)', r5.status === 400 && r5.body && r5.body.code === 'SIGNED_CCF_ATTACHMENT_MANDATORY_R100');

      let last = null; const codes = [];
      for (let i = 0; i < 7; i++) { last = await call(port, 'POST', '/api/v1048/ccf/student-submit', goodBody({ mobileDigits: '0000' }), { 'X-Forwarded-For': '10.0.0.6' }); codes.push(last.status); }
      const ra = Number(last.headers['retry-after']);
      check('B10 7th submit from one IP in 10 min → 429 CCF_PUBLIC_RATE_LIMIT_V12183C with Retry-After (1–600 s)', codes.slice(0, 6).every((c) => c === 403) && last.status === 429 && last.body.code === 'CCF_PUBLIC_RATE_LIMIT_V12183C' && ra >= 1 && ra <= 600, codes.join(',') + ' ra=' + ra);

      const anon = [];
      for (const [m, p] of [['POST', '/api/v1219/tickets'], ['PATCH', '/api/v1219/tickets/TKT-2026-1048'], ['POST', '/api/v12144b/tasks'], ['POST', '/api/v1048/certificates/stage'], ['POST', '/api/v1048/ccf/student-submit-bulk'], ['POST', '/api/v1048/ccf/student-submit/extra'], ['POST', '/api/v1048/ccf']]) {
        const r = await call(port, m, p, goodBody(), { 'X-Forwarded-For': '10.0.0.7' }); anon.push(m + ' ' + p + '=' + r.status);
      }
      check('B11 every other mutation route still answers 401 without a staff cookie (incl. near-miss CCF paths)', anon.every((x) => /=401$/.test(x)) && reached.length === 0, anon.join(' | '));

      const r6 = await call(port, 'POST', '/api/v1048/ccf/student-submit', goodBody({ email: 'gate205-counselor@test.local', role: 'Counselor' }), { 'X-Forwarded-For': '10.0.0.8', 'x-gate205-verified': 'gate205-counselor@test.local' });
      check('B12 signed-in staff keep the normal path: a counselor submitting for a student is still blocked (R103 403)', r6.status === 403 && r6.body && r6.body.code === 'COUNSELOR_BM_CCF_FILL_FORBIDDEN_R103', JSON.stringify(r6.body).slice(0, 160));
    } finally { server.close(); G.resetPublicCcfRateV12183C(); }

    const page = read('server/ccf_v345.html');
    check('B13 the student page posts to this exact route with the gateway flag, Student ID and mobile digits', /fetch\('\/api\/v1048\/ccf\/student-submit', \{/.test(page) && /submittedViaPublicStudentGateway: true,/.test(page) && /mobileDigits: String\(document\.getElementById\('inMobVerify'\)/.test(page));
    const mw = read('server/samyak_v12138_post_auth_lock_middleware.js');
    check('B14 guard: public CCF step only when there is no verified identity, placed right before the 401', /if \(\(!verifiedReal \|\| !\/@\/\.test\(verifiedReal\)\) && publicCcfV12183C\.isPublicCcfSubmitPathV12183C\(p\)\) \{\s*return publicCcfV12183C\.handlePublicCcfSubmitV12183C\(req, res, next\);\s*\}\s*if \(!verifiedReal \|\| !\/@\/\.test\(verifiedReal\)\) \{\s*return res\.status\(401\)/.test(mw));
    check('B15 the global exempt list is unchanged (no /api/v1048 added)', !/v1048/.test((mw.match(/const EXEMPT_MUTATION_PATH_RE_V12138 = (\/.*\/i);/) || [''])[0]));
  }

  // ---------------------------------------------------------------- C
  console.log('C. Safety');
  {
    const gate = read('server/samyak_v12183c_public_ccf_gate.js');
    check('C1 gate module is pure: no DB, no cookie, no require', !/\.query\(/.test(gate) && !/cookie\(|Set-Cookie|setAuthSessionCookie/i.test(gate) && !/require\(/.test(gate));
    const BASE = (() => { for (const ref of ['origin/main', 'main']) { try { return execFileSync('git', ['merge-base', 'HEAD', ref], { cwd: REPO, encoding: 'utf8' }).trim(); } catch (_e) { /* next */ } } return ''; })();
    const FILES = ['portal/server/samyak_v12183c_public_ccf_gate.js', 'portal/server/samyak_v12138_post_auth_lock_middleware.js', 'portal/server/samyak_v1048_all_in_one_ccf_pulse_audit_partner_rbac_engine.js', 'portal/server/samyak_v1219_helpdesk_ticketing_engine.js'];
    const added = (() => { try { return execFileSync('git', ['diff', 'HEAD', '--', ...FILES], { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 26 }) + execFileSync('git', ['diff', BASE || 'HEAD', '--', ...FILES], { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 26 }); } catch (_e) { return ''; } })().split('\n').filter((l) => l.startsWith('+') && !l.startsWith('+++')).join('\n') + '\n' + gate;
    check('C2 digital fee receipt pause untouched; no hard delete added', !/SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED|receipts\/generate|verify-receipt/.test(added) && !/\bDELETE\s+FROM\b|\bTRUNCATE\b|\bDROP\s+TABLE\b/i.test(added));
    const names = (() => { try { return execFileSync('git', ['diff', '--name-only', BASE || 'HEAD', '--'], { cwd: REPO, encoding: 'utf8' }); } catch (_e) { return ''; } })();
    check('C3 no gas/ file changed', !/^(portal\/)?gas\//m.test(names));
  }

  // ---------------------------------------------------------------- D
  console.log('D. CMD-only v12.1.77 / v12.1.79 routes recognise CMD without CMD_EMAIL (v12.1.83)');
  {
    const saved = process.env.CMD_EMAIL;
    delete process.env.CMD_EMAIL;
    try {
      const imp = require('../server/samyak_v12177_cert_sheet_import.js');
      const cmd = require('../server/samyak_v12163_branch_master.js').cmdEmailV12163();
      check('D1 verified CMD cookie is CMD with no CMD_EMAIL env', imp.isCmdRequestV12177({ samyakVerifiedEmail: cmd }) === true);
      check('D2 any other verified email is not CMD', imp.isCmdRequestV12177({ samyakVerifiedEmail: 'someone.else@samyakinfotech.com' }) === false);
      check('D3 no verified email is not CMD (zero fallback)', imp.isCmdRequestV12177({}) === false && imp.isCmdRequestV12177(null) === false);
      check('D4 the fallback uses the exported v12163 helper (v12162 does not export cmdEmailV12162)', /require\('\.\/samyak_v12163_branch_master'\)\.cmdEmailV12163\(\)/.test(read('server/samyak_v12177_cert_sheet_import.js')));
    } finally { if (saved !== undefined) process.env.CMD_EMAIL = saved; }
  }

  console.log(`\nGate 205: ${pass} passed, ${fail} failed${fail ? ' — ' + failed.join(' | ') : ''}`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('Gate 205 crashed:', e && e.stack); process.exit(1); });
