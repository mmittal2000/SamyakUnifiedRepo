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
  var COMPANION_KEY_V12115 = 'smyk_companion_trio_v12115';
  var REMINDERS_KEY = 'samyak_muse_v1080_reminders';
  var TODAY_KEY_PREFIX = 'samyak_muse_v1080_today_';
  var MAX_ERROR_RING = 10;
  var SPOTLIGHT_DURATION_MS = 3000;

  var COMPANIONS_V12115 = {
    kanha: {
      id: 'kanha',
      name: 'Bal Kanha',
      shortName: 'Kanha',
      askLabel: '🦚 Ask Kanha',
      emoji: '🦚',
      img: '/portal-cdn/kanha-3d.webp?v=12115',
      accent: '#6D5DFB',
      glow: 'rgba(245, 158, 11, 0.34)',
      tagline: 'Playful natkhat flute companion',
      wakeWords: ['kanha', 'krishna', 'कान्हा', 'कृष्णा'],
      cheers: [
        'Waah! Ek aur zabardast kaam poora! 🦚✨',
        'Shabaash! Aaj toh kamal kar diya! 🪈✨',
        'Balle balle! Kanha bohot khush hua! 🦚🌟'
      ]
    },
    hanuman: {
      id: 'hanuman',
      name: 'Bal Hanuman (Maruti)',
      shortName: 'Hanuman',
      askLabel: '🙏 Ask Hanuman',
      emoji: '🙏',
      img: '/portal-cdn/hanuman-3d.webp?v=12115',
      accent: '#EA580C',
      glow: 'rgba(234, 88, 12, 0.34)',
      tagline: 'Super-fast fearless helper',
      wakeWords: ['hanuman', 'maruti', 'बजरंग', 'हनुमान', 'मारुति'],
      cheers: [
        'Jai Bajrangbali! Kaam bijli ki raftaar se poora! 🙏⚡',
        'Shabaash veer! Ek aur sankat hal! 🔥✨',
        'Kamaal kar diya! Maruti salutes your energy! 🙏🌟'
      ]
    },
    ganesh: {
      id: 'ganesh',
      name: 'Bal Ganesh (Gannu)',
      shortName: 'Ganesh',
      askLabel: '🐘 Ask Ganesh',
      emoji: '🐘',
      img: '/portal-cdn/ganesh-3d.webp?v=12115',
      accent: '#D97706',
      glow: 'rgba(217, 119, 6, 0.34)',
      tagline: 'Wise obstacle-remover & guide',
      wakeWords: ['ganesh', 'gannu', 'ganesha', 'गणेश', 'गन्नू'],
      cheers: [
        'Shubh Labh! Ek aur kaam bina rukawat poora! 🐘✨',
        'Waah! Buddhi aur mehnat dono zabardast! 🪔🌟',
        'Gannu bohot khush! Aise hi aage badhte raho! 🐘✨'
      ]
    }
  };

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
    { id: 'sipping_chai', icon: '🦚', label: 'Ready to guide you' },
    { id: 'mini_laptop', icon: '✨', label: 'Watching your workspace' },
    { id: 'reading_watering', icon: '🪈', label: 'Bansuri spotlight ready' },
    { id: 'peeking', icon: '👀', label: 'Here whenever you need' },
    { id: 'evening_stretch', icon: '⚡', label: 'Daily momentum active' },
    { id: 'reminder_bell', icon: '🔔', label: 'Checking reminder bell' }
  ];

  var DEFAULT_PREFS = {
    companion: 'kanha',
    skin: 'mochi_cloud',
    mode: 'Standard', // 'Standard' | 'Mini Peek' | 'Quiet'
    nickname: 'Bal Kanha',
    chimesEnabled: true,
    wakeWordEnabled: false,
    fluteEnabled: false,
    fluteRaga: 'bhupali',
    fluteVolume: 0.32,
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
  try {
    var savedComp = window.localStorage ? window.localStorage.getItem(COMPANION_KEY_V12115) : '';
    if (savedComp && COMPANIONS_V12115[savedComp]) prefs.companion = savedComp;
  } catch (_eComp) {}
  if (!COMPANIONS_V12115[prefs.companion]) prefs.companion = 'kanha';
  if (!SKINS[prefs.skin]) prefs.skin = 'mochi_cloud';
  if (['Standard', 'Mini Peek', 'Quiet'].indexOf(prefs.mode) === -1) prefs.mode = 'Standard';
  if (!prefs.nickname || !String(prefs.nickname).trim() || prefs.nickname === 'Samyak Muse') {
    prefs.nickname = COMPANIONS_V12115[prefs.companion].name;
  }
  function getActiveCompanionV12115() {
    return COMPANIONS_V12115[prefs.companion] || COMPANIONS_V12115.kanha;
  }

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

  // v12.1.21 (Gate 138C): Lazy loader for Interactive 3D Bal Krishna Rig + /ws/kanha-live Client
  // Loaded strictly on-demand so initial HTML boot script count remains untouched!
  var kanhaV2LiveLoadPromiseV12121 = null;
  function getKanhaV2LiveScriptUrlV12121() {
    try {
      var meta = document.querySelector && document.querySelector('meta[name="samyak-lazy-module"][data-module="kanha-v2-live"]');
      if (meta && meta.getAttribute('content')) return meta.getAttribute('content');
    } catch (_eM) {}
    return '/portal-cdn/v260/samyak-v12121-kanha-3d-live.js?v=12123c';
  }
  function ensureKanhaV2LiveLoadedV12121() {
    if (window.SamyakKanhaV2Live) return Promise.resolve(window.SamyakKanhaV2Live);
    if (kanhaV2LiveLoadPromiseV12121) return kanhaV2LiveLoadPromiseV12121;
    kanhaV2LiveLoadPromiseV12121 = new Promise(function (resolve) {
      try {
        if (typeof document === 'undefined' || !document.head) { resolve(null); return; }
        var existing = document.getElementById('smykKanhaV2LiveLazyScript');
        if (existing) {
          existing.addEventListener('load', function () { resolve(window.SamyakKanhaV2Live || null); });
          existing.addEventListener('error', function () { resolve(null); });
          return;
        }
        var sc = document.createElement('script');
        sc.id = 'smykKanhaV2LiveLazyScript';
        sc.async = true;
        sc.src = getKanhaV2LiveScriptUrlV12121();
        sc.onload = function () {
          mountKanha3dRigSlotsV12121();
          resolve(window.SamyakKanhaV2Live || null);
        };
        sc.onerror = function () { resolve(null); };
        document.head.appendChild(sc);
      } catch (_eLd) { resolve(null); }
    });
    return kanhaV2LiveLoadPromiseV12121;
  }

  function safeKanhaToastV12121(msg, kind) {
    try {
      if (typeof window.showToastV700 === 'function') return window.showToastV700(msg, kind || 'info');
      if (typeof window.showToast === 'function') return window.showToast(msg, kind || 'info');
    } catch (_eT) {}
  }

  function isRealCmdNotViewAsLocalV12121() {
    try {
      var st = window.STATE || {};
      var realEm = String(st.realEmail || (st.bootstrap && st.bootstrap.viewer && st.bootstrap.viewer.realEmail) || st.email || '').trim().toLowerCase();
      var vaRole = String(st.viewAsRole || '').trim();
      var prevEm = String(st.previewEmail || '').trim().toLowerCase();
      if (vaRole) return false;
      if (prevEm && prevEm !== realEm) return false;
      return realEm === 'mmittal2000@gmail.com';
    } catch (_eC) { return false; }
  }

  function mountKanha3dRigSlotsV12121() {
    if (!window.SamyakKanhaV2Live || typeof window.SamyakKanhaV2Live.mountRig !== 'function') return false;
    var mounted = false;
    try {
      var hosts = typeof document.querySelectorAll === 'function' ? document.querySelectorAll('.smyk-kanha12121-rig-host') : [];
      for (var i = 0; i < hosts.length; i++) {
        var h = hosts[i];
        if (!h) continue;
        var isBound = (typeof h.getAttribute === 'function') && h.getAttribute('data-kanha-rig-bound') === '1' && (typeof h.querySelector === 'function') && h.querySelector('[data-kanha-3d-rig="1"]');
        if (!isBound) {
          var sz = Number((typeof h.getAttribute === 'function' && h.getAttribute('data-kanha-rig-size')) || 76);
          window.SamyakKanhaV2Live.mountRig(h, sz);
          if (typeof h.setAttribute === 'function') h.setAttribute('data-kanha-rig-bound', '1');
        }
        mounted = true;
      }
      if (mounted && typeof window.SamyakKanhaV2Live.setState === 'function') {
        window.SamyakKanhaV2Live.setState(uiState.mood === 'celebrate' ? 'celebrating' : uiState.mood);
      }
    } catch (_eMr) {}
    return mounted;
  }

  // ---------------------------------------------------------------------------
  // 1. Gentle Bansuri Chimes & Ambient Focus Flute (Raga Bhupali / Yaman, Web Audio)
  // ---------------------------------------------------------------------------
  var audioCtx = null;
  var fluteState = {
    playing: false,
    ducked: false,
    timer: null,
    masterGain: null,
    droneOsc: null,
    droneGain: null,
    stepIdx: 0
  };
  var RAGA_SCALES_V12115 = {
    // Raga Bhupali pentatonic (Sa Re Ga Pa Dha Sa')
    bhupali: [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 880.00, 783.99, 659.25, 587.33],
    // Raga Yaman (Sa Re Ga Ma# Pa Dha Ni Sa')
    yaman: [523.25, 587.33, 659.25, 739.99, 783.99, 880.00, 987.77, 1046.50, 987.77, 783.99]
  };
  function ensureAudioCtxV12115() {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended' && audioCtx.resume) {
        audioCtx.resume().catch(function () {});
      }
      return audioCtx;
    } catch (_eA) { return null; }
  }
  function updateFluteMasterGainV12115() {
    if (!fluteState.masterGain || !audioCtx) return;
    var vol = Math.max(0, Math.min(1, Number(prefs.fluteVolume != null ? prefs.fluteVolume : 0.32)));
    var target = (fluteState.ducked || uiState.voiceMuted || document.hidden) ? 0.0001 : Math.max(0.0001, vol * 0.14);
    try {
      fluteState.masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
      fluteState.masterGain.gain.setTargetAtTime(target, audioCtx.currentTime, 0.25);
    } catch (_eG) {}
  }
  function scheduleFlutePhraseV12115() {
    if (!fluteState.playing || !audioCtx || !fluteState.masterGain) return;
    if (!document.hidden && !fluteState.ducked && !uiState.voiceMuted) {
      try {
        var scale = RAGA_SCALES_V12115[prefs.fluteRaga] || RAGA_SCALES_V12115.bhupali;
        var noteFreq = scale[fluteState.stepIdx % scale.length];
        fluteState.stepIdx = (fluteState.stepIdx + 1 + (Math.random() > 0.65 ? 1 : 0)) % scale.length;
        var now = audioCtx.currentTime;
        var dur = 1.6 + Math.random() * 1.1;
        // Warm bansuri tone: fundamental sine + soft octave-harmonic triangle + gentle vibrato
        var osc = audioCtx.createOscillator();
        var harm = audioCtx.createOscillator();
        var vib = audioCtx.createOscillator();
        var vibGain = audioCtx.createGain();
        var lp = audioCtx.createBiquadFilter();
        var env = audioCtx.createGain();
        osc.type = 'sine';
        harm.type = 'triangle';
        osc.frequency.setValueAtTime(noteFreq, now);
        harm.frequency.setValueAtTime(noteFreq * 2, now);
        vib.frequency.setValueAtTime(4.8, now);
        vibGain.gain.setValueAtTime(3.2, now);
        vib.connect(vibGain);
        vibGain.connect(osc.frequency);
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(1650, now);
        var hGain = audioCtx.createGain();
        hGain.gain.setValueAtTime(0.11, now);
        osc.connect(lp);
        harm.connect(hGain);
        hGain.connect(lp);
        lp.connect(env);
        env.connect(fluteState.masterGain);
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.85, now + 0.35);
        env.gain.exponentialRampToValueAtTime(0.45, now + dur * 0.7);
        env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        osc.start(now); harm.start(now); vib.start(now);
        osc.stop(now + dur + 0.05); harm.stop(now + dur + 0.05); vib.stop(now + dur + 0.05);
      } catch (_eN) {}
    }
    fluteState.timer = setTimeout(scheduleFlutePhraseV12115, 2200 + Math.floor(Math.random() * 1100));
  }
  function startFocusFluteV12115() {
    var ctx = ensureAudioCtxV12115();
    if (!ctx) return false;
    stopFocusFluteV12115();
    fluteState.playing = true;
    prefs.fluteEnabled = true;
    try {
      fluteState.masterGain = ctx.createGain();
      fluteState.masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      fluteState.masterGain.connect(ctx.destination);
      // Soft peaceful tanpura Sa drone (130.81 Hz)
      fluteState.droneOsc = ctx.createOscillator();
      fluteState.droneGain = ctx.createGain();
      fluteState.droneOsc.type = 'sine';
      fluteState.droneOsc.frequency.setValueAtTime(130.81, ctx.currentTime);
      fluteState.droneGain.gain.setValueAtTime(0.16, ctx.currentTime);
      fluteState.droneOsc.connect(fluteState.droneGain);
      fluteState.droneGain.connect(fluteState.masterGain);
      fluteState.droneOsc.start(ctx.currentTime);
      updateFluteMasterGainV12115();
      scheduleFlutePhraseV12115();
    } catch (_eF) {}
    return true;
  }
  function stopFocusFluteV12115() {
    fluteState.playing = false;
    if (fluteState.timer) { clearTimeout(fluteState.timer); fluteState.timer = null; }
    try { if (fluteState.droneOsc) fluteState.droneOsc.stop(); } catch (_e1) {}
    fluteState.droneOsc = null;
    fluteState.droneGain = null;
    fluteState.masterGain = null;
  }
  function setFocusFluteDuckV12115(isDucked) {
    fluteState.ducked = Boolean(isDucked);
    updateFluteMasterGainV12115();
  }
  function playGentleChime(kind) {
    if (!prefs.chimesEnabled || prefs.mode === 'Quiet') return false;
    try {
      var ctx = ensureAudioCtxV12115();
      if (!ctx) return false;
      var now = ctx.currentTime;
      // Gentle 3-note Bansuri chime (Raga Bhupali Sa-Ga-Pa / Pa-Dha-Sa')
      var notes = kind === 'celebrate'
        ? [523.25, 659.25, 783.99, 1046.50]
        : kind === 'reminder'
          ? [659.25, 783.99, 1046.50]
          : kind === 'error'
            ? [440, 392]
            : [659.25, 783.99, 880.00];
      for (var i = 0; i < notes.length; i++) {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(notes[i], now + i * 0.095);
        gain.gain.setValueAtTime(0.0001, now + i * 0.095);
        gain.gain.linearRampToValueAtTime(0.048, now + i * 0.095 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.095 + 0.34);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.095);
        osc.stop(now + i * 0.095 + 0.36);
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

    // Ensure lazy v12.1.21 Kanha v2 module is available for <300ms direct action & 3-layer privacy firewall
    var kv2 = window.SamyakKanhaV2Live || await ensureKanhaV2LiveLoadedV12121();
    if (kv2 && typeof kv2.classifyDirectAction === 'function') {
      var directHit = kv2.classifyDirectAction(q);
      if (directHit) {
        if (directHit.blockedByPrivacyFirewall) {
          var safeBlocked = scrubForPrivacyV12115(directHit.reply || 'Ye details sirf authorized leadership ke liye restricted hain.');
          uiState.messages.push({
            role: 'muse',
            title: '🔒 Privacy Guard',
            text: safeBlocked,
            intent: 'PRIVACY_FIREWALL_BLOCKED',
            ts: Date.now()
          });
          if (uiState.messages.length > 24) uiState.messages = uiState.messages.slice(-24);
          setMood('error_empathy');
          playGentleChime('error');
          renderDrawerBody();
          return { intent: 'PRIVACY_FIREWALL_BLOCKED', text: safeBlocked, privacyBlocked: true };
        }
        if (directHit.tool) {
          var execRes = kv2.executePortalAction({ tool: directHit.tool, args: directHit.args });
          var safeDirectReply = stripRepeatRadheV12127(scrubForPrivacyV12115(directHit.reply || 'Kaam turant kar diya hai!'));
          var badgeMs = execRes && typeof execRes.execMs === 'number' ? (' · ⚡ ' + execRes.execMs + 'ms') : '';
          uiState.messages.push({
            role: 'muse',
            title: '🦚 Kanha Direct Action' + badgeMs,
            text: safeDirectReply,
            intent: directHit.intent || 'DIRECT_PORTAL_ACTION',
            directAction: { tool: directHit.tool, args: directHit.args, execMs: execRes ? execRes.execMs : 0 },
            ts: Date.now()
          });
          if (uiState.messages.length > 24) uiState.messages = uiState.messages.slice(-24);
          setMood('celebrate');
          playGentleChime('celebrate');
          renderDrawerBody();
          setTimeout(function () { if (uiState.mood === 'celebrate') setMood('idle'); }, 2200);
          return { intent: directHit.intent, text: safeDirectReply, directAction: directHit, execRes: execRes };
        }
      }
    }

    // If real-time /ws/kanha-live session is open, stream directly over WebSocket for sub-second voice + tool calls
    if (kv2 && typeof kv2.isLiveActive === 'function' && kv2.isLiveActive() && kv2.sendTextTurn(q)) {
      return { intent: 'kanha_live_ws_turn', liveWs: true };
    }

    var localAns = answerUserQueryLocal(q);
    var isDiagnoseQ = /\b(\d{4}-\d{4,6}|branch.*(clos|reopen|working|open|mark)|bagru|screenshot|someone\s*else|third.?party|split\s*payment|cert|certificate|mismatch|should\s*be|showing|wrong\s*fee|pending\s*fee|hiring|opening|trainer\s*req)\b/i.test(q);
    var isKanhaHinglishQ = !isDiagnoseQ && /\b(aaj|kitna|kitne|mahine|collection|target|bacha|pending\s*lead|dues|green\s*benchmark|benchmark|kya\s*karoo?n|kya\s*karu|anti[- ]?bluff|bluff|today|mtd|revenue|kamai|paisa|khol|dikha|open|form|course)\b/i.test(q);
    var isAnalyticsQ = !isDiagnoseQ && !isKanhaHinglishQ && /\b(which|top\s*\d*|highest|lowest|jaipur|kota|ajmer|contribution|counselor|counsellor|conversion|sla|velocity|attendance|retention|placement|seriousness|common\s*cost|summary|brief)\b/i.test(q);
    var brainDrilldowns = null;
    var diagnoseActions = null;

    // v12.1.21 (Gate 138C): Fast Hinglish Analytics & Direct Action Fallback (/api/v12115/kanha/ask) — ZERO 2-question quizzes!
    if ((isKanhaHinglishQ || localAns.intent === 'general') && !isDiagnoseQ && !isAnalyticsQ && typeof window.fetch === 'function') {
      try {
        if (typeof window.stopAllKanhaAudio === 'function') window.stopAllKanhaAudio();
        var stK = window.STATE || {};
        var effK = stK.previewEmail || stK.realEmail || stK.email || '';
        var realK = stK.realEmail || stK.email || effK;
        var vaK = stK.viewAsRole || '';
        var kResp = await window.fetch('/api/v12115/kanha/ask', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-samyak-user': effK, 'x-samyak-real-user': realK, 'x-samyak-view-as-role': vaK },
          body: JSON.stringify({ question: q, email: effK, realEmail: realK, viewAsRole: vaK })
        });
        var kJson = kResp ? await kResp.json().catch(function () { return null; }) : null;
        if (kJson && (kJson.reply || kJson.answer)) {
          localAns.title = kJson.privacyBlocked ? '🔒 Privacy Guard' : '🦚 Kanha Live Analytics (Hinglish)';
          localAns.text = stripRepeatRadheV12127(kJson.reply || kJson.answer);
          localAns.intent = kJson.intent || 'kanha_hinglish_qa';
          localAns.mood = kJson.privacyBlocked ? 'error_empathy' : 'speaking';
          diagnoseActions = Array.isArray(kJson.actions) ? kJson.actions : (kJson.action ? [kJson.action] : null);
          if (kJson.directAction && kJson.directAction.tool && kv2 && typeof kv2.executePortalAction === 'function') {
            kv2.executePortalAction(kJson.directAction);
            localAns.mood = 'celebrate';
          }
        }
      } catch (_eKanhaAsk) {}
    }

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

    // Strict 3-layer privacy firewall scrub on every rendered & spoken response
    localAns.title = scrubForPrivacyV12115(localAns.title || '');
    localAns.text = scrubForPrivacyV12115(localAns.text || '');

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

  var kanhaAudioElV12115 = null;
  var kanhaLastVoiceMetaV12115 = null;
  var kanhaTtsAbortCtrlV12117 = null;
  var kanhaSpeakGenV12117 = 0;
  var kanhaMediaRecV12117 = null;
  var kanhaMediaStreamV12117 = null;

  // v12.1.17 Delete-First: Strict Single-Channel Audio Mutex — ZERO overlapping voice, mic, TTS fetch, or flute!
  function stopAllKanhaAudioV12117(opts) {
    var cfg = opts || {};
    kanhaSpeakGenV12117 += 1;
    if (kanhaTtsAbortCtrlV12117) {
      try { kanhaTtsAbortCtrlV12117.abort(); } catch (_eAb) {}
      kanhaTtsAbortCtrlV12117 = null;
    }
    if (kanhaAudioElV12115) {
      try { kanhaAudioElV12115.pause(); kanhaAudioElV12115.currentTime = 0; } catch (_eP) {}
      try { if (kanhaAudioElV12115._objUrl) URL.revokeObjectURL(kanhaAudioElV12115._objUrl); } catch (_eU) {}
      kanhaAudioElV12115 = null;
    }
    if (window.__smykMuseRecRestartTimerV12125c) {
      clearTimeout(window.__smykMuseRecRestartTimerV12125c);
      window.__smykMuseRecRestartTimerV12125c = null;
    }
    if (!cfg.keepMic) {
      window.__smykMuseRecUserStoppedV12125c = true;
    }
    if (window.__smykMuseRecV12113 && !cfg.keepMic) {
      try { window.__smykMuseRecV12113.onresult = null; window.__smykMuseRecV12113.onerror = null; window.__smykMuseRecV12113.onend = null; window.__smykMuseRecV12113.stop(); } catch (_eSr) {}
      window.__smykMuseRecV12113 = null;
      uiState.voiceListening = false;
    }
    if (kanhaMediaRecV12117 && !cfg.keepMic) {
      try { kanhaMediaRecV12117.stop(); } catch (_eMr) {}
      kanhaMediaRecV12117 = null;
    }
    if (kanhaMediaStreamV12117 && !cfg.keepMic) {
      try { kanhaMediaStreamV12117.getTracks().forEach(function (t) { t.stop(); }); } catch (_eMs) {}
      kanhaMediaStreamV12117 = null;
    }
    if (window.SamyakKanhaV2Live && typeof window.SamyakKanhaV2Live.stopAll === 'function' && !cfg.skipLiveWsStop && !cfg.keepMic) {
      try { window.SamyakKanhaV2Live.stopAll(); } catch (_eKv2) {}
      uiState.voiceListening = false;
    }
    if (cfg.stopFlute) {
      try { stopFocusFluteV12115(); } catch (_eFl) {}
    } else {
      setFocusFluteDuckV12115(false);
    }
    if (uiState.mood === 'speaking' || (uiState.mood === 'listening' && !cfg.keepMic)) setMood('idle');
    return { ok: true, gen: kanhaSpeakGenV12117, audioActive: false };
  }
  window.stopAllKanhaAudio = stopAllKanhaAudioV12117;

  function stopKanhaVoiceV12115() {
    return stopAllKanhaAudioV12117({ stopFlute: false, keepMic: true });
  }
  function scrubForPrivacyV12115(rawText) {
    var txt = String(rawText || '');
    try {
      if (window.SamyakPrivacyFirewallV12115 && typeof window.SamyakPrivacyFirewallV12115.scrubText === 'function') {
        txt = window.SamyakPrivacyFirewallV12115.scrubText(txt);
      }
      if (window.SamyakKanhaV2Live && typeof window.SamyakKanhaV2Live.scrubPrivacy === 'function') {
        txt = window.SamyakKanhaV2Live.scrubPrivacy(txt);
      } else if (!isRealCmdNotViewAsLocalV12121()) {
        txt = txt
          .replace(/\b(27|34|93|160)\s*(?:Brand[\s-]*Owned|centers?|hubs?|branches?|partners?)\b/gi, 'our network centers')
          .replace(/\b27-Hub\b/gi, 'our center network')
          .replace(/\b(Brand[\s-]*Owned|FOCO|Arpita|Joint\s*Venture|\bJV\b|Franchise\s*Partner|Partner[\s-]*Owned)\b/gi, 'Samyak center')
          .replace(/\b(salary|salaries|ctc|payroll|net\s*worth|staff\s*roi|roi\s*matrix|hq\s*common\s*cost|common\s*cost|dual[\s-]*layer\s*p&l)\b/gi, 'restricted metric');
      }
    } catch (_eSc) {}
    return txt;
  }
  function isTrustedUserAudioClickV12126() {
    if (typeof window.isTrustedAudioGestureV12126 === 'function') {
      return Boolean(window.isTrustedAudioGestureV12126());
    }
    var ts = Number(window.__smykLastTrustedGestureTsV12126 || 0);
    return ts > 0 && (Date.now() - ts) <= 15000;
  }
  if (!window.__smykTrustedGestureTrackerV12126) {
    window.__smykTrustedGestureTrackerV12126 = true;
    window.__smykLastTrustedGestureTsV12126 = 0;
    document.addEventListener('click', function (ev) { if (ev && ev.isTrusted === true) window.__smykLastTrustedGestureTsV12126 = Date.now(); }, true);
    document.addEventListener('pointerdown', function (ev) { if (ev && ev.isTrusted === true) window.__smykLastTrustedGestureTsV12126 = Date.now(); }, true);
    document.addEventListener('keydown', function (ev) { if (ev && ev.isTrusted === true && (ev.key === 'Enter' || ev.key === ' ')) window.__smykLastTrustedGestureTsV12126 = Date.now(); }, true);
  }
  function speakMuseReplyV12113(text, moodOverride) {
    if (uiState.voiceMuted || !text || typeof window.fetch !== 'function') return Promise.resolve(false);
    // v12.1.26 P0: Strictly Click-Only Voice/TTS — never auto-speak on load, refresh, tab switch, polling or idle nudges!
    if (!isTrustedUserAudioClickV12126()) return Promise.resolve(false);
    var safeText = scrubForPrivacyV12115(text).replace(/\s+/g, ' ').trim().slice(0, 320);
    if (!safeText) return Promise.resolve(false);
    stopAllKanhaAudioV12117({ stopFlute: false });
    var myGen = kanhaSpeakGenV12117;
    var ctrl = (typeof AbortController === 'function') ? new AbortController() : null;
    kanhaTtsAbortCtrlV12117 = ctrl;
    var comp = getActiveCompanionV12115();
    setMood('speaking');
    setFocusFluteDuckV12115(true);
    return window.fetch('/api/v12115/companion/speak', {
      method: 'POST',
      signal: ctrl ? ctrl.signal : undefined,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: safeText,
        companion: 'kanha',
        lang: 'hinglish',
        mood: moodOverride || 'helpful'
      })
    }).then(function (resp) {
      if (myGen !== kanhaSpeakGenV12117) return null;
      if (!resp || !resp.ok) throw new Error('TTS HTTP ' + (resp ? resp.status : 0));
      kanhaLastVoiceMetaV12115 = {
        provider: resp.headers && resp.headers.get ? (resp.headers.get('X-Samyak-TTS-Engine') || resp.headers.get('X-Samyak-TTS-Provider')) : '',
        cache: resp.headers && resp.headers.get ? resp.headers.get('X-Samyak-TTS-Cache') : '',
        companion: comp.id,
        contentType: resp.headers && resp.headers.get ? resp.headers.get('Content-Type') : ''
      };
      return resp.blob();
    }).then(function (blob) {
      if (myGen !== kanhaSpeakGenV12117 || uiState.voiceMuted || !blob || !blob.size) {
        setFocusFluteDuckV12115(false);
        if (uiState.mood === 'speaking') setMood('idle');
        return false;
      }
      var objUrl = URL.createObjectURL(blob);
      var audio = new Audio(objUrl);
      audio._objUrl = objUrl;
      kanhaAudioElV12115 = audio;
      var finish = function () {
        if (kanhaAudioElV12115 === audio) kanhaAudioElV12115 = null;
        try { URL.revokeObjectURL(objUrl); } catch (_eR) {}
        setFocusFluteDuckV12115(false);
        if (uiState.mood === 'speaking') setMood('idle');
      };
      audio.onended = finish;
      audio.onerror = finish;
      var p = audio.play();
      if (p && typeof p.catch === 'function') p.catch(finish);
      return true;
    }).catch(function () {
      if (myGen === kanhaSpeakGenV12117) {
        setFocusFluteDuckV12115(false);
        if (uiState.mood === 'speaking') setMood('idle');
      }
      return false;
    });
  }
  window.SamyakKanhaVoiceV12115 = {
    speak: speakMuseReplyV12113,
    stop: stopAllKanhaAudioV12117,
    stopAll: stopAllKanhaAudioV12117,
    getLastMeta: function () { return kanhaLastVoiceMetaV12115; }
  };

  // Opt-in Wake-Word Listener ("Kanha" / "Krishna" / "कान्हा" / "कृष्णा" + Hanuman / Ganesh)
  var wakeRecV12115 = null;
  function stopWakeWordListenerV12115() {
    prefs.wakeWordEnabled = false;
    if (wakeRecV12115) {
      try { wakeRecV12115.onend = null; wakeRecV12115.stop(); } catch (_eW) {}
      wakeRecV12115 = null;
    }
  }
  function startWakeWordListenerV12115() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return false;
    stopWakeWordListenerV12115();
    prefs.wakeWordEnabled = true;
    try {
      var rec = new SR();
      rec.continuous = true;
      rec.interimResults = false;
      rec.lang = uiState.voiceLang || 'en-IN';
      rec.onresult = function (ev) {
        if (!prefs.wakeWordEnabled) return;
        var last = ev.results && ev.results[ev.results.length - 1];
        var spoken = last && last[0] ? String(last[0].transcript || '').trim() : '';
        if (!spoken) return;
        var low = spoken.toLowerCase();
        var comp = getActiveCompanionV12115();
        var allWords = [].concat(comp.wakeWords || [], ['kanha', 'krishna', 'कान्हा', 'कृष्णा']);
        var matched = '';
        for (var i = 0; i < allWords.length; i++) {
          if (low.indexOf(allWords[i]) !== -1) { matched = allWords[i]; break; }
        }
        if (matched) {
          playGentleChime('tap');
          openDrawer('ask');
          var idx = low.indexOf(matched);
          var remainder = spoken.slice(idx + matched.length).replace(/^[,:\s!?-]+/, '').trim();
          if (remainder.length >= 3) {
            askMuse(remainder);
          } else {
            var inp = document.getElementById('smykMuse1080AskInput');
            if (inp) inp.focus();
            speakMuseReplyV12113('Haan ji! Boliye, ' + comp.shortName + ' sun raha hai!', 'helpful');
          }
        }
      };
      rec.onerror = function () {};
      rec.onend = function () {
        if (prefs.wakeWordEnabled && !document.hidden) {
          setTimeout(function () {
            if (prefs.wakeWordEnabled && wakeRecV12115 === rec) {
              try { rec.start(); } catch (_eRe) {}
            }
          }, 800);
        }
      };
      wakeRecV12115 = rec;
      rec.start();
      return true;
    } catch (_eWs) {
      prefs.wakeWordEnabled = false;
      return false;
    }
  }

  // v12.1.24c: Single-bubble streaming merge for Kanha Live Voice (1 active bubble per turn)
  var activeLiveAssistantBubbleEl = null;
  var activeLiveUserBubbleEl = null;
  var activeLiveAssistantMsg = null;
  var activeLiveUserMsg = null;

  function resetActiveLiveBubblesV12124c() {
    activeLiveAssistantBubbleEl = null;
    activeLiveUserBubbleEl = null;
    activeLiveAssistantMsg = null;
    activeLiveUserMsg = null;
  }

  function mergeLiveTranscriptChunkV12124c(prevText, nextChunk) {
    var prev = String(prevText || '');
    var chunk = String(nextChunk || '');
    if (!chunk) return prev;
    if (!prev) return chunk;
    if (chunk.indexOf(prev) === 0) return chunk;
    if (prev.endsWith(chunk)) return prev;
    var sep = (/[\s\n]$/.test(prev) || /^[\s.,!?;:\n]/.test(chunk)) ? '' : ' ';
    return prev + sep + chunk;
  }

  // v12.1.21 (Gate 138C) + v12.1.24c: Sub-second Real-Time /ws/kanha-live Voice Engine + Single-Bubble Stream + 60s Idle Auto-Stop
  function startMuseVoiceInputV12113() {
    if (uiState.voiceListening) {
      resetActiveLiveBubblesV12124c();
      stopAllKanhaAudioV12117({ stopFlute: false });
      renderDrawerBody();
      return;
    }
    stopAllKanhaAudioV12117({ stopFlute: true });
    resetActiveLiveBubblesV12124c();
    ensureKanhaV2LiveLoadedV12121().then(function (kv2) {
      if (kv2 && typeof kv2.startLiveVoice === 'function' && typeof window.WebSocket === 'function') {
        uiState.voiceListening = true;
        setMood('listening');
        renderDrawerBody();
        kv2.startLiveVoice({
          onStateChange: function (st) {
            uiState.voiceListening = Boolean(st && st.liveActive);
            if (!uiState.voiceListening) resetActiveLiveBubblesV12124c();
            setMood((st && st.mood) || (uiState.voiceListening ? 'listening' : 'idle'));
            renderDrawerBody();
          },
          onTurnComplete: function () {
            resetActiveLiveBubblesV12124c();
          },
          onInterrupted: function () {
            resetActiveLiveBubblesV12124c();
          },
          onIdleAutoStop: function (msgText) {
            resetActiveLiveBubblesV12124c();
            uiState.voiceListening = false;
            var note = msgText || 'Auto-paused after 1 min idle · Tap 🎤 Talk to resume';
            uiState.messages.push({
              role: 'muse',
              title: '🦚 Kanha Live Voice',
              text: note,
              intent: 'kanha_live_idle_pause',
              ts: Date.now()
            });
            if (uiState.messages.length > 24) uiState.messages = uiState.messages.slice(-24);
            setMood('idle');
            safeKanhaToastV12121(note, 'info');
            renderDrawerBody();
          },
          onUserTranscript: function (uTxt) {
            if (!uTxt) return;
            activeLiveAssistantBubbleEl = null;
            activeLiveAssistantMsg = null;
            if (!activeLiveUserMsg) {
              activeLiveUserMsg = { role: 'user', text: String(uTxt), liveTurn: 'user', ts: Date.now() };
              uiState.messages.push(activeLiveUserMsg);
              if (uiState.messages.length > 24) uiState.messages = uiState.messages.slice(-24);
              renderDrawerBody();
              var bodyU = document.getElementById('smykMuse1080DrawerBody');
              if (bodyU) {
                var uBubbles = bodyU.querySelectorAll('.smyk-muse1080-msg.user');
                activeLiveUserBubbleEl = uBubbles.length ? uBubbles[uBubbles.length - 1] : null;
              }
            } else {
              activeLiveUserMsg.text = mergeLiveTranscriptChunkV12124c(activeLiveUserMsg.text, uTxt);
              activeLiveUserMsg.ts = Date.now();
              if (activeLiveUserBubbleEl && activeLiveUserBubbleEl.isConnected) {
                activeLiveUserBubbleEl.textContent = activeLiveUserMsg.text;
                var bodyU2 = document.getElementById('smykMuse1080DrawerBody');
                if (bodyU2) bodyU2.scrollTop = bodyU2.scrollHeight;
              } else {
                renderDrawerBody();
              }
            }
          },
          onAgentTranscript: function (aTxt, meta) {
            if (!aTxt) return;
            var clean = scrubForPrivacyV12115(aTxt);
            activeLiveUserBubbleEl = null;
            activeLiveUserMsg = null;
            if (!activeLiveAssistantMsg) {
              activeLiveAssistantMsg = {
                role: 'muse',
                title: (meta && meta.privacyBlocked) ? '🔒 Privacy Guard' : '🦚 Kanha Live Voice',
                text: clean,
                intent: 'kanha_live_voice',
                liveTurn: 'assistant',
                ts: Date.now()
              };
              uiState.messages.push(activeLiveAssistantMsg);
              if (uiState.messages.length > 24) uiState.messages = uiState.messages.slice(-24);
              renderDrawerBody();
              var bodyA = document.getElementById('smykMuse1080DrawerBody');
              if (bodyA) {
                var aBubbles = bodyA.querySelectorAll('.smyk-muse1080-msg.muse');
                activeLiveAssistantBubbleEl = aBubbles.length ? aBubbles[aBubbles.length - 1] : null;
              }
            } else {
              activeLiveAssistantMsg.text = scrubForPrivacyV12115(mergeLiveTranscriptChunkV12124c(activeLiveAssistantMsg.text, clean));
              activeLiveAssistantMsg.ts = Date.now();
              if (activeLiveAssistantBubbleEl && activeLiveAssistantBubbleEl.isConnected) {
                var txtNode = activeLiveAssistantBubbleEl.querySelector('.smyk-muse-msg-txt');
                if (txtNode) txtNode.textContent = activeLiveAssistantMsg.text;
                else activeLiveAssistantBubbleEl.textContent = activeLiveAssistantMsg.text;
                var bodyA2 = document.getElementById('smykMuse1080DrawerBody');
                if (bodyA2) bodyA2.scrollTop = bodyA2.scrollHeight;
              } else {
                renderDrawerBody();
              }
            }
          },
          onPortalAction: function (msg, execRes) {
            var lbl = (msg && msg.tool) ? ('⚡ ' + msg.tool + (execRes && typeof execRes.execMs === 'number' ? (' · ' + execRes.execMs + 'ms') : '')) : '⚡ Direct Action';
            playGentleChime('celebrate');
            setMood('celebrate');
            safeKanhaToastV12121('🦚 Kanha executed ' + lbl, 'ok');
            setTimeout(function () { if (uiState.mood === 'celebrate') setMood(uiState.voiceListening ? 'listening' : 'idle'); }, 2000);
          },
          onNotice: function (note) {
            if (note) safeKanhaToastV12121(note, 'info');
          }
        }).then(function (res) {
          if (res && res.fallback) {
            uiState.voiceListening = false;
            resetActiveLiveBubblesV12124c();
            startLegacySpeechFallbackV12121();
          }
        });
        return;
      }
      startLegacySpeechFallbackV12121();
    });
  }

  function startLegacySpeechFallbackV12121() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR) {
      try {
        window.__smykMuseRecUserStoppedV12125c = false;
        if (window.__smykMuseRecRestartTimerV12125c) {
          clearTimeout(window.__smykMuseRecRestartTimerV12125c);
          window.__smykMuseRecRestartTimerV12125c = null;
        }
        var committedUtterance = '';
        var startSession = function () {
          if (window.__smykMuseRecUserStoppedV12125c || !uiState.voiceListening) return;
          var rec = new SR();
          rec.lang = 'en-IN';
          rec.continuous = true;
          rec.interimResults = true;
          rec.maxAlternatives = 1;
          window.__smykMuseRecV12113 = rec;
          rec.onresult = function (ev) {
            if (window.__smykMuseRecV12113 !== rec || window.__smykMuseRecUserStoppedV12125c) return;
            var finalChunk = '';
            for (var i = 0; i < (ev.results || []).length; i++) {
              var r = ev.results[i];
              if (r && r.isFinal && r[0] && r[0].transcript) {
                finalChunk += (finalChunk ? ' ' : '') + String(r[0].transcript).trim();
              }
            }
            if (finalChunk && finalChunk.trim()) {
              committedUtterance = (committedUtterance ? committedUtterance + ' ' : '') + finalChunk.trim();
              window.__smykMuseRecUserStoppedV12125c = true;
              uiState.voiceListening = false;
              try { rec.onresult = null; rec.onerror = null; rec.onend = null; rec.stop(); } catch (_eS) {}
              window.__smykMuseRecV12113 = null;
              askMuse(committedUtterance.trim());
            }
          };
          rec.onerror = function (err) {
            if (window.__smykMuseRecV12113 !== rec) return;
            var code = err && err.error ? String(err.error).toLowerCase() : '';
            if (code === 'not-allowed' || code === 'service-not-allowed' || code === 'audio-capture') {
              window.__smykMuseRecUserStoppedV12125c = true;
              uiState.voiceListening = false;
              window.__smykMuseRecV12113 = null;
              setMood('idle');
              safeKanhaToastV12121('🎤 Mic permission blocked hai — browser address bar mein Microphone Allow kar dein!', 'warn');
              renderDrawerBody();
              return;
            }
            window.__smykMuseRecV12113 = null;
            if (!window.__smykMuseRecUserStoppedV12125c && uiState.voiceListening && !window.__smykMuseRecRestartTimerV12125c) {
              window.__smykMuseRecRestartTimerV12125c = setTimeout(function () {
                window.__smykMuseRecRestartTimerV12125c = null;
                startSession();
              }, 150);
            }
          };
          rec.onend = function () {
            if (window.__smykMuseRecV12113 && window.__smykMuseRecV12113 !== rec) return;
            window.__smykMuseRecV12113 = null;
            if (!window.__smykMuseRecUserStoppedV12125c && uiState.voiceListening) {
              if (!window.__smykMuseRecRestartTimerV12125c) {
                window.__smykMuseRecRestartTimerV12125c = setTimeout(function () {
                  window.__smykMuseRecRestartTimerV12125c = null;
                  startSession();
                }, 150);
              }
              return;
            }
            uiState.voiceListening = false;
            renderDrawerBody();
          };
          rec.start();
        };
        uiState.voiceListening = true;
        setMood('listening');
        renderDrawerBody();
        startSession();
        return;
      } catch (_eV) {
        uiState.voiceListening = false;
        window.__smykMuseRecV12113 = null;
      }
    }
    // Fallback: MediaRecorder -> POST /api/v12115/companion/stt (Gemini 2.5 Flash Hinglish STT)
    if (navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function' && typeof window.MediaRecorder === 'function') {
      uiState.voiceListening = true;
      setMood('listening');
      renderDrawerBody();
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        kanhaMediaStreamV12117 = stream;
        var chunks = [];
        var mr = new window.MediaRecorder(stream);
        kanhaMediaRecV12117 = mr;
        mr.ondataavailable = function (e) { if (e.data && e.data.size > 0) chunks.push(e.data); };
        mr.onstop = function () {
          uiState.voiceListening = false;
          try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (_eT) {}
          kanhaMediaStreamV12117 = null;
          kanhaMediaRecV12117 = null;
          if (!chunks.length) { setMood('idle'); renderDrawerBody(); return; }
          var blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' });
          var rd = new FileReader();
          rd.onloadend = function () {
            var b64 = String(rd.result || '');
            window.fetch('/api/v12115/companion/stt', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ audioBase64: b64, mimeType: blob.type || 'audio/webm' })
            }).then(function (r) { return r.json(); }).then(function (j) {
              if (j && j.transcript && j.transcript.trim()) askMuse(j.transcript.trim());
              else { setMood('idle'); renderDrawerBody(); }
            }).catch(function () { setMood('idle'); renderDrawerBody(); });
          };
          rd.readAsDataURL(blob);
        };
        mr.start();
        setTimeout(function () { if (kanhaMediaRecV12117 === mr && mr.state === 'recording') mr.stop(); }, 6500);
      }).catch(function () {
        uiState.voiceListening = false;
        setMood('idle');
        safeKanhaToastV12121('🎤 Mic permission blocked hai — browser settings mein Microphone Allow karein!', 'warn');
        renderDrawerBody();
      });
      return;
    }
    safeKanhaToastV12121('🎤 Mic available nahi hai — neeche Hinglish mein type karke poochh lein!', 'info');
    uiState.voiceListening = false;
    setMood('idle');
    renderDrawerBody();
  }

  function getRoleTop5PlaybooksV12113() {
    var st = window.STATE || {};
    var role = String(st.viewAsRole || (st.bootstrap && st.bootstrap.viewer && st.bootstrap.viewer.role) || st.role || '').toLowerCase();
    var isHi = uiState.voiceLang === 'hi-IN';
    if (role.includes('cmd') || role.includes('admin')) {
      return [
        { title: isHi ? '1. कार्यकारी पल्स और ब्रांच प्रदर्शन देखें' : '1. Review Executive Pulse & Branch Performance', steps: isHi ? 'Home → ⚡ Executive Pulse खोलें → ब्रांच प्रदर्शन देखें' : 'Home → ⚡ Executive Pulse → Review live branch collections & benchmarks', tab: 'HOME', subTab: 'PULSE' },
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
    // v12.1.15: >= 24px clean margin from right edge, 6:30 PM Wrap-Up, Back-to-Top & Mobile Bottom Nav!
    var safeBottom = isMobile ? 86 : 24;
    var safeSide = isMobile ? 24 : 24;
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
      '/* v12.1.24c: Borderless Floating Transparent Full-Body Pixar-3D Bal Krishna (zero circular frame/box) */\n' +
      '.smyk-muse1080-pod {\n' +
      '  position: relative; width: 88px; height: 128px; border-radius: 0; border: none;\n' +
      '  background: transparent; box-shadow: none; perspective: 520px;\n' +
      '  display: flex; flex-direction: column; align-items: center; justify-content: flex-end; cursor: grab; padding: 0;\n' +
      '  transition: transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1), filter 0.25s ease;\n' +
      '}\n' +
      '.smyk-muse1217-img-wrap {\n' +
      '  position: relative; width: 82px; height: 108px; display: flex; align-items: center; justify-content: center;\n' +
      '  background: transparent !important; border: none !important; border-radius: 0 !important; box-shadow: none !important;\n' +
      '  transform-style: preserve-3d; animation: smykMuseFloat1080 3.6s ease-in-out infinite; will-change: transform;\n' +
      '}\n' +
      '.smyk-kanha-medallion, .smyk-kanha-floating {\n' +
      '  position: relative; width: 100%; height: 100%; border-radius: 0 !important; overflow: visible !important;\n' +
      '  border: none !important; background: transparent !important; box-shadow: none !important;\n' +
      '  transform: perspective(520px) rotateY(var(--kanha-tilt-y, var(--muse-tilt-y, 0deg))) rotateX(var(--kanha-tilt-x, var(--muse-tilt-x, 0deg))) scale(calc(1 + var(--kanha-amp, 0) * 0.10));\n' +
      '  transform-origin: center bottom; will-change: transform, filter; transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), filter 0.22s ease;\n' +
      '}\n' +
      '.smyk-kanha-medallion[data-kanha-rig-state="idle"], .smyk-kanha-floating[data-kanha-rig-state="idle"] {\n' +
      '  animation: smykKanhaBreath12123b 3.6s ease-in-out infinite;\n' +
      '  filter: drop-shadow(0 8px 16px rgba(15, 23, 42, 0.22));\n' +
      '}\n' +
      '.smyk-kanha-medallion[data-kanha-rig-state="listening"], .smyk-kanha-floating[data-kanha-rig-state="listening"] {\n' +
      '  filter: drop-shadow(0 0 12px rgba(20, 184, 166, 0.58)) drop-shadow(0 8px 16px rgba(15, 23, 42, 0.22));\n' +
      '  transform: perspective(520px) rotateY(var(--kanha-tilt-y, 0deg)) rotateX(calc(var(--kanha-tilt-x, 0deg) + 4deg)) scale(calc(1.05 + var(--kanha-amp, 0.08) * 0.12));\n' +
      '}\n' +
      '.smyk-kanha-medallion[data-kanha-rig-state="speaking"], .smyk-kanha-floating[data-kanha-rig-state="speaking"] {\n' +
      '  filter: drop-shadow(0 0 14px rgba(245, 158, 11, 0.62)) drop-shadow(0 8px 16px rgba(15, 23, 42, 0.22));\n' +
      '  transform: perspective(520px) rotateY(var(--kanha-tilt-y, 0deg)) rotateX(var(--kanha-tilt-x, 0deg)) translateY(calc(var(--kanha-amp, 0.18) * -4px)) scale(calc(1.04 + var(--kanha-amp, 0.18) * 0.14));\n' +
      '}\n' +
      '.smyk-kanha-medallion[data-kanha-rig-state="celebrating"], .smyk-kanha-floating[data-kanha-rig-state="celebrating"] {\n' +
      '  animation: smykMuseCelebrate1218 0.56s cubic-bezier(0.34, 1.56, 0.64, 1) infinite;\n' +
      '  filter: drop-shadow(0 0 16px rgba(250, 204, 21, 0.72)) drop-shadow(0 8px 16px rgba(15, 23, 42, 0.22));\n' +
      '}\n' +
      '.smyk-kanha12115-img, .smyk-kanha-3d-pixar, .smyk-kanha-3d-video {\n' +
      '  width: 100% !important; height: 100% !important; object-fit: contain !important; pointer-events: none; display: block;\n' +
      '  background: transparent !important; border: none !important; border-radius: 0 !important; box-shadow: none !important;\n' +
      '  filter: drop-shadow(0 8px 16px rgba(15, 23, 42, 0.22));\n' +
      '}\n' +
      '.smyk-kanha12117-stage video, .smyk-muse1217-img-wrap video {\n' +
      '  width: 100% !important; height: 100% !important; object-fit: contain !important; border-radius: 0 !important;\n' +
      '  background: transparent !important; border: none !important; box-shadow: none !important; display: block; pointer-events: none;\n' +
      '}\n' +
      '@keyframes smykKanhaBreath12123b {\n' +
      '  0%, 100% { transform: perspective(520px) rotateY(var(--kanha-tilt-y, 0deg)) rotateX(var(--kanha-tilt-x, 0deg)) translateY(0px) scale(1); }\n' +
      '  50% { transform: perspective(520px) rotateY(var(--kanha-tilt-y, 0deg)) rotateX(var(--kanha-tilt-x, 0deg)) translateY(-3px) scale(1.025); }\n' +
      '}\n' +
      '.smyk-kanha-aura { display: none !important; }\n' +
      '#smykMuse1080Root[data-kanha-rig-state="listening"] .smyk-kanha-aura, #smykMuse1080Root[data-kanha-rig-state="speaking"] .smyk-kanha-aura, #smykMuse1080Root[data-kanha-rig-state="celebrating"] .smyk-kanha-aura,\n' +
      '#smykMuse1080Root.mood-speaking .smyk-kanha-aura, #smykMuse1080Root.mood-listening .smyk-kanha-aura, #smykMuse1080Root.mood-celebrate .smyk-kanha-aura {\n' +
      '  opacity: 1; transform: scale(calc(1.08 + var(--kanha-amp, 0.15) * 0.36)); animation: smykMuseListenRipple 1.0s ease-in-out infinite;\n' +
      '}\n' +
      '#smykMuse1080Root.mood-celebrate .smyk-kanha12115-img { animation: smykMuseCelebrate1218 0.58s cubic-bezier(0.34, 1.56, 0.64, 1) 4; }\n' +
      '.smyk-muse1080-pod:hover .smyk-kanha12115-img { animation: smykMuseWave1218 0.75s ease-in-out 1; transform: rotateY(-10deg) rotateX(6deg) scale(1.08); }\n' +
      '.smyk-kanha-sparkle-burst { position: fixed; pointer-events: none; z-index: 9999; font-size: 18px; animation: smykKanhaBurst12115 1.15s ease-out forwards; }\n' +
      '@keyframes smykKanhaBurst12115 { 0% { opacity: 1; transform: translate(0, 0) scale(0.7); } 100% { opacity: 0; transform: translate(var(--tx, 0px), var(--ty, -64px)) scale(1.35) rotate(24deg); } }\n' +
      '/* v12.1.17 Delete-First: True 3D Bal Kanha Showcase (NO flat beige circle), Rigid Action Icon Header, Hinglish-Only, Zero Overlap */\n' +
      '.smyk-muse1217-shadow { display: none !important; }\n' +
      '.smyk-kanha12116-aura-ring { display: none !important; }\n' +
      '.smyk-kanha12117-stage { position: relative; width: 84px; height: 84px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; perspective: 480px; background: transparent !important; border-radius: 0 !important; }\n' +
      '.smyk-kanha12117-stage canvas, .smyk-muse1217-img-wrap canvas { width: 100% !important; height: 100% !important; display: block; background: transparent !important; border: none !important; pointer-events: none; }\n' +
      '.smyk-kanha12121-rig-host { position: relative; display: inline-flex; align-items: center; justify-content: center; background: transparent; }\n' +
      '.smyk-kanha12117-stage img { width: 80px !important; height: 80px !important; object-fit: contain !important; border-radius: 0 !important; background: transparent !important; filter: drop-shadow(0 12px 18px rgba(13, 148, 136, 0.28)) drop-shadow(0 4px 10px rgba(109, 93, 251, 0.24)); animation: smykMuseFloat1080 3.4s ease-in-out infinite; transform: rotateY(var(--muse-tilt-y, 0deg)) rotateX(var(--muse-tilt-x, 0deg)); transition: transform 0.2s ease; }\n' +
      '.smyk-kanha12117-hdr { display: flex; align-items: center; justify-content: space-between; flex-wrap: nowrap; gap: 10px; padding: 10px 12px; background: linear-gradient(135deg, rgba(13,148,136,0.10), rgba(109,93,251,0.10) 60%, rgba(245,158,11,0.08)); border-bottom: 1px solid var(--border-subtle, #E2DFD9); flex-shrink: 0; }\n' +
      '.smyk-kanha12117-hdr-right { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 7px; }\n' +
      '.smyk-kanha12117-title-row { display: flex; align-items: center; justify-content: space-between; flex-wrap: nowrap; gap: 6px; }\n' +
      '.smyk-kanha12117-icons { display: flex; align-items: center; flex-wrap: nowrap; gap: 5px; overflow: hidden; }\n' +
      '.smyk-kanha12117-ic { display: inline-flex; align-items: center; justify-content: center; gap: 3px; height: 32px; padding: 0 8px; border-radius: 10px; border: 1px solid var(--border-subtle, #E2DFD9); background: var(--bg-card, #FFFFFF); color: var(--text-primary, #18181B); font-size: 11.5px; font-weight: 800; cursor: pointer; white-space: nowrap; flex-shrink: 0; text-decoration: none; transition: transform .15s, border-color .15s, background .15s; }\n' +
      '.smyk-kanha12117-ic:hover { border-color: #6D5DFB; transform: translateY(-1px); }\n' +
      '.smyk-kanha12117-ic.primary { background: linear-gradient(135deg, #6D5DFB, #5B4CF0); color: #FFF; border-color: transparent; }\n' +
      '.smyk-kanha12117-ic.listening { background: #DC2626 !important; color: #FFF !important; border-color: #DC2626 !important; animation: smykMusePulse1080 1s ease-in-out infinite; }\n' +
      '.smyk-kanha12117-listen-bar { display: none; align-items: center; justify-content: space-between; gap: 8px; padding: 7px 12px; background: rgba(220, 38, 38, 0.10); border-bottom: 1px solid rgba(220, 38, 38, 0.28); color: #B91C1C; font-size: 12px; font-weight: 800; flex-shrink: 0; }\n' +
      '.smyk-kanha12117-listen-bar.is-on { display: flex; }\n' +
      '#smykMuseDrawerV1080 {\n' +
      '  position: fixed; right: 24px; bottom: 124px; z-index: 9450; width: 400px; max-width: calc(100vw - 24px);\n' +
      '  max-height: min(540px, calc(100dvh - 186px)); display: none; flex-direction: column;\n' +
      '  background: var(--bg-card, #FCFBF9); color: var(--text-primary, #18181B); border: 1.5px solid rgba(109, 93, 251, 0.28); border-radius: 20px;\n' +
      '  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.22), 0 0 0 1px rgba(13, 148, 136, 0.10); overflow: hidden;\n' +
      '  font-family: "Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif;\n' +
      '}\n' +
      '#smykMuseDrawerV1080.is-open { display: flex; }\n' +
      '.smyk-muse1080-body { flex: 1 1 260px; min-height: 260px !important; overflow-y: auto; padding: 12px 14px; display: flex; flex-direction: column; gap: 10px; font-size: 13px; }\n' +
      '.smyk-muse1217-img {\n' +
      '  width: 66px; height: 66px; object-fit: contain; pointer-events: none; display: block; border-radius: 0;\n' +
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
      '  .smyk-muse1080-pod { width: 64px; height: 92px; border-radius: 0; background: transparent; }\n' +
      '  .smyk-muse1217-img-wrap { width: 58px; height: 76px; }\n' +
      '  .smyk-muse1217-img { width: 58px; height: 76px; }\n' +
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
    if (window.SamyakKanhaV2Live && typeof window.SamyakKanhaV2Live.setState === 'function') {
      window.SamyakKanhaV2Live.setState(uiState.mood === 'celebrate' ? 'celebrating' : uiState.mood);
    }
    refreshMascotVisual();
  }

  var celebrateTimer = null;
  function spawnKanhaSparklesV12115() {
    if (typeof document === 'undefined' || !document.body) return;
    var rootEl = document.getElementById('smykMuse1080Root');
    var rect = rootEl && rootEl.getBoundingClientRect ? rootEl.getBoundingClientRect() : { left: (window.innerWidth || 1200) - 90, top: (window.innerHeight || 720) - 110, width: 80, height: 80 };
    var cx = rect.left + rect.width / 2;
    var cy = rect.top + rect.height / 2;
    var glyphs = ['✨', '🌟', '🦚', '🎉', '✨', '💛'];
    for (var i = 0; i < glyphs.length; i++) {
      var sp = document.createElement('span');
      sp.className = 'smyk-kanha-sparkle-burst';
      sp.textContent = glyphs[i];
      var ang = (-Math.PI * 0.95) + (i / (glyphs.length - 1)) * (Math.PI * 0.9);
      var dist = 54 + Math.random() * 38;
      sp.style.left = Math.round(cx) + 'px';
      sp.style.top = Math.round(cy) + 'px';
      if (sp.style && typeof sp.style.setProperty === 'function') {
        sp.style.setProperty('--tx', Math.round(Math.cos(ang) * dist) + 'px');
        sp.style.setProperty('--ty', Math.round(Math.sin(ang) * dist - 14) + 'px');
      }
      document.body.appendChild(sp);
      setTimeout((function (node) { return function () { if (node && node.parentNode) node.parentNode.removeChild(node); }; })(sp), 1200);
    }
  }
  function triggerCelebrate(note, opts) {
    var comp = getActiveCompanionV12115();
    var cheers = comp.cheers || ['Waah! Ek aur kaam poora! ✨'];
    var defaultCheer = cheers[Math.floor(Math.random() * cheers.length)];
    var safeNote = scrubForPrivacyV12115(note || defaultCheer);
    setMood('celebrate');
    playGentleChime('celebrate');
    spawnKanhaSparklesV12115();
    var pill = document.getElementById('smykMuse1080Pill');
    if (pill) {
      pill.textContent = '🎉 ' + safeNote;
      pill.style.opacity = '1';
      pill.style.visibility = 'visible';
    }
    if (opts && opts.speak && opts.userInitiated === true && !uiState.voiceMuted && prefs.mode !== 'Quiet' && isTrustedUserAudioClickV12126()) {
      speakMuseReplyV12113(safeNote, 'celebrate');
    }
    if (celebrateTimer) clearTimeout(celebrateTimer);
    celebrateTimer = setTimeout(function () {
      if (pill) { pill.style.opacity = ''; pill.style.visibility = ''; }
      setMood(observer.errors.length > 0 ? 'error_empathy' : 'idle');
    }, 3400);
  }
  function triggerKanhaWinCelebrationV12115(payload) {
    var info = payload && typeof payload === 'object' ? payload : { label: String(payload || '') };
    var comp = getActiveCompanionV12115();
    var cheers = comp.cheers || ['Waah! Shabash! ✨'];
    var baseCheer = cheers[Math.floor(Math.random() * cheers.length)];
    var text = info.label ? (baseCheer + ' (' + String(info.label).slice(0, 60) + ')') : baseCheer;
    triggerCelebrate(text, { speak: Boolean(info.speak) });
    return { celebrated: true, companion: comp.id, message: scrubForPrivacyV12115(text) };
  }
  window.triggerKanhaWinCelebrationV12115 = triggerKanhaWinCelebrationV12115;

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

  // v12.1.24d: Pure borderless floating transparent 3D Bal Krishna — 3-clip multi-mood alpha state machine
  var PIXAR_KANHA_CLIPS_V12124D = {
    idle: {
      mov: '/portal-cdn/v260/kanha-3d-floating.mov?v=12124d',
      webm: '/portal-cdn/v260/kanha-3d-floating.webm?v=12124d',
      poster: '/portal-cdn/v260/kanha-3d-floating-poster.png?v=12124d'
    },
    playful: {
      mov: '/portal-cdn/v260/kanha-3d-playful.mov?v=12124d',
      webm: '/portal-cdn/v260/kanha-3d-playful.webm?v=12124d',
      poster: '/portal-cdn/v260/kanha-3d-playful-poster.png?v=12124d'
    },
    namaste: {
      mov: '/portal-cdn/v260/kanha-3d-namaste.mov?v=12124d',
      webm: '/portal-cdn/v260/kanha-3d-namaste.webm?v=12124d',
      poster: '/portal-cdn/v260/kanha-3d-namaste-poster.png?v=12124d'
    }
  };
  var PIXAR_KANHA_3D_URL_V12123B = PIXAR_KANHA_CLIPS_V12124D.idle.poster;
  var PIXAR_KANHA_VIDEO_MOV_V12124C = PIXAR_KANHA_CLIPS_V12124D.idle.mov;
  var PIXAR_KANHA_VIDEO_WEBM_V12124C = PIXAR_KANHA_CLIPS_V12124D.idle.webm;

  // v12.1.27: Strict Role-Wise Kanha Classifier (1-2 branch Counselors vs HR, Accounts, Franchise, New Lead Team, HQ/Ops/Tech, Hiring, DM, Partner Support, Admins/CMD)
  function resolveKanhaRoleScopeUiV12127() {
    try {
      var st = window.STATE || {};
      var v = (st.bootstrap && st.bootstrap.viewer) || st.viewer || {};
      var em = String(v.email || st.previewEmail || st.email || '').trim().toLowerCase();
      var rLow = String(v.role || st.viewAsRole || '').trim().toLowerCase();
      var brs = Array.isArray(v.allowedBranches) ? v.allowedBranches.filter(function (b) { return b && String(b).toLowerCase() !== 'all'; }) : [];
      if (em === 'rklodi95@gmail.com' || em === 'hr@samyakinfotech.com' || /\b(hr|human[\s_-]*resource|payroll)\b/.test(rLow)) return 'HR';
      if (['rathoredev136@gmail.com', 'dev@samyakinfotech.com', 'kanishkakanwar1122@gmail.com', 'komal@samyakinfotech.com', 'karansin6563@gmail.com', 'speedwapen@gmail.com', 'shilpagoyal511@gmail.com'].indexOf(em) >= 0 || v.isFranchiseTeamMember || v.isFranchiseTeam) return 'FRANCHISE_B2B';
      if (/\b(new\s*lead|lead\s*intake|fresh\s*lead|ivr\s*routing)\b/.test(rLow) || ['newleads@samyakinfotech.com', 'leadintake@samyakinfotech.com', 'calling@samyakinfotech.com'].indexOf(em) >= 0) return 'NEW_LEAD_TEAM';
      if (['slsharma365@gmail.com', 'sham9549813971@gmail.com', 'ajitsingh7023@gmail.com'].indexOf(em) >= 0 || v.isAccounts || v.isAudit || /\b(account|audit|hisab)\b/.test(rLow)) return 'ACCOUNTS_AUDIT';
      if (['khanmdzahid@gmail.com', 'panwarsep@gmail.com', 'ankitsingh.samyak@gmail.com', 'mahiprathore444@gmail.com'].indexOf(em) >= 0 || /\b(tech|ops|infra)\b/.test(rLow)) return 'HQ_OPS_TECH';
      if (['avantikajhalani21.aj@gmail.com', 'hemlata.samyak@gmail.com', 'thisishemlatasain@gmail.com'].indexOf(em) >= 0 || v.isHiringTeam || /\bhiring|recruit\b/.test(rLow)) return 'HIRING';
      if (['afrojk200@gmail.com', 'dm@samyakinfotech.com', 'digital@samyakinfotech.com'].indexOf(em) >= 0 || v.isDmTeam || /\bdigital\s*marketing|\bdm\b|seo|gbp\b/.test(rLow)) return 'DM';
      if (['ggoyal75top@gmail.com', 'priyankajoshi.samyak@gmail.com', 'priyanka@samyakinfotech.com'].indexOf(em) >= 0 || /\bpartner\s*support\b/.test(rLow)) return 'PARTNER_SUPPORT';
      if (isRealCmdNotViewAsLocalV12121() || ['monikasain223@gmail.com', 'smilewithmahak@gmail.com', 'meghnagupta@samyakinfotech.com'].indexOf(em) >= 0 || v.isSubAdmin || /\b(sub[\s-]*admin|super[\s-]*admin)\b/.test(rLow)) return 'ADMIN_CMD';
      if ((brs.length >= 1 && brs.length <= 2) || /\b(counselor|counsellor|branch\s*manager|front\s*desk)\b/.test(rLow)) return 'BRANCH_COUNSELOR';
      return 'HQ_OPS_TECH';
    } catch (_e) { return 'HQ_OPS_TECH'; }
  }
  window.resolveKanhaRoleScopeUiV12127 = resolveKanhaRoleScopeUiV12127;

  var ROLE_SPARKS_V12127 = {
    BRANCH_COUNSELOR: [
      'Aaj ek bhi hot lead thandi nahi padne denge — Expert Career Counselling (No-Demo Policy) se smooth din banate hain! ✨',
      'Har student ka career sapna aapke sahi guidance se chamakta hai — shuru karein! 🌟'
    ],
    HR: [
      'Samyak Pulse HR Cockpit ready hai — attendance, regularization, Pending Onboarding aur Dec-26 Payroll 1 click mein! 📍',
      'Brand-Owned staff attendance, shifts aur leaves sab live sync mein hain — bolo kya check karein? ✅'
    ],
    ACCOUNTS_AUDIT: [
      'Accounts & Audit desk ready — Payment Audit, Saturday Hisab, Custodians aur Monthly Royalty Calculator 1 click mein! 🏦',
      '₹0 variance aur clean audit trail — kaunsa financial report kholun? 📊'
    ],
    FRANCHISE_B2B: [
      'Franchise B2B desk ready — apni assigned B2B leads, Chat 10777 aur Partner Onboarding track karein! 🤝',
      '74138.50777 & 74138.10777 par naye partners ko smooth discovery briefing dein! 🚀'
    ],
    NEW_LEAD_TEAM: [
      'Fresh Lead Intake desk ready — naye enquiries ko 10 min mein introduce karke nearest branch par route karein! 📞'
    ],
    HQ_OPS_TECH: [
      'HQ Ops & Tech workspace ready — apne tasks, asset tickets aur Custodian entries track karein! ⚙️'
    ],
    HIRING: [
      'Hiring pipeline active hai — open trainer & counselor requisitions review karein! 💼'
    ],
    DM: [
      'DM & SEO Command Center live hai — GBP reviews, campaigns aur organic visibility check karein! 📈'
    ],
    PARTNER_SUPPORT: [
      'Partner Support Desk active — partner tickets, Non-Brand-Owned onboarding aur Royalty status check karein! 🤝'
    ],
    ADMIN_CMD: [
      'Admin Governance Hub ready — Portal_Correction_Queue, Non-Brand-Owned Onboarding aur approvals 1 click mein! 🛡️'
    ]
  };
  var kanhaSparkCursorV12124d = 0;

  function getKanhaUserFirstNameV12124d() {
    try {
      var st = window.STATE || {};
      var v = (st.bootstrap && st.bootstrap.viewer) || st.viewer || {};
      var raw = String(
        (st.previewEmail || st.viewAsRole ? (v.displayName || '') : (v.realDisplayName || st.realDisplayName || v.displayName || '')) || ''
      ).trim();
      if (!raw) {
        var em = String(st.previewEmail || st.email || st.realEmail || '').trim().toLowerCase();
        if (em === 'mmittal2000@gmail.com') raw = 'Manish';
        else if (em && em.indexOf('@') > 0) {
          var prefix = em.split('@')[0].replace(/[0-9._-]+/g, ' ').trim();
          if (prefix) raw = prefix.split(/\s+/)[0];
        }
      }
      if (!raw) return '';
      var cleaned = raw.replace(/^(mr\.?|mrs\.?|ms\.?|dr\.?|cmd|jp\s*-|rj\s*-)\s*/i, '').trim();
      var first = cleaned.split(/\s+/)[0] || '';
      if (!first || first.length < 2 || /^(staff|team|user|admin|counselor)$/i.test(first)) return '';
      return first.charAt(0).toUpperCase() + first.slice(1).toLowerCase();
    } catch (_eNm) {
      return '';
    }
  }
  window.getKanhaUserFirstNameV12124d = getKanhaUserFirstNameV12124d;

  // v12.1.27: "Radhe Radhe, <FirstName> Ji!" strictly ONCE per session; strip from all subsequent Q&A replies!
  var KANHA_GREETED_SESSION_KEY_V12127 = 'smykKanhaGreetedOnceV12127';
  function stripRepeatRadheV12127(text) {
    return String(text || '').replace(/^\s*Radhe\s+Radhe[,!.\s🙏-]*/i, '').trim();
  }
  window.stripRepeatRadheV12127 = stripRepeatRadheV12127;

  function formatKanhaGreetingV12124d() {
    var fn = getKanhaUserFirstNameV12124d();
    var already = false;
    try { already = window.sessionStorage && window.sessionStorage.getItem(KANHA_GREETED_SESSION_KEY_V12127) === '1'; } catch (_eSg) {}
    if (already || uiState.greetedOnceV12127) {
      return fn ? (fn + ' Ji, kya madad karoon?') : 'Kya madad karoon?';
    }
    uiState.greetedOnceV12127 = true;
    try { if (window.sessionStorage) window.sessionStorage.setItem(KANHA_GREETED_SESSION_KEY_V12127, '1'); } catch (_eSs) {}
    return fn ? ('Radhe Radhe, ' + fn + ' Ji! 🙏') : 'Radhe Radhe Ji! 🙏';
  }

  function nextKanhaSparkV12124d() {
    var sc = resolveKanhaRoleScopeUiV12127();
    var arr = ROLE_SPARKS_V12127[sc] || ROLE_SPARKS_V12127.HQ_OPS_TECH;
    var s = arr[kanhaSparkCursorV12124d % arr.length];
    kanhaSparkCursorV12124d++;
    return s;
  }

  function clipKeyForMoodV12124d(mood) {
    var m = String(mood || 'idle').toLowerCase();
    if (m === 'playful') return 'playful';
    if (m === 'greeting' || m === 'celebrate' || m === 'celebrating') return 'namaste';
    return 'idle';
  }

  function swapKanhaClipOnDomV12124d(clipKey) {
    if (typeof document === 'undefined') return;
    var clip = PIXAR_KANHA_CLIPS_V12124D[clipKey] || PIXAR_KANHA_CLIPS_V12124D.idle;
    var vids = document.querySelectorAll('#smykMuse1080Root video.smyk-kanha-3d-video, #smykMuseDrawerV1080 video.smyk-kanha-3d-video');
    for (var i = 0; i < vids.length; i++) {
      var v = vids[i];
      if (v.getAttribute('data-kanha-clip') === clipKey) continue;
      v.style.transition = 'opacity 0.24s ease';
      v.style.opacity = '0.25';
      v.setAttribute('data-kanha-clip', clipKey);
      v.setAttribute('poster', clip.poster);
      var srcs = v.querySelectorAll('source');
      if (srcs.length >= 2) {
        srcs[0].setAttribute('src', clip.mov);
        srcs[1].setAttribute('src', clip.webm);
      } else {
        v.innerHTML = '<source src="' + clip.mov + '" type="video/mp4; codecs=hvc1" /><source src="' + clip.webm + '" type="video/webm" />';
      }
      try {
        v.load();
        v.muted = true;
        v.defaultMuted = true;
        v.playsInline = true;
        v.loop = true;
        var pp = v.play();
        if (pp && typeof pp.catch === 'function') pp.catch(function () {});
      } catch (_eSw) {}
      (function (el) {
        setTimeout(function () { el.style.opacity = '1'; }, 90);
      })(v);
    }
  }

  function showKanhaCelebrateToastV12124d(customMsg) {
    if (typeof document === 'undefined' || !document.body) return;
    var fn = getKanhaUserFirstNameV12124d();
    var msg = customMsg || (fn ? ('Wah ' + fn + ' Ji! Shandaar! ✨') : 'Wah Ji! Shandaar! ✨');
    var old = document.getElementById('smykKanhaWinToastV12124d');
    if (old) old.remove();
    var t = document.createElement('div');
    t.id = 'smykKanhaWinToastV12124d';
    t.style.cssText = 'position:fixed;right:20px;bottom:146px;z-index:9700;padding:8px 14px;border-radius:999px;background:linear-gradient(135deg,#f59e0b,#6d5dfb);color:#fff;font-size:12.5px;font-weight:900;box-shadow:0 12px 28px rgba(109,93,251,0.34);pointer-events:none;animation:smykMusePulse1080 0.5s ease;';
    t.textContent = '🦚 ' + msg;
    document.body.appendChild(t);
    setTimeout(function () { if (t && t.parentNode) t.remove(); }, 3400);
  }

  window.triggerKanhaWinCelebrateV12124d = function (customMsg) {
    setMood('celebrate');
    swapKanhaClipOnDomV12124d('namaste');
    spawnKanhaSparklesV12115();
    showKanhaCelebrateToastV12124d(customMsg);
    setTimeout(function () {
      if (uiState.mood === 'celebrate') {
        setMood('idle');
        swapKanhaClipOnDomV12124d('idle');
      }
    }, 3600);
  };

  if (typeof window !== 'undefined' && !window.__smykKanhaIdleCycleV12124d) {
    window.__smykKanhaIdleCycleV12124d = setInterval(function () {
      if (typeof document !== 'undefined' && document.hidden) return;
      if (uiState.drawerOpen || uiState.listening) return;
      if (uiState.mood === 'idle') {
        uiState.mood = 'playful';
        swapKanhaClipOnDomV12124d('playful');
        if (window.SamyakKanhaV2Live && typeof window.SamyakKanhaV2Live.setState === 'function') {
          window.SamyakKanhaV2Live.setState('playful');
        }
      } else if (uiState.mood === 'playful') {
        uiState.mood = 'idle';
        swapKanhaClipOnDomV12124d('idle');
        if (window.SamyakKanhaV2Live && typeof window.SamyakKanhaV2Live.setState === 'function') {
          window.SamyakKanhaV2Live.setState('idle');
        }
      }
    }, 28000);
    window.addEventListener('samyak:form-submitted', function () {
      if (typeof window.triggerKanhaWinCelebrateV12124d === 'function') window.triggerKanhaWinCelebrateV12124d();
    });
  }

  function forcePlayKanhaVideosV12124c(scopeEl) {
    var root = scopeEl || document;
    if (!root || typeof root.querySelectorAll !== 'function') return;
    var vids = root.querySelectorAll('video.smyk-kanha-3d-video');
    for (var i = 0; i < vids.length; i++) {
      var v = vids[i];
      try {
        v.muted = true;
        v.defaultMuted = true;
        v.playsInline = true;
        v.loop = true;
        if (typeof v.play === 'function') {
          var p = v.play();
          if (p && typeof p.catch === 'function') p.catch(function () {});
        }
      } catch (_eFp) {}
    }
  }
  window.forcePlayKanhaVideosV12124c = forcePlayKanhaVideosV12124c;

  if (typeof window !== 'undefined' && !window.__smykKanhaGesturePlayWiredV12124c) {
    window.__smykKanhaGesturePlayWiredV12124c = true;
    var kickOnce = function () { forcePlayKanhaVideosV12124c(document); };
    window.addEventListener('pointerdown', kickOnce, { passive: true, once: true });
    window.addEventListener('click', kickOnce, { passive: true, once: true });
  }

  function buildPlushMuse3dHtml(sizePx, _showAskPill, idPrefix) {
    var wPx = (idPrefix === 'hero') ? 74 : Math.max(66, Number(sizePx || 82));
    var hPx = Math.round(wPx * 4 / 3);
    var sk = SKINS[prefs.skin] || SKINS.mochi_cloud;
    var slotKind = (idPrefix === 'hero') ? 'hero' : 'pod';
    var curState = (uiState.mood === 'celebrate') ? 'celebrating' : (uiState.mood || 'idle');
    var clipKey = clipKeyForMoodV12124d(uiState.mood);
    var clip = PIXAR_KANHA_CLIPS_V12124D[clipKey] || PIXAR_KANHA_CLIPS_V12124D.idle;
    // v12.1.24d: Pure label-free borderless floating 3D Bal Krishna — ZERO purple "Ask Kanha" pill below the figure!
    return (
      '<span class="smyk-muse1217-img-wrap" data-muse-living="1" data-muse-skin="' + sk.id + '" data-companion-id="kanha" style="width:' + wPx + 'px;height:' + hPx + 'px;background:transparent;border:none;border-radius:0;">' +
        '<span class="smyk-kanha12121-rig-host smyk-kanha-floating" data-kanha-rig-slot="' + slotKind + '" data-kanha-rig-size="' + wPx + '" data-kanha-rig-state="' + curState + '" style="width:' + wPx + 'px;height:' + hPx + 'px;background:transparent;border:none;border-radius:0;overflow:visible;">' +
          '<video class="smyk-kanha12115-img smyk-kanha-3d-pixar smyk-kanha-3d-video" data-kanha-3d-rig="1" data-kanha-clip="' + clipKey + '" data-kanha-renderer="pixar-3d-floating-alpha" data-kanha-rig-state="' + curState + '" data-rig-size="' + wPx + '" width="' + wPx + '" height="' + hPx + '" autoplay loop muted playsinline preload="auto" poster="' + clip.poster + '" aria-label="Ask Kanha">' +
            '<source src="' + clip.mov + '" type="video/mp4; codecs=hvc1" />' +
            '<source src="' + clip.webm + '" type="video/webm" />' +
          '</video>' +
        '</span>' +
      '</span>'
    );
  }

  function refreshMascotVisual() {
    var comp = getActiveCompanionV12115();
    var slot = document.getElementById('smykMuse1080SvgSlot');
    var slotHasRig = Boolean(slot && typeof slot.querySelector === 'function' && slot.querySelector('[data-kanha-3d-rig="1"]'));
    if (slot && !slotHasRig) {
      slot.innerHTML = buildPlushMuse3dHtml(82, true, 'pod');
      forcePlayKanhaVideosV12124c(slot);
    }
    var portraitSlot = document.getElementById('smykMuse1080PortraitSvg');
    var portHasRig = Boolean(portraitSlot && typeof portraitSlot.querySelector === 'function' && portraitSlot.querySelector('[data-kanha-3d-rig="1"]'));
    if (portraitSlot && !portHasRig) {
      portraitSlot.innerHTML = buildPlushMuse3dHtml(74, false, 'hero');
      forcePlayKanhaVideosV12124c(portraitSlot);
    }
    forcePlayKanhaVideosV12124c(document);
    if (!mountKanha3dRigSlotsV12121()) {
      ensureKanhaV2LiveLoadedV12121();
    }
    var pod = document.getElementById('smykMuse1080Pod');
    if (pod) {
      pod.setAttribute('aria-label', 'Ask Kanha');
      pod.setAttribute('title', 'Radhe Radhe! Click to chat with Kanha');
    }
    var act = IDLE_ACTIVITIES[uiState.activityIdx % IDLE_ACTIVITIES.length];
    var moodLabels = {
      idle: comp.emoji + ' ' + act.label,
      listening: '👂 Listening closely...',
      thinking: '💭 Thinking through your screen...',
      speaking: '✨ ' + comp.shortName + ' speaking...',
      error_empathy: '🩺 Error Doctor ready',
      celebrate: '🎉 Waah! Task completed!'
    };
    var moodBadge = document.getElementById('smykMuse1080PortraitMood');
    if (moodBadge) moodBadge.textContent = moodLabels[uiState.mood] || moodLabels.idle;
    var pName = document.getElementById('smykMuse1080PortraitName');
    if (pName) pName.textContent = comp.emoji + ' ' + comp.name;
    // v12.1.27: Keep floating 3D Bal Krishna 100% clean — NO "Ask Kanha" text pill below the character!
    var pill = document.getElementById('smykMuse1080Pill');
    if (pill) {
      pill.style.display = 'none';
      pill.textContent = '';
    }
  }

  function renderDrawerBody() {
    var body = document.getElementById('smykMuse1080DrawerBody');
    var foot = document.getElementById('smykMuse1080DrawerFoot');
    var titleEl = document.getElementById('smykMuse1080DrawerTitle');
    if (!body) return;
    if (titleEl) {
      var compHdr = getActiveCompanionV12115();
      titleEl.textContent = compHdr.askLabel + ' · ' + compHdr.name;
    }

    var tabBtns = document.querySelectorAll('#smykMuseDrawerV1080 .smyk-muse1080-tab');
    for (var i = 0; i < tabBtns.length; i++) {
      tabBtns[i].classList.toggle('active', tabBtns[i].getAttribute('data-dtab') === uiState.activeDrawerTab);
    }
    if (foot) foot.style.display = uiState.activeDrawerTab === 'ask' ? 'flex' : 'none';

    if (uiState.activeDrawerTab === 'ask') {
      var snap = observer.getSnapshot();
      var showCmdChips = isRealCmdNotViewAsLocalV12121();
      var roleSc = resolveKanhaRoleScopeUiV12127();
      var roleChipsMap = {
        BRANCH_COUNSELOR: [
          ['New Admission form kholo', '🎓 New Admission'],
          ['Leads kholo', '🔥 Leads Kholo'],
          ['Digital Marketing course', '📚 Digital Marketing'],
          ['No-Demo Policy kya hai?', '📋 No-Demo SOP'],
          ['Aaj kitna collection hua?', '💰 Aaj Collection?']
        ],
        HR: [
          ['Samyak Pulse punch admin kholo', '📍 Samyak Pulse'],
          ['Samyak Pulse SOP kya hai?', '📘 Pulse SOP'],
          ['Staff Leave form kholo', '🌴 Leave Form'],
          ['Green benchmark ke liye kya karoon?', '🎯 My Pace']
        ],
        ACCOUNTS_AUDIT: [
          ['Franchise Royalty calculator kholo', '🏛️ Royalty Calc (R85)'],
          ['Hisab aur NBFC SOP kya hai?', '📘 Hisab & NBFC SOP'],
          ['Cash Settlement form kholo', '💵 Cash Settlement'],
          ['Aaj kitna collection hua?', '💰 Today Collection']
        ],
        FRANCHISE_B2B: [
          ['Franchise workspace kholo', '🤝 Franchise B2B'],
          ['Franchise playbook aur 74138.10777 SOP', '📘 Franchise Playbook'],
          ['Franchise Royalty calculator kholo', '🏛️ Royalty Calc']
        ],
        NEW_LEAD_TEAM: [
          ['Leads kholo', '📞 Fresh Lead Intake'],
          ['No-Demo Policy kya hai?', '📋 No-Demo SOP'],
          ['Digital Marketing course', '📚 Course Info']
        ],
        HQ_OPS_TECH: [
          ['My Tasks kholo', '✅ HQ Tasks'],
          ['Samyak Pulse punch kholo', '📍 Daily Punch'],
          ['Samyak SOP overview', '📘 Portal SOPs']
        ],
        HIRING: [
          ['My Tasks kholo', '💼 Hiring Tasks'],
          ['Samyak Pulse punch kholo', '📍 Daily Punch'],
          ['Samyak SOP overview', '📘 HR & Hiring SOP']
        ],
        DM: [
          ['My Tasks kholo', '📈 DM Tasks'],
          ['Digital Marketing course', '📚 Courses Catalog'],
          ['No-Demo Policy kya hai?', '📋 Brand Policy']
        ],
        PARTNER_SUPPORT: [
          ['Franchise workspace kholo', '🤝 Partner Support'],
          ['Franchise Royalty calculator kholo', '🏛️ Royalty Calc (R85)'],
          ['Franchise playbook aur 74138.10777 SOP', '📘 Partner SOP']
        ],
        ADMIN_CMD: [
          ['My Tasks kholo', '🛡️ Admin Approvals'],
          ['Franchise Royalty calculator kholo', '🏛️ Royalty Calc (R85)'],
          ['Samyak Pulse punch admin kholo', '📍 Samyak Pulse'],
          ['Digital Marketing course', '📚 Courses & Fees']
        ]
      };
      var pickedChips = roleChipsMap[roleSc] || roleChipsMap.HQ_OPS_TECH;
      var html =
        '<div class="smyk-muse1080-chips" data-kanha-role-scope="' + escHtml(roleSc) + '">' +
          pickedChips.map(function (c) {
            return '<button type="button" class="smyk-muse1080-chip" data-q="' + escHtml(c[0]) + '">' + c[1] + '</button>';
          }).join('') +
          (showCmdChips ? '<button type="button" class="smyk-muse1080-chip" data-q="Anti-bluff alerts kya hain?">🕵️ Anti-Bluff?</button>' : '') +
          '<button type="button" class="smyk-muse1080-chip" data-q="Why this error?">🩺 Error Doctor (' + snap.errorCount + ')</button>' +
        '</div>';

      if (uiState.messages.length === 0) {
        var greetLine = formatKanhaGreetingV12124d();
        var sparkLine = uiState.currentSparkV12124d || nextKanhaSparkV12124d();
        html += '<div class="smyk-muse1080-msg muse" data-kanha-greeting="1"><strong>' + escHtml(greetLine) + '</strong>\n<span style="color:#6d5dfb;font-weight:700;">' + escHtml(sparkLine) + '</span>\n<span style="font-size:11.5px;opacity:0.82;">🎙️ Mic Off by default · Tap <b>🎤 Talk</b> jab baat karni ho, ya neeche Hinglish mein poochhein (' + escHtml(snap.activeTab) + (snap.errorCount > 0 ? (' · ' + snap.errorCount + ' error detected') : '') + ')!</span></div>';
      } else {
        for (var m = 0; m < uiState.messages.length; m++) {
          var msg = uiState.messages[m];
          if (msg.role === 'user') {
            html += '<div class="smyk-muse1080-msg user">' + escHtml(msg.text) + '</div>';
          } else {
            html += '<div class="smyk-muse1080-msg muse">' +
              (msg.title ? '<div style="font-weight:800;margin-bottom:4px;">' + escHtml(msg.title) + '</div>' : '') +
              '<div class="smyk-muse-msg-txt">' + escHtml(msg.text) + '</div>';
            var hasDiagActs = Array.isArray(msg.diagnoseActions) && msg.diagnoseActions.length > 0;
            if (hasDiagActs || msg.route || msg.showGuide || (Array.isArray(msg.drilldowns) && msg.drilldowns.length)) {
              html += '<div class="smyk-muse1080-cta-row">';
              if (hasDiagActs) {
                for (var da = 0; da < msg.diagnoseActions.length; da++) {
                  var actObj = msg.diagnoseActions[da];
                  if (actObj.type === 'ticket') {
                    html += '<button type="button" class="smyk-muse1080-cta" data-diag-ticket-cat="' + escHtml(actObj.category || 'other') + '" data-diag-ticket-title="' + escHtml(actObj.title || '') + '" data-diag-ticket-desc="' + escHtml(actObj.description || '') + '">' + escHtml(actObj.label || '🎫 Raise Ticket') + '</button>';
                  } else {
                    html += '<button type="button" class="smyk-muse1080-cta" data-take-tab="' + escHtml(actObj.tab || 'HOME') + '" data-take-sel="' + escHtml(actObj.selector || '') + '" data-take-lbl="' + escHtml(actObj.label || actObj.tab || 'Open') + '" data-take-sub="' + escHtml(actObj.subTab || '') + '" data-take-fn="' + escHtml(actObj.fn || '') + '">' + escHtml(actObj.label || 'Take Me There →') + '</button>';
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
                html += '<button type="button" class="smyk-muse1080-cta" data-take-tab="' + escHtml(msg.route.tab) + '" data-take-sel="' + escHtml(msg.route.selector || '') + '" data-take-lbl="' + escHtml(msg.route.title || msg.route.tab) + '">🪈 Show Me (Bansuri Spotlight) →</button>';
              }
              if (msg.showGuide) {
                html += '<button type="button" class="smyk-muse1080-cta soft" data-watch-guide="' + escHtml((msg.route && msg.route.guideId) || 'admission_colored_receipt') + '">🎬 Watch Video</button>';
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
      var flBtn = document.getElementById('smykKanhaFluteBtn');
      var audBtn = document.getElementById('smykKanhaAudioToggleBtn');
      var lBar = document.getElementById('smykKanhaListenBar');
      if (spBtn) {
        spBtn.textContent = uiState.voiceListening ? '🔴 Stop' : '🎤 Talk';
        spBtn.classList.toggle('listening', Boolean(uiState.voiceListening));
      }
      if (lBar) lBar.classList.toggle('is-on', Boolean(uiState.voiceListening));
      if (flBtn) flBtn.title = fluteState.playing ? ('Bansuri On (' + (prefs.fluteRaga === 'yaman' ? 'Deep Focus' : 'Energy & Drive') + ')') : 'Play Bansuri Focus Flute';
      if (audBtn) {
        audBtn.textContent = uiState.voiceMuted ? '🔇 Muted' : '🔊 Voice';
        audBtn.title = uiState.voiceMuted ? 'Audio Muted (Tap to Unmute)' : 'Audio On (Tap to Mute)';
      }
      return;
    }

    if (uiState.activeDrawerTab === 'guides') {
      var playbooks = getRoleTop5PlaybooksV12113();
      var gh =
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
          '<span style="font-weight:800;">🧭 Top 5 Daily Playbooks (Hinglish)</span>' +
          '<button type="button" class="smyk-muse1080-chip" data-dtab="ask">← Back to Chat</button>' +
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

    // Settings & Audio panel (v12.1.16 Delete-First: zero Hanuman/Ganesh switcher clutter — strictly clean Bal Kanha controls!)
    var emCur = '';
    try { emCur = (window.STATE && window.STATE.email) || (new URLSearchParams(window.location.search)).get('email') || ''; } catch (_e) {}
    var ch =
      '<div style="padding:10px;border:1px solid var(--border-subtle,#E2DFD9);border-radius:12px;display:flex;flex-direction:column;gap:8px;">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">' +
          '<span style="font-weight:800;font-size:12.5px;">🪈 Bansuri Focus Flute (Raga)</span>' +
          '<button type="button" id="smykKanhaFluteTabToggle" class="smyk-muse1080-cta ' + (fluteState.playing ? '' : 'soft') + '">' + (fluteState.playing ? 'Playing · Pause' : '▶ Play Bansuri') + '</button>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:8px;font-size:11.5px;">' +
          '<button type="button" class="smyk-muse1080-chip" data-pick-raga="bhupali" style="' + (prefs.fluteRaga !== 'yaman' ? 'border-color:#6D5DFB;color:#6D5DFB;font-weight:800;' : '') + '">⚡ Energy &amp; Drive (Bhupali)</button>' +
          '<button type="button" class="smyk-muse1080-chip" data-pick-raga="yaman" style="' + (prefs.fluteRaga === 'yaman' ? 'border-color:#6D5DFB;color:#6D5DFB;font-weight:800;' : '') + '">🧘 Deep Focus (Yaman)</button>' +
          '<input type="range" id="smykKanhaFluteVol" min="5" max="100" value="' + Math.round((prefs.fluteVolume != null ? prefs.fluteVolume : 0.32) * 100) + '" style="flex:1;accent-color:#6D5DFB;" aria-label="Focus Flute Volume" />' +
        '</div>' +
      '</div>' +
      '<label style="display:flex;align-items:center;justify-content:space-between;padding:8px 10px;border:1px solid var(--border-subtle,#E2DFD9);border-radius:10px;cursor:pointer;">' +
        '<span style="font-weight:700;font-size:12px;">👂 Hands-Free Wake Word ("Kanha" / "कान्हा")</span>' +
        '<input type="checkbox" id="smykKanhaWakeToggle" ' + (prefs.wakeWordEnabled ? 'checked' : '') + ' style="width:18px;height:18px;accent-color:#6D5DFB;"/>' +
      '</label>' +
      '<a class="smyk-muse1080-cta soft" style="text-align:center;text-decoration:none;" href="/api/v12116/role-guide-pdf?email=' + encodeURIComponent(emCur) + '" target="_blank">📄 Download My 1-Page Role Guide (PDF)</a>' +
      '<button type="button" class="smyk-muse1080-cta soft" onclick="if(window.openPowerSprintModalV12116)window.openPowerSprintModalV12116()">⚡ Launch 5-Minute Power Sprint</button>' +
      '<button type="button" id="smykMuseVoiceMuteBtn" class="smyk-muse1080-cta soft">' + (uiState.voiceMuted ? '🔇 Voice Muted (Click to Unmute)' : '🔊 Mute All Sounds') + '</button>' +
      '<button type="button" class="smyk-muse1080-cta soft" data-dtab="guides">🧭 Top 5 Daily Playbooks</button>' +
      '<button type="button" class="smyk-muse1080-cta soft" data-dtab="today">📅 Today\'s Guide &amp; 6:30 PM Wrap-Up</button>' +
      '<button type="button" class="smyk-muse1080-cta soft" data-bridge="howto">🔍 How To Finder</button>' +
      '<button type="button" class="smyk-muse1080-cta soft" data-bridge="voice_issue">🎙️ Voice Issue Logger</button>';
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
    uiState.listening = false; // v12.1.24d: Mic strictly OFF by default — starts ONLY when user taps 🎤 Talk!
    uiState.currentSparkV12124d = nextKanhaSparkV12124d();
    if (tab) uiState.activeDrawerTab = tab;
    var dr = document.getElementById('smykMuseDrawerV1080');
    if (dr) dr.classList.add('is-open');
    // Play Namaste greeting clip cleanly for 4s on drawer open
    setMood('greeting');
    swapKanhaClipOnDomV12124d('namaste');
    setTimeout(function () {
      if (uiState.mood === 'greeting' && !uiState.listening) {
        setMood('idle');
        swapKanhaClipOnDomV12124d('idle');
      }
    }, 4000);
    ensureKanhaV2LiveLoadedV12121().then(function () { mountKanha3dRigSlotsV12121(); });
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
      '<div id="smykMuse1080Pill" class="smyk-muse1080-pill" style="display:none !important;"></div>' +
      '<button type="button" id="smykMuse1080Pod" class="smyk-muse1080-pod" aria-label="Ask Kanha" title="Click to chat with Kanha">' +
        '<span id="smykMuse1080SvgSlot"></span>' +
        '<span id="smykMuse1080ErrDot" class="smyk-muse1080-err-dot">0</span>' +
      '</button>';
    document.body.appendChild(root);

    var drawer = document.createElement('aside');
    drawer.id = 'smykMuseDrawerV1080';
    drawer.setAttribute('aria-label', 'Ask Kanha 3D Companion Panel');
    var pdfEmInit = '';
    try { pdfEmInit = (window.STATE && window.STATE.email) || (new URLSearchParams(window.location.search)).get('email') || ''; } catch (_eEm) {}
    drawer.innerHTML =
      '<div id="smykMuse1080PortraitStage" class="smyk-kanha12117-hdr">' +
        '<div id="smykMuse1080PortraitSvg" class="smyk-kanha12117-stage"></div>' +
        '<div class="smyk-kanha12117-hdr-right">' +
          '<div class="smyk-kanha12117-title-row">' +
            '<div id="smykMuse1080DrawerTitle" style="font-weight:900;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">🦚 Bal Kanha</div>' +
            '<button type="button" id="smykMuse1080CloseBtn" class="smyk-kanha12117-ic" aria-label="Close Kanha" title="Close">✕</button>' +
          '</div>' +
          '<div id="smykMuseVoiceBarV12113" class="smyk-kanha12117-icons" data-muse-bottom-tabs="1" style="flex-wrap:wrap;gap:5px;">' +
            '<button type="button" id="smykMuseVoiceMicBtn" class="smyk-kanha12117-ic primary" title="Speak in Hinglish (Click-Only Mic)">🎤 Talk</button>' +
            '<button type="button" id="smykKanhaAudioToggleBtn" class="smyk-kanha12117-ic" title="Toggle Voice Audio On/Off">🔊 Voice</button>' +
            '<a id="smykKanhaPdfBtn" class="smyk-kanha12117-ic" href="/api/v12116/role-guide-pdf?email=' + encodeURIComponent(pdfEmInit) + '" target="_blank" title="Open My Role Guide PDF">📄 Role PDF</a>' +
            '<button type="button" id="smykKanhaRelaxBtn" class="smyk-kanha12117-ic" title="2-Minute Eye Rest, Breathing &amp; Bansuri Relax">🧘 Relax</button>' +
            '<button type="button" id="smykKanhaLearnBtn" class="smyk-kanha12117-ic" title="Role Playbooks &amp; Quick Learning Hub">📚 Learn</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div id="smykKanhaListenBar" class="smyk-kanha12117-listen-bar">' +
        '<span>🔴 Listening... (Hinglish mein boliye)</span>' +
        '<button type="button" class="smyk-kanha12117-ic listening" onclick="window.stopAllKanhaAudio && window.stopAllKanhaAudio()">Tap to Stop</button>' +
      '</div>' +
      '<div id="smykMuse1080DrawerBody" class="smyk-muse1080-body"></div>' +
      '<form id="smykMuse1080DrawerFoot" class="smyk-muse1080-foot">' +
        '<input id="smykMuse1080AskInput" class="smyk-muse1080-in" placeholder="Hinglish mein kuch bhi poochhein (e.g. 2604-21674, due fee, leave)..." autocomplete="off" />' +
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
      if (target.id === 'smykMuseVoiceMuteBtn' || target.id === 'smykKanhaAudioToggleBtn') {
        uiState.voiceMuted = !uiState.voiceMuted;
        if (uiState.voiceMuted) stopAllKanhaAudioV12117({ stopFlute: true });
        updateFluteMasterGainV12115();
        renderDrawerBody();
        return;
      }
      if (target.id === 'smykKanhaRelaxBtn') {
        if (typeof window.openWellnessCoachV713 === 'function') {
          closeDrawer();
          window.openWellnessCoachV713(true);
        } else if (typeof window.openUnifiedEnergyLearnAiHubV900 === 'function') {
          closeDrawer();
          window.openUnifiedEnergyLearnAiHubV900();
        } else {
          uiState.activeDrawerTab = 'customize';
          renderDrawerBody();
        }
        return;
      }
      if (target.id === 'smykKanhaLearnBtn') {
        uiState.activeDrawerTab = (uiState.activeDrawerTab === 'guides') ? 'ask' : 'guides';
        renderDrawerBody();
        return;
      }
      if (target.id === 'smykKanhaFluteBtn' || target.id === 'smykKanhaFluteTabToggle') {
        stopAllKanhaAudioV12117({ stopFlute: false });
        if (fluteState.playing) {
          stopFocusFluteV12115();
          prefs.fluteEnabled = false;
        } else {
          startFocusFluteV12115();
        }
        persistPrefs();
        renderDrawerBody();
        return;
      }
      if (target.id === 'smykKanhaWakeBtn' || target.id === 'smykKanhaWakeToggle') {
        if (prefs.wakeWordEnabled) stopWakeWordListenerV12115();
        else startWakeWordListenerV12115();
        persistPrefs();
        renderDrawerBody();
        return;
      }
      if (target.hasAttribute('data-pick-companion')) {
        var cid = target.getAttribute('data-pick-companion');
        if (COMPANIONS_V12115[cid]) {
          prefs.companion = cid;
          prefs.nickname = COMPANIONS_V12115[cid].name;
          try { if (window.localStorage) window.localStorage.setItem(COMPANION_KEY_V12115, cid); } catch (_eLs) {}
          persistPrefs();
          playGentleChime('celebrate');
          renderDrawerBody();
        }
        return;
      }
      if (target.hasAttribute('data-pick-raga')) {
        prefs.fluteRaga = target.getAttribute('data-pick-raga') === 'yaman' ? 'yaman' : 'bhupali';
        persistPrefs();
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
        var reqTab = target.getAttribute('data-dtab');
        uiState.activeDrawerTab = (target.id === 'smykKanhaGearBtn' && uiState.activeDrawerTab === 'customize') ? 'ask' : reqTab;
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
        var tFn = target.getAttribute('data-take-fn');
        if (tFn && typeof window.__runSamyakBrainActionV1110 === 'function') {
          closeDrawer();
          window.__runSamyakBrainActionV1110(tFn, target.getAttribute('data-take-tab'), target.getAttribute('data-take-sub'));
          return;
        }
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

    drawer.addEventListener('input', function (ev) {
      if (ev.target && ev.target.id === 'smykKanhaFluteVol') {
        prefs.fluteVolume = Math.max(0.05, Math.min(1, Number(ev.target.value || 32) / 100));
        updateFluteMasterGainV12115();
        safeStorageSet(PREFS_KEY, prefs);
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
      window.addEventListener('samyak:form-submitted', function () { triggerKanhaWinCelebrationV12115({ label: 'Form saved!' }); });
      window.addEventListener('samyak:task-done', function () { triggerKanhaWinCelebrationV12115({ label: 'Task completed!' }); });
      window.addEventListener('samyak:fee-saved', function () { triggerKanhaWinCelebrationV12115({ label: 'Fee receipt logged!' }); });
      window.addEventListener('samyak:admission-saved', function () { triggerKanhaWinCelebrationV12115({ label: 'New admission confirmed!' }); });
      window.addEventListener('samyak:cert-issued', function () { triggerKanhaWinCelebrationV12115({ label: 'Certificate issued!' }); });
      window.addEventListener('samyak:ticket-resolved', function () { triggerKanhaWinCelebrationV12115({ label: 'Ticket resolved!' }); });
      window.addEventListener('keydown', function (ev) {
        if (ev && ev.altKey && !ev.ctrlKey && !ev.metaKey && String(ev.key || '').toLowerCase() === 'k') {
          ev.preventDefault();
          openDrawer('ask');
          var inp = document.getElementById('smykMuse1080AskInput');
          if (inp) inp.focus();
        }
      });
      document.addEventListener('visibilitychange', function () {
        updateFluteMasterGainV12115();
      });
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
    if (typeof window.addEventListener === 'function') {
      window.addEventListener('samyak:kanha-v2-ready', function () { mountKanha3dRigSlotsV12121(); });
    }
    // Lazy-load interactive 3D Bal Krishna rig + /ws/kanha-live client on idle (keeps initial boot bundle untouched)
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(function () { ensureKanhaV2LiveLoadedV12121(); }, { timeout: 300 });
    } else {
      setTimeout(function () { ensureKanhaV2LiveLoadedV12121(); }, 60);
    }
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

  // Public API for programmatic testing, Gate 93, Gate 132, Gate 134 & cross-module triggers
  window.SamyakFocusFluteV12115 = {
    start: startFocusFluteV12115,
    stop: stopFocusFluteV12115,
    isPlaying: function () { return Boolean(fluteState.playing); },
    setRaga: function (r) { prefs.fluteRaga = r === 'yaman' ? 'yaman' : 'bhupali'; persistPrefs(); return prefs.fluteRaga; },
    setVolume: function (v) { prefs.fluteVolume = Math.max(0.05, Math.min(1, Number(v || 0.32))); updateFluteMasterGainV12115(); persistPrefs(); return prefs.fluteVolume; }
  };
  window.SamyakMuseV1080 = {
    version: 'v12.1.15',
    companions: Object.keys(COMPANIONS_V12115),
    skins: Object.keys(SKINS),
    activities: IDLE_ACTIVITIES.map(function (a) { return a.id; }),
    buildMascotSvg: buildMascotSvg,
    getPrefs: function () { return Object.assign({}, prefs); },
    getCompanion: function () { return Object.assign({}, getActiveCompanionV12115()); },
    setCompanion: function (compId) {
      if (!COMPANIONS_V12115[compId]) return false;
      prefs.companion = compId;
      prefs.nickname = COMPANIONS_V12115[compId].name;
      try { if (window.localStorage) window.localStorage.setItem(COMPANION_KEY_V12115, compId); } catch (_eLs) {}
      persistPrefs();
      if (uiState.drawerOpen) renderDrawerBody();
      return true;
    },
    toggleFocusFlute: function () {
      if (fluteState.playing) { stopFocusFluteV12115(); prefs.fluteEnabled = false; }
      else startFocusFluteV12115();
      persistPrefs();
      return fluteState.playing;
    },
    toggleWakeWord: function () {
      if (prefs.wakeWordEnabled) stopWakeWordListenerV12115();
      else startWakeWordListenerV12115();
      persistPrefs();
      return prefs.wakeWordEnabled;
    },
    triggerWinCelebration: triggerKanhaWinCelebrationV12115,
    speak: speakMuseReplyV12113,
    stopAllAudio: stopAllKanhaAudioV12117,
    startVoiceTalk: startMuseVoiceInputV12113,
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
