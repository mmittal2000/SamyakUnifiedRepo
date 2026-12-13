'use strict';

/**
 * Gate 102C Regression Suite — Samyak One Portal v11.3.3
 * Verifies CMD-Only "View As" (Role / Branch / Staff Preview):
 *  1. Strict 403 RBAC on GET /api/v1133/view-as/directory & POST /api/v1133/view-as/preview for ALL non-CMD roles
 *  2. CMD gets 200 with all 8 Quick Role Presets + searchable Portal_Access/_HR_Staff_Master directory
 *  3. View As -> Counselor hides ADMIN & CMD P&L (v11.5.0 /api/v115/cmd/branch-pnl returns 403 while Staff Coach returns 200),
 *     and Exit View As cleanly restores full CMD permissions
 *  4. Frontend DOM & Muse check: Profile Dropdown (MM Manish ▾) & #smyk710AuthModal render View As strictly for CMD,
 *     hide it completely for non-CMD, show slim top pill "Viewing as: <Role> [Exit View As ×]" when active, and sync Muse context
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const Module = require('module');

const REPO_PORTAL = path.resolve(__dirname, '..');
const V700_ENGINE_PATH = path.join(REPO_PORTAL, 'server/samyak_v700_apple_os_engine.js');
const V1150_ENGINE_PATH = path.join(REPO_PORTAL, 'server/samyak_v1150_dual_pnl_coach_engine.js');
const APPLE_OS_PATH = path.join(REPO_PORTAL, 'public/portal-cdn/v260/samyak-v700-apple-os.js');
const MUSE_PATH = path.join(REPO_PORTAL, 'public/portal-cdn/v260/samyak_muse_companion_v1080.js');
const ZEN_CSS_PATH = path.join(REPO_PORTAL, 'public/portal-cdn/v260/samyak-v1130-zen-focus.css');

function makeMiniApp() {
  const routes = { GET: new Map(), POST: new Map(), PUT: new Map(), DELETE: new Map() };
  const register = (method, p, ...handlers) => {
    routes[method].set(p, handlers[handlers.length - 1]);
  };
  const app = {
    get: (p, ...h) => register('GET', p, ...h),
    post: (p, ...h) => register('POST', p, ...h),
    put: (p, ...h) => register('PUT', p, ...h),
    delete: (p, ...h) => register('DELETE', p, ...h),
    patch: () => {},
    all: () => {},
    use: () => {},
    async call(method, p, { query = {}, body = {}, headers = {} } = {}) {
      const h = routes[method].get(p);
      assert(h, `Route ${method} ${p} not mounted`);
      let statusCode = 200;
      let jsonOut = null;
      const headersOut = {};
      const req = { method, path: p, query, body, headers };
      const res = {
        setHeader(k, v) { headersOut[String(k).toLowerCase()] = v; },
        status(c) { statusCode = c; return this; },
        json(obj) { jsonOut = obj; return this; }
      };
      await h(req, res);
      return { status: statusCode, headers: headersOut, json: jsonOut };
    }
  };
  const fakeExpress = () => app;
  fakeExpress.Router = () => app;
  fakeExpress.json = () => (_req, _res, next) => next && next();
  return { fakeExpress, app };
}

async function run() {
  console.log('=== Gate 102C: v11.3.3 CMD-Only View As (Role / Branch / Staff Preview) Suite ===');

  // 1. Mount real v700 + v1150 engines on mini-app with zero external deps
  const { fakeExpress, app } = makeMiniApp();
  const origLoad = Module._load;
  Module._load = function (request, parent, isMain) {
    if (request === 'express') return fakeExpress;
    return origLoad.apply(this, arguments);
  };
  let v700;
  let v1150;
  try {
    v700 = require(V700_ENGINE_PATH);
    v1150 = require(V1150_ENGINE_PATH);
    v700.mountV700Routes(app, () => null);
    v1150.mountV1150DualPnlCoachRoutes(app, () => null, { samyakV700: v700 });
  } finally {
    Module._load = origLoad;
  }

  // 1a. CMD gets 200 with all 8 Quick Role Presets + searchable staff directory
  const dirCmd = await app.call('GET', '/api/v1133/view-as/directory', {
    query: { realEmail: 'mmittal2000@gmail.com' }
  });
  assert.strictEqual(dirCmd.status, 200, 'CMD must get HTTP 200 on View As directory');
  assert.strictEqual(dirCmd.json.ok, true);
  assert.strictEqual(dirCmd.json.cmdOnly, true);
  assert(String(dirCmd.headers['cache-control'] || '').includes('no-store'));
  const presetLabels = (dirCmd.json.presets || []).map(p => p.label);
  for (const reqLbl of ['CMD (Self)', 'Branch Counselor', 'Faculty', 'Branch Head', 'HR (Rakesh)', 'Accounts Team', 'Sub-Admin', 'Franchise Partner']) {
    assert(presetLabels.includes(reqLbl), `Missing required View As preset: ${reqLbl}`);
  }
  assert(dirCmd.json.totalStaff >= 10, `Expected searchable staff directory >=10 entries, got ${dirCmd.json.totalStaff}`);

  const dirSearch = await app.call('GET', '/api/v1133/view-as/directory', {
    query: { realEmail: 'mmittal2000@gmail.com', q: 'karishma' }
  });
  assert.strictEqual(dirSearch.status, 200);
  assert((dirSearch.json.staffDirectory || []).some(u => u.email.includes('karishma')), 'Search query must match staff by name/email');

  // 1b. v12.1.8 (Gate 127): Sub-Admin CAN use View As with CMD strictly excluded & 403 on CMD impersonation; regular roles strictly receive HTTP 403!
  const admDir = await app.call('GET', '/api/v1133/view-as/directory', { query: { realEmail: 'monikasain223@gmail.com', email: 'monikasain223@gmail.com' } });
  assert.strictEqual(admDir.status, 200, 'Admin/Sub-Admin must receive HTTP 200 on View As directory');
  assert.ok(!(admDir.json.staffDirectory || []).some(s => String(s.email || '').toLowerCase() === 'mmittal2000@gmail.com'), 'CMD MUST be excluded from Admin View As directory');
  const admImpersonateCmd = await app.call('POST', '/api/v1133/view-as/preview', {
    body: { realEmail: 'monikasain223@gmail.com', email: 'monikasain223@gmail.com', targetEmail: 'mmittal2000@gmail.com', viewAsRole: 'Superadmin' }
  });
  assert.strictEqual(admImpersonateCmd.status, 403, 'Admin attempting to View As CMD MUST receive HTTP 403');

  const nonCmdCallers = [
    'gangwalkarishma59@gmail.com', // Counselor
    'rklodi95@gmail.com',          // HR
    'slsharma365@gmail.com',       // Accounts
    'shital.shailendraw@gmail.com' // Partner
  ];
  for (const em of nonCmdCallers) {
    const rDir = await app.call('GET', '/api/v1133/view-as/directory', { query: { realEmail: em, email: em } });
    assert.strictEqual(rDir.status, 403, `Non-CMD/Admin ${em} must receive 403 on directory`);
    const rPrev = await app.call('POST', '/api/v1133/view-as/preview', {
      body: { realEmail: em, email: em, targetEmail: 'gangwalkarishma59@gmail.com', viewAsRole: 'Counselor' }
    });
    assert.strictEqual(rPrev.status, 403, `Non-CMD/Admin ${em} must receive 403 on preview`);
  }
  console.log('  [PASS] 1. CMD & Admin View-As + Anti-CMD 403 Lock + regular roles 403 verified');

  // 2. View As -> Counselor hides ADMIN & CMD P&L (403 on v11.5.0 P&L, 200 on Staff Coach), Exit restores CMD
  const prevCns = await app.call('POST', '/api/v1133/view-as/preview', {
    body: { realEmail: 'mmittal2000@gmail.com', targetEmail: 'gangwalkarishma59@gmail.com', viewAsRole: 'Counselor' }
  });
  assert.strictEqual(prevCns.status, 200);
  assert.strictEqual(prevCns.json.active, true);
  assert.strictEqual(prevCns.json.isEffectiveCmd, false);
  assert.strictEqual(prevCns.json.canSeePnlAndCostFloors, false);
  assert(!(prevCns.json.allowedTabs || []).includes('ADMIN'), 'Counselor View As must hide ADMIN tab');

  const pnlDuringViewAs = await app.call('GET', '/api/v1150/cmd/dual-pnl', {
    query: { email: 'gangwalkarishma59@gmail.com', realEmail: 'mmittal2000@gmail.com', viewAsRole: 'Counselor' }
  });
  assert.strictEqual(pnlDuringViewAs.status, 403, 'CMD P&L must return 403 while viewing as Counselor');

  const coachDuringViewAs = await app.call('GET', '/api/v1150/staff/growth-coach', {
    query: { email: 'gangwalkarishma59@gmail.com', realEmail: 'mmittal2000@gmail.com', viewAsRole: 'Counselor' }
  });
  assert.strictEqual(coachDuringViewAs.status, 200, 'Staff Growth Coach must return 200 while viewing as Counselor');
  assert(!JSON.stringify(coachDuringViewAs.json).includes('allocated_common_cost'), 'Coach preview must contain zero HQ common cost');

  const exitRes = await app.call('POST', '/api/v1133/view-as/preview', {
    body: { realEmail: 'mmittal2000@gmail.com', exit: true }
  });
  assert.strictEqual(exitRes.status, 200);
  assert.strictEqual(exitRes.json.active, false);
  assert.strictEqual(exitRes.json.isEffectiveCmd, true);
  assert.strictEqual(exitRes.json.canSeePnlAndCostFloors, true);
  assert((exitRes.json.allowedTabs || []).includes('ADMIN'), 'Exit View As must restore ADMIN tab for CMD');

  const pnlAfterExit = await app.call('GET', '/api/v1150/cmd/dual-pnl', {
    query: { email: 'mmittal2000@gmail.com', realEmail: 'mmittal2000@gmail.com', viewAsRole: '' }
  });
  assert.strictEqual(pnlAfterExit.status, 200, 'CMD P&L must return 200 after Exit View As');
  console.log('  [PASS] 2. View As -> Counselor hides ADMIN & CMD P&L (403) + serves Staff Coach (200); Exit restores CMD cleanly');

  // 3. Frontend VM DOM verification for Profile Dropdown, #smyk710AuthModal, Top Pill & Non-CMD hiding
  const appleSrc = fs.readFileSync(APPLE_OS_PATH, 'utf8');
  const s1 = appleSrc.indexOf('const CMD_VIEW_AS_PRESETS_V1133 = [');
  const e1 = appleSrc.indexOf('// Passive Client Telemetry Collector');
  const s2 = appleSrc.indexOf('window.openSsoAndOtpAuthModalV710 = function');
  const e2 = appleSrc.indexOf('window.requestLoginOtpV710 = async function');
  assert(s1 > 0 && e1 > s1 && s2 > 0 && e2 > s2, 'Could not extract v11.3.3 View As frontend blocks');

  const domById = new Map();
  const bodyChildren = [];
  const bodyClasses = new Set();
  function makeNode(tag) {
    const n = {
      tagName: tag.toUpperCase(),
      id: '',
      className: '',
      innerHTML: '',
      style: { cssText: '' },
      attrs: {},
      setAttribute(k, v) { this.attrs[k] = String(v); },
      getAttribute(k) { return this.attrs[k] || null; },
      contains() { return false; },
      remove() {
        if (this.id) domById.delete(this.id);
        const ix = bodyChildren.indexOf(this);
        if (ix >= 0) bodyChildren.splice(ix, 1);
      }
    };
    return n;
  }

  let switchCalls = [];
  const sandbox = {
    window: {},
    document: {
      documentElement: { getAttribute: () => 'comfort' },
      body: {
        getAttribute: () => '/?login_sso=1',
        classList: {
          add(c) { bodyClasses.add(c); },
          remove(c) { bodyClasses.delete(c); },
          contains(c) { return bodyClasses.has(c); }
        },
        appendChild(el) {
          bodyChildren.push(el);
          if (el.id) domById.set(el.id, el);
        }
      },
      createElement: (tag) => makeNode(tag),
      getElementById: (id) => domById.get(id) || null,
      addEventListener() {},
      removeEventListener() {}
    },
    STATE: {
      hasSavedSession: true,
      realEmail: 'mmittal2000@gmail.com',
      email: 'mmittal2000@gmail.com',
      previewEmail: '',
      viewAsRole: '',
      viewAsLabel: '',
      cache: { oldKey: 1 },
      bootstrap: {
        viewer: {
          email: 'mmittal2000@gmail.com',
          realEmail: 'mmittal2000@gmail.com',
          realDisplayName: 'Manish Mittal',
          displayName: 'Manish Mittal',
          role: 'Superadmin',
          isRealAuthCmd: true,
          canUseCmdViewAsV1133: true,
          allowedBranches: []
        }
      }
    },
    GOOGLE_G_SVG: '<svg></svg>',
    esc: (s) => String(s == null ? '' : s),
    safeLsGet: () => '0',
    toast: () => {},
    setTimeout: () => {},
    fetch: async () => ({
      ok: true,
      json: async () => ({
        ok: true,
        presets: dirCmd.json.presets,
        staffDirectory: dirCmd.json.staffDirectory
      })
    })
  };
  sandbox.window = sandbox;
  sandbox.window.getThemeModeV1132 = () => 'day';
  sandbox.window.switchPersonaV700 = async (em, role) => {
    switchCalls.push({ em, role });
    if (!role && em === 'mmittal2000@gmail.com') {
      sandbox.STATE.previewEmail = '';
      sandbox.STATE.viewAsRole = '';
      sandbox.STATE.email = 'mmittal2000@gmail.com';
      sandbox.STATE.bootstrap.viewer.role = 'Superadmin';
      sandbox.STATE.bootstrap.viewer.email = 'mmittal2000@gmail.com';
    } else {
      sandbox.STATE.previewEmail = em;
      sandbox.STATE.viewAsRole = role;
      sandbox.STATE.email = em;
      sandbox.STATE.bootstrap.viewer.role = role || 'Counselor';
      sandbox.STATE.bootstrap.viewer.email = em;
    }
  };

  vm.runInNewContext(appleSrc.slice(s1, e1) + '\n' + appleSrc.slice(s2, e2), sandbox);

  // 3a. CMD sees View As inside Profile Dropdown & Auth Modal
  sandbox.toggleProfileDropdownV1131();
  const dd = domById.get('smyk1131ProfileDropdown');
  assert(dd && dd.innerHTML.includes('smyk1133ProfileViewAs'), 'CMD Profile dropdown must render View As section');
  assert(dd.innerHTML.includes('Branch Counselor') && dd.innerHTML.includes('Franchise Partner') && dd.innerHTML.includes('smyk1133ProfileStaffSearch'), 'Profile dropdown must include presets + searchable staff picker');
  dd.remove();

  sandbox.openSsoAndOtpAuthModalV710(false);
  const am = domById.get('smyk710AuthModal');
  assert(am && am.innerHTML.includes('smyk1133AuthModalViewAs'), 'CMD #smyk710AuthModal must render View As section below Signed in');
  assert(am.innerHTML.includes('Signed in: <strong>mmittal2000@gmail.com</strong>'), 'Signed in banner must precede View As');
  assert(am.innerHTML.includes('smyk1133AuthModalStaffSearch'), 'Auth modal must include searchable staff picker');

  // 3b. Apply View As -> Branch Counselor mounts slim top banner + clears cache
  const apRes = await sandbox.applyViewAsV1133('gangwalkarishma59@gmail.com', 'Counselor', 'Branch Counselor');
  assert.strictEqual(apRes.ok, true);
  assert.strictEqual(apRes.active, true);
  assert.strictEqual(Object.keys(sandbox.STATE.cache).length, 0, 'Switching View As must clear stale CMD cache');
  const banner = domById.get('smyk1133ViewAsTopBanner');
  assert(banner && banner.innerHTML.includes('Viewing as:') && banner.innerHTML.includes('Branch Counselor') && banner.innerHTML.includes('Exit View As'), 'Top pill banner must show Viewing as + Exit View As ×');
  assert(bodyClasses.has('smyk1133-has-view-as-banner'));

  // 3c. Exit View As removes top pill & restores CMD
  const exRes = await sandbox.exitViewAsV1133();
  assert.strictEqual(exRes.ok, true);
  assert.strictEqual(exRes.active, false);
  assert(!domById.has('smyk1133ViewAsTopBanner'), 'Exit View As must remove top preview banner');
  assert(!bodyClasses.has('smyk1133-has-view-as-banner'));

  // 3d. Non-CMD (Counselor / Sub-Admin) sees ZERO View As controls & gets 403 from applyViewAsV1133
  sandbox.STATE.realEmail = 'gangwalkarishma59@gmail.com';
  sandbox.STATE.email = 'gangwalkarishma59@gmail.com';
  sandbox.STATE.bootstrap.viewer = {
    email: 'gangwalkarishma59@gmail.com',
    realEmail: 'gangwalkarishma59@gmail.com',
    realDisplayName: 'Karishma',
    role: 'Counselor',
    isRealAuthCmd: false,
    canUseCmdViewAsV1133: false
  };
  sandbox.toggleProfileDropdownV1131();
  const ddNonCmd = domById.get('smyk1131ProfileDropdown');
  assert(ddNonCmd && !ddNonCmd.innerHTML.includes('smyk1133ProfileViewAs'), 'Non-CMD Profile dropdown must NOT render View As');
  ddNonCmd.remove();

  sandbox.openSsoAndOtpAuthModalV710(false);
  const amNonCmd = domById.get('smyk710AuthModal');
  assert(amNonCmd && !amNonCmd.innerHTML.includes('smyk1133AuthModalViewAs'), 'Non-CMD #smyk710AuthModal must NOT render View As');
  amNonCmd.remove();

  const blockedNonCmd = await sandbox.applyViewAsV1133('mmittal2000@gmail.com', '', 'CMD');
  assert.strictEqual(blockedNonCmd.ok, false);
  assert.strictEqual(blockedNonCmd.status, 403, 'Non-CMD applyViewAsV1133 must return 403');
  console.log('  [PASS] 3. Profile dropdown, #smyk710AuthModal, slim top pill & non-CMD hiding verified');

  // 4. Muse context & theme-aware CSS check
  const museSrc = fs.readFileSync(MUSE_PATH, 'utf8');
  assert(museSrc.includes('st.bootstrap && st.bootstrap.viewer') && museSrc.includes('st.viewAsRole'), 'Muse must read active View As role context');
  const cssSrc = fs.readFileSync(ZEN_CSS_PATH, 'utf8');
  assert(cssSrc.includes('#smyk1133ViewAsTopBanner.smyk1133-view-as-banner') && cssSrc.includes('.smyk1133-va-presets-grid'), 'Theme-aware View As CSS rules must be present');
  console.log('  [PASS] 4. Muse active-role sync & theme-aware View As CSS verified');

  console.log('GATE 102C PASSED: 4/4 checks succeeded (0 failures!)');
}

run().catch((err) => {
  console.error('GATE 102C FAILED:', err && err.stack ? err.stack : err);
  process.exit(1);
});
