/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.38 — POST/PUT/PATCH/DELETE AUTH IDENTITY LOCK
 * Enforces verified `req.samyakVerifiedEmail` on every mutating /api/ call.
 * Prevents identity spoofing via req.body.email / actor headers while NEVER
 * clobbering payload target emails (student email, lead email, staff update email).
 * ============================================================================ */
'use strict';

const crypto = require('crypto');
const publicCcfV12183C = require('./samyak_v12183c_public_ccf_gate');

const CMD_EMAIL_V12138 = 'mmittal2000@gmail.com';
const VIEW_AS_ADMIN_EMAILS_V12138 = new Set([
  CMD_EMAIL_V12138,
  'monikasain223@gmail.com',
  'smilewithmahak@gmail.com', // v12.1.57 Meghna live login (Sub-Admin parity)
  'meghna@samyakinfotech.com',
  'meghnagupta@samyakinfotech.com',
  'meghna.samyak@gmail.com',
  'slsharma365@gmail.com'
]);

const MUTATE_METHODS_V12138 = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

const EXEMPT_MUTATION_PATH_RE_V12138 = /^\/api\/(auth\/(logout|google|otp|gate-session|login|verify|refresh)|v73\/auth|v70\/auth|v76\/auth|v1010\/auth|v1138\/(auth|admin\/dr-status)|v1213\/website|v12137\/(pay\/webhook|platform\/(curfew-status|heartbeat))|v693\/razorpay\/webhook|v871\/razorpay|health|v854\/meta-webhook|v1047\/whatsapp\/meta-franchise-10777|v1145\/wa\/webhook|v12138\/bolna\/webhook|v12145\/pulse\/ess\/|wa-webhook|public|v70\/public|v1219\/public|v1190\/public|v990\/public|v1180\/public|feedback|v12115\/companion\/(speak|stt)|v44\/gas-sync)/i;

// v12.1.49: website / ad-network lead webhooks (server-to-server) and the public jobsite forms.
const V53_LEAD_WEBHOOK_PATH_RE_V12149 = /^\/api\/v53\/leados\/webhooks\/(?!v1\/)[a-z0-9_-]+\/?$/i;
const PUBLIC_JOBSITE_POST_PATH_RE_V12149 = /^\/api\/v990\/jobs\/(apply|lead|employer-post|ai-match-and-cover)\/?$/i;
// Autopilot tick (Cloud Scheduler, BOLNA_WEBHOOK_SECRET) + click-to-call provider callback (per-call HMAC token).
const MACHINE_CALLBACK_PATH_RE_V12149 = /^\/api\/v12138\/(bolna\/autopilot-tick|telephony\/callback-webhook)\/?$/i;

function timingSafeEqV12149(a, b) {
  const x = Buffer.from(String(a || ''), 'utf8');
  const y = Buffer.from(String(b || ''), 'utf8');
  if (!x.length || x.length !== y.length) return false;
  try { return crypto.timingSafeEqual(x, y); } catch (_e) { return false; }
}

// A server-to-server key proves the caller is the website backend / sync bridge, never a browser form.
function isServerToServerKeyValidV12149(req, env) {
  const e = env || process.env;
  const h = (req && req.headers) || {};
  const origin = cleanStr(h['x-samyak-origin-key']);
  const sync = cleanStr(h['x-samyak-sync-key']);
  const token = cleanStr(h['x-samyak-webhook-token'] || (req && req.query && req.query.token));
  const originKeys = [e.CF_ORIGIN_SECRET, e.WEBSITE_BRIDGE_ORIGIN_KEY].map(cleanStr).filter(Boolean);
  const syncKeys = [e.GAS_SYNC_SECRET, e.SAMYAK_SYNC_SECRET].map(cleanStr).filter(Boolean);
  const hookKeys = [e.SAMYAK_V53_WEBHOOK_TOKEN].map(cleanStr).filter(Boolean);
  if (origin && originKeys.some(k => timingSafeEqV12149(origin, k))) return true;
  if (sync && syncKeys.some(k => timingSafeEqV12149(sync, k))) return true;
  if (token && hookKeys.some(k => timingSafeEqV12149(token, k))) return true;
  return false;
}

function cleanStr(v) {
  return v == null ? '' : String(v).trim();
}
function cleanLow(v) {
  return cleanStr(v).toLowerCase();
}

