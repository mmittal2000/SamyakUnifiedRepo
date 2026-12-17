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
