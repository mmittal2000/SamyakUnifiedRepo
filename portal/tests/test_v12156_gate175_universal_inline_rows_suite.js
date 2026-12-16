'use strict';
/* Gate 175 (v12.1.56) — Universal single-row basics + last-column quick actions + same-box inline 360° (zero popups),
 * plus the 3 folded security / CI fixes.
 *  A. Static: /api/v12132/cash/ssot session lock, coach/me never-500 guard, deploy.yml has no weekday freeze step,
 *     "↩ Classic view" removed, inline-rows engine wired into SSR + boot bundles (fresh), zero modal / drawer / receipt
 *     links in the engine, retail-only phone on student messages, 0 SCERT / 7413873777 leaks.
 *  B. Server (fake pool, no network): cash/ssot 401 signed-out · 200 signed-in; coach/me 200 when the pool times out
 *     (cold start) and when the dataset is empty.
 *  C. Headless Chrome 1440×900 for CMD, Counselor and Franchise (local UI harness with UI_HARNESS_FIXTURES_V12156=1):
 *     every list renders collapsed rows with basics + a trailing Actions column in < 750 ms; clicking a row expands the
 *     360° + inline actions directly below inside the same box with 0 dialogs; Students box shows the Journey Stepper,
 *     fee ledger + receipts, same-mobile linked records + upsell, timeline, and saves an inline follow-up note (rolled
 *     back after the test); the top bands and the sub-tab bar move 0 px on every row click; Franchise sees 0 Student /
 *     fee items; 0 console errors. */
const fs = require('fs');
const path = require('path');
const { spawn, execFileSync } = require('child_process');
const { openPage, findChrome, sleep } = require('./helpers/headless_chrome_v12153');

const PORTAL = path.join(__dirname, '..');
const REPO = path.join(PORTAL, '..');
const V260 = path.join(PORTAL, 'public', 'portal-cdn', 'v260');
const SERVER = path.join(PORTAL, 'server');
const read = (p) => fs.readFileSync(p, 'utf8');
let pass = 0;
let fail = 0;
const failures = [];
function check(name, cond, detail) {
  if (cond) { pass++; console.log('  ✅ ' + name); } else { fail++; failures.push(name); console.log('  ❌ ' + name + (detail ? ' — ' + String(detail).slice(0, 600) : '')); }
}
function staffEmail(roleExact) {
  const pa = JSON.parse(read(path.join(SERVER, 'seed_portal_access_and_staff_v445.json')));
  const u = (pa.users || []).find((x) => x.active !== false && x.email && String(x.role || '').trim() === roleExact);
  return u ? String(u.email) : '';
}
const CMD_EMAIL = ['mmittal', '2000' + String.fromCharCode(64)].join('') + 'gmail.com';
const IDENTITIES = { CMD: CMD_EMAIL, COUNSELOR: staffEmail('Counselor'), FRANCHISE: staffEmail('Franchise Team') };

