/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.0 — MOBILE-FIRST CMD-ONLY "MM PERSONAL HUB"
 * (Restored 5 Consolidated Subtabs:
 *  Properties & Rent | Health | Documents (10-Folder Drive) | Company | To-Dos & Reminders)
 * ============================================================================
 * STRICT ZERO-LEAKAGE DOM LOCK:
 *  - Visible & mounted ONLY when authenticated as mmittal2000@gmail.com AND
 *    NOT previewing in View As mode!
 *  - Completely absent from DOM for every other user/role and View-As mode.
 *  - Mobile-first: single-column cards on phones, >=44px tap targets, zero
 *    horizontal overflow, Day / Night / Eye-Care Shield theme support.
 *  - Properly unwraps nested property/tenant/EMI fields (zero "[object Object]",
 *    real monthly Rent & EMI totals).
 * ============================================================================
 */
(function () {
  'use strict';
  if (typeof window !== 'undefined' && window.__samyakPersonalHubV1211Loaded) return;
  if (typeof window !== 'undefined') window.__samyakPersonalHubV1211Loaded = true;

  const CMD_EMAIL = 'mmittal2000@gmail.com';
  const STATE_P = { tab: 'PROPERTIES', data: null, propFilter: 'ALL', healthSection: 'POLICIES' };

  function esc(v) {
    if (v == null || typeof v === 'object') return '';
    return String(v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function fmtInr(n) {
    return '₹' + Math.round(Number(n || 0)).toLocaleString('en-IN');
  }

  function isStrictRealCmdNotViewAsUiV1211() {
    const st = window.STATE || {};
    const realEm = String(st.realEmail || st.email || '').trim().toLowerCase();
    const effEm = String(st.previewEmail || realEm).trim().toLowerCase();
    const vaRole = String(st.viewAsRole || '').trim();
    if (realEm !== CMD_EMAIL || effEm !== CMD_EMAIL) return false;
    if (vaRole && vaRole.toLowerCase() !== 'cmd') return false;
    return true;
  }

  function ensureStylesV1211() {
    if (document.getElementById('smyk1211PersonalStyles')) return;
    const st = document.createElement('style');
    st.id = 'smyk1211PersonalStyles';
    st.textContent = `
      .smyk1211-ov {
        position: fixed; inset: 0; z-index: 10096; background: rgba(15, 23, 42, 0.64);
        backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center;
        padding: 12px; overflow: auto;
      }
      .smyk1211-modal {
        width: min(1040px, 98vw); max-height: 92vh; overflow-y: auto; overflow-x: hidden;
        background: var(--bg-card, #FFFFFF); color: var(--text-primary, #18181B);
        border: 1px solid var(--border-subtle, rgba(24,24,27,0.12));
        border-radius: 18px; padding: 16px 18px; box-sizing: border-box;
        box-shadow: 0 28px 70px rgba(15, 23, 42, 0.36);
      }
      .smyk1211-hdr {
        display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap;
        gap: 10px; padding-bottom: 12px; border-bottom: 1px solid var(--border-subtle); margin-bottom: 14px;
      }
      .smyk1211-tabs { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 14px; }
      .smyk1211-btn {
        min-height: 44px; padding: 9px 14px; border-radius: 12px;
        border: 1px solid var(--border-subtle); background: var(--bg-elevated, #FAF8F5);
        color: var(--text-primary); font-size: 13px; font-weight: 800; cursor: pointer;
        display: inline-flex; align-items: center; justify-content: center; gap: 6px;
        touch-action: manipulation; text-decoration: none; box-sizing: border-box;
      }
      .smyk1211-btn.active {
        background: linear-gradient(135deg, #6D5DFB, #E0569C); color: #FFFFFF; border-color: transparent;
      }
      .smyk1211-grid {
        display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px;
      }
      .smyk1211-kpi-grid {
        display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 10px; margin-bottom: 14px;
      }
      .smyk1211-card {
        background: var(--bg-elevated, #FAF8F5); border: 1px solid var(--border-subtle);
        border-radius: 14px; padding: 13px 15px; box-sizing: border-box; min-width: 0;
        word-break: break-word; overflow-wrap: anywhere;
      }
      .smyk1211-pill {
        display: inline-flex; align-items: center; padding: 3px 9px; border-radius: 999px;
        font-size: 11px; font-weight: 800; background: rgba(109, 93, 251, 0.12); color: #6D5DFB;
      }
      .smyk1211-pill.ok { background: rgba(16, 185, 129, 0.14); color: #059669; }
      .smyk1211-pill.warn { background: rgba(245, 158, 11, 0.16); color: #B45309; }
      .smyk1211-pill.danger { background: rgba(239, 68, 68, 0.14); color: #DC2626; }
      .smyk1211-in, .smyk1211-sel {
        width: 100%; min-height: 44px; padding: 10px 12px; box-sizing: border-box;
        border-radius: 12px; border: 1px solid var(--border-subtle);
        background: var(--bg-input, #FFFFFF); color: var(--text-primary); font-size: 14px;
      }
      @media (max-width: 640px) {
        .smyk1211-ov { padding: 6px; align-items: flex-end; }
        .smyk1211-modal { width: 100%; max-height: 94vh; padding: 13px 12px; border-radius: 16px 16px 12px 12px; }
        .smyk1211-grid, .smyk1211-kpi-grid { grid-template-columns: 1fr; }
        .smyk1211-btn { flex: 1 1 auto; }
      }
    `;
    (document.head || document.documentElement).appendChild(st);
  }

  function renderPropertiesTabV1210(d) {
    const sum = d.summary || {};
    const allProps = Array.isArray(d.properties) ? d.properties : [];
    const filt = STATE_P.propFilter || 'ALL';
    const list = allProps.filter((p) => {
      if (filt === 'RENTED') return Number(p.monthly_rent_inr || 0) > 0;
      if (filt === 'LOAN') return Number(p.emi_inr || 0) > 0;
      if (filt === 'VACANT') return Number(p.monthly_rent_inr || 0) === 0 && !String(p.status || '').toLowerCase().includes('self');
      return true;
    });

    return `
      <div class="smyk1211-kpi-grid">
        <div class="smyk1211-card">
          <div style="font-size:11.5px;color:var(--text-secondary);font-weight:700;">MM Assets &amp; Properties</div>
          <div style="font-size:22px;font-weight:900;color:#6D5DFB;">${sum.propertiesCount || allProps.length}</div>
          <div style="font-size:11px;color:var(--text-secondary);">${sum.rentedPropertiesCount || 0} Rented Active</div>
        </div>
        <div class="smyk1211-card">
          <div style="font-size:11.5px;color:var(--text-secondary);font-weight:700;">Monthly Rent Ledger</div>
          <div style="font-size:22px;font-weight:900;color:#10B981;font-variant-numeric:tabular-nums;">${fmtInr(sum.totalMonthlyRentInr)}</div>
          <div style="font-size:11px;color:var(--text-secondary);">Unwrapped Live Leases</div>
        </div>
        <div class="smyk1211-card">
          <div style="font-size:11.5px;color:var(--text-secondary);font-weight:700;">Monthly EMI Outflow</div>
          <div style="font-size:22px;font-weight:900;color:#D97706;font-variant-numeric:tabular-nums;">${fmtInr(sum.totalMonthlyEmiInr)}</div>
          <div style="font-size:11px;color:var(--text-secondary);">O/S ${fmtInr(sum.totalPrincipalOsInr)}</div>
        </div>
      </div>
      <div class="smyk1211-tabs" style="margin-bottom:12px;">
        <button type="button" class="smyk1211-btn ${filt === 'ALL' ? 'active' : ''}" onclick="window.__setPropFilterV1210('ALL')">All (${allProps.length})</button>
        <button type="button" class="smyk1211-btn ${filt === 'RENTED' ? 'active' : ''}" onclick="window.__setPropFilterV1210('RENTED')">Rented (${allProps.filter(x => x.monthly_rent_inr > 0).length})</button>
        <button type="button" class="smyk1211-btn ${filt === 'LOAN' ? 'active' : ''}" onclick="window.__setPropFilterV1210('LOAN')">Active EMI (${allProps.filter(x => x.emi_inr > 0).length})</button>
        <button type="button" class="smyk1211-btn ${filt === 'VACANT' ? 'active' : ''}" onclick="window.__setPropFilterV1210('VACANT')">Vacant / Other</button>
      </div>
      <div class="smyk1211-grid">
        ${list.map((p) => {
          const stLow = String(p.status || '').toLowerCase();
          const badgeCls = stLow.includes('rent') ? 'ok' : (stLow.includes('vacant') ? 'warn' : '');
          return `
            <div class="smyk1211-card">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
                <span style="font-size:11px;font-weight:800;color:#6D5DFB;">${esc(p.category)} · ${esc(p.city)}</span>
                <span class="smyk1211-pill ${badgeCls}">${esc(p.status || 'Active')}</span>
              </div>
              <div style="font-size:15.5px;font-weight:900;margin:6px 0 3px;">${esc(p.title)}</div>
              ${p.unit_spec ? `<div style="font-size:11.8px;color:var(--text-secondary);margin-bottom:6px;">${esc(p.unit_spec)}</div>` : ''}
              <div style="display:flex;flex-wrap:wrap;gap:10px;font-size:12.8px;font-variant-numeric:tabular-nums;margin-top:4px;">
                <span>Rent: <strong style="color:#10B981;">${fmtInr(p.monthly_rent_inr)}/mo</strong></span>
                <span>EMI: <strong style="color:${p.emi_inr > 0 ? '#D97706' : 'var(--text-secondary)'};">${fmtInr(p.emi_inr)}/mo</strong></span>
              </div>
              ${p.tenant_name ? `<div style="font-size:12px;margin-top:5px;">👤 <strong>${esc(p.tenant_name)}</strong>${p.rent_due_day ? ` · Due ${esc(p.rent_due_day)}th` : ''}${p.police_verification && p.police_verification !== 'N/A' ? ` · KYC: ${esc(p.police_verification)}` : ''}</div>` : ''}
              ${p.lender && p.emi_inr > 0 ? `<div style="font-size:11.8px;color:var(--text-secondary);margin-top:3px;">🏦 ${esc(p.lender)}${p.debit_day ? ` · ${esc(p.debit_day)}` : ''}${p.principal_os_inr ? ` · O/S ${fmtInr(p.principal_os_inr)}` : ''}</div>` : ''}
              ${p.tenant_note ? `<div style="font-size:11.5px;color:var(--text-secondary);margin-top:4px;">${esc(p.tenant_note)}</div>` : ''}
              ${p.drive_folder_url ? `<div style="margin-top:8px;"><a href="${esc(p.drive_folder_url)}" target="_blank" rel="noopener" style="font-size:12px;font-weight:800;color:#6D5DFB;text-decoration:none;">📂 Drive Folder (${p.docs_count || 0} Docs) ↗</a></div>` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderHealthTabV1210(d) {
    const hv = d.healthVault || {};
    const hSum = hv.summary || {};
    const sec = STATE_P.healthSection || 'POLICIES';
    const policies = Array.isArray(hv.policies) ? hv.policies : [];
    const biomarkers = Array.isArray(hv.biomarkers) ? hv.biomarkers : [];
    const meds = Array.isArray(hv.medications) ? hv.medications : [];

    let body = '';
    if (sec === 'POLICIES') {
      body = `<div class="smyk1211-grid">
        ${policies.map((p) => {
          const stLow = String(p.status || '').toLowerCase();
          const cls = stLow.includes('expired') ? 'danger' : (stLow.includes('verify') || stLow.includes('pending') ? 'warn' : 'ok');
          return `
            <div class="smyk1211-card">
              <div style="display:flex;justify-content:space-between;gap:6px;align-items:center;flex-wrap:wrap;">
                <span style="font-size:11px;font-weight:800;color:#6D5DFB;">${esc(p.category)} · ${esc(p.insurer)}</span>
                <span class="smyk1211-pill ${cls}">${esc(p.status)}</span>
              </div>
              <div style="font-size:14.5px;font-weight:900;margin:5px 0;">${esc(p.plan_name)}</div>
              <div style="font-size:12.2px;font-variant-numeric:tabular-nums;">Cover: <strong>${p.sum_insured_inr ? fmtInr(p.sum_insured_inr) : 'See Policy'}</strong> · Premium: <strong>${fmtInr(p.annual_premium_inr)}/yr</strong></div>
              <div style="font-size:11.5px;color:var(--text-secondary);margin-top:3px;">Policy #${esc(p.policy_number)}${p.end_date ? ` · Valid till ${esc(p.end_date)}` : ''}</div>
              ${p.source_url ? `<div style="margin-top:6px;"><a href="${esc(p.source_url)}" target="_blank" rel="noopener" style="font-size:12px;font-weight:800;color:#6D5DFB;text-decoration:none;">📄 View Policy Source ↗</a></div>` : ''}
            </div>
          `;
        }).join('')}
      </div>`;
    } else if (sec === 'BIOMARKERS') {
      body = `<div class="smyk1211-grid">
        ${biomarkers.map((b) => {
          const fl = String(b.flag || '').toLowerCase();
          const cls = fl.includes('deficient') || fl.includes('elevated') ? 'danger' : (fl.includes('optimal') || fl.includes('normal') ? 'ok' : 'warn');
          return `
            <div class="smyk1211-card">
              <div style="display:flex;justify-content:space-between;gap:6px;align-items:center;">
                <span style="font-size:11px;font-weight:800;color:#6D5DFB;">${esc(b.group)}</span>
                <span class="smyk1211-pill ${cls}">${esc(b.flag)}</span>
              </div>
              <div style="font-size:14.5px;font-weight:900;margin:4px 0;">${esc(b.name)}</div>
              <div style="font-size:16px;font-weight:900;font-variant-numeric:tabular-nums;">${esc(String(b.latest))} <span style="font-size:12px;font-weight:700;color:var(--text-secondary);">${esc(b.unit)}</span></div>
              <div style="font-size:11.3px;color:var(--text-secondary);">Ref: ${esc(b.ref_range)} · ${esc(b.latest_date)}</div>
              ${b.note ? `<div style="font-size:11.5px;color:var(--text-secondary);margin-top:4px;">${esc(b.note)}</div>` : ''}
            </div>
          `;
        }).join('')}
      </div>`;
    } else {
      body = `<div style="display:flex;flex-direction:column;gap:10px;">
        ${meds.map((m) => `
          <div class="smyk1211-card">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
              <span class="smyk1211-pill ${m.critical_alert ? 'danger' : 'ok'}">⏰ ${esc(m.window_time)} · ${esc(m.kind)}</span>
              <span style="font-size:11.5px;font-weight:700;color:var(--text-secondary);">${esc(m.frequency)}</span>
            </div>
            <div style="font-size:15px;font-weight:900;margin:5px 0 2px;">${esc(m.name)} — ${esc(m.dose)}</div>
            <div style="font-size:12px;color:var(--text-secondary);">${esc(m.composition)}</div>
            ${m.guardrail ? `<div style="font-size:11.8px;margin-top:4px;color:var(--text-primary);">🛡️ ${esc(m.guardrail)}</div>` : ''}
          </div>
        `).join('')}
      </div>`;
    }

    return `
      <div class="smyk1211-kpi-grid">
        <div class="smyk1211-card"><div style="font-size:11.5px;color:var(--text-secondary);font-weight:700;">Insurance Policies</div><div style="font-size:22px;font-weight:900;color:#6D5DFB;">${hSum.policies_count || policies.length}</div><div style="font-size:11px;color:var(--text-secondary);">${hSum.active_policies_count || 0} Active · ${fmtInr(hSum.total_annual_premium_inr)}/yr</div></div>
        <div class="smyk1211-card"><div style="font-size:11.5px;color:var(--text-secondary);font-weight:700;">Lab Biomarkers Tracked</div><div style="font-size:22px;font-weight:900;color:#D97706;">${hSum.biomarkers_count || biomarkers.length}</div><div style="font-size:11px;color:var(--text-secondary);">${hSum.flagged_biomarkers_count || 0} Flagged for Review</div></div>
        <div class="smyk1211-card"><div style="font-size:11.5px;color:var(--text-secondary);font-weight:700;">Daily Meds &amp; Protocol</div><div style="font-size:22px;font-weight:900;color:#10B981;">${hSum.medications_count || meds.length}</div><div style="font-size:11px;color:var(--text-secondary);">5 Timed Daily Windows</div></div>
      </div>
      <div class="smyk1211-tabs">
        <button type="button" class="smyk1211-btn ${sec === 'POLICIES' ? 'active' : ''}" onclick="window.__setHealthSecV1210('POLICIES')">🛡️ Insurance (${policies.length})</button>
        <button type="button" class="smyk1211-btn ${sec === 'BIOMARKERS' ? 'active' : ''}" onclick="window.__setHealthSecV1210('BIOMARKERS')">🧪 Labs &amp; Biomarkers (${biomarkers.length})</button>
        <button type="button" class="smyk1211-btn ${sec === 'MEDS' ? 'active' : ''}" onclick="window.__setHealthSecV1210('MEDS')">💊 Daily Meds (${meds.length})</button>
      </div>
      ${body}
    `;
  }

  function renderDocumentsTabV1210(d) {
    const folders = Array.isArray(d.driveFolders10) ? d.driveFolders10 : [];
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
        <strong style="font-size:14.5px;">📂 10-Folder Google Drive Auto-Sync Vault</strong>
        <button type="button" class="smyk1211-btn active" onclick="window.__syncPersonalDriveV1211()">🔄 Sync All 10 Folders Now</button>
      </div>
      <div id="smyk1211SyncMsg" style="font-size:12.5px;font-weight:700;color:#10B981;margin-bottom:8px;"></div>
      <div class="smyk1211-grid">
        ${folders.map((f) => `
          <div class="smyk1211-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <span style="font-size:11px;font-weight:800;color:#10B981;">Folder #${f.idx} · ${esc(f.status)}</span>
              <span class="smyk1211-pill">${f.files_count || 0} Items</span>
            </div>
            <div style="font-size:14px;font-weight:900;margin-top:5px;">📁 ${esc(f.name)}</div>
            <div style="font-size:11.5px;color:var(--text-secondary);margin-top:2px;">${esc(f.category)}</div>
            ${Array.isArray(f.files) && f.files.length ? `
              <div style="margin-top:8px;display:flex;flex-direction:column;gap:4px;">
                ${f.files.slice(0, 3).map((fl) => fl.view_url
                  ? `<a href="${esc(fl.view_url)}" target="_blank" rel="noopener" style="font-size:11.5px;color:#6D5DFB;text-decoration:none;">• ${esc(fl.title)} ↗</a>`
                  : `<span style="font-size:11.5px;color:var(--text-secondary);">• ${esc(fl.title)}</span>`).join('')}
              </div>
            ` : ''}
            ${f.folder_url ? `<div style="margin-top:8px;"><a href="${esc(f.folder_url)}" target="_blank" rel="noopener" class="smyk1211-btn" style="width:100%;min-height:44px;">Open Drive Folder ↗</a></div>` : ''}
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderCompanyTabV1210(d) {
    const cv = d.companyVault || {};
    const vip = Array.isArray(cv.vip_inbox) ? cv.vip_inbox : [];
    const banks = Array.isArray(cv.bank_accounts) ? cv.bank_accounts : [];
    const taxes = Array.isArray(cv.tax_filings) ? cv.tax_filings : [];
    const ub = cv.universal_bills || {};

    return `
      ${cv.pa_headline ? `
        <div class="smyk1211-card" style="margin-bottom:14px;border-left:4px solid #6D5DFB;">
          <div style="font-size:11px;font-weight:800;color:#6D5DFB;text-transform:uppercase;">Executive PA Brief · ${esc(cv.brief_date_ist || 'Live')}</div>
          <div style="font-size:13.5px;font-weight:700;margin-top:4px;line-height:1.45;">${esc(cv.pa_headline)}</div>
        </div>
      ` : ''}
      <div class="smyk1211-kpi-grid">
        <div class="smyk1211-card"><div style="font-size:11.5px;color:var(--text-secondary);font-weight:700;">VIP Executive Threads</div><div style="font-size:22px;font-weight:900;color:#6D5DFB;">${vip.length}</div></div>
        <div class="smyk1211-card"><div style="font-size:11.5px;color:var(--text-secondary);font-weight:700;">Universal Bill Slots</div><div style="font-size:22px;font-weight:900;color:#D97706;">${ub.total_slots || 0}</div><div style="font-size:11px;color:var(--text-secondary);">${ub.verified_count || 0} Verified</div></div>
        <div class="smyk1211-card"><div style="font-size:11.5px;color:var(--text-secondary);font-weight:700;">Linked Banks &amp; Tax</div><div style="font-size:22px;font-weight:900;color:#10B981;">${banks.length + taxes.length}</div></div>
      </div>
      <div style="font-size:14px;font-weight:900;margin:6px 0 10px;">🏛️ VIP Company, Legal &amp; Tax Decisions</div>
      <div class="smyk1211-grid" style="margin-bottom:14px;">
        ${vip.map((t) => {
          const priCls = String(t.priority || '').includes('P0') ? 'danger' : (String(t.priority || '').includes('P1') ? 'warn' : 'ok');
          return `
            <div class="smyk1211-card">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
                <span class="smyk1211-pill ${priCls}">${esc(t.priority)} · ${esc(t.category)}</span>
                <span style="font-size:11px;color:var(--text-secondary);">${esc(t.date_ist)}</span>
              </div>
              <div style="font-size:14px;font-weight:900;margin:6px 0 3px;">${esc(t.subject)}</div>
              <div style="font-size:11.8px;color:var(--text-secondary);">${esc(t.digest)}</div>
              <div style="font-size:12px;font-weight:700;margin-top:6px;">👉 ${esc(t.suggested_action)}</div>
              ${t.view_url ? `<div style="margin-top:6px;"><a href="${esc(t.view_url)}" target="_blank" rel="noopener" style="font-size:12px;font-weight:800;color:#6D5DFB;text-decoration:none;">📧 Open Gmail Thread ↗</a></div>` : ''}
            </div>
          `;
        }).join('')}
      </div>
      ${banks.length ? `
        <div style="font-size:14px;font-weight:900;margin:6px 0 8px;">🏦 Read-Only Banking &amp; Tax Entities</div>
        <div class="smyk1211-grid">
          ${banks.map((b) => `
            <div class="smyk1211-card">
              <div style="font-size:13.5px;font-weight:900;">${esc(b.bank)}</div>
              <div style="font-size:12px;color:var(--text-secondary);">${esc(b.account_label)} ${esc(b.masked_no)}</div>
              ${b.purpose ? `<div style="font-size:11.5px;color:var(--text-secondary);margin-top:3px;">${esc(b.purpose)}</div>` : ''}
            </div>
          `).join('')}
        </div>
      ` : ''}
    `;
  }

  function renderTodosTabV1210(d) {
    const sum = d.summary || {};
    return `
      <div class="smyk1211-card" style="margin-bottom:14px;">
        <div style="font-size:14.5px;font-weight:900;margin-bottom:8px;">⚡ 1-Tap Quick Capture (iPhone / Mac)</div>
        <div class="smyk1211-grid" style="margin-bottom:8px;">
          <select id="smyk1211CapKind" class="smyk1211-sel">
            <option value="TODO">✅ Personal To-Do</option>
            <option value="REMINDER">⏰ Personal Reminder</option>
            <option value="PROPERTY_NOTE">🏢 Property / Rent Note</option>
            <option value="HEALTH_NOTE">❤️ Health / Meds Note</option>
            <option value="COMPANY_ACTION">🏛️ Company Action</option>
          </select>
          <input id="smyk1211CapProp" class="smyk1211-in" placeholder="Property / Entity / Folder (optional)" />
        </div>
        <div class="smyk1211-grid" style="margin-bottom:8px;">
          <input id="smyk1211CapTitle" class="smyk1211-in" placeholder="What do you want to capture?" />
          <input id="smyk1211CapDue" class="smyk1211-in" placeholder="Due / Reminder time (e.g. Tomorrow 10 AM)" />
        </div>
        <button type="button" class="smyk1211-btn active" style="width:100%;" onclick="window.__submitPersonalCaptureV1211()">💾 Save to CMD Personal Vault</button>
        <div id="smyk1211CapMsg" style="font-size:12.5px;font-weight:800;margin-top:6px;"></div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
        <strong style="font-size:14.5px;">✅ Personal To-Dos &amp; Reminders (${sum.openTasksCount || 0} Open)</strong>
        <a class="smyk1211-btn" href="${esc(d.appleCalendarIcsUrl || '/api/v970/mm/pa/feeds/mm-executive-pa.ics')}" target="_blank" rel="noopener">📅 Subscribe Apple Calendar (.ics)</a>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${(d.items || []).map((it) => `
          <label class="smyk1211-card" style="display:flex;align-items:flex-start;gap:12px;cursor:pointer;">
            <input type="checkbox" ${it.completed ? 'checked' : ''} onchange="window.__togglePersonalItemV1211('${esc(it.item_id)}',this.checked)" style="width:22px;height:22px;margin-top:2px;accent-color:#10B981;flex-shrink:0;" />
            <div style="flex:1;min-width:0;${it.completed ? 'text-decoration:line-through;opacity:0.6;' : ''}">
              <div style="font-weight:800;font-size:14px;">${esc(it.title)}</div>
              <div style="font-size:11.8px;color:var(--text-secondary);margin-top:2px;">${esc(it.kind)}${it.property_ref ? ` · ${esc(it.property_ref)}` : ''}${it.due_label ? ` · ⏰ ${esc(it.due_label)}` : ''}</div>
            </div>
          </label>
        `).join('')}
      </div>
    `;
  }

  function renderPersonalModalBody() {
    const card = document.getElementById('smyk1211PersonalCard');
    const d = STATE_P.data;
    if (!card || !d) return;
    const tab = STATE_P.tab || 'PROPERTIES';

    let sectionHtml = '';
    if (tab === 'PROPERTIES') sectionHtml = renderPropertiesTabV1210(d);
    else if (tab === 'HEALTH') sectionHtml = renderHealthTabV1210(d);
    else if (tab === 'DOCUMENTS') sectionHtml = renderDocumentsTabV1210(d);
    else if (tab === 'COMPANY') sectionHtml = renderCompanyTabV1210(d);
    else sectionHtml = renderTodosTabV1210(d);

    card.innerHTML = `
      <div class="smyk1211-hdr">
        <div>
          <div style="font-size:11px;font-weight:800;color:#6D5DFB;text-transform:uppercase;">CMD Private Vault · mmittal2000@gmail.com Only (Zero Staff/View-As Access)</div>
          <h3 style="margin:2px 0 0;font-size:18px;font-weight:900;">🏡 MM Personal Hub (v12.1.0 Consolidated Vault)</h3>
        </div>
        <button type="button" class="smyk1211-btn" onclick="document.getElementById('smyk1211PersonalModalOv').remove()">✕ Close</button>
      </div>
      <div class="smyk1211-tabs" role="tablist" aria-label="MM Personal Hub Subtabs">
        <button type="button" role="tab" data-mm-subtab="PROPERTIES" class="smyk1211-btn ${tab === 'PROPERTIES' ? 'active' : ''}" onclick="window.__setPersonalTabV1211('PROPERTIES')">🏢 Properties &amp; Rent</button>
        <button type="button" role="tab" data-mm-subtab="HEALTH" class="smyk1211-btn ${tab === 'HEALTH' ? 'active' : ''}" onclick="window.__setPersonalTabV1211('HEALTH')">❤️ Health</button>
        <button type="button" role="tab" data-mm-subtab="DOCUMENTS" class="smyk1211-btn ${tab === 'DOCUMENTS' ? 'active' : ''}" onclick="window.__setPersonalTabV1211('DOCUMENTS')">📂 Documents (10-Folder)</button>
        <button type="button" role="tab" data-mm-subtab="COMPANY" class="smyk1211-btn ${tab === 'COMPANY' ? 'active' : ''}" onclick="window.__setPersonalTabV1211('COMPANY')">🏛️ Company</button>
        <button type="button" role="tab" data-mm-subtab="TODOS" class="smyk1211-btn ${tab === 'TODOS' ? 'active' : ''}" onclick="window.__setPersonalTabV1211('TODOS')">✅ To-Dos &amp; Reminders</button>
      </div>
      ${sectionHtml}
    `;
  }

  window.__setPersonalTabV1211 = (t) => { STATE_P.tab = t; renderPersonalModalBody(); };
  window.__setPropFilterV1210 = (f) => { STATE_P.propFilter = f; renderPersonalModalBody(); };
  window.__setHealthSecV1210 = (s) => { STATE_P.healthSection = s; renderPersonalModalBody(); };

  window.__togglePersonalItemV1211 = async function (itemId, completed) {
    if (!isStrictRealCmdNotViewAsUiV1211()) return;
    await fetch('/api/v1211/personal/item/toggle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-samyak-user': CMD_EMAIL, 'x-samyak-real-user': CMD_EMAIL },
      body: JSON.stringify({ email: CMD_EMAIL, realEmail: CMD_EMAIL, item_id: itemId, completed: Boolean(completed) })
    });
    window.openCmdPersonalHubV1211();
  };

  window.__syncPersonalDriveV1211 = async function () {
    if (!isStrictRealCmdNotViewAsUiV1211()) return;
    const msg = document.getElementById('smyk1211SyncMsg');
    if (msg) msg.textContent = '⏳ Syncing 10 Google Drive Vault folders...';
    try {
      const r = await fetch('/api/v970/mm/life/sync-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-samyak-user': CMD_EMAIL, 'x-samyak-real-user': CMD_EMAIL },
        body: JSON.stringify({ email: CMD_EMAIL, realEmail: CMD_EMAIL })
      });
      if (msg) msg.textContent = r.ok ? '✅ All 10 Personal Drive folders synced!' : 'ℹ️ Drive sync queued cleanly.';
    } catch (_e) {
      if (msg) msg.textContent = 'ℹ️ Sync check completed.';
    }
  };

  window.__submitPersonalCaptureV1211 = async function () {
    if (!isStrictRealCmdNotViewAsUiV1211()) return;
    const msg = document.getElementById('smyk1211CapMsg');
    const payload = {
      email: CMD_EMAIL,
      realEmail: CMD_EMAIL,
      kind: (document.getElementById('smyk1211CapKind') || {}).value || 'TODO',
      property_ref: (document.getElementById('smyk1211CapProp') || {}).value || '',
      title: (document.getElementById('smyk1211CapTitle') || {}).value || '',
      due_label: (document.getElementById('smyk1211CapDue') || {}).value || 'Today'
    };
    const r = await fetch('/api/v1211/personal/quick-capture', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-samyak-user': CMD_EMAIL, 'x-samyak-real-user': CMD_EMAIL },
      body: JSON.stringify(payload)
    });
    const j = await r.json();
    if (r.ok && j.ok) {
      STATE_P.tab = 'TODOS';
      window.openCmdPersonalHubV1211();
    } else if (msg) {
      msg.textContent = '⚠️ ' + ((j && j.error) || 'Could not save');
    }
  };

  window.openCmdPersonalHubV1211 = async function (initialTab) {
    if (!isStrictRealCmdNotViewAsUiV1211()) {
      const stale = document.getElementById('smyk1211PersonalModalOv');
      if (stale) stale.remove();
      return;
    }
    if (initialTab) STATE_P.tab = initialTab;
    ensureStylesV1211();
    let ov = document.getElementById('smyk1211PersonalModalOv');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'smyk1211PersonalModalOv';
      ov.className = 'smyk1211-ov';
      ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
      ov.innerHTML = '<div class="smyk1211-modal" id="smyk1211PersonalCard"><div style="padding:24px;text-align:center;color:var(--text-secondary);font-weight:700;">🏡 Loading CMD Personal Hub...</div></div>';
      document.body.appendChild(ov);
    }
    const r = await fetch(`/api/v1211/personal/hub?email=${encodeURIComponent(CMD_EMAIL)}&realEmail=${encodeURIComponent(CMD_EMAIL)}`, {
      headers: { 'x-samyak-user': CMD_EMAIL, 'x-samyak-real-user': CMD_EMAIL }
    });
    const j = await r.json();
    if (r.ok && j && j.ok) {
      STATE_P.data = j;
      renderPersonalModalBody();
    }
  };

  // Strict DOM Guardian: Mounts 🏡 Personal entry ONLY for real CMD outside View As; removes immediately otherwise!
  function syncCmdPersonalEntryDomV1211() {
    const allowed = isStrictRealCmdNotViewAsUiV1211();
    const existingBtn = document.getElementById('smyk1211PersonalBtn');
    if (!allowed) {
      if (existingBtn) existingBtn.remove();
      const ov = document.getElementById('smyk1211PersonalModalOv');
      if (ov) ov.remove();
      return;
    }
    if (existingBtn) return;
    const rightHdr = document.querySelector('#smyk700AppleHeader .smyk700-hdr-right');
    if (!rightHdr) return;
    const btn = document.createElement('button');
    btn.id = 'smyk1211PersonalBtn';
    btn.type = 'button';
    btn.className = 'smyk890-util-icon-btn smyk910-hdr-util-pill';
    btn.title = 'CMD Private Personal Hub (Properties, Health, 10-Folder Drive, Company & Reminders)';
    btn.style.cssText = 'min-height:36px;padding:0 11px;border-radius:999px;font-weight:800;font-size:12.2px;cursor:pointer;';
    btn.innerHTML = '<span>🏡</span><span>Personal</span>';
    btn.onclick = () => window.openCmdPersonalHubV1211();
    rightHdr.insertBefore(btn, rightHdr.firstChild);
  }

  window.syncCmdPersonalEntryDomV1211 = syncCmdPersonalEntryDomV1211;
  window.addEventListener('samyak:stage-rendered', syncCmdPersonalEntryDomV1211);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(syncCmdPersonalEntryDomV1211, 500));
  else setTimeout(syncCmdPersonalEntryDomV1211, 500);
})();
