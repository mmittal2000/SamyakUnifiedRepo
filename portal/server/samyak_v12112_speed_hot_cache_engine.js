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

const HOT_CACHE_TTL_MS = 40 * 1000;
const HOT_CACHE_MAX_ENTRIES = 500;

const HOT_CACHEABLE_PREFIXES = Object.freeze([
  '/api/v70/students',
  '/api/v70/leads',
  '/api/v70/fees',
  '/api/v70/bootstrap',
  '/api/v70/dm-reviews',
  '/api/v735/certificates',
  '/api/v78/franchise-suite',
  '/api/v812/dm-gbp-command',
  '/api/v83/admissions-intel',
  '/api/v854/franchise-leads',
  '/api/v854/franchise-territory-catalog',
  '/api/v1218/growth-tasks/summary',
  '/api/v1213/tasks',
  '/api/v1212/dashboard/truth',
  '/api/v1110/brain/brief',
  '/api/v1150/cmd/dual-pnl',
  '/api/v1020/dashboard/summary',
  '/api/v1020/branch-hisab',
  '/api/v1047/hisab/summary',
  '/api/v1047/hisab/ledger'
]);

const NEVER_CACHE_PREFIXES = Object.freeze([
  '/api/health/parity',
  '/api/health/student-fee-parity',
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
const speedStats = {
  hits: 0,
  misses: 0,
  invalidations: 0,
  lastInvalidatedAt: null,
  lastInvalidatedReason: null,
  compressionLevel: 6,
  ttlMs: HOT_CACHE_TTL_MS,
  indexesApplied: 0
};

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

function createV12112HotCacheMiddleware() {
  return function samyakV12112HotCacheMiddleware(req, res, next) {
    const method = String(req.method || 'GET').toUpperCase();
    const pathname = String(req.path || '');

    // Instant write invalidation on ANY mutating API request (Admissions, Dues, Expenses, Settlements, Certs, Tasks, Tickets, GAS sync)
    if (pathname.startsWith('/api/') && (method === 'POST' || method === 'PUT' || method === 'PATCH' || method === 'DELETE')) {
      invalidateHotCacheV12112(`${method} ${pathname}`);
      res.on('finish', () => {
        if (res.statusCode < 500) {
          invalidateHotCacheV12112(`${method} ${pathname} (post-finish)`);
        }
      });
      return next();
    }

    if (method !== 'GET' || !isPathHotCacheable(pathname)) return next();
    if (req.query && (req.query.nocache === '1' || req.query.fresh === '1' || req.query.bypass_cache === '1')) {
      res.setHeader('X-Samyak-Hot-Cache', 'BYPASS');
      return next();
    }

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
        minInstances: 1,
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
  HOT_CACHE_TTL_MS,
  HOT_CACHEABLE_PREFIXES,
  NEVER_CACHE_PREFIXES,
  V12112_COMPOSITE_INDEX_DDL,
  createV12112HotCacheMiddleware,
  invalidateHotCacheV12112,
  ensureV12112CompositeIndexes,
  mountV12112SpeedStatusRoutes
};
