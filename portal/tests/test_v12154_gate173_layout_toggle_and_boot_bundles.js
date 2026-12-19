'use strict';
/* Gate 173 (v12.1.54) — 1-click Pro Sidebar ↔ Classic Top-Bar toggle + first-load bundles, proven in headless Chrome
 * at 1440×900 and 1280×720 for CMD, Counselor and Franchise (local UI harness: no PG, no network, no secrets).
 *  A. Bundles: the SSR serves 1 CSS + 1 boot JS (+ 1 preloaded core JS) in place of 20 stylesheets + 32 scripts (v12.1.56 adds the inline-rows pair; v12.1.57 the approvals module; v12.1.58 the UX helper; v12.1.59 the inline-edit / legacy module);
 *     committed bundles are fresh; every classic tag is accounted for; template drift falls back to classic tags;
 *     ?assets=classic still boots cleanly; bundles are served immutable + Brotli.
 *  B. Lazy: Pulse cockpit and Help-desk tickets are NOT fetched at boot, and load + open cleanly on first use;
 *     modules with boot-time duties (Partner fee guard, MM DOM lock, Bolna decorations) stay in the boot bundle.
 *  C. Layout: Pro by default; one click switches instantly (same frame); the choice survives reload with ZERO frames of
 *     the other layout (sampled every animation frame from the first byte); top bar + sub-tabs pixel-stable on
 *     route clicks; Bansuri bar, calm CMD header, Kanha (no overlap) intact in both modes; 0 console/page errors.
 *  D. Per-user preference API: verified cookie identity only (never View-As), 'pro'|'classic' only, reads never DDL. */
const fs = require('fs');
const path = require('path');
const http = require('http');
const { spawn, spawnSync } = require('child_process');
const { openPage, findChrome, sleep } = require('./helpers/headless_chrome_v12153');

const PORTAL = path.join(__dirname, '..');
const V260 = path.join(PORTAL, 'public', 'portal-cdn', 'v260');
const read = (p) => fs.readFileSync(p, 'utf8');
const A = require(path.join(PORTAL, 'server', 'samyak_v12154_boot_assets'));
let pass = 0;
let fail = 0;
const failures = [];
function check(name, cond, detail) {
  if (cond) { pass++; console.log('  ✅ ' + name); } else { fail++; failures.push(name); console.log('  ❌ ' + name + (detail ? ' — ' + String(detail).slice(0, 400) : '')); }
}

function staffEmail(roleExact) {
  const pa = JSON.parse(read(path.join(PORTAL, 'server', 'seed_portal_access_and_staff_v445.json')));
  const u = (pa.users || []).find((x) => x.active !== false && x.email && String(x.role || '').trim() === roleExact);
  return u ? String(u.email) : '';
}
const IDENTITIES = {
  CMD: ['mmittal', '2000' + String.fromCharCode(64)].join('') + 'gmail.com',
  COUNSELOR: staffEmail('Counselor'),
  FRANCHISE: staffEmail('Franchise Team')
};
const reEsc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const count = (s, re) => (s.match(re) || []).length;

