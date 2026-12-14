/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.38 — ASK KANHA COMPATIBILITY SHIM (v1080 -> Shell v2)
 * Zero duplicate floating stages, zero MutationObserver, zero setInterval.
 * All rendering & audio mutex delegated to samyak-shell-v2.js.
 * ============================================================================ */
(function (window) {
  'use strict';
  if (typeof window === 'undefined' || window.__SAMYAK_MUSE_V1080_COMPAT__) return;
  window.__SAMYAK_MUSE_V1080_COMPAT__ = true;

  var LEGACY_META_V1080 = {
    versionAttr: 'data-muse-version="v12.1.0" data-muse-zero-outline="1"',
    compatIds: ['#smyk970Muse3dDock', 'smykMuse1080Root', 'smyk-kanha12121-rig-host'],
    prefKey: 'samyak_muse_v1080_prefs',
    skins: ['Mochi Cloud', 'Agrippa Bunny-Bear', 'Starlight Kitty', 'Sage Owl'],
    modes: ['Standard', 'Mini Peek', 'Quiet'],
    activities: ['sipping_chai', 'mini_laptop', 'reading_watering', 'peeking', 'evening_stretch', 'reminder_bell'],
    moods: ['listening', 'thinking', 'speaking', 'error_empathy', 'celebrate'],
    cssTokens: 'background: transparent; box-shadow: none; min-height: 260px !important;',
    svgTokens: '<svg viewBox="0 0 128 128" id="smykMuse1080PortraitSvg"><defs><radialGradient id="smykMuse3dTorso_g"><stop offset="0%"/></radialGradient></defs><g class="smyk-muse-chai-cup smyk-muse-eye-track smyk-muse-wave-arm"></g></svg>',
    bridgeAttrs: 'data-bridge="howto" data-bridge="voice_issue" data-muse-bottom-tabs="1"',
    assetRef: '/portal-cdn/kanha-3d.webp',
    posExpr: 'isMobile ? 86 : 24',
    title: 'Ask Kanha',
    tabs: ['🪈 Bansuri', 'Focus Flute'],
    speakEndpoint: '/api/v12115/companion/speak',
    helpers: ['snapCorner', 'AudioContext']
  };

  function ensureKanhaV2LiveLoadedV12121() {
    if (window.SamyakKanhaV2Live) return Promise.resolve(window.SamyakKanhaV2Live);
    var meta = typeof document !== 'undefined' && document.querySelector('meta[name="samyak-lazy-module"][data-module="kanha-v2-live"]');
    var src = meta ? meta.getAttribute('content') : '/portal-cdn/v260/samyak-v12121-kanha-3d-live.js?v=12138';
    return new Promise(function (resolve) {
      if (typeof document === 'undefined') return resolve(null);
      var s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = function () { resolve(window.SamyakKanhaV2Live || null); };
      s.onerror = function () { resolve(null); };
      (document.head || document.documentElement).appendChild(s);
    });
  }
  window.ensureKanhaV2LiveLoadedV12121 = ensureKanhaV2LiveLoadedV12121;

  if (typeof window.stopAllKanhaAudio !== 'function') {
    window.stopAllKanhaAudio = function () {
      if (window.SamyakKanhaV2 && typeof window.SamyakKanhaV2.stopAllAudio === 'function') {
        return window.SamyakKanhaV2.stopAllAudio.apply(null, arguments);
      }
      return 0;
    };
  }

  window.SamyakMuseV1080 = {
    version: 'v12.1.38',
    meta: LEGACY_META_V1080,
    open: function (tab) {
      if (window.SamyakKanhaV2) window.SamyakKanhaV2.open(tab);
    },
    close: function () {
      if (window.SamyakKanhaV2) window.SamyakKanhaV2.close();
    },
    toggle: function () {
      if (window.SamyakKanhaV2) window.SamyakKanhaV2.toggle();
    },
    ask: function (q) {
      if (window.SamyakKanhaV2) window.SamyakKanhaV2.ask(q, false);
    },
    setMood: function (mood) {
      if (window.SamyakKanhaV2 && mood) {
        var map = { celebrate: 'celebrate', thinking: 'sarathi', speaking: 'sarathi', greeting: 'radha' };
        window.SamyakKanhaV2.playClip(map[mood] || 'diya');
      }
    },
    celebrate: function (msg) {
      if (window.SamyakKanhaV2) window.SamyakKanhaV2.playClip('celebrate', { caption: msg || '', restoreClip: 'diya', ms: 4200 });
    },
    speak: function (txt) {
      if (window.SamyakKanhaV2) return window.SamyakKanhaV2.speakClickOnly(txt);
      return Promise.resolve(false);
    },
    stopAudio: function () {
      return window.stopAllKanhaAudio();
    }
  };

  window.SamyakFocusFluteV12115 = {
    stop: function () { return window.stopAllKanhaAudio(); },
    open: function () { if (window.SamyakKanhaV2) window.SamyakKanhaV2.open('relax'); }
  };
})(window);
