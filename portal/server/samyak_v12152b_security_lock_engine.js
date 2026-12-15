'use strict';
/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.52b — SURGICAL SECURITY LOCK (zero UI change)
 *
 *  1. /health and /health/deep: public liveness payload is scrubbed of personal data —
 *     editor / owner / recipient lists become counts and any email-shaped text is redacted.
 *  2. /api/v53/* GET / HEAD: verified session or a dedicated server key. The Cloudflare
 *     origin key is NOT enough on its own: Cloudflare injects it on every proxied request,
 *     so it proves the edge, not the caller. Meta `hub.challenge` verification stays open.
 *     (POST / PUT / PATCH / DELETE keep the v12.1.38 / v12.1.49 post-auth lock unchanged.)
 *  3. /api/v970/mm/* and /api/v1/estate/*: verified session required (401 otherwise), so an
 *     anonymous spoofed ?email= / x-samyak-user can no longer resolve the MM owner tier; the
 *     real identity is pinned to the session (View-As stays DENIED by the resolver).
 * ============================================================================ */
const crypto = require('crypto');

const VER_V12152B = 'v12.1.52b';

function cleanStr(v) { return v == null ? '' : String(v).trim(); }

function timingSafeEqV12152b(a, b) {
  const x = Buffer.from(String(a || ''), 'utf8');
  const y = Buffer.from(String(b || ''), 'utf8');
  if (!x.length || x.length !== y.length) return false;
  try { return crypto.timingSafeEqual(x, y); } catch (_e) { return false; }
}

// ---------------------------------------------------------------------------- 1. /health scrub
// Strict email shape: the TLD must be letters, so labels such as `Chirp3-HD@1.14x` are not touched.
const EMAIL_RE_V12152B = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;
const PII_LIST_KEY_RE_V12152B = /^(allowedEditors|allowedSheetEditors|ownerOnlySheetWriteEditor|allowedSheetWriteEditor|assignmentAuthority|notifiedAccountsLeads|updatedBy|editors|recipients|ownerEmails?|adminEmails?|notifyEmails?)$/i;

function sanitizeHealthPayloadV12152b(input) {
  const seen = new WeakMap();
  const walk = (v) => {
    if (typeof v === 'string') return v.replace(EMAIL_RE_V12152B, '[redacted]');
    if (!v || typeof v !== 'object') return v;
    if (seen.has(v)) return seen.get(v);
    if (Array.isArray(v)) {
      const out = [];
      seen.set(v, out);
      for (const x of v) out.push(walk(x));
      return out;
    }
    const out = {};
    seen.set(v, out);
    for (const [k, x] of Object.entries(v)) {
      if (PII_LIST_KEY_RE_V12152B.test(k)) continue; // people lists never leave the server on a public probe
      out[k] = walk(x);
    }
    return out;
  };
  return walk(input);
}

// ---------------------------------------------------------------------------- shared helpers
function hasVerifiedSessionV12152b(req) {
  return /@/.test(cleanStr(req && req.samyakVerifiedEmail));
}

function isTrustedInternalTokenV12152b(req) {
  try {
    const lock = require('./samyak_v12138_post_auth_lock_middleware');
    if (typeof lock.isTrustedInternalSyncOrSanityTokenV12138 === 'function') return lock.isTrustedInternalSyncOrSanityTokenV12138(req);
  } catch (_e) {}
  return false;
}

// Dedicated server-to-server keys only (never CF_ORIGIN_SECRET alone — see header note).
function isDedicatedServerKeyValidV12152b(req, env) {
  const e = env || process.env;
  const h = (req && req.headers) || {};
  const q = (req && req.query) || {};
  const pairs = [
    [cleanStr(h['x-samyak-sync-key']), [e.GAS_SYNC_SECRET, e.SAMYAK_SYNC_SECRET]],
    [cleanStr(h['x-samyak-webhook-token'] || q.token), [e.SAMYAK_V53_WEBHOOK_TOKEN]],
    [cleanStr(h['x-samyak-api-key'] || h['access-key']), [e.SAMYAK_LEADOS_API_KEY, e.MERITTO_ACCESS_KEY]],
    [cleanStr(h['x-samyak-origin-key']), [e.WEBSITE_BRIDGE_ORIGIN_KEY]]
  ];
  for (const [given, keys] of pairs) {
    if (!given) continue;
    if (keys.map(cleanStr).filter(Boolean).some((k) => timingSafeEqV12152b(given, k))) return true;
  }
  return false;
}

// ---------------------------------------------------------------------------- 2. v53 GET lock
const V53_PATH_RE_V12152B = /^\/api\/v53\//i;
const V53_WEBHOOK_RE_V12152B = /^\/api\/v53\/leados\/webhooks\/[a-z0-9_-]+\/?$/i;

function createV53GetAuthLockV12152b(opts = {}) {
  const env = opts.env || process.env;
  return function v53GetAuthLockV12152b(req, res, next) {
    const m = String(req.method || '').toUpperCase();
    if (m !== 'GET' && m !== 'HEAD') return next();
    const p = cleanStr(req.path || '');
    if (!V53_PATH_RE_V12152B.test(p)) return next();
    // Meta / WhatsApp subscription handshake: echoes the challenge only, no data.
    if (V53_WEBHOOK_RE_V12152B.test(p) && req.query && cleanStr(req.query['hub.challenge'])) return next();
    if (hasVerifiedSessionV12152b(req) || isDedicatedServerKeyValidV12152b(req, env) || isTrustedInternalTokenV12152b(req)) return next();
    return res.status(401).json({ ok: false, code: 'V53_AUTH_REQUIRED_V12152B', error: 'Authentication required.' });
  };
}

// ---------------------------------------------------------------------------- 3. MM identity lock
const MM_PATH_RE_V12152B = /^\/api\/(v970\/mm|v1\/estate)\//i;

function createMmIdentityLockV12152b() {
  return function mmIdentityLockV12152b(req, res, next) {
    const m = String(req.method || '').toUpperCase();
    if (m === 'OPTIONS') return next();
    const p = cleanStr(req.path || '');
    if (!MM_PATH_RE_V12152B.test(p)) return next();
    if (!hasVerifiedSessionV12152b(req)) {
      if (isTrustedInternalTokenV12152b(req)) return next();
      return res.status(401).json({ ok: false, code: 'MM_AUTH_REQUIRED_V12152B', error: 'Authentication required.' });
    }
    const verified = cleanStr(req.samyakVerifiedEmail).toLowerCase();
    // The v12.1.33 cookie middleware has already forced any unauthorised ?email= / x-samyak-user back to
    // the session identity; whatever still differs is a granted View-As, which the MM resolver denies
    // (preview mismatch -> DENIED). So only pin the REAL identity and fill a blank effective one —
    // overwriting x-samyak-user here would turn that View-As denial into owner access.
    req.headers['x-samyak-real-user'] = verified;
    if (!cleanStr(req.headers['x-samyak-user'])) req.headers['x-samyak-user'] = verified;
    if (req.query && typeof req.query === 'object' && 'realEmail' in req.query) req.query.realEmail = verified;
    return next();
  };
}

module.exports = {
  VER_V12152B,
  EMAIL_RE_V12152B,
  sanitizeHealthPayloadV12152b,
  isDedicatedServerKeyValidV12152b,
  createV53GetAuthLockV12152b,
  createMmIdentityLockV12152b
};
