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
      '.smyk12128-wrap{background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:16px;box-shadow:0 6px 20px rgba(15,23,42,.05);font-family:system-ui,-apple-system,sans-serif;color:#0f172a;}',
      '.smyk12128-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:10px;margin:10px 0 12px;}',
      '.smyk12128-kpi{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:10px 12px;}',
      '.smyk12128-kpi .lbl{font-size:11px;font-weight:800;color:#475569;text-transform:uppercase;}',
      '.smyk12128-kpi .val{font-size:20px;font-weight:900;margin-top:3px;}',
      '.smyk12128-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 12px;}',
      '.smyk12128-tab{padding:7px 12px;border-radius:999px;border:1px solid #cbd5e1;background:#f8fafc;color:#1e293b;font-size:12px;font-weight:800;cursor:pointer;}',
      '.smyk12128-tab.active{background:#0f766e;color:#fff;border-color:#0f766e;}',
      '.smyk12128-btn{padding:6px 11px;border-radius:9px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-size:12px;font-weight:800;cursor:pointer;}',
      '.smyk12128-btn.primary{background:#0f766e;color:#fff;border-color:#0f766e;}',
      '.smyk12128-btn.indigo{background:#4338ca;color:#fff;border-color:#4338ca;}',
      '.smyk12128-in{padding:6px 9px;border-radius:8px;border:1px solid #cbd5e1;font-size:12px;background:#fff;color:#0f172a;}',
      '.smyk12128-tbl{width:100%;border-collapse:collapse;font-size:12px;}',
      '.smyk12128-tbl th,.smyk12128-tbl td{padding:8px 9px;border-bottom:1px solid #e2e8f0;text-align:left;}',
      '.smyk12128-tbl th{background:#f8fafc;font-weight:800;color:#334155;}',
      '.smyk12128-pill{display:inline-block;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:800;}',
      '.smyk12128-pill.ok{background:#dcfce7;color:#166534;}',
      '.smyk12128-pill.warn{background:#fef3c7;color:#92400e;}',
      '.smyk12128-pill.bad{background:#fee2e2;color:#991b1b;}'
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
      statusFilter: 'ACTIVE_AND_DEAL_DONE',
      commAudience: 'Active',
      toast: '',
      certResult: null,
      data: LAST_GOOD_PARTNERS_V12128
    };

    async function refresh(silent) {
      if (!state.data && !silent) {
        host.innerHTML = '<div class="smyk12128-wrap">Loading 🤝 Partners Hub (PostgreSQL SSOT)...</div>';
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
      var statusBadgeStyle = function (st) {
        if (st === 'Active') return 'background:#dcfce7;color:#166534;border:1px solid #16A34A;';
        if (st === 'Hold') return 'background:#fef3c7;color:#92400e;border:1px solid #D97706;';
        if (st === 'Closed') return 'background:#fee2e2;color:#991b1b;border:1px solid #DC2626;';
        if (st === 'Deal Done') return 'background:#dbeafe;color:#1e40af;border:1px solid #2563EB;';
        return 'background:#f1f5f9;color:#334155;';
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
      if (state.subTab === 'DIRECTORY') {
        var pillDef = [
          { id: 'ACTIVE_AND_DEAL_DONE', label: 'Active + Deal Done', cnt: stCounts.ActivePlusDealDone, color: '#0f766e' },
          { id: 'Active', label: 'Active', cnt: stCounts.Active, color: '#16A34A' },
          { id: 'Deal Done', label: 'Deal Done', cnt: stCounts['Deal Done'], color: '#2563EB' },
          { id: 'Hold', label: 'Hold', cnt: stCounts.Hold, color: '#D97706' },
          { id: 'Closed', label: 'Closed', cnt: stCounts.Closed, color: '#DC2626' },
          { id: 'ALL', label: 'All', cnt: stCounts.All, color: '#475569' }
        ];
        bodyHtml =
          '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;" data-partner-status-pills="1">' +
            pillDef.map(function (pd) {
              var on = state.statusFilter === pd.id;
              return '<button type="button" data-pstatus-pill="' + esc(pd.id) + '" style="padding:5px 11px;border-radius:999px;font-size:11.5px;font-weight:800;cursor:pointer;border:1.5px solid ' + pd.color + ';background:' + (on ? pd.color : '#fff') + ';color:' + (on ? '#fff' : pd.color) + ';">' + esc(pd.label) + ' (' + Number(pd.cnt || 0) + ')</button>';
            }).join('') +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">' +
            '<input id="smyk12128PDirQ" class="smyk12128-in" placeholder="Search Partner branch, city, contact..." value="' + esc(state.q) + '" style="min-width:240px;">' +
            '<button type="button" class="smyk12128-btn primary" id="smyk12128PDirApply">Search</button>' +
          '</div>' +
          '<div style="overflow:auto;max-height:420px;"><table class="smyk12128-tbl"><thead><tr><th>Partner Center</th><th>City / State</th><th>Status</th><th>Contact Person</th><th>Support Official</th><th>Royalty Rule</th></tr></thead><tbody>' +
          filteredDir.slice(0, 150).map(function (p) {
            return '<tr style="border-left:4px solid ' + esc(p.statusColor || '#16A34A') + ';"><td><strong>' + esc(p.branchCode) + '</strong></td><td>' + esc(p.city) + ' · ' + esc(p.state) + '</td><td><span class="smyk12128-pill" style="' + statusBadgeStyle(p.status) + '">' + esc(p.status) + '</span></td><td>' + esc(p.contactPerson || 'Partner') + '</td><td>' + esc(p.supportOfficial) + '</td><td>' + esc(p.royaltyRule) + '</td></tr>';
          }).join('') +
          '</tbody></table></div>';
      } else if (state.subTab === 'COMMS') {
        var audOpts = [
          { id: 'Active', color: '#16A34A', cnt: stCounts.Active },
          { id: 'Hold', color: '#D97706', cnt: stCounts.Hold },
          { id: 'Closed', color: '#DC2626', cnt: stCounts.Closed },
          { id: 'Deal Done', color: '#2563EB', cnt: stCounts['Deal Done'] },
          { id: 'All', color: '#475569', cnt: stCounts.All }
        ];
        var selAud = audOpts.find(function (a) { return a.id === state.commAudience; }) || audOpts[0];
        bodyHtml =
          '<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:12px;padding:14px;" data-partner-comm-composer="1">' +
            '<div style="font-weight:900;font-size:14px;margin-bottom:6px;">📣 Partner Broadcast / Notice / WhatsApp / Email / Meeting Composer</div>' +
            '<div style="font-size:12px;color:#475569;margin-bottom:8px;">Mandatory Status Audience Selector (defaults to <strong>Active</strong>):</div>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">' +
              audOpts.map(function (a) {
                var on = state.commAudience === a.id;
                return '<button type="button" data-comm-aud="' + esc(a.id) + '" style="padding:5px 11px;border-radius:999px;font-size:11.5px;font-weight:800;cursor:pointer;border:1.5px solid ' + a.color + ';background:' + (on ? a.color : '#fff') + ';color:' + (on ? '#fff' : a.color) + ';">' + esc(a.id) + ' (' + Number(a.cnt || 0) + ')</button>';
              }).join('') +
            '</div>' +
            '<div style="margin-bottom:8px;padding:7px 10px;border-radius:8px;background:#ecfdf5;border:1px solid #86efac;font-size:12px;font-weight:800;color:#166534;">Live Recipient Preview: <strong>' + Number(selAud.cnt || 0) + '</strong> ' + esc(selAud.id) + ' Partner Branch(es)</div>' +
            '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px;margin-bottom:8px;">' +
              '<select id="smyk12128CommChan" class="smyk12128-in"><option value="WhatsApp + Portal Notice">WhatsApp + Portal Notice</option><option value="Email Broadcast">Email Broadcast</option><option value="Partner Review Meeting Invite">Partner Review Meeting Invite</option></select>' +
              '<input id="smyk12128CommSubj" class="smyk12128-in" placeholder="Subject / Notice Title">' +
            '</div>' +
            '<textarea id="smyk12128CommMsg" class="smyk12128-in" rows="3" style="width:100%;box-sizing:border-box;margin-bottom:8px;" placeholder="Enter partner broadcast, notice, or meeting agenda..."></textarea>' +
            '<button type="button" class="smyk12128-btn primary" id="smyk12128CommSendBtn" data-rec-cnt="' + Number(selAud.cnt || 0) + '">🚀 Send to ' + Number(selAud.cnt || 0) + ' ' + esc(selAud.id) + ' Partners</button>' +
          '</div>';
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
              '<button type="button" class="smyk12128-btn primary" id="smyk12128TkCreateBtn">Save to PG SSOT</button>' +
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
            '<div style="font-size:12px;color:#475569;">100% PostgreSQL SSOT · Decoupled from B2B Franchise Leads · Zero-Vanish State · Priyanka Joshi &amp; Girish Goyal</div></div>' +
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
            '<button type="button" class="smyk12128-tab ' + (state.subTab === 'DIRECTORY' ? 'active' : '') + '" data-ptab="DIRECTORY">🏢 Partner Directory (' + dir.length + ')</button>' +
            '<button type="button" class="smyk12128-tab ' + (state.subTab === 'COMMS' ? 'active' : '') + '" data-ptab="COMMS">📣 Broadcast &amp; Comms</button>' +
            '<button type="button" class="smyk12128-tab ' + (state.subTab === 'SUPPORT' ? 'active' : '') + '" data-ptab="SUPPORT">🎫 4-Cat Support Desk (' + tickets.length + ')</button>' +
            '<button type="button" class="smyk12128-tab ' + (state.subTab === 'KITS_MOMS' ? 'active' : '') + '" data-ptab="KITS_MOMS">📦 Welcome Kits &amp; MOMs</button>' +
            '<button type="button" class="smyk12128-tab ' + (state.subTab === 'CERTS_ARCHIVE' ? 'active' : '') + '" data-ptab="CERTS_ARCHIVE">🏅 Dual Cert Gate &amp; Archive</button>' +
            '<button type="button" class="smyk12128-tab ' + (state.subTab === 'ONB_ROYALTY' ? 'active' : '') + '" data-ptab="ONB_ROYALTY">🏛️ Onboarding &amp; Royalty (R85)</button>' +
          '</div>' +
          bodyHtml +
        '</div>';

      host.querySelectorAll('[data-ptab]').forEach(function (b) {
        b.onclick = function () { state.subTab = b.getAttribute('data-ptab'); render(); };
      });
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
        state.toast = r.ok ? '✅ Ticket ' + r.ticket.ticketId + ' saved to PG SSOT & queued to async Sheet outbox!' : (r.error || 'Error');
        refresh(true);
      };
      host.querySelectorAll('[data-res-tk]').forEach(function (b) {
        b.onclick = async function () {
          var r = await fetchJsonWithTimeoutV12128('/api/v12128/partners/tickets/resolve', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ticketId: b.getAttribute('data-res-tk'), status: 'RESOLVED', resolutionNote: 'Resolved cleanly via Partners Desk' }) }, 10000);
          state.toast = r.ok ? '✅ Ticket resolved & persisted to PG SSOT!' : (r.error || 'Error');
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
    var toast = '';

    async function load() {
      host.innerHTML = '<div class="smyk12128-wrap">Loading Brand-Owned Recurring Expenses Matrix...</div>';
      var d = await fetchJsonWithTimeoutV12128('/api/v12128/accounts/recurring-expenses?month=' + encodeURIComponent(monthYm), {}, 10000);
      if (!d || !d.ok) {
        host.innerHTML = '<div class="smyk12128-wrap" style="color:#991b1b;font-weight:800;">🔒 ' + esc((d && d.error) || 'Access restricted') + '</div>';
        return;
      }
      var t = d.totals || {};
      var items = d.items || [];
      host.innerHTML =
        '<div class="smyk12128-wrap" data-v12128-recurring-expenses="1">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:8px;">' +
            '<div><div style="font-size:17px;font-weight:900;color:#1e3a8a;">💸 Brand-Owned Regular / Recurring Expenses (Branch × Month Matrix)</div>' +
            '<div style="font-size:12px;color:#475569;">Strictly Brand-Owned + FOCO + Corporate Office (<strong>0 Franchise/Partner branches</strong>) · Zero Double-Entry (PG SSOT → Async Outbox → 2026 Fees!Exp)</div></div>' +
            '<select id="smyk12128RexpMo" class="smyk12128-in"><option value="2026-12"' + (monthYm === '2026-12' ? ' selected' : '') + '>Dec-2026</option><option value="2026-11"' + (monthYm === '2026-11' ? ' selected' : '') + '>Nov-2026</option></select>' +
          '</div>' +
          (toast ? '<div style="margin:6px 0;padding:8px 10px;border-radius:9px;background:#ecfdf5;border:1px solid #6ee7b7;font-size:12px;font-weight:800;">' + esc(toast) + '</div>' : '') +
          '<div class="smyk12128-kpis">' +
            '<div class="smyk12128-kpi"><div class="lbl">Agreed Baseline</div><div class="val">' + inr(t.agreedRs) + '</div></div>' +
            '<div class="smyk12128-kpi"><div class="lbl">Actual Paid</div><div class="val" style="color:#059669;">' + inr(t.paidRs) + '</div></div>' +
            '<div class="smyk12128-kpi"><div class="lbl">&gt;20% Utility Spikes</div><div class="val" style="color:#dc2626;">' + Number(t.spikeAlertsCount || 0) + '</div></div>' +
            '<div class="smyk12128-kpi"><div class="lbl">Overdue Alerts</div><div class="val" style="color:#d97706;">' + Number(t.overdueAlertsCount || 0) + '</div></div>' +
          '</div>' +
          '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px;margin-bottom:12px;display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;align-items:center;">' +
            '<select id="smyk12128RexpBr" class="smyk12128-in">' + (d.allowedBranches || []).map(function (b) { return '<option value="' + esc(b) + '">' + esc(b) + '</option>'; }).join('') + '</select>' +
            '<select id="smyk12128RexpCat" class="smyk12128-in">' + (d.categories || []).map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + '</option>'; }).join('') + '</select>' +
            '<input id="smyk12128RexpAgr" type="number" class="smyk12128-in" placeholder="Agreed ₹" value="18000">' +
            '<input id="smyk12128RexpPaid" type="number" class="smyk12128-in" placeholder="Actual Paid ₹" value="18000">' +
            '<input id="smyk12128RexpUtr" class="smyk12128-in" placeholder="UTR / Ref">' +
            '<button type="button" class="smyk12128-btn primary" id="smyk12128RexpSave">💾 Save &amp; Mirror to Exp</button>' +
          '</div>' +
          '<div style="overflow:auto;"><table class="smyk12128-tbl"><thead><tr><th>Brand-Owned Branch</th><th>Category</th><th>Agreed</th><th>Actual Paid</th><th>Variance</th><th>Due / Status</th><th>Alerts &amp; Mode</th></tr></thead><tbody>' +
          items.map(function (r) {
            var stCls = r.status === 'Paid' ? 'ok' : (r.overdueAlert ? 'bad' : 'warn');
            return '<tr><td><strong>' + esc(r.branch) + '</strong></td><td>' + esc(r.category) + '</td><td>' + inr(r.agreedAmountRs) + '</td><td style="font-weight:800;">' + inr(r.actualPaidRs) + '</td><td>' + (r.varianceRs ? ((r.varianceRs > 0 ? '+' : '') + inr(r.varianceRs) + ' (' + r.variancePct + '%)') : '₹0') + '</td><td>' + esc(r.dueDate) + ' <span class="smyk12128-pill ' + stCls + '">' + esc(r.status) + '</span></td><td>' + (r.utilitySpikeAlert ? '<span class="smyk12128-pill bad">⚡ &gt;20% Spike</span> ' : '') + (r.overdueAlert ? '<span class="smyk12128-pill bad">🚨 Overdue</span> ' : '') + esc(r.paymentMode || '') + '</td></tr>';
          }).join('') + '</tbody></table></div>' +
        '</div>';
      var moSel = host.querySelector('#smyk12128RexpMo');
      if (moSel) moSel.onchange = function () { monthYm = moSel.value; load(); };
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
            utrNo: (host.querySelector('#smyk12128RexpUtr') || {}).value || '',
            paymentMode: 'Bank Transfer'
          })
        }, 10000);
        toast = r.ok ? '✅ Saved to PostgreSQL SSOT & queued one-way mirror to 2026 Fees!Exp!' : (r.error || 'Error');
        load();
      };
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
            '<div style="font-size:11.5px;color:#475569;">Synced from Sheet1!A1:L10 into PostgreSQL SSOT · CMD Inline Edits mirror one-way back to Cols K &amp; L</div></div>' +
            '<span class="smyk12128-pill ok">PG SSOT · ' + Number(d.toLetCount || 0) + ' To-Let</span>' +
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
          '<button type="button" class="smyk12128-btn primary" id="smykHrLGenBtn">📄 Generate &amp; Log Official PDF (PG SSOT)</button>' +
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
