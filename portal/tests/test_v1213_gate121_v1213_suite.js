'use strict';
/**
 * ============================================================================
 * GATE 121 — SAMYAK ONE PORTAL v12.1.3 REGRESSION SUITE
 * ============================================================================
 * Verifies all Priority #0 & Feature pillars of v12.1.3:
 *  1. Priority #0A: 3-tier deduplication drops pre-archive DUE-18xxx vs
 *     post-archive DUE-10xxx twins while preserving legitimate same-day split
 *     receipts, AND Cross-Module Parity API returns ₹0 & 0-student variance
 *     (CMD-only 200, non-CMD 403).
 *  2. Priority #0B: Universal 7-role Google SSO verification normalizes
 *     LOWER(TRIM(email)) + @googlemail.com, returns friendly structured
 *     What/Why/HowToFix for inactive/unregistered accounts, AND Website Bridge
 *     allows authenticated X-Samyak-Origin-Key on read-only endpoints without
 *     weakening ORIGIN_LOCK_403 on unauthorized direct hits.
 *  3. Priority #0C & #1: Zero-Dilemma Form Guard + Role & Context-Scoped 1-Tap
 *     Branch Location Kits (3-5 lines max, zero "Demo"/"Trial Class", strict
 *     Retail 9.105.106.105 vs Franchise 74138.50777 & 74138.10777 separation,
 *     counselor 403 on other branches).
 *  4. Feature #2: 2-in-1 Projects & Tasks Hub (TickTick-Simple CRUD + Snooze
 *     + Pro Org SVG chart analytics).
 *  5. Feature #3: 3D Tactile Bento CSS tokens + "? Guide Me" dynamic Live-DOM
 *     spotlight tour + esbuild minified bundle verified.
 * ============================================================================
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const http = require('http');
const express = require('express');

const truthV1212 = require('../server/samyak_v1212_brand_owned_truth_helper');
const originV1138 = require('../server/samyak_v1138_zero_trust_breakglass_dr_engine');
const v1213Engine = require('../server/samyak_v1213_comms_tasks_bridge_engine');
const v700 = require('../server/samyak_v700_apple_os_engine');

function httpRequest(port, method, urlPath, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request({
      hostname: '127.0.0.1',
      port,
      path: urlPath,
      method,
      headers: Object.assign(
        payload ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } : {},
        headers
      )
    }, (res) => {
      let data = '';
      res.on('data', (c) => { data += c; });
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(data); } catch (_e) {}
        resolve({ status: res.statusCode, headers: res.headers, body: data, json });
      });
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

(async function main() {
  console.log('=== [GATE 121] Samyak One Portal v12.1.3 Regression Suite ===');

  // -------------------------------------------------------------------------
  // 1. Priority #0A — Pre-Archive (DUE-18xxx) vs Post-Archive (DUE-10xxx) Twin Dedup
  // -------------------------------------------------------------------------
  const sampleRows = [
    // Post-archive canonical row (Tier 1) + Pre-archive twin (Tier 2) + Portal mirror (Tier 3)
    { formId: 'DUE-10042', ymd: '2026-12-03', kind: 'DUE', branch: 'RJ - Jaipur - Brahmpuri', enrolmentId: '2611-26501', studentOrTitle: 'Ananya Sharma', amountRs: 12000 },
    { formId: 'DUE-18190', ymd: '2026-12-03', kind: 'DUE', branch: 'RJ - Jaipur - Brahmpuri', enrolmentId: '2611-26501', studentOrTitle: 'Ananya Sharma', amountRs: 12000 },
    { formId: 'DUE_-1733219991', ymd: '2026-12-03', kind: 'DUE', branch: 'RJ - Jaipur - Brahmpuri', enrolmentId: '2611-26501', studentOrTitle: 'Ananya Sharma', amountRs: 12000 },
    // Legitimate same-day split payment within SAME Tier 2 (Samra Ghori pattern) — MUST KEEP BOTH!
    { formId: 'DUE-18101', ymd: '2026-12-02', kind: 'DUE', branch: 'RJ - Jaipur - Brahmpuri', enrolmentId: '2611-26519', studentOrTitle: 'Samra Ghori', amountRs: 10000 },
    { formId: 'DUE-18102', ymd: '2026-12-02', kind: 'DUE', branch: 'RJ - Jaipur - Brahmpuri', enrolmentId: '2611-26519', studentOrTitle: 'Samra Ghori', amountRs: 10000 }
  ];
  const deduped = truthV1212.deduplicateCanonicalFeeRowsV1212(sampleRows);
  assert.strictEqual(deduped.length, 3, `Expected 3 canonical rows (1 Ananya + 2 Samra split), got ${deduped.length}`);
  assert.ok(deduped.some((r) => r.formId === 'DUE-10042'), 'Post-archive DUE-10042 must win');
  assert.ok(!deduped.some((r) => r.formId === 'DUE-18190'), 'Pre-archive twin DUE-18190 must be dropped');
  assert.ok(!deduped.some((r) => r.formId === 'DUE_-1733219991'), 'Portal mirror twin must be dropped');
  assert.strictEqual(deduped.filter((r) => r.enrolmentId === '2611-26519').length, 2, 'Legitimate same-day split receipts must BOTH be preserved');
  assert.ok(truthV1212.CANONICAL_V751_RECEIPTS_CTE_SQL.includes('tier1a_kept') && truthV1212.CANONICAL_V751_RECEIPTS_CTE_SQL.includes('tier1b_kept'), 'SQL CTE must implement 3-tier deduplication');
  console.log('  [PASS] 1. Pre-Archive DUE-18xxx vs Post-Archive DUE-10xxx twin dedup + split preservation');

  // -------------------------------------------------------------------------
  // 2. Spin up Ephemeral Express App with Origin Lock + Website Bridge + v12.1.3 Routes
  // -------------------------------------------------------------------------
  const app = express();
  app.use(express.json());
  app.use(originV1138.createOriginLockMiddlewareV1138({
    getEnv: () => ({
      CF_ORIGIN_SECRET: 'cf-prod-secret-v1213',
      WEBSITE_BRIDGE_ORIGIN_KEY: 'website-bridge-key-v1213'
    })
  }));
  app.get('/health', (_req, res) => res.json({ ok: true }));
  app.get('/api/v70/fees', (_req, res) => res.json({ ok: true, courses: ['Data Analytics', 'Python'] }));
  app.get('/api/v1180/alumni/verify', (_req, res) => res.json({ ok: true, verified: true }));
  app.get('/api/v70/dl/brochure/:code', (req, res) => res.json({ ok: true, code: req.params.code }));
  app.get('/api/v70/private-admin', (_req, res) => res.json({ ok: true }));
  v1213Engine.mountV1213CommsTasksBridgeRoutes(app, {
    getPool: () => null,
    samyakV700: v700,
    samyakV1212Truth: truthV1212
  });

  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const port = server.address().port;
  const cfHdr = { 'X-Samyak-Origin-Key': 'cf-prod-secret-v1213' };
  const webHdr = { 'X-Samyak-Origin-Key': 'website-bridge-key-v1213', Origin: 'https://samyakinfotech.com' };

  try {
    // 2A. Origin Lock + Website Bridge Verification
    const rHealth = await httpRequest(port, 'GET', '/health');
    assert.strictEqual(rHealth.status, 200, '/health must remain exempt');

    const rDirectBlock = await httpRequest(port, 'GET', '/api/v70/fees');
    assert.strictEqual(rDirectBlock.status, 403, 'Unauthenticated direct hit to /api/v70/fees MUST return 403 ORIGIN_LOCK_403');
    assert.strictEqual(rDirectBlock.json.code, 'ORIGIN_LOCK_403');

    const rBridgeFees = await httpRequest(port, 'GET', '/api/v70/fees', null, webHdr);
    assert.strictEqual(rBridgeFees.status, 200, 'Website Bridge key must unlock read-only /api/v70/fees');
    assert.strictEqual(rBridgeFees.headers['x-samyak-website-bridge'], 'verified-v1213');
    assert.strictEqual(rBridgeFees.headers['access-control-allow-origin'], 'https://samyakinfotech.com');

    const rBridgeVerify = await httpRequest(port, 'GET', '/api/v1180/alumni/verify', null, webHdr);
    assert.strictEqual(rBridgeVerify.status, 200, 'Website Bridge key must unlock /api/v1180/alumni/verify');

    const rBridgeBrochure = await httpRequest(port, 'GET', '/api/v70/dl/brochure/SMYK-034', null, webHdr);
    assert.strictEqual(rBridgeBrochure.status, 200, 'Website Bridge key must unlock /api/v70/dl/brochure/:code');

    const rBridgeBlockPrivate = await httpRequest(port, 'GET', '/api/v70/private-admin', null, webHdr);
    assert.strictEqual(rBridgeBlockPrivate.status, 403, 'Website Bridge key MUST NOT unlock non-bridge private endpoints');
    console.log('  [PASS] 2. Website Bridge allowlist verified without weakening ORIGIN_LOCK_403');

    // 2B. Cross-Module Parity API (CMD 200 zeroVariance, non-CMD 403)
    const rParityCmd = await httpRequest(port, 'GET', '/api/v1213/parity/cross-module?email=mmittal2000@gmail.com', null, cfHdr);
    assert.strictEqual(rParityCmd.status, 200);
    assert.strictEqual(rParityCmd.json.zeroRupeeVariance, true);
    assert.strictEqual(rParityCmd.json.zeroStudentVariance, true);

    const rParity403 = await httpRequest(port, 'GET', '/api/v1213/parity/cross-module?email=counselor@gmail.com', null, cfHdr);
    assert.strictEqual(rParity403.status, 403);
    assert.ok(rParity403.json.whatFailed && rParity403.json.why && rParity403.json.howToFix, '403 must return crisp What/Why/HowToFix feedback');
    console.log('  [PASS] 3. Cross-Module Parity API (CMD 200 ₹0 variance, Non-CMD 403 crisp feedback)');

    // 2C. Universal 7-Role SSO Verification (LOWER(TRIM(email)) + friendly unregistered message)
    const rSsoCmd = await httpRequest(port, 'POST', '/api/v1213/auth/sso-verify', { email: '  MMittal2000@googlemail.com  ' }, cfHdr);
    assert.strictEqual(rSsoCmd.status, 200);
    assert.strictEqual(rSsoCmd.json.normalizedEmail, 'mmittal2000@gmail.com');
    assert.strictEqual(rSsoCmd.json.roleBucket, 'CMD');
    assert.strictEqual(rSsoCmd.json.supportedRoles.length, 7);

    const rSsoBad = await httpRequest(port, 'POST', '/api/v1213/auth/sso-verify', { email: 'random.unknown.stranger999@gmail.com' }, cfHdr);
    assert.strictEqual(rSsoBad.status, 403);
    assert.strictEqual(rSsoBad.json.code, 'SSO_USER_UNREGISTERED');
    assert.ok(rSsoBad.json.whatFailed && rSsoBad.json.howToFix, 'Unregistered SSO must return friendly What/HowToFix');
    console.log('  [PASS] 4. Universal 7-role SSO email normalization & friendly unregistered guidance');

    // 2D. Role & Context-Scoped 1-Tap Branch Location Kits (3-5 lines, zero Demo, Helpline Separation)
    const rKitCmd = await httpRequest(port, 'GET', '/api/v1213/comms/location-kit?email=mmittal2000@gmail.com&context=NEW_LEAD&studentName=Riya', null, cfHdr);
    assert.strictEqual(rKitCmd.status, 200);
    assert.strictEqual(rKitCmd.json.canSelectOtherBranches, true, 'CMD must get clubbed 1-tap branch selector');
    assert.ok(rKitCmd.json.availableBranches.length >= 20, 'CMD must see full branch catalog');
    assert.ok(rKitCmd.json.templates.length >= 3 && rKitCmd.json.templates.length <= 5, 'Context-scoped kit must return strictly 3-5 templates');
    assert.strictEqual(rKitCmd.json.commsLint.ok, true, `Comms lint failed: ${JSON.stringify(rKitCmd.json.commsLint)}`);
    assert.strictEqual(rKitCmd.json.helpline, '9.105.106.105');

    const rKitFr = await httpRequest(port, 'GET', '/api/v1213/comms/location-kit?email=mmittal2000@gmail.com&context=FRANCHISE_B2B&studentName=Rajesh', null, cfHdr);
    assert.strictEqual(rKitFr.status, 200);
    assert.strictEqual(rKitFr.json.helpline, '74138.50777 & 74138.10777');
    assert.strictEqual(rKitFr.json.commsLint.ok, true, 'Franchise B2B templates must pass helpline & zero-Demo lint');

    // Single-branch counselor must NOT be able to request another branch (403 BRANCH_SCOPE_FORBIDDEN)
    const rKitCoun = await httpRequest(port, 'GET', '/api/v1213/comms/location-kit?email=counselor.test@gmail.com&viewAsRole=Counselor&context=VISIT_LOCATION&branch=MH%20-%20Pune%20-%20Lohegaon', null, cfHdr);
    assert.strictEqual(rKitCoun.status, 403, 'Single-branch counselor requesting unauthorized branch must get 403');
    assert.strictEqual(rKitCoun.json.code, 'BRANCH_SCOPE_FORBIDDEN');
    console.log('  [PASS] 5. Role & Context-Scoped 1-Tap Location Kits (3-5 lines, 0 Demo, strict Retail/Franchise & Branch RBAC)');

    // 2E. 2-in-1 Projects & Tasks Hub (TickTick Simple + Pro Org Charts)
    const rTaskCreate = await httpRequest(port, 'POST', '/api/v1213/tasks?email=mmittal2000@gmail.com', {
      title: 'Follow up with Pratap Nagar Dec batch',
      duePreset: 'today',
      projectName: 'Dec Admissions',
      priority: 'HIGH'
    }, cfHdr);
    assert.strictEqual(rTaskCreate.status, 201);
    assert.ok(rTaskCreate.json.taskId, 'Task creation must return crisp taskId');
    const tid = rTaskCreate.json.taskId;

    const rTaskSnooze = await httpRequest(port, 'PATCH', `/api/v1213/tasks/${tid}?email=mmittal2000@gmail.com`, { snoozePreset: 'tomorrow' }, cfHdr);
    assert.strictEqual(rTaskSnooze.status, 200);
    assert.strictEqual(rTaskSnooze.json.task.status, 'SNOOZED');

    const rTaskDone = await httpRequest(port, 'PATCH', `/api/v1213/tasks/${tid}?email=mmittal2000@gmail.com`, { status: 'DONE' }, cfHdr);
    assert.strictEqual(rTaskDone.status, 200);
    assert.strictEqual(rTaskDone.json.task.status, 'DONE');

    const rTasksList = await httpRequest(port, 'GET', '/api/v1213/tasks?email=mmittal2000@gmail.com&mode=pro&filter=all', null, cfHdr);
    assert.strictEqual(rTasksList.status, 200);
    assert.strictEqual(rTasksList.json.analytics.completionDonut.done, 1);
    assert.strictEqual(rTasksList.json.analytics.completionDonut.completionPct, 100);
    assert.strictEqual(rTasksList.json.analytics.overdueSparkline7d.length, 7);
    console.log('  [PASS] 6. 2-in-1 Projects & Tasks Hub (Quick-Add, 1-Click Snooze, 1-Click Done, Pro Org SVG Analytics)');
  } finally {
    server.close();
  }

  // -------------------------------------------------------------------------
  // 3. Frontend Bundle, 3D Tactile Bento CSS & "? Guide Me" Tour Asset Verification
  // -------------------------------------------------------------------------
  const cdnDir = path.join(__dirname, '..', 'public', 'portal-cdn', 'v260');
  const rawJs = fs.readFileSync(path.join(cdnDir, 'samyak-v1213-reliability-kits-tasks-bento.js'), 'utf8');
  const minJs = fs.readFileSync(path.join(cdnDir, 'samyak-v1213-reliability-kits-tasks-bento.min.js'), 'utf8');
  const css = fs.readFileSync(path.join(cdnDir, 'samyak-v1130-zen-focus.css'), 'utf8');

  assert.ok(rawJs.includes('SamyakV1213FormGuard') && rawJs.includes('Saving...') && rawJs.includes('Reset Filters'), 'Zero-Dilemma Form Guard + Reset Filters missing');
  assert.ok(rawJs.includes('openBranchLocationKitDrawerV1213') && rawJs.includes('openTasksHubV1213'), 'Location Kit & 2-in-1 Tasks Hub launchers missing');
  assert.ok(rawJs.includes('startSamyakGuideMeTourV1213') && rawJs.includes('samyakMuseTakeMeThereV1213'), '? Guide Me & Muse Take Me There missing');
  assert.ok(minJs.length > 2000 && minJs.length < rawJs.length, 'esbuild minified v12.1.3 bundle must be smaller than source');
  assert.ok(css.includes('.smyk1213-bento-3d') && css.includes('html[data-theme-mode="night"] .smyk1213-bento-3d') && css.includes('html[data-theme-mode="eyecare"] .smyk1213-bento-3d'), '3D Tactile Bento CSS must support Day, Night & Eye-Care');
  console.log('  [PASS] 7. Frontend v12.1.3 esbuild bundle, 3D Tactile Bento CSS & "? Guide Me" Spotlight verified');

  console.log('=== [GATE 121] ALL 7/7 CHECKS PASSED ===');
})().catch((err) => {
  console.error('[GATE 121 FAILED]', err);
  process.exit(1);
});
