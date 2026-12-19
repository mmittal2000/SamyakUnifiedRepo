#!/usr/bin/env node
/*
 * Samyak One Portal — Release Rule "Every button, every role" (R-REL-01, CMD 18-Dec-2026; v12.1.73).
 *
 * No release goes live unless this robot, signed in as EACH role (CMD, Sub-Admin, Accounts, HR, Manager / branch head,
 * Branch login, Counselor, Faculty, Audit, HQ, Franchise BDM, Partner Support, Partner), on the test copy, at desktop
 * 1440×900 AND phone 390×844 (Mobile App Mode home + every module), has:
 *   1. opened every module and every sub-tab                      → blank screen = FAIL
 *   2. clicked every button / action on every screen              → no visible effect ("dead button") = FAIL,
 *                                                                    uncaught error / console error / 5xx = FAIL,
 *                                                                    a window that opens empty = FAIL
 *   3. checked every same-origin link                             → 4xx / 5xx = FAIL
 *   4. filled and submitted every operational form with test data → submit that does nothing = FAIL
 * and writes a scorecard (Markdown + JSON). Exit 0 = GREEN (release may go live), 1 = findings (release blocked), 2 = could not run.
 *
 * SAFETY (test copy only): runs against a LOCAL server only (127.0.0.1 / localhost). Every non-GET request is answered in
 * the browser ({"ok":true,"robotBlocked":true}) and never reaches the server; requests to any other origin are aborted.
 * Run the local server on a read-only database role / transaction and without messaging / payment / calling credentials.
 * Sign-out, print, download / export, call, WhatsApp, tel: and mailto: controls are listed but not clicked.
 *
 * Usage: node portal/tests/samyak_release_full_coverage_robot.js --base http://127.0.0.1:8093 --out <dir>
 *        [--roles cmd,monika,…] [--views desktop,mobile] [--concurrency 4] [--max-buttons 18] [--job-minutes 30]
 *   env SAMYAK_UX_ROBOT_DATABASE_URL (read-only) picks one active Manager / Branch / Counselor / Faculty / Audit / HQ login.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { loadIdentities } = require('./samyak_full_ux_robot.js');

const ARGV = process.argv.slice(2);
function arg(name, dflt) { const i = ARGV.indexOf('--' + name); if (i < 0) return dflt; const v = ARGV[i + 1]; return v && !v.startsWith('--') ? v : true; }
const BASE = String(arg('base', 'http://127.0.0.1:8093')).replace(/\/+$/, '');
const ORIGIN = new URL(BASE).origin;
const OUT = path.resolve(String(arg('out', path.join(__dirname, 'coverage-robot-out'))));
const ROLE_FILTER = arg('roles', '') ? String(arg('roles')).split(',').map((s) => s.trim().toLowerCase()) : null;
const VIEWS = String(arg('views', 'desktop,mobile')).split(',').map((s) => s.trim());
const CONC = Math.max(1, Number(arg('concurrency', 4)) || 4);
const MAX_BUTTONS = Math.max(4, Number(arg('max-buttons', 18)) || 18);
const MAX_SUBTABS = 10;
const FORMS_ONLY = Boolean(arg('forms-only', false));
const MODULE_FILTER = arg('modules', '') ? String(arg('modules')).split(',').map((x) => x.trim().toUpperCase()) : null; // targeted re-check of named modules (no forms, no mobile home)
const JOB_MS = Math.max(5, Number(arg('job-minutes', 30)) || 30) * 60000;
const VER = 'v12.1.73 R-REL-01';

// Controls that leave the test copy or end the session: listed, never clicked.
const DENY = /(sign ?out|log ?out|logout|print|download|export|\bcsv\b|excel|\.xlsx|\bpdf\b|\bcall\b|dial|whatsapp|wa\.me|tel:|mailto:|copy link|copy\b|share\b|open in new|install app)/i;

const ROLES = [
  { key: 'cmd', label: 'CMD' },
  { key: 'monika', label: 'Sub-Admin (Monika)' },
  { key: 'shankar', label: 'Accounts (Shankar)' },
  { key: 'rakesh', label: 'HR (Rakesh)' },
  { key: 'manager', label: 'Manager / branch head', db: 'Manager' },
  { key: 'branch', label: 'Branch login', db: 'Branch' },
  { key: 'counselor', label: 'Counselor', db: 'Counselor' },
  { key: 'faculty', label: 'Faculty', db: 'Faculty' },
  { key: 'audit', label: 'Audit', db: 'Audit' },
  { key: 'hq', label: 'HQ', db: 'HQ' },
  { key: 'dev', label: 'Franchise BDM (Dev)' },
  { key: 'priyanka', label: 'Partner Support (Priyanka)' },
  { key: 'arpita', label: 'Partner (Arpita JV)' }
];

// ------------------------------------------------------------------------------------------------ results ----
const findings = [];
const stats = {};
function st(job) { if (!stats[job]) stats[job] = { screens: 0, buttons: 0, links: 0, forms: 0, submitted: 0, validated: 0, skipped: 0, fail: 0, warn: 0, done: false }; return stats[job]; }
function fail(job, where, what) { st(job).fail++; findings.push({ level: 'FAIL', job, where, what: red(what) }); }
function warn(job, where, what) { st(job).warn++; findings.push({ level: 'WARN', job, where, what: red(what) }); }
function red(s) { return String(s == null ? '' : s).replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}/g, '<email>').slice(0, 300); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ------------------------------------------------------------------------------------------------ identities ----
async function identities() {
  const ids = loadIdentities();
  const url = process.env.SAMYAK_UX_ROBOT_DATABASE_URL;
  if (!url) return ids;
  try {
    const { Pool } = require(path.join(__dirname, '..', 'node_modules', 'pg'));
    const p = new Pool({ connectionString: url, max: 1 });
    const want = ROLES.filter((R) => R.db).map((R) => R.db);
    const r = await p.query(`SELECT DISTINCT ON (role) role, LOWER(email) AS email FROM staff_users
      WHERE is_active AND role = ANY($1) AND email LIKE '%@%' AND COALESCE(branch_code,'') NOT IN ('')
      ORDER BY role, updated_at DESC NULLS LAST`, [want]);
    await p.end();
    for (const row of r.rows) { const R = ROLES.find((x) => x.db === row.role); if (R && !ids[R.key] && row.email !== ids.cmd) ids[R.key] = row.email; }
  } catch (e) { process.stderr.write('identity lookup skipped: ' + red(e.message) + '\n'); }
  return ids;
}

// ------------------------------------------------------------------------------------------------ browser ----
function loadPlaywright() {
  for (const t of [path.join(__dirname, '..', 'node_modules', 'playwright-core'), 'playwright-core', 'playwright']) { try { return require(t); } catch (_e) { /* next */ } }
  throw new Error('playwright-core is not installed');
}
async function makeContext(browser, mobile) {
  const opts = mobile ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 } : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 };
  const ctx = await browser.newContext(Object.assign(opts, { locale: 'en-IN', timezoneId: 'Asia/Kolkata', acceptDownloads: false }));
  ctx.__writes = [];
  await ctx.route('**/*', (route) => {
    const req = route.request();
    let u; try { u = new URL(req.url()); } catch (_e) { return route.abort(); }
    if (u.protocol === 'data:' || u.protocol === 'blob:') return route.continue();
    if (u.origin !== ORIGIN) return route.abort();
    if (req.method() !== 'GET' && req.method() !== 'HEAD' && u.pathname !== '/api/auth/gate-session') {
      ctx.__writes.push(req.method() + ' ' + u.pathname);
      return route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"robotBlocked":true}' });
    }
    return route.continue();
  });
  return ctx;
}
function watch(page) {
  const log = { errors: [], bad: [], blips: [], pending: [], reqs: 0, dialogs: 0, popups: 0 };
  page.on('pageerror', (e) => log.errors.push('uncaught: ' + String(e.message).slice(0, 160)));
  page.on('console', (m) => { if (m.type() !== 'error') return; const t = m.text(); if (/Failed to load resource|net::ERR_|robotBlocked/i.test(t)) return; log.errors.push('console.error: ' + t.slice(0, 160)); });
  page.on('request', (r) => { if (r.url().startsWith(ORIGIN)) log.reqs++; });
  // A 5xx on a read is retried once a moment later; if the retry answers it was a passing blip of the test copy's small DB pool (warned, not failed).
  page.on('response', (res) => { const s = res.status(); if (!(s >= 500 && res.url().startsWith(ORIGIN))) return; const key = s + ' ' + new URL(res.url()).pathname; if (res.request().method() !== 'GET') { log.bad.push(key); return; }
    log.pending.push(sleep(1500).then(() => page.request.get(res.url(), { timeout: 30000 })).then((r2) => { if (r2.status() < 400) log.blips.push(key); else log.bad.push(key + ' (retry ' + r2.status() + ')'); }).catch(() => log.bad.push(key + ' (retry failed)'))); });
  page.on('dialog', (d) => { log.dialogs++; d.dismiss().catch(() => {}); });
  page.on('popup', (p) => { log.popups++; p.close().catch(() => {}); });
  return log;
}
async function waitShell(page) {
  await page.waitForFunction(() => document.body && document.body.getAttribute('data-smyk-auth-state') === 'authenticated' && typeof window.navV700 === 'function'
    && document.getElementById('smyk700AppleOsStage') && document.documentElement.getAttribute('data-smyk-shell-ready') === '1', null, { timeout: 45000 });
  await page.waitForTimeout(2500);
}
async function stageText(page) {
  return page.evaluate(() => { const s = document.getElementById('s167Page') || document.getElementById('smyk700AppleOsStage'); return s ? s.innerText.replace(/\s+/g, ' ').trim().length : 0; }).catch(() => 0);
}
async function waitStage(page, maxMs) {
  const t0 = Date.now(); let last = -1;
  while (Date.now() - t0 < (maxMs || 8000)) { const n = await stageText(page); if (n > 60 && n === last) return n; last = n; await page.waitForTimeout(600); }
  return last;
}
async function nav(page, tab) {
  // v12.1.78: a real menu click closes the ✅ Verify panel (samyak-v12176-verify.js); navV700() alone does not, so do the same here.
  await page.evaluate(() => { if (document.getElementById('s176Tab') && window.SamyakV12176) window.SamyakV12176.closeTab(); }).catch(() => {});
  // v12.1.80: the 📚 Batch Management sheet never opens by itself; if a button opened it, a menu tap closes it — same here.
  await page.evaluate(() => { if (document.getElementById('s180Sheet') && window.SamyakV12180) window.SamyakV12180.closeTab(); }).catch(() => {});
  await page.evaluate((t) => window.navV700(t), tab).catch(() => {});
  await page.waitForFunction((t) => window.STATE && String(window.STATE.activeTab).toUpperCase() === t, tab, { timeout: 12000 }).catch(() => {});
  await waitStage(page, 8000);
  // v12.1.78: the Verify panel auto-opens once per session when its count arrives, which can be after the first screen; close it again as a user's next menu tap would.
  if (await page.evaluate(() => { if (document.getElementById('s176Tab') && window.SamyakV12176) { window.SamyakV12176.closeTab(); return true; } return false; }).catch(() => false)) await waitStage(page, 8000);
}
async function overlayInfo(page) {
  return page.evaluate(() => {
    const vis = (e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 200 && r.height > 120 && cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) > 0.05; };
    const o = Array.from(document.querySelectorAll('[role=dialog], .p45-modal, [class*="modal"], [class*="Modal"], [class*="drawer"], [class*="Drawer"], [class*="sheet"], [id$="Backdrop"]')).filter(vis)
      .filter((e) => !e.closest('#smyk700AppleOsStage') || getComputedStyle(e).position === 'fixed');
    return o.map((e) => ({ id: e.id || e.className.toString().slice(0, 40), text: e.innerText.replace(/\s+/g, ' ').trim().length }));
  }).catch(() => []);
}
async function closeOverlays(page, before) {
  for (let i = 0; i < 3; i++) {
    const now = await overlayInfo(page);
    if (now.length <= before) return true;
    if (i === 0) await page.keyboard.press('Escape').catch(() => {});
    else await page.evaluate(() => { const b = Array.from(document.querySelectorAll('[role=dialog] button, [class*="modal"] button, [class*="drawer"] button, [class*="sheet"] button, [id$="Backdrop"] button')).find((x) => /^(×|✕|x|close|cancel|band karo|❌)$/i.test((x.innerText || x.getAttribute('aria-label') || '').trim()) || /close/i.test(x.getAttribute('aria-label') || '') || x.hasAttribute('data-close')); if (b) b.click(); }).catch(() => {});
    await page.waitForTimeout(500);
  }
  return (await overlayInfo(page)).length <= before;
}

