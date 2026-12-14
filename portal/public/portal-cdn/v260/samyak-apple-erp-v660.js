/* ==========================================================================
 * Samyak One Portal — v6.6.0 Complete Apple Full-Page ERP Engine
 * Modules: Leads (CRM + Live Mic Voice AI), Students & Full-Page Student 360°,
 * Hiring, Payroll, HR, Tasks (Project Level), Franchise & Full-Page Hisab
 * + Universal Outside-Click Dismissal + Ctrl+K / ⌘K Spotlight + Benchmark Analytics
 * ========================================================================== */
(function () {
  'use strict';
  if (window.__SMYK_APPLE_ERP_V660__) return;
  window.__SMYK_APPLE_ERP_V660__ = true;

  var E660 = {
    activeModule: '', // STUDENTS | STUDENT_360 | HISAB | LEADS | HR | PAYROLL | HIRING
    stuTab: 'DIRECTORY', // DIRECTORY | STU360
    stuQuery: '',
    stuBranch: 'ALL',
    stuDueFilter: 'ALL',
    stuData: null,
    stuSelectedId: '',

    hisabCustodian: '',
    hisabSearch: '',
    hisabUncheckedOnly: false,
    hisabData: null,

    leadsTab: 'VOICE_STUDIO', // VOICE_STUDIO | CALLBACKS | CAMPAIGNS
    voiceDept: 'COURSE_B2C',
    voiceLang: 'en-IN',
    voiceHandsFree: true,
    voiceListening: false,
    voiceSpeaking: false,
    voiceInterim: '',
    voiceHistory: [],
    voiceWorkspace: null,
    voiceRec: null,

    hrTab: 'STAFF', // STAFF | ATTENDANCE | LEAVES_GEO | ONBOARDING
    hrQuery: '',
    hrBranch: '',
    hrData: null,

    payMonth: 'Nov-26',
    payPool: 'Samyak Main',
    payQuery: '',
    payData: null,
    payslipRow: null,

    hiringTab: 'REQS', // REQS | BENCH | NEW_REQ
    hiringData: null,

    bmkExpanded: false,
    bmkFilter: '',
    bmkCache: null,

    spotTimer: null,
    spotStudents: []
  };

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function fmtRs(n) {
    var v = Math.round(Number(n || 0));
    var sign = v < 0 ? '-' : '';
    return sign + '₹' + Math.abs(v).toLocaleString('en-IN');
  }

  function fmtLakh(n) {
    var v = Number(n || 0);
    var a = Math.abs(v);
    var s = v < 0 ? '-' : '';
    if (a >= 10000000) return s + '₹' + (a / 10000000).toFixed(2) + ' Cr';
    if (a >= 100000) return s + '₹' + (a / 100000).toFixed(2) + 'L';
    return fmtRs(v);
  }

  function getUserV660() {
    if (window.__smykLastLoginUser && window.__smykLastLoginUser.email) return window.__smykLastLoginUser;
    try {
      if (typeof state !== 'undefined' && state && state.user && state.user.email) return state.user;
    } catch (_e) {}
    return (window.state && window.state.user) || null;
  }

  function getCredsV660() {
    try {
      if (typeof window.getAuthCreds === 'function') {
        var ac = window.getAuthCreds();
        if (ac && ac.sessionToken) return ac;
      }
      if (window.__smykActiveCredsV630 && window.__smykActiveCredsV630.sessionToken) return window.__smykActiveCredsV630;
      var raw = localStorage.getItem('samyak_one_session_v59') || sessionStorage.getItem('samyak_one_session_v59') || localStorage.getItem('samyak_portal_creds_v1');
      if (raw) {
        var p = JSON.parse(raw);
        if (p && p.sessionToken) {
          var u0 = getUserV660() || {};
          return {
            email: p.email || u0.realEmail || u0.email || '',
            impersonateEmail: p.impersonateEmail || (u0.isImpersonating ? (u0.email || '') : ''),
            sessionToken: p.sessionToken
          };
        }
      }
    } catch (_e) {}
    var u = getUserV660() || {};
    return {
      email: u.realEmail || u.email || '',
      impersonateEmail: u.isImpersonating ? (u.email || '') : '',
      sessionToken: localStorage.getItem('smyk_session_token') || ''
    };
  }

  function rpcV660(fnName, args, onOk, onErr) {
    fetch('/api/v34/rpc/' + encodeURIComponent(fnName), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ args: args || [] })
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && d.ok === false && d.rpcError) {
          if (onErr) onErr(d.rpcError);
          else toastV660(d.rpcError, true);
          return;
        }
        var res = (d && Object.prototype.hasOwnProperty.call(d, 'rpcResult')) ? d.rpcResult : d;
        if (res && res.ok === false && res.error) {
          if (onErr) onErr(res.error);
          else toastV660(res.error, true);
          return;
        }
        if (onOk) onOk(res);
      })
      .catch(function (e) {
        var m = (e && e.message) ? e.message : 'Network error';
        if (onErr) onErr(m);
        else toastV660(m, true);
      });
  }

  function toastV660(msg, isErr) {
    if (!isErr && typeof window.celebratePositiveStepV540 === 'function') {
      window.celebratePositiveStepV540(msg);
      return;
    }
    if (typeof window.showToast === 'function') {
      window.showToast(msg, isErr ? 'error' : 'success');
      return;
    }
    window.alert(msg);
  }

  // ==========================================================================
  // 1. UNIVERSAL OUTSIDE-CLICK & ESCAPE DISMISSAL FOR EVERY POPOVER / MODAL
  // ==========================================================================
  function closeOverlayElementCleanly(el) {
    if (!el) return;
    var id = el.id || '';
    if (id === 'smyk660SpotlightBackdrop') {
      el.classList.remove('open');
      return;
    }
    if (id === 'smyk610CameraModalBackdrop' && typeof window.closeSmartCameraModalV610 === 'function') {
      window.closeSmartCameraModalV610();
      return;
    }
    el.classList.remove('open', 'active', 'show', 'visible');
    if (id === 'topAccountPopover' || el.classList.contains('multi-drop-panel')) {
      el.style.display = 'none';
    } else if (
      id === 'smyk490AccountViewAsModal' ||
      id === 'smyk490ControlModal' ||
      id === 'smyk48FranOverlay' ||
      id === 'smyk45ReadOnlySubmittedModal' ||
      id === 'smyk44ComplianceDrawer' ||
      id === 'smyk510VoiceModal' ||
      id === 'smyk37HisabOverlay' ||
      el.classList.contains('modal-overlay') ||
      el.classList.contains('modal-backdrop') ||
      el.classList.contains('smyk268-modal-bg') ||
      el.classList.contains('smyk234-modal-bg') ||
      el.classList.contains('smyk238-modal-backdrop')
    ) {
      el.style.display = 'none';
    }
  }

  function installUniversalOutsideClickDismissalV660() {
    if (window.__SMYK_OUTSIDE_CLICK_V660__) return;
    window.__SMYK_OUTSIDE_CLICK_V660__ = true;

    // Close popovers & modals whenever user clicks outside their inner card/panel
    document.addEventListener('mousedown', function (ev) {
      var t = ev.target;
      if (!t) return;

      // 1) Direct backdrop click on any fixed modal overlay/backdrop
      var backdropSelectors = [
        '#smyk660SpotlightBackdrop',
        '#smyk600CmdPaletteBackdrop',
        '#smyk531GreenTieModalBackdrop',
        '#smyk610EcosystemBackdrop',
        '#smyk610CameraModalBackdrop',
        '#smyk610Student360Backdrop',
        '#smyk490AccountModalBackdrop',
        '#smyk490AccountViewAsModal',
        '#smyk490ControlModal',
        '#smyk48FranOverlay',
        '#smyk45ReadOnlySubmittedModal',
        '#smyk44ComplianceDrawer',
        '#smyk510VoiceModal',
        '#smyk510VoiceAiBackdrop',
        '#smyk37HisabOverlay',
        '.smyk268-modal-bg',
        '.smyk234-modal-bg',
        '.smyk238-modal-backdrop',
        '.modal-backdrop',
        '.modal-overlay'
      ];
      for (var i = 0; i < backdropSelectors.length; i++) {
        var nodes = document.querySelectorAll(backdropSelectors[i]);
        for (var j = 0; j < nodes.length; j++) {
          var bd = nodes[j];
          if (!bd) continue;
          var cs = window.getComputedStyle(bd);
          if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) continue;
          // Clicked directly on the backdrop or outside its first dialog child
          if (t === bd) {
            closeOverlayElementCleanly(bd);
          }
        }
      }

      // 2) Floating popovers (#smyk510MenuPopover, #topAccountPopover, .multi-drop-panel)
      var menuPop = document.getElementById('smyk510MenuPopover');
      var menuBtn = document.getElementById('smyk510MenuBtn');
      if (menuPop && menuPop.classList.contains('open')) {
        if (!menuPop.contains(t) && (!menuBtn || !menuBtn.contains(t))) {
          menuPop.classList.remove('open');
        }
      }

      var accPop = document.getElementById('topAccountPopover');
      var accWrap = document.getElementById('topAccountMenuWrap') || document.getElementById('smyk530AppleProfilePill');
      if (accPop && accPop.style.display !== 'none' && window.getComputedStyle(accPop).display !== 'none') {
        if (!accPop.contains(t) && (!accWrap || !accWrap.contains(t))) {
          accPop.style.display = 'none';
          accPop.classList.remove('open');
        }
      }

      var drops = document.querySelectorAll('.multi-drop-panel');
      for (var d = 0; d < drops.length; d++) {
        var dp = drops[d];
        if (window.getComputedStyle(dp).display !== 'none') {
          var parentDrop = dp.parentElement;
          if (!dp.contains(t) && (!parentDrop || !parentDrop.contains(t))) {
            dp.style.display = 'none';
            dp.classList.remove('open');
          }
        }
      }
    }, true);

    // Universal Escape key closes any open overlay/popover + Ctrl+K / Cmd+K opens Spotlight!
    document.addEventListener('keydown', function (ev) {
      if ((ev.metaKey || ev.ctrlKey) && String(ev.key || '').toLowerCase() === 'k') {
        ev.preventDefault();
        ev.stopPropagation();
        window.openAppleSpotlightCmdKV660('');
        return;
      }
      if (ev.key === 'Escape') {
        if (typeof window.smykV600CloseAllOverlays === 'function') window.smykV600CloseAllOverlays();
        var spot = document.getElementById('smyk660SpotlightBackdrop');
        if (spot) spot.classList.remove('open');
        var allOpen = document.querySelectorAll('.modal-overlay, .modal-backdrop, .smyk268-modal-bg, .smyk234-modal-bg, #smyk490AccountViewAsModal, #smyk490ControlModal, #smyk48FranOverlay, #smyk45ReadOnlySubmittedModal, #smyk37HisabOverlay');
        for (var k = 0; k < allOpen.length; k++) closeOverlayElementCleanly(allOpen[k]);
      }
    }, true);
  }

  // ==========================================================================
  // 2. INSTANT APPLE SPOTLIGHT `⌘K / Ctrl+K` PALETTE (Students + Modules)
  // ==========================================================================
  var CANONICAL_SPOTLIGHT_MODULES = [
    { key: 'STUDENTS', icon: '🎓', title: 'Students', sub: 'Full-Page Live Directory of Students, Fees & Dues', run: function () { openSamyakErpPageV660('STUDENTS'); } },
    { key: 'STUDENT_360', icon: '🧭', title: 'Student 360° (Pictorial Journey & 10 Add-Ons)', sub: 'Partial Apology, Course Completion, Dues, Books, Certs, GST & Batch', run: function () { openSamyakErpPageV660('STUDENT_360'); } },
    { key: 'ALUMNI', icon: '🎉', title: 'Alumni & Placements Network', sub: 'Placed Alumni Wall, 2nd-Sat Corporate Drives, Referrals & 20% PLUS Upskill', run: function () { openSamyakErpPageV660('ALUMNI'); } },
    { key: 'GUIDE_BUDDY', icon: '🤖', title: 'Guide, Help & Ask Buddy', sub: 'Instant Answers, Role Playbooks & Pictorial SOPs (v6.6)', run: function () { openSamyakErpPageV660('GUIDE_BUDDY'); } },
    { key: 'LEADS', icon: '📞', title: 'Leads & Live Voice Assistant', sub: 'Meritto CRM, Live Mic AI Counselor (Hindi/English) & Callbacks', run: function () { openSamyakErpPageV660('LEADS'); } },
    { key: 'FRANCHISE', icon: '🤝', title: 'Franchise', sub: 'Unified Franchise Sales, Live Partner Support & Royalty Suite', run: function () { if (window.openFranchisePartnersHubV650) window.openFranchisePartnersHubV650(''); } },
    { key: 'HR', icon: '🪪', title: 'HR', sub: '307 Staff Master, Dec-26 Attendance, 100m Geofence & Leaves', run: function () { openSamyakErpPageV660('HR'); } },
    { key: 'PAYROLL', icon: '💰', title: 'Payroll', sub: 'Nov-26 & Dec-26 Sheet, Samyak Main vs NCR Pool, Payslips & NEFT', run: function () { openSamyakErpPageV660('PAYROLL'); } },
    { key: 'HIRING', icon: '💼', title: 'Hiring', sub: '72-Hour Center Requisitions ATS & 120-Candidate Talent Bench', run: function () { openSamyakErpPageV660('HIRING'); } },
    { key: 'TASKS', icon: '🗂️', title: 'Tasks (Project Level)', sub: 'Project-Grouped Tasks Across Admissions, Franchise, HR & Accounts', run: function () { if (window.runV600ProjectAction) window.runV600ProjectAction('PILLAR_TASKS_4D', 'TASKS_4D'); } },
    { key: 'HISAB', icon: '📒', title: 'Hisab', sub: 'Full-Page Custodian Cash Ledger (Zahid, Anand, Ankit, Rakesh, Shankar)', run: function () { openSamyakErpPageV660('HISAB'); } },
    { key: 'NEW_ADM', icon: '＋', title: 'New Admission Form', sub: 'Enroll Student with Smart Camera / UPI Autofill', run: function () { if (window.openFormDirectV630) window.openFormDirectV630('adm'); } },
    { key: 'COURSES', icon: '📚', title: 'Courses, Fees & 132 Brochures (Students Sub-Tab)', sub: 'Search All 177 Courses, Metro/Non-Metro Fees & 4-Page 150+ Branches PDFs', run: function () { openSamyakErpPageV660('STUDENTS', 'COURSES_FEES'); } },
    { key: 'CERTS', icon: '📜', title: 'Certificates & Brand Exams (Students Sub-Tab)', sub: 'Counselor & HQ QR Certificates, 4-Condition Gate & Google-Safe Stream', run: function () { openSamyakErpPageV660('STUDENTS', 'CERTIFICATES'); } }
  ];

  window.closeAppleSpotlightCmdKV660 = function () {
    var bd = document.getElementById('smyk660SpotlightBackdrop');
    if (bd) bd.classList.remove('open');
  };

  window.openAppleSpotlightCmdKV660 = function (prefill) {
    if (typeof window.smykV600CloseAllOverlays === 'function') window.smykV600CloseAllOverlays();
    var bd = document.getElementById('smyk660SpotlightBackdrop');
    if (!bd) {
      bd = document.createElement('div');
      bd.id = 'smyk660SpotlightBackdrop';
      bd.innerHTML =
        '<div class="smyk660-spotlight-card" onclick="event.stopPropagation()">' +
          '<div class="smyk660-spotlight-top">' +
            '<span style="font-size:18px;color:#0071e3;">🔍</span>' +
            '<input id="smyk660SpotlightInput" class="smyk660-spotlight-in" type="text" placeholder="Search any Student (Name / ID / Mobile) or jump to Leads, Students, HR, Payroll, Franchise, Hisab..." autocomplete="off" />' +
            '<kbd style="padding:3px 7px;border-radius:6px;background:#f0f0f5;font-size:11px;color:#6e6e73;border:1px solid #d2d2d7;">ESC</kbd>' +
          '</div>' +
          '<div id="smyk660SpotlightResults" class="smyk660-spotlight-list"></div>' +
        '</div>';
      document.body.appendChild(bd);
      var inp = document.getElementById('smyk660SpotlightInput');
      inp.addEventListener('input', function () {
        onSpotlightInputChangedV660(inp.value);
      });
      inp.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') {
          var firstBtn = document.querySelector('#smyk660SpotlightResults .smyk660-spot-item');
          if (firstBtn) firstBtn.click();
        }
      });
    }
    bd.classList.add('open');
    var inEl = document.getElementById('smyk660SpotlightInput');
    if (inEl) {
      inEl.value = prefill || '';
      setTimeout(function () { inEl.focus(); }, 25);
      onSpotlightInputChangedV660(inEl.value);
    }
  };

  function onSpotlightInputChangedV660(qRaw) {
    var q = String(qRaw || '').trim();
    renderSpotlightResultsV660(q);
    if (E660.spotTimer) clearTimeout(E660.spotTimer);
    if (q.length < 2) {
      E660.spotStudents = [];
      renderSpotlightResultsV660(q);
      return;
    }
    E660.spotTimer = setTimeout(function () {
      rpcV660('queryStudentsMasterPageV660', [getCredsV660(), { query: q, limit: 10 }], function (res) {
        E660.spotStudents = (res && res.students) || [];
        renderSpotlightResultsV660(q);
      }, function () {});
    }, 150);
  }

  function renderSpotlightResultsV660(q) {
    var box = document.getElementById('smyk660SpotlightResults');
    if (!box) return;
    var u = getUserV660() || {};
    var isPartner = /\bPARTNER\b/i.test(String(u.role || '')) && !/\bFRANCHISE\b/i.test(String(u.role || ''));
    var qLow = String(q || '').toLowerCase();

    var mods = CANONICAL_SPOTLIGHT_MODULES.filter(function (m) {
      if (isPartner && (m.key === 'HR' || m.key === 'PAYROLL' || m.key === 'HISAB')) return false;
      if (!qLow) return true;
      return (m.title + ' ' + m.sub).toLowerCase().indexOf(qLow) !== -1;
    });

    var html = '';
    if (E660.spotStudents.length > 0) {
      html += '<div style="padding:6px 10px 4px;font-size:11px;font-weight:700;color:#6e6e73;text-transform:uppercase;">Matching Students — Click for Full-Page Student 360°</div>';
      html += E660.spotStudents.map(function (s) {
        return '<button type="button" class="smyk660-spot-item" onclick="window.closeAppleSpotlightCmdKV660();window.openStudent360FullPageV660(\'' + esc(s.enrolId) + '\')">' +
          '<div><div style="font-size:13.5px;font-weight:650;">🎓 ' + esc(s.studentName) + ' <span style="opacity:0.75;font-weight:500;">(' + esc(s.enrolId) + ')</span></div>' +
          '<div class="smyk660-spot-sub">' + esc(s.branch) + ' · ' + esc(s.course) + '</div></div>' +
          '<div style="text-align:right;font-size:12px;font-weight:650;">' + (s.dueFeeRs > 0 ? ('Due ' + fmtRs(s.dueFeeRs)) : '✓ Zero Due') + ' →</div>' +
        '</button>';
      }).join('');
    }
    if (mods.length > 0) {
      html += '<div style="padding:8px 10px 4px;font-size:11px;font-weight:700;color:#6e6e73;text-transform:uppercase;">Modules &amp; Workspaces</div>';
      html += mods.map(function (m, idx) {
        return '<button type="button" class="smyk660-spot-item" data-mod-idx="' + idx + '" onclick="window.__runSpotModV660(\'' + esc(m.key) + '\')">' +
          '<div><div style="font-size:13.5px;font-weight:650;">' + m.icon + ' ' + esc(m.title) + '</div>' +
          '<div class="smyk660-spot-sub">' + esc(m.sub) + '</div></div>' +
          '<span class="smyk660-spot-sub">Open ↵</span>' +
        '</button>';
      }).join('');
    }
    if (!html) {
      html = '<div style="padding:22px;text-align:center;color:#6e6e73;font-size:13px;">Searching live student directory for "<b>' + esc(q) + '</b>"... Press Enter or click below:<div style="margin-top:10px;"><button type="button" class="smyk660-btn primary" onclick="window.closeAppleSpotlightCmdKV660();window.openStudent360FullPageV660(\'' + esc(q) + '\')">Search "' + esc(q) + '" in Student 360° →</button></div></div>';
    }
    box.innerHTML = html;
  }

  window.__runSpotModV660 = function (key) {
    window.closeAppleSpotlightCmdKV660();
    for (var i = 0; i < CANONICAL_SPOTLIGHT_MODULES.length; i++) {
      if (CANONICAL_SPOTLIGHT_MODULES[i].key === key) {
        CANONICAL_SPOTLIGHT_MODULES[i].run();
        return;
      }
    }
  };

  // ==========================================================================
  // 3. UNIFIED FULL-PAGE STAGE ROUTER (#smyk660UnifiedPageStage — ZERO POP-UPS!)
  // ==========================================================================
  function ensurePageStageV660() {
    if (typeof window.smykV600CloseAllOverlays === 'function') window.smykV600CloseAllOverlays();
    var app = document.getElementById('portalApp') || document.body;
    ['smyk650FranchisePartnerWorkspace', 'smyk510MyActionsPanel', 'smyk510TeamActionsPanel', 'smyk510Tasks4DPanel', 'ws-partner-v44', 'smyk37HisabOverlay'].forEach(function (id) {
      var n = document.getElementById(id);
      if (n) n.style.display = 'none';
    });
    if (typeof window.__setS510ActivePillarV660 === 'function') window.__setS510ActivePillarV660('V660_STAGE');
    if (document.body) {
      document.body.setAttribute('data-smyk-pillar', 'V660_STAGE');
      document.body.setAttribute('data-smyk-active-view', 'V660_STAGE');
    }
    var stg = document.getElementById('smyk660UnifiedPageStage');
    if (!stg) {
      stg = document.createElement('section');
      stg.id = 'smyk660UnifiedPageStage';
      app.insertBefore(stg, app.firstChild);
    }
    stg.style.display = 'block';
    return stg;
  }

  
  // v6.9.0 Safe Sub-Tab Bridges (Prevents ReferenceError & delegates to 3D Studio)
  function loadStudentsCoursesSubTabV660() { if (window.openSamyakV690Workspace) window.openSamyakV690Workspace('STUDENTS', 'FEES'); }
  function buildStudentsCoursesSubTabHtmlV660() { return ''; }
  function loadStudentsCertsSubTabV660() { if (window.openSamyakV690Workspace) window.openSamyakV690Workspace('STUDENTS', 'CERTS'); }
  function buildStudentsCertsSubTabHtmlV660() { return ''; }
  function loadAlumniForStudentsTabV660() { if (window.openSamyakV690Workspace) window.openSamyakV690Workspace('STUDENTS', 'ALUMNI'); }
  function buildStudentsAlumniSubTabHtmlV660() { return ''; }

  window.openSamyakErpPageV660 = function (modName, optSub) {
    E660.activeModule = String(modName || 'STUDENTS').toUpperCase();
    ensurePageStageV660();
    if (E660.activeModule === 'STUDENT_360') {
      E660.activeModule = 'STUDENTS';
      E660.stuTab = 'STU360';
      renderStudentsFullPageV660();
      setTimeout(function () {
        if (typeof window.lookupStudent360NowV610 === 'function') {
          window.lookupStudent360NowV610(optSub || E660.stuSelectedId || '__RECENT__');
        }
      }, 40);
      return;
    }
    if (E660.activeModule === 'ALUMNI') {
      E660.activeModule = 'STUDENTS';
      optSub = 'ALUMNI';
    }
    if (E660.activeModule === 'STUDENTS') {
      E660.stuTab = (optSub && ['DIRECTORY', 'STU360', 'COURSES_FEES', 'CERTIFICATES', 'ALUMNI'].indexOf(optSub) !== -1) ? optSub : 'DIRECTORY';
      renderStudentsFullPageV660();
      if (E660.stuTab === 'DIRECTORY') loadStudentsMasterV660();
      else if (E660.stuTab === 'COURSES_FEES') loadStudentsCoursesSubTabV660();
      else if (E660.stuTab === 'CERTIFICATES') loadStudentsCertsSubTabV660();
      else if (E660.stuTab === 'ALUMNI') loadAlumniForStudentsTabV660();
      return;
    }
    if (E660.activeModule === 'HISAB') {
      renderHisabFullPageV660();
      loadHisabFullPageV660(optSub || E660.hisabCustodian);
      return;
    }
    if (E660.activeModule === 'LEADS') {
      if (optSub && (optSub === 'FRANCHISE' || optSub === 'STUDENT_SUPPORT' || optSub === 'COURSE_B2C')) {
        E660.voiceDept = optSub;
      }
      renderLeadsAndVoiceStudioV660();
      loadVoiceWorkspaceV660();
      return;
    }
    if (E660.activeModule === 'HR') {
      if (optSub) E660.hrTab = optSub;
      renderHrFullPageV660();
      loadHrWorkspaceV660();
      return;
    }
    if (E660.activeModule === 'PAYROLL') {
      renderPayrollFullPageV660();
      loadPayrollWorkspaceV660();
      return;
    }
    if (E660.activeModule === 'HIRING') {
      renderHiringFullPageV660();
      loadHiringWorkspaceV660();
      return;
    }
    if (E660.activeModule === 'ALUMNI') {
      renderAlumniFullPageV660();
      loadAlumniWorkspaceV660();
      return;
    }
    if (E660.activeModule === 'GUIDE_BUDDY') {
      renderAskBuddyGuidePageV660();
      loadAskBuddyGuideV660('');
      return;
    }
  };

  // Intercept legacy modal openers so Student 360, Hisab & Voice Assistant ALWAYS open as crisp Full Pages!
  window.openStudent360FullPageV660 = function (queryStr, optAction) {
    E660.stuSelectedId = String(queryStr || '').trim();
    E660.activeModule = 'STUDENTS';
    E660.stuTab = 'STU360';
    ensurePageStageV660();
    renderStudentsFullPageV660();
    setTimeout(function () {
      var inp = document.getElementById('smyk610StuSearchIn');
      if (inp && E660.stuSelectedId && E660.stuSelectedId !== '__RECENT__') inp.value = E660.stuSelectedId;
      if (optAction && typeof window.selectStudent360ActionTabV610 === 'function') {
        window.selectStudent360ActionTabV610(optAction);
      }
      if (typeof window.lookupStudent360NowV610 === 'function') {
        window.lookupStudent360NowV610(E660.stuSelectedId || '__RECENT__');
      }
    }, 35);
  };

  function interceptLegacyPopupsToFullPagesV660() {
    window.openMumbaiHisabModalV37 = function (custKey) {
      return window.openSamyakErpPageV660('HISAB', custKey || '');
    };
    window.openSamyakVoiceAiConsoleV510 = function (modeOrDept) {
      var m = String(modeOrDept || '').toUpperCase();
      if (m === 'LOGS') E660.leadsTab = 'CALLBACKS';
      else E660.leadsTab = 'VOICE_STUDIO';
      return window.openSamyakErpPageV660('LEADS', (m === 'FRANCHISE' || m === 'STUDENT_SUPPORT') ? m : 'COURSE_B2C');
    };
    window.openSamyakHrOnboardingHubV473 = function () {
      return window.openSamyakErpPageV660('HR', 'STAFF');
    };
  }

  // ==========================================================================
  // 4. MODULE A: PERFECT FULL-PAGE `STUDENTS` + INLINE `STUDENT 360°`
  // ==========================================================================
  function loadStudentsMasterV660() {
    rpcV660('queryStudentsMasterPageV660', [getCredsV660(), {
      query: E660.stuQuery,
      branch: E660.stuBranch,
      dueStatus: E660.stuDueFilter,
      limit: 80
    }], function (res) {
      E660.stuData = res;
      if (E660.activeModule === 'STUDENTS' && E660.stuTab === 'DIRECTORY') {
        renderStudentsFullPageV660();
      }
    });
  }

  window.switchStudentsSubTabV660 = function (tab, optEnrolId) {
    E660.stuTab = tab;
    if (optEnrolId) E660.stuSelectedId = optEnrolId;
    renderStudentsFullPageV660();
    if (tab === 'STU360') {
      setTimeout(function () {
        var inp = document.getElementById('smyk610StuSearchIn');
        if (inp && E660.stuSelectedId) inp.value = E660.stuSelectedId;
        if (typeof window.lookupStudent360NowV610 === 'function') {
          window.lookupStudent360NowV610(E660.stuSelectedId || '__RECENT__');
        }
      }, 30);
    } else if (tab === 'COURSES_FEES') {
      loadStudentsCoursesSubTabV660();
    } else if (tab === 'CERTIFICATES') {
      loadStudentsCertsSubTabV660();
    } else if (tab === 'ALUMNI') {
      loadAlumniForStudentsTabV660();
    } else if (!E660.stuData) {
      loadStudentsMasterV660();
    }
  };

  window.updateStudentsFilterV660 = function (field, val) {
    if (field === 'q') E660.stuQuery = val;
    if (field === 'branch') E660.stuBranch = val;
    if (field === 'due') E660.stuDueFilter = val;
    if (E660._stuDeb) clearTimeout(E660._stuDeb);
    E660._stuDeb = setTimeout(loadStudentsMasterV660, field === 'q' ? 220 : 20);
  };

  function renderStudentsFullPageV660() {
    var stg = document.getElementById('smyk660UnifiedPageStage');
    if (!stg || E660.activeModule !== 'STUDENTS') return;

    var d = E660.stuData || {};
    var k = d.kpis || { matchedCount: 0, bookedFeeRs: 0, paidFeeRs: 0, pendingDueRs: 0, dueStudentsCount: 0, zeroDueReadyCount: 0 };
    var rows = d.students || [];
    var brs = d.branches || [];

    var segHtml =
      '<div class="smyk660-seg-bar">' +
        '<button type="button" class="smyk660-seg-btn" onclick="if(window.openClassicStudentSheetV670)window.openClassicStudentSheetV670(\'students\')" title="Open Yesterday\'s Full Inline-Editable Student, Due, Feedback &amp; Audit Sheet">📋 Live Student Sheet (7,204)</button>' + '<button type="button" class="smyk660-seg-btn' + (E660.stuTab === 'DIRECTORY' ? ' active' : '') + '" onclick="window.switchStudentsSubTabV660(\'DIRECTORY\')">🎓 Directory &amp; Dues (' + (d.totalIndexedInDb ? Number(d.totalIndexedInDb).toLocaleString('en-IN') : '46,538') + ')</button>' +
        '<button type="button" class="smyk660-seg-btn' + (E660.stuTab === 'STU360' ? ' active' : '') + '" onclick="window.switchStudentsSubTabV660(\'STU360\')">🧭 Student 360° &amp; Add-Ons</button>' +
        '<button type="button" class="smyk660-seg-btn' + (E660.stuTab === 'COURSES_FEES' ? ' active' : '') + '" onclick="window.switchStudentsSubTabV660(\'COURSES_FEES\')">📚 Courses, Fees &amp; 132 PDFs</button>' +
        '<button type="button" class="smyk660-seg-btn' + (E660.stuTab === 'CERTIFICATES' ? ' active' : '') + '" onclick="window.switchStudentsSubTabV660(\'CERTIFICATES\')">📜 Certificates &amp; Exams</button>' +
        '<button type="button" class="smyk660-seg-btn' + (E660.stuTab === 'ALUMNI' ? ' active' : '') + '" onclick="window.switchStudentsSubTabV660(\'ALUMNI\')">🎉 Alumni &amp; Placements</button>' +
        '<button type="button" class="smyk660-seg-btn" onclick="if(window.openFormDirectV630)window.openFormDirectV630(\'adm\')">＋ New Admission</button>' +
      '</div>';

    var bodyHtml = '';
    if (E660.stuTab === 'COURSES_FEES') {
      bodyHtml = buildStudentsCoursesSubTabHtmlV660();
    } else if (E660.stuTab === 'CERTIFICATES') {
      bodyHtml = buildStudentsCertsSubTabHtmlV660();
    } else if (E660.stuTab === 'ALUMNI') {
      bodyHtml = buildStudentsAlumniSubTabHtmlV660();
    } else if (E660.stuTab === 'STU360') {
      bodyHtml =
        '<div style="background:#fbfbfd;border:1px solid rgba(0,0,0,0.07);border-radius:16px;padding:18px;">' +
          '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:14px;">' +
            '<input id="smyk610StuSearchIn" class="smyk660-input" style="flex:1;min-width:260px;height:40px;font-size:14px;" value="' + esc(E660.stuSelectedId) + '" placeholder="Search by Student Name (e.g. Deepak), Enrolment ID (e.g. 2610-21646), or 10-Digit Mobile..." onkeydown="if(event.key===\'Enter\')window.lookupStudent360NowV610(this.value)" />' +
            '<button type="button" class="smyk660-btn primary" style="height:40px;" onclick="window.lookupStudent360NowV610(document.getElementById(\'smyk610StuSearchIn\').value)">Search Student →</button>' +
            '<button type="button" class="smyk660-btn" style="height:40px;" onclick="window.switchStudentsSubTabV660(\'DIRECTORY\')">← Back to Students Table</button>' +
          '</div>' +
          '<div id="smyk610StuStage"><div style="padding:24px;text-align:center;color:#6e6e73;">Loading Student 360° profile...</div></div>' +
        '</div>';
    } else {
      bodyHtml =
        '<div class="smyk660-kpi-grid">' +
          '<div class="smyk660-kpi"><div class="smyk660-kpi-lbl">Indexed Students</div><div class="smyk660-kpi-val">' + Number(d.totalIndexedInDb || 46538).toLocaleString('en-IN') + '</div><div class="smyk660-kpi-sub">Showing ' + rows.length + ' verified profiles</div></div>' +
          '<div class="smyk660-kpi"><div class="smyk660-kpi-lbl">Net Booked Fee (View)</div><div class="smyk660-kpi-val">' + fmtLakh(k.bookedFeeRs) + '</div><div class="smyk660-kpi-sub">Gross minus approved slab</div></div>' +
          '<div class="smyk660-kpi"><div class="smyk660-kpi-lbl">Collected Fee</div><div class="smyk660-kpi-val" style="color:#137333;">' + fmtLakh(k.paidFeeRs) + '</div><div class="smyk660-kpi-sub">' + k.zeroDueReadyCount + ' Zero-Due cert-ready</div></div>' +
          '<div class="smyk660-kpi"><div class="smyk660-kpi-lbl">Pending Installment Due</div><div class="smyk660-kpi-val" style="color:#c5221f;">' + fmtLakh(k.pendingDueRs) + '</div><div class="smyk660-kpi-sub">' + k.dueStudentsCount + ' students with active due</div></div>' +
        '</div>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">' +
          '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;flex:1;">' +
            '<input type="search" class="smyk660-input" style="min-width:270px;flex:1;max-width:380px;" value="' + esc(E660.stuQuery) + '" oninput="window.updateStudentsFilterV660(\'q\',this.value)" placeholder="Search Student Name, Enrolment ID, Course or Mobile..." />' +
            '<select class="smyk660-select" style="max-width:260px;" onchange="window.updateStudentsFilterV660(\'branch\',this.value)">' +
              '<option value="ALL">All Authorized Centers (' + (brs.length || 'Network') + ')</option>' +
              brs.map(function (b) { return '<option value="' + esc(b) + '"' + (E660.stuBranch === b ? ' selected' : '') + '>' + esc(b) + '</option>'; }).join('') +
            '</select>' +
          '</div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            ['ALL:All Students', 'DUE_ONLY:Pending Due', 'ZERO_DUE:Zero Due ✓', 'THIS_MONTH:Dec 2026'].map(function (pair) {
              var sp = pair.split(':');
              return '<button type="button" class="smyk660-btn sm' + (E660.stuDueFilter === sp[0] ? ' primary' : '') + '" onclick="window.updateStudentsFilterV660(\'due\',\'' + sp[0] + '\')">' + sp[1] + '</button>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div class="smyk660-table-wrap">' +
          '<table class="smyk660-table">' +
            '<thead><tr><th>Enrol ID</th><th>Student Name</th><th>Center</th><th>Course &amp; Faculty</th><th>Booked</th><th>Paid</th><th>Pending Due</th><th>Actions</th></tr></thead>' +
            '<tbody>' +
              (rows.length ? rows.map(function (s) {
                return '<tr>' +
                  '<td><strong style="color:#0071e3;cursor:pointer;" onclick="window.switchStudentsSubTabV660(\'STU360\',\'' + esc(s.enrolId) + '\')">' + esc(s.enrolId) + '</strong><div style="font-size:11px;color:#6e6e73;">' + esc(s.joinedTag) + '</div></td>' +
                  '<td><strong>' + esc(s.studentName) + '</strong><div style="font-size:11.2px;color:#6e6e73;">' + esc(s.mobileMasked) + '</div></td>' +
                  '<td>' + esc(s.branch) + '</td>' +
                  '<td><div style="font-weight:600;">' + esc(s.course) + '</div><div style="font-size:11.2px;color:#6e6e73;">👩‍🏫 ' + esc(s.faculty) + '</div></td>' +
                  '<td>' + fmtRs(s.bookedFeeRs) + '</td>' +
                  '<td style="color:#137333;font-weight:600;">' + fmtRs(s.paidFeeRs) + ' <span style="font-size:11px;color:#6e6e73;">(' + s.pctPaid + '%)</span></td>' +
                  '<td>' + (s.dueFeeRs > 1 ? '<span class="smyk660-pill red">' + fmtRs(s.dueFeeRs) + ' Due</span>' : '<span class="smyk660-pill green">✓ Zero Due</span>') + '</td>' +
                  '<td><div style="display:flex;gap:6px;">' +
                    (s.dueFeeRs > 1 ? '<button type="button" class="smyk660-btn sm emerald" onclick="window.openStudent360FullPageV660(\'' + esc(s.enrolId) + '\',\'COLLECT_DUE\')">Collect Due</button>' : '') +
                    '<button type="button" class="smyk660-btn sm" onclick="window.switchStudentsSubTabV660(\'STU360\',\'' + esc(s.enrolId) + '\')">Student 360° →</button>' +
                  '</div></td>' +
                '</tr>';
              }).join('') : '<tr><td colspan="8" style="padding:28px;text-align:center;color:#6e6e73;">' + (E660.stuData ? 'No matching students found for this filter.' : 'Loading verified student records...') + '</td></tr>') +
            '</tbody>' +
          '</table>' +
        '</div>';
    }

    stg.innerHTML =
      '<div class="smyk660-page-card">' +
        '<div class="smyk660-page-hdr">' +
          '<div>' +
            '<h2 class="smyk660-page-title">🎓 Students</h2>' +
            '<div class="smyk660-page-sub">Live admissions ledger, installment follow-up &amp; 1-click Student 360° actions · Press <kbd>⌘K</kbd> / <kbd>Ctrl+K</kbd> anytime</div>' +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<button type="button" class="smyk660-btn primary" onclick="if(window.openFormDirectV630)window.openFormDirectV630(\'adm\')">＋ New Admission</button>' +
            '<button type="button" class="smyk660-btn" onclick="window.openAppleSpotlightCmdKV660(\'\')">🔍 Quick Search (⌘K)</button>' +
            '<button type="button" class="smyk660-btn" onclick="if(window.goSamyakHomeV510)window.goSamyakHomeV510()">← Dashboard</button>' +
          '</div>' +
        '</div>' +
        segHtml +
        bodyHtml +
      '</div>';
  }

  // ==========================================================================
  // 5. MODULE B: FULL-PAGE `HISAB` CUSTODIAN CASH LEDGER (ZERO POP-UP!)
  // ==========================================================================
  function loadHisabFullPageV660(custKey) {
    rpcV660('getMumbaiHisabKitabWorkspaceV37', [getCredsV660(), custKey || E660.hisabCustodian || ''], function (res) {
      E660.hisabData = res;
      if (res && res.activeCustodian) E660.hisabCustodian = res.activeCustodian;
      renderHisabFullPageV660();
    });
  }

  window.switchHisabCustodianV660 = function (cKey) {
    E660.hisabCustodian = cKey;
    loadHisabFullPageV660(cKey);
  };

  window.saveHisabEntryPageV660 = function () {
    var d = E660.hisabData || {};
    var custKey = E660.hisabCustodian || d.activeCustodian || '';
    var dt = (document.getElementById('s660HisabDate') || {}).value || '';
    var txnType = (document.getElementById('s660HisabType') || {}).value || 'SPENT';
    var amt = Number((document.getElementById('s660HisabAmt') || {}).value || 0);
    var cat = (document.getElementById('s660HisabCat') || {}).value || 'Others';
    var cp = (document.getElementById('s660HisabPerson') || {}).value || '';
    var br = (document.getElementById('s660HisabBranch') || {}).value || '';
    var narr = (document.getElementById('s660HisabNarr') || {}).value || '';
    rpcV660('addMumbaiHisabEntryV37', [getCredsV660(), {
      custodianKey: custKey, date: dt, txnType: txnType, amountRs: amt, category: cat, counterparty: cp, branch: br, narration: narr
    }], function (res) {
      toastV660((res && res.message) || 'Entry saved in Hisab ledger!');
      loadHisabFullPageV660(custKey);
    });
  };

  window.toggleHisabRowCheckV660 = function (entryId, isChecked) {
    rpcV660('toggleMumbaiHisabCheckV37', [getCredsV660(), { entryId: entryId, isChecked: isChecked }], function () {
      loadHisabFullPageV660(E660.hisabCustodian);
    });
  };

  window.flushHisabArchivePageV660 = function () {
    if (!window.confirm('Archive checked rows older than 30 days into Carried-Forward Opening Balance (zero rupee change to live balance)?')) return;
    rpcV660('flushOlderHisabEntriesSafeV37', [getCredsV660(), { keepRecentDays: 30 }], function (res) {
      toastV660((res && res.message) || 'Archived >30d checked rows with exact carried-forward balance!');
      loadHisabFullPageV660(E660.hisabCustodian);
    });
  };

  function renderHisabFullPageV660() {
    var stg = document.getElementById('smyk660UnifiedPageStage');
    if (!stg || E660.activeModule !== 'HISAB') return;
    var d = E660.hisabData;
    if (!d) {
      stg.innerHTML = '<div class="smyk660-page-card"><div style="padding:36px;text-align:center;color:#6e6e73;">Loading Hisab Custodian Ledger...</div></div>';
      return;
    }
    if (d.denied) {
      stg.innerHTML = '<div class="smyk660-page-card"><div style="padding:28px;color:#c5221f;font-weight:600;">🔒 ' + esc(d.error || 'Access restricted to Accounts & named Cash Custodians.') + '</div></div>';
      return;
    }

    var custs = d.custodians || [];
    var act = d.activeSummary || {};
    var scope = d.viewerScope || {};
    var entries = (d.entries || []).filter(function (e) {
      if (E660.hisabUncheckedOnly && e.isChecked) return false;
      if (!E660.hisabSearch) return true;
      var q = E660.hisabSearch.toLowerCase();
      return (e.counterparty + ' ' + e.branch + ' ' + e.category + ' ' + e.narration + ' ' + e.date).toLowerCase().indexOf(q) !== -1;
    });
    var cats = d.categories || ['RecdfromBranch', 'Fees to HO', 'CashtoBank', 'UtilityExpense', 'MonthlySalary', 'Traveling', 'Cash to HO', 'Others'];
    var todayIso = new Date(Date.now() + 19800000).toISOString().slice(0, 10);

    stg.innerHTML =
      '<div class="smyk660-page-card">' +
        '<div class="smyk660-page-hdr">' +
          '<div>' +
            '<h2 class="smyk660-page-title">📒 Hisab — Custodian Cash Ledger</h2>' +
            '<div class="smyk660-page-sub">Total Active Company Cash-in-Hand: <strong style="color:#1d1d1f;">' + fmtRs(d.totalCompanyCashInHandRs) + '</strong> across custodians</div>' +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            (scope.canFlushArchive ? '<button type="button" class="smyk660-btn" onclick="window.flushHisabArchivePageV660()">🧹 Archive &gt;30d Rows (Keep Balance)</button>' : '') +
            '<button type="button" class="smyk660-btn" onclick="if(window.goSamyakHomeV510)window.goSamyakHomeV510()">← Dashboard</button>' +
          '</div>' +
        '</div>' +

        /* Custodian Selector Pills */
        '<div style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:16px;">' +
          custs.map(function (c) {
            var isAct = c.custodianKey === d.activeCustodian;
            return '<button type="button" class="smyk660-btn' + (isAct ? ' primary' : '') + '" onclick="window.switchHisabCustodianV660(\'' + esc(c.custodianKey) + '\')">' +
              esc(c.custodianKey) + ' <strong>' + fmtRs(c.liveBalanceRs) + '</strong>' +
            '</button>';
          }).join('') +
        '</div>' +

        /* 4 KPI Cards */
        '<div class="smyk660-kpi-grid">' +
          '<div class="smyk660-kpi"><div class="smyk660-kpi-lbl">' + esc(d.activeCustodian) + ' Live Cash-in-Hand</div><div class="smyk660-kpi-val" style="color:#137333;">' + fmtRs(act.liveBalanceRs) + '</div><div class="smyk660-kpi-sub">' + esc(act.roleLabel || 'Custodian') + '</div></div>' +
          '<div class="smyk660-kpi"><div class="smyk660-kpi-lbl">Carried-Forward Opening</div><div class="smyk660-kpi-val">' + fmtRs(act.openingBalanceRs) + '</div><div class="smyk660-kpi-sub">' + esc(act.archivedRowsCount || 0) + ' archived rows</div></div>' +
          '<div class="smyk660-kpi"><div class="smyk660-kpi-lbl">Recent Received / Spent</div><div class="smyk660-kpi-val" style="font-size:18px;"><span style="color:#137333;">+' + fmtRs(act.recentRecdRs) + '</span> / <span style="color:#c5221f;">-' + fmtRs(act.recentSpentRs) + '</span></div><div class="smyk660-kpi-sub">Current active window</div></div>' +
          '<div class="smyk660-kpi"><div class="smyk660-kpi-lbl">Active Entries</div><div class="smyk660-kpi-val">' + esc(act.recentCount || 0) + '</div><div class="smyk660-kpi-sub" style="color:#b06000;font-weight:600;">' + esc(act.uncheckedCount || 0) + ' awaiting Accounts check</div></div>' +
        '</div>' +

        /* Inline Add Entry Card */
        '<div style="background:#fbfbfd;border:1px solid rgba(0,0,0,0.07);border-radius:15px;padding:15px;margin-bottom:16px;">' +
          '<div style="font-size:13.5px;font-weight:700;margin-bottom:10px;">＋ Add Entry to ' + esc(d.activeCustodian) + '\'s Ledger</div>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:9px;align-items:end;">' +
            '<div><div style="font-size:11px;font-weight:600;color:#6e6e73;margin-bottom:4px;">DATE</div><input id="s660HisabDate" type="date" class="smyk660-input" style="width:100%;" value="' + todayIso + '" /></div>' +
            '<div><div style="font-size:11px;font-weight:600;color:#6e6e73;margin-bottom:4px;">TYPE</div><select id="s660HisabType" class="smyk660-select" style="width:100%;"><option value="SPENT">Cash Spent / Bank Dep (-)</option><option value="RECD">Cash Received (+)</option></select></div>' +
            '<div><div style="font-size:11px;font-weight:600;color:#6e6e73;margin-bottom:4px;">AMOUNT (₹) *</div><input id="s660HisabAmt" type="number" min="1" class="smyk660-input" style="width:100%;" placeholder="e.g. 5000" /></div>' +
            '<div><div style="font-size:11px;font-weight:600;color:#6e6e73;margin-bottom:4px;">CATEGORY</div><select id="s660HisabCat" class="smyk660-select" style="width:100%;">' + cats.map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + '</option>'; }).join('') + '</select></div>' +
            '<div><div style="font-size:11px;font-weight:600;color:#6e6e73;margin-bottom:4px;">COUNTERPARTY</div><input id="s660HisabPerson" type="text" class="smyk660-input" style="width:100%;" placeholder="From / To whom" /></div>' +
            '<div><div style="font-size:11px;font-weight:600;color:#6e6e73;margin-bottom:4px;">BRANCH (OPTIONAL)</div><input id="s660HisabBranch" type="text" class="smyk660-input" style="width:100%;" placeholder="e.g. CO / Vaishali" /></div>' +
          '</div>' +
          '<div style="display:flex;gap:10px;margin-top:9px;flex-wrap:wrap;">' +
            '<input id="s660HisabNarr" type="text" class="smyk660-input" style="flex:1;min-width:240px;" placeholder="Clear purpose / Bank Deposit UTR / Bill ref *" />' +
            '<button type="button" class="smyk660-btn emerald" onclick="window.saveHisabEntryPageV660()">Save Entry →</button>' +
          '</div>' +
        '</div>' +

        /* Filter & Full-Page Table */
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">' +
          '<input type="search" class="smyk660-input" style="min-width:260px;" value="' + esc(E660.hisabSearch) + '" oninput="window.__filterHisabV660(this.value,null)" placeholder="Search narration, person, branch or category..." />' +
          '<button type="button" class="smyk660-btn sm' + (E660.hisabUncheckedOnly ? ' primary' : '') + '" onclick="window.__filterHisabV660(null,' + (!E660.hisabUncheckedOnly) + ')">Show Unchecked Only (' + esc(act.uncheckedCount || 0) + ')</button>' +
        '</div>' +

        '<div class="smyk660-table-wrap">' +
          '<table class="smyk660-table">' +
            '<thead><tr><th>Date</th><th>Counterparty &amp; Branch</th><th>Category &amp; Narration</th><th>Received (+)</th><th>Spent (-)</th><th>Running Balance</th><th>Audit Check</th></tr></thead>' +
            '<tbody>' +
              (entries.length ? entries.map(function (e) {
                return '<tr>' +
                  '<td>' + esc(e.date) + '</td>' +
                  '<td><strong>' + esc(e.counterparty || '-') + '</strong>' + (e.branch ? '<div style="font-size:11px;color:#6e6e73;">' + esc(e.branch) + '</div>' : '') + '</td>' +
                  '<td><span class="smyk660-pill blue">' + esc(e.category) + '</span> <span style="margin-left:5px;">' + esc(e.narration) + '</span></td>' +
                  '<td style="color:#137333;font-weight:650;">' + (e.recdRs > 0 ? '+' + fmtRs(e.recdRs) : '—') + '</td>' +
                  '<td style="color:#c5221f;font-weight:650;">' + (e.spentRs > 0 ? '-' + fmtRs(e.spentRs) : '—') + '</td>' +
                  '<td><strong>' + fmtRs(e.runningBalanceRs) + '</strong></td>' +
                  '<td>' + (scope.canVerifyCheck
                    ? '<button type="button" class="smyk660-btn sm' + (e.isChecked ? ' emerald' : '') + '" onclick="window.toggleHisabRowCheckV660(' + e.entryId + ',' + (!e.isChecked) + ')">' + (e.isChecked ? '✓ Verified' : 'Mark Checked') + '</button>'
                    : (e.isChecked ? '<span class="smyk660-pill green">✓ Checked</span>' : '<span class="smyk660-pill amber">Pending</span>')) +
                  '</td>' +
                '</tr>';
              }).join('') : '<tr><td colspan="7" style="padding:24px;text-align:center;color:#6e6e73;">No ledger entries match this filter.</td></tr>') +
            '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>';
  }

  window.__filterHisabV660 = function (qVal, unchk) {
    if (qVal !== null) E660.hisabSearch = qVal;
    if (unchk !== null) E660.hisabUncheckedOnly = unchk;
    renderHisabFullPageV660();
  };

  // ==========================================================================
  // 6. MODULE C: `LEADS` & LIVE CONVERSATIONAL `VOICE ASSISTANT` STUDIO
  // ==========================================================================
  function loadVoiceWorkspaceV660() {
    rpcV660('getVoiceAiWorkspaceV510', [getCredsV660()], function (res) {
      E660.voiceWorkspace = res;
      if (!E660.voiceHistory.length) {
        E660.voiceHistory.push({
          role: 'agent',
          lang: 'hi-IN',
          intent: 'GREETING',
          text: 'नमस्ते! मैं नेहा बोल रही हूँ सम्यक कंप्यूटर क्लासेस से। आप किस कोर्स, फीस, टाइमिंग या फ्रैंचाइज़ी के बारे में जानना चाहेंगे? (Tap the Mic & speak naturally in Hindi or English!)'
        });
      }
      renderLeadsAndVoiceStudioV660();
    });
  }

  function stopNeuralAudioV660() {
    if (window.__smyk660ActiveAudio) {
      try { window.__smyk660ActiveAudio.pause(); } catch (_e) {}
      window.__smyk660ActiveAudio = null;
    }
  }

  function speakNaturalIndianVoiceV660(text, langCode) {
    if (!text) return;
    stopNeuralAudioV660();
    var wantHi = /^hi/i.test(langCode || E660.voiceLang) || /[\u0900-\u097F]/.test(text);
    E660.voiceSpeaking = true;
    renderVoiceOrbStateOnlyV660();
    fetch('/api/v51/voice/speak-stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: String(text), lang: wantHi ? 'HI' : 'EN', speakingRate: 1.14 })
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.clause1AudioBase64) {
          E660.voiceSpeaking = false;
          renderVoiceOrbStateOnlyV660();
          return;
        }
        var a1 = new Audio('data:' + (d.mimeType || 'audio/wav') + ';base64,' + d.clause1AudioBase64);
        window.__smyk660ActiveAudio = a1;
        var c2Promise = d.clause2Text
          ? fetch('/api/v51/voice/synthesize-hd', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ text: d.clause2Text, lang: wantHi ? 'HI' : 'EN', speakingRate: 1.14 })
            }).then(function (r2) { return r2.json(); }).catch(function () { return null; })
          : Promise.resolve(null);
        a1.onended = function () {
          c2Promise.then(function (d2) {
            if (d2 && d2.audioBase64) {
              var a2 = new Audio('data:' + (d2.mimeType || 'audio/wav') + ';base64,' + d2.audioBase64);
              window.__smyk660ActiveAudio = a2;
              a2.onended = function () {
                E660.voiceSpeaking = false;
                renderVoiceOrbStateOnlyV660();
                if (E660.voiceHandsFree) startLiveMicRecognitionV660(true);
              };
              a2.play().catch(function () { E660.voiceSpeaking = false; renderVoiceOrbStateOnlyV660(); });
            } else {
              E660.voiceSpeaking = false;
              renderVoiceOrbStateOnlyV660();
              if (E660.voiceHandsFree) startLiveMicRecognitionV660(true);
            }
          });
        };
        a1.play().catch(function () { E660.voiceSpeaking = false; renderVoiceOrbStateOnlyV660(); });
      })
      .catch(function () { E660.voiceSpeaking = false; renderVoiceOrbStateOnlyV660(); });
  }

  function renderVoiceOrbStateOnlyV660() {
    var orb = document.getElementById('smyk660VoiceOrbBtn');
    var cap = document.getElementById('smyk660VoiceLiveCaption');
    if (orb) {
      orb.className = 'smyk660-voice-orb' + (E660.voiceListening ? ' listening' : (E660.voiceSpeaking ? ' speaking' : ''));
      orb.innerHTML = E660.voiceListening ? '🛑' : (E660.voiceSpeaking ? '🔊' : '🎙️');
    }
    if (cap) {
      cap.textContent = E660.voiceInterim
        ? ('Listening: "' + E660.voiceInterim + '"')
        : (E660.voiceListening ? 'Listening live (' + E660.voiceLang + ')... Speak naturally!' : (E660.voiceSpeaking ? 'Neha is speaking... (Tap Mic or start talking to interrupt)' : 'Tap the Orb to talk live via Microphone'));
    }
  }

  function startLiveMicRecognitionV660(isAutoResume) {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      if (!isAutoResume) toastV660('Browser SpeechRecognition requires Chrome / Edge / Safari with microphone permission.', true);
      return;
    }
    stopNeuralAudioV660();
    if (E660.voiceRec) {
      try { E660.voiceRec.abort(); } catch (_e2) {}
    }
    var rec = new SR();
    E660.voiceRec = rec;
    E660.voiceUserStopped = false;
    rec.lang = 'en-IN';
    rec.interimResults = true;
    rec.continuous = true;
    rec.maxAlternatives = 1;

    rec.onstart = function () {
      E660.voiceListening = true;
      E660.voiceInterim = '';
      renderVoiceOrbStateOnlyV660();
    };
    rec.onresult = function (ev) {
      if (E660.voiceRec !== rec || E660.voiceUserStopped) return;
      var interim = '';
      var finalTxt = '';
      for (var i = ev.resultIndex; i < ev.results.length; i++) {
        var tr = ev.results[i][0].transcript;
        if (ev.results[i].isFinal) finalTxt += tr;
        else interim += tr;
      }
      E660.voiceInterim = interim;
      renderVoiceOrbStateOnlyV660();
      if (finalTxt && finalTxt.trim()) {
        E660.voiceUserStopped = true;
        E660.voiceListening = false;
        E660.voiceInterim = '';
        try { rec.stop(); } catch (_eF) {}
        window.sendLiveVoiceUtteranceV660(finalTxt.trim());
      }
    };
    rec.onerror = function (ev) {
      if (E660.voiceRec !== rec) return;
      var code = String((ev && ev.error) || '').toLowerCase();
      if (code === 'not-allowed' || code === 'service-not-allowed' || code === 'audio-capture') {
        E660.voiceUserStopped = true;
        E660.voiceListening = false;
        E660.voiceInterim = '';
        renderVoiceOrbStateOnlyV660();
        return;
      }
      if (E660.voiceListening && !E660.voiceUserStopped) {
        setTimeout(function () { if (E660.voiceListening && !E660.voiceUserStopped) startLiveMicRecognitionV660(true); }, 150);
      }
    };
    rec.onend = function () {
      if (E660.voiceRec !== rec) return;
      if (E660.voiceListening && !E660.voiceUserStopped) {
        setTimeout(function () { if (E660.voiceListening && !E660.voiceUserStopped) startLiveMicRecognitionV660(true); }, 150);
        return;
      }
      E660.voiceListening = false;
      renderVoiceOrbStateOnlyV660();
    };
    try { rec.start(); } catch (_e3) {}
  }

  window.toggleLiveVoiceMicV660 = function () {
    if (E660.voiceListening && E660.voiceRec) {
      E660.voiceUserStopped = true;
      E660.voiceHandsFree = false;
      try { E660.voiceRec.stop(); } catch (_e) {}
      E660.voiceListening = false;
      renderVoiceOrbStateOnlyV660();
      return;
    }
    if (E660.voiceSpeaking) { stopNeuralAudioV660(); E660.voiceSpeaking = false; }
    startLiveMicRecognitionV660(false);
  };

  window.sendLiveVoiceUtteranceV660 = function (optText) {
    var inp = document.getElementById('smyk660VoiceTextIn');
    var txt = String(optText !== undefined ? optText : (inp ? inp.value : '')).trim();
    if (!txt) return;
    if (inp) inp.value = '';
    var histForServer = E660.voiceHistory.map(function (h) {
      return { role: h.role, text: h.text, lang: h.lang || 'hi-IN' };
    });
    E660.voiceHistory.push({ role: 'caller', text: txt, lang: E660.voiceLang });
    renderLeadsAndVoiceStudioV660();

    rpcV660('simulateOrRunVoiceTurnV510', [getCredsV660(), {
      department: E660.voiceDept,
      utterance: txt,
      history: histForServer,
      autoDetectLang: true,
      explicitLang: E660.voiceLang === 'en-IN' ? 'EN' : 'HI',
      persistLog: true
    }], function (res) {
      var reply = (res && (res.replyText || (res.turn && res.turn.replyText))) || 'जी बिल्कुल! बताइये मैं आपकी किस कोर्स में मदद करूँ?';
      var intent = (res && (res.detectedIntent || (res.turn && res.turn.detectedIntent))) || 'COUNSELING';
      var actLg = String((res && (res.activeLang || (res.turn && res.turn.activeLang))) || '').toUpperCase();
      var langUsed = actLg === 'EN' ? 'en-IN' : 'hi-IN';
      E660.voiceHistory.push({ role: 'agent', text: reply, lang: langUsed, intent: intent });
      renderLeadsAndVoiceStudioV660();
      speakNaturalIndianVoiceV660(reply, langUsed);
    });
  };

  window.resolveVoiceCallbackPageV660 = function (callId) {
    rpcV660('resolveVoiceAiCallbackV510', [getCredsV660(), { callId: callId, resolutionNote: 'Followed up from Leads Studio' }], function () {
      toastV660('Callback marked resolved!');
      loadVoiceWorkspaceV660();
    });
  };

  function renderLeadsAndVoiceStudioV660() {
    var stg = document.getElementById('smyk660UnifiedPageStage');
    if (!stg || E660.activeModule !== 'LEADS') return;
    var vw = E660.voiceWorkspace || {};
    var logs = vw.recentCalls || vw.callLogs || [];

    var seg =
      '<div class="smyk660-seg-bar">' +
        '<button type="button" class="smyk660-seg-btn' + (E660.leadsTab === 'VOICE_STUDIO' ? ' active' : '') + '" onclick="window.__setLeadsTabV660(\'VOICE_STUDIO\')">🎙️ Live Voice Assistant (Mic + 25-Intent Brain)</button>' +
        '<button type="button" class="smyk660-seg-btn' + (E660.leadsTab === 'CALLBACKS' ? ' active' : '') + '" onclick="window.__setLeadsTabV660(\'CALLBACKS\')">📞 Leads &amp; Callbacks (' + logs.length + ')</button>' +
        '<button type="button" class="smyk660-seg-btn" onclick="if(window.switchWorkspace){if(window.__setS510ActivePillarV660)window.__setS510ActivePillarV660(\'MODULE\');document.getElementById(\'smyk660UnifiedPageStage\').style.display=\'none\';document.body.setAttribute(\'data-smyk-active-view\',\'LEADS\');window.switchWorkspace(\'leads\');}">📊 Meritto &amp; LeadOS Pipeline</button>' +
      '</div>';

    var body = '';
    if (E660.leadsTab === 'CALLBACKS') {
      body =
        '<div class="smyk660-table-wrap"><table class="smyk660-table"><thead><tr><th>Time</th><th>Department</th><th>Caller / City</th><th>Summary &amp; Intent</th><th>Status</th><th>Action</th></tr></thead><tbody>' +
        (logs.length ? logs.map(function (l) {
          return '<tr><td>' + esc(l.createdAtIst || l.created_at || 'Recent') + '</td><td><span class="smyk660-pill blue">' + esc(l.department || 'COURSE_B2C') + '</span></td><td><strong>' + esc(l.callerName || l.callerPhone || 'Inbound Lead') + '</strong><div style="font-size:11px;color:#6e6e73;">' + esc(l.nearestBranch || l.city || '') + '</div></td><td>' + esc(l.summary || l.outcome || 'Voice counseling session') + '</td><td>' + esc(l.dependsOnMeStatus || l.status || 'LOGGED') + '</td><td><button type="button" class="smyk660-btn sm" onclick="window.resolveVoiceCallbackPageV660(\'' + esc(l.callId || l.call_id || '') + '\')">✓ Mark Followed Up</button></td></tr>';
        }).join('') : '<tr><td colspan="6" style="padding:24px;text-align:center;color:#6e6e73;">No pending callbacks right now — test a live conversation in the Voice Studio tab!</td></tr>') +
        '</tbody></table></div>';
    } else {
      var quickPrompts = E660.voiceDept === 'FRANCHISE'
        ? ['Jaipur ya Sikar mein Samyak franchise lene ka investment aur ROI kya hai?', 'Space requirement aur trainer hiring support kaise milega?']
        : (E660.voiceDept === 'STUDENT_SUPPORT'
          ? ['Mera course complete ho gaya hai, certificate kab milega?', 'Mujhe batch timing morning se evening karwana hai']
          : ['Data Analytics aur Python course ki fees aur duration kitni hai?', 'Kya installment ya EMI option available hai?', 'Vaishali Nagar center ka timing kya hai aur placement kaise milta hai?', 'RS-CIT aur TallyPrime GST ki fees bataiye']);

      body =
        '<div style="display:grid;grid-template-columns:minmax(290px,360px) 1fr;gap:18px;align-items:stretch;">' +
          /* Left Live Orb Column */
          '<div class="smyk660-voice-orb-wrap">' +
            '<div style="display:flex;gap:6px;margin-bottom:14px;flex-wrap:wrap;justify-content:center;">' +
              [['COURSE_B2C', '🎓 Course Inquiry'], ['STUDENT_SUPPORT', '🛠️ Student Help'], ['FRANCHISE', '🤝 Franchise']].map(function (d) {
                var act = E660.voiceDept === d[0];
                return '<button type="button" style="padding:5px 10px;border-radius:999px;border:1px solid ' + (act ? '#38bdf8' : 'rgba(255,255,255,0.2)') + ';background:' + (act ? 'rgba(56,189,248,0.22)' : 'transparent') + ';color:#fff;font-size:11.5px;font-weight:600;cursor:pointer;" onclick="window.__setVoiceCfgV660(\'dept\',\'' + d[0] + '\')">' + d[1] + '</button>';
              }).join('') +
            '</div>' +
            '<button type="button" id="smyk660VoiceOrbBtn" class="smyk660-voice-orb' + (E660.voiceListening ? ' listening' : (E660.voiceSpeaking ? ' speaking' : '')) + '" onclick="window.toggleLiveVoiceMicV660()" title="Click to Start/Stop Live Microphone">' + (E660.voiceListening ? '🛑' : (E660.voiceSpeaking ? '🔊' : '🎙️')) + '</button>' +
            '<div id="smyk660VoiceLiveCaption" style="margin-top:16px;font-size:13.5px;font-weight:600;color:#e2e8f0;min-height:38px;">Tap the Orb to speak live in Hinglish via Microphone</div>' +
            '<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;justify-content:center;">' +
              '<button type="button" class="smyk660-btn sm" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.2);" onclick="window.__resetVoiceConvV660()">↺ Reset</button>' +
            '</div>' +
            '<div style="margin-top:14px;font-size:11.2px;color:#94a3b8;">Exotel Production Stream Ready: <code>wss://portal.samyakinfotech.com/ws/exotel-stream</code> ·Trained on 132K Meritto Vault (4.4x Fee + 6.7x Visit rules)</div>' +
          '</div>' +

          /* Right Live Conversation & 1-Click Prompts */
          '<div style="display:flex;flex-direction:column;gap:10px;">' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
              quickPrompts.map(function (qp) {
                return '<button type="button" class="smyk660-btn sm" onclick="window.sendLiveVoiceUtteranceV660(\'' + esc(qp).replace(/'/g, "\\'") + '\')">💬 ' + esc(qp) + '</button>';
              }).join('') +
            '</div>' +
            '<div id="smyk660VoiceStreamBox" class="smyk660-chat-stream">' +
              E660.voiceHistory.map(function (m) {
                return '<div class="smyk660-bubble ' + esc(m.role) + '">' +
                  (m.intent ? '<div style="font-size:10.5px;font-weight:700;color:#0071e3;margin-bottom:3px;text-transform:uppercase;">Neha · ' + esc(m.intent) + '</div>' : '') +
                  esc(m.text) +
                '</div>';
              }).join('') +
            '</div>' +
            '<div style="display:flex;gap:8px;">' +
              '<input id="smyk660VoiceTextIn" type="text" class="smyk660-input" style="flex:1;height:40px;" placeholder="Or type any question in Hindi, Hinglish, or English &amp; press Enter..." onkeydown="if(event.key===\'Enter\')window.sendLiveVoiceUtteranceV660()" />' +
              '<button type="button" class="smyk660-btn primary" style="height:40px;" onclick="window.sendLiveVoiceUtteranceV660()">Send &amp; Speak →</button>' +
            '</div>' +
          '</div>' +
        '</div>';
    }

    stg.innerHTML =
      '<div class="smyk660-page-card">' +
        '<div class="smyk660-page-hdr">' +
          '<div><h2 class="smyk660-page-title">📞 Leads &amp; Live Voice Assistant</h2><div class="smyk660-page-sub">Real-time bilingual microphone conversation, 177-course fee &amp; EMI counselor brain, and Meritto callback queue</div></div>' +
          '<button type="button" class="smyk660-btn" onclick="if(window.goSamyakHomeV510)window.goSamyakHomeV510()">← Dashboard</button>' +
        '</div>' +
        seg +
        body +
      '</div>';

    var sb = document.getElementById('smyk660VoiceStreamBox');
    if (sb) sb.scrollTop = sb.scrollHeight;
  }

  window.__setLeadsTabV660 = function (t) { E660.leadsTab = t; renderLeadsAndVoiceStudioV660(); };
  window.__setVoiceCfgV660 = function (k, v) {
    if (k === 'dept') E660.voiceDept = v;
    if (k === 'lang') E660.voiceLang = 'en-IN';
    renderLeadsAndVoiceStudioV660();
  };
  window.__resetVoiceConvV660 = function () {
    stopNeuralAudioV660();
    E660.voiceHistory = [{
      role: 'agent',
      lang: E660.voiceLang,
      intent: 'GREETING',
      text: E660.voiceLang === 'en-IN'
        ? 'Hello! This is Neha from Samyak Computer Classes. Which course, fee structure, batch timing, or franchise opportunity can I help you with today?'
        : 'नमस्ते! मैं नेहा बोल रही हूँ सम्यक कंप्यूटर क्लासेस से। बताइये आज मैं किस कोर्स, फीस या बैच टाइमिंग में आपकी मदद करूँ?'
    }];
    renderLeadsAndVoiceStudioV660();
  };

  // ==========================================================================
  // 7. MODULE D: COMPLETE `HR` FULL-PAGE WORKSPACE (307 Staff + Dec-26 Attendance + 100m Geofences)
  // ==========================================================================
  function loadHrWorkspaceV660() {
    rpcV660('getHrCompleteWorkspaceV660', [getCredsV660(), { query: E660.hrQuery, branch: E660.hrBranch }], function (res) {
      E660.hrData = res;
      renderHrFullPageV660();
    });
  }

  window.switchHrSubTabV660 = function (t) { E660.hrTab = t; renderHrFullPageV660(); };
  window.filterHrV660 = function (k, v) {
    if (k === 'q') E660.hrQuery = v;
    if (k === 'branch') E660.hrBranch = v;
    if (E660._hrDeb) clearTimeout(E660._hrDeb);
    E660._hrDeb = setTimeout(loadHrWorkspaceV660, 180);
  };

  window.markAttendanceCodeV660 = function (slotUid, code) {
    rpcV660('saveHrStaffOrAttendanceMutationV660', [getCredsV660(), { action: 'MARK_ATTENDANCE_SLOT', slotUid: slotUid, code: code, dayIndex: 5 }], function (res) {
      toastV660((res && res.message) || 'Attendance updated!');
      loadHrWorkspaceV660();
    });
  };

  window.promptSaveStaffMasterV660 = function (staffUid, empCode, curName, curRole, curBranch, curBase) {
    var nm = window.prompt('Employee Full Name:', curName || '');
    if (!nm || !nm.trim()) return;
    var rl = window.prompt('Role (e.g. Counselor, Faculty, Center Manager):', curRole || 'Counselor');
    if (rl === null) return;
    var br = window.prompt('Assigned Branch:', curBranch || 'RJ - Jaipur - Vaishali Nagar');
    if (br === null) return;
    var bs = window.prompt('Monthly Base Salary (₹):', String(curBase || 18000));
    if (bs === null) return;
    rpcV660('saveHrStaffOrAttendanceMutationV660', [getCredsV660(), {
      action: 'SAVE_STAFF_RECORD', staffUid: staffUid || '', empCode: empCode || '', fullName: nm.trim(), role: rl.trim(), homeBranch: br.trim(), monthlyBaseRs: Number(bs || 0)
    }], function (res) {
      toastV660((res && res.message) || 'Staff record saved!');
      loadHrWorkspaceV660();
    });
  };

  window.submitSelfLeaveV660 = function () {
    var fromDt = (document.getElementById('s660LvFrom') || {}).value || '';
    var toDt = (document.getElementById('s660LvTo') || {}).value || '';
    var days = Number((document.getElementById('s660LvDays') || {}).value || 1);
    var subFac = (document.getElementById('s660LvSub') || {}).value || '';
    var rsn = (document.getElementById('s660LvReason') || {}).value || '';
    rpcV660('saveHrStaffOrAttendanceMutationV660', [getCredsV660(), {
      action: 'APPLY_LEAVE', fromDate: fromDt, toDate: toDt, daysCount: days, substituteFaculty: subFac, reason: rsn
    }], function (res) {
      toastV660((res && res.message) || 'Leave request submitted!');
      loadHrWorkspaceV660();
    });
  };

  window.decideHrLeaveV660 = function (leaveId, nextSt) {
    rpcV660('saveHrStaffOrAttendanceMutationV660', [getCredsV660(), { action: 'DECIDE_LEAVE', leaveId: leaveId, status: nextSt }], function (res) {
      toastV660((res && res.message) || 'Leave updated!');
      loadHrWorkspaceV660();
    });
  };

  window.toggleMeghnaBackupLockV660 = function () {
    rpcV660('saveHrStaffOrAttendanceMutationV660', [getCredsV660(), { action: 'TOGGLE_MEGHNA_BACKUP_HANDOVER' }], function (res) {
      toastV660((res && res.message) || 'HR Handover updated!');
      loadHrWorkspaceV660();
    });
  };

  window.checkMyGpsGeofenceV660 = function () {
    var geos = (E660.hrData && E660.hrData.geofences100m) || [];
    if (!navigator.geolocation) {
      toastV660('Browser geolocation is unavailable on this device.', true);
      return;
    }
    navigator.geolocation.getCurrentPosition(function (pos) {
      var lat = pos.coords.latitude;
      var lng = pos.coords.longitude;
      var best = null;
      var bestDist = 999999;
      for (var i = 0; i < geos.length; i++) {
        var g = geos[i];
        var dLat = (lat - g.lat) * 111320;
        var dLng = (lng - g.lng) * 111320 * Math.cos(lat * Math.PI / 180);
        var dist = Math.round(Math.sqrt(dLat * dLat + dLng * dLng));
        if (dist < bestDist) { bestDist = dist; best = g; }
      }
      if (best && bestDist <= (best.radiusMeters || 100)) {
        toastV660('✓ Inside 100m Geofence of ' + best.branch + ' (' + bestDist + 'm) — GPS Attendance Verified!');
      } else {
        toastV660('GPS Distance: ' + bestDist + 'm from nearest geofenced center (' + (best ? best.branch : 'N/A') + '). Must be within 100m for center punch.', true);
      }
    }, function (err) {
      toastV660('GPS Permission needed: ' + err.message, true);
    });
  };

  function renderHrFullPageV660() {
    var stg = document.getElementById('smyk660UnifiedPageStage');
    if (!stg || E660.activeModule !== 'HR') return;
    var d = E660.hrData;
    if (!d) {
      stg.innerHTML = '<div class="smyk660-page-card"><div style="padding:36px;text-align:center;color:#6e6e73;">Loading HR Staff Master, Dec-26 Attendance &amp; 100m Geofences...</div></div>';
      return;
    }
    var auth = d.authority || {};
    var k = d.kpis || {};
    var staff = d.staffDirectory || [];
    var att = d.attendanceDec26 || [];
    var lvs = d.leaveRequests || [];
    var geos = d.geofences100m || [];
    var onb = d.onboardingQueue || [];
    var brs = d.branches || [];
    var todayIso = new Date(Date.now() + 19800000).toISOString().slice(0, 10);

    var seg =
      '<div class="smyk660-seg-bar">' +
        '<button type="button" class="smyk660-seg-btn' + (E660.hrTab === 'STAFF' ? ' active' : '') + '" onclick="window.switchHrSubTabV660(\'STAFF\')">🪪 Staff &amp; Faculty Master (' + (k.totalStaffCount || staff.length) + ')</button>' +
        '<button type="button" class="smyk660-seg-btn' + (E660.hrTab === 'ATTENDANCE' ? ' active' : '') + '" onclick="window.switchHrSubTabV660(\'ATTENDANCE\')">📅 Dec-26 Attendance (' + (k.dec26AttendanceSlots || att.length) + ' Slots)</button>' +
        '<button type="button" class="smyk660-seg-btn' + (E660.hrTab === 'LEAVES_GEO' ? ' active' : '') + '" onclick="window.switchHrSubTabV660(\'LEAVES_GEO\')">📍 100m GPS Punch &amp; Leaves (' + lvs.length + ')</button>' +
        (auth.canViewCompanyPayroll ? '<button type="button" class="smyk660-seg-btn' + (E660.hrTab === 'ONBOARDING' ? ' active' : '') + '" onclick="window.switchHrSubTabV660(\'ONBOARDING\')">🚀 Onboarding &amp; Revisions (' + onb.length + ')</button>' : '') +
      '</div>';

    var body = '';
    if (E660.hrTab === 'ATTENDANCE') {
      body =
        '<div style="padding:10px 14px;border-radius:12px;background:#f0f7ff;border:1px solid #bfdbfe;font-size:12.4px;color:#1e3a8a;margin-bottom:12px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;">' +
          '<span><strong>Samyak Attendance Formula:</strong> Codes <code>P, A, L, E, B, 1H, 2H, D, G, UP</code> · <strong>5 Lates (L+E+B) = 1 Absent</strong> · <strong>Paid Offs = MIN(4, INT(Present / 4.5))</strong></span>' +
          '<button type="button" class="smyk660-btn sm primary" onclick="window.openSamyakErpPageV660(\'PAYROLL\')">Open Linked Payroll Sheet →</button>' +
        '</div>' +
        '<div class="smyk660-table-wrap"><table class="smyk660-table"><thead><tr><th>Emp Code</th><th>Staff &amp; Role</th><th>Center &amp; Timing</th><th>Dec 1–6 Codes</th><th>Present</th><th>Lates (Penalty)</th><th>Paid Offs</th><th>Mark Today</th></tr></thead><tbody>' +
        att.map(function (a) {
          var codes = (a.daysDec1To6 || []).slice(0, 6);
          return '<tr>' +
            '<td><code>' + esc(a.empCode) + '</code></td>' +
            '<td><strong>' + esc(a.fullName) + '</strong><div style="font-size:11px;color:#6e6e73;">' + esc(a.role) + '</div></td>' +
            '<td>' + esc(a.branch) + '<div style="font-size:11px;color:#6e6e73;">' + esc(a.timing) + ' (' + a.hours + 'h)</div></td>' +
            '<td><div style="display:flex;gap:3px;">' + codes.map(function (c) {
              var cls = c === 'P' ? 'green' : (c === 'A' || c === 'UP' ? 'red' : (c === 'L' || c === 'E' || c === 'B' ? 'amber' : 'blue'));
              return '<span class="smyk660-pill ' + cls + '" style="padding:2px 6px;">' + esc(c) + '</span>';
            }).join('') + '</div></td>' +
            '<td style="font-weight:700;color:#137333;">' + a.presentMtd + '</td>' +
            '<td>' + a.latesMtd + (a.latePenaltyDays > 0 ? ' <span class="smyk660-pill red">-' + a.latePenaltyDays + 'd</span>' : '') + '</td>' +
            '<td style="font-weight:650;color:#0071e3;">+' + a.paidOffsEarned + '</td>' +
            '<td>' + (auth.canWriteHr
              ? '<select class="smyk660-select" style="height:30px;font-size:12px;" onchange="if(this.value)window.markAttendanceCodeV660(\'' + esc(a.slotUid) + '\',this.value)"><option value="">Mark...</option><option value="P">P (Present)</option><option value="L">L (Late)</option><option value="1H">1H (Half Day)</option><option value="A">A (Absent)</option><option value="UP">UP (Uninformed)</option></select>'
              : '<span style="font-size:11.5px;color:#6e6e73;">HR Locked</span>') +
            '</td>' +
          '</tr>';
        }).join('') +
        '</tbody></table></div>';
    } else if (E660.hrTab === 'LEAVES_GEO') {
      body =
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:16px;margin-bottom:16px;">' +
          '<div style="background:#fbfbfd;border:1px solid rgba(0,0,0,0.07);border-radius:15px;padding:16px;">' +
            '<div style="font-size:14.5px;font-weight:700;margin-bottom:10px;">🗓️ Apply for Leave (Batch-Backup Guard Active)</div>' +
            '<div style="display:grid;grid-template-columns:1fr 1fr 90px;gap:8px;margin-bottom:8px;">' +
              '<input id="s660LvFrom" type="date" class="smyk660-input" value="' + todayIso + '" />' +
              '<input id="s660LvTo" type="date" class="smyk660-input" value="' + todayIso + '" />' +
              '<input id="s660LvDays" type="number" step="0.5" min="0.5" class="smyk660-input" value="1" placeholder="Days" />' +
            '</div>' +
            '<input id="s660LvSub" type="text" class="smyk660-input" style="width:100%;margin-bottom:8px;" placeholder="Substitute / Backup Faculty Name (Mandatory for Trainers)" />' +
            '<div style="display:flex;gap:8px;">' +
              '<input id="s660LvReason" type="text" class="smyk660-input" style="flex:1;" placeholder="Clear leave reason..." />' +
              '<button type="button" class="smyk660-btn primary" onclick="window.submitSelfLeaveV660()">Submit Leave →</button>' +
            '</div>' +
          '</div>' +
          '<div style="background:#fbfbfd;border:1px solid rgba(0,0,0,0.07);border-radius:15px;padding:16px;">' +
            '<div style="font-size:14.5px;font-weight:700;margin-bottom:6px;">📍 100-Meter Center GPS Geofence Verification (' + geos.length + ' Active Centers)</div>' +
            '<div style="font-size:12.5px;color:#6e6e73;margin-bottom:12px;">Verify live GPS coordinates within 100 meters of any Samyak center pin before punching attendance.</div>' +
            '<button type="button" class="smyk660-btn emerald" onclick="window.checkMyGpsGeofenceV660()">📍 Verify My Live 100m Center GPS Now</button>' +
          '</div>' +
        '</div>' +
        '<div class="smyk660-table-wrap"><table class="smyk660-table"><thead><tr><th>Leave ID</th><th>Staff &amp; Branch</th><th>Dates &amp; Days</th><th>Substitute Faculty</th><th>Reason</th><th>Status / Decision</th></tr></thead><tbody>' +
        (lvs.length ? lvs.map(function (l) {
          return '<tr><td><code>' + esc(l.leaveId) + '</code></td><td><strong>' + esc(l.staffName) + '</strong><div style="font-size:11px;color:#6e6e73;">' + esc(l.branch) + '</div></td><td>' + esc(l.fromDate) + ' → ' + esc(l.toDate) + ' (' + l.daysCount + 'd)</td><td>' + esc(l.substituteFaculty || '—') + '</td><td>' + esc(l.reason) + '</td><td>' +
            (auth.canWriteHr && /pending/i.test(l.status)
              ? '<div style="display:flex;gap:5px;"><button type="button" class="smyk660-btn sm emerald" onclick="window.decideHrLeaveV660(\'' + esc(l.leaveId) + '\',\'Approved by HR\')">Approve</button><button type="button" class="smyk660-btn sm" onclick="window.decideHrLeaveV660(\'' + esc(l.leaveId) + '\',\'Declined\')">Decline</button></div>'
              : '<span class="smyk660-pill ' + (/approv/i.test(l.status) ? 'green' : 'amber') + '">' + esc(l.status) + '</span>') +
          '</td></tr>';
        }).join('') : '<tr><td colspan="6" style="padding:22px;text-align:center;color:#6e6e73;">No leave requests in queue.</td></tr>') +
        '</tbody></table></div>';
    } else if (E660.hrTab === 'ONBOARDING') {
      body =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
          '<div style="font-size:14px;font-weight:700;">Digital Staff Onboarding &amp; KYC Verification Queue (' + onb.length + ')</div>' +
          '<a href="/?form=onboarding" target="_blank" class="smyk660-btn primary" style="text-decoration:none;">↗ Open Public Staff Onboarding Link</a>' +
        '</div>' +
        '<div class="smyk660-table-wrap"><table class="smyk660-table"><thead><tr><th>Name</th><th>Role</th><th>Branch</th><th>Email</th><th>KYC / Queue Status</th></tr></thead><tbody>' +
        (onb.length ? onb.map(function (o) {
          return '<tr><td><strong>' + esc(o.name) + '</strong></td><td>' + esc(o.role) + '</td><td>' + esc(o.branch) + '</td><td>' + esc(o.email) + '</td><td><span class="smyk660-pill blue">' + esc(o.status) + '</span></td></tr>';
        }).join('') : '<tr><td colspan="5" style="padding:22px;text-align:center;color:#6e6e73;">0 pending onboarding submissions.</td></tr>') +
        '</tbody></table></div>';
    } else {
      body =
        '<div class="smyk660-kpi-grid">' +
          '<div class="smyk660-kpi"><div class="smyk660-kpi-lbl">Staff &amp; Faculty Master</div><div class="smyk660-kpi-val">' + (k.totalStaffCount || staff.length) + '</div><div class="smyk660-kpi-sub">' + (k.activeOnRollsCount || 0) + ' active on rolls</div></div>' +
          '<div class="smyk660-kpi"><div class="smyk660-kpi-lbl">Multi-Slot / Part-Time</div><div class="smyk660-kpi-val">' + (k.multiSlotFacultyCount || 0) + '</div><div class="smyk660-kpi-sub">Slot-level shift tracking</div></div>' +
          '<div class="smyk660-kpi"><div class="smyk660-kpi-lbl">Dec-26 Attendance Slots</div><div class="smyk660-kpi-val">' + (k.dec26AttendanceSlots || 0) + '</div><div class="smyk660-kpi-sub">' + (k.geofencedBranchesCount || 39) + ' centers 100m geofenced</div></div>' +
          '<div class="smyk660-kpi"><div class="smyk660-kpi-lbl">HR Write Authority</div><div class="smyk660-kpi-val" style="font-size:15px;">' + (auth.canWriteHr ? '🔓 Unlocked' : '🔒 Read-Only') + '</div><div class="smyk660-kpi-sub">' + esc(auth.writeLockReason || '') + '</div></div>' +
        '</div>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;flex:1;">' +
            '<input type="search" class="smyk660-input" style="min-width:260px;" value="' + esc(E660.hrQuery) + '" oninput="window.filterHrV660(\'q\',this.value)" placeholder="Search SMYK Code, Name, Role, Branch or Email..." />' +
            '<select class="smyk660-select" style="max-width:260px;" onchange="window.filterHrV660(\'branch\',this.value)"><option value="">All Centers (' + brs.length + ')</option>' + brs.map(function (b) { return '<option value="' + esc(b) + '"' + (E660.hrBranch === b ? ' selected' : '') + '>' + esc(b) + '</option>'; }).join('') + '</select>' +
          '</div>' +
          '<div style="display:flex;gap:8px;">' +
            (auth.canWriteHr ? '<button type="button" class="smyk660-btn primary" onclick="window.promptSaveStaffMasterV660(\'\',\'\',\'\',\'Counselor\',\'RJ - Jaipur - Vaishali Nagar\',18000)">＋ Add Staff / Faculty</button>' : '') +
            ((auth.isCmd || auth.isRakesh) ? '<button type="button" class="smyk660-btn" onclick="window.toggleMeghnaBackupLockV660()">🔑 ' + (auth.handoverActive ? 'Revoke Meghna Backup' : 'Grant Meghna Today Handover') + '</button>' : '') +
          '</div>' +
        '</div>' +
        '<div class="smyk660-table-wrap"><table class="smyk660-table"><thead><tr><th>SMYK ID</th><th>Employee Name</th><th>Role &amp; Type</th><th>Home Branch &amp; Pool</th><th>Shift &amp; Hours</th>' + (auth.canViewCompanyPayroll ? '<th>Monthly Base</th>' : '') + '<th>Status</th>' + (auth.canWriteHr ? '<th>Edit</th>' : '') + '</tr></thead><tbody>' +
        staff.map(function (s) {
          return '<tr>' +
            '<td><code>' + esc(s.empCode) + '</code></td>' +
            '<td><strong>' + esc(s.fullName) + '</strong>' + (s.email ? '<div style="font-size:11px;color:#6e6e73;">' + esc(s.email) + '</div>' : '') + '</td>' +
            '<td>' + esc(s.role) + '<div style="font-size:11px;color:#6e6e73;">' + esc(s.employmentType) + '</div></td>' +
            '<td>' + esc(s.homeBranch) + '<div style="font-size:11px;color:#0071e3;">' + esc(s.payrollPool) + '</div></td>' +
            '<td>' + esc(s.shiftTiming) + ' (' + s.dailyHours + 'h)</td>' +
            (auth.canViewCompanyPayroll ? '<td style="font-weight:650;">' + (s.monthlyBaseRs > 0 ? fmtRs(s.monthlyBaseRs) : '<span style="color:#b06000;">Rate Pending</span>') + '</td>' : '') +
            '<td><span class="smyk660-pill ' + (s.status === 'Active' ? 'green' : 'amber') + '">' + esc(s.status) + '</span></td>' +
            (auth.canWriteHr ? '<td><button type="button" class="smyk660-btn sm" onclick="window.promptSaveStaffMasterV660(\'' + esc(s.staffUid) + '\',\'' + esc(s.empCode) + '\',\'' + esc(s.fullName).replace(/'/g, '') + '\',\'' + esc(s.role).replace(/'/g, '') + '\',\'' + esc(s.homeBranch).replace(/'/g, '') + '\',' + Number(s.monthlyBaseRs || 0) + ')">Edit</button></td>' : '') +
          '</tr>';
        }).join('') +
        '</tbody></table></div>';
    }

    stg.innerHTML =
      '<div class="smyk660-page-card">' +
        '<div class="smyk660-page-hdr">' +
          '<div><h2 class="smyk660-page-title">🪪 HR — Staff, Attendance &amp; People OS</h2><div class="smyk660-page-sub">' + esc(auth.writeLockReason || '') + '</div></div>' +
          '<div style="display:flex;gap:8px;">' +
            '<button type="button" class="smyk660-btn" onclick="window.openSamyakErpPageV660(\'PAYROLL\')">💰 Payroll →</button>' +
            '<button type="button" class="smyk660-btn" onclick="window.openSamyakErpPageV660(\'HIRING\')">💼 Hiring →</button>' +
            '<button type="button" class="smyk660-btn" onclick="if(window.goSamyakHomeV510)window.goSamyakHomeV510()">← Dashboard</button>' +
          '</div>' +
        '</div>' +
        seg +
        body +
      '</div>';
  }

  // ==========================================================================
  // 8. MODULE E: COMPLETE `PAYROLL` FULL-PAGE WORKSPACE (Samyak Main vs NCR Pool + Payslip + NEFT)
  // ==========================================================================
  function loadPayrollWorkspaceV660() {
    rpcV660('getPayrollCompleteWorkspaceV660', [getCredsV660(), {
      monthTag: E660.payMonth,
      payrollPool: E660.payPool,
      query: E660.payQuery
    }], function (res) {
      E660.payData = res;
      renderPayrollFullPageV660();
    });
  }

  window.setPayrollFilterV660 = function (k, v) {
    if (k === 'month') E660.payMonth = v;
    if (k === 'pool') E660.payPool = v;
    if (k === 'q') E660.payQuery = v;
    E660.payslipRow = null;
    if (E660._payDeb) clearTimeout(E660._payDeb);
    E660._payDeb = setTimeout(loadPayrollWorkspaceV660, k === 'q' ? 180 : 15);
  };

  window.promptEditPayrollRowV660 = function (payUid, nm, curBase, curInc, curAdv) {
    var bs = window.prompt('Monthly Base Salary (₹) for ' + nm + ':', String(curBase || 0));
    if (bs === null) return;
    var inc = window.prompt('Performance Incentive / Extra Batch Pay (₹):', String(curInc || 0));
    if (inc === null) return;
    var adv = window.prompt('Salary Advance / Loan Deduction (₹):', String(curAdv || 0));
    if (adv === null) return;
    rpcV660('savePayrollAdjustmentOrApprovalV660', [getCredsV660(), {
      operation: 'UPDATE_ROW', payUid: payUid, baseSalaryRs: Number(bs || 0), incentiveRs: Number(inc || 0), advanceDedRs: Number(adv || 0)
    }], function (res) {
      toastV660((res && res.message) || 'Payroll row recalculated!');
      loadPayrollWorkspaceV660();
    });
  };

  window.approvePayrollStageV660 = function (payUid, nextStage, isBulk) {
    var payload = isBulk
      ? { operation: 'APPROVE_STAGE', bulkMonthTag: E660.payMonth, payrollPool: E660.payPool, nextStage: nextStage }
      : { operation: 'APPROVE_STAGE', payUid: payUid, nextStage: nextStage };
    rpcV660('savePayrollAdjustmentOrApprovalV660', [getCredsV660(), payload], function (res) {
      toastV660((res && res.message) || 'Payroll stage updated!');
      loadPayrollWorkspaceV660();
    });
  };

  window.exportPayrollNeftCsvV660 = function () {
    var rows = (E660.payData && E660.payData.rows) || [];
    if (!rows.length) return;
    var lines = ['EmpCode,EmployeeName,Role,Branch,PayrollPool,Month,PresentDays,PaidOffs,LatePenalty,PayableDays,BaseSalary,GrossPayable,Deductions,NetBankPayable,ApprovalStage'];
    rows.forEach(function (r) {
      lines.push([
        r.empCode, '"' + String(r.fullName).replace(/"/g, '""') + '"', '"' + String(r.role).replace(/"/g, '""') + '"',
        '"' + String(r.branch).replace(/"/g, '""') + '"', r.payrollPool, r.monthTag, r.presentDays, r.paidOffs,
        r.latePenaltyDays, r.payableDays, r.baseSalaryRs, r.grossPayableRs, (r.advanceDedRs + r.pfEsiDedRs), r.netPayableRs, r.approvalStage
      ].join(','));
    });
    var blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'Samyak_NEFT_Payroll_' + E660.payMonth + '_' + E660.payPool.replace(/\s+/g, '_') + '.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  window.openInlinePayslipV660 = function (idx) {
    var rows = (E660.payData && E660.payData.rows) || [];
    E660.payslipRow = rows[idx] || null;
    renderPayrollFullPageV660();
  };

  function renderPayrollFullPageV660() {
    var stg = document.getElementById('smyk660UnifiedPageStage');
    if (!stg || E660.activeModule !== 'PAYROLL') return;
    var d = E660.payData;
    if (!d) {
      stg.innerHTML = '<div class="smyk660-page-card"><div style="padding:36px;text-align:center;color:#6e6e73;">Loading Verified Payroll Sheet...</div></div>';
      return;
    }
    var auth = d.authority || {};
    var ps = d.poolSummary || {};
    var rows = d.rows || [];

    if (E660.payslipRow) {
      var r = E660.payslipRow;
      stg.innerHTML =
        '<div class="smyk660-page-card" style="max-width:780px;margin:0 auto;">' +
          '<div class="smyk660-page-hdr">' +
            '<div><h2 class="smyk660-page-title">🧾 Official Monthly Payslip — ' + esc(r.monthTag) + '</h2><div class="smyk660-page-sub">Samyak IT Solutions Pvt. Ltd. · ' + esc(r.payrollPool) + ' Pool</div></div>' +
            '<div style="display:flex;gap:8px;"><button type="button" class="smyk660-btn primary" onclick="window.print()">🖨️ Print / Save PDF</button><button type="button" class="smyk660-btn" onclick="window.openInlinePayslipV660(-1)">← Back to Payroll Sheet</button></div>' +
          '</div>' +
          '<div class="smyk660-kpi-grid">' +
            '<div class="smyk660-kpi"><div class="smyk660-kpi-lbl">Employee</div><div class="smyk660-kpi-val" style="font-size:17px;">' + esc(r.fullName) + '</div><div class="smyk660-kpi-sub">' + esc(r.empCode) + ' · ' + esc(r.role) + '</div></div>' +
            '<div class="smyk660-kpi"><div class="smyk660-kpi-lbl">Center</div><div class="smyk660-kpi-val" style="font-size:15px;">' + esc(r.branch) + '</div><div class="smyk660-kpi-sub">Stage: ' + esc(r.approvalStage) + '</div></div>' +
            '<div class="smyk660-kpi"><div class="smyk660-kpi-lbl">Payable Days</div><div class="smyk660-kpi-val">' + r.payableDays + ' / ' + r.monthDays + '</div><div class="smyk660-kpi-sub">' + r.presentDays + 'P + ' + r.paidOffs + ' Off - ' + r.latePenaltyDays + ' LatePen</div></div>' +
            '<div class="smyk660-kpi"><div class="smyk660-kpi-lbl">Net Bank Payable</div><div class="smyk660-kpi-val" style="color:#137333;">' + fmtRs(r.netPayableRs) + '</div><div class="smyk660-kpi-sub">Base: ' + fmtRs(r.baseSalaryRs) + '</div></div>' +
          '</div>' +
          '<table class="smyk660-table"><thead><tr><th>Component</th><th>Amount (₹)</th></tr></thead><tbody>' +
            '<tr><td>Earned Base Pay (' + r.payableDays + ' of ' + r.monthDays + ' days)</td><td><strong>' + fmtRs(r.earnedBaseRs) + '</strong></td></tr>' +
            '<tr><td>Conveyance / Petrol Allowance</td><td>' + fmtRs(r.petrolRs) + '</td></tr>' +
            '<tr><td>Performance Incentive / Extra Slot Pay</td><td>' + fmtRs(r.incentiveRs) + '</td></tr>' +
            '<tr><td>Salary Advance / PF-ESI Deductions</td><td style="color:#c5221f;">-' + fmtRs(r.advanceDedRs + r.pfEsiDedRs) + '</td></tr>' +
            '<tr style="background:#f0fdf4;"><td style="font-weight:700;">Net Payable Disbursable</td><td style="font-weight:800;font-size:16px;color:#137333;">' + fmtRs(r.netPayableRs) + '</td></tr>' +
          '</tbody></table>' +
        '</div>';
      return;
    }

    stg.innerHTML =
      '<div class="smyk660-page-card">' +
        '<div class="smyk660-page-hdr">' +
          '<div>' +
            '<h2 class="smyk660-page-title">💰 Payroll — Monthly Salary, Pool Isolation &amp; Disbursement</h2>' +
            '<div class="smyk660-page-sub">' + (d.selfPayslipOnly ? 'Personal Payslip View (Company payroll is confidential to HR, Accounts &amp; CMD)' : 'Verified Samyak Formula: Paid Offs = MIN(Sundays, INT(Present/4.5)) · 5 Lates = 1 Absent · Samyak Main vs NCR Partner Isolated') + '</div>' +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            (!d.selfPayslipOnly ? '<button type="button" class="smyk660-btn" onclick="window.exportPayrollNeftCsvV660()">⬇ Export Bank NEFT CSV</button>' : '') +
            (auth.isCmd ? '<button type="button" class="smyk660-btn emerald" onclick="window.approvePayrollStageV660(\'\',\'CMD_APPROVED\',true)">👑 CMD Bulk Approve ' + esc(E660.payPool) + '</button>' : '') +
            '<button type="button" class="smyk660-btn" onclick="window.openSamyakErpPageV660(\'HR\',\'ATTENDANCE\')">📅 Attendance →</button>' +
            '<button type="button" class="smyk660-btn" onclick="if(window.goSamyakHomeV510)window.goSamyakHomeV510()">← Dashboard</button>' +
          '</div>' +
        '</div>' +

        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">' +
          '<div class="smyk660-seg-bar" style="margin-bottom:0;">' +
            '<button type="button" class="smyk660-seg-btn' + (E660.payMonth === 'Nov-26' ? ' active' : '') + '" onclick="window.setPayrollFilterV660(\'month\',\'Nov-26\')">Nov-26 Final Sheet</button>' +
            '<button type="button" class="smyk660-seg-btn' + (E660.payMonth === 'Dec-26' ? ' active' : '') + '" onclick="window.setPayrollFilterV660(\'month\',\'Dec-26\')">Dec-26 Live MTD</button>' +
          '</div>' +
          (!d.selfPayslipOnly ? (
            '<div class="smyk660-seg-bar" style="margin-bottom:0;">' +
              '<button type="button" class="smyk660-seg-btn' + (E660.payPool === 'Samyak Main' ? ' active' : '') + '" onclick="window.setPayrollFilterV660(\'pool\',\'Samyak Main\')">🏢 Samyak Main (' + (ps.samyakMainCount || 0) + ' · ' + fmtLakh(ps.samyakMainNetRs) + ')</button>' +
              '<button type="button" class="smyk660-seg-btn' + (E660.payPool === 'NCR Partner' ? ' active' : '') + '" onclick="window.setPayrollFilterV660(\'pool\',\'NCR Partner\')">🏙️ NCR Partner Pool (' + (ps.ncrPartnerCount || 0) + ' · ' + fmtLakh(ps.ncrPartnerNetRs) + ')</button>' +
              '<button type="button" class="smyk660-seg-btn' + (E660.payPool === 'ALL' ? ' active' : '') + '" onclick="window.setPayrollFilterV660(\'pool\',\'ALL\')">All Pools</button>' +
            '</div>'
          ) : '') +
        '</div>' +

        (!d.selfPayslipOnly ? (
          '<div class="smyk660-kpi-grid">' +
            '<div class="smyk660-kpi"><div class="smyk660-kpi-lbl">Samyak Main Net Disbursable</div><div class="smyk660-kpi-val" style="color:#137333;">' + fmtRs(ps.samyakMainNetRs) + '</div><div class="smyk660-kpi-sub">' + (ps.samyakMainCount || 0) + ' core employees</div></div>' +
            '<div class="smyk660-kpi"><div class="smyk660-kpi-lbl">NCR Partner Pool (Isolated)</div><div class="smyk660-kpi-val">' + fmtRs(ps.ncrPartnerNetRs) + '</div><div class="smyk660-kpi-sub">Dwarka · GGN · Dehradun (' + (ps.ncrPartnerCount || 0) + ')</div></div>' +
            '<div class="smyk660-kpi"><div class="smyk660-kpi-lbl">CMD Approved Rows</div><div class="smyk660-kpi-val" style="color:#0071e3;">' + (ps.cmdApprovedCount || 0) + ' / ' + rows.length + '</div><div class="smyk660-kpi-sub">Maker-Checker verified</div></div>' +
            '<div class="smyk660-kpi"><div class="smyk660-kpi-lbl">Rate Pending Alerts</div><div class="smyk660-kpi-val" style="color:' + ((ps.rateMissingCount || 0) > 0 ? '#b06000' : '#137333') + ';">' + (ps.rateMissingCount || 0) + '</div><div class="smyk660-kpi-sub">Needs HR Base Rate entry</div></div>' +
          '</div>' +
          '<div style="margin-bottom:12px;"><input type="search" class="smyk660-input" style="min-width:300px;" value="' + esc(E660.payQuery) + '" oninput="window.setPayrollFilterV660(\'q\',this.value)" placeholder="Filter employee, SMYK ID, role, branch or stage..." /></div>'
        ) : '') +

                '<div class="smyk660-journey-card" style="padding:12px 16px;margin-bottom:14px;">' +
          '<div style="font-size:12px;font-weight:700;color:#475569;margin-bottom:8px;">🚀 Monthly Payroll Maker-Checker Journey (' + esc(E660.payMonth) + ' · ' + esc(E660.payPool) + ')</div>' +
          '<div class="smyk660-pizza-nodes" style="grid-template-columns:repeat(5,minmax(110px,1fr));">' +
            '<div class="smyk660-pizza-node done"><div class="smyk660-pizza-circle">📍<span class="smyk660-pizza-chk">✓</span></div><div class="smyk660-pizza-lbl">1. Attendance Synced</div><div class="smyk660-pizza-sub">100m GPS &amp; Slots</div></div>' +
            '<div class="smyk660-pizza-node done"><div class="smyk660-pizza-circle">🧮<span class="smyk660-pizza-chk">✓</span></div><div class="smyk660-pizza-lbl">2. Policy Math</div><div class="smyk660-pizza-sub">5 Lates=1A · Paid Offs</div></div>' +
            '<div class="smyk660-pizza-node done"><div class="smyk660-pizza-circle">🪪<span class="smyk660-pizza-chk">✓</span></div><div class="smyk660-pizza-lbl">3. HR Verified</div><div class="smyk660-pizza-sub">Rakesh (SMYK00288)</div></div>' +
            '<div class="smyk660-pizza-node active"><div class="smyk660-pizza-circle">🏦</div><div class="smyk660-pizza-lbl">4. Accounts Check</div><div class="smyk660-pizza-sub">Pool &amp; Advance Recon</div></div>' +
            '<div class="smyk660-pizza-node ' + ((ps.cmdApprovedCount || 0) > 0 ? 'done' : 'upcoming') + '"><div class="smyk660-pizza-circle">👑</div><div class="smyk660-pizza-lbl">5. CMD Release</div><div class="smyk660-pizza-sub">' + (ps.cmdApprovedCount || 0) + ' Approved · NEFT</div></div>' +
          '</div>' +
        '</div>' +
'<div class="smyk660-table-wrap"><table class="smyk660-table"><thead><tr><th>Emp ID</th><th>Employee &amp; Branch</th><th>P + Off - LatePen</th><th>Payable Days</th><th>Base Salary</th><th>Incentive / Allow</th><th>Deductions</th><th>Net Payable</th><th>Stage</th><th>Actions</th></tr></thead><tbody>' +
        (rows.length ? rows.map(function (r, idx) {
          var stCls = r.approvalStage === 'CMD_APPROVED' || r.approvalStage === 'DISBURSED' ? 'green' : (r.approvalStage === 'RATE_MISSING' ? 'amber' : 'blue');
          return '<tr>' +
            '<td><code>' + esc(r.empCode) + '</code></td>' +
            '<td><strong>' + esc(r.fullName) + '</strong><div style="font-size:11px;color:#6e6e73;">' + esc(r.role) + ' · ' + esc(r.branch) + '</div></td>' +
            '<td>' + r.presentDays + 'P + ' + r.paidOffs + 'O' + (r.latePenaltyDays > 0 ? ' - ' + r.latePenaltyDays + 'L' : '') + '</td>' +
            '<td><strong>' + r.payableDays + '</strong>/' + r.monthDays + '</td>' +
            '<td>' + (r.baseSalaryRs > 0 ? fmtRs(r.baseSalaryRs) : '<span class="smyk660-pill amber">Set Rate</span>') + '</td>' +
            '<td>' + fmtRs(r.petrolRs + r.incentiveRs) + '</td>' +
            '<td style="color:#c5221f;">' + ((r.advanceDedRs + r.pfEsiDedRs) > 0 ? '-' + fmtRs(r.advanceDedRs + r.pfEsiDedRs) : '₹0') + '</td>' +
            '<td style="font-weight:750;color:#137333;">' + fmtRs(r.netPayableRs) + '</td>' +
            '<td><span class="smyk660-pill ' + stCls + '">' + esc(r.approvalStage) + '</span></td>' +
            '<td><div style="display:flex;gap:5px;">' +
              '<button type="button" class="smyk660-btn sm" onclick="window.openInlinePayslipV660(' + idx + ')">Payslip</button>' +
              (auth.canWriteHr ? '<button type="button" class="smyk660-btn sm" onclick="window.promptEditPayrollRowV660(\'' + esc(r.payUid) + '\',\'' + esc(r.fullName).replace(/'/g, '') + '\',' + r.baseSalaryRs + ',' + r.incentiveRs + ',' + r.advanceDedRs + ')">Edit</button>' : '') +
              (auth.isCmd && r.approvalStage !== 'CMD_APPROVED' ? '<button type="button" class="smyk660-btn sm emerald" onclick="window.approvePayrollStageV660(\'' + esc(r.payUid) + '\',\'CMD_APPROVED\',false)">Approve</button>' : '') +
            '</div></td>' +
          '</tr>';
        }).join('') : '<tr><td colspan="10" style="padding:24px;text-align:center;color:#6e6e73;">No payroll records matched.</td></tr>') +
        '</tbody></table></div>' +
      '</div>';
  }

  // ==========================================================================
  // 9. MODULE F: COMPLETE `HIRING` FULL-PAGE WORKSPACE (72h ATS + 120 Bench)
  // ==========================================================================
  function loadHiringWorkspaceV660() {
    rpcV660('getHiringCompleteWorkspaceV660', [getCredsV660()], function (res) {
      E660.hiringData = res;
      renderHiringFullPageV660();
    });
  }

  window.submitHiringReqPageV660 = function () {
    var role = (document.getElementById('s660HrRole') || {}).value || '';
    var br = (document.getElementById('s660HrBr') || {}).value || '';
    var tp = (document.getElementById('s660HrType') || {}).value || 'Full-Time Salaried';
    var sl = (document.getElementById('s660HrSlot') || {}).value || '09:30 AM - 07:30 PM';
    rpcV660('saveHiringPipelineActionV660', [getCredsV660(), {
      operation: 'CREATE_REQ', courseOrRole: role, branch: br, hiringType: tp, shiftSlot: sl, urgency: 'High (72h SLA)'
    }], function (res) {
      toastV660((res && res.message) || 'Requisition logged!');
      E660.hiringTab = 'REQS';
      loadHiringWorkspaceV660();
    });
  };

  window.advanceHiringStageV660 = function (reqId, st) {
    rpcV660('saveHiringPipelineActionV660', [getCredsV660(), { operation: 'UPDATE_STAGE', reqId: reqId, status: st }], function (res) {
      toastV660((res && res.message) || 'Stage updated!');
      loadHiringWorkspaceV660();
    });
  };

  function renderHiringFullPageV660() {
    var stg = document.getElementById('smyk660UnifiedPageStage');
    if (!stg || E660.activeModule !== 'HIRING') return;
    var d = E660.hiringData || {};
    var k = d.kpis || {};
    var reqs = d.requisitions || [];
    var bench = d.candidateBench || [];

    var seg =
      '<div class="smyk660-seg-bar">' +
        '<button type="button" class="smyk660-seg-btn' + (E660.hiringTab === 'REQS' ? ' active' : '') + '" onclick="window.__setHiringTabV660(\'REQS\')">🎯 Active 72h Requisitions (' + reqs.length + ')</button>' +
        (d.canManagePipeline ? '<button type="button" class="smyk660-seg-btn' + (E660.hiringTab === 'BENCH' ? ' active' : '') + '" onclick="window.__setHiringTabV660(\'BENCH\')">👩‍🏫 Pre-Screened Candidate Bench (' + bench.length + ')</button>' : '') +
        '<button type="button" class="smyk660-seg-btn' + (E660.hiringTab === 'NEW_REQ' ? ' active' : '') + '" onclick="window.__setHiringTabV660(\'NEW_REQ\')">＋ Raise Center Requisition</button>' +
      '</div>';

    var body = '';
    if (E660.hiringTab === 'NEW_REQ') {
      body =
        '<div style="background:#fbfbfd;border:1px solid rgba(0,0,0,0.07);border-radius:16px;padding:18px;max-width:740px;">' +
          '<div style="font-size:15px;font-weight:700;margin-bottom:12px;">＋ Raise 72-Hour Faculty / Staff Hiring Requisition</div>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;">' +
            '<input id="s660HrRole" class="smyk660-input" placeholder="Subject / Role Needed (e.g. Python & Data Analytics Trainer) *" />' +
            '<input id="s660HrBr" class="smyk660-input" value="RJ - Jaipur - Vaishali Nagar" placeholder="Center Name *" />' +
            '<select id="s660HrType" class="smyk660-select"><option>Full-Time Salaried</option><option>Part-Time Multi-Slot</option><option>Visiting Batch (<=1/3 Fee Cap)</option></select>' +
            '<input id="s660HrSlot" class="smyk660-input" value="10:00 AM - 06:00 PM" placeholder="Preferred Batch / Shift Slot" />' +
          '</div>' +
          '<button type="button" class="smyk660-btn primary" onclick="window.submitHiringReqPageV660()">Submit 72h Hiring Requisition →</button>' +
        '</div>';
    } else if (E660.hiringTab === 'BENCH') {
      body =
        '<div class="smyk660-table-wrap"><table class="smyk660-table"><thead><tr><th>Candidate ID</th><th>Candidate Name</th><th>Subject / Role</th><th>Preferred City / Branch</th><th>Experience</th><th>Stage</th></tr></thead><tbody>' +
        bench.map(function (c) {
          return '<tr><td><code>' + esc(c.candId) + '</code></td><td><strong>' + esc(c.name) + '</strong><div style="font-size:11px;color:#6e6e73;">' + esc(c.phoneMasked) + '</div></td><td>' + esc(c.roleOrSubject) + '</td><td>' + esc(c.branchOrCity) + '</td><td>' + esc(c.experience || 'Verified') + '</td><td><span class="smyk660-pill green">' + esc(c.stage) + '</span></td></tr>';
        }).join('') +
        '</tbody></table></div>';
    } else {
      body =
        '<div class="smyk660-table-wrap"><table class="smyk660-table"><thead><tr><th>Req ID</th><th>Center</th><th>Role / Course Subject</th><th>Type &amp; Slot</th><th>Urgency</th><th>Status</th>' + (d.canManagePipeline ? '<th>Update Stage</th>' : '') + '</tr></thead><tbody>' +
        reqs.map(function (r) {
          return '<tr><td><code>' + esc(r.reqId) + '</code></td><td><strong>' + esc(r.branch) + '</strong></td><td>' + esc(r.courseOrRole) + '</td><td>' + esc(r.hiringType) + ' · ' + esc(r.shiftSlot) + '</td><td><span class="smyk660-pill amber">' + esc(r.urgency) + '</span></td><td><span class="smyk660-pill blue">' + esc(r.status) + '</span></td>' +
            (d.canManagePipeline ? '<td><select class="smyk660-select" style="height:30px;font-size:12px;" onchange="if(this.value)window.advanceHiringStageV660(\'' + esc(r.reqId) + '\',this.value)"><option value="">Move...</option><option>Demo Scheduled</option><option>Selected / Offer</option><option>Joined — Send Onboarding</option><option>Closed</option></select></td>' : '') +
          '</tr>';
        }).join('') +
        '</tbody></table></div>';
    }

    stg.innerHTML =
      '<div class="smyk660-page-card">' +
        '<div class="smyk660-page-hdr">' +
          '<div><h2 class="smyk660-page-title">💼 Hiring — 72h Requisitions &amp; Talent Bench</h2><div class="smyk660-page-sub">Overseen by Girish Goyal &amp; HR Desk · ' + (k.readyBenchCandidates || 120) + ' pre-screened trainers &amp; counselors ready</div></div>' +
          '<div style="display:flex;gap:8px;"><a href="/?form=hiring" target="_blank" class="smyk660-btn" style="text-decoration:none;">↗ Public Candidate Link</a><button type="button" class="smyk660-btn" onclick="if(window.goSamyakHomeV510)window.goSamyakHomeV510()">← Dashboard</button></div>' +
        '</div>' +
        seg +
        body +
      '</div>';
  }
  window.__setHiringTabV660 = function (t) { E660.hiringTab = t; renderHiringFullPageV660(); };

  // ==========================================================================
  // 10. CMD & SUB-ADMINS BENCHMARK ANALYTICS (% Achieved, % From Benchmark, ₹ Left Abs vs Pro-Rata)
  // ==========================================================================
  function mountExecutiveBenchmarkAnalyticsV660() {
    var hero = document.getElementById('smyk510ExecSalesHero');
    if (!hero || hero.style.display === 'none') return;
    var pillar = (document.body && document.body.getAttribute('data-smyk-pillar')) || 'DASHBOARD';
    if (pillar !== 'DASHBOARD') return;
    var u = getUserV660();
    if (!u || !u.email) return;

    if (!E660.bmkCache && !E660._bmkLoading) {
      E660._bmkLoading = true;
      rpcV660('fetchPerformanceHomeFastV7', [getCredsV660(), { period: 'currentMonth' }], function (res) {
        E660._bmkLoading = false;
        var pf = res && res.perf;
        var boSplit = pf && pf.executiveSalesSplit && pf.executiveSalesSplit.periods && pf.executiveSalesSplit.periods.currentMonth && pf.executiveSalesSplit.periods.currentMonth.brandOwned;
        if (pf && pf.canSeeBenchmarkAnalytics && boSplit) {
          E660.bmkCache = {
            canSeeBenchmarkAnalytics: true,
            brandOwned: {
              totalRevenueRs: boSplit.revenueRs,
              totalBenchmarkRs: boSplit.monthlyBenchmarkRs,
              totalProRataBenchmarkRs: boSplit.proRataBenchmarkRs,
              pctAchievedAbs: boSplit.pctAchievedAbs,
              pctAchievedProRata: boSplit.pctAchievedProRata,
              pctFromBenchmarkAbs: boSplit.pctFromBenchmarkAbs,
              pctFromBenchmarkProRata: boSplit.pctFromBenchmarkProRata,
              amountLeftAbsRs: boSplit.amountLeftAbsRs,
              amountLeftProRataRs: boSplit.amountLeftProRataRs,
              surplusProRataRs: boSplit.surplusProRataRs,
              allCentersBenchmarkTable: boSplit.allCentersBenchmarkTable || []
            },
            period: { elapsedDays: new Date(Date.now() + 19800000).getUTCDate(), daysInMonth: 31 }
          };
          renderBenchmarkAnalyticsCardV660(hero);
        }
      }, function () { E660._bmkLoading = false; });
      return;
    }
    if (E660.bmkCache) renderBenchmarkAnalyticsCardV660(hero);
  }

  window.toggleBenchmarkCentersTableV660 = function () {
    E660.bmkExpanded = !E660.bmkExpanded;
    var hero = document.getElementById('smyk510ExecSalesHero');
    if (hero) renderBenchmarkAnalyticsCardV660(hero);
  };

  function renderBenchmarkAnalyticsCardV660(hero) {
    var d = E660.bmkCache;
    if (!d || !d.canSeeBenchmarkAnalytics || !d.brandOwned) return;
    var bo = d.brandOwned;
    var rows = bo.allCentersBenchmarkTable || [];

    var host = document.getElementById('smyk660BenchmarkAnalyticsPanel');
    if (!host) {
      host = document.createElement('div');
      host.id = 'smyk660BenchmarkAnalyticsPanel';
      hero.appendChild(host);
    }

    var sig = String(bo.totalRevenueRs) + '|' + String(E660.bmkExpanded) + '|' + String(E660.bmkFilter);
    if (host.getAttribute('data-sig') === sig) return;
    host.setAttribute('data-sig', sig);

    var filtered = rows.filter(function (r) {
      if (!E660.bmkFilter) return true;
      return r.branch.toLowerCase().indexOf(E660.bmkFilter.toLowerCase()) !== -1;
    });

    var fmtVar = function (v) {
      var n = Number(v || 0);
      return (n >= 0 ? '+' : '') + n.toFixed(1) + '%';
    };

    host.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">' +
        '<div>' +
          '<div style="font-size:15.5px;font-weight:750;color:#1d1d1f;">🎯 Benchmark Achievement &amp; Shortfall Tracker (CMD &amp; Sub-Admins)</div>' +
          '<div style="font-size:12.2px;color:#6e6e73;">Day ' + esc((d.period && d.period.elapsedDays) || 6) + ' of ' + esc((d.period && d.period.daysInMonth) || 31) + ' · Full-Month Benchmark vs As-of-Today Pro-Rata Target across ' + rows.length + ' Brand-Owned Centers</div>' +
        '</div>' +
        '<button type="button" class="smyk660-btn sm primary" onclick="window.toggleBenchmarkCentersTableV660()">' + (E660.bmkExpanded ? '▾ Hide Center-Wise Table' : '▸ View All ' + rows.length + ' Centers Breakdown') + '</button>' +
      '</div>' +

      '<div class="smyk660-kpi-grid" style="margin-bottom:' + (E660.bmkExpanded ? '14px' : '0') + ';">' +
        '<div class="smyk660-kpi" style="background:#ffffff;">' +
          '<div class="smyk660-kpi-lbl">% Achieved of Benchmark</div>' +
          '<div class="smyk660-kpi-val" style="color:#0071e3;">' + bo.pctAchievedProRata + '% <span style="font-size:13px;font-weight:600;color:#6e6e73;">Pro-Rata</span></div>' +
          '<div class="smyk660-kpi-sub">Absolute Full-Month Achieved: <strong>' + bo.pctAchievedAbs + '%</strong> (' + fmtLakh(bo.totalRevenueRs) + ' / ' + fmtLakh(bo.totalBenchmarkRs) + ')</div>' +
        '</div>' +
        '<div class="smyk660-kpi" style="background:#ffffff;">' +
          '<div class="smyk660-kpi-lbl">% Variance From Benchmark</div>' +
          '<div class="smyk660-kpi-val" style="color:' + (bo.pctFromBenchmarkProRata >= 0 ? '#137333' : '#c5221f') + ';">' + fmtVar(bo.pctFromBenchmarkProRata) + ' <span style="font-size:13px;font-weight:600;color:#6e6e73;">vs Pro-Rata</span></div>' +
          '<div class="smyk660-kpi-sub">vs Full-Month Benchmark: <strong>' + fmtVar(bo.pctFromBenchmarkAbs) + '</strong></div>' +
        '</div>' +
        '<div class="smyk660-kpi" style="background:#ffffff;">' +
          '<div class="smyk660-kpi-lbl">Amount Left (Pro-Rata Today)</div>' +
          '<div class="smyk660-kpi-val" style="color:' + (bo.amountLeftProRataRs === 0 ? '#137333' : '#b06000') + ';">' + (bo.amountLeftProRataRs === 0 ? '✓ Met (+' + fmtLakh(bo.surplusProRataRs) + ')' : fmtLakh(bo.amountLeftProRataRs)) + '</div>' +
          '<div class="smyk660-kpi-sub">Pro-Rata Target Today: <strong>' + fmtLakh(bo.totalProRataBenchmarkRs) + '</strong></div>' +
        '</div>' +
        '<div class="smyk660-kpi" style="background:#ffffff;">' +
          '<div class="smyk660-kpi-lbl">Amount Left (Absolute Month)</div>' +
          '<div class="smyk660-kpi-val" style="color:#1d1d1f;">' + fmtLakh(bo.amountLeftAbsRs) + '</div>' +
          '<div class="smyk660-kpi-sub">Remaining to hit ' + fmtLakh(bo.totalBenchmarkRs) + ' monthly target</div>' +
        '</div>' +
      '</div>' +

      (E660.bmkExpanded ? (
        '<div>' +
          '<div style="margin-bottom:8px;"><input type="search" class="smyk660-input" style="min-width:250px;" value="' + esc(E660.bmkFilter) + '" oninput="window.__filterBmkV660(this.value)" placeholder="Filter Brand-Owned Center..." /></div>' +
          '<div class="smyk660-table-wrap" style="max-height:420px;"><table class="smyk660-table">' +
            '<thead><tr><th>Brand-Owned Center</th><th>MTD Collected</th><th>Benchmark (Full / Pro-Rata)</th><th>% Achieved (Abs | Pro-Rata)</th><th>% From Benchmark</th><th>₹ Left (Absolute vs Pro-Rata)</th></tr></thead>' +
            '<tbody>' +
              filtered.map(function (r) {
                var aheadPro = r.pctAchievedProRata >= 100;
                return '<tr>' +
                  '<td><strong>' + esc(r.branch) + '</strong></td>' +
                  '<td style="font-weight:700;">' + fmtRs(r.revenueRs) + '</td>' +
                  '<td>' + fmtRs(r.monthlyBenchmarkRs) + ' <span style="color:#6e6e73;">/ ' + fmtRs(r.proRataBenchmarkRs) + '</span></td>' +
                  '<td><strong>' + r.pctAchievedAbs + '%</strong> <span style="color:#6e6e73;">|</span> <span class="smyk660-pill ' + (aheadPro ? 'green' : 'amber') + '">' + r.pctAchievedProRata + '% Pro</span></td>' +
                  '<td style="font-weight:650;color:' + (r.pctFromBenchmarkProRata >= 0 ? '#137333' : '#c5221f') + ';">' + fmtVar(r.pctFromBenchmarkAbs) + ' Abs · ' + fmtVar(r.pctFromBenchmarkProRata) + ' Pro</td>' +
                  '<td><strong>' + fmtRs(r.amountLeftAbsRs) + '</strong> Abs &nbsp;vs&nbsp; <strong style="color:' + (r.amountLeftProRataRs === 0 ? '#137333' : '#b06000') + ';">' + (r.amountLeftProRataRs === 0 ? '✓ ₹0 Left' : fmtRs(r.amountLeftProRataRs) + ' Pro') + '</strong></td>' +
                '</tr>';
              }).join('') +
            '</tbody>' +
          '</table></div>' +
        '</div>'
      ) : '');
  }

  window.__filterBmkV660 = function (v) {
    E660.bmkFilter = v;
    var hero = document.getElementById('smyk510ExecSalesHero');
    if (hero) renderBenchmarkAnalyticsCardV660(hero);
  };

  // ==========================================================================
  // 11. BOOT & CONTINUOUS APPLE POLISH GUARD
  // ==========================================================================

  // ==========================================================================
  // 12. FRANCHISE DAY-1 TO GRAND INAUGURATION 7-STAGE PICTORIAL JOURNEY
  // ==========================================================================
  E660.franJourneyData = null;
  E660.franDealId = '';
  E660.franActiveStation = 0;

  window.mountFranchisePictorialJourneyV660 = function (optDealId) {
    var host = document.getElementById('smyk660FranchisePictorialHost');
    if (!host) return;
    if (optDealId !== undefined) E660.franDealId = optDealId;
    if (E660.franJourneyData && optDealId === undefined) {
      renderFranchisePictorialDomV660(host);
      return;
    }
    host.innerHTML = '<div class="smyk660-journey-card" style="text-align:center;color:#6e6e73;padding:20px;">Loading Franchise Day-1 to Inauguration Pictorial Journey...</div>';
    rpcV660('getFranchisePictorialJourneyV660', [getCredsV660(), { dealId: E660.franDealId }], function (res) {
      E660.franJourneyData = res;
      E660.franActiveStation = 0;
      var h2 = document.getElementById('smyk660FranchisePictorialHost');
      if (h2) renderFranchisePictorialDomV660(h2);
    });
  };

  window.selectFranchiseStationV660 = function (stNo) {
    E660.franActiveStation = Number(stNo || 1);
    var host = document.getElementById('smyk660FranchisePictorialHost');
    if (host) renderFranchisePictorialDomV660(host);
  };

  function renderFranchisePictorialDomV660(host) {
    var d = E660.franJourneyData;
    if (!d || !d.selectedDeal) { host.innerHTML = ''; return; }
    var dl = d.selectedDeal;
    var deals = d.dealsSummary || [];
    var stations = d.stations || [];
    var chosen = stations.find(function (s) { return s.stationNo === E660.franActiveStation; }) ||
                 stations.find(function (s) { return s.state === 'ACTIVE'; }) ||
                 stations[0];

    host.innerHTML =
      '<div class="smyk660-journey-card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">' +
          '<div>' +
            '<div style="font-size:15.5px;font-weight:800;color:#0f172a;">🚀 Franchise Day-1 to Grand Inauguration — Live Pictorial Launch Tracker</div>' +
            '<div style="font-size:12.2px;color:#64748b;"> Partner: <strong>' + esc(dl.partnerName) + '</strong> · Tier: <strong>' + esc(dl.feeTier) + '</strong> · Success Desk: ' + esc(dl.successManager) + '</div>' +
          '</div>' +
          '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
            '<select class="smyk660-select" style="font-weight:700;min-width:250px;" onchange="window.mountFranchisePictorialJourneyV660(this.value)">' +
              deals.map(function (x) {
                return '<option value="' + esc(x.id) + '"' + (x.id === dl.id ? ' selected' : '') + '>' + esc(x.branchCode) + ' (' + x.doneSteps + '/38 · ' + x.pct + '%)</option>';
              }).join('') +
            '</select>' +
            '<span class="smyk660-pill ' + (dl.isLiveInStudentPortal ? 'green' : 'blue') + '" style="font-size:12px;padding:5px 11px;">' + dl.doneSteps + ' / ' + dl.totalSteps + ' Steps (' + dl.progressPct + '%)</span>' +
          '</div>' +
        '</div>' +

        '<div class="smyk660-pizza-track">' +
          '<div class="smyk660-pizza-bar-bg"><div class="smyk660-pizza-bar-fill" style="width:' + dl.progressPct + '%;"></div></div>' +
          '<div class="smyk660-pizza-nodes">' +
            stations.map(function (st) {
              var isSel = chosen && chosen.stationNo === st.stationNo;
              return '<button type="button" class="smyk660-pizza-node ' + esc(st.state.toLowerCase()) + '" style="' + (isSel ? 'background:rgba(0,113,227,0.07);' : '') + '" onclick="window.selectFranchiseStationV660(' + st.stationNo + ')">' +
                '<div class="smyk660-pizza-circle">' + st.icon + (st.allDone ? '<span class="smyk660-pizza-chk">✓</span>' : '') + '</div>' +
                '<div class="smyk660-pizza-lbl">' + st.stationNo + '. ' + esc(st.shortTitle) + '</div>' +
                '<div class="smyk660-pizza-sub">' + st.doneCount + '/' + st.totalCount + ' Done</div>' +
              '</button>';
            }).join('') +
          '</div>' +
        '</div>' +

        (chosen ? (
          '<div style="margin-top:12px;padding:12px 14px;border-radius:13px;background:#ffffff;border:1px solid rgba(0,0,0,0.07);">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">' +
              '<div style="font-size:13.2px;font-weight:750;color:#0f172a;">' + chosen.icon + ' ' + esc(chosen.fullTitle) + '</div>' +
              '<div style="font-size:11.8px;color:#6e6e73;">Stage Owner: <strong>' + esc(chosen.owner) + '</strong></div>' +
            '</div>' +
            '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:7px;">' +
              (chosen.items || []).map(function (it) {
                return '<div style="display:flex;align-items:flex-start;gap:7px;padding:6px 9px;border-radius:9px;background:' + (it.done ? '#f0fdf4' : '#f8fafc') + ';font-size:12px;">' +
                  '<span style="font-weight:800;color:' + (it.done ? '#15803d' : '#94a3b8') + ';">' + (it.done ? '✓' : '○') + '</span>' +
                  '<span><strong>' + esc(it.id) + ':</strong> ' + esc(it.label) + '</span>' +
                '</div>';
              }).join('') +
            '</div>' +
          '</div>'
        ) : '') +
      '</div>';
  }

  // ==========================================================================
  // 13. COMPLETE FULL-PAGE `ALUMNI` & PLACEMENTS NETWORK (v6.6.0)
  // ==========================================================================
  E660.alumniTab = 'WALL'; // WALL | DRIVES | REGISTER
  E660.alumniData = null;

  function loadAlumniWorkspaceV660() {
    rpcV660('getAlumniCompleteWorkspaceV660', [getCredsV660()], function (res) {
      E660.alumniData = res;
      renderAlumniFullPageV660();
    });
  }

  window.submitAlumniEntryPageV660 = function () {
    var p = {
      enrolId: (document.getElementById('s660AlmEid') || {}).value || '',
      studentName: (document.getElementById('s660AlmName') || {}).value || '',
      branch: (document.getElementById('s660AlmBr') || {}).value || '',
      course: (document.getElementById('s660AlmCrs') || {}).value || '',
      companyName: (document.getElementById('s660AlmComp') || {}).value || '',
      designation: (document.getElementById('s660AlmRole') || {}).value || '',
      packageLpa: (document.getElementById('s660AlmPkg') || {}).value || '',
      referralFriendName: (document.getElementById('s660AlmRefNm') || {}).value || '',
      referralFriendPhone: (document.getElementById('s660AlmRefPh') || {}).value || '',
      upskillInterest: (document.getElementById('s660AlmUpskill') || {}).value || '',
      testimonial: (document.getElementById('s660AlmTesti') || {}).value || ''
    };
    rpcV660('saveAlumniNetworkEntryV660', [getCredsV660(), p], function (res) {
      toastV660((res && res.message) || 'Saved in Alumni Network!');
      E660.alumniTab = 'WALL';
      loadAlumniWorkspaceV660();
    });
  };

  function renderAlumniFullPageV660() {
    var stg = document.getElementById('smyk660UnifiedPageStage');
    if (!stg || E660.activeModule !== 'ALUMNI') return;
    var d = E660.alumniData || {};
    var k = d.kpis || {};
    var rows = d.alumni || [];
    var drives = d.activeDrives || [];

    var seg =
      '<div class="smyk660-seg-bar">' +
        '<button type="button" class="smyk660-seg-btn' + (E660.alumniTab === 'WALL' ? ' active' : '') + '" onclick="window.__setAlumniTabV660(\'WALL\')">🎉 Placed Alumni &amp; Success Stories (' + rows.length + ')</button>' +
        '<button type="button" class="smyk660-seg-btn' + (E660.alumniTab === 'DRIVES' ? ' active' : '') + '" onclick="window.__setAlumniTabV660(\'DRIVES\')">💼 Corporate Placement Drives (' + drives.length + ')</button>' +
        '<button type="button" class="smyk660-seg-btn' + (E660.alumniTab === 'REGISTER' ? ' active' : '') + '" onclick="window.__setAlumniTabV660(\'REGISTER\')">＋ Log Placement / Referral / Upskill</button>' +
      '</div>';

    var body = '';
    if (E660.alumniTab === 'DRIVES') {
      body =
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px;">' +
          drives.map(function (dr) {
            return '<div style="background:#fbfbfd;border:1px solid rgba(0,0,0,0.08);border-radius:16px;padding:16px;">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;"><span class="smyk660-pill blue">' + esc(dr.schedule) + '</span><strong style="color:#137333;">' + esc(dr.packageLpa) + '</strong></div>' +
              '<div style="font-size:16px;font-weight:750;color:#1d1d1f;">' + esc(dr.company) + '</div>' +
              '<div style="font-size:13px;color:#48484a;margin:4px 0 10px;">Role: <strong>' + esc(dr.role) + '</strong> · Openings: ' + dr.seats + '</div>' +
              '<div style="font-size:11.8px;color:#6e6e73;margin-bottom:12px;">Gate Condition: ' + esc(dr.eligibility) + '</div>' +
              '<button type="button" class="smyk660-btn sm primary" onclick="window.openSamyakErpPageV660(\'STUDENT_360\')">Check-In Student via Student 360° →</button>' +
            '</div>';
          }).join('') +
        '</div>';
    } else if (E660.alumniTab === 'REGISTER') {
      body =
        '<div style="background:#fbfbfd;border:1px solid rgba(0,0,0,0.08);border-radius:16px;padding:18px;max-width:820px;">' +
          '<div style="font-size:15px;font-weight:750;margin-bottom:12px;">＋ Register Alumni Placement, Referral or 20% PLUS Loyalty Upgrade</div>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-bottom:10px;">' +
            '<input id="s660AlmName" class="smyk660-input" placeholder="Alumni Student Full Name *" />' +
            '<input id="s660AlmEid" class="smyk660-input" placeholder="Enrolment ID (e.g. 2508-18412)" />' +
            '<input id="s660AlmBr" class="smyk660-input" value="RJ - Jaipur - Vaishali Nagar" placeholder="Center *" />' +
            '<input id="s660AlmCrs" class="smyk660-input" placeholder="Completed Course *" />' +
            '<input id="s660AlmComp" class="smyk660-input" placeholder="Placed Company (if placed)" />' +
            '<input id="s660AlmRole" class="smyk660-input" placeholder="Designation / Role" />' +
            '<input id="s660AlmPkg" class="smyk660-input" placeholder="CTC Package (e.g. 4.5 LPA)" />' +
            '<input id="s660AlmUpskill" class="smyk660-input" placeholder="PLUS Upskill Track Interest (20% Alumni Benefit)" />' +
            '<input id="s660AlmRefNm" class="smyk660-input" placeholder="Referred Friend Name (Optional)" />' +
            '<input id="s660AlmRefPh" class="smyk660-input" placeholder="Referred Friend Mobile" />' +
          '</div>' +
          '<input id="s660AlmTesti" class="smyk660-input" style="width:100%;margin-bottom:12px;" placeholder="Student Success Note / Feedback Quote" />' +
          '<button type="button" class="smyk660-btn primary" onclick="window.submitAlumniEntryPageV660()">✓ Save to Samyak Alumni Network</button>' +
        '</div>';
    } else {
      body =
        '<div class="smyk660-kpi-grid">' +
          '<div class="smyk660-kpi"><div class="smyk660-kpi-lbl">Verified Alumni</div><div class="smyk660-kpi-val">' + (k.verifiedAlumniCount || rows.length) + '</div><div class="smyk660-kpi-sub">Lifetime Samyak Alumni ID</div></div>' +
          '<div class="smyk660-kpi"><div class="smyk660-kpi-lbl">Corporate Placements</div><div class="smyk660-kpi-val" style="color:#137333;">' + (k.placedCount || 0) + '</div><div class="smyk660-kpi-sub">Overseen by Girish Goyal</div></div>' +
          '<div class="smyk660-kpi"><div class="smyk660-kpi-lbl">Active Hiring Drives</div><div class="smyk660-kpi-val" style="color:#0071e3;">' + (k.activeCorporateDrives || 3) + '</div><div class="smyk660-kpi-sub">2nd-Saturday Placement Cell</div></div>' +
          '<div class="smyk660-kpi"><div class="smyk660-kpi-lbl">Alumni PLUS Privilege</div><div class="smyk660-kpi-val" style="font-size:16px;">20% Scholarship</div><div class="smyk660-kpi-sub">Next career track &amp; referrals</div></div>' +
        '</div>' +
        '<div class="smyk660-table-wrap"><table class="smyk660-table"><thead><tr><th>Alumni &amp; ID</th><th>Center &amp; Course</th><th>Company &amp; Role</th><th>Package</th><th>Feedback / Referral</th><th>360°</th></tr></thead><tbody>' +
          rows.map(function (a) {
            return '<tr>' +
              '<td><strong>' + esc(a.studentName) + '</strong><div style="font-size:11px;color:#6e6e73;">' + esc(a.enrolId || a.alumniId) + ' · Batch ' + esc(a.gradBatch) + '</div></td>' +
              '<td>' + esc(a.branch) + '<div style="font-size:11.2px;color:#0071e3;">' + esc(a.course) + '</div></td>' +
              '<td><strong>' + esc(a.companyName || 'Alumni Member') + '</strong><div style="font-size:11.2px;color:#6e6e73;">' + esc(a.designation) + '</div></td>' +
              '<td>' + (a.packageLpa ? '<span class="smyk660-pill green">' + esc(a.packageLpa) + '</span>' : '—') + '</td>' +
              '<td style="max-width:300px;font-size:12px;color:#48484a;">' + esc(a.testimonial || (a.referralFriendName ? 'Referred: ' + a.referralFriendName : '')) + '</td>' +
              '<td>' + (a.enrolId ? '<button type="button" class="smyk660-btn sm" onclick="window.openStudent360FullPageV660(\'' + esc(a.enrolId) + '\')">Profile →</button>' : '') + '</td>' +
            '</tr>';
          }).join('') +
        '</tbody></table></div>';
    }

    stg.innerHTML =
      '<div class="smyk660-page-card">' +
        '<div class="smyk660-page-hdr">' +
          '<div><h2 class="smyk660-page-title">🎉 Alumni &amp; Placements Success Network</h2><div class="smyk660-page-sub">Verified corporate placements, 2nd-Saturday interview drives, student referrals &amp; lifetime Alumni PLUS upskilling</div></div>' +
          '<div style="display:flex;gap:8px;"><button type="button" class="smyk660-btn" onclick="window.openSamyakErpPageV660(\'STUDENTS\')">🎓 Students →</button><button type="button" class="smyk660-btn" onclick="if(window.goSamyakHomeV510)window.goSamyakHomeV510()">← Dashboard</button></div>' +
        '</div>' +
        seg +
        body +
      '</div>';
  }
  window.__setAlumniTabV660 = function (t) { E660.alumniTab = t; renderAlumniFullPageV660(); };

  // ==========================================================================
  // 14. UPDATED `GUIDE, HELP & ASK BUDDY` FULL-PAGE MODULE (v6.6.0)
  // ==========================================================================
  E660.buddyData = null;
  E660.buddyQuestion = '';

  function loadAskBuddyGuideV660(qStr) {
    if (qStr !== undefined) E660.buddyQuestion = qStr;
    rpcV660('getAskBuddyAndGuideV660', [getCredsV660(), { question: E660.buddyQuestion }], function (res) {
      E660.buddyData = res;
      renderAskBuddyGuidePageV660();
    });
  }

  window.askSamyakBuddyNowV660 = function (optQ) {
    var inp = document.getElementById('s660BuddyInput');
    var q = optQ !== undefined ? optQ : (inp ? inp.value : '');
    loadAskBuddyGuideV660(q);
  };

  window.jumpFromBuddyV660 = function (target) {
    if (target === 'DASHBOARD' && window.goSamyakHomeV510) return window.goSamyakHomeV510();
    if (target === 'FRANCHISE' && window.openFranchisePartnersHubV650) return window.openFranchisePartnersHubV650('SALES');
    if (target === 'CERTIFICATES' && window.runDockShortcutV510) return window.runDockShortcutV510('CERTIFICATES');
    return window.openSamyakErpPageV660(target);
  };

  function renderAskBuddyGuidePageV660() {
    var stg = document.getElementById('smyk660UnifiedPageStage');
    if (!stg || E660.activeModule !== 'GUIDE_BUDDY') return;
    var d = E660.buddyData || { answers: [], moduleReadiness: [], roleSummary: {} };
    var rs = d.roleSummary || {};

    stg.innerHTML =
      '<div class="smyk660-page-card">' +
        '<div class="smyk660-page-hdr">' +
          '<div><h2 class="smyk660-page-title">🤖 Samyak Guide, Help &amp; Ask Buddy (v6.6)</h2><div class="smyk660-page-sub">Signed in as <strong>' + esc(rs.viewerName || '') + '</strong> (' + esc(rs.viewerRole || '') + ') · Instant SOP answers &amp; 1-click module navigation</div></div>' +
          '<button type="button" class="smyk660-btn" onclick="if(window.goSamyakHomeV510)window.goSamyakHomeV510()">← Dashboard</button>' +
        '</div>' +

        '<div style="background:linear-gradient(135deg,#0f172a 0%,#1e293b 100%);border-radius:18px;padding:18px 20px;color:#fff;margin-bottom:18px;">' +
          '<div style="font-size:14px;font-weight:700;margin-bottom:8px;">💬 Ask Buddy Anything (Forms, Partial Apology, Certificates, Franchise 38-Steps, 5-Lates Payroll, Benchmarks):</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<input id="s660BuddyInput" class="smyk660-input" style="flex:1;min-width:260px;height:40px;" value="' + esc(E660.buddyQuestion) + '" placeholder="Type your question (e.g. How to log partial fee apology? Why is certificate held?)" onkeydown="if(event.key===\'Enter\')window.askSamyakBuddyNowV660()" />' +
            '<button type="button" class="smyk660-btn primary" style="height:40px;" onclick="window.askSamyakBuddyNowV660()">Ask Buddy →</button>' +
          '</div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;">' +
            ['Partial Fee Apology', 'Certificate Conditions', 'Franchise 38-Step Inauguration', '5 Lates = 1 Absent', 'Benchmark Pro-Rata', 'Alumni & Placements'].map(function (chip) {
              return '<button type="button" class="smyk660-btn sm" style="background:rgba(255,255,255,0.12);color:#fff;border-color:rgba(255,255,255,0.2);" onclick="window.askSamyakBuddyNowV660(\'' + chip + '\')">' + chip + '</button>';
            }).join('') +
          '</div>' +
        '</div>' +

        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:12px;margin-bottom:18px;">' +
          (d.answers || []).map(function (a) {
            return '<div style="background:#fbfbfd;border:1px solid rgba(0,0,0,0.075);border-radius:15px;padding:15px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;">' +
              '<div><div style="font-size:14px;font-weight:750;color:#1d1d1f;margin-bottom:6px;">' + esc(a.title) + '</div><div style="font-size:12.6px;color:#48484a;line-height:1.48;">' + esc(a.answer) + '</div></div>' +
              '<div><button type="button" class="smyk660-btn sm primary" onclick="window.jumpFromBuddyV660(\'' + esc(a.jumpModule) + '\')">' + esc(a.jumpLabel) + '</button></div>' +
            '</div>';
          }).join('') +
        '</div>' +

        '<div class="smyk660-table-wrap"><table class="smyk660-table"><thead><tr><th>Module</th><th>Status</th><th>What Is Live &amp; Ready</th></tr></thead><tbody>' +
          (d.moduleReadiness || []).map(function (m) {
            return '<tr><td><strong>' + esc(m.module) + '</strong></td><td><span class="smyk660-pill green">' + esc(m.status) + '</span></td><td>' + esc(m.note) + '</td></tr>';
          }).join('') +
        '</tbody></table></div>' +
      '</div>';
  }

  function tickAppleErpV660() {
    installUniversalOutsideClickDismissalV660();
    interceptLegacyPopupsToFullPagesV660();
    mountExecutiveBenchmarkAnalyticsV660();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(tickAppleErpV660, 60); });
  } else {
    setTimeout(tickAppleErpV660, 60);
  }
  setTimeout(tickAppleErpV660, 450);
  setInterval(tickAppleErpV660, 1200);
})();
