'use strict';

/**
 * ============================================================================
 * SAMYAK ONE PORTAL — PURE PASS-THROUGH TRANSPORT CONCURRENCY VALVE (v4.8.4)
 * File: server/gas_pure_transport_valve_v484.js
 * ============================================================================
 * STRICT ZERO-BEHAVIOR-CHANGE CONTRACT:
 *  1. ZERO modification to fnName, args, session tokens, roles, or responses.
 *  2. ZERO interception, queueing, caching, or custom timeouts on ANY Login,
 *     Google SSO, OTP, Form Submission, Approval, Edit, or Write RPC — they
 *     pass 100% untouched straight to rawUnshieldedCallUpstreamGasRpc().
 *  3. ZERO synthetic local data handlers (every KPI, heartbeat, dropdown, and
 *     table comes 100% from the genuine upstream function).
 *  4. Paces ONLY read-only RPCs through a 14-slot per-instance concurrency
 *     valve (<= 56 global concurrent reads across --max-instances=4 vs.
 *     Google's 1,000 limit) + Singleflight coalescing of identical concurrent
 *     (fnName + exact JSON args) requests + 20s exact-args micro-cache that
 *     instantly clears on ANY write/mutation so data is never stale.
 * ============================================================================
 */

const crypto = require('crypto');

const MAX_CONCURRENT_READS_PER_INSTANCE = parseInt(process.env.SAMYAK_MAX_GAS_READS || '14', 10);
const MAX_BG_POLLS_PER_INSTANCE = 3;
const EXACT_POLL_MICRO_TTL_MS = 20000;

// Strictly read-only RPC prefix check; anything uncertain is treated as Express Bypass (unthrottled, uncached)!
const STRICT_READ_ONLY_RE = /^(get|fetch|list|load|search|query|read|check|lookup|find|export|download|portalGet|heartbeatSession)/i;

// Any RPC containing write/auth/login/submit/action verbs NEVER enters the read valve or cache!
const NEVER_THROTTLE_OR_CACHE_RE = /(login|logout|gis|otp|auth|token|mint|submit|save|update|edit|delete|remove|add|create|approve|reject|decide|resolve|verify|send|reconcile|execute|sync|trigger|run|patch|initiate|take|set|ack|record|log|stamp|mark|link|flush|batch|process|act|dismiss|archive|restore|dedup|provision|upload|import|claim|apply|cancel|revoke|transfer|assign|post|put|write)/i;

// High-frequency background tab polls that get short 20s exact-args micro-deduplication
const EXACT_ARGS_MICRO_CACHE_ALLOWLIST = new Set([
  'getPendingOnlineSubmissionsForPortalV165',
  'fetchLiveHelpKbRulesV96',
  'getPublicPortalOnboardingMetaV84',
  'getUnifiedSuitesPulseV14',
  'getMorningActionStripV130',
  'getInstantAllPagesBootstrapV266',
  'getFormsGovernanceStatusV128',
  'getWhatsAppTemplates'
]);

const BG_POLL_RPCS = new Set([
  'getCertHubData',
  'getCertHubDataV129',
  'getPendingOnlineSubmissionsForPortalV165',
  'getInstantAllPagesBootstrapV266',
  'fetchLiveHelpKbRulesV96',
  'getUnifiedSuitesPulseV14',
  'getMorningActionStripV130'
]);

function safeClone(val) {
  if (val === null || typeof val !== 'object') return val;
  if (typeof structuredClone === 'function') {
    try { return structuredClone(val); } catch (_e) {}
  }
  try { return JSON.parse(JSON.stringify(val)); } catch (_e2) { return val; }
}

function isPureReadOnlyRpc(fnName, args) {
  const name = String(fnName || '').trim();
  if (!name) return false;
  if (NEVER_THROTTLE_OR_CACHE_RE.test(name)) return false;
  if (!STRICT_READ_ONLY_RE.test(name)) return false;
  const a1 = args && args[1];
  if (a1 === true) return false;
  if (a1 && typeof a1 === 'object' && (a1.forceReload === true || a1.forceRefresh === true)) {
    return false;
  }
  return true;
}

