/**
 * ============================================================================
 * SAMYAK ONE PORTAL v11.1.0 — SAMYAK BRAIN ROLE-TAILORED "3 NUMBERS + 3 ACTIONS"
 * ============================================================================
 * Renders a crisp, theme-aware "3 Numbers + 3 Actions" strip at the top of
 * every role's Home workspace computed strictly from the 4 RBAC-scoped
 * PostgreSQL Materialized Views (/api/v1110/brain/role-brief).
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

  function ensureStylesV1110() {
    if (document.getElementById('smyk1110BrainStyles')) return;
    const st = document.createElement('style');
    st.id = 'smyk1110BrainStyles';
    st.textContent = `
      #smyk1110BrainBriefStrip {
        background: var(--bg-card, #FFFFFF);
        border: 1px solid var(--border-subtle, rgba(24, 24, 27, 0.10));
        border-radius: 16px;
        padding: 13px 16px;
        margin-bottom: 14px;
        color: var(--text-primary, #18181B);
        box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04);
      }
      .smyk1110-hdr {
        display: flex; align-items: center; justify-content: space-between;
        flex-wrap: wrap; gap: 8px; margin-bottom: 10px;
      }
      .smyk1110-title {
        font-size: 12.5px; font-weight: 900; letter-spacing: 0.01em;
        color: var(--text-primary, #18181B); display: inline-flex; align-items: center; gap: 7px;
      }
      .smyk1110-badge {
        font-size: 10.5px; font-weight: 800; padding: 2px 8px; border-radius: 999px;
        background: rgba(109, 93, 251, 0.14); color: #6D5DFB;
      }
      html[data-theme-mode="night"] .smyk1110-badge { color: #A5B4FC; background: rgba(109, 93, 251, 0.22); }
      .smyk1110-num-grid {
        display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-bottom: 10px;
      }
      .smyk1110-num-card {
        background: var(--bg-elevated, #FAF8F5);
        border: 1px solid var(--border-subtle, rgba(24, 24, 27, 0.09));
        border-radius: 12px; padding: 10px 12px; font-variant-numeric: tabular-nums;
      }
      .smyk1110-num-lbl { font-size: 11px; font-weight: 800; color: var(--text-secondary, #4B5563); }
      .smyk1110-num-val { font-size: 20px; font-weight: 900; margin-top: 2px; line-height: 1.2; }
      .smyk1110-num-sub { font-size: 11px; color: var(--text-secondary, #4B5563); margin-top: 2px; }
      .smyk1110-act-row {
        display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 9px;
      }
      .smyk1110-act-btn {
        display: flex; flex-direction: column; align-items: flex-start; gap: 2px;
        padding: 9px 12px; border-radius: 12px; cursor: pointer; text-align: left;
        background: var(--bg-elevated, #FAF8F5);
        border: 1px solid var(--border-subtle, rgba(24, 24, 27, 0.11));
        color: var(--text-primary, #18181B); transition: border-color .15s, transform .15s;
      }
      .smyk1110-act-btn:hover { border-color: #6D5DFB; transform: translateY(-1px); }
      .smyk1110-act-lbl { font-size: 12.2px; font-weight: 800; color: var(--text-primary, #18181B); }
      .smyk1110-act-sub { font-size: 11px; color: var(--text-secondary, #4B5563); }
      @media (max-width: 768px) {
        .smyk1110-num-grid, .smyk1110-act-row { grid-template-columns: 1fr; }
      }
    `;
    (document.head || document.documentElement).appendChild(st);
  }

  let _lastScopeKey = '';
  let _cachedBrief = null;

  function getAuthV1110() {
    const st = window.STATE || {};
    const email = st.previewEmail || st.realEmail || st.email || '';
    const realEmail = st.realEmail || st.email || email;
    const viewAsRole = st.viewAsRole || '';
    return {
      email,
      realEmail,
      viewAsRole,
      scopeKey: `${realEmail}||${email}||${viewAsRole}`,
      qs: `email=${encodeURIComponent(email)}&realEmail=${encodeURIComponent(realEmail)}&viewAsRole=${encodeURIComponent(viewAsRole)}`
    };
  }

  window.__runSamyakBrainActionV1110 = function (fnName, tab, subTab) {
    if (fnName && typeof window[fnName] === 'function') {
      return window[fnName]();
    }
    if (tab && typeof window.navV700 === 'function') {
      return window.navV700(tab, subTab || undefined);
    }
  };

  window.__askMuseFromBrainV1110 = function () {
    if (window.SamyakMuseV1080 && typeof window.SamyakMuseV1080.open === 'function') {
      window.SamyakMuseV1080.open('ask');
    } else if (typeof window.openMuseCompanionV1080 === 'function') {
      window.openMuseCompanionV1080('ask');
    }
  };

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

    host.innerHTML = `
      <div class="smyk1110-hdr">
        <div class="smyk1110-title">
          <span>🧠 Samyak Brain · 3 Numbers + 3 Actions</span>
          <span class="smyk1110-badge">${esc(brief.role)} · ${esc(brief.scope)}</span>
        </div>
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
          <span style="font-size:11px;color:var(--text-secondary);">⚡ ${Number(brief.queryMs || 0)}ms MV</span>
          <button type="button" class="smyk1150-pill" style="padding:4px 10px;font-size:11.2px;" onclick="window.__askMuseFromBrainV1110()">✨ Ask Muse Live Q&amp;A</button>
        </div>
      </div>
      <div class="smyk1110-num-grid">
        ${nums.map(n => `
          <div class="smyk1110-num-card" data-mv="${esc(n.mv || '')}">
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

  async function hydrateRoleBriefV1110(force) {
    const st = window.STATE || {};
    if (String(st.activeTab || 'HOME').toUpperCase() !== 'HOME') return;
    const auth = getAuthV1110();
    if (!auth.email) return;
    if (!force && _cachedBrief && _lastScopeKey === auth.scopeKey) {
      paintBriefIntoHome(_cachedBrief);
      return;
    }
    try {
      const r = await fetch(`/api/v1110/brain/role-brief?${auth.qs}`, {
        headers: { 'x-samyak-user': auth.email, 'x-samyak-real-user': auth.realEmail }
      });
      if (!r.ok) return;
      const j = await r.json();
      if (j && j.ok) {
        _lastScopeKey = auth.scopeKey;
        _cachedBrief = j;
        paintBriefIntoHome(j);
      }
    } catch (_e) {}
  }

  window.hydrateSamyakBrainRoleBriefV1110 = hydrateRoleBriefV1110;
  window.addEventListener('samyak:stage-rendered', function (ev) {
    const tab = (ev && ev.detail && ev.detail.tab) || (window.STATE && window.STATE.activeTab) || 'HOME';
    if (String(tab).toUpperCase() === 'HOME') {
      hydrateRoleBriefV1110(false);
    }
  });
  setTimeout(() => hydrateRoleBriefV1110(false), 1200);
})();
