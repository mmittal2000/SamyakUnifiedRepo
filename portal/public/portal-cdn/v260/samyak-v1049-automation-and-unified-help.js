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
    'meghna.samyak@gmail.com': 1,
    'meghnagupta@samyakinfotech.com': 1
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
  window.openCentralAutomationTabV1049 = function (focusSection) {
    var em = getViewerEmail();
    var isSunsetFocus = String(focusSection || '').toUpperCase() === 'SHEET_SUNSET';
    var titleTxt = isSunsetFocus
      ? '⚙️ Automation & 🌅 Sheet-Read Sunset Control Plane'
      : '⚙️ Automation — Central Nightly & Event Automation Control Plane';
    openOverlayV1049(
      titleTxt,
      '<div id="smyk12128AutoSunsetHostTop" style="' + (isSunsetFocus ? 'margin-bottom:16px;' : 'display:none;') + '"></div>' +
      '<div id="smyk1049AutoHubInner">Loading central Automation governance...</div>' +
      '<div id="smyk12128AutoSunsetHost" style="' + (isSunsetFocus ? 'display:none;' : 'margin-top:16px;') + '"></div>'
    );
    var sunsetHostId = isSunsetFocus ? 'smyk12128AutoSunsetHostTop' : 'smyk12128AutoSunsetHost';
    var mountAutoSunset = function () {
      if (typeof window.renderSheetSunsetTrackerV12128 === 'function') {
        window.renderSheetSunsetTrackerV12128(sunsetHostId);
      }
    };
    if (typeof window.renderSheetSunsetTrackerV12128 === 'function') {
      mountAutoSunset();
    } else if (typeof window.loadV12128HubModule === 'function') {
      window.loadV12128HubModule().then(mountAutoSunset).catch(function () {});
    } else {
      var s12128 = document.createElement('script');
      s12128.src = '/portal-cdn/v260/samyak-v12128-partners-expenses-sitemap.js?v=12130';
      s12128.onload = mountAutoSunset;
      document.head.appendChild(s12128);
    }

    fetch('/api/v1049/automations/hub?email=' + encodeURIComponent(em), {
      credentials: 'same-origin',
      headers: em ? { 'x-samyak-user': em } : {}
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var inner = document.getElementById('smyk1049AutoHubInner');
        if (!inner) return;
        if (!d || !d.ok) {
          inner.innerHTML = '<div style="color:#dc2626;font-weight:800;margin-top:10px;">' + esc((d && d.error) || 'Restricted to CMD & Sub-Admins.') + '</div>';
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

        inner.innerHTML =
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
      }).catch(function () {
        var inner = document.getElementById('smyk1049AutoHubInner');
        if (inner) inner.innerHTML = '<div style="color:#64748b;font-size:12px;">Automation schedule list unavailable in offline preview.</div>';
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

    if (activeHelpSectionV1049 === 'SPOTLIGHTS_10') {
      host.innerHTML = '<div style="padding:14px;color:#64748b;font-weight:700;">⏳ Loading 10 Real-UI Live-Screen DOM Spotlights...</div>';
      fetch('/api/v1070/help/spotlights?email=' + encodeURIComponent(getViewerEmail()))
        .then(function (r) { return r.json(); })
        .then(function (spRes) {
          var list = (spRes && Array.isArray(spRes.spotlights)) ? spRes.spotlights : [];
          host.innerHTML =
            '<div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:11px 14px;margin-bottom:12px;font-size:12.5px;color:#1e3a8a;">' +
              '<strong>🎬 Real-UI Live-Screen DOM Spotlights (' + list.length + ' Walkthroughs)</strong> — Click <em>Launch Live Spotlight</em> to jump straight to the actual Portal screen with glowing UI highlights &amp; synced Hinglish audio.' +
            '</div>' +
            '<div class="smyk1049-day-grid">' + list.map(function (sp) {
              return '<div class="smyk1049-day-card">' +
                '<div style="font-size:10.5px;font-weight:900;color:#2563eb;margin-bottom:3px;">' + esc(sp.category) + '</div>' +
                '<div style="font-weight:900;font-size:13px;margin-bottom:6px;">' + esc(sp.title) + '</div>' +
                '<ul style="margin:0 0 8px 16px;padding:0;font-size:11.5px;color:#334155;">' +
                  (sp.steps || []).map(function (st) { return '<li style="margin-bottom:3px;">' + esc(st) + '</li>'; }).join('') +
                '</ul>' +
                '<button type="button" class="smyk1049-btn primary" onclick="var smykHb=document.getElementById(\'smyk1049ModalBackdrop\');if(smykHb)smykHb.style.display=\'none\';if(window.launchLiveSpotlightV1070)window.launchLiveSpotlightV1070(\'' + esc(sp.id) + '\')">🔦 Launch Live Spotlight + Audio</button>' +
              '</div>';
            }).join('') + '</div>';
        });
      return;
    }

    if (activeHelpSectionV1049 === 'ONBOARDING_5DAY') {
      host.innerHTML = '<div style="padding:14px;color:#64748b;font-weight:700;">⏳ Loading 5-Day Counselor Audio/Video Onboarding Track...</div>';
      fetch('/api/v1070/help/onboarding-5day?email=' + encodeURIComponent(getViewerEmail()))
        .then(function (r) { return r.json(); })
        .then(function (ob) {
          var days = (ob && Array.isArray(ob.days)) ? ob.days : [];
          host.innerHTML =
            '<div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:12px;padding:12px 14px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">' +
              '<div><strong style="color:#065f46;">🎓 5-Day Counselor Audio/Video Onboarding Track</strong><div style="font-size:12px;color:#047857;">Auto-logs completion badges directly to HR &amp; Sub-Admin Dashboards</div></div>' +
              '<div style="font-weight:900;font-size:13px;color:#065f46;">' + esc((ob && ob.completedDaysCount) || 0) + '/5 Completed' + (ob && ob.certifiedCounselor ? ' • 🏅 CERTIFIED' : '') + '</div>' +
            '</div>' +
            '<div class="smyk1049-day-grid">' + days.map(function (dy) {
              return '<div class="smyk1049-day-card ' + (dy.completed ? 'done' : '') + '">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">' +
                  '<span style="font-size:11px;font-weight:900;color:#059669;">DAY ' + esc(dy.day) + ' • ' + esc(dy.badgeLabel) + '</span>' +
                  (dy.completed ? '<span style="font-size:11px;font-weight:900;color:#047857;">✅ Earned</span>' : '') +
                '</div>' +
                '<div style="font-weight:900;font-size:13px;margin-bottom:5px;">' + esc(dy.title) + '</div>' +
                '<div style="font-size:11.5px;color:#334155;margin-bottom:8px;">' + esc(dy.checkpointTask) + '</div>' +
                '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
                  '<button type="button" class="smyk1049-btn" onclick="if(window.play60sGuideAudioV1063)window.play60sGuideAudioV1063(' + JSON.stringify(dy.audioScript).replace(/"/g, '&quot;') + ')">🔊 Play Day ' + esc(dy.day) + ' Audio</button>' +
                  '<button type="button" class="smyk1049-btn primary" onclick="window.complete5DayOnboardingStepV1070(' + dy.day + ')">' + (dy.completed ? '✓ Re-Verify' : '✅ Mark Complete & Log Badge') + '</button>' +
                '</div>' +
              '</div>';
            }).join('') + '</div>';
        });
      return;
    }

    if (activeHelpSectionV1049 === 'AI_TALK_LEARN_TEACH') {
      host.innerHTML =
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;">' +
          '<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:14px;padding:13px;">' +
            '<div style="font-weight:900;font-size:14px;color:#0f172a;margin-bottom:4px;">🗣️ Talk &amp; Clarify (&lt;3.5s Domain-Deep AI)</div>' +
            '<div style="font-size:11.5px;color:#475569;margin-bottom:8px;">Indexed on 177+ courses, 164 branches, 35 rules, Hisab SOPs &amp; 3,179+ placement partners.</div>' +
            '<div style="display:flex;gap:6px;margin-bottom:8px;">' +
              '<input id="smyk1070AiTalkInput" type="text" placeholder="Ask course fee, branch, Hisab SOP, or student ID..." style="flex:1;padding:8px 10px;border-radius:9px;border:1px solid #cbd5e1;font-size:12.5px;">' +
              '<button type="button" class="smyk1049-btn primary" onclick="window.runV1070AiTalk()">Ask AI</button>' +
            '</div>' +
            '<div id="smyk1070AiTalkOut" style="font-size:12.5px;"></div>' +
          '</div>' +
          '<div style="background:#fffbeb;border:1px solid #fde68a;border-radius:14px;padding:13px;">' +
            '<div style="font-weight:900;font-size:14px;color:#92400e;margin-bottom:4px;">🎭 Learn — Hinglish Roleplay Coach</div>' +
            '<div style="font-size:11.5px;color:#78350f;margin-bottom:8px;">Student says: <em>"Sir pehle free demo class aur direct fees bata do!"</em> (Scored on NO-DEMO, Qualification-before-Fees &amp; 0% EMI)</div>' +
            '<textarea id="smyk1070RoleplayInput" rows="3" placeholder="Type your Hinglish counselor response..." style="width:100%;padding:8px 10px;border-radius:9px;border:1px solid #fcd34d;font-size:12.5px;margin-bottom:6px;box-sizing:border-box;"></textarea>' +
            '<button type="button" class="smyk1049-btn primary" onclick="window.runV1070RoleplayCoach()">Score My Pitch</button>' +
            '<div id="smyk1070RoleplayOut" style="margin-top:8px;font-size:12px;"></div>' +
          '</div>' +
          '<div style="background:#f5f3ff;border:1px solid #ddd6fe;border-radius:14px;padding:13px;">' +
            '<div style="font-weight:900;font-size:14px;color:#5b21b6;margin-bottom:4px;">💡 Teach AI (Guarded _Portal_AI_Teach_Queue)</div>' +
            '<div style="font-size:11.5px;color:#6d28d9;margin-bottom:8px;">Policy-linted local insights/FAQs require CMD/Sub-Admin approval before global promotion.</div>' +
            '<input id="smyk1070TeachQ" type="text" placeholder="Question / Local FAQ..." style="width:100%;padding:7px 10px;border-radius:9px;border:1px solid #c4b5fd;font-size:12px;margin-bottom:6px;box-sizing:border-box;">' +
            '<textarea id="smyk1070TeachA" rows="2" placeholder="Recommended NO-DEMO answer with official helpline..." style="width:100%;padding:7px 10px;border-radius:9px;border:1px solid #c4b5fd;font-size:12px;margin-bottom:6px;box-sizing:border-box;"></textarea>' +
            '<button type="button" class="smyk1049-btn primary" onclick="window.submitV1070TeachAi()">Submit for Policy Lint &amp; Review</button>' +
            '<div id="smyk1070TeachOut" style="margin-top:8px;font-size:12px;"></div>' +
          '</div>' +
        '</div>';
      window.refreshV1070TeachQueue();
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
            '<button type="button" class="smyk1049-subtab-btn ' + (activeHelpSectionV1049 === 'SPOTLIGHTS_10' ? 'active' : '') + '" data-sec="SPOTLIGHTS_10" onclick="window.switchUnifiedHelpSectionV1049(\'SPOTLIGHTS_10\')">&#127916; 10 Live Spotlights</button>' +
            '<button type="button" class="smyk1049-subtab-btn ' + (activeHelpSectionV1049 === 'ONBOARDING_5DAY' ? 'active' : '') + '" data-sec="ONBOARDING_5DAY" onclick="window.switchUnifiedHelpSectionV1049(\'ONBOARDING_5DAY\')">&#127891; 5-Day Counselor Track</button>' +
            '<button type="button" class="smyk1049-subtab-btn ' + (activeHelpSectionV1049 === 'AI_TALK_LEARN_TEACH' ? 'active' : '') + '" data-sec="AI_TALK_LEARN_TEACH" onclick="window.switchUnifiedHelpSectionV1049(\'AI_TALK_LEARN_TEACH\')">&#129504; AI (Talk &middot; Learn &middot; Teach)</button>' +
            '<button type="button" class="smyk1049-subtab-btn ' + (activeHelpSectionV1049 === 'QUICK_AND_24DAY' ? 'active' : '') + '" data-sec="QUICK_AND_24DAY" onclick="window.switchUnifiedHelpSectionV1049(\'QUICK_AND_24DAY\')">&#128640; Quick-Start &amp; 24-Day</button>' +
            '<button type="button" class="smyk1049-subtab-btn ' + (activeHelpSectionV1049 === 'HOWTO_KB' ? 'active' : '') + '" data-sec="HOWTO_KB" onclick="window.switchUnifiedHelpSectionV1049(\'HOWTO_KB\')">&#128214; How-To (' + esc(d.knowledgeBaseVisibleTopicsCount) + ')</button>' +
            '<button type="button" class="smyk1049-subtab-btn ' + (activeHelpSectionV1049 === 'ASK_BUDDY' ? 'active' : '') + '" data-sec="ASK_BUDDY" onclick="window.switchUnifiedHelpSectionV1049(\'ASK_BUDDY\')">&#129302; Ask Buddy</button>' +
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

  window.complete5DayOnboardingStepV1070 = function (dayNo) {
    fetch('/api/v1070/help/onboarding-5day/complete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: getViewerEmail(), day: dayNo, score: 100 })
    }).then(function (r) { return r.json(); }).then(function () { renderHelpSectionV1049(); });
  };

  window.runV1070AiTalk = function (presetQ) {
    var inp = document.getElementById('smyk1070AiTalkInput');
    var q = presetQ || (inp && inp.value) || '';
    if (inp && presetQ) inp.value = presetQ;
    if (!q.trim()) return;
    fetch('/api/v1070/ai/talk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: getViewerEmail(), question: q })
    }).then(function (r) { return r.json(); }).then(function (d) {
      var out = document.getElementById('smyk1070AiTalkOut');
      if (!out || !d) return;
      var clarifyHtml = (d.needsClarification && Array.isArray(d.clarifyingQuestions))
        ? '<div style="margin-top:6px;"><strong>Clarifying Questions:</strong><ul style="margin:4px 0 0 16px;padding:0;">' +
            d.clarifyingQuestions.map(function (cq) { return '<li>' + esc(cq) + '</li>'; }).join('') + '</ul></div>'
        : '';
      var linkHtml = d.deepLink && d.deepLink.tab
        ? '<div style="margin-top:8px;"><button type="button" class="smyk1049-btn primary" onclick="var smykHb=document.getElementById(\'smyk1049ModalBackdrop\');if(smykHb)smykHb.style.display=\'none\';if(window.navV700)window.navV700(\'' + esc(d.deepLink.tab) + '\',' + (d.deepLink.subTab ? '\'' + esc(d.deepLink.subTab) + '\'' : 'undefined') + ')">→ ' + esc(d.deepLink.label || 'Open Module') + '</button></div>'
        : '';
      out.innerHTML = '<div style="background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:10px;"><div>' + esc(d.answer || '') + '</div>' + clarifyHtml + linkHtml + '</div>';
    });
  };

  window.runV1070RoleplayCoach = function () {
    var txt = (document.getElementById('smyk1070RoleplayInput') || {}).value || '';
    if (!txt.trim()) return;
    fetch('/api/v1070/ai/learn/roleplay', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: getViewerEmail(), scenario: 'DEMO_CLASS_DEMAND', counselorReply: txt })
    }).then(function (r) { return r.json(); }).then(function (d) {
      var out = document.getElementById('smyk1070RoleplayOut');
      if (!out || !d || !d.scores) return;
      out.innerHTML =
        '<div style="background:#fff;border:1px solid #fcd34d;border-radius:10px;padding:9px;">' +
          '<strong>Score: ' + esc(d.scores.overallScore) + '/100 ' + (d.passed ? '✅ PASSED' : '⚠️ PRACTICE MORE') + '</strong>' +
          '<div style="font-size:11px;color:#475569;margin:4px 0;">NO-DEMO: ' + esc(d.scores.noDemoScore) + ' • Qual-Before-Fees: ' + esc(d.scores.qualificationBeforeFeesScore) + ' • 0% EMI: ' + esc(d.scores.zeroPctEmiScore) + '</div>' +
          '<ul style="margin:4px 0 6px 16px;padding:0;font-size:11.5px;">' + (d.coachFeedback || []).map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' +
        '</div>';
    });
  };

  window.refreshV1070TeachQueue = function () {
    fetch('/api/v1070/ai/teach/queue?email=' + encodeURIComponent(getViewerEmail()))
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var out = document.getElementById('smyk1070TeachOut');
        if (!out || !d || !Array.isArray(d.items)) return;
        out.innerHTML = '<div style="font-size:11px;font-weight:800;color:#5b21b6;margin-bottom:4px;">Queue: ' + esc(d.pendingCount) + ' Pending • ' + esc(d.approvedCount) + ' Approved</div>' +
          d.items.slice(0, 4).map(function (it) {
            var actions = (d.canApprove && it.status === 'PENDING_APPROVAL')
              ? ' <button type="button" class="smyk1049-btn primary" style="padding:2px 7px;font-size:10.5px;" onclick="window.reviewV1070TeachAi(\'' + esc(it.id) + '\',\'APPROVED\')">Approve</button>' +
                ' <button type="button" class="smyk1049-btn" style="padding:2px 7px;font-size:10.5px;" onclick="window.reviewV1070TeachAi(\'' + esc(it.id) + '\',\'REJECTED\')">Reject</button>'
              : '';
            return '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:6px 8px;margin-bottom:4px;font-size:11px;"><strong>[' + esc(it.status) + ']</strong> ' + esc(it.question) + actions + '</div>';
          }).join('');
      });
  };

  window.submitV1070TeachAi = function () {
    var q = (document.getElementById('smyk1070TeachQ') || {}).value || '';
    var a = (document.getElementById('smyk1070TeachA') || {}).value || '';
    fetch('/api/v1070/ai/teach/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: getViewerEmail(), question: q, answer: a })
    }).then(function (r) { return r.json(); }).then(function (d) {
      var out = document.getElementById('smyk1070TeachOut');
      if (!d || !d.ok) {
        if (out) out.innerHTML = '<div style="color:#dc2626;font-weight:800;">⛔ ' + esc((d && d.error) || 'Blocked by Policy Lint') + '</div>';
        return;
      }
      if (document.getElementById('smyk1070TeachQ')) document.getElementById('smyk1070TeachQ').value = '';
      if (document.getElementById('smyk1070TeachA')) document.getElementById('smyk1070TeachA').value = '';
      window.refreshV1070TeachQueue();
    });
  };

  window.reviewV1070TeachAi = function (id, decision) {
    fetch('/api/v1070/ai/teach/review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: getViewerEmail(), teachId: id, decision: decision })
    }).then(function () { window.refreshV1070TeachQueue(); });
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
  // v10.5.5 MOBILE-FIRST 10777 WHATSAPP CHAT INBOX UI + STRICT RBAC
  // ==========================================================================
  var __v10777State = {
    threads: [],
    activeThreadId: '',
    activeThread: null,
    renderedMsgIds: {},
    unreadTotal: 0,
    page: 1,
    totalPages: 1,
    total: 0,
    q: '',
    branch: 'ALL',
    unreadOnly: false,
    availableBranches: [],
    assignableOwners: [],
    quickTemplates: [],
    rbac: null,
    mobileView: 'list',
    pollTimer: null,
    isSending: false,
    templatesOpen: false
  };

  function getActiveViewerObjV10777(optViewer) {
    if (optViewer && typeof optViewer === 'object') return optViewer;
    try {
      var b = (window.STATE && window.STATE.bootstrap) || window.__SAMYAK_BOOT_V700__ || window.BOOT_DATA || {};
      return (b && b.viewer && typeof b.viewer === 'object') ? b.viewer : {};
    } catch (_e) {
      return {};
    }
  }

  var FRANCHISE_TEAM_CORE_5_EMAILS_UI = {
    'rathoredev136@gmail.com': 1,
    'dev@samyakinfotech.com': 1,
    'partner@samyakinfotech.com': 1,
    'kanishkakanwar1122@gmail.com': 1,
    'komal@samyakinfotech.com': 1,
    'komalkumawat96728@gmail.com': 1,
    'karansin6563@gmail.com': 1,
    'karan@samyakinfotech.com': 1,
    'speedwapen@gmail.com': 1,
    'gautamjain.prince@gmail.com': 1,
    'gautamjain.samyak@gmail.com': 1,
    'gautam@samyakinfotech.com': 1,
    'shilpagoyal511@gmail.com': 1,
    'shilpagoyal.samyak@gmail.com': 1,
    'goyalshilpa859@gmail.com': 1,
    'shilpa@samyakinfotech.com': 1
  };

  window.isFranchiseTeamMemberUi = function (optViewer) {
    var v = getActiveViewerObjV10777(optViewer);
    var em = String((v && v.email) || getViewerEmail() || '').trim().toLowerCase();
    if (!em || v.isEffectiveCmd || v.isCmd || v.isPartner) return false;
    if (FRANCHISE_TEAM_CORE_5_EMAILS_UI[em]) return true;
    if (v.isFranchiseTeamMember || v.isFranchiseTeam) return true;
    var rLow = ((Array.isArray(v.rolesArray) ? v.rolesArray.join(' ') : '') + ' ' + String(v.effectiveRole || v.role || '')).toLowerCase();
    return /\bfranchise[\s_-]*(team|bdm|head|desk|sales)\b/.test(rLow);
  };

  /**
   * v12.1.26 Strict Frontend RBAC Gate (mirrors server classifyV10777ChatRbac):
   * - 100% B2B Franchise-Only: ONLY CMD, Dev, Komal, Karan, Gautam, Shilpa (+ Franchise Team role)!
   * - ALL Non-Franchise Roles (Counselors, Branch Managers, Sub-Admins, Faculty, HR, Accounts, Partners) -> FALSE (hidden completely!)
   */
  window.isV10777ChatPermittedUi = function (optViewer) {
    var v = getActiveViewerObjV10777(optViewer);
    var em = String((v && v.email) || getViewerEmail() || '').trim().toLowerCase();
    if (!em || v.isPartner) return false;
    if (v.isEffectiveCmd || v.isCmd || em === 'mmittal2000@gmail.com' || em === 'manish.mittal@samyakinfotech.com' || em === 'cmd@samyakinfotech.com') return true;
    return Boolean(window.isFranchiseTeamMemberUi(v));
  };

  function isWa10777AuthorizedViewerV1050() {
    return window.isV10777ChatPermittedUi();
  }

  function injectV10777StylesOnce() {
    if (document.getElementById('smyk10777Style')) return;
    var st = document.createElement('style');
    st.id = 'smyk10777Style';
    st.textContent = [
      '#smyk10777Backdrop{position:fixed;inset:0;z-index:9996;background:rgba(15,23,42,0.62);backdrop-filter:blur(4px);display:none;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;overflow:hidden;}',
      '#smyk10777Backdrop *,#smyk10777Backdrop *::before,#smyk10777Backdrop *::after{box-sizing:border-box;}',
      '.smyk10777-modal{width:min(1220px,96vw);max-width:100%;height:min(86vh,800px);max-height:100%;background:#ffffff;border-radius:16px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 64px rgba(15,23,42,0.34);font-family:inherit;}',
      '.smyk10777-topbar{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 16px;background:linear-gradient(135deg,#075e54 0%,#0f766e 100%);color:#ffffff;flex-shrink:0;}',
      '.smyk10777-topbar-title{min-width:0;overflow:hidden;}',
      '.smyk10777-topbar-title strong{display:block;font-size:15px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '.smyk10777-topbar-sub{font-size:11.5px;opacity:0.9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;}',
      '.smyk10777-close-btn{min-width:44px;min-height:44px;padding:0 14px;border-radius:10px;border:1px solid rgba(255,255,255,0.28);background:rgba(255,255,255,0.16);color:#ffffff;font-weight:800;font-size:13px;cursor:pointer;flex-shrink:0;}',
      '.smyk10777-close-btn:hover{background:rgba(255,255,255,0.28);}',
      '.smyk10777-shell{display:grid;grid-template-columns:340px minmax(0,1fr);flex:1;min-height:0;overflow:hidden;background:#f8fafc;}',
      '.smyk10777-list-pane{display:flex;flex-direction:column;min-height:0;min-width:0;border-right:1px solid #e2e8f0;background:#ffffff;}',
      '.smyk10777-filters{padding:10px;border-bottom:1px solid #e2e8f0;background:#f8fafc;display:flex;flex-direction:column;gap:8px;flex-shrink:0;}',
      '.smyk10777-filter-row{display:flex;gap:6px;align-items:center;min-width:0;}',
      '.smyk10777-input,.smyk10777-select{width:100%;min-width:0;min-height:40px;padding:8px 10px;border:1px solid #cbd5e1;border-radius:10px;font-size:13px;background:#ffffff;color:#0f172a;outline:none;}',
      '.smyk10777-input:focus,.smyk10777-select:focus{border-color:#0f766e;box-shadow:0 0 0 2px rgba(15,118,110,0.14);}',
      '.smyk10777-unread-btn{min-height:40px;padding:0 11px;border-radius:10px;border:1px solid #cbd5e1;background:#ffffff;color:#334155;font-size:12px;font-weight:800;cursor:pointer;white-space:nowrap;flex-shrink:0;}',
      '.smyk10777-unread-btn.active{background:#0f766e;color:#ffffff;border-color:#0f766e;}',
      '.smyk10777-thread-list{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;}',
      '.smyk10777-thread-row{padding:11px 12px;border-bottom:1px solid #f1f5f9;cursor:pointer;display:flex;flex-direction:column;gap:4px;min-height:66px;transition:background 0.12s ease;}',
      '.smyk10777-thread-row:hover{background:#f0fdfa;}',
      '.smyk10777-thread-row.active{background:#ecfdf5;border-left:4px solid #0f766e;padding-left:8px;}',
      '.smyk10777-row-head{display:flex;justify-content:space-between;align-items:center;gap:6px;min-width:0;}',
      '.smyk10777-row-name{font-size:13.5px;font-weight:800;color:#0f172a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;}',
      '.smyk10777-unread-badge{background:#16a34a;color:#ffffff;font-size:11px;font-weight:900;min-width:22px;height:22px;padding:0 6px;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;}',
      '.smyk10777-row-meta{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:11px;color:#475569;}',
      '.smyk10777-chip{display:inline-flex;align-items:center;padding:2px 6px;border-radius:6px;font-size:10.5px;font-weight:800;background:#eff6ff;color:#1d4ed8;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.smyk10777-chip.lead{background:#fef3c7;color:#92400e;}',
      '.smyk10777-chip.branch{background:#f1f5f9;color:#334155;}',
      '.smyk10777-row-preview{font-size:12px;color:#64748b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '.smyk10777-pager{display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border-top:1px solid #e2e8f0;background:#f8fafc;font-size:11.5px;color:#475569;flex-shrink:0;gap:6px;}',
      '.smyk10777-pager button{min-height:36px;padding:4px 10px;border-radius:8px;border:1px solid #cbd5e1;background:#ffffff;font-weight:700;cursor:pointer;}',
      '.smyk10777-pager button:disabled{opacity:0.45;cursor:not-allowed;}',
      '.smyk10777-chat-pane{display:flex;flex-direction:column;min-height:0;min-width:0;background:#efeae2;position:relative;}',
      '.smyk10777-chat-hdr{position:sticky;top:0;z-index:4;background:#ffffff;border-bottom:1px solid #e2e8f0;padding:10px 14px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;flex-shrink:0;}',
      '.smyk10777-chat-hdr-left{display:flex;align-items:center;gap:8px;min-width:0;flex:1;}',
      '.smyk10777-back-btn{display:none;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 12px;border-radius:10px;border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a;font-weight:800;font-size:13px;cursor:pointer;flex-shrink:0;}',
      '.smyk10777-chat-contact{min-width:0;overflow:hidden;}',
      '.smyk10777-chat-contact strong{display:block;font-size:14px;font-weight:900;color:#0f172a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '.smyk10777-chat-contact-sub{font-size:11.5px;color:#475569;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '.smyk10777-chat-actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap;}',
      '.smyk10777-btn-360{min-height:38px;padding:6px 11px;border-radius:9px;border:none;background:#0284c7;color:#ffffff;font-weight:800;font-size:12px;cursor:pointer;white-space:nowrap;}',
      '.smyk10777-btn-360:hover{background:#0369a1;}',
      '.smyk10777-assign-sel{min-height:38px;max-width:190px;padding:6px 8px;border-radius:9px;border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a;font-size:12px;font-weight:700;}',
      '.smyk10777-timeline{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:14px;display:flex;flex-direction:column;gap:8px;}',
      '.smyk10777-bubble{max-width:82%;padding:9px 12px;border-radius:12px;font-size:13px;line-height:1.42;color:#0f172a;word-wrap:break-word;overflow-wrap:anywhere;box-shadow:0 1px 2px rgba(15,23,42,0.08);}',
      '.smyk10777-bubble.inbound{align-self:flex-start;background:#ffffff;border-top-left-radius:4px;}',
      '.smyk10777-bubble.outbound{align-self:flex-end;background:#d9fdd3;border-top-right-radius:4px;}',
      '.smyk10777-bubble.system{align-self:center;background:#e2e8f0;color:#334155;font-size:11.5px;max-width:92%;text-align:center;}',
      '.smyk10777-bubble-sender{font-size:10.8px;font-weight:800;color:#0f766e;margin-bottom:3px;}',
      '.smyk10777-bubble-meta{font-size:10.5px;color:#475569;text-align:right;margin-top:4px;display:flex;justify-content:flex-end;align-items:center;gap:4px;}',
      '.smyk10777-tick-read{color:#0284c7;font-weight:900;}',
      '.smyk10777-alert{display:none;padding:8px 14px;font-size:12px;font-weight:800;flex-shrink:0;}',
      '.smyk10777-alert.error{display:block;background:#fef2f2;color:#b91c1c;border-top:1px solid #fecaca;}',
      '.smyk10777-alert.info{display:block;background:#ecfdf5;color:#047857;border-top:1px solid #a7f3d0;}',
      '.smyk10777-tpl-bar{display:none;padding:8px 12px;background:#f8fafc;border-top:1px solid #e2e8f0;gap:6px;flex-wrap:wrap;max-height:140px;overflow-y:auto;flex-shrink:0;}',
      '.smyk10777-tpl-bar.open{display:flex;}',
      '.smyk10777-tpl-chip{min-height:36px;padding:6px 10px;border-radius:9px;border:1px solid #99f6e4;background:#f0fdfa;color:#0f766e;font-size:11.5px;font-weight:800;cursor:pointer;text-align:left;}',
      '.smyk10777-tpl-chip:hover{background:#ccfbf1;}',
      '.smyk10777-composer{position:sticky;bottom:0;z-index:4;padding:10px 12px;background:#f0f2f5;border-top:1px solid #cbd5e1;display:flex;align-items:center;gap:8px;flex-shrink:0;}',
      '.smyk10777-tpl-toggle{min-width:44px;min-height:44px;padding:0 10px;border-radius:12px;border:1px solid #cbd5e1;background:#ffffff;color:#0f766e;font-weight:800;font-size:13px;cursor:pointer;flex-shrink:0;}',
      '.smyk10777-reply-inp{flex:1;min-width:0;min-height:44px;padding:10px 14px;border-radius:22px;border:1px solid #cbd5e1;background:#ffffff;font-size:13.5px;color:#0f172a;outline:none;}',
      '.smyk10777-reply-inp:focus{border-color:#0f766e;}',
      '.smyk10777-send-btn{min-width:44px;min-height:44px;padding:0 16px;border-radius:22px;border:none;background:#16a34a;color:#ffffff;font-weight:900;font-size:13px;cursor:pointer;flex-shrink:0;}',
      '.smyk10777-send-btn:disabled{opacity:0.55;cursor:not-allowed;}',
      '.smyk10777-empty{padding:28px 18px;text-align:center;color:#475569;font-size:13px;font-weight:700;margin:auto;}',
      '.smyk10777-nav-badge{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;padding:0 5px;margin-left:5px;border-radius:999px;background:#ef4444;color:#ffffff;font-size:10.5px;font-weight:900;}',
      '.smyk1145-ch-bar{display:flex;align-items:center;gap:6px;padding:7px 12px;background:#F4F2EE;border-bottom:1px solid #E2DFD9;overflow-x:auto;scrollbar-width:none;flex-shrink:0;max-width:100%;}',
      '.smyk1145-ch-tab{min-height:36px;padding:4px 11px;border-radius:999px;border:1px solid #D4D0C8;background:#FCFBF9;color:#18181B;font-size:11.8px;font-weight:800;cursor:pointer;white-space:nowrap;flex-shrink:0;display:inline-flex;align-items:center;gap:5px;}',
      '.smyk1145-ch-tab.active{background:#25D366;color:#ffffff;border-color:#1FA855;}',
      '@media (max-width: 768px){',
        '#smyk10777Backdrop{padding:0 !important;align-items:stretch !important;justify-content:stretch !important;overflow:hidden !important;max-width:100vw !important;}',
        '.smyk10777-modal{width:100vw !important;max-width:100vw !important;height:100dvh !important;max-height:100dvh !important;border-radius:0 !important;overflow:hidden !important;}',
        '.smyk1145-ch-tab{min-height:44px !important;}',
        '.smyk10777-composer{position:sticky !important;bottom:0 !important;padding:8px 10px max(10px,env(safe-area-inset-bottom)) !important;max-width:100vw !important;}',
        '.smyk10777-reply-inp,.smyk10777-send-btn,.smyk10777-tpl-toggle{min-height:44px !important;}',
      '}',
      '@media (max-width: 1023px){',
        '#smyk10777Backdrop{padding:0;align-items:stretch;justify-content:stretch;}',
        '.smyk10777-modal{width:100vw;max-width:100vw;height:100dvh;max-height:100dvh;border-radius:0;}',
        '.smyk10777-shell{display:flex;flex-direction:column;width:100%;max-width:100%;overflow-x:hidden;}',
        '.smyk10777-shell[data-mobile-view="list"] .smyk10777-list-pane{display:flex;flex:1;width:100%;border-right:none;}',
        '.smyk10777-shell[data-mobile-view="list"] .smyk10777-chat-pane{display:none;}',
        '.smyk10777-shell[data-mobile-view="chat"] .smyk10777-list-pane{display:none;}',
        '.smyk10777-shell[data-mobile-view="chat"] .smyk10777-chat-pane{display:flex;flex:1;width:100%;}',
        '.smyk10777-back-btn{display:inline-flex;}',
        '.smyk10777-input,.smyk10777-select,.smyk10777-unread-btn,.smyk10777-btn-360,.smyk10777-assign-sel,.smyk10777-tpl-chip,.smyk10777-pager button{min-height:44px;}',
        '.smyk10777-assign-sel{max-width:100%;flex:1;}',
        '.smyk10777-chat-actions{width:100%;}',
        '.smyk10777-bubble{max-width:90%;}',
        '.smyk10777-composer{padding:8px 10px max(10px,env(safe-area-inset-bottom));}',
      '}'
    ].join('');
    document.head.appendChild(st);
  }

  function showV10777Alert(msg, kind) {
    var el = document.getElementById('smyk10777Alert');
    if (!el) return;
    if (!msg) {
      el.className = 'smyk10777-alert';
      el.textContent = '';
      return;
    }
    el.className = 'smyk10777-alert ' + (kind === 'error' ? 'error' : 'info');
    el.textContent = msg;
    if (kind !== 'error') {
      setTimeout(function () {
        if (el.textContent === msg) { el.className = 'smyk10777-alert'; el.textContent = ''; }
      }, 3600);
    }
  }

  function ensureV10777ModalDom() {
    injectV10777StylesOnce();
    var bd = document.getElementById('smyk10777Backdrop');
    if (bd) return bd;
    bd = document.createElement('div');
    bd.id = 'smyk10777Backdrop';
    bd.setAttribute('role', 'dialog');
    bd.setAttribute('aria-modal', 'true');
    bd.setAttribute('aria-label', '10777 WhatsApp Chat Inbox');
    var waSvg1145 = '<svg class="smyk1145-wa-svg" viewBox="0 0 32 32" width="18" height="18" aria-hidden="true"><path fill="#25D366" d="M16 2.5C8.55 2.5 2.5 8.46 2.5 15.8c0 2.58.75 5.08 2.16 7.22L3 29.5l6.7-1.74A13.62 13.62 0 0 0 16 29.1c7.45 0 13.5-5.96 13.5-13.3C29.5 8.46 23.45 2.5 16 2.5z"/><path fill="#ffffff" d="M22.42 19.35c-.31-.16-1.85-.91-2.14-1.01-.29-.11-.5-.16-.71.16-.21.31-.81 1.01-.99 1.22-.18.21-.37.24-.68.08-.31-.16-1.32-.48-2.51-1.54-.93-.82-1.56-1.84-1.74-2.15-.18-.31-.02-.48.14-.64.14-.14.31-.37.47-.55.16-.18.21-.31.31-.52.1-.21.05-.39-.03-.55-.08-.16-.71-1.71-.97-2.34-.26-.62-.52-.54-.71-.55h-.6c-.21 0-.55.08-.84.39-.29.31-1.1 1.07-1.1 2.61s1.13 3.03 1.29 3.24c.16.21 2.22 3.39 5.38 4.75.75.32 1.34.52 1.8.66.76.24 1.44.21 1.99.13.61-.09 1.85-.76 2.11-1.49.26-.73.26-1.36.18-1.49-.08-.13-.29-.21-.6-.37z"/></svg>';
    bd.innerHTML =
      '<div class="smyk10777-modal">' +
        '<div class="smyk10777-topbar">' +
          '<div class="smyk10777-topbar-title">' +
            '<strong style="display:flex;align-items:center;gap:7px;">' + waSvg1145 + '<span>Samyak 10777 Franchise WhatsApp Hub (+91 74138 10777)</span></strong>' +
            '<div id="smyk10777ScopeSub" class="smyk10777-topbar-sub">Franchise conversations on +91 74138 10777</div>' +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:8px;">' +
            '<button id="smyk10777CommsCfgBtn" type="button" class="smyk10777-close-btn" style="display:none;background:rgba(255,255,255,0.22);" onclick="window.openFranchiseCommsConfiguratorV12126()">&#9881;&#65039; Configure Franchise Comms</button>' +
            '<button type="button" class="smyk10777-close-btn" onclick="window.close10777ChatInboxV10777()">&#10005; Close</button>' +
          '</div>' +
        '</div>' +
        '<div id="smyk10777Shell" class="smyk10777-shell" data-mobile-view="list">' +
          '<aside class="smyk10777-list-pane" aria-label="10777 Franchise Thread List">' +
            '<div class="smyk10777-filters">' +
              '<input id="smyk10777SearchInp" class="smyk10777-input" type="search" autocomplete="off" name="smyk_franchise_chat_search_q" placeholder="Search investor name, mobile, Lead ID, city..." />' +
              '<div class="smyk10777-filter-row">' +
                '<button id="smyk10777UnreadBtn" type="button" class="smyk10777-unread-btn" style="flex:1;">Unread Only</button>' +
                '<button id="smyk10777KitQuickBtn" type="button" class="smyk10777-unread-btn" onclick="window.toggle10777KitBarV12126()" title="1-Click Official Franchise Kit">&#128230; Franchise Kit</button>' +
              '</div>' +
            '</div>' +
            '<div id="smyk10777ThreadList" class="smyk10777-thread-list"><div class="smyk10777-empty">Loading 10777 Franchise threads...</div></div>' +
            '<div id="smyk10777Pager" class="smyk10777-pager"></div>' +
          '</aside>' +
          '<section class="smyk10777-chat-pane" aria-label="Active 10777 Franchise Conversation">' +
            '<div id="smyk10777ChatHdr" class="smyk10777-chat-hdr">' +
              '<div class="smyk10777-chat-hdr-left">' +
                '<button type="button" class="smyk10777-back-btn" onclick="window.set10777MobileViewV10777(\'list\')">&#8592; Back</button>' +
                '<div class="smyk10777-chat-contact">' +
                  '<strong id="smyk10777ContactTitle" style="cursor:pointer;" title="Double-click to open Lead details">Select a Franchise conversation</strong>' +
                  '<div id="smyk10777ContactSub" class="smyk10777-chat-contact-sub">Double-click investor name to open full Lead Timeline &amp; 360&deg;</div>' +
                '</div>' +
              '</div>' +
              '<div id="smyk10777ChatActions" class="smyk10777-chat-actions"></div>' +
            '</div>' +
            '<div id="smyk10777Timeline" class="smyk10777-timeline"><div class="smyk10777-empty">Select a Franchise thread from the left list to view messages and reply.</div></div>' +
            '<div id="smyk10777Alert" class="smyk10777-alert"></div>' +
            '<div id="smyk10777ReplyQuoteBar" style="display:none;padding:6px 12px;background:#ecfdf5;border-top:1px solid #a7f3d0;font-size:11.5px;color:#065f46;align-items:center;justify-content:space-between;gap:8px;"></div>' +
            '<div id="smyk10777AttachPreview" style="display:none;padding:6px 12px;background:#f0f9ff;border-top:1px solid #bae6fd;font-size:12px;color:#0c4a6e;align-items:center;justify-content:space-between;gap:8px;"></div>' +
            '<div id="smyk10777KitBar" class="smyk10777-tpl-bar"></div>' +
            '<div id="smyk10777EmojiBar" class="smyk10777-tpl-bar"></div>' +
            '<div id="smyk10777TplBar" class="smyk10777-tpl-bar"></div>' +
            '<form id="smyk10777ComposerForm" class="smyk10777-composer" autocomplete="off">' +
              '<input id="smyk10777FileInp" type="file" accept="image/jpeg,image/png,image/webp,application/pdf,.docx,.xlsx,.csv,.txt,video/mp4,audio/*" style="display:none;" />' +
              '<button id="smyk10777AttachBtn" type="button" class="smyk10777-tpl-toggle" title="Attach Photo, PDF/Doc, Video or Audio">&#128206;</button>' +
              '<button id="smyk10777EmojiBtn" type="button" class="smyk10777-tpl-toggle" title="Emoji Picker">&#128522;</button>' +
              '<button id="smyk10777TplToggleBtn" type="button" class="smyk10777-tpl-toggle" title="Franchise Templates & Kit">&#9889;</button>' +
              '<button id="smyk10777VoiceNoteBtn" type="button" class="smyk10777-tpl-toggle" title="Record Voice Note">&#127908;</button>' +
              '<textarea id="smyk10777ReplyInp" class="smyk10777-reply-inp" rows="1" style="resize:none;line-height:1.35;" placeholder="Type a reply… (Enter to send)"></textarea>' +
              '<button id="smyk10777SendBtn" type="submit" class="smyk10777-send-btn">Send &#10148;</button>' +
            '</form>' +
          '</section>' +
        '</div>' +
      '</div>';

    bd.addEventListener('click', function (ev) {
      if (ev.target === bd) window.close10777ChatInboxV10777();
    });
    document.body.appendChild(bd);

    // Double-click Header Contact Name -> Close Chat & Open Franchise Lead 360°!
    var hdrTitle = document.getElementById('smyk10777ContactTitle');
    if (hdrTitle) {
      hdrTitle.addEventListener('dblclick', function () {
        var t = __v10777State.activeThread;
        if (t) window.openFranchiseLead360From10777V12126(t.matchedLeadId || '', t.mobile10 || '');
      });
    }

    var searchDebounce = null;
    var sInp = document.getElementById('smyk10777SearchInp');
    if (sInp) {
      sInp.addEventListener('input', function () {
        clearTimeout(searchDebounce);
        searchDebounce = setTimeout(function () {
          __v10777State.q = String(sInp.value || '').trim();
          __v10777State.page = 1;
          loadV10777Threads(false);
        }, 160);
      });
    }
    var unBtn = document.getElementById('smyk10777UnreadBtn');
    if (unBtn) {
      unBtn.addEventListener('click', function () {
        __v10777State.unreadOnly = !__v10777State.unreadOnly;
        unBtn.className = 'smyk10777-unread-btn' + (__v10777State.unreadOnly ? ' active' : '');
        __v10777State.page = 1;
        loadV10777Threads(false);
      });
    }
    var tplToggle = document.getElementById('smyk10777TplToggleBtn');
    if (tplToggle) {
      tplToggle.addEventListener('click', function () {
        __v10777State.templatesOpen = !__v10777State.templatesOpen;
        var bar = document.getElementById('smyk10777TplBar');
        if (bar) bar.className = 'smyk10777-tpl-bar' + (__v10777State.templatesOpen ? ' open' : '');
      });
    }
    var emojiBtn = document.getElementById('smyk10777EmojiBtn');
    if (emojiBtn) {
      emojiBtn.addEventListener('click', function () { window.toggle10777EmojiBarV12126(); });
    }
    var attachBtn = document.getElementById('smyk10777AttachBtn');
    var fileInp = document.getElementById('smyk10777FileInp');
    if (attachBtn && fileInp) {
      attachBtn.addEventListener('click', function () { fileInp.click(); });
      fileInp.addEventListener('change', function () {
        if (fileInp.files && fileInp.files[0]) window.handle10777FileSelectedV12126(fileInp.files[0]);
        fileInp.value = '';
      });
    }
    var voiceBtn = document.getElementById('smyk10777VoiceNoteBtn');
    if (voiceBtn) {
      voiceBtn.addEventListener('click', function () { window.toggle10777VoiceNoteV12126(); });
    }
    // Drag-drop & Cmd/Ctrl+V paste image attachment directly in composer/timeline
    var chatPane = bd.querySelector('.smyk10777-chat-pane');
    if (chatPane) {
      chatPane.addEventListener('dragover', function (e) { e.preventDefault(); });
      chatPane.addEventListener('drop', function (e) {
        e.preventDefault();
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
          window.handle10777FileSelectedV12126(e.dataTransfer.files[0]);
        }
      });
    }
    var replyInp = document.getElementById('smyk10777ReplyInp');
    if (replyInp) {
      replyInp.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' && !ev.shiftKey) {
          ev.preventDefault();
          window.send10777ReplyV10777();
        }
      });
      replyInp.addEventListener('paste', function (ev) {
        var items = (ev.clipboardData && ev.clipboardData.items) || [];
        for (var i = 0; i < items.length; i++) {
          if (items[i] && items[i].type && items[i].type.indexOf('image/') === 0) {
            var f = items[i].getAsFile();
            if (f) { ev.preventDefault(); window.handle10777FileSelectedV12126(f); break; }
          }
        }
      });
    }
    var form = document.getElementById('smyk10777ComposerForm');
    if (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        window.send10777ReplyV10777();
      });
    }
    var listEl = document.getElementById('smyk10777ThreadList');
    if (listEl) {
      listEl.addEventListener('click', function (ev) {
        var row = ev.target && ev.target.closest ? ev.target.closest('[data-thread-id]') : null;
        if (!row) return;
        var tid = row.getAttribute('data-thread-id');
        if (tid) window.select10777ThreadV10777(tid, true);
      });
    }
    return bd;
  }

  window.set10777MobileViewV10777 = function (view) {
    __v10777State.mobileView = view === 'chat' ? 'chat' : 'list';
    var shell = document.getElementById('smyk10777Shell');
    if (shell) shell.setAttribute('data-mobile-view', __v10777State.mobileView);
  };

  window.close10777ChatInboxV10777 = function () {
    var bd = document.getElementById('smyk10777Backdrop');
    if (bd) bd.style.display = 'none';
    if (__v10777State.pollTimer) {
      clearInterval(__v10777State.pollTimer);
      __v10777State.pollTimer = null;
    }
    if (__v10777State.sseSource) {
      try { __v10777State.sseSource.close(); } catch (_eSse) {}
      __v10777State.sseSource = null;
    }
  };

  function updateV10777NavUnreadBadge(count) {
    var btn = document.getElementById('smyk10777TopNavBtn') || document.getElementById('smyk1050Wa10777Btn');
    if (!btn) return;
    var n = Number(count || 0);
    var badge = btn.querySelector('.smyk10777-nav-badge');
    if (n > 0) {
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'smyk10777-nav-badge';
        btn.appendChild(badge);
      }
      if (badge.textContent !== String(n)) badge.textContent = String(n);
    } else if (badge) {
      badge.remove();
    }
  }

  function renderV10777BranchSelect() {
    // v12.1.26: Branch filter dropdown permanently removed from 10777 (100% B2B Franchise-only Hub)
  }

  function renderV10777TemplatesBar() {
    var bar = document.getElementById('smyk10777TplBar');
    if (!bar) return;
    var tpls = __v10777State.quickTemplates || [];
    if (bar.getAttribute('data-count') === String(tpls.length) && tpls.length > 0) return;
    bar.setAttribute('data-count', String(tpls.length));
    bar.innerHTML = '';
    tpls.forEach(function (tpl) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'smyk10777-tpl-chip';
      b.title = tpl.text;
      b.textContent = '⚡ ' + tpl.label;
      b.onclick = function () { window.send10777ReplyV10777(tpl.id, tpl.text); };
      bar.appendChild(b);
    });
  }

  function renderV10777ThreadList() {
    var listEl = document.getElementById('smyk10777ThreadList');
    if (!listEl) return;
    var rows = __v10777State.threads || [];
    if (!rows.length) {
      listEl.innerHTML = '<div class="smyk10777-empty">No 10777 WhatsApp conversations matched your filters.</div>';
    } else {
      var html = rows.map(function (t) {
        var isAct = t.threadId === __v10777State.activeThreadId;
        var entityBadge = t.matchedStudentId
          ? '<span class="smyk10777-chip">&#127891; ' + esc(t.matchedStudentId) + '</span>'
          : (t.matchedLeadId ? '<span class="smyk10777-chip lead">&#127919; ' + esc(t.matchedLeadId) + '</span>' : '');
        return '<div class="smyk10777-thread-row' + (isAct ? ' active' : '') + '" data-thread-id="' + esc(t.threadId) + '">' +
          '<div class="smyk10777-row-head">' +
            '<span class="smyk10777-row-name">' + esc(t.contactName) + '</span>' +
            (Number(t.unreadCount || 0) > 0
              ? '<span class="smyk10777-unread-badge">' + esc(t.unreadCount) + '</span>'
              : '<span style="font-size:10.5px;color:#64748b;font-weight:700;flex-shrink:0;">' + esc(String(t.lastUpdatedAtIst || '').slice(11, 16)) + '</span>') +
          '</div>' +
          '<div class="smyk10777-row-meta">' +
            '<span class="smyk10777-chip branch">' + esc(t.branch) + '</span>' +
            entityBadge +
          '</div>' +
          '<div class="smyk10777-row-preview">' + esc(t.lastMessagePreview || ('+91 ' + t.mobile10)) + '</div>' +
        '</div>';
      }).join('');
      if (listEl.getAttribute('data-render-sig') !== html) {
        listEl.setAttribute('data-render-sig', html);
        listEl.innerHTML = html;
      }
    }

    var pager = document.getElementById('smyk10777Pager');
    if (pager) {
      pager.innerHTML =
        '<span>' + esc(__v10777State.total) + ' threads &middot; Pg ' + esc(__v10777State.page) + '/' + esc(__v10777State.totalPages) + '</span>' +
        '<div style="display:flex;gap:6px;">' +
          '<button type="button" ' + (__v10777State.page <= 1 ? 'disabled' : '') + ' onclick="window.page10777ThreadsV10777(-1)">&#8592; Prev</button>' +
          '<button type="button" ' + (__v10777State.page >= __v10777State.totalPages ? 'disabled' : '') + ' onclick="window.page10777ThreadsV10777(1)">Next &#8594;</button>' +
        '</div>';
    }
  }

  function renderV10777ActiveHeader(thread) {
    var titleEl = document.getElementById('smyk10777ContactTitle');
    var subEl = document.getElementById('smyk10777ContactSub');
    var actEl = document.getElementById('smyk10777ChatActions');
    if (!titleEl || !subEl || !actEl) return;
    if (!thread) {
      titleEl.textContent = 'Select a Franchise conversation';
      subEl.textContent = 'Double-click investor name to open full Lead Timeline & 360°';
      actEl.innerHTML = '';
      return;
    }
    titleEl.textContent = thread.contactName + ' (+91 ' + thread.mobile10 + ')';
    titleEl.title = 'Double-click to open Lead details';
    subEl.textContent = (thread.branch || 'Franchise B2B') + (thread.matchedLeadId ? ' · Lead ' + thread.matchedLeadId : '') + ' · Double-click name for Lead 360°';

    actEl.innerHTML = '';
    var openLeadBtn = document.createElement('button');
    openLeadBtn.type = 'button';
    openLeadBtn.className = 'smyk10777-btn-360';
    openLeadBtn.textContent = '🎯 Lead 360°';
    openLeadBtn.title = 'Open Franchise Lead Timeline & 360° Drawer';
    openLeadBtn.onclick = function () { window.openFranchiseLead360From10777V12126(thread.matchedLeadId || '', thread.mobile10 || ''); };
    actEl.appendChild(openLeadBtn);

    if (__v10777State.rbac && __v10777State.rbac.canAssign) {
      var owners = __v10777State.assignableOwners || [];
      var sel = document.createElement('select');
      sel.className = 'smyk10777-assign-sel';
      sel.setAttribute('aria-label', 'Assign thread owner');
      var hasCur = false;
      owners.forEach(function (ow) {
        var opt = document.createElement('option');
        opt.value = ow.email + '||' + ow.name;
        opt.textContent = '👤 ' + ow.name;
        if ((ow.email && ow.email === String(thread.assignedOwnerEmail || '').toLowerCase()) || (!ow.email && ow.name === thread.assignedOwnerName)) {
          opt.selected = true;
          hasCur = true;
        }
        sel.appendChild(opt);
      });
      if (!hasCur && thread.assignedOwnerName) {
        var curOpt = document.createElement('option');
        curOpt.value = (thread.assignedOwnerEmail || '') + '||' + thread.assignedOwnerName;
        curOpt.textContent = '👤 ' + thread.assignedOwnerName;
        curOpt.selected = true;
        sel.insertBefore(curOpt, sel.firstChild);
      }
      sel.onchange = function () {
        var parts = String(sel.value || '').split('||');
        window.assign10777ThreadOwnerV10777(thread.threadId, parts[1] || '', parts[0] || '');
      };
      actEl.appendChild(sel);
    }
  }

  /**
   * Incremental DOM append: NEVER wipes #smyk10777Timeline when appending new messages or polling!
   * Preserves scroll position unless switching threads, sending a reply, or already near bottom.
   */
  function appendMessagesIncrementalV10777(messages, resetThread, forceScrollBottom) {
    var tl = document.getElementById('smyk10777Timeline');
    if (!tl) return;
    if (resetThread) {
      tl.innerHTML = '';
      __v10777State.renderedMsgIds = {};
    }
    var nearBottom = resetThread || forceScrollBottom || ((tl.scrollHeight - tl.scrollTop - tl.clientHeight) < 96);
    var appendedCount = 0;

    (messages || []).forEach(function (m) {
      var mid = String(m.msgId || ('M-' + m.atIst + '-' + (m.text || '').slice(0, 12)));
      if (__v10777State.renderedMsgIds[mid]) return;
      __v10777State.renderedMsgIds[mid] = true;
      appendedCount++;

      var dirCls = m.dir === 'INBOUND' ? 'inbound' : (m.dir === 'SYSTEM' ? 'system' : 'outbound');
      var div = document.createElement('div');
      div.className = 'smyk10777-bubble ' + dirCls;
      div.setAttribute('data-msg-id', mid);

      if (m.dir !== 'SYSTEM') {
        var senderDiv = document.createElement('div');
        senderDiv.className = 'smyk10777-bubble-sender';
        senderDiv.textContent = (m.sender || (m.dir === 'INBOUND' ? 'Contact' : 'Samyak Desk')) + (m.templateId ? ' · ' + m.templateId : '');
        div.appendChild(senderDiv);
      }

      if (m.replyToText) {
        var qDiv = document.createElement('div');
        qDiv.style.cssText = 'font-size:11px;padding:4px 8px;margin-bottom:4px;border-left:3px solid #0f766e;background:rgba(15,118,110,0.08);border-radius:6px;color:#334155;';
        qDiv.textContent = '↩ ' + String(m.replyToText).slice(0, 120);
        div.appendChild(qDiv);
      }

      var bodyDiv = document.createElement('div');
      bodyDiv.style.whiteSpace = 'pre-wrap';
      bodyDiv.textContent = m.text || '';
      div.appendChild(bodyDiv);

      var att = m.attachment || (m.attachmentUrl ? { url: m.attachmentUrl, name: 'Attachment', mediaType: 'document' } : null);
      if (att && att.url) {
        var attDiv = document.createElement('div');
        attDiv.style.marginTop = '6px';
        if (att.mediaType === 'image' || /^data:image\//i.test(att.url) || /\.(png|jpe?g|webp)$/i.test(att.url)) {
          var img = document.createElement('img');
          img.src = att.url;
          img.alt = att.name || 'Image';
          img.style.cssText = 'max-width:220px;max-height:160px;border-radius:10px;display:block;border:1px solid #cbd5e1;';
          attDiv.appendChild(img);
        } else if (att.mediaType === 'audio' || /^data:audio\//i.test(att.url)) {
          var aud = document.createElement('audio');
          aud.controls = true;
          aud.src = att.url;
          aud.style.maxWidth = '240px';
          attDiv.appendChild(aud);
        } else if (att.mediaType === 'video' || /^data:video\//i.test(att.url)) {
          var vid = document.createElement('video');
          vid.controls = true;
          vid.src = att.url;
          vid.style.cssText = 'max-width:240px;max-height:160px;border-radius:10px;';
          attDiv.appendChild(vid);
        } else {
          var a = document.createElement('a');
          a.href = att.url;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.style.cssText = 'color:#0f766e;font-weight:800;text-decoration:underline;';
          a.textContent = '📄 ' + (att.name || 'Open Attachment');
          attDiv.appendChild(a);
        }
        div.appendChild(attDiv);
      }

      // Quick Reactions + Quote/Reply hover bar
      if (m.dir !== 'SYSTEM') {
        var rxRow = document.createElement('div');
        rxRow.className = 'smyk10777-rx-row';
        rxRow.style.cssText = 'display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin-top:4px;';
        var rxMap = m.reactions && typeof m.reactions === 'object' ? m.reactions : {};
        Object.keys(rxMap).forEach(function (emj) {
          var cnt = Array.isArray(rxMap[emj]) ? rxMap[emj].length : 0;
          if (!cnt) return;
          var chip = document.createElement('button');
          chip.type = 'button';
          chip.style.cssText = 'border:1px solid #cbd5e1;background:#fff;border-radius:999px;padding:1px 6px;font-size:11px;cursor:pointer;';
          chip.textContent = emj + ' ' + cnt;
          chip.onclick = function () { window.react10777MessageV12126(mid, emj); };
          rxRow.appendChild(chip);
        });
        ['👍', '❤️', '🙏'].forEach(function (emj) {
          var rb = document.createElement('button');
          rb.type = 'button';
          rb.title = 'React ' + emj;
          rb.style.cssText = 'border:none;background:transparent;font-size:11px;cursor:pointer;opacity:0.55;padding:0 2px;';
          rb.textContent = emj;
          rb.onclick = function () { window.react10777MessageV12126(mid, emj); };
          rxRow.appendChild(rb);
        });
        var qb = document.createElement('button');
        qb.type = 'button';
        qb.title = 'Quote / Reply';
        qb.style.cssText = 'border:none;background:transparent;font-size:11px;cursor:pointer;opacity:0.65;color:#0f766e;font-weight:800;padding:0 3px;';
        qb.textContent = '↩';
        qb.onclick = function () { window.set10777ReplyQuoteV12126(mid, m.text || ''); };
        rxRow.appendChild(qb);
        div.appendChild(rxRow);
      }

      var metaDiv = document.createElement('div');
      metaDiv.className = 'smyk10777-bubble-meta';
      var tSpan = document.createElement('span');
      tSpan.setAttribute('data-time-for', mid);
      tSpan.textContent = m.atIst || '';
      metaDiv.appendChild(tSpan);

      if (m.dir === 'OUTBOUND') {
        var st = String(m.deliveryStatus || 'SENT').toUpperCase();
        var tick = document.createElement('span');
        tick.setAttribute('data-tick-for', mid);
        tick.className = st === 'READ' ? 'smyk10777-tick-read' : '';
        tick.title = 'Delivery Status: ' + st;
        tick.textContent = st === 'PENDING' ? '🕒' : (st === 'READ' ? '✓✓ Read' : (st === 'DELIVERED' ? '✓✓' : '✓'));
        metaDiv.appendChild(tick);
      }
      div.appendChild(metaDiv);
      tl.appendChild(div);
    });

    if (resetThread && (!messages || !messages.length)) {
      tl.innerHTML = '<div class="smyk10777-empty">No messages yet in this 10777 thread. Send an approved template or reply below.</div>';
    }
    if (nearBottom && (resetThread || appendedCount > 0)) {
      tl.scrollTop = tl.scrollHeight;
    }
  }

  function loadV10777Threads(isBackgroundPoll) {
    var em = detectViewerEmail();
    if (!em || !window.isV10777ChatPermittedUi()) return;
    var qs = '?email=' + encodeURIComponent(em) +
      '&limit=30&page=' + encodeURIComponent(__v10777State.page) +
      '&q=' + encodeURIComponent(__v10777State.q || '') +
      (__v10777State.unreadOnly ? '&unreadOnly=1' : '');

    fetch('/api/v10777/threads' + qs)
      .then(function (r) { return r.json().then(function (d) { return { status: r.status, data: d }; }); })
      .then(function (res) {
        var d = res.data || {};
        if (!d.ok) {
          if (!isBackgroundPoll) showV10777Alert(d.error || 'Access restricted (HTTP ' + res.status + ').', 'error');
          return;
        }
        __v10777State.threads = d.threads || [];
        __v10777State.unreadTotal = Number(d.totalUnread || 0);
        __v10777State.total = Number(d.total || 0);
        __v10777State.totalPages = Number(d.totalPages || 1);
        __v10777State.assignableOwners = d.assignableOwners || [];
        __v10777State.quickTemplates = d.quickTemplates || [];
        __v10777State.kitAssets = d.kitAssets || [];
        __v10777State.rbac = d.rbac || null;

        var cfgBtn = document.getElementById('smyk10777CommsCfgBtn');
        if (cfgBtn) cfgBtn.style.display = (d.rbac && d.rbac.canManageCommsConfig) ? 'inline-flex' : 'none';

        var sub = document.getElementById('smyk10777ScopeSub');
        if (sub && d.rbac) {
          // v12.1.53: plain-language scope line (never a raw role tag like "(Superadmin)")
          var scopeTxt = d.rbac.scope === 'FRANCHISE_ALL'
            ? 'All franchise conversations'
            : 'My assigned + unassigned franchise conversations';
          sub.textContent = scopeTxt + ' · Unread: ' + __v10777State.unreadTotal;
        }
        updateV10777NavUnreadBadge(__v10777State.unreadTotal);
        renderV10777TemplatesBar();
        renderV10777ThreadList();

        if (!__v10777State.activeThreadId && __v10777State.threads[0] && window.innerWidth >= 1024) {
          window.select10777ThreadV10777(__v10777State.threads[0].threadId, false);
        } else if (isBackgroundPoll && __v10777State.activeThreadId) {
          fetchV10777ThreadMessages(__v10777State.activeThreadId, false);
        }
      })
      .catch(function () {});
  }

  function fetchV10777ThreadMessages(threadId, isThreadSwitch) {
    var em = detectViewerEmail();
    if (!em || !threadId) return;
    var sinceQs = (!isThreadSwitch && __v10777State.lastTsMs > 0) ? ('&since=' + encodeURIComponent(__v10777State.lastTsMs)) : '';
    fetch('/api/v10777/threads/' + encodeURIComponent(threadId) + '/messages?email=' + encodeURIComponent(em) + sinceQs)
      .then(function (r) { return r.json().then(function (d) { return { status: r.status, data: d }; }); })
      .then(function (res) {
        var d = res.data || {};
        if (!d.ok) {
          showV10777Alert(d.error || 'Unable to load thread messages.', 'error');
          return;
        }
        if (d.lastTsMs) __v10777State.lastTsMs = Math.max(__v10777State.lastTsMs || 0, Number(d.lastTsMs));
        __v10777State.activeThread = d.thread || null;
        if (isThreadSwitch) {
          showV10777Alert('', '');
          renderV10777ActiveHeader(__v10777State.activeThread);
          __v10777State.threads.forEach(function (t) {
            if (t.threadId === threadId && t.unreadCount > 0) {
              __v10777State.unreadTotal = Math.max(0, __v10777State.unreadTotal - t.unreadCount);
              t.unreadCount = 0;
            }
          });
          updateV10777NavUnreadBadge(__v10777State.unreadTotal);
          renderV10777ThreadList();
        }
        appendMessagesIncrementalV10777(d.messages || [], isThreadSwitch, isThreadSwitch);
      })
      .catch(function () {});
  }

  window.select10777ThreadV10777 = function (threadId, openMobileChat) {
    if (!threadId) return;
    var isSwitch = __v10777State.activeThreadId !== threadId;
    __v10777State.activeThreadId = threadId;
    if (isSwitch) __v10777State.lastTsMs = 0;
    if (openMobileChat) window.set10777MobileViewV10777('chat');
    renderV10777ThreadList();
    fetchV10777ThreadMessages(threadId, isSwitch);
  };

  window.page10777ThreadsV10777 = function (delta) {
    var next = Math.max(1, Math.min(__v10777State.totalPages || 1, (__v10777State.page || 1) + Number(delta || 0)));
    if (next === __v10777State.page) return;
    __v10777State.page = next;
    loadV10777Threads(false);
  };

  // v12.1.26 Optimistic Send (<50ms) with 🕒 -> ✓✓ ACK flip, Attachments, Franchise Kit, Quote/Reply & Emoji
  window.send10777ReplyV10777 = function (templateId, templateText, optAttachment) {
    var tid = __v10777State.activeThreadId;
    if (!tid) { showV10777Alert('Select a Franchise conversation first.', 'error'); return; }
    var inp = document.getElementById('smyk10777ReplyInp');
    var txt = templateId ? String(templateText || '') : (inp ? String(inp.value || '').trim() : '');
    var att = optAttachment || __v10777State.pendingAttachment || null;
    if (!txt && !templateId && !att) return;

    var quoteObj = __v10777State.pendingReplyQuote || null;
    if (inp && !templateId) inp.value = '';
    __v10777State.pendingAttachment = null;
    __v10777State.pendingReplyQuote = null;
    var ap = document.getElementById('smyk10777AttachPreview');
    if (ap) { ap.style.display = 'none'; ap.innerHTML = ''; }
    var qb = document.getElementById('smyk10777ReplyQuoteBar');
    if (qb) { qb.style.display = 'none'; qb.innerHTML = ''; }
    if (templateId) {
      __v10777State.templatesOpen = false;
      var bar = document.getElementById('smyk10777TplBar');
      if (bar) bar.className = 'smyk10777-tpl-bar';
    }
    showV10777Alert('', '');

    // Render optimistic outbound bubble IMMEDIATELY (<50ms) with pending clock tick 🕒!
    var tempId = 'TMP10777-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5);
    var optimisticMsg = {
      msgId: tempId,
      dir: 'OUTBOUND',
      sender: 'You',
      text: txt || (att ? ('📎 ' + (att.name || 'Attachment')) : ''),
      templateId: templateId || '',
      attachment: att,
      replyToMsgId: quoteObj ? quoteObj.msgId : '',
      replyToText: quoteObj ? quoteObj.text : '',
      deliveryStatus: 'PENDING',
      atIst: 'Sending...'
    };
    appendMessagesIncrementalV10777([optimisticMsg], false, true);

    fetch('/api/v10777/threads/' + encodeURIComponent(tid) + '/reply', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: detectViewerEmail(),
        text: txt,
        templateId: templateId || '',
        attachment: att,
        clientTempId: tempId,
        replyToMsgId: quoteObj ? quoteObj.msgId : '',
        replyToText: quoteObj ? quoteObj.text : ''
      })
    })
      .then(function (r) { return r.json().then(function (d) { return { status: r.status, data: d }; }); })
      .then(function (res) {
        var d = res.data || {};
        var tempBubble = document.querySelector('[data-msg-id="' + tempId + '"]');
        if (!d.ok) {
          if (tempBubble) tempBubble.remove();
          showV10777Alert('⛔ ' + (d.error || 'Message blocked by RBAC or Compliance Gate.'), 'error');
          return;
        }
        if (d.message) {
          __v10777State.renderedMsgIds[d.message.msgId] = true;
          if (d.message.tsMs) __v10777State.lastTsMs = Math.max(__v10777State.lastTsMs || 0, Number(d.message.tsMs));
          if (tempBubble) {
            tempBubble.setAttribute('data-msg-id', d.message.msgId);
            var timeEl = tempBubble.querySelector('[data-time-for]');
            if (timeEl) {
              timeEl.setAttribute('data-time-for', d.message.msgId);
              timeEl.textContent = d.message.atIst || 'Saved';
            }
            var tickEl = tempBubble.querySelector('[data-tick-for]');
            if (tickEl) {
              tickEl.setAttribute('data-tick-for', d.message.msgId);
              tickEl.textContent = d.message.deliveryStatus === 'READ' ? '✓✓ Read' : (d.metaSent ? '✓✓' : (d.message.deliveryStatus === 'QUEUED_META_CONFIG_NEEDED' ? '✓ Saved (Meta Token Needed)' : '✓✓'));
            }
          }
          if (d.metaConfigured === false) {
            showV10777Alert('Reply saved in Inbox. Note: Configure WA_FRANCHISE_10777_PHONE_ID & WA_FRANCHISE_10777_ACCESS_TOKEN on Cloud Run for live WhatsApp delivery.', 'warn');
          } else if (d.metaError) {
            showV10777Alert('Reply saved in Inbox, Meta API returned: ' + d.metaError, 'warn');
          }
          __v10777State.threads.forEach(function (t) {
            if (t.threadId === tid) {
              t.lastMessagePreview = d.message.text;
              t.lastUpdatedAtIst = d.message.atIst;
            }
          });
          renderV10777ThreadList();
        }
      })
      .catch(function () {
        var tempBubble = document.querySelector('[data-msg-id="' + tempId + '"]');
        if (tempBubble) {
          tempBubble.style.opacity = '0.55';
          var timeEl = tempBubble.querySelector('[data-time-for]');
          if (timeEl) timeEl.textContent = 'Failed · Retry';
        }
        showV10777Alert('Network error while sending 10777 reply. Please retry.', 'error');
      });
  };

  // Double-Click Header Contact Name -> Open exact Franchise Lead in Portal with Timeline & 360° drawer!
  window.openFranchiseLead360From10777V12126 = function (leadId, mobile10) {
    window.close10777ChatInboxV10777();
    jumpToTabSubtabV1051('FRANCHISE', 'FRANCHISE_LEADS_CRM');
    var mobClean = String(mobile10 || '').replace(/\D/g, '').slice(-10);
    setTimeout(function () {
      var openWithLead = function (resolvedLeadId) {
        if (resolvedLeadId && typeof window.smyk854OpenLead360 === 'function') {
          window.smyk854OpenLead360(resolvedLeadId);
        } else if (mobClean) {
          var sEl = document.getElementById('smyk854SearchInp');
          if (sEl) { sEl.value = mobClean; sEl.dispatchEvent(new Event('input', { bubbles: true })); }
        }
      };
      fetch('/api/v854/franchise-leads/lookup?email=' + encodeURIComponent(detectViewerEmail()) + '&leadId=' + encodeURIComponent(leadId || '') + '&mobile=' + encodeURIComponent(mobClean))
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (d && d.ok && d.lead && d.lead.leadId) openWithLead(d.lead.leadId);
          else openWithLead(leadId);
        })
        .catch(function () { openWithLead(leadId); });
    }, 180);
  };

  window.set10777ReplyQuoteV12126 = function (msgId, text) {
    __v10777State.pendingReplyQuote = { msgId: msgId, text: String(text || '').slice(0, 140) };
    var qb = document.getElementById('smyk10777ReplyQuoteBar');
    if (qb) {
      qb.style.display = 'flex';
      qb.innerHTML = '<span>↩ Replying to: <strong>' + esc(__v10777State.pendingReplyQuote.text) + '</strong></span><button type="button" style="border:none;background:none;font-weight:900;cursor:pointer;" onclick="window.clear10777ReplyQuoteV12126()">✕</button>';
    }
    var inp = document.getElementById('smyk10777ReplyInp');
    if (inp) inp.focus();
  };
  window.clear10777ReplyQuoteV12126 = function () {
    __v10777State.pendingReplyQuote = null;
    var qb = document.getElementById('smyk10777ReplyQuoteBar');
    if (qb) { qb.style.display = 'none'; qb.innerHTML = ''; }
  };

  window.react10777MessageV12126 = function (msgId, emoji) {
    var tid = __v10777State.activeThreadId;
    if (!tid || !msgId) return;
    fetch('/api/v10777/threads/' + encodeURIComponent(tid) + '/react', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: detectViewerEmail(), msgId: msgId, emoji: emoji })
    }).then(function () { fetchV10777ThreadMessages(tid, true); }).catch(function () {});
  };

  window.toggle10777EmojiBarV12126 = function () {
    var bar = document.getElementById('smyk10777EmojiBar');
    if (!bar) return;
    var isOpen = bar.classList.contains('open');
    bar.className = 'smyk10777-tpl-bar' + (isOpen ? '' : ' open');
    if (!isOpen && !bar.getAttribute('data-built')) {
      bar.setAttribute('data-built', '1');
      var emojis = ['👍', '❤️', '😂', '🙏', '🎉', '👀', '🔥', '🚀', '✅', '📄', '📞', '🤝', '📍', '💼', '🏆', '✨', '😊', '👌'];
      bar.innerHTML = '<input type="text" placeholder="Filter emoji..." style="width:110px;padding:3px 7px;border:1px solid #cbd5e1;border-radius:8px;font-size:11.5px;" />' +
        emojis.map(function (emj) {
          return '<button type="button" class="smyk10777-tpl-chip" style="padding:4px 8px;font-size:15px;" onclick="window.insert10777EmojiV12126(\'' + emj + '\')">' + emj + '</button>';
        }).join('');
    }
  };
  window.insert10777EmojiV12126 = function (emj) {
    var inp = document.getElementById('smyk10777ReplyInp');
    if (!inp) return;
    var s = inp.selectionStart || inp.value.length;
    inp.value = inp.value.slice(0, s) + emj + inp.value.slice(s);
    inp.focus();
  };

  window.toggle10777KitBarV12126 = function () {
    var bar = document.getElementById('smyk10777KitBar');
    if (!bar) return;
    var isOpen = bar.classList.contains('open');
    bar.className = 'smyk10777-tpl-bar' + (isOpen ? '' : ' open');
    if (!isOpen) {
      var kits = __v10777State.kitAssets || [];
      bar.innerHTML = kits.length ? kits.map(function (k, idx) {
        return '<button type="button" class="smyk10777-tpl-chip" onclick="window.attach10777KitAssetV12126(' + idx + ')">' + esc(k.label || k.name) + '</button>';
      }).join('') : '<span style="font-size:12px;color:#475569;">No Franchise Kit assets configured yet.</span>';
    }
  };
  window.attach10777KitAssetV12126 = function (idx) {
    var k = (__v10777State.kitAssets || [])[idx];
    if (!k) return;
    __v10777State.pendingAttachment = { name: k.name, mimeType: k.mimeType, mediaType: k.mediaType, url: k.url, kitAssetId: k.assetId };
    var ap = document.getElementById('smyk10777AttachPreview');
    if (ap) {
      ap.style.display = 'flex';
      ap.innerHTML = '<span>📎 Ready to send: <strong>' + esc(k.name) + '</strong></span><button type="button" style="border:none;background:none;font-weight:900;cursor:pointer;" onclick="window.clear10777AttachV12126()">✕</button>';
    }
    var bar = document.getElementById('smyk10777KitBar');
    if (bar) bar.className = 'smyk10777-tpl-bar';
  };
  window.clear10777AttachV12126 = function () {
    __v10777State.pendingAttachment = null;
    var ap = document.getElementById('smyk10777AttachPreview');
    if (ap) { ap.style.display = 'none'; ap.innerHTML = ''; }
  };
  window.handle10777FileSelectedV12126 = function (file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var dataUrl = String(reader.result || '');
      fetch('/api/v10777/media/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: detectViewerEmail(), name: file.name, mimeType: file.type || 'application/octet-stream', dataUrl: dataUrl })
      }).then(function (r) { return r.json(); }).then(function (d) {
        if (!d || !d.ok || !d.attachment) { showV10777Alert((d && d.error) || 'Attachment upload failed.', 'error'); return; }
        __v10777State.pendingAttachment = d.attachment;
        var ap = document.getElementById('smyk10777AttachPreview');
        if (ap) {
          ap.style.display = 'flex';
          ap.innerHTML = '<span>📎 Attached: <strong>' + esc(file.name) + '</strong></span><button type="button" style="border:none;background:none;font-weight:900;cursor:pointer;" onclick="window.clear10777AttachV12126()">✕</button>';
        }
      }).catch(function () {});
    };
    reader.readAsDataURL(file);
  };

  window.toggle10777VoiceNoteV12126 = function () {
    var btn = document.getElementById('smyk10777VoiceNoteBtn');
    if (__v10777State.voiceRec && __v10777State.voiceRec.state === 'recording') {
      __v10777State.voiceRec.stop();
      if (btn) btn.textContent = '🎤';
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof window.MediaRecorder !== 'function') {
      showV10777Alert('Voice note recording requires Chrome/Edge microphone permission.', 'error');
      return;
    }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      var chunks = [];
      var mr = new MediaRecorder(stream);
      __v10777State.voiceRec = mr;
      if (btn) btn.textContent = '⏹';
      mr.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      mr.onstop = function () {
        try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (_e) {}
        if (btn) btn.textContent = '🎤';
        if (!chunks.length) return;
        var blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' });
        window.handle10777FileSelectedV12126(new File([blob], 'voice-note-' + Date.now() + '.webm', { type: blob.type }));
      };
      mr.start();
    }).catch(function () { showV10777Alert('Microphone permission denied for voice note.', 'error'); });
  };

  // Komal, Dev & Admins/CMD Only: In-Portal Franchise Communication Configurator
  window.openFranchiseCommsConfiguratorV12126 = function () {
    var old = document.getElementById('smyk10777CommsCfgModal');
    if (old) old.remove();
    var m = document.createElement('div');
    m.id = 'smyk10777CommsCfgModal';
    m.style.cssText = 'position:fixed;inset:0;z-index:100120;background:rgba(15,23,42,0.65);display:flex;align-items:center;justify-content:center;padding:16px;';
    var tpls = (__v10777State.quickTemplates || []).slice();
    var kits = (__v10777State.kitAssets || []).slice();
    m.innerHTML =
      '<div style="background:#fff;border-radius:16px;padding:18px;width:min(680px,96vw);max-height:88vh;overflow:auto;box-shadow:0 24px 60px rgba(15,23,42,0.35);">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">' +
          '<strong style="font-size:15.5px;color:#0f172a;">⚙️ Configure Franchise Comms (Brochures, Images &amp; Templates)</strong>' +
          '<button type="button" style="border:1px solid #cbd5e1;background:#f8fafc;border-radius:8px;padding:5px 10px;font-weight:800;cursor:pointer;" onclick="document.getElementById(\'smyk10777CommsCfgModal\').remove()">✕ Close</button>' +
        '</div>' +
        '<div style="font-size:12px;color:#475569;margin-bottom:10px;">Supports dynamic merge tokens: <code>{{investor_name}}</code>, <code>{{target_city}}</code>, <code>{{bdm_name}}</code>. Restricted to Komal, Dev &amp; CMD.</div>' +
        '<div style="margin-bottom:12px;"><strong>📦 Default Franchise Kit Assets (' + kits.length + ')</strong><div style="margin-top:6px;display:flex;flex-direction:column;gap:5px;">' +
          kits.map(function (k) { return '<div style="padding:7px 10px;border:1px solid #e2e8f0;border-radius:9px;font-size:12px;">' + esc(k.label || k.name) + ' · <code>' + esc(k.url) + '</code></div>'; }).join('') +
        '</div></div>' +
        '<div style="margin-bottom:10px;"><strong>➕ Add Franchise Template</strong>' +
          '<input id="smykCfgTplLabel" placeholder="Template title (e.g. Unit FOFO Investment Brief)" style="width:100%;margin-top:6px;padding:8px;border:1px solid #cbd5e1;border-radius:9px;font-size:12.5px;" />' +
          '<textarea id="smykCfgTplText" rows="3" placeholder="Namaste {{investor_name}}, sharing Samyak Franchise details for {{target_city}}..." style="width:100%;margin-top:6px;padding:8px;border:1px solid #cbd5e1;border-radius:9px;font-size:12.5px;"></textarea>' +
          '<button type="button" style="margin-top:8px;padding:8px 14px;border:none;border-radius:9px;background:#0f766e;color:#fff;font-weight:800;cursor:pointer;" onclick="window.saveFranchiseCommsCfgV12126()">💾 Save Template</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(m);
  };
  window.saveFranchiseCommsCfgV12126 = function () {
    var lbl = String((document.getElementById('smykCfgTplLabel') || {}).value || '').trim();
    var txt = String((document.getElementById('smykCfgTplText') || {}).value || '').trim();
    if (!lbl || !txt) return;
    var nextTpls = (__v10777State.quickTemplates || []).concat([{ id: 'TPL_FRAN_' + Date.now(), label: lbl, category: 'FRANCHISE', text: txt }]);
    fetch('/api/v10777/comms-config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: detectViewerEmail(), templates: nextTpls, kitAssets: __v10777State.kitAssets || [] })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.ok) { showV10777Alert((d && d.error) || 'Not authorized.', 'error'); return; }
      __v10777State.quickTemplates = (d.commsConfig && d.commsConfig.templates) || nextTpls;
      var bar = document.getElementById('smyk10777TplBar');
      if (bar) bar.removeAttribute('data-count');
      renderV10777TemplatesBar();
      var m = document.getElementById('smyk10777CommsCfgModal');
      if (m) m.remove();
      showV10777Alert('✓ Franchise communication template saved!', 'info');
    }).catch(function () {});
  };

  window.assign10777ThreadOwnerV10777 = function (threadId, ownerName, ownerEmail) {
    if (!threadId) return;
    fetch('/api/v10777/threads/' + encodeURIComponent(threadId) + '/assign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: detectViewerEmail(),
        ownerName: ownerName,
        ownerEmail: ownerEmail
      })
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.ok) {
          showV10777Alert((d && d.error) || 'Failed to assign owner.', 'error');
          return;
        }
        showV10777Alert('✓ Assigned to ' + (ownerName || ownerEmail), 'info');
        if (d.systemMessage) {
          appendMessagesIncrementalV10777([d.systemMessage], false, true);
        }
        loadV10777Threads(true);
      })
      .catch(function () {
        showV10777Alert('Network error assigning owner.', 'error');
      });
  };

  window.openStudent360From10777V10777 = function (studentId) {
    if (!studentId) return;
    window.close10777ChatInboxV10777();
    jumpToTabSubtabV1051('STUDENTS');
    setTimeout(function () {
      if (typeof window.openStudent360DrawerV830 === 'function') {
        window.openStudent360DrawerV830(studentId);
      }
    }, 120);
  };

  var __v1145ActiveChannel = 'ALL';
  window.switchV1145WaChannel = function (chId) {
    __v1145ActiveChannel = chId || 'ALL';
    document.querySelectorAll('#smyk1145ChannelTabsBar .smyk1145-ch-tab').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-ch') === __v1145ActiveChannel);
    });
    if (__v1145ActiveChannel === 'ALL') {
      loadV10777Threads(false);
      return;
    }
    var em = detectViewerEmail();
    fetch('/api/v1145/wa/threads?email=' + encodeURIComponent(em) + '&channel=' + encodeURIComponent(__v1145ActiveChannel))
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var listEl = document.getElementById('smyk10777ThreadList');
        if (!listEl) return;
        if (!d || !d.ok) {
          listEl.innerHTML = '<div class="smyk10777-empty">🔒 ' + escHtml((d && d.error) || 'Channel access restricted') + '</div>';
          return;
        }
        var rows = d.threads || [];
        listEl.innerHTML = rows.length ? rows.map(function (t) {
          var lastMsg = (t.messages && t.messages[t.messages.length - 1]) || {};
          var tick = lastMsg.tick === 'read' ? '✓✓' : (lastMsg.tick === 'delivered' ? '✓✓' : '✓');
          return '<div class="smyk10777-thread-row" onclick="window.selectV1145ChannelThread(\'' + escHtml(t.threadId) + '\')">' +
            '<div class="smyk10777-row-head"><span class="smyk10777-row-name">' + escHtml(t.contactName) + '</span>' +
              '<span class="smyk10777-chip">' + escHtml(t.status) + '</span></div>' +
            '<div class="smyk10777-row-meta"><span class="smyk10777-chip branch">' + escHtml(t.branch) + '</span><span>Owner: ' + escHtml(t.assignedTo || 'Unassigned') + '</span></div>' +
            '<div class="smyk10777-row-preview">' + escHtml(tick + ' ' + (lastMsg.text || '')) + '</div>' +
          '</div>';
        }).join('') : '<div class="smyk10777-empty">No conversations in this channel yet.</div>';
      }).catch(function () {});
  };

  function hydrateV1145ChannelTabsBar() {
    var bar = document.getElementById('smyk1145ChannelTabsBar');
    if (!bar) return;
    var em = detectViewerEmail();
    fetch('/api/v1145/wa/channels?email=' + encodeURIComponent(em))
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.ok) return;
        var chs = d.channels || [];
        var pills = '<button type="button" class="smyk1145-ch-tab ' + (__v1145ActiveChannel === 'ALL' ? 'active' : '') + '" data-ch="ALL" onclick="window.switchV1145WaChannel(\'ALL\')">All 10777</button>';
        pills += chs.map(function (c) {
          return '<button type="button" class="smyk1145-ch-tab ' + (__v1145ActiveChannel === c.channelId ? 'active' : '') + '" data-ch="' + escHtml(c.channelId) + '" onclick="window.switchV1145WaChannel(\'' + escHtml(c.channelId) + '\')">' +
            escHtml(c.label) + ' &middot; ' + escHtml(c.phoneDisplay) + '</button>';
        }).join('');
        bar.innerHTML = pills;
      }).catch(function () {});
  }

  window.open10777ChatInboxV10777 = function (opts) {
    if (!window.isV10777ChatPermittedUi()) return;
    var bd = ensureV10777ModalDom();
    bd.style.display = 'flex';
    var focusThreadId = (opts && typeof opts === 'object') ? (opts.threadId || '') : '';
    window.set10777MobileViewV10777(focusThreadId ? 'chat' : 'list');
    loadV10777Threads(false);
    if (focusThreadId) {
      window.select10777ThreadV10777(focusThreadId, true);
    }
    // v12.1.26 Sub-Second SSE Live Push (with 2.5s active-thread delta fallback)
    if (typeof window.EventSource === 'function' && !__v10777State.sseSource) {
      try {
        var es = new EventSource('/api/v10777/stream?email=' + encodeURIComponent(detectViewerEmail()));
        __v10777State.sseSource = es;
        es.addEventListener('message', function (ev) {
          try {
            var p = JSON.parse(ev.data || '{}');
            if (p.threadId === __v10777State.activeThreadId && p.message) {
              appendMessagesIncrementalV10777([p.message], false, false);
            }
          } catch (_eP) {}
        });
      } catch (_eEs) {}
    }
    if (__v10777State.pollTimer) clearInterval(__v10777State.pollTimer);
    __v10777State.pollTimer = setInterval(function () {
      if (document.hidden) return;
      var modal = document.getElementById('smyk10777Backdrop');
      if (!modal || modal.style.display === 'none') {
        clearInterval(__v10777State.pollTimer);
        __v10777State.pollTimer = null;
        return;
      }
      if (__v10777State.activeThreadId) fetchV10777ThreadMessages(__v10777State.activeThreadId, false);
    }, 2500);
  };

  /**
   * Jump directly from Student 360 or Lead card into the matching 10777 WhatsApp thread.
   * Accepts either a plain object { studentId, leadId, name, branch, mobile } or a button element with data-* attributes.
   */
  window.open10777ChatForEntityV10777 = function (arg) {
    if (!window.isV10777ChatPermittedUi()) return;
    var payload = {};
    if (arg && arg.dataset) {
      payload = {
        studentId: arg.dataset.studentId || '',
        leadId: arg.dataset.leadId || '',
        name: arg.dataset.contactName || '',
        branch: arg.dataset.branch || '',
        mobile: arg.dataset.mobile || ''
      };
    } else if (arg && typeof arg === 'object') {
      payload = arg;
    }
    var bd = ensureV10777ModalDom();
    bd.style.display = 'flex';
    window.set10777MobileViewV10777('chat');
    showV10777Alert('Opening 10777 WhatsApp chat...', 'info');

    fetch('/api/v10777/threads/ensure', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: detectViewerEmail(),
        studentId: payload.studentId || '',
        leadId: payload.leadId || '',
        name: payload.name || '',
        branch: payload.branch || '',
        mobile: payload.mobile || ''
      })
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.ok || !d.thread) {
          showV10777Alert((d && d.error) || 'Could not open 10777 thread for this record.', 'error');
          loadV10777Threads(false);
          return;
        }
        __v10777State.activeThreadId = d.thread.threadId;
        __v10777State.activeThread = d.thread;
        renderV10777ActiveHeader(d.thread);
        appendMessagesIncrementalV10777(d.messages || [], true, true);
        showV10777Alert('', '');
        window.open10777ChatInboxV10777({ threadId: d.thread.threadId });
      })
      .catch(function () {
        showV10777Alert('Network error opening 10777 chat.', 'error');
      });
  };

  // Backwards-compatible alias for legacy v10.5.0 callers
  window.openLive10777WhatsappInboxV1050 = function () {
    window.open10777ChatInboxV10777();
  };

  function mountWa10777TopPillV1050() {
    var nav = findTopNavBar();
    var edgeDock = document.getElementById('smyk700RightEdgeDock');
    var hdr = document.getElementById('smyk700AppleHeader');
    if (!nav && !edgeDock) return;
    var oldDup = document.getElementById('smyk1050Wa10777Btn');
    var existing = document.getElementById('smyk10777TopNavBtn');
    if (oldDup && existing && oldDup !== existing) oldDup.remove();
    if (!existing && oldDup) {
      oldDup.id = 'smyk10777TopNavBtn';
      existing = oldDup;
    }
    var waSvgNav1145 = '<svg class="smyk1145-wa-svg" viewBox="0 0 32 32" width="18" height="18" aria-hidden="true"><path fill="#25D366" d="M16 2.5C8.55 2.5 2.5 8.46 2.5 15.8c0 2.58.75 5.08 2.16 7.22L3 29.5l6.7-1.74A13.62 13.62 0 0 0 16 29.1c7.45 0 13.5-5.96 13.5-13.3C29.5 8.46 23.45 2.5 16 2.5z"/><path fill="#ffffff" d="M22.42 19.35c-.31-.16-1.85-.91-2.14-1.01-.29-.11-.5-.16-.71.16-.21.31-.81 1.01-.99 1.22-.18.21-.37.24-.68.08-.31-.16-1.32-.48-2.51-1.54-.93-.82-1.56-1.84-1.74-2.15-.18-.31-.02-.48.14-.64.14-.14.31-.37.47-.55.16-.18.21-.31.31-.52.1-.21.05-.39-.03-.55-.08-.16-.71-1.71-.97-2.34-.26-.62-.52-.54-.71-.55h-.6c-.21 0-.55.08-.84.39-.29.31-1.1 1.07-1.1 2.61s1.13 3.03 1.29 3.24c.16.21 2.22 3.39 5.38 4.75.75.32 1.34.52 1.8.66.76.24 1.44.21 1.99.13.61-.09 1.85-.76 2.11-1.49.26-.73.26-1.36.18-1.49-.08-.13-.29-.21-.6-.37z"/></svg>';
    if (window.isV10777ChatPermittedUi()) {
      if (!existing) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'smyk10777TopNavBtn';
        btn.setAttribute('data-edge-btn', 'CHAT_10777');
        btn.setAttribute('data-tab', 'CHAT_10777');
        btn.setAttribute('data-tab-id', 'CHAT_10777');
        btn.title = 'WhatsApp Chat Inbox';
        btn.onclick = function () { window.open10777ChatInboxV10777(); };
        if (edgeDock) {
          btn.className = 'edge700-btn smyk1132-edge-chat-btn';
          btn.innerHTML = '<span class="edge732-ico">' + waSvgNav1145 + '</span><span class="lbl">Chat</span>';
          var formsBtn = edgeDock.querySelector('[data-edge-btn="FILL_FORM"]');
          if (formsBtn && formsBtn.nextSibling) edgeDock.insertBefore(btn, formsBtn.nextSibling);
          else edgeDock.insertBefore(btn, edgeDock.firstChild);
        } else if (nav) {
          btn.className = 'smyk700-dock-item smyk910-top-pill smyk1050-wa-pill';
          btn.innerHTML = waSvgNav1145 + '<span>Chat</span>';
          var menuBtn = document.getElementById('smyk710MenuBtn');
          if (menuBtn && menuBtn.parentNode === nav) {
            nav.insertBefore(btn, menuBtn);
          } else {
            nav.appendChild(btn);
          }
        }
      } else {
        if (existing.getAttribute('data-tab') !== 'CHAT_10777') existing.setAttribute('data-tab', 'CHAT_10777');
        // v11.3.2: Ensure Chat button sits in Right-Edge Dock simply as "Chat", never in top header
        if (edgeDock && (existing.parentNode !== edgeDock || (hdr && hdr.contains(existing)))) {
          existing.className = 'edge700-btn smyk1132-edge-chat-btn';
          existing.setAttribute('data-edge-btn', 'CHAT_10777');
          existing.innerHTML = '<span class="edge732-ico">' + waSvgNav1145 + '</span><span class="lbl">Chat</span>';
          var fMove = edgeDock.querySelector('[data-edge-btn="FILL_FORM"]');
          if (fMove && fMove.nextSibling) edgeDock.insertBefore(existing, fMove.nextSibling);
          else edgeDock.insertBefore(existing, edgeDock.firstChild);
        }
        if (existing.style.display === 'none') existing.style.display = '';
      }
    } else if (existing && existing.style.display !== 'none') {
      existing.style.display = 'none';
    }
  }

  // ==========================================================================
  // v10.5.8 CLICK-TO-WHATSAPP QUICK-SEND POPOVER + CONTEXT TEMPLATES + LOGGING
  // ==========================================================================
  function normalizePhone10V1058(raw) {
    var digits = String(raw == null ? '' : raw).replace(/\D/g, '');
    if (digits.length === 12 && digits.indexOf('91') === 0) digits = digits.slice(2);
    else if (digits.length === 11 && digits.indexOf('0') === 0) digits = digits.slice(1);
    else if (digits.length > 10) digits = digits.slice(-10);
    return /^[6-9]\d{9}$/.test(digits) ? digits : '';
  }

  function getContextTemplatesV1058(ctxType, meta) {
    var nm = String((meta && meta.name) || 'Sir/Ma\'am').trim();
    var course = String((meta && meta.course) || 'your selected career course').trim();
    var branch = String((meta && meta.branch) || 'Samyak Computer Classes').trim();
    var city = String((meta && meta.city) || branch || 'your city').trim();
    var pdfUrl = String((meta && meta.pdfUrl) || (window.location.origin + '/api/v70/fees')).trim();
    var bookletUrl = window.location.origin + '/api/v93/franchise/public-doc/franchise-booklet';
    var videoUrl = 'https://www.youtube.com/@SamyakComputerClasses';
    var v = getActiveViewerObjV10777();
    var canFranchiseTpl = Boolean(v.isEffectiveCmd || v.isCmd || window.isFranchiseTeamMemberUi(v));

    if (ctxType === 'FRANCHISE' && canFranchiseTpl) {
      return [
        {
          id: 'FRAN_BOOKLET',
          label: '📘 Official Franchise Booklet',
          text: 'Samyak Franchise Desk (164+ Centers, ISO 9001:2015)\n' + nm + ' Ji, 24-Page Franchise Booklet for ' + city + ': ' + bookletUrl + '\nBook your 1-on-1 Discovery Briefing: 74138.50777 & 74138.10777.'
        },
        {
          id: 'FRAN_PARTNER_VIDEO',
          label: '🎬 Partner Success Video',
          text: 'Samyak Franchise Desk — Verified Partner Reviews\n' + nm + ' Ji, watch real center partner journeys: ' + videoUrl + '\nConnect with our Franchise Team: 74138.50777 & 74138.10777.'
        },
        {
          id: 'FRAN_UNIT_VS_MASTER',
          label: '🏢 Unit vs. Master Franchise Intro',
          text: 'Samyak Franchise Models (' + city + ')\nUnit (FOFO): ₹13–15L (600–900 sq.ft) | Master: ₹75L (1,200–1,800 sq.ft).\nConfirm your 1:30 PM ROI Briefing slot: 74138.50777 & 74138.10777.'
        },
        {
          id: 'FRAN_FOLLOWUP',
          label: '📞 Franchise Follow-Up',
          text: 'Samyak Franchise Expansion Desk (' + city + ')\n' + nm + ' Ji, your territory inquiry is active with full portal & placement support.\nReply with your preferred call time or dial 74138.50777 & 74138.10777.'
        }
      ];
    }

    var studentTpls = [
      {
        id: 'STU_COUNSEL_CONSULT',
        label: '🎓 Expert Career Counselling',
        text: 'Samyak Computer Classes (' + branch + ')\n' + nm + ', book 1-on-1 Expert Career Counselling for ' + course + ' (8 AM–8 PM, 0% EMI).\nReply with your qualification & slot or call 9.105.106.105.'
      },
      {
        id: 'STU_COUNSEL_HI',
        label: '🇮🇳 करियर काउंसलिंग (हिंदी)',
        text: 'सम्यक कंप्यूटर क्लासेस (' + branch + ')\n' + nm + ', ' + course + ' के लिए 1-on-1 एक्सपर्ट करियर काउंसलिंग बुक करें (सुबह 8 – रात 8, 0% EMI)।\nअपनी योग्यता व समय बताएं या कॉल करें: 9.105.106.105'
      },
      {
        id: 'STU_COURSE_PDF',
        label: '📄 Share Course 4-Page PDF',
        text: 'Samyak Course Desk (' + branch + ')\n' + nm + ', official brochure for ' + course + ': ' + pdfUrl + '\nVisit for 1-on-1 Expert Career Counselling or call 9.105.106.105.'
      },
      {
        id: 'STU_WELCOME_BATCH',
        label: '🗓️ Welcome / Batch Info',
        text: 'Samyak Academic Desk (' + branch + ')\n' + nm + ', your batch & practical lab schedule for ' + course + ' is confirmed.\nArrive 10 min early or call 9.105.106.105 for slot help.'
      }
    ];
    if (ctxType === 'STUDENT' || ctxType === 'STUDENT_LEAD') {
      studentTpls.push({
        id: 'STU_FEE_CONFIRM_BO',
        label: '🧾 Brand-Owned Fee Confirmation',
        isFeeReceipt: true,
        text: 'Payment received: Rs. ' + Number((meta && meta.amountRs) || 0).toLocaleString('en-IN') + ' via ' + String((meta && meta.mode) || 'UPI') + ' on ' + new Date(Date.now() + 19800000).toISOString().slice(0, 10) + ' (' + branch + ').'
      });
    }
    return studentTpls;
  }

  window.openWhatsAppQuickSendPopoverV1058 = function (opts) {
    var o = opts || {};
    var phone10 = normalizePhone10V1058(o.phone || o.mobile || o.mobile10 || '');
    var rawDisplay = phone10 ? ('+91 ' + phone10) : String(o.phone || 'Enter 10-digit mobile');
    var v = getActiveViewerObjV10777();
    var isFranViewer = Boolean(!v.isEffectiveCmd && !v.isCmd && window.isFranchiseTeamMemberUi(v));
    var ctxType = String(o.context || (isFranViewer ? 'FRANCHISE' : 'STUDENT')).toUpperCase();
    if (ctxType === 'FRANCHISE' && !v.isEffectiveCmd && !v.isCmd && !window.isFranchiseTeamMemberUi(v)) {
      ctxType = 'STUDENT';
    }
    if (ctxType !== 'FRANCHISE' && isFranViewer) {
      ctxType = 'FRANCHISE';
    }

    var tpls = getContextTemplatesV1058(ctxType, o);
    var activeTpl = tpls.find(function (t) { return o.templateId && t.id === o.templateId; }) || tpls[0];
    var initialText = String(o.text || (activeTpl && activeTpl.text) || '').trim();
    var canSend10777 = Boolean(
      window.isV10777ChatPermittedUi(v) &&
      ((ctxType === 'FRANCHISE' && (v.isEffectiveCmd || v.isCmd || isFranViewer)) ||
       (ctxType !== 'FRANCHISE' && !isFranViewer))
    );

    var old = document.getElementById('smyk1058WaQuickPopover');
    if (old) old.remove();

    var wrap = document.createElement('div');
    wrap.id = 'smyk1058WaQuickPopover';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:10070;background:rgba(15,23,42,0.58);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:14px;box-sizing:border-box;';
    wrap.onclick = function (ev) { if (ev.target === wrap) wrap.remove(); };

    var card = document.createElement('div');
    card.style.cssText = 'background:#ffffff;border-radius:16px;width:min(540px,100%);max-height:90vh;overflow:auto;box-shadow:0 24px 64px rgba(15,23,42,0.34);font-family:inherit;box-sizing:border-box;';
    card.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:13px 16px;background:linear-gradient(135deg,#075e54,#128c7e);color:#fff;">' +
        '<div style="min-width:0;">' +
          '<strong style="font-size:14.5px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">&#128172; WhatsApp Quick-Send &middot; ' + esc(o.name || 'Contact') + '</strong>' +
          '<div style="font-size:11.5px;opacity:0.92;">' + esc(rawDisplay) + (o.branch ? (' &middot; ' + esc(o.branch)) : '') + ' &middot; ' + esc(ctxType === 'FRANCHISE' ? 'Franchise Desk (74138.50777)' : 'Student Desk (9.105.106.105)') + '</div>' +
        '</div>' +
        '<button type="button" onclick="document.getElementById(\'smyk1058WaQuickPopover\').remove()" style="min-width:36px;min-height:36px;border-radius:9px;border:none;background:rgba(255,255,255,0.2);color:#fff;font-weight:800;cursor:pointer;">&#10005;</button>' +
      '</div>' +
      '<div style="padding:14px 16px;display:flex;flex-direction:column;gap:10px;">' +
        (!phone10 ? '<div style="display:flex;gap:6px;align-items:center;"><label style="font-size:12px;font-weight:800;white-space:nowrap;">Mobile (91+10):</label><input id="smyk1058PhoneInp" type="tel" placeholder="10-digit Indian mobile..." style="flex:1;padding:7px 10px;border:1px solid #cbd5e1;border-radius:9px;font-size:13px;" /></div>' : '') +
        '<div>' +
          '<div style="font-size:11px;font-weight:800;color:#475569;margin-bottom:5px;text-transform:uppercase;">Context Templates (' + esc(ctxType) + ')</div>' +
          '<div id="smyk1058TplPills" style="display:flex;gap:6px;flex-wrap:wrap;"></div>' +
        '</div>' +
        '<div>' +
          '<label style="font-size:11px;font-weight:800;color:#475569;display:block;margin-bottom:4px;">Editable WhatsApp Message</label>' +
          '<textarea id="smyk1058WaMsgBox" rows="4" style="width:100%;box-sizing:border-box;padding:9px 11px;border:1px solid #cbd5e1;border-radius:10px;font-size:13px;line-height:1.42;color:#0f172a;resize:vertical;"></textarea>' +
        '</div>' +
        '<div id="smyk1058WaErr" style="display:none;padding:8px 10px;border-radius:9px;background:#fef2f2;color:#b91c1c;border:1px solid #fecaca;font-size:12px;font-weight:700;"></div>' +
        '<div style="display:flex;gap:7px;flex-wrap:wrap;">' +
          '<button id="smyk1058OpenWaBtn" type="button" style="flex:1;min-width:170px;min-height:42px;padding:8px 12px;border-radius:10px;border:none;background:#16a34a;color:#fff;font-weight:900;font-size:12.8px;cursor:pointer;">&#128172; Open in WhatsApp Web / App</button>' +
          (canSend10777 ? '<button id="smyk1058Send10777Btn" type="button" style="min-height:42px;padding:8px 12px;border-radius:10px;border:none;background:#0f766e;color:#fff;font-weight:800;font-size:12.5px;cursor:pointer;">&#9889; Send via 10777</button>' : '') +
          '<button id="smyk1058CopyBtn" type="button" style="min-height:42px;padding:8px 11px;border-radius:10px;border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a;font-weight:800;font-size:12.5px;cursor:pointer;">&#128203; Copy</button>' +
          '<button id="smyk1058CallBtn" type="button" style="min-height:42px;padding:8px 11px;border-radius:10px;border:1px solid #cbd5e1;background:#eff6ff;color:#1d4ed8;font-weight:800;font-size:12.5px;cursor:pointer;">&#128222; Call</button>' +
        '</div>' +
      '</div>';

    wrap.appendChild(card);
    document.body.appendChild(wrap);

    var msgBox = document.getElementById('smyk1058WaMsgBox');
    var errBox = document.getElementById('smyk1058WaErr');
    var pillsHost = document.getElementById('smyk1058TplPills');
    var selectedTplObj = activeTpl;
    if (msgBox) msgBox.value = initialText;

    function getResolvedPhone10() {
      if (phone10) return phone10;
      var inp = document.getElementById('smyk1058PhoneInp');
      return normalizePhone10V1058(inp ? inp.value : '');
    }
    function showErr1058(msg) {
      if (!errBox) return;
      errBox.style.display = msg ? 'block' : 'none';
      errBox.textContent = msg || '';
    }

    tpls.forEach(function (tpl) {
      var b = document.createElement('button');
      b.type = 'button';
      b.style.cssText = 'padding:6px 10px;border-radius:9px;border:1px solid #99f6e4;background:#f0fdfa;color:#0f766e;font-size:11.5px;font-weight:800;cursor:pointer;';
      b.textContent = tpl.label;
      b.onclick = function () {
        selectedTplObj = tpl;
        showErr1058('');
        if (msgBox) msgBox.value = tpl.text;
      };
      if (pillsHost) pillsHost.appendChild(b);
    });

    var openWaBtn = document.getElementById('smyk1058OpenWaBtn');
    if (openWaBtn) {
      openWaBtn.onclick = function () {
        var p10 = getResolvedPhone10();
        var txt = String((msgBox && msgBox.value) || '').trim();
        if (!p10) { showErr1058('Please enter a valid 10-digit Indian mobile number.'); return; }
        showErr1058('');
        var isFeeTpl = Boolean((selectedTplObj && selectedTplObj.isFeeReceipt) || /\b(fee\s+receipt|payment\s+received|receipt\s+no|tax\s+invoice)\b/i.test(txt));
        var proceedLaunch = function (finalText) {
          var cleanTxt = String(finalText || txt).replace(/\bfree\s+demo(\s+class|\s+session)?\b/gi, '1-on-1 Expert Career Counselling & Technical Team Consultation');
          var waUrl = 'https://wa.me/91' + p10 + '?text=' + encodeURIComponent(cleanTxt);
          window.open(waUrl, '_blank', 'noopener,noreferrer');
          fetch('/api/v10777/wa-launch-log', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: getViewerEmail(),
              phone: p10,
              context: ctxType,
              templateId: (selectedTplObj && selectedTplObj.id) || 'CUSTOM',
              branch: o.branch || '',
              entityId: o.studentId || o.leadId || '',
              channel: 'WA_ME'
            })
          }).catch(function () {});
        };
        if (isFeeTpl) {
          fetch('/api/v10777/wa-template-check', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: getViewerEmail(),
              branch: o.branch || '',
              templateId: (selectedTplObj && selectedTplObj.id) || 'STU_FEE_CONFIRM_BO',
              isFeeReceipt: true,
              amountRs: o.amountRs || 0,
              mode: o.mode || 'UPI',
              text: txt
            })
          })
            .then(function (r) { return r.json().then(function (d) { return { status: r.status, data: d }; }); })
            .then(function (res) {
              if (!res.data || !res.data.ok) {
                showErr1058('⛔ ' + ((res.data && res.data.error) || 'Blocked by Fee Acknowledgement Compliance Gate (Brand-Owned only).'));
                return;
              }
              proceedLaunch(res.data.text || txt);
            })
            .catch(function () { showErr1058('Compliance check failed. Please retry.'); });
        } else {
          proceedLaunch(txt);
        }
      };
    }

    var send10777Btn = document.getElementById('smyk1058Send10777Btn');
    if (send10777Btn) {
      send10777Btn.onclick = function () {
        var p10 = getResolvedPhone10();
        wrap.remove();
        window.open10777ChatForEntityV10777({
          studentId: o.studentId || '',
          leadId: o.leadId || '',
          leadType: ctxType === 'FRANCHISE' ? 'FRANCHISE' : 'STUDENT',
          name: o.name || 'Contact',
          branch: o.branch || '',
          mobile: p10
        });
      };
    }

    var copyBtn = document.getElementById('smyk1058CopyBtn');
    if (copyBtn) {
      copyBtn.onclick = function () {
        var p10 = getResolvedPhone10();
        var clip = (p10 ? ('+91 ' + p10 + '\n') : '') + String((msgBox && msgBox.value) || '');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(clip).then(function () { copyBtn.textContent = '✓ Copied'; setTimeout(function () { copyBtn.textContent = '📋 Copy'; }, 1800); });
        }
      };
    }

    var callBtn = document.getElementById('smyk1058CallBtn');
    if (callBtn) {
      callBtn.onclick = function () {
        var p10 = getResolvedPhone10();
        if (!p10) { showErr1058('Enter a valid 10-digit Indian mobile number to call.'); return; }
        window.location.href = 'tel:+91' + p10;
      };
    }
  };

  // Delegated click handler: clicking any [data-wa-phone], tel: link, or 10-digit Indian phone cell opens WhatsApp Quick-Send Popover
  if (!window.__smyk1058PhoneClickBound) {
    window.__smyk1058PhoneClickBound = true;
    document.addEventListener('click', function (ev) {
      var target = ev.target;
      if (!target || (target.closest && target.closest('#smyk1058WaQuickPopover'))) return;
      var waEl = target.closest ? target.closest('[data-wa-phone]') : null;
      if (waEl) {
        ev.preventDefault();
        ev.stopPropagation();
        window.openWhatsAppQuickSendPopoverV1058({
          phone: waEl.getAttribute('data-wa-phone'),
          name: waEl.getAttribute('data-wa-name') || '',
          branch: waEl.getAttribute('data-wa-branch') || '',
          course: waEl.getAttribute('data-wa-course') || '',
          city: waEl.getAttribute('data-wa-city') || '',
          context: waEl.getAttribute('data-wa-context') || '',
          templateId: waEl.getAttribute('data-wa-template') || '',
          pdfUrl: waEl.getAttribute('data-wa-pdf') || '',
          studentId: waEl.getAttribute('data-student-id') || '',
          leadId: waEl.getAttribute('data-lead-id') || ''
        });
        return;
      }
      var telEl = target.closest ? target.closest('a[href^="tel:"]') : null;
      if (telEl) {
        var p10 = normalizePhone10V1058(telEl.getAttribute('href'));
        if (p10) {
          ev.preventDefault();
          ev.stopPropagation();
          window.openWhatsAppQuickSendPopoverV1058({ phone: p10, name: telEl.getAttribute('title') || '' });
        }
        return;
      }
      if (target.tagName === 'TD' || target.tagName === 'SPAN' || target.tagName === 'CODE') {
        var txt = String(target.textContent || '').trim();
        if (/^(\+?91[\s-]?)?[6-9]\d{9}$/.test(txt)) {
          var norm10 = normalizePhone10V1058(txt);
          if (norm10) {
            var activeTabLow = String((window.STATE && window.STATE.activeTab) || '').toUpperCase();
            window.openWhatsAppQuickSendPopoverV1058({
              phone: norm10,
              context: activeTabLow === 'FRANCHISE' ? 'FRANCHISE' : (activeTabLow === 'HIRING' || activeTabLow === 'HR' ? 'STAFF' : 'STUDENT')
            });
          }
        }
      }
    }, false);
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
    // CLS=0: Event-driven sync on stage-rendered frame only (zero 8s polling interval DOM mutations)
    var raf1049 = null;
    window.addEventListener('samyak:stage-rendered', function () {
      if (raf1049) cancelAnimationFrame(raf1049);
      raf1049 = requestAnimationFrame(syncNavPillsV1049);
    });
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
      title: 'Student Leads & Enquiries Queue (Hot Follow-Ups)',
      subtitle: 'Leads → Meritto / Walk-in / Voice AI Student Enquiries',
      badge: 'Student Leads',
      requiredTab: 'LEADS',
      canAccess: function (ctx) { return ctx.isCmd || !window.isFranchiseTeamMemberUi(); },
      keywords: 'leads enquiry inquiries follow up calling meritto hot lead walkin student',
      run: function () { jumpToTabSubtabV1051('LEADS'); }
    },
    {
      id: 'FRANCHISE_B2B_LEADS_CRM',
      icon: '🤝',
      title: 'Franchise B2B Leads CRM (Team-Wide Pipeline)',
      subtitle: 'Franchise → All Franchise / Investor B2B Inquiries & Meritto Pipeline',
      badge: 'Franchise Leads',
      allowAlways: true,
      canAccess: function (ctx) { return ctx.isCmd || window.isFranchiseTeamMemberUi(); },
      keywords: 'franchise b2b leads investor inquiry meritto territory dev komal karan gautam shilpa',
      run: function () { jumpToTabSubtabV1051('FRANCHISE', 'FRANCHISE_LEADS_CRM'); }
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
      title: '10777 WhatsApp Chat Inbox (+91 74138 10777)',
      subtitle: 'Live Multi-Branch WhatsApp Inbox · Reply, Templates, Assign & Student 360',
      badge: '10777 Chat',
      chipLabel: '10777 Chat',
      allowAlways: true,
      canAccess: function () { return window.isV10777ChatPermittedUi(); },
      keywords: 'whatsapp 10777 chat inbox messages reply template student lead franchise',
      run: function () { window.open10777ChatInboxV10777(); }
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
    // v12.1.70: one search in flight per person; the latest text runs when it returns (was: 130 ms + no limit →
    // six overlapping 9 s searches while typing "vanshika", which also slowed /health for everyone on that instance).
    __alStateV1051.spotlightTimer = setTimeout(function runSpotV12170() {
      if (__alStateV1051.spotBusyV12170) { __alStateV1051.spotPendingV12170 = true; return; }
      if (__alStateV1051.lastQuery !== q) return;
      __alStateV1051.spotBusyV12170 = true;
      var doneV12170 = function () {
        __alStateV1051.spotBusyV12170 = false;
        if (__alStateV1051.spotPendingV12170) { __alStateV1051.spotPendingV12170 = false; queryActionLauncherV1051(__alStateV1051.lastQuery); }
      };
      var em = getViewerEmail();
      var url = '/api/v76/spotlight?q=' + encodeURIComponent(q) + (em ? '&email=' + encodeURIComponent(em) : '');
      fetch(url)
        .then(function (r) { return r.json(); })
        .then(function (d) {
          doneV12170();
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
        .catch(function () { doneV12170(); });
    }, 350);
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
