/* Samyak One v12.1.74 (Gate 193) — UI fix release (display only).
 * Batch A — one phone shell + one bottom bar (switchable by CMD in Admin, no deploy):
 *   - phones (≤ 768 px) open every module directly (Mobile App Mode no longer hides the stage);
 *   - one bottom bar #smyk12174MobileBar: Home · Pulse · Approvals · ⚡ CMD (CMD) / ☰ More (others), role-filtered;
 *   - the older bars (#smyk1214MobileDock, #smyk1130MobileBottomNav) and the "Back to Mobile App Mode" pill are hidden
 *     with CSS only (elements, ids and functions stay in place for other code and tests);
 *   - flag OFF (portal_settings ui_mobile_shell_v12174 = off): phones get the previous layout; every other fix stays.
 * Never renames or removes existing ids, data-attributes, classes, routes or globals; everything new is *V12174.
 */
(function () {
  'use strict';
  if (window.__SAMYAK_V12174_UI_FIX__) return;
  window.__SAMYAK_V12174_UI_FIX__ = true;

  const LS_FLAGS = 'smyk12174_ui_flags';
  const PHONE_MAX = 768;
  const html = document.documentElement;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const viewer = () => { const st = window.STATE || {}; return (st.bootstrap && st.bootstrap.viewer) || {}; };
  const isCmdViewer = () => { const v = viewer(); return Boolean(v.isEffectiveCmd || v.isCmd); };
  const isPhone = () => window.innerWidth <= PHONE_MAX;

  // ------------------------------------------------------------------------------------------- flags ----
  let flags = (() => { try { return Object.assign({ mobileShell: true }, JSON.parse(localStorage.getItem(LS_FLAGS) || '{}')); } catch (_e) { return { mobileShell: true }; } })();
  let canEditFlags = false;
  function saveLocal() { try { localStorage.setItem(LS_FLAGS, JSON.stringify(flags)); } catch (_e) { /* private mode */ } }
  async function loadFlags() {
    try {
      const r = await fetch('/api/v12174/ui-flags', { credentials: 'same-origin', cache: 'no-store' });
      if (!r.ok) return;
      const j = await r.json();
      if (j && j.ok && j.flags) { flags = Object.assign({}, flags, j.flags); canEditFlags = Boolean(j.canEdit); saveLocal(); applyShell(); }
    } catch (_e) { /* keep the cached value */ }
  }
  window.getUiFlagsV12174 = () => Object.assign({}, flags, { canEdit: canEditFlags });
  window.setMobileShellV12174 = async function (on) {
    const r = await fetch('/api/v12174/ui-flags', { method: 'PUT', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mobileShell: Boolean(on) }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.ok) throw new Error((j && j.error) || ('HTTP ' + r.status));
    flags = Object.assign({}, flags, j.flags); saveLocal(); applyShell();
    return flags;
  };

  // --------------------------------------------------------------------------------- phone shell ----
  const shellOn = () => Boolean(flags.mobileShell) && isPhone();
  let observer = null;
  function stripAppMode() {
    if (html.classList.contains('smyk1214-mobile-mode')) html.classList.remove('smyk1214-mobile-mode');
  }
  function applyShell() {
    const on = shellOn();
    html.setAttribute('data-smyk12174-mshell', on ? 'on' : 'off');
    if (on) {
      stripAppMode();
      if (!observer && typeof MutationObserver === 'function') {
        observer = new MutationObserver(() => { if (shellOn()) stripAppMode(); });
        observer.observe(html, { attributes: true, attributeFilter: ['class'] });
      }
      // Phones see the real Home (not the Pocket / companion screen) once the shell is on.
      if (window.STATE && window.STATE.mobileEssentialMode) {
        window.STATE.mobileEssentialMode = false;
        if (String(window.STATE.activeTab || 'HOME').toUpperCase() === 'HOME' && typeof window.renderActiveStage === 'function') { try { window.renderActiveStage({ forceFresh: true }); } catch (_e) { /* next nav repaints */ } }
      }
      renderBar();
    } else {
      const bar = document.getElementById('smyk12174MobileBar'); if (bar) bar.remove();
      closeSheet();
    }
  }

  function barItems() {
    const v = viewer();
    const cmd = isCmdViewer();
    const admin = Boolean(cmd || v.isSubAdmin || v.isAdmin);
    const accounts = Boolean(v.isAccounts || v.isAudit);
    const items = [{ id: 'HOME', ico: '🏠', lbl: 'Home', go: () => window.navV700('HOME') }];
    if (!v.isPartner) items.push({ id: 'SAMYAK_PULSE_ADMIN', ico: '📍', lbl: 'Pulse', go: () => window.navV700('SAMYAK_PULSE_ADMIN') });
    if (admin) items.push({ id: 'TASKS', ico: '🛡️', lbl: 'Approvals', go: openApprovalsV12174 });
    else if (accounts) items.push({ id: 'ACCOUNTS', ico: '🛡️', lbl: 'Approvals', go: () => window.navV700('ACCOUNTS', 'DEPT_ISSUES_INBOX') });
    if (cmd) items.push({ id: '__CMD', ico: '⚡', lbl: 'CMD', go: () => openSheet(true) });
    else items.push({ id: '__MORE', ico: '☰', lbl: 'More', go: () => openSheet(false) });
    return items;
  }
  async function openApprovalsV12174() {
    await window.navV700('TASKS');
    // Tasks → Approvals & Flags (the same pill a person taps).
    for (let i = 0; i < 20; i++) {
      const el = Array.from(document.querySelectorAll('#smyk700AppleOsStage button, #smyk700AppleOsStage [role=tab]')).find((e) => e.getBoundingClientRect().width > 0 && /Approvals\s*&\s*Flags/i.test(e.innerText || ''));
      if (el) { el.click(); return; }
      await new Promise((r) => setTimeout(r, 250));
    }
  }
  window.openApprovalsV12174 = openApprovalsV12174;

  function activeId() { return String((window.STATE && window.STATE.activeTab) || 'HOME').toUpperCase(); }
  function renderBar() {
    if (!shellOn() || !document.body) return;
    let bar = document.getElementById('smyk12174MobileBar');
    if (!bar) {
      bar = document.createElement('nav');
      bar.id = 'smyk12174MobileBar';
      bar.setAttribute('aria-label', 'Main');
      bar.addEventListener('click', (e) => {
        const b = e.target.closest('[data-mbar]'); if (!b) return;
        const it = barItems().find((x) => x.id === b.getAttribute('data-mbar'));
        if (it) { if (!b.getAttribute('data-mbar').startsWith('__')) closeSheet(); it.go(); }
      });
      document.body.appendChild(bar);
    }
    const act = activeId();
    const its = barItems();
    const sig = its.map((t) => t.id).join('|') + '#' + act;
    if (bar.getAttribute('data-sig') === sig) return;
    bar.setAttribute('data-sig', sig);
    bar.innerHTML = its.map((t) => `<button type="button" class="smyk12174-mtab${act === t.id ? ' active' : ''}" data-mbar="${t.id}"><span class="smyk12174-mico" aria-hidden="true">${t.ico}</span><span>${esc(t.lbl)}</span></button>`).join('');
  }

  // "More" (everyone) / "⚡ CMD" (CMD): every module this person may open, then the full Menu.
  function moduleList() {
    const seen = new Set(); const out = [];
    document.querySelectorAll('#smyk700TopNavBar [data-tab]').forEach((b) => {
      const id = b.getAttribute('data-tab'); if (!id || id === 'MENU' || seen.has(id)) return; seen.add(id);
      out.push({ id, lbl: (b.textContent || id).replace(/\s+/g, ' ').trim() });
    });
    if (!seen.has('LEADS') && !viewer().isPartner && document.querySelector('[onclick*="navV700(\'LEADS\'"]')) out.unshift({ id: 'LEADS', lbl: '🔥 Leads' });
    return out;
  }
  function closeSheet() { const s = document.getElementById('smyk12174MoreSheet'); if (s) s.remove(); }
  function openSheet(isCmdSheet) {
    closeSheet();
    const mods = moduleList();
    const s = document.createElement('div');
    s.id = 'smyk12174MoreSheet';
    s.setAttribute('role', 'dialog');
    s.setAttribute('aria-label', isCmdSheet ? 'CMD' : 'More');
    s.innerHTML = `<div class="smyk12174-sheet">
        <div class="smyk12174-sheet-hd"><b>${isCmdSheet ? '⚡ CMD' : '☰ More'}</b><button type="button" class="smyk12174-x" data-sheet-close aria-label="Close">✕</button></div>
        ${isCmdSheet ? '<button type="button" class="smyk12174-sheet-big" data-sheet-act="MM">👑 MM Hub</button>' : ''}
        <div class="smyk12174-sheet-grid">
          ${mods.map((m) => `<button type="button" data-sheet-tab="${esc(m.id)}">${esc(m.lbl)}</button>`).join('')}
          <button type="button" data-sheet-act="FORMS">＋ Forms</button>
        </div>
        <button type="button" class="smyk12174-sheet-all" data-sheet-act="MENU">☰ All tools &amp; settings</button>
      </div>`;
    s.addEventListener('click', (e) => {
      if (e.target === s || e.target.closest('[data-sheet-close]')) return closeSheet();
      const t = e.target.closest('[data-sheet-tab]');
      if (t) { closeSheet(); return window.navV700(t.getAttribute('data-sheet-tab')); }
      const a = e.target.closest('[data-sheet-act]'); if (!a) return;
      const act = a.getAttribute('data-sheet-act'); closeSheet();
      if (act === 'MM') { if (typeof window.openCmdPersonalHubV1211 === 'function') return window.openCmdPersonalHubV1211(); return window.navV700('HOME'); }
      if (act === 'FORMS') { if (typeof window.toggleRightFormsFlyoutV751 === 'function') return window.toggleRightFormsFlyoutV751(e); return window.navV700('FORMS'); }
      if (act === 'MENU') { if (typeof window.toggleMenuDrawerV710 === 'function') return window.toggleMenuDrawerV710(e); const mb = document.getElementById('smyk710MenuBtn'); if (mb) mb.click(); }
    });
    document.addEventListener('keydown', function onEsc(ev) { if (ev.key === 'Escape') { closeSheet(); document.removeEventListener('keydown', onEsc); } });
    document.body.appendChild(s);
  }
  window.openMoreSheetV12174 = openSheet;

  // ----------------------------------------------------------------------- Admin: one-tap switch ----
  function mountAdminSwitch() {
    if (!canEditFlags) return;
    if (activeId() !== 'ADMIN') return;
    const stage = document.getElementById('smyk700AppleOsStage'); if (!stage) return;
    let card = document.getElementById('smyk12174AdminSwitch');
    if (!card) {
      card = document.createElement('div');
      card.id = 'smyk12174AdminSwitch';
      card.className = 'smyk12174-admin-switch';
      stage.insertBefore(card, stage.firstChild);
      card.addEventListener('click', async (e) => {
        const b = e.target.closest('[data-mshell-toggle]'); if (!b) return;
        b.disabled = true;
        try { await window.setMobileShellV12174(!flags.mobileShell); } catch (err) { alert('Could not save: ' + err.message); }
        paintSwitch(card);
      });
    }
    paintSwitch(card);
  }
  function paintSwitch(card) {
    const on = Boolean(flags.mobileShell);
    card.innerHTML = `<div><b>📱 New phone layout</b><div class="smyk12174-muted">${on ? 'ON — phones open every screen directly with one bottom bar.' : 'OFF — phones use the older Mobile App Mode.'} Takes effect on the next page load.</div></div>
      <button type="button" class="smyk12174-switch${on ? ' on' : ''}" data-mshell-toggle aria-pressed="${on}">${on ? 'ON' : 'OFF'}</button>`;
  }

  // --------------------------------------------------------------------------------------- wiring ----
  window.addEventListener('samyak:stage-rendered', () => { if (shellOn()) { stripAppMode(); renderBar(); } mountAdminSwitch(); });
  let rz = 0;
  window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(applyShell, 200); });
  function start() {
    applyShell();
    loadFlags();
    // The bootstrap (viewer role) arrives after first paint: repaint the bar until it settles.
    let n = 0; const t = setInterval(() => { if (shellOn()) { const b = document.getElementById('smyk12174MobileBar'); if (b) b.removeAttribute('data-sig'); renderBar(); } if (++n > 20) clearInterval(t); }, 1000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* Batch B — broken routes, endless spinners, input sizes.
 *  - B1 renderRouteV12174(tab, el): called by the v700 stage dispatcher before its old "unknown tab → Home" fallback.
 *    BRANCH_CASH / CUSTODIAN_CASH / NETWORK_CASH → Hisab · custodian cash (read-only /api/v12132/cash/ssot);
 *    SAMYAK_PULSE_ADMIN / PRESENCE_KIOSK / SAMYAK_PULSE → Samyak Pulse cockpit (HR / Admin) or the staff Punch (ESS);
 *    a few legacy aliases → their real screens; an id nobody renders → a clear "screen not found" card (never the
 *    Executive rankings page, never Pocket Mode). Ids other modules render themselves keep the old fallback.
 *  - B2 loader watchdog: a stage "Loading …" that is still there after 10 s retries once, then shows
 *    "Couldn't load — tap to retry". The 3-Pillar Rankings host gets its own retry.
 */
(function () {
  'use strict';
  if (window.__SAMYAK_V12174_B__) return;
  window.__SAMYAK_V12174_B__ = true;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const inr = (n) => '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN');
  const viewer = () => { const st = window.STATE || {}; return (st.bootstrap && st.bootstrap.viewer) || {}; };

  function retryCard(title, detail, onRetryJs) {
    return `<div class="smyk12174-fail" role="status"><div class="smyk12174-fail-t">⚠️ ${esc(title)}</div><div class="smyk12174-muted">${esc(detail || 'Please check your connection and try again.')}</div>
      <div class="smyk12174-fail-acts"><button type="button" class="btn700 btn700-blue" onclick="${onRetryJs || "window.renderActiveStage&&window.renderActiveStage({forceFresh:true})"}">↻ Tap to retry</button>
      <button type="button" class="btn700 btn700-soft" onclick="window.navV700('HOME')">🏠 Home</button></div></div>`;
  }
  window.retryCardHtmlV12174 = retryCard;

  async function getJson(url, ms) {
    const ctl = typeof AbortController === 'function' ? new AbortController() : null;
    const t = setTimeout(() => { if (ctl) ctl.abort(); }, ms || 15000);
    try {
      const r = await fetch(url, { credentials: 'same-origin', cache: 'no-store', signal: ctl ? ctl.signal : undefined });
      const j = await r.json().catch(() => ({}));
      return Object.assign({ httpStatus: r.status }, j);
    } finally { clearTimeout(t); }
  }

  // ---- Hisab · custodian cash ----
  async function renderCustodianCash(el) {
    el.innerHTML = '<div class="card700 smyk12174-loading">Loading Hisab · custodian cash…</div>';
    let j;
    try { j = await getJson('/api/v12132/cash/ssot', 30000); } catch (_e) { j = null; }
    if (!j || !j.ok) {
      el.innerHTML = retryCard(j && j.httpStatus === 403 ? 'Custodian cash is not open for your role' : 'Couldn’t load custodian cash', j && j.httpStatus === 403 ? 'Ask Accounts or the CMD if you need this screen.' : '', "window.navV700('BRANCH_CASH')");
      return true;
    }
    const cs = j.custodianSummary || {}; const bs = j.branchSummary || {};
    const cust = (j.custodians || []).slice().sort((a, b) => (Number(b.liveCashInHandRs) || 0) - (Number(a.liveCashInHandRs) || 0));
    const br = (j.branches || []).slice().sort((a, b) => (Number(b.liveCashInHandRs) || 0) - (Number(a.liveCashInHandRs) || 0));
    el.innerHTML = `<div class="card700 smyk12174-cash">
        <div class="smyk12174-cash-hd"><div><div class="smyk12174-kicker">💵 Hisab · Custodian cash (live)</div>
          <h2>Cash with custodians: ${inr(cs.totalLiveCashInHandRs)}</h2>
          <div class="smyk12174-muted">${Number(cs.custodianCount) || cust.length} custodians · branch desks hold ${inr(bs.totalLiveCashInHandRs)} across ${Number(bs.branchCount) || br.length} brand-owned branches · as of ${esc(j.computedAtIst || '')}</div></div>
          <div class="smyk12174-cash-acts"><button type="button" class="btn700 btn700-emerald" onclick="window.navV700('HISAB')">🧾 Branch settlement</button>
          ${typeof window.openCustodianEntriesDrawerV1060 === 'function' ? '<button type="button" class="btn700 btn700-soft" onclick="window.openCustodianEntriesDrawerV1060()">📒 Custodian entries</button>' : ''}</div></div>
        <div class="smyk12174-cash-grid">${cust.map((c) => `<div class="smyk12174-cash-card"><div class="smyk12174-muted">${esc(c.label || c.name || c.id)}</div><div class="smyk12174-cash-amt">${inr(c.liveCashInHandRs != null ? c.liveCashInHandRs : c.balanceRs)}</div></div>`).join('')}</div>
        <h3 class="smyk12174-h3">Branch desk cash</h3>
        <div class="smyk12174-cash-rows">${br.map((b) => `<div class="smyk12174-cash-row"><div><b>${esc(b.branch || b.name)}</b><div class="smyk12174-muted">${esc(b.breakdownText || '')}</div></div><div class="smyk12174-cash-amt sm">${inr(b.liveCashInHandRs)}</div></div>`).join('') || '<div class="smyk12174-muted">No branch cash rows.</div>'}</div>
      </div>`;
    return true;
  }

  // ---- Samyak Pulse (HR cockpit, or the staff's own Punch) ----
  async function renderPulse(el) {
    el.innerHTML = '<div id="smyk12174PulseHost" class="smyk12174-pulse"><div class="card700 smyk12174-loading">Loading Samyak Pulse…</div></div>';
    const host = el.querySelector('#smyk12174PulseHost');
    let ok = false;
    try {
      if (typeof window.mountSamyakPulseCockpitV12145 === 'function') ok = await Promise.race([window.mountSamyakPulseCockpitV12145(host, { initialTab: 'dashboard' }), new Promise((r) => setTimeout(() => r('timeout'), 15000))]);
    } catch (_e) { ok = false; }
    if (ok === true) return true;
    if (ok === 'timeout') { host.innerHTML = retryCard('Samyak Pulse is taking too long', '', "window.navV700('SAMYAK_PULSE_ADMIN')"); return true; }
    // Not an HR / Admin role (or the cockpit could not open): the staff's own Punch screen, inside the portal.
    host.innerHTML = `<div class="card700 smyk12174-ess"><div class="smyk12174-cash-hd"><div><div class="smyk12174-kicker">📍 Samyak Pulse</div><h2>My attendance · Punch</h2></div>
      <a class="btn700 btn700-soft" href="/pulse/ess" target="_blank" rel="noopener">↗ Open full screen</a></div>
      <iframe class="smyk12174-ess-frame" src="/pulse/ess" title="Samyak Pulse — my attendance" loading="lazy"></iframe></div>`;
    return true;
  }

  const ALIASES = {
    FEES: ['STUDENTS', 'CASH_HISAB'], LMS: ['FACULTY_LMS'], ACADEMY: ['FACULTY_LMS'],
    CUSTODIAN: ['BRANCH_CASH'], FINANCE: ['ACCOUNTS']
  };
  ALIASES.RULES_CONTROL = ['ADMIN', 'RULES_AUDIT', 'openRulesControlCenterV1098']; // the Admin hub, then the Rules Control Center panel
  // Ids other modules render on their own after the stage paints (keep the old Home fallback for these).
  const SELF_RENDERED = new Set(['HOME', 'PULSE', 'MY_ACTIONS', 'MM', 'MM_PERSONAL', 'BATCHES', 'ANALYTICS_V890', 'STAFF_COCKPIT', 'CLASSROOM_LMS', 'FORMS', 'FEED', 'MENU']);

  window.renderRouteV12174 = async function (tab, el) {
    const t = String(tab || '').toUpperCase();
    if (!el) return false;
    if (t === 'BRANCH_CASH' || t === 'CUSTODIAN_CASH' || t === 'NETWORK_CASH') return renderCustodianCash(el);
    if (t === 'SAMYAK_PULSE_ADMIN' || t === 'PRESENCE_KIOSK' || t === 'SAMYAK_PULSE') {
      if (viewer().isPartner) { el.innerHTML = retryCard('Samyak Pulse is for Samyak staff', 'Partner centres use their own attendance.', "window.navV700('HOME')"); return true; }
      return renderPulse(el);
    }
    if (ALIASES[t]) { const a = ALIASES[t]; setTimeout(() => { Promise.resolve(window.navV700(a[0], a[1])).then(() => { if (a[2] && typeof window[a[2]] === 'function') window[a[2]](); }).catch(() => {}); }, 0); el.innerHTML = '<div class="card700 smyk12174-loading">Opening…</div>'; return true; }
    if (SELF_RENDERED.has(t)) return false;
    el.innerHTML = retryCard('This screen could not be found', 'The link may be old. Use the menu or go Home.', "window.navV700('HOME')");
    return true;
  };

  // ---- B2 loader watchdog (stage only; never touches forms or inputs) ----
  const LOADING_RE = /^\s*(⏳\s*)?(Loading|Fetching|Preparing)\b[^]{0,70}?(\.\.\.|…)\s*$/i;
  const seen = new WeakMap();
  function sweep() {
    const stage = document.getElementById('smyk700AppleOsStage'); if (!stage) return;
    const rk = document.getElementById('smyk722ThreePillarHost');
    if (rk && /3-Pillar Rankings (ready on refresh|\.\.\.)|Loading 3-Pillar/i.test(rk.textContent || '')) handle(rk, () => window.hydrateHomeRankingsAndPlannerV722 && window.hydrateHomeRankingsAndPlannerV722(), "window.hydrateHomeRankingsAndPlannerV722&&window.hydrateHomeRankingsAndPlannerV722()", '3-Pillar Rankings');
    stage.querySelectorAll('div, span, p').forEach((n) => {
      if (n.childElementCount > 1 || n.closest('form, .smyk12174-fail') || n.querySelector('.smyk12174-stuck-note')) return;
      const txt = n.textContent || ''; if (txt.length > 90 || !LOADING_RE.test(txt)) return; if (n.id === 'smyk722ThreePillarHost' || n.closest('#smyk722ThreePillarHost')) return;
      const r = n.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return;
      handle(n, null, '', txt.replace(/^\s*(⏳\s*)?(Loading|Fetching|Preparing)\s*/i, '').replace(/(\.\.\.|…)\s*$/, '').trim() || 'this section');
    });
  }
  function handle(n, retryFn, retryJs, what) {
    const now = Date.now(); const s = seen.get(n);
    if (!s) { seen.set(n, { t: now, retried: false }); return; }
    if (now - s.t < (retryFn ? 10000 : 20000)) return;
    if (retryFn && !s.retried) { s.retried = true; s.t = now; try { retryFn(); } catch (_e) { /* fall through to the note */ } return; }
    if (s.noted) return;
    s.noted = true;
    const js = retryJs || "window.renderActiveStage&&window.renderActiveStage({forceFresh:true})";
    if (retryFn) { // our own section (3-Pillar Rankings): a clear message in place of the endless spinner
      n.innerHTML = `<span class="smyk12174-stuck">Couldn’t load ${esc(what)}. <button type="button" class="smyk12174-linkbtn" onclick="${js}">↻ Tap to retry</button></span>`;
      return;
    }
    // Someone else's loader: never touch it — add a small retry note beside it (it disappears with the loader).
    const note = document.createElement('span');
    note.className = 'smyk12174-stuck smyk12174-stuck-note';
    note.setAttribute('data-smyk12174-stuck', '1');
    note.innerHTML = ` Still loading ${esc(what)}… <button type="button" class="smyk12174-linkbtn" onclick="${js}">↻ Tap to retry</button>`;
    n.appendChild(note);
  }
  setInterval(sweep, 2500);
})();

/* Batch C — nothing covers a button.
 *  C1 desktop top bar always fits: tighter spacing → inactive pills icon-only (full name kept as tooltip + aria-label)
 *     → last resort: trailing pills move into a small list under ☰ Menu. Never a hidden sideways scroll.
 *  C2 the floating Filter pill (#smyk160FilterPill, kept in the DOM) is replaced by a "⚲ Filter" button docked in the
 *     page's own toolbar; it opens the same Smart Filter drawer.
 *  C3 Kanha (CSS): small, bottom-right, above the bottom bar, clickable only on its round face.
 *  C4 gift pop-ups: small corner toast, closed after 6 s.
 *  C5 view-mode toasts ("Showing items assigned to you" …) show as a short note under the page title.
 */
(function () {
  'use strict';
  if (window.__SAMYAK_V12174_C__) return;
  window.__SAMYAK_V12174_C__ = true;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---- C1 ----
  function splitLabel(btn) {
    if (btn.querySelector('.smyk12174-lbl') || btn.id === 'smyk710MenuBtn') return;
    const txt = (btn.textContent || '').trim();
    const m = txt.match(/^(\S+)\s+(.+)$/);
    if (!m || /[A-Za-z]/.test(m[1])) return;
    btn.setAttribute('title', btn.getAttribute('title') || m[2]);
    btn.setAttribute('aria-label', btn.getAttribute('aria-label') || m[2]);
    btn.innerHTML = `<span class="smyk12174-ico">${esc(m[1])}</span> <span class="smyk12174-lbl">${esc(m[2])}</span>`;
  }
  let fitting = false;
  function fitTopNav() {
    const nav = document.getElementById('smyk700TopNavBar');
    if (!nav || fitting) return;
    fitting = true;
    try {
      nav.removeAttribute('data-smyk12174-fit');
      nav.querySelectorAll('[data-smyk12174-ovf], [data-smyk12174-icon]').forEach((b) => { b.removeAttribute('data-smyk12174-ovf'); b.removeAttribute('data-smyk12174-icon'); });
      const menu = document.getElementById('smyk710MenuBtn');
      if (menu) menu.removeAttribute('data-smyk12174-more');
      if (window.innerWidth <= 768) return;
      const over = () => nav.scrollWidth > nav.clientWidth + 1;
      if (!over()) return;
      nav.setAttribute('data-smyk12174-fit', 'tight');
      if (!over()) return;
      nav.querySelectorAll('[data-tab]:not(#smyk710MenuBtn)').forEach(splitLabel);
      nav.setAttribute('data-smyk12174-fit', 'icons');
      // icon-only one pill at a time, from the right, only as far as needed
      for (const p of [...nav.querySelectorAll('[data-tab]:not(#smyk710MenuBtn):not(.active)')].reverse()) {
        if (!over()) break;
        p.setAttribute('data-smyk12174-icon', '1');
      }
      if (!over()) return;
      const pills = [...nav.querySelectorAll('[data-tab]:not(#smyk710MenuBtn):not(.active)')].reverse();
      const moved = [];
      for (const p of pills) { if (!over()) break; p.setAttribute('data-smyk12174-ovf', '1'); moved.push(p.getAttribute('data-tab')); }
      if (menu && moved.length) menu.setAttribute('data-smyk12174-more', moved.reverse().join(','));
    } finally { fitting = false; }
  }
  window.fitTopNavV12174 = fitTopNav;
  // Menu opened while pills were moved: list them at the top of a small panel under the Menu button.
  document.addEventListener('click', (ev) => {
    const menu = ev.target && ev.target.closest && ev.target.closest('#smyk710MenuBtn');
    const old = document.getElementById('smyk12174NavMore');
    if (old && !(ev.target.closest && ev.target.closest('#smyk12174NavMore'))) old.remove();
    if (!menu || !menu.getAttribute('data-smyk12174-more')) return;
    const nav = document.getElementById('smyk700TopNavBar');
    const ids = menu.getAttribute('data-smyk12174-more').split(',').filter(Boolean);
    const r = menu.getBoundingClientRect();
    const box = document.createElement('div');
    box.id = 'smyk12174NavMore';
    box.style.top = Math.round(r.bottom + 6) + 'px';
    box.style.left = Math.max(8, Math.round(r.left - 40)) + 'px';
    box.innerHTML = '<div class="smyk12174-muted">From the top bar</div>' + ids.map((id) => {
      const p = nav && nav.querySelector(`[data-tab="${id}"]`);
      const label = p ? (p.getAttribute('title') || p.textContent || id).trim() : id;
      const ico = p && p.querySelector('.smyk12174-ico') ? p.querySelector('.smyk12174-ico').textContent + ' ' : '';
      return `<button type="button" data-smyk12174-go="${esc(id)}">${esc(ico + label)}</button>`;
    }).join('');
    box.addEventListener('click', (e) => { const b = e.target.closest('[data-smyk12174-go]'); if (b) { box.remove(); window.navV700(b.getAttribute('data-smyk12174-go')); } });
    document.body.appendChild(box);
  }, true);

  // ---- C2 ----
  function filterHost() {
    const band = document.querySelector('#smyk12155Band3 .smyk12155-band3-tools');
    if (band && band.getBoundingClientRect().width > 0) return { el: band, mode: 'prepend' };
    const strip = document.querySelector('#smyk12146Cockpit .s46-bar .s60-strip') || document.querySelector('#smyk12146Cockpit .s46-bar .s46-row');
    if (strip && strip.getBoundingClientRect().width > 0) return { el: strip, mode: 'prepend' };
    const tray = document.querySelector('#smyk700AppleOsStage .smyk700-subtab-tray');
    if (tray && tray.getBoundingClientRect().width > 0) return { el: tray, mode: 'append' };
    const stage = document.getElementById('smyk700AppleOsStage');
    return stage ? { el: stage, mode: 'row' } : null;
  }
  function syncFilterDock() {
    const pill = document.getElementById('smyk160FilterPill');
    const show = Boolean(pill && pill.classList.contains('show'));
    document.documentElement.setAttribute('data-smyk12174-filterdock', show ? '1' : '0');
    let btn = document.getElementById('smyk12174FilterDock');
    if (!show) { if (btn) btn.remove(); const row = document.getElementById('smyk12174FilterRow'); if (row) row.remove(); return; }
    const host = filterHost(); if (!host) return;
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button'; btn.id = 'smyk12174FilterDock'; btn.className = 'smyk12174-filter-dock';
      btn.addEventListener('click', () => { const p = document.getElementById('smyk160FilterPill'); if (p) p.click(); });
    }
    const badge = pill.querySelector('.badge');
    const n = badge && !badge.hidden ? Number(badge.textContent) || 0 : 0;
    const html = '<span aria-hidden="true">⚲</span> Filter' + (n ? ` <b>${n}</b>` : '');
    if (btn.innerHTML !== html) btn.innerHTML = html;
    btn.title = pill.title || 'Smart Filter';
    let target = host.el;
    if (host.mode === 'row') {
      let row = document.getElementById('smyk12174FilterRow');
      if (!row || row.parentNode !== host.el) { row = document.createElement('div'); row.id = 'smyk12174FilterRow'; row.className = 'smyk12174-filter-row'; host.el.insertBefore(row, host.el.firstChild); }
      target = row;
    } else { const row = document.getElementById('smyk12174FilterRow'); if (row) row.remove(); }
    if (btn.parentNode !== target) { if (host.mode === 'prepend') target.insertBefore(btn, target.firstChild); else target.appendChild(btn); }
  }

  // ---- C4 + C5 ----
  const giftTimers = new WeakSet();
  const VIEW_RE = /(Showing (items|team|all|everything|your|only)|View[- ]?Mode|Viewing as|lens)/i;
  let lastNote = '';
  function sweepToasts() {
    const g = document.getElementById('smyk12138gGiftToast');
    if (g && !giftTimers.has(g)) { giftTimers.add(g); setTimeout(() => { if (g.parentNode) g.remove(); }, 6000); }
    const t = document.getElementById('smyk700Toast');
    if (!t) return;
    const txt = (t.textContent || '').trim();
    const isView = Boolean(txt) && VIEW_RE.test(txt) && txt.length < 120;
    t.classList.toggle('smyk12174-toast-inline', isView);
    if (!isView || txt === lastNote) return;
    lastNote = txt;
    const stage = document.getElementById('smyk700AppleOsStage'); if (!stage) return;
    let note = document.getElementById('smyk12174ViewNote');
    if (!note) { note = document.createElement('div'); note.id = 'smyk12174ViewNote'; note.className = 'smyk12174-view-note'; note.setAttribute('role', 'status'); }
    note.textContent = txt;
    stage.insertBefore(note, stage.firstChild);
    clearTimeout(note._t);
    note._t = setTimeout(() => { if (note.parentNode) note.remove(); lastNote = ''; }, 5000);
  }

  function tick() { try { fitTopNav(); } catch (_e) { /* never block the page */ } try { syncFilterDock(); } catch (_e) { /* ignore */ } try { sweepToasts(); } catch (_e) { /* ignore */ } }
  window.addEventListener('resize', () => { clearTimeout(tick._r); tick._r = setTimeout(tick, 150); });
  document.addEventListener('samyak:stage-rendered', () => setTimeout(tick, 60));
  const hdrObs = new MutationObserver(() => setTimeout(fitTopNav, 0));
  (function watchHeader() { const h = document.getElementById('smyk700AppleHeader'); if (h) hdrObs.observe(h, { childList: true }); else setTimeout(watchHeader, 500); })();
  setInterval(tick, 900);
})();

