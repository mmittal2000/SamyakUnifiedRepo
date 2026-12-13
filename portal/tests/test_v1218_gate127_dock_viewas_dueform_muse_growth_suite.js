'use strict';
/**
 * ============================================================================
 * GATE 127 REGRESSION SUITE — v12.1.8
 * 1. Right-Edge Dock >= 769px Visible + 68px Gutter + Top-Bar Forms Pin + Single More Menu
 * 2. View-As Security Matrix (CMD + Admin ONLY, Anti-CMD 403 Lock, Counselor/Partner 403)
 * 3. Counselor Rakhi Branch Scope (Head Office + RJ - Jaipur - Gopalpura) & Bulk Grid Edit 403
 * 4. Due Fee Form Overlap Fix + Kill "All 6 Courses" Stub
 * 5. Living 3D Muse (True-Transparent WebP + Blink/Gaze/Wave) & Non-CMD Copy/Print Guard
 * 6. Aggressive 1-2-3 Growth Tasks (ALL 144+ Branches + Afroz + Placement) + Mon/Thu IndexNow
 * ============================================================================
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const http = require('http');
const express = require('express');

const samyakV700 = require('../server/samyak_v700_apple_os_engine');
const samyakV830 = require('../server/samyak_v830_saturday_8capabilities_and_eod_engine');
const samyakV1213 = require('../server/samyak_v1213_comms_tasks_bridge_engine');
const samyakV1218Growth = require('../server/samyak_v1218_growth_tasks_indexnow_engine');

function readText(rel) {
  return fs.readFileSync(path.join(__dirname, '..', rel), 'utf8');
}

function httpReq(port, method, reqPath, bodyObj) {
  return new Promise((resolve, reject) => {
    const payload = bodyObj ? JSON.stringify(bodyObj) : null;
    const req = http.request({
      hostname: '127.0.0.1',
      port,
      path: reqPath,
      method,
      headers: payload ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } : {}
    }, (res) => {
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
  console.log('=== [Gate 127] v12.1.8 Dock, View-As, Due Form, Living Muse, Growth Tasks & Print Guard ===');

  // 1. CSS & JS Static Contracts (Right-Edge Dock >=769px, 68px Gutter, Single More, Top Forms, Print Guard)
  const zenCss = readText('public/portal-cdn/v260/samyak-v1130-zen-focus.css');
  const v970Css = readText('public/portal-cdn/v260/samyak-v970-muse3d-clean-ui-roles.css');
  const v982Css = readText('public/portal-cdn/v260/samyak-v982-buddy-dropdowns-declutter.css');
  const v970Js = readText('public/portal-cdn/v260/samyak-v970-muse3d-clean-ui-roles.js');
  const appleJs = readText('public/portal-cdn/v260/samyak-v700-apple-os.js');
  const museJs = readText('public/portal-cdn/v260/samyak_muse_companion_v1080.js');
  const tasksJs = readText('public/portal-cdn/v260/samyak-v1213-reliability-kits-tasks-bento.js');

  assert(zenCss.includes('@media (min-width: 769px)'), 'Zen CSS must keep Right-Edge Dock visible at >= 769px');
  assert(zenCss.includes('padding-right: 68px'), 'Zen CSS must reserve 68px right gutter for dock');
  assert(zenCss.includes('max-height: calc(100vh - 96px)'), '+ Forms flyout must be viewport-bounded');
  assert(!v970Css.includes('@media (max-width: 960px)'), 'v970 CSS must NOT hide dock at 960px');
  assert(!v982Css.includes('translate(calc(100% - 7px)'), 'v982 CSS must NOT auto-tuck dock off-screen');
  assert(v970Js.includes('[data-v1135-more-btn="1"]'), 'v970 JS must merge into existing More button (single More menu)');
  assert(appleJs.includes('smyk1218TopFormsPinBtn'), 'Top nav must pin Forms button');
  assert(appleJs.includes('smyk1218TopViewAsBtn'), 'Top header must render always-visible View As button for CMD+Admin');
  assert(appleJs.includes('smyk1218-course-combo'), 'Due Fee Form must use single bounded searchable course combobox');
  assert(appleJs.includes('smyk1218-enrol-fetch-wrap'), 'Due Fee Form must wrap Enrolment ID + Auto Fetch cleanly');
  assert(!appleJs.includes('All 6 Courses'), 'Must eliminate "All 6 Courses" stub string');
  assert(zenCss.includes('data-smyk-role-guard="non-cmd"'), 'Zen CSS must include Non-CMD copy/print guard');
  assert(appleJs.includes('printOfficialSingleDocV1218'), 'Apple OS JS must expose official single-doc print helper');
  assert(tasksJs.includes('smyk1218-task-howto') && tasksJs.includes('📖 How To'), 'Tasks UI must render expandable 30s How To guides');
  console.log('  [PASS] 1. Dock >=769px, 68px gutter, Single More, Top Forms Pin, Due Form fix & Non-CMD Print Guard verified');

  // 2. Living 3D Muse Asset & Animation Checks
  const museWebpPath = path.join(__dirname, '..', 'public', 'portal-cdn', 'v260', 'muse-3d.webp');
  assert(fs.existsSync(museWebpPath), 'muse-3d.webp must exist');
  const museStat = fs.statSync(museWebpPath);
  assert(museStat.size > 1500 && museStat.size < 25000, `muse-3d.webp must be lightweight (<25KB), got ${museStat.size}`);
  assert(museJs.includes('is-blinking') && museJs.includes('--muse-tilt-x') && museJs.includes('smykMuseWave1218'), 'Muse must include 60fps blink, cursor gaze tilt, and hover wave');
  console.log(`  [PASS] 2. Living 3D Muse verified (muse-3d.webp=${museStat.size}B, blink + gaze + wave active)`);

  // 3. Counselor Rakhi Branch Scope Fix (Head Office + RJ - Jaipur - Gopalpura ONLY, never 160 branches)
  const rakhiAccess = samyakV700.classifyViewerAccessV700('rakhisharma8696901279@gmail.com');
  assert.strictEqual(rakhiAccess.canViewAllBranches, false, 'Counselor Rakhi must NOT have canViewAllBranches=true');
  assert.strictEqual(rakhiAccess.canUseViewAsV1218, false, 'Counselor Rakhi must NOT have View As access');
  assert.strictEqual(rakhiAccess.canBulkGridEdit, false, 'Counselor Rakhi must NOT have Bulk Grid Edit access');
  assert.deepStrictEqual(
    rakhiAccess.allowedBranches,
    ['Head Office', 'RJ - Jaipur - Gopalpura'],
    `Rakhi allowedBranches mismatch: ${JSON.stringify(rakhiAccess.allowedBranches)}`
  );
  console.log(`  [PASS] 3. Counselor Rakhi strict branch scope verified: ${JSON.stringify(rakhiAccess.allowedBranches)}`);

  // 4. Live Express Route Security Matrix (View-As CMD+Admin + Anti-CMD Lock + Bulk Grid Edit 403 + Growth Tasks + IndexNow)
  const app = express();
  app.use(express.json());
  samyakV700.mountV700Routes(app, () => null);
  samyakV830.mountV830Routes(app, { getPool: () => null, samyakV700 });
  samyakV1213.mountV1213CommsTasksBridgeRoutes(app, { getPool: () => null, samyakV700 });
  samyakV1218Growth.mountV1218GrowthTasksIndexNowRoutes(app, { getPool: () => null, samyakV700 });

  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const port = server.address().port;

  try {
    // 4A. CMD View-As Directory -> 200
    const rCmdDir = await httpReq(port, 'GET', '/api/v1133/view-as/directory?realEmail=mmittal2000@gmail.com');
    assert.strictEqual(rCmdDir.status, 200);
    assert.strictEqual(rCmdDir.json.ok, true);
    assert.strictEqual(rCmdDir.json.cmdOnly, true);
    assert.strictEqual(rCmdDir.json.antiCmdLockActive, false);

    // 4B. Admin/Sub-Admin View-As Directory -> 200, CMD strictly EXCLUDED from directory & presets
    const rAdmDir = await httpReq(port, 'GET', '/api/v1133/view-as/directory?realEmail=monikasain223@gmail.com');
    assert.strictEqual(rAdmDir.status, 200);
    assert.strictEqual(rAdmDir.json.ok, true);
    assert.strictEqual(rAdmDir.json.antiCmdLockActive, true);
    const hasCmdStaff = (rAdmDir.json.staffDirectory || []).some((u) => /mmittal2000@gmail\.com|manish\s*mittal|superadmin|\bcmd\b/i.test(`${u.email} ${u.name} ${u.role}`));
    const hasCmdPreset = (rAdmDir.json.presets || []).some((p) => p.id === 'CMD_SELF' || /\bcmd\b/i.test(String(p.role || '')));
    assert.strictEqual(hasCmdStaff, false, 'Admin View-As directory MUST exclude CMD');
    assert.strictEqual(hasCmdPreset, false, 'Admin View-As presets MUST exclude CMD');

    // 4C. Admin attempting to impersonate CMD -> Hard 403 ANTI_CMD_IMPERSONATION_LOCK
    const rAntiCmd1 = await httpReq(port, 'POST', '/api/v1133/view-as/preview', {
      realEmail: 'monikasain223@gmail.com',
      targetEmail: 'mmittal2000@gmail.com'
    });
    assert.strictEqual(rAntiCmd1.status, 403);
    assert.strictEqual(rAntiCmd1.json.code, 'ANTI_CMD_IMPERSONATION_LOCK');

    const rAntiCmd2 = await httpReq(port, 'POST', '/api/v1133/view-as/preview', {
      realEmail: 'monikasain223@gmail.com',
      presetId: 'CMD_SELF'
    });
    assert.strictEqual(rAntiCmd2.status, 403);
    assert.strictEqual(rAntiCmd2.json.code, 'ANTI_CMD_IMPERSONATION_LOCK');

    // 4D. Admin previewing Counselor -> 200 OK
    const rAdmCounselor = await httpReq(port, 'POST', '/api/v1133/view-as/preview', {
      realEmail: 'monikasain223@gmail.com',
      targetEmail: 'rakhisharma8696901279@gmail.com'
    });
    assert.strictEqual(rAdmCounselor.status, 200);
    assert.strictEqual(rAdmCounselor.json.ok, true);

    // 4E. Counselor, Accounts, Partner -> 403 on View-As
    for (const nonAdmin of ['rakhisharma8696901279@gmail.com', 'speedwapen@gmail.com', 'accounts@samyakinfotech.com']) {
      const rDeny = await httpReq(port, 'GET', `/api/v1133/view-as/directory?realEmail=${encodeURIComponent(nonAdmin)}`);
      assert.strictEqual(rDeny.status, 403, `Expected 403 View-As for ${nonAdmin}, got ${rDeny.status}`);
    }
    console.log('  [PASS] 4. View-As Security Matrix (CMD 200, Admin 200 + Anti-CMD 403 Lock, Non-Admin 403) verified');

    // 5. Bulk Grid Edit hard 403 for Counselor
    const rBulkDeny = await httpReq(port, 'POST', '/api/v83/students/batch-quick-edit?email=rakhisharma8696901279@gmail.com', {
      email: 'rakhisharma8696901279@gmail.com',
      edits: [{ enrolment_id: 'TEST-1', batch_code: 'B1' }]
    });
    assert.strictEqual(rBulkDeny.status, 403, `Expected 403 Bulk Grid Edit for Counselor, got ${rBulkDeny.status}`);
    assert.strictEqual(rBulkDeny.json.code, 'BULK_GRID_EDIT_ADMIN_ONLY');
    console.log('  [PASS] 5. Bulk Grid Edit hard 403 for Counselor verified');

    // 6. Aggressive 1-2-3 Growth Tasks (All 144+ Branches: Brand-Owned + JV + Franchise + Afroz + Placement) & IndexNow
    const rGrowth = await httpReq(port, 'GET', '/api/v1218/growth-tasks/summary');
    assert.strictEqual(rGrowth.status, 200);
    assert.strictEqual(rGrowth.json.ok, true);
    assert.strictEqual(rGrowth.json.unconditionalAllBranches, true);
    assert(rGrowth.json.branchCount >= 144, `Expected >= 144 active branches, got ${rGrowth.json.branchCount}`);
    assert(rGrowth.json.brandOwnedCount >= 25, `Expected >= 25 brand-owned branches, got ${rGrowth.json.brandOwnedCount}`);
    assert(rGrowth.json.franchiseJvCount >= 100, `Expected >= 100 franchise/JV branches, got ${rGrowth.json.franchiseJvCount}`);
    assert(rGrowth.json.afrozTasksCount >= 3, 'Expected >= 3 Afroz SEO tasks');
    assert(rGrowth.json.placementTasksCount >= 2, 'Expected >= 2 Placement Cell tasks');
    const sampleTask = rGrowth.json.sampleBranchTasks[0];
    assert(sampleTask.notes.includes('1.') && sampleTask.notes.includes('2.') && sampleTask.notes.includes('3.'), 'Growth task must have 1-2-3 steps');
    assert(sampleTask.howtoGuide.includes('EN (30s Guide)') && /[\u0900-\u097F]/.test(sampleTask.howtoGuide), 'Growth task How To must include English + pure Devanagari Hindi');

    const rIdxStatus = await httpReq(port, 'GET', '/api/v1218/seo/indexnow-status');
    assert.strictEqual(rIdxStatus.status, 200);
    assert(rIdxStatus.json.urlCount >= 185, `Expected >= 185 IndexNow priority URLs, got ${rIdxStatus.json.urlCount}`);
    const rIdxPing = await httpReq(port, 'POST', '/api/v1218/seo/indexnow-ping', { email: 'afroz@samyakinfotech.com', dryRun: true });
    assert.strictEqual(rIdxPing.status, 200);
    assert.strictEqual(rIdxPing.json.ok, true);
    assert.strictEqual(rIdxPing.json.urlCount, rIdxStatus.json.urlCount);
    const rIdxDeny = await httpReq(port, 'POST', '/api/v1218/seo/indexnow-ping', { email: 'rakhisharma8696901279@gmail.com', dryRun: true });
    assert.strictEqual(rIdxDeny.status, 403);
    console.log(`  [PASS] 6. Growth Tasks (${rGrowth.json.branchCount} branches: ${rGrowth.json.brandOwnedCount} BO + ${rGrowth.json.franchiseJvCount} JV/Franchise, ${rGrowth.json.totalConfiguredTasks} tasks, Afroz=${rGrowth.json.afrozTasksCount}, Placement=${rGrowth.json.placementTasksCount}) + IndexNow (${rIdxStatus.json.urlCount} URLs, Mon/Thu) verified`);
  } finally {
    server.close();
  }

  console.log('=== [Gate 127] ALL 6 CHECKS PASSED (0 FAILURES) ===');
})().catch((err) => {
  console.error('[Gate 127] FAILED:', err);
  process.exit(1);
});