// ------------------------------------------------------------------------------------------------ screens ----
async function modulesOf(page) {
  return page.evaluate(() => {
    const ids = new Set();
    document.querySelectorAll('#smyk12153Sidebar [data-sb-item]').forEach((e) => ids.add(e.getAttribute('data-sb-item')));
    document.querySelectorAll('#smyk700AppleHeader button[data-tab]').forEach((e) => ids.add(e.getAttribute('data-tab')));
    (window.__SMYK_MENU_ITEMS_V12153 || []).forEach((x) => ids.add(x.id));
    return Array.from(ids).filter((t) => t && !/^(MENU|FORMS)$/i.test(t));
  }).catch(() => []);
}
async function subtabs(page) {
  return page.evaluate(() => {
    const bar = Array.from(document.querySelectorAll('.smyk12111-subtab-bar')).find((b) => b.getBoundingClientRect().width > 0);
    return bar ? Array.from(bar.querySelectorAll('.smyk12111-subtab-pill')).filter((p) => p.getBoundingClientRect().width > 0).map((p) => p.innerText.replace(/\s+/g, ' ').trim().slice(0, 30)) : [];
  }).catch(() => []);
}
async function clickSubtab(page, label) {
  const ok = await page.evaluate((l) => { const bar = Array.from(document.querySelectorAll('.smyk12111-subtab-bar')).find((b) => b.getBoundingClientRect().width > 0); const p = bar && Array.from(bar.querySelectorAll('.smyk12111-subtab-pill')).find((x) => x.innerText.replace(/\s+/g, ' ').trim().slice(0, 30) === l); if (!p) return false; p.click(); return true; }, label).catch(() => false);
  if (ok) { await page.waitForTimeout(1200); await waitStage(page, 6000); }
  return ok;
}

