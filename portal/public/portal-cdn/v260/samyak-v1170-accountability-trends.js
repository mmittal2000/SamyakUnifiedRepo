/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.18 (Gate 137) — FULL-PAGE 5-HORIZON TRENDS (7d–1y)
 * & DETERMINISTIC ANTI-BLUFF REVIEW DESK (PAGES-NOT-POPUPS, 100% LIVE PG)
 * ============================================================================
 * Renders cleanly inside #smyk700AppleOsStage (zero cramped modals, theme-aware
 * interactive SVG charts, zero mobile overflow). Preserves v11.7.0 My Tasks &
 * Daily Streak drawer contract for staff.
 * ============================================================================
 */
(function () {
  'use strict';
  if (typeof window !== 'undefined' && window.__samyakV1170TrendsUiLoaded) return;
  if (typeof window !== 'undefined') window.__samyakV1170TrendsUiLoaded = true;

  var STATE_V117 = {
    view: 'TRENDS', // 'TRENDS' | 'ANTIBLUFF'
    horizon: '30d', // '7d' | '30d' | '90d' | '6m' | '1y'
    branch: '',
    page: 1,
    trendsData: null,
    antiBluffData: null,
    toast: ''
  };

  window.__setV1170Page = function (p) {
    STATE_V117.page = Math.max(1, Number(p || 1));
    renderWorkspace();
  };

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function fmtInr(n) {
    var num = Number(n || 0);
    if (Math.abs(num) >= 10000000) return '₹' + (num / 10000000).toFixed(2) + 'Cr';
    if (Math.abs(num) >= 100000) return '₹' + (num / 100000).toFixed(2) + 'L';
    return '₹' + Math.round(num).toLocaleString('en-IN');
  }

  function getAuthV117() {
    var st = window.STATE || {};
    var realEm = String(st.realEmail || st.email || (window.localStorage && localStorage.getItem('smyk_user_email')) || '').trim().toLowerCase();
    var em = String(st.email || realEm).trim().toLowerCase();
    var viewAs = String(st.viewAsRole || '').trim();
    var qs = 'email=' + encodeURIComponent(em) + (realEm ? '&realEmail=' + encodeURIComponent(realEm) : '') + (viewAs ? '&viewAsRole=' + encodeURIComponent(viewAs) : '');
    return { email: em, realEmail: realEm, viewAs: viewAs, qs: qs };
  }

  function apiFetch(url, opts) {
    var a = getAuthV117();
    var sep = url.indexOf('?') >= 0 ? '&' : '?';
    var headers = Object.assign({
      'Content-Type': 'application/json',
      'x-samyak-user': a.email,
      'x-samyak-real-user': a.realEmail,
      'x-samyak-view-as-role': a.viewAs
    }, (opts && opts.headers) || {});
    return fetch(url + sep + a.qs, Object.assign({}, opts || {}, { headers: headers }))
      .then(function (r) { return r.json().then(function (j) { return { status: r.status, ok: r.ok, data: j }; }); });
  }

  function ensureStylesV117() {
    if (document.getElementById('smyk1170TrendsCss')) return;
    var st = document.createElement('style');
    st.id = 'smyk1170TrendsCss';
    st.textContent = [
      '#smyk1170FullPageWorkspace { background: var(--bg-card,#FFFFFF); border: 1px solid var(--border-subtle,#E2DFD9); border-radius: 18px; padding: 18px 20px; box-shadow: 0 10px 28px rgba(15,23,42,0.06); font-family:"Plus Jakarta Sans","Inter",system-ui,sans-serif; max-width:100%; box-sizing:border-box; }',
      '.smyk1170-hdr { display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:12px; padding-bottom:14px; border-bottom:1px solid var(--border-subtle,#E2DFD9); margin-bottom:14px; }',
      '.smyk1170-pill { border:1px solid var(--border-subtle,#D4D0C8); background:var(--bg-elevated,#F8F7F4); color:var(--text-primary,#18181B); border-radius:999px; padding:7px 14px; font-size:12.5px; font-weight:800; cursor:pointer; }',
      '.smyk1170-pill.active { background:#6D5DFB; color:#FFF; border-color:#6D5DFB; }',
      '.smyk1170-kpis { display:grid; grid-template-columns:repeat(auto-fit,minmax(170px,1fr)); gap:10px; margin-bottom:14px; }',
      '.smyk1170-card { background:var(--bg-elevated,#FAF8F5); border:1px solid var(--border-subtle,#E2DFD9); border-radius:14px; padding:14px 16px; }',
      '.smyk1170-chart-box { background:var(--bg-card,#FFFFFF); border:1px solid var(--border-subtle,#E2DFD9); border-radius:14px; padding:14px; margin-bottom:14px; overflow-x:auto; max-width:100%; }',
      '.smyk1170-badge { display:inline-flex; align-items:center; padding:3px 9px; border-radius:999px; font-size:11px; font-weight:800; }',
      '.smyk1170-badge.HIGH { background:rgba(239,68,68,0.16); color:#B91C1C; }',
      '.smyk1170-badge.MEDIUM { background:rgba(245,158,11,0.18); color:#B45309; }',
      '.smyk1170-badge.OK { background:rgba(16,185,129,0.16); color:#047857; }',
      '.smyk1170-btn { border:1px solid var(--border-subtle,#D4D0C8); background:var(--bg-card,#FFFFFF); color:var(--text-primary,#18181B); border-radius:10px; padding:6px 12px; font-size:12px; font-weight:800; cursor:pointer; min-height:34px; }',
      '.smyk1170-btn.primary { background:#6D5DFB; border-color:#6D5DFB; color:#FFF; }',
      '.smyk1170-btn.mint { background:#10B981; border-color:#10B981; color:#FFF; }',
      '.smyk1170-in { padding:7px 11px; border-radius:10px; border:1px solid var(--border-subtle,#D4D0C8); background:var(--bg-input,#FFFFFF); color:var(--text-primary,#18181B); font-size:12.5px; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  function getActiveMountHost() {
    var stage = document.getElementById('smyk700AppleOsStage');
    if (!stage) return document.body;
    var panels = Array.prototype.slice.call(stage.querySelectorAll('.smyk1137-view-panel'));
    var vis = panels.find(function (p) { return p.style && p.style.display !== 'none' && p.offsetParent !== null; })
      || panels.find(function (p) { return p.style && p.style.display === 'block'; });
    return vis || stage;
  }

  function buildInteractiveTrendSvg(series) {
    var pts = Array.isArray(series) ? series : [];
    if (!pts.length) {
      return '<div style="padding:26px;text-align:center;opacity:0.75;font-size:13px;">No transactions recorded in this date horizon yet. Switch horizon (30d / 90d / 6m / 1y) to inspect longer history.</div>';
    }
    var W = 820;
    var H = 250;
    var padL = 58;
    var padR = 24;
    var padT = 22;
    var padB = 38;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;
    var maxCol = Math.max(1, Math.max.apply(null, pts.map(function (p) { return Number(p.collectionsInr || 0); })));
    var maxAdm = Math.max(1, Math.max.apply(null, pts.map(function (p) { return Number(p.admissionsCount || 0); })));
    var stepX = pts.length > 1 ? (plotW / (pts.length - 1)) : plotW / 2;

    var linePts = [];
    var barRects = [];
    var dots = [];
    var xLabels = [];
    var labelEvery = Math.max(1, Math.ceil(pts.length / 8));

    pts.forEach(function (p, i) {
      var cx = pts.length > 1 ? (padL + i * stepX) : (padL + plotW / 2);
      var colY = padT + plotH - (Number(p.collectionsInr || 0) / maxCol) * plotH;
      var admH = (Number(p.admissionsCount || 0) / maxAdm) * (plotH * 0.45);
      var barW = Math.max(6, Math.min(24, (plotW / Math.max(pts.length, 4)) * 0.45));
      linePts.push(cx.toFixed(1) + ',' + colY.toFixed(1));
      barRects.push('<rect x="' + (cx - barW / 2).toFixed(1) + '" y="' + (padT + plotH - admH).toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + admH.toFixed(1) + '" rx="4" fill="rgba(16,185,129,0.28)"><title>' + esc(p.label + ': ' + p.admissionsCount + ' Admissions · Conv ' + p.conversionPct + '%') + '</title></rect>');
      dots.push('<circle cx="' + cx.toFixed(1) + '" cy="' + colY.toFixed(1) + '" r="4.5" fill="#6D5DFB" stroke="#FFFFFF" stroke-width="1.8" style="cursor:pointer;"><title>' + esc(p.label + ' — Collected: ' + fmtInr(p.collectionsInr) + ' · Admissions: ' + p.admissionsCount + ' · Conv: ' + p.conversionPct + '%') + '</title></circle>');
      if (i % labelEvery === 0 || i === pts.length - 1) {
        xLabels.push('<text x="' + cx.toFixed(1) + '" y="' + (H - 12) + '" text-anchor="middle" font-size="10.5" fill="var(--text-secondary,#52525B)">' + esc(p.label) + '</text>');
      }
    });

    var areaPath = 'M ' + padL + ',' + (padT + plotH) + ' L ' + linePts.join(' L ') + ' L ' + (pts.length > 1 ? (padL + (pts.length - 1) * stepX).toFixed(1) : (padL + plotW / 2).toFixed(1)) + ',' + (padT + plotH) + ' Z';
    var yTicks = [0, 0.5, 1].map(function (f) {
      var y = padT + plotH - f * plotH;
      return '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="var(--border-subtle,#E2DFD9)" stroke-dasharray="3,3" />' +
             '<text x="' + (padL - 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" font-size="10" fill="var(--text-secondary,#52525B)">' + esc(fmtInr(maxCol * f)) + '</text>';
    }).join('');

    return '<svg id="smyk1170FiveHorizonSvg" viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;max-height:270px;display:block;" role="img" aria-label="5-Horizon Revenue and Admissions Trend Chart">' +
      '<defs><linearGradient id="smyk1170Grad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6D5DFB" stop-opacity="0.30"/><stop offset="100%" stop-color="#6D5DFB" stop-opacity="0.02"/></linearGradient></defs>' +
      yTicks +
      barRects.join('') +
      '<path d="' + areaPath + '" fill="url(#smyk1170Grad)" />' +
      '<polyline fill="none" stroke="#6D5DFB" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" points="' + linePts.join(' ') + '" />' +
      dots.join('') +
      xLabels.join('') +
    '</svg>' +
    '<div style="display:flex;gap:16px;flex-wrap:wrap;font-size:11.5px;margin-top:6px;opacity:0.85;">' +
      '<span><strong style="color:#6D5DFB;">● Line:</strong> Collections (₹ · Form Submission Date)</span>' +
      '<span><strong style="color:#10B981;">■ Bars:</strong> Admissions Count (Hover points for Lead Conv %)</span>' +
    '</div>';
  }

  function renderWorkspace() {
    ensureStylesV117();
    var oldMod = document.getElementById('smyk1170ModalOverlay');
    if (oldMod) oldMod.remove();
    var host = getActiveMountHost();
    if (!host) return;

    var innerHtml = '';
    if (STATE_V117.view === 'TRENDS') {
      var td = STATE_V117.trendsData || {};
      var sm = td.summary || {};
      var horizons = ['7d', '30d', '90d', '6m', '1y'];
      innerHtml =
        '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between;margin-bottom:14px;">' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            horizons.map(function (h) {
              return '<button type="button" class="smyk1170-pill ' + (STATE_V117.horizon === h ? 'active' : '') + '" data-horizon="' + h + '">' + h.toUpperCase() + '</button>';
            }).join('') +
          '</div>' +
          '<div style="display:flex;gap:6px;align-items:center;">' +
            '<input id="smyk1170BranchIn" class="smyk1170-in" placeholder="Optional branch filter..." value="' + esc(STATE_V117.branch) + '" />' +
            '<button type="button" class="smyk1170-btn primary" id="smyk1170ApplyBranch">Filter</button>' +
          '</div>' +
        '</div>' +
        '<div class="smyk1170-kpis">' +
          '<div class="smyk1170-card"><div style="font-size:11px;font-weight:800;opacity:0.75;">HORIZON COLLECTIONS (' + esc(STATE_V117.horizon.toUpperCase()) + ')</div><div style="font-size:22px;font-weight:900;color:#6D5DFB;">' + fmtInr(sm.totalCollectionsInr) + '</div></div>' +
          '<div class="smyk1170-card"><div style="font-size:11px;font-weight:800;opacity:0.75;">ADMISSIONS ENROLLED</div><div style="font-size:22px;font-weight:900;color:#10B981;">' + Number(sm.totalAdmissions || 0).toLocaleString('en-IN') + '</div></div>' +
          '<div class="smyk1170-card"><div style="font-size:11px;font-weight:800;opacity:0.75;">LEADS LOGGED</div><div style="font-size:22px;font-weight:900;">' + Number(sm.totalLeads || 0).toLocaleString('en-IN') + '</div></div>' +
          '<div class="smyk1170-card"><div style="font-size:11px;font-weight:800;opacity:0.75;">AVG LEAD CONVERSION %</div><div style="font-size:22px;font-weight:900;color:#D97706;">' + Number(sm.avgConversionPct || 0).toFixed(1) + '%</div></div>' +
        '</div>' +
        '<div class="smyk1170-chart-box" data-v1136-chart-panel="accountability-trends">' + buildInteractiveTrendSvg(td.series || []) + '</div>';
    } else {
      var ab = STATE_V117.antiBluffData || {};
      if (ab.denied) {
        innerHtml = '<div class="smyk1170-card" style="padding:22px;text-align:center;color:#B91C1C;font-weight:800;">🔒 Anti-Bluff Detector review desk is strictly restricted to CMD &amp; Authorized HO Managers.</div>';
      } else {
        var alerts = Array.isArray(ab.alerts) ? ab.alerts : [];
        const pageSz = 50;
        var totalPages = Math.max(1, Math.ceil(alerts.length / pageSz));
        var curPage = Math.min(totalPages, Math.max(1, Number(STATE_V117.page || 1)));
        var pageAlerts = alerts.slice((curPage - 1) * pageSz, curPage * pageSz);
        var th = ab.thresholds || { rapidLogSeconds: 30, maxIdenticalRemarks: 3 };
        innerHtml =
          '<div class="smyk1170-card" style="margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">' +
            '<div><strong>Live Deterministic SQL Rules Active:</strong> Rapid-Fire Calls (&lt;' + th.rapidLogSeconds + 's) · Copy-Paste Remarks (&ge;' + th.maxIdenticalRemarks + ' leads/24h) · Ghost Batch Completion · Unbacked Fee Promises (&gt;7d)</div>' +
            '<span class="smyk1170-badge ' + (Number(ab.openCount || 0) > 0 ? 'HIGH' : 'OK') + '">' + Number(ab.openCount || 0) + ' Open Alert(s)</span>' +
          '</div>' +
          (pageAlerts.length ? pageAlerts.map(function (al) {
            var actDone = al.action_status && al.action_status !== 'OPEN';
            return '<div class="smyk1170-card" style="margin-bottom:10px;" data-alert-id="' + esc(al.id) + '">' +
              '<div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px;">' +
                '<div>' +
                  '<span class="smyk1170-badge ' + esc(al.severity || 'MEDIUM') + '">' + esc(al.signal_label || al.signal_type) + '</span> ' +
                  '<strong style="margin-left:6px;">' + esc(al.staff_name) + '</strong> <span style="opacity:0.75;">(' + esc(al.branch) + ')</span>' +
                  '<div style="font-size:12.5px;margin-top:6px;">' + esc(al.evidence_text) + '</div>' +
                '</div>' +
                '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">' +
                  (actDone
                    ? '<span class="smyk1170-badge OK">✓ ' + esc(al.action_status.replace(/_/g, ' ')) + '</span>'
                    : '<button type="button" class="smyk1170-btn mint" data-ab-act="MARK_REVIEWED" data-ab-id="' + esc(al.id) + '">✓ Mark Reviewed</button>' +
                      '<button type="button" class="smyk1170-btn primary" data-ab-act="SEND_COACHING_NUDGE" data-ab-id="' + esc(al.id) + '">💬 Send Coaching Nudge</button>' +
                      '<button type="button" class="smyk1170-btn" data-ab-act="DISMISS" data-ab-id="' + esc(al.id) + '">✕ Dismiss</button>') +
                '</div>' +
              '</div>' +
            '</div>';
          }).join('') : '<div class="smyk1170-card" style="padding:26px;text-align:center;"><div style="font-size:16px;font-weight:900;color:#047857;">🟢 Zero Anti-Bluff Anomalies Detected</div><div style="font-size:12.5px;opacity:0.8;margin-top:4px;">All live lead logs, batch records, and fee follow-ups are clean against your current Tunable Benchmarks.</div></div>');
      }
    }

    host.innerHTML =
      '<section id="smyk1170FullPageWorkspace" data-v12118-fullpage="1">' +
        '<div class="smyk1170-hdr">' +
          '<div>' +
            '<button type="button" class="smyk1170-btn" id="smyk1170BackBtn" style="margin-bottom:8px;">← Back to Portal</button>' +
            '<div style="font-size:11px;font-weight:800;color:#6D5DFB;text-transform:uppercase;">LIVE POSTGRESQL TIME-SERIES &amp; DETERMINISTIC INTEGRITY ENGINE</div>' +
            '<h2 style="margin:3px 0 0;font-size:21px;font-weight:900;">📈 5-Horizon Trends &amp; 🕵️ Anti-Bluff Detector</h2>' +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<button type="button" class="smyk1170-pill ' + (STATE_V117.view === 'TRENDS' ? 'active' : '') + '" id="smyk1170TabTrends">📈 5-Horizon Trends (7d–1y)</button>' +
            '<button type="button" class="smyk1170-pill ' + (STATE_V117.view === 'ANTIBLUFF' ? 'active' : '') + '" id="smyk1170TabAntiBluff">🕵️ Anti-Bluff Review Desk</button>' +
          '</div>' +
        '</div>' +
        (STATE_V117.toast ? '<div style="margin-bottom:12px;padding:9px 12px;border-radius:10px;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.3);font-size:12.5px;font-weight:800;">' + esc(STATE_V117.toast) + '</div>' : '') +
        innerHtml +
      '</section>';

    bindHandlers();
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (_e) {}
  }

  function bindHandlers() {
    var backBtn = document.getElementById('smyk1170BackBtn');
    if (backBtn) backBtn.onclick = function () {
      if (typeof window.navV700 === 'function') window.navV700('HOME');
      else if (typeof window.renderActiveStage === 'function') window.renderActiveStage({ forceFresh: true });
    };
    var tTrends = document.getElementById('smyk1170TabTrends');
    if (tTrends) tTrends.onclick = function () { STATE_V117.view = 'TRENDS'; loadActive(); };
    var tAb = document.getElementById('smyk1170TabAntiBluff');
    if (tAb) tAb.onclick = function () { STATE_V117.view = 'ANTIBLUFF'; loadActive(); };

    Array.prototype.slice.call(document.querySelectorAll('#smyk1170FullPageWorkspace [data-horizon]')).forEach(function (btn) {
      btn.onclick = function () {
        STATE_V117.horizon = btn.getAttribute('data-horizon') || '30d';
        loadActive();
      };
    });
    var applyBr = document.getElementById('smyk1170ApplyBranch');
    if (applyBr) applyBr.onclick = function () {
      STATE_V117.branch = (document.getElementById('smyk1170BranchIn') || {}).value || '';
      loadActive();
    };
    Array.prototype.slice.call(document.querySelectorAll('#smyk1170FullPageWorkspace [data-ab-act]')).forEach(function (btn) {
      btn.onclick = function () {
        var id = btn.getAttribute('data-ab-id');
        var act = btn.getAttribute('data-ab-act');
        var alerts = (STATE_V117.antiBluffData && STATE_V117.antiBluffData.alerts) || [];
        var al = alerts.find(function (x) { return x.id === id; }) || {};
        btn.disabled = true;
        apiFetch('/api/v1170/anti-bluff/' + encodeURIComponent(id) + '/action', {
          method: 'POST',
          body: JSON.stringify({
            action: act,
            signal_type: al.signal_type,
            staff_email: al.staff_email,
            staff_name: al.staff_name,
            branch: al.branch,
            severity: al.severity,
            evidence_text: al.evidence_text
          })
        }).then(function (r) {
          STATE_V117.toast = r.ok ? ('✅ Saved action "' + act.replace(/_/g, ' ') + '" to PostgreSQL.') : '⚠️ Action blocked.';
          loadActive();
        });
      };
    });
  }

  function loadActive() {
    renderWorkspace();
    if (STATE_V117.view === 'TRENDS') {
      apiFetch('/api/v1170/trends?horizon=' + encodeURIComponent(STATE_V117.horizon) + '&branch=' + encodeURIComponent(STATE_V117.branch))
        .then(function (r) {
          STATE_V117.trendsData = r.ok ? r.data : { series: [] };
          renderWorkspace();
        });
    } else {
      apiFetch('/api/v1170/anti-bluff')
        .then(function (r) {
          STATE_V117.antiBluffData = r.ok ? r.data : { denied: true };
          renderWorkspace();
        });
    }
  }

  window.openCmdAccountabilityTrendsV1170 = function (horizonOrView) {
    var v = String(horizonOrView || '').toLowerCase();
    if (v === 'antibluff' || v === 'anti-bluff') {
      STATE_V117.view = 'ANTIBLUFF';
    } else {
      STATE_V117.view = 'TRENDS';
      if (['7d', '30d', '90d', '6m', '1y'].indexOf(v) >= 0) STATE_V117.horizon = v;
    }
    STATE_V117.toast = '';
    loadActive();
  };

  window.openAntiBluffWorkspaceV1170 = function () {
    window.openCmdAccountabilityTrendsV1170('antibluff');
  };

  window.openMyTasksStreakV1170 = function () {
    if (typeof window.openTickTickTasksV1213 === 'function') return window.openTickTickTasksV1213();
    window.openCmdAccountabilityTrendsV1170('30d');
  };
})();
