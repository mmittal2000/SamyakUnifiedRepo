#!/usr/bin/env node
/*
 * Samyak One Portal — Full-Portal UI/UX & Form-Validation Robot (v12.1.68, Gate 187).
 *
 * Headless Chrome (playwright-core + the installed Google Chrome) walks the portal like a person and fails on:
 *   1. navigation: every sidebar module + sub-tabs, Back, Ctrl+K jump, both layouts (Pro sidebar / Classic top bar),
 *      1440×900 and 1280×800; exactly one active item, no stuck states, no sub-tab bar left over from another module;
 *   2. geometry: overlapping buttons / pills / card text, duplicate "More" pills, right-edge clipping, unreadable contrast
 *      (< 3:1) in all three themes;
 *   3. popups (Ask Kanha, WhatsApp 10777, Filter Drawer, My Progress, Pulse, Audit Verdict): never close by themselves
 *      on click / type / scroll inside or on background refresh; always close on outside click and Esc (Kanha audio
 *      stops at once);
 *   4. filters: every select in Leads / Students / Franchise / Partners / Tasks / Accounts / HR / Hiring and the right
 *      Filter Drawer has real options; Apply changes the rows, Clear All restores them;
 *   5. forms: every operational form opens unclipped with live dropdowns (courses, expense heads, bank accounts,
 *      branches without cross-world bleed), required markers and pre-submit guidance;
 *   6. rendered numbers agree across screens; no system words, raw codes, raw branch codes, console errors,
 *      uncaught exceptions or unexpected 4xx / 5xx;
 *   7. nine roles signed in as themselves (not View-As only): every lock holds;
 * and writes a one-page Pass / Fail scorecard (Markdown + HTML + JSON) with failure screenshots.
 *
 * SAFETY: the robot never writes. Every non-GET /api call is answered locally ({"ok":true,"robotBlocked":true}) and never
 * reaches the server; requests to other origins are aborted. Secrets come from the environment only and are never printed.
 *
 * Usage:
 *   node portal/tests/samyak_full_ux_robot.js --base http://127.0.0.1:8090            # full run (local server, loopback sessions)
 *   node portal/tests/samyak_full_ux_robot.js --base https://<tag>---samyak-portal-v3-…run.app   # signed-out sweep
 *     env SAMYAK_UX_ROBOT_ORIGIN_KEY   origin key for *.run.app (sent to that origin only)
 *     env SAMYAK_UX_ROBOT_COOKIE       optional: a CMD-provided session cookie value for a signed-in remote walk
 *   flags: --quick (CMD walk + roles, no matrix)  --roles cmd,monika,…  --out <dir>  --json  --headed
 * Exit code 0 = GREEN, 1 = findings, 2 = robot could not run.
 */
'use strict';

const fs = require('fs');
const path = require('path');

// ------------------------------------------------------------------------------------------------ args / config ----
const ARGV = process.argv.slice(2);
function arg(name, dflt) { const i = ARGV.indexOf('--' + name); if (i < 0) return dflt; const v = ARGV[i + 1]; return v && !v.startsWith('--') ? v : true; }
const BASE = String(arg('base', 'http://127.0.0.1:8090')).replace(/\/+$/, '');
const ORIGIN = new URL(BASE).origin;
const IS_LOCAL = /^(127\.0\.0\.1|localhost)$/.test(new URL(BASE).hostname);
const QUICK = Boolean(arg('quick', false));
const HEADED = Boolean(arg('headed', false));
const OUT = path.resolve(String(arg('out', path.join(__dirname, 'ux-robot-out', new Date().toISOString().replace(/[:.]/g, '-')))));
const ORIGIN_KEY = String(process.env.SAMYAK_UX_ROBOT_ORIGIN_KEY || '');
// Direct API requests bypass the page route, so the origin key (remote *.run.app only) is added here too.
const keyHeaders = (extra) => Object.assign({}, extra || {}, ORIGIN_KEY && !IS_LOCAL ? { 'x-samyak-origin-key': ORIGIN_KEY } : {});
const REMOTE_COOKIE = String(process.env.SAMYAK_UX_ROBOT_COOKIE || '');
const ROLE_FILTER = arg('roles', '') ? String(arg('roles')).split(',').map((s) => s.trim().toLowerCase()) : null;
const VER = 'v12.1.71';

const THEMES = ['executive', 'glass', 'vibrant'];
const VIEWPORTS = [{ width: 1440, height: 900 }, { width: 1280, height: 800 }];
const MOBILE_VIEWPORT = { width: 390, height: 844 }; // v12.1.69
const FILTER_MODULES = ['LEADS', 'STUDENTS', 'FRANCHISE', 'PARTNERS', 'TASKS', 'ACCOUNTS', 'HR', 'HIRING'];
const MATRIX_MODULES = ['HOME', 'LEADS', 'STUDENTS', 'ACCOUNTS', 'HR'];
// Words a member of staff should never read (Bible §2.40 plain-words rule).
const JARGON_RE = /\b(PostgreSQL|Postgres|DOM cap|SSOT|Cloud Run|v\d{1,2}\.\d{1,3}(?:\.\d{1,3})?)\b|\bPG\b(?![\s-]*(?:DCA|Diploma|DGM|course))/;
const RAW_ENUM_RE = /\b[A-Z]{2,}(?:_[A-Z0-9]{2,}){1,}\b/g;
// Codes that are fine to show (form ids typed by staff, payment modes, enrolment prefixes …).
const RAW_ENUM_ALLOW = new Set(['UPI_QR', 'CMD_ONLY', 'N_A']);

function red(s) { return String(s == null ? '' : s).replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}/g, '<email>'); }
function now() { return Date.now(); }
function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

// ------------------------------------------------------------------------------------------------ findings ----
const findings = [];
const checks = { total: 0, passed: 0 };
const sections = {};
function sectionOf(id) { if (!sections[id]) sections[id] = { pass: 0, fail: 0, warn: 0 }; return sections[id]; }
function pass(section) { checks.total++; checks.passed++; sectionOf(section).pass++; }
function fail(section, where, what, extra) {
  checks.total++; sectionOf(section).fail++;
  findings.push({ level: 'FAIL', section, where: red(where), what: red(what), extra: extra ? red(JSON.stringify(extra)).slice(0, 600) : '' });
}
function warn(section, where, what, extra) {
  sectionOf(section).warn++;
  findings.push({ level: 'WARN', section, where: red(where), what: red(what), extra: extra ? red(JSON.stringify(extra)).slice(0, 600) : '' });
}
function check(section, cond, where, what, extra) { if (cond) pass(section); else fail(section, where, what, extra); return Boolean(cond); }

// ------------------------------------------------------------------------------------------------ identities ----
function loadIdentities() {
  const server = path.join(__dirname, '..', 'server');
  const ids = {};
  try { ids.cmd = require(path.join(server, 'samyak_v12163_branch_master.js')).cmdEmailV12163(); } catch (_e) { /* local only */ }
  let named = {};
  try { named = require(path.join(server, 'samyak_v12144_mega_release_engine.js')).loadNamedEmailsV12144({}); } catch (_e) { named = {}; }
  const first = (k) => (named[k] && named[k][0]) || '';
  Object.assign(ids, { monika: first('MONIKA'), meghna: first('MEGHNA'), shankar: first('SHANKAR'), rakesh: first('RAKESH'), girish: first('GIRISH'), priyanka: first('PRIYANKA') });
  // Franchise BDMs, Partner (Arpita's JV) — the same lists the server uses.
  ids.dev = 'rathoredev136@gmail.com';
  ids.komal = 'komalrathore@gmail.com';
  ids.karan = 'karansin6563@gmail.com';
  ids.arpita = 'arpitakotawala@gmail.com';
  if (process.env.SAMYAK_UX_ROBOT_COUNSELOR) ids.counselor = process.env.SAMYAK_UX_ROBOT_COUNSELOR;
  if (process.env.SAMYAK_UX_ROBOT_FACULTY) ids.faculty = process.env.SAMYAK_UX_ROBOT_FACULTY;
  return ids;
}
async function pickStaffFromDb(ids) {
  if (ids.counselor && ids.faculty) return ids;
  const url = process.env.DATABASE_URL || process.env.SAMYAK_UX_ROBOT_DATABASE_URL;
  if (!url) return ids;
  try {
    const { Pool } = require(path.join(__dirname, '..', 'node_modules', 'pg'));
    const p = new Pool({ connectionString: url, max: 1 });
    const r = await p.query(`SELECT role, LOWER(email) AS email FROM staff_users
      WHERE is_active AND role IN ('Counselor','Faculty') AND COALESCE(branch_code,'') NOT IN ('', 'ALL') AND email LIKE '%@%'
      ORDER BY role, updated_at DESC NULLS LAST`);
    await p.end();
    for (const row of r.rows) {
      if (row.role === 'Counselor' && !ids.counselor && row.email !== ids.cmd) ids.counselor = row.email;
      if (row.role === 'Faculty' && !ids.faculty && row.email !== ids.cmd) ids.faculty = row.email;
    }
  } catch (_e) { /* optional */ }
  return ids;
}

// Expected locks per role (all GET; the robot never writes).
const ROLE_PLAN = [
  { key: 'cmd', label: 'CMD', sidebarMust: ['HOME', 'LEADS', 'STUDENTS', 'ACCOUNTS', 'HR', 'MM_PERSONAL'], api: [['/api/v12167/snapshot', 200]] },
  { key: 'monika', label: 'Sub-Admin (Monika)', sidebarMust: ['HOME', 'STUDENTS', 'OPERATIONS'], sidebarNever: ['MM_PERSONAL'], api: [['/api/v12168/inventory/access', 200], ['/api/v12145/pulse/admin/payroll?ym=2026-12', 403], ['/api/v12169/studio/agents', 200], ['/api/v12169/hiring/tasks', 200]] },
  { key: 'meghna', label: 'Sub-Admin (Meghna)', sidebarMust: ['HOME', 'STUDENTS', 'OPERATIONS'], sidebarNever: ['MM_PERSONAL'], api: [['/api/v12168/inventory/access', 200]] },
  { key: 'shankar', label: 'Accounts (Shankar)', sidebarMust: ['HOME', 'ACCOUNTS'], sidebarNever: ['MM_PERSONAL'], api: [] },
  { key: 'rakesh', label: 'HR (Rakesh)', sidebarMust: ['HOME', 'OPERATIONS'], sidebarNever: ['MM_PERSONAL'], api: [['/api/v12168/inventory/access', 200]] },
  { key: 'dev', label: 'Franchise BDM (Dev)', sidebarMust: ['FRANCHISE'], sidebarNever: ['MM_PERSONAL', 'ACCOUNTS'], api: [] },
  { key: 'priyanka', label: 'Partner Support (Priyanka)', sidebarNever: ['MM_PERSONAL'], api: [['/api/v12145/pulse/admin/payroll?ym=2026-12', 403], ['/api/v12169/partner-support/queue', 200]] },
  { key: 'counselor', label: 'Counselor', sidebarMust: ['HOME', 'LEADS', 'STUDENTS'], sidebarNever: ['MM_PERSONAL', 'ACCOUNTS', 'HR', 'FRANCHISE'], api: [['/api/v12168/inventory/access', 403], ['/api/v12169/hiring/tasks', 403], ['/api/v12169/partner-support/queue', 403]] },
  { key: 'faculty', label: 'Faculty', sidebarNever: ['MM_PERSONAL', 'ACCOUNTS', 'FRANCHISE'], api: [] },
  { key: 'arpita', label: 'Partner (Arpita JV)', sidebarNever: ['MM_PERSONAL', 'ACCOUNTS', 'HR', 'VOICE_AI'], api: [['/api/v12168/inventory/access', 403], ['/api/v12169/studio/agents', 403]] }
];
// The private 👑 MM vault: CMD owns it; the ACL gives Shankar / Rakesh (and Zahid) the Assets sub-tab only; everyone else 403.
const VAULT_PROBE = '/api/v970/mm/bootstrap';
const VAULT_ASSETS_ONLY = new Set(['shankar', 'rakesh']);

