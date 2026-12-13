'use strict';
/**
 * ============================================================================
 * GATE 135 — v12.1.16 DELETE-FIRST UI/NAV/KANHA, REAL P&L/STAFF/RULES,
 * UNIFIED FORMS, CASH-TO-HO, CMD CASH RESET, 8-ROLE 1-PAGE PDF & ENERGY PACK
 * ============================================================================
 */
const assert = require('assert');
const fs = require('fs');
const http = require('http');
const path = require('path');
const express = require('express');

const v12116 = require('../server/samyak_v12116_capstone_os_engine');
const v1150 = require('../server/samyak_v1150_dual_pnl_coach_engine');
const v1098 = require('../server/samyak_v1098_rules_policy_control_center_engine');
const v1170 = require('../server/samyak_v1170_accountability_antibluff_trends_engine');

const ROOT = path.resolve(__dirname, '..', '..');
const CDN = path.join(ROOT, 'portal', 'public', 'portal-cdn', 'v260');

function reqJson(port, method, reqPath, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const payload = body != null ? Buffer.from(JSON.stringify(body)) : null;
    const req = http.request({
      host: '127.0.0.1',
      port,
      method,
      path: reqPath,
      headers: Object.assign(
        payload ? { 'Content-Type': 'application/json', 'Content-Length': payload.length } : {},
        headers
      )
    }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const buf = Buffer.concat(chunks);
        let parsed = null;
        try { parsed = JSON.parse(buf.toString('utf8')); } catch (_e) {}
        resolve({ status: res.statusCode, headers: res.headers, body: parsed, raw: buf });
      });
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

