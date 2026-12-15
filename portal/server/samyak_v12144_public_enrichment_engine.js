'use strict';
/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.44 — TRACK 8: LAZY PUBLIC-WEB PROFILE ENRICHMENT
 *  - Lazy: runs only when a profile is opened and a user clicks "🔍 Enrich Public Profile".
 *  - POST /api/v12144/enrichment/request enqueues in < 20 ms (in-memory queue, no I/O on
 *    the request path beyond the RBAC check) and returns the cached result if fresh.
 *  - Worker: max 3 lookups / minute, 10 s timeout per lookup, 90-day cache, fail-open
 *    (any error → status FAILED, the profile page keeps working).
 *  - Source: Gemini with Google Search grounding over PUBLIC web pages only. No raw
 *    LinkedIn scraping, no login-walled pages, no private data in the prompt beyond the
 *    display name + city/course hint the requester can already see.
 *  - RBAC (server-side): Franchise team → FRANCHISE; HR → CANDIDATE / STAFF;
 *    Placement / CMD → STUDENT / ALUMNI (CMD: all types).
 *  - Kill switch: OFF by default. Enabled only when SAMYAK_V12144_ENRICHMENT_ENABLED=1
 *    AND a Gemini key env var (GEMINI_API_KEY or GOOGLE_AI_API_KEY) is present.
 *  - Storage: table people_public_enrichment (portal/migrations/v12144/004) when present,
 *    otherwise an in-memory cache. Never creates tables at runtime.
 * Env var NAMES only — values are never logged.
 * ============================================================================ */

const VER = 'v12.1.44';
const CACHE_TTL_MS = 90 * 86400000;
const MAX_LOOKUPS_PER_MIN = 3;
const LOOKUP_TIMEOUT_MS = 10000;
const PERSON_TYPES = ['FRANCHISE', 'CANDIDATE', 'STAFF', 'STUDENT', 'ALUMNI'];

