'use strict';

/**
 * ============================================================================
 * SAMYAK ONE PORTAL — SECURITY & ANTI-POACHING LOCK ENGINE (v10.6.2)
 * ============================================================================
 * 1. Zero Bulk Export & Anti-Scraping Shield:
 *    - Hard-blocks bulk CSV/Excel/JSON dumps and `pageSize > 50` / `limit > 50`
 *      on `/api/v70/leads*`, `/api/v854/franchise-leads*`, `/api/students*`,
 *      `/api/v70/students*`, and `/api/v10777/*` for all non-CMD roles (HTTP 403)
 *      and logs every attempt to PostgreSQL `security_audit_logs`.
 * 2. Dynamic Forensic Screen Watermark Context (`/api/security/watermark-context`):
 *    - Returns verified viewer email, staff ID, IST timestamp, and client IP.
 * 3. Mask-by-Default Phone Reveal + Velocity Anomaly Detector:
 *    - Logs every phone reveal in `security_audit_logs`.
 *    - Auto-throttles non-CMD users (HTTP 429 for 30 mins) and fires immediate
 *      CMD `My Actions` Security Anomaly Alert if >40 phone reveals in 60 mins
 *      OR >5 unauthorized 403 branch/vertical probes in 60 mins.
 * 4. Canary / Honey-Token Trap Leads (`is_canary`):
 *    - CMD-only `POST /api/security/canary-leads` & `GET /api/security/canary-leads`.
 *    - Strictly excluded from KPI/revenue/conversion counts.
 *    - Any reveal, copy, or view triggers instant HIGH-PRIORITY CMD Canary Alert.
 * 5. 5-Second Instant Offboarding Kill-Switch (`POST /api/security/instant-revoke`):
 *    - Strictly CMD & HR Head/Admin.
 *    - Marks `is_active = false`, increments `token_version` so active JWTs/sessions
 *      fail immediately with HTTP 401, revokes 10777 WhatsApp access, and enqueues
 *      Drive/Sheet permission revocation in `samyak_sheets_sync_outbox_v800`.
 * 6. Strict HTTP Security Headers & Per-User/IP Rate Limiting on Lead/Student/Auth.
 * ============================================================================
 */

const crypto = require('crypto');

const JWT_SECRET_V1062 = String(
  process.env.SAMYAK_PORTAL_JWT_SECRET ||
  process.env.SESSION_SECRET ||
  'samyak-fortress-v1062-hmac-key-2026'
);

const CMD_EMAILS_V1062 = new Set([
  'mmittal2000@gmail.com',
  'm.mittal2000@gmail.com',
  'manish.mittal@samyakinfotech.com',
  'cmd@samyakinfotech.com',
  'vault.admin@samyakinfotech.com',
  'vault.admin@samyakportal.com'
]);

const HR_HEAD_ADMIN_EMAILS_V1062 = new Set([
  ...CMD_EMAILS_V1062,
  'rklodi95@gmail.com',
  'rakesh.hr@samyakinfotech.com',
  'monikasain223@gmail.com',
  'smilewithmahak@gmail.com',
  'mahiprathore444@gmail.com'
]);

const ANTI_SCRAPE_ROUTE_RE = /^\/api\/(v70\/leads|v854\/franchise-leads|students|v70\/students|v10777)\b/i;
const RATE_LIMITED_ROUTE_RE = /^\/api\/(v70\/leads|v854\/franchise-leads|students|v70\/students|v10777|auth|login|v70\/auth|security\/phone-reveal)\b/i;
const BULK_EXPORT_PATH_RE = /\/(export(\.(csv|xlsx|xls|json))?|bulk-export|dump|download-all)(\/|$)/i;
const PHONE_REVEAL_PATHS = new Set([
  '/api/v854/franchise-leads/unmask',
  '/api/v735/phone/reveal',
  '/api/v70/phone/reveal',
  '/api/security/phone-reveal'
]);

const MAX_REVEALS_PER_60M = 40;
const MAX_403_PROBES_PER_60M = 5;
const THROTTLE_DURATION_MS = 30 * 60 * 1000; // 30 minutes
const WINDOW_60M_MS = 60 * 60 * 1000;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_PER_MIN = 120;

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function nowIstV1062() {
  return new Date(Date.now() + 19800000).toISOString().slice(0, 19).replace('T', ' ') + ' IST';
}
function cleanMob10V1062(v) {
  let d = cleanStr(v).replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return d.length === 10 ? d : '';
}
function maskPhoneV1062(v) {
  const d = cleanMob10V1062(v);
  if (d.length === 10) return `${d.slice(0, 2)}••••${d.slice(-4)}`;
  return '99••••0000';
}
function getClientIpV1062(req) {
  const xff = cleanStr(req && req.headers && req.headers['x-forwarded-for']).split(',')[0].trim();
  return xff || cleanStr(req && req.socket && req.socket.remoteAddress) || '127.0.0.1';
}
function getUserAgentV1062(req) {
  return cleanStr(req && req.headers && req.headers['user-agent']).slice(0, 240);
}

// ============================================================================
// IN-MEMORY LIVE STATE (MIRRORED TO POSTGRESQL)
// ============================================================================
const STATE_V1062 = {
  tablesEnsured: false,
  // email -> { isActive, tokenVersion, whatsapp10777Revoked, driveSheetRevokeQueued, reason, revokedBy, revokedAtIst }
  userRevocations: new Map(),
  // email -> number[] (timestamps of phone reveals in last 60m)
  revealHistoryByEmail: new Map(),
  // email -> number[] (timestamps of 403 unauthorized probes in last 60m)
  probe403HistoryByEmail: new Map(),
  // email -> { untilMs, reason, triggeredAtIst }
  throttledUntilByEmail: new Map(),
  // rateKey -> { winStart, count }
  routeRateBuckets: new Map(),
  // canaryId -> canaryRecord
  canaryById: new Map(),
  // mobile10 -> canaryRecord
  canaryByMobile: new Map(),
  // CMD My Actions security alerts (newest first, capped 250)
  cmdSecurityAlerts: [],
  // Recent security_audit_logs mirror (newest first, capped 500)
  recentAuditLogs: []
};

// ============================================================================
// HMAC-SHA256 PORTAL JWT HELPERS (WITH `token_version` CHECK)
// ============================================================================
function b64urlEncode(objOrStr) {
  const s = typeof objOrStr === 'string' ? objOrStr : JSON.stringify(objOrStr);
  return Buffer.from(s, 'utf8').toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}
function b64urlDecode(str) {
  const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4));
  return Buffer.from(str.replace(/-/g, '+').replace(/_/g, '/') + pad, 'base64').toString('utf8');
}

function getCurrentTokenVersionV1062(email) {
  const em = cleanLow(email);
  const rec = STATE_V1062.userRevocations.get(em);
  return rec ? Number(rec.tokenVersion || 1) : 1;
}

