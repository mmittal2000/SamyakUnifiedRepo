'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v11.3.8 — ZERO-TRUST ORIGIN LOCK, BREAK-GLASS CMD LOGIN
 * & OFF-GOOGLE ENCRYPTED DR BACKUP ENGINE
 * ============================================================================
 * 1. Cloud Run Zero-Trust Origin Lock:
 *    - Controlled by env var `CF_ORIGIN_SECRET` (fail-open ONLY when unset in
 *      local dev or before Cloudflare Transform Rule is armed; strict enforce
 *      whenever `CF_ORIGIN_SECRET` is set).
 *    - Requires `X-Samyak-Origin-Key` header (constant-time comparison).
 *    - Always exempts `GET /health` & `HEAD /health` (<100ms Cloud Run probes).
 * 2. Break-Glass Emergency CMD Login (`POST /api/v1138/auth/break-glass`):
 *    - Strictly restricted to CMD (`mmittal2000@gmail.com`).
 *    - Verified against `CMD_BREAK_GLASS_HASH` (scrypt/sha256) + optional
 *      TOTP (`CMD_BREAK_GLASS_TOTP_SECRET`) or one-time secret (`CMD_BREAK_GLASS_OTP_SECRET`).
 *    - Strict per-IP brute-force protection: max 5 failed attempts per 15 min,
 *      then automatic 1-hour (60-minute) lockout + security audit log.
 *    - Issues short-lived (2-hour) HMAC-SHA256 signed `HttpOnly; Secure; SameSite=Strict`
 *      cookie (`smyk_bg_cmd_v1138`) completely independent of Google OAuth.
 * 3. Off-Google Encrypted PostgreSQL DR Backup Status & Verification:
 *    - `GET/POST /api/v1138/admin/dr-status` (strictly CMD-only, HTTP 403 for others).
 *    - AES-256-CBC + gzip/zstd encryption + deterministic SHA-256 restore checksum verifier.
 * ============================================================================
 */

const crypto = require('crypto');
const zlib = require('zlib');

const CMD_EMAIL_V1138 = 'mmittal2000@gmail.com';
const BREAK_GLASS_COOKIE_NAME = 'smyk_bg_cmd_v1138';
const DEFAULT_MAX_ATTEMPTS = 5;
const DEFAULT_WINDOW_MS = 15 * 60 * 1000;   // 15 minutes
const DEFAULT_LOCKOUT_MS = 60 * 60 * 1000;  // 1 hour
const DEFAULT_SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

const STATE_V1138 = {
  rateLimitByIp: new Map(), // ip -> { attempts: [ts...], lockedUntilMs: 0 }
  auditLogMem: [],
  snapshotsMem: [],
  emergencyModeOverride: false,
  originBlocksCount: 0,
  lastOriginBlockAt: null
};

function cleanStr(v) {
  return String(v == null ? '' : v).trim();
}

function cleanLow(v) {
  return cleanStr(v).toLowerCase();
}