// ------------------------------------------------------------------------------------------------ A. static
function staticChecks() {
  console.log('\n[A] Static');
  const cash = read(path.join(SERVER, 'samyak_v12132_cash_ssot_forms_audit_engine.js'));
  const desk = read(path.join(SERVER, 'samyak_v12148_desk_intel_engine.js'));
  const wf = read(path.join(REPO, '.github', 'workflows', 'deploy.yml'));
  const eng = read(path.join(V260, 'samyak-v12156-inline-rows.js'));
  const css = read(path.join(V260, 'samyak-v12156-inline-rows.css'));
  const cockpit = read(path.join(V260, 'samyak-v12146-sales-cockpit.js'));
  const tasks = read(path.join(V260, 'samyak-v12144b-tasks-hub.js'));
  const hybrid = read(path.join(SERVER, 'mumbai_v34_hybrid_engine.js'));
  const assets = read(path.join(SERVER, 'samyak_v12154_boot_assets.js'));

  const ssotRoute = cash.slice(cash.indexOf("app.get('/api/v12132/cash/ssot'"), cash.indexOf("app.get('/api/v12132/cash/ssot'") + 900);
  check('175.A1 /api/v12132/cash/ssot returns 401 AUTH_REQUIRED_V12156 before any cash is computed when there is no verified session',
    /req\.samyakVerifiedEmail/.test(ssotRoute) && /status\(401\)/.test(ssotRoute) && /AUTH_REQUIRED_V12156/.test(ssotRoute) && ssotRoute.indexOf('status(401)') < ssotRoute.indexOf('computeCanonicalCashSsotV12132'));
  const coach = desk.slice(desk.indexOf("app.get('/api/v12148/coach/me'"), desk.indexOf('// ---------------- Track D'));
  check('175.A2 /api/v12148/coach/me degrades (stale cache → 200 warming card) instead of throwing; every board / count access is guarded',
    /warming/.test(coach) && /CACHE_V12148\.desk \|\| null/.test(coach) && /Array\.isArray\(b\.board\[desk\]\)/.test(coach) && /flagCountsFor\(ctx, desk\)\.catch/.test(coach) && /viewerAliasesV12148\([^)]*\)\.catch/.test(coach));
  check('175.A3 deploy.yml has zero weekday deploy-freeze guard (no 09:30–20:15 window, no override input)',
    !/09:30|20:15|Deploy Window Guard|IST_HHMM|emergency_override|freeze/i.test(wf));
  check('175.A4 "↩ Classic view" toggle removed — the fast 50/page table IS the unified table (503 auto-fallback kept)',
    !/data-classic|↩ Classic view|showSmartReturn/.test(cockpit) && /function smartOn\(\) \{ return true; \}/.test(cockpit) && /httpStatus === 503/.test(cockpit));
  check('175.A5 Inline-rows engine + CSS wired into SSR (classic tags) and the boot registry; bundles are fresh',
    /samyak-v12156-inline-rows\.js\?v=12156/.test(hybrid) && /samyak-v12156-inline-rows\.css\?v=12156/.test(hybrid) && /samyak-v12156-inline-rows\.js'/.test(assets) && /samyak-v12156-inline-rows\.css'/.test(assets)
    && (() => { try { execFileSync(process.execPath, [path.join(PORTAL, 'scripts', 'build_boot_bundles_v12154.js'), '--check'], { stdio: 'pipe' }); return true; } catch (_e) { return false; } })());
  check('175.A6 Engine opens nothing on top: no fixed overlays, no dialog roles, no Student 360° modal, no drawer openers',
    !/position:\s*fixed/.test(css) && !/role="dialog"|role=\\"dialog\\"/.test(eng) && !/openStudent360ModalV12144|openLead360TimelineDrawerV730|openFranchiseLead360V854|window\.confirm\(/.test(eng)
    && !/window\.confirm\('Cancel/.test(tasks) && /__v12144Modal = true/.test(eng));
  check('175.A7 Digital fee receipt stays paused: the Fee panel never links to /receipts/render, /receipts/generate or /verify-receipt',
    !/receipts\/render|receipts\/generate|verify-receipt/.test(eng) && /paused by CMD \(HTTP 403\)/.test(eng));
  check('175.A8 Phone separation + leaks: student/lead messages use Retail 9.105.106.105 only; 0 franchise 74138 lines, 0 SCERT- / 7413873777',
    /9\.105\.106\.105/.test(eng) && !/74138/.test(eng) && !/SCERT-|7413873777/.test(eng + cockpit + tasks + css));
  check('175.A9 Writes reuse the existing guarded endpoints (desk update, tasks, tickets, approvals, partner meetings) — no new write API',
    ['/api/v80/student-desks/update', '/api/v12144b/tasks', '/api/v1219/tickets', '/api/v12144/approvals/batch-approve', '/api/v12130/partners/meetings'].every((u) => eng.includes(u)));
  check('175.A10 Role-scoped action pills: Franchise logins never get the 💳 Fee pill on student rows; Leads/Franchise get 📞 💬 📅 ▾',
    /isFranchiseTeam/.test(eng) && /data-qa-outcome=/.test(cockpit) && /data-qa-open=/.test(cockpit) && /data-qa-call=/.test(cockpit) && /data-qa-wa=/.test(cockpit));
  check('175.A11 Tasks hub: 🎫 Tickets tab, unified Approvals rows, inline task box (no side panel), inline 2-step cancel',
    /TICKETS: '🎫 Tickets'/.test(tasks) && /async function renderTickets/.test(tasks) && /data-smyk156-kind="approval"/.test(tasks) && /__renderTask/.test(tasks) && !/<div data-panel style=/.test(tasks) && /data-armed/.test(tasks));
}

// ------------------------------------------------------------------------------------------------ B. server
function fakeApp() {
  const routes = {};
  const app = { use() {}, set() {}, enable() {}, disable() {} };
  for (const m of ['get', 'post', 'patch', 'put', 'delete', 'all']) app[m] = (p, ...h) => { routes[m.toUpperCase() + ' ' + p] = h[h.length - 1]; };
  return { app, routes };
}
function mockRes() {
  const r = { code: 200, body: null, headers: {} };
  r.status = (c) => { r.code = c; return r; };
  r.json = (b) => { r.body = b; return r; };
  r.send = (b) => { r.body = b; return r; };
  r.setHeader = (k, v) => { r.headers[k] = v; };
  r.set = r.setHeader; r.headersSent = false;
  return r;
}
async function serverChecks() {
  console.log('\n[B] Server (fake pool, no network)');
  process.env.DISABLE_BG_WORKERS = '1';
  const v700 = require(path.join(SERVER, 'samyak_v700_apple_os_engine'));
  const emptyPool = { query: async () => ({ rows: [] }), connect: async () => ({ query: async () => ({ rows: [] }), release() {} }) };

  // B1 cash/ssot
  let d1 = '';
  let ok1 = false;
  try {
    const { app, routes } = fakeApp();
    require(path.join(SERVER, 'samyak_v12132_cash_ssot_forms_audit_engine')).mountSamyakV12132CashSsotAndFormsRoutes(app, { getPool: () => emptyPool, samyakV700: v700 });
    const h = routes['GET /api/v12132/cash/ssot'];
    const anon = mockRes(); await h({ query: {}, headers: {}, body: {} }, anon);
    const signed = mockRes(); await Promise.race([h({ query: {}, headers: { 'x-samyak-user': CMD_EMAIL }, body: {}, samyakVerifiedEmail: CMD_EMAIL }, signed), sleep(15000)]);
    ok1 = anon.code === 401 && anon.body && anon.body.code === 'AUTH_REQUIRED_V12156' && !('branches' in (anon.body || {})) && signed.code === 200 && signed.body && signed.body.ok === true;
    d1 = JSON.stringify({ anon: anon.code, anonKeys: Object.keys(anon.body || {}), signed: signed.code, signedOk: signed.body && signed.body.ok });
  } catch (e) { d1 = e.stack || e.message; }
  check('175.B1 /api/v12132/cash/ssot → 401 signed-out (no cash keys) · 200 signed-in', ok1, d1);

  // B2 coach/me
  let d2 = '';
  let ok2 = false;
  try {
    const { app, routes } = fakeApp();
    const timeoutErr = () => { const e = new Error('timeout exceeded when trying to connect'); return e; };
    let mode = 'timeout';
    const pool = {
      query: async (sql) => {
        if (/v12148-ready/.test(sql)) return { rows: [{ ok: true }] };
        if (mode === 'timeout') throw timeoutErr();
        return { rows: [] };
      },
      connect: async () => { throw timeoutErr(); }
    };
    require(path.join(SERVER, 'samyak_v12148_desk_intel_engine')).mountV12148DeskIntelRoutes(app, { getPool: () => pool, samyakV700: v700 });
    const h = routes['GET /api/v12148/coach/me'];
    const who = IDENTITIES.COUNSELOR || CMD_EMAIL;
    const req = () => ({ query: { desk: 'DUE' }, headers: { 'x-samyak-user': who }, body: {}, samyakVerifiedEmail: who, method: 'GET', path: '/api/v12148/coach/me' });
    const r1 = mockRes(); await h(req(), r1);
    mode = 'empty';
    const r2 = mockRes(); await h(req(), r2);
    const anon = mockRes(); await h({ query: {}, headers: {}, body: {}, method: 'GET', path: '/api/v12148/coach/me' }, anon);
    ok2 = r1.code === 200 && r1.body && r1.body.ok === true && r1.body.coach && r2.code === 200 && r2.body && r2.body.ok === true && r2.body.coach && anon.code === 401;
    d2 = JSON.stringify({ timeout: r1.code, warming: r1.body && r1.body.warming, empty: r2.code, emptyCoach: Boolean(r2.body && r2.body.coach), anon: anon.code });
  } catch (e) { d2 = e.stack || e.message; }
  check('175.B2 /api/v12148/coach/me → 200 on cold-start pool timeout and on an empty dataset (never 500); 401 signed-out', ok2, d2);
}

// ------------------------------------------------------------------------------------------------ C. headless
async function waitReady(p) {
  for (let i = 0; i < 80; i++) {
    await sleep(400);
    const ok = await p.ev(`Boolean(window.navV700 && window.STATE && STATE.bootstrap && document.documentElement.hasAttribute('data-smyk-shell-ready') && document.getElementById('smyk700AppleHeader') && window.SamyakRowsV12156)`);
    if (ok) { await sleep(1500); return true; }
  }
  return false;
}
const PROBE = `window.__g175 = {
  vis(el) { if (!el) return false; const cs = getComputedStyle(el); const r = el.getBoundingClientRect(); return cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && r.height > 0; },
  rows() { const st = document.getElementById('smyk700AppleOsStage'); return Array.from(st.querySelectorAll('[data-smyk156-row], #smyk12146Cockpit .s46-r:not(.s46-hdr)')).filter((r) => this.vis(r)); },
  bands() { const ids = ['smyk700AppleHeader', 'smyk1110BansuriBar', 'smyk12155Band3']; const out = ids.map((id) => { const el = document.getElementById(id); if (!el) return ''; const r = el.getBoundingClientRect(); return id + ':' + Math.round(r.top) + ',' + Math.round(r.left) + ',' + Math.round(r.width) + ',' + Math.round(r.height); });
    const bar = document.querySelector('[data-smyk12155-band3="1"]'); if (bar) { const r = bar.getBoundingClientRect(); out.push('bar:' + Math.round(r.top) + ',' + Math.round(r.left) + ',' + Math.round(r.width) + ',' + Math.round(r.height)); } return out.join('|'); },
  stuBox() { return Array.from(document.querySelectorAll('[data-smyk156-box="student"]')).find((b) => this.vis(b)) || null; },
  dialogs() { return document.querySelectorAll('[role="dialog"]:not([hidden]), .modal.open, #smyk12144Stu360, #smyk12130Partner360Modal, .smyk12144-modal').length; }
};`;
async function trustedClickAt(p, pt) { for (const type of ['mousePressed', 'mouseReleased']) await p.send('Input.dispatchMouseEvent', { type, x: pt.x, y: pt.y, button: 'left', clickCount: 1 }); }

async function openList(p, spec) {
  const t0 = Date.now();
  if (spec.hubTab) {
    await p.ev(`Promise.resolve(window.navV700('TASKS')).catch(() => null)`);
    for (let i = 0; i < 40; i++) { if (await p.ev(`Boolean(document.querySelector('#smyk700AppleOsStage [data-tab="${spec.hubTab}"]'))`)) break; await sleep(50); }
    await p.ev(`(() => { const b = document.querySelector('#smyk700AppleOsStage [data-tab="${spec.hubTab}"]'); b && b.click(); })()`);
  } else {
    await p.ev(`Promise.resolve(window.navV700(${JSON.stringify(spec.tab)}${spec.sub ? ',' + JSON.stringify(spec.sub) : ''})).catch(() => null)`);
  }
  if (spec.older) {
    for (let i = 0; i < 60; i++) { if (await p.ev(`Boolean(document.querySelector('#smyk12146Cockpit [data-legacyimports]'))`)) break; await sleep(50); }
    await p.ev(`(() => { const b = document.querySelector('#smyk12146Cockpit [data-legacyimports]'); b && b.click(); })()`);
    for (let i = 0; i < 120; i++) { if (await p.ev(`(() => { const b = document.querySelector('#smyk12146Cockpit [data-legacyimports]'); return Boolean(b && /Back to Students/.test(b.textContent)); })()`)) break; await sleep(25); }
  }
  let n = 0;
  let ms = 0;
  for (let i = 0; i < 120; i++) {
    n = await p.ev(`window.__g175.rows().filter((r) => r.querySelector('.smyk156-acts, .s46-qa button')).length`);
    if (n > 0) { ms = Date.now() - t0; break; }
    await sleep(25);
  }
  const nav = await p.ev(`String(window.STATE.activeTab)`);
  return { n, ms: n ? ms : null, activeTab: nav };
}

async function expandFirst(p) {
  const before = await p.ev('window.__g175.bands()');
  const pt = await p.ev(`(() => { const row = window.__g175.rows()[0]; if (!row) return null; row.scrollIntoView({ block: 'center' });
    const cell = Array.from(row.children).find((c) => window.__g175.vis(c) && !c.querySelector('button, input, select, a, textarea') && !c.matches('button, input, select, a')) || row;
    const r = cell.getBoundingClientRect(); window.__g175.row = row; return { x: Math.round(r.left + Math.min(12, r.width / 2)), y: Math.round(r.top + r.height / 2) }; })()`);
  if (!pt) return { ok: false, why: 'no row' };
  const midBands = await p.ev('window.__g175.bands()');
  const t0 = Date.now();
  await trustedClickAt(p, pt);
  let res = null;
  for (let i = 0; i < 80; i++) {
    await sleep(25);
    res = await p.ev(`(() => { const st = document.getElementById('smyk700AppleOsStage'); const row = window.__g175.row.isConnected ? window.__g175.row : st.querySelector('#smyk12146Cockpit .s46-r.open');
      if (!row) return null; const x = row.nextElementSibling; if (!x || !x.matches('[data-smyk156-x], .s46-x')) return null;
      const body = x.matches('tr') ? x.querySelector('.smyk156-x') : x; const txt = (body.innerText || '');
      if (txt.length < 40 || /^\\s*(⏳|🔎 Loading)/.test(txt) || /Loading (Student 360|till-date|360)/.test(txt)) return null;
      const rr = row.getBoundingClientRect(); const xr = x.getBoundingClientRect();
      return { gap: Math.round(xr.top - rr.bottom), samebox: row.classList.contains('open') || row.classList.contains('smyk156-open'), box: (body.querySelector('[data-smyk156-box]') || { getAttribute: () => 'cockpit-lead' }).getAttribute('data-smyk156-box'), stepper: Boolean(body.querySelector('[data-smyk156-stepper]')), actions: body.querySelectorAll('button').length }; })()`);
    if (res) break;
  }
  const ms = Date.now() - t0;
  const after = await p.ev('window.__g175.bands()');
  const dialogs = await p.ev('window.__g175.dialogs()');
  return Object.assign({ ok: Boolean(res), ms, dialogs, bandsStable: midBands === after, bandsBefore: before === midBands }, res || {});
}

async function auditRole(base, who, deep) {
  const email = IDENTITIES[who];
  if (!email) { check(`${who}: seeded identity available`, false); return; }
  await fetch(base + '/__harness/identity', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, displayName: who === 'CMD' ? 'Manish Mittal' : who }) });
  await fetch(base + '/__harness/notes', { method: 'DELETE' });
  const p = await openPage({ width: 1440, height: 900 });
  try {
    await p.navigate(base + '/');
    const ready = await waitReady(p);
    check(`${who}: portal shell + inline-rows engine ready`, ready);
    if (!ready) return;
    await p.ev(PROBE);
    const LISTS = [
      { key: 'Leads · All Student Leads / Calling Queue / Follow-Ups', tab: 'LEADS' },
      { key: 'Franchise · B2B Leads / Follow-Ups / Pipeline', tab: 'FRANCHISE' },
      { key: 'Students · Student 360°', tab: 'STUDENTS', sub: 'DIRECTORY', student: true },
      { key: 'Students · Older certificate records', tab: 'STUDENTS', sub: 'DIRECTORY', older: true, student: true },
      { key: 'Students · Counselor Desk', tab: 'STUDENTS', sub: 'COUNSELOR_DESK', student: true },
      { key: 'Students · Due Team Desk', tab: 'STUDENTS', sub: 'DUE_DESK', student: true },
      { key: 'Students · Fees & Receipts', tab: 'STUDENTS', sub: 'CASH_HISAB', student: true },
      { key: 'Students · Attendance & Batches', tab: 'STUDENTS', sub: 'ATTENDANCE_QA', student: true },
      { key: 'Students · Certificates & Placements', tab: 'STUDENTS', sub: 'CERTIFICATES', student: true },
      { key: 'Partners · Directory / Partner 360°', tab: 'PARTNERS' },
      { key: 'Tasks', tab: 'TASKS', hubTab: 'MY_TASKS' },
      { key: 'Tickets', tab: 'TASKS', hubTab: 'TICKETS' },
      { key: 'Approvals', tab: 'TASKS', hubTab: 'APPROVALS' }
    ];
    // Role access exactly as the shell grants it: Top-Bar pills ∪ role-scoped Menu ▾ tiles.
    const allowedTabs = await p.ev(`Array.from(new Set(Array.from(document.querySelectorAll('#smyk700TopNavBar [data-tab]')).map((b) => String(b.getAttribute('data-tab') || '').toUpperCase())
      .concat((Array.isArray(window.__SMYK_MENU_ITEMS_V12153) ? window.__SMYK_MENU_ITEMS_V12153 : []).map((m) => String((m && m.id) || '').toUpperCase()))))`);
    const results = [];
    for (const L of LISTS) {
      if (!allowedTabs.includes(L.tab)) { results.push({ key: L.key, skipped: 'role-scoped (not in this role\'s Top-Bar / Menu)' }); continue; }
      const o = await openList(p, L);
      if (o.activeTab !== L.tab) { results.push({ key: L.key, skipped: 'role-scoped (tab not available)' }); continue; }
      if (!o.n && await p.ev(`/Restricted|not available to your role/i.test((document.querySelector('#smyk700AppleOsStage .smyk1137-view-panel[data-v12111-active="1"]') || document.body).innerText.slice(0, 400))`)) { results.push({ key: L.key, skipped: 'role-scoped (module restricted for this role)' }); continue; }
      if (!o.n) { results.push({ key: L.key, n: 0 }); continue; }
      const last = await p.ev(`window.__g175.rows().slice(0, 5).every((r) => { const kids = Array.from(r.children).filter((c) => window.__g175.vis(c)); const lastKid = kids[kids.length - 1]; const b = lastKid && lastKid.getBoundingClientRect(); const rb = r.getBoundingClientRect();
        return lastKid && lastKid.querySelector('.smyk156-chev, [data-qa-open]') && b.right >= rb.right - 40; })`);
      const ex = await expandFirst(p);
      results.push({ key: L.key, n: o.n, ms: o.ms, last, ex });
      if (L.student && deep && L.sub === 'COUNSELOR_DESK' && ex.ok) {
        // Students inline box content + inline follow-up save (rolled back after).
        const content = await p.ev(`(() => { const b = window.__g175.stuBox(); if (!b) return null; const steps = Array.from(b.querySelectorAll('[data-smyk156-stepper] .smyk156-step .l')).map((s) => s.textContent);
          return { steps, ledger: /Paid/.test((b.querySelector('[data-smyk156-sec="ledger"]') || {}).innerText || '') && /Balance Due/.test((b.querySelector('[data-smyk156-sec="ledger"]') || {}).innerText || ''), receipts: b.querySelectorAll('.smyk156-rcpt').length,
            linked: /RS-CIT|Enquiry/.test((b.querySelector('[data-smyk156-sec="linked"]') || {}).innerText || ''), upsell: b.querySelectorAll('[data-upsell]').length, timeline: b.querySelectorAll('[data-smyk156-tl] .smyk156-li').length,
            bar: Array.from(b.querySelectorAll('[data-smyk156-bar] button')).map((x) => x.textContent.trim()) }; })()`);
        check(`${who}: Students inline box — 7-step Journey Stepper (Enquiry → … → Placement / Alumni), fee ledger + receipts, same-mobile linked records + upsell, timeline, 7 inline actions`,
          content && content.steps.join('>') === 'Enquiry>Admission>Receipts>Batch & Attendance>Branch Verified>Certificate>Placement / Alumni' && content.ledger && content.receipts > 0 && content.linked && content.upsell > 0 && content.timeline > 0 && content.bar.length === 7,
          JSON.stringify(content));
        await p.ev(`(() => { const b = window.__g175.stuBox(); b.querySelector('[data-smyk156-open="followup"]').click();
          b.querySelector('[data-fu-date]').value = '2026-12-24'; b.querySelector('[data-fu-note]').value = 'Gate 175 inline follow-up note'; b.querySelector('[data-fu-ptp]').value = '2500'; b.querySelector('[data-fu-save]').click(); })()`);
        await sleep(600);
        const saved = await p.ev(`(() => { const x = window.__g175.stuBox().closest('.smyk156-x'); return { flag: x.getAttribute('data-smyk156-saved'), out: (x.querySelector('[data-fu-out]') || {}).textContent || '', top: ((x.querySelector('[data-smyk156-tl] .smyk156-li') || {}).textContent || '') }; })()`);
        const notes = await (await fetch(base + '/__harness/notes')).json();
        const n0 = notes.notes || [];
        const rb = await (await fetch(base + '/__harness/notes', { method: 'DELETE' })).json();
        const after = await (await fetch(base + '/__harness/notes')).json();
        check(`${who}: inline follow-up note saves in place via /api/v80/student-desks/update (COUNSELOR, followUpDate + PTP note) and appears at the top of the timeline; rolled back cleanly`,
          saved.flag === 'FOLLOW-UP' && /Saved/.test(saved.out) && /Gate 175 inline follow-up note/.test(saved.top) && n0.length === 1 && n0[0].desk === 'COUNSELOR' && n0[0].updates && n0[0].updates.followUpDate === '2026-12-24' && /PTP ₹2,500/.test(n0[0].updates.comments || '') && rb.rolledBack === 1 && (after.notes || []).length === 0,
          JSON.stringify({ saved, n0, rb }));
        // Row-level quick action expands the row with that action's inline form focused (no popup).
        const qa = await p.ev(`(async () => { const row = window.__g175.rows()[1]; const b = row && row.querySelector('[data-smyk156-act="fee"]'); if (!b) return { none: true }; b.click(); await new Promise((r) => setTimeout(r, 300));
          const x = row.nextElementSibling; const panel = x && x.querySelector('[data-smyk156-panel="fee"]'); return { open: row.classList.contains('smyk156-open'), panelShown: Boolean(panel && !panel.hidden), dialogs: window.__g175.dialogs() }; })()`);
        check(`${who}: trailing 💳 Fee pill expands that row with the Fee panel open inline (0 dialogs)`, qa && qa.open && qa.panelShown && qa.dialogs === 0, JSON.stringify(qa));
      }
      if (L.key === 'Partners · Directory / Partner 360°' && ex.ok) {
        const pc = await p.ev(`(() => { const b = (Array.from(document.querySelectorAll('[data-smyk156-box="partner"]')).find((b) => window.__g175.vis(b)) || null); return b ? { secs: Array.from(b.querySelectorAll('[data-smyk156-sec]')).map((s) => s.getAttribute('data-smyk156-sec')), bar: b.querySelectorAll('[data-smyk156-bar] button').length, slab: /11%/.test(b.innerText) } : null; })()`);
        check(`${who}: Partner inline box — health stepper, snapshot / funnel / fee-dues-cert / royalty (slab) sections, 5 inline actions incl. Open Full Partner 360° Tab`, pc && ['snapshot', 'funnel', 'health', 'royalty'].every((k) => pc.secs.includes(k)) && pc.bar === 5 && pc.slab, JSON.stringify(pc));
      }
    }
    const bad = results.filter((r) => !r.skipped && !(r.n > 0 && r.ms != null && r.ms < 750 && r.last && r.ex && r.ex.ok && r.ex.dialogs === 0 && r.ex.gap >= -2 && r.ex.gap <= 2 && r.ex.samebox && r.ex.bandsStable && r.ex.ms < 750));
    const done = results.filter((r) => !r.skipped);
    console.log('     ' + who + ' lists: ' + done.map((r) => `${r.key.split(' · ').slice(-1)[0]}=${r.n}r/${r.ms}ms/x${r.ex && r.ex.ms}ms/${r.ex && r.ex.box}`).join(' | '));
    if (results.some((r) => r.skipped)) console.log('     ' + who + ' role-scoped skips: ' + results.filter((r) => r.skipped).map((r) => r.key).join(', '));
    check(`${who}: every reachable list renders collapsed rows with basics + trailing Actions (last column) in < 750 ms`, done.length > 0 && done.every((r) => r.n > 0 && r.ms < 750 && r.last), JSON.stringify(done.filter((r) => !(r.n > 0 && r.ms < 750 && r.last))).slice(0, 600));
    check(`${who}: row click expands the 360° + inline actions directly below inside the same box (gap 0 px), 0 modal / dialog elements`, done.length > 0 && done.every((r) => r.ex && r.ex.ok && r.ex.dialogs === 0 && Math.abs(r.ex.gap) <= 2 && r.ex.samebox), JSON.stringify(done.filter((r) => !(r.ex && r.ex.ok && r.ex.dialogs === 0 && Math.abs(r.ex.gap) <= 2 && r.ex.samebox))).slice(0, 600));
    check(`${who}: Top-Bar + sub-tab bar are pixel-stable on every row click (getBoundingClientRect delta = 0)`, done.length > 0 && done.every((r) => r.ex && r.ex.bandsStable), JSON.stringify(done.filter((r) => !(r.ex && r.ex.bandsStable)).map((r) => r.key)));
    check(`${who}: lists reachable for this role: ${done.length}`, bad.length === 0 && done.length >= (who === 'CMD' ? 13 : who === 'COUNSELOR' ? 6 : 1), JSON.stringify(bad).slice(0, 400));
    if (who === 'FRANCHISE') {
      const leak = await p.ev(`(() => ({ stuRows: document.querySelectorAll('[data-smyk156-kind="student"]').length, feePills: document.querySelectorAll('[data-smyk156-act="fee"], [data-sqa="fee"]').length, students: ${JSON.stringify(allowedTabs)}.includes('STUDENTS') || ${JSON.stringify(allowedTabs)}.includes('ACCOUNTS') }))()`);
      check('FRANCHISE: 0 Student rows / 💳 Fee pills / Students or Accounts tab for this role (2-way RBAC firewall)', leak.stuRows === 0 && leak.feePills === 0 && !leak.students, JSON.stringify(leak));
    }
    if (deep) {
      // Student 360° from any non-row entry point renders INLINE at the top of the page (never the old modal).
      await p.ev(`Promise.resolve(window.navV700('HOME')).catch(() => null)`);
      await sleep(900);
      await p.ev(`window.openStudent360DrawerV830('2612-10003')`);
      await sleep(700);
      const s360 = await p.ev(`({ inline: Boolean(document.querySelector('#smyk156Stu360Inline [data-smyk156-box="student"]')), dialogs: window.__g175.dialogs(), v12144: Boolean(window.openStudent360DrawerV830 && window.openStudent360DrawerV830.__v12156) })`);
      check(`${who}: window.openStudent360DrawerV830 (Kanha / search / forms) renders the Student 360° inline — 0 modals`, s360.inline && s360.dialogs === 0 && s360.v12144, JSON.stringify(s360));
    }
    check(`${who}: 0 console / page errors across the audit`, p.errors.length === 0, p.errors.join(' || '));
  } finally { await p.close(); }
}

