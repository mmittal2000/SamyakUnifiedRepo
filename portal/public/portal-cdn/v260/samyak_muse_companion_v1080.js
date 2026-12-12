/* Samyak One Portal v10.8.0 — "Samyak Muse" Ultra-Cute Living AI Companion, Error Doctor & Daily Task Guide
 * - Layered pastel SVG + spring-physics mascot: natural blink, cursor-tracking glossy eyes, cheek blush
 * - 4 Skins: Mochi Cloud | Agrippa Bunny-Bear | Starlight Kitty | Sage Owl
 * - 3 Modes: Standard | Mini Peek | Quiet, custom nickname, gentle Web Audio chimes toggle, drag-to-snap
 * - 6 Cycling Idle Desk Activities + 5 Reactive States (listening, thinking, speaking, error_empathy, celebrate)
 * - Strict Zero-Overlap Geometry Engine (never overlaps #smyk1063MyTodayStrip, headers, mobile nav, or modal Submit buttons)
 * - RBAC-Safe Screen/Error Observer (10-slot ring buffer + active tab + missing form fields)
 * - 5 Core Intents ("Where is...?", "How do I...?", "Why isn't this happening?", "Why this error?", "Complete this task with me")
 * - 1-Click [Take Me There] (RBAC tab switch + 3s spotlight ring) & [Watch UI Guide]
 * - Today's Guide + Custom Timed Reminders (localStorage + bell chime + toast nudge) + Talk · Learn · Teach bridge
 */
