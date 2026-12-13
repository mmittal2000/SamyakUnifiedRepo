/* ============================================================================
 * SAMYAK ONE PORTAL v11.5.0 — CMD DUAL-LAYER P&L (ABSOLUTE VS. COMMON COST),
 * ENCOURAGING STAFF GROWTH & INCENTIVE COACH & TUNABLE BENCHMARK EDITOR UI
 * 100% Theme-Aware across ☀️ Day | 🌙 Night | 👁️ Eye-Care Shield
 * ============================================================================ */
(function initSamyakV1150DualPnlAndCoachUi() {
  if (typeof window === 'undefined' || window.__SMYK_V1150_UI_MOUNTED__) return;
  window.__SMYK_V1150_UI_MOUNTED__ = true;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function fmtInr(n) {
    const val = Number(n || 0);
    const sign = val < 0 ? '-' : '';
    return sign + '₹' + Math.round(Math.abs(val)).toLocaleString('en-IN');
  }

  function getAuthQuery() {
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

  function ensureStylesV1150() {
    if (document.getElementById('smyk1150Styles')) return;
    const st = document.createElement('style');
    st.id = 'smyk1150Styles';
    st.textContent = `
      .smyk1150-overlay {
        position: fixed; inset: 0; z-index: 99985; background: rgba(15, 23, 42, 0.56);
        backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; padding: 16px;
      }
      .smyk1150-modal {
        width: min(1140px, 96vw); max-height: 90vh; overflow: auto;
        background: var(--bg-card, #FFFFFF); color: var(--text-primary, #18181B);
        border: 1px solid var(--border-subtle, rgba(24,24,27,0.12)); border-radius: 20px;
        box-shadow: 0 26px 64px rgba(0, 0, 0, 0.28); padding: 20px 22px;
        font-family: "Plus Jakarta Sans", "Inter", system-ui, sans-serif;
      }
      .smyk1150-hdr {
        display: flex; align-items: center; justify-content: space-between; gap: 12px;
        padding-bottom: 14px; border-bottom: 1px solid var(--border-subtle, rgba(24,24,27,0.10)); margin-bottom: 16px;
      }
      .smyk1150-kpi-grid {
        display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin-bottom: 16px;
      }
      .smyk1150-kpi {
        background: var(--bg-elevated, #FAF8F5); border: 1px solid var(--border-subtle, rgba(24,24,27,0.10));
        border-radius: 14px; padding: 13px 15px; font-variant-numeric: tabular-nums;
      }
      .smyk1150-kpi-lbl { font-size: 11.5px; font-weight: 700; color: var(--text-secondary, #4B5563); }
      .smyk1150-kpi-val { font-size: 20px; font-weight: 900; margin-top: 4px; color: var(--text-primary, #18181B); }
      .smyk1150-pill {
        border: 1px solid var(--border-subtle, rgba(24,24,27,0.14)); background: var(--bg-elevated, #FAF8F5);
        color: var(--text-primary, #18181B); border-radius: 999px; padding: 6px 13px;
        font-size: 12px; font-weight: 700; cursor: pointer;
      }
      .smyk1150-pill.active {
        background: linear-gradient(135deg, #6D5DFB, #E0569C); color: #FFFFFF; border-color: transparent;
      }
      .smyk1150-tbl { width: 100%; border-collapse: collapse; font-size: 12.8px; font-variant-numeric: tabular-nums; }
      .smyk1150-tbl th, .smyk1150-tbl td {
        padding: 10px 11px; border-bottom: 1px solid var(--border-subtle, rgba(24,24,27,0.10)); text-align: left;
      }
      .smyk1150-tbl th { background: var(--bg-elevated, #FAF8F5); font-size: 11.5px; font-weight: 800; color: var(--text-secondary, #4B5563); }
      .smyk1150-tag {
        display: inline-flex; align-items: center; gap: 4px; padding: 3px 9px; border-radius: 999px;
        font-size: 11px; font-weight: 800; white-space: nowrap;
      }
      .smyk1150-tag.scale { background: rgba(16, 185, 129, 0.16); color: #059669; }
      .smyk1150-tag.keep { background: rgba(245, 158, 11, 0.18); color: #B45309; }
      .smyk1150-tag.fix { background: rgba(244, 63, 94, 0.15); color: #BE123C; }
      html[data-theme-mode="night"] .smyk1150-tag.scale { color: #34D399; }
      html[data-theme-mode="night"] .smyk1150-tag.keep { color: #FBBF24; }
      html[data-theme-mode="night"] .smyk1150-tag.fix { color: #FDA4AF; }
      .smyk1150-callout {
        margin-top: 6px; padding: 7px 10px; border-radius: 10px; font-size: 11.5px; font-weight: 700;
        background: rgba(245, 158, 11, 0.12); border: 1px solid rgba(245, 158, 11, 0.32); color: var(--text-primary);
      }
      .smyk1150-coach-hero {
        display: flex; flex-wrap: wrap; align-items: center; gap: 20px; padding: 18px;
        background: var(--bg-elevated, #FAF8F5); border: 1px solid var(--border-subtle); border-radius: 16px; margin-bottom: 16px;
      }
      .smyk1150-nudge-card {
        display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;
        background: var(--bg-elevated, #FAF8F5); border: 1px solid var(--border-subtle);
        border-left: 4px solid #10B981; border-radius: 14px; padding: 12px 14px; margin-bottom: 10px;
      }
      .smyk1150-input {
        background: var(--bg-input, #FFFFFF); color: var(--text-primary, #18181B);
        border: 1px solid var(--border-subtle); border-radius: 10px; padding: 7px 10px; font-size: 12.5px; width: 100%;
      }
    `;
    (document.head || document.documentElement).appendChild(st);
  }

  function closeModalV1150() {
    const ov = document.getElementById('smyk1150ModalOverlay');
    if (ov) ov.remove();
  }

  // ---------------------------------------------------------------------------
  // 1. CMD-ONLY DUAL-LAYER P&L & COMMON COST OPTIMIZER + BENCHMARK EDITOR
  // ---------------------------------------------------------------------------
  const CMD_STATE = { tab: 'PNL', allocationMode: 'REVENUE_SHARE', periodMode: 'DEC_MTD_PRORATA', report: null, params: null };

  function mountPnlFullPageContainerV12116() {
    const stage = document.getElementById('smyk700AppleOsStage');
    const oldOv = document.getElementById('smyk1150ModalOverlay');
    if (oldOv) oldOv.remove();
    if (stage) {
      stage.querySelectorAll('.smyk1137-view-panel').forEach((p) => { p.style.display = 'none'; });
      let host = document.getElementById('smyk1150ModalCard');
      if (!host || !stage.contains(host)) {
        stage.innerHTML = '<section class="smyk12116-fullpage-card" id="smyk1150ModalCard" style="background:var(--bg-card,#FCFBF9);border:1px solid var(--border-subtle,#E2DFD9);border-radius:18px;padding:20px 22px;margin-bottom:24px;"><div style="padding:28px;text-align:center;color:var(--text-secondary);font-weight:700;">⏳ Loading Live 27-Hub Branch P&amp;L &amp; Common Cost Optimizer...</div></section>';
        host = document.getElementById('smyk1150ModalCard');
      }
      return host;
    }
    const ov = document.createElement('div');
    ov.id = 'smyk1150ModalOverlay';
    ov.className = 'smyk1150-overlay';
    ov.innerHTML = '<div class="smyk1150-modal" id="smyk1150ModalCard"><div style="padding:28px;text-align:center;">⏳ Loading CMD Dual-Layer Branch P&amp;L...</div></div>';
    document.body.appendChild(ov);
    return document.getElementById('smyk1150ModalCard');
  }

  async function loadAndRenderCmdPnl(allocationMode, periodMode) {
    ensureStylesV1150();
    if (allocationMode) CMD_STATE.allocationMode = allocationMode;
    if (periodMode) CMD_STATE.periodMode = periodMode;
    const card = mountPnlFullPageContainerV12116();

    const auth = getAuthQuery();
    try {
      const [rPnl, rPar] = await Promise.all([
        fetch(`/api/v1150/cmd/dual-pnl?${auth.qs}&allocation_mode=${encodeURIComponent(CMD_STATE.allocationMode)}&period_mode=${encodeURIComponent(CMD_STATE.periodMode)}`, { headers: auth.headers }).then(r => r.json().then(j => ({ status: r.status, body: j }))),
        fetch(`/api/v1150/cmd/benchmark-params?${auth.qs}`, { headers: auth.headers }).then(r => r.json().then(j => ({ status: r.status, body: j })))
      ]);
      if (!card) return;
      if (rPnl.status === 403 || !rPnl.body || !rPnl.body.ok) {
        card.innerHTML = `
          <div class="smyk1150-hdr">
            <h3 style="margin:0;font-size:17px;">🔒 CMD-Only Financial Intelligence</h3>
          </div>
          <p style="color:var(--text-secondary);">Branch Dual-Layer P&amp;L &amp; HQ Common Cost Allocation is strictly restricted to CMD. Open <b>My Growth &amp; Incentives</b> for your personal growth coach.</p>
          <button type="button" class="smyk1150-pill active" onclick="window.openStaffGrowthCoachV1150()">🌟 Open My Growth &amp; Incentives</button>
        `;
        return;
      }
      CMD_STATE.report = rPnl.body.report;
      CMD_STATE.params = rPar.body;
      renderCmdPnlModalBody();
    } catch (e) {
      if (card) card.innerHTML = `<div style="padding:20px;">Error loading Dual-Layer P&amp;L: ${esc(e.message)}</div>`;
    }
  }

  function renderCmdPnlModalBody() {
    const card = document.getElementById('smyk1150ModalCard');
    const rep = CMD_STATE.report;
    const par = CMD_STATE.params || {};
    if (!card || !rep) return;

    const t = rep.totals;
    const cc = rep.common_cost_drilldown;
    const charts = window.SamyakPictorialChartsV1136 || null;
    const isLivePg = rep.data_source === 'LIVE_POSTGRES_LEDGER';
    const liveBadgeText = isLivePg
      ? `🟢 LIVE POSTGRES LEDGER (${esc(rep.month_key)})`
      : `🧪 OFFLINE SIMULATION (${esc(rep.month_key)})`;

    const absMarginPct = t.abs_margin_pct != null ? Math.round(Number(t.abs_margin_pct)) : (t.total_net_collected_revenue > 0 ? Math.round((t.total_absolute_branch_profit / t.total_net_collected_revenue) * 100) : 0);
    const netMarginPct = t.net_margin_pct != null ? Math.round(Number(t.net_margin_pct)) : (t.total_net_collected_revenue > 0 ? Math.round((t.total_net_profit_after_common / t.total_net_collected_revenue) * 100) : 0);
    const sharedMax = Math.max(1, Number(rep.shared_scale_max_inr || 1));
    const sharedScaleBarsHtml = `
      <div style="display:flex;flex-direction:column;gap:8px;margin-top:6px;">
        ${(rep.branches || []).slice(0, 10).map((b) => {
          const revW = Math.min(100, Math.round((b.net_collected_revenue / sharedMax) * 100));
          const dirW = Math.min(100, Math.round((b.direct_branch_expense / sharedMax) * 100));
          const comW = Math.min(100, Math.round((b.allocated_common_cost / sharedMax) * 100));
          return `
            <div style="display:grid;grid-template-columns:160px 1fr;gap:10px;align-items:center;font-size:11.5px;">
              <div style="font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="${esc(b.city_branch_label || b.branch_code)}">${esc(b.city_branch_label || b.branch_code)}${b.is_foco ? ' <span style="font-size:9.5px;color:#6D5DFB;">(FOCO)</span>' : ''}</div>
              <div style="display:flex;flex-direction:column;gap:3px;">
                <div style="display:flex;align-items:center;gap:6px;"><div style="height:8px;width:${Math.max(2, revW)}%;background:#10B981;border-radius:4px;"></div><span style="font-variant-numeric:tabular-nums;font-weight:700;color:#10B981;">Rev ${fmtInr(b.net_collected_revenue)}</span></div>
                <div style="display:flex;align-items:center;gap:6px;"><div style="height:8px;width:${Math.max(2, dirW)}%;background:#DC2626;border-radius:4px;"></div><span style="font-variant-numeric:tabular-nums;color:#DC2626;">Dir ${fmtInr(b.direct_branch_expense)}</span></div>
                <div style="display:flex;align-items:center;gap:6px;"><div style="height:8px;width:${Math.max(2, comW)}%;background:#D97706;border-radius:4px;"></div><span style="font-variant-numeric:tabular-nums;color:#D97706;">HQ ${fmtInr(b.allocated_common_cost)}</span></div>
              </div>
            </div>`;
        }).join('')}
      </div>
    `;

    const chartStripHtml = charts ? `
      <div class="smyk1136-chart-grid" data-v1136-chart-panel="dual-pnl">
        <div class="smyk1136-chart-card" style="grid-column: span 2;">
          <div class="smyk1136-chart-hdr">
            <span>📊 Shared-Scale Rupee Bars (Net Revenue vs Direct Exp vs HQ Common · Max ${fmtInr(sharedMax)})</span>
            <span class="smyk1136-live-badge">${liveBadgeText}</span>
          </div>
          ${sharedScaleBarsHtml}
        </div>
        <div class="smyk1136-chart-card" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;">
          <div class="smyk1136-chart-hdr" style="width:100%;"><span>🎯 Live Margin Rings</span></div>
          <div style="display:flex;gap:14px;flex-wrap:wrap;justify-content:center;">
            ${charts.renderDonutRingSvgV1136({ pct: Math.min(100, Math.abs(absMarginPct)), valueLabel: `${absMarginPct}%`, subLabel: 'Abs Margin', accent: absMarginPct >= 0 ? '#10B981' : '#DC2626', accent2: absMarginPct >= 0 ? '#059669' : '#EF4444', size: 108, title: 'Absolute Branch Margin' })}
            ${charts.renderDonutRingSvgV1136({ pct: Math.min(100, Math.abs(netMarginPct)), valueLabel: `${netMarginPct}%`, subLabel: 'Net Margin', accent: netMarginPct >= 0 ? '#10B981' : '#DC2626', accent2: netMarginPct >= 0 ? '#6D5DFB' : '#F87171', size: 108, title: 'Net Margin After Common' })}
          </div>
        </div>
      </div>
    ` : '';

    const summaryFormulaHtml = (charts && rep.formula_summary)
      ? charts.renderFormulaDrawerHtmlV1136({
          title: 'Transparent P&L Formula & Live PostgreSQL Reconciliation',
          badge: isLivePg ? 'ZERO MOCK DATA' : 'SIMULATION',
          lines: [
            { label: 'Absolute Formula', value: rep.formula_summary.absolute_formula },
            { label: 'Net Formula', value: rep.formula_summary.net_formula },
            { label: 'Month Reconciliation', value: rep.formula_summary.total_formula },
            { label: 'Tables Queried', value: (rep.tables_queried || []).join(', ') || 'financial_ledger_immutable' },
            { label: 'Reconciled At (IST)', value: rep.reconciled_at_ist || '' }
          ],
          txnIds: (rep.branches || []).reduce((acc, b) => acc.concat(b.sample_txn_ids || []), []).slice(0, 6)
        })
      : '';

    const pnlHtml = `
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px;">
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
          <span style="font-size:12px;color:var(--text-secondary);font-weight:800;">Window:</span>
          <button type="button" class="smyk1150-pill ${CMD_STATE.periodMode !== 'COMPLETED_MONTH' ? 'active' : ''}" onclick="window.openCmdDualLayerPnlV1150('${rep.allocation_mode}','DEC_MTD_PRORATA')">📅 Dec MTD (Pro-Rata Expenses)</button>
          <button type="button" class="smyk1150-pill ${CMD_STATE.periodMode === 'COMPLETED_MONTH' ? 'active' : ''}" onclick="window.openCmdDualLayerPnlV1150('${rep.allocation_mode}','COMPLETED_MONTH')">🗓️ Completed Month</button>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
          <span style="font-size:12px;color:var(--text-secondary);font-weight:800;">HQ Split:</span>
          ${['REVENUE_SHARE', 'HEADCOUNT', 'EQUAL'].map(m => `
            <button type="button" class="smyk1150-pill ${rep.allocation_mode === m ? 'active' : ''}" onclick="window.openCmdDualLayerPnlV1150('${m}','${CMD_STATE.periodMode}')">${m.replace('_', ' ')}</button>
          `).join('')}
        </div>
      </div>

      <div class="smyk1150-kpi-grid">
        <div class="smyk1150-kpi"><div class="smyk1150-kpi-lbl">Net Collected Revenue (27 Hubs)</div><div class="smyk1150-kpi-val" style="color:#6D5DFB;">${fmtInr(t.total_net_collected_revenue)}</div></div>
        <div class="smyk1150-kpi"><div class="smyk1150-kpi-lbl">Direct Branch Expenses</div><div class="smyk1150-kpi-val">${fmtInr(t.total_direct_branch_expense)}</div></div>
        <div class="smyk1150-kpi"><div class="smyk1150-kpi-lbl">Absolute Branch Profit</div><div class="smyk1150-kpi-val" style="color:${t.total_absolute_branch_profit >= 0 ? '#10B981' : '#DC2626'};">${t.total_absolute_branch_profit >= 0 ? '+' : ''}${fmtInr(t.total_absolute_branch_profit)}</div></div>
        <div class="smyk1150-kpi"><div class="smyk1150-kpi-lbl">HQ Common Cost Pool</div><div class="smyk1150-kpi-val" style="color:#D97706;">${fmtInr(t.total_allocated_common_cost)}</div></div>
        <div class="smyk1150-kpi"><div class="smyk1150-kpi-lbl">Net Profit After Common</div><div class="smyk1150-kpi-val" style="color:${t.total_net_profit_after_common >= 0 ? '#10B981' : '#DC2626'};">${t.total_net_profit_after_common >= 0 ? '+' : ''}${fmtInr(t.total_net_profit_after_common)}</div></div>
      </div>

      ${chartStripHtml}
      <div style="margin-bottom:14px;">${summaryFormulaHtml}</div>

      <div style="overflow-x:auto;border:1px solid var(--border-subtle);border-radius:14px;margin-bottom:18px;">
        <table class="smyk1150-tbl">
          <thead>
            <tr>
              <th>Brand-Owned Branch</th>
              <th>Net Revenue</th>
              <th>Direct Expense</th>
              <th>Absolute Profit</th>
              <th>Allocated HQ Common</th>
              <th>Net After Common</th>
              <th>Strategic Decision Tag &amp; Trace</th>
            </tr>
          </thead>
          <tbody>
            ${rep.branches.map(b => {
              const cls = b.tag === 'SCALE_WINNER' ? 'scale' : (b.tag === 'KEEP_BRANCH_CUT_COMMON_COST' ? 'keep' : 'fix');
              const fb = b.formula_breakdown || null;
              return `
                <tr>
                  <td>
                    <strong>${esc(b.city_branch_label || b.branch_code)}</strong>${b.is_foco ? ' <span style="font-size:10px;background:rgba(109,93,251,0.12);color:#6D5DFB;padding:1px 6px;border-radius:999px;font-weight:800;">FOCO</span>' : ''}
                    <div style="font-size:11px;color:var(--text-secondary);">Staff: ${b.headcount} · Share: ${b.allocation_share_pct}% · Txns: ${b.ledger_txn_count || 0}</div>
                  </td>
                  <td>${fmtInr(b.net_collected_revenue)}</td>
                  <td>${fmtInr(b.direct_branch_expense)}</td>
                  <td style="font-weight:800;color:${b.absolute_branch_profit >= 0 ? '#10B981' : '#DC2626'};">${b.absolute_branch_profit >= 0 ? '+' : ''}${fmtInr(b.absolute_branch_profit)}</td>
                  <td>${fmtInr(b.allocated_common_cost)}</td>
                  <td style="font-weight:800;color:${b.net_profit_after_common >= 0 ? '#10B981' : '#DC2626'};">${b.net_profit_after_common >= 0 ? '+' : ''}${fmtInr(b.net_profit_after_common)}</td>
                  <td>
                    <span class="smyk1150-tag ${cls}">${esc(b.tag)}</span>
                    ${b.closure_warning ? `<div class="smyk1150-callout">⚠️ ${esc(b.closure_warning)}</div>` : ''}
                    ${fb ? `
                      <details class="smyk1136-inline-formula">
                        <summary>🧮 Formula Breakdown</summary>
                        <div class="smyk1136-inline-formula-body">
                          <div><b>Abs:</b> ${esc(fb.absolute_formula)}</div>
                          <div><b>Net:</b> ${esc(fb.net_formula)}</div>
                          ${(fb.sample_txn_ids && fb.sample_txn_ids.length) ? `<div><b>Txns:</b> ${fb.sample_txn_ids.map(x => `<code>${esc(x)}</code>`).join(' ')}</div>` : ''}
                        </div>
                      </details>
                    ` : ''}
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>

      <h4 style="margin:0 0 10px;font-size:14.5px;">🔎 Itemized HQ Common Cost Drilldown (MoM Delta: ${cc.mom_delta_inr >= 0 ? '+' : ''}${fmtInr(cc.mom_delta_inr)} / ${cc.mom_delta_pct}%)</h4>
      <div class="smyk1150-kpi-grid">
        ${cc.categories.map(c => `
          <div class="smyk1150-kpi">
            <div class="smyk1150-kpi-lbl">${esc(c.label)}</div>
            <div class="smyk1150-kpi-val" style="font-size:17px;">${fmtInr(c.amount_inr)}</div>
            <div style="font-size:11.5px;margin-top:4px;font-weight:700;color:${c.mom_delta_inr > 0 ? '#D97706' : '#10B981'};">
              MoM: ${c.mom_delta_inr >= 0 ? '+' : ''}${fmtInr(c.mom_delta_inr)} (${c.mom_delta_pct}%)
            </div>
            <div style="font-size:11px;color:var(--text-secondary);margin-top:5px;">💡 ${esc(c.optimization_tip)}</div>
          </div>
        `).join('')}
      </div>
    `;

    const w = par.benchmark_weights_json || { self_growth_pct: 30, target_attainment_pct: 35, per_counselor_productivity: 20, collection_quality_pct: 15 };
    const slabs = (par.incentive_slabs_json && par.incentive_slabs_json.slabs) || [];
    const editorHtml = `
      <div class="smyk1150-kpi" style="margin-bottom:14px;">
        <h4 style="margin:0 0 10px;font-size:14px;">🎛️ Tunable Staff Benchmark Weights (Stored in portal_rules_registry · Must Sum to 100%)</h4>
        <div class="smyk1150-kpi-grid" style="margin-bottom:8px;">
          <div><label class="smyk1150-kpi-lbl">Self Growth %</label><input id="smyk1150W1" type="number" class="smyk1150-input" value="${w.self_growth_pct}" /></div>
          <div><label class="smyk1150-kpi-lbl">Target Attainment %</label><input id="smyk1150W2" type="number" class="smyk1150-input" value="${w.target_attainment_pct}" /></div>
          <div><label class="smyk1150-kpi-lbl">Per-Counselor Productivity %</label><input id="smyk1150W3" type="number" class="smyk1150-input" value="${w.per_counselor_productivity}" /></div>
          <div><label class="smyk1150-kpi-lbl">Collection Quality %</label><input id="smyk1150W4" type="number" class="smyk1150-input" value="${w.collection_quality_pct}" /></div>
        </div>
        <div style="margin-top:10px;">
          <label class="smyk1150-kpi-lbl">Default Common Cost Allocation Mode</label>
          <select id="smyk1150AllocModeSel" class="smyk1150-input" style="max-width:260px;margin-top:4px;">
            ${['REVENUE_SHARE', 'HEADCOUNT', 'EQUAL'].map(m => `<option value="${m}" ${(par.common_cost_allocation_mode && par.common_cost_allocation_mode.mode) === m ? 'selected' : ''}>${m}</option>`).join('')}
          </select>
        </div>
        <div style="margin-top:10px;">
          <label class="smyk1150-kpi-lbl">Audit Change Reason (Mandatory)</label>
          <input id="smyk1150ReasonIn" type="text" class="smyk1150-input" placeholder="e.g. Q1 incentive calibration for growth focus" style="margin-top:4px;" />
        </div>
        <div style="margin-top:12px;display:flex;gap:8px;align-items:center;">
          <button type="button" class="smyk1150-pill active" onclick="window.saveBenchmarkParamsV1150()">💾 Save Tunable Parameters to Rules Registry</button>
          <span id="smyk1150SaveStatus" style="font-size:12px;font-weight:700;color:var(--text-secondary);"></span>
        </div>
      </div>
      <div class="smyk1150-kpi">
        <h4 style="margin:0 0 8px;font-size:14px;">🏆 Active Incentive Slabs (Bronze / Silver / Gold / Platinum)</h4>
        <div class="smyk1150-kpi-grid" style="margin-bottom:0;">
          ${slabs.map(s => `<div class="smyk1150-kpi" style="background:var(--bg-card);"><div style="font-weight:800;">${esc(s.label)}</div><div style="font-size:12px;color:var(--text-secondary);margin-top:3px;">Threshold: ${fmtInr(s.minCollectionInr)}</div><div style="font-weight:900;color:#10B981;margin-top:4px;">+${fmtInr(s.bonusInr)} Bonus</div></div>`).join('')}
        </div>
      </div>
    `;

    card.innerHTML = `
      <div class="smyk1150-hdr">
        <div>
          <div style="font-size:11px;font-weight:800;color:#6D5DFB;text-transform:uppercase;letter-spacing:0.04em;">CMD Command · Dual-Layer Branch Economics</div>
          <h3 style="margin:2px 0 0;font-size:18px;font-weight:900;">📊 Branch P&amp;L &amp; Common Cost Optimizer</h3>
        </div>
        <div style="display:flex;gap:6px;align-items:center;">
          <button type="button" class="smyk1150-pill ${CMD_STATE.tab === 'PNL' ? 'active' : ''}" onclick="window.__setV1150CmdTab('PNL')">Dual-Layer P&amp;L</button>
          <button type="button" class="smyk1150-pill ${CMD_STATE.tab === 'PARAMS' ? 'active' : ''}" onclick="window.__setV1150CmdTab('PARAMS')">🎛️ Tunable Benchmarks</button>
        </div>
      </div>
      ${CMD_STATE.tab === 'PNL' ? pnlHtml : editorHtml}
    `;
  }

  window.__setV1150CmdTab = function (t) {
    CMD_STATE.tab = t;
    renderCmdPnlModalBody();
  };

  window.saveBenchmarkParamsV1150 = async function () {
    const auth = getAuthQuery();
    const stEl = document.getElementById('smyk1150SaveStatus');
    const payload = {
      email: auth.email,
      realEmail: auth.realEmail,
      change_reason: (document.getElementById('smyk1150ReasonIn') || {}).value || '',
      benchmark_weights_json: {
        self_growth_pct: Number((document.getElementById('smyk1150W1') || {}).value || 0),
        target_attainment_pct: Number((document.getElementById('smyk1150W2') || {}).value || 0),
        per_counselor_productivity: Number((document.getElementById('smyk1150W3') || {}).value || 0),
        collection_quality_pct: Number((document.getElementById('smyk1150W4') || {}).value || 0)
      },
      common_cost_allocation_mode: (document.getElementById('smyk1150AllocModeSel') || {}).value || 'REVENUE_SHARE'
    };
    try {
      const r = await fetch('/api/v1150/cmd/benchmark-params', {
        method: 'POST',
        headers: auth.headers,
        body: JSON.stringify(payload)
      });
      const j = await r.json();
      if (!r.ok || !j.ok) {
        if (stEl) stEl.textContent = '⚠️ ' + (j.error || 'Could not save');
        return;
      }
      CMD_STATE.params = j;
      if (stEl) stEl.textContent = '✅ Saved & synced to portal_rules_registry!';
    } catch (e) {
      if (stEl) stEl.textContent = '⚠️ ' + e.message;
    }
  };

  window.openCmdDualLayerPnlV1150 = function (allocMode, periodMode) {
    CMD_STATE.tab = 'PNL';
    return loadAndRenderCmdPnl(allocMode || CMD_STATE.allocationMode, periodMode || CMD_STATE.periodMode);
  };

  // ---------------------------------------------------------------------------
  // 2. ENCOURAGING STAFF PERFORMANCE & INCENTIVE COACH (My Growth & Incentives)
  // ---------------------------------------------------------------------------
  window.openStaffGrowthCoachV1150 = async function () {
    ensureStylesV1150();
    let ov = document.getElementById('smyk1150ModalOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'smyk1150ModalOverlay';
      ov.className = 'smyk1150-overlay';
      ov.onclick = (e) => { if (e.target === ov) closeModalV1150(); };
      ov.innerHTML = '<div class="smyk1150-modal" id="smyk1150ModalCard"><div style="padding:28px;text-align:center;color:var(--text-secondary);font-weight:700;">🌟 Loading My Growth &amp; Incentives Coach...</div></div>';
      document.body.appendChild(ov);
    }

    const auth = getAuthQuery();
    try {
      const r = await fetch(`/api/v1150/staff/growth-coach?${auth.qs}`, { headers: auth.headers });
      const j = await r.json();
      const card = document.getElementById('smyk1150ModalCard');
      if (!card) return;
      if (!r.ok || !j.ok || !j.coach) {
        card.innerHTML = `<div class="smyk1150-hdr"><h3 style="margin:0;">🌟 My Growth &amp; Incentives</h3><button type="button" class="smyk1150-pill" onclick="document.getElementById('smyk1150ModalOverlay').remove()">✕ Close</button></div><p style="color:var(--text-secondary);">${esc((j && j.error) || 'Please sign in to view your growth milestones.')}</p>`;
        return;
      }
      const c = j.coach;
      const tr = c.tier_ring;
      const charts = window.SamyakPictorialChartsV1136 || null;
      const ringSvg = charts
        ? charts.renderDonutRingSvgV1136({
            pct: tr.progress_pct,
            valueLabel: `${tr.progress_pct}%`,
            subLabel: tr.current_tier_label,
            accent: '#10B981',
            accent2: '#6D5DFB',
            size: 120,
            title: `${tr.current_tier_label} ${tr.progress_pct}%`
          })
        : '';
      const pillarSparkSvg = charts
        ? charts.renderAreaSparklineSvgV1136({
            title: 'Your Growth Pillars Trend',
            points: (c.growth_score.pillars || []).map(p => Number(p.score || 0)),
            labels: (c.growth_score.pillars || []).map(p => String(p.label || '').split(' ')[0]),
            accent: '#6D5DFB',
            accent2: '#10B981',
            unitSuffix: '/100',
            height: 108
          })
        : '';
      const coachFormulaHtml = (charts && c.formula_breakdown)
        ? charts.renderFormulaDrawerHtmlV1136({
            title: 'Transparent Collection & Benchmark Formula',
            badge: c.data_source === 'LIVE_POSTGRES_LEDGER' ? 'LIVE PG LEDGER' : 'SIMULATION',
            lines: [
              { label: 'Collection Formula', value: c.formula_breakdown.collection_formula },
              { label: 'Weighted Benchmark Score', value: c.formula_breakdown.score_formula }
            ],
            txnIds: c.formula_breakdown.sample_txn_ids || []
          })
        : '';

      card.innerHTML = `
        <div class="smyk1150-hdr">
          <div>
            <div style="font-size:11px;font-weight:800;color:#10B981;text-transform:uppercase;letter-spacing:0.04em;">Personal Growth &amp; Milestone Coach</div>
            <h3 style="margin:2px 0 0;font-size:18px;font-weight:900;">🌟 My Growth &amp; Incentives · ${esc(c.staff_name)}</h3>
          </div>
          <button type="button" class="smyk1150-pill" onclick="document.getElementById('smyk1150ModalOverlay').remove()">✕ Close</button>
        </div>

        <div class="smyk1150-coach-hero" data-v1136-chart-panel="staff-coach">
          <div style="flex-shrink:0;">${ringSvg}</div>
          <div style="flex:1;min-width:220px;">
            <span class="smyk1150-tag scale">✨ ${esc(c.growth_score.encouragement_badge)} · Score ${c.growth_score.overall_score}/100</span>
            <div style="font-size:18px;font-weight:900;margin-top:8px;color:var(--text-primary);">${esc(tr.milestone_headline)}</div>
            <div style="font-size:12.5px;color:var(--text-secondary);margin-top:4px;">
              This Month Collected: <strong>${fmtInr(c.collected_inr)}</strong> · Earned Tier Bonus So Far: <strong style="color:#10B981;">+${fmtInr(tr.current_incentive_inr)}</strong> · Branch: ${esc(c.branch_code)}
            </div>
          </div>
        </div>

        <div style="margin-bottom:14px;">${coachFormulaHtml}</div>

        ${pillarSparkSvg ? `<div class="smyk1136-chart-card" style="margin-bottom:14px;"><div class="smyk1136-chart-hdr"><span>📈 4-Pillar Benchmark Profile</span></div>${pillarSparkSvg}</div>` : ''}

        <h4 style="margin:0 0 10px;font-size:14px;">🚀 3 Constructive Action Nudges To Unlock Your Next Milestone</h4>
        <div style="margin-bottom:16px;">
          ${c.constructive_nudges.map(n => `
            <div class="smyk1150-nudge-card">
              <div>
                <div style="font-weight:800;font-size:13.5px;color:var(--text-primary);">${n.icon} ${esc(n.title)}</div>
                <div style="font-size:12px;color:var(--text-secondary);margin-top:3px;">${esc(n.detail)}</div>
              </div>
              <button type="button" class="smyk1150-pill active" style="flex-shrink:0;" onclick="document.getElementById('smyk1150ModalOverlay').remove();if(window.navV700)window.navV700('${esc(n.jumpTab)}');">${esc(n.ctaLabel)} →</button>
            </div>
          `).join('')}
        </div>

        <h4 style="margin:0 0 10px;font-size:14px;">📈 Your Growth Pillars</h4>
        <div class="smyk1150-kpi-grid" style="margin-bottom:0;">
          ${c.growth_score.pillars.map(p => `
            <div class="smyk1150-kpi">
              <div class="smyk1150-kpi-lbl">${esc(p.label)} (${p.weight_pct}% weight)</div>
              <div class="smyk1150-kpi-val" style="color:#6D5DFB;">${p.score}<span style="font-size:12px;color:var(--text-secondary);"> / 100</span></div>
            </div>
          `).join('')}
        </div>
      `;
    } catch (e) {
      const card = document.getElementById('smyk1150ModalCard');
      if (card) card.innerHTML = `<div style="padding:20px;">Unable to load Growth Coach: ${esc(e.message)}</div>`;
    }
  };
})();