// ------------------------------------------------------------------------------------------------ browser ----
function loadPlaywright() {
  const tries = [path.join(__dirname, '..', 'node_modules', 'playwright-core'), 'playwright-core', 'playwright'];
  for (const t of tries) { try { return require(t); } catch (_e) { /* next */ } }
  throw new Error('playwright-core is not installed (cd portal && npm install --save-dev playwright-core)');
}

async function newContext(browser, viewport) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, locale: 'en-IN', timezoneId: 'Asia/Kolkata' });
  ctx.__blocked = [];
  await ctx.route('**/*', (route) => {
    const req = route.request();
    let u; try { u = new URL(req.url()); } catch (_e) { return route.abort(); }
    if (u.protocol === 'data:' || u.protocol === 'blob:') return route.continue();
    if (u.origin !== ORIGIN) return route.abort(); // third parties: never (and never with our headers)
    const headers = Object.assign({}, req.headers());
    if (ORIGIN_KEY && !IS_LOCAL) headers['x-samyak-origin-key'] = ORIGIN_KEY;
    if (req.method() !== 'GET' && req.method() !== 'HEAD' && u.pathname.startsWith('/api/') && u.pathname !== '/api/auth/gate-session') {
      ctx.__blocked.push(req.method() + ' ' + u.pathname);
      return route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"robotBlocked":true}' });
    }
    return route.continue({ headers });
  });
  return ctx;
}

async function signIn(ctx, email) {
  if (!email) return { ok: false, why: 'no identity' };
  if (IS_LOCAL) {
    const r = await ctx.request.post(`${BASE}/api/auth/gate-session`, { data: { email }, headers: keyHeaders() });
    return { ok: r.status() === 200, why: 'gate-session ' + r.status() };
  }
  if (REMOTE_COOKIE) {
    await ctx.addCookies([{ name: process.env.SAMYAK_UX_ROBOT_COOKIE_NAME || 'smyk_session', value: REMOTE_COOKIE, url: BASE, httpOnly: true, secure: true, sameSite: 'Lax' }]);
    return { ok: true, why: 'cookie' };
  }
  return { ok: false, why: 'remote run without SAMYAK_UX_ROBOT_COOKIE: signed-out sweep only' };
}

function watchPage(page, tag) {
  const log = { errors: [], bad: [], tag };
  page.on('pageerror', (e) => log.errors.push('uncaught: ' + String(e.message).slice(0, 200)));
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const t = m.text();
    if (/Failed to load resource|net::ERR_FAILED|ERR_BLOCKED|robotBlocked/i.test(t)) return; // aborted third-party / our own blocks
    log.errors.push('console.error: ' + t.slice(0, 200));
  });
  log.transient = new Set(); log.locks = []; log.pending = [];
  page.on('response', (res) => {
    const u = res.url(); if (!u.startsWith(ORIGIN)) return;
    const s = res.status();
    if (!(s >= 400 && !(s === 401 && /\/api\/auth\//.test(u)))) return;
    const key = s + ' ' + new URL(u).pathname;
    log.bad.push(key);
    // A server error on a read is retried once; if the retry answers, it was a passing blip (warned, not failed).
    if (s >= 500 && res.request().method() === 'GET') log.pending.push(new Promise((r) => setTimeout(r, 1500)).then(() => page.request.get(u, { timeout: 20000, headers: keyHeaders() })).then((r2) => { if (r2.status() < 400) log.transient.add(key); }).catch(() => {}));
    // A role lock (403 with an explicit RBAC code) is the firewall working, not a broken call.
    if (s === 403) log.pending.push(res.json().then((j) => { if (j && j.code) log.locks.push(key + ' (' + j.code + ')'); }).catch(() => {}));
  });
  return log;
}

async function bootPortal(page, theme) {
  if (theme) await page.addInitScript((t) => { try { localStorage.setItem('smyk.uiTheme', t); } catch (_e) { /* private mode */ } }, theme);
  const t0 = now();
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await waitShell(page);
  return now() - t0;
}
async function waitShell(page) {
  await page.waitForFunction(() => document.body && document.body.getAttribute('data-smyk-auth-state') === 'authenticated' && typeof window.navV700 === 'function'
    && document.getElementById('smyk700AppleOsStage') && document.documentElement.getAttribute('data-smyk-shell-ready') === '1', null, { timeout: 45000 });
  // The layout preference arrives after first paint (classic → pro); wait until it stops changing.
  let last = null; let stable = 0;
  for (let i = 0; i < 20 && stable < 3; i++) {
    const cur = await page.evaluate(() => (document.documentElement.getAttribute('data-smyk-layout') || '') + ':' + document.querySelectorAll('#smyk12153Sidebar [data-sb-item]').length).catch(() => null);
    if (cur === last) stable++; else { stable = 0; last = cur; }
    await page.waitForTimeout(500);
  }
  await page.waitForTimeout(500);
}
// Wait until the stage has settled (text stops growing), up to maxMs.
async function waitStage(page, maxMs) {
  const t0 = now(); let last = -1;
  while (now() - t0 < (maxMs || 8000)) {
    const n = await page.evaluate(() => { const s = document.getElementById('s167Page') || document.getElementById('smyk700AppleOsStage'); return s ? s.innerText.length : 0; }).catch(() => 0);
    if (n > 60 && n === last) return n;
    last = n; await page.waitForTimeout(700);
  }
  return last;
}

async function nav(page, tab) {
  await page.evaluate((t) => window.navV700(t), tab);
  await page.waitForFunction((t) => window.STATE && String(window.STATE.activeTab).toUpperCase() === t, tab, { timeout: 15000 }).catch(() => {});
  await waitStage(page, 8000);
}

async function shot(page, name) {
  try { fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true }); const f = path.join(OUT, 'shots', name.replace(/[^a-z0-9._-]+/gi, '_') + '.png'); await page.screenshot({ path: f }); return path.relative(OUT, f); } catch (_e) { return ''; }
}

