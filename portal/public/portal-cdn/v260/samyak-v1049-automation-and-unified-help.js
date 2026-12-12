(function () {
  'use strict';
  if (window.__SAMYAK_V1049_AUTOMATION_HELP_LOADED__) return;
  window.__SAMYAK_V1049_AUTOMATION_HELP_LOADED__ = true;

  var CMD_OR_SUBADMIN_EMAILS = {
    'mmittal2000@gmail.com': 1,
    'm.mittal2000@gmail.com': 1,
    'manish.mittal@samyakinfotech.com': 1,
    'vault.admin@samyakinfotech.com': 1,
    'vault.admin@samyakportal.com': 1,
    'monikasain223@gmail.com': 1,
    'smilewithmahak@gmail.com': 1,
    'mahiprathore444@gmail.com': 1,
    'meghna.samyak@gmail.com': 1
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getViewerEmail() {
    try {
      var b = (window.STATE && window.STATE.bootstrap) || window.__SAMYAK_BOOT_V700__ || window.BOOT_DATA || {};
      return String((b.viewer && b.viewer.email) || b.userEmail || (window.STATE && window.STATE.email) || localStorage.getItem('smyk_user_email') || '').trim().toLowerCase();
    } catch (_e) {
      return '';
    }
  }

  function isAutomationAuthorizedViewer() {
    var em = getViewerEmail();
    return Boolean(em && CMD_OR_SUBADMIN_EMAILS[em]);
  }

  function openOverlayV1049(title, innerHtml) {
    var old = document.getElementById('smyk1049OverlayRoot');
    if (old) old.remove();
    var wrap = document.createElement('div');
    wrap.id = 'smyk1049OverlayRoot';
    wrap.className = 'smyk1049-overlay';
    wrap.innerHTML =
      '<div class="smyk1049-panel">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;border-bottom:1px solid #e2e8f0;padding-bottom:11px;margin-bottom:14px;">' +
          '<div style="font-size:17px;font-weight:900;">' + esc(title) + '</div>' +
          '<button type="button" class="smyk1049-btn" onclick="document.getElementById(\'smyk1049OverlayRoot\').remove()">Close &times;</button>' +
        '</div>' +
        '<div id="smyk1049OverlayBody">' + innerHtml + '</div>' +
      '</div>';
    document.body.appendChild(wrap);
  }

  // ==========================================================================
  // 1. DEDICATED `⚙️ AUTOMATION` TAB (CMD & SUB-ADMIN ONLY)
  // ==========================================================================
  window.openCentralAutomationTabV1049 = function () {
    var em = getViewerEmail();
    openOverlayV1049('⚙️ Automation — Central Nightly & Event Automation Control Plane', '<div>Loading central Automation governance...</div>');
    fetch('/api/v1049/automations/hub?email=' + encodeURIComponent(em))
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var body = document.getElementById('smyk1049OverlayBody');
        if (!body) return;
        if (!d || !d.ok) {
          body.innerHTML = '<div style="color:#dc2626;font-weight:800;">' + esc((d && d.error) || 'Restricted to CMD & Sub-Admins.') + '</div>';
          return;
        }
        var rowsHtml = (d.automations || []).map(function (a) {
          var stCls = a.status === 'ACTIVE' ? 'active' : (a.status === 'PAUSED' ? 'paused' : 'merged');
          var canAct = a.status !== 'MERGED_INTO_MAIN';
          var nextToggle = a.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
          return '<tr>' +
            '<td><strong>' + esc(a.name) + '</strong><div style="font-size:11px;color:#64748b;margin-top:2px;">' + esc(a.automationId + ' • ' + a.engine) + '</div>' +
            '<div style="font-size:11.5px;color:#334155;margin-top:3px;">' + esc(a.notes || '') + '</div></td>' +
            '<td><span class="smyk1049-badge ' + stCls + '">' + esc(a.status) + '</span></td>' +
            '<td><strong>' + esc(a.scheduleTimeIst) + '</strong><div style="font-size:11px;color:#475569;">' + esc(a.cadenceLabel) + '</div></td>' +
            '<td><div style="font-weight:700;">' + esc(a.lastRunStatus) + '</div><div style="font-size:11px;color:#64748b;">' + esc(a.lastRunAtIst) + '</div></td>' +
            '<td style="white-space:nowrap;">' +
              (canAct
                ? '<button type="button" class="smyk1049-btn" onclick="window.toggleAutomationV1049(\'' + esc(a.automationId) + '\',\'' + nextToggle + '\')">' + (a.status === 'ACTIVE' ? 'Pause' : 'Activate') + '</button> ' +
                  '<button type="button" class="smyk1049-btn primary" onclick="window.runAutomationNowV1049(\'' + esc(a.automationId) + '\')">&#9654; Run Now</button>' +
                  (String(a.workloadClass || '').indexOf('HEAVY_') === 0
                    ? ' <button type="button" class="smyk1049-btn" onclick="window.promptRescheduleAutomationV1049(\'' + esc(a.automationId) + '\',\'' + esc(a.scheduleTimeIst) + '\')">Reschedule</button>'
                    : '')
                : '<span style="font-size:11px;color:#64748b;font-weight:700;">Merged into 8:15 PM Main</span>') +
            '</td>' +
          '</tr>';
        }).join('');

        body.innerHTML =
          '<div class="smyk1049-banner">' +
            '<div>' +
              '<div style="font-weight:900;font-size:14px;">All Automations Governed From This Single Tab — Zero Daytime Disturbance (9:00 AM – 8:14 PM IST Protected)</div>' +
              '<div style="font-size:12px;color:#334155;margin-top:2px;">Master Night Build starts daily at <strong>8:15 PM IST (20:15)</strong>; heavy sheet parity, lock, and compaction jobs run in staggered post-8:15 PM slots.</div>' +
            '</div>' +
            '<button type="button" class="smyk1049-btn emerald" onclick="window.optimizeSchedulesPost815V1049()">&#9889; Optimize All Schedules Post-8:15 PM</button>' +
          '</div>' +
          '<div class="smyk1049-kpi-row">' +
            '<div class="smyk1049-kpi-card"><div class="smyk1049-kpi-val">' + esc(d.activeAutomationsCount) + ' Active</div><div class="smyk1049-kpi-lbl">Governed in Automation Tab</div></div>' +
            '<div class="smyk1049-kpi-card"><div class="smyk1049-kpi-val">8:15 PM IST</div><div class="smyk1049-kpi-lbl">Nightly Master Start Anchor</div></div>' +
            '<div class="smyk1049-kpi-card"><div class="smyk1049-kpi-val">' + (d.zeroDaytimeSheetDisturbance ? '0 Daytime Lag' : 'Check Slots') + '</div><div class="smyk1049-kpi-lbl">9:00 AM – 8:14 PM Protected</div></div>' +
            '<div class="smyk1049-kpi-card"><div class="smyk1049-kpi-val">1 Merged</div><div class="smyk1049-kpi-lbl">Duplicate 8:15 PM Schedule Retired</div></div>' +
          '</div>' +
          '<div id="smyk1049AutoMsg" style="font-size:12.5px;font-weight:800;margin-bottom:8px;color:#047857;"></div>' +
          '<table class="smyk1049-table">' +
            '<thead><tr><th>Automation &amp; Purpose</th><th>Status</th><th>IST Window</th><th>Last Execution</th><th>Controls</th></tr></thead>' +
            '<tbody>' + rowsHtml + '</tbody>' +
          '</table>';
      });
  };

  window.toggleAutomationV1049 = function (autoId, status) {
    fetch('/api/v1049/automations/toggle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: getViewerEmail(), automationId: autoId, status: status })
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (!res || !res.ok) { alert((res && res.error) || 'Unable to update automation.'); return; }
      window.openCentralAutomationTabV1049();
    });
  };

  window.promptRescheduleAutomationV1049 = function (autoId, curTime) {
    var nextT = prompt('Enter new post-8:15 PM IST 24h time (HH:MM, e.g. 20:30 or 21:30 — 09:00 to 20:14 daytime is blocked):', curTime || '20:30');
    if (!nextT) return;
    fetch('/api/v1049/automations/reschedule', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: getViewerEmail(), automationId: autoId, scheduleTimeIst: nextT.trim() })
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (!res || !res.ok) { alert((res && res.error) || 'Daytime disturbance guard blocked that time.'); return; }
      window.openCentralAutomationTabV1049();
    });
  };

  window.optimizeSchedulesPost815V1049 = function () {
    fetch('/api/v1049/automations/optimize-schedules', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: getViewerEmail() })
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (!res || !res.ok) { alert((res && res.error) || 'Unable to optimize.'); return; }
      window.openCentralAutomationTabV1049();
    });
  };

  window.runAutomationNowV1049 = function (autoId) {
    var msg = document.getElementById('smyk1049AutoMsg');
    if (msg) msg.textContent = 'Running ' + autoId + '...';
    fetch('/api/v1049/automations/run-now', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: getViewerEmail(), automationId: autoId })
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (!res || !res.ok) { alert((res && res.error) || 'Run failed.'); return; }
      window.openCentralAutomationTabV1049();
    });
  };

  // ==========================================================================
  // 2. SINGLE UNIFIED `❓ HELP` TAB (DAY-1 FRESHER + 24-DAY FLOW + ASK BUDDY)
  // ==========================================================================
  var lastHelpDataV1049 = null;
  var activeHelpSectionV1049 = 'QUICK_AND_24DAY';

  function renderHelpSectionV1049() {
    var host = document.getElementById('smyk1049HelpSectionHost');
    if (!host || !lastHelpDataV1049) return;
    var d = lastHelpDataV1049;

    if (activeHelpSectionV1049 === 'QUICK_AND_24DAY') {
      var qs = d.day1FresherQuickStart || {};
      var daysHtml = (d.fresher24DayFlow || []).map(function (dy) {
        return '<div class="smyk1049-day-card ' + (dy.completed ? 'done' : '') + '">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">' +
            '<span style="font-size:11.5px;font-weight:900;color:#1d4ed8;">DAY ' + esc(dy.day) + ' &bull; ' + esc(dy.durationMins) + 'm</span>' +
            '<label style="font-size:11.5px;font-weight:800;cursor:pointer;">' +
              '<input type="checkbox" ' + (dy.completed ? 'checked' : '') + ' onchange="window.toggleFresherDayV1049(' + dy.day + ', this.checked)"> Done' +
            '</label>' +
          '</div>' +
          '<div style="font-weight:900;font-size:13px;margin-bottom:4px;">' + esc(dy.title) + '</div>' +
          '<div style="font-size:11.5px;color:#334155;margin-bottom:5px;">' + esc(dy.practiceTask) + '</div>' +
          '<div style="font-size:11px;background:#f8fafc;border-left:3px solid #10b981;padding:4px 7px;color:#065f46;font-weight:700;">' + esc(dy.goldenRule) + '</div>' +
        '</div>';
      }).join('');

      host.innerHTML =
        '<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:14px;padding:13px 15px;margin-bottom:14px;">' +
          '<div style="font-weight:900;font-size:14px;margin-bottom:8px;">&#127891; ' + esc(qs.headline) + '</div>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;font-size:12.5px;">' +
            '<div><strong>Your 3 Daily Steps:</strong><ul style="margin:5px 0 0 18px;padding:0;">' +
              (qs.threeDailySteps || []).map(function (s) { return '<li style="margin-bottom:4px;">' + esc(s) + '</li>'; }).join('') +
            '</ul></div>' +
            '<div><strong>3 Non-Negotiable Golden Rules:</strong><ul style="margin:5px 0 0 18px;padding:0;">' +
              (qs.threeGoldenRules || []).map(function (s) { return '<li style="margin-bottom:4px;">' + esc(s) + '</li>'; }).join('') +
            '</ul></div>' +
          '</div>' +
        '</div>' +
        '<div style="font-weight:900;font-size:14px;margin-bottom:8px;">24-Day Fresher-to-Mastery Flow (' + esc((d.fresher24DaySummary || {}).completedDaysCount || 1) + '/24 Days Completed)</div>' +
        '<div class="smyk1049-day-grid">' + daysHtml + '</div>';
      return;
    }

    if (activeHelpSectionV1049 === 'HOWTO_KB') {
      var kbHtml = (d.knowledgeBaseTopics || []).map(function (t) {
        return '<div class="smyk1049-day-card">' +
          '<div style="font-size:11px;font-weight:800;color:#059669;margin-bottom:3px;">' + esc(t.category + ' • ' + t.ruleId) + '</div>' +
          '<div style="font-weight:900;font-size:13.5px;margin-bottom:6px;">' + esc(t.title) + '</div>' +
          '<ol style="margin:0 0 8px 17px;padding:0;font-size:12px;color:#334155;">' +
            (t.steps || []).map(function (s) { return '<li style="margin-bottom:3px;">' + esc(s) + '</li>'; }).join('') +
          '</ol>' +
        '</div>';
      }).join('');
      host.innerHTML =
        '<div style="margin-bottom:10px;"><input type="search" placeholder="Search any How-To, form, certificate, Pulse, or cash parity rule..." oninput="window.filterUnifiedHelpKbV1049(this.value)" style="width:100%;padding:9px 12px;border-radius:10px;border:1px solid #cbd5e1;font-size:13px;"></div>' +
        '<div id="smyk1049KbCardsGrid" class="smyk1049-day-grid">' + kbHtml + '</div>';
      return;
    }

    if (activeHelpSectionV1049 === 'ASK_BUDDY') {
      var chips = (d.askBuddyQuickPrompts || []).map(function (p) {
        return '<button type="button" class="smyk1049-btn" style="margin:3px;" onclick="window.runAskBuddyV1049(\'' + esc(p.replace(/'/g, '')) + '\')">' + esc(p) + '</button>';
      }).join('');
      host.innerHTML =
        '<div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:14px;padding:14px;">' +
          '<div style="font-weight:900;font-size:14px;margin-bottom:6px;">&#129302; Ask Buddy — Instant Plain-English &amp; Hinglish Answers</div>' +
          '<div style="margin-bottom:8px;">' + chips + '</div>' +
          '<div style="display:flex;gap:8px;">' +
            '<input type="text" id="smyk1049BuddyQ" placeholder="Ask anything (e.g., student paid QR how to file, how does cash in hand match HISAB, CCF link)..." style="flex:1;padding:9px 12px;border-radius:10px;border:1px solid #cbd5e1;font-size:13px;">' +
            '<button type="button" class="smyk1049-btn primary" onclick="window.runAskBuddyV1049()">Ask Buddy</button>' +
          '</div>' +
          '<div id="smyk1049BuddyAns" style="margin-top:12px;"></div>' +
        '</div>';
    }
  }

  window.switchUnifiedHelpSectionV1049 = function (sec) {
    activeHelpSectionV1049 = sec;
    document.querySelectorAll('.smyk1049-subtab-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-sec') === sec);
    });
    renderHelpSectionV1049();
  };

  window.openSingleUnifiedHelpTabV1049 = function (initialSection) {
    if (initialSection) activeHelpSectionV1049 = initialSection;
    var em = getViewerEmail();
    openOverlayV1049('❓ Help — Single Unified Fresher Quick-Start, 24-Day Flow, Visual How-Tos & Ask Buddy', '<div>Loading Unified Help Hub...</div>');
    fetch('/api/v1049/help/unified-hub?email=' + encodeURIComponent(em))
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var body = document.getElementById('smyk1049OverlayBody');
        if (!body || !d || !d.ok) return;
        lastHelpDataV1049 = d;
        body.innerHTML =
          '<div class="smyk1049-banner">' +
            '<div><strong>Role-Tailored View:</strong> ' + esc(d.viewerRoleLens) + ' &bull; All Guides, Visual Walk-Throughs, Ask Buddy &amp; 24-Day Training Merged Into This 1 Tab</div>' +
            '<div style="font-size:12px;font-weight:800;color:#065f46;">' + esc(d.knowledgeBaseVisibleTopicsCount) + ' How-To Guides &bull; 24-Day Roadmap</div>' +
          '</div>' +
          '<div class="smyk1049-subtabs">' +
            '<button type="button" class="smyk1049-subtab-btn ' + (activeHelpSectionV1049 === 'QUICK_AND_24DAY' ? 'active' : '') + '" data-sec="QUICK_AND_24DAY" onclick="window.switchUnifiedHelpSectionV1049(\'QUICK_AND_24DAY\')">&#128640; Day-1 Quick-Start &amp; 24-Day Flow</button>' +
            '<button type="button" class="smyk1049-subtab-btn ' + (activeHelpSectionV1049 === 'HOWTO_KB' ? 'active' : '') + '" data-sec="HOWTO_KB" onclick="window.switchUnifiedHelpSectionV1049(\'HOWTO_KB\')">&#128214; Visual How-To Guides (' + esc(d.knowledgeBaseVisibleTopicsCount) + ')</button>' +
            '<button type="button" class="smyk1049-subtab-btn ' + (activeHelpSectionV1049 === 'ASK_BUDDY' ? 'active' : '') + '" data-sec="ASK_BUDDY" onclick="window.switchUnifiedHelpSectionV1049(\'ASK_BUDDY\')">&#129302; Ask Buddy Instant Help</button>' +
          '</div>' +
          '<div id="smyk1049HelpSectionHost"></div>';
        renderHelpSectionV1049();
      });
  };

  window.toggleFresherDayV1049 = function (dayNum, checked) {
    fetch('/api/v1049/help/progress-checkoff', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: getViewerEmail(), day: dayNum, completed: checked })
    }).then(function () {
      if (lastHelpDataV1049 && Array.isArray(lastHelpDataV1049.fresher24DayFlow)) {
        lastHelpDataV1049.fresher24DayFlow.forEach(function (d) { if (d.day === dayNum) d.completed = checked; });
        var cnt = lastHelpDataV1049.fresher24DayFlow.filter(function (d) { return d.completed; }).length;
        if (lastHelpDataV1049.fresher24DaySummary) lastHelpDataV1049.fresher24DaySummary.completedDaysCount = cnt;
      }
      renderHelpSectionV1049();
    });
  };

  window.filterUnifiedHelpKbV1049 = function (qRaw) {
    var q = String(qRaw || '').trim().toLowerCase();
    var grid = document.getElementById('smyk1049KbCardsGrid');
    if (!grid || !lastHelpDataV1049) return;
    var items = (lastHelpDataV1049.knowledgeBaseTopics || []).filter(function (t) {
      if (!q) return true;
      var hay = (t.ruleId + ' ' + t.title + ' ' + t.category + ' ' + t.keywords + ' ' + (t.steps || []).join(' ')).toLowerCase();
      return hay.indexOf(q) !== -1;
    });
    grid.innerHTML = items.map(function (t) {
      return '<div class="smyk1049-day-card">' +
        '<div style="font-size:11px;font-weight:800;color:#059669;margin-bottom:3px;">' + esc(t.category + ' • ' + t.ruleId) + '</div>' +
        '<div style="font-weight:900;font-size:13.5px;margin-bottom:6px;">' + esc(t.title) + '</div>' +
        '<ol style="margin:0 0 8px 17px;padding:0;font-size:12px;color:#334155;">' +
          (t.steps || []).map(function (s) { return '<li style="margin-bottom:3px;">' + esc(s) + '</li>'; }).join('') +
        '</ol>' +
      '</div>';
    }).join('');
  };

  window.runAskBuddyV1049 = function (presetQ) {
    var inp = document.getElementById('smyk1049BuddyQ');
    var q = presetQ || (inp && inp.value) || '';
    if (inp && presetQ) inp.value = presetQ;
    if (!q.trim()) return;
    fetch('/api/v1049/help/ask-buddy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: getViewerEmail(), question: q })
    }).then(function (r) { return r.json(); }).then(function (ans) {
      var box = document.getElementById('smyk1049BuddyAns');
      if (!box || !ans || !ans.ok) return;
      box.innerHTML =
        '<div style="background:#ffffff;border:1px solid #cbd5e1;border-radius:12px;padding:12px;">' +
          '<div style="font-weight:900;font-size:13.5px;margin-bottom:6px;color:#0f172a;">' + esc(ans.headline) + '</div>' +
          (ans.steps || []).map(function (s) { return '<div style="font-size:12.5px;margin-bottom:4px;color:#1e293b;">' + esc(s) + '</div>'; }).join('') +
        '</div>';
    });
  };

  // ==========================================================================
  // 3. MOUNT SINGLE UNIFIED `❓ HELP` TAB & CMD/SUB-ADMIN `⚙️ AUTOMATION` TAB
  //    (AND COLLAPSE ANY DUPLICATE SCATTERED HELP BUTTONS INTO 1 TAB!)
  // ==========================================================================
  function mountTabsAndCollapseScatteredHelpV1049() {
    var nav = document.getElementById('smyk700TopNavBar');
    if (!nav) return;

    // Collapse any duplicate legacy scattered help buttons in top nav into our 1 Unified Help Tab (diff-checked to prevent reflows)
    nav.querySelectorAll('button, a').forEach(function (btn) {
      if (btn.id === 'smyk1049UnifiedHelpTabBtn' || btn.id === 'smyk1049AutomationTabBtn') return;
      var txt = String(btn.textContent || '').trim().toLowerCase();
      if ((txt === 'help' || txt === '? help' || txt === 'guides' || txt === 'training help') && btn.style.display !== 'none') {
        btn.style.display = 'none';
      }
    });

    // 1. Single Unified Help Tab (visible to every role)
    var existingHelp = document.getElementById('smyk1049UnifiedHelpTabBtn');
    if (!existingHelp) {
      var helpBtn = document.createElement('button');
      helpBtn.type = 'button';
      helpBtn.id = 'smyk1049UnifiedHelpTabBtn';
      helpBtn.className = 'smyk1049-nav-pill help-pill';
      helpBtn.setAttribute('data-tab', 'HELP_UNIFIED');
      helpBtn.title = 'All How-Tos, Visual Guides, Ask Buddy & 24-Day Fresher Flow in 1 Unified Help Tab';
      helpBtn.innerHTML = '&#10067; Help';
      helpBtn.onclick = function () { window.openSingleUnifiedHelpTabV1049('QUICK_AND_24DAY'); };
      nav.appendChild(helpBtn);
    } else if (existingHelp.style.display === 'none') {
      existingHelp.style.display = '';
    }

    // 2. Dedicated Automation Tab (STRICTLY CMD & Sub-Admins; hidden for non-admins!)
    var existingAuto = document.getElementById('smyk1049AutomationTabBtn');
    if (isAutomationAuthorizedViewer()) {
      if (!existingAuto) {
        var autoBtn = document.createElement('button');
        autoBtn.type = 'button';
        autoBtn.id = 'smyk1049AutomationTabBtn';
        autoBtn.className = 'smyk1049-nav-pill automation-pill';
        autoBtn.setAttribute('data-tab', 'AUTOMATION');
        autoBtn.title = 'Central Automation Tab — All Nightly (8:15 PM+) & Event Automations Governed Here';
        autoBtn.innerHTML = '&#9881;&#65039; Automation';
        autoBtn.onclick = function () { window.openCentralAutomationTabV1049(); };
        nav.appendChild(autoBtn);
      } else if (existingAuto.style.display !== '') {
        existingAuto.style.display = '';
      }
    } else if (existingAuto && existingAuto.style.display !== 'none') {
      existingAuto.style.display = 'none';
    }
  }


  function detectViewerEmail() { return getViewerEmail(); }
  function escHtml(s) { return esc(s); }
  function findTopNavBar() { return document.getElementById('smyk700TopNavBar'); }
  function ensureModalContainerV1049() {
    var m = document.getElementById('smyk1049ModalBackdrop');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'smyk1049ModalBackdrop';
    m.className = 'smyk1049-overlay';
    m.onclick = function (ev) { if (ev.target === m) m.style.display = 'none'; };
    m.innerHTML = '<div class="smyk1049-panel smyk1049-modal-card" style="padding:0;overflow:hidden;"></div>';
    document.body.appendChild(m);
    return m;
  }

  // ==========================================================================
  // v10.5.0 MOBILE WHATSAPP-BUBBLE LIVE 10777 INBOX + 3:00 PM TRUST PULSE HOOK
  // ==========================================================================
  var WA10777_ALLOWED_EMAILS = {
    'mmittal2000@gmail.com': true,
    'm.mittal2000@gmail.com': true,
    'manish.mittal@samyakinfotech.com': true,
    'kanishkakanwar1122@gmail.com': true,
    'rathoredev136@gmail.com': true,
    'shilpagoyal.samyak@gmail.com': true,
    'goyalshilpa859@gmail.com': true,
    'gautamjain.samyak@gmail.com': true,
    'jpriyanka8561@gmail.com': true,
    'priyankajoshi.samyak@gmail.com': true
  };
  var __wa10777State = { threads: [], activeMobile10: '', unreadTotal: 0 };

  function isWa10777AuthorizedViewerV1050() {
    var em = String(detectViewerEmail() || '').trim().toLowerCase();
    return Boolean(WA10777_ALLOWED_EMAILS[em]);
  }

  window.openLive10777WhatsappInboxV1050 = function (focusMobile10) {
    var em = detectViewerEmail();
    if (!isWa10777AuthorizedViewerV1050()) return;
    var modal = ensureModalContainerV1049();
    modal.style.display = 'flex';
    var box = modal.querySelector('.smyk1049-modal-card') || modal.firstElementChild;
    box.innerHTML = '<div style="padding:20px;font-weight:700;">Loading Live +91 74138 10777 WhatsApp Chat Inbox...</div>';

    fetch('/api/v1050/whatsapp-10777/inbox?email=' + encodeURIComponent(em))
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (!data || !data.ok) {
          box.innerHTML = '<div style="padding:20px;color:#dc2626;">' + ((data && data.error) || 'Access restricted') + '</div>';
          return;
        }
        __wa10777State.threads = data.threads || [];
        __wa10777State.unreadTotal = Number(data.totalUnreadMessagesCount || 0);
        if (focusMobile10) __wa10777State.activeMobile10 = focusMobile10;
        if (!__wa10777State.activeMobile10 && __wa10777State.threads[0]) {
          __wa10777State.activeMobile10 = __wa10777State.threads[0].mobile10;
        }
        renderWa10777ModalBodyV1050(box, data);
      });
  };

  function renderWa10777ModalBodyV1050(box, data) {
    var threads = __wa10777State.threads || [];
    var active = threads.find(function (t) { return t.mobile10 === __wa10777State.activeMobile10; }) || threads[0] || null;
    var listHtml = threads.map(function (t) {
      var isAct = active && t.mobile10 === active.mobile10;
      var lastMsg = (t.messages && t.messages.length) ? t.messages[t.messages.length - 1].text : '';
      return '<div class="smyk1050-wa-thread-item' + (isAct ? ' active' : '') + '" onclick="window.openLive10777WhatsappInboxV1050(\'' + t.mobile10 + '\')">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;">' +
          '<strong style="font-size:13.5px;color:#0f172a;">' + escHtml(t.investorName) + '</strong>' +
          (t.unreadCount > 0 ? '<span class="smyk1050-wa-unread-dot">' + t.unreadCount + '</span>' : '<span style="font-size:11px;color:#16a34a;font-weight:700;">' + escHtml(t.status) + '</span>') +
        '</div>' +
        '<div style="font-size:11.5px;color:#475569;margin-top:2px;">+91 ' + escHtml(t.mobile10) + ' · ' + escHtml(t.cityState) + '</div>' +
        '<div style="font-size:12px;color:#64748b;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + escHtml(lastMsg) + '</div>' +
      '</div>';
    }).join('');

    var chatHtml = '<div style="padding:28px;color:#64748b;">Select an investor conversation on +91 74138 10777.</div>';
    if (active) {
      var bubHtml = (active.messages || []).map(function (m) {
        var cls = m.dir === 'INBOUND' ? 'inbound' : 'outbound';
        var att = m.attachmentUrl ? '<div style="margin-top:6px;"><a href="' + escHtml(m.attachmentUrl) + '" target="_blank" style="color:#15803d;font-weight:700;text-decoration:underline;">📄 Open 24-Page Franchise Booklet PDF</a></div>' : '';
        return '<div class="smyk1050-wa-bubble ' + cls + '">' +
          '<div style="font-size:11px;font-weight:700;opacity:0.75;margin-bottom:3px;">' + escHtml(m.sender) + ' · ₹0.00</div>' +
          '<div>' + escHtml(m.text) + '</div>' + att +
          '<div style="font-size:10.5px;opacity:0.65;text-align:right;margin-top:4px;">' + escHtml(m.atIst || '') + '</div>' +
        '</div>';
      }).join('');
      chatHtml =
        '<div style="padding:10px 14px;background:#ffffff;border-bottom:1px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">' +
          '<div><strong style="font-size:14px;">' + escHtml(active.investorName) + ' (+91 ' + escHtml(active.mobile10) + ')</strong>' +
          '<div style="font-size:11.5px;color:#475569;">Assigned: ' + escHtml(active.assignedBdm) + ' · WABA 1897549944720608 (0% BSP Markup)</div></div>' +
          '<div style="display:flex;gap:6px;">' +
            '<button type="button" onclick="window.actWa10777ThreadV1050(\'' + active.mobile10 + '\',\'PICK\')" style="padding:5px 10px;border-radius:8px;border:1px solid #16a34a;background:#f0fdf4;color:#15803d;font-weight:700;cursor:pointer;">Pick / Intervene</button>' +
            '<button type="button" onclick="window.sendWa10777ReplyV1050(\'' + active.mobile10 + '\',true)" style="padding:5px 10px;border-radius:8px;border:none;background:#0f766e;color:#fff;font-weight:700;cursor:pointer;">📄 Send 24p Booklet PDF</button>' +
            '<button type="button" onclick="window.actWa10777ThreadV1050(\'' + active.mobile10 + '\',\'RESOLVE\')" style="padding:5px 10px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;color:#334155;font-weight:700;cursor:pointer;">Resolve</button>' +
          '</div>' +
        '</div>' +
        '<div class="smyk1050-wa-bubbles">' + bubHtml + '</div>' +
        '<div class="smyk1050-wa-composer">' +
          '<input id="smyk1050WaReplyInput" type="text" placeholder="Type here... (₹0.00 direct 24h/72h reply via +91 74138 10777)" onkeydown="if(event.key===\'Enter\')window.sendWa10777ReplyV1050(\'' + active.mobile10 + '\',false)" />' +
          '<button type="button" onclick="window.sendWa10777ReplyV1050(\'' + active.mobile10 + '\',false)" style="padding:9px 16px;border-radius:999px;border:none;background:#16a34a;color:#fff;font-weight:800;cursor:pointer;">Send ➤</button>' +
        '</div>';
    }

    box.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;padding:14px 18px;border-bottom:1px solid #e2e8f0;background:#075e54;color:#ffffff;border-radius:16px 16px 0 0;">' +
        '<div><strong style="font-size:16px;">💬 Live 10777 Franchise WhatsApp Inbox (Samyak Direct 10777)</strong>' +
        '<div style="font-size:12px;opacity:0.9;">Direct Meta Cloud API · WABA 1897549944720608 · ₹0.00 3-Button Auto-Concierge & Direct Replies</div></div>' +
        '<button type="button" onclick="document.getElementById(\'smyk1049ModalBackdrop\').style.display=\'none\'" style="background:rgba(255,255,255,0.18);border:none;color:#fff;padding:6px 12px;border-radius:8px;cursor:pointer;font-weight:700;">✕ Close</button>' +
      '</div>' +
      '<div style="padding:14px;"><div class="smyk1050-wa-layout"><div class="smyk1050-wa-list">' + listHtml + '</div><div class="smyk1050-wa-chat">' + chatHtml + '</div></div></div>';
  }

  window.actWa10777ThreadV1050 = function (mob10, action) {
    fetch('/api/v1050/whatsapp-10777/pick-or-resolve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: detectViewerEmail(), mobile10: mob10, action: action })
    }).then(function () { window.openLive10777WhatsappInboxV1050(mob10); });
  };

  window.sendWa10777ReplyV1050 = function (mob10, sendBookletPdf) {
    var inp = document.getElementById('smyk1050WaReplyInput');
    var txt = inp ? String(inp.value || '').trim() : '';
    if (!sendBookletPdf && !txt) return;
    fetch('/api/v1050/whatsapp-10777/reply', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: detectViewerEmail(), mobile10: mob10, text: txt, sendBookletPdf: Boolean(sendBookletPdf) })
    }).then(function () { window.openLive10777WhatsappInboxV1050(mob10); });
  };

  function mountWa10777TopPillV1050() {
    var nav = findTopNavBar();
    if (!nav) return;
    var existing = document.getElementById('smyk1050Wa10777Btn');
    if (isWa10777AuthorizedViewerV1050()) {
      if (!existing) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'smyk1050Wa10777Btn';
        btn.className = 'smyk1049-nav-pill smyk1050-wa-pill';
        btn.title = 'Live +91 74138 10777 Franchise WhatsApp Bubble Inbox (Samyak Direct 10777)';
        btn.innerHTML = '&#128172; 10777 WA';
        btn.onclick = function () { window.openLive10777WhatsappInboxV1050(); };
        nav.appendChild(btn);
      } else if (existing.style.display !== '') {
        existing.style.display = '';
      }
    } else if (existing && existing.style.display !== 'none') {
      existing.style.display = 'none';
    }
  }

  function syncNavPillsV1049() {
    if (typeof document !== 'undefined' && document.hidden) return;
    try { mountTabsAndCollapseScatteredHelpV1049(); } catch (_e4) {}
    try { mountWa10777TopPillV1050(); } catch (_e5) {}
    try { wireTopSearchButtonForActionLauncherV1051(); } catch (_e6) {}
  }

  function bootV1049() {
    try { mountTabsAndCollapseScatteredHelpV1049(); } catch (_e1) {}
    try { mountWa10777TopPillV1050(); } catch (_e2) {}
    try { wireGlobalActionLauncherV1051(); } catch (_e3) {}
    window.addEventListener('samyak:stage-rendered', function () { setTimeout(syncNavPillsV1049, 60); });
    setInterval(syncNavPillsV1049, 8000);
  }

  // ==========================================================================
  // 4. GLOBAL CTRL+K & TOP-SEARCH ACTION LAUNCHER (ROLE-SCOPED JUMP + SEARCH)
  // ==========================================================================
  function getViewerContextV1051() {
    var boot = (window.STATE && window.STATE.bootstrap) || window.__SAMYAK_BOOT_V700__ || window.BOOT_DATA || {};
    var viewer = (boot && boot.viewer) || {};
    var email = String(viewer.email || getViewerEmail() || '').trim().toLowerCase();
    var roleRaw = String(viewer.effectiveRole || viewer.role || boot.role || '').trim();
    var roleLow = roleRaw.toLowerCase();
    var allowedArr = Array.isArray(viewer.allowedTabs)
      ? viewer.allowedTabs
      : (Array.isArray(boot.allowedTabs) ? boot.allowedTabs : []);
    var allowedTabs = {};
    for (var i = 0; i < allowedArr.length; i++) {
      var tk = String(allowedArr[i] || '').trim().toUpperCase();
      if (tk) allowedTabs[tk] = true;
    }
    var hasTabList = Object.keys(allowedTabs).length > 0;
    var isCmd = Boolean(viewer.isEffectiveCmd || viewer.isCmd || (CMD_OR_SUBADMIN_EMAILS[email] && (email.indexOf('mmittal') !== -1 || email.indexOf('manish.mittal') !== -1 || email.indexOf('vault.admin') !== -1)));
    var isSubAdmin = Boolean(isCmd || viewer.isSubAdmin || /\bsub[\s_-]*admin\b/i.test(roleRaw) || CMD_OR_SUBADMIN_EMAILS[email]);
    var isPartner = Boolean(!isCmd && !isSubAdmin && (viewer.isPartner || /\bpartner\b/i.test(roleRaw)));
    var isAccounts = Boolean(isCmd || isSubAdmin || viewer.isAccounts || /\baccount/i.test(roleRaw) || email === 'slsharma365@gmail.com');
    var isAudit = Boolean(isCmd || isSubAdmin || viewer.isAudit || /\baudit\b/i.test(roleRaw));
    var isHr = Boolean(isCmd || isSubAdmin || viewer.isHr || /\b(hr|hiring|recruit)/i.test(roleRaw));
    var isFaculty = Boolean(isCmd || isSubAdmin || viewer.isFaculty || /\b(faculty|trainer|teacher)\b/i.test(roleRaw));
    var isCounselor = Boolean(isCmd || isSubAdmin || viewer.isCounselor || /\b(counsel|tele|bdm|sales|branch)\b/i.test(roleRaw));
    return {
      email: email,
      roleLabel: roleRaw || (isCmd ? 'CMD' : (isPartner ? 'Partner' : 'Staff')),
      roleLow: roleLow,
      allowedTabs: allowedTabs,
      hasTabList: hasTabList,
      isCmd: isCmd,
      isSubAdmin: isSubAdmin,
      isPartner: isPartner,
      isAccounts: isAccounts,
      isAudit: isAudit,
      isHr: isHr,
      isFaculty: isFaculty,
      isCounselor: isCounselor
    };
  }

  function jumpToTabSubtabV1051(tabId, subTabId) {
    if (typeof window.navV700 === 'function') {
      return window.navV700(tabId, subTabId || undefined);
    }
    if (window.STATE) {
      window.STATE.activeTab = tabId;
      if (subTabId) {
        if (!window.STATE.subTab) window.STATE.subTab = {};
        window.STATE.subTab[tabId] = subTabId;
      }
      if (typeof window.renderActiveStage === 'function') window.renderActiveStage();
    }
  }

  function openFormSafeV1051(formId) {
    if (typeof window.openOperationalFormV751 === 'function') {
      return window.openOperationalFormV751(formId);
    }
    return jumpToTabSubtabV1051('STUDENTS', 'ALL_FORMS');
  }

  var ACTION_CATALOG_V1051 = [
    {
      id: 'CREATE_BATCH',
      icon: '📅',
      title: 'Create Batch & Manage Faculty Roll-Call',
      subtitle: 'Faculty & LMS → Batches, Create Batch & Assign Faculty',
      badge: 'Batch',
      chipLabel: 'Create Batch',
      requiredTab: 'FACULTY_LMS',
      keywords: 'create batch new batch make batch batch maker roll call assign faculty classroom schedule',
      run: function () { jumpToTabSubtabV1051('FACULTY_LMS', 'BATCHES_ROLLCALL_FIX'); }
    },
    {
      id: 'FREE_FACULTY_SLOTS',
      icon: '🕒',
      title: 'Find Free Faculty & Assign Batch Slot',
      subtitle: 'Faculty & LMS → Free Faculty & Time Slot Finder',
      badge: 'Slots',
      requiredTab: 'FACULTY_LMS',
      keywords: 'create batch free faculty backup faculty time slot classroom slot schedule',
      run: function () { jumpToTabSubtabV1051('FACULTY_LMS', 'FREE_FACULTY_SLOTS'); }
    },
    {
      id: 'MARK_STUDENT_ATTENDANCE',
      icon: '📋',
      title: 'Mark Student Attendance & 48h Rescue Queue',
      subtitle: 'Faculty & LMS → Student Attendance & Efficiency Pulse',
      badge: 'Attendance',
      chipLabel: 'Mark Attendance',
      requiredTab: 'FACULTY_LMS',
      keywords: 'mark attendance student attendance roll call present absent 48h rescue efficiency',
      run: function () { jumpToTabSubtabV1051('FACULTY_LMS', 'STUDENT_ATTENDANCE_PULSE'); }
    },
    {
      id: 'MARK_STAFF_ATTENDANCE',
      icon: '⏱️',
      title: 'Mark / View Staff Biometric & Shift Attendance',
      subtitle: 'HR → Biometric & Shift Attendance',
      badge: 'HR Attendance',
      requiredTab: 'HR',
      keywords: 'mark attendance staff attendance biometric punch shift attendance pulse hr',
      run: function () { jumpToTabSubtabV1051('HR', 'ATTENDANCE'); }
    },
    {
      id: 'COLLECT_DUE_FEE',
      icon: '💰',
      title: 'Collect Due Fee / Log Fee Receipt',
      subtitle: 'Forms Studio → Due Fee Receipt Form (Cash / UPI / Bank)',
      badge: 'Collect Fee',
      chipLabel: 'Collect Fee',
      requiredTab: 'STUDENTS',
      keywords: 'collect fee pay fee due fee fee receipt installment payment student fee',
      run: function () { openFormSafeV1051('DUE_RECEIPT'); }
    },
    {
      id: 'COLLECT_FEE_UPI_QR',
      icon: '⚡',
      title: 'Collect Fee via Instant Auto-Verified UPI QR',
      subtitle: 'Razorpay UPI QR & WhatsApp Payment Link (Zero Screenshot)',
      badge: 'UPI QR',
      requiredTab: 'RAZORPAY',
      canAccess: function (ctx) { return !ctx.isPartner; },
      keywords: 'collect fee upi qr razorpay payment link auto verified qr code pay online',
      run: function () { jumpToTabSubtabV1051('RAZORPAY'); }
    },
    {
      id: 'NEW_ADMISSION',
      icon: '🎓',
      title: 'New Student Admission & First Fee Form',
      subtitle: 'Forms Studio → New Admission Form',
      badge: 'Admission',
      requiredTab: 'STUDENTS',
      keywords: 'new admission enroll student registration collect fee admission form',
      run: function () { openFormSafeV1051('NEW_ADMISSION'); }
    },
    {
      id: 'DEFAULTERS_DESK',
      icon: '🚨',
      title: 'Defaulters & Overdue Fee Recovery Desk',
      subtitle: 'Students → Defaulters & Pending Installments',
      badge: 'Due Desk',
      requiredTab: 'STUDENTS',
      keywords: 'defaulters overdue pending due collect fee recovery installments follow up',
      run: function () { jumpToTabSubtabV1051('STUDENTS', 'DEFAULTERS'); }
    },
    {
      id: 'BRANCH_CASH_HISAB',
      icon: '💵',
      title: 'Branch Cash & Saturday HISAB Settlement',
      subtitle: 'Students → Branch Cash in Hand & HISAB Settlement',
      badge: 'Hisab',
      chipLabel: 'Hisab',
      requiredTab: 'STUDENTS',
      keywords: 'hisab hisab kitab cash in hand branch cash settle cash saturday hisab cash drawer',
      run: function () { jumpToTabSubtabV1051('STUDENTS', 'CASH_HISAB'); }
    },
    {
      id: 'ACCOUNTS_HISAB_DESK',
      icon: '🏦',
      title: 'HQ Custodian Hisab Kitab & Cash Settlement Desk',
      subtitle: 'Accounts → 10 Custodians Hisab Kitab & 34-Branch Passbook',
      badge: 'HQ Hisab',
      requiredTab: 'ACCOUNTS',
      canAccess: function (ctx) { return ctx.isAccounts || ctx.isAudit || ctx.isCmd || ctx.isSubAdmin; },
      keywords: 'hisab hisab kitab custodian cash settlement passbook accounts reconciliation shankar',
      run: function () { jumpToTabSubtabV1051('ACCOUNTS', 'BRANCH_CASH_DESK'); }
    },
    {
      id: 'CERTIFICATES_HUB',
      icon: '🏅',
      title: 'Certificates Hub — Issue, Print & Verify Certificate',
      subtitle: 'Students → Certificates Hub (QR-Verified & NSDC)',
      badge: 'Certificate',
      chipLabel: 'Certificate',
      requiredTab: 'STUDENTS',
      keywords: 'certificate cert print certificate download certificate verify certificate ccf nsdc',
      run: function () { jumpToTabSubtabV1051('STUDENTS', 'CERTIFICATES'); }
    },
    {
      id: 'FILE_CCF_FORM',
      icon: '📝',
      title: 'File Certificate Completion Form #1 (CCF)',
      subtitle: 'Forms Studio → Student Certificate CCF Form',
      badge: 'CCF Form',
      requiredTab: 'STUDENTS',
      keywords: 'certificate ccf form apply certificate completion form student certificate',
      run: function () { openFormSafeV1051('CERTIFICATE_CCF'); }
    },
    {
      id: 'BRAND_GOVT_EXAM',
      icon: '🏛️',
      title: 'Apply Brand / Govt Exam (NSDC / Microsoft MOS)',
      subtitle: 'Forms Studio → Brand & Govt Certification Exam Form',
      badge: 'Exam Form',
      requiredTab: 'STUDENTS',
      keywords: 'certificate govt exam nsdc microsoft mos brand exam certification',
      run: function () { openFormSafeV1051('BRAND_GOVT_EXAM'); }
    },
    {
      id: 'STUDENT_DIRECTORY',
      icon: '👥',
      title: 'Student 360° Directory & Search',
      subtitle: 'Students → Active Directory, Fees & Working Logs',
      badge: 'Students',
      requiredTab: 'STUDENTS',
      keywords: 'student directory find student enrolment student 360 profile',
      run: function () { jumpToTabSubtabV1051('STUDENTS', 'DIRECTORY'); }
    },
    {
      id: 'COURSES_AND_PDFS',
      icon: '📚',
      title: '177 Courses, Official Fee Schedule & 4-Page PDFs',
      subtitle: 'Students → Courses, Combo Builder & Brochures',
      badge: 'Courses',
      requiredTab: 'STUDENTS',
      keywords: 'courses fee schedule brochure pdf syllabus course fees combo builder',
      run: function () { jumpToTabSubtabV1051('STUDENTS', 'COURSES_FEES'); }
    },
    {
      id: 'BRANCH_BATCH_TRANSFER',
      icon: '🔀',
      title: 'Student Branch / Batch / Course Transfer Form',
      subtitle: 'Forms Studio → Transfer Student Between Branches or Batches',
      badge: 'Transfer',
      requiredTab: 'STUDENTS',
      keywords: 'transfer branch transfer batch transfer shift student course change',
      run: function () { openFormSafeV1051('BRANCH_BATCH_TRANSFER'); }
    },
    {
      id: 'DATA_FEE_CORRECTION',
      icon: '✏️',
      title: 'Log Data / Fee Correction or Due Extension',
      subtitle: 'Forms Studio → Corrections Queue & Approval',
      badge: 'Correction',
      requiredTab: 'STUDENTS',
      keywords: 'correction fix fee edit student due extension mistake change course',
      run: function () { openFormSafeV1051('DATA_FEE_CORRECTION'); }
    },
    {
      id: 'CENTER_EXPENSE',
      icon: '🧾',
      title: 'Log Center Expense Voucher',
      subtitle: 'Forms Studio → Branch Expense Entry (Deducts from Cash)',
      badge: 'Expense',
      requiredTab: 'STUDENTS',
      canAccess: function (ctx) { return !ctx.isPartner; },
      keywords: 'expense center expense voucher bill petty cash hisab spend',
      run: function () { openFormSafeV1051('CENTER_EXPENSE'); }
    },
    {
      id: 'SUBMITTED_FORMS',
      icon: '📂',
      title: 'Submitted Forms & Receipts Ledger',
      subtitle: 'Students → All Filed Admissions, Dues, Expenses & Status',
      badge: 'Forms',
      requiredTab: 'STUDENTS',
      keywords: 'submitted forms receipts ledger today forms check form status',
      run: function () { jumpToTabSubtabV1051('STUDENTS', 'SUBMITTED_FORMS'); }
    },
    {
      id: 'LEADS_QUEUE',
      icon: '📞',
      title: 'Leads & Enquiries Queue (Hot Follow-Ups)',
      subtitle: 'Leads → Meritto / Walk-in / Voice AI Enquiries',
      badge: 'Leads',
      requiredTab: 'LEADS',
      keywords: 'leads enquiry inquiries follow up calling meritto hot lead walkin',
      run: function () { jumpToTabSubtabV1051('LEADS'); }
    },
    {
      id: 'MY_ACTIONS_TASKS',
      icon: '✅',
      title: 'My Priority Actions & Pending Approvals',
      subtitle: 'Actions → Depends-on-Me Queue & Tasks',
      badge: 'Actions',
      requiredTab: 'TASKS',
      keywords: 'actions tasks todo pending approvals depends on me checklist',
      run: function () { jumpToTabSubtabV1051('TASKS'); }
    },
    {
      id: 'DAILY_CHECKLIST',
      icon: '☑️',
      title: 'Daily Role Checklist & Routine Tracker',
      subtitle: 'Students → Daily Checklist & XP Progress',
      badge: 'Checklist',
      requiredTab: 'STUDENTS',
      keywords: 'daily checklist routine tasks checklist xp',
      run: function () { jumpToTabSubtabV1051('STUDENTS', 'DAILY_CHECKLIST'); }
    },
    {
      id: 'EOD_REPORT',
      icon: '📊',
      title: 'End-of-Day (EOD) Performance Report',
      subtitle: 'EOD → Today Admissions, Receipts & Branch Summary',
      badge: 'EOD',
      requiredTab: 'EOD',
      keywords: 'eod end of day daily report summary performance',
      run: function () { jumpToTabSubtabV1051('EOD'); }
    },
    {
      id: 'REQUEST_TRAINER_HIRING',
      icon: '👩‍🏫',
      title: 'Request Trainer / Create Hiring Opening',
      subtitle: 'Hiring → Trainer & Staff Requisition Form',
      badge: 'Hiring',
      requiredTab: 'HIRING',
      keywords: 'hiring request trainer recruit faculty new opening vacancy',
      run: function () { jumpToTabSubtabV1051('HIRING', 'REQUEST_TRAINER'); }
    },
    {
      id: 'HR_PAYROLL',
      icon: '💼',
      title: 'HR Salary & Monthly Payroll Sheet',
      subtitle: 'HR → Payroll Management (CMD / HR Restricted)',
      badge: 'Payroll',
      requiredTab: 'HR',
      canAccess: function (ctx) { return ctx.isCmd || ctx.isHr; },
      keywords: 'payroll salary payslip hr monthly salary',
      run: function () { jumpToTabSubtabV1051('HR', 'PAYROLL'); }
    },
    {
      id: 'DM_GBP_REVIEWS',
      icon: '⭐',
      title: 'Digital Marketing, Google Reviews & Rank-Up Kit',
      subtitle: 'DM → Branch Steps to Improve & Google Reviews',
      badge: 'DM / GBP',
      requiredTab: 'DM',
      keywords: 'dm digital marketing google reviews gbp maps keywords seo',
      run: function () { jumpToTabSubtabV1051('DM', 'STEPS'); }
    },
    {
      id: 'FRANCHISE_SUITE',
      icon: '🏢',
      title: 'Franchise & Partner Management Suite',
      subtitle: 'Franchise → Partner Onboarding, Royalty & B2B Leads',
      badge: 'Franchise',
      requiredTab: 'FRANCHISE',
      keywords: 'franchise partner royalty onboarding b2b leads',
      run: function () { jumpToTabSubtabV1051('FRANCHISE'); }
    },
    {
      id: 'WA_10777_INBOX',
      icon: '💬',
      title: 'Live 10777 Franchise WhatsApp Inbox',
      subtitle: 'Direct Meta WABA +91 74138 10777 Chat & 24p Booklet',
      badge: '10777 WA',
      allowAlways: true,
      canAccess: function (ctx) { return Boolean(WA10777_ALLOWED_EMAILS[ctx.email]) || isWa10777AuthorizedViewerV1050(); },
      keywords: 'whatsapp 10777 franchise chat inbox booklet reply',
      run: function () { window.openLive10777WhatsappInboxV1050(); }
    },
    {
      id: 'AUTOMATION_HUB',
      icon: '⚙️',
      title: 'Central Automation Control Plane (8:15 PM+ Nightly)',
      subtitle: 'Automation → Schedules, Night Build & Zero Daytime Lag',
      badge: 'Automation',
      allowAlways: true,
      canAccess: function (ctx) { return ctx.isCmd || ctx.isSubAdmin || isAutomationAuthorizedViewer(); },
      keywords: 'automation schedule cron night build 8:15 pm jobs',
      run: function () { window.openCentralAutomationTabV1049(); }
    },
    {
      id: 'ADMIN_ACCESS',
      icon: '🛡️',
      title: 'Admin User Access, Roles & Module Controls',
      subtitle: 'Admin → Staff Directory, Role Preview & Branch Permissions',
      badge: 'Admin',
      requiredTab: 'ADMIN',
      canAccess: function (ctx) { return ctx.isCmd || ctx.isSubAdmin; },
      keywords: 'admin users access roles permissions view as module controls',
      run: function () { jumpToTabSubtabV1051('ADMIN'); }
    },
    {
      id: 'UNIFIED_HELP',
      icon: '❓',
      title: 'Unified Help, 24-Day Fresher Flow & Ask Buddy',
      subtitle: 'Help → Visual How-To Guides & Instant Answers',
      badge: 'Help',
      chipLabel: 'Help',
      allowAlways: true,
      keywords: 'help how to guide ask buddy tutorial training fresher 24 day faq',
      run: function () { window.openSingleUnifiedHelpTabV1049('QUICK_AND_24DAY'); }
    }
  ];

  function getRoleScopedActionsV1051() {
    var ctx = getViewerContextV1051();
    return ACTION_CATALOG_V1051.filter(function (a) {
      if (typeof a.canAccess === 'function' && !a.canAccess(ctx)) return false;
      if (a.allowAlways) return true;
      if (ctx.hasTabList && a.requiredTab) {
        if (!ctx.allowedTabs[a.requiredTab] && !ctx.isCmd) return false;
      }
      return true;
    });
  }

  function scoreActionMatchV1051(action, queryRaw) {
    var q = String(queryRaw || '').trim().toLowerCase();
    if (!q) return 10;
    var title = String(action.title || '').toLowerCase();
    var sub = String(action.subtitle || '').toLowerCase();
    var kw = String(action.keywords || '').toLowerCase();
    var badge = String(action.badge || '').toLowerCase();
    var hay = title + ' ' + badge + ' ' + kw + ' ' + sub;

    if (title === q || badge === q) return 200;
    if (title.indexOf(q) === 0 || badge.indexOf(q) === 0) return 150;
    if (title.indexOf(q) !== -1) return 120;
    if (kw.indexOf(q) !== -1) return 100;
    if (sub.indexOf(q) !== -1) return 80;

    var tokens = q.split(/\s+/).filter(Boolean);
    if (tokens.length > 1) {
      var allMatch = true;
      var score = 0;
      for (var i = 0; i < tokens.length; i++) {
        var tk = tokens[i];
        if (title.indexOf(tk) !== -1) score += 30;
        else if (kw.indexOf(tk) !== -1 || badge.indexOf(tk) !== -1) score += 22;
        else if (sub.indexOf(tk) !== -1) score += 12;
        else { allMatch = false; break; }
      }
      if (allMatch) return 60 + score;
    }
    return 0;
  }

  var __alStateV1051 = {
    activeIdx: 0,
    items: [],
    spotlightTimer: null,
    spotlightRecords: [],
    lastQuery: ''
  };

  function closeActionLauncherV1051() {
    var el = document.getElementById('smykActionLauncherModal');
    if (el) el.remove();
  }

  function executeLauncherItemV1051(idx) {
    var item = __alStateV1051.items[idx];
    if (!item) return;
    closeActionLauncherV1051();
    if (item.kind === 'ACTION' && typeof item.action.run === 'function') {
      item.action.run();
    } else if (item.kind === 'RECORD') {
      var rec = item.record;
      if (typeof window.jumpAndResolveV760 === 'function') {
        window.jumpAndResolveV760(rec.jumpTab || 'STUDENTS', rec.jumpSubTab || '', rec.targetId || '');
      } else {
        jumpToTabSubtabV1051(rec.jumpTab || 'STUDENTS', rec.jumpSubTab || '');
      }
    }
  }

  function renderActionLauncherListV1051() {
    var host = document.getElementById('smykAlListHost');
    if (!host) return;
    var q = __alStateV1051.lastQuery;
    var actions = getRoleScopedActionsV1051();
    var scored = [];
    for (var i = 0; i < actions.length; i++) {
      var sc = scoreActionMatchV1051(actions[i], q);
      if (sc > 0) scored.push({ sc: sc, idx: i, action: actions[i] });
    }
    scored.sort(function (a, b) { return (b.sc - a.sc) || (a.idx - b.idx); });
    var topActions = scored.slice(0, q ? 10 : 9);

    var combined = [];
    var html = '';

    if (topActions.length) {
      html += '<div class="smyk-al-section">⚡ Quick Actions (' + topActions.length + ')</div>';
      for (var aIdx = 0; aIdx < topActions.length; aIdx++) {
        var act = topActions[aIdx].action;
        var flatIdx = combined.length;
        combined.push({ kind: 'ACTION', action: act });
        html +=
          '<button type="button" class="smyk-al-item" data-al-idx="' + flatIdx + '">' +
            '<div class="smyk-al-item-main">' +
              '<span class="smyk-al-ico">' + act.icon + '</span>' +
              '<div style="min-width:0;">' +
                '<div class="smyk-al-title">' + esc(act.title) + '</div>' +
                '<div class="smyk-al-sub">' + esc(act.subtitle) + '</div>' +
              '</div>' +
            '</div>' +
            '<span class="smyk-al-tag">' + esc(act.badge) + ' ↵</span>' +
          '</button>';
      }
    }

    var recs = __alStateV1051.spotlightRecords || [];
    if (q.length >= 2 && recs.length) {
      html += '<div class="smyk-al-section">🔎 Matching Portal Records (' + recs.length + ')</div>';
      for (var rIdx = 0; rIdx < recs.length; rIdx++) {
        var rec = recs[rIdx];
        var flatR = combined.length;
        combined.push({ kind: 'RECORD', record: rec });
        html +=
          '<button type="button" class="smyk-al-item" data-al-idx="' + flatR + '">' +
            '<div class="smyk-al-item-main">' +
              '<span class="smyk-al-ico">' + (rec.icon || '🔎') + '</span>' +
              '<div style="min-width:0;">' +
                '<div class="smyk-al-title">' + esc(rec.title) + '</div>' +
                '<div class="smyk-al-sub">' + esc(rec.subtitle || '') + '</div>' +
              '</div>' +
            '</div>' +
            '<span class="smyk-al-tag">' + esc(rec.type || 'Jump') + ' →</span>' +
          '</button>';
      }
    }

    if (!combined.length) {
      html = '<div style="padding:26px 14px;text-align:center;color:#64748b;font-size:13px;font-weight:700;">No matching actions or records for your role permissions. Try "create batch", "mark attendance", "collect fee", "hisab", or "certificate".</div>';
    }

    __alStateV1051.items = combined;
    if (__alStateV1051.activeIdx >= combined.length) __alStateV1051.activeIdx = 0;
    if (__alStateV1051.activeIdx < 0) __alStateV1051.activeIdx = 0;

    host.innerHTML = html;
    var btns = host.querySelectorAll('.smyk-al-item');
    btns.forEach(function (b) {
      var bi = parseInt(b.getAttribute('data-al-idx'), 10);
      if (bi === __alStateV1051.activeIdx) b.classList.add('active');
      b.onmouseenter = function () {
        __alStateV1051.activeIdx = bi;
        btns.forEach(function (x) { x.classList.toggle('active', parseInt(x.getAttribute('data-al-idx'), 10) === bi); });
      };
      b.onclick = function () { executeLauncherItemV1051(bi); };
    });
  }

  function queryActionLauncherV1051(val) {
    var q = String(val || '').trim();
    __alStateV1051.lastQuery = q;
    __alStateV1051.activeIdx = 0;
    if (q.length < 2) __alStateV1051.spotlightRecords = [];
    renderActionLauncherListV1051();

    clearTimeout(__alStateV1051.spotlightTimer);
    if (q.length < 2) return;
    __alStateV1051.spotlightTimer = setTimeout(function () {
      var em = getViewerEmail();
      var url = '/api/v76/spotlight?q=' + encodeURIComponent(q) + (em ? '&email=' + encodeURIComponent(em) : '');
      fetch(url)
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (__alStateV1051.lastQuery !== q || !d || !d.ok) return;
          var res = d.results || {};
          __alStateV1051.spotlightRecords = []
            .concat((res.students || []).slice(0, 6).map(function (x) { return Object.assign({ icon: '🎓' }, x); }))
            .concat((res.courses || []).slice(0, 4).map(function (x) { return Object.assign({ icon: '📚' }, x); }))
            .concat((res.leads || []).slice(0, 4).map(function (x) { return Object.assign({ icon: '📞' }, x); }))
            .concat((res.forms || []).slice(0, 4).map(function (x) { return Object.assign({ icon: '📋' }, x); }))
            .concat((res.corrections || []).slice(0, 3).map(function (x) { return Object.assign({ icon: '✏️' }, x); }));
          renderActionLauncherListV1051();
        })
        .catch(function () {});
    }, 130);
  }

  window.openActionLauncherV1051 = function (initialQuery) {
    // Close any legacy spotlight / ask-buddy modal to prevent stacked overlays
    ['smyk760SpotlightModal', 'smyk1040AskBuddyModal'].forEach(function (lid) {
      var oldEl = document.getElementById(lid);
      if (oldEl) oldEl.remove();
    });

    var existing = document.getElementById('smykActionLauncherModal');
    if (existing) {
      var exInp = document.getElementById('smykAlSearchInput');
      if (exInp) {
        if (typeof initialQuery === 'string' && initialQuery) {
          exInp.value = initialQuery;
          queryActionLauncherV1051(initialQuery);
        }
        exInp.focus();
        exInp.select();
      }
      return;
    }

    var ctx = getViewerContextV1051();
    var scopedActions = getRoleScopedActionsV1051();
    var chips = scopedActions.filter(function (a) { return Boolean(a.chipLabel); }).slice(0, 6);

    var wrap = document.createElement('div');
    wrap.id = 'smykActionLauncherModal';
    wrap.className = 'smyk-al-backdrop';
    wrap.onclick = function (ev) { if (ev.target === wrap) closeActionLauncherV1051(); };

    var chipsHtml = chips.map(function (c) {
      return '<button type="button" class="smyk-al-chip" data-chip-q="' + esc(c.chipLabel) + '">' + c.icon + ' ' + esc(c.chipLabel) + '</button>';
    }).join('');

    wrap.innerHTML =
      '<div class="smyk-al-dialog" role="dialog" aria-modal="true" aria-label="Action Launcher">' +
        '<div class="smyk-al-input-row">' +
          '<span style="font-size:18px;">🔍</span>' +
          '<input id="smykAlSearchInput" class="smyk-al-input" type="text" autocomplete="off" placeholder="Type what you want to do (create batch, mark attendance, collect fee, hisab, certificate) or search..." />' +
          '<button type="button" class="smyk-al-esc" id="smykAlCloseBtn">ESC</button>' +
        '</div>' +
        (chipsHtml ? '<div class="smyk-al-chips">' + chipsHtml + '</div>' : '') +
        '<div id="smykAlListHost" class="smyk-al-list"></div>' +
        '<div class="smyk-al-footer">' +
          '<div><span class="smyk-al-kbd">↑↓</span> Navigate &nbsp; <span class="smyk-al-kbd">↵</span> Open &nbsp; <span class="smyk-al-kbd">ESC</span> Close</div>' +
          '<div>Role: <strong>' + esc(ctx.roleLabel) + '</strong> (' + scopedActions.length + ' actions)</div>' +
        '</div>' +
      '</div>';

    document.body.appendChild(wrap);

    var inp = document.getElementById('smykAlSearchInput');
    var closeBtn = document.getElementById('smykAlCloseBtn');
    if (closeBtn) closeBtn.onclick = closeActionLauncherV1051;

    wrap.querySelectorAll('.smyk-al-chip').forEach(function (ch) {
      ch.onclick = function () {
        var cq = ch.getAttribute('data-chip-q') || '';
        if (inp) { inp.value = cq; inp.focus(); }
        queryActionLauncherV1051(cq);
      };
    });

    if (inp) {
      inp.oninput = function () { queryActionLauncherV1051(inp.value); };
      inp.onkeydown = function (ev) {
        if (ev.key === 'ArrowDown') {
          ev.preventDefault();
          if (__alStateV1051.items.length) {
            __alStateV1051.activeIdx = (__alStateV1051.activeIdx + 1) % __alStateV1051.items.length;
            renderActionLauncherListV1051();
          }
        } else if (ev.key === 'ArrowUp') {
          ev.preventDefault();
          if (__alStateV1051.items.length) {
            __alStateV1051.activeIdx = (__alStateV1051.activeIdx - 1 + __alStateV1051.items.length) % __alStateV1051.items.length;
            renderActionLauncherListV1051();
          }
        } else if (ev.key === 'Enter') {
          ev.preventDefault();
          executeLauncherItemV1051(__alStateV1051.activeIdx);
        } else if (ev.key === 'Escape') {
          ev.preventDefault();
          closeActionLauncherV1051();
        }
      };
      if (typeof initialQuery === 'string' && initialQuery) inp.value = initialQuery;
      inp.focus();
    }

    __alStateV1051.spotlightRecords = [];
    queryActionLauncherV1051(typeof initialQuery === 'string' ? initialQuery : '');
  };

  window.closeActionLauncherV1051 = closeActionLauncherV1051;
  window.getRoleScopedActionsV1051 = getRoleScopedActionsV1051;

  function wireTopSearchButtonForActionLauncherV1051() {
    window.openSpotlightV760 = function (q) { return window.openActionLauncherV1051(q || ''); };
    var btn = document.getElementById('smyk760SpotlightBtn');
    if (btn && btn.getAttribute('data-al-v1051-wired') !== '1') {
      btn.setAttribute('data-al-v1051-wired', '1');
      btn.title = 'Action Launcher & Universal Search (Ctrl+K / ⌘K)';
      btn.setAttribute('aria-label', 'Open Action Launcher (Ctrl+K)');
      btn.onclick = function (e) {
        if (e) { e.preventDefault(); e.stopPropagation(); }
        window.openActionLauncherV1051('');
      };
    }
  }

  function wireGlobalActionLauncherV1051() {
    wireTopSearchButtonForActionLauncherV1051();
    if (window.__smykActionLauncherCtrlKBound) return;
    window.__smykActionLauncherCtrlKBound = true;
    document.addEventListener('keydown', function (ev) {
      if ((ev.ctrlKey || ev.metaKey) && String(ev.key || '').toLowerCase() === 'k') {
        ev.preventDefault();
        ev.stopImmediatePropagation();
        var existing = document.getElementById('smykActionLauncherModal');
        if (existing) closeActionLauncherV1051();
        else window.openActionLauncherV1051('');
      } else if (ev.key === 'Escape' && document.getElementById('smykActionLauncherModal')) {
        ev.preventDefault();
        closeActionLauncherV1051();
      }
    }, true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootV1049);
  } else {
    bootV1049();
  }
})();
