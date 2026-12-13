/* ============================================================================
 * SAMYAK ONE PORTAL v11.3.5 — ROLE-FIRST <=4 SUBTAB DECLUTTER, COMPACT "MORE ▾"
 * OVERFLOW POPOVER & FULL SUBTAB WORKING AUDIT ENGINE
 * ============================================================================ */
(function initSamyakV1135SubtabDeclutter(globalScope) {
  if (!globalScope || globalScope.SamyakSubtabDeclutterV1135) return;

  var MAX_PRIMARY_SUBTABS = 4;

  var SUPPORTED_ROLES = [
    'CMD',
    'SUB_ADMIN',
    'COUNSELOR',
    'FACULTY',
    'BRANCH_HEAD',
    'HR',
    'ACCOUNTS',
    'PARTNER'
  ];

  function resolveCanonicalRoleKey(viewer) {
    var v = viewer || {};
    var roleLow = String(v.role || '').toLowerCase();
    var isPreview = Boolean(v.isPreviewingRole);
    if (v.isEffectiveCmd || (!isPreview && (v.isCmd || roleLow === 'superadmin' || roleLow === 'cmd'))) return 'CMD';
    if (v.isPartner || roleLow.includes('partner') || roleLow.includes('franchisee')) return 'PARTNER';
    if (v.isSubAdmin || roleLow.includes('sub-admin') || roleLow.includes('sub_admin')) return 'SUB_ADMIN';
    if (v.isHrHead || roleLow.includes('hr')) return 'HR';
    if (v.isAccounts || v.isAudit || roleLow.includes('account') || roleLow.includes('audit')) return 'ACCOUNTS';
    if (roleLow.includes('faculty') || roleLow.includes('trainer')) return 'FACULTY';
    if (roleLow.includes('branch-manager') || roleLow.includes('branch head') || roleLow.includes('manager')) return 'BRANCH_HEAD';
    return 'COUNSELOR';
  }

  /**
   * Authoritative Role-First Subtab Blueprint (<= 4 Primary Subtabs per Top Tab + More ▾ Overflow)
   * Strictly enforces RBAC: Partner & Counselor NEVER see Admin, CMD Dual P&L, HR Payroll, or Audit/DR!
   */
  function getRoleScopedSubtabsV1135(tabId, viewer) {
    var tab = String(tabId || 'HOME').toUpperCase();
    var roleKey = resolveCanonicalRoleKey(viewer);
    var isCmd = roleKey === 'CMD';
    var isSub = roleKey === 'SUB_ADMIN';
    var isPartner = roleKey === 'PARTNER';
    var isHr = roleKey === 'HR';
    var isAccounts = roleKey === 'ACCOUNTS';
    var isAdminTier = isCmd || isSub;

    if (tab === 'LEADS') {
      var leadsAll = [
        { id: 'QUEUE', label: 'Follow-ups & Pipeline', icon: '🔥', action: "window.navV700('LEADS','QUEUE')" },
        { id: 'NEW_LEAD', label: 'New Lead / Quick Intake', icon: '➕', action: "window.navV700('LEADS','NEW_LEAD')" },
        { id: 'VOICE_STUDIO', label: 'Voice AI Desk', icon: '🎙️', action: "window.navV700('LEADS','VOICE_STUDIO')" },
        { id: 'MERITTO_SCORECARD', label: 'Calling & Conversion', icon: '📊', action: "window.navV700('LEADS','MERITTO_SCORECARD')" }
      ];
      var leadsOverflow = [];
      if (!isPartner) {
        leadsOverflow.push({ id: 'SHADOW_MIC', label: 'Shift Shadow-Learn Mic', icon: '👂', action: 'window.toggleCounselorShadowLearnMicV740()' });
      }
      return {
        tab: 'LEADS',
        roleKey: roleKey,
        allowed: true,
        primary: leadsAll.slice(0, MAX_PRIMARY_SUBTABS),
        overflow: leadsOverflow
      };
    }

    if (tab === 'STUDENTS') {
      var stuPrimary = [
        { id: 'DIRECTORY', label: 'Admissions & Batches', icon: '🎓', action: "window.navV700('STUDENTS','DIRECTORY')" },
        { id: isPartner ? 'FEES' : 'CASH_HISAB', label: 'Fees & Receipts', icon: '💵', action: isPartner ? "window.navV700('STUDENTS','FEES')" : "window.navV700('STUDENTS','CASH_HISAB')" },
        { id: 'ATTENDANCE_QA', label: 'Attendance & Academic QA', icon: '📋', action: "window.navV700('STUDENTS','ATTENDANCE_QA')" },
        { id: 'CERTIFICATES', label: 'Certificates & Placements', icon: '🏅', action: "window.navV700('STUDENTS','CERTIFICATES')" }
      ];
      var stuOverflow = [
        { id: 'ALL_FORMS', label: 'All Operational Forms', icon: '➕', action: "window.navV700('STUDENTS','ALL_FORMS')" },
        { id: 'SUBMITTED_FORMS', label: 'Submitted Forms (30d)', icon: '🗂️', action: "window.navV700('STUDENTS','SUBMITTED_FORMS')" },
        { id: 'CORRECTIONS', label: 'Corrections', icon: '✏️', action: "window.navV700('STUDENTS','CORRECTIONS')" },
        { id: 'DEFAULTERS', label: 'Defaulters & Dues', icon: '🚨', action: "window.navV700('STUDENTS','DEFAULTERS')" },
        { id: 'FEES', label: 'Courses & Fees (177)', icon: '📚', action: "window.navV700('STUDENTS','FEES')" },
        { id: 'COURSE_BUILDER', label: 'Course Builder', icon: '🧩', action: "window.navV700('STUDENTS','COURSE_BUILDER')" },
        { id: 'ALUMNI', label: 'Alumni & Jobs', icon: '🚀', action: "window.navV700('STUDENTS','ALUMNI')" },
        { id: 'COUNSELOR_DESK', label: 'Counselor Desk', icon: '👩‍💼', action: "window.navV700('STUDENTS','COUNSELOR_DESK')" },
        { id: 'DUE_DESK', label: 'Due Team Desk', icon: '📞', action: "window.navV700('STUDENTS','DUE_DESK')" },
        { id: 'FEEDBACK_DESK', label: 'Feedback Desk', icon: '⭐', action: "window.navV700('STUDENTS','FEEDBACK_DESK')" },
        { id: 'DAILY_CHECKLIST', label: 'Daily Checklist (35)', icon: '✅', action: "window.navV700('STUDENTS','DAILY_CHECKLIST')" },
        { id: 'BRANCH_DM', label: 'Google Reviews & DM', icon: 'G', action: "window.navV700('STUDENTS','BRANCH_DM')" }
      ].filter(function (x) {
        // Avoid duplicating FEES in overflow for Partner
        return !(isPartner && x.id === 'FEES');
      });
      if (!isPartner) {
        stuOverflow.unshift({ id: 'ADMISSIONS_INTEL', label: 'Admissions Intel (2026)', icon: '🧠', action: "window.navV700('STUDENTS','ADMISSIONS_INTEL')" });
        stuOverflow.push({ id: 'BOOKINGS_WATERFALL', label: 'Bookings & Dropout', icon: '📊', action: "window.navV700('STUDENTS','BOOKINGS_WATERFALL')" });
      }
      if (isAdminTier || isAccounts) {
        stuOverflow.push({ id: 'AUDIT_DESK', label: 'Audit Team Desk', icon: '🔍', action: "window.navV700('STUDENTS','AUDIT_DESK')" });
      }
      return {
        tab: 'STUDENTS',
        roleKey: roleKey,
        allowed: true,
        primary: stuPrimary.slice(0, MAX_PRIMARY_SUBTABS),
        overflow: stuOverflow
      };
    }

    if (tab === 'FRANCHISE') {
      var franPrimary = [
        { id: 'PARTNER_360', label: 'Branch Performance', icon: '📈', action: "window.navV700('FRANCHISE','PARTNER_360')" },
        { id: 'ROYALTY_ORDERS', label: 'Partner Ledger & Royalty', icon: '💳', action: "window.navV700('FRANCHISE','ROYALTY_ORDERS')" },
        { id: isPartner ? 'PARTNER_SUPPORT' : 'ONBOARDING_EXCEL_30', label: 'Onboarding & Support', icon: '🚀', action: isPartner ? "window.navV700('FRANCHISE','PARTNER_SUPPORT')" : "window.navV700('FRANCHISE','ONBOARDING_EXCEL_30')" },
        { id: isPartner ? 'CENTER_NETWORK' : 'SALES_JOURNEY', label: 'Center Network', icon: '🏢', action: isPartner ? "window.navV700('FRANCHISE','PARTNER_360')" : "window.navV700('FRANCHISE','SALES_JOURNEY')" }
      ];
      var franOverflow = [];
      if (!isPartner) {
        franOverflow.push({ id: 'FRANCHISE_LEADS_CRM', label: 'Franchise B2B Leads CRM', icon: '🤝', action: "window.navV700('FRANCHISE','FRANCHISE_LEADS_CRM')" });
      }
      if (isCmd) {
        franOverflow.push({ id: 'CMD_PNL', label: 'CMD Only · Sales vs Support P&L', icon: '👑', action: "window.navV700('FRANCHISE','CMD_PNL')" });
      }
      return {
        tab: 'FRANCHISE',
        roleKey: roleKey,
        allowed: true,
        primary: franPrimary.slice(0, MAX_PRIMARY_SUBTABS),
        overflow: franOverflow
      };
    }

    if (tab === 'ADMIN') {
      // STRICT RBAC: Only CMD, Sub-Admin, HR & Accounts can access scoped Admin workspace!
      if (!isCmd && !isSub && !isHr && !isAccounts) {
        return {
          tab: 'ADMIN',
          roleKey: roleKey,
          allowed: false,
          primary: [],
          overflow: []
        };
      }
      var adminPrimary = [];
      var adminOverflow = [];

      if (isCmd) {
        adminPrimary = [
          { id: 'CMD_DUAL_PNL', label: 'Command & Dual P&L', icon: '📊', action: "window.navV700('ADMIN','CMD_DUAL_PNL')" },
          { id: 'ACCOUNTABILITY_HR', label: 'Staff Accountability & HR', icon: '🎯', action: "window.navV700('ADMIN','ACCOUNTABILITY_HR')" },
          { id: 'RULES_AUDIT', label: 'Rules & Audit', icon: '🛡️', action: "window.navV700('ADMIN','RULES_AUDIT')" },
          { id: 'SYSTEM_DR_COMMS', label: 'System / DR & Comms', icon: '🔐', action: "window.navV700('ADMIN','SYSTEM_DR_COMMS')" }
        ];
        adminOverflow = [
          { id: 'USERS_DIRECTORY', label: 'User Access Directory', icon: '👥', action: "window.navV700('ADMIN','USERS_DIRECTORY')" },
          { id: 'WISHES_QUEUE', label: 'Team Issues & Wishes', icon: '📸', action: "window.navV700('ADMIN','WISHES_QUEUE')" },
          { id: 'RAZORPAY', label: 'Razorpay API Vault', icon: '⚡', action: "window.navV700('RAZORPAY')" },
          { id: 'EOD', label: 'Staff EOD Reports', icon: '📑', action: "window.navV700('EOD')" }
        ];
      } else if (isSub) {
        adminPrimary = [
          { id: 'USERS_DIRECTORY', label: 'Ops Command & Access', icon: '🛡️', action: "window.navV700('ADMIN','USERS_DIRECTORY')" },
          { id: 'ACCOUNTABILITY_HR', label: 'Staff Accountability & HR', icon: '🎯', action: "window.navV700('ADMIN','ACCOUNTABILITY_HR')" },
          { id: 'RULES_AUDIT', label: 'Rules & Audit', icon: '📋', action: "window.navV700('ADMIN','RULES_AUDIT')" },
          { id: 'WISHES_QUEUE', label: 'Team Issues & Wishes', icon: '📸', action: "window.navV700('ADMIN','WISHES_QUEUE')" }
        ];
        adminOverflow = [
          { id: 'EOD', label: 'Staff EOD Reports', icon: '📑', action: "window.navV700('EOD')" }
        ];
      } else if (isHr) {
        adminPrimary = [
          { id: 'ACCOUNTABILITY_HR', label: 'Staff Accountability & HR', icon: '🪪', action: "window.navV700('ADMIN','ACCOUNTABILITY_HR')" },
          { id: 'RULES_AUDIT', label: 'HR Policies & Audit', icon: '📋', action: "window.navV700('ADMIN','RULES_AUDIT')" }
        ];
      } else if (isAccounts) {
        adminPrimary = [
          { id: 'RULES_AUDIT', label: 'Accounts Rules & Audit', icon: '📒', action: "window.navV700('ADMIN','RULES_AUDIT')" },
          { id: 'WISHES_QUEUE', label: 'Escalations & Issues', icon: '📸', action: "window.navV700('ADMIN','WISHES_QUEUE')" }
        ];
      }

      return {
        tab: 'ADMIN',
        roleKey: roleKey,
        allowed: true,
        primary: adminPrimary.slice(0, MAX_PRIMARY_SUBTABS),
        overflow: adminOverflow
      };
    }

    return { tab: tab, roleKey: roleKey, allowed: true, primary: [], overflow: [] };
  }

  /**
   * Universal DOM Declutter Guard: ensures ANY `.smyk700-subtab-tray` rendered anywhere
   * in the Portal (HR, DM, Faculty/LMS, Operations, Franchise, Students, Leads, Admin)
   * keeps strictly <= 4 primary subtab pills visible and moves extras into a compact
   * "More ▾" popover without deleting any button or breaking onclick handlers!
   */
  function enforceMax4SubtabsOnTrayV1135(rootEl, maxPrimary) {
    var limit = Math.min(MAX_PRIMARY_SUBTABS, Math.max(1, Number(maxPrimary) || MAX_PRIMARY_SUBTABS));
    if (!rootEl || typeof rootEl.querySelectorAll !== 'function') return { traysChecked: 0, traysDecluttered: 0 };
    var trays = rootEl.querySelectorAll('.smyk700-subtab-tray');
    var traysDecluttered = 0;

    for (var i = 0; i < trays.length; i++) {
      var tray = trays[i];
      if (!tray || tray.getAttribute('data-v1135-decluttered') === '1') continue;
      // Already handled by renderRoleSmartSubtabTrayV835? Verify count <= 4 primary + 1 More button!
      var directBtns = [];
      var kids = tray.children || tray.childNodes || [];
      var existingMoreWrap = null;
      for (var k = 0; k < kids.length; k++) {
        var ch = kids[k];
        if (!ch || !ch.classList) continue;
        if (ch.classList.contains('smyk835-more-wrap') || ch.getAttribute('data-v1135-more-wrap') === '1') {
          existingMoreWrap = ch;
          continue;
        }
        if (ch.classList.contains('smyk700-subtab-btn')) {
          directBtns.push(ch);
        }
      }
      if (directBtns.length <= limit) {
        tray.setAttribute('data-v1135-decluttered', '1');
        continue;
      }

      // Keep active button visible inside the 4 primary slots if it was beyond index 3
      var activeIdx = -1;
      for (var a = 0; a < directBtns.length; a++) {
        if (directBtns[a].classList.contains('active')) {
          activeIdx = a;
          break;
        }
      }
      var keepBtns = directBtns.slice(0, limit);
      var extraBtns = directBtns.slice(limit);
      if (activeIdx >= limit) {
        var activeBtn = directBtns[activeIdx];
        var bumped = keepBtns.pop();
        keepBtns.push(activeBtn);
        extraBtns = extraBtns.filter(function (b) { return b !== activeBtn; });
        extraBtns.unshift(bumped);
      }

      extraBtns.forEach(function (b) {
        if (b.style) b.style.display = 'none';
        b.setAttribute('data-v1135-overflowed', '1');
      });

      if (!existingMoreWrap && typeof document !== 'undefined' && document.createElement) {
        var wrap = document.createElement('span');
        wrap.className = 'smyk835-more-wrap smyk1135-more-wrap';
        wrap.setAttribute('data-v1135-more-wrap', '1');

        var moreBtn = document.createElement('button');
        moreBtn.type = 'button';
        moreBtn.className = 'smyk700-subtab-btn smyk1135-more-btn';
        moreBtn.setAttribute('data-v1135-more-btn', '1');
        moreBtn.innerHTML = '<span>More</span><span class="smyk700-subtab-cnt">+' + extraBtns.length + ' ▾</span>';

        moreBtn.onclick = function (capturedExtras, capturedWrap, ev) {
          if (ev && ev.stopPropagation) ev.stopPropagation();
          var prevPop = capturedWrap.querySelector('.smyk1135-more-popover');
          if (prevPop) {
            prevPop.remove();
            return;
          }
          if (typeof document !== 'undefined' && document.querySelectorAll) {
            var allPops = document.querySelectorAll('.smyk1135-more-popover, .smyk835-more-popover');
            for (var p = 0; p < allPops.length; p++) allPops[p].remove();
          }
          var pop = document.createElement('div');
          pop.className = 'smyk835-more-popover smyk1135-more-popover';
          for (var eIdx = 0; eIdx < capturedExtras.length; eIdx++) {
            (function (origBtn) {
              var item = document.createElement('button');
              item.type = 'button';
              item.className = 'smyk835-more-item' + (origBtn.classList.contains('active') ? ' active' : '');
              item.innerHTML = origBtn.innerHTML;
              item.onclick = function () {
                pop.remove();
                if (typeof origBtn.click === 'function') origBtn.click();
              };
              pop.appendChild(item);
            })(capturedExtras[eIdx]);
          }
          capturedWrap.appendChild(pop);
        }.bind(null, extraBtns, wrap);

        wrap.appendChild(moreBtn);
        tray.appendChild(wrap);
      }

      tray.setAttribute('data-v1135-decluttered', '1');
      tray.setAttribute('data-v1135-primary-count', String(keepBtns.length));
      tray.setAttribute('data-v1135-overflow-count', String(extraBtns.length));
      traysDecluttered++;
    }

    return { traysChecked: trays.length, traysDecluttered: traysDecluttered };
  }

  /**
   * Programmatic Audit helper for Gate 110: validates <= 4 primary subtabs per role,
   * non-empty valid handlers, and strict RBAC isolation.
   */
  function auditAllRolesSubtabMatrixV1135() {
    var roleFixtures = {
      CMD: { role: 'Superadmin', isCmd: true, isEffectiveCmd: true },
      SUB_ADMIN: { role: 'Sub-Admin', isSubAdmin: true, isEffectiveCmd: false },
      COUNSELOR: { role: 'Counselor', isEffectiveCmd: false },
      FACULTY: { role: 'Faculty', isEffectiveCmd: false },
      BRANCH_HEAD: { role: 'Branch-Manager', isEffectiveCmd: false },
      HR: { role: 'HR-Head', isHrHead: true, isEffectiveCmd: false },
      ACCOUNTS: { role: 'Accounts', isAccounts: true, isEffectiveCmd: false },
      PARTNER: { role: 'Partner', isPartner: true, isEffectiveCmd: false }
    };
    var tabs = ['LEADS', 'STUDENTS', 'FRANCHISE', 'ADMIN'];
    var violations = [];
    var checked = 0;

    SUPPORTED_ROLES.forEach(function (rk) {
      tabs.forEach(function (tb) {
        checked++;
        var res = getRoleScopedSubtabsV1135(tb, roleFixtures[rk]);
        if (res.primary.length > MAX_PRIMARY_SUBTABS) {
          violations.push(rk + '/' + tb + ': primary=' + res.primary.length + ' > ' + MAX_PRIMARY_SUBTABS);
        }
        res.primary.concat(res.overflow).forEach(function (st) {
          if (!st.id || !st.label || !st.action) {
            violations.push(rk + '/' + tb + '/' + st.id + ': dead or empty handler');
          }
        });
        // Strict RBAC checks
        if ((rk === 'PARTNER' || rk === 'COUNSELOR' || rk === 'FACULTY' || rk === 'BRANCH_HEAD') && tb === 'ADMIN' && res.allowed) {
          violations.push(rk + '/ADMIN: RBAC leak (non-admin allowed)');
        }
        if (rk === 'PARTNER') {
          var allIds = res.primary.concat(res.overflow).map(function (x) { return x.id; });
          ['CASH_HISAB', 'AUDIT_DESK', 'CMD_PNL', 'CMD_DUAL_PNL', 'SYSTEM_DR_COMMS', 'SHADOW_MIC'].forEach(function (forbidden) {
            if (allIds.indexOf(forbidden) !== -1) violations.push('PARTNER/' + tb + ': forbidden subtab ' + forbidden);
          });
        }
        if (rk !== 'CMD') {
          var allNonCmdIds = res.primary.concat(res.overflow).map(function (x) { return x.id; });
          ['CMD_PNL', 'CMD_DUAL_PNL', 'SYSTEM_DR_COMMS'].forEach(function (cmdOnly) {
            if (allNonCmdIds.indexOf(cmdOnly) !== -1) violations.push(rk + '/' + tb + ': CMD-only subtab leaked: ' + cmdOnly);
          });
        }
      });
    });

    return {
      ok: violations.length === 0,
      rolesAudited: SUPPORTED_ROLES.length,
      tabsAudited: tabs.length,
      combinationsChecked: checked,
      maxPrimarySubtabs: MAX_PRIMARY_SUBTABS,
      violations: violations
    };
  }

  // Auto-run universal tray declutter after every stage render in browser
  if (typeof globalScope.addEventListener === 'function') {
    globalScope.addEventListener('samyak:stage-rendered', function () {
      var stg = (typeof document !== 'undefined' && document.getElementById) ? document.getElementById('smyk700AppleOsStage') : null;
      if (stg) enforceMax4SubtabsOnTrayV1135(stg, MAX_PRIMARY_SUBTABS);
    });
  }

  globalScope.SamyakSubtabDeclutterV1135 = {
    version: 'v11.3.5',
    MAX_PRIMARY_SUBTABS: MAX_PRIMARY_SUBTABS,
    SUPPORTED_ROLES: SUPPORTED_ROLES,
    resolveCanonicalRoleKey: resolveCanonicalRoleKey,
    getRoleScopedSubtabs: getRoleScopedSubtabsV1135,
    enforceMax4SubtabsOnTray: enforceMax4SubtabsOnTrayV1135,
    auditAllRolesSubtabMatrix: auditAllRolesSubtabMatrixV1135
  };
})(typeof window !== 'undefined' ? window : globalThis);