// ------------------------------------------------------------------------------------------------ in-page probes ----
// Runs inside the page: geometry, clipping, contrast, hygiene. Returns plain data.
function pageAudit(opts) {
  const o = opts || {};
  const vw = window.innerWidth, vh = window.innerHeight;
  const roots = (o.roots || ['#smyk700AppleOsStage', '#smyk700AppleHeader']).map((s) => document.querySelector(s)).filter(Boolean);
  const vis = (e) => { if (!e || !e.getBoundingClientRect) return false; const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false; const cs = getComputedStyle(e); return cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0.05; };
  const inView = (r) => r.bottom > 0 && r.right > 0 && r.top < vh && r.left < vw;
  const label = (e) => { const t = (e.innerText || e.value || e.getAttribute('aria-label') || e.title || '').replace(/\s+/g, ' ').trim().slice(0, 40); return (e.id ? '#' + e.id + ' ' : '') + e.tagName.toLowerCase() + (t ? ' "' + t + '"' : ''); };
  const out = { overlaps: [], textOverlaps: [], clipped: [], contrast: [], contrastWarn: [], dupMore: [], jargon: [], enums: [], slugs: [], counted: 0 };
  // Elements covered by a modal / drawer are not measured.
  const covered = (e) => { const r = e.getBoundingClientRect(); const x = Math.min(vw - 1, Math.max(0, r.left + r.width / 2)); const y = Math.min(vh - 1, Math.max(0, r.top + r.height / 2)); const top = document.elementFromPoint(x, y); return top && top !== e && !e.contains(top) && !top.contains(e); };

  // The part of an element a person can see: its box cut by every ancestor that clips overflow (scroll boxes).
  const clipRect = (e) => { const b = e.getBoundingClientRect(); let l = b.left, t = b.top, rr = b.right, bb = b.bottom; for (let p = e.parentElement; p && p !== document.documentElement; p = p.parentElement) { const c = getComputedStyle(p); if (c.position === 'fixed') break; if (c.overflowX !== 'visible' || c.overflowY !== 'visible') { const q = p.getBoundingClientRect(); l = Math.max(l, q.left); t = Math.max(t, q.top); rr = Math.min(rr, q.right); bb = Math.min(bb, q.bottom); } } if (rr - l < 3 || bb - t < 3) return null; return { left: l, top: t, right: rr, bottom: bb, width: rr - l, height: bb - t }; };
  const stickyOf = (e) => { for (let p = e; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).position === 'sticky') return p; return null; };
  const scrollXOf = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const c = getComputedStyle(p); if ((c.overflowX === 'auto' || c.overflowX === 'scroll') && p.scrollWidth > p.clientWidth + 2) return p; } return null; };
  const frozenOver = (x, y) => { if (!stickyOf(x) && !stickyOf(y)) return false; const sx = scrollXOf(x); return Boolean(sx && sx === scrollXOf(y)); };
  const layerCache = new Map();
  const layerOf = (e) => { if (layerCache.has(e)) return layerCache.get(e); let p = e.parentElement, l = document.body; while (p && p !== document.body) { if (getComputedStyle(p).position === 'fixed') { l = p; break; } p = p.parentElement; } layerCache.set(e, l); return l; };
  // 1. Interactive overlap
  const inter = [];
  for (const root of roots) {
    root.querySelectorAll('button, a[href], [role=button], select, input:not([type=hidden]), [class*="pill"], [class*="chip"]').forEach((e) => {
      if (!vis(e)) return; const r = clipRect(e); if (!r || !inView(r)) return;
      if (e.closest('[data-ux-robot-ignore]')) return;
      inter.push({ e, r });
    });
  }
  out.counted = inter.length;
  const lim = Math.min(inter.length, 450);
  for (let i = 0; i < lim; i++) {
    for (let j = i + 1; j < lim; j++) {
      const a = inter[i], b = inter[j];
      if (a.e.contains(b.e) || b.e.contains(a.e)) continue;
      const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
      const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      if (w <= 3 || h <= 3) continue;
      const area = w * h, small = Math.min(a.r.width * a.r.height, b.r.width * b.r.height);
      if (area < 0.25 * small) continue;
      // Same visual control (e.g. a pill inside a label) is not an overlap.
      if (a.e.parentElement === b.e || b.e.parentElement === a.e) continue;
      if (getComputedStyle(a.e).position === 'fixed' || getComputedStyle(b.e).position === 'fixed') continue; // floating launchers sit above by design
      if (layerOf(a.e) !== layerOf(b.e)) continue; // a window / drawer over the page is a separate layer, not a collision
      if (frozenOver(a.e, b.e)) continue; // a pinned (sticky) column over cells a sideways scroll reveals
      // Only a real collision: at the middle of the shared area one of the two is what a person sees (not a window above both).
      const cx = Math.max(a.r.left, b.r.left) + w / 2, cy = Math.max(a.r.top, b.r.top) + h / 2;
      const top = document.elementFromPoint(cx, cy);
      if (!top || !(a.e.contains(top) || b.e.contains(top) || top.contains(a.e) || top.contains(b.e))) continue;
      out.overlaps.push(label(a.e) + ' × ' + label(b.e));
      if (out.overlaps.length >= 12) break;
    }
    if (out.overlaps.length >= 12) break;
  }
  // 2. Text overlap inside one card (titles vs badges): leaf text blocks that collide.
  const cards = [];
  for (const root of roots) root.querySelectorAll('[class*="card"], [class*="kpi"], [class*="tile"]').forEach((c) => { if (vis(c) && inView(c.getBoundingClientRect())) cards.push(c); });
  for (const c of cards.slice(0, 160)) {
    const leaves = Array.from(c.querySelectorAll('*')).filter((e) => vis(e) && Array.from(e.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim().length > 1)).slice(0, 40);
    let hit = false;
    for (let i = 0; i < leaves.length && !hit; i++) {
      for (let j = i + 1; j < leaves.length && !hit; j++) {
        const A = leaves[i], B = leaves[j];
        if (A.contains(B) || B.contains(A)) continue;
        // Line boxes, not the bounding box: an inline label that wraps onto two lines spans both lines' full width.
        const la = Array.from(A.getClientRects()), lb = Array.from(B.getClientRects());
        const clash = la.some((ra) => lb.some((rb) => {
          const w = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
          const h = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
          return w > 4 && h > 4 && w * h > 0.2 * Math.min(ra.width * ra.height, rb.width * rb.height);
        }));
        if (clash) { out.textOverlaps.push(label(A) + ' × ' + label(B)); hit = true; }
      }
    }
    if (out.textOverlaps.length >= 10) break;
  }
  // 3. Right-edge clipping: an action / cell cut off by a container that cannot scroll.
  const clipOwner = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const cs = getComputedStyle(p); if (/(hidden|clip)/.test(cs.overflowX)) return p; if (/(auto|scroll)/.test(cs.overflowX)) return null; } return null; };
  for (const root of roots) {
    root.querySelectorAll('button, a[href], td, th, select, input:not([type=hidden])').forEach((e) => {
      if (out.clipped.length >= 12 || !vis(e)) return;
      const r = e.getBoundingClientRect(); if (r.top > vh || r.bottom < 0) return;
      const scroller = (() => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const cs = getComputedStyle(p); if (/(auto|scroll)/.test(cs.overflowX) && p.scrollWidth > p.clientWidth + 1) return p; if (/(hidden|clip)/.test(cs.overflowX)) return null; } return null; })();
      if (scroller && scroller.getBoundingClientRect().right <= vw + 1) return; // inside a sideways-scrollable box that fits the screen: reachable, not cut off
      if (r.right > vw + 1 && getComputedStyle(document.documentElement).overflowX !== 'auto') { out.clipped.push(label(e) + ' right=' + Math.round(r.right) + ' > viewport ' + vw); return; }
      const owner = clipOwner(e); if (!owner) return;
      const pr = owner.getBoundingClientRect();
      if (r.right > pr.right + 2 && r.left < pr.right - 2) out.clipped.push(label(e) + ' cut at ' + Math.round(pr.right) + ' (needs ' + Math.round(r.right) + ')');
    });
  }
  // 4. Contrast (text vs first solid background up the tree).
  const rgba = (s) => { const m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const bgOf = (e) => {
    let acc = null;
    for (let p = e; p; p = p.parentElement) {
      const cs = getComputedStyle(p);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') return null; // gradients / images: not measurable here
      const c = rgba(cs.backgroundColor);
      if (c && c.a > 0) { if (!acc) acc = c; else { acc = { r: acc.r * acc.a + c.r * (1 - acc.a), g: acc.g * acc.a + c.g * (1 - acc.a), b: acc.b * acc.a + c.b * (1 - acc.a), a: Math.min(1, acc.a + c.a * (1 - acc.a)) }; } if (acc.a >= 0.98) return acc; }
      if (cs.backdropFilter && cs.backdropFilter !== 'none') return null; // frosted glass: depends on what is behind
    }
    return acc ? { r: acc.r * acc.a + 255 * (1 - acc.a), g: acc.g * acc.a + 255 * (1 - acc.a), b: acc.b * acc.a + 255 * (1 - acc.a), a: 1 } : { r: 255, g: 255, b: 255, a: 1 };
  };
  let measured = 0;
  for (const root of roots) {
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const seen = new Set();
    for (let n = tw.nextNode(); n && measured < 900; n = tw.nextNode()) {
      const txt = n.textContent.replace(/\s+/g, ' ').trim(); if (txt.length < 2 || !/[A-Za-z0-9₹]/.test(txt)) continue;
      const e = n.parentElement; if (!e || seen.has(e) || !vis(e)) continue; seen.add(e);
      const r = e.getBoundingClientRect(); if (!inView(r)) continue;
      if (covered(e)) continue;
      if (e.closest('button:disabled, [aria-disabled="true"], [disabled]')) continue; // WCAG 1.4.3: inactive controls are exempt
      measured++;
      const cs = getComputedStyle(e); const fg = rgba(cs.color); const bg = bgOf(e); if (!fg || !bg) continue;
      const fgc = fg.a < 1 ? { r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a) } : fg;
      const L1 = lum(fgc), L2 = lum(bg); const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
      const size = parseFloat(cs.fontSize) || 14; const bold = Number(cs.fontWeight) >= 700;
      const large = size >= 18.66 || (size >= 14 && bold);
      if (ratio < 3) { if (out.contrast.length < 12) out.contrast.push(label(e) + ' ' + ratio.toFixed(2) + ':1'); }
      else if (!large && ratio < 4.5) { if (out.contrastWarn.length < 12) out.contrastWarn.push(label(e) + ' ' + ratio.toFixed(2) + ':1'); }
    }
  }
  // 5. Duplicate "More" pills per bar.
  document.querySelectorAll('.smyk12111-subtab-bar, #smyk700AppleHeader, [class*="tabbar"], [class*="tab-bar"]').forEach((bar) => {
    if (!vis(bar)) return;
    const mores = Array.from(bar.querySelectorAll('button, a, [role=button]')).filter((e) => vis(e) && /^\s*(\+\s*)?more\b/i.test(e.innerText || ''));
    if (mores.length > 1) out.dupMore.push(label(bar) + ': ' + mores.length + ' × More');
  });
  // 6. Hygiene on what a person can read.
  const jre = new RegExp(o.jargon, ''); const ere = new RegExp(o.enumRe, 'g'); const allow = new Set(o.enumAllow || []);
  for (const root of roots) {
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      const e = n.parentElement; if (!e || !vis(e) || e.closest('script,style,code,pre,[data-ux-robot-ignore],input,textarea,select,option')) continue;
      const t = n.textContent; if (!t || t.trim().length < 2) continue;
      const jm = t.match(jre); if (jm && out.jargon.length < 12) out.jargon.push('"' + jm[0] + '" in "' + t.trim().slice(0, 70) + '"');
      const em = t.match(ere) || [];
      for (const x of em) {
        if (allow.has(x)) continue;
        if (/^(?:[A-Z]{2})_[A-Z_]{3,}$/.test(x) && /^(RJ|MH|DL|UP|MP|GJ|HR|TG|TN|KA|PB|UK|WB|BR|OD|AP|JH|CG|HP|JK|KL|GA|AS)_/.test(x)) { if (out.slugs.length < 12) out.slugs.push(x + ' in "' + t.trim().slice(0, 60) + '"'); }
        else if (out.enums.length < 12) out.enums.push(x + ' in "' + t.trim().slice(0, 60) + '"');
      }
    }
  }
  return out;
}

function auditOpts(extraRoots) {
  return { roots: ['#smyk700AppleOsStage', '#smyk700AppleHeader', '.s167-fullpage'].concat(extraRoots || []), jargon: JARGON_RE.source, enumRe: RAW_ENUM_RE.source, enumAllow: Array.from(RAW_ENUM_ALLOW) };
}

function reportAudit(where, a, opts) {
  const o = opts || {};
  check('geometry', a.overlaps.length === 0, where, 'overlapping controls: ' + a.overlaps.slice(0, 4).join(' | '), { all: a.overlaps });
  check('geometry', a.textOverlaps.length === 0, where, 'card text overlaps: ' + a.textOverlaps.slice(0, 4).join(' | '), { all: a.textOverlaps });
  check('geometry', a.clipped.length === 0, where, 'right-edge clipped: ' + a.clipped.slice(0, 4).join(' | '), { all: a.clipped });
  check('geometry', a.dupMore.length === 0, where, 'duplicate More pills: ' + a.dupMore.join(' | '));
  check('contrast', a.contrast.length === 0, where, 'unreadable contrast (< 3:1): ' + a.contrast.slice(0, 4).join(' | '), { all: a.contrast });
  if (a.contrastWarn.length) warn('contrast', where, 'below AA 4.5:1 (small text): ' + a.contrastWarn.slice(0, 3).join(' | '));
  if (!o.skipHygiene) {
    check('hygiene', a.jargon.length === 0, where, 'system words shown: ' + a.jargon.slice(0, 4).join(' | '), { all: a.jargon });
    check('hygiene', a.enums.length === 0, where, 'raw codes shown: ' + a.enums.slice(0, 4).join(' | '), { all: a.enums });
    check('hygiene', a.slugs.length === 0, where, 'raw branch codes shown: ' + a.slugs.slice(0, 4).join(' | '), { all: a.slugs });
  }
}

