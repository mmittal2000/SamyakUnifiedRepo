/* ==========================================================================
 * Samyak Unified Master v6.7.0 — Authoritative Navigation, Yesterday's Classic
 * Views Bridge, [I | We] Lens, Admin Command Hub (Automations + BO Auto-Certs +
 * Form Sync Watchdog), & Right-Edge Red/Yellow/Green Personal Gamification Coach
 * ========================================================================== */
(function () {
  'use strict';
  if (window.__SMYK_MASTER_V670_MOUNTED__) return;
  window.__SMYK_MASTER_V670_MOUNTED__ = true;
  window.__SMYK_STAGE_LOCKED_V670__ = true;
  window.__smykActiveStageV670 = 'HOME';
  window.__smykLensModeV670 = 'I'; // 'I' (Depends on Me / My Scope) | 'WE' (Team / Network)

  var M670 = {
    adminTab: 'AUTOMATIONS', // AUTOMATIONS | BO_CERTS | WATCHDOG | HISAB | HR | PAYROLL | HIRING
    autoInventory: null,
    coachData: null,
    coachTab: 'MINE', // MINE | TEAM
    coachFilter: 'ALL'
  };

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function fmtRs(n) {
    var v = Math.round(Number(n || 0));
    return (v < 0 ? '-' : '') + '₹' + Math.abs(v).toLocaleString('en-IN');
  }

  function getUserV670() {
    if (window.__smykLastLoginUser && window.__smykLastLoginUser.email) return window.__smykLastLoginUser;
    try {
      if (typeof state !== 'undefined' && state && state.user && state.user.email) return state.user;
    } catch (_e) {}
    return (window.state && window.state.user) || null;
  }

  function getCredsV670() {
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
          var u0 = getUserV670() || {};
          return {
            email: p.email || u0.realEmail || u0.email || '',
            impersonateEmail: p.impersonateEmail || (u0.isImpersonating ? (u0.email || '') : ''),
            sessionToken: p.sessionToken
          };
        }
      }
    } catch (_e) {}
    var u = getUserV670() || {};
    return {
      email: u.realEmail || u.email || '',
      impersonateEmail: u.isImpersonating ? (u.email || '') : '',
      sessionToken: localStorage.getItem('smyk_session_token') || ''
    };
  }

  function rpcV670(fnName, args, cb) {
    fetch('/api/v34/rpc/' + encodeURIComponent(fnName), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ args: args || [] })
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var res = (d && Object.prototype.hasOwnProperty.call(d, 'rpcResult')) ? d.rpcResult : d;
        if (cb) cb(res);
      })
      .catch(function () { if (cb) cb(null); });
  }

  // ==========================================================================
  // 1. DISARM LEGACY enforceStableSinglePageV461 FROM HIDING CUSTOM STAGES!
  // ==========================================================================
  function guardLegacySinglePageEnforcerV670() {
    window.V71_CHROME_BAR_IDS = Object.assign(window.V71_CHROME_BAR_IDS || {}, {
      subTabBar: 1,
      kpiStrip: 1,
      toast: 1,
      smyk660UnifiedPageStage: 1,
      smyk650FranchisePartnerWorkspace: 1,
      smyk510MyActionsPanel: 1,
      smyk510TeamActionsPanel: 1,
      smyk510Tasks4DPanel: 1,
      smyk670AdminCommandStage: 1
    });
    if (typeof window.enforceStableSinglePageV461 === 'function' && !window.enforceStableSinglePageV461.__v670Guarded) {
      var origEnf = window.enforceStableSinglePageV461;
      var wrapped = function () {
        if (window.__smykActiveStageV670 === 'CUSTOM') return;
        return origEnf.apply(this, arguments);
      };
      wrapped.__v670Guarded = true;
      window.enforceStableSinglePageV461 = wrapped;
    }
  }

  var ALL_CUSTOM_STAGES_V670 = [
    'smyk660UnifiedPageStage',
    'smyk650FranchisePartnerWorkspace',
    'smyk510MyActionsPanel',
    'smyk510TeamActionsPanel',
    'smyk510Tasks4DPanel',
    'smyk670AdminCommandStage',
    'ws-partner-v44'
  ];

  // Authoritative Single-Stage Switcher
  window.activateCustomStageV670 = function (stageElementId, pillarName, dockKey) {
    guardLegacySinglePageEnforcerV670();
    if (typeof window.smykV600CloseAllOverlays === 'function') window.smykV600CloseAllOverlays();
    window.closeRightEdgeCoachV670();

    window.__smykActiveStageV670 = 'CUSTOM';
    if (typeof window.__setS510ActivePillarV670 === 'function') window.__setS510ActivePillarV670(pillarName || 'V660_STAGE');
    if (dockKey && typeof window.__setV600ActiveKeyV670 === 'function') window.__setV600ActiveKeyV670(dockKey);

    if (document.body) {
      document.body.setAttribute('data-smyk-stage', 'CUSTOM');
      document.body.setAttribute('data-smyk-pillar', pillarName || 'V660_STAGE');
      document.body.setAttribute('data-smyk-active-view', pillarName || 'V660_STAGE');
    }

    var app = document.getElementById('portalApp') || document.body;
    ALL_CUSTOM_STAGES_V670.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) {
        el.classList.remove('smyk-v670-active-stage');
        if (id !== stageElementId) el.style.display = 'none';
      }
    });

    var target = document.getElementById(stageElementId);
    if (!target) {
      target = document.createElement('section');
      target.id = stageElementId;
      app.insertBefore(target, app.firstChild);
    }
    if (target.parentElement !== app && app.id === 'portalApp') {
      app.insertBefore(target, app.firstChild);
    }
    target.classList.add('smyk-v670-active-stage');
    target.style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return target;
  };

  // Switch to Yesterday's Proven Classic Portal Grids (Student Sheet, Due View, HQ Admin Tabs, Forms, Certs!)
  window.openClassicPortalWorkspaceV670 = function (ws, subTab, dockKey) {
    guardLegacySinglePageEnforcerV670();
    if (typeof window.smykV600CloseAllOverlays === 'function') window.smykV600CloseAllOverlays();
    window.closeRightEdgeCoachV670();

    ALL_CUSTOM_STAGES_V670.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) {
        el.classList.remove('smyk-v670-active-stage');
        el.style.display = 'none';
      }
    });
    var hero = document.getElementById('smyk510ExecSalesHero');
    if (hero) hero.style.setProperty('display', 'none', 'important');

    window.__smykActiveStageV670 = 'CLASSIC';
    if (typeof window.__setS510ActivePillarV670 === 'function') window.__setS510ActivePillarV670('MODULE');
    if (dockKey && typeof window.__setV600ActiveKeyV670 === 'function') window.__setV600ActiveKeyV670(dockKey);

    if (document.body) {
      document.body.setAttribute('data-smyk-stage', 'CLASSIC');
      document.body.setAttribute('data-smyk-pillar', 'MODULE');
      document.body.setAttribute('data-smyk-classic-ws', subTab === 'students' || subTab === 'due_view_v91' ? 'students' : ws);
      document.body.setAttribute('data-smyk-active-view', ws === 'forms' ? 'FORMS' : 'CLASSIC');
    }

    if (ws === 'forms' && typeof window.openFormDirectV630 === 'function') {
      window.openFormDirectV630(subTab || 'admission');
      return;
    }
    if (typeof window.smykNavigateAtomicV461 === 'function') {
      window.smykNavigateAtomicV461(ws, subTab || '');
    } else if (typeof window.switchWorkspace === 'function') {
      window.switchWorkspace(ws);
      if (subTab && typeof window.switchSubTab === 'function') window.switchSubTab(subTab);
    }
  };

  window.openClassicStudentSheetV670 = function (subMode) {
    window.openClassicPortalWorkspaceV670('ops', subMode || 'students', 'STUDENTS');
  };

  // Home Logo Click -> Clean Sales Pulse Dashboard Anytime!
  window.goSamyakHomeV670 = function () {
    guardLegacySinglePageEnforcerV670();
    if (typeof window.smykV600CloseAllOverlays === 'function') window.smykV600CloseAllOverlays();
    window.closeRightEdgeCoachV670();

    ALL_CUSTOM_STAGES_V670.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) {
        el.classList.remove('smyk-v670-active-stage');
        el.style.display = 'none';
      }
    });

    window.__smykActiveStageV670 = 'HOME';
    if (typeof window.__setS510ActivePillarV670 === 'function') window.__setS510ActivePillarV670('DASHBOARD');
    if (typeof window.__setV600ActiveKeyV670 === 'function') window.__setV600ActiveKeyV670('');
    if (document.body) {
      document.body.setAttribute('data-smyk-stage', 'HOME');
      document.body.setAttribute('data-smyk-pillar', 'DASHBOARD');
      document.body.removeAttribute('data-smyk-active-view');
    }
    if (typeof window.goSamyakHomeV510 === 'function') {
      window.goSamyakHomeV510();
    }
    var hero = document.getElementById('smyk510ExecSalesHero');
    if (hero) hero.style.removeProperty('display');
  };

  // ==========================================================================
  // 2. [ 🙋 I | 👥 We ] LENS SWITCHER + UNIFIED DOCK ACTION ROUTER
  // ==========================================================================
  window.setSamyakIvsWeModeV670 = function (mode) {
    window.__smykLensModeV670 = mode === 'WE' ? 'WE' : 'I';
    if (typeof window.renderRoleProjectDockV600 === 'function') window.renderRoleProjectDockV600();

    // Drive active view immediately when toggling I vs We!
    var curStage = document.body && document.body.getAttribute('data-smyk-pillar');
    if (curStage === 'TASKS_4D') {
      if (typeof window.openTasks4DStudioV510 === 'function') {
        window.activateCustomStageV670('smyk510Tasks4DPanel', 'TASKS_4D', 'TASKS_4D');
        window.openTasks4DStudioV510();
        setTimeout(function () {
          // Click 'My Tasks' or 'Everyone's Tasks' filter pill inside Tasks Studio if present
          var btns = document.querySelectorAll('#smyk510Tasks4DPanel button');
          for (var i = 0; i < btns.length; i++) {
            var tx = String(btns[i].textContent || '');
            if (window.__smykLensModeV670 === 'I' && /My Tasks/i.test(tx)) { btns[i].click(); break; }
            if (window.__smykLensModeV670 === 'WE' && /Everyone/i.test(tx)) { btns[i].click(); break; }
          }
        }, 60);
      }
      return;
    }
    // Otherwise open My Actions (for I) or Team's Department Queues (for We) right away!
    if (window.__smykLensModeV670 === 'WE') {
      window.handleMasterActionV670('PILLAR_TEAM_ACTIONS', 'ACTIONS');
    } else {
      window.handleMasterActionV670('PILLAR_MY_ACTIONS', 'ACTIONS');
    }
  };

  window.handleMasterActionV670 = function (actionCode, itemKey) {
    guardLegacySinglePageEnforcerV670();

    if (actionCode === 'PILLAR_DASHBOARD') {
      window.goSamyakHomeV670();
      return true;
    }
    if (actionCode === 'PILLAR_SMART_ACTIONS') {
      if (window.__smykLensModeV670 === 'WE') {
        return window.handleMasterActionV670('PILLAR_TEAM_ACTIONS', itemKey || 'ACTIONS');
      }
      return window.handleMasterActionV670('PILLAR_MY_ACTIONS', itemKey || 'ACTIONS');
    }
    if (actionCode === 'PILLAR_MY_ACTIONS') {
      window.__smykLensModeV670 = 'I';
      if (typeof window.openMyActionsV510 === 'function') window.openMyActionsV510();
      window.activateCustomStageV670('smyk510MyActionsPanel', 'MY_ACTIONS', itemKey || 'ACTIONS');
      return true;
    }
    if (actionCode === 'PILLAR_TEAM_ACTIONS') {
      window.__smykLensModeV670 = 'WE';
      if (typeof window.openTeamActionsV510 === 'function') window.openTeamActionsV510();
      window.activateCustomStageV670('smyk510TeamActionsPanel', 'TEAM_ACTIONS', itemKey || 'ACTIONS');
      return true;
    }
    if (actionCode === 'PILLAR_TASKS_4D') {
      if (typeof window.openTasks4DStudioV510 === 'function') window.openTasks4DStudioV510();
      window.activateCustomStageV670('smyk510Tasks4DPanel', 'TASKS_4D', itemKey || 'TASKS_4D');
      return true;
    }
    if (actionCode === 'V670_UDAAN_ACADEMY' || actionCode === 'MODULE_PRIDE_ACADEMY' || actionCode === 'MODULE_UDAAN_ACADEMY') {
      window.openUdaanOnboardingHubV670('ONBOARDING');
      return true;
    }
    if (actionCode === 'V670_ADMIN_HUB') {
      window.openAdminCommandHubV670('AUTOMATIONS');
      return true;
    }
    if (actionCode === 'V660_STUDENTS_PAGE' || actionCode === 'MODULE_STUDENTS') {
      if (typeof window.openSamyakErpPageV660 === 'function') {
        window.openSamyakErpPageV660('STUDENTS');
        window.activateCustomStageV670('smyk660UnifiedPageStage', 'V660_STAGE', 'STUDENTS');
        return true;
      }
    }
    if (actionCode === 'MODULE_COURSES_132') {
      if (typeof window.openSamyakErpPageV660 === 'function') {
        window.openSamyakErpPageV660('STUDENTS', 'COURSES_FEES');
        window.activateCustomStageV670('smyk660UnifiedPageStage', 'V660_STAGE', 'STUDENTS');
        return true;
      }
    }
    if (actionCode === 'MODULE_CERTIFICATES') {
      if (typeof window.openSamyakErpPageV660 === 'function') {
        window.openSamyakErpPageV660('STUDENTS', 'CERTIFICATES');
        window.activateCustomStageV670('smyk660UnifiedPageStage', 'V660_STAGE', 'STUDENTS');
        return true;
      }
    }
    if (actionCode === 'V660_STUDENT_360_PAGE' || actionCode === 'V610_STUDENT_360') {
      if (typeof window.openSamyakErpPageV660 === 'function') {
        window.openSamyakErpPageV660('STUDENT_360');
        window.activateCustomStageV670('smyk660UnifiedPageStage', 'V660_STAGE', 'STUDENTS');
        return true;
      }
    }
    if (actionCode === 'MODULE_PARTNERS_360' || actionCode === 'MODULE_PARTNER_360' || actionCode === 'MODULE_FRANCHISE_INTEL') {
      if (typeof window.openFranchisePartnersHubV650 === 'function') {
        window.openFranchisePartnersHubV650(actionCode === 'MODULE_FRANCHISE_INTEL' ? 'SALES' : '');
        window.activateCustomStageV670('smyk650FranchisePartnerWorkspace', 'PARTNER_360', 'PARTNERS_360');
        return true;
      }
    }
    if (actionCode === 'V660_LEADS_PAGE' || actionCode === 'MODULE_LEADS' || actionCode === 'MODULE_VOICE_AI') {
      if (typeof window.openSamyakErpPageV660 === 'function') {
        window.openSamyakErpPageV660('LEADS');
        window.activateCustomStageV670('smyk660UnifiedPageStage', 'V660_STAGE', itemKey || 'QUICK_VOICE');
        return true;
      }
    }
    if (actionCode === 'V660_HR_PAGE' || actionCode === 'MODULE_HR_ATTENDANCE' || actionCode === 'MODULE_STAFF_ONBOARDING' || actionCode === 'MODULE_HR_ONBOARDING') {
      if (typeof window.openSamyakErpPageV660 === 'function') {
        window.openSamyakErpPageV660('HR');
        window.activateCustomStageV670('smyk660UnifiedPageStage', 'V660_STAGE', itemKey || 'ADMIN_HUB');
        return true;
      }
    }
    if (actionCode === 'V660_PAYROLL_PAGE' || actionCode === 'MODULE_PAYROLL') {
      if (typeof window.openSamyakErpPageV660 === 'function') {
        window.openSamyakErpPageV660('PAYROLL');
        window.activateCustomStageV670('smyk660UnifiedPageStage', 'V660_STAGE', itemKey || 'ADMIN_HUB');
        return true;
      }
    }
    if (actionCode === 'V660_HIRING_PAGE' || actionCode === 'MODULE_HIRING_FORM') {
      if (typeof window.openSamyakErpPageV660 === 'function') {
        window.openSamyakErpPageV660('HIRING');
        window.activateCustomStageV670('smyk660UnifiedPageStage', 'V660_STAGE', itemKey || 'ADMIN_HUB');
        return true;
      }
    }
    if (actionCode === 'V660_HISAB_PAGE' || actionCode === 'MODULE_HISAB_KITAB') {
      if (typeof window.openSamyakErpPageV660 === 'function') {
        window.openSamyakErpPageV660('HISAB');
        window.activateCustomStageV670('smyk660UnifiedPageStage', 'V660_STAGE', itemKey || 'ADMIN_HUB');
        return true;
      }
    }
    if (actionCode === 'V660_ALUMNI_PAGE' || actionCode === 'MODULE_ALUMNI') {
      if (typeof window.openSamyakErpPageV660 === 'function') {
        window.openSamyakErpPageV660('ALUMNI');
        window.activateCustomStageV670('smyk660UnifiedPageStage', 'V660_STAGE', 'STUDENTS');
        return true;
      }
    }
    if (actionCode === 'V660_GUIDE_BUDDY_PAGE' || actionCode === 'MODULE_GUIDE') {
      if (typeof window.openSamyakErpPageV660 === 'function') {
        window.openSamyakErpPageV660('GUIDE_BUDDY');
        window.activateCustomStageV670('smyk660UnifiedPageStage', 'V660_STAGE', '');
        return true;
      }
    }
    if (actionCode === 'MODULE_ADMISSION_FORM') {
      window.openClassicPortalWorkspaceV670('forms', 'admission', 'QUICK_FORMS');
      return true;
    }
    if (actionCode === 'MODULE_DUE_FORM') {
      window.openClassicPortalWorkspaceV670('forms', 'due_fee', 'QUICK_FORMS');
      return true;
    }
    if (actionCode === 'MODULE_EXPENSE_FORM') {
      window.openClassicPortalWorkspaceV670('forms', 'expenses', 'QUICK_FORMS');
      return true;
    }
    return false;
  };

  // ==========================================================================
  // 3. COMPLETE `🛡️ ADMIN` COMMAND HUB (Automations, BO Auto-Certs, Watchdog & Classic HQ!)
  // ==========================================================================
  window.openAdminCommandHubV670 = function (optTab) {
    if (optTab) M670.adminTab = optTab;
    var stg = window.activateCustomStageV670('smyk670AdminCommandStage', 'ADMIN_HUB', 'ADMIN_HUB');
    renderAdminCommandHubV670(stg);
    rpcV670('getAutomationsMasterInventoryV670', [getCredsV670()], function (res) {
      if (res && res.ok) {
        M670.autoInventory = res;
        renderAdminCommandHubV670(stg);
      }
    });
  };

  window.runFullAutomationSweepUiV670 = function () {
    var btn = document.getElementById('smyk670RunSweepBtn');
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Running Auto-Approvals, BO Auto-Certs & Watchdog...'; }
    rpcV670('runMasterAutomationSweepNowV670', [getCredsV670()], function () {
      window.openAdminCommandHubV670(M670.adminTab);
      refreshRightEdgeCoachV670(false);
    });
  };

  window.revertOrReviewAutoAuditV670 = function (auditId, action) {
    rpcV670('reviewOrRevertAutoApprovedV640', [getCredsV670(), { auditId: auditId, action: action }], function () {
      window.openAdminCommandHubV670('AUTOMATIONS');
    });
  };

  function renderAdminCommandHubV670(stg) {
    if (!stg) stg = document.getElementById('smyk670AdminCommandStage');
    if (!stg) return;
    var inv = M670.autoInventory || {};
    var kpis = inv.kpis || { totalAutoApproved: 0, boCertsAutoIssued: 0, unaccountedMissedForms: 0, activeAutomationEngines: 8 };
    var dog = inv.watchdog || { auditedCount: 0, rows: [] };
    var t = M670.adminTab || 'AUTOMATIONS';

    var subNav =
      '<div class="smyk660-seg-bar" style="margin-bottom:16px;">' +
        '<button type="button" class="smyk660-seg-btn' + (t === 'AUTOMATIONS' ? ' active' : '') + '" onclick="window.openAdminCommandHubV670(\'AUTOMATIONS\')">🤖 Automations &amp; Auto-Approvals (' + esc(kpis.totalAutoApproved) + ')</button>' +
        '<button type="button" class="smyk660-seg-btn' + (t === 'BO_CERTS' ? ' active' : '') + '" onclick="window.openAdminCommandHubV670(\'BO_CERTS\')">🎓 Brand-Owned Auto-Certs (' + esc(kpis.boCertsAutoIssued) + ')</button>' +
        '<button type="button" class="smyk660-seg-btn' + (t === 'WATCHDOG' ? ' active' : '') + '" onclick="window.openAdminCommandHubV670(\'WATCHDOG\')">🔄 Form Sync Watchdog (' + esc(dog.auditedCount || 0) + ' Checked)</button>' +
        '<button type="button" class="smyk660-seg-btn" onclick="window.handleMasterActionV670(\'V660_HISAB_PAGE\',\'ADMIN_HUB\')">📒 Hisab Kitab</button>' +
        '<button type="button" class="smyk660-seg-btn" onclick="window.handleMasterActionV670(\'V660_HR_PAGE\',\'ADMIN_HUB\')">🪪 HR (307)</button>' +
        '<button type="button" class="smyk660-seg-btn" onclick="window.handleMasterActionV670(\'V660_PAYROLL_PAGE\',\'ADMIN_HUB\')">💰 Payroll</button>' +
        '<button type="button" class="smyk660-seg-btn" onclick="window.handleMasterActionV670(\'V660_HIRING_PAGE\',\'ADMIN_HUB\')">💼 Hiring ATS</button>' +
        '<button type="button" class="smyk660-seg-btn" onclick="window.openClassicPortalWorkspaceV670(\'hq\',\'PAYMENT_AUDIT\',\'ADMIN_HUB\')" title="Open Yesterday\'s Full Classic HQ Admin Bar (Payment Audit, Digest, Staff Tickets, Faculty 360, WA Templates, Activity Log)">📋 Classic Admin Sheets →</button>' +
      '</div>';

    var body = '';
    if (t === 'BO_CERTS') {
      var certs = inv.recentBoAutoCerts || [];
      body =
        '<div style="padding:14px 16px;border-radius:14px;background:#f0fdf4;border:1px solid #86efac;margin-bottom:14px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">' +
          '<div><div style="font-size:14px;font-weight:800;color:#065f46;">🎓 Brand-Owned Zero-Due Automatic Certificate Issuance Active</div>' +
          '<div style="font-size:12.5px;color:#166534;margin-top:2px;">Every Brand-Owned student with a verified Enrolment ID, 100% Zero Fee Due, and completed course check is automatically issued &amp; dispatched without human delay. Any student with pending fee due stays safely held.</div></div>' +
          '<button type="button" class="smyk660-btn emerald" onclick="window.runFullAutomationSweepUiV670()">⚡ Auto-Issue Eligible BO Certs Now</button>' +
        '</div>' +
        '<div class="smyk660-table-wrap"><table class="smyk660-table"><thead><tr><th>Issued At</th><th>Enrolment ID</th><th>Student Name</th><th>Course</th><th>Brand-Owned Center</th><th>Certificate Serial &amp; QR</th></tr></thead><tbody>' +
        (certs.length ? certs.map(function (c) {
          return '<tr><td>' + esc(c.issued_at_ist) + '</td><td><strong>' + esc(c.enrollment_id) + '</strong></td><td><strong>' + esc(c.student_name) + '</strong></td><td>' + esc(c.course_name) + '</td><td>' + esc(c.branch) + '</td><td><a href="' + esc(c.verify_url) + '" target="_blank" rel="noopener" style="color:#0071e3;font-weight:700;text-decoration:none;">✓ ' + esc(c.cert_serial) + ' ↗</a></td></tr>';
        }).join('') : '<tr><td colspan="6" style="padding:20px;text-align:center;color:#64748b;">All eligible Brand-Owned Zero-Due certificates have been processed cleanly.</td></tr>') +
        '</tbody></table></div>';
    } else if (t === 'WATCHDOG') {
      var wRows = dog.rows || [];
      body =
        '<div style="padding:14px 16px;border-radius:14px;background:#eff6ff;border:1px solid #bfdbfe;margin-bottom:14px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">' +
          '<div><div style="font-size:14px;font-weight:800;color:#1e3a8a;">🔄 Zero-Miss Form &amp; Sheet Sync Watchdog</div>' +
          '<div style="font-size:12.5px;color:#1e40af;margin-top:2px;">Audits 100% of New Admissions, Due Receipts, Expenses, Hiring Requisitions (' + esc(dog.hiringFormsAccounted || 0) + ') &amp; Corrections (' + esc(dog.correctionFormsAccounted || 0) + '). Auto-backfills any missed SQL row and retries any delayed Google Sheet mirror automatically.</div></div>' +
          '<button type="button" class="smyk660-btn primary" onclick="window.runFullAutomationSweepUiV670()">🔄 Re-Verify All Forms Now</button>' +
        '</div>' +
        '<div class="smyk660-table-wrap"><table class="smyk660-table"><thead><tr><th>Submitted (IST)</th><th>Type</th><th>ID / Student</th><th>Branch</th><th>Amount</th><th>Master SQL</th><th>Sheet Mirror</th><th>Accountability Note</th></tr></thead><tbody>' +
        (wRows.length ? wRows.map(function (r) {
          var okSheet = r.sheet_mirror_status === 'SYNCED' || r.sheet_mirror_status === 'COMMITTED_POSTGRES';
          return '<tr><td>' + esc(r.submitted_at_ist) + '</td><td><span class="smyk660-pill blue">' + esc(r.form_type) + '</span></td><td><strong>' + esc(r.student_or_party) + '</strong><div style="font-size:11px;color:#64748b;">' + esc(r.enrol_id) + '</div></td><td>' + esc(r.branch) + '</td><td><strong>' + fmtRs(r.amount_rs) + '</strong></td><td><span class="smyk660-pill green">✓ ' + esc(r.sql_master_status) + '</span></td><td><span class="smyk660-pill ' + (okSheet ? 'green' : 'amber') + '">' + esc(r.sheet_mirror_status) + '</span></td><td style="font-size:12px;color:#475569;">' + esc(r.diagnostic_note) + '</td></tr>';
        }).join('') : '<tr><td colspan="8" style="padding:20px;text-align:center;color:#64748b;">0 missed or unaccounted form submissions — 100% verified!</td></tr>') +
        '</tbody></table></div>';
    } else {
      var autos = inv.activeAutomations || [];
      var nexts = inv.nextAvailableAutomations || [];
      var logs = inv.recentAutoApprovals || [];
      body =
        '<div class="smyk660-kpi-grid" style="margin-bottom:16px;">' +
          '<div class="smyk660-kpi"><div class="smyk660-kpi-lbl">Active Automation Engines</div><div class="smyk660-kpi-val" style="color:#0071e3;">' + esc(kpis.activeAutomationEngines) + ' Live</div><div class="smyk660-kpi-sub">Running 24x7 on Mumbai Cloud Run</div></div>' +
          '<div class="smyk660-kpi"><div class="smyk660-kpi-lbl">High-Confidence Auto-Approved</div><div class="smyk660-kpi-val" style="color:#059669;">' + esc(kpis.totalAutoApproved) + '</div><div class="smyk660-kpi-sub">100% logged &amp; 1-click revertable</div></div>' +
          '<div class="smyk660-kpi"><div class="smyk660-kpi-lbl">BO Certificates Auto-Issued</div><div class="smyk660-kpi-val" style="color:#059669;">' + esc(kpis.boCertsAutoIssued) + '</div><div class="smyk660-kpi-sub">Zero-Due verified Brand-Owned students</div></div>' +
          '<div class="smyk660-kpi"><div class="smyk660-kpi-lbl">Missed / Unaccounted Forms</div><div class="smyk660-kpi-val" style="color:' + (kpis.unaccountedMissedForms > 0 ? '#d97706' : '#059669') + ';">' + esc(kpis.unaccountedMissedForms) + '</div><div class="smyk660-kpi-sub">Zero-Miss Watchdog every 10 mins</div></div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(380px,1fr));gap:14px;margin-bottom:18px;">' +
          '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:15px;">' +
            '<div style="font-size:14px;font-weight:800;color:#0f172a;margin-bottom:10px;">✅ What We Automatically Do Right Now (Live 24x7)</div>' +
            autos.map(function (a) {
              return '<div style="padding:8px 0;border-bottom:1px solid #e2e8f0;font-size:12.3px;">' +
                '<div style="display:flex;justify-content:space-between;gap:8px;"><strong>' + esc(a.title) + '</strong><span class="smyk660-pill green">LIVE</span></div>' +
                '<div style="color:#64748b;margin-top:2px;">' + esc(a.impact) + ' · <em>' + esc(a.schedule) + '</em></div>' +
              '</div>';
            }).join('') +
          '</div>' +
          '<div style="background:#fffbeb;border:1px solid #fde68a;border-radius:16px;padding:15px;">' +
            '<div style="font-size:14px;font-weight:800;color:#92400e;margin-bottom:10px;">🚀 Ready Next Automations (1-API-Key Away)</div>' +
            nexts.map(function (n) {
              return '<div style="padding:9px 0;border-bottom:1px dashed #fcd34d;font-size:12.3px;">' +
                '<div style="font-weight:700;color:#78350f;">' + esc(n.title) + '</div>' +
                '<div style="color:#92400e;margin-top:2px;">' + esc(n.readiness) + '</div>' +
              '</div>';
            }).join('') +
            '<div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap;">' +
              '<button type="button" class="smyk660-btn sm" onclick="if(window.openFounderBenchmarkPlannerV268)window.openFounderBenchmarkPlannerV268()">🎯 Monthly Benchmarks</button>' +
              '<button type="button" class="smyk660-btn sm" onclick="if(window.openCmdControlCockpitV490)window.openCmdControlCockpitV490()">⚙️ 35 Hardening Rules</button>' +
              '<button type="button" class="smyk660-btn sm" onclick="if(window.openEcosystemHubV610)window.openEcosystemHubV610(\'\')">🏢 Operations Hub</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div style="font-size:14.5px;font-weight:800;color:#0f172a;margin-bottom:8px;">📋 High-Confidence Auto-Approved Audit Trail (1-Click Revertable)</div>' +
        '<div class="smyk660-table-wrap"><table class="smyk660-table"><thead><tr><th>Rule</th><th>Student / Item</th><th>What Was Auto-Approved</th><th>Why Safe</th><th>Control</th></tr></thead><tbody>' +
        (logs.length ? logs.slice(0, 25).map(function (l) {
          return '<tr><td><span class="smyk660-pill green">' + esc(l.rule_code) + '</span></td><td><strong>' + esc(l.student_name || l.source_id) + '</strong><div style="font-size:11px;color:#64748b;">' + esc(l.branch) + '</div></td><td>' + esc(l.plain_english_summary) + '</td><td style="font-size:12px;color:#475569;">' + esc(l.auto_reason) + '</td><td>' +
            (l.review_status === 'REVERTED'
              ? '<span class="smyk660-pill amber">Reverted</span>'
              : '<button type="button" class="smyk660-btn sm" onclick="window.revertOrReviewAutoAuditV670(\'' + esc(l.audit_id) + '\',\'REVERT\')">↩ Revert</button>') +
          '</td></tr>';
        }).join('') : '<tr><td colspan="5" style="padding:18px;text-align:center;color:#64748b;">Loading auto-approval audit trail...</td></tr>') +
        '</tbody></table></div>';
    }

    stg.innerHTML =
      '<div class="smyk660-page-card">' +
        '<div class="smyk660-page-hdr">' +
          '<div><h2 class="smyk660-page-title">🛡️ Admin Command, Automations &amp; Governance</h2><div class="smyk660-page-sub">High-confidence auto-approvals, Brand-Owned auto-certificates, zero-miss form sync watchdog, HR, Payroll, Hisab &amp; classic HQ sheets</div></div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<button type="button" id="smyk670RunSweepBtn" class="smyk660-btn emerald" onclick="window.runFullAutomationSweepUiV670()">⚡ Run Auto-Approve &amp; Watchdog Sweep</button>' +
            '<button type="button" class="smyk660-btn" onclick="window.goSamyakHomeV670()">🏠 Home</button>' +
          '</div>' +
        '</div>' +
        subNav +
        body +
      '</div>';
  }


  // ==========================================================================
  // 3B. 🚀 UDAAN 24-TOPIC REFRESHER, NEW COUNSELOR ONBOARDING (7 SELF-VERIFY
  //     CHECKPOINTS) & LIVE PRACTICE SESSIONS SIMULATOR
  // ==========================================================================
  M670.udaanTab = 'ONBOARDING'; // ONBOARDING | PRACTICE | UDAAN_24 | LEADERBOARD
  M670.udaanData = null;
  M670.activeSimKey = 'SIM_NO_DEMO_PIVOT';
  M670.simAnswers = {};
  M670.simFeedback = null;
  M670.plusCityTier = 'METRO';

  window.openUdaanOnboardingHubV670 = function (optTab, forceRefreshPick) {
    if (optTab) M670.udaanTab = optTab;
    var stg = window.activateCustomStageV670('smyk670AdminCommandStage', 'UDAAN_ACADEMY', 'UDAAN_ONB');
    renderUdaanOnboardingHubV670(stg);
    rpcV670('getUdaanAndOnboardingWorkspaceV670', [getCredsV670(), { pickRandomRefresh: Boolean(forceRefreshPick) }], function (res) {
      if (res && res.ok) {
        M670.udaanData = res;
        renderUdaanOnboardingHubV670(stg);
      }
    });
  };
  // Intercept legacy Academy openers so every old button opens this rich live module!
  window.openSamyak3DayAcademy37 = function () { window.openUdaanOnboardingHubV670('ONBOARDING'); };
  window.openSamyakPrideAcademy38 = function () { window.openUdaanOnboardingHubV670('PRACTICE'); };
  window.openPrideAcademyV600 = function () { window.openUdaanOnboardingHubV670('ONBOARDING'); };

  window.selfVerifyCheckpointUiV670 = function (cpId, optKey) {
    rpcV670('verifyOnboardingCheckpointV670', [getCredsV670(), { checkpointId: cpId, selectedKey: optKey }], function (res) {
      if (!res) return;
      if (!res.passed) {
        window.alert(res.message || 'Please review the Samyak Golden Standard above and choose the verified option.');
        return;
      }
      if (res.workspace) M670.udaanData = res.workspace;
      if (typeof window.celebratePositiveStepV540 === 'function') {
        window.celebratePositiveStepV540(res.message || 'Checkpoint Self-Verified!');
      }
      renderUdaanOnboardingHubV670();
    });
  };

  window.pickSimAnswerV670 = function (turnIdx, optKey) {
    M670.simAnswers[String(turnIdx)] = optKey;
    renderUdaanOnboardingHubV670();
  };

  window.selectSimScenarioV670 = function (trackKey) {
    M670.activeSimKey = trackKey;
    M670.simAnswers = {};
    M670.simFeedback = null;
    renderUdaanOnboardingHubV670();
  };

  window.gradePracticeSimUiV670 = function () {
    rpcV670('submitPracticeSimulationV670', [getCredsV670(), { trackKey: M670.activeSimKey, answers: M670.simAnswers }], function (res) {
      if (!res || !res.ok) return;
      M670.simFeedback = res;
      if (res.workspace) M670.udaanData = res.workspace;
      if (res.passed && typeof window.celebratePositiveStepV540 === 'function') {
        window.celebratePositiveStepV540(res.message);
      }
      renderUdaanOnboardingHubV670();
    });
  };

  window.refreshUdaanPlanNowV670 = function (topicId, actType) {
    var payload = { action: actType || 'REFRESH_TOPIC', topicId: topicId || '' };
    if (actType === 'POST_WALL_NOTE') {
      var inp = document.getElementById('smyk670WallInput');
      payload.message = inp ? inp.value : '';
    }
    rpcV670('markUdaanTopicRefreshedOrResetV670', [getCredsV670(), payload], function (res) {
      if (res && res.workspace) M670.udaanData = res.workspace;
      if (res && res.message && typeof window.celebratePositiveStepV540 === 'function') {
        window.celebratePositiveStepV540(res.message);
      }
      renderUdaanOnboardingHubV670();
    });
  };

  function renderUdaanOnboardingHubV670(stg) {
    if (!stg) stg = document.getElementById('smyk670AdminCommandStage');
    if (!stg) return;
    var d = M670.udaanData || {};
    var prog = d.progress || { verifiedCount: 0, totalCheckpoints: 7, completionPct: 0, isCertified: false, bestSimScorePct: 0, refreshedTopicsCount: 0, xpPoints: 0 };
    var tab = M670.udaanTab || 'ONBOARDING';

    var nav =
      '<div class="smyk660-seg-bar" style="margin-bottom:16px;">' +
        '<button type="button" class="smyk660-seg-btn' + (tab === 'ONBOARDING' ? ' active' : '') + '" onclick="window.openUdaanOnboardingHubV670(\'ONBOARDING\')">🪪 Counselor Onboarding &amp; 7 Self-Checks (' + esc(prog.verifiedCount) + '/' + esc(prog.totalCheckpoints) + ')</button>' +
        '<button type="button" class="smyk660-seg-btn' + (tab === 'PRACTICE' ? ' active' : '') + '" onclick="window.openUdaanOnboardingHubV670(\'PRACTICE\')">🎭 Live Practice Sessions (Best: ' + esc(prog.bestSimScorePct) + '%)</button>' +
        '<button type="button" class="smyk660-seg-btn' + (tab === 'UDAAN_24' ? ' active' : '') + '" onclick="window.openUdaanOnboardingHubV670(\'UDAAN_24\')">🚀 उड़ान 24-Topic Refresher &amp; 21 PLUS Combos</button>' +
        '<button type="button" class="smyk660-seg-btn' + (tab === 'LEADERBOARD' ? ' active' : '') + '" onclick="window.openUdaanOnboardingHubV670(\'LEADERBOARD\')">🏆 Certified Leaderboard &amp; Team Wall</button>' +
      '</div>';

    var body = '';
    if (tab === 'PRACTICE') {
      var sims = d.practiceScenarios || [];
      var curSim = sims.filter(function (s) { return s.trackKey === M670.activeSimKey; })[0] || sims[0];
      body =
        '<div style="display:grid;grid-template-columns:minmax(260px,330px) 1fr;gap:16px;align-items:start;">' +
          '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:12px;">' +
            '<div style="font-size:12px;font-weight:800;color:#475569;text-transform:uppercase;margin-bottom:8px;">Select Practice Session (6 Tracks)</div>' +
            sims.map(function (s) {
              var isAct = curSim && curSim.trackKey === s.trackKey;
              return '<button type="button" onclick="window.selectSimScenarioV670(\'' + esc(s.trackKey) + '\')" style="width:100%;text-align:left;padding:10px 12px;margin-bottom:6px;border-radius:12px;cursor:pointer;border:1px solid ' + (isAct ? '#0071e3' : '#e2e8f0') + ';background:' + (isAct ? '#eff6ff' : '#ffffff') + ';">' +
                '<div style="display:flex;justify-content:space-between;font-size:11px;font-weight:700;color:#0071e3;"><span>' + esc(s.badge) + '</span><span>' + (s.bestScore >= 80 ? '✓ ' + s.bestScore + '%' : (s.bestScore ? s.bestScore + '%' : 'New')) + '</span></div>' +
                '<div style="font-size:12.8px;font-weight:700;color:#0f172a;margin-top:3px;">' + esc(s.title) + '</div>' +
              '</button>';
            }).join('') +
            '<button type="button" class="smyk660-btn primary" style="width:100%;margin-top:6px;justify-content:center;" onclick="window.handleMasterActionV670(\'V660_LEADS_PAGE\',\'QUICK_VOICE\')">🎙️ Practice Live Out Loud with Voice AI →</button>' +
          '</div>' +
          (curSim ? (
            '<div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:18px;padding:18px;">' +
              '<div style="padding:12px 14px;border-radius:12px;background:#fffbeb;border:1px solid #fde68a;margin-bottom:14px;">' +
                '<div style="font-size:11.5px;font-weight:800;color:#92400e;text-transform:uppercase;">Live Walk-In / Call Persona</div>' +
                '<div style="font-size:14px;font-weight:700;color:#78350f;margin-top:3px;">' + esc(curSim.persona) + '</div>' +
              '</div>' +
              (curSim.turns || []).map(function (t, idx) {
                var picked = M670.simAnswers[String(idx)] || '';
                return '<div style="margin-bottom:16px;">' +
                  '<div style="font-size:13.5px;font-weight:800;color:#0f172a;margin-bottom:8px;">' + esc(t.q) + '</div>' +
                  t.opts.map(function (o) {
                    var sel = picked === o.k;
                    return '<div onclick="window.pickSimAnswerV670(' + idx + ',\'' + o.k + '\')" style="padding:10px 13px;border-radius:12px;margin-bottom:7px;cursor:pointer;border:2px solid ' + (sel ? '#0071e3' : '#e2e8f0') + ';background:' + (sel ? '#eff6ff' : '#f8fafc') + ';font-size:12.8px;font-weight:600;color:#1e293b;">' +
                      '<strong>[' + o.k + ']</strong> ' + esc(o.text) +
                    '</div>';
                  }).join('') +
                '</div>';
              }).join('') +
              '<button type="button" class="smyk660-btn emerald" onclick="window.gradePracticeSimUiV670()">✓ Grade My Practice Response (Need >=80%)</button>' +
              (M670.simFeedback ? (
                '<div style="margin-top:14px;padding:14px;border-radius:14px;background:' + (M670.simFeedback.passed ? '#f0fdf4;border:1px solid #86efac;' : '#fef2f2;border:1px solid #fecaca;') + '">' +
                  '<div style="font-size:15px;font-weight:800;color:' + (M670.simFeedback.passed ? '#065f46' : '#991b1b') + ';">' + esc(M670.simFeedback.message) + '</div>' +
                  (M670.simFeedback.feedbackItems || []).map(function (f) {
                    return '<div style="font-size:12.5px;color:#334155;margin-top:5px;">• <strong>Step ' + f.step + ' (' + f.score + '%):</strong> ' + esc(f.feedback) + '</div>';
                  }).join('') +
                '</div>'
              ) : '') +
            '</div>'
          ) : '<div>Loading practice scenarios...</div>') +
        '</div>';
    } else if (tab === 'UDAAN_24') {
      var spot = d.spotlightRefresher || {};
      var topics = d.udaanTopics24 || [];
      var combos = d.plusCombos21 || [];
      body =
        '<div style="padding:16px 18px;border-radius:18px;background:linear-gradient(135deg,#0f172a 0%,#1e3a8a 100%);color:#ffffff;margin-bottom:16px;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;">' +
          '<div style="max-width:760px;">' +
            '<div style="font-size:11px;font-weight:800;color:#38bdf8;text-transform:uppercase;letter-spacing:0.06em;">⚡ 5-Minute Anytime Udaan Micro-Refresher (' + esc(spot.id || 'UD-01') + ')</div>' +
            '<div style="font-size:18px;font-weight:800;margin-top:4px;">' + esc(spot.titleHi || 'उड़ान रिफ्रेशर') + '</div>' +
            '<div style="font-size:12.8px;color:#cbd5e1;margin-top:4px;">' + esc(spot.enSummary || '') + '</div>' +
            '<div style="margin-top:8px;font-size:12.3px;color:#fde68a;">🎭 <strong>युगल अभ्यास (Pair Roleplay):</strong> ' + esc(spot.roleplayA || '') + ' | <em>' + esc(spot.roleplayB || '') + '</em></div>' +
          '</div>' +
          '<div style="display:flex;flex-direction:column;gap:8px;">' +
            '<button type="button" class="smyk660-btn emerald" onclick="window.refreshUdaanPlanNowV670(\'' + esc(spot.id || 'UD-01') + '\',\'REFRESH_TOPIC\')">🔄 Mark Refreshed (+15 XP) &amp; Load Next Topic</button>' +
            '<button type="button" class="smyk660-btn" style="background:rgba(255,255,255,0.14);color:#fff;border-color:rgba(255,255,255,0.25);" onclick="window.openUdaanOnboardingHubV670(\'UDAAN_24\',true)">🎲 Pick Random Refresher Topic</button>' +
          '</div>' +
        '</div>' +

        '<div style="font-size:15px;font-weight:800;color:#0f172a;margin-bottom:10px;">📚 Complete 4-Week / 24-Topic Udaan Plan (Click Any Topic to Refresh Anytime)</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:10px;margin-bottom:20px;">' +
          topics.map(function (t) {
            return '<div style="padding:12px 14px;border-radius:14px;border:1px solid ' + (t.refreshed ? '#86efac' : '#e2e8f0') + ';background:' + (t.refreshed ? '#f0fdf4' : '#ffffff') + ';display:flex;flex-direction:column;justify-content:space-between;gap:8px;">' +
              '<div><div style="display:flex;justify-content:space-between;font-size:11px;font-weight:700;color:#64748b;"><span>Week ' + esc(t.week) + ' · ' + esc(t.id) + '</span><span style="color:#059669;">' + (t.refreshed ? '✓ Refreshed' : '') + '</span></div>' +
              '<div style="font-size:13.5px;font-weight:800;color:#0f172a;margin-top:3px;">' + esc(t.titleHi) + '</div>' +
              '<div style="font-size:12px;color:#475569;margin-top:3px;">' + esc(t.enSummary) + '</div></div>' +
              '<button type="button" class="smyk660-btn sm" onclick="window.refreshUdaanPlanNowV670(\'' + esc(t.id) + '\',\'REFRESH_TOPIC\')">' + (t.refreshed ? '↺ Refresh Again' : '✓ Complete 5-Min Refresher (+15 XP)') + '</button>' +
            '</div>';
          }).join('') +
        '</div>' +

        '<div style="font-size:15px;font-weight:800;color:#0f172a;margin-bottom:10px;">💎 High-Outcome PLUS Career Combos (Upgrade Single-Course Walk-Ins)</div>' +
        '<div class="smyk660-table-wrap"><table class="smyk660-table"><thead><tr><th>Code</th><th>PLUS Career Track</th><th>Duration</th><th>Non-Metro Fee</th><th>Metro Fee</th><th>Student Savings</th><th>Counselor Pitch</th></tr></thead><tbody>' +
          combos.map(function (c) {
            return '<tr><td><strong>' + esc(c.code) + '</strong></td><td><strong>' + esc(c.name) + '</strong></td><td>' + esc(c.duration) + '</td><td>' + fmtRs(c.nonMetroRs) + '</td><td><strong>' + fmtRs(c.metroRs) + '</strong></td><td><span class="smyk660-pill green">Save ' + fmtRs(c.saveRs) + '</span></td><td style="font-size:12px;color:#475569;">' + esc(c.pitch) + '</td></tr>';
          }).join('') +
        '</tbody></table></div>';
    } else if (tab === 'LEADERBOARD') {
      var lb = d.leaderboard || [];
      var wall = d.wallPosts || [];
      body =
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(380px,1fr));gap:16px;">' +
          '<div><div style="font-size:14.5px;font-weight:800;color:#0f172a;margin-bottom:8px;">🏅 Counselor Self-Verification &amp; Practice Leaderboard</div>' +
            '<div class="smyk660-table-wrap"><table class="smyk660-table"><thead><tr><th>Team Member</th><th>Center</th><th>Self-Checks</th><th>Sim Score</th><th>XP</th></tr></thead><tbody>' +
            (lb.length ? lb.map(function (r) {
              return '<tr><td><strong>' + (r.certified ? '🏅 ' : '') + esc(r.staffName) + '</strong></td><td>' + esc(r.branch) + '</td><td><span class="smyk660-pill ' + (r.verifiedCount >= 7 ? 'green' : 'blue') + '">' + esc(r.verifiedCount) + '/7</span></td><td>' + esc(r.bestSimScore) + '%</td><td><strong>' + esc(r.xpPoints) + ' XP</strong></td></tr>';
            }).join('') : '<tr><td colspan="5" style="padding:18px;text-align:center;color:#64748b;">Complete your first self-verification checkpoint to appear #1 on the board!</td></tr>') +
            '</tbody></table></div>' +
          '</div>' +
          '<div><div style="font-size:14.5px;font-weight:800;color:#0f172a;margin-bottom:8px;">💬 Udaan Winning Pitch &amp; Roleplay Wall</div>' +
            '<div style="display:flex;gap:8px;margin-bottom:10px;">' +
              '<input id="smyk670WallInput" type="text" class="smyk660-input" style="flex:1;" placeholder="Share a winning counseling phrase or objection handler..." />' +
              '<button type="button" class="smyk660-btn primary" onclick="window.refreshUdaanPlanNowV670(\'UD-01\',\'POST_WALL_NOTE\')">Share (+20 XP)</button>' +
            '</div>' +
            wall.map(function (w) {
              return '<div style="padding:12px 14px;border-radius:14px;border:1px solid #e2e8f0;background:#ffffff;margin-bottom:8px;">' +
                '<div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:700;color:#0071e3;"><span>' + esc(w.authorName) + ' · ' + esc(w.branch) + '</span><span>👏 ' + esc(w.cheersCount) + ' शाबाश!</span></div>' +
                '<div style="font-size:13px;color:#1e293b;margin-top:4px;">' + esc(w.message) + '</div>' +
              '</div>';
            }).join('') +
          '</div>' +
        '</div>';
    } else {
      var cps = d.checkpoints || [];
      body =
        '<div style="padding:15px 18px;border-radius:16px;background:' + (prog.isCertified ? 'linear-gradient(135deg,#059669,#047857);color:#fff;' : '#f8fafc;border:1px solid #e2e8f0;') + 'margin-bottom:16px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">' +
          '<div>' +
            '<div style="font-size:16px;font-weight:800;">' + (prog.isCertified ? '🏅 Samyak Certified Counselor — All 7/7 Self-Verification Checkpoints Passed!' : ('🪪 Mandatory Counselor Self-Verification Progress: ' + esc(prog.verifiedCount) + ' of ' + esc(prog.totalCheckpoints) + ' Checkpoints Verified (' + esc(prog.completionPct) + '%)')) + '</div>' +
            '<div style="font-size:12.5px;opacity:0.9;margin-top:3px;">Read each Samyak operational rule below and pass its self-verification check to unlock your Certified Counselor badge. Anytime you want to refresh your skills, click Reset &amp; Re-Verify!</div>' +
          '</div>' +
          '<button type="button" class="smyk660-btn sm" onclick="window.refreshUdaanPlanNowV670(\'\',\'RESET_ONBOARDING_FOR_REFRESH\')">↺ Reset Checkpoints to Re-Practice</button>' +
        '</div>' +
        cps.map(function (cp) {
          return '<div style="padding:16px 18px;border-radius:16px;border:1px solid ' + (cp.verified ? '#86efac' : '#e2e8f0') + ';background:' + (cp.verified ? '#f0fdf4' : '#ffffff') + ';margin-bottom:12px;">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">' +
              '<div style="font-size:15px;font-weight:800;color:#0f172a;">' + cp.icon + ' Checkpoint #' + esc(cp.stepNo) + ': ' + esc(cp.title) + '</div>' +
              '<span class="smyk660-pill ' + (cp.verified ? 'green' : 'amber') + '">' + (cp.verified ? '✓ Self-Verified (+' + cp.xp + ' XP)' : 'Pending Self-Check (+' + cp.xp + ' XP)') + '</span>' +
            '</div>' +
            '<div style="font-size:12.8px;color:#334155;margin-top:6px;line-height:1.5;background:rgba(255,255,255,0.75);padding:10px 12px;border-radius:10px;border:1px solid rgba(15,23,42,0.06);"><strong>Golden Rule:</strong> ' + esc(cp.learnSummary) + '</div>' +
            (!cp.verified ? (
              '<div style="margin-top:10px;">' +
                '<div style="font-size:12.5px;font-weight:800;color:#1e3a8a;margin-bottom:6px;">🔍 Self-Verification Check: ' + esc(cp.verifyQuestion) + '</div>' +
                '<div style="display:flex;flex-direction:column;gap:6px;">' +
                  (cp.options || []).map(function (o) {
                    return '<button type="button" onclick="window.selfVerifyCheckpointUiV670(\'' + esc(cp.id) + '\',\'' + esc(o.key) + '\')" style="text-align:left;padding:9px 12px;border-radius:10px;border:1px solid #cbd5e1;background:#ffffff;cursor:pointer;font-size:12.5px;font-weight:600;color:#0f172a;"><strong>[' + esc(o.key) + ']</strong> ' + esc(o.text) + '</button>';
                  }).join('') +
                '</div>' +
              '</div>'
            ) : '') +
          '</div>';
        }).join('');
    }

    stg.innerHTML =
      '<div class="smyk660-page-card">' +
        '<div class="smyk660-page-hdr">' +
          '<div><h2 class="smyk660-page-title">🚀 Udaan Refresher, Counselor Onboarding &amp; Practice Studio</h2><div class="smyk660-page-sub">7 Self-Verification Onboarding Checkpoints, 6 Live Counseling Simulators, 24-Topic Anytime Udaan Refresher &amp; 21 PLUS Combos · Helplines: 9.105.106.105 | 74138.50777</div></div>' +
          '<div style="display:flex;gap:8px;align-items:center;">' +
            '<span class="smyk660-pill green">⚡ ' + esc(prog.xpPoints) + ' Academy XP</span>' +
            '<button type="button" class="smyk660-btn" onclick="window.goSamyakHomeV670()">🏠 Home</button>' +
          '</div>' +
        '</div>' +
        nav +
        body +
      '</div>';
  }

  // ==========================================================================
  // 4. RIGHT-EDGE RED / YELLOW / GREEN PERSONAL GAMIFICATION TAB & POPUP
  // ==========================================================================
  function renderRightEdgeCoachPillV670() {
    var u = getUserV670();
    if (!u || !u.email) return;
    var btn = document.getElementById('smyk670RightEdgeCoach');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'smyk670RightEdgeCoach';
      btn.onclick = function (ev) {
        if (ev && ev.stopPropagation) ev.stopPropagation();
        window.openRightEdgeCoachV670('MINE');
      };
      document.body.appendChild(btn);
    }
    var st = (M670.coachData && M670.coachData.status) || {
      color: 'YELLOW',
      emoji: '🟡',
      completionPct: 50,
      stepsRemainingToGreen: 2,
      pendingOnMeCount: 0
    };
    btn.className = 'color-' + st.color;
    btn.title = 'Click to view Tasks Pending On You & Daily Activities — Finish steps to turn GREEN!';
    var badgeVal = st.color === 'GREEN' ? '✓' : String(st.stepsRemainingToGreen || st.pendingOnMeCount || 1);
    var labelTxt = st.color === 'GREEN' ? 'Green Tie ✓' : (st.color === 'RED' ? 'Red · Act Now' : 'To Green');
    var html =
      '<span style="font-size:16px;line-height:1;">👔</span>' +
      '<span class="smyk670-edge-cnt">' + esc(badgeVal) + '</span>' +
      '<span class="smyk670-edge-vert">' + esc(labelTxt) + '</span>' +
      '<span class="smyk670-edge-pct">' + esc(st.completionPct) + '%</span>';
    if (btn.getAttribute('data-sig') !== html) {
      btn.setAttribute('data-sig', html);
      btn.innerHTML = html;
    }
  }

  function refreshRightEdgeCoachV670(renderDrawerToo) {
    var u = getUserV670();
    if (!u || !u.email) return;
    rpcV670('getPersonalTrafficLightCoachV670', [getCredsV670()], function (res) {
      if (res && res.ok) {
        M670.coachData = res;
        renderRightEdgeCoachPillV670();
        if (renderDrawerToo) renderRightEdgeCoachModalV670();
      }
    });
  }

  window.openRightEdgeCoachV670 = function (optTab) {
    if (optTab) M670.coachTab = optTab;
    var bd = document.getElementById('smyk670CoachBackdrop');
    if (!bd) {
      bd = document.createElement('div');
      bd.id = 'smyk670CoachBackdrop';
      bd.onclick = function (ev) {
        if (ev.target === bd) window.closeRightEdgeCoachV670();
      };
      document.body.appendChild(bd);
    }
    bd.classList.add('open');
    renderRightEdgeCoachModalV670();
    refreshRightEdgeCoachV670(true);
  };
  // Backward-compatible alias so Menu / old buttons also open the new Right-Edge Gamified Coach!
  window.openGreenTieTrackerV531 = function (t) {
    window.openRightEdgeCoachV670(t === 'EVERYONE' ? 'TEAM' : 'MINE');
  };

  window.closeRightEdgeCoachV670 = function () {
    var bd = document.getElementById('smyk670CoachBackdrop');
    if (bd) bd.classList.remove('open');
  };

  window.toggleCoachDailyStepV670 = function (stepId, curDone) {
    rpcV670('completePersonalDailyStepV670', [getCredsV670(), { stepId: stepId, toggleOff: Boolean(curDone) }], function (res) {
      if (res && res.ok) {
        var prevColor = M670.coachData && M670.coachData.status ? M670.coachData.status.color : '';
        M670.coachData = res;
        renderRightEdgeCoachPillV670();
        renderRightEdgeCoachModalV670();
        if (res.status && res.status.color === 'GREEN' && prevColor !== 'GREEN' && typeof window.celebratePositiveStepV540 === 'function') {
          window.celebratePositiveStepV540('🟢 100% GREEN ACHIEVED! Zero Pending Blockers & Daily Goals Complete!');
        }
      }
    });
  };

  window.jumpFromCoachItemV670 = function (jumpTarget) {
    window.closeRightEdgeCoachV670();
    var j = String(jumpTarget || '').toUpperCase();
    if (j === 'HOME') return window.goSamyakHomeV670();
    if (j === 'MY_ACTIONS') return window.handleMasterActionV670('PILLAR_MY_ACTIONS', 'ACTIONS');
    if (j === 'TEAM_ACTIONS') return window.handleMasterActionV670('PILLAR_TEAM_ACTIONS', 'ACTIONS');
    if (j === 'TASKS') return window.handleMasterActionV670('PILLAR_TASKS_4D', 'TASKS_4D');
    if (j === 'ADMIN_WATCHDOG') return window.openAdminCommandHubV670('WATCHDOG');
    if (j === 'ADMIN_AUTO') return window.openAdminCommandHubV670('AUTOMATIONS');
    if (j === 'STUDENTS_SHEET') return window.openClassicStudentSheetV670('students');
    if (j === 'STUDENTS_DUE') return window.openClassicStudentSheetV670('due_view_v91');
    if (j === 'STUDENTS') return window.handleMasterActionV670('V660_STUDENTS_PAGE', 'STUDENTS');
    if (j === 'COURSES_132') return window.handleMasterActionV670('MODULE_COURSES_132', 'STUDENTS');
    if (j === 'CERTS') return window.handleMasterActionV670('MODULE_CERTIFICATES', 'STUDENTS');
    if (j === 'FRANCHISE') return window.handleMasterActionV670('MODULE_PARTNERS_360', 'PARTNERS_360');
    if (j === 'LEADS' || j === 'LEADS_FRANCHISE') return window.handleMasterActionV670('V660_LEADS_PAGE', 'QUICK_VOICE');
    if (j === 'HISAB') return window.handleMasterActionV670('V660_HISAB_PAGE', 'ADMIN_HUB');
    if (j === 'HR' || j === 'HR_ATT') return window.handleMasterActionV670('V660_HR_PAGE', 'ADMIN_HUB');
    if (j === 'HIRING') return window.handleMasterActionV670('V660_HIRING_PAGE', 'ADMIN_HUB');
    if (j === 'ALUMNI') return window.handleMasterActionV670('V660_ALUMNI_PAGE', 'STUDENTS');
    if (j === 'FORMS') return window.handleMasterActionV670('MODULE_ADMISSION_FORM', 'QUICK_FORMS');
  };

  function renderRightEdgeCoachModalV670() {
    var bd = document.getElementById('smyk670CoachBackdrop');
    if (!bd || !bd.classList.contains('open')) return;
    var d = M670.coachData || {};
    var st = d.status || { color: 'YELLOW', emoji: '🟡', label: 'In Progress', completionPct: 50, pendingOnMeCount: 0, doneChecklistCount: 0, totalChecklistCount: 4, xpTotal: 40, streakDays: 1, levelTitle: '⚡ Rising Pacer', coachHeadline: 'Loading your personal mission...' };
    var pending = d.pendingOnMe || [];
    var checklist = d.dailyChecklist || [];
    var tSum = d.teamSummary || { greenCount: 0, yellowCount: 0, redCount: 0, rows: [] };

    var bodyHtml = '';
    if (M670.coachTab === 'TEAM') {
      var flt = M670.coachFilter || 'ALL';
      var tRows = (tSum.rows || []).filter(function (r) { return flt === 'ALL' || r.color === flt; });
      bodyHtml =
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px;">' +
          '<button type="button" onclick="window.__setCoachFltV670(\'GREEN\')" style="padding:10px;border-radius:12px;border:1px solid #86efac;background:#f0fdf4;cursor:pointer;text-align:center;"><div style="font-size:11px;font-weight:800;color:#166534;">🟢 GREEN</div><div style="font-size:20px;font-weight:900;color:#065f46;">' + esc(tSum.greenCount) + '</div></button>' +
          '<button type="button" onclick="window.__setCoachFltV670(\'YELLOW\')" style="padding:10px;border-radius:12px;border:1px solid #fde68a;background:#fffbeb;cursor:pointer;text-align:center;"><div style="font-size:11px;font-weight:800;color:#92400e;">🟡 YELLOW</div><div style="font-size:20px;font-weight:900;color:#b45309;">' + esc(tSum.yellowCount) + '</div></button>' +
          '<button type="button" onclick="window.__setCoachFltV670(\'RED\')" style="padding:10px;border-radius:12px;border:1px solid #fecaca;background:#fef2f2;cursor:pointer;text-align:center;"><div style="font-size:11px;font-weight:800;color:#991b1b;">🔴 RED</div><div style="font-size:20px;font-weight:900;color:#dc2626;">' + esc(tSum.redCount) + '</div></button>' +
        '</div>' +
        (flt !== 'ALL' ? '<div style="margin-bottom:8px;"><button type="button" class="smyk660-btn sm" onclick="window.__setCoachFltV670(\'ALL\')">Show All (' + (tSum.rows || []).length + ')</button></div>' : '') +
        tRows.map(function (r) {
          var badgeCol = r.color === 'GREEN' ? '#059669' : (r.color === 'YELLOW' ? '#d97706' : '#dc2626');
          var emj = r.color === 'GREEN' ? '🟢' : (r.color === 'YELLOW' ? '🟡' : '🔴');
          return '<div class="smyk670-step-card">' +
            '<div><div style="font-size:13.5px;font-weight:700;color:#0f172a;">' + emj + ' ' + esc(r.staffName) + '</div>' +
            '<div style="font-size:11.5px;color:#64748b;">' + esc(r.role) + ' · ' + esc(String(r.branch || '').replace(/^[A-Z]{2}\s*-\s*/i, '')) + '</div></div>' +
            '<div style="text-align:right;"><div style="font-size:12.5px;font-weight:800;color:' + badgeCol + ';">' + esc(r.pct) + '% · ' + esc(r.xp) + ' XP</div>' +
            '<button type="button" class="smyk660-btn sm" style="margin-top:4px;" onclick="if(window.sendQuickGreenTieKudosV531)window.sendQuickGreenTieKudosV531(\'' + esc(r.staffName).replace(/'/g, '') + '\',\'' + esc(r.email) + '\',\'' + esc(r.branch).replace(/'/g, '') + '\')">👏 Cheer</button></div>' +
          '</div>';
        }).join('');
    } else {
      bodyHtml =
        /* 1. Pending On Me Section */
        '<div style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.05em;color:#475569;margin-bottom:8px;display:flex;justify-content:space-between;">' +
          '<span>⚡ Pending On You Right Now (' + pending.length + ')</span>' +
          '<span style="color:' + (pending.length === 0 ? '#059669' : '#dc2626') + ';">' + (pending.length === 0 ? '✓ Zero Blockers!' : 'Clear to unlock Green') + '</span>' +
        '</div>' +
        (pending.length ? pending.map(function (p) {
          return '<div class="smyk670-step-card urgent">' +
            '<div style="min-width:0;"><div style="font-size:11px;font-weight:800;color:#dc2626;">' + esc(p.badge) + ' · +' + esc(p.xp) + ' XP</div>' +
            '<div style="font-size:13.5px;font-weight:700;color:#0f172a;margin-top:1px;">' + esc(p.title) + '</div>' +
            '<div style="font-size:12px;color:#64748b;margin-top:2px;">' + esc(p.sub) + '</div></div>' +
            '<button type="button" class="smyk660-btn sm primary" style="flex-shrink:0;" onclick="window.jumpFromCoachItemV670(\'' + esc(p.jump) + '\')">Resolve →</button>' +
          '</div>';
        }).join('') : '<div style="padding:12px 14px;border-radius:14px;background:#f0fdf4;border:1px solid #bbf7d0;color:#166534;font-size:12.5px;font-weight:600;margin-bottom:14px;">🎉 Zero approvals, flags, or overdue tasks pending on you right now!</div>') +

        /* 2. Daily Role Activities Section */
        '<div style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.05em;color:#475569;margin:14px 0 8px;display:flex;justify-content:space-between;">' +
          '<span>🎯 Today\'s Role Mission (' + esc(st.doneChecklistCount) + '/' + esc(st.totalChecklistCount) + ' Done)</span>' +
          '<span style="color:#059669;">Finish all → 🟢 Green!</span>' +
        '</div>' +
        checklist.map(function (c) {
          return '<div class="smyk670-step-card' + (c.isDone ? ' done' : '') + '">' +
            '<div style="display:flex;align-items:center;gap:11px;min-width:0;">' +
              '<button type="button" class="smyk670-tick-circle" onclick="window.toggleCoachDailyStepV670(\'' + esc(c.id) + '\',' + Boolean(c.isDone) + ')" title="Mark completed">' + (c.isDone ? '✓' : '') + '</button>' +
              '<div style="min-width:0;"><div style="font-size:13.5px;font-weight:700;color:#0f172a;">' + c.icon + ' ' + esc(c.title) + ' <span style="font-size:11px;color:#059669;font-weight:800;">+' + esc(c.xp) + ' XP</span></div>' +
              '<div style="font-size:12px;color:#64748b;margin-top:2px;">' + esc(c.sub) + '</div></div>' +
            '</div>' +
            '<button type="button" class="smyk660-btn sm" style="flex-shrink:0;" onclick="window.jumpFromCoachItemV670(\'' + esc(c.jump) + '\')">Open →</button>' +
          '</div>';
        }).join('');
    }

    bd.innerHTML =
      '<div class="smyk670-coach-drawer" role="dialog" aria-label="Personal Daily Mission &amp; Traffic-Light Tracker">' +
        '<div class="smyk670-coach-top color-' + esc(st.color) + '">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">' +
            '<div style="font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;opacity:0.92;">' + esc(st.levelTitle) + ' · 🔥 ' + esc(st.streakDays) + 'd Streak · ⚡ ' + esc(st.xpTotal) + ' XP</div>' +
            '<button type="button" onclick="window.closeRightEdgeCoachV670()" style="border:none;background:rgba(255,255,255,0.22);color:#fff;width:30px;height:30px;border-radius:999px;font-size:15px;font-weight:800;cursor:pointer;">✕</button>' +
          '</div>' +
          '<div style="font-size:19px;font-weight:800;margin-top:6px;display:flex;align-items:center;justify-content:space-between;">' +
            '<span>' + st.emoji + ' ' + esc(st.label) + '</span>' +
            '<span>' + esc(st.completionPct) + '%</span>' +
          '</div>' +
          '<div style="height:8px;border-radius:999px;background:rgba(255,255,255,0.26);overflow:hidden;margin:8px 0;">' +
            '<div style="height:100%;width:' + Math.max(6, st.completionPct) + '%;background:#ffffff;border-radius:999px;transition:width 0.3s ease;"></div>' +
          '</div>' +
          '<div style="font-size:12.5px;line-height:1.4;opacity:0.96;">' + esc(st.coachHeadline) + '</div>' +
          '<div style="display:flex;gap:6px;margin-top:12px;">' +
            '<button type="button" onclick="window.openRightEdgeCoachV670(\'MINE\')" style="flex:1;padding:7px 10px;border-radius:10px;border:none;font-weight:700;font-size:12.5px;cursor:pointer;background:' + (M670.coachTab === 'MINE' ? '#ffffff;color:#0f172a;' : 'rgba(255,255,255,0.2);color:#fff;') + '">🙋 My Pending &amp; Daily Goals</button>' +
            '<button type="button" onclick="window.openRightEdgeCoachV670(\'TEAM\')" style="flex:1;padding:7px 10px;border-radius:10px;border:none;font-weight:700;font-size:12.5px;cursor:pointer;background:' + (M670.coachTab === 'TEAM' ? '#ffffff;color:#0f172a;' : 'rgba(255,255,255,0.2);color:#fff;') + '">👥 Team R/Y/G Board (' + esc(tSum.greenCount) + ' 🟢)</button>' +
          '</div>' +
        '</div>' +
        '<div class="smyk670-coach-body">' + bodyHtml + '</div>' +
      '</div>';
  }

  window.__setCoachFltV670 = function (f) {
    M670.coachFilter = f || 'ALL';
    renderRightEdgeCoachModalV670();
  };

  // ==========================================================================
  // 5. BIND TOP-LEFT LOGO -> HOME & BOOT CONTINUOUS HEALTH TICK
  // ==========================================================================
  function bindHomeLogoV670() {
    var brand = document.getElementById('topBrandGroupV123');
    if (!brand) return;
    if (!document.getElementById('smyk670LogoHomeHint')) {
      var h = document.createElement('span');
      h.id = 'smyk670LogoHomeHint';
      h.textContent = '🏠';
      h.title = 'Click anytime to return to Home Sales Dashboard';
      brand.appendChild(h);
    }
    brand.onclick = function (ev) {
      if (ev && ev.preventDefault) ev.preventDefault();
      window.goSamyakHomeV670();
    };
  }

  function bootMasterV670() {
    guardLegacySinglePageEnforcerV670();
    bindHomeLogoV670();
    if (document.body && !document.body.getAttribute('data-smyk-stage')) {
      document.body.setAttribute('data-smyk-stage', 'HOME');
    }
    renderRightEdgeCoachPillV670();
    refreshRightEdgeCoachV670(false);
  }

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') window.closeRightEdgeCoachV670();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(bootMasterV670, 160); });
  } else {
    setTimeout(bootMasterV670, 160);
  }
  setInterval(function () {
    guardLegacySinglePageEnforcerV670();
    bindHomeLogoV670();
    renderRightEdgeCoachPillV670();
  }, 1500);
  setInterval(function () {
    refreshRightEdgeCoachV670(false);
  }, 45000);
})();
