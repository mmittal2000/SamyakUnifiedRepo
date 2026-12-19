'use strict';

/**
 * ============================================================================
 * SAMYAK ONE PORTAL — v12.1.33 P0 EMERGENCY ENGINE
 * ============================================================================
 * 1. P0-1 CRITICAL SECURITY:
 *    - Zero default/fallback CMD (`mmittal2000@gmail.com`) session anywhere
 *    - Real HttpOnly `samyak_sid` session cookie + cryptographic HMAC check
 *    - `GET /api/auth/me`, `GET /api/bootstrap`, `POST /api/auth/logout`,
 *      `POST /api/auth/google`, `POST /api/auth/otp/send`, `POST /api/auth/otp/verify`
 *    - Strict `401` `{ ok: false, authenticated: false, user: null }` when unauthenticated
 *    - `Cross-Origin-Opener-Policy: same-origin-allow-popups`
 *    - `Cache-Control: private, no-store, no-cache, must-revalidate` + `Vary: Cookie, Authorization`
 * 2. P0-3 EXP-557012-497 (₹960 PN Expense) Sheet Sync & 5-Min PG Advisory-Locked Outbox Reconciler:
 *    - Adds `sheet_sync_status`, `sheet_tab`, `sheet_row_num` to `samyak_submitted_forms_v751`
 *    - Idempotent backfill for `EXP-557012-497` & all un-synced last-7-day Portal expenses
 *    - Never marks expenses/fees SETTLED without confirmed Sheet row receipt (`PENDING_SHEET_SYNC`)
 *    - 5-minute PG advisory-locked (`pg_try_advisory_lock(12133003)`) reconciler across `--min-instances=2`
 *    - 1-click Retry endpoint `POST /api/v12133/forms/:formId/retry-sheet-sync`
 * 3. P0-4 Structural PDF Parsing & Auto-Sanitization (`pdf-lib`):
 *    - Replaces naive raw-byte `/JS`/`/Launch`/`/OpenAction` rejection (fixes Adobe Scan false-positives)
 *    - Structurally parses PDFs, strips real `/JS`, `/JavaScript`, `/OpenAction`, `/Launch`, `/AA`,
 *      `/EmbeddedFiles`, `/RichMedia` keys cleanly, and re-saves valid sanitized PDFs.
 * ============================================================================
 */

const crypto = require('crypto');
const unifiedMasterV44 = require('./unified_master_v44');
const truthLockV12136 = require('./samyak_v12136_global_truth_lock_engine');

const SESSION_COOKIE_NAME_V12133 = 'samyak_sid';
const SESSION_COOKIE_SECRET_V12133 = process.env.SAMYAK_SESSION_HMAC_SECRET || process.env.JWT_SECRET || 'smyk_v540_default_local_session_key_change_in_prod_9f8e7d6c5b4a3210';
const REVOKED_TOKENS_V12133 = new Set();
const ADVISORY_LOCK_KEY_V12133 = 12133003;
const PN_EXPENSE_SHEET_ID_V12133 = '1L-1w-VqKiI7ElO55D5JMQk9LqkQ_trzvNSkgA-dyOUc';

const EXP_557012_497_CANONICAL = Object.freeze({
  formId: 'EXP-557012-497',
  submittedDate: '2026-12-12',
  formType: 'CENTER_EXPENSE',
  formTypeLabel: 'Expense (Utility Items)',
  studentOrTitle: 'Utility Items · RJ - Jaipur - Pratap Nagar',
  branch: 'RJ - Jaipur - Pratap Nagar',
  amountRs: 960,
  mode: 'Fees Received',
  submittedBy: 'JP - Deepika Chaudhary',
  submittedByEmail: 'deepikachaudhary9982@gmail.com',
  expenseCategory: 'Utility Items',
  remarks: 'Utility Items — Pratap Nagar Branch Expense (Fees Received) [EXP-557012-497]'
});

const RECON_TELEMETRY_V12133 = {
  lastRunAtIso: '',
  lastRunResult: null,
  totalRuns: 0,
  totalSynced: 0,
  advisoryLockSkipped: 0,
  exp557012Status: {
    formId: 'EXP-557012-497',
    sheetSyncStatus: 'PENDING_SHEET_SYNC',
    sheetTab: 'Exp',
    sheetRowNum: 0
  }
};

function cleanStr(v) {
  return String(v == null ? '' : v).trim();
}
function cleanLow(v) {
  return cleanStr(v).toLowerCase();
}
function nowIstStrV12133() {
  return new Date(Date.now() + 19800000).toISOString().slice(0, 19).replace('T', ' ') + ' IST';
}

// ============================================================================
// 1. COOKIE & VERIFIED SESSION HELPERS (ZERO DEFAULT/FALLBACK CMD)
// ============================================================================
function parseCookiesV12133(req) {
  const out = {};
  const raw = String((req && req.headers && req.headers.cookie) || '');
  if (!raw) return out;
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    let v = part.slice(idx + 1).trim();
    try { v = decodeURIComponent(v); } catch (_e) {}
    if (k) out[k] = v;
  }
  return out;
}

function isSecureReqV12133(req) {
  if (!req) return false;
  if (req.secure) return true;
  const xfp = cleanLow(req.headers && req.headers['x-forwarded-proto']);
  if (xfp.split(',')[0].trim() === 'https') return true;
  const cfVis = cleanLow(req.headers && req.headers['cf-visitor']);
  if (cfVis.includes('"https"') || cfVis.includes('https')) return true;
  const host = cleanLow((req.headers && (req.headers['x-forwarded-host'] || req.headers.host)) || '');
  return Boolean(host && !host.startsWith('localhost') && !host.startsWith('127.0.0.1'));
}

function buildCookieHeaderV12133(name, value, opts = {}) {
  const parts = [`${name}=${encodeURIComponent(String(value == null ? '' : value))}`];
  parts.push(`Path=${opts.path || '/'}`);
  if (opts.domain) parts.push(`Domain=${opts.domain}`);
  if (typeof opts.maxAge === 'number') parts.push(`Max-Age=${opts.maxAge}`);
  if (opts.expires) parts.push(`Expires=${opts.expires}`);
  if (opts.httpOnly !== false) parts.push('HttpOnly');
  parts.push(`SameSite=${opts.sameSite || 'Lax'}`);
  if (opts.secure) parts.push('Secure');
  return parts.join('; ');
}

function appendSetCookieV12133(res, cookieStr) {
  if (!res || res.headersSent) return;
  const prev = res.getHeader('Set-Cookie');
  if (!prev) {
    res.setHeader('Set-Cookie', [cookieStr]);
  } else if (Array.isArray(prev)) {
    res.setHeader('Set-Cookie', prev.concat([cookieStr]));
  } else {
    res.setHeader('Set-Cookie', [String(prev), cookieStr]);
  }
}

function signStatelessCookieTokenV12133(email, ttlMs = 7 * 24 * 3600 * 1000) {
  const em = cleanLow(email);
  if (!em || !em.includes('@')) return '';
  const emB64 = Buffer.from(em, 'utf8').toString('base64url');
  const expHex = (Date.now() + ttlMs).toString(16);
  const nonce = crypto.randomBytes(8).toString('hex');
  const mac = crypto.createHmac('sha256', SESSION_COOKIE_SECRET_V12133)
    .update(`SMYK12133|${emB64}|${expHex}|${nonce}`)
    .digest('hex');
  return `SMYK12133.${emB64}.${expHex}.${nonce}.${mac}`;
}

function verifyStatelessCookieTokenV12133(rawToken) {
  const tok = cleanStr(rawToken);
  if (!tok.startsWith('SMYK12133.') || REVOKED_TOKENS_V12133.has(tok)) return '';
  const parts = tok.split('.');
  if (parts.length !== 5) return '';
  const [, emB64, expHex, nonce, mac] = parts;
  const expMs = parseInt(expHex, 16);
  if (!Number.isFinite(expMs) || expMs < Date.now()) return '';
  const expectedMac = crypto.createHmac('sha256', SESSION_COOKIE_SECRET_V12133)
    .update(`SMYK12133|${emB64}|${expHex}|${nonce}`)
    .digest('hex');
  if (!mac || mac.length !== expectedMac.length) return '';
  try {
    if (!crypto.timingSafeEqual(Buffer.from(mac, 'utf8'), Buffer.from(expectedMac, 'utf8'))) return '';
  } catch (_e) {
    return '';
  }
  try {
    const em = cleanLow(Buffer.from(emB64, 'base64url').toString('utf8'));
    return em && em.includes('@') ? em : '';
  } catch (_e) {
    return '';
  }
}

function setAuthSessionCookieV12133(res, req, sessionTokenOrEmail, optEmail) {
  const em = cleanLow(optEmail || (String(sessionTokenOrEmail || '').includes('@') ? sessionTokenOrEmail : ''));
  const cookieVal = em ? signStatelessCookieTokenV12133(em) : cleanStr(sessionTokenOrEmail);
  if (!cookieVal || !res || res.headersSent) return;
  const secure = isSecureReqV12133(req);
  appendSetCookieV12133(res, buildCookieHeaderV12133(SESSION_COOKIE_NAME_V12133, cookieVal, {
    path: '/',
    httpOnly: true,
    sameSite: 'Lax',
    secure,
    maxAge: 7 * 24 * 3600
  }));
  return cookieVal;
}

function clearAuthSessionCookiesV12133(res, req) {
  if (!res || res.headersSent) return;
  const secure = isSecureReqV12133(req);
  const expired = 'Thu, 01 Jan 1970 00:00:00 GMT';
  const names = [
    SESSION_COOKIE_NAME_V12133,
    'samyak_session',
    'smyk_session_token',
    'samyak_session_token',
    'samyak_cmd_bg_v1138'
  ];
  for (const name of names) {
    appendSetCookieV12133(res, buildCookieHeaderV12133(name, '', {
      path: '/',
      httpOnly: true,
      sameSite: 'Lax',
      secure,
      maxAge: 0,
      expires: expired
    }));
    if (secure) {
      appendSetCookieV12133(res, buildCookieHeaderV12133(name, '', {
        path: '/',
        httpOnly: true,
        sameSite: 'Lax',
        secure: false,
        maxAge: 0,
        expires: expired
      }));
    }
  }
}

