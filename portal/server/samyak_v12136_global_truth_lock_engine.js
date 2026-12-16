'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL — v12.1.36 GLOBAL TRUTH LOCK & ZERO-DISCREPANCY ENGINE
 * ============================================================================
 * Permanently eradicates all 6 structural causes of cross-module / cross-instance
 * data discrepancy across Cloud Run (`--min-instances=2`), PostgreSQL, and Sheets:
 *
 *   1. Shared PostgreSQL `samyak_global_mutation_epoch` (GLOBAL + 11 domain counters)
 *      with a Central In-Process Cache Registry (`registerEpochCacheV12136`) so ANY
 *      write on Instance A invalidates ALL RAM caches (`hotCacheStore`, `MEM_V12132`,
 *      `_parityCacheV12123`, `ROLE_BRIEF_CACHE_V12117`, `FAST_READ_CACHE_V1041`, etc.)
 *      on Instance B within <=100ms (`0s` practical cross-instance lag).
 *   2. Single `Asia/Kolkata` IST Date Helper (bans UTC `CURRENT_DATE` & `updated_at`
 *      financial cutoffs).
 *   3. Canonical Branch & Staff Normalizer (maps `Shakkarpur`->`Shakarpur`,
 *      `Kalka Ji`->`KalkaJi`, `-Khatipura`->`Khatipura`, `Muhana`->`Muhana Mandi`,
 *      `Ahemdabad`->`Ahmedabad`, `JP - Name` <-> email deterministically).
 *   4. Deterministic Idempotency Key Builder + Sheet-Echo Guard (blocks `SH1046-*`,
 *      `EXP-\d{2,5}`, `NEW-\d{2,5}`, `DUE-\d{2,5}`, `ADM-*` from ever re-entering
 *      `samyak_sheets_sync_outbox_v800` or double-counting on top of cash baselines).
 *   5. Audited Quarantine Log (`samyak_v12136_forensic_quarantine_log`) for provable
 *      duplicate retry twins (zero destructive `TRUNCATE`/`DELETE` on real rows).
 *   6. Live Parity & Epoch Telemetry (`GET /api/v12136/truth/status`).
 * ============================================================================
 */

const crypto = require('crypto');

const VERSION_V12136 = 'v12.1.36-GLOBAL-TRUTH-LOCK';
const IST_OFFSET_MS = 19800000; // +05:30
const IST_CURRENT_DATE_SQL = "(NOW() AT TIME ZONE 'Asia/Kolkata')::date";

const EPOCH_DOMAINS_V12136 = Object.freeze([
  'GLOBAL',
  'ACTIVE_REVISION_SEQ',
  'ADMISSIONS',
  'FEES_DUES',
  'EXPENSES_CASH',
  'CUSTODIANS',
  'FRANCHISE_LEADS',
  'PARTNERS',
  'MM_PROPERTIES',
  'HIRING',
  'FORMS_OUTBOX',
  'CERTIFICATES',
  'APPROVALS'
]);

const VOID_OR_QUARANTINE_STATUS_SET = new Set([
  'VOID',
  'VOIDED',
  'VOID_DUPLICATE',
  'VOID_DUPLICATE_RETRY',
  'QUARANTINED_DUPLICATE',
  'DUPLICATE',
  'CANCELLED',
  'CANCELED',
  'DELETED',
  'REJECTED',
  'TEST_PROBE'
]);

// Canonical branch alias map -> single authoritative spelling across ALL queries & dashboards
const CANONICAL_BRANCH_ALIASES_V12136 = new Map([
  ['dl - delhi - kalkaji', 'DL - Delhi - KalkaJi'],
  ['dl - delhi - kalka ji', 'DL - Delhi - KalkaJi'],
  ['delhi - kalkaji', 'DL - Delhi - KalkaJi'],
  ['kalkaji', 'DL - Delhi - KalkaJi'],
  ['dl - delhi - shakkarpur', 'DL - Delhi - Shakarpur'],
  ['dl - delhi - shakarpur', 'DL - Delhi - Shakarpur'],
  ['dl - delhi - laxmi nagar', 'DL - Delhi - Shakarpur'],
  ['rj - jaipur -khatipura', 'RJ - Jaipur - Khatipura'],
  ['rj - jaipur - khatipura', 'RJ - Jaipur - Khatipura'],
  ['rj - jaipur - muhana', 'RJ - Jaipur - Muhana Mandi'],
  ['rj - jaipur - muhana mandi', 'RJ - Jaipur - Muhana Mandi'],
  ['gj - ahemdabad - maninagar', 'GJ - Ahmedabad - Maninagar'],
  ['gj - ahmedabad - maninagar', 'GJ - Ahmedabad - Maninagar'],
  ['gj - ahemdabad - south bopal', 'GJ - Ahmedabad - South Bopal'],
  ['gj - ahmedabad - south bopal', 'GJ - Ahmedabad - South Bopal'],
  ['rj - jaipur - vidyadhar nagar', 'RJ - Jaipur - Vidhyadhar Nagar'],
  ['rj - jaipur - vidhyadhar nagar', 'RJ - Jaipur - Vidhyadhar Nagar'],
  ['rj - jaipur - banipark', 'RJ - Jaipur - Bani Park'],
  ['rj - jaipur - bani park', 'RJ - Jaipur - Bani Park'],
  ['rj - jaipur - corporate office', 'RJ - Jaipur - Corporate Office'],
  ['co', 'RJ - Jaipur - Corporate Office'],
  ['head office', 'RJ - Jaipur - Corporate Office']
]);

