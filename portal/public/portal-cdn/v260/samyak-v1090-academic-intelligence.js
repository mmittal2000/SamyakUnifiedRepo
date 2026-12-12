/* Samyak One Portal v10.9.0 — Academics & Batches + CMD Command -> Staff ROI & Matrix Eye-Comfort UI
 * - Micro-Syllabus Splitter (15-30 min teachable bullets)
 * - 2-Way Smart Matcher (Course -> Best Faculty & Faculty -> Eligible Courses & Active Batches)
 * - <30s 1-Tap Student Attendance + Syllabus Closeout + Batch Pace % (Ahead | On-Track | Lagging)
 * - Recorded Class Transcript QA ([MM:SS] What Went Good vs Needs Attention + <65 / <70% Alert)
 * - CMD Command -> Staff ROI & Matrix (Strictly CMD & HR-Admin only; black-and-white evidence cards + CSV/PDF export)
 */
(function initSamyakV1090AcademicIntelligenceUi() {
  if (typeof window === 'undefined' || window.__SMYK_V1090_ACADEMICS_UI_MOUNTED__) return;
  window.__SMYK_V1090_ACADEMICS_UI_MOUNTED__ = true;

  var state = {
    open: false,
    mode: 'academics', // 'academics' | 'networth'
    acadTab: 'batches', // 'batches' | 'syllabus' | 'matcher' | 'qa'
    nwPeriod: '30d',
    nwRole: 'ALL',
    batches: [],
    bullets: [],
    matchCourseRes: [],
    matchFacultyRes: null,
    lastQa: null,
    netWorthRows: [],
    toast: ''
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getActor() {
    var u = (window.STATE && window.STATE.user) || window.__samyakCurrentUser || {};
    var email = String(u.email || '').trim().toLowerCase();
    var role = String(u.role || u.portalRole || '').toUpperCase();
    var isCmdOrHr = (
      email === 'mmittal2000@gmail.com' ||
      email === 'm.mittal2000@gmail.com' ||
      email === 'rklodi95@gmail.com' ||
      role === 'CMD' || role === 'SUPER_ADMIN' || role === 'HR_ADMIN' || role === 'HR_HEAD'
    );
    var isPartnerOrFranchise = (role === 'PARTNER' || role === 'FRANCHISE_TEAM');
    return { email: email, role: role, isCmdOrHr: isCmdOrHr, isPartnerOrFranchise: isPartnerOrFranchise };
  }

  function getHeaders() {
    var a = getActor();
    var h = { 'Content-Type': 'application/json' };
    if (a.email) h['x-samyak-user'] = a.email;
    if (a.role) h['x-samyak-role'] = a.role;
    return h;
  }

  function injectStyles() {
    if (document.getElementById('smyk1090AcadStyles')) return;
    var css =
      '#smyk1090Backdrop { position:fixed; inset:0; z-index:9640; display:none; align-items:center; justify-content:center; background:rgba(15,23,42,0.45); backdrop-filter:blur(4px); padding:16px; font-family:"Plus Jakarta Sans","Inter",system-ui,sans-serif; }\n' +
      '#smyk1090Backdrop.is-open { display:flex; }\n' +
      '#smyk1090Shell { width:min(1180px,100%); height:min(90dvh,860px); display:flex; flex-direction:column; background:#F4F2EE; color:#18181B; border:1px solid #E2DFD9; border-radius:18px; overflow:hidden; box-shadow:0 28px 64px rgba(15,23,42,0.26); }\n' +
      'html[data-theme="dark"] #smyk1090Shell { background:#16171B; color:#F4F4F5; border-color:#2E313D; }\n' +
      '.smyk1090-hdr { display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; padding:14px 18px; background:#FCFBF9; border-bottom:1px solid #E2DFD9; }\n' +
      'html[data-theme="dark"] .smyk1090-hdr { background:#1F2128; border-bottom-color:#2E313D; }\n' +
      '.smyk1090-tabs { display:flex; gap:6px; padding:10px 18px; background:#FCFBF9; border-bottom:1px solid #E2DFD9; flex-wrap:wrap; }\n' +
      'html[data-theme="dark"] .smyk1090-tabs { background:#1F2128; border-bottom-color:#2E313D; }\n' +
      '.smyk1090-tab { border:1px solid #E2DFD9; background:#F4F2EE; color:#3F3F46; border-radius:999px; padding:7px 14px; font-size:12px; font-weight:700; cursor:pointer; }\n' +
      '.smyk1090-tab.active { background:#6D5DFB; color:#FFF; border-color:#6D5DFB; }\n' +
      'html[data-theme="dark"] .smyk1090-tab { background:#272A34; color:#D4D4D8; border-color:#3F4354; }\n' +
      '.smyk1090-body { flex:1; overflow-y:auto; padding:16px 18px; display:flex; flex-direction:column; gap:14px; }\n' +
      '.smyk1090-card { background:#FCFBF9; border:1px solid #E2DFD9; border-radius:16px; padding:14px 16px; }\n' +
      'html[data-theme="dark"] .smyk1090-card { background:#1F2128; border-color:#2E313D; }\n' +
      '.smyk1090-bw-card { background:#FFFFFF; color:#111111; border:1.5px solid #18181B; border-radius:14px; padding:14px 16px; font-variant-numeric:tabular-nums; }\n' +
      'html[data-theme="dark"] .smyk1090-bw-card { background:#1F2128; color:#FAFAFA; border-color:#71717A; }\n' +
      '.smyk1090-btn { border:1px solid #D4D0C8; background:#FCFBF9; color:#18181B; border-radius:10px; padding:7px 12px; font-size:12px; font-weight:700; cursor:pointer; min-height:36px; }\n' +
      '.smyk1090-btn.primary { background:#6D5DFB; border-color:#6D5DFB; color:#FFF; }\n' +
      '.smyk1090-btn.mint { background:#10B981; border-color:#10B981; color:#FFF; }\n' +
      'html[data-theme="dark"] .smyk1090-btn { background:#272A34; color:#F4F4F5; border-color:#3F4354; }\n' +
      '.smyk1090-in { width:100%; box-sizing:border-box; padding:8px 11px; border-radius:10px; border:1px solid #D4D0C8; background:#F4F2EE; color:#18181B; font-size:12.5px; }\n' +
      'html[data-theme="dark"] .smyk1090-in { background:#16171B; color:#F4F4F5; border-color:#3F4354; }\n' +
      '.smyk1090-badge { display:inline-flex; align-items:center; padding:3px 9px; border-radius:999px; font-size:11px; font-weight:800; }\n' +
      '.smyk1090-badge.ok { background:rgba(16,185,129,0.15); color:#047857; }\n' +
      '.smyk1090-badge.warn { background:rgba(245,158,11,0.18); color:#B45309; }\n' +
      '.smyk1090-badge.bad { background:rgba(239,68,68,0.16); color:#B91C1C; }\n' +
      '@media (max-width:768px) { #smyk1090Backdrop { padding:0; } #smyk1090Shell { height:100dvh; border-radius:0; } }\n';
    var st = document.createElement('style');
    st.id = 'smyk1090AcadStyles';
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }

  async function refreshData() {
    var hdr = getHeaders();
    try {
      if (state.mode === 'networth') {
        var r = await window.fetch('/api/v109/cmd/staff-net-worth?period=' + encodeURIComponent(state.nwPeriod) + '&role=' + encodeURIComponent(state.nwRole), { headers: hdr, cache: 'no-store' });
        var j = await r.json();
        if (r.ok && j.ok) state.netWorthRows = j.staffMatrix || [];
        else state.toast = (j && j.error) || 'HTTP ' + r.status + ' Access Denied';
      } else {
        if (state.acadTab === 'batches') {
          var rb = await window.fetch('/api/v109/academics/batches', { headers: hdr, cache: 'no-store' });
          var jb = await rb.json();
          if (rb.ok && jb.ok) state.batches = jb.batches || [];
        } else if (state.acadTab === 'syllabus') {
          var rs = await window.fetch('/api/v109/academics/micro-syllabus?course_code=PYTHON_DS', { headers: hdr, cache: 'no-store' });
          var js = await rs.json();
          if (rs.ok && js.ok) state.bullets = js.bullets || [];
        } else if (state.acadTab === 'matcher') {
          var rm = await window.fetch('/api/v109/academics/match/course-to-faculty?course_code=PYTHON_DS', { headers: hdr, cache: 'no-store' });
          var jm = await rm.json();
          if (rm.ok && jm.ok) state.matchCourseRes = jm.rankedFaculty || [];
          var rf = await window.fetch('/api/v109/academics/match/faculty-to-courses?staff_code=SMYK201', { headers: hdr, cache: 'no-store' });
          var jf = await rf.json();
          if (rf.ok && jf.ok) state.matchFacultyRes = jf;
        }
      }
    } catch (_e) {}
    render();
  }

  function render() {
    var bd = document.getElementById('smyk1090Backdrop');
    if (!bd) return;
    bd.classList.toggle('is-open', state.open);
    if (!state.open) return;

    var titleEl = document.getElementById('smyk1090Title');
    var tabsEl = document.getElementById('smyk1090Tabs');
    var toastEl = document.getElementById('smyk1090Toast');
    var bodyEl = document.getElementById('smyk1090Body');
    if (toastEl) { toastEl.style.display = state.toast ? 'block' : 'none'; toastEl.textContent = state.toast; }

    if (state.mode === 'networth') {
      if (titleEl) titleEl.textContent = '💎 CMD Command → Staff ROI & Net-Worth Matrix (CMD / HR-Admin Confidential)';
      if (tabsEl) {
        tabsEl.innerHTML =
          ['30d', '90d'].map(function (p) { return '<button type="button" class="smyk1090-tab ' + (state.nwPeriod === p ? 'active' : '') + '" data-nw-period="' + p + '">' + p.toUpperCase() + ' Window</button>'; }).join('') +
          ['ALL', 'FACULTY', 'COUNSELOR'].map(function (rl) { return '<button type="button" class="smyk1090-tab ' + (state.nwRole === rl ? 'active' : '') + '" data-nw-role="' + rl + '">' + rl + '</button>'; }).join('') +
          '<button type="button" class="smyk1090-btn" id="smyk1090ExportCsv">⬇️ Export CSV</button>' +
          '<button type="button" class="smyk1090-btn" id="smyk1090ExportPdf">🖨️ Export A4 PDF</button>';
      }
      if (bodyEl) {
        bodyEl.innerHTML = state.netWorthRows.length
          ? '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:12px;">' +
            state.netWorthRows.map(function (r) {
              var bCls = r.tier === 'TOP_HIKE' ? 'ok' : (r.tier === 'RETAIN' ? 'ok' : (r.tier === 'PIP_COACH' ? 'warn' : 'bad'));
              return '<article class="smyk1090-bw-card">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;"><b>' + esc(r.staff_name) + ' (' + esc(r.staff_code) + ')</b><span class="smyk1090-badge ' + bCls + '">' + esc(r.tier) + '</span></div>' +
                '<div style="font-size:12px;opacity:0.75;margin:4px 0;">' + esc(r.role_group) + ' · ' + esc(r.branch_code) + ' · Net-Worth Score: <b style="font-size:15px;">' + esc(r.net_worth_score) + '/100</b></div>' +
                '<ul style="margin:6px 0 0 18px;padding:0;font-size:12px;line-height:1.5;">' + (r.evidence_bullets || []).map(function (ev) { return '<li>' + esc(ev) + '</li>'; }).join('') + '</ul>' +
              '</article>';
            }).join('') + '</div>'
          : '<div class="smyk1090-card">No Staff ROI records available or access restricted to CMD / HR-Admin.</div>';
      }
      return;
    }

    if (titleEl) titleEl.textContent = '🎓 Academics & Batches — Micro-Syllabus, 2-Way Smart Matcher, 1-Tap Attendance & Transcript QA';
    if (tabsEl) {
      tabsEl.innerHTML =
        '<button type="button" class="smyk1090-tab ' + (state.acadTab === 'batches' ? 'active' : '') + '" data-atab="batches">⚡ 1-Tap Attendance &amp; Pace %</button>' +
        '<button type="button" class="smyk1090-tab ' + (state.acadTab === 'syllabus' ? 'active' : '') + '" data-atab="syllabus">✂️ Micro-Syllabus Splitter</button>' +
        '<button type="button" class="smyk1090-tab ' + (state.acadTab === 'matcher' ? 'active' : '') + '" data-atab="matcher">🔀 2-Way Smart Matcher</button>' +
        '<button type="button" class="smyk1090-tab ' + (state.acadTab === 'qa' ? 'active' : '') + '" data-atab="qa">🎙️ Recorded Class Transcript QA</button>';
    }

    if (state.acadTab === 'batches') {
      bodyEl.innerHTML = state.batches.map(function (b) {
        var pCls = b.pace_status === 'LAGGING' ? 'bad' : 'ok';
        return '<div class="smyk1090-card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">' +
            '<div><b>' + esc(b.course_name) + '</b> (' + esc(b.batch_id) + ') · Faculty: ' + esc(b.faculty_name) + ' (' + esc(b.faculty_staff_code) + ') · Slot: ' + esc(b.slot_label) + '</div>' +
            '<span class="smyk1090-badge ' + pCls + '">Pace: ' + esc(b.pace_pct) + '% (' + esc(b.pace_status) + ')</span>' +
          '</div>' +
          '<div style="margin-top:8px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
            '<span style="font-size:12px;">Roster (' + (b.roster || []).length + ' students) · Bullets: ' + b.completed_bullets + '/' + b.total_bullets + '</span>' +
            '<button type="button" class="smyk1090-btn mint" data-quick-att="' + esc(b.batch_id) + '">⚡ Mark All Present &amp; Close Session (&lt;30s)</button>' +
          '</div>' +
        '</div>';
      }).join('');
      return;
    }

    if (state.acadTab === 'syllabus') {
      bodyEl.innerHTML =
        '<div class="smyk1090-card">' +
          '<div style="font-weight:800;margin-bottom:8px;">✂️ Split Course Outline into 15–30 Min Micro-Syllabus Bullets</div>' +
          '<input id="smyk1090CourseCodeIn" class="smyk1090-in" value="PYTHON_DS" style="margin-bottom:8px;" />' +
          '<textarea id="smyk1090OutlineIn" class="smyk1090-in" rows="3" placeholder="Paste course topics (one per line)..."></textarea>' +
          '<button type="button" id="smyk1090SplitBtn" class="smyk1090-btn primary" style="margin-top:8px;">Split into Teachable Bullets</button>' +
        '</div>' +
        '<div class="smyk1090-card">' +
          state.bullets.map(function (bul) {
            return '<div style="padding:6px 0;border-bottom:1px solid #ECE9E2;"><b>' + esc(bul.bullet_id) + '</b> · ' + esc(bul.title) + ' <span class="smyk1090-badge ok">' + esc(bul.duration_mins) + ' min</span></div>';
          }).join('') +
        '</div>';
      return;
    }

    if (state.acadTab === 'matcher') {
      bodyEl.innerHTML =
        '<div class="smyk1090-card"><div style="font-weight:800;margin-bottom:8px;">🎯 Course → Best Faculty (PYTHON_DS)</div>' +
          state.matchCourseRes.map(function (f) {
            return '<div style="padding:7px 0;border-bottom:1px solid #ECE9E2;"><b>' + esc(f.faculty_name) + ' (' + esc(f.staff_code) + ')</b> · Tier: ' + esc(f.skill_tier) + ' · QA: ' + esc(f.avg_transcript_qa_score) + ' · Retention: ' + esc(f.retention_pct) + '% · ₹' + esc(f.hourly_cost_inr) + '/hr · <span class="smyk1090-badge ok">Match: ' + esc(f.match_score) + '</span></div>';
          }).join('') +
        '</div>' +
        (state.matchFacultyRes ? '<div class="smyk1090-card"><div style="font-weight:800;margin-bottom:8px;">👩‍🏫 Faculty → Eligible Courses &amp; Active Batches (' + esc(state.matchFacultyRes.staff_code) + ')</div><div>Eligible Courses: ' + (state.matchFacultyRes.eligibleCourses || []).map(function (c) { return esc(c.course_code + ' (' + c.skill_tier + ')'); }).join(', ') + ' · Active Batches: ' + (state.matchFacultyRes.activeBatches || []).length + '</div></div>' : '');
      return;
    }

    bodyEl.innerHTML =
      '<div class="smyk1090-card">' +
        '<div style="font-weight:800;margin-bottom:8px;">🎙️ Analyze Recorded Class (Gemini Multimodal Transcript QA)</div>' +
        '<input id="smyk1090RecUrlIn" class="smyk1090-in" placeholder="Recording audio/video URL (optional)" style="margin-bottom:8px;" />' +
        '<button type="button" id="smyk1090RunQaBtn" class="smyk1090-btn primary">🤖 Run Transcript QA &amp; Syllabus Audit</button>' +
      '</div>' +
      (state.lastQa ? '<div class="smyk1090-card"><b>QA Score: ' + esc(state.lastQa.overall_score) + '/100</b> · Syllabus Coverage: <b>' + esc(state.lastQa.syllabus_coverage_pct) + '%</b> ' + (state.lastQa.qa_alert_triggered ? '<span class="smyk1090-badge bad">🚨 QA ALERT</span>' : '<span class="smyk1090-badge ok">✅ HEALTHY</span>') + '</div>' : '');
  }

  function mountShell() {
    if (document.getElementById('smyk1090Backdrop')) return;
    injectStyles();
    var el = document.createElement('div');
    el.id = 'smyk1090Backdrop';
    el.innerHTML =
      '<section id="smyk1090Shell">' +
        '<div class="smyk1090-hdr"><div id="smyk1090Title" style="font-weight:800;font-size:15.5px;"></div><button type="button" id="smyk1090Close" class="smyk1090-btn">✕ Close</button></div>' +
        '<div id="smyk1090Tabs" class="smyk1090-tabs"></div>' +
        '<div id="smyk1090Toast" style="display:none;padding:8px 18px;background:rgba(109,93,251,0.12);color:#6D5DFB;font-weight:700;font-size:12.5px;"></div>' +
        '<div id="smyk1090Body" class="smyk1090-body"></div>' +
      '</section>';
    document.body.appendChild(el);

    document.getElementById('smyk1090Close').addEventListener('click', function () { state.open = false; render(); });
    el.addEventListener('click', async function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('button') : null;
      if (!btn) return;
      if (btn.hasAttribute('data-atab')) { state.acadTab = btn.getAttribute('data-atab'); refreshData(); return; }
      if (btn.hasAttribute('data-nw-period')) { state.nwPeriod = btn.getAttribute('data-nw-period'); refreshData(); return; }
      if (btn.hasAttribute('data-nw-role')) { state.nwRole = btn.getAttribute('data-nw-role'); refreshData(); return; }
      if (btn.id === 'smyk1090ExportCsv' || btn.id === 'smyk1090ExportPdf') {
        var fmt = btn.id === 'smyk1090ExportCsv' ? 'csv' : 'pdf';
        var a = getActor();
        window.open('/api/v109/cmd/staff-net-worth?period=' + state.nwPeriod + '&role=' + state.nwRole + '&format=' + fmt + '&email=' + encodeURIComponent(a.email), '_blank');
        return;
      }
      if (btn.hasAttribute('data-quick-att')) {
        var bid = btn.getAttribute('data-quick-att');
        var r = await window.fetch('/api/v109/academics/batches/' + encodeURIComponent(bid) + '/attendance', {
          method: 'POST', headers: getHeaders(), body: JSON.stringify({ absent_enrolment_ids: [], completed_bullet_ids: ['BUL-PYDS-03'], duration_seconds: 9 })
        });
        var j = await r.json();
        state.toast = r.ok ? ('Saved 1-Tap Attendance in 9s · New Batch Pace: ' + j.batch.pace_pct + '% (' + j.batch.pace_status + ')') : ((j && j.error) || 'Failed');
        refreshData();
        return;
      }
      if (btn.id === 'smyk1090SplitBtn') {
        var cc = document.getElementById('smyk1090CourseCodeIn').value;
        var ot = document.getElementById('smyk1090OutlineIn').value;
        var rs = await window.fetch('/api/v109/academics/micro-syllabus/split', {
          method: 'POST', headers: getHeaders(), body: JSON.stringify({ course_code: cc, outline_text: ot })
        });
        var js = await rs.json();
        if (rs.ok) { state.bullets = js.bullets || []; state.toast = 'Split into ' + state.bullets.length + ' micro-syllabus bullets!'; }
        render();
        return;
      }
      if (btn.id === 'smyk1090RunQaBtn') {
        var url = document.getElementById('smyk1090RecUrlIn').value;
        var rq = await window.fetch('/api/v109/classes/analyze-recording', {
          method: 'POST', headers: getHeaders(), body: JSON.stringify({ course_code: 'PYTHON_DS', recording_url: url })
        });
        var jq = await rq.json();
        if (rq.ok) state.lastQa = jq.qa;
        render();
      }
    });
  }

  function injectMenuShortcuts() {
    var a = getActor();
    if (a.isPartnerOrFranchise) return;
    var menu = document.getElementById('smyk710MenuDrawer') || document.querySelector('.smyk710-menu-drawer, #smyk700MenuPopover');
    if (!menu) return;
    if (!document.getElementById('smyk1090AcadMenuBtn')) {
      var b1 = document.createElement('button');
      b1.type = 'button';
      b1.id = 'smyk1090AcadMenuBtn';
      b1.className = 'smyk710-menu-item';
      b1.style.cssText = 'display:flex;align-items:center;gap:8px;width:100%;padding:9px 12px;border-radius:10px;border:1px solid #E2DFD9;background:#FCFBF9;color:#18181B;font-weight:700;font-size:12.5px;cursor:pointer;margin-top:6px;';
      b1.innerHTML = '<span>🎓</span><span>Academics &amp; Batches (QA + Smart Match)</span>';
      b1.addEventListener('click', function () { window.openAcademicsHubV1090(); });
      menu.appendChild(b1);
    }
    if (a.isCmdOrHr && !document.getElementById('smyk1090NetWorthMenuBtn')) {
      var b2 = document.createElement('button');
      b2.type = 'button';
      b2.id = 'smyk1090NetWorthMenuBtn';
      b2.className = 'smyk710-menu-item';
      b2.style.cssText = 'display:flex;align-items:center;gap:8px;width:100%;padding:9px 12px;border-radius:10px;border:1px solid #E2DFD9;background:#FCFBF9;color:#18181B;font-weight:700;font-size:12.5px;cursor:pointer;margin-top:6px;';
      b2.innerHTML = '<span>💎</span><span>CMD Command → Staff ROI &amp; Matrix</span>';
      b2.addEventListener('click', function () { window.openCmdStaffNetWorthMatrixV1090(); });
      menu.appendChild(b2);
    }
  }

  window.openAcademicsHubV1090 = function () {
    mountShell();
    state.open = true;
    state.mode = 'academics';
    state.toast = '';
    refreshData();
  };

  window.openCmdStaffNetWorthMatrixV1090 = function () {
    mountShell();
    state.open = true;
    state.mode = 'networth';
    state.toast = '';
    refreshData();
  };

  if (typeof document !== 'undefined') {
    var boot = function () {
      mountShell();
      setInterval(injectMenuShortcuts, 4500);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
  }
})();