/* Batch D — desktop polish.
 *  D1 Students: a click on a student's name or row (not on a button / link / field) opens the 360° view — the newer
 *     cockpit already does; the older directory table now does too (it presses the row's own 360° button).
 *  D2 Approvals: the older "⏳ Pending / 📜 History" block (#smyk12144bBody) under "Approvals in one place" holds things the
 *     hub does not show yet (Tier 1 auto-approve countdowns, Safe / Good / High-Impact / AI Auto-Approved / 11 AM Digest
 *     queues, staff payment items). Moving them would mean changing approval screens, so the block is kept, folded behind a
 *     "Legacy view" button (display only; the choice is remembered on this device).
 */
(function () {
  'use strict';
  if (window.__SAMYAK_V12174_D__) return;
  window.__SAMYAK_V12174_D__ = true;
  const LS = 'smyk12174_legacy_appr_open';

  document.addEventListener('click', (ev) => {
    const t = ev.target;
    if (!t || !t.closest) return;
    const row = t.closest('tr.smyk910-stu-compact-row');
    if (!row || t.closest('button, a, input, select, textarea, label, [data-ie], [onclick]')) return;
    const b360 = [...row.querySelectorAll('button')].find((b) => /^\s*360/.test(b.textContent || ''));
    if (b360) b360.click();
  });

  function foldLegacyApprovals() {
    const body = document.getElementById('smyk12144bBody');
    const hub = document.getElementById('s163ApprHub');
    if (!body || !hub) return;
    const open = (() => { try { return localStorage.getItem(LS) === '1'; } catch (_e) { return false; } })();
    body.setAttribute('data-smyk12174-legacy', open ? 'open' : 'folded');
    let btn = document.getElementById('smyk12174LegacyApprBtn');
    if (!btn || btn.nextElementSibling !== body) {
      if (btn) btn.remove();
      btn = document.createElement('button');
      btn.type = 'button'; btn.id = 'smyk12174LegacyApprBtn'; btn.className = 'smyk12174-legacy-btn';
      btn.addEventListener('click', () => {
        const nowOpen = body.getAttribute('data-smyk12174-legacy') !== 'open';
        try { localStorage.setItem(LS, nowOpen ? '1' : '0'); } catch (_e) { /* private mode */ }
        foldLegacyApprovals();
      });
      body.parentNode.insertBefore(btn, body);
    }
    const m = (body.textContent || '').match(/🟢\s*(\d+)\s*🟡\s*(\d+)\s*🔴\s*(\d+)/);
    const n = m ? Number(m[1]) + Number(m[2]) + Number(m[3]) : 0;
    const label = open ? '▴ Hide legacy view' : `📂 Legacy view — fee & money approval queue${n ? ` (${n} waiting)` : ''} · Tier 1 countdowns · Safe · Good · High-Impact · AI Auto-Approved · 11 AM Digest`;
    if (btn.textContent !== label) btn.textContent = label;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  window.foldLegacyApprovalsV12174 = foldLegacyApprovals;
  document.addEventListener('samyak:stage-rendered', () => setTimeout(foldLegacyApprovals, 80));
  setInterval(foldLegacyApprovals, 1000);
})();

/* Batch E/F — one number everywhere + no stale drive dates (display only).
 *  F1 any placement / drive text on screen with a past 2nd- or 3rd-Saturday date shows the next occurrence instead
 *     (same rule as server/samyak_v12174_drive_dates.js, which the Voice AI replies and prompts use).
 *  E  Voice AI quotes ONE centre count: the scripts' fixed "117" follow the live "N Active Centers" tile.
 */
(function () {
  'use strict';
  if (window.__SAMYAK_V12174_E__) return;
  window.__SAMYAK_V12174_E__ = true;
  const MON_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const MON_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const MON_HI = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
  const CTX = /placement|drive|\bPRD\b|readiness|recruit|प्लेसमेंट|ड्राइव|रेडीनेस/i;
  const EN = '(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)';
  const HI = '(जनवरी|फ़रवरी|फरवरी|मार्च|अप्रैल|मई|जून|जुलाई|अगस्त|सितंबर|अक्टूबर|नवंबर|दिसंबर)';
  const PAIR = new RegExp(`\\b(\\d{1,2})\\s*(&|and)\\s*(\\d{1,2})(\\s+|-)${EN}\\b`, 'g');
  const DEN = new RegExp(`\\b(\\d{1,2})(st|nd|rd|th)?([\\s-])${EN}\\b(?:([,\\s-]+)(20\\d\\d))?`, 'g');
  const DHI = new RegExp(`(\\d{1,2})(\\s*)${HI}`, 'g');
  const todayMs = () => { const d = new Date(Date.now() + 19800000); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); };
  const nthSat = (y, m, n) => { const f = new Date(Date.UTC(y, m, 1)).getUTCDay(); return Date.UTC(y, m, 1 + ((6 - f + 7) % 7) + 7 * (n - 1)); };
  const satIdx = (ms) => { const d = new Date(ms); return d.getUTCDay() === 6 ? Math.floor((d.getUTCDate() - 1) / 7) + 1 : 0; };
  const nextSat = (n, t0) => { const t = new Date(t0); for (let i = 0; i < 14; i++) { const y = t.getUTCFullYear() + Math.floor((t.getUTCMonth() + i) / 12); const m = (t.getUTCMonth() + i) % 12; const ms = nthSat(y, m, n); if (ms >= t0) return ms; } return 0; };
  const monIdx = (w) => { const hi = MON_HI.indexOf(w); if (hi >= 0) return hi; if (w === 'फरवरी') return 1; const l = String(w).toLowerCase(); return MON_SHORT.findIndex((s) => l.startsWith(s.toLowerCase())); };
  function fresh(text) {
    let s = String(text || '');
    if (!s || !/\d/.test(s) || !CTX.test(s)) return s;
    const t0 = todayMs(); let changed = false;
    const swap = (dStr, mon, yText) => {
      const day = Number(dStr); if (!(day >= 1 && day <= 31) || mon < 0) return null;
      let y = yText ? Number(yText) : new Date(t0).getUTCFullYear();
      if (!yText) { const ms0 = Date.UTC(y, mon, day); if (ms0 - t0 > 200 * 864e5) y -= 1; else if (t0 - ms0 > 200 * 864e5) y += 1; }
      const ms = Date.UTC(y, mon, day); if (ms >= t0) return null;
      const n = satIdx(ms); if (n !== 2 && n !== 3) return null;
      const nx = nextSat(n, t0); return nx ? new Date(nx) : null;
    };
    s = s.replace(PAIR, (m0, a, j, b, sep, mon) => `${a}${sep}${mon} ${j} ${b}${sep}${mon}`);
    s = s.replace(DEN, (m0, d, ord, sep, mw, ys, yt) => { const nd = swap(d, monIdx(mw), yt); if (!nd) return m0; changed = true; const dd = String(nd.getUTCDate()).padStart(d.length === 2 && d[0] === '0' ? 2 : 1, '0'); return `${dd}${sep}${mw.length > 4 ? MON_LONG[nd.getUTCMonth()] : MON_SHORT[nd.getUTCMonth()]}${yt ? ys + nd.getUTCFullYear() : ''}`; });
    s = s.replace(DHI, (m0, d, sp, mw) => { const nd = swap(d, monIdx(mw), ''); if (!nd) return m0; changed = true; return `${nd.getUTCDate()}${sp}${MON_HI[nd.getUTCMonth()]}`; });
    if (changed) s = s.replace(/\bTHIS Saturday,?\s*/g, 'Saturday, ').replace(/\bthis Saturday\b/gi, 'on Saturday').replace(/इस शनिवार/g, 'शनिवार');
    return s;
  }
  window.freshDriveDatesV12174 = fresh;
  const MONTH_ANY = new RegExp(EN + '|' + HI);

  function sweep() {
    const stage = document.getElementById('smyk700AppleOsStage');
    if (!stage) return;
    const tab = String((window.STATE && window.STATE.activeTab) || '').toUpperCase();
    let liveCentres = 0;
    if (tab === 'VOICE_AI') { const m = (stage.innerText || '').match(/\b(\d{2,4}) Active Centers\b/); liveCentres = m ? Number(m[1]) : 0; }
    const w = document.createTreeWalker(stage, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.nodeValue && /\d/.test(n.nodeValue) && !(n.parentElement && n.parentElement.closest('input, textarea, [contenteditable="true"], script, style')) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) });
    const edits = [];
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const v = n.nodeValue;
      const hasMon = MONTH_ANY.test(v);
      if (!hasMon && !(liveCentres && /\b117\b/.test(v))) continue;
      const ctx = !hasMon || CTX.test(v) ? v : String(((n.parentElement && n.parentElement.closest('li, p, div, section')) || {}).textContent || '').slice(0, 400);
      let out = CTX.test(ctx) && !CTX.test(v) ? fresh(v + ' placement').replace(/ placement$/, '') : fresh(v);
      if (liveCentres && liveCentres !== 117) out = out.replace(/\b117(?=\s*(?:Active|Pan-India|एक्टिव|Active Pan))/g, String(liveCentres)).replace(/(Pan-India\s+)117\b/g, `$1${liveCentres}`);
      if (out !== v) edits.push([n, out]);
    }
    edits.forEach(([n, out]) => { n.nodeValue = out; });
  }
  document.addEventListener('samyak:stage-rendered', () => setTimeout(sweep, 120));
  setInterval(sweep, 2500);
})();

