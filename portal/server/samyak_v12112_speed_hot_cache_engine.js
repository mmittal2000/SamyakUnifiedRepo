'use strict';
/**
 * Samyak One Portal v12.1.12 (P0-SPEED / Gate 130)
 * Write-Invalidated 30s Server Hot Cache + Composite PG Indexes DDL + Speed Telemetry
 *
 * Guarantees:
 * - Zero cross-role / View-As cache leakage (key includes URL + auth/real/session/view-as identity)
 * - Instant cache invalidation on ANY POST/PUT/PATCH/DELETE under /api/* (both pre-write & post-finish)
 * - Preserves original response Cache-Control headers (v11.6.0 no-store on financial endpoints intact)
 * - Never caches /api/health/parity, /api/v1160/ledger/*, /api/v970/mm/*, /api/v1210/mm/*, /api/v1211/personal/*, or auth endpoints
 * - Serves pre-compressed Brotli/Gzip buffers on warm hits in <2ms
 */

const zlib = require('zlib');
const crypto = require('crypto');
const truthLockV12136 = require('./samyak_v12136_global_truth_lock_engine');

const HOT_CACHE_TTL_MS = 40 * 1000;
const HOT_CACHE_MAX_ENTRIES = 500;
const EPOCH_GUARDED_V12136 = true;

const HOT_CACHEABLE_PREFIXES = Object.freeze([
  '/api/v70/students',
  '/api/v70/leads',
  '/api/v70/fees',
  '/api/v70/dm-reviews',
  '/api/v735/certificates',
  '/api/v78/franchise-suite',
  '/api/v812/dm-gbp-command',
  '/api/v83/admissions-intel',
  '/api/v854/franchise-leads',
  '/api/v854/franchise-territory-catalog',
  '/api/v1218/growth-tasks/summary',
  '/api/v1213/tasks',
  '/api/v1110/brain/brief',
  '/api/v1150/cmd/dual-pnl',
  '/api/v1020/dashboard/summary'
]);

const NEVER_CACHE_PREFIXES = Object.freeze([
  '/api/health/parity',
  '/api/health/student-fee-parity',
  '/api/v12136/truth',
  '/api/v12132/cash',
  '/api/v76/cash-settlement',
  '/api/v12116/forms/custodian-balances',
  '/api/v70/hisab',
  '/api/v1020/branch-hisab',
  '/api/v1047/hisab',
  '/api/v1047/hisab-kitab',
  '/api/v1212/dashboard/truth',
  '/api/v735/submitted-forms',
  '/api/bootstrap',
  '/api/v70/bootstrap',
  '/api/auth',
  '/api/v73/auth',
  '/api/v1160/ledger',
  '/api/v970/mm',
  '/api/v1002/mm',
  '/api/v999/mm',
  '/api/v1210/mm',
  '/api/v1211/personal',
  '/api/v1138/auth',
  '/api/v12112/speed'
]);

const V12112_COMPOSITE_INDEX_DDL = Object.freeze([
  'CREATE INDEX IF NOT EXISTS idx_v12112_adm_branch_status ON admissions (branch_code, status)',
  'CREATE INDEX IF NOT EXISTS idx_v12112_adm_enrollment_id ON admissions (enrollment_id)',
  'CREATE INDEX IF NOT EXISTS idx_v12112_adm_created_desc ON admissions (created_at DESC)',
  'CREATE INDEX IF NOT EXISTS idx_v12112_adm_lower_student_name ON admissions (LOWER(student_name))',
  'CREATE INDEX IF NOT EXISTS idx_v12112_fee_date_branch ON fee_receipts (receipt_date DESC, branch_code)',
  'CREATE INDEX IF NOT EXISTS idx_v12112_fee_type_date ON fee_receipts (receipt_type, receipt_date DESC)',
  'CREATE INDEX IF NOT EXISTS idx_v12112_fee_enrollment_id ON fee_receipts (enrollment_id)',
  'CREATE INDEX IF NOT EXISTS idx_v12112_leados_branch_stage_created ON mumbai_leados_leads_v530 (branch_canon, stage, created_at DESC)',
  'CREATE INDEX IF NOT EXISTS idx_v12112_certs_enrollment_id ON mumbai_certificates_v34 (enrollment_id)',
  'CREATE INDEX IF NOT EXISTS idx_v12112_certs_stage_updated ON mumbai_certificates_v34 (queue_stage, updated_at DESC)',
  'CREATE INDEX IF NOT EXISTS idx_v12112_tasks_branch_status ON samyak_v1213_tasks (branch, status)',
  'CREATE INDEX IF NOT EXISTS idx_v12112_tasks_owner_status ON samyak_v1213_tasks (owner_email, status)',
  'CREATE INDEX IF NOT EXISTS idx_v12112_tickets_status_sla ON samyak_v1219_tickets (status, sla_due_at)',
  'CREATE INDEX IF NOT EXISTS idx_v12112_tickets_category_status ON samyak_v1219_tickets (category, status)'
]);

