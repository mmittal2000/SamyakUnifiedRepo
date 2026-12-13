'use strict';
/**
 * ============================================================================
 * GATE 128 REGRESSION SUITE — v12.1.10
 * Unified Helpdesk & Ticketing System (PostgreSQL-Only, Zero Sheets)
 * + Automatic 2-Way Sync with `samyak_v1213_tasks`
 * + Public Website Issue Intake Bridge (`POST /api/v1219/public/website-issue`)
 * ============================================================================
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const http = require('http');
const express = require('express');

const samyakV700 = require('../server/samyak_v700_apple_os_engine');
const samyakV1138 = require('../server/samyak_v1138_zero_trust_breakglass_dr_engine');
const samyakV1213 = require('../server/samyak_v1213_comms_tasks_bridge_engine');
const samyakV1219 = require('../server/samyak_v1219_helpdesk_ticketing_engine');

function httpReq(port, method, reqPath, bodyObj, headers = {}) {
  return new Promise((resolve, reject) => {
    const payload = bodyObj ? JSON.stringify(bodyObj) : null;
    const hdrs = Object.assign({}, headers);
    if (payload) {
      hdrs['Content-Type'] = 'application/json';
      hdrs['Content-Length'] = Buffer.byteLength(payload);
    }
    const req = http.request({ hostname: '127.0.0.1', port, path: reqPath, method, headers: hdrs }, (res) => {
      let data = '';
      res.on('data', (c) => { data += c; });
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(data); } catch (_e) {}
        resolve({ status: res.statusCode, json, text: data });
      });
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

(async () => {
  console.log('=== [Gate 128] v12.1.10 Helpdesk Tickets (PG-Only, Zero Sheets) + 2-Way Task Sync + Website Bridge ===');

  // 1. Verify Zero Google Sheets imports/calls in v1219 engine + Frontend Issue button wiring
  const engineSrc = fs.readFileSync(path.join(__dirname, '..', 'server', 'samyak_v1219_helpdesk_ticketing_engine.js'), 'utf8');
  assert(!/googleapis|sheets\.spreadsheets|samyak_sheets_sync_outbox/i.test(engineSrc), 'v1219 engine must NEVER write to Google Sheets or outbox');
  const helpdeskUi = fs.readFileSync(path.join(__dirname, '..', 'public', 'portal-cdn', 'v260', 'samyak-v1219-helpdesk-tickets.js'), 'utf8');
  const appleUi = fs.readFileSync(path.join(__dirname, '..', 'public', 'portal-cdn', 'v260', 'samyak-v700-apple-os.js'), 'utf8');
  assert(appleUi.includes('openHelpdeskTicketsDrawerV1219'), 'Right-edge Issue button must open Helpdesk Tickets drawer');
  assert(helpdeskUi.includes('compressPhotoTo350KbV1219') && helpdeskUi.includes('Confirm Closed') && helpdeskUi.includes('Re-open'), 'Helpdesk UI must support 350KB camera compression + Confirm Closed / Re-open');
  console.log('  [PASS] 1. PostgreSQL-only (zero Sheets) & Right-Edge Issue Helpdesk UI verified');

  // 2. Verify Hard-Wired 5-Category Auto-Routing Matrix
  const rInfra = samyakV1219.resolveCategoryRoutingV1219('infra_bills');
  assert(rInfra.assignedToEmails.includes('khanmdzahid@gmail.com') && rInfra.assignedToEmails.includes('monikasain223@gmail.com'), 'infra_bills must route to Zahid + Admins');

  const rIt = samyakV1219.resolveCategoryRoutingV1219('it_pc_cctv');
  assert(rIt.assignedToEmails.includes('panwarsep@gmail.com') && rIt.assignedToEmails.includes('ankitsingh.samyak@gmail.com'), 'it_pc_cctv must route to Ankit (both emails)');

  const rBooks = samyakV1219.resolveCategoryRoutingV1219('books_material');
  assert(rBooks.assignedToEmails.includes('monikasain223@gmail.com') && rBooks.assignedToRoles.includes('ADMIN'), 'books_material must route to Admins');

  const rWeb = samyakV1219.resolveCategoryRoutingV1219('website_portal');
  assert(rWeb.assignedToEmails.includes('afrojk200@gmail.com') && rWeb.assignedToEmails.includes('mmittal2000@gmail.com'), 'website_portal must route to Afroz + CMD');

  const rOther = samyakV1219.resolveCategoryRoutingV1219('other');
  assert(rOther.assignedToEmails.includes('monikasain223@gmail.com') && rOther.assignedToRoles.includes('ADMIN'), 'other must route to Admins');
  console.log('  [PASS] 2. All 5 hard-wired routing categories verified (Zahid+Admins, Ankit, Admins, Afroz+CMD, Admins)');

  // 3. Spin up Express with Origin Lock + v1213 Tasks + v1219 Helpdesk 2-Way Sync
  const TEST_CF_SECRET = 'test-cf-origin-secret-gate128';
  const TEST_BRIDGE_KEY = 'test-website-bridge-key-gate128';
  const app = express();
  app.use(samyakV1138.createOriginLockMiddlewareV1138({
    getEnv: () => ({ CF_ORIGIN_SECRET: TEST_CF_SECRET, WEBSITE_BRIDGE_ORIGIN_KEY: TEST_BRIDGE_KEY })
  }));
  app.use(express.json());
  samyakV1213.mountV1213CommsTasksBridgeRoutes(app, {
    getPool: () => null,
    samyakV700,
    onTaskStatusUpdatedV1219: samyakV1219.syncTaskUpdateToTicketV1219
  });
  samyakV1219.mountV1219HelpdeskTicketingRoutes(app, {
    getPool: () => null,
    samyakV700,
    samyakV1213,
    getEnv: () => ({ CF_ORIGIN_SECRET: TEST_CF_SECRET, WEBSITE_BRIDGE_ORIGIN_KEY: TEST_BRIDGE_KEY })
  });

  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const port = server.address().port;
  const cfHeaders = { 'X-Samyak-Origin-Key': TEST_CF_SECRET };

  try {
    // 3A. Create Ticket for infra_bills -> Auto-creates Linked Task in samyak_v1213_tasks
    const cRes = await httpReq(port, 'POST', '/api/v1219/tickets?email=rakhisharma8696901279@gmail.com', {
      category: 'infra_bills',
      urgency: 'normal_48h',
      branch: 'RJ - Jaipur - Gopalpura',
      title: 'Lab 2 AC cooling weak + Electricity bill due',
      description: 'AC blowing warm air in Lab 2',
      billAmount: 6450,
      billDueDate: '2026-12-20'
    }, cfHeaders);
    assert.strictEqual(cRes.status, 201, `Create ticket failed: ${cRes.text}`);
    assert.strictEqual(cRes.json.ok, true);
    assert(/^TKT-\d{4}-\d{4,}$/.test(cRes.json.ticketId), `Invalid ticketId format: ${cRes.json.ticketId}`);
    assert.strictEqual(cRes.json.googleSheetsMirror, false);
    assert.strictEqual(cRes.json.storageEngine, 'POSTGRESQL_ONLY_ZERO_SHEETS');
    assert(cRes.json.ticket.assignedToEmails.includes('khanmdzahid@gmail.com'), 'Ticket must include Zahid');
    const ticketId = cRes.json.ticketId;
    const taskId = cRes.json.linkedTaskId;
    assert.strictEqual(taskId, `TSK-${ticketId}`);

    // Verify linked task appears in Zahid's Tasks list!
    const zTasks = await httpReq(port, 'GET', '/api/v1213/tasks?email=khanmdzahid@gmail.com&filter=all', null, cfHeaders);
    assert.strictEqual(zTasks.status, 200);
    const linkedTaskRow = (zTasks.json.tasks || []).find((t) => t.taskId === taskId);
    assert(linkedTaskRow, 'Linked task must exist in Zahid Tasks list');
    assert.strictEqual(linkedTaskRow.linkedTicketId, ticketId);
    assert(linkedTaskRow.title.includes(ticketId), 'Task title must include [TKT-2026-XXXX]');

    // 3B. Task -> Ticket Sync: Zahid marks Task DONE -> Ticket auto-flips to RESOLVED!
    const tDone = await httpReq(port, 'PATCH', `/api/v1213/tasks/${encodeURIComponent(taskId)}?email=khanmdzahid@gmail.com`, {
      status: 'DONE',
      resolutionNote: 'AC gas refilled & electricity bill paid'
    }, cfHeaders);
    assert.strictEqual(tDone.status, 200);
    assert.strictEqual(tDone.json.task.status, 'DONE');
    assert(tDone.json.syncedTicket && tDone.json.syncedTicket.status === 'RESOLVED', 'Completing Task must auto-resolve linked Ticket');
    assert(tDone.json.syncedTicket.resolvedAt, 'Resolved ticket must record resolvedAt');

    // 3C. Reporter Re-open (Not Fixed) -> Flips BOTH Ticket (REOPENED + urgent_4h) AND linked Task (OPEN + URGENT + RED)!
    const rReopen = await httpReq(port, 'PATCH', `/api/v1219/tickets/${encodeURIComponent(ticketId)}?email=rakhisharma8696901279@gmail.com`, {
      action: 'reopen',
      reopenReason: 'AC still tripping after 15 mins'
    }, cfHeaders);
    assert.strictEqual(rReopen.status, 200);
    assert.strictEqual(rReopen.json.ticket.status, 'REOPENED');
    assert.strictEqual(rReopen.json.ticket.urgency, 'urgent_4h');
    assert.strictEqual(rReopen.json.syncedTask.status, 'OPEN');
    assert.strictEqual(rReopen.json.syncedTask.priority, 'URGENT');

    // Verify linked task in Tasks API is back to OPEN + URGENT
    const zTasksAfterReopen = await httpReq(port, 'GET', '/api/v1213/tasks?email=khanmdzahid@gmail.com&filter=all', null, cfHeaders);
    const reopenedTask = (zTasksAfterReopen.json.tasks || []).find((t) => t.taskId === taskId);
    assert.strictEqual(reopenedTask.status, 'OPEN');
    assert.strictEqual(reopenedTask.priority, 'URGENT');
    assert.strictEqual(reopenedTask.colorTag, 'RED');

    // 3D. Owner resolves again -> Reporter confirms Closed -> Ticket CLOSED + Task DONE
    await httpReq(port, 'PATCH', `/api/v1219/tickets/${encodeURIComponent(ticketId)}?email=khanmdzahid@gmail.com`, {
      status: 'RESOLVED',
      resolutionNote: 'Capacitor replaced, tested 2 hours'
    }, cfHeaders);
    const rClose = await httpReq(port, 'PATCH', `/api/v1219/tickets/${encodeURIComponent(ticketId)}?email=rakhisharma8696901279@gmail.com`, {
      action: 'confirm_close'
    }, cfHeaders);
    assert.strictEqual(rClose.status, 200);
    assert.strictEqual(rClose.json.ticket.status, 'CLOSED');
    assert(rClose.json.ticket.closedAt, 'Closed ticket must log closedAt');
    assert.strictEqual(rClose.json.syncedTask.status, 'DONE');
    console.log(`  [PASS] 3. 2-Way Ticket<->Task Sync verified (${ticketId} <-> ${taskId}: Create -> Task DONE=RESOLVED -> Reopen=OPEN/URGENT -> Confirm CLOSED)`);

    // 4. Public Website Issue Intake Bridge (`POST /api/v1219/public/website-issue`)
    // 4A. Missing X-Samyak-Origin-Key -> Hard 403
    const pub403Missing = await httpReq(port, 'POST', '/api/v1219/public/website-issue', {
      source_surface: 'jobs.samyakinfotech.com',
      page_url: 'https://jobs.samyakinfotech.com/drives',
      title: 'Apply button typo'
    });
    assert.strictEqual(pub403Missing.status, 403, `Expected 403 without origin key, got ${pub403Missing.status}`);

    // 4B. Invalid X-Samyak-Origin-Key -> Hard 403
    const pub403Bad = await httpReq(port, 'POST', '/api/v1219/public/website-issue', {
      source_surface: 'samyakinfotech.com',
      title: 'Broken brochure link'
    }, { 'X-Samyak-Origin-Key': 'wrong-key' });
    assert.strictEqual(pub403Bad.status, 403, `Expected 403 with wrong origin key, got ${pub403Bad.status}`);

    // 4C. Valid Website Bridge Key -> HTTP 200 + TKT-2026-XXXX routed to Afroz + CMD + linked Task!
    const pubOk = await httpReq(port, 'POST', '/api/v1219/public/website-issue', {
      source_surface: 'placements.samyakinfotech.com',
      page_url: 'https://placements.samyakinfotech.com/student-stories',
      title: 'Broken image on placements page',
      description: 'Top banner returns 404 on mobile',
      reporter_name: 'Student Visitor',
      reporter_phone: '9876543210'
    }, { 'X-Samyak-Origin-Key': TEST_BRIDGE_KEY });
    assert.strictEqual(pubOk.status, 200, `Expected 200 with valid bridge key, got ${pubOk.status}: ${pubOk.text}`);
    assert.strictEqual(pubOk.json.ok, true);
    assert(/^TKT-\d{4}-\d{4,}$/.test(pubOk.json.ticketId));
    assert.strictEqual(pubOk.json.sourceSurface, 'placements.samyakinfotech.com');
    assert.strictEqual(pubOk.json.category, 'website_portal');
    assert(pubOk.json.assignedToEmails.includes('afrojk200@gmail.com') && pubOk.json.assignedToEmails.includes('mmittal2000@gmail.com'), 'Public website issue must route to Afroz + CMD');
    assert.strictEqual(pubOk.json.googleSheetsMirror, false);

    // Verify CMD pulse summary shows tickets & zero Sheets
    const pulse = await httpReq(port, 'GET', '/api/v1219/tickets/pulse-summary?email=mmittal2000@gmail.com', null, cfHeaders);
    assert.strictEqual(pulse.status, 200);
    assert(pulse.json.totalTickets >= 2);
    console.log(`  [PASS] 4. Public Website Bridge verified (missing/bad key=403, valid key=200 ${pubOk.json.ticketId} -> Afroz + CMD)`);
  } finally {
    server.close();
  }

  console.log('=== [Gate 128] ALL 4 CHECKS PASSED (0 FAILURES) ===');
})().catch((err) => {
  console.error('[Gate 128] FAILED:', err);
  process.exit(1);
});