async function main() {
  staticChecks();
  await serverChecks();
  if (!findChrome()) { check('Chrome available for the headless audit', false); return; }
  console.log('\n[C] Headless Chrome 1440×900 — CMD · Counselor · Franchise');
  const port = 18175;
  const srv = spawn(process.execPath, [path.join(__dirname, 'helpers', 'ui_harness_server_v12153.js'), PORTAL, String(port)], { stdio: ['ignore', 'pipe', 'pipe'], env: Object.assign({}, process.env, { UI_HARNESS_FIXTURES_V12156: '1' }) });
  let out = '';
  srv.stdout.on('data', (d) => { out += d; });
  srv.stderr.on('data', (d) => { out += d; });
  for (let i = 0; i < 120 && !/UI_HARNESS_READY/.test(out); i++) await sleep(250);
  if (!/UI_HARNESS_READY/.test(out)) { check('UI harness server started', false, out.slice(-400)); srv.kill('SIGKILL'); return; }
  const base = `http://127.0.0.1:${port}`;
  try {
    await auditRole(base, 'CMD', true);
    await auditRole(base, 'COUNSELOR', false);
    await auditRole(base, 'FRANCHISE', false);
  } finally { srv.kill('SIGKILL'); }
}

main().catch((e) => { fail++; failures.push('crash: ' + e.message); console.log('  ❌ crash: ' + (e.stack || e.message)); }).finally(() => {
  console.log(`\nGate 175 — Universal inline rows + security/CI fixes: ${pass} passed, ${fail} failed`);
  if (fail) { console.log('FAILED: ' + failures.join(' | ')); process.exitCode = 1; }
  setTimeout(() => process.exit(process.exitCode || 0), 200);
});
