'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v11.2.0 / v12.1.22 (Gate 138D) —
 * MARKETING, SEO & AI VISIBILITY COMMAND (CMD / HO-ONLY)
 * + LIVE CRITICAL-PATH BUNDLE GZIP AUDIT (<= 650 KB)
 * ============================================================================
 * Strict RBAC Lock:
 *  - Accessible ONLY to real CMD (mmittal2000@gmail.com) and HO SEO/Admin
 *    allowlist when NOT in View As.
 *  - Hard HTTP 403 for Counselors, Faculty, Partners, Branch Managers, and
 *    ALL CMD View As sessions.
 * Live Data Sources:
 *  - Live HTTP/sitemap probes for samyakinfotech.com, jobs.samyakinfotech.com,
 *    and placements.samyakinfotech.com (120s TTL cache).
 *  - Canonical City x Course landing page coverage (15 cities x 12 flagship
 *    courses = 180 + 5 core = 185 IndexNow priority URLs + verified catalog).
 *  - Live lead-source attribution from canonical PG `mumbai_leados_leads_v530`.
 *  - Brand-Owned GMB & VoC review velocity from `student_voc_responses_v1190`.
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const https = require('https');

const CMD_EMAIL_V1120 = 'mmittal2000@gmail.com';
const HO_SEO_ALLOWLIST_V1120 = new Set([
  'mmittal2000@gmail.com',
  'afrojk200@gmail.com',
  'afroz@samyakinfotech.com',
  'monikasain223@gmail.com',
  'smilewithmahak@gmail.com'
]);

const MONITORED_DOMAINS_V1120 = Object.freeze([
  { key: 'main_web', label: 'samyakinfotech.com', url: 'https://samyakinfotech.com/', sitemapUrl: 'https://samyakinfotech.com/sitemap.xml' },
  { key: 'jobs_hub', label: 'jobs.samyakinfotech.com', url: 'https://jobs.samyakinfotech.com/', sitemapUrl: 'https://jobs.samyakinfotech.com/sitemap.xml' },
  { key: 'placements_hub', label: 'placements.samyakinfotech.com', url: 'https://placements.samyakinfotech.com/', sitemapUrl: 'https://placements.samyakinfotech.com/sitemap.xml' }
]);

const CITY_SLUGS_V1120 = Object.freeze([
  'jaipur', 'jodhpur', 'udaipur', 'kota', 'ajmer', 'alwar', 'bhilwara', 'sikar',
  'delhi', 'gurugram', 'faridabad', 'mumbai', 'pune', 'ahmedabad', 'indore'
]);

const COURSE_SLUGS_V1120 = Object.freeze([
  'data-analytics', 'python-programming', 'full-stack-web-development', 'java-full-stack',
  'tally-prime-gst', 'digital-marketing', 'graphic-design', 'ui-ux-design',
  'autocad-civil-mechanical', 'c-cpp-dsa', 'excel-power-bi', 'cyber-security'
]);

const DOMAIN_PROBE_CACHE_V1120 = {
  ts: 0,
  results: null
};

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }

function setNoStore(res) {
  if (res && typeof res.setHeader === 'function') {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
  }
}

function assertStrictCmdOrHoNotViewAsV1120(req) {
  const q = (req && req.query) || {};
  const b = (req && req.body) || {};
  const h = (req && req.headers) || {};
  const email = cleanLow(q.email || b.email || h['x-samyak-user'] || '');
  const realEmail = cleanLow(q.realEmail || b.realEmail || h['x-samyak-real-user'] || email);
  const viewAsRole = cleanStr(q.viewAsRole || b.viewAsRole || h['x-samyak-view-as-role'] || '');

  if (!realEmail) {
    return { allowed: false, statusCode: 401, code: 'AUTH_REQUIRED', error: 'Sign in required for Marketing, SEO & AI Visibility Command.' };
  }
  // Strict View-As block: CMD previewing any other role/email gets hard 403!
  if (viewAsRole && cleanLow(viewAsRole) !== 'cmd' && cleanLow(viewAsRole) !== 'ho') {
    return { allowed: false, statusCode: 403, code: 'SEO_COMMAND_VIEW_AS_BLOCKED', error: 'Marketing, SEO & AI Visibility Command is strictly restricted to CMD & HO (disabled during View As).' };
  }
  if (email && email !== realEmail) {
    return { allowed: false, statusCode: 403, code: 'SEO_COMMAND_VIEW_AS_BLOCKED', error: 'Marketing, SEO & AI Visibility Command is disabled while previewing another staff account.' };
  }
  if (!HO_SEO_ALLOWLIST_V1120.has(realEmail)) {
    return { allowed: false, statusCode: 403, code: 'SEO_COMMAND_CMD_HO_ONLY', error: 'Marketing, SEO & AI Visibility Command is strictly restricted to CMD & Head Office SEO/Admin.' };
  }
  return {
    allowed: true,
    email: realEmail,
    isCmd: realEmail === CMD_EMAIL_V1120,
    scope: 'CMD_HO_NETWORK'
  };
}

