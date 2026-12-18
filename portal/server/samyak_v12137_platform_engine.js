'use strict';
/**
 * SAMYAK ONE PORTAL — v12.1.37 PLATFORM ENGINE
 *  Track 4: Device session cap (1 desktop + 1 mobile, PG `samyak_user_sessions`) + 9 PM–7 AM IST Night Curfew
 *  Track 3: In-UI Razorpay Standard Checkout (orders + server-side signature verify) + `Other Mode` manual fallback
 *  Track 2: Bansuri Progress & Accountability API (score breakdown, 7/30-day work log, same-role peers, milestones)
 *  Track 6: SAMYAK STUDENT SHEET!Dash PG telemetry sync (ACTIVE_REVISION_SEQ-gated + PG advisory lock)
 *  Admin Hub: config / sessions monitor / revoke — all inside the existing Unified 5-Tab Admin Hub.
 * All config lives in PostgreSQL; the only in-process maps are registered with `samyak_global_mutation_epoch`.
 */

const crypto = require('crypto');
const truthLockV12136 = require('./samyak_v12136_global_truth_lock_engine');
const zeroHoldV12137 = require('./samyak_v12137_zero_hold_form_lock_engine');

const VERSION_V12137_PF = 'v12.1.37-PLATFORM';
const CMD_EMAIL = 'mmittal2000@gmail.com';
const ADMIN_EMAILS_V12137 = new Set([
  CMD_EMAIL, 'monikasain223@gmail.com', 'smilewithmahak@gmail.com', 'smilewithmahk@gmail.com',
  'meghna@samyakinfotech.com', 'meghnagupta@samyakinfotech.com', 'meghna.samyak@gmail.com'
]);
const DEFAULT_CONFIG_V12137 = Object.freeze({
  curfew: {
    enabled: true,
    startHourIst: 21,
    endHourIst: 7,
    exemptEmails: Array.from(ADMIN_EMAILS_V12137),
    exemptPartners: true,
    exemptMultiBranchLeaders: true,
    message: 'Samyak One Portal rests from 9:00 PM to 7:00 AM IST. See you fresh at 7:00 AM!'
  },
  deviceCap: { enabled: true, maxDesktop: 1, maxMobile: 1, exemptEmails: [] },
  kanha: { cmdTestToggle: false }
});

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function sha256Hex(s) { return crypto.createHash('sha256').update(cleanStr(s)).digest('hex'); }
function istHourNow() { return new Date(Date.now() + 19800000).getUTCHours(); }

// Epoch-registered caches (flushed cluster-wide on any samyak_global_mutation_epoch bump)
const EPOCH_MEM_V12137 = { config: null, sessionStatus: new Map() };
truthLockV12136.registerEpochCacheV12136('v12137_platform', () => {
  EPOCH_MEM_V12137.config = null;
  EPOCH_MEM_V12137.sessionStatus.clear();
}, ['GLOBAL']);