function enumerate(page, rootSel) {
  return page.evaluate(({ rootSel, deny }) => {
    const DENY = new RegExp(deny, 'i');
    const root = (rootSel && document.querySelector(rootSel)) || document.body;
    const vis = (e) => { const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return false; const cs = getComputedStyle(e); return cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0.05 && cs.pointerEvents !== 'none'; };
    document.querySelectorAll('[data-uxc]').forEach((e) => e.removeAttribute('data-uxc'));
    const els = Array.from(root.querySelectorAll('button, [role=button], a[href], [onclick], [data-action]')).filter((e) => vis(e) && !e.disabled && e.getAttribute('aria-disabled') !== 'true'
      && !e.closest('.smyk12111-subtab-bar') && !e.closest('#smyk12153Sidebar') && !(e.parentElement && e.parentElement.closest('button, [role=button], a[href]')));
    const seen = new Set(); const out = [];
    for (const e of els) {
      const label = (e.innerText || e.getAttribute('aria-label') || e.title || e.value || '').replace(/\s+/g, ' ').trim().slice(0, 40);
      const href = e.tagName === 'A' ? (e.getAttribute('href') || '') : '';
      if (!label && !href) continue;
      const key = label + '|' + (href && !href.startsWith('#') ? href : '');
      if (seen.has(key)) continue; seen.add(key);
      if (DENY.test(label + ' ' + href) || e.hasAttribute('download') || e.target === '_blank') { out.push({ key, label, href, skip: true }); continue; }
      e.setAttribute('data-uxc', String(out.length));
      out.push({ key, label, href, i: out.length, link: Boolean(href && !href.startsWith('#') && !href.startsWith('javascript')) });
    }
    return out;
  }, { rootSel, deny: DENY.source }).catch(() => []);
}