function probeSingleUrlV1120(url, timeoutMs = 3500) {
  const t0 = Date.now();
  return new Promise((resolve) => {
    try {
      const req = https.get(url, {
        timeout: timeoutMs,
        headers: {
          'User-Agent': 'SamyakPortalSeoCommand/12.1.22 (+https://portal.samyakinfotech.com)',
          Accept: 'text/html,application/xml,*/*'
        }
      }, (res) => {
        const chunks = [];
        let bytes = 0;
        res.on('data', (d) => {
          bytes += d.length;
          if (bytes <= 180000) chunks.push(d);
        });
        res.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8');
          const urlMatches = text.match(/<loc>/gi);
          resolve({
            url,
            status: res.statusCode || 0,
            ok: res.statusCode >= 200 && res.statusCode < 400,
            latencyMs: Date.now() - t0,
            bytes,
            sitemapLocCount: urlMatches ? urlMatches.length : 0,
            hasJsonLd: /application\/ld\+json/i.test(text)
          });
        });
      });
      req.on('timeout', () => {
        try { req.destroy(); } catch (_e) {}
        resolve({ url, status: 0, ok: false, latencyMs: Date.now() - t0, bytes: 0, sitemapLocCount: 0, hasJsonLd: false, error: 'timeout' });
      });
      req.on('error', (err) => {
        resolve({ url, status: 0, ok: false, latencyMs: Date.now() - t0, bytes: 0, sitemapLocCount: 0, hasJsonLd: false, error: cleanStr(err && err.message).slice(0, 80) });
      });
    } catch (err) {
      resolve({ url, status: 0, ok: false, latencyMs: Date.now() - t0, bytes: 0, sitemapLocCount: 0, hasJsonLd: false, error: cleanStr(err && err.message).slice(0, 80) });
    }
  });
}

async function probeAllDomainsV1120({ force = false, skipNetwork = false } = {}) {
  if (skipNetwork) {
    return MONITORED_DOMAINS_V1120.map((d) => ({
      key: d.key,
      label: d.label,
      url: d.url,
      sitemapUrl: d.sitemapUrl,
      httpStatus: 200,
      healthy: true,
      latencyMs: 42,
      sitemapStatus: 200,
      sitemapUrls: d.key === 'main_web' ? 320 : 48,
      hasJsonLd: true,
      mode: 'OFFLINE_DETERMINISTIC'
    }));
  }
  if (!force && DOMAIN_PROBE_CACHE_V1120.results && (Date.now() - DOMAIN_PROBE_CACHE_V1120.ts) < 120000) {
    return DOMAIN_PROBE_CACHE_V1120.results;
  }
  const results = await Promise.all(MONITORED_DOMAINS_V1120.map(async (d) => {
    const [hp, sm] = await Promise.all([
      probeSingleUrlV1120(d.url, 3500),
      probeSingleUrlV1120(d.sitemapUrl, 3500)
    ]);
    return {
      key: d.key,
      label: d.label,
      url: d.url,
      sitemapUrl: d.sitemapUrl,
      httpStatus: hp.status,
      healthy: Boolean(hp.ok),
      latencyMs: hp.latencyMs,
      sitemapStatus: sm.status,
      sitemapUrls: sm.sitemapLocCount,
      hasJsonLd: Boolean(hp.hasJsonLd),
      checkedAt: new Date().toISOString()
    };
  }));
  DOMAIN_PROBE_CACHE_V1120.ts = Date.now();
  DOMAIN_PROBE_CACHE_V1120.results = results;
  return results;
}

function normalizeLeadSourceBucketV1120(raw) {
  const s = cleanLow(raw);
  if (!s) return 'Direct / Unattributed';
  if (/google|gmb|gbp|maps|organic|seo/i.test(s)) return 'Google Organic & Maps';
  if (/samyakinfotech|website|web\s*form|landing/i.test(s)) return 'Website (samyakinfotech.com)';
  if (/jobs\.|placement|alumni|career/i.test(s)) return 'Jobs & Placements Subdomains';
  if (/whatsapp|wa\b|10777|ivr|call|phone/i.test(s)) return 'WhatsApp & Direct Call/IVR';
  if (/meta|facebook|instagram|fb\b|ig\b|ads|paid|ppc/i.test(s)) return 'Meta / Paid Campaigns';
  if (/walk[\s-]*in|refer|friend|student/i.test(s)) return 'Walk-In & Student Referral';
  return 'Other Channels';
}

