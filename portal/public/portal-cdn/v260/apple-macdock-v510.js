/* ==========================================================================
 * Samyak One Portal — v5.1.0 Apple macOS Top Dock, Adaptive Most-Used Menu,
 * Executive Brand-Owned & Franchise Sales Hero, Dept-Wise Team Actions & 4D Tasks
 * ========================================================================== */
window.__SMYK_APPLE_DOCK_V510__ = true;
(function () {
  if (window.__SMYK_APPLE_DOCK_MOUNTED_V510__) return;
  window.__SMYK_APPLE_DOCK_MOUNTED_V510__ = true;

  var S510 = {
    activePillar: 'DASHBOARD', // DASHBOARD | MY_ACTIONS | TEAM_ACTIONS | TASKS_4D | MODULE
    activeModuleKey: '',
    menuOpen: false,
    salesPeriod: 'currentMonth',
    perfPayload: null,
    myActionsCount: 0,
    teamActionsData: null,
    teamDeptTab: 'ALL_DEPTS',
    tasksData: null,
    taskWho: 'MY_TASKS',       // MY_TASKS | EVERYONE
    taskCreator: 'ALL',        // ALL | BY_OTHERS | BY_MYSELF
    taskDomain: 'PORTAL',      // PORTAL | TEAM | GROWTH | PERSONAL
    clickCounts: {}
  };

  function esc(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function fmtInr(n) {
    var v = Math.round(Number(n) || 0);
    return (v < 0 ? '-₹' : '₹') + Math.abs(v).toLocaleString('en-IN');
  }

  function getPortalStateObj() {
    try {
      if (typeof state !== 'undefined' && state && typeof state === 'object') return state;
    } catch (_e) {}
    return window.state || null;
  }

  function getUser() {
    var st = getPortalStateObj();
    if (st && st.user && st.user.email) return st.user;
    if (window.__smykLastLoginUser && window.__smykLastLoginUser.email) return window.__smykLastLoginUser;
    try {
      var fastRaw = localStorage.getItem('smyk_fast_user_v44') || localStorage.getItem('samyak_portal_user');
      if (fastRaw) {
        var fu = JSON.parse(fastRaw);
        if (fu && fu.email) return fu;
      }
    } catch (_e2) {}
    return null;
  }

  function getCreds() {
    try {
      if (typeof window.getAuthCreds === 'function') {
        var ac = window.getAuthCreds();
        if (ac && (ac.sessionToken || ac.email)) return ac;
      }
    } catch (_e0) {}
    var st = getPortalStateObj();
    if (st && st.creds && st.creds.sessionToken) return st.creds;
    try {
      var raw = localStorage.getItem('samyak_portal_creds_v1');
      if (raw) return JSON.parse(raw);
    } catch (_e) {}
    var u = getUser() || {};
    return {
      email: u.email || '',
      sessionToken: (st && st.sessionToken) || localStorage.getItem('smyk_session_token') || '',
      impersonateEmail: (st && st.creds && st.creds.impersonateEmail) || ''
    };
  }

  function callRpc(fnName, args, onOk, onErr) {
    fetch('/api/v34/rpc/' + encodeURIComponent(fnName), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ args: args || [] })
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && d.ok) { if (onOk) onOk(d.rpcResult); }
        else if (onErr) onErr((d && d.rpcError) || 'Request failed');
      })
      .catch(function (e) { if (onErr) onErr(String(e)); });
  }

  function getRoleFlags() {
    var u = getUser();
    if (!u || !u.email) return { loggedIn: false };
    var em = String(u.email || '').toLowerCase();
    var rStr = String(u.role || (Array.isArray(u.roles) ? u.roles.join(' ') : '')).toUpperCase();
    var isCmd = (em === 'mmittal2000@gmail.com' && !u.isImpersonating) || (/\b(CMD|SUPERADMIN|FOUNDER)\b/.test(rStr) && !u.isImpersonating);
    var isPartner = !isCmd && (u.isPartnerRole === true || (/\bPARTNER\b/.test(rStr) && !/\bEQUAL[\s\-]*PARTNER\b/.test(rStr) && !/\bFRANCHISE\b/.test(rStr)));
    var isFaculty = !isCmd && !isPartner && /\bFACULTY\b/.test(rStr) && !/\b(MANAGER|COUNSELOR|HQ|SUB)\b/.test(rStr);
    var isAccounts = isCmd || /\b(ACCOUNTS|AUDIT)\b/.test(rStr);
    var isHr = isCmd || /\b(HR|HIRING)\b/.test(rStr);
    var isFranchiseOrPm = /\b(FRANCHISE|PROJECT[\s\-]*MANAGER|PLACEMENTS)\b/.test(rStr);
    var isLeadership = isCmd || (!isPartner && !isFaculty && /\b(SUB[\s\-]*ADMIN|HQ|ACCOUNTS|AUDIT|HR|MANAGER|PROJECT[\s\-]*MANAGER|PLACEMENTS|FRANCHISE|EXAMS|DUE|HIRING|IVR)\b/.test(rStr));
    return {
      loggedIn: true,
      email: em,
      isCmd: isCmd,
      isPartner: isPartner,
      isFaculty: isFaculty,
      isAccounts: isAccounts,
      isHr: isHr,
      isLeadership: isLeadership,
      isFranchiseOrPm: isFranchiseOrPm,
      isFranchiseOrPm: isFranchiseOrPm,
      canSeeBrandOwned: isCmd || !isPartner
    };
  }

  // -------------------------------------------------------------------------
  // Catalog of Shortcuts Eligible for Adaptive "Most-Used" Dock & Menu
  // -------------------------------------------------------------------------
  var SHORTCUT_CATALOG = [
    { key: 'NEW_ADM', icon: '➕', label: 'New Admission', cat: 'FORMS', allow: function (f) { return !f.isFaculty; }, run: function () { openFormShortcut('adm'); } },
    { key: 'DUE_FEE', icon: '💰', label: 'Due Receipt', cat: 'FORMS', allow: function (f) { return !f.isFaculty; }, run: function () { openFormShortcut('due'); } },
    { key: 'EXPENSE', icon: '🧾', label: 'Expense Entry', cat: 'FORMS', allow: function (f) { return !f.isPartner && !f.isFaculty; }, run: function () { openFormShortcut('exp'); } },
    { key: 'HIRING_FORM', icon: '👩‍🏫', label: 'Hiring Req', cat: 'FORMS', allow: function (f) { return !f.isFaculty; }, run: function () { openFormShortcut('hiring'); } },
    { key: 'SUBMITTED_HIST', icon: '📋', label: 'Submitted Forms', cat: 'FORMS', allow: function () { return true; }, run: function () { if (window.openReadOnlySubmittedModalV45) window.openReadOnlySubmittedModalV45('ALL'); } },

    { key: 'STUDENTS', icon: '🎓', label: 'Students & Dues', cat: 'OPS', allow: function (f) { return !f.isFaculty; }, run: function () { navPortal('ops', 'students'); } },
    { key: 'COURSES_132', icon: '📚', label: '132 Courses & PDFs', cat: 'OPS', allow: function () { return true; }, run: function () { navPortal('ops', 'FEES_STRUCT'); } },
    { key: 'CERTIFICATES', icon: '📜', label: 'QR Certificates', cat: 'OPS', allow: function (f) { return !f.isFaculty; }, run: function () { navPortal('ops', 'certs'); } },
    { key: 'BRAND_EXAMS', icon: '🏅', label: 'Brand Exams', cat: 'OPS', allow: function (f) { return !f.isFaculty; }, run: function () { navPortal('ops', 'brand_certs'); } },
    { key: 'LEADS_CRM', icon: '📞', label: 'Leads CRM', cat: 'OPS', allow: function (f) { return !f.isFaculty; }, run: function () { navPortal('leads', ''); } },
    { key: 'VOICE_AI', icon: '🎙️', label: 'Voice AI (3 Depts)', cat: 'OPS', allow: function (f) { return !f.isFaculty; }, run: function () { if (window.openSamyakVoiceAiConsoleV510) window.openSamyakVoiceAiConsoleV510('sim'); } },
    { key: 'PARTNER_360', icon: '🤝', label: 'Franchise', cat: 'OPS', allow: function (f) { return f.isPartner || f.isFranchiseOrPm || f.isLeadership; }, run: function () { window.openUnifiedPartnerAndFranchisePortalV532('PARTNER_360', 'OVERVIEW'); } },
    { key: 'FRANCHISE_INTEL', icon: '🚀', label: 'Franchise Intel', cat: 'OPS', allow: function (f) { return f.isCmd || f.isLeadership; }, run: function () { window.openUnifiedPartnerAndFranchisePortalV532('FRANCHISE_INTEL'); } },

    { key: 'ACCOUNTS_LOANS', icon: '🏦', label: 'Accounts & ByLoan', cat: 'FIN_HR', allow: function (f) { return f.isAccounts || f.isCmd; }, run: function () { navPortal('ops', 'ACCOUNTS_RECON_HQ'); } },
    { key: 'HISAB_KITAB', icon: '📒', label: 'Hisab Kitab', cat: 'FIN_HR', allow: function (f) { return f.isAccounts || f.isCmd; }, run: function () { navPortal('ops', 'HISAB'); } },
    { key: 'CASH_PASSBOOK', icon: '💵', label: 'Cash Passbook', cat: 'FIN_HR', allow: function (f) { return !f.isPartner && !f.isFaculty; }, run: function () { navPortal('ops', 'cash_passbook_v8'); } },
    { key: 'CLASSROOM', icon: '🏫', label: 'Classroom & Batches', cat: 'FIN_HR', allow: function (f) { return f.isFaculty || f.isLeadership || !f.isPartner; }, run: function () { navPortal('faculty', ''); } },
    { key: 'PRIDE_ACADEMY', icon: '🌟', label: 'Pride Academy', cat: 'FIN_HR', allow: function (f) { return !f.isPartner; }, run: function () { if (window.openSamyakPrideAcademy38) window.openSamyakPrideAcademy38(); else navPortal('guide', ''); } },
    { key: 'HR_ONBOARDING', icon: '🪪', label: 'HR & Onboarding', cat: 'FIN_HR', allow: function (f) { return !f.isPartner; }, run: function () { if (f.isHr && window.openSamyakHrOnboardingHqV473) window.openSamyakHrOnboardingHqV473('QUEUE'); else navPortal('attendance', 'my_attendance'); } },

    { key: 'TASKS_4D', icon: '✅', label: 'Tasks (Project Level)', cat: 'CTRL', allow: function () { return true; }, run: function () { openTasks4DStudioV510(); } }
  ];

  function loadLocalClickCounts() {
    var f = getRoleFlags();
    if (!f.loggedIn) return;
    try {
      var raw = localStorage.getItem('SMYK_DOCK_FREQ_V510_' + f.email);
      if (raw) S510.clickCounts = JSON.parse(raw) || {};
    } catch (_e) {}
    callRpc('getUserDockPrefsV510', [getCreds()], function (res) {
      if (res && res.clickCounts && typeof res.clickCounts === 'object') {
        Object.keys(res.clickCounts).forEach(function (k) {
          S510.clickCounts[k] = Math.max(Number(S510.clickCounts[k] || 0), Number(res.clickCounts[k] || 0));
        });
        renderAppleDockV510();
      }
    });
  }

  function recordShortcutClick(key) {
    var f = getRoleFlags();
    if (!f.loggedIn || !key) return;
    S510.clickCounts[key] = Number(S510.clickCounts[key] || 0) + 1;
    try {
      localStorage.setItem('SMYK_DOCK_FREQ_V510_' + f.email, JSON.stringify(S510.clickCounts));
    } catch (_e) {}
    callRpc('saveUserDockClickV510', [getCreds(), { clickCounts: S510.clickCounts }]);
    renderAppleDockV510();
  }

  function computeTop2MostUsed(flags) {
    var allowed = SHORTCUT_CATALOG.filter(function (item) { return item.allow(flags); });
    // Smart role-wise Day-1 baseline weights so top-used feels right immediately
    var defaults = flags.isPartner
      ? { PARTNER_360: 2, NEW_ADM: 1 }
      : (flags.isFaculty
        ? { CLASSROOM: 2, PRIDE_ACADEMY: 1 }
        : ((flags.isCmd || flags.isFranchiseOrPm)
          ? { PARTNER_360: 2, NEW_ADM: 1 }
          : (flags.isAccounts
            ? { ACCOUNTS_LOANS: 2, HISAB_KITAB: 1 }
            : { NEW_ADM: 2, STUDENTS: 1 })));

    return allowed
      .map(function (it) {
        var score = Number(S510.clickCounts[it.key] || 0) * 10 + Number(defaults[it.key] || 0);
        return { item: it, score: score };
      })
      .sort(function (a, b) { return b.score - a.score; })
      .slice(0, 1)
      .map(function (x) { return x.item; });
  }

  // -------------------------------------------------------------------------
  // Clean Navigation Helpers (Home, My Actions, Team Actions, Tasks, Modules)
  // -------------------------------------------------------------------------
  window.restorePartnerHiddenSiblingsV532 = restorePartnerHiddenSiblingsV532;
  function restorePartnerHiddenSiblingsV532() {
    var hiddenEls = document.querySelectorAll('[data-hidden-by-partner44="1"]');
    for (var i = 0; i < hiddenEls.length; i++) {
      hiddenEls[i].removeAttribute('data-hidden-by-partner44');
      hiddenEls[i].style.display = '';
    }
  }

  function hideCustomV510Panels() {
    restorePartnerHiddenSiblingsV532();
    if (document.body && document.body.getAttribute('data-smyk-active-view') === 'PARTNER_360') { document.body.removeAttribute('data-smyk-active-view'); }
    ['smyk510MyActionsPanel', 'smyk510TeamActionsPanel', 'smyk510Tasks4DPanel', 'smyk490DependsOnMePanel', 'ws-partner-v44', 'smyk650FranchisePartnerWorkspace', 'smyk532PartnerFranchiseBar', 'smyk532LeadsVoiceBar'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });
    closeMenuV510();
  }

  function closeMenuV510() {
    S510.menuOpen = false;
    var pop = document.getElementById('smyk510MenuPopover');
    if (pop) pop.classList.remove('open');
  }

  function hydrateFormsAndPlaceholdersV532() {
    try {
      if (typeof window.applyCanonicalStaffToDomV45 === 'function') window.applyCanonicalStaffToDomV45();
      if (typeof window.injectViewSubmittedLinksOnEveryFormV45 === 'function') window.injectViewSubmittedLinksOnEveryFormV45();
      if (typeof window.attachSimpleFormSubmitFeedbackV45 === 'function') window.attachSimpleFormSubmitFeedbackV45();
    } catch (_eHyd) {}
    var formWrap = document.getElementById('formsPanel') || document.body;
    var selects = formWrap.querySelectorAll('select');
    for (var i = 0; i < selects.length; i++) {
      var sel = selects[i];
      if (!sel.options || !sel.options.length) continue;
      var firstOpt = sel.options[0];
      var fTxt = String(firstOpt.text || '').trim();
      if (!firstOpt.value && (!fTxt || /^(--|select$|choose$|\[tbd\]|undefined|null)/i.test(fTxt))) {
        var idLow = String((sel.id || '') + ' ' + (sel.name || '')).toLowerCase();
        if (idLow.indexOf('branch') !== -1) firstOpt.text = 'Select Center / Branch...';
        else if (idLow.indexOf('course') !== -1) firstOpt.text = 'Select Course (177 Courses)...';
        else if (idLow.indexOf('counsel') !== -1 || idLow.indexOf('added') !== -1) firstOpt.text = 'Select Team Member (CITY - Name)...';
        else if (idLow.indexOf('facult') !== -1 || idLow.indexOf('trainer') !== -1) firstOpt.text = 'Select Assigned Faculty...';
        else if (idLow.indexOf('pay') !== -1 || idLow.indexOf('mode') !== -1) firstOpt.text = 'Select Payment Mode...';
        else if (idLow.indexOf('source') !== -1) firstOpt.text = 'Select Enquiry Source...';
        else firstOpt.text = 'Select Option...';
      }
    }
    var inputs = formWrap.querySelectorAll('input[placeholder], textarea[placeholder]');
    for (var j = 0; j < inputs.length; j++) {
      var ph = String(inputs[j].getAttribute('placeholder') || '');
      if (/\[tbd\]|undefined|null|\?\?\?/i.test(ph)) {
        inputs[j].setAttribute('placeholder', 'Enter value...');
      }
    }
  }

  function goSamyakHomeV510() {
    hideCustomV510Panels();
    S510.activePillar = 'DASHBOARD';
    var pwHome = document.getElementById('ws-partner-v44'); if (pwHome) pwHome.style.display = 'none';
    if (typeof window.restorePartnerHiddenSiblingsV532 === 'function') window.restorePartnerHiddenSiblingsV532();
    S510.activeModuleKey = '';
    if (typeof window.closeCompetingFullOverlaysV461 === 'function') {
      try { window.closeCompetingFullOverlaysV461(); } catch (_e) {}
    }
    var flags = getRoleFlags();
    if (flags.isPartner && typeof window.openPartnerWorkspaceV45 === 'function') {
      openUnifiedPartnerAndFranchisePortalV532('PARTNER_360');
    } else if (typeof window.smykNavigateAtomicV461 === 'function') {
      window.smykNavigateAtomicV461('ops', 'performance_home');
    } else if (typeof window.goHomeLanding === 'function') {
      window.goHomeLanding();
    }
    renderAppleDockV510();
    setTimeout(loadAndMountExecutiveSalesHeroV510, 80);
  }
  window.goSamyakHomeV510 = goSamyakHomeV510;

  function openMyActionsV510(optFilter) {
    hideCustomV510Panels();
    S510.activePillar = 'MY_ACTIONS';
    S510.activeModuleKey = '';
    if (optFilter) S510.myActionsTab = optFilter;
    var panel = ensureAppChildPanel('smyk510MyActionsPanel');
    renderSolutionWorkbenchV532(panel);
    renderAppleDockV510();
    callRpc('getSolutionWorkbenchV532', [getCreds()], function (res) {
      if (res && res.ok) {
        S510.solutionData = res;
        S510.myActionsCount = Number((res.counts && res.counts.totalActionable) || 0);
        renderSolutionWorkbenchV532(panel);
        renderTopAlarmStripV532();
        renderAppleDockV510();
      }
    });
  }
  window.openMyActionsV510 = openMyActionsV510;

  function navPortal(ws, sub) {
    hideCustomV510Panels();
    S510.activePillar = 'MODULE';
    if (ws === 'partner' || ws === 'franchise') {
      openUnifiedPartnerAndFranchisePortalV532('PARTNER_360', sub);
      return;
    }
    if (typeof window.smykNavigateAtomicV461 === 'function') {
      window.smykNavigateAtomicV461(ws, sub || '');
    } else if (typeof window.switchWorkspace === 'function') {
      window.switchWorkspace(ws);
      if (sub && typeof window.switchSubTab === 'function') window.switchSubTab(sub);
    }
    if (ws === 'leads') {
      setTimeout(mountLeadsAndVoiceAiBarV532, 80);
    }
    if (ws === 'ops' || ws === 'hq') {
      setTimeout(applyRoleBasedSubTabSimplifierV532, 90);
    }
    renderAppleDockV510();
  }

  var FORM_KEY_MAP_V630 = {
    adm: 'admission',
    admission: 'admission',
    NEW_ADM: 'admission',
    ADMISSION_FORM: 'admission',
    due: 'due_fee',
    due_fee: 'due_fee',
    DUE_FEE: 'due_fee',
    DUE_FORM: 'due_fee',
    exp: 'expenses',
    expenses: 'expenses',
    EXPENSE: 'expenses',
    EXPENSE_FORM: 'expenses',
    hiring: 'hiring',
    HIRING_FORM: 'hiring',
    transfer: 'transfer',
    correction: 'corrections_form',
    corrections_form: 'corrections_form'
  };

  function openFormDirectV630(formKey) {
    var canonKey = FORM_KEY_MAP_V630[formKey] || formKey || 'admission';
    hideCustomV510Panels();
    S510.activePillar = 'MODULE';
    if (document.body) {
      document.body.setAttribute('data-smyk-pillar', 'MODULE');
      document.body.setAttribute('data-smyk-active-view', 'FORMS');
    }
    if (typeof window.switchWorkspace === 'function') window.switchWorkspace('forms');

    function activateSpecificFormNow() {
      var opened = false;
      if (typeof window.selectFormByKeyV92 === 'function') {
        try {
          window.selectFormByKeyV92(canonKey);
          var tEl = document.getElementById('activeFormTitle');
          if (tEl && !/Official Forms Suite/i.test(tEl.textContent || '')) opened = true;
        } catch (_e1) {}
      }
      if (!opened) {
        var tNode = document.getElementById('activeFormTitle');
        var sNode = document.getElementById('activeFormSub');
        if (canonKey === 'admission' && typeof window.openSmartAdmissionWizard === 'function') {
          if (tNode) tNode.textContent = '＋ New Admission Form';
          if (sNode) sNode.textContent = 'Enroll a new student, auto-fill via Camera/Scan, and generate Student ID.';
          window.openSmartAdmissionWizard();
          opened = true;
        } else if (canonKey === 'due_fee' && typeof window.renderPortalDueFormFresh === 'function') {
          if (tNode) tNode.textContent = '💰 Due Fees Form';
          if (sNode) sNode.textContent = 'Record an installment receipt against an existing Student Enrolment ID.';
          window.renderPortalDueFormFresh();
          opened = true;
        } else if (canonKey === 'expenses' && typeof window.renderSmartExpenseFormV8 === 'function') {
          if (tNode) tNode.textContent = '🧾 Expense & Cash Deposit Form';
          if (sNode) sNode.textContent = 'Log branch expenses, bank deposits, or cash handovers.';
          window.renderSmartExpenseFormV8();
          opened = true;
        }
      }
      if (typeof window.syncHardenedDropdownsV610 === 'function') {
        try { window.syncHardenedDropdownsV610(''); } catch (_eD) {}
      }
      if (typeof hydrateFormsAndPlaceholdersV532 === 'function') {
        try { hydrateFormsAndPlaceholdersV532(); } catch (_eH) {}
      }
    }

    setTimeout(activateSpecificFormNow, 25);
    setTimeout(activateSpecificFormNow, 180);
    renderAppleDockV510();
  }
  window.openFormDirectV630 = openFormDirectV630;

  function openFormShortcut(formKey) {
    return openFormDirectV630(formKey);
  }

  window.runDockShortcutV510 = function (key) {
    var hit = SHORTCUT_CATALOG.filter(function (x) { return x.key === key; })[0];
    if (!hit) return;
    S510.activeModuleKey = key;
    recordShortcutClick(key);
    closeMenuV510();
    hit.run();
  };

  // -------------------------------------------------------------------------
  // Pillar 3: Department-Wise Team Actions + Autonomous Engine Reference Log
  // -------------------------------------------------------------------------
  function ensureAppChildPanel(id) {
    var appEl = document.getElementById('portalApp') || document.body;
    var el = document.getElementById(id);
    if (!el) {
      el = document.createElement('section');
      el.id = id;
      var subBar = document.getElementById('subTabBar');
      if (subBar && subBar.parentNode === appEl && subBar.nextSibling) {
        appEl.insertBefore(el, subBar.nextSibling);
      } else {
        appEl.insertBefore(el, appEl.firstChild);
      }
    }
    var stObj = getPortalStateObj(); if (stObj) {
      stObj.workspace = 'ops';
      stObj.subTab = (id === 'smyk510MyActionsPanel') ? 'MY_ACTIONS_V532' : ((id === 'smyk510TeamActionsPanel') ? 'TEAM_ACTIONS_V510' : 'TASKS_4D_V510');
    }
    el.style.display = 'block';
    if (typeof window.enforceStableSinglePageV461 === 'function') {
      try { window.enforceStableSinglePageV461(); } catch (_eSt) {}
    }
    var subBar2 = document.getElementById('subTabBar');
    if (subBar2) subBar2.style.display = 'none';
    return el;
  }

  function openTeamActionsV510(optTab) {
    hideCustomV510Panels();
    S510.activePillar = 'TEAM_ACTIONS';
    if (optTab) S510.teamDeptTab = optTab;
    var panel = ensureAppChildPanel('smyk510TeamActionsPanel');
    renderTeamActionsPanelV510(panel);
    renderAppleDockV510();
    callRpc('getTeamActionsSummaryV510', [getCreds()], function (res) {
      if (res && res.ok) {
        S510.teamActionsData = res;
        renderTeamActionsPanelV510(panel);
        renderAppleDockV510();
      }
    });
  }
  window.openTeamActionsV510 = openTeamActionsV510;

  window.auditDecisionAutoItemV640 = function (auditId, action) {
    callRpc('reviewOrRevertAutoApprovedV640', [getCreds(), { auditId: auditId, action: action }], function (res) {
      if (typeof window.showToast === 'function') window.showToast((res && res.message) || 'Updated!', 'success');
      window.openTeamActionsV510('AUTO_APPROVED_LOG');
    });
  };
  window.runAutoApproveSweepNowV640 = function () {
    callRpc('runAutoApprovalTriageNowV640', [getCreds()], function () {
      window.openTeamActionsV510('AUTO_APPROVED_LOG');
    });
  };


  window.switchTeamDeptTabV510 = function (deptId) {
    S510.teamDeptTab = deptId;
    var panel = document.getElementById('smyk510TeamActionsPanel');
    if (panel) renderTeamActionsPanelV510(panel);
  };

  function renderTeamActionsPanelV510(panel) {
    if (!panel) return;
    var d = S510.teamActionsData;
    if (!d) {
      panel.innerHTML = '<div class="smyk510-panel-card" style="text-align:center;padding:32px;color:#64748b;font-weight:600;">Loading department-wise Team Actions...</div>';
      return;
    }
    var depts = d.departments || [];
    var autoLogs = d.autonomousLog || [];
    var curTab = S510.teamDeptTab || 'ALL_DEPTS';

    var pillsHtml =
      '<button type="button" class="smyk510-dept-pill' + (curTab === 'ALL_DEPTS' ? ' active' : '') + '" onclick="window.switchTeamDeptTabV510(\'ALL_DEPTS\')">📊 All Departments (' + esc(d.totalPendingAcrossTeams || 0) + ')</button>' +
      depts.map(function (dp) {
        return '<button type="button" class="smyk510-dept-pill' + (curTab === dp.id ? ' active' : '') + '" onclick="window.switchTeamDeptTabV510(\'' + esc(dp.id) + '\')">' +
          esc(dp.label) + ' <span style="opacity:0.85;">(' + esc(dp.pendingCount) + ')</span></button>';
      }).join('') +
      '<button type="button" class="smyk510-dept-pill' + (curTab === 'AUTO_APPROVED_LOG' ? ' active' : '') + '" onclick="window.switchTeamDeptTabV510(\'AUTO_APPROVED_LOG\')">✅ Auto-Approved Audit Log (' + ((d.autoApprovedLog || []).length) + ')</button>' +
      '<button type="button" class="smyk510-dept-pill' + (curTab === 'AUTONOMOUS_LOG' ? ' active' : '') + '" onclick="window.switchTeamDeptTabV510(\'AUTONOMOUS_LOG\')">🤖 System Self-Heal Log (' + autoLogs.length + ')</button>';

    var bodyHtml = '';
    if (curTab === 'AUTO_APPROVED_LOG') {
      var aaList = d.autoApprovedLog || [];
      bodyHtml =
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">' +
          '<div style="font-size:13px;color:#334155;"><b>100% Deterministic Auto-Approved Items (' + aaList.length + '):</b> Safe items (IVR lead credit with ₹0 fee impact, same-fee official course switches, &le;25% scholarships, active cert ID links) approved automatically. Any reviewer can verify or 1-click revert:</div>' +
          '<button type="button" class="smyk510-dock-btn active" onclick="window.runAutoApproveSweepNowV640()">⚡ Run Auto-Triage Sweep Now</button>' +
        '</div>' +
        '<div style="overflow-x:auto;border:1px solid #e2e8f0;border-radius:14px;">' +
          '<table class="smyk510-clean-table">' +
            '<thead><tr><th>Approved Item &amp; Center</th><th>Before → After</th><th>Why It Was Safe to Auto-Approve</th><th>Status</th><th>Audit Control</th></tr></thead>' +
            '<tbody>' +
            (aaList.length ? aaList.map(function (a) {
              var rev = a.reviewStatus === 'REVERTED';
              return '<tr style="' + (rev ? 'opacity:0.55;' : '') + '">' +
                '<td><strong>' + esc(a.summary) + '</strong><div style="font-size:11px;color:#64748b;">' + esc(a.branch || 'HQ') + (a.enrolId ? (' · ID ' + esc(a.enrolId)) : '') + '</div></td>' +
                '<td style="font-size:12px;"><code>' + esc(String(a.beforeVal || '').slice(0, 48)) + '</code> → <strong>' + esc(String(a.afterVal || '').slice(0, 48)) + '</strong></td>' +
                '<td style="font-size:12.2px;color:#166534;">' + esc(a.autoReason) + '</td>' +
                '<td><span style="font-size:11px;font-weight:700;padding:3px 8px;border-radius:999px;background:' + (a.reviewStatus === 'HUMAN_VERIFIED' ? '#dbeafe;color:#1d4ed8;' : (rev ? '#fee2e2;color:#b91c1c;' : '#dcfce7;color:#15803d;')) + '">' + esc(a.reviewStatus) + '</span></td>' +
                '<td style="white-space:nowrap;">' +
                  (!rev ? (
                    '<button type="button" class="smyk510-seg-btn active" style="margin-right:4px;" onclick="window.auditDecisionAutoItemV640(\'' + esc(a.auditId) + '\',\'VERIFY\')">✓ Reviewed</button>' +
                    '<button type="button" class="smyk510-seg-btn" style="color:#b91c1c;border:1px solid #fecaca;" onclick="window.auditDecisionAutoItemV640(\'' + esc(a.auditId) + '\',\'REVERT\')">↩ Revert</button>'
                  ) : '<span style="font-size:11px;color:#64748b;">Reverted to Queue</span>') +
                '</td></tr>';
            }).join('') : '<tr><td colspan="5" style="text-align:center;padding:20px;color:#64748b;">All deterministic checks are up to date.</td></tr>') +
            '</tbody></table></div>';
    } else if (curTab === 'AUTONOMOUS_LOG') {
      bodyHtml =
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">' +
          '<div style="font-size:13px;color:#475569;">Routine duplicates, branch/staff canonicalizations, ByLoan routing &amp; sync checks resolved automatically every 15m + inline on submit:</div>' +
          '<button type="button" class="smyk510-dock-btn active" id="smyk530RunSelfAuditBtn" onclick="window.runAutonomousSelfAuditNowV530()">⚡ Run 360° Self-Audit Now</button>' +
        '</div>' +
        '<table class="smyk510-clean-table"><thead><tr><th>Time (IST)</th><th>Category</th><th>What Engine Resolved Automatically</th><th>Reference Teams</th></tr></thead><tbody>' +
        (autoLogs.length ? autoLogs.map(function (lg) {
          return '<tr><td style="white-space:nowrap;color:#64748b;">' + esc(lg.resolved_at_ist) + '</td>' +
            '<td><span style="background:#eff6ff;color:#0071e3;padding:3px 8px;border-radius:999px;font-size:11px;font-weight:700;">' + esc(lg.category) + '</span></td>' +
            '<td><strong>' + esc(lg.action_summary) + '</strong>' + (lg.details_text ? '<div style="font-size:11.5px;color:#64748b;margin-top:2px;">' + esc(lg.details_text) + '</div>' : '') + '</td>' +
            '<td>' + esc(lg.related_team) + '</td></tr>';
        }).join('') : '<tr><td colspan="4">No autonomous log entries yet.</td></tr>') +
        '</tbody></table>';
    } else if (curTab === 'ALL_DEPTS') {
      bodyHtml =
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:12px;">' +
        depts.map(function (dp) {
          return '<div style="border:1px solid #e2e8f0;border-radius:14px;padding:14px 16px;background:#fbfbfd;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;">' +
              '<div style="font-size:14px;font-weight:700;color:#1d1d1f;">' + esc(dp.label) + '</div>' +
              '<span style="background:#eef2ff;color:#0071e3;padding:3px 9px;border-radius:999px;font-size:12px;font-weight:800;">' + esc(dp.pendingCount) + ' Pending</span>' +
            '</div>' +
            '<div style="font-size:11.8px;color:#64748b;margin:4px 0 10px;">Lead: ' + esc(dp.lead) + '</div>' +
            '<div style="display:flex;gap:8px;">' +
              '<button type="button" class="smyk510-seg-btn active" style="border:1px solid #cbd5e1;" onclick="window.switchTeamDeptTabV510(\'' + esc(dp.id) + '\')">Inspect Items →</button>' +
              '<button type="button" class="smyk510-seg-btn" onclick="window.openDeptWorkspaceFromTeamV510(\'' + esc(dp.jumpWs) + '\',\'' + esc(dp.jumpSub) + '\')">Open Module ↗</button>' +
            '</div>' +
          '</div>';
        }).join('') +
        '</div>';
    } else {
      var sel = depts.filter(function (x) { return x.id === curTab; })[0];
      var items = (sel && sel.items) || [];
      bodyHtml =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px;">' +
          '<div><strong style="font-size:15px;">' + esc(sel ? sel.label : curTab) + '</strong> <span style="color:#64748b;font-size:12.5px;">· Owner: ' + esc(sel ? sel.lead : '') + '</span></div>' +
          (sel ? '<button type="button" class="smyk510-dock-btn active" onclick="window.openDeptWorkspaceFromTeamV510(\'' + esc(sel.jumpWs) + '\',\'' + esc(sel.jumpSub) + '\')">Open Full ' + esc(sel.label) + ' Workspace →</button>' : '') +
        '</div>' +
        '<table class="smyk510-clean-table"><thead><tr><th>Ref</th><th>Branch / Scope</th><th>Pending Item</th><th>Accountable Team</th><th>Type</th></tr></thead><tbody>' +
        (items.length ? items.map(function (it) {
          return '<tr><td><strong>' + esc(it.id) + '</strong></td><td>' + esc(it.branch) + '</td><td>' + esc(it.title) + '</td><td>' + esc(it.owner) + '</td>' +
            '<td><span style="background:#f1f5f9;padding:3px 8px;border-radius:999px;font-size:11px;font-weight:700;">' + esc(it.badge) + '</span></td></tr>';
        }).join('') : '<tr><td colspan="5" style="text-align:center;padding:18px;color:#059669;font-weight:600;">All clear in this department!</td></tr>') +
        '</tbody></table>';
    }

    panel.innerHTML =
      '<div class="smyk510-panel-card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">' +
          '<div>' +
            '<h2 style="margin:0;font-size:19px;font-weight:700;color:#1d1d1f;">👥 Team Actions — Department-Wise Pending Summary</h2>' +
            '<div style="font-size:12.5px;color:#6e6e73;margin-top:2px;">Click any department sub-tab below to drill down or jump straight to its workspace.</div>' +
          '</div>' +
          '<button type="button" class="smyk510-dock-btn" onclick="window.goSamyakHomeV510()">← Home Dashboard</button>' +
        '</div>' +
        '<div class="smyk510-dept-pills">' + pillsHtml + '</div>' +
        bodyHtml +
      '</div>';
  }

  window.openDeptWorkspaceFromTeamV510 = function (ws, sub) {
    if (ws === 'partner' && typeof window.openPartnerWorkspaceV45 === 'function') {
      hideCustomV510Panels();
      window.openPartnerWorkspaceV45(sub || 'OVERVIEW');
      return;
    }
    navPortal(ws || 'ops', sub || '');
  };

  // -------------------------------------------------------------------------
  // 4-Dimensional Tasks Studio (My vs Everyone x By Others vs Self x 4 Domains)
  // -------------------------------------------------------------------------
  function openTasks4DStudioV510() {
    hideCustomV510Panels();
    S510.activePillar = 'TASKS_4D';
    var panel = ensureAppChildPanel('smyk510Tasks4DPanel');
    renderTasks4DPanelV510(panel);
    renderAppleDockV510();
    callRpc('getStructuredTasksHubV510', [getCreds(), {}], function (res) {
      if (res && res.ok) {
        S510.tasksData = res;
        renderTasks4DPanelV510(panel);
      }
    });
  }
  window.openTasks4DStudioV510 = openTasks4DStudioV510;

  window.setTaskFilterV510 = function (kind, val) {
    if (kind === 'WHO') S510.taskWho = val;
    if (kind === 'CREATOR') S510.taskCreator = val;
    if (kind === 'DOMAIN') S510.taskDomain = val;
    var panel = document.getElementById('smyk510Tasks4DPanel');
    if (panel) renderTasks4DPanelV510(panel);
  };

  window.quickAddTaskV510 = function () {
    var titleEl = document.getElementById('smyk510NewTaskTitle');
    var domEl = document.getElementById('smyk510NewTaskDomain');
    var asgEl = document.getElementById('smyk510NewTaskAssignee');
    var title = titleEl ? String(titleEl.value || '').trim() : '';
    if (!title) { window.alert('Please enter a task description.'); return; }
    var domain = domEl ? domEl.value : S510.taskDomain;
    var assigneeEmail = asgEl ? String(asgEl.value || '').trim() : '';
    callRpc('saveStructuredTaskV510', [getCreds(), { title: title, domain: domain, assigneeEmail: assigneeEmail }], function () {
      if (titleEl) titleEl.value = '';
      openTasks4DStudioV510();
    }, function (err) { window.alert(err); });
  };

  window.toggleTaskDoneV510 = function (tid, curStatus) {
    var next = curStatus === 'Done' ? 'Open' : 'Done';
    callRpc('toggleStructuredTaskStatusV510', [getCreds(), { taskId: tid, status: next }], function () {
      openTasks4DStudioV510();
    });
  };

  function renderTasks4DPanelV510(panel) {
    if (!panel) return;
    var d = S510.tasksData;
    if (!d) {
      panel.innerHTML = '<div class="smyk510-panel-card" style="text-align:center;padding:30px;color:#64748b;">Loading 4-Domain Tasks Studio...</div>';
      return;
    }
    var list = (d.tasks || []).filter(function (t) {
      if (S510.taskDomain !== 'ALL' && t.domain !== S510.taskDomain) return false;
      if (S510.taskWho === 'MY_TASKS' && !t.isMine) return false;
      if (S510.taskCreator === 'BY_OTHERS' && t.isCreatedByMe) return false;
      if (S510.taskCreator === 'BY_MYSELF' && !t.isCreatedByMe) return false;
      return true;
    });
    var c = d.counts || { byDomain: {} };
    var projMap = {};
    (d.tasks || []).forEach(function (t) {
      if (S510.taskDomain !== 'ALL' && t.domain !== S510.taskDomain) return;
      var pn = String(t.projectName || t.domain || 'General Project');
      if (!projMap[pn]) projMap[pn] = { name: pn, total: 0, done: 0 };
      projMap[pn].total++;
      if (t.status === 'Done') projMap[pn].done++;
    });
    var projCards = Object.keys(projMap).slice(0, 6).map(function (k) {
      var p = projMap[k];
      var pct = p.total ? Math.round((p.done / p.total) * 100) : 0;
      var activeProj = S510.selectedProjectFilter === p.name;
      return '<div onclick="window.filterTasksByProjectV532(\'' + esc(p.name).replace(/'/g, "\\'") + '\')" style="cursor:pointer;padding:11px 14px;border-radius:14px;border:1px solid ' + (activeProj ? '#0071e3' : '#e2e8f0') + ';background:' + (activeProj ? '#eff6ff' : '#fbfbfd') + ';">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;"><strong style="font-size:12.5px;color:#0f172a;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">📁 ' + esc(p.name) + '</strong><span style="font-size:11px;font-weight:800;color:#0071e3;">' + pct + '%</span></div>' +
        '<div class="smyk510-bar-track" style="margin:6px 0 4px;"><div class="smyk510-bar-fill" style="width:' + Math.max(4, pct) + '%;"></div></div>' +
        '<div style="font-size:11px;color:#64748b;">' + (p.total - p.done) + ' open · ' + p.done + ' done</div>' +
      '</div>';
    }).join('');
    if (S510.selectedProjectFilter) {
      list = list.filter(function (t) { return String(t.projectName || t.domain || 'General Project') === S510.selectedProjectFilter; });
    }

    panel.innerHTML =
      '<div class="smyk510-panel-card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">' +
          '<div>' +
            '<h2 style="margin:0;font-size:19px;font-weight:700;color:#1d1d1f;">✅ Tasks Studio — Portal · Team · Growth · Personal</h2>' +
            '<div style="font-size:12.5px;color:#6e6e73;">Separated clearly by Who (My vs Everyone), Source (By Others vs By Myself), and Purpose.</div>' +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<div class="smyk510-seg-group">' +
              '<button type="button" class="smyk510-seg-btn' + (S510.taskWho === 'MY_TASKS' ? ' active' : '') + '" onclick="window.setTaskFilterV510(\'WHO\',\'MY_TASKS\')">🙋 My Tasks (' + esc(c.myTasks || 0) + ')</button>' +
              (d.canSeeEveryone ? '<button type="button" class="smyk510-seg-btn' + (S510.taskWho === 'EVERYONE' ? ' active' : '') + '" onclick="window.setTaskFilterV510(\'WHO\',\'EVERYONE\')">👥 Everyone\'s (' + esc(c.everyoneOpen || 0) + ')</button>' : '') +
            '</div>' +
            '<div class="smyk510-seg-group">' +
              '<button type="button" class="smyk510-seg-btn' + (S510.taskCreator === 'ALL' ? ' active' : '') + '" onclick="window.setTaskFilterV510(\'CREATOR\',\'ALL\')">All</button>' +
              '<button type="button" class="smyk510-seg-btn' + (S510.taskCreator === 'BY_OTHERS' ? ' active' : '') + '" onclick="window.setTaskFilterV510(\'CREATOR\',\'BY_OTHERS\')">📩 By Others</button>' +
              '<button type="button" class="smyk510-seg-btn' + (S510.taskCreator === 'BY_MYSELF' ? ' active' : '') + '" onclick="window.setTaskFilterV510(\'CREATOR\',\'BY_MYSELF\')">✍️ By Myself</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="smyk510-dept-pills">' +
          '<button type="button" class="smyk510-dept-pill' + (S510.taskDomain === 'PORTAL' ? ' active' : '') + '" onclick="window.setTaskFilterV510(\'DOMAIN\',\'PORTAL\')">🌐 Portal (' + esc(c.byDomain.PORTAL || 0) + ')</button>' +
          '<button type="button" class="smyk510-dept-pill' + (S510.taskDomain === 'TEAM' ? ' active' : '') + '" onclick="window.setTaskFilterV510(\'DOMAIN\',\'TEAM\')">🤝 Team (' + esc(c.byDomain.TEAM || 0) + ')</button>' +
          '<button type="button" class="smyk510-dept-pill' + (S510.taskDomain === 'GROWTH' ? ' active' : '') + '" onclick="window.setTaskFilterV510(\'DOMAIN\',\'GROWTH\')">📈 Growth (' + esc(c.byDomain.GROWTH || 0) + ')</button>' +
          '<button type="button" class="smyk510-dept-pill' + (S510.taskDomain === 'PERSONAL' ? ' active' : '') + '" onclick="window.setTaskFilterV510(\'DOMAIN\',\'PERSONAL\')">🔒 Personal (' + esc(c.byDomain.PERSONAL || 0) + ')</button>' +
          '<button type="button" class="smyk510-dept-pill' + (S510.taskDomain === 'ALL' ? ' active' : '') + '" onclick="window.setTaskFilterV510(\'DOMAIN\',\'ALL\')">All Categories</button>' +
        '</div>' +
        (projCards ? '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(195px,1fr));gap:10px;margin-bottom:14px;">' + projCards + '</div>' : '') +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;background:#f8fafc;padding:10px;border-radius:12px;border:1px solid #e2e8f0;">' +
          '<select id="smyk510NewTaskDomain" style="padding:7px 10px;border-radius:9px;border:1px solid #cbd5e1;font-weight:600;font-size:12.5px;">' +
            '<option value="PORTAL"' + (S510.taskDomain === 'PORTAL' ? ' selected' : '') + '>🌐 Portal</option>' +
            '<option value="TEAM"' + (S510.taskDomain === 'TEAM' ? ' selected' : '') + '>🤝 Team</option>' +
            '<option value="GROWTH"' + (S510.taskDomain === 'GROWTH' ? ' selected' : '') + '>📈 Growth</option>' +
            '<option value="PERSONAL"' + (S510.taskDomain === 'PERSONAL' ? ' selected' : '') + '>🔒 Personal (Private)</option>' +
          '</select>' +
          '<input id="smyk510NewTaskTitle" placeholder="Add a task for Portal, Team, Growth, or Personal..." style="flex:1 1 260px;padding:7px 12px;border-radius:9px;border:1px solid #cbd5e1;font-size:13px;">' +
          '<input id="smyk510NewTaskAssignee" placeholder="Assignee email (leave blank for self)" style="width:220px;padding:7px 10px;border-radius:9px;border:1px solid #cbd5e1;font-size:12.5px;">' +
          '<button type="button" class="smyk510-dock-btn active" onclick="window.quickAddTaskV510()">➕ Add Task</button>' +
        '</div>' +
        '<table class="smyk510-clean-table"><thead><tr><th>Done</th><th>Domain</th><th>Task</th><th>Assigned To</th><th>Assigned By</th><th>Status</th></tr></thead><tbody>' +
        (list.length ? list.slice(0, 80).map(function (t) {
          var isDone = t.status === 'Done';
          return '<tr style="' + (isDone ? 'opacity:0.58;' : '') + '">' +
            '<td><input type="checkbox"' + (isDone ? ' checked' : '') + ' onchange="window.toggleTaskDoneV510(\'' + esc(t.taskId) + '\',\'' + esc(t.status) + '\')"></td>' +
            '<td><span style="font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;background:#eef2ff;color:#0071e3;">' + esc(t.domain) + '</span></td>' +
            '<td><strong style="' + (isDone ? 'text-decoration:line-through;' : '') + '">' + esc(t.title) + '</strong><div style="font-size:11px;color:#64748b;">' + esc(t.taskId) + ' · ' + esc(t.projectName) + '</div></td>' +
            '<td>' + esc(t.assigneeName || t.assigneeEmail || 'Self') + '</td>' +
            '<td>' + esc(t.createdByName || 'Self') + '</td>' +
            '<td><strong>' + esc(t.status) + '</strong></td></tr>';
        }).join('') : '<tr><td colspan="6" style="text-align:center;padding:20px;color:#64748b;">No tasks match this filter — add one above!</td></tr>') +
        '</tbody></table>' +
      '</div>';
  }

  // -------------------------------------------------------------------------
  // Executive Brand-Owned Sales & Franchise Sales Hero on Home Dashboard
  // -------------------------------------------------------------------------
  window.setExecSalesPeriodV510 = function (pk) {
    S510.salesPeriod = pk;
    renderExecutiveSalesHeroDomV510();
  };

  S510.fullPerfEnvelope = null;
  S510.showLegacyTables = false;

  window.celebratePositiveStepV540 = function (msg) {
    var toast = document.getElementById('smyk540JoyToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'smyk540JoyToast';
      toast.style.cssText = 'position:fixed;bottom:22px;left:50%;transform:translateX(-50%);z-index:26000;padding:11px 20px;border-radius:999px;background:linear-gradient(135deg,#065f46,#059669);color:#fff;font:700 13px/1.4 -apple-system,BlinkMacSystemFont,Inter,sans-serif;box-shadow:0 14px 34px rgba(5,150,105,0.35);transition:opacity 0.25s ease;';
      document.body.appendChild(toast);
    }
    toast.innerHTML = msg;
    toast.style.opacity = '1';
    toast.style.display = 'block';
    clearTimeout(window.__smyk540JoyTimer);
    window.__smyk540JoyTimer = setTimeout(function () {
      toast.style.opacity = '0';
      setTimeout(function () { toast.style.display = 'none'; }, 260);
    }, 3400);
  };

  window.sendCheerInstantV540 = function (channel, targetName, branchName, targetEmail) {
    var labelMap = {
      BRANCH: '🏢 Send Victory Cheer to Branch "' + targetName + '"',
      ADDED_BY: '📞 Send Momentum Cheer to Added-By / IVR Star "' + targetName + '"',
      COUNSELOR: '🌟 Send Star Performer Cheer to "' + targetName + '"',
      OVERALL: '🚀 Broadcast Overall Samyak Cheer to ALL Centers & Teams'
    };
    var defMap = {
      BRANCH: 'Big applause to ' + targetName + ' for strong admissions, timely receipts & inspiring center energy!',
      ADDED_BY: 'Fantastic enquiry connect & follow-through, ' + targetName + '! Every student journey starts with your warmth!',
      COUNSELOR: 'Superb career guidance & student care, ' + targetName + ' — keep shining!',
      OVERALL: 'Super proud of every Samyak Branch, Added-By IVR Member, Counselor, Faculty & HQ Team — keep up the winning momentum!'
    };
    var customMsg = window.prompt((labelMap[channel] || 'Send Cheer') + '\n(Edit message or press OK to send immediately):', defMap[channel] || defMap.BRANCH);
    if (!customMsg || customMsg.trim().length < 3) return;
    callRpc('sendMultiChannelCheerV540', [getCreds(), {
      channel: channel,
      targetName: targetName,
      branch: branchName || targetName,
      targetEmail: targetEmail || '',
      message: customMsg.trim()
    }], function (res) {
      window.celebratePositiveStepV540((res && res.message) ? (res.message + ' · +20 Momentum Pts!') : '🎉 Cheer broadcasted live!');
      refreshGreenTieDataQuietlyV531(false);
    }, function (err) { window.alert(err); });
  };

  window.toggleDetailedPerfTablesV540 = function () {
    S510.showLegacyTables = !S510.showLegacyTables;
    if (document.body) document.body.classList.toggle('smyk540-show-legacy-tables', S510.showLegacyTables);
    renderExecutiveSalesHeroDomV510();
  };

  window.quickJumpSearchFromPulseV540 = function (ev) {
    if (ev && ev.key && ev.key !== 'Enter') return;
    var inp = document.getElementById('smyk540PulseQuickSearch');
    var q = inp ? String(inp.value || '').trim() : '';
    if (!q) { window.runDockShortcutV510('COURSES_132'); return; }
    if (/^\d{4}[-\s]?\d{3,6}$/.test(q) || /^\d{10}$/.test(q)) {
      if (typeof window.openStudent360WorkspaceV610 === 'function') {
        window.openStudent360WorkspaceV610(q);
        return;
      }
      window.runDockShortcutV510('STUDENTS');
      setTimeout(function () {
        if (typeof window.runStudentSearch === 'function') window.runStudentSearch(q);
      }, 180);
    } else {
      window.runDockShortcutV510('COURSES_132');
    }
  };

  function loadAndMountExecutiveSalesHeroV510() {
    var flags = getRoleFlags();
    if (!flags.loggedIn || !flags.canSeeBrandOwned) return;
    if (S510.perfPayload) {
      renderExecutiveSalesHeroDomV510();
      return;
    }
    callRpc('fetchPerformanceHomeFastV7', [getCreds(), false], function (res) {
      if (res && res.perf && res.perf.executiveSalesSplit) {
        S510.fullPerfEnvelope = res;
        S510.perfPayload = res.perf;
        renderExecutiveSalesHeroDomV510();
      }
    });
  }

  function sweepLegacyFloatingPillsAndOtpV542() {
    var otpBox = document.getElementById('gmailOtpLoginWrapV102');
    if (otpBox && otpBox.getAttribute('data-admin-open') !== '1') {
      otpBox.style.setProperty('display', 'none', 'important');
    }
    var btns = document.querySelectorAll('button, a, div');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (!b || b.closest('.top-bar') || b.closest('#smyk510MenuPopover') || b.closest('#smyk531GreenTieModalBackdrop')) continue;
      var cs = b.style && b.style.cssText ? b.style.cssText : '';
      if (/position\s*:\s*fixed/i.test(cs) && /bottom/i.test(cs)) {
        var tx = String(b.textContent || '');
        if (/My Action|Solution Workbench|Franchise Onboarding|Green Tie/i.test(tx)) {
          b.style.setProperty('display', 'none', 'important');
        }
      }
    }
  }

  function renderExecutiveSalesHeroDomV510() {
    if (window.__SMYK_STAGE_LOCKED_V670__ && window.__smykActiveStageV670 && window.__smykActiveStageV670 !== 'HOME') {
      var h0 = document.getElementById('smyk510ExecSalesHero');
      if (h0) h0.style.setProperty('display', 'none', 'important');
      return;
    }
    sweepLegacyFloatingPillsAndOtpV542();
    var existingHero = document.getElementById('smyk510ExecSalesHero');
    var pw44 = document.getElementById('ws-partner-v44');
    var partnerOpen = Boolean(pw44 && pw44.style.display !== 'none' && pw44.offsetParent !== null);
    var stObj2 = getPortalStateObj();
    var wsCur = (stObj2 && stObj2.workspace) || 'ops';
    var st = (stObj2 && stObj2.subTab) || 'performance_home';
    if (S510.activePillar !== 'DASHBOARD' || partnerOpen || (wsCur && wsCur !== 'ops') || (st && st !== 'performance_home')) {
      if (existingHero) existingHero.style.setProperty('display', 'none', 'important');
      return;
    }
    var flags = getRoleFlags();
    if (!flags.loggedIn || !flags.canSeeBrandOwned || !S510.perfPayload || !S510.perfPayload.executiveSalesSplit) return;
    if (existingHero) existingHero.style.removeProperty('display');

    // Remove any bottom-right floating remnants immediately
    /* smyk543-sweep-floating-my-actions */ ['smyk48FranLauncherPill', 'smykCompFab277', 'smyk532FloatingMyActions'].forEach(function (fid) {
      var fel = document.getElementById(fid);
      if (fel) fel.style.setProperty('display', 'none', 'important');
    });

    var host = document.getElementById('genericRichWrap') || document.getElementById('portalApp');
    if (!host) return;
    var hero = document.getElementById('smyk510ExecSalesHero');
    if (!hero) {
      hero = document.createElement('div');
      hero.id = 'smyk510ExecSalesHero';
      host.insertBefore(hero, host.firstChild);
    }

    var u = getUser() || {};
    var firstName = String(u.staffName || u.name || u.email || 'Champion').replace(/\([^)]*\)/g, '').replace(/^[A-Z]{2,4}\s*-\s*/i, '').trim().split(/\s+/)[0] || 'Champion';
    var pulse = S510.greenTiePulse;
    var own = (pulse && pulse.ownership) || { ownershipPct: 0, doneMissions: [], missions: [], streakDays: 1, momentumPts: 0 };
    var appreciations = (pulse && pulse.appreciations) || [];
    var latestCheer = appreciations[0] || null;

    var split = S510.perfPayload.executiveSalesSplit;
    var pk = S510.salesPeriod || 'currentMonth';
    var pd = (split.periods && split.periods[pk]) || (split.periods && split.periods.currentMonth);
    if (!pd) return;

    var bo = pd.brandOwned || {};
    var fr = pd.franchisePartner || {};
    var proPct = bo.proRataBenchmarkRs > 0 ? Math.min(100, Math.round((bo.revenueRs / bo.proRataBenchmarkRs) * 100)) : 0;

    // Sort top BO centers cleanly by Revenue so visual bar lengths always match rank order!
    var boCentersSorted = (bo.topCenters || []).slice().sort(function (a, b) { return (b.revenueRs || 0) - (a.revenueRs || 0); });
    var frCentersSorted = (fr.topCenters || []).slice().sort(function (a, b) { return (b.revenueRs || 0) - (a.revenueRs || 0); });
    var maxBoBar = Math.max(1, boCentersSorted.length ? (boCentersSorted[0].revenueRs || 1) : 1);
    var maxFrBar = Math.max(1, frCentersSorted.length ? (frCentersSorted[0].revenueRs || 1) : 1);

    // Pull Top Added-By / IVR Stars & Top Counselors for 4-Way Instant Cheers!
    var addBucket = (S510.perfPayload.addedByRankings && S510.perfPayload.addedByRankings[pk]) || (S510.perfPayload.addedByRankings && S510.perfPayload.addedByRankings.currentMonth) || {};
    var topAddedList = (addBucket.byCount || addBucket.byMoney || []).slice(0, 4);
    var cnsBucket = (S510.perfPayload.counselorRankings && S510.perfPayload.counselorRankings[pk]) || (S510.perfPayload.counselorRankings && S510.perfPayload.counselorRankings.currentMonth) || {};
    var topCounselorList = (cnsBucket.byMoney || cnsBucket.byCount || []).slice(0, 4);

    // Inline 3-Step Daily Ownership Missions right inside Greeting Banner
    var inlineMissions = (own.missions || []).slice(0, 3).map(function (m) {
      var done = (own.doneMissions || []).indexOf(m.id) !== -1;
      return '<button type="button" onclick="window.toggleMyGreenTieMissionV531(\'' + esc(m.id) + '\')" style="appearance:none;border:1px solid ' + (done ? '#059669' : '#cbd5e1') + ';background:' + (done ? '#059669' : '#ffffff') + ';color:' + (done ? '#ffffff' : '#1e293b') + ';padding:5px 11px;border-radius:999px;font-size:11.8px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:5px;">' +
        '<span>' + (done ? '✓' : '○') + '</span><span>' + esc(m.title) + '</span></button>';
    }).join('');

    var nextHeroHtml =
      /* 1. Warm Personal Ownership & Search Strip */
      '<div class="smyk540-joy-banner">' +
        '<div>' +
          '<div style="font-size:18px;font-weight:800;color:#0f172a;letter-spacing:-0.02em;">✨ Welcome, ' + esc(firstName) + ' — Let\'s Make Today Count!</div>' +
          '<div style="font-size:12.2px;color:#475569;margin-top:3px;">Tick your 3 daily focus steps to earn your <b>100% Samyak Green Tie</b> (' + esc(own.ownershipPct || 0) + '% done · 🔥 ' + esc(own.streakDays || 1) + 'd streak):</div>' +
          (inlineMissions ? '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">' + inlineMissions + '</div>' : '') +
        '</div>' +
        '<div style="display:flex;flex-direction:column;align-items:flex-end;gap:7px;min-width:260px;flex:1 1 260px;max-width:380px;">' +
          '<div style="display:flex;width:100%;gap:6px;">' +
            '<input id="smyk540PulseQuickSearch" type="search" placeholder="🔍 Search 177 courses, student ID or mobile..." onkeydown="window.quickJumpSearchFromPulseV540(event)" style="flex:1;padding:8px 12px;border-radius:999px;border:1px solid #cbd5e1;background:#fff;font-size:12.5px;" />' +
            '<button type="button" class="smyk510-seg-btn active" style="border-radius:999px;padding:7px 13px;" onclick="window.quickJumpSearchFromPulseV540()">Go</button>' +
          '</div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            '<button type="button" class="smyk540-cheer-mini-btn" onclick="window.sendCheerInstantV540(\'OVERALL\',\'All Samyak Centers &amp; HQ Teams\',\'Pan-India Network\',\'\')">🚀 Broadcast Overall Cheer</button>' +
            '<button type="button" class="smyk540-cheer-mini-btn" onclick="window.openGreenTieTrackerV531(\'EVERYONE\')">👔 Everyone\'s Green Tie →</button>' +
          '</div>' +
        '</div>' +
      '</div>' +

      /* 2. Live Appreciation & Cheers Marquee */
      (latestCheer ? (
        '<div class="smyk540-cheers-ticker">' +
          '<div><strong>' + esc(latestCheer.badgeLabel) + '</strong> for <b>' + esc(latestCheer.toName) + '</b>: "' + esc(latestCheer.message) + '" <span style="opacity:0.75;">— ' + esc(latestCheer.fromName) + '</span></div>' +
          '<button type="button" class="smyk540-cheer-mini-btn" onclick="window.openGreenTieTrackerV531(\'MY_TIE\')">View All Cheers →</button>' +
        '</div>'
      ) : '') +

      /* 3. Period Controls & Benchmark Header */
      '<div class="smyk510-hero-top">' +
        '<div>' +
          '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
            '<span style="font-size:17px;font-weight:800;color:#1d1d1f;letter-spacing:-0.02em;">📊 Brand-Owned &amp; Franchise Sales Pulse</span>' +
            '<span style="background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;padding:2px 9px;border-radius:999px;font-size:11px;font-weight:700;">✓ Verified Math</span>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
          '<div class="smyk510-seg-group">' +
            '<button type="button" class="smyk510-seg-btn' + (pk === 'currentMonth' ? ' active' : '') + '" onclick="window.setExecSalesPeriodV510(\'currentMonth\')">This Month (Dec)</button>' +
            '<button type="button" class="smyk510-seg-btn' + (pk === 'today' ? ' active' : '') + '" onclick="window.setExecSalesPeriodV510(\'today\')">Today</button>' +
            '<button type="button" class="smyk510-seg-btn' + (pk === 'thisWeek' ? ' active' : '') + '" onclick="window.setExecSalesPeriodV510(\'thisWeek\')">This Week</button>' +
            '<button type="button" class="smyk510-seg-btn' + (pk === 'lastMonth' ? ' active' : '') + '" onclick="window.setExecSalesPeriodV510(\'lastMonth\')">Last Month (Nov)</button>' +
          '</div>' +
          (flags.isCmd ? '<button type="button" class="smyk510-dock-btn" style="padding:5px 10px;font-size:12px;border:1px solid #e2e8f0;background:#fff;" onclick="if(window.openFounderBenchmarkPlannerV268)window.openFounderBenchmarkPlannerV268()">🎯 Benchmarks</button>' : '') +
          '<button type="button" class="smyk510-seg-btn" style="border:1px solid #e2e8f0;background:#fff;" onclick="window.toggleDetailedPerfTablesV540()">' + (S510.showLegacyTables ? '▴ Hide Detailed Tables' : '▾ Detailed Tables') + '</button>' +
        '</div>' +
      '</div>' +

      /* 4. Brand-Owned Sales & Franchise Sales Side-by-Side Cards (With 1-Click Branch Cheers!) */
      '<div class="smyk510-sales-grid">' +
        '<div class="smyk510-sales-card bo">' +
          '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">' +
            '<div>' +
              '<div style="font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:#0071e3;">🏢 Brand-Owned Sales (' + esc(bo.centerCount || 27) + ' Centers)</div>' +
              '<div style="font-size:27px;font-weight:800;color:#1d1d1f;margin-top:2px;letter-spacing:-0.02em;">' + fmtInr(bo.revenueRs) + '</div>' +
              '<div style="font-size:12px;color:#6e6e73;margin-top:2px;"><strong>' + esc(bo.admissionsCount || 0) + '</strong> New Admissions · <strong>' + esc(bo.dueCount || 0) + '</strong> Due Receipts</div>' +
            '</div>' +
            '<div style="text-align:right;">' +
              '<div style="font-size:11px;font-weight:700;color:#047857;">Incentive Pool (' + esc(bo.earningCentersCount || 0) + ' Earning)</div>' +
              '<div style="font-size:18px;font-weight:800;color:#059669;">' + fmtInr(bo.totalIncentiveRs) + '</div>' +
              '<div style="font-size:11px;color:#64748b;">Monthly Bmk: ' + fmtInr(bo.monthlyBenchmarkRs) + '</div>' +
            '</div>' +
          '</div>' +
          '<div style="margin:10px 0 12px;">' +
            '<div style="display:flex;justify-content:space-between;font-size:11px;color:#475569;margin-bottom:4px;"><span>Pro-Rata Benchmark Pace (' + fmtInr(bo.proRataBenchmarkRs) + ')</span><strong>' + proPct + '%</strong></div>' +
            '<div class="smyk510-bar-track"><div class="smyk510-bar-fill" style="width:' + proPct + '%;"></div></div>' +
          '</div>' +
          boCentersSorted.map(function (c, i) {
            var w = Math.max(6, Math.round(((c.revenueRs || 0) / maxBoBar) * 100));
            var sb = String(c.branch || '').replace(/^[A-Z]{2}\s*-\s*/i, '');
            var cleanBr = esc(sb).replace(/'/g, "\\'");
            return '<div class="smyk510-bar-row" style="grid-template-columns: minmax(198px, 230px) minmax(80px, 1fr) auto auto;">' +
              '<div style="font-weight:600;color:#1e293b;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="' + esc(sb) + '">#' + (i + 1) + ' ' + esc(sb) + '</div>' +
              '<div class="smyk510-bar-track"><div class="smyk510-bar-fill" style="width:' + w + '%;"></div></div>' +
              '<div style="font-weight:700;color:#0f172a;white-space:nowrap;">' + fmtInr(c.revenueRs) + (c.incentiveRs > 0 ? ' <span style="color:#059669;font-size:11px;">(+' + fmtInr(c.incentiveRs) + ')</span>' : '') + '</div>' +
              '<button type="button" class="smyk540-cheer-mini-btn" onclick="window.sendCheerInstantV540(\'BRANCH\',\'' + cleanBr + '\',\'' + cleanBr + '\',\'\')" title="Send Victory Cheer to ' + esc(sb) + '">🎉</button>' +
            '</div>';
          }).join('') +
        '</div>' +

        '<div class="smyk510-sales-card fr">' +
          '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">' +
            '<div>' +
              '<div style="font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:#059669;">🤝 Franchise &amp; Partner Sales (' + esc(fr.networkCenterCount || 148) + ' Network)</div>' +
              '<div style="font-size:27px;font-weight:800;color:#1d1d1f;margin-top:2px;letter-spacing:-0.02em;">' + fmtInr(fr.revenueRs) + '</div>' +
              '<div style="font-size:12px;color:#6e6e73;margin-top:2px;"><strong>' + esc(fr.admissionsCount || 0) + '</strong> Admissions · <strong>' + esc(fr.dueCount || 0) + '</strong> Dues · <strong>' + esc(fr.reportingCenters || 0) + '</strong> Active</div>' +
            '</div>' +
            '<div style="display:flex;flex-direction:column;gap:5px;align-items:flex-end;">' +
              '<button type="button" class="smyk510-seg-btn active" style="border:1px solid #a7f3d0;color:#047857;" onclick="window.runDockShortcutV510(\'PARTNER_360\')">Partners 360 →</button>' +
              '<button type="button" class="smyk510-seg-btn" onclick="window.runDockShortcutV510(\'FRANCHISE_INTEL\')">Onboarding Go-Live ↗</button>' +
            '</div>' +
          '</div>' +
          '<div style="margin-top:14px;">' +
            (frCentersSorted.length ? frCentersSorted.map(function (c, i) {
              var w = Math.max(6, Math.round(((c.revenueRs || 0) / maxFrBar) * 100));
              var sb = String(c.branch || '').replace(/^[A-Z]{2}\s*-\s*/i, '');
              var cleanBr = esc(sb).replace(/'/g, "\\'");
              return '<div class="smyk510-bar-row" style="grid-template-columns: minmax(198px, 230px) minmax(80px, 1fr) auto auto;">' +
                '<div style="font-weight:600;color:#1e293b;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="' + esc(sb) + '">#' + (i + 1) + ' ' + esc(sb) + '</div>' +
                '<div class="smyk510-bar-track"><div class="smyk510-bar-fill fr" style="width:' + w + '%;"></div></div>' +
                '<div style="font-weight:700;color:#065f46;white-space:nowrap;">' + fmtInr(c.revenueRs) + '</div>' +
                '<button type="button" class="smyk540-cheer-mini-btn" onclick="window.sendCheerInstantV540(\'BRANCH\',\'' + cleanBr + '\',\'' + cleanBr + '\',\'\')" title="Send Victory Cheer to ' + esc(sb) + '">🎉</button>' +
              '</div>';
            }).join('') : '<div style="padding:18px 0;color:#64748b;font-size:12.5px;">Switch to This Month or Last Month to inspect partner center leaders.</div>') +
          '</div>' +
        '</div>' +
      '</div>' +

      /* 5. Energizing 3-Pillar Champions & Instant Cheers Board (Added-By/IVR · Star Counselors · Quick Do-Work) */
      '<div class="smyk540-champions-grid">' +
        '<div class="smyk540-champ-card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
            '<div style="font-size:13px;font-weight:800;color:#0f172a;">📞 Top Added-By &amp; IVR Stars</div>' +
            '<span style="font-size:11px;color:#059669;font-weight:700;">Lead → Walk-In Spark</span>' +
          '</div>' +
          (topAddedList.length ? topAddedList.map(function (a, idx) {
            var nm = esc(a.name || '').replace(/'/g, "\\'");
            var br = esc(a.branches || 'HQ IVR').replace(/'/g, "\\'");
            return '<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid #f1f5f9;font-size:12.3px;">' +
              '<div style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"><b>#' + (idx + 1) + ' ' + esc(a.name) + '</b> <span style="color:#64748b;font-size:11.2px;">· ' + esc(a.count || 0) + ' walk-ins</span></div>' +
              '<button type="button" class="smyk540-cheer-mini-btn" onclick="window.sendCheerInstantV540(\'ADDED_BY\',\'' + nm + '\',\'' + br + '\',\'\')">⚡ Cheer</button>' +
            '</div>';
          }).join('') : '<div style="font-size:12px;color:#64748b;padding:8px 0;">IVR &amp; Added-By conversions appear live here.</div>') +
        '</div>' +

        '<div class="smyk540-champ-card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
            '<div style="font-size:13px;font-weight:800;color:#0f172a;">🌟 Star Counseling Closers</div>' +
            '<span style="font-size:11px;color:#0071e3;font-weight:700;">Career Guidance</span>' +
          '</div>' +
          (topCounselorList.length ? topCounselorList.map(function (c, idx) {
            var nm = esc(c.name || '').replace(/'/g, "\\'");
            var br = esc(c.branches || '').replace(/'/g, "\\'");
            return '<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid #f1f5f9;font-size:12.3px;">' +
              '<div style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"><b>#' + (idx + 1) + ' ' + esc(c.name) + '</b> <span style="color:#64748b;font-size:11.2px;">· ' + fmtInr(c._amt || 0) + '</span></div>' +
              '<button type="button" class="smyk540-cheer-mini-btn" onclick="window.sendCheerInstantV540(\'COUNSELOR\',\'' + nm + '\',\'' + br + '\',\'\')">🏅 Cheer</button>' +
            '</div>';
          }).join('') : '<div style="font-size:12px;color:#64748b;padding:8px 0;">Counselor rankings update automatically on every admission.</div>') +
        '</div>' +

        '<div class="smyk540-champ-card" style="background:linear-gradient(180deg,#f8fafc,#ffffff);">' +
          '<div style="font-size:13px;font-weight:800;color:#0f172a;margin-bottom:8px;">🚀 1-Click Everyday Actions</div>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;">' +
            '<button type="button" class="smyk510-seg-btn active" style="text-align:left;padding:8px 10px;border:1px solid #e2e8f0;" onclick="if(window.openStudent360WorkspaceV610)window.openStudent360WorkspaceV610(\'\')">🎓 Student 360° Actions</button>' +
            '<button type="button" class="smyk510-seg-btn active" style="text-align:left;padding:8px 10px;border:1px solid #e2e8f0;" onclick="window.runDockShortcutV510(\'NEW_ADM\')">＋ Admission (📷 Scan)</button>' +
            '<button type="button" class="smyk510-seg-btn active" style="text-align:left;padding:8px 10px;border:1px solid #e2e8f0;" onclick="if(window.openEcosystemHubV610)window.openEcosystemHubV610(\'\')">🏢 Operations Hub (8)</button>' +
            '<button type="button" class="smyk510-seg-btn active" style="text-align:left;padding:8px 10px;border:1px solid #e2e8f0;" onclick="window.runDockShortcutV510(\'COURSES_132\')">📚 132 Brochures</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    if (hero.getAttribute('data-sig') !== nextHeroHtml) {
      hero.setAttribute('data-sig', nextHeroHtml);
      hero.innerHTML = nextHeroHtml;
    }
  }

  // -------------------------------------------------------------------------
  // Render Top Apple Mac-Dock + Menu Popover
  // -------------------------------------------------------------------------
  window.toggleSmyk510Menu = function (ev) {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    S510.menuOpen = !S510.menuOpen;
    renderMenuPopoverV510();
    var pop = document.getElementById('smyk510MenuPopover');
    if (pop) pop.classList.toggle('open', S510.menuOpen);
  };

  function renderMenuPopoverV510() {
    var flags = getRoleFlags();
    if (!flags.loggedIn) return;
    var pop = document.getElementById('smyk510MenuPopover');
    if (!pop) {
      pop = document.createElement('div');
      pop.id = 'smyk510MenuPopover';
      document.body.appendChild(pop);
    }

    function colHtml(title, catKey) {
      var items = SHORTCUT_CATALOG.filter(function (x) { return x.cat === catKey && x.allow(flags); });
      if (!items.length) return '';
      return '<div><div class="smyk510-menu-col-title">' + esc(title) + '</div>' +
        items.map(function (it) {
          return '<button type="button" class="smyk510-menu-item" onclick="window.runDockShortcutV510(\'' + esc(it.key) + '\')">' +
            '<span>' + it.icon + '</span><span>' + esc(it.label) + '</span></button>';
        }).join('') + '</div>';
    }

    var ctrlExtra =
      '<div><div class="smyk510-menu-col-title">Tasks &amp; Workspace</div>' +
        '<button type="button" class="smyk510-menu-item" onclick="closeMenu510And(function(){window.openGreenTieTrackerV531(\'MY_TIE\');})"><span>👔</span><span>Green Tie Fulfillment Tracker (My Tie &amp; Everyone)</span></button>' +
        '<button type="button" class="smyk510-menu-item" onclick="closeMenu510And(function(){window.openTasks4DStudioV510();})"><span>✅</span><span>Tasks (Portal · Team · Growth · Personal)</span></button>' +
        (flags.isLeadership ? '<button type="button" class="smyk510-menu-item" onclick="closeMenu510And(function(){window.openTeamActionsV510(\'AUTONOMOUS_LOG\');})"><span>🤖</span><span>Autonomous Engine Reference Log</span></button>' : '') +
        '<button type="button" class="smyk510-menu-item" onclick="closeMenu510And(function(){if(window.openAccountViewAsModalV490)window.openAccountViewAsModalV490();})"><span>👤</span><span>Account &amp; View As Role</span></button>' +
        '<button type="button" class="smyk510-menu-item" onclick="closeMenu510And(function(){if(window.cycleDensityModeV490)window.cycleDensityModeV490();})"><span>🖥</span><span>Switch Display Density</span></button>' +
        (flags.isCmd ? '<button type="button" class="smyk510-menu-item" onclick="closeMenu510And(function(){if(window.openFounderBenchmarkPlannerV268)window.openFounderBenchmarkPlannerV268();})"><span>🎯</span><span>Monthly Benchmark Planner</span></button>' : '') +
        (flags.isCmd ? '<button type="button" class="smyk510-menu-item" onclick="closeMenu510And(function(){if(window.openCmdControlCockpitV490)window.openCmdControlCockpitV490();})"><span>⚙️</span><span>CMD System Control (35 Rules)</span></button>' : '') +
      '</div>';

    pop.innerHTML = '<div class="smyk510-menu-grid">' +
      colHtml('Daily Forms', 'FORMS') +
      colHtml('Sales, Students & Centers', 'OPS') +
      colHtml('Finance, Classroom & HR', 'FIN_HR') +
      ctrlExtra +
    '</div>';
  }

  window.closeMenu510And = function (fn) {
    closeMenuV510();
    if (typeof fn === 'function') fn();
  };

  function bindClickableTopLeftLogo() {
    var brand = document.getElementById('topBrandGroupV123');
    if (brand && !brand.getAttribute('data-smyk510-home-bound')) {
      brand.setAttribute('data-smyk510-home-bound', '1');
      brand.title = 'Click anytime to return Home (Dashboard)';
      brand.onclick = function (ev) {
        if (ev && ev.preventDefault) ev.preventDefault();
        goSamyakHomeV510();
      };
    }
  }

  window.runAutonomousSelfAuditNowV530 = function () {
    var btn = document.getElementById('smyk530RunSelfAuditBtn');
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Auditing Portal & Sheets...'; }
    fetch('/api/v51/self-audit-now', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ creds: getCreds() })
    })
      .then(function (r) { return r.json(); })
      .then(function () { openTeamActionsV510('AUTONOMOUS_LOG'); })
      .catch(function () { if (btn) { btn.disabled = false; btn.textContent = '⚡ Run 360° Self-Audit Now'; } });
  };


  // -------------------------------------------------------------------------
  // v5.4.0 Dynamic On-Demand Lazy Module Chunk Loader (Zero-Bloat Unlimited Scale!)
  // Allows adding 10x+ future modules (/portal-cdn/chunks/*.js) with 0 KB added to boot!
  // -------------------------------------------------------------------------
  var _smykLoadedChunksV540 = {};
  window.smykLoadModuleChunkV540 = function (chunkKey, jsUrl, optCssUrl) {
    if (_smykLoadedChunksV540[chunkKey]) return _smykLoadedChunksV540[chunkKey];
    _smykLoadedChunksV540[chunkKey] = new Promise(function (resolve, reject) {
      if (optCssUrl && !document.querySelector('link[data-smyk-chunk="' + chunkKey + '"]')) {
        var lk = document.createElement('link');
        lk.rel = 'stylesheet';
        lk.href = optCssUrl;
        lk.setAttribute('data-smyk-chunk', chunkKey);
        document.head.appendChild(lk);
      }
      var sc = document.createElement('script');
      sc.src = jsUrl;
      sc.async = true;
      sc.setAttribute('data-smyk-chunk', chunkKey);
      sc.onload = function () { resolve(true); };
      sc.onerror = function (e) { delete _smykLoadedChunksV540[chunkKey]; reject(e); };
      document.body.appendChild(sc);
    });
    return _smykLoadedChunksV540[chunkKey];
  };

  // -------------------------------------------------------------------------
  // v5.4.0 Universal Role Hub: Pendencies · Recommendations · Approvals
  //        + Strict '🎯 Action Only By Me' vs '💬 Participate & Watch Only'
  // -------------------------------------------------------------------------
  S510.solutionData = null;
  S510.praBucket = 'ACTIONABLE';   // ACTIONABLE (Approvals+Pendencies) | RECOMMENDATIONS | ALL
  S510.praAuthority = 'DIRECT';    // DIRECT ('Action By Me') | PARTICIPATE ('Participate & Watch Only')
  S510.selectedProjectFilter = '';
  S510.activeRoleLensV532 = 'AUTO';

  window.filterTasksByProjectV532 = function (projName) {
    S510.selectedProjectFilter = (S510.selectedProjectFilter === projName) ? '' : projName;
    var panel = document.getElementById('smyk510Tasks4DPanel');
    if (panel) renderTasks4DPanelV510(panel);
  };

  window.setPraBucketV540 = function (b) {
    S510.praBucket = b || 'ALL';
    var panel = document.getElementById('smyk510MyActionsPanel');
    if (panel) renderSolutionWorkbenchV532(panel);
  };

  window.setPraAuthorityV540 = function (mode) {
    S510.praAuthority = (mode === 'PARTICIPATE') ? 'PARTICIPATE' : 'DIRECT';
    var panel = document.getElementById('smyk510MyActionsPanel');
    if (panel) renderSolutionWorkbenchV532(panel);
  };

  window.cmdDecideMoneyReqV532 = function (reqId, decision) {
    var remark = decision === 'REJECT'
      ? window.prompt('Enter reason for marking Not Approved:', 'Please verify receipt / proof')
      : 'Approved by CMD';
    if (remark === null) return;
    callRpc('decideFinancialChangeRequestV460', [getCreds(), { reqId: reqId, decision: decision, remark: remark }], function (res) {
      if (window.celebratePositiveStepV540) window.celebratePositiveStepV540('✅ ' + ((res && res.message) || 'Approved & Applied Everywhere!') + ' · +15 Ownership Pts');
      openMyActionsV510();
    }, function (err) { window.alert(err); });
  };

  window.decideDataCorrectionV532 = function (reqId, decision) {
    var note = decision === 'REJECT'
      ? window.prompt('Reason for rejecting correction:', 'Please attach supporting document')
      : 'Verified & Approved';
    if (note === null) return;
    callRpc('decideStudentDataCorrectionV490', [getCreds(), { reqId: reqId, decision: decision, remark: note }], function (res) {
      if (window.celebratePositiveStepV540) window.celebratePositiveStepV540('✅ ' + ((res && res.message) || 'Student Record Updated!') + ' · +15 Ownership Pts');
      openMyActionsV510();
    }, function (err) { window.alert(err); });
  };

  window.resolveFlagInlineV532 = function (flagId) {
    var note = window.prompt('Enter verified UTR / resolution details so everyone sees how this was solved:', 'Verified UTR & payment screenshot');
    if (!note || note.trim().length < 3) return;
    callRpc('resolveComplianceFlagItemV280', [getCreds(), { flagId: flagId, resolutionNote: note.trim() }], function (res) {
      if (window.celebratePositiveStepV540) window.celebratePositiveStepV540('✨ ' + ((res && res.message) || 'Flag Verified & Resolved!') + ' · +15 Ownership Pts');
      openMyActionsV510();
    }, function (err) { window.alert(err); });
  };

  window.ackSuspiciousAlertV532 = function (alertId) {
    var note = window.prompt('Explain what happened & confirm corrective action taken:', 'Reviewed & verified entry with center receipt');
    if (!note || note.trim().length < 3) return;
    callRpc('acknowledgeMyBehaviorAlertV285', [getCreds(), { alertId: alertId, userNote: note.trim() }], function (res) {
      if (window.celebratePositiveStepV540) window.celebratePositiveStepV540('✅ ' + ((res && res.message) || 'Marked Self-Corrected!'));
      openMyActionsV510();
    }, function (err) { window.alert(err); });
  };

  window.syncHeldFormsNowUiV532 = function () {
    callRpc('syncHeldFormsNowV532', [getCreds()], function (res) {
      if (window.celebratePositiveStepV540) window.celebratePositiveStepV540('🔄 Synced ' + ((res && res.syncedNow) || 0) + ' queued form(s) to Google Sheets!');
      openMyActionsV510();
    });
  };

  window.addParticipateNoteUiV540 = function (itemId, kind, ownerLbl) {
    var note = window.prompt('💬 Add helpful context/note for Action Owner (' + (ownerLbl || 'Owner') + ')\n(Shares context safely without taking someone else\'s approval action):', '');
    if (!note || note.trim().length < 3) return;
    callRpc('addParticipationNoteV540', [getCreds(), { itemId: itemId, kind: kind, note: note.trim() }], function (res) {
      if (window.celebratePositiveStepV540) window.celebratePositiveStepV540('💬 ' + ((res && res.message) || 'Context note shared with Action Owner!'));
      openMyActionsV510();
    }, function (err) { window.alert(err); });
  };

  window.runRecJumpV540 = function (jumpCode) {
    if (jumpCode === 'PULSE') return window.goSamyakHomeV510();
    if (jumpCode === 'TEAMS') return window.openTeamActionsV510();
    window.runDockShortcutV510(jumpCode);
  };

  function renderSolutionWorkbenchV532(panel) {
    if (!panel) return;
    var d = S510.solutionData;
    if (!d) {
      panel.innerHTML = '<div class="smyk510-panel-card" style="text-align:center;padding:32px;color:#64748b;font-weight:600;">Loading your Role Pendencies, Recommendations &amp; Approvals...</div>';
      return;
    }
    var c = d.counts || {};
    var v = d.viewer || {};
    var buckets = d.buckets || { pendencies: [], recommendations: [], approvals: [] };
    var curB = S510.praBucket || 'ALL';
    var curAuth = S510.praAuthority || 'DIRECT';

    var poolItems = [];
    if (curB === 'ACTIONABLE' || curB === 'ALL' || curB === 'APPROVALS') poolItems = poolItems.concat(buckets.approvals || []);
    if (curB === 'ACTIONABLE' || curB === 'ALL' || curB === 'PENDENCIES') poolItems = poolItems.concat(buckets.pendencies || []);
    if (curB === 'RECOMMENDATIONS' || curB === 'ALL') {
      if (curAuth === 'DIRECT') poolItems = poolItems.concat(buckets.recommendations || []);
    }

    var filtered = poolItems.filter(function (it) {
      if (it.bucket === 'RECOMMENDATIONS') return curAuth === 'DIRECT';
      var isDirect = (it.authorityMode === 'ACTION_OWNER' && !it.isObserverView && it.isPending);
      return curAuth === 'DIRECT' ? isDirect : !isDirect;
    });

    var cardsHtml = filtered.length ? filtered.slice(0, 60).map(function (it) {
      var isRec = it.bucket === 'RECOMMENDATIONS';
      var isActionOwner = Boolean(it.canExecuteAction && curAuth === 'DIRECT');
      var actBtns = '';

      if (isRec) {
        actBtns = '<button type="button" class="smyk510-dock-btn active" onclick="window.runRecJumpV540(\'' + esc(it.actionJump || 'PULSE') + '\')">' + esc(it.actionLabel || 'Act on Recommendation →') + '</button>';
      } else if (isActionOwner) {
        if (it.kind === 'CMD_MONEY_APPROVAL') {
          actBtns =
            '<button type="button" class="smyk510-dock-btn active" style="background:#059669;color:#fff;" onclick="window.cmdDecideMoneyReqV532(\'' + esc(it.id) + '\',\'APPROVE\')">✓ Approve &amp; Apply Everywhere</button>' +
            '<button type="button" class="smyk510-seg-btn" style="border:1px solid #fca5a5;color:#b91c1c;" onclick="window.cmdDecideMoneyReqV532(\'' + esc(it.id) + '\',\'REJECT\')">✕ Not Approved</button>';
        } else if (it.kind === 'DATA_CORRECTION') {
          actBtns =
            '<button type="button" class="smyk510-dock-btn active" onclick="window.decideDataCorrectionV532(\'' + esc(it.id) + '\',\'APPROVE\')">✓ Approve Correction</button>' +
            '<button type="button" class="smyk510-seg-btn" style="border:1px solid #fca5a5;color:#b91c1c;" onclick="window.decideDataCorrectionV532(\'' + esc(it.id) + '\',\'REJECT\')">✕ Reject</button>';
        } else if (it.kind === 'CERTIFICATE_GATE' || it.kind === 'HIRING_SLA') {
          actBtns = '<button type="button" class="smyk510-dock-btn active" onclick="window.runDockShortcutV510(\'' + esc(it.actionJump || 'CERTIFICATES') + '\')">✓ Open &amp; Complete Sign-Off →</button>';
        } else if (it.kind === 'COMPLIANCE_FLAG') {
          actBtns =
            (it.canMarkResolved ? '<button type="button" class="smyk510-dock-btn active" onclick="window.resolveFlagInlineV532(\'' + esc(it.id) + '\')">✓ Verify &amp; Resolve</button>' : '') +
            '<button type="button" class="smyk510-seg-btn active" onclick="if(window.openActionsAndFixesDrawerV45)window.openActionsAndFixesDrawerV45(\'FLAGS\')">🛠️ Submit My Fix →</button>';
        } else if (it.kind === 'SUSPICIOUS_ALERT' && it.isPending) {
          actBtns = '<button type="button" class="smyk510-dock-btn active" style="background:#dc2626;color:#fff;" onclick="window.ackSuspiciousAlertV532(\'' + esc(it.id) + '\')">✓ Log Fix &amp; Acknowledge</button>';
        } else if (it.kind === 'HELD_FORM_SYNC') {
          actBtns = '<button type="button" class="smyk510-dock-btn active" onclick="window.syncHeldFormsNowUiV532()">🔄 Sync to Sheet Now</button>';
        }
      } else {
        /* PARTICIPATE & WATCH ONLY MODE — Zero Approve/Mutate buttons! */
        var cleanTarget = esc(it.branch || it.actionOwnerLabel || 'Team').replace(/'/g, "\\'");
        actBtns =
          '<button type="button" class="smyk510-seg-btn active" style="border:1px solid #cbd5e1;" onclick="window.addParticipateNoteUiV540(\'' + esc(it.id) + '\',\'' + esc(it.kind || '') + '\',\'' + esc(it.actionOwnerLabel || 'Action Owner').replace(/'/g, "\\'") + '\')">💬 Add Helpful Note</button>' +
          '<button type="button" class="smyk540-cheer-mini-btn" onclick="window.sendCheerInstantV540(\'BRANCH\',\'' + cleanTarget + '\',\'' + cleanTarget + '\',\'\')">🎉 Cheer / Encourage</button>';
      }

      var bucketBadge = isRec
        ? '<span style="font-size:11px;font-weight:800;padding:2px 9px;border-radius:999px;background:#ecfdf5;color:#047857;">💡 RECOMMENDATION</span>'
        : (it.bucket === 'APPROVALS'
          ? '<span style="font-size:11px;font-weight:800;padding:2px 9px;border-radius:999px;background:#eff6ff;color:#1d4ed8;">✅ APPROVAL</span>'
          : '<span style="font-size:11px;font-weight:800;padding:2px 9px;border-radius:999px;background:#fef3c7;color:#b45309;">⚡ PENDENCY</span>');

      var ownerChip = (curAuth === 'PARTICIPATE')
        ? '<span style="font-size:11px;font-weight:700;padding:2px 9px;border-radius:999px;background:#f1f5f9;color:#475569;">🔒 Action Owner: ' + esc(it.actionOwnerLabel || 'Assigned Role') + ' (Participate Only)</span>'
        : (it.status ? '<span style="font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;background:#f8fafc;color:#334155;border:1px solid #e2e8f0;">' + esc(it.status) + '</span>' : '');

      var cardBg = (curAuth === 'PARTICIPATE') ? 'background:#f8fafc;border-style:dashed;' : (isRec ? 'background:linear-gradient(180deg,#f0fdf4,#ffffff);border-color:#bbf7d0;' : '');

      return '<div class="smyk532-sol-card" style="' + cardBg + '">' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;">' +
          '<div>' +
            '<div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">' +
              bucketBadge + ownerChip +
              '<strong style="font-size:14.5px;color:#0f172a;">' + esc(it.title) + '</strong>' +
            '</div>' +
            (it.participateHint && curAuth === 'PARTICIPATE'
              ? '<div style="font-size:11.6px;color:#0369a1;margin-top:4px;font-weight:600;">ℹ️ ' + esc(it.participateHint) + '</div>'
              : (it.stakeholders ? '<div style="font-size:11.4px;color:#64748b;margin-top:3px;">👁️ Shared visibility: <b>' + esc(it.stakeholders) + '</b></div>' : '')) +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' + actBtns + '</div>' +
        '</div>' +
        '<div class="smyk532-www-grid">' +
          '<div class="smyk532-www-box"><div class="smyk532-www-lbl" style="color:#dc2626;">🔴 Why (Reason &amp; Opportunity)</div><div style="color:#1e293b;">' + esc(it.why) + '</div></div>' +
          '<div class="smyk532-www-box"><div class="smyk532-www-lbl" style="color:#059669;">🟢 What (Next Step)</div><div style="color:#1e293b;">' + esc(it.what) + '</div></div>' +
          '<div class="smyk532-www-box"><div class="smyk532-www-lbl" style="color:#0071e3;">📍 Where (Desk &amp; Record)</div><div style="color:#1e293b;">' + esc(it.where) + '</div></div>' +
        '</div>' +
      '</div>';
    }).join('') : (
      curAuth === 'DIRECT'
        ? '<div style="padding:28px 24px;border-radius:20px;background:linear-gradient(180deg,#ffffff 0%,#f8fafc 100%);border:1px solid rgba(15,23,42,0.07);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;">' +
            '<div>' +
              '<div style="font-size:17px;font-weight:800;color:#0f172a;letter-spacing:-0.015em;">✨ Inbox Zero — 0 Decisions Waiting On Your Personal Approval</div>' +
              '<div style="font-size:13px;color:#64748b;margin-top:4px;">Routine verified items run autonomously, and department-owned queues are active under <b>Team Actions</b>.</div>' +
            '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
              '<button type="button" class="smyk510-seg-btn active" style="border:1px solid #cbd5e1;background:#fff;" onclick="window.openTeamActionsV510()">Open Team Actions →</button>' +
              ((c.recommendationsCount || 0) > 0 ? '<button type="button" class="smyk510-seg-btn" style="border:1px solid #bbf7d0;background:#f0fdf4;color:#047857;" onclick="window.setPraAuthorityV540(\'DIRECT\');window.setPraBucketV540(\'RECOMMENDATIONS\')">💡 View Growth Ideas (' + esc(c.recommendationsCount || 0) + ')</button>' : '') +
            '</div>' +
          '</div>'
        : '<div style="text-align:center;padding:28px;color:#475569;font-weight:600;background:#f8fafc;border-radius:16px;border:1px dashed #cbd5e1;">No cross-team Participate / Watch items in this bucket right now.</div>'
    );

    var pNotices = d.myPersonalNotices || [];
    var aaSum = d.autoApprovalSummary || {};
    var userNoticeHtml = '';
    if (pNotices.length > 0 && !(v && v.isCmd)) {
      userNoticeHtml =
        '<div id="smyk640UserAccountabilityBanner">' +
          '<div>' +
            '<div style="font-weight:800;color:#92400e;font-size:13.2px;">👋 Quick Attention Needed on Your Account (' + pNotices.length + '): ' + esc(pNotices[0].title) + '</div>' +
            '<div style="color:#475569;margin-top:2px;">' + esc(pNotices[0].whatWeNoticed) + ' &nbsp;·&nbsp; <strong style="color:#065f46;">How to fix: ' + esc(pNotices[0].howToBeGood) + '</strong></div>' +
          '</div>' +
          '<button type="button" class="smyk510-dock-btn active" onclick="if(window.openActionsAndFixesDrawerV45)window.openActionsAndFixesDrawerV45(\'FLAGS\')">Fix in 1 Step →</button>' +
        '</div>';
    } else if (v && v.isCmd && Number(aaSum.autoApprovedTotal || 0) > 0) {
      userNoticeHtml =
        '<div style="margin-bottom:12px;padding:10px 14px;border-radius:12px;background:#f0fdf4;border:1px solid #bbf7d0;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;font-size:12.5px;color:#166534;">' +
          '<div>✅ <b>CMD Focus Active:</b> Only decisions requiring <b>your personal approval</b> appear below. <b>' + esc(aaSum.autoApprovedTotal) + ' safe items</b> were automatically verified &amp; approved, and all department items are routed to module sub-tabs in <b>Team Actions</b>.</div>' +
          '<button type="button" class="smyk510-seg-btn active" style="border:1px solid #86efac;background:#fff;color:#166534;" onclick="window.openTeamActionsV510(\'AUTO_APPROVED_LOG\')">Inspect Auto-Approved Log (' + esc(aaSum.autoApprovedTotal) + ') →</button>' +
        '</div>';
    }
    panel.innerHTML =
      '<div class="smyk510-panel-card">' +
        userNoticeHtml +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid #eef2f6;">' +
          '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
            '<h2 style="margin:0;font-size:20px;font-weight:800;letter-spacing:-0.02em;color:#0f172a;">⚡ My Actions</h2>' +
            '<span style="font-size:11px;font-weight:700;padding:3px 10px;border-radius:999px;background:#f1f5f9;color:#334155;">' + esc(d.roleCode || 'TEAM') + '</span>' +
          '</div>' +
          '<div style="display:flex;gap:7px;flex-wrap:wrap;">' +
            (v.canRaiseFinancialReq ? '<button type="button" class="smyk510-seg-btn" style="border:1px solid #cbd5e1;background:#fff;" onclick="if(window.openActionsAndFixesDrawerV45)window.openActionsAndFixesDrawerV45(\'FIN_APPROVALS\')">+ Money / Ledger Req</button>' : '') +
            '<button type="button" class="smyk510-seg-btn" style="border:1px solid #e2e8f0;background:#fff;" onclick="if(window.openActionsAndFixesDrawerV45)window.openActionsAndFixesDrawerV45(\'CORRECTIONS\')">+ Student Fix</button>' +
            '<button type="button" class="smyk510-seg-btn" style="border:1px solid #e2e8f0;background:#fff;" onclick="if(window.openReadOnlySubmittedModalV45)window.openReadOnlySubmittedModalV45(\'ALL\')">Submitted Forms</button>' +
          '</div>' +
        '</div>' +
        '<div id="smyk650MyActionsSingleSegBar" style="display:inline-flex;flex-wrap:wrap;gap:4px;padding:4px;border-radius:12px;background:#f1f5f9;margin-bottom:16px;">' +
          '<button type="button" class="smyk510-seg-btn' + (curAuth === 'DIRECT' && curB !== 'RECOMMENDATIONS' ? ' active' : '') + '" onclick="window.setPraAuthorityV540(\'DIRECT\');window.setPraBucketV540(\'ACTIONABLE\')">⚡ Waiting On Me (' + esc(c.myDirectCount || 0) + ')</button>' +
          '<button type="button" class="smyk510-seg-btn' + (curAuth === 'DIRECT' && curB === 'RECOMMENDATIONS' ? ' active' : '') + '" onclick="window.setPraAuthorityV540(\'DIRECT\');window.setPraBucketV540(\'RECOMMENDATIONS\')">💡 Growth Ideas (' + esc(c.recommendationsCount || 0) + ')</button>' +
          '<button type="button" class="smyk510-seg-btn' + (curAuth === 'PARTICIPATE' ? ' active' : '') + '" onclick="window.setPraAuthorityV540(\'PARTICIPATE\');window.setPraBucketV540(\'ACTIONABLE\')">👁️ Watchlist (' + esc(c.participateCount || 0) + ')</button>' +
          (Number(aaSum.autoApprovedTotal || 0) > 0 ? '<button type="button" class="smyk510-seg-btn" onclick="window.openTeamActionsV510(\'AUTO_APPROVED_LOG\')">✅ Auto-Approved (' + esc(aaSum.autoApprovedTotal) + ')</button>' : '') +
        '</div>' +
        cardsHtml +
      '</div>';
  }

  function renderTopAlarmStripV532() {
    var d = S510.solutionData;
    var appEl = document.getElementById('portalApp');
    if (!d || !d.counts || !appEl) return;
    var c = d.counts;
    var strip = document.getElementById('smyk532ActionAlarmStrip');
    var directAlerts = Number(c.myDirectCount || 0);
    if (directAlerts <= 0 || S510.activePillar === 'MY_ACTIONS') {
      if (strip) strip.style.display = 'none';
      return;
    }
    if (!strip) {
      strip = document.createElement('div');
      strip.id = 'smyk532ActionAlarmStrip';
      appEl.insertBefore(strip, appEl.firstChild);
    }
    var parts = [];
    if (c.activeSuspiciousCount > 0) parts.push('👋 <b>' + c.activeSuspiciousCount + '</b> Account Activity Check Needs Confirmation');
    if (d.viewer && d.viewer.isCmd && c.pendingCmdApprovalsCount > 0) parts.push('💳 <b>' + c.pendingCmdApprovalsCount + '</b> Accounts Edit/Delete Waiting Your Approval');
    if (!d.viewer.isCmd && c.pendenciesDirect > 0) parts.push('⚡ <b>' + c.pendenciesDirect + '</b> Direct Pendency');
    if (!d.viewer.isCmd && c.approvalsDirect > 0) parts.push('✅ <b>' + c.approvalsDirect + '</b> Waiting Your Approval');
    if (c.heldFormsCount > 0) parts.push('📋 <b>' + c.heldFormsCount + '</b> Recent Receipt Updating Sheet');

    strip.className = c.activeSuspiciousCount > 0 ? 'critical' : '';
    var nextHtml =
      '<div style="font-size:12.6px;color:#0f172a;">' + parts.join(' &nbsp;·&nbsp; ') + '</div>' +
      '<button type="button" class="smyk510-seg-btn active" style="border:1px solid #cbd5e1;" onclick="window.openMyActionsV510(\'ALL\')">Open My Role Hub (Why · What · Where) →</button>';
    if (strip.getAttribute('data-sig') !== nextHtml) {
      strip.setAttribute('data-sig', nextHtml);
      strip.innerHTML = nextHtml;
    }
    strip.style.display = 'flex';
  }

  window.openUnifiedPartnerAndFranchisePortalV532 = function (mode, subTab) {
    if (typeof window.openFranchisePartnersHubV650 === 'function') {
      return window.openFranchisePartnersHubV650(mode === 'FRANCHISE_INTEL' ? 'SALES' : (subTab || ''));
    }
    hideCustomV510Panels();
    if (mode === 'FRANCHISE_INTEL' && typeof window.openSamyakFranchiseIntelV48 === 'function') {
      window.openSamyakFranchiseIntelV48();
      renderAppleDockV510();
      return;
    }
    S510.activePillar = 'PARTNER_360';
    S510.activeModuleKey = 'PARTNER_360';
    if (document.body) {
      document.body.setAttribute('data-smyk-pillar', 'PARTNER_360');
      document.body.setAttribute('data-smyk-active-view', 'PARTNER_360');
    }
    if (typeof window.openPartnerWorkspaceV45 === 'function') {
      window.openPartnerWorkspaceV45(subTab || 'OVERVIEW');
    }
    renderAppleDockV510();
  };

  function mountLeadsAndVoiceAiBarV532() {
    var host = document.getElementById('v7LazyModulePanel');
    if (!host) return;
    var bar = document.getElementById('smyk532LeadsVoiceBar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'smyk532LeadsVoiceBar';
      if (host.parentNode) host.parentNode.insertBefore(bar, host);
    }
    bar.style.display = 'flex';
    bar.innerHTML =
      '<div style="font-size:13.5px;font-weight:800;color:#0f172a;">📞 Unified Leads CRM &amp; 3-Department Voice AI Pipeline</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
        '<button type="button" class="smyk510-seg-btn active" onclick="if(window.openSamyakVoiceAiConsoleV510)window.openSamyakVoiceAiConsoleV510(\'logs\')">🎙️ Open Voice AI Callbacks &amp; Transcripts</button>' +
        '<button type="button" class="smyk510-dock-btn active" onclick="window.runDockShortcutV510(\'NEW_ADM\')">➕ Convert Lead → New Admission</button>' +
      '</div>';
  }

  var HUMAN_TAB_NAMES_V532 = [
    [/^master\s*data$/i, '🎓 Students & Dues'],
    [/^students$/i, '🎓 Students & Dues'],
    [/fee.*struct|course.*suggester/i, '📚 132 Courses & Brochures'],
    [/^certs$|smyk\s*cert/i, '📜 QR Certificates'],
    [/brand.*exam|brand.*cert/i, '🏅 Brand Exams'],
    [/accounts_recon|audit\s*&\s*loan/i, '🏦 Accounts & ByLoan'],
    [/cash_passbook|branch\s*cash/i, '💵 Center Cash Passbook'],
    [/submitted\s*forms/i, '📋 Submitted Forms'],
    [/search\s*archive/i, '🔎 Search All Records']
  ];

  var ROLE_LENS_MAP_V532 = {
    COUNSELOR: /student|due|132 course|brochure|qr cert|submitted|cash/i,
    ACCOUNTS: /account|byloan|hisab|cash|submitted|student|due|search/i,
    CERTS: /qr cert|brand exam|student|132 course/i,
    ALL: /.*/
  };

  function applyRoleBasedSubTabSimplifierV532() {
    var subList = document.getElementById('subTabsList');
    if (!subList) return;
    var flags = getRoleFlags();
    var lens = S510.activeRoleLensV532;
    if (lens === 'AUTO') {
      lens = flags.isAccounts && !flags.isCmd ? 'ACCOUNTS' : (flags.isCmd ? 'ALL' : 'COUNSELOR');
    }
    var matchRe = ROLE_LENS_MAP_V532[lens] || ROLE_LENS_MAP_V532.ALL;
    var btns = subList.querySelectorAll('button, .sub-tab');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      var rawTx = String(b.getAttribute('data-orig-lbl-v532') || b.textContent || '').trim();
      if (!b.getAttribute('data-orig-lbl-v532')) b.setAttribute('data-orig-lbl-v532', rawTx);
      if (/Lab Radar|External Lifecycle|\+\d+\s*More|उड़ान Academy|\bHome\b|\bForms\b|Search Archive|Search All Records|^\s*(📚\s*)?Fees\s*$|^\s*(📄\s*)?PDF\s*$/i.test(rawTx)) {
        b.style.setProperty('display', 'none', 'important');
        continue;
      }
      for (var k = 0; k < HUMAN_TAB_NAMES_V532.length; k++) {
        if (HUMAN_TAB_NAMES_V532[k][0].test(rawTx) && b.textContent !== HUMAN_TAB_NAMES_V532[k][1]) {
          b.textContent = HUMAN_TAB_NAMES_V532[k][1];
        }
      }
      var finalTx = String(b.textContent || '');
      var keep = (lens === 'ALL') || b.classList.contains('active') || matchRe.test(finalTx);
      b.style.display = keep ? '' : 'none';
    }
  }

  window.__setS510ActivePillarV660 = function (p) {
    S510.activePillar = p || 'DASHBOARD';
    if (document.body) document.body.setAttribute('data-smyk-pillar', S510.activePillar);
  };
  window.__setS510ActivePillarV670 = function (p) {
    S510.activePillar = p || 'DASHBOARD';
  };

  function syncCleanSubTabsAndBodyPillar() {
    if (window.__SMYK_STAGE_LOCKED_V670__ && window.__smykActiveStageV670 && window.__smykActiveStageV670 !== 'HOME') {
      return;
    }
    if (document.body) {
      var stg660 = document.getElementById('smyk660UnifiedPageStage');
      var fp650 = document.getElementById('smyk650FranchisePartnerWorkspace');
      if (stg660 && stg660.style.display !== 'none') {
        S510.activePillar = 'V660_STAGE';
      } else if (fp650 && fp650.style.display !== 'none') {
        S510.activePillar = 'PARTNER_360';
      }
      document.body.setAttribute('data-smyk-pillar', S510.activePillar || 'DASHBOARD');
    }
    applyRoleBasedSubTabSimplifierV532();
  }

  function renderSingleAppleProfilePill(topBar) {
    var u = getUser();
    if (!u || !topBar) return;
    var hdrRight = topBar.querySelector('.header-right');
    if (!hdrRight) return;
    var pill = document.getElementById('smyk530AppleProfilePill');
    if (!pill) {
      pill = document.createElement('button');
      pill.type = 'button';
      pill.id = 'smyk530AppleProfilePill';
      pill.onclick = function (ev) {
        if (ev && ev.stopPropagation) ev.stopPropagation();
        if (typeof window.openAccountViewAsModalV490 === 'function') {
          window.openAccountViewAsModalV490();
        } else if (typeof window.toggleSleekPopoverV83 === 'function') {
          window.toggleSleekPopoverV83('topAccountPopover', ev);
        }
      };
      hdrRight.insertBefore(pill, hdrRight.firstChild);
    }
    var rawName = String(u.staffName || u.name || u.email || 'Account').replace(/\s*\([^)]*\)\s*/g, '').trim();
    var words = rawName.split(/\s+/).filter(Boolean);
    var initials = ((words[0] ? words[0][0] : 'S') + (words[1] ? words[1][0] : '')).toUpperCase();
    var isImp = Boolean(u.isImpersonating);
    pill.className = isImp ? 'impersonating' : '';
    pill.title = isImp ? 'Viewing as another role — Click to switch back or change role' : 'Account, View-As Role Switcher & Sign Out';
    var nextHtml = '<span class="smyk530-avatar-circle">' + esc(isImp ? '👁' : initials) + '</span>' +
      '<span class="smyk530-prof-name">' + esc(isImp ? ('Viewing: ' + rawName) : rawName) + ' ▾</span>';
    if (pill.getAttribute('data-sig') !== nextHtml) {
      pill.setAttribute('data-sig', nextHtml);
      pill.innerHTML = nextHtml;
    }
  }

  // -------------------------------------------------------------------------
  // v5.3.1 Green Tie Fulfillment Tracker for Everyone + Instant Tab Pre-Warmer
  // -------------------------------------------------------------------------
  S510.greenTiePulse = null;
  S510.greenTieBoard = null;
  S510.greenTieTab = 'MY_TIE';
  S510.greenTieRoleFilter = 'ALL';
  S510.greenTieQuery = '';
  S510.prewarmedOnce = false;

  function renderGreenTieHeaderPill(topBar) {
    var u = getUser();
    if (!u || !topBar) return;
    var hdrRight = topBar.querySelector('.header-right');
    if (!hdrRight) return;
    var gtPill = document.getElementById('smyk531GreenTiePill');
    if (!gtPill) {
      gtPill = document.createElement('button');
      gtPill.type = 'button';
      gtPill.id = 'smyk531GreenTiePill';
      gtPill.onclick = function (ev) {
        if (ev && ev.stopPropagation) ev.stopPropagation();
        window.openGreenTieTrackerV531('MY_TIE');
      };
      hdrRight.insertBefore(gtPill, hdrRight.firstChild);
    }
    var pct = (S510.greenTiePulse && S510.greenTiePulse.ownership)
      ? Number(S510.greenTiePulse.ownership.ownershipPct || 0)
      : 0;
    var earned = pct >= 100;
    gtPill.className = earned ? 'earned' : '';
    gtPill.style.cssText = earned
      ? 'appearance:none;display:inline-flex!important;align-items:center;gap:6px;padding:6px 13px;border-radius:999px;border:1px solid #047857;background:linear-gradient(135deg,#059669,#10b981);color:#fff;font-size:12.5px;font-weight:700;cursor:pointer;box-shadow:0 2px 10px rgba(16,185,129,0.28);white-space:nowrap;'
      : 'appearance:none;display:inline-flex!important;align-items:center;gap:6px;padding:6px 13px;border-radius:999px;border:1px solid rgba(16,185,129,0.34);background:linear-gradient(180deg,#ecfdf5,#d1fae5);color:#065f46;font-size:12.5px;font-weight:700;cursor:pointer;box-shadow:0 2px 8px rgba(16,185,129,0.12);white-space:nowrap;';
    gtPill.title = 'Green Tie Fulfillment Tracker — Check off your 3 daily missions & view Everyone\'s Green Tie status';
    var nextGtHtml = '<span>👔</span><span class="smyk531-gt-lbl">Green Tie</span><span class="smyk531-gt-pct" style="padding:1px 7px;border-radius:999px;font-size:11px;font-weight:800;background:' + (earned ? 'rgba(255,255,255,0.24)' : 'rgba(6,95,70,0.12)') + ';">' + (earned ? '✓ 100%' : (pct + '%')) + '</span>';
    if (gtPill.getAttribute('data-sig') !== nextGtHtml) {
      gtPill.setAttribute('data-sig', nextGtHtml);
      gtPill.innerHTML = nextGtHtml;
    }
  }

  function jumpFromGreenTieMissionV531(jumpCode) {
    window.closeGreenTieTrackerV531();
    var j = String(jumpCode || '').toUpperCase();
    if (j === 'DASHBOARD' || j === 'OPS_RANKINGS') return window.goSamyakHomeV510();
    if (j === 'MY_ACTIONS' || j === 'FIN_APPROVALS' || j === 'WORKBENCH') return window.openMyActionsV510();
    if (j === 'TEAM_ACTIONS') return window.openTeamActionsV510();
    if (j === 'TASKS_4D') return window.openTasks4DStudioV510();
    if (j === 'SEND_KUDOS') {
      window.openGreenTieTrackerV531('EVERYONE');
      return;
    }
    if (j === 'CORRECTIONS') {
      if (typeof window.openDataCorrectionModalV44 === 'function') return window.openDataCorrectionModalV44();
      return window.openMyActionsV510();
    }
    var mapKey = {
      PARTNERS_360: 'PARTNER_360',
      HIRING: 'HIRING_FORM',
      ONBOARDING: 'HR_ONBOARDING',
      ATTENDANCE: 'HR_ONBOARDING',
      HISAB: 'HISAB_KITAB',
      CERTS: 'CERTIFICATES',
      CLASSROOM: 'CLASSROOM',
      STUDENTS: 'STUDENTS',
      LEADS: 'LEADS_CRM',
      VOICE_AI: 'VOICE_AI',
      DUE_VIEW: 'DUE_FEE',
      DUE_FEE: 'DUE_FEE',
      COURSES_132: 'COURSES_132',
      ADMISSION_FORM: 'NEW_ADM'
    }[j];
    if (mapKey) window.runDockShortcutV510(mapKey);
  }
  window.jumpFromGreenTieMissionV531 = jumpFromGreenTieMissionV531;

  window.toggleMyGreenTieMissionV531 = function (missionId) {
    if (!S510.greenTiePulse || !S510.greenTiePulse.ownership) return;
    var own = S510.greenTiePulse.ownership;
    var done = Array.isArray(own.doneMissions) ? own.doneMissions.slice() : [];
    var already = done.indexOf(missionId) !== -1;
    if (already) done = done.filter(function (x) { return x !== missionId; });
    else done.push(missionId);
    own.doneMissions = done;
    var total = (own.missions || []).length || 3;
    var doneCnt = (own.missions || []).filter(function (m) { return done.indexOf(m.id) !== -1; }).length;
    own.ownershipPct = Math.min(100, Math.round((doneCnt / total) * 100));
    renderAppleDockV510();
    renderGreenTieModalContentV531();
    if (!already && window.celebratePositiveStepV540) window.celebratePositiveStepV540(own.ownershipPct >= 100 ? '👔 100% Daily Green Tie Fulfilled! Outstanding Ownership!' : '✨ Mission Ticked! +10 Green Tie Momentum Pts!');
    callRpc('recordJoyfulMomentumStepV47', [getCreds(), { stepType: 'MISSION', missionId: missionId, toggleOff: already }], function () {
      refreshGreenTieDataQuietlyV531(true);
    });
  };

  window.sendQuickGreenTieKudosV531 = function (toName, toEmail, branch) {
    var note = window.prompt('Send a warm Green Tie Appreciation note to ' + toName + ':', 'Fantastic ownership & student care today — keep shining!');
    if (!note || note.trim().length < 4) return;
    callRpc('sendTeamAppreciationKudosV47', [getCreds(), {
      toName: toName,
      toEmail: toEmail || '',
      branch: branch || '',
      badgeKey: 'GREEN_TIE_CHAMPION',
      badgeLabel: '👔 Green Tie Champion',
      message: note.trim()
    }], function (res) {
      if (res && res.ok) {
        refreshGreenTieDataQuietlyV531(true);
      }
    });
  };

  window.switchGreenTieTabV531 = function (tab) {
    S510.greenTieTab = tab || 'MY_TIE';
    renderGreenTieModalContentV531();
  };

  window.setGreenTieFilterV531 = function (flt) {
    S510.greenTieRoleFilter = flt || 'ALL';
    renderGreenTieModalContentV531();
  };

  window.onGreenTieSearchV531 = function (val) {
    S510.greenTieQuery = String(val || '');
    renderGreenTieModalContentV531();
  };

  window.closeGreenTieTrackerV531 = function () {
    var bd = document.getElementById('smyk531GreenTieModalBackdrop');
    if (bd) bd.classList.remove('open');
  };

  window.openGreenTieTrackerV531 = function (tab) {
    if (tab) S510.greenTieTab = tab;
    var bd = document.getElementById('smyk531GreenTieModalBackdrop');
    if (!bd) {
      bd = document.createElement('div');
      bd.id = 'smyk531GreenTieModalBackdrop';
      bd.onclick = function (ev) {
        if (ev.target === bd) window.closeGreenTieTrackerV531();
      };
      document.body.appendChild(bd);
    }
    bd.classList.add('open');
    renderGreenTieModalContentV531();
    refreshGreenTieDataQuietlyV531(true);
  };

  function renderGreenTieModalContentV531() {
    var bd = document.getElementById('smyk531GreenTieModalBackdrop');
    if (!bd || !bd.classList.contains('open')) return;
    var pulse = S510.greenTiePulse;
    var board = S510.greenTieBoard;
    var own = (pulse && pulse.ownership) || { ownershipPct: 0, doneMissions: [], missions: [], streakDays: 1, momentumPts: 0 };
    var viewer = (pulse && pulse.viewer) || { firstName: 'Team', staffName: '', branch: '', roleBucket: '' };
    var pct = Number(own.ownershipPct || 0);

    var tabBar =
      '<div class="smyk510-seg-group">' +
        '<button type="button" class="smyk510-seg-btn' + (S510.greenTieTab === 'MY_TIE' ? ' active' : '') + '" onclick="window.switchGreenTieTabV531(\'MY_TIE\')">🙋 My Daily Green Tie (' + pct + '%)</button>' +
        '<button type="button" class="smyk510-seg-btn' + (S510.greenTieTab === 'EVERYONE' ? ' active' : '') + '" onclick="window.switchGreenTieTabV531(\'EVERYONE\')">🏆 Everyone\'s Green Tie Tracker' + (board && board.summary ? (' · ' + board.summary.greenTie100Count + ' Earned') : '') + '</button>' +
      '</div>';

    var bodyHtml = '';
    if (S510.greenTieTab === 'MY_TIE') {
      var missions = own.missions || [];
      var doneArr = own.doneMissions || [];
      bodyHtml =
        (pct >= 100
          ? '<div style="margin-bottom:14px;padding:12px 16px;border-radius:14px;background:linear-gradient(135deg,#059669,#10b981);color:#fff;font-weight:700;display:flex;align-items:center;justify-content:space-between;">' +
              '<span>👔 Congratulations ' + esc(viewer.firstName) + '! Your Daily Green Tie is 100% Fulfilled Today!</span>' +
              '<span style="font-size:12px;opacity:0.92;">🔥 ' + esc(own.streakDays || 1) + '-Day Ownership Streak</span>' +
            '</div>'
          : '<div style="margin-bottom:14px;padding:12px 16px;border-radius:14px;background:#f8fafc;border:1px solid #e2e8f0;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">' +
              '<div style="font-size:13px;color:#334155;">Complete your <b>3 daily role missions</b> below to earn today\'s <b>100% Samyak Green Tie</b> badge.</div>' +
              '<div style="font-size:12px;font-weight:700;color:#059669;">🔥 Streak: ' + esc(own.streakDays || 1) + 'd · ⚡ ' + esc(own.momentumPts || 0) + ' pts</div>' +
            '</div>') +
        (missions.length ? missions.map(function (m) {
          var isDone = doneArr.indexOf(m.id) !== -1;
          return '<div class="smyk531-mission-row' + (isDone ? ' done' : '') + '">' +
            '<div style="display:flex;align-items:center;gap:12px;min-width:0;">' +
              '<button type="button" class="smyk531-check-btn" onclick="window.toggleMyGreenTieMissionV531(\'' + esc(m.id) + '\')" title="Mark mission done">' + (isDone ? '✓' : '') + '</button>' +
              '<div style="min-width:0;">' +
                '<div style="font-size:14px;font-weight:700;color:#0f172a;">' + m.icon + ' ' + esc(m.title) + '</div>' +
                '<div style="font-size:12.2px;color:#64748b;margin-top:2px;">' + esc(m.sub) + '</div>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="smyk510-seg-btn active" style="flex-shrink:0;" onclick="window.jumpFromGreenTieMissionV531(\'' + esc(m.jump) + '\')">Open →</button>' +
          '</div>';
        }).join('') : '<div style="padding:22px;text-align:center;color:#64748b;">Loading your personalized Green Tie missions...</div>');

      var kudList = (pulse && pulse.appreciations) || [];
      if (kudList.length) {
        bodyHtml += '<div style="margin-top:18px;"><div style="font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#64748b;margin-bottom:8px;">🏅 Recent Green Tie &amp; CMD Appreciations</div>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;">' +
          kudList.slice(0, 4).map(function (k) {
            return '<div style="padding:11px 13px;border-radius:14px;border:1px solid ' + (k.isCmdGolden ? '#fde68a' : '#e2e8f0') + ';background:' + (k.isCmdGolden ? '#fffbeb' : '#f8fafc') + ';">' +
              '<div style="font-size:12px;font-weight:700;color:#0f172a;">' + esc(k.badgeLabel) + ' → ' + esc(k.toName) + '</div>' +
              '<div style="font-size:12px;color:#475569;margin-top:3px;">"' + esc(k.message) + '"</div>' +
              '<div style="font-size:11px;color:#94a3b8;margin-top:4px;">— ' + esc(k.fromName) + '</div>' +
            '</div>';
          }).join('') + '</div></div>';
      }
    } else {
      var rows = (board && board.rows) ? board.rows.slice() : [];
      var sum = (board && board.summary) || { totalTrackedMembers: 0, activeTodayCount: 0, greenTie100Count: 0, totalMissionsDoneToday: 0 };
      var flt = S510.greenTieRoleFilter || 'ALL';
      var q = String(S510.greenTieQuery || '').trim().toLowerCase();
      rows = rows.filter(function (r) {
        if (flt === 'EARNED' && !r.greenTieEarned) return false;
        if (flt === 'COUNSELOR' && r.roleBucket !== 'COUNSELOR' && r.roleBucket !== 'PARTNER') return false;
        if (flt === 'IVR_FRANCHISE' && r.roleBucket !== 'IVR_TEAM' && r.roleBucket !== 'FRANCHISE_TEAM' && r.roleBucket !== 'PLACEMENTS') return false;
        if (flt === 'HQ' && ['CMD', 'ACCOUNTS', 'HR', 'PROJECT_MANAGER', 'EXAMS_DESK'].indexOf(r.roleBucket) === -1) return false;
        if (q && (String(r.staffName) + ' ' + String(r.branch) + ' ' + String(r.role)).toLowerCase().indexOf(q) === -1) return false;
        return true;
      });

      bodyHtml =
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-bottom:14px;">' +
          '<div style="padding:11px 14px;border-radius:14px;background:#f0fdf4;border:1px solid #bbf7d0;"><div style="font-size:11px;color:#166534;font-weight:700;">👔 100% GREEN TIE EARNED</div><div style="font-size:20px;font-weight:800;color:#065f46;">' + esc(sum.greenTie100Count) + '</div></div>' +
          '<div style="padding:11px 14px;border-radius:14px;background:#eff6ff;border:1px solid #bfdbfe;"><div style="font-size:11px;color:#1e40af;font-weight:700;">⚡ ACTIVE TODAY</div><div style="font-size:20px;font-weight:800;color:#1e3a8a;">' + esc(sum.activeTodayCount) + ' / ' + esc(sum.totalTrackedMembers) + '</div></div>' +
          '<div style="padding:11px 14px;border-radius:14px;background:#f8fafc;border:1px solid #e2e8f0;"><div style="font-size:11px;color:#475569;font-weight:700;">✅ MISSIONS FULFILLED</div><div style="font-size:20px;font-weight:800;color:#0f172a;">' + esc(sum.totalMissionsDoneToday) + '</div></div>' +
        '</div>' +
        '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:12px;">' +
          '<div class="smyk510-dept-pills" style="margin:0;">' +
            [['ALL', 'All Team'], ['EARNED', '👔 100% Earned'], ['COUNSELOR', 'Centers & Counselors'], ['IVR_FRANCHISE', 'IVR & Franchise'], ['HQ', 'HQ & Accounts']].map(function (p) {
              return '<button type="button" class="smyk510-dept-pill' + (flt === p[0] ? ' active' : '') + '" onclick="window.setGreenTieFilterV531(\'' + p[0] + '\')">' + p[1] + '</button>';
            }).join('') +
          '</div>' +
          '<input type="search" placeholder="Search person, center or role..." value="' + esc(S510.greenTieQuery) + '" oninput="window.onGreenTieSearchV531(this.value)" style="padding:7px 12px;border-radius:10px;border:1px solid #cbd5e1;font-size:12.5px;min-width:220px;" />' +
        '</div>' +
        '<div style="max-height:400px;overflow-y:auto;border:1px solid #e2e8f0;border-radius:14px;">' +
          '<table class="smyk510-clean-table">' +
            '<thead><tr><th>Team Member</th><th>Center / Scope</th><th>Role</th><th>Daily Green Tie</th><th>Action</th></tr></thead>' +
            '<tbody>' +
            (rows.length ? rows.slice(0, 80).map(function (r) {
              return '<tr>' +
                '<td style="font-weight:700;">' + (r.greenTieEarned ? '👔 ' : '') + esc(r.staffName) + '</td>' +
                '<td style="color:#475569;">' + esc(String(r.branch || '').replace(/^[A-Z]{2}\s*-\s*/i, '')) + '</td>' +
                '<td><span style="font-size:11.5px;padding:2px 8px;border-radius:999px;background:#f1f5f9;color:#334155;font-weight:600;">' + esc(r.role) + '</span></td>' +
                '<td style="min-width:155px;">' +
                  '<div style="display:flex;align-items:center;gap:8px;">' +
                    '<div class="smyk510-bar-track" style="flex:1;"><div class="smyk510-bar-fill fr" style="width:' + Math.max(4, r.ownershipPct) + '%;"></div></div>' +
                    '<span style="font-size:12px;font-weight:700;color:' + (r.greenTieEarned ? '#059669' : '#334155') + ';">' + r.ownershipPct + '% (' + r.doneCount + '/' + r.totalMissions + ')</span>' +
                  '</div>' +
                '</td>' +
                '<td><button type="button" class="smyk510-seg-btn active" onclick="window.sendQuickGreenTieKudosV531(\'' + esc(r.staffName).replace(/\'/g, '') + '\',\'' + esc(r.email) + '\',\'' + esc(r.branch).replace(/\'/g, '') + '\')">👏 Appreciate</button></td>' +
              '</tr>';
            }).join('') : '<tr><td colspan="5" style="text-align:center;padding:20px;color:#64748b;">No matching team members in this filter.</td></tr>') +
            '</tbody>' +
          '</table>' +
        '</div>';
    }

    bd.innerHTML =
      '<div class="smyk531-gt-dialog" role="dialog" aria-label="Green Tie Fulfillment Tracker">' +
        '<div class="smyk531-gt-hdr">' +
          '<div>' +
            '<div style="font-size:17px;font-weight:800;color:#0f172a;letter-spacing:-0.02em;">👔 Samyak Green Tie Fulfillment Tracker</div>' +
            '<div style="font-size:12.2px;color:#64748b;margin-top:2px;">Daily Role Mission Fulfillment &amp; Everyone\'s Live Ownership Pulse</div>' +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
            tabBar +
            '<button type="button" onclick="window.closeGreenTieTrackerV531()" style="border:none;background:#f1f5f9;color:#334155;width:32px;height:32px;border-radius:999px;font-size:16px;font-weight:700;cursor:pointer;">✕</button>' +
          '</div>' +
        '</div>' +
        '<div class="smyk531-gt-body">' + bodyHtml + '</div>' +
      '</div>';
  }

  function refreshGreenTieDataQuietlyV531(renderModalToo) {
    var flags = getRoleFlags();
    if (!flags.loggedIn) return;
    callRpc('getJoyfulOwnershipPulseV47', [getCreds()], function (res) {
      if (res && res.ok) {
        S510.greenTiePulse = res;
        renderAppleDockV510();
        if (renderModalToo) renderGreenTieModalContentV531();
      }
    });
    callRpc('getGreenTieTeamLeaderboardV531', [getCreds()], function (res) {
      if (res && res.ok) {
        S510.greenTieBoard = res;
        if (renderModalToo) renderGreenTieModalContentV531();
      }
    });
  }

  // Parallel background pre-warmer so Dashboard, My Actions, Team Actions, Tasks & Green Tie switch in <15ms!
  function prewarmPrimaryModulesV531() {
    var flags = getRoleFlags();
    if (!flags.loggedIn || S510.prewarmedOnce) return;
    S510.prewarmedOnce = true;
    setTimeout(function () {
      refreshGreenTieDataQuietlyV531(false);
      if (flags.isLeadership && !S510.tasks4DData) {
        callRpc('getStructuredTasksHubV510', [getCreds(), {}], function (res) {
          if (res && res.ok) S510.tasks4DData = res;
        });
      }
      callRpc('smykGetFeesEpochFastV259', [getCreds()], function () {});
    }, 320);
  }

  function renderAppleDockV510() {
    bindClickableTopLeftLogo();
    syncCleanSubTabsAndBodyPillar();
    var flags = getRoleFlags();
    var topBar = document.querySelector('.top-bar');
    if (!topBar || !flags.loggedIn) return;

    // Disarm legacy Z3A MutationObserver so it never strips #smyk510AppleDockWrap!
    if (topBar._s2371ConstitutionalObs && typeof topBar._s2371ConstitutionalObs.disconnect === 'function') {
      try { topBar._s2371ConstitutionalObs.disconnect(); } catch (_eObs) {}
    }

    var wrap = document.getElementById('smyk510AppleDockWrap');
    if (!wrap) {
      wrap = document.createElement('nav');
      wrap.id = 'smyk510AppleDockWrap';
      wrap.className = 'brand-group';
      wrap.setAttribute('aria-label', 'Samyak Primary Apple Dock');
      var hdrRight = topBar.querySelector('.header-right');
      if (hdrRight) topBar.insertBefore(wrap, hdrRight);
      else topBar.appendChild(wrap);
    } else if (!wrap.classList.contains('brand-group')) {
      wrap.classList.add('brand-group');
    }
    wrap.style.setProperty('display', 'flex', 'important');
    renderSingleAppleProfilePill(topBar);
    renderGreenTieHeaderPill(topBar);
    prewarmPrimaryModulesV531();

    var topUsed = computeTop2MostUsed(flags);
    var teamCnt = S510.teamActionsData ? Number(S510.teamActionsData.totalPendingAcrossTeams || 0) : 0;
    window.__smykV6BadgeCounts = {
      myActions: Number(S510.myActionsCount || 0),
      teamActions: teamCnt
    };
    if (window.__SMYK_CLEAN_UI_V600__) {
      if (typeof window.renderRoleProjectDockV600 === 'function') {
        window.renderRoleProjectDockV600();
      }
      return;
    }

    var html = '<div id="smyk510AppleDock">' +
      /* 1. Dashboard — What is happening (Brand-Owned & Franchise Sales + Daily Focus) */
      '<button type="button" data-dock-ico="dash" class="smyk510-dock-btn' + (S510.activePillar === 'DASHBOARD' ? ' active' : '') + '" onclick="window.goSamyakHomeV510()" title="What is happening — Brand-Owned &amp; Franchise Sales Dashboard">' +
        '<span class="smyk510-dock-ico">📊</span><span>Dashboard</span>' +
      '</button>' +
      /* 2. My Actions — Strictly ONLY what awaits YOUR personal decision/action */
      '<button type="button" data-dock-ico="my" class="smyk510-dock-btn' + (S510.activePillar === 'MY_ACTIONS' ? ' active' : '') + '" onclick="window.openMyActionsV510()" title="Strictly items awaiting your personal decision or action">' +
        '<span class="smyk510-dock-ico">⚡</span><span>My Actions</span>' +
        (S510.myActionsCount > 0 ? '<span class="smyk510-dock-badge">' + esc(S510.myActionsCount) + '</span>' : '') +
      '</button>' +
      /* 3. Team Actions — Calm 6-Department Summary & Self-Audit Log */
      (flags.isLeadership ? (
        '<button type="button" data-dock-ico="team" class="smyk510-dock-btn' + (S510.activePillar === 'TEAM_ACTIONS' ? ' active' : '') + '" onclick="window.openTeamActionsV510()" title="Department-wise team queues &amp; Autonomous Self-Audit Reference">' +
          '<span class="smyk510-dock-ico">👥</span><span>Team Actions</span>' +
          (teamCnt > 0 ? '<span class="smyk510-dock-badge soft">' + esc(teamCnt) + '</span>' : '') +
        '</button>'
      ) : '') +
      /* 4. Tasks (Portal · Team · Growth · Personal) */
      '<button type="button" data-dock-ico="tasks" class="smyk510-dock-btn' + (S510.activePillar === 'TASKS_4D' ? ' active' : '') + '" onclick="window.openTasks4DStudioV510()" title="4D Tasks — Portal · Team · Growth · Personal">' +
        '<span class="smyk510-dock-ico">✅</span><span>Tasks</span>' +
      '</button>' +
      '<span class="smyk510-dock-sep" aria-hidden="true"></span>' +
      /* 5. Adaptive Top-Used Role Shortcut */
      topUsed.slice(0, 1).map(function (it) {
        var isAct = (S510.activePillar === 'MODULE' && S510.activeModuleKey === it.key);
        return '<button type="button" data-dock-ico="most" class="smyk510-dock-btn most-used' + (isAct ? ' active' : '') + '" onclick="window.runDockShortcutV510(\'' + esc(it.key) + '\')" title="Frequently used by you">' +
          '<span class="smyk510-dock-ico">' + it.icon + '</span><span>' + esc(it.label) + '</span>' +
        '</button>';
      }).join('') +
      /* 6. Menu ▾ (All Forms, Desks, Brochures, Certificates & Settings) */
      '<button type="button" id="smyk510MenuBtn" data-dock-ico="menu" class="smyk510-dock-btn' + (S510.menuOpen ? ' active' : '') + '" onclick="window.toggleSmyk510Menu(event)" title="All Forms, Modules, Brochures &amp; Settings">' +
        '<span class="smyk510-dock-ico">☰</span><span>Menu ▾</span>' +
      '</button>' +
    '</div>';

    if (wrap.getAttribute('data-last-sig') !== html) {
      wrap.setAttribute('data-last-sig', html);
      wrap.innerHTML = html;
    }
  }

  function refreshBadgesQuietly() {
    var flags = getRoleFlags();
    if (!flags.loggedIn) return;
    callRpc('getSolutionWorkbenchV532', [getCreds()], function (res) {
      if (res && res.ok && res.counts) {
        S510.solutionData = res;
        S510.myActionsCount = Number(res.counts.totalActionable || 0);
        renderTopAlarmStripV532();
        renderAppleDockV510();
      }
    });
    if (flags.isLeadership) {
      callRpc('getTeamActionsSummaryV510', [getCreds()], function (res) {
        if (res && res.ok) {
          S510.teamActionsData = res;
          renderAppleDockV510();
        }
      });
    }
  }

  document.addEventListener('click', function (ev) {
    if (!S510.menuOpen) return;
    var pop = document.getElementById('smyk510MenuPopover');
    var btn = document.getElementById('smyk510MenuBtn');
    if (pop && !pop.contains(ev.target) && (!btn || !btn.contains(ev.target))) {
      closeMenuV510();
    }
  });

  function bootAppleMacDockV510() {
    bindClickableTopLeftLogo();
    loadLocalClickCounts();
    renderAppleDockV510();
    refreshBadgesQuietly();
    loadAndMountExecutiveSalesHeroV510();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(bootAppleMacDockV510, 120); });
  } else {
    setTimeout(bootAppleMacDockV510, 120);
  }
  setTimeout(bootAppleMacDockV510, 900);
  setInterval(function () {
    bindClickableTopLeftLogo();
    renderAppleDockV510();
    renderExecutiveSalesHeroDomV510();
  }, 1800);
})();
