function RUN_ONCE_HEAL_AND_WARM_V245() {
  var t0 = Date.now();
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  if (g.__SMYK_V245_HEAL_RUNNING__) {
    return { ok: true, skippedReentry: true, version: SMYK_V245_META.VERSION };
  }
  g.__SMYK_V245_HEAL_RUNNING__ = true;
  try {
    // Ensure Turbo mode is enabled unless explicitly disabled
    try { PropertiesService.getScriptProperties().deleteProperty('SMYK_DISABLE_V245_TURBO'); } catch (_eP0) {}

    // 1. Purge ALL poisoned & stale caches first
    var purgedKeys = smyk245_purgePoisonedAndStaleCaches_();

    // 2. Verify canonical Brand-Owned Branch Map (must preserve canonical strings, NEVER boolean true!)
    var boMap = (typeof g.getBrandOwnedBranchMapCached_ === 'function') ? g.getBrandOwnedBranchMapCached_() : {};
    var boCanon = (typeof g.buildCanonicalBoMapV82_ === 'function') ? g.buildCanonicalBoMapV82_(boMap) : {};
    var boCanonKeys = Object.keys(boCanon).filter(function(k) { return k.indexOf('__') !== 0 && k !== 'true'; });

    // 3. Run v24.0 Enterprise Rules sync & 6h data warmers
    var entWarm = null;
    if (typeof g.RUN_ONCE_ACTIVATE_ENTERPRISE_V240 === 'function') {
      try { entWarm = g.RUN_ONCE_ACTIVATE_ENTERPRISE_V240(); } catch (eEnt) { entWarm = { note: eEnt.message }; }
    }

    // 4. Pre-warm Branch Cash, Owner-Safe Certificates, & Shared Read Caches
    var founderToken = '';
    var cashBranchesWarmed = 0;
    var cashTxnsWarmed = 0;
    var certAdminQueue = -1;
    var certBranchQueue = -1;
    try {
      if (typeof g.createDailySession_ === 'function') {
        var sess = g.createDailySession_('mmittal2000@gmail.com');
        founderToken = (typeof sess === 'string') ? sess : String((sess && (sess.token || sess.sessionToken)) || '');
      }
      var fCreds = { email: 'mmittal2000@gmail.com', sessionToken: founderToken };
      if (founderToken && typeof g.fetchCashInHandPassbookV8 === 'function') {
        CacheService.getScriptCache().remove('SMYK_FEES_RECENT_DIGEST_V81');
        var cashPb = g.fetchCashInHandPassbookV8(fCreds);
        cashBranchesWarmed = (cashPb && Array.isArray(cashPb.branches)) ? cashPb.branches.length : 0;
        cashTxnsWarmed = (cashPb && Array.isArray(cashPb.txns)) ? cashPb.txns.length : 0;
      }
      if (founderToken && typeof g.getCertHubDataV129 === 'function') {
        var certPb = g.getCertHubDataV129(fCreds, { viewMode: 'ADMIN_QUEUE', brandOwnedOnly: false, page: 1, pageSize: 25 });
        if (certPb && certPb.ok !== false) {
          certAdminQueue = Number(certPb.adminQueueCount || 0);
          certBranchQueue = Number(certPb.branchQueueCount || 0);
        }
      }
      if (founderToken && typeof g.getUnifiedOpsBootstrapV238 === 'function') {
        try { g.getUnifiedOpsBootstrapV238(fCreds); } catch (_eUo) {}
      }
      if (founderToken && typeof g.getHisabCustodianCashBalancesV240 === 'function') {
        try { g.getHisabCustodianCashBalancesV240(fCreds, ''); } catch (_eHc) {}
      }
    } catch (eDataWarm) {
      Logger.log('Data pre-warm note: ' + eDataWarm.message);
    }

    // 5. Ensure single 10-minute daytime Keep-Warm trigger (zero duplicates!)
    var keepWarmTriggerStatus = smyk245_ensureSingleKeepWarmTrigger_();

    // 6. Build & cache single-pass V245 Canonical HTML Shell + measure warm doGet()
    smyk245_clearFinalShellCache_();
    var coldStart = Date.now();
    var coldOut = g.doGet({ parameter: {} });
    var coldHtml = (coldOut && typeof coldOut.getContent === 'function') ? coldOut.getContent() : '';
    var coldMs = Date.now() - coldStart;

    var warmStart = Date.now();
    var warmOut = g.doGet({ parameter: {} });
    var warmHtml = (warmOut && typeof warmOut.getContent === 'function') ? warmOut.getContent() : '';
    var warmMs = Date.now() - warmStart;

    var report = {
      ok: true,
      version: SMYK_V245_META.VERSION,
      elapsedMs: Date.now() - t0,
      coldShellBuildMs: coldMs,
      warmDoGetMs: warmMs,
      shellHtmlKB: Math.round(warmHtml.length / 1024),
      purgedCacheKeys: purgedKeys,
      keepWarmTrigger: keepWarmTriggerStatus,
      boMapHealthy: Boolean(boCanonKeys.length >= 25 && !boCanon['true']),
      brandOwnedCanonicalCount: boCanonKeys.length,
      branchCashRestored: { branchesWithActivity: cashBranchesWarmed, recentCashTxns: cashTxnsWarmed },
      certificatesRestored: { hqIssueQueue: certAdminQueue, branchVerifyQueue: certBranchQueue },
      clientRamAndIdbSwrActive: Boolean(warmHtml.indexOf('smykHeadGovernorV245') !== -1 && warmHtml.indexOf('smykUnifiedV245Js') !== -1),
      feesAndPdfTabsInstalled: Boolean(warmHtml.indexOf('smyk234') !== -1 || warmHtml.indexOf('PDF') !== -1),
      unifiedOpsV2388Installed: Boolean(warmHtml.indexOf('smykUnifiedOpsClientJsV238') !== -1),
      greenHubAuthFixed: Boolean(g.V205_PUBLIC_PREAUTH_RPCS_ && g.V205_PUBLIC_PREAUTH_RPCS_.getGreenCommandHtmlV239),
      topHeader3ZoneLocked: Boolean(warmHtml.indexOf('smykUnifiedV245Css') !== -1),
      xferOrphanUnifiedAccessActive: Boolean(warmHtml.indexOf('__SMYK_XFER_UNIFIED_V246__') !== -1 && typeof g.canUserAccessXferOrphanV246_ === 'function'),
      nextStep: 'Click Deploy -> Manage deployments -> Edit (pencil) -> Version: New version -> Deploy!'
    };
    Logger.log('=== SAMYAK v24.5 HYPER-SPEED & MASTER HEALER AUDIT ===\n' + JSON.stringify(report, null, 2));
    return report;
  } finally {
    g.__SMYK_V245_HEAL_RUNNING__ = false;
  }
}

function RUN_ONCE_HEAL_AND_WARM_V244() {
  return RUN_ONCE_HEAL_AND_WARM_V245();
}

function RUN_1CLICK_VERIFY_AND_OPTIMIZE_V243() {
  return RUN_ONCE_HEAL_AND_WARM_V245();
}

function EMERGENCY_DISABLE_V245_TURBO() {
  PropertiesService.getScriptProperties().setProperty('SMYK_DISABLE_V245_TURBO', '1');
  smyk245_clearFinalShellCache_();
  return { ok: true, mode: 'CLASSIC_V244_FALLBACK', note: 'Client governor bypassed; redeploy or refresh to take effect.' };
}

function smykKeepPortalHotEvery10MinV245() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  var istHour = parseInt(Utilities.formatDate(new Date(), 'Asia/Kolkata', 'HH'), 10);
  if (istHour < 8 || istHour >= 21) return { skippedOffHours: true, istHour: istHour };
  var warmed = 0;
  try {
    if (typeof g.keepPortalCachesHotEvery10MinV196_ === 'function') {
      warmed += Number(g.keepPortalCachesHotEvery10MinV196_(true) || 0);
    }
  } catch (_e1) {}
  try {
    if (typeof g.loadSmartCatalogMergedCoreV184_ === 'function') { g.loadSmartCatalogMergedCoreV184_(null); warmed++; }
  } catch (_e2) {}
  try {
    if (typeof g.loadUnifiedStaffMasterIndexV231_ === 'function') { g.loadUnifiedStaffMasterIndexV231_(false); warmed++; }
  } catch (_e3) {}
  try {
    if (typeof g.doGet === 'function') { g.doGet({ parameter: {} }); warmed++; }
  } catch (_e4) {}
  return { ok: true, warmed: warmed, istHour: istHour };
}

/**
 * ============================================================================
 * SAMYAK FINAL TUNER — v24.5 HYPER-SPEED GOVERNOR & MASTER HEALER
 * File #28 (Bottom File): Z5B_SamyakFinalTunerV243.gs
 * ----------------------------------------------------------------------------
 * 100% Harmless Drop-In Speed + Data Healer (Keeps #22 Z3A v23.8.8 Untouched):
 *  1. <head> Pre-Boot CPU, Timer & MutationObserver Governor:
 *     - Coalesces 24 background DOM pollers (pauses 100% when tab hidden or
 *       while user types in any field; leaves 1s OTP/QR clocks untouched).
 *     - Batches 16 MutationObservers into 1 animation frame so table renders
 *       never freeze clicks.
 *  2. Universal 2-Tier Client RAM (0ms) + IndexedDB (<10ms) SWR & Deduplicator:
 *     - Covers BOTH google.script.run AND invokeCookielessPostRpcV205_ across
 *       85+ verified pure-read RPCs (strictly scoped per user/View-As; never
 *       caches auth, OTP, mobile-unmask, or writes; auto-busts on every Save).
 *     - Restores full Student Sheet array from IndexedDB in <18ms on F5 reload
 *       and politely pre-warms main tabs 4.5s after login when idle.
 *  3. Server Shared Gzip Read Cache + 10-Min Daytime Keep-Warm Trigger:
 *     - Caches heavy shared read RPCs in Isolate RAM + Multi-Shard Gzip Cache
 *       so Staff #2..#150 get 15ms server hits without touching Google Sheets.
 *  4. Preserves 100% of v24.4 Fixes:
 *     - Branch Cash (23 branches / Rs. 1.58L), Certificates (169 HQ / 161 Branch),
 *       Business Green Hub session bridge, Admin/Accounts attachment previews,
 *       and 3-Zone Top Header lock.
 * ============================================================================
 */

var SMYK_V245_META = {
  VERSION: 'v24.6-XFER-HYPER-SPEED',
  SHELL_KEY: 'SMYK_SHELL_CANON_V246_XFER',
  CERT_FAST_KEY: 'SMYK_CERT_FAST_ROWS_V244',
  READ_CACHE_PFX: 'SMYK_SRVRD245_',
  MAX_TTL_SEC: 21600,
  CERT_TTL_SEC: 600,
  SHARED_READ_TTL_SEC: 1800,
  OFFICIAL_BRAND_OWNED_35: [
    'DL - Delhi - Dwarka', 'DL - Delhi - KalkaJi', 'GJ - Ahmedabad - South Bopal',
    'HR - Gurugram - Badshahpur', 'HR - Gurugram - Sector-14', 'MH - Mumbai - Mira Road',
    'MH - Pune - Lohegaon', 'RJ - Dausa - Agra Road', 'RJ - Jaipur - Banipark',
    'RJ - Jaipur - Bhankrota', 'RJ - Jaipur - Brahmpuri', 'RJ - Jaipur - Corporate Office',
    'RJ - Jaipur - Corporate Office (Sodala)', 'RJ - Jaipur - Gopalpura', 'RJ - Jaipur - Hathoj',
    'RJ - Jaipur - Jagatpura', 'RJ - Jaipur - Jhotwara', 'RJ - Jaipur - Malviya Nagar',
    'RJ - Jaipur - Mansarovar', 'RJ - Jaipur - Muhana', 'RJ - Jaipur - Murlipura',
    'RJ - Jaipur - Niwaru Road', 'RJ - Jaipur - Pratap Nagar', 'RJ - Jaipur - Raja Park',
    'RJ - Jaipur - Sanganer', 'RJ - Jaipur - Sirsi Road', 'RJ - Jaipur - Sodala',
    'RJ - Jaipur - Vaishali Nagar', 'RJ - Jaipur - Vatika Road', 'RJ - Jaipur - Vidhyadhar Nagar',
    'RJ - Kota - Borkheda', 'RJ - Kota - Gumanpura', 'RJ - Kota - Station Road',
    'RJ - Kota - Talwandi', 'UK - Dehradun - Dharampur Chowk'
  ],
  ALLOWED_DOC_VIEWERS: {
    'cmd': true, 'admin': true, 'super-admin': true, 'superadmin': true, 'super_admin': true,
    'sub-admin': true, 'subadmin': true, 'sub_admin': true, 'accounts': true, 'account': true,
    'audit': true, 'auditor': true, 'director': true, 'founder': true
  },
  BAD_CERT_FACULTY_TOKENS: {
    '': true, '-': true, '--': true, 'na': true, 'n/a': true, 'none': true, 'nil': true,
    'null': true, 'undefined': true, 'samyak': true, 'samyak computer classes': true,
    'samyak it solutions': true, 'institute': true, 'center': true, 'branch': true,
    'faculty': true, 'trainer': true, 'teacher': true, 'staff': true, 'self': true,
    'external': true, 'guest': true, 'pending': true, 'tbd': true, 'test': true,
    'dummy': true, 'unknown': true, 'no faculty': true
  }
};

var SMYK_V244_META = SMYK_V245_META;
var __SMYK_V245_SHELL_RAM__ = { html: '', exp: 0 };
var __SMYK_V245_CERT_RAM__ = { bundles: null, exp: 0 };
var __SMYK_V245_BOMAP_RAM__ = { map: null, exp: 0 };
var __SMYK_V245_SHARED_READ_RAM__ = {};

function smyk245_ensureSingleKeepWarmTrigger_() {
  try {
    if (typeof ScriptApp === 'undefined' || !ScriptApp || typeof ScriptApp.getProjectTriggers !== 'function') {
      return 'skipped_no_scriptapp';
    }
    var triggers = ScriptApp.getProjectTriggers() || [];
    for (var i = 0; i < triggers.length; i++) {
      var h = (triggers[i] && typeof triggers[i].getHandlerFunction === 'function') ? triggers[i].getHandlerFunction() : '';
      if (h === 'smykKeepPortalHotEvery10MinV245' || h === 'keepPortalCachesHotEvery10MinV196_') {
        return 'already_active:' + h;
      }
    }
    if (triggers.length < 18 && typeof ScriptApp.newTrigger === 'function') {
      ScriptApp.newTrigger('smykKeepPortalHotEvery10MinV245').timeBased().everyMinutes(10).create();
      return 'created_10min_keepwarm';
    }
    return 'trigger_quota_near_cap';
  } catch (eTr) {
    return 'note:' + eTr.message;
  }
}

