/* =========================================================================
   SAMYAK v4.7.0 — JOYFUL OWNERSHIP RING, SMART COPILOT & APPRECIATION WALL
   (Purely additive atop v4.6.1 + v4.5.5 + v4.3.2 — Zero schema or top-bar touch)
   ========================================================================= */
(function() {
  if (window.__smykJoyfulOwnershipV47Loaded) return;
  if (window.location && String(window.location.search || '').indexOf('classic_ui=1') !== -1) return;
  window.__smykJoyfulOwnershipV47Loaded = true;

  var S47 = {
    loaded: false,
    compact: true, /* v4.9.0: Default to slim 1-line compact bar so Home screen fits all tabs & work! */
    kudosIdx: 0,
    viewer: { firstName: 'Champion', staffName: 'Samyak Team', branch: 'Samyak Center', roleBucket: 'COUNSELOR', isCmd: false },
    ownership: {
      ownershipPct: 0,
      doneMissions: [],
      missions: [],
      callsCount: 0,
      verificationsCount: 0,
      revenueEntriesCount: 0,
      certsOrCareCount: 0,
      momentumPts: 0,
      streakDays: 1
    },
    appreciations: [],
    staffOptions: []
  };

  try {
    var savedC47 = localStorage.getItem('smyk47_compact'); S47.compact = (savedC47 === null) ? true : (savedC47 === '1');
  } catch (_e) {}

  function esc47(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getCreds47() {
    try {
      if (typeof window.getAuthCreds === 'function') {
        var c = window.getAuthCreds();
        if (c && (c.sessionToken || c.email)) return c;
      }
      if (window.state && window.state.creds && (window.state.creds.sessionToken || window.state.creds.email)) {
        return window.state.creds;
      }
      var raw = localStorage.getItem('samyak_portal_session_v1');
      if (raw && raw.charAt(0) === '{') return JSON.parse(raw);
      return {
        sessionToken: localStorage.getItem('sessionToken') || '',
        email: (window.state && window.state.user && window.state.user.email) || localStorage.getItem('samyak_portal_email_v1') || ''
      };
    } catch (_e) {
      return { sessionToken: '', email: '' };
    }
  }

  function postRpc47(fnName, payloadArgs, cb) {
    if (window.__SMYK_STUDIO_STANDALONE_V47__) {
      if (typeof window.__handleStudioLocalRpc47 === 'function') {
        window.__handleStudioLocalRpc47(fnName, payloadArgs, cb);
      }
      return;
    }
    var endpoint = '/api/v34/' + 'rpc/' + encodeURIComponent(fnName);
    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ fnName: fnName, args: payloadArgs })
    })
      .then(function(r) { return r.json(); })
      .then(function(j) {
        if (cb) cb(j && (j.rpcResult || j));
      })
      .catch(function() { if (cb) cb(null); });
  }

  function greetingByIstHour47() {
    var d = new Date(Date.now() + 19800000);
    var h = d.getUTCHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  }

  function playGentleChime47() {
    try {
      if (localStorage.getItem('smyk38_mute_chime') === '1') return;
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      var ctx = new AudioCtx();
      var notes = [587.33, 739.99, 880.0, 1174.66]; // D5 - F#5 - A5 - D6 sunlit major chord
      for (var i = 0; i < notes.length; i++) {
        (function(f, idx) {
          var osc = ctx.createOscillator();
          var g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, ctx.currentTime + idx * 0.07);
          g.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.07);
          g.gain.exponentialRampToValueAtTime(0.11, ctx.currentTime + idx * 0.07 + 0.025);
          g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + idx * 0.07 + 0.45);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(ctx.currentTime + idx * 0.07);
          osc.stop(ctx.currentTime + idx * 0.07 + 0.48);
        })(notes[i], i);
      }
    } catch (_e) {}
  }

  function fireHorizonConfetti47() {
    try {
      var cv = document.createElement('canvas');
      cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483647;';
      cv.width = window.innerWidth || 1200;
      cv.height = window.innerHeight || 800;
      document.body.appendChild(cv);
      var ctx = cv.getContext('2d');
      var cols = ['#059669', '#0284c7', '#f59e0b', '#0d9488', '#4f46e5', '#eab308'];
      var pts = [];
      for (var i = 0; i < 110; i++) {
        pts.push({
          x: cv.width * (0.2 + Math.random() * 0.6),
          y: cv.height * 0.35,
          vx: (Math.random() - 0.5) * 16,
          vy: -Math.random() * 14 - 5,
          sz: 6 + Math.random() * 6,
          c: cols[i % cols.length],
          r: Math.random() * 6.2,
          vr: (Math.random() - 0.5) * 0.22
        });
      }
      var fr = 0;
      function step() {
        fr++;
        ctx.clearRect(0, 0, cv.width, cv.height);
        for (var j = 0; j < pts.length; j++) {
          var p = pts[j];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.35;
          p.r += p.vr;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.r);
          ctx.fillStyle = p.c;
          ctx.fillRect(-p.sz / 2, -p.sz / 2, p.sz, p.sz * 0.62);
          ctx.restore();
        }
        if (fr < 100) requestAnimationFrame(step);
        else if (cv.parentNode) cv.parentNode.removeChild(cv);
      }
      requestAnimationFrame(step);
    } catch (_e) {}
  }

  function showFeelGoodToast47(msg, kind) {
    if (typeof window.showSmyk38Toast === 'function') {
      window.showSmyk38Toast(msg, kind || 'ok');
      return;
    }
    if (typeof window.showToast === 'function') {
      window.showToast(msg, kind === 'err' ? 'error' : 'success');
    }
  }

  // Recompute Ownership Ring % cleanly
  function recomputeOwnershipPct47() {
    var ms = S47.ownership.missions || [];
    var dn = S47.ownership.doneMissions || [];
    if (!ms.length) return 0;
    var doneCnt = 0;
    for (var i = 0; i < ms.length; i++) {
      if (dn.indexOf(ms[i].id) !== -1) doneCnt++;
    }
    var base = Math.round((doneCnt / ms.length) * 100);
    if (base === 0 && S47.ownership.momentumPts > 0) {
      return Math.min(30, Math.max(10, Math.floor(S47.ownership.momentumPts / 3)));
    }
    return Math.min(100, base);
  }

  function mountAndRenderStrip47() {
    var creds = getCreds47();
    if (!window.__SMYK_STUDIO_STANDALONE_V47__ && (!creds || (!creds.sessionToken && !creds.email))) return;

    var strip = document.getElementById('smyk47OwnershipStrip');
    if (!strip) {
      var anchor = document.querySelector('#smyk38TopSmartBar, #smyk432SubTabDeck, .sub-nav, header');
      if (!anchor || !anchor.parentElement) return;
      strip = document.createElement('section');
      strip.id = 'smyk47OwnershipStrip';
      anchor.parentElement.insertBefore(strip, anchor.nextSibling);
    }

    strip.className = S47.compact ? 'compact' : '';
    var pct = recomputeOwnershipPct47();
    S47.ownership.ownershipPct = pct;
    var r = 19;
    var circ = Math.round(2 * Math.PI * r * 10) / 10;
    var dashOff = Math.round(circ * (1 - pct / 100) * 10) / 10;

    var missions = S47.ownership.missions || [];
    var doneList = S47.ownership.doneMissions || [];
    var doneCnt = missions.filter(function(m) { return doneList.indexOf(m.id) !== -1; }).length;

    var latestKudos = S47.appreciations.length
      ? S47.appreciations[S47.kudosIdx % S47.appreciations.length]
      : null;

    strip.innerHTML =
      '<div class="smyk47-top-row">' +
        '<div class="smyk47-greet-wrap">' +
          '<div class="smyk47-ring-box" onclick="window.openPrideWrapUpModal47()" title="Click to view your Daily Pride & Accomplishment Summary">' +
            '<svg width="48" height="48" viewBox="0 0 48 48">' +
              '<circle cx="24" cy="24" r="' + r + '" fill="none" stroke="#cbd5e1" stroke-width="4.5"></circle>' +
              '<circle cx="24" cy="24" r="' + r + '" fill="none" stroke="' + (pct >= 100 ? '#059669' : '#0284c7') + '" stroke-width="4.5" stroke-linecap="round" transform="rotate(-90 24 24)" stroke-dasharray="' + circ + '" stroke-dashoffset="' + dashOff + '"></circle>' +
            '</svg>' +
            '<div class="smyk47-ring-lbl">' + pct + '%</div>' +
          '</div>' +
          '<div>' +
            '<div class="smyk47-greet-title">' +
              '<span>' + greetingByIstHour47() + ', ' + esc47(S47.viewer.firstName || 'Champion') + '!</span>' +
              '<span class="smyk47-streak-pill">🔥 ' + (S47.ownership.streakDays || 1) + '-Day Momentum • +' + (S47.ownership.momentumPts || 0) + ' Pts</span>' +
              (pct >= 100 ? '<span style="padding:2px 9px;border-radius:999px;background:#d1fae5;color:#065f46;font-size:11px;font-weight:900;">🌟 100% Day Complete!</span>' : '') +
            '</div>' +
            '<div class="smyk47-greet-sub">' +
              'Your Smart Ownership Focus (' + doneCnt + '/' + missions.length + ' complete) • ' +
              'Calls: <strong>' + S47.ownership.callsCount + '</strong> • ' +
              'Verified/Care: <strong>' + (S47.ownership.verificationsCount + S47.ownership.certsOrCareCount) + '</strong> • ' +
              'Admissions/Fees: <strong>' + S47.ownership.revenueEntriesCount + '</strong>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="smyk47-btn-row">' +
          '<button type="button" class="smyk47-btn honey" onclick="window.openAppreciationWallModal47()">👏 Appreciate (' + S47.appreciations.length + ')</button>' +
          '<button type="button" class="smyk47-btn sky" onclick="window.openPrideWrapUpModal47()">🏅 My Wins Today</button>' +
          '<button type="button" class="smyk47-btn" onclick="window.toggleOwnershipStripCompact47()">' + (S47.compact ? '▾ Expand Focus' : '▴ Compact') + '</button>' +
        '</div>' +
      '</div>' +

      '<div class="smyk47-missions-grid">' +
        missions.map(function(m) {
          var isDone = doneList.indexOf(m.id) !== -1;
          return '<div class="smyk47-mission-card' + (isDone ? ' done' : '') + '">' +
            '<div style="display:flex;align-items:flex-start;gap:9px;flex:1;">' +
              '<button type="button" class="smyk47-mcheck" onclick="window.toggleDailyMission47(\'' + esc47(m.id) + '\')" title="Mark completed">' + (isDone ? '✓' : '') + '</button>' +
              '<div>' +
                '<div style="font-size:13px;font-weight:800;color:#0f172a;' + (isDone ? 'text-decoration:line-through;color:#047857;' : '') + '">' + m.icon + ' ' + esc47(m.title) + '</div>' +
                '<div style="font-size:11.5px;color:#475569;margin-top:2px;">' + esc47(m.sub) + '</div>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="smyk47-btn" style="padding:5px 9px;font-size:11px;" onclick="window.jumpFromMission47(\'' + esc47(m.jump) + '\')">Go &rarr;</button>' +
          '</div>';
        }).join('') +
      '</div>' +

      (latestKudos
        ? '<div class="smyk47-kudos-ticker">' +
            '<div><strong>' + esc47(latestKudos.badgeLabel) + '</strong> to <strong>' + esc47(latestKudos.toName) + '</strong>: "' + esc47(latestKudos.message) + '" — <em>' + esc47(latestKudos.fromName) + '</em></div>' +
            '<div style="display:flex;gap:6px;">' +
              '<button type="button" class="smyk47-btn" style="padding:3px 8px;font-size:11px;" onclick="window.nextKudosTicker47()">↻ Next</button>' +
              '<button type="button" class="smyk47-btn" style="padding:3px 8px;font-size:11px;" onclick="window.openAppreciationWallModal47()">Send High-Five 👏</button>' +
            '</div>' +
          '</div>'
        : '');
  }

  window.toggleOwnershipStripCompact47 = function() {
    S47.compact = !S47.compact;
    try { localStorage.setItem('smyk47_compact', S47.compact ? '1' : '0'); } catch (_e) {}
    mountAndRenderStrip47();
  };

  window.nextKudosTicker47 = function() {
    S47.kudosIdx = (S47.kudosIdx + 1) % Math.max(1, S47.appreciations.length);
    mountAndRenderStrip47();
  };

  window.toggleDailyMission47 = function(missionId) {
    var cur = S47.ownership.doneMissions || [];
    var exists = cur.indexOf(missionId) !== -1;
    if (exists) {
      S47.ownership.doneMissions = cur.filter(function(x) { return x !== missionId; });
    } else {
      S47.ownership.doneMissions = cur.concat([missionId]);
      S47.ownership.momentumPts = (S47.ownership.momentumPts || 0) + 10;
    }
    var newPct = recomputeOwnershipPct47();
    mountAndRenderStrip47();
    if (!exists && newPct >= 100) {
      fireHorizonConfetti47();
      playGentleChime47();
      showFeelGoodToast47('🌟 100% Daily Ownership Complete, ' + S47.viewer.firstName + '! You crushed all 3 core goals today!', 'ok');
    } else if (!exists) {
      showFeelGoodToast47('✨ Great ownership step, ' + S47.viewer.firstName + '! (+10 Momentum)', 'ok');
    }
    postRpc47('recordJoyfulMomentumStepV47', [getCreds47(), { stepType: 'MISSION', missionId: missionId, toggleOff: exists }]);
  };

  window.jumpFromMission47 = function(jumpKey) {
    if (jumpKey === 'SEND_KUDOS') {
      window.openAppreciationWallModal47();
      return;
    }
    if (jumpKey === 'FIN_APPROVALS' && typeof window.openActionsAndFixesDrawerV45 === 'function') {
      window.openActionsAndFixesDrawerV45('FIN_APPROVALS');
      return;
    }
    if (jumpKey === 'CORRECTIONS' && typeof window.openActionsAndFixesDrawerV45 === 'function') {
      window.openActionsAndFixesDrawerV45('CORRECTIONS');
      return;
    }
    if (jumpKey === 'WORKBENCH') {
      if (typeof window.openComplianceSelfServiceV277 === 'function') window.openComplianceSelfServiceV277();
      else if (typeof window.openActionsAndFixesDrawerV45 === 'function') window.openActionsAndFixesDrawerV45('FLAGS');
      return;
    }
    if (jumpKey === 'HISAB' && typeof window.openMumbaiHisabKitab37 === 'function') {
      window.openMumbaiHisabKitab37();
      return;
    }
    if (jumpKey === 'DUE_FEE' && typeof window.openFastRevenueForm38 === 'function') {
      window.openFastRevenueForm38('due_fee');
      return;
    }
    if (jumpKey === 'HIRING' && typeof window.selectFormByKeyV92 === 'function') {
      if (typeof window.switchWorkspace === 'function') window.switchWorkspace('forms');
      setTimeout(function() { window.selectFormByKeyV92('hiring'); }, 40);
      return;
    }
    if (jumpKey === 'ONBOARDING') {
      if (typeof window.openSamyakHrOnboardingHqV473 === 'function') window.openSamyakHrOnboardingHqV473('QUEUE');
      else if (typeof window.smykNavigateAtomicV461 === 'function') window.smykNavigateAtomicV461('hq', 'ONBOARDING_HQ');
      return;
    }
    if (jumpKey === 'PULSE') {
      if (typeof window.openSamyakHrOnboardingHqV473 === 'function') window.openSamyakHrOnboardingHqV473('ATT_PAY');
      else if (typeof window.switchWorkspace === 'function') window.switchWorkspace('attendance');
      return;
    }
    if (typeof window.switchWorkspace === 'function') {
      if (jumpKey === 'LEADS') window.switchWorkspace('leads');
      else if (jumpKey === 'CLASSROOM') window.switchWorkspace('classroom');
      else window.switchWorkspace('ops');
    }
  };

  // Record micro-delight on real actions across every role!
  window.triggerJoyfulActionStep47 = function(stepType, customPraise) {
    var pts = stepType === 'REVENUE' ? 40 : (stepType === 'CARE' ? 15 : (stepType === 'VERIFY' ? 10 : 5));
    S47.ownership.momentumPts = (S47.ownership.momentumPts || 0) + pts;
    if (stepType === 'CALL') S47.ownership.callsCount++;
    else if (stepType === 'VERIFY') S47.ownership.verificationsCount++;
    else if (stepType === 'REVENUE') S47.ownership.revenueEntriesCount++;
    else if (stepType === 'CARE') S47.ownership.certsOrCareCount++;

    mountAndRenderStrip47();
    if (stepType === 'REVENUE' || stepType === 'CARE') {
      fireHorizonConfetti47();
      playGentleChime47();
    }
    var defaultMsgs = {
      CALL: '📞 Caring follow-up logged, ' + S47.viewer.firstName + '! Every student call builds 5-star trust (+5 Pts)',
      VERIFY: '🛡️ Clean ledger win, ' + S47.viewer.firstName + '! 1 fewer open discrepancy across Samyak (+10 Pts)',
      CARE: '🎓 Proud student-first moment! Fast trainer & certificate care creates lifelong fans (+15 Pts)',
      REVENUE: '🏆 Boom! Revenue win recorded — thank you for powering Samyak forward (+40 Pts)!'
    };
    showFeelGoodToast47(customPraise || defaultMsgs[stepType] || '✨ Great step completed!', 'ok');
    postRpc47('recordJoyfulMomentumStepV47', [getCreds47(), { stepType: stepType }]);
  };

  // Passively observe real portal RPC completions without touching any existing handler!
  var origFetch47 = window.fetch;
  if (typeof origFetch47 === 'function' && !window.__smyk47FetchObserved && !window.__SMYK_STUDIO_STANDALONE_V47__) {
    window.__smyk47FetchObserved = true;
    window.fetch = function(url) {
      var u = String(url || '');
      return origFetch47.apply(this, arguments).then(function(resp) {
        if (resp && resp.ok) {
          if (/auditAndAllowSingleMobileReveal|saveLeadsCrm|batchSaveLeadsCrm/.test(u)) {
            window.triggerJoyfulActionStep47('CALL');
          } else if (/resolveComplianceFlag|submitComplianceSolutionAction|resolveOrReviewAccountsIssue|decideFinancialChangeRequest|processCorrectionDecision/.test(u)) {
            window.triggerJoyfulActionStep47('VERIFY');
          } else if (/approveAndIssueCertPortal|saveDailyBatchAttendanceAndNote/.test(u)) {
            window.triggerJoyfulActionStep47('CARE');
          } else if (/submitSmartAdmissionEntry|submitUnrestrictedDueFeeEntry/.test(u)) {
            S47.ownership.revenueEntriesCount++;
            S47.ownership.momentumPts += 40;
            mountAndRenderStrip47();
          }
        }
        return resp;
      });
    };
  }

  // Passive Smart Career Upgrade Hint below #adCourse (NEVER modifies the <select> itself!)
  function attachPassiveSmartCourseUpgradeHint47() {
    document.addEventListener('change', function(ev) {
      var t = ev && ev.target;
      if (!t || t.id !== 'adCourse') return;
      var val = String(t.value || '').toLowerCase();
      var tipEl = document.getElementById('smyk47SmartCourseTip');
      if (!tipEl && t.parentElement) {
        tipEl = document.createElement('div');
        tipEl.id = 'smyk47SmartCourseTip';
        tipEl.className = 'smyk47-smart-tip';
        t.parentElement.appendChild(tipEl);
      }
      if (!tipEl) return;
      if (/tally|excel|basic/.test(val) && !/cap|diploma|adca/.test(val)) {
        tipEl.style.display = 'block';
        tipEl.innerHTML = '💡 <strong>Smart Counselor Tip:</strong> Students picking single Tally/Excel upgrade smoothly to <strong>CAP (Accounts + GST + Adv Excel MIS)</strong> when shown 1–2 month salary fee recovery + 0% EMI!';
      } else if (/python|c\+\+|java|web/.test(val) && !/full stack|data science|diploma/.test(val)) {
        tipEl.style.display = 'block';
        tipEl.innerHTML = '💡 <strong>Smart Counselor Tip:</strong> Show the <strong>PLUS Career Track or 1-Year Job Diploma</strong> (8M Lab + 4M Internship + 3 Interviews + Free Spoken English on ₹10k+ courses)!';
      } else if (/digital marketing|seo/.test(val)) {
        tipEl.style.display = 'block';
        tipEl.innerHTML = '💡 <strong>Smart Counselor Tip:</strong> Highlight our <strong>50+ GenAI Prompts + Live Ad Dashboard</strong> — and invite parents to see our 3,179+ employer placement network!';
      } else {
        tipEl.style.display = 'none';
      }
    });
  }

  // Appreciation Wall & 1-Tap Kudos Sender Modal
  var BADGES_47 = [
    ['STAR_CLOSER', '🌟 Star Closer & Counselor'],
    ['STUDENT_CARE', '🤝 5-Star Student Care Hero'],
    ['ZERO_ERROR', '⚡ Zero-Error Speed Pro'],
    ['CLEAN_LEDGER', '🛡️ Clean Accounts Champion'],
    ['MENTOR_PRIDE', '🎓 Inspiring Faculty Mentor']
  ];

  window.openAppreciationWallModal47 = function() {
    var m = document.getElementById('smyk47AppreciationModal');
    if (!m) {
      m = document.createElement('div');
      m.id = 'smyk47AppreciationModal';
      m.className = 'smyk47-modal-bg';
      m.onclick = function(ev) { if (ev.target === m) m.style.display = 'none'; };
      document.body.appendChild(m);
    }
    m.style.display = 'flex';
    var staffDatalist = (S47.staffOptions || []).map(function(s) {
      return '<option value="' + esc47(s.name) + '">' + esc47(s.branch) + '</option>';
    }).join('');

    m.innerHTML =
      '<div class="smyk47-modal-card">' +
        '<div style="padding:18px 22px;background:linear-gradient(135deg,#0f766e 0%,#0284c7 100%);color:#fff;display:flex;justify-content:space-between;align-items:center;">' +
          '<div>' +
            '<div style="font-size:18px;font-weight:900;">👏 Samyak Appreciation &amp; High-Five Wall</div>' +
            '<div style="font-size:12.5px;opacity:0.92;margin-top:2px;">Celebrate great work, student care, and zero-error ownership across our 205+ centers!</div>' +
          '</div>' +
          '<button type="button" onclick="document.getElementById(\'smyk47AppreciationModal\').style.display=\'none\'" style="border:none;background:rgba(255,255,255,0.2);color:#fff;border-radius:999px;width:32px;height:32px;font-weight:900;cursor:pointer;">✕</button>' +
        '</div>' +

        '<div style="padding:18px 22px;">' +
          '<div style="background:#fffbeb;border:1.5px solid #fcd34d;border-radius:14px;padding:14px 16px;margin-bottom:16px;">' +
            '<div style="font-size:13.5px;font-weight:900;color:#92400e;margin-bottom:8px;">' +
              (S47.viewer.isCmd ? '🏅 Send a Golden CMD Appreciation Seal' : '✨ Send a 10-Second Appreciation Badge to a Teammate') +
            '</div>' +
            '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:9px;">' +
              '<div><label style="font-size:11.5px;font-weight:800;color:#475569;">Teammate or Center Name *</label>' +
                '<input id="kudosToName47" list="smyk47StaffList" placeholder="Type name or branch..." style="width:100%;margin-top:3px;padding:8px 10px;border-radius:9px;border:1.5px solid #cbd5e1;box-sizing:border-box;">' +
                '<datalist id="smyk47StaffList">' + staffDatalist + '</datalist></div>' +
              '<div><label style="font-size:11.5px;font-weight:800;color:#475569;">Recognition Badge</label>' +
                '<select id="kudosBadge47" style="width:100%;margin-top:3px;padding:8px 10px;border-radius:9px;border:1.5px solid #cbd5e1;box-sizing:border-box;">' +
                  BADGES_47.map(function(b) { return '<option value="' + b[0] + '|' + esc47(b[1]) + '">' + esc47(b[1]) + '</option>'; }).join('') +
                '</select></div>' +
            '</div>' +
            '<div style="margin-top:9px;display:flex;gap:8px;flex-wrap:wrap;">' +
              '<input id="kudosMsg47" type="text" placeholder="Write 1 warm line (e.g. Superb student care & clean fee receipts today!)" style="flex:1;min-width:220px;padding:8px 10px;border-radius:9px;border:1.5px solid #cbd5e1;box-sizing:border-box;">' +
              '<button type="button" class="smyk47-btn honey" onclick="window.submitKudosNow47()">Send Appreciation 👏</button>' +
            '</div>' +
          '</div>' +

          '<div style="font-size:13px;font-weight:900;color:#0f172a;margin-bottom:8px;">Recent Team &amp; CMD Appreciations</div>' +
          '<div style="display:flex;flex-direction:column;gap:9px;max-height:300px;overflow-y:auto;">' +
            (S47.appreciations || []).map(function(k) {
              return '<div style="border-radius:12px;padding:11px 14px;border:1.5px solid ' + (k.isCmdGolden ? '#fbbf24' : '#e2e8f0') + ';background:' + (k.isCmdGolden ? '#fffbeb' : '#f8fafc') + ';">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
                  '<span style="font-size:12px;font-weight:900;color:' + (k.isCmdGolden ? '#b45309' : '#0f766e') + ';">' + esc47(k.badgeLabel) + ' &rarr; ' + esc47(k.toName) + '</span>' +
                  '<span style="font-size:11px;color:#64748b;font-weight:700;">From ' + esc47(k.fromName) + '</span>' +
                '</div>' +
                '<div style="font-size:13px;color:#1e293b;margin-top:4px;line-height:1.45;">"' + esc47(k.message) + '"</div>' +
              '</div>';
            }).join('') +
          '</div>' +
        '</div>' +
      '</div>';
  };

  window.submitKudosNow47 = function() {
    var toNm = String((document.getElementById('kudosToName47') || {}).value || '').trim();
    var bRaw = String((document.getElementById('kudosBadge47') || {}).value || 'STAR_CLOSER|🌟 Star Closer').split('|');
    var msg = String((document.getElementById('kudosMsg47') || {}).value || '').trim();
    if (!toNm || msg.length < 4) {
      showFeelGoodToast47('Please enter a teammate/branch name and a short appreciation note!', 'err');
      return;
    }
    postRpc47('sendTeamAppreciationKudosV47', [getCreds47(), {
      toName: toNm,
      badgeKey: bRaw[0],
      badgeLabel: bRaw[1] || bRaw[0],
      message: msg
    }], function(res) {
      if (res && res.ok && res.kudos) {
        S47.appreciations.unshift(res.kudos);
        S47.kudosIdx = 0;
        fireHorizonConfetti47();
        playGentleChime47();
        showFeelGoodToast47('👏 Appreciation sent to ' + toNm + '!', 'ok');
        mountAndRenderStrip47();
        window.openAppreciationWallModal47();
      }
    });
  };

  // Evening / Anytime "My Wins Today" Pride Wrap-Up Card
  window.openPrideWrapUpModal47 = function() {
    var m = document.getElementById('smyk47WrapModal');
    if (!m) {
      m = document.createElement('div');
      m.id = 'smyk47WrapModal';
      m.className = 'smyk47-modal-bg';
      m.onclick = function(ev) { if (ev.target === m) m.style.display = 'none'; };
      document.body.appendChild(m);
    }
    var pct = recomputeOwnershipPct47();
    m.style.display = 'flex';
    m.innerHTML =
      '<div class="smyk47-modal-card" style="max-width:520px;">' +
        '<div style="padding:22px 24px;background:linear-gradient(135deg,#065f46 0%,#0d9488 55%,#0284c7 100%);color:#fff;text-align:center;position:relative;">' +
          '<button type="button" onclick="document.getElementById(\'smyk47WrapModal\').style.display=\'none\'" style="position:absolute;top:12px;right:14px;border:none;background:rgba(255,255,255,0.2);color:#fff;border-radius:999px;width:30px;height:30px;font-weight:900;cursor:pointer;">✕</button>' +
          '<div style="font-size:38px;">🏅✨</div>' +
          '<div style="font-size:11.5px;font-weight:900;letter-spacing:0.04em;color:#fde047;margin-top:4px;">YOUR DAILY OWNERSHIP &amp; IMPACT SUMMARY</div>' +
          '<h3 style="margin:6px 0 4px;font-size:21px;font-weight:900;">Thank You, ' + esc47(S47.viewer.firstName || 'Champion') + '!</h3>' +
          '<p style="margin:0;font-size:13px;opacity:0.93;">Every student call, clean receipt, and caring check-in makes Samyak #1.</p>' +
        '</div>' +
        '<div style="padding:20px 24px;">' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">' +
            '<div style="background:#f0fdfa;border:1px solid #99f6e4;border-radius:12px;padding:12px;text-align:center;"><div style="font-size:22px;font-weight:900;color:#0f766e;">' + pct + '%</div><div style="font-size:11.5px;color:#475569;font-weight:700;">Daily Ownership Ring</div></div>' +
            '<div style="background:#fffbeb;border:1px solid #fde68a;border-radius:12px;padding:12px;text-align:center;"><div style="font-size:22px;font-weight:900;color:#b45309;">+' + (S47.ownership.momentumPts || 0) + '</div><div style="font-size:11.5px;color:#475569;font-weight:700;">Momentum Points Today</div></div>' +
            '<div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:12px;text-align:center;"><div style="font-size:22px;font-weight:900;color:#1d4ed8;">' + (S47.ownership.callsCount || 0) + '</div><div style="font-size:11.5px;color:#475569;font-weight:700;">Caring Student Calls</div></div>' +
            '<div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:12px;padding:12px;text-align:center;"><div style="font-size:22px;font-weight:900;color:#047857;">' + ((S47.ownership.revenueEntriesCount || 0) + (S47.ownership.verificationsCount || 0) + (S47.ownership.certsOrCareCount || 0)) + '</div><div style="font-size:11.5px;color:#475569;font-weight:700;">Admissions, Proofs &amp; Certs</div></div>' +
          '</div>' +
          '<div style="margin-top:16px;display:flex;gap:8px;justify-content:center;">' +
            '<button type="button" class="smyk47-btn honey" onclick="document.getElementById(\'smyk47WrapModal\').style.display=\'none\';window.openAppreciationWallModal47();">👏 Appreciate a Teammate</button>' +
            '<button type="button" class="smyk47-btn mint" onclick="document.getElementById(\'smyk47WrapModal\').style.display=\'none\';">Keep Going Strong &rarr;</button>' +
          '</div>' +
        '</div>' +
      '</div>';
  };

  window.refreshJoyfulOwnershipPulse47 = function() {
    var creds = getCreds47();
    if (!window.__SMYK_STUDIO_STANDALONE_V47__ && (!creds || (!creds.sessionToken && !creds.email))) return;
    postRpc47('getJoyfulOwnershipPulseV47', [creds], function(res) {
      if (res && res.ok) {
        S47.loaded = true;
        S47.viewer = res.viewer || S47.viewer;
        S47.ownership = res.ownership || S47.ownership;
        S47.appreciations = Array.isArray(res.appreciations) ? res.appreciations : [];
        S47.staffOptions = Array.isArray(res.staffOptions) ? res.staffOptions : [];
        mountAndRenderStrip47();
      }
    });
  };

  // Expose state helper for standalone Studio switcher
  window.__setStudioState47 = function(nextData) {
    S47.viewer = nextData.viewer;
    S47.ownership = nextData.ownership;
    S47.appreciations = nextData.appreciations;
    S47.staffOptions = nextData.staffOptions;
    mountAndRenderStrip47();
  };

  attachPassiveSmartCourseUpgradeHint47();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      setTimeout(window.refreshJoyfulOwnershipPulse47, 450);
    });
  } else {
    setTimeout(window.refreshJoyfulOwnershipPulse47, 350);
  }
  if (!window.__SMYK_STUDIO_STANDALONE_V47__) {
    setInterval(function() {
      if (!S47.loaded) window.refreshJoyfulOwnershipPulse47();
      else if (!document.getElementById('smyk47OwnershipStrip')) mountAndRenderStrip47();
    }, 8000);
  }
})();