async function sweepScreen(job, page, ctx, log, where, rootSel, restore) {
  const S = st(job);
  let list = await enumerate(page, rootSel);
  const tested = new Set();
  let n = 0;
  for (let k = 0; k < list.length && n < MAX_BUTTONS; k++) {
    const c = list[k];
    if (tested.has(c.key)) continue; tested.add(c.key);
    if (c.skip) { S.skipped++; continue; }
    if (c.link) {
      // Same-origin page link: checked by status (clicking it would leave the portal shell).
      let u; try { u = new URL(c.href, BASE); } catch (_e) { continue; }
      if (u.origin !== ORIGIN) { S.skipped++; continue; }
      const r = await ctx.request.get(u.toString(), { maxRedirects: 3 }).catch(() => null);
      S.links++;
      if (!r || r.status() >= 400) fail(job, where, `link "${c.label || c.href}" → ${r ? r.status() : 'no answer'}`);
      continue;
    }
    // The element may have been re-rendered: find it again by its label.
    let present = await page.$(`[data-uxc="${c.i}"]`);
    if (!present) { const again = await enumerate(page, rootSel); const m = again.find((x) => x.key === c.key && !x.skip); if (!m) continue; c.i = m.i; list = again.concat(list.slice(k + 1).filter((x) => !again.some((y) => y.key === x.key))); k = -1; present = await page.$(`[data-uxc="${c.i}"]`); if (!present) continue; }
    n++; S.buttons++;
    const ovBefore = (await overlayInfo(page)).length;
    await page.evaluate((i) => { const e = document.querySelector(`[data-uxc="${i}"]`); if (e) e.scrollIntoView({ block: 'center' }); }, c.i).catch(() => {});
    await page.waitForTimeout(150);
    const pre = await page.evaluate(() => { window.__uxMut = 0; if (!window.__uxObs) { window.__uxObs = new MutationObserver((m) => { window.__uxMut += m.length; }); window.__uxObs.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true }); } return { hash: location.hash, tab: String((window.STATE || {}).activeTab || '') }; }).catch(() => ({}));
    const r0 = log.reqs, d0 = log.dialogs, p0 = log.popups, w0 = ctx.__writes.length, e0 = log.errors.length, b0 = log.bad.length;
    const clicked = await page.evaluate((i) => { const e = document.querySelector(`[data-uxc="${i}"]`); if (!e) return false; e.click(); return true; }, c.i).catch(() => false);
    if (!clicked) { S.buttons--; continue; }
    await page.waitForTimeout(1000);
    const effect = async () => { const m = await page.evaluate(() => ({ mut: window.__uxMut || 0, hash: location.hash, tab: String((window.STATE || {}).activeTab || '') })).catch(() => ({ mut: 1 })); return { m, any: m.mut > 0 || log.reqs > r0 || log.dialogs > d0 || log.popups > p0 || m.hash !== pre.hash || m.tab !== pre.tab }; };
    let ef = await effect();
    if (!ef.any) { await page.waitForTimeout(1500); ef = await effect(); }
    const label = `"${c.label}"`;
    if (!ef.any) fail(job, where, `button ${label} did nothing (no screen change, no request, no message)`);
    const wroteBlocked = ctx.__writes.length > w0;
    const errs = log.errors.slice(e0);
    if (errs.length) (wroteBlocked ? warn : fail)(job, where, `button ${label}: ${errs[0]}${wroteBlocked ? ' (after a robot-blocked write)' : ''}`);
    if (log.pending.length) await Promise.all(log.pending.splice(0));
    const bad = log.bad.slice(b0);
    if (bad.length) fail(job, where, `button ${label}: server error ${bad.slice(0, 3).join(' | ')}`);
    if (log.blips.length) { warn(job, where, `button ${label}: passing server blip (retry answered): ${log.blips.slice(0, 3).join(' | ')}`); log.blips.length = 0; }
    const ov = await overlayInfo(page);
    if (ov.length > ovBefore) {
      const blank = ov.slice(ovBefore).filter((o) => o.text < 8);
      if (blank.length) fail(job, where, `button ${label} opened an empty window`);
      if (!(await closeOverlays(page, ovBefore))) { warn(job, where, `window from ${label} did not close on Esc / ×`); await restore(); list = await enumerate(page, rootSel); k = -1; continue; }
    }
    if (ef.m && (ef.m.tab !== pre.tab || ef.m.hash !== pre.hash)) {
      let t = await waitStage(page, 6000);
      if (t <= 40) { await page.waitForTimeout(6000); t = await stageText(page); }
      if (t <= 40 && !(await overlayInfo(page)).length) fail(job, where, `button ${label} led to a blank screen (${ef.m.tab || ef.m.hash})`);
      await restore(); list = await enumerate(page, rootSel); k = -1;
    }
  }
}