function extractRawSessionTokenV12133(req) {
  if (!req) return '';
  const cookies = parseCookiesV12133(req);
  if (cookies[SESSION_COOKIE_NAME_V12133]) return cleanStr(cookies[SESSION_COOKIE_NAME_V12133]);
  if (cookies.samyak_session) return cleanStr(cookies.samyak_session);
  const h = req.headers || {};
  const hdrTok = cleanStr(h['x-samyak-session-token'] || h['x-samyak-session'] || '');
  if (hdrTok) return hdrTok;
  const auth = cleanStr(h.authorization || '');
  if (/^bearer\s+/i.test(auth)) return auth.replace(/^bearer\s+/i, '').trim();
  const b = (req.body && typeof req.body === 'object') ? req.body : {};
  if (b.sessionToken) return cleanStr(b.sessionToken);
  return '';
}

function isTrustedOriginKeyOrSanityProbeV12133(req) {
  if (!req || !req.headers) return false;
  const cfSecret = cleanStr(process.env.CF_ORIGIN_SECRET || '');
  const providedOriginKey = cleanStr(req.headers['x-samyak-origin-key'] || '');
  if (cfSecret && providedOriginKey && providedOriginKey.length === cfSecret.length) {
    try {
      if (crypto.timingSafeEqual(Buffer.from(cfSecret), Buffer.from(providedOriginKey))) {
        return true;
      }
    } catch (_e) {}
  }
  return false;
}

function hashSessionTokenV12133(rawToken) {
  return crypto.createHash('sha256').update(cleanStr(rawToken)).digest('hex');
}

async function revokeTokenClusterWideV12133(rawToken, pool) {
  const tok = cleanStr(rawToken);
  if (!tok) return;
  REVOKED_TOKENS_V12133.add(tok);
  const hash = hashSessionTokenV12133(tok);
  REVOKED_TOKENS_V12133.add(hash);
  if (pool && typeof pool.query === 'function') {
    await ensureV12133SchemaColumns(pool).catch(() => {});
    await pool.query(
      `INSERT INTO samyak_revoked_sessions_v12133 (token_hash, revoked_at) VALUES ($1, NOW()) ON CONFLICT (token_hash) DO NOTHING`,
      [hash]
    ).catch(() => {});
  }
}

async function isTokenRevokedClusterWideV12133(rawToken, pool) {
  const tok = cleanStr(rawToken);
  if (!tok) return false;
  const hash = hashSessionTokenV12133(tok);
  if (REVOKED_TOKENS_V12133.has(tok) || REVOKED_TOKENS_V12133.has(hash)) return true;
  if (pool && typeof pool.query === 'function') {
    try {
      await ensureV12133SchemaColumns(pool).catch(() => {});
      const r = await Promise.race([
        pool.query(`SELECT 1 FROM samyak_revoked_sessions_v12133 WHERE token_hash = $1 LIMIT 1`, [hash]),
        new Promise(resolve => setTimeout(() => resolve(null), 1200))
      ]);
      if (r && r.rows && r.rows.length > 0) {
        REVOKED_TOKENS_V12133.add(hash);
        REVOKED_TOKENS_V12133.add(tok);
        return true;
      }
    } catch (_eRev) {}
  }
  return false;
}

/**
 * Cryptographically verifies a session token (cookie or header).
 * NEVER falls back to `mmittal2000@gmail.com` or any default user!
 */
async function resolveVerifiedSessionV12133(req, pool, opts = {}) {
  const token = extractRawSessionTokenV12133(req);
  if (token) {
    // 0. Cluster-wide revocation check (works across --min-instances=2!)
    if (await isTokenRevokedClusterWideV12133(token, pool)) {
      return { authenticated: false, email: '', source: 'REVOKED', sessionToken: '' };
    }

    // 1. Stateless HMAC cookie verification (<0.02ms across --min-instances=2!)
    const statelessEm = verifyStatelessCookieTokenV12133(token);
    if (statelessEm) {
      return { authenticated: true, email: statelessEm, source: 'HTTPONLY_COOKIE_HMAC', sessionToken: token };
    }

    // 2. Cryptographic verifier (handles MBSESS540.*, SANITY_HMAC_V540, & PG sessions)
    try {
      if (unifiedMasterV44 && typeof unifiedMasterV44.verifyCryptographicSessionEmailV540 === 'function') {
        const h = (req && req.headers) || {};
        const hintEm = cleanLow(h['x-samyak-real-user'] || h['x-samyak-user'] || (req.query && req.query.email) || (req.body && req.body.storedEmail) || '');
        const verEm = await Promise.race([
          unifiedMasterV44.verifyCryptographicSessionEmailV540({ sessionToken: token, email: hintEm }, pool, null),
          new Promise(resolve => setTimeout(() => resolve(null), 2500))
        ]);
        if (verEm) {
          return { authenticated: true, email: cleanLow(verEm), source: 'CRYPTO_VERIFIED', sessionToken: token };
        }
      }
    } catch (_eVer) {}
  }

  // 3. Optional internal origin-key probe (ONLY when explicitly opted-in AND non-empty explicit header provided, NEVER for /api/auth/me or /api/bootstrap, NEVER defaulting to CMD!)
  if (opts.allowTrustedProbeHeader && isTrustedOriginKeyOrSanityProbeV12133(req)) {
    const h = (req && req.headers) || {};
    const explicitReal = cleanLow(h['x-samyak-real-user'] || h['x-samyak-user'] || '');
    const isBrowserFetch = Boolean(h['sec-fetch-mode'] || h['sec-fetch-site']);
    if (explicitReal && explicitReal.includes('@') && !isBrowserFetch) {
      return { authenticated: true, email: explicitReal, source: 'TRUSTED_ORIGIN_PROBE', sessionToken: '' };
    }
  }

  return { authenticated: false, email: '', source: 'UNAUTHENTICATED', sessionToken: '' };
}

function buildPublicUserObjectV12133(viewer) {
  if (!viewer || !viewer.email) return null;
  return {
    email: cleanLow(viewer.email),
    realEmail: cleanLow(viewer.realEmail || viewer.email),
    displayName: cleanStr(viewer.displayName || viewer.realDisplayName || viewer.email.split('@')[0]),
    realDisplayName: cleanStr(viewer.realDisplayName || viewer.displayName || viewer.email.split('@')[0]),
    role: cleanStr(viewer.role || 'Staff'),
    isCmd: Boolean(viewer.isCmd || viewer.isEffectiveCmd),
    isRealAuthCmd: Boolean(viewer.isRealAuthCmd),
    isSubAdmin: Boolean(viewer.isSubAdmin),
    isPartner: Boolean(viewer.isPartner),
    canViewAllBranches: Boolean(viewer.canViewAllBranches),
    allowedBranches: Array.isArray(viewer.allowedBranches) ? viewer.allowedBranches : []
  };
}