/* ===== E2. Home revenue card = the shared figure (display only) =====
 * The Home "Brand-owned revenue" card is filled by the bootstrap overlay only when the canonical snapshot is already
 * warm; otherwise it falls back to an older sub-admin figure (e.g. ₹16.5 L while Finance says ₹29.1 L). Once
 * /api/v12174/one-numbers answers, the card's value and target line show that one figure. */
(function () {
  'use strict';
  if (window.__SAMYAK_V12174_E2__) return;
  window.__SAMYAK_V12174_E2__ = true;
  let one = null; let at = 0; let busy = false;
  const inr = (n) => '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN');
  const lakh = (n) => '₹' + (Math.round((Number(n) || 0) / 1000) / 100).toFixed(2) + 'L';
  function load() {
    if (busy || (one && Date.now() - at < 60000)) return;
    busy = true;
    fetch('/api/v12174/one-numbers', { credentials: 'same-origin', cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d && d.ok) { one = d; at = Date.now(); window.oneNumbersV12174 = d; paint(); } })
      .catch(() => {})
      .then(() => { busy = false; });
  }
  window.getOneNumbersV12174 = () => one;
  function paint() {
    const w = document.getElementById('smyk733CmdBoWidget1');
    if (!w) return;
    if (!one) { load(); return; }
    const rv = one.revenue; if (!rv || !(rv.brandOwnedMonthRs > 0)) return;
    const val = [...w.querySelectorAll('div')].find((d) => !d.children.length && /^\s*₹[\d,]+\s*$/.test(d.textContent || ''));
    const want = inr(rv.brandOwnedMonthRs);
    if (val && val.textContent.trim() !== want) { val.textContent = want; val.title = rv.label + ' · ' + rv.netLabel + ': ' + inr(rv.netRs); }
    if (one.target && one.target.rs > 0) {
      // "NN% Pro-Rata (Day d/D)" badge recomputed from the same figure and target.
      [...w.querySelectorAll('span')].forEach((sp) => {
        const m = !sp.children.length && /^\s*[\d.]+% Pro-Rata \(Day (\d+)\/(\d+)\)\s*$/.exec(sp.textContent || '');
        if (!m) return;
        const pr = one.target.rs * Number(m[1]) / Number(m[2]);
        const txt = (pr > 0 ? (Math.round((rv.brandOwnedMonthRs / pr) * 1000) / 10) : 0) + '% Pro-Rata (Day ' + m[1] + '/' + m[2] + ')';
        if (sp.textContent.trim() !== txt) sp.textContent = txt;
      });
      [...w.querySelectorAll('div')].forEach((d) => {
        if (d.children.length || !/^\s*Target:/i.test(d.textContent || '') || /Stretch|Dec-|Jan-|Feb-/.test(d.textContent)) return;
        d.textContent = 'Target: ' + lakh(one.target.rs) + ' · ' + one.target.label;
      });
    }
  }
  document.addEventListener('samyak:stage-rendered', () => setTimeout(paint, 200));
  setInterval(paint, 3000);
})();

