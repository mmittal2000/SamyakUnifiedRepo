(function () {
  'use strict';
  if (window.__SAMYAK_V12130_PARTNER360_LOADED__) return;
  window.__SAMYAK_V12130_PARTNER360_LOADED__ = true;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function inr(n) {
    return '₹' + Math.round(Number(n || 0)).toLocaleString('en-IN');
  }
  function getViewerEmail() {
    try {
      var st = window.STATE || {};
      var v = (st.bootstrap && st.bootstrap.viewer) || {};
      return String(st.previewEmail || v.email || st.email || localStorage.getItem('smyk_user_email') || 'mmittal2000@gmail.com').trim().toLowerCase();
    } catch (_e) {
      return 'mmittal2000@gmail.com';
    }
  }
  async function apiV12130(url, opts) {
    var em = getViewerEmail();
    var sep = url.indexOf('?') >= 0 ? '&' : '?';
    var full = url + (url.indexOf('email=') >= 0 ? '' : (sep + 'email=' + encodeURIComponent(em)));
    var headers = Object.assign({ 'x-samyak-user': em }, (opts && opts.headers) || {});
    if (opts && opts.body && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
    var r = await fetch(full, Object.assign({ credentials: 'same-origin' }, opts || {}, { headers: headers }));
    return r.json();
  }

  function injectStyles() {
    if (document.getElementById('smyk12130P360Css')) return;
    var st = document.createElement('style');
    st.id = 'smyk12130P360Css';
    st.textContent = [
      '.smyk12130-p360-bg{position:fixed;inset:0;background:rgba(15,23,42,.62);z-index:10050;display:flex;align-items:flex-start;justify-content:center;padding:14px;overflow-y:auto;box-sizing:border-box;}',
      '.smyk12130-p360-shell{background:#fff;border-radius:16px;width:100%;max-width:1220px;padding:18px 20px;box-sizing:border-box;font-family:system-ui,-apple-system,sans-serif;color:#0f172a;box-shadow:0 24px 64px rgba(15,23,42,.35);}',
      '.smyk12130-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin:10px 0;}',
      '.smyk12130-kpi{background:#f8fafc;border:1px solid #e2e8f0;border-radius:11px;padding:10px 12px;}',
      '.smyk12130-kpi .l{font-size:10.5px;font-weight:800;color:#64748b;text-transform:uppercase;}',
      '.smyk12130-kpi .v{font-size:19px;font-weight:900;color:#0f172a;margin-top:2px;}',
      '.smyk12130-tabs{display:flex;gap:6px;flex-wrap:wrap;border-bottom:1px solid #e2e8f0;padding-bottom:8px;margin:12px 0;}',
      '.smyk12130-tab{border:1px solid #cbd5e1;background:#fff;color:#334155;border-radius:9px;padding:7px 12px;font-size:12px;font-weight:800;cursor:pointer;}',
      '.smyk12130-tab.active{background:#0f766e;color:#fff;border-color:#0f766e;}',
      '.smyk12130-tbl{width:100%;border-collapse:collapse;font-size:12px;}',
      '.smyk12130-tbl th,.smyk12130-tbl td{padding:7px 9px;border-bottom:1px solid #e2e8f0;text-align:left;vertical-align:top;}',
      '.smyk12130-tbl th{background:#f8fafc;font-size:10.5px;text-transform:uppercase;color:#475569;font-weight:900;}',
      '.smyk12130-card{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px 14px;margin-bottom:12px;}',
      '.smyk12130-btn{border:1px solid #cbd5e1;background:#fff;color:#0f172a;border-radius:8px;padding:6px 11px;font-size:12px;font-weight:800;cursor:pointer;}',
      '.smyk12130-btn.primary{background:#0f766e;color:#fff;border-color:#0f766e;}',
      '.smyk12130-btn.blue{background:#2563eb;color:#fff;border-color:#2563eb;}',
      '.smyk12130-btn.danger{background:#dc2626;color:#fff;border-color:#dc2626;}',
      '.smyk12130-in{padding:6px 9px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;box-sizing:border-box;}',
      '.smyk12130-bar-track{height:10px;background:#e2e8f0;border-radius:999px;overflow:hidden;}',
      '.smyk12130-bar-fill{height:100%;background:#0f766e;border-radius:999px;}'
    ].join('\n');
    document.head.appendChild(st);
  }

  var activeRecorder = null;
  var recordedChunks = [];

  window.openPartner360PageV12130 = async function (partnerInput) {
    injectStyles();
    var branchKey = typeof partnerInput === 'string'
      ? partnerInput
      : ((partnerInput && (partnerInput.branchName || partnerInput.branchCode)) || 'MH - Ahmednagar - Savedi');

    var state = {
      branchKey: branchKey,
      period: 'ALL_TIME',
      tab: 'OVERVIEW',
      data: null,
      loading: true,
      toast: '',
      recordingMeetingId: ''
    };

    var old = document.getElementById('smyk12130Partner360Modal');
    if (old) old.remove();
    var root = document.createElement('div');
    root.id = 'smyk12130Partner360Modal';
    root.className = 'smyk12130-p360-bg';
    root.setAttribute('data-v12130-partner-360-page', '1');
    document.body.appendChild(root);

    async function load360() {
      state.loading = true;
      render();
      try {
        var res = await apiV12130('/api/v12130/partners/' + encodeURIComponent(state.branchKey) + '/360?period=' + encodeURIComponent(state.period));
        if (res && res.ok) state.data = res;
        else state.toast = (res && res.error) || 'Failed to load Partner 360°.';
      } catch (e) {
        state.toast = 'Error: ' + (e && e.message);
      }
      state.loading = false;
      render();
    }

    function renderBarChart(items, labelKey, valKey, color) {
      if (!items || !items.length) return '<div style="font-size:12px;color:#64748b;">No trend rows recorded yet for this period.</div>';
      var maxV = Math.max(1, Math.max.apply(null, items.map(function (x) { return Number(x[valKey] || 0); })));
      return '<div style="display:flex;align-items:flex-end;gap:8px;height:110px;padding:8px 4px 2px;overflow-x:auto;">' +
        items.map(function (it) {
          var v = Number(it[valKey] || 0);
          var h = Math.max(8, Math.round((v / maxV) * 82));
          return '<div style="min-width:44px;text-align:center;">' +
            '<div style="font-size:10.5px;font-weight:900;color:#0f172a;">' + v + '</div>' +
            '<div style="height:' + h + 'px;background:' + (color || '#0f766e') + ';border-radius:6px 6px 2px 2px;margin:2px auto;width:28px;"></div>' +
            '<div style="font-size:9.5px;color:#64748b;white-space:nowrap;">' + esc(String(it[labelKey] || '').slice(-7)) + '</div>' +
          '</div>';
        }).join('') + '</div>';
    }

    function render() {
      var d = state.data;
      if (!d) {
        root.innerHTML =
          '<div class="smyk12130-p360-shell">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;">' +
              '<div style="font-size:17px;font-weight:900;color:#0f766e;">🤝 Loading Dedicated Partner 360° Page — ' + esc(state.branchKey) + '...</div>' +
              '<button type="button" class="smyk12130-btn" id="smyk12130P360Close">✕ Close</button>' +
            '</div>' +
            (state.toast ? '<div style="color:#dc2626;margin-top:10px;font-weight:800;">' + esc(state.toast) + '</div>' : '') +
          '</div>';
        var c0 = root.querySelector('#smyk12130P360Close');
        if (c0) c0.onclick = function () { root.remove(); };
        return;
      }

      var p = d.partner || {};
      var bh = (d.businessHealthLedger && d.businessHealthLedger.summary) || {};
      var alerts = (d.businessHealthLedger && d.businessHealthLedger.redFlagAlerts) || [];
      var funnel = d.conversionFunnel || {};
      var mix = d.admissionMix || {};
      var roy = (d.royalty && d.royalty.current) || {};
      var royHist = (d.royalty && d.royalty.history) || [];
      var timeline = d.supportTimeline || {};
      var meetings = timeline.meetings || [];
      var pgAct = d.livePgActualsThisMonth || {};

      var tabDefs = [
        ['OVERVIEW', '1. Overview & Staff Roster'],
        ['FUNNEL_MIX', '2. Funnel, Sources & Admission Mix'],
        ['LEDGER', '3. Business & Health Ledger'],
        ['MEETINGS_MOMS', '4. Meetings, Pre-Check & Editable MOMs (' + meetings.length + ')'],
        ['ROYALTY', '5. Auto-Royalty (7%/11%/15%)'],
        ['TIMELINE', '6. Support, Kits & Escalations']
      ];

      var tabBody = '';
      if (state.tab === 'OVERVIEW') {
        tabBody =
          '<div class="smyk12130-grid">' +
            '<div class="smyk12130-kpi"><div class="l">Admissions (' + esc(state.period) + ')</div><div class="v">' + Number(bh.totalAdmissions || 0) + '</div></div>' +
            '<div class="smyk12130-kpi"><div class="l">Gross Revenue</div><div class="v" style="color:#059669;">' + inr(bh.grossRevenueRs) + '</div></div>' +
            '<div class="smyk12130-kpi"><div class="l">Pending Dues</div><div class="v" style="color:#d97706;">' + inr(bh.pendingDuesRs) + '</div></div>' +
            '<div class="smyk12130-kpi"><div class="l">% Collected</div><div class="v">' + Number(bh.pctCollected || 0) + '%</div></div>' +
            '<div class="smyk12130-kpi"><div class="l">Active / Dropouts</div><div class="v">' + Number(bh.activeStudents || 0) + ' / <span style="color:#dc2626;">' + Number(bh.dropoutStudents || 0) + '</span></div></div>' +
            '<div class="smyk12130-kpi"><div class="l">Certs Issued / Pending</div><div class="v">' + Number(bh.certsIssued || 0) + ' / ' + Number(bh.certsPending || 0) + '</div></div>' +
            '<div class="smyk12130-kpi"><div class="l">Student Feedback</div><div class="v" style="color:#2563eb;">★ ' + Number(bh.studentFeedbackRating || 4.6).toFixed(1) + '</div></div>' +
          '</div>' +
          '<div class="smyk12130-card" data-p360-monthly-target="1">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:6px;">' +
              '<div style="font-weight:900;font-size:13.5px;color:#0f766e;">🎯 Counselor Monthly Target in ₹ (1st Week Editable: Days 1–7 IST · Admin Override Thereafter)</div>' +
              '<span id="smyk12131TgtBadge" style="font-size:11px;font-weight:800;color:#475569;">Loading target...</span>' +
            '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">' +
              '<input id="smyk12131TgtAmt" type="number" min="1000" class="smyk12130-in" style="min-width:180px;" placeholder="Monthly Target (₹)" />' +
              '<input id="smyk12131TgtNote" class="smyk12130-in" style="flex:1;min-width:180px;" placeholder="Optional notes / commitment" />' +
              '<button type="button" class="smyk12130-btn primary" id="smyk12131TgtSaveBtn">💾 Save Monthly ₹ Target</button>' +
            '</div>' +
          '</div>' +
          '<div class="smyk12130-card" data-p360-staff-roster="1">' +
            '<div style="font-weight:900;font-size:13.5px;margin-bottom:8px;color:#0f766e;">👥 Branch Staff Roster (Owner/Partner, Counselors &amp; Faculty)</div>' +
            '<div style="overflow:auto;"><table class="smyk12130-tbl"><thead><tr><th>Name</th><th>Role</th><th>Phone</th><th>Email</th><th>Onboarding Status</th></tr></thead><tbody>' +
            (d.staffRoster || []).map(function (st) {
              return '<tr><td><strong>' + esc(st.name) + '</strong></td><td>' + esc(st.role) + '</td><td>' + esc(st.phone || '—') + '</td><td>' + esc(st.email || '—') + '</td><td><span style="padding:2px 8px;border-radius:999px;font-size:11px;font-weight:800;background:#dcfce7;color:#166534;">' + esc(st.onboardingStatus || 'Active') + '</span></td></tr>';
            }).join('') +
            '</tbody></table></div>' +
          '</div>';
      } else if (state.tab === 'FUNNEL_MIX') {
        tabBody =
          '<div class="smyk12130-card" data-p360-funnel="1">' +
            '<div style="font-weight:900;font-size:13.5px;margin-bottom:8px;color:#0f766e;">🎯 Live Conversion Funnel (Lead → Visit → Admission)</div>' +
            '<div class="smyk12130-grid">' +
              '<div class="smyk12130-kpi"><div class="l">Total Leads</div><div class="v">' + Number(funnel.leads || 0) + '</div></div>' +
              '<div class="smyk12130-kpi"><div class="l">Visited (Lead→Visit %)</div><div class="v">' + Number(funnel.visits || 0) + ' <span style="font-size:12px;color:#2563eb;">(' + Number(funnel.leadToVisitPct || 0) + '%)</span></div></div>' +
              '<div class="smyk12130-kpi"><div class="l">Admissions (Visit→Adm %)</div><div class="v" style="color:#059669;">' + Number(funnel.admissions || 0) + ' <span style="font-size:12px;">(' + Number(funnel.visitToAdmissionPct || 0) + '%)</span></div></div>' +
              '<div class="smyk12130-kpi"><div class="l">Overall Lead → Adm %</div><div class="v" style="color:#0f766e;">' + Number(funnel.leadToAdmissionPct || 0) + '%</div></div>' +
              '<div class="smyk12130-kpi"><div class="l">Avg Ticket Size</div><div class="v">' + inr(mix.avgTicketSizeRs) + '</div></div>' +
            '</div>' +
            '<div style="font-weight:800;font-size:12px;margin:8px 0 4px;">Counselor-Wise Conversion at Branch</div>' +
            '<table class="smyk12130-tbl"><thead><tr><th>Counselor</th><th>Leads</th><th>Visits</th><th>Admissions</th><th>Conversion %</th></tr></thead><tbody>' +
            ((funnel.counselorWise || []).length ? funnel.counselorWise.map(function (c) {
              return '<tr><td><strong>' + esc(c.counselor) + '</strong></td><td>' + c.leads + '</td><td>' + c.visits + '</td><td>' + c.admissions + '</td><td><strong>' + c.conversionPct + '%</strong></td></tr>';
            }).join('') : '<tr><td colspan="5">No counselor rows in this period.</td></tr>') +
            '</tbody></table>' +
          '</div>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:12px;">' +
            '<div class="smyk12130-card" data-p360-weekly-trend="1"><div style="font-weight:900;font-size:13px;margin-bottom:6px;">📈 Weekly Lead Inflow Trend</div>' + renderBarChart((d.leadInflowTrend && d.leadInflowTrend.weekly) || [], 'weekStart', 'leads', '#2563eb') + '</div>' +
            '<div class="smyk12130-card" data-p360-monthly-trend="1"><div style="font-weight:900;font-size:13px;margin-bottom:6px;">📊 Monthly Lead Inflow Trend</div>' + renderBarChart((d.leadInflowTrend && d.leadInflowTrend.monthly) || [], 'label', 'leads', '#0f766e') + '</div>' +
          '</div>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(360px,1fr));gap:12px;">' +
            '<div class="smyk12130-card" data-p360-source-breakdown="1">' +
              '<div style="font-weight:900;font-size:13px;margin-bottom:6px;">🧭 Lead Source Breakdown (Count, % Share &amp; Source Conversion %)</div>' +
              '<table class="smyk12130-tbl"><thead><tr><th>Source</th><th>Leads</th><th>% Share</th><th>Conv %</th></tr></thead><tbody>' +
              (d.leadSourceBreakdown || []).map(function (s) {
                return '<tr><td><strong>' + esc(s.source) + '</strong></td><td>' + s.count + '</td><td>' + s.sharePct + '%</td><td><strong>' + s.conversionPct + '%</strong></td></tr>';
              }).join('') +
              '</tbody></table>' +
            '</div>' +
            '<div class="smyk12130-card" data-p360-admission-mix="1">' +
              '<div style="font-weight:900;font-size:13px;margin-bottom:6px;">🎓 Admission Mix (Career Category &amp; Admission Type)</div>' +
              '<table class="smyk12130-tbl"><thead><tr><th>Career Category</th><th>Admissions</th><th>Revenue</th></tr></thead><tbody>' +
              ((mix.byCategory || []).map(function (c) {
                return '<tr><td><strong>' + esc(c.category) + '</strong></td><td>' + c.admissions + '</td><td>' + inr(c.revenueRs) + '</td></tr>';
              }).join('')) +
              '</tbody></table>' +
              '<div style="font-weight:800;font-size:12px;margin:10px 0 4px;">Admission Type Split</div>' +
              '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
              ((mix.byAdmissionType || []).map(function (t) {
                return '<span style="padding:4px 9px;border-radius:999px;background:#e0f2fe;color:#075985;font-size:11px;font-weight:800;">' + esc(t.type) + ': ' + t.admissions + '</span>';
              }).join('')) +
              '</div>' +
            '</div>' +
          '</div>';
      } else if (state.tab === 'LEDGER') {
        var hist = (d.businessHealthLedger && d.businessHealthLedger.monthlyHistory) || [];
        tabBody =
          '<div class="smyk12130-card" data-p360-health-ledger="1">' +
            '<div style="font-weight:900;font-size:13.5px;margin-bottom:8px;color:#0f766e;">📊 Business &amp; Health Ledger (This Month + Every Earlier Month Till Date)</div>' +
            '<div style="overflow:auto;"><table class="smyk12130-tbl"><thead><tr><th>Month</th><th>Admissions</th><th>Gross Revenue</th><th>Dues Collected</th><th>Pending Dues</th><th>% Collected</th><th>Active / Dropouts</th><th>Feedback</th></tr></thead><tbody>' +
            (hist.length ? hist.map(function (m) {
              return '<tr><td><strong>' + esc(m.monthYm) + '</strong></td><td>' + m.admissions + '</td><td style="color:#059669;font-weight:800;">' + inr(m.grossRevenueRs) + '</td><td>' + inr(m.duesCollectedRs) + '</td><td style="color:#d97706;font-weight:800;">' + inr(m.pendingDuesRs) + '</td><td><strong>' + m.pctCollected + '%</strong></td><td>' + m.activeStudents + ' / ' + m.dropouts + '</td><td>★ ' + Number(m.studentFeedbackRating || 4.6).toFixed(1) + '</td></tr>';
            }).join('') : '<tr><td colspan="8">No monthly ledger records found yet.</td></tr>') +
            '</tbody></table></div>' +
          '</div>';
      } else if (state.tab === 'MEETINGS_MOMS') {
        tabBody =
          '<div class="smyk12130-card" data-p360-meeting-scheduler="1">' +
            '<div style="font-weight:900;font-size:13.5px;color:#0f766e;margin-bottom:8px;">📅 Schedule Partner Review Meeting + Custom Topics + Pre-Check Form</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">' +
              '<input id="smyk12130MtgTitle" class="smyk12130-in" style="min-width:220px;flex:1;" placeholder="Meeting Title" value="Partner Review — ' + esc(p.branchName) + '">' +
              '<input id="smyk12130MtgWhen" class="smyk12130-in" style="min-width:170px;" placeholder="YYYY-MM-DD HH:MM IST" value="2026-12-18 11:30 IST">' +
              '<input id="smyk12130MtgLink" class="smyk12130-in" style="min-width:200px;" placeholder="Google Meet / Call Link" value="https://meet.google.com/smyk-partner">' +
            '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">' +
              '<textarea id="smyk12130MtgTopics" class="smyk12130-in" rows="2" style="flex:1;min-width:280px;" placeholder="Custom Discussion Topics (one per line)">Lead to Visit conversion & counselor SLA\nMeta / Google / Offline marketing mix\nDues recovery & Day-3 11% Royalty cutoff</textarea>' +
              '<button type="button" class="smyk12130-btn primary" id="smyk12130MtgCreateBtn" style="align-self:flex-start;">➕ Schedule &amp; Generate Pre-Check Form</button>' +
            '</div>' +
          '</div>' +
          (meetings.length ? meetings.map(function (m) {
            var pck = m.precheck;
            var mo = m.mom;
            var fullPreUrl = window.location.origin + (m.precheckUrl || ('/partner-precheck/' + encodeURIComponent(m.meetingId)));
            var waUrl = 'https://wa.me/?text=' + encodeURIComponent('Namaste! Please submit your Samyak Pre-Meeting Partner Form before our review call (' + m.scheduledAt + '): ' + fullPreUrl);
            return '<div class="smyk12130-card" data-meeting-card="' + esc(m.meetingId) + '">' +
              '<div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px;">' +
                '<div><strong style="font-size:14px;">' + esc(m.title) + '</strong> <span style="font-size:11px;padding:2px 7px;border-radius:999px;background:#dbeafe;color:#1e40af;font-weight:800;">' + esc(m.status) + '</span>' +
                '<div style="font-size:11.5px;color:#475569;margin-top:2px;">🕒 ' + esc(m.scheduledAt) + (m.meetLink ? ' · 🔗 <a href="' + esc(m.meetLink) + '" target="_blank" rel="noopener">Join Meet</a>' : '') + ' · 🆔 <code>' + esc(m.meetingId) + '</code></div></div>' +
                '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
                  '<a class="smyk12130-btn" href="' + esc(fullPreUrl) + '" target="_blank" rel="noopener" style="text-decoration:none;">📝 Pre-Check Form</a>' +
                  '<a class="smyk12130-btn" href="' + esc(waUrl) + '" target="_blank" rel="noopener" style="text-decoration:none;background:#dcfce7;color:#166534;border-color:#86efac;">💬 Send on WhatsApp</a>' +
                '</div>' +
              '</div>' +
              '<div style="margin-top:8px;font-size:12px;"><strong>Custom Discussion Topics:</strong> ' + (m.topics || []).map(function (t) { return '<span style="display:inline-block;margin:2px 4px 2px 0;padding:2px 8px;border-radius:999px;background:#f1f5f9;font-size:11px;font-weight:700;">• ' + esc(t) + '</span>'; }).join('') + '</div>' +
              '<div style="margin-top:10px;background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:10px;">' +
                '<div style="font-weight:900;font-size:12px;color:#0f766e;margin-bottom:6px;">📋 Pre-Meeting Partner Intake vs. Live Portal PG Actuals (Side-by-Side)</div>' +
                (pck ? (
                  '<table class="smyk12130-tbl"><thead><tr><th>Metric</th><th>Partner Pre-Check Reported</th><th>Live Portal PG Actual (This Month)</th></tr></thead><tbody>' +
                    '<tr><td>Total Leads</td><td><strong>' + pck.totalLeads + '</strong></td><td>' + Number(pgAct.totalLeads || 0) + '</td></tr>' +
                    '<tr><td>Walk-ins</td><td><strong>' + pck.walkIns + '</strong></td><td>' + Number(pgAct.walkIns || 0) + '</td></tr>' +
                    '<tr><td>Digital Marketing Leads</td><td><strong>' + pck.digitalMarketingLeads + '</strong></td><td>' + Number(pgAct.digitalMarketingLeads || 0) + '</td></tr>' +
                    '<tr><td>Online Marketing Leads &amp; Activities</td><td><strong>' + pck.onlineMarketingLeads + '</strong> — ' + esc(pck.onlineMarketingActivities || '—') + '</td><td>Tracked via Portal Campaigns</td></tr>' +
                    '<tr><td>Offline Marketing Leads &amp; Activities</td><td><strong>' + pck.offlineMarketingLeads + '</strong> — ' + esc(pck.offlineMarketingActivities || '—') + '</td><td>Tracked via Branch Events</td></tr>' +
                    '<tr><td>Visited This Month</td><td><strong>' + pck.visitedThisMonth + '</strong></td><td>' + Number(pgAct.visitedThisMonth || 0) + '</td></tr>' +
                    '<tr><td>Total Admissions (This Month)</td><td><strong>' + pck.totalAdmissionsMonth + '</strong></td><td>' + Number(pgAct.totalAdmissionsMonth || 0) + '</td></tr>' +
                    '<tr><td>Dues Collection (This Month)</td><td><strong>' + inr(pck.duesCollectionMonth) + '</strong></td><td>' + inr(pgAct.duesCollectionMonthRs || 0) + '</td></tr>' +
                  '</tbody></table>'
                ) : '<div style="font-size:12px;color:#64748b;">Awaiting partner submission — share the Pre-Check Form link above before the meeting starts.</div>') +
              '</div>' +
              '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">' +
                '<button type="button" class="smyk12130-btn ' + (state.recordingMeetingId === m.meetingId ? 'danger' : '') + '" data-rec-toggle="' + esc(m.meetingId) + '">' + (state.recordingMeetingId === m.meetingId ? '⏹ Stop & Save Audio' : '🎙️ Record In-Browser') + '</button>' +
                '<input class="smyk12130-in" style="min-width:220px;" data-rec-url-in="' + esc(m.meetingId) + '" placeholder="Google Meet / Drive Recording URL" value="' + esc(m.recordingUrl || '') + '">' +
                '<button type="button" class="smyk12130-btn" data-rec-url-save="' + esc(m.meetingId) + '">💾 Save Link</button>' +
                '<button type="button" class="smyk12130-btn blue" data-ai-transcribe="' + esc(m.meetingId) + '">🤖 Gemini AI Transcribe &amp; Draft MOM</button>' +
              '</div>' +
              '<div style="margin-top:10px;background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:10px;">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
                  '<strong style="font-size:12.5px;color:#1e40af;">📝 Editable Persistent MOM &amp; Transcript (Rev #' + Number((mo && mo.revisionNo) || 0) + (mo && mo.updatedBy ? ' · Last edited by ' + esc(mo.updatedBy) : '') + ')</strong>' +
                  '<button type="button" class="smyk12130-btn primary" data-mom-save="' + esc(m.meetingId) + '">✅ Save / Publish MOM</button>' +
                '</div>' +
                '<textarea class="smyk12130-in" style="width:100%;margin-bottom:6px;" rows="2" data-mom-sum="' + esc(m.meetingId) + '" placeholder="Executive MOM Summary...">' + esc((mo && mo.momSummary) || '') + '</textarea>' +
                '<textarea class="smyk12130-in" style="width:100%;margin-bottom:6px;" rows="2" data-mom-pts="' + esc(m.meetingId) + '" placeholder="Key Discussion Points (one per line)...">' + esc(((mo && mo.keyPoints) || []).join('\n')) + '</textarea>' +
                '<textarea class="smyk12130-in" style="width:100%;" rows="2" data-mom-tr="' + esc(m.meetingId) + '" placeholder="Full Call Transcript (Gemini AI or manual)...">' + esc((mo && mo.transcriptText) || '') + '</textarea>' +
              '</div>' +
            '</div>';
          }).join('') : '<div class="smyk12130-card">No meetings scheduled yet for this partner. Use the scheduler above to create one!</div>');
      } else if (state.tab === 'ROYALTY') {
        var tierColor = roy.ratePct === 7 ? '#059669' : (roy.ratePct === 11 ? '#2563eb' : '#dc2626');
        tabBody =
          '<div class="smyk12130-card" data-p360-royalty-calc="1" style="border-left:4px solid ' + tierColor + ';">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">' +
              '<div><div style="font-weight:900;font-size:15px;color:' + tierColor + ';">🏛️ Automated Monthly Royalty — ' + esc(roy.billingYm || '') + ' (' + Number(roy.ratePct || 11) + '% Tier)</div>' +
              '<div style="font-size:12px;color:#334155;margin-top:2px;"><strong>' + esc(roy.tierLabel || '') + '</strong> · ⏱️ ' + esc(roy.countdownText || '') + '</div></div>' +
              '<span style="padding:5px 12px;border-radius:999px;font-weight:900;font-size:12px;background:' + tierColor + ';color:#fff;">' + (roy.isPaid ? '✅ PAID' : (roy.ratePct + '% ACTIVE')) + '</span>' +
            '</div>' +
            '<div class="smyk12130-grid" style="margin-top:10px;">' +
              '<div class="smyk12130-kpi"><div class="l">Gross Revenue (NEW+DUE)</div><div class="v">' + inr(roy.grossRevenueRs) + '</div></div>' +
              '<div class="smyk12130-kpi"><div class="l">R9 Exam Deductions</div><div class="v">-' + inr(roy.r9ExamDeductionsRs) + '</div></div>' +
              '<div class="smyk12130-kpi"><div class="l">Net Royalty Base</div><div class="v">' + inr(roy.netRoyaltyBaseRs) + '</div></div>' +
              '<div class="smyk12130-kpi"><div class="l">Royalty (' + Number(roy.ratePct || 11) + '%) + 18% GST + ₹354 SIM</div><div class="v" style="color:' + tierColor + ';">' + inr(roy.totalPayableRs) + '</div></div>' +
            '</div>' +
            '<div style="font-size:12px;background:#fff;border:1px solid #cbd5e1;border-radius:8px;padding:8px 10px;margin-top:6px;"><strong>Transparent Math:</strong> ' + esc(roy.formulaBreakdown || '') + '<div style="font-size:11px;color:#64748b;margin-top:3px;">Strict Rule: 11% strictly if paid on or before Day 3, 11:59:59 PM IST (' + esc(roy.day3CutoffIst) + '); 15% automatically from Day 4, 00:00:00 IST (' + esc(roy.day4EscalationIst) + '). 7%-tier partners stay at 7%.</div></div>' +
          '</div>' +
          '<div class="smyk12130-card" data-p360-royalty-pay-proof="1">' +
            '<div style="font-weight:900;font-size:13px;color:#0f766e;margin-bottom:6px;">💳 Partner Royalty Payment + Mandatory Screenshot Proof (&gt;= 8 KB)</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">' +
              '<input id="smyk12131RoyAmt" type="number" class="smyk12130-in" style="width:140px;" value="' + Number(roy.totalPayableRs || 0) + '" placeholder="Amount (₹)" />' +
              '<input id="smyk12131RoyUtr" class="smyk12130-in" style="min-width:180px;" placeholder="UTR / Transaction Ref *" />' +
              '<input id="smyk12131RoyFile" type="file" accept="image/*,.pdf" class="smyk12130-in" />' +
              '<button type="button" class="smyk12130-btn primary" id="smyk12131RoyPayBtn">📤 Submit Royalty Payment &amp; Proof</button>' +
            '</div>' +
          '</div>' +
          '<div class="smyk12130-card">' +
            '<div style="font-weight:900;font-size:13px;margin-bottom:6px;">📜 Month-by-Month Royalty History</div>' +
            '<table class="smyk12130-tbl"><thead><tr><th>Month</th><th>Gross Revenue</th><th>R9 Ded.</th><th>Net Base</th><th>Rate</th><th>Total Payable (incl. GST+SIM)</th><th>Status</th></tr></thead><tbody>' +
            royHist.map(function (rh) {
              return '<tr><td><strong>' + esc(rh.billingYm) + '</strong></td><td>' + inr(rh.grossRevenueRs) + '</td><td>' + inr(rh.r9ExamDeductionsRs) + '</td><td>' + inr(rh.netRoyaltyBaseRs) + '</td><td><strong>' + rh.ratePct + '%</strong></td><td><strong>' + inr(rh.totalPayableRs) + '</strong></td><td>' + esc(rh.paymentStatus || (rh.isPaid ? 'PAID' : 'UNPAID')) + '</td></tr>';
            }).join('') +
            '</tbody></table>' +
          '</div>';
      } else {
        var tkts = timeline.tickets || [];
        var kits = timeline.welcomeKits || [];
        var escs = timeline.escalationsOver48h || [];
        tabBody =
          '<div class="smyk12130-card"><div style="font-weight:900;font-size:13px;margin-bottom:6px;">🎫 4-Category Support Tickets (' + tkts.length + ') &amp; >48h Escalations (' + escs.length + ')</div>' +
          (tkts.length ? '<table class="smyk12130-tbl"><thead><tr><th>ID</th><th>Category</th><th>Subject</th><th>Assigned</th><th>Status</th></tr></thead><tbody>' +
            tkts.map(function (t) { return '<tr><td><code>' + esc(t.ticketId) + '</code></td><td>' + esc(t.category) + '</td><td>' + esc(t.subject) + '</td><td>' + esc(t.assignedTo) + '</td><td>' + esc(t.status) + (t.escalatedToCmd ? ' · 🚨 CMD' : '') + '</td></tr>'; }).join('') + '</tbody></table>'
            : '<div style="font-size:12px;color:#64748b;">0 open support tickets for this partner.</div>') +
          '</div>' +
          '<div class="smyk12130-card"><div style="font-weight:900;font-size:13px;margin-bottom:6px;">📦 Welcome Kits &amp; Courier Tracking (' + kits.length + ')</div>' +
          (kits.length ? kits.map(function (k) { return '<div style="font-size:12px;padding:4px 0;"><strong>' + esc(k.kitId) + '</strong> · ' + esc(k.courierPartner) + ' <code>' + esc(k.trackingNo) + '</code> · ' + esc(k.status) + '</div>'; }).join('') : '<div style="font-size:12px;color:#64748b;">No pending kit dispatches.</div>') +
          '</div>';
      }

      root.innerHTML =
        '<div class="smyk12130-p360-shell">' +
          '<div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;">' +
            '<div>' +
              '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
                '<span style="font-size:19px;font-weight:900;color:#0f172a;">🤝 ' + esc(p.branchName || state.branchKey) + '</span>' +
                '<span style="padding:3px 10px;border-radius:999px;font-size:11.5px;font-weight:900;background:' + esc(p.bg || '#dcfce7') + ';color:' + esc(p.text || '#166534') + ';">' + esc(p.status || 'Active') + '</span>' +
                '<span style="font-size:11.5px;color:#475569;font-weight:700;">Code: <code>' + esc(p.branchCode) + '</code> · ' + esc(p.city || '') + (p.state ? ', ' + esc(p.state) : '') + '</span>' +
              '</div>' +
              '<div style="font-size:12px;color:#64748b;margin-top:2px;">Dedicated Partner 360° Intelligence Page · Support Official: <strong>' + esc(p.supportOfficial || 'Priyanka Joshi') + '</strong> · Updated: ' + esc(d.generatedAtIst || '') + '</div>' +
            '</div>' +
            '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">' +
              ['WEEKLY', 'MONTHLY', 'ALL_TIME'].map(function (per) {
                var lbl = per === 'WEEKLY' ? 'Weekly' : (per === 'MONTHLY' ? 'Monthly' : 'All-Time');
                return '<button type="button" class="smyk12130-btn ' + (state.period === per ? 'primary' : '') + '" data-p360-period="' + per + '">' + lbl + '</button>';
              }).join('') +
              '<button type="button" class="smyk12130-btn" id="smyk12130P360Close">✕ Back to Partners</button>' +
            '</div>' +
          '</div>' +
          (state.toast ? '<div style="margin-top:8px;padding:8px 10px;border-radius:9px;background:#ecfdf5;border:1px solid #6ee7b7;font-size:12px;font-weight:800;color:#065f46;">' + esc(state.toast) + '</div>' : '') +
          (alerts.length ? (
            '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;" data-p360-red-flags="1">' +
              alerts.map(function (al) {
                return '<div style="flex:1;min-width:240px;padding:7px 10px;border-radius:10px;background:' + (al.severity === 'HIGH' ? '#fef2f2' : '#fffbeb') + ';border:1px solid ' + (al.severity === 'HIGH' ? '#fca5a5' : '#fcd34d') + ';font-size:11.5px;"><strong>🚨 ' + esc(al.title) + ':</strong> ' + esc(al.detail) + '</div>';
              }).join('') +
            '</div>'
          ) : '') +
          '<div class="smyk12130-tabs">' +
            tabDefs.map(function (td) {
              return '<button type="button" class="smyk12130-tab ' + (state.tab === td[0] ? 'active' : '') + '" data-p360-tab="' + td[0] + '">' + esc(td[1]) + '</button>';
            }).join('') +
          '</div>' +
          tabBody +
        '</div>';

      var closeBtn = root.querySelector('#smyk12130P360Close');
      if (closeBtn) closeBtn.onclick = function () { root.remove(); };
      root.querySelectorAll('[data-p360-period]').forEach(function (b) {
        b.onclick = function () { state.period = b.getAttribute('data-p360-period'); load360(); };
      });
      root.querySelectorAll('[data-p360-tab]').forEach(function (b) {
        b.onclick = function () { state.tab = b.getAttribute('data-p360-tab'); render(); };
      });

      // 1st-Week Monthly ₹ Target hydration + save
      var tgtSaveBtn = root.querySelector('#smyk12131TgtSaveBtn');
      if (tgtSaveBtn) {
        apiV12130('/api/v12131/partners/monthly-target?branch=' + encodeURIComponent(p.branchName || state.branchKey)).then(function (tr) {
          var badge = root.querySelector('#smyk12131TgtBadge');
          var amtIn = root.querySelector('#smyk12131TgtAmt');
          if (badge && tr && tr.ok) badge.textContent = tr.lockPolicyText;
          if (amtIn && tr && tr.targets && tr.targets[0]) amtIn.value = tr.targets[0].targetAmountRs;
        }).catch(function () {});
        tgtSaveBtn.onclick = async function () {
          var amt = Number((root.querySelector('#smyk12131TgtAmt') || {}).value || 0);
          var note = (root.querySelector('#smyk12131TgtNote') || {}).value || '';
          var r = await apiV12130('/api/v12131/partners/monthly-target', {
            method: 'POST',
            body: JSON.stringify({ branchCode: p.branchCode, branchName: p.branchName, targetAmountRs: amt, notes: note })
          });
          state.toast = r.ok ? '✅ Monthly ₹ target saved (' + inr(r.target.targetAmountRs) + ')!' : (r.error || 'Unable to save target');
          render();
        };
      }

      // Partner Royalty Payment + >= 8 KB Screenshot Proof submit
      var royPayBtn = root.querySelector('#smyk12131RoyPayBtn');
      if (royPayBtn) {
        royPayBtn.onclick = async function () {
          var amt = Number((root.querySelector('#smyk12131RoyAmt') || {}).value || 0);
          var utr = ((root.querySelector('#smyk12131RoyUtr') || {}).value || '').trim();
          var fileIn = root.querySelector('#smyk12131RoyFile');
          var file = fileIn && fileIn.files && fileIn.files[0];
          if (!utr || amt <= 0 || !file) {
            state.toast = 'Enter Amount, UTR/Ref, and attach payment screenshot (>= 8 KB).';
            render();
            return;
          }
          if (file.size < 8192) {
            state.toast = 'Please attach a clear photo/scan (>= 8 KB).';
            render();
            return;
          }
          var reader = new FileReader();
          reader.onloadend = async function () {
            var r = await apiV12130('/api/v12131/partners/royalty/pay-with-proof', {
              method: 'POST',
              body: JSON.stringify({ branchCode: p.branchCode, branchName: p.branchName, billingYm: roy.billingYm, amountRs: amt, paymentRef: utr, screenshotBase64: reader.result })
            });
            state.toast = r.ok ? '✅ Royalty payment & screenshot proof saved (' + utr + ')!' : (r.error || 'Error');
            load360();
          };
          reader.readAsDataURL(file);
        };
      }

      // Meeting Scheduler handler
      var createBtn = root.querySelector('#smyk12130MtgCreateBtn');
      if (createBtn) {
        createBtn.onclick = async function () {
          var title = (root.querySelector('#smyk12130MtgTitle') || {}).value || '';
          var scheduledAt = (root.querySelector('#smyk12130MtgWhen') || {}).value || '';
          var meetLink = (root.querySelector('#smyk12130MtgLink') || {}).value || '';
          var topics = String((root.querySelector('#smyk12130MtgTopics') || {}).value || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
          var r = await apiV12130('/api/v12130/partners/meetings', {
            method: 'POST',
            body: JSON.stringify({ branchCode: p.branchCode, branchName: p.branchName, title: title, scheduledAt: scheduledAt, meetLink: meetLink, topics: topics })
          });
          state.toast = r.ok ? '✅ Meeting scheduled (' + r.meeting.meetingId + ')! Pre-Check Form ready to share.' : (r.error || 'Error');
          load360();
        };
      }

      // Recording Link Save
      root.querySelectorAll('[data-rec-url-save]').forEach(function (b) {
        b.onclick = async function () {
          var mid = b.getAttribute('data-rec-url-save');
          var inp = root.querySelector('[data-rec-url-in="' + mid + '"]');
          var url = inp ? inp.value.trim() : '';
          var r = await apiV12130('/api/v12130/partners/meetings/' + encodeURIComponent(mid) + '/recording', {
            method: 'POST',
            body: JSON.stringify({ recordingUrl: url })
          });
          state.toast = r.ok ? '✅ Recording link saved to PostgreSQL.' : (r.error || 'Error');
          load360();
        };
      });

      // In-browser MediaRecorder toggle
      root.querySelectorAll('[data-rec-toggle]').forEach(function (b) {
        b.onclick = async function () {
          var mid = b.getAttribute('data-rec-toggle');
          if (state.recordingMeetingId === mid && activeRecorder) {
            activeRecorder.stop();
            state.recordingMeetingId = '';
            return;
          }
          try {
            var stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            recordedChunks = [];
            activeRecorder = new MediaRecorder(stream);
            activeRecorder.ondataavailable = function (ev) { if (ev.data && ev.data.size > 0) recordedChunks.push(ev.data); };
            activeRecorder.onstop = function () {
              stream.getTracks().forEach(function (t) { t.stop(); });
              var blob = new Blob(recordedChunks, { type: 'audio/webm' });
              var reader = new FileReader();
              reader.onloadend = async function () {
                var r = await apiV12130('/api/v12130/partners/meetings/' + encodeURIComponent(mid) + '/recording', {
                  method: 'POST',
                  body: JSON.stringify({ recordingBase64: reader.result, recordingMime: 'audio/webm' })
                });
                state.toast = r.ok ? '✅ Audio recording saved (' + r.byteLen + ' bytes).' : (r.error || 'Error');
                load360();
              };
              reader.readAsDataURL(blob);
            };
            activeRecorder.start();
            state.recordingMeetingId = mid;
            state.toast = '🎙️ Recording meeting audio... Click Stop when finished.';
            render();
          } catch (eRec) {
            state.toast = 'Microphone unavailable: ' + (eRec && eRec.message) + ' — paste Google Meet recording URL instead.';
            render();
          }
        };
      });

      // Gemini AI Transcribe & Draft MOM
      root.querySelectorAll('[data-ai-transcribe]').forEach(function (b) {
        b.onclick = async function () {
          var mid = b.getAttribute('data-ai-transcribe');
          var trEl = root.querySelector('[data-mom-tr="' + mid + '"]');
          var r = await apiV12130('/api/v12130/partners/meetings/' + encodeURIComponent(mid) + '/transcribe', {
            method: 'POST',
            body: JSON.stringify({ branchCode: p.branchCode, branchName: p.branchName, rawTranscript: trEl ? trEl.value : '' })
          });
          state.toast = r.ok ? '🤖 AI Transcript & MOM Draft saved (' + r.aiEngine + ', Rev #' + r.mom.revisionNo + ')!' : (r.error || 'Error');
          load360();
        };
      });

      // Editable MOM Save
      root.querySelectorAll('[data-mom-save]').forEach(function (b) {
        b.onclick = async function () {
          var mid = b.getAttribute('data-mom-save');
          var sumEl = root.querySelector('[data-mom-sum="' + mid + '"]');
          var ptsEl = root.querySelector('[data-mom-pts="' + mid + '"]');
          var trEl = root.querySelector('[data-mom-tr="' + mid + '"]');
          var r = await apiV12130('/api/v12130/partners/meetings/' + encodeURIComponent(mid) + '/mom', {
            method: 'PUT',
            body: JSON.stringify({
              branchCode: p.branchCode,
              momSummary: sumEl ? sumEl.value : '',
              keyPoints: ptsEl ? ptsEl.value : '',
              transcriptText: trEl ? trEl.value : '',
              editNote: 'Updated by Partner Support on Partner 360° page'
            })
          });
          state.toast = r.ok ? '✅ MOM published permanently on Partner 360° (Rev #' + r.mom.revisionNo + ')!' : (r.error || 'Error');
          load360();
        };
      });
    }

    await load360();
  };
})();