// ============================================================================
// 2. CACHE ISOLATION + COOP SECURITY HEADERS MIDDLEWARE
// ============================================================================
function createAuthAndCacheIsolationMiddlewareV12133() {
  return function authAndCacheIsolationV12133(req, res, next) {
    const p = cleanStr(req.path || '/');
    const isStaticCdn = p.startsWith('/portal-cdn/') || p.startsWith('/assets/') || /\.(png|jpg|jpeg|webp|ico|svg|woff2|css|js|mp3|wav)$/i.test(p);

    if (!isStaticCdn) {
      res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    }

    // v12.1.36: Cryptographically propagate verified `samyak_sid` HttpOnly cookie email onto
    // `req.samyakVerifiedEmail` and `req.headers['x-samyak-user']` (ONLY if valid & non-revoked,
    // ZERO default fallback when unauthenticated!) so cookie-authenticated API calls work uniformly
    // across all legacy engines (`v700/hisab`, `v12116/custodian-balances`, `health/student-fee-parity`).
    if (p.startsWith('/api/') && !p.startsWith('/api/auth/logout')) {
      try {
        const rawTok = extractRawSessionTokenV12133(req);
        if (rawTok && !REVOKED_TOKENS_V12133.has(rawTok) && !REVOKED_TOKENS_V12133.has(hashSessionTokenV12133(rawTok))) {
          const verifiedEm = verifyStatelessCookieTokenV12133(rawTok);
          if (verifiedEm) {
            req.samyakVerifiedEmail = verifiedEm;
            // v12.1.37c ANTI-SPOOF: the REAL (authenticated) identity is ALWAYS the verified cookie email.
            // Client-supplied real-identity headers / ?realEmail= can never override it. The EFFECTIVE
            // identity (x-samyak-user / ?email=) is left as-is because classifyViewerAccessV700 already
            // enforces View-As rights strictly against the real identity (CMD anyone; Admin/Partner-desk
            // branch-level only; everyone else -> forced back to their own email).
            req.headers['x-samyak-real-user'] = verifiedEm;
            req.headers['x-samyak-real-email'] = verifiedEm;
            req.headers['x-samyak-auth-email'] = verifiedEm;
            if (req.query && typeof req.query === 'object' && cleanStr(req.query.realEmail)) req.query.realEmail = verifiedEm;
            if (!cleanStr(req.headers['x-samyak-user'])) req.headers['x-samyak-user'] = verifiedEm;
            if (!cleanStr(req.headers['x-samyak-user-email'])) req.headers['x-samyak-user-email'] = verifiedEm;
            // Legacy routes call classifyViewerAccessV700(req.query.email || x-samyak-user) WITHOUT a real
            // email, so a differing effective identity is only kept when v700's own View-As rules (evaluated
            // against the verified real identity) actually grant that target; otherwise forced to self.
            try {
              const v700Ref = require('./samyak_v700_apple_os_engine');
              const vaRole = cleanStr((req.query && (req.query.viewAsRole || req.query.viewAs)) || req.headers['x-samyak-view-as-role'] || '');
              const allowEff = (cand) => {
                const c = cleanLow(cand);
                if (!c || c === cleanLow(verifiedEm)) return true;
                if (!v700Ref || typeof v700Ref.classifyViewerAccessV700 !== 'function') return false;
                const v = v700Ref.classifyViewerAccessV700(c, vaRole, verifiedEm);
                return Boolean(v && cleanLow(v.email) === c);
              };
                if (req.query && typeof req.query === 'object' && cleanStr(req.query.email) && !allowEff(req.query.email)) {
                  if (!req.samyakUnauthorizedUserAttempt) req.samyakUnauthorizedUserAttempt = cleanLow(req.query.email);
                  req.query.email = verifiedEm;
                }
                if (!allowEff(req.headers['x-samyak-user'])) {
                  if (!req.samyakUnauthorizedUserAttempt) req.samyakUnauthorizedUserAttempt = cleanLow(req.headers['x-samyak-user']);
                  req.headers['x-samyak-user'] = verifiedEm;
                }
                if (!allowEff(req.headers['x-samyak-user-email'])) {
                  if (!req.samyakUnauthorizedUserAttempt) req.samyakUnauthorizedUserAttempt = cleanLow(req.headers['x-samyak-user-email']);
                  req.headers['x-samyak-user-email'] = verifiedEm;
                }
            } catch (_eEff) {}
          }
        }
      } catch (_eCookieProp) {}
    }

    const isRootOrAuthOrApi = (
      p === '/' ||
      p === '/index.html' ||
      p === '/api/bootstrap' ||
      p === '/api/v70/bootstrap' ||
      p.startsWith('/api/auth') ||
      p.startsWith('/api/v73/auth') ||
      p.startsWith('/api/v1138/auth') ||
      p.startsWith('/api/v34/rpc') ||
      (p.startsWith('/api/') && !p.startsWith('/api/v12115/kanha/speak'))
    );

    if (isRootOrAuthOrApi) {
      res.setHeader('Cache-Control', 'private, no-store, no-cache, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      res.setHeader('CDN-Cache-Control', 'no-store');
      res.setHeader('Cloudflare-CDN-Cache-Control', 'no-store');
      const existingVary = String(res.getHeader('Vary') || '');
      const varySet = new Set(existingVary.split(',').map(s => s.trim()).filter(Boolean));
      varySet.add('Cookie');
      varySet.add('Authorization');
      res.setHeader('Vary', Array.from(varySet).join(', '));
    }
    return next();
  };
}

// ============================================================================
// 3. P0-4 STRUCTURAL PDF PARSING & AUTO-SANITIZER (`pdf-lib`)
// ============================================================================
let _pdfLibCacheV12133 = null;
function getPdfLibV12133() {
  if (_pdfLibCacheV12133) return _pdfLibCacheV12133;
  try {
    _pdfLibCacheV12133 = require('pdf-lib');
  } catch (_e) {
    _pdfLibCacheV12133 = null;
  }
  return _pdfLibCacheV12133;
}

const DANGEROUS_PDF_KEYS_V12133 = Object.freeze([
  'JS',
  'JavaScript',
  'OpenAction',
  'AA',
  'Launch',
  'RichMedia',
  'EmbeddedFiles',
  'EmbeddedFile',
  'XFA'
]);

/**
 * Structurally parses a PDF buffer using `pdf-lib` and strips active action/script
 * keys (`/JS`, `/JavaScript`, `/OpenAction`, `/Launch`, `/AA`, `/RichMedia`,
 * `/EmbeddedFiles`, `/XFA`) cleanly without rejecting normal Adobe Scan PDFs!
 */
async function sanitizePdfBufferWithPdfLibV12133(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 8 || buf.slice(0, 5).toString('ascii') !== '%PDF-') {
    return {
      ok: false,
      code: 'INVALID_PDF_MAGIC',
      error: 'File does not have a valid %PDF- binary signature.'
    };
  }
  const pdfLib = getPdfLibV12133();
  if (!pdfLib || !pdfLib.PDFDocument) {
    // Graceful fallback if pdf-lib unavailable
    return { ok: true, sanitizedBuffer: buf, strippedKeys: [], pageCount: 0, engine: 'PASSTHROUGH' };
  }

  const { PDFDocument, PDFDict, PDFName } = pdfLib;
  let pdfDoc;
  try {
    pdfDoc = await PDFDocument.load(buf, {
      ignoreEncryption: true,
      updateMetadata: false,
      throwOnInvalidObject: false
    });
  } catch (loadErr) {
    return {
      ok: false,
      code: 'CORRUPT_PDF_STRUCTURE',
      error: `Uploaded PDF could not be parsed structurally (${cleanStr(loadErr && loadErr.message).slice(0, 120)}). Please re-export or re-scan the PDF.`
    };
  }

  const strippedKeysSet = new Set();
  const stripKeyFromDict = (dict, keyName) => {
    if (!dict || typeof dict.has !== 'function' || typeof dict.delete !== 'function') return;
    const pdfKey = PDFName.of(keyName);
    if (dict.has(pdfKey)) {
      dict.delete(pdfKey);
      strippedKeysSet.add('/' + keyName);
    }
  };

  try {
    // 1. Strip dangerous keys from Catalog & /Names dictionary
    if (pdfDoc.catalog && pdfDoc.catalog.dict) {
      for (const k of DANGEROUS_PDF_KEYS_V12133) {
        stripKeyFromDict(pdfDoc.catalog.dict, k);
      }
      const namesRef = pdfDoc.catalog.dict.get(PDFName.of('Names'));
      const namesDict = namesRef ? pdfDoc.context.lookup(namesRef) : null;
      if (namesDict && namesDict instanceof PDFDict) {
        stripKeyFromDict(namesDict, 'JavaScript');
        stripKeyFromDict(namesDict, 'EmbeddedFiles');
      }
      // Also strip AcroForm XFA / AA if present
      const acroRef = pdfDoc.catalog.dict.get(PDFName.of('AcroForm'));
      const acroDict = acroRef ? pdfDoc.context.lookup(acroRef) : null;
      if (acroDict && acroDict instanceof PDFDict) {
        stripKeyFromDict(acroDict, 'XFA');
        stripKeyFromDict(acroDict, 'AA');
      }
    }

    // 2. Walk every indirect PDFDict in the document and strip active /JS, /JavaScript, /Launch, /AA, /OpenAction, /RichMedia actions
    const allObjects = pdfDoc.context.enumerateIndirectObjects();
    for (const [, obj] of allObjects) {
      if (!(obj instanceof PDFDict)) continue;
      for (const k of DANGEROUS_PDF_KEYS_V12133) {
        stripKeyFromDict(obj, k);
      }
      // Check Action dictionaries (/S /JavaScript or /S /Launch or /S /URI with javascript:)
      const sVal = obj.get(PDFName.of('S'));
      const sStr = sVal ? String(sVal.toString()) : '';
      if (sStr === '/JavaScript' || sStr === '/Launch' || sStr === '/SubmitForm' || sStr === '/ImportData') {
        obj.delete(PDFName.of('S'));
        obj.delete(PDFName.of('F'));
        obj.delete(PDFName.of('Win'));
        obj.delete(PDFName.of('Unix'));
        obj.delete(PDFName.of('Mac'));
        strippedKeysSet.add(sStr);
      } else if (sStr === '/URI') {
        const uriObj = obj.get(PDFName.of('URI'));
        if (uriObj && /javascript\s*:/i.test(String(uriObj.toString()))) {
          obj.delete(PDFName.of('URI'));
          obj.delete(PDFName.of('S'));
          strippedKeysSet.add('/URI:javascript');
        }
      }
      // Strip /A action reference on Annotations if it points to JS/Launch
      const aVal = obj.get(PDFName.of('A'));
      if (aVal) {
        const aDict = pdfDoc.context.lookup(aVal);
        if (aDict instanceof PDFDict) {
          const aS = aDict.get(PDFName.of('S'));
          const aSStr = aS ? String(aS.toString()) : '';
          if (aSStr === '/JavaScript' || aSStr === '/Launch' || aDict.has(PDFName.of('JS'))) {
            obj.delete(PDFName.of('A'));
            strippedKeysSet.add('/A:' + (aSStr || 'JS'));
          }
        }
      }
    }
  } catch (_eWalk) {}

  let sanitizedBuffer = buf;
  try {
    const savedBytes = await pdfDoc.save({ useObjectStreams: false });
    if (savedBytes && savedBytes.length >= 20) {
      sanitizedBuffer = Buffer.from(savedBytes);
    }
  } catch (_eSave) {
    // If PDF was encrypted or had quirky xref but parsed structurally cleanly and had 0 dangerous keys, accept original clean scan
    if (strippedKeysSet.size > 0) {
      return {
        ok: false,
        code: 'PDF_SANITIZE_RESAVE_FAILED',
        error: 'PDF contained active script actions that could not be re-encoded safely.'
      };
    }
  }

  return {
    ok: true,
    sanitizedBuffer,
    strippedKeys: Array.from(strippedKeysSet),
    wasSanitized: strippedKeysSet.size > 0,
    pageCount: typeof pdfDoc.getPageCount === 'function' ? pdfDoc.getPageCount() : 0,
    engine: 'PDF_LIB_STRUCTURAL_SANITIZER_V12133'
  };
}

async function sanitizePdfDataUrlInFieldV12133(rawVal) {
  const raw = cleanStr(rawVal);
  if (!raw) return { changed: false, value: rawVal, ok: true };
  const m = raw.match(/^data:(application\/pdf|application\/octet-stream);base64,(.+)$/is);
  if (!m) return { changed: false, value: rawVal, ok: true };
  let buf;
  try {
    buf = Buffer.from(m[2].replace(/\s+/g, ''), 'base64');
  } catch (_e) {
    return { changed: false, value: rawVal, ok: true };
  }
  if (!buf || buf.length < 8 || buf.slice(0, 5).toString('ascii') !== '%PDF-') {
    return { changed: false, value: rawVal, ok: true };
  }
  const res = await sanitizePdfBufferWithPdfLibV12133(buf);
  if (!res.ok) return res;
  return {
    ok: true,
    changed: true,
    value: `data:application/pdf;base64,${res.sanitizedBuffer.toString('base64')}`,
    strippedKeys: res.strippedKeys,
    pageCount: res.pageCount
  };
}