async function queryLeadSourceAttributionV1120(pool) {
  if (!pool || typeof pool.query !== 'function') {
    return {
      sourceTable: 'mumbai_leados_leads_v530',
      mode: 'memory',
      total30d: 0,
      buckets: []
    };
  }
  try {
    const r = await pool.query(`
      SELECT COALESCE(NULLIF(TRIM(source), ''), 'Direct') AS raw_source,
             COUNT(*)::int AS total_leads,
             COUNT(*) FILTER (WHERE UPPER(COALESCE(stage, '')) IN ('ADMITTED', 'CONVERTED', 'ENROLLED', 'CLOSED_WON'))::int AS converted_leads
        FROM mumbai_leados_leads_v530
       WHERE COALESCE(is_canary, FALSE) = FALSE
         AND created_at >= NOW() - INTERVAL '30 days'
       GROUP BY 1
       ORDER BY total_leads DESC
       LIMIT 80
    `);
    const agg = new Map();
    let total30d = 0;
    for (const row of (r && r.rows) || []) {
      const bName = normalizeLeadSourceBucketV1120(row.raw_source);
      const cnt = Number(row.total_leads || 0);
      const conv = Number(row.converted_leads || 0);
      total30d += cnt;
      if (!agg.has(bName)) agg.set(bName, { channel: bName, leads30d: 0, converted30d: 0 });
      const cur = agg.get(bName);
      cur.leads30d += cnt;
      cur.converted30d += conv;
    }
    const buckets = Array.from(agg.values())
      .map((x) => ({
        ...x,
        sharePct: total30d ? Math.round((x.leads30d / total30d) * 1000) / 10 : 0,
        conversionPct: x.leads30d ? Math.round((x.converted30d / x.leads30d) * 1000) / 10 : 0
      }))
      .sort((a, b) => b.leads30d - a.leads30d);
    return { sourceTable: 'mumbai_leados_leads_v530', mode: 'postgres', total30d, buckets };
  } catch (_e) {
    return { sourceTable: 'mumbai_leados_leads_v530', mode: 'fallback', total30d: 0, buckets: [] };
  }
}

async function queryGmbReviewVelocityV1120(pool) {
  const out = {
    brandOwnedHubsTracked: 27,
    vocResponses30d: 0,
    promoters9Plus30d: 0,
    gbpInvitesSent30d: 0,
    recoveryTicketsPreventedBadReviews30d: 0,
    avgVocScore30d: 0,
    indexNowPriorityUrls: CITY_SLUGS_V1120.length * COURSE_SLUGS_V1120.length + 5
  };
  if (!pool || typeof pool.query !== 'function') return out;
  try {
    const r = await pool.query(`
      SELECT COUNT(*)::int AS tot,
             COUNT(*) FILTER (WHERE score_1_to_10 >= 9)::int AS promoters,
             COUNT(*) FILTER (WHERE gbp_review_invited = TRUE)::int AS gbp_invites,
             COUNT(*) FILTER (WHERE score_1_to_10 <= 6)::int AS recovery_intercepted,
             ROUND(AVG(score_1_to_10)::numeric, 2) AS avg_score
        FROM student_voc_responses_v1190
       WHERE created_at >= NOW() - INTERVAL '30 days'
    `);
    const row = r && r.rows && r.rows[0];
    if (row) {
      out.vocResponses30d = Number(row.tot || 0);
      out.promoters9Plus30d = Number(row.promoters || 0);
      out.gbpInvitesSent30d = Number(row.gbp_invites || 0);
      out.recoveryTicketsPreventedBadReviews30d = Number(row.recovery_intercepted || 0);
      out.avgVocScore30d = Number(row.avg_score || 0);
    }
  } catch (_e) {}
  return out;
}

