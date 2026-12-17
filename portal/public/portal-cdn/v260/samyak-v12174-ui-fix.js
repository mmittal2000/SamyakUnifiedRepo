/* Samyak One v12.1.74 (Gate 192) — UI fix release (display only).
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
