/* v12.1.53 (Gate 171) — Clean SaaS shell: slim collapsible dark-navy left sidebar + clean 56px white top bar.
 * Rendering only. Every item comes from lists the portal already computes per role:
 *   - the role-scoped top pills (#smyk700TopNavBar)      → window.navV700(id)
 *   - the role-scoped Menu ▾ tiles (__SMYK_MENU_ITEMS_V12153) → window.selectMenuTileV732(id)
 * so RBAC, routes and server checks are untouched. Desktop (>= 1024px) only; below that the existing top-pill
 * layout stays as it is.
 * Rules enforced here:
 *   - exactly ONE active sidebar item on every route (derived from STATE.activeTab, never two);
 *   - zero flicker: no timers, no polling, no re-render loops — the sidebar re-renders only when the role-scoped
 *     item list itself changes; active state is a class toggle;
 *   - Kanha retracts whenever a modal / backdrop / drawer is open.
 * v12.1.54 (Gate 173): 1-click layout toggle — "pro" (this sidebar, default) or "classic" (the horizontal top-pill
 * bar, i.e. the shell switched off). The mode lives on <html data-smyk-layout>, set pre-paint by the inline
 * #smykLayoutBootV12154 script from localStorage, so a reload never flashes the other layout; it is also saved per
 * user (PUT /api/v12154/ui-layout) and adopted on a device that has no local choice yet. Toggle: header button
 * #smyk12154LayoutToggle + an item in the account menu (#smyk1131ProfileDropdown). */
