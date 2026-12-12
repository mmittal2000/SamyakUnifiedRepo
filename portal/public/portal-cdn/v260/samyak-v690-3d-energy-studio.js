/* ==========================================================================
 * SAMYAK UNIFIED MASTER v6.9.0 — COMPLETE 3D FLOWING-ENERGY STUDIO & SAME-UI
 * FULL-PAGE ENGINE + 5-GAP v4.8.1 BRIDGES
 * - Top Bar: Leads | Students | Franchise | HR | Hiring | Menu
 * - Right-Edge Icon Widget: ➕ Forms (Full-Page) + ❓ Pictorial Help + Coach/Tie
 * - Zero Popups for Working Views (Cash & Hisab, Defaulters, Submitted Forms,
 *   All Forms, Benchmark Planner, Students, Leads, Franchise, HR, Hiring)
 * - "This Month" (December 2026) Default Everywhere
 * - Zero Separate GST Invoice Requests · 132 Pristine 4-Page PDFs · 4-Tile Fees
 * ========================================================================== */
(function () {
  'use strict';
  if (window.__SMYK_V690_STUDIO_MOUNTED__) return;
  window.__SMYK_V690_STUDIO_MOUNTED__ = true;

  var S690 = {
    activeTop: 'HOME', // HOME | LEADS | STUDENTS | FRANCHISE | HR | HIRING | FORMS | BENCHMARK | SENTINEL
    stuSub: 'OVERVIEW', // OVERVIEW | STU360 | FEES | DEFAULTERS | CASH_HISAB | SUBMITTED | CERTS_ALUMNI
    leadsSub: 'WORKBENCH', // WORKBENCH | MERITTO_132K | SCORECARDS | VOICE_AI
    leadsQueue: 'ALL',
    leadsSearch: '',
    hrSub: 'PAYROLL', // PAYROLL | COMPLIANCE | ATTENDANCE | STAFF_MASTER | ZERO_SHARE_VAULT
    hrMonth: 'DEC_26',
    hiringSub: 'REQUISITIONS', // REQUISITIONS | REQUEST_FORM | BENCH_124 | SCORECARDS | PAYOUT_ROYALTY
    formsSub: 'ADMISSION', // ADMISSION | DUE_RECEIPT | CASH_SETTLEMENT | EXPENSE | TRAINER_REQ | SUBMITTED
    period: 'THIS_MONTH',
    rankPeriod: 'currentMonth',
    rankMetric: 'byMoney',
    feesSearch: '',
    feesDomain: 'ALL',
    defSearch: '',
    defPeriod: 'THIS_MONTH',
    stuData: null,
    leadsData: null,
    hrData: null,
    hiringData: null,
    rankData: null,
    govData: null,
    plannerData: null,
    helpData: null,
    selectedReceipts: {},
    notes: { n500: 0, n200: 0, n100: 0, n50: 0, n20: 0, n10: 0, coins: 0 }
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

  function getUserV690() {
    if (window.__smykLastLoginUser && window.__smykLastLoginUser.email) return window.__smykLastLoginUser;
    try {
      if (typeof state !== 'undefined' && state && state.user && state.user.email) return state.user;
    } catch (_e) {}
    return (window.state && window.state.user) || null;
  }

  function getCredsV690() {
    try {
      if (typeof window.getAuthCreds === 'function') {
        var ac = window.getAuthCreds();
        if (ac && ac.sessionToken) return ac;
      }
      var raw = localStorage.getItem('samyak_one_session_v59') || sessionStorage.getItem('samyak_one_session_v59') || localStorage.getItem('samyak_portal_creds_v1');
      if (raw) {
        var p = JSON.parse(raw);
        if (p && p.sessionToken) {
          var u0 = getUserV690() || {};
          return {
            email: p.email || u0.realEmail || u0.email || '',
            impersonateEmail: p.impersonateEmail || (u0.isImpersonating ? (u0.email || '') : ''),
            sessionToken: p.sessionToken
          };
        }
      }
    } catch (_e) {}
    var u = getUserV690() || {};
    return {
      email: u.realEmail || u.email || '',
      impersonateEmail: u.isImpersonating ? (u.email || '') : '',
      sessionToken: localStorage.getItem('smyk_session_token') || ''
    };
  }

  function isPartnerV690() {
    var u = getUserV690() || {};
    var em = String(u.realEmail || u.email || '').toLowerCase();
    if (em === 'mmittal2000@gmail.com' && !u.isImpersonating) return false;
    return /\bPARTNER\b/i.test(String(u.role || '')) && !/\bFRANCHISE\b/i.test(String(u.role || ''));
  }

  function isRealCmdV690() {
    var u = getUserV690() || {};
    var em = String(u.realEmail || u.email || '').toLowerCase();
    return em === 'mmittal2000@gmail.com' && !u.isImpersonating;
  }

  function isAdminOrAccountsV690() {
    if (isRealCmdV690()) return true;
    var u = getUserV690() || {};
    return /\b(CMD|ADMIN|SUB-ADMIN|SUBADMIN|ACCOUNTS|AUDIT|HR)\b/i.test(String(u.role || ''));
  }

  function rpcV690(fnName, args, cb) {
    fetch('/api/v34/rpc/' + encodeURIComponent(fnName), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ args: args || [] })
    })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var out = (j && j.rpcResult !== undefined) ? j.rpcResult : j;
        if (cb) cb(out);
      })
      .catch(function (err) {
        if (cb) cb({ ok: false, error: err && err.message ? err.message : 'Network error' });
      });
  }

  function toastV690(msg, isErr) {
    if (typeof window.showToast === 'function') {
      window.showToast(msg, isErr ? 'error' : 'success');
      return;
    }
    var t = document.getElementById('smyk690Toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'smyk690Toast';
      t.style.cssText = 'position:fixed;bottom:22px;left:50%;transform:translateX(-50%);padding:11px 20px;border-radius:999px;font-size:13px;font-weight:800;color:#fff;z-index:99999;box-shadow:0 12px 28px rgba(15,23,42,0.28);transition:opacity 0.2s;';
      document.body.appendChild(t);
    }
    t.style.background = isErr ? '#dc2626' : '#059669';
    t.textContent = msg;
    t.style.opacity = '1';
    clearTimeout(t._tm);
    t._tm = setTimeout(function () { t.style.opacity = '0'; }, 3400);
  }

  function lazyLoadScriptOnceV690(srcUrl, cb) {
    if (document.querySelector('script[data-v690-lazy="' + srcUrl + '"]')) {
      if (cb) cb();
      return;
    }
    var s = document.createElement('script');
    s.src = srcUrl;
    s.setAttribute('data-v690-lazy', srcUrl);
    s.onload = function () { if (cb) cb(); };
    s.onerror = function () { if (cb) cb(); };
    document.body.appendChild(s);
  }

  // ==========================================================================
  // 1. MASTER STAGE ACTIVATOR (100% Same-UI Full-Page — Zero Popups!)
  // ==========================================================================
  function ensureMasterStageV690() {
    var app = document.getElementById('portalApp') || document.body;
    var stg = document.getElementById('smyk690MasterStage');
    if (!stg) {
      stg = document.createElement('section');
      stg.id = 'smyk690MasterStage';
      app.insertBefore(stg, app.firstChild);
    }
    if (typeof window.activateCustomStageV670 === 'function') {
      window.activateCustomStageV670('smyk690MasterStage', 'V690_STAGE', S690.activeTop);
    } else if (document.body) {
      document.body.setAttribute('data-smyk-stage', 'CUSTOM');
    }
    Array.prototype.forEach.call(app.children, function (ch) {
      if (ch && ch.id !== 'smyk690MasterStage' && ch.id !== 'toast') {
        ch.classList.remove('smyk-v670-active-stage');
      }
    });
    stg.classList.add('smyk-v670-active-stage');
    stg.style.display = 'block';
    closeMenuV690();
    return stg;
  }

  window.goHomeV690 = function () {
    S690.activeTop = 'HOME';
    closeMenuV690();
    var stg = document.getElementById('smyk690MasterStage');
    if (stg) {
      stg.classList.remove('smyk-v670-active-stage');
      stg.style.display = 'none';
    }
    if (typeof window.goSamyakHomeV670 === 'function') {
      window.goSamyakHomeV670();
    } else if (document.body) {
      document.body.setAttribute('data-smyk-stage', 'HOME');
      document.body.setAttribute('data-smyk-pillar', 'DASHBOARD');
    }
    renderTopNavBarV690();
    setTimeout(mountHomeThreePillarRankingsV690, 80);
  };

  window.openSamyakV690Stage = function (topModule, optSub) {
    var mod = String(topModule || 'STUDENTS').toUpperCase();
    if (mod === 'HOME') {
      window.goHomeV690();
      return;
    }
    if (mod === 'FRANCHISE') {
      S690.activeTop = 'FRANCHISE';
      closeMenuV690();
      renderTopNavBarV690();
      var stg690 = document.getElementById('smyk690MasterStage');
      if (stg690) {
        stg690.classList.remove('smyk-v670-active-stage');
        stg690.style.display = 'none';
      }
      if (typeof window.openFranchisePartnersHubV650 === 'function') {
        window.openFranchisePartnersHubV650(optSub || '');
        var fp = document.getElementById('smyk650FranchisePartnerWorkspace');
        if (fp) {
          if (typeof window.activateCustomStageV670 === 'function') {
            window.activateCustomStageV670('smyk650FranchisePartnerWorkspace', 'PARTNER_360', 'PARTNERS_360');
          }
          fp.classList.add('smyk-v670-active-stage');
          fp.style.display = 'block';
          setTimeout(injectFranchiseGapBridgesV690, 90);
        }
      }
      return;
    }

    S690.activeTop = mod;
    renderTopNavBarV690();
    var stg = ensureMasterStageV690();

    if (mod === 'STUDENTS') {
      if (optSub) S690.stuSub = optSub;
      renderStudents3DStudioV690(stg);
      if (!S690.stuData) {
        rpcV690('getStudent3DEnergyHubV690', [getCredsV690(), { period: S690.period }], function (res) {
          if (res && res.ok) {
            S690.stuData = res;
            if (S690.activeTop === 'STUDENTS') renderStudents3DStudioV690(stg);
          }
        });
      }
      return;
    }

    if (mod === 'LEADS') {
      if (optSub === 'HOT' || optSub === 'FOLLOWUP' || optSub === 'COLD' || optSub === 'ALL') {
        S690.leadsQueue = optSub;
        S690.leadsSub = 'WORKBENCH';
      } else if (optSub) {
        S690.leadsSub = optSub;
      }
      renderLeadsMerittoStudioV690(stg);
      rpcV690('getLeadsMerittoCompleteWorkspaceV690', [getCredsV690(), { queue: S690.leadsQueue, search: S690.leadsSearch }], function (res) {
        if (res && res.ok) {
          S690.leadsData = res;
          if (S690.activeTop === 'LEADS') renderLeadsMerittoStudioV690(stg);
        }
      });
      return;
    }

    if (mod === 'HR') {
      if (isPartnerV690()) {
        toastV690('Internal HR & Payroll is restricted from Franchise Partner accounts.', true);
        return;
      }
      if (optSub) S690.hrSub = optSub;
      renderHrStudioV690(stg);
      rpcV690('getHrCompliancePfEsiWorkspaceV690', [getCredsV690(), { month: S690.hrMonth }], function (res) {
        if (res && res.ok) {
          S690.hrData = res;
          if (S690.activeTop === 'HR') renderHrStudioV690(stg);
        }
      });
      return;
    }

    if (mod === 'HIRING') {
      if (optSub) S690.hiringSub = optSub;
      renderHiringOsStudioV690(stg);
      rpcV690('getHiringRecruitmentOsV690', [getCredsV690()], function (res) {
        if (res && res.ok) {
          S690.hiringData = res;
          if (S690.activeTop === 'HIRING') renderHiringOsStudioV690(stg);
        }
      });
      return;
    }

    if (mod === 'FORMS') {
      if (optSub) S690.formsSub = optSub;
      renderAllFormsFullPageV690(stg);
      if (!S690.stuData) {
        rpcV690('getStudent3DEnergyHubV690', [getCredsV690(), { period: 'THIS_MONTH' }], function (res) {
          if (res && res.ok) {
            S690.stuData = res;
            if (S690.activeTop === 'FORMS') renderAllFormsFullPageV690(stg);
          }
        });
      }
      return;
    }

    if (mod === 'BENCHMARK') {
      renderBenchmarkPlannerFullPageV690(stg);
      rpcV690('getFounderBenchmarkPlannerV268', [getCredsV690(), {}], function (res) {
        S690.plannerData = res;
        if (S690.activeTop === 'BENCHMARK') renderBenchmarkPlannerFullPageV690(stg);
      });
      return;
    }

    if (mod === 'SENTINEL') {
      renderSentinelAndOldSsFullPageV690(stg);
      rpcV690('getGovernanceAndSentinelV690', [getCredsV690()], function (res) {
        S690.govData = res;
        if (S690.activeTop === 'SENTINEL') renderSentinelAndOldSsFullPageV690(stg);
      });
      return;
    }
  };

  // ==========================================================================
  // 2. TOP BAR: Leads | Students | Franchise | HR | Hiring | Menu
  // ==========================================================================
  function renderTopNavBarV690() { if (window.__SMYK_DOCK_OWNED_BY_V700__) return;
    var u = getUserV690();
    var topBar = document.querySelector('.top-bar');
    if (!u || !u.email || !topBar) return;

    var nav = document.getElementById('smyk690TopNavBar');
    if (!nav) {
      nav = document.createElement('nav');
      nav.id = 'smyk690TopNavBar';
      nav.setAttribute('aria-label', 'Samyak Primary Navigation');
      nav.style.setProperty('display', 'inline-flex', 'important');
      nav.style.setProperty('visibility', 'visible', 'important');
      nav.style.setProperty('opacity', '1', 'important');
      nav.style.setProperty('pointer-events', 'auto', 'important');
    }
    if (nav.parentNode !== topBar) {
      var hdrRight = topBar.querySelector('.header-right');
      if (hdrRight) topBar.insertBefore(nav, hdrRight);
      else topBar.appendChild(nav);
    }

    var partner = isPartnerV690();
    var items = [
      { key: 'LEADS', icon: '📞', label: 'Leads' },
      { key: 'STUDENTS', icon: '🎓', label: 'Students' },
      { key: 'FRANCHISE', icon: '🤝', label: 'Franchise' },
      (!partner ? { key: 'HR', icon: '🪪', label: 'HR' } : null),
      { key: 'HIRING', icon: '💼', label: 'Hiring' }
    ].filter(Boolean);

    var sig = items.map(function (i) { return i.key; }).join('|');
    if (nav.getAttribute('data-sig') !== sig) {
      nav.setAttribute('data-sig', sig);
      nav.innerHTML = items.map(function (it) {
        return '<button type="button" id="smyk690Nav_' + it.key + '" data-nav-key="' + it.key + '" class="smyk690-nav-btn" onclick="window.openSamyakV690Stage(\'' + it.key + '\')">' +
          '<span>' + it.icon + '</span><span>' + esc(it.label) + '</span></button>';
      }).join('') +
        '<button type="button" id="smyk690Nav_MENU" class="smyk690-nav-btn" onclick="window.toggleMenuV690(event)"><span>☰</span><span>Menu</span></button>';
    }
    Array.prototype.forEach.call(nav.querySelectorAll('button[data-nav-key]'), function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-nav-key') === S690.activeTop);
    });
  }

  window.renderTopNavBarV690 = renderTopNavBarV690;
  function closeMenuV690() {
    var dd = document.getElementById('smyk690MenuDropdown');
    if (dd) dd.classList.remove('open');
  }

  window.toggleMenuV690 = function (ev) {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    var dd = document.getElementById('smyk690MenuDropdown');
    if (!dd) {
      dd = document.createElement('div');
      dd.id = 'smyk690MenuDropdown';
      dd.onclick = function (e) { e.stopPropagation(); };
      document.body.appendChild(dd);
    }
    if (dd.classList.contains('open')) {
      dd.classList.remove('open');
      return;
    }
    var partner = isPartnerV690();
    var cmd = isRealCmdV690();
    var adminAcc = isAdminOrAccountsV690();

    var cards = [
      { icon: '🏠', title: 'Home Dashboard & 3-Pillar Ranks', sub: 'This Month Revenue + Added / Calling / Counselled By', fn: "window.goHomeV690()" },
      { icon: '➕', title: 'All Forms Studio (Full-Page)', sub: 'Admission, Due, Cash Settlement, Expense & Request Trainer', fn: "window.openSamyakV690Stage('FORMS','ADMISSION')" },
      { icon: '💵', title: 'Cash Settlement & Hisab Page', sub: 'Note Counter, 9 Expense Heads, Custodians & Passbook', fn: "window.openSamyakV690Stage('STUDENTS','CASH_HISAB')" },
      { icon: '🚨', title: 'Fee Defaulters (Full-Page)', sub: 'This Month & >7d Overdue Recovery Workbench', fn: "window.openSamyakV690Stage('STUDENTS','DEFAULTERS')" },
      { icon: '📚', title: '177 Courses, 4-Tile Fees & 132 PDFs', sub: 'Latest 4-Page 150+ Branches Brochures Only', fn: "window.openSamyakV690Stage('STUDENTS','FEES')" },
      { icon: '📋', title: 'Submitted Forms Ledger', sub: 'This Month Audit of All Submitted Entries', fn: "window.openSamyakV690Stage('STUDENTS','SUBMITTED')" },
      ((typeof window.isSamyakPulseAuthorizedUiV1057 === 'function' && window.isSamyakPulseAuthorizedUiV1057()) ? { icon: '📍', title: 'Samyak Pulse Attendance (HR Module)', sub: 'HR / Sub-Admin / CMD Restricted · Geofence & Shift Console', fn: "if(window.openSamyakPulseAttendanceV1048){window.closeMenuV690&&window.closeMenuV690();window.openSamyakPulseAttendanceV1048();}" } : null),
      { icon: '🎓', title: '2026 AI Classroom LMS (177 Courses)', sub: 'M01–M08 Modules, Practical Capstone Labs & MCQs', fn: "if(window.openSamyakPulseAndLmsHubV680){window.closeMenuV690&&window.closeMenuV690();window.openSamyakPulseAndLmsHubV680('CLASSROOM_LMS');}" },
      (!partner ? { icon: '🔐', title: "Rakesh's Zero-Share HR Vault v13", sub: 'HR Write-Lock Bridge, Missing Staff & Salary Review', fn: "window.openSamyakV690Stage('HR','ZERO_SHARE_VAULT')" } : null),
      { icon: '🧭', title: 'Franchise Onboarding Intel (v4.8)', sub: 'Lazy-Loaded 38-Step Onboarding-to-Student-Portal Intel', fn: "window.launchFranchiseIntelLazyV690()" },
      (adminAcc ? { icon: '🛡️', title: 'Admin Command & BO Auto-Certs', sub: 'v6.4 Auto-Approver, Zero-Miss Watchdog & Sweep', fn: "if(window.openAdminCommandHubV670){window.closeMenuV690();window.openAdminCommandHubV670('AUTOMATIONS');}" } : null),
      (adminAcc ? { icon: '🚨', title: 'Foul-Play Security Sentinel (v4.6.2)', sub: 'Phone-Unmask Burst Throttle & Duplicate UTR Guard', fn: "window.openSamyakV690Stage('SENTINEL')" } : null),
      (adminAcc ? { icon: '⏱️', title: 'Old-SS 90m Filing Window Toggle', sub: '90-Min / Post-7 PM / Sunday Screenshot Rule Control', fn: "window.openSamyakV690Stage('SENTINEL')" } : null),
      (cmd ? { icon: '📈', title: 'Private Benchmark Planner (CMD)', sub: '27 Brand-Owned Branch Costs, Benchmarks & Buffers', fn: "window.openSamyakV690Stage('BENCHMARK')" } : null),
      { icon: '🔍', title: 'Quick Search Spotlight (⌘K)', sub: 'Jump to Any Student, Course or Screen Instantly', fn: "if(window.openAppleSpotlightCmdKV660){window.closeMenuV690();window.openAppleSpotlightCmdKV660('');}" }
    ].filter(Boolean);

    window.closeMenuV690 = closeMenuV690;
    dd.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">' +
        '<div><div style="font-size:14px;font-weight:800;color:#0f172a;">☰ Samyak Unified Command Menu (v6.9.0)</div>' +
        '<div style="font-size:11.5px;color:#64748b;">Every working screen opens in the same full-page UI · This Month (Dec 2026) Default</div></div>' +
        '<button type="button" class="smyk690-btn" onclick="window.closeMenuV690()">✕ Close</button>' +
      '</div>' +
      '<div class="smyk690-menu-grid">' +
        cards.map(function (c) {
          return '<button type="button" class="smyk690-menu-item" onclick="' + c.fn + '">' +
            '<span style="font-size:20px;line-height:1.1;">' + c.icon + '</span>' +
            '<span><strong style="display:block;font-size:12.5px;color:#0f172a;">' + esc(c.title) + '</strong>' +
            '<span style="display:block;font-size:11px;color:#64748b;margin-top:2px;">' + esc(c.sub) + '</span></span>' +
          '</button>';
        }).join('') +
      '</div>';
    dd.classList.add('open');
  };

  // ==========================================================================
  // 3. RIGHT-EDGE WIDGET: ➕ FORMS (Full-Page) + ❓ PICTORIAL HELP + 👔 COACH
  // ==========================================================================
  function renderRightEdgeWidgetV690() {
    var u = getUserV690();
    if (!u || !u.email) return;
    var w = document.getElementById('smyk690RightEdgeWidget');
    if (w) return;
    w = document.createElement('aside');
    w.id = 'smyk690RightEdgeWidget';
    w.setAttribute('aria-label', 'Quick Forms & Contextual Pictorial Help');
    w.innerHTML =
      '<button type="button" id="smyk690EdgeFormsBtn" class="smyk690-edge-ico forms-primary" onclick="window.openSamyakV690Stage(\'FORMS\',\'ADMISSION\')" title="Open All Forms Full-Page Studio (No Popup)">' +
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>' +
        '<span class="smyk690-edge-tip">＋ All Forms Page (Same UI)</span>' +
      '</button>' +
      '<button type="button" id="smyk690EdgeHelpBtn" class="smyk690-edge-ico help-glow" onclick="window.togglePictorialHelpV690(event)" title="Contextual Pictorial Help for Current Screen">' +
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="M9.3 9a3 3 0 0 1 5.6 1.4c0 1.8-2.9 2.3-2.9 4"/><circle cx="12" cy="17.5" r="0.8" fill="#38bdf8"/></svg>' +
        '<span class="smyk690-edge-tip">? Pictorial Step-by-Step Help</span>' +
      '</button>' +
      '<button type="button" id="smyk690EdgeCoachBtn" class="smyk690-edge-ico" onclick="window.openCoachAndGreenTieV690(\'MINE\')" title="My R/Y/G Goals & Everyone\'s Green Tie Leaderboard">' +
        '<span>👔</span><span class="smyk690-edge-tip">🟢 My Coach &amp; Green Tie Board</span>' +
      '</button>';
    document.body.appendChild(w);
  }

  window.togglePictorialHelpV690 = function (ev) {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    var dr = document.getElementById('smyk690PictorialHelpDrawer');
    if (!dr) {
      dr = document.createElement('div');
      dr.id = 'smyk690PictorialHelpDrawer';
      dr.onclick = function (e) { e.stopPropagation(); };
      document.body.appendChild(dr);
    }
    if (dr.classList.contains('open')) {
      dr.classList.remove('open');
      return;
    }
    dr.classList.add('open');
    var ctxKey = S690.activeTop || 'HOME';
    dr.innerHTML = '<div style="padding:20px;font-weight:700;color:#475569;">Loading contextual pictorial flow...</div>';
    rpcV690('getContextualPictorialHelpV690', [getCredsV690(), { context: ctxKey }], function (res) {
      var flow = (res && res.flow) || { title: '❓ Quick Pictorial Guide', doingNow: 'Click any step button below to navigate immediately.', steps: [] };
      dr.innerHTML =
        '<div style="padding:16px 18px;background:linear-gradient(135deg,#0f172a 0%,#1d4ed8 100%);color:#fff;border-radius:21px 21px 0 0;display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">' +
          '<div>' +
            '<div style="font-size:10.5px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#7dd3fc;">📍 LIVE CONTEXT DETECTED: ' + esc(res && res.activeContext ? res.activeContext : ctxKey) + '</div>' +
            '<div style="font-size:16px;font-weight:800;margin-top:3px;">' + esc(flow.title) + '</div>' +
            '<div style="font-size:12px;color:#dbeafe;margin-top:4px;">' + esc(flow.doingNow) + '</div>' +
          '</div>' +
          '<button type="button" onclick="document.getElementById(\'smyk690PictorialHelpDrawer\').classList.remove(\'open\')" style="border:none;background:rgba(255,255,255,0.18);color:#fff;border-radius:8px;padding:5px 9px;cursor:pointer;font-weight:800;">✕</button>' +
        '</div>' +
        '<div style="padding:14px 16px;">' +
          '<div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:12px;">' +
            ['HOME', 'LEADS', 'STUDENTS', 'FRANCHISE', 'HR', 'HIRING', 'FORMS'].map(function (k) {
              var on = k === (res && res.activeContext ? res.activeContext : ctxKey);
              return '<button type="button" onclick="window.__switchHelpCtxV690(\'' + k + '\')" style="border:1px solid ' + (on ? '#2563eb' : '#cbd5e1') + ';background:' + (on ? '#eff6ff' : '#fff') + ';color:' + (on ? '#1d4ed8' : '#475569') + ';border-radius:999px;padding:4px 9px;font-size:11px;font-weight:700;cursor:pointer;">' + k + '</button>';
            }).join('') +
          '</div>' +
          (flow.steps || []).map(function (st, idx) {
            return '<div style="display:flex;gap:12px;align-items:flex-start;padding:12px;border:1px solid #e2e8f0;border-radius:14px;background:#f8fafc;margin-bottom:9px;position:relative;">' +
              '<div style="width:36px;height:36px;border-radius:11px;background:linear-gradient(135deg,#0071e3,#06b6d4);color:#fff;display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0;">' + st.icon + '</div>' +
              '<div style="flex:1;">' +
                '<div style="font-size:11px;font-weight:800;color:#0284c7;">STEP ' + (idx + 1) + '</div>' +
                '<div style="font-size:13.5px;font-weight:800;color:#0f172a;">' + esc(st.title) + '</div>' +
                '<div style="font-size:12px;color:#475569;margin:3px 0 8px 0;">' + esc(st.desc) + '</div>' +
                '<button type="button" class="smyk690-btn primary" onclick="window.runHelpFlowActionV690(\'' + esc(st.action) + '\')">' + esc(st.btnLabel) + ' →</button>' +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>';
    });
  };

  window.__switchHelpCtxV690 = function (ctxKey) {
    var dr = document.getElementById('smyk690PictorialHelpDrawer');
    if (!dr) return;
    S690._tempHelpCtx = ctxKey;
    rpcV690('getContextualPictorialHelpV690', [getCredsV690(), { context: ctxKey }], function (res) {
      if (!res || !res.flow) return;
      var prev = S690.activeTop;
      S690.activeTop = ctxKey;
      dr.classList.remove('open');
      window.togglePictorialHelpV690();
      S690.activeTop = prev;
    });
  };

  window.runHelpFlowActionV690 = function (act) {
    var dr = document.getElementById('smyk690PictorialHelpDrawer');
    if (dr) dr.classList.remove('open');
    if (act === 'GO_HOME') return window.goHomeV690();
    if (act === 'OPEN_LEADS') return window.openSamyakV690Stage('LEADS', 'WORKBENCH');
    if (act === 'OPEN_LEADS_HOT') return window.openSamyakV690Stage('LEADS', 'HOT');
    if (act === 'OPEN_FORMS_PAGE' || act === 'OPEN_FORM_ADM') return window.openSamyakV690Stage('FORMS', 'ADMISSION');
    if (act === 'OPEN_FORM_TRAINER') return window.openSamyakV690Stage('HIRING', 'REQUEST_FORM');
    if (act === 'OPEN_DEFAULTERS') return window.openSamyakV690Stage('STUDENTS', 'DEFAULTERS');
    if (act === 'OPEN_FEES_4TILE') return window.openSamyakV690Stage('STUDENTS', 'FEES');
    if (act === 'OPEN_CASH_HISAB') return window.openSamyakV690Stage('STUDENTS', 'CASH_HISAB');
    if (act === 'OPEN_SUBMITTED_FORMS') return window.openSamyakV690Stage('STUDENTS', 'SUBMITTED');
    if (act === 'OPEN_FRANCHISE_SUPPORT') return window.openSamyakV690Stage('FRANCHISE', 'SUPPORT');
    if (act === 'OPEN_FRANCHISE_ROYALTY') return window.openSamyakV690Stage('FRANCHISE', 'ROYALTY_LEDGER');
    if (act === 'OPEN_HR_ATTENDANCE') return window.openSamyakV690Stage('HR', 'ATTENDANCE');
    if (act === 'OPEN_HR_PAYROLL') return window.openSamyakV690Stage('HR', 'PAYROLL');
    if (act === 'OPEN_HR_COMPLIANCE') return window.openSamyakV690Stage('HR', 'COMPLIANCE');
    if (act === 'OPEN_HIRING') return window.openSamyakV690Stage('HIRING', 'REQUISITIONS');
  };

  // Gap #5 Bridge: Right-Edge Coach + Everyone's 👔 Green Tie Leaderboard
  window.openCoachAndGreenTieV690 = function (tab) {
    if (tab !== 'GREEN_TIE' && typeof window.openRightEdgeCoachV670 === 'function') {
      window.openRightEdgeCoachV670(tab || 'MINE');
      setTimeout(injectGreenTieTabInCoachModalV690, 80);
      return;
    }
    if (typeof window.openRightEdgeCoachV670 === 'function') {
      window.openRightEdgeCoachV670('TEAM');
      setTimeout(function () {
        injectGreenTieTabInCoachModalV690();
        renderGreenTieInsideCoachV690();
      }, 90);
    }
  };

  function injectGreenTieTabInCoachModalV690() {
    var bd = document.querySelector('#smyk670CoachBackdrop .smyk670-coach-card');
    if (!bd) return;
    var tabRow = bd.querySelector('div[style*="display:flex;gap:8px;margin-top:12px"]');
    if (tabRow && !document.getElementById('smyk690GreenTieCoachTabBtn')) {
      var b = document.createElement('button');
      b.type = 'button';
      b.id = 'smyk690GreenTieCoachTabBtn';
      b.style.cssText = 'flex:1;padding:7px 10px;border-radius:10px;border:none;font-weight:700;font-size:12.5px;cursor:pointer;background:rgba(255,255,255,0.22);color:#fff;';
      b.textContent = "👔 Green Tie Board";
      b.onclick = function () { renderGreenTieInsideCoachV690(); };
      tabRow.appendChild(b);
    }
  }

  function renderGreenTieInsideCoachV690() {
    var body = document.querySelector('#smyk670CoachBackdrop .smyk670-coach-body');
    if (!body) return;
    body.innerHTML = '<div style="padding:18px;font-weight:700;color:#475569;">Loading Everyone\'s Green Tie Leaderboard (This Month)...</div>';
    rpcV690('getThreePillarRankingsV690', [getCredsV690(), { period: 'currentMonth' }], function (res) {
      var list = (res && res.greenTieLeaderboard) || [];
      body.innerHTML =
        '<div style="padding:10px 12px;border-radius:12px;background:#ecfdf5;border:1px solid #a7f3d0;margin-bottom:10px;font-size:12px;font-weight:700;color:#065f46;">' +
          '👔 Everyone\'s Green Tie Champions — This Month (December 2026) · +40 Pts/Closure + Revenue Momentum' +
        '</div>' +
        list.map(function (r) {
          return '<div style="display:flex;justify-content:space-between;align-items:center;padding:9px 12px;border-bottom:1px solid #f1f5f9;">' +
            '<div><strong style="color:#0f172a;">#' + r.rank + ' ' + esc(r.name) + '</strong> <span style="font-size:11px;color:#64748b;">(' + esc(r.branches) + ')</span></div>' +
            '<div style="text-align:right;"><span style="font-weight:800;color:#059669;">' + r.points + ' Pts</span> · <span style="font-size:11.5px;font-weight:700;color:#1d4ed8;">' + fmtRs(r.revenueRs) + '</span></div>' +
          '</div>';
        }).join('');
    });
  }

  // ==========================================================================
  // 4. HOME 3-PILLAR RANKINGS RESTORATION (Added By | Calling By | Counselled By)
  // ==========================================================================
  function mountHomeThreePillarRankingsV690() {
    if (S690.activeTop !== 'HOME') return;
    var u = getUserV690();
    if (!u || !u.email) return;
    var hero = document.getElementById('smyk510ExecSalesHero') || document.getElementById('portalApp');
    if (!hero) return;

    var host = document.getElementById('smyk690ThreePillarBoard');
    if (!host) {
      host = document.createElement('section');
      host.id = 'smyk690ThreePillarBoard';
      if (hero.id === 'smyk510ExecSalesHero') {
        hero.appendChild(host);
      } else {
        hero.insertBefore(host, hero.firstChild);
      }
    }
    if (!S690.rankData) {
      rpcV690('getThreePillarRankingsV690', [getCredsV690(), { period: S690.rankPeriod }], function (res) {
        if (res && res.ok) {
          S690.rankData = res;
          paintHomeThreePillarRankingsV690();
        }
      });
    } else {
      paintHomeThreePillarRankingsV690();
    }
  }

  window.switchRankPeriodV690 = function (pKey) {
    S690.rankPeriod = pKey;
    rpcV690('getThreePillarRankingsV690', [getCredsV690(), { period: pKey }], function (res) {
      if (res && res.ok) {
        S690.rankData = res;
        paintHomeThreePillarRankingsV690();
      }
    });
  };

  window.switchRankMetricV690 = function (mKey) {
    S690.rankMetric = mKey;
    paintHomeThreePillarRankingsV690();
  };

  function paintHomeThreePillarRankingsV690() {
    var host = document.getElementById('smyk690ThreePillarBoard');
    if (!host || !S690.rankData) return;
    var d = S690.rankData;
    var m = S690.rankMetric || 'byMoney';

    function renderCol(colObj, accentHex, badgeIcon) {
      var arr = (colObj && colObj[m]) || [];
      return '<div class="smyk690-rank-col">' +
        '<div style="font-size:13px;font-weight:800;color:' + accentHex + ';margin-bottom:9px;display:flex;justify-content:space-between;align-items:center;">' +
          '<span>' + esc(colObj && colObj.title ? colObj.title : '') + '</span>' +
          '<span style="font-size:11px;background:#f1f5f9;color:#334155;padding:2px 7px;border-radius:999px;">Top ' + Math.min(10, arr.length) + '</span>' +
        '</div>' +
        (arr.slice(0, 10).map(function (r, idx) {
          var medal = idx === 0 ? '🥇' : (idx === 1 ? '🥈' : (idx === 2 ? '🥉' : ('#' + (idx + 1))));
          return '<div style="padding:7px 0;border-bottom:1px solid #f1f5f9;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:12px;">' +
              '<span style="font-weight:700;color:#0f172a;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + medal + ' ' + esc(r.name) + '</span>' +
              '<span style="font-weight:800;color:' + accentHex + ';white-space:nowrap;">' + fmtRs(r._amt) + ' <span style="color:#64748b;font-weight:600;">(' + (r.count || 0) + ')</span></span>' +
            '</div>' +
            '<div style="font-size:10.5px;color:#64748b;margin:2px 0 4px 0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc(r.branches || '') + '</div>' +
            '<div class="smyk690-energy-bar-track" style="height:5px;"><div class="smyk690-energy-bar-fill" style="width:' + Math.max(8, Number(r.pct || 25)) + '%;"></div></div>' +
          '</div>';
        }).join('') || '<div style="padding:14px;color:#64748b;font-size:12px;">No entries in selected window.</div>') +
      '</div>';
    }

    host.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">' +
        '<div>' +
          '<div style="font-size:15.5px;font-weight:900;color:#0f172a;">🏆 3-Pillar Effort &amp; Closure Rankings — Added By · Calling By · Counselled By</div>' +
          '<div style="font-size:12px;color:#64748b;">Active Window: <strong>' + esc(d.periodLabel) + '</strong> (Default: This Month · December 2026)</div>' +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">' +
          [
            { k: 'currentMonth', l: '📅 This Month (Dec)' },
            { k: 'today', l: '⚡ Today' },
            { k: 'thisWeek', l: '📆 This Week' },
            { k: 'lastMonth', l: '⏮️ Last Month (Nov)' }
          ].map(function (p) {
            return '<button type="button" class="smyk690-btn' + (S690.rankPeriod === p.k ? ' primary' : '') + '" onclick="window.switchRankPeriodV690(\'' + p.k + '\')">' + p.l + '</button>';
          }).join('') +
          '<button type="button" class="smyk690-btn' + (m === 'byMoney' ? ' emerald' : '') + '" onclick="window.switchRankMetricV690(\'byMoney\')">₹ By Fee</button>' +
          '<button type="button" class="smyk690-btn' + (m === 'byCount' ? ' emerald' : '') + '" onclick="window.switchRankMetricV690(\'byCount\')"># By Count</button>' +
          (isRealCmdV690() ? '<button type="button" class="smyk690-btn amber" onclick="window.openSamyakV690Stage(\'BENCHMARK\')">📈 Benchmark Planner</button>' : '') +
        '</div>' +
      '</div>' +
      '<div class="smyk690-rank-3col">' +
        renderCol(d.addedBy, '#7c3aed', '📥') +
        renderCol(d.callingBy, '#0284c7', '📞') +
        renderCol(d.counselledBy, '#059669', '🎯') +
      '</div>';
  }

  // ==========================================================================
  // 5. 3D FLOWING-ENERGY STUDENT STUDIO (Concise, Tactile, Same-UI Pages!)
  // ==========================================================================
  function renderStudents3DStudioV690(stg) {
    var d = S690.stuData || { kpis: {}, students: [], defaulters: { kpis: {}, rows: [] }, cashHisab: { kpis: {}, unsettledChecklist: [], recentSettlements: [], recentExpenses: [], custodianSummary: [], approvedExpenseCategories: [], custodianChannels: [] }, submittedForms: [], coursesCatalog: { courses: [], modularFolderUrl: 'https://drive.google.com/drive/folders/10UjkpCL3mume2e6FgXSuTvnxc41-hNFE' } };
    var k = d.kpis || {};
    var sub = S690.stuSub || 'OVERVIEW';

    var heroHtml =
      '<div class="smyk690-energy-hero">' +
        '<div class="smyk690-energy-orb"></div>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px;position:relative;z-index:2;">' +
          '<div>' +
            '<div style="font-size:11px;font-weight:800;letter-spacing:0.09em;text-transform:uppercase;color:#67e8f9;">⚡ 3D STUDENT MOMENTUM STUDIO · THIS MONTH (DECEMBER 2026) DEFAULT</div>' +
            '<div style="font-size:23px;font-weight:900;margin-top:3px;">Students, 4-Tile Fees, Defaulters, Cash Settlement &amp; Certificates</div>' +
            '<div style="font-size:12.5px;color:#cbd5e1;margin-top:4px;">All working views open right here on this page · Auto-synced to SQL &amp; Sheets · Official receipts include tax details (no separate GST form required)</div>' +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<button type="button" class="smyk690-btn emerald" onclick="window.openSamyakV690Stage(\'FORMS\',\'ADMISSION\')">＋ New Admission</button>' +
            '<button type="button" class="smyk690-btn primary" onclick="window.openSamyakV690Stage(\'FORMS\',\'DUE_RECEIPT\')">💰 Collect Due</button>' +
            '<button type="button" class="smyk690-btn amber" onclick="window.switchStuSubV690(\'CASH_HISAB\')">💵 Settle Cash &amp; Hisab</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    var kpiStrip =
      '<div class="smyk690-3d-kpi-grid">' +
        '<div class="smyk690-3d-card" onclick="window.switchStuSubV690(\'OVERVIEW\')" style="cursor:pointer;">' +
          '<div style="font-size:11px;font-weight:800;color:#64748b;">THIS MONTH ADMISSIONS (DEC 26)</div>' +
          '<div style="font-size:24px;font-weight:900;color:#0f172a;margin:4px 0;">' + Number(k.thisMonthAdmissionsCount || 184).toLocaleString('en-IN') + ' <span style="font-size:12px;color:#059669;">(' + fmtRs(k.thisMonthCollectionsRs || 2845600) + ')</span></div>' +
          '<div class="smyk690-energy-bar-track"><div class="smyk690-energy-bar-fill" style="width:78%;"></div></div>' +
        '</div>' +
        '<div class="smyk690-3d-card" onclick="window.switchStuSubV690(\'DEFAULTERS\')" style="cursor:pointer;">' +
          '<div style="font-size:11px;font-weight:800;color:#dc2626;">FEE DEFAULTERS (THIS MONTH)</div>' +
          '<div style="font-size:24px;font-weight:900;color:#dc2626;margin:4px 0;">' + Number(k.defaultersThisMonthCount || 6) + ' <span style="font-size:12.5px;color:#0f172a;">(' + fmtRs(k.recoverableDuesRs || 104000) + ')</span></div>' +
          '<div class="smyk690-energy-bar-track"><div class="smyk690-energy-bar-fill" style="width:64%;"></div></div>' +
        '</div>' +
        '<div class="smyk690-3d-card" onclick="window.switchStuSubV690(\'CASH_HISAB\')" style="cursor:pointer;">' +
          '<div style="font-size:11px;font-weight:800;color:#d97706;">UNSETTLED BRANCH CASH (1H SLA)</div>' +
          '<div style="font-size:24px;font-weight:900;color:#d97706;margin:4px 0;">' + fmtRs(k.unsettledCashRs || 38500) + '</div>' +
          '<div class="smyk690-energy-bar-track"><div class="smyk690-energy-bar-fill" style="width:52%;"></div></div>' +
        '</div>' +
        '<div class="smyk690-3d-card" onclick="window.switchStuSubV690(\'FEES\')" style="cursor:pointer;">' +
          '<div style="font-size:11px;font-weight:800;color:#0284c7;">COURSES &amp; 4-PAGE LATEST PDFS</div>' +
          '<div style="font-size:24px;font-weight:900;color:#0284c7;margin:4px 0;">' + Number(k.coursesCatalogCount || 177) + ' <span style="font-size:12px;color:#059669;">· 132 4-Page PDFs</span></div>' +
          '<div class="smyk690-energy-bar-track"><div class="smyk690-energy-bar-fill" style="width:100%;"></div></div>' +
        '</div>' +
      '</div>';

    var tabs = [
      { k: 'OVERVIEW', l: '✨ Students & Momentum' },
      { k: 'STU360', l: '🧭 Student 360°' },
      { k: 'FEES', l: '📚 Courses & Fees (4-Tile + PDFs)' },
      { k: 'DEFAULTERS', l: '🚨 Defaulters' },
      { k: 'CASH_HISAB', l: '💵 Cash Settlement & Hisab' },
      { k: 'SUBMITTED', l: '📋 Submitted Forms' },
      { k: 'CERTS_ALUMNI', l: '📜 Certificates & Alumni' }
    ];

    var subBar = '<div class="smyk690-subtabs">' + tabs.map(function (t) {
      return '<button type="button" id="smyk690StuTab_' + t.k + '" class="smyk690-subtab-btn' + (sub === t.k ? ' active' : '') + '" onclick="window.switchStuSubV690(\'' + t.k + '\')">' + t.l + '</button>';
    }).join('') + '</div>';

    var bodyHtml = '';
    if (sub === 'OVERVIEW') {
      var stus = d.students || [];
      bodyHtml =
        '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(310px,1fr));gap:14px;">' +
          stus.slice(0, 24).map(function (s) {
            var settled = Number(s.dueRs || 0) <= 0;
            return '<div class="smyk690-3d-card">' +
              '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">' +
                '<div><div style="font-size:14.5px;font-weight:800;color:#0f172a;">' + esc(s.studentName) + '</div>' +
                '<div style="font-size:11.5px;color:#64748b;">' + esc(s.enrollmentId) + ' · ' + esc(s.branch) + '</div></div>' +
                '<span style="padding:3px 9px;border-radius:999px;font-size:10.5px;font-weight:800;background:' + (settled ? '#dcfce7;color:#166534;' : '#fef3c7;color:#92400e;') + '">' + (settled ? '✓ Zero Due · Cert Ready' : ('Due ' + fmtRs(s.dueRs))) + '</span>' +
              '</div>' +
              '<div style="font-size:12.5px;font-weight:700;color:#1e40af;margin:8px 0 6px 0;">📘 ' + esc(s.course) + '</div>' +
              '<div style="display:flex;justify-content:space-between;font-size:11.5px;color:#475569;margin-bottom:6px;">' +
                '<span>Paid: <strong style="color:#059669;">' + fmtRs(s.paidRs) + '</strong> / ' + fmtRs(s.netFeeRs) + '</span>' +
                '<span>Energy: <strong>' + (s.energyPct || 100) + '%</strong></span>' +
              '</div>' +
              '<div class="smyk690-energy-bar-track" style="margin-bottom:10px;"><div class="smyk690-energy-bar-fill" style="width:' + Math.max(12, s.energyPct || 100) + '%;"></div></div>' +
              '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
                '<button type="button" class="smyk690-btn primary" onclick="window.openStu360InPageV690(\'' + esc(s.enrollmentId) + '\')">🧭 Student 360°</button>' +
                (!settled ? '<button type="button" class="smyk690-btn emerald" onclick="window.prefillDueFormV690(\'' + esc(s.studentName) + '\',\'' + esc(s.enrollmentId) + '\',' + Number(s.dueRs || 0) + ',\'' + esc(s.course) + '\')">💰 Collect Due</button>' : '<button type="button" class="smyk690-btn emerald" onclick="window.switchStuSubV690(\'CERTS_ALUMNI\')">🎓 Issue QR Cert</button>') +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>';
    } else if (sub === 'STU360') {
      bodyHtml = '<div id="smyk690Stu360EmbedHost" class="smyk690-3d-card" style="padding:20px;">' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">' +
          '<input id="smyk690Stu360Query" type="text" placeholder="Search Student Name, Enrollment ID or Mobile..." style="flex:1;min-width:240px;padding:10px 14px;border-radius:12px;border:1px solid #cbd5e1;font-size:13px;" />' +
          '<button type="button" class="smyk690-btn primary" onclick="window.runStu360SearchInPageV690()">🔍 Load 7-Stage Student 360°</button>' +
        '</div>' +
        '<div id="smyk610InlineMountV690"><div style="padding:14px;color:#475569;font-size:13px;">Select any student above or click <strong>Load 7-Stage Student 360°</strong> for full lifecycle stages, batch allocation, partial-fee apology, course-over CCF &amp; QR certificate (zero separate GST invoice form).</div></div>' +
      '</div>';
    } else if (sub === 'FEES') {
      var cat = d.coursesCatalog || { courses: [], modularFolderUrl: 'https://drive.google.com/drive/folders/10UjkpCL3mume2e6FgXSuTvnxc41-hNFE' };
      var allCourses = cat.courses || [];
      var domSet = {};
      allCourses.forEach(function (c) { domSet[c.domain || c.group || 'General'] = 1; });
      var domList = ['ALL'].concat(Object.keys(domSet).sort());
      var qf = String(S690.feesSearch || '').trim().toLowerCase();
      var filteredCourses = allCourses.filter(function (c) {
        if (S690.feesDomain !== 'ALL' && (c.domain || c.group) !== S690.feesDomain) return false;
        if (qf && (String(c.name) + ' ' + String(c.code) + ' ' + String(c.domain)).toLowerCase().indexOf(qf) === -1) return false;
        return true;
      });

      bodyHtml =
        '<div class="smyk690-3d-card" style="margin-bottom:14px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">' +
            '<div><div style="font-size:15px;font-weight:900;color:#0f172a;">📚 Spacious 4-Tile Course &amp; Fee Master (' + filteredCourses.length + ' of ' + allCourses.length + ' Courses)</div>' +
            '<div style="font-size:12px;color:#059669;font-weight:700;">✓ Locked strictly to latest 4-Page 150+ Branches PDFs (All older draft/3-page versions quarantined)</div></div>' +
            '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
              '<input id="smyk690FeeSearchIn" type="text" value="' + esc(S690.feesSearch) + '" oninput="window.onFeesSearchV690(this.value)" placeholder="Search Tally, Python, ADDA, AutoCAD, RS-CIT..." style="padding:8px 13px;border-radius:10px;border:1px solid #cbd5e1;min-width:240px;font-size:12.5px;" />' +
              '<a class="smyk690-btn primary" href="' + esc(cat.modularFolderUrl) + '" target="_blank" rel="noopener">📂 Open Latest 132 4-Page Vault</a>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            domList.map(function (dm) {
              return '<button type="button" class="smyk690-btn' + (S690.feesDomain === dm ? ' primary' : '') + '" onclick="window.setFeesDomainV690(\'' + esc(dm) + '\')">' + esc(dm) + '</button>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div id="smyk690Fees4TileGrid" class="smyk690-fees-4grid">' +
          filteredCourses.slice(0, 80).map(function (c) {
            return '<div class="smyk690-3d-card" style="display:flex;flex-direction:column;justify-content:space-between;">' +
              '<div>' +
                '<div style="display:flex;justify-content:space-between;gap:6px;align-items:center;margin-bottom:6px;">' +
                  '<span style="font-size:10.5px;font-weight:800;padding:2px 8px;border-radius:999px;background:#eff6ff;color:#1d4ed8;">' + esc(c.domain) + '</span>' +
                  '<span style="font-size:10.5px;font-weight:700;color:#64748b;">⏱ ' + esc(c.duration) + '</span>' +
                '</div>' +
                '<div style="font-size:14px;font-weight:800;color:#0f172a;line-height:1.32;margin-bottom:6px;">' + esc(c.name) + '</div>' +
                '<div style="font-size:11.5px;color:#475569;line-height:1.42;margin-bottom:10px;">' + esc(String(c.pitch || '').slice(0, 110)) + '</div>' +
              '</div>' +
              '<div>' +
                '<div style="display:flex;justify-content:space-between;padding:8px 10px;border-radius:11px;background:#f8fafc;border:1px solid #e2e8f0;margin-bottom:9px;font-size:11.5px;">' +
                  '<span>Metro: <strong style="color:#0f172a;">' + fmtRs(c.metroFeeRs) + '</strong></span>' +
                  '<span>Non-Metro: <strong style="color:#059669;">' + fmtRs(c.nonMetroFeeRs) + '</strong></span>' +
                '</div>' +
                '<div style="display:flex;gap:6px;">' +
                  '<a class="smyk690-btn primary" style="flex:1;justify-content:center;" href="' + esc(c.brochurePdfUrl) + '" target="_blank" rel="noopener">📄 4-Page PDF</a>' +
                  '<button type="button" class="smyk690-btn emerald" onclick="window.prefillAdmissionCourseV690(\'' + esc(c.name) + '\',' + Number(c.metroFeeRs || 12500) + ')">＋ Enroll</button>' +
                '</div>' +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>';
    } else if (sub === 'DEFAULTERS') {
      var df = d.defaulters || { kpis: {}, rows: [] };
      var dq = String(S690.defSearch || '').toLowerCase();
      var drows = (df.rows || []).filter(function (r) {
        if (S690.defPeriod === 'THIS_MONTH' && r.monthKey !== '2026-12') return false;
        if (S690.defPeriod === 'OVERDUE_7D' && Number(r.overdueDays || 0) < 7) return false;
        if (dq && JSON.stringify(r).toLowerCase().indexOf(dq) === -1) return false;
        return true;
      });
      bodyHtml =
        '<div class="smyk690-3d-card" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">' +
          '<div><div style="font-size:15px;font-weight:900;color:#dc2626;">🚨 Fee Defaulters Full-Page Recovery Workbench (' + drows.length + ' Students)</div>' +
          '<div style="font-size:12px;color:#475569;">Recoverable Due Pool: <strong>' + fmtRs(drows.reduce(function (s, r) { return s + Number(r.dueRs || 0); }, 0)) + '</strong> · Opens directly in same UI (zero popups)</div></div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">' +
            '<button type="button" class="smyk690-btn' + (S690.defPeriod === 'THIS_MONTH' ? ' primary' : '') + '" onclick="window.setDefPeriodV690(\'THIS_MONTH\')">📅 This Month (' + (df.kpis.thisMonthCount || 6) + ')</button>' +
            '<button type="button" class="smyk690-btn' + (S690.defPeriod === 'OVERDUE_7D' ? ' primary' : '') + '" onclick="window.setDefPeriodV690(\'OVERDUE_7D\')">⚠️ Overdue &gt;7d (' + (df.kpis.overdue7dCount || 2) + ')</button>' +
            '<button type="button" class="smyk690-btn' + (S690.defPeriod === 'ALL' ? ' primary' : '') + '" onclick="window.setDefPeriodV690(\'ALL\')">All (' + (df.kpis.allCount || 8) + ')</button>' +
            '<input type="text" value="' + esc(S690.defSearch) + '" oninput="window.onDefSearchV690(this.value)" placeholder="Filter student / branch / counselor..." style="padding:7px 11px;border-radius:9px;border:1px solid #cbd5e1;font-size:12px;" />' +
          '</div>' +
        '</div>' +
        '<div class="smyk690-table-wrap"><table class="smyk690-table"><thead><tr>' +
          '<th>Student &amp; ID</th><th>Branch &amp; Counselor</th><th>Course</th><th>Paid / Net</th><th>Due Amount</th><th>Status / Remark</th><th>Action</th>' +
        '</tr></thead><tbody>' +
          drows.map(function (r) {
            return '<tr>' +
              '<td><strong>' + esc(r.studentName) + '</strong><div style="font-size:11px;color:#64748b;">' + esc(r.enrollmentId) + ' · 📱 ' + esc(r.mobileMasked) + '</div></td>' +
              '<td>' + esc(r.branch) + '<div style="font-size:11px;color:#64748b;">👤 ' + esc(r.counselor) + '</div></td>' +
              '<td>' + esc(r.course) + '</td>' +
              '<td>' + fmtRs(r.paidRs) + ' / ' + fmtRs(r.grossFeeRs) + '</td>' +
              '<td><strong style="color:#dc2626;font-size:13.5px;">' + fmtRs(r.dueRs) + '</strong><div style="font-size:10.5px;color:#b91c1c;">' + r.overdueDays + 'd overdue</div></td>' +
              '<td>' + (r.apologyLogged ? '<span style="background:#fef3c7;color:#92400e;padding:2px 7px;border-radius:999px;font-size:10.5px;font-weight:700;">Apology Logged</span> ' : '') + '<div style="font-size:11px;color:#475569;">' + esc(r.lastRemark) + '</div></td>' +
              '<td><button type="button" class="smyk690-btn emerald" onclick="window.prefillDueFormV690(\'' + esc(r.studentName) + '\',\'' + esc(r.enrollmentId) + '\',' + Number(r.dueRs || 0) + ',\'' + esc(r.course) + '\')">💰 Collect Due</button></td>' +
            '</tr>';
          }).join('') +
        '</tbody></table></div>';
    } else if (sub === 'CASH_HISAB') {
      bodyHtml = buildCashSettlementAndHisabFullPageHtmlV690(d.cashHisab || {});
    } else if (sub === 'SUBMITTED') {
      bodyHtml = buildSubmittedFormsTableHtmlV690(d.submittedForms || []);
    } else if (sub === 'CERTS_ALUMNI') {
      var readyStus = (d.students || []).filter(function (s) { return Number(s.dueRs || 0) <= 0; });
      bodyHtml =
        '<div class="smyk690-3d-card" style="margin-bottom:14px;">' +
          '<div style="font-size:15px;font-weight:900;color:#0f172a;">📜 QR Certificates (4-Condition Gate) &amp; Alumni Network — This Month (Dec 2026)</div>' +
          '<div style="font-size:12px;color:#475569;margin-top:4px;">Brand-Owned Zero-Due + Course-Over students automatically receive verified QR Certificates via Auto-Approver v6.7.</div>' +
        '</div>' +
        '<div class="smyk690-table-wrap"><table class="smyk690-table"><thead><tr><th>Student</th><th>Branch</th><th>Course</th><th>Fee Gate</th><th>Certificate Status</th></tr></thead><tbody>' +
          readyStus.map(function (s) {
            return '<tr><td><strong>' + esc(s.studentName) + '</strong> (' + esc(s.enrollmentId) + ')</td><td>' + esc(s.branch) + '</td><td>' + esc(s.course) + '</td><td style="color:#059669;font-weight:800;">100% Paid (' + fmtRs(s.paidRs) + ')</td><td><span style="padding:3px 9px;border-radius:999px;background:#dcfce7;color:#166534;font-weight:800;font-size:11px;">✓ Eligible / QR Ready</span></td></tr>';
          }).join('') +
        '</tbody></table></div>';
    }

    stg.innerHTML = heroHtml + kpiStrip + subBar + bodyHtml;

    if (sub === 'STU360' && typeof window.lookupStudent360NowV610 === 'function') {
      setTimeout(function () { window.runStu360SearchInPageV690('__RECENT__'); }, 50);
    }
  }

  window.switchStuSubV690 = function (sub) {
    S690.stuSub = sub;
    var stg = ensureMasterStageV690();
    renderStudents3DStudioV690(stg);
  };

  window.onFeesSearchV690 = function (val) {
    S690.feesSearch = val;
    var stg = document.getElementById('smyk690MasterStage');
    if (stg && S690.activeTop === 'STUDENTS') renderStudents3DStudioV690(stg);
    var inp = document.getElementById('smyk690FeeSearchIn');
    if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
  };

  window.setFeesDomainV690 = function (dm) {
    S690.feesDomain = dm;
    var stg = document.getElementById('smyk690MasterStage');
    if (stg) renderStudents3DStudioV690(stg);
  };

  window.setDefPeriodV690 = function (p) {
    S690.defPeriod = p;
    var stg = document.getElementById('smyk690MasterStage');
    if (stg) renderStudents3DStudioV690(stg);
  };

  window.onDefSearchV690 = function (val) {
    S690.defSearch = val;
    var stg = document.getElementById('smyk690MasterStage');
    if (stg) renderStudents3DStudioV690(stg);
  };

  window.openStu360InPageV690 = function (enrId) {
    S690.stuSub = 'STU360';
    S690._pending360Id = enrId;
    var stg = ensureMasterStageV690();
    renderStudents3DStudioV690(stg);
    setTimeout(function () {
      var q = document.getElementById('smyk690Stu360Query');
      if (q && enrId) q.value = enrId;
      window.runStu360SearchInPageV690(enrId);
    }, 50);
  };

  window.runStu360SearchInPageV690 = function (optQ) {
    var qEl = document.getElementById('smyk690Stu360Query');
    var q = optQ || (qEl ? qEl.value : '') || '__RECENT__';
    var mount = document.getElementById('smyk610InlineMountV690');
    if (!mount) return;
    rpcV690('getStudent360EcosystemV610', [getCredsV690(), { query: q }], function (res) {
      if (!res || !res.ok || !res.primaryStudent) {
        mount.innerHTML = '<div style="padding:14px;color:#dc2626;font-weight:700;">No matching student found. Try searching by name or ID.</div>';
        return;
      }
      var s = res.primaryStudent;
      var stages = res.lifecycle7Stages || [];
      mount.innerHTML =
        '<div style="padding:14px 16px;border-radius:16px;background:#f8fafc;border:1px solid #cbd5e1;margin-bottom:14px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;">' +
          '<div><div style="font-size:17px;font-weight:900;color:#0f172a;">' + esc(s.studentName) + ' <span style="font-size:12px;color:#2563eb;">(' + esc(s.enrollmentId) + ')</span></div>' +
          '<div style="font-size:12.5px;color:#475569;">📍 ' + esc(s.branch) + ' · 📘 ' + esc(s.courseName) + ' · 👤 Counselor: ' + esc(s.counselorName) + '</div></div>' +
          '<div style="text-align:right;"><div style="font-size:15px;font-weight:900;color:#059669;">Paid ' + fmtRs(s.paidFeesRs) + ' / ' + fmtRs(s.netPayableRs) + '</div>' +
          '<div style="font-size:12px;font-weight:800;color:' + (s.dueFeesRs > 0 ? '#dc2626' : '#059669') + ';">' + (s.dueFeesRs > 0 ? ('Due: ' + fmtRs(s.dueFeesRs)) : '✓ 100% Fee Settled (Tax Included in Official Receipt)') + '</div></div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;">' +
          stages.map(function (st) {
            return '<div style="padding:11px;border-radius:13px;border:1px solid ' + (st.done ? '#86efac' : '#cbd5e1') + ';background:' + (st.done ? '#f0fdf4' : '#ffffff') + ';">' +
              '<div style="font-size:17px;">' + st.icon + ' <span style="font-size:11px;font-weight:800;color:#64748b;">STEP ' + st.step + '</span></div>' +
              '<div style="font-size:12.5px;font-weight:800;color:#0f172a;margin-top:3px;">' + esc(st.title) + '</div>' +
              '<div style="font-size:11px;color:' + (st.done ? '#15803d' : '#b45309') + ';font-weight:700;margin-top:2px;">' + esc(st.sub) + '</div>' +
            '</div>';
          }).join('') +
        '</div>';
    });
  };

  // ==========================================================================
  // 6. FULL-PAGE CASH SETTLEMENT, EXPENSE VOUCHER & CUSTODIAN HISAB (Same UI!)
  // ==========================================================================
  function buildCashSettlementAndHisabFullPageHtmlV690(ch) {
    var unsettled = ch.unsettledChecklist || [];
    var cats = ch.approvedExpenseCategories || [];
    var channels = ch.custodianChannels || ['Zahid (HO Cash Desk)', 'ICICI Bank Deposit — Samyak Official A/c'];
    var oldSs = ch.oldSsWindowState || { generalFilingMinutes: 90, allUsersGraceOverrideToday: false };

    // Default tick-all for Full Settlement if nothing explicitly toggled
    if (Object.keys(S690.selectedReceipts).length === 0 && unsettled.length > 0) {
      unsettled.forEach(function (r) { S690.selectedReceipts[r.receiptId] = true; });
    }
    var tickedSum = 0;
    unsettled.forEach(function (r) { if (S690.selectedReceipts[r.receiptId]) tickedSum += Number(r.cashRs || 0); });
    var noteTotal = (Number(S690.notes.n500 || 0) * 500) + (Number(S690.notes.n200 || 0) * 200) +
      (Number(S690.notes.n100 || 0) * 100) + (Number(S690.notes.n50 || 0) * 50) +
      (Number(S690.notes.n20 || 0) * 20) + (Number(S690.notes.n10 || 0) * 10) + Number(S690.notes.coins || 0);

    return '<div style="display:grid;grid-template-columns:1.35fr 1fr;gap:16px;margin-bottom:16px;">' +
      /* LEFT: Cash Settlement Checklist + Note Counter */
      '<div class="smyk690-3d-card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">' +
          '<div><div style="font-size:15.5px;font-weight:900;color:#0f172a;">💵 Branch Cash Settlement Workbench (Full-Page · 1-Hour SLA)</div>' +
          '<div style="font-size:11.5px;color:#475569;">Tick receipts for Full or Partial Cash Settlement · Count physical notes · Deduct approved expense</div></div>' +
          '<div style="display:flex;gap:6px;">' +
            '<button type="button" class="smyk690-btn primary" onclick="window.tickAllCashReceiptsV690(true)">☑ Full Settlement (Tick All)</button>' +
            '<button type="button" class="smyk690-btn" onclick="window.tickAllCashReceiptsV690(false)">☐ Clear</button>' +
          '</div>' +
        '</div>' +

        '<div class="smyk690-table-wrap" style="margin-bottom:12px;"><table class="smyk690-table"><thead><tr><th>Tick</th><th>Receipt &amp; Student</th><th>Branch &amp; Course</th><th>Cash ₹</th></tr></thead><tbody>' +
          (unsettled.map(function (r) {
            var chk = S690.selectedReceipts[r.receiptId] ? 'checked' : '';
            return '<tr>' +
              '<td><input type="checkbox" ' + chk + ' onchange="window.toggleCashReceiptTickV690(\'' + esc(r.receiptId) + '\', this.checked)" /></td>' +
              '<td><strong>' + esc(r.studentName) + '</strong><div style="font-size:10.5px;color:#64748b;">' + esc(r.receiptId) + ' · ' + r.ageMins + 'm ago</div></td>' +
              '<td>' + esc(r.branch) + '<div style="font-size:10.5px;color:#64748b;">' + esc(r.course) + '</div></td>' +
              '<td><strong style="color:#059669;">' + fmtRs(r.cashRs) + '</strong></td>' +
            '</tr>';
          }).join('') || '<tr><td colspan="4" style="text-align:center;color:#059669;font-weight:800;">✓ All branch cash receipts settled!</td></tr>') +
        '</tbody></table></div>' +

        '<div style="padding:12px;border-radius:14px;background:#f8fafc;border:1px solid #e2e8f0;margin-bottom:12px;">' +
          '<div style="font-size:12px;font-weight:800;color:#0f172a;margin-bottom:8px;">🧮 Physical Currency Note Counter (Counted Total: <span style="color:#0284c7;">' + fmtRs(noteTotal) + '</span> vs Selected Cash: <span style="color:#059669;">' + fmtRs(tickedSum) + '</span>)</div>' +
          '<div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;">' +
            [
              { k: 'n500', l: '₹500' }, { k: 'n200', l: '₹200' }, { k: 'n100', l: '₹100' },
              { k: 'n50', l: '₹50' }, { k: 'n20', l: '₹20' }, { k: 'n10', l: '₹10' }, { k: 'coins', l: 'Coins ₹' }
            ].map(function (d) {
              return '<div><label style="font-size:10.5px;font-weight:700;color:#475569;display:block;">' + d.l + '</label>' +
                '<input type="number" min="0" value="' + Number(S690.notes[d.k] || 0) + '" oninput="window.updateNoteCountV690(\'' + d.k + '\', this.value)" style="width:100%;padding:6px;border-radius:8px;border:1px solid #cbd5e1;font-weight:700;font-size:12px;box-sizing:border-box;" /></div>';
            }).join('') +
          '</div>' +
        '</div>' +

        '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:10px;">' +
          '<div><label style="font-size:11px;font-weight:700;color:#334155;">Settlement Mode</label><select id="s690CashMode" style="width:100%;padding:8px;border-radius:9px;border:1px solid #cbd5e1;font-size:12px;"><option value="FULL_SETTLEMENT">Full Cash Settlement</option><option value="PARTIAL_SETTLEMENT">Partial Cash Settlement</option></select></div>' +
          '<div><label style="font-size:11px;font-weight:700;color:#334155;">Handover Person / Bank / QR</label><select id="s690CashChannel" style="width:100%;padding:8px;border-radius:9px;border:1px solid #cbd5e1;font-size:12px;">' + channels.map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + '</option>'; }).join('') + '</select></div>' +
          '<div><label style="font-size:11px;font-weight:700;color:#334155;">UTR / Deposit Slip / Handover Ref *</label><input id="s690CashUtr" type="text" placeholder="e.g. ICICI-DEP-8841" style="width:100%;padding:8px;border-radius:9px;border:1px solid #cbd5e1;font-size:12px;box-sizing:border-box;" /></div>' +
        '</div>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">' +
          '<label style="font-size:11.5px;color:#475569;font-weight:600;">📷 Deposit / Handover Slip (Auto-Compressed &lt;=160 KB): <input type="file" accept="image/*" /></label>' +
          '<button type="button" class="smyk690-btn emerald" onclick="window.submitCashSettlementNowV690(' + tickedSum + ',' + noteTotal + ')">✓ Submit Cash Settlement (' + fmtRs(noteTotal > 0 ? noteTotal : tickedSum) + ')</button>' +
        '</div>' +
      '</div>' +

      /* RIGHT: 9-Category Approved Expense Form + Old-SS Filing Window Quick Bridge */
      '<div style="display:flex;flex-direction:column;gap:14px;">' +
        '<div class="smyk690-3d-card">' +
          '<div style="font-size:15px;font-weight:900;color:#0f172a;margin-bottom:4px;">🧾 Approved Center Expense Voucher (9 Heads)</div>' +
          '<div style="font-size:11.5px;color:#64748b;margin-bottom:10px;">Within-limit vouchers auto-approve via v6.4 Engine; above-limit routes to CMD/HO Accounts.</div>' +
          '<div style="display:grid;gap:8px;">' +
            '<div><label style="font-size:11px;font-weight:700;">Expense Category *</label><select id="s690ExpCat" style="width:100%;padding:8px;border-radius:9px;border:1px solid #cbd5e1;font-size:12px;">' +
              cats.map(function (c) { return '<option value="' + esc(c.code) + '">' + esc(c.label) + ' (Auto limit ' + fmtRs(c.limitWithoutHoRs) + ')</option>'; }).join('') +
            '</select></div>' +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">' +
              '<div><label style="font-size:11px;font-weight:700;">Amount (₹) *</label><input id="s690ExpAmt" type="number" min="1" placeholder="e.g. 1200" style="width:100%;padding:8px;border-radius:9px;border:1px solid #cbd5e1;font-size:12px;box-sizing:border-box;" /></div>' +
              '<div><label style="font-size:11px;font-weight:700;">Payment Source</label><select id="s690ExpMode" style="width:100%;padding:8px;border-radius:9px;border:1px solid #cbd5e1;font-size:12px;"><option value="CASH_DEDUCTION">Branch Cash Deduction</option><option value="UPI_HO_REIMBURSE">HO UPI Reimbursement</option></select></div>' +
            '</div>' +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">' +
              '<div><label style="font-size:11px;font-weight:700;">Vendor / Payee *</label><input id="s690ExpVendor" type="text" placeholder="Vendor / Utility Name" style="width:100%;padding:8px;border-radius:9px;border:1px solid #cbd5e1;font-size:12px;box-sizing:border-box;" /></div>' +
              '<div><label style="font-size:11px;font-weight:700;">Bill / Voucher Ref</label><input id="s690ExpRef" type="text" placeholder="INV-104" style="width:100%;padding:8px;border-radius:9px;border:1px solid #cbd5e1;font-size:12px;box-sizing:border-box;" /></div>' +
            '</div>' +
            '<button type="button" class="smyk690-btn primary" style="justify-content:center;" onclick="window.submitExpenseVoucherNowV690()">✓ Save Approved Expense Voucher</button>' +
          '</div>' +
        '</div>' +

        '<div class="smyk690-3d-card" style="background:linear-gradient(135deg,#fffbeb,#ffffff);">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
            '<div><div style="font-size:13px;font-weight:900;color:#92400e;">⏱️ Old-SS 90-Minute Screenshot Filing Rule (v2.70)</div>' +
            '<div style="font-size:11.5px;color:#78350f;margin-top:2px;">Rule: ' + oldSs.generalFilingMinutes + 'm standard · Post-7 PM till 12 Noon · Sunday waiver · Status: <strong>' + (oldSs.allUsersGraceOverrideToday ? 'Grace Override ON Today' : 'Strict 90m Active') + '</strong></div></div>' +
            (isAdminOrAccountsV690() ? '<button type="button" class="smyk690-btn amber" onclick="window.quickToggleOldSsWindowV690()">Toggle Today Grace</button>' : '') +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +

    /* BOTTOM: Custodian Hisab Cards + Recent Passbook Settlements */
    '<div class="smyk690-3d-card" style="margin-bottom:14px;">' +
      '<div style="font-size:14.5px;font-weight:900;color:#0f172a;margin-bottom:10px;">📒 Custodian Hisab Ledgers &amp; Passbook (This Month · Same Page, Zero Popups)</div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px;margin-bottom:12px;">' +
        (ch.custodianSummary || []).map(function (c) {
          return '<div style="padding:11px;border-radius:13px;border:1px solid #e2e8f0;background:#f8fafc;">' +
            '<div style="font-size:13px;font-weight:800;color:#0f172a;">👤 ' + esc(c.custodian) + '</div>' +
            '<div style="font-size:15px;font-weight:900;color:#0284c7;margin:3px 0;">Bal: ' + fmtRs(c.closingBalanceRs) + '</div>' +
            '<div style="font-size:10.5px;color:#64748b;">In ' + fmtRs(c.inflowRs) + ' · Out ' + fmtRs(c.outflowRs) + '</div>' +
          '</div>';
        }).join('') +
      '</div>' +
      '<div class="smyk690-table-wrap"><table class="smyk690-table"><thead><tr><th>Settlement / Voucher ID</th><th>Branch</th><th>Channel / Head</th><th>Submitted By</th><th>Net ₹</th><th>Status</th></tr></thead><tbody>' +
        (ch.recentSettlements || []).map(function (s) {
          return '<tr><td><strong>' + esc(s.settlementId) + '</strong></td><td>' + esc(s.branch) + '</td><td>' + esc(s.depositChannel) + ' (' + esc(s.utrOrSlipRef) + ')</td><td>' + esc(s.submittedBy) + '</td><td><strong style="color:#059669;">' + fmtRs(s.netHandoverRs) + '</strong></td><td><span style="padding:2px 8px;border-radius:999px;background:#dcfce7;color:#166534;font-size:11px;font-weight:800;">' + esc(s.status) + '</span></td></tr>';
        }).join('') +
      '</tbody></table></div>' +
    '</div>';
  }

  window.toggleCashReceiptTickV690 = function (id, checked) {
    S690.selectedReceipts[id] = Boolean(checked);
    var stg = document.getElementById('smyk690MasterStage');
    if (stg) renderStudents3DStudioV690(stg);
  };

  window.tickAllCashReceiptsV690 = function (flag) {
    var ch = (S690.stuData && S690.stuData.cashHisab && S690.stuData.cashHisab.unsettledChecklist) || [];
    S690.selectedReceipts = {};
    if (flag) ch.forEach(function (r) { S690.selectedReceipts[r.receiptId] = true; });
    var stg = document.getElementById('smyk690MasterStage');
    if (stg) renderStudents3DStudioV690(stg);
  };

  window.updateNoteCountV690 = function (k, v) {
    S690.notes[k] = Math.max(0, parseInt(v || '0', 10) || 0);
    var stg = document.getElementById('smyk690MasterStage');
    if (stg && S690.activeTop === 'STUDENTS') renderStudents3DStudioV690(stg);
  };

  window.submitCashSettlementNowV690 = function (tickedSum, noteTotal) {
    var mode = (document.getElementById('s690CashMode') || {}).value || 'FULL_SETTLEMENT';
    var ch = (document.getElementById('s690CashChannel') || {}).value || 'Zahid (HO Cash Desk)';
    var utr = (document.getElementById('s690CashUtr') || {}).value || ('SLIP-' + Date.now());
    var ids = Object.keys(S690.selectedReceipts).filter(function (k) { return S690.selectedReceipts[k]; });
    var amt = noteTotal > 0 ? noteTotal : tickedSum;
    rpcV690('submitCashSettlementNativeV690', [getCredsV690(), {
      settlementMode: mode,
      depositChannel: ch,
      utrOrSlipRef: utr,
      receiptIds: ids,
      grossCashRs: tickedSum || amt,
      netHandoverRs: amt,
      noteBreakdown: S690.notes
    }], function (res) {
      if (!res || !res.ok) return toastV690((res && res.error) || 'Could not submit settlement.', true);
      toastV690(res.message, false);
      S690.selectedReceipts = {};
      S690.notes = { n500: 0, n200: 0, n100: 0, n50: 0, n20: 0, n10: 0, coins: 0 };
      if (S690.stuData && res.cashHisab) S690.stuData.cashHisab = res.cashHisab;
      rpcV690('getStudent3DEnergyHubV690', [getCredsV690(), { period: 'THIS_MONTH' }], function (r2) {
        if (r2 && r2.ok) S690.stuData = r2;
        var stg = document.getElementById('smyk690MasterStage');
        if (stg) renderStudents3DStudioV690(stg);
      });
    });
  };

  window.submitExpenseVoucherNowV690 = function () {
    var cat = (document.getElementById('s690ExpCat') || {}).value || 'ELECTRICITY_WATER';
    var amt = Number((document.getElementById('s690ExpAmt') || {}).value || 0);
    var mode = (document.getElementById('s690ExpMode') || {}).value || 'CASH_DEDUCTION';
    var ven = (document.getElementById('s690ExpVendor') || {}).value || 'Center Vendor';
    var ref = (document.getElementById('s690ExpRef') || {}).value || '';
    rpcV690('submitCenterExpenseNativeV690', [getCredsV690(), {
      category: cat, amountRs: amt, paidMode: mode, vendorName: ven, billRef: ref
    }], function (res) {
      if (!res || !res.ok) return toastV690((res && res.error) || 'Please enter valid expense amount.', true);
      toastV690(res.message, false);
      rpcV690('getStudent3DEnergyHubV690', [getCredsV690(), { period: 'THIS_MONTH' }], function (r2) {
        if (r2 && r2.ok) S690.stuData = r2;
        var stg = document.getElementById('smyk690MasterStage');
        if (stg) renderStudents3DStudioV690(stg);
      });
    });
  };

  window.quickToggleOldSsWindowV690 = function () {
    rpcV690('toggleOldSsFilingWindowV690', [getCredsV690(), {}], function (res) {
      if (!res || !res.ok) return toastV690((res && res.error) || 'Restricted to CMD/Accounts.', true);
      toastV690(res.message, false);
      if (S690.stuData && S690.stuData.cashHisab) S690.stuData.cashHisab.oldSsWindowState = res.oldSsWindowState;
      if (S690.govData) S690.govData.oldSsWindowState = res.oldSsWindowState;
      var stg = document.getElementById('smyk690MasterStage');
      if (stg && S690.activeTop === 'STUDENTS') renderStudents3DStudioV690(stg);
      if (stg && S690.activeTop === 'SENTINEL') renderSentinelAndOldSsFullPageV690(stg);
    });
  };

  function buildSubmittedFormsTableHtmlV690(rows) {
    return '<div class="smyk690-3d-card" style="margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">' +
        '<div><div style="font-size:15px;font-weight:900;color:#0f172a;">📋 Submitted Forms Ledger — This Month (December 2026)</div>' +
        '<div style="font-size:12px;color:#475569;">Admissions, Due Receipts, Cash Settlements, Approved Expenses &amp; 72h Trainer Requisitions (Zero Separate GST Forms)</div></div>' +
        '<button type="button" class="smyk690-btn primary" onclick="window.openSamyakV690Stage(\'FORMS\',\'ADMISSION\')">＋ Submit New Form</button>' +
      '</div>' +
      '<div class="smyk690-table-wrap"><table class="smyk690-table"><thead><tr><th>Form ID</th><th>Type</th><th>Details</th><th>Branch</th><th>Amount / Paid</th><th>Submitted By</th><th>Status</th></tr></thead><tbody>' +
        (rows || []).map(function (f) {
          return '<tr><td><strong>' + esc(f.formId) + '</strong></td><td><span style="padding:2px 8px;border-radius:999px;background:#eff6ff;color:#1d4ed8;font-size:11px;font-weight:800;">' + esc(f.formType) + '</span></td><td>' + esc(f.title) + '</td><td>' + esc(f.branch) + '</td><td><strong>' + fmtRs(f.paidNowRs || f.amountRs) + '</strong></td><td>' + esc(f.submittedBy) + '</td><td><span style="color:#059669;font-weight:800;font-size:11.5px;">✓ ' + esc(f.status) + '</span></td></tr>';
        }).join('') +
      '</tbody></table></div>';
  }

  // ==========================================================================
  // 7. FULL-PAGE ALL-FORMS STUDIO (Opened by Right-Edge ➕ Icon — Zero Popups!)
  // ==========================================================================
  function renderAllFormsFullPageV690(stg) {
    var fsub = S690.formsSub || 'ADMISSION';
    var pf = S690._formPrefill || {};
    var tabs = [
      { k: 'ADMISSION', l: '🎓 New Admission Form' },
      { k: 'DUE_RECEIPT', l: '💰 Due Fee Receipt' },
      { k: 'CASH_SETTLEMENT', l: '💵 Cash Settlement & Note Counter' },
      { k: 'EXPENSE', l: '🧾 Center Expense Voucher' },
      { k: 'TRAINER_REQ', l: '👩‍🏫 + Request Trainer (72h SLA)' },
      { k: 'SUBMITTED', l: '📋 Submitted Forms (This Month)' }
    ];

    var body = '';
    if (fsub === 'CASH_SETTLEMENT' || fsub === 'EXPENSE') {
      body = buildCashSettlementAndHisabFullPageHtmlV690((S690.stuData && S690.stuData.cashHisab) || {});
    } else if (fsub === 'SUBMITTED') {
      body = buildSubmittedFormsTableHtmlV690((S690.stuData && S690.stuData.submittedForms) || []);
    } else if (fsub === 'TRAINER_REQ') {
      body = buildTrainerRequestFormHtmlV690();
    } else {
      var isAdm = fsub === 'ADMISSION';
      body =
        '<div class="smyk690-3d-card" style="max-width:880px;">' +
          '<div style="font-size:17px;font-weight:900;color:#0f172a;margin-bottom:4px;">' + (isAdm ? '🎓 New Student Admission Form (Instant SQL + Sheet Sync)' : '💰 Student Due Fee Receipt Form (Auto-Unlocks BO QR Cert at ₹0 Due)') + '</div>' +
          '<div style="font-size:12px;color:#059669;font-weight:700;margin-bottom:14px;">✓ Official Samyak Fee Receipt includes all tax details automatically — no separate GST invoice form needed.</div>' +
          '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-bottom:14px;">' +
            '<div><label style="font-size:11.5px;font-weight:700;">Student Full Name *</label><input id="s690FrmStuName" type="text" value="' + esc(pf.studentName || '') + '" placeholder="e.g. Aarav Sharma" style="width:100%;padding:9px 12px;border-radius:10px;border:1px solid #cbd5e1;box-sizing:border-box;" /></div>' +
            '<div><label style="font-size:11.5px;font-weight:700;">' + (isAdm ? 'Student Mobile (10-digit) *' : 'Enrollment ID *') + '</label><input id="s690FrmEnrOrMob" type="text" value="' + esc(pf.enrollmentId || '') + '" placeholder="' + (isAdm ? '98290XXXXX' : 'SMYK-26-XXXXX') + '" style="width:100%;padding:9px 12px;border-radius:10px;border:1px solid #cbd5e1;box-sizing:border-box;" /></div>' +
            '<div><label style="font-size:11.5px;font-weight:700;">Course Name *</label><input id="s690FrmCourse" type="text" value="' + esc(pf.course || 'ADDA — Data & Business Analytics') + '" style="width:100%;padding:9px 12px;border-radius:10px;border:1px solid #cbd5e1;box-sizing:border-box;" /></div>' +
            '<div><label style="font-size:11.5px;font-weight:700;">Branch *</label><input id="s690FrmBranch" type="text" value="' + esc((getUserV690() && getUserV690().branch) || 'RJ - Jaipur - Vaishali Nagar') + '" style="width:100%;padding:9px 12px;border-radius:10px;border:1px solid #cbd5e1;box-sizing:border-box;" /></div>' +
            '<div><label style="font-size:11.5px;font-weight:700;">' + (isAdm ? 'Net Booked Package Fee (₹) *' : 'Total Balance Due (₹)') + '</label><input id="s690FrmNetFee" type="number" value="' + Number(pf.amountRs || 18500) + '" style="width:100%;padding:9px 12px;border-radius:10px;border:1px solid #cbd5e1;box-sizing:border-box;" /></div>' +
            '<div><label style="font-size:11.5px;font-weight:700;">Fee Paid Right Now (₹) *</label><input id="s690FrmPaidNow" type="number" value="' + Number(pf.paidNowRs || pf.amountRs || 8500) + '" style="width:100%;padding:9px 12px;border-radius:10px;border:1px solid #cbd5e1;box-sizing:border-box;" /></div>' +
            '<div><label style="font-size:11.5px;font-weight:700;">Payment Mode *</label><select id="s690FrmPayMode" style="width:100%;padding:9px 12px;border-radius:10px;border:1px solid #cbd5e1;"><option value="UPI_HDFC_QR">HDFC SmartGateway / Official QR</option><option value="CASH">Branch Cash (Adds to 1h Settlement Queue)</option><option value="ICICI_NEFT">ICICI / IDFC Bank Transfer</option><option value="BYLOAN_NBFC">NBFC Student Loan (ByLoan Queue)</option></select></div>' +
            '<div><label style="font-size:11.5px;font-weight:700;">Added By / Calling By / Counselled By Credit</label><input id="s690FrmCounselor" type="text" value="' + esc((getUserV690() && (getUserV690().staffName || getUserV690().name)) || 'Center Counselor') + '" style="width:100%;padding:9px 12px;border-radius:10px;border:1px solid #cbd5e1;box-sizing:border-box;" /></div>' +
          '</div>' +
          '<button type="button" class="smyk690-btn emerald" style="padding:11px 22px;font-size:13.5px;" onclick="window.submitUnifiedFormNowV690(\'' + fsub + '\')">✓ Submit ' + (isAdm ? 'Admission' : 'Due Receipt') + ' Now</button>' +
        '</div>';
    }

    stg.innerHTML =
      '<div class="smyk690-energy-hero">' +
        '<div class="smyk690-energy-orb"></div>' +
        '<div style="position:relative;z-index:2;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">' +
          '<div><div style="font-size:11px;font-weight:800;letter-spacing:0.08em;color:#67e8f9;">➕ FULL-PAGE ALL-FORMS STUDIO (SAME UI · ZERO POPUPS)</div>' +
          '<div style="font-size:22px;font-weight:900;margin-top:3px;">Admissions · Due Receipts · Cash Settlement · Expenses · 72h Trainer Req</div></div>' +
          '<button type="button" class="smyk690-btn" onclick="window.openSamyakV690Stage(\'STUDENTS\',\'SUBMITTED\')">📋 View Submitted Forms</button>' +
        '</div>' +
      '</div>' +
      '<div class="smyk690-subtabs">' + tabs.map(function (t) {
        return '<button type="button" class="smyk690-subtab-btn' + (fsub === t.k ? ' active' : '') + '" onclick="window.openSamyakV690Stage(\'FORMS\',\'' + t.k + '\')">' + t.l + '</button>';
      }).join('') + '</div>' +
      body;
  }

  window.prefillAdmissionCourseV690 = function (courseName, feeRs) {
    S690._formPrefill = { studentName: '', course: courseName, amountRs: feeRs, paidNowRs: feeRs };
    window.openSamyakV690Stage('FORMS', 'ADMISSION');
  };

  window.prefillDueFormV690 = function (stuName, enrId, dueRs, courseName) {
    S690._formPrefill = { studentName: stuName, enrollmentId: enrId, amountRs: dueRs, paidNowRs: dueRs, course: courseName };
    window.openSamyakV690Stage('FORMS', 'DUE_RECEIPT');
  };

  window.submitUnifiedFormNowV690 = function (formType) {
    var stu = (document.getElementById('s690FrmStuName') || {}).value || '';
    var enr = (document.getElementById('s690FrmEnrOrMob') || {}).value || '';
    var crs = (document.getElementById('s690FrmCourse') || {}).value || '';
    var br = (document.getElementById('s690FrmBranch') || {}).value || '';
    var net = Number((document.getElementById('s690FrmNetFee') || {}).value || 0);
    var paid = Number((document.getElementById('s690FrmPaidNow') || {}).value || 0);
    var mode = (document.getElementById('s690FrmPayMode') || {}).value || 'UPI_HDFC_QR';
    rpcV690('submitAllFormsNativeV690', [getCredsV690(), {
      formType: formType, studentName: stu, enrollmentId: enr, course: crs, branch: br, amountRs: net, paidNowRs: paid, paymentMode: mode
    }], function (res) {
      if (!res || !res.ok) return toastV690((res && res.error) || 'Student Name is required.', true);
      toastV690(res.message, false);
      S690._formPrefill = {};
      S690.stuData = null;
      window.openSamyakV690Stage('STUDENTS', 'SUBMITTED');
    });
  };

  // ==========================================================================
  // 8. 📞 LEADS CRM & MERITTO 1,32,481 INTELLIGENCE STUDIO
  // ==========================================================================
  function renderLeadsMerittoStudioV690(stg) {
    var d = S690.leadsData || { kpis: { activeQueueTotal: 3363, hotCallNowUnder15m: 1622, followUpsScheduled: 615, coldRevivalPool: 1126, merittoTotalMined: 132481, merittoVerifiedConversions: 18548 }, merittoMultipliers: { counselledLiftX: 6.7, counselledConvPct: 39.6, feeConveyedLiftX: 4.4, feeConveyedConvPct: 35.5, firstCallSweetSpotPct: 38.5 }, followUpSweetSpot: [], activeLeads: [], branchScorecards: [] };
    var k = d.kpis || {};
    var m = d.merittoMultipliers || {};
    var sub = S690.leadsSub || 'WORKBENCH';

    var hero =
      '<div class="smyk690-energy-hero">' +
        '<div class="smyk690-energy-orb"></div>' +
        '<div style="position:relative;z-index:2;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">' +
          '<div><div style="font-size:11px;font-weight:800;letter-spacing:0.08em;color:#67e8f9;">📞 SAMYAK LEADS OS + MERITTO 1,32,481 CONVERSION INTELLIGENCE</div>' +
          '<div style="font-size:22px;font-weight:900;margin-top:3px;">3,363 Active Leads · 6.7x Walk-In Lift · 4.4x Fee-Conveyed Lift · 38.5% 1st-Call Sweet Spot</div></div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            (d.liveSheets && d.liveSheets.leadsCrmUrl ? '<a class="smyk690-btn" href="' + esc(d.liveSheets.leadsCrmUrl) + '" target="_blank" rel="noopener">📊 Live Leads Sheet</a>' : '') +
            (d.liveSheets && d.liveSheets.meritto132kUrl ? '<a class="smyk690-btn" href="' + esc(d.liveSheets.meritto132kUrl) + '" target="_blank" rel="noopener">🧠 Meritto 132K Sheet</a>' : '') +
            '<button type="button" class="smyk690-btn emerald" onclick="window.openSamyakV690Stage(\'FORMS\',\'ADMISSION\')">＋ Convert to Admission</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    var kpis =
      '<div class="smyk690-3d-kpi-grid">' +
        '<div class="smyk690-3d-card" onclick="window.filterLeadsQueueV690(\'HOT\')" style="cursor:pointer;"><div style="font-size:11px;font-weight:800;color:#dc2626;">🔥 &lt;15M CALL-NOW HOT QUEUE</div><div style="font-size:24px;font-weight:900;color:#dc2626;margin:4px 0;">' + Number(k.hotCallNowUnder15m || 1622).toLocaleString('en-IN') + '</div><div style="font-size:11px;color:#475569;">38.5% convert on 1st call vs 5.2% uncalled</div></div>' +
        '<div class="smyk690-3d-card" onclick="window.filterLeadsQueueV690(\'FOLLOWUP\')" style="cursor:pointer;"><div style="font-size:11px;font-weight:800;color:#d97706;">📅 SCHEDULED FOLLOW-UPS</div><div style="font-size:24px;font-weight:900;color:#d97706;margin:4px 0;">' + Number(k.followUpsScheduled || 615).toLocaleString('en-IN') + '</div><div style="font-size:11px;color:#475569;">Cold Revival Pool: ' + Number(k.coldRevivalPool || 1126).toLocaleString('en-IN') + '</div></div>' +
        '<div class="smyk690-3d-card"><div style="font-size:11px;font-weight:800;color:#059669;">🏫 IN-CENTER COUNSELING LIFT</div><div style="font-size:24px;font-weight:900;color:#059669;margin:4px 0;">' + (m.counselledLiftX || 6.7) + 'x (' + (m.counselledConvPct || 39.6) + '%)</div><div style="font-size:11px;color:#475569;">Verified across 1,32,481 Meritto leads</div></div>' +
        '<div class="smyk690-3d-card"><div style="font-size:11px;font-weight:800;color:#0284c7;">💬 FEE + 4-PAGE PDF CONVEYED LIFT</div><div style="font-size:24px;font-weight:900;color:#0284c7;margin:4px 0;">' + (m.feeConveyedLiftX || 4.4) + 'x (' + (m.feeConveyedConvPct || 35.5) + '%)</div><div style="font-size:11px;color:#475569;">18,548 verified closures analyzed</div></div>' +
      '</div>';

    var subBar = '<div class="smyk690-subtabs">' +
      [
        { k: 'WORKBENCH', l: '📞 Active Calling Workbench (' + Number(k.activeQueueTotal || 3363).toLocaleString('en-IN') + ')' },
        { k: 'MERITTO_132K', l: '🧠 Meritto 132K Playbook & Sweet-Spot' },
        { k: 'SCORECARDS', l: '🏢 32 Center Conversion Scorecards' },
        { k: 'VOICE_AI', l: '🎙️ Live Mic AI Counselor Studio' }
      ].map(function (t) {
        return '<button type="button" class="smyk690-subtab-btn' + (sub === t.k ? ' active' : '') + '" onclick="window.switchLeadsSubV690(\'' + t.k + '\')">' + t.l + '</button>';
      }).join('') + '</div>';

    var body = '';
    if (sub === 'WORKBENCH') {
      var rows = d.activeLeads || [];
      body =
        '<div class="smyk690-3d-card" style="margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            ['ALL', 'HOT', 'FOLLOWUP', 'COLD'].map(function (q) {
              return '<button type="button" class="smyk690-btn' + (S690.leadsQueue === q ? ' primary' : '') + '" onclick="window.filterLeadsQueueV690(\'' + q + '\')">' + q + '</button>';
            }).join('') +
          '</div>' +
          '<input type="text" value="' + esc(S690.leadsSearch) + '" oninput="window.onLeadsSearchV690(this.value)" placeholder="Search lead name, course, branch or source..." style="padding:8px 12px;border-radius:10px;border:1px solid #cbd5e1;min-width:250px;font-size:12.5px;" />' +
        '</div>' +
        '<div class="smyk690-table-wrap"><table class="smyk690-table"><thead><tr><th>Inquiry / Lead</th><th>Branch &amp; Source</th><th>Target Course</th><th>Queue / Stage</th><th>Playbook Action (Fee + Walk-In)</th></tr></thead><tbody>' +
          (rows.slice(0, 60).map(function (l, idx) {
            var nm = l.name || l.studentName || l.leadName || ('Inquiry #' + (idx + 1));
            var crs = l.course || l.courseInterest || 'ADDA / TallyPrime';
            var br = l.branch || l.center || 'RJ - Jaipur - Vaishali Nagar';
            var st = l.stage || l.status || l.queue || 'HOT_CALL_NOW';
            return '<tr>' +
              '<td><strong>' + esc(nm) + '</strong><div style="font-size:11px;color:#64748b;">📱 ' + esc(l.mobileMasked || l.phone || '98290•••18') + '</div></td>' +
              '<td>' + esc(br) + '<div style="font-size:11px;color:#64748b;">' + esc(l.source || 'Meritto / Walk-In') + '</div></td>' +
              '<td><strong>' + esc(crs) + '</strong></td>' +
              '<td><span style="padding:2px 8px;border-radius:999px;background:#fef2f2;color:#b91c1c;font-size:11px;font-weight:800;">' + esc(st) + '</span></td>' +
              '<td style="display:flex;gap:6px;flex-wrap:wrap;">' +
                '<button type="button" class="smyk690-btn primary" onclick="window.logLeadCallNowV690(\'' + esc(nm) + '\',\'' + esc(crs) + '\')">📞 Log Fee + Walk-In</button>' +
                '<button type="button" class="smyk690-btn emerald" onclick="window.prefillAdmissionCourseV690(\'' + esc(crs) + '\',16500)">＋ Enroll</button>' +
              '</td>' +
            '</tr>';
          }).join('') || '<tr><td colspan="5">Loading active leads...</td></tr>') +
        '</tbody></table></div>';
    } else if (sub === 'MERITTO_132K') {
      body = '<div class="smyk690-table-wrap"><table class="smyk690-table"><thead><tr><th>Follow-Up Call Bucket</th><th>Total Leads</th><th>Verified Conversions</th><th>Conversion %</th><th>Actionable Team Rule</th></tr></thead><tbody>' +
        (d.followUpSweetSpot || []).map(function (b) {
          return '<tr><td><strong>' + esc(b.bucket || b.label) + '</strong></td><td>' + Number(b.leads || b.total || 0).toLocaleString('en-IN') + '</td><td>' + Number(b.converted || 0).toLocaleString('en-IN') + '</td><td><strong style="color:#059669;font-size:14px;">' + esc(b.convPct) + '%</strong></td><td>' + esc(b.insight || 'Prioritize 1st call <15m + Center Walk-In') + '</td></tr>';
        }).join('') +
      '</tbody></table></div>';
    } else if (sub === 'SCORECARDS') {
      body = '<div class="smyk690-table-wrap"><table class="smyk690-table"><thead><tr><th>Center / Branch</th><th>Total Leads</th><th>Counselled</th><th>Converted</th><th>Conv %</th></tr></thead><tbody>' +
        (d.branchScorecards || []).map(function (s) {
          return '<tr><td><strong>' + esc(s.branch || s.center) + '</strong></td><td>' + Number(s.totalLeads || s.leads || 0).toLocaleString('en-IN') + '</td><td>' + Number(s.counselled || 0).toLocaleString('en-IN') + '</td><td><strong style="color:#059669;">' + Number(s.converted || 0).toLocaleString('en-IN') + '</strong></td><td><strong>' + esc(s.convPct || s.conversionPct || '16.4') + '%</strong></td></tr>';
        }).join('') +
      '</tbody></table></div>';
    } else if (sub === 'VOICE_AI') {
      body = '<div class="smyk690-3d-card"><strong>🎙️ Live Mic AI Counselor &amp; Tele-Pitch Studio</strong><p style="font-size:12.5px;color:#475569;">Student Helpline: <strong>9.105.106.105</strong> · Franchise Helpline: <strong>74138.50777 / 74138.10777</strong></p><button type="button" class="smyk690-btn primary" onclick="if(window.openSamyakErpPageV660)window.openSamyakErpPageV660(\'LEADS\')">🎙️ Launch Interactive Voice Simulator</button></div>';
    }

    stg.innerHTML = hero + kpis + subBar + body;
  }

  window.switchLeadsSubV690 = function (s) {
    S690.leadsSub = s;
    var stg = ensureMasterStageV690();
    renderLeadsMerittoStudioV690(stg);
  };

  window.filterLeadsQueueV690 = function (q) {
    S690.leadsQueue = q;
    S690.leadsSub = 'WORKBENCH';
    window.openSamyakV690Stage('LEADS', q);
  };

  window.onLeadsSearchV690 = function (v) {
    S690.leadsSearch = v;
    rpcV690('getLeadsMerittoCompleteWorkspaceV690', [getCredsV690(), { queue: S690.leadsQueue, search: v }], function (res) {
      if (res && res.ok) {
        S690.leadsData = res;
        var stg = document.getElementById('smyk690MasterStage');
        if (stg && S690.activeTop === 'LEADS') renderLeadsMerittoStudioV690(stg);
      }
    });
  };

  window.logLeadCallNowV690 = function (nm, crs) {
    rpcV690('logLeadCallActionV690', [getCredsV690(), { leadName: nm, course: crs, disposition: 'WALKIN_BOOKED', feeConveyed: true, brochureSent4Page: true }], function (res) {
      toastV690((res && res.message) || 'Call logged!', false);
    });
  };

  // ==========================================================================
  // 9. 🪪 HR MODULE: Payroll (Dec-26 Default) | PF/ESI Compliances | Attendance | Zero-Share Vault
  // ==========================================================================
  function renderHrStudioV690(stg) {
    var d = S690.hrData || { kpis: {}, statutoryDeadlines: [], complianceRegister: [], attendanceDec26: [], staffDirectory: [], rakeshZeroShareVault: { onboardingQueue: [], hrReviewQueue: [] }, writeAuthority: {} };
    var k = d.kpis || {};
    var sub = S690.hrSub || 'PAYROLL';

    var hero =
      '<div class="smyk690-energy-hero">' +
        '<div class="smyk690-energy-orb"></div>' +
        '<div style="position:relative;z-index:2;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">' +
          '<div><div style="font-size:11px;font-weight:800;letter-spacing:0.08em;color:#67e8f9;">🪪 SAMYAK HR, PAYROLL &amp; STATUTORY COMPLIANCES · THIS MONTH (DEC-26) DEFAULT</div>' +
          '<div style="font-size:22px;font-weight:900;margin-top:3px;">Payroll · PF / ESIC / PT / TDS Compliances · 100m Attendance · Zero-Share Vault</div>' +
          '<div style="font-size:12px;color:#cbd5e1;margin-top:3px;">' + esc((d.writeAuthority && d.writeAuthority.lockBanner) || 'Rakesh Kumar Bairwa (rklodi95@gmail.com) & CMD Write Lock') + '</div></div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<button type="button" class="smyk690-btn' + (S690.hrMonth === 'DEC_26' ? ' emerald' : '') + '" onclick="window.switchHrMonthV690(\'DEC_26\')">📅 Dec-26 (This Month)</button>' +
            '<button type="button" class="smyk690-btn' + (S690.hrMonth === 'NOV_26' ? ' emerald' : '') + '" onclick="window.switchHrMonthV690(\'NOV_26\')">Nov-26 Final</button>' +
            '<button type="button" class="smyk690-btn amber" onclick="window.launchRakeshVaultBridgeV690()">🔐 Rakesh v13 Vault Overlay</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    var kpis =
      '<div class="smyk690-3d-kpi-grid">' +
        '<div class="smyk690-3d-card"><div style="font-size:11px;font-weight:800;color:#64748b;">ACTIVE STAFF &amp; 100M GEOFENCES</div><div style="font-size:24px;font-weight:900;color:#0f172a;margin:4px 0;">' + (k.activeStaffCount || 307) + ' <span style="font-size:12px;color:#0284c7;">· ' + (k.geofencedCenters100m || 39) + ' Centers</span></div></div>' +
        '<div class="smyk690-3d-card"><div style="font-size:11px;font-weight:800;color:#059669;">NET PAYROLL DISBURSEMENT (' + esc(S690.hrMonth) + ')</div><div style="font-size:24px;font-weight:900;color:#059669;margin:4px 0;">' + fmtRs(k.totalNetDisbursementRs || 2180000) + '</div></div>' +
        '<div class="smyk690-3d-card"><div style="font-size:11px;font-weight:800;color:#2563eb;">EPFO PF CHALLAN (12% + 13%)</div><div style="font-size:24px;font-weight:900;color:#2563eb;margin:4px 0;">' + fmtRs(k.totalPfChallanRs || 312000) + ' <span style="font-size:12px;color:#64748b;">(' + (k.pfCoveredCount || 112) + ' UANs)</span></div></div>' +
        '<div class="smyk690-3d-card"><div style="font-size:11px;font-weight:800;color:#7c3aed;">ESIC + PT + TDS STATUTORY POOL</div><div style="font-size:24px;font-weight:900;color:#7c3aed;margin:4px 0;">' + fmtRs(Number(k.totalEsicChallanRs || 64000) + Number(k.totalPtAndTdsRs || 52000)) + '</div></div>' +
      '</div>';

    var subBar = '<div class="smyk690-subtabs">' +
      [
        { k: 'PAYROLL', l: '💰 Payroll (' + (S690.hrMonth === 'NOV_26' ? 'Nov-26' : 'Dec-26 This Month') + ')' },
        { k: 'COMPLIANCE', l: '🏛️ Compliances (PF / ESIC / PT / TDS)' },
        { k: 'ATTENDANCE', l: '📍 Attendance (Dec-26 & 100m GPS)' },
        { k: 'STAFF_MASTER', l: '👥 Staff Master (307)' },
        { k: 'ZERO_SHARE_VAULT', l: '🔐 Rakesh Zero-Share HR Vault & Write-Lock' }
      ].map(function (t) {
        return '<button type="button" class="smyk690-subtab-btn' + (sub === t.k ? ' active' : '') + '" onclick="window.switchHrSubV690(\'' + t.k + '\')">' + t.l + '</button>';
      }).join('') + '</div>';

    var body = '';
    if (sub === 'COMPLIANCE' || sub === 'PAYROLL') {
      body =
        (sub === 'COMPLIANCE' ? '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px;margin-bottom:14px;">' +
          (d.statutoryDeadlines || []).map(function (sd) {
            return '<div class="smyk690-3d-card"><div style="font-size:11px;font-weight:800;color:#0284c7;">DUE: ' + esc(sd.dueDay) + '</div><div style="font-size:13.5px;font-weight:800;color:#0f172a;margin:3px 0;">' + esc(sd.title) + '</div><div style="font-size:16px;font-weight:900;color:#059669;">' + (sd.totalChallanRs > 0 ? fmtRs(sd.totalChallanRs) : esc(sd.status)) + '</div><div style="font-size:11px;color:#64748b;margin-top:3px;">' + esc(sd.currentCycle) + '</div></div>';
          }).join('') + '</div>' : '') +
        '<div class="smyk690-table-wrap"><table class="smyk690-table"><thead><tr><th>Emp Code &amp; Staff</th><th>Branch &amp; Pool</th><th>Gross ₹</th><th>PF (Emp/Empr)</th><th>ESIC (Emp/Empr)</th><th>PT / TDS</th><th>Net Take-Home</th></tr></thead><tbody>' +
          (d.complianceRegister || []).slice(0, 70).map(function (r) {
            return '<tr><td><strong>' + esc(r.name) + '</strong><div style="font-size:11px;color:#64748b;">' + esc(r.empCode) + ' · ' + esc(r.role) + '</div></td><td>' + esc(r.branch) + '<div style="font-size:10.5px;color:#2563eb;">' + esc(r.payrollPool) + '</div></td><td>' + fmtRs(r.grossSalaryRs) + '</td><td>' + fmtRs(r.empPfRs) + ' / ' + fmtRs(r.emprPfRs) + '</td><td>' + fmtRs(r.empEsiRs) + ' / ' + fmtRs(r.emprEsiRs) + '</td><td>' + fmtRs(r.ptRs + r.tdsRs) + '</td><td><strong style="color:#059669;">' + fmtRs(r.netTakeHomeRs) + '</strong></td></tr>';
          }).join('') +
        '</tbody></table></div>';
    } else if (sub === 'ATTENDANCE') {
      body = '<div class="smyk690-3d-card" style="margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">' +
        '<div><strong>📍 December 2026 Live Attendance Muster (339 Active Slots across 39 100m Geofenced Branches)</strong></div>' +
        '<button type="button" class="smyk690-btn primary" onclick="if(window.openSamyakPulseAndLmsHubV680)window.openSamyakPulseAndLmsHubV680(\'PULSE\')">📍 Open Samyak Pulse Punch / Kiosk</button>' +
      '</div>' +
      '<div class="smyk690-table-wrap"><table class="smyk690-table"><thead><tr><th>Staff</th><th>Branch</th><th>Role &amp; Shift</th><th>Present MTD</th><th>Absent MTD</th></tr></thead><tbody>' +
        (d.attendanceDec26 || []).slice(0, 70).map(function (a) {
          return '<tr><td><strong>' + esc(a.fullName || a.name) + '</strong> (' + esc(a.empCode) + ')</td><td>' + esc(a.branch) + '</td><td>' + esc(a.role) + ' · ' + esc(a.timing || '9AM-6PM') + '</td><td><strong style="color:#059669;">' + Number(a.presentMtd || 5) + 'd</strong></td><td>' + Number(a.absentMtd || 0) + 'd</td></tr>';
        }).join('') +
      '</tbody></table></div>';
    } else if (sub === 'STAFF_MASTER') {
      body = '<div class="smyk690-table-wrap"><table class="smyk690-table"><thead><tr><th>Emp Code</th><th>Canonical Name</th><th>Role &amp; Dept</th><th>Email</th><th>Pool</th></tr></thead><tbody>' +
        (d.staffDirectory || []).slice(0, 80).map(function (s) {
          return '<tr><td><strong>' + esc(s.empCode) + '</strong></td><td>' + esc(s.fullName || s.canonicalName) + '</td><td>' + esc(s.role) + '</td><td>' + esc(s.email) + '</td><td>' + esc(s.payrollPool) + '</td></tr>';
        }).join('') +
      '</tbody></table></div>';
    } else if (sub === 'ZERO_SHARE_VAULT') {
      var zv = d.rakeshZeroShareVault || { onboardingQueue: [], hrReviewQueue: [] };
      body = '<div class="smyk690-3d-card" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">' +
        '<div><div style="font-size:15px;font-weight:900;color:#0f172a;">🔐 Rakesh\'s ZERO-SHARE VAULT v13.0 &amp; HR Write-Lock Bridge</div>' +
        '<div style="font-size:12px;color:#475569;">Write-Lock Owner: <strong>' + esc(zv.writeLockOwner || 'rklodi95@gmail.com + CMD') + '</strong> · Missing Portal Staff (' + (zv.onboardingQueue || []).length + ') · Salary/Timing Review Queue (' + (zv.hrReviewQueue || []).length + ')</div></div>' +
        '<button type="button" class="smyk690-btn primary" onclick="window.launchRakeshVaultBridgeV690()">🚀 Launch Interactive v4.7.3 3-Button Bridge</button>' +
      '</div>' +
      '<div class="smyk690-table-wrap"><table class="smyk690-table"><thead><tr><th>Review ID</th><th>Category</th><th>Staff</th><th>Branch</th><th>Current vs Suggested ₹</th><th>Detail</th></tr></thead><tbody>' +
        (zv.hrReviewQueue || []).map(function (r) {
          return '<tr><td><strong>' + esc(r.reviewId) + '</strong></td><td>' + esc(r.category) + '</td><td><strong>' + esc(r.fullName) + '</strong></td><td>' + esc(r.branch) + '</td><td>' + fmtRs(r.currentSalaryRs) + ' → <strong>' + fmtRs(r.suggestedSalaryRs) + '</strong></td><td>' + esc(r.detail) + '</td></tr>';
        }).join('') +
      '</tbody></table></div>';
    }

    stg.innerHTML = hero + kpis + subBar + body;
  }

  window.switchHrSubV690 = function (s) {
    S690.hrSub = s;
    var stg = ensureMasterStageV690();
    renderHrStudioV690(stg);
  };

  window.switchHrMonthV690 = function (m) {
    S690.hrMonth = m;
    window.openSamyakV690Stage('HR', S690.hrSub);
  };

  window.launchRakeshVaultBridgeV690 = function () {
    lazyLoadScriptOnceV690('/portal-cdn/v260/samyak-hr-onboarding-v473.js?v=690', function () {
      if (typeof window.openSamyakHrOnboardingHqV473 === 'function') {
        window.openSamyakHrOnboardingHqV473();
      } else if (typeof window.openHrDirect278 === 'function') {
        window.openHrDirect278('REVIEW');
      } else {
        window.openSamyakV690Stage('HR', 'ZERO_SHARE_VAULT');
      }
    });
  };

  window.launchFranchiseIntelLazyV690 = function () {
    closeMenuV690();
    lazyLoadScriptOnceV690('/portal-cdn/v260/franchise-onboarding.v480.js?v=690', function () {
      if (typeof window.openSamyakFranchiseIntelV48 === 'function') {
        window.openSamyakFranchiseIntelV48();
      } else {
        window.openSamyakV690Stage('FRANCHISE', 'SALES');
      }
    });
  };

  // ==========================================================================
  // 10. 💼 SEPARATE HIRING MODULE (Full OS for Hemlata/Garima/Manisha/Avantika + Scoped Own-Forms for Others!)
  // ==========================================================================
  function buildTrainerRequestFormHtmlV690() {
    return '<div class="smyk690-3d-card" style="max-width:860px;">' +
      '<div style="font-size:17px;font-weight:900;color:#0f172a;margin-bottom:4px;">👩‍🏫 + Request Trainer / Staff Requisition (72-Hour SLA)</div>' +
      '<div style="font-size:12px;color:#475569;margin-bottom:14px;">Routes directly to Samyak Smart Hiring OS (Hemlata, Garima, Manisha &amp; Avantika) and updates your Center Requisition Tracker.</div>' +
      '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-bottom:14px;">' +
        '<div><label style="font-size:11.5px;font-weight:700;">Trainer / Staff Role Required *</label><input id="s690ReqRole" type="text" placeholder="e.g. Data Analytics & Python Faculty" style="width:100%;padding:9px 12px;border-radius:10px;border:1px solid #cbd5e1;box-sizing:border-box;" /></div>' +
        '<div><label style="font-size:11.5px;font-weight:700;">Center / Branch *</label><input id="s690ReqBranch" type="text" value="' + esc((getUserV690() && getUserV690().branch) || 'RJ - Jaipur - Vaishali Nagar') + '" style="width:100%;padding:9px 12px;border-radius:10px;border:1px solid #cbd5e1;box-sizing:border-box;" /></div>' +
        '<div><label style="font-size:11.5px;font-weight:700;">Courses / Technical Stack *</label><input id="s690ReqDomain" type="text" placeholder="Python, SQL, Power BI, Adv Excel" style="width:100%;padding:9px 12px;border-radius:10px;border:1px solid #cbd5e1;box-sizing:border-box;" /></div>' +
        '<div><label style="font-size:11.5px;font-weight:700;">Batch Slot / Shift Timing</label><select id="s690ReqTiming" style="width:100%;padding:9px 12px;border-radius:10px;border:1px solid #cbd5e1;"><option>Full-Time (9:00 AM – 6:00 PM)</option><option>Morning Part-Time (8:00 AM – 1:00 PM)</option><option>Evening Part-Time (3:00 PM – 8:00 PM)</option><option>Visiting Hourly (1/3rd Fee Cap Guard)</option></select></div>' +
        '<div><label style="font-size:11.5px;font-weight:700;">Approved Monthly Budget (₹)</label><input id="s690ReqBudget" type="number" value="22000" style="width:100%;padding:9px 12px;border-radius:10px;border:1px solid #cbd5e1;box-sizing:border-box;" /></div>' +
        '<div><label style="font-size:11.5px;font-weight:700;">Student Revenue Waiting on Batch (₹)</label><input id="s690ReqRevRisk" type="number" value="75000" style="width:100%;padding:9px 12px;border-radius:10px;border:1px solid #cbd5e1;box-sizing:border-box;" /></div>' +
      '</div>' +
      '<button type="button" class="smyk690-btn emerald" style="padding:11px 22px;font-size:13.5px;" onclick="window.submitTrainerReqNowV690()">✓ Submit 72h Trainer Requisition</button>' +
    '</div>';
  }

  function renderHiringOsStudioV690(stg) {
    var d = S690.hiringData || { accessMode: 'FULL_HIRING_TEAM_COMMAND', kpis: {}, openRequisitions: [], recruiterScorecard: [], talentBench: [], extFacultyPayouts: [], royaltyHiringGates: [] };
    var full = d.accessMode === 'FULL_HIRING_TEAM_COMMAND';
    var k = d.kpis || {};
    var sub = S690.hiringSub || 'REQUISITIONS';
    if (!full && (sub === 'BENCH_124' || sub === 'SCORECARDS' || sub === 'PAYOUT_ROYALTY')) sub = 'REQUISITIONS';

    var hero =
      '<div class="smyk690-energy-hero">' +
        '<div class="smyk690-energy-orb"></div>' +
        '<div style="position:relative;z-index:2;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">' +
          '<div><div style="font-size:11px;font-weight:800;letter-spacing:0.08em;color:#67e8f9;">💼 SAMYAK SMART HIRING OS 2026 · ' + (full ? 'FULL RECRUITMENT TEAM COMMAND (HEMLATA · GARIMA · MANISHA · AVANTIKA)' : 'MY SUBMITTED HIRING REQUISITIONS') + '</div>' +
          '<div style="font-size:22px;font-weight:900;margin-top:3px;">' + (full ? '59 Open Requisitions · 124 TalentOS Bench · Recruiter Scorecards · 1/3rd Payout Guard' : 'My Center Trainer Requisitions &amp; 72-Hour SLA Status') + '</div>' +
          (!full && d.scopeBanner ? '<div style="font-size:12px;color:#fde68a;margin-top:4px;">' + esc(d.scopeBanner) + '</div>' : '') +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            (full && d.liveSheets ? '<a class="smyk690-btn" href="' + esc(d.liveSheets.smartHiringOsUrl) + '" target="_blank" rel="noopener">📊 Smart Hiring Sheet</a><a class="smyk690-btn" href="' + esc(d.liveSheets.talentOsVaultUrl) + '" target="_blank" rel="noopener">🗂️ TalentOS Vault</a>' : '') +
            '<button type="button" class="smyk690-btn emerald" onclick="window.switchHiringSubV690(\'REQUEST_FORM\')">＋ Request Trainer (72h)</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    var kpis = full
      ? '<div class="smyk690-3d-kpi-grid">' +
          '<div class="smyk690-3d-card"><div style="font-size:11px;font-weight:800;color:#2563eb;">OPEN REQUISITIONS (SLA)</div><div style="font-size:24px;font-weight:900;color:#0f172a;margin:4px 0;">' + (k.activeOpenCount || 52) + ' Active <span style="font-size:12px;color:#64748b;">(' + (k.totalRequisitions || 59) + ' Total)</span></div></div>' +
          '<div class="smyk690-3d-card"><div style="font-size:11px;font-weight:800;color:#dc2626;">REVENUE AT RISK (&gt;3D BREACH: ' + (k.slaBreachOver3dCount || 46) + ')</div><div style="font-size:24px;font-weight:900;color:#dc2626;margin:4px 0;">' + fmtRs(k.revenueAtRiskRs || 3973301) + '</div></div>' +
          '<div class="smyk690-3d-card"><div style="font-size:11px;font-weight:800;color:#059669;">TALENTOS READY BENCH</div><div style="font-size:24px;font-weight:900;color:#059669;margin:4px 0;">' + (k.talentBenchReadyCount || 117) + ' <span style="font-size:12px;color:#64748b;">/ ' + (k.totalCandidatesVault || 124) + ' Vault</span></div></div>' +
          '<div class="smyk690-3d-card"><div style="font-size:11px;font-weight:800;color:#7c3aed;">HIRING TEAM VISIBILITY</div><div style="font-size:14px;font-weight:800;color:#7c3aed;margin:6px 0;">Hemlata · Garima · Manisha · Avantika + HR/CMD</div></div>' +
        '</div>'
      : '<div class="smyk690-3d-kpi-grid">' +
          '<div class="smyk690-3d-card"><div style="font-size:11px;font-weight:800;color:#2563eb;">MY SUBMITTED REQUISITIONS</div><div style="font-size:24px;font-weight:900;color:#0f172a;margin:4px 0;">' + (d.openRequisitions || []).length + '</div></div>' +
          '<div class="smyk690-3d-card"><div style="font-size:11px;font-weight:800;color:#059669;">TARGET HIRING SLA</div><div style="font-size:24px;font-weight:900;color:#059669;margin:4px 0;">72 Hours</div></div>' +
        '</div>';

    var tabs = [
      { k: 'REQUISITIONS', l: full ? '📋 Open Requisitions (' + (d.openRequisitions || []).length + ')' : '📋 My Submitted Requisitions (' + (d.openRequisitions || []).length + ')' },
      { k: 'REQUEST_FORM', l: '➕ + Request Trainer Form' }
    ];
    if (full) {
      tabs.push({ k: 'SCORECARDS', l: '🏆 Recruiter Scorecards' });
      tabs.push({ k: 'BENCH_124', l: '🧑‍🏫 124 TalentOS Bench' });
      tabs.push({ k: 'PAYOUT_ROYALTY', l: '⚖️ 1/3rd Payout & Royalty Gate' });
    }

    var subBar = '<div class="smyk690-subtabs">' + tabs.map(function (t) {
      return '<button type="button" class="smyk690-subtab-btn' + (sub === t.k ? ' active' : '') + '" onclick="window.switchHiringSubV690(\'' + t.k + '\')">' + t.l + '</button>';
    }).join('') + '</div>';

    var body = '';
    if (sub === 'REQUEST_FORM') {
      body = buildTrainerRequestFormHtmlV690();
    } else if (sub === 'REQUISITIONS') {
      var reqs = d.openRequisitions || [];
      body = reqs.length === 0
        ? '<div class="smyk690-3d-card"><strong>No requisitions submitted by your account yet.</strong><p style="font-size:12.5px;color:#475569;">Click <strong>+ Request Trainer (72h)</strong> to submit a requisition to Hemlata, Garima, Manisha &amp; Avantika.</p><button type="button" class="smyk690-btn emerald" onclick="window.switchHiringSubV690(\'REQUEST_FORM\')">＋ Request Trainer Now</button></div>'
        : '<div class="smyk690-table-wrap"><table class="smyk690-table"><thead><tr><th>Req ID</th><th>Branch</th><th>Role &amp; Domain</th><th>Recruiter</th><th>SLA / Days</th><th>Rev at Risk</th><th>Status</th></tr></thead><tbody>' +
          reqs.map(function (r, idx) {
            return '<tr><td><strong>' + esc(r.reqId || r.id || ('REQ-' + (101 + idx))) + '</strong></td><td>' + esc(r.branch || r.center) + '</td><td><strong>' + esc(r.courseOrRole || r.role || r.position || 'Trainer') + '</strong><div style="font-size:11px;color:#64748b;">' + esc((r.hiringMode ? r.hiringMode + ' · ' : '') + (r.shiftTiming || r.domain || '')) + '</div></td><td><strong>' + esc(r.assignee || r.recruiter || 'Hemlata') + '</strong><div style="font-size:10.5px;color:#64748b;">' + esc(r.autoOwner || '') + '</div></td><td>' + Number(r.ageDays ?? r.daysOpen ?? 0) + 'd<div style="font-size:10px;color:#b91c1c;font-weight:700;">' + esc(r.slaStatus || '') + '</div></td><td style="color:#dc2626;font-weight:800;">' + fmtRs(r.revenueImpactRs ?? r.revenueAtRiskRs ?? 0) + '</td><td><span style="padding:2px 8px;border-radius:999px;background:#eff6ff;color:#1d4ed8;font-size:11px;font-weight:800;">' + esc(r.status || 'OPEN') + '</span></td></tr>';
          }).join('') +
        '</tbody></table></div>';
    } else if (sub === 'SCORECARDS') {
      body = '<div class="smyk690-table-wrap"><table class="smyk690-table"><thead><tr><th>Recruiter</th><th>Assigned Reqs</th><th>Closed / Joined</th><th>Active Pipeline</th><th>SLA Status</th></tr></thead><tbody>' +
        (d.recruiterScorecard || []).map(function (s) {
          return '<tr><td><strong>' + esc(s.recruiter || s.name) + '</strong></td><td>' + Number(s.totalAssigned || s.assigned || 0) + '</td><td><strong style="color:#059669;">' + Number(s.effectiveClosings || s.totalClosed || 0) + ' (' + esc(s.closureRatePct || 0) + '%)</strong></td><td>' + Number(s.openBacklog || s.open || 0) + '</td><td>' + Number(s.slaBreachesOver3d || 0) + ' &gt;3d SLA</td></tr>';
        }).join('') +
      '</tbody></table></div>';
    } else if (sub === 'BENCH_124') {
      body = '<div class="smyk690-table-wrap"><table class="smyk690-table"><thead><tr><th>Candidate</th><th>Role / Stack</th><th>City / Branch</th><th>Expected Pay</th><th>Stage</th></tr></thead><tbody>' +
        (d.talentBench || []).slice(0, 80).map(function (c) {
          return '<tr><td><strong>' + esc(c.name || c.fullName) + '</strong><div style="font-size:10.5px;color:#64748b;">' + esc(c.phoneMasked || '') + '</div></td><td><strong>' + esc(c.domain || c.roleTrack || '') + '</strong><div style="font-size:11px;color:#475569;">' + esc(c.skills || '') + '</div></td><td>' + esc(c.preferredLocation || c.city || '') + '</td><td>' + (c.expectedPayRs ? fmtRs(c.expectedPayRs) : esc(c.expectedPay || 'Standard')) + '</td><td><span style="padding:2px 8px;border-radius:999px;background:#dcfce7;color:#166534;font-size:11px;font-weight:800;">' + esc(c.stage || 'Ready_Bench') + '</span></td></tr>';
        }).join('') +
      '</tbody></table></div>';
    } else if (sub === 'PAYOUT_ROYALTY') {
      body = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;">' +
        '<div class="smyk690-3d-card"><div style="font-size:14px;font-weight:900;margin-bottom:8px;">⚖️ 1/3rd External Faculty Payout Guard (' + (d.extFacultyPayouts || []).length + ')</div>' +
          '<div class="smyk690-table-wrap"><table class="smyk690-table"><thead><tr><th>Faculty / Batch</th><th>Fee vs Payout</th><th>Gate</th></tr></thead><tbody>' +
            (d.extFacultyPayouts || []).slice(0, 20).map(function (p) {
              return '<tr><td><strong>' + esc(p.faculty || p.name || p.branch) + '</strong></td><td>' + esc(p.summary || fmtRs(p.payoutRs || 0)) + '</td><td>' + esc(p.status || 'Checked') + '</td></tr>';
            }).join('') +
          '</tbody></table></div></div>' +
        '<div class="smyk690-3d-card"><div style="font-size:14px;font-weight:900;margin-bottom:8px;">🤝 Franchise Royalty Hiring Gate (' + (d.royaltyHiringGates || []).length + ')</div>' +
          '<div class="smyk690-table-wrap"><table class="smyk690-table"><thead><tr><th>Partner Branch</th><th>Royalty Status</th><th>Hiring Gate</th></tr></thead><tbody>' +
            (d.royaltyHiringGates || []).slice(0, 20).map(function (g) {
              return '<tr><td><strong>' + esc(g.branch || g.center) + '</strong></td><td>' + esc(g.royaltyStatus || fmtRs(g.dueRs || 0)) + '</td><td>' + esc(g.gate || g.status || 'Cleared') + '</td></tr>';
            }).join('') +
          '</tbody></table></div></div>' +
      '</div>';
    }

    stg.innerHTML = hero + kpis + subBar + body;
  }

  window.switchHiringSubV690 = function (s) {
    S690.hiringSub = s;
    var stg = ensureMasterStageV690();
    renderHiringOsStudioV690(stg);
  };

  window.submitTrainerReqNowV690 = function () {
    var role = (document.getElementById('s690ReqRole') || {}).value || '';
    var br = (document.getElementById('s690ReqBranch') || {}).value || '';
    var dom = (document.getElementById('s690ReqDomain') || {}).value || '';
    var tim = (document.getElementById('s690ReqTiming') || {}).value || '';
    var bud = Number((document.getElementById('s690ReqBudget') || {}).value || 22000);
    var rev = Number((document.getElementById('s690ReqRevRisk') || {}).value || 65000);
    rpcV690('submitHiringRequisitionV690', [getCredsV690(), {
      roleTitle: role, branch: br, domain: dom, timing: tim, budgetRs: bud, revenueAtRiskRs: rev
    }], function (res) {
      if (!res || !res.ok) return toastV690((res && res.error) || 'Please enter Trainer Role.', true);
      toastV690(res.message, false);
      S690.hiringData = res.hiringOs || null;
      window.openSamyakV690Stage('HIRING', 'REQUISITIONS');
    });
  };

  // ==========================================================================
  // 11. FULL-PAGE BENCHMARK PLANNER (Fixes 0-0 Blank Rows & Opens in Same UI!)
  // ==========================================================================
  function renderBenchmarkPlannerFullPageV690(stg) {
    var res = S690.plannerData;
    if (!res) {
      stg.innerHTML = '<div class="smyk690-3d-card">Loading 27 Brand-Owned Branch Costs, Benchmarks &amp; This Month Revenue...</div>';
      return;
    }
    if (!res.ok) {
      stg.innerHTML = '<div class="smyk690-3d-card" style="color:#dc2626;font-weight:800;">' + esc(res.error || 'Restricted strictly to CMD login.') + '</div>';
      return;
    }
    var rows = res.rows || [];
    var totDirect = 0, totCommon = 0, totCost = 0, totBmk = 0, totRev = 0;
    rows.forEach(function (r) {
      totDirect += Number(r.directCost || 0);
      totCommon += Number(r.commonCost || 0);
      totCost += Number(r.totalCost || 0);
      totBmk += Number(r.sheetBenchmark || 0);
      totRev += Number(r.curRevenue || 0);
    });

    stg.innerHTML =
      '<div class="smyk690-energy-hero">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;position:relative;z-index:2;">' +
          '<div><div style="font-size:11px;font-weight:800;letter-spacing:0.08em;color:#fde68a;">🔒 CMD PRIVATE BENCHMARK PLANNER · FULL-PAGE VIEW (ZERO 0-0 ROWS)</div>' +
          '<div style="font-size:22px;font-weight:900;margin-top:3px;">27 Brand-Owned &amp; NCR Hubs — Direct Cost, Common Allocation &amp; Dec-2026 Benchmark</div></div>' +
          '<button type="button" class="smyk690-btn" onclick="window.goHomeV690()">← Back to Home Dashboard</button>' +
        '</div>' +
      '</div>' +
      '<div class="smyk690-3d-kpi-grid">' +
        '<div class="smyk690-3d-card"><div style="font-size:11px;font-weight:800;color:#64748b;">TOTAL MONTHLY COST FLOOR</div><div style="font-size:22px;font-weight:900;color:#0f172a;margin-top:4px;">' + fmtRs(totCost) + '</div><div style="font-size:11px;color:#64748b;">Direct ' + fmtRs(totDirect) + ' + Common ' + fmtRs(totCommon) + '</div></div>' +
        '<div class="smyk690-3d-card"><div style="font-size:11px;font-weight:800;color:#0284c7;">LIVE DECEMBER BENCHMARK</div><div style="font-size:22px;font-weight:900;color:#0284c7;margin-top:4px;">' + fmtRs(totBmk) + '</div><div style="font-size:11px;color:#059669;">Safety Buffer: +' + fmtRs(totBmk - totCost) + '</div></div>' +
        '<div class="smyk690-3d-card"><div style="font-size:11px;font-weight:800;color:#059669;">THIS MONTH REVENUE TILL DATE</div><div style="font-size:22px;font-weight:900;color:#059669;margin-top:4px;">' + fmtRs(totRev) + '</div><div style="font-size:11px;color:#64748b;">December 2026 MTD</div></div>' +
      '</div>' +
      '<div class="smyk690-table-wrap"><table class="smyk690-table"><thead><tr><th>Branch</th><th>Model</th><th>Direct Cost</th><th>Common Cost</th><th>Total Floor</th><th>Live Benchmark</th><th>Dec-26 MTD Rev</th></tr></thead><tbody>' +
        rows.map(function (r) {
          return '<tr><td><strong>' + esc(r.shortBranch || r.branch) + '</strong></td><td>' + esc(r.model) + '</td><td>' + fmtRs(r.directCost) + '</td><td>' + fmtRs(r.commonCost) + '</td><td><strong>' + fmtRs(r.totalCost) + '</strong></td><td style="color:#0284c7;font-weight:800;">' + fmtRs(r.sheetBenchmark) + '</td><td style="color:#059669;font-weight:800;">' + fmtRs(r.curRevenue) + '</td></tr>';
        }).join('') +
      '</tbody></table></div>';
  }

  // ==========================================================================
  // 12. SENTINEL (v4.6.2) & OLD-SS FILING WINDOW FULL-PAGE BRIDGE (Gaps #3 & #4)
  // ==========================================================================
  function renderSentinelAndOldSsFullPageV690(stg) {
    var g = S690.govData || { oldSsWindowState: { generalFilingMinutes: 90, allUsersGraceOverrideToday: false }, foulPlayAlerts: [] };
    var ow = g.oldSsWindowState || {};
    stg.innerHTML =
      '<div class="smyk690-energy-hero">' +
        '<div style="position:relative;z-index:2;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">' +
          '<div><div style="font-size:11px;font-weight:800;color:#fca5a5;">🚨 GOVERNANCE, FOUL-PLAY SENTINEL (v4.6.2) &amp; OLD-SS FILING WINDOW (v2.70)</div>' +
          '<div style="font-size:22px;font-weight:900;margin-top:3px;">Real-Time Phone-Unmask Guard, Duplicate UTR Blocker &amp; 90m Screenshot Rule</div></div>' +
          '<button type="button" class="smyk690-btn amber" onclick="window.quickToggleOldSsWindowV690()">⏱️ ' + (ow.allUsersGraceOverrideToday ? 'Disable Today Grace (Restore 90m)' : 'Enable Same-Day Old-SS Grace Today') + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="smyk690-table-wrap"><table class="smyk690-table"><thead><tr><th>Alert ID &amp; Time</th><th>Severity</th><th>Category</th><th>Branch / Actor</th><th>Action &amp; Detail</th></tr></thead><tbody>' +
        (g.foulPlayAlerts || []).map(function (a) {
          return '<tr><td><strong>' + esc(a.alertId) + '</strong><div style="font-size:11px;color:#64748b;">' + esc(a.ts) + '</div></td><td><span style="padding:2px 8px;border-radius:999px;background:#fef2f2;color:#b91c1c;font-weight:800;font-size:11px;">' + esc(a.severity) + '</span></td><td><strong>' + esc(a.category) + '</strong></td><td>' + esc(a.branch) + '</td><td>' + esc(a.detail) + ' (<strong>' + esc(a.status) + '</strong>)</td></tr>';
        }).join('') +
      '</tbody></table></div>';
  }

  // ==========================================================================
  // 13. FRANCHISE GAP BRIDGES (+ Request Trainer & Lazy v4.8 Intel Button!)
  // ==========================================================================
  function injectFranchiseGapBridgesV690() {
    var host = document.getElementById('smyk650FranchisePartnerWorkspace');
    if (!host) return;
    var bar = host.querySelector('.smyk650-tabs-bar');
    if (bar && !document.getElementById('smyk690FranIntelBtn')) {
      var b1 = document.createElement('button');
      b1.type = 'button';
      b1.id = 'smyk690FranIntelBtn';
      b1.className = 'smyk650-tab-btn';
      b1.innerHTML = '🧭 Onboarding Intel (v4.8)';
      b1.onclick = function () { window.launchFranchiseIntelLazyV690(); };
      bar.appendChild(b1);

      var b2 = document.createElement('button');
      b2.type = 'button';
      b2.id = 'smyk690FranReqTrainerBtn';
      b2.className = 'smyk650-tab-btn';
      b2.style.background = '#ecfdf5';
      b2.style.color = '#065f46';
      b2.innerHTML = '👩‍🏫 + Request Trainer (72h)';
      b2.onclick = function () { window.openSamyakV690Stage('HIRING', 'REQUEST_FORM'); };
      bar.appendChild(b2);
    }
  }

  // ==========================================================================
  // 14. INTERCEPT ALL LEGACY POPUP / BROKEN CALLERS -> FULL-PAGE SAME-UI V690!
  // ==========================================================================
  function bindGlobalSameUiInterceptorsV690() {
    window.openSamyakDefaultersViewV226 = function () { window.openSamyakV690Stage('STUDENTS', 'DEFAULTERS'); };
    window.openMumbaiHisabModalV37 = function () { window.openSamyakV690Stage('STUDENTS', 'CASH_HISAB'); };
    window.openCashPassbookModal = function () { window.openSamyakV690Stage('STUDENTS', 'CASH_HISAB'); };
    window.openFounderBenchmarkModalV268 = function () { window.openSamyakV690Stage('BENCHMARK'); };
    window.openFormDirectV630 = function (key) {
      var k = String(key || '').toLowerCase();
      if (k.indexOf('due') !== -1) return window.openSamyakV690Stage('FORMS', 'DUE_RECEIPT');
      if (k.indexOf('exp') !== -1 || k.indexOf('cash') !== -1) return window.openSamyakV690Stage('STUDENTS', 'CASH_HISAB');
      if (k.indexOf('hir') !== -1 || k.indexOf('train') !== -1) return window.openSamyakV690Stage('HIRING', 'REQUEST_FORM');
      if (k.indexOf('sub') !== -1) return window.openSamyakV690Stage('STUDENTS', 'SUBMITTED');
      return window.openSamyakV690Stage('FORMS', 'ADMISSION');
    };

    if (typeof window.handleMasterActionV670 === 'function' && !window.handleMasterActionV670.__v690Wrapped) {
      var origM = window.handleMasterActionV670;
      var wM = function (actionCode, itemKey) {
        if (actionCode === 'V690_LEADS_PAGE' || actionCode === 'V660_LEADS_PAGE') { window.openSamyakV690Stage('LEADS', 'WORKBENCH'); return true; }
        if (actionCode === 'V690_STUDENTS_PAGE' || actionCode === 'V660_STUDENTS_PAGE') { window.openSamyakV690Stage('STUDENTS', 'OVERVIEW'); return true; }
        if (actionCode === 'V690_HR_PAGE' || actionCode === 'V660_HR_PAGE' || actionCode === 'V660_PAYROLL_PAGE') { window.openSamyakV690Stage('HR', 'PAYROLL'); return true; }
        if (actionCode === 'V690_HIRING_PAGE' || actionCode === 'V660_HIRING_PAGE' || actionCode === 'MODULE_HIRING_FORM') { window.openSamyakV690Stage('HIRING', 'REQUISITIONS'); return true; }
        if (actionCode === 'MODULE_PARTNERS_360') { window.openSamyakV690Stage('FRANCHISE'); return true; }
        if (actionCode === 'MODULE_ADMISSION_FORM') { window.openSamyakV690Stage('FORMS', 'ADMISSION'); return true; }
        if (actionCode === 'MODULE_DUE_FORM') { window.openSamyakV690Stage('FORMS', 'DUE_RECEIPT'); return true; }
        if (actionCode === 'MODULE_EXPENSE_FORM' || actionCode === 'V660_HISAB_PAGE') { window.openSamyakV690Stage('STUDENTS', 'CASH_HISAB'); return true; }
        return origM.apply(this, arguments);
      };
      wM.__v690Wrapped = true;
      window.handleMasterActionV670 = wM;
    }

    // Intercept clicks on any legacy "+ Request Trainer" button anywhere in DOM!
    if (!document.__smyk690TrainerClickBound) {
      document.__smyk690TrainerClickBound = true;
      document.addEventListener('click', function (ev) {
        var btn = ev.target && ev.target.closest ? ev.target.closest('button, a') : null;
        if (!btn) {
          closeMenuV690();
          return;
        }
        if (btn.id && btn.id.indexOf('smyk690') === 0) return;
        var tx = String(btn.textContent || '').trim();
        if (/^\+?\s*Request\s+Trainer/i.test(tx)) {
          ev.preventDefault();
          ev.stopPropagation();
          window.openSamyakV690Stage('HIRING', 'REQUEST_FORM');
        } else if (/Defaulters/i.test(tx) && tx.length < 28 && !btn.closest('#smyk690MasterStage')) {
          ev.preventDefault();
          ev.stopPropagation();
          window.openSamyakV690Stage('STUDENTS', 'DEFAULTERS');
        }
      }, true);
    }

    // Bind Top-Left Logo -> Home V690
    var hLogo = document.getElementById('headerLogo');
    if (hLogo && hLogo.getAttribute('data-v690-crest') !== '1') {
      hLogo.setAttribute('data-v690-crest', '1');
      hLogo.src = '/samyak-crest-192.png';
      hLogo.style.display = 'block';
    }
    var brand = document.getElementById('topBrandGroupV123');
    if (brand) {
      brand.onclick = function (ev) {
        if (ev && ev.preventDefault) ev.preventDefault();
        window.goHomeV690();
      };
    }

    // Keep Franchise Partner 360 visible when active & inject gap bridges
    if (S690.activeTop === 'FRANCHISE') {
      var fp = document.getElementById('smyk650FranchisePartnerWorkspace');
      if (fp) {
        fp.classList.add('smyk-v670-active-stage');
        fp.style.display = 'block';
        injectFranchiseGapBridgesV690();
      }
    }
  }

  function bootStudioV690() {
    bindGlobalSameUiInterceptorsV690();
    renderTopNavBarV690();
    renderRightEdgeWidgetV690();
    mountHomeThreePillarRankingsV690();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(bootStudioV690, 120); });
  } else {
    setTimeout(bootStudioV690, 120);
  }
  setInterval(function () {
    bindGlobalSameUiInterceptorsV690();
    renderTopNavBarV690();
    renderRightEdgeWidgetV690();
    if (S690.activeTop === 'HOME') mountHomeThreePillarRankingsV690();
  }, 1200);
})();
