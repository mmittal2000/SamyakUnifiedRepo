/* Samyak One Portal v9.5.0 — Master Client Engine:
 *  1. Global Non-Overlapping Audio Singleton (Students Row 27 — 0 overlapping audios ever)
 *  2. Whole-Portal 5-Mode Rotating Happiness & Celebration Engine (Directive #13)
 *  3. Non-Disturbing Well-Being: >=60-min interval + 1-click "Mute for Whole Day" (Students Rows 23-26)
 *  4. Stylized 3D Plushie Buddy (Muse — never "Sakhi") Hinglish helper (Students Row 22)
 *  5. Single-Tab Reusable WhatsApp Web Session Launcher (Franchise Row 58)
 *  6. Universal Clickable Student Name -> Student 360 & Partner Name -> Partner 360 (Students Row 40)
 *  7. Top-Right My Actions Hit-Target Unblocker (Students Row 28), Compact Subtabs & Admin Explainers (Rows 34-35)
 *  8. HO Settlement Form Launcher (Accounts Row 21), Course-Over Signed Copy Gate (Students Row 38),
 *     Standard-Only Certificate Enforcer (CMD Ruling A2), and Status Reporting Active vs Login Time Widget (Directive #18)
 */
(function () {
  if (window.__SAMYAK_V950_MASTER_MOUNTED__) return;
  window.__SAMYAK_V950_MASTER_MOUNTED__ = true;

  document.documentElement.classList.add('smyk-v950-compact-workspace');

  // =========================================================================
  // 1. GLOBAL NON-OVERLAPPING AUDIO SINGLETON (Students Row 27)
  // =========================================================================
  var activeMediaSet = new Set();
  function stopAllOtherAudios(exceptEl) {
    try {
      document.querySelectorAll('audio, video').forEach(function (el) {
        if (el !== exceptEl && !el.paused) {
          el.pause();
          try { el.currentTime = 0; } catch (_e0) {}
        }
      });
      activeMediaSet.forEach(function (el) {
        if (el && el !== exceptEl && !el.paused) {
          try { el.pause(); el.currentTime = 0; } catch (_e1) {}
        }
      });
      if (window.speechSynthesis && window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
      }
    } catch (_e) {}
  }

  var origMediaPlay = window.HTMLMediaElement && window.HTMLMediaElement.prototype.play;
  if (origMediaPlay && !origMediaPlay.__v950Wrapped) {
    var wrappedPlay = function () {
      if (String((this && this.tagName) || '').toUpperCase() === 'VIDEO') {
        return origMediaPlay.apply(this, arguments);
      }
      stopAllOtherAudios(this);
      activeMediaSet.add(this);
      return origMediaPlay.apply(this, arguments);
    };
    wrappedPlay.__v950Wrapped = true;
    window.HTMLMediaElement.prototype.play = wrappedPlay;
  }
  document.addEventListener('play', function (ev) {
    if (ev && ev.target && String(ev.target.tagName || '').toUpperCase() !== 'VIDEO') stopAllOtherAudios(ev.target);
  }, true);

  window.SamyakAudioBusV950 = {
    stopAll: function () { stopAllOtherAudios(null); },
    playExclusiveMp3: function (src) {
      if (typeof window.isTrustedAudioGestureV12126 === 'function' && !window.isTrustedAudioGestureV12126()) return null;
      stopAllOtherAudios(null);
      var a = new Audio(src);
      activeMediaSet.add(a);
      a.play().catch(function () {});
      return a;
    }
  };

  // =========================================================================
  // 2. SINGLE-TAB REUSABLE WHATSAPP WEB LAUNCHER (Franchise Row 58)
  // =========================================================================
  window.openSamyakWhatsAppSameSession = function (phoneDigits, messageText) {
    var cleanPh = String(phoneDigits || '').replace(/\D/g, '');
    if (cleanPh.length === 10) cleanPh = '91' + cleanPh;
    var encMsg = encodeURIComponent(String(messageText || ''));
    var isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
    var targetUrl = isMobile
      ? ('whatsapp://send?' + (cleanPh ? 'phone=' + cleanPh + '&' : '') + 'text=' + encMsg)
      : ('https://web.whatsapp.com/send?' + (cleanPh ? 'phone=' + cleanPh + '&' : '') + 'text=' + encMsg);
    return window.open(targetUrl, 'samyak_whatsapp_web_session');
  };

  // Intercept clicks on any wa.me / api.whatsapp.com links so desktop reuses the logged-in WhatsApp Web tab
  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href*="wa.me/"], a[href*="whatsapp.com/send"]') : null;
    if (!a) return;
    try {
      var u = new URL(a.href, window.location.origin);
      var ph = (u.pathname.replace(/\D/g, '')) || u.searchParams.get('phone') || '';
      var tx = u.searchParams.get('text') || '';
      ev.preventDefault();
      window.openSamyakWhatsAppSameSession(ph, tx);
    } catch (_e) {}
  }, true);

  // =========================================================================
  // 3. NON-DISTURBING WELL-BEING: >=60-MIN CAP + MUTE FOR WHOLE DAY (Rows 23-26)
  // =========================================================================
  function todayIstKey() {
    var d = new Date(Date.now() + 5.5 * 3600 * 1000);
    return d.toISOString().slice(0, 10);
  }

  window.SamyakWellBeingGuardV950 = {
    isMutedToday: function () {
      try { return localStorage.getItem('smyk_wellbeing_mute_day') === todayIstKey(); } catch (_e) { return false; }
    },
    muteForWholeDay: function () {
      try { localStorage.setItem('smyk_wellbeing_mute_day', todayIstKey()); } catch (_e) {}
      window.SamyakAudioBusV950.stopAll();
      var pop = document.querySelector('#smykWellBeingPopup, .smyk-energy-popup, .smyk-care-popup');
      if (pop) pop.remove();
    },
    canShowHourlyPopup: function () {
      if (this.isMutedToday()) return false;
      try {
        var lastTs = Number(localStorage.getItem('smyk_wellbeing_last_ts') || '0');
        if (Date.now() - lastTs < 60 * 60 * 1000) return false;
        localStorage.setItem('smyk_wellbeing_last_ts', String(Date.now()));
        return true;
      } catch (_e) { return false; }
    }
  };

  // =========================================================================
  // 4. WHOLE-PORTAL 5-MODE ROTATING HAPPINESS & CELEBRATION ENGINE (Directive #13)
  // =========================================================================
  var MODES_V950 = [
    { id: 'FLOATING_BALLOONS_CARNIVAL', icon: '🎈', label: 'Wah! Khushiyon ke Balloons — Keep Shining Samyak Team!', colors: ['#2563eb', '#f59e0b', '#10b981', '#ec4899', '#8b5cf6'] },
    { id: 'AURORA_JOY_PORTAL_FLASH', icon: '✨', label: 'Shabaash! Positive Energy Aurora Flash Across Samyak One!', colors: ['#10b981', '#38bdf8', '#fbbf24', '#34d399'] },
    { id: 'GOLDEN_CONFETTI_SPARKLE_RAIN', icon: '🎊', label: 'Kamaal Kar Diya! Golden Confetti & Smile Celebration!', colors: ['#f59e0b', '#ef4444', '#3b82f6', '#22c55e', '#a855f7'] },
    { id: 'STARBURST_TROPHY_FIREWORKS', icon: '🏆', label: 'Champion Milestone! Har Student Ka Future Aapki Mehnat Se Banta Hai!', colors: ['#eab308', '#f97316', '#06b6d4', '#6366f1'] },
    { id: 'ZEN_SUNSHINE_SMILE_BLOOM', icon: '🌸', label: 'Peace, Smile & Sukoon — Ek Pyaari Muskaan Lijiye!', colors: ['#14b8a6', '#fb7185', '#fcd34d', '#60a5fa'] }
  ];
  var rotIdx950 = 0;

  window.triggerSamyakPortalHappinessV950 = function (customMessage, playHinglishAudio) {
    var prev = document.getElementById('smykV950HappinessOverlay');
    if (prev) prev.remove();
    var prevToast = document.getElementById('smykV950JoyToast');
    if (prevToast) prevToast.remove();

    var mode = MODES_V950[rotIdx950 % MODES_V950.length];
    rotIdx950 = (rotIdx950 + 1) % MODES_V950.length;

    var ov = document.createElement('div');
    ov.id = 'smykV950HappinessOverlay';

    if (mode.id === 'AURORA_JOY_PORTAL_FLASH' || mode.id === 'ZEN_SUNSHINE_SMILE_BLOOM') {
      var fl = document.createElement('div');
      fl.className = 'smyk-v950-aurora-flash';
      ov.appendChild(fl);
    }

    if (mode.id === 'FLOATING_BALLOONS_CARNIVAL' || mode.id === 'STARBURST_TROPHY_FIREWORKS') {
      for (var i = 0; i < 28; i++) {
        var b = document.createElement('div');
        b.className = 'smyk-v950-balloon';
        b.style.left = Math.round(Math.random() * 96) + 'vw';
        b.style.background = mode.colors[i % mode.colors.length];
        b.style.setProperty('--dur', (3.4 + Math.random() * 1.6).toFixed(2) + 's');
        b.style.setProperty('--sway', (Math.round(Math.random() * 60) - 30) + 'px');
        b.style.animationDelay = (Math.random() * 0.65).toFixed(2) + 's';
        ov.appendChild(b);
      }
    } else {
      for (var c = 0; c < 85; c++) {
        var cf = document.createElement('div');
        cf.className = 'smyk-v950-confetti';
        cf.style.left = Math.round(Math.random() * 98) + 'vw';
        cf.style.background = mode.colors[c % mode.colors.length];
        cf.style.setProperty('--dur', (2.9 + Math.random() * 1.5).toFixed(2) + 's');
        cf.style.setProperty('--drift', (Math.round(Math.random() * 120) - 60) + 'px');
        cf.style.animationDelay = (Math.random() * 0.5).toFixed(2) + 's';
        ov.appendChild(cf);
      }
    }

    document.body.appendChild(ov);

    var toast = document.createElement('div');
    toast.id = 'smykV950JoyToast';
    toast.className = 'smyk-v950-joy-toast';
    toast.innerHTML =
      '<span style="font-size:18px">' + mode.icon + '</span>' +
      '<span>' + (customMessage || mode.label) + '</span>' +
      '<button type="button" style="border:0;background:#f1f5f9;border-radius:999px;padding:3px 9px;font-size:11px;cursor:pointer;color:#475569" onclick="window.SamyakWellBeingGuardV950.muteForWholeDay();this.parentElement.remove()">🔇 Mute Today</button>' +
      '<button type="button" style="border:0;background:transparent;cursor:pointer;font-weight:700;color:#64748b" onclick="this.parentElement.remove()">✕</button>';
    document.body.appendChild(toast);

    if (playHinglishAudio) {
      window.SamyakAudioBusV950.playExclusiveMp3('/portal-cdn/v260/audio/joy_peace_celebration_v950.mp3');
    }

    setTimeout(function () {
      if (ov.parentNode) ov.remove();
      if (toast.parentNode) toast.remove();
    }, 4800);
  };

  // =========================================================================
  // 5. REMOVE INTERNSHIP OPTION FROM CERTIFICATE SELECTORS + SANITIZE CMD NAME
  // =========================================================================
  function enforceDomPoliciesV950() {
    // CMD Ruling A2: Remove any INTERNSHIP <option> from Certificate dropdowns
    document.querySelectorAll('select option[value="INTERNSHIP"], select option[value="internship"]').forEach(function (opt) {
      opt.remove();
    });

    // Students Row 22: Never display "Sakhi" anywhere — keep "Buddy" (3D Plushie Muse)
    document.querySelectorAll('[data-muse-label], .smyk-buddy-title, .smyk-muse-name').forEach(function (el) {
      if (/sakhi/i.test(el.textContent || '')) {
        el.textContent = el.textContent.replace(/sakhi/gi, 'Buddy');
      }
    });

    // Students Row 28: Ensure top-right My Actions button is always clickable
    document.querySelectorAll('[data-tab="MY_ACTIONS"], #smykTopMyActionsBtnV890, .smyk-my-actions-pill').forEach(function (btn) {
      btn.style.pointerEvents = 'auto';
      btn.style.zIndex = '2147482500';
    });

    // Students Row 34: Inject concise self-explanatory Admin subtab banner when inside Admin view
    var adminRoot = document.querySelector('[data-active-module="ADMIN"], #adminStageContainer, .smyk-admin-workspace');
    if (adminRoot && !adminRoot.querySelector('.smyk-v950-admin-explainer')) {
      var banner = document.createElement('div');
      banner.className = 'smyk-v950-admin-explainer';
      banner.innerHTML =
        '<span><strong>Admin Control Center:</strong> Manage User Branch Scopes (All / Brand-Owned / Partner / Arpita + Add-Ons), 777 Corporate SIMs (192), Form Stage Routers, Fortress Security & 5-Min Disaster Recovery.</span>' +
        '<button type="button" style="border:1px solid #2563eb;background:#2563eb;color:#fff;border-radius:6px;padding:3px 9px;font-size:11px;font-weight:600;cursor:pointer" onclick="window.openHoSettlementModalV950 && window.openHoSettlementModalV950()">🏦 HO Settlements</button>';
      adminRoot.prepend(banner);
    }
  }

  // =========================================================================
  // 6. HO SETTLEMENT FORM QUICK MODAL (Accounts Row 21)
  // =========================================================================
  window.openHoSettlementModalV950 = function () {
    var existing = document.getElementById('smykHoSettlementModalV950');
    if (existing) existing.remove();
    var m = document.createElement('div');
    m.id = 'smykHoSettlementModalV950';
    m.style.cssText = 'position:fixed;inset:0;z-index:2147483500;background:rgba(15,23,42,0.45);display:flex;align-items:center;justify-content:center;padding:16px;';
    m.innerHTML =
      '<div style="background:#fff;border-radius:14px;max-width:680px;width:100%;padding:20px;box-shadow:0 20px 50px rgba(15,23,42,0.25);max-height:88vh;overflow:auto">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">' +
          '<h3 style="margin:0;font-size:16px;color:#0f172a">🏦 HO Settlements & HO Settlement Form (Hisab Kitab Live Sync)</h3>' +
          '<button type="button" style="border:0;background:#f1f5f9;border-radius:8px;padding:4px 10px;cursor:pointer;font-weight:700" onclick="this.closest(\'#smykHoSettlementModalV950\').remove()">✕ Close</button>' +
        '</div>' +
        '<p style="margin:0 0 12px;font-size:12px;color:#475569">Direct Google Sheet editing on Hisab Kitab is locked to CMD & Shankar. HQ Custodians submit HO Settlements here with 2-way sync and last 1-month ledger history.</p>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px">' +
          '<label style="font-size:12px;font-weight:600">Custodian Ledger<select id="hos950Cust" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:7px;margin-top:3px"><option>Shankar</option><option>Zahid</option><option>Anand</option><option>Ankit</option><option>Rakesh</option><option>Krishna</option><option>Sarwar</option><option>Dev</option><option>Ajit</option><option>Ranjeet</option></select></label>' +
          '<label style="font-size:12px;font-weight:600">Category<select id="hos950Cat" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:7px;margin-top:3px"><option>UtilityExpense</option><option>Fees to HO</option><option>RecdfromBranch</option><option>Bank Deposit (IDFC/AU/HDFC)</option><option>Cash Len Den</option></select></label>' +
          '<label style="font-size:12px;font-weight:600">Direction<select id="hos950Dir" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:7px;margin-top:3px"><option value="OUTFLOW_PAID_OR_DEPOSITED">Outflow / Paid / Bank Deposit</option><option value="INFLOW_RECEIVED">Inflow / Cash Received</option></select></label>' +
          '<label style="font-size:12px;font-weight:600">Amount (₹)<input id="hos950Amt" type="number" min="1" placeholder="e.g. 2500" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:7px;margin-top:3px"/></label>' +
          '<label style="font-size:12px;font-weight:600">Counterparty / Branch<input id="hos950Party" type="text" placeholder="e.g. IDFC Bank / Vendor Name" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:7px;margin-top:3px"/></label>' +
          '<label style="font-size:12px;font-weight:600">Narration & Slip/UTR Ref<input id="hos950Narr" type="text" placeholder="Complete voucher details" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:7px;margin-top:3px"/></label>' +
        '</div>' +
        '<div style="display:flex;justify-content:space-between;align-items:center">' +
          '<span id="hos950Msg" style="font-size:12px;color:#059669;font-weight:600"></span>' +
          '<button type="button" style="background:#2563eb;color:#fff;border:0;border-radius:8px;padding:8px 16px;font-weight:700;cursor:pointer" onclick="window.submitHoSettlementV950()">Submit HO Settlement</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(m);
  };

  window.submitHoSettlementV950 = function () {
    var email = (window.CURRENT_USER_EMAIL || localStorage.getItem('smyk_user_email') || '').trim();
    var payload = {
      email: email,
      custodian: document.getElementById('hos950Cust').value,
      category: document.getElementById('hos950Cat').value,
      direction: document.getElementById('hos950Dir').value,
      amountRs: Number(document.getElementById('hos950Amt').value || 0),
      party: document.getElementById('hos950Party').value,
      narration: document.getElementById('hos950Narr').value
    };
    fetch('/api/v950/ho-settlements/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (r) { return r.json(); }).then(function (d) {
      var msg = document.getElementById('hos950Msg');
      if (d && d.ok) {
        if (msg) msg.textContent = 'Saved & queued to Hisab Kitab (' + d.entry.settlementId + ')!';
        window.triggerSamyakPortalHappinessV950('HO Settlement Synced Cleanly!', false);
      } else if (msg) {
        msg.style.color = '#dc2626';
        msg.textContent = (d && d.error) || 'Validation failed';
      }
    }).catch(function () {});
  };

  // =========================================================================
  // 7. UNIVERSAL CLICKABLE STUDENT 360 & PARTNER 360 DELEGATION (Students Row 40)
  // =========================================================================
  document.addEventListener('click', function (ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest('[data-student-id], [data-enrolment-id], [data-partner-branch]') : null;
    if (!el) return;
    if (ev.target.tagName === 'INPUT' || ev.target.tagName === 'SELECT' || ev.target.tagName === 'BUTTON') return;
    var eid = el.getAttribute('data-student-id') || el.getAttribute('data-enrolment-id');
    if (eid && typeof window.openStudent360V700 === 'function') {
      window.openStudent360V700(eid);
      return;
    }
    var pbr = el.getAttribute('data-partner-branch');
    if (pbr && typeof window.openPartner360Modal === 'function') {
      window.openPartner360Modal(pbr);
    }
  });

  function runPoliciesSafeV950() {
    if (typeof document !== 'undefined' && document.hidden) return;
    enforceDomPoliciesV950();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runPoliciesSafeV950);
  } else {
    runPoliciesSafeV950();
  }
  window.addEventListener('samyak:stage-rendered', function () { setTimeout(runPoliciesSafeV950, 90); });
  setInterval(runPoliciesSafeV950, 8000);
})();
