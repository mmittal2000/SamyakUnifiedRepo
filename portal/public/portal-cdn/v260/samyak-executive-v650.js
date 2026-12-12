/* ==========================================================================
 * Samyak One Portal — v6.5.0 Executive Bento UI, Favicon Lock,
 * Unified Franchise & Partners 4-Dashboard Suite & CMD Unit Economics Engine
 * ========================================================================== */
(function () {
  if (window.__SMYK_EXEC_V650_MOUNTED__) return;
  window.__SMYK_EXEC_V650_MOUNTED__ = true;

  var S650 = {
    fpTab: '',
    fpBranch: '',
    fpSearch: '',
    fpData: null,
    fpLoading: false,
    cmdEconCache: null,
    myActionsView: 'WAITING' // WAITING | MY_TASKS | WATCHLIST | AUTO_LOG
  };

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fmtRs(n) {
    var v = Math.round(Number(n || 0));
    var sign = v < 0 ? '-' : '';
    return sign + '₹' + Math.abs(v).toLocaleString('en-IN');
  }

  function fmtCrLakh(n) {
    var v = Number(n || 0);
    var abs = Math.abs(v);
    var sign = v < 0 ? '-' : '';
    if (abs >= 10000000) return sign + '₹' + (abs / 10000000).toFixed(2) + ' Cr';
    if (abs >= 100000) return sign + '₹' + (abs / 100000).toFixed(2) + 'L';
    return fmtRs(v);
  }

  function getCredsV650() {
    if (window.__smykActiveCredsV630 && window.__smykActiveCredsV630.sessionToken) {
      return window.__smykActiveCredsV630;
    }
    try {
      var raw = localStorage.getItem('samyak_one_session_v59') || sessionStorage.getItem('samyak_one_session_v59') || localStorage.getItem('samyak_portal_creds_v1');
      if (raw) {
        var p = JSON.parse(raw);
        if (p && p.sessionToken) return p;
      }
    } catch (_e) {}
    if (window.state && window.state.creds && window.state.creds.sessionToken) return window.state.creds;
    var u = window.__smykLastLoginUser || (window.state && window.state.user) || {};
    return { email: u.realEmail || u.email || '', sessionToken: localStorage.getItem('smyk_session_token') || '', impersonateEmail: u.isImpersonating ? u.email : '' };
  }

  function getUserV650() {
    return window.__smykLastLoginUser || (window.state && window.state.user) || null;
  }

  function isRealCmdV650() {
    var u = getUserV650();
    var cr = getCredsV650();
    if (!u || u.isImpersonating) return false;
    if (cr && (cr.impersonateEmail || cr.viewAsEmail)) return false;
    return String(u.realEmail || u.email || '').trim().toLowerCase() === 'mmittal2000@gmail.com';
  }

  function callRpcV650(fnName, args, cb, errCb) {
    fetch('/api/v34/rpc/' + encodeURIComponent(fnName), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ args: args || [] })
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && d.ok === false && d.rpcError) {
          if (errCb) errCb(d.rpcError);
          return;
        }
        var res = (d && Object.prototype.hasOwnProperty.call(d, 'rpcResult')) ? d.rpcResult : d;
        if (cb) cb(res);
      })
      .catch(function (e) { if (errCb) errCb(e && e.message ? e.message : String(e)); });
  }

  // ---------------------------------------------------------------------------
  // 1. PERMANENT OFFICIAL SAMYAK CREST FAVICON LOCK (Rule #17)
  // ---------------------------------------------------------------------------
  function enforcePermanentSamyakFaviconV650() {
    if (!document.head) return;
    var desiredHref = '/favicon-32x32.png?v=652';
    var existing = document.head.querySelectorAll('link[rel*="icon"]');
    var hasPrimary = false;
    for (var i = 0; i < existing.length; i++) {
      var href = String(existing[i].getAttribute('href') || '');
      if (href.indexOf('drive.google.com') !== -1 || href.indexOf('gstatic') !== -1 || !href) {
        existing[i].setAttribute('href', desiredHref);
        existing[i].setAttribute('type', 'image/png');
      }
      if (href.indexOf('/favicon-32x32.png') !== -1) hasPrimary = true;
    }
    if (!hasPrimary) {
      var lnk = document.createElement('link');
      lnk.rel = 'icon';
      lnk.type = 'image/png';
      lnk.sizes = '32x32';
      lnk.href = desiredHref;
      document.head.appendChild(lnk);
    }
    if (!document.head.querySelector('link[rel="apple-touch-icon"]')) {
      var alnk = document.createElement('link');
      alnk.rel = 'apple-touch-icon';
      alnk.sizes = '180x180';
      alnk.href = '/apple-touch-icon.png?v=652';
      document.head.appendChild(alnk);
    }
  }

  // ---------------------------------------------------------------------------
  // 2. WIRE ALL GLOBAL BRIDGES SO ZERO BUTTONS FAIL SILENTLY
  // ---------------------------------------------------------------------------
  function wireGlobalFunctionBridgesV650() {
    if (!window.openAccountViewAsModalV490 && typeof window.openAccountAndViewAsModalV490 === 'function') {
      window.openAccountViewAsModalV490 = window.openAccountAndViewAsModalV490;
    }
    if (!window.openCmdControlCockpitV490 && typeof window.openCmdSystemControlCenterV490 === 'function') {
      window.openCmdControlCockpitV490 = window.openCmdSystemControlCenterV490;
    }
    if (!window.cycleDensityModeV490) {
      window.cycleDensityModeV490 = function () {
        if (typeof window.toggleCompactUiModeV490 === 'function') window.toggleCompactUiModeV490();
      };
    }
    if (!window.openSamyakPrideAcademy38 && typeof window.openSamyak3DayAcademy37 === 'function') {
      window.openSamyakPrideAcademy38 = window.openSamyak3DayAcademy37;
    }
    window.openConfidentialPartnerLedgerModalV42 = function () {
      window.openFranchisePartnersHubV650('ROYALTY_LEDGER');
    };
    window.openPartnerWorkspaceV45 = function (subTab) {
      window.openFranchisePartnersHubV650(subTab || '');
    };
  }

  // ---------------------------------------------------------------------------
  // 3. TOP-RIGHT `⌘K Search` PILL IN .header-right
  // ---------------------------------------------------------------------------
  function ensureTopCmdKButtonV650() {
    var u = getUserV650();
    var topBar = document.querySelector('.top-bar');
    if (!u || !u.email || !topBar) return;
    var hdrRight = topBar.querySelector('.header-right');
    if (!hdrRight) return;
    var btn = document.getElementById('smyk650TopCmdKBtn');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'smyk650TopCmdKBtn';
      btn.title = 'Quick Search Students, 177 Courses & Modules (⌘K / Ctrl+K)';
      btn.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg><span>Search</span><kbd>⌘K</kbd>';
      btn.onclick = function (ev) {
        if (ev && ev.stopPropagation) ev.stopPropagation();
        if (typeof window.openAppleSpotlightCmdKV660 === 'function') {
          window.openAppleSpotlightCmdKV660('');
        } else if (typeof window.openSamyakErpPageV660 === 'function') {
          window.openSamyakErpPageV660('STUDENT_360');
        }
      };
      hdrRight.insertBefore(btn, hdrRight.firstChild);
    }
  }

  // ---------------------------------------------------------------------------
  // 4. EXECUTIVE 4-CARD BENTO KPI STRIP ON HOME DASHBOARD
  // ---------------------------------------------------------------------------
  function buildSvgRing(pct, strokeHex) {
    var p = Math.max(0, Math.min(100, Math.round(Number(pct || 0))));
    var r = 18;
    var c = 2 * Math.PI * r;
    var off = c - (p / 100) * c;
    return '<svg width="46" height="46" viewBox="0 0 46 46" style="flex-shrink:0;">' +
      '<circle cx="23" cy="23" r="' + r + '" fill="none" stroke="#eef2f6" stroke-width="4.5"/>' +
      '<circle cx="23" cy="23" r="' + r + '" fill="none" stroke="' + strokeHex + '" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '" transform="rotate(-90 23 23)"/>' +
      '<text x="23" y="26.5" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0f172a">' + p + '%</text>' +
    '</svg>';
  }

  function enhanceExecutiveDashboardBentoV650() {
    var hero = document.getElementById('smyk510ExecSalesHero');
    if (!hero || hero.style.display === 'none') return;
    var pillar = (document.body && document.body.getAttribute('data-smyk-pillar')) || 'DASHBOARD';
    if (pillar !== 'DASHBOARD') return;

    // Fetch CMD Franchise Unit Economics quietly once for CMD's Dashboard Bento card
    if (isRealCmdV650() && !S650.cmdEconCache && !S650._fetchingCmdEcon) {
      S650._fetchingCmdEcon = true;
      callRpcV650('getCmdFranchiseEconomicsV650', [getCredsV650()], function (res) {
        S650._fetchingCmdEcon = false;
        if (res && res.ok && res.cmdUnitEconomics) {
          S650.cmdEconCache = res.cmdUnitEconomics;
          enhanceExecutiveDashboardBentoV650();
        }
      }, function () { S650._fetchingCmdEcon = false; });
    }

    var bento = document.getElementById('smyk650ExecBentoTop');
    if (!bento) {
      bento = document.createElement('div');
      bento.id = 'smyk650ExecBentoTop';
      hero.insertBefore(bento, hero.firstChild);
    }

    // Update Franchise button text inside hero to unified "Franchise & Partners →"
    var oldBtns = hero.querySelectorAll('button');
    for (var b = 0; b < oldBtns.length; b++) {
      var tx = String(oldBtns[b].textContent || '').trim();
      if (tx === 'Partners 360 →') {
        oldBtns[b].textContent = 'Franchise →';
        oldBtns[b].onclick = function () { window.openFranchisePartnersHubV650('OVERVIEW'); };
      } else if (tx === 'Onboarding Go-Live ↗') {
        oldBtns[b].textContent = isRealCmdV650() ? '👑 Sales & Support P&L →' : 'Launch Pipeline ↗';
        oldBtns[b].onclick = function () { window.openFranchisePartnersHubV650(isRealCmdV650() ? 'CMD_ECONOMICS' : 'SALES'); };
      }
    }

    var badges = window.__smykV6BadgeCounts || { myActions: 0, teamActions: 0 };
    var isCmd = isRealCmdV650();
    var econ = S650.cmdEconCache;

    var card3Html = '';
    if (isCmd) {
      var sNet = econ ? econ.salesEngine.monthlyNetProfitRs : 258375;
      var pNet = econ ? econ.supportEngine.monthlyNetCashRs : 226975;
      var roas = econ ? econ.salesEngine.roasMultiple : 1.73;
      card3Html =
        '<div class="smyk650-bento-card royal" style="cursor:pointer;" onclick="window.openFranchisePartnersHubV650(\'CMD_ECONOMICS\')" title="CMD Private: Inspect Franchise Sales vs Support Cost &amp; Revenue P&amp;L">' +
          '<div class="smyk650-eyebrow"><span>👑 CMD · Franchise Unit P&amp;L</span><span style="padding:2px 7px;border-radius:999px;background:#eef2ff;color:#4338ca;font-size:10px;">CMD ONLY</span></div>' +
          '<div class="smyk650-big-num" style="color:#312e81;">+' + fmtCrLakh(sNet + pNet) + '<span style="font-size:13px;font-weight:600;color:#64748b;"> /mo net</span></div>' +
          '<div class="smyk650-sub-row">' +
            '<span>Sales: <b style="color:#4f46e5;">+' + fmtCrLakh(sNet) + '</b> (' + roas + 'x)</span>' +
            '<span>Support: <b style="color:#059669;">+' + fmtCrLakh(pNet) + '</b> →</span>' +
          '</div>' +
        '</div>';
    } else {
      card3Html =
        '<div class="smyk650-bento-card emerald" style="cursor:pointer;" onclick="if(window.openGreenTieTrackerV531)window.openGreenTieTrackerV531(\'MY_TIE\')">' +
          '<div class="smyk650-eyebrow"><span>👔 Daily Green Tie Pulse</span><span style="color:#059669;">Live Streak</span></div>' +
          '<div class="smyk650-big-num">3 Focus Steps</div>' +
          '<div class="smyk650-sub-row"><span>Tick daily role goals</span><span style="color:#059669;font-weight:700;">Open Tracker →</span></div>' +
        '</div>';
    }

    var sig = String(badges.myActions) + '|' + String(badges.teamActions) + '|' + String(isCmd) + '|' + String(Boolean(econ));
    if (bento.getAttribute('data-sig') === sig) return;
    bento.setAttribute('data-sig', sig);

    bento.innerHTML =
      '<div class="smyk650-bento-card" style="cursor:pointer;" onclick="if(window.openSamyakErpPageV660)window.openSamyakErpPageV660(\'STUDENTS\');else if(window.openStudent360WorkspaceV610)window.openStudent360WorkspaceV610(\'\')">' +
        '<div class="smyk650-eyebrow"><span>🎓 Students &amp; Student 360°</span><span style="color:#0066cc;">Live SQL Indexed</span></div>' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:4px;">' +
          '<div><div class="smyk650-big-num" style="margin:2px 0;font-size:23px;">1-Search Actions</div><div style="font-size:12px;color:#64748b;">Dues · Books · Certs · Transfer</div></div>' +
          buildSvgRing(100, '#0066cc') +
        '</div>' +
      '</div>' +
      '<div class="smyk650-bento-card emerald" style="cursor:pointer;" onclick="window.openFranchisePartnersHubV650(\'OVERVIEW\')">' +
        '<div class="smyk650-eyebrow"><span>🤝 Franchise</span><span style="color:#059669;">Unified Hub</span></div>' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:4px;">' +
          '<div><div class="smyk650-big-num" style="margin:2px 0;font-size:23px;">116 Agreements</div><div style="font-size:12px;color:#64748b;">Sales · 74 Operating · Royalty</div></div>' +
          buildSvgRing(71, '#059669') +
        '</div>' +
      '</div>' +
      card3Html +
      '<div class="smyk650-bento-card amber" style="cursor:pointer;" onclick="if(window.openMyActionsV510)window.openMyActionsV510()">' +
        '<div class="smyk650-eyebrow"><span>⚡ Decisions &amp; Auto-Triage</span><span style="color:#d97706;">Zero Noise</span></div>' +
        '<div class="smyk650-big-num">' + (badges.myActions || 0) + ' <span style="font-size:14px;font-weight:600;color:#64748b;">Waiting On You</span></div>' +
        '<div class="smyk650-sub-row"><span>Team Queue: <b>' + (badges.teamActions || 0) + '</b></span><span style="color:#0066cc;font-weight:700;">Review Hub →</span></div>' +
      '</div>';
  }

  // ---------------------------------------------------------------------------
  // 5. UNIFIED 4-DASHBOARD `🤝 FRANCHISE & PARTNERS` WORKSPACE (#smyk650FranchisePartnerWorkspace)
  // ---------------------------------------------------------------------------
  window.openFranchisePartnersHubV650 = function (optTab, optBranch) {
    if (typeof window.smykV600CloseAllOverlays === 'function') window.smykV600CloseAllOverlays();
    var appEl = document.getElementById('portalApp') || document.body;
    ['smyk660UnifiedPageStage', 'smyk510MyActionsPanel', 'smyk510TeamActionsPanel', 'smyk510Tasks4DPanel', 'smyk490DependsOnMePanel', 'ws-partner-v44'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });
    if (window.state) window.state.workspace = 'partner';
    if (typeof window.__setS510ActivePillarV660 === 'function') window.__setS510ActivePillarV660('PARTNER_360');
    if (document.body) {
      document.body.setAttribute('data-smyk-pillar', 'PARTNER_360');
      document.body.setAttribute('data-smyk-active-view', 'PARTNER_360');
    }

    var mapTab = {
      OVERVIEW: 'SUPPORT',
      PARTNER_360: 'SUPPORT',
      STUDENTS: 'SUPPORT',
      CERTS_COURSES: 'SUPPORT',
      LEADS_HIRING: 'SUPPORT',
      FRANCHISE_INTEL: 'SALES',
      SALES: 'SALES',
      SUPPORT: 'SUPPORT',
      ROYALTY_ORDERS: 'ROYALTY_LEDGER',
      ROYALTY_LEDGER: 'ROYALTY_LEDGER',
      CMD_ECONOMICS: 'CMD_ECONOMICS'
    };
    if (optTab && mapTab[optTab]) {
      S650.fpTab = mapTab[optTab];
    } else if (!S650.fpTab) {
      S650.fpTab = isRealCmdV650() ? 'CMD_ECONOMICS' : 'SUPPORT';
    }
    if (optBranch !== undefined) S650.fpBranch = optBranch;

    var host = document.getElementById('smyk650FranchisePartnerWorkspace');
    if (!host) {
      host = document.createElement('section');
      host.id = 'smyk650FranchisePartnerWorkspace';
      appEl.insertBefore(host, appEl.firstChild);
    }
    host.style.display = 'block';
    if (typeof window.activateCustomStageV670 === 'function') { window.activateCustomStageV670('smyk650FranchisePartnerWorkspace', 'PARTNER_360', 'PARTNERS_360'); }
    host.classList.add('smyk-v670-active-stage');
    renderFranchisePartnersWorkspaceV650();
    loadFranchisePartnersDataV650(S650.fpBranch);
  };

  window.switchFranchisePartnersTabV650 = function (tab) {
    S650.fpTab = tab;
    renderFranchisePartnersWorkspaceV650();
  };

  window.changeFpCenterFilterV650 = function (branchVal) {
    S650.fpBranch = branchVal;
    loadFranchisePartnersDataV650(branchVal);
  };

  window.onFpSearchInputV650 = function (val) {
    S650.fpSearch = String(val || '');
    renderFranchisePartnersWorkspaceV650();
  };

  window.promptSaveCmdCostLineV650 = function (costId, track, curTitle, curCategory, curRs, curNotes) {
    if (!isRealCmdV650()) return;
    var title = curTitle || window.prompt('Enter Cost Line Title (' + track + '):', track === 'SALES' ? 'Regional Investor Meet / Campaign' : 'Partner Faculty Support');
    if (!title || !title.trim()) return;
    var amtStr = window.prompt('Monthly Cost in ₹ for "' + title.trim() + '":', String(curRs || 25000));
    if (amtStr === null) return;
    var amt = Math.max(0, Math.round(Number(String(amtStr).replace(/[₹,\s]/g, '')) || 0));
    var notes = curNotes !== undefined ? curNotes : (window.prompt('Optional Remarks / Allocation Basis:', '') || '');
    callRpcV650('saveCmdFranchiseCostLineV650', [getCredsV650(), {
      costId: costId || ('COST_' + track + '_' + Date.now()),
      track: track,
      category: curCategory || (track === 'SALES' ? 'Sales Spend' : 'Support Allocation'),
      title: title.trim(),
      monthlyRs: amt,
      notes: notes
    }], function (res) {
      if (res && res.ok && res.cmdUnitEconomics) {
        S650.cmdEconCache = res.cmdUnitEconomics;
        if (S650.fpData) S650.fpData.cmdUnitEconomics = res.cmdUnitEconomics;
        renderFranchisePartnersWorkspaceV650();
      }
    });
  };

  function loadFranchisePartnersDataV650(branchOverride) {
    S650.fpLoading = true;
    callRpcV650('getUnifiedFranchisePartnersWorkspaceV650', [getCredsV650(), { branch: branchOverride || '' }], function (res) {
      S650.fpLoading = false;
      if (res && res.ok) {
        S650.fpData = res;
        if (res.cmdUnitEconomics) S650.cmdEconCache = res.cmdUnitEconomics;
        if (S650.fpTab === 'CMD_ECONOMICS' && !(res.viewer && res.viewer.isCmdOnly)) {
          S650.fpTab = (res.viewer && res.viewer.canSeeSalesDashboard) ? 'SALES' : 'SUPPORT';
        }
        renderFranchisePartnersWorkspaceV650();
      }
    }, function () {
      S650.fpLoading = false;
      renderFranchisePartnersWorkspaceV650();
    });
  }

  function renderFranchisePartnersWorkspaceV650() {
    var host = document.getElementById('smyk650FranchisePartnerWorkspace');
    if (!host || host.style.display === 'none') return;

    var d = S650.fpData;
    var viewer = (d && d.viewer) || { isCmdOnly: isRealCmdV650(), canSeeSalesDashboard: !Boolean(getUserV650() && /partner/i.test(getUserV650().role || '')), canSeeAllPartners: true };
    var tab = S650.fpTab || (viewer.isCmdOnly ? 'CMD_ECONOMICS' : 'SUPPORT');
    if (tab === 'CMD_ECONOMICS' && !viewer.isCmdOnly) tab = 'SUPPORT';
    if (tab === 'SALES' && !viewer.canSeeSalesDashboard) tab = 'SUPPORT';

    var sw = (d && d.supportWorkspace) || {};
    var sd = (d && d.salesDashboard) || null;
    var econ = (d && d.cmdUnitEconomics) || (viewer.isCmdOnly ? S650.cmdEconCache : null);

    var tabsHtml =
      '<div class="smyk650-tabs-bar">' +
        (viewer.isCmdOnly ? '<button type="button" class="smyk650-tab-btn cmd-private' + (tab === 'CMD_ECONOMICS' ? ' active' : '') + '" onclick="window.switchFranchisePartnersTabV650(\'CMD_ECONOMICS\')">👑 CMD Only · Sales vs Support P&amp;L</button>' : '') +
        (viewer.canSeeSalesDashboard ? '<button type="button" class="smyk650-tab-btn' + (tab === 'SALES' ? ' active' : '') + '" onclick="window.switchFranchisePartnersTabV650(\'SALES\')">🚀 Franchise Sales Dashboard</button>' : '') +
        '<button type="button" class="smyk650-tab-btn' + (tab === 'SUPPORT' ? ' active' : '') + '" onclick="window.switchFranchisePartnersTabV650(\'SUPPORT\')">🏢 Partner Support &amp; Centers (' + (((sw.partnerDirectory || []).length) || 116) + ')</button>' +
        '<button type="button" class="smyk650-tab-btn' + (tab === 'ROYALTY_LEDGER' ? ' active' : '') + '" onclick="window.switchFranchisePartnersTabV650(\'ROYALTY_LEDGER\')">💳 Royalty, Books &amp; Exam Orders</button>' +
      '</div>';

    var bodyHtml = '';
    if (!d && S650.fpLoading) {
      bodyHtml = '<div style="padding:42px;text-align:center;color:#64748b;font-weight:600;">Loading Unified Franchise Sales, Partner Support &amp; Network Intelligence...</div>';
    } else if (tab === 'CMD_ECONOMICS' && viewer.isCmdOnly) {
      if (!econ) {
        bodyHtml = '<div style="padding:36px;text-align:center;color:#4f46e5;font-weight:700;">Loading CMD Private Sales vs. Support Unit Economics...</div>';
      } else {
        var ch = econ.combinedHeadline || {};
        var se = econ.salesEngine || {};
        var pe = econ.supportEngine || {};
        var salesBarPct = Math.min(100, Math.round((se.monthlyCostRs / Math.max(1, se.monthlyRevCashRs)) * 100));
        var suppBarPct = Math.min(100, Math.round((pe.monthlyCostRs / Math.max(1, pe.monthlyRevCashRs)) * 100));

        bodyHtml =
          '<div style="padding:14px 18px;border-radius:16px;background:linear-gradient(135deg,#1e1b4b 0%,#312e81 60%,#0f172a 100%);color:#ffffff;margin-bottom:18px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px;">' +
            '<div>' +
              '<div style="font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#a5b4fc;">🔒 Strictly Private to Manish Mittal (CMD) · Hidden from All 281 Other Accounts</div>' +
              '<div style="font-size:19px;font-weight:800;margin-top:3px;">Franchise Sales Engine vs. Partner Support Engine — Monthly Cost, Revenue &amp; Margin Analysis</div>' +
            '</div>' +
            '<div style="display:flex;gap:18px;flex-wrap:wrap;">' +
              '<div><div style="font-size:11px;color:#cbd5e1;">Combined Monthly Inflow</div><div style="font-size:20px;font-weight:800;">' + fmtRs(ch.monthlyTotalRevCashRs) + '</div></div>' +
              '<div><div style="font-size:11px;color:#cbd5e1;">Combined Monthly Cost</div><div style="font-size:20px;font-weight:800;color:#fca5a5;">' + fmtRs(ch.monthlyTotalCostRs) + '</div></div>' +
              '<div><div style="font-size:11px;color:#6ee7b7;">Net Cash Contribution</div><div style="font-size:20px;font-weight:800;color:#34d399;">+' + fmtRs(ch.monthlyNetContributionCashRs) + ' (' + ch.combinedMarginPct + '%)</div></div>' +
              '<div><div style="font-size:11px;color:#fde68a;">Receivable Unlock Pool</div><div style="font-size:20px;font-weight:800;color:#fbbf24;">' + fmtCrLakh(ch.totalReceivableUnlockPoolRs) + '</div></div>' +
            '</div>' +
          '</div>' +

          '<div class="smyk650-pnl-split">' +
            /* LEFT: FRANCHISE SALES COST vs REVENUE */
            '<div class="smyk650-pnl-panel sales">' +
              '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:12px;">' +
                '<div>' +
                  '<div style="font-size:11.5px;font-weight:800;color:#4f46e5;text-transform:uppercase;letter-spacing:0.05em;">🚀 Track 1 · Franchise Sales (New Sign-Ups)</div>' +
                  '<div style="font-size:24px;font-weight:800;color:#0f172a;margin-top:2px;">+' + fmtRs(se.monthlyNetProfitRs) + '<span style="font-size:13px;font-weight:600;color:#64748b;"> /mo net (' + se.marginPct + '% margin)</span></div>' +
                '</div>' +
                '<button type="button" class="smyk650-pill-btn primary" onclick="window.promptSaveCmdCostLineV650(\'\',\'SALES\',\'\',\'Sales Spend\',25000,\'\')">+ Add Sales Cost</button>' +
              '</div>' +
              '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px;">' +
                '<div style="padding:10px;border-radius:12px;background:#eef2ff;"><div style="font-size:10.5px;color:#4338ca;font-weight:700;">MONTHLY SIGN-UP CASH</div><div style="font-size:16px;font-weight:800;color:#1e1b4b;">' + fmtRs(se.monthlyRevCashRs) + '</div><div style="font-size:10.5px;color:#64748b;">2026 Cohort: ' + fmtCrLakh(se.annualRevCashRs) + '</div></div>' +
                '<div style="padding:10px;border-radius:12px;background:#fff1f2;"><div style="font-size:10.5px;color:#be123c;font-weight:700;">MONTHLY SALES COST</div><div style="font-size:16px;font-weight:800;color:#881337;">' + fmtRs(se.monthlyCostRs) + '</div><div style="font-size:10.5px;color:#64748b;">ROAS: <b>' + se.roasMultiple + 'x</b></div></div>' +
                '<div style="padding:10px;border-radius:12px;background:#f0fdf4;"><div style="font-size:10.5px;color:#15803d;font-weight:700;">CAC vs AVG REALIZED</div><div style="font-size:15px;font-weight:800;color:#065f46;">' + fmtCrLakh(se.cacPerFranchiseRs) + ' CAC</div><div style="font-size:10.5px;color:#64748b;">Avg Cash: ' + fmtCrLakh(se.avgRealizedSignUpFeeRs) + '</div></div>' +
              '</div>' +
              '<div style="margin-bottom:12px;">' +
                '<div style="display:flex;justify-content:space-between;font-size:11.5px;color:#475569;margin-bottom:4px;"><span>Cost-to-Sales-Cash Ratio (' + salesBarPct + '%)</span><span>165 Deals Collected: <b>' + fmtCrLakh(se.historical165CashRs) + '</b> · Sign-Up Due: <b style="color:#b45309;">' + fmtCrLakh(se.signUpReceivableRs) + '</b></span></div>' +
                '<div style="height:8px;border-radius:999px;background:#e0e7ff;overflow:hidden;"><div style="height:100%;width:' + (100 - salesBarPct) + '%;background:linear-gradient(90deg,#4f46e5,#818cf8);"></div></div>' +
              '</div>' +
              '<div style="font-size:11.5px;font-weight:700;color:#475569;margin-bottom:6px;">Monthly Sales Cost Breakdown (Click Edit to adjust live):</div>' +
              (se.costLines || []).map(function (c) {
                return '<div class="smyk650-cost-row">' +
                  '<div style="min-width:0;"><div style="font-weight:700;color:#0f172a;">' + esc(c.title) + '</div><div style="font-size:11px;color:#64748b;">' + esc(c.category) + (c.notes ? (' · ' + esc(c.notes)) : '') + '</div></div>' +
                  '<div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">' +
                    '<strong style="font-size:13.5px;color:#0f172a;">' + fmtRs(c.monthlyRs) + '/mo</strong>' +
                    '<button type="button" class="smyk650-pill-btn" onclick="window.promptSaveCmdCostLineV650(\'' + esc(c.costId) + '\',\'SALES\',\'' + esc(c.title).replace(/\'/g, '') + '\',\'' + esc(c.category).replace(/\'/g, '') + '\',' + Number(c.monthlyRs || 0) + ',\'' + esc(c.notes || '').replace(/\'/g, '') + '\')">Edit</button>' +
                  '</div>' +
                '</div>';
              }).join('') +
            '</div>' +

            /* RIGHT: PARTNER SUPPORT COST vs REVENUE */
            '<div class="smyk650-pnl-panel support">' +
              '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:12px;">' +
                '<div>' +
                  '<div style="font-size:11.5px;font-weight:800;color:#059669;text-transform:uppercase;letter-spacing:0.05em;">🛡️ Track 2 · Partner Support &amp; Royalty (' + pe.activeCenters + ' Active / ' + pe.operatingCenters74 + ' Operating)</div>' +
                  '<div style="font-size:24px;font-weight:800;color:#0f172a;margin-top:2px;">+' + fmtRs(pe.monthlyNetCashRs) + '<span style="font-size:13px;font-weight:600;color:#64748b;"> /mo cash net (+' + fmtRs(pe.monthlyNetBilledRs) + ' billed)</span></div>' +
                '</div>' +
                '<button type="button" class="smyk650-pill-btn primary" style="background:#059669;border-color:#059669;" onclick="window.promptSaveCmdCostLineV650(\'\',\'SUPPORT\',\'\',\'Support Allocation\',20000,\'\')">+ Add Support Cost</button>' +
              '</div>' +
              '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px;">' +
                '<div style="padding:10px;border-radius:12px;background:#ecfdf5;"><div style="font-size:10.5px;color:#047857;font-weight:700;">MONTHLY ROYALTY CASH</div><div style="font-size:16px;font-weight:800;color:#064e3b;">' + fmtRs(pe.monthlyRevCashRs) + '</div><div style="font-size:10.5px;color:#64748b;">Billed: ' + fmtRs(pe.monthlyRevBilledRs) + ' (' + pe.collectionEfficiencyPct + '%)</div></div>' +
                '<div style="padding:10px;border-radius:12px;background:#fff1f2;"><div style="font-size:10.5px;color:#be123c;font-weight:700;">MONTHLY SUPPORT COST</div><div style="font-size:16px;font-weight:800;color:#881337;">' + fmtRs(pe.monthlyCostRs) + '</div><div style="font-size:10.5px;color:#64748b;">Cash Margin: <b>' + pe.marginCashPct + '%</b></div></div>' +
                '<div style="padding:10px;border-radius:12px;background:#eff6ff;"><div style="font-size:10.5px;color:#1d4ed8;font-weight:700;">PER ACTIVE CENTER / MO</div><div style="font-size:15px;font-weight:800;color:#1e3a8a;">' + fmtRs(pe.royaltyCashPerActiveCenterRs) + ' Rev</div><div style="font-size:10.5px;color:#64748b;">vs ' + fmtRs(pe.supportCostPerActiveCenterRs) + ' Cost</div></div>' +
              '</div>' +
              '<div style="margin-bottom:12px;">' +
                '<div style="display:flex;justify-content:space-between;font-size:11.5px;color:#475569;margin-bottom:4px;"><span>Support Cost vs Collected Royalty (' + suppBarPct + '%)</span><span>12M Paid: <b>' + fmtCrLakh(pe.fyVerifiedPaidRs) + '</b> · Net Royalty Due: <b style="color:#b91c1c;">' + fmtCrLakh(pe.netRoyaltyReceivableRs) + '</b></span></div>' +
                '<div style="height:8px;border-radius:999px;background:#d1fae5;overflow:hidden;"><div style="height:100%;width:' + (100 - suppBarPct) + '%;background:linear-gradient(90deg,#059669,#34d399);"></div></div>' +
              '</div>' +
              '<div style="font-size:11.5px;font-weight:700;color:#475569;margin-bottom:6px;">Monthly Support Cost Breakdown (Click Edit to adjust live):</div>' +
              (pe.costLines || []).map(function (c) {
                return '<div class="smyk650-cost-row">' +
                  '<div style="min-width:0;"><div style="font-weight:700;color:#0f172a;">' + esc(c.title) + '</div><div style="font-size:11px;color:#64748b;">' + esc(c.category) + (c.notes ? (' · ' + esc(c.notes)) : '') + '</div></div>' +
                  '<div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">' +
                    '<strong style="font-size:13.5px;color:#0f172a;">' + fmtRs(c.monthlyRs) + '/mo</strong>' +
                    '<button type="button" class="smyk650-pill-btn" onclick="window.promptSaveCmdCostLineV650(\'' + esc(c.costId) + '\',\'SUPPORT\',\'' + esc(c.title).replace(/\'/g, '') + '\',\'' + esc(c.category).replace(/\'/g, '') + '\',' + Number(c.monthlyRs || 0) + ',\'' + esc(c.notes || '').replace(/\'/g, '') + '\')">Edit</button>' +
                  '</div>' +
                '</div>';
              }).join('') +
            '</div>' +
          '</div>';
      }
    } else if (tab === 'SALES' && sd) {
      var sk = sd.kpis || {};
      var deals = sd.onboardingDeals || [];
      var bySrc = sd.bySource || [];
      var byCl = sd.byCloser || [];
      bodyHtml =
        '<div id="smyk660FranchisePictorialHost" style="margin-bottom:18px;"></div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-bottom:18px;">' +
          '<div class="smyk650-bento-card"><div class="smyk650-eyebrow"><span>🏆 Total Signed Closures</span></div><div class="smyk650-big-num">' + esc(sk.totalHistoricalClosures || 165) + ' Centers</div><div style="font-size:12px;color:#64748b;">Contracted: <b>' + fmtCrLakh(sk.contractedSignUpTotalRs) + '</b></div></div>' +
          '<div class="smyk650-bento-card emerald"><div class="smyk650-eyebrow"><span>💰 Sign-Up Cash Realized</span></div><div class="smyk650-big-num">' + fmtCrLakh(sk.cashSignUpReceivedTotalRs) + '</div><div style="font-size:12px;color:#64748b;">+ GST Collected: <b>' + fmtCrLakh(sk.gstReceivedTotalRs) + '</b></div></div>' +
          '<div class="smyk650-bento-card royal"><div class="smyk650-eyebrow"><span>🚀 Active Launch Cohort (18)</span></div><div class="smyk650-big-num">' + fmtCrLakh(sk.active2026CollectedRs) + '</div><div style="font-size:12px;color:#64748b;">Milestone Balance: <b>' + fmtCrLakh(sk.active2026MilestoneDueRs) + '</b></div></div>' +
          '<div class="smyk650-bento-card amber"><div class="smyk650-eyebrow"><span>📞 Franchise Expansion Desk</span></div><div style="font-size:16px;font-weight:800;color:#0f172a;margin:8px 0 4px;">74138.50777 &amp; 74138.10777</div><button type="button" class="smyk650-pill-btn primary" onclick="if(window.openSamyakFranchiseIntelV48)window.openSamyakFranchiseIntelV48()">Open 38-Step Go-Live Matrix ↗</button></div>' +
        '</div>' +
        '<div class="smyk650-pnl-split" style="margin-bottom:18px;">' +
          '<div class="smyk650-pnl-panel">' +
            '<div style="font-size:14.5px;font-weight:800;color:#0f172a;margin-bottom:10px;">🏅 Franchise Closer Leaderboard (Verified Sign-Up Cash)</div>' +
            '<table class="smyk510-clean-table"><thead><tr><th>Closer</th><th>Signed Deals</th><th>Cash Collected</th><th>Contracted</th></tr></thead><tbody>' +
            byCl.slice(0, 8).map(function (c) {
              return '<tr><td><strong>' + esc(c.closer) + '</strong></td><td>' + esc(c.dealsCount) + '</td><td style="font-weight:700;color:#059669;">' + fmtCrLakh(c.cashReceivedRs) + '</td><td>' + fmtCrLakh(c.contractedFeeRs) + '</td></tr>';
            }).join('') +
            '</tbody></table>' +
          '</div>' +
          '<div class="smyk650-pnl-panel">' +
            '<div style="font-size:14.5px;font-weight:800;color:#0f172a;margin-bottom:10px;">📡 Lead Channel Attribution (165 Closures)</div>' +
            '<table class="smyk510-clean-table"><thead><tr><th>Acquisition Channel</th><th>Closures</th><th>Sign-Up Cash</th></tr></thead><tbody>' +
            bySrc.map(function (s) {
              return '<tr><td><strong>' + esc(s.sourceGroup) + '</strong></td><td>' + esc(s.dealsCount) + '</td><td style="font-weight:700;color:#0066cc;">' + fmtCrLakh(s.cashReceivedRs) + '</td></tr>';
            }).join('') +
            '</tbody></table>' +
          '</div>' +
        '</div>' +
        '<div class="smyk650-pnl-panel">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">' +
            '<div style="font-size:15px;font-weight:800;color:#0f172a;">🚀 Active 18-Center Onboarding-to-Student-Portal Launch Pipeline</div>' +
            '<button type="button" class="smyk650-pill-btn primary" onclick="if(window.openSamyakFranchiseIntelV48)window.openSamyakFranchiseIntelV48()">Manage 38-Step Launch Checklists &amp; Go-Live ↗</button>' +
          '</div>' +
          '<div style="overflow-x:auto;"><table class="smyk510-clean-table"><thead><tr><th>Center Code</th><th>Partner Owner</th><th>Tier</th><th>Paid / Contracted</th><th>Balance</th><th>38-Step Progress</th><th>Portal Status</th></tr></thead><tbody>' +
          deals.map(function (dl) {
            return '<tr><td><strong>' + esc(dl.branchCode) + '</strong></td><td>' + esc(dl.partnerName) + '</td><td>' + esc(dl.feeTier) + '</td><td>' + fmtRs(dl.paidAmtRs) + ' / ' + fmtRs(dl.totalContractedRs) + '</td><td style="font-weight:700;color:' + (dl.balanceRs > 0 ? '#b45309' : '#059669') + ';">' + fmtRs(dl.balanceRs) + '</td><td><b>' + dl.doneSteps + '/38</b></td><td><span style="padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;background:' + (dl.isLiveInStudentPortal ? '#dcfce7;color:#15803d;' : '#fef3c7;color:#b45309;') + '">' + (dl.isLiveInStudentPortal ? 'LIVE IN PORTAL' : 'IN ONBOARDING') + '</span></td></tr>';
          }).join('') +
          '</tbody></table></div>' +
        '</div>';
    } else if (tab === 'ROYALTY_LEDGER') {
      var pDirR = sw.partnerDirectory || [];
      var showMoney = Boolean(pDirR[0] && pDirR[0].canSeeFinancials);
      bodyHtml =
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;margin-bottom:18px;">' +
          '<div class="smyk650-bento-card emerald"><div class="smyk650-eyebrow"><span>💳 Partner HO Payment &amp; Order Desk</span></div><div style="font-size:15px;font-weight:800;margin:8px 0 6px;">Royalty · Study Kits · Exam Vouchers</div><div style="font-size:12px;color:#64748b;margin-bottom:10px;">Submit Monthly Royalty (15% / 7.5% slab), order Godown Books, or request NSDC/Tally/MOS/RKCL Exam Vouchers.</div><button type="button" class="smyk650-pill-btn primary" onclick="if(window.openSamyakPartnerOsModalV257)window.openSamyakPartnerOsModalV257()">Open Partner Order &amp; MoM Room →</button></div>' +
          '<div class="smyk650-bento-card"><div class="smyk650-eyebrow"><span>📦 Jaipur HO Godown &amp; Books</span></div><div style="font-size:15px;font-weight:800;margin:8px 0 6px;">3,736 Study Kits Tracked</div><div style="font-size:12px;color:#64748b;margin-bottom:10px;">Dispatch &amp; track partner courseware kits and student issuance from Operations Hub.</div><button type="button" class="smyk650-pill-btn" onclick="if(window.openEcosystemHubV610)window.openEcosystemHubV610(\'BOOKS_GODOWN\')">Open Books &amp; Godown →</button></div>' +
          '<div class="smyk650-bento-card amber"><div class="smyk650-eyebrow"><span>📜 QR Certificates &amp; Brand Exams</span></div><div style="font-size:15px;font-weight:800;margin:8px 0 6px;">Zero-Due Verified Dispatch</div><div style="font-size:12px;color:#64748b;margin-bottom:10px;">Inspect issued &amp; pending student certificates across partner branches.</div><button type="button" class="smyk650-pill-btn" onclick="if(window.runDockShortcutV510)window.runDockShortcutV510(\'CERTIFICATES\')">Open Certificate Desk →</button></div>' +
        '</div>' +
        (showMoney ? (
          '<div class="smyk650-pnl-panel">' +
            '<div style="font-size:15px;font-weight:800;color:#0f172a;margin-bottom:10px;">🔒 Reconciled Partner Royalty Ledgers (LOCK-13 Authorized View — ' + pDirR.length + ' Ledgers)</div>' +
            '<div style="max-height:440px;overflow:auto;"><table class="smyk510-clean-table"><thead><tr><th>Partner Center</th><th>Owner</th><th>Slab</th><th>Status</th><th>Royalty Billed</th><th>Verified Paid</th><th>Net Royalty Due</th></tr></thead><tbody>' +
            pDirR.map(function (p) {
              return '<tr><td><strong>' + esc(p.branch) + '</strong></td><td>' + esc(p.partnerOwnerName) + '</td><td>' + esc(p.royaltySlabLabel) + '</td><td>' + esc(p.status) + '</td><td>' + fmtRs(p.royaltyBilledRs) + '</td><td style="color:#059669;font-weight:700;">' + fmtRs(p.royaltyPaidRs) + '</td><td style="font-weight:800;color:' + ((p.royaltyNetDueRs || 0) > 0 ? '#b91c1c' : '#059669') + ';">' + fmtRs(p.royaltyNetDueRs) + '</td></tr>';
            }).join('') +
            '</tbody></table></div></div>'
        ) : '<div class="smyk650-pnl-panel" style="color:#475569;font-size:13px;">ℹ️ Confidential partner-wise royalty receivable balances are restricted strictly to CMD, Accounts, and the respective Partner Owner (LOCK-13 Policy). Operational support &amp; center student directories are available in the <b>Partner Support &amp; Centers</b> tab.</div>');
    } else {
      /* SUPPORT & NETWORK DASHBOARD (Default for Partner Support, PM Mahip, Franchise Team & Partners) */
      var pDir = sw.partnerDirectory || [];
      var kpis = sw.kpis || { studentsCount: 0, totalPaidRs: 0, totalDueRs: 0, certsCount: 0, leadsCount: 0, hiringCount: 0 };
      var stuList = sw.students || [];
      var q = String(S650.fpSearch || '').trim().toLowerCase();
      var filteredDir = pDir.filter(function (p) {
        if (!q) return true;
        return (String(p.branch) + ' ' + String(p.partnerOwnerName) + ' ' + String(p.partnerEmail) + ' ' + String(p.state)).toLowerCase().indexOf(q) !== -1;
      });
      var availBrs = sw.availableBranches || [];
      var brSelHtml = availBrs.length ? (
        '<select onchange="window.changeFpCenterFilterV650(this.value)" style="padding:7px 12px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;font-size:12.5px;font-weight:700;color:#0f172a;max-width:310px;">' +
          (sw.canSeeAllPartners ? '<option value="ALL_PARTNERS"' + (sw.selectedBranch === 'ALL_PARTNERS' ? ' selected' : '') + '>🇮🇳 All Partner Centers (' + availBrs.length + ' Network)</option>' : '') +
          availBrs.map(function (b) { return '<option value="' + esc(b) + '"' + (sw.selectedBranch === b ? ' selected' : '') + '>' + esc(b) + '</option>'; }).join('') +
        '</select>'
      ) : '';

      bodyHtml =
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-bottom:16px;">' +
          '<div class="smyk650-bento-card"><div class="smyk650-eyebrow"><span>🏢 Partner Centers</span></div><div class="smyk650-big-num">' + (pDir.length || availBrs.length || 1) + '</div><div style="font-size:12px;color:#64748b;">52 Active · 22 Hold · 42 Settled</div></div>' +
          '<div class="smyk650-bento-card emerald"><div class="smyk650-eyebrow"><span>🎓 Students in Scope</span></div><div class="smyk650-big-num">' + esc(kpis.studentsCount) + '</div><div style="font-size:12px;color:#64748b;">Fee Collected: <b>' + fmtCrLakh(kpis.totalPaidRs) + '</b></div></div>' +
          '<div class="smyk650-bento-card amber"><div class="smyk650-eyebrow"><span>💰 Pending Student Dues</span></div><div class="smyk650-big-num">' + fmtCrLakh(kpis.totalDueRs) + '</div><div style="font-size:12px;color:#64748b;">Installment follow-up pool</div></div>' +
          '<div class="smyk650-bento-card royal"><div class="smyk650-eyebrow"><span>📜 Certs &amp; Hiring SLA</span></div><div class="smyk650-big-num">' + esc(kpis.certsCount) + ' Certs</div><div style="font-size:12px;color:#64748b;">' + esc(kpis.hiringCount) + ' Open Trainer Reqs</div></div>' +
        '</div>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">' +
          '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
            brSelHtml +
            '<input type="search" value="' + esc(S650.fpSearch) + '" oninput="window.onFpSearchInputV650(this.value)" placeholder="Search partner center, owner, email or state..." style="padding:7px 13px;border-radius:10px;border:1px solid #cbd5e1;font-size:12.5px;min-width:250px;" />' +
          '</div>' +
          '<div style="display:flex;gap:7px;flex-wrap:wrap;">' +
            '<button type="button" class="smyk650-pill-btn primary" onclick="if(window.openFormDirectV630)window.openFormDirectV630(\'adm\')">+ New Admission</button>' +
            '<button type="button" class="smyk650-pill-btn" onclick="if(window.openFormDirectV630)window.openFormDirectV630(\'due\')">+ Due Receipt</button>' +
            '<button type="button" class="smyk650-pill-btn" onclick="if(window.openFormDirectV630)window.openFormDirectV630(\'hiring\')">+ Request Trainer</button>' +
            '<button type="button" class="smyk650-pill-btn" onclick="if(window.runDockShortcutV510)window.runDockShortcutV510(\'COURSES_132\')">📚 132 Brochures</button>' +
          '</div>' +
        '</div>' +
        (filteredDir.length ? (
          '<div class="smyk650-pnl-panel" style="margin-bottom:16px;">' +
            '<div style="font-size:14.5px;font-weight:800;color:#0f172a;margin-bottom:8px;">🏢 Partner Network Directory &amp; Support Contacts (' + filteredDir.length + ')</div>' +
            '<div style="max-height:360px;overflow:auto;"><table class="smyk510-clean-table"><thead><tr><th>Partner Center</th><th>Owner &amp; Contact</th><th>Official SIM &amp; Slab</th><th>Status</th><th>Inspect</th></tr></thead><tbody>' +
            filteredDir.slice(0, 100).map(function (p) {
              var okSt = /active/i.test(p.status);
              return '<tr>' +
                '<td><strong>' + esc(p.branch) + '</strong><div style="font-size:11px;color:#64748b;">' + esc(p.state) + '</div></td>' +
                '<td><strong>' + esc(p.partnerOwnerName) + '</strong><div style="font-size:11.5px;color:#475569;">' + esc(p.partnerEmail) + (p.phoneMasked ? (' · ' + esc(p.phoneMasked)) : '') + '</div></td>' +
                '<td style="font-size:12px;">' + (p.officialSim ? ('📞 <code>' + esc(p.officialSim) + '</code> · ') : '') + esc(p.royaltySlabLabel) + '</td>' +
                '<td><span style="padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;background:' + (okSt ? '#dcfce7;color:#15803d;' : '#fef3c7;color:#b45309;') + '">' + esc(p.status) + '</span></td>' +
                '<td><button type="button" class="smyk650-pill-btn" onclick="window.changeFpCenterFilterV650(\'' + esc(p.branch).replace(/\'/g, '') + '\')">Filter Center →</button></td>' +
              '</tr>';
            }).join('') +
            '</tbody></table></div></div>'
        ) : '') +
        '<div class="smyk650-pnl-panel">' +
          '<div style="font-size:14.5px;font-weight:800;color:#0f172a;margin-bottom:8px;">🎓 Center Students &amp; Installment Status (' + stuList.length + ')</div>' +
          '<div style="max-height:340px;overflow:auto;"><table class="smyk510-clean-table"><thead><tr><th>Enrol ID</th><th>Student &amp; Center</th><th>Course &amp; Trainer</th><th>Paid / Net Fee</th><th>Pending Due</th><th>360° Action</th></tr></thead><tbody>' +
          (stuList.length ? stuList.slice(0, 80).map(function (s) {
            return '<tr><td><strong>' + esc(s.enrolId) + '</strong></td><td><strong>' + esc(s.studentName) + '</strong><div style="font-size:11px;color:#64748b;">' + esc(s.branch) + '</div></td><td>' + esc(s.course) + '<div style="font-size:11px;color:#64748b;">' + esc(s.faculty) + '</div></td><td>' + fmtRs(s.paid) + ' / ' + fmtRs(s.netFee) + '</td><td style="font-weight:800;color:' + (s.due > 0 ? '#b91c1c' : '#059669') + ';">' + (s.due > 0 ? fmtRs(s.due) : '✓ Zero Due') + '</td><td><button type="button" class="smyk650-pill-btn" onclick="if(window.openStudent360WorkspaceV610)window.openStudent360WorkspaceV610(\'' + esc(s.enrolId) + '\')">Student 360° →</button></td></tr>';
          }).join('') : '<tr><td colspan="6" style="text-align:center;padding:18px;color:#64748b;">Select a specific Partner Center above or click + New Admission to enroll students.</td></tr>') +
          '</tbody></table></div></div>';
    }

    host.innerHTML =
      '<div class="smyk650-fp-shell">' +
        '<div class="smyk650-fp-header">' +
          '<div>' +
            '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
              '<h2 style="margin:0;font-size:21px;font-weight:800;letter-spacing:-0.025em;color:#0f172a;">🤝 Franchise</h2>' +
              '<span style="padding:3px 10px;border-radius:999px;background:#ecfdf5;color:#047857;font-size:11.5px;font-weight:700;">Sales · Support · Royalty · Network</span>' +
            '</div>' +
            '<div style="font-size:12.5px;color:#64748b;margin-top:4px;">Franchise Expansion &amp; Partner Support Helpline: <strong style="color:#0f172a;">74138.50777 &amp; 74138.10777</strong> &nbsp;·&nbsp; <strong>partner@samyakinfotech.com</strong></div>' +
          '</div>' +
          '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
            '<button type="button" class="smyk650-pill-btn" onclick="if(window.openSamyakVoiceAiConsoleV510)window.openSamyakVoiceAiConsoleV510(\'FRANCHISE\')">🎙️ Franchise Voice AI</button>' +
            '<button type="button" class="smyk650-pill-btn" onclick="if(window.goSamyakHomeV510)window.goSamyakHomeV510()">← Back to Dashboard</button>' +
          '</div>' +
        '</div>' +
        tabsHtml +
        bodyHtml +
      '</div>';
    if (tab === 'SALES' && typeof window.mountFranchisePictorialJourneyV660 === 'function') { setTimeout(window.mountFranchisePictorialJourneyV660, 20); }
  }

  // ---------------------------------------------------------------------------
  // 6. SIMPLIFY `MY ACTIONS` WHEN 0 DIRECT BLOCKERS (Replaces 2-Row 8-Pill Soup!)
  // ---------------------------------------------------------------------------
  function polishMyActionsPanelV650() {
    var panel = document.getElementById('smyk510MyActionsPanel');
    if (!panel || panel.style.display === 'none') return;
    // Hide verbose 2nd pill row when "All 3 Buckets" + "Action Only By Me (0 + 2 Ideas)" is showing empty filler recommendations
    var btns = panel.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      var tx = String(btns[i].textContent || '');
      if (tx.indexOf('+ 2 Ideas') !== -1) {
        btns[i].textContent = tx.replace(/\s*\+\s*\d+\s*Ideas/i, ' Waiting On Me');
      }
    }
  }

  function tickExecutiveV650() {
    enforcePermanentSamyakFaviconV650();
    wireGlobalFunctionBridgesV650();
    ensureTopCmdKButtonV650();
    enhanceExecutiveDashboardBentoV650();
    polishMyActionsPanelV650();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(tickExecutiveV650, 80); });
  } else {
    setTimeout(tickExecutiveV650, 80);
  }
  setTimeout(tickExecutiveV650, 500);
  setInterval(tickExecutiveV650, 1100);
})();
