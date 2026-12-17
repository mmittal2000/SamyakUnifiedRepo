/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.38 — SHELL V2 & SEAMLESS KANHA ENGINE (v12.1.51 Ask Kanha upgrade, Gate 169)
 * Sole, idempotent owner of:
 *   1. Top Header hygiene (zero overlap/clipping, HR-only Video Guide, clean Pay pill)
 *   2. Full-Width Decorated Golden Bansuri Bar + 4-Section Progress Drawer
 *   3. Right-Edge Dock hygiene (AI Agent click-only, zero external Relax/Learn)
 *   4. Single Live-3D Bottom-Left Floating Kanha Stage + Hinglish-Only Voice/Action Hub
 * ============================================================================ */
(function (window, document) {
  'use strict';
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.__SMYK_SHELL_V2_BOOTED__) return;
  window.__SMYK_SHELL_V2_BOOTED__ = true;
  window.__SMYK_SHELL_V2_ACTIVE = true;

  var VER = '12140'; // v12.1.40: slim text-free Bansuri, no Ask Kanha ribbon
  var IS_SAFARI = typeof navigator !== 'undefined' && /^((?!chrome|android).)*safari/i.test(navigator.userAgent || '');
  // v12.1.53 (Gate 172): ONLY the chubby 4–5 yr 3D plush Bal Krishna + Radha–Krishna clips play. The thin standing
  // "alpha" figurine clips (transparent .webm/.mov standing figurine) are retired from the catalogue.
  var CLIPS = {
    makkhan: '/assets/kanha/opt/kanha-makkhan-chori.mp4?v=' + VER,
    radha: '/assets/kanha/opt/radha-krishna-blessing.mp4?v=' + VER,
    diya: '/assets/kanha/opt/radha-krishna-diya.mp4?v=' + VER,
    celebrate: '/assets/kanha/opt/kanha-celebrate.mp4?v=' + VER,
    sarathi: '/assets/kanha/opt/kanha-sarathi-guide.mp4?v=' + VER,
    gift: '/assets/kanha/opt/kanha-sacred-gift.mp4?v=' + VER,
    asura: '/assets/kanha/opt/kanha-asura-vadh.mp4?v=' + VER
  };
  var DEFAULT_CLIP_V12153 = 'makkhan';
  var ALPHA_CLIPS = {}; // no transparent-alpha clips remain
  var IDLE_CLIPS_PRE50 = ['makkhan', 'sarathi', 'gift', 'celebrate', 'asura'];
  var IDLE_CLIPS_RADHA = ['radha', 'makkhan', 'diya', 'sarathi', 'celebrate', 'gift', 'asura'];

  var audioGen = 0;
  var activeAudioEl = null;
  var activeBufferSource = null;
  var kanhaAudioCtx = null;
  var kanhaAudioEl = null;
  var ttsSafetyTimer = 0;
  var fluteCtx = null;
  var fluteNodes = [];
  var flutePlaying = false;
  var micOn = false;
  var talkSessionActive = false;
  // v12.1.55 (Gate 174): Turn-1 greeting survives the live client's own reset; any user stop (✕ / Esc / outside) kills it.
  var greetingTokenV12155 = 0;
  var greetingPlayingV12155 = false;
  var hasSpokenRadheGreeting = false;
  var talkSeqV12155 = 0;
  var voiceEnabled = false;
  var ttsPlaying = false;
  var lastTtsEndedAt = 0;
  var lastSpokenTextNorm = '';
  var spokenMessageIds = typeof Set !== 'undefined' ? new Set() : null;
  var micResumeTimer = 0;
  var recInstance = null;
  var mediaRec = null;
  var mediaStream = null;
  var drawerOpen = false;
  var drawerTab = 'chat';
  var turnCount = 0;
  var progressCache = { ts: 0, data: null, pending: null };
  var lastBansuriPct = 0;
  var currentClipKey = '';
  var stageMoodState = 'idle';
  var idleCycleTimer = 0;
  var idleCycleIdx = 0;
  var swapGen = 0;
  var activeBufIdx = 0;
  var heroBufIdx = 0;
  var momentTimer = 0;
  var relaxTimer = 0;
  var relaxSecLeft = 120;
  var errLog = [];
  // v12.1.51 (Gate 169): Kanha voice state
  var liveVoiceActiveV12151 = false;
  var greetingCacheV12151 = null;
  var GREETED_KEY_V12151 = 'smyk_kanha_greeted_v12151';

  // v12.1.51: browser speechSynthesis is banned portal-wide (Kanha speaks only through the server
  // Gemini Live / Cloud TTS voice). Legacy bundles that still call speak() become silent no-ops.
  try {
    var noSpeakV12151 = function () { return undefined; };
    if (window.SpeechSynthesis && window.SpeechSynthesis.prototype) {
      window.SpeechSynthesis.prototype.speak = noSpeakV12151;
    }
    if (window.speechSynthesis) {
      try { window.speechSynthesis.speak = noSpeakV12151; } catch (_eOwn) {}
    }
    window.__SMYK_SPEECH_SYNTHESIS_BANNED_V12151 = true;
  } catch (_eBan) {}

  function wasGreetedThisSessionV12151() {
    try { return window.sessionStorage && sessionStorage.getItem(GREETED_KEY_V12151) === '1'; } catch (_eG) { return false; }
  }
  function markGreetedV12151() {
    try { if (window.sessionStorage) sessionStorage.setItem(GREETED_KEY_V12151, '1'); } catch (_eM) {}
  }
  function fetchKanhaGreetingV12151() {
    if (greetingCacheV12151) return Promise.resolve(greetingCacheV12151);
    return window.fetch('/api/kanha/greeting', { credentials: 'include', headers: { Accept: 'application/json' } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (j && j.ok && j.greeting) greetingCacheV12151 = j;
        return greetingCacheV12151;
      })
      .catch(function () { return null; });
  }

  // Capture lightweight runtime errors for Error Doctor tab
  try {
    window.addEventListener('error', function (ev) {
      errLog.unshift({ ts: new Date().toLocaleTimeString(), msg: String((ev && ev.message) || 'Script error').slice(0, 140) });
      if (errLog.length > 10) errLog.length = 10;
    });
  } catch (_eErr) {}

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getViewerInfoV2() {
    var st = window.STATE || {};
    var vObj = (st.bootstrap && st.bootstrap.viewer) || st.viewer || {};
    var real = String(vObj.realEmail || st.realEmail || vObj.email || st.email || (window.localStorage && localStorage.getItem('smyk733_real_auth_email')) || '').trim().toLowerCase();
    var effEmail = String(st.previewEmail || vObj.email || st.email || real).trim().toLowerCase();
    var viewAsRole = String(st.viewAsRole || '').trim();
    var role = String(viewAsRole || vObj.role || st.role || st.effectiveRole || (real === 'mmittal2000@gmail.com' ? 'CMD' : 'COUNSELOR')).trim();
    var isViewAs = Boolean((viewAsRole && !/^(cmd|owner|superadmin|mm_owner)$/i.test(viewAsRole)) || (effEmail && real && effEmail !== real));
    var rawName = String(vObj.displayName || vObj.name || st.name || st.userName || st.displayName || '').trim();
    if (!rawName && real) {
      rawName = real.split('@')[0].replace(/[._0-9]+/g, ' ').trim();
    }
    var firstName = (rawName.split(/\s+/)[0] || 'Saathi');
    firstName = firstName.charAt(0).toUpperCase() + firstName.slice(1).toLowerCase();
    return {
      email: effEmail,
      realEmail: real,
      role: role,
      roleUpper: role.toUpperCase(),
      isHr: Boolean(vObj.isHr || /^(hr|human_resources|rakesh)/i.test(role) || effEmail === 'rklodi95@gmail.com' || effEmail === 'hr@samyakinfotech.com'),
      isViewAs: isViewAs,
      isCmdUnmasked: (!isViewAs && real === 'mmittal2000@gmail.com'),
      firstName: firstName,
      branch: String((Array.isArray(vObj.allowedBranches) && vObj.allowedBranches[0]) || st.primaryBranch || (Array.isArray(st.branches) && st.branches[0]) || '').trim()
    };
  }

  // =========================================================================
  // 1. GLOBAL AUDIO MUTEX (ZERO WINDOW.SPEECHSYNTHESIS.SPEAK EVER)
  // =========================================================================
  function stopFluteAudioV2() {
    flutePlaying = false;
    while (fluteNodes.length) {
      var n = fluteNodes.pop();
      try { if (typeof n.stop === 'function') n.stop(); } catch (_eS) {}
      try { if (typeof n.disconnect === 'function') n.disconnect(); } catch (_eD) {}
    }
    if (fluteCtx) {
      try { fluteCtx.close(); } catch (_eC) {}
      fluteCtx = null;
    }
  }

  var SILENT_WAV_DATA_URI = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';

  function unlockKanhaAudioOutputV2() {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        if (!kanhaAudioCtx || kanhaAudioCtx.state === 'closed') {
          kanhaAudioCtx = new Ctx();
        }
        if (kanhaAudioCtx && kanhaAudioCtx.state === 'suspended' && typeof kanhaAudioCtx.resume === 'function') {
          kanhaAudioCtx.resume().catch(function () {});
        }
      }
    } catch (_eCtx) {}
    try {
      if (!kanhaAudioEl && typeof window.Audio === 'function') {
        kanhaAudioEl = new window.Audio();
        kanhaAudioEl.preload = 'auto';
      }
      if (kanhaAudioEl && !kanhaAudioEl.__smykPrimed && !ttsPlaying) {
        kanhaAudioEl.__smykPrimed = true;
        kanhaAudioEl.muted = true;
        kanhaAudioEl.src = SILENT_WAV_DATA_URI;
        var p = kanhaAudioEl.play();
        if (p && typeof p.then === 'function') {
          p.then(function () {
            try {
              if (!ttsPlaying && activeAudioEl !== kanhaAudioEl) {
                kanhaAudioEl.pause();
                kanhaAudioEl.currentTime = 0;
              }
            } catch (_eP2) {}
          }).catch(function () {});
        }
      }
    } catch (_eEl) {}
    return true;
  }

  function stopMicV2() {
    micOn = false;
    clearTimeout(micResumeTimer);
    if (recInstance) {
      try { recInstance.onresult = null; recInstance.onend = null; recInstance.onerror = null; recInstance.abort(); } catch (_eR) {}
      recInstance = null;
    }
    if (mediaRec && mediaRec.state !== 'inactive') {
      try { mediaRec.stop(); } catch (_eM) {}
    }
    mediaRec = null;
    if (mediaStream) {
      try { mediaStream.getTracks().forEach(function (t) { t.stop(); }); } catch (_eT) {}
      mediaStream = null;
    }
    updateDrawerButtonStatesV2();
  }

  function stopAllKanhaAudio(opts) {
    opts = opts || {};
    audioGen += 1;
    ttsPlaying = false;
    clearTimeout(micResumeTimer);
    clearTimeout(ttsSafetyTimer);
    ttsSafetyTimer = 0;
    // v12.1.55 (Gate 174): the live client's own reset (skipLiveWsStop) is NOT a user stop — it used to clear the
    // Talk session, so a slow / failed Gemini Live socket left 🎤 Talk silent with no fallback.
    if (!opts.keepTalk && !opts.skipLiveWsStop) {
      talkSessionActive = false;
    }
    if (!opts.skipLiveWsStop) greetingTokenV12155 += 1;
    var keepGreetingAudio = Boolean(opts.skipLiveWsStop && greetingPlayingV12155);
    if (activeBufferSource && !keepGreetingAudio) {
      try { activeBufferSource.onended = null; activeBufferSource.stop(0); } catch (_eBs) {}
      try { activeBufferSource.disconnect(); } catch (_eBd) {}
      activeBufferSource = null;
    }
    if (activeAudioEl && !keepGreetingAudio) {
      try { activeAudioEl.onended = null; activeAudioEl.onerror = null; activeAudioEl.pause(); activeAudioEl.removeAttribute('src'); } catch (_eA) {}
      activeAudioEl = null;
    }
    if (!keepGreetingAudio) greetingPlayingV12155 = false;
    stopFluteAudioV2();
    try {
      if (window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
        window.speechSynthesis.cancel();
      }
    } catch (_eSyn) {}
    // v12.1.51: the live client exposes stopAll (the old stopLiveSession name never existed, so the
    // Gemini Live socket kept running after ✕ / Escape / click-outside).
    if (!opts.skipLiveWsStop && window.SamyakKanhaV2Live) {
      var liveStopFn = window.SamyakKanhaV2Live.stopAll || window.SamyakKanhaV2Live.stopLiveSession;
      if (typeof liveStopFn === 'function') {
        try { liveStopFn({ silentStateCallback: true }); } catch (_eWs) {}
      }
    }
    liveVoiceActiveV12151 = false;
    if (!opts.keepMic) {
      stopMicV2();
    }
    if (stageMoodState !== 'celebrating') {
      setStageMoodStateV2((micOn || talkSessionActive) ? 'listening' : 'idle');
    }
    updateDrawerButtonStatesV2();
    return audioGen;
  }
  window.stopAllKanhaAudio = stopAllKanhaAudio;

  function stripNonFirstTurnRadhe(text, isTurnOne) {
    var t = String(text || '').trim();
    if (isTurnOne) return t;
    // v12.1.55 (Gate 174): after Turn 1, "Radhe Radhe" is removed everywhere in the reply (not only as a prefix).
    var out = t.replace(/^\s*(?:🦚\s*)?(?:radhe[\s-]*radhe|jai\s*shri\s*krishna|jai\s*kanha)[!.,:\s—-]*/i, '')
      .replace(/(?:🦚\s*)?radhe[\s-]*radhe[!.,:—-]*\s*/gi, '')
      .replace(/\s{2,}/g, ' ').trim();
    return out || 'Ji, bataiye!';
  }

  async function speakKanhaClickOnlyV2(rawText, opts) {
    opts = opts || {};
    if (!opts.fromUserTurn) return false;
    var text = opts.isGreetingV12151 ? String(rawText || '').trim() : stripNonFirstTurnRadhe(rawText, false);
    if (!text) return false;
    var normText = text.toLowerCase().replace(/[^a-z0-9\u0900-\u097f]+/g, ' ').trim();
    var msgKey = String(opts.msgId || '') + '|' + normText.slice(0, 96);
    if (spokenMessageIds && spokenMessageIds.has(msgKey)) return false;
    if (spokenMessageIds) spokenMessageIds.add(msgKey);

    // v12.1.55: the Turn-1 greeting never pre-stops the live socket that is connecting in parallel; it is cancelled
    // only by a user stop (greetingTokenV12155), so the live client's own reset cannot swallow it.
    var isGreetV12155 = Boolean(opts.isGreetingV12151);
    var gen = isGreetV12155 ? audioGen : stopAllKanhaAudio({ keepMic: micOn, keepTalk: talkSessionActive });
    var gTokV12155 = greetingTokenV12155;
    var staleV12155 = function () { return isGreetV12155 ? (gTokV12155 !== greetingTokenV12155) : (gen !== audioGen); };
    if (isGreetV12155) greetingPlayingV12155 = true;
    ttsPlaying = true;
    lastSpokenTextNorm = normText;
    // Pause Web Speech dictation cleanly while audio plays so speakers NEVER self-transcribe
    if (recInstance) {
      try { recInstance.abort(); } catch (_eAbrt) {}
    }
    playStageClipV2('sarathi', { state: 'speaking' });
    var ttsFinished = false;
    var finishTts = function () {
      if (ttsFinished) return;
      ttsFinished = true;
      clearTimeout(ttsSafetyTimer);
      ttsSafetyTimer = 0;
      activeBufferSource = null;
      if (activeAudioEl) activeAudioEl = null;
      ttsPlaying = false;
      if (isGreetV12155) greetingPlayingV12155 = false;
      lastTtsEndedAt = Date.now();
      setStageMoodStateV2((micOn || talkSessionActive || liveVoiceActiveV12151) ? 'listening' : 'idle');
      // v12.1.55: while Gemini Live owns the mic, never re-arm Web Speech underneath it (double listener).
      if ((micOn || talkSessionActive) && drawerOpen && !liveVoiceActiveV12151) {
        clearTimeout(micResumeTimer);
        micResumeTimer = setTimeout(function () {
          if ((micOn || talkSessionActive) && drawerOpen && !ttsPlaying && !liveVoiceActiveV12151) {
            if (recInstance) {
              try { recInstance.start(); } catch (_eRes) { armContinuousSpeechRecV2(); }
            } else {
              armContinuousSpeechRecV2();
            }
          }
        }, 450);
      }
    };
    try {
      var res = await window.fetch('/api/v12115/companion/speak?format=json', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.slice(0, 420), companion: 'kanha', lang: 'hi-IN' })
      });
      if (staleV12155()) { ttsPlaying = false; if (isGreetV12155) greetingPlayingV12155 = false; return false; }
      var data = await res.json().catch(function () { return null; });
      if (staleV12155() || !data || !data.audioBase64) {
        finishTts();
        return false;
      }
      var binStr = window.atob(data.audioBase64);
      var bytes = new Uint8Array(binStr.length);
      for (var bi = 0; bi < binStr.length; bi++) bytes[bi] = binStr.charCodeAt(bi);
      window.__SMYK_KANHA_LAST_AUDIO_BYTES = Number(data.audioBytes || bytes.length || 0);
      window.__SMYK_KANHA_LAST_TTS_ENGINE = String(data.engine || res.headers.get('X-Samyak-TTS-Engine') || '');

      var playedViaWebAudio = false;
      try {
        var Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) {
          if (!kanhaAudioCtx || kanhaAudioCtx.state === 'closed') {
            kanhaAudioCtx = new Ctx();
          }
          if (kanhaAudioCtx.state === 'suspended' && typeof kanhaAudioCtx.resume === 'function') {
            await Promise.race([
              kanhaAudioCtx.resume().catch(function () {}),
              new Promise(function (r) { setTimeout(r, 250); })
            ]);
          }
          var decodedBuf = await Promise.race([
            kanhaAudioCtx.decodeAudioData(bytes.buffer.slice(0)),
            new Promise(function (_res, rej) { setTimeout(function () { rej(new Error('decodeAudioData_timeout')); }, 3500); })
          ]);
          if (staleV12155()) { ttsPlaying = false; if (isGreetV12155) greetingPlayingV12155 = false; return false; }
          var srcNode = kanhaAudioCtx.createBufferSource();
          srcNode.buffer = decodedBuf;
          srcNode.connect(kanhaAudioCtx.destination);
          activeBufferSource = srcNode;
          srcNode.onended = finishTts;
          var estMs = Math.min(18000, Math.max(2000, Math.ceil((decodedBuf.duration || 2) * 1000) + 900));
          ttsSafetyTimer = setTimeout(finishTts, estMs);
          srcNode.start(0);
          playedViaWebAudio = true;
          return true;
        }
      } catch (_eWa) {
        playedViaWebAudio = false;
      }

      if (!playedViaWebAudio) {
        if (staleV12155()) { ttsPlaying = false; if (isGreetV12155) greetingPlayingV12155 = false; return false; }
        var el = kanhaAudioEl || new window.Audio();
        kanhaAudioEl = el;
        el.muted = false;
        el.src = 'data:' + (data.mimeType || 'audio/wav') + ';base64,' + data.audioBase64;
        activeAudioEl = el;
        el.onended = finishTts;
        el.onerror = finishTts;
        ttsSafetyTimer = setTimeout(finishTts, 16000);
        await el.play().catch(finishTts);
        return true;
      }
      return true;
    } catch (_eSp) {
      finishTts();
      return false;
    }
  }

  // v12.1.51: "Radhe Radhe, <FirstName> Ji!" is spoken ONCE per browser session, and only from a
  // trusted click on 🎤 Talk or 🔊 Voice (never on load / drawer open, never on follow-up turns).
  function speakGreetingOnceV12151(ev) {
    if (!ev || ev.isTrusted === false) return Promise.resolve(false);
    if (hasSpokenRadheGreeting || wasGreetedThisSessionV12151()) return Promise.resolve(false);
    // v12.1.55 (Gate 174): fixed Turn-1 line, spoken immediately from the click (no greeting round-trip first);
    // the session flag is set BEFORE the live socket opens, so /ws/kanha-live (?greeted=1) never greets again.
    hasSpokenRadheGreeting = true;
    markGreetedV12151();
    var v = getViewerInfoV2();
    var line = 'Radhe Radhe, ' + v.firstName + ' Ji! Bataiye aaj kya karna hai?';
    window.__SMYK_KANHA_GREETING_COUNT_V12155 = (window.__SMYK_KANHA_GREETING_COUNT_V12155 || 0) + 1;
    window.__SMYK_KANHA_GREETING_LINE_V12155 = line;
    return speakKanhaClickOnlyV2(line, { fromUserTurn: true, msgId: 'greeting-v12151', isGreetingV12151: true });
  }

  // =========================================================================
  // 2. HEADER, RIGHT DOCK & BANSURI SINGLE-OWNER SYNC
  // =========================================================================
  function syncHeaderV2() {
    var v = getViewerInfoV2();
    var canVideo = Boolean(v.isCmdUnmasked || v.isHr);
    if (document.body) {
      document.body.setAttribute('data-smyk-can-video-guide', canVideo ? '1' : '0');
    }

    // Remove the 2 stray inner buttons inside header Pay pill cleanly
    ['smyk12130PayCopyBtn', 'smyk12130PayEditBtn'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && el.parentNode) el.parentNode.removeChild(el);
    });

    // Hide any non-HR/non-CMD video guide buttons directly too
    if (!canVideo) {
      document.querySelectorAll('#smykVideoGuideBtn, #smyk12127RakeshVideoGuideBtn, [data-hr-video-guide="1"]').forEach(function (btn) {
        btn.style.display = 'none';
      });
    }

    // Remove duplicate Pay pills or duplicate 10777 chat pills if legacy script mounted two
    var payWraps = document.querySelectorAll('#smyk12130PayOnlineWrap, [data-v12130-pay-online="1"]');
    for (var i = 1; i < payWraps.length; i++) {
      if (payWraps[i].parentNode) payWraps[i].parentNode.removeChild(payWraps[i]);
    }
  }

  function syncRightDockV2() {
    var dock = document.getElementById('smyk700RightEdgeDock');
    if (!dock) return;
    var btns = dock.querySelectorAll('button, a');
    btns.forEach(function (b) {
      var txt = String(b.textContent || b.getAttribute('aria-label') || b.title || '').trim();
      if (/^(relax|learn|🧘\s*relax|📚\s*learn)$/i.test(txt) || b.getAttribute('data-v1213-dock-relax') === '1' || b.getAttribute('data-v1213-dock-learn') === '1') {
        b.style.display = 'none';
      }
      if (/ai\s*agent|kanha|muse/i.test(txt)) {
        b.onmouseenter = null;
        if (!b.getAttribute('data-v2-agent-wired')) {
          b.setAttribute('data-v2-agent-wired', '1');
          b.addEventListener('click', function (ev) {
            ev.preventDefault();
            ev.stopPropagation();
            toggleDrawerV2();
          });
        }
      }
    });
  }

  function purgeDuplicateBansuriBarsV2() {
    var nodes = document.querySelectorAll('#smyk12118GreenBenchmarkBar, [data-v12138-bansuri], [data-v12120-bansuri-bar], [data-v12137-bansuri], #smyk1110BansuriBar');
    var keptMain = false;
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el || !el.parentNode) continue;
      if (el.id === 'smyk1110BansuriBar' && !keptMain) {
        keptMain = true;
        continue;
      }
      el.parentNode.removeChild(el);
    }
  }

  function removeDuplicateStageClutterV2() {
    purgeDuplicateBansuriBarsV2();
    // Hard-remove legacy floating Buddy / Muse / Admin switchbars so zero duplicates survive lazy loads
    [
      'smyk900BuddyLauncher',
      'smyk910MuseBuddyLauncher',
      'smyk970Muse3dDock',
      'smyk982BuddyRig',
      'smyk982BuddyMicroBubble',
      'smyk982BuddyQuickHoverActions',
      'smyk982GlobalAudioStopBar',
      'smyk840PeacefulRbacCard',
      'smyk982AdminTopSwitchBar'
    ].forEach(function (id) {
      var n = document.getElementById(id);
      if (n && n.parentNode) n.parentNode.removeChild(n);
    });
    ['smykMuse1080Root', 'smykMuse1080Pod', 'smykMuse1080Pill'].forEach(function (id) {
      var n = document.getElementById(id);
      if (n && n.parentNode) n.style.display = 'none';
    });
    document.querySelectorAll('img[src*="kanha-3d.webp"], img[src*="muse-3d.webp"]').forEach(function (img) {
      var wrap = img.closest('[data-kanha-stage="1"], #smykMuse1080Root, .smyk1080-launcher');
      if (wrap && wrap.id !== 's137KanhaStage') {
        wrap.style.display = 'none';
        wrap.removeAttribute('data-kanha-stage');
      }
    });
    // Ensure at most ONE [data-kanha-stage="1"] exists
    var stages = document.querySelectorAll('[data-kanha-stage="1"]');
    for (var i = 0; i < stages.length; i++) {
      if (stages[i].id !== 's137KanhaStage') {
        stages[i].removeAttribute('data-kanha-stage');
        if (stages[i].parentNode) stages[i].parentNode.removeChild(stages[i]);
      }
    }
  }

  // =========================================================================
  // 3. SINGLE BOTTOM-RIGHT FRAMELESS KANHA STAGE + 10-CLIP IDLE CYCLING
  // =========================================================================
  function setStageMoodStateV2(nextState) {
    stageMoodState = nextState || 'idle';
    ['s137KanhaStage', 'smykK2HeroStage'].forEach(function (id) {
      var stEl = document.getElementById(id);
      if (!stEl) return;
      stEl.classList.remove('is-listening', 'is-speaking', 'is-celebrating');
      if (stageMoodState === 'listening') stEl.classList.add('is-listening');
      else if (stageMoodState === 'speaking') stEl.classList.add('is-speaking');
      else if (stageMoodState === 'celebrating') stEl.classList.add('is-celebrating');
      stEl.setAttribute('data-kanha-state', stageMoodState);
    });
    // v12.1.55 (Gate 174): crisp in-drawer status while Talk is on.
    var vs = document.getElementById('smykK2VoiceStatus');
    if (vs) {
      var talkOnVs = Boolean(micOn || talkSessionActive || liveVoiceActiveV12151 || ttsPlaying);
      var vsState = !talkOnVs ? '' : (stageMoodState === 'speaking' || ttsPlaying ? 'speaking' : 'listening');
      vs.hidden = !vsState;
      vs.setAttribute('data-state', vsState);
      vs.textContent = vsState === 'speaking' ? '🔊 Speaking...' : (vsState === 'listening' ? '🎙️ Listening...' : '');
    }
  }

  function advanceIdleClipV2() {
    var pool = lastBansuriPct >= 50 ? IDLE_CLIPS_RADHA : IDLE_CLIPS_PRE50;
    var nextKey = '';
    for (var step = 0; step < pool.length; step++) {
      idleCycleIdx = (idleCycleIdx + 1) % pool.length;
      if (pool[idleCycleIdx] !== currentClipKey) {
        nextKey = pool[idleCycleIdx];
        break;
      }
    }
    if (!nextKey) nextKey = pool[0] || DEFAULT_CLIP_V12153;
    playStageClipV2(nextKey, { state: 'idle' });
    return nextKey;
  }

  function startIdleCycleV2() {
    if (idleCycleTimer) return;
    idleCycleTimer = setInterval(function () {
      if (typeof document !== 'undefined' && document.hidden) return;
      if (stageMoodState !== 'idle') return;
      if (drawerOpen && micOn) return;
      advanceIdleClipV2();
    }, 15000);
  }

  function playStageClipV2(clipKey, opts) {
    opts = opts || {};
    var stage = ensureKanhaStageV2();
    if (!stage) return;
    if (opts.state) setStageMoodStateV2(opts.state);
    var resolvedKey = CLIPS[clipKey] ? clipKey : DEFAULT_CLIP_V12153;
    var url = CLIPS[resolvedKey] || CLIPS[DEFAULT_CLIP_V12153];
    stage.setAttribute('data-clip-count', String(Object.keys(CLIPS).length));
    stage.setAttribute('data-clip-key', resolvedKey);

    var vids = stage.querySelectorAll('video');
    if (vids.length >= 2 && currentClipKey !== resolvedKey) {
      swapGen += 1;
      var myGen = swapGen;
      var nextIdx = activeBufIdx === 0 ? 1 : 0;
      var nextVid = vids[nextIdx];
      var curVid = vids[activeBufIdx];
      // v12.1.51: Dual-Video A/B 400 ms crossfade — the hidden buffer is shown only once it has
      // future frames (readyState >= 3) AND play() has resolved, so there is never a black flash.
      var faded = false;
      var crossfade = function () {
        if (myGen !== swapGen || faded) return;
        if ((nextVid.readyState || 0) < 3) return;
        faded = true;
        var reveal = function () {
          if (myGen !== swapGen) return;
          stage.setAttribute('data-clip-alpha', ALPHA_CLIPS[resolvedKey] ? '1' : '0');
          nextVid.style.opacity = '1';
          curVid.style.opacity = '0';
          activeBufIdx = nextIdx;
          setTimeout(function () {
            if (myGen === swapGen) {
              try { curVid.pause(); } catch (_eP) {}
            }
          }, 420);
        };
        var pp = null;
        try { pp = nextVid.play(); } catch (_ePl) { pp = null; }
        if (pp && typeof pp.then === 'function') pp.then(reveal).catch(function () { faded = false; });
        else reveal();
      };
      nextVid.oncanplay = crossfade;
      nextVid.oncanplaythrough = crossfade;
      nextVid.onloadeddata = null;
      nextVid.onerror = function () {
        if (myGen === swapGen && resolvedKey !== 'diya') {
          playStageClipV2('diya', { state: stageMoodState });
        }
      };
      nextVid.src = url;
      nextVid.muted = true;
      nextVid.playsInline = true;
      nextVid.loop = true;
      nextVid.load();
      currentClipKey = resolvedKey;
      stage.setAttribute('data-clip-alpha', ALPHA_CLIPS[resolvedKey] ? '1' : '0');

      // Mirror crossfade into open Kanha Drawer Live-3D Hero Stage seamlessly
      var hero = document.getElementById('smykK2HeroStage');
      if (hero) {
        hero.setAttribute('data-clip-count', String(Object.keys(CLIPS).length));
        hero.setAttribute('data-clip-key', resolvedKey);
        var hvids = hero.querySelectorAll('video');
        if (hvids.length >= 2) {
          var hNextIdx = heroBufIdx === 0 ? 1 : 0;
          var hNext = hvids[hNextIdx];
          var hCur = hvids[heroBufIdx];
          var hFaded = false;
          var hFade = function () {
            if (myGen !== swapGen || hFaded) return;
            if ((hNext.readyState || 0) < 3) return;
            hFaded = true;
            var hReveal = function () {
              if (myGen !== swapGen) return;
              hero.setAttribute('data-clip-alpha', ALPHA_CLIPS[resolvedKey] ? '1' : '0');
              hNext.style.opacity = '1';
              hCur.style.opacity = '0';
              heroBufIdx = hNextIdx;
            };
            var hp = null;
            try { hp = hNext.play(); } catch (_eHp) { hp = null; }
            if (hp && typeof hp.then === 'function') hp.then(hReveal).catch(function () { hFaded = false; });
            else hReveal();
          };
          hNext.oncanplay = hFade;
          hNext.oncanplaythrough = hFade;
          hNext.onloadeddata = null;
          hNext.src = url;
          hNext.muted = true;
          hNext.playsInline = true;
          hNext.loop = true;
          hNext.load();
        }
      }
    } else if (vids.length >= 1) {
      stage.setAttribute('data-clip-alpha', ALPHA_CLIPS[resolvedKey] ? '1' : '0');
    }

    var cap = stage.querySelector('.s137-cap');
    if (cap) {
      if (opts.caption) {
        cap.textContent = String(opts.caption);
        clearTimeout(momentTimer);
        momentTimer = setTimeout(function () {
          cap.textContent = '';
          if (stageMoodState === 'celebrating' || opts.state === 'celebrating') {
            setStageMoodStateV2(micOn ? 'listening' : 'idle');
          }
          if (opts.restoreClip) playStageClipV2(opts.restoreClip, { state: 'idle' });
        }, opts.ms || 4500);
      } else {
        cap.textContent = '';
      }
    }
  }

  // v12.1.51: the bottom-right launcher never covers a clickable cell — when any button / link /
  // input / action cell of the page sits under it, Kanha fades out of the way (pointer-events off).
  var dodgeRafV12151 = 0;
  var INTERACTIVE_SEL_V12151 = 'button, a[href], input, select, textarea, [role="button"], [onclick], [data-qa-call], [data-qa-wa], [data-qa-open], td';
  function updateLauncherDodgeV12151() {
    dodgeRafV12151 = 0;
    var st = document.getElementById('s137KanhaStage');
    if (!st || typeof document.elementsFromPoint !== 'function') return false;
    if (drawerOpen) { st.classList.remove('is-dodged'); return false; }
    var r = st.getBoundingClientRect();
    if (!r || r.width < 4 || r.height < 4) return false;
    var pts = [[0.5, 0.5], [0.25, 0.3], [0.75, 0.3], [0.25, 0.75], [0.75, 0.75]];
    var hit = false;
    for (var i = 0; i < pts.length && !hit; i++) {
      var x = r.left + r.width * pts[i][0];
      var y = r.top + r.height * pts[i][1];
      var els = document.elementsFromPoint(x, y) || [];
      for (var j = 0; j < els.length; j++) {
        var el = els[j];
        if (!el || el === st || st.contains(el) || el === document.body || el === document.documentElement) continue;
        if (el.closest && el.closest('#smykKanhaDrawerV2, #smyk700RightEdgeDock')) break;
        var act = el.closest ? el.closest(INTERACTIVE_SEL_V12151) : null;
        if (act && act !== st) { hit = true; }
        break;
      }
    }
    st.classList.toggle('is-dodged', hit);
    st.setAttribute('data-dodged', hit ? '1' : '0');
    return hit;
  }
  function scheduleLauncherDodgeV12151() {
    if (dodgeRafV12151) return;
    dodgeRafV12151 = (window.requestAnimationFrame || function (fn) { return setTimeout(fn, 16); })(updateLauncherDodgeV12151);
  }
  try {
    window.addEventListener('scroll', scheduleLauncherDodgeV12151, { passive: true, capture: true });
    window.addEventListener('resize', scheduleLauncherDodgeV12151, { passive: true });
    window.addEventListener('samyak:stage-rendered', function () { setTimeout(scheduleLauncherDodgeV12151, 80); });
    setInterval(function () { if (!document.hidden) scheduleLauncherDodgeV12151(); }, 1200);
  } catch (_eDodge) {}

  function ensureKanhaStageV2() {
    removeDuplicateStageClutterV2();
    var stage = document.getElementById('s137KanhaStage');
    if (stage) {
      stage.setAttribute('data-kanha-stage', '1');
      stage.setAttribute('data-clip-count', String(Object.keys(CLIPS).length));
      if (!stage.getAttribute('data-clip-key')) stage.setAttribute('data-clip-key', currentClipKey || DEFAULT_CLIP_V12153);
      stage.classList.add('show');
      stage.style.opacity = '1';
      stage.style.visibility = 'visible';
      stage.style.display = 'block';
      startIdleCycleV2();
      return stage;
    }
    if (!document.body) return null;
    stage = document.createElement('div');
    stage.id = 's137KanhaStage';
    stage.className = 'show';
    stage.setAttribute('data-kanha-stage', '1');
    stage.setAttribute('data-clip-count', String(Object.keys(CLIPS).length));
    stage.setAttribute('data-clip-key', DEFAULT_CLIP_V12153);
    stage.setAttribute('data-clip-alpha', '0');
    stage.setAttribute('data-plush-only', '1');
    stage.setAttribute('data-kanha-state', 'idle');
    stage.setAttribute('role', 'button');
    stage.setAttribute('tabindex', '0');
    stage.setAttribute('aria-label', 'Ask Kanha AI Companion');
    stage.title = 'Click to open Ask Kanha';
    stage.style.opacity = '1';
    stage.style.visibility = 'visible';
    stage.style.display = 'block';
    stage.innerHTML =
      '<video muted playsinline loop preload="auto" style="opacity:1" src="' + CLIPS[DEFAULT_CLIP_V12153] + '"></video>' +
      '<video muted playsinline loop preload="none" style="opacity:0"></video>' +
      '<div class="s137-cap"></div>';
    document.body.appendChild(stage);
    currentClipKey = DEFAULT_CLIP_V12153;
    var v0 = stage.querySelector('video');
    if (v0) {
      v0.onerror = function () {
        if (currentClipKey === DEFAULT_CLIP_V12153) {
          currentClipKey = 'diya';
          stage.setAttribute('data-clip-key', 'diya');
          stage.setAttribute('data-clip-alpha', '0');
          v0.src = CLIPS.diya;
          v0.play().catch(function () {});
        }
      };
      v0.play().catch(function () {});
    }
    stage.addEventListener('click', function (ev) {
      ev.stopPropagation();
      toggleDrawerV2();
    });
    stage.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        toggleDrawerV2();
      }
    });
    startIdleCycleV2();
    return stage;
  }

  // =========================================================================
  // 4. FULL-WIDTH DECORATED GOLDEN BANSURI + 4-SECTION PROGRESS DRAWER
  // =========================================================================
  function fetchProgressMeV2(force) {
    var now = Date.now();
    if (!force && progressCache.data && (now - progressCache.ts) < 15000) {
      return Promise.resolve(progressCache.data);
    }
    if (!force && progressCache.pending) return progressCache.pending;
    progressCache.pending = window.fetch('/api/v12137/progress/me', {
      credentials: 'include',
      headers: { Accept: 'application/json' }
    })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        progressCache.pending = null;
        if (j && j.ok) {
          progressCache.data = j;
          progressCache.ts = Date.now();
        }
        return j;
      })
      .catch(function () {
        progressCache.pending = null;
        return progressCache.data;
      });
    return progressCache.pending;
  }

  function ensureBansuriHostV2() {
    purgeDuplicateBansuriBarsV2();
    var bar = document.getElementById('smyk1110BansuriBar');
    if (bar) return bar;
    var hdr = document.getElementById('smyk700AppleHeader') || document.querySelector('header');
    bar = document.createElement('div');
    bar.id = 'smyk1110BansuriBar';
    bar.setAttribute('data-v12138-bansuri', '1');
    if (hdr && hdr.parentNode) {
      hdr.parentNode.insertBefore(bar, hdr.nextSibling);
    } else if (document.body) {
      document.body.insertBefore(bar, document.body.firstChild);
    }
    return bar;
  }

  function renderBansuriV2(optionalBarOrForce) {
    var force = optionalBarOrForce === true;
    if (optionalBarOrForce && optionalBarOrForce.nodeType === 1 && optionalBarOrForce.id !== 'smyk1110BansuriBar' && optionalBarOrForce.parentNode) {
      optionalBarOrForce.parentNode.removeChild(optionalBarOrForce);
    }
    var bar = ensureBansuriHostV2();
    if (!bar) return Promise.resolve(null);

    return fetchProgressMeV2(force).then(function (j) {
      var today = (j && j.today) || { done: 0, total: 0, pct: 0 };
      var pct = Math.max(0, Math.min(100, Number(today.pct || 0)));
      var handiLeft = Math.max(4, Math.min(96, pct));
      bar.setAttribute('data-v12138-bansuri', '1');
      // v12.1.40: Ultra-slim TEXT-FREE Bansuri strip (<=16px). Zero visible characters —
      // no pills, no Radha tick text, no %. Golden shaft + Mor Pankh (left tip) +
      // unlabelled 50% dot + gliding Makkhan Handi. Whole bar opens the 4-section drawer.
      var doneN = Number(today.done || 0);
      var totalN = Number(today.total || 0);
      var a11yLabel = 'My progress ' + pct + '% · Tasks ' + doneN + ' of ' + totalN + ' done — open 4-section progress details';
      bar.setAttribute('role', 'button');
      bar.setAttribute('tabindex', '0');
      bar.setAttribute('aria-label', a11yLabel);
      bar.setAttribute('title', a11yLabel);
      bar.setAttribute('data-v12140-slim-bansuri', '1');
      bar.innerHTML =
        '<div class="smyk-v2-bansuri-row" aria-hidden="true">' +
          '<div class="smyk-v2-bansuri-shaft">' +
            '<div class="smyk-v2-bansuri-fill" style="width:' + pct + '%"></div>' +
            '<span class="smyk-v2-bansuri-mid-dot" data-bansuri-mid-dot="1" aria-hidden="true"></span>' +
            '<img class="smyk-v2-bansuri-endcaps" alt="" aria-hidden="true" src="/assets/kanha/gifts/morpankh.png?v=' + VER + '">' +
            '<img class="smyk-v2-bansuri-handi" alt="" aria-hidden="true" data-bansuri-handi="1" src="/assets/kanha/gifts/makkhan.png?v=' + VER + '" style="left:' + handiLeft + '%">' +
          '</div>' +
        '</div>';

      // v12.1.40: click ANYWHERE on the bar (or Enter/Space) -> existing 4-section drawer
      bar.onclick = function (ev) {
        if (ev) ev.stopPropagation();
        openBansuriProgressDrawerV2();
      };
      bar.onkeydown = function (ev) {
        if (ev && (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Spacebar')) {
          ev.preventDefault();
          ev.stopPropagation();
          openBansuriProgressDrawerV2();
        }
      };

      // Unlock Radha-Krishna clips seamlessly at >= 50% progress + trigger earned Sacred Gift toast
      var justUnlockedRadha = lastBansuriPct < 50 && pct >= 50;
      lastBansuriPct = pct;
      if (justUnlockedRadha && stageMoodState === 'idle') {
        playStageClipV2('radha', { state: 'idle' });
      }
      if (j && Array.isArray(j.sacredGifts)) {
        try {
          var seenRaw = sessionStorage.getItem('smyk12138gSeenGifts');
          var seenArr = seenRaw ? JSON.parse(seenRaw) : null;
          var earnedNow = j.sacredGifts.filter(function (g) { return g && g.earned; });
          if (!seenArr) {
            sessionStorage.setItem('smyk12138gSeenGifts', JSON.stringify(earnedNow.map(function (g) { return g.id; })));
          } else {
            var newGift = earnedNow.find(function (g) { return seenArr.indexOf(g.id) === -1; });
            if (newGift) {
              seenArr.push(newGift.id);
              sessionStorage.setItem('smyk12138gSeenGifts', JSON.stringify(seenArr));
              showSacredGiftAwardToastV2(newGift);
            }
          }
        } catch (_eGift) {}
      }
      return j;
    });
  }

  function defaultSacredGiftsListV2(j) {
    if (j && Array.isArray(j.sacredGifts) && j.sacredGifts.length) return j.sacredGifts;
    var pct = Number((j && j.today && j.today.pct) || 0);
    var tot = Number((j && j.today && j.today.total) || 0);
    return [
      { id: 'morpankh', name: 'Mor Pankh', emoji: '🦚', icon: '/assets/kanha/gifts/morpankh.png', earned: pct >= 25, progressPct: Math.min(100, pct >= 25 ? 100 : Math.round((pct / 25) * 100)), reason: 'Clean zero-drift audit / fast <15m lead follow-up & daily task momentum' },
      { id: 'makkhan', name: 'Makkhan Handi', emoji: '🏺', icon: '/assets/kanha/gifts/makkhan.png', earned: pct >= 50, progressPct: Math.min(100, pct >= 50 ? 100 : Math.round((pct / 50) * 100)), reason: 'Unlock >= 50% Radha Ji milestone or 5-day active streak' },
      { id: 'bansuri', name: 'Golden Bansuri', emoji: '🪈', icon: '/assets/kanha/gifts/bansuri.png', earned: pct >= 100 && tot > 0, progressPct: pct, reason: '100% daily task completion or 10+ verified 7-day actions' },
      { id: 'kamal', name: 'Lotus / Crown', emoji: '🪷', icon: '/assets/kanha/gifts/kamal.png', earned: false, progressPct: 20, reason: 'Peer Kudos received or Top-25% weekly champion' }
    ];
  }

  function buildSacredGiftsVaultHtmlV2(j) {
    var gifts = defaultSacredGiftsListV2(j);
    var earnedCount = gifts.filter(function (g) { return g.earned; }).length;
    return (
      '<div data-v12138g-gifts-vault="1">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:800;">' +
          '<span>🏆 Sacred Gifts Vault</span>' +
          '<span>' + earnedCount + ' / ' + gifts.length + ' Unlocked · ' + Number((j && j.karmaXp) || 120) + ' Karma XP</span>' +
        '</div>' +
        '<div class="smyk-gifts-grid">' +
          gifts.map(function (g) {
            return (
              '<div class="smyk-gift-card ' + (g.earned ? 'is-earned' : '') + '" data-gift-id="' + esc(g.id) + '">' +
                '<div class="smyk-gift-top">' +
                  '<img src="' + esc(g.icon) + '?v=' + VER + '" alt="' + esc(g.name) + '" />' +
                  '<div style="min-width:0;flex:1">' +
                    '<div style="font-size:12px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(g.name) + '</div>' +
                    '<span class="smyk-gift-badge">' + (g.earned ? '✓ Earned' : (Number(g.progressPct || 0) + '% Progress')) + '</span>' +
                  '</div>' +
                '</div>' +
                '<div class="smyk-gift-prog-bar"><span style="width:' + Math.max(4, Math.min(100, Number(g.progressPct || 0))) + '%"></span></div>' +
                '<div style="font-size:10.5px;opacity:.8;line-height:1.3">' + esc(g.reason) + '</div>' +
              '</div>'
            );
          }).join('') +
        '</div>' +
      '</div>'
    );
  }

  function showSacredGiftAwardToastV2(gift) {
    if (!gift || !document.body) return;
    var old = document.getElementById('smyk12138gGiftToast');
    if (old) old.remove();
    playStageClipV2('gift', { state: 'celebrating', caption: 'Sacred Gift Unlocked: ' + gift.name + '!', restoreClip: 'radha', ms: 5200 });
    var t = document.createElement('div');
    t.id = 'smyk12138gGiftToast';
    t.className = 'smyk-gift-toast';
    t.innerHTML =
      '<img src="' + esc(gift.icon || '/assets/kanha/gifts/morpankh.png') + '?v=' + VER + '" width="44" height="44" style="object-fit:contain;flex-shrink:0" alt="" />' +
      '<div style="flex:1;min-width:0">' +
        '<div style="font-size:12.5px;font-weight:900">' + esc(gift.emoji || '🎁') + ' Sacred Gift Unlocked: ' + esc(gift.name) + '</div>' +
        '<div style="font-size:11px;opacity:.85;margin-top:2px">' + esc(gift.reason || '') + '</div>' +
        '<div style="display:flex;gap:6px;margin-top:6px">' +
          '<button type="button" class="smyk-k2-btn is-active" data-gift-hear="1">🔊 Blessing</button>' +
          '<button type="button" class="smyk-k2-btn" data-gift-close="1">✕</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(t);
    var hb = t.querySelector('[data-gift-hear="1"]');
    if (hb) hb.onclick = function (ev) {
      unlockKanhaAudioOutputV2();
      if (ev && ev.isTrusted) speakKanhaClickOnlyV2('Shabash! Aapne ' + gift.name + ' Sacred Gift unlock kiya hai!', { fromUserTurn: true, msgId: 'gift-' + gift.id + '-' + Date.now() });
    };
    var cb = t.querySelector('[data-gift-close="1"]');
    if (cb) cb.onclick = function () { t.remove(); };
    setTimeout(function () { if (t.parentNode) t.remove(); }, 6500);
  }

  function paintProgressDrawerBodyV2(body, j) {
    if (!body) return;
    if (!j || !j.ok) {
      body.textContent = 'Could not load progress metrics right now.';
      return;
    }
    var t = j.today || { done: 0, total: 0, pct: 0, pending: [] };
    var pend = (t.pending || []).map(function (p) {
      return '<div class="s137-row"><span>' + (p.overdue ? '🔴 ' : '🟡 ') + esc(p.title) + '</span><span style="white-space:nowrap">' + esc(p.due || '') + '</span></div>';
    }).join('') || '<div class="s137-row"><span>All today\'s tasks complete 🎉</span></div>';

    var log = (j.log7 || []).map(function (r) {
      // v12.1.67: "1 task" / "1 form" (singular) and dates never wrap.
      var nT = Number(r.tasksDone || 0), nF = Number(r.formsSubmitted || 0);
      return '<div class="s137-row"><span style="white-space:nowrap">' + esc(r.date) + '</span><span>✅ ' + nT + (nT === 1 ? ' task' : ' tasks') + ' · 📝 ' + nF + (nF === 1 ? ' form' : ' forms') + '</span></div>';
    }).join('') || '<div class="s137-row"><span>No verified actions in the last 7 days yet.</span></div>';

    var pr = j.peers || {};
    var peerHtml = pr.yourRank
      ? ('<div class="s137-row"><span>Rank among ' + Number(pr.peerCount || 0) + ' ' + esc(pr.role) + ' peers</span><b>#' + pr.yourRank + '</b></div>' +
         '<div class="s137-row"><span>Percentile</span><b>' + Number(pr.percentile || 0) + 'th</b></div>' +
         '<div class="s137-row"><span>Peer median (7d)</span><b>' + Number(pr.medianPct || 0) + '%</b></div>')
      : ('<div class="s137-row"><span>' + esc(pr.note || 'Fair same-role benchmark builds automatically as peers log work.') + '</span></div>');

    var ms = (j.milestones || []).map(function (m) {
      return '<span class="' + (m.reached ? 'on' : '') + '">' + (m.reached ? '✓ ' : '') + esc(m.label) + '</span>';
    }).join('') || '<span class="' + ((t.pct >= 50) ? 'on' : '') + '">50% Radha Ji ✨</span><span class="' + ((t.pct >= 100) ? 'on' : '') + '">100% Bansuri Champion</span>';

    body.innerHTML =
      '<div class="s137-sec"><h4>1 · Why you are at ' + Number(t.pct || 0) + '%</h4><div class="s137-row"><span>Completed today</span><b>' + Number(t.done || 0) + ' / ' + Number(t.total || 0) + '</b></div><div class="s137-row"><span>Each task weight</span><b>' + Number(t.perTaskContributionPct || 0) + '%</b></div>' + pend + '</div>' +
      '<div class="s137-sec"><h4>2 · 7-Day verified work log</h4>' + log + '<div class="s137-row"><span>30-day verified actions</span><b>' + Number(j.log30Total || 0) + '</b></div></div>' +
      '<div class="s137-sec"><h4>3 · Fair same-role comparison</h4>' + peerHtml + '<div style="font-size:11px;opacity:.75;margin-top:6px">Anonymous same-role comparison only — zero peer names or financials.</div></div>' +
      '<div class="s137-sec"><h4>4 · Milestones &amp; Sacred Gifts</h4><div class="s137-ms">' + ms + '</div>' + buildSacredGiftsVaultHtmlV2(j) + '</div>';
  }

  function openBansuriProgressDrawerV2() {
    var existing = document.getElementById('s137ProgressDrawer');
    if (existing) {
      existing.remove();
      return;
    }
    var d = document.createElement('div');
    d.className = 's137-drawer';
    d.id = 's137ProgressDrawer';
    d.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">' +
        '<h3 style="margin:0;font-size:16px">🪈 My Progress &amp; Accountability</h3>' +
        '<button type="button" id="s137PdClose" style="border:1px solid #cbd5e1;background:transparent;border-radius:999px;padding:4px 10px;cursor:pointer;font-weight:800">✕</button>' +
      '</div>' +
      '<div id="s137PdBody" style="font-size:13px;color:var(--smyk-v2-drawer-muted,#64748b)">Loading live metrics…</div>';
    document.body.appendChild(d);
    d.querySelector('#s137PdClose').onclick = function () { d.remove(); };

    var body = d.querySelector('#s137PdBody');
    if (progressCache.data && progressCache.data.ok) {
      paintProgressDrawerBodyV2(body, progressCache.data);
    }
    fetchProgressMeV2(true).then(function (j) {
      if (j && j.ok) paintProgressDrawerBodyV2(d.querySelector('#s137PdBody'), j);
      else if (!progressCache.data) paintProgressDrawerBodyV2(d.querySelector('#s137PdBody'), j);
    });
  }

  window.paintBansuriV12137 = renderBansuriV2;
  window.openBansuriProgressDrawerV12137 = openBansuriProgressDrawerV2;

  // =========================================================================
  // 5. <300MS COURSE & PORTAL ACTION-FIRST ROUTER
  // =========================================================================
  var COURSE_KEYWORDS_LONGEST_FIRST = [
    'Digital Marketing', 'Full Stack Development', 'Full Stack Java', 'Full Stack Python',
    'MERN Stack', 'MEAN Stack', 'Python Full Stack', 'Data Science', 'Machine Learning',
    'Artificial Intelligence', 'Data Analytics', 'Cloud Computing', 'Cyber Security',
    'Ethical Hacking', 'Web Designing', 'Graphic Designing', 'UI/UX Designing', 'UI UX',
    'Video Editing', 'Motion Graphics', 'PCB Designing', 'Embedded Systems',
    'Robotics & IoT', 'SolidWorks', 'CorelDRAW', 'Photoshop', 'Illustrator',
    'Tally Prime', 'SAP FICO', 'Advance Excel', 'Advanced Excel', 'MS Office',
    'RS-CIT', 'RSCIT', 'AutoCAD', 'Revit', 'CATIA', '3ds Max', 'Power BI',
    'Tableau', 'Flutter', 'React', 'Node.js', 'Java', 'Python', 'C++', 'PHP', 'Tally', 'SQL', 'CAP', 'CCC', 'O Level', 'ADCA', 'DCA'
  ].sort(function (a, b) { return b.length - a.length; });

  function extractCourseSearchTermV2(text) {
    var raw = String(text || '').trim();
    if (!raw) return '';
    for (var i = 0; i < COURSE_KEYWORDS_LONGEST_FIRST.length; i++) {
      var cand = COURSE_KEYWORDS_LONGEST_FIRST[i];
      var re = new RegExp('(?:^|[^a-z0-9])' + cand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?:$|[^a-z0-9])', 'i');
      if (re.test(raw)) return cand;
    }
    // Generic pattern: "<Course Phrase> course / fees / dikhao"
    var cleaned = raw
      .replace(/^(kanha|hey\s+kanha|please|plz|mujhe|show\s+me|open|find)\s+/i, '')
      .replace(/\b(ka|ki|ke|the|course|courses|fees?|syllabus|brochure|dikha[a-z]*|bata[a-z]*|khol[a-z]*|chahiye|show|open|search)\b/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (cleaned && cleaned.length >= 2 && cleaned.length <= 42) return cleaned;
    return '';
  }

  function applyPendingCourseFilterV2(term) {
    if (!term) return false;
    window.__SMYK_PENDING_COURSE_FILTER_V2 = term;
    var applied = false;
    var tryApply = function () {
      var inp = document.getElementById('feeSearchInput');
      if (inp) {
        if (inp.value !== term) inp.value = term;
        if (typeof window.updateFeeSearchV700 === 'function') {
          try { window.updateFeeSearchV700(term, inp, true); applied = true; } catch (_eUp) {}
        } else {
          try { inp.dispatchEvent(new Event('input', { bubbles: true })); applied = true; } catch (_eEv) {}
        }
      }
    };
    tryApply();
    setTimeout(tryApply, 150);
    setTimeout(tryApply, 450);
    setTimeout(tryApply, 950);
    return applied;
  }

  function normalizeDevanagariClientV2(str) {
    var out = String(str || '').trim();
    if (!out) return '';
    var pairs = [
      [/(?:फ्रेंचाइजी|फ्रैंचाइजी|फ्रेंचाइज़ी|फ्रैंचाइज़ी|फ्रेंचाइज)/g, ' franchise '],
      [/(?:लीड्स|लीड|इन्क्वायरी|इंक्वायरी)/g, ' leads '],
      [/(?:कहां पर है|कहाँ पर है|कहां है|कहाँ है|किधर है|कहा है)/g, ' kahan hai open show '],
      [/(?:खोलो|खोलिए|खोलें|दिखाओ|दिखाइए|दिखाएं|ले चलो)/g, ' open show '],
      [/(?:डिजिटल मार्केटिंग)/g, ' digital marketing '],
      [/(?:डेटा साइंस|डाटा साइंस)/g, ' data science '],
      [/(?:टैली प्राइम|टैली)/g, ' tally '],
      [/(?:पायथन|पाइथन)/g, ' python '],
      [/(?:कोर्सेस|कोर्स)/g, ' course '],
      [/(?:फीस|फी|फिस|शुल्क)/g, ' fee '],
      [/(?:ड्यूरेशन|अवधि|कितने महीने)/g, ' duration '],
      [/(?:स्टूडेंट्स|स्टूडेंट|छात्र)/g, ' students '],
      [/(?:टास्क्स|टास्क|काम)/g, ' tasks ']
    ];
    for (var i = 0; i < pairs.length; i++) out = out.replace(pairs[i][0], pairs[i][1]);
    return out.replace(/\s+/g, ' ').trim();
  }

  function routeDirectActionV2(query) {
    var raw = String(query || '').trim();
    var low = normalizeDevanagariClientV2(raw).toLowerCase();
    // Questions asking fee / duration / details ("...ki fee aur duration kya hai?") MUST hit server LLM/KB for exact fee & duration figures!
    var isInfoQuestion = /\b(fee|fees|duration|kitna|kitni|kya|syllabus|cert|mahine|months|price|cost|charges?|kahan|where|how\s*much|how\s*many)\b/i.test(low) || /\?$/.test(raw);
    if (!isInfoQuestion && /\b(course|courses|syllabus|brochure|fee\s*catalog|digital\s*marketing|data\s*science|tally|python|autocad|rs-?cit|cap)\b/i.test(low)) {
      var term = extractCourseSearchTermV2(low);
      if (term) window.__SMYK_PENDING_COURSE_FILTER_V2 = term;
      if (window.STATE && window.STATE.feeFilter) window.STATE.feeFilter.q = term || '';
      if (typeof window.navV700 === 'function') {
        try { window.navV700('STUDENTS', 'COURSES_FEES'); } catch (_eT) {}
      }
      if (term) applyPendingCourseFilterV2(term);
      return {
        handled: true,
        term: term,
        reply: term
          ? ('Courses & Fees Catalog khol kar "' + term + '" filter kar diya hai!')
          : '399-Course Catalog & Fees khol diya hai!'
      };
    }
    if (!/\bfranchise\b/i.test(low) && /\b(leads?|pipeline|inquiries|follow\s*-?up)\b/i.test(low) && /\b(open|show|dikha[a-z]*|khol[a-z]*|bata[a-z]*|chalo)\b/i.test(low)) {
      if (typeof window.navV700 === 'function') window.navV700('LEADS');
      return { handled: true, reply: 'Leads Pipeline khol diya hai!' };
    }
    if (/\b(students?|student\s*360|directory|dues?)\b/i.test(low) && /\b(open|show|dikha[a-z]*|khol[a-z]*|bata[a-z]*|chalo)\b/i.test(low)) {
      if (typeof window.navV700 === 'function') window.navV700('STUDENTS');
      return { handled: true, reply: 'Students Workspace khol diya hai!' };
    }
    if (/\b(recurring\s*expense|rent|electricity|bills?)\b/i.test(low) && /\b(open|show|dikha[a-z]*|khol[a-z]*|bata[a-z]*|chalo)\b/i.test(low)) {
      if (typeof window.navV700 === 'function') window.navV700('ACCOUNTS', 'RECURRING_EXPENSES');
      return { handled: true, reply: 'Brand-Owned Recurring Expenses tracker khol diya hai!' };
    }
    if (/\b(tasks?|my\s*tasks|pending\s*tasks)\b/i.test(low) && /\b(open|show|dikha[a-z]*|khol[a-z]*|bata[a-z]*|chalo)\b/i.test(low)) {
      if (typeof window.navV700 === 'function') window.navV700('TASKS');
      return { handled: true, reply: 'My Tasks & Action Queue khol diya hai!' };
    }
    return { handled: false };
  }

  // =========================================================================
  // 6. UNIFIED ASK KANHA V2 DRAWER (HINGLISH ONLY, MIC OFF DEFAULT)
  // =========================================================================
  function getRoleLearningPackV2(roleUpper) {
    if (/PARTNER|FRANCHISE/.test(roleUpper)) {
      return [
        { title: '1 · Student Inquiry Golden Rule', body: 'Pitch Expert Career Counselling only (zero free demo promises). Share helpline 9.105.106.105 cleanly.' },
        { title: '2 · Partner Billing & Royalty', body: 'Use Pay button for Portal payments; track partner invoices & certificates cleanly inside Center Portal.' }
      ];
    }
    if (/ACCOUNTS|HISAB/.test(roleUpper)) {
      return [
        { title: '1 · Closed-Loop Custodian Parity', body: 'Verify NEW + DUE minus Approved Branch EXP minus Bank/UPI equals Custodian Cash-in-Hand (Rs.0 variance).' },
        { title: '2 · Brand-Owned Recurring Bills', body: 'Track Rent, Electricity, Internet & Cleaning for all 33 Brand-Owned hubs under Financials -> Recurring Expenses.' }
      ];
    }
    if (/FACULTY/.test(roleUpper)) {
      return [
        { title: '1 · 1-Tap Batch Attendance', body: 'Mark every running batch P/A inside Students -> Attendance & Batches within 10 mins of class start.' },
        { title: '2 · Micro-Syllabus & Quality', body: 'Keep syllabus bullets ticked daily and help due students complete timely fee installments.' }
      ];
    }
    return [
      { title: '1 · High-Converting Career Counseling', body: 'Never promise demo classes — invite students for 1-on-1 Expert Tech Consultation & show verified placement portfolio.' },
      { title: '2 · Same-Day Follow-Up SLA', body: 'Check pending callbacks on Home / Leads every morning and keep Bansuri progress >= 50% Radha Ji milestone.' }
    ];
  }

  function updateDrawerButtonStatesV2() {
    var d = document.getElementById('smykKanhaDrawerV2');
    if (!d) return;
    var micBtn = d.querySelector('[data-k2-btn="mic"]');
    var voiceBtn = d.querySelector('[data-k2-btn="voice"]');
    var talkActive = Boolean(micOn || talkSessionActive || liveVoiceActiveV12151);
    if (micBtn) {
      micBtn.classList.toggle('is-mic-live', talkActive);
      micBtn.textContent = talkActive ? '🔴 Mic On' : '🎤 Talk';
    }
    if (voiceBtn) {
      voiceBtn.classList.toggle('is-active', voiceEnabled);
      voiceBtn.textContent = voiceEnabled ? '🔊 Voice On' : '🔊 Voice';
    }
    d.querySelectorAll('[data-k2-tab]').forEach(function (t) {
      t.classList.toggle('is-active', t.getAttribute('data-k2-tab') === drawerTab);
    });
    if (!talkActive && !ttsPlaying) { var vsOff = document.getElementById('smykK2VoiceStatus'); if (vsOff) { vsOff.hidden = true; vsOff.textContent = ''; vsOff.setAttribute('data-state', ''); } }
    else setStageMoodStateV2(ttsPlaying ? 'speaking' : stageMoodState);
  }

  function appendChatMsgV2(who, text) {
    var log = document.getElementById('smykK2ChatLog');
    if (!log) return;
    var div = document.createElement('div');
    div.className = 'smyk-k2-msg ' + (who === 'user' ? 'is-user' : 'is-kanha');
    div.textContent = text;
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
    return div;
  }

  // v12.1.51: one executor for the server's structured uiActions (< 300 ms, no extra round trip)
  function runUiActionsV12151(list, rawQ) {
    var handled = false;
    (list || []).slice(0, 4).forEach(function (a) {
      if (!a || !a.type) return;
      try {
        if (a.type === 'navigate' && a.tab && typeof window.navV700 === 'function') {
          if (a.tab === 'FRANCHISE' && a.subTab) {
            window.STATE = window.STATE || {};
            window.STATE.subTab = window.STATE.subTab || {};
            window.STATE.subTab.FRANCHISE = a.subTab;
            window.STATE.franchiseSubTab = a.subTab;
          }
          window.navV700(a.tab, a.subTab || '');
          handled = true;
        } else if (a.type === 'filter' && a.target === 'COURSES_FEES') {
          var term = String(a.query || '').trim() || extractCourseSearchTermV2(normalizeDevanagariClientV2(rawQ));
          if (term) {
            window.__SMYK_PENDING_COURSE_FILTER_V2 = term;
            if (window.STATE && window.STATE.feeFilter) window.STATE.feeFilter.q = term;
            applyPendingCourseFilterV2(term);
          }
          handled = true;
        } else if (a.type === 'openForm' && a.formId && typeof window.openOperationalFormV751 === 'function') {
          window.openOperationalFormV751(a.formId, a.enrolmentId || '');
          handled = true;
        } else if (a.type === 'openRecord' && a.kind === 'student' && a.id) {
          var opener = window.openStudent360DrawerFromAnywhereV830 || window.openStudent360DrawerV830 || window.openStudent360V700;
          if (typeof opener === 'function') { opener(a.id); handled = true; }
        } else if (a.type === 'spotlight' && a.selector) {
          var el = document.querySelector(a.selector) || document.getElementById('smyk1110BansuriBar');
          if (el) {
            try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (_eSv) {}
            el.classList.add('smyk12151-spotlight');
            setTimeout(function () { el.classList.remove('smyk12151-spotlight'); }, 2400);
            handled = true;
          }
        }
      } catch (_eUa) {}
    });
    return handled;
  }

  async function askKanhaQueryV2(rawQuery, fromMic, fromUserEvent) {
    var q = String(rawQuery || '').trim();
    if (!q) return;
    turnCount += 1;
    var msgId = 'turn-' + turnCount;
    appendChatMsgV2('user', q);

    // <300ms local action-first check first
    var localAct = routeDirectActionV2(q);
    var v = getViewerInfoV2();
    var replyText = '';
    var shouldSpeak = Boolean(voiceEnabled && (fromMic || fromUserEvent));
    if (localAct.handled) {
      replyText = stripNonFirstTurnRadhe(localAct.reply, false);
      appendChatMsgV2('kanha', replyText);
      playStageClipV2('sarathi', { state: shouldSpeak ? 'speaking' : 'idle', caption: replyText.slice(0, 120), restoreClip: DEFAULT_CLIP_V12153, ms: 4200 });
      if (shouldSpeak) speakKanhaClickOnlyV2(replyText, { fromUserTurn: true, msgId: msgId });
      return;
    }

    try {
      var res = await window.fetch('/api/kanha/chat', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          language: 'hinglish',
          turnNumber: turnCount,
          isFirstTurn: turnCount === 1,
          role: v.role,
          branch: v.branch
        })
      });
      var data = await res.json().catch(function () { return null; });
      replyText = stripNonFirstTurnRadhe((data && (data.reply || data.answer)) || 'Ji bataiye, kis student, lead ya course ke baare mein madad karun?', false);
      var kanhaMsgEl = appendChatMsgV2('kanha', replyText);
      // v12.1.73: Open Screen · Show Me How · 👍 Helpful · 🤷 Didn't Answer under each live answer.
      try { if (kanhaMsgEl && window.SamyakV12173 && window.SamyakV12173.decorateKanhaAnswer) window.SamyakV12173.decorateKanhaAnswer(kanhaMsgEl, data, q); } catch (_eDec) {}
      if (shouldSpeak) speakKanhaClickOnlyV2(replyText, { fromUserTurn: true, msgId: msgId });
      try {
        if (data && Array.isArray(data.uiActions) && data.uiActions.length && runUiActionsV12151(data.uiActions, q)) {
          // v12.1.51: structured actions handled (navigate / filter / openForm / openRecord / spotlight)
        } else if (data && data.directAction && data.directAction.tool === 'open_course' && data.directAction.args) {
          var courseQ = data.directAction.args.search || data.directAction.args.query || data.directAction.args.course || extractCourseSearchTermV2(normalizeDevanagariClientV2(q));
          if (courseQ) window.__SMYK_PENDING_COURSE_FILTER_V2 = courseQ;
          if (window.STATE && window.STATE.feeFilter && courseQ) window.STATE.feeFilter.q = courseQ;
          if (typeof window.navV700 === 'function') window.navV700('STUDENTS', 'COURSES_FEES');
          if (courseQ) applyPendingCourseFilterV2(courseQ);
        } else if (data && data.directAction && data.directAction.tool === 'open_form' && data.directAction.args && typeof window.openOperationalFormV751 === 'function') {
          window.openOperationalFormV751(data.directAction.args.formId, data.directAction.args.enrolmentId || '');
        } else if (data && data.directAction && data.directAction.tool === 'navigate_tab' && data.directAction.args && typeof window.navV700 === 'function') {
          if (data.directAction.args.tab === 'FRANCHISE' && data.directAction.args.subTab) {
            window.STATE = window.STATE || {};
            window.STATE.subTab = window.STATE.subTab || {};
            window.STATE.subTab.FRANCHISE = data.directAction.args.subTab;
            window.STATE.franchiseSubTab = data.directAction.args.subTab;
          }
          window.navV700(data.directAction.args.tab, data.directAction.args.subTab || '');
        } else if (data && data.action && data.action.tab && typeof window.navV700 === 'function') {
          window.navV700(data.action.tab, data.action.subTab || '');
        }
      } catch (_eNav) {}
      playStageClipV2('sarathi', { state: shouldSpeak ? 'speaking' : 'idle', caption: replyText.slice(0, 120), restoreClip: DEFAULT_CLIP_V12153, ms: 4500 });
    } catch (_eAsk) {
      appendChatMsgV2('kanha', 'Network busy lag raha hai — ek second baad dobara poochein.');
    }
  }

  function armContinuousSpeechRecV2() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return false;
    try {
      if (recInstance) {
        try { recInstance.onresult = null; recInstance.onend = null; recInstance.onerror = null; recInstance.abort(); } catch (_eOld) {}
        recInstance = null;
      }
      var rec = new SR();
      rec.lang = 'hi-IN';
      rec.continuous = false;
      rec.interimResults = true;
      rec.onresult = function (ev) {
        // Strict acoustic echo firewall: ignore any recognition while TTS plays or within 900ms cooldown
        if (ttsPlaying || (Date.now() - lastTtsEndedAt) < 900) return;
        var finalStr = '';
        var interimStr = '';
        for (var i = ev.resultIndex; i < ev.results.length; i++) {
          var tr = ev.results[i][0] && ev.results[i][0].transcript ? ev.results[i][0].transcript : '';
          if (ev.results[i].isFinal) finalStr += ' ' + tr;
          else interimStr += ' ' + tr;
        }
        var inp = document.getElementById('smykK2Input');
        if (inp && interimStr.trim()) inp.value = interimStr.trim();
        var cleanFinal = finalStr.trim();
        if (cleanFinal) {
          var finNorm = cleanFinal.toLowerCase().replace(/[^a-z0-9\u0900-\u097f]+/g, ' ').trim();
          if (lastSpokenTextNorm && finNorm && (lastSpokenTextNorm.indexOf(finNorm) !== -1 || finNorm.indexOf(lastSpokenTextNorm.slice(0, 32)) !== -1)) {
            return;
          }
          if (inp) inp.value = '';
          askKanhaQueryV2(cleanFinal, true, true);
        }
      };
      rec.onend = function () {
        if ((micOn || talkSessionActive) && drawerOpen && !ttsPlaying) {
          var waitMs = Math.max(450, 900 - (Date.now() - lastTtsEndedAt));
          clearTimeout(micResumeTimer);
          micResumeTimer = setTimeout(function () {
            if ((micOn || talkSessionActive) && drawerOpen && !ttsPlaying) {
              try {
                if (recInstance === rec) rec.start();
                else armContinuousSpeechRecV2();
              } catch (_eRestart) {
                armContinuousSpeechRecV2();
              }
            }
          }, waitMs);
        }
      };
      rec.onerror = function (ev) {
        var code = ev && ev.error ? String(ev.error) : '';
        if (code === 'no-speech' || code === 'aborted') return;
        if (code === 'not-allowed' || code === 'service-not-allowed' || code === 'audio-capture') {
          micOn = false;
          if (recInstance === rec) recInstance = null;
          updateDrawerButtonStatesV2();
          return;
        }
        stopMicV2();
      };
      recInstance = rec;
      micOn = true;
      rec.start();
      playStageClipV2('sarathi', { state: 'listening' });
      updateDrawerButtonStatesV2();
      return true;
    } catch (_eSr) {
      return false;
    }
  }

  // v12.1.51: lazy-load the /ws/kanha-live client (2-way Gemini Live child voice)
  function ensureLiveClientV12151() {
    if (window.SamyakKanhaV2Live && typeof window.SamyakKanhaV2Live.startLiveVoice === 'function') return Promise.resolve(true);
    var meta = document.querySelector('meta[name="samyak-lazy-module"][data-module="kanha-v2-live"]');
    var src = meta && meta.getAttribute('content');
    if (!src || !document.head) return Promise.resolve(false);
    return new Promise(function (resolve) {
      var done = false;
      var finish = function (v) { if (!done) { done = true; resolve(v); } };
      if (!document.querySelector('script[data-v12151-live-client="1"]')) {
        var sc = document.createElement('script');
        sc.src = src;
        sc.async = true;
        sc.setAttribute('data-v12151-live-client', '1');
        sc.onload = function () { finish(Boolean(window.SamyakKanhaV2Live && window.SamyakKanhaV2Live.startLiveVoice)); };
        sc.onerror = function () { finish(false); };
        document.head.appendChild(sc);
      }
      setTimeout(function () { finish(Boolean(window.SamyakKanhaV2Live && window.SamyakKanhaV2Live.startLiveVoice)); }, 2500);
    });
  }

  function startWebSpeechTalkV12151() {
    if (armContinuousSpeechRecV2()) return true;
    return false;
  }

  // Gemini Live first; Web Speech + server Cloud TTS (Chirp 3 HD) when the live socket is unavailable
  function startLiveVoiceOrFallbackV12151(ev) {
    if (window.__SMYK_KANHA_LIVE_WS_OFF_V12151) return Promise.resolve(false);
    liveVoiceActiveV12151 = true;
    var liveBubble = null;
    return ensureLiveClientV12151().then(function (ok) {
      if (!ok || !talkSessionActive || !drawerOpen) { liveVoiceActiveV12151 = false; return false; }
      return window.SamyakKanhaV2Live.startLiveVoice({
        onUserTranscript: function (t) { liveBubble = null; appendChatMsgV2('user', String(t || '')); },
        onAgentTranscript: function (t) {
          var txt = stripNonFirstTurnRadhe(String(t || ''), !wasGreetedThisSessionV12151());
          if (!txt) return;
          var log = document.getElementById('smykK2ChatLog');
          if (!liveBubble || !log || !log.contains(liveBubble)) {
            appendChatMsgV2('kanha', txt);
            liveBubble = log ? log.lastElementChild : null;
          } else {
            liveBubble.textContent = (liveBubble.textContent + ' ' + txt).replace(/\s+/g, ' ').trim();
          }
          setStageMoodStateV2('speaking');
        },
        onTurnComplete: function () { liveBubble = null; setStageMoodStateV2(talkSessionActive ? 'listening' : 'idle'); },
        onInterrupted: function () { liveBubble = null; setStageMoodStateV2('listening'); },
        onStateChange: function (s) {
          if (s && s.liveActive === false) {
            liveVoiceActiveV12151 = false;
            // dropped mid-session (not a user stop): keep talking through Web Speech + Cloud TTS
            if (talkSessionActive && drawerOpen) startWebSpeechTalkV12151();
            updateDrawerButtonStatesV2();
          }
        }
      }).then(function (r) {
        if (r && r.ok) {
          markGreetedV12151(); // the live voice greets once on its own Turn 1
          micOn = true;
          updateDrawerButtonStatesV2();
          return true;
        }
        liveVoiceActiveV12151 = false;
        return false;
      });
    }).catch(function () { liveVoiceActiveV12151 = false; return false; });
  }

  function startHinglishMicV2(ev) {
    unlockKanhaAudioOutputV2();
    if (micOn || talkSessionActive || liveVoiceActiveV12151) {
      talkSeqV12155 += 1; // cancels a pending 1.5 s live→fallback switch of the session being stopped
      talkSessionActive = false;
      stopAllKanhaAudio({ keepMic: false });
      return;
    }
    // Barge-in & Continuous Two-Way Talk ON: automatically enable Voice + continuous Talk session
    stopAllKanhaAudio({ keepMic: true, keepTalk: true });
    talkSessionActive = true;
    voiceEnabled = true;
    updateDrawerButtonStatesV2();

    if (!window.__SMYK_KANHA_LIVE_WS_OFF_V12151) {
      // v12.1.55 (Gate 174): Gemini Live gets 1.5 s to come up; otherwise continuous Hinglish mic STT →
      // /api/kanha/chat → Chirp 3 HD TTS takes over, so 🎤 Talk never goes silent.
      var settledV12155 = false;
      var seqV12155 = ++talkSeqV12155;
      var fallbackV12155 = function () {
        if (settledV12155) return;
        settledV12155 = true;
        if (seqV12155 !== talkSeqV12155) return; // a newer Talk session owns the mic now
        if (liveVoiceActiveV12151 && window.SamyakKanhaV2Live) {
          var lsf = window.SamyakKanhaV2Live.stopAll || window.SamyakKanhaV2Live.stopLiveSession;
          try { if (typeof lsf === 'function') lsf({ silentStateCallback: true, reason: 'fallback_1500ms' }); } catch (_eLs) {}
        }
        liveVoiceActiveV12151 = false;
        window.__SMYK_KANHA_TALK_MODE_V12155 = 'fallback';
        if (!talkSessionActive || !drawerOpen) { updateDrawerButtonStatesV2(); return; }
        if (!startWebSpeechTalkV12151()) startMediaRecorderTalkV12151();
        speakGreetingOnceV12151(ev);
        setStageMoodStateV2(ttsPlaying ? 'speaking' : 'listening');
        updateDrawerButtonStatesV2();
      };
      var fbTimerV12155 = setTimeout(fallbackV12155, 1500);
      startLiveVoiceOrFallbackV12151(ev).then(function (liveOk) {
        if (settledV12155) {
          // fell back already: a late live session must not run underneath Web Speech
          if (liveOk && window.SamyakKanhaV2Live && typeof window.SamyakKanhaV2Live.stopAll === 'function') {
            try { window.SamyakKanhaV2Live.stopAll({ silentStateCallback: true, reason: 'late_after_fallback' }); } catch (_eLt) {}
            liveVoiceActiveV12151 = false;
          }
          return;
        }
        clearTimeout(fbTimerV12155);
        if (liveOk) { settledV12155 = true; window.__SMYK_KANHA_TALK_MODE_V12155 = 'live'; return; }
        fallbackV12155();
      });
      return;
    }

    if (startWebSpeechTalkV12151()) {
      return;
    }
    startMediaRecorderTalkV12151();
  }

  function startMediaRecorderTalkV12151() {

    // Fallback MediaRecorder -> /api/v12115/companion/stt
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        mediaStream = stream;
        micOn = true;
        updateDrawerButtonStatesV2();
        var chunks = [];
        var mr = new window.MediaRecorder(stream);
        mediaRec = mr;
        mr.ondataavailable = function (e) { if (e.data && e.data.size > 0) chunks.push(e.data); };
        mr.onstop = function () {
          if (!chunks.length) return;
          var blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' });
          var fr = new FileReader();
          fr.onloadend = function () {
            window.fetch('/api/v12115/companion/stt', {
              method: 'POST',
              credentials: 'include',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ audioBase64: fr.result, mimeType: blob.type })
            })
              .then(function (r) { return r.json(); })
              .then(function (d) { if (d && d.transcript) askKanhaQueryV2(d.transcript, true, true); })
              .catch(function () {});
          };
          fr.readAsDataURL(blob);
        };
        mr.start();
      }).catch(function () {
        appendChatMsgV2('kanha', 'Browser mic permission blocked hai — neeche Hinglish type karke pooch sakte hain.');
        micOn = false;
        updateDrawerButtonStatesV2();
      });
    } else {
      appendChatMsgV2('kanha', 'Voice mic is device par available nahi hai — type karke poochein.');
      micOn = false;
      updateDrawerButtonStatesV2();
    }
  }

  function renderKanhaChipsHtmlV12151(chips) {
    var list = Array.isArray(chips) ? chips.slice(0, 3) : [];
    return list.map(function (c) {
      return '<button type="button" class="smyk-k2-chip" data-k2-chip="' + esc(c.q || c.label || '') + '">' + esc(c.label || c.q || '') + '</button>';
    }).join('');
  }

  function wireKanhaChipsV12151() {
    var host = document.getElementById('smykK2Chips');
    if (!host) return;
    host.querySelectorAll('[data-k2-chip]').forEach(function (btn) {
      btn.onclick = function () {
        unlockKanhaAudioOutputV2();
        askKanhaQueryV2(btn.getAttribute('data-k2-chip') || '', false, true);
      };
    });
  }

  // =========================================================================
  // v12.1.53 (Gate 172): LIVE ROLE SNAPSHOT CARD + LIVE-COUNT ACTION CARDS (Turn 1)
  // Every figure comes from an endpoint the viewer can already call with their own session, so the
  // server's RBAC scopes it (CMD = whole network, branch roles = own branch). A metric whose endpoint
  // refuses or fails is simply left out — never a placeholder number.
  // =========================================================================
  var snapshotCacheV12153 = null;
  var snapshotAtV12153 = 0;
  var snapshotInflightV12153 = null;
  function kGetJsonV12153(url) {
    return window.fetch(url, { credentials: 'include', headers: { Accept: 'application/json' } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }
  function inrShortV12153(n) {
    var v = Number(n) || 0;
    var a = Math.abs(v);
    if (a >= 1e7) return '₹' + (v / 1e7).toFixed(2).replace(/\.?0+$/, '') + ' Cr';
    if (a >= 1e5) return '₹' + (v / 1e5).toFixed(1).replace(/\.0$/, '') + ' L';
    return '₹' + Math.round(v).toLocaleString('en-IN');
  }
  function numV12153(n) { return (Number(n) || 0).toLocaleString('en-IN'); }
  function isNumV12153(n) { return n !== null && n !== undefined && n !== '' && isFinite(Number(n)); }

  function buildKanhaSnapshotV12153() {
    if (snapshotInflightV12153) return snapshotInflightV12153;
    snapshotInflightV12153 = fetchKanhaGreetingV12151().then(function (g) {
      var group = (g && g.roleGroup) || 'COUNSELOR';
      var lead = group === 'LEADERSHIP';
      var branchRole = group === 'COUNSELOR' || group === 'PARTNER_SUPPORT';
      var reqs = {
        tasks: kGetJsonV12153('/api/v12144b/tasks-hub/summary?scope=' + (lead || group === 'ACCOUNTS_AUDIT' ? 'WE' : 'I')),
        cash: (lead || group === 'ACCOUNTS_AUDIT' || branchRole) ? kGetJsonV12153('/api/v12132/cash/ssot') : Promise.resolve(null),
        dues: branchRole ? kGetJsonV12153('/api/v12146/students/page?page=1&pageSize=50&pill=DUES') : Promise.resolve(null),
        retail: (group === 'COUNSELOR' || group === 'DIGITAL_MARKETING') ? kGetJsonV12153('/api/v12146/leads/retail/page?page=1&pageSize=50') : Promise.resolve(null),
        fran: group === 'FRANCHISE_B2B' ? kGetJsonV12153('/api/v12146/leads/franchise/page?page=1&pageSize=50') : Promise.resolve(null)
      };
      var keys = Object.keys(reqs);
      return Promise.all(keys.map(function (k) { return reqs[k]; })).then(function (vals) {
        var d = {};
        keys.forEach(function (k, i) { d[k] = vals[i]; });
        var counts = (d.tasks && d.tasks.ok && d.tasks.counts) || null;
        var cash = (d.cash && d.cash.ok) ? d.cash : null;
        var metrics = [];
        var cards = [];
        var alert = '';
        var tasksCard = function (tab, label, n) {
          if (!counts || !isNumV12153(n)) return;
          cards.push({ id: 'tasks-' + tab, label: label, count: numV12153(n), action: { type: 'tasks', tab: tab } });
        };
        if (lead) {
          var st = window.STATE || {};
          var bs = st.bootstrap || {};
          var w1 = (bs.homeBento && bs.homeBento.boWidget1) || null;
          var bo = (bs.benchmarksAndYoY && bs.benchmarksAndYoY.brandOwnedSummary) || null;
          var col = w1 && isNumV12153(w1.collectedRs) ? Number(w1.collectedRs) : (bo && isNumV12153(bo.collectedRs) ? Number(bo.collectedRs) : null);
          var tgt = w1 && Number(w1.monthlyBenchmarkRs) > 0 ? Number(w1.monthlyBenchmarkRs) : (bo && Number(bo.monthlyBenchmarkRs) > 0 ? Number(bo.monthlyBenchmarkRs) : 0);
          if (col !== null && tgt > 0) {
            metrics.push({ key: 'mtd', label: 'Collection this month', value: Math.round((col / tgt) * 100) + '%', sub: inrShortV12153(col) + ' of ' + inrShortV12153(tgt) + ' target' });
          }
          if (cash && cash.custodianSummary && isNumV12153(cash.custodianSummary.totalLiveCashInHandRs)) {
            metrics.push({ key: 'custodian', label: 'Cash with custodians', value: inrShortV12153(cash.custodianSummary.totalLiveCashInHandRs), sub: numV12153(cash.custodianSummary.custodianCount) + ' custodians' });
          }
          if (counts && isNumV12153(counts.APPROVALS)) metrics.push({ key: 'approvals', label: 'Pending approvals', value: numV12153(counts.APPROVALS), sub: 'Tasks → Approvals' });
          if (counts) {
            if (Number(counts.DISCREPANCIES) > 0) alert = numV12153(counts.DISCREPANCIES) + ' fee discrepancies need review';
            else if (Number(counts.CORRECTIONS) > 0) alert = numV12153(counts.CORRECTIONS) + ' corrections are waiting for a decision';
            else if (counts.MY_TASKS_DETAIL && Number(counts.MY_TASKS_DETAIL.BLOCKED) > 0) alert = numV12153(counts.MY_TASKS_DETAIL.BLOCKED) + ' tasks are blocked';
          }
          tasksCard('APPROVALS', 'Approvals', counts && counts.APPROVALS);
          tasksCard('DISCREPANCIES', 'Discrepancies', counts && counts.DISCREPANCIES);
          tasksCard('CORRECTIONS', 'Corrections', counts && counts.CORRECTIONS);
        } else if (group === 'ACCOUNTS_AUDIT') {
          if (cash && cash.custodianSummary && isNumV12153(cash.custodianSummary.totalLiveCashInHandRs)) metrics.push({ key: 'custodian', label: 'Cash with custodians', value: inrShortV12153(cash.custodianSummary.totalLiveCashInHandRs), sub: numV12153(cash.custodianSummary.custodianCount) + ' custodians' });
          if (cash && isNumV12153(cash.topPillCashInHandRs)) metrics.push({ key: 'branchcash', label: 'Cash in branches', value: inrShortV12153(cash.topPillCashInHandRs), sub: 'Live cash ledger' });
          if (counts && isNumV12153(counts.APPROVALS)) metrics.push({ key: 'approvals', label: 'Pending approvals', value: numV12153(counts.APPROVALS), sub: 'Tasks → Approvals' });
          if (counts && Number(counts.DISCREPANCIES) > 0) alert = numV12153(counts.DISCREPANCIES) + ' fee discrepancies need review';
          tasksCard('APPROVALS', 'Approvals', counts && counts.APPROVALS);
          tasksCard('CORRECTIONS', 'Corrections', counts && counts.CORRECTIONS);
          tasksCard('DISCREPANCIES', 'Discrepancies', counts && counts.DISCREPANCIES);
        } else if (branchRole) {
          if (cash && isNumV12153(cash.topPillCashInHandRs)) metrics.push({ key: 'branchcash', label: 'Cash in hand', value: inrShortV12153(cash.topPillCashInHandRs), sub: cash.activeBranch ? String(cash.activeBranch) : 'Your branches' });
          if (d.dues && d.dues.ok && isNumV12153(d.dues.totalMatched)) metrics.push({ key: 'dues', label: 'Students with dues', value: numV12153(d.dues.totalMatched), sub: 'Your branches' });
          if (counts && isNumV12153(counts.MY_TASKS)) metrics.push({ key: 'tasks', label: 'My tasks', value: numV12153(counts.MY_TASKS), sub: 'Open' });
          if (d.retail && d.retail.ok && isNumV12153(d.retail.totalMatched)) {
            cards.push({ id: 'leads', label: 'Focus leads', count: numV12153(d.retail.totalMatched), action: { type: 'nav', tab: 'LEADS' } });
          }
          if (d.dues && d.dues.ok && isNumV12153(d.dues.totalMatched)) cards.push({ id: 'dues', label: 'Students with dues', count: numV12153(d.dues.totalMatched), action: { type: 'nav', tab: 'STUDENTS', sub: 'DEFAULTERS' } });
          tasksCard('MY_TASKS', 'My tasks', counts && counts.MY_TASKS);
        } else if (group === 'FRANCHISE_B2B') {
          if (d.fran && d.fran.ok && isNumV12153(d.fran.totalMatched)) {
            metrics.push({ key: 'franleads', label: 'Franchise leads', value: numV12153(d.fran.totalMatched), sub: 'Your pipeline' });
            cards.push({ id: 'franleads', label: 'Franchise leads', count: numV12153(d.fran.totalMatched), action: { type: 'nav', tab: 'FRANCHISE' } });
          }
          if (counts && isNumV12153(counts.MY_TASKS)) metrics.push({ key: 'tasks', label: 'My tasks', value: numV12153(counts.MY_TASKS), sub: 'Open' });
          tasksCard('MY_TASKS', 'My tasks', counts && counts.MY_TASKS);
          tasksCard('APPROVALS', 'Approvals', counts && counts.APPROVALS);
        } else {
          if (counts && isNumV12153(counts.MY_TASKS)) metrics.push({ key: 'tasks', label: 'My tasks', value: numV12153(counts.MY_TASKS), sub: 'Open' });
          if (counts && isNumV12153(counts.CORRECTIONS)) metrics.push({ key: 'corrections', label: 'Corrections', value: numV12153(counts.CORRECTIONS), sub: 'Waiting' });
          if (group === 'HR' && counts && isNumV12153(counts.ONBOARDING)) metrics.push({ key: 'onboarding', label: 'Onboarding approvals', value: numV12153(counts.ONBOARDING), sub: 'Waiting' });
          if (d.retail && d.retail.ok && isNumV12153(d.retail.totalMatched)) cards.push({ id: 'leads', label: 'Leads', count: numV12153(d.retail.totalMatched), action: { type: 'nav', tab: 'LEADS' } });
          tasksCard('MY_TASKS', 'My tasks', counts && counts.MY_TASKS);
          if (group === 'HR') tasksCard('ONBOARDING', 'Onboarding', counts && counts.ONBOARDING);
          tasksCard('CORRECTIONS', 'Corrections', counts && counts.CORRECTIONS);
        }
        var snap = { group: group, metrics: metrics.slice(0, 4), cards: cards.slice(0, 3), alert: alert, asOf: new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }) };
        snapshotCacheV12153 = snap;
        snapshotAtV12153 = Date.now();
        window.__SMYK_KANHA_SNAPSHOT_V12153 = snap;
        return snap;
      });
    }).catch(function () { return null; }).then(function (s) { snapshotInflightV12153 = null; return s; });
    return snapshotInflightV12153;
  }

  function renderKanhaSnapshotV12153(snap) {
    var host = document.getElementById('smykK2Snapshot');
    var chipsHost = document.getElementById('smykK2Chips');
    if (!host) return;
    if (!snap || !snap.metrics.length) {
      host.innerHTML = '';
      host.style.display = 'none';
      return;
    }
    host.style.display = '';
    host.innerHTML =
      '<div class="smyk12153-snap-head"><span>Your live snapshot</span><span class="smyk12153-snap-asof">as of ' + esc(snap.asOf) + ' IST</span></div>' +
      '<div class="smyk12153-snap-grid">' + snap.metrics.map(function (m) {
        return '<div class="smyk12153-snap-metric" data-snap-metric="' + esc(m.key) + '"><div class="smyk12153-snap-label">' + esc(m.label) + '</div>' +
          '<div class="smyk12153-snap-value">' + esc(m.value) + '</div><div class="smyk12153-snap-sub">' + esc(m.sub || '') + '</div></div>';
      }).join('') + '</div>' +
      (snap.alert ? '<div class="smyk12153-snap-alert" data-snap-alert="1">⚠️ ' + esc(snap.alert) + '</div>' : '');
    if (chipsHost && snap.cards.length) {
      chipsHost.classList.add('smyk12153-live-cards');
      chipsHost.innerHTML = snap.cards.map(function (c, i) {
        return '<button type="button" class="smyk12153-live-card" data-live-card="' + i + '" data-live-card-id="' + esc(c.id) + '">' +
          '<span class="smyk12153-live-count">' + esc(c.count) + '</span><span class="smyk12153-live-label">' + esc(c.label) + ' →</span></button>';
      }).join('');
      chipsHost.querySelectorAll('[data-live-card]').forEach(function (btn) {
        btn.onclick = function () {
          var c = snap.cards[Number(btn.getAttribute('data-live-card'))];
          if (!c || !c.action) return;
          runKanhaCardActionV12153(c.action, c.label);
        };
      });
    }
  }

  function runKanhaCardActionV12153(a, label) {
    if (a.type === 'ask') { askKanhaQueryV2(a.q || label, false, true); return; }
    closeDrawerV2();
    if (typeof window.navV700 !== 'function') return;
    if (a.type === 'tasks') {
      if (typeof window.setTasksHubTabV12153 === 'function') window.setTasksHubTabV12153(a.tab);
      Promise.resolve(window.navV700('TASKS')).catch(function () {}).then(function () {
        var sel = '#smyk700AppleOsStage .smyk1137-view-panel[data-v12111-active="1"] [data-tab="' + a.tab + '"]';
        var b = document.querySelector(sel);
        if (b && !b.classList.contains('active') && b.getAttribute('aria-selected') !== 'true') b.click();
      });
      return;
    }
    if (a.sub) window.navV700(a.tab, a.sub); else window.navV700(a.tab);
  }

  function refreshKanhaSnapshotV12153() {
    if (snapshotCacheV12153) renderKanhaSnapshotV12153(snapshotCacheV12153);
    if (snapshotCacheV12153 && Date.now() - snapshotAtV12153 < 60000) return;
    buildKanhaSnapshotV12153().then(function (s) { if (s && drawerOpen) renderKanhaSnapshotV12153(s); });
  }

  function renderDrawerTabContentV2() {
    var body = document.getElementById('smykK2Body');
    var foot = document.getElementById('smykK2Foot');
    if (!body) return;
    var v = getViewerInfoV2();

    if (drawerTab === 'chat') {
      if (foot) foot.style.display = 'flex';
      if (!document.getElementById('smykK2ChatLog')) {
        turnCount = 0;
        // v12.1.51: role-wise Turn-1 greeting + 3 quick chips; never a raw role tag like "(Superadmin)"
        var g0 = greetingCacheV12151;
        var greetLine = (g0 && g0.greeting) || ('Radhe Radhe, ' + v.firstName + ' Ji!');
        body.innerHTML =
          '<div id="smykK2ChatLog" style="display:flex;flex-direction:column;gap:8px;">' +
            '<div class="smyk-k2-msg is-kanha" data-k2-greeting="1">' + esc(greetLine) + '</div>' +
            '<div class="smyk12153-snap" id="smykK2Snapshot" data-k2-snapshot="1" style="display:none"></div>' +
            '<div class="smyk-k2-chips" id="smykK2Chips">' + renderKanhaChipsHtmlV12151(g0 && g0.chips) + '</div>' +
          '</div>';
        wireKanhaChipsV12151();
        refreshKanhaSnapshotV12153();
        if (!g0) {
          fetchKanhaGreetingV12151().then(function (g) {
            if (!g) return;
            var gEl = document.querySelector('#smykK2ChatLog [data-k2-greeting="1"]');
            if (gEl && g.greeting) gEl.textContent = g.greeting;
            var cEl = document.getElementById('smykK2Chips');
            if (cEl && !cEl.classList.contains('smyk12153-live-cards')) { cEl.innerHTML = renderKanhaChipsHtmlV12151(g.chips); wireKanhaChipsV12151(); }
          });
        }
      }
      return;
    }

    if (foot) foot.style.display = 'none';
    if (drawerTab === 'relax') {
      body.innerHTML =
        '<div class="s137-sec"><h4>🧘 2-Minute Prana Breathing &amp; Focus Reset</h4>' +
          '<p style="font-size:12.5px;margin:4px 0 10px;opacity:.85">Inhale gently 4s · Hold 4s · Exhale 6s — calm reset before counselor calls.</p>' +
          '<div id="smykK2RelaxClock" style="font-size:28px;font-weight:900;text-align:center;margin:10px 0">' + relaxSecLeft + 's</div>' +
          '<div style="display:flex;gap:8px;justify-content:center">' +
            '<button type="button" class="smyk-k2-btn is-active" id="smykK2RelaxStart">▶ Start / Pause</button>' +
            '<button type="button" class="smyk-k2-btn" id="smykK2FluteToggle">' + (flutePlaying ? '🔇 Stop Flute' : '🪈 Soft Bansuri') + '</button>' +
          '</div>' +
        '</div>';
      var rsBtn = document.getElementById('smykK2RelaxStart');
      if (rsBtn) {
        rsBtn.onclick = function () {
          if (relaxTimer) {
            clearInterval(relaxTimer); relaxTimer = 0; return;
          }
          relaxTimer = setInterval(function () {
            relaxSecLeft = relaxSecLeft > 1 ? relaxSecLeft - 1 : 120;
            var clk = document.getElementById('smykK2RelaxClock');
            if (clk) clk.textContent = relaxSecLeft + 's';
          }, 1000);
        };
      }
      var ftBtn = document.getElementById('smykK2FluteToggle');
      if (ftBtn) {
        ftBtn.onclick = function () {
          if (flutePlaying) {
            stopFluteAudioV2();
            ftBtn.textContent = '🪈 Soft Bansuri';
            return;
          }
          stopAllKanhaAudio({ keepMic: micOn });
          try {
            var Ctx = window.AudioContext || window.webkitAudioContext;
            if (!Ctx) return;
            fluteCtx = new Ctx();
            flutePlaying = true;
            var osc = fluteCtx.createOscillator();
            var gain = fluteCtx.createGain();
            osc.type = 'sine';
            osc.frequency.value = 392; // G4 gentle tanpura/bansuri drone
            gain.gain.value = 0.035;
            osc.connect(gain);
            gain.connect(fluteCtx.destination);
            osc.start();
            fluteNodes.push(osc, gain);
            ftBtn.textContent = '🔇 Stop Flute';
          } catch (_eFl) {}
        };
      }
      return;
    }

    if (drawerTab === 'gifts') {
      body.innerHTML = '<div data-k2-panel="gifts"><div style="font-size:12px;opacity:.8">Loading Sacred Gifts Vault...</div></div>';
      if (progressCache.data && progressCache.data.ok) {
        body.innerHTML = '<div data-k2-panel="gifts">' + buildSacredGiftsVaultHtmlV2(progressCache.data) + '</div>';
      }
      fetchProgressMeV2(true).then(function (j) {
        if (j && j.ok && drawerTab === 'gifts') body.innerHTML = '<div data-k2-panel="gifts">' + buildSacredGiftsVaultHtmlV2(j) + '</div>';
      });
      return;
    }

    if (drawerTab === 'learn') {
      var cards = getRoleLearningPackV2(v.roleUpper);
      body.innerHTML =
        '<div style="font-size:12px;font-weight:600;opacity:.78">Micro-lessons for ' + esc((greetingCacheV12151 && greetingCacheV12151.roleLabel) || 'your role') + '</div>' +
        cards.map(function (c) {
          return '<div class="s137-sec"><h4>' + esc(c.title) + '</h4><div style="font-size:12.5px;line-height:1.45">' + esc(c.body) + '</div></div>';
        }).join('') +
        '<button type="button" class="smyk-k2-btn is-active" onclick="window.open(\'/api/v12116/role-guide-pdf\',\'_blank\')">📄 Open 1-Page Role Cheat-Sheet PDF</button>';
      return;
    }

    if (drawerTab === 'error') {
      body.innerHTML =
        '<div class="s137-sec"><h4>🩺 Live Screen &amp; Fetch Diagnostics</h4>' +
          '<div class="s137-row"><span>Role / View-As</span><b>' + esc((greetingCacheV12151 && greetingCacheV12151.roleLabel) || 'Team') + (v.isViewAs ? ' · View As' : '') + '</b></div>' +
          '<div class="s137-row"><span>Viewport</span><b>' + window.innerWidth + '×' + window.innerHeight + '</b></div>' +
          (errLog.length
            ? errLog.map(function (e) { return '<div class="s137-row"><span>' + esc(e.ts) + '</span><span>' + esc(e.msg) + '</span></div>'; }).join('')
            : '<div class="s137-row"><span>Zero runtime JS errors captured 🎉</span></div>') +
        '</div>';
    }
  }

  function ensureDrawerV2() {
    var d = document.getElementById('smykKanhaDrawerV2');
    if (d) return d;
    var v = getViewerInfoV2();
    d = document.createElement('aside');
    d.id = 'smykKanhaDrawerV2';
    d.setAttribute('aria-label', 'Ask Kanha AI Companion');
    var curInitKey = CLIPS[currentClipKey] ? currentClipKey : DEFAULT_CLIP_V12153;
    var curInitUrl = CLIPS[curInitKey] || CLIPS[DEFAULT_CLIP_V12153];
    d.innerHTML =
      '<div class="smyk-k2-hero">' +
        // v12.1.40: '🦚 Ask Kanha' + role-badge ribbon removed; only the right-aligned ✕ remains
        '<div class="smyk-k2-hero-top" data-v12140-no-ribbon="1">' +
          '<span class="smyk-k2-hero-spacer" aria-hidden="true"></span>' +
          '<button type="button" class="smyk-k2-btn" id="smykK2CloseBtn" aria-label="Close Ask Kanha">✕</button>' +
        '</div>' +
        '<div id="smykK2HeroStage" data-hero-stage="1" data-clip-count="' + Object.keys(CLIPS).length + '" data-clip-key="' + esc(curInitKey) + '" data-clip-alpha="' + (ALPHA_CLIPS[curInitKey] ? '1' : '0') + '">' +
          '<video muted playsinline loop autoplay preload="auto" style="opacity:1" src="' + curInitUrl + '"></video>' +
          '<video muted playsinline loop preload="none" style="opacity:0"></video>' +
        '</div>' +
      '</div>' +
      '<div class="smyk-k2-controls">' +
        '<button type="button" class="smyk-k2-btn" data-k2-btn="mic">🎤 Talk</button>' +
        '<button type="button" class="smyk-k2-btn" data-k2-btn="voice">🔊 Voice</button>' +
        '<button type="button" class="smyk-k2-btn" data-k2-btn="guide">🎯 Guide Me</button>' +
        '<button type="button" class="smyk-k2-btn" data-k2-btn="pdf">📄 Role PDF</button>' +
        '<span class="smyk-k2-vstatus" id="smykK2VoiceStatus" role="status" aria-live="polite" hidden></span>' +
      '</div>' +
      '<div class="smyk-k2-tabs">' +
        '<button type="button" class="smyk-k2-tab is-active" data-k2-tab="chat">💬 Chat</button>' +
        '<button type="button" class="smyk-k2-tab" data-k2-tab="gifts">🏆 Gifts</button>' +
        '<button type="button" class="smyk-k2-tab" data-k2-tab="relax">🧘 Relax</button>' +
        '<button type="button" class="smyk-k2-tab" data-k2-tab="learn">📚 Learn</button>' +
      '</div>' +
      '<div class="smyk-k2-body" id="smykK2Body"></div>' +
      '<div class="smyk-k2-foot" id="smykK2Foot">' +
        '<input type="text" class="smyk-k2-input" id="smykK2Input" placeholder="Hindi, Hinglish ya English mein poochein..." />' +
        '<button type="button" class="smyk-k2-btn is-active" id="smykK2SendBtn">Send</button>' +
      '</div>';

    document.body.appendChild(d);

    d.querySelector('#smykK2CloseBtn').onclick = function () { closeDrawerV2(); };
    d.querySelector('[data-k2-btn="mic"]').onclick = function (ev) {
      var wasTalking = Boolean(micOn || talkSessionActive || liveVoiceActiveV12151);
      // v12.1.55 (Gate 174): unlock AudioContext synchronously inside the click gesture, then start Talk and speak
      // the Turn-1 "Radhe Radhe, <FirstName> Ji! Bataiye aaj kya karna hai?" ONCE — live or fallback alike.
      unlockKanhaAudioOutputV2();
      startHinglishMicV2(ev);
      if (!wasTalking) speakGreetingOnceV12151(ev);
    };
    d.querySelector('[data-k2-btn="voice"]').onclick = function (ev) {
      unlockKanhaAudioOutputV2();
      if (ttsPlaying || activeAudioEl || activeBufferSource) {
        stopAllKanhaAudio({ keepMic: micOn, keepTalk: talkSessionActive });
        voiceEnabled = false;
        updateDrawerButtonStatesV2();
        return;
      }
      voiceEnabled = !voiceEnabled;
      updateDrawerButtonStatesV2();
      if (!voiceEnabled) {
        stopAllKanhaAudio({ keepMic: micOn, keepTalk: talkSessionActive });
      } else {
        speakGreetingOnceV12151(ev);
      }
    };
    d.addEventListener('pointerdown', function (ev) {
      if (!ttsPlaying) return;
      var tgt = ev && ev.target;
      if (tgt && tgt.closest && tgt.closest('[data-k2-btn="mic"], [data-k2-btn="voice"], #smykK2CloseBtn')) return;
      stopAllKanhaAudio({ keepMic: micOn, keepTalk: talkSessionActive });
      if (talkSessionActive && drawerOpen) {
        clearTimeout(micResumeTimer);
        micResumeTimer = setTimeout(function () {
          if (talkSessionActive && drawerOpen && !ttsPlaying) armContinuousSpeechRecV2();
        }, 250);
      }
    });
    d.querySelector('[data-k2-btn="guide"]').onclick = function () {
      drawerTab = 'chat';
      renderDrawerTabContentV2();
      var guideMsg = 'Apne current tab par pending items check karein, upar Bansuri bar par hover/click karke 4-section Progress dekhein, aur Right Dock se Forms ya Helpdesk kholein.';
      appendChatMsgV2('kanha', guideMsg);
    };
    d.querySelector('[data-k2-btn="pdf"]').onclick = function () {
      window.open('/api/v12116/role-guide-pdf', '_blank', 'noopener');
    };

    d.querySelectorAll('[data-k2-tab]').forEach(function (btn) {
      btn.onclick = function () {
        drawerTab = btn.getAttribute('data-k2-tab') || 'chat';
        updateDrawerButtonStatesV2();
        renderDrawerTabContentV2();
      };
    });

    var inp = d.querySelector('#smykK2Input');
    var sendBtn = d.querySelector('#smykK2SendBtn');
    var submitInput = function (ev) {
      unlockKanhaAudioOutputV2();
      var val = inp ? inp.value.trim() : '';
      if (!val) return;
      inp.value = '';
      drawerTab = 'chat';
      updateDrawerButtonStatesV2();
      renderDrawerTabContentV2();
      var trusted = true;
      askKanhaQueryV2(val, false, trusted);
    };
    if (sendBtn) sendBtn.onclick = submitInput;
    if (inp) {
      inp.onkeydown = function (ev) {
        if (ev.key === 'Enter') { ev.preventDefault(); submitInput(ev); }
      };
    }

    renderDrawerTabContentV2();
    updateDrawerButtonStatesV2();
    return d;
  }

  function openDrawerV2(tab) {
    unlockKanhaAudioOutputV2();
    if (tab) drawerTab = tab;
    var d = ensureDrawerV2();
    var rb = document.getElementById('smykK2RoleBadge'); // v12.1.40: badge removed -> null-guarded no-op
    if (rb) rb.textContent = getViewerInfoV2().role;
    drawerOpen = true;
    d.classList.add('is-open');
    setLauncherHiddenForDrawerV12153(true);
    updateDrawerButtonStatesV2();
    renderDrawerTabContentV2();
    refreshKanhaSnapshotV12153();
  }

  // v12.1.53 (Gate 172): the bottom-right launcher is hidden while the Kanha drawer is open (CSS in
  // samyak-v12153-ui-clean.css keys off this body class; it also hides it whenever a full modal is open).
  function setLauncherHiddenForDrawerV12153(on) {
    if (!document.body) return;
    document.body.classList.toggle('smyk12153-kanha-drawer-open', Boolean(on));
    var st = document.getElementById('s137KanhaStage');
    if (st) st.setAttribute('aria-hidden', on ? 'true' : 'false');
  }

  function closeDrawerV2() {
    drawerOpen = false;
    talkSessionActive = false;
    voiceEnabled = false;
    var d = document.getElementById('smykKanhaDrawerV2');
    if (d) d.classList.remove('is-open');
    setLauncherHiddenForDrawerV12153(false);
    stopAllKanhaAudio({ keepMic: false });
  }

  function toggleDrawerV2() {
    unlockKanhaAudioOutputV2();
    if (drawerOpen) closeDrawerV2();
    else openDrawerV2();
  }

  // Click-outside (pointerdown + click fallback) & Esc close for Ask Kanha & Progress Drawers
  function handleOutsideKanhaTargetV2(target) {
    if (!drawerOpen && !talkSessionActive && !ttsPlaying && !liveVoiceActiveV12151) return;
    var d = document.getElementById('smykKanhaDrawerV2');
    var st = document.getElementById('s137KanhaStage');
    var agentBtn = target && target.closest ? target.closest('[data-v2-agent-wired="1"], [data-edge-btn="TALKING_AI_AGENT"]') : null;
    if (agentBtn) return;
    if (d && !d.contains(target) && (!st || !st.contains(target))) {
      talkSessionActive = false;
      voiceEnabled = false;
      stopAllKanhaAudio({ keepMic: false });
      if (drawerOpen) closeDrawerV2();
    }
  }

  document.addEventListener('pointerdown', function (ev) {
    if (ev && ev.target) handleOutsideKanhaTargetV2(ev.target);
  }, true);

  document.addEventListener('click', function (ev) {
    if (ev && ev.target) handleOutsideKanhaTargetV2(ev.target);
    var pd = document.getElementById('s137ProgressDrawer');
    var bar = document.getElementById('smyk1110BansuriBar');
    if (pd && !pd.contains(ev.target) && (!bar || !bar.contains(ev.target))) {
      pd.remove();
    }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') {
      // v12.1.51: Escape always silences Kanha in 0 ms (drawer open or not)
      if (ttsPlaying || talkSessionActive || liveVoiceActiveV12151 || micOn) {
        talkSessionActive = false;
        voiceEnabled = false;
        stopAllKanhaAudio({ keepMic: false });
      }
      if (drawerOpen) closeDrawerV2();
      var pd = document.getElementById('s137ProgressDrawer');
      if (pd) pd.remove();
    }
  });

  // =========================================================================
  // 7. BOOT & PUBLIC API
  // =========================================================================
  function syncAllV2() {
    syncHeaderV2();
    syncRightDockV2();
    ensureKanhaStageV2();
    renderBansuriV2(false);
  }

  window.SamyakShellV2 = {
    version: 'v12.1.40',
    syncAll: syncAllV2,
    syncHeader: syncHeaderV2,
    syncRightDock: syncRightDockV2,
    renderBansuri: renderBansuriV2,
    openProgressDrawer: openBansuriProgressDrawerV2,
    extractCourseSearchTerm: extractCourseSearchTermV2,
    applyPendingCourseFilter: applyPendingCourseFilterV2
  };

  window.SamyakKanhaV2 = {
    version: 'v12.1.51',
    greeting: fetchKanhaGreetingV12151,
    runUiActions: runUiActionsV12151,
    updateDodge: updateLauncherDodgeV12151,
    isLiveVoiceActive: function () { return liveVoiceActiveV12151; },
    wasGreeted: wasGreetedThisSessionV12151,
    clips: Object.keys(CLIPS),
    clipCount: Object.keys(CLIPS).length,
    currentClip: function () { return currentClipKey; },
    nextIdleClip: advanceIdleClipV2,
    setState: setStageMoodStateV2,
    awardGiftToast: showSacredGiftAwardToastV2,
    open: openDrawerV2,
    close: closeDrawerV2,
    toggle: toggleDrawerV2,
    ask: askKanhaQueryV2,
    unlockAudio: unlockKanhaAudioOutputV2,
    isTalkActive: function () { return talkSessionActive; },
    isVoiceEnabled: function () { return voiceEnabled; },
    speakClickOnly: speakKanhaClickOnlyV2,
    stopAllAudio: stopAllKanhaAudio,
    playClip: playStageClipV2,
    extractCourseSearchTerm: extractCourseSearchTermV2
  };

  function loadNightBuildLazyV2() {
    if (window.__SMYK_V12135_NIGHT_OS_LOADED || window.__SMYK_NIGHT_OS_LOADING_V2) return;
    var meta = document.querySelector('meta[name="samyak-lazy-module"][data-module="night-build-os"]');
    var src = meta && meta.getAttribute('content');
    if (!src || !document.head) return;
    window.__SMYK_NIGHT_OS_LOADING_V2 = true;
    var sc = document.createElement('script');
    sc.defer = true;
    sc.src = src;
    document.head.appendChild(sc);
  }

  function scheduleLazyModulesV2() {
    var ric = window.requestIdleCallback || function (fn) { return setTimeout(fn, 900); };
    ric(function () { loadNightBuildLazyV2(); });
  }

  // Run cleanly once DOM is interactive/complete (no heavy MutationObserver/polling loops)
  window.addEventListener('samyak:stage-rendered', function () {
    purgeDuplicateBansuriBarsV2();
    removeDuplicateStageClutterV2();
    syncHeaderV2();
    ensureKanhaStageV2();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      setTimeout(syncAllV2, 60);
      setTimeout(removeDuplicateStageClutterV2, 2200);
      scheduleLazyModulesV2();
    });
  } else {
    setTimeout(syncAllV2, 60);
    setTimeout(removeDuplicateStageClutterV2, 2200);
    scheduleLazyModulesV2();
  }
})(window, document);