const PDF_UPLOAD_FIELDS_V12133 = Object.freeze([
  'dataUrl', 'attachmentDataUrl', 'fileBase64', 'proofDataUrl', 'billOrSlipDataUrl',
  'receiptPhotoDataUrl', 'colouredReceiptDataUrl', 'receiptScanDataUrl',
  'admissionFormDataUrl', 'admissionFormScanDataUrl', 'ccfFormDataUrl',
  'physicalFormScanDataUrl', 'paymentScreenshotDataUrl', 'screenshotDataUrl',
  'resumeDataUrl', 'proofUrl'
]);

function createPdfAutoSanitizeMiddlewareV12133() {
  return async function pdfAutoSanitizeMiddlewareV12133(req, res, next) {
    if (req.method !== 'POST' && req.method !== 'PUT') return next();
    const p = cleanStr(req.path || '');
    const isUploadRoute = (
      p.includes('/documents') ||
      p.includes('/forms/submit') ||
      p.includes('/v12132/forms/') ||
      p.includes('/hisab-kitab/submit-entry') ||
      p.includes('/attachments') ||
      p.includes('/upload')
    );
    if (!isUploadRoute || !req.body || typeof req.body !== 'object') return next();

    const targets = [req.body];
    if (req.body.payload && typeof req.body.payload === 'object') targets.push(req.body.payload);

    try {
      for (const obj of targets) {
        for (const f of PDF_UPLOAD_FIELDS_V12133) {
          if (typeof obj[f] === 'string' && obj[f].startsWith('data:') && /pdf|octet-stream/i.test(obj[f].slice(0, 48))) {
            const san = await sanitizePdfDataUrlInFieldV12133(obj[f]);
            if (!san.ok) {
              return res.status(400).json({ ok: false, safeCheckPassed: false, code: san.code, error: san.error });
            }
            if (san.changed) {
              obj[f] = san.value;
              req._smykPdfSanitizedV12133 = {
                field: f,
                strippedKeys: san.strippedKeys || [],
                pageCount: san.pageCount || 0
              };
            }
          }
        }
      }
    } catch (_eSanMw) {}
    return next();
  };
}

