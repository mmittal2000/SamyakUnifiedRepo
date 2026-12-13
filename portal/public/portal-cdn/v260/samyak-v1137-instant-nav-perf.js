/* ============================================================================
 * SAMYAK ONE PORTAL v11.3.7 — INSTANT <80ms TAB/SUBTAB NAVIGATION,
 * MOUNTED DOM VIEW CACHE, 120s SWR (MEMORY + INDEXEDDB), ABORTCONTROLLER,
 * 50-ROW DOM PAGINATION & 80ms DEBOUNCED HOVER/FOCUS PREFETCH ENGINE
 * ============================================================================ */
(function initSamyakV1137InstantNavPerf(globalScope) {
  if (!globalScope || globalScope.SamyakInstantNavV1137) return;

  var SWR_TTL_MS = 120000; // 120s stale-while-revalidate window
  var REVALIDATE_AFTER_MS = 15000; // silent background refresh if panel >15s old
  var MAX_MOUNTED_PANELS = 14;
  var MAX_SWR_ENTRIES = 160;
  var DEFAULT_DOM_ROW_CAP = 50;
  var HOVER_DEBOUNCE_MS = 80;
  var IDB_NAME = 'samyak_v1137_swr_cache';
  var IDB_STORE = 'entries';

  // Strictly bypass all v11.6.0 financial, ledger, Hisab, Expense, auth & View-As endpoints!
  var NO_STORE_FINANCIAL_RE = /\/api\/(v1160\/ledger|v735\/(forms|submitted-forms|form-submit|admission|due|expense)|v70\/hisab|v79\/branch-cash|v790\/|v880\/hisab|v1046\/|v1047\/|v1052\/(payments|audit|dashboards|capture-payment)|v1057\/|v1070\/reconciliation|v1133\/view-as|v1150\/cmd\/dual-pnl|accounts\/|auth\/|login|session|otp)/i;
  var NO_STORE_KEYWORD_RE = /(hisab|ledger|expense|submitted-forms|reconciliation|settlement|capture-payment|financial|fee-submit|cash-balance|view-as|dual-pnl)/i;

  var swrMemory = new Map(); // scopedKey -> { ts, scopeKey, data }
  var mountedPanels = new Map(); // viewKey -> { el, scopeKey, tabId, subTabId, updatedAt, scrollTop }
  var hoverTimers = new WeakMap();
  var prefetchedKeys = new Map(); // scopedPrefetchKey -> ts
  var activeNavController = null;
  var activeNavGen = 0;
  var activeScopeKey = '';
  var activeViewKey = '';
  var idbHandlePromise = null;

  var metrics = {
    version: 'v11.3.7',
    swrTtlMs: SWR_TTL_MS,
    domRowCap: DEFAULT_DOM_ROW_CAP,
    hoverDebounceMs: HOVER_DEBOUNCE_MS,
    navSwitches: 0,
    instantPanelHits: 0,
    lastSwitchMs: 0,
    abortedNavFetches: 0,
    swrMemoryHits: 0,
    swrIdbHits: 0,
    swrBackgroundRevalidations: 0,
    prefetchHits: 0,
    tablesCappedCount: 0,
    totalRowsVirtualDeferred: 0,
    roleScopePurges: 0
  };
  globalScope.__samyakInstantNavMetricsV1137 = metrics;

  function isNoStoreUrl(urlStr) {
    if (!urlStr) return true;
    var s = String(urlStr);
    return NO_STORE_FINANCIAL_RE.test(s) || NO_STORE_KEYWORD_RE.test(s);
  }

  function getScopeKey() {
    var st = globalScope.STATE || {};
    var v = (st.bootstrap && st.bootstrap.viewer) || st.viewer || {};
    var realEm = String(st.realEmail || v.realEmail || st.email || 'anon').trim().toLowerCase();
    var effEm = String(st.previewEmail || v.email || st.email || realEm).trim().toLowerCase();
    var viewAsRole = String(st.viewAsRole || (v.isPreviewingRole ? v.role : '') || 'SELF').trim().toUpperCase();
    var branchScope = String(st.adminBranchScope || 'ALL').trim();
    var lens = String(st.lens || 'WE').trim().toUpperCase();
    return [realEm, effEm, viewAsRole, branchScope, lens].join('||');
  }

  function makeViewKey(tabId, subTabId, optScopeKey) {
    var sk = optScopeKey || getScopeKey();
    var t = String(tabId || 'HOME').toUpperCase();
    var s = String(subTabId || 'DEFAULT').toUpperCase();
    return sk + '::' + t + '::' + s;
  }

  // ---------------------------------------------------------------------------
  // 1. Lightweight IndexedDB L2 Cache (Graceful No-Op in SSR / Sandbox)
  // ---------------------------------------------------------------------------
  function openIdb() {
    if (idbHandlePromise) return idbHandlePromise;
    if (typeof indexedDB === 'undefined' || !indexedDB || typeof indexedDB.open !== 'function') {
      return Promise.resolve(null);
    }
    idbHandlePromise = new Promise(function (resolve) {
      try {
        var req = indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = function (ev) {
          var db = ev.target && ev.target.result;
          if (db && !db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE, { keyPath: 'k' });
          }
        };
        req.onsuccess = function () { resolve(req.result || null); };
        req.onerror = function () { resolve(null); };
      } catch (_eIdb) {
        resolve(null);
      }
    });
    return idbHandlePromise;
  }

  function idbPut(scopedKey, scopeKey, data) {
    openIdb().then(function (db) {
      if (!db) return;
      try {
        var tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put({ k: scopedKey, scopeKey: scopeKey, ts: Date.now(), data: data });
      } catch (_ePut) {}
    }).catch(function () {});
  }

  function idbGet(scopedKey) {
    return openIdb().then(function (db) {
      if (!db) return null;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(IDB_STORE, 'readonly');
          var req = tx.objectStore(IDB_STORE).get(scopedKey);
          req.onsuccess = function () {
            var row = req.result;
            if (!row || (Date.now() - Number(row.ts || 0)) > SWR_TTL_MS) return resolve(null);
            resolve(row);
          };
          req.onerror = function () { resolve(null); };
        } catch (_eGet) {
          resolve(null);
        }
      });
    }).catch(function () { return null; });
  }

  function idbClearAll() {
    openIdb().then(function (db) {
      if (!db) return;
      try {
        var tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).clear();
      } catch (_eClr) {}
    }).catch(function () {});
  }

  // ---------------------------------------------------------------------------
  // 2. Role / View-As Scoped 120s SWR Cache (ZERO Cross-Role Leakage)
  // ---------------------------------------------------------------------------
  function swrGetSync(urlStr, optScopeKey) {
    if (isNoStoreUrl(urlStr)) return null;
    var sk = optScopeKey || getScopeKey();
    var scopedKey = sk + '::' + String(urlStr);
    var entry = swrMemory.get(scopedKey);
    if (!entry) return null;
    if ((Date.now() - entry.ts) > SWR_TTL_MS) {
      swrMemory.delete(scopedKey);
      return null;
    }
    metrics.swrMemoryHits++;
    return {
      data: entry.data,
      ageMs: Date.now() - entry.ts,
      stale: (Date.now() - entry.ts) > REVALIDATE_AFTER_MS,
      source: 'memory'
    };
  }

  function swrGetAsync(urlStr, optScopeKey) {
    if (isNoStoreUrl(urlStr)) return Promise.resolve(null);
    var syncHit = swrGetSync(urlStr, optScopeKey);
    if (syncHit) return Promise.resolve(syncHit);
    var sk = optScopeKey || getScopeKey();
    var scopedKey = sk + '::' + String(urlStr);
    return idbGet(scopedKey).then(function (row) {
      if (!row || row.scopeKey !== sk) return null;
      swrMemory.set(scopedKey, { ts: row.ts, scopeKey: sk, data: row.data });
      metrics.swrIdbHits++;
      return {
        data: row.data,
        ageMs: Date.now() - row.ts,
        stale: (Date.now() - row.ts) > REVALIDATE_AFTER_MS,
        source: 'indexeddb'
      };
    });
  }

  function swrSet(urlStr, data, optScopeKey) {
    if (isNoStoreUrl(urlStr) || data == null) return false;
    var sk = optScopeKey || getScopeKey();
    var scopedKey = sk + '::' + String(urlStr);
    if (swrMemory.size >= MAX_SWR_ENTRIES) {
      var oldestKey = swrMemory.keys().next().value;
      if (oldestKey !== undefined) swrMemory.delete(oldestKey);
    }
    swrMemory.set(scopedKey, { ts: Date.now(), scopeKey: sk, data: data });
    idbPut(scopedKey, sk, data);
    return true;
  }

  function purgeForRoleSwitch(newScopeKey) {
    var keepScope = newScopeKey || getScopeKey();
    metrics.roleScopePurges++;
    // 1. Remove ALL mounted DOM panels belonging to other roles/scopes so ZERO DOM bleed is possible
    mountedPanels.forEach(function (entry, k) {
      if (entry.scopeKey !== keepScope) {
        try {
          if (entry.el && entry.el.parentNode) entry.el.parentNode.removeChild(entry.el);
        } catch (_eRm) {}
        mountedPanels.delete(k);
      }
    });
    // 2. Evict ALL L1 SWR memory entries from other roles/scopes
    swrMemory.forEach(function (entry, k) {
      if (entry.scopeKey !== keepScope) swrMemory.delete(k);
    });
    prefetchedKeys.clear();
    // 3. Clear IndexedDB + v10.9.9 fetch coalescer on explicit View-As / role switch
    idbClearAll();
    if (globalScope.__samyakFetchOnce && typeof globalScope.__samyakFetchOnce.clearCache === 'function') {
      try { globalScope.__samyakFetchOnce.clearCache(); } catch (_eFc) {}
    }
    activeScopeKey = keepScope;
    activeViewKey = '';
  }

  // ---------------------------------------------------------------------------
  // 3. AbortController Navigation Lifecycle + Mounted DOM View Panel Cache
  // ---------------------------------------------------------------------------
  function beginNavigation(tabId, subTabId) {
    var nowScope = getScopeKey();
    if (activeScopeKey && activeScopeKey !== nowScope) {
      purgeForRoleSwitch(nowScope);
    } else {
      activeScopeKey = nowScope;
    }

    // Abort any superseded in-flight fetches from the previous tab/subtab
    if (activeNavController) {
      try {
        activeNavController.abort('tab_switched');
        metrics.abortedNavFetches++;
      } catch (_eAb) {}
    }
    activeNavController = (typeof AbortController === 'function') ? new AbortController() : null;
    activeNavGen++;
    metrics.navSwitches++;

    // Mark interaction active so background pollers pause cleanly during tab switch
    if (typeof globalScope.__samyakMarkUserInteractionV1137 === 'function') {
      globalScope.__samyakMarkUserInteractionV1137();
    }

    var targetViewKey = makeViewKey(tabId, subTabId, nowScope);
    activeViewKey = targetViewKey;

    return {
      navGen: activeNavGen,
      scopeKey: nowScope,
      viewKey: targetViewKey,
      signal: activeNavController ? activeNavController.signal : undefined
    };
  }

  function getActiveSignal() {
    return activeNavController ? activeNavController.signal : undefined;
  }

  function getActiveNavGen() {
    return activeNavGen;
  }

  function isCurrentNav(navGen, viewKey) {
    if (navGen != null && navGen !== activeNavGen) return false;
    if (viewKey && activeViewKey && viewKey !== activeViewKey) return false;
    return true;
  }

  function getOrActivatePanel(stageEl, tabId, subTabId, opts) {
    var t0 = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    var scopeKey = getScopeKey();
    if (activeScopeKey && activeScopeKey !== scopeKey) {
      purgeForRoleSwitch(scopeKey);
    } else {
      activeScopeKey = scopeKey;
    }
    var viewKey = makeViewKey(tabId, subTabId, scopeKey);
    activeViewKey = viewKey;
    var forceFresh = Boolean(opts && opts.forceFresh);

    // v12.1.11 (Gate 129): Strictly isolate ONLY the single active .smyk1137-view-panel!
    if (stageEl && typeof stageEl.querySelectorAll === 'function') {
      var allDomPanels = stageEl.querySelectorAll('.smyk1137-view-panel');
      for (var dp = 0; dp < allDomPanels.length; dp++) {
        var pEl = allDomPanels[dp];
        if (pEl.getAttribute('data-v1137-view-key') !== viewKey) {
          if (pEl.style) pEl.style.display = 'none';
          pEl.setAttribute('aria-hidden', 'true');
          pEl.setAttribute('data-v12111-active', '0');
        }
      }
    }
    // Hide all other mounted panels (never tear down their DOM!)
    mountedPanels.forEach(function (entry, k) {
      if (entry.el) {
        if (k !== viewKey) {
          if (entry.el.style && entry.el.style.display !== 'none') {
            entry.scrollTop = (typeof globalScope.scrollY === 'number') ? globalScope.scrollY : 0;
          }
          if (entry.el.style) entry.el.style.display = 'none';
          entry.el.setAttribute('aria-hidden', 'true');
          entry.el.setAttribute('data-v12111-active', '0');
        }
      }
    });

    // Clear any stray non-panel direct nodes inside stageEl from legacy first-paint boot
    if (stageEl && stageEl.childNodes && stageEl.childNodes.length) {
      var stray = [];
      for (var i = 0; i < stageEl.childNodes.length; i++) {
        var ch = stageEl.childNodes[i];
        if (!ch || !ch.getAttribute || !ch.getAttribute('data-v1137-view-key')) {
          stray.push(ch);
        }
      }
      for (var j = 0; j < stray.length; j++) {
        try { stageEl.removeChild(stray[j]); } catch (_eSt) {}
      }
    }

    var existing = mountedPanels.get(viewKey);
    var existingHtml = (existing && existing.el && existing.el.innerHTML) ? String(existing.el.innerHTML) : '';
    var stuckOnLoading = existingHtml.indexOf('Loading unified workspace') !== -1 ||
      existingHtml.indexOf('data-v1137-loading="1"') !== -1 ||
      existingHtml.indexOf('data-v1211-empty-fallback="1"') !== -1;
    if (existing && existing.el && existing.el.parentNode === stageEl && !forceFresh && !stuckOnLoading && existingHtml.trim().length > 0) {
      existing.el.style.display = 'block';
      existing.el.removeAttribute('aria-hidden');
      existing.el.setAttribute('data-v12111-active', '1');
      var t1 = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
      metrics.instantPanelHits++;
      metrics.lastSwitchMs = Math.round((t1 - t0) * 100) / 100;
      var ageMs = Date.now() - Number(existing.updatedAt || 0);
      return {
        panel: existing.el,
        hit: true,
        viewKey: viewKey,
        scopeKey: scopeKey,
        ageMs: ageMs,
        needsBackgroundRefresh: ageMs > REVALIDATE_AFTER_MS && ageMs <= SWR_TTL_MS * 4,
        switchMs: metrics.lastSwitchMs
      };
    }

    // Create or reuse panel slot
    var panel = existing && existing.el;
    if (!panel && typeof document !== 'undefined' && document.createElement) {
      panel = document.createElement('div');
      panel.className = 'smyk1137-view-panel';
      panel.setAttribute('data-v1137-view-key', viewKey);
      panel.setAttribute('data-v1137-tab', String(tabId || 'HOME').toUpperCase());
      panel.setAttribute('data-v1137-subtab', String(subTabId || 'DEFAULT').toUpperCase());
    }
    if (panel) {
      if (panel.style) panel.style.display = 'block';
      panel.removeAttribute('aria-hidden');
      panel.setAttribute('data-v12111-active', '1');
      if (stageEl && panel.parentNode !== stageEl && typeof stageEl.appendChild === 'function') {
        stageEl.appendChild(panel);
      }
    }

    // LRU cap mounted panels so DOM memory stays lean
    if (!mountedPanels.has(viewKey) && mountedPanels.size >= MAX_MOUNTED_PANELS) {
      var oldestK = mountedPanels.keys().next().value;
      if (oldestK && oldestK !== viewKey) {
        var oldEntry = mountedPanels.get(oldestK);
        if (oldEntry && oldEntry.el && oldEntry.el.parentNode) {
          try { oldEntry.el.parentNode.removeChild(oldEntry.el); } catch (_eLru) {}
        }
        mountedPanels.delete(oldestK);
      }
    }

    mountedPanels.set(viewKey, {
      el: panel,
      scopeKey: scopeKey,
      tabId: String(tabId || 'HOME').toUpperCase(),
      subTabId: String(subTabId || 'DEFAULT').toUpperCase(),
      updatedAt: Date.now(),
      scrollTop: 0
    });

    var tEnd = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    metrics.lastSwitchMs = Math.round((tEnd - t0) * 100) / 100;

    return {
      panel: panel,
      hit: false,
      viewKey: viewKey,
      scopeKey: scopeKey,
      ageMs: 0,
      needsBackgroundRefresh: false,
      switchMs: metrics.lastSwitchMs
    };
  }

  function markPanelFresh(viewKey) {
    var entry = mountedPanels.get(viewKey);
    if (entry) entry.updatedAt = Date.now();
  }

  function invalidatePanel(tabId, subTabId) {
    var sk = getScopeKey();
    if (!tabId) {
      purgeForRoleSwitch(sk);
      return;
    }
    var prefix = sk + '::' + String(tabId).toUpperCase() + '::' + (subTabId ? String(subTabId).toUpperCase() : '');
    mountedPanels.forEach(function (entry, k) {
      if (k === prefix || k.indexOf(prefix) === 0) {
        entry.updatedAt = 0;
        if (entry.el) entry.el.innerHTML = '';
      }
    });
  }

  // ---------------------------------------------------------------------------
  // 4. 50-Row DOM Virtualization / Pagination Cap for Heavy Tables
  // ---------------------------------------------------------------------------
  function applyTableDomCapV1137(rootEl, maxRows) {
    var limit = Math.max(10, Number(maxRows) || DEFAULT_DOM_ROW_CAP);
    if (!rootEl || typeof rootEl.querySelectorAll !== 'function') return { tablesChecked: 0, tablesCapped: 0, deferredRows: 0 };
    var tables = rootEl.querySelectorAll('table');
    var tablesCapped = 0;
    var deferredRows = 0;

    for (var i = 0; i < tables.length; i++) {
      var tbl = tables[i];
      if (!tbl || tbl.getAttribute('data-v1137-no-cap') === '1') continue;
      var tbody = tbl.tBodies && tbl.tBodies[0] ? tbl.tBodies[0] : (tbl.querySelector ? tbl.querySelector('tbody') : null);
      if (!tbody) continue;

      var allRows = tbody.__v1137AllRows;
      if (!allRows) {
        var liveRows = [];
        var kids = tbody.children || tbody.childNodes || [];
        for (var r = 0; r < kids.length; r++) {
          if (kids[r] && String(kids[r].tagName || '').toUpperCase() === 'TR') {
            liveRows.push(kids[r]);
          }
        }
        if (liveRows.length <= limit) continue;
        allRows = liveRows;
        tbody.__v1137AllRows = allRows;
        tbody.__v1137Page = 0;
        tbody.__v1137PageSize = limit;
      }

      if (allRows.length <= limit) continue;
      tablesCapped++;
      deferredRows += (allRows.length - limit);
      metrics.tablesCappedCount++;
      metrics.totalRowsVirtualDeferred += (allRows.length - limit);

      renderTableSlice(tbl, tbody, 0, limit);
    }

    return { tablesChecked: tables.length, tablesCapped: tablesCapped, deferredRows: deferredRows };
  }

  function renderTableSlice(tbl, tbody, pageIdx, pageSize) {
    var allRows = tbody.__v1137AllRows || [];
    var total = allRows.length;
    var totalPages = Math.max(1, Math.ceil(total / pageSize));
    var safePage = Math.max(0, Math.min(totalPages - 1, pageIdx));
    var start = safePage * pageSize;
    var end = Math.min(total, start + pageSize);
    tbody.__v1137Page = safePage;
    tbody.__v1137PageSize = pageSize;

    // Replace tbody children with strictly <= pageSize (50) rows
    while (tbody.firstChild) {
      tbody.removeChild(tbody.firstChild);
    }
    var frag = (typeof document !== 'undefined' && document.createDocumentFragment) ? document.createDocumentFragment() : null;
    for (var idx = start; idx < end; idx++) {
      if (frag) frag.appendChild(allRows[idx]);
      else tbody.appendChild(allRows[idx]);
    }
    if (frag) tbody.appendChild(frag);
    tbl.setAttribute('data-v1137-capped', '1');
    tbl.setAttribute('data-v1137-rendered-rows', String(end - start));
    tbl.setAttribute('data-v1137-total-rows', String(total));

    // Render crisp client-side pagination bar right after the table wrapper
    var host = (tbl.parentNode && tbl.parentNode.classList && tbl.parentNode.classList.contains('tbl700-wrap'))
      ? tbl.parentNode
      : tbl;
    var pagerId = tbl.getAttribute('data-v1137-pager-id');
    if (!pagerId) {
      pagerId = 'smyk1137Pager_' + Math.random().toString(36).slice(2, 9);
      tbl.setAttribute('data-v1137-pager-id', pagerId);
    }
    var existingPager = tbl.__v1137PagerEl || ((typeof document !== 'undefined' && document.getElementById) ? document.getElementById(pagerId) : null);
    if (!existingPager && typeof document !== 'undefined' && document.createElement && host && host.parentNode) {
      existingPager = document.createElement('div');
      existingPager.id = pagerId;
      existingPager.className = 'smyk1137-pager-bar';
      if (host.nextSibling) host.parentNode.insertBefore(existingPager, host.nextSibling);
      else host.parentNode.appendChild(existingPager);
    }
    if (existingPager) tbl.__v1137PagerEl = existingPager;
    if (existingPager) {
      existingPager.innerHTML =
        '<span class="smyk1137-pager-info">⚡ Showing <strong>' + (start + 1) + '–' + end + '</strong> of <strong>' + total + '</strong> rows (Page ' + (safePage + 1) + '/' + totalPages + ' · 50-row DOM cap)</span>' +
        '<div class="smyk1137-pager-btns">' +
          '<button type="button" class="smyk1137-pg-btn" data-pg-act="prev"' + (safePage === 0 ? ' disabled' : '') + '>← Prev 50</button>' +
          '<button type="button" class="smyk1137-pg-btn primary" data-pg-act="next"' + (safePage >= totalPages - 1 ? ' disabled' : '') + '>Load Next 50 →</button>' +
        '</div>';
      existingPager.onclick = function (ev) {
        var btn = ev && ev.target && ev.target.closest ? ev.target.closest('[data-pg-act]') : null;
        if (!btn || btn.disabled) return;
        var act = btn.getAttribute('data-pg-act');
        if (act === 'prev') renderTableSlice(tbl, tbody, safePage - 1, pageSize);
        else if (act === 'next') renderTableSlice(tbl, tbody, safePage + 1, pageSize);
      };
    }
  }
  globalScope.applyTableDomCapV1137 = applyTableDomCapV1137;

  // ---------------------------------------------------------------------------
  // 5. Hover / Focus Intent Prefetch (Debounced 80ms) on Top-Nav & Subtab Pills
  // ---------------------------------------------------------------------------
  var TAB_PREFETCH_ENDPOINTS = {
    LEADS: ['/api/v70/leads?page=1&pageSize=50'],
    STUDENTS: ['/api/v70/students?page=1&pageSize=50'],
    FRANCHISE: ['/api/v780/franchise/hub'],
    HIRING: ['/api/v70/hiring'],
    OPERATIONS: ['/api/v70/operations'],
    DM: ['/api/v70/dm'],
    ADMIN: ['/api/v76/admin/users?status=ACTIVE']
  };

  function buildScopedApiUrl(path) {
    var st = globalScope.STATE || {};
    var effectiveEm = st.previewEmail || st.realEmail || st.email || '';
    var realEm = st.realEmail || st.email || effectiveEm;
    if (!effectiveEm) return '';
    var sep = path.indexOf('?') !== -1 ? '&' : '?';
    return path + sep +
      'email=' + encodeURIComponent(effectiveEm) +
      '&realEmail=' + encodeURIComponent(realEm) +
      '&viewAsRole=' + encodeURIComponent(st.viewAsRole || '') +
      '&lens=' + encodeURIComponent(st.lens || 'WE') +
      '&branchScope=' + encodeURIComponent(st.adminBranchScope || 'ALL');
  }

  function prefetchTabIntent(tabId, subTabId) {
    var t = String(tabId || '').toUpperCase();
    if (!t || t === 'MENU') return;
    var sk = getScopeKey();
    var pKey = sk + '::' + t + '::' + String(subTabId || '');
    var lastTs = prefetchedKeys.get(pKey) || 0;
    if ((Date.now() - lastTs) < 25000) return;
    prefetchedKeys.set(pKey, Date.now());
    metrics.prefetchHits++;

    // Warm lazy bundle chunks if present
    if (typeof globalScope.ensureSamyakTabBundlesV1064 === 'function') {
      try { globalScope.ensureSamyakTabBundlesV1064(t, subTabId); } catch (_eLb) {}
    }

    // Warm primary read-only non-financial endpoint into 120s SWR cache
    var eps = TAB_PREFETCH_ENDPOINTS[t] || [];
    for (var i = 0; i < eps.length; i++) {
      var fullUrl = buildScopedApiUrl(eps[i]);
      if (!fullUrl || isNoStoreUrl(fullUrl) || swrGetSync(fullUrl, sk)) continue;
      (function (u, captureScope) {
        if (typeof globalScope.fetch !== 'function') return;
        globalScope.fetch(u, { priority: 'low' }).then(function (r) {
          if (!r || !r.ok) return null;
          return r.json();
        }).then(function (j) {
          if (j && getScopeKey() === captureScope) {
            swrSet(u, j, captureScope);
          }
        }).catch(function () {});
      })(fullUrl, sk);
    }
  }

  function bindHoverPrefetchListeners() {
    if (typeof document === 'undefined' || !document.addEventListener || document.__smykV1137HoverBound) return;
    document.__smykV1137HoverBound = true;

    function schedulePrefetch(ev) {
      var target = ev && ev.target && ev.target.closest
        ? ev.target.closest('#smyk700TopNavBar [data-tab], .smyk700-subtab-btn, [data-subtab]')
        : null;
      if (!target) return;
      var tabId = target.getAttribute('data-tab') || (globalScope.STATE && globalScope.STATE.activeTab) || '';
      var subTabId = target.getAttribute('data-subtab') || '';
      if (!tabId || tabId === 'MENU') return;
      var existingTimer = hoverTimers.get(target);
      if (existingTimer) clearTimeout(existingTimer);
      var timer = setTimeout(function () {
        hoverTimers.delete(target);
        prefetchTabIntent(tabId, subTabId);
      }, HOVER_DEBOUNCE_MS);
      hoverTimers.set(target, timer);
    }

    function cancelPrefetch(ev) {
      var target = ev && ev.target && ev.target.closest
        ? ev.target.closest('#smyk700TopNavBar [data-tab], .smyk700-subtab-btn, [data-subtab]')
        : null;
      if (!target) return;
      var tmr = hoverTimers.get(target);
      if (tmr) {
        clearTimeout(tmr);
        hoverTimers.delete(target);
      }
    }

    document.addEventListener('mouseenter', schedulePrefetch, true);
    document.addEventListener('focusin', schedulePrefetch, true);
    document.addEventListener('mouseleave', cancelPrefetch, true);
    document.addEventListener('focusout', cancelPrefetch, true);

    // Auto-purge view cache & SWR whenever CMD switches or exits View As!
    if (typeof globalScope.addEventListener === 'function') {
      globalScope.addEventListener('samyak:view-as-changed', function () {
        purgeForRoleSwitch(getScopeKey());
      });
      globalScope.addEventListener('samyak:stage-rendered', function () {
        var stg = document.getElementById('smyk700AppleOsStage');
        if (stg) applyTableDomCapV1137(stg, DEFAULT_DOM_ROW_CAP);
      });
    }
  }

  bindHoverPrefetchListeners();

  globalScope.SamyakInstantNavV1137 = {
    version: 'v11.3.7',
    SWR_TTL_MS: SWR_TTL_MS,
    DEFAULT_DOM_ROW_CAP: DEFAULT_DOM_ROW_CAP,
    HOVER_DEBOUNCE_MS: HOVER_DEBOUNCE_MS,
    isNoStoreUrl: isNoStoreUrl,
    getScopeKey: getScopeKey,
    makeViewKey: makeViewKey,
    swrGetSync: swrGetSync,
    swrGetAsync: swrGetAsync,
    swrSet: swrSet,
    purgeForRoleSwitch: purgeForRoleSwitch,
    beginNavigation: beginNavigation,
    getActiveSignal: getActiveSignal,
    getActiveNavGen: getActiveNavGen,
    isCurrentNav: isCurrentNav,
    getOrActivatePanel: getOrActivatePanel,
    markPanelFresh: markPanelFresh,
    invalidatePanel: invalidatePanel,
    applyTableDomCap: applyTableDomCapV1137,
    prefetchTabIntent: prefetchTabIntent,
    getMetrics: function () { return Object.assign({}, metrics, { mountedPanelsCount: mountedPanels.size, swrMemoryCount: swrMemory.size }); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