function cleanStr(v) { return v == null ? '' : String(v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }

const STATE = {
  enabledOverride: null, // CMD toggle per revision; env decides by default
  queue: [],
  mem: new Map(),        // key `${type}:${ref}` → record
  lookupsWindow: [],     // timestamps of lookups in the last 60 s
  running: false
};

function isEnabledV12144(env = process.env) {
  if (STATE.enabledOverride === false) return false;
  const hasKey = Boolean(cleanStr(env.GEMINI_API_KEY) || cleanStr(env.GOOGLE_AI_API_KEY));
  if (STATE.enabledOverride === true) return hasKey;
  return env.SAMYAK_V12144_ENRICHMENT_ENABLED === '1' && hasKey;
}

/** Which person types a viewer may enrich. */
function allowedTypesForViewerV12144(v) {
  if (!v) return [];
  if (v.isEffectiveCmd) return PERSON_TYPES.slice();
  const out = new Set();
  if (v.isFranchiseTeam) out.add('FRANCHISE');
  if (v.isHr) { out.add('CANDIDATE'); out.add('STAFF'); }
  if (v.isPlacement || /placement/i.test(cleanStr(v.role))) { out.add('STUDENT'); out.add('ALUMNI'); }
  return Array.from(out);
}

function resolveViewer(req, deps) {
  const real = cleanLow(req && req.samyakVerifiedEmail);
  if (!real || !real.includes('@')) return null;
  const asEmail = cleanLow(req.headers && req.headers['x-samyak-user']) || real;
  try { return deps.samyakV700.classifyViewerAccessV700(asEmail, '', real); } catch (_e) { return null; }
}

function cacheKey(type, ref) { return `${type}:${cleanStr(ref).toUpperCase()}`; }

function rateOk(nowMs) {
  STATE.lookupsWindow = STATE.lookupsWindow.filter(t => nowMs - t < 60000);
  return STATE.lookupsWindow.length < MAX_LOOKUPS_PER_MIN;
}

async function pgTable(pool) {
  if (!pool || typeof pool.query !== 'function') return false;
  try { return Boolean((await pool.query(`SELECT to_regclass('people_public_enrichment') AS t`)).rows[0].t); } catch (_e) { return false; }
}

async function readCached(pool, type, ref) {
  const k = cacheKey(type, ref);
  const m = STATE.mem.get(k);
  if (m && Date.parse(m.expiresAt) > Date.now()) return m;
  if (await pgTable(pool)) {
    try {
      const r = await pool.query(
        `SELECT * FROM people_public_enrichment WHERE person_type = $1 AND person_ref = $2 AND expires_at > NOW() LIMIT 1`, [type, cleanStr(ref).toUpperCase()]);
      if (r.rows[0]) return projectRow(r.rows[0]);
    } catch (_e) { /* fail-open */ }
  }
  return null;
}

function projectRow(r) {
  return {
    enrichmentId: r.enrichment_id, personType: r.person_type, personRef: r.person_ref, displayName: r.display_name, status: r.status,
    headline: r.headline, currentOrg: r.current_org, currentRole: r.current_role, location: r.location,
    skills: r.skills || [], publicLinks: r.public_links || [], summary: r.summary, confidence: Number(r.confidence || 0),
    completedAt: r.completed_at, expiresAt: r.expires_at instanceof Date ? r.expires_at.toISOString() : r.expires_at
  };
}

async function writeRecord(pool, rec) {
  STATE.mem.set(cacheKey(rec.personType, rec.personRef), rec);
  if (!(await pgTable(pool))) return;
  try {
    await pool.query(
      `INSERT INTO people_public_enrichment (enrichment_id, person_type, person_ref, display_name, query_hint, status, headline, current_org,
          current_role, location, skills, public_links, summary, confidence, model, error, requested_by, completed_at, expires_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,$12::jsonb,$13,$14,$15,$16,$17,$18,$19)
       ON CONFLICT (person_type, person_ref) DO UPDATE SET status = EXCLUDED.status, headline = EXCLUDED.headline,
          current_org = EXCLUDED.current_org, current_role = EXCLUDED.current_role, location = EXCLUDED.location,
          skills = EXCLUDED.skills, public_links = EXCLUDED.public_links, summary = EXCLUDED.summary,
          confidence = EXCLUDED.confidence, model = EXCLUDED.model, error = EXCLUDED.error,
          completed_at = EXCLUDED.completed_at, expires_at = EXCLUDED.expires_at`,
      [rec.enrichmentId, rec.personType, cleanStr(rec.personRef).toUpperCase(), rec.displayName, rec.queryHint || '', rec.status,
        rec.headline || '', rec.currentOrg || '', rec.currentRole || '', rec.location || '', JSON.stringify(rec.skills || []),
        JSON.stringify(rec.publicLinks || []), rec.summary || '', Math.max(0, Math.min(1, Number(rec.confidence || 0))), rec.model || '',
        cleanStr(rec.error).slice(0, 300), rec.requestedBy || '', rec.completedAt || null, rec.expiresAt]);
  } catch (e) {
    console.error('[V12144_ENRICH_PG_WRITE_FAIL_OPEN]', e && e.message);
  }
}

function extractJson(text) {
  const s = cleanStr(text);
  const a = s.indexOf('{');
  const b = s.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  try { return JSON.parse(s.slice(a, b + 1)); } catch (_e) { return null; }
}

/** Gemini + Google Search grounding over public web pages. Injected `fetchImpl` for tests. */
async function lookupPublicProfile(job, opts = {}) {
  const env = opts.env || process.env;
  const key = cleanStr(env.GEMINI_API_KEY) || cleanStr(env.GOOGLE_AI_API_KEY);
  if (!key) throw new Error('NO_KEY');
  const model = cleanStr(env.GEMINI_ENRICHMENT_MODEL) || 'gemini-2.5-flash';
  const fetchImpl = opts.fetchImpl || globalThis.fetch;
  const prompt = [
    'Using ONLY publicly accessible web pages (no login-walled pages, no LinkedIn scraping), find the most likely public professional profile for:',
    `Name: ${job.displayName}`,
    job.queryHint ? `Context: ${job.queryHint}` : '',
    'If you are not confident it is the same person, return confidence below 0.5 and leave fields empty.',
    'Reply with ONE JSON object only: {"headline":"","currentOrg":"","currentRole":"","location":"","skills":[],"publicLinks":[{"url":"","title":""}],"summary":"","confidence":0}'
  ].filter(Boolean).join('\n');
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), LOOKUP_TIMEOUT_MS);
  try {
    const r = await fetchImpl(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], tools: [{ google_search: {} }], generationConfig: { temperature: 0.1, maxOutputTokens: 800 } }),
      signal: ctrl.signal
    });
    if (!r.ok) throw new Error(`HTTP_${r.status}`);
    const d = await r.json();
    const text = (((d.candidates || [])[0] || {}).content || {}).parts ? d.candidates[0].content.parts.map(p => p.text || '').join('') : '';
    const j = extractJson(text) || {};
    const links = Array.isArray(j.publicLinks) ? j.publicLinks : [];
    return {
      model,
      headline: cleanStr(j.headline).slice(0, 200), currentOrg: cleanStr(j.currentOrg).slice(0, 160), currentRole: cleanStr(j.currentRole).slice(0, 160),
      location: cleanStr(j.location).slice(0, 120), skills: (Array.isArray(j.skills) ? j.skills : []).map(cleanStr).filter(Boolean).slice(0, 15),
      publicLinks: links.map(l => ({ url: cleanStr(l && l.url).slice(0, 400), title: cleanStr(l && l.title).slice(0, 160) }))
        .filter(l => /^https:\/\//i.test(l.url) && !/linkedin\.com\/(in|pub)\//i.test(l.url)).slice(0, 6),
      summary: cleanStr(j.summary).slice(0, 800), confidence: Math.max(0, Math.min(1, Number(j.confidence) || 0))
    };
  } finally { clearTimeout(t); }
}

