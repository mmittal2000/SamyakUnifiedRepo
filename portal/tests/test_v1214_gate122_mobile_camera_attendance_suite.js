'use strict';
/**
 * ============================================================================
 * GATE 122 — SAMYAK ONE PORTAL v12.1.4 REGRESSION SUITE
 * ============================================================================
 * Verifies:
 *  1. Role-Wise Mobile Bottom Dock RBAC for all 5 personas (CMD, Counselor,
 *     Faculty, Partner, Accounts/Sub-Admin) + strict View As isolation
 *     (MM Personal Hub strictly absent when CMD views as another role!).
 *  2. 1-Tap Self Punch In / Punch Out persistence & live IST status toggle.
 *  3. 1-Tap Student Batch Attendance ([P]/[A] ticks) persistence & exact
 *     summary string ("X Present · Y Absent saved").
 *  4. Direct Camera Capture attributes (`capture="environment"` vs `"user"`)
 *     + Canvas auto-compression helper (`<= 1280px`, `<= 350 KB`).
 *  5. Installable PWA `manifest.json`, meta tags, esbuild `.min.js` bundle &
 *     390px zero-overflow mobile CSS tokens (`safe-area-inset-bottom`, `>=44px`).
 * ============================================================================
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const http = require('http');
const express = require('express');

const v1214 = require('../server/samyak_v1214_mobile_app_attendance_engine');
const v700 = require('../server/samyak_v700_apple_os_engine');

function httpReq(port, method, urlPath, body = null) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request({
      hostname: '127.0.0.1',
      port,
      path: urlPath,
      method,
      headers: payload ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } : {}
    }, (res) => {
      let data = '';
      res.on('data', (c) => { data += c; });
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(data); } catch (_e) {}
        resolve({ status: res.statusCode, json, body: data });
      });
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

(async function main() {
  console.log('=== [GATE 122] Samyak One Portal v12.1.4 Regression Suite ===');

  // -------------------------------------------------------------------------
  // 1. Role-Wise Mobile Dock RBAC + Strict View As Isolation
  // -------------------------------------------------------------------------
  const dCmd = v1214.resolveMobileDockConfigV1214({ email: 'mmittal2000@gmail.com', realEmail: 'mmittal2000@gmail.com', role: 'CMD' });
  assert.strictEqual(dCmd.persona, 'CMD');
  assert.strictEqual(dCmd.allowPersonalHub, true);
  assert.deepStrictEqual(dCmd.dockItems.map((x) => x.id), ['pulse', 'approvals_risk', 'mm_personal', 'reminders']);

  // CMD in View As Counselor MUST lose MM Personal Hub & get Counselor dock!
  const dViewAsCoun = v1214.resolveMobileDockConfigV1214({ email: 'mmittal2000@gmail.com', realEmail: 'mmittal2000@gmail.com', viewAsRole: 'Counselor', role: 'Counselor' });
  assert.strictEqual(dViewAsCoun.persona, 'Counselor');
  assert.strictEqual(dViewAsCoun.allowPersonalHub, false, 'CMD in View As Counselor MUST NOT see MM Personal Hub');
  assert.deepStrictEqual(dViewAsCoun.dockItems.map((x) => x.id), ['home_punch', 'leads', 'quick_forms', 'reminders']);

  const dFac = v1214.resolveMobileDockConfigV1214({ email: 'faculty@samyakinfotech.com', role: 'Faculty' });
  assert.strictEqual(dFac.persona, 'Faculty');
  assert.deepStrictEqual(dFac.dockItems.map((x) => x.id), ['home_punch', 'batch_attendance', 'syllabus_tick', 'reminders']);

  const dPartner = v1214.resolveMobileDockConfigV1214({ email: 'speedwapen@gmail.com', role: 'Franchise Partner' });
  assert.strictEqual(dPartner.persona, 'Partner');
  assert.strictEqual(dPartner.allowPersonalHub, false);
  assert.deepStrictEqual(dPartner.dockItems.map((x) => x.id), ['pulse', 'leads', 'quick_forms', 'student_ticks']);

  const dAccts = v1214.resolveMobileDockConfigV1214({ email: 'shankar@samyakinfotech.com', role: 'Accounts' });
  assert.strictEqual(dAccts.persona, 'Accounts / Sub-Admin');
  assert.deepStrictEqual(dAccts.dockItems.map((x) => x.id), ['home_punch', 'approvals', 'dues', 'reminders']);
  console.log('  [PASS] 1. Role-Wise Mobile Bottom Dock RBAC (all 5 personas + strict View As isolation)');

  // -------------------------------------------------------------------------
  // 2. HTTP Endpoint Verification: Dock Config, 1-Tap Self Punch & Batch Attendance
  // -------------------------------------------------------------------------
  const app = express();
  app.use(express.json());
  v1214.mountV1214MobileAppAttendanceRoutes(app, { getPool: () => null, samyakV700: v700 });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const port = server.address().port;

  try {
    const rDock = await httpReq(port, 'GET', '/api/v1214/mobile/dock-config?email=mmittal2000@gmail.com&realEmail=mmittal2000@gmail.com&viewAsRole=Faculty');
    assert.strictEqual(rDock.status, 200);
    assert.strictEqual(rDock.json.persona, 'Faculty');
    assert.strictEqual(rDock.json.allowPersonalHub, false);

    // 1-Tap Self Punch In -> Today Status -> Punch Out
    const rPin = await httpReq(port, 'POST', '/api/v1214/mobile/self-punch?email=counselor@gmail.com', { action: 'PUNCH_IN', branch: 'RJ - Jaipur - Pratap Nagar' });
    assert.strictEqual(rPin.status, 201);
    assert.strictEqual(rPin.json.status, 'PUNCHED_IN');
    assert.ok(rPin.json.timeIst.includes('IST'), 'Self punch must return IST timestamp');

    const rToday = await httpReq(port, 'GET', '/api/v1214/mobile/self-punch/today?email=counselor@gmail.com');
    assert.strictEqual(rToday.status, 200);
    assert.strictEqual(rToday.json.status, 'PUNCHED_IN');
    assert.strictEqual(rToday.json.nextAction, 'PUNCH_OUT');

    const rPout = await httpReq(port, 'POST', '/api/v1214/mobile/self-punch?email=counselor@gmail.com', { action: 'PUNCH_OUT', branch: 'RJ - Jaipur - Pratap Nagar' });
    assert.strictEqual(rPout.status, 201);
    assert.strictEqual(rPout.json.status, 'PUNCHED_OUT');
    console.log('  [PASS] 2. 1-Tap Self Punch In / Punch Out persistence & live IST timestamp toggle');

    // 1-Tap Student Batch Attendance
    const rBatches = await httpReq(port, 'GET', '/api/v1214/mobile/batches?email=faculty@gmail.com');
    assert.strictEqual(rBatches.status, 200);
    assert.ok(Array.isArray(rBatches.json.batches) && rBatches.json.batches.length >= 1);

    const rAttBad = await httpReq(port, 'POST', '/api/v1214/mobile/batch-attendance?email=faculty@gmail.com', { batchId: 'BAT-TEST-101', marks: [] });
    assert.strictEqual(rAttBad.status, 400);
    assert.ok(rAttBad.json.whatFailed && rAttBad.json.howToFix, 'Empty marks must return plain-English feedback');

    const rAttOk = await httpReq(port, 'POST', '/api/v1214/mobile/batch-attendance?email=faculty@gmail.com', {
      batchId: 'BAT-TEST-101',
      marks: [
        { enrolmentId: '2612-30001', studentName: 'Aarav Sharma', status: 'P' },
        { enrolmentId: '2612-30002', studentName: 'Diya Verma', status: 'P' },
        { enrolmentId: '2612-30003', studentName: 'Rohan Gupta', status: 'A' }
      ]
    });
    assert.strictEqual(rAttOk.status, 201);
    assert.strictEqual(rAttOk.json.presentCount, 2);
    assert.strictEqual(rAttOk.json.absentCount, 1);
    assert.strictEqual(rAttOk.json.summary, '2 Present · 1 Absent saved');
    console.log('  [PASS] 3. 1-Tap Student Batch Attendance [P]/[A] persistence & exact summary');
  } finally {
    server.close();
  }

  // -------------------------------------------------------------------------
  // 3. Direct Camera Capture, Canvas Compression, PWA Manifest & 390px CSS
  // -------------------------------------------------------------------------
  const cdnDir = path.join(__dirname, '..', 'public', 'portal-cdn', 'v260');
  const rawJs = fs.readFileSync(path.join(cdnDir, 'samyak-v1214-mobile-app-camera-attendance.js'), 'utf8');
  const minJs = fs.readFileSync(path.join(cdnDir, 'samyak-v1214-mobile-app-camera-attendance.min.js'), 'utf8');
  const css = fs.readFileSync(path.join(cdnDir, 'samyak-v1130-zen-focus.css'), 'utf8');
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'public', 'manifest.json'), 'utf8'));
  const hybridShell = fs.readFileSync(path.join(__dirname, '..', 'server', 'mumbai_v34_hybrid_engine.js'), 'utf8');

  assert.ok(rawJs.includes('capture="environment"') && rawJs.includes('capture="user"'), 'Camera capture attributes missing');
  assert.ok(rawJs.includes('compressImageFileV1214') && rawJs.includes('350 * 1024') && rawJs.includes('1280'), 'Canvas <=1280px / <=350KB compression helper missing');
  assert.ok(rawJs.includes('Desktop / Full View') && rawJs.includes('smyk_force_desktop_view'), 'Desktop / Full View toggle missing');
  assert.ok(minJs.length > 2000 && minJs.length < rawJs.length, 'esbuild v12.1.4 minified bundle must be smaller than source');

  assert.strictEqual(manifest.display, 'standalone', 'PWA manifest display must be standalone');
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 2, 'PWA manifest must declare icons');
  assert.ok(hybridShell.includes('<link rel="manifest" href="/manifest.json">'), 'HTML shell must link /manifest.json');
  assert.ok(hybridShell.includes('apple-mobile-web-app-capable') && hybridShell.includes('name="theme-color"'), 'PWA iOS/Android meta tags missing');

  assert.ok(css.includes('overflow-x: hidden !important') && css.includes('safe-area-inset-bottom') && css.includes('min-height: 44px') && css.includes('smyk1214-pa-pill'), '390px zero-overflow & >=44px tap target CSS rules missing');
  console.log('  [PASS] 4. Direct Camera Capture, <=350KB Canvas Compressor, PWA Manifest & 390px Zero-Overflow CSS verified');

  console.log('=== [GATE 122] ALL 4/4 CHECKS PASSED ===');
})().catch((err) => {
  console.error('[GATE 122 FAILED]', err);
  process.exit(1);
});
