#!/usr/bin/env node
'use strict';
/**
 * Gate 172 (v12.1.53) — Ticket fixes + plush Kanha + Live Role Snapshot.
 *   172.1  TKT-1060  "₹0 Due" filter spans the full branch book (not only the active cohort), legacy imports included.
 *   172.2  TKT-1023  Students page reports students vs older certificate records vs total (401 = 256 + 145 for Kudi-Bhagtasni).
 *   172.3  TKT-1063  Loan / Books / Request forms open on the requested form even from another page (no stale New Admission).
 *   172.4  TKT-1059  /api/v1215/certificates/:certId/pdf hands over to the real certificate PDF (name + course), no echo stub.
 *   172.5  TKT-1058  Sheet reconciler is not starved: pending forms first, already-synced and void duplicates skipped.
 *   172.6  Kanha plays only the plush Bal Krishna / Radha–Krishna clips (0 alpha figurine clips anywhere on boot).
 *   172.7  170px seamless #FDFBF5 stage, radial feathering, 400ms dual-video crossfade, launcher hidden while drawer/modal open.
 *   172.8  Live Role Snapshot Card (Turn 1) + live-count action cards; Tasks hub deep-link hook.
 *   172.9  Policy: the 2-Week Feature Freeze is cancelled in the Bible and the Registry.
 *   172.10 Headless (real SSR + bundles, no DB): CMD + Counselor open Kanha → launcher hides, snapshot shows real figures,
 *          live cards carry counts and open their page, launcher returns; Students page shows the bucket note.
 */
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { openPage, findChrome, sleep } = require('./helpers/headless_chrome_v12153');

const PORTAL = path.join(__dirname, '..');
const ROOT = path.join(PORTAL, '..');
const V260 = path.join(PORTAL, 'public', 'portal-cdn', 'v260');
const SERVER = path.join(PORTAL, 'server');
const read = (p) => fs.readFileSync(p, 'utf8');
let pass = 0;
let fail = 0;
const failures = [];
function check(name, cond, detail) {
  if (cond) { pass++; console.log('  ✅ ' + name); } else { fail++; failures.push(name); console.log('  ❌ ' + name + (detail ? ' — ' + String(detail).slice(0, 400) : '')); }
}