let ddlDoneV12137 = false;
async function ensureTablesV12137(pool) {
  if (ddlDoneV12137 || !pool) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS samyak_v12137_platform_config (
      cfg_key VARCHAR(60) PRIMARY KEY,
      value_json JSONB NOT NULL DEFAULT '{}'::jsonb,
      updated_by VARCHAR(160) DEFAULT '',
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS samyak_user_sessions (
      token_hash VARCHAR(64) PRIMARY KEY,
      email VARCHAR(160) NOT NULL,
      device_class VARCHAR(12) NOT NULL,
      user_agent TEXT DEFAULT '',
      ip VARCHAR(80) DEFAULT '',
      status VARCHAR(16) NOT NULL DEFAULT 'ACTIVE',
      first_seen TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      last_seen TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      replaced_at TIMESTAMPTZ,
      replaced_by VARCHAR(64) DEFAULT ''
    );
    CREATE INDEX IF NOT EXISTS idx_v12137_sessions_email_class ON samyak_user_sessions (email, device_class, status, first_seen DESC);
    CREATE TABLE IF NOT EXISTS samyak_v12137_payments (
      payment_key VARCHAR(80) PRIMARY KEY,
      channel VARCHAR(20) NOT NULL,
      purpose VARCHAR(40) NOT NULL,
      email VARCHAR(160) NOT NULL,
      branch VARCHAR(160) DEFAULT '',
      enrolment_id VARCHAR(40) DEFAULT '',
      student_name VARCHAR(200) DEFAULT '',
      taxable_rs NUMERIC(14,2) NOT NULL DEFAULT 0,
      gst_rs NUMERIC(14,2) NOT NULL DEFAULT 0,
      total_rs NUMERIC(14,2) NOT NULL DEFAULT 0,
      rzp_order_id VARCHAR(60) DEFAULT '',
      rzp_payment_id VARCHAR(60) DEFAULT '',
      manual_mode VARCHAR(20) DEFAULT '',
      utr VARCHAR(80) DEFAULT '',
      proof_sha256 VARCHAR(64) DEFAULT '',
      proof_bytes INT DEFAULT 0,
      status VARCHAR(30) NOT NULL DEFAULT 'CREATED',
      notes_json JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_v12137_payments_rzp_order ON samyak_v12137_payments (rzp_order_id) WHERE rzp_order_id <> '';
    CREATE TABLE IF NOT EXISTS samyak_v12137_payment_proofs (
      payment_key VARCHAR(80) PRIMARY KEY,
      data_url TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `).catch(e => console.warn('[v12137] DDL warn:', e && e.message));
  ddlDoneV12137 = true;
}

async function getPlatformConfigV12137(pool) {
  if (EPOCH_MEM_V12137.config) return EPOCH_MEM_V12137.config;
  const cfg = JSON.parse(JSON.stringify(DEFAULT_CONFIG_V12137));
  if (pool) {
    await ensureTablesV12137(pool);
    const r = await pool.query(`SELECT cfg_key, value_json FROM samyak_v12137_platform_config`).catch(() => ({ rows: [] }));
    for (const row of (r.rows || [])) {
      if (cfg[row.cfg_key] && row.value_json && typeof row.value_json === 'object') {
        cfg[row.cfg_key] = Object.assign({}, cfg[row.cfg_key], row.value_json);
      }
    }
  }
  EPOCH_MEM_V12137.config = cfg;
  return cfg;
}

function classifyDeviceClassV12137(ua) {
  return /Mobi|Android|iPhone|iPad|iPod|Windows Phone|Opera Mini/i.test(cleanStr(ua)) ? 'mobile' : 'desktop';
}

function isNonBrowserTrustedProbeV12137(req) {
  const h = req.headers || {};
  const cf = cleanStr(process.env.CF_ORIGIN_SECRET || '');
  const k = cleanStr(h['x-samyak-origin-key'] || '');
  const trusted = Boolean(cf && k && cf.length === k.length && (() => { try { return crypto.timingSafeEqual(Buffer.from(cf), Buffer.from(k)); } catch (_e) { return false; } })());
  return trusted && !h['sec-fetch-mode'] && !h['sec-fetch-site'];
}

function extractSessionTokenV12137(req) {
  const raw = cleanStr((req.headers && req.headers.cookie) || '');
  const m = /(?:^|;\s*)samyak_sid=([^;]+)/.exec(raw);
  if (m) { try { return decodeURIComponent(m[1]); } catch (_e) { return m[1]; } }
  return '';
}

const SKIP_PATH_RE_V12137 = /^\/api\/(auth\/(logout|google|otp|gate-session)|v73\/auth|v1138\/auth|v693\/razorpay\/webhook|v12137\/platform\/curfew-status|health|v854\/meta-webhook|v10777|wa-webhook|public)/i;

function isCurfewExemptV12137(viewer, cfg) {
  const c = cfg.curfew || {};
  const em = cleanLow(viewer && (viewer.realEmail || viewer.email));
  if (!em) return true;
  if ((c.exemptEmails || []).map(cleanLow).includes(em)) return true;
  if (viewer.isCmd || viewer.isRealAuthCmd || viewer.isSubAdmin || viewer.isRealAuthSubAdmin || viewer.isAdmin) return true;
  if (c.exemptPartners !== false && viewer.isPartner) return true;
  if (c.exemptMultiBranchLeaders !== false) {
    const brs = Array.isArray(viewer.allowedBranches) ? viewer.allowedBranches : [];
    const roles = Array.isArray(viewer.roles) ? viewer.roles : [];
    if (viewer.canViewAllBranches || brs.length >= 3 || roles.length >= 2 || viewer.isHr || viewer.isHrHead || em === 'rklodi95@gmail.com' || em === 'hr@samyakinfotech.com' || (Array.isArray(viewer.allowedTabs) && viewer.allowedTabs.includes('HR')) || viewer.isAccounts || viewer.isAudit || viewer.isFranchiseTeam) return true;
  }
  return false;
}

function isInCurfewWindowV12137(cfg, hour) {
  const c = cfg.curfew || {};
  const s = Number(c.startHourIst == null ? 21 : c.startHourIst);
  const e = Number(c.endHourIst == null ? 7 : c.endHourIst);
  const h = hour == null ? istHourNow() : hour;
  return s > e ? (h >= s || h < e) : (h >= s && h < e);
}

/**
 * v12.1.77: samyak_user_sessions.last_seen was only ever the sign-in time (column default), so "who is online"
 * read 0 for people working all day. Touch it at most once per 5 minutes per session per instance (fire-and-forget,
 * never blocks the request, never changes status).
 */
const LAST_SEEN_TOUCH_V12177 = new Map();
function touchSessionLastSeenV12177(pool, tokenHash) {
  if (!pool || !tokenHash || process.env.SAMYAK_V12177_LAST_SEEN === '0') return;
  const now = Date.now();
  const prev = LAST_SEEN_TOUCH_V12177.get(tokenHash) || 0;
  if (now - prev < 300000) return;
  if (LAST_SEEN_TOUCH_V12177.size > 5000) LAST_SEEN_TOUCH_V12177.clear();
  LAST_SEEN_TOUCH_V12177.set(tokenHash, now);
  pool.query(`UPDATE samyak_user_sessions SET last_seen = NOW() WHERE token_hash = $1 AND status = 'ACTIVE'`, [tokenHash]).catch(() => {});
}

/** Middleware: device session cap + night curfew (after v12133 cookie verification). */
function createSessionAndCurfewMiddlewareV12137(deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  return async function sessionAndCurfewV12137(req, res, next) {
    const p = cleanStr(req.path || '');
    if (!p.startsWith('/api/') || SKIP_PATH_RE_V12137.test(p)) return next();
    const email = cleanLow(req.samyakVerifiedEmail || '');
    if (!email || isNonBrowserTrustedProbeV12137(req)) return next();
    const pool = getPool();
    try {
      const cfg = await getPlatformConfigV12137(pool);
      const v700 = deps.samyakV700;
      const viewer = v700 && typeof v700.classifyViewerAccessV700 === 'function'
        ? v700.classifyViewerAccessV700(email, '', email)
        : { email, realEmail: email };

      // 1. Night curfew
      if (cfg.curfew && cfg.curfew.enabled && isInCurfewWindowV12137(cfg) && !isCurfewExemptV12137(viewer, cfg)) {
        return res.status(403).json({ ok: false, code: 'NIGHT_CURFEW', curfew: true, startHourIst: cfg.curfew.startHourIst, endHourIst: cfg.curfew.endHourIst, error: cfg.curfew.message });
      }

      // 2. Device session cap
      const dc = cfg.deviceCap || {};
      const token = extractSessionTokenV12137(req);
      if (dc.enabled && token && pool && !(dc.exemptEmails || []).map(cleanLow).includes(email)) {
        const th = sha256Hex(token);
        let status = EPOCH_MEM_V12137.sessionStatus.get(th);
        if (!status) {
          await ensureTablesV12137(pool);
          const r = await pool.query(`SELECT status, email FROM samyak_user_sessions WHERE token_hash = $1`, [th]).catch(() => ({ rows: [] }));
          if (r.rows && r.rows[0]) {
            status = r.rows[0].status;
          } else {
            const devClass = classifyDeviceClassV12137(req.headers['user-agent']);
            const ip = cleanStr((req.headers['x-forwarded-for'] || '').split(',')[0] || req.ip || '').slice(0, 80);
            await pool.query(
              `INSERT INTO samyak_user_sessions (token_hash, email, device_class, user_agent, ip) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (token_hash) DO NOTHING`,
              [th, email, devClass, cleanStr(req.headers['user-agent']).slice(0, 300), ip]
            ).catch(() => {});
            const maxN = Math.max(1, Number(devClass === 'mobile' ? dc.maxMobile : dc.maxDesktop) || 1);
            const replaced = await pool.query(
              `UPDATE samyak_user_sessions SET status = 'REPLACED', replaced_at = NOW(), replaced_by = $3
                WHERE token_hash IN (
                  SELECT token_hash FROM samyak_user_sessions
                   WHERE email = $1 AND device_class = $2 AND status = 'ACTIVE' AND token_hash <> $3
                   ORDER BY first_seen DESC OFFSET $4
                )
                RETURNING token_hash`,
              [email, devClass, th, maxN - 1]
            ).catch(() => ({ rows: [] }));
            for (const row of (replaced.rows || [])) {
              await pool.query(`INSERT INTO samyak_revoked_sessions_v12133 (token_hash, revoked_at) VALUES ($1, NOW()) ON CONFLICT (token_hash) DO NOTHING`, [row.token_hash]).catch(() => {});
            }
            if ((replaced.rows || []).length) {
              await truthLockV12136.bumpGlobalMutationEpochV12136(pool, 'GLOBAL', 'v12137_session_replaced', email).catch(() => {});
            }
            status = 'ACTIVE';
          }
          EPOCH_MEM_V12137.sessionStatus.set(th, status);
        }
        if (status === 'REPLACED') {
          res.setHeader('Set-Cookie', 'samyak_sid=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax');
          return res.status(401).json({ ok: false, authenticated: false, code: 'SESSION_REPLACED', error: 'You signed in on another device of the same type (1 PC + 1 Mobile allowed). This session was closed — please sign in again here if needed.' });
        }
        touchSessionLastSeenV12177(pool, th);
      }
    } catch (_e) {}
    return next();
  };
}

// ---------------------------------------------------------------------------
// Razorpay helpers (reuse v693 live config + REST caller)
// ---------------------------------------------------------------------------
const PARTNER_PURPOSES_V12137 = new Set(['PARTNER_ROYALTY', 'PARTNER_BOOKS', 'PARTNER_CERTIFICATES']);
function round2(n) { return Math.round(Number(n || 0) * 100) / 100; }
function computeBreakdownV12137(purpose, amountRs) {
  const base = round2(Math.max(0, Number(amountRs || 0)));
  if (PARTNER_PURPOSES_V12137.has(purpose)) {
    const gst = round2(base * 0.18);
    return { taxableRs: base, gstRs: gst, gstPct: 18, totalRs: round2(base + gst) };
  }
  return { taxableRs: base, gstRs: 0, gstPct: 0, totalRs: base };
}

function mountV12137PlatformRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const v700 = deps.samyakV700;
  const rzp = deps.samyakV693 || null;

  function viewerOf(req) {
    const real = cleanLow(req.samyakVerifiedEmail || '');
    if (!real) return null;
    const v = v700 && typeof v700.classifyViewerAccessV700 === 'function' ? v700.classifyViewerAccessV700(real, '', real) : { email: real };
    return Object.assign({}, v, { realEmail: real });
  }
  function isAdminViewer(v) {
    return Boolean(v && (ADMIN_EMAILS_V12137.has(cleanLow(v.realEmail)) || v.isCmd || v.isSubAdmin));
  }

  app.get('/api/v12137/platform/curfew-status', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const cfg = await getPlatformConfigV12137(getPool());
    const v = viewerOf(req);
    return res.json({ ok: true, inWindow: isInCurfewWindowV12137(cfg), enabled: Boolean(cfg.curfew.enabled), exempt: v ? isCurfewExemptV12137(v, cfg) : null, startHourIst: cfg.curfew.startHourIst, endHourIst: cfg.curfew.endHourIst, message: cfg.curfew.message, istHour: istHourNow() });
  });

  app.get('/api/v12137/platform/config', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = viewerOf(req);
    if (!isAdminViewer(v)) return res.status(403).json({ ok: false, error: 'Admin Hub controls are restricted to CMD & Admins.' });
    return res.json({ ok: true, version: VERSION_V12137_PF, config: await getPlatformConfigV12137(getPool()), canEditKanhaTest: cleanLow(v.realEmail) === CMD_EMAIL });
  });

  app.post('/api/v12137/platform/config', async (req, res) => {
    const v = viewerOf(req);
    if (!isAdminViewer(v)) return res.status(403).json({ ok: false, error: 'Admin Hub controls are restricted to CMD & Admins.' });
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'DB unavailable' });
    await ensureTablesV12137(pool);
    const b = req.body || {};
    const key = cleanStr(b.key);
    if (!['curfew', 'deviceCap', 'kanha'].includes(key)) return res.status(400).json({ ok: false, error: 'Unknown config key' });
    if (key === 'kanha' && cleanLow(v.realEmail) !== CMD_EMAIL) return res.status(403).json({ ok: false, error: 'Kanha test toggle is CMD-only.' });
    const val = b.value && typeof b.value === 'object' ? b.value : {};
    const safe = {};
    if (key === 'curfew') {
      if ('enabled' in val) safe.enabled = Boolean(val.enabled);
      if ('startHourIst' in val) safe.startHourIst = Math.max(0, Math.min(23, parseInt(val.startHourIst, 10) || 0));
      if ('endHourIst' in val) safe.endHourIst = Math.max(0, Math.min(23, parseInt(val.endHourIst, 10) || 0));
      if (Array.isArray(val.exemptEmails)) safe.exemptEmails = Array.from(new Set(val.exemptEmails.map(cleanLow).filter(e => /@/.test(e)).concat([CMD_EMAIL]))).slice(0, 200);
      if ('exemptPartners' in val) safe.exemptPartners = Boolean(val.exemptPartners);
      if ('exemptMultiBranchLeaders' in val) safe.exemptMultiBranchLeaders = Boolean(val.exemptMultiBranchLeaders);
    } else if (key === 'deviceCap') {
      if ('enabled' in val) safe.enabled = Boolean(val.enabled);
      if ('maxDesktop' in val) safe.maxDesktop = Math.max(1, Math.min(5, parseInt(val.maxDesktop, 10) || 1));
      if ('maxMobile' in val) safe.maxMobile = Math.max(1, Math.min(5, parseInt(val.maxMobile, 10) || 1));
      if (Array.isArray(val.exemptEmails)) safe.exemptEmails = val.exemptEmails.map(cleanLow).filter(e => /@/.test(e)).slice(0, 200);
    } else if (key === 'kanha') {
      safe.cmdTestToggle = Boolean(val.cmdTestToggle);
    }
    await pool.query(
      `INSERT INTO samyak_v12137_platform_config (cfg_key, value_json, updated_by, updated_at) VALUES ($1, $2::jsonb, $3, NOW())
       ON CONFLICT (cfg_key) DO UPDATE SET value_json = samyak_v12137_platform_config.value_json || EXCLUDED.value_json, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
      [key, JSON.stringify(safe), cleanLow(v.realEmail)]
    );
    await truthLockV12136.bumpGlobalMutationEpochV12136(pool, 'GLOBAL', `v12137_config_${key}`, cleanLow(v.realEmail)).catch(() => {});
    EPOCH_MEM_V12137.config = null;
    return res.json({ ok: true, config: await getPlatformConfigV12137(pool) });
  });

  app.get('/api/v12137/platform/sessions', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = viewerOf(req);
    if (!isAdminViewer(v)) return res.status(403).json({ ok: false, error: 'Restricted to CMD & Admins.' });
    const pool = getPool();
    await ensureTablesV12137(pool);
    const r = pool ? await pool.query(
      `SELECT LEFT(token_hash, 12) AS session_ref, email, device_class, status, first_seen, last_seen, replaced_at, LEFT(user_agent, 80) AS ua
         FROM samyak_user_sessions WHERE first_seen >= NOW() - INTERVAL '8 days'
        ORDER BY (status = 'ACTIVE') DESC, last_seen DESC LIMIT 400`
    ).catch(() => ({ rows: [] })) : { rows: [] };
    const active = (r.rows || []).filter(x => x.status === 'ACTIVE');
    return res.json({ ok: true, activeCount: active.length, desktopActive: active.filter(x => x.device_class === 'desktop').length, mobileActive: active.filter(x => x.device_class === 'mobile').length, sessions: r.rows || [] });
  });

  app.post('/api/v12137/platform/sessions/revoke', async (req, res) => {
    const v = viewerOf(req);
    if (!isAdminViewer(v)) return res.status(403).json({ ok: false, error: 'Restricted to CMD & Admins.' });
    const pool = getPool();
    const ref = cleanStr((req.body || {}).sessionRef).toLowerCase();
    if (!pool || !/^[a-f0-9]{12}$/.test(ref)) return res.status(400).json({ ok: false, error: 'sessionRef required' });
    const r = await pool.query(`UPDATE samyak_user_sessions SET status = 'REPLACED', replaced_at = NOW(), replaced_by = 'ADMIN_REVOKE' WHERE token_hash LIKE $1 || '%' AND status = 'ACTIVE' RETURNING token_hash`, [ref]).catch(() => ({ rows: [] }));
    for (const row of (r.rows || [])) {
      await pool.query(`INSERT INTO samyak_revoked_sessions_v12133 (token_hash, revoked_at) VALUES ($1, NOW()) ON CONFLICT (token_hash) DO NOTHING`, [row.token_hash]).catch(() => {});
    }
    await truthLockV12136.bumpGlobalMutationEpochV12136(pool, 'GLOBAL', 'v12137_admin_revoke', cleanLow(v.realEmail)).catch(() => {});
    return res.json({ ok: true, revoked: (r.rows || []).length });
  });

  // ---------------- Track 2: Bansuri progress & accountability ----------------
  app.get('/api/v12137/progress/me', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = viewerOf(req);
    if (!v) return res.status(401).json({ ok: false, error: 'Sign in required' });
    const pool = getPool();
    const em = cleanLow(v.realEmail);
    const role = cleanStr(v.role || 'Staff');
    const out = { ok: true, email: em, role, today: { total: 0, done: 0, pct: 0, pending: [] }, log7: [], log30Total: 0, peers: null, milestones: [], sacredGifts: [], karmaXp: 120, streakDays: 1, kudosReceived: 0 };
    let trophies = [];
    let streakDays = 1;
    let kudosReceived = 0;
    let karmaXp = 120;
    if (pool) {
      const todayYmd = truthLockV12136.getIstTodayYmdV12136();
      const [tToday, logRows, formRows, peerRows, sarathiRows] = await Promise.all([
        pool.query(
          `SELECT task_id, title, status, priority, due_date FROM samyak_v1213_tasks
            WHERE (LOWER(owner_email) = $1 OR $1 = ANY(COALESCE(co_owner_emails, '{}'::text[])))
              AND (due_date = $2 OR (UPPER(status) <> 'DONE' AND due_date < $2) OR (UPPER(status) = 'DONE' AND (completed_at AT TIME ZONE 'Asia/Kolkata')::date::text = $2))
            ORDER BY (UPPER(status) = 'DONE'), due_date LIMIT 200`, [em, todayYmd]
        ).catch(() => ({ rows: [] })),
        pool.query(
          `SELECT (completed_at AT TIME ZONE 'Asia/Kolkata')::date::text AS d, COUNT(*)::int AS n FROM samyak_v1213_tasks
            WHERE (LOWER(owner_email) = $1 OR $1 = ANY(COALESCE(co_owner_emails, '{}'::text[]))) AND UPPER(status) = 'DONE'
              AND completed_at >= NOW() - INTERVAL '30 days' GROUP BY 1 ORDER BY 1 DESC`, [em]
        ).catch(() => ({ rows: [] })),
        pool.query(
          `SELECT submitted_date AS d, COUNT(*)::int AS n FROM samyak_submitted_forms_v751
            WHERE LOWER(COALESCE(payload_json->>'submittedByEmail', '')) = $1 AND submitted_date >= (NOW() AT TIME ZONE 'Asia/Kolkata' - INTERVAL '30 days')::date::text
              AND COALESCE(UPPER(settlement_status), '') NOT LIKE '%VOID%' GROUP BY 1`, [em]
        ).catch(() => ({ rows: [] })),
        pool.query(
          `SELECT LOWER(owner_email) AS owner, ROUND(100.0 * COUNT(*) FILTER (WHERE UPPER(status) = 'DONE') / GREATEST(1, COUNT(*)))::int AS pct
             FROM samyak_v1213_tasks WHERE created_at >= NOW() - INTERVAL '7 days' AND COALESCE(owner_email, '') <> ''
            GROUP BY 1 HAVING COUNT(*) >= 2`
        ).catch(() => ({ rows: [] })),
        pool.query(
          `SELECT karma_xp, streak_days, trophies_json, kudos_received FROM samyak_kanha_sarathi_profile_v12135 WHERE email = $1 LIMIT 1`, [em]
        ).catch(() => ({ rows: [] }))
      ]);
      const prof = (sarathiRows && sarathiRows.rows && sarathiRows.rows[0]) || null;
      if (prof) {
        karmaXp = Number(prof.karma_xp || 120);
        streakDays = Number(prof.streak_days || 1);
        kudosReceived = Number(prof.kudos_received || 0);
        if (Array.isArray(prof.trophies_json)) trophies = prof.trophies_json;
      }
      const tasks = tToday.rows || [];
      const done = tasks.filter(t => cleanStr(t.status).toUpperCase() === 'DONE').length;
      out.today = {
        total: tasks.length,
        done,
        pct: tasks.length ? Math.round((done / tasks.length) * 100) : 0,
        pending: tasks.filter(t => cleanStr(t.status).toUpperCase() !== 'DONE').slice(0, 8).map(t => ({ id: t.task_id, title: t.title, priority: t.priority, due: t.due_date, overdue: cleanStr(t.due_date) < todayYmd })),
        perTaskContributionPct: tasks.length ? Math.round(1000 / tasks.length) / 10 : 0
      };
      const byDay = new Map();
      for (const r of (logRows.rows || [])) byDay.set(r.d, { date: r.d, tasksDone: Number(r.n || 0), formsSubmitted: 0 });
      for (const r of (formRows.rows || [])) { const x = byDay.get(r.d) || { date: r.d, tasksDone: 0, formsSubmitted: 0 }; x.formsSubmitted = Number(r.n || 0); byDay.set(r.d, x); }
      const days = Array.from(byDay.values()).sort((a, b) => b.date.localeCompare(a.date));
      out.log7 = days.filter(d => d.date >= truthLockV12136.toIstYmdV12136(new Date(Date.now() - 6 * 86400000)));
      out.log30Total = days.reduce((a, d) => a + d.tasksDone + d.formsSubmitted, 0);
      // Same-role peers only (no names, no financials)
      const sameRole = new Set();
      if (v700 && typeof v700.classifyViewerAccessV700 === 'function') {
        for (const r of (peerRows.rows || [])) {
          const pv = v700.classifyViewerAccessV700(r.owner, '', r.owner);
          if (cleanLow(pv.role) === cleanLow(role)) sameRole.add(r.owner);
        }
      }
      const peerPcts = (peerRows.rows || []).filter(r => sameRole.has(r.owner)).map(r => Number(r.pct || 0)).sort((a, b) => b - a);
      const mine = (peerRows.rows || []).find(r => r.owner === em);
      if (peerPcts.length >= 3 && mine) {
        const rank = peerPcts.indexOf(Number(mine.pct)) + 1;
        out.peers = { role, peerCount: peerPcts.length, yourRank: rank, percentile: Math.round(100 * (peerPcts.length - rank + 1) / peerPcts.length), medianPct: peerPcts[Math.floor(peerPcts.length / 2)] };
      } else {
        out.peers = { role, peerCount: peerPcts.length, note: 'Not enough same-role peers with tasks this week for a fair comparison.' };
      }
    }
    const pct = out.today.pct;
    const log7Total = out.log7.reduce((s, d) => s + Number(d.tasksDone || 0) + Number(d.formsSubmitted || 0), 0);
    const peerPctile = Number((out.peers && out.peers.percentile) || 0);
    out.karmaXp = karmaXp;
    out.streakDays = streakDays;
    out.kudosReceived = kudosReceived;
    out.sacredGifts = [
      {
        id: 'morpankh',
        name: 'Mor Pankh',
        emoji: '🦚',
        icon: '/assets/kanha/gifts/morpankh.png',
        earned: Boolean(trophies.includes('morpankh') || out.log30Total > 0 || pct >= 25),
        progressPct: Math.min(100, (trophies.includes('morpankh') || pct >= 25 || out.log30Total > 0) ? 100 : Math.round((pct / 25) * 100)),
        reason: 'Clean zero-drift audit / fast <15m lead follow-up & daily task momentum'
      },
      {
        id: 'makkhan',
        name: 'Makkhan Handi',
        emoji: '🏺',
        icon: '/assets/kanha/gifts/makkhan.png',
        earned: Boolean(trophies.includes('makkhan') || pct >= 50 || streakDays >= 5),
        progressPct: Math.min(100, (trophies.includes('makkhan') || pct >= 50 || streakDays >= 5) ? 100 : Math.round((pct / 50) * 100)),
        reason: 'Unlock >= 50% Radha Ji milestone or 5-day active streak'
      },
      {
        id: 'bansuri',
        name: 'Golden Bansuri',
        emoji: '🪈',
        icon: '/assets/kanha/gifts/bansuri.png',
        earned: Boolean(trophies.includes('bansuri') || (pct >= 100 && out.today.total > 0) || log7Total >= 10),
        progressPct: Math.min(100, (trophies.includes('bansuri') || (pct >= 100 && out.today.total > 0) || log7Total >= 10) ? 100 : pct),
        reason: '100% daily task completion or 10+ verified 7-day actions'
      },
      {
        id: 'kamal',
        name: 'Lotus / Crown',
        emoji: '🪷',
        icon: '/assets/kanha/gifts/kamal.png',
        earned: Boolean(trophies.includes('kamal') || trophies.includes('mala') || kudosReceived > 0 || peerPctile >= 75),
        progressPct: Math.min(100, (trophies.includes('kamal') || trophies.includes('mala') || kudosReceived > 0 || peerPctile >= 75) ? 100 : Math.max(20, peerPctile)),
        reason: 'Peer Kudos received or Top-25% weekly champion'
      }
    ];
    out.milestones = [
      { pct: 0, label: 'Morning Blessing', reached: true },
      { pct: 50, label: 'Radha Ji Return', reached: pct >= 50 },
      { pct: 80, label: 'Mor Pankh', reached: pct >= 80 },
      { pct: 100, label: 'Sacred Gift + Streak', reached: pct >= 100 && out.today.total > 0 }
    ];
    return res.json(out);
  });

  // ---------------- Track 3: Razorpay Standard Checkout + Other Mode ----------------
  async function rzpCfg(pool) {
    if (!rzp || typeof rzp.resolveActiveRazorpayConfigV693 !== 'function') return null;
    return rzp.resolveActiveRazorpayConfigV693(pool).catch(() => null);
  }
  function authorizePurpose(v, purpose, branch) {
    if (PARTNER_PURPOSES_V12137.has(purpose)) return Boolean(v.isPartner || v.isCmd || v.isAccounts || v.isFranchiseTeam);
    if (purpose === 'BRAND_FEE') {
      const canBo = v700 && typeof v700.canViewerUseBrandOwnedRazorpayV871 === 'function' ? v700.canViewerUseBrandOwnedRazorpayV871(v) : Boolean(v.isCmd || v.isSubAdmin);
      const boBranch = !branch || (v700 && typeof v700.isBrandOwnedBranchV871 === 'function' ? v700.isBrandOwnedBranchV871(branch) : true);
      return Boolean(canBo && boBranch);
    }
    return false;
  }

  app.get('/api/v12137/pay/config', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = viewerOf(req);
    if (!v) return res.status(401).json({ ok: false, error: 'Sign in required' });
    const cfg = await rzpCfg(getPool());
    return res.json({ ok: true, checkoutReady: Boolean(cfg && cfg.liveApiReady && cfg.keyId), keyId: cfg && cfg.liveApiReady ? cfg.keyId : '', isLiveKey: Boolean(cfg && cfg.isLiveKey), merchantName: (cfg && cfg.merchantName) || 'Samyak IT Solutions Pvt Ltd', otherModes: ['UPI', 'NEFT', 'IMPS', 'Cash', 'Cheque'], gstPctPartner: 18, digitalFeeReceiptGenerator: 'PAUSED' });
  });

  app.post('/api/v12137/pay/order', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = viewerOf(req);
    if (!v) return res.status(401).json({ ok: false, error: 'Sign in required' });
    const b = req.body || {};
    const purpose = cleanStr(b.purpose).toUpperCase();
    const branch = cleanStr(b.branch);
    if (!PARTNER_PURPOSES_V12137.has(purpose) && purpose !== 'BRAND_FEE') return res.status(400).json({ ok: false, error: 'Unknown payment purpose' });
    if (!authorizePurpose(v, purpose, branch)) return res.status(403).json({ ok: false, error: 'You are not allowed to collect this payment type here.' });
    const bd = computeBreakdownV12137(purpose, b.amountRs);
    if (bd.totalRs < 1 || bd.totalRs > 500000) return res.status(400).json({ ok: false, error: 'Amount must be between Rs.1 and Rs.5,00,000.' });
    const pool = getPool();
    await ensureTablesV12137(pool);
    const cfg = await rzpCfg(pool);
    if (!cfg || !cfg.liveApiReady || !rzp || typeof rzp.callRazorpayRestApiV693 !== 'function') return res.status(503).json({ ok: false, error: 'Razorpay is not configured. Please use Other Mode.' });
    const payKey = `PAY12137-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`;
    const order = await rzp.callRazorpayRestApiV693('POST', '/v1/orders', {
      amount: Math.round(bd.totalRs * 100), currency: 'INR', receipt: payKey.slice(0, 40),
      notes: { purpose, branch: branch.slice(0, 120), enrolmentId: cleanStr(b.enrolmentId).slice(0, 40), portalUser: cleanLow(v.realEmail), payKey }
    }, cfg.keyId, cfg.keySecret).catch(e => ({ error: e && e.message }));
    const orderId = cleanStr(order && (order.id || (order.body && order.body.id)));
    if (!orderId) return res.status(502).json({ ok: false, error: 'Could not create Razorpay order. Please retry or use Other Mode.' });
    await pool.query(
      `INSERT INTO samyak_v12137_payments (payment_key, channel, purpose, email, branch, enrolment_id, student_name, taxable_rs, gst_rs, total_rs, rzp_order_id, status, notes_json)
       VALUES ($1,'RAZORPAY',$2,$3,$4,$5,$6,$7,$8,$9,$10,'CREATED',$11::jsonb)`,
      [payKey, purpose, cleanLow(v.realEmail), branch, cleanStr(b.enrolmentId), cleanStr(b.studentName), bd.taxableRs, bd.gstRs, bd.totalRs, orderId, JSON.stringify({ ledgerKey: cleanStr(b.ledgerKey) })]
    );
    return res.json({ ok: true, paymentKey: payKey, orderId, keyId: cfg.keyId, amountPaise: Math.round(bd.totalRs * 100), currency: 'INR', breakdown: bd, merchantName: cfg.merchantName });
  });

  app.post('/api/v12137/pay/verify', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = viewerOf(req);
    if (!v) return res.status(401).json({ ok: false, error: 'Sign in required' });
    const b = req.body || {};
    const orderId = cleanStr(b.razorpay_order_id);
    const paymentId = cleanStr(b.razorpay_payment_id);
    const sig = cleanStr(b.razorpay_signature);
    if (!orderId || !paymentId || !/^[a-f0-9]{64}$/i.test(sig)) return res.status(400).json({ ok: false, error: 'Missing Razorpay payment fields' });
    const pool = getPool();
    const cfg = await rzpCfg(pool);
    if (!cfg || !cfg.keySecret) return res.status(503).json({ ok: false, error: 'Razorpay not configured' });
    const expected = crypto.createHmac('sha256', cfg.keySecret).update(`${orderId}|${paymentId}`).digest('hex');
    let valid = false;
    try { valid = crypto.timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(sig, 'hex')); } catch (_e) { valid = false; }
    if (!valid) return res.status(400).json({ ok: false, code: 'BAD_SIGNATURE', error: 'Payment signature verification failed.' });
    const upd = await pool.query(
      `UPDATE samyak_v12137_payments SET status = 'PAID', rzp_payment_id = $2, updated_at = NOW() WHERE rzp_order_id = $1 AND status <> 'PAID' RETURNING *`,
      [orderId, paymentId]
    ).catch(() => ({ rows: [] }));
    const row = (upd.rows && upd.rows[0]) || ((await pool.query(`SELECT * FROM samyak_v12137_payments WHERE rzp_order_id = $1`, [orderId]).catch(() => ({ rows: [] }))).rows || [])[0];
    if (!row) return res.status(404).json({ ok: false, error: 'Order not found' });
    if (upd.rows && upd.rows[0]) {
      if (row.purpose === 'PARTNER_ROYALTY' && row.notes_json && row.notes_json.ledgerKey) {
        await pool.query(`UPDATE partner_royalty_ledger_v12130 SET payment_status = 'PAID', paid_at = NOW(), payment_ref = $2, updated_by = $3, updated_at = NOW() WHERE ledger_key = $1`, [row.notes_json.ledgerKey, paymentId, cleanLow(v.realEmail)]).catch(() => {});
      }
      await truthLockV12136.bumpGlobalMutationEpochV12136(pool, 'FEES_DUES', 'v12137_razorpay_paid', cleanLow(v.realEmail)).catch(() => {});
    }
    return res.json({ ok: true, idempotent: !(upd.rows && upd.rows[0]), paymentKey: row.payment_key, purpose: row.purpose, totalRs: Number(row.total_rs), paymentId, nextStep: row.purpose === 'BRAND_FEE' ? 'SUBMIT_DUE_RECEIPT_FORM' : 'DONE' });
  });

  app.post('/api/v12137/pay/other-mode', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = viewerOf(req);
    if (!v) return res.status(401).json({ ok: false, error: 'Sign in required' });
    const b = req.body || {};
    const purpose = cleanStr(b.purpose).toUpperCase();
    const mode = cleanStr(b.mode);
    if (!PARTNER_PURPOSES_V12137.has(purpose) && purpose !== 'BRAND_FEE') return res.status(400).json({ ok: false, error: 'Unknown payment purpose' });
    if (!['UPI', 'NEFT', 'IMPS', 'Cash', 'Cheque'].includes(mode)) return res.status(400).json({ ok: false, error: 'Choose UPI / NEFT / IMPS / Cash / Cheque' });
    if (!authorizePurpose(v, purpose, cleanStr(b.branch))) return res.status(403).json({ ok: false, error: 'You are not allowed to record this payment type here.' });
    const utr = cleanStr(b.utr);
    if (mode !== 'Cash' && utr.length < 6) return res.status(400).json({ ok: false, error: 'UTR / Cheque / Reference number is required.' });
    const bytes = zeroHoldV12137.dataUrlBytesV12137(b.screenshotDataUrl);
    if (bytes < zeroHoldV12137.MIN_UPLOAD_BYTES_V12137) return res.status(400).json({ ok: false, code: 'UPLOAD_TOO_SMALL_V12137', error: 'A clear payment screenshot / slip (minimum 8 KB) is mandatory.' });
    const bd = computeBreakdownV12137(purpose, b.amountRs);
    if (bd.totalRs < 1) return res.status(400).json({ ok: false, error: 'Amount required' });
    const pool = getPool();
    await ensureTablesV12137(pool);
    const shaProof = sha256Hex(String(b.screenshotDataUrl));
    const payKey = `MAN12137-${sha256Hex(`${cleanLow(v.realEmail)}|${purpose}|${utr}|${bd.totalRs}`).slice(0, 20)}`;
    const ins = await pool.query(
      `INSERT INTO samyak_v12137_payments (payment_key, channel, purpose, email, branch, enrolment_id, student_name, taxable_rs, gst_rs, total_rs, manual_mode, utr, proof_sha256, proof_bytes, status)
       VALUES ($1,'OTHER_MODE',$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,'PENDING_ACCOUNTS_VERIFICATION')
       ON CONFLICT (payment_key) DO NOTHING RETURNING payment_key`,
      [payKey, purpose, cleanLow(v.realEmail), cleanStr(b.branch), cleanStr(b.enrolmentId), cleanStr(b.studentName), bd.taxableRs, bd.gstRs, bd.totalRs, mode, utr, shaProof, bytes]
    );
    if (ins.rows && ins.rows[0]) {
      await pool.query(`INSERT INTO samyak_v12137_payment_proofs (payment_key, data_url) VALUES ($1,$2) ON CONFLICT DO NOTHING`, [payKey, String(b.screenshotDataUrl)]).catch(() => {});
      await truthLockV12136.bumpGlobalMutationEpochV12136(pool, 'FEES_DUES', 'v12137_other_mode', cleanLow(v.realEmail)).catch(() => {});
    }
    return res.json({ ok: true, idempotent: !(ins.rows && ins.rows[0]), paymentKey: payKey, breakdown: bd, status: 'PENDING_ACCOUNTS_VERIFICATION' });
  });

  // ---------------- Track 6: SAMYAK STUDENT SHEET!Dash telemetry ----------------
  async function syncDashTelemetryV12137() {
    const pool = getPool();
    if (!pool || process.env.DISABLE_EXTERNAL_GAS_SYNC === '1') return { ok: false, skipped: 'NO_POOL' };
    if (!(await truthLockV12136.isActiveRevisionWorkerLeaderV12136(pool))) return { ok: false, skipped: 'FALLBACK_REVISION' };
    const lockClient = await pool.connect().catch(() => null);
    if (!lockClient) return { ok: false, skipped: 'NO_CONN' };
    try {
      const l = await lockClient.query(`SELECT pg_try_advisory_lock(12137501) AS ok`);
      if (!l.rows[0].ok) return { ok: false, skipped: 'LOCKED' };
      const q = await pool.query(`
        SELECT
          (SELECT COUNT(*)::int FROM admissions WHERE status = 'ACTIVE') AS active_students,
          (SELECT COALESCE(SUM(balance_due),0)::bigint FROM admissions WHERE status = 'ACTIVE') AS open_dues_rs,
          (SELECT COUNT(*)::int FROM admissions WHERE status = 'ACTIVE' AND balance_due > 0) AS students_with_dues,
          (SELECT COUNT(*)::int FROM admissions WHERE (created_at AT TIME ZONE 'Asia/Kolkata')::date = (NOW() AT TIME ZONE 'Asia/Kolkata')::date) AS admissions_today,
          (SELECT COALESCE(SUM(amount),0)::bigint FROM fee_receipts WHERE COALESCE(audit_status,'') <> 'REJECTED' AND submitted_date_ist = to_char(NOW() AT TIME ZONE 'Asia/Kolkata','YYYY-MM-DD')) AS collected_today_rs,
          (SELECT COUNT(*)::int FROM samyak_sheets_sync_outbox_v800 WHERE created_at >= NOW() - INTERVAL '30 days' AND UPPER(COALESCE(sync_status,'')) NOT IN ('SYNCED','DONE','COMPLETED','POSTED','VOID_DUPLICATE','VOID_DUPLICATE_RETRY','QUARANTINED_DUPLICATE','SKIPPED_SHEET_ECHO')) AS outbox_pending
      `);
      const k = q.rows[0] || {};
      const rows = [
        ['PORTAL PG SSOT TELEMETRY (auto)', 'v12.1.38'],
        ['Last Synced (IST)', truthLockV12136.getIstNowStampV12136()],
        ['Active Students (PG)', Number(k.active_students || 0)],
        ['Students With Dues', Number(k.students_with_dues || 0)],
        ['Open Dues Rs. (PG)', Number(k.open_dues_rs || 0)],
        ['Admissions Today', Number(k.admissions_today || 0)],
        ['Collected Today Rs.', Number(k.collected_today_rs || 0)],
        ['Sheet Outbox Pending (30d)', Number(k.outbox_pending || 0)]
      ];
      const directGoogleMail = require('./samyak_v12138_direct_google_mail_helper');
      const r = await directGoogleMail.writeStudentSheetDashTelemetryDirectV12138(rows).catch(e => ({ ok: false, error: e && e.message }));
      return { ok: Boolean(r && r.ok), rows, directSheets: r };
    } finally {
      await lockClient.query(`SELECT pg_advisory_unlock(12137501)`).catch(() => {});
      lockClient.release();
    }
  }

  app.post('/api/v12137/dash/telemetry-sync', async (req, res) => {
    const v = viewerOf(req);
    if (!isAdminViewer(v)) return res.status(403).json({ ok: false, error: 'Restricted to CMD & Admins.' });
    return res.json(await syncDashTelemetryV12137());
  });

  if (process.env.DISABLE_BG_WORKERS !== '1' && process.env.NODE_ENV !== 'test') {
    const t = setInterval(() => { syncDashTelemetryV12137().catch(() => {}); }, 15 * 60 * 1000);
    if (t && typeof t.unref === 'function') t.unref();
  }
}

module.exports = {
  VERSION_V12137_PF,
  DEFAULT_CONFIG_V12137,
  getPlatformConfigV12137,
  classifyDeviceClassV12137,
  isCurfewExemptV12137,
  isInCurfewWindowV12137,
  computeBreakdownV12137,
  createSessionAndCurfewMiddlewareV12137,
  mountV12137PlatformRoutes
};
