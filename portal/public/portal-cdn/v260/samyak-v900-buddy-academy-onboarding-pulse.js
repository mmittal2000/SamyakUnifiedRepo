/* ============================================================================
 * SAMYAK UNIFIED MASTER v9.0.0 — COMPLETE CLIENT BUNDLE
 * 1. Top Menu = Right-Edge Visual Design (Dark Colored Square Boxes + Pure
 *    #FFFFFF White Vector Icons + Dynamic Horizontal Space Auto-Limiter)
 * 2. Merged Single Context-Sensitive Video Guide (Auto-Play on Tab/Sub-Tab
 *    Click + 10 Actual Portal Screen Images + Sub-Tab Deep-Dive + Interactive
 *    "Play With Sample Data" Sandbox + Voice/Typed Ask & Voice/Spotlight Show)
 * 3. Merged Energy, Motivation, Learn-AI & 2-Min Refresh Studio (Zero Jokes!)
 * 4. Muse-Style Live Animated SVG Cartoon Companion ("Ask Samyak Buddy" —
 *    100% Censored Business Intelligence Only)
 * 5. Right-Edge Counselor Sales Academy & 2-Way AI Roleplay + Co-Learning
 * 6. Restored 3-Day Multilingual New-Joiner Onboarding Kit (EN/Hinglish/हिंदी)
 * 7. Active Working Time vs Total Login Time Telemetry (90s Idle Cutoff) +
 *    Admin Daily Audit & <5-Minute Any-Account Disaster Recovery Cockpit
 * ============================================================================ */
