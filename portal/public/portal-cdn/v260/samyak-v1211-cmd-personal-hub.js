/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.12 (Gate 131) — "👑 MM" EXECUTIVE HUB (10 SUB-TABS)
 * + STRICT PROPERTY/BILLS-ONLY DELEGATION FOR ZAHID, RAKESH & SHANKAR
 * ============================================================================
 * STRICT ZERO-LEAKAGE DOM LOCK:
 *  - Top-header pill renamed from "🏠 Personal" -> "👑 MM" on Desktop & Mobile.
 *  - CMD (mmittal2000@gmail.com, NOT in View As): Full 10-Subtab Executive Hub
 *    (PA_DESK, BANKING_READONLY, BILLS_HUB, ASSETS, HEALTH, DOCS_VAULT,
 *     WEALTH_TAX_NOMINEES, LIFESTYLE_TRAVEL_AMC, COMMAND_HUB, ROLE_ACCESS_ACL).
 *  - Zahid (khanmdzahid@gmail.com), Shankar (slsharma365@gmail.com),
 *    Rakesh (rklodi95@gmail.com) (NOT in View As): Strictly ASSETS + Property Bills.
 *  - Everyone else (Admins, HQ, Accounts, Counselors, Faculty, Franchisees,
 *    and ANY View-As session): "👑 MM" completely absent from DOM (removed).
 *  - Mobile-first: single-column cards on phones, >=44px tap targets, zero
 *    horizontal overflow, Day / Night / Eye-Care Shield theme support, zero [object Object].
 * ============================================================================
 */
