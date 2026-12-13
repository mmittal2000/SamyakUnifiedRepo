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
      bodyHighlight: '#FFFFFF',
      bodyTop: '#F8F5FF',
      bodyMid: '#E6DFFF',
      bodyBot: '#C9BDFD',
      rimLight: '#FFE4F3',
      stroke: '#9D8CF5',
      blush: '#FB7185',
      accent: '#6D5DFB',
      earFill: '#EFEAFF',
      innerEar: '#FBCFE8',
      irisTop: '#7C6EFB',
      irisMid: '#4338CA',
      irisDeep: '#1E1B4B',
      tagline: 'Soft 3D cloud spirit'
    },
    agrippa_bunny_bear: {
      id: 'agrippa_bunny_bear',
      label: 'Agrippa Bunny-Bear',
      emoji: '🐰',
      bodyHighlight: '#FFFDF9',
      bodyTop: '#FFF2E6',
      bodyMid: '#FFD6E5',
      bodyBot: '#F7B4CD',
      rimLight: '#FFF5EB',
      stroke: '#E489B3',
      blush: '#F43F5E',
      accent: '#E0569C',
      earFill: '#FFE4D0',
      innerEar: '#F48FB1',
      irisTop: '#F472B6',
      irisMid: '#BE185D',
      irisDeep: '#4C0519',
      tagline: 'Cozy 3D bunny-bear buddy'
    },
    starlight_kitty: {
      id: 'starlight_kitty',
      label: 'Starlight Kitty',
      emoji: '🐱',
      bodyHighlight: '#FFFFFF',
      bodyTop: '#F3EEFF',
      bodyMid: '#E4D4FE',
      bodyBot: '#D8B4FE',
      rimLight: '#FDE68A',
      stroke: '#9368F0',
      blush: '#EC4899',
      accent: '#7C3AED',
      earFill: '#E9D5FF',
      innerEar: '#F9A8D4',
      irisTop: '#A855F7',
      irisMid: '#6D28D9',
      irisDeep: '#2E1065',
      tagline: 'Twinkling 3D starry kitty'
    },
    sage_owl: {
      id: 'sage_owl',
      label: 'Sage Owl',
      emoji: '🦉',
      bodyHighlight: '#FFFFFF',
      bodyTop: '#ECFDF5',
      bodyMid: '#C7F5E3',
      bodyBot: '#99E6CC',
      rimLight: '#FEF3C7',
      stroke: '#34B38A',
      blush: '#FB923C',
      accent: '#10B981',
      earFill: '#A7F3D0',
      innerEar: '#6EE7B7',
      irisTop: '#34D399',
      irisMid: '#047857',
      irisDeep: '#064E3B',
      tagline: 'Calm 3D scholar owl mentor'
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
    activeDrawerTab: 'ask', // 'ask' | 'guides' | 'today' | 'customize'
    voiceLang: 'en-IN', // 'en-IN' | 'hi-IN'
    voiceMuted: false,
    voiceListening: false,
    eyeDx: 0,
    eyeDy: 0,
    blinking: false,
    dragging: false,
    dragMoved: false,
    autoShiftedLeft: false,
    messages: [],
    activeTaskGuide: null
  };
  var LEGACY_MUSE_POSTER_URL = '/portal-cdn/v260/muse-3d.webp';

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
        var st = window.STATE || {};
        var u = (st.bootstrap && st.bootstrap.viewer) || st.viewer || st.user || window.__samyakCurrentUser || {};
        var role = String(st.viewAsRole || u.role || u.portalRole || '').toUpperCase();
        var email = String(st.previewEmail || u.email || st.email || '').toLowerCase();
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
    var isDiagnoseQ = /\b(\d{4}-\d{4,6}|branch.*(clos|reopen|working|open|mark)|bagru|screenshot|someone\s*else|third.?party|split\s*payment|cert|certificate|mismatch|should\s*be|showing|wrong\s*fee|pending\s*fee|hiring|opening|trainer\s*req)\b/i.test(q);
    var isAnalyticsQ = !isDiagnoseQ && /\b(which|top\s*\d*|highest|lowest|pending\s*due|dues|jaipur|kota|ajmer|revenue|contribution|counselor|counsellor|conversion|sla|velocity|attendance|retention|placement|seriousness|anti[- ]?bluff|bluff|common\s*cost|benchmark|summary|brief)\b/i.test(q);
    var brainDrilldowns = null;
    var diagnoseActions = null;

    // v12.1.13 Live Role-Scoped Diagnostics Engine (/api/v12113/muse/diagnose)
    if (isDiagnoseQ && typeof window.fetch === 'function') {
      try {
        var stD = window.STATE || {};
        var effD = stD.previewEmail || stD.realEmail || stD.email || '';
        var realD = stD.realEmail || stD.email || effD;
        var vaD = stD.viewAsRole || '';
        var dResp = await window.fetch('/api/v12113/muse/diagnose', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-samyak-user': effD, 'x-samyak-real-user': realD },
          body: JSON.stringify({ query: q, email: effD, realEmail: realD, viewAsRole: vaD })
        });
        var dJson = dResp ? await dResp.json().catch(function () { return null; }) : null;
        if (dJson && (dJson.answer || dJson.error)) {
          localAns.title = dResp.status === 403 ? '🔒 Branch RBAC Guard (403)' : (dJson.title || '🩺 Live Diagnostics');
          localAns.text = dResp.status === 403
            ? dJson.error
            : (uiState.voiceLang === 'hi-IN' && dJson.hindiAnswer ? dJson.hindiAnswer + '\n\n' + dJson.answer : dJson.answer);
          localAns.intent = dJson.scenario || 'diagnose';
          localAns.mood = dResp.status === 403 ? 'error_empathy' : 'speaking';
          diagnoseActions = Array.isArray(dJson.actions) ? dJson.actions : null;
        }
      } catch (_eDiag) {}
    }

    // v11.1.0 Samyak Brain Live Analytics Q&A (RBAC-scoped 4 PostgreSQL Materialized Views)
    if (!diagnoseActions && isAnalyticsQ && typeof window.fetch === 'function') {
      try {
        var stAuth = window.STATE || {};
        var effEm = stAuth.previewEmail || stAuth.realEmail || stAuth.email || '';
        var realEm = stAuth.realEmail || stAuth.email || effEm;
        var vaRole = stAuth.viewAsRole || '';
        var brResp = await window.fetch('/api/v1110/brain/muse-qa', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-samyak-user': effEm,
            'x-samyak-real-user': realEm
          },
          body: JSON.stringify({ question: q, email: effEm, realEmail: realEm, viewAsRole: vaRole })
        });
        var brJson = brResp ? await brResp.json().catch(function () { return null; }) : null;
        if (brJson && brJson.answer) {
          localAns.title = brResp.status === 403 ? '🔒 RBAC Scope Guard' : '🧠 Samyak Brain Live Analytics';
          localAns.text = brJson.answer + (brJson.sources && brJson.sources.length ? '\n(' + brJson.sources.join(', ') + ' · ' + (brJson.queryMs || 0) + 'ms)' : '');
          localAns.intent = brJson.intent || 'brain_analytics';
          localAns.mood = brResp.status === 403 ? 'error_empathy' : 'speaking';
          brainDrilldowns = Array.isArray(brJson.drilldowns) ? brJson.drilldowns : null;
        }
      } catch (_eBrain) {}
    }

    // For deeper domain questions not handled locally by Error Doctor or Brain Q&A, enrich via live v10.7.0 Talk API
    if (!brainDrilldowns && localAns.intent === 'general' && typeof window.fetch === 'function') {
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
      drilldowns: brainDrilldowns,
      diagnoseActions: diagnoseActions,
      showGuide: Boolean(localAns.showGuide),
      intent: localAns.intent,
      ts: Date.now()
    });
    if (uiState.messages.length > 24) uiState.messages = uiState.messages.slice(-24);
    setMood(localAns.mood || 'speaking');
    playGentleChime(localAns.mood === 'error_empathy' ? 'error' : 'tap');
    renderDrawerBody();
    speakMuseReplyV12113(localAns.text);
    return localAns;
  }

  function speakMuseReplyV12113(text) {
    if (uiState.voiceMuted || !text || typeof window.speechSynthesis === 'undefined') return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(text).replace(/\s+/g, ' ').slice(0, 320));
      u.lang = uiState.voiceLang || 'en-IN';
      u.rate = 1.04;
      u.onstart = function () { setMood('speaking'); };
      u.onend = function () { if (uiState.mood === 'speaking') setMood('idle'); };
      window.speechSynthesis.speak(u);
    } catch (_eSp) {}
  }

  function startMuseVoiceInputV12113() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      uiState.messages.push({ role: 'muse', title: '🎤 Voice Mic Info', text: 'Your browser does not support Web Speech Recognition. Type your question below or use Chrome/Safari/Edge!' });
      renderDrawerBody();
      return;
    }
    try {
      if (window.__smykMuseRecV12113) {
        try { window.__smykMuseRecV12113.stop(); } catch (_eS) {}
        window.__smykMuseRecV12113 = null;
        uiState.voiceListening = false;
        setMood('idle');
        renderDrawerBody();
        return;
      }
      var rec = new SR();
      rec.lang = uiState.voiceLang || 'en-IN';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      window.__smykMuseRecV12113 = rec;
      uiState.voiceListening = true;
      setMood('listening');
      renderDrawerBody();
      rec.onresult = function (ev) {
        var spoken = ev.results && ev.results[0] && ev.results[0][0] ? ev.results[0][0].transcript : '';
        uiState.voiceListening = false;
        window.__smykMuseRecV12113 = null;
        if (spoken && spoken.trim()) askMuse(spoken.trim());
        else { setMood('idle'); renderDrawerBody(); }
      };
      rec.onerror = function () {
        uiState.voiceListening = false;
        window.__smykMuseRecV12113 = null;
        setMood('idle');
        renderDrawerBody();
      };
      rec.onend = function () {
        uiState.voiceListening = false;
        window.__smykMuseRecV12113 = null;
      };
      rec.start();
    } catch (_eV) {
      uiState.voiceListening = false;
      setMood('idle');
    }
  }

  function getRoleTop5PlaybooksV12113() {
    var st = window.STATE || {};
    var role = String(st.viewAsRole || (st.bootstrap && st.bootstrap.viewer && st.bootstrap.viewer.role) || st.role || '').toLowerCase();
    var isHi = uiState.voiceLang === 'hi-IN';
    if (role.includes('cmd') || role.includes('admin')) {
      return [
        { title: isHi ? '1. कार्यकारी पल्स और ब्रांच प्रदर्शन देखें' : '1. Review Executive Pulse & Brand-Owned (34)', steps: isHi ? 'Home → ⚡ Executive Pulse खोलें → 🏢 Brand-Owned (34) पर क्लिक करें' : 'Home → ⚡ Executive Pulse → Switch to 🏢 Brand-Owned (34)', tab: 'HOME', subTab: 'PULSE' },
        { title: isHi ? '2. हेल्पडेस्क टिकट और SLA ट्रैक करें' : '2. Resolve Helpdesk Tickets & Overdue SLAs', steps: isHi ? 'Admin → 🎫 Tickets & Helpdesk खोलें → टिकट अपडेट करें' : 'Admin → 🎫 Tickets & Helpdesk → Update status or photo proof', tab: 'ADMIN', subTab: 'TICKETS_HELPDESK' },
        { title: isHi ? '3. सभी ब्रांच स्टेटस (Active/Closed) बदलें' : '3. Mark Branch Active / Closed / Reopened', steps: isHi ? 'Franchise → All Branches & Status स्टूडियो खोलें' : 'Franchise → All Branches & Status Studio → Toggle status', tab: 'FRANCHISE', subTab: 'PARTNER_360' },
        { title: isHi ? '4. लाइव शीट-PG ₹0.00 पैरिटी जाँचें' : '4. Verify 4-Table ₹0.00 Live Parity', steps: isHi ? 'Admin → ⚙️ System & Parity टैब देखें' : 'Admin → ⚙️ System & Parity → Check 0 Failed Outbox', tab: 'ADMIN', subTab: 'SYSTEM_PARITY' },
        { title: isHi ? '5. 👑 MM प्राइवेट हब और डेलिगेशन ACL' : '5. Manage 👑 MM Executive Hub & ACL', steps: isHi ? 'शीर्ष बार से 👑 MM खोलें → 🔐 Access ACL चुनें' : 'Top Bar → 👑 MM → 🔐 Access ACL (Zahid, Rakesh, Shankar)', tab: 'HOME', subTab: 'PULSE' }
      ];
    }
    if (role.includes('partner') || role.includes('franchise')) {
      return [
        { title: isHi ? '1. नई लीड जोड़ें और फॉलो-अप करें' : '1. Add & Follow Up Leads (<15m SLA)', steps: isHi ? 'Leads → 📥 Live Pipeline खोलें → + Quick Add' : 'Leads → 📥 Live Pipeline → Quick-Add & call within 15 min', tab: 'LEADS', subTab: 'PIPELINE' },
        { title: isHi ? '2. नया एडमिशन और फीस रसीद दर्ज करें' : '2. Submit New Admission & Fee Form', steps: isHi ? 'Forms → New Admission फॉर्म भरें → सबमिट करें' : 'Forms → New Admission → Fill 6 fields & upload receipt', tab: 'FORMS', subTab: 'NEW_ADMISSION' },
        { title: isHi ? '3. बकाया फीस (Due Fee) और Razorpay लिंक' : '3. Collect Due Fee via Razorpay QR / Receipt', steps: isHi ? 'Forms → Due Fee Receipt → Enrollment ID डालें' : 'Forms → Due Fee Receipt → Enter Enrollment ID & collect', tab: 'FORMS', subTab: 'DUE_FEE' },
        { title: isHi ? '4. स्टूडेंट 360° और सर्टिफिकेट स्टेटस' : '4. Check Student 360° & Certificate Queue', steps: isHi ? 'Students → 🎓 Student 360° → सर्टिफिकेट टैब देखें' : 'Students → 🎓 Student 360° → Verify fees & certificates', tab: 'STUDENTS', subTab: 'DIRECTORY' },
        { title: isHi ? '5. कोई भी समस्या हो तो टिकट बनाएं' : '5. Raise Support Ticket (with 🎤 Voice Mic)', steps: isHi ? 'Right Edge → Issue → Raise Ticket → 🎤 बोलकर लिखें' : 'Right Edge → Issue → Raise Ticket → Tap 🎤 Speak Issue', tab: 'ADMIN', actionType: 'ticket' }
      ];
    }
    return [
      { title: isHi ? '1. लाइव लीड पाइपलाइन (<15 मिनट कॉल)' : '1. Work Leads Live Pipeline (<15m Call SLA)', steps: isHi ? 'Leads → 📥 Live Pipeline → कॉल करें और स्टेज अपडेट करें' : 'Leads → 📥 Live Pipeline → Call lead & update Quick Stage', tab: 'LEADS', subTab: 'PIPELINE' },
      { title: isHi ? '2. नया एडमिशन + रसीद अपलोड करें' : '2. Submit New Admission + Printed Receipt', steps: isHi ? 'Forms → New Admission → कैश के लिए रसीद फोटो अपलोड करें' : 'Forms → New Admission → Upload colored receipt (or verified Razorpay)', tab: 'FORMS', subTab: 'NEW_ADMISSION' },
      { title: isHi ? '3. बकाया फीस और Razorpay QR भेजें' : '3. Collect Due Fee (Razorpay QR = No Receipt Photo)', steps: isHi ? 'Forms → Due Fee Receipt → Enrollment ID से तुरंत विवरण लाएँ' : 'Forms → Due Fee Receipt → Enter Enrollment ID → Send Razorpay QR', tab: 'FORMS', subTab: 'DUE_FEE' },
      { title: isHi ? '4. छात्र 360° और सर्टिफिकेट अप्रूवल' : '4. Check Student 360° & Certificate Status', steps: isHi ? 'Students → 🎓 Student 360° → 🏅 Certificates & Placements' : 'Students → 🎓 Student 360° → 🏅 Certificates & Placements', tab: 'STUDENTS', subTab: 'CERTIFICATES' },
      { title: isHi ? '5. बिजली/IT/वेबसाइट समस्या के लिए टिकट' : '5. Raise Infra/IT/Website Ticket (🎤 Mic)', steps: isHi ? 'Right Edge → Issue → Raise Ticket → श्रेणी चुनें और सबमिट करें' : 'Right Edge → Issue → Raise Ticket → Speak issue + attach photo', tab: 'ADMIN', actionType: 'ticket' }
    ];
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
  // 6. Pixar / Meta-Muse-Inspired 3D-Shaded Layered SVG Companion Renderer
  //    Multi-stop 3D radial gradients, rim lighting, glossy anime iris eyes with
  // ---------------------------------------------------------------------------
  // 6. Samyak Muse v10.8.1 Volumetric 3D-Shaded Chibi Companion SVG
  //    Cohesive sculpted head + plush torso + little paws, multi-stop 3D radial
  //    lighting, expressive glossy eyes, ZERO clipped corner icons (all props
  //    True 3D Claymorphic / Apple-Memoji-Grade Companion (v12.1.0):
  //    ZERO flat 2D outer strokes on body, head, torso, ears, paws, or chai cup!
  //    Depth built purely from warm top-left key light, lavender subsurface bounce,
  //    crisp rim-light sheen, ambient occlusion & scaling 3D ground shadow.
  // ---------------------------------------------------------------------------
  function buildMascotSvg(sizePx, idPrefix) {
    var sz = Number(sizePx || 72);
    var pfx = String(idPrefix || 'pod') + '_' + prefs.skin;
    var skin = SKINS[prefs.skin] || SKINS.mochi_cloud;
    var act = IDLE_ACTIVITIES[uiState.activityIdx % IDLE_ACTIVITIES.length];
    var mood = uiState.mood;
    var dx = Math.max(-2.6, Math.min(2.6, uiState.eyeDx));
    var dy = Math.max(-1.9, Math.min(1.9, uiState.eyeDy));

    var bodyGradId = 'smykMuse3dBody_' + pfx;
    var torsoGradId = 'smykMuse3dTorso_' + pfx;
    var earGradId = 'smykMuse3dEar_' + pfx;
    var innerEarGradId = 'smykMuse3dInEar_' + pfx;
    var irisGradId = 'smykMuse3dIris_' + pfx;
    var scleraGradId = 'smykMuse3dSclera_' + pfx;
    var blushGradId = 'smykMuse3dBlush_' + pfx;
    var cupGradId = 'smykMuse3dCup_' + pfx;
    var chaiGradId = 'smykMuse3dChai_' + pfx;
    var auraGradId = 'smykMuse3dAura_' + pfx;
    var groundGradId = 'smykMuse3dGround_' + pfx;
    var aoGradId = 'smykMuse3dAO_' + pfx;
    var shadowFilterId = 'smykMuse3dSoft_' + pfx;
    var glowFilterId = 'smykMuse3dGlow_' + pfx;

    // Skin-specific sculpted 3D claymorphic ears / crown topper (ZERO outer cartoon strokes!)
    var earsSvg = '';
    if (skin.id === 'mochi_cloud') {
      earsSvg =
        '<g class="smyk-muse-ears-grp">' +
          '<circle cx="43" cy="28" r="14" fill="url(#' + bodyGradId + ')"/>' +
          '<circle cx="64" cy="21" r="16.5" fill="url(#' + bodyGradId + ')"/>' +
          '<circle cx="85" cy="28" r="14" fill="url(#' + bodyGradId + ')"/>' +
          '<ellipse cx="59" cy="14" rx="7.5" ry="3.2" transform="rotate(-14 59 14)" fill="#FFFFFF" opacity="0.68"/>' +
          '<circle cx="82" cy="13" r="2.6" fill="#FDE047" filter="url(#' + glowFilterId + ')" class="smyk-muse-sparkle-a"/>' +
        '</g>';
    } else if (skin.id === 'agrippa_bunny_bear') {
      earsSvg =
        '<g class="smyk-muse-ears-grp">' +
          '<ellipse cx="42" cy="23" rx="10" ry="19" transform="rotate(-14 42 23)" fill="url(#' + earGradId + ')"/>' +
          '<ellipse cx="42" cy="24" rx="4.9" ry="11.8" transform="rotate(-14 42 24)" fill="url(#' + innerEarGradId + ')" opacity="0.92"/>' +
          '<ellipse cx="86" cy="23" rx="10" ry="19" transform="rotate(14 86 23)" fill="url(#' + earGradId + ')"/>' +
          '<ellipse cx="86" cy="24" rx="4.9" ry="11.8" transform="rotate(14 86 24)" fill="url(#' + innerEarGradId + ')" opacity="0.92"/>' +
        '</g>';
    } else if (skin.id === 'starlight_kitty') {
      earsSvg =
        '<g class="smyk-muse-ears-grp">' +
          '<path d="M31 44 Q32 19 40 15 Q51 22 56 34 Z" fill="url(#' + earGradId + ')"/>' +
          '<path d="M36 39 Q37 24 42 21 Q48 26 51 33 Z" fill="url(#' + innerEarGradId + ')" opacity="0.9"/>' +
          '<path d="M97 44 Q96 19 88 15 Q77 22 72 34 Z" fill="url(#' + earGradId + ')"/>' +
          '<path d="M92 39 Q91 24 86 21 Q80 26 77 33 Z" fill="url(#' + innerEarGradId + ')" opacity="0.9"/>' +
          '<polygon points="64,25 66.2,30 71.5,30.5 67.4,33.9 68.7,39 64,36.2 59.3,39 60.6,33.9 56.5,30.5 61.8,30" fill="#FDE047" filter="url(#' + glowFilterId + ')" class="smyk-muse-sparkle-a"/>' +
        '</g>';
    } else {
      earsSvg =
        '<g class="smyk-muse-ears-grp">' +
          '<path d="M32 42 Q26 14 51 28 Z" fill="url(#' + earGradId + ')"/>' +
          '<path d="M96 42 Q102 14 77 28 Z" fill="url(#' + earGradId + ')"/>' +
          '<path d="M28 74 Q16 86 30 100 Q38 92 38 78 Z" fill="url(#' + earGradId + ')" opacity="0.92"/>' +
          '<path d="M100 74 Q112 86 98 100 Q90 92 90 78 Z" fill="url(#' + earGradId + ')" opacity="0.92"/>' +
        '</g>';
    }

    // Soft sculpted 3D eyebrows (no harsh ink outlines)
    var browsSvg = '';
    if (mood === 'error_empathy') {
      browsSvg =
        '<path d="M40 44.5 Q47 41.5 53 46.2" fill="none" stroke="rgba(71,85,105,0.68)" stroke-width="2.2" stroke-linecap="round"/>' +
        '<path d="M88 44.5 Q81 41.5 75 46.2" fill="none" stroke="rgba(71,85,105,0.68)" stroke-width="2.2" stroke-linecap="round"/>';
    } else if (mood === 'thinking') {
      browsSvg =
        '<path d="M40 44 Q47 40 54 44" fill="none" stroke="rgba(71,85,105,0.68)" stroke-width="2.1" stroke-linecap="round"/>' +
        '<path d="M74 45.8 Q81 43.2 88 42.4" fill="none" stroke="rgba(71,85,105,0.68)" stroke-width="2.1" stroke-linecap="round"/>';
    } else if (mood === 'listening' || mood === 'speaking' || mood === 'celebrate') {
      browsSvg =
        '<path d="M40 42 Q47 37.5 54 42" fill="none" stroke="rgba(71,85,105,0.62)" stroke-width="2.1" stroke-linecap="round"/>' +
        '<path d="M74 42 Q81 37.5 88 42" fill="none" stroke="rgba(71,85,105,0.62)" stroke-width="2.1" stroke-linecap="round"/>';
    } else {
      browsSvg =
        '<path d="M41 43 Q48 40 54 43" fill="none" stroke="rgba(100,116,139,0.52)" stroke-width="1.8" stroke-linecap="round"/>' +
        '<path d="M74 43 Q80 40 87 43" fill="none" stroke="rgba(100,116,139,0.52)" stroke-width="1.8" stroke-linecap="round"/>';
    }

    // Glossy 3D spherical eyes with multi-stop iris gradients, dual white specular catchlights & rAF pupil tracking
    var eyesSvg = '';
    if (mood === 'celebrate') {
      eyesSvg =
        '<path d="M41 57 Q49 46.5 57 57" fill="none" stroke="#1E1B4B" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M71 57 Q79 46.5 87 57" fill="none" stroke="#1E1B4B" stroke-width="3.2" stroke-linecap="round"/>' +
        '<circle cx="49" cy="48.5" r="2.1" fill="#FDE047" class="smyk-muse-sparkle-a"/>' +
        '<circle cx="79" cy="48.5" r="2.1" fill="#FDE047" class="smyk-muse-sparkle-b"/>';
    } else if (uiState.blinking) {
      eyesSvg =
        '<path d="M41 57 Q49 61.2 57 57" fill="none" stroke="#1E1B4B" stroke-width="2.7" stroke-linecap="round"/>' +
        '<path d="M71 57 Q79 61.2 87 57" fill="none" stroke="#1E1B4B" stroke-width="2.7" stroke-linecap="round"/>';
    } else {
      var tr = 'translate(' + dx.toFixed(2) + ' ' + dy.toFixed(2) + ')';
      eyesSvg =
        // Soft 3D eye-socket ambient occlusion
        '<ellipse cx="49" cy="57.2" rx="10.4" ry="11.0" fill="rgba(30,27,75,0.09)"/>' +
        '<ellipse cx="79" cy="57.2" rx="10.4" ry="11.0" fill="rgba(30,27,75,0.09)"/>' +
        // 3D shaded glossy sclera (zero flat stroke!)
        '<ellipse cx="49" cy="56" rx="9.6" ry="10.4" fill="url(#' + scleraGradId + ')"/>' +
        '<ellipse cx="79" cy="56" rx="9.6" ry="10.4" fill="url(#' + scleraGradId + ')"/>' +
        // Smooth cursor-tracking iris + pupil + dual specular catchlights
        '<g class="smyk-muse-eye-track" transform="' + tr + '">' +
          '<circle class="smyk-muse-pupil" cx="49" cy="56" r="6.9" fill="url(#' + irisGradId + ')"/>' +
          '<circle class="smyk-muse-pupil" cx="79" cy="56" r="6.9" fill="url(#' + irisGradId + ')"/>' +
          '<circle cx="49" cy="56.3" r="3.5" fill="#0F172A"/>' +
          '<circle cx="79" cy="56.3" r="3.5" fill="#0F172A"/>' +
          // Luminous lower iris crescent bounce
          '<path d="M45.6 59.3 Q49 62.1 52.4 59.3" fill="none" stroke="rgba(255,255,255,0.78)" stroke-width="1.6" stroke-linecap="round"/>' +
          '<path d="M75.6 59.3 Q79 62.1 82.4 59.3" fill="none" stroke="rgba(255,255,255,0.78)" stroke-width="1.6" stroke-linecap="round"/>' +
          // Dual white specular catchlights
          '<circle class="smyk-muse-sparkle-a" cx="46.4" cy="53.1" r="2.8" fill="#FFFFFF"/>' +
          '<circle class="smyk-muse-sparkle-a" cx="76.4" cy="53.1" r="2.8" fill="#FFFFFF"/>' +
          '<circle class="smyk-muse-sparkle-b" cx="51.6" cy="58.2" r="1.35" fill="#FFFFFF" opacity="0.94"/>' +
          '<circle class="smyk-muse-sparkle-b" cx="81.6" cy="58.2" r="1.35" fill="#FFFFFF" opacity="0.94"/>' +
        '</g>' +
        // Soft sculpted upper lash shadow curve
        '<path d="M39.8 51.8 Q49 43.4 58.2 51.6" fill="none" stroke="rgba(24,24,27,0.82)" stroke-width="2.1" stroke-linecap="round"/>' +
        '<path d="M69.8 51.6 Q79 43.4 88.2 51.8" fill="none" stroke="rgba(24,24,27,0.82)" stroke-width="2.1" stroke-linecap="round"/>';
    }

    // Expressive soft-shaded mouth
    var mouthSvg = '';
    if (skin.id === 'sage_owl') {
      mouthSvg = '<path d="M59.5 64.5 Q64 61 68.5 64.5 L64 71.5 Z" fill="#F59E0B"/>';
    } else if (mood === 'error_empathy') {
      mouthSvg = '<path d="M57.5 70.5 Q64 65.5 70.5 70.5" fill="none" stroke="#475569" stroke-width="2.2" stroke-linecap="round"/>';
    } else if (mood === 'speaking' || mood === 'celebrate') {
      mouthSvg =
        '<g class="smyk-muse-talk-mouth">' +
          '<path d="M56 66 Q64 76.5 72 66 Z" fill="#FB7185"/>' +
          '<path d="M59.5 70.5 Q64 74 68.5 70.5" fill="none" stroke="#FFE4E6" stroke-width="1.8" stroke-linecap="round"/>' +
        '</g>';
    } else if (mood === 'thinking') {
      mouthSvg = '<ellipse cx="66" cy="69" rx="3.1" ry="2.4" fill="#FDA4AF"/>';
    } else if (mood === 'listening') {
      mouthSvg = '<path d="M57.5 67 Q64 72 70.5 67" fill="none" stroke="#475569" stroke-width="2.2" stroke-linecap="round"/>';
    } else {
      mouthSvg = '<path d="M56.5 66 Q60.2 71 64 67.2 Q67.8 71 71.5 66" fill="none" stroke="#475569" stroke-width="2.2" stroke-linecap="round"/>';
    }

    // Skin charm accents (soft metallic/glass accents)
    var detailSvg = '';
    if (skin.id === 'sage_owl') {
      detailSvg =
        '<circle cx="49" cy="56" r="12.2" fill="none" stroke="' + skin.accent + '" stroke-width="1.7" opacity="0.65"/>' +
        '<circle cx="79" cy="56" r="12.2" fill="none" stroke="' + skin.accent + '" stroke-width="1.7" opacity="0.65"/>' +
        '<line x1="61.2" y1="56" x2="66.8" y2="56" stroke="' + skin.accent + '" stroke-width="1.7" opacity="0.65"/>';
    } else if (skin.id === 'starlight_kitty') {
      detailSvg =
        '<line x1="26" y1="62" x2="36" y2="63.5" stroke="#8B5CF6" stroke-width="1.4" stroke-linecap="round" opacity="0.58"/>' +
        '<line x1="26" y1="68" x2="36" y2="68" stroke="#8B5CF6" stroke-width="1.4" stroke-linecap="round" opacity="0.58"/>' +
        '<line x1="102" y1="62" x2="92" y2="63.5" stroke="#8B5CF6" stroke-width="1.4" stroke-linecap="round" opacity="0.58"/>' +
        '<line x1="102" y1="68" x2="92" y2="68" stroke="#8B5CF6" stroke-width="1.4" stroke-linecap="round" opacity="0.58"/>';
    } else if (skin.id === 'agrippa_bunny_bear') {
      detailSvg =
        '<path d="M44 82 Q64 90 84 82 Q82 89 64 93 Q46 89 44 82 Z" fill="#E0569C" opacity="0.9"/>' +
        '<circle cx="64" cy="87" r="3.8" fill="#FDE047"/>';
    }

    // Sculpted 3D Claymorphic Paws with lively right-paw wave animation
    var pawsSvg =
      '<g class="smyk-muse-paws-grp">' +
        '<ellipse cx="44" cy="96" rx="8.8" ry="6.4" transform="rotate(-18 44 96)" fill="url(#' + bodyGradId + ')"/>' +
        '<ellipse cx="42" cy="94" rx="3.4" ry="1.8" transform="rotate(-18 42 94)" fill="#FFFFFF" opacity="0.65"/>' +
        '<g class="smyk-muse-wave-arm">' +
          '<ellipse cx="86" cy="92" rx="8.8" ry="6.4" transform="rotate(-24 86 92)" fill="url(#' + bodyGradId + ')"/>' +
          '<ellipse cx="84" cy="90" rx="3.4" ry="1.8" transform="rotate(-24 84 90)" fill="#FFFFFF" opacity="0.65"/>' +
        '</g>' +
      '</g>';

    // Polished 3D State & Idle Props (ZERO flat cartoon strokes!)
    var propSvg = '';
    if (mood === 'error_empathy') {
      propSvg =
        '<g class="smyk-muse-prop">' +
          '<rect x="51" y="89.5" width="26" height="16" rx="7.5" fill="url(#' + cupGradId + ')"/>' +
          '<rect x="53" y="91" width="22" height="13" rx="6" fill="#FEE2E2"/>' +
          '<path d="M64 93.5 v8 M60 97.5 h8" stroke="#EF4444" stroke-width="2.4" stroke-linecap="round"/>' +
        '</g>';
    } else if (mood === 'thinking') {
      propSvg =
        '<g class="smyk-muse-prop smyk-muse-orbit-orb">' +
          '<circle cx="96" cy="24" r="5.6" fill="url(#' + irisGradId + ')" filter="url(#' + glowFilterId + ')"/>' +
          '<circle cx="94.2" cy="22.2" r="1.9" fill="#FFFFFF" opacity="0.9"/>' +
          '<circle cx="104" cy="34" r="2.8" fill="#C4B5FD" opacity="0.88"/>' +
        '</g>';
    } else if (mood === 'listening') {
      propSvg =
        '<g class="smyk-muse-prop smyk-muse-listen-ripple">' +
          '<circle cx="64" cy="64" r="54" fill="none" stroke="' + skin.accent + '" stroke-width="2.4" stroke-dasharray="6 6" opacity="0.68"/>' +
          '<circle cx="64" cy="64" r="60" fill="none" stroke="' + skin.accent + '" stroke-width="1.4" opacity="0.38"/>' +
        '</g>';
    } else if (mood === 'celebrate') {
      propSvg =
        '<g class="smyk-muse-confetti">' +
          '<circle cx="24" cy="24" r="4.2" fill="#E0569C" filter="url(#' + glowFilterId + ')"/>' +
          '<circle cx="104" cy="24" r="4.2" fill="#6D5DFB" filter="url(#' + glowFilterId + ')"/>' +
          '<polygon points="64,6 66,11 71,11.5 67,14.8 68,20 64,17 60,20 61,14.8 57,11.5 62,11" fill="#FDE047" filter="url(#' + glowFilterId + ')"/>' +
          '<rect x="19" y="48" width="6" height="6" rx="2.2" fill="#10B981" transform="rotate(20 22 50)"/>' +
          '<rect x="103" y="48" width="6" height="6" rx="2.2" fill="#F59E0B" transform="rotate(-18 106 50)"/>' +
        '</g>';
    } else if (act.id === 'sipping_chai' || act.id === 'peeking' || act.id === 'reading_watering' || act.id === 'mini_laptop' || act.id === 'reminder_bell') {
      // Default signature 3D glossy ceramic chai cup with translucent rising steam wisps (zero flat outlines!)
      propSvg =
        '<g class="smyk-muse-prop smyk-muse-chai-cup">' +
          // Rising translucent steam wisps
          '<path class="smyk-muse-steam-a" d="M59.5 87 C58 83 62 81 60.5 77.5" fill="none" stroke="rgba(255,255,255,0.78)" stroke-width="2" stroke-linecap="round"/>' +
          '<path class="smyk-muse-steam-b" d="M66.5 86.5 C68.5 82.5 64.5 80 66.2 76" fill="none" stroke="rgba(255,255,255,0.68)" stroke-width="1.8" stroke-linecap="round"/>' +
          // 3D ceramic handle
          '<path d="M72 93 C77.5 93 77.5 101.5 71 101.5" fill="none" stroke="url(#' + cupGradId + ')" stroke-width="3.2" stroke-linecap="round"/>' +
          // 3D glossy ceramic cup body
          '<path d="M54 90.5 L56.8 104.2 Q64 107.2 71.2 104.2 L74 90.5 Z" fill="url(#' + cupGradId + ')"/>' +
          // Ceramic rim & warm masala chai liquid ellipse
          '<ellipse cx="64" cy="90.6" rx="10" ry="2.7" fill="#FFFBEB"/>' +
          '<ellipse cx="64" cy="90.8" rx="8.2" ry="1.8" fill="url(#' + chaiGradId + ')"/>' +
          // Glossy vertical ceramic specular highlight
          '<ellipse cx="58.5" cy="97.5" rx="1.6" ry="4.5" transform="rotate(-6 58.5 97.5)" fill="#FFFFFF" opacity="0.72"/>' +
        '</g>';
    } else if (act.id === 'evening_stretch') {
      pawsSvg =
        '<g class="smyk-muse-paws-grp">' +
          '<ellipse cx="36" cy="84" rx="7.8" ry="5.6" transform="rotate(-42 36 84)" fill="url(#' + bodyGradId + ')"/>' +
          '<ellipse cx="92" cy="84" rx="7.8" ry="5.6" transform="rotate(42 92 84)" fill="url(#' + bodyGradId + ')"/>' +
        '</g>';
      propSvg =
        '<g class="smyk-muse-prop">' +
          '<circle cx="28" cy="70" r="2.6" fill="#FDE047" filter="url(#' + glowFilterId + ')" class="smyk-muse-sparkle-a"/>' +
          '<circle cx="100" cy="70" r="2.6" fill="#C4B5FD" filter="url(#' + glowFilterId + ')" class="smyk-muse-sparkle-b"/>' +
        '</g>';
    }

    var blushOp = (mood === 'celebrate' || mood === 'speaking') ? '0.84' : '0.62';
    var headTilt = mood === 'thinking' ? ' rotate(-7 64 60)' : (mood === 'error_empathy' ? ' rotate(4 64 60)' : '');

    return (
      '<svg class="smyk-muse1080-svg" data-muse-3d="1" data-muse-live-3d="1" data-muse-skin="' + skin.id + '" data-muse-version="v12.1.0" data-muse-zero-outline="1" viewBox="0 0 128 128" width="' + sz + '" height="' + sz + '" aria-hidden="true">' +
        '<defs>' +
          '<radialGradient id="' + auraGradId + '" cx="50%" cy="50%" r="48%">' +
            '<stop offset="0%" stop-color="' + skin.accent + '" stop-opacity="0.22"/>' +
            '<stop offset="68%" stop-color="' + skin.rimLight + '" stop-opacity="0.08"/>' +
            '<stop offset="100%" stop-color="' + skin.rimLight + '" stop-opacity="0"/>' +
          '</radialGradient>' +
          // 3D Claymorphic Head Key-Light + Lavender Subsurface Bounce
          '<radialGradient id="' + bodyGradId + '" cx="33%" cy="24%" r="76%" fx="30%" fy="19%">' +
            '<stop offset="0%" stop-color="' + skin.bodyHighlight + '"/>' +
            '<stop offset="30%" stop-color="' + skin.bodyTop + '"/>' +
            '<stop offset="70%" stop-color="' + skin.bodyMid + '"/>' +
            '<stop offset="92%" stop-color="' + skin.bodyBot + '"/>' +
            '<stop offset="100%" stop-color="' + skin.rimLight + '"/>' +
          '</radialGradient>' +
          '<radialGradient id="' + torsoGradId + '" cx="38%" cy="24%" r="76%">' +
            '<stop offset="0%" stop-color="' + skin.bodyHighlight + '"/>' +
            '<stop offset="46%" stop-color="' + skin.bodyMid + '"/>' +
            '<stop offset="88%" stop-color="' + skin.bodyBot + '"/>' +
            '<stop offset="100%" stop-color="' + skin.rimLight + '"/>' +
          '</radialGradient>' +
          '<radialGradient id="' + earGradId + '" cx="34%" cy="26%" r="74%">' +
            '<stop offset="0%" stop-color="' + skin.bodyHighlight + '"/>' +
            '<stop offset="52%" stop-color="' + skin.earFill + '"/>' +
            '<stop offset="100%" stop-color="' + skin.bodyBot + '"/>' +
          '</radialGradient>' +
          '<radialGradient id="' + innerEarGradId + '" cx="45%" cy="35%" r="65%">' +
            '<stop offset="0%" stop-color="#FFE4E6"/>' +
            '<stop offset="65%" stop-color="' + skin.innerEar + '"/>' +
            '<stop offset="100%" stop-color="' + skin.blush + '"/>' +
          '</radialGradient>' +
          '<radialGradient id="' + scleraGradId + '" cx="42%" cy="32%" r="68%">' +
            '<stop offset="0%" stop-color="#FFFFFF"/>' +
            '<stop offset="76%" stop-color="#F8FAFC"/>' +
            '<stop offset="100%" stop-color="#E2E8F0"/>' +
          '</radialGradient>' +
          '<radialGradient id="' + irisGradId + '" cx="38%" cy="30%" r="70%">' +
            '<stop offset="0%" stop-color="' + skin.irisTop + '"/>' +
            '<stop offset="56%" stop-color="' + skin.irisMid + '"/>' +
            '<stop offset="100%" stop-color="' + skin.irisDeep + '"/>' +
          '</radialGradient>' +
          '<radialGradient id="' + blushGradId + '" cx="50%" cy="50%" r="50%">' +
            '<stop offset="0%" stop-color="' + skin.blush + '" stop-opacity="' + blushOp + '"/>' +
            '<stop offset="100%" stop-color="' + skin.blush + '" stop-opacity="0"/>' +
          '</radialGradient>' +
          '<radialGradient id="' + cupGradId + '" cx="32%" cy="28%" r="78%">' +
            '<stop offset="0%" stop-color="#FFFDF8"/>' +
            '<stop offset="45%" stop-color="#FDE68A"/>' +
            '<stop offset="86%" stop-color="#F59E0B"/>' +
            '<stop offset="100%" stop-color="#D97706"/>' +
          '</radialGradient>' +
          '<radialGradient id="' + chaiGradId + '" cx="42%" cy="40%" r="65%">' +
            '<stop offset="0%" stop-color="#D97706"/>' +
            '<stop offset="100%" stop-color="#78350F"/>' +
          '</radialGradient>' +
          '<radialGradient id="' + aoGradId + '" cx="50%" cy="25%" r="55%">' +
            '<stop offset="0%" stop-color="#1E1B4B" stop-opacity="0.22"/>' +
            '<stop offset="100%" stop-color="#1E1B4B" stop-opacity="0"/>' +
          '</radialGradient>' +
          '<radialGradient id="' + groundGradId + '" cx="50%" cy="50%" r="50%">' +
            '<stop offset="0%" stop-color="#1E1B4B" stop-opacity="0.28"/>' +
            '<stop offset="65%" stop-color="#312E81" stop-opacity="0.10"/>' +
            '<stop offset="100%" stop-color="#312E81" stop-opacity="0"/>' +
          '</radialGradient>' +
          '<filter id="' + shadowFilterId + '" x="-18%" y="-18%" width="136%" height="136%">' +
            '<feDropShadow dx="0" dy="5" stdDeviation="3.8" flood-color="#1E1B4B" flood-opacity="0.20"/>' +
          '</filter>' +
          '<filter id="' + glowFilterId + '" x="-40%" y="-40%" width="180%" height="180%">' +
            '<feGaussianBlur stdDeviation="1.6" result="b"/>' +
            '<feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>' +
          '</filter>' +
        '</defs>' +
        // Luminous backdrop aura + soft blurred 3D ground shadow that scales with float!
        '<circle cx="64" cy="64" r="56" fill="url(#' + auraGradId + ')"/>' +
        '<ellipse class="smyk-muse-ground-shadow" cx="64" cy="118" rx="30" ry="6.2" fill="url(#' + groundGradId + ')"/>' +
        '<g class="smyk-muse-float-body" filter="url(#' + shadowFilterId + ')">' +
          // Plush 3D rounded claymorphic torso (ZERO flat stroke!)
          '<path d="M40 84 C40 73 88 73 88 84 C91 103 82 113 64 113 C46 113 37 103 40 84 Z" fill="url(#' + torsoGradId + ')"/>' +
          '<ellipse cx="64" cy="97" rx="15.5" ry="10.8" fill="#FFFFFF" opacity="0.48"/>' +
          // Neck ambient occlusion under head
          '<ellipse cx="64" cy="86.5" rx="22" ry="6.2" fill="url(#' + aoGradId + ')"/>' +
          // Sculpted volumetric head group (gentle tilt in Thinking / Empathy states)
          '<g class="smyk-muse-head-grp" transform="' + headTilt + '">' +
            earsSvg +
            '<path d="M64 25 C89 25 102 39 102 59 C102 78 86 89 64 89 C42 89 26 78 26 59 C26 39 39 25 64 25 Z" fill="url(#' + bodyGradId + ')"/>' +
            // Top-left warm specular key sheen + bottom-right rim-light bounce (no outer outline!)
            '<ellipse cx="48" cy="35" rx="14.5" ry="5.4" transform="rotate(-20 48 35)" fill="#FFFFFF" opacity="0.76"/>' +
            '<ellipse cx="83" cy="79" rx="11.5" ry="3.8" transform="rotate(-16 83 79)" fill="' + skin.rimLight + '" opacity="0.62"/>' +
            '<ellipse cx="38" cy="66" rx="10" ry="5.8" fill="url(#' + blushGradId + ')"/>' +
            '<ellipse cx="90" cy="66" rx="10" ry="5.8" fill="url(#' + blushGradId + ')"/>' +
            browsSvg +
            '<g class="smyk-muse-eye-open">' + eyesSvg + '</g>' +
            mouthSvg +
            detailSvg +
          '</g>' +
          pawsSvg +
          propSvg +
        '</g>' +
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
    // v12.1.11 Compact Corner Clearance (replacing v12.1.7 bottom: 80px lift): bottom 12px desktop / 74px mobile above Mobile Bottom Nav with >= 24px gap from 6:30 PM Wrap-Up & table ACTIONS!
    var safeBottom = isMobile ? 74 : 12;
    var safeSide = isMobile ? 10 : 14;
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
    var legacyIds = [
      'smyk970Muse3dDock', 'smyk970MusePanel', 'smyk900BuddyLauncher',
      'smyk910MuseBuddyLauncher', 'smyk982BuddyRig', 'smyk982DockTuckToggle',
      'smyk1010FabStrip', 'smyk982BuddyQuickHoverActions'
    ];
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
      '#smyk1214MobileDock',
      '#smyk1200WrapUpBanner',
      '[id*="WrapUp"]',
      '[id*="TeamView"]',
      'button[data-action*="team-view"]',
      '.smyk1137-pager',
      '.pager700',
      '.pagination',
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
    var submitNearCorner = false;
    if (hits.length === 0) {
      var vw = window.innerWidth || 1440;
      var vh = window.innerHeight || 900;
      var submitSelectors = ['.modal button[type="submit"]', '[role="dialog"] button[type="submit"]', 'button.smyk-primary-submit'];
      for (var si = 0; si < submitSelectors.length && !submitNearCorner; si++) {
        var sEls = document.querySelectorAll(submitSelectors[si]);
        for (var sj = 0; sj < sEls.length; sj++) {
          var sr = sEls[sj] && sEls[sj].getBoundingClientRect ? sEls[sj].getBoundingClientRect() : null;
          if (sr && sr.width > 0 && sr.height > 0 && sr.right >= vw - 220 && sr.bottom >= vh - 160) {
            submitNearCorner = true;
            break;
          }
        }
      }
    }
    if (hits.length > 0 || submitNearCorner) {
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
      '/* Supersede legacy bottom-right Muse/Buddy & floating How To / Voice Issue pills cleanly */\n' +
      'html body #smyk970Muse3dDock, html body #smyk970MusePanel, html body #smyk900BuddyLauncher, html body #smyk910MuseBuddyLauncher, html body #smyk982BuddyRig, html body #smyk982DockTuckToggle, html body #smyk1010FabStrip, html body .smyk1010-fab-strip, html body #smyk982BuddyQuickHoverActions {\n' +
      '  display: none !important; visibility: hidden !important; opacity: 0 !important; width: 0 !important; height: 0 !important; max-width: 0 !important; max-height: 0 !important; overflow: hidden !important; pointer-events: none !important;\n' +
      '}\n' +
      '#smykMuse1080Root {\n' +
      '  position: fixed; z-index: 9400; display: flex; flex-direction: column; align-items: flex-end; gap: 0;\n' +
      '  user-select: none; -webkit-user-select: none; touch-action: none; background: transparent;\n' +
      '  transition: transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1), left 0.28s ease, right 0.28s ease, bottom 0.28s ease;\n' +
      '  font-family: "Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif;\n' +
      '}\n' +
      '#smykMuse1080Root.is-mini-peek .smyk-muse1080-pod { width: 46px; height: 54px; }\n' +
      '#smykMuse1080Root.is-mini-peek .smyk-muse1080-svg { width: 44px; height: 44px; }\n' +
      '/* v12.1.7: Plush 3D Muse WebP companion with 60fps floating bob, 3D hover tilt, dynamic ground shadow & "Ask Muse" micro-pill */\n' +
      '.smyk-muse1080-pod {\n' +
      '  position: relative; width: 78px; height: 92px; border-radius: 22px; border: none;\n' +
      '  background: transparent; box-shadow: none; perspective: 420px;\n' +
      '  display: flex; flex-direction: column; align-items: center; justify-content: flex-end; cursor: grab; padding: 0;\n' +
      '  transition: transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1), filter 0.25s ease;\n' +
      '}\n' +
      '.smyk-muse1217-img-wrap {\n' +
      '  position: relative; width: 68px; height: 68px; display: flex; align-items: center; justify-content: center;\n' +
      '  transform-style: preserve-3d; animation: smykMuseFloat1080 3.6s ease-in-out infinite; will-change: transform;\n' +
      '}\n' +
      '.smyk-muse1217-img {\n' +
      '  width: 66px; height: 66px; object-fit: contain; pointer-events: none; display: block; border-radius: 50%;\n' +
      '  filter: drop-shadow(0 10px 16px rgba(109, 93, 251, 0.24)) drop-shadow(0 3px 6px rgba(15, 23, 42, 0.14));\n' +
      '  transform: rotateY(var(--muse-tilt-y, 0deg)) rotateX(var(--muse-tilt-x, 0deg));\n' +
      '  transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), filter 0.24s ease;\n' +
      '}\n' +
      '#smykMuse1080Root.is-blinking .smyk-muse1217-img { transform: rotateY(var(--muse-tilt-y, 0deg)) rotateX(var(--muse-tilt-x, 0deg)) scaleY(0.95) scaleX(1.03); filter: brightness(1.04) drop-shadow(0 8px 14px rgba(109,93,251,0.22)); }\n' +
      '#smykMuse1080Root.mood-thinking .smyk-muse1217-img-wrap { animation: smykMusePulse1080 1.2s ease-in-out infinite; }\n' +
      '#smykMuse1080Root.mood-celebrate .smyk-muse1217-img-wrap { animation: smykMuseCelebrate1218 0.65s cubic-bezier(0.34, 1.56, 0.64, 1) 3; }\n' +
      '@keyframes smykMuseWave1218 { 0%,100% { transform: rotate(0deg) scale(1.07); } 30% { transform: rotate(-7deg) scale(1.1); } 65% { transform: rotate(6deg) scale(1.09); } }\n' +
      '@keyframes smykMuseCelebrate1218 { 0%,100% { transform: translateY(0) scale(1); } 45% { transform: translateY(-12px) scale(1.12); } }\n' +
      '.smyk-muse1080-pod:hover .smyk-muse1217-img { animation: smykMuseWave1218 0.75s ease-in-out 1; transform: rotateY(-10deg) rotateX(6deg) scale(1.08); }\n' +
      '.smyk-muse1217-shadow {\n' +
      '  width: 44px; height: 8px; border-radius: 999px; margin-top: -2px; pointer-events: none;\n' +
      '  background: radial-gradient(ellipse at center, rgba(15, 23, 42, 0.28) 0%, rgba(15, 23, 42, 0) 72%);\n' +
      '  animation: smykMuseShadowScale1210 3.6s ease-in-out infinite; will-change: transform, opacity;\n' +
      '}\n' +
      '.smyk-muse1217-ask-pill {\n' +
      '  margin-top: 2px; padding: 2px 9px; border-radius: 999px; font-size: 10.5px; font-weight: 800;\n' +
      '  letter-spacing: -0.01em; white-space: nowrap; pointer-events: none;\n' +
      '  background: linear-gradient(135deg, #6D5DFB, #5B4CF0); color: #FFFFFF;\n' +
      '  box-shadow: 0 4px 10px rgba(109, 93, 251, 0.32), inset 0 1px 0 rgba(255,255,255,0.35);\n' +
      '}\n' +
      '.smyk-muse1080-pod:hover { transform: translateY(-4px); }\n' +
      '.smyk-muse1080-pod:active { cursor: grabbing; transform: scale(0.95); }\n' +
      '/* v11.3.1: ZERO permanent floating label/pill outside drawer — brief non-blocking hover tooltip only */\n' +
      '.smyk-muse1080-pill {\n' +
      '  position: absolute; bottom: calc(100% + 4px); right: 0; opacity: 0; visibility: hidden; pointer-events: none;\n' +
      '  background: rgba(24, 24, 27, 0.88); color: #FAFAFA; border: 1px solid rgba(255, 255, 255, 0.14); border-radius: 999px;\n' +
      '  padding: 4px 10px; font-size: 11px; font-weight: 700; letter-spacing: -0.01em;\n' +
      '  white-space: nowrap; max-width: 170px; overflow: hidden; text-overflow: ellipsis; transition: opacity 0.18s ease;\n' +
      '}\n' +
      '#smykMuse1080Root:hover .smyk-muse1080-pill { opacity: 1; visibility: visible; }\n' +
      '#smykMuse1080Root.is-mini-peek .smyk-muse1080-pill { display: none !important; }\n' +
      '.smyk-muse1080-err-dot {\n' +
      '  position: absolute; top: 0; right: 0; min-width: 21px; height: 21px; border-radius: 999px;\n' +
      '  background: linear-gradient(145deg, #FB7185, #DC2626); color: #FFF; font-size: 10.5px; font-weight: 800; display: none;\n' +
      '  align-items: center; justify-content: center; padding: 0 5px; border: 2px solid var(--bg-card, #FCFBF9);\n' +
      '  box-shadow: 0 4px 10px rgba(220, 38, 38, 0.36), inset 0 1px 2px rgba(255,255,255,0.45);\n' +
      '  animation: smykMusePulse1080 1.4s ease-in-out infinite;\n' +
      '}\n' +
      '.smyk-muse1080-err-dot.has-err { display: flex; }\n' +
      '@keyframes smykMusePulse1080 { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.16); } }\n' +
      '@keyframes smykMuseFloat1080 { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-4.5px); } }\n' +
      '@keyframes smykMuseShadowScale1210 { 0%, 100% { transform: scaleX(1) scaleY(1); opacity: 0.92; } 50% { transform: scaleX(0.84) scaleY(0.84); opacity: 0.62; } }\n' +
      '@keyframes smykMuseSteam1210 { 0% { transform: translateY(2px); opacity: 0; } 45% { opacity: 0.85; } 100% { transform: translateY(-7px); opacity: 0; } }\n' +
      '@keyframes smykMuseEarWiggle1210 { 0%, 100% { transform: rotate(0deg); } 30% { transform: rotate(-5deg); } 65% { transform: rotate(5deg); } }\n' +
      '@keyframes smykMuseHopWave1210 { 0% { transform: translateY(0) scale(1); } 35% { transform: translateY(-10px) scale(1.08); } 68% { transform: translateY(1px) scale(0.96); } 100% { transform: translateY(0) scale(1); } }\n' +
      '@keyframes smykMuseOrbit1210 { 0%, 100% { transform: translate(0px, 0px) scale(1); } 50% { transform: translate(-4px, -5px) scale(1.12); } }\n' +
      '@keyframes smykMuseTwinkle1080 { 0%, 100% { opacity: 0.95; } 50% { opacity: 0.55; } }\n' +
      '.smyk-muse-float-body { animation: smykMuseFloat1080 3.6s ease-in-out infinite; will-change: transform; }\n' +
      '.smyk-muse-ground-shadow { transform-origin: 64px 118px; animation: smykMuseShadowScale1210 3.6s ease-in-out infinite; will-change: transform, opacity; }\n' +
      '.smyk-muse-steam-a { animation: smykMuseSteam1210 2.4s ease-in-out infinite; }\n' +
      '.smyk-muse-steam-b { animation: smykMuseSteam1210 2.4s ease-in-out 1.15s infinite; }\n' +
      '.smyk-muse-ears-grp { transform-origin: 64px 44px; transition: transform 0.25s ease; }\n' +
      '.smyk-muse1080-pod:hover .smyk-muse-ears-grp { animation: smykMuseEarWiggle1210 0.55s ease-in-out; }\n' +
      '.smyk-muse1080-pod.is-hopping { animation: smykMuseHopWave1210 0.48s cubic-bezier(0.34, 1.56, 0.64, 1); }\n' +
      '.smyk-muse-orbit-orb { animation: smykMuseOrbit1210 2.2s ease-in-out infinite; }\n' +
      '.smyk-muse1080-svg { pointer-events: none; }\n' +
      '.smyk-muse-sparkle-a { animation: smykMuseTwinkle1080 2.4s ease-in-out infinite; }\n' +
      '.smyk-muse-sparkle-b { animation: smykMuseTwinkle1080 2.4s ease-in-out 1.1s infinite; }\n' +
      '#smykMuse1080Root.mood-celebrate .smyk-muse1080-pod { animation: smykMusePulse1080 0.45s ease 3; }\n' +
      '@media (prefers-reduced-motion: reduce) {\n' +
      '  .smyk-muse-float-body, .smyk-muse-ground-shadow, .smyk-muse-steam-a, .smyk-muse-steam-b, .smyk-muse-sparkle-a, .smyk-muse-sparkle-b, .smyk-muse-orbit-orb { animation: none !important; }\n' +
      '}\n' +
      'html[data-theme-mode="night"] #smykMuseDrawerV1080, html[data-theme="dark"] #smykMuseDrawerV1080 { background: var(--bg-card, #1A1D26); color: var(--text-primary, #F3F4F6); border-color: var(--border-subtle, rgba(255,255,255,0.12)); }\n' +
      'html[data-theme-mode="eyecare"] #smykMuseDrawerV1080 { background: var(--bg-card, #FAF3E3); color: var(--text-primary, #2C2218); border-color: var(--border-subtle, rgba(92,75,59,0.18)); }\n' +
      'html[data-theme-mode="night"] .smyk-muse1080-tabs, html[data-theme-mode="night"] .smyk-muse1080-foot { background: #141720; border-color: rgba(255,255,255,0.10); }\n' +
      'html[data-theme-mode="eyecare"] .smyk-muse1080-tabs, html[data-theme-mode="eyecare"] .smyk-muse1080-foot { background: #F3E9D4; border-color: rgba(92,75,59,0.16); }\n' +
      'html[data-theme-mode="night"] .smyk-muse1080-msg.muse, html[data-theme-mode="night"] .smyk-muse1080-chip, html[data-theme-mode="night"] .smyk-muse1080-in, html[data-theme-mode="night"] .smyk-muse1080-skin-card { background: #232734; color: #F3F4F6; border-color: rgba(255,255,255,0.12); }\n' +
      'html[data-theme-mode="eyecare"] .smyk-muse1080-msg.muse, html[data-theme-mode="eyecare"] .smyk-muse1080-chip, html[data-theme-mode="eyecare"] .smyk-muse1080-in, html[data-theme-mode="eyecare"] .smyk-muse1080-skin-card { background: #F3E9D4; color: #2C2218; border-color: rgba(92,75,59,0.18); }\n' +
      '.smyk-muse1080-portrait-stage {\n' +
      '  display: flex; align-items: center; gap: 12px; padding: 10px 14px;\n' +
      '  background: radial-gradient(circle at 25% 45%, rgba(109,93,251,0.14), rgba(224,86,156,0.08) 55%, transparent 100%);\n' +
      '  border-bottom: 1px solid #E2DFD9;\n' +
      '}\n' +
      'html[data-theme="dark"] .smyk-muse1080-portrait-stage { border-bottom-color: #323542; }\n' +
      '.smyk-muse1080-portrait-meta { flex: 1; min-width: 0; }\n' +
      '.smyk-muse1080-mood-pill {\n' +
      '  display: inline-flex; align-items: center; gap: 5px; padding: 3px 9px; border-radius: 999px;\n' +
      '  background: rgba(109,93,251,0.12); color: #6D5DFB; font-size: 11px; font-weight: 800; margin-top: 4px;\n' +
      '}\n' +
      'html[data-theme="dark"] .smyk-muse1080-mood-pill { background: rgba(165,180,252,0.16); color: #A5B4FC; }\n' +
      '#smykMuseDrawerV1080 {\n' +
      '  position: fixed; right: 18px; bottom: 174px; z-index: 9450; width: 372px; max-width: calc(100vw - 24px);\n' +
      '  max-height: min(560px, calc(100dvh - 200px)); display: none; flex-direction: column;\n' +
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
      '.smyk-muse1080-tabs { display: flex; gap: 4px; padding: 8px 10px; border-top: 1px solid #E2DFD9; background: #F4F2EE; flex-shrink: 0; }\n' +
      'html[data-theme="dark"] .smyk-muse1080-tabs { background: #16171B; border-top-color: #323542; }\n' +
      '@keyframes smykMuseWaveArm { 0%,100% { transform: rotate(0deg); } 35% { transform: rotate(-16deg) translateY(-2px); } 65% { transform: rotate(8deg); } }\n' +
      '@keyframes smykMuseTalkMouth { 0%,100% { transform: scaleY(1); } 50% { transform: scaleY(0.45); } }\n' +
      '@keyframes smykMuseListenRipple { 0%,100% { opacity: 0.35; transform: scale(0.96); } 50% { opacity: 0.9; transform: scale(1.03); } }\n' +
      '.smyk-muse-wave-arm { transform-origin: 84px 96px; animation: smykMuseWaveArm 2.8s ease-in-out infinite; }\n' +
      '.smyk-muse-talk-mouth { transform-origin: 64px 68px; animation: smykMuseTalkMouth 0.28s ease-in-out infinite; }\n' +
      '.smyk-muse-listen-ripple { transform-origin: 64px 64px; animation: smykMuseListenRipple 1.1s ease-in-out infinite; }\n' +
      '.smyk-muse-eye-open { transform-origin: 64px 56px; transition: transform 0.12s ease; }\n' +
      '#smykMuse1080Root.is-blinking .smyk-muse-eye-open, #smykMuseDrawerV1080.is-blinking .smyk-muse-eye-open { transform: scaleY(0.08); }\n' +
      '.smyk-muse-voice-bar { display: flex; align-items: center; gap: 6px; padding: 8px 12px; border-bottom: 1px solid #E2DFD9; background: rgba(109,93,251,0.05); flex-wrap: wrap; }\n' +
      'html[data-theme="dark"] .smyk-muse-voice-bar { border-bottom-color: #323542; background: rgba(109,93,251,0.12); }\n' +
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
      '  #smykMuseDrawerV1080 { right: 8px; left: 8px; width: auto; bottom: calc(86px + env(safe-area-inset-bottom, 0px)); max-height: calc(100dvh - 140px); }\n' +
      '  .smyk-muse1080-pod { width: 60px; height: 74px; border-radius: 18px; }\n' +
      '  .smyk-muse1217-img-wrap { width: 52px; height: 52px; }\n' +
      '  .smyk-muse1217-img { width: 50px; height: 50px; }\n' +
      '  .smyk-muse1217-ask-pill { font-size: 9.5px; padding: 1px 7px; }\n' +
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

  function buildPlushMuse3dHtml(sizePx, showAskPill, idPrefix) {
    var sz = Number(sizePx || 64);
    var sk = SKINS[prefs.skin] || SKINS.mochi_cloud;
    return (
      '<span class="smyk-muse1217-img-wrap" data-muse-living="1" data-muse-skin="' + sk.id + '" data-legacy-poster="' + LEGACY_MUSE_POSTER_URL + '" style="width:' + sz + 'px;height:' + sz + 'px;">' +
        buildMascotSvg(sz, idPrefix || (showAskPill ? 'pod' : 'hero')) +
      '</span>' +
      '<span class="smyk-muse1217-shadow"></span>' +
      (showAskPill ? '<span class="smyk-muse1217-ask-pill">' + sk.emoji + ' Ask Muse</span>' : '')
    );
  }

  function refreshMascotVisual() {
    var slot = document.getElementById('smykMuse1080SvgSlot');
    if (slot) slot.innerHTML = buildPlushMuse3dHtml(64, true, 'pod');
    var portraitSlot = document.getElementById('smykMuse1080PortraitSvg');
    if (portraitSlot) portraitSlot.innerHTML = buildPlushMuse3dHtml(128, false, 'hero');
    var act = IDLE_ACTIVITIES[uiState.activityIdx % IDLE_ACTIVITIES.length];
    var moodLabels = {
      idle: act.icon + ' ' + act.label,
      listening: '👂 Listening closely...',
      thinking: '💭 Thinking through your screen...',
      speaking: '✨ Sharing answer',
      error_empathy: '🩺 Error Doctor ready',
      celebrate: '🎉 Woohoo! Task completed!'
    };
    var moodBadge = document.getElementById('smykMuse1080PortraitMood');
    if (moodBadge) moodBadge.textContent = moodLabels[uiState.mood] || moodLabels.idle;
    var pill = document.getElementById('smykMuse1080Pill');
    if (pill && uiState.mood !== 'celebrate') {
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
          '<button type="button" class="smyk-muse1080-chip" data-q="Check certificate status for 2604-21674">🏅 Cert 2604-21674?</button>' +
          '<button type="button" class="smyk-muse1080-chip" data-q="Due fee screenshot in someone else name or split payment">💳 3rd-Party/Split Pay?</button>' +
          '<button type="button" class="smyk-muse1080-chip" data-q="Pending fee mismatch showing wrong due for 2604-21674">💰 Fee Mismatch?</button>' +
          '<button type="button" class="smyk-muse1080-chip" data-q="Jaipur Bagru branch mark closed or working">🏢 Branch Status?</button>' +
          '<button type="button" class="smyk-muse1080-chip" data-q="Hiring manager missing opening">🧑‍💼 Hiring Opening?</button>' +
          '<button type="button" class="smyk-muse1080-chip" data-q="Why this error?">🩺 Error Doctor (' + snap.errorCount + ')</button>' +
        '</div>';

      if (uiState.messages.length === 0) {
        html += '<div class="smyk-muse1080-msg muse"><strong>Hi! I\'m ' + escHtml(prefs.nickname) + ' ✨</strong>\nActive screen: <b>' + escHtml(snap.activeTab) + '</b> · Errors spotted: <b>' + snap.errorCount + '</b>.\nTap 🎤 Speak or ask anything (e.g. an Enrollment ID, Due Fee rule, or Branch Status)!</div>';
      } else {
        for (var m = 0; m < uiState.messages.length; m++) {
          var msg = uiState.messages[m];
          if (msg.role === 'user') {
            html += '<div class="smyk-muse1080-msg user">' + escHtml(msg.text) + '</div>';
          } else {
            html += '<div class="smyk-muse1080-msg muse">' +
              (msg.title ? '<div style="font-weight:800;margin-bottom:4px;">' + escHtml(msg.title) + '</div>' : '') +
              '<div>' + escHtml(msg.text) + '</div>';
            var hasDiagActs = Array.isArray(msg.diagnoseActions) && msg.diagnoseActions.length > 0;
            if (hasDiagActs || msg.route || msg.showGuide || (Array.isArray(msg.drilldowns) && msg.drilldowns.length)) {
              html += '<div class="smyk-muse1080-cta-row">';
              if (hasDiagActs) {
                for (var da = 0; da < msg.diagnoseActions.length; da++) {
                  var actObj = msg.diagnoseActions[da];
                  if (actObj.type === 'ticket') {
                    html += '<button type="button" class="smyk-muse1080-cta" data-diag-ticket-cat="' + escHtml(actObj.category || 'other') + '" data-diag-ticket-title="' + escHtml(actObj.title || '') + '" data-diag-ticket-desc="' + escHtml(actObj.description || '') + '">' + escHtml(actObj.label || '🎫 Raise Ticket') + '</button>';
                  } else {
                    html += '<button type="button" class="smyk-muse1080-cta" data-take-tab="' + escHtml(actObj.tab || 'HOME') + '" data-take-sel="' + escHtml(actObj.selector || '') + '" data-take-lbl="' + escHtml(actObj.label || actObj.tab || 'Open') + '" data-take-sub="' + escHtml(actObj.subTab || '') + '">' + escHtml(actObj.label || 'Take Me There →') + '</button>';
                  }
                }
              }
              if (Array.isArray(msg.drilldowns) && msg.drilldowns.length) {
                for (var dd = 0; dd < msg.drilldowns.length; dd++) {
                  var drItem = msg.drilldowns[dd];
                  html += '<button type="button" class="smyk-muse1080-cta" data-brain-tab="' + escHtml(drItem.tab || '') + '" data-brain-sub="' + escHtml(drItem.subTab || '') + '" data-brain-fn="' + escHtml(drItem.fn || '') + '">' + escHtml(drItem.label || 'Open →') + '</button>';
                }
              }
              if (!hasDiagActs && msg.route) {
                html += '<button type="button" class="smyk-muse1080-cta" data-take-tab="' + escHtml(msg.route.tab) + '" data-take-sel="' + escHtml(msg.route.selector || '') + '" data-take-lbl="' + escHtml(msg.route.title || msg.route.tab) + '">📍 Take Me There →</button>';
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
      var spBtn = document.getElementById('smykMuseVoiceMicBtn');
      var lgBtn = document.getElementById('smykMuseVoiceLangBtn');
      var mtBtn = document.getElementById('smykMuseVoiceMuteBtn');
      if (spBtn) spBtn.textContent = uiState.voiceListening ? '🔴 Listening...' : '🎤 Speak';
      if (lgBtn) lgBtn.textContent = uiState.voiceLang === 'hi-IN' ? '🇮🇳 हिंदी' : '🇬🇧 EN';
      if (mtBtn) mtBtn.textContent = uiState.voiceMuted ? '🔇 Muted' : '🔊 Voice';
      return;
    }

    if (uiState.activeDrawerTab === 'guides') {
      var playbooks = getRoleTop5PlaybooksV12113();
      var gh =
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
          '<span style="font-weight:800;">🧭 Top 5 Daily Playbooks (' + (uiState.voiceLang === 'hi-IN' ? 'हिंदी' : 'English') + ')</span>' +
          '<button type="button" class="smyk-muse1080-chip" id="smykMuseGuidesLangSwap">' + (uiState.voiceLang === 'hi-IN' ? 'Switch to EN' : 'हिंदी में देखें') + '</button>' +
        '</div>';
      for (var gp = 0; gp < playbooks.length; gp++) {
        var pb = playbooks[gp];
        gh +=
          '<div style="padding:10px 12px;border:1px solid #E2DFD9;border-radius:12px;display:flex;flex-direction:column;gap:5px;">' +
            '<div style="font-weight:800;font-size:12.8px;">' + escHtml(pb.title) + '</div>' +
            '<div style="font-size:11.8px;opacity:0.82;">' + escHtml(pb.steps) + '</div>' +
            '<div>' +
              (pb.actionType === 'ticket'
                ? '<button type="button" class="smyk-muse1080-cta" data-diag-ticket-cat="other" data-diag-ticket-title="" data-diag-ticket-desc="">🎫 Open Raise Ticket →</button>'
                : '<button type="button" class="smyk-muse1080-cta" data-take-tab="' + escHtml(pb.tab) + '" data-take-sub="' + escHtml(pb.subTab || '') + '" data-take-lbl="' + escHtml(pb.title) + '">📍 Take Me There →</button>') +
            '</div>' +
          '</div>';
      }
      body.innerHTML = gh;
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
        '<div style="height:6px;border-radius:999px;background:#E2DFD9;overflow:hidden;"><div style="height:100%;width:' + pct + '%;background:#10B981;transition:width .25s;"></div></div>' +
        '<div id="smyk1200MuseWrapUpCard" style="margin-top:8px;padding:10px 12px;border-radius:12px;border:1px solid rgba(109,93,251,0.28);background:rgba(109,93,251,0.08);display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
          '<div><div style="font-weight:800;font-size:12.5px;">🌇 6:30 PM IST Shift-End Wrap-Up (30s)</div><div style="font-size:11px;opacity:0.8;">Calls done, follow-ups left &amp; collections today — 1 click to close day</div></div>' +
          '<button type="button" class="smyk-muse1080-cta" onclick="if(window.openShiftWrapUpModalV1200)window.openShiftWrapUpModalV1200()">Close Day →</button>' +
        '</div>';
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
      '<div id="smykMuse1080PortraitStage" class="smyk-muse1080-portrait-stage">' +
        '<div id="smykMuse1080PortraitSvg" style="width:128px;height:128px;flex-shrink:0;display:flex;align-items:center;justify-content:center;"></div>' +
        '<div class="smyk-muse1080-portrait-meta">' +
          '<div style="font-weight:800;font-size:13.5px;">' + escHtml(prefs.nickname) + '</div>' +
          '<div style="font-size:11.5px;opacity:0.78;">Unified 3D Portal Guide &amp; Live Diagnostics</div>' +
          '<div id="smykMuse1080PortraitMood" class="smyk-muse1080-mood-pill">☕ Ready to help</div>' +
        '</div>' +
      '</div>' +
      '<div id="smykMuseVoiceBarV12113" class="smyk-muse-voice-bar">' +
        '<button type="button" id="smykMuseVoiceMicBtn" class="smyk-muse1080-cta">🎤 Speak</button>' +
        '<button type="button" id="smykMuseVoiceLangBtn" class="smyk-muse1080-cta soft">🇬🇧 EN</button>' +
        '<button type="button" id="smykMuseVoiceMuteBtn" class="smyk-muse1080-cta soft">🔊 Voice</button>' +
        '<button type="button" class="smyk-muse1080-cta soft" data-bridge="howto">🧭 How To</button>' +
        '<button type="button" class="smyk-muse1080-cta soft" data-bridge="voice_issue">🎙️ Voice Issue</button>' +
      '</div>' +
      '<div id="smykMuse1080DrawerBody" class="smyk-muse1080-body"></div>' +
      '<form id="smykMuse1080DrawerFoot" class="smyk-muse1080-foot">' +
        '<input id="smykMuse1080AskInput" class="smyk-muse1080-in" placeholder="Ask or enter Enrollment ID (e.g. 2604-21674)..." autocomplete="off" />' +
        '<button type="submit" class="smyk-muse1080-cta">Send</button>' +
      '</form>' +
      '<div id="smykMuseBottomTabBarV12113" class="smyk-muse1080-tabs" data-muse-bottom-tabs="1">' +
        '<button type="button" class="smyk-muse1080-tab active" data-dtab="ask">🎤 Ask &amp; Voice</button>' +
        '<button type="button" class="smyk-muse1080-tab" data-dtab="guides">🧭 Guides 1-2-3</button>' +
        '<button type="button" class="smyk-muse1080-tab" data-dtab="today">📅 Today</button>' +
        '<button type="button" class="smyk-muse1080-tab" data-dtab="customize">🎨 Skins</button>' +
      '</div>';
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
        uiState.lastPointerOpenTs = Date.now();
        pod.classList.remove('is-hopping');
        void pod.offsetWidth;
        pod.classList.add('is-hopping');
        setTimeout(function () { pod.classList.remove('is-hopping'); }, 520);
        if (uiState.drawerOpen) closeDrawer();
        else openDrawer();
      }
    });
    // Keyboard / programmatic .click() support without double-toggling after pointerup
    pod.addEventListener('click', function () {
      if (uiState.dragMoved || (Date.now() - (uiState.lastPointerOpenTs || 0)) < 350) return;
      if (uiState.drawerOpen) closeDrawer();
      else openDrawer();
    });

    document.getElementById('smykMuse1080CloseBtn').addEventListener('click', closeDrawer);

    drawer.addEventListener('click', function (ev) {
      var target = ev.target && ev.target.closest ? ev.target.closest('button, input') : null;
      if (!target) return;

      if (target.id === 'smykMuseVoiceMicBtn') {
        startMuseVoiceInputV12113();
        return;
      }
      if (target.id === 'smykMuseVoiceLangBtn' || target.id === 'smykMuseGuidesLangSwap') {
        uiState.voiceLang = uiState.voiceLang === 'hi-IN' ? 'en-IN' : 'hi-IN';
        renderDrawerBody();
        return;
      }
      if (target.id === 'smykMuseVoiceMuteBtn') {
        uiState.voiceMuted = !uiState.voiceMuted;
        if (uiState.voiceMuted && window.speechSynthesis) try { window.speechSynthesis.cancel(); } catch (_e) {}
        renderDrawerBody();
        return;
      }
      if (target.hasAttribute('data-diag-ticket-cat')) {
        var prefillTkt = {
          category: target.getAttribute('data-diag-ticket-cat') || 'other',
          title: target.getAttribute('data-diag-ticket-title') || '',
          description: target.getAttribute('data-diag-ticket-desc') || ''
        };
        closeDrawer();
        if (typeof window.openHelpdeskTicketsDrawerV1219 === 'function') {
          window.openHelpdeskTicketsDrawerV1219('raise', prefillTkt);
        }
        return;
      }
      if (target.hasAttribute('data-dtab')) {
        uiState.activeDrawerTab = target.getAttribute('data-dtab');
        renderDrawerBody();
        return;
      }
      if (target.hasAttribute('data-q')) {
        askMuse(target.getAttribute('data-q'));
        return;
      }
      if (target.hasAttribute('data-brain-tab') || target.hasAttribute('data-brain-fn')) {
        var bFn = target.getAttribute('data-brain-fn');
        var bTab = target.getAttribute('data-brain-tab');
        var bSub = target.getAttribute('data-brain-sub');
        closeDrawer();
        if (bFn && typeof window[bFn] === 'function') {
          window[bFn]();
        } else if (bTab && typeof window.navV700 === 'function') {
          window.navV700(bTab, bSub || undefined);
        }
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
        if (br === 'howto') {
          if (typeof window.smyk1010OpenHowToFinder === 'function') window.smyk1010OpenHowToFinder();
          else askMuse('Where is Due Receipt and how do I navigate Samyak One?');
        } else if (br === 'voice_issue') {
          if (typeof window.smyk1010OpenVoiceIssueLogger === 'function') window.smyk1010OpenVoiceIssueLogger();
          else if (typeof window.openWishBoxV710 === 'function') window.openWishBoxV710();
          else askMuse('Why this error?');
        } else if (br === 'guide') watchUiGuide('admission_colored_receipt');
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

    // Cursor-tracking glossy 3D eyes (rAF-throttled, respects prefers-reduced-motion & hidden tabs)
    var eyeRaf = 0;
    var prefersReducedMotion = function () {
      try {
        return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      } catch (_eM) {
        return false;
      }
    };
    if (typeof window.addEventListener === 'function') {
      window.addEventListener('mousemove', function (ev) {
        if (eyeRaf || document.hidden || prefersReducedMotion()) return;
        eyeRaf = (window.requestAnimationFrame || function (cb) { return setTimeout(cb, 32); })(function () {
          eyeRaf = 0;
          var pEl = document.getElementById('smykMuse1080Pod');
          if (!pEl || !pEl.getBoundingClientRect) return;
          var r = pEl.getBoundingClientRect();
          var cx = r.left + r.width / 2;
          var cy = r.top + r.height / 2;
          var ang = Math.atan2(ev.clientY - cy, ev.clientX - cx);
          uiState.eyeDx = Math.cos(ang) * 2.5;
          uiState.eyeDy = Math.sin(ang) * 1.85;
          // Living 3D cursor-tracking gaze tilt on plush 3D WebP Muse
          var tiltY = Math.max(-12, Math.min(12, ((ev.clientX - cx) / Math.max(240, window.innerWidth || 1280)) * 18));
          var tiltX = Math.max(-10, Math.min(10, -((ev.clientY - cy) / Math.max(240, window.innerHeight || 720)) * 14));
          if (pEl.style && pEl.style.setProperty) {
            pEl.style.setProperty('--muse-tilt-y', tiltY.toFixed(1) + 'deg');
            pEl.style.setProperty('--muse-tilt-x', tiltX.toFixed(1) + 'deg');
          }
          var tr = 'translate(' + uiState.eyeDx.toFixed(2) + ' ' + uiState.eyeDy.toFixed(2) + ')';
          var eyeTracks = document.querySelectorAll('.smyk-muse-eye-track');
          for (var ei = 0; ei < eyeTracks.length; ei++) {
            eyeTracks[ei].setAttribute('transform', tr);
          }
        });
      }, { passive: true });
      window.addEventListener('resize', avoidOverlapV1080, { passive: true });
      window.addEventListener('samyak:form-submitted', function () { triggerCelebrate('Form saved! Great job!'); });
      window.addEventListener('samyak:task-done', function () { triggerCelebrate('Task completed!'); });
    }

    // Visibility-aware natural randomized blink (3.5–5.5s) via CSS class (zero DOM flicker!)
    (function scheduleNaturalBlinkV1210() {
      var delay = 3500 + Math.floor(Math.random() * 2000);
      setTimeout(function () {
        if (!document.hidden && !prefersReducedMotion() && uiState.mood !== 'celebrate' && uiState.mood !== 'error_empathy') {
          var rEl = document.getElementById('smykMuse1080Root');
          var dEl = document.getElementById('smykMuseDrawerV1080');
          uiState.blinking = true;
          if (rEl && rEl.classList) rEl.classList.add('is-blinking');
          if (dEl && dEl.classList) dEl.classList.add('is-blinking');
          setTimeout(function () {
            uiState.blinking = false;
            if (rEl && rEl.classList) rEl.classList.remove('is-blinking');
            if (dEl && dEl.classList) dEl.classList.remove('is-blinking');
          }, 160);
        }
        scheduleNaturalBlinkV1210();
      }, delay);
    })();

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
    version: 'v12.1.0',
    skins: Object.keys(SKINS),
    activities: IDLE_ACTIVITIES.map(function (a) { return a.id; }),
    buildMascotSvg: buildMascotSvg,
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
    open: openDrawer,
    close: closeDrawer,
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