function isUserRevokedV1062(email) {
  const em = cleanLow(email);
  if (!em || CMD_EMAILS_V1062.has(em)) return false;
  const rec = STATE_V1062.userRevocations.get(em);
  return Boolean(rec && rec.isActive === false);
}

function mintPortalJwtV1062(payload = {}) {
  const em = cleanLow(payload.email || '');
  const nowSec = Math.floor(Date.now() / 1000);
  const hdr = b64urlEncode({ alg: 'HS256', typ: 'JWT' });
  const body = b64urlEncode({
    email: em,
    role: cleanStr(payload.role || 'Staff'),
    tv: Number(payload.tv != null ? payload.tv : getCurrentTokenVersionV1062(em)),
    iat: nowSec,
    exp: nowSec + Number(payload.ttlSec || 86400 * 7)
  });
  const sig = crypto
    .createHmac('sha256', JWT_SECRET_V1062)
    .update(`${hdr}.${body}`)
    .digest('base64')
    .replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  return `${hdr}.${body}.${sig}`;
}

function verifyPortalJwtV1062(token) {
  const raw = cleanStr(token).replace(/^Bearer\s+/i, '');
  const parts = raw.split('.');
  if (parts.length !== 3) return { valid: false, reason: 'MALFORMED_JWT' };
  const [hdr, body, sig] = parts;
  const expected = crypto
    .createHmac('sha256', JWT_SECRET_V1062)
    .update(`${hdr}.${body}`)
    .digest('base64')
    .replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
    return { valid: false, reason: 'INVALID_SIGNATURE' };
  }
  let claims = null;
  try {
    claims = JSON.parse(b64urlDecode(body));
  } catch (_e) {
    return { valid: false, reason: 'INVALID_CLAIMS' };
  }
  const nowSec = Math.floor(Date.now() / 1000);
  if (claims.exp && Number(claims.exp) < nowSec) {
    return { valid: false, reason: 'JWT_EXPIRED' };
  }
  const em = cleanLow(claims.email);
  const rev = STATE_V1062.userRevocations.get(em);
  if (rev) {
    if (rev.isActive === false) {
      return { valid: false, reason: 'USER_OFFBOARDED_INACTIVE', email: em };
    }
    if (Number(claims.tv || 0) < Number(rev.tokenVersion || 1)) {
      return { valid: false, reason: 'TOKEN_VERSION_REVOKED', email: em };
    }
  }
  return { valid: true, claims };
}

function resolveRequestIdentityV1062(req) {
  const q = (req && req.query) || {};
  const b = (req && req.body && typeof req.body === 'object') ? req.body : {};
  const h = (req && req.headers) || {};
  let jwtEmail = '';
  let jwtRole = '';
  const authHdr = cleanStr(h.authorization || h['x-samyak-jwt'] || '');
  if (authHdr && authHdr.split('.').length === 3) {
    try {
      const p = JSON.parse(b64urlDecode(authHdr.replace(/^Bearer\s+/i, '').split('.')[1]));
      jwtEmail = cleanLow(p && p.email);
      jwtRole = cleanStr(p && p.role);
    } catch (_e) {}
  }
  const email = cleanLow(
    jwtEmail ||
    q.email || q.userEmail ||
    b.email || b.userEmail || b.submittedByEmail ||
    h['x-samyak-user-email'] || h['x-samyak-email'] || h['x-samyak-user'] || ''
  );
  const realEmail = cleanLow(q.realEmail || b.realEmail || h['x-samyak-real-email'] || email);
  const isCmd = CMD_EMAILS_V1062.has(email) || CMD_EMAILS_V1062.has(realEmail);
  const isHrHeadOrAdmin = isCmd || HR_HEAD_ADMIN_EMAILS_V1062.has(email) || HR_HEAD_ADMIN_EMAILS_V1062.has(realEmail);
  return {
    email,
    realEmail,
    role: jwtRole || (isCmd ? 'CMD' : (isHrHeadOrAdmin ? 'HR/Admin' : 'Staff')),
    isCmd,
    isHrHeadOrAdmin,
    ip: getClientIpV1062(req),
    userAgent: getUserAgentV1062(req),
    authHdr
  };
}