async function reportLog(where, log) {
  // Let the one retry of a failed read (and 403 body reads) finish before judging.
  if (log.pending && log.pending.length) { await Promise.all(log.pending.splice(0)); }
  await new Promise((r) => setTimeout(r, 50));
  check('errors', log.errors.length === 0, where, 'console errors / uncaught: ' + log.errors.slice(0, 3).join(' | '), { all: log.errors.slice(0, 12) });
  const isCmd = /^CMD\b/.test(where);
  const lockSet = new Set((log.locks || []).map((l) => l.replace(/ \(.*$/, '')));
  const softened = log.bad.filter((b) => (log.transient && log.transient.has(b)) || (!isCmd && lockSet.has(b)));
  if (softened.length) warn('errors', where, 'role locks / passing blips (not failures): ' + Array.from(new Set(softened)).slice(0, 5).join(' | '));
  const bad = log.bad.filter((b) => !softened.includes(b)).filter((b) => !/^40[13] \/api\/(v970\/mm|v12145\/pulse\/admin\/payroll|v12168\/inventory\/access)/.test(b) // expected lock probes
    && !/^404 \/api\/v86\/discrepancy\/resolve$/.test(b) // the robot opens Audit Verdict with a made-up id
    && !(/signed out/.test(where) && /^401 \/api\//.test(b))); // signed out: every API answering 401 is the lock working
  check('errors', bad.length === 0, where, 'unexpected 4xx / 5xx: ' + bad.slice(0, 5).join(' | '), { all: bad.slice(0, 20) });
  log.errors.length = 0; log.bad.length = 0;
}

// ------------------------------------------------------------------------------------------------ 1. navigation ----
async function sidebarItems(page) {
  // Pro layout: the left sidebar. Classic layout: top-bar tabs + the role's ☰ Menu list (same role list the sidebar uses).
  return page.evaluate(() => {
    const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const sb = Array.from(document.querySelectorAll('#smyk12153Sidebar [data-sb-item]')).filter(vis).map((e) => e.getAttribute('data-sb-item'));
    if (sb.length) return sb;
    const top = Array.from(document.querySelectorAll('#smyk700AppleHeader button[data-tab]')).filter(vis).map((e) => e.getAttribute('data-tab')).filter((t) => !/^(MENU|FORMS)$/.test(t));
    const menu = (window.__SMYK_MENU_ITEMS_V12153 || []).map((x) => x.id);
    return Array.from(new Set(['HOME'].concat(top, menu)));
  });
}
async function navState(page) {
  return page.evaluate(() => {
    const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
    // Classic top bar: the Pro sidebar stays in the page hidden (its marks are stale), so read what a person sees —
    // the active top-bar tab; modules with no top-bar tab (HR, Accounts … via ☰ Menu) fall back to the open module.
    const classic = document.documentElement.getAttribute('data-smyk-layout') === 'classic' || !Array.from(document.querySelectorAll('#smyk12153Sidebar [data-sb-item]')).some(vis);
    const topActive = Array.from(document.querySelectorAll('#smyk700AppleHeader [data-tab].active, #smyk700AppleHeader [data-tab][aria-current="page"]')).filter(vis).map((e) => String(e.getAttribute('data-tab')).toUpperCase()).filter((t) => !/^(MENU|FORMS)$/.test(t));
    const active = classic ? (topActive.length ? Array.from(new Set(topActive)) : [String((window.STATE || {}).activeTab || '').toUpperCase()]) : Array.from(document.querySelectorAll('#smyk12153Sidebar [data-sb-item].is-active')).filter(vis).map((e) => e.getAttribute('data-sb-item'));
    const stage = (document.getElementById('smyk700AppleOsStage') || document.body);
    const bars = Array.from(document.querySelectorAll('.smyk12111-subtab-bar')).filter(vis);
    const barOwners = bars.map((b) => b.getAttribute('data-smyk-mod') || b.getAttribute('data-tab') || (b.closest('[data-smyk-mod]') && b.closest('[data-smyk-mod]').getAttribute('data-smyk-mod')) || '');
    const pills = bars.map((b) => Array.from(b.querySelectorAll('.smyk12111-subtab-pill')).filter(vis).map((p) => p.innerText.replace(/\s+/g, ' ').trim().slice(0, 28)));
    const activePills = bars.map((b) => b.querySelectorAll('.smyk12111-subtab-pill.active, .smyk12111-subtab-pill.is-active, .smyk12111-subtab-pill[aria-selected="true"]').length);
    return { tab: String((window.STATE || {}).activeTab || '').toUpperCase(), active, stageText: stage ? stage.innerText.replace(/\s+/g, ' ').trim().length : 0, bars: bars.length, barOwners, pills, activePills, mod: document.body.getAttribute('data-smyk-mod') || '' };
  });
}

async function walkModules(page, log, tag, opts) {
  const o = opts || {};
  const items = await sidebarItems(page);
  check('navigation', items.length >= (o.minItems || 3), tag, 'sidebar shows ' + items.length + ' modules');
  const visited = [];
  const pillSets = {};
  for (const id of items) {
    if (o.only && !o.only.includes(id)) continue;
    // Click like a person (falls back to navV700 when the item is scrolled out of the sidebar).
    const el = await page.$(`#smyk12153Sidebar [data-sb-item="${id}"]`);
    try { if (el) { await el.scrollIntoViewIfNeeded(); await el.click({ timeout: 4000 }); } else await nav(page, id); } catch (_e) { await nav(page, id); }
    await page.waitForTimeout(900);
    await waitStage(page, 9000);
    await page.evaluate(() => { const p = document.getElementById('s167Page'); return p ? 1 : 0; });
    let st = await navState(page);
    // A slow first load (cold cache) gets one longer wait before "rendered nothing" counts.
    if (st.stageText <= 40) { await page.waitForTimeout(8000); st = await navState(page); }
    const where = `${tag} · ${id}`;
    const fullPage = await page.evaluate(() => Boolean(document.getElementById('s167Page') || Array.from(document.querySelectorAll('.s167-fullpage')).some((e) => e.getBoundingClientRect().width > 300 && e.innerText.trim().length > 40)));
    // Some items open as a window over the page (e.g. Punch & Kiosk → Samyak Pulse): audit it, then Esc must close it.
    const overlaySel = await page.evaluate(() => { const o = Array.from(document.querySelectorAll('.p45-modal, [role=dialog], #smyk1049ModalBackdrop, #smyk10777Backdrop')).find((e) => { const r = e.getBoundingClientRect(); return r.width > 300 && r.height > 200 && getComputedStyle(e).display !== 'none'; }); if (!o) return null; o.setAttribute('data-ux-overlay', '1'); return '[data-ux-overlay="1"]'; });
    // Some sidebar items open a sub-view of a parent module (e.g. Recurring Expenses → Accounts); the sidebar must still mark the item itself.
    check('navigation', st.tab === id || fullPage || overlaySel || (st.active.length === 1 && st.active[0] === id), where, `module did not open (active tab ${st.tab || '—'})`);
    check('navigation', st.active.length === 1 && (st.active[0] === id || fullPage || overlaySel), where, `sidebar active state: [${st.active.join(', ')}]`);
    check('navigation', st.stageText > 40 || fullPage || overlaySel, where, 'module rendered (almost) nothing');
    // A normal module (its own tab is now active) must not sit under a full page left by the previous item (Help / Automation).
    if (st.tab === id) check('navigation', !(await page.evaluate(() => { const r = document.getElementById('smyk1049OverlayRoot'); return Boolean(r && r.getBoundingClientRect().width > 300); })), where, 'the previous full page (Help / Automation) is still on top');
    // Sub-tab bleed: a bar left from the previous module, or pill sets shared with an unrelated module.
    // Keyed by the module that owns the stage: an item that opens a sub-tab of its parent (Courses & Fees → Students) rightly shows the parent's bar.
    const owner = st.tab || id;
    const sig = overlaySel ? '' : st.pills.map((p) => p.join('|')).join(' ## ');
    for (const [prevOwner, prevSig] of Object.entries(pillSets)) {
      if (prevSig && sig && prevSig === sig && prevOwner !== owner && !/HOME/.test(prevOwner + owner)) { fail('navigation', where, `sub-tabs of ${prevOwner} are still showing here`, { pills: st.pills }); break; }
    }
    if (sig) pillSets[owner] = sig;
    if (st.bars > 0) check('navigation', st.activePills.every((n) => n <= 1), where, 'more than one active sub-tab in a bar', { activePills: st.activePills });
    if (o.audit !== false) reportAudit(where, await page.evaluate(pageAudit, auditOpts(overlaySel ? [overlaySel] : [])), { skipHygiene: o.skipHygiene });
    if (overlaySel) {
      await page.keyboard.press('Escape'); await page.waitForTimeout(500);
      check('popups', !(await page.$(overlaySel)) || !(await page.evaluate((q) => { const e = document.querySelector(q); return Boolean(e && e.getBoundingClientRect().width > 0); }, overlaySel)), where, 'window did not close on Esc');
      await page.evaluate(() => document.querySelectorAll('[data-ux-overlay]').forEach((e) => e.removeAttribute('data-ux-overlay')));
    }
    await reportLog(where, log);
    visited.push(id);
    // Sub-tabs: click each once (max 6 per module) and confirm only it is active.
    if (o.subtabs && st.bars > 0 && !overlaySel) {
      const n = Math.min(6, (st.pills[0] || []).length);
      for (let k = 1; k < n; k++) {
        const ok = await page.evaluate((idx) => { const bar = Array.from(document.querySelectorAll('.smyk12111-subtab-bar')).find((b) => b.getBoundingClientRect().width > 0); const ps = bar ? Array.from(bar.querySelectorAll('.smyk12111-subtab-pill')).filter((p) => p.getBoundingClientRect().width > 0) : []; if (!ps[idx]) return null; ps[idx].click(); return ps[idx].innerText.replace(/\s+/g, ' ').trim().slice(0, 28); }, k);
        if (!ok) break;
        await page.waitForTimeout(1300);
        const s2 = await navState(page);
        check('navigation', s2.tab === owner, `${where} › ${ok}`, `sub-tab moved to another module (${s2.tab})`);
        check('navigation', s2.activePills.every((x) => x <= 1), `${where} › ${ok}`, 'stuck / double active sub-tab');
        await reportLog(`${where} › ${ok}`, log);
      }
    }
  }
  return visited;
}

async function checkBackAndCtrlK(page, log, tag) {
  // Trace history writes during the check (read-only pass-through) so a failure explains itself.
  await page.evaluate(() => { if (window.__uxHist) return; window.__uxHist = []; const L = (k, u) => { window.__uxHist.push(k + ' ' + String(u == null ? location.hash : u).replace(/^.*#/, '#') + ' @' + String((window.STATE || {}).activeTab)); if (window.__uxHist.length > 40) window.__uxHist.shift(); };
    const P = history.pushState, R = history.replaceState; const p2 = function (a, b, u) { L('PUSH', u); return P.apply(history, arguments); }; const r2 = function (a, b, u) { L('REPL', u); return R.apply(history, arguments); }; r2.__s168 = R.__s168; history.pushState = p2; history.replaceState = r2;
    window.addEventListener('popstate', () => L('POP', null)); });
  await nav(page, 'LEADS'); await nav(page, 'STUDENTS');
  await page.waitForTimeout(1200); // let the module finish writing its address before pressing Back
  const hb = await page.evaluate(() => location.hash + ' len=' + history.length);
  await page.goBack().catch(() => {}); await page.waitForTimeout(1800);
  await page.waitForFunction(() => String(window.STATE && window.STATE.activeTab).toUpperCase() === 'LEADS', null, { timeout: 6000 }).catch(() => {});
  const st = await navState(page);
  const ha = await page.evaluate(() => location.hash + ' len=' + history.length);
  const trace = await page.evaluate(() => (window.__uxHist || []).slice(-10).join(' → '));
  check('navigation', st.tab === 'LEADS', tag + ' · Back', `Back went to ${st.tab || '—'} (expected LEADS) · before ${hb} · after ${ha} · ${trace}`);
  if (st.tab !== 'LEADS') await nav(page, 'LEADS');
  // Ctrl+K (Cmd+K on a Mac keyboard) → type → Enter.
  await page.keyboard.press(process.platform === 'darwin' ? 'Meta+k' : 'Control+k');
  await page.waitForTimeout(700);
  const open = await page.evaluate(() => { const a = document.activeElement; return Boolean(a && a.tagName === 'INPUT' && a.closest('.smyk-al-dialog, [role=dialog]')); });
  if (check('navigation', open, tag + ' · Ctrl+K', 'Ctrl+K did not open the jump box')) {
    await page.keyboard.type('Students', { delay: 25 }); await page.waitForTimeout(700); await page.keyboard.press('Enter'); await page.waitForTimeout(2200);
    const s2 = await navState(page);
    check('navigation', s2.tab === 'STUDENTS', tag + ' · Ctrl+K', `Ctrl+K "Students" opened ${s2.tab || '—'}`);
    await page.keyboard.press('Escape').catch(() => {});
  }
  await reportLog(tag + ' · Back / Ctrl+K', log);
}

async function setLayout(page, layout) {
  // layout: 'pro' (sidebar) | 'classic' (top bar). The toggle posts a preference (blocked by the robot) and repaints locally.
  const cur = await page.evaluate(() => document.documentElement.getAttribute('data-smyk-layout') || 'pro');
  if (cur === layout) return true;
  // The toggle may repaint in place or reload the page; wait for either, then for the shell again.
  const reload = page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 6000 }).catch(() => null);
  await page.click('#smyk12154LayoutToggle').catch(() => {});
  await reload;
  await waitShell(page).catch(() => {});
  return (await page.evaluate(() => document.documentElement.getAttribute('data-smyk-layout') || 'pro')) === layout;
}

async function walkClassicTopNav(page, log, tag) {
  const items = await page.evaluate(() => Array.from(document.querySelectorAll('#smyk700AppleHeader [data-tab], #smyk700AppleHeader [data-nav-tab], .smyk700-topnav [data-tab]')).filter((e) => e.getBoundingClientRect().width > 0).map((e) => e.getAttribute('data-tab') || e.getAttribute('data-nav-tab')));
  check('navigation', items.length >= 3, tag, `classic top bar shows ${items.length} tabs`);
  for (const id of items.slice(0, 14)) {
    await page.click(`#smyk700AppleHeader [data-tab="${id}"], #smyk700AppleHeader [data-nav-tab="${id}"]`, { timeout: 3000 }).catch(() => nav(page, id));
    await page.waitForTimeout(1500);
    const st = await navState(page);
    check('navigation', st.tab === String(id).toUpperCase() || st.tab, `${tag} · ${id}`, `top tab opened ${st.tab || '—'}`);
    reportAudit(`${tag} · ${id}`, await page.evaluate(pageAudit, auditOpts()), { skipHygiene: true });
    await reportLog(`${tag} · ${id}`, log);
  }
}

// ------------------------------------------------------------------------------------------------ 3. popups ----
const POPUPS = [
  { name: 'Ask Kanha', open: async (p) => p.evaluate(() => { const l = document.querySelector('[data-smyk-kanha-launch]') || document.getElementById('s137KanhaStage'); l.dispatchEvent(new MouseEvent('click', { bubbles: true })); }), root: '#smykKanhaDrawerV2', kanha: true },
  { name: 'WhatsApp 10777', open: async (p) => p.evaluate(() => (window.openWhatsAppQuickSendPopoverV1058 || window.openLive10777WhatsappInboxV1050)()), root: 'auto' },
  { name: 'Filter Drawer', before: async (p) => nav(p, 'LEADS'), open: async (p) => p.click('#smyk160FilterPill', { timeout: 4000 }), root: 'auto' },
  { name: 'My Progress', open: async (p) => p.evaluate(() => window.openBansuriProgressDrawerV12137()), root: 'auto' },
  { name: 'Pulse HR', open: async (p) => p.evaluate(() => window.openSamyakPulseCockpitV12145()), root: 'auto' },
  { name: 'Audit Verdict', before: async (p) => nav(p, 'ACCOUNTS'), open: async (p) => p.evaluate(async () => { const el = document.querySelector('[onclick*="openDiscrepancyEntryModalV860"]'); if (el) { el.click(); return 'row'; } const r = await fetch('/api/v12144b/tasks-hub/summary', { credentials: 'same-origin' }).catch(() => null); void r; return window.openDiscrepancyEntryModalV860 ? (await window.openDiscrepancyEntryModalV860('UX-ROBOT-PREVIEW'), 'fn') : 'none'; }), root: 'auto' }
];

async function fixedLayers(page) {
  return page.evaluate(() => {
    const vis = (e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 120 && r.height > 80 && cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0.1; };
    const out = [];
    document.querySelectorAll('body *').forEach((e) => {
      const cs = getComputedStyle(e);
      if ((cs.position === 'fixed' || cs.position === 'absolute') && Number(cs.zIndex) >= 50 && vis(e) && !/^(smyk700AppleHeader|smyk12153Sidebar|s137KanhaStage)$/.test(e.id)) {
        if (!e.dataset.uxRobotKey) e.dataset.uxRobotKey = 'k' + Math.random().toString(36).slice(2, 8);
        out.push(e.dataset.uxRobotKey);
      }
    });
    return out;
  });
}

async function checkPopup(page, log, tag, P) {
  const where = `${tag} · ${P.name}`;
  if (P.before) await P.before(page);
  await page.keyboard.press('Escape').catch(() => {}); await page.waitForTimeout(400);
  const before = new Set(await fixedLayers(page));
  try { await P.open(page); } catch (e) { fail('popups', where, 'could not open: ' + String(e.message).slice(0, 120)); return; }
  await page.waitForTimeout(1500);
  let sel = P.root;
  if (sel === 'auto') {
    const after = (await fixedLayers(page)).filter((k) => !before.has(k));
    if (!after.length) { fail('popups', where, 'nothing opened'); await shot(page, where); return; }
    sel = `[data-ux-robot-key="${after[after.length - 1]}"]`;
  }
  const isOpen = async () => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 40 && r.height > 40 && cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0.1 && !e.classList.contains('closed') && e.getAttribute('aria-hidden') !== 'true'; }, sel);
  if (!check('popups', await isOpen(), where, 'did not open')) { await shot(page, where); return; }
  if (P.kanha) await page.evaluate(() => { const f = window.stopAllKanhaAudio; window.__uxKanhaStopAt = 0; if (typeof f === 'function' && !f.__ux) { const w = function () { window.__uxKanhaStopAt = performance.now(); return f.apply(this, arguments); }; w.__ux = true; window.stopAllKanhaAudio = w; } document.addEventListener('keydown', (e) => { if (e.key === 'Escape') window.__uxEscAt = performance.now(); }, true); document.addEventListener('pointerdown', () => { window.__uxDownAt = performance.now(); }, true); });
  // Inside: click a quiet spot, type in the first box, scroll, wait through two background refresh ticks.
  const inside = await page.evaluate((s) => { const e = document.querySelector(s); let panel = e; const full = (x) => { const q = x.getBoundingClientRect(); return q.width >= innerWidth * 0.9 && q.height >= innerHeight * 0.9; }; if (full(e)) { panel = Array.from(e.querySelectorAll('*')).find((c) => { const q = c.getBoundingClientRect(); return !full(c) && q.width > 200 && q.height > 60; }) || e; } const r = panel.getBoundingClientRect(); const pts = [[0.5, 0.15], [0.3, 0.3], [0.7, 0.5], [0.5, 0.85]]; for (const [fx, fy] of pts) { const x = r.left + r.width * fx, y = r.top + r.height * fy; const t = document.elementFromPoint(x, y); if (t && panel.contains(t) && (panel === e || t !== e) && !t.closest('button,a,[role=button],input,select,textarea,label,[onclick],code')) return { x, y }; } return { x: r.left + 8, y: r.top + 8 }; }, sel);
  await page.mouse.click(inside.x, inside.y); await page.waitForTimeout(500);
  check('popups', await isOpen(), where, 'closed by itself after a click inside');
  const typed = await page.evaluate((s) => { const e = document.querySelector(s); const i = e && e.querySelector('input[type=text],input[type=search],input:not([type]),textarea'); if (!i || i.disabled) return false; i.focus(); return true; }, sel);
  if (typed) { await page.keyboard.type('ux robot', { delay: 20 }); await page.waitForTimeout(400); check('popups', await isOpen(), where, 'closed by itself while typing inside'); await page.keyboard.press('Control+a').catch(() => {}); await page.keyboard.press('Backspace').catch(() => {}); }
  await page.evaluate((s) => { const e = document.querySelector(s); const sc = [e].concat(Array.from(e.querySelectorAll('*'))).find((x) => x.scrollHeight > x.clientHeight + 20 && /(auto|scroll)/.test(getComputedStyle(x).overflowY)); if (sc) sc.scrollTop += 240; }, sel);
  await page.mouse.wheel(0, 200).catch(() => {});
  await page.waitForTimeout(3600); // > 2 refresh ticks (1.5 s)
  check('popups', await isOpen(), where, 'closed by itself on scroll / background refresh');
  // Outside click on a quiet spot that is not part of the popup.
  const outside = await page.evaluate((s) => { const e = document.querySelector(s); const W = innerWidth, H = innerHeight; const cand = [[W * 0.42, H * 0.55], [W * 0.3, H * 0.75], [W * 0.55, H * 0.35], [W * 0.25, H * 0.45], [W * 0.6, H * 0.9]]; for (const [x, y] of cand) { const t = document.elementFromPoint(x, y); if (t && !e.contains(t) && !t.closest('button,a,[role=button],input,select,textarea,label,[onclick],[data-sb-item],#s137KanhaStage')) return { x, y }; } return null; }, sel);
  if (outside) {
    await page.mouse.click(outside.x, outside.y); await page.waitForTimeout(900);
    check('popups', !(await isOpen()), where, 'did not close on outside click');
  } else warn('popups', where, 'no quiet spot outside to click');
  if (P.kanha) {
    const d = await page.evaluate(() => ({ stop: window.__uxKanhaStopAt || 0, down: window.__uxDownAt || 0 }));
    check('popups', d.stop > 0 && d.stop - d.down < 60, where, `Kanha audio stop after outside click: ${d.stop ? Math.round(d.stop - d.down) + ' ms' : 'never'}`);
  }
  // Reopen → Esc.
  await page.keyboard.press('Escape').catch(() => {}); await page.waitForTimeout(300);
  if (P.before) await P.before(page);
  try { await P.open(page); } catch (_e) { /* reported above */ }
  await page.waitForTimeout(1300);
  if (P.root === 'auto') { const after = (await fixedLayers(page)).filter((k) => !before.has(k)); if (after.length) sel = `[data-ux-robot-key="${after[after.length - 1]}"]`; }
  if (await isOpen()) {
    if (P.kanha) await page.evaluate(() => { window.__uxKanhaStopAt = 0; });
    await page.keyboard.press('Escape'); await page.waitForTimeout(700);
    check('popups', !(await isOpen()), where, 'did not close on Esc');
    if (P.kanha) { const d = await page.evaluate(() => ({ stop: window.__uxKanhaStopAt || 0, esc: window.__uxEscAt || 0 })); check('popups', d.stop > 0 && d.stop - d.esc < 60, where, `Kanha audio stop on Esc: ${d.stop ? Math.round(d.stop - d.esc) + ' ms' : 'never'}`); }
  } else warn('popups', where, 'could not reopen for the Esc check');
  await reportLog(where, log);
}

// ------------------------------------------------------------------------------------------------ 4. filters ----
async function checkFilters(page, log, tag, mod) {
  const where = `${tag} · ${mod} filters`;
  await nav(page, mod);
  const sel = await page.evaluate(() => {
    const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const st = (document.getElementById('smyk700AppleOsStage') || document.body);
    return Array.from(st.querySelectorAll('select')).filter(vis).map((s) => ({ id: s.id || s.name || s.getAttribute('aria-label') || '', n: s.options.length, blank: Array.from(s.options).filter((o) => !o.text.trim()).length, labels: Array.from(s.options).slice(0, 3).map((o) => o.text.trim().slice(0, 20)) }));
  });
  for (const s of sel) check('filters', s.n >= 2 && s.blank === 0, where, `dropdown ${s.id || s.labels.join('/')} has ${s.n} options (${s.blank} blank)`);
  if (!sel.length) warn('filters', where, 'no filter dropdowns on this screen');
  // Right-edge Filter Drawer.
  const pill = await page.$('#smyk160FilterPill');
  if (pill && await pill.isVisible()) {
    const rowsBefore = await rowCount(page);
    await pill.click().catch(() => {});
    const opened = await page.waitForSelector('#smyk160Drawer.open', { timeout: 4000 }).then(() => true).catch(() => false);
    if (check('filters', opened, where, 'Filter Drawer did not open')) {
      await page.waitForTimeout(1800); // facets load
      const opts = await page.evaluate(() => {
        const d = document.getElementById('smyk160Drawer');
        const sels = Array.from(d.querySelectorAll('select')).map((x) => ({ id: x.id || x.name || '', n: x.options.length, blank: Array.from(x.options).filter((o) => !o.text.trim()).length }));
        const groups = Array.from(d.querySelectorAll('.chips')).map((g) => Array.from(g.children).filter((c) => c.innerText.trim()).length);
        return { sels, groups, text: d.innerText.slice(0, 4000) };
      });
      for (const s of opts.sels) check('filters', s.n >= 2 && s.blank === 0, where + ' (drawer)', `drawer dropdown ${s.id} has ${s.n} options (${s.blank} blank)`);
      for (const g of opts.groups) check('filters', g > 0, where + ' (drawer)', 'empty multi-select');
      check('filters', opts.groups.length + opts.sels.length > 0, where + ' (drawer)', 'drawer shows no filter options');
      hygieneText(where + ' (drawer)', opts.text);
      // Apply one real choice, then Clear All.
      const applied = await page.evaluate(() => {
        const d = document.getElementById('smyk160Drawer');
        const chip = Array.from(d.querySelectorAll('[data-chip]')).find((c) => !c.classList.contains('on') && c.getBoundingClientRect().width > 0);
        if (chip) chip.click(); else { const x = Array.from(d.querySelectorAll('select')).find((q) => q.options.length > 2); if (!x) return false; x.selectedIndex = 2; x.dispatchEvent(new Event('change', { bubbles: true })); }
        const b = d.querySelector('[data-apply]'); if (!b) return false; b.click(); return true;
      });
      if (check('filters', applied, where, 'drawer has no Apply button')) {
        await page.waitForTimeout(2500);
        const rowsAfter = await rowCount(page);
        if (rowsAfter.n === rowsBefore.n && rowsAfter.sig === rowsBefore.sig) warn('filters', where, `Apply left the list unchanged (${rowsBefore.n} rows)`); else pass('filters');
        const cleared = await page.evaluate(() => { const d = document.getElementById('smyk160Drawer'); let b = d && d.querySelector('[data-clear]'); if (!b || !b.getBoundingClientRect().width) { if (!d.classList.contains('open')) document.getElementById('smyk160FilterPill').click(); b = d.querySelector('[data-clear]'); } if (b) { b.click(); return true; } return false; });
        await page.waitForTimeout(2200);
        if (check('filters', cleared, where, 'no Clear All button')) { const rowsCleared = await rowCount(page); check('filters', rowsCleared.n === rowsBefore.n, where, `Clear All left ${rowsCleared.n} rows (was ${rowsBefore.n})`); }
      }
      await page.keyboard.press('Escape').catch(() => {});
      await page.waitForTimeout(300);
    }
  }

  await reportLog(where, log);
}
async function rowCount(page) {
  return page.evaluate(() => { const st = (document.getElementById('smyk700AppleOsStage') || document.body); const rows = Array.from(st.querySelectorAll('tbody tr')).filter((r) => r.getBoundingClientRect().height > 0); const cnt = (st.innerText.match(/(\d[\d,]*)\s+(?:leads|students|rows|records|results)/i) || [])[1] || ''; return { n: rows.length, sig: cnt + ':' + rows.slice(0, 3).map((r) => r.innerText.slice(0, 30)).join('|') }; });
}

// ------------------------------------------------------------------------------------------------ 5. forms ----
async function checkForms(page, log, tag, world) {
  await page.evaluate(() => window.openOperationalFormV751('NEW_ADMISSION'));
  await page.waitForTimeout(3500);
  const ids = await page.evaluate(() => {
    const vis = (e) => e.getBoundingClientRect().width > 0;
    const set = new Set();
    document.querySelectorAll('[data-studio-form-btn],[data-form-id]').forEach((e) => {
      if (!vis(e)) return;
      const id = e.getAttribute('data-studio-form-btn') || e.getAttribute('data-form-id');
      if (id) set.add(id);
    });
    return Array.from(set);
  });
  check('forms', ids.length >= 12, tag + ' · forms', `${ids.length} operational forms listed (expected 18 for CMD)`, { ids });
  for (const id of ids) {
    const where = `${tag} · form ${id}`;
    await page.evaluate((f) => window.openOperationalFormV751(f), id);
    await page.waitForTimeout(1800);
    // Forms that open their own panel (Cash Settlement) render a moment later.
    await page.waitForFunction(() => { const v = (e) => e.getBoundingClientRect().width > 0; const r = document.querySelector('[data-smyk-forms-layout="1"]'); return (r && Array.from(r.querySelectorAll('input:not([type=hidden]),select,textarea')).filter(v).length >= 2) || Array.from(document.querySelectorAll('select[id^="smyk790"]')).some(v); }, null, { timeout: 12000 }).catch(() => {});
    const f = await page.evaluate((fid) => {
      const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
      let root = document.querySelector('[data-smyk-forms-layout="1"] form, [data-smyk-forms-layout="1"]') || (document.getElementById('smyk700AppleOsStage') || document.body);
      let fields = Array.from(root.querySelectorAll('input:not([type=hidden]), select, textarea')).filter(vis);
      // Some forms open their own panel (Cash Settlement → the v790 settlement panel): audit that panel instead.
      if (fields.length < 2) {
        const anchor = Array.from(document.querySelectorAll('select[id^="smyk790"], [id^="smyk790"] select')).find(vis);
        const panel = anchor && (anchor.closest('form, [id$="Panel"], [id$="Modal"], [class*="card"]') || anchor.parentElement.parentElement);
        if (panel) { root = panel; fields = Array.from(root.querySelectorAll('input:not([type=hidden]), select, textarea')).filter(vis); }
      }
      const courseInput = fields.find((x) => x.getAttribute('list') && /course/i.test(x.getAttribute('list')));
      const courseList = courseInput ? document.getElementById(courseInput.getAttribute('list')) : null;
      const box = root.getBoundingClientRect();
      const clipped = fields.filter((x) => x.getBoundingClientRect().right > Math.min(innerWidth, box.right) + 2).map((x) => x.name || x.id || x.tagName);
      const selects = fields.filter((x) => x.tagName === 'SELECT').map((x) => ({ name: x.name || x.id || '', n: x.options.length, blank: Array.from(x.options).filter((o) => !o.text.trim()).length, opts: Array.from(x.options).map((o) => o.text.trim()) }));
      const required = root.querySelectorAll('[required], .req, [class*="required"], label .smyk-req, abbr[title*="required" i]').length + (root.innerText.match(/\*/g) || []).length;
      const submit = Array.from(root.querySelectorAll('button')).filter(vis).find((b) => /submit|save|send|record|log|request|apply/i.test(b.innerText));
      const guide = /(proof|bill|utr|screenshot|receipt|photo)/i.test(root.innerText);
      return { title: (root.querySelector('h1,h2,h3,h4') || {}).innerText || '', fields: fields.length, clipped, selects, required, hasSubmit: Boolean(submit), guide, fid, courseListN: courseList ? courseList.options.length : null };
    }, id);
    check('forms', f.fields >= 2, where, `only ${f.fields} fields rendered`);
    check('forms', f.clipped.length === 0, where, 'clipped fields: ' + f.clipped.slice(0, 5).join(', '));
    check('forms', f.hasSubmit, where, 'no submit button');
    check('forms', f.required > 0, where, 'no required-field markers');
    for (const s of f.selects) {
      check('forms', s.n >= 2 && s.blank <= 1, where, `dropdown ${s.name} has ${s.n} options (${s.blank} blank)`);
      // Course pickers (not Course Category; the Free Woman scheme has exactly its two programmes).
      if (/course/i.test(s.name) && !/categor/i.test(s.name) && !/^fw_/.test(s.name) && s.n < 100) fail('forms', where, `course dropdown has ${s.n} courses (Course Master has ~399)`);
      if (/categor|head/i.test(s.name) && id === 'CENTER_EXPENSE') check('forms', s.n - s.blank >= 9, where, `expense heads: ${s.n - s.blank} (expected 9)`);
      if (/bank|account/i.test(s.name) && !/mode/i.test(s.name)) check('forms', s.n - s.blank >= 5, where, `bank accounts: ${s.n - s.blank} (expected 5)`);
      if (/branch/i.test(s.name) && world && world.partnerNames && world.partnerNames.size && f.fid === 'CENTER_EXPENSE') {
        const bleed = s.opts.filter((o) => world.partnerNames.has(o.toLowerCase()));
        check('forms', bleed.length === 0, where, `Partner branches in a Brand-Owned form: ${bleed.slice(0, 4).join(', ')}`);
      }
    }
    if (f.courseListN != null) check('forms', f.courseListN >= 100, where, `course list has ${f.courseListN} courses (Course Master has ~399)`);
    if (/EXPENSE|SETTLEMENT|PAYMENT|DUE_RECEIPT|NEW_ADMISSION/.test(id)) check('forms', f.guide, where, 'no proof / UTR guidance on a money form');
    reportAudit(where, await page.evaluate(pageAudit, auditOpts()), { skipHygiene: true });
    await reportLog(where, log);
  }
}

// ------------------------------------------------------------------------------------------------ 6. parity ----
async function checkParity(page, log, tag) {
  await nav(page, 'HOME');
  const pulse = await page.evaluate(() => {
    const t = (document.getElementById('smyk700AppleOsStage') || document.body).innerText;
    const rev = (t.match(/BRAND-OWNED REVENUE[\s\S]{0,80}?₹\s?([\d,]{5,})/i) || [])[1] || '';
    const appr = (t.match(/(\d[\d,]*)\s+Pending Approvals/i) || [])[1] || '';
    return { rev: rev.replace(/,/g, ''), appr: appr.replace(/,/g, '') };
  });
  // Ask Kanha's Live Snapshot reads the same server snapshot.
  const snap = await page.evaluate(async () => { const r = await fetch('/api/v12167/snapshot', { credentials: 'same-origin' }); return r.ok ? r.json() : null; }).catch(() => null);
  if (snap && snap.snapshot) {
    const s = snap.snapshot;
    const srvRev = String(Math.round(Number((s.revenue && (s.revenue.brandOwnedMtdRs || s.revenue.mtdRs)) || s.brandOwnedMtdRs || 0)));
    const srvAppr = String(Number((s.approvals && (s.approvals.dependentOnMe != null ? s.approvals.dependentOnMe : s.approvals.mine)) || s.pendingApprovals || 0));
    if (pulse.rev) check('parity', pulse.rev === srvRev, tag + ' · Pulse vs snapshot', `Brand-Owned MTD: Pulse ₹${pulse.rev} vs snapshot ₹${srvRev}`); else warn('parity', tag, 'Pulse revenue not found on screen');
    if (pulse.appr) check('parity', pulse.appr === srvAppr, tag + ' · Pulse vs snapshot', `Approvals: Pulse ${pulse.appr} vs snapshot ${srvAppr}`); else warn('parity', tag, 'Pulse approvals not found on screen');
    const bell = await page.evaluate(() => { const b = document.querySelector('#smyk910HdrActionsPill'); return b ? b.innerText.replace(/[^\d+]/g, '') : ''; });
    if (bell && pulse.appr) check('parity', bell === pulse.appr || (bell === '99+' && Number(pulse.appr) > 99), tag + ' · bell vs Pulse', `bell shows ${bell}, Pulse approvals ${pulse.appr}`);
  } else warn('parity', tag, 'snapshot unavailable');
  // Benchmarks screen uses the same canonical metric.
  const bench = await page.evaluate(async () => { const r = await fetch('/api/v12163/metrics/canonical', { credentials: 'same-origin' }).catch(() => null); return r && r.ok ? r.json() : null; }).catch(() => null);
  if (bench && pulse.rev) {
    const v = String(Math.round(Number((bench.metrics && (bench.metrics.brandOwnedMtdRs || (bench.metrics.mtd && bench.metrics.mtd.collectedRs))) || bench.brandOwnedMtdRs || 0)));
    if (Number(v) > 0) check('parity', v === pulse.rev, tag + ' · Pulse vs Benchmarks', `Pulse ₹${pulse.rev} vs Benchmarks ₹${v}`);
  }
  await reportLog(tag + ' · parity', log);
}

// ------------------------------------------------------------------------------------------------ 7. roles ----
async function checkRole(browser, R, email, world) {
  const tag = R.label;
  if (!email) { warn('roles', tag, 'no identity configured — skipped'); return; }
  const ctx = await newContext(browser, VIEWPORTS[0]);
  const page = await ctx.newPage();
  const log = watchPage(page, tag);
  try {
    const s = await signIn(ctx, email);
    if (!check('roles', s.ok, tag, 'could not sign in: ' + s.why)) return;
    const bootMs = await bootPortal(page).catch((e) => { fail('roles', tag, 'portal did not open: ' + String(e.message).slice(0, 100)); return -1; });
    if (bootMs < 0) { await shot(page, 'role_' + R.key); return; }
    const items = await sidebarItems(page);
    for (const m of R.sidebarMust || []) check('roles', items.includes(m), tag, `should see ${m} (sidebar: ${items.join(', ')})`);
    for (const m of R.sidebarNever || []) check('roles', !items.includes(m), tag, `must NOT see ${m}`);
    for (const [url, want] of R.api || []) {
      const got = await page.evaluate(async (u) => { const r = await fetch(u, { credentials: 'same-origin' }); return r.status; }, url).catch(() => 0);
      check('roles', got === want, tag, `${url} → ${got} (expected ${want})`);
    }
    if (R.key !== 'cmd') {
      const v = await page.evaluate(async (u) => { const r = await fetch(u, { credentials: 'same-origin' }); let j = null; try { j = await r.json(); } catch (_e) { j = null; } const subs = j && (j.allowedSubTabs || (j.viewer && j.viewer.allowedSubTabs)); return { s: r.status, subs: Array.isArray(subs) ? subs : null }; }, VAULT_PROBE).catch(() => ({ s: 0, subs: null }));
      if (VAULT_ASSETS_ONLY.has(R.key)) check('roles', v.s === 403 || (v.s === 200 && (!v.subs || (v.subs.length === 1 && v.subs[0] === 'ASSETS'))), tag, `MM vault → ${v.s} ${v.subs ? v.subs.join(',') : ''} (Assets only)`);
      else check('roles', v.s === 403 || v.s === 401, tag, `private vault ${VAULT_PROBE} → ${v.s} (must be 403)`);
    }
    if (R.key === 'arpita') {
      // v12.1.69: zero paid features — the Right-Edge Dock AI Agent button is never shown to a Partner.
      await page.waitForTimeout(1500);
      const dock = await page.evaluate(() => Array.from(document.querySelectorAll('#smyk12127EdgeTalkingAgentBtn, [data-edge-btn="TALKING_AI_AGENT"]')).filter((b) => { const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(b).visibility !== 'hidden'; }).length).catch(() => -1);
      check('roles', dock === 0, tag, `dock AI Agent button visible to a Partner (${dock})`);
    }
    if (R.key === 'arpita' && world && world.brandOwnedNames && world.brandOwnedNames.size) {
      const leak = await page.evaluate((names) => { const t = (document.getElementById('smyk700AppleOsStage') || document.body).innerText.toLowerCase(); return names.filter((n) => n.length > 8 && t.includes(n)).slice(0, 5); }, Array.from(world.brandOwnedNames));
      check('roles', leak.length === 0, tag, 'Brand-Owned centres visible to a Partner: ' + leak.join(', '));
    }
    // A short walk: first four modules the role can open.
    await walkModules(page, log, tag, { only: items.slice(0, 4), minItems: 1, skipHygiene: false });
  } catch (e) {
    fail('roles', tag, 'robot error: ' + String(e.message).slice(0, 160));
    await shot(page, 'role_' + R.key);
  } finally { await ctx.close(); }
}

// ------------------------------------------------------------------------------------------------ v12.1.69 ----
// Opens the Studio the way a person does — never through a JS shortcut:
//   desktop: hover the right edge (the dock tucks off-screen until hovered), then click 🎙️ AI Agent;
//   phone (≤768 px, no Right-Edge Dock): bottom dock ⋯ More → 🎙️ AI Agent — Voice AI Studio.
async function openStudioFromDock(page) {
  const vp = page.viewportSize() || VIEWPORTS[0];
  let found = false;
  if (vp.width <= 768) {
    const more = await page.$('#smyk1214DockMoreBtn');
    if (more) {
      await more.click({ timeout: 4000 }).catch(() => {});
      const b = await page.waitForSelector('#s169MoreStudioBtn', { state: 'visible', timeout: 4000 }).catch(() => null);
      if (b) { found = true; await b.click({ timeout: 4000 }).catch(() => {}); }
    }
  } else {
    await page.mouse.move(vp.width - 3, Math.round(vp.height / 2));
    await sleep(700);
    const btn = await page.$('#smyk12127EdgeTalkingAgentBtn, [data-edge-btn="TALKING_AI_AGENT"]');
    if (btn) { found = true; await btn.click({ timeout: 4000 }).catch(() => {}); }
  }
  for (let i = 0; i < 60; i++) { const n = await page.evaluate(() => document.querySelectorAll('#s169Studio:not([hidden]) .s169-agent').length).catch(() => 0); if (n) return { viaDock: found, agents: n }; await sleep(100); }
  return { viaDock: found, agents: 0 };
}
async function checkStudio(page, log, tag) {
  await nav(page, 'HOME');
  const o = await openStudioFromDock(page);
  check('studio', o.viaDock, tag, 'Right-Edge Dock AI Agent button not found');
  check('studio', o.agents === 4, tag, `Voice AI Studio shows ${o.agents} agents (CMD expects Priya, Riya, Meera, Ananya)`);
  const info = await page.evaluate(() => ({ names: Array.from(document.querySelectorAll('#s169Studio .s169-agent b')).map((b) => b.textContent.trim()), nums: Array.from(document.querySelectorAll('#s169Studio .s169-num')).map((x) => x.textContent), policy: (document.querySelector('#s169Studio [data-s169-policy]') || {}).textContent || '' }));
  check('studio', ['Priya', 'Riya', 'Meera', 'Ananya'].every((n) => info.names.includes(n)), tag, 'agents: ' + info.names.join(', '));
  check('studio', info.nums.every((t) => /\+91\d{10}/.test(t) && /taught/.test(t)), tag, 'every agent shows its desk number and taught count');
  check('studio', /1 AI call at a time/.test(info.policy), tag, 'calling policy strip missing: ' + info.policy.slice(0, 80));
  await page.click('#s169Studio [data-s169-desk="student_leads"]').catch(() => {});
  await page.waitForTimeout(300);
  const sw = await page.evaluate(() => (document.querySelector('#s169Studio .s169-agent.on b') || {}).textContent || '');
  check('studio', sw === 'Riya', tag, 'switcher did not select Riya: ' + sw);
  await page.click('#s169Studio .s169-prompt').catch(() => {}); await page.waitForTimeout(150);
  check('studio', await page.evaluate(() => { const e = document.getElementById('s169Studio'); return Boolean(e && !e.hidden); }), tag, 'a click inside the Studio closed it');
  await page.keyboard.press('Escape'); await page.waitForTimeout(200);
  check('studio', await page.evaluate(() => { const e = document.getElementById('s169Studio'); return !e || e.hidden; }), tag, 'Esc did not close the Studio');
  await openStudioFromDock(page);
  await page.click('#s169Studio [data-s169="close"]').catch(() => {}); await page.waitForTimeout(200);
  check('studio', await page.evaluate(() => { const e = document.getElementById('s169Studio'); return !e || e.hidden; }), tag, '× did not close the Studio');
  await reportLog(tag + ' · Studio', log);
}
async function checkMobile(page, log, tag) {
  for (const m of ['HOME', 'LEADS', 'STUDENTS', 'TASKS']) {
    await nav(page, m).catch(() => {});
    await waitStage(page, 8000).catch(() => {});
    await page.waitForTimeout(400);
    const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, w: window.innerWidth }));
    check('mobile', o.sw <= o.w + 1, `${tag} · ${m}`, `page scrolls sideways (${o.sw} px wide on a ${o.w} px screen)`);
  }
  const s = await openStudioFromDock(page);
  check('mobile', s.agents === 4, tag, `Studio did not open from the dock on a phone (${s.agents} agents)`);
  const g = await page.evaluate(() => {
    const st = document.getElementById('s169Studio'); if (!st) return null;
    const r = st.getBoundingClientRect();
    const small = Array.from(st.querySelectorAll('.s169-btn, .s169-x, .s169-agent, .s169-mini, .s169-link, .s169-pill, .s169-chk')).filter((b) => { const q = b.getBoundingClientRect(); return q.width > 0 && (q.height < 44 || q.width < 44); }).map((b) => (b.textContent || '').trim().slice(0, 16) + ' ' + Math.round(b.getBoundingClientRect().width) + 'x' + Math.round(b.getBoundingClientRect().height));
    return { w: Math.round(r.width), vw: window.innerWidth, sw: st.scrollWidth, cw: st.clientWidth, small };
  });
  check('mobile', g && g.w >= g.vw - 1, tag, `Studio is not a full-width sheet (${g && g.w} of ${g && g.vw} px)`);
  check('mobile', g && g.sw <= g.cw + 1, tag, 'Studio scrolls sideways');
  check('mobile', g && g.small.length === 0, tag, 'tap targets under 44 px: ' + (g ? g.small.slice(0, 6).join(' | ') : ''));
  await page.keyboard.press('Escape').catch(() => {});
  await reportLog(tag, log);
}

