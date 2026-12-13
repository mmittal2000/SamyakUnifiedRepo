/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.18 (Gate 137) — SLIM BELOW-MENU GREEN BENCHMARK BAR,
 * ROLE "3 NUMBERS + 3 ACTIONS" PULSE & ENCOURAGING STAFF GROWTH COACH
 * ============================================================================
 * 1. Renders #smyk12118GreenBenchmarkBar (38-42px slim Red->Amber->Green bar
 *    with ▲ You: XX% pointer + 🎯 Green: YY% (7-Day Best) flag) directly below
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
      /* Slim Below-Menu Green Benchmark Bar (38-42px, wrap-safe on 390px mobile) */
      #smyk12118GreenBenchmarkBar {
        width: 100%;
        box-sizing: border-box;
        min-height: 40px;
        padding: 6px 16px;
        background: var(--bg-card, #FCFBF9);
        border-bottom: 1px solid var(--border-subtle, #E2DFD9);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        cursor: pointer;
        font-family: "Plus Jakarta Sans", "Inter", system-ui, sans-serif;
        position: relative;
        z-index: 40;
      }
      #smyk12118GreenBenchmarkBar:hover { background: var(--bg-elevated, #F6F4EF); }
      .smyk12118-gb-left { display: flex; align-items: center; gap: 8px; flex-shrink: 0; font-size: 12px; font-weight: 800; color: var(--text-primary, #18181B); white-space: nowrap; }
      .smyk12118-gb-track-wrap { flex: 1; min-width: 150px; max-width: 480px; position: relative; padding: 8px 0 4px; }
      .smyk12118-gb-track { height: 8px; border-radius: 999px; background: linear-gradient(90deg, #EF4444 0%, #F59E0B 52%, #10B981 100%); position: relative; box-shadow: inset 0 1px 2px rgba(15,23,42,0.16); }
      .smyk12118-gb-you { position: absolute; top: -15px; transform: translateX(-50%); font-size: 10.5px; font-weight: 900; color: var(--text-primary, #18181B); white-space: nowrap; background: var(--bg-card, #FFFFFF); padding: 1px 6px; border-radius: 999px; border: 1.5px solid #6D5DFB; box-shadow: 0 2px 6px rgba(15,23,42,0.12); line-height: 1.2; }
      .smyk12118-gb-flag { position: absolute; top: -3px; transform: translateX(-50%); width: 3px; height: 14px; background: #047857; border-radius: 2px; }
      .smyk12118-gb-flag-lbl { position: absolute; bottom: -14px; transform: translateX(-50%); font-size: 10px; font-weight: 800; color: #047857; white-space: nowrap; }
      .smyk12118-gb-cue { font-size: 12px; font-weight: 800; color: var(--text-primary, #18181B); display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
      .smyk12118-gb-pill { padding: 3px 9px; border-radius: 999px; font-size: 11px; font-weight: 800; background: rgba(109,93,251,0.12); color: #5B21B6; white-space: nowrap; }
      .smyk12118-gb-pill.is-green { background: rgba(16,185,129,0.16); color: #047857; }
      @media (max-width: 768px) {
        #smyk12118GreenBenchmarkBar { flex-wrap: wrap; padding: 8px 10px; gap: 6px; min-height: 42px; }
        .smyk12118-gb-track-wrap { order: 3; flex: 1 1 100%; max-width: 100%; padding: 14px 4px 12px; }
        .smyk12118-gb-cue { font-size: 11px; }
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

  // PART 1: Slim Below-Menu Green Benchmark Bar (7-Day Top Performer)
  function paintGreenBenchmarkBarV12118(bench) {
    ensureStylesV1110();
    const hdr = document.getElementById('smyk700AppleHeader') || document.querySelector('header');
    if (!hdr || !hdr.parentNode) return;
    let bar = document.getElementById('smyk12118GreenBenchmarkBar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'smyk12118GreenBenchmarkBar';
      bar.setAttribute('role', 'button');
      bar.setAttribute('tabindex', '0');
      bar.setAttribute('aria-label', '7-Day Efficiency Green Benchmark Bar');
      hdr.parentNode.insertBefore(bar, hdr.nextSibling);
    }
    const youPct = Math.max(0, Math.min(100, Math.round(Number(bench.userScorePct || 0))));
    const greenPct = Math.max(50, Math.min(100, Math.round(Number(bench.greenTargetPct || 80))));
    const isGreen = youPct >= greenPct;
    const clampedYouLeft = Math.max(8, Math.min(92, youPct));
    const clampedFlagLeft = Math.max(12, Math.min(94, greenPct));

    bar.onclick = function () {
      if (bench.targetTab === 'TASKS' && typeof window.openTickTickTasksV1213 === 'function') {
        window.openTickTickTasksV1213();
      } else if (bench.targetTab && typeof window.navV700 === 'function') {
        window.navV700(bench.targetTab, bench.targetSubTab || undefined);
      } else if (typeof window.openTickTickTasksV1213 === 'function') {
        window.openTickTickTasksV1213();
      }
    };
    bar.innerHTML = `
      <div class="smyk12118-gb-left">
        <span>${isGreen ? '🟢' : (youPct >= 55 ? '🟡' : '🔴')}</span>
        <span>7-Day Pace</span>
      </div>
      <div class="smyk12118-gb-track-wrap">
        <div class="smyk12118-gb-track">
          <span class="smyk12118-gb-you" style="left:${clampedYouLeft}%;">▲ You: ${youPct}%</span>
          <span class="smyk12118-gb-flag" style="left:${clampedFlagLeft}%;" title="7-Day Best Peer Green Target"></span>
          <span class="smyk12118-gb-flag-lbl" style="left:${clampedFlagLeft}%;">🎯 Green: ${greenPct}% (7d Best)</span>
        </div>
      </div>
      <div class="smyk12118-gb-cue">
        <span class="smyk12118-gb-pill ${isGreen ? 'is-green' : ''}">${esc(bench.nextActionLabel || 'Track daily progress')}</span>
      </div>
    `;
  }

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
    const nums = Array.isArray(brief.numbers) ? brief.numbers.slice(0, 3) : [];
    const acts = Array.isArray(brief.actions) ? brief.actions.slice(0, 3) : [];
    const cleanScopeLabel = brief.role === 'CMD' ? 'Executive Pulse' : (brief.unifiedPartnerView ? 'Center Pulse' : 'Live Role Pulse');
    host.innerHTML = `
      <div class="smyk1110-hdr">
        <div class="smyk1110-title">
          <span>🧠 Samyak Brain · Today's Focus</span>
          <span class="smyk1110-badge">${esc(cleanScopeLabel)}</span>
        </div>
      </div>
      <div class="smyk1110-num-grid">
        ${nums.map(n => `
          <div class="smyk1110-num-card">
            <div class="smyk1110-num-lbl">${esc(n.label)}</div>
            <div class="smyk1110-num-val" style="color:${esc(n.accent || '#6D5DFB')};">${esc(n.value)}</div>
            <div class="smyk1110-num-sub">${esc(n.sub || '')}</div>
          </div>
        `).join('')}
      </div>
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