// Canonical staff email <-> display alias normalization
const CANONICAL_STAFF_EMAIL_MAP_V12136 = new Map([
  ['mmittal2000@gmail.com', 'Manish Mittal (CMD)'],
  ['slsharma365@gmail.com', 'Shankar Sharma'],
  ['khanmdzahid@gmail.com', 'Md. Zahid Khan'],
  ['rklodi95@gmail.com', 'Rakesh Lodi'],
  ['ankit@samyakinfotech.com', 'Ankit'],
  ['anand@samyakinfotech.com', 'Anand'],
  ['rathoredev136@gmail.com', 'JP - Dev Rathore'],
  ['kanishkakanwar1122@gmail.com', 'JP - Komal Rathore'],
  ['speedwapen@gmail.com', 'JP - Gautam Jain'],
  ['karansin6563@gmail.com', 'JP - Karan Singh'],
  ['shilpagoyal511@gmail.com', 'JP - Shilpa Goyal'],
  ['ggoyal75top@gmail.com', 'Girish Goyal'],
  ['monikasain223@gmail.com', 'Monika Sain']
]);

// In-process epoch state & registered cache invalidators
const STATE_V12136 = {
  ddlDone: false,
  localGlobalEpoch: 1,
  localDomainEpochs: new Map(),
  lastPgCheckMs: 0,
  inFlightSyncPromise: null,
  registeredCaches: new Map(), // name -> { clearFn, domains: Set<string>|null }
  telemetry: {
    bumps: 0,
    crossInstanceFlushes: 0,
    lastBumpAtIst: null,
    lastBumpDomain: null,
    lastBumpEvent: null,
    lastCrossInstanceFlushAtIst: null,
    idempotencyBlocked: 0,
    echoGuardBlocked: 0
  }
};

function cleanStr(v) {
  return String(v == null ? '' : v).trim();
}
function cleanLow(v) {
  return cleanStr(v).toLowerCase();
}

// ============================================================================
// 1. SINGLE `Asia/Kolkata` IST DATE HELPER (ZERO UTC DRIFT)
// ============================================================================
function getIstDateObjV12136(input) {
  const ms = input instanceof Date ? input.getTime() : (input ? new Date(input).getTime() : Date.now());
  return new Date((Number.isFinite(ms) ? ms : Date.now()) + IST_OFFSET_MS);
}

function getIstTodayYmdV12136(nowMs) {
  return new Date((Number.isFinite(nowMs) ? nowMs : Date.now()) + IST_OFFSET_MS).toISOString().slice(0, 10);
}

function toIstYmdV12136(input, fallbackYmd) {
  const s = cleanStr(input);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  if (/^\d{4}-\d{2}-\d{2}T/.test(s)) {
    const d = new Date(s);
    if (!Number.isNaN(d.getTime())) return new Date(d.getTime() + IST_OFFSET_MS).toISOString().slice(0, 10);
  }
  const mDmy = s.match(/^(\d{1,2})[\/\-]([A-Za-z]{3})[\/\-](\d{2,4})/);
  if (mDmy) {
    const mons = { jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06', jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12' };
    const mo = mons[mDmy[2].toLowerCase()];
    const yr = mDmy[3].length === 2 ? '20' + mDmy[3] : mDmy[3];
    if (mo) return `${yr}-${mo}-${mDmy[1].padStart(2, '0')}`;
  }
  if (input instanceof Date && !Number.isNaN(input.getTime())) {
    return new Date(input.getTime() + IST_OFFSET_MS).toISOString().slice(0, 10);
  }
  return fallbackYmd || getIstTodayYmdV12136();
}

function getIstNowStampV12136() {
  const d = getIstDateObjV12136();
  const y = d.getUTCFullYear();
  const mo = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dy = String(d.getUTCDate()).padStart(2, '0');
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  const ss = String(d.getUTCSeconds()).padStart(2, '0');
  return `${y}-${mo}-${dy} ${hh}:${mm}:${ss} IST`;
}

function getIstMonthWindowV12136(refDate) {
  const todayYmd = toIstYmdV12136(refDate || new Date());
  const monthPrefix = todayYmd.slice(0, 7);
  return {
    todayYmd,
    monthPrefix,
    monthStartYmd: `${monthPrefix}-01`,
    monthStartIsoIst: `${monthPrefix}-01T00:00:00+05:30`,
    todayEndIsoIst: `${todayYmd}T23:59:59+05:30`
  };
}

