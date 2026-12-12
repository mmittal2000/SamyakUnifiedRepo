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
  const CMD_STATE = { tab: 'PNL', allocationMode: 'REVENUE_SHARE', report: null, params: null };

  async function loadAndRenderCmdPnl(allocationMode) {
    ensureStylesV1150();
    if (allocationMode) CMD_STATE.allocationMode = allocationMode;
    let ov = document.getElementById('smyk1150ModalOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'smyk1150ModalOverlay';
      ov.className = 'smyk1150-overlay';
      ov.onclick = (e) => { if (e.target === ov) closeModalV1150(); };
      ov.innerHTML = '<div class="smyk1150-modal" id="smyk1150ModalCard"><div style="padding:28px;text-align:center;color:var(--text-secondary);font-weight:700;">⏳ Loading CMD Dual-Layer Branch P&amp;L...</div></div>';
      document.body.appendChild(ov);
    }

    const auth = getAuthQuery();
    try {
      const [rPnl, rPar] = await Promise.all([
        fetch(`/api/v1150/cmd/dual-pnl?${auth.qs}&allocation_mode=${encodeURIComponent(CMD_STATE.allocationMode)}`, { headers: auth.headers }).then(r => r.json().then(j => ({ status: r.status, body: j }))),
        fetch(`/api/v1150/cmd/benchmark-params?${auth.qs}`, { headers: auth.headers }).then(r => r.json().then(j => ({ status: r.status, body: j })))
      ]);
      const card = document.getElementById('smyk1150ModalCard');
      if (!card) return;
      if (rPnl.status === 403 || !rPnl.body || !rPnl.body.ok) {
        card.innerHTML = `
          <div class="smyk1150-hdr">
            <h3 style="margin:0;font-size:17px;">🔒 CMD-Only Financial Intelligence</h3>
            <button type="button" class="smyk1150-pill" onclick="document.getElementById('smyk1150ModalOverlay').remove()">✕ Close</button>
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
      const card = document.getElementById('smyk1150ModalCard');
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

    const pnlHtml = `
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px;">
        <div style="font-size:12.5px;color:var(--text-secondary);font-weight:700;">
          HQ Common Cost Allocation Mode:
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          ${['REVENUE_SHARE', 'HEADCOUNT', 'EQUAL'].map(m => `
            <button type="button" class="smyk1150-pill ${rep.allocation_mode === m ? 'active' : ''}" onclick="window.openCmdDualLayerPnlV1150('${m}')">${m.replace('_', ' ')}</button>
          `).join('')}
        </div>
      </div>

      <div class="smyk1150-kpi-grid">
        <div class="smyk1150-kpi"><div class="smyk1150-kpi-lbl">Net Collected Revenue</div><div class="smyk1150-kpi-val" style="color:#6D5DFB;">${fmtInr(t.total_net_collected_revenue)}</div></div>
        <div class="smyk1150-kpi"><div class="smyk1150-kpi-lbl">Direct Branch Expenses</div><div class="smyk1150-kpi-val">${fmtInr(t.total_direct_branch_expense)}</div></div>
        <div class="smyk1150-kpi"><div class="smyk1150-kpi-lbl">Absolute Branch Profit</div><div class="smyk1150-kpi-val" style="color:#10B981;">${fmtInr(t.total_absolute_branch_profit)}</div></div>
        <div class="smyk1150-kpi"><div class="smyk1150-kpi-lbl">HQ Common Cost Pool</div><div class="smyk1150-kpi-val" style="color:#D97706;">${fmtInr(t.total_allocated_common_cost)}</div></div>
        <div class="smyk1150-kpi"><div class="smyk1150-kpi-lbl">Net Profit After Common</div><div class="smyk1150-kpi-val" style="color:${t.total_net_profit_after_common >= 0 ? '#10B981' : '#E0569C'};">${fmtInr(t.total_net_profit_after_common)}</div></div>
      </div>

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
              <th>Strategic Decision Tag</th>
            </tr>
          </thead>
          <tbody>
            ${rep.branches.map(b => {
              const cls = b.tag === 'SCALE_WINNER' ? 'scale' : (b.tag === 'KEEP_BRANCH_CUT_COMMON_COST' ? 'keep' : 'fix');
              return `
                <tr>
                  <td><strong>${esc(b.branch_code)}</strong><div style="font-size:11px;color:var(--text-secondary);">Staff: ${b.headcount} · Share: ${b.allocation_share_pct}%</div></td>
                  <td>${fmtInr(b.net_collected_revenue)}</td>
                  <td>${fmtInr(b.direct_branch_expense)}</td>
                  <td style="font-weight:800;color:${b.absolute_branch_profit > 0 ? '#10B981' : '#E0569C'};">${b.absolute_branch_profit > 0 ? '+' : ''}${fmtInr(b.absolute_branch_profit)}</td>
                  <td>${fmtInr(b.allocated_common_cost)}</td>
                  <td style="font-weight:800;color:${b.net_profit_after_common > 0 ? '#10B981' : '#D97706'};">${b.net_profit_after_common > 0 ? '+' : ''}${fmtInr(b.net_profit_after_common)}</td>
                  <td>
                    <span class="smyk1150-tag ${cls}">${esc(b.tag)}</span>
                    ${b.closure_warning ? `<div class="smyk1150-callout">⚠️ ${esc(b.closure_warning)}</div>` : ''}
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
          <button type="button" class="smyk1150-pill" onclick="document.getElementById('smyk1150ModalOverlay').remove()">✕ Close</button>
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

  window.openCmdDualLayerPnlV1150 = function (allocMode) {
    CMD_STATE.tab = 'PNL';
    return loadAndRenderCmdPnl(allocMode || CMD_STATE.allocationMode);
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
      const rCirc = 46;
      const circ = 2 * Math.PI * rCirc;
      const offset = circ - (Math.max(0, Math.min(100, tr.progress_pct)) / 100) * circ;

      card.innerHTML = `
        <div class="smyk1150-hdr">
          <div>
            <div style="font-size:11px;font-weight:800;color:#10B981;text-transform:uppercase;letter-spacing:0.04em;">Personal Growth &amp; Milestone Coach</div>
            <h3 style="margin:2px 0 0;font-size:18px;font-weight:900;">🌟 My Growth &amp; Incentives · ${esc(c.staff_name)}</h3>
          </div>
          <button type="button" class="smyk1150-pill" onclick="document.getElementById('smyk1150ModalOverlay').remove()">✕ Close</button>
        </div>

        <div class="smyk1150-coach-hero">
          <div style="position:relative;width:116px;height:116px;flex-shrink:0;">
            <svg viewBox="0 0 116 116" width="116" height="116">
              <circle cx="58" cy="58" r="${rCirc}" fill="none" stroke="var(--border-subtle)" stroke-width="10"/>
              <circle cx="58" cy="58" r="${rCirc}" fill="none" stroke="url(#smyk1150RingGrad)" stroke-width="10" stroke-linecap="round"
                stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}" transform="rotate(-90 58 58)"/>
              <defs>
                <linearGradient id="smyk1150RingGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="#10B981"/><stop offset="100%" stop-color="#6D5DFB"/>
                </linearGradient>
              </defs>
            </svg>
            <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;">
              <div style="font-size:20px;font-weight:900;color:var(--text-primary);">${tr.progress_pct}%</div>
              <div style="font-size:10.5px;font-weight:800;color:#10B981;">${esc(tr.current_tier_label)}</div>
            </div>
          </div>

          <div style="flex:1;min-width:220px;">
            <span class="smyk1150-tag scale">✨ ${esc(c.growth_score.encouragement_badge)} · Score ${c.growth_score.overall_score}/100</span>
            <div style="font-size:18px;font-weight:900;margin-top:8px;color:var(--text-primary);">${esc(tr.milestone_headline)}</div>
            <div style="font-size:12.5px;color:var(--text-secondary);margin-top:4px;">
              This Month Collected: <strong>${fmtInr(c.collected_inr)}</strong> · Earned Tier Bonus So Far: <strong style="color:#10B981;">+${fmtInr(tr.current_incentive_inr)}</strong> · Branch: ${esc(c.branch_code)}
            </div>
          </div>
        </div>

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