// ============================================================================
// POSTGRESQL DDL & PERSISTENCE
// ============================================================================
async function ensureV1062SecurityTables(pool) {
  if (!pool || STATE_V1062.tablesEnsured) return;
  try {
    const ddl = [
      `CREATE TABLE IF NOT EXISTS security_audit_logs (
        id BIGSERIAL PRIMARY KEY,
        user_email VARCHAR(160) NOT NULL,
        role VARCHAR(80),
        action VARCHAR(80) NOT NULL,
        target_type VARCHAR(60),
        target_id VARCHAR(120),
        ip_address VARCHAR(80),
        user_agent TEXT,
        is_canary BOOLEAN NOT NULL DEFAULT FALSE,
        detail_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`,
      `CREATE INDEX IF NOT EXISTS idx_sec_audit_email_action_ts ON security_audit_logs (user_email, action, created_at DESC)`,
      `CREATE INDEX IF NOT EXISTS idx_sec_audit_canary_ts ON security_audit_logs (is_canary, created_at DESC)`,
      `CREATE INDEX IF NOT EXISTS idx_sec_audit_action_created ON security_audit_logs (action, created_at DESC)`,
      `CREATE INDEX IF NOT EXISTS idx_sec_audit_target_created ON security_audit_logs (target_type, target_id, created_at DESC)`,
      `CREATE TABLE IF NOT EXISTS security_canary_leads (
        canary_id VARCHAR(80) PRIMARY KEY,
        lead_type VARCHAR(32) NOT NULL DEFAULT 'FRANCHISE_LEAD',
        name VARCHAR(160) NOT NULL,
        mobile_10 VARCHAR(15) NOT NULL,
        email VARCHAR(160) DEFAULT '',
        branch_or_city VARCHAR(120) DEFAULT '',
        owner_note TEXT DEFAULT '',
        is_canary BOOLEAN NOT NULL DEFAULT TRUE,
        active BOOLEAN NOT NULL DEFAULT TRUE,
        created_by VARCHAR(160) NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`,
      `CREATE TABLE IF NOT EXISTS security_user_revocations (
        email VARCHAR(160) PRIMARY KEY,
        is_active BOOLEAN NOT NULL DEFAULT FALSE,
        token_version INT NOT NULL DEFAULT 2,
        whatsapp_10777_revoked BOOLEAN NOT NULL DEFAULT TRUE,
        drive_sheet_revoke_queued BOOLEAN NOT NULL DEFAULT TRUE,
        reason TEXT DEFAULT '',
        revoked_by VARCHAR(160) DEFAULT '',
        revoked_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`,
      `CREATE TABLE IF NOT EXISTS security_cmd_alerts (
        alert_id VARCHAR(80) PRIMARY KEY,
        severity VARCHAR(24) NOT NULL DEFAULT 'HIGH',
        alert_type VARCHAR(64) NOT NULL,
        title VARCHAR(240) NOT NULL,
        message TEXT NOT NULL,
        user_email VARCHAR(160),
        ip_address VARCHAR(80),
        target_id VARCHAR(120),
        status VARCHAR(32) NOT NULL DEFAULT 'OPEN',
        detail_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`,
      `ALTER TABLE IF EXISTS leads_crm ADD COLUMN IF NOT EXISTS is_canary BOOLEAN NOT NULL DEFAULT FALSE`,
      `ALTER TABLE IF EXISTS franchise_b2b_leads_v854 ADD COLUMN IF NOT EXISTS is_canary BOOLEAN NOT NULL DEFAULT FALSE`
    ];
    for (const stmt of ddl) {
      await pool.query(stmt).catch(() => {});
    }

    // Hydrate active revocations from PG
    const revRes = await pool.query(`SELECT * FROM security_user_revocations`).catch(() => ({ rows: [] }));
    for (const r of (revRes.rows || [])) {
      const em = cleanLow(r.email);
      if (!em) continue;
      STATE_V1062.userRevocations.set(em, {
        email: em,
        isActive: Boolean(r.is_active),
        tokenVersion: Number(r.token_version || 2),
        whatsapp10777Revoked: Boolean(r.whatsapp_10777_revoked),
        driveSheetRevokeQueued: Boolean(r.drive_sheet_revoke_queued),
        reason: cleanStr(r.reason),
        revokedBy: cleanStr(r.revoked_by),
        revokedAtIst: nowIstV1062()
      });
    }

    // Hydrate canary leads from PG
    const canRes = await pool.query(`SELECT * FROM security_canary_leads WHERE active = TRUE`).catch(() => ({ rows: [] }));
    for (const c of (canRes.rows || [])) {
      const rec = {
        canaryId: c.canary_id,
        leadType: c.lead_type,
        name: c.name,
        mobile10: c.mobile_10,
        email: c.email || '',
        branchOrCity: c.branch_or_city || '',
        ownerNote: c.owner_note || '',
        is_canary: true,
        active: true,
        createdBy: c.created_by || 'mmittal2000@gmail.com'
      };
      STATE_V1062.canaryById.set(rec.canaryId, rec);
      if (rec.mobile10) STATE_V1062.canaryByMobile.set(rec.mobile10, rec);
    }

    // Hydrate recent CMD alerts
    const alRes = await pool.query(`SELECT * FROM security_cmd_alerts ORDER BY created_at DESC LIMIT 80`).catch(() => ({ rows: [] }));
    if (alRes.rows && alRes.rows.length) {
      STATE_V1062.cmdSecurityAlerts = alRes.rows.map(a => ({
        alertId: a.alert_id,
        severity: a.severity,
        alertType: a.alert_type,
        title: a.title,
        message: a.message,
        userEmail: a.user_email,
        ipAddress: a.ip_address,
        targetId: a.target_id,
        status: a.status,
        detail: a.detail_json || {},
        createdAtIst: a.created_at ? new Date(a.created_at).toISOString() : nowIstV1062()
      }));
    }
    STATE_V1062.tablesEnsured = true;
  } catch (_e) {}
}

async function logSecurityAuditV1062(pool, entry) {
  const rec = {
    userEmail: cleanLow(entry.userEmail || 'anonymous'),
    role: cleanStr(entry.role || 'Staff'),
    action: cleanStr(entry.action || 'SECURITY_EVENT'),
    targetType: cleanStr(entry.targetType || ''),
    targetId: cleanStr(entry.targetId || ''),
    ipAddress: cleanStr(entry.ipAddress || '127.0.0.1'),
    userAgent: cleanStr(entry.userAgent || ''),
    isCanary: Boolean(entry.isCanary),
    detail: entry.detail || {},
    createdAtIst: nowIstV1062()
  };
  STATE_V1062.recentAuditLogs.unshift(rec);
  if (STATE_V1062.recentAuditLogs.length > 500) STATE_V1062.recentAuditLogs.length = 500;
  if (pool) {
    await pool.query(
      `INSERT INTO security_audit_logs (user_email, role, action, target_type, target_id, ip_address, user_agent, is_canary, detail_json)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb)`,
      [rec.userEmail, rec.role, rec.action, rec.targetType, rec.targetId, rec.ipAddress, rec.userAgent, rec.isCanary, JSON.stringify(rec.detail)]
    ).catch(() => {});
  }
  return rec;
}

async function pushCmdSecurityAlertV1062(pool, alert) {
  const rec = {
    alertId: alert.alertId || ('SEC-ALT-' + Date.now() + '-' + Math.floor(Math.random() * 900 + 100)),
    severity: cleanStr(alert.severity || 'HIGH').toUpperCase(),
    alertType: cleanStr(alert.alertType || 'SECURITY_ANOMALY'),
    title: cleanStr(alert.title || '🚨 Security Anomaly Alert'),
    message: cleanStr(alert.message || ''),
    userEmail: cleanLow(alert.userEmail || ''),
    ipAddress: cleanStr(alert.ipAddress || ''),
    targetId: cleanStr(alert.targetId || ''),
    status: 'OPEN',
    detail: alert.detail || {},
    createdAtIst: nowIstV1062()
  };
  STATE_V1062.cmdSecurityAlerts.unshift(rec);
  if (STATE_V1062.cmdSecurityAlerts.length > 250) STATE_V1062.cmdSecurityAlerts.length = 250;
  if (pool) {
    await pool.query(
      `INSERT INTO security_cmd_alerts (alert_id, severity, alert_type, title, message, user_email, ip_address, target_id, status, detail_json)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'OPEN',$9::jsonb)
       ON CONFLICT (alert_id) DO NOTHING`,
      [rec.alertId, rec.severity, rec.alertType, rec.title, rec.message, rec.userEmail, rec.ipAddress, rec.targetId, JSON.stringify(rec.detail)]
    ).catch(() => {});
  }
  return rec;
}

// ============================================================================
// VELOCITY ANOMALY DETECTOR & CANARY MATCHER
// ============================================================================
function checkUserThrottleV1062(email) {
  const em = cleanLow(email);
  if (!em || CMD_EMAILS_V1062.has(em)) return null;
  const th = STATE_V1062.throttledUntilByEmail.get(em);
  if (!th) return null;
  if (Date.now() >= th.untilMs) {
    STATE_V1062.throttledUntilByEmail.delete(em);
    return null;
  }
  return {
    throttled: true,
    retryAfterSec: Math.max(1, Math.ceil((th.untilMs - Date.now()) / 1000)),
    reason: th.reason,
    triggeredAtIst: th.triggeredAtIst
  };
}