(function initSamyakMuseCompanionV1080() {
  if (typeof window === 'undefined' || window.__SMYK_MUSE_V1080_MOUNTED__) return;
  window.__SMYK_MUSE_V1080_MOUNTED__ = true;

  var PREFS_KEY = 'samyak_muse_v1080_prefs';
  var REMINDERS_KEY = 'samyak_muse_v1080_reminders';
  var TODAY_KEY_PREFIX = 'samyak_muse_v1080_today_';
  var MAX_ERROR_RING = 10;
  var SPOTLIGHT_DURATION_MS = 3000;

  var SKINS = {
    mochi_cloud: {
      id: 'mochi_cloud',
      label: 'Mochi Cloud',
      emoji: '☁️',
      bodyTop: '#FFFDF9',
      bodyBot: '#EFEAFF',
      stroke: '#C4B5FD',
      blush: '#FDA4AF',
      accent: '#6D5DFB',
      earFill: '#F5F3FF',
      innerEar: '#FBCFE8',
      tagline: 'Soft pastel cloud spirit'
    },
    agrippa_bunny_bear: {
      id: 'agrippa_bunny_bear',
      label: 'Agrippa Bunny-Bear',
      emoji: '🐰',
      bodyTop: '#FFF6EC',
      bodyBot: '#FFE4EC',
      stroke: '#F9A8D4',
      blush: '#FB7185',
      accent: '#E0569C',
      earFill: '#FFEBD6',
      innerEar: '#F9A8D4',
      tagline: 'Cozy bunny-bear desk buddy'
    },
    starlight_kitty: {
      id: 'starlight_kitty',
      label: 'Starlight Kitty',
      emoji: '🐱',
      bodyTop: '#F5F3FF',
      bodyBot: '#FCE7F3',
      stroke: '#A78BFA',
      blush: '#F472B6',
      accent: '#7C3AED',
      earFill: '#EDE9FE',
      innerEar: '#F9A8D4',
      tagline: 'Twinkling starry kitty helper'
    },
    sage_owl: {
      id: 'sage_owl',
      label: 'Sage Owl',
      emoji: '🦉',
      bodyTop: '#ECFDF5',
      bodyBot: '#E0F2FE',
      stroke: '#6EE7B7',
      blush: '#FDBA74',
      accent: '#10B981',
      earFill: '#D1FAE5',
      innerEar: '#A7F3D0',
      tagline: 'Calm scholar owl mentor'
    }
  };

  var IDLE_ACTIVITIES = [
    { id: 'sipping_chai', icon: '☕', label: 'Sipping masala chai' },
    { id: 'mini_laptop', icon: '💻', label: 'Tapping mini-laptop' },
    { id: 'reading_watering', icon: '🌱', label: 'Reading & watering plant' },
    { id: 'peeking', icon: '👀', label: 'Peeking at your desk' },
    { id: 'evening_stretch', icon: '✨', label: 'Cozy desk stretch' },
    { id: 'reminder_bell', icon: '🔔', label: 'Checking reminder bell' }
  ];

  var DEFAULT_PREFS = {
    skin: 'mochi_cloud',
    mode: 'Standard', // 'Standard' | 'Mini Peek' | 'Quiet'
    nickname: 'Samyak Muse',
    chimesEnabled: true,
    snapCorner: 'bottom-right' // 'bottom-right' | 'bottom-left' | 'mid-right' | 'mid-left'
  };

  // Safe localStorage helpers
  function safeStorageGet(key, fallback) {
    try {
      var raw = window.localStorage ? window.localStorage.getItem(key) : null;
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (_e) {
      return fallback;
    }
  }

  function safeStorageSet(key, val) {
    try {
      if (window.localStorage) window.localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch (_e) {
      return false;
    }
  }

  function getIstDateKey() {
    try {
      var now = new Date(Date.now() + 5.5 * 3600 * 1000);
      return now.toISOString().slice(0, 10);
    } catch (_e) {
      return '2026-12-13';
    }
  }

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // State
  var prefs = Object.assign({}, DEFAULT_PREFS, safeStorageGet(PREFS_KEY, {}));
  if (!SKINS[prefs.skin]) prefs.skin = 'mochi_cloud';
  if (['Standard', 'Mini Peek', 'Quiet'].indexOf(prefs.mode) === -1) prefs.mode = 'Standard';
  if (!prefs.nickname || !String(prefs.nickname).trim()) prefs.nickname = 'Samyak Muse';

  var reminders = safeStorageGet(REMINDERS_KEY, []);
  if (!Array.isArray(reminders)) reminders = [];

  var uiState = {
    mood: 'idle', // 'idle' | 'listening' | 'thinking' | 'speaking' | 'error_empathy' | 'celebrate'
    activityIdx: 0,
    drawerOpen: false,
    activeDrawerTab: 'ask', // 'ask' | 'today' | 'reminders' | 'customize'
    eyeDx: 0,
    eyeDy: 0,
    blinking: false,
    dragging: false,
    dragMoved: false,
    autoShiftedLeft: false,
    messages: [],
    activeTaskGuide: null
  };

  // ---------------------------------------------------------------------------
  // 1. Gentle Web Audio Chimes (zero external files, respects Quiet + toggle)
  // ---------------------------------------------------------------------------
  var audioCtx = null;
  function playGentleChime(kind) {
    if (!prefs.chimesEnabled || prefs.mode === 'Quiet') return false;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return false;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended' && audioCtx.resume) {
        audioCtx.resume().catch(function () {});
      }
      var now = audioCtx.currentTime;
      var notes = kind === 'celebrate'
        ? [523.25, 659.25, 783.99, 1046.5]
        : kind === 'reminder'
          ? [659.25, 783.99, 659.25]
          : kind === 'error'
            ? [440, 392]
            : [587.33, 783.99];
      for (var i = 0; i < notes.length; i++) {
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(notes[i], now + i * 0.09);
        gain.gain.setValueAtTime(0.0001, now + i * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.045, now + i * 0.09 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.09 + 0.28);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + i * 0.09);
        osc.stop(now + i * 0.09 + 0.3);
      }
      return true;
    } catch (_e) {
      return false;
    }
  }

  // ---------------------------------------------------------------------------
  // 2. RBAC-Safe Global Screen & Error Observer (10-entry Ring Buffer)
  // ---------------------------------------------------------------------------
  function redactSensitiveText(raw) {
    return String(raw || '')
      .replace(/(sessionToken|token|password|otp|authorization)=[^&\s]+/gi, '$1=[REDACTED]')
      .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [REDACTED]')
      .replace(/\b\d{10}\b/g, '[PHONE]')
      .slice(0, 260);
  }

  function diagnoseErrorPlainEnglish(entry) {
    var status = Number(entry.status || 0);
    var msg = String(entry.message || '').toLowerCase();
    var url = String(entry.url || '').toLowerCase();
    if (status === 401 || msg.indexOf('session') !== -1 || msg.indexOf('unauth') !== -1) {
      return {
        diagnosis: 'Your login session paused or expired for security.',
        fix: 'Click Profile -> Sign In (or reload) to refresh your Google session.'
      };
    }
    if (status === 403) {
      if (url.indexOf('franchise') !== -1 || url.indexOf('b2b') !== -1) {
        return {
          diagnosis: 'This Franchise B2B section is restricted to the Franchise Team & CMD.',
          fix: 'Use your assigned workspace tab — ask CMD if you need access.'
        };
      }
      if (url.indexOf('partner') !== -1 || msg.indexOf('brand-owned') !== -1) {
        return {
          diagnosis: 'Brand-Owned policy guardrail blocked this action for a Partner/Franchise entity.',
          fix: 'Verify the selected branch is Brand-Owned or use the Partner-scoped flow.'
        };
      }
      return {
        diagnosis: 'Your current role does not have permission for this protected action (HTTP 403).',
        fix: 'Stay within your role-allowed tabs or request approval from CMD / Sub-Admin.'
      };
    }
    if (status === 400 || status === 422) {
      if (msg.indexOf('receipt') !== -1 || msg.indexOf('colored') !== -1) {
        return {
          diagnosis: 'Colored Physical Receipt Number or receipt scan is required for Brand-Owned cash entries.',
          fix: 'Enter the Colored Physical Receipt Number and attach the receipt photo, then retry.'
        };
      }
      if (msg.indexOf('branch') !== -1) {
        return {
          diagnosis: 'A valid Branch selection is missing on this form.',
          fix: 'Select your allocated branch from the Branch dropdown and submit again.'
        };
      }
      return {
        diagnosis: 'One or more required fields on the form failed validation (HTTP ' + status + ').',
        fix: 'Check the highlighted missing fields below and resubmit.'
      };
    }
    if (status === 404) {
      return {
        diagnosis: 'That item or endpoint could not be found (HTTP 404).',
        fix: 'Refresh the current list — the record may have moved or been archived.'
      };
    }
    if (status >= 500) {
      return {
        diagnosis: 'The server hit a temporary hiccup (HTTP ' + status + '). Your data is safe.',
        fix: 'Wait 5 seconds and retry once. If it repeats, click Help -> Report Portal Issue.'
      };
    }
    if (msg.indexOf('network') !== -1 || msg.indexOf('failed to fetch') !== -1) {
      return {
        diagnosis: 'Internet connection briefly dropped while contacting Samyak Portal.',
        fix: 'Check Wi-Fi/4G and retry — idempotency keys prevent double entries.'
      };
    }
    return {
      diagnosis: 'A client-side issue occurred: ' + redactSensitiveText(entry.message || 'Unknown error'),
      fix: 'Try switching tabs or refreshing once; check Error Doctor details if it persists.'
    };
  }

  var observer = {
    version: 'v10.8.0',
    maxRingSize: MAX_ERROR_RING,
    errors: [],
    getActiveTab: function () {
      try {
        var b = document.body && document.body.getAttribute('data-mod-theme');
        if (b) return String(b).toUpperCase();
        var activeBtn = document.querySelector('#smyk700TopNavBar .active[data-tab]');
        if (activeBtn) return String(activeBtn.getAttribute('data-tab') || 'HOME').toUpperCase();
      } catch (_e) {}
      return 'HOME';
    },
    getRoleContext: function () {
      try {
        var u = (window.STATE && window.STATE.user) || window.__samyakCurrentUser || {};
        var role = String(u.role || u.portalRole || '').toUpperCase();
        var email = String(u.email || '').toLowerCase();
        var allowedTabs = [];
        var navBtns = document.querySelectorAll('#smyk700TopNavBar [data-tab]');
        for (var i = 0; i < navBtns.length; i++) {
          var cs = window.getComputedStyle ? window.getComputedStyle(navBtns[i]) : null;
          if (!cs || cs.display !== 'none') {
            var tb = navBtns[i].getAttribute('data-tab');
            if (tb) allowedTabs.push(String(tb).toUpperCase());
          }
        }
        return { role: role || 'USER', email: email, allowedTabs: allowedTabs };
      } catch (_e) {
        return { role: 'USER', email: '', allowedTabs: ['HOME', 'LEADS', 'STUDENTS', 'FRANCHISE'] };
      }
    },
    scanMissingFormFields: function () {
      var missing = [];
      try {
        var fields = document.querySelectorAll('form input[required], form select[required], form textarea[required], [data-required="1"]');
        for (var i = 0; i < fields.length; i++) {
          var el = fields[i];
          if (!el || el.disabled) continue;
          if (el.offsetParent === null && el.type !== 'hidden') continue;
          var val = String(el.value || '').trim();
          if (!val) {
            var lbl = el.getAttribute('aria-label') || el.getAttribute('placeholder') || el.name || el.id || 'Required field';
            missing.push({ id: el.id || '', name: el.name || '', label: String(lbl).slice(0, 60) });
          }
        }
      } catch (_e) {}
      return missing.slice(0, 12);
    },
    recordError: function (raw) {
      var entry = {
        id: 'ERR-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 999),
        ts: new Date().toISOString(),
        source: String((raw && raw.source) || 'runtime'),
        status: Number((raw && raw.status) || 0),
        url: redactSensitiveText((raw && raw.url) || ''),
        message: redactSensitiveText((raw && raw.message) || 'Unexpected error'),
        tab: observer.getActiveTab()
      };
      var diag = diagnoseErrorPlainEnglish(entry);
      entry.diagnosis = diag.diagnosis;
      entry.fix = diag.fix;
      observer.errors.push(entry);
      while (observer.errors.length > MAX_ERROR_RING) observer.errors.shift();
      setMood('error_empathy');
      updateErrorBadgeUi();
      if (uiState.drawerOpen && uiState.activeDrawerTab === 'ask') {
        renderDrawerBody();
      }
      return entry;
    },
    getSnapshot: function () {
      return {
        activeTab: observer.getActiveTab(),
        role: observer.getRoleContext().role,
        missingFormFields: observer.scanMissingFormFields(),
        errorCount: observer.errors.length,
        lastErrors: observer.errors.slice()
      };
    }
  };
  window.__samyakMuseObserverV1080 = observer;

  // Observe failed fetch responses cleanly (NEVER mutates requests, NEVER caches, preserves v11.6.0 no-store & v10.9.9 coalescing!)
  if (typeof window.fetch === 'function' && !window.fetch.__samyakMuseV1080Observed) {
    var prevFetch = window.fetch;
    var observedFetch = function samyakMuseObservedFetchV1080(input, init) {
      var urlStr = typeof input === 'string' ? input : (input && input.url ? input.url : '');
      var p = prevFetch.apply(this, arguments);
      if (p && typeof p.then === 'function') {
        p.then(function (resp) {
          if (resp && resp.status >= 400) {
            observer.recordError({
              source: 'fetch',
              status: resp.status,
              url: urlStr,
              message: 'HTTP ' + resp.status + ' on ' + urlStr
            });
          } else if (resp && resp.ok && init && init.method && String(init.method).toUpperCase() === 'POST') {
            if (/\/api\/(v735|v1160\/ledger|v1052\/payments|v1070\/ai\/teach)/i.test(urlStr)) {
              triggerCelebrate('Saved cleanly!');
            }
          }
        }, function (err) {
          observer.recordError({
            source: 'fetch',
            status: 0,
            url: urlStr,
            message: (err && err.message) ? err.message : 'Network fetch failed'
          });
        });
      }
      return p;
    };
    observedFetch.__samyakMuseV1080Observed = true;
    if (prevFetch.__samyakV1099Coalesced) observedFetch.__samyakV1099Coalesced = true;
    window.fetch = observedFetch;
  }

  // Observe console.error cleanly
  if (typeof console !== 'undefined' && typeof console.error === 'function' && !console.error.__samyakMuseV1080Observed) {
    var origConsoleError = console.error.bind(console);
    var wrappedConsoleError = function () {
      try {
        var msgParts = [];
        for (var i = 0; i < arguments.length; i++) {
          var a = arguments[i];
          msgParts.push(typeof a === 'string' ? a : (a && a.message ? a.message : String(a)));
        }
        var joined = msgParts.join(' ');
        if (joined && joined.indexOf('[SamyakMuseIgnore]') === -1) {
          observer.recordError({ source: 'console.error', status: 0, url: '', message: joined });
        }
      } catch (_eC) {}
      return origConsoleError.apply(console, arguments);
    };
    wrappedConsoleError.__samyakMuseV1080Observed = true;
    console.error = wrappedConsoleError;
  }

  if (typeof window.addEventListener === 'function') {
    window.addEventListener('error', function (ev) {
      if (ev && ev.message) {
        observer.recordError({ source: 'window.error', status: 0, url: ev.filename || '', message: ev.message });
      }
    });
    window.addEventListener('unhandledrejection', function (ev) {
      var reason = ev && ev.reason;
      observer.recordError({
        source: 'unhandledrejection',
        status: 0,
        url: '',
        message: (reason && reason.message) ? reason.message : String(reason || 'Unhandled promise rejection')
      });
    });
  }

  // ---------------------------------------------------------------------------
  // 3. RBAC-Safe Navigation Directory, [Take Me There] 3s Spotlight & [Watch UI Guide]
  // ---------------------------------------------------------------------------
  var ROUTE_CATALOG = [
    {
      id: 'leads',
      tab: 'LEADS',
      selector: '[data-tab="LEADS"], #smyk700TopNavBar button[data-tab="LEADS"]',
      guideId: 'leads_15m_sla',
      title: 'Leads & Follow-ups (<15m SLA)',
      keywords: ['lead', 'enquiry', 'inquiry', 'follow up', 'followup', 'call', 'ivr', 'get leads', 'prospect'],
      blockedRoles: ['FRANCHISE_TEAM', 'FRANCHISE'],
      sop: [
        'Open Leads tab and filter Today / Due Follow-ups.',
        'Call within 15 minutes — always ask Qualification before sharing fees (NO-DEMO policy).',
        'Log outcome and schedule next follow-up or send 1-click WhatsApp counselling invite (9.105.106.105).'
      ]
    },
    {
      id: 'students',
      tab: 'STUDENTS',
      selector: '[data-tab="STUDENTS"], #smyk700TopNavBar button[data-tab="STUDENTS"]',
      guideId: 'admission_colored_receipt',
      title: 'Students, Admissions, Dues & Certificates',
      keywords: ['student', 'admission', 'due', 'fee', 'receipt', 'colored receipt', 'certificate', 'cert', 'correction', 'submitted form', '360'],
      blockedRoles: ['FRANCHISE_TEAM'],
      sop: [
        'Open Students tab -> choose Admission, Due Receipt, Correction, or Brand Certificates.',
        'For Brand-Owned Cash entries: enter Colored Physical Receipt Number & upload receipt scan.',
        'Submit once — server returns immediate immutable ledger_txn_id & Receipt ID.'
      ]
    },
    {
      id: 'franchise',
      tab: 'FRANCHISE',
      selector: '[data-tab="FRANCHISE"], #smyk700TopNavBar button[data-tab="FRANCHISE"]',
      guideId: 'franchise_master',
      title: 'Franchise Master, 777-SIMs & Onboarding',
      keywords: ['franchise', 'b2b', 'partner', '777', 'sim', 'godown', 'royalty', 'agreement', 'onboarding'],
      blockedRoles: ['COUNSELOR', 'PARTNER'],
      sop: [
        'Open Franchise tab -> select Franchise Leads CRM, Active Network, or Onboarding.',
        'Use official Franchise helplines 74138.50777 & 74138.10777 only.',
        'Log stage updates and MOU milestones directly in the Franchise workspace.'
      ]
    },
    {
      id: 'chat_10777',
      tab: 'CHAT_10777',
      selector: '#smyk10777TopNavBtn, [data-tab="CHAT_10777"]',
      guideId: 'due_10777_hisab',
      title: '10777 WhatsApp Shared Inbox',
      keywords: ['10777', 'chat', 'whatsapp', 'wa', 'wati', 'message', 'inbox', 'reply'],
      blockedRoles: [],
      sop: [
        'Click the green WhatsApp 10777 Chat pill in the top bar.',
        'Select your authorized channel tab & reply with compliant 3-line quick replies (NO-DEMO).',
        'Mark thread resolved once counselling or fee query is closed.'
      ]
    },
    {
      id: 'hisab',
      tab: 'HISAB',
      selector: '#smyk710MenuBtn, [data-tab="HISAB"]',
      guideId: 'cash_saturday_hisab',
      title: 'Accounts, Cash Hisab & Hisab Kitab',
      keywords: ['hisab', 'cash', 'expense', 'settlement', 'accounts', 'ledger', 'voucher', 'balance', 'reconcil', 'kitab'],
      blockedRoles: ['PARTNER'],
      sop: [
        'Open Menu ▾ -> Accounts / Hisab to view live PG Immutable Ledger balances.',
        'Record branch expenses with Paid From Branch vs Expense For Branch & receipt photo.',
        'Every save commits in ACID PG with an instant ledger_txn_id & 1-way Sheet mirror.'
      ]
    },
    {
      id: 'hr',
      tab: 'HR',
      selector: '#smyk710MenuBtn, [data-tab="HR"]',
      guideId: 'hr_pending_onboarding',
      title: 'HR, Attendance & Staff Onboarding',
      keywords: ['hr', 'staff', 'attendance', 'onboarding', 'hiring', 'candidate', 'leave', 'pulse'],
      blockedRoles: ['PARTNER', 'COUNSELOR', 'FRANCHISE_TEAM'],
      sop: [
        'Open Menu ▾ -> HR / Hiring to review Pending Onboarding or Attendance.',
        'Always assign a mandatory Branch during Staff Onboarding.',
        'Track 5-Day Counselor Onboarding completion badges in the HR summary.'
      ]
    },
    {
      id: 'help',
      tab: 'HELP',
      selector: '#smyk710MenuBtn, [data-tab="HELP"]',
      guideId: 'admission_colored_receipt',
      title: 'Unified Help, 60s UI Guides & 5-Day Onboarding',
      keywords: ['help', 'guide', 'video', 'tutorial', '60s', 'training', 'onboarding', 'spotlight', 'learn', 'teach'],
      blockedRoles: [],
      sop: [
        'Open Menu ▾ -> Help (or click [Watch UI Guide] below).',
        'Pick any of the 10+ live-screen DOM Spotlight Guides with Hinglish audio.',
        'Complete your 5-Day Counselor Onboarding Track to unlock your badge.'
      ]
    }
  ];

  function isRouteAllowedForCurrentRole(route) {
    var ctx = observer.getRoleContext();
    var role = ctx.role || '';
    if (role === 'CMD' || role === 'SUPER_ADMIN' || role === 'ADMIN') return true;
    for (var i = 0; i < route.blockedRoles.length; i++) {
      if (role.indexOf(route.blockedRoles[i]) !== -1) return false;
    }
    return true;
  }

  function findMatchingRoute(query) {
    var q = String(query || '').toLowerCase();
    var best = null;
    var bestScore = 0;
    for (var i = 0; i < ROUTE_CATALOG.length; i++) {
      var r = ROUTE_CATALOG[i];
      if (!isRouteAllowedForCurrentRole(r)) continue;
      var score = 0;
      for (var k = 0; k < r.keywords.length; k++) {
        if (q.indexOf(r.keywords[k]) !== -1) score += r.keywords[k].length;
      }
      if (score > bestScore) {
        bestScore = score;
        best = r;
      }
    }
    return best;
  }

  var spotlightTimer = null;
  function showSpotlightRing(selector, label) {
    try {
      var existing = document.getElementById('smykMuseSpotlightRingV1080');
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      if (spotlightTimer) clearTimeout(spotlightTimer);

      var target = null;
      if (selector) {
        var sels = String(selector).split(',');
        for (var i = 0; i < sels.length; i++) {
          var cand = document.querySelector(sels[i].trim());
          if (cand && cand.getBoundingClientRect) {
            var r = cand.getBoundingClientRect();
            if (r.width > 0 && r.height > 0) { target = cand; break; }
          }
        }
      }
      if (!target) target = document.getElementById('smyk700TopNavBar') || document.querySelector('header') || document.body;

      if (target && typeof target.scrollIntoView === 'function') {
        try { target.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' }); } catch (_eS) {}
      }

      var rect = target.getBoundingClientRect ? target.getBoundingClientRect() : { top: 12, left: 12, width: 120, height: 38 };
      var ring = document.createElement('div');
      ring.id = 'smykMuseSpotlightRingV1080';
      ring.setAttribute('data-duration-ms', String(SPOTLIGHT_DURATION_MS));
      ring.setAttribute('data-target-label', String(label || 'Here'));
      ring.style.top = Math.max(4, rect.top - 6) + 'px';
      ring.style.left = Math.max(4, rect.left - 6) + 'px';
      ring.style.width = Math.max(44, rect.width + 12) + 'px';
      ring.style.height = Math.max(32, rect.height + 12) + 'px';
      ring.innerHTML = '<span class="smyk-muse1080-spot-badge">✨ ' + escHtml(label || 'Right here!') + '</span>';
      document.body.appendChild(ring);

      spotlightTimer = setTimeout(function () {
        var el = document.getElementById('smykMuseSpotlightRingV1080');
        if (el && el.parentNode) el.parentNode.removeChild(el);
      }, SPOTLIGHT_DURATION_MS);

      return { ok: true, durationMs: SPOTLIGHT_DURATION_MS, targetFound: Boolean(target), label: label || 'Here' };
    } catch (_e) {
      return { ok: false, durationMs: SPOTLIGHT_DURATION_MS };
    }
  }

  function takeMeThere(tabName, selector, label) {
    var tab = String(tabName || 'HOME').toUpperCase();
    // Enforce RBAC before navigating
    for (var i = 0; i < ROUTE_CATALOG.length; i++) {
      if (ROUTE_CATALOG[i].tab === tab && !isRouteAllowedForCurrentRole(ROUTE_CATALOG[i])) {
        return { ok: false, blocked: true, reason: 'RBAC restricted for current role' };
      }
    }
    try {
      if (tab === 'CHAT_10777' && typeof window.open10777ChatInboxV10777 === 'function') {
        window.open10777ChatInboxV10777();
      } else if (typeof window.navV700 === 'function') {
        window.navV700(tab);
      }
    } catch (_eNav) {}
    playGentleChime('tap');
    setMood('speaking');
    var spot = showSpotlightRing(selector || ('[data-tab="' + tab + '"]'), label || tab);
    return Object.assign({ ok: true, tab: tab }, spot);
  }

  function watchUiGuide(guideId) {
    playGentleChime('tap');
    setMood('speaking');
    try {
      if (typeof window.openDomSpotlightGuideV1070 === 'function') {
        window.openDomSpotlightGuideV1070(guideId || 'admission_colored_receipt');
        return { ok: true, method: 'openDomSpotlightGuideV1070', guideId: guideId };
      }
      if (typeof window.openUnifiedHelpTabV1049 === 'function') {
        window.openUnifiedHelpTabV1049();
        return { ok: true, method: 'openUnifiedHelpTabV1049', guideId: guideId };
      }
      if (typeof window.navV700 === 'function') {
        window.navV700('HELP');
      }
    } catch (_eG) {}
    showSpotlightRing('#smyk710MenuBtn', 'Unified Help · 60s UI Guides');
    return { ok: true, method: 'help_fallback', guideId: guideId || 'admission_colored_receipt' };
  }

  // ---------------------------------------------------------------------------
  // 4. Intelligent 5-Intent Companion Brain + Talk · Learn · Teach Bridge
  // ---------------------------------------------------------------------------
  function answerUserQueryLocal(rawQuery) {
    var q = String(rawQuery || '').trim();
    var ql = q.toLowerCase();
    var snap = observer.getSnapshot();
    var route = findMatchingRoute(ql);

    // Intent 4: "Why this error?"
    if (/(why this error|what error|error|failed|500|403|404|422|crash|bug)/i.test(ql)) {
      if (snap.lastErrors.length > 0) {
        var latest = snap.lastErrors[snap.lastErrors.length - 1];
        setMood('error_empathy');
        return {
          intent: 'why_this_error',
          mood: 'error_empathy',
          title: '🩺 Error Doctor Diagnosis',
          text: latest.diagnosis + '\n\nNext step: ' + latest.fix + '\n(Observed on ' + latest.tab + ' · ' + latest.source + (latest.status ? ' HTTP ' + latest.status : '') + ')',
          route: route || ROUTE_CATALOG[6],
          showGuide: true
        };
      }
      setMood('speaking');
      return {
        intent: 'why_this_error',
        mood: 'speaking',
        title: '🩺 Error Doctor — All Clear!',
        text: 'Zero failed API calls or console errors in your current session! If a button is not responding, tap "Why isn\'t this happening?" so I can inspect required form fields.',
        route: null,
        showGuide: false
      };
    }

    // Intent 3: "Why isn't this happening?"
    if (/(why isn't|why isnt|not working|not saving|cant submit|can't submit|stuck|blocked|not happening)/i.test(ql)) {
      var missing = snap.missingFormFields;
      if (missing.length > 0) {
        setMood('error_empathy');
        var names = missing.slice(0, 4).map(function (m) { return '• ' + m.label; }).join('\n');
        return {
          intent: 'why_not_happening',
          mood: 'error_empathy',
          title: '🔍 Found ' + missing.length + ' Missing Required Field(s)',
          text: 'Your active screen (' + snap.activeTab + ') has required fields still empty:\n' + names + '\n\nFill these (and Colored Physical Receipt # for Brand-Owned cash) to submit smoothly.',
          route: { tab: snap.activeTab, selector: missing[0].id ? ('#' + missing[0].id) : 'form input[required]', title: 'Jump to Missing Field', guideId: 'admission_colored_receipt' },
          showGuide: true
        };
      }
      if (snap.lastErrors.length > 0) {
        var eLast = snap.lastErrors[snap.lastErrors.length - 1];
        setMood('error_empathy');
        return {
          intent: 'why_not_happening',
          mood: 'error_empathy',
          title: '🔍 Blocker Spotted on ' + snap.activeTab,
          text: eLast.diagnosis + '\n\nFix: ' + eLast.fix,
          route: route,
          showGuide: true
        };
      }
      setMood('thinking');
      return {
        intent: 'why_not_happening',
        mood: 'thinking',
        title: '🔍 Quick Screen Check (' + snap.activeTab + ')',
        text: 'No missing required fields or failed requests detected right now. Double-check:\n• Branch dropdown matches your allocated branch\n• Brand-Owned Cash forms include Colored Physical Receipt # + photo\n• No "Demo" wording in WhatsApp sends (Expert Career Counselling only).',
        route: route || ROUTE_CATALOG[6],
        showGuide: true
      };
    }

    // Intent 5: "Complete this task with me"
    if (/(complete this task|walk me through|step by step|guide me|help me finish|do this with me)/i.test(ql)) {
      var activeRoute = route || ROUTE_CATALOG.find(function (r) { return r.tab === snap.activeTab; }) || ROUTE_CATALOG[1];
      uiState.activeTaskGuide = {
        title: activeRoute.title,
        tab: activeRoute.tab,
        steps: activeRoute.sop.map(function (s, idx) { return { id: idx, text: s, done: false }; })
      };
      setMood('speaking');
      return {
        intent: 'complete_task',
        mood: 'speaking',
        title: '🤝 Let\'s Complete: ' + activeRoute.title,
        text: activeRoute.sop.map(function (s, i) { return (i + 1) + '. ' + s; }).join('\n'),
        route: activeRoute,
        showGuide: true,
        taskSteps: uiState.activeTaskGuide.steps
      };
    }

    // Intent 1: "Where is...?"
    if (/(where is|where can i find|find|open|go to|take me)/i.test(ql)) {
      if (route) {
        setMood('speaking');
        return {
          intent: 'where_is',
          mood: 'speaking',
          title: '📍 Found: ' + route.title,
          text: 'You can open "' + route.title + '" directly in one click. Tap [Take Me There] and I\'ll highlight it for 3 seconds!',
          route: route,
          showGuide: true
        };
      }
      setMood('thinking');
      return {
        intent: 'where_is',
        mood: 'thinking',
        title: '📍 Quick Navigation',
        text: 'Tell me the module name (Leads, Students, Admission, Due Receipt, 10777 Chat, Hisab, Franchise, Certificates, or Help) — or press ⌘K / Ctrl+K for instant search.',
        route: ROUTE_CATALOG[6],
        showGuide: true
      };
    }

    // Intent 2: "How do I...?" (or general question)
    if (route) {
      setMood('speaking');
      return {
        intent: 'how_do_i',
        mood: 'speaking',
        title: '💡 How to: ' + route.title,
        text: route.sop.map(function (s, i) { return (i + 1) + '. ' + s; }).join('\n'),
        route: route,
        showGuide: true
      };
    }

    setMood('speaking');
    return {
      intent: 'general',
      mood: 'speaking',
      title: '✨ ' + prefs.nickname,
      text: 'I\'m right here! Try asking "Where is Due Receipt?", "How do I log Cash Hisab?", "Why this error?", or "Complete this task with me" — or click Talk · Learn · Teach below.',
      route: ROUTE_CATALOG[6],
      showGuide: true
    };
  }

  async function askMuse(queryText) {
    var q = String(queryText || '').trim();
    if (!q) return null;
    uiState.messages.push({ role: 'user', text: q, ts: Date.now() });
    setMood('thinking');
    renderDrawerBody();

    var localAns = answerUserQueryLocal(q);
    // For deeper domain questions not handled locally by Error Doctor, also enrich via live v10.7.0 Talk API
    if (localAns.intent === 'general' && typeof window.fetch === 'function') {
      try {
        var r = await window.fetch('/api/v1070/ai/talk', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: q, activeTab: observer.getActiveTab() })
        });
        if (r && r.ok) {
          var j = await r.json();
          if (j && (j.answer || j.clarifyingQuestions)) {
            localAns.text = j.answer || (Array.isArray(j.clarifyingQuestions) ? 'Quick check so I give the exact answer:\n• ' + j.clarifyingQuestions.join('\n• ') : localAns.text);
          }
        }
      } catch (_eTalk) {}
    }

    uiState.messages.push({
      role: 'muse',
      title: localAns.title,
      text: localAns.text,
      route: localAns.route || null,
      showGuide: Boolean(localAns.showGuide),
      intent: localAns.intent,
      ts: Date.now()
    });
    if (uiState.messages.length > 24) uiState.messages = uiState.messages.slice(-24);
    setMood(localAns.mood || 'speaking');
    playGentleChime(localAns.mood === 'error_empathy' ? 'error' : 'tap');
    renderDrawerBody();
    return localAns;
  }

  // ---------------------------------------------------------------------------
  // 5. Today's Guide & Custom Timed Reminders (localStorage + Bell + Toast)
  // ---------------------------------------------------------------------------
  function getTodayGuideItems() {
    var key = TODAY_KEY_PREFIX + getIstDateKey();
    var saved = safeStorageGet(key, null);
    if (Array.isArray(saved) && saved.length > 0) return saved;
    var role = observer.getRoleContext().role;
    var defaults = role.indexOf('FRANCHISE') !== -1
      ? [
          { id: 't1', text: 'Call fresh Franchise B2B leads (74138.50777 & 74138.10777)', tab: 'FRANCHISE', done: false },
          { id: 't2', text: 'Reply to unread 10777 Franchise WhatsApp threads', tab: 'CHAT_10777', done: false },
          { id: 't3', text: 'Update MOU / onboarding follow-up stages', tab: 'FRANCHISE', done: false },
          { id: 't4', text: 'Review 60s UI Guide or log a Teach AI insight', tab: 'HELP', done: false }
        ]
      : [
          { id: 't1', text: 'Clear <15m SLA Student Lead follow-ups (NO-DEMO policy)', tab: 'LEADS', done: false },
          { id: 't2', text: 'Verify Colored Physical Receipt # on today\'s Cash Admissions/Dues', tab: 'STUDENTS', done: false },
          { id: 't3', text: 'Answer unread 10777 WhatsApp chats with crisp 3-line replies', tab: 'CHAT_10777', done: false },
          { id: 't4', text: 'Reconcile Branch Cash & Expenses in PG Immutable Ledger', tab: 'HISAB', done: false }
        ];
    safeStorageSet(key, defaults);
    return defaults;
  }

  function toggleTodayItem(id) {
    var key = TODAY_KEY_PREFIX + getIstDateKey();
    var items = getTodayGuideItems();
    var becameDone = false;
    for (var i = 0; i < items.length; i++) {
      if (items[i].id === id) {
        items[i].done = !items[i].done;
        becameDone = items[i].done;
        break;
      }
    }
    safeStorageSet(key, items);
    if (becameDone) triggerCelebrate('Nice work! Task checked off!');
    renderDrawerBody();
    return items;
  }

  function saveReminders() {
    safeStorageSet(REMINDERS_KEY, reminders);
  }

  function addReminder(title, dueAtMs) {
    var cleanTitle = String(title || '').trim();
    if (!cleanTitle) return null;
    var targetTs = Number(dueAtMs) || (Date.now() + 15 * 60 * 1000);
    var item = {
      id: 'REM-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 999),
      title: cleanTitle.slice(0, 100),
      dueAt: targetTs,
      done: false,
      fired: false,
      createdAt: Date.now()
    };
    reminders.push(item);
    saveReminders();
    playGentleChime('tap');
    renderDrawerBody();
    return item;
  }

  function deleteReminder(id) {
    reminders = reminders.filter(function (r) { return r.id !== id; });
    saveReminders();
    renderDrawerBody();
  }

  function snoozeReminder(id, mins) {
    var addMs = (Number(mins) || 10) * 60 * 1000;
    for (var i = 0; i < reminders.length; i++) {
      if (reminders[i].id === id) {
        reminders[i].dueAt = Date.now() + addMs;
        reminders[i].fired = false;
        break;
      }
    }
    saveReminders();
    dismissToast();
    renderDrawerBody();
  }

  function completeReminder(id) {
    for (var i = 0; i < reminders.length; i++) {
      if (reminders[i].id === id) {
        reminders[i].done = true;
        reminders[i].fired = true;
        break;
      }
    }
    saveReminders();
    dismissToast();
    triggerCelebrate('Reminder completed!');
    renderDrawerBody();
  }

  function dismissToast() {
    var t = document.getElementById('smykMuseToastV1080');
    if (t && t.parentNode) t.parentNode.removeChild(t);
  }

  function showReminderToast(rem) {
    dismissToast();
    if (typeof document === 'undefined' || !document.body) return;
    uiState.activityIdx = 5; // reminder_bell
    setMood('speaking');
    playGentleChime('reminder');
    var toast = document.createElement('div');
    toast.id = 'smykMuseToastV1080';
    toast.setAttribute('role', 'status');
    toast.innerHTML =
      '<div class="smyk-muse1080-toast-hd"><span>🔔 ' + escHtml(prefs.nickname) + ' Reminder</span><button type="button" class="smyk-muse1080-x" data-act="dismiss">✕</button></div>' +
      '<div class="smyk-muse1080-toast-msg">' + escHtml(rem.title) + '</div>' +
      '<div class="smyk-muse1080-toast-btns">' +
        '<button type="button" data-act="snooze" data-id="' + escHtml(rem.id) + '">Snooze 10m</button>' +
        '<button type="button" class="primary" data-act="done" data-id="' + escHtml(rem.id) + '">✓ Done</button>' +
      '</div>';
    toast.addEventListener('click', function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('button[data-act]') : null;
      if (!btn) return;
      var act = btn.getAttribute('data-act');
      var rid = btn.getAttribute('data-id');
      if (act === 'dismiss') dismissToast();
      else if (act === 'snooze') snoozeReminder(rid, 10);
      else if (act === 'done') completeReminder(rid);
    });
    document.body.appendChild(toast);
    refreshMascotVisual();
  }

  function checkDueReminders() {
    var now = Date.now();
    var firedAny = false;
    for (var i = 0; i < reminders.length; i++) {
      var r = reminders[i];
      if (!r.done && !r.fired && r.dueAt <= now) {
        r.fired = true;
        firedAny = true;
        if (prefs.mode !== 'Quiet') {
          showReminderToast(r);
        }
      }
    }
    if (firedAny) saveReminders();
    return firedAny;
  }

  // ---------------------------------------------------------------------------
  // 6. Layered Pastel SVG Mascot Renderer (4 Skins, Blink, Cursor Eyes, Blush,
  //    6 Idle Desk Activities, 5 Emotional States + Confetti Celebration)
  // ---------------------------------------------------------------------------
  function buildMascotSvg() {
    var skin = SKINS[prefs.skin] || SKINS.mochi_cloud;
    var act = IDLE_ACTIVITIES[uiState.activityIdx % IDLE_ACTIVITIES.length];
    var mood = uiState.mood;
    var dx = Math.max(-3.2, Math.min(3.2, uiState.eyeDx));
    var dy = Math.max(-2.4, Math.min(2.4, uiState.eyeDy));

    // Skin-specific ears / silhouette topper
    var earsSvg = '';
    if (skin.id === 'mochi_cloud') {
      earsSvg =
        '<circle cx="40" cy="30" r="14" fill="' + skin.bodyTop + '" stroke="' + skin.stroke + '" stroke-width="2.2"/>' +
        '<circle cx="60" cy="24" r="16" fill="' + skin.bodyTop + '" stroke="' + skin.stroke + '" stroke-width="2.2"/>' +
        '<circle cx="80" cy="30" r="14" fill="' + skin.bodyTop + '" stroke="' + skin.stroke + '" stroke-width="2.2"/>' +
        '<ellipse cx="60" cy="14" rx="12" ry="3.2" fill="none" stroke="' + skin.accent + '" stroke-width="2" opacity="0.65"/>';
    } else if (skin.id === 'agrippa_bunny_bear') {
      earsSvg =
        '<ellipse cx="38" cy="24" rx="10" ry="20" transform="rotate(-14 38 24)" fill="' + skin.earFill + '" stroke="' + skin.stroke + '" stroke-width="2.2"/>' +
        '<ellipse cx="38" cy="25" rx="5" ry="12" transform="rotate(-14 38 25)" fill="' + skin.innerEar + '"/>' +
        '<ellipse cx="82" cy="24" rx="10" ry="20" transform="rotate(14 82 24)" fill="' + skin.earFill + '" stroke="' + skin.stroke + '" stroke-width="2.2"/>' +
        '<ellipse cx="82" cy="25" rx="5" ry="12" transform="rotate(14 82 25)" fill="' + skin.innerEar + '"/>';
    } else if (skin.id === 'starlight_kitty') {
      earsSvg =
        '<polygon points="28,46 33,18 52,34" fill="' + skin.earFill + '" stroke="' + skin.stroke + '" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<polygon points="33,40 36,24 47,34" fill="' + skin.innerEar + '"/>' +
        '<polygon points="92,46 87,18 68,34" fill="' + skin.earFill + '" stroke="' + skin.stroke + '" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<polygon points="87,40 84,24 73,34" fill="' + skin.innerEar + '"/>' +
        '<polygon points="60,34 62,39 67,39 63,42 64.5,47 60,44 55.5,47 57,42 53,39 58,39" fill="#FBBF24"/>';
    } else {
      // sage_owl
      earsSvg =
        '<path d="M30 42 Q26 22 44 31 Z" fill="' + skin.earFill + '" stroke="' + skin.stroke + '" stroke-width="2.2"/>' +
        '<path d="M90 42 Q94 22 76 31 Z" fill="' + skin.earFill + '" stroke="' + skin.stroke + '" stroke-width="2.2"/>' +
        '<circle cx="46" cy="58" r="12" fill="none" stroke="' + skin.accent + '" stroke-width="1.8" opacity="0.7"/>' +
        '<circle cx="74" cy="58" r="12" fill="none" stroke="' + skin.accent + '" stroke-width="1.8" opacity="0.7"/>' +
        '<line x1="58" y1="58" x2="62" y2="58" stroke="' + skin.accent + '" stroke-width="1.8"/>';
    }

    // Eyes (natural blink, happy ^ ^ on celebrate, empathetic brows on error_empathy, glossy cursor-tracked otherwise)
    var eyesSvg = '';
    if (mood === 'celebrate') {
      eyesSvg =
        '<path d="M39 59 Q46 51 53 59" fill="none" stroke="#18181B" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M67 59 Q74 51 81 59" fill="none" stroke="#18181B" stroke-width="3" stroke-linecap="round"/>';
    } else if (uiState.blinking) {
      eyesSvg =
        '<path d="M39 59 Q46 62 53 59" fill="none" stroke="#18181B" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="M67 59 Q74 62 81 59" fill="none" stroke="#18181B" stroke-width="2.6" stroke-linecap="round"/>';
    } else {
      var lx = (46 + dx).toFixed(1);
      var rx = (74 + dx).toFixed(1);
      var ey = (58 + dy).toFixed(1);
      eyesSvg =
        '<circle cx="46" cy="58" r="8.2" fill="#FFFFFF" stroke="#E2DFD9" stroke-width="1"/>' +
        '<circle cx="74" cy="58" r="8.2" fill="#FFFFFF" stroke="#E2DFD9" stroke-width="1"/>' +
        '<circle class="smyk-muse-pupil" cx="' + lx + '" cy="' + ey + '" r="5.6" fill="#18181B"/>' +
        '<circle class="smyk-muse-pupil" cx="' + rx + '" cy="' + ey + '" r="5.6" fill="#18181B"/>' +
        '<circle cx="' + (Number(lx) - 1.9).toFixed(1) + '" cy="' + (Number(ey) - 2.1).toFixed(1) + '" r="2.2" fill="#FFFFFF"/>' +
        '<circle cx="' + (Number(rx) - 1.9).toFixed(1) + '" cy="' + (Number(ey) - 2.1).toFixed(1) + '" r="2.2" fill="#FFFFFF"/>' +
        '<circle cx="' + (Number(lx) + 2.0).toFixed(1) + '" cy="' + (Number(ey) + 1.8).toFixed(1) + '" r="1.0" fill="#FFFFFF" opacity="0.85"/>' +
        '<circle cx="' + (Number(rx) + 2.0).toFixed(1) + '" cy="' + (Number(ey) + 1.8).toFixed(1) + '" r="1.0" fill="#FFFFFF" opacity="0.85"/>';
      if (mood === 'error_empathy') {
        eyesSvg +=
          '<path d="M38 48 Q45 45 51 49" fill="none" stroke="#71717A" stroke-width="2.2" stroke-linecap="round"/>' +
          '<path d="M82 48 Q75 45 69 49" fill="none" stroke="#71717A" stroke-width="2.2" stroke-linecap="round"/>';
      }
    }

    // Mouth / beak
    var mouthSvg = '';
    if (skin.id === 'sage_owl') {
      mouthSvg = '<polygon points="56,66 64,66 60,72" fill="#F59E0B"/>';
    } else if (mood === 'error_empathy') {
      mouthSvg = '<path d="M54 72 Q60 67 66 72" fill="none" stroke="#3F3F46" stroke-width="2.4" stroke-linecap="round"/>';
    } else if (mood === 'speaking' || mood === 'celebrate') {
      mouthSvg = '<path d="M53 68 Q60 77 67 68 Z" fill="#FB7185" stroke="#3F3F46" stroke-width="1.8" stroke-linejoin="round"/>';
    } else if (mood === 'thinking') {
      mouthSvg = '<circle cx="62" cy="70" r="2.8" fill="none" stroke="#3F3F46" stroke-width="2.1"/>';
    } else {
      mouthSvg = '<path d="M53 68 Q56.5 72 60 68.5 Q63.5 72 67 68" fill="none" stroke="#3F3F46" stroke-width="2.2" stroke-linecap="round"/>';
    }

    // Kitty whiskers or Bunny-Bear cozy scarf
    var detailSvg = '';
    if (skin.id === 'starlight_kitty') {
      detailSvg =
        '<line x1="22" y1="64" x2="34" y2="66" stroke="#A78BFA" stroke-width="1.6" stroke-linecap="round"/>' +
        '<line x1="22" y1="70" x2="34" y2="70" stroke="#A78BFA" stroke-width="1.6" stroke-linecap="round"/>' +
        '<line x1="98" y1="64" x2="86" y2="66" stroke="#A78BFA" stroke-width="1.6" stroke-linecap="round"/>' +
        '<line x1="98" y1="70" x2="86" y2="70" stroke="#A78BFA" stroke-width="1.6" stroke-linecap="round"/>';
    } else if (skin.id === 'agrippa_bunny_bear') {
      detailSvg = '<path d="M36 86 Q60 96 84 86 Q82 94 60 98 Q38 94 36 86 Z" fill="#E0569C" opacity="0.82"/>';
    }

    // Idle Desk Activity Mini-Prop SVG (or Mood Overlay!)
    var propSvg = '';
    if (mood === 'error_empathy') {
      propSvg =
        '<g class="smyk-muse-prop">' +
          '<rect x="78" y="76" width="24" height="16" rx="6" fill="#FEE2E2" stroke="#EF4444" stroke-width="1.8"/>' +
          '<path d="M90 80 v8 M86 84 h8" stroke="#EF4444" stroke-width="2.2" stroke-linecap="round"/>' +
        '</g>';
    } else if (mood === 'thinking') {
      propSvg =
        '<g class="smyk-muse-prop">' +
          '<circle cx="93" cy="30" r="3" fill="#C4B5FD"/>' +
          '<circle cx="100" cy="22" r="4.5" fill="#A78BFA"/>' +
          '<circle cx="107" cy="13" r="6" fill="#6D5DFB" opacity="0.75"/>' +
        '</g>';
    } else if (mood === 'listening') {
      propSvg =
        '<g class="smyk-muse-prop">' +
          '<circle cx="60" cy="60" r="52" fill="none" stroke="' + skin.accent + '" stroke-width="2.2" stroke-dasharray="6 6" opacity="0.65"/>' +
        '</g>';
    } else if (mood === 'celebrate') {
      propSvg =
        '<g class="smyk-muse-confetti">' +
          '<circle cx="20" cy="20" r="4" fill="#E0569C"/><circle cx="100" cy="22" r="4" fill="#6D5DFB"/>' +
          '<rect x="14" y="42" width="6" height="6" rx="1.5" fill="#10B981" transform="rotate(20 17 45)"/>' +
          '<rect x="98" y="46" width="6" height="6" rx="1.5" fill="#F59E0B" transform="rotate(-18 101 49)"/>' +
          '<circle cx="60" cy="10" r="3.5" fill="#38BDF8"/>' +
        '</g>';
    } else if (act.id === 'sipping_chai') {
      propSvg =
        '<g class="smyk-muse-prop">' +
          '<path d="M84 82 L88 98 L100 98 L104 82 Z" fill="#D97706" stroke="#92400E" stroke-width="1.6"/>' +
          '<path d="M90 78 Q92 73 90 69 M97 78 Q99 73 97 69" fill="none" stroke="#9CA3AF" stroke-width="1.6" stroke-linecap="round"/>' +
        '</g>';
    } else if (act.id === 'mini_laptop') {
      propSvg =
        '<g class="smyk-muse-prop">' +
          '<rect x="74" y="80" width="28" height="17" rx="3" fill="#E0E7FF" stroke="#6D5DFB" stroke-width="1.8"/>' +
          '<line x1="70" y1="98" x2="106" y2="98" stroke="#6D5DFB" stroke-width="2.6" stroke-linecap="round"/>' +
          '<circle cx="88" cy="88" r="2.2" fill="#6D5DFB"/>' +
        '</g>';
    } else if (act.id === 'reading_watering') {
      propSvg =
        '<g class="smyk-muse-prop">' +
          '<rect x="82" y="86" width="16" height="12" rx="2.5" fill="#F59E0B" stroke="#B45309" stroke-width="1.5"/>' +
          '<path d="M90 86 Q84 74 78 78 Q84 86 90 86 Z" fill="#10B981"/>' +
          '<path d="M90 86 Q96 72 103 77 Q96 86 90 86 Z" fill="#34D399"/>' +
        '</g>';
    } else if (act.id === 'reminder_bell') {
      propSvg =
        '<g class="smyk-muse-prop">' +
          '<path d="M88 76 Q96 76 98 88 L82 88 Q84 76 88 76 Z" fill="#FBBF24" stroke="#B45309" stroke-width="1.6"/>' +
          '<circle cx="90" cy="91" r="2.4" fill="#B45309"/>' +
        '</g>';
    } else if (act.id === 'evening_stretch') {
      propSvg =
        '<g class="smyk-muse-prop">' +
          '<path d="M22 68 Q16 54 24 46" fill="none" stroke="' + skin.stroke + '" stroke-width="5" stroke-linecap="round"/>' +
          '<path d="M98 68 Q104 54 96 46" fill="none" stroke="' + skin.stroke + '" stroke-width="5" stroke-linecap="round"/>' +
        '</g>';
    }

    var blushOp = (mood === 'celebrate' || mood === 'speaking') ? '0.68' : '0.45';
    var gradId = 'smykMuseGrad_' + skin.id;

    return (
      '<svg class="smyk-muse1080-svg" viewBox="0 0 120 120" width="66" height="66" aria-hidden="true">' +
        '<defs>' +
          '<linearGradient id="' + gradId + '" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="' + skin.bodyTop + '"/>' +
            '<stop offset="100%" stop-color="' + skin.bodyBot + '"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<ellipse cx="60" cy="108" rx="30" ry="6" fill="rgba(15,23,42,0.10)"/>' +
        earsSvg +
        '<rect x="24" y="30" width="72" height="68" rx="34" fill="url(#' + gradId + ')" stroke="' + skin.stroke + '" stroke-width="2.4"/>' +
        '<ellipse cx="34" cy="67" rx="7.2" ry="4.2" fill="' + skin.blush + '" opacity="' + blushOp + '"/>' +
        '<ellipse cx="86" cy="67" rx="7.2" ry="4.2" fill="' + skin.blush + '" opacity="' + blushOp + '"/>' +
        eyesSvg +
        mouthSvg +
        detailSvg +
        propSvg +
      '</svg>'
    );
  }

  // ---------------------------------------------------------------------------
  // 7. Strict Zero-Overlap Geometry Engine (1440px & 390px)
  // ---------------------------------------------------------------------------
  function rectsOverlap(a, b) {
    if (!a || !b || a.width <= 0 || a.height <= 0 || b.width <= 0 || b.height <= 0) return false;
    return !(a.right <= b.left + 1 || a.left >= b.right - 1 || a.bottom <= b.top + 1 || a.top >= b.bottom - 1);
  }

  function applySnapPosition(rootEl) {
    if (!rootEl) return;
    var isMobile = (window.innerWidth || 1440) <= 768;
    var safeBottom = isMobile ? 78 : 16;
    var safeSide = isMobile ? 10 : 16;
    var corner = prefs.snapCorner || 'bottom-right';
    if (uiState.autoShiftedLeft && corner.indexOf('right') !== -1) {
      corner = corner.replace('right', 'left');
    }

    rootEl.style.top = '';
    rootEl.style.bottom = '';
    rootEl.style.left = '';
    rootEl.style.right = '';

    if (prefs.mode === 'Mini Peek') {
      rootEl.style.bottom = (safeBottom + 12) + 'px';
      if (corner.indexOf('left') !== -1) rootEl.style.left = '0px';
      else rootEl.style.right = '0px';
      return;
    }

    if (corner === 'bottom-left') {
      rootEl.style.bottom = safeBottom + 'px';
      rootEl.style.left = safeSide + 'px';
    } else if (corner === 'mid-right') {
      rootEl.style.bottom = (safeBottom + 96) + 'px';
      rootEl.style.right = safeSide + 'px';
    } else if (corner === 'mid-left') {
      rootEl.style.bottom = (safeBottom + 96) + 'px';
      rootEl.style.left = safeSide + 'px';
    } else {
      rootEl.style.bottom = safeBottom + 'px';
      rootEl.style.right = safeSide + 'px';
    }
  }

  function suppressLegacyBottomRightAssistants() {
    if (typeof document === 'undefined') return;
    var legacyIds = ['smyk970Muse3dDock', 'smyk970MusePanel', 'smyk900BuddyLauncher', 'smyk910MuseBuddyLauncher', 'smyk982BuddyRig', 'smyk982DockTuckToggle'];
    for (var i = 0; i < legacyIds.length; i++) {
      var el = document.getElementById(legacyIds[i]);
      if (el && el.style && typeof el.style.setProperty === 'function') {
        el.style.setProperty('display', 'none', 'important');
        el.style.setProperty('visibility', 'hidden', 'important');
        el.style.setProperty('width', '0px', 'important');
        el.style.setProperty('height', '0px', 'important');
        el.style.setProperty('pointer-events', 'none', 'important');
        if (el.setAttribute) el.setAttribute('aria-hidden', 'true');
      }
    }
  }

  function avoidOverlapV1080() {
    suppressLegacyBottomRightAssistants();
    var rootEl = document.getElementById('smykMuse1080Root');
    if (!rootEl || !rootEl.getBoundingClientRect) return { overlaps: [] };
    uiState.autoShiftedLeft = false;
    applySnapPosition(rootEl);

    var guardSelectors = [
      '#smyk1063MyTodayStrip',
      '#smyk700AppleHeader',
      '#smyk1130MobileBottomNav',
      '.modal button[type="submit"]',
      '[role="dialog"] button[type="submit"]',
      'button.smyk-primary-submit'
    ];

    function checkCollisions() {
      var mRect = rootEl.getBoundingClientRect();
      var hits = [];
      for (var i = 0; i < guardSelectors.length; i++) {
        var els = document.querySelectorAll(guardSelectors[i]);
        for (var j = 0; j < els.length; j++) {
          var el = els[j];
          if (!el || el.closest('#smykMuse1080Root') || el.closest('#smykMuseDrawerV1080')) continue;
          var r = el.getBoundingClientRect();
          if (rectsOverlap(mRect, r)) {
            hits.push({ selector: guardSelectors[i], id: el.id || '' });
          }
        }
      }
      return hits;
    }

    var hits = checkCollisions();
    if (hits.length > 0) {
      uiState.autoShiftedLeft = true;
      applySnapPosition(rootEl);
      hits = checkCollisions();
    }
    return { overlaps: hits, shiftedLeft: uiState.autoShiftedLeft };
  }

  // ---------------------------------------------------------------------------
  // 8. Styles, DOM Mount, Drag-to-Snap & Eye-Comfort Drawer UI
  // ---------------------------------------------------------------------------
  function injectStyles() {
    if (document.getElementById('smykMuse1080Styles')) return;
    var css =
      '/* Supersede legacy bottom-right Muse/Buddy widgets cleanly (higher specificity beats late v970/v982 CSS) */\n' +
      'html body #smyk970Muse3dDock, html body #smyk970MusePanel, html body #smyk900BuddyLauncher, html body #smyk910MuseBuddyLauncher, html body #smyk982BuddyRig, html body #smyk982DockTuckToggle {\n' +
      '  display: none !important; visibility: hidden !important; opacity: 0 !important; width: 0 !important; height: 0 !important; max-width: 0 !important; max-height: 0 !important; overflow: hidden !important; pointer-events: none !important;\n' +
      '}\n' +
      '#smykMuse1080Root {\n' +
      '  position: fixed; z-index: 9400; display: flex; flex-direction: column; align-items: flex-end; gap: 6px;\n' +
      '  user-select: none; -webkit-user-select: none; touch-action: none;\n' +
      '  transition: transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1), left 0.28s ease, right 0.28s ease, bottom 0.28s ease;\n' +
      '  font-family: "Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif;\n' +
      '}\n' +
      '#smykMuse1080Root.is-mini-peek .smyk-muse1080-pod { width: 42px; height: 54px; border-radius: 16px 0 0 16px; padding: 4px; }\n' +
      '#smykMuse1080Root.is-mini-peek .smyk-muse1080-svg { width: 36px; height: 36px; }\n' +
      '#smykMuse1080Root.is-mini-peek .smyk-muse1080-pill { display: none !important; }\n' +
      '#smykMuse1080Root.is-quiet .smyk-muse1080-pill { opacity: 0.72; }\n' +
      '.smyk-muse1080-pod {\n' +
      '  position: relative; width: 68px; height: 68px; border-radius: 22px; border: 1.5px solid #E2DFD9;\n' +
      '  background: rgba(252, 251, 249, 0.96); box-shadow: 0 10px 26px rgba(15, 23, 42, 0.12);\n' +
      '  display: flex; align-items: center; justify-content: center; cursor: grab; padding: 2px;\n' +
      '  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.25s ease;\n' +
      '}\n' +
      '.smyk-muse1080-pod:hover { transform: translateY(-4px) scale(1.05); box-shadow: 0 14px 32px rgba(109, 93, 251, 0.22); }\n' +
      '.smyk-muse1080-pod:active { cursor: grabbing; transform: scale(0.96); }\n' +
      'html[data-theme="dark"] .smyk-muse1080-pod { background: rgba(31, 33, 40, 0.96); border-color: #323542; box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45); }\n' +
      '.smyk-muse1080-pill {\n' +
      '  background: #FCFBF9; color: #18181B; border: 1px solid #E2DFD9; border-radius: 999px;\n' +
      '  padding: 3px 9px; font-size: 11px; font-weight: 700; letter-spacing: -0.01em;\n' +
      '  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08); white-space: nowrap; max-width: 170px; overflow: hidden; text-overflow: ellipsis;\n' +
      '}\n' +
      'html[data-theme="dark"] .smyk-muse1080-pill { background: #1F2128; color: #F4F4F5; border-color: #323542; }\n' +
      '.smyk-muse1080-err-dot {\n' +
      '  position: absolute; top: -5px; right: -5px; min-width: 20px; height: 20px; border-radius: 999px;\n' +
      '  background: #EF4444; color: #FFF; font-size: 10.5px; font-weight: 800; display: none;\n' +
      '  align-items: center; justify-content: center; padding: 0 5px; border: 2px solid #FCFBF9;\n' +
      '  animation: smykMusePulse1080 1.4s ease-in-out infinite;\n' +
      '}\n' +
      '.smyk-muse1080-err-dot.has-err { display: flex; }\n' +
      '@keyframes smykMusePulse1080 { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.16); } }\n' +
      '@keyframes smykMuseFloat1080 { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-3px); } }\n' +
      '.smyk-muse1080-svg { animation: smykMuseFloat1080 3.6s ease-in-out infinite; pointer-events: none; }\n' +
      '#smykMuse1080Root.mood-celebrate .smyk-muse1080-pod { animation: smykMusePulse1080 0.45s ease 3; border-color: #10B981; }\n' +
      '#smykMuse1080Root.mood-error_empathy .smyk-muse1080-pod { border-color: #F87171; }\n' +
      '#smykMuseDrawerV1080 {\n' +
      '  position: fixed; right: 16px; bottom: 96px; z-index: 9450; width: 372px; max-width: calc(100vw - 24px);\n' +
      '  max-height: min(600px, calc(100dvh - 130px)); display: none; flex-direction: column;\n' +
      '  background: #FCFBF9; color: #18181B; border: 1px solid #E2DFD9; border-radius: 18px;\n' +
      '  box-shadow: 0 22px 54px rgba(15, 23, 42, 0.18); overflow: hidden;\n' +
      '  font-family: "Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif;\n' +
      '}\n' +
      '#smykMuseDrawerV1080.is-open { display: flex; }\n' +
      'html[data-theme="dark"] #smykMuseDrawerV1080 { background: #1F2128; color: #F4F4F5; border-color: #323542; }\n' +
      '.smyk-muse1080-dhdr {\n' +
      '  display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 12px 14px;\n' +
      '  background: linear-gradient(135deg, rgba(109,93,251,0.10), rgba(224,86,156,0.09)); border-bottom: 1px solid #E2DFD9;\n' +
      '}\n' +
      'html[data-theme="dark"] .smyk-muse1080-dhdr { border-bottom-color: #323542; }\n' +
      '.smyk-muse1080-tabs { display: flex; gap: 4px; padding: 8px 10px; border-bottom: 1px solid #E2DFD9; background: #F4F2EE; }\n' +
      'html[data-theme="dark"] .smyk-muse1080-tabs { background: #16171B; border-bottom-color: #323542; }\n' +
      '.smyk-muse1080-tab {\n' +
      '  flex: 1; border: 1px solid transparent; background: transparent; color: #3F3F46; border-radius: 10px;\n' +
      '  padding: 6px 4px; font-size: 11.5px; font-weight: 700; cursor: pointer; min-height: 34px;\n' +
      '}\n' +
      '.smyk-muse1080-tab.active { background: #FCFBF9; color: #6D5DFB; border-color: #E2DFD9; box-shadow: 0 2px 6px rgba(15,23,42,0.06); }\n' +
      'html[data-theme="dark"] .smyk-muse1080-tab { color: #A1A1AA; }\n' +
      'html[data-theme="dark"] .smyk-muse1080-tab.active { background: #272A34; color: #A5B4FC; border-color: #3F4354; }\n' +
      '.smyk-muse1080-body { flex: 1; overflow-y: auto; padding: 12px; display: flex; flex-direction: column; gap: 10px; font-size: 13px; }\n' +
      '.smyk-muse1080-chips { display: flex; flex-wrap: wrap; gap: 6px; }\n' +
      '.smyk-muse1080-chip {\n' +
      '  border: 1px solid #E2DFD9; background: #F4F2EE; color: #18181B; border-radius: 999px;\n' +
      '  padding: 5px 10px; font-size: 11.5px; font-weight: 600; cursor: pointer;\n' +
      '}\n' +
      '.smyk-muse1080-chip:hover { border-color: #6D5DFB; color: #6D5DFB; }\n' +
      'html[data-theme="dark"] .smyk-muse1080-chip { background: #272A34; color: #F4F4F5; border-color: #3F4354; }\n' +
      '.smyk-muse1080-msg { padding: 10px 12px; border-radius: 14px; line-height: 1.45; white-space: pre-line; }\n' +
      '.smyk-muse1080-msg.user { background: #6D5DFB; color: #FFF; align-self: flex-end; max-width: 86%; }\n' +
      '.smyk-muse1080-msg.muse { background: #F4F2EE; color: #18181B; border: 1px solid #E2DFD9; align-self: flex-start; max-width: 96%; }\n' +
      'html[data-theme="dark"] .smyk-muse1080-msg.muse { background: #272A34; color: #F4F4F5; border-color: #3F4354; }\n' +
      '.smyk-muse1080-cta-row { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }\n' +
      '.smyk-muse1080-cta {\n' +
      '  border: 1px solid #6D5DFB; background: #6D5DFB; color: #FFF; border-radius: 9px; padding: 6px 10px;\n' +
      '  font-size: 11.5px; font-weight: 700; cursor: pointer; min-height: 32px;\n' +
      '}\n' +
      '.smyk-muse1080-cta.soft { background: #FCFBF9; color: #6D5DFB; }\n' +
      'html[data-theme="dark"] .smyk-muse1080-cta.soft { background: #1F2128; color: #A5B4FC; border-color: #6D5DFB; }\n' +
      '.smyk-muse1080-foot { display: flex; gap: 6px; padding: 10px 12px; border-top: 1px solid #E2DFD9; background: #F4F2EE; }\n' +
      'html[data-theme="dark"] .smyk-muse1080-foot { background: #16171B; border-top-color: #323542; }\n' +
      '.smyk-muse1080-in {\n' +
      '  flex: 1; border: 1px solid #D4D0C8; border-radius: 10px; padding: 8px 10px; font-size: 13px;\n' +
      '  background: #FCFBF9; color: #18181B; min-height: 38px;\n' +
      '}\n' +
      'html[data-theme="dark"] .smyk-muse1080-in { background: #272A34; color: #F4F4F5; border-color: #3F4354; }\n' +
      '.smyk-muse1080-skin-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }\n' +
      '.smyk-muse1080-skin-card {\n' +
      '  border: 1.5px solid #E2DFD9; border-radius: 12px; padding: 8px; background: #FCFBF9; cursor: pointer; text-align: left;\n' +
      '}\n' +
      '.smyk-muse1080-skin-card.active { border-color: #6D5DFB; box-shadow: 0 0 0 2px rgba(109,93,251,0.18); }\n' +
      'html[data-theme="dark"] .smyk-muse1080-skin-card { background: #272A34; border-color: #3F4354; color: #F4F4F5; }\n' +
      '#smykMuseSpotlightRingV1080 {\n' +
      '  position: fixed; z-index: 9999; pointer-events: none; border: 3px solid #6D5DFB; border-radius: 14px;\n' +
      '  box-shadow: 0 0 0 6px rgba(109, 93, 251, 0.24), 0 0 28px rgba(224, 86, 156, 0.35);\n' +
      '  animation: smykMusePulse1080 0.85s ease-in-out infinite;\n' +
      '}\n' +
      '.smyk-muse1080-spot-badge {\n' +
      '  position: absolute; top: -28px; left: 0; background: #6D5DFB; color: #FFF; font-size: 11px; font-weight: 800;\n' +
      '  padding: 3px 9px; border-radius: 999px; white-space: nowrap; box-shadow: 0 4px 12px rgba(109,93,251,0.35);\n' +
      '}\n' +
      '#smykMuseToastV1080 {\n' +
      '  position: fixed; right: 16px; top: 68px; z-index: 9500; width: 310px; max-width: calc(100vw - 24px);\n' +
      '  background: #FCFBF9; color: #18181B; border: 1.5px solid #6D5DFB; border-radius: 14px; padding: 11px 13px;\n' +
      '  box-shadow: 0 14px 36px rgba(15, 23, 42, 0.18); font-family: "Plus Jakarta Sans", "Inter", system-ui, sans-serif;\n' +
      '}\n' +
      'html[data-theme="dark"] #smykMuseToastV1080 { background: #1F2128; color: #F4F4F5; }\n' +
      '.smyk-muse1080-toast-hd { display: flex; justify-content: space-between; font-weight: 800; font-size: 12px; color: #6D5DFB; margin-bottom: 4px; }\n' +
      '.smyk-muse1080-toast-msg { font-size: 13px; font-weight: 600; margin-bottom: 8px; }\n' +
      '.smyk-muse1080-toast-btns { display: flex; gap: 6px; justify-content: flex-end; }\n' +
      '.smyk-muse1080-toast-btns button { border: 1px solid #E2DFD9; background: #F4F2EE; color: #18181B; border-radius: 8px; padding: 5px 10px; font-size: 11.5px; font-weight: 700; cursor: pointer; }\n' +
      '.smyk-muse1080-toast-btns button.primary { background: #10B981; border-color: #10B981; color: #FFF; }\n' +
      '.smyk-muse1080-x { border: none; background: transparent; color: inherit; cursor: pointer; font-size: 14px; font-weight: 800; padding: 2px 6px; }\n' +
      '@media (max-width: 768px) {\n' +
      '  #smykMuseDrawerV1080 { right: 8px; left: 8px; width: auto; bottom: 76px; max-height: calc(100dvh - 130px); }\n' +
      '  .smyk-muse1080-pod { width: 58px; height: 58px; border-radius: 18px; }\n' +
      '  .smyk-muse1080-svg { width: 54px; height: 54px; }\n' +
      '  .smyk-muse1080-pill { display: none; }\n' +
      '}\n';

    var st = document.createElement('style');
    st.id = 'smykMuse1080Styles';
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }

  function setMood(nextMood) {
    uiState.mood = nextMood || 'idle';
    var rootEl = document.getElementById('smykMuse1080Root');
    if (rootEl) {
      rootEl.className = 'mood-' + uiState.mood +
        (prefs.mode === 'Mini Peek' ? ' is-mini-peek' : '') +
        (prefs.mode === 'Quiet' ? ' is-quiet' : '');
      rootEl.setAttribute('data-mood', uiState.mood);
      rootEl.setAttribute('data-skin', prefs.skin);
      rootEl.setAttribute('data-mode', prefs.mode);
    }
    refreshMascotVisual();
  }

  var celebrateTimer = null;
  function triggerCelebrate(note) {
    setMood('celebrate');
    playGentleChime('celebrate');
    var pill = document.getElementById('smykMuse1080Pill');
    if (pill && note) pill.textContent = '🎉 ' + note;
    if (celebrateTimer) clearTimeout(celebrateTimer);
    celebrateTimer = setTimeout(function () {
      setMood(observer.errors.length > 0 ? 'error_empathy' : 'idle');
    }, 3200);
  }

  function updateErrorBadgeUi() {
    var dot = document.getElementById('smykMuse1080ErrDot');
    if (!dot) return;
    if (observer.errors.length > 0) {
      dot.textContent = String(observer.errors.length);
      dot.classList.add('has-err');
    } else {
      dot.classList.remove('has-err');
    }
  }

  function refreshMascotVisual() {
    var slot = document.getElementById('smykMuse1080SvgSlot');
    if (slot) slot.innerHTML = buildMascotSvg();
    var pill = document.getElementById('smykMuse1080Pill');
    if (pill && uiState.mood !== 'celebrate') {
      var act = IDLE_ACTIVITIES[uiState.activityIdx % IDLE_ACTIVITIES.length];
      if (uiState.mood === 'error_empathy') pill.textContent = '🩺 Error Doctor ready';
      else if (prefs.mode === 'Quiet') pill.textContent = '🌙 ' + prefs.nickname;
      else pill.textContent = act.icon + ' ' + prefs.nickname;
    }
  }

  function renderDrawerBody() {
    var body = document.getElementById('smykMuse1080DrawerBody');
    var foot = document.getElementById('smykMuse1080DrawerFoot');
    var titleEl = document.getElementById('smykMuse1080DrawerTitle');
    if (!body) return;
    if (titleEl) {
      var sk = SKINS[prefs.skin] || SKINS.mochi_cloud;
      titleEl.textContent = sk.emoji + ' ' + prefs.nickname + ' · ' + sk.label;
    }

    var tabBtns = document.querySelectorAll('#smykMuseDrawerV1080 .smyk-muse1080-tab');
    for (var i = 0; i < tabBtns.length; i++) {
      tabBtns[i].classList.toggle('active', tabBtns[i].getAttribute('data-dtab') === uiState.activeDrawerTab);
    }
    if (foot) foot.style.display = uiState.activeDrawerTab === 'ask' ? 'flex' : 'none';

    if (uiState.activeDrawerTab === 'ask') {
      var snap = observer.getSnapshot();
      var html =
        '<div class="smyk-muse1080-chips">' +
          '<button type="button" class="smyk-muse1080-chip" data-q="Where is Due Receipt?">📍 Where is...?</button>' +
          '<button type="button" class="smyk-muse1080-chip" data-q="How do I submit Admission with Colored Receipt?">💡 How do I...?</button>' +
          '<button type="button" class="smyk-muse1080-chip" data-q="Why isn\'t this happening?">🔍 Why isn\'t this happening?</button>' +
          '<button type="button" class="smyk-muse1080-chip" data-q="Why this error?">🩺 Why this error? (' + snap.errorCount + ')</button>' +
          '<button type="button" class="smyk-muse1080-chip" data-q="Complete this task with me">🤝 Complete task with me</button>' +
        '</div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
          '<button type="button" class="smyk-muse1080-cta soft" data-bridge="talk">🎙️ Talk</button>' +
          '<button type="button" class="smyk-muse1080-cta soft" data-bridge="learn">🎭 Learn Roleplay</button>' +
          '<button type="button" class="smyk-muse1080-cta soft" data-bridge="teach">💡 Teach AI</button>' +
          '<button type="button" class="smyk-muse1080-cta soft" data-bridge="guide">🎬 Watch UI Guide</button>' +
        '</div>';

      if (uiState.messages.length === 0) {
        html += '<div class="smyk-muse1080-msg muse"><strong>Hi! I\'m ' + escHtml(prefs.nickname) + ' ✨</strong>\nActive screen: <b>' + escHtml(snap.activeTab) + '</b> · Errors spotted: <b>' + snap.errorCount + '</b>.\nTap any chip above or ask me anything!</div>';
      } else {
        for (var m = 0; m < uiState.messages.length; m++) {
          var msg = uiState.messages[m];
          if (msg.role === 'user') {
            html += '<div class="smyk-muse1080-msg user">' + escHtml(msg.text) + '</div>';
          } else {
            html += '<div class="smyk-muse1080-msg muse">' +
              (msg.title ? '<div style="font-weight:800;margin-bottom:4px;">' + escHtml(msg.title) + '</div>' : '') +
              '<div>' + escHtml(msg.text) + '</div>';
            if (msg.route || msg.showGuide) {
              html += '<div class="smyk-muse1080-cta-row">';
              if (msg.route) {
                html += '<button type="button" class="smyk-muse1080-cta" data-take-tab="' + escHtml(msg.route.tab) + '" data-take-sel="' + escHtml(msg.route.selector || '') + '" data-take-lbl="' + escHtml(msg.route.title || msg.route.tab) + '">📍 Take Me There</button>';
              }
              if (msg.showGuide) {
                html += '<button type="button" class="smyk-muse1080-cta soft" data-watch-guide="' + escHtml((msg.route && msg.route.guideId) || 'admission_colored_receipt') + '">🎬 Watch UI Guide</button>';
              }
              html += '</div>';
            }
            html += '</div>';
          }
        }
      }
      body.innerHTML = html;
      body.scrollTop = body.scrollHeight;
      return;
    }

    if (uiState.activeDrawerTab === 'today') {
      var items = getTodayGuideItems();
      var doneCnt = items.filter(function (x) { return x.done; }).length;
      var pct = items.length ? Math.round((doneCnt / items.length) * 100) : 0;
      var th =
        '<div style="display:flex;justify-content:space-between;align-items:center;font-weight:800;">' +
          '<span>☀️ Today\'s Guide (' + getIstDateKey() + ')</span>' +
          '<span style="color:#10B981;">' + doneCnt + '/' + items.length + ' (' + pct + '%)</span>' +
        '</div>' +
        '<div style="height:6px;border-radius:999px;background:#E2DFD9;overflow:hidden;"><div style="height:100%;width:' + pct + '%;background:#10B981;transition:width .25s;"></div></div>';
      for (var t = 0; t < items.length; t++) {
        var it = items[t];
        th +=
          '<div style="display:flex;align-items:flex-start;gap:8px;padding:9px 10px;border:1px solid #E2DFD9;border-radius:12px;">' +
            '<input type="checkbox" data-today-id="' + escHtml(it.id) + '" ' + (it.done ? 'checked' : '') + ' style="margin-top:3px;width:16px;height:16px;accent-color:#10B981;cursor:pointer;"/>' +
            '<div style="flex:1;' + (it.done ? 'text-decoration:line-through;opacity:0.6;' : '') + '">' + escHtml(it.text) + '</div>' +
            '<button type="button" class="smyk-muse1080-chip" data-take-tab="' + escHtml(it.tab) + '" data-take-lbl="' + escHtml(it.tab) + '">Go →</button>' +
          '</div>';
      }
      body.innerHTML = th;
      return;
    }

    if (uiState.activeDrawerTab === 'reminders') {
      var rh =
        '<div style="font-weight:800;">🔔 Custom Timed Reminders</div>' +
        '<div style="display:flex;flex-direction:column;gap:6px;padding:10px;border:1px solid #E2DFD9;border-radius:12px;">' +
          '<input id="smykMuseRemTitleIn" class="smyk-muse1080-in" placeholder="e.g. Call parent for fee receipt..." />' +
          '<div style="display:flex;gap:6px;align-items:center;">' +
            '<select id="smykMuseRemMinsIn" class="smyk-muse1080-in" style="max-width:130px;">' +
              '<option value="5">In 5 mins</option>' +
              '<option value="15" selected>In 15 mins</option>' +
              '<option value="30">In 30 mins</option>' +
              '<option value="60">In 1 hour</option>' +
            '</select>' +
            '<button type="button" id="smykMuseRemAddBtn" class="smyk-muse1080-cta" style="flex:1;">+ Set Reminder</button>' +
          '</div>' +
        '</div>';
      if (reminders.length === 0) {
        rh += '<div style="opacity:0.7;font-size:12px;">No reminders yet. Add one above — I\'ll ring my bell and nudge you!</div>';
      } else {
        for (var r = 0; r < reminders.length; r++) {
          var rem = reminders[r];
          var dStr = new Date(rem.dueAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          rh +=
            '<div style="display:flex;align-items:center;gap:8px;padding:8px 10px;border:1px solid #E2DFD9;border-radius:11px;">' +
              '<div style="flex:1;' + (rem.done ? 'text-decoration:line-through;opacity:0.6;' : '') + '"><b>' + escHtml(rem.title) + '</b><div style="font-size:11px;opacity:0.75;">⏰ ' + escHtml(dStr) + (rem.done ? ' · Done' : '') + '</div></div>' +
              (!rem.done ? '<button type="button" class="smyk-muse1080-chip" data-rem-done="' + escHtml(rem.id) + '">✓</button>' : '') +
              '<button type="button" class="smyk-muse1080-chip" data-rem-del="' + escHtml(rem.id) + '">🗑</button>' +
            '</div>';
        }
      }
      body.innerHTML = rh;
      return;
    }

    // Customize tab
    var ch =
      '<div style="font-weight:800;">🎨 Companion Skin</div>' +
      '<div class="smyk-muse1080-skin-grid">';
    var skinKeys = Object.keys(SKINS);
    for (var s = 0; s < skinKeys.length; s++) {
      var skObj = SKINS[skinKeys[s]];
      ch +=
        '<button type="button" class="smyk-muse1080-skin-card ' + (prefs.skin === skObj.id ? 'active' : '') + '" data-pick-skin="' + skObj.id + '">' +
          '<div style="font-weight:800;font-size:12.5px;">' + skObj.emoji + ' ' + escHtml(skObj.label) + '</div>' +
          '<div style="font-size:11px;opacity:0.75;">' + escHtml(skObj.tagline) + '</div>' +
        '</button>';
    }
    ch += '</div>' +
      '<div style="font-weight:800;margin-top:4px;">🧘 Display Mode</div>' +
      '<div style="display:flex;gap:6px;">' +
        ['Standard', 'Mini Peek', 'Quiet'].map(function (md) {
          return '<button type="button" class="smyk-muse1080-cta ' + (prefs.mode === md ? '' : 'soft') + '" style="flex:1;" data-pick-mode="' + md + '">' + md + '</button>';
        }).join('') +
      '</div>' +
      '<div style="font-weight:800;margin-top:4px;">🏷️ Custom Nickname</div>' +
      '<div style="display:flex;gap:6px;">' +
        '<input id="smykMuseNickIn" class="smyk-muse1080-in" value="' + escHtml(prefs.nickname) + '" maxlength="28" />' +
        '<button type="button" id="smykMuseNickSave" class="smyk-muse1080-cta">Save</button>' +
      '</div>' +
      '<label style="display:flex;align-items:center;justify-content:space-between;padding:8px 10px;border:1px solid #E2DFD9;border-radius:10px;cursor:pointer;">' +
        '<span style="font-weight:700;">🎵 Gentle Web Audio Chimes</span>' +
        '<input type="checkbox" id="smykMuseChimeToggle" ' + (prefs.chimesEnabled ? 'checked' : '') + ' style="width:18px;height:18px;accent-color:#6D5DFB;"/>' +
      '</label>' +
      '<button type="button" id="smykMuseResetSnap" class="smyk-muse1080-cta soft">📌 Reset Snap Position (Bottom-Right)</button>';
    body.innerHTML = ch;
  }

  function persistPrefs() {
    safeStorageSet(PREFS_KEY, prefs);
    var rootEl = document.getElementById('smykMuse1080Root');
    if (rootEl) {
      setMood(uiState.mood);
      applySnapPosition(rootEl);
      avoidOverlapV1080();
    }
  }

  function openDrawer(tab) {
    uiState.drawerOpen = true;
    if (tab) uiState.activeDrawerTab = tab;
    var dr = document.getElementById('smykMuseDrawerV1080');
    if (dr) dr.classList.add('is-open');
    renderDrawerBody();
    playGentleChime('tap');
  }

  function closeDrawer() {
    uiState.drawerOpen = false;
    var dr = document.getElementById('smykMuseDrawerV1080');
    if (dr) dr.classList.remove('is-open');
  }

  function mountMuseDom() {
    if (typeof document === 'undefined' || !document.body) return;
    if (document.getElementById('smykMuse1080Root')) return;
    injectStyles();

    var root = document.createElement('div');
    root.id = 'smykMuse1080Root';
    root.setAttribute('data-v1080-companion', '1');
    root.innerHTML =
      '<div id="smykMuse1080Pill" class="smyk-muse1080-pill"></div>' +
      '<button type="button" id="smykMuse1080Pod" class="smyk-muse1080-pod" aria-label="Open Samyak Muse Companion" title="Click to talk · Drag to snap">' +
        '<span id="smykMuse1080SvgSlot"></span>' +
        '<span id="smykMuse1080ErrDot" class="smyk-muse1080-err-dot">0</span>' +
      '</button>';
    document.body.appendChild(root);

    var drawer = document.createElement('aside');
    drawer.id = 'smykMuseDrawerV1080';
    drawer.setAttribute('aria-label', 'Samyak Muse Companion Panel');
    drawer.innerHTML =
      '<div class="smyk-muse1080-dhdr">' +
        '<div id="smykMuse1080DrawerTitle" style="font-weight:800;font-size:13.5px;"></div>' +
        '<button type="button" id="smykMuse1080CloseBtn" class="smyk-muse1080-x" aria-label="Close Muse">✕</button>' +
      '</div>' +
      '<div class="smyk-muse1080-tabs">' +
        '<button type="button" class="smyk-muse1080-tab active" data-dtab="ask">Ask &amp; Doctor</button>' +
        '<button type="button" class="smyk-muse1080-tab" data-dtab="today">Today</button>' +
        '<button type="button" class="smyk-muse1080-tab" data-dtab="reminders">Reminders</button>' +
        '<button type="button" class="smyk-muse1080-tab" data-dtab="customize">Skins</button>' +
      '</div>' +
      '<div id="smykMuse1080DrawerBody" class="smyk-muse1080-body"></div>' +
      '<form id="smykMuse1080DrawerFoot" class="smyk-muse1080-foot">' +
        '<input id="smykMuse1080AskInput" class="smyk-muse1080-in" placeholder="Ask Where is, How do I, Why this error..." autocomplete="off" />' +
        '<button type="submit" class="smyk-muse1080-cta">Send</button>' +
      '</form>';
    document.body.appendChild(drawer);

    // Drag-to-snap on mascot pod
    var pod = document.getElementById('smykMuse1080Pod');
    var startX = 0, startY = 0;
    pod.addEventListener('pointerdown', function (ev) {
      uiState.dragging = true;
      uiState.dragMoved = false;
      startX = ev.clientX;
      startY = ev.clientY;
      if (pod.setPointerCapture) { try { pod.setPointerCapture(ev.pointerId); } catch (_eP) {} }
    });
    pod.addEventListener('pointermove', function (ev) {
      if (!uiState.dragging) return;
      var dx = ev.clientX - startX;
      var dy = ev.clientY - startY;
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
        uiState.dragMoved = true;
        root.style.transform = 'translate(' + dx + 'px, ' + dy + 'px)';
      }
    });
    pod.addEventListener('pointerup', function (ev) {
      if (!uiState.dragging) return;
      uiState.dragging = false;
      root.style.transform = '';
      if (uiState.dragMoved) {
        var vw = window.innerWidth || 1440;
        var vh = window.innerHeight || 900;
        var isLeft = ev.clientX < vw / 2;
        var isMid = ev.clientY < vh * 0.65;
        prefs.snapCorner = (isMid ? 'mid-' : 'bottom-') + (isLeft ? 'left' : 'right');
        persistPrefs();
        playGentleChime('tap');
      } else {
        if (uiState.drawerOpen) closeDrawer();
        else openDrawer();
      }
    });

    document.getElementById('smykMuse1080CloseBtn').addEventListener('click', closeDrawer);

    drawer.addEventListener('click', function (ev) {
      var target = ev.target && ev.target.closest ? ev.target.closest('button, input') : null;
      if (!target) return;

      if (target.hasAttribute('data-dtab')) {
        uiState.activeDrawerTab = target.getAttribute('data-dtab');
        renderDrawerBody();
        return;
      }
      if (target.hasAttribute('data-q')) {
        askMuse(target.getAttribute('data-q'));
        return;
      }
      if (target.hasAttribute('data-take-tab')) {
        takeMeThere(target.getAttribute('data-take-tab'), target.getAttribute('data-take-sel'), target.getAttribute('data-take-lbl'));
        return;
      }
      if (target.hasAttribute('data-watch-guide')) {
        watchUiGuide(target.getAttribute('data-watch-guide'));
        return;
      }
      if (target.hasAttribute('data-bridge')) {
        var br = target.getAttribute('data-bridge');
        if (br === 'guide') watchUiGuide('admission_colored_receipt');
        else if (br === 'learn') {
          askMuse('Start a NO-DEMO Hinglish student counselling roleplay');
        } else if (br === 'teach') {
          var tip = window.prompt ? window.prompt('Share a local FAQ/insight for CMD/Sub-Admin Teach AI review:') : null;
          if (tip && tip.trim() && typeof window.fetch === 'function') {
            window.fetch('/api/v1070/ai/teach/submit', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ insight: tip.trim(), topic: observer.getActiveTab() })
            }).then(function () { triggerCelebrate('Queued for CMD Teach AI review!'); }).catch(function () {});
          }
        } else {
          setMood('listening');
          var inp = document.getElementById('smykMuse1080AskInput');
          if (inp) inp.focus();
        }
        return;
      }
      if (target.hasAttribute('data-today-id')) {
        toggleTodayItem(target.getAttribute('data-today-id'));
        return;
      }
      if (target.id === 'smykMuseRemAddBtn') {
        var tIn = document.getElementById('smykMuseRemTitleIn');
        var mIn = document.getElementById('smykMuseRemMinsIn');
        if (tIn && tIn.value.trim()) {
          var mins = Number((mIn && mIn.value) || 15);
          addReminder(tIn.value.trim(), Date.now() + mins * 60 * 1000);
          tIn.value = '';
        }
        return;
      }
      if (target.hasAttribute('data-rem-done')) {
        completeReminder(target.getAttribute('data-rem-done'));
        return;
      }
      if (target.hasAttribute('data-rem-del')) {
        deleteReminder(target.getAttribute('data-rem-del'));
        return;
      }
      if (target.hasAttribute('data-pick-skin')) {
        prefs.skin = target.getAttribute('data-pick-skin');
        persistPrefs();
        playGentleChime('tap');
        renderDrawerBody();
        return;
      }
      if (target.hasAttribute('data-pick-mode')) {
        prefs.mode = target.getAttribute('data-pick-mode');
        persistPrefs();
        renderDrawerBody();
        return;
      }
      if (target.id === 'smykMuseNickSave') {
        var nIn = document.getElementById('smykMuseNickIn');
        if (nIn && nIn.value.trim()) {
          prefs.nickname = nIn.value.trim().slice(0, 28);
          persistPrefs();
          triggerCelebrate('Hi, call me ' + prefs.nickname + '!');
          renderDrawerBody();
        }
        return;
      }
      if (target.id === 'smykMuseChimeToggle') {
        prefs.chimesEnabled = Boolean(target.checked);
        persistPrefs();
        if (prefs.chimesEnabled) playGentleChime('tap');
        return;
      }
      if (target.id === 'smykMuseResetSnap') {
        prefs.snapCorner = 'bottom-right';
        uiState.autoShiftedLeft = false;
        persistPrefs();
        playGentleChime('tap');
        return;
      }
    });

    document.getElementById('smykMuse1080DrawerFoot').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var inp = document.getElementById('smykMuse1080AskInput');
      if (!inp || !inp.value.trim()) return;
      var q = inp.value.trim();
      inp.value = '';
      askMuse(q);
    });

    // Cursor-tracking glossy eyes (rAF-throttled, gentle clamp)
    var eyeRaf = 0;
    if (typeof window.addEventListener === 'function') {
      window.addEventListener('mousemove', function (ev) {
        if (eyeRaf || document.hidden) return;
        eyeRaf = (window.requestAnimationFrame || function (cb) { return setTimeout(cb, 32); })(function () {
          eyeRaf = 0;
          var pEl = document.getElementById('smykMuse1080Pod');
          if (!pEl || !pEl.getBoundingClientRect) return;
          var r = pEl.getBoundingClientRect();
          var cx = r.left + r.width / 2;
          var cy = r.top + r.height / 2;
          var ang = Math.atan2(ev.clientY - cy, ev.clientX - cx);
          uiState.eyeDx = Math.cos(ang) * 2.8;
          uiState.eyeDy = Math.sin(ang) * 2.1;
          var pupils = pEl.querySelectorAll('.smyk-muse-pupil');
          if (pupils.length === 2) {
            pupils[0].setAttribute('cx', (46 + uiState.eyeDx).toFixed(1));
            pupils[0].setAttribute('cy', (58 + uiState.eyeDy).toFixed(1));
            pupils[1].setAttribute('cx', (74 + uiState.eyeDx).toFixed(1));
            pupils[1].setAttribute('cy', (58 + uiState.eyeDy).toFixed(1));
          }
        });
      }, { passive: true });
      window.addEventListener('resize', avoidOverlapV1080, { passive: true });
    }

    // Visibility-aware natural blink, idle activity cycle, overlap guard & reminder check
    // (Automatically paused when document.hidden === true by v10.9.9 poller governor!)
    setInterval(function () {
      if (uiState.mood === 'celebrate' || uiState.mood === 'error_empathy') return;
      uiState.blinking = true;
      refreshMascotVisual();
      setTimeout(function () {
        uiState.blinking = false;
        refreshMascotVisual();
      }, 150);
    }, 4400);

    setInterval(function () {
      if (uiState.mood === 'idle') {
        uiState.activityIdx = (uiState.activityIdx + 1) % IDLE_ACTIVITIES.length;
        refreshMascotVisual();
      }
      avoidOverlapV1080();
    }, 18000);

    setInterval(function () {
      checkDueReminders();
    }, 15000);

    setMood('idle');
    applySnapPosition(root);
    suppressLegacyBottomRightAssistants();
    setTimeout(suppressLegacyBottomRightAssistants, 800);
    setTimeout(suppressLegacyBottomRightAssistants, 2200);
    if (typeof MutationObserver === 'function' && document.body) {
      try {
        var mo = new MutationObserver(function () { suppressLegacyBottomRightAssistants(); });
        mo.observe(document.body, { childList: true, subtree: false });
      } catch (_eMo) {}
    }
    avoidOverlapV1080();
    updateErrorBadgeUi();
  }

  // Public API for programmatic testing, Gate 93 & cross-module triggers
  window.SamyakMuseV1080 = {
    version: 'v10.8.0',
    skins: Object.keys(SKINS),
    activities: IDLE_ACTIVITIES.map(function (a) { return a.id; }),
    getPrefs: function () { return Object.assign({}, prefs); },
    setSkin: function (skinId) {
      if (!SKINS[skinId]) return false;
      prefs.skin = skinId;
      persistPrefs();
      return true;
    },
    setMode: function (mode) {
      if (['Standard', 'Mini Peek', 'Quiet'].indexOf(mode) === -1) return false;
      prefs.mode = mode;
      persistPrefs();
      return true;
    },
    setNickname: function (nick) {
      prefs.nickname = String(nick || 'Samyak Muse').trim().slice(0, 28) || 'Samyak Muse';
      persistPrefs();
      return prefs.nickname;
    },
    setChimesEnabled: function (enabled) {
      prefs.chimesEnabled = Boolean(enabled);
      persistPrefs();
      return prefs.chimesEnabled;
    },
    setMood: setMood,
    getMood: function () { return uiState.mood; },
    triggerCelebrate: triggerCelebrate,
    openDrawer: openDrawer,
    closeDrawer: closeDrawer,
    ask: askMuse,
    answerLocal: answerUserQueryLocal,
    takeMeThere: takeMeThere,
    watchUiGuide: watchUiGuide,
    showSpotlightRing: showSpotlightRing,
    addReminder: addReminder,
    getReminders: function () { return reminders.slice(); },
    checkDueReminders: checkDueReminders,
    toggleTodayItem: toggleTodayItem,
    getTodayGuideItems: getTodayGuideItems,
    avoidOverlap: avoidOverlapV1080,
    observer: observer
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', mountMuseDom);
    } else {
      mountMuseDom();
    }
  }
})();