// ------------------------------------------------------------------------------------------------ public sweep ----
async function publicSweep(browser) {
  const ctx = await newContext(browser, VIEWPORTS[0]);
  const page = await ctx.newPage();
  const log = watchPage(page, 'signed out');
  try {
    await page.addInitScript(() => { try { localStorage.setItem('smyk.uiTheme', 'glass'); } catch (_e) { /* */ } });
    const resp = await page.goto(BASE + '/', { waitUntil: 'commit', timeout: 60000 });
    check('public', resp && resp.status() === 200, 'signed out · /', 'home page status ' + (resp && resp.status()));
    // The theme is on <html> before the first stylesheet paints (inline head script).
    const early = await page.evaluate(() => document.documentElement.getAttribute('data-ui-theme')).catch(() => null);
    await page.waitForLoadState('domcontentloaded');
    const late = await page.evaluate(() => document.documentElement.getAttribute('data-ui-theme'));
    check('themes', early === 'glass' || late === 'glass', 'signed out · theme boot', `data-ui-theme early=${early} late=${late} (expected glass, no flash)`);
    const html = await (await ctx.request.get(BASE + '/', { headers: keyHeaders() })).text();
    const head = html.slice(0, html.indexOf('</head>'));
    const bootIdx = head.indexOf('smykUiThemeBootV12168'); const cssIdx = head.search(/<link[^>]+rel="stylesheet"/);
    check('themes', bootIdx > 0 && (cssIdx < 0 || bootIdx < cssIdx), 'signed out · theme boot', 'theme boot script must come before the first stylesheet');
    await page.waitForTimeout(4000);
    await reportLog('signed out · /', log);
    const probes = [['/api/v12168/settings', 401], ['/api/v12168/autofix/status', 401], ['/api/v12167/snapshot', 401], ['/verify-receipt/TEST', 403], ['/api/v12132/receipts/render/TEST', 403], ['/wp-login.php', 410], ['/wp-login.php?_subdomain=jobs', 410]];
    for (const [u, want] of probes) { const r = await ctx.request.get(BASE + u, { maxRedirects: 0, headers: keyHeaders() }).catch(() => null); check('public', r && r.status() === want, 'signed out · ' + u, `→ ${r ? r.status() : 'no answer'} (expected ${want})`); }
  } catch (e) { fail('public', 'signed out', 'robot error: ' + String(e.message).slice(0, 160)); }
  finally { await ctx.close(); }
}

