/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.18 (Gate 137) — SLIM BELOW-MENU GREEN BENCHMARK BAR,
 * ROLE "3 NUMBERS + 3 ACTIONS" PULSE & ENCOURAGING STAFF GROWTH COACH
 * ============================================================================
 * 1. Renders #smyk12118GreenBenchmarkBar (ultra-slim ~26px zero-text Bansuri
 *    Flute + gliding Mor Pankh SVG progress bar + hover tooltip) directly below
 *    #smyk700AppleHeader across the Portal (zero peer/branch leaks).
 * 2. Renders #smyk1110BrainBriefStrip ("3 Numbers + 3 Actions") on Home from
 *    /api/v1110/role-pulse (strictly role-scoped & privacy-firewalled).
 * 3. Renders #smyk1150CoachPulseStrip (2-line encouraging Staff Coach) on Home
 *    from /api/v1150/coach-pulse (positive-first real 7-day win + 1 next step).
 * ============================================================================
 */
(function () {
  'use strict';
  if (typeof window !== 'undefined' && window.__samyakBrainUiV1110Loaded) return;
  if (typeof window !== 'undefined') window.__samyakBrainUiV1110Loaded = true;

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getAuthV1110() {
    const st = window.STATE || {};
    const urlP = (typeof window !== 'undefined' && window.location) ? new URLSearchParams(window.location.search) : new URLSearchParams();
    const realEmail = String(st.realEmail || st.email || urlP.get('email') || (window.localStorage && localStorage.getItem('smyk_user_email')) || '').trim().toLowerCase();
    const email = String(st.previewEmail || st.email || realEmail).trim().toLowerCase();
    const viewAsRole = String(st.viewAsRole || urlP.get('viewAsRole') || '').trim();
    const branch = String((st.bootstrap && st.bootstrap.viewer && st.bootstrap.viewer.primaryBranch) || '').trim();
    const qs = new URLSearchParams();
    if (email) qs.set('email', email);
    if (realEmail) qs.set('realEmail', realEmail);
    if (viewAsRole) qs.set('viewAsRole', viewAsRole);
    if (branch) qs.set('branch', branch);
    return { email, realEmail, viewAsRole, branch, qs: qs.toString(), scopeKey: `${email}|${viewAsRole}|${branch}` };
  }

  function ensureStylesV1110() {
    if (document.getElementById('smyk1110BrainStyles')) return;
    const s = document.createElement('style');
    s.id = 'smyk1110BrainStyles';
    s.textContent = `
      /* v12.1.20 (Gate 138B): Ultra-Slim (~26px) Zero-Text Bansuri Flute + Gliding Mor Pankh Bar */
      #smyk12118GreenBenchmarkBar {
        width: 100%;
        box-sizing: border-box;
        height: 26px;
        min-height: 24px;
        max-height: 28px;
        padding: 2px 20px;
        background: var(--bg-card, #FCFBF9);
        border-bottom: 1px solid var(--border-subtle, #E2DFD9);
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        position: relative;
        z-index: 40;
        overflow: visible;
        user-select: none;
      }
      #smyk12118GreenBenchmarkBar:hover {
        background: var(--bg-elevated, #F6F4EF);
      }
      .smyk12120-flute-stage {
        position: relative;
        width: 100%;
        max-width: 920px;
        height: 20px;
        display: flex;
        align-items: center;
      }
      .smyk12120-bansuri-svg {
        width: 100%;
        height: 16px;
        display: block;
        overflow: visible;
        filter: drop-shadow(0 1px 2px rgba(15, 23, 42, 0.14));
      }
      .smyk12120-green-tick {
        position: absolute;
        top: 1px;
        width: 2.5px;
        height: 18px;
        border-radius: 999px;
        background: linear-gradient(180deg, #34D399 0%, #059669 55%, #047857 100%);
        box-shadow: 0 0 6px rgba(16, 185, 129, 0.72);
        transform: translateX(-50%);
        pointer-events: none;
        z-index: 3;
      }
      .smyk12120-morpankh-ptr {
        position: absolute;
        top: 50%;
        width: 28px;
        height: 24px;
        transform: translate(-50%, -52%);
        transition: left 0.65s cubic-bezier(0.22, 1, 0.36, 1);
        pointer-events: none;
        z-index: 5;
        display: flex;
        align-items: center;
        justify-content: center;
        filter: drop-shadow(0 2px 5px rgba(14, 165, 233, 0.42));
      }
      .smyk12120-morpankh-ptr svg {
        width: 28px;
        height: 24px;
        display: block;
        overflow: visible;
      }
      @keyframes smyk12120MorPankhShimmer {
        0%, 100% {
          filter: drop-shadow(0 0 5px rgba(16, 185, 129, 0.75)) drop-shadow(0 0 10px rgba(56, 189, 248, 0.55));
          transform: translate(-50%, -52%) scale(1);
        }
        50% {
          filter: drop-shadow(0 0 9px rgba(52, 211, 153, 0.95)) drop-shadow(0 0 15px rgba(250, 204, 21, 0.7));
          transform: translate(-50%, -55%) scale(1.08);
        }
      }
      .smyk12120-morpankh-ptr.is-green-shimmer {
        animation: smyk12120MorPankhShimmer 2.4s ease-in-out infinite;
      }
      /* Hover-only tooltip via CSS attr() so ZERO text nodes live in #smyk12118GreenBenchmarkBar! */
      #smyk12118GreenBenchmarkBar::after {
        content: attr(data-flute-tooltip);
        position: absolute;
        top: calc(100% + 6px);
        left: 50%;
        transform: translateX(-50%) translateY(-3px);
        padding: 5px 11px;
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.94);
        color: #F8FAFC;
        font-size: 11.5px;
        font-weight: 700;
        white-space: nowrap;
        box-shadow: 0 8px 20px rgba(15, 23, 42, 0.24);
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
        transition: opacity 0.16s ease, transform 0.16s ease;
        z-index: 120;
      }
      #smyk12118GreenBenchmarkBar:hover::after,
      #smyk12118GreenBenchmarkBar:focus-visible::after {
        opacity: 1;
        visibility: visible;
        transform: translateX(-50%) translateY(0);
      }
      @media (max-width: 768px) {
        #smyk12118GreenBenchmarkBar {
          height: 24px;
          padding: 2px 12px;
        }
        #smyk12118GreenBenchmarkBar::after {
          max-width: calc(100vw - 24px);
          white-space: normal;
          text-align: center;
          border-radius: 10px;
        }
      }

      /* Role "3 Numbers + 3 Actions" Home Pulse */
      #smyk1110BrainBriefStrip {
        background: var(--bg-card, #FCFBF9);
        border: 1px solid var(--border-subtle, #E2DFD9);
        border-radius: 16px;
        padding: 14px 16px;
        margin-bottom: 12px;
        box-shadow: 0 4px 14px rgba(15,23,42,0.04);
      }
      .smyk1110-hdr { display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; margin-bottom:10px; }
      .smyk1110-title { font-weight:900; font-size:14px; color:var(--text-primary,#18181B); display:flex; align-items:center; gap:8px; }
      .smyk1110-badge { font-size:11px; font-weight:800; padding:3px 9px; border-radius:999px; background:rgba(109,93,251,0.12); color:#6D5DFB; }
      .smyk1110-num-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:10px; margin-bottom:10px; }
      .smyk1110-num-card { background:var(--bg-elevated,#FAF8F5); border:1px solid var(--border-subtle,#E2DFD9); border-radius:12px; padding:10px 12px; font-variant-numeric:tabular-nums; }
      .smyk1110-num-lbl { font-size:11.5px; font-weight:700; color:var(--text-secondary,#52525B); }
      .smyk1110-num-val { font-size:21px; font-weight:900; color:var(--text-primary,#18181B); margin:2px 0; }
      .smyk1110-num-sub { font-size:11px; color:var(--text-secondary,#71717A); }
      .smyk1110-act-row { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:8px; }
      .smyk1110-act-btn { text-align:left; background:var(--bg-elevated,#FAF8F5); border:1px solid var(--border-subtle,#E2DFD9); border-radius:11px; padding:8px 11px; cursor:pointer; display:flex; flex-direction:column; gap:2px; min-height:44px; transition:transform .14s ease, border-color .14s ease; }
      .smyk1110-act-btn:hover { transform:translateY(-1px); border-color:#6D5DFB; }
      .smyk1110-act-lbl { font-size:12.5px; font-weight:800; color:var(--text-primary,#18181B); }
      .smyk1110-act-sub { font-size:11px; color:var(--text-secondary,#71717A); }

      /* Encouraging 2-Line Staff Growth Coach Card */
      #smyk1150CoachPulseStrip {
        background: linear-gradient(135deg, rgba(16,185,129,0.08), rgba(109,93,251,0.07));
        border: 1px solid rgba(16,185,129,0.28);
        border-radius: 14px;
        padding: 11px 15px;
        margin-bottom: 12px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
      }
      @media (max-width: 768px) {
        .smyk1110-num-grid, .smyk1110-act-row { grid-template-columns: 1fr; }
      }
    `;
    document.head.appendChild(s);
  }

  let _cachedBrief = null;
  let _cachedBench = null;
  let _cachedCoach = null;
  let _lastScopeKey = '';

  const LAZY_FN_TO_MOD = {
    openAcademicsHubV1090: 'academics',
    openCmdStaffNetWorthMatrixV1090: 'academics',
    openCmdAccountabilityTrendsV1170: 'accountability',
    openAntiBluffWorkspaceV1170: 'accountability',
    openMyTasksStreakV1170: 'accountability',
    openCmdDualLayerPnlV1150: 'pnl',
    openStaffGrowthCoachV1150: 'pnl',
    openRulesControlCenterV1098: 'rules'
  };

  const _lazyLoadPromises = {};
  function loadLazyMetaModuleV12118(modName) {
    if (!modName) return Promise.resolve();
    if (_lazyLoadPromises[modName]) return _lazyLoadPromises[modName];
    const meta = document.querySelector(`meta[name="samyak-lazy-module"][data-module="${modName}"]`);
    const src = meta && meta.getAttribute('content');
    if (!src) return Promise.resolve();
    _lazyLoadPromises[modName] = new Promise((resolve) => {
      const sc = document.createElement('script');
      sc.src = src;
      sc.async = false;
      sc.onload = () => resolve();
      sc.onerror = () => resolve();
      (document.head || document.body).appendChild(sc);
    });
    return _lazyLoadPromises[modName];
  }

  window.__runSamyakBrainActionV1110 = async function (fnName, tab, subTab) {
    if (fnName) {
      if (typeof window[fnName] !== 'function' && LAZY_FN_TO_MOD[fnName]) {
        try { await loadLazyMetaModuleV12118(LAZY_FN_TO_MOD[fnName]); } catch (_e) {}
      }
      if (typeof window[fnName] === 'function') {
        window[fnName]();
        return;
      }
    }
    if (tab === 'TASKS' && typeof window.openTickTickTasksV1213 === 'function') {
      window.openTickTickTasksV1213();
      return;
    }
    if (tab && typeof window.navV700 === 'function') {
      window.navV700(tab, subTab || undefined);
    }
  };

  // PART 3 (v12.1.20 Gate 138B): Ultra-Clean Zero-Text Bansuri Flute + Gliding Mor Pankh Bar
  function paintGreenBenchmarkBarV12118(bench) {
    if (window.__SMYK_SHELL_V2_ACTIVE) {
      const legacyBar = document.getElementById('smyk12118GreenBenchmarkBar');
      if (legacyBar && legacyBar.parentNode) legacyBar.parentNode.removeChild(legacyBar);
      if (window.SamyakShellV2 && typeof window.SamyakShellV2.renderBansuri === 'function') {
        window.SamyakShellV2.renderBansuri(false);
      }
      return;
    }
    ensureStylesV1110();
    const hdr = document.getElementById('smyk700AppleHeader') || document.querySelector('header');
    if (!hdr || !hdr.parentNode) return;
    let bar = document.getElementById('smyk12118GreenBenchmarkBar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'smyk12118GreenBenchmarkBar';
      bar.setAttribute('role', 'button');
      bar.setAttribute('tabindex', '0');
      bar.setAttribute('data-v12120-bansuri-bar', '1');
      hdr.parentNode.insertBefore(bar, hdr.nextSibling);
    }
    const youPct = Math.max(0, Math.min(100, Math.round(Number(bench.userScorePct || 0))));
    if (typeof window.paintBansuriV12137 === 'function') {
      try { window.paintBansuriV12137(bar, bench); return; } catch (_eV12137) {}
    }
    const greenPct = Math.max(50, Math.min(100, Math.round(Number(bench.greenTargetPct || 80))));
    const isGreen = youPct >= greenPct;
    const clampedYouLeft = Math.max(3, Math.min(97, youPct));
    const clampedFlagLeft = Math.max(10, Math.min(96, greenPct));
    const pendingItems = Number(bench.pendingCount || bench.pendingRedAmberCount || bench.openItemsCount || 0);
    const nextHint = String(bench.nextActionLabel || '').trim();
    const hoverSummary = `Your Pace: ${youPct}% · 7-Day Green Benchmark: ${greenPct}%${pendingItems > 0 ? ` · ${pendingItems} Pending Red/Amber Items` : (nextHint ? ` · ${nextHint}` : '')} · Click to open Tasks`;

    bar.setAttribute('aria-label', hoverSummary);
    bar.setAttribute('title', hoverSummary);
    bar.setAttribute('data-flute-tooltip', hoverSummary);
    bar.setAttribute('data-user-pct', String(youPct));
    bar.setAttribute('data-green-pct', String(greenPct));
    bar.setAttribute('data-is-green', isGreen ? '1' : '0');

    const openPendingAction = function () {
      if (typeof window.openTickTickTasksV1213 === 'function') {
        window.openTickTickTasksV1213();
      } else if (bench.targetTab && typeof window.navV700 === 'function') {
        window.navV700(bench.targetTab, bench.targetSubTab || undefined);
      } else if (typeof window.navV700 === 'function') {
        window.navV700('TASKS');
      }
    };
    bar.onclick = openPendingAction;
    bar.onkeydown = function (ev) {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        openPendingAction();
      }
    };

    // Pure SVG Bansuri Flute (Red -> Amber -> Green gradient + bamboo highlights + finger holes) + Gliding Mor Pankh SVG pointer (ZERO text nodes!)
    bar.innerHTML = `
      <div class="smyk12120-flute-stage" aria-hidden="true">
        <svg class="smyk12120-bansuri-svg" viewBox="0 0 1000 18" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="smyk12120BansuriGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#EF4444"/>
              <stop offset="48%" stop-color="#F59E0B"/>
              <stop offset="82%" stop-color="#10B981"/>
              <stop offset="100%" stop-color="#059669"/>
            </linearGradient>
            <linearGradient id="smyk12120BambooSheen" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.48"/>
              <stop offset="35%" stop-color="#FFFFFF" stop-opacity="0.08"/>
              <stop offset="75%" stop-color="#000000" stop-opacity="0.10"/>
              <stop offset="100%" stop-color="#000000" stop-opacity="0.28"/>
            </linearGradient>
            <linearGradient id="smyk12120GoldCap" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#FDE68A"/>
              <stop offset="50%" stop-color="#D97706"/>
              <stop offset="100%" stop-color="#92400E"/>
            </linearGradient>
          </defs>
          <!-- Flute body -->
          <rect x="6" y="4" width="988" height="10" rx="5" fill="url(#smyk12120BansuriGrad)"/>
          <rect x="6" y="4" width="988" height="10" rx="5" fill="url(#smyk12120BambooSheen)"/>
          <!-- End gold ferrules & silk binding bands -->
          <rect x="4" y="3.5" width="14" height="11" rx="3" fill="url(#smyk12120GoldCap)"/>
          <rect x="982" y="3.5" width="14" height="11" rx="3" fill="url(#smyk12120GoldCap)"/>
          <rect x="112" y="3.8" width="5" height="10.4" rx="1.5" fill="#B91C1C" opacity="0.82"/>
          <rect x="120" y="3.8" width="3" height="10.4" rx="1" fill="#FDE047" opacity="0.9"/>
          <rect x="888" y="3.8" width="5" height="10.4" rx="1.5" fill="#B91C1C" opacity="0.82"/>
          <rect x="896" y="3.8" width="3" height="10.4" rx="1" fill="#FDE047" opacity="0.9"/>
          <!-- Blowing embouchure hole -->
          <ellipse cx="64" cy="9" rx="6.5" ry="3.1" fill="#1E1B4B" opacity="0.78"/>
          <ellipse cx="64" cy="8.4" rx="5" ry="1.8" fill="#0F172A" opacity="0.85"/>
          <!-- Six classic Bansuri finger holes along the tube -->
          <ellipse cx="320" cy="9" rx="5.2" ry="2.7" fill="#1E293B" opacity="0.65"/>
          <ellipse cx="415" cy="9" rx="5.2" ry="2.7" fill="#1E293B" opacity="0.65"/>
          <ellipse cx="510" cy="9" rx="5.2" ry="2.7" fill="#1E293B" opacity="0.65"/>
          <ellipse cx="605" cy="9" rx="5.2" ry="2.7" fill="#1E293B" opacity="0.65"/>
          <ellipse cx="700" cy="9" rx="5.2" ry="2.7" fill="#1E293B" opacity="0.65"/>
          <ellipse cx="795" cy="9" rx="5.2" ry="2.7" fill="#1E293B" opacity="0.65"/>
        </svg>
        <span class="smyk12120-green-tick" data-bansuri-green-tick="1" style="left:${clampedFlagLeft}%;"></span>
        <span class="smyk12120-morpankh-ptr ${isGreen ? 'is-green-shimmer' : ''}" data-bansuri-morpankh="1" style="left:${clampedYouLeft}%;">
          <svg viewBox="0 0 36 30" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <radialGradient id="smyk12120MpOuter" cx="50%" cy="45%" r="54%">
                <stop offset="0%" stop-color="#34D399"/>
                <stop offset="55%" stop-color="#0D9488"/>
                <stop offset="100%" stop-color="#047857"/>
              </radialGradient>
              <radialGradient id="smyk12120MpGold" cx="50%" cy="45%" r="50%">
                <stop offset="0%" stop-color="#FEF08A"/>
                <stop offset="65%" stop-color="#F59E0B"/>
                <stop offset="100%" stop-color="#0D9488"/>
              </radialGradient>
              <radialGradient id="smyk12120MpEye" cx="46%" cy="42%" r="52%">
                <stop offset="0%" stop-color="#38BDF8"/>
                <stop offset="48%" stop-color="#1D4ED8"/>
                <stop offset="100%" stop-color="#1E1B4B"/>
              </radialGradient>
            </defs>
            <!-- Delicate quill stem -->
            <path d="M4 26 Q14 20 22 12" stroke="#D97706" stroke-width="1.6" stroke-linecap="round" fill="none"/>
            <!-- Outer emerald peacock barbs -->
            <ellipse cx="20" cy="14" rx="12" ry="8.5" transform="rotate(-22 20 14)" fill="url(#smyk12120MpOuter)" stroke="#A7F3D0" stroke-width="0.7"/>
            <!-- Iridescent bronze-gold halo -->
            <ellipse cx="21" cy="13.5" rx="7.6" ry="5.6" transform="rotate(-22 21 13.5)" fill="url(#smyk12120MpGold)"/>
            <!-- Deep sapphire peacock eye -->
            <ellipse cx="21.5" cy="13" rx="4.4" ry="3.3" transform="rotate(-22 21.5 13)" fill="url(#smyk12120MpEye)"/>
            <!-- Bright cyan-white specular gleam -->
            <circle cx="20.4" cy="11.9" r="1.15" fill="#E0F2FE"/>
          </svg>
        </span>
      </div>
    `;
  }

  window.updateBansuriMorPankhProgressV12120 = function (newPct, optGreenPct) {
    const base = Object.assign({}, _cachedBench || { userScorePct: 0, greenTargetPct: 80 });
    base.userScorePct = Math.max(0, Math.min(100, Math.round(Number(newPct || 0))));
    if (optGreenPct != null) base.greenTargetPct = Math.max(50, Math.min(100, Math.round(Number(optGreenPct))));
    _cachedBench = base;
    paintGreenBenchmarkBarV12118(base);
  };

  async function hydrateGreenBenchmarkBarV12118(force) {
    const auth = getAuthV1110();
    if (!auth.email) return;
    if (!force && _cachedBench && _lastScopeKey === auth.scopeKey) {
      paintGreenBenchmarkBarV12118(_cachedBench);
      return;
    }
    try {
      const r = await fetch(`/api/v12118/efficiency-benchmark?${auth.qs}`, {
        headers: { 'x-samyak-user': auth.email, 'x-samyak-real-user': auth.realEmail, 'x-samyak-view-as-role': auth.viewAsRole }
      });
      if (!r.ok) return;
      const j = await r.json();
      if (j && j.ok) {
        _cachedBench = j;
        paintGreenBenchmarkBarV12118(j);
      }
    } catch (_e) {}
  }

  // PART 5 + PART 3: Home "3 Numbers + 3 Actions" + Encouraging Staff Coach
  function paintBriefIntoHome(brief) {
    ensureStylesV1110();
    const st = window.STATE || {};
    if (String(st.activeTab || 'HOME').toUpperCase() !== 'HOME') return;
    const stage = document.getElementById('smyk700AppleOsStage');
    if (!stage) return;
    const activePanel = stage.querySelector('.smyk1137-view-panel[style*="block"]') || stage;

    let host = activePanel.querySelector('#smyk1110BrainBriefStrip');
    if (!host) {
      host = document.createElement('section');
      host.id = 'smyk1110BrainBriefStrip';
      host.setAttribute('data-v1110-role-brief', brief.role || 'USER');
      activePanel.prepend(host);
    }
    // v12.1.53 (Gate 171): each KPI shows once — when the dashboard KPI cards are on screen, the Brain strip keeps
    // only its next-step actions (no repeated figures), and an empty strip is hidden instead of painting a blank card.
    const kpiCardsOnScreen = Boolean(activePanel.querySelector('.bento700-grid'));
    const nums = (!kpiCardsOnScreen && Array.isArray(brief.numbers)) ? brief.numbers.slice(0, 3) : [];
    const acts = Array.isArray(brief.actions) ? brief.actions.slice(0, 3) : [];
    host.style.display = (nums.length || acts.length) ? '' : 'none';
    const cleanScopeLabel = brief.role === 'CMD' ? 'Executive Pulse' : (brief.unifiedPartnerView ? 'Center Pulse' : 'Live Role Pulse');
    host.innerHTML = `
      <div class="smyk1110-hdr">
        <div class="smyk1110-title">
          <span>🧠 Samyak Brain · Today's Focus</span>
          <span class="smyk1110-badge">${esc(cleanScopeLabel)}</span>
        </div>
      </div>
      ${nums.length ? `<div class="smyk1110-num-grid">
        ${nums.map(n => `
          <div class="smyk1110-num-card">
            <div class="smyk1110-num-lbl">${esc(n.label)}</div>
            <div class="smyk1110-num-val" style="color:${esc(n.accent || '#6D5DFB')};">${esc(n.value)}</div>
            <div class="smyk1110-num-sub">${esc(n.sub || '')}</div>
          </div>
        `).join('')}
      </div>` : ''}
      <div class="smyk1110-act-row">
        ${acts.map(a => `
          <button type="button" class="smyk1110-act-btn" onclick="window.__runSamyakBrainActionV1110('${esc(a.fn || '')}','${esc(a.tab || '')}','${esc(a.subTab || '')}')">
            <span class="smyk1110-act-lbl">${esc(a.label)} →</span>
            <span class="smyk1110-act-sub">${esc(a.detail || '')}</span>
          </button>
        `).join('')}
      </div>
    `;
  }

  function paintCoachPulseIntoHome(coach) {
    ensureStylesV1110();
    const st = window.STATE || {};
    if (String(st.activeTab || 'HOME').toUpperCase() !== 'HOME') return;
    const stage = document.getElementById('smyk700AppleOsStage');
    if (!stage) return;
    const activePanel = stage.querySelector('.smyk1137-view-panel[style*="block"]') || stage;
    let strip = activePanel.querySelector('#smyk1150CoachPulseStrip');
    if (!strip) {
      strip = document.createElement('section');
      strip.id = 'smyk1150CoachPulseStrip';
      const briefEl = activePanel.querySelector('#smyk1110BrainBriefStrip');
      if (briefEl && briefEl.parentNode) briefEl.parentNode.insertBefore(strip, briefEl.nextSibling);
      else activePanel.prepend(strip);
    }
    // v12.1.53: never paint an empty coach card ("🌟 / 🎯" with no text)
    strip.style.display = (coach && (coach.winLine || coach.nextFocusLine)) ? '' : 'none';
    strip.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:3px;min-width:220px;flex:1;">
        <div style="font-size:12.5px;font-weight:900;color:#047857;">🌟 ${esc(coach.winLine || '')}</div>
        <div style="font-size:12px;font-weight:700;color:var(--text-primary,#27272A);">🎯 ${esc(coach.nextFocusLine || '')}</div>
      </div>
      <button type="button" style="border:1px solid #10B981;background:var(--bg-card,#FFFFFF);color:#047857;border-radius:999px;padding:6px 12px;font-size:11.5px;font-weight:800;cursor:pointer;white-space:nowrap;" onclick="window.__runSamyakBrainActionV1110('','${esc(coach.targetTab || 'HOME')}','${esc(coach.targetSubTab || '')}')">Take Next Step →</button>
    `;
  }

  async function hydrateRoleBriefV1110(force) {
    const auth = getAuthV1110();
    if (!auth.email) return;
    hydrateGreenBenchmarkBarV12118(force);
    const st = window.STATE || {};
    if (String(st.activeTab || 'HOME').toUpperCase() !== 'HOME') return;
    if (!force && _cachedBrief && _lastScopeKey === auth.scopeKey) {
      paintBriefIntoHome(_cachedBrief);
      if (_cachedCoach) paintCoachPulseIntoHome(_cachedCoach);
      return;
    }
    const hdrs = { 'x-samyak-user': auth.email, 'x-samyak-real-user': auth.realEmail, 'x-samyak-view-as-role': auth.viewAsRole };
    try {
      const [rPulse, rCoach] = await Promise.all([
        fetch(`/api/v1110/role-pulse?${auth.qs}`, { headers: hdrs }).catch(() => fetch(`/api/v1110/brain/role-brief?${auth.qs}`, { headers: hdrs })),
        fetch(`/api/v1150/coach-pulse?${auth.qs}`, { headers: hdrs }).catch(() => null)
      ]);
      if (rPulse && rPulse.ok) {
        const j = await rPulse.json();
        if (j && j.ok) {
          _lastScopeKey = auth.scopeKey;
          _cachedBrief = j;
          paintBriefIntoHome(j);
        }
      }
      if (rCoach && rCoach.ok) {
        const jc = await rCoach.json();
        if (jc && jc.ok) {
          _cachedCoach = jc;
          paintCoachPulseIntoHome(jc);
        }
      }
    } catch (_e) {}
  }

  window.hydrateSamyakBrainRoleBriefV1110 = hydrateRoleBriefV1110;
  window.hydrateGreenBenchmarkBarV12118 = hydrateGreenBenchmarkBarV12118;
  window.addEventListener('samyak:stage-rendered', function (ev) {
    const tab = (ev && ev.detail && ev.detail.tab) || (window.STATE && window.STATE.activeTab) || 'HOME';
    hydrateGreenBenchmarkBarV12118(false);
    if (String(tab).toUpperCase() === 'HOME') {
      hydrateRoleBriefV1110(false);
    }
  });
  setTimeout(() => {
    hydrateGreenBenchmarkBarV12118(false);
    hydrateRoleBriefV1110(false);
  }, 1100);
})();
