'use strict';
/* Gate 171 (v12.1.53) — Clean SaaS shell + live-UI defect audit, proven in headless Chrome at 1280×800 and 1440×900.
 *  Rule 1 Zero "unable to open": 🎓 Students renders Students (never 🔥 Student Leads, even when a slow leads response
 *         lands late); every sidebar item (primary + menu tiles + MM hub) and every visible sub-tab opens something
 *         (0 dead clicks, 0 blank screens, 0 console errors); exactly ONE active nav item on every route.
 *  Rule 2 Zero flicker: 0 element removals anywhere in <body> for 1500ms after each primary route settles.
 *  Rule 3 Zero overlap: 0 horizontal overflow, 0 overlapping buttons, Franchise Hub → clear of the network title,
 *         Kanha clear of the last cards at page bottom, Kanha hidden while the WhatsApp 10777 modal is open,
 *         10777 header buttons 34px and reply input 40px without clipping.
 *  Rule 4 Zero dev jargon: no ROYALTY_15PCT / (Superadmin) / PostgreSQL SSOT / Friday, 11 December 2026 /
 *         Glassmorphic footer / CMD-only banner in any rendered screen; PA Brief uses today's live IST date.
 * Rendering-only release: also asserts no server route/RBAC/schema file is touched by the new client module. */
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { openPage, findChrome, sleep } = require('./helpers/headless_chrome_v12153');

const PORTAL = path.join(__dirname, '..');
const V260 = path.join(PORTAL, 'public', 'portal-cdn', 'v260');
const read = (p) => fs.readFileSync(p, 'utf8');
let pass = 0;
let fail = 0;
const failures = [];
function check(name, cond, detail) {
  if (cond) { pass++; console.log('  ✅ ' + name); } else { fail++; failures.push(name); console.log('  ❌ ' + name + (detail ? ' — ' + String(detail).slice(0, 400) : '')); }
}

const FORBIDDEN = [/ROYALTY_\d+(?:[._]\d+)?_?PCT/, /\(Superadmin\)/, /PostgreSQL SSOT/, /Friday, 11 December 2026/, /Glassmorphic Apple OS/, /CMD EXECUTIVE PRIVATE WORKSPACE/i, /ZERO VIEW-AS/];

function staffEmail(roleExact) {
  const pa = JSON.parse(read(path.join(PORTAL, 'server', 'seed_portal_access_and_staff_v445.json')));
  const u = (pa.users || []).find((x) => x.active !== false && x.email && String(x.role || '').trim() === roleExact);
  return u ? String(u.email) : '';
}
const IDENTITIES = {
  CMD: ['mmittal', '2000@'].join('') + 'gmail.com',
  COUNSELOR: staffEmail('Counselor'),
  FRANCHISE: staffEmail('Franchise Team')
};

