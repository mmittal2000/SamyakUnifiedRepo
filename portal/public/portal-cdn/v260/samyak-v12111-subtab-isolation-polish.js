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
    ADMIN: 'USERS_DIRECTORY'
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

    // Highlight exact active Top Pill (Forms pill in right header highlighted when on Forms, NOT Students!)
    const nav = document.getElementById('smyk700TopNavBar');
    const formsOn = isFormsActiveNowV12111();
    const formsBtn = document.getElementById('smyk1218TopFormsPinBtn') || (nav && nav.querySelector('[data-tab="FORMS"]'));
    const stuBtn = nav && nav.querySelector('[data-tab="STUDENTS"]');
    if (formsOn) {
      if (formsBtn) formsBtn.classList.add('active');
      if (stuBtn) stuBtn.classList.remove('active');
    } else {
      if (formsBtn) formsBtn.classList.remove('active');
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
      const trs = Array.from(tbody.querySelectorAll(':scope > tr:not(.smyk12120-lead-detail-row)'));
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
      { id: 'BRAND_OWNED', label: '🏢 Brand-Owned' + ((window.SamyakV12163 && window.SamyakV12163.brandOwnedCount && window.SamyakV12163.brandOwnedCount()) ? ' (' + window.SamyakV12163.brandOwnedCount() + ')' : '') }, // v12.1.63: live Branch Master count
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
      (curSub === 'ATTENDANCE_QA' || curSub === 'ATTENDANCE' || curSub === 'BATCHES') ? 'ATTENDANCE_QA' :
      (curSub === 'CERTIFICATES' || curSub === 'PLACEMENTS') ? 'CERTIFICATES' :
      (curSub === 'COUNSELOR_DESK' || curSub === 'DUE_DESK' || curSub === 'ACADEMIC_QA' || curSub === 'ACADEMICS' || curSub === 'FEES' || curSub === 'COURSES_FEES' || curSub === 'ALUMNI' || curSub === 'SUBMITTED_FORMS' || curSub === 'CORRECTIONS') ? curSub :
      'DIRECTORY';

    const pills = [
      { id: 'DIRECTORY', label: '🎓 Student 360°' },
      ...(!viewer.isPartner ? [
        { id: 'COUNSELOR_DESK', label: '👩‍💼 Counselor Desk' },
        { id: 'DUE_DESK', label: '📞 Due Team Desk' }
      ] : []),
      { id: feesTargetSub, label: '💰 Fees & Receipts' },
      { id: 'ATTENDANCE_QA', label: '📅 Attendance & Batches' },
      { id: 'CERTIFICATES', label: '🏅 Certificates & Placements' }
    ];
    const moreItems = [
      { id: 'ACADEMIC_QA', label: '🎓 Academic QA & Micro-Syllabus', onClick: () => window.navV700 && window.navV700('STUDENTS', 'ACADEMIC_QA') },
      { id: 'ALL_FORMS', label: '➕ All Operational Forms (14)', onClick: () => window.navV700 && window.navV700('STUDENTS', 'ALL_FORMS') },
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
      { id: 'USERS_DIRECTORY', label: '🛡️ Master Registry' },
      { id: 'CMD_DUAL_PNL', label: '📊 Dual P&L & Command' },
      { id: 'TICKETS_HELPDESK', label: '🎫 Tickets & Helpdesk' },
      { id: 'AI_CALL_LOGS', label: '📞 AI Call Logs' }, // v12.1.61 (Gate 180)
      { id: 'BRANCH_MASTER', label: '🏢 Branch Master' }, // v12.1.63 (Gate 182)
      { id: 'AUDIT_REPORTS', label: '📑 Audit & Release Reports' }, // v12.1.63 (Gate 182)
      { id: 'SYSTEM_PARITY', label: '⚙️ System & Parity' }
    ];
    if (!SUBTAB_STATE.ADMIN || SUBTAB_STATE.ADMIN === 'MODULE_ACCESS' || SUBTAB_STATE.ADMIN === 'STAFF_ROLES') {
      SUBTAB_STATE.ADMIN = 'USERS_DIRECTORY';
    }
    const isStrictCmdOrHoNotViewAsV12122 = (() => {
      const st = window.STATE || {};
      const realEm = cleanStr(st.realEmail || (st.bootstrap && st.bootstrap.viewer && st.bootstrap.viewer.realEmail) || st.email || '').toLowerCase();
      const effEm = cleanStr(st.previewEmail || st.email || realEm).toLowerCase();
      const va = cleanStr(st.viewAsRole || '');
      if (va || (effEm && effEm !== realEm)) return false;
      return ['mmittal2000@gmail.com', 'afrojk200@gmail.com', 'afroz@samyakinfotech.com', 'monikasain223@gmail.com', 'smilewithmahak@gmail.com'].includes(realEm);
    })();
    const adminMore = [
      { id: 'ACCOUNTABILITY', label: '🎯 Staff Accountability & Trends', onClick: () => window.ensureAndRunLazyModuleV12122('accountability', 'openCmdAccountabilityTrendsV1170', 'WEEKLY') },
      { id: 'STUDENT_VOC', label: '📣 Brand-Owned Student VoC', onClick: () => {
        SUBTAB_STATE.ADMIN = 'STUDENT_VOC';
        const host = panel.querySelector('#smyk12111AdminDynamicHost');
        Array.from(panel.children).filter((el) => el.id !== 'smyk12111SubTabBar' && el.id !== 'smyk12111AdminDynamicHost' && !el.classList.contains('smyk700-subtab-tray')).forEach((el) => { el.style.display = 'none'; });
        window.ensureAndRunLazyModuleV12122('voc', 'openBrandOwnedVocDashboardV1190', host || null);
      } },
      ...(isStrictCmdOrHoNotViewAsV12122 ? [{ id: 'SEO_COMMAND', label: '🌐 Marketing, SEO & AI Visibility', onClick: () => {
        SUBTAB_STATE.ADMIN = 'SEO_COMMAND';
        const host = panel.querySelector('#smyk12111AdminDynamicHost');
        Array.from(panel.children).filter((el) => el.id !== 'smyk12111SubTabBar' && el.id !== 'smyk12111AdminDynamicHost' && !el.classList.contains('smyk700-subtab-tray')).forEach((el) => { el.style.display = 'none'; });
        window.ensureAndRunLazyModuleV12122('seo-command', 'openSeoVisibilityCommandV1120', host || null);
      } }] : []),
      { id: 'RULES_CONTROL', label: '🛡️ Rules & Automations', onClick: () => window.ensureAndRunLazyModuleV12122('rules', 'openRulesControlCenterV1098') },
      { id: 'UNIFIED_HR', label: '🪪 Unified HR & Legal Vault', onClick: () => window.ensureAndRunLazyModuleV12122('hr', 'openUnifiedHrSuiteV1100', 'leaves') }
    ];
    mountSubTabBarInPanel(panel, 'ADMIN', pills, SUBTAB_STATE.ADMIN, (nextId) => {
      SUBTAB_STATE.ADMIN = nextId;
      if (nextId === 'CMD_DUAL_PNL') {
        if (window.navV700) {
          window.navV700('ADMIN', 'CMD_DUAL_PNL');
          return;
        }
      } else if (nextId === 'USERS_DIRECTORY') {
        if (window.STATE && window.STATE.subTab && window.STATE.subTab.ADMIN && window.STATE.subTab.ADMIN !== 'USERS_DIRECTORY' && window.navV700) {
          window.navV700('ADMIN', 'USERS_DIRECTORY');
          return;
        }
      }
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
    } else if (cur === 'AI_CALL_LOGS') {
      baseCards.forEach((el) => { el.style.display = 'none'; });
      dynHost.style.display = 'block';
      if (window.SamyakV12161 && typeof window.SamyakV12161.renderCallLogs === 'function') window.SamyakV12161.renderCallLogs(dynHost);
      else dynHost.innerHTML = '<div class="card700" style="padding:16px;">Loading 📞 AI Call Logs…</div>';
    } else if (cur === 'BRANCH_MASTER' || cur === 'AUDIT_REPORTS') {
      baseCards.forEach((el) => { el.style.display = 'none'; });
      dynHost.style.display = 'block';
      const fn = cur === 'BRANCH_MASTER' ? 'renderBranchMaster' : 'renderReports';
      if (window.SamyakV12163 && typeof window.SamyakV12163[fn] === 'function') window.SamyakV12163[fn](dynHost);
      else dynHost.innerHTML = '<div class="card700" style="padding:16px;">Loading…</div>';
    } else if (cur === 'SYSTEM_PARITY') {
      baseCards.forEach((el) => { el.style.display = 'none'; });
      dynHost.style.display = 'block';
      renderAdminSystemParityV12111(dynHost);
    } else {
      dynHost.style.display = 'none';
      baseCards.forEach((el) => {
        el.style.display = '';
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
    // v12.1.83a: a "not part of your role" notice (v700 tab guard) gets no sub-tab bar.
    if (activePanel.querySelector('[data-v12183-tab-guard]')) return;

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

  // v12.1.16 Delete-First Anti-Flicker: Strictly event-driven (ZERO setInterval DOM mutation loops!)
  window.addEventListener('resize', () => {
    if (typeof fitSubTabsOneLineV12116 === 'function') fitSubTabsOneLineV12116();
  }, { passive: true });

  // ---------------------------------------------------------------------------
  // 5. v12.1.13 (Gate 132) — Lazy Module Loader + Universal Click-Outside &
  //    Escape Key Close Controller + Unified Help -> Ask Muse Router
  // ---------------------------------------------------------------------------
  const loadedLazyModulesV12113 = new Map();
  function loadSamyakLazyModuleV12113(modName) {
    const key = cleanStr(modName).toLowerCase();
    if (!key) return Promise.resolve(false);
    if (loadedLazyModulesV12113.has(key)) return loadedLazyModulesV12113.get(key);
    const meta = document.querySelector(`meta[name="samyak-lazy-module"][data-module="${key}"]`);
    if (!meta) return Promise.resolve(false);
    const src = meta.getAttribute('content');
    if (!src) return Promise.resolve(false);
    const prom = new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = src;
      s.defer = true;
      s.onload = () => resolve(true);
      s.onerror = () => { loadedLazyModulesV12113.delete(key); resolve(false); };
      document.body.appendChild(s);
    });
    loadedLazyModulesV12113.set(key, prom);
    return prom;
  }
  window.loadSamyakLazyModuleV12113 = loadSamyakLazyModuleV12113;
  window.ensureAndRunLazyModuleV12122 = async function ensureAndRunLazyModuleV12122(modName, fnName, ...args) {
    if (typeof window[fnName] === 'function') return window[fnName](...args);
    await loadSamyakLazyModuleV12113(modName);
    if (typeof window[fnName] === 'function') return window[fnName](...args);
    return null;
  };

  // Hydrate relevant lazy secondary modules ONLY when user visits that tab (keeps initial paint <= 650 KB gz)
  window.addEventListener('samyak:stage-rendered', () => {
    const act = cleanStr((window.STATE && window.STATE.activeTab) || '').toUpperCase();
    if (act === 'ADMIN') {
      ['rules', 'pnl', 'accountability', 'voc', 'seo-command', 'hr', 'kiosk'].forEach(loadSamyakLazyModuleV12113);
    } else if (act === 'STUDENTS') {
      ['academics', 'alumni'].forEach(loadSamyakLazyModuleV12113);
    } else if (act === 'FRANCHISE') {
      loadSamyakLazyModuleV12113('franchise-b2b');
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
          if (el && el.getAttribute('data-mandatory-login-wall') === '1') return;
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
    // v12.1.24: Green "● Live" pill removed completely from top header; keep branch filters inside page bars only.
    const straySyncDot = document.getElementById('smyk12114HdrSyncDot');
    if (straySyncDot && straySyncDot.parentNode) straySyncDot.parentNode.removeChild(straySyncDot);
    const strayHdrBr = document.getElementById('smyk12114HdrBranchSelect');
    if (strayHdrBr && strayHdrBr.parentNode) strayHdrBr.parentNode.removeChild(strayHdrBr);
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

  // ---------------------------------------------------------------------------
  // 8. v12.1.16 (Gate 135) — Priority-First 1-Line Adaptive Sub-Tabs,
  //    Collapsible Urgency Panels, Staff Photo + Momentum Ring, Canonical Forms,
  //    CMD 1-Click Branch Cash Reset & Always-On Krishna Energy Pack
  // ---------------------------------------------------------------------------
  function isMutedAllSoundsV12116() {
    try { return localStorage.getItem('smyk_mute_all_sounds') === '1'; } catch (_e) { return false; }
  }
  window.toggleMuteAllSoundsV12116 = function () {
    const next = !isMutedAllSoundsV12116();
    try { localStorage.setItem('smyk_mute_all_sounds', next ? '1' : '0'); } catch (_e) {}
    if (next && window.SamyakFocusFluteV12115 && window.SamyakFocusFluteV12115.isPlaying()) {
      window.SamyakFocusFluteV12115.stop();
    }
    if (next && window.SamyakKanhaVoiceV12115) window.SamyakKanhaVoiceV12115.stop();
    return next;
  };

  function fitSubTabsOneLineV12116() {
    document.querySelectorAll('.smyk12111-subtab-bar, .smyk12114-l2-bar').forEach((bar) => {
      if (!bar || bar.offsetWidth <= 0) return;
      const pills = Array.from(bar.querySelectorAll(':scope > button:not(.smyk12116-more-btn)'));
      if (!pills.length) return;
      let moreWrap = bar.querySelector(':scope > .smyk12116-more-wrap');
      if (moreWrap) {
        moreWrap.querySelectorAll('button').forEach((b) => bar.insertBefore(b, moreWrap));
        moreWrap.remove();
      }
      pills.forEach((p) => { p.style.display = ''; });
      const maxW = bar.clientWidth - 96;
      let used = 0;
      const overflow = [];
      for (let i = 0; i < pills.length; i++) {
        const w = Math.ceil(pills[i].getBoundingClientRect().width) + 8;
        if (used + w <= maxW || i < 2) {
          used += w;
        } else {
          overflow.push(pills[i]);
        }
      }
      // v12.1.67: a "More (1)" menu hides one pill behind a click — keep a single overflow pill inline instead.
      if (overflow.length > 1) {
        const wrap = document.createElement('div');
        wrap.className = 'smyk12116-more-wrap';
        wrap.style.cssText = 'position:relative;display:inline-flex;flex-shrink:0;';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'smyk12111-subtab-pill smyk12116-more-btn';
        btn.textContent = `More (${overflow.length}) ▾`;
        const pop = document.createElement('div');
        pop.className = 'smyk12116-more-pop';
        pop.style.cssText = 'display:none;position:absolute;top:calc(100% + 6px);right:0;z-index:8800;min-width:210px;padding:8px;border-radius:14px;background:var(--bg-card,#FCFBF9);border:1px solid var(--border-subtle,#E2DFD9);box-shadow:0 16px 36px rgba(15,23,42,0.16);flex-direction:column;gap:5px;';
        overflow.forEach((p) => {
          p.style.width = '100%';
          p.style.justifyContent = 'flex-start';
          pop.appendChild(p);
        });
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          pop.style.display = pop.style.display === 'flex' ? 'none' : 'flex';
        });
        wrap.appendChild(btn);
        wrap.appendChild(pop);
        bar.appendChild(wrap);
      }
    });
  }

  function applyCollapsibleHeavyPanelsV12116() {
    const targets = [
      { sel: '#smyk1110BrainBriefStrip', key: 'brain_brief', title: '🧠 Samyak Brain Live Brief', urgency: 'indigo', badge: '🟣 Reference' },
      { sel: '[data-panel-kind="control-automations"], #smyk77AutomationsCard', key: 'ctrl_auto', title: '⚙️ Control Center Automations', urgency: 'green', badge: '🟢 Clear' }
    ];
    const colors = {
      red: { bg: 'rgba(220,38,38,0.10)', fg: '#DC2626', bd: 'rgba(220,38,38,0.28)' },
      amber: { bg: 'rgba(217,119,6,0.10)', fg: '#D97706', bd: 'rgba(217,119,6,0.28)' },
      green: { bg: 'rgba(16,185,129,0.10)', fg: '#059669', bd: 'rgba(16,185,129,0.28)' },
      indigo: { bg: 'rgba(109,93,251,0.10)', fg: '#6D5DFB', bd: 'rgba(109,93,251,0.28)' }
    };
    targets.forEach((t) => {
      const el = document.querySelector(t.sel);
      if (!el || el.getAttribute('data-v12116-collapsible') === '1') return;
      el.setAttribute('data-v12116-collapsible', '1');
      const lsKey = 'smyk12116_panel_open_' + t.key;
      const isOpen = localStorage.getItem(lsKey) === '1';
      const c = colors[t.urgency] || colors.indigo;
      const hdr = document.createElement('div');
      hdr.className = 'smyk12116-collapse-hdr';
      hdr.style.cssText = `display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 14px;border-radius:12px;border:1px solid ${c.bd};background:${c.bg};margin-bottom:${isOpen ? '8px' : '0'};cursor:pointer;`;
      hdr.innerHTML = `<div style="display:flex;align-items:center;gap:8px;font-weight:800;font-size:12.5px;color:var(--text-primary,#18181B);"><span>${t.title}</span><span style="font-size:11px;font-weight:800;color:${c.fg};">${t.badge}</span></div><button type="button" class="smyk12116-collapse-btn" style="border:1px solid ${c.bd};background:var(--bg-card,#fff);color:${c.fg};border-radius:999px;padding:4px 11px;font-size:11.5px;font-weight:800;cursor:pointer;">${isOpen ? '▴ Collapse' : '▾ Expand'}</button>`;
      const bodyChildren = Array.from(el.children);
      bodyChildren.forEach((ch) => { ch.style.display = isOpen ? '' : 'none'; });
      el.insertBefore(hdr, el.firstChild);
      hdr.addEventListener('click', () => {
        const nowOpen = localStorage.getItem(lsKey) !== '1';
        localStorage.setItem(lsKey, nowOpen ? '1' : '0');
        bodyChildren.forEach((ch) => { ch.style.display = nowOpen ? '' : 'none'; });
        hdr.style.marginBottom = nowOpen ? '8px' : '0';
        const btn = hdr.querySelector('.smyk12116-collapse-btn');
        if (btn) btn.textContent = nowOpen ? '▴ Collapse' : '▾ Expand';
      });
    });
  }

  // Staff Profile Photo (256x256 <30KB square-crop) + Animated Momentum Ring + De-cluttered Name Menu
  async function compressSquareAvatarV12116(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Read failed'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Invalid image'));
        img.onload = () => {
          const c = document.createElement('canvas');
          c.width = 256; c.height = 256;
          const ctx = c.getContext('2d');
          const side = Math.min(img.naturalWidth, img.naturalHeight);
          const sx = Math.floor((img.naturalWidth - side) / 2);
          const sy = Math.floor((img.naturalHeight - side) / 2);
          ctx.drawImage(img, sx, sy, side, side, 0, 0, 256, 256);
          let out = c.toDataURL('image/webp', 0.78);
          if (!out.startsWith('data:image/webp') || out.length > 38000) out = c.toDataURL('image/jpeg', 0.74);
          resolve(out);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }
  window.uploadStaffProfilePhotoV12116 = async function (inputEl) {
    const file = inputEl && inputEl.files && inputEl.files[0];
    if (!file) return;
    const em = cleanStr((window.STATE && window.STATE.email) || (new URLSearchParams(window.location.search)).get('email') || '').toLowerCase();
    const dataUrl = await compressSquareAvatarV12116(file);
    const r = await fetch('/api/v12116/profile/photo?email=' + encodeURIComponent(em), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-samyak-user': em },
      body: JSON.stringify({ email: em, photoDataUrl: dataUrl })
    });
    const j = await r.json();
    if (j && j.ok) {
      window.__SMYK_PROFILE_V12116 = Object.assign({}, window.__SMYK_PROFILE_V12116 || {}, { photoDataUrl: dataUrl });
      mountProfileMomentumRingV12116();
      if (window.triggerMorPankhWinShimmerV12116) window.triggerMorPankhWinShimmerV12116('Profile photo updated!');
    }
  };

  function mountProfileMomentumRingV12116() {
    const p = window.__SMYK_PROFILE_V12116 || { momentumPct: 60, streakDays: 6, photoDataUrl: '' };
    // Update dedicated compact header streak button (🔥 6) rather than duplicating inside Profile button
    const streakBtn = document.getElementById('smyk12124StreakHdrBtn');
    if (streakBtn) {
      // v12.1.53: never print "undefined" — fall back to 0 when the profile has no streak yet
      const sd12153 = Number.isFinite(Number(p.streakDays)) ? Math.max(0, Math.round(Number(p.streakDays))) : 0;
      const mp12153 = Number.isFinite(Number(p.momentumPct)) ? Math.round(Number(p.momentumPct)) : 0;
      streakBtn.title = `Active Daily Streak: ${sd12153} Days · Today's Momentum: ${mp12153}%`;
      const numEl = streakBtn.querySelector('.smyk12124-streak-num');
      if (numEl) numEl.textContent = String(sd12153);
    }
    const staleRing = document.getElementById('smyk12116MomentumAvatar');
    if (staleRing) staleRing.remove();
    const profBtn = document.querySelector('#smyk700AppleHeader #smyk1131ProfileBtn, #smyk700AppleHeader .smyk700-profile-pill');
    if (!profBtn || !p.photoDataUrl) return;
    const av = profBtn.querySelector('.smyk700-avatar-circle');
    if (av) {
      av.style.padding = '0';
      av.style.overflow = 'hidden';
      av.innerHTML = `<img src="${p.photoDataUrl}" alt="Profile" style="width:100%;height:100%;border-radius:50%;object-fit:cover;display:block;" />`;
    }
  }

  function enhanceNameDropdownV12116() {
    const menu = document.querySelector('#smyk710AuthModal, .smyk700-profile-dropdown, #smyk1131ProfileMenu');
    if (!menu || menu.querySelector('#smyk12116NameMenuExtras')) return;
    const em = cleanStr((window.STATE && window.STATE.email) || (new URLSearchParams(window.location.search)).get('email') || '').toLowerCase();
    const box = document.createElement('div');
    box.id = 'smyk12116NameMenuExtras';
    box.style.cssText = 'margin-top:10px;padding-top:10px;border-top:1px solid var(--border-subtle,#E2DFD9);display:flex;flex-direction:column;gap:8px;';
    box.innerHTML = `
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        <button type="button" class="btn700 btn700-soft" style="flex:1;min-width:92px;" onclick="if(window.setThemeModeV1132)window.setThemeModeV1132('day')">☀️ Light</button>
        <button type="button" class="btn700 btn700-soft" style="flex:1;min-width:92px;" onclick="if(window.setThemeModeV1132)window.setThemeModeV1132('eyecare')">👁️ Eye-Care</button>
        <button type="button" class="btn700 btn700-soft" style="flex:1;min-width:92px;" onclick="if(window.setThemeModeV1132)window.setThemeModeV1132('night')">🌙 Night</button>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        <label class="btn700 btn700-soft" style="flex:1;text-align:center;cursor:pointer;">📷 Upload Photo (256×256)<input type="file" accept="image/*" style="display:none;" onchange="window.uploadStaffProfilePhotoV12116(this)" /></label>
        <a class="btn700 btn700-soft" style="flex:1;text-align:center;text-decoration:none;" href="/api/v12116/role-guide-pdf?email=${encodeURIComponent(em)}" target="_blank">📄 My 1-Page Role Guide (PDF)</a>
      </div>
      <button type="button" class="btn700 btn700-soft" onclick="const m=window.toggleMuteAllSoundsV12116();this.textContent=m?'🔇 All Sounds Muted':'🔊 Mute All Sounds'">${isMutedAllSoundsV12116() ? '🔇 All Sounds Muted' : '🔊 Mute All Sounds'}</button>
    `;
    menu.appendChild(box);
  }

  // Always-On Krishna Energy Pack (Circadian IST Accents + Mor Pankh Win Shimmer + 5-Min Power Sprint)
  function applyCircadianKrishnaPhaseV12116() {
    try {
      const istH = (new Date(Date.now() + 5.5 * 3600 * 1000)).getUTCHours();
      const phase = istH < 12 ? 'morning' : (istH < 17 ? 'peak' : 'evening');
      document.documentElement.setAttribute('data-krishna-phase', phase);
    } catch (_e) {}
  }

  window.triggerMorPankhWinShimmerV12116 = function (msg) {
    const safeMsg = window.SamyakPrivacyFirewallV12115 ? window.SamyakPrivacyFirewallV12115.scrubText(String(msg || 'Milestone unlocked!')) : String(msg || 'Milestone unlocked!');
    let bar = document.getElementById('smyk12116MorPankhShimmer');
    if (bar) bar.remove();
    bar = document.createElement('div');
    bar.id = 'smyk12116MorPankhShimmer';
    bar.style.cssText = 'position:fixed;top:62px;right:24px;z-index:9700;padding:10px 16px;border-radius:14px;background:linear-gradient(120deg,#0F766E,#2563EB,#7C3AED,#D97706);background-size:240% 240%;color:#fff;font-weight:800;font-size:13px;box-shadow:0 12px 30px rgba(15,23,42,0.22);animation:smykMorPankh12116 2s ease forwards;';
    bar.textContent = '🦚 ' + safeMsg;
    document.body.appendChild(bar);
    setTimeout(() => { if (bar && bar.parentNode) bar.remove(); }, 2200);
    if (!isMutedAllSoundsV12116()) {
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) {
          const ctx = new Ctx();
          [523.25, 659.25, 783.99].forEach((f, idx) => {
            const o = ctx.createOscillator(), g = ctx.createGain();
            o.type = 'sine'; o.frequency.value = f;
            const t = ctx.currentTime + idx * 0.08;
            g.gain.setValueAtTime(0.0001, t);
            g.gain.linearRampToValueAtTime(0.04, t + 0.02);
            g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
            o.connect(g); g.connect(ctx.destination);
            o.start(t); o.stop(t + 0.22);
          });
        }
      } catch (_eA) {}
    }
    return { ok: true, shimmer: true, msg: safeMsg };
  };

  window.openPowerSprintModalV12116 = async function () {
    const em = cleanStr((window.STATE && window.STATE.email) || (new URLSearchParams(window.location.search)).get('email') || '').toLowerCase();
    const r = await fetch('/api/v12116/energy/power-sprint?email=' + encodeURIComponent(em));
    const j = await r.json();
    const old = document.getElementById('smyk12116SprintPop');
    if (old) old.remove();
    const bd = document.createElement('div');
    bd.id = 'smyk12116SprintPop';
    bd.style.cssText = 'position:fixed;inset:0;z-index:9650;background:rgba(15,23,42,0.45);display:flex;align-items:center;justify-content:center;padding:16px;';
    bd.onclick = (e) => { if (e.target === bd) bd.remove(); };
    let sec = 300;
    bd.innerHTML = `<div style="width:min(520px,100%);background:var(--bg-card,#FCFBF9);color:var(--text-primary,#18181B);border:1px solid var(--border-subtle,#E2DFD9);border-radius:18px;padding:18px 20px;box-shadow:0 24px 56px rgba(15,23,42,0.22);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <div><div style="font-size:11px;font-weight:800;color:#D97706;">🦚 KRISHNA ENERGY PACK · 5-MINUTE POWER SPRINT</div><h3 style="margin:2px 0 0;font-size:17px;">⚡ Beat the Clock (<span id="smyk12116SprintTimer">05:00</span>)</h3></div>
        <button type="button" class="btn700 btn700-soft" onclick="document.getElementById('smyk12116SprintPop').remove()">✕</button>
      </div>
      <div style="padding:9px 12px;border-radius:12px;background:rgba(217,119,6,0.09);font-size:12px;font-weight:700;margin-bottom:10px;">✨ ${escHtml(j.morningSpark || '')}</div>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${(j.sprintItems || []).map((it, idx) => `<div style="padding:10px 12px;border-radius:12px;border:1px solid var(--border-subtle,#E2DFD9);display:flex;justify-content:space-between;align-items:center;gap:8px;"><div><div style="font-weight:800;font-size:13px;">${idx + 1}. ${escHtml(it.title)}</div><div style="font-size:11.5px;opacity:0.78;">${escHtml(it.sub)}</div></div><button type="button" class="btn700 btn700-violet" onclick="document.getElementById('smyk12116SprintPop').remove();if(window.navV700)window.navV700('${escHtml(it.tab || 'LEADS')}')">Go →</button></div>`).join('')}
      </div>
      <div style="margin-top:10px;font-size:11.5px;color:#059669;font-weight:700;">🌿 ${escHtml(j.positivePulse || '')}</div>
    </div>`;
    document.body.appendChild(bd);
    const iv = setInterval(() => {
      if (!document.getElementById('smyk12116SprintPop')) { clearInterval(iv); return; }
      sec = Math.max(0, sec - 1);
      const tEl = document.getElementById('smyk12116SprintTimer');
      if (tEl) tEl.textContent = String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
      if (sec === 0) { clearInterval(iv); window.triggerMorPankhWinShimmerV12116('5-Minute Power Sprint complete!'); }
    }, 1000);
  };

  // v12.1.16: Unified Canonical Forms Launcher + Custodian Cash-to-HO + CMD 1-Click Settle & Reset Branch Cash
  async function getCanonicalFormTokenV12116(formType) {
    const em = cleanStr((window.STATE && window.STATE.email) || (new URLSearchParams(window.location.search)).get('email') || '').toLowerCase();
    const r = await fetch('/api/v12116/forms/origin-token?form_type=' + encodeURIComponent(formType || 'UNIFIED_COUNSELOR') + '&email=' + encodeURIComponent(em), {
      headers: { 'x-samyak-auth-email': em }
    });
    const j = await r.json();
    return (j && j.ok) ? (j.formOriginToken || j.token || j.originToken || '') : ''; // v12.1.70: endpoint field is formOriginToken
  }

  window.openV12116FormModal = function (kind) {
    const em = cleanStr((window.STATE && window.STATE.email) || (new URLSearchParams(window.location.search)).get('email') || '').toLowerCase();
    const br = cleanStr((window.STATE && window.STATE.activeBranch) || 'Jaipur - Mansarovar');
    const old = document.getElementById('smyk12116FormModalBd');
    if (old) old.remove();
    const bd = document.createElement('div');
    bd.id = 'smyk12116FormModalBd';
    bd.style.cssText = 'position:fixed;inset:0;z-index:9680;background:rgba(15,23,42,0.48);display:flex;align-items:center;justify-content:center;padding:16px;';
    bd.onclick = (e) => { if (e.target === bd) bd.remove(); };
    let title = '💸 Unified Cash Settlement & Expense', bodyHtml = '';
    if (kind === 'COUNSELOR_UNIFIED') {
      bodyHtml = `
        <div style="display:grid;gap:10px;">
          <label style="font-size:12px;font-weight:700;">Entry Type
            <select id="s12116EntryType" class="inp700" style="width:100%;margin-top:4px;"><option value="HANDOVER_DEPOSIT">Cash Handover / Bank Deposit</option><option value="BRANCH_EXPENSE">Branch Expense</option></select>
          </label>
          <label style="font-size:12px;font-weight:700;">Branch<input id="s12116Branch" class="inp700" style="width:100%;margin-top:4px;" value="${escHtml(br)}" /></label>
          <label style="font-size:12px;font-weight:700;">Amount (₹)<input id="s12116Amt" type="number" class="inp700" style="width:100%;margin-top:4px;" placeholder="e.g. 5000" /></label>
          <label style="font-size:12px;font-weight:700;">Recipient / Category<input id="s12116Dest" class="inp700" style="width:100%;margin-top:4px;" placeholder="Zahid / Bank / Electricity Bill" /></label>
          <label style="font-size:12px;font-weight:700;">Note<input id="s12116Note" class="inp700" style="width:100%;margin-top:4px;" placeholder="Short remark" /></label>
        </div>`;
    } else if (kind === 'CASH_TO_HO') {
      title = '🏛️ Custodian Cash to HO (Strictly 3 Destinations)';
      bodyHtml = `
        <div style="display:grid;gap:10px;">
          <label style="font-size:12px;font-weight:700;">Destination
            <select id="s12116HoDest" class="inp700" style="width:100%;margin-top:4px;">
              <option value="BANK_DEPOSIT">Bank Deposit (Proof Required)</option>
              <option value="CMD_OFFICE">CMD Office Direct</option>
              <option value="SHANKAR_HO">Shankar HO (Auto-Credits Shankar Hisab +)</option>
            </select>
          </label>
          <label style="font-size:12px;font-weight:700;">Amount (₹)<input id="s12116Amt" type="number" class="inp700" style="width:100%;margin-top:4px;" placeholder="e.g. 25000" /></label>
          <label style="font-size:12px;font-weight:700;">Bank Slip / Proof Ref (mandatory for Bank Deposit)<input id="s12116Proof" class="inp700" style="width:100%;margin-top:4px;" placeholder="UTR / Receipt URL" /></label>
          <label style="font-size:12px;font-weight:700;">Note<input id="s12116Note" class="inp700" style="width:100%;margin-top:4px;" placeholder="Branch cash handover to HO" /></label>
        </div>`;
    } else if (kind === 'ONBOARDING') {
      title = '🪪 Staff Onboarding Self-Update (Salary/Designation HR-Locked)';
      bodyHtml = `
        <div style="display:grid;gap:10px;">
          <div style="font-size:11.5px;color:#059669;font-weight:700;">Stage 1: HR Rakesh (auto-backup Meghna if on leave) → Stage 2: CMD Final Merge</div>
          <label style="font-size:12px;font-weight:700;">Full Name<input id="s12116Name" class="inp700" style="width:100%;margin-top:4px;" /></label>
          <label style="font-size:12px;font-weight:700;">Phone<input id="s12116Phone" class="inp700" style="width:100%;margin-top:4px;" /></label>
          <label style="font-size:12px;font-weight:700;">Address<input id="s12116Addr" class="inp700" style="width:100%;margin-top:4px;" /></label>
          <label style="font-size:12px;font-weight:700;">Emergency Contact<input id="s12116Emg" class="inp700" style="width:100%;margin-top:4px;" /></label>
        </div>`;
    } else if (kind === 'LEAVE') {
      title = '🗓️ Elaborative Leave Form (Auto-Expiring Temp Branch Coverage)';
      bodyHtml = `
        <div style="display:grid;gap:10px;">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <label style="font-size:12px;font-weight:700;">From Date<input id="s12116From" type="date" class="inp700" style="width:100%;margin-top:4px;" /></label>
            <label style="font-size:12px;font-weight:700;">To Date<input id="s12116To" type="date" class="inp700" style="width:100%;margin-top:4px;" /></label>
          </div>
          <label style="font-size:12px;font-weight:700;">Leave Type<select id="s12116LType" class="inp700" style="width:100%;margin-top:4px;"><option value="CL">Casual Leave (CL)</option><option value="SL">Sick Leave (SL)</option><option value="EL">Earned Leave (EL)</option><option value="LOP">LOP</option></select></label>
          <label style="font-size:12px;font-weight:700;">Temp Coverage Staff Email (optional — auto-expires after To Date)<input id="s12116Cov" class="inp700" style="width:100%;margin-top:4px;" placeholder="backup@samyakinfotech.com" /></label>
          <label style="font-size:12px;font-weight:700;">Reason<input id="s12116Note" class="inp700" style="width:100%;margin-top:4px;" placeholder="Detailed reason + pending handover" /></label>
        </div>`;
    } else if (kind === 'CMD_CASH_RESET') {
      title = '⚡ CMD 1-Click Settle & Reset Branch Cash (Non-Destructive)';
      bodyHtml = `
        <div style="display:grid;gap:10px;">
          <div style="font-size:11.5px;color:#B45309;font-weight:700;">Zero rows deleted — posts immutable CMD_FORCE_SETTLED reconciliation entry after preview.</div>
          <label style="font-size:12px;font-weight:700;">Branch<input id="s12116Branch" class="inp700" style="width:100%;margin-top:4px;" value="${escHtml(br)}" /></label>
          <label style="font-size:12px;font-weight:700;">Mandatory Reason<input id="s12116Note" class="inp700" style="width:100%;margin-top:4px;" placeholder="Physical cash verified & handed over to HO" /></label>
          <div id="s12116ResetPreview" style="padding:10px;border-radius:10px;background:rgba(99,102,241,0.08);font-size:12px;">Click Preview to load live pending cash balance.</div>
        </div>`;
    }
    bd.innerHTML = `<div style="width:min(520px,100%);background:var(--bg-card,#FCFBF9);color:var(--text-primary,#18181B);border:1px solid var(--border-subtle,#E2DFD9);border-radius:18px;padding:18px 20px;box-shadow:0 24px 56px rgba(15,23,42,0.24);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;"><h3 style="margin:0;font-size:16px;">${title}</h3><button type="button" class="btn700 btn700-soft" onclick="document.getElementById('smyk12116FormModalBd').remove()">✕</button></div>
      ${bodyHtml}
      <div id="s12116FormMsg" style="margin-top:10px;font-size:12px;font-weight:700;"></div>
      <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px;">
        <button type="button" class="btn700 btn700-soft" onclick="document.getElementById('smyk12116FormModalBd').remove()">Cancel</button>
        ${kind === 'CMD_CASH_RESET' ? '<button type="button" class="btn700 btn700-soft" id="s12116PreviewBtn">🔍 Preview Balance</button>' : ''}
        <button type="button" class="btn700 btn700-violet" id="s12116SubmitBtn">${kind === 'CMD_CASH_RESET' ? '⚡ Confirm Reset' : 'Submit'}</button>
      </div>
    </div>`;
    document.body.appendChild(bd);
    const msgEl = document.getElementById('s12116FormMsg');
    if (kind === 'CMD_CASH_RESET') {
      const pBtn = document.getElementById('s12116PreviewBtn');
      if (pBtn) pBtn.onclick = async () => {
        const b = document.getElementById('s12116Branch').value;
        const r = await fetch('/api/v12116/cmd/branch-cash-reset/preview?branch=' + encodeURIComponent(b) + '&email=' + encodeURIComponent(em), { headers: { 'x-samyak-auth-email': em } });
        const j = await r.json();
        document.getElementById('s12116ResetPreview').textContent = j.ok ? `Branch: ${j.branch} · Pending Cash: ₹${Number(j.pendingCashInr || 0).toLocaleString('en-IN')} (${j.unsettledCount || 0} entries)` : (j.error || 'Preview failed');
      };
    }
    const sBtn = document.getElementById('s12116SubmitBtn');
    if (sBtn) sBtn.onclick = async () => {
      msgEl.textContent = 'Submitting...';
      sBtn.disabled = true; // v12.1.70: no double tap
      if (!sBtn.dataset.idemV12170) sBtn.dataset.idemV12170 = 'fk' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
      try {
        const token = await getCanonicalFormTokenV12116(kind);
        let url = '/api/v12116/forms/counselor-unified', payload = {};
        if (kind === 'COUNSELOR_UNIFIED') {
          payload = { email: em, entryType: document.getElementById('s12116EntryType').value, branch: document.getElementById('s12116Branch').value, amountInr: Number(document.getElementById('s12116Amt').value || 0), recipient: document.getElementById('s12116Dest').value, note: document.getElementById('s12116Note').value };
        } else if (kind === 'CASH_TO_HO') {
          url = '/api/v12116/forms/cash-to-ho';
          payload = { email: em, destination: document.getElementById('s12116HoDest').value, amountInr: Number(document.getElementById('s12116Amt').value || 0), bankProofRef: document.getElementById('s12116Proof').value, note: document.getElementById('s12116Note').value };
        } else if (kind === 'ONBOARDING') {
          url = '/api/v12116/hr/onboarding-self-update';
          payload = { email: em, fullName: document.getElementById('s12116Name').value, phone: document.getElementById('s12116Phone').value, address: document.getElementById('s12116Addr').value, emergencyContact: document.getElementById('s12116Emg').value };
        } else if (kind === 'LEAVE') {
          url = '/api/v12116/hr/leave-request';
          payload = { email: em, fromDate: document.getElementById('s12116From').value, toDate: document.getElementById('s12116To').value, leaveType: document.getElementById('s12116LType').value, tempCoverageEmail: document.getElementById('s12116Cov').value, branch: br, reason: document.getElementById('s12116Note').value };
        } else if (kind === 'CMD_CASH_RESET') {
          url = '/api/v12116/cmd/branch-cash-reset/execute';
          payload = { email: em, branch: document.getElementById('s12116Branch').value, reason: document.getElementById('s12116Note').value };
        }
        payload.idempotencyKey = sBtn.dataset.idemV12170;
        const r = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-samyak-auth-email': em, 'x-samyak-form-origin-token': token },
          body: JSON.stringify(payload)
        });
        const j = await r.json();
        if (j && j.ok) {
          msgEl.style.color = '#059669';
          msgEl.textContent = '✅ ' + (j.message || (j.idempotentDuplicatePrevented ? 'Already saved — not saved twice.' : 'Saved successfully!'));
          delete sBtn.dataset.idemV12170;
          if (window.triggerMorPankhWinShimmerV12116) window.triggerMorPankhWinShimmerV12116(j.message || 'Submitted!');
        } else {
          msgEl.style.color = '#DC2626';
          msgEl.textContent = '❌ ' + (j && j.error ? j.error : 'Request rejected');
        }
      } catch (e) {
        msgEl.style.color = '#DC2626';
        msgEl.textContent = '❌ ' + String(e && e.message || e);
      }
      sBtn.disabled = false;
    };
  };

  function mountV12116FormsAndCashResetActions() {
    const st = window.STATE || {};
    const stage = document.getElementById('smyk700AppleOsStage');
    if (!stage) return;
    const isForms = (st.activeTab === 'FORMS') || (st.activeTab === 'STUDENTS' && st.subTab && st.subTab.STUDENTS === 'ALL_FORMS');
    const isHisab = (st.activeTab === 'STUDENTS' && st.subTab && st.subTab.STUDENTS === 'CASH_HISAB');
    const realEm = cleanStr(st.realEmail || st.email || '').toLowerCase();
    const isCmdReal = (realEm === 'mmittal2000@gmail.com') && !st.viewAs && !st.viewAsRole;
    const isCustodian = ['khanmdzahid@gmail.com', 'panwarsep@gmail.com', 'ankitsingh.samyak@gmail.com', 'anand@samyakinfotech.com', 'slsharma365@gmail.com', 'mmittal2000@gmail.com'].includes(cleanStr(st.email || '').toLowerCase());
    const existingFormsBar = document.getElementById('smyk12116FormsBar');
    if (!isForms && existingFormsBar) existingFormsBar.remove();
    const existingResetStrip = document.getElementById('smyk12116CmdResetStrip');
    if (!isHisab && existingResetStrip) existingResetStrip.remove();
    const visPanel = Array.from(stage.querySelectorAll('.smyk1137-view-panel')).find((p) => p.style && p.style.display !== 'none') || stage;
    if (isForms && !visPanel.querySelector('#smyk12116FormsBar')) {
      if (existingFormsBar) existingFormsBar.remove();
      const bar = document.createElement('div');
      bar.id = 'smyk12116FormsBar';
      bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;padding:10px 14px;margin-bottom:12px;border-radius:14px;background:var(--bg-card,#FCFBF9);border:1px solid var(--border-subtle,#E2DFD9);align-items:center;max-width:100%;box-sizing:border-box;';
      bar.innerHTML = `<span style="font-size:11.5px;font-weight:800;opacity:0.75;">Quick Actions:</span>
        <button type="button" class="btn700 btn700-soft" onclick="window.openV12116FormModal('COUNSELOR_UNIFIED')">💸 Cash Settlement &amp; Expense</button>
        ${isCustodian ? '<button type="button" class="btn700 btn700-soft" onclick="window.openV12116FormModal(\'CASH_TO_HO\')">🏛️ Cash to HO</button>' : ''}
        <button type="button" class="btn700 btn700-soft" onclick="window.openV12116FormModal('ONBOARDING')">🪪 Staff Onboarding Update</button>
        <button type="button" class="btn700 btn700-soft" onclick="window.openV12116FormModal('LEAVE')">🗓️ Leave Form</button>
        ${isCmdReal ? '<button type="button" class="btn700 btn700-violet" onclick="window.openV12116FormModal(\'CMD_CASH_RESET\')">⚡ 1-Click Settle &amp; Reset Cash</button>' : ''}`;
      visPanel.insertBefore(bar, visPanel.firstChild);
    } else if (isHisab && isCmdReal && !visPanel.querySelector('#smyk12116CmdResetStrip')) {
      if (existingResetStrip) existingResetStrip.remove();
      const bar = document.createElement('div');
      bar.id = 'smyk12116CmdResetStrip';
      bar.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 14px;margin-bottom:12px;border-radius:14px;background:var(--bg-card,#FCFBF9);border:1px solid #F59E0B;max-width:100%;box-sizing:border-box;';
      bar.innerHTML = `<span style="font-size:12px;font-weight:800;">⚡ CMD Reconciliation: Non-destructive branch cash reset (zero deletes)</span>
        <button type="button" class="btn700 btn700-violet" onclick="window.openV12116FormModal('CMD_CASH_RESET')">⚡ 1-Click Settle &amp; Reset Branch Cash</button>`;
      visPanel.insertBefore(bar, visPanel.firstChild);
    }
  }

  window.addEventListener('samyak:stage-rendered', () => {
    applyCircadianKrishnaPhaseV12116();
    unifyLegacyHelpTriggersV12113();
    mountHeaderBranchAndSyncDotV12114();
    mountProfileMomentumRingV12116();
    mountPartnerCenterSteppersV12114();
    mountBackToTopArrowV12114();
    applyCollapsibleHeavyPanelsV12116();
    fitSubTabsOneLineV12116();
    mountV12116FormsAndCashResetActions();
    enforcePrivacyFirewallsInDomV12115();
    setTimeout(() => {
      enforcePrivacyFirewallsInDomV12115();
      fitSubTabsOneLineV12116();
    }, 220);
  });
  window.addEventListener('click', () => { setTimeout(enhanceNameDropdownV12116, 40); }, { passive: true });
  setTimeout(() => {
    applyCircadianKrishnaPhaseV12116();
    unifyLegacyHelpTriggersV12113();
    mountHeaderBranchAndSyncDotV12114();
    mountProfileMomentumRingV12116();
    mountBackToTopArrowV12114();
    applyCollapsibleHeavyPanelsV12116();
    fitSubTabsOneLineV12116();
    enforcePrivacyFirewallsInDomV12115();
    // Fetch live profile momentum ring & photo once on boot
    const em = cleanStr((window.STATE && window.STATE.email) || (new URLSearchParams(window.location.search)).get('email') || '').toLowerCase();
    if (em) {
      fetch('/api/v12116/profile/me?email=' + encodeURIComponent(em)).then((r) => r.ok ? r.json() : null).then((j) => {
        if (j && j.ok) { window.__SMYK_PROFILE_V12116 = j; mountProfileMomentumRingV12116(); }
      }).catch(() => {});
    }
  }, 350);

  window.SamyakV12111SubTabIsolation = {
    apply: applyV12111PolishPass,
    state: SUBTAB_STATE,
    renderJourneyStepper: renderSamyakJourneyStepperV12114,
    enforcePrivacy: enforcePrivacyFirewallsInDomV12115,
    fitSubTabsOneLine: fitSubTabsOneLineV12116,
    triggerMorPankhShimmer: window.triggerMorPankhWinShimmerV12116
  };
})(window, document);