/* ===== C3b. Measure the v12.1.73 Punch strip so the page padding and Kanha stack above it (display only) ===== */
(function () {
  'use strict';
  if (window.__SAMYAK_V12174_C3B__) return;
  window.__SAMYAK_V12174_C3B__ = true;
  const root = document.documentElement;
  function measureQuick() {
    const q = document.getElementById('s173Quick');
    const r = q ? q.getBoundingClientRect() : null;
    // v12.1.77: the strip can be dragged anywhere (inline left/top). Only a strip in its own bottom place stacks with
    // the bottom bar and Kanha; a dragged strip leaves the page padding and Kanha where they normally sit.
    const docked = Boolean(q && !q.style.left && !q.style.top);
    const shown = Boolean(docked && r && r.height > 0 && r.width > 0 && getComputedStyle(q).display !== 'none' && getComputedStyle(q).visibility !== 'hidden');
    const h = shown ? Math.ceil(r.height) + 'px' : '0px';
    if (root.getAttribute('data-smyk12174-quick') !== (shown ? '1' : '0')) root.setAttribute('data-smyk12174-quick', shown ? '1' : '0');
    if (root.style.getPropertyValue('--smyk12174-quick-h') !== h) root.style.setProperty('--smyk12174-quick-h', h);
  }
  window.measureQuickStripV12174 = measureQuick;
  window.addEventListener('resize', measureQuick);
  setInterval(measureQuick, 1000);
  setTimeout(measureQuick, 300);
})();