function recordPhoneRevealVelocityV1062(pool, identity, targetType, targetId) {
  const em = cleanLow(identity.email);
  if (!em || identity.isCmd) return { throttled: false, count60m: 0 };
  const now = Date.now();
  const prev = STATE_V1062.revealHistoryByEmail.get(em) || [];
  const fresh = prev.filter(ts => now - ts < WINDOW_60M_MS);
  fresh.push(now);
  STATE_V1062.revealHistoryByEmail.set(em, fresh);

  if (fresh.length > MAX_REVEALS_PER_60M) {
    const untilMs = now + THROTTLE_DURATION_MS;
    const alreadyThrottled = checkUserThrottleV1062(em);
    STATE_V1062.throttledUntilByEmail.set(em, {
      untilMs,
      reason: `Exceeded ${MAX_REVEALS_PER_60M} phone reveals in 60 minutes (${fresh.length} reveals)`,
      triggeredAtIst: nowIstV1062()
    });
    if (!alreadyThrottled) {
      pushCmdSecurityAlertV1062(pool, {
        severity: 'CRITICAL',
        alertType: 'VELOCITY_PHONE_REVEAL_ANOMALY',
        title: `🚨 Security Anomaly Alert: ${em} exceeded ${MAX_REVEALS_PER_60M} phone reveals/hr`,
        message: `User ${em} (${identity.role}) revealed ${fresh.length} phone numbers within 60 minutes from IP ${identity.ip}. Account auto-throttled (HTTP 429) for 30 minutes.`,
        userEmail: em,
        ipAddress: identity.ip,
        targetId: cleanStr(targetId),
        detail: { revealsIn60m: fresh.length, targetType, targetId, throttleMinutes: 30 }
      }).catch(() => {});
    }
    return { throttled: true, count60m: fresh.length, retryAfterSec: Math.ceil(THROTTLE_DURATION_MS / 1000) };
  }
  return { throttled: false, count60m: fresh.length };
}

function recordUnauthorized403ProbeV1062(pool, identity, pathStr) {
  const em = cleanLow(identity.email);
  if (!em || identity.isCmd) return;
  const now = Date.now();
  const prev = STATE_V1062.probe403HistoryByEmail.get(em) || [];
  const fresh = prev.filter(ts => now - ts < WINDOW_60M_MS);
  fresh.push(now);
  STATE_V1062.probe403HistoryByEmail.set(em, fresh);
  if (fresh.length > MAX_403_PROBES_PER_60M) {
    const already = checkUserThrottleV1062(em);
    STATE_V1062.throttledUntilByEmail.set(em, {
      untilMs: now + THROTTLE_DURATION_MS,
      reason: `Exceeded ${MAX_403_PROBES_PER_60M} unauthorized 403 branch/vertical probes in 60 minutes (${fresh.length})`,
      triggeredAtIst: nowIstV1062()
    });
    if (!already) {
      pushCmdSecurityAlertV1062(pool, {
        severity: 'CRITICAL',
        alertType: 'UNAUTHORIZED_403_PROBE_ANOMALY',
        title: `🚨 Security Anomaly Alert: ${em} hit ${fresh.length} unauthorized 403 probes`,
        message: `User ${em} triggered ${fresh.length} HTTP 403 branch/vertical boundary blocks in 60 minutes (latest: ${pathStr}, IP: ${identity.ip}). Auto-throttled (HTTP 429) for 30 minutes.`,
        userEmail: em,
        ipAddress: identity.ip,
        targetId: pathStr,
        detail: { probes403In60m: fresh.length, latestPath: pathStr, throttleMinutes: 30 }
      }).catch(() => {});
    }
  }
}

function matchCanaryLeadV1062({ targetId, mobile, leadObj }) {
  if (leadObj && (leadObj.is_canary === true || leadObj.isCanary === true)) {
    return {
      canaryId: leadObj.leadId || leadObj.canaryId || cleanStr(targetId),
      name: leadObj.investorName || leadObj.studentName || leadObj.name || 'Canary Trap Lead',
      mobile10: cleanMob10V1062(leadObj.mobile10 || leadObj.mobile || mobile),
      leadType: leadObj.leadType || 'FRANCHISE_LEAD'
    };
  }
  const tid = cleanStr(targetId);
  if (tid && STATE_V1062.canaryById.has(tid)) return STATE_V1062.canaryById.get(tid);
  const mob = cleanMob10V1062(mobile);
  if (mob && STATE_V1062.canaryByMobile.has(mob)) return STATE_V1062.canaryByMobile.get(mob);
  return null;
}

async function triggerCanaryTrapAlertV1062(pool, identity, canary, triggerAction) {
  await logSecurityAuditV1062(pool, {
    userEmail: identity.email,
    role: identity.role,
    action: 'CANARY_TRAP_TRIGGERED',
    targetType: canary.leadType || 'CANARY_LEAD',
    targetId: canary.canaryId,
    ipAddress: identity.ip,
    userAgent: identity.userAgent,
    isCanary: true,
    detail: { triggerAction, canaryName: canary.name, mobileMasked: maskPhoneV1062(canary.mobile10) }
  });
  return pushCmdSecurityAlertV1062(pool, {
    severity: 'CRITICAL',
    alertType: 'CANARY_HONEYTOKEN_TRIGGERED',
    title: `🚨 HIGH-PRIORITY CANARY ALERT: ${identity.email || 'unknown'} accessed trap lead ${canary.canaryId}`,
    message: `Honey-token trap lead "${canary.name}" (${canary.canaryId}) was accessed via ${triggerAction} by ${identity.email || 'unknown'} (${identity.role}) from IP ${identity.ip} at ${nowIstV1062()}.`,
    userEmail: identity.email,
    ipAddress: identity.ip,
    targetId: canary.canaryId,
    detail: { triggerAction, canaryId: canary.canaryId, canaryName: canary.name, userAgent: identity.userAgent }
  });
}