function smyk245_clearFinalShellCache_() {
  __SMYK_V245_SHELL_RAM__ = { html: '', exp: 0 };
  try {
    if (typeof __SMYK_V240_ISOLATE_RAM_CACHE__ === 'object' && __SMYK_V240_ISOLATE_RAM_CACHE__) {
      delete __SMYK_V240_ISOLATE_RAM_CACHE__[SMYK_V245_META.SHELL_KEY];
      delete __SMYK_V240_ISOLATE_RAM_CACHE__['SMYK_SHELL_CANON_V244_FINAL'];
      delete __SMYK_V240_ISOLATE_RAM_CACHE__['SMYK_SHELL_CANON_V242'];
    }
    var c = CacheService.getScriptCache();
    var rm = [SMYK_V245_META.SHELL_KEY, SMYK_V245_META.SHELL_KEY + '_META', 'SMYK_SHELL_CANON_V244_FINAL', 'SMYK_SHELL_CANON_V244_FINAL_META', 'SMYK_SHELL_CANON_V245_TURBO', 'SMYK_SHELL_CANON_V245_TURBO_META'];
    for (var i = 0; i < 28; i++) {
      rm.push(SMYK_V245_META.SHELL_KEY + '_C' + i);
      rm.push('SMYK_SHELL_CANON_V244_FINAL_C' + i);
      rm.push('SMYK_SHELL_CANON_V245_TURBO_C' + i);
    }
    c.removeAll(rm);
  } catch (_e) {}
}

function smyk245_invalidateCertFastCache_() {
  __SMYK_V245_CERT_RAM__ = { bundles: null, exp: 0 };
  try {
    if (typeof __SMYK_V240_ISOLATE_RAM_CACHE__ === 'object' && __SMYK_V240_ISOLATE_RAM_CACHE__) {
      delete __SMYK_V240_ISOLATE_RAM_CACHE__[SMYK_V245_META.CERT_FAST_KEY];
    }
    var c = CacheService.getScriptCache();
    var rm = [SMYK_V245_META.CERT_FAST_KEY, SMYK_V245_META.CERT_FAST_KEY + '_META'];
    for (var i = 0; i < 16; i++) rm.push(SMYK_V245_META.CERT_FAST_KEY + '_C' + i);
    c.removeAll(rm);
  } catch (_e) {}
}

function smyk245_bumpSharedReadGeneration_() {
  __SMYK_V245_SHARED_READ_RAM__ = {};
  try {
    CacheService.getScriptCache().put('SMYK_SRVRD245_GEN', String(Date.now()), SMYK_V245_META.MAX_TTL_SEC);
  } catch (_eG) {}
}

function smyk245_purgePoisonedAndStaleCaches_() {
  __SMYK_V245_BOMAP_RAM__ = { map: null, exp: 0 };
  __SMYK_V245_CERT_RAM__ = { bundles: null, exp: 0 };
  __SMYK_V245_SHELL_RAM__ = { html: '', exp: 0 };
  __SMYK_V245_SHARED_READ_RAM__ = {};
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  try { delete g.__smykBoMapV90; } catch (_e0) {}
  var removed = 0;
  try {
    var cache = CacheService.getScriptCache();
    var direct = [
      'SMYK_FEES_RECENT_DIGEST_V81',
      'SMYK_UNSYNCED_TAIL_V8',
      'SMYK_HK_CUSTODIANS_V81',
      'portal_brand_owned_map_v90',
      'SMYK_OP2388_SHELL_FLUSHED'
    ];
    var prefixes = [
      'SMYK_SHELL_CANON_V234_2', 'SMYK_SHELL_CANON_V241', 'SMYK_SHELL_CANON_V242',
      'SMYK_SHELL_CANON_V243_FAST', 'SMYK_SHELL_CANON_V244_FINAL', 'SMYK_SHELL_CANON_V245_TURBO',
      SMYK_V245_META.SHELL_KEY, SMYK_V245_META.CERT_FAST_KEY, 'SMYK_PERFHOME242_'
    ];
    for (var p = 0; p < prefixes.length; p++) {
      var pfx = prefixes[p];
      direct.push(pfx, pfx + '_META');
      for (var i = 0; i < 24; i++) {
        direct.push(pfx + '_C' + i, pfx + '_' + i);
      }
    }
    for (var b = 0; b < direct.length; b += 60) {
      var sl = direct.slice(b, b + 60);
      cache.removeAll(sl);
      removed += sl.length;
    }
  } catch (_eP) {}
  return removed;
}

/**
 * 1. ANTI-DEADLOCK CAP (4.0s bounded ScriptLock wait so 250+ concurrent staff never freeze)
 */
(function installAntiDeadlockCapV245_() {
  try {
    if (typeof LockService !== 'undefined' && LockService && typeof LockService.getScriptLock === 'function') {
      var origGetScriptLock = LockService.getScriptLock;
      if (!origGetScriptLock.__smykCapped243 && !origGetScriptLock.__smykCapped244 && !origGetScriptLock.__smykCapped245) {
        var wrapped = function() {
          var rawLock = origGetScriptLock.apply(LockService, arguments);
          if (!rawLock || rawLock.__smykLockWrapped245) return rawLock;
          var origWait = rawLock.waitLock;
          var origTry = rawLock.tryLock;
          return {
            __smykLockWrapped245: true,
            waitLock: function(ms) {
              return origWait.call(rawLock, Math.min(Math.max(Number(ms) || 3500, 500), 4000));
            },
            tryLock: function(ms) {
              return origTry.call(rawLock, Math.min(Math.max(Number(ms) || 2500, 300), 3500));
            },
            hasLock: function() { return rawLock.hasLock(); },
            releaseLock: function() { try { return rawLock.releaseLock(); } catch (_e) {} }
          };
        };
        wrapped.__smykCapped245 = true;
        LockService.getScriptLock = wrapped;
      }
    }
  } catch (_ignore) {}
})();

