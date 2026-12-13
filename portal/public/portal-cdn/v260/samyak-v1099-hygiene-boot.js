/* Samyak One Portal v10.9.9 — Deep Hygiene Boot Governor
 * 1. window.__samyakFetchOnce: In-flight + 3s TTL coalescer for read-only non-financial GET /api/* calls
 *    (Strictly preserves v11.6.0 Cache-Control: no-store on all Financial, Hisab, Expense, Submitted Forms & Ledger endpoints)
 * 2. Visibility-Aware Polling Governor: Pauses background setInterval pollers when document.hidden === true
 * 3. Boot RPC Telemetry (Before vs. After) + Duplicate DOMContentLoaded & Orphaned Floating Widget Guard
 */
(function initSamyakV1099HygieneBoot() {
  if (typeof window === 'undefined' || window.__SMYK_V1099_HYGIENE_BOOT__) return;
  window.__SMYK_V1099_HYGIENE_BOOT__ = true;

  var DEFAULT_TTL_MS = 3000;
  var MAX_CACHE_ENTRIES = 80;
  var BOOT_WINDOW_MS = 12000;
  var bootStartMs = Date.now();

  // Strictly match v11.6.0 financial / mutating / auth endpoints — NEVER coalesce or cache!
  var FINANCIAL_NO_STORE_RE = /\/api\/(v1160\/ledger|v735\/(forms|submitted-forms|form-submit|admission|due|expense)|v70\/hisab|v790\/|v880\/hisab|v1046\/|v1047\/|v1052\/(payments|audit|dashboards|capture-payment)|v1057\/|v1070\/reconciliation|accounts\/|auth\/|login|session|otp)/i;
  var FINANCIAL_KEYWORD_RE = /(hisab|ledger|expense|submitted-forms|reconciliation|settlement|capture-payment|financial|fee-submit|cash-balance)/i;

  var inFlightMap = new Map();
  var ttlCacheMap = new Map();

  var rpcStats = {
    version: 'v10.9.9',
    ttlMs: DEFAULT_TTL_MS,
    bootStartedAt: bootStartMs,
    beforeTotalCalls: 0,
    afterNetworkCalls: 0,
    coalescedInFlightHits: 0,
    coalescedTtlHits: 0,
    coalescedHits: 0,
    financialBypassCount: 0,
    bootBeforeCalls: 0,
    bootAfterCalls: 0,
    bootCoalescedHits: 0,
    savedPct: 0,
    loggedSummary: false
  };
  window.__samyakBootRpcTelemetry = rpcStats;

  function recomputeSavedPct() {
    rpcStats.coalescedHits = rpcStats.coalescedInFlightHits + rpcStats.coalescedTtlHits;
    rpcStats.savedPct = rpcStats.beforeTotalCalls > 0
      ? Math.round((rpcStats.coalescedHits / rpcStats.beforeTotalCalls) * 1000) / 10
      : 0;
  }

  function isFinancialNoStoreUrl(urlStr) {
    if (!urlStr) return true;
    return FINANCIAL_NO_STORE_RE.test(urlStr) || FINANCIAL_KEYWORD_RE.test(urlStr);
  }

  function normalizeUrlStr(input) {
    if (typeof input === 'string') return input;
    if (input && typeof input.url === 'string') return input.url;
    return String(input || '');
  }

  function canCoalesceRequest(input, init) {
    var method = 'GET';
    if (init && init.method) method = String(init.method).toUpperCase();
    else if (input && typeof input === 'object' && input.method) method = String(input.method).toUpperCase();
    if (method !== 'GET') return { eligible: false, reason: 'non-get' };
    if (init && (init.bypassCoalesce || init.cache === 'no-store' || init.signal)) {
      return { eligible: false, reason: 'explicit-bypass' };
    }
    var urlStr = normalizeUrlStr(input);
    if (!urlStr || (urlStr.indexOf('/api/') === -1 && urlStr.indexOf('/portal-cdn/') === -1)) {
      return { eligible: false, reason: 'non-api' };
    }
    if (isFinancialNoStoreUrl(urlStr)) {
      rpcStats.financialBypassCount++;
      return { eligible: false, reason: 'v1160-financial-no-store' };
    }
    var hdrKey = '';
    try {
      if (init && init.headers) {
        if (typeof init.headers.get === 'function') {
          hdrKey = String(init.headers.get('authorization') || init.headers.get('x-samyak-email') || '');
        } else if (typeof init.headers === 'object') {
          hdrKey = String(init.headers.Authorization || init.headers.authorization || init.headers['x-samyak-email'] || '');
        }
      }
    } catch (_eH) {}
    return { eligible: true, key: 'GET::' + urlStr + '::' + hdrKey, urlStr: urlStr };
  }

  function pruneExpiredCache(now) {
    if (ttlCacheMap.size <= MAX_CACHE_ENTRIES) return;
    ttlCacheMap.forEach(function (entry, k) {
      if (now > entry.expiresAt) ttlCacheMap.delete(k);
    });
    if (ttlCacheMap.size > MAX_CACHE_ENTRIES) {
      var firstKey = ttlCacheMap.keys().next().value;
      if (firstKey !== undefined) ttlCacheMap.delete(firstKey);
    }
  }

  var nativeFetch = typeof window.fetch === 'function' ? window.fetch.bind(window) : null;

  /**
   * Global v10.9.9 Read-Only Non-Financial GET Coalescer (In-Flight + 3s TTL)
   * Explicitly bypasses all v11.6.0 financial / Hisab / Expense / Ledger endpoints.
   */
  window.__samyakFetchOnce = function samyakFetchOnceV1099(input, init, ttlMs) {
    if (!nativeFetch) return Promise.reject(new Error('fetch unavailable'));
    var inBoot = (Date.now() - bootStartMs) <= BOOT_WINDOW_MS;
    var check = canCoalesceRequest(input, init);
    if (!check.eligible) {
      return nativeFetch(input, init);
    }

    var effectiveTtl = (typeof ttlMs === 'number' && ttlMs >= 0) ? ttlMs : DEFAULT_TTL_MS;
    var key = check.key;
    var now = Date.now();

    rpcStats.beforeTotalCalls++;
    if (inBoot) rpcStats.bootBeforeCalls++;

    // 1. Check 3s TTL response cache
    var cached = ttlCacheMap.get(key);
    if (cached && now <= cached.expiresAt) {
      rpcStats.coalescedTtlHits++;
      if (inBoot) rpcStats.bootCoalescedHits++;
      recomputeSavedPct();
      return Promise.resolve(cached.response.clone());
    }
    if (cached) ttlCacheMap.delete(key);

    // 2. Check in-flight promise deduplication
    var inflight = inFlightMap.get(key);
    if (inflight) {
      rpcStats.coalescedInFlightHits++;
      if (inBoot) rpcStats.bootCoalescedHits++;
      recomputeSavedPct();
      return inflight.then(function (resp) { return resp.clone(); });
    }

    // 3. Fire single network fetch
    rpcStats.afterNetworkCalls++;
    if (inBoot) rpcStats.bootAfterCalls++;
    recomputeSavedPct();

    var p = nativeFetch(input, init).then(function (resp) {
      inFlightMap.delete(key);
      try {
        var cc = (resp && resp.headers && resp.headers.get) ? String(resp.headers.get('cache-control') || '') : '';
        var serverNoStore = /no-store/i.test(cc);
        if (resp && resp.ok && !serverNoStore && effectiveTtl > 0) {
          pruneExpiredCache(Date.now());
          ttlCacheMap.set(key, { response: resp.clone(), expiresAt: Date.now() + effectiveTtl });
        }
      } catch (_eC) {}
      return resp;
    }, function (err) {
      inFlightMap.delete(key);
      throw err;
    });

    inFlightMap.set(key, p);
    return p.then(function (resp) { return resp.clone(); });
  };
  window.__samyakFetchOnce.isFinancialNoStoreUrl = isFinancialNoStoreUrl;
  window.__samyakFetchOnce.clearCache = function () {
    ttlCacheMap.clear();
    inFlightMap.clear();
  };

  // Transparently wrap window.fetch so duplicate read-only non-financial boot GETs auto-coalesce
  if (nativeFetch && !window.fetch.__samyakV1099Coalesced) {
    var wrappedFetch = function samyakCoalescedFetchV1099(input, init) {
      var check = canCoalesceRequest(input, init);
      if (check.eligible) {
        return window.__samyakFetchOnce(input, init, DEFAULT_TTL_MS);
      }
      return nativeFetch(input, init);
    };
    wrappedFetch.__samyakV1099Coalesced = true;
    wrappedFetch.__nativeFetch = nativeFetch;
    window.fetch = wrappedFetch;
  }

  // ---------------------------------------------------------------------------
  // 2. Visibility-Aware Background Poller Governor (pauses when document.hidden)
  // ---------------------------------------------------------------------------
  var pollerStats = {
    version: 'v11.3.7',
    registered: 0,
    active: 0,
    skippedWhileHidden: 0,
    skippedWhileInteracting: 0,
    visibilityPaused: typeof document !== 'undefined' ? Boolean(document.hidden) : false,
    visibilityChanges: 0
  };
  window.__samyakPollerStatsV1099 = pollerStats;
  window.__samyakPauseAllPollersOnHidden = true;

  // v11.3.7: Pause non-critical background pollers while user is mid-interaction (2.5s rolling window)
  var INTERACTION_PAUSE_WINDOW_MS = 2500;
  var lastUserInteractionTs = 0;
  window.__samyakMarkUserInteractionV1137 = function () {
    lastUserInteractionTs = Date.now();
  };
  window.__samyakIsUserInteractingV1137 = function () {
    return lastUserInteractionTs > 0 && (Date.now() - lastUserInteractionTs) < INTERACTION_PAUSE_WINDOW_MS;
  };
  if (typeof document !== 'undefined' && document.addEventListener) {
    ['pointerdown', 'keydown', 'input', 'scroll', 'wheel', 'touchstart'].forEach(function (evtName) {
      document.addEventListener(evtName, window.__samyakMarkUserInteractionV1137, { passive: true, capture: true });
    });
  }

  var nativeSetInterval = typeof window.setInterval === 'function' ? window.setInterval.bind(window) : null;
  var nativeClearInterval = typeof window.clearInterval === 'function' ? window.clearInterval.bind(window) : null;
  var activePollIds = new Set();

  if (nativeSetInterval && !window.setInterval.__samyakV1099VisibilityAware) {
    var wrappedSetInterval = function samyakVisibilitySetIntervalV1099(fn, delay) {
      var args = Array.prototype.slice.call(arguments, 2);
      var ms = Number(delay) || 0;
      var runWhenHidden = Boolean(fn && fn.__samyakRunWhenHidden);
      if (typeof fn === 'function' && ms >= 500 && !runWhenHidden) {
        pollerStats.registered++;
        pollerStats.active++;
        var guarded = function () {
          if (typeof document !== 'undefined' && document.hidden === true) {
            pollerStats.skippedWhileHidden++;
            return;
          }
          if (ms >= 2000 && window.__samyakIsUserInteractingV1137()) {
            pollerStats.skippedWhileInteracting++;
            return;
          }
          return fn.apply(this, args);
        };
        var id = nativeSetInterval(guarded, ms);
        activePollIds.add(id);
        return id;
      }
      return nativeSetInterval.apply(window, arguments);
    };
    wrappedSetInterval.__samyakV1099VisibilityAware = true;
    window.setInterval = wrappedSetInterval;

    if (nativeClearInterval) {
      var wrappedClearInterval = function (id) {
        if (activePollIds.delete(id)) {
          pollerStats.active = Math.max(0, pollerStats.active - 1);
        }
        return nativeClearInterval(id);
      };
      wrappedClearInterval.__samyakV1099VisibilityAware = true;
      window.clearInterval = wrappedClearInterval;
    }
  }

  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('visibilitychange', function onSamyakVisibilityV1099() {
      pollerStats.visibilityPaused = Boolean(document.hidden);
      pollerStats.visibilityChanges++;
      if (!document.hidden && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
        try {
          window.dispatchEvent(new CustomEvent('samyak:visibility-resume', { detail: { ts: Date.now() } }));
        } catch (_eV) {}
      }
    });
  }

  // ---------------------------------------------------------------------------
  // 3. Duplicate DOMContentLoaded Dedup & Orphaned Legacy Floating Widget Cleanup
  // ---------------------------------------------------------------------------
  var hygieneStats = {
    version: 'v10.9.9',
    dclRegistered: 0,
    dclDeduped: 0,
    orphanedWidgetsRemoved: 0
  };
  window.__samyakHygieneStatsV1099 = hygieneStats;

  if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
    var nativeDocAdd = document.addEventListener.bind(document);
    var seenDclFns = new WeakSet();
    document.addEventListener = function samyakDedupDocAddV1099(type, listener, options) {
      if (type === 'DOMContentLoaded' && typeof listener === 'function') {
        if (seenDclFns.has(listener)) {
          hygieneStats.dclDeduped++;
          return;
        }
        seenDclFns.add(listener);
        hygieneStats.dclRegistered++;
      }
      return nativeDocAdd(type, listener, options);
    };
  }

  function pruneOrphanedFloatingWidgetsV1099() {
    if (typeof document === 'undefined') return;
    var deadSelectors = [
      '#smyk277ComplianceFloat',
      '#smyk39EdgeFloat',
      '.smyk-v277-floating-pill',
      '.smyk-v39-edge-launcher'
    ];
    for (var i = 0; i < deadSelectors.length; i++) {
      var nodes = document.querySelectorAll(deadSelectors[i]);
      for (var j = 0; j < nodes.length; j++) {
        if (nodes[j] && nodes[j].parentNode) {
          nodes[j].parentNode.removeChild(nodes[j]);
          hygieneStats.orphanedWidgetsRemoved++;
        }
      }
    }
    // Enforce lazy decoding + explicit dimensions on content images without dimensions
    var imgs = document.querySelectorAll('main img:not([loading])');
    for (var k = 0; k < imgs.length; k++) {
      try {
        imgs[k].setAttribute('loading', 'lazy');
        if (!imgs[k].getAttribute('decoding')) imgs[k].setAttribute('decoding', 'async');
      } catch (_eI) {}
    }
  }

  function logBootRpcScorecardV1099() {
    if (rpcStats.loggedSummary) return;
    rpcStats.loggedSummary = true;
    recomputeSavedPct();
    if (typeof console !== 'undefined' && console.info) {
      console.info(
        '[Samyak v10.9.9 Boot RPC] Before=' + rpcStats.bootBeforeCalls +
        ' -> After=' + rpcStats.bootAfterCalls +
        ' (Coalesced=' + rpcStats.bootCoalescedHits +
        ', FinancialNoStoreBypass=' + rpcStats.financialBypassCount +
        ', PollersVisibilityGuarded=' + pollerStats.registered + ')'
      );
    }
  }

  if (typeof document !== 'undefined') {
    var onReady = function () {
      pruneOrphanedFloatingWidgetsV1099();
      setTimeout(pruneOrphanedFloatingWidgetsV1099, 2500);
      setTimeout(logBootRpcScorecardV1099, 4500);
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', onReady);
    } else {
      onReady();
    }
  }
})();
