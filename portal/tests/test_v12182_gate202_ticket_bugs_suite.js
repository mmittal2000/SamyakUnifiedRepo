'use strict';
/**
 * Gate 202 — v12.1.82 staff ticket bug batch (pure checks, fake pools, no DB).
 *   A  TKT-2026-1105  ticket closed → linked task closed in the same PATCH (already true; locked here, no code change)
 *   B  TKT-2026-1114  certificate issued in the queue → its application no longer reads "Branch Verification"
 *   C  TKT-2026-1121  MS Office 365 / Basic Computer have their own Courses & Fees field group
 *   D  Safety         no new DB writes, no money files, no gas/, receipt pause untouched
 * Run: node portal/tests/test_v12182_gate202_ticket_bugs_suite.js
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
const H = require('../server/samyak_v12182_ticket_bug_helpers');

let pass = 0; let fail = 0; const failed = [];
function check(name, ok, info) { if (ok) { pass++; console.log('  ✅', name); } else { fail++; failed.push(name); console.log('  ❌', name, info ? '— ' + info : ''); } }

// ---------------------------------------------------------------------------- A. helpdesk fake
function helpdeskPool(ticket) {
  const log = []; const taskUpdates = [];
  const pool = {
    log, taskUpdates, ticket,
    async query(sql, params = []) {
      const s = String(sql); log.push(s);
      if (/SELECT \* FROM samyak_v1219_tickets WHERE ticket_id = \$1/.test(s)) return { rows: pool.ticket ? [Object.assign({}, pool.ticket)] : [] };
      if (/UPDATE samyak_v1219_tickets\s+SET status = \$2,\s+urgency = \$3/.test(s)) {
        Object.assign(pool.ticket, { status: params[1], urgency: params[2], sla_due_at: params[3], resolution_note: params[4], resolution_photo_url: params[5], resolved_at: params[6], closed_at: params[7] });
        return { rows: [Object.assign({}, pool.ticket)] };
      }
      if (/UPDATE samyak_v1213_tasks\s+SET status = \$2/.test(s)) { taskUpdates.push({ taskId: params[0], status: params[1], completedAt: params[6] }); return { rows: [], rowCount: 1 }; }
      if (/UPDATE portal_tasks t/.test(s)) return { rows: [{ task_id: 'PT-TKT1105' }] };
      return { rows: [] };
    }
  };
  return pool;
}
function routeApp() {
  const routes = {};
  const app = {};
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

// ---------------------------------------------------------------------------- B. v12148 fake (gate166 style)
const CMD = 'gate202-cmd@test.local';
const VIEWERS = { [CMD]: { email: CMD, isEffectiveCmd: true, canViewAllBranches: true, allowedBranches: ['ALL'] } };
const samyakV700 = { classifyViewerAccessV700: (email) => VIEWERS[String(email).toLowerCase()] || null };
function certPool(state) {
  const log = [];
  const tag = (sql) => (String(sql).match(/\/\*q:([a-z0-9_-]+)\*\//) || [])[1] || 'untagged';
  const Hh = {
    'v12148-cert-lock': (p) => (state.intake[p[0]] ? [state.intake[p[0]]] : []),
    'v12148-cert-v34-stage': (p) => (state.v34[p[0]] ? [{ queue_stage: state.v34[p[0]] }] : []),
    'v12148-cert-update': (p) => { const r = state.intake[p[0]]; r.status = p[1]; return [r]; },
    'v12148-cert-mirror': (p) => { state.mirrors.push(p); return []; },
    'v12148-cert-list': () => Object.values(state.intake),
    'v12148-cert-counts': () => [{ status: 'ISSUED', n: 1 }]
  };
  const query = async (sql, params) => {
    const t = tag(sql);
    log.push({ t, sql: String(sql), params: params || [] });
    if (/^\s*(BEGIN|COMMIT|ROLLBACK)/i.test(String(sql))) return { rows: [], rowCount: 0 };
    const h = Hh[t];
    const rows = h ? h(params || []) : [];
    return { rows, rowCount: rows.length };
  };
  return { log, query, connect: async () => ({ query, release() {} }) };
}
async function withCertApp(state, fn) {
  const eng = require('../server/samyak_v12148_desk_intel_engine');
  const pool = certPool(state);
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => { req.samyakVerifiedEmail = String(req.headers['x-test-email'] || ''); next(); });
  eng.mountV12148DeskIntelRoutes(app, { getPool: () => pool, samyakV700, namedEmails: { MONIKA: [], PRIYANKA: [], SHANKAR: [], RAKESH: [], ZAHID: [], MEGHNA: [] } });
  const srv = http.createServer(app).listen(0);
  const port = srv.address().port;
  const call = async (method, url, body) => {
    const r = await fetch(`http://127.0.0.1:${port}${url}`, { method, headers: { 'content-type': 'application/json', 'x-test-email': CMD }, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({}));
    return Object.assign(j, { status: r.status });
  };
  try { return await fn(call, pool); } finally { srv.close(); }
}
const intakeRow = (o) => Object.assign({ intake_id: 'CIN-1', enrollment_id: '2612-10001', student_name: 'Riya Meena', course: 'Tally Prime', branch: 'RJ - Jaipur - Gopalpura', is_brand_owned: true, status: 'BRANCH_VERIFICATION', hold_reason: '', cert_uid: 'PCI-CIN-1', created_at: new Date(), history: [] }, o || {});

(async () => {
  console.log('\n=== GATE 202 (v12.1.82 STAFF TICKET BUG BATCH) ===');

  // ---------------------------------------------------------------- A
  console.log('A. TKT-2026-1105 — closing a ticket closes its linked task in the same request');
  {
    const hd = require('../server/samyak_v1219_helpdesk_ticketing_engine');
    const REPORTER = 'gate202-staff@test.local';
    const pool = helpdeskPool({ ticket_id: 'TKT-2026-1105', status: 'RESOLVED', urgency: 'normal_48h', title: 'Printer', reporter_email: REPORTER, assigned_to_emails: ['owner@test.local'], assigned_to_roles: [], linked_task_id: 'TSK-TKT-2026-1105', sla_due_at: new Date(Date.now() + 86400000).toISOString(), resolved_at: new Date().toISOString(), closed_at: null, resolution_note: 'fixed' });
    const { app, routes } = routeApp();
    hd.mountV1219HelpdeskTicketingRoutes(app, { getPool: () => pool });
    const patch = routes['PATCH /api/v1219/tickets/:ticketId'];
    check('A0 PATCH /api/v1219/tickets/:ticketId is mounted', typeof patch === 'function');
    const res = mockRes();
    await patch({ params: { ticketId: 'TKT-2026-1105' }, body: { action: 'confirm_close' }, query: {}, headers: {}, samyakVerifiedEmail: REPORTER }, res);
    const closeUpd = pool.taskUpdates[0] || {};
    check('A1 reporter Confirm Closed → ticket CLOSED (200)', res.code === 200 && res.body && res.body.ticket && res.body.ticket.status === 'CLOSED', JSON.stringify(res.body).slice(0, 200));
    check('A2 same request marks the linked task TSK-TKT-2026-1105 DONE with a completed time', closeUpd.taskId === 'TSK-TKT-2026-1105' && closeUpd.status === 'DONE' && Boolean(closeUpd.completedAt) && res.body.syncedTask && res.body.syncedTask.status === 'DONE');
    check('A3 the Tasks-hub mirror sweep runs for this ticket (portal_tasks + samyak_v1213_tasks)', pool.log.some((s) => /UPDATE portal_tasks t/.test(s)) && pool.log.some((s) => /UPDATE samyak_v1213_tasks t/.test(s)));
    const res2 = mockRes();
    await patch({ params: { ticketId: 'TKT-2026-1105' }, body: { action: 'reopen', reopenReason: 'still broken' }, query: {}, headers: {}, samyakVerifiedEmail: REPORTER }, res2);
    const reopenUpd = pool.taskUpdates[1] || {};
    check('A4 reopen → linked task back to OPEN, completed time cleared', res2.code === 200 && reopenUpd.status === 'OPEN' && reopenUpd.completedAt === null);
    const src = read('server/samyak_v1219_helpdesk_ticketing_engine.js');
    check('A5 the task sync can never fail the ticket update (task UPDATE .catch, sweep try/catch)', /completedAt\]\s*\)\.catch\(\(\) => \{\}\)/.test(src) && /try \{ await require\('\.\/samyak_v12158_franchise_standalone_engine'\)\.closeZombieTasksV12158/.test(src));
  }

  // ---------------------------------------------------------------- B
  console.log('B. TKT-2026-1114 — certificate issued in the queue → application reads ISSUED, no lifecycle move');
  {
    const L = H.liveCertIntakeStatusV12182;
    check('B1 live status: open application + issued certificate → ISSUED', L('BRANCH_VERIFICATION', 'ISSUED') === 'ISSUED' && L('APPROVED', 'ISSUED') === 'ISSUED' && L('APPLIED', 'ISSUED') === 'ISSUED');
    check('B2 live status: certificate not issued, or application held / rejected / delivered → stored status kept', L('BRANCH_VERIFICATION', 'BRANCH_QUEUE') === 'BRANCH_VERIFICATION' && L('ON_HOLD', 'ISSUED') === 'ON_HOLD' && L('REJECTED', 'ISSUED') === 'REJECTED' && L('DELIVERED', 'ISSUED') === 'DELIVERED' && L('APPROVED', '') === 'APPROVED');
    const SQL = H.CERT_LIVE_STATUS_SQL_V12182;
    check('B3 live status SQL matches the pure twin (same open statuses, cert_uid link, ISSUED stage) and only reads', /i\.status IN \('APPLIED', 'BRANCH_VERIFICATION', 'APPROVED'\)/.test(SQL) && /m\.cert_uid = i\.cert_uid/.test(SQL) && /m\.queue_stage = 'ISSUED'/.test(SQL) && !/\b(UPDATE|INSERT|DELETE)\b/i.test(SQL) && H.CERT_OPEN_STATUSES_V12182.join() === 'APPLIED,BRANCH_VERIFICATION,APPROVED');
    const B = H.certIssuedInQueueBlocksMoveV12182;
    check('B4 move guard: blocked only when the certificate is issued and the application is not', B('BRANCH_VERIFICATION', 'ISSUED') && B('APPROVED', 'ISSUED') && !B('ISSUED', 'ISSUED') && !B('DELIVERED', 'ISSUED') && !B('BRANCH_VERIFICATION', 'BRANCH_QUEUE') && !B('APPROVED', 'ADMIN_QUEUE'));

    // List + counts read the live status.
    const st = { intake: { 'CIN-1': intakeRow() }, v34: { 'PCI-CIN-1': 'ISSUED' }, mirrors: [] };
    await withCertApp(st, async (call, pool) => {
      const list = await call('GET', '/api/v12148/certificates/intake?status=BRANCH_VERIFICATION');
      const lq = pool.log.find((x) => x.t === 'v12148-cert-list'); const cq = pool.log.find((x) => x.t === 'v12148-cert-counts');
      check('B5 list 200; status column = live status, stored_status kept', list.status === 200 && lq && lq.sql.includes(`${SQL} AS status`) && /i\.status AS stored_status/.test(lq.sql) && /FROM samyak_v12148_cert_intake i WHERE/.test(lq.sql), list.status + ' ' + (lq && lq.sql.slice(0, 160)));
      check('B6 status filter and the per-status counts use the live status', lq && lq.sql.includes(`AND ${SQL} = $`) && lq.params.includes('BRANCH_VERIFICATION') && cq && cq.sql.includes(`SELECT ${SQL} AS status`) && /GROUP BY 1/.test(cq.sql));
      check('B7 list + counts are SELECT-only', [lq, cq].every((x) => x && /^\s*\/\*q:[a-z0-9-]+\*\/\s*SELECT/i.test(x.sql)));
    });

    // Transition refused when the certificate is already issued.
    const st2 = { intake: { 'CIN-1': intakeRow() }, v34: { 'PCI-CIN-1': 'ISSUED' }, mirrors: [] };
    await withCertApp(st2, async (call, pool) => {
      const r = await call('POST', '/api/v12148/certificates/intake/CIN-1/transition', { to: 'APPROVED' });
      check('B8 BRANCH_VERIFICATION → APPROVED on an issued certificate → 409 CERT_ISSUED_IN_QUEUE_V12182', r.status === 409 && r.code === 'CERT_ISSUED_IN_QUEUE_V12182', JSON.stringify(r).slice(0, 200));
      check('B9 …and nothing is written: no application update, no queue mirror (issued certificate never pulled back)', !pool.log.some((x) => x.t === 'v12148-cert-update' || x.t === 'v12148-cert-mirror') && st2.mirrors.length === 0 && st2.intake['CIN-1'].status === 'BRANCH_VERIFICATION');
    });
    // Normal lifecycle still works.
    const st3 = { intake: { 'CIN-1': intakeRow() }, v34: { 'PCI-CIN-1': 'BRANCH_QUEUE' }, mirrors: [] };
    await withCertApp(st3, async (call) => {
      const r = await call('POST', '/api/v12148/certificates/intake/CIN-1/transition', { to: 'APPROVED' });
      check('B10 certificate not issued yet → HQ approval still moves BRANCH_VERIFICATION → APPROVED and mirrors', r.status === 200 && st3.intake['CIN-1'].status === 'APPROVED' && st3.mirrors.length === 1 && st3.mirrors[0][1] === 'ADMIN_QUEUE', JSON.stringify(r).slice(0, 200));
    });
    const st4 = { intake: { 'CIN-1': intakeRow({ status: 'ISSUED' }) }, v34: { 'PCI-CIN-1': 'ISSUED' }, mirrors: [] };
    await withCertApp(st4, async (call) => {
      const r = await call('POST', '/api/v12148/certificates/intake/CIN-1/transition', { to: 'DELIVERED' });
      check('B11 issued application → DELIVERED still allowed', r.status === 200 && st4.intake['CIN-1'].status === 'DELIVERED', JSON.stringify(r).slice(0, 200));
    });
  }

  // ---------------------------------------------------------------- C
  console.log('C. TKT-2026-1121 — MS Office / Basic Computer field group in Courses & Fees');
  {
    const F = H.isBasicItOfficeCourseV12182;
    check('C1 MS Office 365 (Word, Excel & PowerPoint), MICROSOFT CERTIFIED MS Office, Basic Computer & MS Office, Basic Computers → Basic IT & MS Office',
      ['MS Office 365 (Word, Excel & PowerPoint)', 'MICROSOFT CERTIFIED MS Office', 'Basic Computer & MS Office', 'Basic Computers', 'Microsoft Office Specialist'].every(F));
    check('C2 RS-CIT / CCC / DCA / ADCA / DOAP / Advanced Excel / Tally / Office Productivity AI keep their own group',
      !['RS-CIT - A Course by Rajasthan Govt & VMOU', 'CCC ( Course On Computer Concepts ) by NIELIT', 'Diploma in Computer Application (DCA)', 'ADCA — Advanced Diploma in Computer Application',
        'DOAP — Diploma in Office Automation, Tally & Publishing', 'Advanced Excel', 'Tally Prime + GST', 'Generative AI, ChatGPT & Office Productivity', ''].some(F));
    const v700 = read('server/samyak_v700_apple_os_engine.js');
    check('C3 server: Basic IT checked before Govt, and it sets the field group', /const isBasicIt12182 = !isUniversity12143 && helpers12182\.isBasicItOfficeCourseV12182\(courseName\);\s*const isGovt = !isBasicIt12182 && isGovtRkclCourseV12117\(/.test(v700)
      && /isUniversity12143 \? 'University & Distance' : isBasicIt12182 \? helpers12182\.BASIC_IT_OFFICE_GROUP_V12182 :/.test(v700) && H.BASIC_IT_OFFICE_GROUP_V12182 === 'Basic IT & MS Office');
    const pill = "{ id: 'Basic IT & MS Office', label: '🖥️ Basic IT & MS Office'";
    const man = JSON.parse(read('public/portal-cdn/v260/samyak-bundles-v12154.json'));
    const bootTxt = (() => { try { return read(path.join('public/portal-cdn/v260', String(man.boot.file))); } catch (_e) { return ''; } })();
    check('C4 client pill in source, built v700 bundle and the boot bundle', read('client-src/v700-apple-os/01-core-dock-os-v700.js').includes(pill) && read('public/portal-cdn/v260/samyak-v700-apple-os.js').includes(pill) && bootTxt.includes('{id:"Basic IT & MS Office",label:"🖥️ Basic IT & MS Office"'));
  }

  // ---------------------------------------------------------------- D
  console.log('D. Safety');
  {
    const BASE = (() => { for (const ref of ['origin/main', 'main']) { try { return execFileSync('git', ['merge-base', 'HEAD', ref], { cwd: REPO, encoding: 'utf8' }).trim(); } catch (_e) { /* next */ } } return ''; })();
    const FILES = ['portal/server/samyak_v12182_ticket_bug_helpers.js', 'portal/server/samyak_v12148_desk_intel_engine.js', 'portal/server/samyak_v700_apple_os_engine.js', 'portal/client-src/v700-apple-os/01-core-dock-os-v700.js'];
    const added = (() => { try { return execFileSync('git', ['diff', BASE, '--', ...FILES], { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').filter((l) => l.startsWith('+') && !l.startsWith('+++')).join('\n'); } catch (_e) { return ''; } })();
    const helperSrc = read('server/samyak_v12182_ticket_bug_helpers.js');
    const scan = BASE ? added : helperSrc; // before commit the helper is untracked: always scan it too
    check('D1 no DB write added (no INSERT / UPDATE / DELETE statement)', !/\b(INSERT INTO|UPDATE\s+[a-z_0-9]+\s+SET|DELETE\s+FROM)\b/i.test(scan + '\n' + helperSrc));
    const names = (() => { try { return execFileSync('git', ['diff', '--name-only', BASE, '--'], { cwd: REPO, encoding: 'utf8' }); } catch (_e) { return ''; } })();
    check('D2 no gas/ file and no money / ledger engine changed', !/^(portal\/)?gas\//m.test(names) && !/portal\/server\/(samyak_v800_|samyak_v12119_|samyak_v12143b_|samyak_v12163_|samyak_v12164_|samyak_v12157_approvals_parity_engine|samyak_v1218_canonical_ssot_sync|samyak_v670_)/m.test(names));
    check('D3 digital fee receipt pause untouched', !/SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED/.test(scan + helperSrc));
    check('D4 helpers module is pure (no require, no pool)', !/require\(/.test(helperSrc) && !/\.query\(/.test(helperSrc));
  }

  console.log('E. TKT-2026-1105 reporter can close their own open ticket');
  {
    const hd = require('fs').readFileSync(require('path').join(__dirname, '../public/portal-cdn/v260/samyak-v1219-helpdesk-tickets.js'), 'utf8');
    check('E1 reporter (not assignee) sees "Close (no longer needed)" on OPEN / IN_PROGRESS / REOPENED', /isReporter && !isAssignee && \['OPEN', 'IN_PROGRESS', 'REOPENED'\]\.includes\(t\.status\)[^\n]*data-act="withdraw"/.test(hd));
    check('E2 withdraw sends confirm_close with a "Closed by reporter" note; cancel sends nothing', /act === 'withdraw'[\s\S]{0,400}if \(why === null\) return;[\s\S]{0,200}action: 'confirm_close', resolutionNote: 'Closed by reporter: '/.test(hd));
    const eng = require('fs').readFileSync(require('path').join(__dirname, '../server/samyak_v1219_helpdesk_ticketing_engine.js'), 'utf8');
    check('E3 server already lets the reporter confirm_close (no server change needed)', /action === 'confirm_close'[\s\S]{0,300}if \(!isReporter && !isAdmin\)/.test(eng));
  }

  console.log(`\nGate 202: ${pass} passed, ${fail} failed${fail ? ' — ' + failed.join(' | ') : ''}`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('Gate 202 crashed:', e && e.stack); process.exit(1); });