(function () {
  'use strict';
  if (window.SamyakShellV12153) return;

  const MIN_DESKTOP_W = 1024;
  const LS_COLLAPSED = 'smyk_sidebar_collapsed_v12153';
  const LS_LAYOUT = 'smyk_layout_mode_v12154';
  const LAYOUT_API = '/api/v12154/ui-layout';

  // Lucide icons (ISC licence), inlined: 24×24, stroke = currentColor.
  const P = {
    dashboard: '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    cap: '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
    building: '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>',
    handshake: '<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/>',
    check: '<path d="M21 10.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12.5"/><path d="m9 11 3 3L22 4"/>',
    landmark: '<line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    briefcase: '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
    notebook: '<path d="M2 6h4"/><path d="M2 10h4"/><path d="M2 14h4"/><path d="M2 18h4"/><rect width="16" height="20" x="4" y="2" rx="2"/><path d="M16 2v20"/>',
    settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
    book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    clipboard: '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
    award: '<path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"/><circle cx="12" cy="8" r="6"/>',
    megaphone: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
    message: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
    mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/>',
    trending: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
    rows: '<rect width="18" height="7" x="3" y="3" rx="1"/><rect width="18" height="11" x="3" y="10" rx="1"/>',
    crown: '<path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z"/><path d="M5 21h14"/>',
    panel: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>',
    sparkles: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    maximize: '<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>',
    minimize: '<path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/>',
    ticket: '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/>',
    bot: '<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>',
    dot: '<circle cx="12" cy="12" r="3"/>'
  };
  const svg = (k) => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${P[k] || P.dot}</svg>`;

  // Plain-language labels + icon per route id (labels never carry emoji, role tags or jargon).
  const META = {
    HOME: ['Dashboard', 'dashboard'], LEADS: ['Leads', 'flame'], STUDENTS: ['Students', 'cap'],
    FRANCHISE: ['Franchise', 'building'], PARTNERS: ['Partners', 'handshake'], TASKS: ['Tasks', 'check'],
    ACCOUNTS: ['Accounts & Finance', 'landmark'], HR: ['HR & Pulse', 'users'], HIRING: ['Hiring', 'briefcase'],
    HISAB: ['Hisab', 'notebook'], ADMIN: ['Settings', 'settings'], RECURRING_EXPENSES: ['Recurring Expenses', 'wallet'],
    COURSES_FEES: ['Courses & Fees', 'book'], SAMYAK_PULSE_ADMIN: ['Punch & Kiosk', 'pin'], PRESENCE_KIOSK: ['Punch & Kiosk', 'pin'],
    ACADEMIC_QA: ['Academic QA', 'clipboard'], ALUMNI_PLACEMENTS: ['Certificates & Placements', 'award'],
    DM: ['Marketing & SEO', 'megaphone'], CHAT_10777: ['WhatsApp 10777', 'message'], OPERATIONS: ['Operations', 'wrench'],
    RULES_CONTROL: ['Rules & Policies', 'shield'], SHEET_SUNSET: ['Automation', 'database'],
    HELP_UNIFIED: ['Help & Training', 'help'], VOICE_AI: ['Voice AI Studio', 'mic'], GROWTH_COACH: ['My Growth', 'trending'],
    MM_PERSONAL: ['MM Executive Hub', 'crown']
  };
  const PRIMARY_FROM_MENU = ['ACCOUNTS', 'HR', 'ADMIN'];
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const cleanLabel = (t) => String(t || '').replace(/[^\p{L}\p{N}&/ .'-]+/gu, ' ').replace(/\s+/g, ' ').trim();

  let model = null;          // { sig, items: [{id,label,icon,kind,action}] }
  let pin = null;            // { id, tab, sub, overlay }
  let lastActive = 'HOME';
  let applied = { active: '', title: '', modal: null, shell: null, toggle: '' };

  const S = () => window.STATE || {};
  const viewer = () => { const st = S(); return (st.bootstrap && st.bootstrap.viewer) || st.viewer || null; };
  const curTab = () => String(S().activeTab || S().tab || 'HOME').toUpperCase();
  const subSig = (tab) => { const st = S(); const v = st.subTab && typeof st.subTab === 'object' ? st.subTab[tab] : ''; return JSON.stringify(v || '') + '|' + (tab === 'STUDENTS' ? String(st.studentSubTab || '') : ''); };

  function buildModel() {
    const pills = Array.from(document.querySelectorAll('#smyk700TopNavBar .smyk910-top-pill[data-tab]'))
      .map((b) => ({ id: String(b.getAttribute('data-tab') || '').toUpperCase(), text: b.textContent }))
      .filter((p) => p.id && p.id !== 'MENU' && p.id !== 'FORMS');
    if (!pills.length) return null;
    const menu = Array.isArray(window.__SMYK_MENU_ITEMS_V12153) ? window.__SMYK_MENU_ITEMS_V12153 : [];
    const items = [];
    const seen = new Set();
    const seenLabel = new Set();
    const add = (id, kind, action, fallbackText) => {
      if (!id || seen.has(id)) return;
      seen.add(id);
      const m = META[id] || [cleanLabel(fallbackText) || id.charAt(0) + id.slice(1).toLowerCase().replace(/_/g, ' '), 'dot'];
      // v12.1.55 (Gate 174): one entry per destination — two ids with the same label (e.g. Punch & Kiosk) never both show.
      const lk = m[0].toLowerCase();
      if (seenLabel.has(lk)) return;
      seenLabel.add(lk);
      items.push({ id, label: m[0], icon: m[1], kind, action });
    };
    add('HOME', 'primary', 'nav');
    pills.forEach((p) => add(p.id, 'primary', 'nav', p.text));
    PRIMARY_FROM_MENU.forEach((id) => { const m = menu.find((x) => x.id === id); if (m) add(id, 'primary', 'tile', m.title); });
    menu.forEach((m) => { if (m.id !== 'MM_PERSONAL') add(m.id, 'menu', 'tile', m.title); });
    if (menu.some((m) => m.id === 'MM_PERSONAL')) add('MM_PERSONAL', 'foot', 'tile');
    // Accounts label for audit-only viewers follows the role-scoped pill text ("Audit").
    const accPill = pills.find((p) => p.id === 'ACCOUNTS');
    if (accPill && /audit/i.test(accPill.text)) { const it = items.find((i) => i.id === 'ACCOUNTS'); if (it) it.label = 'Audit'; }
    return { sig: items.map((i) => i.id + ':' + i.kind + ':' + i.label).join('|'), items };
  }

  function itemHtml(it) {
    return `<button type="button" class="smyk12153-sb-item" data-sb-item="${esc(it.id)}" data-sb-kind="${it.kind}" data-sb-action="${it.action}" title="${esc(it.label)}" aria-label="${esc(it.label)}"><span class="smyk12153-sb-ico">${svg(it.icon)}</span><span class="smyk12153-sb-label">${esc(it.label)}</span></button>`;
  }

  function renderSidebar() {
    let sb = document.getElementById('smyk12153Sidebar');
    if (!sb) {
      sb = document.createElement('aside');
      sb.id = 'smyk12153Sidebar';
      sb.setAttribute('aria-label', 'Main navigation');
      sb.addEventListener('click', onSidebarClick);
      document.body.appendChild(sb);
    }
    const prim = model.items.filter((i) => i.kind === 'primary');
    const more = model.items.filter((i) => i.kind === 'menu');
    const foot = model.items.filter((i) => i.kind === 'foot');
    sb.innerHTML = `
      <div class="smyk12153-sb-brand">
        <button type="button" class="smyk12153-sb-brand-btn" data-sb-brand="1" title="Dashboard">
          <img src="/favicon-32x32.png?v=710" alt="" width="24" height="24" />
          <span class="smyk12153-sb-label">Samyak One</span>
        </button>
        <button type="button" class="smyk12153-sb-toggle" data-sb-toggle="1" title="Collapse sidebar" aria-label="Collapse sidebar">${svg('panel')}</button>
      </div>
      <nav class="smyk12153-sb-scroll">
        <div class="smyk12153-sb-group">${prim.map(itemHtml).join('')}</div>
        ${more.length ? `<div class="smyk12153-sb-heading"><span class="smyk12153-sb-label">More</span></div><div class="smyk12153-sb-group">${more.map(itemHtml).join('')}</div>` : ''}
      </nav>
      ${foot.length ? `<div class="smyk12153-sb-foot">${foot.map(itemHtml).join('')}</div>` : ''}`;
    applied.active = '';
  }

  function isCollapsed() { try { return localStorage.getItem(LS_COLLAPSED) === '1'; } catch (_e) { return false; } }
  function setCollapsed(on) {
    try { localStorage.setItem(LS_COLLAPSED, on ? '1' : '0'); } catch (_e) { /* private mode */ }
    document.body.classList.toggle('smyk12153-sb-collapsed', on);
    if (on) document.documentElement.setAttribute('data-smyk-sb', 'collapsed'); else document.documentElement.removeAttribute('data-smyk-sb');
    const t = document.querySelector('#smyk12153Sidebar [data-sb-toggle]');
    if (t) { t.title = on ? 'Expand sidebar' : 'Collapse sidebar'; t.setAttribute('aria-label', t.title); }
  }

  async function onSidebarClick(ev) {
    const tgl = ev.target.closest('[data-sb-toggle]');
    if (tgl) { setCollapsed(!document.body.classList.contains('smyk12153-sb-collapsed')); return; }
    const brand = ev.target.closest('[data-sb-brand]');
    const btn = brand ? document.querySelector('#smyk12153Sidebar [data-sb-item="HOME"]') : ev.target.closest('[data-sb-item]');
    if (!btn) return;
    const id = btn.getAttribute('data-sb-item');
    const action = btn.getAttribute('data-sb-action');
    pin = { id, tab: null, sub: null, overlay: false };
    paintActive(id);
    try {
      if (action === 'tile' && typeof window.selectMenuTileV732 === 'function') await window.selectMenuTileV732(id, ev);
      else if (typeof window.navV700 === 'function') await window.navV700(id);
    } catch (_e) { /* the route renders its own error state */ }
    if (pin && pin.id === id) {
      const tab = curTab();
      pin.tab = tab; pin.sub = subSig(tab); pin.overlay = modalOpen();
    }
    sync();
  }

  // ---------- active item: exactly one, always ----------
  function resolveActive() {
    if (!model) return '';
    const ids = new Set(model.items.map((i) => i.id));
    const tab = curTab();
    if (pin && ids.has(pin.id)) {
      if (pin.tab == null) return pin.id; // click still settling
      const stillThere = pin.tab === tab && (pin.id === tab || pin.sub === subSig(tab)) && (!pin.overlay || modalOpen());
      if (stillThere) return pin.id;
      pin = null;
    }
    if (ids.has(tab)) return tab;
    if (ids.has(lastActive)) return lastActive;
    return 'HOME';
  }

  function paintActive(id) {
    if (!id || id === applied.active) return;
    const sb = document.getElementById('smyk12153Sidebar');
    if (!sb) return;
    sb.querySelectorAll('.smyk12153-sb-item.is-active').forEach((b) => { b.classList.remove('is-active'); b.removeAttribute('aria-current'); });
    const el = sb.querySelector(`[data-sb-item="${id}"]`);
    if (el) { el.classList.add('is-active'); el.setAttribute('aria-current', 'page'); }
    applied.active = id;
    lastActive = id;
    const it = model && model.items.find((i) => i.id === id);
    const title = it ? it.label : 'Dashboard';
    if (title !== applied.title) {
      applied.title = title;
      const hdr = document.getElementById('smyk700AppleHeader');
      if (hdr) hdr.setAttribute('data-smyk12153-title', title);
    }
  }

  // ---------- modal awareness (Kanha retracts) ----------
  const NEVER_MODAL = /^(s137|smykK2|smykKanha|smyk12153Sidebar|smyk700RightEdgeDock|smyk700AppleHeader|smyk1110BansuriBar|smyk12114BackToTop|smyk12155)/;
  function modalOpen() {
    const vw = window.innerWidth || 1;
    const vh = window.innerHeight || 1;
    const kids = document.body ? document.body.children : [];
    for (let i = 0; i < kids.length; i++) {
      const el = kids[i];
      if (NEVER_MODAL.test(el.id || '') || /kanha/i.test(String(el.className || ''))) continue;
      const cs = getComputedStyle(el);
      if (cs.position !== 'fixed' || cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) < 0.05) continue;
      // Only the on-screen part counts: a closed drawer parked off-canvas (translateX(100%)) is not a modal.
      const r = el.getBoundingClientRect();
      const visW = Math.max(0, Math.min(r.right, vw) - Math.max(r.left, 0));
      const visH = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
      if (visW * visH >= vw * vh * 0.25) return true;
    }
    return false;
  }

  function syncModal() {
    const open = modalOpen();
    if (open !== applied.modal) { applied.modal = open; document.body.classList.toggle('smyk12153-modal-open', open); }
  }

  // ---------- shell on/off ----------
  function wantShell() {
    const v = viewer();
    return Boolean(layoutMode() === 'pro' && v && v.email && S().authenticated !== false && window.innerWidth >= MIN_DESKTOP_W && document.getElementById('smyk700AppleHeader'));
  }

  // ---------- v12.1.54 layout mode: pro (sidebar) | classic (top bar) ----------
  function layoutMode() {
    const a = document.documentElement.getAttribute('data-smyk-layout');
    if (a === 'pro' || a === 'classic') return a;
    // v12.1.55 (Gate 174): Compact Full-Width Top-Bar ("classic") is the default; Pro Sidebar is the 1-click opt-in.
    try { return localStorage.getItem(LS_LAYOUT) === 'pro' ? 'pro' : 'classic'; } catch (_e) { return 'classic'; }
  }
  const signedIn = () => { const v = viewer(); return Boolean(v && v.email && S().authenticated !== false); };

  function setLayout(mode, opts) {
    const next = mode === 'pro' ? 'pro' : 'classic';
    const o = opts || {};
    document.documentElement.setAttribute('data-smyk-layout', next);
    if (o.local !== false) { try { localStorage.setItem(LS_LAYOUT, next); } catch (_e) { /* private mode */ } }
    sync();
    paintToggle();
    if (o.save !== false && signedIn() && typeof fetch === 'function') {
      fetch(LAYOUT_API, { method: 'PUT', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: next }) }).catch(() => {});
    }
    try { window.dispatchEvent(new CustomEvent('samyak:layout-changed', { detail: { mode: next } })); } catch (_eEv) { /* old browsers */ }
    return next;
  }
  const toggleLayout = () => setLayout(layoutMode() === 'pro' ? 'classic' : 'pro');

  // A device with no local choice yet adopts the user's saved layout (once per page load, after sign-in).
  let remoteChecked = false;
  function adoptSavedLayout() {
    if (remoteChecked || !signedIn() || typeof fetch !== 'function') return;
    remoteChecked = true;
    let local = null;
    try { local = localStorage.getItem(LS_LAYOUT); } catch (_e) { local = 'classic'; }
    if (local === 'pro' || local === 'classic') return;
    fetch(LAYOUT_API, { credentials: 'same-origin', cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (j && j.ok && j.saved && (j.mode === 'pro' || j.mode === 'classic')) setLayout(j.mode, { save: false }); })
      .catch(() => {});
  }

  const TOGGLE_LABEL = { pro: 'Switch to Classic Top-Bar layout', classic: 'Switch to Pro Sidebar layout' };
  function ensureToggle() {
    const right = document.querySelector('#smyk700AppleHeader .smyk700-hdr-right');
    if (!right || !signedIn()) return;
    let b = document.getElementById('smyk12154LayoutToggle');
    if (b && b.parentElement === right) return;
    if (!b) {
      b = document.createElement('button');
      b.type = 'button';
      b.id = 'smyk12154LayoutToggle';
      b.className = 'smyk12154-layout-toggle';
      b.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopPropagation(); toggleLayout(); });
    }
    right.insertBefore(b, right.firstChild);
    applied.toggle = '';
    paintToggle();
  }
  function paintToggle() {
    const b = document.getElementById('smyk12154LayoutToggle');
    const m = layoutMode();
    if (!b || applied.toggle === m) return;
    applied.toggle = m;
    b.setAttribute('data-mode', m);
    b.setAttribute('aria-pressed', m === 'classic' ? 'true' : 'false');
    b.title = TOGGLE_LABEL[m];
    b.setAttribute('aria-label', TOGGLE_LABEL[m]);
    b.innerHTML = svg(m === 'pro' ? 'rows' : 'panel');
  }
  // Account menu item (the dropdown is rebuilt on every open, so it is decorated each time it appears).
  function decorateProfileMenu(dd) {
    if (!dd || dd.querySelector('[data-smyk12154-layout]')) return;
    const anchor = dd.querySelector('.smyk1131-pd-btn');
    if (!anchor || !anchor.parentElement) return;
    const m = layoutMode();
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'smyk1131-pd-btn smyk12154-pd-layout';
    btn.setAttribute('data-smyk12154-layout', m);
    btn.textContent = m === 'pro' ? 'Layout: Pro Sidebar · switch to Classic Top-Bar' : 'Layout: Classic Top-Bar · switch to Pro Sidebar';
    btn.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopPropagation(); dd.remove(); toggleLayout(); });
    anchor.parentElement.insertBefore(btn, anchor);
  }

  function sync() {
    if (!document.body) return;
    if (signedIn()) {
      ensureToggle();
      adoptSavedLayout();
      // The layout decision is final from here on: drop the pre-paint sidebar placeholder.
      if (!document.documentElement.hasAttribute('data-smyk-shell-ready')) document.documentElement.setAttribute('data-smyk-shell-ready', '1');
    } else if (document.body.getAttribute('data-smyk-auth-state') === 'unauthenticated') {
      document.documentElement.setAttribute('data-smyk-shell-ready', '1');
    }
    const on = wantShell();
    if (on) {
      const m = buildModel();
      if (!m) { setShell(false); return; }
      if (!model || m.sig !== model.sig) { model = m; renderSidebar(); }
      setShell(true);
      paintActive(resolveActive());
    } else {
      setShell(false);
    }
    syncModal();
    syncV12155();
  }

  function setShell(on) {
    if (on === applied.shell) return;
    applied.shell = on;
    const b = document.body;
    b.classList.toggle('smyk12153-shell', on);
    if (on) {
      const v = viewer() || {};
      b.classList.toggle('smyk12153-top-admin', Boolean(v.isEffectiveCmd || v.isCmd || v.isSubAdmin));
      setCollapsed(isCollapsed());
    }
    const sb = document.getElementById('smyk12153Sidebar');
    if (sb) sb.hidden = !on;
  }

  // ---------- event wiring (no timers, no polling) ----------
  let rafQueued = false;
  function queueSync() {
    if (rafQueued) return;
    rafQueued = true;
    requestAnimationFrame(() => { rafQueued = false; sync(); });
  }

  function wrapNav() {
    const nav = window.navV700;
    if (typeof nav !== 'function' || nav.__smyk12153) return;
    const wrapped = function () {
      const r = nav.apply(this, arguments);
      queueSync();
      if (r && typeof r.then === 'function') r.then(queueSync, queueSync);
      return r;
    };
    wrapped.__smyk12153 = true;
    window.navV700 = wrapped;
  }

  let headerObserved = null;
  function observeHeader() {
    const hdr = document.getElementById('smyk700AppleHeader');
    if (!hdr || hdr === headerObserved) return;
    headerObserved = hdr;
    // childList only: fires when the header re-renders (role switch, nav, View-As); sync() is idempotent and never
    // touches the header's children, so this can never loop.
    new MutationObserver(queueSync).observe(hdr, { childList: true });
    if (applied.title) hdr.setAttribute('data-smyk12153-title', applied.title);
  }

  function boot() {
    wrapNav();
    observeHeader();
    observeStageV12155();
    document.addEventListener('click', onMoreCaptureV12155, true);
    document.addEventListener('pointerdown', onOutsideV12155, true);
    document.addEventListener('keydown', onKeyV12155, true);
    window.addEventListener('samyak:stage-rendered', queueSync);
    window.addEventListener('scroll', () => { if (moreOpenFor && document.getElementById('smyk12155MorePop')) placePopV12155(document.getElementById('smyk12155MorePop'), moreOpenFor, 'start'); }, { passive: true, capture: true });
    sync();
    // Body direct children only: overlays are appended/removed here, or shown/hidden by a style/class toggle on the
    // overlay root itself (e.g. the 10777 backdrop). Attribute observers sit on those roots only — never subtree.
    const attrMo = new MutationObserver(() => requestAnimationFrame(syncModal));
    const watchKids = () => {
      const kids = document.body.children;
      for (let i = 0; i < kids.length; i++) {
        const el = kids[i];
        if (el.__smyk12153Watched || NEVER_MODAL.test(el.id || '')) continue;
        el.__smyk12153Watched = true;
        attrMo.observe(el, { attributes: true, attributeFilter: ['style', 'class', 'hidden', 'open'] });
      }
    };
    watchKids();
    new MutationObserver(() => {
      observeHeader(); observeStageV12155(); watchKids(); syncModal(); quarantineV12155();
      decorateProfileMenu(document.getElementById('smyk1131ProfileDropdown'));
    }).observe(document.body, { childList: true });
    // Sign-in flips this attribute without re-rendering the header: settle the layout on that frame.
    new MutationObserver(queueSync).observe(document.body, { attributes: true, attributeFilter: ['data-smyk-auth-state'] });
    document.addEventListener('click', () => { wrapNav(); requestAnimationFrame(() => { syncModal(); queueSync(); }); }, true);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') requestAnimationFrame(() => { syncModal(); queueSync(); }); }, true);
    let rz = 0;
    window.addEventListener('resize', () => { closeMoreV12155(); closeCreateV12155(); cancelAnimationFrame(rz); rz = requestAnimationFrame(sync); });
    window.addEventListener('popstate', queueSync);
  }


  // =====================================================================================================================
  // v12.1.55 (Gate 174) — Zero-Earthquake top-bar shell (Classic layout, desktop >= 1024px):
  //   Band 1  52px  top 0    header + 7 role-scoped 36×36 icons (Leads · Students · Franchise · WhatsApp · Voice AI Call ·
  //                          AI Help · + Quick-Create)
  //   Band 2  14px  top 52   golden Bansuri progress bar
  //   Band 3  44px  top 66   ONE flat underline sub-tab bar: the active page's primary bar is pinned here in place
  //                          (position:fixed, never re-parented, so the modules that own it keep working); pages without
  //                          one show their title. ⛶ Full Screen + 🤖 AI Call sit at its right end.
  // Only the data area below Band 3 changes on a tab / sub-tab click. Plus: a global body-level More ▾ popover
  // (position:fixed, z-index 99999, can never be clipped), widget quarantine, N / Shift+F / Esc shortcuts.
  // No timers, no polling, no data fetch here: anything that needs data opens the lazy "desks-v12155" module.
  // =====================================================================================================================
  const DATA_TABS_V12155 = new Set(['STUDENTS', 'LEADS', 'FRANCHISE', 'PARTNERS', 'TASKS', 'ACCOUNTS', 'HR', 'HIRING']);
  const AI_CALL_TABS_V12155 = new Set(['FRANCHISE', 'LEADS', 'STUDENTS']);
  // Widgets that belong to exactly one home tab (quarantine): id → tabs where it may render (mirrored in the CSS).
  const WIDGET_HOME_V12155 = {
    smyk890StudentDataGapHost: ['STUDENTS'],
    smyk790AccountsWhyWhatHowDeck: ['ACCOUNTS'],
    smyk860QueueSplitBar: ['TASKS', 'ACCOUNTS'],
    smyk890VibeStripHost: []
  };
  const SUBBAR_SEL_V12155 = '#smyk12111SubTabBar, .smyk700-subtab-tray';
  const classicOn = () => layoutMode() === 'classic' && window.innerWidth >= MIN_DESKTOP_W && signedIn() && Boolean(document.getElementById('smyk700AppleHeader'));
  const lazyRun = (fn, ...args) => (typeof window.ensureAndRunLazyModuleV12122 === 'function' ? window.ensureAndRunLazyModuleV12122('desks-v12155', fn, ...args) : null);
  const typingIn = (t) => Boolean(t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || '')));

  // ---------- role scope for the 7 icons (from the role-scoped lists v700 already computed; server still enforces) ----
  function dockAccessV12155() {
    const pills = new Set(Array.from(document.querySelectorAll('#smyk700TopNavBar [data-tab]')).map((b) => String(b.getAttribute('data-tab') || '').toUpperCase()));
    const menu = new Set((Array.isArray(window.__SMYK_MENU_ITEMS_V12153) ? window.__SMYK_MENU_ITEMS_V12153 : []).map((m) => m.id));
    const v = viewer() || {};
    const has = (id) => pills.has(id) || menu.has(id);
    return {
      LEADS: has('LEADS') && !v.isPartner && v.canSeeStudentLeads !== false,
      STUDENTS: has('STUDENTS'),
      FRANCHISE: has('FRANCHISE') && !v.isPartner,
      WHATSAPP: menu.has('CHAT_10777') || Boolean(document.getElementById('smyk10777TopNavBtn')),
      VOICE: menu.has('VOICE_AI') && !v.isPartner,
      HELP: true,
      CREATE: true,
      pills
    };
  }
  const DOCK_V12155 = [
    ['LEADS', 'flame', 'Leads'], ['STUDENTS', 'cap', 'Students'], ['FRANCHISE', 'building', 'Franchise'],
    ['WHATSAPP', 'message', 'WhatsApp Chat'], ['VOICE', 'phone', 'Voice AI Call'], ['HELP', 'sparkles', 'AI Help & Training'],
    ['CREATE', 'plus', 'Quick-Create: Log a Ticket or New Task (N)']
  ];
  let dockSig = '';
  function ensureDockV12155() {
    const hdr = document.getElementById('smyk700AppleHeader');
    let dock = document.getElementById('smyk12155QuickDock');
    if (!classicOn() || !hdr) { if (dock) dock.remove(); dockSig = ''; return; }
    const acc = dockAccessV12155();
    const ids = DOCK_V12155.filter((d) => acc[d[0]]).map((d) => d[0]);
    const sig = ids.join(',');
    const right = hdr.querySelector('.smyk700-hdr-right');
    if (dock && dock.parentElement === hdr && sig === dockSig && (!right || dock.nextElementSibling === right)) { paintWaBadgeV12155(); return; }
    if (!dock) {
      dock = document.createElement('div');
      dock.id = 'smyk12155QuickDock';
      dock.setAttribute('role', 'toolbar');
      dock.setAttribute('aria-label', 'Quick actions');
      dock.addEventListener('click', onDockClickV12155);
    }
    dock.innerHTML = ids.map((id) => { const d = DOCK_V12155.find((x) => x[0] === id); return `<button type="button" class="smyk12155-dock-btn" data-dock="${id}" title="${esc(d[2])}" aria-label="${esc(d[2])}">${svg(d[1])}${id === 'WHATSAPP' ? '<span class="smyk12155-wa-badge" hidden></span>' : ''}</button>`; }).join('');
    if (right) hdr.insertBefore(dock, right); else hdr.appendChild(dock);
    dockSig = sig;
    paintWaBadgeV12155();
  }
  // WhatsApp unread: mirrors the count the 10777 inbox button already shows (no second poller).
  function paintWaBadgeV12155() {
    const b = document.querySelector('#smyk12155QuickDock .smyk12155-wa-badge');
    if (!b) return;
    const src = document.querySelector('#smyk10777TopNavBtn [class*="badge"], #smyk10777TopNavBtn [class*="count"], #smyk10777TopNavBtn [class*="unread"]');
    const n = src ? parseInt(String(src.textContent || '').replace(/\D/g, ''), 10) || 0 : 0;
    b.hidden = n <= 0;
    b.textContent = n > 99 ? '99+' : String(n);
  }
  async function onDockClickV12155(ev) {
    const btn = ev.target.closest('[data-dock]');
    if (!btn) return;
    ev.preventDefault();
    ev.stopPropagation();
    const id = btn.getAttribute('data-dock');
    const acc = dockAccessV12155();
    const go = (tab) => (acc.pills.has(tab) || typeof window.selectMenuTileV732 !== 'function' ? window.navV700 && window.navV700(tab) : window.selectMenuTileV732(tab, ev));
    if (id === 'LEADS') return go('LEADS');
    if (id === 'STUDENTS') return go('STUDENTS');
    if (id === 'FRANCHISE') return go('FRANCHISE');
    if (id === 'WHATSAPP') return typeof window.open10777ChatInboxV10777 === 'function' ? window.open10777ChatInboxV10777() : (window.selectMenuTileV732 && window.selectMenuTileV732('CHAT_10777', ev));
    if (id === 'VOICE') return window.selectMenuTileV732 && window.selectMenuTileV732('VOICE_AI', ev);
    if (id === 'HELP') { const h = document.getElementById('smyk12135UnifiedHelpBtn'); if (h) return h.click(); return window.selectMenuTileV732 && window.selectMenuTileV732('HELP_UNIFIED', ev); }
    if (id === 'CREATE') return toggleCreateMenuV12155(btn);
    return null;
  }

  // ---------- + Quick-Create: 🎫 Log a Ticket (page context + EN/HI mic + paste screenshot) | ✅ New Task ----------
  function pageContextV12155() {
    const it = model && model.items.find((i) => i.id === curTab());
    const page = (it && it.label) || (META[curTab()] && META[curTab()][0]) || curTab();
    const bar = document.querySelector('[data-smyk12155-band3]');
    const act = bar && bar.querySelector('.active, [aria-selected="true"], .is-active');
    const sub = act ? cleanLabel(act.textContent).slice(0, 60) : '';
    return { page, sub, text: `Page: ${page}${sub ? ' › ' + sub : ''}\nURL: ${location.pathname}${location.search}` };
  }
  function closeCreateV12155() { const m = document.getElementById('smyk12155CreatePop'); if (m) m.remove(); }
  function toggleCreateMenuV12155(anchor) {
    if (document.getElementById('smyk12155CreatePop')) { closeCreateV12155(); return; }
    closeMoreV12155();
    const pop = document.createElement('div');
    pop.id = 'smyk12155CreatePop';
    pop.className = 'smyk12155-pop';
    pop.setAttribute('role', 'menu');
    pop.innerHTML = `
      <div class="smyk12155-pop-title">Quick-Create <kbd>N</kbd></div>
      <div class="smyk12155-pop-row">
        <button type="button" class="smyk12155-pop-item" data-create="ticket" data-lang="en-IN">${svg('ticket')}<span><strong>Log a Ticket</strong><small>Captures this page · English mic · Ctrl+V screenshot</small></span></button>
        <button type="button" class="smyk12155-lang" data-create="ticket" data-lang="hi-IN" title="Log a Ticket with Hindi voice dictation">हिं</button>
      </div>
      <button type="button" class="smyk12155-pop-item" data-create="task">${svg('check')}<span><strong>New Task</strong><small>Title · assignee · due date · priority · subtasks</small></span></button>`;
    pop.addEventListener('click', (e) => {
      const b = e.target.closest('[data-create]');
      if (!b) return;
      e.stopPropagation();
      closeCreateV12155();
      const ctx = pageContextV12155();
      if (b.getAttribute('data-create') === 'ticket') {
        if (typeof window.openHelpdeskTicketsDrawerV1219 === 'function') window.openHelpdeskTicketsDrawerV1219('raise', { category: 'portal', description: ctx.text + '\n\n', voiceLang: b.getAttribute('data-lang') });
      } else {
        lazyRun('openQuickTaskV12155', { context: ctx.text });
      }
    });
    document.body.appendChild(pop);
    placePopV12155(pop, anchor || document.getElementById('smyk12155QuickDock') || document.body, 'end');
    const first = pop.querySelector('button');
    if (first) first.focus();
  }

  // ---------- global More ▾ manager: one body-level fixed popover for every More trigger ----------
  const MORE_TRIGGER_V12155 = '#smyk700AppleOsStage [data-v1135-more-btn], #smyk700AppleOsStage .smyk1135-more-btn, #smyk700AppleOsStage .smyk835-more-btn, #smyk700AppleOsStage .smyk12114-l2-more-btn, #smyk700AppleOsStage [data-more-trigger]';
  let moreOpenFor = null;
  function moreItemsV12155(btn) {
    const label = (el) => cleanLabel(el.textContent).replace(/\s+\d+$/, '') || cleanLabel(el.getAttribute('title'));
    const id = btn.id || '';
    if (/^smyk835MoreBtn_/.test(id)) {
      const key = id.slice('smyk835MoreBtn_'.length);
      const reg = window.__smyk835TrayRegistry && window.__smyk835TrayRegistry[key];
      if (reg && Array.isArray(reg.overflow) && reg.overflow.length) {
        return reg.overflow.map((t) => ({ label: cleanLabel(t.label) || t.id, active: reg.activeId === t.id, run: () => { window.__smyk835OpenMoreTray = ''; reg.onSelect(t.id); } }));
      }
    }
    const wrap = btn.parentElement;
    const pop = wrap && wrap.querySelector('[data-more-popover], .smyk-more-dropdown, .smyk835-more-pop');
    if (pop) {
      const items = Array.from(pop.querySelectorAll('button')).filter((b) => b !== btn);
      if (items.length) return items.map((b) => ({ label: label(b), active: b.classList.contains('active'), run: () => b.click() }));
    }
    const tray = btn.closest(SUBBAR_SEL_V12155) || (wrap && wrap.parentElement);
    if (tray) {
      const hidden = Array.from(tray.querySelectorAll('[data-v1135-overflowed="1"]'));
      if (hidden.length) return hidden.map((b) => ({ label: label(b), active: b.classList.contains('active'), run: () => b.click() }));
    }
    return null;
  }
  function closeMoreV12155() {
    const p = document.getElementById('smyk12155MorePop');
    if (p) p.remove();
    if (moreOpenFor) { moreOpenFor.setAttribute('aria-expanded', 'false'); moreOpenFor = null; }
  }
  function placePopV12155(pop, anchor, align) {
    const vw = window.innerWidth; const vh = window.innerHeight;
    const r = anchor.getBoundingClientRect();
    pop.style.maxHeight = Math.max(160, vh - 24 - Math.min(r.bottom + 6, vh - 160)) + 'px';
    const w = pop.offsetWidth; const h = pop.offsetHeight;
    let left = align === 'end' ? r.right - w : r.left;
    left = Math.max(8, Math.min(left, vw - w - 8));
    let top = r.bottom + 6;
    if (top + h > vh - 8 && r.top - h - 6 >= 8) top = r.top - h - 6; // flip above when there is no room below
    pop.style.left = Math.round(left) + 'px';
    pop.style.top = Math.round(Math.max(8, top)) + 'px';
  }
  function openMoreV12155(btn, items) {
    closeMoreV12155();
    closeCreateV12155();
    const pop = document.createElement('div');
    pop.id = 'smyk12155MorePop';
    pop.className = 'smyk12155-pop smyk12155-more-pop';
    pop.setAttribute('role', 'menu');
    pop.innerHTML = items.map((it, i) => `<button type="button" role="menuitem" class="smyk12155-more-item${it.active ? ' is-active' : ''}" data-more-idx="${i}">${esc(it.label)}</button>`).join('');
    pop.addEventListener('click', (e) => {
      const b = e.target.closest('[data-more-idx]');
      e.stopPropagation();
      if (!b) return;
      const it = items[Number(b.getAttribute('data-more-idx'))];
      closeMoreV12155();
      try { if (it) it.run(); } catch (_e) { /* the module renders its own error */ }
      queueSync();
    });
    document.body.appendChild(pop);
    placePopV12155(pop, btn, 'start');
    moreOpenFor = btn;
    btn.setAttribute('aria-expanded', 'true');
  }
  function onMoreCaptureV12155(ev) {
    const btn = ev.target.closest && ev.target.closest(MORE_TRIGGER_V12155);
    if (!btn) return;
    const items = moreItemsV12155(btn);
    if (!items || !items.length) return; // unknown kind: leave the original handler alone
    ev.preventDefault();
    ev.stopImmediatePropagation();
    if (moreOpenFor === btn && document.getElementById('smyk12155MorePop')) { closeMoreV12155(); return; }
    // close any legacy in-tray popover that may already be open
    document.querySelectorAll('.smyk835-more-popover, .smyk-more-dropdown.open').forEach((el) => { if (el.classList.contains('smyk-more-dropdown')) { el.classList.remove('open'); el.style.display = 'none'; el.setAttribute('data-more-popover', 'closed'); } else el.remove(); });
    openMoreV12155(btn, items);
  }
  function onOutsideV12155(ev) {
    const t = ev.target;
    const mp = document.getElementById('smyk12155MorePop');
    if (mp && !mp.contains(t) && !(moreOpenFor && moreOpenFor.contains(t))) closeMoreV12155();
    const cp = document.getElementById('smyk12155CreatePop');
    if (cp && !cp.contains(t) && !(t.closest && t.closest('[data-dock="CREATE"]'))) closeCreateV12155();
  }

  // ---------- Band 3: pin the active page's primary sub-tab bar (in place) ----------
  function shownInStage(el) {
    for (let n = el; n && n.id !== 'smyk700AppleOsStage'; n = n.parentElement) {
      if (n.hidden) return false;
      const cs = getComputedStyle(n);
      if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    }
    return true;
  }
  function ensureBand3V12155() {
    let band = document.getElementById('smyk12155Band3');
    if (!classicOn()) { if (band) band.remove(); document.querySelectorAll('[data-smyk12155-band3]').forEach((el) => el.removeAttribute('data-smyk12155-band3')); return null; }
    if (!band) {
      band = document.createElement('div');
      band.id = 'smyk12155Band3';
      band.innerHTML = '<span class="smyk12155-band3-title"></span><span class="smyk12155-band3-tools"><button type="button" class="smyk12155-tool" data-tool="aicall" hidden></button><button type="button" class="smyk12155-tool" data-tool="fs" hidden></button></span>';
      band.addEventListener('click', onBand3ClickV12155);
      document.body.appendChild(band);
    }
    return band;
  }
  function pinSubBarV12155() {
    const band = ensureBand3V12155();
    const stage = document.getElementById('smyk700AppleOsStage');
    let pick = null;
    if (band && stage) {
      const cands = stage.querySelectorAll(SUBBAR_SEL_V12155);
      for (let i = 0; i < cands.length; i++) {
        const c = cands[i];
        if (c.getAttribute('data-v12114-dedup-hidden') === '1' || c.closest('[role="dialog"]')) continue;
        if (shownInStage(c)) { pick = c; break; }
      }
    }
    document.querySelectorAll('[data-smyk12155-band3]').forEach((el) => { if (el !== pick) el.removeAttribute('data-smyk12155-band3'); });
    if (pick && pick.getAttribute('data-smyk12155-band3') !== '1') pick.setAttribute('data-smyk12155-band3', '1');
    if (!band) return;
    band.toggleAttribute('data-empty', !pick);
    const tab = curTab();
    const t = band.querySelector('.smyk12155-band3-title');
    const it = model && model.items.find((i) => i.id === tab);
    const title = (it && it.label) || (META[tab] && META[tab][0]) || (tab === 'HOME' ? 'Dashboard' : cleanLabel(tab.replace(/_/g, ' ')));
    if (t && t.textContent !== title) t.textContent = title;
    const fs = band.querySelector('[data-tool="fs"]');
    if (fs) {
      const on = document.documentElement.classList.contains('smyk12155-fs');
      fs.hidden = !DATA_TABS_V12155.has(tab);
      const lbl = on ? '✕ Exit Full Screen' : '⛶ Full Screen';
      if (fs.getAttribute('data-on') !== String(on)) { fs.setAttribute('data-on', String(on)); fs.innerHTML = `${svg(on ? 'minimize' : 'maximize')}<span>${on ? 'Exit Full Screen' : 'Full Screen'}</span>`; fs.title = `${lbl} (${on ? 'Esc' : 'Shift+F'})`; fs.setAttribute('aria-label', lbl); }
      if (fs.hidden && on) setFullScreenV12155(false);
    }
    const ai = band.querySelector('[data-tool="aicall"]');
    if (ai) {
      const show = AI_CALL_TABS_V12155.has(tab) && dockAccessV12155().VOICE;
      ai.hidden = !show;
      if (show && !ai.innerHTML) { ai.innerHTML = `${svg('bot')}<span>AI Call</span>`; ai.title = 'AI Call · Bulk / Auto-Pilot (Bolna desks)'; }
    }
  }
  function onBand3ClickV12155(ev) {
    const b = ev.target.closest('[data-tool]');
    if (!b) return;
    ev.stopPropagation();
    if (b.getAttribute('data-tool') === 'fs') setFullScreenV12155(!document.documentElement.classList.contains('smyk12155-fs'));
    else if (b.getAttribute('data-tool') === 'aicall') lazyRun('openAiCallPanelV12155', { tab: curTab(), anchor: b });
  }
  function setFullScreenV12155(on) {
    const el = document.documentElement;
    if (on && (!classicOn() || !DATA_TABS_V12155.has(curTab()))) return;
    el.classList.toggle('smyk12155-fs', Boolean(on));
    pinSubBarV12155();
  }

  // ---------- widget quarantine + declutter ----------
  // Quarantine itself is CSS (keyed on <html data-smyk12155-tab>, see WIDGET_HOME_V12155 in ui-clean.css): hiding never
  // fights a module that re-inserts its widget, so there is no remove ↔ re-insert loop and no flash.
  function quarantineV12155() {
    // My Growth now carries Appreciate Teammate + Champions & YoY (the old motivational strip is gone).
    const card = document.getElementById('smyk1150ModalCard');
    if (card && !card.querySelector('[data-smyk12155-growth]')) {
      const hdr = card.querySelector('.smyk1150-hdr');
      if (hdr) {
        const row = document.createElement('div');
        row.className = 'smyk12155-growth-row';
        row.setAttribute('data-smyk12155-growth', '1');
        row.innerHTML = '<button type="button" data-growth="kudos">🙌 Appreciate Teammate</button><button type="button" data-growth="yoy">🏆 Champions &amp; YoY</button>';
        row.addEventListener('click', (e) => {
          const g = e.target.closest('[data-growth]');
          if (!g) return;
          if (g.getAttribute('data-growth') === 'kudos' && typeof window.openKudosAppreciationModalV890 === 'function') window.openKudosAppreciationModalV890();
          if (g.getAttribute('data-growth') === 'yoy' && typeof window.navV700 === 'function') { const ov = document.getElementById('smyk1150ModalOverlay'); if (ov) ov.remove(); window.navV700('ANALYTICS_V890'); }
        });
        hdr.insertAdjacentElement('afterend', row);
      }
    }
  }

  function syncV12155() {
    document.documentElement.setAttribute('data-smyk12155-tab', curTab());
    document.documentElement.toggleAttribute('data-smyk12155-bands', classicOn());
    ensureDockV12155();
    pinSubBarV12155();
    quarantineV12155();
    if (!classicOn() && document.documentElement.classList.contains('smyk12155-fs')) document.documentElement.classList.remove('smyk12155-fs');
  }

  function onKeyV12155(e) {
    if (e.key === 'Escape') {
      if (document.getElementById('smyk12155MorePop') || document.getElementById('smyk12155CreatePop')) { closeMoreV12155(); closeCreateV12155(); e.stopPropagation(); return; }
      if (document.documentElement.classList.contains('smyk12155-fs') && !modalOpen()) { setFullScreenV12155(false); return; }
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey || typingIn(e.target) || modalOpen()) return;
    if ((e.key === 'n' || e.key === 'N') && !e.shiftKey && classicOn()) {
      e.preventDefault();
      toggleCreateMenuV12155(document.querySelector('#smyk12155QuickDock [data-dock="CREATE"]'));
    } else if ((e.key === 'F' || e.key === 'f') && e.shiftKey) {
      e.preventDefault();
      setFullScreenV12155(!document.documentElement.classList.contains('smyk12155-fs'));
    }
  }

  let stageObserved = null;
  function observeStageV12155() {
    const st = document.getElementById('smyk700AppleOsStage');
    if (!st || st === stageObserved) return;
    stageObserved = st;
    // Sub-tab bars are mounted after a render (sometimes by another module): re-pin on the next frame. pinSubBar only
    // sets a data attribute (never adds/removes nodes in the stage), so this observer can never feed itself.
    new MutationObserver(queueSync).observe(st, { childList: true, subtree: true });
  }

  window.SamyakShellV12153 = { widgetHome: WIDGET_HOME_V12155, sync, modalOpen, resolveActive: () => resolveActive(), model: () => model, layout: layoutMode, setLayout, toggleLayout, setFullScreen: setFullScreenV12155, openQuickCreate: () => toggleCreateMenuV12155(document.querySelector('#smyk12155QuickDock [data-dock="CREATE"]')), dockAccess: () => dockAccessV12155() };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
