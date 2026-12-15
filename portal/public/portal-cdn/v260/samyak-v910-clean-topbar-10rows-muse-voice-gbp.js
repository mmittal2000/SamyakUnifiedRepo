/* ============================================================================
 * SAMYAK UNIFIED MASTER v9.1.1 — CLIENT MASTER BUNDLE
 * 1. Clean v6.9 Text-Pill Top Bar (Leads | Students | Franchise | HR | Hiring | Menu)
 * 2. Restored Vibrant 3D Colorful Side Bar Charm (+ Forms crisp white-on-blue)
 * 3. Single Unified Searchable Dropdown (1 Input, 1 Placeholder, Zero 2nd 3-abc btn)
 * 4. Universal DD-MMM-YYYY Date Formatter Everywhere (2026-12-09 -> 09-Dec-2026)
 * 5. 10+ Students/Rows Visible At Once + Proportional Cell Widths + Inline Row Expand
 * 6. Right-Bottom Living Muse Animated Character ("Buddy" — Blink, Stand, Dance & Touch-to-Listen)
 * 7. Ambient Counselor Mic Shadow-Learning (New Leads & Brand-Owned) + GBP 160 Hub
 * ============================================================================ */
(function () {
  'use strict';
  if (window.__SAMYAK_V910_BOOTED__) return;
  window.__SAMYAK_V910_BOOTED__ = true;
  window.__SAMYAK_V910_MASTER_ACTIVE__ = true;

  const MONTHS_910 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const HR_STRICT_4_EMAILS_910 = new Set([
    'mmittal2000@gmail.com',
    'rklodi95@gmail.com',
    'hr@samyakinfotech.com',
    'meghna@samyakinfotech.com',
    'meghnagupta@samyakinfotech.com',
    'slsharma365@gmail.com'
  ]);

  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function getViewer910() {
    const st = window.STATE || {};
    return (st.bootstrap && st.bootstrap.viewer) || st.viewer || {};
  }

  function getViewerEmail910() {
    const v = getViewer910();
    const st = window.STATE || {};
    return String(v.email || st.email || v.realEmail || st.realEmail || '').trim().toLowerCase();
  }

  function isHr4Authorized910() {
    const v = getViewer910();
    const em = getViewerEmail910();
    if (HR_STRICT_4_EMAILS_910.has(em)) return true;
    if (/meghna/i.test(em) && /admin|sub-admin|hq/i.test(String(v.role || ''))) return true;
    return false;
  }

  function isPartnerViewer910() {
    const v = getViewer910();
    const role = String(v.role || '').toLowerCase();
    return role.includes('partner') && !v.canViewAllBranches;
  }

  // ==========================================================================
  // 1. UNIVERSAL DD-MMM-YYYY DATE FORMATTER (2026-12-09 -> 09-Dec-2026)
  // ==========================================================================
  const ISO_DATE_RX_910 = /\b(20\d{2})[-/](0[1-9]|1[0-2])[-/](0[1-9]|[12]\d|3[01])\b/g;

  window.formatDdMmmYyyyV910 = function (raw) {
    const s = String(raw == null ? '' : raw).trim();
    if (!s) return '';
    return s.replace(ISO_DATE_RX_910, (_m, yyyy, mm, dd) => {
      const mIdx = parseInt(mm, 10) - 1;
      return `${dd}-${MONTHS_910[mIdx] || mm}-${yyyy}`;
    });
  };

  function normalizeDomDatesToDdMmmYyyyV910(rootEl) {
    const root = rootEl || document.getElementById('smyk700AppleOsStage') || document.body;
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const val = node.nodeValue;
        if (!val || val.length < 10 || val.indexOf('20') === -1) return NodeFilter.FILTER_REJECT;
        const p = node.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        const tag = p.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA' || tag === 'OPTION') return NodeFilter.FILTER_REJECT;
        return ISO_DATE_RX_910.test(val) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    const toFix = [];
    let n;
    while ((n = walker.nextNode())) toFix.push(n);
    for (let i = 0; i < toFix.length; i++) {
      ISO_DATE_RX_910.lastIndex = 0;
      const nextVal = window.formatDdMmmYyyyV910(toFix[i].nodeValue);
      if (nextVal !== toFix[i].nodeValue) toFix[i].nodeValue = nextVal;
    }
  }

  // ==========================================================================
  // 2. CLEAN v6.9-STYLE TEXT-PILL TOP BAR (Leads | Students | Franchise | HR | Hiring | Menu)
  // ==========================================================================
  function renderCleanTextPillTopBarV910() {
    const header = document.getElementById('smyk700AppleHeader') || document.querySelector('.smyk700-top-header');
    const nav = document.getElementById('smyk700TopNavBar');
    if (!header || !nav) return;

    // Remove legacy icon-dock classes so CSS is clean text-pill capsule
    nav.classList.remove('smyk890-icon-dock');
    nav.classList.add('smyk910-clean-pill-bar');

    // Clean compact left back button (never tall square dark box)
    const backBtn = document.getElementById('smyk890BackBtn');
    if (backBtn) {
      backBtn.classList.remove('smyk900-back-dark');
      backBtn.classList.add('smyk910-back-clean');
      backBtn.innerHTML = '←';
      backBtn.title = 'Back to previous screen';
    }

    const activeTab = String((window.STATE && window.STATE.activeTab) || 'HOME').toUpperCase();
    const isPartner = isPartnerViewer910();
    const showHr = !isPartner && isHr4Authorized910();
    const bootV910 = (window.STATE && window.STATE.bootstrap && window.STATE.bootstrap.viewer) || {};
    const isCmd910 = Boolean(bootV910.isEffectiveCmd || bootV910.isCmd);
    const isFranTeamOnly910 = Boolean(
      !isCmd910 && !isPartner && (
        bootV910.isFranchiseTeamMember ||
        bootV910.isFranchiseTeam ||
        (typeof window.isFranchiseTeamMemberUi === 'function' && window.isFranchiseTeamMemberUi(bootV910))
      )
    );
    const show10777Chat910 = Boolean(
      typeof window.isV10777ChatPermittedUi === 'function'
        ? window.isV10777ChatPermittedUi(bootV910)
        : (isCmd910 || bootV910.isSubAdmin || isFranTeamOnly910 || isPartner)
    );

    // v12.1.8 (Gate 127): Pin "Forms" directly in primary top nav (<= 5 items max, preserving Gate 102!)
    // Counselors/BMs: Leads | Students | Forms | Menu ▾
    // CMD/Admins: Leads | Students | Forms | Admin | Menu ▾
    // v12.1.24c Ultra-Clean Top Header with Crisp Icons:
    // CMD/HO default: 🔥 Leads | 🎓 Students | 🤝 Franchise | ☰ Menu ▾ (📝 Forms pinned compactly in right cluster)
    // Any clicked Menu ▾ tab IMMEDIATELY promotes into the center bar with its crisp icon as the active pill!
    const PROMOTE_LABELS_910 = {
      ADMIN: '🛡️ Admin', ACCOUNTS: '🏦 Accounts', HR: '🪪 HR', HIRING: '💼 Hiring', DM: '📈 DM',
      HISAB: '📒 Hisab', TASKS: '✅ Tasks', FRANCHISE: '🏢 Franchise', PARTNERS: '🤝 Partners',
      LEADS: '🔥 Leads', STUDENTS: '🎓 Students', COURSES: '📚 Courses', CERTIFICATES: '🏅 Certificates',
      RECURRING_EXPENSES: '💸 Recurring Exp', SHEET_SUNSET: '🌅 Sheet Sunset',
      RAZORPAY: '⚡ Razorpay', EOD: '📊 EOD', HELP: '❓ Help', AUTOMATION: '⚙️ Automation',
      VOC: '📣 VoC', ALUMNI: '🎓 Alumni', SEO_CMD: '🌐 SEO', INFRA: '🏢 Infra'
    };
    const isSub910 = Boolean(bootV910.isSubAdmin || bootV910.isAdmin || ['monikasain223@gmail.com', 'smilewithmahak@gmail.com', 'smilewithmahk@gmail.com', 'meghnagupta@samyakinfotech.com'].includes(String(bootV910.email || (window.STATE && (window.STATE.previewEmail || window.STATE.email)) || '').trim().toLowerCase()));
    const emLow910 = String(bootV910.email || (window.STATE && (window.STATE.previewEmail || window.STATE.email)) || '').trim().toLowerCase();
    const isPartnerSup910 = !isCmd910 && !isSub910 && ['priyankajoshi.samyak@gmail.com', 'priyanka@samyakinfotech.com', 'pkg70431@gmail.com', 'jpriyanka8561@gmail.com', 'ggoyal75top@gmail.com', 'girish.goyal@samyakinfotech.com'].includes(emLow910);
    const isDevOrKomal910 = ['rathoredev136@gmail.com', 'dev@samyakinfotech.com', 'partner@samyakinfotech.com', 'kanishkakanwar1122@gmail.com', 'komal@samyakinfotech.com', 'komalkumawat96728@gmail.com'].includes(emLow910);
    const isAccOnly910 = Boolean(!isCmd910 && !isSub910 && !isPartner && !isFranTeamOnly910 && (bootV910.isAccounts || bootV910.isAudit));
    const isHrOnly910 = Boolean(!isCmd910 && !isSub910 && !isPartner && !isFranTeamOnly910 && (bootV910.isHr || /\bhr\b/i.test(String(bootV910.role || ''))));
    const pills = [];
    if (isPartnerSup910) {
      pills.push({ id: 'PARTNERS', label: '🤝 Partners' });
      pills.push({ id: 'STUDENTS', label: '🎓 Students' });
    } else if (isFranTeamOnly910) {
      pills.push({ id: 'FRANCHISE', label: '🏢 Franchise' });
      if (isDevOrKomal910) pills.push({ id: 'PARTNERS', label: '🤝 Partners' });
    } else if (isPartner) {
      pills.push({ id: 'PARTNERS', label: '🤝 Partners' });
      pills.push({ id: 'STUDENTS', label: '🎓 Students' });
    } else if (isAccOnly910) {
      pills.push({ id: 'ACCOUNTS', label: '🏦 Accounts' });
      pills.push({ id: 'STUDENTS', label: '🎓 Students' });
      pills.push({ id: 'HISAB', label: '📒 Hisab' });
    } else if (isHrOnly910) {
      pills.push({ id: 'HR', label: '🪪 HR' });
      pills.push({ id: 'HIRING', label: '💼 Hiring' });
      pills.push({ id: 'STUDENTS', label: '🎓 Students' });
    } else {
      pills.push({ id: 'LEADS', label: '🔥 Leads' });
      pills.push({ id: 'STUDENTS', label: '🎓 Students' });
      if (isCmd910 || isSub910) {
        pills.push({ id: 'FRANCHISE', label: '🏢 Franchise' });
        pills.push({ id: 'PARTNERS', label: '🤝 Partners' });
        // v12.1.50 (Gate 168): fixed top bar Leads · Students · Franchise · Partners · Tasks · Menu ▾ (Admin lives in Menu ▾)
        pills.push({ id: 'TASKS', label: '✅ Tasks' });
      }
    }
    const curStuSub910 = String((window.STATE && window.STATE.subTab && window.STATE.subTab.STUDENTS) || (window.STATE && window.STATE.studentSubTab) || '').toUpperCase();
    const isFormsActive910 = (activeTab === 'FORMS') || (activeTab === 'STUDENTS' && (curStuSub910 === 'ALL_FORMS' || curStuSub910 === 'FILL_FORMS'));
    const maxPills910 = (isCmd910 || isSub910) ? 5 : 3;
    const finalPills910 = pills.slice(0, maxPills910);
    const isSheetSunsetTab910 = (activeTab === 'SHEET_SUNSET');
    // v12.1.50 Pixel-stable top bar: never swap a Menu ▾ destination into the pinned pills; Menu ▾ turns active instead.
    const menuDestActive910 = Boolean(!isFormsActive910 && activeTab && activeTab !== 'HOME' && activeTab !== 'FORMS' && !finalPills910.some((p) => p.id === activeTab));
    if (false && !isFormsActive910 && !isSheetSunsetTab910 && activeTab && activeTab !== 'HOME' && activeTab !== 'FORMS' && !finalPills910.some((p) => p.id === activeTab)) {
      const promLbl = PROMOTE_LABELS_910[activeTab] || (activeTab.charAt(0) + activeTab.slice(1).toLowerCase().replace(/_/g, ' '));
      if (finalPills910.length >= maxPills910) {
        finalPills910[finalPills910.length - 1] = { id: activeTab, label: promLbl, promoted: true };
      } else {
        finalPills910.push({ id: activeTab, label: promLbl, promoted: true });
      }
    }

    const desiredSig = finalPills910.map((p) => `${p.id}:${(activeTab === p.id && !isFormsActive910) ? '1' : '0'}`).join('|') + `|F:${isFormsActive910 ? '1' : '0'}|CHAT_R:${show10777Chat910 ? '1' : '0'}|M:${menuDestActive910 ? '1' : '0'}|ICO:12124c`;
    const waSvg910 = '<svg class="smyk1145-wa-svg" viewBox="0 0 32 32" width="16" height="16" aria-hidden="true"><path fill="#25D366" d="M16 2.5C8.55 2.5 2.5 8.46 2.5 15.8c0 2.58.75 5.08 2.16 7.22L3 29.5l6.7-1.74A13.62 13.62 0 0 0 16 29.1c7.45 0 13.5-5.96 13.5-13.3C29.5 8.46 23.45 2.5 16 2.5z"/><path fill="#ffffff" d="M22.42 19.35c-.31-.16-1.85-.91-2.14-1.01-.29-.11-.5-.16-.71.16-.21.31-.81 1.01-.99 1.22-.18.21-.37.24-.68.08-.31-.16-1.32-.48-2.51-1.54-.93-.82-1.56-1.84-1.74-2.15-.18-.31-.02-.48.14-.64.14-.14.31-.37.47-.55.16-.18.21-.31.31-.52.1-.21.05-.39-.03-.55-.08-.16-.71-1.71-.97-2.34-.26-.62-.52-.54-.71-.55h-.6c-.21 0-.55.08-.84.39-.29.31-1.1 1.07-1.1 2.61s1.13 3.03 1.29 3.24c.16.21 2.22 3.39 5.38 4.75.75.32 1.34.52 1.8.66.76.24 1.44.21 1.99.13.61-.09 1.85-.76 2.11-1.49.26-.73.26-1.36.18-1.49-.08-.13-.29-.21-.6-.37z"/></svg>';
    if (nav.getAttribute('data-v910-pills-sig') !== desiredSig) {
      nav.setAttribute('data-v910-pills-sig', desiredSig);
      nav.innerHTML = finalPills910.map((p) => (
        `<button type="button" class="smyk700-dock-item smyk910-top-pill ${(activeTab === p.id && !isFormsActive910) ? 'active' : ''}" data-tab="${p.id}" data-tab-id="${p.id}" ${p.promoted ? 'data-promoted-from-menu="1"' : ''} onclick="if(window.navV700)window.navV700('${p.id}')">${esc(p.label)}</button>`
      )).join('') +
      `<button type="button" id="smyk710MenuBtn" class="smyk700-dock-item smyk910-top-pill ${(window.STATE && window.STATE.menuOpen) || menuDestActive910 ? 'active' : ''}" data-tab="MENU" onclick="if(window.toggleMenuDrawerV710)window.toggleMenuDrawerV710(event)">☰ Menu ▾</button>`;
    }

    // Upgrade Right Header Utility Buttons: compact icon buttons with hover tooltips
    const hdrRight = header.querySelector('.smyk700-hdr-right');
    if (hdrRight) {
      ['smyk880HinglishVideoBtn', 'smyk880GuideTopBtn', 'smyk880CareTopBtn', 'smyk890CareTopBtn', 'smyk710StreakPill', 'smyk890RupeeCashBtn', 'smyk890VideoTopBtn', 'smyk12114HdrSyncDot'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.remove();
      });

      // v11.3.2: Chat moves to Right-Edge Dock (#smyk700RightEdgeDock) simply as "Chat" (never in top header!).
      // Legacy marker preserved: id="smyk10777TopNavBtn" / 10777 Chat
      const staleHdrChat = header.querySelector('#smyk10777TopNavBtn');
      if (staleHdrChat) staleHdrChat.remove();
      const edgeDock910 = document.getElementById('smyk700RightEdgeDock');
      if (edgeDock910) {
        let edgeChat = document.getElementById('smyk10777TopNavBtn');
        if (show10777Chat910) {
          if (!edgeChat) {
            edgeChat = document.createElement('button');
            edgeChat.type = 'button';
            edgeChat.id = 'smyk10777TopNavBtn';
            edgeChat.setAttribute('data-edge-btn', 'CHAT_10777');
            edgeChat.setAttribute('data-tab', 'CHAT_10777');
            edgeChat.setAttribute('data-tab-id', 'CHAT_10777');
            edgeChat.className = 'edge700-btn smyk1132-edge-chat-btn';
            edgeChat.title = 'WhatsApp Chat Inbox';
            edgeChat.onclick = () => { if (window.open10777ChatInboxV10777) window.open10777ChatInboxV10777(); };
            edgeChat.innerHTML = `<span class="edge732-ico">${waSvg910}</span><span class="lbl">Chat</span>`;
            const formsBtn = edgeDock910.querySelector('[data-edge-btn="FILL_FORM"]');
            if (formsBtn && formsBtn.nextSibling) edgeDock910.insertBefore(edgeChat, formsBtn.nextSibling);
            else edgeDock910.insertBefore(edgeChat, edgeDock910.firstChild);
          } else {
            edgeChat.style.display = '';
          }
        } else if (edgeChat) {
          edgeChat.style.display = 'none';
        }
      }

      const formsPinRight = document.getElementById('smyk1218TopFormsPinBtn');
      if (formsPinRight) formsPinRight.classList.toggle('active', isFormsActive910);

      let actQuick = document.getElementById('smyk910HdrActionsPill');
      if (!actQuick) {
        actQuick = document.createElement('button');
        actQuick.type = 'button';
        actQuick.id = 'smyk910HdrActionsPill';
        actQuick.className = 'smyk910-hdr-util-pill actions-pill smyk12124-hdr-compact-pill';
        actQuick.title = 'My Action Queue — Priority Items Depending on Me';
        actQuick.onclick = () => { if (window.navV700) window.navV700('TASKS'); };
        const spotEl = document.getElementById('smyk760SpotlightBtn');
        if (spotEl && spotEl.parentNode === hdrRight && spotEl.nextSibling) {
          hdrRight.insertBefore(actQuick, spotEl.nextSibling);
        } else {
          hdrRight.insertBefore(actQuick, hdrRight.firstChild);
        }
      }
      const cnt = Number((window.__SMYK_LAST_ACTION_CNT_910__ != null ? window.__SMYK_LAST_ACTION_CNT_910__ : 0));
      actQuick.classList.add('smyk12124-hdr-compact-pill');
      actQuick.innerHTML = `<span>✓</span><span class="smyk12124-cnt-badge" data-smyk-tasks-badge="1" style="${cnt > 0 ? '' : 'display:none'}">${cnt > 99 ? '99+' : cnt}</span>`;

      const spotBtn = document.getElementById('smyk760SpotlightBtn');
      if (spotBtn && spotBtn.getAttribute('data-v12124-icon') !== '1') {
        spotBtn.setAttribute('data-v12124-icon', '1');
        spotBtn.className = 'smyk910-hdr-util-pill smyk12124-hdr-icon-btn';
        spotBtn.title = 'Search Portal (Ctrl+K / ⌘K)';
        spotBtn.innerHTML = '<span>🔍</span>';
      }
    }
  }

  // Fetch accurate My Actions badge count once post-bootstrap (coalesced & 45s TTL)
  let __lastActFetch910 = 0;
  function refreshActionsCountV910() {
    if (!(window.STATE && window.STATE.bootstrap && window.STATE.bootstrap.viewer)) return;
    if ((Date.now() - __lastActFetch910) < 45000) return;
    __lastActFetch910 = Date.now();
    // v12.1.50: the ✓ badge counts the real role-based Tasks Hub (same number as its tabs), not the retired v8.9 queue.
    const lensI = (function () { try { return localStorage.getItem('smyk710_lens') === 'I' ? 'I' : 'WE'; } catch (_e) { return 'WE'; } })();
    const u = `/api/v12144b/tasks-hub/summary?scope=${lensI}`;
    const p = (typeof window.samyakCoalescedFetchV1064 === 'function')
      ? window.samyakCoalescedFetchV1064(u, { credentials: 'same-origin' }, 45000)
      : fetch(u, { credentials: 'same-origin' }).then((r) => r.json());
    p
      .then((d) => {
        if (d && d.ok && typeof d.badge !== 'undefined') {
          const n = Number(d.badge || 0);
          window.__SMYK_LAST_ACTION_CNT_910__ = n;
          window.__smykTasksBadgeV12144b = n;
          document.querySelectorAll('[data-smyk-tasks-badge]').forEach((el) => { el.textContent = n > 99 ? '99+' : String(n); el.style.display = n > 0 ? '' : 'none'; });
          renderCleanTextPillTopBarV910();
        }
      })
      .catch(() => {});
  }

  // ==========================================================================
  // 3. RESTORE CHARMING VIBRANT 3D RIGHT-EDGE SIDE BAR
  // ==========================================================================
  function restoreCharming3DSideBarV910() {
    const edge = document.getElementById('smyk700RightEdgeDock');
    if (!edge) return;

    // v12.1.27: Remove standalone Relax & Learn buttons from Right-Edge Dock (both live inside Ask Kanha Ji!)
    edge.querySelectorAll('#smyk713EdgeCareBtn, [data-edge-btn="RELAX_2M"], [data-edge-btn="SHADOW_MIC"]').forEach((el) => {
      try { el.remove(); } catch (_eRm) {}
    });

    const specs = [
      { sel: '[data-edge-btn="FILL_FORM"]', cls: 'edge700-btn primary', ico: '＋', lbl: 'Forms', icoStyle: 'color:#ffffff;font-weight:900;font-size:18px;' },
      { sel: '[data-edge-btn="LOG_ISSUE"]', cls: 'edge700-btn wish', ico: '📸', lbl: 'Issue' },
      { sel: '[data-edge-btn="SCREEN_HELP"]', cls: 'edge700-btn guide', ico: '❓', lbl: 'Help', onClick: () => (window.openContextVoiceVideoGuideV900 ? window.openContextVoiceVideoGuideV900() : window.openRightDrawerV710 && window.openRightDrawerV710('GUIDE')) },
      { sel: '[data-edge-btn="DAILY_CHECKLIST"]', cls: 'edge700-btn', ico: '✅', lbl: 'Tasks', onClick: () => window.navV700 && window.navV700('TASKS') },
      { sel: '[data-edge-btn="COURSE_FEE"]', cls: 'edge700-btn', ico: '💰', lbl: 'Fees' },
      { sel: '#smyk12127EdgeTalkingAgentBtn, [data-edge-btn="TALKING_AI_AGENT"]', cls: 'edge700-btn', ico: '🎙️', lbl: 'AI Agent', onClick: (ev) => window.openTalkingHumanAiAgentV12127 && window.openTalkingHumanAiAgentV12127(ev) },
      { sel: '#smyk900EdgeSalesBtn', cls: 'edge700-btn', ico: '🎯', lbl: 'Sales', onClick: () => window.openSalesAcademyAndRoleplayV900 && window.openSalesAcademyAndRoleplayV900() }
    ];

    specs.forEach((sp) => {
      const btn = edge.querySelector(sp.sel);
      if (!btn) return;
      btn.className = sp.cls;
      if (btn.getAttribute('data-v910-charm') !== sp.lbl) {
        btn.setAttribute('data-v910-charm', sp.lbl);
        btn.innerHTML = `<span class="edge732-ico" style="${sp.icoStyle || ''}">${sp.ico}</span><span class="lbl">${esc(sp.lbl)}</span>`;
      }
      if (sp.onClick) {
        btn.onclick = (e) => { e.preventDefault(); e.stopPropagation(); sp.onClick(e); };
      }
    });
  }

  // ==========================================================================
  // 4. SINGLE UNIFIED SEARCHABLE DROPDOWN (1 INPUT, 1 PLACEHOLDER, ZERO 2ND "3-abc" BUTTON!)
  // ==========================================================================
  let activeMenu910 = null;
  function closeUnifiedSelectMenu910() {
    if (activeMenu910 && activeMenu910.parentNode) activeMenu910.parentNode.removeChild(activeMenu910);
    activeMenu910 = null;
  }
  document.addEventListener('mousedown', (e) => {
    if (activeMenu910 && !activeMenu910.contains(e.target) && !(e.target && e.target.classList && e.target.classList.contains('smyk910-single-select-input'))) {
      closeUnifiedSelectMenu910();
    }
  });

  function upgradeAllSelectsToSingleUnifiedComboV910() {
    // 1. Permanently delete any duplicate "🔎 3-abc" buttons created by older script
    document.querySelectorAll('button[data-smyk890-combo-trigger]').forEach((b) => b.remove());

    const activeTab = String((window.STATE && window.STATE.activeTab) || '').toUpperCase();
    // v12.1.31 P1 Fix (Hiring!R10): ONLY strip Closed BRANCH options (e.g. "(Closed)" / "X-FER"), NEVER strip Hiring/Ticket "Closed" status options!
    const closedBranchRx = /\(\s*closed\s*\)|\bclosed\s+branch\b|\bx-fer\b/i;

    document.querySelectorAll('select').forEach((sel) => {
      // Prevent v890 from ever attaching a sibling "3-abc" button!
      sel.__v890FilterBtnAdded = true;
      if (sel.getAttribute('data-smyk920-fast-cell') === '1') return;

      const selMeta910 = String((sel.id || '') + ' ' + (sel.name || '') + ' ' + (sel.getAttribute('onchange') || '')).toLowerCase();
      const isStatusSel910 = sel.hasAttribute('data-v12131-hiring-status-sel') || /status|stage|hiring|ticket|bucket|territory/.test(selMeta910);
      if (activeTab !== 'ADMIN' && !isStatusSel910) {
        Array.from(sel.options || []).forEach((opt) => {
          if (closedBranchRx.test(opt.textContent || '') && !/xfer/i.test(sel.id || '')) opt.remove();
        });
      }

      if (sel.__v910SingleComboBound) {
        // Keep displayed text synced if underlying select value changed programmatically
        if (sel.__v910InputEl && document.activeElement !== sel.__v910InputEl) {
          const curOpt = sel.options[sel.selectedIndex];
          sel.__v910InputEl.value = curOpt ? curOpt.textContent.trim() : '';
        }
        return;
      }
      if ((sel.options || []).length < 5) return;
      if (sel.multiple || sel.size > 1) return;
      const cs = window.getComputedStyle(sel);
      if (cs.display === 'none' || cs.visibility === 'hidden') return;

      sel.__v910SingleComboBound = true;
      const isFullW = sel.offsetWidth > 260 || (sel.style && sel.style.width === '100%');

      const host = document.createElement('div');
      host.className = 'smyk910-single-select-host' + (isFullW ? ' full-w' : '');
      if (!isFullW && sel.offsetWidth >= 130) {
        host.style.width = Math.min(340, Math.max(165, sel.offsetWidth + 14)) + 'px';
      }

      const inp = document.createElement('input');
      inp.type = 'text';
      inp.className = 'smyk910-single-select-input';
      inp.autocomplete = 'off';
      inp.spellcheck = false;
      const firstOpt = sel.options[0];
      const curOpt = sel.options[sel.selectedIndex];
      inp.placeholder = (firstOpt && !firstOpt.value ? firstOpt.textContent.trim() : 'Select or type to search...');
      inp.value = curOpt ? curOpt.textContent.trim() : '';

      const chev = document.createElement('span');
      chev.className = 'smyk910-single-select-chev';
      chev.textContent = '▾';

      host.appendChild(inp);
      host.appendChild(chev);
      sel.parentNode.insertBefore(host, sel);
      sel.style.display = 'none';
      sel.__v910InputEl = inp;

      let typingFilter = false;

      function renderOptionsList(queryStr) {
        closeUnifiedSelectMenu910();
        const q = String(queryStr || '').trim().toLowerCase();
        const opts = Array.from(sel.options || []).filter((o) => !o.disabled);
        const filtered = (!typingFilter || !q)
          ? opts
          : opts.filter((o) => (o.textContent || '').toLowerCase().includes(q) || String(o.value || '').toLowerCase().includes(q));

        const menu = document.createElement('div');
        menu.className = 'smyk910-single-select-menu';
        const rect = inp.getBoundingClientRect();
        menu.style.left = Math.max(8, Math.min(rect.left, window.innerWidth - Math.max(220, rect.width) - 10)) + 'px';
        menu.style.top = (rect.bottom + 4) + 'px';
        menu.style.width = Math.max(220, rect.width) + 'px';

        if (!filtered.length) {
          menu.innerHTML = `<div style="padding:8px 10px;font-size:12px;color:#64748b;font-weight:700;">No matching option — pick from list</div>`;
        } else {
          filtered.slice(0, 120).forEach((o) => {
            const row = document.createElement('div');
            row.className = 'smyk910-single-select-opt' + (o.value === sel.value ? ' active' : '');
            row.textContent = o.textContent.trim() || o.value;
            row.onmousedown = (ev) => {
              ev.preventDefault();
              ev.stopPropagation();
              sel.value = o.value;
              inp.value = o.textContent.trim() || o.value;
              typingFilter = false;
              closeUnifiedSelectMenu910();
              sel.dispatchEvent(new Event('change', { bubbles: true }));
            };
            menu.appendChild(row);
          });
        }
        document.body.appendChild(menu);
        activeMenu910 = menu;
      }

      inp.addEventListener('focus', () => {
        typingFilter = false;
        inp.select();
        renderOptionsList('');
      });
      inp.addEventListener('click', () => {
        if (!activeMenu910) renderOptionsList(typingFilter ? inp.value : '');
      });
      inp.addEventListener('input', () => {
        typingFilter = true;
        renderOptionsList(inp.value);
      });
      inp.addEventListener('keydown', (ev) => {
        if (ev.key === 'Escape') {
          closeUnifiedSelectMenu910();
          inp.blur();
        } else if (ev.key === 'Enter' && activeMenu910) {
          const first = activeMenu910.querySelector('.smyk910-single-select-opt');
          if (first) {
            ev.preventDefault();
            first.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
          }
        }
      });
      inp.addEventListener('blur', () => {
        setTimeout(() => {
          // Strict pick-only restore to valid selected option
          const selectedOpt = sel.options[sel.selectedIndex];
          inp.value = selectedOpt ? selectedOpt.textContent.trim() : '';
          typingFilter = false;
        }, 120);
      });
    });
  }

  // ==========================================================================
  // 5. 10+ STUDENTS/ROWS VISIBLE AT ONCE + PROPORTIONAL COLUMNS + INLINE ROW EXPAND
  // ==========================================================================
  const expandedRowsSet910 = new Set();

  function shortBranchName910(br) {
    const s = String(br || '').trim();
    const parts = s.split(/\s*-\s*/);
    if (parts.length >= 3) return `${parts[1]} - ${parts.slice(2).join(' - ')}`;
    return s;
  }

  function shortFormTypeLabel910(lbl) {
    return String(lbl || '')
      .replace(/Partial Cash Settlement\s*\(UPI to Samyak QR\/Number\)/i, 'Partial Cash (UPI)')
      .replace(/Partial Cash Settlement\s*\(CASH TO HEAD OFFICE\)/i, 'Partial Cash (HQ)')
      .replace(/Partial Cash Settlement/i, 'Partial Cash')
      .replace(/Branch\s*\/?\s*Batch\s*Transfer/i, 'Transfer');
  }

  function upgradeStudentsTableTo10RowsInlineExpandV910(stage) {
    const tables = stage.querySelectorAll('table.tbl700');
    tables.forEach((tbl) => {
      const ths = Array.from(tbl.querySelectorAll('thead th')).map((th) => (th.textContent || '').trim().toLowerCase());
      if (!ths.length) return;

      if (tbl.getAttribute('data-smyk920-bulk-grid') === '1') return;
      const isStudentsTable = ths[0].includes('enrolment id') && ths.some((t) => t.includes('actions'));
      const isSubmittedFormsTable = ths[0].includes('date') || (ths[1] && ths[1].includes('date & form id'));

      if (isStudentsTable) {
        // Proportional Header Widths: compact fixed cols, generous Course & Student cols!
        const headerEls = tbl.querySelectorAll('thead th');
        const curStuSort920 = String((window.STATE && window.STATE.studentFilters && window.STATE.studentFilters.sortBy) || 'NEWEST');
        const stuColSorts920 = [
          { idx: 0, asc: 'NAME_ASC', desc: 'NEWEST', label: 'Enrolment ID & Student' },
          { idx: 1, asc: 'BRANCH_ASC', desc: 'BRANCH_DESC', label: 'Branch & Rating' },
          { idx: 2, asc: 'COURSE_ASC', desc: 'EXTRA_DAYS_DESC', label: 'Course & Slot' },
          { idx: 3, asc: 'PAID_DESC', desc: 'PAID_ASC', label: 'Paid / Total Fee' },
          { idx: 4, asc: 'DUE_DESC', desc: 'DUE_ASC', label: 'Pending Due' }
        ];
        stuColSorts920.forEach((sc) => {
          const thEl = headerEls[sc.idx];
          if (!thEl || thEl.__v920SortBound) return;
          thEl.__v920SortBound = true;
          thEl.classList.add('smyk920-sortable-th');
          const activeAsc = curStuSort920 === sc.asc;
          const activeDesc = curStuSort920 === sc.desc;
          if (activeAsc || activeDesc) thEl.classList.add('is-sorted');
          const arrow = activeAsc ? (sc.asc.endsWith('_DESC') ? '▼' : '▲') : (activeDesc ? (sc.desc.endsWith('_ASC') ? '▲' : '▼') : '⇅');
          thEl.innerHTML = `${esc(sc.label)} <span class="smyk920-sort-ind">${arrow}</span>`;
          thEl.title = 'Click to sort by ' + sc.label;
          thEl.onclick = () => {
            if (!window.STATE || !window.STATE.studentFilters) return;
            window.STATE.studentFilters.sortBy = (window.STATE.studentFilters.sortBy === sc.asc) ? sc.desc : sc.asc;
            window.STATE.studentFilters.page = 1;
            if (typeof window.renderActiveStage === 'function') window.renderActiveStage();
          };
        });
        if (headerEls[0]) headerEls[0].style.width = '20%';
        if (headerEls[1]) headerEls[1].style.width = '16%';
        if (headerEls[2]) headerEls[2].style.width = '24%';
        [3, 4, 5, 6].forEach((idx) => {
          if (headerEls[idx]) headerEls[idx].classList.add('smyk910-cell-shrink');
        });

        const rows = Array.from(tbl.querySelectorAll('tbody > tr:not(.smyk910-inline-expand-tr)'));
        rows.forEach((tr, rIdx) => {
          if (tr.__v910StudentCompacted) return;
          const tds = tr.children;
          if (!tds || tds.length < 7) return;
          tr.__v910StudentCompacted = true;
          tr.classList.add('smyk910-stu-compact-row');

          // Save original rich cell HTML for 1-click inline row expansion!
          const origCol0 = tds[0].innerHTML;
          const origCol1 = tds[1].innerHTML;
          const origCol2 = tds[2].innerHTML;
          const origCol5 = tds[5].innerHTML;
          const origCol6 = tds[6].innerHTML;

          // Extract key single-line fields cleanly
          const nameEl = tds[0].querySelector('strong');
          const stuName = nameEl ? nameEl.textContent.trim() : 'Student';
          const nameOnClick = nameEl ? nameEl.getAttribute('onclick') : '';
          const codeEl = tds[0].querySelector('code');
          const enrolId = codeEl ? codeEl.textContent.trim() : `ROW-${rIdx}`;

          const brStrong = tds[1].querySelector('strong');
          const fullBranch = brStrong ? brStrong.textContent.trim() : tds[1].textContent.trim();
          const ratingMatch = tds[1].textContent.match(/★\s*\d(?:\.\d)?/);
          const ratingTxt = ratingMatch ? ratingMatch[0] : '';

          const crStrong = tds[2].querySelector('strong');
          const fullCourse = crStrong ? crStrong.textContent.trim() : tds[2].textContent.trim();
          const daysMatch = tds[2].textContent.match(/\b\d+d\s*\/\s*\d+d\b|\+\d+d\s*Extra/gi);
          const daysBadge = daysMatch ? daysMatch.join(' · ') : '';

          // Build compact single-row icon strip from existing action buttons
          const origBtns = Array.from(tds[6].querySelectorAll('button'));
          const SVG960 = {
            p360: '<svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="7" r="3.2"/><path d="M4.2 16.5c1.1-2.8 3.3-4.2 5.8-4.2s4.7 1.4 5.8 4.2"/></svg>',
            rcpt: '<svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 2.8h10v14.4l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4V2.8z"/><path d="M7.5 7h5M7.5 10.5h5"/></svg>',
            wa:   '<svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 3a6.8 6.8 0 0 0-5.9 10.2L3.2 17l3.9-.9A6.8 6.8 0 1 0 10 3z"/><path d="M7.8 8.2c.4 1.6 2 3.1 3.6 3.6l1.2-.8"/></svg>',
            pay:  '<svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 4.5h8M6 8h8M6 4.5h3a3.5 3.5 0 0 1 0 7H6l5.5 4.8"/></svg>',
            cert: '<svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="7.5" r="4.2"/><path d="M7.8 11.2L6.8 17l3.2-1.8L13.2 17l-1-5.8"/></svg>',
            prom: '<svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><rect x="3.2" y="4.5" width="13.6" height="12.3" rx="2"/><path d="M6.5 2.8v3M13.5 2.8v3M3.2 8.5h13.6"/></svg>',
            xfer: '<svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h11l-2.8-2.8M16 13H5l2.8 2.8"/></svg>',
            note: '<svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 3.5h12v13H4z"/><path d="M7 7.5h6M7 11h6M7 14h3.5"/></svg>',
            fix:  '<svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><path d="M12.8 3.8l3.4 3.4-8.8 8.8H4v-3.4l8.8-8.8z"/></svg>',
            trn:  '<svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><path d="M2.5 7.5L10 4l7.5 3.5L10 11 2.5 7.5z"/><path d="M5.5 9.5v4c0 1.4 2 2.5 4.5 2.5s4.5-1.1 4.5-2.5v-4"/></svg>',
            qr:   '<svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><rect x="3.2" y="3.2" width="5.2" height="5.2"/><rect x="11.6" y="3.2" width="5.2" height="5.2"/><rect x="3.2" y="11.6" width="5.2" height="5.2"/><path d="M11.6 11.6h2.6v2.6h2.6v2.6h-5.2z"/></svg>'
          };
          const iconBtnsHtml = origBtns.map((b) => {
            const txt = (b.textContent || '').trim();
            const oc = b.getAttribute('onclick') || '';
            if (!oc) return '';
            let svg = SVG960.qr, lbl = 'Act', cls = 'pill960-slate', tip = txt;
            if (/360/i.test(txt)) { svg = SVG960.p360; lbl = '360°'; cls = 'pill960-blue'; tip = 'Open Student 360° Profile'; }
            else if (/receipt/i.test(txt)) { svg = SVG960.rcpt; lbl = 'Rcpt'; cls = 'pill960-indigo'; tip = 'View / Download Official Receipt'; }
            else if (/\bwa\b|whatsapp/i.test(txt)) { svg = SVG960.wa; lbl = 'WA'; cls = 'pill960-wa'; tip = 'Send WhatsApp Message'; }
            else if (/pay\s*due/i.test(txt)) { svg = SVG960.pay; lbl = 'Pay'; cls = 'pill960-emerald'; tip = 'Collect Due Fee'; }
            else if (/cert/i.test(txt)) { svg = SVG960.cert; lbl = 'Cert'; cls = 'pill960-amber'; tip = 'Request / View Standard Certificate'; }
            else if (/promise/i.test(txt)) { svg = SVG960.prom; lbl = 'Date'; cls = 'pill960-orange'; tip = 'Log Promise-to-Pay Date'; }
            else if (/transfer/i.test(txt)) { svg = SVG960.xfer; lbl = 'Xfer'; cls = 'pill960-rose'; tip = 'Branch / Batch Transfer'; }
            else if (/calls|notes|desk/i.test(txt)) { svg = SVG960.note; lbl = 'Notes'; cls = 'pill960-teal'; tip = 'Calls & Counselor/Due Notes'; }
            else if (/fix|corr/i.test(txt)) { svg = SVG960.fix; lbl = 'Edit'; cls = 'pill960-violet'; tip = 'Raise Data / Fee Correction'; }
            else if (/trainer|hire/i.test(txt)) { svg = SVG960.trn; lbl = 'Trainer'; cls = 'pill960-purple'; tip = 'Assign / Request Trainer'; }
            else if (/qr/i.test(txt)) { svg = SVG960.qr; lbl = 'QR'; cls = 'pill960-sky'; tip = 'Instant Amount-Locked Samyak UPI QR'; }
            return `<button type="button" class="smyk910-act-ico smyk960-act-pill ${cls}" title="${esc(tip)}" onclick="${esc(oc)}">${svg}<span class="smyk960-act-lbl">${lbl}</span></button>`;
          }).join('');

          // Render crisp single-line cells (~42px row height = 10-12 students visible at once!)
          tds[0].innerHTML = `
            <div style="display:flex;align-items:center;gap:6px;max-width:235px;">
              <button type="button" class="smyk910-row-exp-btn smyk910-act-ico ico-expand" style="width:20px !important;height:20px !important;min-width:20px !important;font-size:10px !important;" title="Expand full student details & labeled actions inline">▾</button>
              <strong class="smyk910-ellipsis-1" style="color:#0071e3;cursor:pointer;max-width:130px;" title="${esc(stuName)}" onclick="${esc(nameOnClick)}">${esc(stuName)}</strong>
              <code style="font-size:10.5px;background:#f1f5f9;padding:1px 5px;border-radius:5px;color:#334155;">${esc(enrolId)}</code>
            </div>`;

          tds[1].innerHTML = `
            <div style="display:flex;align-items:center;gap:5px;max-width:185px;" title="${esc(fullBranch)}">
              <span class="smyk910-ellipsis-1" style="font-weight:700;max-width:140px;">${esc(shortBranchName910(fullBranch))}</span>
              ${ratingTxt ? `<span style="font-size:10px;font-weight:800;background:#fef2f2;color:#b91c1c;padding:1px 5px;border-radius:999px;">${esc(ratingTxt)}</span>` : ''}
            </div>`;

          tds[2].innerHTML = `
            <div style="display:flex;align-items:center;gap:6px;max-width:270px;" title="${esc(fullCourse)}">
              <strong class="smyk910-ellipsis-1" style="max-width:205px;">${esc(fullCourse)}</strong>
              ${daysBadge ? `<span style="font-size:10px;font-weight:800;background:#f1f5f9;color:#334155;padding:1px 5px;border-radius:5px;">${esc(daysBadge)}</span>` : ''}
            </div>`;

          tds[3].classList.add('smyk910-cell-shrink');
          tds[4].classList.add('smyk910-cell-shrink');
          tds[5].classList.add('smyk910-cell-shrink');
          // Keep only primary phone button on single collapsed line
          const firstPhoneEl = tds[5].querySelector('button, strong');
          if (firstPhoneEl) {
            firstPhoneEl.style.padding = '2px 7px';
            firstPhoneEl.style.fontSize = '11px';
            tds[5].innerHTML = firstPhoneEl.outerHTML;
          }

          tds[6].classList.add('smyk910-cell-shrink');
          tds[6].innerHTML = `<div class="smyk910-icon-actions-strip">${iconBtnsHtml}<button type="button" class="smyk910-row-exp-btn smyk910-act-ico ico-expand" title="Expand whole row inline">▾</button></div>`;

          function toggleInlineExpand(ev) {
            if (ev) ev.stopPropagation();
            const existingNext = tr.nextElementSibling;
            if (existingNext && existingNext.classList.contains('smyk910-inline-expand-tr')) {
              existingNext.remove();
              expandedRowsSet910.delete(enrolId);
              tr.querySelectorAll('.smyk910-row-exp-btn').forEach((b) => { b.textContent = '▾'; });
              return;
            }
            const expTr = document.createElement('tr');
            expTr.className = 'smyk910-inline-expand-tr';
            const td = document.createElement('td');
            td.colSpan = tds.length;
            td.innerHTML = `
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;align-items:start;">
                <div><div style="font-size:10.5px;font-weight:900;color:#64748b;text-transform:uppercase;margin-bottom:3px;">Student & Counselor Attribution</div>${window.formatDdMmmYyyyV910(origCol0)}</div>
                <div><div style="font-size:10.5px;font-weight:900;color:#64748b;text-transform:uppercase;margin-bottom:3px;">Branch, Course, Batch & Duration</div>${origCol1}<div style="margin-top:4px;">${origCol2}</div></div>
                <div><div style="font-size:10.5px;font-weight:900;color:#64748b;text-transform:uppercase;margin-bottom:3px;">Contact & Labeled Quick Actions</div><div style="margin-bottom:6px;">${origCol5}</div>${window.formatDdMmmYyyyV910(origCol6)}</div>
              </div>`;
            expTr.appendChild(td);
            tr.parentNode.insertBefore(expTr, tr.nextSibling);
            expandedRowsSet910.add(enrolId);
            tr.querySelectorAll('.smyk910-row-exp-btn').forEach((b) => { b.textContent = '▴'; });
            normalizeDomDatesToDdMmmYyyyV910(expTr);
          }

          tr.querySelectorAll('.smyk910-row-exp-btn').forEach((b) => {
            b.onclick = toggleInlineExpand;
          });
          tr.style.cursor = 'pointer';
          tr.addEventListener('click', (ev) => {
            if (ev.target.closest('button, a, input, select, strong[onclick]')) return;
            toggleInlineExpand(ev);
          });
        });
      } else if (isSubmittedFormsTable) {
        // Submitted Forms table (image_7e944b.jpg): Shrink Checkbox, Date & ID, Type, Gross Amount; Expand Student/Subject & Horizontal Attribution!
        const headerEls = tbl.querySelectorAll('thead th');
        const hasCheckCol = headerEls.length >= 7;
        const idxDate = hasCheckCol ? 1 : 0;
        const idxType = hasCheckCol ? 2 : 1;
        const idxSubj = hasCheckCol ? 3 : 2;
        const idxBr = hasCheckCol ? 4 : 3;
        const idxPpl = hasCheckCol ? 5 : 4;
        const idxAmt = hasCheckCol ? 6 : 5;

        if (hasCheckCol && headerEls[0]) headerEls[0].classList.add('smyk910-cell-shrink');
        if (headerEls[idxDate]) headerEls[idxDate].classList.add('smyk910-cell-shrink');
        if (headerEls[idxType]) headerEls[idxType].classList.add('smyk910-cell-shrink');
        if (headerEls[idxSubj]) headerEls[idxSubj].style.width = '38%';
        if (headerEls[idxBr]) headerEls[idxBr].style.width = '16%';
        if (headerEls[idxPpl]) headerEls[idxPpl].style.width = '24%';
        if (headerEls[idxAmt]) headerEls[idxAmt].classList.add('smyk910-cell-shrink');

        Array.from(tbl.querySelectorAll('tbody > tr:not(.smyk910-inline-expand-tr)')).forEach((tr) => {
          if (tr.__v910FormsCompacted) return;
          const tds = tr.children;
          if (!tds || tds.length <= idxAmt) return;
          tr.__v910FormsCompacted = true;

          if (tds[idxDate]) tds[idxDate].classList.add('smyk910-cell-shrink');
          if (tds[idxType]) {
            tds[idxType].classList.add('smyk910-cell-shrink');
            const badge = tds[idxType].querySelector('span, div') || tds[idxType];
            const fullT = badge.textContent.trim();
            const shortT = shortFormTypeLabel910(fullT);
            if (shortT !== fullT) {
              badge.title = fullT;
              badge.textContent = shortT;
            }
          }
          const fullSubjHtml = tds[idxSubj] ? tds[idxSubj].innerHTML : '';
          if (tds[idxSubj] && (tds[idxSubj].textContent || '').length > 75) {
            tds[idxSubj].innerHTML = `<div class="smyk910-clamp-2" title="Click row to expand full subject">${fullSubjHtml}</div>`;
          }
          if (tds[idxBr]) {
            const fullB = tds[idxBr].textContent.trim();
            if (fullB.includes(' - ')) {
              tds[idxBr].title = fullB;
              tds[idxBr].innerHTML = `<span class="smyk910-ellipsis-1" style="max-width:165px;font-weight:700;">${esc(shortBranchName910(fullB))}</span>`;
            }
          }
          if (tds[idxPpl]) {
            // Make Filed / Calling / Counsel chips flow HORIZONTALLY side-by-side instead of 3 vertical rows!
            tds[idxPpl].innerHTML = `<div class="smyk910-horiz-chips">${tds[idxPpl].innerHTML}</div>`;
          }
          if (tds[idxAmt]) tds[idxAmt].classList.add('smyk910-cell-shrink');

          // Click anywhere on row to expand full subject/details inline!
          tr.style.cursor = 'pointer';
          tr.addEventListener('click', (ev) => {
            if (ev.target.closest('button, a, input, select')) return;
            const nxt = tr.nextElementSibling;
            if (nxt && nxt.classList.contains('smyk910-inline-expand-tr')) {
              nxt.remove();
              return;
            }
            const expTr = document.createElement('tr');
            expTr.className = 'smyk910-inline-expand-tr';
            const td = document.createElement('td');
            td.colSpan = tds.length;
            td.innerHTML = `<div style="font-size:12.5px;line-height:1.45;"><strong>Full Entry Details:</strong> ${window.formatDdMmmYyyyV910(fullSubjHtml)}</div>`;
            expTr.appendChild(td);
            tr.parentNode.insertBefore(expTr, tr.nextSibling);
          });
        });
      }
    });
  }

  // ==========================================================================
  // 6. TEAM CORRECTIONS "FILLED BY ME" PILL & DUE_RECEIPT COUNSELING-BY UI HIDE
  // ==========================================================================
  function enhanceCorrectionsAndFormsDomV910(stage) {
    // 1. Add 1-click "🙋 Filled By Me" quick-filter pill on Team Corrections bar
    const corrInput = document.getElementById('smyk760CorrQ');
    if (corrInput && corrInput.parentElement && !document.getElementById('smyk910FilledByMeBtn')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'smyk910FilledByMeBtn';
      btn.className = 'btn700 btn700-soft';
      btn.style.cssText = 'padding:6px 11px;font-size:12px;font-weight:800;white-space:nowrap;';
      btn.textContent = '🙋 Filled By Me';
      btn.onclick = () => {
        const em = getViewerEmail910();
        if (window.STATE && window.STATE.v760 && window.STATE.v760.corrFilter) {
          window.STATE.v760.corrFilter.q = em;
          window.STATE.v760.corrFilter.status = 'ALL';
          if (typeof window.renderActiveStage === 'function') window.renderActiveStage();
        }
      };
      corrInput.parentElement.insertBefore(btn, corrInput.nextSibling);
    }

    // 2. Hide redundant "Counseling By" field STRICTLY when activeFormId === 'DUE_RECEIPT' (NEVER hide on NEW_ADMISSION — fixes WISH-52..80!)
    const dueField = document.getElementById('smyk751Field_counselingBy');
    if (dueField) {
      const activeFormId999 = String((window.STATE && window.STATE.v751 && window.STATE.v751.activeFormId) || '').toUpperCase();
      const wrap = dueField.closest('.form751-field, .field-wrap, div');
      if (activeFormId999 === 'DUE_RECEIPT') {
        if (wrap) wrap.style.display = 'none';
      } else if (wrap && wrap.style.display === 'none') {
        wrap.style.display = '';
      }
    }

    // 3. Inject 160-Branch GBP Centralization & Write API Launch Card inside Reviews / GBP (DM tab)
    const activeTab = String((window.STATE && window.STATE.activeTab) || '').toUpperCase();
    if (activeTab === 'DM' && stage && !document.getElementById('smyk910GbpCentralBanner')) {
      const em = getViewerEmail910();
      if (['mmittal2000@gmail.com', 'afrojk200@gmail.com', 'dm@samyakinfotech.com', 'monikasain223@gmail.com', 'meghna@samyakinfotech.com'].includes(em)) {
        const card = document.createElement('div');
        card.id = 'smyk910GbpCentralBanner';
        card.style.cssText = 'background:linear-gradient(90deg,#eff6ff 0%,#ecfdf5 100%);border:1.5px solid #60a5fa;border-radius:14px;padding:10px 14px;margin-bottom:10px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;';
        card.innerHTML = `
          <div>
            <div style="font-size:13px;font-weight:900;color:#1e3a8a;">🌐 160-Branch Google Business Profile Centralization &amp; GBP Write API Command Center</div>
            <div style="font-size:11.8px;color:#334155;margin-top:2px;">Consolidate 48 owner Gmails → <strong>"Samyak Computer Classes Official"</strong> Location Group · GCP Write API Dossier · Vaishali Duplicate &amp; 6 Missing GMBs</div>
          </div>
          <div style="display:flex;gap:8px;align-items:center;">
            <button type="button" class="btn700 btn700-blue" style="padding:6px 12px;font-size:12px;" onclick="window.openGbp160CentralizationModalV910()">Open 4-Phase Rollout &amp; API Dossier</button>
          </div>`;
        stage.insertBefore(card, stage.firstChild);
      }
    }
  }

  // ==========================================================================
  // 7. RIGHT-BOTTOM LIVING MUSE ANIMATED CHARACTER ("BUDDY ✨")
  //    - Continuous Organic Mix: Blinking, Standing/Breathing, Dancing & Waving
  //    - Zero 4-Mode Buttons
  //    - Touch / Click -> Immediate Listening Mode (Live Mic + Voice Reply + Screen Spotlight)
  // ==========================================================================
  const MUSE_FEMALE_SVG_910 = `
    <svg width="66" height="78" viewBox="0 0 72 84" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <!-- Soft pastel floor shadow disc -->
      <ellipse cx="36" cy="79" rx="16" ry="3.4" fill="#0D9488" opacity="0.22"/>
      <!-- Pulsing sonic ring (visible in Listening Mode) -->
      <circle class="smyk911-listen-ring" cx="36" cy="24" r="19" stroke="#10B981" stroke-width="2.2" opacity="0"/>

      <g class="smyk911-buddy-whole">
        <!-- Standing & Dancing Legs + Shoes -->
        <g class="smyk911-buddy-leg-l">
          <path d="M31 56L29.5 73" stroke="#1E293B" stroke-width="3.6" stroke-linecap="round"/>
          <ellipse cx="28.5" cy="75" rx="4.4" ry="2.4" fill="#EC4899"/>
        </g>
        <g class="smyk911-buddy-leg-r">
          <path d="M41 56L42.5 73" stroke="#1E293B" stroke-width="3.6" stroke-linecap="round"/>
          <ellipse cx="43.5" cy="75" rx="4.4" ry="2.4" fill="#EC4899"/>
        </g>

        <!-- Left Arm (Grooves & Gestures) -->
        <g class="smyk911-buddy-arm-l">
          <path d="M25 40C19.5 43 16.5 47.5 15.5 52" stroke="#0D9488" stroke-width="4" stroke-linecap="round"/>
          <circle cx="15" cy="53" r="2.8" fill="#FDE6D8" stroke="#F472B6" stroke-width="0.9"/>
        </g>

        <!-- Torso / Cheerful Teal-Rose Mentor Outfit -->
        <g class="smyk911-buddy-torso">
          <path d="M25 38C25 35.5 29.8 34 36 34C42.2 34 47 35.5 47 38L50 58C42 60.5 30 60.5 22 58L25 38Z" fill="url(#buddyOutfit911)"/>
          <path d="M31 35.2L36 41L41 35.2" stroke="#FBCFE8" stroke-width="1.9" stroke-linecap="round"/>
          <!-- Sparkle badge on outfit -->
          <circle cx="40.8" cy="44.5" r="1.6" fill="#FDE047"/>
        </g>

        <!-- Right Arm (Waves, Dances & Leans to Ear in Listening Mode) -->
        <g class="smyk910-muse-wave smyk911-buddy-arm-r">
          <path d="M47 40C52.5 37.5 56 33.5 57.5 28.5" stroke="#0D9488" stroke-width="4" stroke-linecap="round"/>
          <circle cx="58" cy="27.5" r="2.9" fill="#FDE6D8" stroke="#F472B6" stroke-width="0.9"/>
        </g>

        <!-- Expressive Head, Hair, Blinking Eyes & Smile/Talk Mouth -->
        <g class="smyk911-buddy-head">
          <circle cx="36" cy="22" r="16" fill="url(#buddyGlow911)" opacity="0.5"/>
          <!-- Flowing hair back -->
          <path d="M21.5 23.5C21.5 12.2 27.5 7 36 7C44.5 7 50.5 12.2 50.5 23.5C50.5 30 48 34.5 44.5 36.2H27.5C24 34.5 21.5 30 21.5 23.5Z" fill="#312E81"/>
          <!-- Warm friendly face -->
          <circle cx="36" cy="21.8" r="10.4" fill="#FDE6D8"/>
          <!-- Stylish front hair bangs -->
          <path d="M25.6 20C26.5 13.2 30.8 10.4 36.5 10.8C41.8 11.1 45.4 14.1 46.3 19.4C43.2 16.3 39.8 15.1 36 15.1C31.8 15.1 28.4 16.7 25.6 20Z" fill="#312E81"/>
          <!-- Smart Mint/Rose Headset Mic Band -->
          <path d="M25 20.5C25 13.5 30 9.5 36 9.5C42 9.5 47 13.5 47 20.5" stroke="#14B8A6" stroke-width="1.8" stroke-linecap="round"/>
          <rect x="23.2" y="19.5" width="3.2" height="5.5" rx="1.6" fill="#EC4899"/>
          <rect x="45.6" y="19.5" width="3.2" height="5.5" rx="1.6" fill="#14B8A6"/>
          <!-- Subtle warm bindi -->
          <circle cx="36" cy="17.6" r="0.95" fill="#E11D48"/>
          <!-- Blinking Friendly Eyes -->
          <g class="smyk910-muse-eye">
            <ellipse cx="32" cy="21.4" rx="1.5" ry="1.75" fill="#1E293B"/>
            <circle cx="32.5" cy="20.8" r="0.55" fill="#FFFFFF"/>
            <ellipse cx="40" cy="21.4" rx="1.5" ry="1.75" fill="#1E293B"/>
            <circle cx="40.5" cy="20.8" r="0.55" fill="#FFFFFF"/>
          </g>
          <!-- Rosy Cheeks -->
          <circle cx="29.3" cy="24.4" r="1.55" fill="#F472B6" opacity="0.42"/>
          <circle cx="42.7" cy="24.4" r="1.55" fill="#F472B6" opacity="0.42"/>
          <!-- Joyful Smile Mouth (Idle & Listening) -->
          <path class="smyk911-mouth-smile" d="M32.2 25.7C33.6 27.6 38.4 27.6 39.8 25.7" stroke="#BE185D" stroke-width="1.8" stroke-linecap="round"/>
          <!-- Animated Talking Lip-Sync Mouth (Speaking Mode) -->
          <ellipse class="smyk911-mouth-talk" cx="36" cy="26.3" rx="2.6" ry="2.1" fill="#BE185D"/>
        </g>
      </g>

      <defs>
        <radialGradient id="buddyGlow911" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(36 22) scale(18)">
          <stop stop-color="#FBCFE8"/>
          <stop offset="1" stop-color="#99F6E4" stop-opacity="0.15"/>
        </radialGradient>
        <linearGradient id="buddyOutfit911" x1="24" y1="34" x2="48" y2="59" gradientUnits="userSpaceOnUse">
          <stop stop-color="#0D9488"/>
          <stop offset="1" stop-color="#0284C7"/>
        </linearGradient>
      </defs>
    </svg>`;

  const BUDDY_V911 = {
    state: 'idle', // 'idle' | 'listening' | 'speaking'
    poseIdx: 0,
    poses: ['stand', 'dance', 'wave', 'groove'],
    poseTimer: null,
    blinkTimer: null,
    recognition: null,
    voiceReplyOn: true,
    minimized: false
  };

  function setBuddyVisualStateV911(nextState, statusLabel) {
    BUDDY_V911.state = nextState;
    const launcher = document.getElementById('smyk910MuseBuddyLauncher');
    if (launcher) {
      launcher.setAttribute('data-state', nextState);
    }
    const subEl = document.getElementById('smyk911BuddySubStatus');
    if (subEl) {
      if (statusLabel) {
        subEl.innerHTML = statusLabel;
      } else if (nextState === 'listening') {
        subEl.innerHTML = `<span class="smyk911-eq-bars"><span></span><span></span><span></span><span></span><span></span></span> <span style="color:#047857;font-weight:900;">Listening…</span>`;
      } else if (nextState === 'speaking') {
        subEl.innerHTML = `<span style="color:#0369a1;font-weight:900;">🔊 Speaking…</span>`;
      } else {
        subEl.textContent = 'Tap to Speak';
      }
    }
    const hdrBadge = document.getElementById('smyk911PanelLiveBadge');
    if (hdrBadge) {
      if (nextState === 'listening') {
        hdrBadge.innerHTML = `<span class="smyk911-eq-bars"><span></span><span></span><span></span><span></span><span></span></span> <span style="color:#047857;">Listening Live — Speak Now</span>`;
      } else if (nextState === 'speaking') {
        hdrBadge.innerHTML = `<span style="color:#0284c7;">🔊 Buddy Speaking…</span>`;
      } else {
        hdrBadge.innerHTML = `<span style="color:#0f766e;">✨ Ready — Tap Mic or Type</span>`;
      }
    }
  }

  function startBuddyLifeChoreographyV911() {
    if (!BUDDY_V911.poseTimer) {
      BUDDY_V911.poseTimer = setInterval(() => {
        const launcher = document.getElementById('smyk910MuseBuddyLauncher');
        if (!launcher || BUDDY_V911.state !== 'idle') return;
        BUDDY_V911.poseIdx = (BUDDY_V911.poseIdx + 1) % BUDDY_V911.poses.length;
        launcher.setAttribute('data-pose', BUDDY_V911.poses[BUDDY_V911.poseIdx]);
      }, 3200);
    }
    if (!BUDDY_V911.blinkTimer) {
      const scheduleNextBlink = () => {
        const delay = 1900 + Math.floor(Math.random() * 2600);
        BUDDY_V911.blinkTimer = setTimeout(() => {
          const launcher = document.getElementById('smyk910MuseBuddyLauncher');
          if (launcher) {
            launcher.classList.add('is-blinking');
            setTimeout(() => {
              launcher.classList.remove('is-blinking');
              // Occasional natural double-blink!
              if (Math.random() < 0.36) {
                setTimeout(() => {
                  launcher.classList.add('is-blinking');
                  setTimeout(() => launcher.classList.remove('is-blinking'), 115);
                }, 140);
              }
            }, 125);
          }
          scheduleNextBlink();
        }, delay);
      };
      scheduleNextBlink();
    }
  }

  function stopBuddyRecognitionV911() {
    if (BUDDY_V911.recognition) {
      try {
        BUDDY_V911.recognition.onresult = null;
        BUDDY_V911.recognition.onend = null;
        BUDDY_V911.recognition.onerror = null;
        BUDDY_V911.recognition.stop();
      } catch (_e) {}
      BUDDY_V911.recognition = null;
    }
  }

  function speakBuddyReplyV911(text) {
    if (!BUDDY_V911.voiceReplyOn || !window.speechSynthesis || !text) {
      setBuddyVisualStateV911('idle');
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text));
      u.lang = 'en-IN';
      u.rate = 1.03;
      u.pitch = 1.08;
      setBuddyVisualStateV911('speaking');
      u.onend = () => setBuddyVisualStateV911('idle');
      u.onerror = () => setBuddyVisualStateV911('idle');
      window.speechSynthesis.speak(u);
    } catch (_e) {
      setBuddyVisualStateV911('idle');
    }
  }

  function mountRightBottomMuseSakhiV910() { const old910 = document.getElementById('smyk910MuseBuddyLauncher'); if (old910) old910.remove(); return; /* Replaced by v9.7.0 Stylized 3D Soft-Plushie Muse — Zero 2D Female Sakhi! */
    const oldL = document.getElementById('smyk900BuddyLauncher');
    if (oldL) oldL.style.display = 'none';
    if (document.getElementById('smyk910MuseBuddyLauncher')) return;

    const btn = document.createElement('div');
    btn.id = 'smyk910MuseBuddyLauncher';
    btn.setAttribute('role', 'button');
    btn.setAttribute('tabindex', '0');
    btn.setAttribute('data-state', 'idle');
    btn.setAttribute('data-pose', 'dance');
    btn.title = 'Buddy — Tap or Click to Speak! (Blinks, Dances & Guides You Live)';
    btn.innerHTML = `
      <button type="button" class="smyk911-buddy-min-btn" title="Minimize / Expand Buddy" onclick="window.toggleMinimizeBuddyV911(event)">–</button>
      <span class="smyk910-muse-avatar-wrap">
        <span class="smyk911-buddy-sparkles" aria-hidden="true">
          <span class="smyk911-sp sp1">✨</span>
          <span class="smyk911-sp sp2">♪</span>
          <span class="smyk911-sp sp3">✦</span>
        </span>
        ${MUSE_FEMALE_SVG_910}
      </span>
      <span style="display:flex;flex-direction:column;align-items:center;line-height:1.15;">
        <span style="font-size:12px;font-weight:900;color:#0f172a;">Buddy ✨</span>
        <span id="smyk911BuddySubStatus" style="font-size:9.8px;font-weight:800;color:#0f766e;">Tap to Speak</span>
      </span>`;

    btn.addEventListener('click', (ev) => {
      if (ev.target && ev.target.closest && ev.target.closest('.smyk911-buddy-min-btn')) return;
      if (BUDDY_V911.minimized) {
        window.toggleMinimizeBuddyV911(ev);
      }
      window.activateBuddyListeningModeV911();
    });
    btn.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        window.activateBuddyListeningModeV911();
      }
    });
    document.body.appendChild(btn);
    startBuddyLifeChoreographyV911();
  }

  window.toggleMinimizeBuddyV911 = function (ev) {
    if (ev) { ev.preventDefault(); ev.stopPropagation(); }
    BUDDY_V911.minimized = !BUDDY_V911.minimized;
    const launcher = document.getElementById('smyk910MuseBuddyLauncher');
    if (launcher) {
      launcher.setAttribute('data-minimized', BUDDY_V911.minimized ? '1' : '0');
      const mb = launcher.querySelector('.smyk911-buddy-min-btn');
      if (mb) mb.textContent = BUDDY_V911.minimized ? '+' : '–';
    }
  };

  window.closeBuddyPanelV911 = function () {
    stopBuddyRecognitionV911();
    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (_e) {}
    }
    const panel = document.getElementById('smyk910MuseBuddyPanel');
    if (panel) panel.remove();
    setBuddyVisualStateV911('idle');
  };

  window.toggleBuddyVoiceMuteV911 = function () {
    BUDDY_V911.voiceReplyOn = !BUDDY_V911.voiceReplyOn;
    const b = document.getElementById('smyk911BuddyMuteBtn');
    if (b) b.textContent = BUDDY_V911.voiceReplyOn ? '🔊' : '🔇';
    if (!BUDDY_V911.voiceReplyOn && window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (_e) {}
      if (BUDDY_V911.state === 'speaking') setBuddyVisualStateV911('idle');
    }
  };

  function ensureBuddyBubbleDomV911() {
    let panel = document.getElementById('smyk910MuseBuddyPanel');
    if (panel) return panel;

    panel = document.createElement('div');
    panel.id = 'smyk910MuseBuddyPanel';
    panel.innerHTML = `
      <div style="background:linear-gradient(135deg,#ecfdf5 0%,#fdf2f8 52%,#eff6ff 100%);padding:10px 13px;border-bottom:1px solid #ccfbf1;display:flex;align-items:center;justify-content:space-between;gap:8px;">
        <div style="display:flex;flex-direction:column;gap:2px;">
          <div style="font-size:13.5px;font-weight:900;color:#0f172a;">Samyak Buddy ✨</div>
          <div id="smyk911PanelLiveBadge" style="font-size:11px;font-weight:800;display:flex;align-items:center;gap:6px;">
            <span class="smyk911-eq-bars"><span></span><span></span><span></span><span></span><span></span></span>
            <span style="color:#047857;">Listening Live — Speak Now</span>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:5px;">
          <button type="button" id="smyk911BuddyMicBtn" onclick="window.startBuddySpeechCaptureV911(true)" title="Toggle Live Mic Listening" style="border:1px solid #10b981;background:#ffffff;padding:4px 9px;border-radius:999px;font-size:12px;font-weight:900;color:#047857;cursor:pointer;">🎙️ Mic</button>
          <button type="button" id="smyk911BuddyMuteBtn" onclick="window.toggleBuddyVoiceMuteV911()" title="Toggle Spoken Voice Reply" style="border:1px solid #cbd5e1;background:#ffffff;width:28px;height:28px;border-radius:50%;font-size:12px;cursor:pointer;">${BUDDY_V911.voiceReplyOn ? '🔊' : '🔇'}</button>
          <button type="button" onclick="window.closeBuddyPanelV911()" title="Close Buddy (Esc)" style="border:none;background:#fee2e2;color:#b91c1c;width:28px;height:28px;border-radius:50%;font-weight:900;cursor:pointer;">✕</button>
        </div>
      </div>

      <div id="smyk910SakhiAnswer" style="padding:12px 13px;overflow-y:auto;max-height:255px;display:flex;flex-direction:column;gap:8px;font-size:12.2px;color:#0f172a;line-height:1.45;background:#f8fafc;">
        <div style="background:#ffffff;border:1px solid #ccfbf1;padding:9px 11px;border-radius:13px;font-weight:700;color:#0f172a;">
          👋 Hi! I'm <strong>Buddy</strong> — always here cheering for you! Speak right now (or type below) about any portal screen, QR Certificates, 0% No-Cost EMI, Split Receipts, or say <em>"give me a quick calm boost"</em> ✨
        </div>
        <div style="display:flex;gap:5px;flex-wrap:wrap;">
          <button type="button" onclick="window.askMuseSakhiQuestionV910('How to issue QR Certificate?')" style="padding:4px 9px;border-radius:999px;border:1px solid #99f6e4;background:#ffffff;font-size:10.8px;font-weight:800;color:#0f766e;cursor:pointer;">📜 Certificate QR</button>
          <button type="button" onclick="window.askMuseSakhiQuestionV910('0% NBFC EMI partners & combos')" style="padding:4px 9px;border-radius:999px;border:1px solid #99f6e4;background:#ffffff;font-size:10.8px;font-weight:800;color:#0f766e;cursor:pointer;">💳 0% No-Cost EMI</button>
          <button type="button" onclick="window.askMuseSakhiQuestionV910('Give me a 30s calm & energy boost')" style="padding:4px 9px;border-radius:999px;border:1px solid #fbcfe8;background:#fdf2f8;font-size:10.8px;font-weight:800;color:#9d174d;cursor:pointer;">🌿 Calm &amp; Energy Boost</button>
        </div>
      </div>

      <div style="padding:9px 11px;background:#ffffff;border-top:1px solid #e2e8f0;display:flex;gap:6px;align-items:center;">
        <input id="smyk910SakhiInput" type="text" placeholder="Listening… speak or type to Buddy..." style="flex:1;padding:8px 10px;border-radius:11px;border:1.5px solid #99f6e4;font-size:12.3px;font-weight:700;outline:none;" onkeydown="if(event.key==='Enter')window.askMuseSakhiQuestionV910()" />
        <button type="button" class="btn700 btn700-emerald" style="padding:8px 13px;font-size:12px;" onclick="window.askMuseSakhiQuestionV910()">Send</button>
      </div>`;
    document.body.appendChild(panel);
    return panel;
  }

  window.startBuddySpeechCaptureV911 = function (toggleIfListening) {
    if (BUDDY_V911.state === 'listening' && toggleIfListening) {
      stopBuddyRecognitionV911();
      setBuddyVisualStateV911('idle');
      return;
    }
    stopBuddyRecognitionV911();
    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (_e) {}
    }

    const inp = document.getElementById('smyk910SakhiInput');
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    setBuddyVisualStateV911('listening');

    if (!SR) {
      // Graceful fallback when browser lacks Web Speech API: keep attentive Listening Halo while focusing input
      if (inp) {
        inp.placeholder = 'Mic API unavailable in browser — type to Buddy & hear voice reply!';
        inp.focus();
      }
      return;
    }

    try {
      const rec = new SR();
      BUDDY_V911.recognition = rec;
      rec.lang = 'en-IN';
      rec.continuous = false;
      rec.interimResults = true;

      let finalTranscript = '';
      rec.onresult = (ev) => {
        let interim = '';
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const piece = ev.results[i][0].transcript;
          if (ev.results[i].isFinal) finalTranscript += piece + ' ';
          else interim += piece;
        }
        const liveText = (finalTranscript + interim).trim();
        if (inp && liveText) inp.value = liveText;
      };
      rec.onerror = () => {
        BUDDY_V911.recognition = null;
        if (BUDDY_V911.state === 'listening') setBuddyVisualStateV911('idle');
        if (inp) inp.focus();
      };
      rec.onend = () => {
        BUDDY_V911.recognition = null;
        const spoken = (finalTranscript || (inp && inp.value) || '').trim();
        if (spoken) {
          window.askMuseSakhiQuestionV910(spoken);
        } else if (BUDDY_V911.state === 'listening') {
          setBuddyVisualStateV911('idle');
        }
      };
      rec.start();
    } catch (_e) {
      BUDDY_V911.recognition = null;
      if (inp) inp.focus();
    }
  };

  // Touching or clicking Buddy opens her unified bubble & immediately activates Listening Mode!
  window.activateBuddyListeningModeV911 = function () {
    const existing = document.getElementById('smyk910MuseBuddyPanel');
    if (existing && BUDDY_V911.state === 'listening') {
      // Second tap while actively listening closes cleanly back to happy dance
      window.closeBuddyPanelV911();
      return;
    }
    ensureBuddyBubbleDomV911();
    const inp = document.getElementById('smyk910SakhiInput');
    if (inp) inp.focus();
    window.startBuddySpeechCaptureV911(false);
  };

  // Backward-compatible alias so any legacy trigger opens Buddy in Listening Mode
  window.toggleMuseSakhiPanelV910 = function () {
    window.activateBuddyListeningModeV911();
  };

  window.askMuseSakhiQuestionV910 = async function (optPreText) {
    ensureBuddyBubbleDomV911();
    stopBuddyRecognitionV911();
    const inp = document.getElementById('smyk910SakhiInput');
    const out = document.getElementById('smyk910SakhiAnswer');
    if (!out) return;
    const q = String(optPreText != null ? optPreText : (inp ? inp.value : '')).trim();
    if (!q) return;
    if (inp) inp.value = '';

    out.insertAdjacentHTML('beforeend', `<div style="align-self:flex-end;background:linear-gradient(135deg,#0d9488,#0284c7);color:#ffffff;padding:7px 11px;border-radius:13px 13px 3px 13px;max-width:86%;font-weight:700;">${esc(q)}</div>`);
    out.scrollTop = out.scrollHeight;
    setBuddyVisualStateV911('speaking', '<span style="color:#0284c7;font-weight:900;">✨ Thinking…</span>');

    try {
      const isWellbeingBoost = /(calm|peace|breath|tired|stress|overwhelm|relax|energy|motivat|boost|happy|smile)/i.test(q);
      if (isWellbeingBoost) {
        const modePick = /energy|motivat|boost/i.test(q) ? 'ENERGY' : (/happy|smile/i.test(q) ? 'HAPPINESS' : 'PEACE');
        const rB = await fetch(`/api/v91/muse-buddy/inspire?mode=${modePick}`, { credentials: 'same-origin' });
        const dB = await rB.json();
        const card = (dB && dB.card) || {
          title: '30-Second Calm & Energy Reset',
          mantra: 'Breathe in calm for 4s… hold softly for 4s… exhale tension for 6s.',
          message: 'Your warm voice and steady energy make every student feel confident. Reset fresh — you are doing awesome!'
        };
        const spoken = `${card.title}. ${card.mantra} ${card.message}`;
        out.insertAdjacentHTML('beforeend', `
          <div style="background:linear-gradient(135deg,#fdf2f8,#ecfdf5);border:1px solid #99f6e4;padding:10px 12px;border-radius:13px 13px 13px 3px;">
            <div style="font-weight:900;color:#0f766e;">🌿 ${esc(card.title)}</div>
            <div style="font-weight:800;color:#9d174d;margin:3px 0;">"${esc(card.mantra)}"</div>
            <div style="color:#1e293b;">${esc(card.message)}</div>
          </div>`);
        out.scrollTop = out.scrollHeight;
        speakBuddyReplyV911(spoken);
        return;
      }

      const activeTab = (window.STATE && window.STATE.activeTab) || 'HOME';
      const [rAsk, rNav] = await Promise.all([
        fetch('/api/v90/buddy/ask', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: getViewerEmail910(), message: q, activeTab })
        }).then((r) => r.json()).catch(() => ({})),
        fetch('/api/v90/video-guide/ask-and-show', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question: q, activeTab })
        }).then((r) => r.json()).catch(() => ({}))
      ]);

      const replyText = (rAsk && rAsk.reply) || (rNav && rNav.spokenAnswer) || 'I am right here to guide you across Samyak One Portal!';
      const censored = Boolean(rAsk && rAsk.censored);
      const show = (!censored && ((rAsk && rAsk.showWhere) || (rNav && rNav.targetTab ? rNav : null))) || null;

      out.insertAdjacentHTML('beforeend', `
        <div style="background:${censored ? '#fef2f2' : '#ffffff'};border:1px solid ${censored ? '#fca5a5' : '#bae6fd'};padding:9px 11px;border-radius:13px 13px 13px 3px;">
          <div style="font-weight:700;color:#0f172a;">${esc(replyText)}</div>
          ${show && show.targetTab ? `<button type="button" onclick="window.closeBuddyPanelV911();if(window.__jumpAndSpotlightRealScreen900)window.__jumpAndSpotlightRealScreen900('${esc(show.targetTab)}','${esc(show.targetSubTab || '')}','${esc(show.domSpotlightSelector || '')}','${esc(show.wherePath || show.targetTab)}');else if(window.navV700)window.navV700('${esc(show.targetTab)}');" style="margin-top:7px;padding:5px 10px;border-radius:8px;border:none;background:#0284c7;color:#ffffff;font-size:11.2px;font-weight:900;cursor:pointer;">👉 Show Me on Screen: ${esc(show.wherePath || show.targetTab)}</button>` : ''}
        </div>`);
      out.scrollTop = out.scrollHeight;
      speakBuddyReplyV911(replyText);
    } catch (_e) {
      out.insertAdjacentHTML('beforeend', `<div style="background:#fff1f2;padding:8px 10px;border-radius:10px;color:#9f1239;font-weight:700;">Buddy couldn't reach the server right now — try again in a moment!</div>`);
      setBuddyVisualStateV911('idle');
    }
  };

  // Global Escape & outside-click safety for Buddy bubble AND Video Guide modal
  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      if (document.getElementById('smyk900VideoStudioModal') && window.closeVideoStudioV900) {
        window.closeVideoStudioV900(ev);
      } else if (document.getElementById('smyk910MuseBuddyPanel')) {
        window.closeBuddyPanelV911();
      }
    }
  });
  document.addEventListener('mousedown', (ev) => {
    const panel = document.getElementById('smyk910MuseBuddyPanel');
    const launcher = document.getElementById('smyk910MuseBuddyLauncher');
    if (panel && !panel.contains(ev.target) && (!launcher || !launcher.contains(ev.target))) {
      window.closeBuddyPanelV911();
    }
  });

  // ==========================================================================
  // 8. AMBIENT COUNSELOR MIC SHADOW-LEARNING MODAL (👂 Learn) & GBP 160 MODAL
  // ==========================================================================
  let ambientRec910 = null;
  window.openAmbientCounselorMicModalV910 = async function () {
    let st = { distilledCounselorPlaybook: [], fastTurnVadSilenceMs: 260, learnedShadowSessionsCount: 0 };
    try {
      const r = await fetch('/api/v91/voice-ai/ambient-counselor-mic/status', { credentials: 'same-origin' });
      st = await r.json();
    } catch (_e) {}

    let modal = document.getElementById('smyk910AmbientMicModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'smyk910AmbientMicModal';
      modal.style.cssText = 'position:fixed;inset:0;z-index:100100;background:rgba(15,23,42,0.6);display:flex;align-items:center;justify-content:center;padding:14px;';
      document.body.appendChild(modal);
    }
    modal.innerHTML = `
      <div style="background:#ffffff;border-radius:20px;max-width:780px;width:100%;max-height:88vh;overflow-y:auto;padding:18px 20px;box-shadow:0 28px 70px rgba(15,23,42,0.35);">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;border-bottom:1px solid #e2e8f0;padding-bottom:10px;">
          <div>
            <div style="font-size:16px;font-weight:900;color:#0f172a;">👂 Counselor Ambient Mic Co-Learning &amp; Fast Voice AI (${st.fastTurnVadSilenceMs || 260}ms Zero-Pause)</div>
            <div style="font-size:12px;color:#475569;">Keep mic ON during New Leads &amp; Brand-Owned counseling calls so Voice AI learns your natural Hinglish flow!</div>
          </div>
          <button type="button" onclick="document.getElementById('smyk910AmbientMicModal').remove()" style="border:none;background:#f1f5f9;width:30px;height:30px;border-radius:50%;font-weight:900;cursor:pointer;">✕</button>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin:12px 0;">
          <span style="background:#dcfce7;color:#166534;padding:4px 10px;border-radius:999px;font-size:11.5px;font-weight:800;">✓ Zero First-Call Fee Quote Locked</span>
          <span style="background:#eff6ff;color:#1e40af;padding:4px 10px;border-radius:999px;font-size:11.5px;font-weight:800;">✓ 0% No-Cost EMI (Zero Extra Charges)</span>
          <span style="background:#fef3c7;color:#92400e;padding:4px 10px;border-radius:999px;font-size:11.5px;font-weight:800;">⚡ ${st.fastTurnVadSilenceMs || 260}ms Fast Turn-Taking</span>
        </div>
        <div style="background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:14px;padding:12px;margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
            <strong style="font-size:13px;color:#0f172a;">🎙️ Live Desk / Call Shadow-Mic Listener</strong>
            <button type="button" id="smyk910MicToggleBtn" class="btn700 btn700-emerald" style="padding:6px 14px;font-size:12px;" onclick="window.toggleLiveCounselorShadowMicV910()">● Start Ambient Mic Learning</button>
          </div>
          <textarea id="smyk910ShadowTranscriptBox" rows="3" placeholder="Live counselor speech appears here automatically (or paste a winning Meritto call snippet to train Voice AI)..." style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:10px;border:1px solid #cbd5e1;font-size:12.5px;"></textarea>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;">
            <span id="smyk910ShadowStatusMsg" style="font-size:11.8px;color:#475569;font-weight:700;">Learned Sessions in Vault: ${st.learnedShadowSessionsCount || 0}</span>
            <button type="button" class="btn700 btn700-blue" style="padding:6px 14px;font-size:12px;" onclick="window.submitCounselorShadowSnippetV910()">Save &amp; Train Voice AI Now</button>
          </div>
        </div>
        <div style="font-size:12.5px;font-weight:900;color:#1e293b;margin-bottom:6px;">🏆 Active Counselor-Level Playbook Distilled from Meritto &amp; Star Counselors:</div>
        ${(st.distilledCounselorPlaybook || []).map((p) => `
          <div style="border:1px solid #e2e8f0;border-left:4px solid #7c3aed;border-radius:10px;padding:8px 11px;margin-bottom:7px;">
            <div style="font-size:11.5px;font-weight:900;color:#5b21b6;">${esc(p.trigger)} <span style="color:#64748b;font-weight:700;">· ${esc(p.source)}</span></div>
            <div style="font-size:12px;color:#0f172a;margin-top:3px;">"${esc(p.naturalHinglishResponse)}"</div>
          </div>
        `).join('')}
      </div>`;
  };

  let ambientUserRecording910 = false;
  let ambientUserStopped910 = false;
  let ambientRestartTimer910 = null;
  let ambientCommitted910 = '';
  let ambientSessionFinal910 = '';

  function stopAmbientShadowMic910() {
    ambientUserStopped910 = true;
    ambientUserRecording910 = false;
    if (ambientRestartTimer910) { clearTimeout(ambientRestartTimer910); ambientRestartTimer910 = null; }
    if (ambientSessionFinal910) {
      ambientCommitted910 = [ambientCommitted910, ambientSessionFinal910].filter(Boolean).join(' ').trim();
      ambientSessionFinal910 = '';
    }
    const r = ambientRec910;
    ambientRec910 = null;
    if (r) { try { r.onresult = null; r.onerror = null; r.onend = null; r.stop(); } catch (_e) {} }
    const btn = document.getElementById('smyk910MicToggleBtn');
    if (btn) btn.textContent = '● Start Ambient Mic Learning';
  }

  function startAmbientShadowSession910() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const box = document.getElementById('smyk910ShadowTranscriptBox');
    if (!SR || !ambientUserRecording910 || ambientUserStopped910 || !box || !box.isConnected) {
      stopAmbientShadowMic910();
      return;
    }
    const rec = new SR();
    ambientRec910 = rec;
    ambientSessionFinal910 = '';
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = 'en-IN';
    rec.onresult = (ev) => {
      if (ambientRec910 !== rec || !ambientUserRecording910 || ambientUserStopped910) return;
      let sf = '';
      let si = '';
      for (let i = 0; i < ev.results.length; i++) {
        const piece = String((ev.results[i][0] && ev.results[i][0].transcript) || '').trim();
        if (!piece) continue;
        if (ev.results[i].isFinal) sf = sf ? (sf + ' ' + piece) : piece;
        else si = si ? (si + ' ' + piece) : piece;
      }
      ambientSessionFinal910 = sf;
      const liveBox = document.getElementById('smyk910ShadowTranscriptBox');
      const combined = [ambientCommitted910, sf, si].filter(Boolean).join(' ').trim();
      if (liveBox && combined) liveBox.value = combined;
    };
    rec.onerror = (ev) => {
      if (ambientRec910 !== rec) return;
      const code = String((ev && ev.error) || '').toLowerCase();
      if (code === 'not-allowed' || code === 'service-not-allowed' || code === 'audio-capture') {
        stopAmbientShadowMic910();
        return;
      }
      if (ambientSessionFinal910) {
        ambientCommitted910 = [ambientCommitted910, ambientSessionFinal910].filter(Boolean).join(' ').trim();
        ambientSessionFinal910 = '';
      }
      ambientRec910 = null;
      if (ambientUserRecording910 && !ambientUserStopped910 && !ambientRestartTimer910) {
        ambientRestartTimer910 = setTimeout(() => { ambientRestartTimer910 = null; startAmbientShadowSession910(); }, 150);
      }
    };
    rec.onend = () => {
      if (ambientRec910 && ambientRec910 !== rec) return;
      if (ambientSessionFinal910) {
        ambientCommitted910 = [ambientCommitted910, ambientSessionFinal910].filter(Boolean).join(' ').trim();
        ambientSessionFinal910 = '';
      }
      const liveBox = document.getElementById('smyk910ShadowTranscriptBox');
      if (liveBox && ambientCommitted910) liveBox.value = ambientCommitted910;
      ambientRec910 = null;
      if (ambientUserRecording910 && !ambientUserStopped910 && liveBox && liveBox.isConnected) {
        if (!ambientRestartTimer910) {
          ambientRestartTimer910 = setTimeout(() => { ambientRestartTimer910 = null; startAmbientShadowSession910(); }, 150);
        }
        return;
      }
      stopAmbientShadowMic910();
    };
    try { rec.start(); } catch (_e) { stopAmbientShadowMic910(); }
  }

  window.toggleLiveCounselorShadowMicV910 = function () {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const btn = document.getElementById('smyk910MicToggleBtn');
    const box = document.getElementById('smyk910ShadowTranscriptBox');
    const msg = document.getElementById('smyk910ShadowStatusMsg');
    if (ambientUserRecording910) {
      stopAmbientShadowMic910();
      return;
    }
    if (!SR) {
      if (msg) msg.textContent = 'Browser speech API unavailable — paste or type call snippet directly above!';
      return;
    }
    ambientUserStopped910 = false;
    ambientUserRecording910 = true;
    ambientCommitted910 = String((box && box.value) || '').trim();
    ambientSessionFinal910 = '';
    if (btn) btn.textContent = '⏹ Stop Recording';
    if (msg) msg.textContent = 'Mic ON (Hinglish) — learning natural counselor flow continuously...';
    startAmbientShadowSession910();
  };

  window.submitCounselorShadowSnippetV910 = async function () {
    const box = document.getElementById('smyk910ShadowTranscriptBox');
    const msg = document.getElementById('smyk910ShadowStatusMsg');
    if (!box || !box.value.trim()) return;
    const r = await fetch('/api/v91/voice-ai/ambient-counselor-mic/ingest', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: getViewerEmail910(), transcript: box.value.trim() })
    });
    const d = await r.json();
    if (msg && d.session) {
      msg.textContent = `Score ${d.session.qualityScore}/100 · ${d.session.coachingTip}`;
    }
  };

  window.openGbp160CentralizationModalV910 = async function () {
    const r = await fetch(`/api/v91/gbp/centralization-plan?email=${encodeURIComponent(getViewerEmail910())}`, { credentials: 'same-origin' });
    const d = await r.json();
    if (!d || !d.ok) return;
    let modal = document.getElementById('smyk910GbpModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'smyk910GbpModal';
      modal.style.cssText = 'position:fixed;inset:0;z-index:100105;background:rgba(15,23,42,0.62);display:flex;align-items:center;justify-content:center;padding:14px;';
      document.body.appendChild(modal);
    }
    const api = d.status.writeApiApplication;
    modal.innerHTML = `
      <div style="background:#ffffff;border-radius:20px;max-width:820px;width:100%;max-height:88vh;overflow-y:auto;padding:18px 20px;box-shadow:0 28px 70px rgba(15,23,42,0.35);">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #e2e8f0;padding-bottom:10px;">
          <div>
            <div style="font-size:16px;font-weight:900;color:#1e3a8a;">🌐 160-Branch GBP Centralization &amp; Google Write API Dossier</div>
            <div style="font-size:12px;color:#475569;">Target Location Group: <strong>${esc(d.status.officialGroupName)}</strong> · ${d.status.totalAuditedProfiles} Profiles across ${d.status.scatteredOwnerGmailsCount} Owner Gmails</div>
          </div>
          <button type="button" onclick="document.getElementById('smyk910GbpModal').remove()" style="border:none;background:#f1f5f9;width:30px;height:30px;border-radius:50%;font-weight:900;cursor:pointer;">✕</button>
        </div>
        <div style="margin:12px 0;padding:11px 13px;background:#eff6ff;border:1px solid #93c5fd;border-radius:12px;">
          <div style="font-size:12.5px;font-weight:900;color:#1e40af;margin-bottom:4px;">📋 Ready-to-Paste Google Business Profile Write API Justification (Project: ${esc(api.gcpProjectId)} / #${esc(api.gcpProjectNumber)})</div>
          <div style="font-size:12px;color:#0f172a;background:#fff;padding:8px 10px;border-radius:8px;border:1px solid #cbd5e1;">${esc(api.readyToPasteUseCaseJustification)}</div>
          <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;">
            <a href="${esc(d.trackerSheetUrl)}" target="_blank" rel="noopener" class="btn700 btn700-emerald" style="padding:6px 12px;font-size:12px;text-decoration:none;">📊 Open Live 160-Branch GBP Master Tracker Sheet</a>
            <a href="${esc(api.googleApprovalFormUrl)}" target="_blank" rel="noopener" class="btn700 btn700-blue" style="padding:6px 12px;font-size:12px;text-decoration:none;">🔑 Open Google GBP API Quota Form</a>
          </div>
        </div>
        ${(d.rolloutPhases || []).map((p) => `
          <div style="border:1px solid #e2e8f0;border-radius:12px;padding:10px 12px;margin-bottom:8px;">
            <div style="font-size:12.8px;font-weight:900;color:#0f172a;">Phase ${p.phase}: ${esc(p.title)} <span style="font-size:11px;color:#0369a1;">(${esc(p.owner)})</span></div>
            <ul style="margin:5px 0 0 18px;padding:0;font-size:12px;color:#334155;line-height:1.45;">
              ${(p.steps || []).map((s) => `<li>${esc(s)}</li>`).join('')}
            </ul>
          </div>
        `).join('')}
      </div>`;
  };


  // ==========================================================================
  // 10. SAMYAK v9.2.0 — MULTI-ROW SPREADSHEET BULK EDIT, 1-CLICK MULTI-COLUMN
  //     SORT, CHECKBOX BULK APPLY & OPEN-ALL-PROFILES ENGINE
  //     (Audit Team Desk, Due Team Desk, Counselor Desk, Feedback Desk & Students Grid Edit)
  // ==========================================================================
  window.__smyk920DeskState = window.__smyk920DeskState || {
    sortByDesk: { AUDIT: 'NEWEST', DUE: 'DUE_DESC', COUNSELOR: 'DUE_DESC', FEEDBACK: 'NEWEST' },
    pageSizeByDesk: { AUDIT: 50, DUE: 50, COUNSELOR: 50, FEEDBACK: 50 },
    bulkAllProfilesOpen: false,
    openAuditorPowerEids: new Set(),
    selectedEids: new Set(),
    dirtyByEid: {},
    lastCheckedIdx: -1,
    currentDesk: 'COUNSELOR',
    currentSubTab: 'COUNSELOR_DESK',
    currentRowsByEid: {}
  };

  function toast920(msg, isErr) {
    if (typeof window.showToastV700 === 'function') return window.showToastV700(msg, isErr ? 'warn' : 'ok');
    let t = document.getElementById('smyk920ToastBanner');
    if (!t) {
      t = document.createElement('div');
      t.id = 'smyk920ToastBanner';
      t.style.cssText = 'position:fixed;bottom:22px;left:50%;transform:translateX(-50%);z-index:2147483645;padding:10px 18px;border-radius:999px;font-size:13px;font-weight:800;color:#fff;box-shadow:0 12px 30px rgba(15,23,42,0.3);transition:opacity 0.2s;pointer-events:none;';
      document.body.appendChild(t);
    }
    t.style.background = isErr ? '#dc2626' : '#059669';
    t.textContent = msg;
    t.style.opacity = '1';
    clearTimeout(t.__hideTimer);
    t.__hideTimer = setTimeout(() => { t.style.opacity = '0'; }, 3600);
  }

  function inr920(n) {
    return '₹' + Math.round(Number(n || 0)).toLocaleString('en-IN');
  }

  async function apiGet920(url) {
    const em = encodeURIComponent(getViewerEmail910());
    const sep = url.includes('?') ? '&' : '?';
    const r = await fetch(`${url}${sep}email=${em}`, { credentials: 'same-origin' });
    return r.json();
  }

  async function apiPost920(url, payload) {
    const body = Object.assign({ email: getViewerEmail910() }, payload || {});
    const r = await fetch(url, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    return r.json();
  }

  function collectDeskRowPatchFromDomV920(desk, eid) {
    const val = (id) => {
      const el = document.getElementById(id);
      return el ? String(el.value == null ? '' : el.value).trim() : undefined;
    };
    const cmt = val(`smyk800Cmt_${eid}`);
    const fup = val(`smyk800Fup_${eid}`);
    const item = { enrolmentId: eid, desk, updates: {} };

    if (desk === 'AUDIT') {
      const aStat = val(`smyk800AStat_${eid}`);
      const fac1 = val(`smyk800AFac1_${eid}`);
      if (aStat !== undefined) item.updates.auditStatus = aStat || 'Verified OK';
      if (cmt !== undefined) item.updates.importantNotes = cmt;
      if (fac1 !== undefined && fac1 !== '') item.updates.faculty = fac1;
      const apRow = document.getElementById(`smyk920ApRow_${eid}`);
      if (apRow && apRow.getAttribute('data-ap-touched') === '1') {
        const nm = val(`smyk800ApName_${eid}`);
        const em = val(`smyk800ApEmail_${eid}`);
        const f2 = val(`smyk800ApFac2_${eid}`);
        const cr = val(`smyk800ApCourse_${eid}`);
        const sl = val(`smyk800ApSlot_${eid}`);
        if (nm) item.updates.studentName = nm;
        if (em) item.updates.studentEmail = em;
        if (f2 !== undefined && f2 !== '') item.updates.faculty2 = f2;
        if (cr) item.updates.course = cr;
        if (sl !== undefined && sl !== '') item.updates.batchSlot = sl;
      }
    } else if (desk === 'DUE') {
      const dConf = val(`smyk800DConf_${eid}`);
      if (dConf !== undefined) item.updates.expertConf = dConf;
      if (fup !== undefined) item.updates.followUpDate = fup;
      if (cmt !== undefined) item.updates.dueComments = cmt;
    } else if (desk === 'COUNSELOR') {
      const pct = val(`smyk800Pct_${eid}`);
      const bk = val(`smyk800Book_${eid}`);
      const cConf = val(`smyk800CConf_${eid}`);
      if (pct !== undefined) item.updates.pctCourse = pct;
      if (bk !== undefined) item.updates.bookGiven = bk;
      if (cConf !== undefined) item.updates.counselorConf = cConf;
      if (fup !== undefined) item.updates.followUpDate = fup;
      if (cmt !== undefined) {
        item.updates.dueComments = cmt;
        item.updates.comments = cmt;
      }
    } else if (desk === 'FEEDBACK') {
      const cls = val(`smyk800FbCls_${eid}`);
      const ovr = val(`smyk800FbOvr_${eid}`);
      if (cls !== undefined) item.updates.classStatus = cls;
      if (ovr !== undefined) item.updates.overallFb = ovr;
      if (fup !== undefined) item.updates.followUpDate = fup;
      if (cmt !== undefined) item.updates.comments = cmt;
    }
    return item;
  }

  function updateDeskDirtyUiBadgesV920() {
    const ds = window.__smyk920DeskState;
    const dirtyCount = Object.keys(ds.dirtyByEid || {}).length;
    const selCount = ds.selectedEids ? ds.selectedEids.size : 0;

    document.querySelectorAll('.smyk920-dirty-count-num').forEach((el) => {
      el.textContent = String(dirtyCount);
    });
    document.querySelectorAll('.smyk920-sel-count-num').forEach((el) => {
      el.textContent = String(selCount);
    });
    const topSaveBtn = document.getElementById('smyk920TopSaveAllBtn');
    if (topSaveBtn) {
      topSaveBtn.disabled = dirtyCount === 0;
      topSaveBtn.style.opacity = dirtyCount === 0 ? '0.58' : '1';
      topSaveBtn.innerHTML = `💾 Save All Modified Rows (<span class="smyk920-dirty-count-num">${dirtyCount}</span>)`;
    }
    const floatBar = document.getElementById('smyk920FloatingSaveBar');
    if (floatBar) {
      floatBar.classList.toggle('is-visible', dirtyCount > 0);
    }
  }

  window.markDeskRowDirtyV920 = function (desk, eid, isApField) {
    const ds = window.__smyk920DeskState;
    if (isApField) {
      const apRow = document.getElementById(`smyk920ApRow_${eid}`);
      if (apRow) apRow.setAttribute('data-ap-touched', '1');
    }
    ds.dirtyByEid[eid] = collectDeskRowPatchFromDomV920(desk, eid);
    const tr = document.getElementById(`smyk920DeskRow_${eid}`);
    if (tr) tr.classList.add('smyk920-dirty-row');
    updateDeskDirtyUiBadgesV920();
  };

  window.discardAllDeskDirtyEditsV920 = function () {
    window.__smyk920DeskState.dirtyByEid = {};
    if (typeof window.renderActiveStage === 'function') window.renderActiveStage();
  };

  window.toggleAuditorPowersRowDomV920 = function (eid) {
    const ds = window.__smyk920DeskState;
    const apRow = document.getElementById(`smyk920ApRow_${eid}`);
    const btn = document.getElementById(`smyk920ApToggleBtn_${eid}`);
    if (!apRow) return;
    const isHidden = apRow.style.display === 'none';
    apRow.style.display = isHidden ? 'table-row' : 'none';
    if (isHidden) ds.openAuditorPowerEids.add(eid);
    else ds.openAuditorPowerEids.delete(eid);
    if (btn) btn.innerHTML = isHidden ? '🛠️ Hide Profile Fields ▴' : '🛠️ Profile / 2nd Faculty ▾';
  };

  window.toggleAllAuditorPowersRowsV920 = function () {
    const ds = window.__smyk920DeskState;
    ds.bulkAllProfilesOpen = !ds.bulkAllProfilesOpen;
    document.querySelectorAll('tr.smyk920-ap-subrow').forEach((tr) => {
      const eid = tr.getAttribute('data-eid') || '';
      tr.style.display = ds.bulkAllProfilesOpen ? 'table-row' : 'none';
      if (ds.bulkAllProfilesOpen && eid) ds.openAuditorPowerEids.add(eid);
      else if (eid) ds.openAuditorPowerEids.delete(eid);
      const btn = document.getElementById(`smyk920ApToggleBtn_${eid}`);
      if (btn) btn.innerHTML = ds.bulkAllProfilesOpen ? '🛠️ Hide Profile Fields ▴' : '🛠️ Profile / 2nd Faculty ▾';
    });
    const masterBtn = document.getElementById('smyk920OpenAllProfilesBtn');
    if (masterBtn) {
      masterBtn.className = 'btn700 ' + (ds.bulkAllProfilesOpen ? 'btn700-violet' : 'btn700-soft');
      masterBtn.innerHTML = ds.bulkAllProfilesOpen ? '⚡ Close All Profile Drawers' : '⚡ Bulk Profile Edit (Open All Rows at Once)';
    }
  };

  window.toggleSelectDeskRowV920 = function (eid, checked, rowIdx, ev) {
    const ds = window.__smyk920DeskState;
    const allCbs = Array.from(document.querySelectorAll('input.smyk920-row-cb'));
    if (ev && ev.shiftKey && ds.lastCheckedIdx >= 0 && rowIdx >= 0) {
      const lo = Math.min(ds.lastCheckedIdx, rowIdx);
      const hi = Math.max(ds.lastCheckedIdx, rowIdx);
      for (let i = lo; i <= hi; i++) {
        const cb = allCbs[i];
        if (!cb) continue;
        cb.checked = checked;
        const rEid = cb.getAttribute('data-eid');
        if (rEid) {
          if (checked) ds.selectedEids.add(rEid); else ds.selectedEids.delete(rEid);
          const tr = document.getElementById(`smyk920DeskRow_${rEid}`);
          if (tr) tr.classList.toggle('smyk920-selected-row', checked);
        }
      }
    } else {
      if (checked) ds.selectedEids.add(eid);
      else ds.selectedEids.delete(eid);
      const tr = document.getElementById(`smyk920DeskRow_${eid}`);
      if (tr) tr.classList.toggle('smyk920-selected-row', checked);
    }
    ds.lastCheckedIdx = rowIdx;
    const hdrCb = document.getElementById('smyk920SelectAllCb');
    if (hdrCb && allCbs.length) {
      hdrCb.checked = allCbs.every((c) => c.checked);
    }
    updateDeskDirtyUiBadgesV920();
  };

  window.toggleSelectAllDeskRowsV920 = function (checked) {
    const ds = window.__smyk920DeskState;
    document.querySelectorAll('input.smyk920-row-cb').forEach((cb) => {
      cb.checked = checked;
      const eid = cb.getAttribute('data-eid');
      if (!eid) return;
      if (checked) ds.selectedEids.add(eid);
      else ds.selectedEids.delete(eid);
      const tr = document.getElementById(`smyk920DeskRow_${eid}`);
      if (tr) tr.classList.toggle('smyk920-selected-row', checked);
    });
    updateDeskDirtyUiBadgesV920();
  };

  window.applyBulkToolbarToSelectedDeskRowsV920 = async function (desk, saveImmediately) {
    const ds = window.__smyk920DeskState;
    const targetEids = Array.from(ds.selectedEids || []);
    if (!targetEids.length) {
      return toast920('Tick one or more student checkboxes (or ☑ Select All) first!', true);
    }
    const bulkStatus = (document.getElementById('smyk920BulkStatusSel') || {}).value || '';
    const bulkFup = (document.getElementById('smyk920BulkFupInp') || {}).value || '';
    const bulkFac = ((document.getElementById('smyk920BulkFacInp') || {}).value || '').trim();
    const bulkCmt = ((document.getElementById('smyk920BulkCmtInp') || {}).value || '').trim();
    const cmtMode = (document.getElementById('smyk920BulkCmtModeSel') || {}).value || 'APPEND';

    if (!bulkStatus && !bulkFup && !bulkFac && !bulkCmt) {
      return toast920('Choose a Status, Follow-Up Date, Trainer, or Note in the Bulk Bar to apply!', true);
    }

    targetEids.forEach((eid) => {
      if (bulkStatus) {
        const selId = desk === 'AUDIT' ? `smyk800AStat_${eid}`
          : (desk === 'DUE' ? `smyk800DConf_${eid}`
            : (desk === 'FEEDBACK' ? `smyk800FbOvr_${eid}` : `smyk800CConf_${eid}`));
        const selEl = document.getElementById(selId);
        if (selEl) selEl.value = bulkStatus;
      }
      if (bulkFup && desk !== 'AUDIT') {
        const fupEl = document.getElementById(`smyk800Fup_${eid}`);
        if (fupEl) fupEl.value = bulkFup;
      }
      if (bulkFac && desk === 'AUDIT') {
        const facEl = document.getElementById(`smyk800AFac1_${eid}`);
        if (facEl) facEl.value = bulkFac;
      }
      if (bulkCmt) {
        const cmtEl = document.getElementById(`smyk800Cmt_${eid}`);
        if (cmtEl) {
          const cur = String(cmtEl.value || '').trim();
          cmtEl.value = (cmtMode === 'OVERWRITE' || !cur) ? bulkCmt : `${cur} | ${bulkCmt}`;
        }
      }
      window.markDeskRowDirtyV920(desk, eid, false);
    });

    if (saveImmediately) {
      await window.saveAllModifiedDeskRowsV920(desk, targetEids);
    } else {
      toast920(`Filled ${targetEids.length} selected rows — review or click "Save All Modified Rows" to commit!`);
    }
  };

  window.saveAllModifiedDeskRowsV920 = async function (desk, optionalSubsetEids) {
    const ds = window.__smyk920DeskState;
    const activeDesk = desk || ds.currentDesk || 'COUNSELOR';
    const eidsToSave = Array.isArray(optionalSubsetEids) && optionalSubsetEids.length
      ? optionalSubsetEids
      : Object.keys(ds.dirtyByEid || {});
    if (!eidsToSave.length) {
      return toast920('No modified rows yet — edit any dropdown, date, trainer, or comment across as many rows as you want!', true);
    }

    const items = eidsToSave.map((eid) => {
      const fresh = collectDeskRowPatchFromDomV920(activeDesk, eid);
      return ds.dirtyByEid[eid] ? Object.assign({}, ds.dirtyByEid[eid], fresh) : fresh;
    });

    const topBtn = document.getElementById('smyk920TopSaveAllBtn');
    const floatBtn = document.getElementById('smyk920FloatSaveAllBtn');
    if (topBtn) { topBtn.disabled = true; topBtn.textContent = `⏳ Saving ${items.length} row(s)...`; }
    if (floatBtn) { floatBtn.disabled = true; floatBtn.textContent = `⏳ Saving ${items.length} row(s)...`; }

    try {
      const r = await apiPost920('/api/v80/student-desks/batch-update', { desk: activeDesk, items });
      if (!r || !r.ok) {
        toast920((r && r.error) || 'Could not save batch updates.', true);
        updateDeskDirtyUiBadgesV920();
        return;
      }

      const appliedList = Array.isArray(r.applied) ? r.applied : [];
      appliedList.forEach((ap) => {
        const eid = ap.enrolmentId;
        delete ds.dirtyByEid[eid];
        const tr = document.getElementById(`smyk920DeskRow_${eid}`);
        if (tr) tr.classList.remove('smyk920-dirty-row');
        const stampEl = document.getElementById(`smyk920Stamp_${eid}`);
        if (stampEl) stampEl.textContent = '🕒 ' + window.formatDdMmmYyyyV910(ap.autoStampedAtIst || r.autoStampedAtIst || 'Just saved');
        if (Array.isArray(ap.healedEmails) && ap.healedEmails.length) {
          const emInp = document.getElementById(`smyk800ApEmail_${eid}`);
          if (emInp) emInp.value = ap.healedEmails[0];
        }
      });

      const skipNote = r.skippedCount > 0 ? ` (${r.skippedCount} skipped due to Zero-Due/scope rule)` : '';
      toast920(`✅ Saved ${r.updatedCount} student row(s) at once & saved directly to live student records!${skipNote}`);
      updateDeskDirtyUiBadgesV920();
    } catch (err) {
      toast920('Network error while saving batch updates.', true);
      updateDeskDirtyUiBadgesV920();
    } finally {
      if (floatBtn) { floatBtn.disabled = false; floatBtn.innerHTML = '💾 Save All Modified Rows Now'; }
    }
  };

  // Override single-row save so saving 1 row NEVER wipes dirty edits on other rows!
  window.saveDepartmentDeskRowV800 = async function (desk, eid) {
    window.markDeskRowDirtyV920(desk, eid, false);
    await window.saveAllModifiedDeskRowsV920(desk, [eid]);
  };

  window.saveAuditorPowersProfileV800 = async function (eid) {
    window.markDeskRowDirtyV920('AUDIT', eid, true);
    await window.saveAllModifiedDeskRowsV920('AUDIT', [eid]);
  };

  window.changeDeskSortOrPageV920 = async function (desk, nextSort, nextPage, nextPageSize) {
    const ds = window.__smyk920DeskState;
    const dirtyCnt = Object.keys(ds.dirtyByEid || {}).length;
    if (dirtyCnt > 0) {
      const saveFirst = window.confirm(`You have ${dirtyCnt} unsaved edited row(s). Click OK to SAVE all ${dirtyCnt} rows before reloading, or Cancel to discard unsaved edits.`);
      if (saveFirst) {
        await window.saveAllModifiedDeskRowsV920(desk);
      }
      ds.dirtyByEid = {};
    }
    if (nextSort) ds.sortByDesk[desk] = nextSort;
    if (nextPageSize) ds.pageSizeByDesk[desk] = Number(nextPageSize) || 50;
    if (window.STATE && window.STATE.v800) {
      window.STATE.v800.deskPage = nextPage || 1;
    }
    if (typeof window.renderActiveStage === 'function') window.renderActiveStage();
  };

  // Ctrl+S / Cmd+S keyboard shortcut to save all modified rows on active Desk or Quick-Edit Grid!
  if (!window.__SMYK_V920_CTRL_S_BOUND__) {
    window.__SMYK_V920_CTRL_S_BOUND__ = true;
    document.addEventListener('keydown', (ev) => {
      if ((ev.ctrlKey || ev.metaKey) && (ev.key === 's' || ev.key === 'S')) {
        const ds = window.__smyk920DeskState;
        if (Object.keys(ds.dirtyByEid || {}).length > 0 && document.getElementById('smyk920DeskBulkTable')) {
          ev.preventDefault();
          window.saveAllModifiedDeskRowsV920(ds.currentDesk);
        } else if (window.__smyk830DirtyGrid && Object.keys(window.__smyk830DirtyGrid).length > 0 && document.getElementById('smyk920QuickGridTable')) {
          ev.preventDefault();
          window.saveStudentsQuickEditGridV830();
        }
      }
    });
  }

  // Full Multi-Row Spreadsheet Department Working Desk Renderer (AUDIT, DUE, COUNSELOR, FEEDBACK)
  window.renderRestoredDepartmentDeskV800 = async function (container, subTab, viewer, bs) {
    const S = window.STATE || {};
    S.v800 = S.v800 || { deskBucketByTab: {}, deskPage: 1, deskQ: '', deskBranch: 'ALL' };
    const ds = window.__smyk920DeskState;
    const deskMap = { COUNSELOR_DESK: 'COUNSELOR', DUE_DESK: 'DUE', AUDIT_DESK: 'AUDIT', FEEDBACK_DESK: 'FEEDBACK' };
    const desk = deskMap[subTab] || 'COUNSELOR';
    if (ds.currentDesk !== desk) {
      ds.dirtyByEid = {};
      ds.selectedEids = new Set();
      ds.lastCheckedIdx = -1;
    }
    ds.currentDesk = desk;
    ds.currentSubTab = subTab;

    const bucket = (S.v800.deskBucketByTab && S.v800.deskBucketByTab[subTab]) || 'ALL';
    const br = S.v800.deskBranch || 'ALL';
    const q = S.v800.deskQ || '';
    const page = S.v800.deskPage || 1;
    const sortBy = ds.sortByDesk[desk] || (desk === 'DUE' ? 'DUE_DESC' : 'NEWEST');
    const pageSize = Number(ds.pageSizeByDesk[desk] || 50) || 50;

    const data = await apiGet920(`/api/v80/student-desks?desk=${desk}&bucket=${encodeURIComponent(bucket)}&branch=${encodeURIComponent(br)}&q=${encodeURIComponent(q)}&sortBy=${encodeURIComponent(sortBy)}&page=${page}&pageSize=${pageSize}`);
    if (!data || !data.ok) {
      container.innerHTML = `<div class="card700">Could not load ${esc(desk)} Desk.</div>`;
      return;
    }

    const dd = data.dropdowns || {};
    const rows = data.rows || [];
    ds.currentRowsByEid = {};
    rows.forEach((r) => { ds.currentRowsByEid[r.enrolmentId] = r; });

    const allowedBranches = (!viewer.canViewAllBranches && viewer.allowedBranches && viewer.allowedBranches.length)
      ? viewer.allowedBranches
      : ((bs && bs.allBranchesList) || []);

    const deskTitles = {
      COUNSELOR: ['👩‍💼 Counselor Multi-Row Working Desk — Sort & Update Many Students at Once', 'Live Multi-Row Working Desk · Edit 50–200 rows simultaneously, Bulk Apply dispositions & Save All in 1 click'],
      DUE: ['📞 Due Team Multi-Row Working Desk — Sort by Due/Follow-Up & Update Many Rows at Once', 'Live Multi-Row Working Desk · Click any column header to sort · Edit 50–200 rows at once or Bulk Apply to Selected'],
      AUDIT: ['🔍 Audit Team Multi-Row Working Desk & Bulk AuditorPowersV228 — Sort & Verify Many Rows at Once', 'Live Multi-Row Working Desk · Multi-row Status, Faculty, Profile & @gmail Auto-Healer · Hard Financial Firewall Active'],
      FEEDBACK: ['⭐ Student Feedback Multi-Row Desk — Sort & Update Ratings / Notes in Bulk', 'Live Multi-Row Working Desk · Edit class status, ratings & academic notes across many students at once']
    };
    const [titleTxt, subTxt] = deskTitles[desk] || deskTitles.COUNSELOR;

    // Clean canonical primary status list for clean dropdown display (while keeping legacy values selectable if already set on row)
    const cleanAuditOpts = ['Verified OK', 'Pending', 'In Progress', 'Issue Found', 'Escalated', 'Resolved', 'SENDBACK_FOR_SS', 'AMOUNT_MISMATCH_FLAGGED', 'DUPLICATE_PROOF_FLAGGED'];
    const cleanDueOpts = ['Soon Pay', 'Promised', 'Paid', 'Doubtful', 'Not Reachable', 'Escalated', 'LeftCourse', 'Cancelled'];
    const cleanCounsOpts = ['Soon Pay', 'Promised', 'Paid', 'Doubtful', 'Not Reachable', 'Escalated', 'LeftCourse', 'Cancelled'];
    const cleanPctOpts = ['0%', '10%', '20%', '30%', '40%', '50%', '60%', '70%', '80%', '90%', '100%'];
    const cleanFbClsOpts = ['Regular', 'Started', 'Irregular', 'Not Started', 'Dropped'];
    const cleanFbOvrOpts = ['Excellent', 'Good', 'Average', 'Need Attention', 'Poor'];

    const renderOptsWithCurrent = (baseList, curVal) => {
      const list = baseList.slice();
      if (curVal && !list.includes(curVal)) list.unshift(curVal);
      return list.map((o) => `<option value="${esc(o)}" ${curVal === o ? 'selected' : ''}>${esc(o)}</option>`).join('');
    };

    const bulkStatusOpts = desk === 'AUDIT' ? cleanAuditOpts
      : (desk === 'DUE' ? cleanDueOpts
        : (desk === 'FEEDBACK' ? cleanFbOvrOpts : cleanCounsOpts));

    const sortHeaderHtml = (label, ascCode, descCode, extraStyle) => {
      const isAsc = sortBy === ascCode;
      const isDesc = sortBy === descCode;
      const nextCode = isAsc ? descCode : ascCode;
      const ind = isAsc ? (ascCode.endsWith('_DESC') ? '▼' : '▲') : (isDesc ? (descCode.endsWith('_ASC') ? '▲' : '▼') : '⇅');
      return `<th class="smyk920-sortable-th ${(isAsc || isDesc) ? 'is-sorted' : ''}" style="${extraStyle || ''}" title="Click to sort by ${esc(label)}" onclick="window.changeDeskSortOrPageV920('${desk}','${nextCode}',1)">${label} <span class="smyk920-sort-ind">${ind}</span></th>`;
    };

    const dirtyCountInit = Object.keys(ds.dirtyByEid || {}).length;
    const selCountInit = ds.selectedEids ? ds.selectedEids.size : 0;

    container.innerHTML = `
      <div class="card700" style="padding:13px 16px;margin-bottom:10px;border-top:4px solid ${desk === 'AUDIT' ? '#7c3aed' : (desk === 'DUE' ? '#d97706' : (desk === 'FEEDBACK' ? '#0284c7' : '#059669'))};">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:9px;">
          <div>
            <h2 style="margin:0;font-size:17.5px;font-weight:900;">${esc(titleTxt)}</h2>
            <div style="font-size:12px;color:#475569;margin-top:2px;">${esc(subTxt)} · Matched: <strong>${(data.totalMatched || 0).toLocaleString('en-IN')}</strong> · Open Due: <strong style="color:#d97706;">${inr920(data.totalDueRs || 0)}</strong></div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
            <button type="button" id="smyk920TopSaveAllBtn" class="btn700 btn700-emerald" style="font-size:12px;font-weight:900;padding:6px 13px;${dirtyCountInit === 0 ? 'opacity:0.58;' : ''}" ${dirtyCountInit === 0 ? 'disabled' : ''} onclick="window.saveAllModifiedDeskRowsV920('${desk}')" title="Save all edited rows at once (Shortcut: Ctrl+S)">💾 Save All Modified Rows (<span class="smyk920-dirty-count-num">${dirtyCountInit}</span>)</button>
            ${desk === 'AUDIT' ? `<button type="button" id="smyk920OpenAllProfilesBtn" class="btn700 ${ds.bulkAllProfilesOpen ? 'btn700-violet' : 'btn700-soft'}" style="font-size:11.8px;" onclick="window.toggleAllAuditorPowersRowsV920()">${ds.bulkAllProfilesOpen ? '⚡ Close All Profile Drawers' : '⚡ Bulk Profile Edit (Open All Rows at Once)'}</button>` : ''}
            <button type="button" class="btn700 btn700-blue" style="font-size:11.6px;" onclick="window.openWorkingLogsModalV852 && window.openWorkingLogsModalV852('','${desk}')">📜 ${desk} Logs</button>
            <button type="button" class="btn700 btn700-soft" style="font-size:11.6px;" onclick="window.openOperationalFormV751('DUE_RECEIPT')">💰 Due Form</button>
            <button type="button" class="btn700 btn700-soft" style="font-size:11.6px;" onclick="window.navV700('STUDENTS','DIRECTORY')">🎓 360° Directory</button>
          </div>
        </div>

        <div class="preset700-strip" style="gap:6px;margin-bottom:9px;">
          ${(data.buckets || []).map((b) => `
            <button type="button" class="preset700-pill ${bucket === b.id ? 'active' : ''}" style="padding:5px 11px;font-size:11.5px;"
              onclick="window.STATE.v800.deskBucketByTab['${subTab}']='${esc(b.id)}';window.changeDeskSortOrPageV920('${desk}',null,1)">
              ${esc(b.label)} (${(b.count || 0).toLocaleString('en-IN')})
            </button>
          `).join('')}
        </div>

        <div class="filter700-bar" style="padding:8px 10px;gap:7px;margin-bottom:8px;">
          <input id="smyk800DeskQ" class="filter700-input" placeholder="Search Name, Enrolment ID, Mobile, Course, Trainer, Comment..." value="${esc(q)}"
            onkeydown="if(event.key==='Enter'){window.STATE.v800.deskQ=this.value;window.changeDeskSortOrPageV920('${desk}',null,1);}" />
          <select class="filter700-select" onchange="window.STATE.v800.deskBranch=this.value;window.changeDeskSortOrPageV920('${desk}',null,1)">
            <option value="ALL">${viewer.canViewAllBranches ? '🌐 All Network Branches' : '📍 All My Permitted Branches'}</option>
            ${viewer.canViewAllBranches ? `
              <option value="BRAND_OWNED_27" ${br === 'BRAND_OWNED_27' ? 'selected' : ''}>🏢 Brand-Owned Centers</option>
              <option value="PARTNER_148" ${br === 'PARTNER_148' ? 'selected' : ''}>🤝 Partner Centers</option>
            ` : ''}
            ${allowedBranches.map((bName) => `<option value="${esc(bName)}" ${br === bName ? 'selected' : ''}>${esc(bName)}</option>`).join('')}
          </select>
          <select id="smyk920DeskSortSel" data-smyk920-fast-cell="1" class="filter700-select" style="font-weight:800;" title="Sort multi-row working queue" onchange="window.changeDeskSortOrPageV920('${desk}',this.value,1)">
            <option value="DUE_DESC" ${sortBy === 'DUE_DESC' ? 'selected' : ''}>⇅ Highest Pending Due ↓</option>
            <option value="DUE_ASC" ${sortBy === 'DUE_ASC' ? 'selected' : ''}>⇅ Lowest Pending Due ↑</option>
            <option value="FOLLOWUP_ASC" ${sortBy === 'FOLLOWUP_ASC' ? 'selected' : ''}>📅 Earliest Follow-Up ↑</option>
            <option value="FOLLOWUP_DESC" ${sortBy === 'FOLLOWUP_DESC' ? 'selected' : ''}>📅 Latest Follow-Up ↓</option>
            <option value="NEWEST" ${sortBy === 'NEWEST' ? 'selected' : ''}>🆕 Newest Admission ↓</option>
            <option value="OLDEST" ${sortBy === 'OLDEST' ? 'selected' : ''}>🕰️ Oldest Admission ↑</option>
            <option value="STATUS_ASC" ${sortBy === 'STATUS_ASC' ? 'selected' : ''}>🏷️ Status / Confirmation A → Z</option>
            <option value="STATUS_DESC" ${sortBy === 'STATUS_DESC' ? 'selected' : ''}>🏷️ Status / Confirmation Z → A</option>
            <option value="LAST_UPDATED_DESC" ${sortBy === 'LAST_UPDATED_DESC' ? 'selected' : ''}>🕒 Recently Updated ↓</option>
            <option value="LAST_UPDATED_ASC" ${sortBy === 'LAST_UPDATED_ASC' ? 'selected' : ''}>🕒 Oldest / Never Updated ↑</option>
            <option value="EXTRA_DAYS_DESC" ${sortBy === 'EXTRA_DAYS_DESC' ? 'selected' : ''}>⏳ Most Extra Days ↓</option>
            <option value="PAID_DESC" ${sortBy === 'PAID_DESC' ? 'selected' : ''}>💰 Highest Paid Fee ↓</option>
            <option value="BRANCH_ASC" ${sortBy === 'BRANCH_ASC' ? 'selected' : ''}>🏢 Branch A → Z</option>
            <option value="COURSE_ASC" ${sortBy === 'COURSE_ASC' ? 'selected' : ''}>📘 Course A → Z</option>
            <option value="FACULTY_ASC" ${sortBy === 'FACULTY_ASC' ? 'selected' : ''}>👩‍🏫 Trainer A → Z</option>
            <option value="NAME_ASC" ${sortBy === 'NAME_ASC' ? 'selected' : ''}>🔤 Student Name A → Z</option>
          </select>
          <select id="smyk920DeskPageSizeSel" data-smyk920-fast-cell="1" class="filter700-select" style="max-width:115px;font-weight:800;" title="How many rows to view & edit at once" onchange="window.changeDeskSortOrPageV920('${desk}',null,1,this.value)">
            ${[25, 50, 100, 200].map((n) => `<option value="${n}" ${pageSize === n ? 'selected' : ''}>${n} Rows / Page</option>`).join('')}
          </select>
          <button type="button" class="btn700 btn700-blue" onclick="window.STATE.v800.deskQ=(document.getElementById('smyk800DeskQ')||{}).value||'';window.changeDeskSortOrPageV920('${desk}',null,1)">🔍 Search</button>
          ${(q || br !== 'ALL' || bucket !== 'ALL') ? `<button type="button" class="btn700 btn700-soft" onclick="window.STATE.v800.deskQ='';window.STATE.v800.deskBranch='ALL';window.STATE.v800.deskBucketByTab['${subTab}']='ALL';window.changeDeskSortOrPageV920('${desk}',null,1)">↺ Reset</button>` : ''}
        </div>

        <div class="smyk920-bulk-apply-bar">
          <strong style="font-size:11.8px;color:#1e3a8a;">⚡ Bulk Update Selected (<span class="smyk920-sel-count-num">${selCountInit}</span>):</strong>
          <select id="smyk920BulkStatusSel" data-smyk920-fast-cell="1" class="filter700-select" style="padding:5px 8px;font-size:11.6px;max-width:175px;">
            <option value="">— Set ${desk === 'AUDIT' ? '[AUDIT] Status' : (desk === 'DUE' ? '[DUE] Expert Conf' : (desk === 'FEEDBACK' ? 'Overall Rating' : 'Disposition'))} —</option>
            ${bulkStatusOpts.map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join('')}
          </select>
          ${desk === 'AUDIT' ? `
            <input id="smyk920BulkFacInp" list="smyk800CanonicalFacultyList" class="filter700-input" style="padding:5px 8px;font-size:11.6px;max-width:165px;" placeholder="Set Main Faculty..." />
          ` : `
            <input id="smyk920BulkFupInp" type="date" class="filter700-input" style="padding:5px 8px;font-size:11.6px;max-width:142px;" title="Bulk Next Follow-Up Date" />
          `}
          <input id="smyk920BulkCmtInp" class="filter700-input" style="padding:5px 9px;font-size:11.6px;flex:1;min-width:170px;" placeholder="Shared ${desk} note / comment for selected rows..." />
          <select id="smyk920BulkCmtModeSel" data-smyk920-fast-cell="1" class="filter700-select" style="padding:5px 7px;font-size:11.3px;max-width:128px;">
            <option value="APPEND">+ Append Note</option>
            <option value="OVERWRITE">↺ Replace Note</option>
          </select>
          <button type="button" class="btn700 btn700-soft" style="padding:5px 10px;font-size:11.5px;font-weight:800;" onclick="window.applyBulkToolbarToSelectedDeskRowsV920('${desk}', false)" title="Fill values into selected rows so you can tweak individual cells before saving">📝 Fill Selected</button>
          <button type="button" class="btn700 btn700-violet" style="padding:5px 12px;font-size:11.6px;font-weight:900;" onclick="window.applyBulkToolbarToSelectedDeskRowsV920('${desk}', true)" title="Apply values and immediately save all selected rows in one atomic batch">⚡ Apply &amp; Save Selected Now</button>
        </div>
      </div>

      <datalist id="smyk800CanonicalFacultyList">
        ${(data.canonicalFacultySample || []).map((f) => `<option value="${esc(f)}"></option>`).join('')}
      </datalist>

      <div id="smyk833DeskTimelineHost"></div>
      <div class="tbl700-wrap">
        <table id="smyk920DeskBulkTable" class="tbl700" data-smyk920-bulk-grid="1">
          <thead>
            <tr>
              <th style="width:34px;text-align:center;" title="Select / Deselect All ${rows.length} Rows in View">
                <input id="smyk920SelectAllCb" type="checkbox" onchange="window.toggleSelectAllDeskRowsV920(this.checked)" />
              </th>
              ${sortHeaderHtml('Student, ID &amp; Adm Date', 'NEWEST', 'OLDEST', 'min-width:170px;')}
              ${sortHeaderHtml('Branch', 'BRANCH_ASC', 'BRANCH_DESC', 'min-width:128px;')}
              ${sortHeaderHtml('Course &amp; Trainer', 'COURSE_ASC', 'FACULTY_ASC', 'min-width:155px;')}
              ${sortHeaderHtml('Pending Due / Fee', 'DUE_DESC', 'DUE_ASC', 'min-width:122px;')}
              <th style="min-width:110px;">Phone</th>
              ${sortHeaderHtml(desk === 'COUNSELOR' ? 'Course %, Book &amp; Disposition' : (desk === 'DUE' ? '[DUE] Expert Conf' : (desk === 'AUDIT' ? '[AUDIT] Status' : '[FEEDBACK] Class &amp; Rating')), 'STATUS_ASC', 'STATUS_DESC', 'min-width:175px;')}
              ${desk === 'AUDIT'
                ? sortHeaderHtml('Faculty / Profile (V228)', 'FACULTY_ASC', 'LAST_UPDATED_DESC', 'min-width:155px;')
                : sortHeaderHtml('Next Follow-Up', 'FOLLOWUP_ASC', 'LAST_UPDATED_DESC', 'min-width:142px;')}
              <th style="min-width:230px;">Inline Comments / Working Notes</th>
              <th style="min-width:132px;">Row Actions</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map((s, rIdx) => {
              const eid = s.enrolmentId;
              const unm = S.unmaskedPhones && S.unmaskedPhones[eid];
              const cd = s.counselorDesk || {};
              const dud = s.dueDesk || {};
              const ad = s.auditDesk || {};
              const fd = s.feedbackDesk || {};
              const isPowerOpen = Boolean(ds.bulkAllProfilesOpen || ds.openAuditorPowerEids.has(eid));
              const isSelected = ds.selectedEids && ds.selectedEids.has(eid);
              const isDirty = Boolean(ds.dirtyByEid && ds.dirtyByEid[eid]);

              // Normalize legacy display aliases so staff see clean canonical Sheet option selected
              const curAuditVal = ad.auditStatus === 'VERIFIED' ? 'Verified OK'
                : (ad.auditStatus === 'PENDING_CHECK' ? 'Pending'
                  : (ad.auditStatus === 'RESOLVED_CLEAN' ? 'Resolved'
                    : (ad.auditStatus === 'HIGH_DISCOUNT_REVIEW' ? 'Escalated' : (ad.auditStatus || 'Verified OK'))));
              const curDueVal = dud.expertConf === 'SoonPay' ? 'Soon Pay'
                : (dud.expertConf === 'PAID' ? 'Paid'
                  : (dud.expertConf === 'DoubtFul' ? 'Doubtful'
                    : (dud.expertConf === 'Date Given' ? 'Promised' : (dud.expertConf || ''))));
              const curCounsVal = cd.counselorConf === 'SoonPay' ? 'Soon Pay'
                : (cd.counselorConf === 'PAID' ? 'Paid'
                  : (cd.counselorConf === 'DoubtFul' ? 'Doubtful'
                    : (cd.counselorConf === 'Date Given' ? 'Promised' : (cd.counselorConf || ''))));

              return `
                <tr id="smyk920DeskRow_${esc(eid)}" class="${isDirty ? 'smyk920-dirty-row' : ''} ${isSelected ? 'smyk920-selected-row' : ''}">
                  <td style="text-align:center;vertical-align:top;padding-top:10px;">
                    <input type="checkbox" class="smyk920-row-cb" data-eid="${esc(eid)}" ${isSelected ? 'checked' : ''} onclick="window.toggleSelectDeskRowV920('${esc(eid)}', this.checked, ${rIdx}, event)" />
                  </td>
                  <td>
                    <strong style="color:#0071e3;cursor:pointer;" onclick="window.openStudent360DrawerV830 && window.openStudent360DrawerV830('${esc(eid)}')">${esc(s.studentName)}</strong>
                    <div style="font-size:11px;color:#1d4ed8;"><code>${esc(eid)}</code> · ${esc(window.formatDdMmmYyyyV910(s.admissionDate))}</div>
                    <div style="font-size:10.5px;color:#0f766e;font-weight:700;">👩‍💼 ${esc(s.counselor || 'Branch Desk')}</div>
                    <span class="smyk920-edited-pill">● Unsaved Edit</span>
                  </td>
                  <td>
                    <strong style="font-size:11.6px;">${esc(shortBranchName910(s.branch))}</strong>
                    ${s.isXferClosedBranch ? `<div><span class="smyk835-xfer-pill">⇄ X-FER</span></div>` : ''}
                  </td>
                  <td>
                    <strong style="font-size:11.8px;">${esc(s.course)}</strong>
                    <div style="font-size:11px;color:#475569;">Trainer: <strong>${esc(s.faculty || 'UNASSIGNED')}</strong>${s.faculty2 ? ` · 2nd: ${esc(s.faculty2)}` : ''}</div>
                    ${s.extraDaysAttended > 0 ? `<div style="margin-top:2px;"><span style="background:#fef3c7;color:#b45309;padding:1px 6px;border-radius:5px;font-size:10.2px;font-weight:800;">+${s.extraDaysAttended} Extra Days</span></div>` : ''}
                  </td>
                  <td>
                    <div style="font-weight:900;font-size:12.5px;color:${s.balanceDueRs > 0 ? '#d97706' : '#059669'};">${s.balanceDueRs > 0 ? 'Due ' + inr920(s.balanceDueRs) : '✓ ₹0 Due'}</div>
                    <div style="font-size:10.8px;color:#475569;">Paid <strong style="color:#059669;">${inr920(s.paidFeeRs)}</strong> / ${inr920(s.totalFeeRs)}</div>
                  </td>
                  <td>
                    ${unm ? `<strong style="color:#059669;font-size:11.5px;">📞 ${esc(unm)}</strong>` : `<button type="button" class="btn700 btn700-soft" style="padding:4px 7px;font-size:10.8px;" onclick="window.unmaskStudentPhoneV700('${esc(eid)}')">${esc(s.mobileMasked)} 🔓</button>`}
                    ${s.secondaryMobileMasked ? `<div style="font-size:10.2px;color:#64748b;margin-top:2px;">2nd: ${esc(s.secondaryMobileMasked)}</div>` : ''}
                  </td>
                  <td>
                    ${desk === 'COUNSELOR' ? `
                      <div style="display:flex;gap:4px;margin-bottom:4px;">
                        <select id="smyk800Pct_${esc(eid)}" data-smyk920-fast-cell="1" class="smyk920-cell-select" style="flex:1;" onchange="window.markDeskRowDirtyV920('COUNSELOR','${esc(eid)}',false)">
                          <option value="">% Course</option>
                          ${renderOptsWithCurrent(cleanPctOpts, cd.pctCourse)}
                        </select>
                        <select id="smyk800Book_${esc(eid)}" data-smyk920-fast-cell="1" class="smyk920-cell-select" style="flex:1;" onchange="window.markDeskRowDirtyV920('COUNSELOR','${esc(eid)}',false)">
                          <option value="">Book?</option>
                          ${(dd.bookGiven || ['Yes', 'No', 'E-Book Given', 'Books NA', 'NA']).map((o) => `<option value="${esc(o)}" ${cd.bookGiven === o ? 'selected' : ''}>Book: ${esc(o)}</option>`).join('')}
                        </select>
                      </div>
                      <select id="smyk800CConf_${esc(eid)}" data-smyk920-fast-cell="1" class="smyk920-cell-select" style="font-weight:700;" onchange="window.markDeskRowDirtyV920('COUNSELOR','${esc(eid)}',false)">
                        <option value="">— Counselor Conf —</option>
                        ${renderOptsWithCurrent(cleanCounsOpts, curCounsVal)}
                      </select>
                    ` : desk === 'DUE' ? `
                      <select id="smyk800DConf_${esc(eid)}" data-smyk920-fast-cell="1" class="smyk920-cell-select" style="font-weight:800;margin-bottom:4px;" onchange="window.markDeskRowDirtyV920('DUE','${esc(eid)}',false)">
                        <option value="">— [DUE] Expert Conf —</option>
                        ${renderOptsWithCurrent(cleanDueOpts, curDueVal)}
                      </select>
                      <div style="font-size:10.5px;color:#475569;">Expert: <strong>${esc(dud.expertName || viewer.displayName || 'Due Team')}</strong>${cd.counselorConf ? ` · Couns: <span style="color:#1d4ed8;">${esc(cd.counselorConf)}</span>` : ''}</div>
                    ` : desk === 'AUDIT' ? `
                      <select id="smyk800AStat_${esc(eid)}" data-smyk920-fast-cell="1" class="smyk920-cell-select" style="font-weight:800;margin-bottom:4px;" onchange="window.markDeskRowDirtyV920('AUDIT','${esc(eid)}',false)">
                        ${renderOptsWithCurrent(cleanAuditOpts, curAuditVal)}
                      </select>
                      <div style="font-size:10.5px;color:#475569;">Auditor: <strong>${esc(ad.auditedBy || viewer.displayName || 'Audit Desk')}</strong></div>
                    ` : `
                      <select id="smyk800FbCls_${esc(eid)}" data-smyk920-fast-cell="1" class="smyk920-cell-select" style="margin-bottom:4px;" onchange="window.markDeskRowDirtyV920('FEEDBACK','${esc(eid)}',false)">
                        <option value="">— Class Status —</option>
                        ${renderOptsWithCurrent(cleanFbClsOpts, fd.classStatus)}
                      </select>
                      <select id="smyk800FbOvr_${esc(eid)}" data-smyk920-fast-cell="1" class="smyk920-cell-select" style="font-weight:700;" onchange="window.markDeskRowDirtyV920('FEEDBACK','${esc(eid)}',false)">
                        <option value="">— Overall Rating —</option>
                        ${renderOptsWithCurrent(cleanFbOvrOpts, fd.overallFb)}
                      </select>
                    `}
                  </td>
                  <td>
                    ${desk === 'AUDIT' ? `
                      <input id="smyk800AFac1_${esc(eid)}" list="smyk800CanonicalFacultyList" class="smyk920-cell-input" style="margin-bottom:4px;"
                        placeholder="Main Faculty (207+ IDs)" value="${esc(s.faculty === 'UNASSIGNED' ? '' : (s.faculty || ''))}"
                        oninput="window.markDeskRowDirtyV920('AUDIT','${esc(eid)}',false)" onchange="window.markDeskRowDirtyV920('AUDIT','${esc(eid)}',false)" />
                      <button type="button" id="smyk920ApToggleBtn_${esc(eid)}" class="btn700 btn700-soft" style="width:100%;padding:3px 6px;font-size:10.6px;justify-content:center;"
                        onclick="window.toggleAuditorPowersRowDomV920('${esc(eid)}')">
                        ${isPowerOpen ? '🛠️ Hide Profile Fields ▴' : '🛠️ Profile / 2nd Faculty ▾'}
                      </button>
                      <div id="smyk920Stamp_${esc(eid)}" class="smyk835-autostamp-badge">
                        🕒 ${esc(window.formatDdMmmYyyyV910(ad.lastUpdatedAtIst || ad.dateAndNotes || 'Auto-stamps on save'))}
                      </div>
                    ` : `
                      <input id="smyk800Fup_${esc(eid)}" type="date" class="smyk920-cell-input"
                        value="${esc(((desk === 'DUE' ? dud.followUpDate : (desk === 'FEEDBACK' ? (fd.followUpDate || cd.followUpDate) : cd.followUpDate)) || '').slice(0, 10))}"
                        onchange="window.markDeskRowDirtyV920('${desk}','${esc(eid)}',false)" />
                      <div id="smyk920Stamp_${esc(eid)}" class="smyk835-autostamp-badge">
                        🕒 ${esc(window.formatDdMmmYyyyV910((desk === 'DUE' ? (dud.lastUpdatedAtIst || dud.lastCalledOn) : (desk === 'FEEDBACK' ? (fd.lastUpdatedAtIst || fd.calledOn) : (cd.lastUpdatedAtIst || cd.updatedOn || cd.lastCalledOn))) || 'Auto-stamps on save'))}
                      </div>
                    `}
                  </td>
                  <td>
                    <textarea id="smyk800Cmt_${esc(eid)}" rows="2" class="smyk920-cell-input" style="resize:vertical;"
                      oninput="window.markDeskRowDirtyV920('${desk}','${esc(eid)}',false)"
                      placeholder="${desk === 'AUDIT' ? 'Audit note / sendback comment...' : (desk === 'DUE' ? 'Due call comment / promise note...' : 'Call update / student note...')}">${esc(desk === 'AUDIT' ? (ad.importantNotes || '') : (desk === 'DUE' ? (dud.dueComments || '') : (desk === 'FEEDBACK' ? (fd.comments || '') : (cd.dueComments || cd.comments || ''))))}</textarea>
                    ${desk !== 'COUNSELOR' && (cd.dueComments || cd.comments) ? `<div style="font-size:10.2px;color:#047857;margin-top:2px;">👩‍💼 Couns: ${esc(cd.dueComments || cd.comments)}</div>` : ''}
                    ${desk !== 'DUE' && (dud.dueComments || dud.expertConf) ? `<div style="font-size:10.2px;color:#b45309;margin-top:2px;">📞 Due: ${esc(dud.dueComments || dud.expertConf)}</div>` : ''}
                    ${desk !== 'AUDIT' && (ad.importantNotes || ad.auditedBy) ? `<div style="font-size:10.2px;color:#6d28d9;margin-top:2px;">🔍 Audit: ${esc(ad.importantNotes || ad.auditStatus)}</div>` : ''}
                  </td>
                  <td>
                    <div style="display:flex;gap:4px;flex-wrap:wrap;">
                      <button type="button" class="btn700 btn700-emerald" style="padding:4px 8px;font-size:11px;" title="Save this row (or edit many rows & click Save All Modified Rows!)"
                        onclick="window.saveDepartmentDeskRowV800('${desk}','${esc(eid)}')">💾</button>
                      <button type="button" class="btn700 btn700-soft" style="padding:4px 7px;font-size:11px;" title="Chronological Student Timeline"
                        onclick="window.openUnifiedStudentTimelineV833('${esc(eid)}','smyk833DeskTimelineHost')">🕒</button>
                      ${s.balanceDueRs > 0
                        ? `<button type="button" class="btn700 btn700-blue" style="padding:4px 7px;font-size:11px;" title="Collect Due Fee" onclick="window.openOperationalFormV751('DUE_RECEIPT','${esc(eid)}')">💰</button>${(window.isBrandOwnedStudentVisibleForQrV871 && window.isBrandOwnedStudentVisibleForQrV871(s, viewer)) ? `<button type="button" class="btn700 btn700-violet" style="padding:4px 7px;font-size:11px;" title="1-Click UPI QR" onclick="window.sendStudentRazorpayLinkV710('${esc(eid)}','${esc(s.studentName)}','${esc(s.course)}','${esc(s.branch)}',${Number(s.balanceDueRs || 0)})">⚡</button>` : ''}`
                        : `<button type="button" class="btn700 btn700-soft" style="padding:4px 7px;font-size:11px;" title="Issue/View Certificate" onclick="window.openCertForStudentV751('${esc(eid)}')">🏅</button>`}
                      ${desk === 'AUDIT' ? `<button type="button" class="btn700 btn700-amber" style="padding:4px 7px;font-size:10.5px;" title="Flag Issue Found / Sendback for SS" onclick="document.getElementById('smyk800AStat_${esc(eid)}').value='Issue Found';window.markDeskRowDirtyV920('AUDIT','${esc(eid)}',false)">📤 SS</button>` : ''}
                    </div>
                  </td>
                </tr>
                ${desk === 'AUDIT' ? `
                  <tr id="smyk920ApRow_${esc(eid)}" data-eid="${esc(eid)}" class="smyk920-ap-subrow" data-ap-touched="${isPowerOpen ? '1' : '0'}" style="background:#f5f3ff;display:${isPowerOpen ? 'table-row' : 'none'};">
                    <td></td>
                    <td colspan="9" style="padding:9px 12px;">
                      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;flex-wrap:wrap;gap:6px;">
                        <strong style="font-size:12px;color:#5b21b6;">🛠️ AuditorPowersV228 Multi-Row Profile &amp; @gmail Auto-Healer (<code>${esc(eid)}</code>) — Edits included in "Save All Modified Rows"!</strong>
                        <span class="sev710-pill sev710-info" style="font-size:10.5px;">🔒 Hard Financial Firewall: Fees Read-Only</span>
                      </div>
                      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:7px;">
                        <label style="font-size:10.8px;font-weight:800;">Student Name
                          <input id="smyk800ApName_${esc(eid)}" class="smyk920-cell-input" style="margin-top:2px;" value="${esc(s.studentName)}" oninput="window.markDeskRowDirtyV920('AUDIT','${esc(eid)}',true)" />
                        </label>
                        <label style="font-size:10.8px;font-weight:800;">Student Email (@gamil auto-heal)
                          <input id="smyk800ApEmail_${esc(eid)}" class="smyk920-cell-input" style="margin-top:2px;" value="${esc(s.studentEmail || '')}" placeholder="student@gmail.com" oninput="window.markDeskRowDirtyV920('AUDIT','${esc(eid)}',true)" />
                        </label>
                        <label style="font-size:10.8px;font-weight:800;">2nd Faculty (Optional)
                          <input id="smyk800ApFac2_${esc(eid)}" list="smyk800CanonicalFacultyList" class="smyk920-cell-input" style="margin-top:2px;" value="${esc(s.faculty2 || '')}" placeholder="2nd Trainer ID" oninput="window.markDeskRowDirtyV920('AUDIT','${esc(eid)}',true)" onchange="window.markDeskRowDirtyV920('AUDIT','${esc(eid)}',true)" />
                        </label>
                        <label style="font-size:10.8px;font-weight:800;">Course Title
                          <input id="smyk800ApCourse_${esc(eid)}" class="smyk920-cell-input" style="margin-top:2px;" value="${esc(s.course)}" oninput="window.markDeskRowDirtyV920('AUDIT','${esc(eid)}',true)" />
                        </label>
                        <label style="font-size:10.8px;font-weight:800;">Batch Slot
                          <input id="smyk800ApSlot_${esc(eid)}" class="smyk920-cell-input" style="margin-top:2px;" value="${esc(s.batchSlot || '')}" oninput="window.markDeskRowDirtyV920('AUDIT','${esc(eid)}',true)" />
                        </label>
                      </div>
                    </td>
                  </tr>
                ` : ''}
              `;
            }).join('') || `<tr><td colspan="10" style="padding:20px;text-align:center;color:#64748b;">No students matched this filter/bucket.</td></tr>`}
          </tbody>
        </table>
      </div>

      <div id="smyk920FloatingSaveBar" class="smyk920-floating-save-bar ${dirtyCountInit > 0 ? 'is-visible' : ''}">
        <div style="font-size:13px;font-weight:800;">
          ⚡ <span class="smyk920-dirty-count-num">${dirtyCountInit}</span> student row(s) modified on this page · Keep editing more rows or save all at once (<code>Ctrl+S</code>)
        </div>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn700 btn700-soft" style="padding:6px 12px;font-size:12px;" onclick="window.discardAllDeskDirtyEditsV920()">↺ Discard Unsaved</button>
          <button type="button" id="smyk920FloatSaveAllBtn" class="btn700 btn700-emerald" style="padding:6px 15px;font-size:12.5px;font-weight:900;" onclick="window.saveAllModifiedDeskRowsV920('${desk}')">💾 Save All Modified Rows Now</button>
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;padding:10px 14px;" class="card700">
        <button type="button" class="btn700 btn700-soft" ${data.page <= 1 ? 'disabled' : ''} onclick="window.changeDeskSortOrPageV920('${desk}',null,${data.page - 1})">← Previous Page</button>
        <span style="font-size:12.5px;font-weight:800;">Page ${data.page} of ${data.totalPages} · Showing ${rows.length} of ${(data.totalMatched || 0).toLocaleString('en-IN')} students (${pageSize}/page)</span>
        <button type="button" class="btn700 btn700-soft" ${data.page >= data.totalPages ? 'disabled' : ''} onclick="window.changeDeskSortOrPageV920('${desk}',null,${data.page + 1})">Next Page →</button>
      </div>
    `;
  };

  // Upgraded Students -> ⚡ Bulk Grid Edit (Multi-Row Sortable + Checkboxes + Bulk Apply + Due Expert Conf + Audit Status!)
  window.__smyk920QuickGridSelected = new Set();

  window.toggleQuickGridSelectAllV920 = function (checked) {
    window.__smyk920QuickGridSelected = new Set();
    document.querySelectorAll('input.smyk920-qg-cb').forEach((cb) => {
      cb.checked = checked;
      const eid = cb.getAttribute('data-eid');
      if (checked && eid) window.__smyk920QuickGridSelected.add(eid);
    });
    const el = document.getElementById('smyk920QgSelCnt');
    if (el) el.textContent = String(window.__smyk920QuickGridSelected.size);
  };

  window.toggleQuickGridRowV920 = function (eid, checked) {
    if (checked) window.__smyk920QuickGridSelected.add(eid);
    else window.__smyk920QuickGridSelected.delete(eid);
    const el = document.getElementById('smyk920QgSelCnt');
    if (el) el.textContent = String(window.__smyk920QuickGridSelected.size);
  };

  window.applyQuickGridBulkFillV920 = async function (saveNow) {
    const eids = Array.from(window.__smyk920QuickGridSelected || []);
    if (!eids.length) return toast920('Tick student checkboxes (or ☑ Select All) in Grid Edit first!', true);
    const bDue = (document.getElementById('smyk920QgBulkDue') || {}).value || '';
    const bAud = (document.getElementById('smyk920QgBulkAud') || {}).value || '';
    const bFac = ((document.getElementById('smyk920QgBulkFac') || {}).value || '').trim();
    const bFup = (document.getElementById('smyk920QgBulkFup') || {}).value || '';
    const bNote = ((document.getElementById('smyk920QgBulkNote') || {}).value || '').trim();
    if (!bDue && !bAud && !bFac && !bFup && !bNote) {
      return toast920('Select a Due Conf, Audit Status, Trainer, Follow-Up Date, or Note to bulk-apply!', true);
    }
    eids.forEach((eid) => {
      if (bDue) {
        const el = document.getElementById(`smyk920QgDue_${eid}`);
        if (el) { el.value = bDue; el.style.background = '#fef9c3'; window.markQuickGridDirtyV830(eid, 'dueExpertConf', bDue); }
      }
      if (bAud) {
        const el = document.getElementById(`smyk920QgAud_${eid}`);
        if (el) { el.value = bAud; el.style.background = '#fef9c3'; window.markQuickGridDirtyV830(eid, 'auditStatus', bAud); }
      }
      if (bFac) {
        const el = document.getElementById(`smyk920QgFac_${eid}`);
        if (el) { el.value = bFac; el.style.background = '#fef9c3'; window.markQuickGridDirtyV830(eid, 'faculty', bFac); }
      }
      if (bFup) {
        const el = document.getElementById(`smyk920QgFup_${eid}`);
        if (el) { el.value = bFup; el.style.background = '#fef9c3'; window.markQuickGridDirtyV830(eid, 'followUpDate', bFup); }
      }
      if (bNote) {
        const el = document.getElementById(`smyk920QgNote_${eid}`);
        if (el) { el.value = bNote; el.style.background = '#fef9c3'; window.markQuickGridDirtyV830(eid, 'notes', bNote); }
      }
    });
    if (saveNow) await window.saveStudentsQuickEditGridV830();
    else toast920(`Filled ${eids.length} selected rows in Grid Edit — click "Save All Grid Changes" to commit!`);
  };

  window.renderStudentsQuickEditGridHtmlV830 = function (items) {
    window.__smyk830DirtyGrid = {};
    window.__smyk920QuickGridSelected = new Set();
    const viewer = getViewer910();
    const canAudit = Boolean(viewer.isEffectiveCmd || viewer.isCmd || viewer.isSubAdmin || viewer.isAudit || viewer.isAccounts);
    const curSort = String((window.STATE && window.STATE.studentFilters && window.STATE.studentFilters.sortBy) || 'NEWEST');
    const dueOpts = ['Soon Pay', 'Promised', 'Paid', 'Doubtful', 'Not Reachable', 'Escalated', 'LeftCourse', 'Cancelled'];
    const audOpts = ['Verified OK', 'Pending', 'In Progress', 'Issue Found', 'Escalated', 'Resolved'];

    const qgTh = (lbl, asc, desc) => {
      const active = curSort === asc || curSort === desc;
      const nxt = curSort === asc ? desc : asc;
      const ind = curSort === asc ? (asc.endsWith('_DESC') ? '▼' : '▲') : (curSort === desc ? (desc.endsWith('_ASC') ? '▲' : '▼') : '⇅');
      return `<th class="smyk920-sortable-th ${active ? 'is-sorted' : ''}" onclick="window.STATE.studentFilters.sortBy='${nxt}';window.STATE.studentFilters.page=1;window.renderActiveStage()">${lbl} <span class="smyk920-sort-ind">${ind}</span></th>`;
    };

    return `
      <div class="card700" style="border-top:4px solid #7c3aed;padding:12px 14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <div>
            <strong style="font-size:14.5px;color:#0f172a;">⚡ Multi-Row Bulk Spreadsheet Grid Edit (${(items || []).length} rows open at once)</strong>
            <span id="smyk830DirtyCountBadge" class="sev710-pill sev710-info" style="margin-left:8px;">0 unsaved row(s)</span>
            <div style="font-size:11.5px;color:#475569;margin-top:2px;">Sort any column header, edit many students simultaneously (or select rows to Bulk Apply), and click Save All Grid Changes (<code>Ctrl+S</code>).</div>
          </div>
          <div style="display:flex;gap:7px;">
            <button type="button" class="btn700 btn700-emerald" style="font-weight:900;" onclick="window.saveStudentsQuickEditGridV830()">💾 Save All Grid Changes</button>
            <button type="button" class="btn700 btn700-soft" onclick="window.setStudentViewModeV700('ROWS')">← Exit Grid Mode</button>
          </div>
        </div>

        <div class="smyk920-bulk-apply-bar">
          <strong style="font-size:11.6px;color:#1e3a8a;">⚡ Bulk Apply (<span id="smyk920QgSelCnt">0</span>):</strong>
          <select id="smyk920QgBulkDue" data-smyk920-fast-cell="1" class="filter700-select" style="padding:5px 7px;font-size:11.5px;max-width:150px;">
            <option value="">— [DUE] Conf —</option>
            ${dueOpts.map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join('')}
          </select>
          ${canAudit ? `
            <select id="smyk920QgBulkAud" data-smyk920-fast-cell="1" class="filter700-select" style="padding:5px 7px;font-size:11.5px;max-width:150px;">
              <option value="">— [AUDIT] Status —</option>
              ${audOpts.map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join('')}
            </select>
          ` : ''}
          <input id="smyk920QgBulkFac" class="filter700-input" style="padding:5px 8px;font-size:11.5px;max-width:140px;" placeholder="Set Trainer..." />
          <input id="smyk920QgBulkFup" type="date" class="filter700-input" style="padding:5px 8px;font-size:11.5px;max-width:136px;" title="Next Follow-Up Date" />
          <input id="smyk920QgBulkNote" class="filter700-input" style="padding:5px 8px;font-size:11.5px;flex:1;min-width:150px;" placeholder="Shared Call / Audit Remark..." />
          <button type="button" class="btn700 btn700-soft" style="padding:5px 9px;font-size:11.4px;" onclick="window.applyQuickGridBulkFillV920(false)">📝 Fill</button>
          <button type="button" class="btn700 btn700-violet" style="padding:5px 11px;font-size:11.5px;font-weight:800;" onclick="window.applyQuickGridBulkFillV920(true)">⚡ Apply &amp; Save</button>
        </div>

        <div class="tbl700-wrap">
          <table id="smyk920QuickGridTable" class="tbl700" data-smyk920-bulk-grid="1">
            <thead>
              <tr>
                <th style="width:32px;text-align:center;"><input type="checkbox" onchange="window.toggleQuickGridSelectAllV920(this.checked)" /></th>
                ${qgTh('Student &amp; ID', 'NAME_ASC', 'NEWEST')}
                ${qgTh('Branch &amp; Course', 'BRANCH_ASC', 'COURSE_ASC')}
                ${qgTh('Due (₹)', 'DUE_DESC', 'DUE_ASC')}
                <th>[DUE] Expert Conf</th>
                ${canAudit ? '<th>[AUDIT] Status</th>' : ''}
                ${qgTh('Trainer', 'FACULTY_ASC', 'NEWEST')}
                <th>Batch Slot</th>
                ${qgTh('Next Follow-Up', 'FOLLOWUP_ASC', 'NEWEST')}
                <th>Remarks / Notes</th>
              </tr>
            </thead>
            <tbody>
              ${(items || []).map((s) => {
                const eid = s.enrolmentId;
                const dud = s.dueDesk || {};
                const ad = s.auditDesk || {};
                const curDue = dud.expertConf === 'SoonPay' ? 'Soon Pay' : (dud.expertConf || '');
                const curAud = ad.auditStatus === 'VERIFIED' ? 'Verified OK' : (ad.auditStatus || '');
                return `
                <tr>
                  <td style="text-align:center;"><input type="checkbox" class="smyk920-qg-cb" data-eid="${esc(eid)}" onchange="window.toggleQuickGridRowV920('${esc(eid)}', this.checked)" /></td>
                  <td>
                    <strong style="color:#0071e3;cursor:pointer;" onclick="window.openStudent360DrawerV830('${esc(eid)}')">${esc(s.studentName)}</strong>
                    <div style="font-size:10.8px;color:#64748b;"><code>${esc(eid)}</code> · ${esc(window.formatDdMmmYyyyV910(s.admissionDate))}</div>
                  </td>
                  <td style="font-size:11.5px;"><strong>${esc(shortBranchName910(s.branch))}</strong><div style="font-size:10.8px;color:#64748b;">${esc(s.course)}</div></td>
                  <td style="font-weight:900;color:${s.balanceDueRs > 0 ? '#d97706' : '#059669'};">${inr920(s.balanceDueRs)}</td>
                  <td>
                    <select id="smyk920QgDue_${esc(eid)}" data-smyk920-fast-cell="1" class="smyk920-cell-select" style="width:128px;" onchange="this.style.background='#fef9c3';window.markQuickGridDirtyV830('${esc(eid)}','dueExpertConf',this.value)">
                      <option value="">— Due Conf —</option>
                      ${dueOpts.map((o) => `<option value="${esc(o)}" ${curDue === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}
                    </select>
                  </td>
                  ${canAudit ? `
                  <td>
                    <select id="smyk920QgAud_${esc(eid)}" data-smyk920-fast-cell="1" class="smyk920-cell-select" style="width:124px;" onchange="this.style.background='#fef9c3';window.markQuickGridDirtyV830('${esc(eid)}','auditStatus',this.value)">
                      <option value="">— Audit —</option>
                      ${audOpts.map((o) => `<option value="${esc(o)}" ${curAud === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}
                    </select>
                  </td>` : ''}
                  <td><input id="smyk920QgFac_${esc(eid)}" class="smyk920-cell-input" style="width:125px;" value="${esc(s.faculty || '')}" oninput="this.style.background='#fef9c3';window.markQuickGridDirtyV830('${esc(eid)}','faculty',this.value)" /></td>
                  <td><input class="smyk920-cell-input" style="width:110px;" value="${esc(s.batchSlot || '')}" oninput="this.style.background='#fef9c3';window.markQuickGridDirtyV830('${esc(eid)}','batchSlot',this.value)" /></td>
                  <td>
                    <input id="smyk920QgFup_${esc(eid)}" type="date" class="smyk920-cell-input" style="width:126px;" value="${esc((s.nextFollowUpDate || s.nextDueDate || '').slice(0, 10))}" onchange="this.style.background='#fef9c3';window.markQuickGridDirtyV830('${esc(eid)}','followUpDate',this.value)" />
                  </td>
                  <td><input id="smyk920QgNote_${esc(eid)}" class="smyk920-cell-input" style="width:175px;" value="${esc(s.notes || '')}" placeholder="Call / audit remark..." oninput="this.style.background='#fef9c3';window.markQuickGridDirtyV830('${esc(eid)}','notes',this.value)" /></td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  };

  // ==========================================================================
  // 9. MASTER ORCHESTRATOR LOOP & MUTATION OBSERVER
  // ==========================================================================
  function applyAllV910Upgrades() {
    renderCleanTextPillTopBarV910();
    restoreCharming3DSideBarV910();
    mountRightBottomMuseSakhiV910();
    const stage = document.getElementById('smyk700AppleOsStage') || document.body;
    upgradeAllSelectsToSingleUnifiedComboV910();
    upgradeStudentsTableTo10RowsInlineExpandV910(stage);
    enhanceCorrectionsAndFormsDomV910(stage);
    normalizeDomDatesToDdMmmYyyyV910(stage);
  }

  function bootV910() {
    applyAllV910Upgrades();
    if (window.STATE && window.STATE.activeTab === 'STUDENTS' && ['COUNSELOR_DESK', 'DUE_DESK', 'AUDIT_DESK', 'FEEDBACK_DESK'].includes(window.STATE.subTab && window.STATE.subTab.STUDENTS) && !document.getElementById('smyk920DeskBulkTable')) {
      if (typeof window.renderActiveStage === 'function') setTimeout(() => window.renderActiveStage(), 40);
    }
    setTimeout(applyAllV910Upgrades, 180);
    setTimeout(() => {
      applyAllV910Upgrades();
      refreshActionsCountV910();
    }, 550);

    let raf910 = null;
    let applying910 = false;
    const run910 = () => {
      if (applying910 || (typeof document !== 'undefined' && document.hidden)) return;
      applying910 = true;
      try { applyAllV910Upgrades(); } finally { setTimeout(() => { applying910 = false; }, 60); }
    };
    // CLS=0: Zero MutationObserver DOM thrashing — apply deterministically once per stage-rendered frame
    window.addEventListener('samyak:stage-rendered', () => {
      if (raf910) cancelAnimationFrame(raf910);
      raf910 = requestAnimationFrame(() => {
        run910();
        refreshActionsCountV910();
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootV910);
  } else {
    bootV910();
  }

  // v9.6.0: Right-Edge Quick Shortcut for Official Courses & Fee Schedule + Fixed Subtab Anti-Shift Lock
  function ensureRightEdgeCoursesFeesShortcutV960() {
    return; // v9.8.2: consolidated cleanly into 36px Right-Edge Micro-Dock
    if (!document.body) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'smyk960RightEdgeCoursesBtn';
    btn.className = 'smyk960-right-edge-courses-btn';
    btn.title = 'Open Official Courses, Fee Schedule & 4-Page Brochures';
    btn.innerHTML = '<span>📚</span><span>Courses &amp; Fees</span>';
    btn.onclick = function () {
      if (window.navV700) window.navV700('FEES');
    };
    document.body.appendChild(btn);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ensureRightEdgeCoursesFeesShortcutV960);
  } else {
    setTimeout(ensureRightEdgeCoursesFeesShortcutV960, 400);
  }

})();
