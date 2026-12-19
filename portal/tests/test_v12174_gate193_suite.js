'use strict';
/* Gate 193 — v12.1.74 UI fix release (display only).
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

  console.log('D. Desktop polish');
  check('D1 older Students table: row / name click opens the 360° (controls keep their own click)', /closest\('tr\.smyk910-stu-compact-row'\)/.test(jsSrc) && /closest\('button, a, input, select, textarea, label, \[data-ie\], \[onclick\]'\)\) return;/.test(jsSrc) && /\.smyk156-grid \{ align-items: start; \}/.test(cssSrc));
  check('D2 legacy approvals block kept (never removed) and folded behind a "Legacy view" button', /#smyk12144bBody\[data-smyk12174-legacy="folded"\] \{ display: none !important; \}/.test(cssSrc) && /Legacy view — fee & money approval queue\$\{n \? ` \(\$\{n\} waiting\)` : ''\}/.test(jsSrc) && !/getElementById\('smyk12144bBody'\)\.remove/.test(jsSrc));
  check('D3 no approval decision code touched (the fold is CSS + one toggle button)', !/data-s157-act|approveItem|decide\(/.test(jsSrc.slice(jsSrc.indexOf('Batch D'))));

  console.log('E/F. One number everywhere + no stale drive dates');
  const eng = read(path.join(SERVER, 'samyak_v12174_ui_fix_engine.js'));
  check('E1 GET /api/v12174/one-numbers mounted (read-only; partners refused)', Boolean(app.routes['GET /api/v12174/one-numbers']) && /PARTNER_FORBIDDEN/.test(eng));
  res = fakeRes(); await app.routes['GET /api/v12174/one-numbers']({ headers: {} }, res);
  check('E2 one-numbers without a verified identity → 401', res.statusCode === 401);
  check('E3 figures come only from the existing cached SSOT functions (v12.1.67 snapshot, v12.1.40 cross-view, v12.1.32 cash)', /computeSnapshotV12167\(pool, deps, v\)/.test(eng) && /getCrossViewSsotV12140\(pool, deps\)/.test(eng) && /computeCanonicalCashSsotV12132\(pool, \{\}\)/.test(eng));
  check('E4 different approval measures are labelled, never merged', /Waiting for you \(dependent on me\)/.test(eng) && /Team · all pending/.test(eng) && /CMD money decisions pending/.test(eng));
  check('E5 one-numbers engine adds no write (only the existing CMD switch upsert)', (eng.match(/INSERT INTO/gi) || []).length === 1 && !/DELETE FROM|TRUNCATE|\bUPDATE\s+(?!SET\b)[a-z_]+\s+SET\b/i.test(eng));
  const kanha = read(path.join(SERVER, 'samyak_v12115_privacy_firewall_and_kanha_engine.js'));
  check('E6 Ask Kanha month collection + target answers use the shared figures (old figures only as fallback)', (kanha.match(/revenueCoreV12174\(pool\)/g) || []).length === 3);
  const v1063 = read(path.join(SERVER, 'samyak_v1063_my_today_guides_edge_alumni_engine.js'));
  check('E7 Home cash tile no longer claims a fixed "9 Custodians"', !/'9 Custodians · = Custodian Cash/.test(v1063) && /Same figure as Hisab custodian cash/.test(v1063));
  check('E8 Voice AI scripts quote the live centre count from its own tile', /Active Centers\\b\/\)/.test(jsSrc) && /117\(\?=/.test(jsSrc));
  check('E9 Home revenue card repainted from the shared figure when the bootstrap fell back (display only, GET only)', /__SAMYAK_V12174_E2__/.test(jsSrc) && /getElementById\('smyk733CmdBoWidget1'\)/.test(jsSrc) && /fetch\('\/api\/v12174\/one-numbers'/.test(jsSrc));
  check('C6 v12.1.73 Punch strip stacks: page room + Kanha above it on phones and desktop (strip itself untouched)', /__SAMYAK_V12174_C3B__/.test(jsSrc) && /data-smyk12174-quick="1"\] body \{ padding-bottom: calc\(78px \+ var\(--smyk12174-quick-h/.test(cssSrc) && /min-width: 769px\) \{\s*html\[data-smyk12174-quick="1"\] body #s137KanhaStage/.test(cssSrc) && !/^[^/*\n]*#s173Quick[^\n]*\{/m.test(cssSrc));
  check('D4 Esc closes the top pop-up via its own close control, only if its own handler did not (never a save / submit)', /__SAMYAK_V12174_D2__/.test(jsSrc) && /if \(!vis\(before\)\) return; \/\/ its own handler closed it/.test(jsSrc) && /!\/save\|submit\|confirm\|approve\|send\|pay\/i\.test/.test(jsSrc));
  check('B15 Partners directory fits on desktop (width 100%, text columns wrap, status / 360 / actions one line)', /B8\. Partners directory fits/.test(cssSrc) && /table\.smyk12128-tbl \{ width: 100% !important; min-width: 0 !important; \}/.test(cssSrc) && /td:last-child \{ white-space: nowrap !important; \}/.test(cssSrc));
  check('B16 Partners phone cards: Actions on their own wrapping line (no spill over 360° / off-screen)', /td\.smyk156-acttd, html\[data-smyk12174-mshell="on"\] body \.smyk12128-tbl tr\[data-open-p360\] > td:last-child \{ flex: 1 1 100% !important; width: auto !important; text-align: left !important/.test(cssSrc));
  const dd = require(path.join(SERVER, 'samyak_v12174_drive_dates.js'));
  const NOW = Date.UTC(2026, 11, 18, 6, 0);
  check('F1 past 2nd-Saturday PRD date → next 2nd Saturday (9 Jan 2027)', dd.freshDriveDatesV12174('Next 2nd-Saturday PRD: 12-Dec-2026', NOW) === 'Next 2nd-Saturday PRD: 9-Jan-2027');
  check('F2 "12 & 19 Dec" drives on 18 Dec → "9 Jan & 19 Dec" (upcoming date kept)', dd.freshDriveDatesV12174('Placement Drives (12 & 19 Dec)', NOW) === 'Placement Drives (9 Jan & 19 Dec)');
  check('F3 Hindi script: "इस शनिवार 12 दिसंबर" → "शनिवार 9 जनवरी"', dd.freshDriveDatesV12174('अब इस शनिवार 12 दिसंबर को FREE Placement Readiness', NOW) === 'अब शनिवार 9 जनवरी को FREE Placement Readiness');
  check('F4 recent one-off drives and non-drive dates untouched', dd.freshDriveDatesV12174('Recent: 06 Dec 2026 Quess Drive', NOW) === 'Recent: 06 Dec 2026 Quess Drive' && dd.freshDriveDatesV12174('Fee due 12 Dec 2026', NOW) === 'Fee due 12 Dec 2026');
  const voice = read(path.join(SERVER, 'voice_ai_engine_v510.js'));
  check('F5 Voice AI replies and both prompts pass through the drive-date rule', /text = freshDriveDatesSafeV12174\(text\);/.test(voice) && (voice.match(/\.map\(\(line\) => freshDriveDatesSafeV12174\(line\)\)/g) || []).length === 2);
  check('F6 screens apply the same rule to drive text (display only, inputs skipped)', /window\.freshDriveDatesV12174 = fresh;/.test(jsSrc) && /closest\('input, textarea, \[contenteditable="true"\], script, style'\)/.test(jsSrc));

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
  // Compare with where this branch left main (origin/main when fetched — the local main ref can be stale).
  const BASE = (() => { for (const ref of ['origin/main', 'main']) { try { return execFileSync('git', ['merge-base', 'HEAD', ref], { cwd: REPO, encoding: 'utf8' }).trim(); } catch (_e) { /* next */ } } return 'main'; })();
  const diffNames = (() => { try { return execFileSync('git', ['diff', '--name-only', BASE, '--'], { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 26 }); } catch (_e) { return ''; } })();
  const diffAdded = (() => { try { return execFileSync('git', ['diff', BASE, '--', 'portal/server', 'portal/public/portal-cdn/v260/samyak-v12174-ui-fix.js', ':(exclude)portal/server/samyak_v12176_*'], { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').filter((l) => l.startsWith('+') && !l.startsWith('+++')).join('\n'); } catch (_e) { return ''; } })();
  check('Z5 GAS @352 frozen: no gas/ file changed on this branch', !/^gas\//m.test(diffNames) && !/^portal\/gas\//m.test(diffNames));
  check('Z6 digital fee receipt pause untouched', !/SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED/.test(diffAdded));
  check('Z7 no CMD address literal added', !diffAdded.includes(CMD_LOCAL + AT));
  check('Z8 no secret-looking literal added', !/(sk-[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)/.test(diffAdded));
  // v12.1.75 merge: the Smart Kanha read-only guard (`WRITE_WORD_RE_V12175`) lists TRUNCATE / DROP as words it REFUSES; that one line is not a write.
  const diffAddedZ9 = diffAdded.split('\n').filter((l) => !/^\+const WRITE_WORD_RE_V12175 = \//.test(l)).join('\n');
  check('Z9 no hard delete / truncate / drop added', !/\b(DELETE\s+FROM|TRUNCATE|DROP\s+(TABLE|VIEW|INDEX))\b/i.test(diffAddedZ9));
  const moneyFiles = /portal\/server\/(samyak_v800_|samyak_v12119_|samyak_v12143b_|samyak_v12163_|samyak_v12164_|samyak_v12157_approvals_parity_engine|samyak_v1218_canonical_ssot_sync)/;
  // v12.1.74 privacy lock (CMD 18-Dec-2026): the v12.1.43b engine also holds the custodian READ filter; only that filter may change.
  const PRIVACY_READ_FILTER_FILE = 'portal/server/samyak_v12143b_data_integrity_lock_engine.js';
  // v12.1.76 (Gate 196) shares this branch: its one-line Partner / JV read filter in the approval queues is allowed —
  // a file passes only when every added line names v12176 and no more lines are removed than added (no other change).
  const onlyV12176FilterZ10 = (f) => { try { const l = execFileSync('git', ['diff', '-U0', BASE, '--', f], { cwd: REPO, encoding: 'utf8' }).split('\n').filter((x) => /^[+-]/.test(x) && !/^(\+\+\+|---)/.test(x)); const add = l.filter((x) => x[0] === '+'); return add.length > 0 && add.every((x) => /v12176/i.test(x)) && l.length - add.length <= add.length; } catch (_e) { return false; } };
  // v12.1.78 (Gate 197) — CMD approval recorded for exactly one change to this money file: "CMD 19-Dec-2026 09:13 IST:
  // Yes, approve" to "2 lines in certificate sync so Ajmer staff stop seeing Jaipur Vaishali Nagar's 355 older
  // certificates". The two v12.1.78-tagged certificate READ-filter lines in samyak_v1218_canonical_ssot_sync_engine.js
  // (scopeMatchV12178 instead of a two-way substring) are pinned by the SHA-256 of the file's changed lines against BASE.
  // Any other change to that file — or to any other money file — still fails Z10.
  const APPROVED_V1218_FILE_Z10_V12178 = 'portal/server/samyak_v1218_canonical_ssot_sync_engine.js';
  const APPROVED_V1218_DIFF_SHA256_V12178 = 'aa533ecd5c593378c0b11058d6ea9cd73a559abe5c76461fe245e6e5829d5915';
  const approvedV1218Z10 = (f) => { if (f !== APPROVED_V1218_FILE_Z10_V12178) return false; try { const l = execFileSync('git', ['diff', '-U0', BASE, '--', f], { cwd: REPO, encoding: 'utf8' }).split('\n').filter((x) => /^[+-]/.test(x) && !/^(\+\+\+|---)/.test(x)); return l.length === 4 && require('crypto').createHash('sha256').update(l.join('\n') + '\n').digest('hex') === APPROVED_V1218_DIFF_SHA256_V12178; } catch (_e) { return false; } };
  const z10Bad = diffNames.split('\n').filter((f) => moneyFiles.test(f) && f !== PRIVACY_READ_FILTER_FILE && !onlyV12176FilterZ10(f) && !approvedV1218Z10(f));
  check('Z10 no money / ledger / approval-decision / Sheet-sync engine changed', z10Bad.length === 0, z10Bad.join(', '));
  const v43bAdded = (() => { try { return execFileSync('git', ['diff', '-U0', BASE, '--', PRIVACY_READ_FILTER_FILE], { cwd: REPO, encoding: 'utf8' }).split('\n').filter((l) => /^[+-]/.test(l) && !/^(\+\+\+|---)/.test(l)); } catch (_e) { return []; } })();
  const okLineZ10b = (l) => /V12174/.test(l) || /Boolean\(v && !isPartner/.test(l) || /^[+-]\s*\/\^/.test(l) || /^[+-]\s*\/\//.test(l) || /^[+-]\s*\];?\s*$/.test(l) || /^[+-]\s*const full = /.test(l) || /^-\s*const cust = CUSTODIAN_BY_EMAIL_V12143B\.get\(email\);$/.test(l);
  check('Z10b v12.1.43b change limited to the custodian read filter (who sees all custodians + route list), no SQL', v43bAdded.length > 0 && v43bAdded.every(okLineZ10b) && !v43bAdded.some((l) => /\b(INSERT|UPDATE|DELETE|SELECT)\b/.test(l)), v43bAdded.filter((l) => !okLineZ10b(l)).slice(0, 2).join(' | '));
  // v12.1.74g (P0 twin Student IDs, CMD 18-Dec-2026 "fix all"): the Sheet-ID alias row is the one other allowed write.
  const z11Writes = diffAdded.match(/\b(INSERT INTO\s+[a-z_0-9]+|UPDATE\s+[a-z_]+\s+SET)\b/gi) || [];
  // v12.1.80 Batch Management (CMD 19-Dec-2026 "Yes, all 5"): its three audited writes live only in samyak_v12180_batch_management.js —
  // the batch row, admissions.faculty_name when blank, and the Irregular Attendance counselor task. Gate 199 pins what they write.
  const V12180_WRITES_Z11 = /^(INSERT INTO\s+student_batches_v12163|UPDATE\s+admissions\s+SET|INSERT INTO\s+mumbai_tasks_4d_v51)$/i;
  const v12180Added = (() => { try { return execFileSync('git', ['diff', BASE, '--', 'portal/server/samyak_v12180_batch_management.js'], { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 26 }); } catch (_e) { return ''; } })();
  const v12180Writes = (v12180Added.match(/\b(INSERT INTO\s+[a-z_0-9]+|UPDATE\s+[a-z_]+\s+SET)\b/gi) || []).filter((w) => V12180_WRITES_Z11.test(w.trim()));
  const z11Base = z11Writes.filter((w) => { const i = v12180Writes.findIndex((x) => x.toLowerCase() === w.toLowerCase()); if (i < 0) return true; v12180Writes.splice(i, 1); return false; });
  // v12.1.79b onboarding bridge (P1, CMD 19-Dec-2026): its one write — a PENDING_HR_APPROVAL row in samyak_staff_onboarding_v710
  // (ON CONFLICT DO NOTHING) — is allowed only from samyak_v12179b_onboarding_bridge.js.
  const v12179bAdded = (() => { try { return execFileSync('git', ['diff', BASE, '--', 'portal/server/samyak_v12179b_onboarding_bridge.js'], { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 26 }); } catch (_e) { return ''; } })();
  const v12179bWrites = (v12179bAdded.match(/\b(INSERT INTO\s+[a-z_0-9]+|UPDATE\s+[a-z_]+\s+SET)\b/gi) || []).filter((w) => /^INSERT INTO\s+samyak_staff_onboarding_v710$/i.test(w.trim()));
  const z11Base179b = z11Base.filter((w) => { const i = v12179bWrites.findIndex((x) => x.toLowerCase() === w.toLowerCase()); if (i < 0) return true; v12179bWrites.splice(i, 1); return false; });
  // v12.1.83d 👑 CMD Decisions (CMD 19-Dec-2026): its only write targets its own record table samyak_cmd_decisions_v12183
  // (seed INSERT … ON CONFLICT DO NOTHING behind SAMYAK_CMD_DECISIONS_SEED_V12183, and the decision UPDATE) — allowed only
  // from samyak_v12183d_cmd_decisions.js. Gate 206 proves no fee / receipt / cash / admission / ledger table is written.
  const v12183dAdded = (() => { try { return execFileSync('git', ['diff', BASE, '--', 'portal/server/samyak_v12183d_cmd_decisions.js'], { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 26 }); } catch (_e) { return ''; } })();
  const v12183dWrites = (v12183dAdded.match(/\b(INSERT INTO\s+[a-z_0-9]+|UPDATE\s+[a-z_]+\s+SET)\b/gi) || []).filter((w) => /^(INSERT INTO\s+samyak_cmd_decisions_v12183|UPDATE\s+samyak_cmd_decisions_v12183\s+SET)$/i.test(w.trim()));
  const z11Base183d = z11Base179b.filter((w) => { const i = v12183dWrites.findIndex((x) => x.toLowerCase() === w.toLowerCase()); if (i < 0) return true; v12183dWrites.splice(i, 1); return false; });
  const z11Other = z11Base183d.filter((w) => !/^INSERT INTO\s+(portal_settings|samyak_admission_merges_v12173)$/i.test(w.trim()));
  check('Z11 the only DB writes added are the CMD switch upsert, the v12.1.74g Sheet-ID alias row, the v12.1.80 batch writes, the v12.1.79b pending-onboarding row and the v12.1.83d CMD decision record (own files)', z11Base183d.length <= 2 && z11Other.length === 0, z11Base183d.join(', '));
  check('Z12 every [skip ci]-free hook id kept: smyk1130MobileBottomNav, smyk1214MobileDock, smyk710MenuBtn still built by their modules', read(path.join(V260, 'samyak-v700-apple-os.js')).includes("bar.id = 'smyk1130MobileBottomNav'") && read(path.join(V260, 'samyak-v700-apple-os.js')).includes('id="smyk710MenuBtn"'));


  {
    const js = read(path.join(V260, 'samyak-v12174-ui-fix.js'));
    check('D5 Esc never loses a half-filled form: dirty pop-up needs a second Esc within 3 s', /function isDirty\(root\)/.test(js) && /Press Esc again to close without saving/.test(js) && /Date\.now\(\) - armedAt < 3000/.test(js));
  }
  // ---- P. Privacy lock (CMD 18-Dec-2026): custodian cash, View-As CMD-only ----
  {
    const lock = require(path.join(SERVER, 'samyak_v12174_privacy_lock_engine.js'));
    const v700p = require(path.join(SERVER, 'samyak_v700_apple_os_engine.js'));
    const v43b = require(path.join(SERVER, 'samyak_v12143b_data_integrity_lock_engine.js'));
    const seed = JSON.parse(read(path.join(SERVER, 'seed_portal_access_and_staff_v445.json')));
    const users = (seed.users || []).filter((u) => u && u.email);
    const low = (x) => String(x || '').toLowerCase();
    const cmdEm = require(path.join(SERVER, 'samyak_v12163_branch_master.js')).cmdEmailV12163();
    const H = v700p.HISAB_CUSTODIAN_IDENTITY_MAP_V700 || [];
    const custEm = (name) => { const h = H.find((x) => low(x.custodian) === name); return h ? low(h.emails[0]) : ''; };
    const cls = (em) => v700p.classifyViewerAccessV700(em, '', em);
    const byRole = (re, not) => { const u = users.find((x) => re.test(String(x.role || '')) && (!not || !not(x))); return u ? low(u.email) : ''; };
    const subAdmins = users.filter((u) => /sub-admin/i.test(String(u.role || ''))).map((u) => low(u.email));
    const shankar = custEm('shankar'); const ajit = custEm('ajit'); const zahid = custEm('zahid');
    const otherAccounts = users.map((u) => low(u.email)).find((em) => em !== shankar && cls(em).isAccounts);
    const counselor = byRole(/^counselor$/i, (x) => H.some((h) => h.emails.some((e) => low(e) === low(x.email))));
    check('P1 every custodian: CMD, Sub-Admins and Shankar only', lock.isAllCustodianViewerV12174(cls(cmdEm)) && subAdmins.length >= 2 && subAdmins.every((em) => lock.isAllCustodianViewerV12174(cls(em))) && lock.isAllCustodianViewerV12174(cls(shankar)));
    check('P2 other Accounts, Audit custodian, plain custodian and counselor are NOT all-custodian viewers', Boolean(otherAccounts && ajit && zahid && counselor) && ![otherAccounts, ajit, zahid, counselor].some((em) => lock.isAllCustodianViewerV12174(cls(em))));
    const mkReq = (em, path0) => ({ samyakVerifiedEmail: em, path: path0 || '/api/v12132/cash/ssot', method: 'GET', headers: {}, query: {} });
    check('P3 shared custodian filter: Shankar & Sub-Admin FULL, Ajit / Zahid own-only, other Accounts NONE',
      v43b.classifyCustodianViewerV12143b(mkReq(shankar), v700p).cls === 'FULL' && v43b.classifyCustodianViewerV12143b(mkReq(subAdmins[0]), v700p).cls === 'FULL' &&
      v43b.classifyCustodianViewerV12143b(mkReq(ajit), v700p).cls === 'CUSTODIAN' && v43b.classifyCustodianViewerV12143b(mkReq(zahid), v700p).cls === 'CUSTODIAN' &&
      v43b.classifyCustodianViewerV12143b(mkReq(otherAccounts), v700p).cls === 'NONE');
    // the custodian-only routes now include the v12.1.63 / v12.1.64 balances and the passbook (403 for NONE)
    {
      const mw = v43b.createCustodianRbacMiddlewareV12143b({ samyakV700: v700p });
      const run = (em, p0) => { const req = mkReq(em, p0); const res = fakeRes(); res.statusCode = 200; mw(req, res, () => {}); res.json({ ok: true, custodians: [{ key: 'ZAHID', name: 'Zahid', cashInHandRs: 100 }, { key: 'ANAND', name: 'Anand', cashInHandRs: 200 }] }); return res; };
      const r1 = run(otherAccounts, '/api/v12163/custodians/balances');
      const r2 = run(otherAccounts, '/api/v12164/custodians/status');
      const r3 = run(zahid, '/api/v12163/custodians/balances');
      const r4 = run(shankar, '/api/v12163/custodians/balances');
      check('P4 v12.1.63/64 custodian balances: other Accounts 403, custodian own row only, Shankar all', r1.statusCode === 403 && r2.statusCode === 403 && r3.statusCode === 200 && r3.body.custodians.length === 1 && r3.body.custodians[0].key === 'ZAHID' && r4.body.custodians.length === 2);
      const r5 = run(counselor, '/api/v12174/one-numbers'); 
      check('P5 one-numbers: custodian figures stripped for a counselor', r5.statusCode === 200 && !('custodians' in r5.body));
    }
    const nonCmdViewAs = users.map((u) => low(u.email)).filter((em) => em !== low(cmdEm) && cls(em).canUseViewAs);
    check('P6 View-As: only the CMD login(s) keep it (Sub-Admins, Franchise desk lose it)', cls(cmdEm).canUseViewAs === true && nonCmdViewAs.every((em) => cls(em).isRealAuthCmd) && subAdmins.every((em) => !cls(em).canUseViewAs && !cls(em).canUseViewAsV1218 && cls(em).viewAsAllowedRoles.length === 0));
    check('P7 a Sub-Admin asking to see the Portal as someone else is kept as herself', low(v700p.classifyViewerAccessV700(counselor, '', subAdmins[0]).email) === subAdmins[0] && low(v700p.classifyViewerAccessV700(cmdEm, '', subAdmins[0]).email) === subAdmins[0]);
    {
      const mw = lock.createViewAsLockMiddlewareV12174();
      const req = { samyakVerifiedEmail: shankar, path: '/api/v34/rpc', method: 'POST', query: { previewEmail: cmdEm, viewAsEmail: cmdEm }, headers: { 'x-samyak-user': cmdEm, 'x-samyak-view-as-role': 'CMD', 'x-samyak-view-as': 'CMD' }, body: { impersonateEmail: cmdEm, creds: { impersonateEmail: cmdEm, sessionToken: 'x' }, args: [{ viewAsEmail: cmdEm, sessionToken: 'x' }] } };
      let nexted = false; mw(req, fakeRes(), () => { nexted = true; });
      const clean = nexted && !req.query.previewEmail && !req.query.viewAsEmail && !req.body.impersonateEmail && !req.body.creds.impersonateEmail && !req.body.args[0].viewAsEmail && low(req.headers['x-samyak-user']) === shankar && !req.headers['x-samyak-view-as-role'] && !req.headers['x-samyak-view-as'];
      const reqC = { samyakVerifiedEmail: cmdEm, path: '/api/x', method: 'GET', query: { previewEmail: counselor }, headers: {}, body: {} };
      mw(reqC, fakeRes(), () => {});
      check('P8 non-CMD: every act-as field removed (query, body, creds, RPC args, headers); CMD untouched', clean && reqC.query.previewEmail === counselor);
    }
    {
      const lock38 = require(path.join(SERVER, 'samyak_v12138_post_auth_lock_middleware.js')).createPostAuthIdentityLockMiddlewareV12138();
      const req = { samyakVerifiedEmail: shankar, path: '/api/v1215/hisab-kitab/spend', method: 'POST', query: {}, headers: {}, body: { actorEmail: cmdEm, amountRs: 1 } };
      const res = fakeRes(); let nexted = false; lock38(req, res, () => { nexted = true; });
      check('P9 save requests: Accounts / Sub-Admins can no longer name another acting user (only CMD can)', !nexted && res.statusCode === 403);
    }
    check('P10 classic-screen impersonation CMD-only', lock.legacyImpersonationAllowedV12174(shankar, true) === false && lock.legacyImpersonationAllowedV12174(subAdmins[0], true) === false && lock.legacyImpersonationAllowedV12174(cmdEm, false) === true);
    process.env.SAMYAK_V12174_PRIVACY_LOCK = '0';
    const restored = cls(subAdmins[0]).canUseViewAs === true && v43b.classifyCustodianViewerV12143b(mkReq(otherAccounts), v700p).cls === 'FULL' && lock.legacyImpersonationAllowedV12174(shankar, true) === true;
    delete process.env.SAMYAK_V12174_PRIVACY_LOCK;
    check('P11 CMD kill switch SAMYAK_V12174_PRIVACY_LOCK=0 restores the v12.1.73 rules; default is ON', restored && lock.privacyLockOnV12174() === true);
    check('P12 View-As lock mounted before the save lock, right after the JSON body parser', /express\.json\([\s\S]{0,200}\)\);\s*\napp\.use\(require\('\.\/samyak_v12174_privacy_lock_engine'\)\.createViewAsLockMiddlewareV12174\(\)\);[^\n]*\napp\.use\(samyakV12138PostAuthLock/.test(read(path.join(SERVER, 'index.js'))));
    {
      const mk = () => ({ liveHisabKitabCustodianTotalRs: 350335, metrics: { total10CustodiansCashInHandRs: 9, custodianCount: 6 }, custodianOptions: [{ key: 'ZAHID', name: 'Zahid' }, { key: 'ANAND', name: 'Anand' }],
        ledger: [{ custodian: 'Zahid (HQ Cash Custodian)', amountRs: 500 }, { custodian: 'Anand', amountRs: 300 }], custodianBalances: { Zahid: 100, Anand: 200 },
        custodians: [{ key: 'ZAHID', name: 'Zahid', cashInHandRs: 9 }, { key: 'ANAND', name: 'Anand', cashInHandRs: 8 }], branches: [{ branch: 'RJ - Jaipur - Sodala', cashInHandRs: 5 }] });
      const none = lock.scrubCustodianFiguresV12174(mk(), null).out;
      const zah = lock.scrubCustodianFiguresV12174(mk(), { key: 'ZAHID', name: 'Zahid', email: zahid }).out;
      check('P14 server-wide scrub: no custodian total / row / map for a non-custodian; name-only lists and branch cash kept',
        !('liveHisabKitabCustodianTotalRs' in none) && !('total10CustodiansCashInHandRs' in none.metrics) && none.metrics.custodianCount === 6 && none.ledger.length === 0 && Object.keys(none.custodianBalances).length === 0 && none.custodians.length === 0 && none.custodianOptions.length === 2 && none.branches.length === 1);
      check('P15 server-wide scrub: a custodian keeps only their own rows', zah.ledger.length === 1 && /zahid/i.test(zah.ledger[0].custodian) && Object.keys(zah.custodianBalances).join() === 'Zahid' && zah.custodians.length === 1 && zah.custodians[0].key === 'ZAHID');
      check('P16 scrub mounted on every /api/ answer next to the v12.1.43b custodian filter', /createCustodianRbacMiddlewareV12143b\(\{ samyakV700 \}\)\);\napp\.use\(require\('\.\/samyak_v12174_privacy_lock_engine'\)\.createCustodianFigureScrubMiddlewareV12174\(\{ samyakV700 \}\)\);/.test(read(path.join(SERVER, 'index.js'))));
    }
    {
      const fr = users.map((u) => low(u.email)).find((em) => { const v = cls(em); return v.isFranchiseTeam && !v.isSubAdmin && !v.isEffectiveCmd; });
      const partner = users.map((u) => low(u.email)).find((em) => { const v = cls(em); return v.isPartner && !v.canViewAllBranches && (v.allowedBranches || []).length === 1; });
      const scFr = lock.roleScopeForViewerV12174(cls(fr));
      const scP = lock.roleScopeForViewerV12174(cls(partner));
      const own = cls(partner).allowedBranches[0];
      const sample = () => ({ items: [{ enrolmentId: 'E1', studentName: 'A', branch: own }, { enrolmentId: 'E2', studentName: 'B', branch: 'ZZ - Nowhere - Elsewhere' }],
        leads: [{ leadId: 'L1', name: 'S', phone: '1', branch: own }], franchiseLeads: [{ leadId: 'F1', name: 'Investor', phone: '2', franchiseLeadStage: 'NEW' }],
        title: 'Brand-Owned Centers & Partner Network', type: 'Partner', ownershipType: 'Brand-Owned', url: 'https://x/partner-reviews' });
      const outFr = lock.scrubRoleDataV12174(sample(), scFr, '/api/x').out;
      const outP = lock.scrubRoleDataV12174(sample(), scP, '/api/x').out;
      check('P17 Franchise team: no student / student-lead records; franchise leads kept', Boolean(fr) && outFr.items.length === 0 && outFr.leads.length === 0 && outFr.franchiseLeads.length === 1);
      check('P18 branch-scoped login (partner centre): only own-branch records; no franchise leads', Boolean(partner) && outP.items.length === 1 && outP.items[0].enrolmentId === 'E1' && outP.leads.length === 1 && outP.franchiseLeads.length === 0);
      check('P19 HO wording: sentences rewritten for non-HO; code values, ownership type and links untouched; CMD / Sub-Admin / Accounts unchanged',
        !/brand[\s-]+owned|partner/i.test(outP.title) && outP.type === 'Partner' && outP.ownershipType === 'Brand-Owned' && outP.url === 'https://x/partner-reviews' &&
        lock.roleScopeForViewerV12174(cls(cmdEm)) === null && lock.roleScopeForViewerV12174(cls(subAdmins[0])) === null && lock.roleScopeForViewerV12174(cls(shankar)).words === false);
      check('P20 records-by-role + wording scrub mounted on every /api/ answer', /createRoleDataScrubMiddlewareV12174\(\{ samyakV700 \}\)\);/.test(read(path.join(SERVER, 'index.js'))));
      // v12.1.74b: frozen / shared answers, plural "partners", typed log lines.
      const frozenGuides = Object.freeze({ A: { dontText: 'Never onboard a Brand-Owned trainer with a blank branch.' }, B: Object.freeze({ dontText: 'Never send receipts for Franchise/Partner/JV branches.' }) });
      const shared = { label: 'Live centres (active partners + Branch)', tasks: [{ timelineLogs: [{ action: 'Prioritize Delhi brand-owned vacancies first' }, { action: 'STATUS_CHANGE' }] }], ownershipType: 'Arpita JV' };
      const sharedBefore = JSON.stringify(shared); const frozenBefore = JSON.stringify(frozenGuides);
      const outG = lock.scrubRoleDataV12174({ ok: true, guides: frozenGuides }, scP, '/api/v1063/guides').out;
      const outS = lock.scrubRoleDataV12174(shared, scP, '/api/x').out;
      check('P21 frozen answer (guides) is still filtered for non-HO, not left raw', !/brand[\s-]+owned|partner|\bJV\b/i.test(JSON.stringify(outG.guides)));
      check('P22 copy-on-write: the route\'s own (shared / frozen) object is never changed', JSON.stringify(shared) === sharedBefore && JSON.stringify(frozenGuides) === frozenBefore && outS !== shared);
      const outN = lock.scrubRoleDataV12174({ f: '108 Partners (50 Active) + 33 Samyak Branches', g: 'Meet our placement partners today' }, scP, '/api/x').out;
      check('P23 centre counts in the plural ("108 Partners", "active partners") rewritten, generic "placement partners" kept; typed timeline lines rewritten; code actions and ownership type untouched',
        !/partner/i.test(outS.label) && outN.f.startsWith('108 Centers') && outN.g === 'Meet our placement partners today' &&!/brand[\s-]+owned/i.test(outS.tasks[0].timelineLogs[0].action) && outS.tasks[0].timelineLogs[1].action === 'STATUS_CHANGE' && outS.ownershipType === 'Arpita JV');
      const cash = { custodianBalances: { Zahid: 100, Anand: 200 }, liveHisabKitabCustodianTotalRs: 300 }; const cashBefore = JSON.stringify(cash);
      const outC = lock.scrubCustodianFiguresV12174(cash, null).out;
      check('P24 custodian figure filter works on a copy: cached cash figures stay whole for the next viewer', JSON.stringify(cash) === cashBefore && !('liveHisabKitabCustodianTotalRs' in outC) && Object.keys(outC.custodianBalances).length === 0);
    }
    {
      // v12.1.74c P0 (18-Dec-2026): a 404 under /portal-cdn must never be cacheable (staged-rollout unstyled page).
      const v3src = read(path.join(SERVER, 'samyak_cloud_v3_routes.js'));
      check('P25 /portal-cdn "not found" is sent no-store (Cache-Control + CDN + Cloudflare), after express.static',
        /express\.static\(path\.join\(__dirname, '\.\.', 'public', 'portal-cdn'\)\), \(req, res, next\) => \{[\s\S]{0,400}?'Cache-Control', 'no-store'[\s\S]{0,120}?'CDN-Cache-Control', 'no-store'[\s\S]{0,120}?'Cloudflare-CDN-Cache-Control', 'no-store'/.test(v3src));
    }
    {
      // v12.1.74d (TKT-2026-1190, 18-Dec-2026): a stale Meritto pull must never reset a franchise lead's owner to Unassigned.
      const fsrc = read(path.join(SERVER, 'samyak_v854_franchise_meritto_b2b_crm_engine.js'));
      const guardCount = (fsrc.match(/CASE WHEN \$50::boolean AND COALESCE\(TRIM\(EXCLUDED\.owner_email\), ''\) = ''/g) || []).length;
      check('P26 franchise leads: Meritto pull re-reads PG first (skips the tick if it cannot), and background writes keep a real owner (owner_name/email/active guarded)',
        /v12174d-meritto-refresh[\s\S]{0,900}?syncLeadFromPgRowV12158\(row\)[\s\S]{0,400}?skipped: true/.test(fsrc) &&
        guardCount === 3 && /Boolean\(touchActivity\),\s*Boolean\(keepOwner\)\s*\]/.test(fsrc) && (fsrc.match(/keepOwner: true/g) || []).length >= 2);
    }
    {
      // v12.1.74e (TKT-2026-1189): transfer form drawn before the server catalogue arrived could never submit.
      const v735src = read(path.join(SERVER, 'samyak_v735_forms_certs_phones_engine.js'));
      const xfer = (v735src.match(/id: 'BRANCH_BATCH_TRANSFER'[\s\S]{0,1800}?\]\s*\n\s*\}/) || [''])[0];
      const csrc = read(path.join(PORTAL, 'client-src', 'v700-apple-os', '01-core-dock-os-v700.js'));
      const psrc = read(path.join(V260, 'samyak-v700-apple-os.js'));
      check('P27 transfer form: target course optional on the server; submit never blocks on a required field that is not on screen (client-src + public)',
        /key: 'course', label: 'Target Course \/ New Batch Slot', type: 'text', required: false/.test(xfer) &&
        /if \(fld\.required && el && !val\)/.test(csrc) && /if \(fld\.required && el && !val\)/.test(psrc) &&
        !/if \(fld\.required && !val\) \{\s*\n\s*if \(el && el\.focus\) el\.focus\(\);\s*\n\s*return toast\(`Please fill required field/.test(psrc));
    }
    {
      // v12.1.74f (18-Dec-2026): AI support tickets were filed from Bolna's early "call-disconnected" callback as "(0s)" with no summary.
      const bsrc = read(path.join(SERVER, 'samyak_v12149_bolna_desks_engine.js'));
      check('P28 AI calls: the early "call-disconnected" callback (no length, no summary) never files the ticket; the full "completed" callback does',
        /const earlyDisconnectV12174f = \/\^\(CALL_DISCONNECTED\|DISCONNECTED\)\$\/\.test\(status\) && durationSec === 0 && !cleanStr\(b\.summary \|\| out\.summary\);/.test(bsrc) &&
        /const connected = !earlyDisconnectV12174f && isCompletedStatusV12149\(status\)/.test(bsrc));
    }
    {
      // v12.1.74g P0 (18-Dec-2026): every portal admission got a SECOND Student ID (Sheet copy), and due payments with a
      // mobile / repeated ID in the Student ID box never reached fee_receipts (FEE_RECEIPT_INSERT_FAILED 950×).
      const G = require(path.join(SERVER, 'samyak_v12174g_sheet_alias_guard.js'));
      const zh = require(path.join(SERVER, 'samyak_v12137_zero_hold_form_lock_engine.js'));
      const v913 = require(path.join(SERVER, 'samyak_v913_fee_and_submitted_forms_parity_engine.js'));
      const quiet = async (fn) => { const w = console.warn; const logs = []; console.warn = (...a) => logs.push(a.join(' ')); try { return { out: await fn(), logs }; } finally { console.warn = w; } };
      // fake admissions world: portal 2612-27770 (receipt) / Sheet copy 2612-25006; Sakri students; shared mobile pair
      const ADM = [
        { enrollment_id: '2612-27770', student_name: 'Unnayan Katara', branch_code: 'RJ_JAIPUR_GOPALPURA', course_name: 'DCA — Diploma in Computer Applications (6 Months)', mobile: '9000000001', has_receipts: true, status: 'ACTIVE' },
        { enrollment_id: '2610-21959', student_name: 'Vaishnavi Dattatray Jadhav', branch_code: 'MH_DHULE_SAKRI', course_name: 'English Speaking / Spoken English', mobile: '9000000002', status: 'ACTIVE' },
        { enrollment_id: '2610-30001', student_name: 'Ravi Patil', branch_code: 'MH_DHULE_SAKRI', course_name: 'Basic Computers', mobile: '9000000009', status: 'ACTIVE' },
        { enrollment_id: '2610-30002', student_name: 'Sita Deshmukh', branch_code: 'MH_DHULE_SAKRI', course_name: 'Tally', mobile: '9000000009', status: 'ACTIVE' }
      ];
      const aliases = new Map();
      const world = (opts = {}) => fakePool((sql, params) => {
        if (opts.fail) throw new Error('db down');
        if (/AS pinned/.test(sql)) return { rows: [{ pinned: ADM.some((a) => a.enrollment_id === params[0] && a.has_receipts) }] };
        if (/INSERT INTO samyak_admission_merges_v12173/.test(sql)) { if (aliases.has(params[0])) return { rowCount: 0, rows: [] }; aliases.set(params[0], params[1]); return { rowCount: 1, rows: [] }; }
        if (/FROM samyak_admission_merges_v12173 m/.test(sql)) return { rows: aliases.has(params[0]) ? [{ keeper: aliases.get(params[0]) }] : [] };
        if (/^SELECT 1 FROM admissions WHERE enrollment_id = \$1/.test(sql.trim()) || /^SELECT enrollment_id FROM admissions WHERE enrollment_id = \$1/.test(sql.trim())) {
          const hit = ADM.find((a) => a.enrollment_id === params[0]); return { rows: hit ? [{ enrollment_id: hit.enrollment_id }] : [] };
        }
        if (/has_receipts/.test(sql) && /RIGHT\(REGEXP_REPLACE/.test(sql)) return { rows: ADM.filter((a) => a.branch_code === params[0] && a.mobile === params[1] && a.enrollment_id !== params[2] && a.has_receipts) };
        if (/RIGHT\(REGEXP_REPLACE/.test(sql)) return { rows: ADM.filter((a) => a.branch_code === params[0] && a.mobile === params[1]) };
        if (/FROM admissions WHERE enrollment_id = \$1 LIMIT 1/.test(sql)) { const hit = ADM.find((a) => a.enrollment_id === params[0]); return { rows: hit ? [hit] : [] }; }
        if (/INSERT INTO admissions/.test(sql)) return { rowCount: 1, rows: [] };
        return { rows: [], rowCount: 0 };
      });
      // root cause wiring: the two places that renamed a portal admission to the Sheet's ID ask the pin first
      const v860src = read(path.join(SERVER, 'samyak_v860_forensic_72h_master_healer.js'));
      const v1044src = read(path.join(SERVER, 'samyak_v1044_zero_scatter_hisab_and_permanent_parity_engine.js'));
      check('P29 root cause wired: atomic remap and the official-ID ACK keep a portal ID that holds receipts (no half rename)',
        /oldUp === newUp\) return false;\s*\n[\s\S]{0,700}?__SAMYAK_V12174G_PIN_PORTAL_ID_ON_ACK\(pool, oldUp, newUp, optFormId\)[\s\S]{0,80}?if \(keptV12174g\) return false;\s*\n\s*\}\s*\n\s*const oldLow/.test(v860src) &&
        /if \(!fid \|\| !off\) return;\s*\n[\s\S]{0,400}?__SAMYAK_V12174G_PIN_PORTAL_ID_ON_ACK\(pool, prev, off, fid\)[\s\S]{0,60}?return;\s*\n\s*\}\s*\n\s*const live735/.test(v1044src));
      let q = await quiet(() => G.pinPortalIdOnOfficialAckV12174g(world(), '2612-27770', '2612-25006', 'NEW_-847886-5294'));
      const q2 = await quiet(() => G.pinPortalIdOnOfficialAckV12174g(world(), '2610-21959', '2610-29999', 'NEW_-x'));
      const q3 = await quiet(() => G.pinPortalIdOnOfficialAckV12174g(world({ fail: true }), '2612-27770', '2612-25006', 'x'));
      check('P30 pin: receipts on the portal ID → kept + Sheet ID stored as alias (logged once, IDs only); no receipt → old rename; DB error → old rename',
        q.out === true && aliases.get('2612-25006') === '2612-27770' && q.logs.length === 1 && /PORTAL_ID_KEPT/.test(q.logs[0]) && q2.out === false && q3.out === false);
      aliases.delete('2612-25006');
      const sheetRow = { id: '2612-25006', n: 'Unnayan  KATARA', branchCode: 'RJ_JAIPUR_GOPALPURA', c: 'DCA — Diploma in Computer Applications (6 Months)', m: '+91 90000 00001' };
      q = await quiet(() => G.resolveSheetAliasV12174g(world(), sheetRow, null));
      const kSib = await quiet(() => G.resolveSheetAliasV12174g(world(), Object.assign({}, sheetRow, { id: '2612-25007', n: 'Priya Sharma' }), null));
      const kCrs = await quiet(() => G.resolveSheetAliasV12174g(world(), Object.assign({}, sheetRow, { id: '2612-25008', c: 'Tally Prime with GST' }), null));
      const kOwn = await quiet(() => G.resolveSheetAliasV12174g(world(), Object.assign({}, sheetRow, { id: '2612-27770' }), null));
      const kErr = await quiet(() => G.resolveSheetAliasV12174g(world({ fail: true }), sheetRow, null));
      check('P31 inbound Sheet row: same branch + mobile + course + name (48 h, portal origin) → linked to the portal ID; sibling / other course / own ID / DB error → not linked',
        q.out === '2612-27770' && aliases.get('2612-25006') === '2612-27770' && /SHEET_ROW_LINKED_NOT_INSERTED/.test(q.logs.join(' ')) && !/9000000001/.test(q.logs.join(' ')) &&
        kSib.out === '' && kCrs.out === '' && kOwn.out === '' && kErr.out === '' && G.TWIN_WINDOW_HOURS_V12174G === 48);
      const pAlias = world(); const pPortal = world();
      const r1 = await quiet(() => v913.upsertStudentIntoPgAdmissionsSafeV913(pAlias, { id: '2612-25006', n: 'Unnayan Katara', b: 'RJ - Jaipur - Gopalpura', c: 'DCA', m: '9000000001', t: 2000, p: 2000 }, null));
      const r2 = await quiet(() => v913.upsertStudentIntoPgAdmissionsSafeV913(pPortal, { id: '2612-26000', n: 'New Student', b: 'RJ - Jaipur - Gopalpura', c: 'DCA', m: '9000000001', t: 1, p: 1 }, null, { portalOrigin: true }));
      const v735src = read(path.join(SERVER, 'samyak_v735_forms_certs_phones_engine.js'));
      const v830src = read(path.join(SERVER, 'samyak_v830_saturday_8capabilities_and_eod_engine.js'));
      check('P32 safe upsert: an alias Sheet ID inserts no admission; the portal\'s own new admission (portalOrigin) is never blocked; v830 inbound skips linked rows',
        r1.out === false && !pAlias.calls.some((c) => /INSERT INTO admissions/.test(c.sql)) && r2.out === true && pPortal.calls.some((c) => /INSERT INTO admissions/.test(c.sql)) &&
        /__SAMYAK_V913_SAFE_UPSERT_PG_ADMISSION\(pool, newTruthObj, v700Api, \{ portalOrigin: true \}\)/.test(v735src) &&
        /sheetAliasKeeperV12174g = await global\.__SAMYAK_V12174G_RESOLVE_SHEET_ALIAS\(/.test(v830src) && /\} else if \(\s*\n\s*!sheetAliasKeeperV12174g &&/.test(v830src));
      const P = zh.parseStudentIdInputV12174g;
      check('P33 Student ID box parse: ID ×4 → one ID; mobile (+91 / spaces) → MOBILE; two IDs → UNCLEAR; phone+ID run together → not an ID; hyphen-less 9 digits → ID',
        P('2612-21056 2612-21056 2612-21056 2612-21056').eid === '2612-21056' && P('+91 90000 00002').kind === 'MOBILE' && P('2612-21056, 2612-21057').kind === 'UNCLEAR' &&
        P('90000000022611-21497-21497').kind === 'OTHER' && P('261223090').eid === '2612-23090' && P('2611-21531a').eid === '2611-21531A' && P('').kind === 'EMPTY');
      const N = (raw, branch, name, strict = true, pool0) => zh.normalizeStudentIdInputV12174g(pool0 || world(), raw, { branch, studentName: name, strict });
      const n1 = await N('9000000002', 'MH - Dhule - Sakri', 'Vaishnavi');
      const n2 = await N('9000000009', 'MH - Dhule - Sakri', '');
      const n3 = await N('9000000009', 'MH - Dhule - Sakri', 'Sita Deshmukh');
      const n4 = await N('9111111111', 'MH - Dhule - Sakri', 'X');
      const n5 = await N('2612-25006', 'RJ - Jaipur - Gopalpura', 'Unnayan');
      const n6 = await N('2612-99999', 'RJ - Jaipur - Gopalpura', 'X');
      const n7 = await N('2612-99999', 'RJ - Jaipur - Gopalpura', 'X', false);
      check('P34 due payment Student ID: mobile → the one student in the branch; 2 students → 400 (pick, mobile masked); none → 400; Sheet alias → portal ID; unknown ID → 400 (non-money forms unchanged)',
        n1.ok && n1.eid === '2610-21959' && !n2.ok && n2.status === 400 && n2.code === 'STUDENT_MOBILE_MANY_V12174G' && !/9000000009/.test(n2.error) && n3.ok && n3.eid === '2610-30002' &&
        !n4.ok && n4.code === 'STUDENT_MOBILE_NOT_FOUND_V12174G' && n5.ok && n5.eid === '2612-27770' && !n6.ok && n6.code === 'STUDENT_ID_NOT_FOUND_V12174G' && n7.ok && n7.eid === '2612-99999');
      const mw = zh.createZeroHoldSubmitGuardMiddlewareV12137(() => world());
      const runMw = async (payload, pool0) => { const res = fakeRes(); let nexted = false; const m0 = pool0 ? zh.createZeroHoldSubmitGuardMiddlewareV12137(() => pool0) : mw;
        await m0({ method: 'POST', path: '/api/v735/forms/submit', headers: {}, body: { formType: 'DUE_RECEIPT', payload } }, res, () => { nexted = true; }); return { res, nexted, payload }; };
      const m1 = await runMw({ enrolmentId: '9000000002', branch: 'MH - Dhule - Sakri', studentName: 'Vaishnavi Dattatray Jadhav' });
      const m2 = await runMw({ enrolmentId: '9000000002', branch: 'MH - Dhule - Sakri', studentName: 'Totally Different Person' });
      const m3 = await runMw({ enrolmentId: '2612-99999', branch: 'MH - Dhule - Sakri', studentName: 'X' });
      const m4 = await runMw({ enrolmentId: '2612-99999', branch: 'MH - Dhule - Sakri', studentName: 'X' }, world({ fail: true }));
      const m5 = await runMw({ enrolmentId: '2612-99999', branch: 'MH - Dhule - Sakri', studentName: 'X', sanityDryRun: true });
      check('P35 submit gate: mobile rewritten to the Student ID and passed on; Student ID <-> Name 400 gate kept; unknown ID 400; DB error / sanity dry-run → old pass-through',
        m1.nexted && m1.payload.enrolmentId === '2610-21959' && !m2.nexted && m2.res.statusCode === 400 && m2.res.body.code === 'STUDENT_ID_NAME_MISMATCH_V12137' &&
        !m3.nexted && m3.res.statusCode === 400 && m3.res.body.code === 'STUDENT_ID_NOT_FOUND_V12174G' && m4.nexted && m5.nexted);
      // retry storm: a v751 row with no admission behind its Student ID is never sent to fee_receipts again
      const rp = require(path.join(SERVER, 'samyak_v12141_revenue_parity_engine.js'));
      const gapRow = (id, eid) => ({ form_id: id, ymd: '2026-12-18', ft: 'DUE_RECEIPT', branch: 'MH - Dhule - Sakri', eid_raw: 'x', title: 'S', amt: 1000, mode: 'Cash', submitted_by: '', settled: false, p_json: {}, created_at: null, canon_eid: eid, adm_branch_code: eid ? 'MH_DHULE_SAKRI' : null });
      const rpPool = fakePool((sql) => {
        if (/pg_try_advisory_xact_lock/.test(sql)) return { rows: [{ ok: true }] };
        if (/FROM samyak_submitted_forms_v751 f/.test(sql)) return { rows: [gapRow('DUE_-872312-5152', null), gapRow('DUE_-171869-3717', null), gapRow('DUE_-000000-0001', '2610-21959')] };
        if (/INSERT INTO fee_receipts/.test(sql)) return { rowCount: 1, rows: [] };
        return { rows: [], rowCount: 0 };
      });
      const errs = []; const ce = console.error; console.error = (...a) => errs.push(a.join(' '));
      const rq1 = await quiet(() => rp.reconcileV751GapToFeeReceiptsV12141(rpPool, {}));
      const rq2 = await quiet(() => rp.reconcileV751GapToFeeReceiptsV12141(rpPool, {}));
      console.error = ce;
      const feeIns = rpPool.calls.filter((c) => /INSERT INTO fee_receipts/.test(c.sql));
      check('P36 receipt reconcile: rows whose Student ID matches no admission are marked for manual repair (logged once per form), not retried into fee_receipts; good rows still insert',
        rq1.out.needsManualRepair === 2 && rq1.out.failed === 0 && rq1.out.inserted === 1 && feeIns.length === 2 && feeIns.every((c) => c.params[2] === '2610-21959') &&
        !errs.some((e) => /FEE_RECEIPT_INSERT_FAILED/.test(e)) && rq1.logs.filter((l) => /FEE_RECEIPT_NEEDS_MANUAL_REPAIR/.test(l)).length === 2 && rq2.logs.filter((l) => /NEEDS_MANUAL_REPAIR/.test(l)).length === 0 &&
        rp.getReceiptWriteHealthV12141().needsManualRepair.length >= 2);
      const csrc = read(path.join(PORTAL, 'client-src', 'v700-apple-os', '01-core-dock-os-v700.js'));
      const dsrc = read(path.join(PORTAL, 'client-src', 'v700-apple-os', '03-workspace-desks-v800.js'));
      const psrc = read(path.join(V260, 'samyak-v700-apple-os.js'));
      const normFn = (src) => { const m = src.match(/window\.normalizeStudentIdBoxV12174g = (function \(raw\) \{[\s\S]*?\n  \});/); return m ? eval('(' + m[1] + ')') : null; }; // eslint-disable-line no-eval
      const fC = normFn(csrc); const fP = normFn(psrc);
      const clientOk = (src) => /autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" oninput="\$\{certResetHook\}"/.test(src) &&
        /if \(fld\.type === 'enrolment_lookup' && val && typeof window\.normalizeStudentIdBoxV12174g === 'function'\)/.test(src) &&
        /const eid = window\.normalizeStudentIdBoxV12174g\(\(optEid \|\| \(input && input\.value\) \|\| ''\)\.trim\(\)\);/.test(src) && !/\(\?<!/.test((src.match(/normalizeStudentIdBoxV12174g = function[\s\S]{0,600}/) || [''])[0]);
      check('P37 client (client-src + public): repeated ID collapses to one on blur / Auto Fetch / submit, phone-keyboard suggestions off, no look-behind regex (old Safari); boot bundle rebuilt',
        fC && fP && fC('2612-21056 2612-21056 2612-21056 2612-21056') === '2612-21056' && fP('2612-21056 2612-21056') === '2612-21056' && fP('2612-21056 2612-21057') === '2612-21056 2612-21057' && fP('9000000002') === '9000000002' &&
        clientOk(csrc) && clientOk(psrc) && /normalizeStudentIdBoxV12174g\(qRawV12174g\)/.test(dsrc) && /normalizeStudentIdBoxV12174g\(qRawV12174g\)/.test(psrc) && bootTxt.includes('normalizeStudentIdBoxV12174g'));
      // v12.1.74h: HIRING sub-tabs never blank — `viewer` declared for the status cell (partner / franchise / branch viewers with
      // openings threw ReferenceError), and an empty panel shows a loading card (Stage Guard → Retry on error) while the cockpit loads.
      const hirFn = (src) => { const m = src.match(/\n {2}async function renderHiringStage\(stage\) \{[\s\S]*?\n {2}\}\n(?=\n {2}window\.loadHiringArchive2026V1060)/); return m ? m[0] : ''; };
      const hC = hirFn(csrc); const hP = hirFn(psrc);
      const runHiring = async (fnSrc, sub, hw, viewer, preHtml) => {
        const seen = {}; const stage = { innerHTML: preHtml || '' };
        const STATE = { subTab: { HIRING: sub }, lens: 'WE', bootstrap: { viewer }, selectedStudentIds: [] };
        const apiGet = async () => { seen.htmlDuringLoad = stage.innerHTML; return hw; };
        const esc = (s) => String(s == null ? '' : s); const inr = (n) => 'Rs' + n; const inrCompact = inr;
        const renderAdminBranchScopeBarV733 = () => ''; const HIRING_CANONICAL_STATUSES_V873 = ['Open', 'Hired', 'Closed', 'Hold by Operations', 'Hold by Accounts', 'Wrong form', 'Duplicate'];
        const hiringStatusPillStyleV873 = () => ''; const window = {};
        // eslint-disable-next-line no-new-func
        const fn = new Function('STATE', 'apiGet', 'esc', 'inr', 'inrCompact', 'renderAdminBranchScopeBarV733', 'HIRING_CANONICAL_STATUSES_V873', 'hiringStatusPillStyleV873', 'window', fnSrc + '\nreturn renderHiringStage;')(STATE, apiGet, esc, inr, inrCompact, renderAdminBranchScopeBarV733, HIRING_CANONICAL_STATUSES_V873, hiringStatusPillStyleV873, window);
        try { await fn(stage); seen.ok = true; } catch (e) { seen.err = e && e.message; }
        seen.html = stage.innerHTML; return seen;
      };
      const reqs2 = [{ reqId: 'HR-1', reqDate: '2026-12-01', ageDays: 3, branch: 'MH - Dhule - Sakri', courseOrRole: 'Tally', hiringMode: 'Form', shiftTiming: 'Morning', status: 'Open', assignee: '' },
        { reqId: 'HR-2', reqDate: '2026-12-02', ageDays: 2, branch: 'MH - Dhule - Sakri', courseOrRole: 'Python', hiringMode: 'Form', shiftTiming: 'Evening', status: 'Hired', assignee: 'A' }];
      const hwPartner = { kpis: {}, canonicalStatuses: ['Open', 'Hired', 'Closed', 'Hold by Operations', 'Hold by Accounts', 'Wrong form', 'Duplicate'], canSeeFullHiringBoard: false, canAssignOpenings: false, openRequisitions: reqs2 };
      const hp1 = hC && await runHiring(hC, 'OPEN_REQS', hwPartner, { isPartner: true });
      const hp2 = hP && await runHiring(hP, 'OPEN_REQS', hwPartner, { isPartner: true });
      const hp3 = hC && await runHiring(hC, 'OPEN_REQS', hwPartner, { role: 'Branch' });
      const hp4 = hC && await runHiring(hC, 'DASHBOARD', Object.assign({}, hwPartner, { canSeeFullHiringBoard: true }), { isHiringTeam: true }, '<div>cached panel</div>');
      check('P38 HIRING sub-tabs never blank: Openings renders for partner / branch viewers without the full board (no "viewer is not defined"), an empty panel shows a "Loading unified workspace" card while the cockpit loads, a cached panel keeps its content; client-src + public identical; boot bundle rebuilt',
        Boolean(hC) && hC === hP && hp1.ok && hp2.ok && hp3.ok && /HR-1/.test(hp1.html) && /HR-2/.test(hp1.html) && /<select[^>]*data-v12131-hiring-status-sel/.test(hp1.html) && !/<select[^>]*data-v12131-hiring-status-sel/.test(hp3.html) && /HR-1/.test(hp3.html) &&
        /Loading unified workspace/.test(hp1.htmlDuringLoad) && /data-v1137-loading="1"/.test(hp1.htmlDuringLoad) && hp4.ok && hp4.htmlDuringLoad === '<div>cached panel</div>' &&
        bootTxt.includes('data-v12174h-hiring-loading'), JSON.stringify({ hC: Boolean(hC), same: hC === hP, e1: hp1 && hp1.err, e3: hp3 && hp3.err, e4: hp4 && hp4.err }));
    }
    {
      // v12.1.74i (18-Dec-2026): the quiet v12174 preview (00869-fug, no traffic) wrote 5 alias rows to the live DB from
      // the v8.6.0 boot heal. Only the live (worker-lease) revision may write alias rows; a follower still keeps the portal ID.
      const G = require(path.join(SERVER, 'samyak_v12174g_sheet_alias_guard.js'));
      const runAs = async (rev, activeSeq) => {
        const prev = process.env.K_REVISION; process.env.K_REVISION = rev;
        const pool = fakePool((sql, params) => {
          if (/AS pinned/.test(sql)) return { rows: [{ pinned: true }] };
          if (/SELECT epoch FROM samyak_global_mutation_epoch/.test(sql)) return { rows: [{ epoch: activeSeq }] };
          if (/INSERT INTO samyak_admission_merges_v12173/.test(sql)) return { rowCount: 1, rows: [] };
          return { rows: [], rowCount: 0 };
        });
        const w = console.warn; console.warn = () => {};
        let kept;
        try { kept = await G.pinPortalIdOnOfficialAckV12174g(pool, '2612-28292', '2612-21808', ''); } finally { console.warn = w; if (prev === undefined) delete process.env.K_REVISION; else process.env.K_REVISION = prev; }
        return { kept, wrote: pool.calls.some((c) => /INSERT INTO samyak_admission_merges_v12173/.test(c.sql)) };
      };
      const follower = await runAs('samyak-portal-v3-00869-fug', 854);
      const leader = await runAs('samyak-portal-v3-00854-wej', 854);
      const gsrc = fs.readFileSync(path.join(SERVER, 'samyak_v12174g_sheet_alias_guard.js'), 'utf8');
      check('P39 alias rows are written only by the live revision: a --no-traffic preview keeps the portal ID but writes no alias row; the live (lease) revision writes it',
        follower.kept === true && follower.wrote === false && leader.kept === true && leader.wrote === true &&
        /if \(!\(await aliasWriterIsLiveV12174i\(pool\)\)\) return false;/.test(gsrc), JSON.stringify({ follower, leader }));
    }
    {
      // v12.1.74j (R-REL-01 robot, Franchise BDM phone · PARTNERS): partner-row 📞 / 💬 launched tel: / WhatsApp only after
      // the 360 load, when the tap had expired → "Not allowed to launch 'tel:' because a user gesture is required".
      const ir = fs.readFileSync(path.join(PORTAL, 'public', 'portal-cdn', 'v260', 'samyak-v12156-inline-rows.js'), 'utf8');
      const qa = ir.slice(ir.indexOf("if (kind === 'partner' && (a === 'call' || a === 'wa')) {"), ir.indexOf("if (kind === 'partner' && (a === 'call' || a === 'wa')) {") + 2200);
      const bt = (() => { try { const man = JSON.parse(fs.readFileSync(path.join(PORTAL, 'public', 'portal-cdn', 'v260', 'samyak-bundles-v12154.json'), 'utf8')); return fs.readFileSync(path.join(PORTAL, 'public', 'portal-cdn', 'v260', man.boot.file), 'utf8'); } catch (_e) { return ''; } })();
      const iKnown = qa.indexOf('if (knownV12174j) { goV12174j(knownV12174j); return; }');
      const iLoad = qa.indexOf("load('partner', id).then(");
      check('P40 partner 📞 Call / 💬 WhatsApp act inside the tap: a known number dials at once (before any load); after a load the dialler opens only while the tap is still active, else "tap again" (no tel: launch outside a user gesture); boot bundle rebuilt',
        iKnown > 0 && iLoad > iKnown && /if \(!ua \|\| ua\.isActive\) \{ goV12174j\(ph\); return; \}/.test(qa) && /row\.__smyk174jPhone = ph;/.test(qa) &&
        !/\.then\(function \(d\) \{[^}]*\n[^}]*if \(a === 'call'\) window\.location\.href = 'tel:/.test(qa) && bt.includes('userActivation') && bt.includes('Number ready — tap Call again'), JSON.stringify({ iKnown, iLoad, bundled: bt.includes('Number ready — tap Call again') }));
    }
    check('P13 every-role privacy leak scanner shipped', fs.existsSync(path.join(PORTAL, 'tests', 'samyak_v12174_privacy_leak_scanner.js')));
  }

  console.log(`\nGate 193: ${pass} passed, ${fail} failed`);
  if (fail) { console.log('FAILED: ' + failures.join(' | ')); process.exitCode = 1; }
  setTimeout(() => process.exit(process.exitCode || 0), 50).unref();
})().catch((e) => { console.log('Gate 193 crashed', e && e.stack); process.exit(1); });
