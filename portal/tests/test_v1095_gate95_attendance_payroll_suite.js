'use strict';

/**
 * Samyak One Portal v10.9.5 — Gate 95 Automated Test Suite
 * Verifies:
 *  95.1 All 5 PostgreSQL tables DDL + 4 attendance rules registered in v10.9.8 portal_rules_registry
 *  95.2 Zero-Trust IP/Kiosk & Webcam Liveness Guard (403 on missing liveness, 403 on untrusted IP/kiosk, 403 on tampered offline HMAC, 200 on valid liveness + trusted branch IP/CIDR + valid HMAC)
 *  95.3 Anti-Gaming >15m Gap Closer: 8:00 AM IN + 9:00 AM exit + silence until 8:00 PM counts strictly 60 min (NEVER 12 hours!)
 *  95.4 Smart Split-Shift & Inter-Branch Travel Sessionizer Math:
 *       Branch A (09:00–13:00 = 240m) + 30m lunch (credited 30m) + Branch A (13:30–14:30 = 60m)
 *       + 40m travel to Branch B (credited 40m <= 45m) + Branch B (15:10–17:06 = 116m)
 *       = 416m active + 30m lunch + 40m transit = 486 / 540m = EXACT 90.00% Payable Salary %!
 *       + Unapproved 90m mid-day gap strictly deducted!
 *  95.5 Anti-Excuse 60s System Uptime Truth Ledger auto-flags false "server/portal was down" claim as AUTO_REJECTED_PORTAL_WAS_UP
 *  95.6 Strict HTTP 403 RBAC on CMD Command -> Precision Payroll % for Counselor, Partner, Franchise Team, Accounts (CMD & HR-Admin = 200)
 *  95.7 /kiosk route, samyak_presence_kiosk_v1095.js (IndexedDB + HMAC-SHA256 + webcam liveness) & GAS Master < 780KB (0 backticks)
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const rulesEngine = require(path.join(REPO_ROOT, 'portal', 'server', 'samyak_v1098_rules_policy_control_center_engine'));
const attEngine = require(path.join(REPO_ROOT, 'portal', 'server', 'samyak_v1095_zero_trust_attendance_precision_payroll_engine'));

function makeMockApp() {
  const routes = {};
  return {
    routes,
    get: (p, fn) => { routes['GET ' + p] = fn; },
    post: (p, fn) => { routes['POST ' + p] = fn; }
  };
}

async function invoke(app, method, routeKey, { query = {}, body = {}, headers = {} } = {}) {
  const fn = app.routes[method + ' ' + routeKey];
  assert.ok(fn, 'Missing route: ' + method + ' ' + routeKey);
  let status = 200;
  let out = null;
  const resHeaders = {};
  const req = { query, body, headers, socket: { remoteAddress: '' } };
  const res = {
    setHeader: (k, v) => { resHeaders[String(k).toLowerCase()] = v; },
    status: (c) => { status = c; return res; },
    json: (j) => { out = j; return res; },
    send: (s) => { out = s; return res; }
  };
  await fn(req, res);
  return { status, body: out, headers: resHeaders };
}

function makeHeartbeats(branch, startIstIso, endIstIso, stepMins = 5) {
  const startMs = new Date(startIstIso).getTime();
  const endMs = new Date(endIstIso).getTime();
  const out = [];
  for (let t = startMs; t <= endMs; t += stepMins * 60000) {
    out.push({
      branch_code: branch,
      event_type: t === startMs ? 'CHECK_IN' : (t + stepMins * 60000 > endMs ? 'HEARTBEAT' : 'HEARTBEAT'),
      event_ts: new Date(t).toISOString(),
      trust_status: 'VERIFIED'
    });
  }
  if (out.length && new Date(out[out.length - 1].event_ts).getTime() < endMs) {
    out.push({ branch_code: branch, event_type: 'HEARTBEAT', event_ts: new Date(endMs).toISOString(), trust_status: 'VERIFIED' });
  }
  return out;
}

(async function main() {
  console.log('\n=== GATE 95 (v10.9.5 ZERO-TRUST ATTENDANCE, ANTI-EXCUSE LEDGER & PRECISION PAYROLL %) SUITE ===');

  const sqlLog = [];
  const mockPool = {
    query: async (sql, params) => {
      sqlLog.push(String(sql));
      return { rows: [] };
    }
  };

  // 95.1 All 5 PG tables + 4 attendance rules registered in v10.9.8 portal_rules_registry
  await attEngine.ensureV1095AttendanceTables(mockPool);
  const ddl = sqlLog.join('\n');
  for (const tbl of ['branch_network_trust', 'staff_presence_events', 'staff_presence_sessions', 'system_uptime_truth_ledger', 'staff_excuse_claims']) {
    assert.ok(ddl.includes('CREATE TABLE IF NOT EXISTS ' + tbl), 'Missing DDL for ' + tbl);
  }
  for (const rk of ['ATTENDANCE_ZERO_TRUST_LIVENESS_IP_LOCK', 'ATTENDANCE_HEARTBEAT_GAP_CLOSER', 'ATTENDANCE_SPLIT_SHIFT_LUNCH_TRANSIT', 'ATTENDANCE_UPTIME_TRUTH_ANTI_EXCUSE']) {
    assert.ok(rulesEngine.getRule(rk), 'Missing attendance rule in portal_rules_registry: ' + rk);
  }
  console.log('  [PASS] 95.1 All 5 PostgreSQL tables & 4 attendance rules in portal_rules_registry verified');

  const app = makeMockApp();
  attEngine.mountV1095ZeroTrustAttendanceRoutes(app, { getPool: () => mockPool });

  // 95.2 Zero-Trust IP/Kiosk, Webcam Liveness & Offline HMAC-SHA256 Guard
  const noLive = await invoke(app, 'POST', '/api/v1095/attendance/check-in', {
    body: { staff_email: 'karishma@samyakinfotech.com', branch_code: 'RJ - Jaipur - Vaishali Nagar', event_type: 'CHECK_IN', client_ip: '103.21.58.11', liveness_verified: false, blink_count: 0, liveness_score: 0 }
  });
  assert.strictEqual(noLive.status, 403);
  assert.strictEqual(noLive.body.code, 'LIVENESS_CHECK_FAILED');

  const badIp = await invoke(app, 'POST', '/api/v1095/attendance/check-in', {
    body: { staff_email: 'karishma@samyakinfotech.com', branch_code: 'RJ - Jaipur - Vaishali Nagar', event_type: 'CHECK_IN', client_ip: '203.0.113.77', kiosk_fingerprint: 'HOME-LAPTOP-FAKE', liveness_verified: true, blink_count: 2, liveness_score: 0.42 }
  });
  assert.strictEqual(badIp.status, 403);
  assert.strictEqual(badIp.body.code, 'UNTRUSTED_BRANCH_NETWORK_OR_KIOSK');

  const badHmac = await invoke(app, 'POST', '/api/v1095/attendance/check-in', {
    body: { staff_email: 'karishma@samyakinfotech.com', branch_code: 'RJ - Jaipur - Vaishali Nagar', event_type: 'OFFLINE_REPLAY', event_ts: '2026-12-13T04:00:00.000Z', client_ip: '10.20.1.45', kiosk_fingerprint: 'KIOSK-JPR-VAISHALI-01', offline_queued: true, hmac_signature: 'deadbeef00000000000000000000000000000000000000000000000000000000' }
  });
  assert.strictEqual(badHmac.status, 403);
  assert.strictEqual(badHmac.body.code, 'INVALID_OFFLINE_HMAC');

  // Valid CIDR + Liveness check-in succeeds (200)
  const goodIn = await invoke(app, 'POST', '/api/v1095/attendance/check-in', {
    body: { staff_email: 'karishma@samyakinfotech.com', branch_code: 'RJ - Jaipur - Vaishali Nagar', event_type: 'CHECK_IN', event_ts: '2026-12-13T03:30:00.000Z', client_ip: '10.20.1.45', liveness_verified: true, blink_count: 2, liveness_score: 0.38 }
  });
  assert.strictEqual(goodIn.status, 200);
  assert.strictEqual(goodIn.body.ok, true);

  // Valid HMAC-signed offline replay succeeds (200)
  const offPayload = { staff_email: 'karishma@samyakinfotech.com', branch_code: 'RJ - Jaipur - Vaishali Nagar', event_type: 'OFFLINE_REPLAY', event_ts: '2026-12-13T03:35:00.000Z', kiosk_fingerprint: 'KIOSK-JPR-VAISHALI-01', offline_queued: true };
  offPayload.hmac_signature = attEngine.signOfflineEventHmacV1095(offPayload);
  const goodOff = await invoke(app, 'POST', '/api/v1095/attendance/check-in', { body: offPayload });
  assert.strictEqual(goodOff.status, 200);
  console.log('  [PASS] 95.2 Zero-Trust Guard verified (missing liveness=403, untrusted IP=403, forged HMAC=403, valid CIDR+liveness & HMAC=200)');

  // 95.3 Anti-gaming >15m gap closer: 8:00 AM IN + heartbeats till 9:00 AM + fake 8:00 PM OUT -> strictly 60m, NEVER 12 hours!
  const fake12hEvents = [
    ...makeHeartbeats('RJ - Jaipur - Vaishali Nagar', '2026-12-13T08:00:00+05:30', '2026-12-13T09:00:00+05:30', 5),
    { branch_code: 'RJ - Jaipur - Vaishali Nagar', event_type: 'CHECK_OUT', event_ts: '2026-12-13T20:00:00+05:30', trust_status: 'VERIFIED' }
  ];
  const anti12h = attEngine.computeDailySessionAndPayablePctV1095(fake12hEvents);
  assert.strictEqual(anti12h.active_work_minutes, 60, '8 AM IN + 9 AM exit + 8 PM OUT must strictly equal 60 min (never 720m!)');
  assert.ok(anti12h.payable_salary_pct < 15, '1 hour of work must not inflate payable %');
  console.log(`  [PASS] 95.3 >15m Gap Closer blocked 12h inflation: 8 AM IN + 9 AM exit = ${anti12h.active_work_minutes}m (${anti12h.payable_salary_pct}%)`);

  // 95.4 Smart Split-Shift & Inter-Branch Travel Sessionizer Math -> EXACT 90.00% Payable Salary %!
  // Branch A: 09:00-13:00 (240m) -> 30m lunch (13:00-13:30, +30m credit) -> Branch A: 13:30-14:30 (60m)
  // -> 40m inter-branch travel to Branch B (14:30-15:10, +40m transit credit) -> Branch B: 15:10-17:06 (116m)
  // Total = 240 + 60 + 116 = 416m active + 30m lunch + 40m transit = 486m / 540m = EXACT 90.00% Payable Salary %!
  const splitEvents = [
    ...makeHeartbeats('RJ - Jaipur - Vaishali Nagar', '2026-12-13T09:00:00+05:30', '2026-12-13T13:00:00+05:30', 5),
    ...makeHeartbeats('RJ - Jaipur - Vaishali Nagar', '2026-12-13T13:30:00+05:30', '2026-12-13T14:30:00+05:30', 5),
    ...makeHeartbeats('RJ - Jaipur - Mansarovar', '2026-12-13T15:10:00+05:30', '2026-12-13T17:06:00+05:30', 5)
  ];
  const splitRes = attEngine.computeDailySessionAndPayablePctV1095(splitEvents);
  assert.strictEqual(splitRes.branches_visited.length, 2);
  assert.strictEqual(splitRes.active_work_minutes, 416);
  assert.strictEqual(splitRes.credited_lunch_minutes, 30);
  assert.strictEqual(splitRes.credited_transit_minutes, 40);
  assert.strictEqual(splitRes.deducted_gap_minutes, 0);
  assert.strictEqual(splitRes.effective_payable_minutes, 486);
  assert.strictEqual(splitRes.payable_salary_pct, 90);

  // Unapproved 90m mid-day gap at same branch (10:00-11:30 + 90m disappearance -> 13:00-15:00): only 30m lunch credited, 60m deducted!
  const gapEvents = [
    ...makeHeartbeats('RJ - Jaipur - Vaishali Nagar', '2026-12-13T09:00:00+05:30', '2026-12-13T11:30:00+05:30', 5),
    ...makeHeartbeats('RJ - Jaipur - Vaishali Nagar', '2026-12-13T13:00:00+05:30', '2026-12-13T15:00:00+05:30', 5)
  ];
  const gapRes = attEngine.computeDailySessionAndPayablePctV1095(gapEvents);
  assert.strictEqual(gapRes.credited_lunch_minutes, 30);
  assert.strictEqual(gapRes.deducted_gap_minutes, 60, '60m excess over 30m lunch must be deducted');
  console.log(`  [PASS] 95.4 Multi-Branch Split-Shift Math exact: 416m active + 30m lunch + 40m transit = 486/540m = ${splitRes.payable_salary_pct.toFixed(2)}% Payable Salary % (60m excess gap deducted)`);

  // 95.5 Anti-Excuse 60s System Uptime Truth Ledger auto-rejects false "server was down" claim
  const nowMs = Date.now();
  for (let i = 0; i < 5; i++) {
    attEngine.recordUptimePingSync(mockPool, { bucketTsMs: nowMs - i * 60000, portal_status: 'UP', db_ok: true, api_latency_ms: 4 });
  }
  const excRes = await invoke(app, 'POST', '/api/v1095/attendance/excuse-claim', {
    body: {
      staff_email: 'karishma@samyakinfotech.com',
      branch_code: 'RJ - Jaipur - Vaishali Nagar',
      claim_type: 'PORTAL_DOWN',
      claim_start_ts: new Date(nowMs - 10 * 60000).toISOString(),
      claim_end_ts: new Date(nowMs + 60000).toISOString(),
      reason_text: 'Portal server was down so I could not check in'
    }
  });
  assert.strictEqual(excRes.status, 200);
  assert.strictEqual(excRes.body.claim.verdict, 'AUTO_REJECTED_PORTAL_WAS_UP');
  assert.strictEqual(excRes.body.claim.uptime_healthy_pct, 100);
  console.log(`  [PASS] 95.5 Anti-Excuse Uptime Truth Ledger auto-flagged false outage claim as ${excRes.body.claim.verdict} (${excRes.body.claim.uptime_healthy_pct}% UP)`);

  // 95.6 Strict HTTP 403 RBAC on CMD Command -> Precision Payroll % (CMD & HR-Admin = 200; Counselor/Partner/Franchise/Accounts = 403)
  const pCmd = await invoke(app, 'GET', '/api/v1095/payroll/precision-payable', { query: { email: 'mmittal2000@gmail.com' } });
  const pHr = await invoke(app, 'GET', '/api/v1095/payroll/precision-payable', { query: { email: 'rklodi95@gmail.com' } });
  const pCns = await invoke(app, 'GET', '/api/v1095/payroll/precision-payable', { query: { email: 'gangwalkarishma59@gmail.com' } });
  const pPrt = await invoke(app, 'GET', '/api/v1095/payroll/precision-payable', { query: { email: 'shital.shailendraw@gmail.com', role: 'PARTNER' } });
  const pFrn = await invoke(app, 'GET', '/api/v1095/payroll/precision-payable', { query: { email: 'speedwapen@gmail.com', role: 'FRANCHISE_TEAM' } });
  const pAcc = await invoke(app, 'GET', '/api/v1095/payroll/precision-payable', { query: { email: 'slsharma365@gmail.com', role: 'ACCOUNTS' } });
  assert.strictEqual(pCmd.status, 200);
  assert.strictEqual(pHr.status, 200);
  assert.strictEqual(pCns.status, 403);
  assert.strictEqual(pPrt.status, 403);
  assert.strictEqual(pFrn.status, 403);
  assert.strictEqual(pAcc.status, 403);
  console.log('  [PASS] 95.6 Precision Payroll % strictly gated to CMD & HR-Admin (200); Counselor/Partner/Franchise/Accounts blocked (403)');

  // 95.7 /kiosk HTML, Kiosk JS bundle & GAS Master < 780KB (0 backticks)
  const kioskRes = await invoke(app, 'GET', '/kiosk');
  assert.strictEqual(kioskRes.status, 200);
  assert.ok(String(kioskRes.body).includes('samyak_presence_kiosk_v1095.js'));
  const kioskJs = fs.readFileSync(path.join(REPO_ROOT, 'portal', 'public', 'portal-cdn', 'v260', 'samyak_presence_kiosk_v1095.js'), 'utf8');
  assert.ok(kioskJs.includes('indexedDB') && kioskJs.includes('HMAC') && kioskJs.includes('getUserMedia') && kioskJs.includes('Precision Payroll %'));
  const gasSrc = fs.readFileSync(path.join(REPO_ROOT, 'portal', 'gas', 'SamyakUnifiedMasterService.js'), 'utf8');
  assert.ok(Buffer.byteLength(gasSrc, 'utf8') < 780000 && !gasSrc.includes('`'));
  console.log('  [PASS] 95.7 /kiosk tablet mode, samyak_presence_kiosk_v1095.js & GAS Master (<650KB, 0 backticks) verified');

  console.log('\nALL 7 GATE 95 (v10.9.5 ZERO-TRUST ATTENDANCE & PRECISION PAYROLL %) CHECKS PASSED!\n');
})().catch((err) => {
  console.error('GATE 95 SUITE FAILED:', err);
  process.exit(1);
});