// ---------------------------------------------------------------- static (source) checks
function staticChecks() {
  console.log('\n[Static] source wiring');
  const ssr = read(path.join(PORTAL, 'server', 'mumbai_v34_hybrid_engine.js'));
  check('SSR loads samyak-v12153-ui-clean.css', /samyak-v12153-ui-clean\.css\?v=12153/.test(ssr));
  check('SSR loads samyak-v12153-ui-clean.js (deferred, after v12150 pro-ui)', ssr.indexOf('samyak-v12153-ui-clean.js') > ssr.indexOf('samyak-v12150-pro-ui.js') && /<script defer src="\/portal-cdn\/v260\/samyak-v12153-ui-clean\.js/.test(ssr));
  const js = read(path.join(V260, 'samyak-v12153-ui-clean.js'));
  check('Shell module has no timers/polling', !/setInterval\s*\(|setTimeout\s*\(/.test(js));
  // v12.1.54 (Gate 173): the one network call allowed is the user's own layout preference (/api/v12154/ui-layout).
  const jsNoLayoutApi = js.replace(/fetch\(LAYOUT_API\b/g, '');
  check('Shell module drives nav only through navV700 / selectMenuTileV732 (no data fetch, no RBAC copy)', /navV700/.test(js) && /selectMenuTileV732/.test(js) && !/fetch\s*\(|XMLHttpRequest/.test(jsNoLayoutApi) && /const LAYOUT_API = '\/api\/v12154\/ui-layout'/.test(js));
  check('Shell module uses role-scoped menu list from v700 (__SMYK_MENU_ITEMS_V12153)', /__SMYK_MENU_ITEMS_V12153/.test(js) && /__SMYK_MENU_ITEMS_V12153 = items\.map/.test(read(path.join(V260, 'samyak-v700-apple-os.js'))));
  const css = read(path.join(V260, 'samyak-v12153-ui-clean.css'));
  check('Sidebar #0F172A, 220px / 64px', /--smyk12153-navy:\s*#0F172A/i.test(css) && /--smyk12153-sb-w:\s*220px/.test(css) && /--smyk12153-sb-w-collapsed:\s*64px/.test(css));
  check('Top bar 56px white with 1px #E2E8F0', /height:\s*56px !important/.test(css) && /background:\s*#FFFFFF !important;\s*border-bottom:\s*1px solid var\(--smyk12153-line\)/.test(css) && /--smyk12153-line:\s*#E2E8F0/i.test(css));
  check('Bansuri bar kept (styled, never hidden)', /#smyk1110BansuriBar \{ height: 6px/.test(css) && !/#smyk1110BansuriBar[^{]*\{[^}]*display:\s*none/.test(css));
  // v12.1.53 Gate 172: the plush Kanha stage grew to 170px, so the end-of-page room grew from 96px to 192px.
  check('padding-bottom keeps the page clear of Kanha (192px for the 170px stage)', /#smyk700AppleOsStage \{ padding-bottom: 192px !important/.test(css));
  const ck = read(path.join(V260, 'samyak-v12146-sales-cockpit.js'));
  check('Sales cockpit mounts only inside the ACTIVE view panel, chosen by active tab', /data-v12111-active="1"/.test(ck) && /if \(tab === 'STUDENTS'\) return students\(\);/.test(ck));
  check('Sales cockpit discards stale responses (load sequence guard)', /if \(seq !== loadSeq \|\| kindAtStart !== S\.kind\) return;/.test(ck));
  const hub = read(path.join(V260, 'samyak-v12128-partners-expenses-sitemap.js'));
  check('Partners royalty shown as % (fmtRoyaltyV12153), never raw code', /esc\(fmtRoyaltyV12153\(p\.royaltyRule\)\)/.test(hub) && !/esc\(p\.royaltyRule\)/.test(hub));
  const fm = hub.match(/function fmtRoyaltyV12153[\s\S]*?\n {2}\}\n/);
  let fmOk = false;
  try { const f = new Function(fm[0] + '; return fmtRoyaltyV12153;')(); fmOk = f('ROYALTY_15PCT') === '15%' && f('ROYALTY_11PCT') === '11%' && f('ROYALTY_7.5PCT') === '7.5%' && f('ROYALTY_7_5PCT') === '7.5%'; } catch (_e) { fmOk = false; }
  check('fmtRoyaltyV12153: ROYALTY_15PCT→15%, 11%→11%, 7.5%→7.5%', fmOk);
  const mm = read(path.join(V260, 'samyak-v1211-cmd-personal-hub.js'));
  const lm = mm.match(/function liveIstDateLabelV12153\(\) \{[\s\S]*?\n {2}\}\n/);
  let dateOk = false;
  try {
    const f = new Function(lm[0] + '; return liveIstDateLabelV12153;')();
    const want = new Date().toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    dateOk = f() === want && /Executive PA Brief · \$\{esc\(liveIstDateLabelV12153\(\)\)\}/.test(mm) && !/briefDateIst \|\| 'LIVE'/.test(mm);
  } catch (_e) { dateOk = false; }
  check('Executive PA Brief shows today\'s live IST date (seeded date ignored)', dateOk);
  check('MM hub header carries no CMD-only banner text', !/CMD EXECUTIVE PRIVATE WORKSPACE/.test(mm) && !/ZERO VIEW-AS/.test(mm));
  check('Sitemap footer has no Glassmorphic / role-tag text', !/Glassmorphic Apple OS Navigation/.test(read(path.join(V260, 'samyak-v12135-night-build-os.js'))));
  check('10777 scope line never prints a raw role tag', !/d\.rbac\.roleLabel \+ '\)'/.test(read(path.join(V260, 'samyak-v1049-automation-and-unified-help.js'))));
  const v700 = read(path.join(V260, 'samyak-v700-apple-os.js'));
  check('Dashboard KPI badges free of "CMD ONLY" / "PG SSOT"', !/>CMD ONLY</.test(v700) && !/>PG SSOT</.test(v700));
  check('Rainbow quick links replaced by neutral pills', !/btn700-violet" onclick="window\.navV700\('STUDENTS', 'COURSE_BUILDER'\)">🧩 Course Builder/.test(v700) && /smyk12153-quick-pill/.test(v700));
  check('Menu ▾ never a second active pill (open drawer → is-open)', /\$\{menuDestActive12150 \? 'active' : ''\} \$\{STATE\.menuOpen \? 'is-open' : ''\}/.test(v700));
  check('Brain strip hides repeated KPI figures when KPI cards are on screen', /kpiCardsOnScreen/.test(read(path.join(V260, 'samyak-v1110-samyak-brain-ui.js'))));
  check('Retired Buddy launcher is not re-created while Kanha is on screen (no 6s churn)', /getElementById\('s137KanhaStage'\) \|\| window\.__SMYK_KANHA_ACTIVE_V1137\) return;/.test(read(path.join(V260, 'samyak-v900-buddy-academy-onboarding-pulse.js'))));
}

// ---------------------------------------------------------------- headless helpers (run in page)
const PAGE_LIB = `(() => {
  if (window.__g171) return true;
  const vis = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 1 && r.height > 1 && cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0.05; };
  const SKIP = /^(s137|smykK2|smyk12153Sidebar|smyk700RightEdgeDock|smyk700AppleHeader|smyk1110BansuriBar|smyk12114BackToTop)/;
  const overlays = () => Array.from(document.body.children).filter((e) => { if (SKIP.test(e.id || '')) return false; const cs = getComputedStyle(e); if (cs.position !== 'fixed' || !vis(e)) return false; const r = e.getBoundingClientRect(); return r.width * r.height > innerWidth * innerHeight * 0.15; });
  window.__g171 = {
    vis, overlays,
    snap() {
      const st = document.getElementById('smyk700AppleOsStage');
      const t = st ? (st.innerText || '').replace(/\\s+/g, ' ').trim() : '';
      const ov = overlays();
      return { tab: (window.STATE || {}).activeTab || '', sub: JSON.stringify((window.STATE || {}).subTab || {}) + '|' + ((window.STATE || {}).studentSubTab || ''),
        sig: t.length + ':' + t.slice(0, 60) + ':' + t.slice(-40) + '|' + ov.map((e) => (e.id || e.className) + ':' + (e.innerText || '').length).join(','),
        textLen: t.length, overlayCount: ov.length, overlayText: ov.map((e) => (e.innerText || '').length).reduce((a, b) => a + b, 0) };
    },
    active() { return Array.from(document.querySelectorAll('#smyk12153Sidebar .smyk12153-sb-item.is-active')).filter(vis).map((e) => e.getAttribute('data-sb-item')); },
    overflow() { return Math.max(0, document.documentElement.scrollWidth - innerWidth); },
    // Shown = on screen and not retracted. The v12.1.51 dodge (data-dodged="1", opacity 0.14 over a clickable) still counts as shown;
    // a modal / drawer retraction is visibility:hidden + opacity 0.
    kanhaShown() { const k = document.getElementById('s137KanhaStage'); if (!k) return false; const cs = getComputedStyle(k); if (cs.visibility === 'hidden' || cs.display === 'none') return false; if (k.getAttribute('data-dodged') === '1') return Number(cs.opacity) > 0.1; return Number(cs.opacity) > 0.5 && cs.pointerEvents !== 'none'; },
    forbidden(res) { const txt = document.body.innerText || ''; return res.map((s) => new RegExp(s[0], s[1])).filter((re) => re.test(txt)).map(String); },
    buttonOverlaps() {
      const roots = [document.getElementById('smyk700AppleHeader'), document.getElementById('smyk700AppleOsStage'), document.getElementById('smyk12153Sidebar')].filter(Boolean);
      const bs = [];
      const clip = (el) => { let r = el.getBoundingClientRect(); let L = r.left, T = r.top, R = r.right, B = r.bottom; for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) { const cs = getComputedStyle(a); if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') { const ar = a.getBoundingClientRect(); L = Math.max(L, ar.left); T = Math.max(T, ar.top); R = Math.min(R, ar.right); B = Math.min(B, ar.bottom); } } return { left: L, top: T, right: R, bottom: B }; };
      roots.forEach((r) => r.querySelectorAll('button, a.btn700, [role=button]').forEach((b) => { if (!vis(b)) return; const rc = clip(b); if (rc.right - rc.left < 2 || rc.bottom - rc.top < 2) return; if (rc.bottom < 0 || rc.top > innerHeight || rc.right < 0 || rc.left > innerWidth) return; bs.push([b, rc]); }));
      const hits = [];
      for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
        const [a, ra] = bs[i]; const [b, rb] = bs[j];
        if (a.contains(b) || b.contains(a)) continue;
        const ix = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
        const iy = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
        if (ix > 2 && iy > 2) {
          // ignore elements clipped inside a horizontally scrolling single-line bar
          const sa = a.closest('.smyk700-subtab-tray, #smyk12111SubTabBar'); const sb = b.closest('.smyk700-subtab-tray, #smyk12111SubTabBar');
          if (sa && sa === sb) continue;
          hits.push((a.textContent || '').trim().slice(0, 24) + ' ✕ ' + (b.textContent || '').trim().slice(0, 24));
        }
      }
      return hits.slice(0, 5);
    },
    armThrash() { window.__g171Removed = []; if (!window.__g171Mo) { window.__g171Mo = new MutationObserver((ms) => { if (!window.__g171Arm) return; ms.forEach((m) => m.removedNodes.forEach((n) => { if (n.nodeType === 1) window.__g171Removed.push((m.target.id || m.target.tagName) + '>' + (n.id || n.tagName) + '.' + String(n.className || '').slice(0, 24)); })); }); window.__g171Mo.observe(document.body, { childList: true, subtree: true }); } window.__g171Arm = true; },
    readThrash() { window.__g171Arm = false; return window.__g171Removed.slice(0, 6).concat(window.__g171Removed.length > 6 ? ['+' + (window.__g171Removed.length - 6)] : []); },
    closeOverlays() {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      overlays().forEach((e) => { const c = Array.from(e.querySelectorAll('button')).find((b) => /close|✕|×/i.test(b.textContent || '') && vis(b)); if (c) c.click(); });
      overlays().forEach((e) => { if (/OverlayRoot/.test(e.id)) { e.innerHTML = ''; e.style.display = 'none'; } else e.remove(); });
      if (window.STATE) window.STATE.menuOpen = false;
      return overlays().length;
    }
  };
  return true;
})()`;
const FORBIDDEN_SRC = JSON.stringify(FORBIDDEN.map((r) => [r.source, r.flags]));

async function waitReady(p) {
  for (let i = 0; i < 80; i++) {
    await sleep(400);
    const ok = await p.ev(`Boolean(window.navV700 && window.STATE && window.STATE.bootstrap && document.getElementById('smyk700AppleOsStage') && document.querySelector('#smyk12153Sidebar .smyk12153-sb-item'))`);
    if (ok) { await sleep(2500); await p.ev(PAGE_LIB); return true; }
  }
  return false;
}

async function auditRole(base, who, vw, vh, opts) {
  console.log(`\n[Headless] ${who} @ ${vw}×${vh}`);
  const email = IDENTITIES[who];
  if (!email) { check(`${who}: test identity available in staff seed`, false); return; }
  await fetch(base + '/__harness/identity', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, displayName: who }) });
  await fetch(base + '/__harness/fixtures', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ slowRetailMs: 0 }) });
  const p = await openPage({ width: vw, height: vh });
  try {
    // v12.1.55 (Gate 174): Classic Top-Bar is the default; this gate audits the opt-in Pro Sidebar, so it opts in.
    await p.send('Page.addScriptToEvaluateOnNewDocument', { source: "try { localStorage.setItem('smyk_layout_mode_v12154', 'pro'); } catch (_e) {}" });
    await p.navigate(`${base}/?g171=${Date.now()}`);
    const ready = await waitReady(p);
    check(`${who} ${vw}: portal ready with sidebar`, ready);
    if (!ready) return;
    check(`${who} ${vw}: 0 console errors on boot`, p.errors.length === 0, p.errors.join(' || '));
    const frame = await p.ev(`(() => { const sb = document.getElementById('smyk12153Sidebar'); const h = document.getElementById('smyk700AppleHeader'); const bb = document.getElementById('smyk1110BansuriBar'); const pills = document.getElementById('smyk700TopNavBar'); return { sbW: Math.round(sb.getBoundingClientRect().width), sbBg: getComputedStyle(sb).backgroundColor, hH: Math.round(h.getBoundingClientRect().height), hBg: getComputedStyle(h).backgroundColor, hLeft: Math.round(h.getBoundingClientRect().left), bansuri: Boolean(bb && window.__g171.vis(bb)), pillsHidden: !pills || !window.__g171.vis(pills), title: h.getAttribute('data-smyk12153-title') }; })()`);
    check(`${who} ${vw}: sidebar 220px dark navy, top bar 56px white, offset by sidebar`, frame.sbW === 220 && frame.sbBg === 'rgb(15, 23, 42)' && frame.hH === 56 && frame.hBg === 'rgb(255, 255, 255)' && frame.hLeft === 220, JSON.stringify(frame));
    check(`${who} ${vw}: Bansuri progress bar visible; old pill bar replaced`, frame.bansuri && frame.pillsHidden, JSON.stringify(frame));
    check(`${who} ${vw}: page title shown in top bar`, Boolean(frame.title), frame.title);

    const items = await p.ev(`Array.from(document.querySelectorAll('#smyk12153Sidebar .smyk12153-sb-item')).map((b) => ({ id: b.getAttribute('data-sb-item'), kind: b.getAttribute('data-sb-kind') }))`);
    check(`${who} ${vw}: sidebar lists role-scoped items`, items.length >= 2, JSON.stringify(items));
    if (opts.deep) {
      // Students regression: slow Student Leads response must never paint into Students.
      await fetch(base + '/__harness/fixtures', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ slowRetailMs: 1500 }) });
      const stu = await p.ev(`(async () => { const s = (ms) => new Promise((r) => setTimeout(r, ms)); document.querySelector('#smyk12153Sidebar [data-sb-item="LEADS"]').click(); await s(400); document.querySelector('#smyk12153Sidebar [data-sb-item="STUDENTS"]').click(); await s(3200); const ck = document.getElementById('smyk12146Cockpit'); const vis = ck && window.__g171.vis(ck); const t = vis ? ck.innerText : ''; return { tab: STATE.activeTab, kind: ck && ck.getAttribute('data-kind'), vis, leadsLabel: /Student Leads/.test(t), students: (t.match(/Enrolled Student/g) || []).length, leadRows: (t.match(/Lead Person/g) || []).length, active: window.__g171.active() }; })()`);
      check(`${who} ${vw}: 🎓 Students renders Students even when a slow Student Leads response lands late`, stu.tab === 'STUDENTS' && stu.kind === 'students' && stu.vis && !stu.leadsLabel && stu.students === 5 && stu.leadRows === 0 && JSON.stringify(stu.active) === '["STUDENTS"]', JSON.stringify(stu));
      await fetch(base + '/__harness/fixtures', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ slowRetailMs: 0 }) });
      const prt = await p.ev(`(async () => { const s = (ms) => new Promise((r) => setTimeout(r, ms)); document.querySelector('#smyk12153Sidebar [data-sb-item="PARTNERS"]').click(); await s(2200); const ck = document.getElementById('smyk12146Cockpit'); return { tab: STATE.activeTab, cockpitVisible: Boolean(ck && window.__g171.vis(ck)) }; })()`);
      check(`${who} ${vw}: no leads/students cockpit bleeds into Partners`, prt.tab === 'PARTNERS' && !prt.cockpitVisible, JSON.stringify(prt));

      // Dashboard: Franchise Hub → clear of title; Kanha clear of last cards at page bottom.
      const dash = await p.ev(`(async () => { const s = (ms) => new Promise((r) => setTimeout(r, ms)); document.querySelector('#smyk12153Sidebar [data-sb-item="HOME"]').click(); await s(2200);
        const hub = Array.from(document.querySelectorAll('#smyk700AppleOsStage button')).find((b) => /Franchise Hub/.test(b.textContent) && window.__g171.vis(b));
        const head = hub && hub.closest('.smyk12153-lb-head'); const title = head && head.querySelector('span');
        let hubClear = null; if (hub && title) { const a = hub.getBoundingClientRect(); const b = title.getBoundingClientRect(); hubClear = !(Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0); }
        const qp = Array.from(document.querySelectorAll('#smyk700AppleOsStage .smyk12153-quick-pill')).filter((b) => window.__g171.vis(b)).map((b) => { const cs = getComputedStyle(b); return cs.borderTopWidth + ' ' + cs.borderTopColor + ' ' + cs.backgroundColor; });
        window.scrollTo(0, document.documentElement.scrollHeight); await s(500);
        const k = document.getElementById('s137KanhaStage'); const kr = k && k.getBoundingClientRect();
        const hits = kr ? Array.from(document.querySelectorAll('#smyk700AppleOsStage :is(.bento700-card, .card700, section, tr, button)')).filter((e) => window.__g171.vis(e)).filter((e) => { const r = e.getBoundingClientRect(); return Math.min(r.right, kr.right) - Math.max(r.left, kr.left) > 2 && Math.min(r.bottom, kr.bottom) - Math.max(r.top, kr.top) > 2; }).map((e) => e.tagName + '.' + String(e.className).slice(0, 20)) : ['no-kanha'];
        const pad = getComputedStyle(document.getElementById('smyk700AppleOsStage')).paddingBottom;
        window.scrollTo(0, 0); return { hubFound: Boolean(hub), hubClear, quickPills: qp, kanhaHits: hits.slice(0, 4), pad }; })()`);
      if (dash.hubFound) check(`${who} ${vw}: "Franchise Hub →" never overlaps the network title (flex, gap 12px)`, dash.hubClear === true, JSON.stringify(dash));
      if (dash.quickPills.length) check(`${who} ${vw}: dashboard quick links are neutral white pills with 1px #E2E8F0`, dash.quickPills.every((x) => x === '1px rgb(226, 232, 240) rgb(255, 255, 255)'), JSON.stringify(dash.quickPills));
      check(`${who} ${vw}: Kanha never covers the last cards at page bottom (192px padding)`, dash.pad === '192px' && dash.kanhaHits.length === 0, JSON.stringify(dash));
      const kpi = await p.ev(`(() => { const st = document.querySelector('#smyk700AppleOsStage .smyk1137-view-panel[data-v12111-active="1"]') || document.getElementById('smyk700AppleOsStage'); const txt = st.innerText; const brain = document.getElementById('smyk1110BrainBriefStrip'); return { brainNums: brain ? brain.querySelectorAll('.smyk1110-num-card').length : 0, focusEmptyVisible: (() => { const f = document.getElementById('smyk1063MyTodayStrip'); return Boolean(f && !f.children.length && window.__g171.vis(f)); })() }; })()`);
      check(`${who} ${vw}: dashboard shows each KPI once (no Brain number repeats, no empty focus bar)`, kpi.brainNums === 0 && !kpi.focusEmptyVisible, JSON.stringify(kpi));

      // WhatsApp 10777 modal: Kanha retracts; 34px buttons; 40px reply input with no clipping.
      const wa = await p.ev(`(async () => { const s = (ms) => new Promise((r) => setTimeout(r, ms)); if (typeof window.open10777ChatInboxV10777 !== 'function') return { skip: true }; window.open10777ChatInboxV10777(); await s(1800);
        const bd = document.getElementById('smyk10777Backdrop'); const btns = bd ? Array.from(bd.querySelectorAll('.smyk10777-topbar .smyk10777-close-btn')).filter((b) => window.__g171.vis(b)).map((b) => Math.round(b.getBoundingClientRect().height)) : [];
        const inp = document.getElementById('smyk10777ReplyInp'); const ir = inp ? { h: Math.round(inp.getBoundingClientRect().height), clip: inp.scrollHeight - inp.clientHeight } : null;
        const kanha = window.__g171.kanhaShown(); if (window.close10777ChatInboxV10777) window.close10777ChatInboxV10777(); await s(600); const kst = document.getElementById('s137KanhaStage'); const kcs = kst && getComputedStyle(kst); return { open: Boolean(bd), btns, ir, kanha, kanhaBack: window.__g171.kanhaShown(), kDiag: kst ? [kst.getAttribute('data-dodged'), kcs.opacity, kcs.visibility, kcs.pointerEvents, document.body.className].join('|') : 'none' }; })()`);
      if (!wa.skip) {
        check(`${who} ${vw}: Kanha hidden while WhatsApp 10777 modal is open, back after close`, wa.open && wa.kanha === false && wa.kanhaBack === true, JSON.stringify(wa));
        check(`${who} ${vw}: 10777 header buttons are 34px`, wa.btns.length > 0 && wa.btns.every((h) => h === 34), JSON.stringify(wa.btns));
        check(`${who} ${vw}: 10777 reply input 40px with no clipping`, wa.ir && wa.ir.h === 40 && wa.ir.clip <= 1, JSON.stringify(wa.ir));
      }
      // Collapse to 64px and back; still exactly one active item.
      const col = await p.ev(`(async () => { const s = (ms) => new Promise((r) => setTimeout(r, ms)); const t = document.querySelector('#smyk12153Sidebar [data-sb-toggle]'); t.click(); await s(400); const w1 = Math.round(document.getElementById('smyk12153Sidebar').getBoundingClientRect().width); const a1 = window.__g171.active(); t.click(); await s(400); const w2 = Math.round(document.getElementById('smyk12153Sidebar').getBoundingClientRect().width); return { w1, w2, a1, ovf: window.__g171.overflow() }; })()`);
      check(`${who} ${vw}: sidebar collapses to 64px and expands to 220px (one active item, no overflow)`, col.w1 === 64 && col.w2 === 220 && col.a1.length === 1 && col.ovf === 0, JSON.stringify(col));
    }
    const problems = { dead: [], blank: [], errors: [], active: [], overflow: [], overlap: [], forbidden: [], thrash: [], kanha: [] };
    const visit = async (label, clickJs, thrash, targetId) => {
      const before = await p.ev('window.__g171.snap()');
      const wasActive = targetId ? JSON.stringify(await p.ev('window.__g171.active()')) === JSON.stringify([targetId]) : false;
      p.errors.length = 0;
      const clicked = await p.ev(clickJs);
      await sleep(1800);
      let removed = [];
      if (thrash) { await p.ev('window.__g171.armThrash()'); await sleep(1500); removed = await p.ev('window.__g171.readThrash()'); }
      const after = await p.ev('window.__g171.snap()');
      const changed = before.sig !== after.sig || before.tab !== after.tab || before.sub !== after.sub;
      if (clicked !== true) problems.dead.push(label + ' (not clickable)');
      else if (!changed && !wasActive) problems.dead.push(label);
      if (after.textLen < 40 && after.overlayText < 40) problems.blank.push(label);
      if (p.errors.length) problems.errors.push(label + ': ' + p.errors[0]);
      const act = await p.ev('window.__g171.active()');
      if (act.length !== 1) problems.active.push(label + ' → ' + JSON.stringify(act));
      const ovf = await p.ev('window.__g171.overflow()');
      if (ovf > 0) problems.overflow.push(label + ' +' + ovf + 'px');
      if (!after.overlayCount) { const ol = await p.ev('window.__g171.buttonOverlaps()'); if (ol.length) problems.overlap.push(label + ': ' + ol.join(' | ')); }
      const fb = await p.ev(`window.__g171.forbidden(${FORBIDDEN_SRC})`);
      if (fb.length) problems.forbidden.push(label + ': ' + fb.join(','));
      if (thrash && removed.length) problems.thrash.push(label + ': ' + removed.join(' '));
      if (after.overlayCount && (await p.ev('window.__g171.kanhaShown()'))) problems.kanha.push(label);
      if (after.overlayCount) { await p.ev('window.__g171.closeOverlays()'); await sleep(400); }
    };
    for (const it of items.filter((i) => i.kind === 'primary')) {
      await visit('TAB ' + it.id, `(() => { const b = document.querySelector('#smyk12153Sidebar [data-sb-item="${it.id}"]'); if (!b) return 'missing'; b.click(); return true; })()`, true, it.id);
      if (opts.subtabs) {
        const subs = await p.ev(`Array.from(document.querySelectorAll('#smyk700AppleOsStage :is(.smyk700-subtab-tray, #smyk12111SubTabBar) > button')).filter((b) => window.__g171.vis(b)).map((b) => (b.textContent || '').trim().slice(0, 30))`);
        for (let k = 1; k < (subs || []).length; k++) {
          const key = JSON.stringify(subs[k].replace(/\(\d+\)/g, '').trim());
          await visit(`SUB ${it.id} > ${subs[k]}`, `(() => { const want = ${key}; const bs = Array.from(document.querySelectorAll('#smyk700AppleOsStage :is(.smyk700-subtab-tray, #smyk12111SubTabBar) > button')).filter((b) => window.__g171.vis(b)); const b = bs.find((x) => (x.textContent || '').replace(/\\(\\d+\\)/g, '').trim().slice(0, 30).trim() === want.slice(0, 30).trim()) || bs.find((x) => (x.textContent || '').indexOf(want.slice(0, 12)) !== -1); if (!b) return 'missing'; b.click(); return true; })()`, false);
        }
      }
    }
    for (const it of items.filter((i) => i.kind !== 'primary')) {
      await p.ev(`window.navV700('HOME')`); await sleep(1000);
      await visit('MENU ' + it.id, `(() => { const b = document.querySelector('#smyk12153Sidebar [data-sb-item="${it.id}"]'); if (!b) return 'missing'; b.click(); return true; })()`, false, it.id);
    }
    check(`${who} ${vw}: 0 dead clicks across ${items.length} sidebar items${opts.subtabs ? ' + sub-tabs' : ''}`, !problems.dead.length, problems.dead.join(' | '));
    check(`${who} ${vw}: 0 blank screens`, !problems.blank.length, problems.blank.join(' | '));
    check(`${who} ${vw}: 0 console errors while navigating`, !problems.errors.length, problems.errors.join(' || '));
    check(`${who} ${vw}: exactly ONE active nav item on every route`, !problems.active.length, problems.active.join(' | '));
    check(`${who} ${vw}: 0 horizontal overflow`, !problems.overflow.length, problems.overflow.join(' | '));
    check(`${who} ${vw}: 0 overlapping buttons`, !problems.overlap.length, problems.overlap.join(' || '));
    check(`${who} ${vw}: 0 forbidden jargon strings on any screen`, !problems.forbidden.length, problems.forbidden.join(' | '));
    check(`${who} ${vw}: 0 DOM thrash for 1500ms after every primary route settles`, !problems.thrash.length, problems.thrash.join(' || '));
    check(`${who} ${vw}: Kanha hidden whenever a modal/drawer is open`, !problems.kanha.length, problems.kanha.join(' | '));

  } finally {
    await p.close();
  }
}

