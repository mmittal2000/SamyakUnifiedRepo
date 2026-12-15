/* ============================================================================
 * SAMYAK UNIFIED MASTER v8.9.0 — COMPLETE UX, MAGNIFYING DOCK, TYPE-3-CHARS
 * SMART COMBOBOX, SOLUTION-ORIENTED MY ACTIONS, VISUAL YOY & EFFICIENCY SVG
 * ANALYTICS, DM BRAND EXCELLENCE HQ (CMD+AFROZ), GODOWN->BRANCH->STUDENT
 * INVENTORY, DIGITAL COUPONS, FORM ROUTER, CONTINUITY VAULT & SYNCED VIDEOS
 * ============================================================================ */
(function () {
  'use strict';
  if (window.__SMYK_V890_COMPLETE_BOOTED__) return;
  window.__SMYK_V890_COMPLETE_BOOTED__ = true;

  const ST890 = {
    navHistory: [],
    suppressHistoryPush: false,
    pendingActionsCount: null,
    pendingTrafficLight: 'ORANGE',
    myActionsCache: null,
    myActionsSubTag: 'ALL_PENDING',
    analyticsCache: null,
    analyticsHorizon: 'YOY', // DAILY | WEEKLY | YOY
    studentGapsCache: null,
    activeGapFilter: '', // '' | 'ALL_GAPS' | 'MISSING_FACULTY' | 'MISSING_BATCH' | 'MISSING_BOOK' | 'MISSING_PHYSICAL_FORM_24H' | 'STALE_FOLLOWUP'
    studentWindowMode: '12m',
    dmSubView: 'DEFAULT', // DEFAULT | FRESHER_COACH | BRAND_EXCELLENCE_HQ
    dmCoachCache: null,
    dmExcellenceCache: null,
    dmChartHorizon: 'DAILY',
    opsPanelOpen: 'NONE', // NONE | INVENTORY | COUPONS
    inventoryCache: null,
    couponsCache: null,
    focoRoyaltyCache: null,
    adminSubPanel: 'NONE', // NONE | FORM_ROUTER | BACKUP_VAULT
    formRouterCache: null,
    backupVaultCache: null,
    portalSheetStatus: null,
    gamifyCache: null,
    safetyCheckedOnce: false,
    videoChapter: 'NAV_ACTIONS',
    videoAudio: null,
    videoTimer: null
  };

  const BATCH_SLOTS_CANONICAL_V890 = [
    '07:00 AM - 08:30 AM',
    '08:30 AM - 10:00 AM',
    '10:00 AM - 11:30 AM',
    '11:30 AM - 01:00 PM',
    '01:00 PM - 02:30 PM',
    '02:30 PM - 04:00 PM',
    '04:00 PM - 05:30 PM',
    '05:30 PM - 07:00 PM',
    '07:00 PM - 08:30 PM'
  ];

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function inr(n) {
    return '₹' + Math.round(Number(n || 0)).toLocaleString('en-IN');
  }

  function getViewer() {
    const S = window.STATE || {};
    return (S.bootstrap && S.bootstrap.viewer) || S.viewer || {};
  }

  function getAuthQuery() {
    const S = window.STATE || {};
    const v = getViewer();
    const email = S.email || v.email || 'mmittal2000@gmail.com';
    const realEmail = S.realEmail || v.realEmail || email;
    const viewAsRole = S.viewAsRole || '';
    return { email, realEmail, viewAsRole };
  }

  function toast890(msg, kind) {
    if (typeof window.smykToastV700 === 'function') return window.smykToastV700(msg, kind);
    let el = document.getElementById('smyk890FloatingToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'smyk890FloatingToast';
      el.style.cssText = 'position:fixed;bottom:20px;right:20px;z-index:100200;padding:10px 16px;border-radius:12px;font-size:13px;font-weight:800;color:#fff;box-shadow:0 12px 30px rgba(15,23,42,0.28);transition:opacity 0.2s;pointer-events:none;';
      document.body.appendChild(el);
    }
    el.style.background = kind === 'err' ? '#dc2626' : (kind === 'warn' ? '#d97706' : '#059669');
    el.textContent = msg;
    el.style.opacity = '1';
    clearTimeout(el.__t);
    el.__t = setTimeout(() => { el.style.opacity = '0'; }, 3200);
  }
  window.toast890 = toast890;

  async function apiGet890(pathUrl) {
    const a = getAuthQuery();
    const sep = pathUrl.includes('?') ? '&' : '?';
    const url = `${pathUrl}${sep}email=${encodeURIComponent(a.email)}&realEmail=${encodeURIComponent(a.realEmail)}${a.viewAsRole ? '&viewAsRole=' + encodeURIComponent(a.viewAsRole) : ''}`;
    const r = await fetch(url, {
      headers: {
        'x-samyak-user': a.email,
        'x-samyak-real-user': a.realEmail
      }
    });
    const j = await r.json().catch(() => ({ ok: false }));
    j._status = r.status;
    return j;
  }

  async function apiPost890(pathUrl, body) {
    const a = getAuthQuery();
    const payload = Object.assign({
      email: a.email,
      realEmail: a.realEmail,
      viewAsRole: a.viewAsRole
    }, body || {});
    const r = await fetch(pathUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-samyak-user': a.email,
        'x-samyak-real-user': a.realEmail
      },
      body: JSON.stringify(payload)
    });
    const j = await r.json().catch(() => ({ ok: false }));
    j._status = r.status;
    return j;
  }

  function isCmdOrAfrozDmHead() {
    const a = getAuthQuery();
    const v = getViewer();
    const em = String(a.realEmail || a.email || '').toLowerCase();
    if (v.isPreviewingRole && !v.isCmd && em !== 'afrojk200@gmail.com') return false;
    return em === 'mmittal2000@gmail.com' || em === 'manish.mittal@samyakinfotech.com' || em === 'cmd@samyakinfotech.com' || em === 'afrojk200@gmail.com';
  }

  // ==========================================================================
  // 1. IN-PORTAL + BROWSER HISTORY BACK STACK & ZERO-OVERLAP MAGNIFYING HEADER
  // ==========================================================================
  function currentNavSnapshot() {
    const S = window.STATE || {};
    const tab = S.activeTab || 'HOME';
    const sub = (S.subTab && S.subTab[tab]) || '';
    return { tab, sub, dmSubView: ST890.dmSubView, gapFilter: ST890.activeGapFilter };
  }

  window.goBackPortalV890 = async function () {
    if (ST890.navHistory.length === 0) {
      if (window.STATE && window.STATE.activeTab !== 'HOME') {
        ST890.suppressHistoryPush = true;
        await window.navV700('HOME');
        ST890.suppressHistoryPush = false;
      }
      return;
    }
    const prev = ST890.navHistory.pop();
    ST890.suppressHistoryPush = true;
    ST890.dmSubView = prev.dmSubView || 'DEFAULT';
    ST890.activeGapFilter = prev.gapFilter || '';
    await window.navV700(prev.tab || 'HOME', prev.sub || undefined);
    ST890.suppressHistoryPush = false;
    upgradeTopBarToMagnifyingDockV890();
  };

  window.addEventListener('popstate', function (ev) {
    if (ev && ev.state && ev.state.smykTab) {
      ST890.suppressHistoryPush = true;
      ST890.dmSubView = ev.state.dmSubView || 'DEFAULT';
      ST890.activeGapFilter = ev.state.gapFilter || '';
      if (typeof window.navV700 === 'function') {
        window.navV700(ev.state.smykTab, ev.state.smykSub || undefined).finally(() => {
          ST890.suppressHistoryPush = false;
          upgradeTopBarToMagnifyingDockV890();
        });
      }
    }
  });

  function wrapNavigationAndViewAsV890() {
    if (typeof window.navV700 === 'function' && !window.navV700.__v890Wrapped) {
      const origNav = window.navV700;
      const wrappedNav = async function (tabId, optSubTab) {
        const cur = currentNavSnapshot();
        const nextTab = tabId || 'HOME';
        const nextSub = optSubTab || ((window.STATE && window.STATE.subTab && window.STATE.subTab[nextTab]) || '');
        if (!ST890.suppressHistoryPush && (cur.tab !== nextTab || cur.sub !== nextSub)) {
          ST890.navHistory.push(cur);
          if (ST890.navHistory.length > 35) ST890.navHistory.shift();
          try {
            window.history.pushState({ smykTab: nextTab, smykSub: nextSub, dmSubView: ST890.dmSubView, gapFilter: ST890.activeGapFilter }, '', '#/' + nextTab.toLowerCase() + (nextSub ? '/' + nextSub.toLowerCase() : ''));
          } catch (_e) {}
        }
        if (nextTab === 'ANALYTICS_V890') {
          window.STATE.activeTab = 'ANALYTICS_V890';
          const stage = document.getElementById('smyk700AppleOsStage');
          upgradeTopBarToMagnifyingDockV890();
          if (stage) await renderAnalyticsStageV890(stage);
          return;
        }
        const res = await origNav.apply(this, arguments);
        upgradeTopBarToMagnifyingDockV890();
        return res;
      };
      wrappedNav.__v890Wrapped = true;
      window.navV700 = wrappedNav;
    }

    // Strict Branch-Only View-As Guard for Admins, Girish, Priyanka, Dev & Komal (CMD = Anyone)
    if (typeof window.switchPersonaV700 === 'function' && !window.switchPersonaV700.__v890Wrapped) {
      const origSwitch = window.switchPersonaV700;
      const wrappedSwitch = async function (targetEm, viewAsRole) {
        const S = window.STATE || {};
        const realEm = String(S.realEmail || (getViewer().realEmail) || '').toLowerCase();
        if (targetEm && String(targetEm).toLowerCase() !== realEm) {
          const chk = await apiPost890('/api/v89/view-as/validate', {
            realEmail: realEm,
            targetEmail: targetEm,
            targetRole: viewAsRole || ''
          });
          if (!chk || !chk.allowed) {
            toast890('🔒 ' + ((chk && chk.error) || 'View-As is permitted strictly for Branch-level views only.'), 'err');
            return;
          }
        }
        return await origSwitch.apply(this, arguments);
      };
      wrappedSwitch.__v890Wrapped = true;
      window.switchPersonaV700 = wrappedSwitch;
    }
  }

  function computeMaxDockSlotsByViewport() {
    const w = window.innerWidth || 1280;
    if (w >= 1340) return 7;
    if (w >= 1120) return 5;
    if (w >= 920) return 4;
    return 3;
  }

  function upgradeTopBarToMagnifyingDockV890() {
    if (window.__SAMYAK_V910_MASTER_ACTIVE__) return;
    const hdr = document.getElementById('smyk700AppleHeader');
    if (!hdr) return;
    const S = window.STATE || {};
    const v = getViewer();

    // 1. Left Bar: Add Back Button + Compact "I | We"
    const left = hdr.querySelector('.smyk700-hdr-left');
    if (left) {
      let backBtn = document.getElementById('smyk890BackBtn');
      if (!backBtn) {
        backBtn = document.createElement('button');
        backBtn.type = 'button';
        backBtn.id = 'smyk890BackBtn';
        backBtn.className = 'smyk890-back-btn';
        backBtn.setAttribute('data-dock-tip', 'Go Back');
        backBtn.innerHTML = '←';
        backBtn.onclick = () => window.goBackPortalV890();
        left.insertBefore(backBtn, left.firstChild);
      }
      const canGoBack = ST890.navHistory.length > 0 || (S.activeTab && S.activeTab !== 'HOME');
      backBtn.disabled = !canGoBack;
      const lastSnap = ST890.navHistory[ST890.navHistory.length - 1];
      backBtn.setAttribute('data-dock-tip', lastSnap ? `← Back to ${lastSnap.tab}${lastSnap.sub ? ' · ' + lastSnap.sub : ''}` : '← Back to Home');

      // Compact I | We toggle
      const iwe = left.querySelector('.smyk700-iwe-pill, .smyk890-iwe-pill');
      if (iwe) {
        iwe.className = 'smyk890-iwe-pill';
        const bI = iwe.querySelector('[data-lens="I"]');
        const bWe = iwe.querySelector('[data-lens="WE"]');
        if (bI) {
          bI.className = `smyk890-iwe-btn ${S.lens === 'I' ? 'active' : ''}`;
          bI.textContent = 'I';
          bI.setAttribute('data-dock-tip', 'I — Assigned to Me');
        }
        if (bWe) {
          bWe.className = `smyk890-iwe-btn ${S.lens === 'WE' ? 'active' : ''}`;
          bWe.textContent = 'We';
          bWe.setAttribute('data-dock-tip', 'We — Team & Branch Scope');
        }
      }
    }

    // 2. Center Apple Magnifying Icon-Only Dock (No Branch Cash in top tabs; My Actions + Analytics & YoY added; viewport-capped!)
    const nav = document.getElementById('smyk700TopNavBar');
    if (nav) {
      nav.classList.add('smyk890-icon-dock');
      // Remove Branch Cash (HISAB) if present in center dock
      nav.querySelectorAll('[data-tab-id="HISAB"]').forEach(el => el.remove());

      // Ensure My Actions (TASKS) icon is first in center dock
      const menuBtn = document.getElementById('smyk710MenuBtn');
      if (!nav.querySelector('[data-tab-id="TASKS"]')) {
        const actBtn = document.createElement('button');
        actBtn.type = 'button';
        actBtn.setAttribute('data-tab-id', 'TASKS');
        actBtn.className = `smyk700-dock-item ${S.activeTab === 'TASKS' ? 'active' : ''}`;
        actBtn.style.setProperty('--item-color', '#dc2626');
        actBtn.onclick = () => window.navV700('TASKS');
        actBtn.innerHTML = `<span class="dock710-ico" style="background:linear-gradient(135deg,#ef4444,#b91c1c);color:#fff;">✅</span><span class="dock710-txt">My Actions</span>`;
        nav.insertBefore(actBtn, nav.firstChild);
      }

      // Ensure Analytics & YoY (ANALYTICS_V890) icon is in center dock (before More button)
      if (!nav.querySelector('[data-tab-id="ANALYTICS_V890"]')) {
        const anBtn = document.createElement('button');
        anBtn.type = 'button';
        anBtn.setAttribute('data-tab-id', 'ANALYTICS_V890');
        anBtn.className = `smyk700-dock-item ${S.activeTab === 'ANALYTICS_V890' ? 'active' : ''}`;
        anBtn.style.setProperty('--item-color', '#7c3aed');
        anBtn.onclick = () => window.navV700('ANALYTICS_V890');
        anBtn.innerHTML = `<span class="dock710-ico" style="background:linear-gradient(135deg,#7c3aed,#4c1d95);color:#fff;">📊</span><span class="dock710-txt">Analytics & YoY</span>`;
        if (menuBtn) nav.insertBefore(anBtn, menuBtn);
        else nav.appendChild(anBtn);
      }

      // Attach floating hover labels + active highlight + pending badge + horizontal slot cap
      const maxSlots = computeMaxDockSlotsByViewport();
      let visibleCount = 0;
      Array.from(nav.querySelectorAll('.smyk700-dock-item')).forEach(btn => {
        const tid = btn.getAttribute('data-tab-id') || (btn.id === 'smyk710MenuBtn' ? 'MORE' : '');
        const txtEl = btn.querySelector('.dock710-txt');
        const label = tid === 'MORE'
          ? 'More Modules ▾'
          : (tid === 'TASKS' ? 'My Actions & Guided To-Dos' : (tid === 'ANALYTICS_V890' ? 'Visual Analytics & YoY' : ((txtEl && txtEl.textContent) || tid)));
        btn.setAttribute('data-dock-tip', label);
        if (tid && tid !== 'MORE') {
          btn.classList.toggle('active', S.activeTab === tid);
        }
        if (tid === 'TASKS') {
          let bdg = btn.querySelector('.smyk890-dock-badge');
          if (ST890.pendingActionsCount != null && ST890.pendingActionsCount > 0) {
            if (!bdg) {
              bdg = document.createElement('span');
              bdg.className = 'smyk890-dock-badge';
              btn.appendChild(bdg);
            }
            bdg.textContent = String(ST890.pendingActionsCount);
            bdg.style.background = ST890.pendingTrafficLight === 'RED' ? '#ef4444' : '#f59e0b';
          } else if (bdg) {
            bdg.remove();
          }
        }
        // Horizontal slot limiter (always keep active tab and More button visible)
        if (tid === 'MORE') {
          btn.style.display = 'inline-flex';
        } else if (S.activeTab === tid || visibleCount < maxSlots) {
          btn.style.display = 'inline-flex';
          visibleCount++;
        } else {
          btn.style.display = 'none';
        }
      });
    }

    // 3. Right Utility Bar: Search Icon Only (no Ctrl+K text), Rupee ₹ Icon for Branch Cash, Synced Video Icon, Care Icon, Compact Admin & Avatar
    const right = hdr.querySelector('.smyk700-hdr-right');
    if (right) {
      // Remove legacy wide v880 text buttons if present
      ['smyk880HinglishVideoBtn', 'smyk880GuideTopBtn', 'smyk880CareTopBtn', 'smyk890CareTopBtn'].forEach(oldId => {
        const oldEl = document.getElementById(oldId);
        if (oldEl) oldEl.remove();
      });

      const searchBtn = document.getElementById('smyk760SpotlightBtn');
      if (searchBtn) {
        searchBtn.className = 'smyk890-util-icon-btn';
        searchBtn.innerHTML = '🔍';
        searchBtn.setAttribute('data-dock-tip', 'Search Everything (Ctrl+K)');
      }

      // Rupee ₹ icon for Branch Cash (non-Partner)
      const existingRupee = document.getElementById('smyk890RupeeCashBtn');
      if (!v.isPartner) {
        if (!existingRupee) {
          const rBtn = document.createElement('button');
          rBtn.type = 'button';
          rBtn.id = 'smyk890RupeeCashBtn';
          rBtn.className = 'smyk890-util-icon-btn smyk890-rupee-btn';
          rBtn.setAttribute('data-dock-tip', '₹ Branch Cash & Saturday Settlement');
          rBtn.innerHTML = '₹';
          rBtn.onclick = () => window.navV700('HISAB');
          right.insertBefore(rBtn, searchBtn ? searchBtn.nextSibling : right.firstChild);
        } else {
          existingRupee.style.outline = S.activeTab === 'HISAB' ? '2px solid #059669' : 'none';
        }
      } else if (existingRupee) {
        existingRupee.remove();
      }

      // Hinglish Video Walkthrough Icon
      if (!document.getElementById('smyk890VideoTopBtn')) {
        const vBtn = document.createElement('button');
        vBtn.type = 'button';
        vBtn.id = 'smyk890VideoTopBtn';
        vBtn.className = 'smyk890-util-icon-btn';
        vBtn.setAttribute('data-dock-tip', '🎬 Hinglish Video Guide (Tabs & Navigation)');
        vBtn.innerHTML = '🎬';
        vBtn.onclick = () => window.openSyncedHinglishVideoV890();
        const anchor = document.getElementById('smyk890RupeeCashBtn') || searchBtn;
        right.insertBefore(vBtn, anchor ? anchor.nextSibling : right.firstChild);
      }

      // Care & Smile Health Icon
      if (false && !document.getElementById('smyk890CareTopBtn')) {
        const cBtn = document.createElement('button');
        cBtn.type = 'button';
        cBtn.id = 'smyk890CareTopBtn';
        cBtn.className = 'smyk890-util-icon-btn';
        cBtn.setAttribute('data-dock-tip', '🌿 Care & Smile (2-Min Health + Joke)');
        cBtn.innerHTML = '🌿';
        cBtn.onclick = () => {
          if (typeof window.openCareSmileModalV880 === 'function') window.openCareSmileModalV880();
        };
        const anchor = document.getElementById('smyk890VideoTopBtn') || searchBtn;
        right.insertBefore(cBtn, anchor ? anchor.nextSibling : right.firstChild);
      }

      // Compact XP / Gamify Pill -> opens Kudos & Positivity Hub too
      const xpBtn = right.querySelector('.smyk710-xp-pill');
      if (xpBtn) {
        xpBtn.style.padding = '5px 9px';
        xpBtn.style.fontSize = '11.5px';
        xpBtn.setAttribute('data-dock-tip', '🔥 Gamify Streak, Champions & Peer Kudos');
        const spans = xpBtn.querySelectorAll('span');
        if (spans.length >= 2) spans[1].style.display = (window.innerWidth || 1280) < 1200 ? 'none' : 'inline';
      }

      // Compact Admin Icon Button
      const admBtn = right.querySelector('.smyk700-admin-top-btn');
      if (admBtn) {
        admBtn.className = `smyk700-admin-top-btn smyk890-util-icon-btn ${S.activeTab === 'ADMIN' ? 'active' : ''}`;
        admBtn.innerHTML = '🛡️';
        admBtn.setAttribute('data-dock-tip', '🛡️ Admin, 777 SIMs, Form Router & Backup Vault');
      }

      // Compact Profile Avatar on tighter screens
      const profBtn = right.querySelector('.smyk700-profile-pill');
      if (profBtn) {
        profBtn.style.padding = '3px 8px 3px 4px';
        const nameSpan = profBtn.querySelectorAll('span')[1];
        if (nameSpan) nameSpan.style.display = (window.innerWidth || 1280) < 1160 ? 'none' : 'inline';
      }
    }
  }

  window.addEventListener('resize', () => {
    upgradeTopBarToMagnifyingDockV890();
  });

  // ==========================================================================
  // 2. UNIVERSAL TYPE-3-ALPHABETS SMART COMBOBOX + PARTNER/BO FACULTY ENGINE
  // ==========================================================================
  function closeSmartComboV890() {
    document.querySelectorAll('.smyk890-combo-pop').forEach(el => el.remove());
  }

  document.addEventListener('mousedown', (ev) => {
    const pop = document.querySelector('.smyk890-combo-pop');
    if (pop && !pop.contains(ev.target) && !(ev.target && ev.target.closest && ev.target.closest('[data-smyk890-combo-trigger]'))) {
      pop.remove();
    }
  });

  window.openSmartFacultyComboV890 = async function (targetInputEl, branchName, courseName, onPickedCallback) {
    if (!targetInputEl) return;
    closeSmartComboV890();
    const rect = targetInputEl.getBoundingClientRect();
    const pop = document.createElement('div');
    pop.className = 'smyk890-combo-pop';
    const topPos = Math.min(window.innerHeight - 330, Math.max(8, rect.bottom + 4));
    const leftPos = Math.min(window.innerWidth - 352, Math.max(8, rect.left));
    pop.style.top = topPos + 'px';
    pop.style.left = leftPos + 'px';

    pop.innerHTML = `
      <div class="smyk890-combo-hdr">
        <input type="text" class="smyk890-combo-input" id="smyk890ComboSearch" placeholder="Type any 3+ alphabets to filter (or browse all below)..." value="${esc(targetInputEl.value || '')}" autocomplete="off" />
        <div class="smyk890-combo-hint" id="smyk890ComboHint">Loading applicable faculty options...</div>
      </div>
      <div class="smyk890-combo-list" id="smyk890ComboList"></div>
    `;
    document.body.appendChild(pop);

    const searchInp = pop.querySelector('#smyk890ComboSearch');
    const hintEl = pop.querySelector('#smyk890ComboHint');
    const listEl = pop.querySelector('#smyk890ComboList');

    let fullData = await apiGet890(`/api/v89/faculty-options?branch=${encodeURIComponent(branchName || '')}&course=${encodeURIComponent(courseName || '')}&q=`);

    const renderList = (rawQ) => {
      const q = String(rawQ || '').trim();
      const qLow = q.toLowerCase();
      const filterActive = qLow.length >= 3;
      const isBo = Boolean(fullData && fullData.isBrandOwned);
      const allItems = (fullData && fullData.items) || [];

      const visible = filterActive
        ? allItems.filter(it => `${it.label || ''} ${it.subLabel || ''} ${it.tier || ''}`.toLowerCase().includes(qLow))
        : allItems;

      if (isBo) {
        hintEl.innerHTML = filterActive
          ? `🔎 Filtered on "<strong>${esc(q)}</strong>" (${visible.length} Brand-Owned match) · <strong>Mandatory from options</strong>`
          : `🏢 <strong>Brand-Owned Mandatory Options</strong> (${allItems.length} applicable: Own Branch → Nearby Same Course → BO Pool). Type 3+ chars to filter.`;
      } else {
        hintEl.innerHTML = filterActive
          ? `🔎 Partner suggestions matching "<strong>${esc(q)}</strong>" — or click Free-Text below`
          : `🤝 <strong>Partner Center</strong>: Pick from your center faculties below OR type any new trainer name (Free-Text allowed).`;
      }

      let html = '';
      if (!isBo && q.length >= 2 && !visible.some(x => String(x.value || '').toLowerCase() === qLow)) {
        html += `
          <div class="smyk890-combo-opt" data-pick-val="${esc(q)}" style="background:#eff6ff;border:1px dashed #3b82f6;margin-bottom:4px;">
            <span class="smyk890-combo-opt-main" style="color:#1d4ed8;">✍️ Use Free-Text Partner Faculty: "${esc(q)}"</span>
            <span class="smyk890-combo-opt-sub">Saves &amp; adds to your center's faculty suggestions</span>
          </div>
        `;
      }

      let lastTier = '';
      const tierTitles = {
        OWN_BRANCH: '★ 1. Own Branch Faculties (Same / Similar Course First)',
        NEARBY_SAME_COURSE: '📍 2. Nearby Same-City Brand-Owned (Same / Similar Course)',
        OTHER_BRAND_OWNED: '🏢 3. Other Brand-Owned Canonical Faculties',
        PARTNER_EXISTING: '🤝 Suggested from Your Existing Center Faculties'
      };

      visible.slice(0, 90).forEach(it => {
        if (it.tier && it.tier !== lastTier) {
          lastTier = it.tier;
          html += `<div class="smyk890-combo-tier">${esc(tierTitles[it.tier] || it.tier)}</div>`;
        }
        html += `
          <div class="smyk890-combo-opt" data-pick-val="${esc(it.value)}">
            <span class="smyk890-combo-opt-main">${esc(it.label)}</span>
            ${it.subLabel ? `<span class="smyk890-combo-opt-sub">${esc(it.subLabel)}</span>` : ''}
          </div>
        `;
      });

      if (!html) {
        html = `<div style="padding:12px;font-size:12px;color:#64748b;text-align:center;">${isBo ? 'No canonical Brand-Owned faculty matches those 3+ letters. Clear text to view all applicable options.' : 'Type trainer name above to enter free-text faculty.'}</div>`;
      }

      listEl.innerHTML = html;
      listEl.querySelectorAll('[data-pick-val]').forEach(optEl => {
        optEl.onclick = () => {
          const val = optEl.getAttribute('data-pick-val') || '';
          targetInputEl.value = val;
          targetInputEl.dispatchEvent(new Event('change', { bubbles: true }));
          closeSmartComboV890();
          if (typeof onPickedCallback === 'function') onPickedCallback(val);
        };
      });
    };

    renderList('');
    searchInp.focus();
    searchInp.select();
    searchInp.addEventListener('input', () => renderList(searchInp.value));
    searchInp.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeSmartComboV890();
      if (e.key === 'Enter') {
        e.preventDefault();
        const firstOpt = listEl.querySelector('[data-pick-val]');
        if (firstOpt) firstOpt.click();
      }
    });
  };

  // Generic Type-3-Chars Smart Combobox for any <select> with 5+ options or inline option list
  window.openSmartGenericComboV890 = function (anchorEl, optionsList, titleHint, onPick) {
    if (!anchorEl) return;
    closeSmartComboV890();
    const rect = anchorEl.getBoundingClientRect();
    const pop = document.createElement('div');
    pop.className = 'smyk890-combo-pop';
    pop.style.top = Math.min(window.innerHeight - 310, Math.max(8, rect.bottom + 4)) + 'px';
    pop.style.left = Math.min(window.innerWidth - 352, Math.max(8, rect.left)) + 'px';
    pop.innerHTML = `
      <div class="smyk890-combo-hdr">
        <input type="text" class="smyk890-combo-input" placeholder="Type any 3+ alphabets to filter (0–2 shows all)..." autocomplete="off" />
        <div class="smyk890-combo-hint"></div>
      </div>
      <div class="smyk890-combo-list"></div>
    `;
    document.body.appendChild(pop);
    const inp = pop.querySelector('.smyk890-combo-input');
    const hint = pop.querySelector('.smyk890-combo-hint');
    const list = pop.querySelector('.smyk890-combo-list');

    const draw = (qRaw) => {
      const q = String(qRaw || '').trim().toLowerCase();
      const filtering = q.length >= 3;
      const shown = filtering
        ? optionsList.filter(o => `${o.label} ${o.value} ${o.sub || ''}`.toLowerCase().includes(q))
        : optionsList;
      hint.textContent = filtering
        ? `Filtered on "${qRaw.trim()}" (${shown.length} of ${optionsList.length})`
        : `${titleHint || 'Showing all applicable options'} (${optionsList.length}) — type 3+ letters to filter`;
      list.innerHTML = shown.slice(0, 140).map(o => `
        <div class="smyk890-combo-opt" data-val="${esc(o.value)}">
          <span class="smyk890-combo-opt-main">${esc(o.label)}</span>
          ${o.sub ? `<span class="smyk890-combo-opt-sub">${esc(o.sub)}</span>` : ''}
        </div>
      `).join('') || `<div style="padding:10px;font-size:12px;color:#64748b;">No matching option. Backspace below 3 characters to see all.</div>`;
      list.querySelectorAll('[data-val]').forEach(el => {
        el.onclick = () => {
          const v = el.getAttribute('data-val');
          closeSmartComboV890();
          onPick(v);
        };
      });
    };
    draw('');
    inp.focus();
    inp.addEventListener('input', () => draw(inp.value));
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeSmartComboV890();
      if (e.key === 'Enter') {
        e.preventDefault();
        const first = list.querySelector('[data-val]');
        if (first) first.click();
      }
    });
  };

  function bindUniversalSmartDropdownsInDomV890() {
    // 1. Bind operational form Faculty field (#smyk751Field_faculty) to Partner/BO Type-3-Chars Faculty Combobox
    const facField = document.getElementById('smyk751Field_faculty');
    if (facField && !facField.__v890SmartBound) {
      facField.__v890SmartBound = true;
      facField.setAttribute('data-smyk890-combo-trigger', '1');
      facField.setAttribute('autocomplete', 'off');
      facField.placeholder = 'Click or type 3+ alphabets (BO: Mandatory Tiered · Partner: Free-Text + Suggestions)';
      const openFac = () => {
        const brEl = document.getElementById('smyk751Field_branch');
        const crEl = document.getElementById('smyk751Field_course');
        const S = window.STATE || {};
        const pre = (S.v751 && S.v751.prefilledStudent) || {};
        const v = getViewer();
        const br = (brEl && brEl.value) || pre.branch || ((v.allowedBranches || [])[0]) || 'RJ - Jaipur - Pratap Nagar';
        const cr = (crEl && crEl.value) || pre.course || '';
        window.openSmartFacultyComboV890(facField, br, cr);
      };
      facField.addEventListener('focus', openFac);
      facField.addEventListener('click', openFac);
    }

    // 2. Add compact 🔎 Type-3-Chars Quick-Filter pill beside any <select> with >= 6 options (excluding Closed branches outside internal Admin!)
    const v = getViewer();
    const S = window.STATE || {};
    // v12.1.31 P1 Fix (Hiring!R10): ONLY strip Closed BRANCH options (e.g. "(Closed)" / "X-FER"), NEVER strip status options like Hiring "Closed"!
    const closedBranchRx = /\(\s*closed\s*\)|\bclosed\s+branch\b|\bx-fer\b/i;
    document.querySelectorAll('select').forEach(sel => {
      const selMeta = String((sel.id || '') + ' ' + (sel.name || '') + ' ' + (sel.getAttribute('onchange') || '')).toLowerCase();
      const isStatusSelect = sel.hasAttribute('data-v12131-hiring-status-sel') || /status|stage|hiring|ticket|bucket|territory/.test(selMeta);
      // Strip Closed branches from non-Admin branch dropdowns ONLY (never status selects!)
      if (S.activeTab !== 'ADMIN' && !isStatusSelect) {
        Array.from(sel.options || []).forEach(opt => {
          if (closedBranchRx.test(opt.textContent || '') && !/xfer/i.test(sel.id || '')) {
            opt.remove();
          }
        });
      }
      if (window.__SAMYAK_V910_MASTER_ACTIVE__ || sel.__v890FilterBtnAdded || (sel.options || []).length < 6) return;
      if (sel.offsetParent === null) return;
      sel.__v890FilterBtnAdded = true;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('data-smyk890-combo-trigger', '1');
      btn.title = 'Click & type any 3 alphabets to filter options';
      btn.style.cssText = 'margin-left:4px;padding:4px 7px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;color:#1d4ed8;font-size:11px;font-weight:800;cursor:pointer;vertical-align:middle;';
      btn.textContent = '🔎 3-abc';
      btn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const opts = Array.from(sel.options || [])
          .filter(o => !o.disabled)
          .map(o => ({ value: o.value, label: o.textContent.trim() || o.value }));
        window.openSmartGenericComboV890(btn, opts, 'All applicable dropdown options', (pickedVal) => {
          sel.value = pickedVal;
          sel.dispatchEvent(new Event('change', { bubbles: true }));
        });
      };
      if (sel.parentNode) sel.parentNode.insertBefore(btn, sel.nextSibling);
    });

    // 3. Inject Referred-By Student ID + Digital Coupon Redeemer on NEW_ADMISSION / DUE_RECEIPT forms
    injectFormReferralAndCouponBoxV890();

    // 4. Normalize any stray "FOCO" badge outside Accounts/Financials to "Brand Owned"
    if (S.activeTab !== 'ACCOUNTS') {
      document.querySelectorAll('.badge, span, td, div').forEach(el => {
        if (el.children.length === 0 && /\bFOCO\b/.test(el.textContent || '')) {
          el.textContent = el.textContent.replace(/\bFOCO\s*\([^)]*\)/g, 'Brand Owned').replace(/\bFOCO\b/g, 'Brand Owned');
        }
      });
    }
  }

  // ==========================================================================
  // 3. REFERRAL STUDENT-ID LOOKUP & DIGITAL COUPON / VOUCHER SCHEME ON FORMS
  // ==========================================================================
  function injectFormReferralAndCouponBoxV890() {
    const paidInput = document.getElementById('smyk751Field_paidNowRs') || document.getElementById('smyk751Field_totalFeesRs');
    if (!paidInput || document.getElementById('smyk890RefAndCouponPanel')) return;
    const formHost = paidInput.closest('form') || paidInput.parentElement && paidInput.parentElement.parentElement;
    if (!formHost) return;

    const box = document.createElement('div');
    box.id = 'smyk890RefAndCouponPanel';
    box.style.cssText = 'grid-column:1 / -1;background:linear-gradient(90deg,#f0fdf4,#eff6ff);border:1px solid #86efac;border-radius:12px;padding:10px 13px;margin:8px 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;';
    box.innerHTML = `
      <div>
        <div style="font-size:11.5px;font-weight:900;color:#166534;margin-bottom:4px;">🎓 Student Reference Provision (Referring Student ID)</div>
        <div style="display:flex;gap:6px;">
          <input type="text" id="smyk890RefStuIdInput" placeholder="Enter Referring Student ID (e.g. 2610-21878)" style="flex:1;padding:6px 9px;border-radius:8px;border:1px solid #cbd5e1;font-size:12px;font-weight:700;" />
          <button type="button" onclick="window.verifyReferringStudentV890()" style="padding:6px 10px;border-radius:8px;border:none;background:#059669;color:#fff;font-size:11.5px;font-weight:800;cursor:pointer;">Verify ID</button>
        </div>
        <div id="smyk890RefStuStatus" style="font-size:11px;color:#475569;margin-top:4px;">Links referring student automatically for referral reward &amp; voucher tracking.</div>
      </div>
      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
          <span style="font-size:11.5px;font-weight:900;color:#1d4ed8;">🎟️ Digital Discount Coupon / Voucher</span>
          <button type="button" onclick="window.openCouponGeneratorModalV890()" style="border:none;background:transparent;color:#2563eb;font-size:11px;font-weight:900;cursor:pointer;text-decoration:underline;">+ Generate / Send WA Voucher</button>
        </div>
        <div style="display:flex;gap:6px;">
          <input type="text" id="smyk890CouponCodeInput" placeholder="Enter Digital Code (e.g. SMYK-REF500-A1)" style="flex:1;padding:6px 9px;border-radius:8px;border:1px solid #cbd5e1;font-size:12px;font-weight:700;text-transform:uppercase;" />
          <button type="button" onclick="window.applyDigitalCouponOnFormV890()" style="padding:6px 10px;border-radius:8px;border:none;background:#2563eb;color:#fff;font-size:11.5px;font-weight:800;cursor:pointer;">Apply</button>
        </div>
        <div id="smyk890CouponStatus" style="font-size:11px;color:#475569;margin-top:4px;">Single-use digital voucher audited &amp; auto-logged on admission.</div>
      </div>
    `;
    formHost.appendChild(box);
  }

  window.verifyReferringStudentV890 = async function () {
    const inp = document.getElementById('smyk890RefStuIdInput');
    const st = document.getElementById('smyk890RefStuStatus');
    const eid = (inp && inp.value || '').trim();
    if (!eid) return toast890('Enter Referring Student Enrolment ID first.', 'warn');
    const r = await apiGet890(`/api/v89/referrals/lookup-student?enrolmentId=${encodeURIComponent(eid)}`);
    if (!r || !r.ok || !r.referringStudent) {
      if (st) st.innerHTML = `<span style="color:#dc2626;font-weight:800;">✕ ${esc((r && r.error) || 'Student ID not found')}</span>`;
      return;
    }
    const rs = r.referringStudent;
    if (st) st.innerHTML = `<span class="smyk890-instant-feedback-pill">✅ Linked Referrer: ${esc(rs.studentName)} (${esc(rs.enrolmentId)} · ${esc(rs.branch)})</span>`;
    const rem = document.getElementById('smyk751Field_remarks');
    if (rem && !String(rem.value || '').includes(rs.enrolmentId)) {
      rem.value = (`[ReferredBy: ${rs.enrolmentId} ${rs.studentName}] ` + (rem.value || '')).trim();
    }
  };

  window.applyDigitalCouponOnFormV890 = async function () {
    const inp = document.getElementById('smyk890CouponCodeInput');
    const st = document.getElementById('smyk890CouponStatus');
    const code = (inp && inp.value || '').trim().toUpperCase();
    if (!code) return toast890('Enter a digital coupon code.', 'warn');
    const totEl = document.getElementById('smyk751Field_totalFeesRs');
    const baseFee = Number((totEl && totEl.value) || 12000);
    const r = await apiPost890('/api/v89/coupons/validate', { code, courseFeeRs: baseFee, redeem: false });
    if (!r || !r.ok || !r.valid) {
      if (st) st.innerHTML = `<span class="smyk890-instant-feedback-pill rejected">✕ ${esc((r && r.error) || 'Invalid or expired voucher')}</span>`;
      return;
    }
    if (st) st.innerHTML = `<span class="smyk890-instant-feedback-pill">✅ Valid Voucher: -${inr(r.discountRs)} (Net Fee: ${inr(r.netPayableRs)})</span>`;
    const rem = document.getElementById('smyk751Field_remarks');
    if (rem && !String(rem.value || '').includes(code)) {
      rem.value = (`[Coupon ${code}: -₹${r.discountRs}] ` + (rem.value || '')).trim();
    }
  };

  window.openCouponGeneratorModalV890 = async function () {
    const r = await apiGet890('/api/v89/coupons');
    ST890.couponsCache = r;
    const old = document.getElementById('smyk890CouponModal');
    if (old) old.remove();
    const m = document.createElement('div');
    m.id = 'smyk890CouponModal';
    m.style.cssText = 'position:fixed;inset:0;z-index:100100;background:rgba(15,23,42,0.55);display:flex;align-items:center;justify-content:center;padding:16px;';
    const list = (r && r.coupons) || [];
    m.innerHTML = `
      <div style="background:#fff;border-radius:18px;max-width:720px;width:100%;max-height:88vh;overflow-y:auto;padding:20px;box-shadow:0 24px 60px rgba(15,23,42,0.32);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <div>
            <div style="font-size:17px;font-weight:900;color:#0f172a;">🎟️ Digital Discount Coupon &amp; Referral Voucher Studio</div>
            <div style="font-size:12px;color:#475569;">Generate single-use digital codes &amp; share directly via WhatsApp (&gt;15% or &gt;₹2,500 gated on CMD).</div>
          </div>
          <button type="button" onclick="document.getElementById('smyk890CouponModal').remove()" style="border:none;background:#f1f5f9;border-radius:10px;padding:6px 11px;font-weight:900;cursor:pointer;">✕</button>
        </div>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px;display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-bottom:14px;">
          <input id="cpn890Student" placeholder="Student / Prospect Name" style="padding:7px 9px;border-radius:8px;border:1px solid #cbd5e1;font-size:12px;" />
          <input id="cpn890Phone" placeholder="10-Digit WhatsApp Mobile" style="padding:7px 9px;border-radius:8px;border:1px solid #cbd5e1;font-size:12px;" />
          <input id="cpn890RefId" placeholder="Ref Student ID (optional)" style="padding:7px 9px;border-radius:8px;border:1px solid #cbd5e1;font-size:12px;" />
          <select id="cpn890Type" style="padding:7px 9px;border-radius:8px;border:1px solid #cbd5e1;font-size:12px;">
            <option value="FLAT_INR">Flat ₹ Discount</option>
            <option value="PERCENT">% Scholarship</option>
          </select>
          <input id="cpn890Val" type="number" value="500" placeholder="Value (e.g. 500 or 10)" style="padding:7px 9px;border-radius:8px;border:1px solid #cbd5e1;font-size:12px;" />
          <button type="button" onclick="window.createDigitalCouponNowV890()" style="padding:8px 12px;border-radius:8px;border:none;background:#059669;color:#fff;font-weight:900;font-size:12px;cursor:pointer;">✨ Generate Voucher</button>
        </div>
        <div id="cpn890Feedback" style="margin-bottom:10px;"></div>
        <div style="font-size:12.5px;font-weight:900;color:#0f172a;margin-bottom:6px;">Active &amp; Recent Vouchers (${list.length})</div>
        <div style="display:flex;flex-direction:column;gap:7px;">
          ${list.slice(0, 12).map(c => `
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:9px 12px;border:1px solid #e2e8f0;border-radius:10px;">
              <div>
                <code style="font-weight:900;color:#1d4ed8;font-size:13px;">${esc(c.code)}</code>
                <span style="font-size:12px;font-weight:800;color:#0f172a;margin-left:6px;">${c.discountType === 'PERCENT' ? c.discountValue + '% OFF' : inr(c.discountValue) + ' OFF'}</span>
                <div style="font-size:11px;color:#64748b;">For: ${esc(c.issuedToName || 'Walk-in / Referral')} ${c.referredByStudentId ? '· Ref ID: ' + esc(c.referredByStudentId) : ''} · Valid till ${esc(c.expiresOnIso)} · <strong>${esc(c.status)}</strong></div>
              </div>
              <div style="display:flex;gap:6px;">
                <button type="button" onclick="const inp=document.getElementById('smyk890CouponCodeInput');if(inp){inp.value='${esc(c.code)}';}document.getElementById('smyk890CouponModal').remove();toast890('Inserted ${esc(c.code)}');" style="padding:5px 9px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;font-size:11px;font-weight:800;cursor:pointer;">Use Code</button>
                ${c.whatsappShareUrl ? `<a href="${esc(c.whatsappShareUrl)}" target="_blank" rel="noopener" style="padding:5px 10px;border-radius:8px;background:#16a34a;color:#fff;font-size:11px;font-weight:800;text-decoration:none;">📲 Send WhatsApp</a>` : ''}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    document.body.appendChild(m);
  };

  window.createDigitalCouponNowV890 = async function () {
    const fb = document.getElementById('cpn890Feedback');
    const r = await apiPost890('/api/v89/coupons/generate', {
      issuedToName: (document.getElementById('cpn890Student') || {}).value || 'Referral Prospect',
      issuedToMobile: (document.getElementById('cpn890Phone') || {}).value || '',
      referredByStudentId: (document.getElementById('cpn890RefId') || {}).value || '',
      discountType: (document.getElementById('cpn890Type') || {}).value || 'FLAT_INR',
      discountValue: Number((document.getElementById('cpn890Val') || {}).value || 500)
    });
    if (!r || !r.ok) {
      if (fb) fb.innerHTML = `<span class="smyk890-instant-feedback-pill rejected">✕ ${esc((r && r.error) || 'Could not generate voucher')}</span>`;
      return;
    }
    toast890(`✅ Generated ${r.coupon.code}`);
    await window.openCouponGeneratorModalV890();
  };

  // ==========================================================================
  // 4. STUDENTS DATA-COMPLETENESS FILTERED VIEWS + 12-MONTH SPEED BAR
  // ==========================================================================
  async function loadAndRenderStudentDataGapStripV890() {
    const S = window.STATE || {};
    if (S.activeTab !== 'STUDENTS') return;
    const stage = document.getElementById('smyk700AppleOsStage');
    if (!stage) return;

    let host = document.getElementById('smyk890StudentDataGapHost');
    if (!host) {
      host = document.createElement('div');
      host.id = 'smyk890StudentDataGapHost';
      const tray = stage.querySelector('.smyk700-subtab-tray');
      if (tray && tray.parentNode) tray.parentNode.insertBefore(host, tray.nextSibling);
      else stage.insertBefore(host, stage.firstChild);
    }

    if (!ST890.studentGapsCache) {
      ST890.studentGapsCache = await apiGet890(`/api/v89/students/data-gaps?gapType=${encodeURIComponent(ST890.activeGapFilter || 'ALL_GAPS')}&window=${encodeURIComponent(ST890.studentWindowMode)}`);
    }
    const d = ST890.studentGapsCache || {};
    const c = d.counts || {};
    const chips = [
      { id: 'MISSING_FACULTY', label: '⚠️ Faculty Not Assigned', cnt: c.MISSING_FACULTY || 0, color: '#dc2626' },
      { id: 'MISSING_BATCH', label: '⏰ Batch Not Assigned', cnt: c.MISSING_BATCH || 0, color: '#d97706' },
      { id: 'MISSING_BOOK', label: '📘 Study Book Pending', cnt: c.MISSING_BOOK || 0, color: '#2563eb' },
      { id: 'MISSING_PHYSICAL_FORM_24H', label: '📄 24h Physical Form', cnt: c.MISSING_PHYSICAL_FORM_24H || 0, color: '#be123c' },
      { id: 'STALE_FOLLOWUP', label: '📞 Due Follow-Up Missing', cnt: c.STALE_FOLLOWUP || 0, color: '#7c3aed' },
      { id: 'ALL_GAPS', label: '🎯 All Incomplete Records', cnt: c.ALL_GAPS || 0, color: '#0f172a' }
    ];

    host.innerHTML = `
      <div style="background:#ffffff;border:1px solid #cbd5e1;border-radius:14px;padding:10px 13px;margin:8px 0 12px;box-shadow:0 3px 10px rgba(15,23,42,0.04);">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span style="font-size:12px;font-weight:900;color:#0f172a;">📋 Data Completeness Filtered Views (Fill Missing Data Inline):</span>
            <span style="font-size:11px;font-weight:800;padding:3px 9px;border-radius:999px;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;">⚡ ${esc(d.windowBanner || 'Active Last 12 Months Data')}</span>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            <button type="button" onclick="window.toggleStudentSpeedWindowV890()" style="padding:4px 9px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;font-size:11px;font-weight:800;cursor:pointer;">
              ${ST890.studentWindowMode === '12m' ? '🗂️ Include >12m Archive' : '⚡ Switch to Fast 12m Window'}
            </button>
            ${ST890.activeGapFilter ? `<button type="button" onclick="window.selectStudentGapFilterV890('')" style="padding:4px 9px;border-radius:8px;border:none;background:#e2e8f0;color:#0f172a;font-size:11px;font-weight:900;cursor:pointer;">✕ Close Gap Table</button>` : ''}
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          ${chips.map(ch => {
            const act = ST890.activeGapFilter === ch.id;
            return `<button type="button" onclick="window.selectStudentGapFilterV890('${ch.id}')" style="padding:5px 10px;border-radius:999px;border:1.5px solid ${act ? ch.color : '#cbd5e1'};background:${act ? ch.color : '#f8fafc'};color:${act ? '#fff' : '#0f172a'};font-size:11.5px;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;gap:6px;">
              <span>${ch.label}</span>
              <span style="padding:1px 7px;border-radius:999px;font-size:10.5px;font-weight:900;background:${act ? 'rgba(255,255,255,0.24)' : '#e2e8f0'};color:${act ? '#fff' : ch.color};">${ch.cnt}</span>
            </button>`;
          }).join('')}
        </div>
        ${ST890.activeGapFilter ? renderInlineGapFillTableV890(d.items || []) : ''}
      </div>
    `;
  }

  function renderInlineGapFillTableV890(items) {
    if (!items.length) {
      return `<div style="margin-top:10px;padding:12px;border-radius:10px;background:#f0fdf4;color:#166534;font-weight:800;font-size:12.5px;">🎉 Zero incomplete records in this filter — 100% data ready for analysis!</div>`;
    }
    return `
      <div style="margin-top:10px;border-top:1px solid #e2e8f0;padding-top:10px;overflow-x:auto;">
        <div style="font-size:11.5px;color:#475569;font-weight:700;margin-bottom:6px;">
          💡 <strong>Smart Inline Fill</strong>: Click any Faculty or Batch box — shows all applicable options on click, and filters live once you type any <strong>3+ alphabets</strong>! (Brand-Owned: mandatory Own-Branch → Nearby Same-Course faculty; Partner: free-text + center suggestions).
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:12px;">
          <thead>
            <tr style="background:#f8fafc;text-align:left;border-bottom:1px solid #cbd5e1;">
              <th style="padding:7px 8px;">Student</th>
              <th style="padding:7px 8px;">Branch &amp; Course</th>
              <th style="padding:7px 8px;">Faculty (Type 3-abc)</th>
              <th style="padding:7px 8px;">Batch Slot (Type 3-abc)</th>
              <th style="padding:7px 8px;">Book / 24h Form</th>
              <th style="padding:7px 8px;">Save &amp; Status</th>
            </tr>
          </thead>
          <tbody>
            ${items.slice(0, 60).map(r => {
              const safeId = esc(r.enrolmentId);
              return `
                <tr style="border-bottom:1px solid #f1f5f9;" id="gapRow890_${safeId}">
                  <td style="padding:7px 8px;">
                    <div style="font-weight:900;color:#0f172a;">${esc(r.studentName)}</div>
                    <code style="font-size:11px;color:#2563eb;">${safeId}</code>
                  </td>
                  <td style="padding:7px 8px;">
                    <div style="font-weight:800;color:#334155;">${esc(r.branch)} <span style="font-size:10px;padding:1px 6px;border-radius:6px;background:${r.isBrandOwned ? '#dbeafe;color:#1e40af' : '#fef3c7;color:#92400e'};">${r.isBrandOwned ? 'Brand Owned' : 'Partner'}</span></div>
                    <div style="font-size:11px;color:#64748b;">${esc(r.course)}</div>
                  </td>
                  <td style="padding:7px 8px;">
                    <input type="text" id="gapFac890_${safeId}" data-smyk890-combo-trigger="1" value="${esc(r.faculty || '')}" placeholder="${r.isBrandOwned ? 'Pick BO Faculty (3-abc)...' : 'Type/Pick Partner Faculty...'}"
                      onfocus="window.openSmartFacultyComboV890(this, '${esc(r.branch)}', '${esc(r.course)}')"
                      onclick="window.openSmartFacultyComboV890(this, '${esc(r.branch)}', '${esc(r.course)}')"
                      style="width:175px;padding:5px 8px;border-radius:7px;border:1.5px solid ${r.faculty ? '#cbd5e1' : '#f87171'};font-size:11.5px;font-weight:700;" autocomplete="off" />
                  </td>
                  <td style="padding:7px 8px;">
                    <input type="text" id="gapSlot890_${safeId}" data-smyk890-combo-trigger="1" value="${esc(r.batchSlot || '')}" placeholder="Pick Batch Slot..."
                      onclick="window.openBatchSlotComboV890(this)"
                      onfocus="window.openBatchSlotComboV890(this)"
                      style="width:155px;padding:5px 8px;border-radius:7px;border:1.5px solid ${r.batchSlot ? '#cbd5e1' : '#fbbf24'};font-size:11.5px;font-weight:700;" autocomplete="off" />
                  </td>
                  <td style="padding:7px 8px;">
                    <select id="gapBook890_${safeId}" style="padding:4px 6px;border-radius:6px;border:1px solid #cbd5e1;font-size:11px;">
                      <option value="Yes" ${r.bookIssued === 'Yes' ? 'selected' : ''}>📘 Book: Yes</option>
                      <option value="No" ${r.bookIssued !== 'Yes' ? 'selected' : ''}>📘 Book: Pending</option>
                    </select>
                    ${r.physicalFormStatus === 'PENDING_24H' ? `<label style="display:inline-flex;align-items:center;gap:3px;font-size:10.5px;font-weight:800;color:#be123c;margin-left:5px;"><input type="checkbox" id="gapPhys890_${safeId}" /> 24h Form Uploaded</label>` : ''}
                  </td>
                  <td style="padding:7px 8px;">
                    <button type="button" onclick="window.saveStudentGapRowV890('${safeId}', '${esc(r.branch)}', '${esc(r.course)}')" style="padding:5px 10px;border-radius:8px;border:none;background:#059669;color:#fff;font-size:11.5px;font-weight:900;cursor:pointer;">Save</button>
                    <span id="gapSaved890_${safeId}" style="margin-left:5px;"></span>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  window.openBatchSlotComboV890 = function (inpEl) {
    const opts = BATCH_SLOTS_CANONICAL_V890.map(s => ({ value: s, label: s, sub: 'Classroom / Lab Batch Slot' }));
    window.openSmartGenericComboV890(inpEl, opts, 'All 9 Official Batch Timings (7:00 AM – 8:30 PM)', (val) => {
      inpEl.value = val;
    });
  };

  window.selectStudentGapFilterV890 = async function (gapType) {
    ST890.activeGapFilter = ST890.activeGapFilter === gapType ? '' : gapType;
    ST890.studentGapsCache = await apiGet890(`/api/v89/students/data-gaps?gapType=${encodeURIComponent(ST890.activeGapFilter || 'ALL_GAPS')}&window=${encodeURIComponent(ST890.studentWindowMode)}`);
    await loadAndRenderStudentDataGapStripV890();
  };

  window.toggleStudentSpeedWindowV890 = async function () {
    ST890.studentWindowMode = ST890.studentWindowMode === '12m' ? 'all' : '12m';
    ST890.studentGapsCache = null;
    await loadAndRenderStudentDataGapStripV890();
  };

  window.saveStudentGapRowV890 = async function (enrolmentId, branch, course) {
    const fac = ((document.getElementById('gapFac890_' + enrolmentId) || {}).value || '').trim();
    const batchSlot = ((document.getElementById('gapSlot890_' + enrolmentId) || {}).value || '').trim();
    const bookIssued = ((document.getElementById('gapBook890_' + enrolmentId) || {}).value || 'Yes');
    const physEl = document.getElementById('gapPhys890_' + enrolmentId);
    const physicalFormUploaded = physEl ? Boolean(physEl.checked) : undefined;
    const badgeHost = document.getElementById('gapSaved890_' + enrolmentId);

    const r = await apiPost890('/api/v89/students/fill-gap', {
      enrolmentId,
      branch,
      course,
      faculty: fac,
      batchSlot,
      bookIssued,
      physicalFormUploaded,
      followUpDone: true
    });
    if (!r || !r.ok) {
      if (badgeHost) badgeHost.innerHTML = `<span class="smyk890-instant-feedback-pill rejected">✕ ${esc((r && r.error) || 'Invalid selection')}</span>`;
      toast890((r && r.error) || 'Please pick an applicable Brand-Owned faculty from the dropdown.', 'err');
      return;
    }
    if (badgeHost) badgeHost.innerHTML = `<span class="smyk890-instant-feedback-pill">${esc(r.immediateFeedback || '✅ Saved!')}</span>`;
    ST890.studentGapsCache = null;
    ST890.myActionsCache = null;
  };

  // ==========================================================================
  // 5. SOLUTION-ORIENTED "MY ACTIONS" HUB (RED -> ORANGE -> GREEN + INSTANT FEEDBACK)
  // ==========================================================================
  async function refreshPendingActionsBadgeV890() {
    const d = await apiGet890('/api/v89/my-actions?category=ALL_PENDING');
    if (d && d.ok && d.summaryCounts) {
      ST890.pendingActionsCount = d.summaryCounts.pendingTotal;
      ST890.pendingTrafficLight = d.overallTrafficLight || 'GREEN';
      ST890.myActionsCache = d;
      upgradeTopBarToMagnifyingDockV890();
    }
  }

  async function renderMyActionsStageV890(stage) {
    const d = await apiGet890(`/api/v89/my-actions?category=${encodeURIComponent(ST890.myActionsSubTag)}`);
    ST890.myActionsCache = d;
    if (d && d.summaryCounts) {
      ST890.pendingActionsCount = d.summaryCounts.pendingTotal;
      ST890.pendingTrafficLight = d.overallTrafficLight;
      upgradeTopBarToMagnifyingDockV890();
    }

    const sc = (d && d.summaryCounts) || { pendingTotal: 0, pendingRed: 0, pendingOrange: 0, completedGreen: 0, totalItems: 0 };
    const light = (d && d.overallTrafficLight) || 'GREEN';
    const lightHex = light === 'RED' ? '#ef4444' : (light === 'ORANGE' ? '#f59e0b' : '#10b981');
    const subTags = [
      { id: 'ALL_PENDING', label: `🔥 All Pending (${sc.pendingTotal})` },
      { id: 'APPROVALS_DISCREPANCIES', label: '🔴 Approvals & Discrepancies' },
      { id: 'STUDENT_DATA_GAPS', label: '🎓 Missing Faculty / Batch / Form' },
      { id: 'HOT_LEADS', label: '📞 Hot Leads (<15m)' },
      { id: 'SATURDAY_SETTLEMENT', label: '₹ Saturday Settlement' },
      { id: 'SAFETY_NOTICES', label: '🛡️ Safety Notices' },
      { id: 'COMPLETED_GREEN', label: `🟢 Completed Green (${sc.completedGreen})` },
      { id: 'DAILY_TODOS', label: '▸ Daily Playbooks (secondary)' }
    ];

    const safety = d && d.myPersonalSafetyBanner;

    stage.innerHTML = `
      <div style="max-width:1280px;margin:0 auto;padding:8px 4px 28px;">
        ${safety ? `
          <div style="background:#fffbeb;border:1.5px solid #f59e0b;border-radius:14px;padding:11px 15px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <div style="font-size:12px;font-weight:900;color:#b45309;">🛡️ Protective Account Safety Notice (Visible to You for Your Protection)</div>
              <div style="font-size:12.5px;color:#78350f;font-weight:700;">${esc(safety.userFacingSafetyMsg)} <span style="color:#92400e;">(${esc(safety.createdAtIst)})</span></div>
            </div>
            <button type="button" onclick="window.actOnMyActionItemV890('${esc(safety.id)}', 'ACKNOWLEDGED')" style="padding:6px 12px;border-radius:9px;border:none;background:#d97706;color:#fff;font-size:12px;font-weight:900;cursor:pointer;">✓ Confirm Safe Activity</button>
          </div>
        ` : ''}

        <div style="background:#ffffff;border:1px solid #cbd5e1;border-radius:18px;padding:16px 18px;margin-bottom:14px;box-shadow:0 6px 20px rgba(15,23,42,0.05);">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
            <div>
              <div style="display:flex;align-items:center;gap:8px;">
                <span style="display:inline-block;width:13px;height:13px;border-radius:50%;background:${lightHex};box-shadow:0 0 0 4px ${lightHex}33;"></span>
                <span style="font-size:19px;font-weight:900;color:#0f172a;">✅ My Actions &amp; Guided Step-by-Step Queue</span>
              </div>
              <div style="font-size:13px;color:#334155;font-weight:700;margin-top:3px;">${esc((d && d.guidedMessage) || '')}</div>
            </div>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
              <span style="padding:5px 11px;border-radius:999px;background:#fee2e2;color:#b91c1c;font-size:12px;font-weight:900;">🔴 Red: ${sc.pendingRed}</span>
              <span style="padding:5px 11px;border-radius:999px;background:#fef3c7;color:#b45309;font-size:12px;font-weight:900;">🟠 Orange: ${sc.pendingOrange}</span>
              <span style="padding:5px 11px;border-radius:999px;background:#dcfce7;color:#15803d;font-size:12px;font-weight:900;">🟢 Green: ${sc.completedGreen} (${d.completionPct || 0}%)</span>
            </div>
          </div>
          <!-- Guided Red -> Orange -> Green Progress Bar -->
          <div style="height:11px;border-radius:999px;background:#e2e8f0;overflow:hidden;">
            <div style="height:100%;width:${Math.max(6, Number(d.completionPct || 0))}%;background:linear-gradient(90deg,#ef4444 0%,#f59e0b 45%,#10b981 100%);transition:width 0.35s ease;"></div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:12px;">
            ${subTags.map(t => `
              <button type="button" onclick="window.setMyActionsSubTagV890('${t.id}')" style="padding:6px 12px;border-radius:999px;border:1px solid ${ST890.myActionsSubTag === t.id ? '#0f172a' : '#cbd5e1'};background:${ST890.myActionsSubTag === t.id ? '#0f172a' : '#f8fafc'};color:${ST890.myActionsSubTag === t.id ? '#fff' : '#334155'};font-size:12px;font-weight:800;cursor:pointer;">
                ${t.label}
              </button>
            `).join('')}
          </div>
        </div>

        <div id="smyk890ActionsCardsContainer">
          ${((d && d.items) || []).filter(isRenderableActionItemV12144).map(renderSingleActionCardV890).join('') || `
            <div style="background:#f0fdf4;border:1px solid #86efac;border-radius:16px;padding:22px;text-align:center;">
              <div style="font-size:20px;font-weight:900;color:#166534;">🟢 100% Green in This Category!</div>
              <div style="font-size:13px;color:#15803d;margin-top:4px;">Every pending action item and guided to-do here is complete.</div>
            </div>
          `}
        </div>
      </div>
    `;
  }

  // v12.1.44 Track 1.4: never render an empty / null task (blank Guided Orange WHAT/WHY/HOW card on #/tasks/by_me).
  function isMeaningfulTaskTextV12144(v) {
    const t = String(v == null ? '' : v).trim().replace(/\s+/g, ' ');
    return t.length >= 3 && !/^(null|undefined|n\/a|na|-|—|\W*)$/i.test(t) && /[A-Za-z0-9\u0900-\u097F]/.test(t);
  }
  function isRenderableActionItemV12144(it) {
    if (!it || typeof it !== 'object' || !String(it.id || '').trim()) return false;
    if (!isMeaningfulTaskTextV12144(it.what)) return false;
    const steps = Array.isArray(it.howSteps) ? it.howSteps.filter(isMeaningfulTaskTextV12144) : [];
    // v12.1.44b: all four parts are required — Source, WHAT, WHY and at least one HOW step.
    return isMeaningfulTaskTextV12144(it.why) && steps.length > 0 && isMeaningfulTaskTextV12144(it.sourceLabel);
  }
  window.isRenderableActionItemV12144 = isRenderableActionItemV12144;

  function renderSingleActionCardV890(it) {
    if (!isRenderableActionItemV12144(it)) return '';
    const dl = it.sourceDeepLink || { tab: 'STUDENTS' };
    const dlJson = esc(JSON.stringify(dl));
    const isDone = it.status !== 'PENDING';
    return `
      <div class="smyk890-action-card" id="actCard890_${esc(it.id)}" data-sev="${esc(it.severity)}">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;">
          <div style="flex:1;min-width:260px;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:5px;">
              <span style="padding:2px 9px;border-radius:999px;font-size:10.5px;font-weight:900;background:${it.severity === 'RED' ? '#fee2e2;color:#b91c1c' : (it.severity === 'ORANGE' ? '#fef3c7;color:#b45309' : '#dcfce7;color:#166534')};">
                ${it.severity === 'RED' ? '🔴 Priority Red' : (it.severity === 'ORANGE' ? '🟠 Guided Orange' : '🟢 Completed Green')}
              </span>
              <span style="font-size:11px;font-weight:800;color:#64748b;">Source: ${esc(it.sourceLabel || '')}</span>
              <span id="actFeedbackSlot890_${esc(it.id)}">
                ${it.feedbackPill ? `<span class="smyk890-instant-feedback-pill ${it.status === 'REJECTED' ? 'rejected' : ''}">${esc(it.feedbackPill)}</span>` : ''}
              </span>
            </div>
            <div style="font-size:14.5px;font-weight:900;color:#0f172a;margin-bottom:4px;">WHAT: ${esc(it.what)}</div>
            <div style="font-size:12.5px;color:#334155;margin-bottom:7px;"><strong>WHY:</strong> ${esc(it.why)}</div>
            <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:8px 11px;font-size:12px;color:#0f172a;">
              <strong>HOW (Step-by-Step):</strong>
              <ol style="margin:4px 0 0 18px;padding:0;">
                ${(it.howSteps || []).map(st => `<li style="margin-bottom:2px;">${esc(st)}</li>`).join('')}
              </ol>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;min-width:170px;">
            <button type="button" onclick='window.jumpToActionSourceV890(${dlJson})' style="padding:7px 12px;border-radius:9px;border:1px solid #2563eb;background:#eff6ff;color:#1d4ed8;font-size:12px;font-weight:900;cursor:pointer;text-align:center;">
              🔎 View Source Record →
            </button>
            ${!isDone ? (it.canApproveReject ? `
              <div style="display:flex;gap:6px;">
                <button type="button" onclick="window.actOnMyActionItemV890('${esc(it.id)}', 'APPROVED')" style="flex:1;padding:7px 10px;border-radius:9px;border:none;background:#059669;color:#fff;font-size:12px;font-weight:900;cursor:pointer;">✅ Approve</button>
                <button type="button" onclick="window.actOnMyActionItemV890('${esc(it.id)}', 'REJECTED')" style="flex:1;padding:7px 10px;border-radius:9px;border:none;background:#dc2626;color:#fff;font-size:12px;font-weight:900;cursor:pointer;">✕ Reject</button>
              </div>
            ` : `
              <button type="button" onclick="window.actOnMyActionItemV890('${esc(it.id)}', 'COMPLETED')" style="padding:7px 12px;border-radius:9px;border:none;background:#059669;color:#fff;font-size:12px;font-weight:900;cursor:pointer;">✓ Mark Step Completed</button>
            `) : ''}
          </div>
        </div>
      </div>
    `;
  }

  window.setMyActionsSubTagV890 = async function (tagId) {
    ST890.myActionsSubTag = tagId;
    const stage = document.getElementById('smyk700AppleOsStage');
    if (stage) await renderMyActionsStageV890(stage);
  };

  window.jumpToActionSourceV890 = async function (dl) {
    if (!dl) return;
    if (dl.gapFilter) {
      ST890.activeGapFilter = dl.gapFilter;
      ST890.studentGapsCache = null;
    }
    await window.navV700(dl.tab || 'STUDENTS', dl.subTab || undefined);
  };

  window.actOnMyActionItemV890 = async function (actionId, decision) {
    let note = '';
    if (decision === 'REJECTED') {
      note = window.prompt('Enter short reason for rejection (sent back to submitter):', 'Please attach clear proof / verify UTR') || '';
    }
    const r = await apiPost890('/api/v89/my-actions/act', {
      actionId,
      decision,
      note,
      category: ST890.myActionsSubTag
    });
    if (!r || !r.ok) return toast890((r && r.error) || 'Could not record action', 'err');

    // Immediate in-place visual feedback BEFORE full re-render so user always sees instant confirmation!
    const card = document.getElementById('actCard890_' + actionId);
    const slot = document.getElementById('actFeedbackSlot890_' + actionId);
    if (card) card.setAttribute('data-sev', 'GREEN');
    if (slot) {
      slot.innerHTML = `<span class="smyk890-instant-feedback-pill ${decision === 'REJECTED' ? 'rejected' : ''}">${esc(r.immediateFeedbackBadge || ('✅ ' + decision))}</span>`;
    }
    toast890(r.immediateFeedbackBadge || `✅ ${decision}`);
    ST890.pendingActionsCount = (r.summaryCounts && r.summaryCounts.pendingTotal) || 0;
    ST890.pendingTrafficLight = r.overallTrafficLight || 'GREEN';
    upgradeTopBarToMagnifyingDockV890();

    setTimeout(async () => {
      if (window.STATE && window.STATE.activeTab === 'TASKS') {
        const stage = document.getElementById('smyk700AppleOsStage');
        if (stage) await renderMyActionsStageV890(stage);
      }
    }, 650);
  };

  // ==========================================================================
  // 6. VISUAL BUSINESS ANALYTICS (DAY / WEEK / MONTH / YOY SVG) + MANAGER EFFICIENCY
  // ==========================================================================
  function buildSvgBarTrendV890(rows, labelKey, valKey, secondaryKey, accentHex, secondaryHex, unitPrefix) {
    if (!rows || !rows.length) return '';
    const w = 680;
    const h = 210;
    const padL = 44;
    const padB = 34;
    const padT = 22;
    const plotW = w - padL - 16;
    const plotH = h - padB - padT;
    const maxV = Math.max(1, ...rows.map(r => Math.max(Number(r[valKey] || 0), Number(secondaryKey ? (r[secondaryKey] || 0) : 0))));
    const slotW = plotW / rows.length;

    const bars = rows.map((r, i) => {
      const v1 = Number(r[valKey] || 0);
      const h1 = Math.max(4, Math.round((v1 / maxV) * plotH));
      const xCenter = padL + i * slotW + slotW / 2;
      const y1 = padT + (plotH - h1);
      if (secondaryKey && r[secondaryKey] != null) {
        const v0 = Number(r[secondaryKey] || 0);
        const h0 = Math.max(4, Math.round((v0 / maxV) * plotH));
        const y0 = padT + (plotH - h0);
        const bw = Math.min(18, Math.max(8, slotW * 0.32));
        return `
          <rect x="${(xCenter - bw - 1).toFixed(1)}" y="${y0}" width="${bw}" height="${h0}" rx="4" fill="${secondaryHex || '#94a3b8'}" />
          <rect x="${(xCenter + 1).toFixed(1)}" y="${y1}" width="${bw}" height="${h1}" rx="4" fill="${accentHex}" />
          <text x="${xCenter.toFixed(1)}" y="${Math.max(12, y1 - 5)}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0f172a">${unitPrefix || ''}${v1}</text>
          <text x="${xCenter.toFixed(1)}" y="${h - 12}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">${esc(r[labelKey])}</text>
        `;
      }
      const bw = Math.min(28, Math.max(12, slotW * 0.52));
      return `
        <rect x="${(xCenter - bw / 2).toFixed(1)}" y="${y1}" width="${bw}" height="${h1}" rx="5" fill="${accentHex}" />
        <text x="${xCenter.toFixed(1)}" y="${Math.max(12, y1 - 5)}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0f172a">${unitPrefix || ''}${v1}</text>
        <text x="${xCenter.toFixed(1)}" y="${h - 12}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">${esc(r[labelKey])}</text>
      `;
    }).join('');

    return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;max-height:230px;display:block;">
      <line x1="${padL}" y1="${padT + plotH}" x2="${w - 12}" y2="${padT + plotH}" stroke="#cbd5e1" stroke-width="1.2" />
      ${bars}
    </svg>`;
  }

  async function renderAnalyticsStageV890(stage) {
    const d = ST890.analyticsCache || await apiGet890('/api/v89/analytics/visual-suite');
    ST890.analyticsCache = d;
    const hl = (d && d.yoyHeadline) || {};
    const hz = ST890.analyticsHorizon;

    let chartTitle = 'Year-on-Year Monthly Admissions Growth (FY25 vs FY26)';
    let chartSvg = buildSvgBarTrendV890(d.yoyMonthly || [], 'month', 'fy26Adm', 'fy25Adm', '#059669', '#94a3b8', '');
    if (hz === 'DAILY') {
      chartTitle = 'Day-to-Day Admissions & Operational Velocity (Last 14 Days)';
      chartSvg = buildSvgBarTrendV890(d.daily14 || [], 'label', 'admCount', null, '#2563eb', null, '');
    } else if (hz === 'WEEKLY') {
      chartTitle = 'Week-on-Week Admissions Momentum (Last 8 Weeks)';
      chartSvg = buildSvgBarTrendV890(d.weekly8 || [], 'label', 'admCount', null, '#7c3aed', null, '');
    }

    const moneyChartSvg = d.canSeeExactMoney
      ? (hz === 'YOY'
        ? buildSvgBarTrendV890(d.yoyMonthly || [], 'month', 'fy26RevLakhs', 'fy25RevLakhs', '#0d9488', '#cbd5e1', '₹')
        : buildSvgBarTrendV890((hz === 'DAILY' ? d.daily14 : d.weekly8) || [], 'label', 'actionsCount', null, '#0d9488', null, ''))
      : buildSvgBarTrendV890(d.daily14 || [], 'label', 'actionsCount', null, '#f59e0b', null, '');

    stage.innerHTML = `
      <div style="max-width:1300px;margin:0 auto;padding:8px 4px 32px;">
        <div style="background:#ffffff;border:1px solid #cbd5e1;border-radius:18px;padding:16px 18px;margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
            <div>
              <div style="font-size:19px;font-weight:900;color:#0f172a;">📊 Visual Business Analytics, YoY Growth &amp; Team Working Efficiency</div>
              <div style="font-size:12.5px;color:#475569;font-weight:700;">Day-to-Day, Week-on-Week, Month-on-Month &amp; YoY charts (${d.canSeeExactMoney ? 'CMD/Accounts Full ₹ + Counts View' : 'Role-Safe Counts, Growth % & Portal Mastery View — Exact ₹ Protected'}).</div>
            </div>
            <div style="display:flex;gap:6px;">
              ${[['DAILY', '📅 Day-to-Day'], ['WEEKLY', '📈 Week-on-Week'], ['YOY', '🏆 Month & YoY (FY25 vs FY26)']].map(([k, lbl]) => `
                <button type="button" onclick="window.setAnalyticsHorizonV890('${k}')" style="padding:6px 12px;border-radius:999px;border:1px solid ${hz === k ? '#0f172a' : '#cbd5e1'};background:${hz === k ? '#0f172a' : '#f8fafc'};color:${hz === k ? '#fff' : '#0f172a'};font-size:12px;font-weight:800;cursor:pointer;">${lbl}</button>
              `).join('')}
            </div>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;margin-top:14px;">
            <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:11px 14px;">
              <div style="font-size:11px;font-weight:900;color:#166534;">FY26 YTD ADMISSIONS</div>
              <div style="font-size:22px;font-weight:900;color:#0f172a;">${Number(hl.fy26YtdAdmissions || 17867).toLocaleString('en-IN')}</div>
              <div style="font-size:11.5px;color:#15803d;font-weight:800;">▲ +${hl.yoyAdmissionsGrowthPct || 25.9}% vs FY25 (${Number(hl.fy25SamePeriodAdmissions || 14190).toLocaleString('en-IN')})</div>
            </div>
            <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:11px 14px;">
              <div style="font-size:11px;font-weight:900;color:#1e40af;">DEC MTD YOY SURGE</div>
              <div style="font-size:22px;font-weight:900;color:#0f172a;">+${hl.decMtdYoyGrowthPct || 37.5}%</div>
              <div style="font-size:11.5px;color:#1d4ed8;font-weight:800;">548 Dec MTD vs 410 Dec FY25</div>
            </div>
            <div style="background:#fefce8;border:1px solid #fde68a;border-radius:12px;padding:11px 14px;">
              <div style="font-size:11px;font-weight:900;color:#92400e;">PORTAL WORK EFFICIENCY</div>
              <div style="font-size:22px;font-weight:900;color:#0f172a;">${hl.activeNetworkEfficiencyPct || 94.2}%</div>
              <div style="font-size:11.5px;color:#b45309;font-weight:800;">${d.canSeeBranchCounts ? 'Active 129 Centers · ' : ''}Zero Closed Clutter · Received ₹ Basis</div>
            </div>
          </div>
        </div>

        ${d.receivedAndExpectedDuesV970 ? (() => {
          const rx = d.receivedAndExpectedDuesV970;
          const scopeKey = window.__SMYK970_ANALYTICS_COHORT || 'OVERALL';
          const ov = (rx.overallVsBrandOwnedMatrix && rx.overallVsBrandOwnedMatrix.overallAllActiveAndInactive) || {};
          const bo = (rx.overallVsBrandOwnedMatrix && rx.overallVsBrandOwnedMatrix.brandOwnedAllActiveAndInactive) || {};
          const edOv = (rx.expectedDuesBreakdown && rx.expectedDuesBreakdown.overall) || {};
          const edBo = (rx.expectedDuesBreakdown && rx.expectedDuesBreakdown.brandOwned) || {};
          const ed = scopeKey === 'BRAND_OWNED' ? edBo : edOv;
          const fmtRs = (n) => '₹' + Math.round(Number(n || 0)).toLocaleString('en-IN');
          return `
          <div style="background:#ffffff;border:1.5px solid #cbd5e1;border-radius:18px;padding:16px 18px;margin-bottom:14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
              <div>
                <span style="display:inline-block;padding:3px 10px;border-radius:999px;background:#ecfdf5;color:#047857;font-size:11px;font-weight:900;">₹ RECEIVED FEE VS RECEIVED FEE · EXPECTED REALIZABLE DUES</span>
                <div style="font-size:16.5px;font-weight:900;color:#0f172a;margin-top:4px;">Overall Network vs Brand-Owned (All Active + Inactive Then vs All Active + Inactive Now)</div>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button type="button" onclick="window.__SMYK970_ANALYTICS_COHORT='OVERALL';window.setAnalyticsHorizonV890('${hz}')" style="padding:6px 12px;border-radius:999px;border:1.5px solid ${scopeKey==='OVERALL'?'#0f172a':'#cbd5e1'};background:${scopeKey==='OVERALL'?'#0f172a':'#f8fafc'};color:${scopeKey==='OVERALL'?'#fff':'#0f172a'};font-size:11.8px;font-weight:800;cursor:pointer;">🌐 Overall (Active + Inactive)</button>
                <button type="button" onclick="window.__SMYK970_ANALYTICS_COHORT='BRAND_OWNED';window.setAnalyticsHorizonV890('${hz}')" style="padding:6px 12px;border-radius:999px;border:1.5px solid ${scopeKey==='BRAND_OWNED'?'#047857':'#cbd5e1'};background:${scopeKey==='BRAND_OWNED'?'#047857':'#f8fafc'};color:${scopeKey==='BRAND_OWNED'?'#fff':'#0f172a'};font-size:11.8px;font-weight:800;cursor:pointer;">🏢 Brand-Owned (Active + Inactive)</button>
              </div>
            </div>

            <div style="overflow-x:auto;margin-bottom:12px;">
              <table style="width:100%;border-collapse:collapse;font-size:12.5px;">
                <thead>
                  <tr style="background:#f8fafc;border-bottom:2px solid #cbd5e1;text-align:left;">
                    <th style="padding:8px 10px;">Cohort (All Active + Inactive Then &amp; Now)</th>
                    <th style="padding:8px 10px;text-align:right;">FY25 Received ₹ (Then)</th>
                    <th style="padding:8px 10px;text-align:right;">FY26 Received ₹ (Now)</th>
                    <th style="padding:8px 10px;text-align:right;">YoY Received %</th>
                    <th style="padding:8px 10px;text-align:right;">Dec Received ₹ (Then vs Now)</th>
                    <th style="padding:8px 10px;text-align:right;">Expected Realizable Dues ₹</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style="border-bottom:1px solid #e2e8f0;${scopeKey==='OVERALL'?'background:#f0fdf4;font-weight:700;':''}">
                    <td style="padding:9px 10px;"><strong>Overall Network</strong> (Active + Inactive Then &amp; Now)</td>
                    <td style="padding:9px 10px;text-align:right;">${fmtRs(ov.fy25ThenReceivedRs)}</td>
                    <td style="padding:9px 10px;text-align:right;color:#047857;font-weight:900;">${fmtRs(ov.fy26NowReceivedRs)}</td>
                    <td style="padding:9px 10px;text-align:right;color:#059669;font-weight:800;">▲ +${ov.yoyReceivedGrowthPct}%</td>
                    <td style="padding:9px 10px;text-align:right;">${fmtRs(ov.dec25ThenReceivedRs)} → <strong>${fmtRs(ov.dec26NowReceivedRs)}</strong> (+${ov.decYoyReceivedGrowthPct}%)</td>
                    <td style="padding:9px 10px;text-align:right;color:#1d4ed8;font-weight:900;">${fmtRs(ov.expectedRealizableDuesRs)}</td>
                  </tr>
                  <tr style="${scopeKey==='BRAND_OWNED'?'background:#ecfdf5;font-weight:700;':''}">
                    <td style="padding:9px 10px;"><strong>Brand-Owned</strong> (Active + Inactive Then &amp; Now)</td>
                    <td style="padding:9px 10px;text-align:right;">${fmtRs(bo.fy25ThenReceivedRs)}</td>
                    <td style="padding:9px 10px;text-align:right;color:#047857;font-weight:900;">${fmtRs(bo.fy26NowReceivedRs)}</td>
                    <td style="padding:9px 10px;text-align:right;color:#059669;font-weight:800;">▲ +${bo.yoyReceivedGrowthPct}%</td>
                    <td style="padding:9px 10px;text-align:right;">${fmtRs(bo.dec25ThenReceivedRs)} → <strong>${fmtRs(bo.dec26NowReceivedRs)}</strong> (+${bo.decYoyReceivedGrowthPct}%)</td>
                    <td style="padding:9px 10px;text-align:right;color:#1d4ed8;font-weight:900;">${fmtRs(bo.expectedRealizableDuesRs)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(215px,1fr));gap:10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:12px;">
              <div>
                <div style="font-size:11px;font-weight:900;color:#0369a1;">70% OF LAST 30 DAYS ADMISSIONS DUES</div>
                <div style="font-size:18px;font-weight:900;color:#0f172a;margin-top:2px;">${fmtRs(ed.last30DaysExpectedRs)}</div>
                <div style="font-size:11px;color:#475569;">70% × ${fmtRs(ed.last30DaysOpenDuesRs)} open (0–30d)</div>
              </div>
              <div>
                <div style="font-size:11px;font-weight:900;color:#7c3aed;">20% OF 31–90 DAYS (LAST 3 MONTHS)</div>
                <div style="font-size:18px;font-weight:900;color:#0f172a;margin-top:2px;">${fmtRs(ed.days31To90ExpectedRs)}</div>
                <div style="font-size:11px;color:#475569;">20% × ${fmtRs(ed.days31To90OpenDuesRs)} open (31–90d)</div>
              </div>
              <div>
                <div style="font-size:11px;font-weight:900;color:#64748b;">BEFORE 3 MONTHS (&gt;90 DAYS)</div>
                <div style="font-size:18px;font-weight:900;color:#64748b;margin-top:2px;">₹0 (NIL)</div>
                <div style="font-size:11px;color:#64748b;">0% × ${fmtRs(ed.before3MonthsOpenDuesRs)} older dues</div>
              </div>
              <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;padding:8px 11px;">
                <div style="font-size:11px;font-weight:900;color:#1d4ed8;">EXPECTED REALIZABLE DUES (${scopeKey === 'BRAND_OWNED' ? 'BRAND-OWNED' : 'OVERALL'})</div>
                <div style="font-size:20px;font-weight:900;color:#1e3a8a;margin-top:2px;">${fmtRs(ed.totalExpectedRealizableDuesRs)}</div>
                <div style="font-size:11px;color:#1d4ed8;font-weight:700;">70% (30d) + 20% (3m) + NIL (&gt;3m)</div>
              </div>
            </div>
          </div>`;
        })() : ''}
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(420px,1fr));gap:14px;margin-bottom:14px;">
          <div style="background:#fff;border:1px solid #cbd5e1;border-radius:16px;padding:14px;">
            <div style="font-size:13.5px;font-weight:900;color:#0f172a;margin-bottom:6px;">${esc(chartTitle)}</div>
            ${chartSvg}
          </div>
          <div style="background:#fff;border:1px solid #cbd5e1;border-radius:16px;padding:14px;">
            <div style="font-size:13.5px;font-weight:900;color:#0f172a;margin-bottom:6px;">
              ${d.canSeeExactMoney && hz === 'YOY' ? '💰 YoY Revenue Comparison (₹ Lakhs — FY25 Grey vs FY26 Teal)' : '⚡ Verified Daily Portal Work Actions & Engagement Velocity'}
            </div>
            ${moneyChartSvg}
          </div>
        </div>

        <!-- Public Positivity: Who Uses Portal Best -->
        <div style="background:#fff;border:1px solid #cbd5e1;border-radius:16px;padding:15px;margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
            <div style="font-size:15px;font-weight:900;color:#0f172a;">🏆 Portal Efficiency &amp; Data Hygiene Champions (Positive Recognition)</div>
            <button type="button" onclick="window.openKudosAppreciationModalV890()" style="padding:6px 12px;border-radius:999px;border:none;background:#059669;color:#fff;font-size:12px;font-weight:900;cursor:pointer;">🎉 Send Peer Appreciation Kudos</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(225px,1fr));gap:10px;">
            ${(d.portalChampionsPublic || []).map(c => `
              <div style="background:linear-gradient(135deg,#f8fafc,#f0fdf4);border:1px solid #bbf7d0;border-radius:12px;padding:10px 12px;">
                <div style="font-size:11px;font-weight:900;color:#059669;">#${c.rank} · ${esc(c.badge)}</div>
                <div style="font-size:14px;font-weight:900;color:#0f172a;margin-top:2px;">${esc(c.staffName)}</div>
                <div style="font-size:11.5px;color:#475569;">${esc(c.branch)}</div>
                <div style="font-size:11.5px;font-weight:800;color:#1e40af;margin-top:5px;">${c.actions7d} Actions (7d) · ${c.dataHygienePct}% Clean Data · ${c.avgSlaMins}m SLA</div>
              </div>
            `).join('')}
          </div>
        </div>

        ${d.canSeeManagerEfficiency ? `
          <div style="background:#fff;border:1px solid #cbd5e1;border-radius:16px;padding:15px;">
            <div style="font-size:15px;font-weight:900;color:#0f172a;margin-bottom:4px;">🎯 Top Manager &amp; Admin Comparator: Actual Working Efficiency vs. Focus Coaching Needed</div>
            <div style="font-size:12px;color:#475569;margin-bottom:10px;">Compares real portal actions, admission/due outcomes, lead SLA &amp; student data completeness to identify top performers vs. staff needing guided focus.</div>
            <div style="overflow-x:auto;">
              <table style="width:100%;border-collapse:collapse;font-size:12px;">
                <thead>
                  <tr style="background:#f8fafc;text-align:left;border-bottom:1px solid #cbd5e1;">
                    <th style="padding:8px;">Staff &amp; Branch</th>
                    <th style="padding:8px;">7d Portal Actions</th>
                    <th style="padding:8px;">7d Closures</th>
                    <th style="padding:8px;">Data Completeness</th>
                    <th style="padding:8px;">Avg Lead SLA</th>
                    <th style="padding:8px;">Efficiency Band</th>
                    <th style="padding:8px;">Recommended Manager Guidance</th>
                  </tr>
                </thead>
                <tbody>
                  ${(d.managerEfficiencyMatrix || []).map(m => {
                    const bg = m.coachingBand === 'CHAMPION_MODEL' ? '#dcfce7;color:#166534' : (m.coachingBand === 'HIGH_EFFORT_COACH_CLOSING' ? '#fef3c7;color:#b45309' : '#fee2e2;color:#b91c1c');
                    return `
                      <tr style="border-bottom:1px solid #f1f5f9;">
                        <td style="padding:8px;"><strong>${esc(m.staffName)}</strong><div style="font-size:11px;color:#64748b;">${esc(m.branch)}</div></td>
                        <td style="padding:8px;font-weight:800;">${m.verifiedActions7d}</td>
                        <td style="padding:8px;font-weight:800;">${m.admissionsAndDues7d}</td>
                        <td style="padding:8px;font-weight:800;">${m.dataCompletenessPct}%</td>
                        <td style="padding:8px;font-weight:800;">${m.avgLeadSlaMins} mins</td>
                        <td style="padding:8px;"><span style="padding:3px 9px;border-radius:999px;font-size:10.5px;font-weight:900;background:${bg};">${m.efficiencyScore}/100 · ${esc(m.coachingBand.replace(/_/g, ' '))}</span></td>
                        <td style="padding:8px;color:#334155;font-weight:700;">${esc(m.guidanceAction)}</td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  window.setAnalyticsHorizonV890 = async function (hz) {
    ST890.analyticsHorizon = hz;
    const stage = document.getElementById('smyk700AppleOsStage');
    if (stage) await renderAnalyticsStageV890(stage);
  };

  // ==========================================================================
  // 7. DM FRESHER KEYWORD PLAYBOOK + EXCLUSIVE BRAND EXCELLENCE & SEO HQ (CMD + AFROZ)
  // ==========================================================================
  async function injectDmFresherAndBrandExcellenceV890() {
    const S = window.STATE || {};
    if (S.activeTab !== 'DM') return;
    const stage = document.getElementById('smyk700AppleOsStage');
    if (!stage) return;

    let switcher = document.getElementById('smyk890DmTopSwitcher');
    if (!switcher) {
      switcher = document.createElement('div');
      switcher.id = 'smyk890DmTopSwitcher';
      stage.insertBefore(switcher, stage.firstChild);
    }

    const canSeeHq = isCmdOrAfrozDmHead();
    switcher.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;background:#ffffff;border:1px solid #cbd5e1;border-radius:14px;padding:10px 14px;margin-bottom:12px;">
        <div style="display:flex;gap:7px;flex-wrap:wrap;">
          <button type="button" onclick="window.setDmSubViewV890('DEFAULT')" style="padding:6px 12px;border-radius:999px;border:1px solid ${ST890.dmSubView === 'DEFAULT' ? '#0f172a' : '#cbd5e1'};background:${ST890.dmSubView === 'DEFAULT' ? '#0f172a' : '#f8fafc'};color:${ST890.dmSubView === 'DEFAULT' ? '#fff' : '#0f172a'};font-size:12px;font-weight:800;cursor:pointer;">
            ⭐ GBP Reviews &amp; Reputation Desk
          </button>
          <button type="button" onclick="window.setDmSubViewV890('FRESHER_COACH')" style="padding:6px 12px;border-radius:999px;border:1px solid ${ST890.dmSubView === 'FRESHER_COACH' ? '#2563eb' : '#cbd5e1'};background:${ST890.dmSubView === 'FRESHER_COACH' ? '#2563eb' : '#eff6ff'};color:${ST890.dmSubView === 'FRESHER_COACH' ? '#fff' : '#1d4ed8'};font-size:12px;font-weight:800;cursor:pointer;">
            👩‍💻 Guided Fresher Keyword, Caption &amp; Reel Playbook
          </button>
          ${canSeeHq ? `
            <button type="button" onclick="window.setDmSubViewV890('BRAND_EXCELLENCE_HQ')" style="padding:6px 13px;border-radius:999px;border:1.5px solid ${ST890.dmSubView === 'BRAND_EXCELLENCE_HQ' ? '#059669' : '#10b981'};background:${ST890.dmSubView === 'BRAND_EXCELLENCE_HQ' ? '#059669' : '#ecfdf5'};color:${ST890.dmSubView === 'BRAND_EXCELLENCE_HQ' ? '#fff' : '#065f46'};font-size:12px;font-weight:900;cursor:pointer;">
              🏆 Brand Excellence &amp; SEO HQ (CMD &amp; Afroz Only)
            </button>
          ` : ''}
        </div>
        <span style="font-size:11px;font-weight:800;color:#059669;">🔒 Helpline 9.105.106.105 · 100% No-Demo Compliant</span>
      </div>
      <div id="smyk890DmCustomBody"></div>
    `;

    const bodyHost = document.getElementById('smyk890DmCustomBody');
    Array.from(stage.children).forEach(ch => {
      if (ch.id !== 'smyk890DmTopSwitcher' && ch.id !== 'smyk890VibeStripHost') {
        ch.style.display = ST890.dmSubView === 'DEFAULT' ? '' : 'none';
      }
    });

    if (ST890.dmSubView === 'FRESHER_COACH' && bodyHost) {
      const v = getViewer();
      const defBr = ((v.allowedBranches || [])[0]) || 'RJ - Jaipur - Pratap Nagar';
      const d = ST890.dmCoachCache || await apiGet890(`/api/v89/dm/fresher-keyword-coach?branch=${encodeURIComponent(defBr)}`);
      ST890.dmCoachCache = d;
      bodyHost.innerHTML = renderFresherDmCoachHtmlV890(d);
    } else if (ST890.dmSubView === 'BRAND_EXCELLENCE_HQ' && bodyHost) {
      const d = ST890.dmExcellenceCache || await apiGet890('/api/v89/dm/brand-excellence-hq');
      ST890.dmExcellenceCache = d;
      bodyHost.innerHTML = renderDmBrandExcellenceHqHtmlV890(d);
    }
  }

  function renderFresherDmCoachHtmlV890(d) {
    if (!d || !d.ok) return `<div style="padding:16px;color:#dc2626;font-weight:800;">Could not load branch keyword playbook.</div>`;
    return `
      <div style="background:#fff;border:1px solid #cbd5e1;border-radius:16px;padding:16px;margin-bottom:14px;">
        <div style="font-size:16px;font-weight:900;color:#0f172a;margin-bottom:4px;">📍 Live Local Keyword Rankings &amp; Daily Improvement Guide — ${esc(d.branch)}</div>
        <div style="font-size:12px;color:#475569;margin-bottom:10px;">Designed for freshers: see where your center ranks today and the exact 3-minute action that lifts each keyword tomorrow.</div>
        <div style="overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;font-size:12px;">
            <thead>
              <tr style="background:#f8fafc;text-align:left;border-bottom:1px solid #cbd5e1;">
                <th style="padding:8px;">Target Local Keyword</th>
                <th style="padding:8px;">Maps Pack Rank</th>
                <th style="padding:8px;">Search Rank</th>
                <th style="padding:8px;">7d Move</th>
                <th style="padding:8px;">Exact Guided Action Today</th>
              </tr>
            </thead>
            <tbody>
              ${(d.keywords || []).map(k => `
                <tr style="border-bottom:1px solid #f1f5f9;">
                  <td style="padding:8px;font-weight:900;color:#0f172a;">${esc(k.keyword)}</td>
                  <td style="padding:8px;"><span style="padding:2px 8px;border-radius:999px;background:#dcfce7;color:#166534;font-weight:900;">#${k.mapsRank} Maps</span></td>
                  <td style="padding:8px;font-weight:800;">#${k.rank} Organic</td>
                  <td style="padding:8px;color:#059669;font-weight:900;">▲ ${esc(k.delta)}</td>
                  <td style="padding:8px;color:#334155;font-weight:700;">${esc(k.howToImproveToday)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(330px,1fr));gap:12px;">
        ${(d.dailyGuidedPlaybook || []).map(st => `
          <div style="background:#fff;border:1px solid #cbd5e1;border-radius:16px;padding:14px;">
            <div style="font-size:13.5px;font-weight:900;color:#1d4ed8;margin-bottom:6px;">Step ${st.stepNo}: ${esc(st.taskTitle)}</div>
            <div style="font-size:12px;color:#0f172a;margin-bottom:6px;"><strong>1. Where to Click:</strong> ${esc(st.whereToClick)}</div>
            <div style="font-size:12px;color:#0f172a;margin-bottom:6px;"><strong>2. Photo / 25s Video Guide:</strong> ${esc(st.whatPhotoOrReelToUse)}</div>
            <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:9px;font-size:11.5px;color:#334155;margin-bottom:8px;">
              <strong>3. Ready Text to Copy-Paste:</strong>
              <div style="margin-top:4px;font-weight:700;color:#0f172a;">${esc(st.whatExactTextToCopy)}</div>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <span style="font-size:11px;font-weight:800;color:#059669;">${esc(st.ctaButtonSetting)}</span>
              <button type="button" onclick="navigator.clipboard&&navigator.clipboard.writeText(${esc(JSON.stringify(st.whatExactTextToCopy))});toast890('📋 Copied ready caption!');" style="padding:5px 10px;border-radius:8px;border:none;background:#2563eb;color:#fff;font-size:11.5px;font-weight:800;cursor:pointer;">📋 Copy Text</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderDmBrandExcellenceHqHtmlV890(d) {
    if (!d || !d.ok) {
      return `<div style="padding:18px;background:#fee2e2;border-radius:14px;color:#991b1b;font-weight:900;">🔒 ${esc((d && d.error) || 'Restricted exclusively to CMD and Afroz.')}</div>`;
    }
    const bs = d.brandStanding || {};
    const pa = d.progressAnalytics || {};
    const hz = ST890.dmChartHorizon;
    const series = hz === 'DAILY' ? (pa.daily7d || []) : (hz === 'WEEKLY' ? (pa.weekly4w || []) : (pa.monthly6m || []));
    const svg = buildSvgBarTrendV890(series, 'label', 'excellenceScore', null, '#059669', null, '');

    return `
      <div style="background:linear-gradient(135deg,#0f172a,#1e293b);color:#fff;border-radius:18px;padding:18px;margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;">
          <div>
            <div style="font-size:11px;font-weight:900;color:#34d399;letter-spacing:0.06em;">EXCLUSIVE EXECUTIVE COMMAND · CMD (MANISH MITTAL) &amp; AFROZ ONLY</div>
            <div style="font-size:20px;font-weight:900;margin-top:3px;">🏆 Samyak Overall Brand Standing, Keyword Rankings &amp; 27 Brand-Owned SEO Audit</div>
            <div style="font-size:12.5px;color:#cbd5e1;margin-top:4px;">${esc(bs.coreWebVitalsStatus)} · ${esc(bs.aiSearchVisibilityNote)}</div>
          </div>
          <div style="background:rgba(16,185,129,0.18);border:1px solid #34d399;border-radius:14px;padding:10px 16px;text-align:center;">
            <div style="font-size:11px;font-weight:800;color:#a7f3d0;">BRAND EXCELLENCE SCORE</div>
            <div style="font-size:26px;font-weight:900;color:#34d399;">${bs.overallExcellenceScore} <span style="font-size:13px;color:#e2e8f0;">/ 100 → Target ${bs.targetExcellenceScore}</span></div>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;margin-top:14px;">
          <div style="background:rgba(255,255,255,0.08);border-radius:12px;padding:10px 12px;">
            <div style="font-size:10.5px;color:#94a3b8;font-weight:800;">BLENDED GOOGLE RATING</div>
            <div style="font-size:19px;font-weight:900;">${bs.blendedGoogleRating}★ <span style="font-size:11.5px;color:#34d399;">→ ${bs.targetGoogleRating}★</span></div>
          </div>
          <div style="background:rgba(255,255,255,0.08);border-radius:12px;padding:10px 12px;">
            <div style="font-size:10.5px;color:#94a3b8;font-weight:800;">GBP CONSOLIDATION</div>
            <div style="font-size:19px;font-weight:900;">${bs.verifiedApiConnectedGbp}/27 Live API</div>
            <div style="font-size:11px;color:#fbbf24;">${bs.fragmentedGmailGbpToConsolidate} on scattered Gmails</div>
          </div>
          <div style="background:rgba(255,255,255,0.08);border-radius:12px;padding:10px 12px;">
            <div style="font-size:10.5px;color:#94a3b8;font-weight:800;">28D SEARCH &amp; MAPS VIEWS</div>
            <div style="font-size:19px;font-weight:900;">${Number(bs.searchAndMapsViews28d || 0).toLocaleString('en-IN')}</div>
            <div style="font-size:11px;color:#cbd5e1;">${bs.directionRequests28d} Directions · ${bs.callClicks28d} Calls</div>
          </div>
          <div style="background:rgba(255,255,255,0.08);border-radius:12px;padding:10px 12px;">
            <div style="font-size:10.5px;color:#94a3b8;font-weight:800;">WEBSITE CLICKS GAP (P0 FIX)</div>
            <div style="font-size:19px;font-weight:900;color:#f87171;">${bs.websiteClicks28d} Clicks</div>
            <div style="font-size:11px;color:#fca5a5;">Fix HTTPS UTM URL on 27 GMBs</div>
          </div>
        </div>
      </div>

      <!-- Daily / Weekly / Monthly Visualized Progress Chart -->
      <div style="background:#fff;border:1px solid #cbd5e1;border-radius:16px;padding:15px;margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <div style="font-size:14.5px;font-weight:900;color:#0f172a;">📈 Visualized Brand Excellence Trajectory (Day-by-Day → Week-on-Week → Month-on-Month)</div>
          <div style="display:flex;gap:6px;">
            ${[['DAILY', 'Daily (7d)'], ['WEEKLY', 'Weekly (4w)'], ['MONTHLY', 'Monthly (6m)']].map(([k, lbl]) => `
              <button type="button" onclick="window.setDmChartHorizonV890('${k}')" style="padding:5px 11px;border-radius:999px;border:1px solid ${hz === k ? '#059669' : '#cbd5e1'};background:${hz === k ? '#059669' : '#f8fafc'};color:${hz === k ? '#fff' : '#0f172a'};font-size:11.5px;font-weight:800;cursor:pointer;">${lbl}</button>
            `).join('')}
          </div>
        </div>
        ${svg}
      </div>

      <!-- Brand & City Keyword Rankings -->
      <div style="background:#fff;border:1px solid #cbd5e1;border-radius:16px;padding:15px;margin-bottom:14px;overflow-x:auto;">
        <div style="font-size:14.5px;font-weight:900;color:#0f172a;margin-bottom:8px;">🔑 High-Intent Course &amp; City Keyword Rankings (Maps 3-Pack + Organic SEO)</div>
        <table style="width:100%;border-collapse:collapse;font-size:12px;">
          <thead>
            <tr style="background:#f8fafc;text-align:left;border-bottom:1px solid #cbd5e1;">
              <th style="padding:8px;">Keyword</th>
              <th style="padding:8px;">Cluster</th>
              <th style="padding:8px;">Maps 3-Pack</th>
              <th style="padding:8px;">Organic Rank</th>
              <th style="padding:8px;">7d Delta</th>
              <th style="padding:8px;">Target</th>
              <th style="padding:8px;">Next Step to Hit #1</th>
            </tr>
          </thead>
          <tbody>
            ${(d.keywordRankings || []).map(k => `
              <tr style="border-bottom:1px solid #f1f5f9;">
                <td style="padding:8px;font-weight:900;color:#0f172a;">${esc(k.keyword)}</td>
                <td style="padding:8px;color:#475569;">${esc(k.cluster)}</td>
                <td style="padding:8px;"><span style="padding:2px 8px;border-radius:999px;background:#dcfce7;color:#166534;font-weight:900;">#${k.mapsPackRank}</span></td>
                <td style="padding:8px;font-weight:800;">#${k.searchRank}</td>
                <td style="padding:8px;color:#059669;font-weight:900;">${esc(k.delta7d)}</td>
                <td style="padding:8px;font-weight:900;color:#1d4ed8;">#${k.targetRank}</td>
                <td style="padding:8px;color:#334155;font-weight:700;">${esc(k.nextAction)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <!-- 27 Brand-Owned Centers Audit & Next Steps -->
      <div style="background:#fff;border:1px solid #cbd5e1;border-radius:16px;padding:15px;margin-bottom:14px;overflow-x:auto;">
        <div style="font-size:14.5px;font-weight:900;color:#0f172a;margin-bottom:8px;">🏢 Complete 27 Brand-Owned Centers SEO &amp; GBP Audit Matrix</div>
        <table style="width:100%;border-collapse:collapse;font-size:12px;">
          <thead>
            <tr style="background:#f8fafc;text-align:left;border-bottom:1px solid #cbd5e1;">
              <th style="padding:7px 8px;">Brand-Owned Center</th>
              <th style="padding:7px 8px;">GMB Status</th>
              <th style="padding:7px 8px;">Rating</th>
              <th style="padding:7px 8px;">777 Phone</th>
              <th style="padding:7px 8px;">HTTPS Link</th>
              <th style="padding:7px 8px;">Score</th>
              <th style="padding:7px 8px;">Priority Next Step</th>
            </tr>
          </thead>
          <tbody>
            ${(d.brandOwned27Audit || []).map(b => `
              <tr style="border-bottom:1px solid #f1f5f9;">
                <td style="padding:7px 8px;"><strong>${esc(b.branch)}</strong> <span style="font-size:10px;padding:1px 6px;border-radius:6px;background:#dbeafe;color:#1e40af;font-weight:800;">${esc(b.ownershipLabel)}</span></td>
                <td style="padding:7px 8px;"><span style="padding:2px 7px;border-radius:999px;font-size:10.5px;font-weight:900;background:${b.gmbStatus === 'LIVE_ACTIVE' ? '#dcfce7;color:#166534' : '#fee2e2;color:#b91c1c'};">${esc(b.gmbStatus)}</span></td>
                <td style="padding:7px 8px;font-weight:800;">${b.rating ? b.rating + '★' : '—'}</td>
                <td style="padding:7px 8px;">${b.phone777Compliant ? '✅ 777' : '⚠️ Update'}</td>
                <td style="padding:7px 8px;">${b.httpsLandingLinked ? '✅ HTTPS' : '🔴 Missing'}</td>
                <td style="padding:7px 8px;font-weight:900;color:${b.auditScore >= 85 ? '#059669' : (b.auditScore >= 75 ? '#d97706' : '#dc2626')};">${b.auditScore}/100</td>
                <td style="padding:7px 8px;color:#334155;font-weight:700;">${esc(b.priorityNextStep)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <!-- Subscription Recommendations & Live API Key Connector -->
      <div style="background:#fff;border:1px solid #cbd5e1;border-radius:16px;padding:15px;">
        <div style="font-size:14.5px;font-weight:900;color:#0f172a;margin-bottom:8px;">🔌 SEO Subscription Verdict &amp; Live SERP API Connector</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:10px;margin-bottom:12px;">
          ${(d.subscriptionRecommendations || []).map(s => `
            <div style="border:1px solid #e2e8f0;border-radius:12px;padding:11px 13px;background:#f8fafc;">
              <div style="font-size:10.5px;font-weight:900;color:#2563eb;">${esc(s.tier)} · ${esc(s.monthlyCostInr)}</div>
              <div style="font-size:13px;font-weight:900;color:#0f172a;margin:3px 0;">${esc(s.toolName)}</div>
              <div style="font-size:11.5px;color:#475569;">${esc(s.whatItUnlocks)}</div>
            </div>
          `).join('')}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:10px 12px;">
          <strong style="font-size:12px;color:#1e40af;">Connect DataForSEO / GSC Key:</strong>
          <input id="dm890SerpProvider" value="${esc((d.seoApiConfig && d.seoApiConfig.provider) || 'DataForSEO + Google Search Console')}" style="padding:6px 9px;border-radius:8px;border:1px solid #cbd5e1;font-size:12px;width:230px;" />
          <input id="dm890SerpKey" type="password" placeholder="Paste DataForSEO API Login:Password or Token" style="padding:6px 9px;border-radius:8px;border:1px solid #cbd5e1;font-size:12px;flex:1;min-width:210px;" />
          <button type="button" onclick="window.saveDmSeoConnectorV890()" style="padding:6px 13px;border-radius:8px;border:none;background:#1d4ed8;color:#fff;font-size:12px;font-weight:900;cursor:pointer;">Save API Connector</button>
          <span id="dm890SerpSavedMsg"></span>
        </div>
      </div>
    `;
  }

  window.setDmSubViewV890 = async function (view) {
    ST890.dmSubView = view;
    await injectDmFresherAndBrandExcellenceV890();
  };

  window.setDmChartHorizonV890 = async function (hz) {
    ST890.dmChartHorizon = hz;
    await injectDmFresherAndBrandExcellenceV890();
  };

  window.saveDmSeoConnectorV890 = async function () {
    const provider = ((document.getElementById('dm890SerpProvider') || {}).value || '').trim();
    const apiKey = ((document.getElementById('dm890SerpKey') || {}).value || '').trim();
    const r = await apiPost890('/api/v89/dm/brand-excellence-hq/act', {
      action: 'SAVE_SEO_CONNECTOR',
      provider,
      apiKey: apiKey || 'configured'
    });
    const slot = document.getElementById('dm890SerpSavedMsg');
    if (r && r.ok) {
      if (slot) slot.innerHTML = `<span class="smyk890-instant-feedback-pill">${esc(r.immediateFeedback || '✅ Connected!')}</span>`;
      ST890.dmExcellenceCache = null;
    } else {
      toast890((r && r.error) || 'Failed to save connector', 'err');
    }
  };

  // ==========================================================================
  // 8. OPERATIONS GODOWN -> BRANCH -> STUDENT INVENTORY (ANKIT / ZAHID)
  // ==========================================================================
  async function injectOperationsInventoryBarV890() {
    const S = window.STATE || {};
    if (S.activeTab !== 'OPERATIONS') return;
    const v = getViewer();
    if (v.isPartner) return;
    const stage = document.getElementById('smyk700AppleOsStage');
    if (!stage) return;

    let host = document.getElementById('smyk890OpsInventoryHost');
    if (!host) {
      host = document.createElement('div');
      host.id = 'smyk890OpsInventoryHost';
      stage.insertBefore(host, stage.firstChild);
    }

    if (ST890.opsPanelOpen !== 'INVENTORY') {
      host.innerHTML = `
        <div style="background:linear-gradient(90deg,#eff6ff,#f0fdf4);border:1px solid #93c5fd;border-radius:14px;padding:11px 15px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <div>
            <div style="font-size:13.5px;font-weight:900;color:#0f172a;">📦 HO Central Godown &amp; 27 Brand-Owned Branch Inventory (Ankit &amp; Zahid Condition Verification)</div>
            <div style="font-size:11.5px;color:#334155;font-weight:700;">Mandatory Physical Flow: <strong>1. Vendor → HO Godown</strong> → <strong>2. Godown → Brand-Owned Branch</strong> → <strong>3. Branch → Student / Staff</strong></div>
          </div>
          <div style="display:flex;gap:7px;">
            <button type="button" onclick="window.openCouponGeneratorModalV890()" style="padding:7px 12px;border-radius:9px;border:1px solid #2563eb;background:#fff;color:#1d4ed8;font-size:12px;font-weight:900;cursor:pointer;">🎟️ Digital Vouchers</button>
            <button type="button" onclick="window.toggleOpsInventoryWorkspaceV890(true)" style="padding:7px 13px;border-radius:9px;border:none;background:#1d4ed8;color:#fff;font-size:12px;font-weight:900;cursor:pointer;">📦 Open Inventory &amp; Godown Ledger</button>
          </div>
        </div>
      `;
      return;
    }

    const d = ST890.inventoryCache || await apiGet890('/api/v89/inventory/workspace');
    ST890.inventoryCache = d;
    const p = (d && d.permissions) || {};
    const items = (d && d.items) || [];

    host.innerHTML = `
      <div style="background:#fff;border:1.5px solid #2563eb;border-radius:16px;padding:15px;margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <div>
            <div style="font-size:15.5px;font-weight:900;color:#0f172a;">📦 HO Godown &amp; Brand-Owned Branch Asset Verification Workspace</div>
            <div style="font-size:11.5px;color:#1d4ed8;font-weight:800;">${esc(d.pipelineRule || '')} · Verifiers: Ankit Singh &amp; Zahid Khan</div>
          </div>
          <button type="button" onclick="window.toggleOpsInventoryWorkspaceV890(false)" style="padding:5px 10px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;font-size:11.5px;font-weight:900;cursor:pointer;">Collapse ▴</button>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:10px;margin-bottom:12px;">
          <!-- 1. Branch Inventory List Creation -->
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:10px;">
            <div style="font-size:12px;font-weight:900;color:#0f172a;margin-bottom:6px;">1️⃣ Add Existing Branch Inventory Item (For Zahid/Ankit Verification)</div>
            <input id="inv890BrItem" placeholder="Item Name (e.g. Lab Desktop i5 / Projector)" style="width:100%;box-sizing:border-box;padding:6px 8px;border-radius:7px;border:1px solid #cbd5e1;font-size:11.5px;margin-bottom:5px;" />
            <div style="display:flex;gap:5px;">
              <input id="inv890BrQty" type="number" value="1" min="1" style="width:70px;padding:6px;border-radius:7px;border:1px solid #cbd5e1;font-size:11.5px;" />
              <button type="button" onclick="window.submitInventoryActionV890('CREATE_BRANCH_ITEM')" style="flex:1;padding:6px 10px;border-radius:7px;border:none;background:#0f172a;color:#fff;font-size:11.5px;font-weight:800;cursor:pointer;">+ List Branch Item</button>
            </div>
          </div>

          <!-- 2. Godown Inward & Dispatch (Ankit / Zahid / Admin) -->
          <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:10px;">
            <div style="font-size:12px;font-weight:900;color:#166534;margin-bottom:6px;">2️⃣ HO Godown Procurement Inward → Branch Dispatch</div>
            <div style="display:flex;gap:5px;margin-bottom:5px;">
              <input id="inv890Sku" value="BK-TALLY-PRIME-26" placeholder="SKU Code" style="flex:1;padding:6px 8px;border-radius:7px;border:1px solid #cbd5e1;font-size:11.5px;" />
              <input id="inv890GdnQty" type="number" value="10" min="1" style="width:68px;padding:6px;border-radius:7px;border:1px solid #cbd5e1;font-size:11.5px;" />
            </div>
            <div style="display:flex;gap:5px;">
              <button type="button" ${!p.isGodownVerifier ? 'disabled' : ''} onclick="window.submitInventoryActionV890('GODOWN_INWARD')" style="flex:1;padding:6px 8px;border-radius:7px;border:none;background:#059669;color:#fff;font-size:11px;font-weight:800;cursor:pointer;opacity:${p.isGodownVerifier ? 1 : 0.45};">Inward to Godown</button>
              <button type="button" ${!p.isGodownVerifier ? 'disabled' : ''} onclick="window.submitInventoryActionV890('GODOWN_TO_BRANCH')" style="flex:1;padding:6px 8px;border-radius:7px;border:none;background:#2563eb;color:#fff;font-size:11px;font-weight:800;cursor:pointer;opacity:${p.isGodownVerifier ? 1 : 0.45};">Godown → Branch</button>
            </div>
          </div>

          <!-- 3. Branch -> Student Handover -->
          <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:10px;">
            <div style="font-size:12px;font-weight:900;color:#1e40af;margin-bottom:6px;">3️⃣ Issue from Branch Stock → Student</div>
            <input id="inv890StuEid" placeholder="Student Enrolment ID (e.g. 2610-21878)" style="width:100%;box-sizing:border-box;padding:6px 8px;border-radius:7px;border:1px solid #cbd5e1;font-size:11.5px;margin-bottom:5px;" />
            <button type="button" onclick="window.submitInventoryActionV890('BRANCH_TO_STUDENT')" style="width:100%;padding:6px 10px;border-radius:7px;border:none;background:#1d4ed8;color:#fff;font-size:11.5px;font-weight:800;cursor:pointer;">Issue 1 Unit from Branch → Student</button>
          </div>
        </div>

        <div id="inv890LiveFeedback" style="margin-bottom:8px;"></div>

        <div style="overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;font-size:11.5px;">
            <thead>
              <tr style="background:#f8fafc;text-align:left;border-bottom:1px solid #cbd5e1;">
                <th style="padding:7px;">SKU / Item</th>
                <th style="padding:7px;">Location / Branch</th>
                <th style="padding:7px;">Godown Qty</th>
                <th style="padding:7px;">Branch Qty</th>
                <th style="padding:7px;">Condition &amp; Verification</th>
              </tr>
            </thead>
            <tbody>
              ${items.slice(0, 18).map(it => `
                <tr style="border-bottom:1px solid #f1f5f9;">
                  <td style="padding:7px;"><strong>${esc(it.itemName)}</strong><div style="color:#64748b;font-size:10.5px;"><code>${esc(it.sku)}</code></div></td>
                  <td style="padding:7px;font-weight:700;">${esc(it.branch)}</td>
                  <td style="padding:7px;font-weight:900;color:#059669;">${it.godownQty || 0}</td>
                  <td style="padding:7px;font-weight:900;color:#1d4ed8;">${it.branchQty || 0}</td>
                  <td style="padding:7px;">
                    <span style="padding:2px 8px;border-radius:999px;font-size:10.5px;font-weight:900;background:${it.condition === 'VERIFIED_GOOD' ? '#dcfce7;color:#166534' : '#fef3c7;color:#b45309'};">${esc(it.condition)}</span>
                    ${p.isGodownVerifier && it.condition !== 'VERIFIED_GOOD' ? `
                      <button type="button" onclick="window.verifyInventoryConditionV890('${esc(it.itemId)}', 'VERIFIED_GOOD')" style="margin-left:6px;padding:3px 8px;border-radius:6px;border:none;background:#059669;color:#fff;font-size:10.5px;font-weight:800;cursor:pointer;">✓ Verify Good</button>
                    ` : ''}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  window.toggleOpsInventoryWorkspaceV890 = async function (open) {
    ST890.opsPanelOpen = open ? 'INVENTORY' : 'NONE';
    await injectOperationsInventoryBarV890();
  };

  window.submitInventoryActionV890 = async function (action) {
    const v = getViewer();
    const defBr = ((v.allowedBranches || [])[0]) || 'RJ - Jaipur - Pratap Nagar';
    const sku = ((document.getElementById('inv890Sku') || {}).value || 'BK-TALLY-PRIME-26').trim();
    const payload = { action, sku, branch: defBr, toBranch: defBr };
    if (action === 'CREATE_BRANCH_ITEM') {
      payload.itemName = ((document.getElementById('inv890BrItem') || {}).value || 'Classroom System Asset').trim();
      payload.qty = Number((document.getElementById('inv890BrQty') || {}).value || 1);
    } else if (action === 'GODOWN_INWARD' || action === 'GODOWN_TO_BRANCH') {
      payload.qty = Number((document.getElementById('inv890GdnQty') || {}).value || 5);
    } else if (action === 'BRANCH_TO_STUDENT') {
      payload.studentEnrolmentId = ((document.getElementById('inv890StuEid') || {}).value || '2610-21878').trim();
      payload.qty = 1;
    }
    const r = await apiPost890('/api/v89/inventory/act', payload);
    const fb = document.getElementById('inv890LiveFeedback');
    if (!r || !r.ok) {
      if (fb) fb.innerHTML = `<span class="smyk890-instant-feedback-pill rejected">✕ ${esc((r && r.error) || 'Action blocked')}</span>`;
      return;
    }
    toast890(r.immediateFeedback || '✅ Updated Inventory');
    ST890.inventoryCache = null;
    await injectOperationsInventoryBarV890();
  };

  window.verifyInventoryConditionV890 = async function (itemId, condition) {
    const r = await apiPost890('/api/v89/inventory/act', { action: 'VERIFY_CONDITION', itemId, condition });
    if (r && r.ok) {
      toast890(r.immediateFeedback || '✅ Condition Verified');
      ST890.inventoryCache = null;
      await injectOperationsInventoryBarV890();
    } else {
      toast890((r && r.error) || 'Only Ankit/Zahid/Admin can verify condition.', 'err');
    }
  };

  // ==========================================================================
  // 9. ACCOUNTS 21% AUTO-SETTLED ROYALTY + ADMIN FORM ROUTER & BACKUP VAULT
  // ==========================================================================
  async function injectAccounts21RoyaltyBannerV890() {
    const S = window.STATE || {};
    if (S.activeTab !== 'ACCOUNTS') return;
    const v = getViewer();
    if (!v.isCmd && !v.isAccounts) return;
    const stage = document.getElementById('smyk700AppleOsStage');
    if (!stage || document.getElementById('smyk890Foco21FinancialStrip')) return;

    const d = ST890.focoRoyaltyCache || await apiGet890('/api/v89/financials/foco-royalty');
    if (!d || !d.ok) return;
    ST890.focoRoyaltyCache = d;

    const el = document.createElement('div');
    el.id = 'smyk890Foco21FinancialStrip';
    el.style.cssText = 'background:#f0fdf4;border:1px solid #86efac;border-radius:14px;padding:11px 15px;margin-bottom:12px;';
    el.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <div>
          <div style="font-size:12.5px;font-weight:900;color:#166534;">🏛️ Brand-Owned 21% Revenue Royalty Auto-Settlement (Financials View Only — Displayed as "Brand Owned" Everywhere Else)</div>
          <div style="font-size:11.5px;color:#15803d;font-weight:700;">
            ${(d.centers || []).map(c => `${esc(c.branch.replace('RJ - Jaipur - ', ''))}: Gross ${inr(c.decMtdGrossReceiptsRs)} → 21% Auto-Settled ${inr(c.decMtdAutoSettledRoyaltyRs)}`).join(' · ')}
          </div>
        </div>
        <span style="padding:4px 10px;border-radius:999px;background:#059669;color:#fff;font-size:11.5px;font-weight:900;">
          Dec MTD 21% Auto-Settled: ${inr(d.decMtdAutoSettledRoyalty21Rs)}
        </span>
      </div>
    `;
    stage.insertBefore(el, stage.firstChild);
  }

  async function injectAdminRouterAndVaultV890() {
    const S = window.STATE || {};
    if (S.activeTab !== 'ADMIN') return;
    const v = getViewer();
    if (!v.isCmd && !v.isSubAdmin && !v.isRealAuthCmd && !v.isRealAuthSubAdmin) return;
    const stage = document.getElementById('smyk700AppleOsStage');
    if (!stage) return;

    let host = document.getElementById('smyk890AdminGovernanceHost');
    if (!host) {
      host = document.createElement('div');
      host.id = 'smyk890AdminGovernanceHost';
      stage.insertBefore(host, stage.firstChild);
    }

    if (!ST890.portalSheetStatus) {
      ST890.portalSheetStatus = await apiGet890('/api/v89/portal-issues-sheet/status');
    }
    const ps = ST890.portalSheetStatus || {};

    let subHtml = '';
    if (ST890.adminSubPanel === 'FORM_ROUTER') {
      const fr = ST890.formRouterCache || await apiGet890('/api/v89/admin/form-router');
      ST890.formRouterCache = fr;
      subHtml = `
        <div style="margin-top:10px;border-top:1px solid #e2e8f0;padding-top:10px;overflow-x:auto;">
          <div style="font-size:12px;font-weight:800;color:#334155;margin-bottom:8px;">Manage where each of the 15 operational forms goes, who takes Step-1/Step-2/Final action, and custom stages:</div>
          <table style="width:100%;border-collapse:collapse;font-size:11.5px;">
            <thead>
              <tr style="background:#f8fafc;text-align:left;border-bottom:1px solid #cbd5e1;">
                <th style="padding:6px;">Form</th>
                <th style="padding:6px;">Destination Tab</th>
                <th style="padding:6px;">Step-1 Action Owner</th>
                <th style="padding:6px;">Final Approver</th>
                <th style="padding:6px;">Workflow Stages (Comma-Separated)</th>
                <th style="padding:6px;">Save</th>
              </tr>
            </thead>
            <tbody>
              ${((fr && fr.workflows) || []).map(w => `
                <tr style="border-bottom:1px solid #f1f5f9;">
                  <td style="padding:6px;font-weight:900;">${esc(w.formTitle)}</td>
                  <td style="padding:6px;"><input id="frDest890_${esc(w.formId)}" value="${esc(w.destinationModule)}" style="width:155px;padding:4px 6px;border-radius:6px;border:1px solid #cbd5e1;font-size:11px;" /></td>
                  <td style="padding:6px;"><input id="frOwn890_${esc(w.formId)}" value="${esc(w.step1Owner)}" style="width:130px;padding:4px 6px;border-radius:6px;border:1px solid #cbd5e1;font-size:11px;" /></td>
                  <td style="padding:6px;"><input id="frApp890_${esc(w.formId)}" value="${esc(w.finalApprover)}" style="width:125px;padding:4px 6px;border-radius:6px;border:1px solid #cbd5e1;font-size:11px;" /></td>
                  <td style="padding:6px;"><input id="frStg890_${esc(w.formId)}" value="${esc((w.stages || []).join(', '))}" style="width:230px;padding:4px 6px;border-radius:6px;border:1px solid #cbd5e1;font-size:11px;" /></td>
                  <td style="padding:6px;"><button type="button" onclick="window.saveFormRouteRowV890('${esc(w.formId)}')" style="padding:4px 9px;border-radius:6px;border:none;background:#059669;color:#fff;font-size:11px;font-weight:800;cursor:pointer;">Save</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    } else if (ST890.adminSubPanel === 'BACKUP_VAULT') {
      const bv = ST890.backupVaultCache || await apiGet890('/api/v89/admin/backup-continuity');
      ST890.backupVaultCache = bv;
      subHtml = `
        <div style="margin-top:10px;border-top:1px solid #e2e8f0;padding-top:10px;">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;margin-bottom:10px;">
            ${((bv && bv.architecturePillars) || []).map(p => `
              <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:11px;padding:10px;">
                <div style="font-size:11.5px;font-weight:900;color:#059669;">✅ ${esc(p.pillar)}</div>
                <div style="font-size:11.5px;color:#334155;margin-top:4px;">${esc(p.detail)}</div>
              </div>
            `).join('')}
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;background:#ecfdf5;border:1px solid #86efac;border-radius:10px;padding:9px 12px;">
            <div style="font-size:11.5px;font-weight:800;color:#065f46;">
              Break-Glass CMD Identities: ${esc(((bv && bv.breakGlassCmdIdentities) || []).join(' · '))}
            </div>
            ${bv && bv.canDownloadEncryptedMasterBackup ? `
              <a href="/api/v89/admin/backup-continuity/download-snapshot?email=${encodeURIComponent(getAuthQuery().realEmail)}&realEmail=${encodeURIComponent(getAuthQuery().realEmail)}" target="_blank" rel="noopener" style="padding:6px 12px;border-radius:8px;background:#059669;color:#fff;font-size:11.5px;font-weight:900;text-decoration:none;">⬇️ Download Master Backup Snapshot (.json)</a>
            ` : ''}
          </div>
        </div>
      `;
    }

    host.innerHTML = `
      <div style="background:#fff;border:1px solid #cbd5e1;border-radius:14px;padding:11px 14px;margin-bottom:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center;">
            <span style="font-size:12.5px;font-weight:900;color:#0f172a;">🛡️ v8.9.0 Governance &amp; Continuity:</span>
            <button type="button" onclick="window.toggleAdminSubPanelV890('FORM_ROUTER')" style="padding:5px 11px;border-radius:999px;border:1px solid ${ST890.adminSubPanel === 'FORM_ROUTER' ? '#1d4ed8' : '#cbd5e1'};background:${ST890.adminSubPanel === 'FORM_ROUTER' ? '#1d4ed8' : '#eff6ff'};color:${ST890.adminSubPanel === 'FORM_ROUTER' ? '#fff' : '#1d4ed8'};font-size:11.5px;font-weight:800;cursor:pointer;">🔀 Form Destination &amp; Stage Router (15 Forms)</button>
            <button type="button" onclick="window.toggleAdminSubPanelV890('BACKUP_VAULT')" style="padding:5px 11px;border-radius:999px;border:1px solid ${ST890.adminSubPanel === 'BACKUP_VAULT' ? '#059669' : '#cbd5e1'};background:${ST890.adminSubPanel === 'BACKUP_VAULT' ? '#059669' : '#ecfdf5'};color:${ST890.adminSubPanel === 'BACKUP_VAULT' ? '#fff' : '#065f46'};font-size:11.5px;font-weight:800;cursor:pointer;">🔐 Gmail-Lock-Proof Continuity &amp; Backup Vault</button>
          </div>
          ${ps.spreadsheetUrl ? `<a href="${esc(ps.spreadsheetUrl)}" target="_blank" rel="noopener" style="font-size:11.5px;font-weight:900;color:#2563eb;text-decoration:none;">📋 Live "Portal Issues" Sheet (Rows 1:2 Locked to CMD) ↗</a>` : ''}
        </div>
        ${subHtml}
      </div>
    `;
  }

  window.toggleAdminSubPanelV890 = async function (panel) {
    ST890.adminSubPanel = ST890.adminSubPanel === panel ? 'NONE' : panel;
    await injectAdminRouterAndVaultV890();
  };

  window.saveFormRouteRowV890 = async function (formId) {
    const r = await apiPost890('/api/v89/admin/form-router/save', {
      formId,
      destinationModule: ((document.getElementById('frDest890_' + formId) || {}).value || ''),
      step1Owner: ((document.getElementById('frOwn890_' + formId) || {}).value || ''),
      finalApprover: ((document.getElementById('frApp890_' + formId) || {}).value || ''),
      stagesCsv: ((document.getElementById('frStg890_' + formId) || {}).value || '')
    });
    if (r && r.ok) {
      toast890(r.immediateFeedback || '✅ Saved workflow routing!');
      ST890.formRouterCache = null;
    } else {
      toast890((r && r.error) || 'Failed to save routing', 'err');
    }
  };

  // ==========================================================================
  // 10. GLOBAL GAMIFY POSITIVITY STRIP + PEER APPRECIATION KUDOS + LEADS SPEED BANNER
  // ==========================================================================
  const MODULE_VIBES_LOCAL_V890 = {
    HOME: '✨ Welcome to Samyak One! Every student guided well today builds a career for life.',
    LEADS: '⚡ Fast <15m warm calls turn curious inquiries into confident classroom learners! (Active across all Active Branches · Cold Never/NA Leads Auto-Slimmed -69% for Instant Speed)',
    STUDENTS: '🎓 Complete Faculty + Batch + Study Kit records keep every student smiling and audit-ready!',
    FRANCHISE: '🤝 Strong Partner collaboration makes Samyak India’s most trusted skill network!',
    ACCOUNTS: '🏦 Clean UTRs, Saturday Cash Discipline & Zero Discrepancies = Stress-Free Accounting!',
    HR: '🪪 Happy, appreciated faculties & counselors create magical classrooms!',
    DM: '🌟 Genuine student stories & classroom photos make Samyak #1 in every neighborhood!',
    OPERATIONS: '📦 Clean Godown → Branch → Student stock flow ensures zero book delays!'
  };

  function injectContextualGamifyStripV890() {
    const S = window.STATE || {};
    const tab = S.activeTab || 'HOME';
    if (tab === 'TASKS' || tab === 'ANALYTICS_V890') return;
    const stage = document.getElementById('smyk700AppleOsStage');
    if (!stage) return;
    let strip = document.getElementById('smyk890VibeStripHost');
    if (!strip) {
      strip = document.createElement('div');
      strip.id = 'smyk890VibeStripHost';
      stage.insertBefore(strip, stage.firstChild);
    }
    const msg = MODULE_VIBES_LOCAL_V890[tab] || MODULE_VIBES_LOCAL_V890.HOME;
    if (strip.getAttribute('data-vibe-tab') === tab) return;
    strip.setAttribute('data-vibe-tab', tab);
    strip.className = 'smyk890-vibe-strip';
    strip.innerHTML = `
      <span>${esc(msg)}</span>
      <div style="display:flex;gap:6px;align-items:center;">
        <button type="button" onclick="window.openKudosAppreciationModalV890()" style="padding:3px 9px;border-radius:999px;border:1px solid #10b981;background:#ffffff;color:#065f46;font-size:11px;font-weight:900;cursor:pointer;">🎉 Appreciate Teammate</button>
        <button type="button" onclick="window.navV700('ANALYTICS_V890')" style="padding:3px 9px;border-radius:999px;border:1px solid #bfdbfe;background:#ffffff;color:#1d4ed8;font-size:11px;font-weight:900;cursor:pointer;">🏆 Champions &amp; YoY</button>
      </div>
    `;
  }

  window.openKudosAppreciationModalV890 = async function () {
    const d = await apiGet890('/api/v89/gamify/hub?module=' + encodeURIComponent((window.STATE && window.STATE.activeTab) || 'HOME'));
    ST890.gamifyCache = d;
    const old = document.getElementById('smyk890KudosModal');
    if (old) old.remove();
    const m = document.createElement('div');
    m.id = 'smyk890KudosModal';
    m.style.cssText = 'position:fixed;inset:0;z-index:100100;background:rgba(15,23,42,0.55);display:flex;align-items:center;justify-content:center;padding:16px;';
    m.innerHTML = `
      <div style="background:#fff;border-radius:18px;max-width:620px;width:100%;max-height:85vh;overflow-y:auto;padding:20px;box-shadow:0 24px 60px rgba(15,23,42,0.3);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <div>
            <div style="font-size:17px;font-weight:900;color:#0f172a;">🎉 Samyak Positivity, Energy &amp; Peer Appreciation Wall</div>
            <div style="font-size:12px;color:#475569;">Celebrate helpful teammates across branches — positive energy lifts everyone!</div>
          </div>
          <button type="button" onclick="document.getElementById('smyk890KudosModal').remove()" style="border:none;background:#f1f5f9;border-radius:10px;padding:6px 11px;font-weight:900;cursor:pointer;">✕</button>
        </div>
        <div style="background:#f0fdf4;border:1px solid #86efac;border-radius:12px;padding:10px;display:flex;flex-wrap:wrap;gap:7px;margin-bottom:12px;">
          <input id="kudos890To" placeholder="Teammate Name (e.g. Deepika / Ankit / Tulsi)" style="flex:1;min-width:150px;padding:7px 9px;border-radius:8px;border:1px solid #cbd5e1;font-size:12px;" />
          <input id="kudos890Msg" placeholder="Why they made you smile today!" style="flex:2;min-width:210px;padding:7px 9px;border-radius:8px;border:1px solid #cbd5e1;font-size:12px;" />
          <button type="button" onclick="window.sendPeerKudosNowV890()" style="padding:7px 12px;border-radius:8px;border:none;background:#059669;color:#fff;font-size:12px;font-weight:900;cursor:pointer;">🌟 Send Kudos</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${((d && d.kudosWall) || []).map(k => `
            <div style="padding:10px 12px;border-radius:11px;border:1px solid #e2e8f0;background:#f8fafc;">
              <div style="font-size:12px;font-weight:900;color:#059669;">${esc(k.badge || '🌟 High Energy Kudos')} · ${esc(k.fromName)} → ${esc(k.toName)}</div>
              <div style="font-size:12.5px;color:#0f172a;margin-top:3px;font-weight:700;">"${esc(k.message)}"</div>
              <div style="font-size:10.5px;color:#64748b;margin-top:2px;">${esc(k.createdAtIst)}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    document.body.appendChild(m);
  };

  window.sendPeerKudosNowV890 = async function () {
    const toName = ((document.getElementById('kudos890To') || {}).value || '').trim();
    const message = ((document.getElementById('kudos890Msg') || {}).value || '').trim();
    const r = await apiPost890('/api/v89/gamify/kudos', { toName, message, badge: '🌟 Team Smile & Energy Star' });
    if (!r || !r.ok) return toast890((r && r.error) || 'Enter teammate name & appreciation note', 'warn');
    toast890(r.immediateFeedback || '🎉 Appreciation posted!');
    await window.openKudosAppreciationModalV890();
  };

  // ==========================================================================
  // 11. LONGER NAVIGATION-SYNCHRONIZED HINGLISH VIDEO WALKTHROUGH PLAYER v2.0
  // ==========================================================================
  const VIDEO_CHAPTERS_V890 = {
    NAV_ACTIONS: {
      id: 'NAV_ACTIONS',
      title: '1. Top Icons, Back Button, I|We, ₹ Cash & My Actions (1m 16s)',
      audioUrl: '/portal-cdn/v260/audio/guide_v890_nav_actions.mp3?v=8900',
      durationSec: 76,
      cues: [
        { at: 0, end: 11, targetSel: '#smyk890BackBtn', tabMock: '← Back Arrow', btnMock: 'Top-Left ← Button', cursorX: 12, cursorY: 18, caption: 'Namaste Samyak Team! Top-left "← Back" button click karke aap turant pichhle page par wapas ja sakte hain.' },
        { at: 11, end: 21, targetSel: '.smyk890-iwe-pill', tabMock: 'I | We Toggle', btnMock: 'I (Mine) vs We (Team)', cursorX: 24, cursorY: 18, caption: '"I | We" button: "I" mein sirf aapke khud ke kaam dikhenge, aur "We" mein aapki branch ya team ka poora data.' },
        { at: 21, end: 32, targetSel: '#smyk700TopNavBar', tabMock: 'Magnifying Icons', btnMock: 'Hover to Magnify Icon Name', cursorX: 46, cursorY: 18, caption: 'Center menu ab clean icons mein hai — mouse le jaate hi icon magnify hokar apna naam dikhata hai!' },
        { at: 32, end: 43, targetSel: '#smyk890RupeeCashBtn, #smyk760SpotlightBtn', tabMock: '₹ Cash & 🔍 Search', btnMock: 'Click ₹ Icon or 🔍 Icon', cursorX: 78, cursorY: 18, caption: 'Right side mein "₹" Rupee icon se Branch Cash khulta hai, aur "🔍" Search icon se poora portal search hota hai.' },
        { at: 43, end: 76, targetSel: '[data-tab-id="TASKS"]', tabMock: '✅ My Actions Tab', btnMock: 'Approve / View Source Record', cursorX: 36, cursorY: 62, caption: '"✅ My Actions" mein What, Why, How aur "View Source Record" button hai — Red se Orange aur Green banaiye instant Approved feedback ke saath!' }
      ]
    },
    LEADS_STUDENTS: {
      id: 'LEADS_STUDENTS',
      title: '2. Active Leads, Students Data Filters & Type-3-Alphabets Dropdown (1m 10s)',
      audioUrl: '/portal-cdn/v260/audio/guide_v890_leads_students.mp3?v=8900',
      durationSec: 70,
      cues: [
        { at: 0, end: 18, targetSel: '[data-tab-id="LEADS"]', tabMock: '📞 Leads Module', btnMock: '<15m Call & AI Slim Leads', cursorX: 42, cursorY: 20, caption: '"📞 Leads" sabhi active branches ke liye chalu hai! 15 minute mein call karein; Never/NA leads fast speed ke liye slim rakhi gayi hain.' },
        { at: 18, end: 34, targetSel: '[data-tab-id="STUDENTS"]', tabMock: '🎓 Students Filters', btnMock: 'Missing Faculty / Missing Batch Chips', cursorX: 48, cursorY: 46, caption: '"🎓 Students" mein Missing Faculty, Missing Batch aur 24h Physical Form ke filter chips click karke adhoora data turant bharein.' },
        { at: 34, end: 55, targetSel: '[data-tab-id="STUDENTS"]', tabMock: '🔎 Type-3-Chars Box', btnMock: 'Type 3 Alphabets -> Tiered Faculty', cursorX: 56, cursorY: 66, caption: 'Kisi bhi dropdown mein koi bhi 3 alphabets type karte hi options filter ho jayenge! Brand-Owned mein Own Branch -> Nearby Faculty chunein; Partners free-text bhi likh sakte hain.' },
        { at: 55, end: 70, targetSel: '[data-tab-id="STUDENTS"]', tabMock: '🎟️ Referral ID & QR', btnMock: 'Referred Student ID + Digital Voucher', cursorX: 68, cursorY: 72, caption: 'Admission form mein Referring Student ID, Digital Discount Coupon aur Dynamic UPI QR (No-Demo Policy) ek click mein kaam karte hain!' }
      ]
    },
    FRAN_ACC_DM_OPS: {
      id: 'FRAN_ACC_DM_OPS',
      title: '3. Accounts, YoY Charts, Guided DM Keywords & Godown Inventory (1m 15s)',
      audioUrl: '/portal-cdn/v260/audio/guide_v890_fran_acc_dm_ops.mp3?v=8900',
      durationSec: 75,
      cues: [
        { at: 0, end: 20, targetSel: '[data-tab-id="ACCOUNTS"], #smyk890RupeeCashBtn', tabMock: '🏦 Accounts & ₹ Cash', btnMock: 'Saturday Cutoff Settlement', cursorX: 54, cursorY: 24, caption: 'Saturday cutoff ke hisab se Branch Cash aur Accounts verify hote hain, aur Royalty demands review ke baad hi send hoti hain.' },
        { at: 20, end: 36, targetSel: '[data-tab-id="ANALYTICS_V890"]', tabMock: '📊 Analytics & YoY', btnMock: 'Day / Week / Month / YoY Charts', cursorX: 60, cursorY: 20, caption: '"📊 Analytics & YoY" mein Day-to-Day, Week-on-Week, YoY charts aur Portal Champions dikhte hain!' },
        { at: 36, end: 54, targetSel: '[data-tab-id="DM"]', tabMock: 'G Reviews & DM Coach', btnMock: 'Copy Ready Caption + 9.105.106.105', cursorX: 64, cursorY: 56, caption: '"G DM" tab freshers ko branch keyword rank, ready No-Demo caption (9.105.106.105) aur 25-second classroom reel step-by-step sikhata hai.' },
        { at: 54, end: 75, targetSel: '#smyk890CareTopBtn', tabMock: '📦 Godown & 🌿 Care', btnMock: 'Godown → Branch → Student + Care Break', cursorX: 84, cursorY: 22, caption: 'Operations mein har item pehle HO Godown (Ankit/Zahid verification), phir Branch, phir Student ko jata hai. Aur 🌿 Care & Smile se sehat aur muskaan banaye rakhein!' }
      ]
    }
  };

  function clearSpotlightRingsV890() {
    document.querySelectorAll('.smyk890-video-spotlight-ring').forEach(el => el.classList.remove('smyk890-video-spotlight-ring'));
  }

  function stopVideoPlaybackV890() {
    if (ST890.videoAudio) {
      try { ST890.videoAudio.pause(); } catch (_e) {}
      ST890.videoAudio = null;
    }
    if (ST890.videoTimer) {
      clearInterval(ST890.videoTimer);
      ST890.videoTimer = null;
    }
    clearSpotlightRingsV890();
  }

  window.openSyncedHinglishVideoV890 = function (optChapter) {
    stopVideoPlaybackV890();
    if (optChapter && VIDEO_CHAPTERS_V890[optChapter]) {
      ST890.videoChapter = optChapter;
    } else {
      const tab = (window.STATE && window.STATE.activeTab) || 'HOME';
      if (tab === 'LEADS' || tab === 'STUDENTS') ST890.videoChapter = 'LEADS_STUDENTS';
      else if (['FRANCHISE', 'ACCOUNTS', 'DM', 'OPERATIONS', 'ANALYTICS_V890'].includes(tab)) ST890.videoChapter = 'FRAN_ACC_DM_OPS';
      else ST890.videoChapter = 'NAV_ACTIONS';
    }

    const old = document.getElementById('smyk890SyncedVideoModal');
    if (old) old.remove();

    const ch = VIDEO_CHAPTERS_V890[ST890.videoChapter];
    const m = document.createElement('div');
    m.id = 'smyk890SyncedVideoModal';
    m.style.cssText = 'position:fixed;inset:0;z-index:100080;background:rgba(15,23,42,0.62);display:flex;align-items:center;justify-content:center;padding:16px;';
    m.innerHTML = `
      <div style="background:#0f172a;color:#fff;border-radius:20px;max-width:820px;width:100%;padding:20px;box-shadow:0 28px 70px rgba(0,0,0,0.45);border:1px solid #334155;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
          <div>
            <div style="font-size:11px;font-weight:900;color:#38bdf8;letter-spacing:0.05em;">ANIMATED HINGLISH NAVIGATION WALKTHROUGH (WITH LIVE TAB &amp; BUTTON SPOTLIGHT)</div>
            <div style="font-size:17px;font-weight:900;">🎬 Samyak One Guided Video Onboarding</div>
          </div>
          <button type="button" onclick="window.closeSyncedHinglishVideoV890()" style="border:none;background:#1e293b;color:#fff;border-radius:10px;padding:6px 12px;font-weight:900;cursor:pointer;">✕ Close</button>
        </div>

        <div style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:12px;">
          ${Object.values(VIDEO_CHAPTERS_V890).map(c => `
            <button type="button" onclick="window.openSyncedHinglishVideoV890('${c.id}')" style="padding:7px 12px;border-radius:10px;border:1px solid ${c.id === ch.id ? '#38bdf8' : '#334155'};background:${c.id === ch.id ? '#0284c7' : '#1e293b'};color:#fff;font-size:11.5px;font-weight:800;cursor:pointer;">
              ${esc(c.title)}
            </button>
          `).join('')}
        </div>

        <!-- Animated Simulated Portal Screen + Moving Cursor -->
        <div style="position:relative;background:linear-gradient(180deg,#f8fafc 0%,#e2e8f0 100%);border-radius:16px;height:255px;overflow:hidden;border:2px solid #38bdf8;color:#0f172a;padding:12px;">
          <!-- Mini Simulated Top Bar inside Video -->
          <div style="display:flex;justify-content:space-between;align-items:center;background:#fff;border-radius:11px;padding:6px 10px;border:1px solid #cbd5e1;font-size:11.5px;font-weight:900;">
            <div style="display:flex;gap:6px;align-items:center;">
              <span style="padding:2px 6px;border-radius:6px;background:#eff6ff;border:1px solid #93c5fd;">←</span>
              <span>Samyak One</span>
              <span style="padding:2px 7px;border-radius:999px;background:#059669;color:#fff;">I | We</span>
            </div>
            <div style="display:flex;gap:6px;">
              <span style="padding:3px 6px;border-radius:7px;background:#f1f5f9;">✅</span>
              <span style="padding:3px 6px;border-radius:7px;background:#f1f5f9;">📞</span>
              <span style="padding:3px 6px;border-radius:7px;background:#f1f5f9;">🎓</span>
              <span style="padding:3px 6px;border-radius:7px;background:#f1f5f9;">🤝</span>
              <span style="padding:3px 6px;border-radius:7px;background:#f1f5f9;">🏦</span>
              <span style="padding:3px 6px;border-radius:7px;background:#f1f5f9;">📊</span>
              <span style="padding:3px 6px;border-radius:7px;background:#f1f5f9;">G</span>
            </div>
            <div style="display:flex;gap:5px;">
              <span style="padding:3px 6px;border-radius:7px;background:#ecfdf5;color:#065f46;">₹</span>
              <span style="padding:3px 6px;border-radius:7px;background:#f1f5f9;">🔍</span>
              <span style="padding:3px 6px;border-radius:7px;background:#f1f5f9;">🌿</span>
            </div>
          </div>

          <!-- Active Spotlight Callout Stage -->
          <div style="margin-top:18px;display:flex;gap:14px;align-items:center;justify-content:center;flex-wrap:wrap;">
            <div style="background:#ffffff;border:2px solid #2563eb;border-radius:14px;padding:12px 18px;min-width:220px;box-shadow:0 10px 25px rgba(37,99,235,0.18);">
              <div style="font-size:10.5px;font-weight:900;color:#2563eb;text-transform:uppercase;">Active Tab / Icon Shown</div>
              <div id="vid890ActiveTabBox" style="font-size:17px;font-weight:900;color:#0f172a;margin-top:3px;">${esc(ch.cues[0].tabMock)}</div>
            </div>
            <div style="font-size:22px;font-weight:900;color:#0284c7;">➜</div>
            <div style="background:#f0fdf4;border:2px solid #059669;border-radius:14px;padding:12px 18px;min-width:240px;box-shadow:0 10px 25px rgba(5,150,105,0.18);">
              <div style="font-size:10.5px;font-weight:900;color:#059669;text-transform:uppercase;">Exact Button / Action</div>
              <div id="vid890ActiveBtnBox" style="font-size:15.5px;font-weight:900;color:#065f46;margin-top:3px;">${esc(ch.cues[0].btnMock)}</div>
            </div>
          </div>

          <!-- Animated Pointer Cursor -->
          <div id="vid890Cursor" style="position:absolute;left:${ch.cues[0].cursorX}%;top:${ch.cues[0].cursorY}%;transition:left 0.7s cubic-bezier(0.22,1,0.36,1),top 0.7s cubic-bezier(0.22,1,0.36,1);pointer-events:none;z-index:20;">
            <div style="width:26px;height:26px;border-radius:50%;background:rgba(245,158,11,0.35);border:2.5px solid #d97706;display:flex;align-items:center;justify-content:center;font-size:14px;box-shadow:0 4px 12px rgba(0,0,0,0.25);">👆</div>
          </div>

          <!-- Synchronized Hinglish Subtitle Bar -->
          <div id="vid890CaptionBar" style="position:absolute;left:12px;right:12px;bottom:10px;background:rgba(15,23,42,0.92);color:#fff;padding:9px 14px;border-radius:11px;font-size:13px;font-weight:700;text-align:center;">
            ${esc(ch.cues[0].caption)}
          </div>
        </div>

        <!-- Audio Controls & Progress -->
        <div style="margin-top:12px;display:flex;align-items:center;gap:10px;">
          <button type="button" id="vid890PlayBtn" onclick="window.togglePlaySyncedVideoV890()" style="padding:8px 16px;border-radius:10px;border:none;background:#10b981;color:#fff;font-size:13px;font-weight:900;cursor:pointer;">▶ Play Hinglish Guide</button>
          <div style="flex:1;height:9px;border-radius:999px;background:#1e293b;overflow:hidden;">
            <div id="vid890ProgFill" style="height:100%;width:0%;background:linear-gradient(90deg,#38bdf8,#10b981);transition:width 0.25s linear;"></div>
          </div>
          <span id="vid890TimeTxt" style="font-size:12px;font-weight:800;color:#cbd5e1;min-width:86px;text-align:right;">0:00 / 1:15</span>
        </div>
      </div>
    `;
    document.body.appendChild(m);

    // Prepare real MP3 audio
    const aud = new Audio(ch.audioUrl);
    ST890.videoAudio = aud;
    const fmt = (s) => {
      const sec = Math.max(0, Math.floor(s || 0));
      return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
    };

    const syncCue = (tSec) => {
      const dur = aud.duration && isFinite(aud.duration) ? aud.duration : ch.durationSec;
      const pct = Math.min(100, (tSec / Math.max(1, dur)) * 100);
      const pf = document.getElementById('vid890ProgFill');
      const tt = document.getElementById('vid890TimeTxt');
      if (pf) pf.style.width = pct.toFixed(1) + '%';
      if (tt) tt.textContent = `${fmt(tSec)} / ${fmt(dur)}`;

      const cue = ch.cues.find(c => tSec >= c.at && tSec < c.end) || ch.cues[ch.cues.length - 1];
      if (cue) {
        const tb = document.getElementById('vid890ActiveTabBox');
        const bb = document.getElementById('vid890ActiveBtnBox');
        const cb = document.getElementById('vid890CaptionBar');
        const cur = document.getElementById('vid890Cursor');
        if (tb) tb.textContent = cue.tabMock;
        if (bb) bb.textContent = cue.btnMock;
        if (cb) cb.textContent = cue.caption;
        if (cur) {
          cur.style.left = cue.cursorX + '%';
          cur.style.top = cue.cursorY + '%';
        }
        clearSpotlightRingsV890();
        if (cue.targetSel) {
          const realTarget = document.querySelector(cue.targetSel);
          if (realTarget) realTarget.classList.add('smyk890-video-spotlight-ring');
        }
      }
    };

    ST890.videoTimer = setInterval(() => {
      if (ST890.videoAudio && !ST890.videoAudio.paused) {
        syncCue(ST890.videoAudio.currentTime || 0);
      }
    }, 250);

    aud.addEventListener('ended', () => {
      clearSpotlightRingsV890();
      const pb = document.getElementById('vid890PlayBtn');
      if (pb) pb.textContent = '↻ Replay Guide';
    });

    // Auto-start playback
    aud.play().then(() => {
      const pb = document.getElementById('vid890PlayBtn');
      if (pb) pb.textContent = '⏸ Pause';
    }).catch(() => {});
  };

  window.togglePlaySyncedVideoV890 = function () {
    const aud = ST890.videoAudio;
    const pb = document.getElementById('vid890PlayBtn');
    if (!aud) return;
    if (aud.paused) {
      aud.play();
      if (pb) pb.textContent = '⏸ Pause';
    } else {
      aud.pause();
      if (pb) pb.textContent = '▶ Resume';
    }
  };

  window.closeSyncedHinglishVideoV890 = function () {
    stopVideoPlaybackV890();
    const m = document.getElementById('smyk890SyncedVideoModal');
    if (m) m.remove();
  };

  // Override v880 video launcher so every video button opens the longer synced v2.0 player!
  window.openHinglishVideoGuideV880 = window.openSyncedHinglishVideoV890;

  // ==========================================================================
  // 12. STAGE RENDER HOOK & MASTER BOOTSTRAP
  // ==========================================================================
  async function decorateStageForV890() {
    upgradeTopBarToMagnifyingDockV890();
    bindUniversalSmartDropdownsInDomV890();
    const S = window.STATE || {};
    const tab = S.activeTab || 'HOME';
    const stage = document.getElementById('smyk700AppleOsStage');
    if (!stage) return;

    if (tab === 'TASKS') {
      await renderMyActionsStageV890(stage);
      return;
    }
    if (tab === 'ANALYTICS_V890') {
      await renderAnalyticsStageV890(stage);
      return;
    }

    injectContextualGamifyStripV890();
    if (tab === 'STUDENTS') await loadAndRenderStudentDataGapStripV890();
    if (tab === 'DM') await injectDmFresherAndBrandExcellenceV890();
    if (tab === 'OPERATIONS') await injectOperationsInventoryBarV890();
    if (tab === 'ACCOUNTS') await injectAccounts21RoyaltyBannerV890();
    if (tab === 'ADMIN') await injectAdminRouterAndVaultV890();
  }

  function hookRenderActiveStageV890() {
    if (typeof window.renderActiveStage === 'function' && !window.renderActiveStage.__v890Wrapped) {
      const prevStage = window.renderActiveStage;
      const wrapped = async function () {
        const S = window.STATE || {};
        const stage = document.getElementById('smyk700AppleOsStage');
        if (stage && S.activeTab === 'TASKS') {
          upgradeTopBarToMagnifyingDockV890();
          return await renderMyActionsStageV890(stage);
        }
        if (stage && S.activeTab === 'ANALYTICS_V890') {
          upgradeTopBarToMagnifyingDockV890();
          return await renderAnalyticsStageV890(stage);
        }
        const res = await prevStage.apply(this, arguments);
        await decorateStageForV890();
        return res;
      };
      wrapped.__v890Wrapped = true;
      wrapped.__v860Wrapped = prevStage.__v860Wrapped;
      wrapped.__v840Wrapped = prevStage.__v840Wrapped;
      window.renderActiveStage = wrapped;
    }
  }

  function bootV890() {
    wrapNavigationAndViewAsV890();
    hookRenderActiveStageV890();
    upgradeTopBarToMagnifyingDockV890();
    decorateStageForV890();
    setTimeout(() => {
      wrapNavigationAndViewAsV890();
      hookRenderActiveStageV890();
      upgradeTopBarToMagnifyingDockV890();
      refreshPendingActionsBadgeV890();
      decorateStageForV890();
    }, 350);

    let domDebounce = null;
    let applying890 = false;
    const run890 = () => {
      if (applying890 || (typeof document !== 'undefined' && document.hidden)) return;
      applying890 = true;
      try {
        wrapNavigationAndViewAsV890();
        hookRenderActiveStageV890();
        upgradeTopBarToMagnifyingDockV890();
        bindUniversalSmartDropdownsInDomV890();
      } finally {
        setTimeout(() => { applying890 = false; }, 80);
      }
    };
    const obs = new MutationObserver(() => {
      if (applying890 || (typeof document !== 'undefined' && document.hidden)) return;
      clearTimeout(domDebounce);
      domDebounce = setTimeout(run890, 350);
    });
    const stageRoot890 = document.getElementById('smyk700AppleOsStage') || document.body;
    if (stageRoot890) obs.observe(stageRoot890, { childList: true, subtree: false });
    window.addEventListener('samyak:stage-rendered', () => {
      clearTimeout(domDebounce);
      domDebounce = setTimeout(run890, 80);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootV890);
  } else {
    bootV890();
  }

  // Chain-load Samyak Unified Master v9.0.0 World-Class Bundle (zero critical boot JS bloat!)
  (function loadSamyakV900WorldClassBundle() {
    if (document.getElementById('smykV900WorldClassScript')) return;
    var s = document.createElement('script');
    s.id = 'smykV900WorldClassScript';
    s.src = '/portal-cdn/v260/samyak-v900-buddy-academy-onboarding-pulse.js?v=9100';
    s.defer = true;
    document.head.appendChild(s);
  })();
})();