function isTrustedInternalSyncOrSanityTokenV12138(req) {
  const hdrSync = cleanStr(req.headers['x-samyak-sync-key']);
  const syncSecret = cleanStr(process.env.GAS_SYNC_SECRET || process.env.SAMYAK_SYNC_SECRET);
  if (hdrSync && syncSecret && hdrSync === syncSecret) return true;

  const hdrSanity = cleanStr(req.headers['x-samyak-sanity-token']);
  const sanitySecret = cleanStr(process.env.SAMYAK_SANITY_HMAC_SECRET);
  if (hdrSanity && sanitySecret) {
    // 1. Standard V540 format: SANITY_HMAC_V540:<minuteBucket>:<hmacHex>
    if (hdrSanity.startsWith('SANITY_HMAC_V540:')) {
      try {
        const parts = hdrSanity.split(':');
        const bucket = Number(parts[1]);
        const sig = cleanLow(parts[2] || '');
        const nowBucket = Math.floor(Date.now() / 60000);
        if (Number.isFinite(bucket) && Math.abs(nowBucket - bucket) <= 2 && sig) {
          const candidates = Array.from(new Set([
            cleanLow(req.query && req.query.email),
            cleanLow(req.body && req.body.email),
            cleanLow(req.headers['x-samyak-user']),
            cleanLow(req.headers['x-samyak-real-user']),
            CMD_EMAIL_V12138
          ].filter(Boolean)));
          for (const em of candidates) {
            const expected = crypto.createHmac('sha256', sanitySecret).update(`${em}:${bucket}`).digest('hex');
            if (sig === expected) return true;
          }
        }
      } catch (_eV540) {}
    }
    // 2. Compact ts.sig format
    try {
      const [tsStr, sig] = hdrSanity.split('.');
      if (tsStr && sig && Math.abs(Date.now() - Number(tsStr)) < 600000) {
        const expected = crypto.createHmac('sha256', sanitySecret).update(tsStr).digest('hex');
        if (sig === expected) return true;
      }
    } catch (_eSan) {}
  }
  return false;
}

function canClassifyViewAsV12138(targetEmail, vaRole, verifiedReal) {
  try {
    const v700 = require('./samyak_v700_apple_os_engine');
    if (v700 && typeof v700.classifyViewerAccessV700 === 'function') {
      const v = v700.classifyViewerAccessV700(targetEmail, vaRole, verifiedReal);
      return Boolean(v && cleanLow(v.email) === cleanLow(targetEmail));
    }
  } catch (_eV7) {}
  // v12.1.74 Privacy lock: if the classifier cannot load, View-As falls back to CMD-only (never the admin list).
  if (process.env.SAMYAK_V12174_PRIVACY_LOCK !== '0') return cleanLow(verifiedReal) === CMD_EMAIL_V12138;
  return VIEW_AS_ADMIN_EMAILS_V12138.has(cleanLow(verifiedReal)) && (cleanLow(targetEmail) !== CMD_EMAIL_V12138 || cleanLow(verifiedReal) === CMD_EMAIL_V12138);
}

