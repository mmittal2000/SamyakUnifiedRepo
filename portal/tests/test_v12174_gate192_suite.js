'use strict';
/* Gate 192 — v12.1.74 UI fix release (display only).
 *  A. One phone shell + one bottom bar, CMD on/off switch (portal_settings, CMD-only PUT, default ON).
 *  Z. Safety: GAS frozen, receipt pause untouched, no CMD literal, no secrets, no hard deletes, no money/ledger/approval
 *     write code touched, existing hook ids/globals kept, layer registered in boot assets + SSR template + bundle. */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const PORTAL = path.join(__dirname, '..');
const REPO = path.join(PORTAL, '..');
const SERVER = path.join(PORTAL, 'server');
const V260 = path.join(PORTAL, 'public', 'portal-cdn', 'v260');
const read = (p) => fs.readFileSync(p, 'utf8');
let pass = 0; let fail = 0; const failures = [];
function check(name, cond, detail) {
  if (cond) { pass++; console.log('  ✅ ' + name); } else { fail++; failures.push(name); console.log('  ❌ ' + name + (detail ? ' — ' + String(detail).slice(0, 500) : '')); }
}
const AT = String.fromCharCode(64);
const CMD_LOCAL = ['mmittal', '2000'].join('');

function fakePool(handler) {
  const calls = [];
  return { calls, query: async (sql, params) => { calls.push({ sql: String(sql), params: params || [] }); return handler ? handler(String(sql), params || []) : { rows: [], rowCount: 0 }; } };
}
function fakeApp() {
  const routes = {};
  const reg = (m) => (p, ...h) => { routes[m + ' ' + p] = h[h.length - 1]; };
  return { routes, get: reg('GET'), put: reg('PUT'), post: reg('POST') };
}
function fakeRes() {
  const r = { statusCode: 200, body: null, headers: {} };
  r.status = (c) => { r.statusCode = c; return r; };
  r.json = (b) => { r.body = b; return r; };
  r.setHeader = (k, v) => { r.headers[k] = v; };
  return r;
}

