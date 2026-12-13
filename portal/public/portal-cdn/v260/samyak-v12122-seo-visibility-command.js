/**
 * ============================================================================
 * SAMYAK ONE PORTAL v11.2.0 / v12.1.22 (Gate 138D) —
 * MARKETING, SEO & AI VISIBILITY COMMAND (LAZY-LOADED CMD / HO-ONLY UI)
 * ============================================================================
 * Strictly lazy-loaded via <meta name="samyak-lazy-module" data-module="seo-command">
 * Zero initial paint KB impact. Hard 403 for non-CMD/non-HO & CMD View As.
 * ============================================================================
 */
(function () {
  'use strict';
  if (typeof window !== 'undefined' && window.__samyakSeoCommandV1120Loaded) return;
  if (typeof window !== 'undefined') window.__samyakSeoCommandV1120Loaded = true;

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getAuthV1120() {
    const st = window.STATE || {};
    const email = st.previewEmail || st.realEmail || st.email || '';
    const realEmail = st.realEmail || st.email || email;
    const viewAsRole = st.viewAsRole || '';
    return {
      email,
      realEmail,
      viewAsRole,
      qs: `email=${encodeURIComponent(email)}&realEmail=${encodeURIComponent(realEmail)}&viewAsRole=${encodeURIComponent(viewAsRole)}`,
      headers: {
        'Content-Type': 'application/json',
        'x-samyak-user': email,
        'x-samyak-real-user': realEmail,
        'x-samyak-view-as-role': viewAsRole
      }
    };
  }

  function ensureStylesV1120() {
    if (document.getElementById('smyk1120SeoStyles')) return;
    const st = document.createElement('style');
    st.id = 'smyk1120SeoStyles';
    st.textContent = `
      .smyk1120-shell {
        width: 100%; max-width: 1280px; margin: 0 auto; box-sizing: border-box;
        background: var(--bg-card, #FFFFFF); color: var(--text-primary, #18181B);
        border: 1px solid var(--border-subtle, rgba(24,24,27,0.12)); border-radius: 18px; padding: 18px 20px;
      }
      .smyk1120-ov {
        position: fixed; inset: 0; z-index: 10095; background: rgba(15,23,42,0.58);
        backdrop-filter: blur(4px); overflow: auto; padding: 14px;
      }
      .smyk1120-hdr { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; border-bottom: 1px solid var(--border-subtle); padding-bottom: 12px; margin-bottom: 14px; }
      .smyk1120-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 12px; margin-bottom: 14px; }
      .smyk1120-card { background: var(--bg-elevated, #FAF8F5); border: 1px solid var(--border-subtle); border-radius: 14px; padding: 13px 15px; font-variant-numeric: tabular-nums; }
      .smyk1120-btn { min-height: 38px; padding: 7px 14px; border-radius: 999px; border: 1px solid var(--border-subtle); background: var(--bg-elevated); color: var(--text-primary); font-size: 12px; font-weight: 800; cursor: pointer; }
      .smyk1120-btn.primary { background: linear-gradient(135deg, #6D5DFB, #0EA5E9); color: #FFFFFF; border-color: transparent; }
      .smyk1120-pill { display: inline-flex; align-items: center; padding: 2px 9px; border-radius: 999px; font-size: 11px; font-weight: 800; }
      .smyk1120-pill.ok { background: rgba(16,185,129,0.15); color: #059669; }
      .smyk1120-pill.warn { background: rgba(239,68,68,0.14); color: #DC2626; }
      .smyk1120-tbl { width: 100%; border-collapse: collapse; font-size: 12.6px; font-variant-numeric: tabular-nums; }
      .smyk1120-tbl th, .smyk1120-tbl td { padding: 9px 11px; border-bottom: 1px solid var(--border-subtle); text-align: left; }
      .smyk1120-tbl th { background: var(--bg-elevated); font-size: 11.4px; font-weight: 800; color: var(--text-secondary); }
    `;
    (document.head || document.documentElement).appendChild(st);
  }

  function renderSeoCommandBody(card, data, isOverlay) {
    const doms = data.domains || [];
    const cov = data.coverage || {};
    const lead = data.leadAttribution || {};
    const gmb = data.gmbVelocity || {};
    const bun = data.bundleBudget || {};

    card.innerHTML = `
      <div class="smyk1120-hdr">
        <div>
          <div style="font-size:11px;font-weight:800;color:#6D5DFB;text-transform:uppercase;">CMD &amp; HO SEO Command · v11.2.0</div>
          <h3 style="margin:2px 0 0;font-size:18px;font-weight:900;">🌐 Marketing, SEO &amp; AI Visibility Command Center</h3>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="smyk1120-btn primary" onclick="window.__probeSeoCommandV1120()">⚡ Run Live 3-Domain Probe</button>
          <button type="button" class="smyk1120-btn" onclick="window.openSeoVisibilityCommandV1120(window.__smyk1120HostRef || null)">🔄 Refresh</button>
          ${isOverlay ? `<button type="button" class="smyk1120-btn" onclick="document.getElementById('smyk1120SeoOv').remove()">✕ Close</button>` : ''}
        </div>
      </div>

      <div class="smyk1120-grid" data-v1120-domains="1">
        ${doms.map((d) => `
          <div class="smyk1120-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <strong>${esc(d.label)}</strong>
              <span class="smyk1120-pill ${d.healthy ? 'ok' : 'warn'}">${d.healthy ? ('HTTP ' + d.httpStatus + ' · Live') : ('HTTP ' + d.httpStatus)}</span>
            </div>
            <div style="font-size:12px;color:var(--text-secondary);margin-top:6px;">
              Latency: <strong>${d.latencyMs}ms</strong> · Sitemap: <strong>${d.sitemapUrls || 0} URLs</strong> (HTTP ${d.sitemapStatus})
            </div>
            <div style="font-size:11.5px;margin-top:4px;color:${d.hasJsonLd ? '#059669' : '#D97706'};font-weight:700;">
              ${d.hasJsonLd ? '✓ JSON-LD Structured Schema Detected' : '⚠ Add JSON-LD Course/Organization Schema'}
            </div>
          </div>
        `).join('')}
      </div>

      <div class="smyk1120-grid">
        <div class="smyk1120-card">
          <div style="font-size:11px;font-weight:800;color:var(--text-secondary);">CITY × COURSE COVERAGE</div>
          <div style="font-size:22px;font-weight:900;color:#6D5DFB;margin-top:4px;">${cov.totalIndexNowPriorityUrls || 185} Priority URLs</div>
          <div style="font-size:12px;color:var(--text-secondary);margin-top:2px;">${cov.citiesCount || 15} Cities × ${cov.flagshipCoursesCount || 12} Flagship Tracks + ${cov.corePages || 5} Core Hubs</div>
        </div>
        <div class="smyk1120-card">
          <div style="font-size:11px;font-weight:800;color:var(--text-secondary);">GMB &amp; VoC REVIEW VELOCITY (30D)</div>
          <div style="font-size:22px;font-weight:900;color:#10B981;margin-top:4px;">${gmb.gbpInvitesSent30d || 0} GBP Invites</div>
          <div style="font-size:12px;color:var(--text-secondary);margin-top:2px;">${gmb.brandOwnedHubsTracked || 27} Brand-Owned Hubs · ${gmb.recoveryTicketsPreventedBadReviews30d || 0} Detractors Routed Privately</div>
        </div>
        <div class="smyk1120-card">
          <div style="font-size:11px;font-weight:800;color:var(--text-secondary);">LEAD ATTRIBUTION (30D PG LIVE)</div>
          <div style="font-size:22px;font-weight:900;color:#0EA5E9;margin-top:4px;">${lead.total30d || 0} Leads</div>
          <div style="font-size:12px;color:var(--text-secondary);margin-top:2px;">Source: <code>mumbai_leados_leads_v530</code></div>
        </div>
        <div class="smyk1120-card">
          <div style="font-size:11px;font-weight:800;color:var(--text-secondary);">PORTAL CRITICAL BUNDLE BUDGET</div>
          <div style="font-size:22px;font-weight:900;color:${bun.ok ? '#059669' : '#DC2626'};margin-top:4px;">${bun.totalGzipKB || 0} KB gz</div>
          <div style="font-size:12px;color:var(--text-secondary);margin-top:2px;">Cap: ${bun.budgetGzipKB || 650} KB · ${bun.lazyModuleCount || 0} Lazy Studio Bundles</div>
        </div>
      </div>

      <h4 style="margin:0 0 8px;font-size:14px;">📈 30-Day Lead-Source Attribution (Live PostgreSQL — mumbai_leados_leads_v530)</h4>
      <div style="overflow-x:auto;border:1px solid var(--border-subtle);border-radius:14px;">
        <table class="smyk1120-tbl">
          <thead><tr><th>Acquisition Channel</th><th>30d Leads</th><th>Share %</th><th>Converted</th><th>Conversion %</th></tr></thead>
          <tbody>
            ${(lead.buckets && lead.buckets.length) ? lead.buckets.map((b) => `
              <tr>
                <td><strong>${esc(b.channel)}</strong></td>
                <td style="font-weight:800;">${b.leads30d}</td>
                <td>${b.sharePct}%</td>
                <td style="color:#059669;font-weight:800;">${b.converted30d}</td>
                <td>${b.conversionPct}%</td>
              </tr>
            `).join('') : `<tr><td colspan="5" style="text-align:center;color:var(--text-secondary);">No attributed leads recorded in the last 30 days.</td></tr>`}
          </tbody>
        </table>
      </div>
    `;
  }

  window.__probeSeoCommandV1120 = async function () {
    const auth = getAuthV1120();
    try {
      await fetch(`/api/v1120/seo-command/probe-live?${auth.qs}`, { method: 'POST', headers: auth.headers, body: JSON.stringify({}) });
      window.openSeoVisibilityCommandV1120(window.__smyk1120HostRef || null);
    } catch (_e) {}
  };

  window.openSeoVisibilityCommandV1120 = async function (targetHostEl) {
    ensureStylesV1120();
    const hostEl = targetHostEl || document.getElementById('smyk12111AdminDynamicHost');
    window.__smyk1120HostRef = hostEl || null;
    let isOverlay = false;

    if (hostEl) {
      hostEl.style.display = 'block';
      hostEl.innerHTML = '<div class="smyk1120-shell" id="smyk1120SeoCard" data-v1120-seo-command="1"><div style="padding:26px;text-align:center;font-weight:700;color:var(--text-secondary);">⏳ Loading Live Marketing, SEO &amp; AI Visibility Command...</div></div>';
    } else {
      isOverlay = true;
      let ov = document.getElementById('smyk1120SeoOv');
      if (!ov) {
        ov = document.createElement('div');
        ov.id = 'smyk1120SeoOv';
        ov.className = 'smyk1120-ov';
        ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
        ov.innerHTML = '<div class="smyk1120-shell" id="smyk1120SeoCard" data-v1120-seo-command="1"><div style="padding:26px;text-align:center;font-weight:700;color:var(--text-secondary);">⏳ Loading Live Marketing, SEO &amp; AI Visibility Command...</div></div>';
        document.body.appendChild(ov);
      }
    }

    const auth = getAuthV1120();
    try {
      const r = await fetch(`/api/v1120/seo-command/overview?${auth.qs}`, { headers: auth.headers });
      const j = await r.json();
      const card = document.getElementById('smyk1120SeoCard');
      if (!card) return;
      if (r.status === 403 || r.status === 401 || !j.ok) {
        card.innerHTML = `<div class="smyk1120-hdr"><h3 style="margin:0;">🔒 Restricted (HTTP ${r.status})</h3>${isOverlay ? '<button type="button" class="smyk1120-btn" onclick="document.getElementById(\'smyk1120SeoOv\').remove()">✕ Close</button>' : ''}</div><p style="color:var(--text-secondary);">${esc((j && j.error) || 'Marketing, SEO & AI Visibility Command is strictly restricted to CMD & HO.')}</p>`;
        return;
      }
      renderSeoCommandBody(card, j, isOverlay);
    } catch (e) {
      const card = document.getElementById('smyk1120SeoCard');
      if (card) card.innerHTML = `<div style="padding:18px;">Error loading SEO Command: ${esc(e.message)}</div>`;
    }
  };
})();