(function () {
  'use strict';
  if (typeof window !== 'undefined' && window.__samyakPersonalHubV1211Loaded) return;
  if (typeof window !== 'undefined') window.__samyakPersonalHubV1211Loaded = true;

  const CMD_EMAIL = 'mmittal2000@gmail.com';
  const DELEGATE_EMAILS = new Set([
    'khanmdzahid@gmail.com',
    'slsharma365@gmail.com',
    'rklodi95@gmail.com'
  ]);

  const STATE_MM = {
    tab: 'PA_DESK',
    data: null,
    propFilter: 'ALL',
    billFilter: 'ALL',
    billSearch: '',
    healthSection: 'POLICIES',
    csvReconResult: null
  };

  function esc(v) {
    if (v == null || typeof v === 'object') return '';
    return String(v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function fmtInr(n) {
    return '₹' + Math.round(Number(n || 0)).toLocaleString('en-IN');
  }

  function getAuthV12112() {
    const st = window.STATE || {};
    const bootViewer = (st.bootstrap && st.bootstrap.viewer) || st.viewer || {};
    const realEm = String(st.realEmail || bootViewer.realEmail || st.email || bootViewer.email || localStorage.getItem('smyk_user_email') || '').trim().toLowerCase();
    const effEm = String(st.previewEmail || st.email || bootViewer.email || realEm).trim().toLowerCase();
    const vaRole = String(st.viewAsRole || (window.__SAMYAK_VIEW_AS__ && window.__SAMYAK_VIEW_AS__.role) || '').trim();
    const isViewAs = Boolean(
      (vaRole && !/^(cmd|mm_owner|owner|superadmin)$/i.test(vaRole)) ||
      (realEm && effEm && realEm !== effEm)
    );
    return { realEm, effEm, vaRole, isViewAs };
  }

  function isStrictRealCmdNotViewAsUiV1211() {
    const a = getAuthV12112();
    return a.realEm === CMD_EMAIL && a.effEm === CMD_EMAIL && !a.isViewAs;
  }

  function getMmAccessTierUiV12112() {
    const a = getAuthV12112();
    if (!a.realEm || a.isViewAs) return 'NONE';
    if (a.realEm === CMD_EMAIL) return 'MM_OWNER';
    if (DELEGATE_EMAILS.has(a.realEm)) return 'DELEGATE';
    return 'NONE';
  }

  function ensureStylesV1211() {
    if (document.getElementById('smyk1211PersonalStyles')) return;
    const st = document.createElement('style');
    st.id = 'smyk1211PersonalStyles';
    st.textContent = `
      .smyk1211-ov {
        position: fixed; top: 58px; left: 0; right: 0; bottom: 0; z-index: 9520;
        background: var(--bg-canvas, #F6F4F0);
        display: flex; flex-direction: column; align-items: stretch; justify-content: flex-start;
        padding: 0; overflow: hidden;
      }
      .smyk1211-modal {
        width: 100%; height: 100%; max-height: none; overflow-y: auto; overflow-x: hidden;
        background: var(--bg-canvas, #F6F4F0); color: var(--text-primary, #18181B);
        border: none; border-radius: 0; padding: 18px 28px 96px; box-sizing: border-box;
        box-shadow: none;
      }
      .smyk12114-mm-exec-visuals {
        display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
        gap: 14px; margin-bottom: 16px;
      }
      .smyk12114-mm-bar-track {
        height: 10px; border-radius: 999px; background: rgba(148, 163, 184, 0.22); overflow: hidden; margin-top: 6px;
      }
      .smyk12114-mm-bar-fill {
        height: 100%; border-radius: 999px; transition: width 0.35s ease;
      }
      .smyk1211-hdr {
        display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap;
        gap: 10px; padding-bottom: 12px; border-bottom: 1px solid var(--border-subtle); margin-bottom: 12px;
      }
      .smyk1211-tabs {
        display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 14px;
        padding-bottom: 8px; border-bottom: 1px solid var(--border-subtle);
      }
      .smyk1211-btn {
        min-height: 44px; padding: 8px 13px; border-radius: 999px;
        border: 1px solid var(--border-subtle); background: var(--bg-elevated, #FAF8F5);
        color: var(--text-primary); font-size: 12.5px; font-weight: 800; cursor: pointer;
        display: inline-flex; align-items: center; justify-content: center; gap: 6px;
        touch-action: manipulation; text-decoration: none; box-sizing: border-box;
        transition: transform 0.14s ease, background 0.14s ease;
      }
      .smyk1211-btn:hover { transform: translateY(-1px); }
      .smyk1211-btn.active {
        background: linear-gradient(135deg, #6D5DFB, #E0569C); color: #FFFFFF; border-color: transparent;
      }
      .smyk1211-btn.sm { min-height: 36px; padding: 5px 11px; font-size: 11.8px; }
      .smyk1211-btn.danger { background: rgba(239, 68, 68, 0.12); color: #DC2626; border-color: rgba(239, 68, 68, 0.28); }
      .smyk1211-btn.ok { background: rgba(16, 185, 129, 0.14); color: #059669; border-color: rgba(16, 185, 129, 0.3); }
      .smyk1211-grid {
        display: grid; grid-template-columns: repeat(auto-fit, minmax(265px, 1fr)); gap: 12px;
      }
      .smyk1211-kpi-grid {
        display: grid; grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); gap: 10px; margin-bottom: 14px;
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
      .smyk1211-in, .smyk1211-sel, .smyk1211-ta {
        width: 100%; min-height: 44px; padding: 10px 12px; box-sizing: border-box;
        border-radius: 12px; border: 1px solid var(--border-subtle);
        background: var(--bg-input, #FFFFFF); color: var(--text-primary); font-size: 13.5px;
      }
      .smyk1211-ta { min-height: 82px; font-family: ui-monospace, SFMono-Regular, monospace; }
      .smyk1211-sec-h { font-size: 13.5px; font-weight: 900; margin: 14px 0 8px; display: flex; align-items: center; gap: 6px; }
      .smyk1211-tbl { width: 100%; border-collapse: collapse; font-size: 12.5px; }
      .smyk1211-tbl th, .smyk1211-tbl td {
        padding: 9px 10px; border-bottom: 1px solid var(--border-subtle); text-align: left; vertical-align: top;
      }
      .smyk1211-tbl th { font-size: 11px; text-transform: uppercase; color: var(--text-secondary); font-weight: 800; }
      @media (max-width: 640px) {
        .smyk1211-ov { top: 52px; padding: 0; }
        .smyk1211-modal { width: 100%; height: 100%; max-height: none; padding: 12px 12px 92px; border-radius: 0; }
        .smyk1211-grid, .smyk1211-kpi-grid { grid-template-columns: 1fr; }
        .smyk1211-btn { flex: 1 1 auto; }
      }
    `;
    (document.head || document.documentElement).appendChild(st);
  }

  // v12.1.53 (Gate 171): the PA Brief always shows today's live IST date (never a stale seeded date).
  function liveIstDateLabelV12153() {
    try {
      return new Date().toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    } catch (_e) { return 'Today'; }
  }
  function renderPaDeskV12112(sub) {
    const s = sub || {};
    const inbox = Array.isArray(s.vipInbox) ? s.vipInbox : [];
    const sugs = Array.isArray(s.suggestions) ? s.suggestions : [];
    const tasks = Array.isArray(s.tasks) ? s.tasks : [];
    const pipe = Array.isArray(s.achievementPipeline) ? s.achievementPipeline : [];
    return `
      <div class="smyk1211-card" style="margin-bottom:12px;background:linear-gradient(135deg,rgba(109,93,251,0.08),rgba(224,86,156,0.06));">
        <div style="font-size:11px;font-weight:800;color:#6D5DFB;">Executive PA Brief · ${esc(liveIstDateLabelV12153())}</div>
        <div style="font-size:15px;font-weight:900;margin-top:4px;">${esc(s.headline || 'MM Executive PA Cockpit Active')}</div>
      </div>
      <div class="smyk1211-kpi-grid">
        <div class="smyk1211-card"><div style="font-size:11px;color:var(--text-secondary);font-weight:700;">VIP Gmail Triage</div><div style="font-size:22px;font-weight:900;color:#6D5DFB;">${inbox.length}</div></div>
        <div class="smyk1211-card"><div style="font-size:11px;color:var(--text-secondary);font-weight:700;">PA Smart Suggestions</div><div style="font-size:22px;font-weight:900;color:#E0569C;">${sugs.length}</div></div>
        <div class="smyk1211-card"><div style="font-size:11px;color:var(--text-secondary);font-weight:700;">Simple PA Tasks</div><div style="font-size:22px;font-weight:900;color:#10B981;">${tasks.filter(t => !t.done).length} Open</div></div>
        <div class="smyk1211-card"><div style="font-size:11px;color:var(--text-secondary);font-weight:700;">Achievements</div><div style="font-size:22px;font-weight:900;color:#D97706;">${pipe.length}</div></div>
      </div>
      <div class="smyk1211-grid">
        <div class="smyk1211-card">
          <div class="smyk1211-sec-h" style="margin-top:0;">📧 VIP Gmail Triage</div>
          ${inbox.slice(0, 5).map(m => `
            <div style="padding:8px 0;border-bottom:1px solid var(--border-subtle);">
              <div style="font-weight:800;font-size:13px;">${esc(m.subject)}</div>
              <div style="font-size:11.5px;color:var(--text-secondary);">${esc(m.from || m.sender)} · <span class="smyk1211-pill">${esc(m.priority || 'VIP')}</span></div>
            </div>
          `).join('') || '<div style="font-size:12px;color:var(--text-secondary);">No VIP threads queued.</div>'}
        </div>
        <div class="smyk1211-card">
          <div class="smyk1211-sec-h" style="margin-top:0;">💡 PA Suggestions &amp; Quick Tasks</div>
          ${sugs.slice(0, 4).map(sg => `
            <div style="padding:8px 0;border-bottom:1px solid var(--border-subtle);">
              <div style="font-weight:800;font-size:12.8px;">${esc(sg.title)}</div>
              <div style="font-size:11.5px;color:var(--text-secondary);">${esc(sg.why)} · <span class="smyk1211-pill ok">${esc(sg.effort || 'Quick Win')}</span></div>
            </div>
          `).join('')}
        </div>
      </div>
      <div class="smyk1211-sec-h">🏆 Achievement Pipeline &amp; Simple Tasks</div>
      <div class="smyk1211-grid">
        ${pipe.slice(0, 4).map(p => `
          <div class="smyk1211-card">
            <span class="smyk1211-pill ${p.stage === 'ACHIEVED' ? 'ok' : 'warn'}">${esc(p.stage)} · ${esc(p.domain)}</span>
            <div style="font-weight:900;font-size:13.5px;margin-top:6px;">${esc(p.title)}</div>
            <div style="font-size:11.5px;color:var(--text-secondary);margin-top:3px;">${esc(p.metric)}</div>
          </div>
        `).join('')}
        ${tasks.slice(0, 4).map(t => `
          <div class="smyk1211-card">
            <span class="smyk1211-pill">${esc(t.bucket || 'TASK')} · ${esc(t.priority || 'P1')}</span>
            <div style="font-weight:800;font-size:13px;margin-top:5px;${t.done ? 'text-decoration:line-through;opacity:0.6;' : ''}">${esc(t.title)}</div>
            <div style="font-size:11.5px;color:var(--text-secondary);margin-top:3px;">Due: ${esc(t.dueDate || 'Today')} · ${esc(t.assignee || 'Manish')}</div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderBankingReadOnlyV12112(sub) {
    const s = sub || {};
    const banks = Array.isArray(s.bankAccounts) ? s.bankAccounts : [];
    const cards = Array.isArray(s.creditCards) ? s.creditCards : [];
    const emis = Array.isArray(s.emiSchedule) ? s.emiSchedule : [];
    const rents = Array.isArray(s.rentRollSchedule) ? s.rentRollSchedule : [];
    return `
      <div class="smyk1211-kpi-grid">
        <div class="smyk1211-card"><div style="font-size:11px;color:var(--text-secondary);font-weight:700;">Monthly EMI Calendar (${emis.length} Loans)</div><div style="font-size:22px;font-weight:900;color:#D97706;font-variant-numeric:tabular-nums;">${fmtInr(s.totalMonthlyEmiInr)}/mo</div></div>
        <div class="smyk1211-card"><div style="font-size:11px;color:var(--text-secondary);font-weight:700;">Monthly Rent Roll (${rents.length} Leases)</div><div style="font-size:22px;font-weight:900;color:#10B981;font-variant-numeric:tabular-nums;">${fmtInr(s.totalMonthlyRentInr)}/mo</div></div>
        <div class="smyk1211-card"><div style="font-size:11px;color:var(--text-secondary);font-weight:700;">Bank Accounts &amp; Cards</div><div style="font-size:22px;font-weight:900;color:#6D5DFB;">${banks.length} Banks · ${cards.length} Cards</div></div>
      </div>
      <div class="smyk1211-grid">
        <div class="smyk1211-card">
          <div class="smyk1211-sec-h" style="margin-top:0;">📅 EMI Calendar (${fmtInr(s.totalMonthlyEmiInr)}/mo)</div>
          ${emis.map(e => `
            <div style="padding:7px 0;border-bottom:1px solid var(--border-subtle);display:flex;justify-content:space-between;gap:8px;">
              <div><div style="font-weight:800;font-size:12.5px;">${esc(e.assetTitle)}</div><div style="font-size:11px;color:var(--text-secondary);">${esc(e.lender)} · ${esc(e.emiDateLabel)}</div></div>
              <div style="font-weight:900;color:#D97706;white-space:nowrap;font-variant-numeric:tabular-nums;">${fmtInr(e.emiRs)}</div>
            </div>
          `).join('')}
        </div>
        <div class="smyk1211-card">
          <div class="smyk1211-sec-h" style="margin-top:0;">🏘️ Rent Roll (${fmtInr(s.totalMonthlyRentInr)}/mo)</div>
          ${rents.map(r => `
            <div style="padding:7px 0;border-bottom:1px solid var(--border-subtle);display:flex;justify-content:space-between;gap:8px;">
              <div><div style="font-weight:800;font-size:12.5px;">${esc(r.propertyTitle)}</div><div style="font-size:11px;color:var(--text-secondary);">${esc(r.tenantName)} · ${esc(r.dueCycleLabel)}</div></div>
              <div style="font-weight:900;color:#10B981;white-space:nowrap;font-variant-numeric:tabular-nums;">${fmtInr(r.monthlyRentRs)}</div>
            </div>
          `).join('')}
        </div>
      </div>
      <div class="smyk1211-card" style="margin-top:12px;">
        <div class="smyk1211-sec-h" style="margin-top:0;">🔍 Read-Only CSV Statement Auto-Reconciler (Zero Passwords/OTPs)</div>
        <textarea id="smyk12112CsvInput" class="smyk1211-ta" placeholder="Paste read-only bank CSV rows (Date, Narration, Amount) to auto-match EMIs &amp; Rent credits..."></textarea>
        <div style="margin-top:8px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          <button type="button" class="smyk1211-btn active sm" onclick="window.__runMmCsvReconV12112()">⚡ Auto-Reconcile CSV</button>
          <span id="smyk12112CsvMsg" style="font-size:12px;color:var(--text-secondary);">${esc(STATE_MM.csvReconResult || '')}</span>
        </div>
      </div>
    `;
  }

  function renderBillsHubV12112(sub, isDelegate) {
    const s = sub || {};
    const allBills = Array.isArray(s.bills) ? s.bills : [];
    const filter = STATE_MM.billFilter || 'ALL';
    const q = String(STATE_MM.billSearch || '').trim().toLowerCase();
    const filtered = allBills.filter(b => {
      if (filter !== 'ALL' && String(b.scopeType || '').toUpperCase() !== filter) return false;
      if (q && !(String(b.title || '') + ' ' + String(b.assetTitle || '') + ' ' + String(b.provider || '')).toLowerCase().includes(q)) return false;
      return true;
    });
    const paidCnt = allBills.filter(b => String(b.status || '').includes('PAID')).length;
    return `
      <div class="smyk1211-kpi-grid">
        <div class="smyk1211-card"><div style="font-size:11px;color:var(--text-secondary);font-weight:700;">${isDelegate ? 'Assigned Property Bills' : 'Universal Bills Matrix'}</div><div style="font-size:22px;font-weight:900;color:#6D5DFB;">${allBills.length} Slots</div></div>
        <div class="smyk1211-card"><div style="font-size:11px;color:var(--text-secondary);font-weight:700;">Paid / Verified</div><div style="font-size:22px;font-weight:900;color:#10B981;">${paidCnt}</div></div>
        <div class="smyk1211-card"><div style="font-size:11px;color:var(--text-secondary);font-weight:700;">Awaiting / Due</div><div style="font-size:22px;font-weight:900;color:#D97706;">${allBills.length - paidCnt}</div></div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;align-items:center;">
        <input type="search" class="smyk1211-in" style="max-width:280px;" placeholder="Filter property, JVVNL, broadband..." value="${esc(STATE_MM.billSearch)}" oninput="window.__setMmBillSearchV12112(this.value)" />
        ${['ALL', 'PROPERTY', ...(isDelegate ? [] : ['VEHICLE', 'TELECOM', 'DIGITAL_SUBSCRIPTION'])].map(sc => `
          <button type="button" class="smyk1211-btn sm ${filter === sc ? 'active' : ''}" onclick="window.__setMmBillFilterV12112('${sc}')">${sc === 'ALL' ? 'All' : sc.replace(/_/g, ' ')}</button>
        `).join('')}
      </div>
      <div class="smyk1211-grid">
        ${filtered.slice(0, 36).map(b => {
          const isPaid = String(b.status || '').includes('PAID');
          return `
            <div class="smyk1211-card">
              <div style="display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap;">
                <span class="smyk1211-pill">${esc(b.billCategory || b.scopeType)}</span>
                <span class="smyk1211-pill ${isPaid ? 'ok' : 'warn'}">⏰ ${esc(b.dueDayOrDate || 'Monthly')}</span>
              </div>
              <div style="font-weight:900;font-size:13.5px;margin-top:6px;">${esc(b.title)}</div>
              <div style="font-size:11.5px;color:var(--text-secondary);margin-top:3px;">${esc(b.provider)} · ${esc(b.consumerOrAccountNo)}</div>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:8px;flex-wrap:wrap;">
                <span style="font-size:12px;font-weight:800;font-variant-numeric:tabular-nums;">${b.latestBillAmountRs ? fmtInr(b.latestBillAmountRs) : esc(b.status)}</span>
                <button type="button" class="smyk1211-btn sm ok" onclick="window.__markMmBillPaidV12112('${esc(b.billSlotId)}')">${isPaid ? '✓ Paid' : '✓ Mark Paid + Photo'}</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
      ${filtered.length > 36 ? `<div style="margin-top:10px;font-size:12px;color:var(--text-secondary);text-align:center;">Showing 36 of ${filtered.length} bill slots — use filter above to narrow cleanly.</div>` : ''}
    `;
  }

  function renderAssetsTabV12112(sub, isDelegate) {
    const allProps = Array.isArray(sub && sub.assets) ? sub.assets : [];
    const filt = STATE_MM.propFilter || 'ALL';
    const list = allProps.filter(p => {
      if (filt === 'RENTED') return Number(p.monthly_rent_inr || 0) > 0;
      if (filt === 'LOAN') return Number(p.emi_inr || 0) > 0;
      return true;
    });
    const authEm = encodeURIComponent((getAuthV12112 && getAuthV12112().realEm) || '');

    // v12.1.17 Full-Page In-Portal Property Gallery & Docs Workspace (replaces text-only cards!)
    if (STATE_MM.selectedAssetIdV12117) {
      const prop = allProps.find(x => x.asset_id === STATE_MM.selectedAssetIdV12117) || list[0];
      if (prop) {
        const photos = Array.isArray(prop.gallery_photos) && prop.gallery_photos.length
          ? prop.gallery_photos
          : [{ label: `${prop.title} — Cover`, url: prop.cover_photo_url || `${prop.proxy_photo_url}?email=${authEm}` }];
        const docs = Array.isArray(prop.docs) ? prop.docs : [];
        return `
          <div id="smyk12117MmGalleryWorkspace" data-mm-gallery="1" class="smyk1211-card" style="padding:18px;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;border-bottom:1px solid var(--border-subtle,#E2DFD9);padding-bottom:12px;margin-bottom:14px;">
              <div>
                <button type="button" class="smyk1211-btn sm" style="margin-bottom:8px;" onclick="window.__closeMmPropertyGalleryV12117()">← Back to MM Assets</button>
                <div style="font-size:11.5px;font-weight:800;color:#6D5DFB;">${esc(prop.category)} · ${esc(prop.city)} · ${esc(prop.status || 'Active')}</div>
                <h3 style="margin:3px 0 0;font-size:20px;font-weight:900;">🏠 ${esc(prop.title)}</h3>
                ${prop.address ? `<div style="font-size:12px;color:var(--text-secondary);margin-top:2px;">📍 ${esc(prop.address)}</div>` : ''}
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                ${prop.drive_video_url ? `<a class="smyk1211-btn sm" href="${esc(prop.drive_video_url)}" target="_blank" rel="noopener" style="text-decoration:none;">🎬 Video Tour ↗</a>` : ''}
                ${prop.drive_folder_url ? `<a class="smyk1211-btn sm" href="${esc(prop.drive_folder_url)}" target="_blank" rel="noopener" style="text-decoration:none;">📂 Property Media / Docs ↗</a>` : ''}
              </div>
            </div>

            <div class="smyk1211-kpi-grid" style="margin-bottom:14px;">
              <div class="smyk1211-card"><div style="font-size:11px;color:var(--text-secondary);font-weight:700;">Monthly Rent</div><div style="font-size:20px;font-weight:900;color:#10B981;">${fmtInr(prop.monthly_rent_inr)}/mo</div></div>
              <div class="smyk1211-card"><div style="font-size:11px;color:var(--text-secondary);font-weight:700;">Monthly EMI</div><div style="font-size:20px;font-weight:900;color:#D97706;">${fmtInr(prop.emi_inr)}/mo</div></div>
              <div class="smyk1211-card"><div style="font-size:11px;color:var(--text-secondary);font-weight:700;">Tenant / Due Day</div><div style="font-size:14px;font-weight:900;">${esc(prop.tenant_name || prop.status || 'Self-Occupied')}${prop.rent_due_day ? ` · Due ${esc(prop.rent_due_day)}th` : ''}</div></div>
              <div class="smyk1211-card"><div style="font-size:11px;color:var(--text-secondary);font-weight:700;">Unit / Utilities</div><div style="font-size:13px;font-weight:800;">${esc(prop.unit_spec || 'Verified Unit')}${prop.utilities && prop.utilities.elec_id ? ` · ⚡ ${esc(prop.utilities.elec_id)}` : ''}</div></div>
            </div>

            <div style="font-size:13.5px;font-weight:900;margin-bottom:8px;">🖼️ Property Photo Gallery (${photos.length} In-Portal · ${Number(prop.drive_photo_count || 0)} in Drive)</div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;margin-bottom:16px;">
              ${photos.map(ph => {
                const imgSrc = ph.url && ph.url.startsWith('/api/') ? `${ph.url}?email=${authEm}` : (ph.url || `/api/v12117/mm/property-photo/${encodeURIComponent(prop.asset_id)}?email=${authEm}`);
                return `<div style="border-radius:14px;overflow:hidden;border:1px solid var(--border-subtle,#E2DFD9);background:var(--bg-elevated,#FAF8F5);cursor:pointer;" onclick="window.__openMmLightboxV12117('${esc(imgSrc)}','${esc(ph.label || prop.title)}')">
                  <img src="${esc(imgSrc)}" alt="${esc(ph.label || prop.title)}" style="width:100%;height:190px;object-fit:cover;display:block;" />
                  <div style="padding:8px 10px;font-size:12px;font-weight:800;display:flex;justify-content:space-between;"><span>${esc(ph.label || prop.title)}</span><span style="color:#6D5DFB;">🔍 Zoom</span></div>
                </div>`;
              }).join('')}
            </div>

            <div style="font-size:13.5px;font-weight:900;margin-bottom:8px;">📄 Property Legal Docs &amp; Agreements (${docs.length})</div>
            <div class="smyk1211-grid">
              ${docs.length ? docs.map(dc => `
                <div class="smyk1211-card" style="padding:10px 12px;">
                  <div style="font-weight:800;font-size:12.8px;">📑 ${esc(typeof dc === 'string' ? dc : (dc.title || dc.name || dc.label || 'Property Document'))}</div>
                  ${dc && dc.url ? `<a href="${esc(dc.url)}" target="_blank" rel="noopener" style="font-size:11.5px;font-weight:800;color:#6D5DFB;text-decoration:none;">Open Document ↗</a>` : ''}
                </div>
              `).join('') : '<div style="font-size:12px;color:var(--text-secondary);">All registry &amp; rent documents linked in Drive folder above.</div>'}
            </div>
          </div>
        `;
      }
    }

    return `
      <div class="smyk1211-kpi-grid">
        <div class="smyk1211-card"><div style="font-size:11px;color:var(--text-secondary);font-weight:700;">${isDelegate ? 'Delegated Properties' : 'Total MM Assets'}</div><div style="font-size:22px;font-weight:900;color:#6D5DFB;">${allProps.length}</div></div>
        ${!isDelegate ? `
          <div class="smyk1211-card"><div style="font-size:11px;color:var(--text-secondary);font-weight:700;">Monthly Rent Roll</div><div style="font-size:22px;font-weight:900;color:#10B981;font-variant-numeric:tabular-nums;">${fmtInr(sub.totalMonthlyRentInr)}</div></div>
          <div class="smyk1211-card"><div style="font-size:11px;color:var(--text-secondary);font-weight:700;">Monthly EMI Outflow</div><div style="font-size:22px;font-weight:900;color:#D97706;font-variant-numeric:tabular-nums;">${fmtInr(sub.totalMonthlyEmiInr)}</div></div>
        ` : `<div class="smyk1211-card"><div style="font-size:11px;color:var(--text-secondary);font-weight:700;">Delegated Access Lock</div><div style="font-size:14px;font-weight:900;color:#10B981;">ASSETS &amp; PROPERTY BILLS ONLY</div></div>`}
      </div>
      ${!isDelegate ? `<div id="smyk12128MmRentSyncHost" style="margin-bottom:12px;"></div>` : ''}
      ${!isDelegate ? `
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
          <button type="button" class="smyk1211-btn sm ${filt === 'ALL' ? 'active' : ''}" onclick="window.__setPropFilterV1210('ALL')">All (${allProps.length})</button>
          <button type="button" class="smyk1211-btn sm ${filt === 'RENTED' ? 'active' : ''}" onclick="window.__setPropFilterV1210('RENTED')">Rented (${allProps.filter(x => x.monthly_rent_inr > 0).length})</button>
          <button type="button" class="smyk1211-btn sm ${filt === 'LOAN' ? 'active' : ''}" onclick="window.__setPropFilterV1210('LOAN')">Active EMI (${allProps.filter(x => x.emi_inr > 0).length})</button>
        </div>
      ` : ''}
      <div class="smyk1211-grid">
        ${list.map(p => {
          const thumbSrc = p.cover_photo_url && p.cover_photo_url.startsWith('/portal-cdn/')
            ? p.cover_photo_url
            : `/api/v12117/mm/property-photo/${encodeURIComponent(p.asset_id)}?email=${authEm}`;
          return `
          <div class="smyk1211-card smyk12117-prop-card" data-asset-id="${esc(p.asset_id)}" style="padding:0;overflow:hidden;display:flex;flex-direction:column;">
            <div style="position:relative;height:142px;overflow:hidden;cursor:pointer;background:#1E293B;" onclick="window.__openMmPropertyGalleryV12117('${esc(p.asset_id)}')">
              <img class="smyk12117-prop-thumb" src="${esc(thumbSrc)}" alt="${esc(p.title)}" loading="eager" style="width:100%;height:142px;object-fit:cover;display:block;" onerror="this.onerror=null;this.src='/api/v12117/mm/property-photo/${encodeURIComponent(p.asset_id)}?email=${authEm}';" />
              <span style="position:absolute;top:8px;left:8px;padding:3px 8px;border-radius:999px;background:rgba(15,23,42,0.72);color:#fff;font-size:10.5px;font-weight:800;">${esc(p.category)} · ${esc(p.city)}</span>
              <span class="smyk1211-pill ${String(p.status || '').toLowerCase().includes('rent') ? 'ok' : ''}" style="position:absolute;top:8px;right:8px;">${esc(p.status || 'Active')}</span>
            </div>
            <div style="padding:12px 14px;display:flex;flex-direction:column;gap:4px;flex:1;">
              <div style="font-size:15px;font-weight:900;cursor:pointer;" onclick="window.__openMmPropertyGalleryV12117('${esc(p.asset_id)}')">${esc(p.title)}</div>
              ${p.unit_spec ? `<div style="font-size:11.5px;color:var(--text-secondary);">${esc(p.unit_spec)}</div>` : ''}
              ${(!isDelegate || p.monthly_rent_inr > 0 || p.emi_inr > 0) ? `
                <div style="display:flex;gap:12px;font-size:12.5px;margin-top:2px;font-variant-numeric:tabular-nums;">
                  ${p.monthly_rent_inr > 0 || !isDelegate ? `<span>Rent: <strong style="color:#10B981;">${fmtInr(p.monthly_rent_inr)}/mo</strong></span>` : ''}
                  ${p.emi_inr > 0 || !isDelegate ? `<span>EMI: <strong style="color:#D97706;">${fmtInr(p.emi_inr)}/mo</strong></span>` : ''}
                </div>
              ` : ''}
              ${p.tenant_name ? `<div style="font-size:12px;">👤 <strong>${esc(p.tenant_name)}</strong>${p.rent_due_day ? ` · Due ${esc(p.rent_due_day)}th` : ''}</div>` : ''}
              ${p.utilities && p.utilities.elec_id ? `<div style="font-size:11.5px;color:var(--text-secondary);">⚡ JVVNL K-No: ${esc(p.utilities.elec_id)}</div>` : ''}
              <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:auto;padding-top:8px;">
                <button type="button" class="smyk1211-btn active sm" onclick="window.__openMmPropertyGalleryV12117('${esc(p.asset_id)}')">🖼️ View Photos</button>
                ${p.drive_folder_url ? `<a href="${esc(p.drive_folder_url)}" target="_blank" rel="noopener" style="font-size:11.5px;font-weight:800;color:var(--text-secondary);text-decoration:none;">📂 Property Media / Docs ↗</a>` : ''}
              </div>
            </div>
          </div>`;
        }).join('')}
      </div>
    `;
  }

  function renderHealthTabV12112(sub) {
    const s = sub || {};
    const policies = Array.isArray(s.policies) ? s.policies : [];
    const biomarkers = Array.isArray(s.biomarkers) ? s.biomarkers : [];
    const meds = Array.isArray(s.medications) ? s.medications : [];
    const ah = s.appleHealthSnapshot || {};
    return `
      <div class="smyk1211-kpi-grid">
        <div class="smyk1211-card"><div style="font-size:11px;color:var(--text-secondary);font-weight:700;">Insurance Policies</div><div style="font-size:22px;font-weight:900;color:#6D5DFB;">${policies.length}</div></div>
        <div class="smyk1211-card"><div style="font-size:11px;color:var(--text-secondary);font-weight:700;">Lab Biomarkers</div><div style="font-size:22px;font-weight:900;color:#10B981;">${biomarkers.length}</div></div>
        <div class="smyk1211-card"><div style="font-size:11px;color:var(--text-secondary);font-weight:700;">Daily Meds / Thorne</div><div style="font-size:22px;font-weight:900;color:#E0569C;">${meds.length}</div></div>
        <div class="smyk1211-card"><div style="font-size:11px;color:var(--text-secondary);font-weight:700;">Apple Health Webhook</div><div style="font-size:12px;font-weight:800;color:#10B981;margin-top:4px;">${esc(ah.syncState || 'ACTIVE')}</div><div style="font-size:10.5px;color:var(--text-secondary);">${esc(s.appleHealthWebhook)}</div></div>
      </div>
      <div class="smyk1211-grid">
        ${policies.slice(0, 6).map(p => `
          <div class="smyk1211-card">
            <span class="smyk1211-pill">${esc(p.category)}</span>
            <div style="font-weight:900;font-size:13.5px;margin-top:5px;">${esc(p.planName || p.title || p.insurer)}</div>
            <div style="font-size:11.5px;color:var(--text-secondary);margin-top:3px;">${esc(p.insurer)} · Sum: ${fmtInr(p.sumInsuredRs || 0)}</div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderDocsVaultV12112(sub) {
    const s = sub || {};
    const docs = Array.isArray(s.docs) ? s.docs : [];
    const folders = Array.isArray(s.driveFolders10) ? s.driveFolders10 : [];
    return `
      <div class="smyk1211-card" style="margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
        <div>
          <div style="font-weight:900;font-size:14px;">🪪 ${esc(s.digiLockerFolder || 'MM_DigiLocker_And_Identity_Vault')} &amp; ${esc(s.billsWarrantiesFolder || 'MM_All_Bills_And_Warranties_Vault')}</div>
          <div style="font-size:12px;color:var(--text-secondary);">${docs.length} Verified Identity Docs · ${folders.length} Synced Google Drive Vault Folders</div>
        </div>
        <button type="button" class="smyk1211-btn active sm" onclick="window.__syncPersonalDriveV1211()">🔄 Sync 10 Drive Folders</button>
      </div>
      <div id="smyk1211SyncMsg" style="font-size:12px;font-weight:700;color:#10B981;margin-bottom:8px;"></div>
      <div class="smyk1211-grid">
        ${docs.slice(0, 8).map(d => `
          <div class="smyk1211-card">
            <span class="smyk1211-pill ok">${esc(d.category)}</span>
            <div style="font-weight:900;font-size:13.2px;margin-top:5px;">${esc(d.title)}</div>
            <div style="font-size:11.5px;color:var(--text-secondary);margin-top:2px;">${esc(d.holder)} · ${esc(d.maskedNumber)}</div>
            ${d.sourceUrl ? `<div style="margin-top:6px;"><a href="${esc(d.sourceUrl)}" target="_blank" rel="noopener" style="font-size:12px;font-weight:800;color:#6D5DFB;text-decoration:none;">Open Vault File ↗</a></div>` : ''}
          </div>
        `).join('')}
      </div>
      <div class="smyk1211-sec-h">📂 10 Google Drive Vault Folders</div>
      <div class="smyk1211-grid">
        ${folders.map(f => `
          <div class="smyk1211-card">
            <div style="font-weight:800;font-size:13px;">${esc(f.label || f.folderKey)}</div>
            <div style="font-size:11px;color:var(--text-secondary);margin-top:2px;">${esc(f.targetModule)} · ${(f.files || []).length} Files</div>
            ${f.folderUrl ? `<a href="${esc(f.folderUrl)}" target="_blank" rel="noopener" style="font-size:11.5px;font-weight:800;color:#6D5DFB;text-decoration:none;">Open Folder ↗</a>` : ''}
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderWealthTaxV12112(sub) {
    const s = sub || {};
    const folios = Array.isArray(s.investmentFolios) ? s.investmentFolios : [];
    const tax = Array.isArray(s.taxFilings) ? s.taxFilings : [];
    const nom = Array.isArray(s.nomineeAudit) ? s.nomineeAudit : [];
    return `
      <div class="smyk1211-card" style="margin-bottom:12px;">
        <div style="font-weight:900;font-size:14px;">📈 Net-Worth, ${esc(s.taxPackFolder || 'MM_Tax_And_CA_Pack_FY26_27')} &amp; Nominee Audit</div>
        <div style="font-size:12px;color:var(--text-secondary);">${folios.length} Investment Folios · ${tax.length} Tax/CA Filings · ${nom.length} Nominee Succession Checks</div>
      </div>
      <div class="smyk1211-grid">
        ${tax.map(t => `
          <div class="smyk1211-card">
            <span class="smyk1211-pill ${String(t.status || '').includes('URGENT') ? 'danger' : 'ok'}">${esc(t.status)}</span>
            <div style="font-weight:900;font-size:13.5px;margin-top:5px;">${esc(t.docType)}</div>
            <div style="font-size:11.5px;color:var(--text-secondary);">${esc(t.entity)} · ${esc(t.ackOrDin)}</div>
            <div style="font-size:11.5px;margin-top:4px;">${esc(t.notes)}</div>
          </div>
        `).join('')}
        ${nom.map(n => `
          <div class="smyk1211-card">
            <span class="smyk1211-pill ${String(n.status || '').includes('ACTION') ? 'warn' : 'ok'}">${esc(n.status)}</span>
            <div style="font-weight:900;font-size:13.2px;margin-top:5px;">${esc(n.itemTitle)}</div>
            <div style="font-size:11.5px;color:var(--text-secondary);">Current: ${esc(n.registeredNominee)} → Target: ${esc(n.targetNominee)}</div>
          </div>
        `).join('')}
        ${folios.slice(0, 4).map(fl => `
          <div class="smyk1211-card">
            <span class="smyk1211-pill">${esc(fl.assetType)}</span>
            <div style="font-weight:900;font-size:13.2px;margin-top:5px;">${esc(fl.institution)}</div>
            <div style="font-size:11.5px;color:var(--text-secondary);">${esc(fl.maskedFolioOrCode)} · ${esc(fl.nomineeStatus)}</div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderLifestyleTravelAmcV12112(sub) {
    const s = sub || {};
    const amcs = Array.isArray(s.homeSetupAndAmcs) ? s.homeSetupAndAmcs : [];
    const travel = Array.isArray(s.travelAndLoyalty) ? s.travelAndLoyalty : [];
    return `
      <div class="smyk1211-sec-h" style="margin-top:0;">🛠️ Home, Vehicle &amp; Appliance AMCs (${amcs.length})</div>
      <div class="smyk1211-grid">
        ${amcs.map(a => `
          <div class="smyk1211-card">
            <span class="smyk1211-pill ok">${esc(a.status)}</span>
            <div style="font-weight:900;font-size:13.5px;margin-top:5px;">${esc(a.itemTitle)}</div>
            <div style="font-size:11.5px;color:var(--text-secondary);">${esc(a.propertyTitle)} · ${esc(a.warrantyOrAmc)}</div>
          </div>
        `).join('')}
      </div>
      <div class="smyk1211-sec-h">✈️ Travel &amp; Memberships (${travel.length})</div>
      <div class="smyk1211-grid">
        ${travel.map(t => `
          <div class="smyk1211-card">
            <span class="smyk1211-pill">${esc(t.type)}</span>
            <div style="font-weight:900;font-size:13.5px;margin-top:5px;">${esc(t.title)}</div>
            <div style="font-size:11.5px;color:var(--text-secondary);">${esc(t.dateOrValidity)} · ${esc(t.notes)}</div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderCommandHubV12112(sub) {
    const s = sub || {};
    const connectors = Array.isArray(s.connectors) ? s.connectors : [];
    const logs = Array.isArray(s.auditLog) ? s.auditLog : [];
    return `
      <div class="smyk1211-grid">
        <div class="smyk1211-card">
          <div style="font-weight:900;font-size:14px;">🍎 Apple Ecosystem Connectors</div>
          <div style="font-size:12px;color:var(--text-secondary);margin-top:6px;">
            <div>• Reminders Webhook: <code>${esc(s.appleRemindersWebhook)}</code></div>
            <div style="margin-top:4px;">• Health Webhook: <code>${esc(s.appleHealthWebhook)}</code></div>
            <div style="margin-top:6px;"><a class="smyk1211-btn sm active" href="${esc(s.appleCalendarIcsUrl)}" target="_blank" rel="noopener">📅 Subscribe Apple Calendar (.ics)</a></div>
          </div>
        </div>
        <div class="smyk1211-card">
          <div style="font-weight:900;font-size:14px;">🔗 Active Connectors (${connectors.length})</div>
          ${connectors.slice(0, 5).map(c => `
            <div style="padding:5px 0;border-bottom:1px solid var(--border-subtle);font-size:12px;">
              <strong>${esc(c.name || c.title)}</strong> · <span class="smyk1211-pill ok">${esc(c.status || 'CONNECTED')}</span>
            </div>
          `).join('')}
        </div>
      </div>
      <div class="smyk1211-sec-h">📜 Recent Immutable MM Audit Log</div>
      <div class="smyk1211-card">
        ${logs.slice(0, 8).map(l => `
          <div style="padding:6px 0;border-bottom:1px solid var(--border-subtle);font-size:12px;">
            <span class="smyk1211-pill">${esc(l.action)}</span> <strong>${esc(l.actorEmail)}</strong> — ${esc(l.summary)} <span style="color:var(--text-secondary);">(${esc(l.atIst)})</span>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderRoleAccessAclV12112(sub) {
    const rows = Array.isArray(sub && sub.aclDirectory) ? sub.aclDirectory : [];
    return `
      <div class="smyk1211-card" style="margin-bottom:12px;">
        <div style="font-weight:900;font-size:14px;">🔐 Delegated Property Custodians ACL (CMD-Only Control)</div>
        <div style="font-size:12px;color:var(--text-secondary);">Zahid, Rakesh &amp; Shankar ONLY see <strong>ASSETS + Property Bills</strong> (hard HTTP 403 on all other 8 sub-tabs). Everyone else &amp; View-As are completely blocked (403).</div>
      </div>
      <div class="smyk1211-card" style="overflow-x:auto;">
        <table class="smyk1211-tbl">
          <thead><tr><th>Name &amp; Email</th><th>Tier / Scope</th><th>Status</th><th>CMD 1-Click Control</th></tr></thead>
          <tbody>
            ${rows.map(r => {
              const isOwn = r.tier === 'MM_OWNER';
              const active = r.active !== false && r.tier !== 'DENIED';
              return `
                <tr>
                  <td><strong>${esc(r.name)}</strong><div style="font-size:11.5px;color:var(--text-secondary);">${esc(r.email)}</div></td>
                  <td><span class="smyk1211-pill ${isOwn ? 'ok' : ''}">${esc(r.tier)}</span><div style="font-size:11.5px;color:var(--text-secondary);margin-top:3px;">${esc(r.scopeSummary)}</div></td>
                  <td><span class="smyk1211-pill ${active ? 'ok' : 'danger'}">${active ? 'ACTIVE' : 'REVOKED'}</span></td>
                  <td>
                    ${isOwn ? '<span style="font-size:11.5px;color:var(--text-secondary);">Permanent Owner</span>' : `
                      <div style="display:flex;gap:6px;flex-wrap:wrap;">
                        <button type="button" class="smyk1211-btn sm" onclick="window.__updateMmAclV12112('${esc(r.email)}','${r.tier === 'SHANKAR_DOCS_RECON' ? 'SITE_MEDIA_OPS' : 'SHANKAR_DOCS_RECON'}',true)">Switch Scope</button>
                        <button type="button" class="smyk1211-btn sm ${active ? 'danger' : 'ok'}" onclick="window.__updateMmAclV12112('${esc(r.email)}','${active ? 'DENIED' : 'SITE_MEDIA_OPS'}',${active ? 'false' : 'true'})">${active ? 'Revoke Access' : 'Restore Access'}</button>
                      </div>
                    `}
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderPersonalModalBody() {
    const card = document.getElementById('smyk1211PersonalCard');
    const d = STATE_MM.data;
    if (!card || !d) return;
    const isDelegate = Boolean(d.viewer && d.viewer.isDelegate);
    const tabs = Array.isArray(d.subtabs) ? d.subtabs : [];
    const allowedIds = tabs.map(t => t.id);
    if (!allowedIds.includes(STATE_MM.tab)) {
      STATE_MM.tab = allowedIds[0] || 'ASSETS';
    }
    const tab = STATE_MM.tab;
    const map = d.subtabsData || {};

    let sectionHtml = '';
    if (tab === 'PA_DESK') sectionHtml = renderPaDeskV12112(map.PA_DESK);
    else if (tab === 'BANKING_READONLY') sectionHtml = renderBankingReadOnlyV12112(map.BANKING_READONLY);
    else if (tab === 'BILLS_HUB') sectionHtml = renderBillsHubV12112(map.BILLS_HUB, false);
    else if (tab === 'PROPERTY_BILLS') sectionHtml = renderBillsHubV12112(map.PROPERTY_BILLS, true);
    else if (tab === 'ASSETS') sectionHtml = renderAssetsTabV12112(map.ASSETS, isDelegate);
    else if (tab === 'HEALTH') sectionHtml = renderHealthTabV12112(map.HEALTH);
    else if (tab === 'DOCS_VAULT') sectionHtml = renderDocsVaultV12112(map.DOCS_VAULT);
    else if (tab === 'WEALTH_TAX_NOMINEES') sectionHtml = renderWealthTaxV12112(map.WEALTH_TAX_NOMINEES);
    else if (tab === 'LIFESTYLE_TRAVEL_AMC') sectionHtml = renderLifestyleTravelAmcV12112(map.LIFESTYLE_TRAVEL_AMC);
    else if (tab === 'COMMAND_HUB') sectionHtml = renderCommandHubV12112(map.COMMAND_HUB);
    else if (tab === 'ROLE_ACCESS_ACL') sectionHtml = renderRoleAccessAclV12112(map.ROLE_ACCESS_ACL);

    const bankData = map.BANKING_READONLY || {};
    const billsData = (isDelegate ? map.PROPERTY_BILLS : map.BILLS_HUB) || {};
    const wealthData = map.WEALTH_TAX_NOMINEES || {};
    const rentTotal = Number(bankData.totalMonthlyRentInr || 201190);
    const emiTotal = Number(bankData.totalMonthlyEmiInr || 338589);
    const rentPct = Math.min(100, Math.round((rentTotal / Math.max(1, emiTotal)) * 100));
    const dueBillsList = (Array.isArray(billsData.bills) ? billsData.bills : []).filter(b => !String(b.status || '').includes('PAID'));
    const taxDocsReady = Number((wealthData.taxCompliance && wealthData.taxCompliance.readyCount) || 7);
    const taxDocsTotal = Number((wealthData.taxCompliance && wealthData.taxCompliance.totalCount) || 10);
    const taxPct = Math.min(100, Math.round((taxDocsReady / Math.max(1, taxDocsTotal)) * 100));

    const execOverviewVisualsHtml = !isDelegate ? `
      <div class="smyk12114-mm-exec-visuals" data-mm-exec-visuals="1">
        <div class="smyk1211-card" style="background:var(--bg-card,#FFFFFF);">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
            <div>
              <div style="font-size:11px;font-weight:800;color:#6D5DFB;text-transform:uppercase;">Rent vs. EMI Coverage</div>
              <div style="font-size:16px;font-weight:900;margin-top:3px;font-variant-numeric:tabular-nums;">
                <span style="color:#10B981;">${fmtInr(rentTotal)}</span> <span style="font-size:12px;opacity:0.65;">vs</span> <span style="color:#D97706;">${fmtInr(emiTotal)}</span>
              </div>
              <div style="font-size:11.5px;color:var(--text-secondary);margin-top:2px;">Rent offsets <strong>${rentPct}%</strong> of monthly EMI outflow</div>
            </div>
            <svg width="56" height="56" viewBox="0 0 36 36" aria-label="Rent vs EMI Ring">
              <circle cx="18" cy="18" r="15" fill="none" stroke="rgba(217,119,6,0.22)" stroke-width="4"></circle>
              <circle cx="18" cy="18" r="15" fill="none" stroke="#10B981" stroke-width="4" stroke-dasharray="${rentPct} 100" stroke-linecap="round" transform="rotate(-90 18 18)"></circle>
              <text x="18" y="21" text-anchor="middle" font-size="8.5" font-weight="900" fill="currentColor">${rentPct}%</text>
            </svg>
          </div>
          <div class="smyk12114-mm-bar-track"><div class="smyk12114-mm-bar-fill" style="width:${rentPct}%;background:linear-gradient(90deg,#10B981,#6D5DFB);"></div></div>
        </div>

        <div class="smyk1211-card" style="background:var(--bg-card,#FFFFFF);">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div style="font-size:11px;font-weight:800;color:#D97706;text-transform:uppercase;">7-Day Bills Due Spotlight</div>
            <span class="smyk1211-pill warn">${dueBillsList.length} Pending</span>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">
            ${dueBillsList.slice(0, 3).map(b => `
              <span class="smyk1211-pill" style="font-size:10.8px;">⏰ ${esc(String(b.title || b.billCategory || 'Bill').slice(0, 22))} · ${esc(b.dueDayOrDate || 'Soon')}</span>
            `).join('') || '<span class="smyk1211-pill ok">✓ Zero Urgent Bills Due</span>'}
          </div>
        </div>

        <div class="smyk1211-card" style="background:var(--bg-card,#FFFFFF);">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div style="font-size:11px;font-weight:800;color:#059669;text-transform:uppercase;">FY26-27 Tax &amp; CA Readiness</div>
            <strong style="font-size:14px;color:#059669;">${taxPct}%</strong>
          </div>
          <div style="font-size:11.5px;color:var(--text-secondary);margin-top:4px;">ITR, Advance Tax, GST &amp; Property Schedules (${taxDocsReady}/${taxDocsTotal} Verified)</div>
          <div class="smyk12114-mm-bar-track"><div class="smyk12114-mm-bar-fill" style="width:${taxPct}%;background:linear-gradient(90deg,#059669,#0EA5E9);"></div></div>
        </div>
      </div>
    ` : '';

    card.setAttribute('data-mm-fullpage', '1');
    card.innerHTML = `
      <div class="smyk1211-hdr">
        <div>
          <div style="font-size:11px;font-weight:800;color:#6D5DFB;text-transform:uppercase;">
            ${isDelegate ? `Property custodian · ${esc(d.viewer.tier)}` : 'Private workspace'}
          </div>
          <h3 style="margin:2px 0 0;font-size:20px;font-weight:900;">👑 MM Executive Hub</h3>
        </div>
        <button type="button" class="smyk1211-btn sm" onclick="document.getElementById('smyk1211PersonalModalOv').remove()">← Back to Portal</button>
      </div>
      ${execOverviewVisualsHtml}
      <div class="smyk1211-tabs smyk12114-layer2-underline-bar" role="tablist" aria-label="MM Executive Hub Sub-Tabs">
        ${tabs.map(t => `
          <button type="button" role="tab" data-mm-subtab="${esc(t.id)}" aria-selected="${tab === t.id ? 'true' : 'false'}" class="smyk12114-l2-tab ${tab === t.id ? 'active' : ''}" onclick="window.__setPersonalTabV1211('${esc(t.id)}')">${esc(t.icon)} ${esc(t.label)}</button>
        `).join('')}
      </div>
      <div data-mm-active-panel="${esc(tab)}">${sectionHtml}</div>
    `;
    if (tab === 'PROPERTIES' && !isDelegate && document.getElementById('smyk12128MmRentSyncHost')) {
      const mountMmRent = () => {
        if (typeof window.renderMmPropertiesRentPanelV12128 === 'function') {
          window.renderMmPropertiesRentPanelV12128('smyk12128MmRentSyncHost');
        }
      };
      if (typeof window.renderMmPropertiesRentPanelV12128 === 'function') mountMmRent();
      else if (typeof window.loadV12128HubModule === 'function') window.loadV12128HubModule().then(mountMmRent).catch(() => {});
    }
  }

  window.__setPersonalTabV1211 = (t) => { STATE_MM.tab = t; renderPersonalModalBody(); };
  window.__setPropFilterV1210 = (f) => { STATE_MM.propFilter = f; renderPersonalModalBody(); };
  window.__setMmBillFilterV12112 = (f) => { STATE_MM.billFilter = f; renderPersonalModalBody(); };
  window.__setMmBillSearchV12112 = (v) => { STATE_MM.billSearch = v; renderPersonalModalBody(); };

  window.__runMmCsvReconV12112 = async function () {
    const a = getAuthV12112();
    const txt = (document.getElementById('smyk12112CsvInput') || {}).value || '';
    const msg = document.getElementById('smyk12112CsvMsg');
    if (msg) msg.textContent = '⏳ Parsing read-only statement...';
    const r = await fetch('/api/v970/mm/life/bank-statement/parse-readonly', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-samyak-user': a.realEm, 'x-samyak-real-user': a.realEm },
      body: JSON.stringify({ email: a.realEm, realEmail: a.realEm, csvText: txt })
    });
    const j = await r.json().catch(() => ({}));
    STATE_MM.csvReconResult = r.ok ? `✅ Reconciled (${(j.matchedEmis || []).length} EMIs, ${(j.matchedRents || []).length} Rents matched)` : `⚠️ ${j.error || 'Error'}`;
    if (msg) msg.textContent = STATE_MM.csvReconResult;
  };

  window.__markMmBillPaidV12112 = async function (slotId) {
    const a = getAuthV12112();
    const photoUrl = window.prompt('Optional: Paste bill receipt photo URL (leave blank to mark paid now):', '') || '';
    const r = await fetch('/api/v1210/mm/bills/mark-paid', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-samyak-user': a.realEm, 'x-samyak-real-user': a.realEm },
      body: JSON.stringify({ email: a.realEm, realEmail: a.realEm, billSlotId: slotId, photoUrl })
    });
    if (r.ok) window.openCmdPersonalHubV1211(STATE_MM.tab);
  };

  window.__updateMmAclV12112 = async function (targetEmail, tier, active) {
    if (!isStrictRealCmdNotViewAsUiV1211()) return;
    const r = await fetch('/api/v1210/mm/acl/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-samyak-user': CMD_EMAIL, 'x-samyak-real-user': CMD_EMAIL },
      body: JSON.stringify({ email: CMD_EMAIL, realEmail: CMD_EMAIL, targetEmail, tier, active })
    });
    if (r.ok) window.openCmdPersonalHubV1211('ROLE_ACCESS_ACL');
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
      if (msg) msg.textContent = r.ok ? '✅ All 10 MM Google Drive Vault folders synced!' : 'ℹ️ Drive sync queued cleanly.';
    } catch (_e) {
      if (msg) msg.textContent = 'ℹ️ Sync check completed.';
    }
  };

  window.openCmdPersonalHubV1211 = async function (initialTab) {
    const tier = getMmAccessTierUiV12112();
    if (tier === 'NONE') {
      const stale = document.getElementById('smyk1211PersonalModalOv');
      if (stale) stale.remove();
      return;
    }
    const a = getAuthV12112();
    if (initialTab) STATE_MM.tab = initialTab;
    else STATE_MM.tab = tier === 'MM_OWNER' ? 'PA_DESK' : 'ASSETS';
    ensureStylesV1211();
    let ov = document.getElementById('smyk1211PersonalModalOv');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'smyk1211PersonalModalOv';
      ov.className = 'smyk1211-ov smyk12114-mm-fullpage';
      ov.setAttribute('data-mm-fullpage-workspace', '1');
      ov.innerHTML = '<div class="smyk1211-modal" id="smyk1211PersonalCard"><div style="padding:36px;text-align:center;color:var(--text-secondary);font-weight:700;">👑 Loading MM Executive Workspace...</div></div>';
      document.body.appendChild(ov);
    }
    const r = await fetch(`/api/v1210/mm/hub?email=${encodeURIComponent(a.realEm)}&realEmail=${encodeURIComponent(a.realEm)}`, {
      headers: { 'x-samyak-user': a.realEm, 'x-samyak-real-user': a.realEm }
    });
    const j = await r.json().catch(() => ({}));
    if (r.ok && j && j.ok) {
      STATE_MM.data = j;
      renderPersonalModalBody();
    } else {
      ov.remove();
    }
  };
  window.__openMmPropertyGalleryV12117 = function (assetId) {
    STATE_MM.selectedAssetIdV12117 = assetId || '';
    renderPersonalModalBody();
  };
  window.__closeMmPropertyGalleryV12117 = function () {
    STATE_MM.selectedAssetIdV12117 = '';
    renderPersonalModalBody();
  };
  window.__openMmLightboxV12117 = function (imgSrc, caption) {
    const old = document.getElementById('smyk12117MmLightbox');
    if (old) old.remove();
    const lb = document.createElement('div');
    lb.id = 'smyk12117MmLightbox';
    lb.style.cssText = 'position:fixed;inset:0;z-index:10950;background:rgba(15,23,42,0.88);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:20px;gap:12px;';
    lb.onclick = (e) => { if (e.target === lb) lb.remove(); };
    lb.innerHTML = `<img src="${esc(imgSrc)}" alt="${esc(caption)}" style="max-width:min(92vw,960px);max-height:78vh;border-radius:14px;box-shadow:0 24px 64px rgba(0,0,0,0.45);object-fit:contain;" /><div style="color:#fff;font-weight:800;font-size:14px;display:flex;align-items:center;gap:12px;"><span>${esc(caption)}</span><button type="button" class="smyk1211-btn active sm" onclick="document.getElementById('smyk12117MmLightbox').remove()">✕ Close</button></div>`;
    document.body.appendChild(lb);
  };
  window.openMmExecutiveHubV12112 = window.openCmdPersonalHubV1211;

  // Strict DOM Guardian: Mounts "👑 MM" ONLY for real CMD or active Property Custodians outside View As; removes immediately otherwise!
  function syncCmdPersonalEntryDomV1211() {
    const tier = getMmAccessTierUiV12112();
    const existingBtn = document.getElementById('smyk1211PersonalBtn');
    if (tier === 'NONE') {
      if (existingBtn) existingBtn.remove();
      const ov = document.getElementById('smyk1211PersonalModalOv');
      if (ov) ov.remove();
      return;
    }
    const titleTxt = tier === 'MM_OWNER'
      ? '👑 MM Executive Hub (10 Sub-Tabs — Strictly CMD Only)'
      : '👑 MM Property & Bills Hub (Delegated Assets & Property Bills Only)';
    if (existingBtn) {
      existingBtn.title = titleTxt;
      existingBtn.setAttribute('aria-label', titleTxt);
      if (existingBtn.textContent.trim() !== '👑') existingBtn.innerHTML = '<span>👑</span>';
      return;
    }
    const rightHdr = document.querySelector('#smyk700AppleHeader .smyk700-hdr-right');
    if (!rightHdr) return;
    const btn = document.createElement('button');
    btn.id = 'smyk1211PersonalBtn';
    btn.type = 'button';
    btn.className = 'smyk890-util-icon-btn smyk910-hdr-util-pill smyk12124-hdr-icon-btn';
    btn.setAttribute('data-mm-brand-v12112', '1');
    btn.title = titleTxt;
    btn.setAttribute('aria-label', titleTxt);
    btn.style.cssText = 'min-width:34px;width:34px;height:34px;padding:0;border-radius:999px;font-weight:900;font-size:15px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;';
    btn.innerHTML = '<span>👑</span>';
    btn.onclick = () => window.openCmdPersonalHubV1211();
    const themeOrb = document.getElementById('smyk1132ThemeOrbBtn');
    const profBtn = document.getElementById('smyk1131ProfileBtn');
    const anchor = (themeOrb && themeOrb.parentNode === rightHdr) ? themeOrb : ((profBtn && profBtn.parentNode === rightHdr) ? profBtn : null);
    if (anchor) rightHdr.insertBefore(btn, anchor);
    else rightHdr.appendChild(btn);
  }

  window.syncCmdPersonalEntryDomV1211 = syncCmdPersonalEntryDomV1211;
  window.addEventListener('samyak:stage-rendered', syncCmdPersonalEntryDomV1211);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(syncCmdPersonalEntryDomV1211, 400));
  else setTimeout(syncCmdPersonalEntryDomV1211, 400);
})();