function createPostAuthIdentityLockMiddlewareV12138() {
  return function postAuthIdentityLockV12138(req, res, next) {
    if (!req || !MUTATE_METHODS_V12138.has(String(req.method || '').toUpperCase())) return next();
    const p = cleanStr(req.path || req.originalUrl || '');
    if (!p.startsWith('/api/')) return next();
    if (EXEMPT_MUTATION_PATH_RE_V12138.test(p)) return next();
    // v12.1.49: public jobsite forms (rate-limited + validated in the v9.9.0 engine; no admin data returned)
    if (PUBLIC_JOBSITE_POST_PATH_RE_V12149.test(p)) return next();
    // v12.1.49: machine callbacks that carry their own secret (verified fail-closed inside the v12.1.49 Bolna desks engine)
    if (MACHINE_CALLBACK_PATH_RE_V12149.test(p)) return next();
    // v12.1.49: lead webhooks pass only with a valid server-to-server key; forged calls without one fall
    // through to the normal verified-session check below (401 when anonymous).
    if (V53_LEAD_WEBHOOK_PATH_RE_V12149.test(p) && isServerToServerKeyValidV12149(req)) {
      req.samyakLeadWebhookKeyVerifiedV12149 = true;
      return next();
    }
    if (isTrustedInternalSyncOrSanityTokenV12138(req)) return next();

    const verifiedReal = cleanLow(req.samyakVerifiedEmail || '');
    // v12.1.83c (Gate 205): the external Student CCF page posts without a staff cookie. Only this exact route may pass
    // anonymously — rate-limited per IP, shape-checked, identity fields stripped (always an anonymous student, never staff).
    if ((!verifiedReal || !/@/.test(verifiedReal)) && publicCcfV12183C.isPublicCcfSubmitPathV12183C(p)) {
      return publicCcfV12183C.handlePublicCcfSubmitV12183C(req, res, next);
    }
    if (!verifiedReal || !/@/.test(verifiedReal)) {
      return res.status(401).json({ ok: false, error: 'Authentication required for Portal mutations (v12.1.38).' });
    }

    if (req.samyakUnauthorizedUserAttempt) {
      return res.status(403).json({
        ok: false,
        code: 'IDENTITY_SPOOF_BLOCKED_V12138',
        error: 'Identity spoof / unauthorized View-As blocked (403).'
      });
    }

    const vaRole = cleanStr(
      (req.query && (req.query.viewAsRole || req.query.viewAs)) ||
      (req.body && (req.body.viewAsRole || req.body.viewAs)) ||
      req.headers['x-samyak-view-as-role'] ||
      ''
    );
    const reqAs = cleanLow(
      (req.body && req.body.previewEmail) ||
      (req.query && (req.query.previewEmail || req.query.viewAsEmail)) ||
      req.headers['x-samyak-user'] ||
      ''
    );

    const isSelfOrBlank = !reqAs || reqAs === verifiedReal;
    let canPreviewTarget = true;
    if (!isSelfOrBlank) {
      if (reqAs === CMD_EMAIL_V12138 && verifiedReal !== CMD_EMAIL_V12138) {
        return res.status(403).json({ ok: false, error: 'Anti-CMD Lock: Only CMD can act as CMD (403).' });
      }
      canPreviewTarget = canClassifyViewAsV12138(reqAs, vaRole, verifiedReal);
      if (!canPreviewTarget) {
        return res.status(403).json({ ok: false, error: 'Identity spoof / unauthorized View-As blocked (403).' });
      }
    }

    const bodyActor = cleanLow((req.body && req.body.actorEmail) || '');
    const bodyReal = cleanLow((req.body && req.body.realEmail) || '');
    // v12.1.74 Privacy lock: only the real CMD may set a different acting / real identity on a save.
    const isPrivAdmin = process.env.SAMYAK_V12174_PRIVACY_LOCK !== '0'
      ? verifiedReal === CMD_EMAIL_V12138
      : VIEW_AS_ADMIN_EMAILS_V12138.has(verifiedReal);
    if (!isPrivAdmin) {
      if (bodyReal && bodyReal !== verifiedReal) {
        return res.status(403).json({ ok: false, error: 'Spoofed realEmail blocked (403).' });
      }
      if (bodyActor && bodyActor !== verifiedReal && (!reqAs || bodyActor !== reqAs || !canPreviewTarget)) {
        return res.status(403).json({ ok: false, error: 'Spoofed actorEmail blocked (403).' });
      }
    }

    const actorEmail = (!isSelfOrBlank && canPreviewTarget) ? reqAs : verifiedReal;

    req.samyakVerifiedEmail = verifiedReal;
    req.samyakActorEmail = actorEmail;

    // Lock downstream headers & query props to verified identity (never trust spoofed incoming headers)
    req.headers['x-samyak-real-user'] = verifiedReal;
    req.headers['x-samyak-user'] = actorEmail;
    req.headers['x-samyak-auth-email'] = verifiedReal;
    if (req.query && typeof req.query === 'object') {
      req.query.realEmail = verifiedReal;
    }

    // Lock caller-actor body fields for non-privileged callers while PRESERVING req.body.email payload data
    if (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) {
      if (!isPrivAdmin) {
        if ('actorEmail' in req.body) req.body.actorEmail = actorEmail;
        if ('realEmail' in req.body) req.body.realEmail = verifiedReal;
        if ('userEmail' in req.body) req.body.userEmail = actorEmail;
        if ('submittedByEmail' in req.body) req.body.submittedByEmail = actorEmail;
      } else {
        req.body.realEmail = verifiedReal;
      }
    }

    return next();
  };
}

module.exports = {
  createPostAuthIdentityLockMiddlewareV12138,
  EXEMPT_MUTATION_PATH_RE_V12138,
  V53_LEAD_WEBHOOK_PATH_RE_V12149,
  PUBLIC_JOBSITE_POST_PATH_RE_V12149,
  MACHINE_CALLBACK_PATH_RE_V12149,
  isServerToServerKeyValidV12149,
  isTrustedInternalSyncOrSanityTokenV12138 // v12.1.52b: reused by the v53 GET / MM session locks
};