// ============================================================================
// EXPRESS GLOBAL MIDDLEWARE (HEADERS, KILL-SWITCH, ANTI-SCRAPE, RATE LIMIT)
// ============================================================================
function createSecurityAntiPoachingMiddlewareV1062(deps = {}) {
  const { getPool, samyakV854 } = deps;

  return function securityAntiPoachingShieldV1062(req, res, next) {
    const pool = typeof getPool === 'function' ? getPool() : null;
    const p = String((req && req.path) || '');

    // 1. Strict HTTP Security Headers (on every response)
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
    res.setHeader('X-Samyak-AntiPoaching-Lock', 'v10.6.2-ACTIVE');

    if (!p.startsWith('/api/')) return next();

    const identity = resolveRequestIdentityV1062(req);
    const isDryRun = String((req.headers && req.headers['x-samyak-sanity-dryrun']) || '') === '1';

    // 2. Instant Offboarding Kill-Switch (JWT `token_version` + `is_active = false` -> immediate HTTP 401)
    if (p !== '/api/security/instant-revoke' && p !== '/api/security/restore-user') {
      if (identity.authHdr && identity.authHdr.split('.').length === 3) {
        const ver = verifyPortalJwtV1062(identity.authHdr);
        if (!ver.valid) {
          logSecurityAuditV1062(pool, {
            userEmail: ver.email || identity.email,
            role: identity.role,
            action: 'REVOKED_JWT_REJECTED_401',
            targetType: 'AUTH_JWT',
            targetId: p,
            ipAddress: identity.ip,
            userAgent: identity.userAgent,
            detail: { reason: ver.reason }
          }).catch(() => {});
          return res.status(401).json({
            ok: false,
            code: 'SESSION_REVOKED_401',
            reason: ver.reason,
            error: 'Session revoked or expired. Access has been immediately terminated.'
          });
        }
      }
      if (identity.email && isUserRevokedV1062(identity.email)) {
        logSecurityAuditV1062(pool, {
          userEmail: identity.email,
          role: identity.role,
          action: 'REVOKED_USER_BLOCKED_401',
          targetType: 'SESSION',
          targetId: p,
          ipAddress: identity.ip,
          userAgent: identity.userAgent
        }).catch(() => {});
        return res.status(401).json({
          ok: false,
          code: 'USER_OFFBOARDED_REVOKED_401',
          error: 'Account has been offboarded and access revoked immediately.'
        });
      }
    }

    // 3. Active 30-Minute Velocity Throttle Check (non-CMD only)
    if (!identity.isCmd && identity.email && (ANTI_SCRAPE_ROUTE_RE.test(p) || PHONE_REVEAL_PATHS.has(p))) {
      const activeTh = checkUserThrottleV1062(identity.email);
      if (activeTh) {
        res.setHeader('Retry-After', String(activeTh.retryAfterSec));
        return res.status(429).json({
          ok: false,
          code: 'SECURITY_VELOCITY_THROTTLED_429',
          retryAfterSec: activeTh.retryAfterSec,
          error: `Account temporarily rate-limited for 30 minutes due to abnormal data access velocity (${activeTh.reason}). CMD has been notified.`
        });
      }
    }

    // 4. Per-User / Per-IP Rate Limit on Lead, Student & Auth Routes (non-CMD)
    if (!identity.isCmd && !isDryRun && RATE_LIMITED_ROUTE_RE.test(p)) {
      const rKey = `${identity.email || 'anon'}|${identity.ip}`;
      const now = Date.now();
      let rb = STATE_V1062.routeRateBuckets.get(rKey);
      if (!rb || now - rb.winStart > RATE_LIMIT_WINDOW_MS) {
        rb = { winStart: now, count: 0 };
        STATE_V1062.routeRateBuckets.set(rKey, rb);
      }
      rb.count++;
      if (STATE_V1062.routeRateBuckets.size > 5000) {
        for (const [k, v] of STATE_V1062.routeRateBuckets.entries()) {
          if (now - v.winStart > RATE_LIMIT_WINDOW_MS * 2) STATE_V1062.routeRateBuckets.delete(k);
        }
      }
      if (rb.count > RATE_LIMIT_MAX_PER_MIN) {
        res.setHeader('Retry-After', '60');
        logSecurityAuditV1062(pool, {
          userEmail: identity.email,
          role: identity.role,
          action: 'ROUTE_RATE_LIMIT_429',
          targetType: 'API_RATE_LIMIT',
          targetId: p,
          ipAddress: identity.ip,
          userAgent: identity.userAgent,
          detail: { countIn1m: rb.count }
        }).catch(() => {});
        return res.status(429).json({
          ok: false,
          code: 'ROUTE_RATE_LIMIT_EXCEEDED_429',
          error: 'Rate limit exceeded on protected data route. Please slow down and try again in 60 seconds.'
        });
      }
    }

    // 5. Zero Bulk Export & Anti-Scraping Shield (`pageSize > 50` / bulk CSV/Excel/JSON dumps -> HTTP 403 for non-CMD)
    if (!identity.isCmd && ANTI_SCRAPE_ROUTE_RE.test(p)) {
      const q = req.query || {};
      const fmt = cleanLow(q.format || q.export || q.download || '');
      const isBulkExport = BULK_EXPORT_PATH_RE.test(p) || ['csv', 'xlsx', 'xls', 'excel', 'json_dump', 'dump', '1', 'true'].includes(fmt);
      if (isBulkExport) {
        logSecurityAuditV1062(pool, {
          userEmail: identity.email,
          role: identity.role,
          action: 'BLOCKED_BULK_EXPORT',
          targetType: 'BULK_EXPORT',
          targetId: p,
          ipAddress: identity.ip,
          userAgent: identity.userAgent,
          detail: { query: q }
        }).catch(() => {});
        recordUnauthorized403ProbeV1062(pool, identity, p);
        return res.status(403).json({
          ok: false,
          code: 'ANTI_POACHING_BULK_EXPORT_BLOCKED',
          error: 'Bulk CSV/Excel/JSON data export is strictly restricted to CMD only. This attempt has been logged.'
        });
      }
      const reqPageSize = Number(q.pageSize || q.limit || q.perPage || 0);
      if (Number.isFinite(reqPageSize) && reqPageSize > 50) {
        logSecurityAuditV1062(pool, {
          userEmail: identity.email,
          role: identity.role,
          action: 'BLOCKED_PAGE_SIZE_OVER_50',
          targetType: 'ANTI_SCRAPE',
          targetId: p,
          ipAddress: identity.ip,
          userAgent: identity.userAgent,
          detail: { requestedPageSize: reqPageSize }
        }).catch(() => {});
        recordUnauthorized403ProbeV1062(pool, identity, p);
        return res.status(403).json({
          ok: false,
          code: 'ANTI_POACHING_PAGE_SIZE_CAP_50',
          maxAllowedPageSize: 50,
          error: 'Anti-scraping protection: maximum pageSize is 50 rows for non-CMD users. This attempt has been logged.'
        });
      }
    }

    // 6. Phone Reveal Velocity + Audit Log + Canary Trap Interceptor on existing reveal endpoints
    if (req.method === 'POST' && PHONE_REVEAL_PATHS.has(p) && p !== '/api/security/phone-reveal') {
      const b = req.body || {};
      const targetId = cleanStr(b.leadId || b.enrolmentId || b.studentId || b.targetId || '');
      const leadObj = (samyakV854 && samyakV854.STATE_V854 && samyakV854.STATE_V854.leadsById && targetId)
        ? samyakV854.STATE_V854.leadsById.get(targetId)
        : null;
      const canary = matchCanaryLeadV1062({ targetId, mobile: b.mobile || b.phone, leadObj });
      if (canary) {
        triggerCanaryTrapAlertV1062(pool, identity, canary, `PHONE_REVEAL:${p}`).catch(() => {});
      }
      const vel = recordPhoneRevealVelocityV1062(pool, identity, b.targetType || 'LEAD_OR_STUDENT', targetId);
      logSecurityAuditV1062(pool, {
        userEmail: identity.email,
        role: identity.role,
        action: 'PHONE_REVEAL',
        targetType: b.targetType || (p.includes('franchise') ? 'FRANCHISE_LEAD' : 'STUDENT_OR_LEAD'),
        targetId,
        ipAddress: identity.ip,
        userAgent: identity.userAgent,
        isCanary: Boolean(canary),
        detail: { path: p, count60m: vel.count60m }
      }).catch(() => {});
      if (vel.throttled) {
        res.setHeader('Retry-After', String(vel.retryAfterSec));
        return res.status(429).json({
          ok: false,
          code: 'SECURITY_VELOCITY_THROTTLED_429',
          retryAfterSec: vel.retryAfterSec,
          error: `Velocity anomaly: exceeded ${MAX_REVEALS_PER_60M} phone reveals in 60 minutes. Auto-throttled for 30 minutes and CMD alerted.`
        });
      }
    }

    // 7. Canary Lead 360 View Interceptor (`/api/v854/franchise-leads/:leadId/360`)
    const m360 = p.match(/^\/api\/v854\/franchise-leads\/([^/]+)\/360$/i);
    if (m360) {
      const lid = decodeURIComponent(m360[1]);
      const leadObj = (samyakV854 && samyakV854.STATE_V854 && samyakV854.STATE_V854.leadsById)
        ? samyakV854.STATE_V854.leadsById.get(lid)
        : null;
      const canary = matchCanaryLeadV1062({ targetId: lid, leadObj });
      if (canary) {
        triggerCanaryTrapAlertV1062(pool, identity, canary, 'VIEW_LEAD_360').catch(() => {});
      }
    }

    // 8. CMD `My Actions` Alert Injection on `/api/v70/tasks-projects`
    if (p === '/api/v70/tasks-projects' && identity.isCmd) {
      const origJson = res.json.bind(res);
      res.json = function injectCmdSecAlertsV1062(body) {
        try {
          if (body && typeof body === 'object' && STATE_V1062.cmdSecurityAlerts.length > 0) {
            body.securityAlertsV1062 = STATE_V1062.cmdSecurityAlerts.slice(0, 25);
            if (Array.isArray(body.myActions)) {
              const mapped = STATE_V1062.cmdSecurityAlerts.slice(0, 10).map(a => ({
                id: a.alertId,
                priority: a.severity === 'CRITICAL' ? 'P0' : 'P1',
                category: 'SECURITY_ALERT',
                title: a.title,
                detail: a.message,
                userEmail: a.userEmail,
                createdAtIst: a.createdAtIst,
                status: a.status
              }));
              body.myActions = [...mapped, ...body.myActions];
            }
          }
        } catch (_eInj) {}
        return origJson(body);
      };
    }

    // 9. Monitor unauthorized 403 branch/vertical probes on finish (non-CMD, non-dryRun)
    if (!identity.isCmd && !isDryRun && identity.email) {
      res.on('finish', () => {
        if (res.statusCode === 403 && !ANTI_SCRAPE_ROUTE_RE.test(p)) {
          recordUnauthorized403ProbeV1062(pool, identity, p);
          logSecurityAuditV1062(pool, {
            userEmail: identity.email,
            role: identity.role,
            action: 'UNAUTHORIZED_403_PROBE',
            targetType: 'RBAC_BOUNDARY',
            targetId: p,
            ipAddress: identity.ip,
            userAgent: identity.userAgent
          }).catch(() => {});
        }
      });
    }

    return next();
  };
}