async function drainOnce(getPool, opts = {}) {
  if (STATE.running) return { ran: 0 };
  STATE.running = true;
  let ran = 0;
  try {
    while (STATE.queue.length && rateOk(Date.now())) {
      const job = STATE.queue.shift();
      STATE.lookupsWindow.push(Date.now());
      ran++;
      const base = { enrichmentId: job.enrichmentId, personType: job.personType, personRef: job.personRef, displayName: job.displayName, queryHint: job.queryHint, requestedBy: job.requestedBy };
      let rec;
      try {
        const out = await lookupPublicProfile(job, opts);
        rec = Object.assign(base, out, { status: out.confidence >= 0.5 ? 'DONE' : 'NO_MATCH', completedAt: new Date().toISOString(), expiresAt: new Date(Date.now() + CACHE_TTL_MS).toISOString() });
      } catch (e) {
        // fail-open: record the failure with a short TTL so a retry is possible tomorrow
        rec = Object.assign(base, { status: 'FAILED', error: cleanStr(e && e.message).slice(0, 120), completedAt: new Date().toISOString(), expiresAt: new Date(Date.now() + 86400000).toISOString() });
      }
      await writeRecord(getPool(), rec);
    }
  } finally { STATE.running = false; }
  return { ran, remaining: STATE.queue.length };
}

function mountV12144PublicEnrichmentRoutes(app, deps) {
  const getPool = () => (typeof deps.getPool === 'function' ? deps.getPool() : null);

  app.post('/api/v12144/enrichment/request', async (req, res) => {
    const v = resolveViewer(req, deps);
    if (!v) return res.status(401).json({ ok: false, error: 'Sign in required.' });
    const b = req.body || {};
    const type = cleanStr(b.personType).toUpperCase();
    const ref = cleanStr(b.personRef).slice(0, 80);
    if (!PERSON_TYPES.includes(type) || !ref) return res.status(400).json({ ok: false, error: 'personType and personRef are required.' });
    if (!allowedTypesForViewerV12144(v).includes(type)) {
      return res.status(403).json({ ok: false, code: 'ENRICHMENT_FORBIDDEN_V12144', error: `Your role cannot enrich ${type} profiles.` });
    }
    if (!isEnabledV12144()) return res.json({ ok: true, enabled: false, status: 'DISABLED', note: 'Public profile enrichment is switched off (kill switch).' });
    const k = cacheKey(type, ref);
    const mem = STATE.mem.get(k);
    if (mem && Date.parse(mem.expiresAt) > Date.now() && mem.status !== 'QUEUED') return res.json({ ok: true, enabled: true, cached: true, item: mem });
    if (!STATE.queue.some(j => cacheKey(j.personType, j.personRef) === k)) {
      if (STATE.queue.length >= 200) return res.status(429).json({ ok: false, error: 'Enrichment queue is full; try later.' });
      const job = {
        enrichmentId: `PPE-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, personType: type, personRef: ref,
        displayName: cleanStr(b.displayName).slice(0, 120), queryHint: cleanStr(b.queryHint).slice(0, 160), requestedBy: cleanLow(v.email)
      };
      STATE.queue.push(job);
      STATE.mem.set(k, Object.assign({}, job, { status: 'QUEUED', expiresAt: new Date(Date.now() + 600000).toISOString() }));
    }
    setImmediate(() => { drainOnce(getPool).catch(() => {}); });
    return res.status(202).json({ ok: true, enabled: true, status: 'QUEUED', position: STATE.queue.length });
  });

  app.get('/api/v12144/enrichment/:personType/:personRef', async (req, res) => {
    const v = resolveViewer(req, deps);
    if (!v) return res.status(401).json({ ok: false, error: 'Sign in required.' });
    const type = cleanStr(req.params.personType).toUpperCase();
    if (!allowedTypesForViewerV12144(v).includes(type)) return res.status(403).json({ ok: false, code: 'ENRICHMENT_FORBIDDEN_V12144', error: 'Forbidden.' });
    const item = await readCached(getPool(), type, req.params.personRef).catch(() => null);
    return res.json({ ok: true, enabled: isEnabledV12144(), item: item || (STATE.mem.get(cacheKey(type, req.params.personRef)) || null) });
  });

  app.post('/api/v12144/enrichment/settings', (req, res) => {
    const v = resolveViewer(req, deps);
    if (!v || !v.isEffectiveCmd) return res.status(403).json({ ok: false, code: 'ENRICHMENT_TOGGLE_CMD_ONLY_V12144', error: 'Only CMD can toggle enrichment.' });
    const en = req.body && req.body.enabled;
    STATE.enabledOverride = en === true ? true : (en === false ? false : null);
    return res.json({ ok: true, enabled: isEnabledV12144(), override: STATE.enabledOverride });
  });

  return { version: VER };
}

module.exports = {
  VER_V12144_ENRICHMENT: VER,
  CACHE_TTL_MS,
  MAX_LOOKUPS_PER_MIN,
  LOOKUP_TIMEOUT_MS,
  isEnabledV12144,
  allowedTypesForViewerV12144,
  lookupPublicProfile,
  drainOnce,
  mountV12144PublicEnrichmentRoutes,
  __STATE_V12144_ENRICHMENT: STATE
};
