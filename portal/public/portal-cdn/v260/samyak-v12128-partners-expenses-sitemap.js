/* Samyak One Portal v12.1.28 — Lazy-Loaded UI Hub:
 *  1. Standalone `🤝 Partners` Vertical (100% PG SSOT, Resilient Zero-Vanish State, All Partner Support R2-R8)
 *  2. Brand-Owned Regular / Recurring Expenses Tracker (Strictly Brand-Owned + FOCO + Corporate Office)
 *  3. Phase 1 Sheet-Read Sunset Live Tracker & Async Write-Only Outbox Viewer
 *  4. `👑 MM` Properties Sync Panel (`Last Rent` & `Expected Rent` Inline Edit — CMD Only)
 */
(function initSamyakV12128Hub() {
  if (typeof window === 'undefined' || window.__SMYK_V12128_HUB_LOADED__) return;
  window.__SMYK_V12128_HUB_LOADED__ = true;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  // v12.1.53 (Gate 171): show royalty slabs as plain percentages (ROYALTY_15PCT -> 15%, 11%, 7.5%) — display only.
  function fmtRoyaltyV12153(rule) {
    var r = String(rule == null ? '' : rule).trim();
    if (!r) return '—';
    var m = r.match(/^ROYALTY_(\d+(?:[._]\d+)?)_?PCT$/i);
    if (m) return m[1].replace('_', '.') + '%';
    if (/^(ACTIVE_11_EARLY_15_STD|AUTO_11PCT_BY_3RD_ELSE_15PCT)$/i.test(r)) return '11% early · 15% standard';
    return r.replace(/(\d+(?:[._]\d+)?)_?PCT/gi, function (_x, n) { return n.replace('_', '.') + '%'; }).replace(/_/g, ' ');
  }
  window.fmtRoyaltyV12153 = fmtRoyaltyV12153;
  function inr(n) {
    return '₹' + Math.round(Number(n || 0)).toLocaleString('en-IN');
  }
  function getViewer() {
    var st = window.STATE || {};
    var v = (st.bootstrap && st.bootstrap.viewer) || st.viewer || {};
    var em = String(st.previewEmail || v.email || st.email || localStorage.getItem('smyk733_real_auth_email') || localStorage.getItem('smyk_user_email') || '').trim().toLowerCase();
    var realEm = String(v.realEmail || st.realEmail || em).trim().toLowerCase();
    return Object.assign({ email: em, realEmail: realEm, viewAsRole: st.viewAsRole || '' }, v);
  }
  // Global 10-second AbortController timeout helper so NO async module can ever hang on "Loading..."
  async function fetchJsonWithTimeoutV12128(url, opts, timeoutMs) {
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, timeoutMs || 10000) : null;
    try {
      var v = getViewer();
      var sep = url.indexOf('?') >= 0 ? '&' : '?';
      var full = url + sep + 'email=' + encodeURIComponent(v.email) + '&realEmail=' + encodeURIComponent(v.realEmail) + (v.viewAsRole ? '&viewAsRole=' + encodeURIComponent(v.viewAsRole) : '');
      var merged = Object.assign({ cache: 'no-store', credentials: 'same-origin' }, opts || {});
      merged.headers = Object.assign({ 'x-samyak-user': v.email, 'x-samyak-real-user': v.realEmail }, (opts && opts.headers) || {});
      if (ctrl) merged.signal = ctrl.signal;
      var r = await fetch(full, merged);
      var j = await r.json().catch(function () { return { ok: false, error: 'Invalid server response (' + r.status + ')' }; });
      return Object.assign({ _httpStatus: r.status }, j);
    } catch (err) {
      return { ok: false, timedOut: err && err.name === 'AbortError', error: (err && err.name === 'AbortError') ? 'Request timed out after 10 seconds — click Retry.' : (err && err.message) || 'Network error' };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
  window.fetchJsonWithTimeoutV12128 = fetchJsonWithTimeoutV12128;

  function injectStyles() {
    if (document.getElementById('smyk12128HubStyles')) return;
    var st = document.createElement('style');
    st.id = 'smyk12128HubStyles';
    st.textContent = [
      '.smyk12128-wrap{box-sizing:border-box;width:100%;max-width:100%;overflow-x:hidden;margin:0;background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:16px;box-shadow:0 6px 20px rgba(15,23,42,.05);font-family:system-ui,-apple-system,sans-serif;color:#0f172a;}',
      '.smyk12128-wrap *{box-sizing:border-box;max-width:100%;}',
      '.smyk12128-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin:10px 0 12px;width:100%;}',
      '.smyk12128-kpi{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:10px 12px;min-width:0;}',
      '.smyk12128-kpi .lbl{font-size:11px;font-weight:800;color:#475569;text-transform:uppercase;}',
      '.smyk12128-kpi .val{font-size:20px;font-weight:900;margin-top:3px;}',
      '.smyk12128-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 12px;width:100%;}',
      '.smyk12128-tab{padding:7px 11px;border-radius:999px;border:1px solid #cbd5e1;background:#f8fafc;color:#1e293b;font-size:11.8px;font-weight:800;cursor:pointer;}',
      '.smyk12128-tab.active{background:#0f766e;color:#fff;border-color:#0f766e;}',
      '.smyk12128-btn{padding:6px 11px;border-radius:9px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-size:12px;font-weight:800;cursor:pointer;}',
      '.smyk12128-btn.primary{background:#0f766e;color:#fff;border-color:#0f766e;}',
      '.smyk12128-btn.indigo{background:#4338ca;color:#fff;border-color:#4338ca;}',
      '.smyk12128-in{padding:6px 9px;border-radius:8px;border:1px solid #cbd5e1;font-size:12px;background:#fff;color:#0f172a;}',
      '.smyk12128-tbl{width:100%;border-collapse:collapse;font-size:12px;}',
      '.smyk12128-tbl th,.smyk12128-tbl td{padding:8px 9px;border-bottom:1px solid #e2e8f0;text-align:left;}',
      '.smyk12128-tbl th{background:#f8fafc;font-weight:800;color:#334155;}',
      '.smyk12128-pill{display:inline-block;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:800;}',
      '.smyk12128-pill.ok{background:#dcfce7!important;color:#166534!important;border:1px solid #16A34A!important;}',
      '.smyk12128-pill.warn{background:#fef3c7!important;color:#92400e!important;border:1px solid #D97706!important;}',
      '.smyk12128-pill.bad{background:#fee2e2!important;color:#991b1b!important;border:1px solid #DC2626!important;}',
      '.smyk12128-pill.blue{background:#dbeafe!important;color:#1e40af!important;border:1px solid #2563EB!important;}'
    ].join('');
    document.head.appendChild(st);
  }

  // =========================================================================
  // 1. STANDALONE `🤝 PARTNERS` VERTICAL (ZERO-VANISH PG SSOT CACHE)
  // =========================================================================
  var LAST_GOOD_PARTNERS_V12128 = null;

  window.renderPartnersVerticalV12128 = async function (hostElOrId, opts) {
    injectStyles();
    var host = typeof hostElOrId === 'string' ? document.getElementById(hostElOrId) : hostElOrId;
    if (!host) return;
    opts = opts || {};
    var state = {
      subTab: opts.subTab || 'DIRECTORY',
      q: '',
      statusFilter: 'Active', // v12.1.40: Deal-Done sales leads are a separate pipeline chip
      commAudience: 'Active',
      selectedPartner360: null,
      p360Tab: 'OVERVIEW',
      toast: '',
      certResult: null,
      data: LAST_GOOD_PARTNERS_V12128
    };

    async function refresh(silent) {
      if (!state.data && !silent) {
        host.innerHTML = '<div class="smyk12128-wrap">Loading 🤝 Partners Hub…</div>';
      }
      var res = await fetchJsonWithTimeoutV12128('/api/v12128/partners/hub', {}, 10000);
      // Zero-Vanish Guard: Never overwrite hydrated Partner UI state on transient errors, timeouts, 403s, or empty responses!
      if (res && res.ok && Array.isArray(res.partnerDirectory) && res.partnerDirectory.length > 0) {
        LAST_GOOD_PARTNERS_V12128 = res;
        state.data = res;
      } else if (!state.data) {
        host.innerHTML =
          '<div class="smyk12128-wrap" style="border-left:4px solid #dc2626;">' +
            '<div style="font-weight:900;color:#991b1b;margin-bottom:6px;">⚠️ Unable to load Partners Hub</div>' +
            '<div style="font-size:12.5px;color:#475569;margin-bottom:10px;">' + esc((res && res.error) || 'Temporary connectivity issue.') + '</div>' +
            '<button type="button" class="smyk12128-btn primary" id="smyk12128PartnersRetryBtn">🔄 Retry</button>' +
          '</div>';
        var rb = host.querySelector('#smyk12128PartnersRetryBtn');
        if (rb) rb.onclick = function () { refresh(false); };
        return;
      }
      render();
    }

    function render() {
      var d = state.data || {};
      var c = d.counts || {};
      var dir = Array.isArray(d.partnerDirectory) ? d.partnerDirectory : [];
      var stCounts = d.statusCounts || {
        Active: dir.filter(function (x) { return x.status === 'Active'; }).length,
        Hold: dir.filter(function (x) { return x.status === 'Hold'; }).length,
        Closed: dir.filter(function (x) { return x.status === 'Closed'; }).length,
        'Deal Done': dir.filter(function (x) { return x.status === 'Deal Done'; }).length,
        ActivePlusDealDone: dir.filter(function (x) { return x.status === 'Active' || x.status === 'Deal Done'; }).length,
        All: dir.length
      };
      var statusColorHex = function (st) {
        if (st === 'Active') return '#16A34A';
        if (st === 'Hold') return '#D97706';
        if (st === 'Closed') return '#DC2626';
        if (st === 'Deal Done') return '#2563EB';
        return '#475569';
      };
      var statusBadgeClass = function (st) {
        if (st === 'Active') return 'ok';
        if (st === 'Hold') return 'warn';
        if (st === 'Closed') return 'bad';
        if (st === 'Deal Done') return 'blue';
        return '';
      };
      var statusBadgeStyle = function (st) {
        if (st === 'Active') return 'background:#dcfce7!important;color:#166534!important;border:1px solid #16A34A!important;';
        if (st === 'Hold') return 'background:#fef3c7!important;color:#92400e!important;border:1px solid #D97706!important;';
        if (st === 'Closed') return 'background:#fee2e2!important;color:#991b1b!important;border:1px solid #DC2626!important;';
        if (st === 'Deal Done') return 'background:#dbeafe!important;color:#1e40af!important;border:1px solid #2563EB!important;';
        return 'background:#f1f5f9;color:#334155;';
      };
      var audOptsAll = [
        { id: 'Active', color: '#16A34A', cnt: stCounts.Active },
        { id: 'Hold', color: '#D97706', cnt: stCounts.Hold },
        { id: 'Closed', color: '#DC2626', cnt: stCounts.Closed },
        { id: 'All', color: '#475569', cnt: stCounts.All }
      ];
      var selAudTop = audOptsAll.find(function (a) { return a.id === state.commAudience; }) || audOptsAll[0];
      var renderBroadcastBar = function () {
        return '<div style="background:#f0fdfa;border:1px solid #99f6e4;border-radius:12px;padding:10px 12px;margin-bottom:10px;" data-partner-comm-composer="1">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">' +
            '<div style="font-weight:900;font-size:13px;color:#0f766e;">📣 Partner Broadcast &amp; Notice Audience (Default: Active · Live Preview: ' + Number(selAudTop.cnt || 0) + ' ' + esc(selAudTop.id) + ' Partners)</div>' +
            '<div style="display:flex;gap:5px;flex-wrap:wrap;">' +
              audOptsAll.map(function (a) {
                var on = state.commAudience === a.id;
                return '<button type="button" data-comm-aud="' + esc(a.id) + '" style="padding:4px 10px;border-radius:999px;font-size:11px;font-weight:800;cursor:pointer;border:1.5px solid ' + a.color + ';background:' + (on ? a.color : '#fff') + ';color:' + (on ? '#fff' : a.color) + ';">' + esc(a.id) + ' (' + Number(a.cnt || 0) + ')</button>';
              }).join('') +
            '</div>' +
          '</div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">' +
            '<select id="smyk12128CommChan" class="smyk12128-in"><option value="WhatsApp + Portal Notice">WhatsApp + Portal Notice</option><option value="Email Broadcast">Email Broadcast</option><option value="Partner Review Meeting Invite">Partner Review Meeting Invite</option></select>' +
            '<input id="smyk12128CommSubj" class="smyk12128-in" style="min-width:170px;" placeholder="Notice / Broadcast Subject">' +
            '<input id="smyk12128CommMsg" class="smyk12128-in" style="flex:1;min-width:210px;" placeholder="Message for ' + esc(selAudTop.id) + ' partner branches...">' +
            '<button type="button" class="smyk12128-btn primary" id="smyk12128CommSendBtn" data-rec-cnt="' + Number(selAudTop.cnt || 0) + '">🚀 Broadcast (' + Number(selAudTop.cnt || 0) + ')</button>' +
          '</div>' +
        '</div>';
      };
      var filteredDir = dir.filter(function (p) {
        if (state.statusFilter === 'ACTIVE_AND_DEAL_DONE') {
          if (p.status !== 'Active' && p.status !== 'Deal Done') return false;
        } else if (state.statusFilter !== 'ALL' && String(p.status || '').toLowerCase() !== state.statusFilter.toLowerCase()) {
          return false;
        }
        if (state.q && (String(p.branchCode + ' ' + p.city + ' ' + p.state + ' ' + p.contactPerson).toLowerCase().indexOf(state.q.toLowerCase()) < 0)) return false;
        return true;
      });
      var tickets = Array.isArray(d.tickets) ? d.tickets : [];
      var moms = Array.isArray(d.moms) ? d.moms : [];
      var kits = Array.isArray(d.welcomeKits) ? d.welcomeKits : [];
      var escs = Array.isArray(d.escalationsOver48h) ? d.escalationsOver48h : [];
      var archStu = Array.isArray(d.verifiedArchiveCertStudents) ? d.verifiedArchiveCertStudents : [];

      var bodyHtml = '';
      // v12.1.50 Pages-Not-Popups: My Branch · Partner 360° · Hiring Copilot are native Partners sub-tabs.
      var pages12150 = (window.SamyakPagesV12150 && window.SamyakPagesV12150.tabsFor('PARTNERS')) || [];
      var isPage12150 = Boolean(window.SamyakPagesV12150 && window.SamyakPagesV12150.has('PARTNERS', state.subTab));
      if (isPage12150) {
        bodyHtml = '<div id="smyk12150PartnerPageHost"></div>';
      } else if (state.subTab === 'DIRECTORY') {
        // v12.1.40 Cross-View SSOT pills: Active / Hold / Closed / All (= samyak_partner_master_ssot_v12135, excl. Brand-Owned)
        var pillDef = [
          { id: 'Active', label: 'Active', cnt: stCounts.Active, color: '#16A34A' },
          { id: 'Hold', label: 'Hold', cnt: stCounts.Hold, color: '#D97706' },
          { id: 'Closed', label: 'Closed', cnt: stCounts.Closed, color: '#DC2626' },
          { id: 'ALL', label: 'All Partners', cnt: stCounts.All, color: '#475569' }
        ];
        var csV12140 = d.centersSsotV12140 || null;
        bodyHtml =
          renderBroadcastBar() +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;align-items:center;" data-partner-status-pills="1">' +
            pillDef.map(function (pd) {
              var on = state.statusFilter === pd.id;
              return '<button type="button" data-pstatus-pill="' + esc(pd.id) + '" style="padding:5px 11px;border-radius:999px;font-size:11.5px;font-weight:800;cursor:pointer;border:1.5px solid ' + pd.color + ';background:' + (on ? pd.color : '#fff') + ';color:' + (on ? '#fff' : pd.color) + ';">' + esc(pd.label) + ' (' + Number(pd.cnt || 0) + ')</button>';
            }).join('') +
            (Number(stCounts.PipelineDealDone || 0) > 0 ? '<button type="button" data-ptab="ONBOARDING_WORKFLOW" data-v12140-pipeline-chip="1" title="Deal-Done SALES LEADS (franchise_b2b_leads_v854) — not yet live, never counted in Partner totals" style="padding:5px 11px;border-radius:999px;font-size:11.5px;font-weight:800;cursor:pointer;border:1.5px dashed #2563EB;background:#eff6ff;color:#1e40af;">🧭 Pipeline · Deal Done, not live (' + Number(stCounts.PipelineDealDone || 0) + ')</button>' : '') +
            (csV12140 ? '<span data-v12140-centers-formula="1" style="font-size:11px;color:#475569;font-weight:700;">' + esc(csV12140.formula || '') + '</span>' : '') +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">' +
            '<input id="smyk12128PDirQ" class="smyk12128-in" placeholder="Search Partner branch, city, contact..." value="' + esc(state.q) + '" style="min-width:220px;flex:1;max-width:360px;">' +
            '<button type="button" class="smyk12128-btn primary" id="smyk12128PDirApply">Search</button>' +
            '<span style="font-size:11.5px;color:#475569;align-self:center;font-weight:700;">💡 Click any Partner row to open 6-Tab Partner 360° Workspace</span>' +
          '</div>' +
          '<div style="width:100%;overflow-x:auto;max-height:420px;"><table class="smyk12128-tbl"><thead><tr><th>Partner Center</th><th>City / State</th><th>Status</th><th>Contact Person</th><th>Support Official</th><th>Royalty Rule</th><th>360°</th></tr></thead><tbody>' +
          filteredDir.slice(0, 150).map(function (p) {
            var stCol = statusColorHex(p.status);
            var stCls = statusBadgeClass(p.status);
            return '<tr data-open-p360="' + esc(p.branchCode) + '" style="cursor:pointer;border-left:4px solid ' + stCol + ';"><td><strong style="color:#0f766e;text-decoration:underline;">' + esc(p.branchCode) + '</strong></td><td>' + esc(p.city) + ' · ' + esc(p.state) + '</td><td><span class="smyk12128-pill ' + stCls + '" data-partner-status="' + esc(p.status) + '" style="' + statusBadgeStyle(p.status) + '">' + esc(p.status) + '</span></td><td>' + esc(p.contactPerson || 'Partner') + '</td><td>' + esc(p.supportOfficial) + '</td><td>' + esc(fmtRoyaltyV12153(p.royaltyRule)) + '</td><td><button type="button" class="smyk12128-btn" style="padding:3px 8px;font-size:11px;" data-open-p360="' + esc(p.branchCode) + '">🔭 360°</button></td></tr>';
          }).join('') +
          '</tbody></table></div>';
      } else if (state.subTab === 'ONBOARDING_WORKFLOW') {
        // v12.1.40: onboarding pipeline = Deal-Done sales leads (separate from the partner directory)
        var dealDoneRows = (Array.isArray(d.pipelineDealDone) ? d.pipelineDealDone : []).map(function (x) {
          return { branchCode: (x.state || 'IN') + ' - ' + (x.city || 'New Center') + ' - ' + (x.investorName || x.leadId), contactPerson: x.investorName || '', supportOfficial: x.owner || '', status: 'Deal Done', city: x.city || '', state: x.state || '' };
        });
        bodyHtml =
          '<div style="background:#eff6ff;border:1px solid #93c5fd;border-radius:12px;padding:12px;margin-bottom:10px;" data-partner-onboarding-workflow="1">' +
            '<div style="font-weight:900;color:#1e40af;font-size:14px;margin-bottom:4px;">🚀 Partner Launch &amp; Onboarding Workflow (' + dealDoneRows.length + ' Deal-Done Centers)</div>' +
            '<div style="font-size:12px;color:#334155;">5-Stage Pipeline: <strong>1. Deal Done (Blue)</strong> → <strong>2. Agreement Signed</strong> → <strong>3. Center Setup &amp; Branding</strong> → <strong>4. Welcome Kit &amp; 777 SIM</strong> → <strong>5. Center Live (Green)</strong></div>' +
          '</div>' +
          '<div style="width:100%;overflow-x:auto;max-height:420px;"><table class="smyk12128-tbl"><thead><tr><th>Center / Investor</th><th>Stage Badge</th><th>1. Deal Done</th><th>2. Agreement</th><th>3. Setup</th><th>4. Welcome Kit</th><th>5. Go-Live</th><th>360°</th></tr></thead><tbody>' +
          dealDoneRows.slice(0, 80).map(function (p) {
            return '<tr data-open-p360="' + esc(p.branchCode) + '" style="cursor:pointer;border-left:4px solid #2563EB;"><td><strong>' + esc(p.branchCode) + '</strong><div style="font-size:11px;color:#64748b;">' + esc(p.contactPerson) + ' · ' + esc(p.supportOfficial) + '</div></td><td><span class="smyk12128-pill blue" data-partner-status="Deal Done" style="' + statusBadgeStyle('Deal Done') + '">Deal Done</span></td><td>✅ Done</td><td>⏳ In Review</td><td>⏳ Pending</td><td>📦 Queued</td><td>🎯 Launch</td><td><button type="button" class="smyk12128-btn" style="padding:3px 8px;font-size:11px;" data-open-p360="' + esc(p.branchCode) + '">🔭 360°</button></td></tr>';
          }).join('') + '</tbody></table></div>';
      } else if (state.subTab === 'ALL_BRANCHES_STATUS') {
        bodyHtml =
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin-bottom:10px;" data-partner-all-branches="1">' +
            '<div class="smyk12128-kpi" style="border-top:3px solid #16A34A;"><div class="lbl">Active Centers</div><div class="val" style="color:#16A34A;">' + stCounts.Active + '</div></div>' +
            '<div class="smyk12128-kpi" style="border-top:3px solid #2563EB;"><div class="lbl">Pipeline · Deal Done (not live)</div><div class="val" style="color:#2563EB;">' + Number(stCounts.PipelineDealDone || 0) + '</div></div>' +
            '<div class="smyk12128-kpi" style="border-top:3px solid #D97706;"><div class="lbl">On Hold</div><div class="val" style="color:#D97706;">' + stCounts.Hold + '</div></div>' +
            '<div class="smyk12128-kpi" style="border-top:3px solid #DC2626;"><div class="lbl">Closed</div><div class="val" style="color:#DC2626;">' + stCounts.Closed + '</div></div>' +
          '</div>' +
          '<div style="width:100%;overflow-x:auto;max-height:420px;"><table class="smyk12128-tbl"><thead><tr><th>Branch Code</th><th>City / State</th><th>Status</th><th>Support Official</th><th>Royalty Rule</th><th>360°</th></tr></thead><tbody>' +
          dir.slice(0, 180).map(function (p) {
            return '<tr data-open-p360="' + esc(p.branchCode) + '" style="cursor:pointer;border-left:4px solid ' + statusColorHex(p.status) + ';"><td><strong>' + esc(p.branchCode) + '</strong></td><td>' + esc(p.city) + ' · ' + esc(p.state) + '</td><td><span class="smyk12128-pill ' + statusBadgeClass(p.status) + '" data-partner-status="' + esc(p.status) + '" style="' + statusBadgeStyle(p.status) + '">' + esc(p.status) + '</span></td><td>' + esc(p.supportOfficial) + '</td><td>' + esc(fmtRoyaltyV12153(p.royaltyRule)) + '</td><td><button type="button" class="smyk12128-btn" style="padding:3px 8px;font-size:11px;" data-open-p360="' + esc(p.branchCode) + '">🔭 360°</button></td></tr>';
          }).join('') + '</tbody></table></div>';
      } else if (state.subTab === 'STAFF_ONB_L1') {
        bodyHtml =
          '<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:12px;padding:12px;margin-bottom:10px;" data-partner-staff-onb-l1="1">' +
            '<div style="font-weight:900;font-size:14px;color:#0f766e;">🛡️ Non-Brand-Owned / Partner Staff Onboarding (Priyanka L1 → Admin Final Approval / Override)</div>' +
            '<div style="font-size:12px;color:#475569;margin-top:3px;">Priyanka Joshi completes 1st-level verification; Monika, Meghna &amp; CMD approve or override anytime. Rakesh (HR) is strictly 403 isolated.</div>' +
          '</div>' +
          '<div id="smyk12128PartnerOnbHost">Loading Non-Brand-Owned Staff Onboarding Queue...</div>';
      } else if (state.subTab === 'COMMS') {
        bodyHtml = renderBroadcastBar();
      } else if (state.subTab === 'SUPPORT') {
        bodyHtml =
          '<div style="background:#f0fdfa;border:1px solid #99f6e4;border-radius:12px;padding:12px;margin-bottom:12px;">' +
            '<div style="font-weight:900;color:#0f766e;margin-bottom:8px;">➕ Raise 4-Category Partner Support Ticket (Auto Enrolment ID Diagnostic + Courier Tracking #)</div>' +
            '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;margin-bottom:8px;">' +
              '<select id="smyk12128TkCat" class="smyk12128-in"><option value="Meeting">Meeting</option><option value="Certificates">Certificates</option><option value="Hiring">Hiring</option><option value="Placement Support">Placement Support</option></select>' +
              '<input id="smyk12128TkBr" class="smyk12128-in" placeholder="Partner Branch" value="RJ - Jaipur - Chomu">' +
              '<input id="smyk12128TkEid" class="smyk12128-in" placeholder="Optional Enrolment ID (e.g. 2605-21932)">' +
              '<input id="smyk12128TkTrack" class="smyk12128-in" placeholder="Welcome Kit Courier Tracking #">' +
            '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
              '<input id="smyk12128TkSubj" class="smyk12128-in" style="flex:1;min-width:220px;" placeholder="Ticket subject / requirement...">' +
              '<button type="button" class="smyk12128-btn primary" id="smyk12128TkCreateBtn">Save Ticket</button>' +
            '</div>' +
          '</div>' +
          '<div style="overflow:auto;"><table class="smyk12128-tbl"><thead><tr><th>Ticket / Category</th><th>Branch</th><th>Subject &amp; Courier #</th><th>Owner &amp; SLA</th><th>Status</th><th>Action</th></tr></thead><tbody>' +
          tickets.map(function (t) {
            var cls = t.status === 'RESOLVED' ? 'ok' : (t.escalatedToCmd ? 'bad' : 'warn');
            return '<tr><td><strong>' + esc(t.ticketId) + '</strong><div style="font-size:11px;color:#64748b;">' + esc(t.category) + '</div></td><td>' + esc(t.branch) + '</td><td><strong>' + esc(t.subject) + '</strong>' + (t.enrolmentId ? '<div>EID: <code>' + esc(t.enrolmentId) + '</code></div>' : '') + (t.courierTrackingNo ? '<div style="color:#0f766e;font-weight:700;">📦 Courier: ' + esc(t.courierTrackingNo) + '</div>' : '') + '</td><td>' + esc(t.assignedTo) + (t.escalatedToCmd ? ' <span class="smyk12128-pill bad">&gt;48h → CMD</span>' : '') + '</td><td><span class="smyk12128-pill ' + cls + '">' + esc(t.status) + '</span></td><td>' + (t.status !== 'RESOLVED' ? '<button type="button" class="smyk12128-btn primary" style="padding:3px 8px;font-size:11px;" data-res-tk="' + esc(t.ticketId) + '">✅ Resolve</button>' : esc(t.resolutionNote || 'Done')) + '</td></tr>';
          }).join('') + '</tbody></table></div>';
      } else if (state.subTab === 'KITS_MOMS') {
        bodyHtml =
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:12px;">' +
            '<div style="border:1px solid #e2e8f0;border-radius:12px;padding:12px;">' +
              '<div style="font-weight:900;margin-bottom:8px;">📦 Welcome Kit &amp; Courier Tracking (Partner Support!R2)</div>' +
              kits.map(function (k) {
                return '<div style="padding:8px 0;border-bottom:1px solid #f1f5f9;"><strong>' + esc(k.branch) + '</strong> · <span class="smyk12128-pill ok">' + esc(k.status) + '</span><div style="font-size:11.5px;color:#0f766e;font-weight:800;">' + esc(k.courierPartner) + ' · Tracking #: ' + esc(k.trackingNo) + '</div><div style="font-size:11px;color:#64748b;">' + esc(k.itemsSummary) + '</div></div>';
              }).join('') +
            '</div>' +
            '<div style="border:1px solid #e2e8f0;border-radius:12px;padding:12px;">' +
              '<div style="font-weight:900;margin-bottom:8px;">📝 Partner Review Meeting MOMs &amp; &gt;48h Escalations (' + escs.length + ')</div>' +
              moms.map(function (m) {
                return '<div style="padding:8px 0;border-bottom:1px solid #f1f5f9;"><strong>' + esc(m.branch) + '</strong> (' + esc(m.meetingDate) + ')<div style="font-size:12px;margin-top:2px;">' + esc(m.summary) + '</div><div style="font-size:11px;color:#475569;">Actions: ' + esc(m.actionItems) + '</div></div>';
              }).join('') +
            '</div>' +
          '</div>';
      } else if (state.subTab === 'CERTS_ARCHIVE') {
        bodyHtml =
          '<div style="margin-bottom:12px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">' +
            '<input id="smyk12128CertEidIn" class="smyk12128-in" placeholder="Check Enrolment ID (e.g. 2605-21932)" style="min-width:240px;">' +
            '<button type="button" class="smyk12128-btn primary" id="smyk12128CertCheckBtn">🔍 Dual Cert Gate Check (₹0 Due + Completion)</button>' +
          '</div>' +
          (state.certResult ? '<div style="margin-bottom:12px;padding:10px;border-radius:10px;background:#ecfdf5;border:1px solid #6ee7b7;font-size:12px;font-weight:800;">' + esc(JSON.stringify(state.certResult)) + '</div>' : '') +
          '<div style="font-weight:900;margin-bottom:6px;">✅ Verified ₹0-Due Archive Students — PrintOK Fast-Track (Partner Support!R5)</div>' +
          '<table class="smyk12128-tbl"><thead><tr><th>Enrolment ID</th><th>Partner Branch</th><th>Ticket Ref</th><th>Total / Paid / Due</th><th>Status</th></tr></thead><tbody>' +
          archStu.map(function (s) {
            return '<tr><td><code>' + esc(s.enrolmentId) + '</code></td><td>' + esc(s.branch) + '</td><td>' + esc(s.ticketRef) + '</td><td>' + inr(s.totalFeeRs) + ' / ' + inr(s.paidFeeRs) + ' / <strong>₹0</strong></td><td><span class="smyk12128-pill ok">PrintOK Fast-Track</span></td></tr>';
          }).join('') + '</tbody></table>';
      } else if (state.subTab === 'ONB_ROYALTY') {
        bodyHtml =
          '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px;">' +
            '<button type="button" class="smyk12128-btn indigo" onclick="if(window.launchFranchiseRoyaltyCalcV12127)window.launchFranchiseRoyaltyCalcV12127();">🏛️ Open Monthly Automated Royalty Calculator (Franchise!R85)</button>' +
            '<button type="button" class="smyk12128-btn primary" onclick="if(window.loadPulseHrmsModuleV12127)window.loadPulseHrmsModuleV12127().then(()=>window.mountSamyakPulseCockpitV12127&&window.mountSamyakPulseCockpitV12127(\'smyk12128PartnerOnbHost\',{initialTab:\'onboarding\'}))">⏳ Load Non-Brand-Owned Onboarding (Priyanka L1 / Admin Approve)</button>' +
          '</div>' +
          '<div id="smyk12128PartnerOnbHost" style="font-size:12.5px;color:#475569;margin-bottom:12px;">Click above to inspect Non-Brand-Owned Staff Onboarding Queue (Priyanka 1st-level review → Monika/Meghna/CMD final approval or override) or Monthly Royalty Calculator.</div>' +
          '<div id="smyk12129PartnerExamRoyaltyHost">Loading Third-Party &amp; Govt Exam Fee Royalty Deductions (Partner Support!R9)...</div>';
      }

      host.innerHTML =
        '<div class="smyk12128-wrap" data-v12128-partners-hub="1" data-partners-rows="' + dir.length + '">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">' +
            '<div><div style="font-size:18px;font-weight:900;color:#0f766e;">🤝 Partners — Existing Franchises &amp; Partner Support</div>' +
            '<div style="font-size:12px;color:#475569;">Existing franchise partners · support by Priyanka Joshi &amp; Girish Goyal</div></div>' +
            '<button type="button" class="smyk12128-btn" id="smyk12128PartnersRefreshBtn">🔄 Sync PG</button>' +
          '</div>' +
          (state.toast ? '<div style="margin:8px 0;padding:8px 10px;border-radius:9px;background:#ecfdf5;border:1px solid #6ee7b7;font-size:12px;font-weight:800;color:#065f46;">' + esc(state.toast) + '</div>' : '') +
          '<div class="smyk12128-kpis">' +
            '<div class="smyk12128-kpi"><div class="lbl">Partner Centers</div><div class="val" style="color:#0f766e;">' + Number(c.partnerDirectoryCount || dir.length) + '</div></div>' +
            '<div class="smyk12128-kpi"><div class="lbl">Open Tickets</div><div class="val" style="color:#d97706;">' + Number(c.openTicketsCount || 0) + '</div></div>' +
            '<div class="smyk12128-kpi"><div class="lbl">&gt;48h Escalations</div><div class="val" style="color:#dc2626;">' + Number(c.escalationsOver48hCount || 0) + '</div></div>' +
            '<div class="smyk12128-kpi"><div class="lbl">Meeting MOMs</div><div class="val">' + Number(c.momsCount || moms.length) + '</div></div>' +
            '<div class="smyk12128-kpi"><div class="lbl">Welcome Kits</div><div class="val">' + Number(c.welcomeKitsCount || kits.length) + '</div></div>' +
          '</div>' +
          '<div class="smyk12128-tabs">' +
            '<button type="button" class="smyk12128-tab ' + (state.subTab === 'DIRECTORY' ? 'active' : '') + '" data-ptab="DIRECTORY">🤝 Partner Directory (' + dir.length + ')</button>' +
            '<button type="button" class="smyk12128-tab ' + (state.subTab === 'ONBOARDING_WORKFLOW' ? 'active' : '') + '" data-ptab="ONBOARDING_WORKFLOW">🚀 Onboarding Pipeline (' + Number(stCounts.PipelineDealDone || 0) + ')</button>' +
            '<button type="button" class="smyk12128-tab ' + (state.subTab === 'ALL_BRANCHES_STATUS' ? 'active' : '') + '" data-ptab="ALL_BRANCHES_STATUS">🏢 All Branches &amp; Status (' + dir.length + ')</button>' +
            '<button type="button" class="smyk12128-tab ' + (state.subTab === 'STAFF_ONB_L1' ? 'active' : '') + '" data-ptab="STAFF_ONB_L1">🛡️ Partner Staff Onboarding (L1)</button>' +
            '<button type="button" class="smyk12128-tab ' + (state.subTab === 'SUPPORT' ? 'active' : '') + '" data-ptab="SUPPORT">🎫 4-Cat Support Desk (' + tickets.length + ')</button>' +
            '<button type="button" class="smyk12128-tab ' + (state.subTab === 'KITS_MOMS' ? 'active' : '') + '" data-ptab="KITS_MOMS">📦 Welcome Kits &amp; MOMs</button>' +
            '<button type="button" class="smyk12128-tab ' + (state.subTab === 'CERTS_ARCHIVE' ? 'active' : '') + '" data-ptab="CERTS_ARCHIVE">🏅 Dual Cert Gate &amp; Archive</button>' +
            '<button type="button" class="smyk12128-tab ' + (state.subTab === 'ONB_ROYALTY' ? 'active' : '') + '" data-ptab="ONB_ROYALTY">🏛️ Royalty &amp; Exam Deductions (R85+R9)</button>' +
            pages12150.map(function (pg) { return '<button type="button" class="smyk12128-tab ' + (state.subTab === pg.id ? 'active' : '') + '" data-ptab="' + pg.id + '">' + pg.icon + ' ' + esc(pg.label) + '</button>'; }).join('') +
          '</div>' +
          bodyHtml +
          (state.selectedPartner360 ? (function () {
            var p = state.selectedPartner360;
            var pTabs = [
              ['OVERVIEW', '1. Overview'],
              ['MILESTONES', '2. Onboarding Milestones'],
              ['STUDENTS_REV', '3. Students & Revenue'],
              ['TICKETS', '4. Support Tickets'],
              ['ROYALTY', '5. Royalty & Ledger'],
              ['DOCS', '6. Documents']
            ];
            var pTickets = tickets.filter(function (t) { return String(t.branch || '').toLowerCase().indexOf(String(p.city || p.branchCode || '').toLowerCase()) >= 0; });
            var pBody = state.p360Tab === 'OVERVIEW'
              ? '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;"><div><strong>Branch Code:</strong> ' + esc(p.branchCode) + '</div><div><strong>City / State:</strong> ' + esc(p.city) + ', ' + esc(p.state) + '</div><div><strong>Partner Contact:</strong> ' + esc(p.contactPerson || 'Partner') + '</div><div><strong>Support Official:</strong> ' + esc(p.supportOfficial) + '</div><div><strong>Royalty Rule:</strong> ' + esc(fmtRoyaltyV12153(p.royaltyRule)) + '</div><div><strong>Helpline:</strong> ' + esc(p.branchNumber || '74138.10777') + '</div></div>'
              : state.p360Tab === 'MILESTONES'
                ? '<div><strong>5-Stage Center Launch Tracker:</strong><ul style="margin:8px 0;padding-left:18px;line-height:1.8;"><li>1. Deal Done &amp; Token Confirmed — ✅ Completed</li><li>2. Franchise Agreement Execution — ' + (p.status === 'Active' ? '✅ Signed' : '⏳ In Progress') + '</li><li>3. Signage, Lab &amp; Portal Setup — ' + (p.status === 'Active' ? '✅ Completed' : '⏳ Scheduled') + '</li><li>4. Welcome Kit &amp; 777 SIM Dispatch — ' + (p.status === 'Active' ? '✅ Delivered' : '📦 Queued') + '</li><li>5. Center Live &amp; Monthly Royalty Billing — ' + (p.status === 'Active' ? '🟢 Live' : '🔵 Pre-Launch') + '</li></ul></div>'
                : state.p360Tab === 'STUDENTS_REV'
                  ? '<div><strong>Live Students &amp; Revenue Link:</strong> Open filtered Student Directory &amp; Single-Student Fee Ledger for <strong>' + esc(p.branchCode) + '</strong>.<div style="margin-top:8px;"><button type="button" class="smyk12128-btn primary" onclick="if(window.STATE&&window.STATE.studentFilters){window.STATE.studentFilters.branch=\'' + esc(p.branchCode) + '\';window.navV700(\'STUDENTS\',\'DIRECTORY\');}">🎓 View Branch Students →</button></div></div>'
                  : state.p360Tab === 'TICKETS'
                    ? '<div><strong>Partner Support Tickets (' + pTickets.length + '):</strong>' + (pTickets.length ? pTickets.map(function (t) { return '<div style="padding:6px 0;border-bottom:1px solid #e2e8f0;"><strong>' + esc(t.ticketId) + '</strong> · ' + esc(t.category) + ' · ' + esc(t.subject) + ' (' + esc(t.status) + ')</div>'; }).join('') : '<div style="color:#64748b;margin-top:6px;">No open support tickets for this center.</div>') + '</div>'
                    : state.p360Tab === 'ROYALTY'
                      ? '<div><strong>Royalty &amp; Exam Fee Deduction Ledger (R85 + R9):</strong> Royalty: <strong>' + esc(fmtRoyaltyV12153(p.royaltyRule)) + '</strong> (11% Early / 15% Standard + 18% GST + ₹354 SIM − Auto-Deducted Exam Fees).<div style="margin-top:8px;"><button type="button" class="smyk12128-btn indigo" onclick="if(window.launchFranchiseRoyaltyCalcV12127)window.launchFranchiseRoyaltyCalcV12127();">🏛️ Open Monthly Royalty Calculator →</button></div></div>'
                      : '<div><strong>Partner Compliance &amp; Agreement Documents:</strong> KYC, Franchise Agreement, Welcome Kit POD, 777 SIM Allocation, and Non-Brand-Owned Staff Onboarding files stored in Samyak PG SSOT.</div>';
            return '<div id="smyk12130Partner360Modal" data-partner-360-workspace="1" style="position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:99992;display:flex;align-items:center;justify-content:center;padding:16px;">' +
              '<div style="background:#fff;border-radius:16px;max-width:860px;width:100%;max-height:88vh;overflow:auto;padding:18px;border-top:5px solid ' + statusColorHex(p.status) + ';box-shadow:0 24px 60px rgba(0,0,0,.35);">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">' +
                  '<div><div style="font-size:17px;font-weight:900;">🔭 Partner 360° Workspace — ' + esc(p.branchCode) + ' <span class="smyk12128-pill ' + statusBadgeClass(p.status) + '" style="' + statusBadgeStyle(p.status) + '">' + esc(p.status) + '</span></div><div style="font-size:12px;color:#475569;">' + esc(p.city) + ', ' + esc(p.state) + ' · Contact: ' + esc(p.contactPerson || 'Partner') + '</div></div>' +
                  '<button type="button" class="smyk12128-btn" id="smyk12130CloseP360">✕ Close</button>' +
                '</div>' +
                '<div class="smyk12128-tabs">' +
                  pTabs.map(function (pt) { return '<button type="button" class="smyk12128-tab ' + (state.p360Tab === pt[0] ? 'active' : '') + '" data-p360-tab="' + pt[0] + '">' + pt[1] + '</button>'; }).join('') +
                '</div>' +
                '<div style="padding:10px 4px;font-size:13px;">' + pBody + '</div>' +
              '</div></div>';
          })() : '') +
        '</div>';

      host.querySelectorAll('[data-ptab]').forEach(function (b) {
        b.onclick = function () {
          state.subTab = b.getAttribute('data-ptab');
          try { if (window.STATE) { window.STATE.subTab = window.STATE.subTab || {}; window.STATE.subTab.PARTNERS = state.subTab; } } catch (_eS) {}
          render();
        };
      });
      if (isPage12150) {
        var pageHost12150 = host.querySelector('#smyk12150PartnerPageHost');
        if (pageHost12150) window.SamyakPagesV12150.render('PARTNERS', state.subTab, pageHost12150);
      }
      host.querySelectorAll('[data-open-p360]').forEach(function (el) {
        el.onclick = function (ev) {
          if (ev) ev.stopPropagation();
          var code = el.getAttribute('data-open-p360');
          var hit = dir.find(function (p) { return p.branchCode === code; }) || { branchCode: code, branchName: code };
          var launchFullP360 = function () {
            if (typeof window.openPartner360PageV12130 === 'function') {
              window.openPartner360PageV12130(hit);
            } else {
              state.selectedPartner360 = hit; state.p360Tab = 'OVERVIEW'; render();
            }
          };
          if (typeof window.openPartner360PageV12130 === 'function') {
            launchFullP360();
          } else {
            if (!window.__smykV12130P360LoadProm) {
              window.__smykV12130P360LoadProm = new Promise(function (resolve) {
                var sc30 = document.createElement('script');
                sc30.src = '/portal-cdn/v260/samyak-v12130-partner360-meetings-royalty.js?v=12131';
                sc30.onload = resolve;
                sc30.onerror = resolve;
                document.head.appendChild(sc30);
              });
            }
            window.__smykV12130P360LoadProm.then(launchFullP360);
          }
        };
      });
      var closeP360 = host.querySelector('#smyk12130CloseP360');
      if (closeP360) closeP360.onclick = function () { state.selectedPartner360 = null; render(); };
      host.querySelectorAll('[data-p360-tab]').forEach(function (b) {
        b.onclick = function () { state.p360Tab = b.getAttribute('data-p360-tab'); render(); };
      });
      if (state.subTab === 'STAFF_ONB_L1' && host.querySelector('#smyk12128PartnerOnbHost')) {
        if (typeof window.loadPulseHrmsModuleV12127 === 'function') {
          window.loadPulseHrmsModuleV12127().then(function () {
            if (typeof window.mountSamyakPulseCockpitV12127 === 'function') {
              window.mountSamyakPulseCockpitV12127('smyk12128PartnerOnbHost', { initialTab: 'onboarding' });
            }
          }).catch(function () {});
        }
      }
      if (state.subTab === 'ONB_ROYALTY' && host.querySelector('#smyk12129PartnerExamRoyaltyHost')) {
        var mountR9 = function () {
          if (typeof window.renderPartnerExamRoyaltyDeductionsV12129 === 'function') {
            window.renderPartnerExamRoyaltyDeductionsV12129('smyk12129PartnerExamRoyaltyHost');
          }
        };
        if (typeof window.renderPartnerExamRoyaltyDeductionsV12129 === 'function') mountR9();
        else {
          var meta29 = document.querySelector('meta[name="samyak-lazy-module"][data-module="v12129-hub"]');
          var src29 = (meta29 && meta29.getAttribute('content')) || '/portal-cdn/v260/samyak-v12129-hr-letters-and-pagination.js?v=12129';
          var sc29 = document.createElement('script');
          sc29.src = src29;
          sc29.onload = mountR9;
          document.head.appendChild(sc29);
        }
      }
      host.querySelectorAll('[data-pstatus-pill]').forEach(function (b) {
        b.onclick = function () { state.statusFilter = b.getAttribute('data-pstatus-pill'); render(); };
      });
      host.querySelectorAll('[data-comm-aud]').forEach(function (b) {
        b.onclick = function () { state.commAudience = b.getAttribute('data-comm-aud'); render(); };
      });
      var sendCommBtn = host.querySelector('#smyk12128CommSendBtn');
      if (sendCommBtn) sendCommBtn.onclick = async function () {
        var r = await fetchJsonWithTimeoutV12128('/api/v12128/partners/communications', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            channel: (host.querySelector('#smyk12128CommChan') || {}).value || 'WhatsApp + Portal Notice',
            audienceStatus: state.commAudience || 'Active',
            recipientCount: Number(sendCommBtn.getAttribute('data-rec-cnt') || 0),
            subject: (host.querySelector('#smyk12128CommSubj') || {}).value || 'Partner Notice',
            message: (host.querySelector('#smyk12128CommMsg') || {}).value || 'Official Samyak Partner Broadcast'
          })
        }, 10000);
        state.toast = r.ok ? '✅ Broadcast queued to ' + r.communication.recipientCount + ' ' + r.communication.audienceStatus + ' Partners (' + r.communication.commId + ')!' : (r.error || 'Error');
        render();
      };
      var rfBtn = host.querySelector('#smyk12128PartnersRefreshBtn');
      if (rfBtn) rfBtn.onclick = function () { refresh(true); };
      var applyDir = host.querySelector('#smyk12128PDirApply');
      if (applyDir) applyDir.onclick = function () {
        state.q = (host.querySelector('#smyk12128PDirQ') || {}).value || '';
        render();
      };
      var createTk = host.querySelector('#smyk12128TkCreateBtn');
      if (createTk) createTk.onclick = async function () {
        var payload = {
          category: (host.querySelector('#smyk12128TkCat') || {}).value || 'Meeting',
          branch: (host.querySelector('#smyk12128TkBr') || {}).value || 'RJ - Jaipur - Chomu',
          enrolmentId: (host.querySelector('#smyk12128TkEid') || {}).value || '',
          courierTrackingNo: (host.querySelector('#smyk12128TkTrack') || {}).value || '',
          subject: (host.querySelector('#smyk12128TkSubj') || {}).value || 'Partner Support Ticket'
        };
        var r = await fetchJsonWithTimeoutV12128('/api/v12128/partners/tickets', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }, 10000);
        state.toast = r.ok ? '✅ Ticket ' + r.ticket.ticketId + ' saved!' : (r.error || 'Error');
        refresh(true);
      };
      host.querySelectorAll('[data-res-tk]').forEach(function (b) {
        b.onclick = async function () {
          var r = await fetchJsonWithTimeoutV12128('/api/v12128/partners/tickets/resolve', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ticketId: b.getAttribute('data-res-tk'), status: 'RESOLVED', resolutionNote: 'Resolved cleanly via Partners Desk' }) }, 10000);
          state.toast = r.ok ? '✅ Ticket resolved!' : (r.error || 'Error');
          refresh(true);
        };
      });
      var certBtn = host.querySelector('#smyk12128CertCheckBtn');
      if (certBtn) certBtn.onclick = async function () {
        var eid = (host.querySelector('#smyk12128CertEidIn') || {}).value || '2605-21932';
        state.certResult = await fetchJsonWithTimeoutV12128('/api/v12128/partners/cert-check/' + encodeURIComponent(eid), {}, 10000);
        render();
      };
    }

    await refresh(false);
  };

  // =========================================================================
  // 2. BRAND-OWNED REGULAR / RECURRING EXPENSES TRACKER
  // =========================================================================
  window.renderRecurringExpensesV12128 = async function (hostElOrId) {
    injectStyles();
    var host = typeof hostElOrId === 'string' ? document.getElementById(hostElOrId) : hostElOrId;
    if (!host) return;
    var monthYm = '2026-12';
    var branchFilter = '';
    var categoryFilter = '';
    var statusFilter = '';
    var showAddModal = false;
    var toast = '';

    async function load() {
      host.innerHTML = '<div class="smyk12128-wrap">Loading Brand-Owned Recurring Expenses Matrix...</div>';
      var qs = 'month=' + encodeURIComponent(monthYm) +
        (branchFilter ? '&branch=' + encodeURIComponent(branchFilter) : '') +
        (categoryFilter ? '&category=' + encodeURIComponent(categoryFilter) : '') +
        (statusFilter ? '&status=' + encodeURIComponent(statusFilter) : '');
      var d = await fetchJsonWithTimeoutV12128('/api/v12128/accounts/recurring-expenses?' + qs, {}, 10000);
      if (!d || !d.ok) {
        host.innerHTML = '<div class="smyk12128-wrap" style="color:#991b1b;font-weight:800;">🔒 ' + esc((d && d.error) || 'Access restricted') + '</div>';
        return;
      }
      var t = d.totals || {};
      var items = d.items || [];
      var canEditBaseline = d.canEditBaseline !== false;
      var branchOpts = (d.allowedBranches || []).map(function (b) { return '<option value="' + esc(b) + '"' + (branchFilter === b ? ' selected' : '') + '>' + esc(b) + '</option>'; }).join('');
      var catOpts = (d.categories || []).map(function (c) { return '<option value="' + esc(c) + '"' + (categoryFilter === c ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('');
      host.innerHTML =
        '<div class="smyk12128-wrap" data-v12128-recurring-expenses="1">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:8px;">' +
            '<div><div style="font-size:17px;font-weight:900;color:#1e3a8a;">💸 Brand-Owned Regular / Recurring Expenses (Branch × Month Matrix)</div>' +
            '<div style="font-size:12px;color:#475569;">Strictly Brand-Owned + FOCO + Corporate Office (<strong>0 Franchise/Partner branches</strong>)' + (d.scopedToOwnBranchOnly ? ' · <strong>Scoped to Your Assigned Branch</strong>' : '') + ' · 1-Click Mark Paid links directly to Expense Ledger</div></div>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">' +
              '<select id="smyk12128RexpMo" class="smyk12128-in"><option value="2026-12"' + (monthYm === '2026-12' ? ' selected' : '') + '>Dec-2026</option><option value="2026-11"' + (monthYm === '2026-11' ? ' selected' : '') + '>Nov-2026</option><option value="2027-01"' + (monthYm === '2027-01' ? ' selected' : '') + '>Jan-2027</option></select>' +
              '<select id="smyk12128RexpFBr" class="smyk12128-in"><option value="">All Branches</option>' + branchOpts + '</select>' +
              '<select id="smyk12128RexpFCat" class="smyk12128-in"><option value="">All Categories</option>' + catOpts + '</select>' +
              '<select id="smyk12128RexpFSt" class="smyk12128-in"><option value="">All Status</option><option value="Paid"' + (statusFilter === 'Paid' ? ' selected' : '') + '>Paid</option><option value="Pending"' + (statusFilter === 'Pending' ? ' selected' : '') + '>Pending</option><option value="Overdue"' + (statusFilter === 'Overdue' ? ' selected' : '') + '>Overdue</option></select>' +
              '<button type="button" class="smyk12128-btn primary" id="smyk12128RexpOpenAdd">＋ Add / Record Bill</button>' +
            '</div>' +
          '</div>' +
          (toast ? '<div style="margin:6px 0;padding:8px 10px;border-radius:9px;background:#ecfdf5;border:1px solid #6ee7b7;font-size:12px;font-weight:800;">' + esc(toast) + '</div>' : '') +
          '<div class="smyk12128-kpis">' +
            '<div class="smyk12128-kpi"><div class="lbl">Budget / Baseline</div><div class="val">' + inr(t.agreedRs) + '</div></div>' +
            '<div class="smyk12128-kpi"><div class="lbl">Actual Paid</div><div class="val" style="color:#059669;">' + inr(t.paidRs) + '</div></div>' +
            '<div class="smyk12128-kpi"><div class="lbl">&gt;20% Utility Spikes</div><div class="val" style="color:#dc2626;">' + Number(t.spikeAlertsCount || 0) + '</div></div>' +
            '<div class="smyk12128-kpi"><div class="lbl">Pending / Overdue</div><div class="val" style="color:#d97706;">' + Number(t.unpaidCount || 0) + ' <span style="font-size:11px;color:#dc2626;">(' + Number(t.overdueAlertsCount || 0) + ' overdue)</span></div></div>' +
          '</div>' +
          (showAddModal ? (
            '<div id="smyk12128RexpAddCard" style="background:#f8fafc;border:1.5px solid #93c5fd;border-radius:12px;padding:12px;margin-bottom:12px;">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
                '<div style="font-weight:900;font-size:13px;color:#1e3a8a;">＋ Add / Record Recurring Branch Expense (' + esc(monthYm) + ')</div>' +
                '<button type="button" class="smyk12128-btn" id="smyk12128RexpCloseAdd">✕ Close</button>' +
              '</div>' +
              '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;align-items:center;">' +
                '<select id="smyk12128RexpBr" class="smyk12128-in">' + (d.allowedBranches || []).map(function (b) { return '<option value="' + esc(b) + '">' + esc(b) + '</option>'; }).join('') + '</select>' +
                '<select id="smyk12128RexpCat" class="smyk12128-in">' + (d.categories || []).map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + '</option>'; }).join('') + '</select>' +
                '<input id="smyk12128RexpAgr" type="number" class="smyk12128-in" placeholder="Budget / Agreed ₹" value="18000"' + (canEditBaseline ? '' : ' readonly title="Baseline rent locked to CMD/Admin"') + '>' +
                '<input id="smyk12128RexpPaid" type="number" class="smyk12128-in" placeholder="Actual Paid ₹ (0 if Pending)" value="0">' +
                '<input id="smyk12128RexpDue" type="date" class="smyk12128-in" value="2026-12-15">' +
                '<input id="smyk12128RexpUtr" class="smyk12128-in" placeholder="UTR / Ref (optional)">' +
                '<button type="button" class="smyk12128-btn primary" id="smyk12128RexpSave">💾 Save Expense Row</button>' +
              '</div>' +
            '</div>'
          ) : '') +
          '<div style="overflow:auto;"><table class="smyk12128-tbl"><thead><tr><th>Brand-Owned Branch</th><th>Category</th><th>Budget / Agreed</th><th>Actual Paid</th><th>Variance</th><th>Due / Status</th><th>Alerts &amp; Mode</th><th>Action</th></tr></thead><tbody>' +
          (items.length ? items.map(function (r) {
            var stCls = r.status === 'Paid' ? 'ok' : (r.overdueAlert || r.status === 'Overdue' ? 'bad' : 'warn');
            var isPaid = r.status === 'Paid';
            return '<tr>' +
              '<td><strong>' + esc(r.branch) + '</strong></td>' +
              '<td>' + esc(r.categoryCanonical || r.category) + (r.categoryCanonical && r.categoryCanonical !== r.category ? ' <span style="font-size:10px;color:#64748b;">(' + esc(r.category) + ')</span>' : '') + '</td>' +
              '<td>' + inr(r.agreedAmountRs) + '</td>' +
              '<td style="font-weight:800;">' + inr(r.actualPaidRs) + '</td>' +
              '<td>' + (r.varianceRs ? ((r.varianceRs > 0 ? '+' : '') + inr(r.varianceRs) + ' (' + r.variancePct + '%)') : '₹0') + '</td>' +
              '<td>' + esc(r.dueDate) + ' <span class="smyk12128-pill ' + stCls + '">' + esc(r.status) + '</span></td>' +
              '<td>' + (r.utilitySpikeAlert ? '<span class="smyk12128-pill bad">⚡ &gt;20% Spike</span> ' : '') + (r.overdueAlert ? '<span class="smyk12128-pill bad">🚨 Overdue</span> ' : '') + esc(r.paymentMode || '') + '</td>' +
              '<td style="white-space:nowrap;">' +
                (isPaid
                  ? '<span class="smyk12128-pill ok">✓ Settled</span>'
                  : '<button type="button" class="smyk12128-btn primary smyk12128-mark-paid-btn" data-exp-id="' + esc(r.expId) + '" data-default-amt="' + Number(r.agreedAmountRs || 0) + '">✓ Mark Paid</button>') +
              '</td>' +
            '</tr>';
          }).join('') : '<tr><td colspan="8" style="text-align:center;color:#64748b;padding:18px;">No recurring bills matched these filters. Click "+ Add / Record Bill" to add one.</td></tr>') +
          '</tbody></table></div>' +
        '</div>';
      var moSel = host.querySelector('#smyk12128RexpMo');
      if (moSel) moSel.onchange = function () { monthYm = moSel.value; load(); };
      var brSel = host.querySelector('#smyk12128RexpFBr');
      if (brSel) brSel.onchange = function () { branchFilter = brSel.value; load(); };
      var catSel = host.querySelector('#smyk12128RexpFCat');
      if (catSel) catSel.onchange = function () { categoryFilter = catSel.value; load(); };
      var stSel = host.querySelector('#smyk12128RexpFSt');
      if (stSel) stSel.onchange = function () { statusFilter = stSel.value; load(); };
      var addBtn = host.querySelector('#smyk12128RexpOpenAdd');
      if (addBtn) addBtn.onclick = function () { showAddModal = !showAddModal; load(); };
      var closeAddBtn = host.querySelector('#smyk12128RexpCloseAdd');
      if (closeAddBtn) closeAddBtn.onclick = function () { showAddModal = false; load(); };
      var svBtn = host.querySelector('#smyk12128RexpSave');
      if (svBtn) svBtn.onclick = async function () {
        var r = await fetchJsonWithTimeoutV12128('/api/v12128/accounts/recurring-expenses', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            monthYm: monthYm,
            branch: (host.querySelector('#smyk12128RexpBr') || {}).value,
            category: (host.querySelector('#smyk12128RexpCat') || {}).value,
            agreedAmountRs: Number((host.querySelector('#smyk12128RexpAgr') || {}).value || 0),
            actualPaidRs: Number((host.querySelector('#smyk12128RexpPaid') || {}).value || 0),
            dueDate: (host.querySelector('#smyk12128RexpDue') || {}).value || undefined,
            utrNo: (host.querySelector('#smyk12128RexpUtr') || {}).value || '',
            paymentMode: Number((host.querySelector('#smyk12128RexpPaid') || {}).value || 0) > 0 ? 'Bank Transfer' : ''
          })
        }, 10000);
        if (r && r.ok) showAddModal = false;
        toast = r && r.ok ? '✅ Saved!' : ((r && r.error) || 'Error');
        load();
      };
      host.querySelectorAll('.smyk12128-mark-paid-btn').forEach(function (btn) {
        btn.onclick = async function () {
          var id = btn.getAttribute('data-exp-id');
          var defAmt = Number(btn.getAttribute('data-default-amt') || 0);
          var amtRaw = window.prompt('Confirm Actual Paid amount (₹) to mark Paid & post linked Expense:', String(defAmt || ''));
          if (amtRaw === null) return;
          var paidVal = Number(amtRaw || defAmt || 0);
          var utr = window.prompt('UTR / Payment Reference (optional):', '') || '';
          btn.disabled = true;
          btn.textContent = 'Saving...';
          var res = await fetchJsonWithTimeoutV12128('/api/v12128/accounts/recurring-expenses/' + encodeURIComponent(id) + '/mark-paid', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ actualPaidRs: paidVal, utrNo: utr, paymentMode: utr ? 'Bank Transfer / UPI' : 'Cash / Transfer' })
          }, 10000);
          toast = res && res.ok
            ? '✅ Marked Paid & linked Expense ' + (res.linkedExpenseFormId || '') + ' recorded!'
            : ((res && res.error) || 'Could not mark Paid');
          load();
        };
      });
    }
    await load();
  };

  // =========================================================================
  // 3. PHASE 1 SHEET-READ SUNSET LIVE TRACKER
  // =========================================================================
  window.renderSheetSunsetTrackerV12128 = async function (hostElOrId) {
    injectStyles();
    var host = typeof hostElOrId === 'string' ? document.getElementById(hostElOrId) : hostElOrId;
    if (!host) return;
    host.innerHTML = '<div class="smyk12128-wrap">Loading Sheet-Read Sunset Tracker...</div>';
    var d = await fetchJsonWithTimeoutV12128('/api/v12128/sheet-sunset/tracker', {}, 10000);
    if (!d || !d.ok) {
      host.innerHTML = '<div class="smyk12128-wrap">Unable to load Sheet-Read Sunset Tracker.</div>';
      return;
    }
    var s = d.summary || {};
    host.innerHTML =
      '<div class="smyk12128-wrap" data-v12128-sheet-sunset="1">' +
        '<div style="font-size:17px;font-weight:900;color:#4338ca;margin-bottom:4px;">🌅 Phase 1 Sheet-Read Sunset Tracker (PG-Only Reads + Async Write-Only Mirror)</div>' +
        '<div style="font-size:12px;color:#475569;margin-bottom:10px;">Live inventory of every Google Sheet integration across portal/server/ · Runtime UI reads = 100% PostgreSQL on all Phase 1 modules</div>' +
        '<div class="smyk12128-kpis">' +
          '<div class="smyk12128-kpi"><div class="lbl">Phase 1 PG-Only Done</div><div class="val" style="color:#059669;">' + Number(s.phase1PgOnlyDoneCount || 0) + '</div></div>' +
          '<div class="smyk12128-kpi"><div class="lbl">Phase 2 (Adm/Fees/HR)</div><div class="val" style="color:#2563eb;">' + Number(s.phase2Count || 0) + '</div></div>' +
          '<div class="smyk12128-kpi"><div class="lbl">Phase 3 (Human Sheets)</div><div class="val" style="color:#d97706;">' + Number(s.phase3Count || 0) + '</div></div>' +
          '<div class="smyk12128-kpi"><div class="lbl">Async Outbox Jobs</div><div class="val">' + Number(s.outboxQueuedRecentCount || 0) + '</div></div>' +
        '</div>' +
        '<div style="overflow:auto;"><table class="smyk12128-tbl"><thead><tr><th>Module</th><th>Sheet Source</th><th>Read Mode</th><th>Write Mirror</th><th>Phase</th></tr></thead><tbody>' +
        (d.inventory || []).map(function (r) {
          var cls = r.phase.indexOf('Phase 1') === 0 ? 'ok' : (r.phase.indexOf('Phase 2') === 0 ? 'warn' : 'bad');
          return '<tr><td><strong>' + esc(r.module) + '</strong><div style="font-size:10.5px;color:#64748b;">' + esc(r.file) + '</div></td><td>' + esc(r.sheetSource) + '</td><td><code>' + esc(r.readMode) + '</code></td><td><code>' + esc(r.writeMode) + '</code></td><td><span class="smyk12128-pill ' + cls + '">' + esc(r.phase) + '</span></td></tr>';
        }).join('') + '</tbody></table></div>' +
      '</div>';
  };

  // =========================================================================
  // 4. `👑 MM` PROPERTIES RENT SYNC PANEL (`Last Rent` & `Expected Rent`)
  // =========================================================================
  window.renderMmPropertiesRentPanelV12128 = async function (hostElOrId) {
    injectStyles();
    var host = typeof hostElOrId === 'string' ? document.getElementById(hostElOrId) : hostElOrId;
    if (!host) return;
    var toast = '';
    async function paint() {
      var d = await fetchJsonWithTimeoutV12128('/api/v12128/mm/properties-rent', {}, 10000);
      if (!d || !d.ok) return;
      host.innerHTML =
        '<div class="smyk12128-wrap" data-v12128-mm-rent-sync="1" style="margin-bottom:14px;border-top:3px solid #6d5dfb;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">' +
            '<div><div style="font-size:15.5px;font-weight:900;color:#4338ca;">🏠 MM Assets &amp; Tenant Rent Tracker — Last Rent (Col K) &amp; Expected Rent (Col L)</div>' +
            '<div style="font-size:11.5px;color:#475569;">Property rent register · inline edits save instantly</div></div>' +
            '<span class="smyk12128-pill ok">' + Number(d.toLetCount || 0) + ' To-Let</span>' +
          '</div>' +
          (toast ? '<div style="margin-bottom:8px;padding:7px 10px;border-radius:8px;background:#ecfdf5;border:1px solid #6ee7b7;font-size:12px;font-weight:800;">' + esc(toast) + '</div>' : '') +
          '<div style="overflow:auto;"><table class="smyk12128-tbl"><thead><tr><th>Property</th><th>Status / Tenant</th><th>Current Rent</th><th>Last Rent (Col K)</th><th>Expected Rent (Col L)</th><th>CMD Save</th></tr></thead><tbody>' +
          (d.properties || []).map(function (p) {
            return '<tr data-mm-prop-row="' + esc(p.propId) + '"><td><strong>' + esc(p.propertyName) + '</strong></td><td><span class="smyk12128-pill ' + (p.isToLet ? 'warn' : 'ok') + '">' + esc(p.status) + '</span> ' + esc(p.tenantName || 'Vacant / To-Let') + '</td><td>' + inr(p.rentAmountRs) + '</td><td><input type="number" class="smyk12128-in" style="width:95px;" data-last-rent="' + esc(p.propId) + '" value="' + Number(p.lastRentRs || 0) + '"></td><td><input type="number" class="smyk12128-in" style="width:95px;" data-exp-rent="' + esc(p.propId) + '" value="' + Number(p.expectedRentRs || 0) + '"></td><td><button type="button" class="smyk12128-btn primary" style="padding:4px 9px;font-size:11px;" data-save-mm-rent="' + esc(p.propId) + '">💾 Save</button></td></tr>';
          }).join('') + '</tbody></table></div>' +
        '</div>';
      host.querySelectorAll('[data-save-mm-rent]').forEach(function (btn) {
        btn.onclick = async function () {
          var pid = btn.getAttribute('data-save-mm-rent');
          var lr = Number((host.querySelector('[data-last-rent="' + pid + '"]') || {}).value || 0);
          var er = Number((host.querySelector('[data-exp-rent="' + pid + '"]') || {}).value || 0);
          var r = await fetchJsonWithTimeoutV12128('/api/v12128/mm/properties-rent/update', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ propId: pid, lastRentRs: lr, expectedRentRs: er })
          }, 10000);
          toast = r.ok ? '✅ Saved Last Rent (' + inr(lr) + ') & Expected Rent (' + inr(er) + ') to PG + queued mirror to ' + r.mirroredToSheetColsKL + '!' : (r.error || 'Error');
          paint();
        };
      });
    }
    await paint();
  };

  // =========================================================================
  // 5. TWO-GATE BRAND-OWNED ONBOARDING APPROVAL (MONIKA PORTAL + RAKESH HR)
  // =========================================================================
  window.renderTwoGateOnboardingPanelV12128 = async function (hostElOrId) {
    injectStyles();
    var host = typeof hostElOrId === 'string' ? document.getElementById(hostElOrId) : hostElOrId;
    if (!host) return;
    var toast = '';
    async function paint() {
      var d = await fetchJsonWithTimeoutV12128('/api/v12128/onboarding/brand-owned/two-gate', {}, 10000);
      if (!d || !d.ok) {
        host.innerHTML = '<div style="padding:10px;border-radius:10px;background:#fef2f2;color:#991b1b;font-size:12px;font-weight:700;">' + esc((d && d.error) || 'Two-Gate Onboarding restricted.') + '</div>';
        return;
      }
      var perms = d.viewerPermissions || {};
      host.innerHTML =
        '<div style="border:1.5px solid #6366f1;border-radius:12px;padding:12px;background:#eef2ff;">' +
          '<div style="font-weight:900;font-size:14px;color:#312e81;">🔐 Brand-Owned Two-Gate Onboarding Approval (Hard Payroll Lock)</div>' +
          '<div style="font-size:11.5px;color:#475569;margin:3px 0 8px;">Gate 1 (Portal-Only Access): <strong>Monika Sain + CMD</strong> · Gate 2 (HR/Salary/Shift): <strong>Rakesh (SMYK00288) + CMD</strong> · BOTH required for Salary - 2026 Payroll.</div>' +
          (toast ? '<div style="margin-bottom:8px;padding:6px 10px;border-radius:8px;background:#ecfdf5;border:1px solid #6ee7b7;font-size:12px;font-weight:800;color:#065f46;">' + esc(toast) + '</div>' : '') +
          '<div style="overflow:auto;"><table class="smyk12128-tbl" style="background:#fff;border-radius:8px;"><thead><tr><th>Staff &amp; Branch</th><th>Gate 1: Portal Access</th><th>Gate 2: HR &amp; Salary</th><th>Payroll Status</th><th>Actions</th></tr></thead><tbody>' +
          (d.items || []).map(function (r) {
            return '<tr>' +
              '<td><strong>' + esc(r.employeeName) + '</strong> (' + esc(r.empCode) + ')<div style="font-size:11px;color:#64748b;">' + esc(r.branch) + ' · ' + esc(r.role) + '</div></td>' +
              '<td><span class="smyk12128-pill ' + (r.portalAccessApproved ? 'ok' : 'warn') + '">' + (r.portalAccessApproved ? 'Portal: ✅' : 'Portal: ⏳') + '</span></td>' +
              '<td><span class="smyk12128-pill ' + (r.hrPayrollApproved ? 'ok' : 'warn') + '">' + (r.hrPayrollApproved ? 'HR/Salary: ✅' : 'HR/Salary: ⏳') + '</span></td>' +
              '<td><span class="smyk12128-pill ' + (r.payrollEligible ? 'ok' : 'bad') + '">' + (r.payrollEligible ? 'Unlocked' : '🔒 Locked') + '</span></td>' +
              '<td>' +
                (perms.canApprovePortalGate1 && !r.portalAccessApproved ? '<button type="button" class="smyk12128-btn indigo" style="padding:3px 8px;font-size:11px;margin-right:4px;" data-g1-id="' + esc(r.onbId) + '">✅ Approve Portal</button>' : '') +
                (perms.canApproveHrPayrollGate2 && !r.hrPayrollApproved ? '<button type="button" class="smyk12128-btn primary" style="padding:3px 8px;font-size:11px;" data-g2-id="' + esc(r.onbId) + '">✅ Approve HR/Salary</button>' : '') +
              '</td></tr>';
          }).join('') + '</tbody></table></div>' +
        '</div>';
      host.querySelectorAll('[data-g1-id]').forEach(function (b) {
        b.onclick = async function () {
          var r = await fetchJsonWithTimeoutV12128('/api/v12128/onboarding/brand-owned/approve-portal', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ onbId: b.getAttribute('data-g1-id') }) }, 10000);
          toast = r.ok ? '✅ Gate 1 Portal Access approved & added to Brand-Owned Staff (Payroll stays locked until Rakesh HR Gate 2)!' : (r.error || '403');
          paint();
        };
      });
      host.querySelectorAll('[data-g2-id]').forEach(function (b) {
        b.onclick = async function () {
          var r = await fetchJsonWithTimeoutV12128('/api/v12128/onboarding/brand-owned/approve-hr-payroll', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ onbId: b.getAttribute('data-g2-id') }) }, 10000);
          toast = r.ok ? '✅ Gate 2 HR/Salary approved! Payroll status: ' + r.payrollLockStatus : (r.error || '403');
          paint();
        };
      });
    }
    await paint();
  };

  // =========================================================================
  // 6. RAKESH VARIABLE-ONLY 1-CLICK OFFER & APPOINTMENT LETTER PDF GENERATOR
  // =========================================================================
  window.renderHrLettersTabV12128 = async function (hostElOrId) {
    injectStyles();
    var host = typeof hostElOrId === 'string' ? document.getElementById(hostElOrId) : hostElOrId;
    if (!host) return;
    var toast = '';
    var lastLetter = null;
    async function paint() {
      var d = await fetchJsonWithTimeoutV12128('/api/v12128/hr-letters/bootstrap', {}, 10000);
      if (!d || !d.ok) {
        host.innerHTML = '<div class="smyk12128-wrap" style="color:#991b1b;font-weight:800;">' + esc((d && d.error) || '📄 HR Letters restricted to Rakesh (SMYK00288), Admins & CMD.') + '</div>';
        return;
      }
      var v = getViewer();
      var today = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
      var exp7 = new Date(Date.now() + 7 * 86400000 + 19800000).toISOString().slice(0, 10);
      host.innerHTML =
        '<div class="smyk12128-wrap" data-hr-letters-ui="1">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">' +
            '<div><div style="font-size:17px;font-weight:900;">📄 HR Letters — Variable-Only Offer &amp; Appointment PDF Generator</div>' +
            '<div style="font-size:12px;color:#475569;">Samyak IT Solutions Pvt. Ltd. (Jaipur) · Revised Minimum-Liability Clauses · Auto Annexure-A · Legal Templates Locked to CMD/Admin</div></div>' +
            '<span class="smyk12128-pill ok">🔒 Legal Clauses Locked (Variable-Only)</span>' +
          '</div>' +
          (toast ? '<div style="margin-bottom:8px;padding:8px 10px;border-radius:9px;background:#ecfdf5;border:1px solid #6ee7b7;font-size:12px;font-weight:800;color:#065f46;">' + esc(toast) + (lastLetter ? ' <a href="' + esc(lastLetter.pdfUrl) + '?email=' + encodeURIComponent(v.email) + '&realEmail=' + encodeURIComponent(v.realEmail) + '" target="_blank" rel="noopener" style="margin-left:8px;text-decoration:underline;color:#1d4ed8;">⬇️ Download PDF (' + esc(lastLetter.letterId) + ')</a>' : '') + '</div>' : '') +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;margin-bottom:10px;">' +
            '<select id="smykHrLType" class="smyk12128-in"><option value="OFFER_LETTER">Offer Letter (1-Page)</option><option value="APPOINTMENT_LETTER">Appointment Letter + Annexure-A</option></select>' +
            '<input id="smykHrLName" class="smyk12128-in" placeholder="Candidate / Employee Name *">' +
            '<input id="smykHrLEmpId" class="smyk12128-in" placeholder="Employee ID (e.g. SMYK00950)">' +
            '<input id="smykHrLDesig" class="smyk12128-in" placeholder="Designation *" value="Branch Counselor">' +
            '<input id="smykHrLDept" class="smyk12128-in" placeholder="Department" value="Admissions & Counselling">' +
            '<input id="smykHrLBranch" class="smyk12128-in" placeholder="Branch *" value="RJ - Jaipur - Vaishali Nagar">' +
            '<input id="smykHrLMgr" class="smyk12128-in" placeholder="Reporting Manager" value="Branch Head">' +
            '<input id="smykHrLDate" type="date" class="smyk12128-in" value="' + today + '" title="Letter Date">' +
            '<input id="smykHrLJoin" type="date" class="smyk12128-in" value="' + today + '" title="Joining / Effective Date">' +
            '<input id="smykHrLExp" type="date" class="smyk12128-in" value="' + exp7 + '" title="Offer Expiry Date">' +
            '<input id="smykHrLCtc" type="number" class="smyk12128-in" placeholder="Annual CTC (Rs.) *" value="360000">' +
            '<select id="smykHrLPf" class="smyk12128-in"><option value="true">PF / ESIC: Applicable</option><option value="false">PF / ESIC: Exempt</option></select>' +
            '<select id="smykHrLProb" class="smyk12128-in"><option value="3" selected>Probation: 3 Months</option><option value="1">Probation: 1 Month</option><option value="6">Probation: 6 Months</option></select>' +
            '<select id="smykHrLNot" class="smyk12128-in"><option value="45" selected>Notice: 45 Days</option><option value="30">Notice: 30 Days</option><option value="60">Notice: 60 Days</option></select>' +
            '<input id="smykHrLSig" class="smyk12128-in" placeholder="Signatory" value="Authorized Signatory — HR & Management">' +
            '<input id="smykHrLEmail" type="email" class="smyk12128-in" placeholder="Optional Candidate Email">' +
          '</div>' +
          '<button type="button" class="smyk12128-btn primary" id="smykHrLGenBtn">📄 Generate Official PDF</button>' +
          '<div style="font-weight:900;margin:14px 0 6px;">Issued HR Letters Log (' + (d.issuedLetters || []).length + ')</div>' +
          '<div style="overflow:auto;max-height:240px;"><table class="smyk12128-tbl"><thead><tr><th>Letter ID / Type</th><th>Candidate &amp; Role</th><th>Branch</th><th>Annual CTC</th><th>Issued By</th><th>PDF</th></tr></thead><tbody>' +
          (d.issuedLetters || []).map(function (l) {
            return '<tr><td><strong>' + esc(l.letterId) + '</strong><div style="font-size:11px;color:#64748b;">' + esc(l.letterType) + '</div></td><td><strong>' + esc(l.candidateName) + '</strong><div style="font-size:11px;color:#64748b;">' + esc(l.designation) + '</div></td><td>' + esc(l.branch) + '</td><td>' + inr(l.annualCtcRs) + '</td><td>' + esc(l.generatedBy) + '</td><td><a class="smyk12128-btn" style="padding:3px 8px;font-size:11px;text-decoration:none;" href="' + esc(l.pdfUrl) + '?email=' + encodeURIComponent(v.email) + '&realEmail=' + encodeURIComponent(v.realEmail) + '" target="_blank" rel="noopener">⬇️ PDF</a></td></tr>';
          }).join('') + '</tbody></table></div>' +
        '</div>';
      var genBtn = host.querySelector('#smykHrLGenBtn');
      if (genBtn) genBtn.onclick = async function () {
        var r = await fetchJsonWithTimeoutV12128('/api/v12128/hr-letters/generate', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            letterType: (host.querySelector('#smykHrLType') || {}).value,
            candidateName: (host.querySelector('#smykHrLName') || {}).value,
            employeeId: (host.querySelector('#smykHrLEmpId') || {}).value,
            designation: (host.querySelector('#smykHrLDesig') || {}).value,
            department: (host.querySelector('#smykHrLDept') || {}).value,
            branch: (host.querySelector('#smykHrLBranch') || {}).value,
            reportingManager: (host.querySelector('#smykHrLMgr') || {}).value,
            letterDate: (host.querySelector('#smykHrLDate') || {}).value,
            joiningDate: (host.querySelector('#smykHrLJoin') || {}).value,
            offerExpiryDate: (host.querySelector('#smykHrLExp') || {}).value,
            annualCtcRs: Number((host.querySelector('#smykHrLCtc') || {}).value || 0),
            pfEsicEnabled: (host.querySelector('#smykHrLPf') || {}).value === 'true',
            probationMonths: Number((host.querySelector('#smykHrLProb') || {}).value || 3),
            noticePeriodDays: Number((host.querySelector('#smykHrLNot') || {}).value || 45),
            signatory: (host.querySelector('#smykHrLSig') || {}).value,
            emailRecipient: (host.querySelector('#smykHrLEmail') || {}).value
          })
        }, 10000);
        if (r && r.ok) {
          lastLetter = r.letter;
          toast = '✅ Generated ' + r.letter.letterType + ' (' + r.letter.pdfBytesLength + ' bytes PDF) & logged in hr_generated_letters!';
        } else {
          toast = '⚠️ ' + ((r && r.error) || 'Failed');
        }
        paint();
      };
    }
    await paint();
  };
})();