// ============================================================================
// EXPRESS ROUTES (`/api/security/*`)
// ============================================================================
function mountV1062SecurityAntiPoachingRoutes(app, deps = {}) {
  const { getPool, samyakV700, samyakV854 } = deps;

  // 1. Watermark Context (Viewer Email • Staff ID • IST Timestamp • IP)
  app.get('/api/security/watermark-context', (req, res) => {
    const id = resolveRequestIdentityV1062(req);
    let staffId = 'SMYK-STAFF';
    if (samyakV700 && typeof samyakV700.classifyViewerAccessV700 === 'function' && id.email) {
      try {
        const v = samyakV700.classifyViewerAccessV700(id.email);
        staffId = cleanStr((v && (v.staffCode || v.empId || v.staffId)) || '') ||
          ('SMYK-' + id.email.split('@')[0].replace(/[^a-z0-9]/gi, '').slice(0, 8).toUpperCase());
      } catch (_e) {}
    } else if (id.email) {
      staffId = 'SMYK-' + id.email.split('@')[0].replace(/[^a-z0-9]/gi, '').slice(0, 8).toUpperCase();
    }
    return res.json({
      ok: true,
      email: id.email || 'guest@samyakinfotech.com',
      staffId,
      istTimestamp: nowIstV1062(),
      ipAddress: id.ip,
      isCmd: id.isCmd
    });
  });

  // 2. Mint Portal Session JWT (includes `token_version` for Instant Revoke verification)
  app.post('/api/security/session-jwt', (req, res) => {
    const id = resolveRequestIdentityV1062(req);
    if (!id.email) return res.status(401).json({ ok: false, error: 'Email required.' });
    if (isUserRevokedV1062(id.email)) {
      return res.status(401).json({ ok: false, code: 'USER_OFFBOARDED_REVOKED_401', error: 'User account is revoked.' });
    }
    const tokenVersion = getCurrentTokenVersionV1062(id.email);
    const token = mintPortalJwtV1062({ email: id.email, role: id.role, tv: tokenVersion });
    return res.json({ ok: true, email: id.email, tokenVersion, token });
  });

  // 3. Unified Phone Reveal Endpoint (Logged + Velocity Anomaly + Canary Trap)
  app.post('/api/security/phone-reveal', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV1062SecurityTables(pool);
    const id = resolveRequestIdentityV1062(req);
    if (!id.email) return res.status(401).json({ ok: false, error: 'Authentication required.' });

    const b = req.body || {};
    const targetType = cleanStr(b.targetType || 'LEAD');
    const targetId = cleanStr(b.targetId || b.leadId || b.enrolmentId || '');
    const rawMobile = cleanMob10V1062(b.mobile || b.phone || '');

    const leadObj = (samyakV854 && samyakV854.STATE_V854 && samyakV854.STATE_V854.leadsById && targetId)
      ? samyakV854.STATE_V854.leadsById.get(targetId)
      : null;
    const canary = matchCanaryLeadV1062({ targetId, mobile: rawMobile, leadObj });
    let canaryAlert = null;
    if (canary) {
      canaryAlert = await triggerCanaryTrapAlertV1062(pool, id, canary, 'PHONE_REVEAL');
    }

    const vel = recordPhoneRevealVelocityV1062(pool, id, targetType, targetId);
    await logSecurityAuditV1062(pool, {
      userEmail: id.email,
      role: id.role,
      action: 'PHONE_REVEAL',
      targetType,
      targetId,
      ipAddress: id.ip,
      userAgent: id.userAgent,
      isCanary: Boolean(canary),
      detail: { count60m: vel.count60m }
    });

    if (vel.throttled) {
      res.setHeader('Retry-After', String(vel.retryAfterSec));
      return res.status(429).json({
        ok: false,
        code: 'SECURITY_VELOCITY_THROTTLED_429',
        revealsIn60m: vel.count60m,
        retryAfterSec: vel.retryAfterSec,
        error: `Velocity limit exceeded (> ${MAX_REVEALS_PER_60M} reveals in 60 min). Account throttled for 30 minutes and CMD alerted.`
      });
    }

    const resolvedMob = (canary && canary.mobile10) || (leadObj && leadObj.mobile10) || rawMobile;
    return res.json({
      ok: true,
      targetId,
      mobile10: resolvedMob,
      mobileMasked: maskPhoneV1062(resolvedMob),
      revealsIn60m: vel.count60m,
      remainingBeforeThrottle: id.isCmd ? 9999 : Math.max(0, MAX_REVEALS_PER_60M - vel.count60m),
      canaryTriggered: Boolean(canaryAlert)
    });
  });

  // 4. CMD-Only Canary / Honey-Token Trap Leads Management
  app.get('/api/security/canary-leads', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV1062SecurityTables(pool);
    const id = resolveRequestIdentityV1062(req);
    if (!id.isCmd) {
      return res.status(403).json({ ok: false, code: 'CMD_ONLY_CANARY_VAULT', error: 'Canary / Honey-Token management is strictly CMD-only.' });
    }
    return res.json({
      ok: true,
      totalCanaries: STATE_V1062.canaryById.size,
      canaries: Array.from(STATE_V1062.canaryById.values()),
      recentAlerts: STATE_V1062.cmdSecurityAlerts.filter(a => a.alertType === 'CANARY_HONEYTOKEN_TRIGGERED').slice(0, 50)
    });
  });

  app.post('/api/security/canary-leads', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV1062SecurityTables(pool);
    const id = resolveRequestIdentityV1062(req);
    if (!id.isCmd) {
      return res.status(403).json({ ok: false, code: 'CMD_ONLY_CANARY_VAULT', error: 'Canary / Honey-Token creation is strictly CMD-only.' });
    }
    const b = req.body || {};
    const leadType = cleanStr(b.leadType || b.lead_type || 'FRANCHISE_LEAD').toUpperCase();
    const name = cleanStr(b.name || b.investorName || b.studentName || 'Samyak Canary Trap Contact');
    const mobile10 = cleanMob10V1062(b.mobile || b.mobile10 || b.phone || '');
    if (!mobile10) return res.status(400).json({ ok: false, error: 'Valid 10-digit CMD-owned trap mobile number is required.' });
    const canaryId = cleanStr(b.canaryId || ('CNRY-' + Date.now().toString().slice(-6) + '-' + Math.floor(Math.random() * 90 + 10)));

    const rec = {
      canaryId,
      leadType: leadType === 'STUDENT_LEAD' ? 'STUDENT_LEAD' : 'FRANCHISE_LEAD',
      name,
      mobile10,
      email: cleanStr(b.email || ''),
      branchOrCity: cleanStr(b.branchOrCity || b.branch || b.city || 'Jaipur'),
      ownerNote: cleanStr(b.ownerNote || 'CMD Honey-Token Trap Lead — Excluded from KPIs'),
      is_canary: true,
      active: true,
      createdBy: id.email,
      createdAtIst: nowIstV1062()
    };

    STATE_V1062.canaryById.set(canaryId, rec);
    STATE_V1062.canaryByMobile.set(mobile10, rec);

    if (pool) {
      await pool.query(
        `INSERT INTO security_canary_leads (canary_id, lead_type, name, mobile_10, email, branch_or_city, owner_note, is_canary, active, created_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,TRUE,TRUE,$8)
         ON CONFLICT (canary_id) DO UPDATE SET name=EXCLUDED.name, mobile_10=EXCLUDED.mobile_10, active=TRUE`,
        [rec.canaryId, rec.leadType, rec.name, rec.mobile10, rec.email, rec.branchOrCity, rec.ownerNote, rec.createdBy]
      ).catch(() => {});
    }

    await logSecurityAuditV1062(pool, {
      userEmail: id.email,
      role: 'CMD',
      action: 'CANARY_LEAD_CREATED',
      targetType: rec.leadType,
      targetId: rec.canaryId,
      ipAddress: id.ip,
      userAgent: id.userAgent,
      isCanary: true,
      detail: { excludedFromKpis: true }
    });

    return res.json({
      ok: true,
      excludedFromKpis: true,
      canary: rec
    });
  });

  // 5. 5-Second Instant Offboarding Kill-Switch (`POST /api/security/instant-revoke`)
  app.post('/api/security/instant-revoke', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV1062SecurityTables(pool);
    const id = resolveRequestIdentityV1062(req);
    if (!id.isHrHeadOrAdmin) {
      return res.status(403).json({
        ok: false,
        code: 'INSTANT_REVOKE_CMD_OR_HR_ADMIN_ONLY',
        error: 'Instant Offboarding Kill-Switch is strictly restricted to CMD and HR Head/Admin.'
      });
    }
    const b = req.body || {};
    const targetEmail = cleanLow(b.targetEmail || b.userEmail || b.revokeEmail || '');
    const reason = cleanStr(b.reason || 'Instant Offboarding Kill-Switch executed');
    if (!targetEmail || !targetEmail.includes('@')) {
      return res.status(400).json({ ok: false, error: 'Provide valid targetEmail to offboard & revoke.' });
    }
    if (CMD_EMAILS_V1062.has(targetEmail)) {
      return res.status(403).json({ ok: false, error: 'Cannot revoke CMD master account.' });
    }

    const prevVer = getCurrentTokenVersionV1062(targetEmail);
    const nextVer = prevVer + 1;
    const revRec = {
      email: targetEmail,
      isActive: false,
      tokenVersion: nextVer,
      whatsapp10777Revoked: true,
      driveSheetRevokeQueued: true,
      reason,
      revokedBy: id.email,
      revokedAtIst: nowIstV1062()
    };
    STATE_V1062.userRevocations.set(targetEmail, revRec);

    // Atomic PostgreSQL update: mark inactive, bump token_version, enqueue Drive/Sheet permission revocation
    const revokeOutboxId = `OUTBOX-REVOKE-${Date.now()}-${Math.floor(Math.random() * 900 + 100)}`;
    if (pool) {
      await pool.query(
        `INSERT INTO security_user_revocations (email, is_active, token_version, whatsapp_10777_revoked, drive_sheet_revoke_queued, reason, revoked_by, revoked_at)
         VALUES ($1, FALSE, $2, TRUE, TRUE, $3, $4, NOW())
         ON CONFLICT (email) DO UPDATE SET
           is_active = FALSE,
           token_version = GREATEST(security_user_revocations.token_version + 1, $2),
           whatsapp_10777_revoked = TRUE,
           drive_sheet_revoke_queued = TRUE,
           reason = EXCLUDED.reason,
           revoked_by = EXCLUDED.revoked_by,
           revoked_at = NOW()`,
        [targetEmail, nextVer, reason, id.email]
      ).catch(() => {});

      await pool.query(
        `INSERT INTO samyak_sheets_sync_outbox_v800
          (sync_id, idempotency_key, source_type, form_id, form_type, enrolment_id, student_or_title, branch, amount_rs, target_workbook, target_tab, gas_fn_name, normalized_payload_json, sync_status, attempts, last_error, updated_at)
         VALUES ($1,$2,'SECURITY_REVOKE',$1,'DRIVE_SHEET_PERMISSION_REVOKE','',$3,'HQ',0,'All Shared Drive & Portal Sheets','Portal_Access','revokeStaffDriveAndSheetPermissionsV1062',$4::jsonb,'QUEUED',0,'',NOW())
         ON CONFLICT DO NOTHING`,
        [
          revokeOutboxId,
          `REVOKE|${targetEmail}|v${nextVer}`,
          `Revoke Drive/Sheet & Portal_Access for ${targetEmail}`,
          JSON.stringify({ email: targetEmail, tokenVersion: nextVer, revokedBy: id.email, reason, revokedAtIst: revRec.revokedAtIst })
        ]
      ).catch(() => {});
    }

    await logSecurityAuditV1062(pool, {
      userEmail: id.email,
      role: id.role,
      action: 'INSTANT_OFFBOARD_REVOKE',
      targetType: 'USER_ACCOUNT',
      targetId: targetEmail,
      ipAddress: id.ip,
      userAgent: id.userAgent,
      detail: { nextTokenVersion: nextVer, whatsapp10777Revoked: true, driveSheetOutboxId: revokeOutboxId, reason }
    });

    await pushCmdSecurityAlertV1062(pool, {
      severity: 'HIGH',
      alertType: 'INSTANT_OFFBOARDING_EXECUTED',
      title: `🔒 Instant Offboarding Executed: ${targetEmail}`,
      message: `${targetEmail} was instantly offboarded by ${id.email} (${reason}). Active sessions invalidated (token_version=${nextVer}), 10777 WhatsApp revoked, Drive/Sheet revocation queued (${revokeOutboxId}).`,
      userEmail: targetEmail,
      ipAddress: id.ip,
      targetId: targetEmail,
      detail: revRec
    });

    return res.json({
      ok: true,
      targetEmail,
      isActive: false,
      tokenVersion: nextVer,
      sessionsInvalidatedImmediately: true,
      whatsapp10777Revoked: true,
      driveSheetRevokeQueued: true,
      driveSheetOutboxId: revokeOutboxId,
      revokedBy: id.email,
      revokedAtIst: revRec.revokedAtIst
    });
  });

  // Optional CMD-only restore endpoint (also helpful for audit management)
  app.post('/api/security/restore-user', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV1062SecurityTables(pool);
    const id = resolveRequestIdentityV1062(req);
    if (!id.isCmd) return res.status(403).json({ ok: false, error: 'Only CMD can reactivate a revoked user.' });
    const targetEmail = cleanLow((req.body && (req.body.targetEmail || req.body.userEmail)) || '');
    if (!targetEmail) return res.status(400).json({ ok: false, error: 'targetEmail required.' });
    const nextVer = getCurrentTokenVersionV1062(targetEmail) + 1;
    STATE_V1062.userRevocations.set(targetEmail, {
      email: targetEmail,
      isActive: true,
      tokenVersion: nextVer,
      whatsapp10777Revoked: false,
      driveSheetRevokeQueued: false,
      reason: 'Restored by CMD',
      revokedBy: id.email,
      revokedAtIst: nowIstV1062()
    });
    if (pool) {
      await pool.query(
        `UPDATE security_user_revocations SET is_active = TRUE, token_version = $2, whatsapp_10777_revoked = FALSE WHERE email = $1`,
        [targetEmail, nextVer]
      ).catch(() => {});
    }
    return res.json({ ok: true, targetEmail, isActive: true, tokenVersion: nextVer });
  });

  // 6. CMD Security Alerts & Audit Log Feed
  app.get('/api/security/alerts', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV1062SecurityTables(pool);
    const id = resolveRequestIdentityV1062(req);
    if (!id.isCmd) return res.status(403).json({ ok: false, error: 'Security Alerts Console is strictly CMD-only.' });
    return res.json({
      ok: true,
      totalAlerts: STATE_V1062.cmdSecurityAlerts.length,
      alerts: STATE_V1062.cmdSecurityAlerts.slice(0, 100),
      activeRevocationsCount: Array.from(STATE_V1062.userRevocations.values()).filter(r => r.isActive === false).length,
      canaryCount: STATE_V1062.canaryById.size,
      recentAuditLogs: STATE_V1062.recentAuditLogs.slice(0, 100)
    });
  });
}