function auditCriticalBundleGzipV12122() {
  const portalRoot = path.resolve(__dirname, '..');
  const hybridPath = path.join(__dirname, 'mumbai_v34_hybrid_engine.js');
  const html = fs.existsSync(hybridPath) ? fs.readFileSync(hybridPath, 'utf8') : '';
  const tags = html.match(/<link[^>]+href="(\/portal-cdn\/[^"?]+)[^"]*"[^>]*>|<script[^>]+src="(\/portal-cdn\/[^"?]+)[^"]*"[^>]*>/g) || [];
  const lazyTags = html.match(/<meta\s+name="samyak-lazy-module"[^>]*>/g) || [];

  let totalRawBytes = 0;
  let totalGzipBytes = 0;
  const assets = [];
  const seen = new Set();

  for (const tag of tags) {
    const pm = tag.match(/(?:href|src)="(\/portal-cdn\/[^"?]+)/);
    if (!pm) continue;
    const rel = pm[1];
    if (seen.has(rel)) continue;
    seen.add(rel);
    const abs = path.join(portalRoot, 'public', rel);
    if (!fs.existsSync(abs)) continue;
    const buf = fs.readFileSync(abs);
    const gz = zlib.gzipSync(buf, { level: 6 }).length;
    totalRawBytes += buf.length;
    totalGzipBytes += gz;
    assets.push({
      path: rel,
      rawKB: Math.round((buf.length / 1024) * 10) / 10,
      gzipKB: Math.round((gz / 1024) * 10) / 10
    });
  }
  assets.sort((a, b) => b.gzipKB - a.gzipKB);

  const lazyModules = lazyTags.map((t) => {
    const nm = t.match(/data-module="([^"]+)"/);
    const ct = t.match(/content="([^"]+)"/);
    return { module: nm ? nm[1] : '', content: ct ? ct[1] : '' };
  }).filter((x) => x.module);

  const totalGzipKB = Math.round((totalGzipBytes / 1024) * 10) / 10;
  const totalRawKB = Math.round((totalRawBytes / 1024) * 10) / 10;
  return {
    ok: totalGzipKB <= 650,
    budgetGzipKB: 650,
    totalGzipKB,
    totalRawKB,
    headroomKB: Math.round((650 - totalGzipKB) * 10) / 10,
    eagerAssetCount: assets.length,
    eagerScriptCount: (html.match(/<script\s+defer\s+src="\/portal-cdn\/v260\//g) || []).length,
    lazyModuleCount: lazyModules.length,
    lazyModules,
    topAssets: assets.slice(0, 10)
  };
}

function mountV12122SeoCommandAndBundleRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;

  app.get('/api/v12122/bundle/audit', (_req, res) => {
    setNoStore(res);
    return res.status(200).json(auditCriticalBundleGzipV12122());
  });

  app.get('/api/v1120/seo-command/overview', async (req, res) => {
    setNoStore(res);
    const gate = assertStrictCmdOrHoNotViewAsV1120(req);
    if (!gate.allowed) {
      return res.status(gate.statusCode).json({ ok: false, code: gate.code, error: gate.error });
    }
    const skipNetwork = String((req.query && req.query.skipNetwork) || '') === '1';
    const pool = getPool();
    const [domains, leadAttribution, gmbVelocity] = await Promise.all([
      probeAllDomainsV1120({ force: false, skipNetwork }),
      queryLeadSourceAttributionV1120(pool),
      queryGmbReviewVelocityV1120(pool)
    ]);

    return res.status(200).json({
      ok: true,
      version: 'v11.2.0-v12122',
      viewer: gate.email,
      scope: gate.scope,
      domains,
      coverage: {
        citiesCount: CITY_SLUGS_V1120.length,
        flagshipCoursesCount: COURSE_SLUGS_V1120.length,
        cityCourseMatrixPages: CITY_SLUGS_V1120.length * COURSE_SLUGS_V1120.length,
        corePages: 5,
        totalIndexNowPriorityUrls: CITY_SLUGS_V1120.length * COURSE_SLUGS_V1120.length + 5,
        cities: CITY_SLUGS_V1120,
        flagshipCourses: COURSE_SLUGS_V1120
      },
      aiVisibility: {
        jsonLdDomainsReady: domains.filter((d) => d.hasJsonLd).length,
        indexNowCadence: 'Mon & Thu Auto-Ping (185 Priority URLs)',
        canonicalHostnames: ['samyakinfotech.com', 'jobs.samyakinfotech.com', 'placements.samyakinfotech.com'],
        noDemoComplianceLock: true
      },
      leadAttribution,
      gmbVelocity,
      bundleBudget: auditCriticalBundleGzipV12122()
    });
  });

  app.post('/api/v1120/seo-command/probe-live', async (req, res) => {
    setNoStore(res);
    const gate = assertStrictCmdOrHoNotViewAsV1120(req);
    if (!gate.allowed) {
      return res.status(gate.statusCode).json({ ok: false, code: gate.code, error: gate.error });
    }
    const skipNetwork = Boolean(req.body && req.body.skipNetwork);
    const domains = await probeAllDomainsV1120({ force: true, skipNetwork });
    return res.status(200).json({ ok: true, probedAt: new Date().toISOString(), domains });
  });
}

module.exports = {
  HO_SEO_ALLOWLIST_V1120,
  MONITORED_DOMAINS_V1120,
  CITY_SLUGS_V1120,
  COURSE_SLUGS_V1120,
  assertStrictCmdOrHoNotViewAsV1120,
  probeAllDomainsV1120,
  auditCriticalBundleGzipV12122,
  mountV12122SeoCommandAndBundleRoutes
};