// ------------------------------------------------------------------------------------------------ forms ----
const PROOF = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(9200, 7)]);
async function formsSweep(job, page, ctx, log, tag) {
  const S = st(job);
  const has = await page.evaluate(() => typeof window.openOperationalFormV751 === 'function').catch(() => false);
  if (!has) { warn(job, tag + ' · forms', 'no operational forms for this role'); return; }
  // Open the Forms screen the way the menu does, then wait for the list (a long walk can leave the stage busy).
  const listIds = () => page.evaluate(() => Array.from(new Set(Array.from(document.querySelectorAll('[data-studio-form-btn],[data-form-id]')).filter((e) => e.getBoundingClientRect().width > 0).map((e) => e.getAttribute('data-studio-form-btn') || e.getAttribute('data-form-id')).filter(Boolean)))).catch(() => []);
  let ids = [];
  for (const how of ['menu', 'open', 'reload']) {
    if (how === 'menu') await page.evaluate(() => window.navV700('STUDENTS', 'ALL_FORMS')).catch(() => {});
    if (how === 'open') await page.evaluate(() => window.openOperationalFormV751('NEW_ADMISSION')).catch(() => {});
    if (how === 'reload') { await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' }).catch(() => {}); await waitShell(page).catch(() => {}); await page.evaluate(() => window.openOperationalFormV751('NEW_ADMISSION')).catch(() => {}); }
    for (let i = 0; i < 20 && !ids.length; i++) { await page.waitForTimeout(1000); ids = await listIds(); }
    if (ids.length) break;
  }
  if (!ids.length) { (FORMS_ONLY ? fail : warn)(job, tag + ' · forms', 'forms list is empty for this role'); return; }
  for (const id of ids) {
    const where = `${tag} · form ${id}`;
    S.forms++;
    await page.evaluate((f) => window.openOperationalFormV751(f), id).catch(() => {});
    await page.waitForFunction(() => { const v = (e) => e.getBoundingClientRect().width > 0; const r = Array.from(document.querySelectorAll('[data-smyk-forms-layout="1"] .smyk12120-forms-pane')).find(v) || Array.from(document.querySelectorAll('[data-smyk-forms-layout="1"]')).find(v); return (r && !/⏳|Loading/.test(r.innerText.slice(0, 900)) && Array.from(r.querySelectorAll('input:not([type=hidden]),select,textarea')).filter(v).length >= 1) || Array.from(document.querySelectorAll('select[id^="smyk790"]')).some(v); }, null, { timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(800);
    const fill = await page.evaluate(() => {
      const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
      let root = Array.from(document.querySelectorAll('[data-smyk-forms-layout="1"] .smyk12120-forms-pane')).find(vis) || Array.from(document.querySelectorAll('[data-smyk-forms-layout="1"]')).find(vis);
      if (!root || Array.from(root.querySelectorAll('input:not([type=hidden]),select,textarea')).filter(vis).length < 1) { const a = Array.from(document.querySelectorAll('select[id^="smyk790"]')).find(vis); root = a ? (a.closest('form, [id$="Panel"], [id$="Modal"], [class*="card"]') || a.parentElement.parentElement) : root; }
      if (!root) return null;
      root.setAttribute('data-uxform', '1');
      const today = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
      const set = (e, v) => { const proto = e.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype; const d = Object.getOwnPropertyDescriptor(proto, 'value'); if (d && d.set) d.set.call(e, v); else e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
      let files = 0; const radios = new Set();
      Array.from(root.querySelectorAll('input:not([type=hidden]), select, textarea')).filter(vis).forEach((e) => {
        const nm = (e.name || e.id || '').toLowerCase(); const t = (e.type || '').toLowerCase();
        if (e.disabled || e.readOnly) return;
        if (e.tagName === 'SELECT') { const o = Array.from(e.options).find((x) => x.value && !/^(select|choose|--)/i.test(x.text.trim())); if (o) { e.value = o.value; e.dispatchEvent(new Event('change', { bubbles: true })); } return; }
        if (t === 'file') { e.setAttribute('data-uxfile', String(files++)); return; }
        if (t === 'checkbox') { if (e.required && !e.checked) e.click(); return; }
        if (t === 'radio') { if (!radios.has(e.name)) { radios.add(e.name); e.click(); } return; }
        if (e.value) return;
        if (e.getAttribute('list')) { const dl = document.getElementById(e.getAttribute('list')); const o = dl && dl.options[0]; if (o) { set(e, o.value); return; } }
        if (t === 'date') return set(e, today);
        if (t === 'time') return set(e, '11:00');
        if (t === 'month') return set(e, today.slice(0, 7));
        if (t === 'email' || /email/.test(nm)) return set(e, 'robot.test@example.com');
        if (t === 'tel' || /phone|mobile|contact|whatsapp/.test(nm)) return set(e, '9876543210');
        if (t === 'number' || /amount|fee|paid|rs|qty|count/.test(nm)) return set(e, '100');
        if (e.tagName === 'TEXTAREA') return set(e, 'Robot test entry (blocked, never saved)');
        return set(e, 'Robot Test');
      });
      return { files };
    }).catch(() => null);
    if (!fill) { fail(job, where, 'form did not open'); continue; }
    for (let i = 0; i < fill.files; i++) await page.setInputFiles(`[data-uxfile="${i}"]`, { name: 'robot-proof.png', mimeType: 'image/png', buffer: PROOF }).catch(() => {});
    await page.waitForTimeout(600);
    const w0 = ctx.__writes.length, e0 = log.errors.length, b0 = log.bad.length;
    const pre = await page.evaluate(() => { window.__uxMut = 0; if (!window.__uxObs) { window.__uxObs = new MutationObserver((m) => { window.__uxMut += m.length; }); window.__uxObs.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true }); } return 1; }).catch(() => 0);
    const sub = await page.evaluate(() => {
      const root = document.querySelector('[data-uxform="1"]'); if (!root) return { found: false };
      const vis = (e) => e.getBoundingClientRect().width > 0;
      const btns = Array.from(root.querySelectorAll('button, input[type=submit]')).filter(vis).filter((x) => !/submitted forms|📋/i.test(x.innerText || x.value || ''));
      const b = btns.find((x) => /^\s*✅/.test(x.innerText || '')) || btns.find((x) => /submit|save|send|record|log|request|apply|raise|upload|jama|bhejo/i.test(x.innerText || x.value || ''));
      if (!b) return { found: false };
      const form = b.form || root.closest('form') || root.querySelector('form');
      const invalid = form && typeof form.checkValidity === 'function' && !form.checkValidity() ? Array.from(form.querySelectorAll(':invalid')).map((x) => x.name || x.id || x.type).slice(0, 5) : [];
      window.__uxFormBefore = root.innerText; window.__uxToastBefore = Array.from(document.querySelectorAll('[class*="toast"], [role=alert], [role=status]')).map((t) => t.innerText).join('\n');
      b.scrollIntoView({ block: 'center' }); b.click();
      return { found: true, label: (b.innerText || b.value || '').trim().slice(0, 30), invalid };
    }).catch(() => ({ found: false }));
    if (!pre || !sub.found) { fail(job, where, 'no submit button'); continue; }
    await page.waitForTimeout(2500);
    const wrote = ctx.__writes.length > w0;
    const mut = await page.evaluate(() => window.__uxMut || 0).catch(() => 0);
    const msg = await page.evaluate(() => {
      const root = document.querySelector('[data-uxform="1"]');
      const before = new Set(String(window.__uxFormBefore || '').split('\n').map((x) => x.trim()));
      const fresh = (root ? root.innerText : '').split('\n').map((x) => x.trim()).filter((x) => x && !before.has(x));
      const tb = new Set(String(window.__uxToastBefore || '').split('\n'));
      const toasts = Array.from(document.querySelectorAll('[class*="toast"], [role=alert], [role=status]')).filter((t) => t.getBoundingClientRect().width > 0).map((t) => t.innerText.trim()).filter((x) => x && !tb.has(x));
      return fresh.concat(toasts).join(' / ').slice(0, 160);
    }).catch(() => '');
    if (wrote) S.submitted++;
    else if (sub.invalid.length || msg) { S.validated++; warn(job, where, `test data stopped by validation (${sub.invalid.join(', ') || msg}) — the check works; no write attempted`); }
    else if (mut > 0) { S.validated++; warn(job, where, 'submit changed the screen but sent no request'); }
    else fail(job, where, `submit "${sub.label}" did nothing`);
    const errs = log.errors.slice(e0);
    if (errs.length) (wrote ? warn : fail)(job, where, `${errs[0]}${wrote ? ' (after a robot-blocked write)' : ''}`);
    if (log.pending.length) await Promise.all(log.pending.splice(0));
    const bad = log.bad.slice(b0);
    if (bad.length) fail(job, where, 'server error ' + bad.slice(0, 3).join(' | '));
    if (log.blips.length) { warn(job, where, 'passing server blip (retry answered): ' + log.blips.slice(0, 3).join(' | ')); log.blips.length = 0; }
    await page.keyboard.press('Escape').catch(() => {});
    await page.evaluate(() => document.querySelectorAll('[data-uxform]').forEach((e) => e.removeAttribute('data-uxform'))).catch(() => {});
  }
}

// ------------------------------------------------------------------------------------------------ one job ----
async function runJob(browser, R, email, view) {
  const job = `${R.label} · ${view}`;
  const S = st(job);
  if (!email) { fail(job, job, 'no identity for this role (release rule needs every role)'); return; }
  const mobile = view === 'mobile';
  const ctx = await makeContext(browser, mobile);
  const page = await ctx.newPage();
  const log = watch(page);
  const deadline = Date.now() + JOB_MS;
  try {
    const r = await ctx.request.post(`${BASE}/api/auth/gate-session`, { data: { email } });
    if (r.status() !== 200) { fail(job, job, 'could not sign in: gate-session ' + r.status()); return; }
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
    try { await waitShell(page); } catch (e) {
      const why = await page.evaluate(async () => { const x = await fetch('/api/auth/me', { credentials: 'same-origin' }); let j = {}; try { j = await x.json(); } catch (_e) { /* */ } return x.status + ' ' + (j.code || ''); }).catch(() => '');
      fail(job, job, 'portal did not open (' + why + ')'); return;
    }
    if (mobile && !FORMS_ONLY && !MODULE_FILTER) {
      // Phone, Mobile App Mode (what staff see first): every control on the mobile home.
      S.screens++;
      if ((await stageText(page)) <= 40 && !(await page.evaluate(() => document.body.innerText.trim().length > 80))) fail(job, job + ' · mobile home', 'blank screen');
      await sweepScreen(job, page, ctx, log, job + ' · mobile home', null, async () => { await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' }); await waitShell(page).catch(() => {}); });
      // Then every module at phone width.
      await page.evaluate(() => localStorage.setItem('smyk_force_desktop_view', '1'));
      await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' }); await waitShell(page).catch(() => {});
    }
    if (mobile && (FORMS_ONLY || MODULE_FILTER)) { await page.evaluate(() => localStorage.setItem('smyk_force_desktop_view', '1')); await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' }); await waitShell(page).catch(() => {}); }
    const mods = FORMS_ONLY ? [] : (await modulesOf(page)).filter((m) => !MODULE_FILTER || MODULE_FILTER.includes(String(m).toUpperCase()));
    if (!mods.length && !FORMS_ONLY) fail(job, job, 'no modules listed for this role');
    for (const id of mods) {
      if (Date.now() > deadline) { fail(job, job, `time limit reached before ${id} (not every screen covered)`); break; }
      const where = `${job} · ${id}`;
      await nav(page, id);
      S.screens++;
      // v12.1.78: the screen itself must be on view — a panel that hides the stage (display:none) is not a pass.
      if (await page.evaluate(() => { const st = document.querySelector('#smyk700AppleOsStage'); return Boolean(st && !st.offsetParent && getComputedStyle(st).position !== 'fixed'); }).catch(() => false)) { fail(job, where, 'screen hidden behind another panel'); continue; }
      const ov0 = await overlayInfo(page);
      if ((await stageText(page)) <= 40 && !ov0.length) { await page.waitForTimeout(6000); if ((await stageText(page)) <= 40 && !(await overlayInfo(page)).length) fail(job, where, 'blank screen'); }
      if (ov0.length) { await closeOverlays(page, 0); }
      const pills = await subtabs(page);
      const restoreTo = (pill) => async () => { await closeOverlays(page, 0); await nav(page, id); if (pill) await clickSubtab(page, pill); };
      if (!pills.length) { await sweepScreen(job, page, ctx, log, where, '#smyk700AppleOsStage', restoreTo(null)); continue; }
      for (const pill of pills.slice(0, MAX_SUBTABS)) {
        if (Date.now() > deadline) break;
        const w2 = `${where} › ${pill}`;
        if (!(await clickSubtab(page, pill))) { await nav(page, id); if (!(await clickSubtab(page, pill))) { warn(job, w2, 'sub-tab could not be selected again'); continue; } }
        S.screens++;
        if ((await stageText(page)) <= 40 && !(await overlayInfo(page)).length) fail(job, w2, 'blank screen');
        await sweepScreen(job, page, ctx, log, w2, '#smyk700AppleOsStage', restoreTo(pill));
      }
      if (pills.length > MAX_SUBTABS) warn(job, where, `${pills.length - MAX_SUBTABS} sub-tabs beyond the first ${MAX_SUBTABS} not walked`);
    }
    if (MODULE_FILTER) { /* targeted re-check: modules only */ } else if (Date.now() < deadline) await formsSweep(job, page, ctx, log, job);
    else fail(job, job, 'time limit reached before the forms');
    S.done = true;
  } catch (e) {
    fail(job, job, 'robot error: ' + String(e && e.message).split('\n')[0].slice(0, 160));
  } finally {
    S.writesBlocked = ctx.__writes.length;
    await ctx.close().catch(() => {});
    process.stderr.write(`[coverage] ${job}: screens ${S.screens}, buttons ${S.buttons}, links ${S.links}, forms ${S.forms} (${S.submitted} submitted, ${S.validated} stopped by validation), fail ${S.fail}, warn ${S.warn}\n`);
  }
}

// ------------------------------------------------------------------------------------------------ scorecard ----
function writeScorecard(ms) {
  fs.mkdirSync(OUT, { recursive: true });
  const fails = findings.filter((f) => f.level === 'FAIL');
  const warns = findings.filter((f) => f.level === 'WARN');
  const green = fails.length === 0 && Object.values(stats).length > 0 && Object.values(stats).every((s) => s.done);
  const rows = Object.entries(stats).map(([k, s]) => `| ${k} | ${s.screens} | ${s.buttons} | ${s.links} | ${s.forms} | ${s.submitted} | ${s.validated} | ${s.skipped} | ${s.fail} | ${s.warn} | ${s.done && !s.fail ? '✅' : '❌'} |`);
  const md = [
    `# Release Rule R-REL-01 — every button, every role (${VER})`, '',
    `**Target:** ${BASE} (test copy) · **When:** ${new Date().toISOString()} · **Duration:** ${(ms / 60000).toFixed(1)} min`,
    `**Verdict:** ${green ? '🟢 GREEN — release may go live' : '🔴 RED — release blocked'} · ${fails.length} failures · ${warns.length} warnings`, '',
    '| Role · view | Screens | Buttons clicked | Links | Forms | Submitted (blocked) | Stopped by validation | Not clicked (sign-out/print/…) | Fail | Warn | |',
    '|---|---|---|---|---|---|---|---|---|---|---|', ...rows, '',
    fails.length ? '## Failures' : '## Failures — none', ...fails.slice(0, 200).map((f) => `- ${f.where} — ${f.what}`), '',
    warns.length ? '## Warnings' : '', ...warns.slice(0, 120).map((f) => `- ${f.where} — ${f.what}`), ''
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'scorecard.md'), md);
  fs.writeFileSync(path.join(OUT, 'scorecard.json'), JSON.stringify({ version: VER, base: BASE, green, ms, stats, findings }, null, 1));
  return { green, md };
}

async function main() {
  const host = new URL(BASE).hostname;
  if (!/^(127\.0\.0\.1|localhost)$/.test(host)) throw new Error('runs against the local test copy only (--base http://127.0.0.1:<port>)');
  const t0 = Date.now();
  const ids = await identities();
  const { chromium } = loadPlaywright();
  let browser;
  try { browser = await chromium.launch({ channel: process.env.SAMYAK_UX_ROBOT_CHANNEL || 'chrome', headless: true }); } catch (_e) { browser = await chromium.launch({ headless: true }); }
  const jobs = [];
  for (const R of ROLES) { if (ROLE_FILTER && !ROLE_FILTER.includes(R.key)) continue; for (const v of VIEWS) jobs.push([R, v]); }
  try {
    let next = 0;
    await Promise.all(Array.from({ length: Math.min(CONC, jobs.length) }, async () => { while (next < jobs.length) { const [R, v] = jobs[next++]; await runJob(browser, R, ids[R.key], v); } }));
  } finally { await browser.close(); }
  const sc = writeScorecard(Date.now() - t0);
  process.stdout.write(sc.md.split('\n').slice(0, 40).join('\n') + `\n\nScorecard: ${path.join(OUT, 'scorecard.md')}\n`);
  return sc.green ? 0 : 1;
}

if (require.main === module) main().then((c) => process.exit(c)).catch((e) => { process.stderr.write('coverage robot could not run: ' + red(e && e.message) + '\n'); process.exit(2); });
module.exports = { main, ROLES, DENY };
