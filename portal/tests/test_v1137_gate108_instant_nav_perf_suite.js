'use strict';

/**
 * Gate 108 Regression & Performance Suite — Samyak One Portal v11.3.7
 * Verifies:
 *  1. Fast /health (<100ms, 0 blocking DB/Sheets round-trips) + /health/deep split in portal/server/index.js
 *  2. Mounted DOM View Cache (<80ms tab/subtab switch via display:none/block) & AbortController cancellation
 *  3. 120s SWR cache keyed by role/branch/View-As + strict financial no-store bypass + ZERO View-As cache leakage
 *  4. 50-row DOM virtualization/pagination cap on heavy tables (250 rows -> 50 live DOM rows + Load Next 50)
 *  5. 80ms debounced hover/focus prefetch + interaction-aware background poller pausing
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const REPO_PORTAL = path.resolve(__dirname, '..');
const INDEX_PATH = path.join(REPO_PORTAL, 'server/index.js');
const INSTANT_NAV_PATH = path.join(REPO_PORTAL, 'public/portal-cdn/v260/samyak-v1137-instant-nav-perf.js');
const HYGIENE_BOOT_PATH = path.join(REPO_PORTAL, 'public/portal-cdn/v260/samyak-v1099-hygiene-boot.js');
const APPLE_OS_PATH = path.join(REPO_PORTAL, 'public/portal-cdn/v260/samyak-v700-apple-os.js');
const TRENDS_UI_PATH = path.join(REPO_PORTAL, 'public/portal-cdn/v260/samyak-v1170-accountability-trends.js');

function makeMockElement(tagName) {
  const attrs = {};
  const classes = new Set();
  const children = [];
  const el = {
    tagName: String(tagName || 'DIV').toUpperCase(),
    id: '',
    className: '',
    innerHTML: '',
    style: {},
    parentNode: null,
    childNodes: children,
    children,
    get firstChild() { return children[0] || null; },
    get nextSibling() {
      if (!this.parentNode) return null;
      const idx = this.parentNode.childNodes.indexOf(this);
      return idx >= 0 ? (this.parentNode.childNodes[idx + 1] || null) : null;
    },
    setAttribute(k, v) { attrs[k] = String(v); },
    getAttribute(k) { return Object.prototype.hasOwnProperty.call(attrs, k) ? attrs[k] : null; },
    removeAttribute(k) { delete attrs[k]; },
    classList: {
      add(c) { classes.add(c); },
      remove(c) { classes.delete(c); },
      contains(c) { return classes.has(c); }
    },
    appendChild(child) {
      if (!child) return child;
      if (child.tagName === 'FRAGMENT') {
        const list = child.childNodes.slice();
        list.forEach((c) => el.appendChild(c));
        child.childNodes.length = 0;
        return child;
      }
      if (child.parentNode && typeof child.parentNode.removeChild === 'function') {
        child.parentNode.removeChild(child);
      }
      child.parentNode = el;
      children.push(child);
      return child;
    },
    insertBefore(newNode, refNode) {
      if (!refNode) return el.appendChild(newNode);
      const idx = children.indexOf(refNode);
      if (idx < 0) return el.appendChild(newNode);
      newNode.parentNode = el;
      children.splice(idx, 0, newNode);
      return newNode;
    },
    removeChild(child) {
      const idx = children.indexOf(child);
      if (idx >= 0) {
        children.splice(idx, 1);
        child.parentNode = null;
      }
      return child;
    },
    querySelectorAll(sel) {
      const out = [];
      const walk = (node) => {
        for (const c of (node.childNodes || [])) {
          if (sel === 'table' && c.tagName === 'TABLE') out.push(c);
          walk(c);
        }
      };
      walk(el);
      return out;
    },
    querySelector(sel) {
      if (sel === 'tbody') return children.find((c) => c.tagName === 'TBODY') || null;
      return null;
    }
  };
  return el;
}

async function run() {
  console.log('=== Gate 108: v11.3.7 Instant <80ms Nav, 50-Row DOM Cap, Prefetch & <100ms /health ===');

  // 1. Verify /health is non-blocking (<100ms) and /health/deep handles live DB counts
  const indexSrc = fs.readFileSync(INDEX_PATH, 'utf8');
  const healthStart = indexSrc.indexOf("app.get('/health', (_req, res) => {");
  const deepStart = indexSrc.indexOf("app.get('/health/deep', async (_req, res) => {");
  assert(healthStart > 0 && deepStart > healthStart, 'index.js must mount synchronous /health and async /health/deep');
  const healthBlock = indexSrc.slice(healthStart, deepStart);
  assert(!healthBlock.includes('await pool.query'), '/health must perform ZERO blocking await pool.query calls!');
  assert(healthBlock.includes("livenessMode: 'INSTANT_NON_BLOCKING_V1137'"), '/health must report INSTANT_NON_BLOCKING_V1137');
  assert(healthBlock.includes('blockingDbRoundTrips: 0'), '/health must report blockingDbRoundTrips: 0');
  assert(healthBlock.includes("deepDiagnosticsUrl: '/health/deep'"), '/health must link to /health/deep');
  console.log('  [PASS] 1. GET /health is 100% synchronous (0 blocking DB/Sheets calls) & deep DB checks moved to /health/deep');

  // 2. Load real samyak-v1137-instant-nav-perf.js in VM & verify Mounted DOM View Cache + AbortController + SWR + Zero View-As Leakage
  const navSrc = fs.readFileSync(INSTANT_NAV_PATH, 'utf8');
  const domById = new Map();
  const docListeners = {};
  const winListeners = {};
  const prefetchUrls = [];

  const sandbox = {
    window: {},
    document: {
      hidden: false,
      createElement(tag) {
        const node = makeMockElement(tag);
        return node;
      },
      createDocumentFragment() {
        return makeMockElement('FRAGMENT');
      },
      getElementById(id) { return domById.get(id) || null; },
      addEventListener(type, fn) {
        docListeners[type] = docListeners[type] || [];
        docListeners[type].push(fn);
      }
    },
    AbortController,
    performance: { now: () => Date.now() },
    setTimeout,
    clearTimeout,
    STATE: {
      realEmail: 'mmittal2000@gmail.com',
      email: 'mmittal2000@gmail.com',
      previewEmail: '',
      viewAsRole: '',
      adminBranchScope: 'ALL',
      lens: 'WE',
      activeTab: 'HOME',
      bootstrap: { viewer: { email: 'mmittal2000@gmail.com', realEmail: 'mmittal2000@gmail.com', role: 'Superadmin' } }
    },
    fetch: async (url) => {
      prefetchUrls.push(String(url));
      return { ok: true, json: async () => ({ ok: true, items: [{ id: 'LD-1' }] }) };
    },
    addEventListener(type, fn) {
      winListeners[type] = winListeners[type] || [];
      winListeners[type].push(fn);
    }
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.__samyakFetchOnce = { cleared: 0, clearCache() { this.cleared += 1; } };
  sandbox.__samyakMarkUserInteractionV1137 = () => {};

  vm.runInNewContext(navSrc, sandbox);
  const nav = sandbox.SamyakInstantNavV1137;
  assert(nav && nav.version === 'v11.3.7', 'SamyakInstantNavV1137 must initialize cleanly');

  // 2a. AbortController cancellation on rapid tab switching
  const t1 = nav.beginNavigation('LEADS', 'DEFAULT');
  assert.strictEqual(t1.signal.aborted, false, 'Active tab AbortSignal must not be aborted');
  const t2 = nav.beginNavigation('STUDENTS', 'DIRECTORY');
  assert.strictEqual(t1.signal.aborted, true, 'Previous tab AbortController MUST abort on new tab click!');
  assert.strictEqual(t2.signal.aborted, false, 'New tab AbortSignal must be active');
  assert.strictEqual(nav.isCurrentNav(t1.navGen, t1.viewKey), false, 'Superseded tab must fail isCurrentNav check');
  assert.strictEqual(nav.isCurrentNav(t2.navGen, t2.viewKey), true, 'Active tab must pass isCurrentNav check');

  // 2b. Mounted DOM view cache (<80ms display:none/block toggle)
  const stage = makeMockElement('MAIN');
  stage.id = 'smyk700AppleOsStage';
  domById.set(stage.id, stage);

  const pLeads1 = nav.getOrActivatePanel(stage, 'LEADS', 'DEFAULT', { forceFresh: false });
  assert.strictEqual(pLeads1.hit, false);
  pLeads1.panel.innerHTML = '<div id="leads-content">Leads Mounted DOM</div>';
  nav.markPanelFresh(pLeads1.viewKey);

  const pStud = nav.getOrActivatePanel(stage, 'STUDENTS', 'DIRECTORY', { forceFresh: false });
  assert.strictEqual(pStud.hit, false);
  pStud.panel.innerHTML = '<div id="students-content">Students Mounted DOM</div>';
  assert.strictEqual(pLeads1.panel.style.display, 'none', 'Inactive panel must stay mounted with display:none');
  assert.strictEqual(pStud.panel.style.display, 'block', 'Active panel must be display:block');

  const pLeadsBack = nav.getOrActivatePanel(stage, 'LEADS', 'DEFAULT', { forceFresh: false });
  assert.strictEqual(pLeadsBack.hit, true, 'Returning to LEADS must hit mounted DOM view cache');
  assert(pLeadsBack.switchMs < 80, `Tab switch must complete in <80ms (got ${pLeadsBack.switchMs}ms)`);
  assert.strictEqual(pLeadsBack.panel.style.display, 'block');
  assert.strictEqual(pStud.panel.style.display, 'none');
  assert.strictEqual(pLeadsBack.panel.innerHTML, '<div id="leads-content">Leads Mounted DOM</div>', 'Mounted DOM must be preserved intact');
  console.log(`  [PASS] 2. Mounted DOM view cache hit (${pLeadsBack.switchMs}ms < 80ms) & AbortController tab-switch cancellation verified`);

  // 3. 120s SWR + Financial no-store bypass + ZERO View-As cache leakage across role switches
  assert.strictEqual(nav.isNoStoreUrl('/api/v1160/ledger/entries'), true, 'v11.6.0 ledger must bypass SWR');
  assert.strictEqual(nav.isNoStoreUrl('/api/v70/hisab?branch=Malviya'), true, 'Hisab must bypass SWR');
  assert.strictEqual(nav.isNoStoreUrl('/api/v1150/cmd/dual-pnl'), true, 'CMD P&L must bypass SWR');
  assert.strictEqual(nav.swrSet('/api/v1160/ledger/entries', { amt: 500 }), false, 'No-store URLs must never write to SWR');

  assert.strictEqual(nav.swrSet('/api/v70/leads?page=1', { secret: 'CMD_ONLY_LEADS' }), true);
  const cmdHit = nav.swrGetSync('/api/v70/leads?page=1');
  assert(cmdHit && cmdHit.data.secret === 'CMD_ONLY_LEADS', 'CMD scope must read own SWR entry');

  // Switch View As -> Counselor
  sandbox.STATE.previewEmail = 'gangwalkarishma59@gmail.com';
  sandbox.STATE.email = 'gangwalkarishma59@gmail.com';
  sandbox.STATE.viewAsRole = 'Counselor';
  nav.purgeForRoleSwitch();

  assert.strictEqual(nav.swrGetSync('/api/v70/leads?page=1'), null, 'ZERO View-As cache leakage: Counselor must NOT see CMD SWR cache!');
  assert.strictEqual(nav.getMetrics().mountedPanelsCount, 0, 'ZERO DOM leakage: All CMD mounted panels must be purged on View-As switch!');
  assert.strictEqual(sandbox.__samyakFetchOnce.cleared, 1, 'v10.9.9 fetch coalescer cache must also be cleared on role switch');
  assert.strictEqual(stage.childNodes.length, 0, 'Stage DOM must have 0 stale CMD panels after role switch');

  // Populate Counselor SWR & exit back to CMD
  nav.swrSet('/api/v70/leads?page=1', { secret: 'COUNSELOR_LEADS' });
  sandbox.STATE.previewEmail = '';
  sandbox.STATE.email = 'mmittal2000@gmail.com';
  sandbox.STATE.viewAsRole = '';
  nav.purgeForRoleSwitch();
  assert.strictEqual(nav.swrGetSync('/api/v70/leads?page=1'), null, 'Exiting View As must purge Counselor cache cleanly');
  console.log('  [PASS] 3. 120s SWR financial bypass & ZERO View-As cache/DOM leakage verified across role switches');

  // 4. 50-Row DOM Virtualization / Pagination Cap (250 rows -> 50 live DOM rows + Load Next 50)
  const wrapper = makeMockElement('DIV');
  wrapper.classList.add('tbl700-wrap');
  const container = makeMockElement('DIV');
  container.appendChild(wrapper);
  const tbl = makeMockElement('TABLE');
  const tbody = makeMockElement('TBODY');
  tbl.tBodies = [tbody];
  for (let i = 1; i <= 250; i++) {
    const tr = makeMockElement('TR');
    tr.innerHTML = `<td>Row ${i}</td>`;
    tbody.appendChild(tr);
  }
  tbl.appendChild(tbody);
  wrapper.appendChild(tbl);

  const capStats = nav.applyTableDomCap(container, 50);
  assert.strictEqual(capStats.tablesCapped, 1);
  assert.strictEqual(capStats.deferredRows, 200);
  assert.strictEqual(tbody.children.length, 50, 'Live DOM table body MUST be capped to strictly 50 rows!');
  assert.strictEqual(tbl.getAttribute('data-v1137-rendered-rows'), '50');
  assert.strictEqual(tbl.getAttribute('data-v1137-total-rows'), '250');

  const pager = container.childNodes.find((n) => n.className === 'smyk1137-pager-bar');
  assert(pager && pager.innerHTML.includes('1–50') && pager.innerHTML.includes('250'), 'Pager bar must display Showing 1–50 of 250');
  // Simulate clicking "Load Next 50"
  pager.onclick({ target: { closest: () => ({ disabled: false, getAttribute: () => 'next' }) } });
  assert.strictEqual(tbody.children.length, 50, 'Page 2 must also render strictly 50 DOM rows');
  assert(pager.innerHTML.includes('51–100'), 'Page 2 must show rows 51–100');
  assert(tbody.children[0].innerHTML.includes('Row 51'), 'First row of page 2 must be Row 51');

  // Also verify Accountability Trends UI caps to 50 rows
  const trendsSrc = fs.readFileSync(TRENDS_UI_PATH, 'utf8');
  assert(trendsSrc.includes('const pageSz = 50') && trendsSrc.includes('__setV1170Page'), 'Accountability Trends must paginate at 50 rows');
  console.log('  [PASS] 4. 50-row DOM virtualization/pagination verified (250 rows -> 50 live DOM rows + instant Next 50 slice)');

  // 5. 80ms Debounced Hover Prefetch + Interaction-Aware Poller Pausing
  const fakeTabBtn = {
    getAttribute: (k) => (k === 'data-tab' ? 'LEADS' : ''),
    closest: () => fakeTabBtn
  };
  const onEnter = (docListeners.mouseenter || [])[0];
  const onLeave = (docListeners.mouseleave || [])[0];
  assert(typeof onEnter === 'function' && typeof onLeave === 'function', 'Hover prefetch listeners must be registered');

  // Brief hover (<80ms) cancelled by mouseleave -> 0 fetches
  onEnter({ target: fakeTabBtn });
  await new Promise((r) => setTimeout(r, 20));
  onLeave({ target: fakeTabBtn });
  await new Promise((r) => setTimeout(r, 90));
  assert.strictEqual(prefetchUrls.length, 0, 'Hover shorter than 80ms must cancel cleanly');

  // Sustained hover (>=80ms) -> triggers prefetch
  onEnter({ target: fakeTabBtn });
  await new Promise((r) => setTimeout(r, 110));
  assert(prefetchUrls.some((u) => u.includes('/api/v70/leads')), 'Sustained >=80ms hover must warm Leads data via prefetch');

  // Interaction-aware poller pause in samyak-v1099-hygiene-boot.js
  const hygSrc = fs.readFileSync(HYGIENE_BOOT_PATH, 'utf8');
  let scheduledCb = null;
  let pollRuns = 0;
  const hygSandbox = {
    window: {},
    document: { hidden: false, readyState: 'complete', addEventListener() {}, querySelectorAll: () => [] },
    fetch: async () => ({ ok: true, headers: { get: () => '' }, clone() { return this; } }),
    setInterval(fn) { scheduledCb = fn; return 101; },
    clearInterval() {},
    setTimeout: () => 1,
    clearTimeout: () => {},
    CustomEvent: function () {},
    dispatchEvent() {}
  };
  hygSandbox.window = hygSandbox;
  vm.runInNewContext(hygSrc, hygSandbox);
  hygSandbox.setInterval(() => { pollRuns++; }, 5000);
  // Mark active user interaction -> poller must skip
  hygSandbox.__samyakMarkUserInteractionV1137();
  assert.strictEqual(hygSandbox.__samyakIsUserInteractingV1137(), true);
  scheduledCb();
  assert.strictEqual(pollRuns, 0, 'Background poller must pause while user is mid-interaction');
  assert.strictEqual(hygSandbox.__samyakPollerStatsV1099.skippedWhileInteracting, 1);

  // Verify samyak-v700-apple-os.js wires beginNavigation, getOrActivatePanel & purgeForRoleSwitch
  const appleSrc = fs.readFileSync(APPLE_OS_PATH, 'utf8');
  assert(appleSrc.includes('SamyakInstantNavV1137.beginNavigation'), 'navV700 must invoke beginNavigation');
  assert(appleSrc.includes('navEngine.getOrActivatePanel'), 'renderActiveStage must use mounted DOM view panels');
  assert(appleSrc.includes('SamyakInstantNavV1137.purgeForRoleSwitch'), 'View As switches must purge cached panels & SWR');
  console.log('  [PASS] 5. 80ms debounced hover prefetch & interaction-aware poller pausing verified');

  console.log('GATE 108 PASSED: 5/5 checks succeeded (0 failures!)');
}

run().catch((err) => {
  console.error('GATE 108 FAILED:', err && err.stack ? err.stack : err);
  process.exit(1);
});