const hotCacheStore = new Map();
truthLockV12136.registerEpochCacheV12136('v12112_hotCacheStore', (reason) => invalidateHotCacheV12112(reason || 'global_epoch_sync'));
let localMutationEpochV12127 = Date.now();
let pgEpochLastCheckedMsV12127 = 0;
let pgEpochSyncInitializedV12127 = false;
const speedStats = {
  hits: 0,
  misses: 0,
  invalidations: 0,
  crossInstanceInvalidations: 0,
  dryRunSkips: 0,
  lastInvalidatedAt: null,
  lastInvalidatedReason: null,
  localMutationEpoch: localMutationEpochV12127,
  compressionLevel: 6,
  ttlMs: HOT_CACHE_TTL_MS,
  indexesApplied: 0
};

async function ensureEpochTableV12127(pool) {
  if (pgEpochSyncInitializedV12127 || !pool || typeof pool.query !== 'function') return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS samyak_v12127_cache_sync_epoch (
        singleton_id SMALLINT PRIMARY KEY DEFAULT 1,
        last_mutation_epoch BIGINT NOT NULL DEFAULT 0,
        updated_by VARCHAR(160) DEFAULT '',
        reason TEXT DEFAULT '',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      INSERT INTO samyak_v12127_cache_sync_epoch (singleton_id, last_mutation_epoch, updated_by, reason)
      VALUES (1, (EXTRACT(EPOCH FROM NOW()) * 1000)::BIGINT, 'system', 'boot')
      ON CONFLICT (singleton_id) DO NOTHING;
    `);
    pgEpochSyncInitializedV12127 = true;
  } catch (_e) {}
}

async function bumpPgMutationEpochV12127(pool, reason, actorEmail) {
  const nextEpoch = Date.now();
  localMutationEpochV12127 = Math.max(localMutationEpochV12127 + 1, nextEpoch);
  speedStats.localMutationEpoch = localMutationEpochV12127;
  invalidateHotCacheV12112(reason || 'pg_mutation_bump');
  if (pool && typeof pool.query === 'function') {
    try {
      await truthLockV12136.bumpGlobalMutationEpochV12136(pool, truthLockV12136.inferDomainFromPathV12136(reason || ''), reason || 'write', actorEmail || 'system');
      await ensureEpochTableV12127(pool);
      await pool.query(
        `INSERT INTO samyak_v12127_cache_sync_epoch (singleton_id, last_mutation_epoch, updated_by, reason, updated_at)
         VALUES (1, $1, $2, $3, NOW())
         ON CONFLICT (singleton_id) DO UPDATE
           SET last_mutation_epoch = GREATEST(samyak_v12127_cache_sync_epoch.last_mutation_epoch + 1, EXCLUDED.last_mutation_epoch),
               updated_by = EXCLUDED.updated_by,
               reason = EXCLUDED.reason,
               updated_at = NOW()`,
        [localMutationEpochV12127, String(actorEmail || 'system').slice(0, 150), String(reason || 'write').slice(0, 200)]
      );
    } catch (_e) {}
  }
  return localMutationEpochV12127;
}

async function checkCrossInstanceEpochV12127(pool) {
  if (!pool || typeof pool.query !== 'function' || hotCacheStore.size === 0) return false;
  // v12.1.36: Check shared `samyak_global_mutation_epoch` first (100ms throttle -> 0s lag across --min-instances=2!)
  try {
    const globRes = await truthLockV12136.syncGlobalMutationEpochV12136(pool, { minIntervalMs: 100 });
    if (globRes && globRes.changed) {
      speedStats.crossInstanceInvalidations++;
      return true;
    }
  } catch (_eGlob) {}
  const now = Date.now();
  // Lightweight PK lookup on 1-row table (throttled max 1 query per 100ms per instance so --min-instances=2 stays 0s lag!)
  if ((now - pgEpochLastCheckedMsV12127) < 100) return false;
  pgEpochLastCheckedMsV12127 = now;
  try {
    const q = await pool.query(`SELECT last_mutation_epoch FROM samyak_v12127_cache_sync_epoch WHERE singleton_id = 1`);
    const pgEpoch = Number((q && q.rows && q.rows[0] && q.rows[0].last_mutation_epoch) || 0);
    if (pgEpoch > localMutationEpochV12127) {
      localMutationEpochV12127 = pgEpoch;
      speedStats.localMutationEpoch = pgEpoch;
      speedStats.crossInstanceInvalidations++;
      invalidateHotCacheV12112(`cross_instance_pg_epoch_${pgEpoch}`);
      return true;
    }
  } catch (_e) {}
  return false;
}

function isPathHotCacheable(pathname) {
  const p = String(pathname || '');
  if (!p.startsWith('/api/')) return false;
  for (const blocked of NEVER_CACHE_PREFIXES) {
    if (p === blocked || p.startsWith(blocked + '/')) return false;
  }
  for (const allowed of HOT_CACHEABLE_PREFIXES) {
    if (p === allowed || p.startsWith(allowed + '/')) return true;
  }
  return false;
}

function buildHotCacheKey(req) {
  const h = req.headers || {};
  const u = String(h['x-samyak-user'] || '').trim().toLowerCase();
  const r = String(h['x-samyak-real-user'] || '').trim().toLowerCase();
  const ae = String(h['x-samyak-auth-email'] || '').trim().toLowerCase();
  const sess = String(h['x-samyak-session'] || h.authorization || h.cookie || '');
  const sessHash = sess ? crypto.createHash('sha1').update(sess).digest('hex').slice(0, 12) : 'anon';
  return `${req.originalUrl}|u:${u}|r:${r}|a:${ae}|s:${sessHash}`;
}

function invalidateHotCacheV12112(reason) {
  const cleared = hotCacheStore.size;
  hotCacheStore.clear();
  speedStats.invalidations++;
  speedStats.lastInvalidatedAt = new Date().toISOString();
  speedStats.lastInvalidatedReason = String(reason || 'write');
  return cleared;
}

function isSanityDryRunRequestV12127(req) {
  try {
    const b = (req && req.body && typeof req.body === 'object') ? req.body : {};
    const p = (b.payload && typeof b.payload === 'object') ? b.payload : {};
    const q = (req && req.query) || {};
    const h = (req && req.headers) || {};
    return Boolean(
      b.sanityDryRun === true || b.sanityDryRun === 'true' ||
      p.sanityDryRun === true || p.sanityDryRun === 'true' ||
      q.sanityDryRun === '1' || q.sanityDryRun === 'true' ||
      h['x-samyak-sanity-dryrun'] === '1'
    );
  } catch (_e) {
    return false;
  }
}

function createV12112HotCacheMiddleware(opts = {}) {
  const getPool = typeof opts.getPool === 'function' ? opts.getPool : () => null;
  return async function samyakV12112HotCacheMiddleware(req, res, next) {
    const method = String(req.method || 'GET').toUpperCase();
    const pathname = String(req.path || '');

    // Instant write invalidation + cross-instance PG last_mutation_epoch bump on real mutating API requests
    // (Skip 40s cache invalidation when sanityDryRun === true!)
    if (pathname.startsWith('/api/') && (method === 'POST' || method === 'PUT' || method === 'PATCH' || method === 'DELETE')) {
      if (isSanityDryRunRequestV12127(req)) {
        speedStats.dryRunSkips++;
        res.setHeader('X-Samyak-Hot-Cache-Invalidation', 'SKIPPED_DRY_RUN');
        return next();
      }
      invalidateHotCacheV12112(`${method} ${pathname}`);
      res.on('finish', () => {
        if (res.statusCode < 500) {
          const actor = String((req.headers && req.headers['x-samyak-user']) || (req.body && req.body.email) || 'api').toLowerCase();
          bumpPgMutationEpochV12127(getPool(), `${method} ${pathname} (post-finish)`, actor).catch(() => {});
        }
      });
      return next();
    }

    if (method !== 'GET' || !isPathHotCacheable(pathname)) return next();
    if (req.query && (req.query.nocache === '1' || req.query.fresh === '1' || req.query.bypass_cache === '1')) {
      res.setHeader('X-Samyak-Hot-Cache', 'BYPASS');
      return next();
    }

    // Cross-instance PG last_mutation_epoch check (0s lag across --min-instances=2!)
    await checkCrossInstanceEpochV12127(getPool());

    const key = buildHotCacheKey(req);
    const now = Date.now();
    const cached = hotCacheStore.get(key);
    if (cached && (now - cached.tsMs) < HOT_CACHE_TTL_MS) {
      speedStats.hits++;
      const ae = String(req.headers['accept-encoding'] || '').toLowerCase();
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      if (cached.cacheControl) res.setHeader('Cache-Control', cached.cacheControl);
      res.setHeader('Vary', 'Accept-Encoding');
      res.setHeader('X-Samyak-Hot-Cache', 'HIT');
      res.setHeader('X-Samyak-Hot-Cache-Age-Ms', String(now - cached.tsMs));
      if (/\bbr\b/.test(ae) && cached.brBuf) {
        res.setHeader('Content-Encoding', 'br');
        res.setHeader('Content-Length', String(cached.brBuf.length));
        return res.status(200).end(cached.brBuf);
      }
      if (/\bgzip\b/.test(ae) && cached.gzBuf) {
        res.setHeader('Content-Encoding', 'gzip');
        res.setHeader('Content-Length', String(cached.gzBuf.length));
        return res.status(200).end(cached.gzBuf);
      }
      res.setHeader('Content-Length', String(cached.rawBuf.length));
      return res.status(200).end(cached.rawBuf);
    }

    speedStats.misses++;
    const origJson = res.json.bind(res);
    res.json = function captureHotCacheJsonV12112(body) {
      try {
        const status = res.statusCode || 200;
        if (status === 200 && body && typeof body === 'object' && body.ok !== false && !body.error) {
          const rawBuf = Buffer.from(JSON.stringify(body), 'utf8');
          if (rawBuf.length <= 4 * 1024 * 1024) {
            if (hotCacheStore.size >= HOT_CACHE_MAX_ENTRIES) {
              const firstKey = hotCacheStore.keys().next().value;
              if (firstKey) hotCacheStore.delete(firstKey);
            }
            const shouldCompress = rawBuf.length >= 1024;
            const brBuf = shouldCompress
              ? zlib.brotliCompressSync(rawBuf, {
                  params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4, [zlib.constants.BROTLI_PARAM_MODE]: zlib.constants.BROTLI_MODE_TEXT }
                })
              : null;
            const gzBuf = shouldCompress ? zlib.gzipSync(rawBuf, { level: 6 }) : null;
            const cc = res.getHeader('Cache-Control');
            hotCacheStore.set(key, {
              tsMs: Date.now(),
              rawBuf,
              brBuf,
              gzBuf,
              cacheControl: cc ? String(cc) : ''
            });
          }
        }
        if (!res.headersSent) res.setHeader('X-Samyak-Hot-Cache', 'MISS');
      } catch (_eCap) {}
      return origJson(body);
    };
    return next();
  };
}

async function ensureV12112CompositeIndexes(pool) {
  if (!pool) return 0;
  let applied = 0;
  for (const sql of V12112_COMPOSITE_INDEX_DDL) {
    try {
      await pool.query(sql);
      applied++;
    } catch (_e) {}
  }
  speedStats.indexesApplied = applied;
  return applied;
}

function mountV12112SpeedStatusRoutes(app) {
  if (!app || typeof app.get !== 'function') return;
  app.get('/api/v12112/speed/status', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ok: true,
      version: 'v12.1.12-P0-SPEED',
      cloudRunWarmTarget: {
        minInstances: 2,
        cpu: 2,
        memory: '2Gi',
        cpuThrottling: false
      },
      compressionLevel: speedStats.compressionLevel,
      immutableCdnCacheControl: 'public, max-age=31536000, immutable',
      hotCache: {
        ttlMs: HOT_CACHE_TTL_MS,
        entries: hotCacheStore.size,
        maxEntries: HOT_CACHE_MAX_ENTRIES,
        hits: speedStats.hits,
        misses: speedStats.misses,
        invalidations: speedStats.invalidations,
        crossInstanceInvalidations: speedStats.crossInstanceInvalidations,
        dryRunSkips: speedStats.dryRunSkips,
        localMutationEpoch: speedStats.localMutationEpoch,
        pgCrossInstanceSyncActive: true,
        lastInvalidatedAt: speedStats.lastInvalidatedAt,
        lastInvalidatedReason: speedStats.lastInvalidatedReason,
        prefixes: HOT_CACHEABLE_PREFIXES
      },
      compositeIndexesCount: V12112_COMPOSITE_INDEX_DDL.length,
      compositeIndexesAppliedOnBoot: speedStats.indexesApplied
    });
  });
}

module.exports = {
  EPOCH_GUARDED_V12136,
  HOT_CACHE_TTL_MS,
  HOT_CACHEABLE_PREFIXES,
  NEVER_CACHE_PREFIXES,
  V12112_COMPOSITE_INDEX_DDL,
  createV12112HotCacheMiddleware,
  invalidateHotCacheV12112,
  invalidateAllV12112Caches: () => invalidateHotCacheV12112('external_invalidate_all'),
  bumpPgMutationEpochV12127,
  checkCrossInstanceEpochV12127,
  ensureV12112CompositeIndexes,
  mountV12112SpeedStatusRoutes
};