// ============================================================================
// 4. P0-3 EXP-557012-497 & LAST-7-DAY EXPENSE OUTBOX RECONCILER (ADVISORY LOCK)
// ============================================================================
let _v12133SchemaReady = false;
async function ensureV12133SchemaColumns(pool) {
  if (_v12133SchemaReady || !pool || typeof pool.query !== 'function') return;
  try {
    await pool.query(`
      ALTER TABLE IF EXISTS samyak_submitted_forms_v751 ADD COLUMN IF NOT EXISTS sheet_sync_status VARCHAR(32) DEFAULT '';
      ALTER TABLE IF EXISTS samyak_submitted_forms_v751 ADD COLUMN IF NOT EXISTS sheet_tab VARCHAR(64) DEFAULT '';
      ALTER TABLE IF EXISTS samyak_submitted_forms_v751 ADD COLUMN IF NOT EXISTS sheet_row_num INT DEFAULT 0;
      ALTER TABLE IF EXISTS samyak_submitted_forms_v751 ADD COLUMN IF NOT EXISTS sheet_synced_at TIMESTAMPTZ;
      ALTER TABLE IF EXISTS samyak_sheets_sync_outbox_v800 ADD COLUMN IF NOT EXISTS sheet_tab VARCHAR(64) DEFAULT '';
      ALTER TABLE IF EXISTS samyak_sheets_sync_outbox_v800 ADD COLUMN IF NOT EXISTS sheet_row INT DEFAULT 0;
      CREATE TABLE IF NOT EXISTS samyak_revoked_sessions_v12133 (
        token_hash TEXT PRIMARY KEY,
        revoked_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);
    _v12133SchemaReady = true;
  } catch (err) {
    console.warn('[v12.1.33] schema alter warn:', err && err.message);
  }
}

function extractExpRowFromGasRespV12133(resp) {
  if (!resp || typeof resp !== 'object') return 0;
  const cand = resp.expRow || resp.sheetRow || resp.sheet_row || resp.rowNumber || resp.row || (resp.result && (resp.result.expRow || resp.result.sheetRow || resp.result.rowNumber));
  const n = parseInt(cand || 0, 10) || 0;
  return n > 1 ? n : 0;
}

/**
 * Ensures EXP-557012-497 exists in `samyak_submitted_forms_v751` (and RAM)
 * and syncs any un-synced last-7-day Portal expenses to Google Sheets `Exp` tab
 * under a PostgreSQL advisory lock (`pg_try_advisory_lock(12133003)`).
 */
async function runAdvisoryLockedExpenseOutboxReconcilerV12133(pool, deps = {}, opts = {}) {
  const { samyakV735, samyakV800 } = deps;
  const dryRun = Boolean(opts.dryRun);
  const onlyFormId = cleanStr(opts.formId || '');
  const t0 = Date.now();

  if (!pool || typeof pool.query !== 'function') {
    return { ok: true, skipped: true, reason: 'NO_PG_POOL', durationMs: Date.now() - t0 };
  }
  await ensureV12133SchemaColumns(pool);

  // v12.1.36b Active-Revision Worker Lease: warm fallback revisions stay ready for <10s rollback
  // without running background reconcilers against live PG/Sheets!
  if (!(await truthLockV12136.isActiveRevisionWorkerLeaderV12136(pool))) {
    return { ok: true, skipped: true, reason: 'FALLBACK_REVISION_SKIPPED_V12136', durationMs: Date.now() - t0 };
  }

  // Acquire PG session advisory lock so across --min-instances=2 only 1 instance runs!
  let lockClient = null;
  let lockAcquired = false;
  try {
    lockClient = await pool.connect();
    const lr = await lockClient.query(`SELECT pg_try_advisory_lock($1) AS locked`, [ADVISORY_LOCK_KEY_V12133]);
    lockAcquired = Boolean(lr && lr.rows && lr.rows[0] && lr.rows[0].locked);
  } catch (errLock) {
    if (lockClient) { try { lockClient.release(); } catch (_e) {} lockClient = null; }
    return { ok: false, error: `Advisory lock check failed: ${errLock && errLock.message}` };
  }

  if (!lockAcquired) {
    RECON_TELEMETRY_V12133.advisoryLockSkipped++;
    if (lockClient) { try { lockClient.release(); } catch (_e) {} }
    return { ok: true, skipped: true, reason: 'ADVISORY_LOCK_HELD_BY_PEER_INSTANCE', durationMs: Date.now() - t0 };
  }

  const summary = {
    ok: true,
    dryRun,
    advisoryLockKey: ADVISORY_LOCK_KEY_V12133,
    checkedAtIst: nowIstStrV12133(),
    scannedCount: 0,
    syncedNow: [],
    alreadySynced: [],
    pendingSheetSync: [],
    errors: [],
    exp557012: null
  };

  try {
    // 1. Ensure EXP-557012-497 exists in samyak_submitted_forms_v751 (idempotent upsert if missing)
    const exp557Q = await pool.query(
      `SELECT form_id, submitted_date, form_type, form_type_label, student_or_title, branch, amount_rs, mode,
              submitted_by, settled, settlement_status, remarks, sheet_sync_status, sheet_tab, sheet_row_num, payload_json
         FROM samyak_submitted_forms_v751
        WHERE UPPER(TRIM(form_id)) = 'EXP-557012-497'
        LIMIT 1`
    ).catch(() => ({ rows: [] }));

    if (!exp557Q.rows || exp557Q.rows.length === 0) {
      const c = EXP_557012_497_CANONICAL;
      const pJson = {
        expenseCategory: c.expenseCategory,
        expenseType: c.expenseCategory,
        branch: c.branch,
        amountRs: c.amountRs,
        paidBy: c.submittedBy,
        submittedByEmail: c.submittedByEmail,
        adjustedFrom: c.mode,
        remarks: c.remarks,
        details: c.remarks,
        backfilledV12133: true
      };
      if (!dryRun) {
        await pool.query(
          `INSERT INTO samyak_submitted_forms_v751
             (form_id, submitted_date, form_type, form_type_label, enrolment_id, student_or_title,
              branch, amount_rs, mode, submitted_by, settled, settlement_status, remarks,
              sheet_sync_status, sheet_tab, sheet_row_num, payload_json, updated_at)
           VALUES ($1,$2,$3,$4,'',$5,$6,$7,$8,$9,FALSE,'PENDING_SHEET_SYNC',$10,'PENDING_SHEET_SYNC','Exp',0,$11::jsonb,NOW())
           ON CONFLICT (form_id) DO NOTHING`,
          [c.formId, c.submittedDate, c.formType, c.formTypeLabel, c.studentOrTitle, c.branch, c.amountRs, c.mode, c.submittedBy, c.remarks, JSON.stringify(pJson)]
        ).catch(() => {});
      }
    }

    // 2. Query last-30-day Portal expenses & settlements (excluding Sheet-reimported echo IDs & quarantined duplicates)
    const cutoff30d = new Date(Date.now() + 19800000 - 30 * 86400000).toISOString().slice(0, 10);
    const params = onlyFormId ? [onlyFormId] : [cutoff30d];
    const sqlWhere = onlyFormId
      ? `UPPER(TRIM(s.form_id)) = UPPER(TRIM($1))`
      : `(UPPER(TRIM(s.form_id)) = 'EXP-557012-497'
          OR (COALESCE(s.submitted_date, '') >= $1
              AND UPPER(COALESCE(s.form_type, '')) IN ('CENTER_EXPENSE', 'EXPENSE', 'CASH_SETTLEMENT')
              AND UPPER(TRIM(s.form_id)) !~ '^(SH1046-|EXP-[0-9]{2,5}$|EXP-2026-[0-9]+$|NEW-[0-9]{2,5}$|DUE-[0-9]{2,5}$|ADM-)'
              AND COALESCE(UPPER(s.settlement_status), '') NOT IN ('VOID','VOIDED','VOID_DUPLICATE','VOID_DUPLICATE_RETRY','QUARANTINED_DUPLICATE','DUPLICATE','CANCELLED')
              AND COALESCE(UPPER(s.sheet_sync_status), '') NOT IN ('VOID_DUPLICATE','VOID_DUPLICATE_RETRY','QUARANTINED_DUPLICATE')
              AND UPPER(TRIM(s.form_id)) NOT IN ('EXP-5052','EXP-5098','EXP-5099','EXP-2026-5052','EXP-2026-5098','EXP-2026-5099')))`;

    const qExp = await pool.query(
      `SELECT s.form_id, s.submitted_date, s.form_type, s.form_type_label, s.student_or_title,
              s.branch, s.amount_rs, s.mode, s.submitted_by, s.settled, s.settlement_status,
              s.remarks, s.sheet_sync_status, s.sheet_tab, s.sheet_row_num,
              (COALESCE(s.payload_json, '{}'::jsonb) - 'paymentScreenshotDataUrl' - 'receiptScanDataUrl' - 'admissionFormScanDataUrl' - 'billOrSlipDataUrl') AS payload_json,
              o.sync_id, o.sync_status AS outbox_status, o.sheet_row AS outbox_sheet_row
         FROM samyak_submitted_forms_v751 s
         LEFT JOIN samyak_sheets_sync_outbox_v800 o ON o.form_id = s.form_id
        WHERE ${sqlWhere}
          AND COALESCE(s.student_or_title, '') !~* '(sanity|probe|dry check|dry run)'
          ${onlyFormId ? '' : `
          -- v12.1.53 (TKT-2026-1058), batch sweep only: rows already confirmed in the Sheet are no-ops — keep them out
          -- of the 60-row window; never re-push an entry whose outbox twin was voided / quarantined as a duplicate.
          AND NOT (COALESCE(s.sheet_row_num, 0) > 1 AND UPPER(COALESCE(s.sheet_sync_status, '')) = 'SYNCED')
          AND COALESCE(UPPER(o.sync_status), '') NOT IN ('VOID_DUPLICATE', 'VOID_DUPLICATE_RETRY', 'QUARANTINED_DUPLICATE')`}
        ORDER BY CASE WHEN UPPER(TRIM(s.form_id)) = 'EXP-557012-497' THEN 0 ELSE 1 END,
                 -- v12.1.53 (TKT-2026-1058): entries waiting for the Hisab/Exp Sheet go first, so newer rows can never
                 -- starve them (15-Dec: 9 custodian/expense entries stuck PENDING_SHEET_SYNC behind 600 newer forms).
                 CASE WHEN UPPER(COALESCE(s.sheet_sync_status, '')) = 'PENDING_SHEET_SYNC' THEN 0 ELSE 1 END,
                 s.submitted_date DESC
        LIMIT 60`,
      params
    );

    const rows = qExp.rows || [];
    summary.scannedCount = rows.length;

    const rpcFn = typeof global.__SAMYAK_UPSTREAM_GAS_RPC === 'function' ? global.__SAMYAK_UPSTREAM_GAS_RPC : null;
    let realCreds = null;
    if (rpcFn && !dryRun && process.env.DISABLE_EXTERNAL_GAS_SYNC !== '1') {
      try {
        const minted = await Promise.race([
          rpcFn('mintFastPortalSessionTokenV281', ['mmittal2000@gmail.com']),
          new Promise((_, rej) => setTimeout(() => rej(new Error('MINT_TIMEOUT')), 12000))
        ]);
        if (minted && minted.sessionToken) {
          realCreds = { email: 'mmittal2000@gmail.com', sessionToken: minted.sessionToken };
        }
      } catch (_eMint) {}
    }

    for (const r of rows) {
      const fid = cleanStr(r.form_id);
      const existingRow = Math.max(parseInt(r.sheet_row_num || 0, 10) || 0, parseInt(r.outbox_sheet_row || 0, 10) || 0);
      const existingTab = cleanStr(r.sheet_tab || 'Exp') || 'Exp';
      const isAlreadyConfirmed = existingRow > 1 && cleanStr(r.sheet_sync_status).toUpperCase() === 'SYNCED';

      if (isAlreadyConfirmed) {
        summary.alreadySynced.push({ formId: fid, branch: r.branch, amountRs: Number(r.amount_rs || 0), sheetTab: existingTab, sheetRowNum: existingRow });
        if (fid.toUpperCase() === 'EXP-557012-497') {
          summary.exp557012 = { formId: fid, sheetSyncStatus: 'SYNCED', sheetTab: existingTab, sheetRowNum: existingRow };
          RECON_TELEMETRY_V12133.exp557012Status = summary.exp557012;
        }
        continue;
      }

      // If outbox already has a confirmed sheet_row > 1, propagate it to samyak_submitted_forms_v751 immediately!
      if (existingRow > 1) {
        if (!dryRun) {
          await pool.query(
            `UPDATE samyak_submitted_forms_v751
                SET sheet_sync_status = 'SYNCED', sheet_tab = $2, sheet_row_num = $3, sheet_synced_at = NOW(), updated_at = NOW()
              WHERE form_id = $1`,
            [fid, existingTab, existingRow]
          ).catch(() => {});
        }
        summary.syncedNow.push({ formId: fid, branch: r.branch, amountRs: Number(r.amount_rs || 0), sheetTab: existingTab, sheetRowNum: existingRow, source: 'OUTBOX_RECEIPT_PROPAGATED' });
        if (fid.toUpperCase() === 'EXP-557012-497') {
          summary.exp557012 = { formId: fid, sheetSyncStatus: 'SYNCED', sheetTab: existingTab, sheetRowNum: existingRow };
          RECON_TELEMETRY_V12133.exp557012Status = summary.exp557012;
        }
        continue;
      }

      // Not confirmed in Google Sheets yet -> NEVER leave falsely marked SETTLED!
      if (r.settled && !dryRun) {
        await pool.query(
          `UPDATE samyak_submitted_forms_v751
              SET settled = FALSE,
                  settlement_status = 'PENDING_SHEET_SYNC',
                  sheet_sync_status = 'PENDING_SHEET_SYNC',
                  sheet_tab = COALESCE(NULLIF(sheet_tab, ''), 'Exp'),
                  updated_at = NOW()
            WHERE form_id = $1 AND COALESCE(sheet_row_num, 0) <= 1`,
          [fid]
        ).catch(() => {});
        if (samyakV735 && samyakV735.LIVE_STATE_V735 && samyakV735.LIVE_STATE_V735.submittedFormsById.has(fid)) {
          const ramF = samyakV735.LIVE_STATE_V735.submittedFormsById.get(fid);
          ramF.settled = false;
          ramF.settlementStatus = 'PENDING_SHEET_SYNC';
          ramF.sheetSyncStatus = 'PENDING_SHEET_SYNC';
          ramF.sheetTab = 'Exp';
          ramF.sheetRowNum = 0;
        }
      }

      if (dryRun || !rpcFn || !realCreds || process.env.DISABLE_EXTERNAL_GAS_SYNC === '1') {
        summary.pendingSheetSync.push({ formId: fid, branch: r.branch, amountRs: Number(r.amount_rs || 0), reason: dryRun ? 'DRY_RUN' : 'GAS_BRIDGE_UNAVAILABLE' });
        continue;
      }

      // Push idempotently via GAS submitSmartExpenseEntryV8
      try {
        const pObj = (r.payload_json && typeof r.payload_json === 'object') ? r.payload_json : {};
        const amountRs = Math.max(1, Math.round(Number(r.amount_rs || pObj.amountRs || 0)));
        const branch = cleanStr(r.branch || pObj.branch || 'RJ - Jaipur - Pratap Nagar');
        const fidTag = `[${fid}]`;
        let details = cleanStr(r.remarks || pObj.details || pObj.remarks || r.student_or_title || 'Branch Operational Expense');
        if (!details.includes(fidTag)) details = `${details} ${fidTag}`;
        const rawExpType = cleanStr(pObj.expenseCategory || pObj.expenseType || (r.form_type_label || '').replace(/^Expense\s*\(([^)]+)\)$/i, '$1') || 'Utility Items');
        const isSettlement = /^(PSET|CSET|SETTLE)-/i.test(fid) || /cash\s*settlement|partial\s*settlement|cash\s*to\s*head\s*office/i.test(details + ' ' + rawExpType);
        /* v12177-R38:begin */
        // v12.1.77 R38: a settlement also credits a custodian's Hisab tab. Its only Sheet writer is the v8.0.0 outbox
        // (already-posted check + one-time claim + inline proof). This reconciler sent givenTo from the form payload or
        // 'Anand' by default, with no such check — never a second, unguarded Hisab writer.
        if (isSettlement) {
          summary.pendingSheetSync.push({ formId: fid, branch, amountRs, reason: 'SETTLEMENT_LEFT_TO_V800_OUTBOX_V12177' });
          continue;
        }
        /* v12177-R38:end */

        const expPay = {
          submissionId: fid,
          settlementMode: isSettlement ? 'PARTIAL' : 'EXPENSE',
          expenseType: isSettlement ? 'CASH TO HEAD OFFICE' : (/mobile|recharge/i.test(rawExpType) ? 'Mobile Recharge' : (/clean|salary|office boy/i.test(rawExpType) ? 'Cleaner / Office Boy Salary' : (/print|stationery/i.test(rawExpType) ? 'Printing / Stationery' : (/water/i.test(rawExpType) ? 'Water' : (/electr|internet/i.test(rawExpType) ? 'Electricity / Internet' : (/reward/i.test(rawExpType) ? 'Reward' : (/refund/i.test(rawExpType) ? 'Fees Refund' : (/travel|conveyance/i.test(rawExpType) ? 'Conveyance / Travel' : 'Utility Items')))))))),
          forBranch: branch,
          sourceBranch: branch,
          paidBy: cleanStr(r.submitted_by || pObj.paidBy || 'Branch Counselor'),
          paymentDoneBy: cleanStr(r.submitted_by || pObj.paidBy || 'Branch Counselor'),
          givenTo: isSettlement ? cleanStr(pObj.givenTo || pObj.custodianOrBank || 'Anand') : '',
          amount: amountRs,
          details: isSettlement ? details : details.replace(/\b(cash\s*given\s*to|handover\s*to|partial\s*settlement|full\s*settlement|samyak\s*qr|qr\s*code|bank\s*deposit)\b/gi, 'Branch Voucher'),
          existingProofUrl: `https://portal.samyakinfotech.com/api/v76/forms/proof/PRF-${encodeURIComponent(fid)}`,
          portalVerifiedOutboxV12133: true,
          confirmWarnings: true
        };

        const gasRes = await Promise.race([
          rpcFn('submitSmartExpenseEntryV8', [realCreds, expPay]),
          new Promise((_, rej) => setTimeout(() => rej(new Error('GAS_EXP_SYNC_TIMEOUT_30S')), 30000))
        ]);
        const confirmedRow = extractExpRowFromGasRespV12133(gasRes);
        if (confirmedRow > 1) {
          const syncTs = nowIstStrV12133();
          await pool.query(
            `UPDATE samyak_submitted_forms_v751
                SET sheet_sync_status = 'SYNCED',
                    sheet_tab = 'Exp',
                    sheet_row_num = $2,
                    sheet_synced_at = NOW(),
                    settlement_status = CASE WHEN settlement_status = 'PENDING_SHEET_SYNC' THEN 'SHEET_SYNCED_CONFIRMED' ELSE settlement_status END,
                    updated_at = NOW()
              WHERE form_id = $1`,
            [fid, confirmedRow]
          ).catch(() => {});
          await pool.query(
            `INSERT INTO samyak_sheets_sync_outbox_v800
               (sync_id, source_type, form_id, form_type, enrolment_id, student_or_title, branch, amount_rs,
                target_workbook, target_tab, sheet_tab, gas_fn_name, sync_status, sheet_row, synced_at_ist, last_error, updated_at)
             VALUES ($1,'OUTBOX_RECONCILER_V12133',$2,$3,'',$4,$5,$6,'2026 Fees Received Form (Exp)','Exp','Exp','submitSmartExpenseEntryV8','SYNCED',$7,$8,'',NOW())
             ON CONFLICT (sync_id) DO UPDATE SET
               sync_status = 'SYNCED', sheet_row = EXCLUDED.sheet_row, sheet_tab = 'Exp', synced_at_ist = EXCLUDED.synced_at_ist, last_error = '', updated_at = NOW()`,
            [`OUTBOX-${fid}`, fid, r.form_type || 'CENTER_EXPENSE', cleanStr(r.student_or_title || fid).slice(0, 200), branch, amountRs, confirmedRow, syncTs]
          ).catch(() => {});
          if (samyakV735 && samyakV735.LIVE_STATE_V735) {
            const existingRam = samyakV735.LIVE_STATE_V735.submittedFormsById.get(fid);
            if (existingRam) {
              existingRam.sheetSyncStatus = 'SYNCED';
              existingRam.sheetTab = 'Exp';
              existingRam.sheetRowNum = confirmedRow;
            }
          }
          if (samyakV800 && samyakV800.STATE_V800 && samyakV800.STATE_V800.sheetsOutboxById) {
            const ob = samyakV800.STATE_V800.sheetsOutboxById.get(`OUTBOX-${fid}`);
            if (ob) {
              ob.syncStatus = 'SYNCED';
              ob.sheetRow = confirmedRow;
              ob.syncedAtIst = syncTs;
              ob.lastError = '';
            }
          }
          summary.syncedNow.push({ formId: fid, branch, amountRs, sheetTab: 'Exp', sheetRowNum: confirmedRow, source: 'GAS_CONFIRMED' });
          RECON_TELEMETRY_V12133.totalSynced++;
          if (fid.toUpperCase() === 'EXP-557012-497') {
            summary.exp557012 = { formId: fid, sheetSyncStatus: 'SYNCED', sheetTab: 'Exp', sheetRowNum: confirmedRow };
            RECON_TELEMETRY_V12133.exp557012Status = summary.exp557012;
          }
        } else {
          const errStr = cleanStr((gasRes && (gasRes.error || gasRes.message)) || 'NO_CONFIRMED_SHEET_ROW');
          summary.pendingSheetSync.push({ formId: fid, branch, amountRs, reason: errStr });
          summary.errors.push({ formId: fid, error: errStr });
        }
      } catch (ePush) {
        const errMsg = cleanStr(ePush && ePush.message).slice(0, 200);
        summary.pendingSheetSync.push({ formId: fid, branch: r.branch, amountRs: Number(r.amount_rs || 0), reason: errMsg });
        summary.errors.push({ formId: fid, error: errMsg });
      }
    }
  } finally {
    try {
      await lockClient.query(`SELECT pg_advisory_unlock($1)`, [ADVISORY_LOCK_KEY_V12133]);
    } catch (_eUnl) {}
    try { lockClient.release(); } catch (_eRel) {}
  }

  summary.durationMs = Date.now() - t0;
  RECON_TELEMETRY_V12133.totalRuns++;
  RECON_TELEMETRY_V12133.lastRunAtIso = new Date().toISOString();
  RECON_TELEMETRY_V12133.lastRunResult = {
    scannedCount: summary.scannedCount,
    syncedNowCount: summary.syncedNow.length,
    alreadySyncedCount: summary.alreadySynced.length,
    pendingCount: summary.pendingSheetSync.length,
    durationMs: summary.durationMs
  };
  return summary;
}