/* ===== D2. Esc closes the top pop-up (v12.1.73 carry-over: Log Hisab, + Create Batch, Branch Review QR, DUE Logs, Raise Ticket) =====
 * Runs after the pop-up's own Esc handler (next tick). If the top open pop-up is still on screen, the layer presses its own
 * visible close control (✕ / × / Close / Cancel / aria-label "close") — the same thing a user's click does. Never a save button. */
(function () {
  'use strict';
  if (window.__SAMYAK_V12174_D2__) return;
  window.__SAMYAK_V12174_D2__ = true;
  const SKIP = '#smyk12174MobileBar, #smyk12174MoreSheet, #smyk700AppleHeader, #s137KanhaStage, #s173Quick, #smyk700Toast, .smyk12174-view-note, #smyk12174NavMore';
  const POP = /(modal|overlay|popup|pop-up|dialog|drawer|sheet|lightbox|backdrop)/i;
  const vis = (el) => { if (!el || !el.isConnected) return false; const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false; const r = el.getBoundingClientRect(); return r.width > 40 && r.height > 40 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth; };
  const zOf = (el) => { let z = 0; for (let n = el; n && n !== document.body; n = n.parentElement) { const v = parseInt(getComputedStyle(n).zIndex, 10); if (Number.isFinite(v)) z = Math.max(z, v); } return z; };
  function topPopup() {
    const cands = [];
    document.querySelectorAll('body *').forEach((el) => {
      if (el.closest(SKIP)) return;
      const cs = getComputedStyle(el);
      if (cs.position !== 'fixed' && !(el.getAttribute('role') === 'dialog' || el.getAttribute('aria-modal') === 'true' || el.tagName === 'DIALOG')) return;
      const tag = (el.id + ' ' + (typeof el.className === 'string' ? el.className : '') + ' ' + (el.getAttribute('role') || '')).trim();
      const r = el.getBoundingClientRect();
      const big = r.width * r.height >= innerWidth * innerHeight * 0.18;
      if (!(POP.test(tag) || el.getAttribute('role') === 'dialog' || el.getAttribute('aria-modal') === 'true' || el.tagName === 'DIALOG' || big)) return;
      if (!vis(el)) return;
      if (cands.some((c) => c.contains(el))) return; // keep outermost
      for (let i = cands.length - 1; i >= 0; i--) if (el.contains(cands[i])) cands.splice(i, 1);
      cands.push(el);
    });
    cands.sort((a, b) => zOf(b) - zOf(a));
    return cands.find((c) => closeCtl(c)) || null;
  }
  function closeCtl(root) {
    const ctl = [...root.querySelectorAll('button, [role="button"], a, span[onclick], div[onclick]')].filter((b) => {
      const r = b.getBoundingClientRect(); if (r.width <= 0 || r.height <= 0) return false;
      const cs = getComputedStyle(b); return cs.display !== 'none' && cs.visibility !== 'hidden';
    });
    const lab = (b) => ((b.getAttribute('aria-label') || '') + ' ' + (b.title || '') + ' ' + (typeof b.className === 'string' ? b.className : '') + ' ' + (b.id || '') + ' ' + (b.getAttribute('data-dclose') != null ? 'close' : ''));
    const txt = (b) => (b.textContent || '').trim();
    const X = '(?:✕|×|✖️?|❌)';
    return ctl.find((b) => /close(?!d)|dismiss|\bx\b/i.test(lab(b)) && !/save|submit|confirm|approve|send|pay/i.test(txt(b)))
      || ctl.find((b) => new RegExp('^(' + X + '|x|X)$').test(txt(b)))
      || ctl.find((b) => new RegExp('^(' + X + '\\s*)?(close|बंद करें)(\\s*' + X + ')?$', 'i').test(txt(b)))
      || ctl.find((b) => new RegExp('^(' + X + '\\s*)?(cancel|रद्द करें)(\\s*' + X + ')?$', 'i').test(txt(b)))
      || null;
  }
  // A pop-up with anything typed or changed is "dirty": the first Esc only warns, a second Esc within 3 s closes it,
  // so a stray Esc never throws away a half-filled form (New Admission, Log Hisab, Raise Ticket …).
  function isDirty(root) {
    for (const el of root.querySelectorAll('input, textarea, select')) {
      if (el.disabled || el.type === 'hidden') continue;
      if (el.tagName === 'SELECT') { for (const o of el.options) if (o.selected !== o.defaultSelected) return true; continue; }
      if (el.type === 'checkbox' || el.type === 'radio') { if (el.checked !== el.defaultChecked) return true; continue; }
      if (el.type === 'file') { if (el.files && el.files.length) return true; continue; }
      if ((el.value || '') !== (el.defaultValue || '')) return true;
    }
    return false;
  }
  let armed = null; let armedAt = 0;
  function warn() {
    let t = document.getElementById('smyk12174EscWarn');
    if (!t) { t = document.createElement('div'); t.id = 'smyk12174EscWarn'; t.setAttribute('role', 'status'); t.className = 'smyk12174-esc-warn'; document.body.appendChild(t); }
    t.textContent = 'Press Esc again to close without saving';
    t.style.cssText = 'position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:2147483646;background:#0f172a;color:#fff;font:600 13px/1.3 system-ui,sans-serif;padding:9px 14px;border-radius:10px;box-shadow:0 6px 20px rgba(0,0,0,.25);pointer-events:none;max-width:90vw;text-align:center;';
    clearTimeout(warn._t); warn._t = setTimeout(() => { if (t) t.remove(); }, 3000);
  }
  window.escCloseTopPopupV12174 = () => { const p = topPopup(); const c = p && closeCtl(p); if (c) { c.click(); return true; } return false; };
  document.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Escape' || ev.isComposing) return;
    const before = topPopup();
    if (!before) return;
    setTimeout(() => {
      if (!vis(before)) return; // its own handler closed it
      const c = closeCtl(before);
      if (!c) return;
      if (isDirty(before) && !(armed === before && Date.now() - armedAt < 3000)) { armed = before; armedAt = Date.now(); warn(); return; }
      armed = null;
      const w = document.getElementById('smyk12174EscWarn'); if (w) w.remove();
      c.click();
    }, 0);
  });
})();