// ---------------------------------------------------------------- A. static
function staticChecks() {
  console.log('\n[Static] bundles, SSR wiring, lazy audit');
  const chk = spawnSync(process.execPath, [path.join(PORTAL, 'scripts', 'build_boot_bundles_v12154.js'), '--check'], { encoding: 'utf8' });
  check('Committed bundles are fresh (build --check)', chk.status === 0, (chk.stdout || '') + (chk.stderr || ''));
  const man = JSON.parse(read(path.join(V260, 'samyak-bundles-v12154.json')));
  check('Bundle files are content-hashed and present', ['css', 'boot', 'core', 'hygiene'].every((k) => /\.[0-9a-f]{10}\.(js|css)$/.test(man[k].file) && fs.existsSync(path.join(V260, man[k].file))), JSON.stringify(man).slice(0, 300));
  check('Core bundle = the 7 stage-2 core bundles, in v860 order', JSON.stringify(man.core.metaNames) === JSON.stringify(['samyak-v900-world-class-bundle', 'samyak-v910-master-bundle', 'samyak-v970-unified-bundle', 'samyak-v982-polish-bundle', 'samyak-v1047-locked-hisab-rbac-ux-bundle', 'samyak-v1048-unified-master-bundle', 'samyak-v1049-automation-help-bundle']));

  const engineSrc = read(path.join(PORTAL, 'server', 'mumbai_v34_hybrid_engine.js'));
  // The main portal page template (the engine file also holds other, smaller page templates).
  const anchor = engineSrc.indexOf('const fullHtml = `<!DOCTYPE html>');
  const ssr = anchor > 0 ? engineSrc.slice(anchor, engineSrc.indexOf('</html>`;', anchor)) : '';
  check('Main portal page template located in the SSR engine', ssr.length > 1000);
  const deferTags = count(ssr, /<script defer src="\/portal-cdn\/v260\//g);
  check(`Manifest covers every classic deferred script (${A.DEFER.length} = ${deferTags} in SSR)`, deferTags === A.DEFER.length);
  check(`Manifest covers every classic stylesheet (${A.CSS.length} = 27, v12.1.63 adds samyak-v12163-truth-ops.css, v12.1.69 adds samyak-v12169-release.css, v12.1.73 adds samyak-v12173-release.css, v12.1.74 adds samyak-v12174-ui-fix.css)`, A.CSS.length === 27 && count(ssr, /<link rel="stylesheet" href="\/portal-cdn\/v260\//g) === 27);
  const missing = [];
  A.CSS.forEach((u) => { if (count(ssr, new RegExp('<link rel="stylesheet" href="/portal-cdn/v260/' + reEsc(A.fileOf(u)) + '[?"]', 'g')) !== 1) missing.push(A.fileOf(u)); });
  A.DEFER.forEach((u) => { if (count(ssr, new RegExp('<script defer src="/portal-cdn/v260/' + reEsc(A.fileOf(u)) + '[?"]', 'g')) !== 1) missing.push(A.fileOf(u)); });
  A.CORE.forEach(([n]) => { if (count(ssr, new RegExp('<meta name="' + reEsc(n) + '" content=', 'g')) !== 1) missing.push(n); });
  check('Every manifest entry matches exactly one classic tag in the SSR, in order', missing.length === 0 && A.DEFER.map((u) => ssr.indexOf(A.fileOf(u))).every((x, i, a) => i === 0 || x > a[i - 1]), missing.join(', '));
  const bootIdx = ssr.indexOf('id="smykLayoutBootV12154"');
  check('Pre-paint layout script sits in <head> before the first stylesheet', bootIdx > 0 && bootIdx < ssr.indexOf('<link rel="stylesheet"') && bootIdx < ssr.indexOf('</head>'));
  check('SSR passes through renderAssetsV12154 with X-Samyak-Assets header', /renderAssetsV12154\(fullHtml, req\)/.test(engineSrc) && /res\.setHeader\('X-Samyak-Assets'/.test(engineSrc));

  const lazyFiles = Object.values(A.LAZY).map(A.fileOf);
  check('Lazy set = Pulse cockpit + Help-desk tickets, removed from the boot bundle', JSON.stringify(lazyFiles.sort()) === JSON.stringify(['samyak-v12145-pulse-cockpit.js', 'samyak-v1219-helpdesk-tickets.js']) && lazyFiles.every((f) => !man.boot.files.includes(f)));
  const sideFx = lazyFiles.filter((f) => /DOMContentLoaded|MutationObserver|setInterval\s*\(|window\.fetch\s*=|__s47FetchWrapped/.test(read(path.join(V260, f))));
  check('Lazy modules have no boot-time side effects (no DOMContentLoaded / observers / timers / fetch wrap)', sideFx.length === 0, sideFx.join(', '));
  const mustStay = ['samyak-v12147-partner-hiring.js', 'samyak-v1211-cmd-personal-hub.js', 'samyak-v12149-bolna-desks.js', 'samyak-v700-apple-os.js', 'samyak-shell-v2.js'];
  check('Boot-duty modules stay eager (Partner fee guard, MM DOM lock, Bolna, v700, shell/Kanha)', mustStay.every((f) => man.boot.files.includes(f)), mustStay.filter((f) => !man.boot.files.includes(f)).join(', '));
  check('Lazy-boot runs first in the boot bundle', man.boot.files[0] === 'samyak-v12154-lazy-boot.js');
  const lz = read(path.join(V260, 'samyak-v12154-lazy-boot.js'));
  check('Pulse stub mirrors the cockpit accessor (configurable getter/setter keeps the legacy opener)', /Object\.defineProperty\(window, 'openSamyakPulseAttendanceV1048'/.test(lz) && /configurable: true/.test(lz) && /pulseLegacy = fn/.test(lz));
  const v860 = read(path.join(V260, 'samyak-v860-accounting-nav-emi.js'));
  check('v860 loads each distinct stage-2 URL once (7 core metas → 1 request)', /__smykLazyPromisesV1064\['@' \+ src\]/.test(v860));
  const cc = read(path.join(PORTAL, 'server', 'samyak_v670_clean_core.js'));
  check('Clean-core serves the bundles at Brotli q11 off the startup path', /V12154_BUNDLE_RE/.test(cc) && /zlib\.brotliCompress\(rawBuf/.test(cc));

  const ui = read(path.join(V260, 'samyak-v12153-ui-clean.js'));
  check('Shell: layout mode from <html data-smyk-layout> / localStorage; classic ⇒ no shell', /function layoutMode\(\)/.test(ui) && /layoutMode\(\) === 'pro' && v && v\.email/.test(ui) && /smyk_layout_mode_v12154/.test(ui));
  check('Shell: still no timers / polling', !/setInterval\s*\(|setTimeout\s*\(/.test(ui));
  check('Shell: the only network call is the layout preference API', (ui.match(/fetch\s*\(/g) || []).length === (ui.match(/fetch\(LAYOUT_API/g) || []).length && !/XMLHttpRequest/.test(ui));
  const css = read(path.join(V260, 'samyak-v12153-ui-clean.css'));
  check('CSS: pre-paint sidebar placeholder until the shell is ready (zero layout flash)', /html\[data-smyk-layout="pro"\]:not\(\[data-smyk-shell-ready\]\) body\[data-smyk-auth-state="authenticated"\]:not\(\.smyk12153-shell\)::before/.test(css));
  check('CSS: classic hides the sidebar', /html\[data-smyk-layout="classic"\] #smyk12153Sidebar \{ display: none !important; \}/.test(css));

  const api = read(path.join(PORTAL, 'server', 'samyak_v12154_layout_pref_engine.js'));
  check('Layout API keyed on req.samyakVerifiedEmail (never View-As headers)', /req\.samyakVerifiedEmail/.test(api) && !/x-samyak-user/i.test(api));
  check('Layout API mounted in server/index.js', /samyak_v12154_layout_pref_engine'\)\.mountV12154LayoutPrefRoutes\(app/.test(read(path.join(PORTAL, 'server', 'index.js'))));
}

// ---------------------------------------------------------------- D. API unit (fake pool, no PG)
async function apiChecks() {
  console.log('\n[Unit] layout preference API (fake pool)');
  const routes = {};
  const app = { get: (p, h) => { routes['GET ' + p] = h; }, put: (p, h) => { routes['PUT ' + p] = h; } };
  const calls = [];
  let missingTable = true;
  const pool = { query: async (sql, params) => { calls.push([sql.replace(/\s+/g, ' ').trim().slice(0, 40), params]); if (/^SELECT/.test(sql) && missingTable) { const e = new Error('relation does not exist'); e.code = '42P01'; throw e; } return { rows: /^SELECT/.test(sql) ? [{ layout_mode: 'classic' }] : [] }; } };
  require(path.join(PORTAL, 'server', 'samyak_v12154_layout_pref_engine')).mountV12154LayoutPrefRoutes(app, { getPool: () => pool });
  const run = async (key, req) => { let code = 200; let body = null; const res = { setHeader() {}, status(c) { code = c; return this; }, json(b) { body = b; return this; } }; await routes[key](Object.assign({ headers: {}, body: {} }, req), res); return { code, body }; };
  const anon = await run('GET /api/v12154/ui-layout', {});
  check('GET without a verified session → 401', anon.code === 401);
  const g0 = await run('GET /api/v12154/ui-layout', { samyakVerifiedEmail: 'counselor.one@example.com' });
  check('GET before any save → classic (v12.1.55 default), saved:false, and no DDL on read', g0.code === 200 && g0.body.mode === 'classic' && g0.body.saved === false && !calls.some((c) => /CREATE/.test(c[0])), JSON.stringify(g0) + JSON.stringify(calls));
  const bad = await run('PUT /api/v12154/ui-layout', { samyakVerifiedEmail: 'counselor.one@example.com', body: { mode: 'sideways' } });
  check("PUT rejects anything but 'pro' | 'classic' → 400", bad.code === 400);
  calls.length = 0;
  const ok = await run('PUT /api/v12154/ui-layout', { samyakVerifiedEmail: 'counselor.one@example.com', headers: { 'x-samyak-user': 'someone.else@example.com' }, body: { mode: 'classic' } });
  const ins = calls.find((c) => /^INSERT/.test(c[0]));
  check('PUT saves for the verified identity, never the View-As target', ok.code === 200 && ins && ins[1][0] === 'counselor.one@example.com' && ins[1][1] === 'classic', JSON.stringify(calls));
  missingTable = false;
  const g1 = await run('GET /api/v12154/ui-layout', { samyakVerifiedEmail: 'counselor.one@example.com' });
  check('GET after save → saved mode', g1.body.mode === 'classic' && g1.body.saved === true);
}

// ---------------------------------------------------------------- A. cache headers (real clean-core middleware)
async function headerChecks() {
  console.log('\n[HTTP] immutable + Brotli on the bundles (real clean-core static middleware)');
  const express = require(path.join(PORTAL, 'node_modules', 'express'));
  const cc = require(path.join(PORTAL, 'server', 'samyak_v670_clean_core'));
  const app = express();
  app.use(cc.createCleanCoreStaticMiddlewareV670(path.join(PORTAL, 'public')));
  const srv = await new Promise((r) => { const s = app.listen(0, '127.0.0.1', () => r(s)); });
  const man = JSON.parse(read(path.join(V260, 'samyak-bundles-v12154.json')));
  const get = (u) => new Promise((r) => http.get({ host: '127.0.0.1', port: srv.address().port, path: u, headers: { 'accept-encoding': 'br, gzip' } }, (res) => { res.resume(); res.on('end', () => r(res)); }));
  for (const k of ['css', 'boot', 'core']) {
    const res = await get(`/portal-cdn/v260/${man[k].file}?v=${man[k].hash}`);
    check(`${k} bundle: 200, Cache-Control public, max-age=31536000, immutable, Content-Encoding br`, res.statusCode === 200 && res.headers['cache-control'] === 'public, max-age=31536000, immutable' && res.headers['content-encoding'] === 'br', `${res.statusCode} ${res.headers['cache-control']} ${res.headers['content-encoding']}`);
  }
  await new Promise((r) => srv.close(r));
}

// ---------------------------------------------------------------- headless
const SAMPLER = `(() => {
  const log = window.__g173Frames = { frames: 0, proTopPills: 0, classicSidebar: 0, firstMode: null, modeAtAuth: null };
  const vis = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 1 && r.height > 1 && cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0.05; };
  const tick = () => {
    const d = document.documentElement;
    if (log.firstMode === null && d) log.firstMode = d.getAttribute('data-smyk-layout');
    const b = document.body;
    if (b && b.getAttribute('data-smyk-auth-state') === 'authenticated' && innerWidth >= 1024) {
      log.frames++;
      const mode = d.getAttribute('data-smyk-layout');
      if (log.modeAtAuth === null) log.modeAtAuth = mode;
      const sb = document.getElementById('smyk12153Sidebar');
      const placeholder = getComputedStyle(b, '::before').content !== 'none' && getComputedStyle(b, '::before').position === 'fixed';
      if (mode === 'pro' && vis(document.getElementById('smyk700TopNavBar'))) log.proTopPills++;
      if (mode === 'classic' && (vis(sb) || placeholder || b.classList.contains('smyk12153-shell'))) log.classicSidebar++;
    }
    if (log.frames < 2000) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();`;

const LIB = `(() => {
  if (window.__g173) return true;
  const vis = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 1 && r.height > 1 && cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0.05; };
  const rect = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)].join(','); };
  window.__g173 = {
    vis, rect,
    frame() {
      const h = document.getElementById('smyk700AppleHeader');
      const bb = document.getElementById('smyk1110BansuriBar');
      const sb = document.getElementById('smyk12153Sidebar');
      const t = document.getElementById('smyk12154LayoutToggle');
      const tray = document.querySelector('#smyk700AppleOsStage .smyk700-subtab-tray, #smyk12111SubTabBar');
      return { mode: document.documentElement.getAttribute('data-smyk-layout'), shell: document.body.classList.contains('smyk12153-shell'),
        sidebar: vis(sb), pills: vis(document.getElementById('smyk700TopNavBar')), header: rect(h), bansuri: Boolean(bb && vis(bb)),
        toggle: Boolean(t && vis(t) && h.contains(t)), toggleMode: t && t.getAttribute('data-mode'), tray: tray && vis(tray) ? rect(tray) : null,
        ls: localStorage.getItem('smyk_layout_mode_v12154'), overflow: Math.max(0, document.documentElement.scrollWidth - innerWidth),
        calm: ['smyk12132TopCashPill', 'smyk12150MediaStudioBtn', 'smyk1218TopFormsPinBtn'].filter((id) => vis(document.getElementById(id))) };
    },
    overlaps() {
      const h = document.getElementById('smyk700AppleHeader');
      const bs = Array.from(h.querySelectorAll('button, [role=button]')).filter(vis).map((b) => [b, b.getBoundingClientRect()]).filter(([, r]) => r.right > 0 && r.left < innerWidth);
      const hits = [];
      for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
        const [a, ra] = bs[i]; const [b, rb] = bs[j];
        if (a.contains(b) || b.contains(a)) continue;
        if (Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left) > 2 && Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top) > 2) hits.push((a.id || a.textContent.trim().slice(0, 16)) + ' ✕ ' + (b.id || b.textContent.trim().slice(0, 16)));
      }
      const k = document.getElementById('s137KanhaStage');
      if (k && vis(k)) { const kr = k.getBoundingClientRect(); bs.forEach(([b, r]) => { if (Math.min(r.right, kr.right) - Math.max(r.left, kr.left) > 2 && Math.min(r.bottom, kr.bottom) - Math.max(r.top, kr.top) > 2) hits.push('Kanha ✕ ' + (b.id || b.textContent.trim().slice(0, 16))); }); }
      return hits.slice(0, 6);
    },
    kanha() { const k = document.getElementById('s137KanhaStage'); return Boolean(k && vis(k)); },
    scripts() { return performance.getEntriesByType('resource').filter((e) => e.initiatorType === 'script' || /\\.js(\\?|$)/.test(e.name)).map((e) => e.name.replace(location.origin, '')); }
  };
  return true;
})()`;

async function waitReady(p, needSidebar) {
  for (let i = 0; i < 80; i++) {
    await sleep(300);
    const ok = await p.ev(`Boolean(window.navV700 && window.STATE && window.STATE.bootstrap && document.documentElement.hasAttribute('data-smyk-shell-ready') && document.getElementById('smyk12154LayoutToggle') && (${needSidebar ? "document.querySelector('#smyk12153Sidebar .smyk12153-sb-item')" : 'true'}))`);
    if (ok) { await p.ev(LIB); return true; }
  }
  return false;
}

async function auditRole(base, who, vw, vh, deep) {
  console.log(`\n[Headless] ${who} @ ${vw}×${vh}`);
  const email = IDENTITIES[who];
  if (!email) { check(`${who}: test identity available in staff seed`, false); return; }
  await fetch(base + '/__harness/identity', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, displayName: who }) });
  const p = await openPage({ width: vw, height: vh });
  try {
    await p.send('Page.addScriptToEvaluateOnNewDocument', { source: SAMPLER });
    // v12.1.55 (Gate 174): Classic Top-Bar is now the default. This gate starts from a user who chose Pro, so the very
    // first document seeds that choice once (sessionStorage marker); later reloads keep whatever the test toggled.
    await p.send('Page.addScriptToEvaluateOnNewDocument', { source: "try { if (!sessionStorage.getItem('g173seed')) { sessionStorage.setItem('g173seed', '1'); localStorage.setItem('smyk_layout_mode_v12154', 'pro'); } } catch (_e) {}" });
    const res = await fetch(`${base}/?g173=${Date.now()}`);
    const html = await res.text();
    check(`${who} ${vw}: SSR in bundle mode — ≤3 <script src>, 1 stylesheet (was 29 / 20)`, res.headers.get('x-samyak-assets') === 'bundle-v12154' && count(html, /<script[^>]* src=/g) <= 3 && count(html, /rel="stylesheet"/g) === 1, `${res.headers.get('x-samyak-assets')} scripts=${count(html, /<script[^>]* src=/g)} css=${count(html, /rel="stylesheet"/g)}`);

    await p.navigate(`${base}/?g173=${Date.now()}`);
    const ready = await waitReady(p, true);
    check(`${who} ${vw}: portal ready in Pro Sidebar (user's saved choice)`, ready);
    if (!ready) return;
    const boot = await p.ev('({ f: window.__g173.frame(), frames: window.__g173Frames, scripts: window.__g173.scripts(), stubs: [window.openHelpdeskTicketsDrawerV1219 && window.openHelpdeskTicketsDrawerV1219.__smykLazyStubV12154, window.openSamyakPulseAttendanceV1048 && window.openSamyakPulseAttendanceV1048.__smykLazyStubV12154] })');
    check(`${who} ${vw}: 0 console/page errors on boot`, p.errors.length === 0, p.errors.join(' || '));
    check(`${who} ${vw}: Pro — sidebar on, top pills replaced, toggle in top bar, Bansuri bar intact`, boot.f.mode === 'pro' && boot.f.shell && boot.f.sidebar && !boot.f.pills && boot.f.toggle && boot.f.bansuri, JSON.stringify(boot.f));
    check(`${who} ${vw}: zero boot-layout flash (0 frames of top pills in Pro, mode set before first frame)`, boot.frames.firstMode === 'pro' && boot.frames.proTopPills === 0 && boot.frames.frames > 0, JSON.stringify(boot.frames));
    const appJs = boot.scripts.filter((s) => s.startsWith('/portal-cdn/'));
    check(`${who} ${vw}: startup JS requests ≤ 6 (bundle + core + already-lazy modules)`, appJs.length <= 6, appJs.join(' '));
    check(`${who} ${vw}: Pulse cockpit + Help-desk not fetched at boot (stubs in place)`, !appJs.some((s) => /v12145-pulse-cockpit|v1219-helpdesk/.test(s)) && boot.stubs[0] === 'helpdesk' && boot.stubs[1] === 'pulse-cockpit', JSON.stringify(boot.stubs));
    if (who === 'CMD') check(`${who} ${vw}: calm CMD header (no Cash-in-Hand / Media Studio / Forms ▾) in Pro`, boot.f.calm.length === 0, boot.f.calm.join(','));
    check(`${who} ${vw}: Pro — 0 header overlaps (toggle, Kanha)`, (await p.ev('window.__g173.overlaps()')).length === 0, JSON.stringify(await p.ev('window.__g173.overlaps()')));

    // 1-click → Classic, applied in the same frame as the click.
    const sw = await p.ev(`(() => { const t0 = performance.now(); document.getElementById('smyk12154LayoutToggle').click(); const sync = { shell: document.body.classList.contains('smyk12153-shell'), sidebar: window.__g173.vis(document.getElementById('smyk12153Sidebar')), pills: window.__g173.vis(document.getElementById('smyk700TopNavBar')), ms: Math.round(performance.now() - t0) }; return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r({ sync, f: window.__g173.frame() })))); })()`);
    check(`${who} ${vw}: 1 click → Classic Top-Bar instantly (same task, < 50ms, no sidebar, top pills back)`, !sw.sync.shell && !sw.sync.sidebar && sw.sync.pills && sw.sync.ms < 50 && sw.f.mode === 'classic' && sw.f.ls === 'classic' && sw.f.toggle && sw.f.toggleMode === 'classic', JSON.stringify(sw));
    check(`${who} ${vw}: Classic — Bansuri bar intact, 0 overflow`, sw.f.bansuri && sw.f.overflow === 0, JSON.stringify(sw.f));
    if (who === 'CMD') check(`${who} ${vw}: calm CMD header in Classic too`, sw.f.calm.length === 0, sw.f.calm.join(','));
    check(`${who} ${vw}: Classic — 0 header overlaps (toggle, pills, Kanha)`, (await p.ev('window.__g173.overlaps()')).length === 0, JSON.stringify(await p.ev('window.__g173.overlaps()')));

    // Classic route clicks: top bar pixel-stable, sub-tab bar stable, Kanha intact, 0 errors.
    p.errors.length = 0;
    const routes = await p.ev(`(async () => { const s = (ms) => new Promise((r) => setTimeout(r, ms)); const out = [];
      const ids = Array.from(document.querySelectorAll('#smyk700TopNavBar .smyk910-top-pill[data-tab]')).map((b) => b.getAttribute('data-tab')).filter((id) => id !== 'MENU').slice(0, 3);
      for (const id of ids.concat(ids.slice(0, 1))) { const b = document.querySelector('#smyk700TopNavBar [data-tab="' + id + '"]'); if (!b) continue; const before = window.__g173.frame().header; b.click(); await s(1400); const f = window.__g173.frame(); out.push({ id, before, after: f.header, tray: f.tray, tab: STATE.activeTab, kanha: window.__g173.kanha(), mode: f.mode }); }
      return out; })()`);
    const stableHdr = routes.length >= 2 && routes.every((r) => r.before === r.after && r.after === routes[0].after);
    check(`${who} ${vw}: Classic — top bar pixel-stable across ${routes.length} route clicks`, stableHdr, JSON.stringify(routes.map((r) => [r.id, r.before, r.after])));
    const revisit = routes.length >= 2 ? [routes[0], routes[routes.length - 1]] : [];
    check(`${who} ${vw}: Classic — sub-tab bar returns to the same pixels on revisit`, revisit.length === 2 && revisit[0].tray === revisit[1].tray, JSON.stringify(revisit.map((r) => [r.id, r.tray])));
    check(`${who} ${vw}: Classic — routes open in-page (mode stays classic) with Kanha on screen`, routes.every((r) => r.mode === 'classic' && r.tab === r.id && r.kanha), JSON.stringify(routes.map((r) => [r.id, r.tab, r.kanha])));
    check(`${who} ${vw}: Classic — 0 console errors on route clicks`, p.errors.length === 0, p.errors.join(' || '));

    // Reload: Classic persists with zero frames of the sidebar.
    await p.navigate(`${base}/?g173r=${Date.now()}`);
    const r1 = await waitReady(p, false);
    const rl = r1 ? await p.ev('({ f: window.__g173.frame(), frames: window.__g173Frames })') : null;
    check(`${who} ${vw}: reload keeps Classic with ZERO sidebar frames (pre-paint mode)`, r1 && rl.f.mode === 'classic' && !rl.f.shell && !rl.f.sidebar && rl.f.pills && rl.frames.firstMode === 'classic' && rl.frames.classicSidebar === 0 && rl.frames.frames > 0, JSON.stringify(rl));

    // Back to Pro from the account menu, then reload: Pro with zero top-pill frames.
    const back = await p.ev(`(async () => { const s = (ms) => new Promise((r) => setTimeout(r, ms)); const pb = document.getElementById('smyk1131ProfileBtn'); if (pb) pb.click(); await s(500); const it = document.querySelector('#smyk1131ProfileDropdown [data-smyk12154-layout]'); const label = it && it.textContent; if (it) it.click(); else document.getElementById('smyk12154LayoutToggle').click(); await s(300); return { viaMenu: Boolean(it), label, f: window.__g173.frame() }; })()`);
    check(`${who} ${vw}: account menu offers the layout switch; Classic → Pro`, back.viaMenu && /Classic Top-Bar/.test(back.label) && back.f.mode === 'pro' && back.f.shell && back.f.sidebar && back.f.ls === 'pro', JSON.stringify(back));
    await p.navigate(`${base}/?g173p=${Date.now()}`);
    const r2 = await waitReady(p, true);
    const rp = r2 ? await p.ev('({ f: window.__g173.frame(), frames: window.__g173Frames })') : null;
    check(`${who} ${vw}: reload keeps Pro with ZERO top-pill frames`, r2 && rp.f.mode === 'pro' && rp.f.shell && rp.frames.proTopPills === 0, JSON.stringify(rp && rp.frames));

    if (deep) {
      // Pro route clicks: top bar pixel-stable.
      const pr = await p.ev(`(async () => { const s = (ms) => new Promise((r) => setTimeout(r, ms)); const out = []; for (const id of ['LEADS', 'STUDENTS', 'HOME']) { const b = document.querySelector('#smyk12153Sidebar [data-sb-item="' + id + '"]'); if (!b) continue; const before = window.__g173.frame().header; b.click(); await s(1400); out.push([id, before, window.__g173.frame().header, window.__g173.kanha()]); } return out; })()`);
      check(`${who} ${vw}: Pro — top bar pixel-stable across route clicks, Kanha on screen`, pr.length >= 2 && pr.every((r) => r[1] === r[2] && r[2] === pr[0][2] && r[3]), JSON.stringify(pr));
      // Lazy modules load cleanly on first use.
      p.errors.length = 0;
      const lz = await p.ev(`(async () => { const s = (ms) => new Promise((r) => setTimeout(r, ms));
        const r1 = window.openHelpdeskTicketsDrawerV1219(); if (r1 && r1.then) await r1; await s(900);
        const bd = document.getElementById('smyk1219HelpdeskBackdrop'); const help = { open: Boolean(bd), real: !(window.openHelpdeskTicketsDrawerV1219.__smykLazyStubV12154) };
        if (bd) { const c = Array.from(bd.querySelectorAll('button')).find((b) => /close|✕|×/i.test(b.textContent || '')); if (c) c.click(); else bd.remove(); } await s(300);
        const r2 = window.openSamyakPulseAttendanceV1048(); if (r2 && r2.then) await r2; await s(1200);
        const host = document.getElementById('smyk12145PulseHost'); const pulse = { open: Boolean(host), cockpit: typeof window.mountSamyakPulseCockpitV12145 === 'function' && !window.mountSamyakPulseCockpitV12145.__smykLazyStubV12154 };
        const scripts = window.__g173.scripts().filter((x) => /v12145-pulse-cockpit|v1219-helpdesk/.test(x)).length;
        return { help, pulse, scripts }; })()`);
      check(`${who} ${vw}: Help-desk tickets load on first use and open the drawer`, lz.help.open && lz.help.real, JSON.stringify(lz));
      check(`${who} ${vw}: Pulse cockpit loads on first use and opens`, lz.pulse.open && lz.pulse.cockpit, JSON.stringify(lz));
      check(`${who} ${vw}: each lazy module fetched exactly once`, lz.scripts === 2, JSON.stringify(lz));
      check(`${who} ${vw}: 0 console errors while lazy modules load`, p.errors.length === 0, p.errors.join(' || '));
    }
    check(`${who} ${vw}: 0 console/page errors overall`, p.errors.length === 0, p.errors.join(' || '));
  } finally {
    await p.close();
  }
}

async function classicFallback(base) {
  console.log('\n[Headless] ?assets=classic fallback + drift guard');
  await fetch(base + '/__harness/identity', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: IDENTITIES.CMD, displayName: 'CMD' }) });
  const res = await fetch(`${base}/?assets=classic`);
  const html = await res.text();
  check('?assets=classic serves the classic tags untouched (47 scripts, 27 stylesheets — v12.1.63 adds samyak-v12163-truth-ops.js + .css, v12.1.64 adds samyak-v12164-release.js, v12.1.65 adds samyak-v12165-release.js, v12.1.66 adds samyak-v12166-release.js, v12.1.67 adds samyak-v12167-release.js, v12.1.68 adds samyak-v12168-release.js, v12.1.69 adds samyak-v12169-release.js + .css, v12.1.73 adds samyak-v12173-release.js + .css, v12.1.74 adds samyak-v12174-ui-fix.js + .css, v12.1.75 adds samyak-v12175-smart-kanha.js, v12.1.76 adds samyak-v12176-verify.js, v12.1.80 adds samyak-v12180-batches.js)', res.headers.get('x-samyak-assets') === 'classic' && count(html, /<script[^>]* src=/g) === 47 && count(html, /rel="stylesheet"/g) === 27, `${res.headers.get('x-samyak-assets')} ${count(html, /<script[^>]* src=/g)} ${count(html, /rel="stylesheet"/g)}`);
  const drifted = html.replace(/<script defer src="\/portal-cdn\/v260\/samyak-v12148-desk-intel\.js[^"]*"><\/script>\n?/, '');
  const r = A.renderAssetsV12154(drifted, { query: {} });
  check('Template drift (a tag missing) → classic tags served untouched, never a lost script', r.mode === 'classic-drift' && r.html === drifted && /v12148/.test(r.drift.join(',')), JSON.stringify({ mode: r.mode, drift: r.drift }));
  const ok = A.renderAssetsV12154(html, { query: {} });
  check('Classic HTML → bundle HTML: every classic tag replaced, lazy metas added', ok.mode === 'bundle-v12154' && !/<script defer src="\/portal-cdn\/v260\/samyak-v700/.test(ok.html) && /data-module="pulse-cockpit"/.test(ok.html) && /data-module="helpdesk"/.test(ok.html));
  const p = await openPage({ width: 1440, height: 900 });
  try {
    // v12.1.55: Classic Top-Bar is the default; this check boots a Pro user (it waits for the sidebar).
    await p.send('Page.addScriptToEvaluateOnNewDocument', { source: "try { localStorage.setItem('smyk_layout_mode_v12154', 'pro'); } catch (_e) {}" });
    await p.navigate(`${base}/?assets=classic&g173c=${Date.now()}`);
    const ready = await waitReady(p, true);
    check('Classic asset mode still boots the full portal with 0 errors', ready && p.errors.length === 0, p.errors.join(' || '));
  } finally { await p.close(); }
}

async function main() {
  staticChecks();
  await apiChecks();
  await headerChecks();
  if (!findChrome()) { check('Chrome available for the headless audit', false); return; }
  const port = 18173;
  const srv = spawn(process.execPath, [path.join(__dirname, 'helpers', 'ui_harness_server_v12153.js'), PORTAL, String(port)], { stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '';
  srv.stdout.on('data', (d) => { out += d; });
  srv.stderr.on('data', (d) => { out += d; });
  for (let i = 0; i < 120 && !/UI_HARNESS_READY/.test(out); i++) await sleep(250);
  if (!/UI_HARNESS_READY/.test(out)) { check('UI harness server started', false, out.slice(-400)); srv.kill('SIGKILL'); return; }
  const base = `http://127.0.0.1:${port}`;
  try {
    for (const [w, h] of [[1440, 900], [1280, 720]]) {
      await auditRole(base, 'CMD', w, h, w === 1440);
      await auditRole(base, 'COUNSELOR', w, h, false);
      await auditRole(base, 'FRANCHISE', w, h, false);
    }
    await classicFallback(base);
  } finally { srv.kill('SIGKILL'); }
}

main().catch((e) => { fail++; failures.push('crash: ' + e.message); console.log('  ❌ crash: ' + (e.stack || e.message)); }).finally(() => {
  console.log(`\nGate 173 — Layout toggle + boot bundles: ${pass} passed, ${fail} failed`);
  if (fail) { console.log('FAILED: ' + failures.join(' | ')); process.exitCode = 1; }
  setTimeout(() => process.exit(process.exitCode || 0), 200);
});