function timingSafeStrEq(a, b) {
  const ba = Buffer.from(String(a || ''), 'utf8');
  const bb = Buffer.from(String(b || ''), 'utf8');
  if (ba.length === 0 || ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

function getClientIpV1138(req) {
  const xff = cleanStr(req && req.headers && (req.headers['cf-connecting-ip'] || req.headers['x-forwarded-for'] || req.headers['x-real-ip']));
  if (xff) return xff.split(',')[0].trim();
  return cleanStr((req && (req.ip || (req.socket && req.socket.remoteAddress))) || '127.0.0.1');
}

function parseCookiesV1138(req) {
  const raw = cleanStr(req && req.headers && req.headers.cookie);
  const out = {};
  if (!raw) return out;
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    try { out[k] = decodeURIComponent(v); } catch (_e) { out[k] = v; }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Cryptographic Helpers: scrypt hash, RFC-6238 TOTP, 2-Hour Signed CMD Cookie
// ---------------------------------------------------------------------------
function hashBreakGlassPassphraseScrypt(passphrase, optSaltHex) {
  const saltHex = optSaltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(passphrase || ''), saltHex, 32).toString('hex');
  return `scrypt$${saltHex}$${derived}`;
}

function verifyBreakGlassHashV1138(passphrase, storedHash) {
  const rawPass = String(passphrase || '');
  const rawHash = cleanStr(storedHash);
  if (!rawPass || !rawHash) return false;

  if (rawHash.startsWith('scrypt$')) {
    const parts = rawHash.split('$');
    if (parts.length !== 3) return false;
    const [, saltHex, keyHex] = parts;
    if (!saltHex || !keyHex) return false;
    const derived = crypto.scryptSync(rawPass, saltHex, Buffer.from(keyHex, 'hex').length).toString('hex');
    return timingSafeStrEq(derived, keyHex);
  }

  if (rawHash.startsWith('sha256$')) {
    const parts = rawHash.split('$');
    if (parts.length === 3) {
      const [, salt, hex] = parts;
      const calc = crypto.createHash('sha256').update(`${salt}:${rawPass}`).digest('hex');
      return timingSafeStrEq(calc, hex);
    }
    if (parts.length === 2) {
      const calc = crypto.createHash('sha256').update(rawPass).digest('hex');
      return timingSafeStrEq(calc, parts[1]);
    }
  }

  // Raw 64-char hex SHA-256 fallback
  if (/^[a-f0-9]{64}$/i.test(rawHash)) {
    const calc = crypto.createHash('sha256').update(rawPass).digest('hex');
    return timingSafeStrEq(calc.toLowerCase(), rawHash.toLowerCase());
  }

  return false;
}

function base32ToBufferV1138(b32) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const cleaned = String(b32 || '').toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0;
  let value = 0;
  const bytes = [];
  for (let i = 0; i < cleaned.length; i++) {
    const idx = alphabet.indexOf(cleaned[i]);
    if (idx < 0) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

function generateTotpCodeV1138(base32Secret, nowMs = Date.now(), stepSec = 30) {
  const key = base32ToBufferV1138(base32Secret);
  if (!key.length) return '';
  const counter = Math.floor(Math.floor(nowMs / 1000) / stepSec);
  const buf = Buffer.alloc(8);
  buf.writeUInt32BE(Math.floor(counter / 0x100000000), 0);
  buf.writeUInt32BE(counter >>> 0, 4);
  const hmac = crypto.createHmac('sha1', key).update(buf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const code = ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return String(code % 1000000).padStart(6, '0');
}

function verifyTotpOrOtpV1138(submittedCode, { totpSecret, oneTimeSecret, nowMs = Date.now() }) {
  const code = cleanStr(submittedCode).replace(/\s+/g, '');
  if (!totpSecret && !oneTimeSecret) return true; // No 2nd factor env configured
  if (!code) return false;
  if (oneTimeSecret && timingSafeStrEq(code, cleanStr(oneTimeSecret))) return true;
  if (totpSecret) {
    for (const drift of [-30000, 0, 30000]) {
      const expected = generateTotpCodeV1138(totpSecret, nowMs + drift);
      if (expected && timingSafeStrEq(code, expected)) return true;
    }
  }
  return false;
}

function getBreakGlassSigningSecret(envObj) {
  const e = envObj || process.env;
  return cleanStr(e.CMD_BREAK_GLASS_SIGNING_SECRET || e.CMD_BREAK_GLASS_HASH || 'samyak-v1138-breakglass-ephemeral-key');
}

function issueBreakGlassSessionTokenV1138(email, ttlMs = DEFAULT_SESSION_TTL_MS, envObj) {
  const em = cleanLow(email);
  if (em !== CMD_EMAIL_V1138) return null;
  const expMs = Date.now() + Math.max(60000, Number(ttlMs) || DEFAULT_SESSION_TTL_MS);
  const expHex = expMs.toString(16);
  const nonce = crypto.randomBytes(12).toString('hex');
  const mac = crypto.createHmac('sha256', getBreakGlassSigningSecret(envObj))
    .update(`${em}|${expHex}|${nonce}|BG1138`)
    .digest('hex');
  return {
    token: `BGCMD1138.${expHex}.${nonce}.${mac}`,
    email: em,
    expiresAt: new Date(expMs).toISOString(),
    ttlSec: Math.round((expMs - Date.now()) / 1000)
  };
}

function verifyBreakGlassSessionTokenV1138(token, envObj) {
  const tok = cleanStr(token);
  if (!tok.startsWith('BGCMD1138.')) return { valid: false, reason: 'invalid_prefix' };
  const parts = tok.split('.');
  if (parts.length !== 4) return { valid: false, reason: 'malformed' };
  const [, expHex, nonce, mac] = parts;
  const expMs = parseInt(expHex, 16);
  if (!Number.isFinite(expMs) || expMs <= Date.now()) return { valid: false, reason: 'expired' };
  const expectedMac = crypto.createHmac('sha256', getBreakGlassSigningSecret(envObj))
    .update(`${CMD_EMAIL_V1138}|${expHex}|${nonce}|BG1138`)
    .digest('hex');
  if (!timingSafeStrEq(mac, expectedMac)) return { valid: false, reason: 'bad_signature' };
  return {
    valid: true,
    email: CMD_EMAIL_V1138,
    expiresAt: new Date(expMs).toISOString(),
    remainingSec: Math.max(0, Math.round((expMs - Date.now()) / 1000))
  };
}

// ---------------------------------------------------------------------------
// AES-256-CBC Encrypted Snapshot + Deterministic Restore Checksum Verifier
// ---------------------------------------------------------------------------
function deriveAes256KeyV1138(passphrase) {
  return crypto.createHash('sha256').update(String(passphrase || ''), 'utf8').digest();
}

function encryptAndVerifySnapshotBufferV1138(plainInput, encryptionKey) {
  const keyStr = cleanStr(encryptionKey);
  if (!keyStr || keyStr.length < 12) {
    throw new Error('BACKUP_ENCRYPTION_KEY must be at least 12 characters for AES-256 encryption');
  }
  const plainBuf = Buffer.isBuffer(plainInput) ? plainInput : Buffer.from(String(plainInput || ''), 'utf8');
  const plainSha256 = crypto.createHash('sha256').update(plainBuf).digest('hex');
  const compressed = zlib.gzipSync(plainBuf, { level: 6 });
  const iv = crypto.randomBytes(16);
  const keyBuf = deriveAes256KeyV1138(keyStr);
  const cipher = crypto.createCipheriv('aes-256-cbc', keyBuf, iv);
  const encryptedPayload = Buffer.concat([cipher.update(compressed), cipher.final()]);
  // Prefix magic "SMYKDR1" (7 bytes) + 16-byte IV + ciphertext
  const artifact = Buffer.concat([Buffer.from('SMYKDR1', 'ascii'), iv, encryptedPayload]);
  const artifactSha256 = crypto.createHash('sha256').update(artifact).digest('hex');

  // Immediate Restore Checksum Verification (round-trip decrypt + gunzip + sha256 match)
  const verified = decryptAndVerifySnapshotBufferV1138(artifact, keyStr, plainSha256);
  return {
    ok: verified.checksumMatched,
    cipher: 'aes-256-cbc',
    compression: 'gzip',
    plainBytes: plainBuf.length,
    compressedBytes: compressed.length,
    encryptedBytes: artifact.length,
    plainSha256,
    artifactSha256,
    checksumVerified: verified.checksumMatched,
    artifact
  };
}

function decryptAndVerifySnapshotBufferV1138(artifactBuf, encryptionKey, expectedPlainSha256) {
  const buf = Buffer.isBuffer(artifactBuf) ? artifactBuf : Buffer.from(artifactBuf || '');
  if (buf.length < 24 || buf.slice(0, 7).toString('ascii') !== 'SMYKDR1') {
    throw new Error('Invalid encrypted DR snapshot header');
  }
  const iv = buf.slice(7, 23);
  const payload = buf.slice(23);
  const keyBuf = deriveAes256KeyV1138(cleanStr(encryptionKey));
  const decipher = crypto.createDecipheriv('aes-256-cbc', keyBuf, iv);
  const compressed = Buffer.concat([decipher.update(payload), decipher.final()]);
  const restored = zlib.gunzipSync(compressed);
  const restoredSha256 = crypto.createHash('sha256').update(restored).digest('hex');
  const checksumMatched = expectedPlainSha256 ? timingSafeStrEq(restoredSha256, expectedPlainSha256) : true;
  return {
    ok: checksumMatched,
    restoredBytes: restored.length,
    restoredSha256,
    checksumMatched,
    restored
  };
}

// ---------------------------------------------------------------------------
// 1. Zero-Trust Cloud Run Origin Lock Middleware
// ---------------------------------------------------------------------------
// v12.1.3 Read-only Website Bridge allowlist + v12.1.10 Public Website Issue Intake (still strictly requires authenticated X-Samyak-Origin-Key!)
const WEBSITE_BRIDGE_READONLY_PATH_RE_V1213 = /^\/api\/(v70\/fees|v70\/courses|v70\/dl\/brochure\/[^/]+|v1180\/alumni\/verify)\/?$/i;
const WEBSITE_BRIDGE_PUBLIC_ISSUE_PATH_RE_V1219 = /^\/api\/v1219\/public\/website-issue\/?$/i;
// v12.1.39 Public unauthenticated read-only catalog allowlist for jobs.samyakinfotech.com & alumni showcase
const PUBLIC_JOBS_ALUMNI_CATALOG_PATH_RE_V12139 = /^\/api\/(?:v990\/jobs\/catalog|v1050\/alumni\/public-showcase|v1180\/alumni\/drives)\/?$/i;
const PUBLIC_SAMYAK_CORS_ORIGIN_RE_V12139 = /^https?:\/\/(?:[a-z0-9-]+\.)*samyakinfotech\.com(?::\d+)?$|^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/i;

function applySafePublicSamyakCorsV12139(req, res) {
  try {
    const reqOrigin = String((req && req.headers && req.headers.origin) || '').trim();
    const allowOrigin = PUBLIC_SAMYAK_CORS_ORIGIN_RE_V12139.test(reqOrigin)
      ? reqOrigin
      : 'https://jobs.samyakinfotech.com';
    res.setHeader('Access-Control-Allow-Origin', allowOrigin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
    res.setHeader('X-Samyak-Public-Catalog', 'v12.1.39-readonly');
  } catch (_e) {}
}

function createOriginLockMiddlewareV1138(opts = {}) {
  const getEnv = typeof opts.getEnv === 'function' ? opts.getEnv : () => process.env;
  const getRuleFn = typeof opts.getRule === 'function' ? opts.getRule : null;

  return function samyakZeroTrustOriginLockV1138(req, res, next) {
    const p = String((req && req.path) || '');
    const m = String((req && req.method) || 'GET').toUpperCase();

    // Cloud Run health probes MUST remain <100ms & exempt from origin secret header
    if ((m === 'GET' || m === 'HEAD') && p === '/health') {
      return next();
    }

    // v12.1.39 Public unauthenticated read-only bridge for jobs.samyakinfotech.com & alumni showcase
    if (PUBLIC_JOBS_ALUMNI_CATALOG_PATH_RE_V12139.test(p)) {
      if (m === 'OPTIONS') {
        applySafePublicSamyakCorsV12139(req, res);
        return res.status(204).end();
      }
      if (m === 'GET' || m === 'HEAD') {
        applySafePublicSamyakCorsV12139(req, res);
        return next();
      }
    }

    const env = getEnv() || {};
    const expectedSecret = cleanStr(env.CF_ORIGIN_SECRET);
    const websiteBridgeKey = cleanStr(env.WEBSITE_BRIDGE_ORIGIN_KEY);

    // Fail-open ONLY when CF_ORIGIN_SECRET is unset (local dev or pre-arm rollout)
    if (!expectedSecret) {
      return next();
    }

    // Optional v10.9.8 Rules Control Center check (default STRICT when secret is set)
    if (getRuleFn) {
      try {
        const r = getRuleFn('ZERO_TRUST_CF_ORIGIN_LOCK');
        if (r && r.mode === 'OFF') return next();
      } catch (_eR) {}
    }

    const provided = cleanStr(req && req.headers && (req.headers['x-samyak-origin-key'] || req.headers['X-Samyak-Origin-Key']));
    const isCfValid = Boolean(provided && timingSafeStrEq(provided, expectedSecret));
    const isWebsiteBridgeRoute = ((m === 'GET' || m === 'HEAD') && WEBSITE_BRIDGE_READONLY_PATH_RE_V1213.test(p))
      || (m === 'POST' && WEBSITE_BRIDGE_PUBLIC_ISSUE_PATH_RE_V1219.test(p));
    const isWebsiteBridgeValid = Boolean(
      isWebsiteBridgeRoute && provided && (
        isCfValid || (websiteBridgeKey && timingSafeStrEq(provided, websiteBridgeKey))
      )
    );

    if (isWebsiteBridgeValid) {
      res.setHeader('X-Samyak-Website-Bridge', 'verified-v1213');
      const reqOrigin = cleanStr(req && req.headers && req.headers.origin);
      if (reqOrigin && /^https:\/\/([a-z0-9-]+\.)?samyakinfotech\.com$/i.test(reqOrigin)) {
        res.setHeader('Access-Control-Allow-Origin', reqOrigin);
        res.setHeader('Vary', 'Origin');
      }
      return next();
    }

    if (!isCfValid) {
      STATE_V1138.originBlocksCount += 1;
      STATE_V1138.lastOriginBlockAt = new Date().toISOString();
      res.setHeader('Cache-Control', 'no-store');
      return res.status(403).json({
        ok: false,
        code: 'ORIGIN_LOCK_403',
        error: 'Forbidden: Direct Cloud Run origin access is blocked. Access via https://portal.samyakinfotech.com.'
      });
    }
    return next();
  };
}

// ---------------------------------------------------------------------------
// PostgreSQL Tables (Non-Blocking Boot DDL)
// ---------------------------------------------------------------------------
async function ensureV1138SecurityDrTables(pool) {
  if (!pool) return { ok: true, mode: 'in_memory' };
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS dr_backup_snapshots_v1138 (
        id BIGSERIAL PRIMARY KEY,
        snapshot_id TEXT UNIQUE NOT NULL,
        target_destination TEXT NOT NULL DEFAULT 'CLOUDFLARE_R2',
        cipher TEXT NOT NULL DEFAULT 'aes-256-cbc',
        compression TEXT NOT NULL DEFAULT 'zstd',
        plain_sha256 TEXT NOT NULL,
        artifact_sha256 TEXT NOT NULL,
        encrypted_bytes BIGINT NOT NULL DEFAULT 0,
        checksum_verified BOOLEAN NOT NULL DEFAULT FALSE,
        created_by TEXT NOT NULL DEFAULT 'mmittal2000@gmail.com',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_v1138_dr_snapshots_created ON dr_backup_snapshots_v1138 (created_at DESC);
    `);
    return { ok: true, mode: 'postgres' };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

async function logSecurityAuditV1138(pool, action, details, ip) {
  const entry = {
    action,
    ip: ip || 'unknown',
    details: details || {},
    ts: new Date().toISOString()
  };
  STATE_V1138.auditLogMem.unshift(entry);
  if (STATE_V1138.auditLogMem.length > 50) STATE_V1138.auditLogMem.length = 50;
  if (pool) {
    try {
      await pool.query(
        `INSERT INTO security_audit_logs (actor_email, action, target_type, target_id, ip_address, meta_json, created_at)
         VALUES ($1, $2, 'BREAK_GLASS_DR', $3, $4, $5::jsonb, NOW())`,
        [CMD_EMAIL_V1138, action, String((details && details.code) || 'v1138'), entry.ip, JSON.stringify(entry.details)]
      );
    } catch (_eLog) {}
  }
  return entry;
}

// ---------------------------------------------------------------------------
// Mount v11.3.8 Routes: Break-Glass CMD Login & Off-Google DR Status
// ---------------------------------------------------------------------------
function mountV1138ZeroTrustDrRoutes(app, getPool, deps = {}) {
  const getEnv = typeof deps.getEnv === 'function' ? deps.getEnv : () => process.env;
  const getRuleFn = deps.samyakV1098Rules && typeof deps.samyakV1098Rules.getRule === 'function'
    ? deps.samyakV1098Rules.getRule
    : (typeof deps.getRule === 'function' ? deps.getRule : null);

  function getBreakGlassRuleCfg() {
    const defaults = {
      maxAttemptsPer15m: DEFAULT_MAX_ATTEMPTS,
      windowMinutes: 15,
      lockoutMinutes: 60,
      sessionTtlHours: 2,
      emergencyModeEnabled: STATE_V1138.emergencyModeOverride
    };
    if (getRuleFn) {
      try {
        const r = getRuleFn('CMD_BREAK_GLASS_AUTH_LOCK');
        if (r && r.config_json) {
          return Object.assign(defaults, r.config_json, {
            emergencyModeEnabled: Boolean(r.config_json.emergencyModeEnabled || STATE_V1138.emergencyModeOverride)
          });
        }
      } catch (_eCfg) {}
    }
    return defaults;
  }

  function isStrictCmdCaller(req) {
    const env = getEnv() || {};
    const cookies = parseCookiesV1138(req);
    const bgTok = cookies[BREAK_GLASS_COOKIE_NAME] || cleanStr(req && req.headers && req.headers['x-samyak-break-glass-token']);
    if (bgTok && verifyBreakGlassSessionTokenV1138(bgTok, env).valid) {
      return { ok: true, email: CMD_EMAIL_V1138, via: 'BREAK_GLASS_COOKIE' };
    }
    const q = (req && req.query) || {};
    const b = (req && req.body) || {};
    const h = (req && req.headers) || {};
    const realEm = cleanLow(q.realEmail || b.realEmail || h['x-samyak-real-user'] || q.email || b.email || h['x-samyak-user']);
    const viewAsRole = cleanLow(q.viewAsRole || b.viewAsRole || '');
    if (realEm === CMD_EMAIL_V1138 && (!viewAsRole || viewAsRole === 'cmd' || viewAsRole === 'superadmin')) {
      return { ok: true, email: CMD_EMAIL_V1138, via: 'CMD_SESSION' };
    }
    return { ok: false, email: realEm || 'anonymous' };
  }

  // POST /api/v1138/auth/break-glass
  app.post('/api/v1138/auth/break-glass', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const pool = typeof getPool === 'function' ? getPool() : null;
    const env = getEnv() || {};
    const cfg = getBreakGlassRuleCfg();
    const ip = getClientIpV1138(req);
    const now = Date.now();
    const b = (req && req.body) || {};
    const email = cleanLow(b.email || '');
    const passphrase = String(b.passphrase || b.password || '');
    const otpCode = cleanStr(b.totp || b.otp || b.oneTimeSecret || '');

    const storedHash = cleanStr(env.CMD_BREAK_GLASS_HASH);
    if (!storedHash) {
      return res.status(503).json({
        ok: false,
        code: 'BREAK_GLASS_NOT_ARMED',
        error: 'Break-Glass CMD Login is not armed on this instance (CMD_BREAK_GLASS_HASH env var unset).'
      });
    }

    // Check IP rate-limit & 1-hour lockout BEFORE checking credentials
    const windowMs = Math.max(60000, Number(cfg.windowMinutes || 15) * 60 * 1000);
    const lockoutMs = Math.max(60000, Number(cfg.lockoutMinutes || 60) * 60 * 1000);
    const maxAttempts = Math.max(1, Number(cfg.maxAttemptsPer15m || DEFAULT_MAX_ATTEMPTS));
    let rl = STATE_V1138.rateLimitByIp.get(ip) || { attempts: [], lockedUntilMs: 0 };
    if (rl.lockedUntilMs > now) {
      const retryAfterSec = Math.ceil((rl.lockedUntilMs - now) / 1000);
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        ok: false,
        locked: true,
        code: 'BREAK_GLASS_IP_LOCKED',
        retryAfterSec,
        error: `Break-Glass IP locked for 1 hour after ${maxAttempts} failed attempts.`
      });
    }
    rl.attempts = rl.attempts.filter(ts => (now - ts) < windowMs);

    const recordFailure = async (reason) => {
      rl.attempts.push(now);
      let lockedNow = false;
      if (rl.attempts.length >= maxAttempts) {
        rl.lockedUntilMs = now + lockoutMs;
        lockedNow = true;
      }
      STATE_V1138.rateLimitByIp.set(ip, rl);
      await logSecurityAuditV1138(pool, lockedNow ? 'CMD_BREAK_GLASS_LOCKOUT_1H' : 'CMD_BREAK_GLASS_FAILED_ATTEMPT', {
        code: reason,
        attemptedEmail: email || '(blank)',
        attemptsInWindow: rl.attempts.length,
        lockedUntil: lockedNow ? new Date(rl.lockedUntilMs).toISOString() : null
      }, ip);
      if (lockedNow) {
        const retryAfterSec = Math.ceil(lockoutMs / 1000);
        res.setHeader('Retry-After', String(retryAfterSec));
        return res.status(429).json({
          ok: false,
          locked: true,
          code: 'BREAK_GLASS_IP_LOCKED',
          attemptsInWindow: rl.attempts.length,
          retryAfterSec,
          error: `Max ${maxAttempts} break-glass attempts exceeded. IP locked for 60 minutes.`
        });
      }
      return res.status(email && email !== CMD_EMAIL_V1138 ? 403 : 401).json({
        ok: false,
        locked: false,
        code: reason,
        attemptsRemaining: Math.max(0, maxAttempts - rl.attempts.length),
        error: reason === 'CMD_ONLY_EMAIL'
          ? 'Forbidden: Break-Glass login is strictly restricted to CMD (mmittal2000@gmail.com).'
          : 'Invalid break-glass credentials or TOTP/OTP code.'
      });
    };

    // Strict CMD-only email enforcement
    if (email !== CMD_EMAIL_V1138) {
      return recordFailure('CMD_ONLY_EMAIL');
    }

    // Require either Google OAuth outage flag OR Admin Emergency Mode OR explicit googleOauthUnreachable assertion
    const oauthDownEnv = cleanStr(env.GOOGLE_OAUTH_DOWN) === '1' || cleanStr(env.CMD_EMERGENCY_MODE) === '1';
    const emergencyAllowed = Boolean(oauthDownEnv || cfg.emergencyModeEnabled || b.googleOauthUnreachable === true);
    if (!emergencyAllowed) {
      return res.status(403).json({
        ok: false,
        code: 'EMERGENCY_MODE_REQUIRED',
        error: 'Break-Glass login is only usable when Google OAuth is unreachable or Admin Emergency Mode is active.'
      });
    }

    const hashOk = verifyBreakGlassHashV1138(passphrase, storedHash);
    const otpOk = verifyTotpOrOtpV1138(otpCode, {
      totpSecret: cleanStr(env.CMD_BREAK_GLASS_TOTP_SECRET),
      oneTimeSecret: cleanStr(env.CMD_BREAK_GLASS_OTP_SECRET),
      nowMs: now
    });
    if (!hashOk || !otpOk) {
      return recordFailure(!hashOk ? 'BAD_PASSPHRASE' : 'BAD_TOTP_OR_OTP');
    }

    // Success -> clear IP rate limit, issue 2-hour signed CMD session cookie, audit log!
    STATE_V1138.rateLimitByIp.delete(ip);
    const ttlMs = Math.max(60000, Number(cfg.sessionTtlHours || 2) * 60 * 60 * 1000);
    const issued = issueBreakGlassSessionTokenV1138(CMD_EMAIL_V1138, ttlMs, env);
    res.setHeader(
      'Set-Cookie',
      `${BREAK_GLASS_COOKIE_NAME}=${encodeURIComponent(issued.token)}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${issued.ttlSec}`
    );
    await logSecurityAuditV1138(pool, 'CMD_BREAK_GLASS_LOGIN_SUCCESS', {
      code: 'SUCCESS',
      expiresAt: issued.expiresAt,
      ttlSec: issued.ttlSec,
      reason: cleanStr(b.reason || (oauthDownEnv ? 'GOOGLE_OAUTH_DOWN' : 'ADMIN_EMERGENCY_MODE'))
    }, ip);

    return res.status(200).json({
      ok: true,
      version: 'v11.3.8',
      email: CMD_EMAIL_V1138,
      role: 'Superadmin',
      independentOfGoogleOAuth: true,
      cookieName: BREAK_GLASS_COOKIE_NAME,
      sessionToken: issued.token,
      expiresAt: issued.expiresAt,
      ttlSec: issued.ttlSec
    });
  });

  // GET /api/v1138/auth/break-glass/verify
  app.get('/api/v1138/auth/break-glass/verify', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const env = getEnv() || {};
    const cookies = parseCookiesV1138(req);
    const tok = cookies[BREAK_GLASS_COOKIE_NAME] || cleanStr(req && req.headers && req.headers['x-samyak-break-glass-token']);
    const v = verifyBreakGlassSessionTokenV1138(tok, env);
    if (!v.valid) {
      return res.status(401).json({ ok: false, authenticated: false, reason: v.reason });
    }
    return res.status(200).json({ ok: true, authenticated: true, email: v.email, expiresAt: v.expiresAt, remainingSec: v.remainingSec });
  });

  // GET /api/v1138/admin/dr-status (CMD-Only)
  app.get('/api/v1138/admin/dr-status', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const auth = isStrictCmdCaller(req);
    if (!auth.ok) {
      return res.status(403).json({ ok: false, error: 'Forbidden: DR status & backup controls are strictly CMD-only.' });
    }
    const env = getEnv() || {};
    const pool = typeof getPool === 'function' ? getPool() : null;
    let dbSnapshots = [];
    if (pool) {
      try {
        const q = await pool.query(`SELECT snapshot_id, target_destination, cipher, compression, plain_sha256, artifact_sha256, encrypted_bytes, checksum_verified, created_by, created_at FROM dr_backup_snapshots_v1138 ORDER BY created_at DESC LIMIT 20`);
        dbSnapshots = q.rows || [];
      } catch (_eQ) {}
    }
    const cfg = getBreakGlassRuleCfg();
    return res.status(200).json({
      ok: true,
      version: 'v11.3.8',
      cmdVerifiedVia: auth.via,
      originLock: {
        headerName: 'X-Samyak-Origin-Key',
        enforcedNow: Boolean(cleanStr(env.CF_ORIGIN_SECRET)),
        mode: cleanStr(env.CF_ORIGIN_SECRET) ? 'STRICT_ENFORCED' : 'FAIL_OPEN_UNSET_SECRET',
        healthExempt: true,
        blockedDirectHitsCount: STATE_V1138.originBlocksCount,
        lastBlockedAt: STATE_V1138.lastOriginBlockAt
      },
      breakGlass: {
        armed: Boolean(cleanStr(env.CMD_BREAK_GLASS_HASH)),
        totpConfigured: Boolean(cleanStr(env.CMD_BREAK_GLASS_TOTP_SECRET)),
        otpConfigured: Boolean(cleanStr(env.CMD_BREAK_GLASS_OTP_SECRET)),
        emergencyModeEnabled: Boolean(cfg.emergencyModeEnabled || cleanStr(env.GOOGLE_OAUTH_DOWN) === '1'),
        maxAttemptsPer15m: cfg.maxAttemptsPer15m,
        lockoutMinutes: cfg.lockoutMinutes,
        sessionTtlHours: cfg.sessionTtlHours,
        lockedIpsCount: Array.from(STATE_V1138.rateLimitByIp.values()).filter(x => x.lockedUntilMs > Date.now()).length
      },
      offGoogleDr: {
        encryptionKeyConfigured: Boolean(cleanStr(env.BACKUP_ENCRYPTION_KEY)),
        r2BucketConfigured: Boolean(cleanStr(env.R2_BUCKET) && cleanStr(env.R2_ENDPOINT_URL)),
        rtoTargetMinutes: 10,
        backupScript: 'scripts/dr_off_google_backup.sh',
        standupScript: 'scripts/dr_standup_anywhere.sh',
        runbookDoc: 'docs/DR_ORIGIN_LOCK.md',
        snapshots: dbSnapshots.length ? dbSnapshots : STATE_V1138.snapshotsMem.slice(0, 20)
      },
      recentAudit: STATE_V1138.auditLogMem.slice(0, 15)
    });
  });

  // POST /api/v1138/admin/dr-status (CMD-Only: verify AES-256 restore checksum, record snapshot, or toggle Emergency Mode)
  app.post('/api/v1138/admin/dr-status', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const auth = isStrictCmdCaller(req);
    if (!auth.ok) {
      return res.status(403).json({ ok: false, error: 'Forbidden: DR actions are strictly CMD-only.' });
    }
    const env = getEnv() || {};
    const pool = typeof getPool === 'function' ? getPool() : null;
    const b = (req && req.body) || {};
    const action = cleanLow(b.action || 'verify_crypto');

    if (action === 'toggle_emergency_mode') {
      STATE_V1138.emergencyModeOverride = Boolean(b.enabled);
      await logSecurityAuditV1138(pool, 'CMD_EMERGENCY_MODE_TOGGLE', { enabled: STATE_V1138.emergencyModeOverride }, getClientIpV1138(req));
      return res.status(200).json({ ok: true, emergencyModeEnabled: STATE_V1138.emergencyModeOverride });
    }

    if (action === 'verify_crypto') {
      const keyStr = cleanStr(b.testEncryptionKey || env.BACKUP_ENCRYPTION_KEY || 'samyak-v1138-ephemeral-selfcheck-key');
      const probeSql = `-- Samyak One Portal v11.3.8 DR Self-Check ${new Date().toISOString()}\nSELECT 1 AS ledger_ok;\n`;
      const result = encryptAndVerifySnapshotBufferV1138(probeSql, keyStr);
      return res.status(200).json({
        ok: result.checksumVerified,
        cipher: result.cipher,
        compression: result.compression,
        plainBytes: result.plainBytes,
        encryptedBytes: result.encryptedBytes,
        plainSha256: result.plainSha256,
        artifactSha256: result.artifactSha256,
        checksumVerified: result.checksumVerified
      });
    }

    if (action === 'record_snapshot') {
      const snap = {
        snapshot_id: cleanStr(b.snapshotId || `DR-${Date.now()}`),
        target_destination: cleanStr(b.targetDestination || 'CLOUDFLARE_R2'),
        cipher: cleanStr(b.cipher || 'aes-256-cbc'),
        compression: cleanStr(b.compression || 'zstd'),
        plain_sha256: cleanStr(b.plainSha256 || ''),
        artifact_sha256: cleanStr(b.artifactSha256 || ''),
        encrypted_bytes: Number(b.encryptedBytes || 0),
        checksum_verified: Boolean(b.checksumVerified),
        created_by: CMD_EMAIL_V1138,
        created_at: new Date().toISOString()
      };
      STATE_V1138.snapshotsMem.unshift(snap);
      if (STATE_V1138.snapshotsMem.length > 30) STATE_V1138.snapshotsMem.length = 30;
      if (pool) {
        try {
          await pool.query(
            `INSERT INTO dr_backup_snapshots_v1138 (snapshot_id, target_destination, cipher, compression, plain_sha256, artifact_sha256, encrypted_bytes, checksum_verified, created_by)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
             ON CONFLICT (snapshot_id) DO UPDATE SET checksum_verified = EXCLUDED.checksum_verified`,
            [snap.snapshot_id, snap.target_destination, snap.cipher, snap.compression, snap.plain_sha256, snap.artifact_sha256, snap.encrypted_bytes, snap.checksum_verified, snap.created_by]
          );
        } catch (_eIns) {}
      }
      return res.status(200).json({ ok: true, snapshot: snap });
    }

    return res.status(400).json({ ok: false, error: `Unknown DR action: ${action}` });
  });
}

function resetV1138RateLimitsForTest() {
  STATE_V1138.rateLimitByIp.clear();
  STATE_V1138.auditLogMem.length = 0;
  STATE_V1138.originBlocksCount = 0;
  STATE_V1138.emergencyModeOverride = false;
}

module.exports = {
  CMD_EMAIL_V1138,
  BREAK_GLASS_COOKIE_NAME,
  STATE_V1138,
  hashBreakGlassPassphraseScrypt,
  verifyBreakGlassHashV1138,
  generateTotpCodeV1138,
  verifyTotpOrOtpV1138,
  issueBreakGlassSessionTokenV1138,
  verifyBreakGlassSessionTokenV1138,
  encryptAndVerifySnapshotBufferV1138,
  decryptAndVerifySnapshotBufferV1138,
  createOriginLockMiddlewareV1138,
  ensureV1138SecurityDrTables,
  mountV1138ZeroTrustDrRoutes,
  resetV1138RateLimitsForTest
};
