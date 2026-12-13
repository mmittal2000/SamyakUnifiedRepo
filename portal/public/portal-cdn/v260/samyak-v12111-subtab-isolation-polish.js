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

      // Collapse Focus Today strip cleanly when on Forms or Admin so page stays <= 1-2 screens
      const todayStrip = document.getElementById('smyk1063MyTodayStrip');
      if (todayStrip) {
        if (actTab === 'ADMIN' || isFormsActiveNowV12111()) {
          todayStrip.style.display = 'none';
        } else {
          todayStrip.style.display = '';
        }
      }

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
  function mountSubTabBarInPanel(panel, tabKey, pills, activeId, onSelect) {
    if (!panel) return;
    let bar = panel.querySelector('#smyk12111SubTabBar');
    const sig = `${tabKey}:${activeId}:${pills.map((p) => p.id).join(',')}`;
    if (bar && bar.getAttribute('data-sig') === sig) return bar;
    if (!bar) {
      bar = document.createElement('nav');
      bar.id = 'smyk12111SubTabBar';
      bar.className = 'smyk12111-subtab-bar';
      bar.setAttribute('aria-label', `${tabKey} Sections`);
      panel.insertBefore(bar, panel.firstChild);
    }
    bar.setAttribute('data-sig', sig);
    bar.innerHTML = pills.map((p) => `
      <button type="button" class="smyk12111-subtab-pill ${p.id === activeId ? 'active' : ''}" data-st12111="${escHtml(p.id)}">
        ${escHtml(p.label)}
      </button>
    `).join('');
    bar.querySelectorAll('button[data-st12111]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextId = btn.getAttribute('data-st12111');
        onSelect(nextId);
      });
    });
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
      // Forms is a clean 1-screen layout — hide the Students subtab tray above Forms!
      const oldTray = panel.querySelector(':scope > .smyk700-subtab-tray');
      if (oldTray) oldTray.style.display = 'none';
      const bar = panel.querySelector('#smyk12111SubTabBar');
      if (bar) bar.remove();
      return;
    }

    const curSub = cleanStr((window.STATE && window.STATE.subTab && window.STATE.subTab.STUDENTS) || (window.STATE && window.STATE.studentSubTab) || 'DIRECTORY').toUpperCase();
    const activePill =
      curSub === 'FEES' || curSub === 'DUE_FEES' ? 'FEES' :
      (curSub === 'ACADEMICS' || curSub === 'ATTENDANCE' || curSub === 'BATCHES') ? 'ACADEMICS' :
      (curSub === 'CERTIFICATES' || curSub === 'PLACEMENTS' || curSub === 'ALUMNI') ? 'CERTIFICATES' :
      'DIRECTORY';

    const pills = [
      { id: 'DIRECTORY', label: '🎓 Student 360°' },
      { id: 'FEES', label: '💰 Fees & Receipts' },
      { id: 'ACADEMICS', label: '📅 Attendance & Batches' },
      { id: 'CERTIFICATES', label: '🏅 Certificates & Placements' }
    ];
    mountSubTabBarInPanel(panel, 'STUDENTS', pills, activePill, (nextId) => {
      if (window.navV700) window.navV700('STUDENTS', nextId);
    });

    const oldTray = panel.querySelector(':scope > .smyk700-subtab-tray');
    if (oldTray) oldTray.style.display = 'none';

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
    mountSubTabBarInPanel(panel, 'ADMIN', pills, SUBTAB_STATE.ADMIN, (nextId) => {
      SUBTAB_STATE.ADMIN = nextId;
      applyAdminSubTabsV12111(panel);
    });

    const cur = SUBTAB_STATE.ADMIN;
    const oldTray = panel.querySelector(':scope > .smyk700-subtab-tray');
    if (oldTray) oldTray.style.display = 'none';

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
    const activePanel = stage && (stage.querySelector(':scope > .smyk1137-view-panel[data-v12111-active="1"]') || stage.querySelector(':scope > .smyk1137-view-panel[style*="block"]'));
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

  window.SamyakV12111SubTabIsolation = {
    apply: applyV12111PolishPass,
    state: SUBTAB_STATE
  };
})(window, document);