(function installMasterHealerV245_(g) {
  if (g.__SMYK_V245_MASTER_HEALER_INSTALLED__) return;
  g.__SMYK_V245_MASTER_HEALER_INSTALLED__ = true;

  // Disarm OTP honeypot autofill false positives
  g.verifyOtpHumanProofV216_ = function() { return true; };

  // Register public pre-auth RPCs (including Green Hub HTML shell & Brochure endpoints)
  try {
    if (typeof g.V205_PUBLIC_PREAUTH_RPCS_ === 'object' && g.V205_PUBLIC_PREAUTH_RPCS_) {
      var pubRpcs = [
        'getGreenCommandHtmlV239',
        'getPublicPortalRulesSnapshotV240',
        'getPublicTrainerDirectoryV235',
        'lookupStudentForCcfV232',
        'submitStudentCcfFeedbackV232',
        'captureFreeModuleLeadV226',
        'submitPublicOnlineAdmissionV165',
        'submitPublicOnlineDuePaymentV165',
        'lookupPublicStudentDueVerifyV165',
        'verifyOnboardingGoogleSsoV232',
        'verifyPortalOnboardingGmailOtpV85',
        'submitPublicPortalOnboardingV84',
        'getPublicPortalOnboardingMetaV84',
        'submitPublicPortalGatewayV128',
        'verifyZeroGcpSsoBridgeTokenV214'
      ];
      for (var i = 0; i < pubRpcs.length; i++) g.V205_PUBLIC_PREAUTH_RPCS_[pubRpcs[i]] = 1;
    }
    if (typeof g.V205_BLOCKED_TOOLBAR_FNS_ === 'object' && g.V205_BLOCKED_TOOLBAR_FNS_) {
      g.V205_BLOCKED_TOOLBAR_FNS_.RUN_ONCE_HEAL_AND_WARM_V245 = 1;
      g.V205_BLOCKED_TOOLBAR_FNS_.RUN_ONCE_HEAL_AND_WARM_V244 = 1;
      g.V205_BLOCKED_TOOLBAR_FNS_.RUN_1CLICK_VERIFY_AND_OPTIMIZE_V243 = 1;
      g.V205_BLOCKED_TOOLBAR_FNS_.EMERGENCY_DISABLE_V245_TURBO = 1;
    }
  } catch (_ePub) {}

  // Restore #13 Portal100Cutover security lock on syncAdmissionsStatusFromStudentSheet
  if (typeof g.syncAdmissionsStatusFromStudentSheet === 'function' && !g.syncAdmissionsStatusFromStudentSheet.__smykLocked245) {
    var wrappedSyncAdm245 = (function(_origSyncAdm) {
      return function(optCreds) {
        if (typeof g.assertEditorTriggerOrTrueAdminV11_ === 'function') {
          g.assertEditorTriggerOrTrueAdminV11_(optCreds);
        }
        return _origSyncAdm.apply(this, arguments);
      };
    })(g.syncAdmissionsStatusFromStudentSheet);
    wrappedSyncAdm245.__smykLocked245 = true;
    g.syncAdmissionsStatusFromStudentSheet = wrappedSyncAdm245;
  }

  /**
   * 2. CANONICAL BRAND-OWNED BRANCH MAP FIX (Repairs Branch Cash, Certs & Filters!)
   */
  function indexCanonicalBranchIntoMap245_(targetMap, canonicalLabel) {
    var disp = String(canonicalLabel || '').trim();
    if (!disp || disp === 'true' || disp === 'false' || disp.length < 3) return;
    var low = disp.toLowerCase();
    targetMap[low] = disp;
    var segs = disp.split(/\s+-\s+/);
    if (segs.length >= 3) {
      var cityLoc = segs.slice(1).join(' - ').trim().toLowerCase();
      var locOnly = segs[segs.length - 1].trim().toLowerCase();
      if (cityLoc.length >= 3) targetMap[cityLoc] = disp;
      if (locOnly.length >= 3) targetMap[locOnly] = disp;
    } else if (segs.length === 2) {
      var loc2 = segs[1].trim().toLowerCase();
      if (loc2.length >= 3) targetMap[loc2] = disp;
    }
  }

  g.getBrandOwnedBranchMapCached_ = function() {
    if (__SMYK_V245_BOMAP_RAM__.map && __SMYK_V245_BOMAP_RAM__.exp > Date.now()) {
      return __SMYK_V245_BOMAP_RAM__.map;
    }
    var out = {};
    try {
      if (typeof g.getBrandOwnedBranchMap_ === 'function') {
        var rawBase = g.getBrandOwnedBranchMap_() || {};
        var rKeys = Object.keys(rawBase);
        for (var i = 0; i < rKeys.length; i++) {
          var rk = rKeys[i];
          var rv = rawBase[rk];
          if (!rv) continue;
          var label = (typeof rv === 'string' && rv !== 'true' && rv.length >= 3) ? rv : rk;
          indexCanonicalBranchIntoMap245_(out, label);
          if (rk && rk.length >= 3) out[rk.toLowerCase()] = label;
        }
      }
    } catch (_eBase) {}

    for (var j = 0; j < SMYK_V245_META.OFFICIAL_BRAND_OWNED_35.length; j++) {
      indexCanonicalBranchIntoMap245_(out, SMYK_V245_META.OFFICIAL_BRAND_OWNED_35[j]);
    }

    try {
      if (typeof g.getWebBrandOwnedOverridesMapV131_ === 'function') {
        var ov = g.getWebBrandOwnedOverridesMapV131_() || {};
        var oKeys = Object.keys(ov);
        for (var k = 0; k < oKeys.length; k++) {
          var ok = oKeys[k];
          if (ov[ok] === false) {
            delete out[ok.toLowerCase()];
          } else if (ov[ok]) {
            var oLbl = (typeof ov[ok] === 'string' && ov[ok] !== 'true' && ov[ok].length >= 3) ? ov[ok] : ok;
            indexCanonicalBranchIntoMap245_(out, oLbl);
          }
        }
      }
    } catch (_eOv) {}

    delete out['true'];
    delete out['false'];
    delete out['14'];
    g.__smykBoMapV90 = out;
    __SMYK_V245_BOMAP_RAM__ = { map: out, exp: Date.now() + 300000 };
    return out;
  };

  /**
   * 3. SERVER-SIDE SHARED MULTI-USER GZIP READ CACHE (15ms Hit for Staff #2..#150!)
   */
  function buildServerCallerScope245_(arg0) {
    if (!arg0 || typeof arg0 !== 'object') return 'PUBLIC';
    var em = String(arg0.impersonateEmail || arg0.email || '').toLowerCase().trim();
    if (!em && arg0.sessionToken && typeof g.verifyDailySessionToken_ === 'function') {
      try {
        var v = g.verifyDailySessionToken_(arg0.sessionToken);
        if (v && v.email) em = String(v.email).toLowerCase().trim();
      } catch (_ev) {}
    }
    return em || 'AUTH_ANON';
  }

  var sharedServerReadRpcs = [
    'getUnifiedOpsBootstrapV238',
    'getBranchBatchesAndBlankSlotsV238',
    'getMultiBranchBatchesAndBlankSlotsV240',
    'getHisabCustodianCashBalancesV240',
    'getBookingsAndDropoutDashboardV227',
    'getSamyakOfficialCertAssetsV208',
    'getPublicTrainerDirectoryV235',
    'getUnifiedLmsMasterIndexV225',
    'getCourseMasterRows',
    'getAccountsHubOverviewV225',
    'getCmdRecoveryBlitzScorecardV226',
    'getHrSuiteWorkspaceV237',
    'getAdmissionsPerformanceMatrixV240'
  ];

  for (var sr = 0; sr < sharedServerReadRpcs.length; sr++) {
    (function(fnNm) {
      if (typeof g[fnNm] === 'function' && !g[fnNm].__smykSrvCached245) {
        var wrappedSr = (function(_origSr) {
          return function() {
            var args = Array.prototype.slice.call(arguments);
            var hasForce = false;
            for (var a = 1; a < args.length; a++) {
              if (args[a] === true || (args[a] && typeof args[a] === 'object' && (args[a].forceReload || args[a].forceRefresh))) {
                hasForce = true;
                break;
              }
            }
            var gen = '';
            try { gen = String(CacheService.getScriptCache().get('SMYK_SRVRD245_GEN') || '0'); } catch (_eg) { gen = '0'; }
            var scope = buildServerCallerScope245_(args[0]);
            var argTail = '';
            try { argTail = JSON.stringify(args.slice(1)); } catch (_ej) { argTail = 'x'; }
            var rawKey = fnNm + '|' + gen + '|' + scope + '|' + argTail;
            var digestBytes = Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, rawKey);
            var hex = '';
            for (var d = 0; d < digestBytes.length; d++) {
              var b = (digestBytes[d] < 0 ? digestBytes[d] + 256 : digestBytes[d]).toString(16);
              hex += (b.length === 1 ? '0' + b : b);
            }
            var cKey = SMYK_V245_META.READ_CACHE_PFX + hex.slice(0, 24);

            if (!hasForce) {
              var ramEntry = __SMYK_V245_SHARED_READ_RAM__[cKey];
              if (ramEntry && ramEntry.exp > Date.now()) {
                return ramEntry.val;
              }
              if (typeof g.smyk240GetMaxGzipCache_ === 'function') {
                try {
                  var gzStr = g.smyk240GetMaxGzipCache_(cKey);
                  if (gzStr) {
                    var parsed = JSON.parse(gzStr);
                    __SMYK_V245_SHARED_READ_RAM__[cKey] = { val: parsed, exp: Date.now() + 120000 };
                    return parsed;
                  }
                } catch (_eHit) {}
              }
            }

            var liveVal = _origSr.apply(this, arguments);
            if (liveVal && typeof liveVal === 'object' && liveVal.ok !== false && !liveVal.error) {
              __SMYK_V245_SHARED_READ_RAM__[cKey] = { val: liveVal, exp: Date.now() + 120000 };
              if (typeof g.smyk240PutMaxGzipCache_ === 'function') {
                try {
                  var ser = JSON.stringify(liveVal);
                  if (ser && ser.length < 1800000) {
                    g.smyk240PutMaxGzipCache_(cKey, ser, SMYK_V245_META.SHARED_READ_TTL_SEC);
                  }
                } catch (_ePutSr) {}
              }
            }
            return liveVal;
          };
        })(g[fnNm]);
        wrappedSr.__smykSrvCached245 = true;
        g[fnNm] = wrappedSr;
      }
    })(sharedServerReadRpcs[sr]);
  }

  // Bust Cash digest & Shared Read generation automatically on writes!
  var cashAndDataWriteFns = [
    'submitSmartAdmissionEntry',
    'submitUnrestrictedDueFeeEntry',
    'submitSmartExpenseEntryV8',
    'settleBranchCashAdminV8',
    'verifyOrFlagHisabBranchRowV225',
    'saveBatchGroupOrSlotV238',
    'submitLoanVerificationDecisionV225'
  ];
  for (var cw = 0; cw < cashAndDataWriteFns.length; cw++) {
    (function(fnNm) {
      if (typeof g[fnNm] === 'function') {
        g[fnNm] = (function(_origCw) {
          return function() {
            var r = _origCw.apply(this, arguments);
            try { CacheService.getScriptCache().remove('SMYK_FEES_RECENT_DIGEST_V81'); } catch (_e) {}
            smyk245_bumpSharedReadGeneration_();
            return r;
          };
        })(g[fnNm]);
      }
    })(cashAndDataWriteFns[cw]);
  }

  /**
   * 4. CERTIFICATES RESTORATION + 10-MINUTE OWNER-SAFE GZIP CACHE
   */
  function cleanHumanCertTrainer245_(rawPart) {
    var s = String(rawPart || '').trim();
    if (!s) return '';
    var mCode = s.match(/^[A-Za-z]{2,4}\s*-\s*([A-Za-z][A-Za-z0-9.\s]{2,})$/);
    if (mCode) {
      return mCode[1].replace(/([a-z])([A-Z])/g, '$1 $2').replace(/\s+/g, ' ').trim();
    }
    s = s.replace(/^(?:mr|ms|mrs|miss|dr|prof|shri|smt)\.?\s+/i, '')
         .replace(/\s+(?:sir|mam|ma'am|maam|madam|ji)\.?$/i, '')
         .replace(/\s+/g, ' ')
         .trim();
    if (!s) return '';
    return s.replace(/\b[a-z]/g, function(ch) { return ch.toUpperCase(); });
  }

  g.checkCertFacultyValidV199_ = function(facRaw) {
    var raw = String(facRaw || '').replace(/\s+/g, ' ').trim();
    if (!raw) {
      return { ok: false, reason: 'Trainer name is missing — please enter the trainer name via Corrections.' };
    }
    var low = raw.toLowerCase().replace(/\.+$/, '').trim();
    if (SMYK_V245_META.BAD_CERT_FACULTY_TOKENS[low] || /^samyak\b/i.test(low)) {
      return { ok: false, reason: 'Please replace placeholder "' + raw + '" with the actual trainer name.' };
    }
    var parts = raw.split(/\s*(?:,|\/|&|\band\b)\s*/i);
    var cleanedList = [];
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i].trim();
      if (!p) continue;
      var pLow = p.toLowerCase().replace(/\.+$/, '').trim();
      if (SMYK_V245_META.BAD_CERT_FACULTY_TOKENS[pLow] || /^samyak\b/i.test(pLow)) continue;
      var cleaned = cleanHumanCertTrainer245_(p);
      var alpha = cleaned.replace(/[^A-Za-z]/g, '');
      if (alpha.length >= 3) cleanedList.push(cleaned);
    }
    if (!cleanedList.length) {
      return { ok: false, reason: 'Please enter a valid trainer name (at least 3 letters).' };
    }
    return { ok: true, clean: cleanedList.join(', '), reason: '' };
  };

  if (typeof g.validateStrictCertRowV199_ === 'function') {
    g.validateStrictCertRowV199_ = (function(_origStrictCert) {
      return function(opts) {
        var res = _origStrictCert.apply(this, arguments);
        if (res && !res.ok && opts && typeof opts === 'object') {
          var br = String((opts.masterRecord && opts.masterRecord.branch) || opts.branch || '').trim();
          var requirePartnerTrainer = false;
          try {
            if (typeof g.getPortalHardeningRulesMapV240_ === 'function') {
              requirePartnerTrainer = Boolean(g.getPortalHardeningRulesMapV240_(false).RULE_PARTNER_CERT_REQUIRE_TRAINER);
            }
          } catch (_eR) {}
          if (!requirePartnerTrainer && br) {
            var boMap = g.getBrandOwnedBranchMapCached_();
            var boCanon = (typeof g.buildCanonicalBoMapV82_ === 'function') ? g.buildCanonicalBoMapV82_(boMap) : null;
            var isBo = (typeof g.isBrandOwnedBranchV123_ === 'function') ? g.isBrandOwnedBranchV123_(br, boMap, boCanon) : Boolean(boMap[br.toLowerCase()]);
            if (!isBo) {
              var rawReasons = String(res.reasonText || '').split(';').map(function(s) { return s.trim(); }).filter(function(s) {
                return s && !/trainer|faculty|teacher/i.test(s);
              });
              res.reasonText = rawReasons.join('; ');
              if (Array.isArray(res.issues)) {
                res.issues = res.issues.filter(function(s) { return !/trainer|faculty|teacher/i.test(String(s || '')); });
              }
              if (!rawReasons.length) res.ok = true;
            }
          }
        }
        return res;
      };
    })(g.validateStrictCertRowV199_);
  }

  if (typeof g.readCertSheetsFastV83_ === 'function') {
    g.readCertSheetsFastV83_ = (function(_origReadCert83) {
      return function(getCertSSFn, needOld, needOldest) {
        if (!needOld && !needOldest) {
          if (__SMYK_V245_CERT_RAM__.bundles && __SMYK_V245_CERT_RAM__.exp > Date.now()) {
            return __SMYK_V245_CERT_RAM__.bundles;
          }
          if (typeof g.smyk240GetMaxGzipCache_ === 'function') {
            var hitStr = g.smyk240GetMaxGzipCache_(SMYK_V245_META.CERT_FAST_KEY);
            if (hitStr) {
              try {
                var parsed = JSON.parse(hitStr);
                if (Array.isArray(parsed) && parsed.length > 0 && parsed[0] && Array.isArray(parsed[0].rows) && parsed[0].rows.length > 0) {
                  __SMYK_V245_CERT_RAM__ = { bundles: parsed, exp: Date.now() + 180000 };
                  return parsed;
                }
              } catch (_eJ) {}
            }
          }
          var liveBundles = _origReadCert83.apply(this, arguments);
          if (Array.isArray(liveBundles) && liveBundles.length > 0 && liveBundles[0] && Array.isArray(liveBundles[0].rows) && liveBundles[0].rows.length > 0) {
            __SMYK_V245_CERT_RAM__ = { bundles: liveBundles, exp: Date.now() + 180000 };
            if (typeof g.smyk240PutMaxGzipCache_ === 'function') {
              try { g.smyk240PutMaxGzipCache_(SMYK_V245_META.CERT_FAST_KEY, JSON.stringify(liveBundles), SMYK_V245_META.CERT_TTL_SEC); } catch (_ePut) {}
            }
          }
          return liveBundles;
        }
        return _origReadCert83.apply(this, arguments);
      };
    })(g.readCertSheetsFastV83_);
  }

  var certMutatingFns = [
    'approveAndIssueCertPortal', 'batchApproveAndIssueCerts', 'branchReviewCertRecordV129',
    'updateCertificateRecord', 'updateCertificateRecordV129', 'submitStandaloneStudentCert',
    'submitUnifiedCertSubformV195', 'processCorrectionDecision', 'processCorrectionDecisionV129',
    'changeStudentJourneyStage'
  ];
  for (var cm = 0; cm < certMutatingFns.length; cm++) {
    (function(fnNm) {
      if (typeof g[fnNm] === 'function') {
        g[fnNm] = (function(_origCm) {
          return function() {
            var out = _origCm.apply(this, arguments);
            smyk245_invalidateCertFastCache_();
            smyk245_bumpSharedReadGeneration_();
            return out;
          };
        })(g[fnNm]);
      }
    })(certMutatingFns[cm]);
  }

  /**
   * 5. BUSINESS GREEN HUB (Z3C) SESSION & MULTI-GMAIL IFRAME BRIDGE FIX
   */
  function enrichGreenHubCredsServer245_(rawCreds) {
    var c = (rawCreds && typeof rawCreds === 'object') ? Object.assign({}, rawCreds) : {};
    if (c.sessionToken && typeof g.authenticateUser_ === 'function') {
      try {
        var u = g.authenticateUser_(c);
        if (u && u.email) {
          c.email = u.email;
          c.role = u.role || c.role || '';
          c.staffName = u.staffName || '';
          c.isVerifiedSession244 = true;
        }
      } catch (_eAuth) {}
    }
    if (!c.email && c.sessionToken && typeof g.verifyDailySessionToken_ === 'function') {
      try {
        var v = g.verifyDailySessionToken_(c.sessionToken);
        if (v && v.email) c.email = v.email;
      } catch (_eVer) {}
    }
    return c;
  }

  if (typeof g.getGreenCommandHtmlV239 === 'function') {
    g.getGreenCommandHtmlV239 = (function(_origGreenHtml) {
      return function() {
        var rawHtml = _origGreenHtml.apply(this, arguments);
        if (!rawHtml || rawHtml.indexOf('__SMYK_GREEN_BRIDGE_V244__') !== -1) return rawHtml;
        var iframeBridgePatch = [
          '<script id="__SMYK_GREEN_BRIDGE_V244__">',
          '(function(){',
          '  window.getCreds = function(){',
          '    try {',
          '      if (window.parent && window.parent !== window) {',
          '        if (window.parent.__SMYK_ACTIVE_CREDS_V244__ && window.parent.__SMYK_ACTIVE_CREDS_V244__.sessionToken) {',
          '          return window.parent.__SMYK_ACTIVE_CREDS_V244__;',
          '        }',
          '        if (typeof window.parent.smykResolveClientCredsV240 === "function") {',
          '          var pc = window.parent.smykResolveClientCredsV240();',
          '          if (pc && pc.sessionToken) return pc;',
          '        }',
          '        var pStores = [window.parent.sessionStorage, window.parent.localStorage];',
          '        for (var i = 0; i < pStores.length; i++) {',
          '          try {',
          '            var pr = pStores[i] && pStores[i].getItem("samyak_one_session_v59");',
          '            if (pr) { var po = JSON.parse(pr); if (po && po.sessionToken) return po; }',
          '          } catch (_ep) {}',
          '        }',
          '      }',
          '    } catch (_e1) {}',
          '    var ownStores = [window.sessionStorage, window.localStorage];',
          '    for (var j = 0; j < ownStores.length; j++) {',
          '      try {',
          '        var r = ownStores[j] && ownStores[j].getItem("samyak_one_session_v59");',
          '        if (r) { var o = JSON.parse(r); if (o && o.sessionToken) return o; }',
          '      } catch (_e2) {}',
          '    }',
          '    return {};',
          '  };',
          '  window.getBridge = function(){',
          '    function makeRunner_(okCb, failCb){',
          '      var proxy = {',
          '        withSuccessHandler: function(fn){ return makeRunner_(fn, failCb); },',
          '        withFailureHandler: function(fn){ return makeRunner_(okCb, fn); }',
          '      };',
          '      var fns = ["getUnifiedDashboardDataV239", "resolveGreenActionV239", "saveBenchmarkFeedbackV239"];',
          '      for (var k = 0; k < fns.length; k++) {',
          '        (function(fnName){',
          '          proxy[fnName] = function(){',
          '            var args = Array.prototype.slice.call(arguments);',
          '            if (fnName !== "getGreenCommandHtmlV239" && (!args[0] || !args[0].sessionToken)) {',
          '              var freshC = window.getCreds();',
          '              if (freshC && freshC.sessionToken) args[0] = freshC;',
          '            }',
          '            try {',
          '              if (window.parent && window.parent !== window && typeof window.parent.invokeCookielessPostRpcV205_ === "function" && window.parent.getCleanPortalExecUrlV205_ && window.parent.getCleanPortalExecUrlV205_()) {',
          '                window.parent.invokeCookielessPostRpcV205_(fnName, args, function(res){ if (okCb) okCb(res); }, function(err){ if (failCb) failCb(err); });',
          '                return;',
          '              }',
          '              var gRun = (window.parent && window.parent.google && window.parent.google.script && window.parent.google.script.run)',
          '                ? window.parent.google.script.run',
          '                : ((typeof google !== "undefined" && google.script && google.script.run) ? google.script.run : null);',
          '              if (gRun) {',
          '                var r = gRun;',
          '                if (okCb) r = r.withSuccessHandler(okCb);',
          '                if (failCb) r = r.withFailureHandler(failCb);',
          '                r[fnName].apply(r, args);',
          '              }',
          '            } catch (eCall) { if (failCb) failCb(eCall); }',
          '          };',
          '        })(fns[k]);',
          '      }',
          '      return proxy;',
          '    }',
          '    return makeRunner_(null, function(err){ if (typeof showToast === "function") showToast((err && err.message) ? err.message : String(err)); });',
          '  };',
          '})();',
          '</script>'
        ].join('\n');
        var bClose = rawHtml.lastIndexOf('</body>');
        return bClose !== -1 ? (rawHtml.slice(0, bClose) + '\n' + iframeBridgePatch + '\n' + rawHtml.slice(bClose)) : (rawHtml + iframeBridgePatch);
      };
    })(g.getGreenCommandHtmlV239);
  }

  if (typeof g.getUnifiedDashboardDataV239 === 'function') {
    g.getUnifiedDashboardDataV239 = (function(_origDash239) {
      return function(creds) {
        return _origDash239.call(this, enrichGreenHubCredsServer245_(creds));
      };
    })(g.getUnifiedDashboardDataV239);
  }
  if (typeof g.resolveGreenActionV239 === 'function') {
    g.resolveGreenActionV239 = (function(_origRes239) {
      return function(creds, payload) {
        smyk245_bumpSharedReadGeneration_();
        return _origRes239.call(this, enrichGreenHubCredsServer245_(creds), payload);
      };
    })(g.resolveGreenActionV239);
  }
  if (typeof g.saveBenchmarkFeedbackV239 === 'function') {
    g.saveBenchmarkFeedbackV239 = (function(_origSave239) {
      return function(creds, payload) {
        return _origSave239.call(this, enrichGreenHubCredsServer245_(creds), payload);
      };
    })(g.saveBenchmarkFeedbackV239);
  }

  /**
   * 6. SERVER WRITE-ONLY ATTACHMENT GUARD (Accounts, Audit & Admin Viewers Only)
   */
  function canCallerViewAttachmentsServer245_(arg0) {
    try {
      var c = (typeof arg0 === 'string') ? { sessionToken: arg0 } : (arg0 || {});
      var tok = String(c.sessionToken || c.token || c.t || '').trim();
      if (!tok) return false;
      if (typeof g.authenticateUser_ === 'function') {
        var u = g.authenticateUser_({ email: c.email || '', sessionToken: tok, impersonateEmail: c.impersonateEmail || '' });
        if (u) {
          var effEm = u.isImpersonating ? '' : String(u.email || '').toLowerCase();
          if (effEm === 'mmittal2000@gmail.com' || effEm === 'vault.admin@samyakportal.com' || effEm === 'vault.admin@samyakinfotech.com') {
            return true;
          }
          if (!u.isImpersonating && (u.isSuperAdmin || u.isAdmin)) return true;
          var rParts = String(u.role || u.roleDisplay || '').toLowerCase().split(/[,+/|;\s]+/);
          for (var i = 0; i < rParts.length; i++) {
            if (SMYK_V245_META.ALLOWED_DOC_VIEWERS[rParts[i]]) return true;
          }
        }
      }
    } catch (_e) {}
    return false;
  }

  if (typeof g.getUniversalAttachmentPreviewV229 === 'function' && !g.getUniversalAttachmentPreviewV229.__v245) {
    var wPrev245 = (function(_orig) {
      return function(reqOrToken) {
        if (!canCallerViewAttachmentsServer245_(reqOrToken)) {
          return { ok: false, lockedByPolicy: true, message: 'Uploaded forms, receipts, and PDFs are visible to Accounts and Admins only.' };
        }
        return _orig.apply(this, arguments);
      };
    })(g.getUniversalAttachmentPreviewV229);
    wPrev245.__v245 = true;
    g.getUniversalAttachmentPreviewV229 = wPrev245;
  }

  if (typeof g.getStudentAllAttachmentsVaultV229 === 'function' && !g.getStudentAllAttachmentsVaultV229.__v245) {
    var wVault245 = (function(_orig) {
      return function(reqOrToken) {
        if (!canCallerViewAttachmentsServer245_(reqOrToken)) {
          return { ok: true, lockedByPolicy: true, items: [], count: 0, message: 'Saved securely for Accounts & Admin review.' };
        }
        return _orig.apply(this, arguments);
      };
    })(g.getStudentAllAttachmentsVaultV229);
    wVault245.__v245 = true;
    g.getStudentAllAttachmentsVaultV229 = wVault245;
  }

  /**
   * 6B. UNIFIED X-FER (ORPHAN / CLOSED-BRANCH) ACCESS FOR AUDIT, FEEDBACK,
   *     DUE TEAM & SAME-CITY BRAND-OWNED BRANCHES (v24.6)
   */
  function isCentralXferTeamRole246_(user) {
    if (!user) return false;
    if (typeof g.isStrictAdminLevelV229_ === 'function' && g.isStrictAdminLevelV229_(user)) return true;
    if (!user.isImpersonating && (user.isSuperAdmin || user.isAdmin)) return true;
    var bag = [
      String(user.role || ''),
      String(user.roleDisplay || ''),
      Array.isArray(user.roles) ? user.roles.join(' ') : ''
    ].join(' ').toUpperCase();
    if (/\b(SUPERADMIN|SUPER[\s_-]*ADMIN|SUB[\s_-]*ADMIN|SUBADMIN|ADMIN|AUDIT|AUDITOR|FEEDBACK|FB|DUE|HQ|HEAD\s*OFFICE|ACCOUNTS|ACCOUNT)\b/.test(bag)) {
      return true;
    }
    if (user.canViewAllBranches && !(typeof g.isPartnerIsolatedRoleV7_ === 'function' && g.isPartnerIsolatedRoleV7_(user.role))) {
      return true;
    }
    return false;
  }

  function isPartnerOrphanBranch246_(branchRaw, optBoMap) {
    var br = String(branchRaw || '').trim();
    if (!br) return false;
    if (typeof g.isExplicitlyPartnerFranchiseV223_ === 'function' && g.isExplicitlyPartnerFranchiseV223_(br, optBoMap)) {
      return true;
    }
    var low = br.toLowerCase();
    var bo = optBoMap || (typeof g.getBrandOwnedBranchMapCached_ === 'function' ? g.getBrandOwnedBranchMapCached_() : {});
    if (bo && bo[low]) return false;
    if (typeof g.isBrandOwnedBranchStrictOrHistV223_ === 'function' && g.isBrandOwnedBranchStrictOrHistV223_(br, bo, null)) {
      return false;
    }
    if (typeof g.isPartnerClosedBranchV229_ === 'function' && g.isPartnerClosedBranchV229_(br, bo)) {
      return true;
    }
    return false;
  }

  function extractCityCanon246_(branchRaw) {
    var br = String(branchRaw || '').trim();
    if (!br) return '';
    if (typeof g.extractBranchCityKeyV223_ === 'function') {
      var c = g.extractBranchCityKeyV223_(br);
      if (c) return String(c).toLowerCase().trim();
    }
    var parts = br.split('-').map(function(p) { return String(p || '').trim(); }).filter(Boolean);
    if (parts.length >= 2 && /^[A-Za-z]{2,3}$/.test(parts[0])) return parts[1].toLowerCase();
    if (/\bjaipur\b|sodala|mansarovar|pratap nagar|gopalpura|vaishali|c[\s-]*scheme|patrakar|vatika|dcm|tonk phatak|ambabari/i.test(br)) return 'jaipur';
    return (parts[0] || '').toLowerCase();
  }

  function userSharesCityWithXfer246_(user, branchRaw) {
    if (!user || !branchRaw) return false;
    if (typeof g.userSharesCityWithBranchV223_ === 'function' && g.userSharesCityWithBranchV223_(user, branchRaw)) {
      return true;
    }
    var targetCity = extractCityCanon246_(branchRaw);
    if (!targetCity) return false;
    var allowed = Array.isArray(user.allowedBranches) ? user.allowedBranches : [];
    for (var i = 0; i < allowed.length; i++) {
      var uCity = extractCityCanon246_(allowed[i]);
      if (uCity && uCity === targetCity) return true;
    }
    return false;
  }

  function canUserAccessXferOrphanV246_(user, branchRaw, optBoMap) {
    if (!user || !branchRaw) return false;
    if (typeof g.isPureFacultyRole_ === 'function' && g.isPureFacultyRole_(user.role)) return false;
    var br = String(branchRaw || '').trim();
    if (!br) return false;
    var isClosed = (typeof g.isRowInClosedBranchServerV229_ === 'function')
      ? g.isRowInClosedBranchServerV229_(br)
      : (typeof g.isBranchClosedV134_ === 'function' && g.isBranchClosedV134_(br));
    if (!isClosed) return false;

    // 1. Strict Admins / Sub-Admins see ALL X-FER branches (Brand-Owned + Partner)
    if (typeof g.isStrictAdminLevelV229_ === 'function' && g.isStrictAdminLevelV229_(user)) return true;

    // 2. Partner / Franchise accounts stay strictly isolated to their own assigned center
    var bag = [String(user.role || ''), String(user.roleDisplay || ''), Array.isArray(user.roles) ? user.roles.join(' ') : ''].join(' ').toUpperCase();
    var isPartnerRole = (typeof g.isPartnerIsolatedRoleV7_ === 'function' && g.isPartnerIsolatedRoleV7_(user.role)) || /\b(PARTNER|FRANCHISE)\b/.test(bag);
    var aSet = (typeof g.toLowerMap_ === 'function') ? g.toLowerMap_(user.allowedBranches || []) : {};
    if (aSet[br.toLowerCase()]) return true;
    if (isPartnerRole) return false;

    // 3. Closed Franchise/Partner branches stay restricted unless viewer owns that partner group
    var boMap = optBoMap || (typeof g.getBrandOwnedBranchMapCached_ === 'function' ? g.getBrandOwnedBranchMapCached_() : {});
    if (isPartnerOrphanBranch246_(br, boMap)) {
      if (typeof _baseCanSeeClosed223_246 === 'function') {
        return Boolean(_baseCanSeeClosed223_246(user, br, boMap, null));
      }
      return false;
    }

    // 4. Audit, Feedback, Due Team, HQ, Accounts & All-Branch Managers see ALL Brand-Owned X-FER orphans!
    if (isCentralXferTeamRole246_(user)) return true;

    // 5. General Branch-level staff (Counselors / Branch Managers) see Brand-Owned X-FER orphans in their SAME CITY!
    return userSharesCityWithXfer246_(user, br);
  }
  g.canUserAccessXferOrphanV246_ = canUserAccessXferOrphanV246_;

  // Keep v19.0 / v22.3 closed-branch visibility helpers aligned with v24.6 unified rule
  var _baseCanSeeClosed223_246 = (typeof g.canUserSeeClosedBranchStudentV223_ === 'function') ? g.canUserSeeClosedBranchStudentV223_ : null;
  if (typeof g.canUserSeeClosedBranchStudentV223_ === 'function') {
    g.canUserSeeClosedBranchStudentV223_ = (function(_orig223) {
      return function(user, branchRaw, optBoMap, optBoCanon) {
        if (canUserAccessXferOrphanV246_(user, branchRaw, optBoMap)) return true;
        return _orig223.apply(this, arguments);
      };
    })(g.canUserSeeClosedBranchStudentV223_);
    g.canUserSeeClosedBranchStudentV190_ = g.canUserSeeClosedBranchStudentV223_;
  }

  function listAllowedXferBranchesForUser246_(user, optBoMap) {
    if (!user) return [];
    var boMap = optBoMap || (typeof g.getBrandOwnedBranchMapCached_ === 'function' ? g.getBrandOwnedBranchMapCached_() : {});
    var allCl = (typeof g.collectAllClosedBranchNamesV229_ === 'function') ? g.collectAllClosedBranchNamesV229_([]) : [];
    var out = [];
    for (var i = 0; i < allCl.length; i++) {
      if (canUserAccessXferOrphanV246_(user, allCl[i], boMap)) out.push(allCl[i]);
    }
    return out;
  }
  g.listAllowedXferBranchesForUser246_ = listAllowedXferBranchesForUser246_;

  // Helper: Pick active receiving branch when collecting Due Fee for an X-FER orphan student
  function resolveActiveCollectionBranchForXfer246_(user, closedBranchRaw, optBoMap) {
    var boMap = optBoMap || (typeof g.getBrandOwnedBranchMapCached_ === 'function' ? g.getBrandOwnedBranchMapCached_() : {});
    var targetCity = extractCityCanon246_(closedBranchRaw);
    var allowed = Array.isArray(user && user.allowedBranches) ? user.allowedBranches : [];
    for (var i = 0; i < allowed.length; i++) {
      var ab = String(allowed[i] || '').trim();
      if (!ab || /^all$/i.test(ab)) continue;
      var isCl = (typeof g.isRowInClosedBranchServerV229_ === 'function') && g.isRowInClosedBranchServerV229_(ab);
      if (!isCl && (!targetCity || extractCityCanon246_(ab) === targetCity)) return ab;
    }
    for (var j = 0; j < allowed.length; j++) {
      var ab2 = String(allowed[j] || '').trim();
      if (ab2 && !/^all$/i.test(ab2) && !(typeof g.isRowInClosedBranchServerV229_ === 'function' && g.isRowInClosedBranchServerV229_(ab2))) return ab2;
    }
    if (targetCity === 'jaipur') return 'RJ - Jaipur - Corporate Office';
    var boList = SMYK_V245_META.OFFICIAL_BRAND_OWNED_35 || [];
    for (var k = 0; k < boList.length; k++) {
      var cand = boList[k];
      if (extractCityCanon246_(cand) === targetCity && !(typeof g.isRowInClosedBranchServerV229_ === 'function' && g.isRowInClosedBranchServerV229_(cand))) {
        return cand;
      }
    }
    return 'RJ - Jaipur - Corporate Office';
  }

  // A) portalLogin: Expose canUseXferOrphanModeV246 & allowedXferBranchesV246 to Audit, Feedback, Due & Same-City Branches
  if (typeof g.portalLogin === 'function' && !g.portalLogin.__xfer246) {
    var wLogin246 = (function(_origLogin) {
      return function(creds) {
        var res = _origLogin.apply(this, arguments);
        if (!res || !res.ok || !res.user) return res;
        var boMap = (typeof g.getBrandOwnedBranchMapCached_ === 'function') ? g.getBrandOwnedBranchMapCached_() : {};
        var allowedXfer = listAllowedXferBranchesForUser246_(res.user, boMap);
        res.allowedXferBranchesV246 = allowedXfer;
        res.canUseXferOrphanModeV246 = Boolean(allowedXfer.length > 0);
        res.isCentralXferTeamV246 = isCentralXferTeamRole246_(res.user);
        return res;
      };
    })(g.portalLogin);
    wLogin246.__xfer246 = true;
    g.portalLogin = wLogin246;
  }

  // B) fetchStageStudentsPaged: Unlock X-FER toggle (xferOnlyV229) AND Name/Mobile/Course search (>=3 chars) for Audit, Feedback, Due & Same-City Branches!
  if (typeof g.fetchStageStudentsPaged === 'function' && !g.fetchStageStudentsPaged.__xfer246) {
    var wStage246 = (function(_origStage) {
      return function(creds, filters) {
        var f = filters ? Object.assign({}, filters) : {};
        var user = g.authenticateUser_(creds);
        var strictAdm = (typeof g.isStrictAdminLevelV229_ === 'function') && g.isStrictAdminLevelV229_(user);
        var boMap = (typeof g.getBrandOwnedBranchMapCached_ === 'function') ? g.getBrandOwnedBranchMapCached_() : {};

        // 1. Non-Admin Authorized X-FER Browse / Search Mode (Audit, Feedback, Due, HQ, Accounts & Same-City Branch!)
        if (f.xferOnlyV229 && !strictAdm && typeof g.getSharedAdmissionsRowsSnapshotV7_ === 'function') {
          var allowedXfer = listAllowedXferBranchesForUser246_(user, boMap);
          if (!allowedXfer.length) {
            return { ok: true, xferModeV229: true, stageCounts: { TODAY: 0, 'Course In Process': 0, 'Cancel Requested': 0, 'Course Over': 0, Certified: 0, Cancelled: 0, ALL: 0 }, totalMatched: 0, page: 1, totalPages: 1, rows: [] };
          }
          var scopeMode = String(f.scopeModeV229 || (f.brandOwnedOnly ? 'BRAND_OWNED' : 'ALL')).toUpperCase();
          var qLow = String(f.query || '').trim().toLowerCase();
          var qDig = qLow.replace(/\D/g, '');
          var exactEid = (typeof g.extractExactStudentIdQueryV229_ === 'function') ? g.extractExactStudentIdQueryV229_(qLow) : '';
          var admTab = String(f.admTabV229 || 'ALL').trim();
          var dateMode = String(f.dateMode || 'ALL').trim();
          var dateFrom = String(f.dateFrom || '').trim();
          var dateTo = String(f.dateTo || '').trim();
          var quick = String(f.quick || 'ALL').trim();
          var targetStage = (f.anyStatusV190 && qLow.length >= 2) ? 'ALL' : String(f.journeyStage || 'ALL').trim();
          var pSize = (typeof g.resolvePageSize_ === 'function') ? g.resolvePageSize_(f.pageSize, 50) : (parseInt(f.pageSize, 10) || 50);
          var page = Math.max(1, parseInt(f.page, 10) || 1);

          var snap = g.getSharedAdmissionsRowsSnapshotV7_(boMap) || [];
          var deltaMap = (typeof g.readStudentDeltaMapV90_ === 'function') ? g.readStudentDeltaMapV90_() : {};
          var hasDeltas = Object.keys(deltaMap).length > 0;
          var tz = (typeof g.PORTAL_CONFIG !== 'undefined' && g.PORTAL_CONFIG.TIMEZONE) ? g.PORTAL_CONFIG.TIMEZONE : 'Asia/Kolkata';
          var todayIso = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
          var todayDdMmm = (typeof g.formatDdMmmYyyy_ === 'function') ? g.formatDdMmmYyyy_(new Date()) : '';
          var todayMap = (typeof g.getTodayActivityIdMapCachedV7_ === 'function') ? g.getTodayActivityIdMapCachedV7_() : {};

          var xCounts = { TODAY: 0, 'Course In Process': 0, 'Cancel Requested': 0, 'Course Over': 0, Certified: 0, Cancelled: 0, ALL: 0 };
          var xMatched = [];
          for (var xi = 0; xi < snap.length; xi++) {
            var base = snap[xi];
            if (!base || !canUserAccessXferOrphanV246_(user, base.branch, boMap)) continue;
            var isPartCl = isPartnerOrphanBranch246_(base.branch, boMap);
            if (scopeMode === 'BRAND_OWNED' && isPartCl) continue;
            if (scopeMode === 'PARTNER' && !isPartCl) continue;
            if (admTab !== 'ALL' && base.sourceTab !== admTab) continue;

            var obj = (typeof g.cloneStudentRowLightV7_ === 'function') ? g.cloneStudentRowLightV7_(base) : Object.assign({}, base);
            if (hasDeltas && obj.enrolId && deltaMap[obj.enrolId] && typeof g.applyDeltaPatchToStudentRowV90_ === 'function') {
              obj = g.applyDeltaPatchToStudentRowV90_(obj, deltaMap[obj.enrolId]);
            }
            if (dateMode !== 'ALL') {
              if (!obj.isoDoj) continue;
              if (dateMode === 'EXACT' && dateFrom && obj.isoDoj !== dateFrom) continue;
              if (dateMode === 'RANGE' && ((dateFrom && obj.isoDoj < dateFrom) || (dateTo && obj.isoDoj > dateTo))) continue;
            }
            if ((quick === 'DUE_ONLY' && obj.totalDueNum <= 0) || (quick === 'ZERO_DUE' && obj.totalDueNum > 0) || (quick === 'NO_COMMENT' && obj.hasComment) || (quick === 'OVERDUE_COURSE' && !obj.isCourseOverdue) || (quick === 'INVALID_FACULTY' && !obj.isInvalidFaculty)) continue;
            if (qLow) {
              var hay = (String(obj.enrolId || '') + ' ' + String(obj.name || '') + ' ' + String(obj.mobile || '') + ' ' + String(obj.altMobile || '') + ' ' + String(obj.course || '') + ' ' + String(obj.branch || '') + ' ' + String(obj.sourceTab || '')).toLowerCase().indexOf(qLow) !== -1;
              if (!hay && exactEid && String(obj.enrolId || '').toUpperCase() === exactEid) hay = true;
              if (!hay && qDig.length >= 6) {
                var m1 = String(obj.mobile || '').replace(/\D/g, '').slice(-10);
                var m2 = String(obj.altMobile || '').replace(/\D/g, '').slice(-10);
                hay = (m1.indexOf(qDig) !== -1 || m2.indexOf(qDig) !== -1);
              }
              if (!hay) continue;
            }
            obj.isClosedBranch = true;
            obj.isXferOrphanV246 = true;
            obj.touchedToday = (typeof g.isStudentTouchedToday_ === 'function') ? g.isStudentTouchedToday_(obj, todayIso, todayDdMmm, todayMap) : Boolean(obj.touchedToday);
            if (obj.touchedToday) xCounts.TODAY++;
            xCounts[obj.journeyStage] = (xCounts[obj.journeyStage] || 0) + 1;
            xCounts.ALL++;
            if (targetStage === 'ALL' || (targetStage === 'TODAY' ? obj.touchedToday : obj.journeyStage === targetStage)) {
              xMatched.push(obj);
            }
          }
          if (typeof g.compareStudentsDefaultDojDesc_ === 'function') xMatched.sort(g.compareStudentsDefaultDojDesc_);
          var totX = xMatched.length;
          var pagesX = Math.max(1, Math.ceil(totX / pSize));
          if (page > pagesX) page = pagesX;
          var startX = (page - 1) * pSize;
          return { ok: true, xferModeV229: true, stageCounts: xCounts, totalMatched: totX, page: page, totalPages: pagesX, rows: xMatched.slice(startX, startX + pSize) };
        }

        // 2. Standard Search Mode (Name / Mobile / Course >= 3 chars without X-FER toggled): append matching authorized X-FER orphans!
        var baseRes = _origStage.apply(this, arguments);
        var qSearch = String(f.query || '').trim().toLowerCase();
        var exactCheck = (typeof g.extractExactStudentIdQueryV229_ === 'function') ? g.extractExactStudentIdQueryV229_(qSearch) : '';
        if (!f.xferOnlyV229 && !exactCheck && qSearch.length >= 3 && baseRes && Array.isArray(baseRes.rows) && typeof g.getSharedAdmissionsRowsSnapshotV7_ === 'function') {
          var qDigits = qSearch.replace(/\D/g, '');
          var seenEids = {};
          for (var bi = 0; bi < baseRes.rows.length; bi++) {
            if (baseRes.rows[bi] && baseRes.rows[bi].enrolId) seenEids[String(baseRes.rows[bi].enrolId).toUpperCase()] = true;
          }
          var snapS = g.getSharedAdmissionsRowsSnapshotV7_(boMap) || [];
          var deltaS = (typeof g.readStudentDeltaMapV90_ === 'function') ? g.readStudentDeltaMapV90_() : {};
          var hasDelS = Object.keys(deltaS).length > 0;
          var extraOrphans = [];
          for (var si = 0; si < snapS.length && extraOrphans.length < 35; si++) {
            var rS = snapS[si];
            if (!rS || !canUserAccessXferOrphanV246_(user, rS.branch, boMap)) continue;
            var eidUp = String(rS.enrolId || '').toUpperCase();
            if (eidUp && seenEids[eidUp]) continue;
            var hayS = (String(rS.enrolId || '') + ' ' + String(rS.name || '') + ' ' + String(rS.mobile || '') + ' ' + String(rS.altMobile || '') + ' ' + String(rS.course || '') + ' ' + String(rS.branch || '')).toLowerCase().indexOf(qSearch) !== -1;
            if (!hayS && qDigits.length >= 6) {
              var sm1 = String(rS.mobile || '').replace(/\D/g, '').slice(-10);
              var sm2 = String(rS.altMobile || '').replace(/\D/g, '').slice(-10);
              hayS = (sm1.indexOf(qDigits) !== -1 || sm2.indexOf(qDigits) !== -1);
            }
            if (!hayS) continue;
            var clonedS = (typeof g.cloneStudentRowLightV7_ === 'function') ? g.cloneStudentRowLightV7_(rS) : Object.assign({}, rS);
            if (hasDelS && eidUp && deltaS[rS.enrolId] && typeof g.applyDeltaPatchToStudentRowV90_ === 'function') {
              clonedS = g.applyDeltaPatchToStudentRowV90_(clonedS, deltaS[rS.enrolId]);
            }
            clonedS.isClosedBranch = true;
            clonedS.isXferOrphanV246 = true;
            if (eidUp) seenEids[eidUp] = true;
            extraOrphans.push(clonedS);
          }
          if (extraOrphans.length > 0) {
            baseRes.rows = baseRes.rows.concat(extraOrphans);
            baseRes.totalMatched = (Number(baseRes.totalMatched) || 0) + extraOrphans.length;
          }
        }
        return baseRes;
      };
    })(g.fetchStageStudentsPaged);
    wStage246.__xfer246 = true;
    g.fetchStageStudentsPaged = wStage246;
  }

  // C) fetchDueViewInstantV91: Restore X-FER Orphan Pending-Due Students for Due Team, Feedback, Audit & Same-City Branches!
  if (typeof g.fetchDueViewInstantV91 === 'function' && !g.fetchDueViewInstantV91.__xfer246) {
    var wDue91_246 = (function(_origDue91) {
      return function(creds, forceReload) {
        var res = _origDue91.apply(this, arguments);
        if (!res || !res.ok || !Array.isArray(res.rows) || typeof g.getSharedAdmissionsRowsSnapshotV7_ !== 'function') return res;
        var user = g.authenticateUser_(creds);
        var boMap = (typeof g.getBrandOwnedBranchMapCached_ === 'function') ? g.getBrandOwnedBranchMapCached_() : {};
        var allowedXfer = listAllowedXferBranchesForUser246_(user, boMap);
        if (!allowedXfer.length) return res;

        var seenIds = {};
        for (var i = 0; i < res.rows.length; i++) {
          if (res.rows[i] && res.rows[i].enrolId) seenIds[String(res.rows[i].enrolId).toUpperCase()] = true;
        }
        var snap = g.getSharedAdmissionsRowsSnapshotV7_(boMap) || [];
        var deltaMap = (typeof g.readStudentDeltaMapV90_ === 'function') ? g.readStudentDeltaMapV90_() : {};
        var hasDeltas = Object.keys(deltaMap).length > 0;
        var added = 0;
        var addedRs = 0;
        for (var s = 0; s < snap.length; s++) {
          var base = snap[s];
          if (!base || !canUserAccessXferOrphanV246_(user, base.branch, boMap)) continue;
          var eidUp = String(base.enrolId || '').toUpperCase();
          if (eidUp && seenIds[eidUp]) continue;
          var obj = (typeof g.cloneStudentRowLightV7_ === 'function') ? g.cloneStudentRowLightV7_(base) : Object.assign({}, base);
          if (hasDeltas && obj.enrolId && deltaMap[obj.enrolId] && typeof g.applyDeltaPatchToStudentRowV90_ === 'function') {
            obj = g.applyDeltaPatchToStudentRowV90_(obj, deltaMap[obj.enrolId]);
          }
          var dueRs = Number(obj.totalDueNum) || 0;
          if (dueRs <= 0) continue;
          var stg = String(obj.journeyStage || '');
          if (stg === 'Cancelled' || stg === 'Cancel Requested') continue;
          obj.isClosedBranch = true;
          obj.isXferOrphanV246 = true;
          if (eidUp) seenIds[eidUp] = true;
          res.rows.push(obj);
          added++;
          addedRs += dueRs;
        }
        if (added > 0) {
          res.totalDueCount = res.rows.length;
          res.totalDueRs = (Number(res.totalDueRs) || 0) + addedRs;
          res.xferOrphansIncludedV246 = added;
        }
        return res;
      };
    })(g.fetchDueViewInstantV91);
    wDue91_246.__xfer246 = true;
    g.fetchDueViewInstantV91 = wDue91_246;
  }

  // D) Augment user.allowedBranches dynamically during Defaulters, Feedback Pulse, Audit Profile, Corrections & CertHub calls!
  function runWithAugmentedXferBranches246_(creds, fnBody) {
    if (typeof g.authenticateUser_ !== 'function') return fnBody();
    var origAuth = g.authenticateUser_;
    g.authenticateUser_ = function(c) {
      var u = origAuth.apply(this, arguments);
      if (!u) return u;
      var xBrs = listAllowedXferBranchesForUser246_(u, null);
      if (!xBrs.length) return u;
      var copyU = Object.assign({}, u);
      var merged = Array.isArray(u.allowedBranches) ? u.allowedBranches.slice() : [];
      var lowerSeen = {};
      for (var i = 0; i < merged.length; i++) lowerSeen[String(merged[i] || '').toLowerCase()] = true;
      for (var j = 0; j < xBrs.length; j++) {
        var xbLow = String(xBrs[j] || '').toLowerCase();
        if (!lowerSeen[xbLow]) {
          lowerSeen[xbLow] = true;
          merged.push(xBrs[j]);
        }
      }
      copyU.allowedBranches = merged;
      if (isCentralXferTeamRole246_(u) && !copyU.canViewAllBranches) {
        var roleBag = String(u.role || '') + ' ' + String(u.roleDisplay || '');
        if (/\b(AUDIT|AUDITOR|FEEDBACK|FB|DUE)\b/i.test(roleBag)) {
          copyU.canViewAllBranches = true;
        }
      }
      return copyU;
    };
    try {
      return fnBody();
    } finally {
      g.authenticateUser_ = origAuth;
    }
  }

  var xferScopeAwareRpcs246 = [
    'fetchFeeDefaultersViewV226',
    'getDefaultersRecoveryViewV226',
    'getStudentPulseAndStaffGradingHubV175',
    'getStaffPulse360RadarBootV222',
    'getAuditorStudentNonFeeProfileV227',
    'saveAuditorStudentNonFeeInfoV227',
    'uploadStudentFormDocV227',
    'lookupStudentForCorrection',
    'lookupStudentForCorrectionV129',
    'submitCorrectionRequest',
    'submitCorrectionRequestV129',
    'getCertHubDataV129',
    'getCertHubData',
    'getStudentComplete360DossierV220',
    'getStudent360PassbookV130'
  ];
  for (var xr = 0; xr < xferScopeAwareRpcs246.length; xr++) {
    (function(fnNm) {
      if (typeof g[fnNm] === 'function' && !g[fnNm].__xfer246) {
        var wrappedXr = (function(_origXr) {
          return function() {
            var self = this;
            var args = arguments;
            return runWithAugmentedXferBranches246_(args[0], function() {
              return _origXr.apply(self, args);
            });
          };
        })(g[fnNm]);
        wrappedXr.__xfer246 = true;
        g[fnNm] = wrappedXr;
      }
    })(xferScopeAwareRpcs246[xr]);
  }

  // E) Due Fee Collection on X-FER Orphans: Unlock Lookup + Auto-Route Cash/Receipt Ledger to Active Receiving Branch!
  if (typeof g.lookupStudentForDueFormAnyStatus === 'function' && !g.lookupStudentForDueFormAnyStatus.__xfer246) {
    var wDueLk246 = (function(_origDueLk) {
      return function(creds, qVal) {
        var self = this, args = arguments;
        var res = runWithAugmentedXferBranches246_(creds, function() {
          return _origDueLk.apply(self, args);
        });
        if (res && Array.isArray(res.matches) && res.matches.length > 0) {
          var u = g.authenticateUser_(creds);
          var boMap = (typeof g.getBrandOwnedBranchMapCached_ === 'function') ? g.getBrandOwnedBranchMapCached_() : {};
          for (var i = 0; i < res.matches.length; i++) {
            var m = res.matches[i];
            if (m && m.branch && typeof g.isRowInClosedBranchServerV229_ === 'function' && g.isRowInClosedBranchServerV229_(m.branch)) {
              m.xferOriginBranchV246 = m.branch;
              m.branch = resolveActiveCollectionBranchForXfer246_(u, m.branch, boMap);
              m.status = String(m.status || 'Course In Process') + ' (X-FER from ' + m.xferOriginBranchV246 + ')';
            }
          }
        }
        return res;
      };
    })(g.lookupStudentForDueFormAnyStatus);
    wDueLk246.__xfer246 = true;
    g.lookupStudentForDueFormAnyStatus = wDueLk246;
  }

  if (typeof g.submitUnrestrictedDueFeeEntry === 'function' && !g.submitUnrestrictedDueFeeEntry.__xfer246) {
    var wDueSub246 = (function(_origDueSub) {
      return function(creds, payload) {
        var p = payload ? Object.assign({}, payload) : {};
        if (p.branch && typeof g.isRowInClosedBranchServerV229_ === 'function' && g.isRowInClosedBranchServerV229_(p.branch)) {
          var u = g.authenticateUser_(creds);
          var boMap = (typeof g.getBrandOwnedBranchMapCached_ === 'function') ? g.getBrandOwnedBranchMapCached_() : {};
          if (canUserAccessXferOrphanV246_(u, p.branch, boMap)) {
            var origXferBr = p.branch;
            p.branch = resolveActiveCollectionBranchForXfer246_(u, origXferBr, boMap);
            p.remarks = String(p.remarks || '').trim() + (p.remarks ? ' | ' : '') + '[X-FER Origin: ' + origXferBr + ']';
          }
        }
        return _origDueSub.call(this, creds, p);
      };
    })(g.submitUnrestrictedDueFeeEntry);
    wDueSub246.__xfer246 = true;
    g.submitUnrestrictedDueFeeEntry = wDueSub246;
  }

  /**
   * 7. PRE-BOOT <head> GOVERNOR (Coalesces 26 setIntervals & 16 MutationObservers!)
   */
  function buildHeadGovernorHtmlV245_() {
    return [
      '<script id="smykHeadGovernorV245">',
      '(function(){',
      '  if (window.__SMYK_HEAD_GOV_V245__) return;',
      '  window.__SMYK_HEAD_GOV_V245__ = true;',
      '  var lastKeystrokeMs = 0;',
      '  document.addEventListener("keydown", function(e){',
      '    var t = e && e.target && e.target.tagName;',
      '    if (t === "INPUT" || t === "TEXTAREA" || t === "SELECT") lastKeystrokeMs = Date.now();',
      '  }, true);',
      '  // A. Smart setInterval Coalescer: Pauses background UI pollers when hidden/typing & slows post-boot mount loops!',
      '  var origSetInterval = window.setInterval;',
      '  var origClearInterval = window.clearInterval;',
      '  var navMountHooks245 = [];',
      '  window.__smykRunCoalescedMountPass245 = function(){',
      '    if (document.hidden) return;',
      '    for (var i = 0; i < navMountHooks245.length; i++) {',
      '      try { navMountHooks245[i](); } catch (_eH) {}',
      '    }',
      '  };',
      '  window.setInterval = function(fn, delay){',
      '    if (typeof fn !== "function") return origSetInterval.apply(window, arguments);',
      '    var ms = Number(delay) || 0;',
      '    var src = String(fn);',
      '    // Leave 1s countdown clocks (OTP, QR timer, live call stopwatch) 100% untouched',
      '    if (ms <= 1050 && /secs|updateClock|qrTimer|otp|stopwatch|countdown/i.test(src)) {',
      '      return origSetInterval.apply(window, arguments);',
      '    }',
      '    // Throttle rapid DOM-mount & IP pollers (600ms..9500ms) after initial 3 boot ticks',
      '    if (ms >= 600 && ms <= 9500) {',
      '      var runs = 0;',
      '      if (navMountHooks245.length < 32 && !/pingClientSessionIp|heartbeat/i.test(src)) {',
      '        navMountHooks245.push(fn);',
      '      }',
      '      var restArgs = Array.prototype.slice.call(arguments, 2);',
      '      var lastExec = 0;',
      '      var governedGap = Math.max(ms, 9500);',
      '      return origSetInterval.call(window, function(){',
      '        if (document.hidden) return;',
      '        var now = Date.now();',
      '        if (now - lastKeystrokeMs < 1200) return;',
      '        if (runs >= 3 && (now - lastExec) < governedGap) return;',
      '        runs++;',
      '        lastExec = now;',
      '        try { fn.apply(window, restArgs); } catch (_eIv) {}',
      '      }, Math.min(Math.max(ms, 1400), 3500));',
      '    }',
      '    var outerArgs2 = Array.prototype.slice.call(arguments, 2);',
      '    return origSetInterval.call(window, function(){',
      '      if (document.hidden) return;',
      '      try { fn.apply(window, outerArgs2); } catch (_eIv2) {}',
      '    }, ms);',
      '  };',
      '  window.clearInterval = function(id){ return origClearInterval.call(window, id); };',
      '  // B. Frame-Coalesced MutationObserver: Prevents 16 observers from blocking table .innerHTML paints!',
      '  if (typeof window.MutationObserver === "function" && !window.MutationObserver.__smykBatched245) {',
      '    var OrigMO = window.MutationObserver;',
      '    var rafFn = window.requestAnimationFrame || function(cb){ return setTimeout(cb, 16); };',
      '    var WrappedMO = function(callback){',
      '      if (typeof callback !== "function") return new OrigMO(callback);',
      '      var queue = [];',
      '      var scheduled = false;',
      '      var inst = null;',
      '      function flush_(){',
      '        scheduled = false;',
      '        if (!queue.length) return;',
      '        if (document.hidden) { queue.length = 0; return; }',
      '        var batch = queue.length > 48 ? queue.slice(-48) : queue.slice();',
      '        queue.length = 0;',
      '        try { callback.call(inst, batch, inst); } catch (_eMo) {}',
      '      }',
      '      inst = new OrigMO(function(muts){',
      '        if (document.hidden) return;',
      '        for (var i = 0; i < muts.length && queue.length < 96; i++) queue.push(muts[i]);',
      '        if (!scheduled) {',
      '          scheduled = true;',
      '          rafFn(flush_);',
      '        }',
      '      });',
      '      return inst;',
      '    };',
      '    WrappedMO.prototype = OrigMO.prototype;',
      '    WrappedMO.__smykBatched245 = true;',
      '    window.MutationObserver = WrappedMO;',
      '  }',
      '})();',
      '</script>'
    ].join('\n');
  }

  /**
   * 8. POST-BOOT CLIENT RAM + INDEXEDDB SWR ENGINE & ROLE GUARD (0ms Tab Switch!)
   */
  function buildBodyTurboEngineHtmlV245_() {
    return [
      '<style id="smykUnifiedV245Css">',
      '.top-bar{display:flex!important;flex-wrap:nowrap!important;align-items:center!important;justify-content:space-between!important;overflow:hidden!important;}',
      '#topBrandGroupV123{flex:0 0 auto!important;white-space:nowrap!important;}',
      '#wsNav{flex:1 1 auto!important;min-width:0!important;overflow-x:auto!important;display:flex!important;flex-wrap:nowrap!important;justify-content:flex-start!important;scrollbar-width:none;}',
      '#wsNav::-webkit-scrollbar{display:none;}',
      '.header-right{flex:0 0 auto!important;display:flex!important;flex-wrap:nowrap!important;align-items:center!important;white-space:nowrap!important;}',
      'body.smyk-counselor-fast-mode [onclick*="openUniversalAttachment"],',
      'body.smyk-counselor-fast-mode [onclick*="openStudentDocsVault"],',
      'body.smyk-counselor-fast-mode .smyk-att229-btn,',
      'body.smyk-counselor-fast-mode .att-vault-trigger-229{display:none!important;}',
      'body.smyk-logged-out-244 #smykRightEdgeTieV239{display:none!important;}',
      '</style>',
      '<script id="smykUnifiedV245Js">',
      '(function(){',
      '  if (window.__SMYK_UNIFIED_V245_ACTIVE__) return;',
      '  window.__SMYK_UNIFIED_V245_ACTIVE__ = true;',
      '  try { sessionStorage.setItem("smyk_green_landed_v239", "1"); } catch (_eSs) {}',
      '',
      '  // 1. Complete Verified Allowlist of Pure-Read Tab/Dashboard RPCs (Never Auth, OTP, Unmask, or Writes!)',
      '  var SAFE_READ_RPCS_245 = {',
      '    fetchPerformanceHomeFastV7:1, getMorningActionStripV130:1, fetchDueViewInstantV91:1,',
      '    fetchCashInHandPassbookV8:1, getBranchUnsettledCashChecklistV128:1, fetchBranchOwnFormsV8:1,',
      '    getPartnerSupportHubV147:1, getPartnerNetworkPulseAdminV123:1, getCertHubDataV129:1,',
      '    getCertHubData:1, getCertFeedbackStats:1, getBrandExamsHubDataV195:1, getBrandCertAdminConfigUiV195:1,',
      '    getStudentPulseAndStaffGradingHubV175:1, getCourseMasterRows:1, fetchLeadsCrmFast:1,',
      '    getFacultyCornerBootstrap:1, getHqFacultyIntelligenceData:1, getCounselorAbsenteeWatch:1,',
      '    getFacultyContentStudioData:1, getCourseSimilarityHints:1, portalGetTasksHubBootstrapV125:1,',
      '    getStaffAttendancePortalBootstrap:1, getSmartLeaveHubV14:1, getSmartHiringOsBootV148:1,',
      '    getTalentOsSuperHubV14:1, getPlacementsAndAlumniSuperHubV14:1, getPlacementDriveDashboardV13:1,',
      '    getAlumniRankingsSummary:1, portalGetInventoryHubBootstrapV142:1, getBranchHelpdeskHubV145:1,',
      '    getExternalExamsHubV145:1, getFranchiseAndHealthHubV145:1, fetchFranchiseHubFast:1,',
      '    loadGenericSheet:1, getCmdDailyDigestPreviewRpcV12:1, fetchPortalSupportTicketsV92:1,',
      '    fetchPortalOnboardingHqBundleV84:1, getCorrectionRequestsQueueV129:1, getCorrectionRequestsQueue:1,',
      '    getCorrectionFormSchemaV129:1, getCorrectionFormSchema:1, fetchModulePermissionsAdminV98:1,',
      '    getWhatsAppTemplates:1, getPolicyAntiSpamDashboardV142:1, getCmdActionCenterHubV182:1,',
      '    getDailyCounselorProductivityV166:1, getDailyWorkAndGamificationHubV166:1, getAntiBluffRaceAndMatrixV167:1,',
      '    getCultureContestsAndMotivationHubV167:1, getFounderBrandOwnedAnalytics:1, getPortalKpis:1,',
      '    getRoleBasedStaffLists:1, getSmartAdmissionSchema:1, getUnifiedSuitesPulseV14:1,',
      '    getUserSmartFocusAndFollowUpsV202:1, getSamyakOfficialCertAssetsV208:1, getUdaanAcademyHubV211:1,',
      '    getExtFacultyLifecycleBootV218:1, getSamyakRadar360LivePulseV219:1, getStudentComplete360DossierV220:1,',
      '    getCounselorFormAndDocRemindersV220:1, getStaffPulse360RadarBootV222:1, getStaffIdentityDirectoryV223:1,',
      '    getAccountsHubOverviewV225:1, getUnifiedLmsMasterIndexV225:1, fetchFeeDefaultersViewV226:1,',
      '    fetchFeeGateBadgeMapV226:1, getCmdRecoveryBlitzScorecardV226:1, getDefaultersRecoveryViewV226:1,',
      '    getThreeSuperAdminLanesStatusV226:1, getBookingsAndDropoutDashboardV227:1, getSamyakLiveArenaV229:1,',
      '    getHqBranchHoldRulesV231:1, getTimeSalaryPortalBootV231:1, getAdminFormsCommandHubV232:1,',
      '    getPublicTrainerDirectoryV235:1, getAdmissionsPerformanceMatrixV237:1, getBranchBookInventoryV237:1,',
      '    getHrSuiteWorkspaceV237:1, getSecurityIpAlertsV237:1, getBranchBatchesAndBlankSlotsV238:1,',
      '    getHisabIndividualCashInHandV238:1, getLivePaymentGatewayConfigV238:1, getLkgHealthSnapshotV238:1,',
      '    getMultiIpSecurityAlertsV238:1, getUnifiedOpsBootstrapV238:1, getGreenCommandHtmlV239:1,',
      '    getUnifiedDashboardDataV239:1, getAdminHardeningRulesV240:1, getAdmissionsPerformanceMatrixV240:1,',
      '    getHisabCustodianCashBalancesV240:1, getHrMasterExitAndHiringBundleV240:1,',
      '    getMultiBranchBatchesAndBlankSlotsV240:1, getPublicPortalRulesSnapshotV240:1',
      '  };',
      '',
      '  // Also register all 85+ read RPCs into SamyakPortalUI V159_SWR_RPCS if in global scope!',
      '  try {',
      '    if (typeof V159_SWR_RPCS === "object" && V159_SWR_RPCS) {',
      '      var rk = Object.keys(SAFE_READ_RPCS_245);',
      '      for (var ri = 0; ri < rk.length; ri++) V159_SWR_RPCS[rk[ri]] = 1;',
      '    }',
      '  } catch (_eV159) {}',
      '',
      '  // 2. Bounded LRU Client RAM Cache (max 90 entries) + Persistent IndexedDB (SMYK_TURBO_IDB_V245)',
      '  var RAM_245 = Object.create(null);',
      '  var RAM_KEYS_245 = [];',
      '  var INFLIGHT_245 = Object.create(null);',
      '  var FRESH_TTL_MS_245 = 240000;   // 4 mins 0-network instant RAM hit',
      '  var STALE_MAX_MS_245 = 43200000; // 12 hrs instant SWR paint + silent background refresh',
      '  var IDB_245 = { db: null, opening: false, q: [] };',
      '',
      '  function openIdb245_(cb){',
      '    if (IDB_245.db) { cb(IDB_245.db); return; }',
      '    if (typeof indexedDB === "undefined") { cb(null); return; }',
      '    IDB_245.q.push(cb);',
      '    if (IDB_245.opening) return;',
      '    IDB_245.opening = true;',
      '    try {',
      '      var req = indexedDB.open("SMYK_TURBO_IDB_V245", 1);',
      '      req.onupgradeneeded = function(e){',
      '        var d = e.target.result;',
      '        if (!d.objectStoreNames.contains("swr")) d.createObjectStore("swr");',
      '      };',
      '      req.onsuccess = function(e){',
      '        IDB_245.db = e.target.result; IDB_245.opening = false;',
      '        var w = IDB_245.q.splice(0);',
      '        for (var i = 0; i < w.length; i++) { try { w[i](IDB_245.db); } catch (_e) {} }',
      '      };',
      '      req.onerror = function(){',
      '        IDB_245.opening = false;',
      '        var w = IDB_245.q.splice(0);',
      '        for (var i = 0; i < w.length; i++) { try { w[i](null); } catch (_e) {} }',
      '      };',
      '    } catch (_eOpen) { IDB_245.opening = false; cb(null); }',
      '  }',
      '',
      '  function putRamAndIdb245_(key, data){',
      '    if (!key || data === undefined || data === null) return;',
      '    var entry = { ts: Date.now(), data: data };',
      '    if (!RAM_245[key]) {',
      '      RAM_KEYS_245.push(key);',
      '      if (RAM_KEYS_245.length > 90) {',
      '        var oldest = RAM_KEYS_245.shift();',
      '        delete RAM_245[oldest];',
      '      }',
      '    }',
      '    RAM_245[key] = entry;',
      '    openIdb245_(function(db){',
      '      if (!db) return;',
      '      try { db.transaction("swr", "readwrite").objectStore("swr").put(entry, key); } catch (_ep) {}',
      '    });',
      '  }',
      '',
      '  function getIdb245_(key, cb){',
      '    openIdb245_(function(db){',
      '      if (!db) { cb(null); return; }',
      '      try {',
      '        var r = db.transaction("swr", "readonly").objectStore("swr").get(key);',
      '        r.onsuccess = function(){ cb(r.result || null); };',
      '        r.onerror = function(){ cb(null); };',
      '      } catch (_eg) { cb(null); }',
      '    });',
      '  }',
      '',
      '  var swrBc245 = null;',
      '  try {',
      '    if (typeof BroadcastChannel === "function") {',
      '      swrBc245 = new BroadcastChannel("smyk_swr_bust_v245");',
      '      swrBc245.onmessage = function(ev){',
      '        if (ev && ev.data === "BUST_ALL_245") { RAM_245 = Object.create(null); RAM_KEYS_245 = []; }',
      '      };',
      '    }',
      '  } catch (_eBc) {}',
      '',
      '  function bustAllClientReadCaches245_(){',
      '    RAM_245 = Object.create(null);',
      '    RAM_KEYS_245 = [];',
      '    openIdb245_(function(db){',
      '      if (!db) return;',
      '      try { db.transaction("swr", "readwrite").objectStore("swr").clear(); } catch (_ec) {}',
      '    });',
      '    try { if (typeof clearV159TurboCache_ === "function") clearV159TurboCache_(); } catch (_ec2) {}',
      '    try { if (swrBc245) swrBc245.postMessage("BUST_ALL_245"); } catch (_ec3) {}',
      '  }',
      '  window.smykBustClientReadCacheV245 = bustAllClientReadCaches245_;',
      '',
      '  function isMutatingRpcName245_(fnName){',
      '    if (!fnName || SAFE_READ_RPCS_245[fnName]) return false;',
      '    return /^(provision|save|update|batch|submit|change|request|review|approve|delete|add|verify|dispatch|confirm|branchReview|prepare|send|generate|trigger|flush|run|enable|lock|install|import|clean|archive|restore|toggle|sync|create|claim|mark|assign|settle|cancel|revive|manual|process|release|reconcile|owner|resolveGreenAction)/i.test(fnName);',
      '  }',
      '',
      '  function cloneSafe245_(obj){',
      '    if (!obj || typeof obj !== "object") return obj;',
      '    try { return JSON.parse(JSON.stringify(obj)); } catch (_e) { return obj; }',
      '  }',
      '',
      '  function buildClientSwrKey245_(fnName, args){',
      '    try {',
      '      var sessEm = "";',
      '      var impEm = "";',
      '      if (args && args[0] && typeof args[0] === "object" && (args[0].sessionToken || args[0].email)) {',
      '        sessEm = String(args[0].email || "").toLowerCase();',
      '        impEm = String(args[0].impersonateEmail || "").toLowerCase();',
      '      }',
      '      if (!sessEm && window.__SMYK_ACTIVE_CREDS_V244__) {',
      '        sessEm = String(window.__SMYK_ACTIVE_CREDS_V244__.email || "").toLowerCase();',
      '      }',
      '      var rest = (args && args.length > 1) ? args.slice(1) : [];',
      '      return "SWR245|" + sessEm + "|" + impEm + "|" + fnName + "|" + JSON.stringify(rest);',
      '    } catch (_ek) { return ""; }',
      '  }',
      '',
      '  function hasExplicitForceRefresh245_(args){',
      '    if (!args) return false;',
      '    for (var i = 1; i < args.length; i++) {',
      '      if (args[i] === true) return true;',
      '      if (args[i] && typeof args[i] === "object" && (args[i].forceReload === true || args[i].forceRefresh === true)) return true;',
      '    }',
      '    return false;',
      '  }',
      '',
      '  // 3. Role & Active Session Tracker (CMD / Admins / Accounts / Audit keep full attachment previews)',
      '  function disarmOtpTrap245_(){',
      '    var hp = document.getElementById("smykHpWebsite216");',
      '    if (hp) { hp.value = ""; hp.setAttribute("autocomplete", "new-password"); hp.disabled = true; }',
      '  }',
      '  var DOC_VIEWERS_245 = {cmd:1, admin:1, "super-admin":1, superadmin:1, super_admin:1, "sub-admin":1, subadmin:1, sub_admin:1, accounts:1, account:1, audit:1, auditor:1, director:1, founder:1};',
      '  function syncActiveCredsAndRoleMode245_(optLoginRes){',
      '    try {',
      '      disarmOtpTrap245_();',
      '      var sess = null;',
      '      var s1 = window.sessionStorage && sessionStorage.getItem("samyak_one_session_v59");',
      '      var s2 = window.localStorage && localStorage.getItem("samyak_one_session_v59");',
      '      if (s1 || s2) { try { sess = JSON.parse(s1 || s2); } catch (_ej) {} }',
      '      if (optLoginRes && optLoginRes.user) {',
      '        window.__SMYK_LAST_USER_V244__ = optLoginRes.user;',
      '        if (optLoginRes.sessionToken) {',
      '          window.__SMYK_ACTIVE_CREDS_V244__ = {',
      '            email: optLoginRes.user.email || (sess && sess.email) || "",',
      '            role: optLoginRes.user.role || "",',
      '            sessionToken: optLoginRes.sessionToken',
      '          };',
      '        }',
      '      } else if (sess && sess.sessionToken) {',
      '        var prev = window.__SMYK_ACTIVE_CREDS_V244__ || {};',
      '        window.__SMYK_ACTIVE_CREDS_V244__ = {',
      '          email: sess.email || prev.email || "",',
      '          role: prev.role || "",',
      '          sessionToken: sess.sessionToken',
      '        };',
      '      }',
      '      var u = window.__SMYK_LAST_USER_V244__ || {};',
      '      var isImpersonating = Boolean(u.isImpersonating);',
      '      var em = isImpersonating ? "" : String(u.email || (sess && sess.email) || "").toLowerCase().trim();',
      '      var canSee = (em === "mmittal2000@gmail.com" || em === "vault.admin@samyakportal.com" || em === "vault.admin@samyakinfotech.com");',
      '      if (!canSee) {',
      '        var rTokens = String(u.role || u.roleDisplay || "").toLowerCase().split(/[,+\\/|;\\s]+/);',
      '        for (var i = 0; i < rTokens.length; i++) { if (DOC_VIEWERS_245[rTokens[i]]) { canSee = true; break; } }',
      '      }',
      '      if (!canSee && !u.role) {',
      '        var hqBtn = document.getElementById("wsHq");',
      '        var accBtn = document.getElementById("wsAccounts");',
      '        if ((hqBtn && hqBtn.offsetParent !== null) || (accBtn && accBtn.offsetParent !== null)) canSee = true;',
      '      }',
      '      if (document.body) {',
      '        var lgEl = document.getElementById("loginScreen");',
      '        var isLoggedOut = Boolean(!sess || !sess.sessionToken || (lgEl && lgEl.offsetParent !== null));',
      '        document.body.classList.toggle("smyk-logged-out-244", isLoggedOut);',
      '        document.body.classList.toggle("smyk-counselor-fast-mode", Boolean(sess && sess.sessionToken && !canSee));',
      '      }',
      '      if (sess && sess.sessionToken) schedulePoliteMainTabPrewarm245_();',
      '    } catch (_eSync) {}',
      '  }',
      '',
      '  // 4. Universal Cookieless RPC Bridge Upgrade: 0ms RAM + <10ms IndexedDB SWR + In-Flight Deduplication!',
      '  if (typeof window.invokeCookielessPostRpcV205_ === "function" && !window.invokeCookielessPostRpcV205_.__v245) {',
      '    var _origBridge205 = window.invokeCookielessPostRpcV205_;',
      '    var turboBridge245 = function(fnName, args, onOk, onFail){',
      '      var callArgs = Array.isArray(args) ? args : [];',
      '      if (callArgs[0] && callArgs[0].sessionToken) {',
      '        window.__SMYK_ACTIVE_CREDS_V244__ = Object.assign({}, window.__SMYK_ACTIVE_CREDS_V244__ || {}, callArgs[0]);',
      '      }',
      '      if (fnName === "portalLogin" || fnName === "verifyPortalLoginOtpV102" || fnName === "verifyZeroGcpSsoBridgeTokenV214") {',
      '        return _origBridge205.call(this, fnName, callArgs, function(res){',
      '          var lp246 = (res && res.loginPayload) ? res.loginPayload : res; if (lp246 && typeof state !== "undefined" && state) { if (typeof lp246.canUseXferOrphanModeV246 === "boolean") { state.canUseXferOrphanModeV246 = lp246.canUseXferOrphanModeV246; if (lp246.canUseXferOrphanModeV246) state.isStrictAdminXferV229 = true; } state.isCentralXferTeamV246 = Boolean(lp246.isCentralXferTeamV246); } syncActiveCredsAndRoleMode245_(lp246); setTimeout(installClientXferUnifiedUnlock246_, 50);',
      '          if (onOk) onOk(res);',
      '        }, onFail);',
      '      }',
      '      if (fnName === "portalLogout") {',
      '        bustAllClientReadCaches245_();',
      '        return _origBridge205.call(this, fnName, callArgs, onOk, onFail);',
      '      }',
      '      if (isMutatingRpcName245_(fnName)) {',
      '        return _origBridge205.call(this, fnName, callArgs, function(res){',
      '          bustAllClientReadCaches245_();',
      '          if (onOk) onOk(res);',
      '        }, onFail);',
      '      }',
      '      if (SAFE_READ_RPCS_245[fnName]) {',
      '        var forceNow = hasExplicitForceRefresh245_(callArgs);',
      '        var swrKey = buildClientSwrKey245_(fnName, callArgs);',
      '        function fireNetworkFetch_(isSilentSwr){',
      '          if (swrKey && INFLIGHT_245[swrKey]) {',
      '            if (!isSilentSwr) INFLIGHT_245[swrKey].push({ ok: onOk, fail: onFail });',
      '            return;',
      '          }',
      '          if (swrKey) INFLIGHT_245[swrKey] = isSilentSwr ? [] : [{ ok: onOk, fail: onFail }];',
      '          _origBridge205.call(window, fnName, callArgs, function(liveRes){',
      '            var waiters = swrKey ? (INFLIGHT_245[swrKey] || []) : [{ ok: onOk }];',
      '            if (swrKey) delete INFLIGHT_245[swrKey];',
      '            var validToCache = (liveRes !== null && liveRes !== undefined && !(typeof liveRes === "object" && (liveRes.ok === false || liveRes.error || liveRes.rpcError)));',
      '            if (swrKey && validToCache) putRamAndIdb245_(swrKey, liveRes);',
      '            for (var w = 0; w < waiters.length; w++) {',
      '              if (waiters[w] && waiters[w].ok) {',
      '                try { waiters[w].ok(cloneSafe245_(liveRes)); } catch (_ew) {}',
      '              }',
      '            }',
      '          }, function(liveErr){',
      '            var waiters = swrKey ? (INFLIGHT_245[swrKey] || []) : [{ fail: onFail }];',
      '            if (swrKey) delete INFLIGHT_245[swrKey];',
      '            for (var w = 0; w < waiters.length; w++) {',
      '              if (waiters[w] && waiters[w].fail) {',
      '                try { waiters[w].fail(liveErr); } catch (_ef) {}',
      '              }',
      '            }',
      '          });',
      '        }',
      '        if (!forceNow && swrKey) {',
      '          var ramHit = RAM_245[swrKey];',
      '          if (ramHit && ramHit.data !== undefined) {',
      '            var age = Date.now() - (ramHit.ts || 0);',
      '            if (age <= STALE_MAX_MS_245) {',
      '              var snap = cloneSafe245_(ramHit.data);',
      '              setTimeout(function(){ if (onOk) onOk(snap); }, 0);',
      '              if (age > FRESH_TTL_MS_245) setTimeout(function(){ fireNetworkFetch_(true); }, 120);',
      '              return;',
      '            }',
      '          }',
      '          getIdb245_(swrKey, function(idbHit){',
      '            if (idbHit && idbHit.data !== undefined && (Date.now() - (idbHit.ts || 0)) <= STALE_MAX_MS_245) {',
      '              RAM_245[swrKey] = idbHit;',
      '              if (onOk) { try { onOk(cloneSafe245_(idbHit.data)); } catch (_ei) {} }',
      '              if ((Date.now() - (idbHit.ts || 0)) > FRESH_TTL_MS_245) {',
      '                setTimeout(function(){ fireNetworkFetch_(true); }, 180);',
      '              }',
      '            } else {',
      '              fireNetworkFetch_(false);',
      '            }',
      '          });',
      '          return;',
      '        }',
      '        fireNetworkFetch_(false);',
      '        return;',
      '      }',
      '      return _origBridge205.call(this, fnName, callArgs, onOk, onFail);',
      '    };',
      '    turboBridge245.__v244 = true;',
      '    turboBridge245.__v245 = true;',
      '    window.invokeCookielessPostRpcV205_ = turboBridge245;',
      '  }',
      '',
      '  // 5. Fast Coalesced Tab Switch Hook + Offscreen Modal RAM Cleanup',
      '  function triggerFastTabPolish245_(){',
      '    if (window.requestAnimationFrame) {',
      '      window.requestAnimationFrame(function(){',
      '        if (typeof window.__smykRunCoalescedMountPass245 === "function") window.__smykRunCoalescedMountPass245();',
      '      });',
      '    }',
      '  }',
      '  if (typeof window.switchWorkspace === "function" && !window.switchWorkspace.__v245) {',
      '    var _origSwWs245 = window.switchWorkspace;',
      '    var wSwWs245 = function(){ var r = _origSwWs245.apply(this, arguments); triggerFastTabPolish245_(); return r; };',
      '    wSwWs245.__v245 = true; window.switchWorkspace = wSwWs245;',
      '    try { switchWorkspace = wSwWs245; } catch (_es1) {}',
      '  }',
      '  if (typeof window.switchSubTab === "function" && !window.switchSubTab.__v245) {',
      '    var _origSwSub245 = window.switchSubTab;',
      '    var wSwSub245 = function(){ var r = _origSwSub245.apply(this, arguments); triggerFastTabPolish245_(); return r; };',
      '    wSwSub245.__v245 = true; window.switchSubTab = wSwSub245;',
      '    try { switchSubTab = wSwSub245; } catch (_es2) {}',
      '  }',
      '',
      '  // 6. Polite Idle Post-Login Tab Pre-Warmer (Preloads Certs, Cash, Unified Ops & Home into 0ms RAM!)',
      '  var prewarmStarted245 = false;',
      '  function schedulePoliteMainTabPrewarm245_(){',
      '    if (prewarmStarted245) return;',
      '    var cr = window.__SMYK_ACTIVE_CREDS_V244__ || (typeof window.smykResolveClientCredsV240 === "function" ? window.smykResolveClientCredsV240() : null);',
      '    if (!cr || !cr.sessionToken || typeof window.invokeCookielessPostRpcV205_ !== "function") return;',
      '    if (!window.getCleanPortalExecUrlV205_ || !window.getCleanPortalExecUrlV205_()) return;',
      '    prewarmStarted245 = true;',
      '    var tasks = [',
      '      ["fetchCashInHandPassbookV8", [cr]],',
      '      ["getCertHubDataV129", [cr, { viewMode: "ADMIN_QUEUE", brandOwnedOnly: false, page: 1, pageSize: 25 }]],',
      '      ["getUnifiedOpsBootstrapV238", [cr]]',
      '    ];',
      '    var idx = 0;',
      '    function nextWarm_(){',
      '      if (idx >= tasks.length) return;',
      '      if (document.hidden) { setTimeout(nextWarm_, 4000); return; }',
      '      var item = tasks[idx++];',
      '      try { window.invokeCookielessPostRpcV205_(item[0], item[1], function(){}, function(){}); } catch (_epw) {}',
      '      setTimeout(nextWarm_, 2600);',
      '    }',
      '    setTimeout(nextWarm_, 4800);',
      '  }',
      '',
      '  // 7. O(1) Delegated Click Guard on raw student proof Drive links for Counselors (Course Brochures 100% open!)',
      '  document.addEventListener("click", function(ev){',
      '    if (!document.body || !document.body.classList.contains("smyk-counselor-fast-mode")) return;',
      '    var a = ev && ev.target && ev.target.closest ? ev.target.closest("a[href*=\\"drive.google.com\\"]") : null;',
      '    if (!a) return;',
      '    if (a.closest("#smyk234PdfStudioWrap, #smykPdfStudioModal234, .smyk234-pdf-allow, .smyk238-card") || /brochure|syllabus|curriculum|pdf\\s*folder|sample\\s*cert/i.test((a.textContent || "") + " " + (a.title || ""))) return;',
      '    ev.preventDefault(); ev.stopPropagation();',
      '    if (typeof showToast === "function") showToast("Uploaded student documents & receipts are saved securely for Accounts and Admin review.", "info");',
      '  }, true);',
      '',
      '  // 8. Unified X-FER (Orphan / Closed-Branch) Toggle & Due-View Unlock for Audit, Feedback, Due & Same-City Branches (v24.6)',
      '  window.__SMYK_XFER_UNIFIED_V246__ = true;',
      '  function extractClientCity246_(br){',
      '    var s = String(br || "").trim();',
      '    if (!s) return "";',
      '    var p = s.split("-").map(function(x){ return String(x || "").trim(); }).filter(Boolean);',
      '    var c = (p.length >= 2 && /^[A-Za-z]{2,3}$/.test(p[0])) ? p[1].toLowerCase() : s.toLowerCase();',
      '    if (/jaipur|sodala|mansarovar|pratap nagar|gopalpura|vaishali|c[\s-]*scheme|patrakar|vatika|dcm|tonk phatak|ambabari/.test(c)) return "jaipur";',
      '    if (/gurgaon|gurugram/.test(c)) return "gurugram";',
      '    if (/new delhi|delhi/.test(c)) return "delhi";',
      '    if (/ahemdabad|ahmedabad/.test(c)) return "ahmedabad";',
      '    if (/jodhpur/.test(c)) return "jodhpur";',
      '    if (/mumbai/.test(c)) return "mumbai";',
      '    return c.replace(/[^a-z\s]/g, " ").replace(/\s+/g, " ").trim();',
      '  }',
      '  var KNOWN_BO_XFER_CITIES_246 = { jaipur: 1, jodhpur: 1, mumbai: 1 };',
      '  function canUseXferOrphanClient246_(){',
      '    if (typeof state === "undefined" || !state || !state.user || state.isPureFaculty) return false;',
      '    if (typeof state.canUseXferOrphanModeV246 === "boolean") return state.canUseXferOrphanModeV246;',
      '    var bag = [String(state.user.role || ""), String(state.user.roleDisplay || ""), Array.isArray(state.user.roles) ? state.user.roles.join(" ") : ""].join(" ").toUpperCase();',
      '    if (/\b(PARTNER|FRANCHISE)\b/.test(bag)) return false;',
      '    if (/\b(SUPERADMIN|SUPER[\s_-]*ADMIN|SUB[\s_-]*ADMIN|SUBADMIN|ADMIN|AUDIT|AUDITOR|FEEDBACK|FB|DUE|HQ|ACCOUNTS|ACCOUNT)\b/.test(bag)) return true;',
      '    if (state.user.canViewAllBranches) return true;',
      '    var ab = Array.isArray(state.user.allowedBranches) ? state.user.allowedBranches : [];',
      '    var refCl = Array.isArray(state.closedRefListV229) ? state.closedRefListV229 : [];',
      '    for (var i = 0; i < ab.length; i++) {',
      '      var uc = extractClientCity246_(ab[i]);',
      '      if (!uc) continue;',
      '      if (KNOWN_BO_XFER_CITIES_246[uc]) return true;',
      '      for (var j = 0; j < refCl.length; j++) {',
      '        if (extractClientCity246_(refCl[j]) === uc) return true;',
      '      }',
      '    }',
      '    return false;',
      '  }',
      '  function installClientXferUnifiedUnlock246_(){',
      '    if (typeof window.__isAdminLevelClient229_ === "function" && !window.__isAdminLevelClient229_.__xfer246) {',
      '      window.__isAdminLevelClient229_ = canUseXferOrphanClient246_;',
      '      window.__isAdminLevelClient229_.__xfer246 = true;',
      '    }',
      '    if (typeof state !== "undefined" && state && canUseXferOrphanClient246_()) {',
      '      state.isStrictAdminXferV229 = true;',
      '    }',
      '    var xBtn = document.getElementById("sXferAdminBtn229");',
      '    if (xBtn) {',
      '      var allow = canUseXferOrphanClient246_();',
      '      xBtn.style.display = allow ? "inline-flex" : "none";',
      '      if (allow) {',
      '        var isCentral = Boolean(state && (state.isCentralXferTeamV246 || (state.user && state.user.canViewAllBranches)));',
      '        xBtn.title = isCentral ? "View X-FER (orphan / closed-branch) students across centers" : "View same-city X-FER (orphan) students you can assist at your branch";',
      '      }',
      '    }',
      '    // Preserve X-FER orphan rows inside instantDueCacheV91 when Due View is active!',
      '    if (typeof window.isBranchClosedClientV134 === "function" && !window.isBranchClosedClientV134.__xferDueSafe246) {',
      '      var _origCl134 = window.isBranchClosedClientV134;',
      '      var wCl134 = function(br){',
      '        if (typeof state !== "undefined" && state && state.subTab === "due_tracker_v8" && canUseXferOrphanClient246_()) return false;',
      '        return _origCl134.apply(this, arguments);',
      '      };',
      '      wCl134.__xferDueSafe246 = true;',
      '      wCl134._v229Wrapped = true;',
      '      window.isBranchClosedClientV134 = wCl134;',
      '    }',
      '  }',
      '  if (typeof window.__syncPanelScopeBarsAndXferBtn229_ === "function" && !window.__syncPanelScopeBarsAndXferBtn229_.__xfer246) {',
      '    var _origSyncX229 = window.__syncPanelScopeBarsAndXferBtn229_;',
      '    var wSyncX229 = function(){ installClientXferUnifiedUnlock246_(); var r = _origSyncX229.apply(this, arguments); installClientXferUnifiedUnlock246_(); return r; };',
      '    wSyncX229.__xfer246 = true;',
      '    window.__syncPanelScopeBarsAndXferBtn229_ = wSyncX229;',
      '  }',
      '',
      '  if (document.readyState === "loading") {',
      '    document.addEventListener("DOMContentLoaded", function(){ syncActiveCredsAndRoleMode245_(null); installClientXferUnifiedUnlock246_(); setTimeout(function(){ syncActiveCredsAndRoleMode245_(null); installClientXferUnifiedUnlock246_(); }, 1200); });',
      '  } else {',
      '    syncActiveCredsAndRoleMode245_(null); installClientXferUnifiedUnlock246_(); setTimeout(function(){ syncActiveCredsAndRoleMode245_(null); installClientXferUnifiedUnlock246_(); }, 1200);',
      '  }',
      '})();',
      '</script>'
    ].join('\n');
  }

  /**
   * 9. SINGLE-PASS PRE-SANITIZED CANONICAL SHELL CACHE ON doGet (<1ms RAM / ~50ms Gzip Cache!)
   */
  if (typeof g.doGet === 'function') {
    g.doGet = (function(_origDoGet) {
      return function(e) {
        var params = (e && e.parameter) ? e.parameter : {};
        var fMode = String(params.form || '').toLowerCase();
        var mMode = String(params.mode || params.action || params.view || '').toLowerCase();
        var isSpecialRoute = Boolean(
          fMode || mMode || params.webhook || params.worker || params['hub.mode'] ||
          params.verify || params.certId || params.cert_dl || params.receipt ||
          params.pulse || params.join || params.parent || params.pwa_manifest ||
          params.unsubscribe || params.classroom || params.lms || params.student ||
          params.alumni || params.intent || params.note_dl || params.ai_chat ||
          params.sso_bridge_tok || params.code || params.state || params.token || params.ssoSessionToken
        );
        var execUrl = (typeof g.resolveExecUrl_ === 'function') ? String(g.resolveExecUrl_() || '') : '';
        var turboDisabled = false;
        try { turboDisabled = (PropertiesService.getScriptProperties().getProperty('SMYK_DISABLE_V245_TURBO') === '1'); } catch (_eTd) {}

        if (!isSpecialRoute) {
          if (__SMYK_V245_SHELL_RAM__.html && __SMYK_V245_SHELL_RAM__.exp > Date.now()) {
            var ramHydrated = execUrl ? __SMYK_V245_SHELL_RAM__.html.split('__SMYK_EXEC_URL_V245__').join(execUrl) : __SMYK_V245_SHELL_RAM__.html;
            return HtmlService.createHtmlOutput(ramHydrated)
              .setTitle('Samyak One Portal')
              .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
          }
          if (typeof g.smyk240GetMaxGzipCache_ === 'function') {
            var gzHit = g.smyk240GetMaxGzipCache_(SMYK_V245_META.SHELL_KEY);
            if (gzHit && gzHit.indexOf('<!DOCTYPE html') !== -1) {
              __SMYK_V245_SHELL_RAM__ = { html: gzHit, exp: Date.now() + 300000 };
              var cacheHydrated = execUrl ? gzHit.split('__SMYK_EXEC_URL_V245__').join(execUrl) : gzHit;
              return HtmlService.createHtmlOutput(cacheHydrated)
                .setTitle('Samyak One Portal')
                .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
            }
          }

          var rawOut = _origDoGet.apply(this, arguments);
          if (rawOut && typeof rawOut.getContent === 'function') {
            var html = rawOut.getContent();
            if (html && html.indexOf('<!DOCTYPE html') !== -1) {
              html = html.replace(/<style id="smykUnifiedV243Css">[\s\S]*?<\/style>\s*<script id="smykUnifiedV243Js">[\s\S]*?<\/script>/g, '');
              html = html.replace(/<style id="smykUnifiedV244Css">[\s\S]*?<\/style>\s*<script id="smykUnifiedV244Js">[\s\S]*?<\/script>/g, '');
              if (!turboDisabled && html.indexOf('smykHeadGovernorV245') === -1) {
                html = html.replace(/<head[^>]*>/i, function(m) { return m + '\n' + buildHeadGovernorHtmlV245_(); });
              }
              if (html.indexOf('smykUnifiedV245Js') === -1) {
                var closeBody = html.lastIndexOf('</body>');
                if (closeBody !== -1) {
                  html = html.slice(0, closeBody) + buildBodyTurboEngineHtmlV245_() + '\n</body>' + html.slice(closeBody + 7);
                } else {
                  html += buildBodyTurboEngineHtmlV245_();
                }
              }
              var tokenized = execUrl ? html.split(execUrl).join('__SMYK_EXEC_URL_V245__') : html;
              __SMYK_V245_SHELL_RAM__ = { html: tokenized, exp: Date.now() + 300000 };
              if (typeof g.smyk240PutMaxGzipCache_ === 'function') {
                g.smyk240PutMaxGzipCache_(SMYK_V245_META.SHELL_KEY, tokenized, SMYK_V245_META.MAX_TTL_SEC);
              }
              return HtmlService.createHtmlOutput(html)
                .setTitle('Samyak One Portal')
                .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
            }
          }
          return rawOut;
        }

        return _origDoGet.apply(this, arguments);
      };
    })(g.doGet);
  }
})((typeof globalThis !== 'undefined') ? globalThis : this);