(function () {
  'use strict';
  if (window.__SAMYAK_V900_WORLD_CLASS_ACTIVE__) return;
  window.__SAMYAK_V900_WORLD_CLASS_ACTIVE__ = true;

  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function viewerEmail900() {
    const st = window.STATE || {};
    const v = (st.bootstrap && st.bootstrap.viewer) || st.viewer || {};
    return String(v.realEmail || st.realEmail || v.email || st.email || 'mmittal2000@gmail.com').trim().toLowerCase();
  }

  function viewerCtx900() {
    const st = window.STATE || {};
    return (st.bootstrap && st.bootstrap.viewer) || st.viewer || {};
  }

  async function apiGet900(url) {
    const sep = url.includes('?') ? '&' : '?';
    const r = await fetch(`${url}${sep}email=${encodeURIComponent(viewerEmail900())}`, { credentials: 'same-origin' });
    return r.json();
  }

  async function apiPost900(url, body) {
    const payload = Object.assign({ email: viewerEmail900(), realEmail: viewerEmail900() }, body || {});
    const r = await fetch(url, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return r.json();
  }

  function toast900(msg) {
    if (typeof window.showToastV700 === 'function') return window.showToastV700(msg);
    let t = document.getElementById('smyk900Toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'smyk900Toast';
      t.style.cssText = 'position:fixed;top:70px;right:18px;z-index:100120;background:#0f172a;color:#fff;padding:10px 16px;border-radius:12px;font-size:12.5px;font-weight:800;border:1.5px solid #38bdf8;box-shadow:0 12px 30px rgba(0,0,0,0.3);';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.display = 'block';
    clearTimeout(t.__tm);
    t.__tm = setTimeout(() => { t.style.display = 'none'; }, 3600);
  }

  // ==========================================================================
  // 1. PURE #FFFFFF WHITE SVG ICONS INSIDE DARK COLORED SQUARE BOXES
  // ==========================================================================
  const PURE_WHITE_SVGS_900 = {
    BACK: '<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>',
    HOME: '<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/></svg>',
    TASKS: '<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    LEADS: '<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.33 1.78.63 2.62a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.46-1.2a2 2 0 0 1 2.11-.45c.84.3 1.72.51 2.62.63A2 2 0 0 1 22 16.92z"/></svg>',
    STUDENTS: '<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12.5V17c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5"/></svg>',
    FRANCHISE: '<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="7" r="3.5"/><circle cx="17" cy="8" r="2.8"/><path d="M3 20v-1.5A4.5 4.5 0 0 1 7.5 14h3A4.5 4.5 0 0 1 15 18.5V20"/><path d="M16 14.5h2.5A3.5 3.5 0 0 1 22 18v2"/></svg>',
    ACCOUNTS: '<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10h18"/><path d="M12 3l9 5H3l9-5z"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8"/><path d="M3 20h18"/></svg>',
    ANALYTICS_V890: '<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/></svg>',
    DM: '<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    OPERATIONS: '<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.3 7 12 12 20.7 7"/><line x1="12" y1="22" x2="12" y2="12"/></svg>',
    FACULTY_LMS: '<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    HR: '<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2.2"/><path d="M6 16c.6-1.6 1.8-2.4 3-2.4s2.4.8 3 2.4"/><line x1="15" y1="9" x2="18.5" y2="9"/><line x1="15" y1="13" x2="18.5" y2="13"/></svg>',
    HIRING: '<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>',
    PROJECTS: '<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>',
    MORE: '<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="12" r="1.8" fill="#ffffff"/><circle cx="12" cy="12" r="1.8" fill="#ffffff"/><circle cx="19" cy="12" r="1.8" fill="#ffffff"/></svg>',
    CASH: '<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4h12"/><path d="M6 9h12"/><path d="M9 4c3.5 0 5.5 2 5.5 5s-2 5-5.5 5H6l8.5 7"/></svg>',
    SEARCH: '<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    VIDEO: '<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="15" height="14" rx="2.5"/><polygon points="10 9.5 14 12 10 14.5 10 9.5" fill="#ffffff"/><path d="M17 10l5-3v10l-5-3"/></svg>',
    ADMIN: '<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>',
    PLUS: '<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    ISSUE: '<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
    SALES: '<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="#ffffff"/></svg>',
    JOINER: '<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l3 6 6.5 1-4.7 4.6 1.1 6.4L12 17l-5.9 3 1.1-6.4L2.5 9 9 8l3-6z"/></svg>',
    ENERGY: '<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    MIC: '<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><line x1="12" y1="17" x2="12" y2="21"/><line x1="8" y1="21" x2="16" y2="21"/></svg>'
  };

  const MODULE_TILE_META_900 = {
    HOME:           { bg: '#1e3a8a', lbl: 'Home',     svg: 'HOME' },
    TASKS:          { bg: '#065f46', lbl: 'Actions',  svg: 'TASKS' },
    LEADS:          { bg: '#0369a1', lbl: 'Leads',    svg: 'LEADS' },
    STUDENTS:       { bg: '#1e40af', lbl: 'Students', svg: 'STUDENTS' },
    FRANCHISE:      { bg: '#0f766e', lbl: 'Partners', svg: 'FRANCHISE' },
    ACCOUNTS:       { bg: '#3730a3', lbl: 'Accounts', svg: 'ACCOUNTS' },
    ANALYTICS_V890: { bg: '#6b21a8', lbl: 'Analytics',svg: 'ANALYTICS_V890' },
    DM:             { bg: '#be123c', lbl: 'Reviews',  svg: 'DM' },
    OPERATIONS:     { bg: '#9a3412', lbl: 'Ops',      svg: 'OPERATIONS' },
    FACULTY_LMS:    { bg: '#115e59', lbl: 'LMS',      svg: 'FACULTY_LMS' },
    HR:             { bg: '#9f1239', lbl: 'HR',       svg: 'HR' },
    HIRING:         { bg: '#5b21b6', lbl: 'Hiring',   svg: 'HIRING' },
    PROJECTS:       { bg: '#b45309', lbl: 'Projects', svg: 'PROJECTS' },
    HISAB:          { bg: '#047857', lbl: 'Cash',     svg: 'CASH' },
    MORE:           { bg: '#0f172a', lbl: 'More',     svg: 'MORE' }
  };

  function makeDarkSquareTileInner(bgHex, svgKey, shortLabel, badgeHtml) {
    const svg = PURE_WHITE_SVGS_900[svgKey] || PURE_WHITE_SVGS_900.PROJECTS;
    return `${badgeHtml || ''}<span class="smyk900-dark-sq" style="--smyk900-sq-bg:${bgHex};background:${bgHex} !important;">${svg}</span><span class="smyk900-tile-lbl">${esc(shortLabel)}</span>`;
  }

  // Dynamic Horizontal Space Auto-Fitter: "If we get space - we see more, otherwise we limit for less space horizontally"
  function fitTopMenuHorizontallyV900() {
    if (window.__SAMYAK_V910_MASTER_ACTIVE__) return;
    const header = document.getElementById('smyk700AppleHeader') || document.querySelector('.smyk700-top-header');
    const nav = document.getElementById('smyk700TopNavBar');
    if (!header || !nav) return;

    // 1. Remove ALL redundant duplicate guide / care buttons from top bar!
    ['smyk880HinglishVideoBtn', 'smyk880GuideTopBtn', 'smyk880CareTopBtn', 'smyk890CareTopBtn'].forEach((dupId) => {
      const el = document.getElementById(dupId);
      if (el) el.remove();
    });

    // 2. Upgrade Top-Left Back Button to matching Dark Square + Pure White Arrow
    const backBtn = document.getElementById('smyk890BackBtn');
    if (backBtn && !backBtn.classList.contains('smyk900-back-dark')) {
      backBtn.classList.add('smyk900-back-dark');
      backBtn.innerHTML = makeDarkSquareTileInner('#0f172a', 'BACK', 'Back');
    }

    // 3. Upgrade every Top Nav Dock Item to Dark Colored Square + Pure White SVG + Short Label
    const items = Array.from(nav.querySelectorAll('.smyk700-dock-item'));
    items.forEach((btn) => {
      const isMore = btn.id === 'smyk710MenuBtn';
      const tabId = isMore ? 'MORE' : String(btn.getAttribute('data-tab-id') || btn.getAttribute('data-tab') || 'PROJECTS').toUpperCase();
      const meta = MODULE_TILE_META_900[tabId] || { bg: '#1e40af', lbl: tabId.slice(0, 7), svg: 'PROJECTS' };
      btn.style.setProperty('--smyk900-sq-bg', meta.bg);
      const existingBadge = btn.querySelector('.smyk890-dock-badge');
      const badgeHtml = existingBadge ? existingBadge.outerHTML : '';
      if (!btn.classList.contains('smyk900-upgraded-tile') || btn.getAttribute('data-v900-lbl') !== meta.lbl) {
        btn.classList.add('smyk900-upgraded-tile');
        btn.setAttribute('data-v900-lbl', meta.lbl);
        btn.innerHTML = makeDarkSquareTileInner(meta.bg, meta.svg, meta.lbl, badgeHtml);
      }
    });

    // 4. Upgrade Top-Right Utility Buttons (₹ Cash, 🔍 Find, 🎬 Guide, 🛡️ Admin) to identical Dark-Box White-Icon tiles!
    const utilDefs = [
      { id: 'smyk890RupeeCashBtn', bg: '#047857', svg: 'CASH', lbl: 'Cash', tip: '₹ Branch Cash & Saturday HISAB Settlement' },
      { id: 'smyk760SpotlightBtn', bg: '#b45309', svg: 'SEARCH', lbl: 'Find', tip: 'Search Whole Portal (Ctrl+K)' },
      { id: 'smyk890VideoTopBtn',  bg: '#0284c7', svg: 'VIDEO', lbl: 'Guide', tip: 'Context-Sensitive Screen & Voice Video Guide (Auto-Play)' }
    ];
    utilDefs.forEach((u) => {
      const el = document.getElementById(u.id);
      if (el) {
        el.style.setProperty('--smyk900-sq-bg', u.bg);
        el.setAttribute('data-dock-tip', u.tip);
        if (u.id === 'smyk890VideoTopBtn') {
          el.onclick = (e) => { if (e) e.stopPropagation(); window.openContextVoiceVideoGuideV900(); };
        }
        if (el.getAttribute('data-v900-upgraded') !== '1') {
          el.setAttribute('data-v900-upgraded', '1');
          el.innerHTML = makeDarkSquareTileInner(u.bg, u.svg, u.lbl);
        }
      }
    });
    const admBtn = document.querySelector('.smyk700-admin-top-btn');
    if (admBtn) {
      admBtn.classList.add('smyk890-util-icon-btn');
      admBtn.style.setProperty('--smyk900-sq-bg', '#7c2d12');
      if (admBtn.getAttribute('data-v900-upgraded') !== '1') {
        admBtn.setAttribute('data-v900-upgraded', '1');
        admBtn.innerHTML = makeDarkSquareTileInner('#7c2d12', 'ADMIN', 'Admin');
      }
    }

    // 5. Dynamic Horizontal Space Calculation: Show MORE tabs when wide, LIMIT cleanly when narrow!
    const leftEl = header.querySelector('.smyk700-hdr-left');
    const rightEl = header.querySelector('.smyk700-hdr-right');
    const totalW = header.clientWidth || window.innerWidth || 1280;
    const leftW = leftEl ? leftEl.offsetWidth : 210;
    const rightW = rightEl ? rightEl.offsetWidth : 280;
    const availNavW = Math.max(200, totalW - leftW - rightW - 36);
    const perTileW = 58; // 52px tile + 6px gap
    const maxVisibleSlots = Math.max(3, Math.floor((availNavW - 16) / perTileW));

    const modButtons = items.filter((b) => b.id !== 'smyk710MenuBtn');
    const allowedMods = Math.max(2, maxVisibleSlots - 1); // reserve 1 slot for More button
    const activeTab = String((window.STATE && window.STATE.activeTab) || '').toUpperCase();

    let shown = 0;
    modButtons.forEach((btn) => {
      const tid = String(btn.getAttribute('data-tab-id') || '').toUpperCase();
      const isCurrentActive = (tid && tid === activeTab);
      if (shown < allowedMods || isCurrentActive) {
        btn.classList.remove('smyk900-hidden-overflow');
        btn.style.display = '';
        shown += 1;
      } else {
        btn.classList.add('smyk900-hidden-overflow');
      }
    });

    // 6. Upgrade Right-Edge Dock to matching Dark Colored Squares + Pure White Icons + Sales Academy + New Joiner + Merged Energy!
    upgradeRightEdgeDockV900();
  }

  function upgradeRightEdgeDockV900() {
    if (window.__SAMYAK_V910_MASTER_ACTIVE__) return;
    const edge = document.getElementById('smyk700RightEdgeDock');
    if (!edge) return;
    const v = viewerCtx900();

    // Update existing buttons to crisp Dark Square + Pure White SVG icons
    const mapEdge = [
      { sel: '[data-edge-btn="FILL_FORM"]', bg: '#1d4ed8', svg: 'PLUS', lbl: 'Forms' },
      { sel: '[data-edge-btn="LOG_ISSUE"]', bg: '#b45309', svg: 'ISSUE', lbl: 'Issue' },
      { sel: '[data-edge-btn="SCREEN_HELP"]', bg: '#0284c7', svg: 'VIDEO', lbl: 'Guide', onClick: () => window.openContextVoiceVideoGuideV900() },
      { sel: '[data-edge-btn="DAILY_CHECKLIST"]', bg: '#065f46', svg: 'TASKS', lbl: 'Actions', onClick: () => window.navV700 && window.navV700('TASKS') },
      { sel: '[data-edge-btn="COURSE_FEE"]', bg: '#3730a3', svg: 'FACULTY_LMS', lbl: 'Courses' },
      { sel: '#smyk713EdgeCareBtn, [data-edge-btn="RELAX_2M"]', bg: '#15803d', svg: 'ENERGY', lbl: 'Energy', onClick: () => window.openUnifiedEnergyLearnAiHubV900() },
      { sel: '[data-edge-btn="SHADOW_MIC"]', bg: '#6b21a8', svg: 'MIC', lbl: 'Learn' }
    ];

    mapEdge.forEach((cfg) => {
      const b = edge.querySelector(cfg.sel);
      if (!b) return;
      if (b.getAttribute('data-v900-edge') !== cfg.lbl) {
        b.setAttribute('data-v900-edge', cfg.lbl);
        b.innerHTML = `${makeDarkSquareTileInner(cfg.bg, cfg.svg, '')}<span class="lbl">${esc(cfg.lbl)}</span>`;
        const emptyLbl = b.querySelector('.smyk900-tile-lbl');
        if (emptyLbl) emptyLbl.remove();
      }
      if (cfg.onClick) {
        b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); cfg.onClick(); };
      }
    });

    // Inject Point 16/17 Right-Edge "Sales" (Sales Academy & 2-Way AI Roleplay)
    if (!document.getElementById('smyk900EdgeSalesBtn')) {
      const sb = document.createElement('button');
      sb.type = 'button';
      sb.id = 'smyk900EdgeSalesBtn';
      sb.className = 'edge700-btn';
      sb.title = 'Counselor Sales, Course & Soft-Skills Academy + 2-Way AI Roleplay';
      sb.setAttribute('data-v900-edge', 'Sales');
      sb.innerHTML = `<span class="smyk900-dark-sq" style="background:#86198f !important;">${PURE_WHITE_SVGS_900.SALES}</span><span class="lbl">Sales</span>`;
      sb.onclick = () => window.openSalesAcademyAndRoleplayV900();
      const ref = edge.querySelector('#smyk713EdgeCareBtn') || edge.lastElementChild;
      edge.insertBefore(sb, ref);
    }

    // Inject Point 18 Right-Edge "Joiner" (3-Day Multilingual New-Joiner Mastery & 7/9 Certification)
    if (!document.getElementById('smyk900EdgeJoinerBtn') && !v.isStudent) {
      const jb = document.createElement('button');
      jb.type = 'button';
      jb.id = 'smyk900EdgeJoinerBtn';
      jb.className = 'edge700-btn';
      jb.title = '3-Day New-Joiner Onboarding Kit (English / Hinglish / हिंदी) & Certification';
      jb.setAttribute('data-v900-edge', 'Joiner');
      jb.innerHTML = `<span class="smyk900-dark-sq" style="background:#047857 !important;">${PURE_WHITE_SVGS_900.JOINER}</span><span class="lbl">Joiner</span>`;
      jb.onclick = () => window.openNewJoinerMasteryModalV900();
      const ref = edge.querySelector('#smyk713EdgeCareBtn') || edge.lastElementChild;
      edge.insertBefore(jb, ref);
    }
  }

  // ==========================================================================
  // 2. INTERACTIVE "PLAY WITH SAMPLE DATA" SANDBOXES (ZERO LIVE DB MUTATION!)
  // ==========================================================================
  function renderSandboxHtmlV900(sandboxType) {
    if (sandboxType === 'CERTIFICATE_QR_SANDBOX') {
      return `
        <div style="background:#1e293b;border:1.5px solid #38bdf8;border-radius:14px;padding:12px;">
          <div style="font-size:11.5px;font-weight:900;color:#38bdf8;">🧪 PLAY WITH SAMPLE DATA — CERTIFICATES &amp; ISO-18004 QR SANDBOX (100% SAFE PRACTICE)</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
            <button type="button" onclick="window.__testCertSandbox900('ELIGIBLE')" style="padding:6px 11px;border-radius:8px;border:none;background:#059669;color:#fff;font-size:11.5px;font-weight:800;cursor:pointer;">Test Student A: Priya (₹0 Due · 92% Att · Passed)</button>
            <button type="button" onclick="window.__testCertSandbox900('DUE_BLOCKED')" style="padding:6px 11px;border-radius:8px;border:none;background:#dc2626;color:#fff;font-size:11.5px;font-weight:800;cursor:pointer;">Test Student B: Rohan (₹4,500 Fee Due)</button>
            <button type="button" onclick="window.__testCertSandbox900('PRACTICAL_PENDING')" style="padding:6px 11px;border-radius:8px;border:none;background:#d97706;color:#fff;font-size:11.5px;font-weight:800;cursor:pointer;">Test Student C: Neha (Practical Lab Pending)</button>
          </div>
          <div id="smyk900SandboxOut" style="margin-top:10px;padding:10px;border-radius:10px;background:#0f172a;font-size:12px;color:#e2e8f0;">
            👆 Click any sample student above to practice how Certificate Eligibility &amp; Online QR Verification works!
          </div>
        </div>`;
    }
    if (sandboxType === 'STUDENTS_TYPE3_SANDBOX') {
      return `
        <div style="background:#1e293b;border:1.5px solid #38bdf8;border-radius:14px;padding:12px;">
          <div style="font-size:11.5px;font-weight:900;color:#38bdf8;">🧪 PLAY WITH SAMPLE DATA — TYPE-3-CHARS FACULTY &amp; +EXTRA DAYS SANDBOX</div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px;">
            <input id="smyk900Type3Input" type="text" placeholder="Type 3 letters here (try: raj, pri, abh)..." oninput="window.__testType3Sandbox900(this.value)" style="flex:1;min-width:210px;padding:7px 11px;border-radius:8px;border:1.5px solid #38bdf8;background:#0f172a;color:#fff;font-size:12px;font-weight:700;" />
            <button type="button" onclick="document.getElementById('smyk900Type3Input').value='raj';window.__testType3Sandbox900('raj')" style="padding:6px 10px;border-radius:8px;border:none;background:#2563eb;color:#fff;font-size:11px;font-weight:800;cursor:pointer;">Try "raj"</button>
            <button type="button" onclick="window.__testExtraDaysFilter900()" style="padding:6px 10px;border-radius:8px;border:none;background:#d97706;color:#fff;font-size:11px;font-weight:800;cursor:pointer;">Filter +Extra Days Students</button>
          </div>
          <div id="smyk900SandboxOut" style="margin-top:9px;padding:10px;border-radius:10px;background:#0f172a;font-size:12px;color:#e2e8f0;">
            Type 3 alphabets above to see Tier-1 Own-Branch vs Tier-2 Nearby-Branch Faculty matching live!
          </div>
        </div>`;
    }
    if (sandboxType === 'SPLIT_SS_SANDBOX') {
      return `
        <div style="background:#1e293b;border:1.5px solid #38bdf8;border-radius:14px;padding:12px;">
          <div style="font-size:11.5px;font-weight:900;color:#38bdf8;">🧪 PLAY WITH SAMPLE DATA — SPLIT UPI SCREENSHOT POOL (#DEMO-6720 · ₹5,500)</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
            <button type="button" onclick="window.__testSplitSandbox900(4000, 1500, 0)" style="padding:6px 11px;border-radius:8px;border:none;background:#059669;color:#fff;font-size:11.5px;font-weight:800;cursor:pointer;">Valid Split: ₹4,000 + ₹1,500 = ₹5,500</button>
            <button type="button" onclick="window.__testSplitSandbox900(4000, 1500, 500)" style="padding:6px 11px;border-radius:8px;border:none;background:#dc2626;color:#fff;font-size:11.5px;font-weight:800;cursor:pointer;">Try Over-Allotting +₹500 Extra (Watch Shield Block!)</button>
          </div>
          <div id="smyk900SandboxOut" style="margin-top:9px;padding:10px;border-radius:10px;background:#0f172a;font-size:12px;color:#e2e8f0;">
            Click above to test how Split Payment Pool prevents ₹1 of duplicate screenshot reuse!
          </div>
        </div>`;
    }
    if (sandboxType === 'COMBO_EMI_SANDBOX') {
      return `
        <div style="background:#1e293b;border:1.5px solid #38bdf8;border-radius:14px;padding:12px;">
          <div style="font-size:11.5px;font-weight:900;color:#38bdf8;">🧪 PLAY WITH SAMPLE DATA — COURSE COMBO UPGRADE &amp; 0% NBFC EMI CALCULATOR</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
            <button type="button" onclick="window.__testComboSandbox900('Single Tally Prime', 7500, 3, false)" style="padding:6px 10px;border-radius:8px;border:none;background:#475569;color:#fff;font-size:11px;font-weight:800;cursor:pointer;">Entry Single (₹7,500)</button>
            <button type="button" onclick="window.__testComboSandbox900('PLUS Data Analytics + Power BI Combo', 27000, 6, true)" style="padding:6px 10px;border-radius:8px;border:none;background:#2563eb;color:#fff;font-size:11px;font-weight:800;cursor:pointer;">PLUS Combo (₹27,000 · 6M 0% EMI)</button>
            <button type="button" onclick="window.__testComboSandbox900('1-Year ADCA Flagship Job Diploma', 120000, 12, true)" style="padding:6px 10px;border-radius:8px;border:none;background:#7e22ce;color:#fff;font-size:11px;font-weight:800;cursor:pointer;">1-Yr ADCA Diploma (₹1.2L · 12M 0% EMI)</button>
          </div>
          <div id="smyk900SandboxOut" style="margin-top:9px;padding:10px;border-radius:10px;background:#0f172a;font-size:12px;color:#e2e8f0;">
            Compare single module vs PLUS Combo vs 1-Year Diploma monthly 0% EMI (Bajaj / Varthana / Northern Arc / Avanse)!
          </div>
        </div>`;
    }
    if (sandboxType === 'HISAB_CASH_SANDBOX') {
      return `
        <div style="background:#1e293b;border:1.5px solid #38bdf8;border-radius:14px;padding:12px;">
          <div style="font-size:11.5px;font-weight:900;color:#38bdf8;">🧪 PLAY WITH SAMPLE DATA — BRANCH CASH NOTE COUNTER &amp; SATURDAY HISAB</div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px;">
            <span style="font-size:11.5px;font-weight:800;">Target Cash Receipts: ₹5,000 | ₹500 Notes:</span>
            <input id="smyk900N500" type="number" value="8" min="0" style="width:58px;padding:4px 6px;border-radius:6px;background:#0f172a;color:#fff;border:1px solid #475569;" oninput="window.__testHisabSandbox900()" />
            <span style="font-size:11.5px;font-weight:800;">₹200 Notes:</span>
            <input id="smyk900N200" type="number" value="5" min="0" style="width:58px;padding:4px 6px;border-radius:6px;background:#0f172a;color:#fff;border:1px solid #475569;" oninput="window.__testHisabSandbox900()" />
            <button type="button" onclick="window.__testHisabSandbox900()" style="padding:5px 10px;border-radius:7px;border:none;background:#059669;color:#fff;font-size:11px;font-weight:800;cursor:pointer;">Verify Saturday Hisab</button>
          </div>
          <div id="smyk900SandboxOut" style="margin-top:9px;padding:10px;border-radius:10px;background:#0f172a;font-size:12px;color:#a7f3d0;">
            ✓ ₹500×8 (₹4,000) + ₹200×5 (₹1,000) = ₹5,000 Matched! Variance = ₹0 → Ready for Saturday Cutoff Hisab Sheet Sync.
          </div>
        </div>`;
    }
    return `
      <div style="background:#1e293b;border:1.5px solid #38bdf8;border-radius:14px;padding:12px;">
        <div style="font-size:11.5px;font-weight:900;color:#38bdf8;">🧪 PLAY WITH SAMPLE DATA — RED → ORANGE → GREEN ACTION PRACTICE</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
          <button type="button" onclick="document.getElementById('smyk900SandboxOut').innerHTML='✅ <b>Turned GREEN!</b> Sample Fee Upgrade #DEMO-101 verified &amp; approved (+15 XP). Zero live records touched!'" style="padding:6px 12px;border-radius:8px;border:none;background:#059669;color:#fff;font-size:11.5px;font-weight:800;cursor:pointer;">Practice Turning Sample Red Card → Green ✓</button>
          <button type="button" onclick="window.openSalesAcademyAndRoleplayV900()" style="padding:6px 12px;border-radius:8px;border:none;background:#a21caf;color:#fff;font-size:11.5px;font-weight:800;cursor:pointer;">🎯 Practice 2-Way AI Sales Roleplay</button>
        </div>
        <div id="smyk900SandboxOut" style="margin-top:9px;padding:10px;border-radius:10px;background:#0f172a;font-size:12px;color:#e2e8f0;">
          Practice turning a Red action card Green or launch 2-Way AI Objection Roleplay above!
        </div>
      </div>`;
  }

  window.__testCertSandbox900 = function (mode) {
    const out = document.getElementById('smyk900SandboxOut');
    if (!out) return;
    if (mode === 'ELIGIBLE') {
      out.innerHTML = `<div style="color:#6ee7b7;font-weight:800;">✅ UNLOCKED &amp; ISSUED (Sandbox Preview): Samyak Internationally Valid Certificate (Online Web-Verifiable at samyakinfotech.com with embedded ISO-18004 QR) generated for <b>Priya Rathore · Advanced Excel &amp; MIS (Grade A+)</b>!</div>`;
    } else if (mode === 'DUE_BLOCKED') {
      out.innerHTML = `<div style="color:#fca5a5;font-weight:800;">🔒 AUTO-BLOCKED BY PORTAL RULE: Rohan has <b>₹4,500 Balance Fee Due</b>. Step 1: Collect ₹4,500 via Right-Edge "＋ Forms → Due Fee Receipt" → Step 2: Certificate unlocks automatically!</div>`;
    } else {
      out.innerHTML = `<div style="color:#fcd34d;font-weight:800;">⏳ PRACTICAL GATE PENDING: Neha's fee is ₹0 Due, but Faculty Practical Project score is pending in LMS. Ask Faculty to mark Practical Passed first!</div>`;
    }
  };

  window.__testType3Sandbox900 = function (val) {
    const out = document.getElementById('smyk900SandboxOut');
    if (!out) return;
    const q = String(val || '').trim().toLowerCase();
    const pool = [
      { name: 'Rajesh Sharma', tier: 'Tier-1 Own Branch (Sodala)', subj: 'Python, Data Analytics, Power BI' },
      { name: 'Rajendra Verma', tier: 'Tier-2 Nearby Jaipur (Vaishali Nagar)', subj: 'Advanced Excel, Tally Prime' },
      { name: 'Priyanka Jangid', tier: 'Tier-1 Own Branch', subj: 'Full-Stack Web & Java' },
      { name: 'Abhishek Rathore', tier: 'Tier-1 Own Branch (Pratap Nagar)', subj: 'GenAI & Digital Marketing' }
    ];
    if (q.length < 3) {
      out.innerHTML = `Type <b>${3 - q.length} more character(s)</b> — Smart Combobox activates filtering at <b>3+ alphabets</b> (currently showing all ${pool.length} sample trainers).`;
      return;
    }
    const hits = pool.filter((p) => p.name.toLowerCase().includes(q) || p.subj.toLowerCase().includes(q));
    out.innerHTML = hits.length
      ? hits.map((h) => `<div style="padding:4px 0;color:#a7f3d0;">✓ <b>${esc(h.name)}</b> — <span style="color:#38bdf8;">${esc(h.tier)}</span> · ${esc(h.subj)}</div>`).join('')
      : `<div style="color:#fcd34d;">0 matches in Brand-Owned Tiered Faculty for "${esc(q)}" (Brand-Owned requires picking verified option; Franchise Partners can save Free-Text trainer).</div>`;
  };

  window.__testExtraDaysFilter900 = function () {
    const out = document.getElementById('smyk900SandboxOut');
    if (out) {
      out.innerHTML = `⏰ <b>+Extra Days Filter Active (Sample):</b> Showing 2 students attending beyond standard course duration → <b>Raj Runwal (+14 Extra Days · Data Analytics)</b> &amp; <b>Kunal Soni (+9 Extra Days · Tally+GST)</b>. Review syllabus completion &amp; upgrade to next Career Combo!`;
    }
  };

  window.__testSplitSandbox900 = function (a, b, extra) {
    const out = document.getElementById('smyk900SandboxOut');
    if (!out) return;
    const total = a + b + extra;
    if (total <= 5500) {
      out.innerHTML = `<div style="color:#6ee7b7;font-weight:800;">✅ VERIFIED SPLIT POOL: Child 1 (₹${a}) + Child 2 (₹${b}) = <b>₹${total} / ₹5,500 Screenshot</b>. Remaining Pool = <b>₹${5500 - total}</b>. Saved cleanly!</div>`;
    } else {
      out.innerHTML = `<div style="color:#fca5a5;font-weight:800;">🛡️ HTTP 400 BLOCKED (ZERO OVER-ALLOTMENT SHIELD): ₹${a} + ₹${b} + ₹${extra} = <b>₹${total} exceeds ₹5,500 UPI Screenshot</b> by ₹${total - 5500}! Also routed to Shankar &amp; CMD Money Audit if forced.</div>`;
    }
  };

  window.__testComboSandbox900 = function (name, fee, months, hasEng) {
    const out = document.getElementById('smyk900SandboxOut');
    if (!out) return;
    const emi = Math.round(fee / months);
    out.innerHTML = `<div style="color:#e9d5ff;font-weight:800;">🎯 <b>${esc(name)}</b> · Total Fee: ₹${fee.toLocaleString('en-IN')} → <b>0% NBFC EMI: ₹${emi.toLocaleString('en-IN')}/month × ${months}m</b> (Bajaj / Varthana / Northern Arc / Avanse) ${hasEng ? '· <span style="color:#6ee7b7;">✓ Includes FREE 2.5M Spoken English &amp; 3,179+ Company Placement Drives!</span>' : '· <span style="color:#fcd34d;">Tip: Upgrade to ₹10,000+ PLUS Combo for 4.4x higher career &amp; conversion value!</span>'}</div>`;
  };

  window.__testHisabSandbox900 = function () {
    const n5 = Math.max(0, Number((document.getElementById('smyk900N500') || {}).value || 0));
    const n2 = Math.max(0, Number((document.getElementById('smyk900N200') || {}).value || 0));
    const sum = n5 * 500 + n2 * 200;
    const out = document.getElementById('smyk900SandboxOut');
    if (!out) return;
    const diff = sum - 5000;
    out.innerHTML = diff === 0
      ? `<span style="color:#6ee7b7;font-weight:800;">✓ EXACT MATCH: ₹500×${n5} + ₹200×${n2} = ₹5,000 (Variance ₹0) → Ready for Saturday Cutoff HISAB Sheet Sync!</span>`
      : `<span style="color:#fca5a5;font-weight:800;">⚠️ VARIANCE DETECTED: Note count = ₹${sum.toLocaleString('en-IN')} vs Cash Receipts ₹5,000 (Diff: ${diff > 0 ? '+' : ''}₹${diff}). Recount notes before Saturday settlement!</span>`;
  };

  // ==========================================================================
  // 3. MERGED CONTEXT-SENSITIVE AUTO-PLAY VOICE + ACTUAL-SCREEN VIDEO GUIDE
  // ==========================================================================
  const VG900 = {
    catalog: null,
    chapterId: 'DAY1_MASTER_TOUR',
    subTabId: 'TOP_BAR_AND_ACTIONS',
    audio: null,
    voiceReplyOn: true,
    autoPlayOnPortalTabSwitch: false,
    cursorTimer: null,
    openSeq: 0,
    isClosed: true
  };

  function stopVideoAudio900() {
    if (VG900.audio) {
      try {
        VG900.audio.pause();
        VG900.audio.currentTime = 0;
        VG900.audio.src = '';
      } catch (_e) {}
      VG900.audio = null;
    }
    try {
      document.querySelectorAll('#smyk900VideoStudioModal audio, #smyk900VideoStudioModal video').forEach((mediaEl) => {
        try { mediaEl.pause(); mediaEl.currentTime = 0; } catch (_e2) {}
      });
    } catch (_e3) {}
    if (VG900.cursorTimer) {
      clearInterval(VG900.cursorTimer);
      VG900.cursorTimer = null;
    }
    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (_e) {}
    }
  }

  function speakTextHinglish900(text) {
    if (!VG900.voiceReplyOn || !window.speechSynthesis || !text) return;
    if (typeof window.isTrustedAudioGestureV12126 === 'function' && !window.isTrustedAudioGestureV12126()) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-IN';
      u.rate = 1.02;
      window.SamyakNaturalHinglishAudioV982 ? window.SamyakNaturalHinglishAudioV982.speak(u && u.text) : (u);
    } catch (_e) {}
  }

  function spotlightLiveDomElementV900(selector, wherePath, targetTab, targetSubTab) {
    document.querySelectorAll('.smyk900-live-spotlight-target').forEach((el) => el.classList.remove('smyk900-live-spotlight-target'));
    const oldBanner = document.getElementById('smyk900FloatingPointerBanner');
    if (oldBanner) oldBanner.remove();

    const applyHighlight = () => {
      const target = selector ? document.querySelector(selector) : null;
      if (target) {
        target.classList.add('smyk900-live-spotlight-target');
        try { target.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (_e) {}
      }
      const b = document.createElement('div');
      b.id = 'smyk900FloatingPointerBanner';
      b.innerHTML = `
        <span style="font-size:20px;">👉</span>
        <div style="flex:1;">
          <div style="font-size:10.5px;color:#38bdf8;text-transform:uppercase;letter-spacing:0.05em;">LIVE PORTAL SPOTLIGHT — WHERE &amp; HOW</div>
          <div>${esc(wherePath || 'Highlighted right on your active screen!')}</div>
        </div>
        <button type="button" onclick="this.parentElement.remove();document.querySelectorAll('.smyk900-live-spotlight-target').forEach(e=>e.classList.remove('smyk900-live-spotlight-target'));" style="padding:5px 10px;border-radius:8px;border:none;background:#334155;color:#fff;font-weight:800;cursor:pointer;">Got It ✓</button>
      `;
      document.body.appendChild(b);
      setTimeout(() => {
        if (b.parentElement) b.remove();
        document.querySelectorAll('.smyk900-live-spotlight-target').forEach((el) => el.classList.remove('smyk900-live-spotlight-target'));
      }, 11000);
    };

    if (targetTab && typeof window.navV700 === 'function') {
      Promise.resolve(window.navV700(targetTab, targetSubTab || '')).finally(() => setTimeout(applyHighlight, 280));
    } else {
      applyHighlight();
    }
  }

  // v12.1.44 Track 3: the legacy v9.0 context-sensitive mock-screen video overlay is RETIRED.
  // Every entry point (Help ❓ edge button, Guide button, aliases V880/V890) now opens the real, live
  // Learn & Help hub instead of a mock screen with fake records. Set window.__smykLegacyGuideV900 = true
  // in the console only for forensic comparison.
  window.openContextVoiceVideoGuideV900 = async function (optChapterOrTab, optSubTabId, isAutoTriggered) {
    if (!window.__smykLegacyGuideV900) {
      if (isAutoTriggered) return;
      const stale = document.getElementById('smyk900VideoStudioModal');
      if (stale) stale.remove();
      if (typeof window.openUnifiedEnergyLearnAiHubV900 === 'function') return window.openUnifiedEnergyLearnAiHubV900();
      if (typeof window.showToast === 'function') window.showToast('Help: open Learn & Help hub from the top bar.', 'info');
      return;
    }
    if (isAutoTriggered) {
      try {
        if (window.__smykVideoGuideDismissedV911 || sessionStorage.getItem('smyk_video_autoplay_off_v911') === '1') {
          return;
        }
      } catch (_eS) {}
    }
    stopVideoAudio900();
    const mySeq = ++VG900.openSeq;
    VG900.isClosed = false;
    const activeTab = String(optChapterOrTab || (window.STATE && window.STATE.activeTab) || 'HOME').toUpperCase();
    const activeSub = String(optSubTabId || (window.STATE && window.STATE.subTab && window.STATE.subTab[activeTab]) || '').toUpperCase();

    if (!VG900.catalog) {
      try {
        const res = await apiGet900(`/api/v90/video-guide/context-catalog?tab=${encodeURIComponent(activeTab)}`);
        if (res && res.chapters) VG900.catalog = res.chapters;
      } catch (_e) {}
    }
    if (VG900.isClosed || mySeq !== VG900.openSeq) return;
    const chapters = VG900.catalog || [];
    if (!chapters.length) return;

    let ch = chapters.find((c) => c.chapterId === activeTab) || chapters.find((c) => (c.matchTabs || []).includes(activeTab)) || chapters[0];
    VG900.chapterId = ch.chapterId;

    let sub = (ch.subTabs || []).find((s) => s.subTabId === activeSub || s.navSubTab === activeSub) || ch.subTabs[0];
    VG900.subTabId = sub.subTabId;

    renderVideoStudioDomV900(ch, sub, true /* autoplay immediately on guide tab click */);
  };

  function renderVideoStudioDomV900(ch, sub, shouldAutoPlay) {
    stopVideoAudio900();
    const renderSeq = ++VG900.openSeq;
    VG900.isClosed = false;
    const old = document.getElementById('smyk900VideoStudioModal');
    if (old) old.remove();

    const chapters = VG900.catalog || [];
    const m = document.createElement('div');
    m.id = 'smyk900VideoStudioModal';
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.innerHTML = `
      <div class="smyk900-video-shell">
        <div class="smyk911-video-sticky-hdr">
          <div style="min-width:220px;flex:1;">
            <div style="font-size:10.5px;font-weight:900;color:#38bdf8;letter-spacing:0.06em;">LEGACY GUIDE (RETIRED v12.1.44 — CLICK OUTSIDE, ESC OR ✕ TO CLOSE)</div>
            <div style="font-size:17px;font-weight:900;">🎬 ${esc(ch.tabTitle)} — <span style="color:#6ee7b7;">${esc(sub.label)}</span></div>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <button type="button" onclick="window.__toggleVoiceReply900()" id="smyk900VoiceToggleBtn" style="padding:6px 11px;border-radius:9px;border:1px solid #38bdf8;background:${VG900.voiceReplyOn ? '#0284c7' : '#1e293b'};color:#fff;font-size:11.5px;font-weight:800;cursor:pointer;">
              ${VG900.voiceReplyOn ? '🔊 Voice Reply: ON' : '🔇 Voice Reply: OFF'}
            </button>
            <button type="button" onclick="window.__toggleAutoTabTour900()" id="smyk900AutoTabToggleBtn" style="padding:6px 11px;border-radius:9px;border:1px solid #10b981;background:${VG900.autoPlayOnPortalTabSwitch ? '#059669' : '#1e293b'};color:#fff;font-size:11.5px;font-weight:800;cursor:pointer;">
              ${VG900.autoPlayOnPortalTabSwitch ? '🎓 First-Timer Tab Auto-Guide: ON' : '🎓 First-Timer Tab Auto-Guide: OFF'}
            </button>
            <button type="button" id="smyk911VideoCloseTopBtn" data-close-video-guide="1" class="smyk911-video-close-btn" onclick="window.closeVideoStudioV900(event)" title="Close Video Guide (Esc)">✕ Close</button>
          </div>
        </div>

        <!-- Primary Module Chapter Tabs (Clicking ANY Tab Autoplays Immediately!) -->
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
          ${chapters.map((c) => `
            <button type="button" onclick="window.__switchVideoChapter900('${esc(c.chapterId)}')" style="padding:6px 11px;border-radius:10px;border:1.5px solid ${c.chapterId === ch.chapterId ? '#38bdf8' : '#334155'};background:${c.chapterId === ch.chapterId ? '#0284c7' : '#1e293b'};color:#fff;font-size:11.3px;font-weight:800;cursor:pointer;">
              ${esc(c.tabTitle)}
            </button>
          `).join('')}
        </div>

        <!-- Most-Used Sub-Tab Deep-Dive Pills (Students, Certificates, Split SS, Courses, Saturday Hisab, 777 SIMs...) -->
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:7px 10px;border-radius:11px;background:#1e293b;margin-bottom:10px;">
          <span style="font-size:10.5px;font-weight:900;color:#94a3b8;text-transform:uppercase;">Inside Sub-Tabs (Click to Auto-Play):</span>
          ${(ch.subTabs || []).map((st) => `
            <button type="button" onclick="window.__switchVideoSubTab900('${esc(ch.chapterId)}','${esc(st.subTabId)}')" style="padding:5px 11px;border-radius:999px;border:1px solid ${st.subTabId === sub.subTabId ? '#6ee7b7' : '#475569'};background:${st.subTabId === sub.subTabId ? '#059669' : '#0f172a'};color:#fff;font-size:11.2px;font-weight:800;cursor:pointer;">
              ${esc(st.label)}
            </button>
          `).join('')}
        </div>

        <!-- Main Grid: Left = Actual Portal Screen Video Stage + Controls | Right = What/How Checklist + Jump & Spotlight -->
        <div style="display:grid;grid-template-columns:minmax(0, 1.65fr) minmax(260px, 1fr);gap:12px;align-items:start;">
          <div>
            <div class="smyk900-screen-frame">
              <img id="smyk900ScreenImg" src="${esc(sub.screenUrl || ch.screenUrl)}" alt="${esc(sub.label)}" />
              <div id="smyk900CursorDot" class="smyk900-cursor-dot" style="left:${sub.cursorX || 45}%;top:${sub.cursorY || 45}%;"></div>
              <div id="smyk900LiveCaption" style="position:absolute;left:10px;right:10px;bottom:8px;background:rgba(15,23,42,0.92);color:#fff;padding:8px 12px;border-radius:10px;font-size:12px;font-weight:700;border:1px solid #38bdf8;">
                🗣️ ${esc(sub.voiceSummary)}
              </div>
            </div>

            <!-- Audio Playback Bar -->
            <div style="display:flex;align-items:center;gap:10px;margin-top:8px;background:#1e293b;padding:7px 11px;border-radius:11px;">
              <button type="button" id="smyk900PlayPauseBtn" onclick="window.__toggleVideoAudioPlay900()" style="padding:6px 13px;border-radius:8px;border:none;background:#10b981;color:#fff;font-size:12px;font-weight:900;cursor:pointer;">⏸ Playing</button>
              <div style="flex:1;height:8px;border-radius:999px;background:#0f172a;overflow:hidden;">
                <div id="smyk900AudioProg" style="height:100%;width:8%;background:linear-gradient(90deg,#38bdf8,#10b981);transition:width 0.25s linear;"></div>
              </div>
              <span id="smyk900AudioClock" style="font-size:11.5px;font-weight:800;color:#cbd5e1;min-width:78px;text-align:right;">Auto-Play</span>
            </div>
          </div>

          <!-- Right Column: Step-by-Step "What You Need To Do" + Live Portal Spotlight Launcher -->
          <div style="background:#1e293b;border-radius:14px;padding:12px;border:1px solid #334155;">
            <div style="font-size:11px;font-weight:900;color:#6ee7b7;text-transform:uppercase;">📋 What &amp; How To Work On This Screen</div>
            <div style="margin-top:8px;display:flex;flex-direction:column;gap:7px;">
              ${(sub.howSteps || ch.whatYouNeedToDo || []).map((stepTxt, idx) => `
                <div style="background:#0f172a;padding:8px 10px;border-radius:9px;font-size:11.6px;line-height:1.38;color:#e2e8f0;border-left:3px solid #38bdf8;">
                  <b>Step ${idx + 1}:</b> ${esc(stepTxt)}
                </div>
              `).join('')}
            </div>
            <button type="button" onclick="window.__jumpAndSpotlightRealScreen900('${esc(sub.navTab)}','${esc(sub.navSubTab || '')}','${esc(sub.spotlightSel || '')}','${esc(sub.label)}')" style="margin-top:10px;width:100%;padding:9px 12px;border-radius:10px;border:none;background:linear-gradient(90deg,#2563eb,#0284c7);color:#fff;font-size:12.2px;font-weight:900;cursor:pointer;">
              🚀 Open Real "${esc(sub.label)}" &amp; Spotlight Where To Click →
            </button>
          </div>
        </div>

        <!-- Interactive "Play With Sample Data" Sandbox -->
        <div style="margin-top:10px;">
          ${renderSandboxHtmlV900(sub.sandboxType)}
        </div>

        <!-- 2-Way Voice (🎤) or Typed Question Bar ("Ask & Show Me Where and How") -->
        <div style="margin-top:10px;background:linear-gradient(90deg,#0f172a,#1e3a8a);border:1.5px solid #38bdf8;border-radius:14px;padding:10px 12px;">
          <div style="font-size:11px;font-weight:900;color:#7dd3fc;margin-bottom:6px;">🎤 ASK BY VOICE OR TYPE ANY QUESTION — ANSWERS WITH VOICE &amp; SHOWS WHERE + HOW ON SCREEN!</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" id="smyk900MicAskBtn" onclick="window.__startVoiceMicQuestion900()" style="padding:8px 13px;border-radius:10px;border:none;background:#e11d48;color:#fff;font-size:12px;font-weight:900;cursor:pointer;">
              🎤 Speak Question
            </button>
            <input id="smyk900AskInput" type="text" placeholder="Ask e.g. 'Certificate kaise issue karein?', 'Split UPI screenshot', 'Type 3 chars faculty', 'Saturday Hisab'..." onkeydown="if(event.key==='Enter')window.__submitAskAndShow900()" style="flex:1;min-width:220px;padding:8px 12px;border-radius:10px;border:1px solid #60a5fa;background:#0f172a;color:#fff;font-size:12.5px;" />
            <button type="button" onclick="window.__submitAskAndShow900()" style="padding:8px 15px;border-radius:10px;border:none;background:#10b981;color:#fff;font-size:12.5px;font-weight:900;cursor:pointer;">
              🔊 Answer &amp; Show Me →
            </button>
          </div>
          <div id="smyk900AskAnswerBox" style="display:none;margin-top:8px;padding:9px 12px;border-radius:10px;background:#0f172a;border:1px solid #34d399;font-size:12px;color:#ecfdf5;"></div>
        </div>

        <div style="margin-top:12px;padding-top:10px;border-top:1px solid #334155;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <span style="font-size:11.5px;color:#94a3b8;font-weight:700;">Tip: Press <b>Esc</b>, click outside this window, or click <b>✕ Close</b> anytime to return to your screen.</span>
          <button type="button" id="smyk911VideoCloseBottomBtn" data-close-video-guide="1" class="smyk911-video-close-btn" onclick="window.closeVideoStudioV900(event)">✕ Close Video Guide</button>
        </div>
      </div>
    `;
    // Direct event listeners on backdrop & close buttons so nothing can block closing
    m.addEventListener('click', (ev) => {
      if (ev.target === m || (ev.target && ev.target.closest && ev.target.closest('[data-close-video-guide="1"]'))) {
        ev.preventDefault();
        ev.stopPropagation();
        window.closeVideoStudioV900();
      }
    });
    document.body.appendChild(m);

    // Animate cursor across key target coordinates on the actual screen image
    const waypoints = [
      { x: sub.cursorX || 42, y: sub.cursorY || 38 },
      { x: Math.min(84, (sub.cursorX || 42) + 18), y: Math.min(76, (sub.cursorY || 38) + 16) },
      { x: Math.max(18, (sub.cursorX || 42) - 12), y: Math.min(78, (sub.cursorY || 38) + 8) }
    ];
    let wpIdx = 0;
    VG900.cursorTimer = setInterval(() => {
      wpIdx = (wpIdx + 1) % waypoints.length;
      const dot = document.getElementById('smyk900CursorDot');
      if (dot) {
        dot.style.left = waypoints[wpIdx].x + '%';
        dot.style.top = waypoints[wpIdx].y + '%';
      }
    }, 2200);

    // Prepare & Auto-Play Audio Immediately on Tab/Sub-Tab Click!
    const aud = new Audio(ch.audioUrl);
    VG900.audio = aud;
    const fmt = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
    aud.addEventListener('timeupdate', () => {
      const dur = (aud.duration && isFinite(aud.duration)) ? aud.duration : (ch.durationSec || 80);
      const pct = Math.min(100, ((aud.currentTime || 0) / Math.max(1, dur)) * 100);
      const bar = document.getElementById('smyk900AudioProg');
      const clk = document.getElementById('smyk900AudioClock');
      if (bar) bar.style.width = pct.toFixed(1) + '%';
      if (clk) clk.textContent = `${fmt(aud.currentTime || 0)} / ${fmt(dur)}`;
    });
    aud.addEventListener('ended', () => {
      const pb = document.getElementById('smyk900PlayPauseBtn');
      if (pb) pb.textContent = '↻ Replay Video';
    });

    if (shouldAutoPlay && !VG900.isClosed && renderSeq === VG900.openSeq) {
      aud.play().then(() => {
        if (VG900.isClosed || renderSeq !== VG900.openSeq) {
          try { aud.pause(); } catch (_eP) {}
          return;
        }
        const pb = document.getElementById('smyk900PlayPauseBtn');
        if (pb) pb.textContent = '⏸ Pause';
      }).catch(() => {
        if (VG900.isClosed || renderSeq !== VG900.openSeq) return;
        const pb = document.getElementById('smyk900PlayPauseBtn');
        if (pb) pb.textContent = '▶ Play Audio';
        speakTextHinglish900(sub.voiceSummary);
      });
    }
  }

  window.__switchVideoChapter900 = function (chapterId) {
    const ch = (VG900.catalog || []).find((c) => c.chapterId === chapterId);
    if (!ch) return;
    VG900.chapterId = ch.chapterId;
    VG900.subTabId = ch.subTabs[0].subTabId;
    renderVideoStudioDomV900(ch, ch.subTabs[0], true /* Auto-Play on tab click! */);
  };

  window.__switchVideoSubTab900 = function (chapterId, subTabId) {
    const ch = (VG900.catalog || []).find((c) => c.chapterId === chapterId);
    if (!ch) return;
    const sub = (ch.subTabs || []).find((s) => s.subTabId === subTabId) || ch.subTabs[0];
    VG900.chapterId = ch.chapterId;
    VG900.subTabId = sub.subTabId;
    renderVideoStudioDomV900(ch, sub, true);
    if (VG900.voiceReplyOn) speakTextHinglish900(sub.voiceSummary);
  };

  window.__toggleVideoAudioPlay900 = function () {
    const aud = VG900.audio;
    const pb = document.getElementById('smyk900PlayPauseBtn');
    if (!aud) return;
    if (aud.paused) {
      aud.play();
      if (pb) pb.textContent = '⏸ Pause';
    } else {
      aud.pause();
      if (pb) pb.textContent = '▶ Resume';
    }
  };

  window.__toggleVoiceReply900 = function () {
    VG900.voiceReplyOn = !VG900.voiceReplyOn;
    const b = document.getElementById('smyk900VoiceToggleBtn');
    if (b) {
      b.textContent = VG900.voiceReplyOn ? '🔊 Voice Reply: ON' : '🔇 Voice Reply: OFF';
      b.style.background = VG900.voiceReplyOn ? '#0284c7' : '#1e293b';
    }
    if (!VG900.voiceReplyOn && window.speechSynthesis) window.speechSynthesis.cancel();
  };

  window.__toggleAutoTabTour900 = function () {
    VG900.autoPlayOnPortalTabSwitch = !VG900.autoPlayOnPortalTabSwitch;
    window.__smykVideoGuideDismissedV911 = !VG900.autoPlayOnPortalTabSwitch;
    try {
      if (VG900.autoPlayOnPortalTabSwitch) {
        sessionStorage.removeItem('smyk_video_autoplay_off_v911');
      } else {
        sessionStorage.setItem('smyk_video_autoplay_off_v911', '1');
      }
    } catch (_eS) {}
    const b = document.getElementById('smyk900AutoTabToggleBtn');
    if (b) {
      b.textContent = VG900.autoPlayOnPortalTabSwitch ? '🎓 First-Timer Tab Auto-Guide: ON' : '🎓 First-Timer Tab Auto-Guide: OFF';
      b.style.background = VG900.autoPlayOnPortalTabSwitch ? '#059669' : '#1e293b';
    }
    toast900(VG900.autoPlayOnPortalTabSwitch ? '🎓 Tab Auto-Guide ON: Clicking any portal tab will auto-play its tutorial!' : 'Tab Auto-Guide set to on-demand (click 🎬 Guide anytime).');
  };

  window.__jumpAndSpotlightRealScreen900 = function (navTab, navSubTab, sel, label) {
    window.closeVideoStudioV900();
    spotlightLiveDomElementV900(sel, `Opened ${label} — click the highlighted area to start working!`, navTab, navSubTab);
  };

  window.__submitAskAndShow900 = async function (optVoiceText) {
    const inp = document.getElementById('smyk900AskInput');
    const q = String(optVoiceText || (inp && inp.value) || '').trim();
    if (!q) return toast900('Speak or type a question first!');
    if (inp && optVoiceText) inp.value = optVoiceText;
    stopVideoAudio900();

    const res = await apiPost900('/api/v90/video-guide/ask-and-show', {
      question: q,
      activeTab: (window.STATE && window.STATE.activeTab) || 'HOME'
    });
    if (!res || !res.ok) return;

    if (!res.censored && res.chapterId && VG900.catalog) {
      const ch = VG900.catalog.find((c) => c.chapterId === res.chapterId);
      const sub = ch && (ch.subTabs || []).find((s) => s.subTabId === res.subTabId);
      if (ch && sub) {
        renderVideoStudioDomV900(ch, sub, false);
      }
    }

    const box = document.getElementById('smyk900AskAnswerBox');
    if (box) {
      box.style.display = 'block';
      box.innerHTML = `
        <div style="font-weight:900;color:#6ee7b7;">📍 WHERE: ${esc(res.wherePath || '')}</div>
        <div style="margin-top:4px;">🗣️ ${esc(res.spokenAnswer || '')}</div>
        ${!res.censored && res.targetTab ? `<button type="button" onclick="window.__jumpAndSpotlightRealScreen900('${esc(res.targetTab)}','${esc(res.targetSubTab || '')}','${esc(res.domSpotlightSelector || '')}','${esc(res.wherePath || '')}')" style="margin-top:7px;padding:6px 12px;border-radius:8px;border:none;background:#f59e0b;color:#0f172a;font-size:11.5px;font-weight:900;cursor:pointer;">👉 Take Me There &amp; Spotlight Live on Portal →</button>` : ''}
      `;
    }
    speakTextHinglish900(res.spokenAnswer);
  };

  window.__startVoiceMicQuestion900 = function () {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      toast900('Browser SpeechRecognition unavailable — type your question & get full Voice Reply!');
      const inp = document.getElementById('smyk900AskInput');
      if (inp) inp.focus();
      return;
    }
    const btn = document.getElementById('smyk900MicAskBtn');
    const rec = new SR();
    rec.lang = 'en-IN';
    rec.interimResults = false;
    if (btn) btn.textContent = '🔴 Listening... Speak Now';
    rec.onresult = (ev) => {
      const spoken = ev.results && ev.results[0] && ev.results[0][0] ? ev.results[0][0].transcript : '';
      if (btn) btn.textContent = '🎤 Speak Question';
      if (spoken) window.__submitAskAndShow900(spoken);
    };
    rec.onerror = () => { if (btn) btn.textContent = '🎤 Speak Question'; };
    rec.onend = () => { if (btn) btn.textContent = '🎤 Speak Question'; };
    rec.start();
  };

  window.closeVideoStudioV900 = function (ev) {
    if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
    if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
    VG900.isClosed = true;
    VG900.openSeq = (VG900.openSeq || 0) + 1;
    // Disarm automatic tab-switch reopening whenever the user closes the video guide!
    VG900.autoPlayOnPortalTabSwitch = false;
    window.__smykVideoGuideDismissedV911 = true;
    try { sessionStorage.setItem('smyk_video_autoplay_off_v911', '1'); } catch (_eS) {}
    stopVideoAudio900();
    ['smyk900VideoStudioModal', 'smyk880VideoModal', 'smyk890SyncedVideoModal'].forEach((mid) => {
      document.querySelectorAll('#' + mid).forEach((el) => el.remove());
    });
  };
  window.closeVideoStudioV911 = window.closeVideoStudioV900;

  // Global Escape key + capture-phase Close button delegate so closing ALWAYS works instantly
  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && document.getElementById('smyk900VideoStudioModal')) {
      window.closeVideoStudioV900(ev);
    }
  }, true);
  document.addEventListener('click', (ev) => {
    const t = ev.target;
    if (!t) return;
    if (t.id === 'smyk900VideoStudioModal' || (t.closest && t.closest('[data-close-video-guide="1"]'))) {
      window.closeVideoStudioV900(ev);
    }
  }, true);

  // Merge ALL previous video guide openers into this ONE unified Context-Sensitive Voice + Screen Video Guide!
  window.openProjectHinglishVideoV880 = window.openContextVoiceVideoGuideV900;
  window.openHinglishVideoGuideV880 = window.openContextVoiceVideoGuideV900;
  window.openSyncedHinglishVideoV890 = window.openContextVoiceVideoGuideV900;

  // Hook window.navV700 so when First-Timer Tab Auto-Guide is explicitly ON (and not dismissed), clicking a portal tab plays its guide
  function hookNavAutoPlayV900() {
    if (typeof window.navV700 === 'function' && !window.navV700.__v900Hooked) {
      const origNav = window.navV700;
      const wrapped = async function (tabId, optSubTab) {
        const out = await origNav.apply(this, arguments);
        setTimeout(fitTopMenuHorizontallyV900, 40);
        if (false && VG900.autoPlayOnPortalTabSwitch) {
          setTimeout(() => window.openContextVoiceVideoGuideV900(tabId, optSubTab, true), 220);
        }
        return out;
      };
      wrapped.__v900Hooked = true;
      window.navV700 = wrapped;
    }
  }

  // ==========================================================================
  // 4. MERGED UNIFIED CARE, ENERGY, MOTIVATION & LEARN-AI STUDIO (ZERO JOKES!)
  // ==========================================================================
  let EN900_CACHE = null;
  window.stopEnergyPopupTodayV970 = function (hoursSnooze) {
    const nowTs = Date.now() + ((Number(hoursSnooze) || 0) * 3600000);
    if (window.STATE && window.STATE.wellness) window.STATE.wellness.lastPromptTs = nowTs;
    try {
      localStorage.setItem('smyk970_energy_last_ts', String(nowTs));
      localStorage.setItem('smyk940_energy_last_ts', String(nowTs));
      if (!hoursSnooze) {
        const ymd = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
        localStorage.setItem('smyk970_energy_muted_ymd', ymd);
      }
    } catch (_e) {}
    const el = document.getElementById('smyk900EnergyModal');
    if (el) el.remove();
  };
  window.closeUnifiedEnergyModalV940 = function () {
    const nowTs = Date.now();
    if (window.STATE && window.STATE.wellness) window.STATE.wellness.lastPromptTs = nowTs;
    try {
      localStorage.setItem('smyk970_energy_last_ts', String(nowTs));
      localStorage.setItem('smyk940_energy_last_ts', String(nowTs));
    } catch (_e) {}
    const el = document.getElementById('smyk900EnergyModal');
    if (el) el.remove();
  };
  window.openUnifiedEnergyLearnAiHubV900 = async function (activeSubId, opts) {
    const isAuto = Boolean(opts && opts.autoTriggered) || activeSubId === false || activeSubId === true;
    if (typeof activeSubId !== 'string') activeSubId = 'GUIDED_REFRESH_2M';
    if (isAuto) {
      try {
        const ymd = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
        if (localStorage.getItem('smyk970_energy_muted_ymd') === ymd) return;
        const bootTs = window.__SMYK970_BOOT_TS || (window.__SMYK970_BOOT_TS = Date.now());
        const lastTs = Math.max(bootTs, Number(localStorage.getItem('smyk970_energy_last_ts') || 0), Number(localStorage.getItem('smyk940_energy_last_ts') || 0));
        if ((Date.now() - lastTs) < 65 * 60 * 1000) return; // Strictly >= 1 Hour AT LEAST (65 minutes)!
      } catch (_eG) { return; }
    }
    try {
      localStorage.setItem('smyk970_energy_last_ts', String(Date.now()));
    } catch (_eS) {}
    const nowTs = Date.now();
    if (window.STATE && window.STATE.wellness) window.STATE.wellness.lastPromptTs = nowTs;
    try { localStorage.setItem('smyk940_energy_last_ts', String(nowTs)); } catch (_e) {}
    if (!EN900_CACHE) {
      try { EN900_CACHE = await apiGet900('/api/v90/energy-learn-ai/hub'); } catch (_e) {}
    }
    const hub = EN900_CACHE || { subTabs: [] };
    const subTabs = hub.subTabs || [];
    const cur = subTabs.find((s) => s.id === activeSubId) || subTabs[0] || { id: 'MOTIVATION_ENERGY', title: '⚡ High-Energy & Motivation', cards: [] };

    const old = document.getElementById('smyk900EnergyModal');
    if (old) old.remove();

    const m = document.createElement('div');
    m.id = 'smyk900EnergyModal';
    m.style.cssText = 'position:fixed;inset:0;z-index:100082;background:rgba(15,23,42,0.62);display:flex;align-items:center;justify-content:center;padding:14px;';
    m.innerHTML = `
      <div style="background:#ffffff;color:#0f172a;border-radius:22px;max-width:780px;width:100%;max-height:90vh;overflow-y:auto;padding:20px;box-shadow:0 28px 70px rgba(15,23,42,0.35);border:2px solid #16a34a;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <div>
            <div style="font-size:11px;font-weight:900;color:#15803d;text-transform:uppercase;letter-spacing:0.05em;">⚡ UNIFIED CARE, HIGH-ENERGY, MOTIVATION &amp; LEARN-AI HUB</div>
            <h3 style="margin:3px 0 0;font-size:19px;font-weight:900;">Positive Energy, Daily 60s AI Mastery &amp; 2-Min Refresh</h3>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" onclick="window.stopEnergyPopupTodayV970(2)" style="padding:6px 11px;border-radius:10px;border:1px solid #cbd5e1;background:#f8fafc;color:#334155;font-size:11.5px;font-weight:800;cursor:pointer;">⏸ Snooze 2h</button>
            <button type="button" onclick="window.stopEnergyPopupTodayV970(0)" style="padding:6px 11px;border-radius:10px;border:1px solid #fecaca;background:#fef2f2;color:#b91c1c;font-size:11.5px;font-weight:800;cursor:pointer;">🔇 Mute Auto-Popup Today</button>
            <button type="button" onclick="window.closeUnifiedEnergyModalV940()" style="padding:6px 12px;border-radius:10px;border:none;background:#0f172a;color:#fff;font-weight:900;cursor:pointer;">✕ Close (1h+ Cooldown)</button>
          </div>
        </div>

        <div style="display:flex;gap:7px;flex-wrap:wrap;margin:12px 0;">
          ${subTabs.map((st) => `
            <button type="button" onclick="window.openUnifiedEnergyLearnAiHubV900('${esc(st.id)}')" style="padding:7px 13px;border-radius:999px;border:1.5px solid ${st.id === cur.id ? '#15803d' : '#cbd5e1'};background:${st.id === cur.id ? '#15803d' : '#f8fafc'};color:${st.id === cur.id ? '#fff' : '#1e293b'};font-size:12px;font-weight:800;cursor:pointer;">
              ${esc(st.title)}
            </button>
          `).join('')}
        </div>

        ${cur.cards ? `
          <div style="display:grid;gap:10px;">
            ${cur.cards.map((c) => `
              <div style="padding:14px;border-radius:14px;background:#f8fafc;border:1.5px solid #dbe5f2;">
                <span style="display:inline-block;padding:3px 9px;border-radius:999px;background:#dcfce7;color:#166534;font-size:10.5px;font-weight:900;">${esc(c.badge)}</span>
                <div style="font-size:15px;font-weight:900;margin-top:6px;color:#0f172a;">${esc(c.title)}</div>
                <div style="font-size:12.8px;color:#334155;margin-top:4px;line-height:1.45;">${esc(c.summary)}</div>
                <div style="margin-top:8px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                  <span style="font-size:11.8px;font-weight:800;color:#0369a1;">🚀 Action: ${esc(c.actionCue)}</span>
                  <button type="button" onclick="window.__speakEnergyCard900(${JSON.stringify(c.title + '. ' + c.summary).replace(/"/g, '&quot;')})" style="padding:5px 11px;border-radius:8px;border:none;background:#0284c7;color:#fff;font-size:11.5px;font-weight:800;cursor:pointer;">🔊 Listen</button>
                </div>
              </div>
            `).join('')}
          </div>
        ` : `
          <div style="background:#f0fdf4;border:1.5px solid #86efac;border-radius:16px;padding:16px;">
            <div style="display:grid;gap:8px;">
              ${(cur.steps || []).map((s) => `
                <div style="background:#fff;padding:10px 12px;border-radius:11px;border:1px solid #bbf7d0;">
                  <div style="font-size:13px;font-weight:900;color:#14532d;">Step ${s.step}: ${esc(s.title)}</div>
                  <div style="font-size:12px;color:#334155;margin-top:2px;">${esc(s.cue)}</div>
                </div>
              `).join('')}
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;">
              <button type="button" onclick="new Audio('/portal-cdn/v260/audio/care_smile_hinglish.mp3?v=8800').play()" style="padding:9px 16px;border-radius:10px;border:none;background:#059669;color:#fff;font-weight:900;cursor:pointer;">🔊 Play 2-Min Hinglish Audio Refresh</button>
              <button type="button" onclick="document.getElementById('smyk900EnergyModal').remove();if(window.openKudosAppreciationModalV890)window.openKudosAppreciationModalV890();" style="padding:9px 16px;border-radius:10px;border:none;background:#2563eb;color:#fff;font-weight:900;cursor:pointer;">🌟 Send Teammate Kudos (+25 XP)</button>
            </div>
          </div>
        `}
      </div>
    `;
    document.body.appendChild(m);
  };

  window.__speakEnergyCard900 = function (txt) {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(txt);
    u.lang = 'en-IN';
    window.SamyakNaturalHinglishAudioV982 ? window.SamyakNaturalHinglishAudioV982.speak(u && u.text) : (u);
  };

  // Route ALL legacy Care & Smile / Wellness / Relax openers to the single unified Energy & Learn-AI Hub!
  window.openCareSmileModuleV880 = window.openUnifiedEnergyLearnAiHubV900;
  window.openCareSmileModalV880 = window.openUnifiedEnergyLearnAiHubV900;
  window.openWellnessCoachV713 = function (arg) { const isAuto = (arg === true || arg === false); return window.openUnifiedEnergyLearnAiHubV900('GUIDED_REFRESH_2M', { autoTriggered: isAuto }); };

  // ==========================================================================
  // 5. MUSE-STYLE ALWAYS-ALIVE ANIMATED CARTOON BUDDY ("ASK SAMYAK BUDDY")
  // ==========================================================================
  function buddyCartoonSvg900(size) {
    const sz = size || 38;
    return `<svg width="${sz}" height="${sz}" viewBox="0 0 64 64" class="smyk900-buddy-float" aria-hidden="true">
      <circle cx="32" cy="30" r="22" fill="#38bdf8" stroke="#ffffff" stroke-width="2.5"/>
      <path d="M18 18 L32 9 L46 18 L32 23 Z" fill="#1e3a8a" stroke="#ffffff" stroke-width="1.5"/>
      <circle cx="24.5" cy="28" r="3.2" fill="#0f172a" class="smyk900-buddy-eye"/>
      <circle cx="39.5" cy="28" r="3.2" fill="#0f172a" class="smyk900-buddy-eye"/>
      <circle cx="25.5" cy="27" r="1.1" fill="#ffffff"/>
      <circle cx="40.5" cy="27" r="1.1" fill="#ffffff"/>
      <path d="M24 36 Q32 42 40 36" fill="none" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round"/>
      <!-- Inward-facing mini Samyak laptop (back lid toward viewer) -->
      <rect x="18" y="45" width="28" height="14" rx="3" fill="#1e293b" stroke="#e2e8f0" stroke-width="1.5" class="smyk900-buddy-hand"/>
      <circle cx="32" cy="52" r="2.2" fill="#38bdf8" class="smyk900-buddy-hand"/>
    </svg>`;
  }

  function mountMuseCartoonBuddyV900() {
    if (document.getElementById('smyk900BuddyLauncher')) return;
    const b = document.createElement('div');
    b.id = 'smyk900BuddyLauncher';
    b.title = 'Ask Samyak Buddy — Live Business Intelligence & Navigation Helper (100% Professional)';
    b.innerHTML = `
      ${buddyCartoonSvg900(36)}
      <div>
        <div style="font-size:11.5px;font-weight:900;line-height:1.1;">Ask Samyak Buddy</div>
        <div style="font-size:9.5px;color:#bae6fd;font-weight:700;">Business AI · Voice &amp; Show</div>
      </div>
    `;
    b.onclick = () => window.toggleAskSamyakBuddyPanelV900();
    document.body.appendChild(b);
  }

  window.toggleAskSamyakBuddyPanelV900 = function () {
    const ex = document.getElementById('smyk900BuddyPanel');
    if (ex) { ex.remove(); return; }
    const p = document.createElement('div');
    p.id = 'smyk900BuddyPanel';
    p.innerHTML = `
      <div style="background:linear-gradient(135deg,#0f172a,#1e3a8a);color:#fff;padding:12px 14px;display:flex;align-items:center;gap:10px;">
        ${buddyCartoonSvg900(40)}
        <div style="flex:1;">
          <div style="font-size:13.5px;font-weight:900;">Ask Samyak Buddy (Live AI)</div>
          <div style="font-size:10.5px;color:#7dd3fc;">100% Censored Samyak Business, Courses, EMI &amp; Navigation</div>
        </div>
        <button type="button" onclick="document.getElementById('smyk900BuddyPanel').remove()" style="border:none;background:rgba(255,255,255,0.15);color:#fff;border-radius:8px;padding:4px 9px;font-weight:900;cursor:pointer;">✕</button>
      </div>
      <div id="smyk900BuddyMsgs" style="padding:12px;overflow-y:auto;flex:1;max-height:310px;display:flex;flex-direction:column;gap:8px;background:#f8fafc;font-size:12.2px;">
        <div style="background:#e0f2fe;color:#0c4a6e;padding:9px 11px;border-radius:12px;font-weight:700;">
          👋 Namaste! Ask me anything about Samyak's 177 courses, 0% NBFC EMIs (Bajaj/Varthana/Avanse), 3,179+ hiring companies, QR Certificates, Split Receipts, or where any feature lives!
        </div>
        <div style="display:flex;gap:5px;flex-wrap:wrap;">
          <button type="button" onclick="window.__sendBuddyQuick900('How to issue QR Certificate?')" style="padding:4px 8px;border-radius:999px;border:1px solid #7dd3fc;background:#fff;font-size:10.8px;font-weight:800;cursor:pointer;">📜 Issue QR Cert</button>
          <button type="button" onclick="window.__sendBuddyQuick900('0% NBFC EMI partners & combos')" style="padding:4px 8px;border-radius:999px;border:1px solid #7dd3fc;background:#fff;font-size:10.8px;font-weight:800;cursor:pointer;">💳 0% EMI Partners</button>
          <button type="button" onclick="window.__sendBuddyQuick900('Split UPI payment screenshot rule')" style="padding:4px 8px;border-radius:999px;border:1px solid #7dd3fc;background:#fff;font-size:10.8px;font-weight:800;cursor:pointer;">🧾 Split SS Rule</button>
          <button type="button" onclick="window.__sendBuddyQuick900('Need quick energy boost')" style="padding:4px 8px;border-radius:999px;border:1px solid #7dd3fc;background:#fff;font-size:10.8px;font-weight:800;cursor:pointer;">⚡ Energy Reset</button>
        </div>
      </div>
      <div style="padding:9px;border-top:1px solid #e2e8f0;display:flex;gap:6px;background:#fff;">
        <input id="smyk900BuddyIn" type="text" placeholder="Ask Samyak business question..." onkeydown="if(event.key==='Enter')window.__submitBuddyMsg900()" style="flex:1;padding:7px 10px;border-radius:9px;border:1.5px solid #cbd5e1;font-size:12px;" />
        <button type="button" onclick="window.__submitBuddyMsg900()" style="padding:7px 12px;border-radius:9px;border:none;background:#0284c7;color:#fff;font-weight:900;font-size:12px;cursor:pointer;">Ask</button>
      </div>
    `;
    document.body.appendChild(p);
  };

  window.__sendBuddyQuick900 = function (q) {
    const inp = document.getElementById('smyk900BuddyIn');
    if (inp) inp.value = q;
    window.__submitBuddyMsg900();
  };

  window.__submitBuddyMsg900 = async function () {
    const inp = document.getElementById('smyk900BuddyIn');
    const box = document.getElementById('smyk900BuddyMsgs');
    const q = String((inp && inp.value) || '').trim();
    if (!q || !box) return;
    inp.value = '';
    box.insertAdjacentHTML('beforeend', `<div style="align-self:flex-end;background:#1e40af;color:#fff;padding:8px 11px;border-radius:12px;max-width:85%;font-weight:700;">${esc(q)}</div>`);
    const res = await apiPost900('/api/v90/buddy/ask', { message: q, activeTab: (window.STATE && window.STATE.activeTab) || 'HOME' });
    const show = res && res.showWhere;
    box.insertAdjacentHTML('beforeend', `
      <div style="background:${res && res.censored ? '#fef2f2' : '#ecfdf5'};color:#0f172a;border:1px solid ${res && res.censored ? '#fca5a5' : '#6ee7b7'};padding:9px 11px;border-radius:12px;">
        <div>${esc((res && res.reply) || 'Ready to help!')}</div>
        ${show && !res.censored ? `<button type="button" onclick="document.getElementById('smyk900BuddyPanel').remove();window.__jumpAndSpotlightRealScreen900('${esc(show.targetTab)}','${esc(show.targetSubTab || '')}','${esc(show.domSpotlightSelector || '')}','${esc(show.wherePath || '')}')" style="margin-top:6px;padding:4px 9px;border-radius:7px;border:none;background:#0284c7;color:#fff;font-size:11px;font-weight:800;cursor:pointer;">👉 Show Me: ${esc(show.wherePath)}</button>` : ''}
      </div>
    `);
    box.scrollTop = box.scrollHeight;
  };

  // ==========================================================================
  // 6. RIGHT-EDGE COUNSELOR SALES ACADEMY & 2-WAY AI ROLEPLAY (PT 16 & 17)
  // ==========================================================================
  window.openSalesAcademyAndRoleplayV900 = async function () {
    const data = await apiGet900('/api/v90/sales-academy/curriculum');
    const old = document.getElementById('smyk900SalesModal');
    if (old) old.remove();

    const scenarios = (data && data.roleplayScenarios) || [];
    const m = document.createElement('div');
    m.id = 'smyk900SalesModal';
    m.style.cssText = 'position:fixed;inset:0;z-index:100084;background:rgba(15,23,42,0.65);display:flex;align-items:center;justify-content:center;padding:14px;';
    m.innerHTML = `
      <div style="background:#ffffff;color:#0f172a;border-radius:22px;max-width:920px;width:100%;max-height:92vh;overflow-y:auto;padding:20px;border:2px solid #a21caf;box-shadow:0 28px 70px rgba(0,0,0,0.38);">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <div>
            <div style="font-size:11px;font-weight:900;color:#a21caf;text-transform:uppercase;">🎯 SAMYAK PRIDE SALES, COURSE &amp; SOFT-SKILLS ACADEMY + 2-WAY AI CO-LEARNING</div>
            <h3 style="margin:3px 0 0;font-size:19px;font-weight:900;">&lt;15m Call (38.5%) · Lab Consultation (39.6%) · Career Combo &amp; 0% EMI (35.5%)</h3>
          </div>
          <div style="display:flex;gap:8px;">
            <button type="button" onclick="new Audio('/portal-cdn/v260/audio/guide_v900_sales_academy_buddy.mp3?v=9000').play()" style="padding:6px 12px;border-radius:9px;border:none;background:#86198f;color:#fff;font-size:11.5px;font-weight:900;cursor:pointer;">🔊 Play Sales Audio Coach</button>
            <button type="button" onclick="document.getElementById('smyk900SalesModal').remove()" style="padding:6px 12px;border-radius:9px;border:none;background:#f1f5f9;font-weight:900;cursor:pointer;">✕ Close</button>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:10px;margin-top:12px;">
          ${((data && data.tracks) || []).map((t) => `
            <div style="background:#faf5ff;border:1.5px solid #e9d5ff;border-radius:14px;padding:12px;">
              <div style="font-size:13px;font-weight:900;color:#701a75;">${esc(t.title)}</div>
              <ul style="margin:6px 0 0;padding-left:16px;font-size:11.6px;color:#334155;line-height:1.42;">
                ${(t.bullets || []).map((b) => `<li style="margin-bottom:4px;">${esc(b)}</li>`).join('')}
              </ul>
            </div>
          `).join('')}
        </div>

        <!-- 2-Way Interactive AI Roleplay Simulator -->
        <div style="margin-top:14px;background:#0f172a;color:#fff;border-radius:16px;padding:14px;border:1.5px solid #c026d3;">
          <div style="font-size:12px;font-weight:900;color:#f0abfc;">🎙️ 2-WAY INTERACTIVE AI PARENT/STUDENT ROLEPLAY (GRADED 0–100 + CO-LEARNING VAULT)</div>
          <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <span style="font-size:11.5px;font-weight:800;">Objection Scenario:</span>
            <select id="smyk900RpScenario" onchange="const s=this.options[this.selectedIndex].getAttribute('data-p');document.getElementById('smyk900RpPrompt').textContent=s;" style="flex:1;min-width:220px;padding:6px 10px;border-radius:8px;background:#1e293b;color:#fff;border:1px solid #a21caf;font-size:12px;font-weight:700;">
              ${scenarios.map((s) => `<option value="${esc(s.id)}" data-p="${esc(s.persona + ': \"' + s.prompt + '\"')}">${esc(s.persona)} — ${esc(s.prompt.slice(0, 58))}...</option>`).join('')}
            </select>
          </div>
          <div id="smyk900RpPrompt" style="margin-top:8px;padding:10px;border-radius:10px;background:#1e293b;color:#fde68a;font-size:12.5px;font-weight:800;">
            ${scenarios[0] ? esc(scenarios[0].persona + ': "' + scenarios[0].prompt + '"') : ''}
          </div>
          <textarea id="smyk900RpInput" rows="2" placeholder="Type your counselor pitch (mention 1-on-1 Senior Faculty Consultation or ₹1,000 fee-adjusted Paid Orientation, PLUS Career Combo, 0% NBFC EMI, 3,179+ Hiring Companies & 2-option Walk-In slot)..." style="width:100%;margin-top:8px;padding:9px;border-radius:10px;background:#1e293b;color:#fff;border:1px solid #475569;font-size:12px;"></textarea>
          <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" onclick="window.__submitRoleplayTurn900()" style="padding:8px 16px;border-radius:9px;border:none;background:#c026d3;color:#fff;font-size:12.5px;font-weight:900;cursor:pointer;">⚡ Evaluate &amp; Continue 2-Way AI Roleplay</button>
          </div>
          <div id="smyk900RpResult" style="margin-top:9px;font-size:12px;"></div>
        </div>
      </div>
    `;
    document.body.appendChild(m);
  };

  window.__submitRoleplayTurn900 = async function () {
    const sel = document.getElementById('smyk900RpScenario');
    const inp = document.getElementById('smyk900RpInput');
    const out = document.getElementById('smyk900RpResult');
    if (!inp || !out) return;
    const res = await apiPost900('/api/v90/sales-academy/roleplay', {
      scenarioId: sel ? sel.value : 'OBJ_DEMO',
      counselorResponse: inp.value
    });
    if (!res || !res.ok) {
      out.innerHTML = `<span style="color:#fca5a5;">${esc((res && res.error) || 'Enter your response above.')}</span>`;
      return;
    }
    out.innerHTML = `
      <div style="background:#1e293b;padding:11px;border-radius:11px;border:1px solid #34d399;">
        <div style="font-size:14px;font-weight:900;color:#6ee7b7;">Score: ${res.scoreOutOf100}/100 · ${esc(res.grade)} ${res.autoSavedToTeamCoLearningVault ? '· 🏆 Saved to Team Co-Learning Vault!' : ''}</div>
        <div style="margin-top:5px;color:#a7f3d0;">${(res.strengths || []).map(esc).join(' &nbsp;|&nbsp; ')}</div>
        ${(res.coachingTips || []).length ? `<div style="margin-top:5px;color:#fcd34d;">💡 Upgrade Tip: ${(res.coachingTips || []).map(esc).join(' · ')}</div>` : ''}
        <div style="margin-top:7px;padding:8px;border-radius:8px;background:#0f172a;color:#e0f2fe;font-weight:700;">🗣️ ${esc(res.nextCustomerReply)}</div>
      </div>
    `;
  };

  // ==========================================================================
  // 7. RESTORED 3-DAY MULTILINGUAL NEW-JOINER ONBOARDING KIT (PT 18)
  // ==========================================================================
  window.openNewJoinerMasteryModalV900 = async function (langCode) {
    const lang = langCode || 'HINGLISH';
    const kit = await apiGet900('/api/v90/new-joiner-onboarding/kit');
    if (!kit || !kit.ok) return;
    const L = (kit.languages && kit.languages[lang]) || kit.languages.HINGLISH;

    const old = document.getElementById('smyk900JoinerModal');
    if (old) old.remove();

    const m = document.createElement('div');
    m.id = 'smyk900JoinerModal';
    m.style.cssText = 'position:fixed;inset:0;z-index:100084;background:rgba(15,23,42,0.65);display:flex;align-items:center;justify-content:center;padding:14px;';
    m.innerHTML = `
      <div style="background:#ffffff;color:#0f172a;border-radius:22px;max-width:900px;width:100%;max-height:92vh;overflow-y:auto;padding:20px;border:2px solid #059669;box-shadow:0 28px 70px rgba(0,0,0,0.38);">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <div>
            <div style="font-size:11px;font-weight:900;color:#059669;text-transform:uppercase;">🎓 3-DAY STAFF &amp; NEW-JOINEE MASTERY PROGRAM (72-HOUR CERTIFICATION)</div>
            <h3 style="margin:3px 0 0;font-size:18.5px;font-weight:900;">${esc(L.welcomeTitle)}</h3>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${['EN', 'HINGLISH', 'HI_DEVANAGARI'].map((lc) => `
              <button type="button" onclick="window.openNewJoinerMasteryModalV900('${lc}')" style="padding:5px 10px;border-radius:8px;border:1.5px solid ${lc === lang ? '#059669' : '#cbd5e1'};background:${lc === lang ? '#059669' : '#f8fafc'};color:${lc === lang ? '#fff' : '#0f172a'};font-size:11.5px;font-weight:800;cursor:pointer;">
                ${esc(kit.languages[lc].langLabel)}
              </button>
            `).join('')}
            <button type="button" onclick="document.getElementById('smyk900JoinerModal').remove();window.openContextVoiceVideoGuideV900('NEW_JOINEE');" style="padding:5px 11px;border-radius:8px;border:none;background:#0284c7;color:#fff;font-size:11.5px;font-weight:900;cursor:pointer;">🎬 Launch Auto-Play Screen Tour</button>
            <button type="button" onclick="document.getElementById('smyk900JoinerModal').remove()" style="padding:5px 11px;border-radius:8px;border:none;background:#f1f5f9;font-weight:900;cursor:pointer;">✕</button>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(255px,1fr));gap:10px;margin-top:12px;">
          <div style="background:#f0fdf4;border:1px solid #86efac;border-radius:13px;padding:12px;">
            <div style="font-size:11.5px;font-weight:900;color:#166534;">🏛️ WHO WE ARE (SINCE 2013)</div>
            <div style="font-size:12px;margin-top:4px;line-height:1.45;">${esc(L.whoWeAre)}</div>
          </div>
          <div style="background:#eff6ff;border:1px solid #93c5fd;border-radius:13px;padding:12px;">
            <div style="font-size:11.5px;font-weight:900;color:#1e3a8a;">🏆 WHY SAMYAK IS GREAT</div>
            <div style="font-size:12px;margin-top:4px;line-height:1.45;">${esc(L.whyWeAreGreat)}</div>
          </div>
          <div style="background:#faf5ff;border:1px solid #d8b4fe;border-radius:13px;padding:12px;">
            <div style="font-size:11.5px;font-weight:900;color:#6b21a8;">🧭 HOW YOUR FIRST 3 DAYS WORK</div>
            <div style="font-size:12px;margin-top:4px;line-height:1.45;">${esc(L.howWeWork)}</div>
          </div>
        </div>

        <div style="margin-top:12px;background:#fffbeb;border:1.5px solid #fcd34d;border-radius:14px;padding:12px;">
          <div style="font-size:12px;font-weight:900;color:#92400e;">⭐ 5 EVERYDAY GOLDEN RULES (NON-NEGOTIABLE)</div>
          <div style="margin-top:6px;font-size:11.8px;line-height:1.5;color:#1e293b;">
            ${(kit.fiveGoldenRules || []).map((r) => `<div style="margin-bottom:3px;">${esc(r)}</div>`).join('')}
          </div>
        </div>

        <div style="margin-top:12px;background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:14px;padding:12px;">
          <div style="font-size:12.5px;font-weight:900;color:#0f172a;">📝 CERTIFICATION CHECK (SCORE &gt;= 7/9 REQUIRED)</div>
          <div style="display:grid;gap:8px;margin-top:8px;">
            ${(kit.quizQuestions || []).map((q, qi) => `
              <div style="background:#fff;padding:8px 10px;border-radius:9px;border:1px solid #e2e8f0;font-size:11.8px;">
                <div style="font-weight:800;">${qi + 1}. ${esc(q.q)}</div>
                <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:4px;">
                  ${q.options.map((opt, oi) => `
                    <label style="cursor:pointer;"><input type="radio" name="smyk900Quiz_${qi}" value="${oi}" ${oi === q.answerIdx ? '' : ''} /> ${esc(opt)}</label>
                  `).join('')}
                </div>
              </div>
            `).join('')}
          </div>
          <div style="margin-top:10px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
            <button type="button" onclick="window.__submitJoinerQuiz900('${lang}', ${(kit.quizQuestions || []).length})" style="padding:8px 16px;border-radius:10px;border:none;background:#059669;color:#fff;font-size:12.5px;font-weight:900;cursor:pointer;">✓ Submit 9-Question Certification Exam</button>
            <span id="smyk900QuizScoreOut" style="font-size:12.5px;font-weight:900;"></span>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(m);
  };

  window.__submitJoinerQuiz900 = async function (lang, totalQ) {
    const answers = [];
    for (let i = 0; i < totalQ; i++) {
      const sel = document.querySelector(`input[name="smyk900Quiz_${i}"]:checked`);
      answers.push(sel ? Number(sel.value) : -1);
    }
    const res = await apiPost900('/api/v90/new-joiner-onboarding/certify', { lang, answers });
    const out = document.getElementById('smyk900QuizScoreOut');
    if (out && res) {
      out.style.color = res.certified ? '#059669' : '#dc2626';
      out.textContent = `${res.badgeLabel} (Score: ${res.score}/${res.total})`;
    }
  };

  // ==========================================================================
  // 8. ACTIVE WORKING TIME vs LOGIN TIME HEARTBEAT (PT 19) & ADMIN COCKPIT
  // ==========================================================================
  const FOCUS_900 = {
    lastInteractionTs: Date.now(),
    verifiedActionsSinceFlush: 0
  };
  ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart'].forEach((evName) => {
    window.addEventListener(evName, () => { FOCUS_900.lastInteractionTs = Date.now(); }, { passive: true });
  });
  window.addEventListener('click', (e) => {
    if (e.target && e.target.closest && e.target.closest('button, a, [role="button"]')) {
      FOCUS_900.verifiedActionsSinceFlush += 1;
    }
  }, { passive: true });

  const __hbTimerV900 = setInterval(() => {
    const hidden = document.visibilityState === 'hidden';
    if (hidden || window.__smyk900HeartbeatStopped) return;
    const emNow = viewerEmail900();
    if (!emNow || emNow === 'guest@samyakinfotech.com') return;
    const idleSecNow = (Date.now() - FOCUS_900.lastInteractionTs) / 1000;
    const isActivelyWorking = !hidden && idleSecNow <= 90; // Strict 90s idle cutoff!
    const acts = FOCUS_900.verifiedActionsSinceFlush;
    FOCUS_900.verifiedActionsSinceFlush = 0;
    apiPost900('/api/v90/telemetry/heartbeat', {
      activeDeltaSec: isActivelyWorking ? 30 : 0,
      idleDeltaSec: isActivelyWorking ? 0 : 30,
      verifiedActionsDelta: acts,
      activeTab: (window.STATE && window.STATE.activeTab) || 'HOME'
    }).then((res) => {
      if (res && (res.stopHeartbeat || res.code === 'ACCOUNT_DEACTIVATED_BY_ADMIN')) {
        window.__smyk900HeartbeatStopped = true;
        clearInterval(__hbTimerV900);
      }
    }).catch(() => {});
  }, 30000);

  window.openAdminWorldClassCockpitV900 = async function () {
    const [tel, aud, sh, dr] = await Promise.all([
      apiGet900('/api/v90/telemetry/active-vs-login?scope=all').catch(() => ({})),
      apiGet900('/api/v90/daily-audit/changes').catch(() => ({})),
      apiGet900('/api/v90/self-heal/status').catch(() => ({})),
      apiGet900('/api/v90/disaster-recovery/5min-kit').catch(() => ({}))
    ]);

    const old = document.getElementById('smyk900AdminCockpit');
    if (old) old.remove();
    const m = document.createElement('div');
    m.id = 'smyk900AdminCockpit';
    m.style.cssText = 'position:fixed;inset:0;z-index:100084;background:rgba(15,23,42,0.65);display:flex;align-items:center;justify-content:center;padding:14px;';
    m.innerHTML = `
      <div style="background:#ffffff;color:#0f172a;border-radius:22px;max-width:980px;width:100%;max-height:92vh;overflow-y:auto;padding:20px;border:2px solid #1e40af;box-shadow:0 28px 70px rgba(0,0,0,0.4);">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <div>
            <div style="font-size:11px;font-weight:900;color:#1e40af;text-transform:uppercase;">🛡️ WORLD-CLASS GOVERNANCE, SELF-HEALING, ACTIVE-VS-LOGIN TIME &amp; &lt;5-MIN DR VAULT</div>
            <h3 style="margin:3px 0 0;font-size:18.5px;font-weight:900;">Zero Data Loss (${sh && sh.zeroDataLossVerified ? '100% Verified' : 'Active'}) · Daily Change Audit · Active Focus Telemetry</h3>
          </div>
          <button type="button" onclick="document.getElementById('smyk900AdminCockpit').remove()" style="padding:6px 12px;border-radius:9px;border:none;background:#f1f5f9;font-weight:900;cursor:pointer;">✕ Close</button>
        </div>

        <div style="margin-top:12px;background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:14px;padding:12px;">
          <div style="font-size:12.5px;font-weight:900;color:#0f172a;">⏱️ ACTIVE WORKING TIME vs TOTAL LOGIN TIME (90s IDLE CUTOFF — WHO REALLY WORKS)</div>
          <div style="overflow-x:auto;margin-top:8px;">
            <table style="width:100%;border-collapse:collapse;font-size:11.8px;">
              <thead><tr style="background:#e2e8f0;text-align:left;"><th style="padding:7px;">Staff</th><th style="padding:7px;">Role / Branch</th><th style="padding:7px;text-align:right;">Login Min</th><th style="padding:7px;text-align:right;">Active Focus Min</th><th style="padding:7px;text-align:right;">Focus %</th><th style="padding:7px;">Classification</th></tr></thead>
              <tbody>
                ${((tel && tel.rows) || []).map((r) => `
                  <tr style="border-bottom:1px solid #e2e8f0;">
                    <td style="padding:7px;font-weight:800;">${esc(r.name)}</td>
                    <td style="padding:7px;">${esc(r.role)} · ${esc(r.branch)}</td>
                    <td style="padding:7px;text-align:right;">${r.loginDurationMin}m</td>
                    <td style="padding:7px;text-align:right;font-weight:900;color:#059669;">${r.activeWorkingMin}m</td>
                    <td style="padding:7px;text-align:right;font-weight:900;">${r.focusEfficiencyPct}%</td>
                    <td style="padding:7px;"><span style="padding:2px 8px;border-radius:999px;font-size:10.5px;font-weight:900;background:${r.workClassification === 'HIGH_FOCUS_CONTRIBUTOR' ? '#dcfce7;color:#166534' : '#fee2e2;color:#991b1b'};">${esc(r.workClassification)}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div style="margin-top:12px;background:#fffbeb;border:1.5px solid #fcd34d;border-radius:14px;padding:12px;">
          <div style="font-size:12.5px;font-weight:900;color:#92400e;">🔍 DAILY CHANGE AUDIT (OPS → MONIKA/MEGHNA | MONEY → SHANKAR | ALL → CMD MY ACTIONS)</div>
          ${((aud && aud.items) || []).map((a) => `
            <div style="margin-top:7px;padding:8px 10px;border-radius:9px;background:#fff;border:1px solid #fde68a;font-size:11.8px;">
              <b>[${esc(a.classification)}] ${esc(a.module)}:</b> ${esc(a.changeSummary)} — <span style="color:#0369a1;font-weight:800;">Routed: ${(a.routedLabels || []).map(esc).join(', ')}</span>
            </div>
          `).join('')}
        </div>

        ${dr && dr.ok ? `
          <div style="margin-top:12px;background:#eff6ff;border:1.5px solid #60a5fa;border-radius:14px;padding:12px;">
            <div style="font-size:12.5px;font-weight:900;color:#1e3a8a;">⚡ &lt;5-MINUTE ANY-ACCOUNT DISASTER RECOVERY VAULT (STANDBY: ${esc(dr.primaryStandbyWorkspaceVault)})</div>
            <div style="font-size:11.6px;margin-top:5px;color:#1e40af;">${(dr.threeCommandAnyAccountRestore || []).map(esc).join('<br/>')}</div>
          </div>
        ` : ''}
      </div>
    `;
    document.body.appendChild(m);
  };

  function injectAdminWorldClassStripButton900() {
    const strip = document.getElementById('smyk880ContextStrip');
    if (strip && !document.getElementById('smyk900AdminCockpitBtn')) {
      const activeTab = String((window.STATE && window.STATE.activeTab) || '').toUpperCase();
      const v = viewerCtx900();
      if (activeTab === 'ADMIN' && (v.isCmd || v.isSubAdmin || viewerEmail900() === 'mmittal2000@gmail.com')) {
        const b = document.createElement('button');
        b.type = 'button';
        b.id = 'smyk900AdminCockpitBtn';
        b.className = 'btn700 btn700-emerald';
        b.style.cssText = 'padding:6px 12px;font-size:12px;font-weight:800;';
        b.innerHTML = '⏱️ Active-vs-Login, Daily Audit &amp; 5-Min DR Vault';
        b.onclick = () => window.openAdminWorldClassCockpitV900();
        strip.insertBefore(b, strip.lastElementChild);
      }
    }
  }

  // Bootstrap & Continuous Responsive Guard (v10.5.3: stage-event driven + hidden-guarded, zero 900ms jitter)
  function tickV900() {
    if (typeof document !== 'undefined' && document.hidden) return;
    fitTopMenuHorizontallyV900();
    hookNavAutoPlayV900();
    mountMuseCartoonBuddyV900();
    injectAdminWorldClassStripButton900();
  }

  window.addEventListener('resize', fitTopMenuHorizontallyV900, { passive: true });
  window.addEventListener('samyak:stage-rendered', () => setTimeout(tickV900, 60));
  setTimeout(tickV900, 120);
  setInterval(tickV900, 6000);
})();