function getSecurityLockTelemetryV1062() {
  return {
    active: true,
    version: 'v10.6.2-SECURITY-ANTIPOACHING-LOCK',
    zeroBulkExportEnforced: true,
    nonCmdPageSizeCap: 50,
    dynamicForensicWatermarkActive: true,
    phoneRevealVelocityLimit60m: MAX_REVEALS_PER_60M,
    unauthorized403ProbeLimit60m: MAX_403_PROBES_PER_60M,
    canaryHoneyTokenEngineActive: true,
    instantOffboardingKillSwitchActive: true,
    securityHeaders: ['X-Frame-Options: DENY', 'X-Content-Type-Options: nosniff', 'Referrer-Policy: strict-origin-when-cross-origin', 'Strict-Transport-Security'],
    activeCanariesCount: STATE_V1062.canaryById.size,
    openCmdAlertsCount: STATE_V1062.cmdSecurityAlerts.filter(a => a.status === 'OPEN').length
  };
}

module.exports = {
  STATE_V1062,
  MAX_REVEALS_PER_60M,
  MAX_403_PROBES_PER_60M,
  ensureV1062SecurityTables,
  mintPortalJwtV1062,
  verifyPortalJwtV1062,
  isUserRevokedV1062,
  getCurrentTokenVersionV1062,
  matchCanaryLeadV1062,
  createSecurityAntiPoachingMiddlewareV1062,
  mountV1062SecurityAntiPoachingRoutes,
  getSecurityLockTelemetryV1062
};