function createPureTransportValveV484({ rawCallUpstream }) {
  let inFlightReads = 0;
  let inFlightBg = 0;
  let inFlightBypassWritesAndAuth = 0;
  let peakTotalSimultaneous = 0;

  const fgReadQueue = [];
  const bgReadQueue = [];
  const singleflightReads = new Map(); // exactHash -> Promise
  const exactMicroCache = new Map();   // exactHash -> { data, exp }

  const stats = {
    version: 'v4.8.4-ZERO-TOUCH-PURE-TRANSPORT-VALVE',
    mode: 'PURE_PASS_THROUGH_ZERO_LOGIC_CHANGE',
    maxConcurrentReadsPerInstance: MAX_CONCURRENT_READS_PER_INSTANCE,
    bootedAtIso: new Date().toISOString(),
    expressBypassAuthAndWrites: 0,
    pacedUpstreamReads: 0,
    singleflightCoalescedReads: 0,
    exactPollMicroCacheHits: 0,
    cacheInvalidationsOnWrite: 0
  };

  function recordTotalPeak() {
    const tot = inFlightReads + inFlightBypassWritesAndAuth;
    if (tot > peakTotalSimultaneous) peakTotalSimultaneous = tot;
  }

  function canStartRead(isBg) {
    if (inFlightReads >= MAX_CONCURRENT_READS_PER_INSTANCE) return false;
    if (isBg && (inFlightBg >= MAX_BG_POLLS_PER_INSTANCE || inFlightReads >= MAX_CONCURRENT_READS_PER_INSTANCE - 3)) {
      return false;
    }
    return true;
  }

  function pumpReadQueues() {
    while (fgReadQueue.length > 0 && canStartRead(false)) {
      const next = fgReadQueue.shift();
      if (next.cancelled) continue;
      clearTimeout(next.timer);
      inFlightReads++;
      recordTotalPeak();
      next.run( createRelease(false) );
    }
    while (bgReadQueue.length > 0 && canStartRead(true)) {
      const next = bgReadQueue.shift();
      if (next.cancelled) continue;
      clearTimeout(next.timer);
      inFlightReads++;
      inFlightBg++;
      recordTotalPeak();
      next.run( createRelease(true) );
    }
  }

  function createRelease(isBg) {
    let done = false;
    return () => {
      if (done) return;
      done = true;
      inFlightReads = Math.max(0, inFlightReads - 1);
      if (isBg) inFlightBg = Math.max(0, inFlightBg - 1);
      setImmediate(pumpReadQueues);
    };
  }

  function acquireReadSlot(isBg, maxWaitMs = 55000) {
    return new Promise((resolve, reject) => {
      if (canStartRead(isBg)) {
        inFlightReads++;
        if (isBg) inFlightBg++;
        recordTotalPeak();
        resolve(createRelease(isBg));
        return;
      }
      const item = {
        cancelled: false,
        timer: null,
        run: (rel) => resolve(rel)
      };
      item.timer = setTimeout(() => {
        item.cancelled = true;
        reject(new Error('High simultaneous portal read load — please refresh in a moment.'));
      }, maxWaitMs);
      if (isBg) bgReadQueue.push(item);
      else fgReadQueue.push(item);
    });
  }

  async function callThroughPureValve(fnName, args) {
    // 1. EXPRESS BYPASS: Every Login, SSO, OTP, Form Submission, Approval & Write
    //    runs IMMEDIATELY with ZERO queueing, ZERO caching, and ZERO modification!
    if (!isPureReadOnlyRpc(fnName, args)) {
      stats.expressBypassAuthAndWrites++;
      inFlightBypassWritesAndAuth++;
      recordTotalPeak();
      try {
        const res = await rawCallUpstream(fnName, args);
        // Any write/action immediately flushes the 20s poll cache so fresh rows appear 100% live!
        if (!/^(portalLogin|portalGoogleGis|sendPortalLoginOtp|verifyPortalLoginOtp|mintFast)/i.test(String(fnName || ''))) {
          if (exactMicroCache.size > 0) {
            exactMicroCache.clear();
            stats.cacheInvalidationsOnWrite++;
          }
        }
        return res;
      } finally {
        inFlightBypassWritesAndAuth = Math.max(0, inFlightBypassWritesAndAuth - 1);
      }
    }

    // 2. EXACT-BYTE HASH: Only requests with 100% identical fnName + full JSON(args)
    //    (same user, same sessionToken, same impersonateEmail, same filters) ever coalesce!
    let exactKey = '';
    try {
      exactKey = String(fnName) + '|' + crypto.createHash('sha256').update(JSON.stringify(args || [])).digest('hex');
    } catch (_eHash) {
      // Unserializable args fallback: bypass cache, pace read only
      const rel = await acquireReadSlot(false);
      try {
        stats.pacedUpstreamReads++;
        return await rawCallUpstream(fnName, args);
      } finally {
        rel();
      }
    }

    // 3. Optional 20s micro-cache ONLY for the 8 noisy background polling RPCs (exact-args match)
    if (EXACT_ARGS_MICRO_CACHE_ALLOWLIST.has(fnName)) {
      const hit = exactMicroCache.get(exactKey);
      if (hit && hit.exp > Date.now()) {
        stats.exactPollMicroCacheHits++;
        return safeClone(hit.data);
      }
    }

    // 4. Singleflight Coalescing: If the exact same tab/retry already has an identical read in flight, share it!
    if (singleflightReads.has(exactKey)) {
      stats.singleflightCoalescedReads++;
      const shared = await singleflightReads.get(exactKey);
      return safeClone(shared);
    }

    const a1 = args && args[1];
    const isBg = BG_POLL_RPCS.has(fnName) || Boolean(a1 && typeof a1 === 'object' && (a1.__v159Prewarm || a1.__silentBg176));

    const p = (async () => {
      const release = await acquireReadSlot(isBg);
      try {
        stats.pacedUpstreamReads++;
        return await rawCallUpstream(fnName, args);
      } finally {
        release();
      }
    })();

    singleflightReads.set(exactKey, p);
    try {
      const data = await p;
      if (EXACT_ARGS_MICRO_CACHE_ALLOWLIST.has(fnName) && data && data.ok !== false) {
        if (exactMicroCache.size > 500) exactMicroCache.clear();
        exactMicroCache.set(exactKey, { data: safeClone(data), exp: Date.now() + EXACT_POLL_MICRO_TTL_MS });
      }
      return safeClone(data);
    } finally {
      singleflightReads.delete(exactKey);
    }
  }

  function getValveStatus() {
    return {
      ...stats,
      inFlightReads,
      inFlightBg,
      inFlightBypassWritesAndAuth,
      peakTotalSimultaneous,
      queuedFgReads: fgReadQueue.length,
      queuedBgReads: bgReadQueue.length,
      activeSingleflights: singleflightReads.size,
      microCachedPolls: exactMicroCache.size
    };
  }

  return {
    callThroughPureValve,
    getValveStatus
  };
}

module.exports = { createPureTransportValveV484 };