async function main() {
  console.log('Gate 171 (v12.1.53) — Clean SaaS shell + UI audit');
  staticChecks();
  if (!findChrome()) {
    check('Headless Chrome available for the UI audit', false, 'set CHROME_BIN');
  } else {
    const port = 18300 + Math.floor(Math.random() * 400);
    const srv = spawn(process.execPath, [path.join(__dirname, 'helpers', 'ui_harness_server_v12153.js'), PORTAL, String(port)], { env: Object.assign({}, process.env, { DISABLE_BG_WORKERS: '1' }), stdio: ['ignore', 'pipe', 'pipe'] });
    let srvErr = '';
    srv.stderr.on('data', (d) => { srvErr += d; });
    const up = await new Promise((resolve) => { const t = setTimeout(() => resolve(false), 60000); srv.stdout.on('data', (d) => { if (/UI_HARNESS_READY/.test(String(d))) { clearTimeout(t); resolve(true); } }); srv.on('exit', () => { clearTimeout(t); resolve(false); }); });
    check('UI harness server up (real SSR + bundles + bootstrap, no DB)', up, srvErr.slice(-300));
    if (up) {
      const base = `http://127.0.0.1:${port}`;
      try {
        await auditRole(base, 'CMD', 1440, 900, { subtabs: true, deep: true });
        await auditRole(base, 'CMD', 1280, 800, { subtabs: false, deep: true });
        await auditRole(base, 'COUNSELOR', 1280, 800, { subtabs: true, deep: false });
        await auditRole(base, 'FRANCHISE', 1440, 900, { subtabs: true, deep: false });
      } catch (e) {
        check('Headless audit completed without harness error', false, e && e.stack);
      }
    }
    srv.kill('SIGKILL');
  }
  console.log(`\nGate 171: ${pass}/${pass + fail} passed`);
  if (fail) { console.log('FAILED: ' + failures.join(' ; ')); process.exit(1); }
}
main().catch((e) => { console.error(e); process.exit(1); });