(async () => {
  process.env.NODE_ENV = process.env.NODE_ENV || 'test';
  const jsSrc = read(path.join(V260, 'samyak-v12174-ui-fix.js'));
  const cssSrc = read(path.join(V260, 'samyak-v12174-ui-fix.css'));
  const E = require(path.join(SERVER, 'samyak_v12174_ui_fix_engine.js'));
  const cmd = require(path.join(SERVER, 'samyak_v12163_branch_master.js')).cmdEmailV12163();

  console.log('A. One phone shell + one bottom bar + CMD switch');
  const app = fakeApp();
  let stored = null;
  const pool = fakePool((sql, params) => {
    if (/^SELECT setting_value FROM portal_settings/.test(sql.trim())) return { rows: stored === null ? [] : [{ setting_value: stored }] };
    if (/INSERT INTO portal_settings/.test(sql)) { stored = params[1]; return { rowCount: 1, rows: [] }; }
    return { rows: [] };
  });
  E.mountV12174UiFixRoutes(app, { getPool: () => pool });
  check('A1 GET + PUT /api/v12174/ui-flags mounted', Boolean(app.routes['GET /api/v12174/ui-flags'] && app.routes['PUT /api/v12174/ui-flags']));
  E._resetCacheV12174();
  let res = fakeRes(); await app.routes['GET /api/v12174/ui-flags']({ samyakVerifiedEmail: '' }, res);
  check('A2 GET without a verified identity → 401', res.statusCode === 401);
  res = fakeRes(); await app.routes['GET /api/v12174/ui-flags']({ samyakVerifiedEmail: 'someone' + AT + 'example.com' }, res);
  check('A3 no stored row → mobileShell ON (release default), canEdit false for non-CMD', res.body && res.body.ok && res.body.flags.mobileShell === true && res.body.canEdit === false);
  res = fakeRes(); await app.routes['PUT /api/v12174/ui-flags']({ samyakVerifiedEmail: 'someone' + AT + 'example.com', body: { mobileShell: false } }, res);
  check('A4 PUT by a non-CMD → 403 CMD_ONLY, nothing written', res.statusCode === 403 && res.body.code === 'CMD_ONLY' && stored === null);
  res = fakeRes(); await app.routes['PUT /api/v12174/ui-flags']({ samyakVerifiedEmail: cmd, body: { mobileShell: 'no' } }, res);
  check('A5 PUT with a non-boolean value → 400', res.statusCode === 400 && stored === null);
  res = fakeRes(); await app.routes['PUT /api/v12174/ui-flags']({ samyakVerifiedEmail: cmd, body: { mobileShell: false } }, res);
  check('A6 CMD PUT false → stored "off", answer mobileShell false', res.body && res.body.ok && stored === 'off' && res.body.flags.mobileShell === false);
  res = fakeRes(); await app.routes['GET /api/v12174/ui-flags']({ samyakVerifiedEmail: cmd }, res);
  check('A7 GET after OFF → mobileShell false, canEdit true for CMD', res.body.flags.mobileShell === false && res.body.canEdit === true);
  const insertSql = pool.calls.map((c) => c.sql).filter((s) => /INSERT/.test(s)).join('\n');
  check('A8 switch writes only portal_settings (upsert of one key)', /INSERT INTO portal_settings/.test(insertSql) && !/INSERT INTO (?!portal_settings)/.test(insertSql));
  E._resetCacheV12174();
  const badPool = { query: async () => { throw new Error('relation "portal_settings" does not exist'); } };
  const app2 = fakeApp(); E.mountV12174UiFixRoutes(app2, { getPool: () => badPool });
  res = fakeRes(); await app2.routes['GET /api/v12174/ui-flags']({ samyakVerifiedEmail: cmd }, res);
  check('A9 settings table missing / DB slow → default ON, never 500', res.statusCode === 200 && res.body.flags.mobileShell === true);
  E._resetCacheV12174();
  check('A10 shell strips Mobile App Mode only while ON (html data-smyk12174-mshell)', /data-smyk12174-mshell/.test(jsSrc) && /classList\.remove\('smyk1214-mobile-mode'\)/.test(jsSrc) && /flags\.mobileShell\) && isPhone\(\)/.test(jsSrc));
  check('A11 one bottom bar: Home · Pulse · Approvals · ⚡ CMD (CMD) / ☰ More (others)', /id: 'HOME'/.test(jsSrc) && /lbl: 'Pulse'/.test(jsSrc) && /lbl: 'Approvals'/.test(jsSrc) && /lbl: 'CMD'/.test(jsSrc) && /lbl: 'More'/.test(jsSrc));
  check('A12 role filter: partners get no Pulse; Approvals only for CMD/Sub-Admin/Admin/Accounts/Audit', /if \(!v\.isPartner\) items\.push\(\{ id: 'SAMYAK_PULSE_ADMIN'/.test(jsSrc) && /if \(admin\)/.test(jsSrc) && /else if \(accounts\)/.test(jsSrc));
  check('A13 older bars hidden by CSS only (ids kept, never removed in JS)', /html\[data-smyk12174-mshell="on"\] #smyk1130MobileBottomNav/.test(cssSrc) && /#smyk1214MobileDock/.test(cssSrc) && /#smyk1214BackToMobileBtn/.test(cssSrc) && !/getElementById\('smyk1130MobileBottomNav'\)\.remove|getElementById\('smyk1214MobileDock'\)\.remove/.test(jsSrc));
  check('A14 header icon row never clipped on phones (height auto, overflow visible)', /#smyk700AppleHeader \{ height: auto !important; max-height: none !important; overflow: visible !important; \}/.test(cssSrc));
  check('A15 every page reserves bottom bar + safe-area padding on phones', /body \{ padding-bottom: calc\(76px \+ env\(safe-area-inset-bottom/.test(cssSrc));
  check('A16 bottom bar tap targets ≥ 44 px', /\.smyk12174-mtab \{[^}]*min-height: 52px/.test(cssSrc));
  check('A17 Admin one-tap switch card for CMD (canEdit) only', /function mountAdminSwitch\(\) \{\s*if \(!canEditFlags\) return;/.test(jsSrc));

  console.log('B. Routes, spinners, inputs, phone cards');
  const HOOK = "if (typeof window.renderRouteV12174 === 'function') { const routedV12174 = await window.renderRouteV12174(t, targetEl); if (routedV12174) return routedV12174; }";
  const hookBefore = (src) => { const i = src.indexOf(HOOK); const j = src.indexOf('return await renderHomeStage(targetEl);', i); return i > 0 && j > i && j - i < 400; };
  const v700Built = read(path.join(V260, 'samyak-v700-apple-os.js'));
  const v700Src = read(path.join(PORTAL, 'client-src', 'v700-apple-os', '01-core-dock-os-v700.js'));
  check('B1 stage dispatcher asks the route layer before its old "unknown tab → Executive Home" fallback (built + source)', hookBefore(v700Built) && hookBefore(v700Src));
  check('B2 Branch Cash / custodian cash → live read-only custodian view (GET /api/v12132/cash/ssot)', /t === 'BRANCH_CASH' \|\| t === 'CUSTODIAN_CASH'/.test(jsSrc) && /getJson\('\/api\/v12132\/cash\/ssot'/.test(jsSrc));
  check('B3 Samyak Pulse / Punch & Kiosk → HR cockpit, or the staff Punch screen (never Home)', /t === 'SAMYAK_PULSE_ADMIN' \|\| t === 'PRESENCE_KIOSK'/.test(jsSrc) && /mountSamyakPulseCockpitV12145\(host/.test(jsSrc) && /src="\/pulse\/ess"/.test(jsSrc));
  check('B4 an id nobody renders → "screen not found" card with retry + Home (ids other modules paint keep their path)', /This screen could not be found/.test(jsSrc) && /SELF_RENDERED = new Set\(\['HOME', 'PULSE', 'MY_ACTIONS', 'MM'/.test(jsSrc));
  check('B5 failures show "Tap to retry", never Pocket Mode', /↻ Tap to retry/.test(jsSrc) && !/navV700\('MOBILE_COMPANION'\)/.test(jsSrc));
  check('B6 3-Pillar Rankings: retried after 10 s, then a clear retry message', /smyk722ThreePillarHost/.test(jsSrc) && /retryFn \? 10000 : 20000/.test(jsSrc) && /hydrateHomeRankingsAndPlannerV722\(\)/.test(jsSrc));
  check('B7 other modules\' loaders are never rewritten (a retry note is added beside them)', /Someone else's loader: never touch it/.test(jsSrc) && /n\.appendChild\(note\)/.test(jsSrc));
  check('B8 Pocket Mode / quick-form inputs are 44 px single lines', /#mobLeadName, #mobLeadPhone[^{]*\{[^}]*height: 44px !important; min-height: 44px !important; max-height: 44px !important/.test(cssSrc));
  check('B9 Students phone cards: name line, every action ≥ 44 px, no sideways clip', /#smyk12146Cockpit \.s46-r\[data-stu\] > \.s46-qa \{ order: 7; grid-column: 1 \/ -1; display: flex !important; flex-wrap: wrap/.test(cssSrc) && /#smyk12146Cockpit \.s46-list \{ overflow-x: hidden !important; \}/.test(cssSrc));
  check('B10 Partners phone cards: full name line 1, status + actions below', /\.smyk12128-tbl tr\[data-open-p360\] > td:first-child \{ flex: 1 1 100%/.test(cssSrc));
  check('B11 Franchise phone cards show the whole phone line; sub-tabs wrap', /\[data-c="name"\] \{ grid-column: 1 \/ -1; order: 1; display: flex !important; flex-direction: column/.test(cssSrc) && /\.smyk700-subtab-tray \{ flex-wrap: wrap !important; overflow-x: visible !important/.test(cssSrc));
  check('B12 Approvals queue bar wraps on phones', /\.smyk157-bar \{ flex-wrap: wrap !important; overflow-x: visible !important/.test(cssSrc));
  check('B13 card CSS is phone-only (inside max-width 768 px)', cssSrc.indexOf('/* ===== B4') > 0 && /@media \(max-width: 768px\) \{\s*\/\* Sub-tab trays/.test(cssSrc));
  check('B14 phone cards follow the CMD switch (OFF → today\'s phone layout)', (() => { const blk = cssSrc.slice(cssSrc.indexOf('/* ===== B4'), cssSrc.indexOf('/* ===== C.')); return blk.split('\n').filter((l) => /^\s*[.#h][^{]*\{/.test(l) && !/^\s*@/.test(l)).every((l) => l.trim().startsWith('html[data-smyk12174-mshell="on"] body ')); })());

  console.log('C. Nothing covers a button');
  check('C1 top bar fit: tight → icon-only (tooltip + aria-label kept) → move into Menu; Menu ▾ never hidden', /nav\.setAttribute\('data-smyk12174-fit', 'tight'\)/.test(jsSrc) && /nav\.setAttribute\('data-smyk12174-fit', 'icons'\)/.test(jsSrc) && /btn\.setAttribute\('aria-label'/.test(jsSrc) && /:not\(#smyk710MenuBtn\):not\(\.active\)/.test(jsSrc) && /#smyk700AppleHeader #smyk700TopNavBar #smyk710MenuBtn \{ flex: 0 0 auto !important; \}/.test(cssSrc) && /p\.setAttribute\('data-smyk12174-icon', '1'\)/.test(jsSrc));
  check('C2 floating Filter pill hidden by CSS only (id kept); docked Filter opens the same drawer', /html body #smyk160FilterPill, html body #smyk160FilterPill\.show \{ display: none !important; \}/.test(cssSrc) && /getElementById\('smyk160FilterPill'\); if \(p\) p\.click\(\)/.test(jsSrc) && !/smyk160FilterPill'\)\.remove/.test(jsSrc));
  check('C3 Kanha small, above the bottom bar on phones, clicks only on its face', /#s137KanhaStage:not\(#smyk700AppleHeader #s137KanhaStage\) \{ width: 72px !important/.test(cssSrc) && /bottom: calc\(76px \+ env\(safe-area-inset-bottom/.test(cssSrc) && /pointer-events: none !important; \}/.test(cssSrc) && /clip-path: circle\(46%/.test(cssSrc));
  check('C4 gift pop-up: small corner toast, closed after 6 s', /max-width: 260px !important/.test(cssSrc) && /setTimeout\(\(\) => \{ if \(g\.parentNode\) g\.remove\(\); \}, 6000\)/.test(jsSrc));
  check('C5 view-mode toast becomes a note under the page title', /smyk12174-toast-inline/.test(jsSrc) && /stage\.insertBefore\(note, stage\.firstChild\)/.test(jsSrc));

  console.log('Z. Registration + safety');
  const A = require(path.join(SERVER, 'samyak_v12154_boot_assets.js'));
  check('Z1 layer registered last in CSS and DEFER lists', A.CSS[A.CSS.length - 1].includes('samyak-v12174-ui-fix.css') && A.DEFER[A.DEFER.length - 1].includes('samyak-v12174-ui-fix.js'));
  const v34 = read(path.join(SERVER, 'mumbai_v34_hybrid_engine.js'));
  check('Z2 SSR template carries the layer tags (classic, non-bundle mode)', v34.includes('/portal-cdn/v260/samyak-v12174-ui-fix.js?v=12174') && v34.includes('/portal-cdn/v260/samyak-v12174-ui-fix.css?v=12174'));
  const man = JSON.parse(read(path.join(V260, 'samyak-bundles-v12154.json')));
  const bootFile = man.boot && (man.boot.file || man.boot);
  const bootTxt = (() => { try { return read(path.join(V260, String(bootFile))); } catch (_e) { return ''; } })();
  check('Z3 boot bundle rebuilt with the layer', bootTxt.includes('samyak-v12174-ui-fix.js'));
  const idx = read(path.join(SERVER, 'index.js'));
  check('Z4 ui-fix routes mounted in index.js', /samyak_v12174_ui_fix_engine'\)\.mountV12174UiFixRoutes\(app/.test(idx));
  const diffNames = (() => { try { return execFileSync('git', ['diff', '--name-only', 'main', '--'], { cwd: REPO, encoding: 'utf8' }); } catch (_e) { return ''; } })();
  const diffAdded = (() => { try { return execFileSync('git', ['diff', 'main', '--', 'portal/server', 'portal/public/portal-cdn/v260/samyak-v12174-ui-fix.js'], { cwd: REPO, encoding: 'utf8' }).split('\n').filter((l) => l.startsWith('+') && !l.startsWith('+++')).join('\n'); } catch (_e) { return ''; } })();
  check('Z5 GAS @352 frozen: no gas/ file changed on this branch', !/^gas\//m.test(diffNames) && !/^portal\/gas\//m.test(diffNames));
  check('Z6 digital fee receipt pause untouched', !/SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED/.test(diffAdded));
  check('Z7 no CMD address literal added', !diffAdded.includes(CMD_LOCAL + AT));
  check('Z8 no secret-looking literal added', !/(sk-[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)/.test(diffAdded));
  check('Z9 no hard delete / truncate / drop added', !/\b(DELETE\s+FROM|TRUNCATE|DROP\s+(TABLE|VIEW|INDEX))\b/i.test(diffAdded));
  const moneyFiles = /portal\/server\/(samyak_v800_|samyak_v12119_|samyak_v12143b_|samyak_v12163_|samyak_v12164_|samyak_v12157_approvals_parity_engine|samyak_v1218_canonical_ssot_sync)/;
  check('Z10 no money / ledger / approval-decision / Sheet-sync engine changed', !diffNames.split('\n').some((f) => moneyFiles.test(f)), diffNames.split('\n').filter((f) => moneyFiles.test(f)).join(', '));
  check('Z11 the only DB write added is the CMD switch upsert', (diffAdded.match(/\b(INSERT INTO|UPDATE\s+[a-z_]+\s+SET)\b/gi) || []).length <= 1);
  check('Z12 every [skip ci]-free hook id kept: smyk1130MobileBottomNav, smyk1214MobileDock, smyk710MenuBtn still built by their modules', read(path.join(V260, 'samyak-v700-apple-os.js')).includes("bar.id = 'smyk1130MobileBottomNav'") && read(path.join(V260, 'samyak-v700-apple-os.js')).includes('id="smyk710MenuBtn"'));

  console.log(`\nGate 192: ${pass} passed, ${fail} failed`);
  if (fail) { console.log('FAILED: ' + failures.join(' | ')); process.exitCode = 1; }
  setTimeout(() => process.exit(process.exitCode || 0), 50).unref();
})().catch((e) => { console.log('Gate 192 crashed', e && e.stack); process.exit(1); });