function staticChecks() {
  console.log('\n[Static] Ticket fixes');
  const v700Engine = read(path.join(SERVER, 'samyak_v700_apple_os_engine.js'));
  check('172.1a ZERO_DUE widens past the active cohort and the legacy-name exclusion', /const zeroDueWideV12153 = preset === 'ZERO_DUE_CERT' \|\| statusFilter === 'ZERO_DUE';/.test(v700Engine) && /activeCohortPgV12140 && !zeroDueWideV12153/.test(v700Engine) && /zeroDueWideV12153 \? '1=1'/.test(v700Engine));
  check('172.1b ZERO_DUE still drops cancelled / void / dropped admissions', /NOT IN \('CANCELLED','VOID','DROPPED'\)/.test(v700Engine));
  check('172.1c In-memory fallback applies the same ₹0 rule', /preset === 'ZERO_DUE_CERT' \|\| statusFilter === 'ZERO_DUE'\) list = list\.filter\(s => Number\(s\.balanceDueRs \|\| 0\) <= 0\)/.test(v700Engine));
  check('172.1d Legacy file-name rows read as "Older certificate record", never a .pdf file name', /Older certificate record/.test(v700Engine));
  const v700Client = read(path.join(PORTAL, 'client-src', 'v700-apple-os', '01-core-dock-os-v700.js'));
  const v700Bundle = read(path.join(V260, 'samyak-v700-apple-os.js'));
  check('172.1e Preset label is plain "₹0 Due" (source + shipped bundle)', v700Client.includes("'₹0 Due'") && v700Bundle.includes("'₹0 Due'") && !v700Bundle.includes("'Cert Ready (₹0 Due)'"));

  const cockpitEngine = read(path.join(SERVER, 'samyak_v12146_sales_cockpit_engine.js'));
  const cockpitClient = read(path.join(V260, 'samyak-v12146-sales-cockpit.js'));
  check('172.2a /api/v12146/students/page returns buckets { students, olderCertificateRecords, total }', /buckets:/.test(cockpitEngine) && /olderCertificateRecords/.test(cockpitEngine) && /scopeCondsV12153/.test(cockpitEngine));
  check('172.2b Students page shows "N students · M older certificate records · T total"', /data-v12153-buckets="1"/.test(cockpitClient) && /older certificate records/.test(cockpitClient) && /🗄 Older certificate records\$\{bk \? ' \('/.test(cockpitClient));

  check('172.3a Form deep-link re-syncs the studio to the requested form after navigation', /syncRequestedFormV12153/.test(v700Client) && /switchOperationalFormInPlaceV12120\(targetId/.test(v700Client));
  check('172.3b Shipped v700 bundle carries the form re-sync', /syncRequestedFormV12153/.test(v700Bundle));

  const certEngine = read(path.join(SERVER, 'samyak_v1215_cert_forms_settlement_hisab_engine.js'));
  check('172.4 Certificate PDF fallback redirects to the real certificate (encoded id, no-store)', /res\.redirect\(302, `\/api\/v735\/certificates\/pdf\/\$\{encodeURIComponent\(certId\)\}\?inline=1`\)/.test(certEngine) && /no-store/.test(certEngine));

  const p0Engine = read(path.join(SERVER, 'samyak_v12133_p0_emergency_engine.js'));
  check('172.5a Reconciler skips rows already synced to a sheet row', /AND NOT \(COALESCE\(s\.sheet_row_num,\s*0\) > 1 AND UPPER\(COALESCE\(s\.sheet_sync_status,\s*''\)\)\s*=\s*'SYNCED'\)/.test(p0Engine));
  check('172.5b Reconciler skips void / quarantined duplicates', /COALESCE\(UPPER\(o\.sync_status\),\s*''\) NOT IN \('VOID_DUPLICATE',\s*'VOID_DUPLICATE_RETRY',\s*'QUARANTINED_DUPLICATE'\)/.test(p0Engine));
  check('172.5c Pending forms are reconciled first', /CASE WHEN UPPER\(COALESCE\(s\.sheet_sync_status,\s*''\)\)\s*=\s*'PENDING_SHEET_SYNC' THEN 0 ELSE 1 END/.test(p0Engine));

  console.log('\n[Static] Plush Kanha');
  const shell = read(path.join(V260, 'samyak-shell-v2.js'));
  const clipsBlock = shell.slice(shell.indexOf('var CLIPS'), shell.indexOf('var ALPHA_CLIPS'));
  const clipUrls = clipsBlock.match(/'[^']+\.(mp4|webm|mov)[^']*'/g) || [];
  check('172.6a Shell v2 CLIPS = plush MP4s only (≥7, zero kanha-3d alpha figurines)', clipUrls.length >= 7 && clipUrls.every((u) => /\/assets\/kanha\/opt\/[a-z-]+\.mp4/.test(u)) && !/kanha-3d-/.test(clipsBlock), JSON.stringify(clipUrls));
  check('172.6b No alpha clip set and no alpha file extensions left', /var ALPHA_CLIPS = \{\};/.test(shell) && !/ALPHA_EXT/.test(shell) && !/kanha-3d-(floating|namaste|playful)/.test(shell));
  check('172.6c Stage is tagged plush-only', /data-plush-only/.test(shell));
  for (const f of clipUrls.map((u) => u.replace(/'/g, '').split('?')[0])) {
    if (!fs.existsSync(path.join(PORTAL, 'public', f))) check(`172.6d Clip file exists: ${f}`, false);
  }
  check('172.6d Every plush clip file is on disk', clipUrls.every((u) => fs.existsSync(path.join(PORTAL, 'public', u.replace(/'/g, '').split('?')[0]))));
  const platform = read(path.join(V260, 'samyak-v12137-platform.js'));
  check('172.6e Platform module has no alpha figurine clips', !/kanha-3d-(floating|namaste|playful)/.test(platform) && !/ALPHA_EXT/.test(platform));
  const live3d = read(path.join(V260, 'samyak-v12121-kanha-3d-live.js'));
  check('172.6f Live medallion = plush MP4 + plush poster (no WebM/MOV alpha)', /kanha-makkhan-chori\.mp4/.test(live3d) && /kanha-makkhan-chori\.jpg/.test(live3d) && !/kanha-3d-floating\.(webm|mov)/.test(live3d));

  const css = read(path.join(V260, 'samyak-v12153-ui-clean.css'));
  check('172.7a 170px launcher stage (≥768px)', /#s137KanhaStage \{ width: 170px !important; height: 170px !important;/.test(css));
  check('172.7b Seamless #FDFBF5 stage with radial feathering', /radial-gradient\(circle at 50% 50%, #FDFBF5/.test(css) && /mask-image: radial-gradient\(circle at 50% 50%, #000/.test(css));
  check('172.7c 400ms crossfade on both stages', (css.match(/transition: opacity 0\.4s ease !important/g) || []).length >= 2 && /Dual-Video A\/B 400 ms crossfade/.test(shell));
  check('172.7d Launcher hides while the Kanha drawer is open', /body\.smyk12153-kanha-drawer-open #s137KanhaStage \{\s*opacity: 0 !important; visibility: hidden !important; pointer-events: none !important;/.test(css) && /setLauncherHiddenForDrawerV12153\(true\)/.test(shell) && /setLauncherHiddenForDrawerV12153\(false\)/.test(shell));
  check('172.7e Launcher hides behind full modals at every width', /html body\.smyk12153-modal-open #s137KanhaStage,/.test(css) && !/@media[^{]*\{\s*html body\.smyk12153-modal-open #s137KanhaStage/.test(css));
  check('172.7f Page keeps 192px of room so the 170px Kanha never covers the last rows', /#smyk700AppleOsStage \{ padding-bottom: 192px !important/.test(css));

  check('172.8a Turn-1 Live Role Snapshot Card + live-count cards', /id="smykK2Snapshot"/.test(shell) && /smyk12153-live-card/.test(shell) && /refreshKanhaSnapshotV12153/.test(shell));
  check('172.8b CMD snapshot = MTD collection vs target %, custodian cash, pending approvals, top urgent alert', /boWidget1/.test(shell) && /totalLiveCashInHandRs/.test(shell) && /\/api\/v12144b\/tasks-hub\/summary/.test(shell) && /data-snap-alert/.test(shell));
  check('172.8c Snapshot reads only existing read APIs (no new backend routes)', !/\/api\/v12153\//.test(shell));
  const tasksHub = read(path.join(V260, 'samyak-v12144b-tasks-hub.js'));
  check('172.8d Tasks hub deep-link hook for Kanha cards', /window\.setTasksHubTabV12153 = function \(tab\)/.test(tasksHub));

  console.log('\n[Static] Policy');
  const bible = read(path.join(ROOT, 'docs', 'SAMYAK_PORTAL_BIBLE.md'));
  const registry = read(path.join(ROOT, 'docs', 'VALIDATIONS_AND_RULES_REGISTRY.md'));
  check('172.9a No "2-Week Feature Freeze Locked" rule left in Bible or Registry', !/Feature Freeze Locked/i.test(bible) && !/Feature Freeze Locked/i.test(registry));
  check('172.9b Bible and Registry record the freeze cancellation', /Feature Freeze[^\n]*CANCELLED/i.test(bible) && /Feature Freeze[^\n]*CANCELLED/i.test(registry));
  check('172.9c Bible and Registry document Gate 172', /Gate 172/.test(bible) && /Gate 172/.test(registry));

  const hybrid = read(path.join(SERVER, 'mumbai_v34_hybrid_engine.js'));
  check('172.9d Changed client files are cache-busted', ['samyak-shell-v2.js', 'samyak-v12137-platform.js', 'samyak-v12144b-tasks-hub.js', 'samyak-v12153-ui-clean.css', 'samyak-v12153-ui-clean.js', 'samyak-v12121-kanha-3d-live.js'].every((f) => new RegExp(f.replace(/\./g, '\\.') + '\\?[^"]*k=17[2-9]').test(hybrid))); // v12.1.54: files changed again carry k=173+
}

const IDENTITIES = {
  CMD: ['mmittal', '2000' + String.fromCharCode(64)].join('') + 'gmail.com',
  COUNSELOR: (() => {
    const pa = JSON.parse(read(path.join(SERVER, 'seed_portal_access_and_staff_v445.json')));
    const u = (pa.users || []).find((x) => x.active !== false && x.email && String(x.role || '').trim() === 'Counselor');
    return u ? String(u.email) : '';
  })()
};

async function waitReady(p) {
  for (let i = 0; i < 80; i++) {
    await sleep(400);
    const ok = await p.ev(`Boolean(window.navV700 && window.STATE && window.STATE.bootstrap && document.getElementById('smyk700AppleOsStage') && document.getElementById('s137KanhaStage'))`);
    if (ok) { await sleep(2500); return true; }
  }
  return false;
}

const LAUNCHER_SHOWN = `(() => { const st = document.getElementById('s137KanhaStage'); if (!st) return false; const cs = getComputedStyle(st); return cs.visibility !== 'hidden' && Number(cs.opacity) > 0.1 && cs.pointerEvents !== 'none'; })()`;

async function auditKanha(base, who, opts) {
  console.log(`\n[Headless] ${who} @ 1440×900`);
  const email = IDENTITIES[who];
  if (!email) { check(`172.10 ${who}: test identity available in staff seed`, false); return; }
  await fetch(base + '/__harness/identity', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, displayName: who }) });
  const p = await openPage({ width: 1440, height: 900 });
  try {
    // v12.1.55 (Gate 174): Classic Top-Bar is the default now; this gate audits the Pro shell's Kanha, so it seeds Pro.
    await p.send('Page.addScriptToEvaluateOnNewDocument', { source: "try { localStorage.setItem('smyk_layout_mode_v12154', 'pro'); } catch (_e) {}" });
    await p.navigate(`${base}/?g172=${Date.now()}`);
    const ready = await waitReady(p);
    check(`172.10 ${who}: portal ready with Kanha launcher`, ready);
    if (!ready) return;
    const stage = JSON.parse(await p.ev(`(() => { const st = document.getElementById('s137KanhaStage'); const r = st.getBoundingClientRect(); return JSON.stringify({ w: Math.round(r.width), plush: st.getAttribute('data-plush-only'), alpha: st.getAttribute('data-clip-alpha'), srcs: Array.from(document.querySelectorAll('video')).map(v => v.currentSrc || v.getAttribute('src') || '').filter(Boolean).map(u => new URL(u, location.href).pathname) }); })()`));
    check(`172.10 ${who}: launcher is the 170px plush stage`, stage.w === 170 && stage.plush === '1' && stage.alpha === '0', JSON.stringify(stage));
    check(`172.10 ${who}: zero alpha figurine videos on boot`, stage.srcs.length > 0 && stage.srcs.every((s) => !/kanha-3d-/.test(s) && /\.mp4$/.test(s)), JSON.stringify(stage.srcs));
    check(`172.10 ${who}: launcher visible before opening`, await p.ev(LAUNCHER_SHOWN) === true);

    await p.ev(`document.getElementById('s137KanhaStage').click()`);
    let drawer = null;
    for (let i = 0; i < 20; i++) {
      await sleep(500);
      drawer = JSON.parse(await p.ev(`(() => { const snap = document.getElementById('smykK2Snapshot'); const metrics = snap ? Array.from(snap.querySelectorAll('[data-snap-metric]')).map(m => ({ k: m.getAttribute('data-snap-metric'), v: (m.querySelector('.smyk12153-snap-value') || {}).textContent || '' })) : []; const cards = Array.from(document.querySelectorAll('#smykK2Chips .smyk12153-live-card')).map(b => ({ id: b.getAttribute('data-live-card-id'), count: (b.querySelector('.smyk12153-live-count') || {}).textContent || '', label: (b.querySelector('.smyk12153-live-label') || {}).textContent || '' })); return JSON.stringify({ open: !!document.querySelector('#smykKanhaDrawerV2.is-open'), metrics, cards, alert: snap && snap.querySelector('[data-snap-alert]') ? snap.querySelector('[data-snap-alert]').textContent : null }); })()`));
      if (drawer.open && drawer.metrics.length && drawer.cards.length) break;
    }
    check(`172.10 ${who}: Kanha drawer opens`, drawer && drawer.open, JSON.stringify(drawer));
    check(`172.10 ${who}: launcher hidden while the drawer is open`, await p.ev(LAUNCHER_SHOWN) === false);
    const m = Object.fromEntries((drawer.metrics || []).map((x) => [x.k, x.v]));
    if (who === 'CMD') {
      check('172.10 CMD: snapshot shows MTD vs target %, custodian cash and pending approvals', /^\d+%$/.test(m.mtd || '') && /₹/.test(m.custodian || '') && /^\d+$/.test(m.approvals || ''), JSON.stringify(drawer.metrics));
      check('172.10 CMD: custodian cash is the real SSOT total (₹2.5 L fixture)', /2\.5 L/.test(m.custodian || ''), m.custodian);
      check('172.10 CMD: approvals count is the live Tasks hub figure (2 fixture)', m.approvals === '2', m.approvals);
    } else {
      check(`172.10 ${who}: snapshot shows the role's real figures`, (drawer.metrics || []).length >= 1 && drawer.metrics.every((x) => /\d/.test(x.v)), JSON.stringify(drawer.metrics));
    }
    check(`172.10 ${who}: live-count action cards carry counts`, (drawer.cards || []).length >= 1 && drawer.cards.every((c) => /^\d/.test(c.count) && c.label), JSON.stringify(drawer.cards));
    const txt = await p.ev(`document.getElementById('smykKanhaDrawerV2') ? document.getElementById('smykKanhaDrawerV2').innerText : ''`);
    check(`172.10 ${who}: no dev jargon in the Kanha drawer`, !/(undefined|NaN|null|\[object Object\]|PostgreSQL|SSOT|API)/.test(txt), (txt.match(/(undefined|NaN|null|\[object Object\]|PostgreSQL|SSOT|API)/) || [])[0]);

    const clicked = await p.ev(`(() => { const b = document.querySelector('#smykK2Chips .smyk12153-live-card'); if (!b) return ''; const id = b.getAttribute('data-live-card-id'); b.click(); return id; })()`);
    await sleep(3000);
    const after = JSON.parse(await p.ev(`JSON.stringify({ tab: window.STATE && STATE.activeTab, open: !!document.querySelector('#smykKanhaDrawerV2.is-open') })`));
    check(`172.10 ${who}: first live card (${clicked}) opens its page and closes the drawer`, Boolean(clicked) && after.open === false && Boolean(after.tab), JSON.stringify(after));
    let back = false;
    for (let i = 0; i < 6 && !back; i++) { back = await p.ev(LAUNCHER_SHOWN) === true; if (!back) await sleep(500); }
    check(`172.10 ${who}: launcher returns after the drawer closes`, back, await p.ev(`JSON.stringify({ body: document.body.className, modals: Array.from(document.querySelectorAll('[id*=Backdrop],[id*=Overlay],[id*=Modal],[id*=Drawer]')).filter(e => e.offsetParent || getComputedStyle(e).position === 'fixed').map(e => e.id).slice(0, 8), cs: (() => { const cs = getComputedStyle(document.getElementById('s137KanhaStage')); return [cs.opacity, cs.visibility, cs.pointerEvents].join('/'); })() })`));

    if (opts && opts.students) {
      await p.ev(`window.navV700 && window.navV700('STUDENTS')`);
      let note = '';
      for (let i = 0; i < 16 && !note; i++) { await sleep(500); note = await p.ev(`(() => { const n = document.querySelector('[data-v12153-buckets="1"]'); return n ? n.textContent : ''; })()`); }
      check(`172.10 ${who}: Students page shows students · older certificate records · total`, /5 students · 3 older certificate records · 8 total/.test(note), note);
    }
    const errs = p.errors ? p.errors.filter((e) => !/favicon|net::ERR_ABORTED|Failed to load resource/i.test(String(e))) : [];
    check(`172.10 ${who}: zero console errors`, errs.length === 0, errs.slice(0, 3).join(' | '));
  } finally {
    await p.close();
  }
}

async function main() {
  console.log('Gate 172 (v12.1.53) — Ticket fixes + plush Kanha + Live Role Snapshot');
  staticChecks();
  if (!findChrome()) {
    check('Headless Chrome available for the Kanha audit', false, 'set CHROME_BIN');
  } else {
    const port = 18700 + Math.floor(Math.random() * 400);
    const srv = spawn(process.execPath, [path.join(__dirname, 'helpers', 'ui_harness_server_v12153.js'), PORTAL, String(port)], { env: Object.assign({}, process.env, { DISABLE_BG_WORKERS: '1' }), stdio: ['ignore', 'pipe', 'pipe'] });
    let srvErr = '';
    srv.stderr.on('data', (d) => { srvErr += d; });
    const up = await new Promise((resolve) => { const t = setTimeout(() => resolve(false), 60000); srv.stdout.on('data', (d) => { if (/UI_HARNESS_READY/.test(String(d))) { clearTimeout(t); resolve(true); } }); srv.on('exit', () => { clearTimeout(t); resolve(false); }); });
    check('UI harness server up (real SSR + bundles, no DB)', up, srvErr.slice(-300));
    if (up) {
      const base = `http://127.0.0.1:${port}`;
      try {
        await auditKanha(base, 'CMD', { students: true });
        await auditKanha(base, 'COUNSELOR', {});
      } catch (e) {
        check('Headless audit completed without harness error', false, e && e.stack);
      }
    }
    srv.kill('SIGKILL');
  }
  console.log(`\nGate 172: ${pass}/${pass + fail} passed`);
  if (fail) { console.log('FAILED: ' + failures.join(' ; ')); process.exit(1); }
}
main().catch((e) => { console.error(e); process.exit(1); });
