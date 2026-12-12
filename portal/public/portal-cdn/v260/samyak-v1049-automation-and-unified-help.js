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
      var b = window.__SAMYAK_BOOT_V700__ || window.BOOT_DATA || {};
      return String((b.viewer && b.viewer.email) || b.userEmail || localStorage.getItem('smyk_user_email') || '').trim().toLowerCase();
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

    // Collapse any duplicate legacy scattered help buttons in top nav into our 1 Unified Help Tab
    nav.querySelectorAll('button, a').forEach(function (btn) {
      if (btn.id === 'smyk1049UnifiedHelpTabBtn' || btn.id === 'smyk1049AutomationTabBtn') return;
      var txt = String(btn.textContent || '').trim().toLowerCase();
      if (txt === 'help' || txt === '? help' || txt === 'guides' || txt === 'training help') {
        btn.style.display = 'none';
      }
    });

    // 1. Single Unified Help Tab (visible to every role)
    if (!document.getElementById('smyk1049UnifiedHelpTabBtn')) {
      var helpBtn = document.createElement('button');
      helpBtn.type = 'button';
      helpBtn.id = 'smyk1049UnifiedHelpTabBtn';
      helpBtn.className = 'smyk1049-nav-pill help-pill';
      helpBtn.setAttribute('data-tab', 'HELP_UNIFIED');
      helpBtn.title = 'All How-Tos, Visual Guides, Ask Buddy & 24-Day Fresher Flow in 1 Unified Help Tab';
      helpBtn.innerHTML = '&#10067; Help';
      helpBtn.onclick = function () { window.openSingleUnifiedHelpTabV1049('QUICK_AND_24DAY'); };
      nav.appendChild(helpBtn);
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
      } else {
        existingAuto.style.display = '';
      }
    } else if (existingAuto) {
      existingAuto.style.display = 'none';
    }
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
      } else {
        existing.style.display = '';
      }
    } else if (existing) {
      existing.style.display = 'none';
    }
  }

  function bootV1049() {
    mountTabsAndCollapseScatteredHelpV1049();
    mountWa10777TopPillV1050();
    setInterval(function () {
      mountTabsAndCollapseScatteredHelpV1049();
      mountWa10777TopPillV1050();
    }, 2000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootV1049);
  } else {
    bootV1049();
  }
})();
