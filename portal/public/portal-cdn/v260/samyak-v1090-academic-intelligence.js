/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.18 (Gate 137) — FULL-PAGE ACADEMIC QA STUDIO &
 * CMD-ONLY STAFF NET-WORTH / ROI MATRIX (PAGES-NOT-POPUPS, 100% LIVE PG)
 * ============================================================================
 * Replaces legacy modal backdrop with a clean full-page workspace mounted
 * directly inside #smyk700AppleOsStage (theme-aware Day / Night / Eye-Care).
 * ============================================================================
 */
(function () {
  'use strict';
  if (typeof window !== 'undefined' && window.__samyakV1090AcademicUiLoaded) return;
  if (typeof window !== 'undefined') window.__samyakV1090AcademicUiLoaded = true;

  var CMD_EMAIL = 'mmittal2000@gmail.com';
  var state = {
    mode: 'academics', // 'academics' | 'cmd_roi'
    acadTab: 'qa',     // 'qa' | 'syllabus' | 'matcher'
    qaRows: [],
    syllabusData: null,
    matchCourse: 'Python & Data Science',
    matchBranch: '',
    matchRows: [],
    roiData: null,
    roiBranch: '',
    roiRole: 'ALL',
    roiSortBy: 'roi_multiple',
    roiSortDir: 'desc',
    toast: ''
  };

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function fmtInr(n) {
    return '₹' + Math.round(Number(n || 0)).toLocaleString('en-IN');
  }

  function getAuth() {
    var st = window.STATE || {};
    var realEm = String(st.realEmail || st.email || (window.localStorage && localStorage.getItem('smyk_user_email')) || '').trim().toLowerCase();
    var em = String(st.email || realEm).trim().toLowerCase();
    var viewAs = String(st.viewAsRole || '').trim();
    var isViewAs = Boolean((viewAs && !/^(cmd|owner|superadmin|mm_owner)$/i.test(viewAs)) || (em && realEm && em !== realEm));
    var isStrictCmd = Boolean(!isViewAs && realEm === CMD_EMAIL && (!em || em === CMD_EMAIL));
    var qs = 'email=' + encodeURIComponent(em) + (realEm ? '&realEmail=' + encodeURIComponent(realEm) : '') + (viewAs ? '&viewAsRole=' + encodeURIComponent(viewAs) : '');
    return { email: em, realEmail: realEm, viewAs: viewAs, isStrictCmd: isStrictCmd, qs: qs };
  }

  function apiFetch(url, opts) {
    var a = getAuth();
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

  function ensureStyles() {
    if (document.getElementById('smyk1090AcadStyles')) return;
    var st = document.createElement('style');
    st.id = 'smyk1090AcadStyles';
    st.textContent = [
      '#smyk1090FullPageWorkspace { background: var(--bg-card, #FFFFFF); border: 1px solid var(--border-subtle, #E2DFD9); border-radius: 18px; padding: 18px 20px; box-shadow: 0 10px 28px rgba(15,23,42,0.06); font-family: "Plus Jakarta Sans","Inter",system-ui,sans-serif; }',
      '.smyk1090-hdr { display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:12px; padding-bottom:14px; border-bottom:1px solid var(--border-subtle,#E2DFD9); margin-bottom:14px; }',
      '.smyk1090-tabs { display:flex; gap:8px; flex-wrap:wrap; margin-bottom:14px; }',
      '.smyk1090-tab { border:1px solid var(--border-subtle,#E2DFD9); background:var(--bg-elevated,#F8F7F4); color:var(--text-primary,#18181B); border-radius:999px; padding:7px 14px; font-size:12.5px; font-weight:800; cursor:pointer; }',
      '.smyk1090-tab.active { background:#6D5DFB; color:#FFF; border-color:#6D5DFB; }',
      '.smyk1090-card { background:var(--bg-elevated,#FAF8F5); border:1px solid var(--border-subtle,#E2DFD9); border-radius:14px; padding:14px 16px; }',
      '.smyk1090-grid2 { display:grid; grid-template-columns:repeat(auto-fit,minmax(310px,1fr)); gap:14px; }',
      '.smyk1090-kpis { display:grid; grid-template-columns:repeat(auto-fit,minmax(170px,1fr)); gap:10px; margin-bottom:14px; }',
      '.smyk1090-in { width:100%; box-sizing:border-box; padding:8px 11px; border-radius:10px; border:1px solid var(--border-subtle,#D4D0C8); background:var(--bg-input,#FFFFFF); color:var(--text-primary,#18181B); font-size:12.5px; }',
      '.smyk1090-btn { border:1px solid var(--border-subtle,#D4D0C8); background:var(--bg-card,#FFFFFF); color:var(--text-primary,#18181B); border-radius:10px; padding:7px 13px; font-size:12.5px; font-weight:800; cursor:pointer; min-height:36px; }',
      '.smyk1090-btn.primary { background:#6D5DFB; border-color:#6D5DFB; color:#FFF; }',
      '.smyk1090-btn.mint { background:#10B981; border-color:#10B981; color:#FFF; }',
      '.smyk1090-badge { display:inline-flex; align-items:center; padding:3px 9px; border-radius:999px; font-size:11px; font-weight:800; }',
      '.smyk1090-badge.ok { background:rgba(16,185,129,0.16); color:#047857; }',
      '.smyk1090-badge.warn { background:rgba(245,158,11,0.18); color:#B45309; }',
      '.smyk1090-badge.bad { background:rgba(239,68,68,0.16); color:#B91C1C; }',
      '.smyk1090-tbl-wrap { width:100%; overflow-x:auto; border-radius:12px; border:1px solid var(--border-subtle,#E2DFD9); }',
      '.smyk1090-tbl { width:100%; border-collapse:collapse; font-size:12.5px; font-variant-numeric:tabular-nums; }',
      '.smyk1090-tbl th { text-align:left; padding:10px 12px; background:var(--bg-elevated,#F4F2EE); border-bottom:1px solid var(--border-subtle,#E2DFD9); font-weight:800; cursor:pointer; white-space:nowrap; }',
      '.smyk1090-tbl td { padding:10px 12px; border-bottom:1px solid var(--border-subtle,#E2DFD9); }',
      '.smyk1090-topic-row { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:10px 12px; border-radius:10px; border:1px solid var(--border-subtle,#E2DFD9); background:var(--bg-card,#FFFFFF); margin-bottom:8px; cursor:pointer; }'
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

  function renderFullPage() {
    ensureStyles();
    var oldModal = document.getElementById('smyk1090Backdrop');
    if (oldModal) oldModal.remove();
    var host = getActiveMountHost();
    if (!host) return;
    var a = getAuth();

    var bodyHtml = '';
    if (state.mode === 'cmd_roi') {
      bodyHtml = renderCmdRoiHtml();
    } else {
      bodyHtml = renderAcademicsHtml();
    }

    host.innerHTML =
      '<section id="smyk1090FullPageWorkspace" data-v12118-fullpage="1" data-mode="' + esc(state.mode) + '">' +
        '<div class="smyk1090-hdr">' +
          '<div>' +
            '<button type="button" class="smyk1090-btn" id="smyk1090BackBtn" style="margin-bottom:8px;">← Back to Portal</button>' +
            '<div style="font-size:11px;font-weight:800;color:#6D5DFB;text-transform:uppercase;">' + (state.mode === 'cmd_roi' ? 'CMD PRIVATE ANALYTICS · STRICT RBAC' : 'LIVE POSTGRESQL ACADEMIC QUALITY STUDIO') + '</div>' +
            '<h2 style="margin:3px 0 0;font-size:21px;font-weight:900;">' + (state.mode === 'cmd_roi' ? '💎 CMD Staff Net-Worth & ROI Matrix' : '🎓 Academic QA, Micro-Syllabus & Smart Faculty Match') + '</h2>' +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<button type="button" class="smyk1090-tab ' + (state.mode === 'academics' ? 'active' : '') + '" id="smyk1090ModeAcad">🎓 Academic QA Studio</button>' +
            (a.isStrictCmd ? '<button type="button" class="smyk1090-tab ' + (state.mode === 'cmd_roi' ? 'active' : '') + '" id="smyk1090ModeRoi">💎 CMD Staff ROI Matrix</button>' : '') +
          '</div>' +
        '</div>' +
        (state.toast ? '<div style="margin-bottom:12px;padding:9px 12px;border-radius:10px;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.3);font-size:12.5px;font-weight:800;">' + esc(state.toast) + '</div>' : '') +
        bodyHtml +
      '</section>';

    bindHandlers();
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (_e) {}
  }

  function renderAcademicsHtml() {
    var tabsHtml =
      '<div class="smyk1090-tabs">' +
        '<button type="button" class="smyk1090-tab ' + (state.acadTab === 'qa' ? 'active' : '') + '" data-atab="qa">🎙️ Recorded Class Transcript QA</button>' +
        '<button type="button" class="smyk1090-tab ' + (state.acadTab === 'syllabus' ? 'active' : '') + '" data-atab="syllabus">✅ Micro-Syllabus Tracker</button>' +
        '<button type="button" class="smyk1090-tab ' + (state.acadTab === 'matcher' ? 'active' : '') + '" data-atab="matcher">🔀 Smart Course ↔ Faculty Match</button>' +
      '</div>';

    if (state.acadTab === 'qa') {
      var listHtml = state.qaRows.length
        ? state.qaRows.map(function (ev) {
            var gaps = Array.isArray(ev.key_gaps_json) ? ev.key_gaps_json : [];
            var cov = Math.round(Number(ev.syllabus_coverage_pct || 0));
            var badgeCls = cov >= 75 ? 'ok' : (cov >= 50 ? 'warn' : 'bad');
            return '<div class="smyk1090-card" style="margin-bottom:10px;">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">' +
                '<div><strong>' + esc(ev.course_name) + '</strong> · ' + esc(ev.faculty_name) + ' <span style="opacity:0.7;">(' + esc(ev.branch) + ' · ' + esc(ev.batch_id) + ')</span></div>' +
                '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
                  '<span class="smyk1090-badge ' + badgeCls + '">Coverage ' + cov + '%</span>' +
                  '<span class="smyk1090-badge ok">Clarity ' + Number(ev.clarity_score || 0).toFixed(1) + '/10</span>' +
                  '<span class="smyk1090-badge ok">Engagement ' + Number(ev.engagement_score || 0).toFixed(1) + '/10</span>' +
                '</div>' +
              '</div>' +
              '<div style="margin-top:8px;padding:8px 10px;border-radius:10px;background:rgba(109,93,251,0.08);font-size:12.5px;"><strong>💡 Encouraging Faculty Tip:</strong> ' + esc(ev.faculty_action_tip) + '</div>' +
              (gaps.length ? '<div style="margin-top:6px;font-size:12px;color:#B45309;"><strong>Missed Topics:</strong> ' + esc(gaps.join(' · ')) + '</div>' : '<div style="margin-top:6px;font-size:12px;color:#047857;">✅ All official syllabus modules covered cleanly!</div>') +
            '</div>';
          }).join('')
        : '<div class="smyk1090-card" style="text-align:center;padding:24px;">' +
            '<div style="font-size:15px;font-weight:900;margin-bottom:6px;">No Class Transcript QA Evaluations Yet</div>' +
            '<div style="font-size:12.5px;opacity:0.8;margin-bottom:12px;">Paste a recorded class transcript, upload a .txt/.vtt file, or attach a recording link on the left to run your first live Gemini syllabus evaluation.</div>' +
            '<button type="button" class="smyk1090-btn primary" id="smyk1090FocusFirstQa">🎙️ Run First Transcript QA</button>' +
          '</div>';

      return tabsHtml +
        '<div class="smyk1090-grid2">' +
          '<div class="smyk1090-card">' +
            '<h3 style="margin:0 0 10px;font-size:15px;font-weight:900;">Evaluate Recorded Class Against Official Syllabus</h3>' +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;">' +
              '<input id="smyk1090QaBatch" class="smyk1090-in" placeholder="Batch ID (e.g. BAT-JPR-01)" value="BAT-JPR-01" />' +
              '<input id="smyk1090QaBranch" class="smyk1090-in" placeholder="Branch" value="RJ - Jaipur - Gopalpura" />' +
              '<input id="smyk1090QaFaculty" class="smyk1090-in" placeholder="Faculty Name" value="Faculty Trainer" />' +
              '<input id="smyk1090QaCourse" class="smyk1090-in" placeholder="Course Name" value="Python & Data Science" />' +
            '</div>' +
            '<input id="smyk1090QaUrl" class="smyk1090-in" style="margin-bottom:8px;" placeholder="Optional Recording URL (Drive / Meet / MP4 link)" />' +
            '<div style="margin-bottom:8px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
              '<label class="smyk1090-btn" style="display:inline-flex;align-items:center;">📄 Upload .txt / .vtt Transcript<input type="file" id="smyk1090QaFile" accept=".txt,.vtt,.srt" style="display:none;" /></label>' +
              '<span style="font-size:11.5px;opacity:0.75;">or paste transcript below</span>' +
            '</div>' +
            '<textarea id="smyk1090QaText" class="smyk1090-in" rows="5" placeholder="Paste class transcript here (e.g., Today we covered Python variables, loops, Pandas DataFrames and built a live dashboard...)"></textarea>' +
            '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">' +
              '<button type="button" class="smyk1090-btn primary" id="smyk1090RunQaBtn">✨ Run Gemini Syllabus QA</button>' +
            '</div>' +
          '</div>' +
          '<div>' +
            '<h3 style="margin:0 0 10px;font-size:15px;font-weight:900;">Live Evaluated Classes (' + state.qaRows.length + ')</h3>' +
            listHtml +
          '</div>' +
        '</div>';
    }

    if (state.acadTab === 'syllabus') {
      var sd = state.syllabusData;
      var topics = (sd && Array.isArray(sd.topics)) ? sd.topics : [];
      var pill = (sd && sd.pacingPill) || '🟢 On Track';
      var pillCls = pill.indexOf('Lagging') >= 0 ? 'bad' : (pill.indexOf('Behind') >= 0 ? 'warn' : 'ok');
      return tabsHtml +
        '<div class="smyk1090-card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">' +
            '<div>' +
              '<h3 style="margin:0;font-size:16px;font-weight:900;">' + esc((sd && sd.course_name) || 'Active Batch Micro-Syllabus') + '</h3>' +
              '<div style="font-size:12px;opacity:0.8;">Batch: <strong>' + esc((sd && sd.batch_id) || 'BATCH-LIVE-01') + '</strong> · Completion <strong>' + Number((sd && sd.completionPct) || 0) + '%</strong> vs Elapsed <strong>' + Number((sd && sd.elapsedPct) || 50) + '%</strong></div>' +
            '</div>' +
            '<span class="smyk1090-badge ' + pillCls + '" style="font-size:12.5px;padding:6px 12px;">' + esc(pill) + '</span>' +
          '</div>' +
          (topics.length
            ? topics.map(function (t) {
                var done = String(t.status || '').toUpperCase() === 'COMPLETED';
                return '<div class="smyk1090-topic-row" data-toggle-topic="' + esc(t.topic_index) + '" data-next-status="' + (done ? 'PENDING' : 'COMPLETED') + '" data-batch-id="' + esc(t.batch_id) + '">' +
                  '<div style="display:flex;align-items:center;gap:10px;">' +
                    '<span style="font-size:16px;">' + (done ? '✅' : '⬜') + '</span>' +
                    '<div><strong style="' + (done ? 'text-decoration:line-through;opacity:0.75;' : '') + '">' + esc(t.topic_index + '. ' + t.topic_title) + '</strong></div>' +
                  '</div>' +
                  '<span class="smyk1090-badge ' + (done ? 'ok' : 'warn') + '">' + (done ? 'Completed' : 'Pending — Tap to Tick') + '</span>' +
                '</div>';
              }).join('')
            : '<div style="padding:16px;opacity:0.8;">Loading batch syllabus checklist...</div>') +
        '</div>';
    }

    // Smart Course <-> Faculty Matcher
    return tabsHtml +
      '<div class="smyk1090-card">' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:14px;">' +
          '<input id="smyk1090MatchCourseIn" class="smyk1090-in" style="max-width:300px;" placeholder="Course name (e.g. Python, Tally, AutoCAD)" value="' + esc(state.matchCourse) + '" />' +
          '<input id="smyk1090MatchBranchIn" class="smyk1090-in" style="max-width:240px;" placeholder="Optional Branch filter" value="' + esc(state.matchBranch) + '" />' +
          '<button type="button" class="smyk1090-btn primary" id="smyk1090MatchRunBtn">🔍 Find Top 5 Faculty Matches</button>' +
        '</div>' +
        (state.matchRows.length
          ? state.matchRows.map(function (m, idx) {
              return '<div class="smyk1090-topic-row" style="cursor:default;">' +
                '<div>' +
                  '<strong>#' + (idx + 1) + ' ' + esc(m.faculty_name) + '</strong> <span style="opacity:0.75;">(' + esc(m.role) + ' · ' + esc(m.branch) + ')</span>' +
                  '<div style="font-size:12px;opacity:0.85;margin-top:2px;">' + esc(m.rationale) + '</div>' +
                '</div>' +
                '<span class="smyk1090-badge ok">Match ' + Number(m.match_score || 0) + '/100</span>' +
              '</div>';
            }).join('')
          : '<div style="padding:18px;text-align:center;opacity:0.8;">No active faculty matched that filter yet. Try a broader course keyword (e.g. Python, Tally, Accounts).</div>') +
      '</div>';
  }

  function renderCmdRoiHtml() {
    var d = state.roiData;
    if (!d || d.denied) {
      return '<div class="smyk1090-card" style="padding:22px;text-align:center;color:#B91C1C;font-weight:800;">🔒 CMD Staff Net-Worth / ROI Matrix is strictly restricted to CMD (not in View As).</div>';
    }
    var sum = d.summary || {};
    var rows = Array.isArray(d.staffRoi) ? d.staffRoi : [];
    var a = getAuth();
    var csvUrl = '/api/v1090/cmd-staff-roi?format=csv&branch=' + encodeURIComponent(state.roiBranch) + '&role=' + encodeURIComponent(state.roiRole) + '&' + a.qs;
    return '<div class="smyk1090-kpis">' +
        '<div class="smyk1090-card"><div style="font-size:11px;font-weight:800;opacity:0.75;">ACTIVE SALARIED STAFF</div><div style="font-size:22px;font-weight:900;">' + Number(d.total || 0) + '</div></div>' +
        '<div class="smyk1090-card"><div style="font-size:11px;font-weight:800;opacity:0.75;">MONTHLY PAYROLL COST</div><div style="font-size:22px;font-weight:900;color:#D97706;">' + fmtInr(sum.totalMonthlyCostInr) + '</div></div>' +
        '<div class="smyk1090-card"><div style="font-size:11px;font-weight:800;opacity:0.75;">MTD REVENUE ATTRIBUTED</div><div style="font-size:22px;font-weight:900;color:#10B981;">' + fmtInr(sum.totalMtdAttributedInr) + '</div></div>' +
        '<div class="smyk1090-card"><div style="font-size:11px;font-weight:800;opacity:0.75;">BLENDED ROI MULTIPLE</div><div style="font-size:22px;font-weight:900;color:#6D5DFB;">' + Number(sum.blendedRoiMultiple || 0).toFixed(2) + 'x</div></div>' +
      '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px;">' +
        '<input id="smyk1090RoiBranch" class="smyk1090-in" style="max-width:240px;" placeholder="Filter branch..." value="' + esc(state.roiBranch) + '" />' +
        '<select id="smyk1090RoiRole" class="smyk1090-in" style="max-width:190px;">' +
          '<option value="ALL"' + (state.roiRole === 'ALL' ? ' selected' : '') + '>All Roles</option>' +
          '<option value="counselor"' + (state.roiRole === 'counselor' ? ' selected' : '') + '>Counselor</option>' +
          '<option value="faculty"' + (state.roiRole === 'faculty' ? ' selected' : '') + '>Faculty / Trainer</option>' +
          '<option value="head"' + (state.roiRole === 'head' ? ' selected' : '') + '>Branch Head / Manager</option>' +
        '</select>' +
        '<button type="button" class="smyk1090-btn primary" id="smyk1090RoiFilterBtn">Apply Filter</button>' +
        '<a class="smyk1090-btn mint" href="' + esc(csvUrl) + '" download style="text-decoration:none;display:inline-flex;align-items:center;">⬇️ Export CSV</a>' +
      '</div>' +
      '<div class="smyk1090-tbl-wrap">' +
        '<table class="smyk1090-tbl">' +
          '<thead><tr>' +
            '<th data-sort="staff_name">Staff Name &amp; Role</th>' +
            '<th data-sort="branch">Branch</th>' +
            '<th data-sort="monthly_cost_inr">Monthly Cost / Salary</th>' +
            '<th data-sort="mtd_revenue_inr">MTD Revenue Attributed</th>' +
            '<th data-sort="roi_multiple">ROI Multiple (x)</th>' +
            '<th data-sort="conv_or_qa_num">Conversion / QA Score</th>' +
            '<th data-sort="status_tag">Status Tag</th>' +
          '</tr></thead>' +
          '<tbody>' +
            (rows.length ? rows.slice(0, 100).map(function (r) {
              var cls = r.status_tag === 'Star' ? 'ok' : (r.status_tag === 'Needs Support' ? 'bad' : 'warn');
              return '<tr>' +
                '<td><strong>' + esc(r.staff_name) + '</strong><div style="font-size:11px;opacity:0.75;">' + esc(r.role) + ' · ' + esc(r.staff_code) + '</div></td>' +
                '<td>' + esc(r.branch) + '</td>' +
                '<td>' + fmtInr(r.monthly_cost_inr) + '</td>' +
                '<td style="font-weight:800;color:#059669;">' + fmtInr(r.mtd_revenue_inr) + '</td>' +
                '<td style="font-weight:900;">' + Number(r.roi_multiple || 0).toFixed(2) + 'x</td>' +
                '<td>' + esc(r.conv_or_qa_score) + '</td>' +
                '<td><span class="smyk1090-badge ' + cls + '">' + esc(r.status_tag) + '</span></td>' +
              '</tr>';
            }).join('') : '<tr><td colspan="7" style="text-align:center;padding:18px;opacity:0.8;">No active staff records matched the selected filter.</td></tr>') +
          '</tbody>' +
        '</table>' +
      '</div>';
  }

  function bindHandlers() {
    var backBtn = document.getElementById('smyk1090BackBtn');
    if (backBtn) backBtn.onclick = function () {
      if (typeof window.navV700 === 'function') window.navV700('HOME');
      else if (typeof window.renderActiveStage === 'function') window.renderActiveStage({ forceFresh: true });
    };
    var mAcad = document.getElementById('smyk1090ModeAcad');
    if (mAcad) mAcad.onclick = function () { window.openAcademicsHubV1090(); };
    var mRoi = document.getElementById('smyk1090ModeRoi');
    if (mRoi) mRoi.onclick = function () { window.openCmdStaffNetWorthMatrixV1090(); };

    Array.prototype.slice.call(document.querySelectorAll('#smyk1090FullPageWorkspace [data-atab]')).forEach(function (btn) {
      btn.onclick = function () {
        state.acadTab = btn.getAttribute('data-atab') || 'qa';
        state.toast = '';
        loadAcadTab();
      };
    });

    var focusFirst = document.getElementById('smyk1090FocusFirstQa');
    if (focusFirst) focusFirst.onclick = function () {
      var ta = document.getElementById('smyk1090QaText');
      if (ta) { ta.focus(); ta.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    };

    var fileIn = document.getElementById('smyk1090QaFile');
    if (fileIn) fileIn.onchange = function (ev) {
      var f = ev.target && ev.target.files && ev.target.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        var ta = document.getElementById('smyk1090QaText');
        if (ta) ta.value = String(reader.result || '');
      };
      reader.readAsText(f);
    };

    var runQa = document.getElementById('smyk1090RunQaBtn');
    if (runQa) runQa.onclick = function () {
      var payload = {
        batch_id: (document.getElementById('smyk1090QaBatch') || {}).value || 'BAT-JPR-01',
        branch: (document.getElementById('smyk1090QaBranch') || {}).value || 'RJ - Jaipur - Gopalpura',
        faculty_name: (document.getElementById('smyk1090QaFaculty') || {}).value || 'Faculty Trainer',
        course_name: (document.getElementById('smyk1090QaCourse') || {}).value || 'Python & Data Science',
        recording_url: (document.getElementById('smyk1090QaUrl') || {}).value || '',
        transcript_text: (document.getElementById('smyk1090QaText') || {}).value || ''
      };
      runQa.disabled = true;
      runQa.textContent = '⏳ Evaluating...';
      apiFetch('/api/v1090/academic-qa/evaluate', { method: 'POST', body: JSON.stringify(payload) })
        .then(function (r) {
          state.toast = r.ok ? '✅ Transcript QA evaluated & saved to PostgreSQL!' : ('⚠️ ' + ((r.data && r.data.error) || 'Evaluation failed'));
          loadAcadTab();
        }).catch(function () { runQa.disabled = false; runQa.textContent = '✨ Run Gemini Syllabus QA'; });
    };

    Array.prototype.slice.call(document.querySelectorAll('#smyk1090FullPageWorkspace [data-toggle-topic]')).forEach(function (row) {
      row.onclick = function () {
        var idx = Number(row.getAttribute('data-toggle-topic'));
        var nextSt = row.getAttribute('data-next-status') || 'COMPLETED';
        var bid = row.getAttribute('data-batch-id') || 'BATCH-LIVE-01';
        apiFetch('/api/v1090/micro-syllabus', { method: 'POST', body: JSON.stringify({ batch_id: bid, topic_index: idx, status: nextSt }) })
          .then(function () { loadAcadTab(); });
      };
    });

    var matchBtn = document.getElementById('smyk1090MatchRunBtn');
    if (matchBtn) matchBtn.onclick = function () {
      state.matchCourse = (document.getElementById('smyk1090MatchCourseIn') || {}).value || '';
      state.matchBranch = (document.getElementById('smyk1090MatchBranchIn') || {}).value || '';
      loadAcadTab();
    };

    var roiFilterBtn = document.getElementById('smyk1090RoiFilterBtn');
    if (roiFilterBtn) roiFilterBtn.onclick = function () {
      state.roiBranch = (document.getElementById('smyk1090RoiBranch') || {}).value || '';
      state.roiRole = (document.getElementById('smyk1090RoiRole') || {}).value || 'ALL';
      loadCmdRoi();
    };

    Array.prototype.slice.call(document.querySelectorAll('#smyk1090FullPageWorkspace th[data-sort]')).forEach(function (th) {
      th.onclick = function () {
        var col = th.getAttribute('data-sort');
        if (state.roiSortBy === col) state.roiSortDir = (state.roiSortDir === 'desc' ? 'asc' : 'desc');
        else { state.roiSortBy = col; state.roiSortDir = 'desc'; }
        loadCmdRoi();
      };
    });
  }

  function loadAcadTab() {
    renderFullPage();
    if (state.acadTab === 'qa') {
      apiFetch('/api/v1090/academic-qa').then(function (r) {
        state.qaRows = (r.ok && r.data && Array.isArray(r.data.evaluations)) ? r.data.evaluations : [];
        renderFullPage();
      });
    } else if (state.acadTab === 'syllabus') {
      apiFetch('/api/v1090/micro-syllabus').then(function (r) {
        state.syllabusData = (r.ok && r.data) ? r.data : null;
        renderFullPage();
      });
    } else {
      apiFetch('/api/v1090/faculty-match?course=' + encodeURIComponent(state.matchCourse) + '&branch=' + encodeURIComponent(state.matchBranch)).then(function (r) {
        state.matchRows = (r.ok && r.data && Array.isArray(r.data.matches)) ? r.data.matches : [];
        renderFullPage();
      });
    }
  }

  function loadCmdRoi() {
    renderFullPage();
    apiFetch('/api/v1090/cmd-staff-roi?branch=' + encodeURIComponent(state.roiBranch) + '&role=' + encodeURIComponent(state.roiRole) + '&sortBy=' + encodeURIComponent(state.roiSortBy) + '&sortDir=' + encodeURIComponent(state.roiSortDir))
      .then(function (r) {
        state.roiData = r.ok ? r.data : { denied: true };
        renderFullPage();
      });
  }

  window.openAcademicsHubV1090 = function (optTab) {
    state.mode = 'academics';
    state.acadTab = optTab || 'qa';
    state.toast = '';
    loadAcadTab();
  };

  window.openCmdStaffNetWorthMatrixV1090 = function () {
    state.mode = 'cmd_roi';
    state.toast = '';
    loadCmdRoi();
  };
})();
