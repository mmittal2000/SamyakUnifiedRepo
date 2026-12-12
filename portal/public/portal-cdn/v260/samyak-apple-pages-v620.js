(function () {
  'use strict';
  if (window.__SMYK_APPLE_PAGES_V620__) return;
  window.__SMYK_APPLE_PAGES_V620__ = true;

  var PARTNER_COUNSELOR_PREFIXES = /^(JD|AHM|LKO|KUC|AGR|ALG|ALW|AJM|BKN|SKR|UDR|UDP|BPL|PAT|RNC|KOL|GHY|ALO)\s*-\s*/i;

  // Canonical 6 clean sub-tabs allowed in #subTabsList on internal Ops screens
  var CLEAN_OPS_SUBTABS_ALLOW = [
    { re: /^(students|🎓\s*Students)/i, label: '🎓 Students & Dues', roles: 'ALL' },
    { re: /(due_view|due\s*view)/i, label: '💰 Due Follow-Up', roles: 'ALL' },
    { re: /^(certs|smyk\s*cert|📜\s*QR\s*Cert)/i, label: '📜 QR Certificates', roles: 'ALL' },
    { re: /(brand.*exam|brand.*cert|🏅\s*Brand)/i, label: '🏅 Brand Exams', roles: 'ALL' },
    { re: /(fee.*struct|course.*suggester|132\s*Courses|📚\s*132)/i, label: '📚 132 Courses & PDFs', roles: 'ALL' },
    { re: /(cash_passbook|branch\s*cash|hisab|💵|🏦\s*Branch)/i, label: '💵 Cash & Hisab', roles: 'ACCOUNTS_CMD' },
    { re: /(accounts_recon|audit\s*&\s*loan|🏦\s*Accounts)/i, label: '🏦 Accounts & ByLoan', roles: 'ACCOUNTS_CMD' },
    { re: /(submitted\s*forms|📋\s*Submitted)/i, label: '📋 Submitted Forms', roles: 'ALL' }
  ];

  function getActivePortalStateV620() {
    try {
      if (typeof state !== 'undefined' && state && typeof state === 'object') return state;
    } catch (_e) {}
    return window.state || {};
  }

  function getActiveUserV620() {
    var st = getActivePortalStateV620();
    if (st && st.user && st.user.email) return st.user;
    if (window.__smykLastLoginUser && window.__smykLastLoginUser.email) return window.__smykLastLoginUser;
    return null;
  }

  // 1. Permanently remove bottom-right floating '⚡ My Actions' & legacy FABs (even inline !important)
  function quarantineFloatingFabsV620() {
    var ids = [
      'smykRightActionFabV267', 'smyk267Fab', 'smyk267RightDrawerFab',
      'smykRightActionDrawerFab', 'smyk48FranLauncherPill', 'smykCompFab277',
      'smykBottomMomentumDockV176', 'smykRightEdgeTieV239',
      'smykHomeRaceTickerV229', 'smyk532PartnerFranchiseBar', 'smyk532LeadsVoiceBar'
    ];
    var legacyCards = document.querySelectorAll('.smyk241-studio-grid, .sa229-ticker');
    for (var lc = 0; lc < legacyCards.length; lc++) {
      var cardWrap = legacyCards[lc].closest('[id*="Desk"], [class*="smyk241"]') || legacyCards[lc];
      if (cardWrap && cardWrap.parentNode) cardWrap.parentNode.removeChild(cardWrap);
    }
    for (var i = 0; i < ids.length; i++) {
      var el = document.getElementById(ids[i]);
      if (el && el.parentNode) el.parentNode.removeChild(el);
    }
    var nodes = document.querySelectorAll('body > button, body > div, body > aside, [style*="position: fixed"], [style*="position:fixed"]');
    for (var j = 0; j < nodes.length; j++) {
      var n = nodes[j];
      if (!n || n.closest('.top-bar') || n.id === 'smyk510MenuPopover' || n.id.indexOf('Modal') !== -1 || n.id.indexOf('Backdrop') !== -1) continue;
      var tx = String(n.textContent || '').replace(/\s+/g, ' ').trim();
      if (/^(⚡\s*)?My Actions(\s*\d+)?$/i.test(tx) && tx.length <= 24) {
        n.classList.add('smyk-v620-quarantined-fab');
        if (n.parentNode) n.parentNode.removeChild(n);
      }
    }
  }

  // 2. Sync body[data-smyk-active-view] & Enforce Exclusive Single-Page Stage Isolation!
  function syncExclusiveInternalViewV620() {
    if (!document.body) return;
    var pillar = document.body.getAttribute('data-smyk-pillar') || 'DASHBOARD';
    var st = getActivePortalStateV620();
    var ws = String(st.workspace || 'ops').toLowerCase();
    var sub = String(st.subTab || '').toLowerCase();
    var pw = document.getElementById('ws-partner-v44');
    var fp650 = document.getElementById('smyk650FranchisePartnerWorkspace');
    var stg660 = document.getElementById('smyk660UnifiedPageStage');
    var v660Open = Boolean(stg660 && stg660.style.display !== 'none');
    var partnerOpen = Boolean((pw && pw.style.display !== 'none') || (fp650 && fp650.style.display !== 'none'));

    var view = 'DASHBOARD';
    if (v660Open || pillar === 'V660_STAGE') view = 'V660_STAGE';
    else if (pillar === 'MY_ACTIONS') view = 'MY_ACTIONS';
    else if (pillar === 'TEAM_ACTIONS') view = 'TEAM_ACTIONS';
    else if (pillar === 'TASKS_4D') view = 'TASKS_4D';
    else if (pillar === 'PARTNER_360' || partnerOpen || ws === 'partner' || ws === 'franchise') view = 'PARTNER_360';
    else if (ws === 'forms' || sub === 'forms_suite') view = 'FORMS';
    else if (ws === 'leads') view = 'LEADS';
    else if (ws === 'faculty') view = 'CLASSROOM';
    else if (ws === 'attendance' || sub === 'my_attendance' || sub === 'hr_payroll') view = 'HR';
    else if (ws === 'guide') view = 'GUIDE';
    else if (pillar === 'DASHBOARD' && (sub === '' || sub === 'performance_home')) view = 'DASHBOARD';
    else if (sub === 'students' || sub === 'due_view_v91' || sub === 'assign_faculty' || sub === 'cert_feedback') view = 'STUDENTS';
    else if (sub === 'certs' || sub === 'brand_certs') view = 'CERTIFICATES';
    else if (sub === 'fees_struct' || sub === 'pdf') view = 'COURSES';
    else view = 'OPS_SUB';

    if (document.body.getAttribute('data-smyk-active-view') !== view) {
      document.body.setAttribute('data-smyk-active-view', view);
    }

    // Ensure custom Pillar panels hide all competing siblings deterministically
    if (view === 'MY_ACTIONS' || view === 'TEAM_ACTIONS' || view === 'TASKS_4D') {
      var keepId = view === 'MY_ACTIONS' ? 'smyk510MyActionsPanel' : (view === 'TEAM_ACTIONS' ? 'smyk510TeamActionsPanel' : 'smyk510Tasks4DPanel');
      var keepEl = document.getElementById(keepId);
      if (keepEl) keepEl.style.setProperty('display', 'block', 'important');
    }

    if (view === 'FORMS') {
      mountAppleFormsQuickSwitcherV620();
    }
    if (view === 'PARTNER_360') {
      injectFranchiseIntelBtnInPartner360V620();
    }
  }

  // 3. Declutter #subTabsList using CSS class with !important (beats unified-master.v440.css!)
  function declutterOpsSubTabBarV620() {
    var subList = document.getElementById('subTabsList');
    if (!subList) return;
    var u = getActiveUserV620() || {};
    var rUp = String(u.role || '').toUpperCase();
    var em = String(u.email || '').toLowerCase();
    var isCmd = em === 'mmittal2000@gmail.com' && !u.isImpersonating;
    var isPartner = !isCmd && /\bPARTNER\b/.test(rUp) && !/\bFRANCHISE\b/.test(rUp);
    var isAccounts = isCmd || /\b(ACCOUNTS|AUDIT|SUB-ADMIN|SUBADMIN|ADMIN)\b/.test(rUp);

    var btns = subList.querySelectorAll('button, .sub-tab');
    var seenLabels = {};
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      var rawId = String(b.id || '').replace(/^sub_/, '');
      var orig = b.getAttribute('data-v620-orig') || String(b.textContent || '').trim();
      if (!b.getAttribute('data-v620-orig')) b.setAttribute('data-v620-orig', orig);

      var matched = null;
      for (var k = 0; k < CLEAN_OPS_SUBTABS_ALLOW.length; k++) {
        var rule = CLEAN_OPS_SUBTABS_ALLOW[k];
        if (rule.re.test(rawId) || rule.re.test(orig)) {
          matched = rule;
          break;
        }
      }

      var allow = false;
      if (matched) {
        if (matched.roles === 'ALL') allow = true;
        else if (matched.roles === 'BO_ONLY' && !isPartner) allow = true;
        else if (matched.roles === 'ACCOUNTS_CMD' && isAccounts) allow = true;
      }

      if (b.classList.contains('active') && !/\b(Home|Forms|Search All Records|^Fees$|^PDF$)\b/i.test(orig)) allow = true;

      if (allow && matched) {
        if (seenLabels[matched.label] && !b.classList.contains('active')) {
          b.classList.add('smyk620-hide-subtab');
          continue;
        }
        seenLabels[matched.label] = true;
        if (b.textContent !== matched.label) b.textContent = matched.label;
        b.classList.remove('smyk620-hide-subtab');
      } else if (!allow) {
        b.classList.add('smyk620-hide-subtab');
      }
    }
  }

  // 4. Mount 1-Click Form Switcher Pills + Smart Scan Trigger inside #formsPanel
  function mountAppleFormsQuickSwitcherV620() {
    var shell = document.querySelector('#formsPanel .forms-shell');
    var frameWrap = document.getElementById('formsFrameWrap');
    if (!shell || !frameWrap) return;
    var u = getActiveUserV620() || {};
    var isPartner = /\bPARTNER\b/i.test(String(u.role || '')) && !/\bFRANCHISE\b/i.test(String(u.role || ''));

    var bar = document.getElementById('smyk620FormsQuickBar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'smyk620FormsQuickBar';
      shell.insertBefore(bar, frameWrap);
    }
    var curTitle = String((document.getElementById('activeFormTitle') || {}).textContent || '').toLowerCase();
    var pills = [
      { key: 'adm', lbl: '＋ New Admission', act: curTitle.indexOf('admission') !== -1 },
      { key: 'due', lbl: '💰 Due Receipt', act: curTitle.indexOf('due') !== -1 },
      (!isPartner ? { key: 'exp', lbl: '🧾 Expense & Cash', act: curTitle.indexOf('expense') !== -1 } : null),
      { key: 'hiring', lbl: '👩‍🏫 Staff & Faculty Hiring', act: curTitle.indexOf('hiring') !== -1 },
      { key: 'addon', lbl: '🔄 Student Update / Apology / Completion', act: false },
      { key: 'submitted', lbl: '📋 Submitted History', act: false }
    ].filter(Boolean);

    var html =
      '<div class="smyk620-form-pills">' +
      pills.map(function (p) {
        var clickJs = p.key === 'addon' ? 'if(window.openStudent360FullPageV660)window.openStudent360FullPageV660(\'\',\'PARTIAL_FEE_APOLOGY\');' : p.key === 'submitted'
          ? 'if(window.openReadOnlySubmittedModalV45)window.openReadOnlySubmittedModalV45(\'ALL\');'
          : 'if(window.openFormDirectV630)window.openFormDirectV630(\'' + p.key + '\');';
        return '<button type="button" class="smyk620-form-pill' + (p.act ? ' active' : '') + '" onclick="' + clickJs + '">' + p.lbl + '</button>';
      }).join('') +
      '</div>' +
      '<div style="display:flex;gap:7px;align-items:center;">' +
        '<button type="button" class="smyk620-form-pill" style="background:#eff6ff;border-color:#bfdbfe;color:#1d4ed8;" onclick="if(window.openSmartCameraModalV610)window.openSmartCameraModalV610(\'ADMISSION_FORM\');else if(window.openStudent360WorkspaceV610)window.openStudent360WorkspaceV610(\'\');">📷 Smart Camera / Receipt Autofill</button>' +
        '<button type="button" class="smyk620-form-pill" onclick="if(window.showFormsDirectory)window.showFormsDirectory();">⊞ All Forms</button>' +
      '</div>';

    if (bar.getAttribute('data-sig') !== html) {
      bar.setAttribute('data-sig', html);
      bar.innerHTML = html;
    }
  }

  // 5. Embed Franchise Go-Live Intel button directly inside Partners 360 header (no double top bar!)
  function injectFranchiseIntelBtnInPartner360V620() {
    var pw = document.getElementById('ws-partner-v44');
    if (!pw || pw.style.display === 'none') return;
    var u = getActiveUserV620() || {};
    var isPartner = /\bPARTNER\b/i.test(String(u.role || '')) && !/\bFRANCHISE\b/i.test(String(u.role || ''));
    if (isPartner) return;
    if (document.getElementById('smyk620InlineFranIntelBtn')) return;
    var firstCard = pw.querySelector('.smyk44-card');
    if (firstCard) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'smyk620InlineFranIntelBtn';
      btn.className = 'smyk44-dock-btn';
      btn.style.cssText = 'margin-left:auto;background:#ecfdf5!important;border-color:#a7f3d0!important;color:#047857!important;font-weight:700!important;';
      btn.innerHTML = '🚀 Franchise Go-Live Pipeline ↗';
      btn.onclick = function () {
        if (typeof window.openSamyakFranchiseIntelV48 === 'function') window.openSamyakFranchiseIntelV48();
      };
      var row = firstCard.querySelector('div');
      if (row) row.appendChild(btn);
    }
  }

  // 6. Keep Top Dock Menu unclipped & crisp '＋' on New Admission
  function polishTopDockAndHeroButtonsV620() {
    var dock = document.getElementById('smyk510AppleDock');
    if (dock) {
      var menuBtn = document.getElementById('smyk510MenuBtn') || dock.querySelector('button:last-child');
      if (menuBtn) {
        menuBtn.id = 'smyk510MenuBtn';
        menuBtn.style.setProperty('flex', '0 0 auto', 'important');
        menuBtn.style.setProperty('flex-shrink', '0', 'important');
        if (String(menuBtn.textContent || '').indexOf('Menu') === -1) {
          menuBtn.innerHTML = '<span class="smyk510-dock-ico">☰</span><span>Menu ▾</span>';
        }
      }
    }

    var allBtns = document.querySelectorAll('button, a');
    for (var k = 0; k < allBtns.length; k++) {
      var btn = allBtns[k];
      if (btn.children.length <= 2 && btn.textContent && btn.textContent.indexOf('➕') !== -1 && (btn.textContent.indexOf('Admission') !== -1 || btn.textContent.indexOf('Add Task') !== -1)) {
        btn.innerHTML = btn.innerHTML.replace(/➕/g, '<span style="font-weight:800;font-size:15px;line-height:1;margin-right:3px;">＋</span>');
      }
    }

    var closerRows = document.querySelectorAll('.smyk540-champ-card b');
    for (var c = 0; c < closerRows.length; c++) {
      var el = closerRows[c];
      var raw = String(el.textContent || '').trim();
      var namePart = raw.replace(/^#\d+\s+/, '');
      if (PARTNER_COUNSELOR_PREFIXES.test(namePart) && raw.indexOf('(Partner)') === -1) {
        el.textContent = raw + ' (Partner)';
      }
    }
  }

  function runAllApplePagePolishV620() {
    quarantineFloatingFabsV620();
    syncExclusiveInternalViewV620();
    declutterOpsSubTabBarV620();
    polishTopDockAndHeroButtonsV620();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runAllApplePagePolishV620);
  } else {
    runAllApplePagePolishV620();
  }
  setTimeout(runAllApplePagePolishV620, 150);
  setTimeout(runAllApplePagePolishV620, 600);
  setInterval(runAllApplePagePolishV620, 500);

  if (typeof MutationObserver === 'function' && document.documentElement) {
    var obs = new MutationObserver(function () {
      quarantineFloatingFabsV620();
    });
    obs.observe(document.documentElement, { childList: true, subtree: true });
  }
})();
