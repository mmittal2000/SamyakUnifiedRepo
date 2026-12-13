/* ============================================================================
 * SAMYAK ONE PORTAL v11.7.0 — STAFF ACCOUNTABILITY, ANTI-BLUFF DETECTOR
 * & MULTI-HORIZON TREND ENGINE UI (WEEKLY / MONTHLY / QUARTERLY / 6M / ANNUAL)
 * 100% Theme-Aware across ☀️ Day | 🌙 Night | 👁️ Eye-Care Shield
 * ============================================================================ */
(function initSamyakV1170AccountabilityTrendsUi() {
  if (typeof window === 'undefined' || window.__SMYK_V1170_UI_MOUNTED__) return;
  window.__SMYK_V1170_UI_MOUNTED__ = true;

  const HORIZON_LABELS = [
    { key: 'WEEKLY', label: 'Weekly' },
    { key: 'MONTHLY', label: 'Monthly' },
    { key: 'QUARTERLY', label: 'Quarterly' },
    { key: 'HALF_YEARLY', label: '6-Monthly' },
    { key: 'ANNUAL', label: 'Annual' }
  ];

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getAuthV117() {
    const st = window.STATE || {};
    const v = (st.bootstrap && st.bootstrap.viewer) || st.viewer || {};
    const email = String(st.previewEmail || v.email || st.email || st.realEmail || '').trim().toLowerCase();
    const realEmail = String(st.realEmail || v.realEmail || email).trim().toLowerCase();
    const viewAsRole = String(st.viewAsRole || '').trim();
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

  function ensureStylesV117() {
    if (document.getElementById('smyk1170Styles')) return;
    const st = document.createElement('style');
    st.id = 'smyk1170Styles';
    st.textContent = `
      .smyk1170-overlay {
        position: fixed; inset: 0; z-index: 99986; background: rgba(15, 23, 42, 0.56);
        backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; padding: 16px;
      }
      .smyk1170-modal {
        width: min(1180px, 96vw); max-height: 90vh; overflow: auto;
        background: var(--bg-card, #FFFFFF); color: var(--text-primary, #18181B);
        border: 1px solid var(--border-subtle, rgba(24,24,27,0.12)); border-radius: 20px;
        box-shadow: 0 26px 64px rgba(0, 0, 0, 0.28); padding: 20px 22px;
        font-family: "Plus Jakarta Sans", "Inter", system-ui, sans-serif;
      }
      .smyk1170-hdr {
        display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
        padding-bottom: 14px; border-bottom: 1px solid var(--border-subtle); margin-bottom: 16px;
      }
      .smyk1170-pill {
        border: 1px solid var(--border-subtle); background: var(--bg-elevated, #FAF8F5);
        color: var(--text-primary); border-radius: 999px; padding: 6px 13px;
        font-size: 12px; font-weight: 700; cursor: pointer; white-space: nowrap;
      }
      .smyk1170-pill.active {
        background: linear-gradient(135deg, #6D5DFB, #E0569C); color: #FFFFFF; border-color: transparent;
      }
      .smyk1170-kpi-grid {
        display: grid; grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); gap: 12px; margin-bottom: 16px;
      }
      .smyk1170-kpi {
        background: var(--bg-elevated, #FAF8F5); border: 1px solid var(--border-subtle);
        border-radius: 14px; padding: 13px 15px; font-variant-numeric: tabular-nums;
      }
      .smyk1170-kpi-lbl { font-size: 11.5px; font-weight: 700; color: var(--text-secondary); }
      .smyk1170-kpi-val { font-size: 20px; font-weight: 900; margin-top: 4px; color: var(--text-primary); }
      .smyk1170-tbl { width: 100%; border-collapse: collapse; font-size: 12.6px; font-variant-numeric: tabular-nums; }
      .smyk1170-tbl th, .smyk1170-tbl td {
        padding: 10px 11px; border-bottom: 1px solid var(--border-subtle); text-align: left;
      }
      .smyk1170-tbl th { background: var(--bg-elevated, #FAF8F5); font-size: 11.4px; font-weight: 800; color: var(--text-secondary); }
      .smyk1170-badge {
        display: inline-flex; align-items: center; gap: 4px; padding: 3px 9px; border-radius: 999px;
        font-size: 11px; font-weight: 800; white-space: nowrap;
      }
      .smyk1170-badge.rising { background: rgba(16, 185, 129, 0.16); color: #059669; }
      .smyk1170-badge.steady { background: rgba(109, 93, 251, 0.15); color: #6D5DFB; }
      .smyk1170-badge.slipping { background: rgba(245, 158, 11, 0.18); color: #B45309; }
      .smyk1170-badge.bluff { background: rgba(244, 63, 94, 0.18); color: #BE123C; }
      html[data-theme-mode="night"] .smyk1170-badge.rising { color: #34D399; }
      html[data-theme-mode="night"] .smyk1170-badge.steady { color: #A5B4FC; }
      html[data-theme-mode="night"] .smyk1170-badge.slipping { color: #FBBF24; }
      html[data-theme-mode="night"] .smyk1170-badge.bluff { color: #FDA4AF; }
      .smyk1170-evidence-box {
        margin-top: 14px; padding: 14px 16px; border-radius: 14px;
        background: var(--bg-elevated, #FAF8F5); border: 1px solid var(--border-subtle);
      }
    `;
    (document.head || document.documentElement).appendChild(st);
  }

  const STATE_V117 = { horizon: 'WEEKLY', data: null, selectedEmail: null };

  // ---------------------------------------------------------------------------
  // 1. CMD / MANAGER-ONLY: Staff Accountability, Anti-Bluff & Multi-Horizon Trends
  // ---------------------------------------------------------------------------
  async function loadTrendsV117(horizon, viewMode) {
    ensureStylesV117();
    if (horizon) STATE_V117.horizon = horizon;
    if (viewMode) STATE_V117.viewMode = viewMode;
    if (!STATE_V117.viewMode) STATE_V117.viewMode = 'BRANCH_WISE';
    const oldOv = document.getElementById('smyk1170Overlay');
    if (oldOv) oldOv.remove();
    const stage = document.getElementById('smyk700AppleOsStage');
    let card = null;
    if (stage) {
      stage.querySelectorAll('.smyk1137-view-panel').forEach((p) => { p.style.display = 'none'; });
      stage.innerHTML = '<section class="smyk12116-fullpage-card" id="smyk1170Card" style="background:var(--bg-card,#FCFBF9);border:1px solid var(--border-subtle,#E2DFD9);border-radius:18px;padding:20px 22px;margin-bottom:24px;"><div style="padding:28px;text-align:center;color:var(--text-secondary);font-weight:700;">⏳ Loading Full Salaried Staff Accountability &amp; Multi-Horizon Trends...</div></section>';
      card = document.getElementById('smyk1170Card');
    } else {
      const ov = document.createElement('div');
      ov.id = 'smyk1170Overlay';
      ov.className = 'smyk1170-overlay';
      ov.innerHTML = '<div class="smyk1170-modal" id="smyk1170Card"><div style="padding:28px;text-align:center;">⏳ Loading Staff Accountability...</div></div>';
      document.body.appendChild(ov);
      card = document.getElementById('smyk1170Card');
    }

    const auth = getAuthV117();
    try {
      const r = await fetch(`/api/v117/trends?${auth.qs}&horizon=${encodeURIComponent(STATE_V117.horizon)}&view_mode=${encodeURIComponent(STATE_V117.viewMode)}`, { headers: auth.headers });
      const j = await r.json();
      if (!card) return;
      if (r.status === 403 || !j.ok) {
        card.innerHTML = `
          <div class="smyk1170-hdr">
            <h3 style="margin:0;font-size:17px;">🔒 CMD &amp; Manager Accountability View</h3>
          </div>
          <p style="color:var(--text-secondary);">Multi-Horizon Trends &amp; Anti-Bluff Signals are restricted to CMD and authorized Managers. Open <b>My Tasks &amp; Daily Streak</b> to view your personal tasks.</p>
          <button type="button" class="smyk1170-pill active" onclick="window.openMyTasksStreakV1170()">✅ Open My Tasks &amp; Daily Streak</button>
        `;
        return;
      }
      STATE_V117.data = j;
      renderTrendsModalBody();
    } catch (e) {
      if (card) card.innerHTML = `<div style="padding:20px;">Error loading accountability trends: ${esc(e.message)}</div>`;
    }
  }

  function renderTrendsModalBody() {
    const card = document.getElementById('smyk1170Card');
    const d = STATE_V117.data;
    if (!card || !d) return;
    const auth = getAuthV117();
    const sum = d.summary || {};
    const rows = d.rows || [];
    const selectedRow = rows.find(r => r.staff_email === STATE_V117.selectedEmail) || null;

    const badgeCls = (t) => t === 'RISING' ? 'rising' : (t === 'BLUFF_ALERT' ? 'bluff' : (t === 'SLIPPING' ? 'slipping' : 'steady'));

    card.innerHTML = `
      <div class="smyk1170-hdr">
        <div>
          <div style="font-size:11px;font-weight:800;color:#6D5DFB;text-transform:uppercase;letter-spacing:0.04em;">CMD Command · Anti-Bluff &amp; Multi-Horizon Rollups</div>
          <h3 style="margin:2px 0 0;font-size:18px;font-weight:900;">🎯 Staff Accountability &amp; Trends (${esc(d.period_key)})</h3>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
          <button type="button" class="smyk1170-pill ${STATE_V117.viewMode !== 'NAME_WISE' ? 'active' : ''}" onclick="window.openCmdAccountabilityTrendsV1170('${esc(d.horizon)}','BRANCH_WISE')">🏢 Branch-Wise</button>
          <button type="button" class="smyk1170-pill ${STATE_V117.viewMode === 'NAME_WISE' ? 'active' : ''}" onclick="window.openCmdAccountabilityTrendsV1170('${esc(d.horizon)}','NAME_WISE')">👤 Name-Wise (Multi-Branch Unified)</button>
          <button type="button" class="smyk1170-pill" onclick="window.recomputeTrendsV1170()">🔄 Recompute</button>
          <a class="smyk1170-pill" style="text-decoration:none;" href="/api/v117/trends/export?${auth.qs}&horizon=${encodeURIComponent(d.horizon)}&format=csv" target="_blank">⬇️ CSV</a>
          <a class="smyk1170-pill" style="text-decoration:none;" href="/api/v117/trends/export?${auth.qs}&horizon=${encodeURIComponent(d.horizon)}&format=pdf_html" target="_blank">🖨️ A4 PDF</a>
        </div>
      </div>

      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px;">
        ${HORIZON_LABELS.map(h => `
          <button type="button" class="smyk1170-pill ${d.horizon === h.key ? 'active' : ''}" onclick="window.openCmdAccountabilityTrendsV1170('${h.key}')">${esc(h.label)}</button>
        `).join('')}
      </div>

      <div class="smyk1170-kpi-grid">
        <div class="smyk1170-kpi"><div class="smyk1170-kpi-lbl">Avg Seriousness Score</div><div class="smyk1170-kpi-val" style="color:#6D5DFB;">${sum.avg_seriousness_score}<span style="font-size:12px;color:var(--text-secondary);"> / 100</span></div></div>
        <div class="smyk1170-kpi"><div class="smyk1170-kpi-lbl">Avg Task On-Time %</div><div class="smyk1170-kpi-val" style="color:#10B981;">${sum.avg_tasks_on_time_pct}%</div></div>
        <div class="smyk1170-kpi"><div class="smyk1170-kpi-lbl">Verified Proof Outputs</div><div class="smyk1170-kpi-val">${sum.total_verified_outputs}</div></div>
        <div class="smyk1170-kpi"><div class="smyk1170-kpi-lbl">Anti-Bluff Alerts</div><div class="smyk1170-kpi-val" style="color:${sum.bluff_alert_count > 0 ? '#E11D48' : '#10B981'};">${sum.bluff_alert_count}</div></div>
      </div>

      ${window.SamyakPictorialChartsV1136 ? (() => {
        const ch = window.SamyakPictorialChartsV1136;
        const topSlice = rows.slice(0, 10);
        return `
          <div class="smyk1136-chart-grid" data-v1136-chart-panel="accountability-trends">
            <div class="smyk1136-chart-card" style="display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap;">
              ${ch.renderDonutRingSvgV1136({ pct: Number(sum.avg_seriousness_score || 0), valueLabel: `${Math.round(Number(sum.avg_seriousness_score || 0))}`, subLabel: 'Seriousness', accent: '#6D5DFB', accent2: '#E0569C', size: 108, title: 'Avg Seriousness Score' })}
              ${ch.renderDonutRingSvgV1136({ pct: Number(sum.avg_tasks_on_time_pct || 0), valueLabel: `${Math.round(Number(sum.avg_tasks_on_time_pct || 0))}%`, subLabel: 'On-Time SLA', accent: '#10B981', accent2: '#38BDF8', size: 108, title: 'Avg Task On-Time SLA' })}
            </div>
            <div class="smyk1136-chart-card" style="grid-column: span 2;">
              <div class="smyk1136-chart-hdr"><span>📈 Team Seriousness Score Distribution (${esc(d.horizon)})</span></div>
              ${ch.renderAreaSparklineSvgV1136({
                title: 'Staff Seriousness Score Curve',
                points: topSlice.length ? topSlice.map(r => Number(r.seriousness_score || 0)) : [0, 0],
                labels: topSlice.length ? topSlice.map(r => String(r.staff_name || '').split(' ')[0]) : ['—', '—'],
                accent: '#6D5DFB',
                accent2: '#10B981',
                unitSuffix: '/100',
                height: 112
              })}
            </div>
          </div>
        `;
      })() : ''}

      <div style="overflow-x:auto;border:1px solid var(--border-subtle);border-radius:14px;">
        <table class="smyk1170-tbl">
          <thead>
            <tr>
              <th>Staff &amp; Branch</th>
              <th>Seriousness (0–100)</th>
              <th>Task On-Time %</th>
              <th>Verified Outputs</th>
              <th>Presence %</th>
              <th>Trajectory</th>
              <th>Anti-Bluff Signals</th>
              <th>Evidence &amp; Appraisal</th>
            </tr>
          </thead>
          <tbody>
            ${(() => {
              const pageSz = 50;
              const pageIdx = Math.max(0, Number(STATE_V117.pageIdx || 0));
              const startIdx = pageIdx * pageSz;
              const pageRows = rows.slice(startIdx, startIdx + pageSz);
              return pageRows.map(r => `
              <tr>
                <td><strong>${esc(r.staff_name)}</strong><div style="font-size:11px;color:var(--text-secondary);">${esc(r.branch_code)} · ${esc(r.role)}</div></td>
                <td style="font-weight:900;font-size:14px;">${r.seriousness_score}</td>
                <td>${r.tasks_on_time_pct}%</td>
                <td><strong>${r.verified_output_count}</strong> / ${r.tasks_assigned}</td>
                <td>${r.presence_pct}%</td>
                <td><span class="smyk1170-badge ${badgeCls(r.trajectory_badge)}">${esc(r.trajectory_badge)}</span></td>
                <td>${(r.bluff_flags || []).length ? r.bluff_flags.map(f => `<span class="smyk1170-badge bluff" style="margin:2px;">${esc(f)}</span>`).join('') : '<span class="smyk1170-badge rising">Clean</span>'}</td>
                <td>
                  <button type="button" class="smyk1170-pill" onclick="window.__openV1170Evidence('${esc(r.staff_email)}')">🔍 Evidence</button>
                </td>
              </tr>
            `).join('');
            })()}
          </tbody>
        </table>
      </div>
      ${rows.length > 50 ? (() => {
        const pageSz = 50;
        const pageIdx = Math.max(0, Number(STATE_V117.pageIdx || 0));
        const totalPages = Math.ceil(rows.length / pageSz);
        const sN = pageIdx * pageSz + 1;
        const eN = Math.min(rows.length, (pageIdx + 1) * pageSz);
        return `<div class="smyk1137-pager-bar">
          <span class="smyk1137-pager-info">⚡ Showing <strong>${sN}–${eN}</strong> of <strong>${rows.length}</strong> staff rows (Page ${pageIdx + 1}/${totalPages} · 50-row DOM cap)</span>
          <div class="smyk1137-pager-btns">
            <button type="button" class="smyk1137-pg-btn" ${pageIdx === 0 ? 'disabled' : ''} onclick="window.__setV1170Page(${pageIdx - 1})">← Prev 50</button>
            <button type="button" class="smyk1137-pg-btn primary" ${pageIdx >= totalPages - 1 ? 'disabled' : ''} onclick="window.__setV1170Page(${pageIdx + 1})">Load Next 50 →</button>
          </div>
        </div>`;
      })() : ''}

      ${selectedRow ? `
        <div class="smyk1170-evidence-box">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
            <strong style="font-size:14px;">🔍 Evidence Drawer — ${esc(selectedRow.staff_name)} (${esc(selectedRow.horizon)})</strong>
            <div style="display:flex;gap:6px;">
              <button type="button" class="smyk1170-pill active" onclick="document.getElementById('smyk1170Overlay').remove();if(window.navV700)window.navV700('HR');">🎯 Open v11.0.0 SMART Appraisal →</button>
              <button type="button" class="smyk1170-pill" onclick="window.__openV1170Evidence(null)">✕</button>
            </div>
          </div>
          <div style="font-size:12px;color:var(--text-secondary);margin-bottom:8px;">
            Proof Breakdown: Ledger Txns: <b>${selectedRow.proof_breakdown.LEDGER_TXN}</b> · Call Recordings: <b>${selectedRow.proof_breakdown.CALL_RECORDING}</b> · Session Attendance: <b>${selectedRow.proof_breakdown.SESSION_ATTENDANCE}</b> · Forms: <b>${selectedRow.proof_breakdown.FORM_ID}</b> · Unverified (NONE): <b>${selectedRow.proof_breakdown.NONE}</b>
          </div>
          <pre style="margin:0;padding:10px;border-radius:10px;background:var(--bg-card);border:1px solid var(--border-subtle);font-size:11.5px;overflow:auto;color:var(--text-primary);">${esc(JSON.stringify({ period_history: selectedRow.period_history, bluff_flags: selectedRow.bluff_flags, evidence: selectedRow.evidence }, null, 2))}</pre>
        </div>
      ` : ''}
    `;
  }

  window.__openV1170Evidence = function (em) {
    STATE_V117.selectedEmail = em;
    renderTrendsModalBody();
  };

  window.__setV1170Page = function (pIdx) {
    STATE_V117.pageIdx = Math.max(0, Number(pIdx || 0));
    renderTrendsModalBody();
  };

  window.recomputeTrendsV1170 = async function () {
    const auth = getAuthV117();
    await fetch(`/api/v117/trends/recompute?${auth.qs}`, {
      method: 'POST',
      headers: auth.headers,
      body: JSON.stringify({ email: auth.email, realEmail: auth.realEmail })
    }).catch(() => {});
    return loadTrendsV117(STATE_V117.horizon);
  };

  window.openCmdAccountabilityTrendsV1170 = function (horizon, viewMode) {
    return loadTrendsV117(horizon || STATE_V117.horizon, viewMode || STATE_V117.viewMode);
  };

  // ---------------------------------------------------------------------------
  // 2. STAFF SELF-ONLY: My Tasks & Daily Streak (Zero Anti-Bluff / Zero Peer Data)
  // ---------------------------------------------------------------------------
  window.openMyTasksStreakV1170 = async function () {
    ensureStylesV117();
    let ov = document.getElementById('smyk1170Overlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'smyk1170Overlay';
      ov.className = 'smyk1170-overlay';
      ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
      ov.innerHTML = '<div class="smyk1170-modal" id="smyk1170Card"><div style="padding:28px;text-align:center;color:var(--text-secondary);font-weight:700;">✅ Loading My Tasks &amp; Daily Streak...</div></div>';
      document.body.appendChild(ov);
    }
    const auth = getAuthV117();
    const r = await fetch(`/api/v117/my-tasks?${auth.qs}`, { headers: auth.headers });
    const j = await r.json();
    const card = document.getElementById('smyk1170Card');
    if (!card) return;
    if (!r.ok || !j.ok || !j.my_tasks) {
      card.innerHTML = `<div class="smyk1170-hdr"><h3 style="margin:0;">✅ My Tasks &amp; Daily Streak</h3><button type="button" class="smyk1170-pill" onclick="document.getElementById('smyk1170Overlay').remove()">✕ Close</button></div><p style="color:var(--text-secondary);">${esc((j && j.error) || 'Please sign in.')}</p>`;
      return;
    }
    const mt = j.my_tasks;
    card.innerHTML = `
      <div class="smyk1170-hdr">
        <div>
          <div style="font-size:11px;font-weight:800;color:#10B981;text-transform:uppercase;">Personal Task Tracker</div>
          <h3 style="margin:2px 0 0;font-size:18px;font-weight:900;">✅ My Tasks &amp; Daily Streak · ${esc(mt.staff_name)}</h3>
        </div>
        <button type="button" class="smyk1170-pill" onclick="document.getElementById('smyk1170Overlay').remove()">✕ Close</button>
      </div>
      <div class="smyk1170-kpi-grid">
        <div class="smyk1170-kpi"><div class="smyk1170-kpi-lbl">Daily Streak</div><div class="smyk1170-kpi-val" style="color:#F59E0B;">🔥 ${mt.daily_streak_days} Days</div></div>
        <div class="smyk1170-kpi"><div class="smyk1170-kpi-lbl">Completed Tasks</div><div class="smyk1170-kpi-val" style="color:#10B981;">${mt.completed_count} / ${mt.total_count}</div></div>
        <div class="smyk1170-kpi"><div class="smyk1170-kpi-lbl">Branch</div><div class="smyk1170-kpi-val" style="font-size:14.5px;">${esc(mt.branch_code)}</div></div>
      </div>
      <div style="overflow-x:auto;border:1px solid var(--border-subtle);border-radius:14px;">
        <table class="smyk1170-tbl">
          <thead><tr><th>Task</th><th>Type</th><th>Status</th><th>Verified Proof</th></tr></thead>
          <tbody>
            ${mt.tasks.map(t => `
              <tr>
                <td><strong>${esc(t.title)}</strong></td>
                <td>${esc(t.task_type)}</td>
                <td><span class="smyk1170-badge ${t.status === 'COMPLETED' ? 'rising' : 'steady'}">${esc(t.status)}</span></td>
                <td>${esc(t.proof_type)}${t.proof_ref ? ' · ' + esc(t.proof_ref) : ''}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  };
})();
