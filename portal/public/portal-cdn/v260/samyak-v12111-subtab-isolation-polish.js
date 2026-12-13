(function (window, document) {
  'use strict';
  if (window.__SMYK_V12111_SUBTAB_ISOLATION_LOADED__) return;
  window.__SMYK_V12111_SUBTAB_ISOLATION_LOADED__ = true;

  function cleanStr(v) { return String(v == null ? '' : v).trim(); }
  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  const SUBTAB_STATE = {
    HOME: 'EXEC_PULSE',
    LEADS: 'LIVE_PIPELINE',
    ADMIN: 'MODULE_ACCESS'
  };

  function getViewerV12111() {
    const st = window.STATE || {};
    return (st.bootstrap && st.bootstrap.viewer) || st.viewer || {};
  }

  function isCmdOrAdminV12111() {
    const v = getViewerV12111();
    const em = cleanStr(v.email || localStorage.getItem('smyk733_real_auth_email') || '').toLowerCase();
    return Boolean(v.isCmd || v.isEffectiveCmd || v.isSubAdmin || em === 'mmittal2000@gmail.com');
  }

  function isCounselorOrFacultyV12111() {
    const v = getViewerV12111();
    if (isCmdOrAdminV12111()) return false;
    if (v.isAccounts || v.isAudit || v.isHr || v.isFranchiseTeam) return false;
    return true;
  }

  function isFormsActiveNowV12111() {
    const st = window.STATE || {};
    const act = cleanStr(st.activeTab || 'HOME').toUpperCase();
    const sub = cleanStr((st.subTab && st.subTab.STUDENTS) || st.studentSubTab || '').toUpperCase();
    return act === 'FORMS' || (act === 'STUDENTS' && (sub === 'ALL_FORMS' || sub === 'FILL_FORMS'));
  }

  // ---------------------------------------------------------------------------
  // 1. Strict Single-Workspace Isolation + Active Top-Bar Forms Highlight
  // ---------------------------------------------------------------------------
  function enforceSingleWorkspaceIsolationV12111() {
    const stage = document.getElementById('smyk700AppleOsStage');
    if (stage) {
      const panels = Array.from(stage.querySelectorAll(':scope > .smyk1137-view-panel'));
      if (panels.length > 0) {
        let activePanel = panels.find((p) => p.getAttribute('data-v12111-active') === '1');
        if (!activePanel) {
          activePanel = panels.find((p) => p.style.display !== 'none' && p.getAttribute('aria-hidden') !== 'true') || panels[panels.length - 1];
        }
        panels.forEach((p) => {
          if (p === activePanel) {
            p.setAttribute('data-v12111-active', '1');
            p.removeAttribute('aria-hidden');
            p.style.display = 'block';
          } else {
            p.setAttribute('data-v12111-active', '0');
            p.setAttribute('aria-hidden', 'true');
            p.style.display = 'none';
          }
        });
      }

      // Hide legacy stray bars on Admin (#smyk982AdminTopSwitchBar, #smyk1040AdminPillarBar)
      const actTab = cleanStr((window.STATE && window.STATE.activeTab) || 'HOME').toUpperCase();
      const sw982 = document.getElementById('smyk982AdminTopSwitchBar');
      if (sw982) sw982.style.display = 'none';
      const p1040 = document.getElementById('smyk1040AdminPillarBar');
      if (p1040) p1040.style.display = 'none';

      // Collapse Focus Today strip cleanly across working tabs to reclaim ~140px vertical space
      const todayStrip = document.getElementById('smyk1063MyTodayStrip');
      if (todayStrip) {
        if (actTab !== 'HOME' || isFormsActiveNowV12111()) {
          todayStrip.style.display = 'none';
        } else {
          todayStrip.style.display = '';
          todayStrip.classList.add('smyk12114-slim-focus');
          const qt = todayStrip.querySelector('#smyk1213QuickToolsRow');
          if (qt) qt.style.display = 'none';
        }
      }
      // Remove any stray bottom-left "Branch Guided Help & DM #1" floating pill
      document.querySelectorAll('#smyk1040BranchGuidedHelpBtn, [id*="BranchGuidedHelp"], .smyk1040-guided-pill, button').forEach((el) => {
        if (el.closest('#smyk700AppleHeader') || el.closest('#smyk12111SubTabBar') || el.closest('#smykMuseDrawerV1080')) return;
        const txt = cleanStr(el.textContent || '');
        if (/Branch\s+Guided\s+Help/i.test(txt)) {
          el.style.display = 'none';
        }
      });
      // Mount compact unified Branch Selector + live PG/Sheets Sync Dot into top header bar
      mountHeaderBranchAndSyncDotV12114();

      // Hide Get Leads Today strip except on LEADS -> Funnel & KPIs
      const leadsKit = document.getElementById('smyk1070LeadsKitCard');
      if (leadsKit) {
        leadsKit.style.display = (actTab === 'LEADS' && SUBTAB_STATE.LEADS === 'FUNNEL_KPIS') ? '' : 'none';
      }
    }

    // Highlight exact active Top Pill (Forms pill highlighted when on Forms, NOT Students!)
    const nav = document.getElementById('smyk700TopNavBar');
    if (nav) {
      const formsOn = isFormsActiveNowV12111();
      const formsBtn = document.getElementById('smyk1218TopFormsPinBtn') || nav.querySelector('[data-tab="FORMS"]');
      const stuBtn = nav.querySelector('[data-tab="STUDENTS"]');
      if (formsOn) {
        if (formsBtn) formsBtn.classList.add('active');
        if (stuBtn) stuBtn.classList.remove('active');
      } else {
        if (formsBtn) formsBtn.classList.remove('active');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Counselor / Faculty Cleanliness + Remove Duplicate Ask Buddy
  // ---------------------------------------------------------------------------
  function scrubCounselorTechnicalClutterV12111() {
    // Remove duplicate Ask Buddy Live Q&A everywhere (Ask Muse is the single AI assistant)
    const dupBuddyIds = ['smyk1040AskBuddyHdrBtn', 'smyk982AskBuddyBtn'];
    dupBuddyIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.remove();
    });
    document.querySelectorAll('button').forEach((b) => {
      const txt = cleanStr(b.textContent);
      if (/^🤖?\s*Ask\s+Buddy\s+Live\s+Q&A$/i.test(txt) || /^Ask\s+Buddy\s+Live\s+Q&A$/i.test(txt)) {
        b.style.display = 'none';
      }
    });

    if (!isCounselorOrFacultyV12111()) return;

    // Hide technical/admin badges from Counselors & Faculty
    const ledgerBadge = document.getElementById('smyk1160LedgerMirrorBadge');
    if (ledgerBadge) ledgerBadge.style.display = 'none';

    document.querySelectorAll('button, label, span').forEach((el) => {
      if (el.closest('#smyk700TopNavBar') || el.closest('#smyk12111SubTabBar') || el.closest('#smyk700RightEdgeDock')) return;
      const txt = cleanStr(el.textContent);
      if (/^(Working Logs & Timestamps|🗂️?\s*Tiles|Tiles|⇄?\s*X-?FER(\s+Only)?)$/i.test(txt)) {
        el.style.display = 'none';
      }
    });
  }

  // ---------------------------------------------------------------------------
  // 3. Sleek 1–2 Screen Sub-Tab Architecture Across HOME, LEADS, STUDENTS, ADMIN
  // ---------------------------------------------------------------------------
  function mountSubTabBarInPanel(panel, tabKey, pills, activeId, onSelect, moreItems) {
    if (!panel) return;
    // v12.1.14: Cleanly delete ALL duplicate legacy .smyk700-subtab-tray bars inside panel (strictly 1 Layer-2 bar per module!)
    panel.querySelectorAll('.smyk700-subtab-tray').forEach((oldT) => {
      oldT.setAttribute('data-v12114-dedup-hidden', '1');
      oldT.style.setProperty('display', 'none', 'important');
      try { oldT.remove(); } catch (_e) {}
    });

    const moreArr = Array.isArray(moreItems) ? moreItems : [];
    let bar = panel.querySelector('#smyk12111SubTabBar');
    const sig = `${tabKey}:${activeId}:${pills.map((p) => p.id).join(',')}:${moreArr.map((m) => m.id).join(',')}`;
    if (bar && bar.getAttribute('data-sig') === sig) return bar;
    if (!bar) {
      bar = document.createElement('nav');
      bar.id = 'smyk12111SubTabBar';
      bar.className = 'smyk12111-subtab-bar smyk12114-layer2-underline-bar';
      bar.setAttribute('aria-label', `${tabKey} Sections`);
      bar.setAttribute('data-layer', '2');
      panel.insertBefore(bar, panel.firstChild);
    }
    bar.setAttribute('data-sig', sig);
    const moreMenuId = `smyk12114SubMore_${tabKey}`;
    bar.innerHTML = `
      <div class="smyk12114-l2-tabs-row">
        ${pills.map((p) => `
          <button type="button" class="smyk12111-subtab-pill smyk12114-l2-tab ${p.id === activeId ? 'active' : ''}" data-st12111="${escHtml(p.id)}">
            ${escHtml(p.label)}
          </button>
        `).join('')}
        ${moreArr.length ? `
          <div class="smyk12114-l2-more-wrap" style="position:relative;display:inline-flex;align-items:center;">
            <button type="button" class="smyk12111-subtab-pill smyk12114-l2-more-btn" data-more-trigger="1" aria-haspopup="true" aria-expanded="false">More ▾</button>
            <div id="${moreMenuId}" class="smyk-more-dropdown" data-more-popover="closed" style="display:none;position:absolute;left:0;top:100%;margin-top:4px;z-index:95;min-width:210px;background:var(--bg-card,#FFFFFF);border:1px solid var(--border-subtle,rgba(24,24,27,0.14));border-radius:12px;box-shadow:0 16px 36px rgba(15,23,42,0.18);padding:6px;">
              ${moreArr.map((m) => `
                <button type="button" class="smyk12114-more-item" data-more-id="${escHtml(m.id)}" style="display:flex;width:100%;align-items:center;gap:8px;padding:8px 10px;border:none;border-radius:8px;background:transparent;color:var(--text-primary,#18181B);font-size:12.5px;font-weight:700;cursor:pointer;text-align:left;">
                  ${escHtml(m.label)}
                </button>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
    bar.querySelectorAll('button[data-st12111]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextId = btn.getAttribute('data-st12111');
        onSelect(nextId);
      });
    });
    const moreBtn = bar.querySelector('.smyk12114-l2-more-btn');
    const moreMenu = bar.querySelector(`#${moreMenuId}`);
    if (moreBtn && moreMenu) {
      moreBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = moreMenu.classList.toggle('open');
        moreMenu.style.display = isOpen ? 'block' : 'none';
        moreMenu.setAttribute('data-more-popover', isOpen ? 'open' : 'closed');
        moreBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
      moreMenu.querySelectorAll('button[data-more-id]').forEach((mb) => {
        mb.addEventListener('click', (e) => {
          e.stopPropagation();
          moreMenu.classList.remove('open');
          moreMenu.style.display = 'none';
          moreMenu.setAttribute('data-more-popover', 'closed');
          const mid = mb.getAttribute('data-more-id');
          const found = moreArr.find((x) => x.id === mid);
          if (found && typeof found.onClick === 'function') found.onClick();
          else onSelect(mid);
        });
      });
    }
    return bar;
  }

  function capVisibleTableRowsInPanel(panel, maxRows) {
    if (!panel) return;
    panel.querySelectorAll('table.tbl700 tbody').forEach((tbody) => {
      const trs = Array.from(tbody.querySelectorAll(':scope > tr'));
      if (trs.length <= maxRows) return;
      if (tbody.getAttribute('data-v12111-expanded') === '1') return;
      trs.forEach((tr, idx) => {
        tr.style.display = idx < maxRows ? '' : 'none';
      });
      const wrap = tbody.closest('.tbl700-wrap') || tbody.parentElement;
      if (wrap && !wrap.parentElement.querySelector('.smyk12111-showmore-row')) {
        const moreBar = document.createElement('div');
        moreBar.className = 'smyk12111-showmore-row';
        moreBar.style.cssText = 'display:flex;justify-content:center;padding:8px 0 2px;';
        moreBar.innerHTML = `<button type="button" class="btn700 btn700-soft" style="font-size:12px;font-weight:800;padding:6px 14px;">Showing ${maxRows} of ${trs.length} rows · Show All ${trs.length} ↓</button>`;
        moreBar.querySelector('button').addEventListener('click', () => {
          tbody.setAttribute('data-v12111-expanded', '1');
          trs.forEach((tr) => { tr.style.display = ''; });
          moreBar.remove();
        });
        wrap.insertAdjacentElement('afterend', moreBar);
      }
    });
  }

  function applyHomeSubTabsV12111(panel) {
    if (!isCmdOrAdminV12111()) return;
    const pills = [
      { id: 'EXEC_PULSE', label: '⚡ Executive Pulse' },
      { id: 'BRAND_OWNED', label: '🏢 Brand-Owned (34)' },
      { id: 'FRANCHISE_INDIA', label: '🤝 Franchise & All-India' },
      { id: 'ACTIONS_RISK', label: '🛡️ Actions & Risk Shield' }
    ];
    mountSubTabBarInPanel(panel, 'HOME', pills, SUBTAB_STATE.HOME, (nextId) => {
      SUBTAB_STATE.HOME = nextId;
      applyHomeSubTabsV12111(panel);
    });

    const cur = SUBTAB_STATE.HOME;
    const children = Array.from(panel.children).filter((el) => el.id !== 'smyk12111SubTabBar');
    children.forEach((el) => {
      const id = el.id || '';
      const txt = cleanStr(el.textContent || '').slice(0, 140);
      const cls = String(el.className || '');

      let bucket = 'EXEC_PULSE';
      if (id === 'smyk770HomeControlPlaneHost' || id === 'smyk1200MyDayStrip' || /Risk Shield|Wrap-Up|Joyful My Day|CONTROL CENTER/i.test(txt)) {
        bucket = 'ACTIONS_RISK';
      } else if (/Benchmark Visibility Matrix/i.test(txt)) {
        bucket = 'BRAND_OWNED';
      } else if (/Top 50 Overall Samyak Branch Ranking|3-Pillar Staff Champions/i.test(txt)) {
        bucket = 'FRANCHISE_INDIA';
      } else if (cls.includes('sales700-split') || cls.includes('bento700-grid') || id === 'smyk1110BrainBriefStrip' || /Sales Pulse|Year-over-Year/i.test(txt)) {
        bucket = 'EXEC_PULSE';
      }

      if (cur === 'EXEC_PULSE') {
        // Keep Executive Pulse sleek & <= 2 screens: hide YoY secondary card & heavy tables
        const hideOnExec = bucket !== 'EXEC_PULSE' || /Year-over-Year \(YoY\)/i.test(txt);
        el.style.display = hideOnExec ? 'none' : '';
      } else if (cur === 'BRAND_OWNED') {
        el.style.display = (bucket === 'BRAND_OWNED' || cls.includes('sales700-split')) ? '' : 'none';
      } else if (cur === 'FRANCHISE_INDIA') {
        el.style.display = (bucket === 'FRANCHISE_INDIA' || cls.includes('sales700-split')) ? '' : 'none';
      } else if (cur === 'ACTIONS_RISK') {
        el.style.display = (bucket === 'ACTIONS_RISK' || id === 'smyk1110BrainBriefStrip') ? '' : 'none';
      }
    });
  }

  function applyLeadsSubTabsV12111(panel) {
    const pills = [
      { id: 'LIVE_PIPELINE', label: '📥 Live Pipeline' },
      { id: 'FUNNEL_KPIS', label: '📊 Funnel & KPIs' },
      { id: 'FOLLOWUP_SLA', label: '📞 Follow-Up & SLA' }
    ];
    mountSubTabBarInPanel(panel, 'LEADS', pills, SUBTAB_STATE.LEADS, (nextId) => {
      SUBTAB_STATE.LEADS = nextId;
      applyLeadsSubTabsV12111(panel);
      enforceSingleWorkspaceIsolationV12111();
    });

    const cur = SUBTAB_STATE.LEADS;
    // Hide duplicate legacy tray bar inside Leads when our sleek pill bar is active
    const oldTray = panel.querySelector(':scope > .smyk700-subtab-tray');
    if (oldTray) oldTray.style.display = 'none';

    const children = Array.from(panel.children).filter((el) => el.id !== 'smyk12111SubTabBar' && !el.classList.contains('smyk700-subtab-tray'));
    children.forEach((el) => {
      const id = el.id || '';
      const cls = String(el.className || '');
      const isChartOrKpi = cls.includes('smyk1136-chart-grid') || cls.includes('bento700-grid');
      const isQuickAdd = id === 'smyk970InlineLeadEnquiryBar';
      const isTableCard = cls.includes('card700') && !isChartOrKpi;

      if (cur === 'LIVE_PIPELINE') {
        el.style.display = isChartOrKpi ? 'none' : '';
      } else if (cur === 'FUNNEL_KPIS') {
        el.style.display = isChartOrKpi ? '' : 'none';
      } else if (cur === 'FOLLOWUP_SLA') {
        el.style.display = (isQuickAdd || isChartOrKpi) ? 'none' : '';
      }
      if (isTableCard && cur !== 'FUNNEL_KPIS') {
        // Keep Live Pipeline strictly 1-2 screens (10 rows/page with instant Show All) so <= 2400px even on 1093px laptops
        capVisibleTableRowsInPanel(el, 10);
      }
    });

    // If switched to Follow-Up & SLA, activate the Hot Queue / Follow-up filter if present
    if (cur === 'FOLLOWUP_SLA') {
      const hotBtn = Array.from(panel.querySelectorAll('button')).find((b) => /Hot\s*Queue|Follow-?Up/i.test(b.textContent || '') && !b.closest('#smyk12111SubTabBar'));
      if (hotBtn && !hotBtn.classList.contains('active') && !hotBtn.getAttribute('data-v12111-auto')) {
        hotBtn.setAttribute('data-v12111-auto', '1');
        try { hotBtn.click(); } catch (_e) {}
      }
    }
  }

  function applyStudentsSubTabsV12111(panel) {
    if (isFormsActiveNowV12111()) {
      // Forms is a clean 1-screen layout — hide all legacy Students subtab trays above Forms!
      panel.querySelectorAll('.smyk700-subtab-tray').forEach((oldT) => { oldT.style.display = 'none'; });
      const bar = panel.querySelector('#smyk12111SubTabBar');
      if (bar) bar.remove();
      return;
    }

    const viewer = getViewerV12111();
    const feesTargetSub = viewer.isPartner ? 'SUBMITTED_FORMS' : 'CASH_HISAB';
    const curSub = cleanStr((window.STATE && window.STATE.subTab && window.STATE.subTab.STUDENTS) || (window.STATE && window.STATE.studentSubTab) || 'DIRECTORY').toUpperCase();
    const activePill =
      (curSub === 'CASH_HISAB' || curSub === 'DUE_FEES' || curSub === 'FEES_RECEIPTS') ? feesTargetSub :
      (curSub === 'ATTENDANCE_QA' || curSub === 'ACADEMICS' || curSub === 'ATTENDANCE' || curSub === 'BATCHES') ? 'ATTENDANCE_QA' :
      (curSub === 'CERTIFICATES' || curSub === 'PLACEMENTS') ? 'CERTIFICATES' :
      (curSub === 'FEES' || curSub === 'COURSES_FEES' || curSub === 'ALUMNI' || curSub === 'SUBMITTED_FORMS' || curSub === 'CORRECTIONS') ? curSub :
      'DIRECTORY';

    const pills = [
      { id: 'DIRECTORY', label: '🎓 Student 360°' },
      { id: feesTargetSub, label: '💰 Fees & Receipts' },
      { id: 'ATTENDANCE_QA', label: '📅 Attendance & Batches' },
      { id: 'CERTIFICATES', label: '🏅 Certificates & Placements' }
    ];
    const moreItems = [
      { id: 'COURSES_FEES', label: '📚 3D Courses & Fees Catalog', onClick: () => window.navV700 && window.navV700('STUDENTS', 'COURSES_FEES') },
      { id: 'SUBMITTED_FORMS', label: '📋 Submitted Forms (30d)', onClick: () => window.navV700 && window.navV700('STUDENTS', 'SUBMITTED_FORMS') },
      { id: 'CORRECTIONS', label: '✏️ Data & Fee Corrections', onClick: () => window.navV700 && window.navV700('STUDENTS', 'CORRECTIONS') },
      { id: 'COURSE_BUILDER', label: '✨ Smart Course Suggester', onClick: () => window.navV700 && window.navV700('STUDENTS', 'COURSE_BUILDER') },
      { id: 'ALUMNI', label: '🚀 Alumni & Placement Wall', onClick: () => window.navV700 && window.navV700('STUDENTS', 'ALUMNI') },
      { id: 'ADMISSIONS_INTEL', label: '📊 Admissions 2026 Intel', onClick: () => window.navV700 && window.navV700('STUDENTS', 'ADMISSIONS_INTEL') }
    ];
    mountSubTabBarInPanel(panel, 'STUDENTS', pills, activePill, (nextId) => {
      if (window.navV700) window.navV700('STUDENTS', nextId);
    }, moreItems);

    capVisibleTableRowsInPanel(panel, 12);
  }

  async function renderAdminEmbeddedTicketsV12111(hostEl) {
    const v = getViewerV12111();
    const em = encodeURIComponent(cleanStr(v.email || localStorage.getItem('smyk733_real_auth_email') || 'mmittal2000@gmail.com'));
    hostEl.innerHTML = `<div class="card700" style="padding:18px;">Loading Unified Helpdesk Tickets (PostgreSQL)...</div>`;
    try {
      const r = await fetch(`/api/v1219/tickets?email=${em}`, { cache: 'no-store' });
      const d = await r.json();
      const list = (d && d.tickets) || [];
      hostEl.innerHTML = `
        <div class="card700" style="padding:16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
            <div>
              <div style="font-size:16px;font-weight:900;">🎫 Unified Helpdesk &amp; Ticketing Queue (PostgreSQL-Only)</div>
              <div style="font-size:12px;color:var(--text-secondary,#4B5563);">2-Way Live Sync with Tasks · ${list.length} tickets · ${Number(d.overdueCount || 0)} Overdue</div>
            </div>
            <button type="button" class="btn700 btn700-blue" onclick="if(window.openHelpdeskTicketsDrawerV1219)window.openHelpdeskTicketsDrawerV1219('raise')">➕ Raise Ticket</button>
          </div>
          ${list.length === 0 ? `<div style="padding:18px;text-align:center;color:var(--text-secondary,#4B5563);">Zero open tickets right now. Click <strong>➕ Raise Ticket</strong> or the right-edge <strong>Issue</strong> button to log one.</div>` : `
            <div class="tbl700-wrap"><table class="tbl700"><thead><tr><th>Ticket</th><th>Category</th><th>Branch / Surface</th><th>Status &amp; SLA</th><th>Linked Task</th><th>Action</th></tr></thead><tbody>
              ${list.slice(0, 15).map((t) => `<tr>
                <td><strong>${escHtml(t.ticketId)}</strong><div style="font-size:11px;opacity:0.8;">${escHtml(t.title)}</div></td>
                <td>${escHtml(t.categoryLabel)}</td>
                <td>${escHtml(t.branch || t.sourceSurface)}</td>
                <td><strong>${escHtml(t.status)}</strong> · ${escHtml(t.slaCountdown)}</td>
                <td><code>${escHtml(t.linkedTaskId)}</code></td>
                <td><button type="button" class="btn700 btn700-soft" style="padding:4px 9px;font-size:11.5px;" onclick="if(window.openHelpdeskTicketsDrawerV1219)window.openHelpdeskTicketsDrawerV1219('list')">Manage →</button></td>
              </tr>`).join('')}
            </tbody></table></div>
          `}
        </div>
      `;
    } catch (err) {
      hostEl.innerHTML = `<div class="card700" style="padding:16px;color:#DC2626;">Could not load tickets: ${escHtml(err.message)}</div>`;
    }
  }

  async function renderAdminSystemParityV12111(hostEl) {
    hostEl.innerHTML = `<div class="card700" style="padding:18px;">Loading live /api/health/parity &amp; IndexNow telemetry...</div>`;
    try {
      const [rPar, rIdx] = await Promise.all([
        fetch('/api/health/parity', { cache: 'no-store' }).then((x) => x.json()).catch(() => ({})),
        fetch('/api/v1218/seo/indexnow-status', { cache: 'no-store' }).then((x) => x.json()).catch(() => ({}))
      ]);
      const cts = (rPar && rPar.counts) || {};
      const ob = (rPar && rPar.syncWorker && rPar.syncWorker.outbox) || {};
      hostEl.innerHTML = `
        <div class="card700" style="padding:16px;">
          <div style="font-size:16px;font-weight:900;margin-bottom:10px;">⚙️ System Health, 4-Canonical-Table Parity &amp; IndexNow</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;margin-bottom:12px;">
            <div class="bento700-card" style="padding:12px;"><div style="font-size:11px;font-weight:800;opacity:0.75;">ADMISSIONS</div><div style="font-size:20px;font-weight:900;">${Number(cts.admissions || 0).toLocaleString('en-IN')}</div></div>
            <div class="bento700-card" style="padding:12px;"><div style="font-size:11px;font-weight:800;opacity:0.75;">FEE RECEIPTS</div><div style="font-size:20px;font-weight:900;">${Number(cts.fee_receipts || 0).toLocaleString('en-IN')}</div></div>
            <div class="bento700-card" style="padding:12px;"><div style="font-size:11px;font-weight:800;opacity:0.75;">LEADS CRM</div><div style="font-size:20px;font-weight:900;">${Number(cts.mumbai_leados_leads_v530 || 0).toLocaleString('en-IN')}</div></div>
            <div class="bento700-card" style="padding:12px;"><div style="font-size:11px;font-weight:800;opacity:0.75;">CERTIFICATES</div><div style="font-size:20px;font-weight:900;">${Number(cts.mumbai_certificates_v34_smyk || 0).toLocaleString('en-IN')}</div></div>
          </div>
          <div style="font-size:12.5px;display:flex;gap:12px;flex-wrap:wrap;">
            <span><strong>Parity Watchdog:</strong> ${rPar && rPar.ok ? '✅ LIVE & SYNCED' : '⚠️ Check'}</span>
            <span><strong>Failed Outbox:</strong> ${Number(ob.failed || 0)}</span>
            <span><strong>IndexNow URLs:</strong> ${Number((rIdx && rIdx.urlCount) || 185)} (${escHtml((rIdx && rIdx.schedule) || 'Mon/Thu 08:30 IST')})</span>
          </div>
        </div>
      `;
    } catch (err) {
      hostEl.innerHTML = `<div class="card700" style="padding:16px;color:#DC2626;">Error: ${escHtml(err.message)}</div>`;
    }
  }

  function applyAdminSubTabsV12111(panel) {
    if (!isCmdOrAdminV12111()) return;
    const pills = [
      { id: 'MODULE_ACCESS', label: '🧩 Module Access' },
      { id: 'TICKETS_HELPDESK', label: '🎫 Tickets & Helpdesk' },
      { id: 'STAFF_ROLES', label: '👥 Staff & Roles' },
      { id: 'SYSTEM_PARITY', label: '⚙️ System & Parity' }
    ];
    const adminMore = [
      { id: 'CMD_DUAL_PNL', label: '📊 Branch P&L & Common Cost', onClick: () => window.openCmdDualLayerPnlV1150 ? window.openCmdDualLayerPnlV1150() : (window.loadSamyakLazyModuleV12113 && window.loadSamyakLazyModuleV12113('pnl').then(() => window.openCmdDualLayerPnlV1150 && window.openCmdDualLayerPnlV1150())) },
      { id: 'ACCOUNTABILITY', label: '🎯 Staff Accountability & Trends', onClick: () => window.openCmdAccountabilityTrendsV1170 ? window.openCmdAccountabilityTrendsV1170('WEEKLY') : (window.loadSamyakLazyModuleV12113 && window.loadSamyakLazyModuleV12113('accountability').then(() => window.openCmdAccountabilityTrendsV1170 && window.openCmdAccountabilityTrendsV1170('WEEKLY'))) },
      { id: 'RULES_CONTROL', label: '🛡️ Rules & Automations', onClick: () => window.openRulesControlCenterV1098 ? window.openRulesControlCenterV1098() : (window.loadSamyakLazyModuleV12113 && window.loadSamyakLazyModuleV12113('rules').then(() => window.openRulesControlCenterV1098 && window.openRulesControlCenterV1098())) },
      { id: 'UNIFIED_HR', label: '🪪 Unified HR & Legal Vault', onClick: () => window.openUnifiedHrSuiteV1100 ? window.openUnifiedHrSuiteV1100('leaves') : (window.loadSamyakLazyModuleV12113 && window.loadSamyakLazyModuleV12113('hr').then(() => window.openUnifiedHrSuiteV1100 && window.openUnifiedHrSuiteV1100('leaves'))) }
    ];
    mountSubTabBarInPanel(panel, 'ADMIN', pills, SUBTAB_STATE.ADMIN, (nextId) => {
      SUBTAB_STATE.ADMIN = nextId;
      applyAdminSubTabsV12111(panel);
    }, adminMore);

    const cur = SUBTAB_STATE.ADMIN;

    let dynHost = panel.querySelector('#smyk12111AdminDynamicHost');
    if (!dynHost) {
      dynHost = document.createElement('div');
      dynHost.id = 'smyk12111AdminDynamicHost';
      const bar = panel.querySelector('#smyk12111SubTabBar');
      if (bar) bar.insertAdjacentElement('afterend', dynHost);
      else panel.appendChild(dynHost);
    }

    const baseCards = Array.from(panel.children).filter((el) => el.id !== 'smyk12111SubTabBar' && el.id !== 'smyk12111AdminDynamicHost' && !el.classList.contains('smyk700-subtab-tray'));

    if (cur === 'TICKETS_HELPDESK') {
      baseCards.forEach((el) => { el.style.display = 'none'; });
      dynHost.style.display = 'block';
      renderAdminEmbeddedTicketsV12111(dynHost);
    } else if (cur === 'SYSTEM_PARITY') {
      baseCards.forEach((el) => { el.style.display = 'none'; });
      dynHost.style.display = 'block';
      renderAdminSystemParityV12111(dynHost);
    } else {
      dynHost.style.display = 'none';
      baseCards.forEach((el, idx) => {
        el.style.display = idx === 0 ? '' : 'none';
      });
      capVisibleTableRowsInPanel(panel, 12);
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Desktop Right-Edge Hover Trigger (`>= 769px`, including 1093px & 1366px)
  // ---------------------------------------------------------------------------
  function mountDesktopRightEdgeHoverTriggerV12111() {
    let trigger = document.getElementById('smyk12111RightEdgeTrigger');
    if (!trigger) {
      trigger = document.createElement('div');
      trigger.id = 'smyk12111RightEdgeTrigger';
      trigger.setAttribute('aria-hidden', 'true');
      document.body.appendChild(trigger);
    }
    const dock = document.getElementById('smyk700RightEdgeDock');
    if (!dock || dock.getAttribute('data-v12111-hover-wired') === '1') return;
    dock.setAttribute('data-v12111-hover-wired', '1');

    let hideTimer = null;
    const openDock = () => {
      if (window.innerWidth <= 768) return;
      if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
      dock.classList.add('is-hover-open');
    };
    const scheduleClose = () => {
      if (hideTimer) clearTimeout(hideTimer);
      hideTimer = setTimeout(() => {
        if (!dock.matches(':hover') && !trigger.matches(':hover')) {
          dock.classList.remove('is-hover-open');
        }
      }, 220);
    };

    trigger.addEventListener('mouseenter', openDock);
    trigger.addEventListener('mouseleave', scheduleClose);
    dock.addEventListener('mouseenter', openDock);
    dock.addEventListener('mouseleave', scheduleClose);
    dock.addEventListener('focusin', openDock);
    dock.addEventListener('focusout', scheduleClose);
  }

  function applyV12111PolishPass() {
    enforceSingleWorkspaceIsolationV12111();
    scrubCounselorTechnicalClutterV12111();
    mountDesktopRightEdgeHoverTriggerV12111();

    const stage = document.getElementById('smyk700AppleOsStage');
    const activePanel = stage && (
      Array.from(stage.querySelectorAll(':scope > .smyk1137-view-panel')).find((p) => p.style.display !== 'none' && p.getAttribute('aria-hidden') !== 'true') ||
      stage.querySelector(':scope > .smyk1137-view-panel[data-v12111-active="1"]')
    );
    if (!activePanel) return;

    const actTab = cleanStr((window.STATE && window.STATE.activeTab) || activePanel.getAttribute('data-v1137-tab') || 'HOME').toUpperCase();
    if (actTab === 'HOME') applyHomeSubTabsV12111(activePanel);
    else if (actTab === 'LEADS') applyLeadsSubTabsV12111(activePanel);
    else if (actTab === 'STUDENTS' || actTab === 'FORMS') applyStudentsSubTabsV12111(activePanel);
    else if (actTab === 'ADMIN') applyAdminSubTabsV12111(activePanel);
  }

  window.addEventListener('samyak:stage-rendered', () => {
    applyV12111PolishPass();
    setTimeout(applyV12111PolishPass, 140);
    setTimeout(applyV12111PolishPass, 450);
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(applyV12111PolishPass, 180));
  } else {
    setTimeout(applyV12111PolishPass, 180);
  }

  setInterval(() => {
    if (document.hidden) return;
    applyV12111PolishPass();
  }, 1600);

  // ---------------------------------------------------------------------------
  // 5. v12.1.13 (Gate 132) — Lazy Module Loader + Universal Click-Outside &
  //    Escape Key Close Controller + Unified Help -> Ask Muse Router
  // ---------------------------------------------------------------------------
  const loadedLazyModulesV12113 = new Set();
  function loadSamyakLazyModuleV12113(modName) {
    const key = cleanStr(modName).toLowerCase();
    if (!key) return Promise.resolve(false);
    if (loadedLazyModulesV12113.has(key)) return Promise.resolve(true);
    const meta = document.querySelector(`meta[name="samyak-lazy-module"][data-module="${key}"]`);
    if (!meta) return Promise.resolve(false);
    const src = meta.getAttribute('content');
    if (!src) return Promise.resolve(false);
    loadedLazyModulesV12113.add(key);
    return new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = src;
      s.defer = true;
      s.onload = () => resolve(true);
      s.onerror = () => resolve(false);
      document.body.appendChild(s);
    });
  }
  window.loadSamyakLazyModuleV12113 = loadSamyakLazyModuleV12113;

  // Hydrate relevant lazy secondary modules ONLY when user visits that tab
  window.addEventListener('samyak:stage-rendered', () => {
    const act = cleanStr((window.STATE && window.STATE.activeTab) || '').toUpperCase();
    if (act === 'ADMIN') {
      ['rules', 'pnl', 'accountability', 'voc', 'hr', 'kiosk'].forEach(loadSamyakLazyModuleV12113);
    } else if (act === 'STUDENTS') {
      ['academics', 'alumni'].forEach(loadSamyakLazyModuleV12113);
    } else if (act === 'HR') {
      ['hr', 'kiosk'].forEach(loadSamyakLazyModuleV12113);
    }
  });

  // Universal Click-Outside & Escape Key Overlay Controller (Gate 132)
  const OVERLAY_RULES_V12113 = [
    // Ask Muse drawer
    {
      name: 'ask_muse',
      isOpen: () => {
        const el = document.getElementById('smykMuseDrawerV1080');
        return Boolean(el && el.classList.contains('is-open'));
      },
      containsTarget: (t) => Boolean(t.closest('#smykMuseDrawerV1080, #smykMuse1080Root, [data-muse-trigger], [data-help-trigger]')),
      close: () => {
        if (window.SamyakMuseV1080 && typeof window.SamyakMuseV1080.close === 'function') window.SamyakMuseV1080.close();
        else {
          const el = document.getElementById('smykMuseDrawerV1080');
          if (el) el.classList.remove('is-open');
        }
      }
    },
    // Tickets / Issue Helpdesk modal
    {
      name: 'tickets_issue',
      isOpen: () => Boolean(document.getElementById('smyk1219HelpdeskBackdrop')),
      containsTarget: (t) => Boolean(t.closest('#smyk1219HelpdeskSheet, [data-ticket-trigger]')),
      close: () => {
        const el = document.getElementById('smyk1219HelpdeskBackdrop');
        if (el) el.remove();
      }
    },
    // + Forms flyout / popover
    {
      name: 'forms_popover',
      isOpen: () => Boolean(document.querySelector('#smyk700QuickFormsPopover.is-open, #smyk700QuickFormsPopover[style*="block"], #smyk700QuickFormsPopover[style*="flex"], #smyk890FormsFlyout.open, #smyk890FormsFlyout[style*="block"], #smyk1047FormsPop:not([style*="none"]), [data-forms-popover="open"]')),
      containsTarget: (t) => Boolean(t.closest('#smyk700QuickFormsPopover, #smyk890FormsFlyout, #smyk1047FormsPop, [data-forms-popover], [data-forms-trigger], #smyk700DockFormsBtn')),
      close: () => {
        document.querySelectorAll('#smyk700QuickFormsPopover, #smyk890FormsFlyout, #smyk1047FormsPop, [data-forms-popover]').forEach((el) => {
          el.classList.remove('is-open', 'open');
          el.style.display = 'none';
          el.setAttribute('data-forms-popover', 'closed');
        });
      }
    },
    // Tasks modal / drawer
    {
      name: 'tasks_modal',
      isOpen: () => Boolean(document.querySelector('#smyk1213TasksModal, #smyk1213TaskOv, #smyk1218TasksOv, #smyk700TasksDrawer.open')),
      containsTarget: (t) => Boolean(t.closest('#smyk1213TasksModalCard, #smyk1213TasksSheet, #smyk1218TasksSheet, #smyk700TasksDrawer, [data-tasks-trigger]')),
      close: () => {
        ['smyk1213TasksModal', 'smyk1213TaskOv', 'smyk1218TasksOv'].forEach((id) => {
          const el = document.getElementById(id);
          if (el) el.remove();
        });
        const dr = document.getElementById('smyk700TasksDrawer');
        if (dr) { dr.classList.remove('open'); dr.style.display = 'none'; }
      }
    },
    // Location Kit drawer
    {
      name: 'location_kit',
      isOpen: () => Boolean(document.querySelector('#smyk1213LocationKitOv, #smyk1213KitModal')),
      containsTarget: (t) => Boolean(t.closest('#smyk1213LocationKitCard, #smyk1213KitSheet, [data-location-kit-trigger]')),
      close: () => {
        ['smyk1213LocationKitOv', 'smyk1213KitModal'].forEach((id) => {
          const el = document.getElementById(id);
          if (el) el.remove();
        });
      }
    },
    // View As / Account modal & Profile / Menu drawers
    {
      name: 'view_as_and_profile',
      isOpen: () => Boolean(document.querySelector('#smyk710AuthModal.open, #smyk710AuthModal[style*="flex"], #smyk710AuthModal[style*="block"], #smyk710ProfileMenu.open, #smyk710ProfileMenu[style*="block"], #smyk1133ViewAsMenu.open, #smyk1133ViewAsMenu[style*="block"], #smyk710MenuDrawer.open, #smyk710MenuDrawer[style*="block"]')),
      containsTarget: (t) => Boolean(t.closest('#smyk710AuthModal .smyk710-auth-card, #smyk710AuthCard, #smyk710ProfileMenu, #smyk1133ViewAsMenu, #smyk710MenuDrawer, #smyk710MenuBtn, #smyk710ProfileBtn, [data-viewas-trigger]')),
      close: () => {
        ['smyk710AuthModal', 'smyk710ProfileMenu', 'smyk1133ViewAsMenu', 'smyk710MenuDrawer'].forEach((id) => {
          const el = document.getElementById(id);
          if (el) { el.classList.remove('open', 'is-open'); el.style.display = 'none'; }
        });
      }
    },
    // 👑 MM Executive Hub modal
    {
      name: 'mm_hub',
      isOpen: () => Boolean(document.getElementById('smyk1211PersonalModalOv')),
      containsTarget: (t) => Boolean(t.closest('#smyk1211PersonalCard, #smyk1211PersonalBtn')),
      close: () => {
        const el = document.getElementById('smyk1211PersonalModalOv');
        if (el) el.remove();
      }
    },
    // More ▾ dropdown popovers
    {
      name: 'more_dropdown',
      isOpen: () => Boolean(document.querySelector('.smyk835-more-popover.open, .smyk835-more-popover[style*="block"], .smyk1135-more-menu.open, .smyk1135-more-menu[style*="block"], .smyk-more-dropdown.open, .smyk-more-dropdown[style*="block"], [data-more-popover="open"]')),
      containsTarget: (t) => Boolean(t.closest('.smyk835-more-popover, .smyk1135-more-menu, .smyk-more-dropdown, [data-more-popover], [data-more-trigger]')),
      close: () => {
        document.querySelectorAll('.smyk835-more-popover, .smyk1135-more-menu, .smyk-more-dropdown, [data-more-popover]').forEach((el) => {
          el.classList.remove('open', 'is-open');
          el.style.display = 'none';
          el.setAttribute('data-more-popover', 'closed');
        });
      }
    },
    // Generic <dialog open>, .modal.open, .smyk-modal-backdrop
    {
      name: 'generic_modals',
      isOpen: () => Boolean(document.querySelector('dialog[open], .modal.open, .modal.is-open, .smyk-modal-backdrop[style*="flex"], .smyk-modal-backdrop[style*="block"]')),
      containsTarget: (t) => Boolean(t.closest('dialog[open] > *, .modal.open .modal-content, .modal.is-open .modal-content, .smyk-modal-backdrop .smyk-modal-card')),
      close: () => {
        document.querySelectorAll('dialog[open]').forEach((d) => { try { d.close(); } catch (_e) { d.removeAttribute('open'); } });
        document.querySelectorAll('.modal.open, .modal.is-open, .smyk-modal-backdrop').forEach((m) => {
          m.classList.remove('open', 'is-open');
          m.style.display = 'none';
        });
      }
    }
  ];

  function isNativeFormControlTarget(t) {
    if (!t || !t.tagName) return false;
    const tag = t.tagName.toUpperCase();
    if (tag === 'SELECT' || tag === 'OPTION' || tag === 'OPTGROUP') return true;
    if (tag === 'INPUT' && ['date', 'time', 'datetime-local', 'month', 'week', 'color'].includes(String(t.type || '').toLowerCase())) return true;
    return false;
  }

  function closeOpenOverlaysOnOutsideClickV12113(ev) {
    const t = ev && ev.target;
    if (!t || isNativeFormControlTarget(t)) return;
    for (const rule of OVERLAY_RULES_V12113) {
      if (rule.isOpen() && !rule.containsTarget(t)) {
        try { rule.close(); } catch (_e) {}
      }
    }
  }

  function closeOpenOverlaysOnEscapeV12113(ev) {
    if (!ev || ev.key !== 'Escape') return;
    for (const rule of OVERLAY_RULES_V12113) {
      if (rule.isOpen()) {
        try { rule.close(); } catch (_e) {}
      }
    }
  }

  if (!window.__SMYK_V12113_OVERLAY_CTRL_WIRED__) {
    window.__SMYK_V12113_OVERLAY_CTRL_WIRED__ = true;
    document.addEventListener('mousedown', closeOpenOverlaysOnOutsideClickV12113, false);
    document.addEventListener('keydown', closeOpenOverlaysOnEscapeV12113, false);
  }

  // Unified Help Router: route legacy ? Guide Me, Help, Learn & Ask Buddy triggers into Ask Muse
  function unifyLegacyHelpTriggersV12113() {
    window.openAskBuddyV982 = () => window.SamyakMuseV1080 && window.SamyakMuseV1080.open('ask');
    window.openUnifiedHelpV1049 = () => window.SamyakMuseV1080 && window.SamyakMuseV1080.open('guides');
    window.openGuidedHelpV1042 = () => window.SamyakMuseV1080 && window.SamyakMuseV1080.open('guides');
    document.querySelectorAll('[id*="AskBuddy"], [id*="askBuddy"], .smyk982-buddy-fab, .smyk900-buddy-fab').forEach((el) => {
      if (el.id !== 'smykMuse1080Root') el.style.display = 'none';
    });
    // Re-bind right-edge Help / Learn buttons to Ask Muse unified hub cleanly
    document.querySelectorAll('#smyk700RightEdgeDock button, .smyk700-hdr-right button').forEach((btn) => {
      if (btn.getAttribute('data-v12113-help-unified') === '1') return;
      const txt = cleanStr(btn.textContent || btn.title || '').toLowerCase();
      if (txt === 'help' || txt === '? help' || txt.includes('guide me') || txt === 'learn') {
        btn.setAttribute('data-v12113-help-unified', '1');
        btn.setAttribute('data-muse-trigger', '1');
        btn.addEventListener('click', (e) => {
          if (window.SamyakMuseV1080 && typeof window.SamyakMuseV1080.open === 'function') {
            e.preventDefault();
            e.stopImmediatePropagation();
            window.SamyakMuseV1080.open(txt === 'learn' || txt.includes('guide') ? 'guides' : 'ask');
          }
        }, true);
      }
    });
  }

  window.SamyakOverlayControllerV12113 = {
    rules: OVERLAY_RULES_V12113,
    closeAll: () => OVERLAY_RULES_V12113.forEach((r) => { if (r.isOpen()) { try { r.close(); } catch (_e) {} } }),
    unifyHelp: unifyLegacyHelpTriggersV12113
  };

  // ---------------------------------------------------------------------------
  // 6. v12.1.14 (Gate 133) — Compact Top-Header Branch + Sync Dot,
  //    Universal 4-Entity Visual Journey Steppers & Floating ↑ Back-to-Top
  // ---------------------------------------------------------------------------
  function mountHeaderBranchAndSyncDotV12114() {
    const hdr = document.getElementById('smyk700AppleHeader');
    if (!hdr) return;
    const right = hdr.querySelector('.smyk700-hdr-right');
    if (!right) return;
    const bs = (window.STATE && window.STATE.bootstrap) || {};
    const v = bs.viewer || {};

    // 1. Live PG/Sheets green sync dot (replaces bulky banner badge)
    if ((v.isCmd || v.isEffectiveCmd || v.isSubAdmin || v.isAccounts || v.isAudit) && !document.getElementById('smyk12114HdrSyncDot')) {
      const dot = document.createElement('span');
      dot.id = 'smyk12114HdrSyncDot';
      dot.className = 'smyk12114-hdr-sync-dot';
      dot.title = 'PG Master Ledger: LIVE | Sheet Mirror: SYNCED';
      dot.setAttribute('aria-label', 'PG Master Ledger Live and Sheet Mirror Synced');
      dot.innerHTML = '<span class="smyk12114-dot-pulse"></span><span>Live</span>';
      right.insertBefore(dot, right.firstChild);
    }

    // 2. Compact Branch Selector inside top header (syncs with STATE.selectedBranch / setAdminBranchScopeV733)
    const det = Array.isArray(bs.allBranchesDetailed) ? bs.allBranchesDetailed : [];
    const allowed = Array.isArray(v.allowedBranches) ? v.allowedBranches.filter((b) => String(b).toUpperCase() !== 'ALL') : [];
    if (!document.getElementById('smyk12114HdrBranchSelect') && (v.canViewAllBranches || allowed.length > 0)) {
      const sel = document.createElement('select');
      sel.id = 'smyk12114HdrBranchSelect';
      sel.className = 'smyk12114-hdr-branch-sel';
      sel.setAttribute('aria-label', 'Active Branch Scope');
      const cnt = (bs.adminBranchCounts && bs.adminBranchCounts.total) || det.length || 160;
      const bo = det.filter((x) => x.isBrandOwned);
      const pr = det.filter((x) => !x.isBrandOwned);
      const curBr = String((window.STATE && (window.STATE.adminBranchScope || window.STATE.selectedBranch)) || 'ALL');
      if (v.canViewAllBranches) {
        sel.innerHTML = `
          <option value="ALL" ${curBr === 'ALL' ? 'selected' : ''}>All Branches (${cnt})</option>
          <option value="BRAND_OWNED" ${curBr === 'BRAND_OWNED' ? 'selected' : ''}>Brand-Owned (${bo.length || 34})</option>
          <option value="PARTNER" ${curBr === 'PARTNER' ? 'selected' : ''}>Partners (${pr.length || 126})</option>
          ${bo.slice(0, 40).map((b) => `<option value="${escHtml(b.branch)}" ${curBr === b.branch ? 'selected' : ''}>🏢 ${escHtml(b.branch)}</option>`).join('')}
        `;
      } else {
        sel.innerHTML = `${allowed.length > 1 ? `<option value="ALL">My Branches (${allowed.length})</option>` : ''}${allowed.map((b) => `<option value="${escHtml(b)}" ${curBr === b ? 'selected' : ''}>${escHtml(b)}</option>`).join('')}`;
      }
      sel.addEventListener('change', () => {
        if (window.STATE) window.STATE.selectedBranch = sel.value;
        if (typeof window.setAdminBranchScopeV733 === 'function') window.setAdminBranchScopeV733(sel.value);
        else if (typeof window.renderActiveStage === 'function') window.renderActiveStage({ forceFresh: true });
      });
      const navBar = document.getElementById('smyk700TopNavBar');
      if (navBar && navBar.parentElement === hdr) navBar.insertAdjacentElement('afterend', sel);
      else right.insertBefore(sel, right.firstChild);
    }
  }

  // Universal 4-Entity Visual Journey Stepper (100% live PG data driven: green done -> blue current -> muted upcoming)
  const JOURNEY_FLOWS_V12114 = {
    STUDENT: ['Enquiry', 'Admission', 'Batch & Attendance', 'Fee Cleared', 'Branch Verified', 'Certificate Issued', 'Alumni/Placement'],
    FRANCHISE_LEAD: ['Enquiry', 'Discovery', 'Proposal', 'Site & KYC', 'Agreement Signed', 'Center Live'],
    PARTNER_CENTER: ['Onboarded', 'Branding & Kiosk', 'First Batch', 'Monthly Active', 'Top Performer'],
    ALUMNI: ['Certified', 'Portfolio', 'Interview Prep', 'Placed', 'Ambassador']
  };

  function computeJourneyStepIndexV12114(entityType, rec, opts) {
    const r = rec || {};
    const t = cleanStr(entityType).toUpperCase();
    if (t === 'STUDENT') {
      const due = Number(r.balanceDueRs != null ? r.balanceDueRs : (r.balance_due != null ? r.balance_due : 0));
      const certStage = cleanStr(r.certStage || r.certificateStatus || r.journeyStage || '').toUpperCase();
      const placed = Boolean(r.isPlaced || r.placedCompany || /PLACED|ALUMNI/i.test(certStage));
      const issued = Boolean(r.certIssued || /ISSUED/i.test(certStage));
      const branchVer = Boolean(r.branchVerified || /BRANCH_APPROVED|ADMIN_QUEUE|READY_TO_ISSUE|VERIFIED/i.test(certStage));
      const feeClear = due <= 0 && Number(r.paidFeeRs || r.total_paid || r.totalFeeRs || 1) > 0;
      const hasBatch = Boolean(cleanStr(r.faculty || r.batchSlot || r.batch_name) && !/unassigned/i.test(cleanStr(r.faculty || '')));
      if (placed) return 7;
      if (issued) return 6;
      if (branchVer) return 5;
      if (feeClear) return 4;
      if (hasBatch) return 3;
      return 2; // Admitted (Enquiry & Admission done, current = Batch & Attendance)
    }
    if (t === 'FRANCHISE_LEAD') {
      const st = cleanStr(r.stage || r.status || r.bucket || '').toUpperCase();
      if (r.isLiveInStudentPortal || /LIVE|LAUNCHED|ACTIVE_CENTER/i.test(st)) return 6;
      if ((r.checks && r.checks.L5) || /AGREEMENT|SIGNED|CLOSED_WON|PAID/i.test(st) || (Number(r.paidAmt || 0) >= Number(r.totalContracted || 750000) && Number(r.paidAmt || 0) > 0)) return 5;
      if (/SITE|KYC|LOI|VISIT/i.test(st) || Number(r.paidAmt || 0) > 0) return 4;
      if (/PROPOSAL|HOT|NEGOTIATION|QUOTED/i.test(st)) return 3;
      if (/DISCOVERY|WARM|CONNECTED|QUALIFIED|FOLLOW/i.test(st)) return 2;
      return 1;
    }
    if (t === 'PARTNER_CENTER') {
      const rev = Number(r.mtdCollectedRs || r.collectedRs || r.amtRs || 0);
      const adm = Number(r.admCount || r.studentsCount || r.totalAdmissions || 0);
      const st = cleanStr(r.status || r.tier || '').toUpperCase();
      if (/TOP|STAR|PLATINUM|CHAMPION/i.test(st) || rev >= 300000) return 5;
      if (/ACTIVE|LIVE/i.test(st) && (rev > 0 || adm >= 5)) return 4;
      if (adm > 0) return 3;
      if (r.kioskReady || r.brandingDone || /BRANDING|KIOSK/i.test(st)) return 2;
      return 1;
    }
    if (t === 'ALUMNI') {
      const st = cleanStr(r.alumniStage || r.status || '').toUpperCase();
      if (/AMBASSADOR|MENTOR|SPOTLIGHT/i.test(st) || r.isAmbassador) return 5;
      if (cleanStr(r.company || r.placedCompany || '') || /PLACED/i.test(st)) return 4;
      if (/INTERVIEW|SHORTLIST/i.test(st)) return 3;
      if (/PORTFOLIO|RESUME/i.test(st)) return 2;
      return 1;
    }
    return 1;
  }

  function renderSamyakJourneyStepperV12114(entityType, record, opts) {
    const t = cleanStr(entityType).toUpperCase();
    const steps = JOURNEY_FLOWS_V12114[t] || JOURNEY_FLOWS_V12114.STUDENT;
    const completedCount = computeJourneyStepIndexV12114(t, record, opts);
    const compact = Boolean(opts && opts.compact);
    return `
      <div class="smyk12114-stepper ${compact ? 'is-compact' : ''}" data-journey-entity="${escHtml(t)}" data-journey-completed="${completedCount}" role="list" aria-label="${escHtml(t)} Journey Stepper">
        ${steps.map((lbl, idx) => {
          const state = idx < completedCount ? 'done' : (idx === completedCount ? 'current' : 'upcoming');
          return `
            <div class="smyk12114-step is-${state}" role="listitem" title="${escHtml(lbl)} (${state})">
              <span class="smyk12114-step-dot">${state === 'done' ? '✓' : (idx + 1)}</span>
              <span class="smyk12114-step-lbl">${escHtml(lbl)}</span>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }
  window.renderSamyakJourneyStepperV12114 = renderSamyakJourneyStepperV12114;

  // Auto-inject Partner Center Journey Stepper on Franchise Partner Center tables/cards when visible
  function mountPartnerCenterSteppersV12114() {
    const stage = document.getElementById('smyk700AppleOsStage');
    if (!stage) return;
    const act = cleanStr((window.STATE && window.STATE.activeTab) || '').toUpperCase();
    if (act !== 'FRANCHISE') return;
    stage.querySelectorAll('.smyk854-lead-card, .smyk1211-partner-card').forEach((card) => {
      if (card.querySelector('.smyk12114-stepper')) return;
      const isPartnerCard = card.classList.contains('smyk1211-partner-card');
      const txt = cleanStr(card.textContent || '');
      const html = renderSamyakJourneyStepperV12114(isPartnerCard ? 'PARTNER_CENTER' : 'FRANCHISE_LEAD', { status: txt }, { compact: true });
      const wrap = document.createElement('div');
      wrap.style.marginTop = '8px';
      wrap.innerHTML = html;
      card.appendChild(wrap);
    });
  }

  // Floating ↑ Back-to-Top Arrow (appears smoothly when scrollY > 360px, cleanly >= 16px above Ask Muse)
  function mountBackToTopArrowV12114() {
    let btn = document.getElementById('smyk12114BackToTopBtn');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'smyk12114BackToTopBtn';
      btn.type = 'button';
      btn.className = 'smyk12114-back-to-top';
      btn.setAttribute('aria-label', 'Back to top');
      btn.title = 'Back to top';
      btn.innerHTML = '↑';
      btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (document.documentElement) document.documentElement.scrollTop = 0;
        if (document.body) document.body.scrollTop = 0;
        const scrollers = document.querySelectorAll('#smyk700AppleOsStage, #smyk1211PersonalCard, #smyk1214MobileShell, .smyk1214-mobile-body, main');
        scrollers.forEach((s) => { if (s && s.scrollTop > 0) s.scrollTo({ top: 0, behavior: 'smooth' }); });
      });
      document.body.appendChild(btn);
    }
    const updateVisibility = () => {
      const y = window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
      let innerY = 0;
      document.querySelectorAll('#smyk700AppleOsStage, #smyk1211PersonalCard, #smyk1214MobileShell, .smyk1214-mobile-body').forEach((s) => {
        if (s && s.scrollTop > innerY) innerY = s.scrollTop;
      });
      const show = Math.max(y, innerY) > 360;
      btn.classList.toggle('is-visible', show);
      btn.setAttribute('aria-hidden', show ? 'false' : 'true');
    };
    if (!window.__SMYK_V12114_BTT_WIRED__) {
      window.__SMYK_V12114_BTT_WIRED__ = true;
      window.addEventListener('scroll', updateVisibility, { passive: true });
      document.addEventListener('scroll', updateVisibility, { passive: true, capture: true });
    }
    updateVisibility();
  }

  // ---------------------------------------------------------------------------
  // 7. v12.1.15 (Gate 134) — Two Hard Frontend Privacy Firewalls (UI + View As)
  //    Firewall 1: HO-Only Terminology (no Brand-Owned / Partner / Arpita / JV
  //                outside real CMD, Admins, HR, HO/Corporate Office, or in View As)
  //    Firewall 2: CMD-Only Branch Counts (no 27/28/34/93/160/(160)/74/93 outside
  //                real CMD NOT in View As)
  // ---------------------------------------------------------------------------
  function getPrivacyFlagsUiV12115() {
    const st = window.STATE || {};
    const v = (st.bootstrap && st.bootstrap.viewer) || st.viewer || {};
    const realEm = cleanStr(st.realEmail || v.realEmail || localStorage.getItem('smyk733_real_auth_email') || st.email || '').toLowerCase();
    const effEm = cleanStr(st.previewEmail || st.email || v.email || realEm).toLowerCase();
    const vaRole = cleanStr(st.viewAsRole || (window.__SAMYAK_VIEW_AS__ && window.__SAMYAK_VIEW_AS__.role) || '');
    const urlP = (typeof window !== 'undefined' && window.location && window.URLSearchParams)
      ? new window.URLSearchParams(window.location.search || '')
      : null;
    const urlEmail = cleanStr(urlP && urlP.get('email')).toLowerCase();
    const urlViewAs = cleanStr(urlP && (urlP.get('viewAs') || urlP.get('viewAsRole')));
    const effEmFinal = effEm || urlEmail;
    const realEmFinal = realEm || urlEmail;
    const vaFinal = vaRole || urlViewAs;
    const isViewAs = Boolean(
      v.isPreviewingRole ||
      (vaFinal && !/^(cmd|owner|superadmin|mm_owner)$/i.test(vaFinal)) ||
      (realEmFinal && effEmFinal && realEmFinal !== effEmFinal)
    );
    const isRealCmdNotViewAs = Boolean(!isViewAs && realEmFinal === 'mmittal2000@gmail.com' && (!effEmFinal || effEmFinal === 'mmittal2000@gmail.com'));
    const roleLow = cleanStr(v.role || vaFinal || '').toLowerCase();
    const isFrontlineRole = /\b(counselor|counsellor|faculty|teacher|partner|franchise)\b/i.test(roleLow) || (urlEmail && urlEmail !== 'mmittal2000@gmail.com' && !roleLow);
    const brs = Array.isArray(v.allowedBranches) ? v.allowedBranches : [];
    const isHoBr = !isFrontlineRole && brs.some((b) => /corporate\s*office|head\s*office|\bho\b/i.test(String(b || '')));
    const isHoTermAllowed = Boolean(
      isRealCmdNotViewAs ||
      (!isViewAs && !isFrontlineRole && (v.isSubAdmin || v.isHr || v.isHrHead || v.isAccounts || v.isAudit || /\b(sub[\s-]?admin|admin|hr|corporate\s*office|head\s*office)\b/i.test(roleLow) || isHoBr))
    );
    const isBranchCountsAllowed = isRealCmdNotViewAs;
    return { isViewAs, isRealCmdNotViewAs, isHoTermAllowed, isBranchCountsAllowed };
  }

  function scrubPrivacyTextUiV12115(raw, flags) {
    if (typeof raw !== 'string' || !raw) return raw;
    let out = raw;
    if (!flags.isHoTermAllowed) {
      out = out.replace(/\bCOMPANY\s+BRAND[\s-]+OWNED\b/gi, 'Samyak Network');
      out = out.replace(/\bBrand[\s-]+Owned\s+(?:Centers?|Branches|Hubs?)\b/gi, 'Samyak Branches');
      out = out.replace(/\bBrand[\s-]+Owned\b/gi, 'Branch');
      out = out.replace(/\bPartner\s*&\s*Franchise\b/gi, 'Samyak Network');
      out = out.replace(/\bPartners\s*&\s*Franchise\b/gi, 'Samyak Network');
      out = out.replace(/\bPartner\s+Centers?\b/gi, 'Center');
      out = out.replace(/\bPartner\s+Network\b/gi, 'Samyak Network');
      out = out.replace(/\bMy\s+Partner\s+Center\b/gi, 'My Center');
      out = out.replace(/\bPartners?\b/gi, 'Center');
      out = out.replace(/\bArpita(?:'s|’s)?\s*(?:4\s*)?(?:NCR\s*)?(?:JV\s*)?(?:centers?|branches)?\b/gi, 'Network Center');
      out = out.replace(/\bJoint\s+Ventures?\b/gi, 'Center');
      out = out.replace(/\bJV\b/g, 'Center');
    }
    if (!flags.isBranchCountsAllowed) {
      out = out.replace(/\(\s*(?:27|28|34|36|93|108|116|126|133|144|148|150\+?|160)\s*(?:Centers?|Branches|Hubs?|Active)?\s*\)/gi, '');
      out = out.replace(/\b(?:27|28|34|36|93|108|116|126|133|144|148|160)\s+(?:Active\s+)?(?:Brand[\s-]+Owned\s+|Partner\s+|Samyak\s+|Network\s+)?(?:Centers?|Branches|Hubs?)\b/gi, 'Samyak Network');
      out = out.replace(/\b\d{1,3}\s*\/\s*(?:93|108|116|133|144|148|160)\s*(?:Active|Operating|Branches|Centers)?\b/gi, 'Network');
      out = out.replace(/\bAll\s+Authorized\s+Branches\s*\(\s*\d+\s*\)/gi, 'All Authorized Branches');
      out = out.replace(/\bAll\s+Network\s+Branches\s*\(\s*\d+\s*\)/gi, 'All Authorized Branches');
      out = out.replace(/\b(?:Branch|Branches|Network)\s*\(\s*(?:27|28|34|93|126|133|144|148|160)\s*\)/gi, 'Samyak Network');
    }
    return out;
  }

  function enforcePrivacyFirewallsInDomV12115() {
    const flags = getPrivacyFlagsUiV12115();
    if (flags.isHoTermAllowed && flags.isBranchCountsAllowed) return;
    const roots = [document.body].filter(Boolean);
    for (const root of roots) {
      try {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
        let node;
        while ((node = walker.nextNode())) {
          const val = node.nodeValue;
          if (!val || val.trim().length < 2) continue;
          const pTag = node.parentElement && node.parentElement.tagName;
          if (pTag === 'SCRIPT' || pTag === 'STYLE' || pTag === 'CODE' || pTag === 'TEXTAREA' || pTag === 'INPUT') continue;
          const next = scrubPrivacyTextUiV12115(val, flags);
          if (next !== val) node.nodeValue = next;
        }
        // Scrub <option> and <optgroup> labels (e.g. Branch filter dropdowns)
        root.querySelectorAll('optgroup[label]').forEach((og) => {
          const cur = og.getAttribute('label') || '';
          const nxt = scrubPrivacyTextUiV12115(cur, flags);
          if (nxt !== cur) og.setAttribute('label', nxt);
        });
        root.querySelectorAll('option').forEach((op) => {
          const cur = op.textContent || '';
          const nxt = scrubPrivacyTextUiV12115(cur, flags);
          if (nxt !== cur) op.textContent = nxt;
        });
      } catch (_eWalk) {}
    }
  }
  window.SamyakPrivacyFirewallV12115 = {
    getFlags: getPrivacyFlagsUiV12115,
    scrubText: (t) => scrubPrivacyTextUiV12115(t, getPrivacyFlagsUiV12115()),
    enforceDom: enforcePrivacyFirewallsInDomV12115,
    scrubDom: enforcePrivacyFirewallsInDomV12115
  };

  window.addEventListener('samyak:stage-rendered', () => {
    unifyLegacyHelpTriggersV12113();
    mountHeaderBranchAndSyncDotV12114();
    mountPartnerCenterSteppersV12114();
    mountBackToTopArrowV12114();
    enforcePrivacyFirewallsInDomV12115();
    setTimeout(enforcePrivacyFirewallsInDomV12115, 250);
  });
  setTimeout(() => {
    unifyLegacyHelpTriggersV12113();
    mountHeaderBranchAndSyncDotV12114();
    mountBackToTopArrowV12114();
    enforcePrivacyFirewallsInDomV12115();
  }, 350);
  setInterval(() => {
    if (!document.hidden) enforcePrivacyFirewallsInDomV12115();
  }, 1500);

  window.SamyakV12111SubTabIsolation = {
    apply: applyV12111PolishPass,
    state: SUBTAB_STATE,
    renderJourneyStepper: renderSamyakJourneyStepperV12114,
    enforcePrivacy: enforcePrivacyFirewallsInDomV12115
  };
})(window, document);