// ============================================================================
// 2. CANONICAL BRANCH & STAFF NORMALIZER
// ============================================================================
function normalizeCanonicalBranchV12136(raw) {
  const cleaned = cleanStr(raw)
    .replace(/\s*-\s*/g, ' - ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';
  const low = cleaned.toLowerCase();
  if (CANONICAL_BRANCH_ALIASES_V12136.has(low)) {
    return CANONICAL_BRANCH_ALIASES_V12136.get(low);
  }
  // Fix common typos anywhere in string
  let fixed = cleaned
    .replace(/\bShakkarpur\b/gi, 'Shakarpur')
    .replace(/\bAhemdabad\b/gi, 'Ahmedabad')
    .replace(/\bKalka\s+Ji\b/gi, 'KalkaJi')
    .replace(/\bVidyadhar\s+Nagar\b/gi, 'Vidhyadhar Nagar');
  const fixedLow = fixed.toLowerCase();
  if (CANONICAL_BRANCH_ALIASES_V12136.has(fixedLow)) {
    return CANONICAL_BRANCH_ALIASES_V12136.get(fixedLow);
  }
  return fixed;
}

function normalizeCanonicalBranchKeyV12136(raw) {
  return normalizeCanonicalBranchV12136(raw)
    .toLowerCase()
    .replace(/\s*-\s*/g, '-')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function normalizeCanonicalStaffV12136(raw) {
  const s = cleanStr(raw).replace(/\s+/g, ' ');
  if (!s) return '';
  const low = s.toLowerCase();
  if (CANONICAL_STAFF_EMAIL_MAP_V12136.has(low)) {
    return CANONICAL_STAFF_EMAIL_MAP_V12136.get(low);
  }
  return s;
}

// ============================================================================
// 3. SHEET-ECHO GUARD, VOID FILTER & DETERMINISTIC IDEMPOTENCY KEY
// ============================================================================
function isSheetImportedEchoIdV12136(formId) {
  const fid = cleanStr(formId);
  if (!fid) return false;
  return /^(SH1046-|EXP-[0-9]{2,5}$|EXP-2026-[0-9]+$|NEW-[0-9]{2,5}$|DUE-[0-9]{2,5}$|FEE-[0-9]{8}-|ADM-[0-9]{4}-[0-9]+$)/i.test(fid);
}

function isActiveNonVoidStatusV12136(status) {
  const u = cleanStr(status).toUpperCase();
  if (!u) return true;
  if (VOID_OR_QUARANTINE_STATUS_SET.has(u)) return false;
  if (u.includes('VOID') || u.includes('QUARANTIN') || u.includes('CANCEL')) return false;
  return true;
}

function buildDeterministicIdempotencyKeyV12136(opts = {}) {
  const formType = cleanStr(opts.formType || 'FORM').toUpperCase();
  const branchKey = normalizeCanonicalBranchKeyV12136(opts.branch || '');
  const enrolId = cleanStr(opts.enrolmentId || opts.enrolId || '').toUpperCase();
  const amount = Math.round(Number(opts.amountRs ?? opts.amount ?? 0) * 100);
  const mode = cleanStr(opts.mode || opts.paymentMode || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const ymd = toIstYmdV12136(opts.submittedDate || opts.date || new Date());
  const bucketMin = Math.max(1, Number(opts.bucketMin || 15));
  const timeBucket = opts.skipTimeBucket ? 'DAY' : String(Math.floor(Date.now() / (bucketMin * 60000)));
  const extra = cleanStr(opts.extra || '').toLowerCase().slice(0, 60);
  const raw = `${formType}|${branchKey}|${enrolId}|${amount}|${mode}|${ymd}|${timeBucket}|${extra}`;
  return `IDEMP12136:${crypto.createHash('sha256').update(raw).digest('hex').slice(0, 32)}`;
}

function inferDomainFromPathV12136(pathname) {
  const p = cleanLow(pathname);
  if (/cash|hisab|custodian|expense|settlement|exp/.test(p)) return 'EXPENSES_CASH';
  if (/student|admission|fee|due|receipt|parity/.test(p)) return 'FEES_DUES';
  if (/franchise|meritto|b2b/.test(p)) return 'FRANCHISE_LEADS';
  if (/partner|royalty|waiver/.test(p)) return 'PARTNERS';
  if (/\/mm\/|personal|propert/.test(p)) return 'MM_PROPERTIES';
  if (/hiring|recruit|interview/.test(p)) return 'HIRING';
  if (/cert|ccf/.test(p)) return 'CERTIFICATES';
  if (/form|outbox|submit/.test(p)) return 'FORMS_OUTBOX';
  if (/approv|payment-request/.test(p)) return 'APPROVALS';
  return 'GLOBAL';
}

// ============================================================================
// 4. CENTRAL CACHE REGISTRY + SHARED PG `samyak_global_mutation_epoch`
// ============================================================================
function registerEpochCacheV12136(name, clearFn, domains = null) {
  const key = cleanStr(name);
  if (!key || typeof clearFn !== 'function') return;
  const domSet = Array.isArray(domains) && domains.length > 0
    ? new Set(domains.map(d => cleanStr(d).toUpperCase()))
    : null;
  STATE_V12136.registeredCaches.set(key, { clearFn, domains: domSet });
}

function flushRegisteredCachesLocalV12136(domain = 'GLOBAL', reason = '') {
  const dom = cleanStr(domain || 'GLOBAL').toUpperCase();
  let flushed = 0;
  for (const [name, entry] of STATE_V12136.registeredCaches.entries()) {
    if (dom === 'GLOBAL' || !entry.domains || entry.domains.has(dom) || entry.domains.has('GLOBAL')) {
      try {
        entry.clearFn(reason || dom);
        flushed++;
      } catch (_eClr) {}
    }
  }
  return flushed;
}

async function ensureGlobalEpochTablesV12136(pool) {
  if (STATE_V12136.ddlDone || !pool || typeof pool.query !== 'function') return { ok: true };
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS samyak_global_mutation_epoch (
        domain VARCHAR(48) PRIMARY KEY,
        epoch BIGINT NOT NULL DEFAULT 1,
        last_event TEXT DEFAULT '',
        updated_by VARCHAR(160) DEFAULT '',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS samyak_v12136_forensic_quarantine_log (
        quarantine_id VARCHAR(96) PRIMARY KEY,
        table_name VARCHAR(96) NOT NULL,
        record_id VARCHAR(128) NOT NULL,
        canonical_kept_id VARCHAR(128) DEFAULT '',
        reason TEXT NOT NULL,
        amount_rs NUMERIC(12,2) DEFAULT 0,
        branch VARCHAR(160) DEFAULT '',
        original_row_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        quarantined_by VARCHAR(160) NOT NULL DEFAULT 'v12.1.36-forensic-lock',
        quarantined_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_v12136_quarantine_tbl_rec
        ON samyak_v12136_forensic_quarantine_log (table_name, record_id);
      ALTER TABLE IF EXISTS samyak_submitted_forms_v751
        ADD COLUMN IF NOT EXISTS idempotency_key VARCHAR(96) DEFAULT '';
      CREATE INDEX IF NOT EXISTS idx_v12136_v751_idempotency_key
        ON samyak_submitted_forms_v751 (idempotency_key)
        WHERE COALESCE(idempotency_key, '') <> '';
      ALTER TABLE IF EXISTS fee_receipts
        ADD COLUMN IF NOT EXISTS idempotency_key VARCHAR(96) DEFAULT '';
      CREATE INDEX IF NOT EXISTS idx_v12136_fee_receipts_idempotency
        ON fee_receipts (idempotency_key)
        WHERE COALESCE(idempotency_key, '') <> '';
    `);
    for (const dom of EPOCH_DOMAINS_V12136) {
      await pool.query(
        `INSERT INTO samyak_global_mutation_epoch (domain, epoch, last_event, updated_by, updated_at)
         VALUES ($1, 1, 'boot_seed_v12136', 'system', NOW())
         ON CONFLICT (domain) DO NOTHING`,
        [dom]
      ).catch(() => {});
    }
    const myRevSeq = parseCloudRunRevisionSeqV12136();
    // v12.1.42: in the default traffic lease mode a booting revision must NOT claim ACTIVE_REVISION_SEQ — a
    // --no-traffic preview would otherwise take every background worker at boot. The lease is claimed by the first
    // live-traffic worker tick (isActiveRevisionWorkerLeaderV12136). Legacy mode keeps the old boot claim.
    const bootClaimV12142 = cleanStr(process.env.SAMYAK_WORKER_LEASE_MODE || 'traffic').toLowerCase() === 'legacy';
    if (myRevSeq > 0 && bootClaimV12142) {
      await pool.query(
        `INSERT INTO samyak_global_mutation_epoch (domain, epoch, last_event, updated_by, updated_at)
         VALUES ('ACTIVE_REVISION_SEQ', $1, $2, 'cloudrun-boot', NOW())
         ON CONFLICT (domain) DO UPDATE
           SET epoch = GREATEST(samyak_global_mutation_epoch.epoch, EXCLUDED.epoch),
               last_event = CASE WHEN EXCLUDED.epoch >= samyak_global_mutation_epoch.epoch THEN EXCLUDED.last_event ELSE samyak_global_mutation_epoch.last_event END,
               updated_at = CASE WHEN EXCLUDED.epoch >= samyak_global_mutation_epoch.epoch THEN NOW() ELSE samyak_global_mutation_epoch.updated_at END`,
        [myRevSeq, cleanStr(process.env.K_REVISION || `rev-${myRevSeq}`)]
      ).catch(() => {});
    }
    const r = await pool.query(`SELECT domain, epoch FROM samyak_global_mutation_epoch`);
    for (const row of (r.rows || [])) {
      const ep = Number(row.epoch || 1);
      STATE_V12136.localDomainEpochs.set(row.domain, ep);
      if (row.domain === 'GLOBAL' && ep > STATE_V12136.localGlobalEpoch) {
        STATE_V12136.localGlobalEpoch = ep;
      }
    }
    STATE_V12136.ddlDone = true;
  } catch (err) {
    console.warn('[v12136] ensureGlobalEpochTables warn:', err && err.message);
  }
  return { ok: true, localGlobalEpoch: STATE_V12136.localGlobalEpoch };
}

async function bumpGlobalMutationEpochV12136(pool, domain = 'GLOBAL', eventName = 'WRITE', actorEmail = 'system') {
  const dom = EPOCH_DOMAINS_V12136.includes(cleanStr(domain).toUpperCase())
    ? cleanStr(domain).toUpperCase()
    : 'GLOBAL';
  const ev = cleanStr(eventName || 'WRITE').slice(0, 180);
  const act = cleanLow(actorEmail || 'system').slice(0, 150);

  // Immediately clear local in-process caches before PG roundtrip
  flushRegisteredCachesLocalV12136(dom, ev);
  STATE_V12136.localGlobalEpoch = Math.max(STATE_V12136.localGlobalEpoch + 1, 1);
  STATE_V12136.telemetry.bumps++;
  STATE_V12136.telemetry.lastBumpAtIst = getIstNowStampV12136();
  STATE_V12136.telemetry.lastBumpDomain = dom;
  STATE_V12136.telemetry.lastBumpEvent = ev;

  if (!pool || typeof pool.query !== 'function') return STATE_V12136.localGlobalEpoch;
  try {
    await ensureGlobalEpochTablesV12136(pool);
    const targets = dom === 'GLOBAL' ? ['GLOBAL'] : ['GLOBAL', dom];
    const r = await pool.query(
      `INSERT INTO samyak_global_mutation_epoch (domain, epoch, last_event, updated_by, updated_at)
       SELECT d, 2, $2, $3, NOW() FROM unnest($1::varchar[]) AS d
       ON CONFLICT (domain) DO UPDATE
         SET epoch = samyak_global_mutation_epoch.epoch + 1,
             last_event = EXCLUDED.last_event,
             updated_by = EXCLUDED.updated_by,
             updated_at = NOW()
       RETURNING domain, epoch`,
      [targets, ev, act]
    );
    for (const row of (r.rows || [])) {
      const ep = Number(row.epoch || 1);
      STATE_V12136.localDomainEpochs.set(row.domain, ep);
      if (row.domain === 'GLOBAL') STATE_V12136.localGlobalEpoch = ep;
    }
    // Keep legacy epoch tables synchronized so v12.1.27 & v12.1.32 readers see the bump immediately
    if (dom === 'EXPENSES_CASH' || dom === 'CUSTODIANS' || dom === 'FEES_DUES' || dom === 'GLOBAL') {
      await pool.query(
        `UPDATE samyak_v12132_cash_ledger_epoch
            SET cash_ledger_epoch = cash_ledger_epoch + 1, last_event = $1, updated_by = $2, updated_at = NOW()
          WHERE singleton_id = 1`,
        [ev, act]
      ).catch(() => {});
    }
    await pool.query(
      `UPDATE samyak_v12127_cache_sync_epoch
          SET last_mutation_epoch = GREATEST(last_mutation_epoch + 1, (EXTRACT(EPOCH FROM NOW()) * 1000)::BIGINT),
              updated_by = $1, reason = $2, updated_at = NOW()
        WHERE singleton_id = 1`,
      [act, ev]
    ).catch(() => {});
  } catch (_eBump) {}
  return STATE_V12136.localGlobalEpoch;
}

/**
 * Validates this Cloud Run instance's local epoch against PG `samyak_global_mutation_epoch`.
 * If another instance (`--min-instances=2`) wrote newer data, flushes ALL registered
 * in-process RAM caches synchronously before the GET handler runs (`0s` cross-instance lag).
 */
async function syncGlobalMutationEpochV12136(pool, opts = {}) {
  if (!pool || typeof pool.query !== 'function') return { changed: false, epoch: STATE_V12136.localGlobalEpoch };
  const minIntervalMs = Number.isFinite(opts.minIntervalMs) ? opts.minIntervalMs : 100;
  const force = Boolean(opts.force);
  const now = Date.now();
  if (!force && (now - STATE_V12136.lastPgCheckMs) < minIntervalMs) {
    return { changed: false, epoch: STATE_V12136.localGlobalEpoch };
  }
  if (STATE_V12136.inFlightSyncPromise) return STATE_V12136.inFlightSyncPromise;

  STATE_V12136.lastPgCheckMs = now;
  STATE_V12136.inFlightSyncPromise = (async () => {
    try {
      if (!STATE_V12136.ddlDone) await ensureGlobalEpochTablesV12136(pool);
      const r = await pool.query(`SELECT epoch, last_event FROM samyak_global_mutation_epoch WHERE domain = 'GLOBAL' LIMIT 1`);
      const pgEpoch = Number((r.rows && r.rows[0] && r.rows[0].epoch) || 0);
      if (pgEpoch > STATE_V12136.localGlobalEpoch) {
        const prev = STATE_V12136.localGlobalEpoch;
        STATE_V12136.localGlobalEpoch = pgEpoch;
        const flushed = flushRegisteredCachesLocalV12136('GLOBAL', `cross_instance_epoch_${prev}_to_${pgEpoch}`);
        STATE_V12136.telemetry.crossInstanceFlushes++;
        STATE_V12136.telemetry.lastCrossInstanceFlushAtIst = getIstNowStampV12136();
        return { changed: true, prevEpoch: prev, epoch: pgEpoch, flushedCaches: flushed };
      }
      return { changed: false, epoch: pgEpoch || STATE_V12136.localGlobalEpoch };
    } catch (_eSync) {
      return { changed: false, epoch: STATE_V12136.localGlobalEpoch };
    } finally {
      STATE_V12136.inFlightSyncPromise = null;
    }
  })();
  return STATE_V12136.inFlightSyncPromise;
}

function parseCloudRunRevisionSeqV12136(revName) {
  const raw = cleanStr(revName || process.env.K_REVISION || '');
  if (!raw) return 0;
  const m = /-(\d{4,6})-[a-z0-9]+$/i.exec(raw) || /-(\d{4,6})$/i.exec(raw);
  return m ? (parseInt(m[1], 10) || 0) : 0;
}

// v12.1.42: live-traffic marker for worker-lease leadership. A request counts as LIVE when it does not arrive via a
// Cloud Run revision tag URL (`<tag>---<service>...run.app`, used by --no-traffic previews / warm-ups) and not via a
// local probe host. Preview revisions therefore never take the worker lease before the traffic cutover.
const LIVE_TRAFFIC_V12142 = { lastLiveMs: 0, lastTagMs: 0 };
const WORKER_LEASE_STALE_SEC_V12142 = Math.max(60, Number(process.env.SAMYAK_WORKER_LEASE_STALE_SEC || 600) || 600);
const LIVE_TRAFFIC_WINDOW_MS_V12142 = 15 * 60 * 1000;

function noteRequestTrafficV12142(req) {
  try {
    const host = cleanStr((req && req.headers && (req.headers['x-forwarded-host'] || req.headers.host)) || '').toLowerCase();
    if (!host) return;
    if (host.includes('---')) { LIVE_TRAFFIC_V12142.lastTagMs = Date.now(); return; }
    if (/^(localhost|127\.0\.0\.1|\[?::1\]?|0\.0\.0\.0|169\.254\.|10\.|192\.168\.)/.test(host)) return;
    LIVE_TRAFFIC_V12142.lastLiveMs = Date.now();
  } catch (_e) {}
}

function hasRecentLiveTrafficV12142() {
  return LIVE_TRAFFIC_V12142.lastLiveMs > 0 && (Date.now() - LIVE_TRAFFIC_V12142.lastLiveMs) <= LIVE_TRAFFIC_WINDOW_MS_V12142;
}

/**
 * Ensures ONLY containers of the live (traffic-serving) Cloud Run revision run background outbox/sheet sync
 * workers — warm `v1057-fallback` revisions stay ready for <10s HTTP rollback WITHOUT fighting live PG/Sheets
 * with stale code, and v12.1.42: `--no-traffic` preview revisions can no longer hijack the lease.
 *
 * SAMYAK_WORKER_LEASE_MODE:
 *   traffic (default) — claim/refresh the lease only after serving live traffic (the holder stays leader through
 *                       quiet hours without refreshing); a higher live revision wins, and a
 *                       lower live revision may take over once the holder's heartbeat is older than
 *                       SAMYAK_WORKER_LEASE_STALE_SEC (default 600 s) — so traffic rollbacks regain workers.
 *   legacy            — pre-v12.1.42 behaviour (newest deployed revision always wins via GREATEST).
 *   force             — this revision always claims the lease (manual break-glass).
 */
async function isActiveRevisionWorkerLeaderV12136(pool) {
  const myRevSeq = parseCloudRunRevisionSeqV12136();
  if (myRevSeq <= 0) return true; // Local dev / non-Cloud-Run
  if (!pool || typeof pool.query !== 'function') return true;
  const mode = cleanStr(process.env.SAMYAK_WORKER_LEASE_MODE || 'traffic').toLowerCase();
  const revLabel = cleanStr(process.env.K_REVISION || `rev-${myRevSeq}`);
  try {
    await ensureGlobalEpochTablesV12136(pool);
    if (mode === 'legacy') {
      const r = await pool.query(
        `INSERT INTO samyak_global_mutation_epoch (domain, epoch, last_event, updated_by, updated_at)
         VALUES ('ACTIVE_REVISION_SEQ', $1, $2, 'worker-lease', NOW())
         ON CONFLICT (domain) DO UPDATE
           SET epoch = GREATEST(samyak_global_mutation_epoch.epoch, EXCLUDED.epoch),
               last_event = CASE WHEN EXCLUDED.epoch >= samyak_global_mutation_epoch.epoch THEN EXCLUDED.last_event ELSE samyak_global_mutation_epoch.last_event END,
               updated_at = CASE WHEN EXCLUDED.epoch >= samyak_global_mutation_epoch.epoch THEN NOW() ELSE samyak_global_mutation_epoch.updated_at END
         RETURNING epoch`,
        [myRevSeq, revLabel]
      );
      const activeSeq = Number((r.rows && r.rows[0] && r.rows[0].epoch) || myRevSeq);
      STATE_V12136.localDomainEpochs.set('ACTIVE_REVISION_SEQ', activeSeq);
      return myRevSeq >= activeSeq;
    }

    const canClaim = mode === 'force' || hasRecentLiveTrafficV12142();
    if (canClaim) {
      await pool.query(
        `INSERT INTO samyak_global_mutation_epoch (domain, epoch, last_event, updated_by, updated_at)
         VALUES ('ACTIVE_REVISION_SEQ', $1, $2, 'worker-lease-v12142', NOW())
         ON CONFLICT (domain) DO UPDATE
           SET epoch = EXCLUDED.epoch, last_event = EXCLUDED.last_event, updated_by = EXCLUDED.updated_by, updated_at = NOW()
         WHERE $3::boolean
            OR EXCLUDED.epoch >= samyak_global_mutation_epoch.epoch
            OR samyak_global_mutation_epoch.updated_at < NOW() - ($4::int * INTERVAL '1 second')`,
        [myRevSeq, revLabel, mode === 'force', WORKER_LEASE_STALE_SEC_V12142]
      );
    }
    const cur = await pool.query(`SELECT epoch FROM samyak_global_mutation_epoch WHERE domain = 'ACTIVE_REVISION_SEQ' LIMIT 1`);
    const activeSeq = Number((cur.rows && cur.rows[0] && cur.rows[0].epoch) || 0);
    STATE_V12136.localDomainEpochs.set('ACTIVE_REVISION_SEQ', activeSeq);
    // The lease holder keeps leading even without traffic (Night Curfew hours); only traffic-backed calls refresh
    // its heartbeat, so after a traffic rollback the live revision takes over once the holder's heartbeat is stale.
    // Followers (no live traffic yet, e.g. --no-traffic preview) never lead, even with a higher revision number.
    return activeSeq === myRevSeq;
  } catch (_e) {
    return mode === 'force' || hasRecentLiveTrafficV12142();
  }
}

/**
 * Express middleware mounted early on `/api/*`:
 *  - On GET: syncs `samyak_global_mutation_epoch` (<=100ms throttle) so ANY registered
 *    in-memory cache across Instance A & Instance B is always fresh!
 *  - On POST/PUT/PATCH/DELETE (non-dryRun): bumps `samyak_global_mutation_epoch` on
 *    response finish (<500 status) so the sibling Cloud Run instance sees writes instantly!
 */
function createGlobalTruthEpochMiddlewareV12136(getPoolFn) {
  const getPool = typeof getPoolFn === 'function' ? getPoolFn : () => null;
  return async function samyakGlobalTruthEpochMiddlewareV12136(req, res, next) {
    noteRequestTrafficV12142(req); // v12.1.42 worker-lease live-traffic marker
    const p = cleanStr(req.path || '');
    if (!p.startsWith('/api/')) return next();
    const method = cleanStr(req.method || 'GET').toUpperCase();
    const pool = getPool();

    if (method === 'GET') {
      const force = Boolean(req.query && (req.query.fresh === '1' || req.query.nocache === '1'));
      await syncGlobalMutationEpochV12136(pool, { force, minIntervalMs: 100 });
      res.setHeader('X-Samyak-Global-Epoch', String(STATE_V12136.localGlobalEpoch || 1));
      return next();
    }

    if (method === 'POST' || method === 'PUT' || method === 'PATCH' || method === 'DELETE') {
      const b = (req.body && typeof req.body === 'object') ? req.body : {};
      const isDry = Boolean(b.sanityDryRun === true || b.sanityDryRun === 'true' || (req.query && req.query.sanityDryRun === '1'));
      if (!isDry && !/^\/api\/(auth\/gate-session|v12115\/kanha|telemetry)/i.test(p)) {
        const domain = inferDomainFromPathV12136(p);
        res.on('finish', () => {
          if (res.statusCode >= 200 && res.statusCode < 400) {
            const actor = cleanLow((req.headers && req.headers['x-samyak-user']) || b.email || 'api');
            bumpGlobalMutationEpochV12136(pool, domain, `${method} ${p}`, actor).catch(() => {});
          }
        });
      }
    }
    return next();
  };
}

/**
 * Mounts v12.1.36 diagnostics & truth lock endpoints.
 */
function registerV12136GlobalTruthLockRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;

  app.get('/api/v12136/truth/status', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    const actor = cleanLow(
      (req.samyakVerifiedEmail) ||
      (req.headers && (req.headers['x-samyak-real-user'] || req.headers['x-samyak-user'])) ||
      (req.query && req.query.email) || ''
    );
    const syncKey = cleanStr((req.headers && req.headers['x-samyak-sync-key']) || '');
    const allowed = Boolean(
      syncKey === 'SMYK_RECON_BRIDGE_2026_V282' ||
      ['mmittal2000@gmail.com', 'manish.mittal@samyakinfotech.com', 'cmd@samyakinfotech.com', 'slsharma365@gmail.com', 'monikasain223@gmail.com', 'smilewithmahak@gmail.com', 'rklodi95@gmail.com'].includes(actor)
    );
    if (!allowed) {
      return res.status(403).json({ ok: false, code: 'TRUTH_STATUS_ADMIN_ONLY', error: 'Forbidden' });
    }
    const pool = getPool();
    await ensureGlobalEpochTablesV12136(pool);
    const syncRes = await syncGlobalMutationEpochV12136(pool, { force: true });
    let domainEpochs = [];
    let outboxPending30d = 0;
    let outboxValidationHold30d = 0;
    let falseSettled30d = 0;
    let quarantineCount = 0;
    const myRevisionSeq = parseCloudRunRevisionSeqV12136();
    let activeRevisionSeq = myRevisionSeq;
    if (pool && typeof pool.query === 'function') {
      try {
        domainEpochs = (await pool.query(`SELECT domain, epoch, last_event, updated_by, updated_at FROM samyak_global_mutation_epoch ORDER BY domain`)).rows;
        const revRow = domainEpochs.find(x => x.domain === 'ACTIVE_REVISION_SEQ');
        if (revRow) activeRevisionSeq = Number(revRow.epoch || myRevisionSeq);
        const ob = await pool.query(`
          SELECT COUNT(*)::int AS n
            FROM samyak_sheets_sync_outbox_v800
           WHERE created_at >= NOW() - INTERVAL '30 days'
             AND COALESCE(UPPER(sync_status), '') NOT IN ('SYNCED','DONE','COMPLETED','POSTED','VOID_DUPLICATE','VOID_DUPLICATE_RETRY','QUARANTINED_DUPLICATE','SKIPPED_SHEET_ECHO','VALIDATION_HOLD_STAFF_ACTION')
        `);
        outboxPending30d = Number((ob.rows && ob.rows[0] && ob.rows[0].n) || 0);
        const vh = await pool.query(`
          SELECT COUNT(*)::int AS n
            FROM samyak_sheets_sync_outbox_v800
           WHERE created_at >= NOW() - INTERVAL '30 days'
             AND COALESCE(UPPER(sync_status), '') = 'VALIDATION_HOLD_STAFF_ACTION'
        `);
        outboxValidationHold30d = Number((vh.rows && vh.rows[0] && vh.rows[0].n) || 0);
        const fsQ = await pool.query(`
          SELECT COUNT(*)::int AS n
            FROM samyak_submitted_forms_v751
           WHERE submitted_date >= (NOW() AT TIME ZONE 'Asia/Kolkata' - INTERVAL '30 days')::date::text
             AND UPPER(COALESCE(form_type, '')) IN ('EXPENSE', 'CENTER_EXPENSE', 'CASH_SETTLEMENT')
             AND settled = TRUE
             AND COALESCE(sheet_row_num, 0) <= 1
             AND form_id !~* '^(SH1046-|EXP-[0-9]{2,5}$|EXP-2026-[0-9]+$)'
             AND COALESCE(UPPER(settlement_status), '') NOT IN ('VOID','VOIDED','VOID_DUPLICATE_RETRY','QUARANTINED_DUPLICATE','CANCELLED')
        `);
        falseSettled30d = Number((fsQ.rows && fsQ.rows[0] && fsQ.rows[0].n) || 0);
        const qLog = await pool.query(`SELECT COUNT(*)::int AS n FROM samyak_v12136_forensic_quarantine_log`);
        quarantineCount = Number((qLog.rows && qLog.rows[0] && qLog.rows[0].n) || 0);
      } catch (_eStat) {}
    }
    return res.status(200).json({
      ok: true,
      version: VERSION_V12136,
      kRevision: cleanStr(process.env.K_REVISION || 'local'),
      myRevisionSeq,
      activeRevisionSeq,
      isWorkerLeader: myRevisionSeq === 0 || myRevisionSeq >= activeRevisionSeq,
      istNow: getIstNowStampV12136(),
      istTodayYmd: getIstTodayYmdV12136(),
      globalMutationEpoch: syncRes.epoch,
      registeredCachesCount: STATE_V12136.registeredCaches.size,
      registeredCacheNames: Array.from(STATE_V12136.registeredCaches.keys()).sort(),
      domainEpochs,
      outboxPending30d,
      outboxValidationHold30d,
      falseSettled30d,
      quarantineCount,
      telemetry: STATE_V12136.telemetry
    });
  });
}

module.exports = {
  VERSION_V12136,
  IST_CURRENT_DATE_SQL,
  EPOCH_DOMAINS_V12136,
  STATE_V12136,
  getIstTodayYmdV12136,
  toIstYmdV12136,
  getIstNowStampV12136,
  getIstMonthWindowV12136,
  normalizeCanonicalBranchV12136,
  normalizeCanonicalBranchKeyV12136,
  normalizeCanonicalStaffV12136,
  isSheetImportedEchoIdV12136,
  isActiveNonVoidStatusV12136,
  buildDeterministicIdempotencyKeyV12136,
  inferDomainFromPathV12136,
  registerEpochCacheV12136,
  flushRegisteredCachesLocalV12136,
  ensureGlobalEpochTablesV12136,
  parseCloudRunRevisionSeqV12136,
  isActiveRevisionWorkerLeaderV12136,
  noteRequestTrafficV12142,
  hasRecentLiveTrafficV12142,
  _LIVE_TRAFFIC_V12142: LIVE_TRAFFIC_V12142,
  bumpGlobalMutationEpochV12136,
  syncGlobalMutationEpochV12136,
  createGlobalTruthEpochMiddlewareV12136,
  registerV12136GlobalTruthLockRoutes
};