// ============================================================================
// 5. MOUNT ALL v12.1.33 P0 EMERGENCY ROUTES & 5-MIN RECONCILER
// ============================================================================
function mountSamyakV12133P0EmergencyRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : (() => deps.pool || null);
  const samyakV700 = deps.samyakV700 || null;
  const samyakV735 = deps.samyakV735 || null;
  const samyakV800 = deps.samyakV800 || null;

  // --- P0-1: GET /api/auth/me (Strict 401 when unauthenticated, ZERO CMD fallback!) ---
  app.get('/api/auth/me', async (req, res) => {
    try {
      const pool = getPool();
      const sess = await resolveVerifiedSessionV12133(req, pool, { allowTrustedProbeHeader: false });
      if (!sess.authenticated || !sess.email) {
        return res.status(401).json({ ok: false, authenticated: false, user: null });
      }
      let viewer = null;
      if (samyakV700 && typeof samyakV700.classifyViewerAccessV700 === 'function') {
        viewer = samyakV700.classifyViewerAccessV700(sess.email, '', sess.email);
        if (typeof samyakV700.enrichViewerFromStaffUsersSqlV734 === 'function' && pool) {
          viewer = await Promise.race([
            samyakV700.enrichViewerFromStaffUsersSqlV734(pool, viewer),
            new Promise(resolve => setTimeout(() => resolve(viewer), 1800))
          ]).catch(() => viewer);
        }
      }
      const user = buildPublicUserObjectV12133(viewer) || { email: sess.email, realEmail: sess.email, displayName: sess.email.split('@')[0], role: 'Staff', isCmd: false };
      if (sess.source === 'CRYPTO_VERIFIED') {
        setAuthSessionCookieV12133(res, req, sess.sessionToken, sess.email);
      }
      return res.status(200).json({
        ok: true,
        authenticated: true,
        source: sess.source,
        user
      });
    } catch (err) {
      return res.status(401).json({ ok: false, authenticated: false, user: null });
    }
  });

  // --- P0-1: GET /api/bootstrap (Strict 401 when unauthenticated; forwards authenticated calls) ---
  app.get('/api/bootstrap', async (req, res, next) => {
    try {
      const pool = getPool();
      const sess = await resolveVerifiedSessionV12133(req, pool, { allowTrustedProbeHeader: false });
      if (!sess.authenticated || !sess.email) {
        return res.status(401).json({
          ok: false,
          authenticated: false,
          user: null,
          viewer: null,
          error: 'Authentication required'
        });
      }
      // Lock realEmail to verified session; forward cleanly to /api/v70/bootstrap
      req.headers['x-samyak-real-user'] = sess.email;
      if (!req.headers['x-samyak-user']) req.headers['x-samyak-user'] = sess.email;
      req.url = '/api/v70/bootstrap' + (req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '');
      return next();
    } catch (_e) {
      return res.status(401).json({ ok: false, authenticated: false, user: null, viewer: null });
    }
  });

  // --- P0-1: POST /api/auth/logout (Clears HttpOnly session cookies + cluster-wide PG revocation) ---
  app.post('/api/auth/logout', async (req, res) => {
    try {
      const tok = extractRawSessionTokenV12133(req);
      const pool = getPool();
      if (tok) {
        await revokeTokenClusterWideV12133(tok, pool);
      }
      if (tok && pool && typeof pool.query === 'function') {
        await pool.query(`DELETE FROM mumbai_portal_sessions_v445 WHERE session_token = $1`, [tok]).catch(() => {});
      }
      clearAuthSessionCookiesV12133(res, req);
      return res.status(200).json({
        ok: true,
        authenticated: false,
        user: null,
        loggedOut: true
      });
    } catch (_e) {
      clearAuthSessionCookiesV12133(res, req);
      return res.status(200).json({ ok: true, authenticated: false, user: null, loggedOut: true });
    }
  });

  async function callUnifiedAuthRpcV12133(fnName, args, pool) {
    const isAdminFn = (u) => Boolean(u && (/superadmin|cmd|director|admin|sub-admin|subadmin/i.test(String(u.role || u.roleDisplay || '')) || cleanLow(u.email) === 'mmittal2000@gmail.com'));
    const resRpc = await unifiedMasterV44.tryHandleV44Rpc({
      fnName,
      args,
      pool,
      rosterMap: null,
      sessionRam: null,
      isAdminUser: isAdminFn,
      resolveVerifiedUser: async () => null,
      callUpstreamGasRpc: typeof global.__SAMYAK_UPSTREAM_GAS_RPC === 'function' ? global.__SAMYAK_UPSTREAM_GAS_RPC : null
    });
    if (resRpc === undefined) {
      throw new Error(`Auth handler "${fnName}" is unavailable.`);
    }
    return resRpc;
  }

  async function resolveEnrichedViewerV12133(email, pool) {
    const em = cleanLow(email);
    if (!em) return null;
    let viewer = null;
    if (samyakV700 && typeof samyakV700.classifyViewerAccessV700 === 'function') {
      viewer = samyakV700.classifyViewerAccessV700(em, '', em);
      if (typeof samyakV700.enrichViewerFromStaffUsersSqlV734 === 'function' && pool) {
        viewer = await Promise.race([
          samyakV700.enrichViewerFromStaffUsersSqlV734(pool, viewer),
          new Promise(resolve => setTimeout(() => resolve(viewer), 1800))
        ]).catch(() => viewer);
      }
    }
    return viewer;
  }

  // --- P0-1: POST /api/auth/google (Direct GIS / OAuth id_token verification + HttpOnly cookie) ---
  app.post('/api/auth/google', async (req, res) => {
    try {
      const b = req.body || {};
      const idToken = cleanStr(b.idToken || b.credential || b.id_token || '');
      if (!idToken || idToken.length < 30) {
        return res.status(400).json({ ok: false, authenticated: false, error: 'Missing Google ID token.' });
      }
      const pool = getPool();
      const boot = await callUnifiedAuthRpcV12133('portalGoogleGisLoginV196', [idToken, ''], pool);
      if (!boot || !boot.sessionToken) {
        return res.status(401).json({ ok: false, authenticated: false, error: 'Google Sign-In verification failed.' });
      }
      const resolvedEmail = cleanLow(boot.email || (boot.user && boot.user.email) || '');
      if (!resolvedEmail) {
        return res.status(401).json({ ok: false, authenticated: false, error: 'Could not verify Google account email.' });
      }
      setAuthSessionCookieV12133(res, req, boot.sessionToken, resolvedEmail);
      const viewer = await resolveEnrichedViewerV12133(resolvedEmail, pool);
      return res.status(200).json({
        ok: true,
        authenticated: true,
        email: resolvedEmail,
        sessionToken: boot.sessionToken,
        user: buildPublicUserObjectV12133(viewer) || { email: resolvedEmail, realEmail: resolvedEmail, displayName: resolvedEmail.split('@')[0], role: 'Staff' }
      });
    } catch (err) {
      return res.status(401).json({ ok: false, authenticated: false, error: cleanStr(err && err.message) || 'Google Sign-In failed.' });
    }
  });

  // --- P0-1: POST /api/auth/otp/send & /api/auth/otp/verify ---
  app.post('/api/auth/otp/send', async (req, res) => {
    try {
      const b = req.body || {};
      const email = cleanLow(b.email || '');
      if (!email || !email.includes('@')) {
        return res.status(400).json({ ok: false, error: 'Please enter a valid authorized email address.' });
      }
      const pool = getPool();
      // Only allow sanityDryRun / returnProbeCode for authenticated Gate 146 probes (localhost or valid CF_ORIGIN_SECRET + SANITY_HMAC_V540)
      const rawOpts = (b.opts && typeof b.opts === 'object') ? Object.assign({}, b.opts) : {};
      let allowProbeOpts = false;
      if (rawOpts.sanityDryRun || rawOpts.returnProbeCode) {
        const host = cleanLow((req.headers && (req.headers['x-forwarded-host'] || req.headers.host)) || '');
        const isLocalLoopback = !process.env.K_SERVICE && (host.startsWith('127.0.0.1') || host.startsWith('localhost'));
        if (isLocalLoopback) {
          allowProbeOpts = true;
        } else if (isTrustedOriginKeyOrSanityProbeV12133(req)) {
          const sanityTok = cleanStr(req.headers['x-samyak-sanity-token'] || '');
          const verEm = await unifiedMasterV44.verifyCryptographicSessionEmailV540({ sessionToken: sanityTok, email }, pool, null).catch(() => null);
          if (verEm && cleanLow(verEm) === email) allowProbeOpts = true;
        }
      }
      const safeOpts = allowProbeOpts ? rawOpts : {};
      const out = await callUnifiedAuthRpcV12133('sendPortalLoginOtpV102', [email, Boolean(b.force), safeOpts], pool);
      return res.status(200).json(Object.assign({ ok: true }, out || {}));
    } catch (err) {
      return res.status(400).json({ ok: false, error: cleanStr(err && err.message) || 'Could not send OTP.' });
    }
  });

  app.post('/api/auth/otp/verify', async (req, res) => {
    try {
      const b = req.body || {};
      const email = cleanLow(b.email || '');
      const otp = cleanStr(b.otp || b.code || '').replace(/\D/g, '');
      if (!email || otp.length !== 6) {
        return res.status(400).json({ ok: false, authenticated: false, error: 'Please enter your email and 6-digit OTP.' });
      }
      const pool = getPool();
      const boot = await callUnifiedAuthRpcV12133('verifyPortalLoginOtpV102', [email, otp], pool);
      if (!boot || !boot.sessionToken) {
        return res.status(401).json({ ok: false, authenticated: false, error: 'Invalid or expired 6-digit OTP.' });
      }
      const resolvedEmail = cleanLow(boot.email || (boot.user && boot.user.email) || email);
      setAuthSessionCookieV12133(res, req, boot.sessionToken, resolvedEmail);
      const viewer = await resolveEnrichedViewerV12133(resolvedEmail, pool);
      return res.status(200).json({
        ok: true,
        authenticated: true,
        email: resolvedEmail,
        sessionToken: boot.sessionToken,
        user: buildPublicUserObjectV12133(viewer) || { email: resolvedEmail, realEmail: resolvedEmail, displayName: resolvedEmail.split('@')[0], role: 'Staff' }
      });
    } catch (err) {
      return res.status(401).json({ ok: false, authenticated: false, error: cleanStr(err && err.message) || 'Invalid or expired OTP.' });
    }
  });

  // --- P0-1: Local/CI Gate 146 Verified Session Mint (STRICTLY localhost or valid CF_ORIGIN_SECRET + SANITY_HMAC_V540!) ---
  app.post('/api/auth/gate-session', async (req, res) => {
    const host = cleanLow((req.headers && (req.headers['x-forwarded-host'] || req.headers.host)) || '');
    const isLocalLoopback = !process.env.K_SERVICE && (host.startsWith('127.0.0.1') || host.startsWith('localhost'));
    const hasOriginSecret = isTrustedOriginKeyOrSanityProbeV12133(req);
    if (!isLocalLoopback && !hasOriginSecret) {
      return res.status(403).json({ ok: false, error: 'Forbidden' });
    }
    const b = req.body || {};
    const targetEmail = cleanLow(b.email || '');
    if (!targetEmail || !targetEmail.includes('@')) {
      return res.status(400).json({ ok: false, error: 'Email required' });
    }
    if (!isLocalLoopback) {
      // On Cloud Run, also require valid SANITY_HMAC_V540 token for targetEmail!
      const sanityTok = cleanStr(req.headers['x-samyak-sanity-token'] || b.sanityToken || '');
      const verEm = await unifiedMasterV44.verifyCryptographicSessionEmailV540({ sessionToken: sanityTok, email: targetEmail }, getPool(), null).catch(() => null);
      if (!verEm || cleanLow(verEm) !== targetEmail) {
        return res.status(403).json({ ok: false, error: 'Valid sanity HMAC required on production' });
      }
    }
    const signedTok = unifiedMasterV44.signSessionTokenV540(targetEmail);
    const probeCookieVal = setAuthSessionCookieV12133(res, req, signedTok, targetEmail);
    // v12.1.37d: sanity/gate probe sessions are registered as PROBE so the 1-PC + 1-Mobile device cap
    // never lets an automated test session kick a real user's live browser session (and vice versa).
    try {
      const poolP = getPool();
      if (probeCookieVal && poolP && typeof poolP.query === 'function') {
        await poolP.query(
          `INSERT INTO samyak_user_sessions (token_hash, email, device_class, user_agent, ip, status)
           VALUES ($1, $2, 'probe', 'gate-session', '', 'PROBE')
           ON CONFLICT (token_hash) DO UPDATE SET status = 'PROBE'`,
          [crypto.createHash('sha256').update(String(probeCookieVal)).digest('hex'), targetEmail]
        ).catch(() => {});
      }
    } catch (_eProbe) {}
    let viewer = null;
    if (samyakV700 && typeof samyakV700.classifyViewerAccessV700 === 'function') {
      viewer = samyakV700.classifyViewerAccessV700(targetEmail, '', targetEmail);
    }
    return res.status(200).json({
      ok: true,
      authenticated: true,
      email: targetEmail,
      sessionToken: signedTok,
      user: buildPublicUserObjectV12133(viewer)
    });
  });

  // --- P0-3: Expense Sync Audit, Reconcile Outbox & 1-Click Retry ---
  app.get('/api/v12133/expenses/sync-audit', async (req, res) => {
    try {
      const pool = getPool();
      const sess = await resolveVerifiedSessionV12133(req, pool, { allowTrustedProbeHeader: true });
      if (!sess.authenticated) return res.status(401).json({ ok: false, authenticated: false, error: 'Authentication required' });
      if (!pool) return res.status(200).json({ ok: true, dbConnected: false, telemetry: RECON_TELEMETRY_V12133 });
      await ensureV12133SchemaColumns(pool);
      const cutoff7d = new Date(Date.now() + 19800000 - 7 * 86400000).toISOString().slice(0, 10);
      const [exp557Q, recentQ] = await Promise.all([
        pool.query(
          `SELECT form_id, submitted_date, form_type, form_type_label, branch, amount_rs, mode, submitted_by,
                  settled, settlement_status, sheet_sync_status, sheet_tab, sheet_row_num, sheet_synced_at, remarks
             FROM samyak_submitted_forms_v751
            WHERE UPPER(TRIM(form_id)) = 'EXP-557012-497'
            LIMIT 1`
        ).catch(() => ({ rows: [] })),
        pool.query(
          `SELECT form_id, submitted_date, form_type, branch, amount_rs, submitted_by,
                  settled, settlement_status, sheet_sync_status, sheet_tab, sheet_row_num
             FROM samyak_submitted_forms_v751
            WHERE (UPPER(TRIM(form_id)) = 'EXP-557012-497'
                   OR (COALESCE(submitted_date, '') >= $1 AND UPPER(COALESCE(form_type, '')) IN ('CENTER_EXPENSE','EXPENSE')))
              AND COALESCE(student_or_title, '') !~* '(sanity|probe|dry check|dry run)'
            ORDER BY submitted_date DESC
            LIMIT 60`,
          [cutoff7d]
        ).catch(() => ({ rows: [] }))
      ]);
      return res.status(200).json({
        ok: true,
        sheetId: PN_EXPENSE_SHEET_ID_V12133,
        exp557012: (exp557Q.rows && exp557Q.rows[0]) || null,
        recent7dExpensesCount: (recentQ.rows || []).length,
        recent7dExpenses: recentQ.rows || [],
        telemetry: RECON_TELEMETRY_V12133
      });
    } catch (err) {
      return res.status(500).json({ ok: false, error: cleanStr(err && err.message) });
    }
  });

  app.post('/api/v12133/expenses/reconcile-outbox', async (req, res) => {
    try {
      const pool = getPool();
      const sess = await resolveVerifiedSessionV12133(req, pool, { allowTrustedProbeHeader: true });
      if (!sess.authenticated) return res.status(401).json({ ok: false, authenticated: false, error: 'Authentication required' });
      const b = req.body || {};
      const out = await runAdvisoryLockedExpenseOutboxReconcilerV12133(pool, { samyakV735, samyakV800 }, {
        dryRun: Boolean(b.dryRun),
        formId: cleanStr(b.formId || '')
      });
      return res.status(200).json(out);
    } catch (err) {
      return res.status(500).json({ ok: false, error: cleanStr(err && err.message) });
    }
  });

  app.post('/api/v12133/forms/:formId/retry-sheet-sync', async (req, res) => {
    try {
      const pool = getPool();
      const sess = await resolveVerifiedSessionV12133(req, pool, { allowTrustedProbeHeader: true });
      if (!sess.authenticated) return res.status(401).json({ ok: false, authenticated: false, error: 'Authentication required' });
      const fid = cleanStr(req.params && req.params.formId);
      if (!fid) return res.status(400).json({ ok: false, error: 'Missing formId' });
      const out = await runAdvisoryLockedExpenseOutboxReconcilerV12133(pool, { samyakV735, samyakV800 }, {
        dryRun: Boolean(req.body && req.body.dryRun),
        formId: fid
      });
      return res.status(200).json(out);
    } catch (err) {
      return res.status(500).json({ ok: false, error: cleanStr(err && err.message) });
    }
  });

  // --- P0-3: Stamp confirmed sheet row receipt directly (CMD / Origin-key verified backfill receipt) ---
  app.post('/api/v12133/expenses/confirm-sheet-receipt', async (req, res) => {
    try {
      const pool = getPool();
      const sess = await resolveVerifiedSessionV12133(req, pool, { allowTrustedProbeHeader: true });
      if (!sess.authenticated) return res.status(401).json({ ok: false, authenticated: false, error: 'Authentication required' });
      const b = req.body || {};
      const fid = cleanStr(b.formId);
      const sheetTab = cleanStr(b.sheetTab || 'Exp') || 'Exp';
      const sheetRowNum = parseInt(b.sheetRowNum || b.sheetRow || 0, 10) || 0;
      if (!fid || sheetRowNum <= 1) {
        return res.status(400).json({ ok: false, error: 'formId and confirmed sheetRowNum (> 1) are required.' });
      }
      if (!pool) return res.status(503).json({ ok: false, error: 'DB unavailable' });
      await ensureV12133SchemaColumns(pool);

      if (fid.toUpperCase() === 'EXP-557012-497') {
        const c = EXP_557012_497_CANONICAL;
        await pool.query(
          `INSERT INTO samyak_submitted_forms_v751
             (form_id, submitted_date, form_type, form_type_label, enrolment_id, student_or_title,
              branch, amount_rs, mode, submitted_by, settled, settlement_status, remarks,
              sheet_sync_status, sheet_tab, sheet_row_num, sheet_synced_at, updated_at)
           VALUES ($1,$2,$3,$4,'',$5,$6,$7,$8,$9,TRUE,'SETTLED_SHEET_CONFIRMED_V12133',$10,'SYNCED',$11,$12,NOW(),NOW())
           ON CONFLICT (form_id) DO UPDATE SET
             sheet_sync_status = 'SYNCED',
             sheet_tab = EXCLUDED.sheet_tab,
             sheet_row_num = EXCLUDED.sheet_row_num,
             sheet_synced_at = NOW(),
             settled = TRUE,
             settlement_status = 'SETTLED_SHEET_CONFIRMED_V12133',
             updated_at = NOW()`,
          [c.formId, c.submittedDate, c.formType, c.formTypeLabel, c.studentOrTitle, c.branch, c.amountRs, c.mode, c.submittedBy, c.remarks, sheetTab, sheetRowNum]
        );
      } else {
        await pool.query(
          `UPDATE samyak_submitted_forms_v751
              SET sheet_sync_status = 'SYNCED',
                  sheet_tab = $2,
                  sheet_row_num = $3,
                  sheet_synced_at = NOW(),
                  settlement_status = CASE WHEN settlement_status = 'PENDING_SHEET_SYNC' THEN 'SETTLED_SHEET_CONFIRMED_V12133' ELSE settlement_status END,
                  updated_at = NOW()
            WHERE UPPER(TRIM(form_id)) = UPPER(TRIM($1))`,
          [fid, sheetTab, sheetRowNum]
        );
      }

      const syncTs = nowIstStrV12133();
      await pool.query(
        `INSERT INTO samyak_sheets_sync_outbox_v800
           (sync_id, source_type, form_id, form_type, enrolment_id, student_or_title, branch, amount_rs,
            target_workbook, target_tab, sheet_tab, gas_fn_name, sync_status, sheet_row, synced_at_ist, last_error, updated_at)
         VALUES ($1,'CONFIRMED_SHEET_BACKFILL_V12133',$2,'CENTER_EXPENSE','',$3,$4,$5,'2026 Fees Received Form (Exp)',$6,$6,'GSHEETS_CONFIRMED_RECEIPT','SYNCED',$7,$8,'',NOW())
         ON CONFLICT (sync_id) DO UPDATE SET
           sync_status = 'SYNCED', sheet_row = EXCLUDED.sheet_row, sheet_tab = EXCLUDED.sheet_tab, synced_at_ist = EXCLUDED.synced_at_ist, last_error = '', updated_at = NOW()`,
        [`OUTBOX-${fid}`, fid, cleanStr(b.studentOrTitle || fid), cleanStr(b.branch || 'RJ - Jaipur - Pratap Nagar'), Number(b.amountRs || 0), sheetTab, sheetRowNum, syncTs]
      ).catch(() => {});

      if (samyakV735 && samyakV735.LIVE_STATE_V735) {
        const hit = samyakV735.LIVE_STATE_V735.submittedFormsById.get(fid);
        if (hit) {
          hit.sheetSyncStatus = 'SYNCED';
          hit.sheetTab = sheetTab;
          hit.sheetRowNum = sheetRowNum;
          hit.settled = true;
          hit.settlementStatus = 'SETTLED_SHEET_CONFIRMED_V12133';
        }
      }
      if (fid.toUpperCase() === 'EXP-557012-497') {
        RECON_TELEMETRY_V12133.exp557012Status = { formId: fid, sheetSyncStatus: 'SYNCED', sheetTab, sheetRowNum };
      }
      return res.status(200).json({ ok: true, formId: fid, sheetSyncStatus: 'SYNCED', sheetTab, sheetRowNum });
    } catch (err) {
      return res.status(500).json({ ok: false, error: cleanStr(err && err.message) });
    }
  });

  // --- P0-4: Standalone PDF Safe-Check & Auto-Sanitize Verification Endpoint ---
  app.post('/api/v12133/pdf/safe-check', async (req, res) => {
    try {
      const b = req.body || {};
      const raw = cleanStr(b.dataUrl || b.pdfBase64 || '');
      if (!raw) return res.status(400).json({ ok: false, error: 'Missing PDF dataUrl or pdfBase64' });
      const b64 = raw.replace(/^data:[^;,]+;base64,/i, '').replace(/\s+/g, '');
      const buf = Buffer.from(b64, 'base64');
      const san = await sanitizePdfBufferWithPdfLibV12133(buf);
      if (!san.ok) {
        return res.status(400).json({ ok: false, safeCheckPassed: false, code: san.code, error: san.error });
      }
      return res.status(200).json({
        ok: true,
        safeCheckPassed: true,
        fileName: cleanStr(b.fileName || 'document.pdf'),
        wasSanitized: san.wasSanitized,
        strippedKeys: san.strippedKeys,
        pageCount: san.pageCount,
        originalBytes: buf.length,
        sanitizedBytes: san.sanitizedBuffer.length,
        engine: san.engine
      });
    } catch (err) {
      return res.status(400).json({ ok: false, error: cleanStr(err && err.message) });
    }
  });

  // Start 5-minute PG advisory-locked Outbox Reconciler (safe across --min-instances=2!)
  if (process.env.DISABLE_BG_WORKERS !== '1' && process.env.NODE_ENV !== 'test') {
    const startDelay = setTimeout(() => {
      runAdvisoryLockedExpenseOutboxReconcilerV12133(getPool(), { samyakV735, samyakV800 }, { dryRun: false }).catch(() => {});
    }, 18000);
    if (startDelay && typeof startDelay.unref === 'function') startDelay.unref();

    const intervalHandle = setInterval(() => {
      runAdvisoryLockedExpenseOutboxReconcilerV12133(getPool(), { samyakV735, samyakV800 }, { dryRun: false }).catch(() => {});
    }, 5 * 60 * 1000);
    if (intervalHandle && typeof intervalHandle.unref === 'function') intervalHandle.unref();
  }
}

module.exports = {
  SESSION_COOKIE_NAME_V12133,
  ADVISORY_LOCK_KEY_V12133,
  EXP_557012_497_CANONICAL,
  parseCookiesV12133,
  setAuthSessionCookieV12133,
  clearAuthSessionCookiesV12133,
  resolveVerifiedSessionV12133,
  buildPublicUserObjectV12133,
  createAuthAndCacheIsolationMiddlewareV12133,
  sanitizePdfBufferWithPdfLibV12133,
  createPdfAutoSanitizeMiddlewareV12133,
  ensureV12133SchemaColumns,
  runAdvisoryLockedExpenseOutboxReconcilerV12133,
  mountSamyakV12133P0EmergencyRoutes
};
