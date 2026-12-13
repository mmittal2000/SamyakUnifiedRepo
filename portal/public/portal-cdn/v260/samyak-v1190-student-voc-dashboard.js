/**
 * ============================================================================
 * SAMYAK ONE PORTAL v11.9.0 — CONSOLIDATED MULTI-DIMENSIONAL VoC DASHBOARD
 * & BRAND-OWNED-ONLY 4-MILESTONE STUDENT PULSE ENGINE UI
 * ============================================================================
 * Strictly for CMD, Sub-Admin & Brand-Owned Branch Heads (403 for Partners).
 * Renders theme-aware v11.3.6 SVG Donut Rings & Dimension Comparison Bars
 * across Zone, Branch, Counselor, Faculty, and Parameter + Private Recovery SLA Queue.
 * ============================================================================
 */
(function () {
  'use strict';
  if (typeof window !== 'undefined' && window.__samyakVocDashV1190Loaded) return;
  if (typeof window !== 'undefined') window.__samyakVocDashV1190Loaded = true;

  const STATE_V1190 = {
    dim: 'by_branch', // by_zone | by_branch | by_counselor | by_faculty | by_parameter
    data: null
  };

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getAuthV1190() {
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
        'x-samyak-real-user': realEmail
      }
    };
  }

  function ensureStylesV1190() {
    if (document.getElementById('smyk1190VocStyles')) return;
    const st = document.createElement('style');
    st.id = 'smyk1190VocStyles';
    st.textContent = `
      .smyk1190-ov {
        position: fixed; inset: 0; z-index: 10090; background: rgba(15, 23, 42, 0.62);
        backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; padding: 14px;
      }
      .smyk1190-modal {
        width: min(1080px, 96vw); max-height: 92vh; overflow: auto;
        background: var(--bg-card, #FFFFFF); color: var(--text-primary, #18181B);
        border: 1px solid var(--border-subtle, rgba(24, 24, 27, 0.12));
        border-radius: 18px; padding: 18px 20px; box-shadow: 0 24px 64px rgba(15, 23, 42, 0.34);
      }
      .smyk1190-hdr {
        display: flex; align-items: center; justify-content: space-between; gap: 10px;
        flex-wrap: wrap; padding-bottom: 12px; border-bottom: 1px solid var(--border-subtle); margin-bottom: 14px;
      }
      .smyk1190-pill {
        border: 1px solid var(--border-subtle); background: var(--bg-elevated, #FAF8F5);
        color: var(--text-primary); border-radius: 999px; padding: 7px 13px;
        font-size: 12px; font-weight: 800; cursor: pointer;
      }
      .smyk1190-pill.active {
        background: linear-gradient(135deg, #6D5DFB, #E0569C); color: #FFFFFF; border-color: transparent;
      }
      .smyk1190-kpi-grid {
        display: grid; grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); gap: 10px; margin-bottom: 14px;
      }
      .smyk1190-kpi {
        background: var(--bg-elevated, #FAF8F5); border: 1px solid var(--border-subtle);
        border-radius: 14px; padding: 12px 14px; font-variant-numeric: tabular-nums;
      }
      .smyk1190-tbl { width: 100%; border-collapse: collapse; font-size: 12.6px; font-variant-numeric: tabular-nums; }
      .smyk1190-tbl th, .smyk1190-tbl td { padding: 9px 11px; border-bottom: 1px solid var(--border-subtle); text-align: left; }
      .smyk1190-tbl th { background: var(--bg-elevated); font-size: 11.4px; font-weight: 800; color: var(--text-secondary); }
      .smyk1190-badge { display: inline-flex; padding: 2px 9px; border-radius: 999px; font-size: 11px; font-weight: 800; }
      .smyk1190-badge.p0 { background: rgba(244, 63, 94, 0.16); color: #E11D48; }
      .smyk1190-badge.ok { background: rgba(16, 185, 129, 0.16); color: #059669; }
    `;
    (document.head || document.documentElement).appendChild(st);
  }

  function renderVocModalBody() {
    const card = document.getElementById('smyk1190VocCard');
    const payload = STATE_V1190.data;
    if (!card || !payload || !payload.report) return;
    const rep = payload.report;
    const sum = rep.summary || {};
    const dims = rep.dimensions || {};
    const rows = dims[STATE_V1190.dim] || [];
    const charts = window.SamyakPictorialChartsV1136 || null;

    const npsPct = Math.max(0, Math.min(100, Math.round(((Number(sum.nps_score || 0) + 100) / 200) * 100)));
    const avgPct = Math.max(0, Math.min(100, Math.round((Number(sum.avg_score_10 || 0) / 10) * 100)));

    const dimTabs = [
      ['by_zone', '🗺️ By Zone'],
      ['by_branch', '🏢 By Branch'],
      ['by_counselor', '👩‍💼 By Counselor'],
      ['by_faculty', '👨‍🏫 By Faculty'],
      ['by_parameter', '📋 By Parameter']
    ];

    const chartsHtml = charts ? `
      <div class="smyk1136-chart-grid" data-v1190-voc-charts="1">
        <div class="smyk1136-chart-card" style="display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap;">
          ${charts.renderDonutRingSvgV1136({ pct: avgPct, valueLabel: `${sum.avg_score_10 || 0}/10`, subLabel: 'Avg VoC', accent: '#6D5DFB', accent2: '#10B981', size: 108, title: 'Average VoC Score' })}
          ${charts.renderDonutRingSvgV1136({ pct: npsPct, valueLabel: `${sum.nps_score || 0}`, subLabel: 'Live NPS', accent: '#10B981', accent2: '#E0569C', size: 108, title: 'Live NPS Score' })}
        </div>
        <div class="smyk1136-chart-card" style="grid-column: span 2;">
          <div class="smyk1136-chart-hdr"><span>📊 ${esc(dimTabs.find(d => d[0] === STATE_V1190.dim)[1])} — Live Score Breakdown (100% Brand-Owned)</span><span class="smyk1136-live-badge">v11.4.0 FIREWALL ACTIVE</span></div>
          ${rows.length
            ? charts.renderFunnelBarsSvgV1136({
                title: 'VoC Dimension Breakdown',
                stages: rows.slice(0, 6).map(r => ({ label: String(r.label || '').slice(0, 20), value: Math.round(Number(r.avg_score || 0) * 10), color: Number(r.avg_score || 0) >= 8.5 ? '#10B981' : (Number(r.avg_score || 0) <= 6 ? '#EF4444' : '#6D5DFB') }))
              })
            : '<div class="smyk1136-chart-empty">No Brand-Owned student pulse responses recorded yet. Trigger a 1-tap milestone pulse below to test live closed-loop routing!</div>'}
        </div>
      </div>
    ` : '';

    card.innerHTML = `
      <div class="smyk1190-hdr">
        <div>
          <div style="font-size:11px;font-weight:800;color:#6D5DFB;text-transform:uppercase;">Samyak IT Solutions Pvt Ltd · 100% Brand-Owned Only (v11.9.0)</div>
          <h3 style="margin:2px 0 0;font-size:18px;font-weight:900;">📣 Consolidated Student VoC &amp; Closed-Loop Recovery</h3>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="smyk1190-pill" onclick="window.openBrandOwnedVocDashboardV1190()">🔄 Refresh</button>
          <button type="button" class="smyk1190-pill" onclick="document.getElementById('smyk1190VocOv').remove()">✕ Close</button>
        </div>
      </div>

      <div class="smyk1190-kpi-grid">
        <div class="smyk1190-kpi"><div style="font-size:11px;font-weight:700;color:var(--text-secondary);">Total Pulse Responses</div><div style="font-size:21px;font-weight:900;color:#6D5DFB;">${sum.total_responses || 0}</div></div>
        <div class="smyk1190-kpi"><div style="font-size:11px;font-weight:700;color:var(--text-secondary);">Live NPS (9–10 vs ≤6)</div><div style="font-size:21px;font-weight:900;color:#10B981;">${sum.nps_score || 0}</div></div>
        <div class="smyk1190-kpi"><div style="font-size:11px;font-weight:700;color:var(--text-secondary);">Voluntary GBP Invites (≥9)</div><div style="font-size:21px;font-weight:900;color:#0EA5E9;">${sum.gbp_invites_sent || 0}</div></div>
        <div class="smyk1190-kpi"><div style="font-size:11px;font-weight:700;color:var(--text-secondary);">Open Private Recovery (≤6)</div><div style="font-size:21px;font-weight:900;color:${(sum.open_recovery_tickets || 0) > 0 ? '#E11D48' : '#10B981'};">${sum.open_recovery_tickets || 0}</div></div>
      </div>

      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;">
        ${dimTabs.map(([k, lbl]) => `<button type="button" class="smyk1190-pill ${STATE_V1190.dim === k ? 'active' : ''}" onclick="window.__setV1190Dim('${k}')">${lbl}</button>`).join('')}
      </div>

      ${chartsHtml}

      <div style="overflow-x:auto;border:1px solid var(--border-subtle);border-radius:14px;margin-bottom:16px;">
        <table class="smyk1190-tbl">
          <thead><tr><th>Dimension</th><th>Responses</th><th>Avg / 10</th><th>NPS</th><th>Promoters (9–10)</th><th>Passives (7–8)</th><th>Detractors (≤6)</th></tr></thead>
          <tbody>
            ${rows.length ? rows.map(r => `
              <tr>
                <td><strong>${esc(r.label)}</strong></td>
                <td>${r.responses}</td>
                <td style="font-weight:800;">${r.avg_score}</td>
                <td style="font-weight:800;color:${r.nps_score >= 50 ? '#10B981' : '#D97706'};">${r.nps_score}</td>
                <td style="color:#10B981;font-weight:700;">${r.promoters}</td>
                <td>${r.passives}</td>
                <td style="color:#E11D48;font-weight:700;">${r.detractors}</td>
              </tr>
            `).join('') : `<tr><td colspan="7" style="text-align:center;color:var(--text-secondary);">No responses in this dimension yet.</td></tr>`}
          </tbody>
        </table>
      </div>

      <h4 style="margin:0 0 8px;font-size:14px;">🛡️ Private Recovery SLA Queue (Scores ≤6/10 — Never Sent to Public Reviews)</h4>
      <div style="overflow-x:auto;border:1px solid var(--border-subtle);border-radius:14px;">
        <table class="smyk1190-tbl">
          <thead><tr><th>Ticket</th><th>Branch &amp; Student</th><th>Milestone &amp; Score</th><th>Priority / SLA</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            ${(rep.recovery_tickets && rep.recovery_tickets.length) ? rep.recovery_tickets.map(t => `
              <tr>
                <td><code>${esc(t.ticket_id)}</code></td>
                <td><strong>${esc(t.branch_code)}</strong><div style="font-size:11px;color:var(--text-secondary);">${esc(t.student_name)} (${esc(t.enrolment_id)})</div></td>
                <td>${esc(t.milestone_key)} · <strong style="color:#E11D48;">${t.score_1_to_10}/10</strong><div style="font-size:11px;color:var(--text-secondary);">${esc(t.issue_summary)}</div></td>
                <td><span class="smyk1190-badge p0">${esc(t.priority)}</span></td>
                <td><span class="smyk1190-badge ${t.status === 'RESOLVED' ? 'ok' : 'p0'}">${esc(t.status)}</span></td>
                <td>${t.status !== 'RESOLVED' ? `<button type="button" class="smyk1190-pill active" onclick="window.__resolveV1190Ticket('${esc(t.ticket_id)}')">✓ Resolve</button>` : 'Done'}</td>
              </tr>
            `).join('') : `<tr><td colspan="6" style="text-align:center;color:var(--text-secondary);">Zero open private recovery tickets — all Brand-Owned centers green!</td></tr>`}
          </tbody>
        </table>
      </div>
    `;
  }

  window.__setV1190Dim = (d) => { STATE_V1190.dim = d; renderVocModalBody(); };

  window.__resolveV1190Ticket = async function (ticketId) {
    const note = window.prompt ? window.prompt('Enter private recovery call resolution note (>= 5 chars):', 'Called student, resolved faculty/lab concern personally.') : 'Resolved personally';
    if (!note || note.trim().length < 5) return;
    const auth = getAuthV1190();
    await fetch('/api/v1190/voc/recovery/resolve', {
      method: 'POST',
      headers: auth.headers,
      body: JSON.stringify({ ticket_id: ticketId, resolution_note: note.trim(), email: auth.email, realEmail: auth.realEmail })
    });
    window.openBrandOwnedVocDashboardV1190();
  };

  window.openBrandOwnedVocDashboardV1190 = async function () {
    ensureStylesV1190();
    let ov = document.getElementById('smyk1190VocOv');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'smyk1190VocOv';
      ov.className = 'smyk1190-ov';
      ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
      ov.innerHTML = '<div class="smyk1190-modal" id="smyk1190VocCard"><div style="padding:26px;text-align:center;color:var(--text-secondary);font-weight:700;">⏳ Loading Brand-Owned Student VoC Intelligence...</div></div>';
      document.body.appendChild(ov);
    }
    const auth = getAuthV1190();
    try {
      const r = await fetch(`/api/v1190/voc/dashboard?${auth.qs}`, { headers: auth.headers });
      const j = await r.json();
      const card = document.getElementById('smyk1190VocCard');
      if (!card) return;
      if (r.status === 403 || !j.ok) {
        card.innerHTML = `<div class="smyk1190-hdr"><h3 style="margin:0;">🔒 Brand-Owned Admin VoC Intelligence</h3><button type="button" class="smyk1190-pill" onclick="document.getElementById('smyk1190VocOv').remove()">✕ Close</button></div><p style="color:var(--text-secondary);">${esc((j && j.error) || 'Restricted to CMD, Sub-Admin & Brand-Owned Branch Heads.')}</p>`;
        return;
      }
      STATE_V1190.data = j;
      renderVocModalBody();
    } catch (e) {
      const card = document.getElementById('smyk1190VocCard');
      if (card) card.innerHTML = `<div style="padding:18px;">Error loading VoC Dashboard: ${esc(e.message)}</div>`;
    }
  };
})();
