/* ==========================================================================
 * Samyak One Portal — v6.1.0 Clean-Slate Apple Frosted Light-Glass Shell
 * - Zero Dock Race (single authoritative Role Dock renderer + pinned unclipped Menu ▾)
 * - Proper staffName First-Name Greeting ("Good morning, Manish!" — never raw email prefix)
 * - Suppresses smyk267 floating black pill & duplicate banners
 * - Routes V610_STUDENT_360, V610_ECOSYSTEM_HUB & all MODULE_* role actions cleanly
 * ========================================================================== */
window.__SMYK_CLEAN_UI_V600__ = true;
(function () {
  if (window.__SMYK_CLEAN_UI_MOUNTED_V600__) return;
  window.__SMYK_CLEAN_UI_MOUNTED_V600__ = true;

  var V6 = {
    lastUserSig: '',
    config: null,
    activeKey: 'DASHBOARD'
  };

  var LEGACY_OVERLAP_IDS = [
    'wsNav', 'smykIvsWeSwitchV207', 'smykAdminTopFormsBtnV232', 'smyk490HdrAccountViewAsBtn',
    'smyk490CommandBar', 'smyk47OwnershipStrip', 'smyk423IconDock', 'smyk39CenterIconDock',
    'smyk38TopSmartBar', 's237GlobalQuickStrip', 'smyk44HdrFlagsBtn', 'smyk44HdrSettingsBtn',
    'smyk44NavAdminBtn', 'smyk44NavPartnerBtn', 'smyk461HdrPartnerBtn', 'smyk45HdrSubmittedBtn',
    'smyk473HdrOnboardingBtn', 'smyk490HdrCompactBtn', 'smyk490HdrControlBtn', 'smyk510VoiceChip',
    'smykMumbaiLiveBadge34', 'smykBottomMomentumDockV176', 'smykRightEdgeTieV239', 'smyk39GreenTieBtn',
    'smyk37AcademyEdgeBtn', 'smyk39EdgeGuideBtn', 'smyk48FranLauncherPill', 'smykCompFab277',
    'smyk432SubTabDeck', 'smyk41SubMoreBtn', 'smyk267RightActionPill', 'smyk267Drawer'
  ];

  var MODULE_SHORTCUT_ALIAS = {
    ADMISSION_FORM: 'NEW_ADM',
    DUE_FORM: 'DUE_FEE',
    EXPENSE_FORM: 'EXPENSE',
    PARTNERS_360: 'PARTNER_360',
    FACULTY_CLASSROOM: 'CLASSROOM',
    STAFF_ONBOARDING: 'HR_ONBOARDING',
    HR_ATTENDANCE: 'HR_ONBOARDING',
    SUBMITTED_FORMS: 'SUBMITTED_HIST'
  };

  var KNOWN_EMAIL_FIRST_NAMES = {
    'mmittal2000@gmail.com': 'Manish',
    'ggoyal75top@gmail.com': 'Girish',
    'mahiprathore444@gmail.com': 'Mahip',
    'slsharma365@gmail.com': 'Shankar',
    'sham9549813971@gmail.com': 'Shamshad',
    'rklodi95@gmail.com': 'Rakesh',
    'ruchitabiyani6@gmail.com': 'Ruchita',
    'priyankajoshi.samyak@gmail.com': 'Priyanka'
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function getActiveUserV600() {
    if (window.__smykLastLoginUser && window.__smykLastLoginUser.email) return window.__smykLastLoginUser;
    try {
      if (typeof state !== 'undefined' && state && state.user && state.user.email) return state.user;
    } catch (_e) {}
    return null;
  }

  function getCredsV600() {
    try {
      if (typeof window.getAuthCreds === 'function') {
        var ac = window.getAuthCreds();
        if (ac && ac.sessionToken) return ac;
      }
      if (typeof state !== 'undefined' && state && state.creds && state.creds.sessionToken) return state.creds;
      if (window.state && window.state.creds && window.state.creds.sessionToken) return window.state.creds;
      var savedRaw = localStorage.getItem('samyak_one_session_v59') || sessionStorage.getItem('samyak_one_session_v59') || localStorage.getItem('samyak_portal_creds_v1');
      if (savedRaw) {
        var parsed = JSON.parse(savedRaw);
        if (parsed && parsed.sessionToken) {
          var u0 = getActiveUserV600() || {};
          return {
            email: parsed.email || u0.realEmail || u0.email || '',
            impersonateEmail: parsed.impersonateEmail || (u0.isImpersonating ? (u0.email || '') : ''),
            sessionToken: parsed.sessionToken
          };
        }
      }
    } catch (_e) {}
    var u = getActiveUserV600() || {};
    var tok = '';
    try { tok = localStorage.getItem('smyk_session_token') || localStorage.getItem('samyak_session_token') || sessionStorage.getItem('smyk_session_token') || ''; } catch (_e2) {}
    return {
      email: u.realEmail || u.email || '',
      impersonateEmail: u.isImpersonating ? (u.email || '') : '',
      sessionToken: tok
    };
  }

  // 1. Single-Overlay Coordinator: Guarantee NO two modals or popovers ever overlap/block each other!
  window.smykV600CloseAllOverlays = function (exceptId) {
    var ids = [
      'smyk510MenuPopover',
      'topAccountPopover',
      'smyk600CmdPaletteBackdrop',
      'smyk531GreenTieModalBackdrop',
      'smyk490AccountModalBackdrop',
      'smyk490Partner360Backdrop',
      'smyk510VoiceAiBackdrop',
      'smyk610Student360Backdrop',
      'smyk610EcosystemBackdrop',
      'smyk610CameraModalBackdrop'
    ];
    for (var i = 0; i < ids.length; i++) {
      if (ids[i] === exceptId) continue;
      var el = document.getElementById(ids[i]);
      if (el) {
        el.classList.remove('open');
        if (el.id === 'topAccountPopover') el.style.display = 'none';
      }
    }
  };
  window.smykCloseAllModalsV600 = window.smykV600CloseAllOverlays;

  // 2. Actively neutralize any re-injected legacy overlapping chrome (including smyk267 floating black pill!)
  function neutralizeOverlappingChromeV600() {
    for (var i = 0; i < LEGACY_OVERLAP_IDS.length; i++) {
      var el = document.getElementById(LEGACY_OVERLAP_IDS[i]);
      if (el) {
        el.style.setProperty('display', 'none', 'important');
        el.style.setProperty('visibility', 'hidden', 'important');
        el.style.setProperty('pointer-events', 'none', 'important');
      }
    }
    var floaters = document.querySelectorAll('[id*="smyk267"], [class*="smyk267"], .smyk267-pill');
    for (var j = 0; j < floaters.length; j++) {
      floaters[j].style.setProperty('display', 'none', 'important');
    }
  }

  // 3. Apply Subtle Apple Frosted Light-Glass Role Theme Tokens instantaneously
  function applyRoleProjectThemeV600(project) {
    if (!project || !project.theme) return;
    var t = project.theme;
    var root = document.documentElement;
    root.setAttribute('data-smyk-project', project.projectCode || 'CENTER_OPS');
    root.style.setProperty('--v6-accent', t.accent || '#0071e3');
    root.style.setProperty('--v6-accent-dark', t.accentDark || '#0051a8');
    root.style.setProperty('--v6-accent-soft', t.accentSoft || 'rgba(0,113,227,0.11)');
    root.style.setProperty('--v6-header-bg', t.headerBg || 'rgba(255,255,255,0.94)');
    root.style.setProperty('--v6-top-stripe', t.topStripe || 'linear-gradient(90deg,#0071e3,#38bdf8)');
    root.style.setProperty('--v6-dock-bg', t.dockBg || 'linear-gradient(180deg,rgba(244,247,252,0.96),rgba(235,240,248,0.96))');
    root.style.setProperty('--v6-pill-bg', t.pillBg || '#eff6ff');
    root.style.setProperty('--v6-pill-ink', t.pillInk || '#1d4ed8');

    var brand = document.getElementById('topBrandGroupV123');
    if (brand) {
      var tag = document.getElementById('smyk600ProjectTag');
      if (!tag) {
        tag = document.createElement('span');
        tag.id = 'smyk600ProjectTag';
        brand.appendChild(tag);
      }
      var sig = project.projectIcon + ' ' + project.projectShort;
      if (tag.textContent !== sig) {
        tag.textContent = sig;
        tag.title = project.projectTitle + ' — ' + project.tagline;
      }
    }
  }

  // 4. Unified Action Router for Role-Defined Dock & Menu Items (100% Zero-Dead-Click Coverage!)
  window.__setV600ActiveKeyV670 = function (k) {
    V6.activeKey = k || '';
    renderRoleProjectDockV600();
  };

  window.runV600ProjectAction = function (actionCode, itemKey) {
    if (typeof window.handleMasterActionV670 === 'function') {
      V6.activeKey = itemKey || actionCode;
      renderRoleProjectDockV600();
      if (window.handleMasterActionV670(actionCode, itemKey) === true) return;
    }
    window.smykV600CloseAllOverlays();
    V6.activeKey = itemKey || actionCode;
    if (document.body) {
      if (actionCode === 'PILLAR_DASHBOARD') document.body.setAttribute('data-smyk-pillar', 'DASHBOARD');
      else if (actionCode === 'PILLAR_MY_ACTIONS') document.body.setAttribute('data-smyk-pillar', 'MY_ACTIONS');
      else if (actionCode === 'PILLAR_TEAM_ACTIONS') document.body.setAttribute('data-smyk-pillar', 'TEAM_ACTIONS');
      else if (actionCode === 'PILLAR_TASKS_4D') document.body.setAttribute('data-smyk-pillar', 'TASKS_4D');
      else if (actionCode === 'MODULE_PARTNERS_360' || actionCode === 'MODULE_PARTNER_360') {
        document.body.setAttribute('data-smyk-pillar', 'PARTNER_360');
        document.body.setAttribute('data-smyk-active-view', 'PARTNER_360');
      } else if (actionCode && actionCode.indexOf('MODULE_') === 0) document.body.setAttribute('data-smyk-pillar', 'MODULE');
    }
    renderRoleProjectDockV600();

    if (actionCode === 'V660_ALUMNI_PAGE' || actionCode === 'MODULE_ALUMNI') { if (typeof window.openSamyakErpPageV660 === 'function') return window.openSamyakErpPageV660('ALUMNI'); }
    if (actionCode === 'V660_GUIDE_BUDDY_PAGE' || actionCode === 'MODULE_GUIDE') { if (typeof window.openSamyakErpPageV660 === 'function') return window.openSamyakErpPageV660('GUIDE_BUDDY'); }
    if (actionCode === 'MODULE_COURSES_132') { if (typeof window.openSamyakErpPageV660 === 'function') return window.openSamyakErpPageV660('STUDENTS', 'COURSES_FEES'); }
    if (actionCode === 'MODULE_CERTIFICATES') { if (typeof window.openSamyakErpPageV660 === 'function') return window.openSamyakErpPageV660('STUDENTS', 'CERTIFICATES'); }
    if (actionCode === 'V660_STUDENTS_PAGE' || actionCode === 'MODULE_STUDENTS') {
      if (typeof window.openSamyakErpPageV660 === 'function') return window.openSamyakErpPageV660('STUDENTS');
    }
    if (actionCode === 'V660_STUDENT_360_PAGE' || actionCode === 'V610_STUDENT_360') {
      if (typeof window.openSamyakErpPageV660 === 'function') return window.openSamyakErpPageV660('STUDENT_360');
      if (typeof window.openStudent360WorkspaceV610 === 'function') return window.openStudent360WorkspaceV610('');
    }
    if (actionCode === 'V660_HR_PAGE' || actionCode === 'MODULE_HR_ATTENDANCE' || actionCode === 'MODULE_STAFF_ONBOARDING' || actionCode === 'MODULE_HR_ONBOARDING') {
      if (typeof window.openSamyakErpPageV660 === 'function') return window.openSamyakErpPageV660('HR');
    }
    if (actionCode === 'V660_PAYROLL_PAGE' || actionCode === 'MODULE_PAYROLL') {
      if (typeof window.openSamyakErpPageV660 === 'function') return window.openSamyakErpPageV660('PAYROLL');
    }
    if (actionCode === 'V660_HIRING_PAGE' || actionCode === 'MODULE_HIRING_FORM') {
      if (typeof window.openSamyakErpPageV660 === 'function') return window.openSamyakErpPageV660('HIRING');
    }
    if (actionCode === 'V660_HISAB_PAGE' || actionCode === 'MODULE_HISAB_KITAB') {
      if (typeof window.openSamyakErpPageV660 === 'function') return window.openSamyakErpPageV660('HISAB');
    }
    if (actionCode === 'V660_LEADS_PAGE' || actionCode === 'MODULE_LEADS' || actionCode === 'MODULE_VOICE_AI') {
      if (typeof window.openSamyakErpPageV660 === 'function') return window.openSamyakErpPageV660('LEADS');
    }
    if (actionCode === 'MODULE_PARTNERS_360' || actionCode === 'MODULE_PARTNER_360' || actionCode === 'MODULE_FRANCHISE_INTEL') {
      if (typeof window.openFranchisePartnersHubV650 === 'function') {
        return window.openFranchisePartnersHubV650(actionCode === 'MODULE_FRANCHISE_INTEL' ? 'SALES' : '');
      }
    }
    if (actionCode === 'V610_ECOSYSTEM_HUB') {
      if (typeof window.openEcosystemHubV610 === 'function') return window.openEcosystemHubV610('');
    }
    if (actionCode === 'MODULE_DATA_CORRECTION') {
      if (typeof window.openStudent360WorkspaceV610 === 'function') return window.openStudent360WorkspaceV610('', 'DATA_CORRECTION');
    }
    if (actionCode === 'PILLAR_DASHBOARD') {
      if (typeof window.goSamyakHomeV510 === 'function') return window.goSamyakHomeV510();
    }
    if (actionCode === 'PILLAR_MY_ACTIONS') {
      if (typeof window.openMyActionsV510 === 'function') return window.openMyActionsV510();
    }
    if (actionCode === 'PILLAR_TEAM_ACTIONS') {
      if (typeof window.openTeamActionsV510 === 'function') return window.openTeamActionsV510();
    }
    if (actionCode === 'PILLAR_TASKS_4D') {
      if (typeof window.openTasks4DStudioV510 === 'function') return window.openTasks4DStudioV510();
    }
    if (actionCode === 'CMD_BENCHMARKS') {
      if (typeof window.openFounderBenchmarkPlannerV268 === 'function') return window.openFounderBenchmarkPlannerV268();
    }
    if (actionCode === 'CMD_CONTROL') {
      if (typeof window.openCmdControlCockpitV490 === 'function') return window.openCmdControlCockpitV490();
    }
    if (actionCode && actionCode.indexOf('MODULE_') === 0) {
      var rawKey = actionCode.slice(7);
      var mappedKey = MODULE_SHORTCUT_ALIAS[rawKey] || rawKey;
      if (typeof window.runDockShortcutV510 === 'function') return window.runDockShortcutV510(mappedKey);
    }
  };

  // 5. Render Apple Frosted Light-Glass Zero-Clip Role Dock inside #smyk510AppleDockWrap
  function renderRoleProjectDockV600() { if (window.__SMYK_DOCK_OWNED_BY_V700__) return;
    var cfg = V6.config;
    if (!cfg || !cfg.project) return;
    var wrap = document.getElementById('smyk510AppleDockWrap');
    if (!wrap) return;
    var items = (cfg.project.dockItems || []).filter(function (x) { return x.key !== 'DASHBOARD'; });
    var badges = window.__smykV6BadgeCounts || {};
    var lens = window.__smykLensModeV670 || 'I';
    var myCnt = Number(badges.myActions || 0);
    var tmCnt = Number(badges.teamActions || 0);
    badges.smartActions = lens === 'WE' ? tmCnt : myCnt;

    var mainItems = items.filter(function (x) { return !x.iconOnly; });
    var iconItems = items.filter(function (x) { return Boolean(x.iconOnly); });

    var iWeHtml =
      '<div id="smyk670IvsWePill" class="smyk670-ive-seg" title="Switch between I (Depends on Me / My Scope) and We (Team &amp; Network View)">' +
        '<button type="button" class="smyk670-ive-btn' + (lens === 'I' ? ' active' : '') + '" onclick="window.setSamyakIvsWeModeV670(\'I\')">🙋 I' + (myCnt > 0 ? '<span class="smyk670-mini-cnt">' + esc(myCnt) + '</span>' : '') + '</button>' +
        '<button type="button" class="smyk670-ive-btn' + (lens === 'WE' ? ' active' : '') + '" onclick="window.setSamyakIvsWeModeV670(\'WE\')">👥 We</button>' +
      '</div>' +
      '<span class="smyk510-dock-sep" aria-hidden="true"></span>';

    var html = '<div id="smyk510AppleDock">' +
      iWeHtml +
      '<div class="smyk610-dock-scroll">' +
      mainItems.map(function (it) {
        var isAct = V6.activeKey === it.key;
        var bCnt = it.badgeKey ? Number(badges[it.badgeKey] || 0) : 0;
        var lbl = it.key === 'ACTIONS' ? (lens === 'WE' ? "Team's" : 'My Actions') : it.label;
        return '<button type="button" class="smyk510-dock-btn' + (isAct ? ' active' : '') + '" onclick="window.runV600ProjectAction(\'' + esc(it.action) + '\',\'' + esc(it.key) + '\')" title="' + esc(lbl) + '">' +
          '<span class="smyk510-dock-ico">' + it.icon + '</span><span>' + esc(lbl) + '</span>' +
          (bCnt > 0 ? '<span class="smyk610-dock-badge">' + esc(bCnt) + '</span>' : '') +
        '</button>';
      }).join('') +
      '</div>' +
      '<span class="smyk510-dock-sep" aria-hidden="true"></span>' +
      '<div class="smyk670-icon-cluster">' +
      iconItems.map(function (it) {
        var isAct = V6.activeKey === it.key;
        return '<button type="button" class="smyk510-dock-btn smyk670-ico-only' + (isAct ? ' active' : '') + '" onclick="window.runV600ProjectAction(\'' + esc(it.action) + '\',\'' + esc(it.key) + '\')" title="' + esc(it.label) + '" aria-label="' + esc(it.label) + '">' +
          '<span class="smyk510-dock-ico">' + it.icon + '</span>' +
        '</button>';
      }).join('') +
      '<button type="button" class="smyk510-dock-btn smyk670-ico-only" onclick="if(window.openAppleSpotlightCmdKV660)window.openAppleSpotlightCmdKV660(\'\')" title="Quick Search Students, 177 Courses &amp; Modules (⌘K / Ctrl+K)" aria-label="Quick Search">' +
        '<span class="smyk510-dock-ico">🔍</span>' +
      '</button>' +
      '<button type="button" id="smyk510MenuBtn" class="smyk510-dock-btn smyk670-ico-only" onclick="window.toggleV600RoleMenu(event)" title="All Modules, Classic Views &amp; Settings" aria-label="Menu">' +
        '<span class="smyk510-dock-ico">☰</span>' +
      '</button>' +
      '</div>' +
    '</div>';
    if (wrap.getAttribute('data-v600-sig') !== html) {
      wrap.setAttribute('data-v600-sig', html);
      wrap.setAttribute('data-last-sig', html);
      wrap.innerHTML = html;
    }
  }
  window.renderRoleProjectDockV600 = renderRoleProjectDockV600;

  // 6. Render Role-Specific Menu Popover (Cleanly Scoped to User's Project!)
  window.toggleV600RoleMenu = function (ev) {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    var pop = document.getElementById('smyk510MenuPopover');
    if (!pop) {
      pop = document.createElement('div');
      pop.id = 'smyk510MenuPopover';
      document.body.appendChild(pop);
    }
    var willOpen = !pop.classList.contains('open');
    window.smykV600CloseAllOverlays('smyk510MenuPopover');
    if (!willOpen) {
      pop.classList.remove('open');
      return;
    }
    var cfg = V6.config;
    var proj = (cfg && cfg.project) || { projectTitle: 'Samyak Workspace', projectIcon: '🏛️', tagline: '', menuGroups: [] };
    var groups = proj.menuGroups || [];
    pop.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:10px;margin-bottom:12px;border-bottom:1px solid #e2e8f0;">' +
        '<div><div style="font-size:14px;font-weight:800;color:#0f172a;">' + proj.projectIcon + ' ' + esc(proj.projectTitle) + '</div>' +
        '<div style="font-size:11.5px;color:#64748b;">' + esc(proj.tagline) + '</div></div>' +
        '<span style="font-size:11px;font-weight:700;padding:3px 9px;border-radius:999px;background:var(--v6-pill-bg);color:var(--v6-pill-ink);">' + esc((proj.theme && proj.theme.name) || 'Apple Clean') + '</span>' +
      '</div>' +
      '<div class="smyk510-menu-grid">' +
      groups.map(function (g) {
        return '<div><div class="smyk510-menu-col-title">' + esc(g.title) + '</div>' +
          (g.items || []).map(function (it) {
            return '<button type="button" class="smyk510-menu-item" onclick="window.runV600ProjectAction(\'' + esc(it.action) + '\',\'' + esc(it.key) + '\')">' +
              '<span>' + it.icon + '</span><span>' + esc(it.label) + '</span></button>';
          }).join('') + '</div>';
      }).join('') +
      '<div><div class="smyk510-menu-col-title">Personal &amp; Preferences</div>' +
        '<button type="button" class="smyk510-menu-item" onclick="window.smykV600CloseAllOverlays();if(window.openGreenTieTrackerV531)window.openGreenTieTrackerV531(\'MY_TIE\');"><span>👔</span><span>Green Tie Fulfillment Tracker</span></button>' +
        '<button type="button" class="smyk510-menu-item" onclick="window.smykV600CloseAllOverlays();if(window.openAccountViewAsModalV490)window.openAccountViewAsModalV490();"><span>👤</span><span>Account &amp; View As Role</span></button>' +
      '</div>' +
      '</div>';
    var mBtn = document.getElementById('smyk510MenuBtn');
    if (mBtn && mBtn.getBoundingClientRect) {
      var r = mBtn.getBoundingClientRect();
      pop.style.setProperty('top', Math.max(10, Math.round(r.bottom + 8)) + 'px', 'important');
      pop.style.setProperty('right', Math.max(12, Math.round(window.innerWidth - r.right)) + 'px', 'important');
    }
    pop.classList.add('open');
  };

  function fetchRoleProjectConfigV600() {
    var u = getActiveUserV600();
    var creds = getCredsV600();
    if ((!u || !u.email) && (!creds || !creds.email)) return;
    var hasTok = Boolean(creds && creds.sessionToken && String(creds.sessionToken).length >= 10);
    var emSig = (u && u.email) || (creds && creds.email) || '';
    var sig = String(emSig) + '|' + String((u && u.role) || '') + '|' + String(Boolean(u && u.isImpersonating)) + '|tok:' + (hasTok ? '1' : '0');
    if (sig === V6.lastUserSig && V6.config) {
      applyRoleProjectThemeV600(V6.config.project);
      renderRoleProjectDockV600();
      return;
    }
    V6.lastUserSig = sig;
    fetch('/api/v34/rpc/getRoleProjectWorkspaceConfigV600', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ args: [creds] })
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        var res = (data && data.rpcResult) ? data.rpcResult : data;
        if (res && res.ok && res.project) {
          V6.config = res;
          V6.activeKey = res.project.defaultPillar || (res.project.dockItems[0] && res.project.dockItems[0].key) || 'DASHBOARD';
          applyRoleProjectThemeV600(res.project);
          renderRoleProjectDockV600();
        }
      })
      .catch(function () {});
  }

  document.addEventListener('click', function (ev) {
    var pop = document.getElementById('smyk510MenuPopover');
    var btn = document.getElementById('smyk510MenuBtn');
    if (pop && pop.classList.contains('open') && !pop.contains(ev.target) && (!btn || !btn.contains(ev.target))) {
      pop.classList.remove('open');
    }
  });

  /* === V6.1.0 JOYFUL UX ENGINE (Proper staffName Greeting + ⌘K Quick-Find) === */
  var DID_YOU_KNOW_TIPS_V600 = [
    "Student 360° Bound Actions: Search any Student ID or Mobile once — Collect Due, Issue Books, Cert/eKYC, GST & Transfers inherit student data as-is!",
    "Smart Camera & Image Autofill: Snap or paste any NSDC Form or UPI screenshot on Admission / Due Fee forms to auto-fill fields (editable by counselor).",
    "Press ⌘K (or Ctrl+K) anytime to jump straight to Student 360°, Operations Hub, forms, or 132 brochures in 1 second.",
    "Hardened Dropdowns: Brand-Owned centers use verified 195-Faculty dropdowns while Partner centers get 3-letter assisted trainer entry.",
    "Evening & Sunday Waiver: Fee screenshots collected after 7:00 PM or on Sundays are automatically granted next-morning grace without flagging.",
    "Excel Speed Boost: Press Alt + = to AutoSum any column instantly, or Ctrl + E (Flash Fill) to split names & phone numbers automatically.",
    "TallyPrime Pro Tip: Press Alt + G (Go To) from any screen to jump directly to Day Book, Ledger, or Outstanding reports without losing your entry.",
    "NO-DEMO Policy: Samyak counselors book free 1-on-1 Live Lab Consultations (never 'demo classes') so students experience real mentor-led labs.",
    "150+ Branches Brochures: All 132 course brochures are locked 4-page 150+ Branches (India & Overseas) PDFs — always fresh and verified.",
    "Operations Hub: Manage Jaipur HO Godown Books (3,736 units), External Faculty (<=1/3 Fee Cap), Placements QR Gate & ByLoan Recon natively.",
    "ByLoan Admissions: Upload the loan sanction proof directly in Smart Admission — Accounts Loan Reconciliation verifies it in 1 click.",
    "Google SSO Fast-Pass: Sign in with your verified Google account for <10ms zero-OTP access across every Samyak device."
  ];

  var V6_UX = { tipIdx: (new Date().getDate() + new Date().getHours()) % DID_YOU_KNOW_TIPS_V600.length, ribbonDismissed: false, lastRibSig: '' };

  function getGreetingV600() {
    var hr = new Date().getHours();
    if (hr < 12) return "Good morning";
    if (hr < 17) return "Good afternoon";
    return "Good evening";
  }

  function getUserFirstNameV600() {
    var u = getActiveUserV600() || {};
    var emLow = String(u.email || '').trim().toLowerCase();
    var raw = String(u.staffName || u.name || u.displayName || '').trim();
    if (!raw && KNOWN_EMAIL_FIRST_NAMES[emLow]) return KNOWN_EMAIL_FIRST_NAMES[emLow];
    if (!raw || raw.indexOf('@') !== -1) {
      if (KNOWN_EMAIL_FIRST_NAMES[emLow]) return KNOWN_EMAIL_FIRST_NAMES[emLow];
      raw = emLow.split('@')[0].replace(/[0-9_.-]+/g, ' ').trim();
    }
    raw = raw
      .replace(/\([^)]*\)/g, '')
      .replace(/^[A-Z]{2,4}\s*-\s*/i, '')
      .trim();
    var first = (raw.split(/\s+/)[0] || 'Team').trim();
    return first ? (first.charAt(0).toUpperCase() + first.slice(1)) : 'Team';
  }
  window.getUserFirstNameV600 = getUserFirstNameV600;

  function openPrideAcademyV600() {
    window.smykV600CloseAllOverlays();
    if (typeof window.openSamyakPrideAcademy38 === 'function') {
      try { window.openSamyakPrideAcademy38(); return; } catch (_) {}
    }
    if (typeof window.runDockShortcutV510 === 'function') {
      window.runDockShortcutV510('PRIDE_ACADEMY');
    }
  }
  window.openPrideAcademyV600 = openPrideAcademyV600;

  function renderEnergyRibbonV600() {
    if (V6_UX.ribbonDismissed) return;
    var u = getActiveUserV600();
    if (!u || !u.email) return;
    var topBar = document.querySelector(".top-bar");
    if (!topBar || !topBar.parentNode) return;
    var rib = document.getElementById("smyk600EnergyRibbon");
    if (!rib) {
      rib = document.createElement("div");
      rib.id = "smyk600EnergyRibbon";
      rib.setAttribute("role", "region");
      rib.setAttribute("aria-label", "Daily Energy & Did You Know");
      topBar.insertAdjacentElement("afterend", rib);
    }
    var first = getUserFirstNameV600();
    var greet = getGreetingV600();
    var projCode = (V6.config && V6.config.project && V6.config.project.projectCode) || '';
    var isCmdOrExec = !u.isImpersonating && (String(u.email || '').toLowerCase() === 'mmittal2000@gmail.com' || projCode === 'CMD_EXECUTIVE' || /SUPERADMIN|CMD|PLACEMENTS|PROJECT-MANAGER/i.test(String(u.role || '')));
    var tip = DID_YOU_KNOW_TIPS_V600[V6_UX.tipIdx % DID_YOU_KNOW_TIPS_V600.length];
    var sig = greet + '|' + first + '|' + (isCmdOrExec ? 'EXEC' : tip);
    if (V6_UX.lastRibSig === sig) return;
    V6_UX.lastRibSig = sig;
    if (isCmdOrExec) {
      rib.innerHTML =
        '<div class="smyk600-energy-left">' +
          '<span class="smyk600-energy-greet">✨ ' + esc(greet) + ', ' + esc(first) + '</span>' +
          '<span class="smyk600-energy-tip" style="color:#475569;">1-Click Executive Launchpad · Press <b>⌘K</b> anytime to jump to any student or module</span>' +
        '</div>' +
        '<div class="smyk600-energy-actions">' +
          '<button type="button" class="smyk600-energy-btn" id="smyk600Stu360QuickBtn">🎓 Student 360°</button>' +
          '<button type="button" class="smyk600-energy-btn" onclick="if(window.openEcosystemHubV610)window.openEcosystemHubV610(\'\')">🏢 Operations Hub (8)</button>' +
          '<button type="button" class="smyk600-energy-btn" onclick="window.runV600ProjectAction(\'MODULE_VOICE_AI\',\'VOICE_AI\')">🎙️ Voice AI</button>' +
          '<button type="button" class="smyk600-energy-btn pride" onclick="window.runV600ProjectAction(\'PILLAR_TASKS_4D\',\'TASKS_4D\')">✅ 4D Tasks</button>' +
          '<button type="button" class="smyk600-energy-close" id="smyk600CloseRibbonBtn" title="Hide for this session">×</button>' +
        '</div>';
    } else {
      rib.innerHTML =
        '<div class="smyk600-energy-left">' +
          '<span class="smyk600-energy-greet">✨ ' + esc(greet) + ', ' + esc(first) + '!</span>' +
          '<span class="smyk600-energy-tip"><strong>💡 Tip:</strong> ' + esc(tip) + '</span>' +
        '</div>' +
        '<div class="smyk600-energy-actions">' +
          '<button type="button" class="smyk600-energy-btn" id="smyk600Stu360QuickBtn">🎓 Student 360°</button>' +
          '<button type="button" class="smyk600-energy-btn" onclick="if(window.openEcosystemHubV610)window.openEcosystemHubV610(\'\')">🏢 Ops Hub</button>' +
          '<button type="button" class="smyk600-energy-btn" id="smyk600NextTipBtn">↻ Next Tip</button>' +
          '<button type="button" class="smyk600-energy-btn pride" id="smyk600PrideBtn">🎓 Pride Academy</button>' +
          '<button type="button" class="smyk600-energy-close" id="smyk600CloseRibbonBtn" title="Hide for this session">×</button>' +
        '</div>';
    }

    var s360Btn = document.getElementById("smyk600Stu360QuickBtn");
    if (s360Btn) s360Btn.onclick = function () {
      if (typeof window.openStudent360WorkspaceV610 === 'function') window.openStudent360WorkspaceV610('');
    };
    var nextBtn = document.getElementById("smyk600NextTipBtn");
    if (nextBtn) nextBtn.onclick = function () {
      V6_UX.tipIdx = (V6_UX.tipIdx + 1) % DID_YOU_KNOW_TIPS_V600.length;
      V6_UX.lastRibSig = '';
      renderEnergyRibbonV600();
    };
    var prideBtn = document.getElementById("smyk600PrideBtn");
    if (prideBtn) prideBtn.onclick = openPrideAcademyV600;
    var closeBtn = document.getElementById("smyk600CloseRibbonBtn");
    if (closeBtn) closeBtn.onclick = function () {
      V6_UX.ribbonDismissed = true;
      rib.classList.add("smyk600-collapsed");
    };
  }

  function ensureQuickFindButtonV600() {
    var hr = document.querySelector(".top-bar .header-right");
    if (!hr) return;
    if (!document.getElementById("smyk600QuickFindBtn")) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.id = "smyk600QuickFindBtn";
      btn.title = "Quick Find Student 360°, forms, modules or brochures (⌘K)";
      btn.innerHTML = '<span>🔍 Find</span><kbd>⌘K</kbd>';
      btn.onclick = function () { openQuickFindV600(); };
      hr.insertBefore(btn, hr.firstChild);
    }
  }

  function collectAllowedSearchItemsV600() {
    var items = [];
    var seen = {};
    var proj = V6.config && V6.config.project;
    if (proj && Array.isArray(proj.dockItems)) {
      proj.dockItems.forEach(function (it) {
        if (!it || !it.key || seen[it.key]) return;
        seen[it.key] = true;
        items.push({ key: it.key, label: (it.icon ? it.icon + " " : "") + it.label, category: "Top Dock", raw: it });
      });
    }
    if (proj && Array.isArray(proj.menuGroups)) {
      proj.menuGroups.forEach(function (g) {
        (g.items || []).forEach(function (it) {
          if (!it || !it.key || seen[it.key]) return;
          seen[it.key] = true;
          items.push({ key: it.key, label: (it.icon ? it.icon + " " : "") + it.label, category: g.title || "Menu", raw: it });
        });
      });
    }
    if (!seen["STUDENT_360"]) {
      items.unshift({ key: "STUDENT_360", label: "🎓 Student 360° — All Bound Student Actions (Data As-Is)", category: "Student OS", action: function () {
        if (window.openStudent360WorkspaceV610) window.openStudent360WorkspaceV610('');
      }});
    }
    if (!seen["PRIDE_ACADEMY"]) {
      items.push({ key: "PRIDE_ACADEMY", label: "🎓 Pride Academy — Daily Boosters & Playbooks", category: "Growth", action: openPrideAcademyV600 });
    }
    if (!seen["GREEN_TIE"]) {
      items.push({ key: "GREEN_TIE", label: "👔 Green Tie Fulfillment Tracker", category: "Ownership", action: function () {
        if (window.openGreenTieTrackerV531) window.openGreenTieTrackerV531('MY_TIE');
      }});
    }
    return items;
  }

  function closeQuickFindV600() {
    var bd = document.getElementById("smyk600CmdPaletteBackdrop");
    if (bd) bd.classList.remove("open");
  }
  window.closeQuickFindV600 = closeQuickFindV600;

  function openQuickFindV600() {
    window.smykV600CloseAllOverlays('smyk600CmdPaletteBackdrop');
    var bd = document.getElementById("smyk600CmdPaletteBackdrop");
    if (!bd) {
      bd = document.createElement("div");
      bd.id = "smyk600CmdPaletteBackdrop";
      bd.innerHTML =
        '<div id="smyk600CmdPaletteModal" role="dialog" aria-label="Quick Find">' +
          '<div class="smyk600-qf-head">' +
            '<span style="font-size:17px;">🔍</span>' +
            '<input id="smyk600QuickFindInput" type="text" placeholder="Type Student Enrolment ID / 10-digit Mobile, or find forms &amp; tools..." autocomplete="off" />' +
            '<button type="button" class="smyk600-energy-close" id="smyk600QfCloseBtn">×</button>' +
          '</div>' +
          '<div class="smyk600-qf-list" id="smyk600QfList"></div>' +
          '<div class="smyk600-qf-foot"><span>Tip: Enter any Student ID or Mobile to open Student 360° directly</span><span>ESC to close</span></div>' +
        '</div>';
      bd.addEventListener("click", function (ev) { if (ev.target === bd) closeQuickFindV600(); });
      document.body.appendChild(bd);
      var closeB = document.getElementById("smyk600QfCloseBtn");
      if (closeB) closeB.onclick = closeQuickFindV600;
      var inp = document.getElementById("smyk600QuickFindInput");
      if (inp) inp.addEventListener("input", function () { renderQuickFindResultsV600(inp.value); });
    }
    bd.classList.add("open");
    var inpEl = document.getElementById("smyk600QuickFindInput");
    if (inpEl) { inpEl.value = ""; setTimeout(function () { inpEl.focus(); }, 20); }
    renderQuickFindResultsV600("");
  }
  window.openQuickFindV600 = openQuickFindV600;

  function renderQuickFindResultsV600(q) {
    var list = document.getElementById("smyk600QfList");
    if (!list) return;
    var rawQ = String(q || "").trim();
    var query = rawQ.toLowerCase();
    list.innerHTML = "";

    // Instant Student 360° Jump Row whenever user types digits or Enrolment ID!
    if (rawQ.length >= 3 && /\d{3,}/.test(rawQ)) {
      var stuRow = document.createElement("button");
      stuRow.type = "button";
      stuRow.className = "smyk600-qf-item";
      stuRow.innerHTML = '<span>🎓 Open Student 360° for <strong>"' + esc(rawQ) + '"</strong> (All Bound Actions)</span><span class="smyk600-qf-cat">Student 360°</span>';
      stuRow.onclick = function () {
        closeQuickFindV600();
        if (window.openStudent360WorkspaceV610) window.openStudent360WorkspaceV610(rawQ);
      };
      list.appendChild(stuRow);
    }

    var all = collectAllowedSearchItemsV600();
    var filtered = all.filter(function (it) {
      if (!query) return true;
      return (it.label + " " + it.category + " " + it.key).toLowerCase().indexOf(query) !== -1;
    });
    if (!filtered.length && !list.children.length) {
      list.innerHTML = '<div style="padding:18px;text-align:center;color:#64748b;font-size:13px;">No matching tools in your role workspace.</div>';
      return;
    }
    filtered.slice(0, 14).forEach(function (it) {
      var row = document.createElement("button");
      row.type = "button";
      row.className = "smyk600-qf-item";
      row.innerHTML = '<span>' + it.label + '</span><span class="smyk600-qf-cat">' + esc(it.category) + '</span>';
      row.onclick = function () {
        closeQuickFindV600();
        if (typeof it.action === "function") { it.action(); return; }
        if (it.raw && it.raw.action) { window.runV600ProjectAction(it.raw.action, it.raw.key); }
      };
      list.appendChild(row);
    });
  }

  document.addEventListener("keydown", function (ev) {
    if ((ev.metaKey || ev.ctrlKey) && String(ev.key || "").toLowerCase() === "k") {
      ev.preventDefault();
      var bd = document.getElementById("smyk600CmdPaletteBackdrop");
      if (bd && bd.classList.contains("open")) closeQuickFindV600();
      else openQuickFindV600();
    } else if (ev.key === "Escape") {
      closeQuickFindV600();
    }
  });

  function tickV600() {
    neutralizeOverlappingChromeV600();
    ensureQuickFindButtonV600();
    fetchRoleProjectConfigV600();
    renderEnergyRibbonV600();
  }

  setTimeout(tickV600, 140);
  setInterval(tickV600, 1100);
})();