(async () => {
  console.log('\n=== GATE 135 (v12.1.16 DELETE-FIRST OS, FORMS, CASH-TO-HO, CMD RESET, PDF & KANHA) SUITE ===');

  // 135.1 Delete-First UI, Anti-Flicker & Clean Ask Kanha Guards
  const museSrc = fs.readFileSync(path.join(CDN, 'samyak_muse_companion_v1080.js'), 'utf8');
  const polishSrc = fs.readFileSync(path.join(CDN, 'samyak-v12111-subtab-isolation-polish.js'), 'utf8');
  const v990Src = fs.readFileSync(path.join(CDN, 'samyak-v990-quality-forensics-ux.js'), 'utf8');
  const v840Src = fs.readFileSync(path.join(CDN, 'samyak-v840-ecosystem-lms-student.js'), 'utf8');
  const v700Src = fs.readFileSync(path.join(CDN, 'samyak-v700-apple-os.js'), 'utf8');
  const rulesUiSrc = fs.readFileSync(path.join(CDN, 'samyak-v1098-rules-control-center.js'), 'utf8');
  const zenCss = fs.readFileSync(path.join(CDN, 'samyak-v1130-zen-focus.css'), 'utf8');

  assert.ok(!museSrc.includes('Sipping masala chai'), 'Legacy "Sipping masala chai" MUST be deleted');
  assert.ok(!museSrc.includes('🇬🇧'), 'Legacy UK flag 🇬🇧 MUST be deleted');
  assert.ok(!museSrc.includes('🎨 Companions'), 'Legacy Companions tab MUST be deleted');
  assert.ok(museSrc.includes('min-height: 260px !important'), 'Kanha chat body must enforce min-height: 260px');
  assert.ok(museSrc.includes('smykKanhaFluteBtn') && museSrc.includes('smykMuseVoiceMicBtn'), 'Kanha must render clean Talk & Bansuri controls');
  assert.ok(v990Src.includes("const strayPill = document.getElementById('smyk990LaunchPill')"), 'Audit & Heal v9.9 pill must be unplugged');
  assert.ok(v840Src.includes('Unplug duplicate Peaceful Module Assignment Studio'), 'Duplicate Peaceful Module Assignment Studio mount in v840 must be unplugged');
  assert.ok(v700Src.includes("STATE.activeTab !== 'TASKS' && STATE.activeTab !== 'ADMIN'"), 'Personal Action Queue must be restricted to TASKS & ADMIN');
  assert.ok(v700Src.includes("nextTab === 'STUDENTS' && !optSubTab && STATE.subTab.STUDENTS === 'ALL_FORMS'"), 'Forms -> Students click #1 reset must be wired');
  assert.ok(!polishSrc.includes('applyV12111PolishPass();\n  }, 1600'), '1.6s anti-flicker setInterval loop must be deleted');
  assert.ok(!rulesUiSrc.includes('setInterval(injectMenuLinkIfAuthorized'), 'Rules 4s setInterval loop must be deleted');
  assert.ok(zenCss.includes('padding-bottom: 96px !important'), 'Workspace bottom clearance >= 96px must be enforced');
  assert.ok(zenCss.includes('data-krishna-phase="morning"') && zenCss.includes('smykMorPankh12116'), 'Always-On Krishna Energy Pack CSS must be mounted');
  console.log('  [PASS] 135.1 Delete-First UI, Anti-Flicker, Clean Ask Kanha & Krishna Energy CSS Verified');

  // 135.2 Real Branch P&L Margin %, Rules 35+ Policies & Staff Accountability View Modes
  const pnlRes = v1150.computeDualLayerBranchPnl({ allocationMode: 'REVENUE_SHARE', periodMode: 'DEC_MTD_PRORATA', proRataFactor: 13 / 31 });
  assert.ok(typeof pnlRes.totals.abs_margin_pct === 'number' && typeof pnlRes.totals.net_margin_pct === 'number', 'Branch P&L must compute real abs_margin_pct and net_margin_pct');
  assert.ok(pnlRes.shared_scale_max_inr > 0 && pnlRes.branches[0].city_branch_label, 'Branch P&L must include shared_scale_max_inr and city_branch_label');
  assert.ok(v1098.SEEDED_PORTAL_RULES_V1098.length >= 35, `Expected >= 35 seeded rules across 7 categories, got ${v1098.SEEDED_PORTAL_RULES_V1098.length}`);
  console.log(`  [PASS] 135.2 Branch P&L Metrics & ${v1098.SEEDED_PORTAL_RULES_V1098.length} Seeded Rules Across 7 Categories Verified`);

  // 135.3 Live Express E2E: Origin Lock, Unified Counselor Form, Cash-to-HO, CMD Cash Reset, Onboarding, Leave, Profile Photo & 8-Role 1-Page PDF
  const app = express();
  app.use(express.json({ limit: '2mb' }));
  v12116.mountV12116CapstoneOsRoutes(app, { getPool: () => null });
  v1170.mountV1170AccountabilityTrendsRoutes(app, { getPool: () => null });
  const srv = await new Promise((resolve) => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
  const port = srv.address().port;

  try {
    // 135.3A Single Canonical Form Origin Lock (403 without token -> 200 with token)
    const bypass = await reqJson(port, 'POST', '/api/v12116/forms/counselor-cash-expense?email=rakhi.sharma.samyak@gmail.com', {
      entryKind: 'HANDOVER_DEPOSIT', branch: 'RJ - Jaipur - Gopalpura', amountRs: 5000, paymentMode: 'Cash', givenTo: 'Zahid'
    });
    assert.strictEqual(bypass.status, 403, 'External form submission without Portal Form Origin Token must return HTTP 403');

    const tokRakhi = (await reqJson(port, 'GET', '/api/v12116/forms/origin-token?email=rakhi.sharma.samyak@gmail.com')).body.formOriginToken;
    assert.ok(tokRakhi && tokRakhi.length > 20, 'Authenticated user must receive valid Portal Form Origin Token');

    const okCash = await reqJson(port, 'POST', '/api/v12116/forms/counselor-cash-expense?email=rakhi.sharma.samyak@gmail.com', {
      entryKind: 'HANDOVER_DEPOSIT', branch: 'RJ - Jaipur - Gopalpura', amountRs: 5000, paymentMode: 'Cash', givenTo: 'Zahid'
    }, { 'x-samyak-form-origin-token': tokRakhi });
    assert.strictEqual(okCash.status, 200, 'Valid Counselor Cash handover to designated custodian Zahid must succeed');

    const tokPartner = (await reqJson(port, 'GET', '/api/v12116/forms/origin-token?email=arpita.johary@gmail.com')).body.formOriginToken;
    const frExpBlock = await reqJson(port, 'POST', '/api/v12116/forms/counselor-cash-expense?email=arpita.johary@gmail.com', {
      entryKind: 'BRANCH_EXPENSE', branch: 'HR - Gurugram - Sector-14', amountRs: 1200
    }, { 'x-samyak-form-origin-token': tokPartner });
    assert.strictEqual(frExpBlock.status, 403, 'Franchise/JV Branch Expense submission MUST return HTTP 403');
    console.log('  [PASS] 135.3A Single Canonical Form Origin Lock & Unified Counselor Form Verified');

    // 135.3B Custodian-Only Cash to HO (403 non-custodian, 403 peer-custodian, 200 Shankar Auto-Credit +)
    const nonCustHo = await reqJson(port, 'POST', '/api/v12116/forms/cash-to-ho?email=rakhi.sharma.samyak@gmail.com', {
      destination: 'CMD_OFFICE', amountRs: 10000
    }, { 'x-samyak-form-origin-token': tokRakhi });
    assert.strictEqual(nonCustHo.status, 403, 'Non-custodian Cash to HO MUST return HTTP 403');

    const tokZahid = (await reqJson(port, 'GET', '/api/v12116/forms/origin-token?email=khanmdzahid@gmail.com')).body.formOriginToken;
    const peerCustBlock = await reqJson(port, 'POST', '/api/v12116/forms/cash-to-ho?email=khanmdzahid@gmail.com', {
      destination: 'ANKIT_HANDOVER', amountRs: 10000
    }, { 'x-samyak-form-origin-token': tokZahid });
    assert.strictEqual(peerCustBlock.status, 403, 'Custodian-to-custodian handover MUST return HTTP 403');

    const shankarOk = await reqJson(port, 'POST', '/api/v12116/forms/cash-to-ho?email=khanmdzahid@gmail.com', {
      destination: 'SHANKAR_HANDOVER', amountRs: 25000, remarks: 'Weekly HO transfer'
    }, { 'x-samyak-form-origin-token': tokZahid });
    assert.strictEqual(shankarOk.status, 200, 'Zahid Cash to HO -> Shankar must return 200');
    assert.strictEqual(shankarOk.body.record.shankarAutoCredited, true, 'Handover to Shankar must immediately auto-credit Shankar Hisab-Kitab (+)');
    console.log('  [PASS] 135.3B Custodian-Only Cash to HO & Shankar Hisab Auto-Credit Verified');

    // 135.3C CMD-Only 1-Click Settle & Reset Branch Cash (403 non-CMD, 403 View-As, 200 CMD non-destructive)
    const rstNonCmd = await reqJson(port, 'GET', '/api/v12116/cmd/branch-cash-reset/preview?email=khanmdzahid@gmail.com&branch=RJ%20-%20Jaipur%20-%20Gopalpura');
    assert.strictEqual(rstNonCmd.status, 403, 'Non-CMD branch cash reset preview MUST return 403');
    const rstViewAs = await reqJson(port, 'GET', '/api/v12116/cmd/branch-cash-reset/preview?email=mmittal2000@gmail.com&viewAs=counselor&branch=RJ%20-%20Jaipur%20-%20Gopalpura');
    assert.strictEqual(rstViewAs.status, 403, 'CMD View-As branch cash reset MUST return 403');
    const rstPrev = await reqJson(port, 'GET', '/api/v12116/cmd/branch-cash-reset/preview?email=mmittal2000@gmail.com&branch=RJ%20-%20Jaipur%20-%20Gopalpura');
    assert.strictEqual(rstPrev.status, 200, 'Real CMD preview must return 200');
    const rstExec = await reqJson(port, 'POST', '/api/v12116/cmd/branch-cash-reset/execute?email=mmittal2000@gmail.com', {
      branch: 'RJ - Jaipur - Gopalpura', confirmed: true, reason: 'Clean Dec-13 cutoff'
    });
    assert.strictEqual(rstExec.status, 200, 'Real CMD execute must return 200');
    assert.strictEqual(rstExec.body.record.status, 'CMD_FORCE_SETTLED');
    assert.strictEqual(rstExec.body.record.historicalRowsDeleted, 0, 'Zero rows may ever be deleted');
    assert.strictEqual(rstExec.body.record.newUnsettledCashInHandRs, 0, 'Unsettled cash-in-hand resets cleanly to ₹0');
    console.log('  [PASS] 135.3C CMD-Only 1-Click Settle & Reset Branch Cash Verified (403 Non-CMD/View-As, 0 Deletes)');

    // 135.3D Staff Onboarding Self-Update (Salary 403 Lock + Rakesh -> Meghna Backup -> CMD Final Merge) & Approval-Gated Leave
    const lockedMut = await reqJson(port, 'POST', '/api/v12116/hr/onboarding-self?email=rakhi.sharma.samyak@gmail.com', { salary: 95000, mobile: '9876543210' });
    assert.strictEqual(lockedMut.status, 403, 'Self-editing Salary MUST return HTTP 403');
    const onbSub = await reqJson(port, 'POST', '/api/v12116/hr/onboarding-self?email=rakhi.sharma.samyak@gmail.com', {
      mobile: '9876543210', currentAddress: 'Gopalpura Jaipur', masterMobile: '9000000000', _simulateRakeshOnLeave: true
    });
    assert.strictEqual(onbSub.status, 200);
    assert.strictEqual(onbSub.body.record.stage1Assignee, 'meghnagupta@samyakinfotech.com', 'Meghna auto-backup must activate ONLY when Rakesh is on leave');
    assert.strictEqual(onbSub.body.record.discrepancies.length, 1, 'Master discrepancy must be flagged');
    const st1 = await reqJson(port, 'POST', '/api/v12116/hr/onboarding-self/review?email=meghnagupta@samyakinfotech.com', { reqId: onbSub.body.record.reqId, stage: 'STAGE1' });
    assert.strictEqual(st1.status, 200);
    const st2 = await reqJson(port, 'POST', '/api/v12116/hr/onboarding-self/review?email=mmittal2000@gmail.com', { reqId: onbSub.body.record.reqId, stage: 'STAGE2' });
    assert.strictEqual(st2.status, 200);
    assert.strictEqual(st2.body.record.status, 'MERGED_SYNCED');

    const lvApp = await reqJson(port, 'POST', '/api/v12116/hr/leave/apply?email=rakhi.sharma.samyak@gmail.com', {
      reason: 'Family function', startTs: '2026-12-15T09:00:00+05:30', endTs: '2026-12-16T19:00:00+05:30',
      taskHandover: 'Pending Dec due follow-ups', replacementEmail: 'neha.samyak@gmail.com', branch: 'RJ - Jaipur - Gopalpura'
    });
    assert.strictEqual(lvApp.status, 200);
    assert.strictEqual(lvApp.body.record.tempAccessGranted, false, 'Leave application must NOT grant temp branch access before approval');
    const lvAppr = await reqJson(port, 'POST', '/api/v12116/hr/leave/approve?email=rklodi95@gmail.com', { leaveId: lvApp.body.record.leaveId });
    assert.strictEqual(lvAppr.status, 200);
    assert.strictEqual(lvAppr.body.tempBranchAccess.autoExpiring, true, 'Approved leave must grant auto-expiring time-boxed branch access');
    assert.ok(lvAppr.body.notified.includes('neha.samyak@gmail.com'), 'Approval must notify replacement, Admins & HR');
    console.log('  [PASS] 135.3D Onboarding (Locked Salary + Meghna Backup + CMD Merge) & Approval-Gated Leave Verified');

    // 135.3E Staff Profile Photo (<30KB) + 8-Role 1-Page Printable PDF + 5-Min Power Sprint + Name-Wise Accountability
    const tinyWebp = 'data:image/webp;base64,' + Buffer.from('RIFF1234WEBPVP8 ').toString('base64');
    const phOk = await reqJson(port, 'POST', '/api/v12116/profile/photo?email=mmittal2000@gmail.com', { photoDataUrl: tinyWebp });
    assert.strictEqual(phOk.status, 200);
    const profMe = await reqJson(port, 'GET', '/api/v12116/profile/me?email=mmittal2000@gmail.com');
    assert.strictEqual(profMe.status, 200);
    assert.strictEqual(profMe.body.photoDataUrl, tinyWebp);

    for (const roleKey of Object.keys(v12116.ROLE_CRUD_GUIDES_V12116)) {
      const pdfRes = await reqJson(port, 'GET', `/api/v12116/role-guide-pdf?email=mmittal2000@gmail.com&role=${roleKey}`);
      assert.strictEqual(pdfRes.status, 200, `PDF for ${roleKey} must return 200`);
      assert.strictEqual(pdfRes.headers['content-type'], 'application/pdf');
      assert.strictEqual(pdfRes.headers['x-samyak-pdf-pages'], '1');
      assert.ok(pdfRes.raw.slice(0, 8).toString('ascii').startsWith('%PDF-1.4'), `PDF for ${roleKey} must be valid %PDF-1.4`);
      assert.ok(pdfRes.raw.toString('utf8').includes('/Count 1'), `PDF for ${roleKey} must be strictly 1 page`);
    }
    const sprint = await reqJson(port, 'GET', '/api/v12116/energy/power-sprint?email=mmittal2000@gmail.com');
    assert.strictEqual(sprint.status, 200);
    assert.ok(Array.isArray(sprint.body.sprintItems) && sprint.body.sprintItems.length >= 2);
    const trendsName = await reqJson(port, 'GET', '/api/v117/trends?email=mmittal2000@gmail.com&view_mode=NAME_WISE');
    assert.strictEqual(trendsName.status, 200);
    assert.strictEqual(trendsName.body.view_mode, 'NAME_WISE');
    console.log('  [PASS] 135.3E Profile Photo, All 8 Role 1-Page PDFs, Power Sprint & Name-Wise Trends Verified');
  } finally {
    srv.close();
  }

  console.log('\nALL GATE 135 (v12.1.16 CAPSTONE) CHECKS PASSED!\n');
})().catch((err) => {
  console.error('\n[FAIL] Gate 135 failed:', err);
  process.exit(1);
});
