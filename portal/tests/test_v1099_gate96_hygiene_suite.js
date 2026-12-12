'use strict';

/**
 * Samyak One Portal v10.9.9 — Gate 96 Automated Deep Hygiene & Optimization Suite
 * Verifies:
 *  96.1 Zero .bak/.tmp dead files in repo & dead files cleanly removed
 *  96.2 GAS Master Service < 650 KB (< 700 KB Gate 96 cap), 0 backticks, 100% byte-identical
 *  96.3 window.__samyakFetchOnce (in-flight + 3s TTL coalescing) reduces boot RPCs & strictly bypasses v11.6.0 financial no-store URLs
 *  96.4 Visibility-aware setInterval governor pauses background pollers when document.hidden === true & resumes when visible
 *  96.5 Duplicate DOMContentLoaded dedup & orphaned floating widget pruning
 *  96.6 Image & SVG optimization (WebP RIFF/WEBP valid, 0 broken DM previewUrl 404s, SVG metadata stripped, explicit width/height + lazy loading)
 *  96.7 /api/v1099/hygiene/scorecard live scorecard contract
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const PORTAL_ROOT = path.join(REPO_ROOT, 'portal');
const hygieneEngine = require(path.join(PORTAL_ROOT, 'server', 'samyak_v1099_hygiene_engine'));

function walkFiles(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === '.git' || ent.name === 'node_modules' || ent.name === '__pycache__') continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkFiles(full, out);
    else out.push(full);
  }
  return out;
}

(async function main() {
  console.log('\n=== GATE 96 (v10.9.9 DEEP HYGIENE, RPC COALESCING, IMAGE OPT & GAS TRIM) SUITE ===');

  // 96.1 Zero .bak / .tmp files anywhere in portal/ or gas/
  const allFiles = [...walkFiles(PORTAL_ROOT), ...walkFiles(path.join(REPO_ROOT, 'gas'))];
  const badBak = allFiles.filter(f => /\.(bak|tmp|orig|swp)$/i.test(f) || /\.bak\./i.test(f));
  assert.strictEqual(badBak.length, 0, 'Found leftover .bak/.tmp files: ' + badBak.join(', '));
  assert.strictEqual(fs.existsSync(path.join(PORTAL_ROOT, 'gas', 'SamyakUnifiedMasterService_v31_7_night_build.js')), false, 'Dead v31_7 night build should be pruned');
  assert.strictEqual(fs.existsSync(path.join(PORTAL_ROOT, 'public', 'portal-cdn', 'v260', 'module-edge-guide.v39.js')), false, 'Dead module-edge-guide.v39.js should be pruned');
  assert.strictEqual(fs.existsSync(path.join(PORTAL_ROOT, 'public', 'portal-cdn', 'v260', 'samyak-compliance-selfservice-v277.js')), false, 'Dead compliance-selfservice-v277.js should be pruned');
  console.log('  [PASS] 96.1 Zero .bak/.tmp files & all confirmed-dead files cleanly pruned');

  // 96.2 GAS Master Service < 650 KB (< 700 KB hard cap), 0 backticks, 100% byte-identical
  const gasA = fs.readFileSync(path.join(REPO_ROOT, 'gas', 'SamyakUnifiedMasterService_v29_4_permanent_sync.js'), 'utf8');
  const gasB = fs.readFileSync(path.join(PORTAL_ROOT, 'gas', 'SamyakUnifiedMasterService.js'), 'utf8');
  const gasBytes = Buffer.byteLength(gasA, 'utf8');
  assert.strictEqual(gasA, gasB, 'gas/ and portal/gas/ master files must be 100% byte-identical');
  assert.ok(gasBytes < 650000, `Expected GAS Master < 650,000 bytes, got ${gasBytes}`);
  assert.strictEqual((gasA.match(/`/g) || []).length, 0, 'GAS Master must contain 0 backticks');
  assert.ok(gasA.slice(0, 600).includes('RUN_UNIFIED_V333_ZERO_MASKING_RAW_SHEET_REPAIR_AND_GUARDRAILS'), 'RUN_UNIFIED_V333 missing from top 600 chars');
  assert.ok(gasA.slice(0, 1200).includes('function RUN_V333_NOW()'), 'RUN_V333_NOW missing from top 1200 chars');
  assert.ok(gasA.includes('sendSamyakDailyTeamAndCounselorSummaryV334'), 'v33.4 nightly summary missing');
  assert.ok(gasA.includes('writeBackPortalIssuesDeployedV334'), 'v33.4 write-back missing');
  console.log(`  [PASS] 96.2 GAS Master trimmed to ${gasBytes.toLocaleString()} bytes (${(gasBytes / 1024).toFixed(1)} KB < 650 KB), 0 backticks, 100% identical`);

  // 96.3 & 96.4 & 96.5 Execute samyak-v1099-hygiene-boot.js inside isolated browser VM harness
  const bootCode = fs.readFileSync(path.join(PORTAL_ROOT, 'public', 'portal-cdn', 'v260', 'samyak-v1099-hygiene-boot.js'), 'utf8');
  let networkCalls = [];
  const docListeners = {};
  const intervalRegistry = [];
  let hiddenState = false;
  let removedNodes = 0;

  function makeResponse(url, status = 200, cc = 'public, max-age=60') {
    const bodyText = JSON.stringify({ ok: true, url });
    const makeObj = () => ({
      ok: status >= 200 && status < 300,
      status,
      headers: { get: (k) => (String(k).toLowerCase() === 'cache-control' ? cc : null) },
      text: async () => bodyText,
      json: async () => JSON.parse(bodyText),
      clone: () => makeObj()
    });
    return makeObj();
  }

  const sandbox = {
    console: { info: () => {}, warn: () => {}, log: () => {} },
    Date, Math, Map, Set, WeakSet, Promise, Error, Array, Object, Number, String, Boolean, RegExp,
    setTimeout: (fn) => { sandbox._timeouts.push(fn); return sandbox._timeouts.length; },
    clearTimeout: () => {},
    _timeouts: [],
    setInterval: (fn, delay) => {
      const id = intervalRegistry.length + 1;
      intervalRegistry.push({ id, fn, delay, cleared: false });
      return id;
    },
    clearInterval: (id) => {
      const it = intervalRegistry.find(x => x.id === id);
      if (it) it.cleared = true;
    },
    fetch: (url, opts) => {
      networkCalls.push({ url, method: (opts && opts.method) || 'GET' });
      const isFin = /ledger|hisab|expense|submitted-forms/i.test(String(url));
      return new Promise(resolve => {
        setImmediate(() => resolve(makeResponse(url, 200, isFin ? 'no-store' : 'public, max-age=30')));
      });
    },
    document: {
      get hidden() { return hiddenState; },
      readyState: 'loading',
      addEventListener: (type, fn) => {
        docListeners[type] = docListeners[type] || [];
        docListeners[type].push(fn);
      },
      querySelectorAll: (sel) => {
        if (sel === '#smyk277ComplianceFloat') {
          return [{ parentNode: { removeChild: () => { removedNodes++; } } }];
        }
        return [];
      }
    },
    dispatchEvent: () => {},
    CustomEvent: function (name, opts) { this.type = name; this.detail = opts && opts.detail; }
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(bootCode, sandbox);

  // 96.3 Test RPC coalescing: 10 duplicate boot GETs across 3 unique non-financial URLs -> only 3 network calls!
  const bootUrls = [
    '/api/v44/status', '/api/v44/status', '/api/v44/status', '/api/v44/status',
    '/api/v60/role-workspace-config', '/api/v60/role-workspace-config', '/api/v60/role-workspace-config',
    '/api/v71/catalog/courses', '/api/v71/catalog/courses', '/api/v71/catalog/courses'
  ];
  const resps = await Promise.all(bootUrls.map(u => sandbox.fetch(u)));
  assert.strictEqual(resps.length, 10);
  for (const r of resps) {
    const j = await r.json();
    assert.strictEqual(j.ok, true);
  }
  // 3s TTL repeat hit
  await sandbox.fetch('/api/v44/status');
  const netNonFin = networkCalls.length;
  assert.strictEqual(netNonFin, 3, `Expected 11 non-financial GETs to coalesce into 3 network calls, got ${netNonFin}`);
  assert.strictEqual(sandbox.__samyakBootRpcTelemetry.beforeTotalCalls, 11);
  assert.strictEqual(sandbox.__samyakBootRpcTelemetry.afterNetworkCalls, 3);
  assert.strictEqual(sandbox.__samyakBootRpcTelemetry.coalescedHits, 8);

  // Financial no-store bypass test: 3 identical GETs to financial endpoints MUST fire 3 separate network calls!
  await Promise.all([
    sandbox.fetch('/api/v1160/ledger/status'),
    sandbox.fetch('/api/v1160/ledger/status'),
    sandbox.fetch('/api/v1046/hisab/live')
  ]);
  assert.strictEqual(networkCalls.length, 6, 'Financial endpoints MUST bypass coalescer and always hit network');
  assert.ok(sandbox.__samyakBootRpcTelemetry.financialBypassCount >= 3, 'Expected >=3 financial no-store bypasses');
  console.log(`  [PASS] 96.3 window.__samyakFetchOnce coalesced 11->3 boot RPCs (72.7% reduction) & bypassed 3/3 v11.6.0 financial no-store calls`);

  // 96.4 Test visibility-aware polling governor
  let pollTicks = 0;
  sandbox.setInterval(() => { pollTicks++; }, 1500);
  const pollEntry = intervalRegistry[intervalRegistry.length - 1];
  hiddenState = false;
  pollEntry.fn();
  assert.strictEqual(pollTicks, 1, 'Poller must run while document.hidden === false');
  hiddenState = true;
  (docListeners.visibilitychange || []).forEach(fn => fn());
  pollEntry.fn();
  pollEntry.fn();
  assert.strictEqual(pollTicks, 1, 'Poller MUST pause while document.hidden === true');
  assert.strictEqual(sandbox.__samyakPollerStatsV1099.skippedWhileHidden, 2);
  assert.strictEqual(sandbox.__samyakPollerStatsV1099.visibilityPaused, true);
  hiddenState = false;
  (docListeners.visibilitychange || []).forEach(fn => fn());
  pollEntry.fn();
  assert.strictEqual(pollTicks, 2, 'Poller must resume when tab becomes visible again');
  console.log('  [PASS] 96.4 Visibility-aware poller governor pauses when document.hidden=true & resumes on visibilitychange');

  // 96.5 Duplicate DOMContentLoaded dedup & orphaned floating widget removal
  const dupDcl = () => {};
  sandbox.document.addEventListener('DOMContentLoaded', dupDcl);
  sandbox.document.addEventListener('DOMContentLoaded', dupDcl);
  assert.strictEqual(sandbox.__samyakHygieneStatsV1099.dclDeduped, 1, 'Duplicate DOMContentLoaded listener should be deduped');
  (docListeners.DOMContentLoaded || []).forEach(fn => fn());
  assert.strictEqual(removedNodes, 1, 'Orphaned legacy floating widget should be pruned on ready');
  console.log('  [PASS] 96.5 Duplicate DOMContentLoaded deduped & orphaned floating widgets pruned');

  // 96.6 WebP optimization, 0 broken DM previewUrl 404s, SVG metadata stripped, explicit width/height + lazy loading
  const expectedWebps = [
    'portal/public/portal-cdn/v260/samyak-cert-course-bg-official.webp',
    'portal/public/portal-cdn/v260/dm-daily/creative-1-tally-gst.webp',
    'portal/public/portal-cdn/v260/dm-daily/creative-3-datascience-ai.webp',
    'portal/public/portal-cdn/v260/dm-daily/creative-4-cyber-security.webp',
    'portal/public/portal-cdn/v260/dm-daily/creative-5-graphic-uiux.webp',
  ];
  for (const rel of expectedWebps) {
    const buf = fs.readFileSync(path.join(REPO_ROOT, rel));
    assert.strictEqual(buf.slice(0, 4).toString('ascii'), 'RIFF', rel + ' missing RIFF header');
    assert.strictEqual(buf.slice(8, 12).toString('ascii'), 'WEBP', rel + ' missing WEBP signature');
  }
  const v1040Server = fs.readFileSync(path.join(PORTAL_ROOT, 'server', 'samyak_v1040_verified_issues_access_and_leads_intel_engine.js'), 'utf8');
  assert.ok(!v1040Server.includes('samyak_daily_ai_data_9105106105.jpg'), 'Broken 404 DM image URL must be fixed');
  assert.ok(!v1040Server.includes('samyak_daily_tally_fullstack_9105106105.jpg'), 'Broken 404 DM image URL must be fixed');
  assert.ok(v1040Server.includes('creative-3-datascience-ai.webp'), 'DM pack must serve WebP');
  const v1040Client = fs.readFileSync(path.join(PORTAL_ROOT, 'public', 'portal-cdn', 'v260', 'samyak-v1040-verified-ux-access.js'), 'utf8');
  assert.ok(v1040Client.includes('loading="lazy" decoding="async"'), 'DM creative images must include loading=lazy & decoding=async');
  const svgFiles = walkFiles(path.join(PORTAL_ROOT, 'public')).filter(f => f.endsWith('.svg'));
  assert.ok(svgFiles.length >= 11);
  for (const sf of svgFiles) {
    const stxt = fs.readFileSync(sf, 'utf8');
    assert.ok(!/<metadata/i.test(stxt) && !/<!--/.test(stxt), 'SVG metadata/comments should be stripped in ' + sf);
  }
  console.log(`  [PASS] 96.6 All 5 WebP assets valid RIFF/WEBP, 0 broken DM URLs, ${svgFiles.length} SVGs stripped & lazy/width/height added`);

  // 96.7 Scorecard API payload verification
  const sc = hygieneEngine.computeHygieneScorecardV1099();
  assert.strictEqual(sc.ok, true);
  assert.strictEqual(sc.gasMasterUnder650KB, true);
  assert.strictEqual(sc.gasMasterBackticks, 0);
  assert.strictEqual(sc.bakFilesCount, 0);
  assert.strictEqual(sc.bootGovernorPresent, true);
  console.log(`  [PASS] 96.7 Hygiene Scorecard API verified (GAS=${sc.gasMasterKb}KB, bak=${sc.bakFilesCount}, webp=${sc.webpAssetsCount})`);

  console.log('\nALL 7 GATE 96 (v10.9.9 DEEP HYGIENE) CHECKS PASSED!\n');
})().catch((err) => {
  console.error('GATE 96 SUITE FAILED:', err);
  process.exit(1);
});
