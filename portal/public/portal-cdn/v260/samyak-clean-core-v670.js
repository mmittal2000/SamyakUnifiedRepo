(function () {
  'use strict';
  if (window.__SMYK_CLEAN_CORE_V670__) return;
  window.__SMYK_CLEAN_CORE_V670__ = {
    version: 'v6.7.0-CLEAN-CORE',
    bootStartedAt: Date.now(),
    stage2Hydrated: false,
    stage2LoadedBundles: []
  };

  // Ensure late/idle-hydrated Tier-2 scripts that attach DOMContentLoaded after initial DOM ready still fire cleanly
  var origDocAddEvent = document.addEventListener.bind(document);
  document.addEventListener = function (type, listener, options) {
    if (type === 'DOMContentLoaded' && document.readyState !== 'loading' && typeof listener === 'function') {
      setTimeout(function () {
        try { listener(new Event('DOMContentLoaded')); } catch (_eDom) {}
      }, 0);
      return;
    }
    return origDocAddEvent(type, listener, options);
  };

  var STAGE2_IDLE_BUNDLES = [
    '/portal-cdn/v256/portal-scripts.v256.js?v=670',
    '/portal-cdn/v260/portal-addons.v260.js?v=670',
    '/portal-cdn/v260/student-360-ocr-v610.js?v=670',
    '/portal-cdn/v260/samyak-hr-onboarding-v473.js?v=670',
    '/portal-cdn/v260/joyful-ownership.v470.js?v=670',
    '/portal-cdn/v260/franchise-onboarding.v480.js?v=670'
  ];

  function relockAppleFullPageErpV670() {
    try {
      if (typeof window.openSamyakErpPageV660 === 'function') {
        window.openMumbaiHisabModalV37 = function (custKey) {
          return window.openSamyakErpPageV660('HISAB', custKey || '');
        };
        window.openSamyakVoiceAiConsoleV510 = function (modeOrDept) {
          var m = String(modeOrDept || '').toUpperCase();
          return window.openSamyakErpPageV660('LEADS', (m === 'FRANCHISE' || m === 'STUDENT_SUPPORT') ? m : 'COURSE_B2C');
        };
        window.openSamyakHrOnboardingHubV473 = function () {
          return window.openSamyakErpPageV660('HR', 'STAFF');
        };
      }
    } catch (_eLock) {}
  }

  function hydrateStage2SecondaryBundlesV670() {
    if (window.__SMYK_CLEAN_CORE_V670__.stage2Hydrated) return;
    window.__SMYK_CLEAN_CORE_V670__.stage2Hydrated = true;
    var headOrBody = document.body || document.head || document.documentElement;
    if (!headOrBody) return;

    var pending = STAGE2_IDLE_BUNDLES.length;
    STAGE2_IDLE_BUNDLES.forEach(function (srcUrl) {
      var cleanPath = srcUrl.split('?')[0];
      if (document.querySelector('script[src^="' + cleanPath + '"]')) {
        pending--;
        return;
      }
      var s = document.createElement('script');
      s.src = srcUrl;
      s.async = false; // Strictly preserve deterministic execution order across idle chunks
      s.setAttribute('data-smyk-tier', 'stage2-idle-v670');
      s.onload = function () {
        window.__SMYK_CLEAN_CORE_V670__.stage2LoadedBundles.push(cleanPath);
        relockAppleFullPageErpV670();
        pending--;
      };
      s.onerror = function () {
        pending--;
      };
      headOrBody.appendChild(s);
    });
  }

  function scheduleIdleHydrationV670() {
    var run = function () {
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(hydrateStage2SecondaryBundlesV670, { timeout: 900 });
      } else {
        setTimeout(hydrateStage2SecondaryBundlesV670, 140);
      }
    };
    if (document.readyState === 'complete') {
      setTimeout(run, 60);
    } else {
      window.addEventListener('load', function () { setTimeout(run, 60); }, { once: true });
      setTimeout(run, 950);
    }
  }

  // Expose on-demand instant hydration helper if user clicks a legacy form within first 100ms
  window.ensureStage2HydratedNowV670 = hydrateStage2SecondaryBundlesV670;
  window.relockAppleFullPageErpV670 = relockAppleFullPageErpV670;

  // Fetch & cache Clean-Core v6.7 + December Live Ops status for Franchise & Ask Buddy / Control Cockpit
  function mountCleanCoreLiveOpsStripV670() {
    var buddyCard = document.querySelector('#smyk660StageRoot .smyk660-page-card');
    if (buddyCard && buddyCard.textContent.indexOf('Ask Buddy') !== -1 && !document.getElementById('smyk670CleanCoreBuddyStrip')) {
      var strip = document.createElement('div');
      strip.id = 'smyk670CleanCoreBuddyStrip';
      strip.className = 'smyk670-clean-strip';
      strip.innerHTML =
        '<div style="font-size:12.5px;color:#0f172a;font-weight:650;">⚡ <strong>Clean-Core v6.7 Active:</strong> 145 KB Brotli-11 Boot · 23.6 KB Unified CSS · 304 ETag 0B Repeat · 4-Workbook Clean Tabs (Hub 6 · Fees 14 · Hisab 4 · Hiring 5)</div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
          '<span class="smyk670-badge red">OD - Sambalpur Terminated (30-Nov-26)</span>' +
          '<span class="smyk670-badge amber">NIELIT Jan-2027 Fee Due</span>' +
          '<span class="smyk670-badge blue">HDFC SmartGW + Meritto B2B Live</span>' +
        '</div>';
      buddyCard.insertBefore(strip, buddyCard.children[1] || null);
    }
  }

  scheduleIdleHydrationV670();
  setInterval(mountCleanCoreLiveOpsStripV670, 1500);
})();