// ------------------------------------------------------------------------------------------------ world (masters) ----
async function loadWorld(page) {
  const w = { partnerNames: new Set(), brandOwnedNames: new Set() };
  const d = await page.evaluate(async () => { const r = await fetch('/api/v12167/branch-names', { credentials: 'same-origin' }).catch(() => null); return r && r.ok ? r.json() : null; }).catch(() => null);
  const rows = (d && (d.items || d.branches || d.rows)) || [];
  for (const b of rows) {
    const nm = String(b.name || b.branchName || b.label || '').trim().toLowerCase(); if (!nm) continue;
    const cat = String(b.category || b.world || b.kind || '').toUpperCase();
    if (/PARTNER|FRANCHISE|JV/.test(cat)) w.partnerNames.add(nm); else if (/BRAND/.test(cat)) w.brandOwnedNames.add(nm);
  }
  return w;
}

// ------------------------------------------------------------------------------------------------ scorecard ----
function writeScorecard(meta) {
  fs.mkdirSync(OUT, { recursive: true });
  const fails = findings.filter((f) => f.level === 'FAIL');
  const warns = findings.filter((f) => f.level === 'WARN');
  const green = fails.length === 0 && meta.ran;
  const rows = Object.entries(sections).map(([k, v]) => `| ${k} | ${v.pass} | ${v.fail} | ${v.warn} | ${v.fail ? '❌' : '✅'} |`);
  const md = [
    `# UX Robot Scorecard — ${VER}`,
    '',
    `**Target:** ${meta.base} · **Mode:** ${meta.mode} · **When:** ${new Date().toISOString()} · **Duration:** ${(meta.ms / 1000).toFixed(1)} s`,
    `**Verdict:** ${green ? '🟢 GREEN' : '🔴 RED'} — ${checks.passed}/${checks.total} checks passed, ${fails.length} failures, ${warns.length} warnings`,
    `**Writes blocked by the robot:** ${meta.blocked} (the robot never writes)`,
    '',
    '| Area | Passed | Failed | Warnings | |', '|---|---|---|---|---|', ...rows,
    '',
    fails.length ? '## Failures' : '## Failures — none',
    ...fails.slice(0, 60).map((f) => `- **${f.section}** · ${f.where} — ${f.what}`),
    '',
    warns.length ? '## Warnings' : '',
    ...warns.slice(0, 30).map((f) => `- ${f.section} · ${f.where} — ${f.what}`),
    ''
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'scorecard.md'), md);
  const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  fs.writeFileSync(path.join(OUT, 'scorecard.html'), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>UX Robot ${VER}</title><style>body{font:14px/1.45 -apple-system,Segoe UI,Roboto,sans-serif;max-width:980px;margin:24px auto;padding:0 16px;color:#0f172a}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #e2e8f0;padding:6px 8px;text-align:left}.g{color:#047857}.r{color:#b91c1c}li{margin:3px 0}</style></head><body><h1>UX Robot Scorecard — ${VER}</h1><p>${esc(meta.base)} · ${esc(meta.mode)} · ${(meta.ms / 1000).toFixed(1)} s</p><h2 class="${green ? 'g' : 'r'}">${green ? 'GREEN' : 'RED'} — ${checks.passed}/${checks.total} passed · ${fails.length} failures · ${warns.length} warnings</h2><table><tr><th>Area</th><th>Passed</th><th>Failed</th><th>Warnings</th></tr>${Object.entries(sections).map(([k, v]) => `<tr><td>${esc(k)}</td><td>${v.pass}</td><td class="${v.fail ? 'r' : ''}">${v.fail}</td><td>${v.warn}</td></tr>`).join('')}</table><h3>Failures</h3><ul>${fails.slice(0, 60).map((f) => `<li><b>${esc(f.section)}</b> · ${esc(f.where)} — ${esc(f.what)}</li>`).join('') || '<li>none</li>'}</ul></body></html>`);
  fs.writeFileSync(path.join(OUT, 'scorecard.json'), JSON.stringify({ version: VER, base: meta.base, mode: meta.mode, green, ms: meta.ms, checks, sections, findings }, null, 1));
  return { green, md };
}

// ------------------------------------------------------------------------------------------------ main ----
async function main() {
  const t0 = now();
  const { chromium } = loadPlaywright();
  let browser;
  try { browser = await chromium.launch({ channel: process.env.SAMYAK_UX_ROBOT_CHANNEL || 'chrome', headless: !HEADED }); }
  catch (_e) { browser = await chromium.launch({ headless: !HEADED }); }
  const meta = { base: BASE, mode: IS_LOCAL ? 'local (loopback sessions)' : (REMOTE_COOKIE ? 'remote (signed in)' : 'remote (signed out)'), ms: 0, blocked: 0, ran: true };
  try {
    await publicSweep(browser);
    const canSignIn = IS_LOCAL || Boolean(REMOTE_COOKIE);
    if (canSignIn) {
      const ids = await pickStaffFromDb(loadIdentities());
      // ---- CMD full walk (1440×900, Pro sidebar, default theme)
      const ctx = await newContext(browser, VIEWPORTS[0]);
      const page = await ctx.newPage();
      const log = watchPage(page, 'CMD');
      const s = await signIn(ctx, ids.cmd);
      if (check('roles', s.ok, 'CMD', 'could not sign in: ' + s.why)) {
        const bootMs = await bootPortal(page, 'executive');
        check('navigation', bootMs < 30000, 'CMD · boot', `portal took ${bootMs} ms to open`);
        const world = await loadWorld(page);
        await setLayout(page, 'pro');
        const safe = async (section, where, fn) => { try { await fn(); } catch (e) { fail(section, where, 'robot error: ' + String(e && e.message).split('\n')[0].slice(0, 160)); await shot(page, where); await page.keyboard.press('Escape').catch(() => {}); } };
        await safe('navigation', 'CMD 1440 Pro · walk', () => walkModules(page, log, 'CMD 1440 Pro', { subtabs: !QUICK }));
        await safe('navigation', 'CMD · Back / Ctrl+K', () => checkBackAndCtrlK(page, log, 'CMD 1440 Pro'));
        await safe('parity', 'CMD · parity', () => checkParity(page, log, 'CMD'));
        for (const P of POPUPS) await safe('popups', 'CMD · ' + P.name, () => checkPopup(page, log, 'CMD', P));
        for (const m of FILTER_MODULES) await safe('filters', 'CMD · ' + m + ' filters', () => checkFilters(page, log, 'CMD', m));
        await safe('forms', 'CMD · forms', () => checkForms(page, log, 'CMD', world));
        // Themes: no table row / list ever carries backdrop-filter; shell layers do in Apple Glass.
        for (const th of THEMES) {
          await page.evaluate((t) => { if (window.SamyakV12168 && window.SamyakV12168.setTheme) window.SamyakV12168.setTheme(t); else document.documentElement.setAttribute('data-ui-theme', t); }, th);
          await page.waitForTimeout(600);
          const tc = await page.evaluate(() => {
            const blurRows = Array.from(document.querySelectorAll('tr, td, li, [class*="row"]')).filter((e) => { const v = getComputedStyle(e).backdropFilter; return v && v !== 'none'; }).length;
            const shell = ['#smyk700AppleHeader', '#smyk12153Sidebar'].map((s) => { const e = document.querySelector(s); return e ? getComputedStyle(e).backdropFilter : 'missing'; });
            return { attr: document.documentElement.getAttribute('data-ui-theme'), blurRows, shell };
          });
          check('themes', tc.attr === th, `theme ${th}`, `data-ui-theme=${tc.attr}`);
          check('themes', tc.blurRows === 0, `theme ${th}`, `${tc.blurRows} table rows / list items carry backdrop-filter`);
          if (th === 'glass') check('themes', tc.shell.every((v) => /blur/.test(v)), `theme ${th}`, 'shell layers not frosted: ' + tc.shell.join(' / '));
        }
        await safe('studio', 'CMD · Voice AI Studio', () => checkStudio(page, log, 'CMD 1440'));
        meta.blocked += ctx.__blocked.length;
        await ctx.close();
        // ---- Mobile 390×844 (v12.1.69): no sideways scroll on the main modules, Studio as a full-width sheet, 44 px taps.
        {
          const cm = await browser.newContext({ viewport: MOBILE_VIEWPORT, isMobile: true, hasTouch: true, deviceScaleFactor: 2, locale: 'en-IN', timezoneId: 'Asia/Kolkata' });
          cm.__blocked = [];
          await cm.route('**/*', (route) => {
            const req = route.request(); let u; try { u = new URL(req.url()); } catch (_e) { return route.abort(); }
            if (u.protocol === 'data:' || u.protocol === 'blob:') return route.continue();
            if (u.origin !== ORIGIN) return route.abort();
            const headers = Object.assign({}, req.headers()); if (ORIGIN_KEY && !IS_LOCAL) headers['x-samyak-origin-key'] = ORIGIN_KEY;
            if (req.method() !== 'GET' && req.method() !== 'HEAD' && u.pathname.startsWith('/api/') && u.pathname !== '/api/auth/gate-session') { cm.__blocked.push(req.method() + ' ' + u.pathname); return route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"robotBlocked":true}' }); }
            return route.continue({ headers });
          });
          const pm = await cm.newPage(); const lm = watchPage(pm, 'mobile');
          try {
            await signIn(cm, ids.cmd); await bootPortal(pm, 'executive');
            await checkMobile(pm, lm, 'CMD 390 mobile');
          } catch (e) { fail('mobile', 'CMD 390 mobile', 'robot error: ' + String(e.message).slice(0, 140)); await shot(pm, 'mobile'); }
          meta.blocked += cm.__blocked.length; await cm.close();
        }
        // ---- Matrix: 2 viewports × 2 layouts × 3 themes on the busiest modules (geometry + contrast)
        if (!QUICK) {
          for (const vp of VIEWPORTS) {
            for (const layout of ['pro', 'classic']) {
              for (const th of THEMES) {
                const c2 = await newContext(browser, vp); const p2 = await c2.newPage(); const l2 = watchPage(p2, 'matrix');
                const tag = `CMD ${vp.width} ${layout} ${th}`;
                try {
                  await signIn(c2, ids.cmd); await bootPortal(p2, th);
                  const ok = await setLayout(p2, layout);
                  if (layout === 'classic' && !ok) { warn('navigation', tag, 'Classic top bar could not be switched on'); }
                  if (layout === 'classic' && ok && vp.width === 1440 && th === 'executive') await walkClassicTopNav(p2, l2, tag);
                  else await walkModules(p2, l2, tag, { only: MATRIX_MODULES, skipHygiene: true, minItems: 0 });
                } catch (e) { fail('navigation', tag, 'robot error: ' + String(e.message).slice(0, 140)); await shot(p2, tag); }
                meta.blocked += c2.__blocked.length; await c2.close();
              }
            }
          }
        }
        // ---- Roles (4 at a time)
        const plan = ROLE_PLAN.filter((R) => R.key !== 'cmd' && (!ROLE_FILTER || ROLE_FILTER.includes(R.key)));
        for (let i = 0; i < plan.length; i += 4) await Promise.all(plan.slice(i, i + 4).map((R) => checkRole(browser, R, ids[R.key], world)));
      } else await shot(page, 'cmd_signin');
    } else {
      warn('roles', 'remote', 'signed-out sweep only (set SAMYAK_UX_ROBOT_COOKIE for a signed-in remote walk)');
    }
  } finally { await browser.close(); }
  meta.ms = now() - t0;
  const sc = writeScorecard(meta);
  if (ARGV.includes('--json')) process.stdout.write(JSON.stringify({ green: sc.green, checks, sections, failures: findings.filter((f) => f.level === 'FAIL').length }) + '\n');
  else process.stdout.write(sc.md.split('\n').slice(0, 80).join('\n') + `\n\nScorecard: ${path.join(OUT, 'scorecard.md')}\n`);
  return sc.green ? 0 : 1;
}

if (require.main === module) {
  main().then((code) => process.exit(code)).catch((e) => { process.stderr.write('UX robot could not run: ' + red(e && e.message) + '\n'); process.exit(2); });
}
/** Plain-words check on a block of text (drawers / popups that live outside the stage). */
function hygieneText(where, text) {
  const hits = [];
  for (const line of String(text || '').split(/\n+/)) { const m = line.match(JARGON_RE); if (m) hits.push(`"${m[0]}" in "${line.trim().slice(0, 70)}"`); }
  check('hygiene', hits.length === 0, where, 'system words shown: ' + hits.slice(0, 4).join(' | '), { all: hits });
}

module.exports = { pageAudit, JARGON_RE, RAW_ENUM_RE, ROLE_PLAN, THEMES, writeScorecard };
// v12.1.73: shared with the release-rule full-coverage robot (samyak_release_full_coverage_robot.js).
module.exports = { loadIdentities, ROLE_PLAN };
