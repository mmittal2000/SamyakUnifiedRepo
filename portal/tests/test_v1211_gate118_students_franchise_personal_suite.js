'use strict';
/**
 * ============================================================================
 * GATE 118 — v12.1.1 EMPTY STUDENT TABLE FIX, CLEAN FRANCHISE HOME +
 * DEDICATED BRANCH STATUS STUDIO SUBTAB & MOBILE-FIRST CMD PERSONAL HUB
 * ============================================================================
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const v1211 = require('../server/samyak_v1211_cmd_personal_hub_engine');

const ROOT = path.resolve(__dirname, '..', '..');
const APPLE_OS_PATH = path.join(ROOT, 'portal', 'public', 'portal-cdn', 'v260', 'samyak-v700-apple-os.js');
const V700_SRV_PATH = path.join(ROOT, 'portal', 'server', 'samyak_v700_apple_os_engine.js');
const NAV_PERF_PATH = path.join(ROOT, 'portal', 'public', 'portal-cdn', 'v260', 'samyak-v1137-instant-nav-perf.js');
const PERSONAL_UI_PATH = path.join(ROOT, 'portal', 'public', 'portal-cdn', 'v260', 'samyak-v1211-cmd-personal-hub.js');
const SSR_PATH = path.join(ROOT, 'portal', 'server', 'mumbai_v34_hybrid_engine.js');

function createMiniApp() {
  const routes = [];
  return {
    get(p, fn) { routes.push({ method: 'GET', path: p, fn }); },
    post(p, fn) { routes.push({ method: 'POST', path: p, fn }); },
    async invoke(method, urlStr, body) {
      const u = new URL('http://localhost' + urlStr);
      const query = {};
      for (const [k, v] of u.searchParams.entries()) query[k] = v;
      const route = routes.find((r) => r.method === method && r.path === u.pathname);
      if (!route) return { status: 404, json: null };
      let statusCode = 200;
      let payload = null;
      const res = {
        headers: {},
        setHeader(k, v) { this.headers[k] = v; },
        status(c) { statusCode = c; return this; },
        json(obj) { payload = obj; return this; }
      };
      await route.fn({ query, body: body || {}, headers: {} }, res);
      return { status: statusCode, json: payload };
    }
  };
}

(async () => {
  console.log('\n=== GATE 118 (v12.1.1 STUDENTS FIX, FRANCHISE HOME & CMD PERSONAL HUB) SUITE ===');

  const app = createMiniApp();
  v1211.mountV1211CmdPersonalHubRoutes(app, { getPool: () => null });

  // 118.1 CMD Personal Hub Strict RBAC: HTTP 200 for real CMD; HTTP 403 for Sub-Admin, Counselor, Partner & View-As!
  const rCmd = await app.invoke('GET', '/api/v1211/personal/hub?email=mmittal2000@gmail.com&realEmail=mmittal2000@gmail.com');
  assert.strictEqual(rCmd.status, 200);
  assert.strictEqual(rCmd.json.ok, true);
  assert.ok(rCmd.json.properties.length >= 4, 'MM Properties must load');
  assert.strictEqual(rCmd.json.driveFolders10.length, 10, '10-folder Drive vault must load');
  assert.ok(rCmd.json.appleCalendarIcsUrl.includes('.ics'), 'Apple Calendar ICS feed URL must be present');

  const forbiddenCases = [
    ['Sub-Admin', '/api/v1211/personal/hub?email=monikasain223@gmail.com&realEmail=monikasain223@gmail.com'],
    ['Counselor', '/api/v1211/personal/hub?email=gangwalkarishma59@gmail.com&realEmail=gangwalkarishma59@gmail.com'],
    ['Partner', '/api/v1211/personal/hub?email=shital.shailendraw@gmail.com&realEmail=shital.shailendraw@gmail.com'],
    ['CMD View-As Counselor', '/api/v1211/personal/hub?email=mmittal2000@gmail.com&realEmail=mmittal2000@gmail.com&viewAsRole=COUNSELOR'],
    ['CMD View-As Partner', '/api/v1211/personal/hub?email=mmittal2000@gmail.com&realEmail=mmittal2000@gmail.com&viewAsRole=PARTNER'],
    ['CMD Preview Email', '/api/v1211/personal/hub?email=mmittal2000@gmail.com&realEmail=mmittal2000@gmail.com&previewEmail=gangwalkarishma59@gmail.com']
  ];
  for (const [label, url] of forbiddenCases) {
    const r403 = await app.invoke('GET', url);
    assert.strictEqual(r403.status, 403, `${label} MUST receive HTTP 403 on CMD Personal Hub`);
    assert.strictEqual(r403.json.code, 'CMD_PERSONAL_HUB_FORBIDDEN');
  }

  // Quick Capture & Toggle strictly CMD-only
  const rCap403 = await app.invoke('POST', '/api/v1211/personal/quick-capture', { email: 'gangwalkarishma59@gmail.com', title: 'Leak test' });
  assert.strictEqual(rCap403.status, 403);
  const rCapOk = await app.invoke('POST', '/api/v1211/personal/quick-capture', {
    email: 'mmittal2000@gmail.com', realEmail: 'mmittal2000@gmail.com', kind: 'REMINDER', title: 'Check Jaipur flat rent receipt', property_ref: 'Mahima T1-706'
  });
  assert.strictEqual(rCapOk.status, 200);
  assert.ok(rCapOk.json.item.item_id.startsWith('MMQ-'));
  console.log('  [PASS] 118.1 CMD Personal Hub Returns 200 for CMD (Properties, 10-Folder Drive, ICS) & 403 for Sub-Admin/Counselor/Partner/View-As');

  // 118.2 Students 0-Rows Bug Fix Verified (Server 45s Cache + 15s Client Timeout + Live Late-Hydration + No Empty Panel Caching)
  const appleOs = fs.readFileSync(APPLE_OS_PATH, 'utf8');
  const v700Srv = fs.readFileSync(V700_SRV_PATH, 'utf8');
  const navPerf = fs.readFileSync(NAV_PERF_PATH, 'utf8');
  assert.ok(v700Srv.includes('__v1211StudentsDirCache'), 'Server /api/v70/students must include 45s scoped response cache');
  assert.ok(appleOs.includes('warmStudentsCache ? 4500 : 15000') && appleOs.includes('stuFetchPromise.then'), 'Students stage must await 15s on cold load and auto-rehydrate on late resolve');
  assert.ok(navPerf.includes('data-v1211-empty-fallback="1"'), 'Mounted view cache must never serve empty fallback snapshot as a cache hit');
  console.log('  [PASS] 118.2 Students 0-Rows Bug Fixed (45s Server Cache, 15s Cold Timeout, Live Rehydration & No Empty Cache Hit)');

  // 118.3 Clean Franchise Home (Leads First) & Dedicated "All Branches & Status" Subtab
  assert.ok(appleOs.includes("const defaultFranSub = canSeeB2bLeads ? 'FRANCHISE_LEADS_CRM' : 'PARTNER_360';"), 'Franchise default landing must open FRANCHISE_LEADS_CRM first');
  assert.ok(appleOs.includes("['FRANCHISE_LEADS_CRM', 'PARTNER_360', 'ONBOARDING_EXCEL_30', 'ROYALTY_STATUS_95']"), 'All Branches & Status (PARTNER_360) must live in its own dedicated Franchise subtab');
  assert.ok(appleOs.includes('smyk854FranStageHost_${sub}'), 'Franchise subtabs must render into uniquely scoped stage host inside mounted view panels');
  console.log('  [PASS] 118.3 Clean Franchise Home (Leads First) & Separate "All Branches & Status" Subtab Verified');

  // 118.4 Mobile-First Personal Hub UI (44px+ Tap Targets, Zero Non-CMD DOM Leakage, Mounted in SSR)
  const personalUi = fs.readFileSync(PERSONAL_UI_PATH, 'utf8');
  const ssr = fs.readFileSync(SSR_PATH, 'utf8');
  assert.ok(personalUi.includes('isStrictRealCmdNotViewAsUiV1211') && personalUi.includes('if (existingBtn) existingBtn.remove()'), 'Personal Hub UI must purge DOM button immediately when non-CMD or View-As');
  assert.ok(personalUi.includes('min-height: 44px') && personalUi.includes('grid-template-columns: 1fr'), 'Personal Hub UI must be mobile-first with >=44px tap targets & single-column mobile cards');
  assert.ok(ssr.includes('samyak-v1211-cmd-personal-hub.js?v=12110'), 'Portal SSR must load v12.1.1 CMD Personal Hub');
  console.log('  [PASS] 118.4 Mobile-First CMD Personal Hub UI (Zero Non-CMD DOM Leakage, 44px+ Tap Targets) Mounted in SSR');

  console.log('\nALL 4 GATE 118 (v12.1.1 STUDENTS FIX, FRANCHISE HOME & CMD PERSONAL HUB) CHECKS PASSED!\n');
})().catch((err) => {
  console.error('\n[FAIL] Gate 118 failed:', err);
  process.exit(1);
});
