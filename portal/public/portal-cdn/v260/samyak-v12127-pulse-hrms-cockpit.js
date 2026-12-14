/* Samyak One Portal v12.1.27 — Unified Samyak Pulse HRMS Cockpit, Rakesh Top-Right Video Guide,
 * Onboarding Split UI, Franchise!R85 Monthly Royalty Calculator & Accounts Future-Date Warnings
 * (Lazy-loaded module so critical-path bundle stays <= 650 KB gzipped!)
 */
(function initSamyakV12127Cockpit() {
  if (typeof window === 'undefined' || window.__SMYK_V12127_COCKPIT_LOADED__) return;
  window.__SMYK_V12127_COCKPIT_LOADED__ = true;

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
    var em = String(v.email || st.email || localStorage.getItem('smyk733_real_auth_email') || localStorage.getItem('smyk_user_email') || '').trim().toLowerCase();
    var realEm = String(v.realEmail || st.realEmail || em).trim().toLowerCase();
    return Object.assign({ email: em, realEmail: realEm, role: v.role || '' }, v);
  }
  async function apiGet(url) {
    var v = getViewer();
    var sep = url.indexOf('?') >= 0 ? '&' : '?';
    var full = url + sep + 'email=' + encodeURIComponent(v.email) + '&realEmail=' + encodeURIComponent(v.realEmail);
    var r = await fetch(full, { cache: 'no-store', headers: { 'x-samyak-user': v.email, 'x-samyak-real-user': v.realEmail } });
    return r.json();
  }
  async function apiPost(url, payload) {
    var v = getViewer();
    var body = Object.assign({ email: v.email, realEmail: v.realEmail }, payload || {});
    var r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-samyak-user': v.email, 'x-samyak-real-user': v.realEmail },
      body: JSON.stringify(body)
    });
    return r.json();
  }

  function injectStyles() {
    if (document.getElementById('smyk12127CockpitStyles')) return;
    var st = document.createElement('style');
    st.id = 'smyk12127CockpitStyles';
    st.textContent = [
      '.smyk12127-wrap{background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:16px;box-shadow:0 6px 20px rgba(15,23,42,.06);font-family:system-ui,-apple-system,sans-serif;color:#0f172a;}',
      '.smyk12127-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:10px;margin:12px 0;}',
      '.smyk12127-kpi{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:10px 12px;}',
      '.smyk12127-kpi .lbl{font-size:11px;font-weight:800;color:#475569;text-transform:uppercase;}',
      '.smyk12127-kpi .val{font-size:21px;font-weight:900;margin-top:4px;color:#0f172a;}',
      '.smyk12127-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 12px;}',
      '.smyk12127-tab{padding:7px 12px;border-radius:999px;border:1px solid #cbd5e1;background:#f8fafc;color:#1e293b;font-size:12px;font-weight:800;cursor:pointer;}',
      '.smyk12127-tab.active{background:#059669;color:#fff;border-color:#059669;}',
      '.smyk12127-btn{padding:7px 12px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-size:12px;font-weight:800;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:5px;}',
      '.smyk12127-btn.primary{background:#059669;color:#fff;border-color:#059669;}',
      '.smyk12127-btn.indigo{background:#4338ca;color:#fff;border-color:#4338ca;}',
      '.smyk12127-btn.danger{background:#dc2626;color:#fff;border-color:#dc2626;}',
      '.smyk12127-in{padding:7px 10px;border-radius:9px;border:1px solid #cbd5e1;font-size:12px;background:#fff;color:#0f172a;}',
      '.smyk12127-tbl{width:100%;border-collapse:collapse;font-size:12px;}',
      '.smyk12127-tbl th,.smyk12127-tbl td{padding:8px 9px;border-bottom:1px solid #e2e8f0;text-align:left;}',
      '.smyk12127-tbl th{background:#f8fafc;font-weight:800;color:#334155;}',
      '.smyk12127-badge{display:inline-block;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:800;}',
      '.smyk12127-badge.ok{background:#dcfce7;color:#166534;}',
      '.smyk12127-badge.warn{background:#fef3c7;color:#92400e;}',
      '.smyk12127-badge.bad{background:#fee2e2;color:#991b1b;}',
      '.smyk12127-cal{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin-top:8px;}',
      '.smyk12127-day{border:1px solid #e2e8f0;border-radius:9px;padding:6px;text-align:center;font-size:11px;cursor:pointer;background:#fff;}',
      '.smyk12127-day.P{background:#ecfdf5;border-color:#6ee7b7;color:#065f46;}',
      '.smyk12127-day.A{background:#fef2f2;border-color:#fca5a5;color:#991b1b;}',
      '.smyk12127-day.HD{background:#fefce8;border-color:#fde047;color:#854d0e;}',
      '.smyk12127-day.L{background:#eff6ff;border-color:#93c5fd;color:#1e40af;}',
      '.smyk12127-day.Missing{background:#fff7ed;border-color:#fdba74;color:#9a3412;}',
      '.smyk12127-modal-bg{position:fixed;inset:0;background:rgba(15,23,42,.58);z-index:99995;display:flex;align-items:center;justify-content:center;padding:14px;}',
      '.smyk12127-modal{background:#fff;border-radius:18px;max-width:1060px;width:100%;max-height:90vh;overflow:auto;padding:18px 20px;box-shadow:0 24px 60px rgba(0,0,0,.35);}'
    ].join('');
    document.head.appendChild(st);
  }

  // =========================================================================
  // 1. UNIFIED SAMYAK PULSE HRMS & STAFF ATTENDANCE COCKPIT
  // =========================================================================
  window.mountSamyakPulseCockpitV12127 = async function (containerIdOrEl, opts) {
    injectStyles();
    var el = typeof containerIdOrEl === 'string' ? document.getElementById(containerIdOrEl) : containerIdOrEl;
    if (!el) return;
    opts = opts || {};
    var activeTab = opts.initialTab || 'dashboard';
    var state = {
      tab: activeTab,
      date: new Date(Date.now() + 19800000).toISOString().slice(0, 10),
      q: '', branch: '', dept: '', shift: '', status: '', activeStatus: 'active',
      dash: null,
      corrections: [],
      leaves: [],
      onboarding: [],
      pendingOnb: [],
      selectedEmp: null,
      toast: ''
    };

    async function loadAndRender() {
      el.innerHTML = '<div class="smyk12127-wrap">Loading Samyak Pulse HRMS Cockpit...</div>';
      var qs = 'date=' + encodeURIComponent(state.date) +
        '&q=' + encodeURIComponent(state.q) +
        '&branch=' + encodeURIComponent(state.branch) +
        '&dept=' + encodeURIComponent(state.dept) +
        '&shift=' + encodeURIComponent(state.shift) +
        '&status=' + encodeURIComponent(state.status) +
        '&activeStatus=' + encodeURIComponent(state.activeStatus);
      state.dash = await apiGet('/api/v12127/pulse/dashboard?' + qs).catch(function () { return { ok: false }; });
      if (state.tab === 'corrections') {
        var cRes = await apiGet('/api/v12127/pulse/corrections').catch(function () { return {}; });
        state.corrections = cRes.items || [];
      } else if (state.tab === 'leaves') {
        var lRes = await apiGet('/api/v12127/pulse/leaves').catch(function () { return {}; });
        state.leaves = lRes.items || [];
      } else if (state.tab === 'onboarding') {
        var oRes = await apiGet('/api/v12127/onboarding/queue').catch(function () { return {}; });
        var pRes = await apiGet('/api/v12127/onboarding/pending-main-data').catch(function () { return {}; });
        state.onboarding = oRes.items || [];
        state.pendingOnb = pRes.items || [];
      }
      render();
    }

    function render() {
      var d = state.dash || {};
      var k = d.kpis || {};
      var v = getViewer();
      var isHr = Boolean(d.isRakeshControl);
      var rows = Array.isArray(d.items) ? d.items : [];

      var hdrHtml =
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">' +
          '<div>' +
            '<div style="font-size:18px;font-weight:900;color:#065f46;">📍 Samyak Pulse HRMS &amp; Staff Attendance Cockpit</div>' +
            '<div style="font-size:12px;color:#475569;">Live Selfie + GPS Attendance (<strong>Branch Wi-Fi strictly NOT mandatory</strong>) · Rakesh 100% Control · Zero Bulk CSV · CMD-Only Salary +/-</div>' +
          '</div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            '<a class="smyk12127-btn primary" href="/?form=punch" target="_blank" rel="noopener">📍 Daily Punch</a>' +
            '<a class="smyk12127-btn" href="/?form=kiosk" target="_blank" rel="noopener">🖥️ Reception Kiosk</a>' +
            (isHr ? '<button type="button" class="smyk12127-btn indigo" data-pulse-act="video_guide">🎬 HR &amp; Pulse Video Guide</button>' : '') +
            '<a class="smyk12127-btn" href="/api/v12127/pulse/salary-slip?email=' + encodeURIComponent(v.email) + '&month=2026-12" target="_blank" rel="noopener">📄 My Salary Slip PDF</a>' +
          '</div>' +
        '</div>' +
        (state.toast ? '<div style="margin:8px 0;padding:9px 12px;border-radius:10px;background:#ecfdf5;border:1px solid #6ee7b7;color:#065f46;font-size:12px;font-weight:800;">' + esc(state.toast) + '</div>' : '') +
        '<div class="smyk12127-kpis">' +
          '<div class="smyk12127-kpi"><div class="lbl">Total Staff</div><div class="val">' + Number(k.totalStaff || 0) + '</div></div>' +
          '<div class="smyk12127-kpi"><div class="lbl">Present Today</div><div class="val" style="color:#059669;">' + Number(k.presentToday || 0) + '</div></div>' +
          '<div class="smyk12127-kpi"><div class="lbl">Absent Today</div><div class="val" style="color:#dc2626;">' + Number(k.absentToday || 0) + '</div></div>' +
          '<div class="smyk12127-kpi"><div class="lbl">On Leave</div><div class="val" style="color:#2563eb;">' + Number(k.onLeave || 0) + '</div></div>' +
          '<div class="smyk12127-kpi"><div class="lbl">Missing Out</div><div class="val" style="color:#d97706;">' + Number(k.missingOut || 0) + '</div></div>' +
          '<div class="smyk12127-kpi"><div class="lbl">Pending Corrections</div><div class="val" style="color:#7c3aed;">' + Number(k.pendingCorrections || 0) + '</div></div>' +
        '</div>' +
        '<div class="smyk12127-tabs">' +
          '<button type="button" class="smyk12127-tab ' + (state.tab === 'dashboard' ? 'active' : '') + '" data-ptab="dashboard">📊 Live Attendance</button>' +
          '<button type="button" class="smyk12127-tab ' + (state.tab === 'punch' ? 'active' : '') + '" data-ptab="punch">📸 Selfie + GPS Punch</button>' +
          '<button type="button" class="smyk12127-tab ' + (state.tab === 'corrections' ? 'active' : '') + '" data-ptab="corrections">🛠️ Corrections &amp; Exceptions (' + Number(k.pendingCorrections || 0) + ')</button>' +
          '<button type="button" class="smyk12127-tab ' + (state.tab === 'leaves' ? 'active' : '') + '" data-ptab="leaves">🌴 Leaves, Shifts &amp; Holidays</button>' +
          '<button type="button" class="smyk12127-tab ' + (state.tab === 'onboarding' ? 'active' : '') + '" data-ptab="onboarding">⏳ Pending Onboarding &amp; Split</button>' +
          (isHr ? '<button type="button" class="smyk12127-tab ' + (state.tab === 'hr_letters' ? 'active' : '') + '" data-ptab="hr_letters">📄 HR Letters (Offer &amp; Appt PDF)</button>' : '') +
          (isHr ? '<button type="button" class="smyk12127-tab ' + (state.tab === 'finalize' ? 'active' : '') + '" data-ptab="finalize">🔒 Finalize Dec-26 Payroll</button>' : '') +
        '</div>';

      var bodyHtml = '';
      if (state.tab === 'dashboard') {
        bodyHtml =
          '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">' +
            '<input type="date" id="smyk12127FDate" class="smyk12127-in" value="' + esc(state.date) + '">' +
            '<input type="search" id="smyk12127FQ" class="smyk12127-in" placeholder="Name / Emp Code..." value="' + esc(state.q) + '">' +
            '<input type="text" id="smyk12127FBranch" class="smyk12127-in" placeholder="Branch filter..." value="' + esc(state.branch) + '">' +
            '<input type="text" id="smyk12127FDept" class="smyk12127-in" placeholder="Dept filter..." value="' + esc(state.dept) + '">' +
            '<select id="smyk12127FStatus" class="smyk12127-in"><option value="">All Status</option><option value="p">Present (P)</option><option value="a">Absent (A)</option><option value="hd">Half Day (HD)</option><option value="l">Leave (L)</option><option value="missing">Missing Out</option></select>' +
            '<select id="smyk12127FActive" class="smyk12127-in"><option value="active"' + (state.activeStatus === 'active' ? ' selected' : '') + '>Active Staff</option><option value="inactive"' + (state.activeStatus === 'inactive' ? ' selected' : '') + '>Inactive</option><option value="resigned"' + (state.activeStatus === 'resigned' ? ' selected' : '') + '>Resigned</option><option value="all"' + (state.activeStatus === 'all' ? ' selected' : '') + '>All Lifecycle</option></select>' +
            '<button type="button" class="smyk12127-btn primary" data-pulse-act="apply_filters">Apply Filters</button>' +
          '</div>' +
          '<div style="overflow:auto;max-height:420px;"><table class="smyk12127-tbl"><thead><tr><th>Employee</th><th>Branch / Dept</th><th>Shift</th><th>Status</th><th>In / Out</th><th>Actions</th></tr></thead><tbody>' +
          rows.slice(0, 80).map(function (r) {
            var cls = r.status === 'P' ? 'ok' : (r.status === 'A' ? 'bad' : 'warn');
            return '<tr>' +
              '<td><a href="#" data-open-emp="' + esc(r.email) + '" style="font-weight:800;color:#0f172a;text-decoration:underline;">' + esc(r.name) + '</a><div style="font-size:11px;color:#64748b;">' + esc(r.empCode) + ' · ' + esc(r.activeStatus) + '</div></td>' +
              '<td>' + esc(r.branch) + '<div style="font-size:11px;color:#64748b;">' + esc(r.dept) + '</div></td>' +
              '<td>' + esc(r.shiftLabel) + '</td>' +
              '<td><span class="smyk12127-badge ' + cls + '">' + esc(r.status) + '</span></td>' +
              '<td>' + esc(r.punchIn || '—') + ' / ' + esc(r.punchOut || '—') + '</td>' +
              '<td>' +
                '<button type="button" class="smyk12127-btn" style="padding:4px 8px;font-size:11px;" data-open-emp="' + esc(r.email) + '">📅 Calendar</button> ' +
                (isHr ? '<button type="button" class="smyk12127-btn" style="padding:4px 8px;font-size:11px;" data-inline-edit="' + esc(r.email) + '">✏️ Edit</button> ' : '') +
                (!r.salaryMasked ? '<a class="smyk12127-btn" style="padding:4px 8px;font-size:11px;" href="/api/v12127/pulse/salary-slip?email=' + encodeURIComponent(v.email) + '&targetEmail=' + encodeURIComponent(r.email) + '&month=2026-12" target="_blank" rel="noopener">📄 Slip</a>' : '') +
              '</td></tr>';
          }).join('') +
          '</tbody></table></div>';
      } else if (state.tab === 'punch') {
        bodyHtml =
          '<div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:14px;">' +
            '<div style="font-weight:900;color:#065f46;margin-bottom:6px;">📸 Live Selfie + Branch GPS Punch (Branch Wi-Fi strictly NOT mandatory)</div>' +
            '<div style="font-size:12px;color:#334155;margin-bottom:10px;">Works on 4G/5G mobile data. If GPS/Selfie/Network fails, click <strong>Route to HR Exception Queue</strong> (unverified punches are never logged silently).</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">' +
              '<input type="file" id="smyk12127PunchSelfie" accept="image/*" capture="user" class="smyk12127-in">' +
              '<button type="button" class="smyk12127-btn primary" data-punch-type="PUNCH_IN">🟢 Punch In (Selfie + GPS)</button>' +
              '<button type="button" class="smyk12127-btn indigo" data-punch-type="PUNCH_OUT">🔵 Punch Out (Selfie + GPS)</button>' +
              '<button type="button" class="smyk12127-btn" data-pulse-act="route_exception">⚠️ GPS/Selfie Failed → HR Exception Queue</button>' +
            '</div>' +
            '<div id="smyk12127PunchFeedback" style="margin-top:10px;font-size:12.5px;font-weight:800;"></div>' +
          '</div>';
      } else if (state.tab === 'corrections') {
        bodyHtml =
          '<div style="overflow:auto;"><table class="smyk12127-tbl"><thead><tr><th>ID / Kind</th><th>Staff &amp; Branch</th><th>Date &amp; Times</th><th>Reason</th><th>Status</th><th>HR Action</th></tr></thead><tbody>' +
          state.corrections.map(function (c) {
            return '<tr>' +
              '<td><strong>' + esc(c.correctionId) + '</strong><div style="font-size:11px;color:#64748b;">' + esc(c.kind) + '</div></td>' +
              '<td>' + esc(c.staffName) + '<div style="font-size:11px;color:#64748b;">' + esc(c.branch) + '</div></td>' +
              '<td>' + esc(c.dateYmd) + ' (' + esc(c.requestedPunchIn || '—') + ' – ' + esc(c.requestedPunchOut || '—') + ')</td>' +
              '<td>' + esc(c.reason) + '</td>' +
              '<td><span class="smyk12127-badge ' + (c.status === 'APPROVED' ? 'ok' : (c.status === 'REJECTED' ? 'bad' : 'warn')) + '">' + esc(c.status) + '</span></td>' +
              '<td>' + (isHr && c.status === 'PENDING'
                ? '<button type="button" class="smyk12127-btn primary" style="padding:4px 8px;font-size:11px;" data-cor-decide="APPROVED" data-cor-id="' + esc(c.correctionId) + '">✅ Approve</button> <button type="button" class="smyk12127-btn danger" style="padding:4px 8px;font-size:11px;" data-cor-decide="REJECTED" data-cor-id="' + esc(c.correctionId) + '">✕ Reject</button>'
                : esc(c.decidedBy || '—')) + '</td></tr>';
          }).join('') + '</tbody></table></div>';
      } else if (state.tab === 'leaves') {
        bodyHtml =
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:12px;">' +
            '<div style="border:1px solid #e2e8f0;border-radius:12px;padding:12px;">' +
              '<div style="font-weight:900;margin-bottom:8px;">🌴 Leave Approvals (CL / SL / EL / Unpaid / HD)</div>' +
              state.leaves.map(function (lv) {
                return '<div style="border-bottom:1px solid #f1f5f9;padding:8px 0;display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
                  '<div><strong>' + esc(lv.staffName) + '</strong> · ' + esc(lv.leaveType) + ' (' + esc(lv.fromDate) + ')<div style="font-size:11px;color:#64748b;">' + esc(lv.reason) + '</div></div>' +
                  '<div>' + (isHr && lv.status === 'PENDING'
                    ? '<button type="button" class="smyk12127-btn primary" style="padding:3px 7px;font-size:11px;" data-lv-decide="APPROVED" data-lv-id="' + esc(lv.leaveId) + '">Approve</button> <button type="button" class="smyk12127-btn danger" style="padding:3px 7px;font-size:11px;" data-lv-decide="REJECTED" data-lv-id="' + esc(lv.leaveId) + '">Reject</button>'
                    : '<span class="smyk12127-badge ok">' + esc(lv.status) + '</span>') + '</div></div>';
              }).join('') +
            '</div>' +
            '<div style="border:1px solid #e2e8f0;border-radius:12px;padding:12px;">' +
              '<div style="font-weight:900;margin-bottom:8px;">⏱️ Shifts &amp; Branch Holidays</div>' +
              (d.shiftsCatalog || []).map(function (sh) {
                return '<div style="font-size:12px;padding:5px 0;border-bottom:1px solid #f1f5f9;"><strong>' + esc(sh.shiftName) + '</strong> · Grace ' + sh.graceMins + 'm · WO: ' + esc(sh.weeklyOff) + ' · ' + esc(sh.lateRule) + '</div>';
              }).join('') +
              '<div style="font-weight:900;margin:10px 0 6px;">🎉 Upcoming Holidays</div>' +
              (d.holidays || []).map(function (h) {
                return '<div style="font-size:12px;padding:4px 0;"><strong>' + esc(h.dateYmd) + '</strong> — ' + esc(h.title) + ' (' + esc(h.branch) + ')</div>';
              }).join('') +
            '</div>' +
          '</div>';
      } else if (state.tab === 'onboarding') {
        bodyHtml =
          '<div style="margin-bottom:12px;padding:10px 12px;border-radius:10px;background:#eff6ff;border:1px solid #bfdbfe;font-size:12px;color:#1e3a8a;">' +
            '<strong>Strict Onboarding Split Matrix:</strong> Brand-Owned → <strong>Rakesh approves</strong> (Admins View-Only). Non-Brand-Owned/Partner → <strong>Priyanka L1</strong> → <strong>Admins (Monika/Meghna/CMD) Approve or Override</strong> (Rakesh blocked 403).' +
          '</div>' +
          '<table class="smyk12127-tbl" style="margin-bottom:14px;"><thead><tr><th>Scope</th><th>Candidate &amp; Branch</th><th>Status</th><th>Action</th></tr></thead><tbody>' +
          state.onboarding.map(function (o) {
            return '<tr>' +
              '<td><span class="smyk12127-badge ' + (o.scope === 'BRAND_OWNED' ? 'ok' : 'warn') + '">' + esc(o.scope) + '</span></td>' +
              '<td><strong>' + esc(o.candidateName) + '</strong> (' + esc(o.empCode) + ')<div style="font-size:11px;color:#64748b;">' + esc(o.branch) + '</div></td>' +
              '<td>' + esc(o.status) + '</td>' +
              '<td>' + (o.canApprove
                ? '<button type="button" class="smyk12127-btn primary" style="padding:4px 8px;font-size:11px;" data-onb-act="APPROVE" data-onb-id="' + esc(o.onboardingId) + '">✅ Approve' + (o.canOverridePriyanka && o.status !== 'STAGE1_PRIYANKA_APPROVED' ? ' (Override)' : '') + '</button>'
                : '<span style="font-size:11px;color:#64748b;font-weight:700;">👁 View-Only</span>') + '</td></tr>';
          }).join('') +
          '</tbody></table>' +
          '<div id="smyk12128TwoGateHost" style="margin-bottom:14px;"></div>' +
          '<div style="font-weight:900;margin-bottom:6px;">⏳ Pending Onboarding — Main Data Staff Not Yet Submitted (' + state.pendingOnb.length + ')</div>' +
          '<div style="max-height:220px;overflow:auto;"><table class="smyk12127-tbl"><thead><tr><th>Code</th><th>Name</th><th>Branch</th><th>Status</th></tr></thead><tbody>' +
          state.pendingOnb.slice(0, 40).map(function (p) {
            return '<tr><td>' + esc(p.empCode) + '</td><td><strong>' + esc(p.name) + '</strong></td><td>' + esc(p.branch) + '</td><td><span class="smyk12127-badge warn">Not Submitted</span></td></tr>';
          }).join('') + '</tbody></table></div>';
      } else if (state.tab === 'hr_letters') {
        bodyHtml = '<div id="smyk12128HrLettersHost" style="margin-top:4px;">Loading 📄 HR Letters PDF Generator...</div>';
      } else if (state.tab === 'finalize') {
        var lk = d.monthFinalized;
        bodyHtml =
          '<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:12px;padding:14px;">' +
            '<div style="font-weight:900;font-size:15px;margin-bottom:6px;">🔒 1-Click Finalize Month (Dec-26) → Salary - 2026 / Payroll</div>' +
            '<div style="font-size:12.5px;color:#475569;margin-bottom:12px;">Locks payable days directly into Salary - 2026 / Payroll. Final Salary +/- revision approval stays strictly CMD-only. Zero bulk CSV/Excel export.</div>' +
            (lk ? '<div style="margin-bottom:10px;color:#065f46;font-weight:800;">✅ Finalized by ' + esc(lk.lockedBy) + ' at ' + esc(lk.lockedAtIst) + ' (' + lk.totalStaffLocked + ' staff locked)</div>' : '') +
            '<button type="button" class="smyk12127-btn primary" data-pulse-act="finalize_dec26">🔒 1-Click Finalize Dec-26 Payroll</button>' +
          '</div>';
      }

      el.innerHTML = '<div class="smyk12127-wrap">' + hdrHtml + bodyHtml + '</div>';
      if (state.tab === 'onboarding' && el.querySelector('#smyk12128TwoGateHost')) {
        var mountTwoGate = function () { if (typeof window.renderTwoGateOnboardingPanelV12128 === 'function') window.renderTwoGateOnboardingPanelV12128('smyk12128TwoGateHost'); };
        if (typeof window.renderTwoGateOnboardingPanelV12128 === 'function') mountTwoGate();
        else if (typeof window.loadV12128HubModule === 'function') window.loadV12128HubModule().then(mountTwoGate).catch(function () {});
      }
      if (state.tab === 'hr_letters' && el.querySelector('#smyk12128HrLettersHost')) {
        var mountLetters = function () { if (typeof window.renderHrLettersTabV12128 === 'function') window.renderHrLettersTabV12128('smyk12128HrLettersHost'); };
        if (typeof window.renderHrLettersTabV12128 === 'function') mountLetters();
        else if (typeof window.loadV12128HubModule === 'function') window.loadV12128HubModule().then(mountLetters).catch(function () {});
      }

      el.querySelectorAll('[data-ptab]').forEach(function (btn) {
        btn.onclick = function () { state.tab = btn.getAttribute('data-ptab'); loadAndRender(); };
      });
      var applyBtn = el.querySelector('[data-pulse-act="apply_filters"]');
      if (applyBtn) applyBtn.onclick = function () {
        state.date = (document.getElementById('smyk12127FDate') || {}).value || state.date;
        state.q = (document.getElementById('smyk12127FQ') || {}).value || '';
        state.branch = (document.getElementById('smyk12127FBranch') || {}).value || '';
        state.dept = (document.getElementById('smyk12127FDept') || {}).value || '';
        state.status = (document.getElementById('smyk12127FStatus') || {}).value || '';
        state.activeStatus = (document.getElementById('smyk12127FActive') || {}).value || 'active';
        loadAndRender();
      };
      var vidBtn = el.querySelector('[data-pulse-act="video_guide"]');
      if (vidBtn) vidBtn.onclick = function (ev) { window.openRakeshPulseVideoGuideV12127(ev); };
      var finBtn = el.querySelector('[data-pulse-act="finalize_dec26"]');
      if (finBtn) finBtn.onclick = async function () {
        var r = await apiPost('/api/v12127/pulse/payroll/finalize', { monthLabel: 'Dec-26', monthYm: '2026-12' });
        state.toast = r.ok ? '✅ Dec-26 Payable Days locked directly into Salary - 2026 / Payroll!' : (r.error || 'Failed');
        loadAndRender();
      };
      el.querySelectorAll('[data-open-emp]').forEach(function (a) {
        a.onclick = function (e) { e.preventDefault(); openEmployeeCalendarModal(a.getAttribute('data-open-emp')); };
      });
      el.querySelectorAll('[data-inline-edit]').forEach(function (btn) {
        btn.onclick = async function () {
          var em = btn.getAttribute('data-inline-edit');
          var newSt = prompt('Enter new status (P / A / HD / L / WO) for ' + em + ':', 'P');
          if (!newSt) return;
          var newIn = prompt('Punch In (HH:MM):', '09:30') || '';
          var newOut = prompt('Punch Out (HH:MM):', '18:30') || '';
          var r = await apiPost('/api/v12127/pulse/admin/edit', { targetEmail: em, dateYmd: state.date, status: newSt, punchIn: newIn, punchOut: newOut, reason: 'Rakesh HR inline edit' });
          state.toast = r.ok ? '✅ Updated ' + em + ' with Old -> New audit trail!' : (r.error || 'Error');
          loadAndRender();
        };
      });
      el.querySelectorAll('[data-cor-decide]').forEach(function (btn) {
        btn.onclick = async function () {
          var r = await apiPost('/api/v12127/pulse/corrections/decide', { correctionId: btn.getAttribute('data-cor-id'), decision: btn.getAttribute('data-cor-decide') });
          state.toast = r.ok ? '✅ Correction updated & attendance calendar synced!' : (r.error || 'Error');
          loadAndRender();
        };
      });
      el.querySelectorAll('[data-lv-decide]').forEach(function (btn) {
        btn.onclick = async function () {
          var r = await apiPost('/api/v12127/pulse/leaves/decide', { leaveId: btn.getAttribute('data-lv-id'), decision: btn.getAttribute('data-lv-decide') });
          state.toast = r.ok ? '✅ Leave decision saved & calendar updated!' : (r.error || 'Error');
          loadAndRender();
        };
      });
      el.querySelectorAll('[data-onb-act]').forEach(function (btn) {
        btn.onclick = async function () {
          var r = await apiPost('/api/v12127/onboarding/decide', { onboardingId: btn.getAttribute('data-onb-id'), decision: btn.getAttribute('data-onb-act'), overridePriyanka: true });
          state.toast = r.ok ? '✅ Onboarding decision recorded with audit trail!' : (r.error || 'Blocked');
          loadAndRender();
        };
      });
      el.querySelectorAll('[data-punch-type]').forEach(function (btn) {
        btn.onclick = function () { runSelfieGpsPunch(btn.getAttribute('data-punch-type')); };
      });
      var excBtn = el.querySelector('[data-pulse-act="route_exception"]');
      if (excBtn) excBtn.onclick = async function () {
        var rsn = prompt('Reason for GPS/Selfie/Network failure:', 'GPS drifted indoors — requesting HR Exception approval');
        if (!rsn) return;
        var r = await apiPost('/api/v12127/pulse/exceptions', { reason: rsn });
        var fb = document.getElementById('smyk12127PunchFeedback');
        if (fb) fb.textContent = r.ok ? '✅ Routed cleanly to HR Exception Approval Queue (' + r.exception.correctionId + ').' : (r.error || 'Error');
      };
    }

    async function runSelfieGpsPunch(punchType) {
      var fb = document.getElementById('smyk12127PunchFeedback');
      var fileIn = document.getElementById('smyk12127PunchSelfie');
      var f = fileIn && fileIn.files && fileIn.files[0];
      if (!f) {
        if (fb) fb.innerHTML = '<span style="color:#dc2626;">❌ Live Selfie is mandatory. If camera failed, click "GPS/Selfie Failed → HR Exception Queue".</span>';
        return;
      }
      var dataUrl = await new Promise(function (resolve) {
        var rd = new FileReader();
        rd.onload = function () { resolve(String(rd.result || '')); };
        rd.readAsDataURL(f);
      });
      var coords = await new Promise(function (resolve) {
        if (!navigator.geolocation) return resolve(null);
        navigator.geolocation.getCurrentPosition(
          function (pos) { resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }); },
          function () { resolve(null); },
          { enableHighAccuracy: true, timeout: 7000 }
        );
      });
      if (!coords) {
        if (fb) fb.innerHTML = '<span style="color:#dc2626;">❌ Live GPS failed (Branch Wi-Fi is NOT required). Please route to HR Exception Approval Queue.</span>';
        return;
      }
      var res = await apiPost('/api/v12127/pulse/punch', { punchType: punchType, selfieDataUrl: dataUrl, lat: coords.lat, lng: coords.lng });
      if (res.ok && res.confirmationPopup) {
        if (fb) fb.innerHTML = '<span style="color:#059669;">✅ ' + esc(res.confirmationPopup.headline) + '</span>';
        alert('✅ ' + res.confirmationPopup.headline);
      } else {
        if (fb) fb.innerHTML = '<span style="color:#dc2626;">❌ ' + esc((res && res.error) || 'Punch verification failed — route to HR Exception Queue.') + '</span>';
      }
    }

    async function openEmployeeCalendarModal(targetEmail) {
      var data = await apiGet('/api/v12127/pulse/employee/' + encodeURIComponent(targetEmail));
      if (!data || !data.ok) return alert((data && data.error) || 'Unable to load profile');
      var emp = data.employee || {};
      var bg = document.createElement('div');
      bg.className = 'smyk12127-modal-bg';
      bg.innerHTML =
        '<div class="smyk12127-modal">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
            '<div><div style="font-size:17px;font-weight:900;">' + esc(emp.name) + ' (' + esc(emp.empCode) + ')</div><div style="font-size:12px;color:#475569;">' + esc(emp.branch) + ' · ' + esc(emp.dept) + ' · Shift: ' + esc((data.shift && data.shift.shiftName) || '') + '</div></div>' +
            '<button type="button" class="smyk12127-btn" id="smyk12127EmpClose">✕ Close</button>' +
          '</div>' +
          '<div style="font-size:12px;font-weight:800;margin-bottom:6px;">📅 Monthly Attendance Calendar (' + esc(data.monthYm) + ') — Click any date for punch details &amp; hours</div>' +
          '<div class="smyk12127-cal">' +
            (data.calendar || []).map(function (c) {
              return '<div class="smyk12127-day ' + esc(c.code) + '" data-day-info="' + esc(c.dateYmd + ' · Status: ' + (c.code || 'Scheduled') + ' · In: ' + (c.punchIn || '—') + ' · Out: ' + (c.punchOut || '—') + ' · Hours: ' + c.workingHours + 'h') + '"><strong>' + c.dayNum + '</strong><div>' + esc(c.code || '·') + '</div></div>';
            }).join('') +
          '</div>' +
          '<div id="smyk12127DayDetail" style="margin-top:10px;padding:8px 10px;border-radius:9px;background:#f8fafc;border:1px solid #e2e8f0;font-size:12px;font-weight:700;">Tap any date cell above to inspect punch times &amp; total working hours.</div>' +
        '</div>';
      document.body.appendChild(bg);
      bg.querySelector('#smyk12127EmpClose').onclick = function () { bg.remove(); };
      bg.onclick = function (ev) { if (ev.target === bg) bg.remove(); };
      bg.querySelectorAll('[data-day-info]').forEach(function (cell) {
        cell.onclick = function () {
          var box = bg.querySelector('#smyk12127DayDetail');
          if (box) box.textContent = cell.getAttribute('data-day-info');
        };
      });
    }

    await loadAndRender();
  };

  // =========================================================================
  // 2. RAKESH TOP-RIGHT CHAPTERED HINGLISH VIDEO GUIDE (CLICK-ONLY AUDIO)
  // =========================================================================
  window.openRakeshPulseVideoGuideV12127 = async function (ev) {
    injectStyles();
    var old = document.getElementById('smyk12127VideoGuideModal');
    if (old) old.remove();
    var v = getViewer();
    var resp = await apiGet('/api/v12127/pulse/video-guide').catch(function () { return null; });
    var guide = (resp && resp.guide) || { title: 'Samyak Pulse HR & Attendance Video Guide', chapters: [], videoAssetUrl: '/portal-cdn/v260/samyak-pulse-hr-guide-v12127.webm' };
    var chapters = guide.chapters || [];
    var currentIdx = 0;
    var activeAudio = null;

    var bg = document.createElement('div');
    bg.id = 'smyk12127VideoGuideModal';
    bg.className = 'smyk12127-modal-bg';
    bg.innerHTML =
      '<div class="smyk12127-modal" data-rakesh-video-guide="1">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">' +
          '<div>' +
            '<div style="font-size:18px;font-weight:900;color:#065f46;">🎬 ' + esc(guide.title) + '</div>' +
            '<div style="font-size:12px;color:#475569;">6-Chapter Hinglish Walkthrough · Click-Only Audio (Zero Auto-Play) · Rakesh (SMYK00288) &amp; CMD</div>' +
          '</div>' +
          '<div style="display:flex;gap:8px;align-items:center;">' +
            '<a class="smyk12127-btn" href="/api/v12116/role-guide-pdf?email=' + encodeURIComponent(v.email || 'rklodi95@gmail.com') + '" target="_blank" rel="noopener">📄 Download Role PDF</a>' +
            '<button type="button" class="smyk12127-btn" id="smyk12127VidClose">✕ Close</button>' +
          '</div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:1.25fr 1fr;gap:14px;">' +
          '<div>' +
            '<video id="smyk12127GuideVideoEl" controls muted playsinline preload="metadata" style="width:100%;border-radius:12px;background:#0f172a;border:1px solid #cbd5e1;" src="' + esc(guide.videoAssetUrl) + '"></video>' +
            '<div id="smyk12127ChapterDetail" style="margin-top:10px;padding:12px;border-radius:12px;background:#f0fdf4;border:1px solid #bbf7d0;"></div>' +
          '</div>' +
          '<div id="smyk12127ChapterList" style="display:flex;flex-direction:column;gap:7px;"></div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(bg);

    function stopAudio() {
      if (activeAudio) { try { activeAudio.pause(); } catch (_e) {} activeAudio = null; }
    }
    function renderChapter(idx) {
      currentIdx = idx;
      var ch = chapters[idx] || {};
      var det = bg.querySelector('#smyk12127ChapterDetail');
      if (det) {
        det.innerHTML =
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">' +
            '<strong style="color:#065f46;font-size:14px;">' + esc(ch.title || '') + '</strong>' +
            '<button type="button" id="smyk12127SpeakChBtn" class="smyk12127-btn primary" style="padding:5px 10px;">🔊 Play Hinglish Narration (Click-Only)</button>' +
          '</div>' +
          '<ul style="margin:6px 0 8px 18px;padding:0;font-size:12.5px;color:#1e293b;line-height:1.5;">' +
            (ch.highlights || []).map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('') +
          '</ul>' +
          '<div style="font-size:12px;color:#334155;font-style:italic;background:#fff;padding:8px 10px;border-radius:8px;border:1px solid #d1fae5;">"' + esc(ch.hinglishNarration || '') + '"</div>';
        var spkBtn = det.querySelector('#smyk12127SpeakChBtn');
        if (spkBtn) {
          spkBtn.onclick = async function (clickEv) {
            if (!clickEv || clickEv.isTrusted !== true) return; // Strictly click-only audio!
            stopAudio();
            spkBtn.textContent = '⏳ Loading Hinglish Voice...';
            try {
              var tr = await fetch('/api/v12115/companion/speak', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: ch.hinglishNarration, email: v.email || 'rklodi95@gmail.com', companion: 'kanha' })
              });
              var tj = await tr.json();
              if (tj && tj.audioBase64) {
                activeAudio = new Audio('data:' + (tj.mimeType || 'audio/mp3') + ';base64,' + tj.audioBase64);
                activeAudio.play().catch(function () {});
                spkBtn.textContent = '🔊 Playing Hinglish...';
                activeAudio.onended = function () { spkBtn.textContent = '🔊 Replay Hinglish Narration'; };
              } else {
                spkBtn.textContent = '🔊 Play Hinglish Narration';
              }
            } catch (_eSpk) {
              spkBtn.textContent = '🔊 Play Hinglish Narration';
            }
          };
        }
      }
      var listEl = bg.querySelector('#smyk12127ChapterList');
      if (listEl) {
        listEl.innerHTML = chapters.map(function (c, i) {
          var act = i === currentIdx;
          return '<button type="button" data-ch-idx="' + i + '" style="text-align:left;padding:9px 11px;border-radius:10px;border:1px solid ' + (act ? '#059669' : '#e2e8f0') + ';background:' + (act ? '#ecfdf5' : '#f8fafc') + ';cursor:pointer;">' +
            '<div style="font-size:12.5px;font-weight:900;color:' + (act ? '#065f46' : '#0f172a') + ';">' + esc(c.title) + '</div>' +
            '<div style="font-size:11px;color:#64748b;">' + c.durationSec + 's walkthrough · Tap to view</div>' +
          '</button>';
        }).join('');
        listEl.querySelectorAll('[data-ch-idx]').forEach(function (b) {
          b.onclick = function () {
            stopAudio();
            var idxNum = parseInt(b.getAttribute('data-ch-idx'), 10) || 0;
            var vid = bg.querySelector('#smyk12127GuideVideoEl');
            if (vid && vid.duration && chapters.length) {
              try { vid.currentTime = Math.floor((idxNum / chapters.length) * vid.duration); } catch (_eSeek) {}
            }
            renderChapter(idxNum);
          };
        });
      }
    }

    renderChapter(0);
    bg.querySelector('#smyk12127VidClose').onclick = function () { stopAudio(); bg.remove(); };
    bg.onclick = function (e) { if (e.target === bg) { stopAudio(); bg.remove(); } };
  };

  // =========================================================================
  // 3. FRANCHISE!R85 MONTHLY AUTOMATED ROYALTY CALCULATOR UI
  // =========================================================================
  window.openFranchiseRoyaltyCalculatorV12127 = async function (targetEl) {
    injectStyles();
    var monthKey = 'Dec-2026';
    var host = targetEl;
    var modalBg = null;
    if (!host) {
      modalBg = document.createElement('div');
      modalBg.className = 'smyk12127-modal-bg';
      modalBg.innerHTML = '<div class="smyk12127-modal"><div id="smyk12127RoyHost">Loading Monthly Royalty Calculator...</div></div>';
      document.body.appendChild(modalBg);
      modalBg.onclick = function (e) { if (e.target === modalBg) modalBg.remove(); };
      host = modalBg.querySelector('#smyk12127RoyHost');
    }

    async function paint() {
      var d = await apiGet('/api/v12127/franchise/royalty-calculator?month=' + encodeURIComponent(monthKey)).catch(function () { return { ok: false }; });
      if (!d || !d.ok) {
        host.innerHTML = '<div style="padding:16px;color:#dc2626;font-weight:800;">' + esc((d && d.error) || 'Access denied') + '</div>';
        return;
      }
      var t = d.totals || {};
      host.innerHTML =
        '<div class="smyk12127-wrap">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">' +
            '<div><div style="font-size:17px;font-weight:900;color:#1e3a8a;">🏛️ Monthly Automated Royalty Calculator (Franchise!R85)</div>' +
            '<div style="font-size:12px;color:#475569;">Source: Fees Sheet gid=420479407 · Formula: <strong>11% Revenue + 18% GST on Royalty + ₹354 SIM</strong></div></div>' +
            '<div style="display:flex;gap:8px;align-items:center;">' +
              '<select id="smyk12127RoyMonth" class="smyk12127-in">' +
                (d.availableMonths || ['Dec-2026', 'Nov-2026', 'Oct-2026']).map(function (m) {
                  return '<option value="' + esc(m) + '"' + (m === monthKey ? ' selected' : '') + '>' + esc(m) + '</option>';
                }).join('') +
              '</select>' +
              (modalBg ? '<button type="button" class="smyk12127-btn" id="smyk12127RoyClose">✕ Close</button>' : '') +
            '</div>' +
          '</div>' +
          '<div class="smyk12127-kpis">' +
            '<div class="smyk12127-kpi"><div class="lbl">Centers</div><div class="val">' + Number(d.centersCount || 0) + '</div></div>' +
            '<div class="smyk12127-kpi"><div class="lbl">Monthly Revenue</div><div class="val">' + inr(t.revenueRs) + '</div></div>' +
            '<div class="smyk12127-kpi"><div class="lbl">11% Royalty</div><div class="val" style="color:#2563eb;">' + inr(t.royalty11Rs) + '</div></div>' +
            '<div class="smyk12127-kpi"><div class="lbl">18% GST</div><div class="val">' + inr(t.gst18Rs) + '</div></div>' +
            '<div class="smyk12127-kpi"><div class="lbl">₹354 SIM Total</div><div class="val">' + inr(t.simChargeRs) + '</div></div>' +
            '<div class="smyk12127-kpi"><div class="lbl">Total Payable</div><div class="val" style="color:#059669;">' + inr(t.totalPayableRs) + '</div></div>' +
          '</div>' +
          '<div style="overflow:auto;max-height:420px;"><table class="smyk12127-tbl"><thead><tr><th>Franchise Center</th><th>Revenue</th><th>11% Royalty</th><th>18% GST</th><th>SIM</th><th>Total Payable</th><th>Status</th><th>Action</th></tr></thead><tbody>' +
          (d.rows || []).map(function (r) {
            return '<tr><td><strong>' + esc(r.branch) + '</strong></td><td>' + inr(r.revenueRs) + '</td><td>' + inr(r.royalty11Rs) + '</td><td>' + inr(r.gst18Rs) + '</td><td>' + inr(r.simChargeRs) + '</td><td style="font-weight:900;color:#059669;">' + inr(r.totalPayableRs) + '</td><td><span class="smyk12127-badge ' + (r.reconciliationStatus === 'RECONCILED' ? 'ok' : 'warn') + '">' + esc(r.reconciliationStatus) + '</span></td><td><button type="button" class="smyk12127-btn" style="padding:3px 8px;font-size:11px;" data-roy-rec="' + esc(r.branch) + '" data-roy-amt="' + r.totalPayableRs + '">✅ Reconcile</button></td></tr>';
          }).join('') +
          '</tbody></table></div>' +
        '</div>';
      var sel = host.querySelector('#smyk12127RoyMonth');
      if (sel) sel.onchange = function () { monthKey = sel.value; paint(); };
      var cl = host.querySelector('#smyk12127RoyClose');
      if (cl && modalBg) cl.onclick = function () { modalBg.remove(); };
      host.querySelectorAll('[data-roy-rec]').forEach(function (b) {
        b.onclick = async function () {
          await apiPost('/api/v12127/franchise/royalty-calculator/reconcile', { monthKey: monthKey, branch: b.getAttribute('data-roy-rec'), paidRs: Number(b.getAttribute('data-roy-amt') || 0), status: 'RECONCILED' });
          paint();
        };
      });
    }
    await paint();
  };
})();
