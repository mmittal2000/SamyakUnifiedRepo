'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.69 (Gate 188) — Voice AI Studio · 1-at-a-time AI calls · Hiring tasks · Kanha follow-ups
 *
 *  P1  🎙️ Voice AI Studio (Right-Edge Dock → one click): 4 Bolna agents (Priya / Riya / Meera / Ananya), desk-scoped
 *      (the v12.1.62 practice desk map is the only source), text + browser-voice practice on the agent's real Bolna system
 *      prompt (latest snapshot) + Samyak brain pack + taught Q&As (Gemini; never dials a phone), per-turn 👍 / 👎 + issue
 *      tag (Tone · Accuracy · Fees · Branch · Script), ✏️ Teach Better Reply → bolna_taught_qa (active on the next turn,
 *      author + time, soft delete / restore), Sync to Live Bolna Agent (CMD / desk lead; snapshot first, marked block).
 *      Partners (Arpita's JV centers included) → 403 on every Studio API.
 *  P2  Bolna calling policy: manual single calls are 1-at-a-time per person (409 while one is live, 10-min timeout);
 *      Bulk / Batch / Top-25 and Auto-Pilot are paused by default (setting `bolna_bulk_autopilot` absent = paused);
 *      only CMD can lift the pause; non-CMD → 403. The v12.1.61 caller attribution stays on every call row.
 *  P3  Hiring → Tasks shows Hiring tasks only (?dept=HIRING); trainer-assignment flags (FLG-FAC-*) never default to CMD
 *      (same counsellor's known email → staff directory → Academic Supervisor); Gate-1 fields + playbook; Partner
 *      Support L1 (Priyanka) / L2 (Girish) queue with SLA.
 *  P4  श्री कान्हा जी 🦚🪈 proactive follow-ups: a resolved helpdesk ticket gets an in-portal bubble (kanha_proactive_followups)
 *      and a guided e-mail (queued in samyak_v12166_email_outbox; never blocks resolution when no mail secret exists).
 *  P5  index.js pool guard read detection (leading comments) + client error handlers + shared / cached counts (memoV12169).
 *  P6  PLACEMENTS_PUBLIC_INDEX_ENABLED (default false) read by the v9.9.0 placements router (meta robots, X-Robots-Tag,
 *      robots.txt); /vault is always noindex + 403. Jobs modals close on backdrop click (client).
 *  Every /api/v12169/* route is 401 signed out.
 * ============================================================================
 */

const VER_V12169 = 'v12.1.69';
const GATE_V12169 = 188;
const BOLNA_API_V12169 = 'https://api.bolna.ai';
const CALL_LOCK_MINUTES_V12169 = 10;
const ISSUE_TAGS_V12169 = Object.freeze(['Tone', 'Accuracy', 'Fees', 'Branch', 'Script']);
const TAUGHT_BLOCK_START_V12169 = '### SAMYAK TAUGHT Q&A (Voice AI Studio) — START';
const TAUGHT_BLOCK_END_V12169 = '### SAMYAK TAUGHT Q&A (Voice AI Studio) — END';
const ACADEMIC_SUPERVISOR_NAME_V12169 = 'Monika Sain';

/** Studio desk key (v12.1.62 public key) → persona facts. Desk numbers as given by CMD for v12.1.69. */
const STUDIO_AGENTS_V12169 = Object.freeze({
  franchise: Object.freeze({ desk: 'franchise', persona: 'Priya', role: 'Franchise Sales', deskNumber: '+917965862944', fleetDesk: 'franchise' }),
  student_leads: Object.freeze({ desk: 'student_leads', persona: 'Riya', role: 'Student Leads', deskNumber: '+917965863100', fleetDesk: 'student_lead' }),
  alumni: Object.freeze({ desk: 'alumni', persona: 'Meera', role: 'Alumni & Students', deskNumber: '+917965863044', fleetDesk: 'student_alumni' }),
  support: Object.freeze({ desk: 'support', persona: 'Ananya', role: 'Student Support & Hiring', deskNumber: '+917965863044', fleetDesk: 'student_support' })
});
const STUDIO_DESK_KEYS_V12169 = Object.freeze(Object.keys(STUDIO_AGENTS_V12169));

function cleanStr(v) { return v == null ? '' : String(v).replace(/\u0000/g, '').trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function num(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }
function hasPool(p) { return Boolean(p && typeof p.query === 'function'); }
function cmdEmailV12169() { return ['mmittal', '2000', '@', 'gmail.com'].join(''); }
const deny = (res, status, code, error) => res.status(status).json({ ok: false, code, error });

// ============================================================================
// P5 — pool guard cap, client error handler, shared / cached reads
// ============================================================================
/** Strips leading block (/* … *\/) and line (-- …) comments. Pure. */
function stripLeadingSqlCommentsV12169(sql) {
  let s = String(sql || '');
  for (let i = 0; i < 20; i++) {
    const t = s.replace(/^\s+/, '');
    if (t.startsWith('/*')) { const e = t.indexOf('*/'); if (e < 0) return ''; s = t.slice(e + 2); continue; }
    if (t.startsWith('--')) { const e = t.indexOf('\n'); s = e < 0 ? '' : t.slice(e + 1); continue; }
    return t;
  }
  return s;
}
const HEAVY_READ_RE_V12169 = /v_canonical_student_fee_ledger|student_fee_parity|financial_ledger_immutable|mumbai_certificates_v34\s+c\s+JOIN|pct_paid_corruption_count|normalized_v751|samyak:heavy-read/i;
/**
 * Pure: the index.js pool guard cap (ms). Unchanged for untagged SQL (heavy read 6.5 s · read 2.2 s · other 5 s).
 * A read behind a leading comment is now recognised: heavy marker → 6.5 s; otherwise it keeps the 5 s it always had.
 */
function poolCapMsV12169(sqlStr) {
  const raw = String(sqlStr || '');
  const body = stripLeadingSqlCommentsV12169(raw);
  const tagged = body.length !== raw.replace(/^\s+/, '').length;
  const isRead = /^(SELECT|WITH)\b/i.test(body);
  if (isRead && HEAVY_READ_RE_V12169.test(raw)) return 6500;
  if (isRead && !tagged) return 2200;
  return 5000;
}
/** One 'error' listener per physical pg connection; logs the SQLSTATE / kind only. Idempotent. */
function attachClientErrorHandlerV12169(client) {
  if (!client || typeof client.on !== 'function' || client.__samyakV12169ErrBound) return false;
  client.__samyakV12169ErrBound = true;
  client.on('error', (err) => {
    const kind = (err && err.code) || (/terminat|reset|closed/i.test(String(err && err.message)) ? 'CONNECTION_LOST' : 'n/a');
    console.warn('[PG Client Error — Caught Safely v12.1.69]', kind);
  });
  return true;
}

const MEMO_V12169 = new Map();
const MEMO_MAX_V12169 = 400;
/**
 * Shared + cached async read: identical concurrent calls share one promise; a fresh value is kept ttlMs; when a refresh
 * fails, the last good value is returned (`stale: true`). Never caches a failure.
 */
async function memoV12169(key, ttlMs, fn) {
  const now = Date.now();
  let ent = MEMO_V12169.get(key);
  if (ent && ent.has && now - ent.at < ttlMs) return { value: ent.value, cached: true };
  if (ent && ent.pending) {
    try { return { value: await ent.pending, shared: true }; } catch (e) { if (ent.has) return { value: ent.value, stale: true }; throw e; }
  }
  if (!ent) { ent = { has: false, value: undefined, at: 0, pending: null }; MEMO_V12169.set(key, ent); }
  const p = Promise.resolve().then(fn);
  ent.pending = p;
  try {
    const v = await p;
    ent.value = v; ent.has = true; ent.at = Date.now();
    return { value: v };
  } catch (e) {
    if (ent.has) return { value: ent.value, stale: true };
    throw e;
  } finally {
    if (ent.pending === p) ent.pending = null;
    if (MEMO_V12169.size > MEMO_MAX_V12169) {
      const oldest = Array.from(MEMO_V12169.entries()).filter(([, x]) => !x.pending).sort((a, b) => a[1].at - b[1].at).slice(0, MEMO_V12169.size - MEMO_MAX_V12169);
      for (const [k] of oldest) MEMO_V12169.delete(k);
    }
  }
}
function memoClearV12169(prefix) { for (const k of Array.from(MEMO_V12169.keys())) if (!prefix || k.startsWith(prefix)) MEMO_V12169.delete(k); }

// ============================================================================
// Schema (new tables only — no ALTER on a live table; the release run applies the same SQL from migrations/v12169)
// ============================================================================
const DDL_V12169 = Object.freeze([
  `CREATE TABLE IF NOT EXISTS samyak_v12169_settings (
     setting_key TEXT PRIMARY KEY, value_json JSONB NOT NULL DEFAULT '{}'::jsonb, updated_by TEXT NOT NULL DEFAULT '', updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`,
  `CREATE TABLE IF NOT EXISTS bolna_taught_qa (
     id BIGSERIAL PRIMARY KEY, desk TEXT NOT NULL, agent_id TEXT NOT NULL DEFAULT '', question TEXT NOT NULL, ideal_reply TEXT NOT NULL,
     lang TEXT NOT NULL DEFAULT 'hi', source_feedback_id BIGINT, taught_by_name TEXT NOT NULL DEFAULT '', taught_by_email TEXT NOT NULL DEFAULT '',
     active BOOLEAN NOT NULL DEFAULT TRUE, deleted_by TEXT NOT NULL DEFAULT '', deleted_at TIMESTAMPTZ, synced_at TIMESTAMPTZ, synced_by TEXT NOT NULL DEFAULT '',
     created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`,
  `CREATE INDEX IF NOT EXISTS idx_v12169_taught_desk ON bolna_taught_qa (desk, active, created_at DESC)`,
  `CREATE TABLE IF NOT EXISTS bolna_agent_feedback (
     id BIGSERIAL PRIMARY KEY, desk TEXT NOT NULL, agent_id TEXT NOT NULL DEFAULT '', session_id TEXT NOT NULL DEFAULT '', turn_no INT NOT NULL DEFAULT 0,
     user_text TEXT NOT NULL DEFAULT '', agent_reply TEXT NOT NULL DEFAULT '', verdict TEXT NOT NULL CHECK (verdict IN ('GOOD', 'NEEDS_FIX')),
     issue_tag TEXT NOT NULL DEFAULT '', note TEXT NOT NULL DEFAULT '', taught_qa_id BIGINT, tester_name TEXT NOT NULL DEFAULT '', tester_email TEXT NOT NULL DEFAULT '',
     created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`,
  `CREATE INDEX IF NOT EXISTS idx_v12169_agent_feedback ON bolna_agent_feedback (desk, created_at DESC)`,
  `CREATE TABLE IF NOT EXISTS samyak_v12169_ai_call_locks (
     user_email TEXT PRIMARY KEY, user_name TEXT NOT NULL DEFAULT '', desk TEXT NOT NULL DEFAULT '', ref TEXT NOT NULL DEFAULT '',
     acquired_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), expires_at TIMESTAMPTZ NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS kanha_proactive_followups (
     id BIGSERIAL PRIMARY KEY, followup_key TEXT NOT NULL UNIQUE, recipient_email TEXT NOT NULL, recipient_name TEXT NOT NULL DEFAULT '',
     source_type TEXT NOT NULL DEFAULT '', source_ref TEXT NOT NULL DEFAULT '', title TEXT NOT NULL DEFAULT '', summary TEXT NOT NULL DEFAULT '',
     open_link TEXT NOT NULL DEFAULT '', email_outbox_id BIGINT, status TEXT NOT NULL DEFAULT 'PENDING', shown_at TIMESTAMPTZ, dismissed_at TIMESTAMPTZ,
     created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`,
  `CREATE INDEX IF NOT EXISTS idx_v12169_followups_recipient ON kanha_proactive_followups (recipient_email, status, created_at DESC)`,
  `CREATE TABLE IF NOT EXISTS samyak_v12169_flag_reroutes (
     task_id TEXT PRIMARY KEY, from_email TEXT NOT NULL DEFAULT '', from_name TEXT NOT NULL DEFAULT '', to_email TEXT NOT NULL, to_name TEXT NOT NULL DEFAULT '',
     rule TEXT NOT NULL DEFAULT '', rerouted_by TEXT NOT NULL DEFAULT '', rerouted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), undone_at TIMESTAMPTZ)`
]);
const SCHEMA_V12169 = { done: false, pending: null, errors: [] };
async function ensureSchemaV12169(pool) {
  if (!hasPool(pool) || SCHEMA_V12169.done) return SCHEMA_V12169;
  // A failed attempt is retried at most once a minute (never a DDL storm from every request); errors are per attempt.
  if (!SCHEMA_V12169.pending && Date.now() - (SCHEMA_V12169.lastTry || 0) < 60000) return SCHEMA_V12169;
  if (!SCHEMA_V12169.pending) {
    SCHEMA_V12169.lastTry = Date.now();
    SCHEMA_V12169.errors = [];
    SCHEMA_V12169.pending = (async () => {
      const r = await pool.query(`/*q:v12169-schema*/ SELECT COUNT(*)::int AS n FROM information_schema.tables WHERE table_schema = ANY (current_schemas(false))
        AND table_name IN ('samyak_v12169_settings','bolna_taught_qa','bolna_agent_feedback','samyak_v12169_ai_call_locks','kanha_proactive_followups','samyak_v12169_flag_reroutes')`).catch(() => null);
      if (!(r && r.rows && num(r.rows[0].n) === 6)) {
        for (const s of DDL_V12169) await pool.query(s).catch((e) => SCHEMA_V12169.errors.push(cleanStr(e && (e.code || e.message)).slice(0, 80)));
      }
      SCHEMA_V12169.done = SCHEMA_V12169.errors.length === 0;
    })().finally(() => { SCHEMA_V12169.pending = null; });
  }
  await SCHEMA_V12169.pending;
  return SCHEMA_V12169;
}
async function settingV12169(pool, key, dflt) {
  try {
    const r = await pool.query(`SELECT value_json FROM samyak_v12169_settings WHERE setting_key = $1`, [key]);
    return r.rows && r.rows[0] ? Object.assign({}, dflt || {}, r.rows[0].value_json || {}) : Object.assign({}, dflt || {});
  } catch (_e) { return Object.assign({}, dflt || {}); }
}
async function putSettingV12169(pool, key, value, actor) {
  await pool.query(`INSERT INTO samyak_v12169_settings (setting_key, value_json, updated_by, updated_at) VALUES ($1, $2::jsonb, $3, NOW())
    ON CONFLICT (setting_key) DO UPDATE SET value_json = EXCLUDED.value_json, updated_by = EXCLUDED.updated_by, updated_at = NOW()`, [key, JSON.stringify(value || {}), cleanStr(actor)]);
}

// ============================================================================
// Identity
// ============================================================================
function v12162() { return require('./samyak_v12162_release_engine'); }
function identityV12169(req, deps) {
  try { return v12162().identityV12162(req, deps.samyakV700); } catch (_e) { return null; }
}
function rosterMemberV12169(email) {
  try { return require('./samyak_v854_franchise_meritto_b2b_crm_engine').resolveStrictFiveRosterMemberV12126(email); } catch (_e) { return null; }
}
/** Known JV logins (single sources: v1040 Arpita JV login). Read lazily; empty on any error. */
function jvLoginsV12169() {
  const out = new Set();
  try { const e = cleanLow(require('./samyak_v1040_verified_issues_access_and_leads_intel_engine').ARPITA_JV_LOGIN_V1040); if (e) out.add(e); } catch (_e) { /* none */ }
  return out;
}
/** True when every branch this identity may see is an Arpita JV centre or one of Mamta's franchise centres (her
 *  owner-group wall; v12.1.77: Mamta = franchise, not JV) in the Branch Master. */
function jvBranchScopedV12169(id) {
  const list = (id && id.raw && Array.isArray(id.raw.allowedBranches)) ? id.raw.allowedBranches.map(cleanStr).filter(Boolean) : [];
  if (!list.length || (id.raw && id.raw.canViewAllBranches)) return false;
  try {
    const bm = require('./samyak_v12163_branch_master');
    return list.every((b) => bm.isArpitaJvV12163(b) || bm.isMamtaGroupV12177(b));
  } catch (_e) { return false; }
}
/**
 * Partner / JV firewall (fail closed): Partner flags (Arpita, Mamta, Franchise-scoped), a known JV login (effective or
 * real identity), or an account whose branches are all JV centres in the Branch Master. CMD on its own identity never.
 */
function jvOrPartnerV12169(id) {
  if (!id) return true;
  if (id.isCmd) return false;
  if (id.isPartner) return true;
  const jv = jvLoginsV12169();
  if (jv.has(cleanLow(id.email)) || jv.has(cleanLow(id.realEmail))) return true;
  if (id.raw && (id.raw.isArpita || id.raw.isMamta || id.raw.isPartner)) return true;
  return jvBranchScopedV12169(id);
}
/** Desks this identity may open in the Studio (v12.1.62 practice map; Partners / JV none). */
function studioDesksForV12169(id) {
  if (!id || jvOrPartnerV12169(id)) return [];
  try { return v12162().practiceDesksForV12162(id, rosterMemberV12169(id.email)).filter((d) => STUDIO_DESK_KEYS_V12169.includes(d)); } catch (_e) { return id.isCmd ? STUDIO_DESK_KEYS_V12169.slice() : []; }
}
/** CMD or the desk lead (Sub-Admins for Support; franchise lead managers Dev / Komal for Franchise) may sync to live. */
function canSyncDeskV12169(id, desk) {
  if (!id || jvOrPartnerV12169(id) || !id.sameIdentity) return false;
  if (id.isCmd) return true;
  if (id.isSubAdmin && (desk === 'support' || desk === 'student_leads' || desk === 'alumni')) return true;
  if (desk === 'franchise') {
    try { const acl = require('./samyak_v854_franchise_meritto_b2b_crm_engine').resolveFranchiseB2bAclV854({ email: id.email }); return Boolean(acl && acl.allowed && acl.canBulkManage); } catch (_e) { return false; }
  }
  return false;
}

// ============================================================================
// P1 — Voice AI Studio
// ============================================================================
function agentIdForDeskV12169(desk) { try { return v12162().PRACTICE_DESKS_V12162[desk].agentId; } catch (_e) { return ''; } }
/** Pure: the first system prompt found in a Bolna agent GET / snapshot. */
function systemPromptOfV12169(agentJson) {
  const flat = (() => { try { return require('./samyak_v12161_release_engine').flatAgentV12161(agentJson); } catch (_e) { return agentJson || {}; } })();
  const prompts = flat && flat.agent_prompts;
  if (!prompts || typeof prompts !== 'object') return '';
  for (const k of Object.keys(prompts).sort()) { const sp = prompts[k] && prompts[k].system_prompt; if (cleanStr(sp)) return String(sp); }
  return '';
}
/** Pure: a one-line summary of a long system prompt (first meaningful sentence). */
function promptSummaryV12169(sp) {
  const lines = String(sp || '').split(/\n+/).map((l) => l.replace(/^#+\s*/, '').trim()).filter((l) => l.length > 20 && !/^(role|rules?|context)$/i.test(l));
  const first = lines[0] || '';
  return first.length > 220 ? `${first.slice(0, 217)}…` : first;
}
/** Pure: text block of taught Q&As (newest wins on equal questions), for the practice prompt and the live sync. */
function taughtBlockV12169(rows, max = 40) {
  const seen = new Set(); const out = [];
  for (const r of rows || []) {
    const qk = cleanLow(r.question).replace(/\s+/g, ' ');
    if (!qk || seen.has(qk)) continue;
    seen.add(qk);
    out.push(`Q: ${cleanStr(r.question).slice(0, 300)}\nIdeal reply: ${cleanStr(r.ideal_reply || r.idealReply).slice(0, 900)}`);
    if (out.length >= max) break;
  }
  return out.join('\n\n');
}
/** Pure: replace (or append) the marked taught block inside a system prompt. Text outside the markers is untouched. */
function withTaughtBlockV12169(sp, block) {
  const s = String(sp || '');
  const re = new RegExp(`\\n*${TAUGHT_BLOCK_START_V12169.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s\\S]*?${TAUGHT_BLOCK_END_V12169.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\n*`);
  const base = s.replace(re, '\n').replace(/\s+$/, '');
  if (!cleanStr(block)) return base;
  return `${base}\n\n${TAUGHT_BLOCK_START_V12169}\nWhen a caller asks one of these, answer in this approved way (same meaning, natural words):\n\n${block}\n${TAUGHT_BLOCK_END_V12169}\n`;
}
const BRAIN_PACK_V12169 = [
  'Samyak Computer Classes — 150+ branches, established 2013.',
  'Never offer or mention a "demo class". Invite for a 1-on-1 Expert Career Consultation at the branch instead.',
  'Retail / student helpline: 9.105.106.105. Franchise enquiries only: 74138.50777 or 74138.10777 — never mix them.',
  'Quote fees only from the official 2026 fee schedule; if unsure, say the branch counsellor will confirm the exact fee.',
  'Speak natural Hinglish (Devanagari Hindi or English as the caller prefers); short, warm, polite sentences.',
  'This is a PRACTICE conversation with a Samyak staff member playing the caller. Stay in character as the agent.'
].join('\n');

async function latestPromptV12169(pool, desk) {
  const fleet = STUDIO_AGENTS_V12169[desk] && STUDIO_AGENTS_V12169[desk].fleetDesk;
  const r = await memoV12169(`v12169-prompt|${desk}`, 10 * 60000, async () => {
    const q = await pool.query(`/*q:v12169-prompt*/ SELECT snapshot_json, created_at FROM samyak_v12161_bolna_agent_snapshots WHERE desk = $1 OR agent_id = $2 ORDER BY created_at DESC LIMIT 1`, [fleet, agentIdForDeskV12169(desk)]);
    const row = q.rows && q.rows[0];
    return { prompt: row ? systemPromptOfV12169(row.snapshot_json) : '', at: row ? row.created_at : null };
  }).catch(() => ({ value: { prompt: '', at: null } }));
  return r.value;
}
async function activeTaughtV12169(pool, desk, limit = 40) {
  const r = await pool.query(`/*q:v12169-taught*/ SELECT id, question, ideal_reply, lang, taught_by_name, created_at FROM bolna_taught_qa WHERE desk = $1 AND active ORDER BY created_at DESC LIMIT $2`, [desk, limit]);
  return r.rows || [];
}

async function fetchGcpTokenV12169() {
  try {
    const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 1500);
    const r = await fetch('http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token', { headers: { 'Metadata-Flavor': 'Google' }, signal: ctrl.signal });
    clearTimeout(t);
    if (!r.ok) return '';
    const j = await r.json(); return cleanStr(j && j.access_token);
  } catch (_e) { return ''; }
}
/** Gemini text turn (Vertex first, API key second). Returns { ok, text, provider }. Injectable for tests. */
async function geminiTurnV12169({ systemPrompt, history, text }, io = {}) {
  const contents = [];
  for (const h of (history || []).slice(-12)) {
    const role = h && h.role === 'agent' ? 'model' : 'user';
    const t = cleanStr(h && h.text).slice(0, 1200);
    if (t) contents.push({ role, parts: [{ text: t }] });
  }
  contents.push({ role: 'user', parts: [{ text: cleanStr(text).slice(0, 1200) }] });
  const body = { systemInstruction: { parts: [{ text: systemPrompt }] }, contents, generationConfig: { temperature: 0.5, maxOutputTokens: 400 } };
  const post = io.post || (async (url, headers, b) => {
    const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 12000);
    try { const r = await fetch(url, { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, headers), body: JSON.stringify(b), signal: ctrl.signal }); return { status: r.status, json: await r.json().catch(() => null) }; } finally { clearTimeout(t); }
  });
  const proj = cleanStr(process.env.GOOGLE_CLOUD_PROJECT || 'samyak-one-portal');
  const eps = [];
  const tok = io.token !== undefined ? io.token : await fetchGcpTokenV12169();
  if (tok) eps.push({ provider: 'vertex-gemini-2.5-flash', url: `https://aiplatform.googleapis.com/v1/projects/${encodeURIComponent(proj)}/locations/global/publishers/google/models/gemini-2.5-flash:generateContent`, headers: { Authorization: `Bearer ${tok}`, 'x-goog-user-project': proj } });
  const key = cleanStr(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY);
  if (key) eps.push({ provider: 'gemini-2.5-flash-api', url: `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(key)}`, headers: {} });
  for (const ep of eps) {
    try {
      const r = await post(ep.url, ep.headers, body);
      const parts = r && r.json && r.json.candidates && r.json.candidates[0] && r.json.candidates[0].content && r.json.candidates[0].content.parts;
      const out = Array.isArray(parts) ? parts.filter((p) => p && !p.thought && cleanStr(p.text)).map((p) => cleanStr(p.text)).join(' ').trim() : '';
      if (out) return { ok: true, text: out, provider: ep.provider };
    } catch (_e) { /* next provider */ }
  }
  return { ok: false, text: '', provider: eps.length ? 'unavailable' : 'not-configured' };
}

/** Pure: exact / near-exact taught match for the caller's line (taught answers win immediately). */
function taughtMatchV12169(rows, text) {
  const norm = (s) => cleanLow(s).replace(/[^a-z0-9ऀ-ॿ]+/gu, ' ').trim();
  const t = norm(text);
  if (!t) return null;
  const tw = new Set(t.split(' ').filter((w) => w.length >= 3));
  let best = null; let bestSc = 0;
  for (const r of rows || []) {
    const q = norm(r.question);
    if (!q) continue;
    if (q === t) return r;
    const qw = q.split(' ').filter((w) => w.length >= 3);
    if (!qw.length || !tw.size) continue;
    const hit = qw.filter((w) => tw.has(w)).length;
    const sc = hit / Math.max(qw.length, tw.size);
    if (sc > bestSc) { bestSc = sc; best = r; }
  }
  return bestSc >= 0.8 ? best : null;
}

async function bolnaHttpV12169(method, url, body, timeoutMs, io) {
  if (io && typeof io.http === 'function') return io.http(method, url, body);
  const key = cleanStr(process.env.BOLNA_API_KEY);
  if (!key) return { status: 0, json: null, error: 'BOLNA_API_KEY_MISSING' };
  const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), timeoutMs || 10000);
  try {
    const r = await fetch(url, { method, headers: Object.assign({ Authorization: `Bearer ${key}` }, body !== undefined ? { 'Content-Type': 'application/json' } : {}), body: body !== undefined ? JSON.stringify(body) : undefined, signal: ctrl.signal });
    const raw = await r.text().catch(() => '');
    let json = null; try { json = JSON.parse(raw); } catch (_e) { json = null; }
    return { status: r.status, json };
  } catch (e) { return { status: 0, json: null, error: cleanStr(e && (e.name === 'AbortError' ? 'timeout' : e.message)).slice(0, 120) }; } finally { clearTimeout(t); }
}

/** Sync taught Q&As into the live Bolna agent prompt: GET → snapshot → PUT (same body builder as v12.1.61) → re-GET verify. */
async function syncTaughtToLiveV12169(pool, desk, actor, io) {
  const agentId = agentIdForDeskV12169(desk);
  if (!agentId) return { ok: false, status: 400, error: 'Unknown desk.' };
  const rel61 = require('./samyak_v12161_release_engine');
  const g = await bolnaHttpV12169('GET', `${BOLNA_API_V12169}/v2/agent/${agentId}`, undefined, 10000, io);
  if (g.status !== 200 || !g.json) return { ok: false, status: 502, error: `Could not read the live agent (Bolna ${g.status || g.error || 'unreachable'}). Nothing changed.` };
  // The live agent is never changed without a restorable snapshot taken first.
  const snap = await pool.query(`INSERT INTO samyak_v12161_bolna_agent_snapshots (desk, agent_id, snapshot_json, taken_by, reason, created_at) VALUES ($1, $2, $3::jsonb, $4, 'v12169-taught-sync-before', NOW()) RETURNING snapshot_id`,
    [STUDIO_AGENTS_V12169[desk].fleetDesk, agentId, JSON.stringify(g.json), cleanStr(actor.email)]).catch(() => null);
  if (!(snap && snap.rows && snap.rows[0])) return { ok: false, status: 503, error: 'Could not save a snapshot of the live agent first. Nothing changed.' };
  const taught = await activeTaughtV12169(pool, desk, 40);
  const flat = rel61.flatAgentV12161(g.json);
  const prompts = JSON.parse(JSON.stringify(flat.agent_prompts || {}));
  const keys = Object.keys(prompts).sort();
  if (!keys.length) return { ok: false, status: 502, error: 'The live agent returned no prompt. Nothing changed.' };
  const k = keys.find((x) => cleanStr(prompts[x] && prompts[x].system_prompt)) || keys[0];
  prompts[k] = Object.assign({}, prompts[k], { system_prompt: withTaughtBlockV12169(prompts[k].system_prompt, taughtBlockV12169(taught)) });
  const put = rel61.buildPutBodyV12161(STUDIO_AGENTS_V12169[desk].fleetDesk, Object.assign({}, flat, { agent_prompts: prompts }), flat.tasks, {});
  if (!put.body) return { ok: false, status: 409, error: `Not safe to update the live agent (${put.reason}). Nothing changed.` };
  const u = await bolnaHttpV12169('PUT', `${BOLNA_API_V12169}/v2/agent/${agentId}`, put.body, 20000, io);
  if (!(u.status >= 200 && u.status < 300)) return { ok: false, status: 502, error: `Bolna refused the update (${u.status || u.error}). The snapshot is kept; nothing changed.` };
  const v = await bolnaHttpV12169('GET', `${BOLNA_API_V12169}/v2/agent/${agentId}`, undefined, 10000, io);
  const verified = v.status === 200 && (taught.length ? systemPromptOfV12169(v.json).includes(TAUGHT_BLOCK_START_V12169) : !systemPromptOfV12169(v.json).includes(TAUGHT_BLOCK_START_V12169));
  if (taught.length) await pool.query(`UPDATE bolna_taught_qa SET synced_at = NOW(), synced_by = $2 WHERE desk = $1 AND active`, [desk, cleanStr(actor.email)]).catch(() => null);
  memoClearV12169(`v12169-prompt|${desk}`);
  return { ok: true, status: 200, desk, agentId, taughtSynced: taught.length, verified, snapshotId: snap.rows[0].snapshot_id };
}

// ============================================================================
// P2 — calling policy
// ============================================================================
/** Pause gate: absent setting = paused (default OFF). CMD lifts it with { paused:false }. */
async function bulkAutopilotPausedV12169(pool) {
  if (!hasPool(pool)) return true;
  const s = await memoV12169('v12169-bulk-pause', 15000, () => settingV12169(pool, 'bolna_bulk_autopilot', { paused: true })).catch(() => ({ value: { paused: true } }));
  return s.value.paused !== false;
}
const TERMINAL_CALL_RE_V12169 = /^(COMPLETED|BUSY|NO-ANSWER|FAILED|CALL-DISCONNECTED|CANCELED|CANCELLED|ERROR|CONFIG_REQUIRED|REJECTED|STOPPED)$/i;
/**
 * Acquire the per-person live-call lock. Returns { ok:true } or { ok:false, lock }. A lock ends when its call row
 * reaches a terminal status or after CALL_LOCK_MINUTES_V12169 (Bolna webhooks do not always arrive).
 */
async function acquireCallLockV12169(pool, actor, desk, ref) {
  const email = cleanLow(actor.email);
  const cur = await pool.query(`SELECT user_email, desk, ref, acquired_at, expires_at FROM samyak_v12169_ai_call_locks WHERE user_email = $1 AND expires_at > NOW()`, [email]);
  const lock = cur.rows && cur.rows[0];
  if (lock) {
    const done = await pool.query(`SELECT COALESCE(NULLIF(call_status, ''), status) AS st FROM samyak_v12138_bolna_calls
       WHERE LOWER(COALESCE(initiated_by_email, '')) = $1 AND created_at >= $2::timestamptz - INTERVAL '5 seconds' ORDER BY created_at DESC LIMIT 1`, [email, lock.acquired_at]).catch(() => ({ rows: [] }));
    const st = cleanStr(done.rows && done.rows[0] && done.rows[0].st);
    if (!st || !TERMINAL_CALL_RE_V12169.test(st)) return { ok: false, lock };
  }
  const r = await pool.query(`INSERT INTO samyak_v12169_ai_call_locks (user_email, user_name, desk, ref, acquired_at, expires_at)
      VALUES ($1, $2, $3, $4, NOW(), NOW() + make_interval(mins => $5))
    ON CONFLICT (user_email) DO UPDATE SET user_name = EXCLUDED.user_name, desk = EXCLUDED.desk, ref = EXCLUDED.ref, acquired_at = NOW(), expires_at = EXCLUDED.expires_at
      WHERE samyak_v12169_ai_call_locks.expires_at <= NOW() OR $6::boolean
    RETURNING user_email`, [email, cleanStr(actor.name), cleanStr(desk), cleanStr(ref).slice(0, 80), CALL_LOCK_MINUTES_V12169, Boolean(lock)]);
  if (!(r.rows && r.rows.length)) {
    const again = await pool.query(`SELECT user_email, desk, ref, acquired_at, expires_at FROM samyak_v12169_ai_call_locks WHERE user_email = $1`, [email]).catch(() => ({ rows: [] }));
    return { ok: false, lock: again.rows && again.rows[0] };
  }
  return { ok: true };
}
async function releaseCallLockV12169(pool, email) { await pool.query(`DELETE FROM samyak_v12169_ai_call_locks WHERE user_email = $1`, [cleanLow(email)]).catch(() => null); }
function lockMessageV12169(lock) {
  const until = lock && lock.expires_at ? new Date(new Date(lock.expires_at).getTime() + 19800000).toISOString().slice(11, 16) : '';
  return `You already have a live AI call running${lock && lock.desk ? ` (${lock.desk})` : ''}. One AI call at a time — wait until it ends${until ? ` or until ${until} IST` : ''}.`;
}

/** Early routes: must be mounted before the v12.1.49 / v12.1.38 Bolna handlers. */
function mountV12169BolnaPolicy(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const actorOf = (req) => {
    const email = cleanLow(req.samyakVerifiedEmail);
    if (!email) return null;
    let name = email.split('@')[0];
    try { const v = deps.samyakV700.classifyViewerAccessV700(email, '', email); name = cleanStr(v && (v.displayName || v.staffName)) || name; } catch (_e) { /* email prefix */ }
    return { email, name, isCmd: email === cmdEmailV12169() && cleanLow(req.samyakActorEmail || email) === email };
  };
  const pausedBody = { ok: false, code: 'BULK_AUTOPILOT_PAUSED_BY_CMD_V12169', error: 'Bulk & Auto-Pilot paused by CMD.' };

  // Bulk / Batch / Top-25: CMD-only (v12.1.61) AND paused by default.
  app.post('/api/v12138/bolna/call-batch', async (req, res, next) => {
    const a = actorOf(req);
    if (!a) return deny(res, 401, 'LOGIN_REQUIRED', 'Login required.');
    if (!a.isCmd) return deny(res, 403, 'BOLNA_BATCH_CMD_ONLY_V12161', 'Bulk AI calling is restricted to CMD. Bulk & Auto-Pilot paused by CMD.');
    if (await bulkAutopilotPausedV12169(getPool())) return res.status(403).json(pausedBody);
    memoClearV12169('v12161-nurture');
    return next();
  });
  // Auto-Pilot switch-on is refused while paused (switch-off always allowed).
  app.post('/api/v12138/bolna/config', async (req, res, next) => {
    const desks = Array.isArray(req.body && req.body.desks) ? req.body.desks : [];
    const wantsOn = desks.some((p) => p && (p.autopilotEnabled === true || p.autopilot_enabled === true));
    if (wantsOn && await bulkAutopilotPausedV12169(getPool())) return res.status(403).json(Object.assign({}, pausedBody, { error: 'Bulk & Auto-Pilot paused by CMD. CMD can lift the pause in Settings → Bolna 4-Desk Control Center.' }));
    return next();
  });
  // Scheduler tick: a paused fleet answers 200 with nothing dialled.
  app.post('/api/v12138/bolna/autopilot-tick', async (req, res, next) => {
    if (await bulkAutopilotPausedV12169(getPool())) return res.json({ ok: true, paused: true, dialled: 0, reason: 'Bulk & Auto-Pilot paused by CMD.' });
    return next();
  });
  // Manual single call: one live AI call per person.
  app.post('/api/v12138/bolna/call-lead', async (req, res, next) => {
    const b = req.body || {};
    if (b.dryRun || b.sanityDryRun) return next();
    const a = actorOf(req);
    if (!a) return next(); // downstream answers 401
    const pool = getPool();
    if (!hasPool(pool)) return next();
    await ensureSchemaV12169(pool);
    let got;
    try { got = await acquireCallLockV12169(pool, a, cleanStr(b.desk) || 'franchise', cleanStr(b.leadId || b.lead_id || b.entityId)); } catch (_e) { got = { ok: true, degraded: true }; }
    if (!got.ok) return res.status(409).json({ ok: false, code: 'AI_CALL_IN_PROGRESS_V12169', error: lockMessageV12169(got.lock), lockedUntil: got.lock && got.lock.expires_at });
    const orig = res.json.bind(res);
    res.json = (body) => { if (!(res.statusCode < 400 && body && body.ok !== false)) releaseCallLockV12169(pool, a.email); return orig(body); };
    return next();
  });
}

/** Wraps the v12.1.49 autopilot worker so a paused fleet never dials. */
function wrapAutopilotMountedV12169(mounted, getPool) {
  if (!mounted || typeof mounted.runAutopilotTick !== 'function') return mounted;
  const orig = mounted.runAutopilotTick;
  return Object.assign({}, mounted, {
    runAutopilotTick: async (pool) => ((await bulkAutopilotPausedV12169(pool || getPool())) ? { ok: true, paused: true, dialled: 0 } : orig(pool))
  });
}

// ============================================================================
// P3 — Hiring tasks, trainer flags, Gate-1, partner queue
// ============================================================================
const HIRING_TEXT_RE_V12169 = /\b(hiring|recruit\w*|candidate|vacanc\w*|requisition|interview|job opening|trainer requirement|hire)\b/i;
/** Pure: is this a Hiring task? */
function isHiringTaskV12169(t) {
  if (!t) return false;
  const role = cleanStr(t.assigneeRole).toUpperCase();
  const src = cleanStr(t.sourceType).toUpperCase();
  if (role === 'HIRING' || /HIRING|RECRUIT/.test(src)) return true;
  if (src === 'TICKET' || role === 'ACCOUNTS' || role === 'FRANCHISE' || role === 'AUDIT') return false;
  return HIRING_TEXT_RE_V12169.test(`${cleanStr(t.title)} ${cleanStr(t.department)}`);
}
/** The v12.1.44b view built over Hiring tasks only (items and counts). */
function hiringOnlyTaskViewV12169(viewer, store, build, filter, scope) {
  const s = Object.assign({}, store, { tasks: (store.tasks || []).filter(isHiringTaskV12169) });
  return build(viewer, s, filter, scope);
}

/** Pure: who should own a trainer-assignment flag? Never CMD. */
function trainerFlagOwnerV12169(task, history, staff, supervisor) {
  const cmd = cmdEmailV12169();
  const nm = cleanStr(task && task.assignee_name);
  const bare = nm.replace(/^[A-Z]{1,4}\s*-\s*/, '');
  const h = (history || []).find((x) => cleanLow(x.assignee_name) === cleanLow(nm) && cleanLow(x.email) && cleanLow(x.email) !== cmd);
  if (h) return { email: cleanLow(h.email), name: nm, rule: 'SAME_COUNSELLOR_KNOWN_EMAIL' };
  const s = (staff || []).filter((x) => cleanLow(x.full_name) === cleanLow(bare) && cleanLow(x.email) !== cmd);
  if (s.length === 1) return { email: cleanLow(s[0].email), name: nm, rule: 'STAFF_DIRECTORY_NAME' };
  if (supervisor && cleanLow(supervisor.email) && cleanLow(supervisor.email) !== cmd) return { email: cleanLow(supervisor.email), name: supervisor.name || ACADEMIC_SUPERVISOR_NAME_V12169, rule: 'ACADEMIC_SUPERVISOR' };
  return null;
}
function academicSupervisorV12169(deps) {
  try { const named = require('./samyak_v12144_mega_release_engine').loadNamedEmailsV12144(deps || {}); const em = (named.MONIKA || [])[0]; return em ? { email: cleanLow(em), name: ACADEMIC_SUPERVISOR_NAME_V12169 } : null; } catch (_e) { return null; }
}
/** Re-route open FLG-FAC-* tasks that sit on the CMD e-mail. Audited in samyak_v12169_flag_reroutes (undo-able). */
async function rerouteTrainerFlagsV12169(pool, deps, opts = {}) {
  const cmd = cmdEmailV12169();
  const open = await pool.query(`/*q:v12169-flags*/ SELECT task_id, assignee_name, assignee_email FROM mumbai_tasks_4d_v51
     WHERE task_id LIKE 'FLG-FAC-%' AND LOWER(COALESCE(status, '')) NOT IN ('done', 'completed', 'closed', 'cancelled') AND LOWER(COALESCE(assignee_email, '')) IN ($1, '')`, [cmd]);
  const rows = open.rows || [];
  const out = { found: rows.length, moved: 0, plan: [] };
  if (!rows.length) return out;
  const names = Array.from(new Set(rows.map((r) => cleanStr(r.assignee_name)).filter(Boolean)));
  const hist = names.length ? (await pool.query(`/*q:v12169-flag-hist*/ SELECT assignee_name, LOWER(assignee_email) AS email, COUNT(*)::int AS n FROM mumbai_tasks_4d_v51
       WHERE assignee_name = ANY($1) AND COALESCE(assignee_email, '') LIKE '%@%' AND LOWER(assignee_email) <> $2 GROUP BY 1, 2 ORDER BY 3 DESC`, [names, cmd])).rows : [];
  const bare = names.map((n) => n.replace(/^[A-Z]{1,4}\s*-\s*/, '').toLowerCase());
  const staff = bare.length ? (await pool.query(`/*q:v12169-flag-staff*/ SELECT full_name, LOWER(email) AS email FROM staff_users WHERE is_active AND LOWER(full_name) = ANY($1) AND email LIKE '%@%'`, [bare]).catch(() => ({ rows: [] }))).rows : [];
  const sup = academicSupervisorV12169(deps);
  for (const t of rows) {
    const o = trainerFlagOwnerV12169(t, hist, staff, sup);
    if (!o) continue;
    out.plan.push({ taskId: t.task_id, to: o.email, rule: o.rule });
    if (opts.dryRun) continue;
    const c = await pool.connect();
    try {
      await c.query('BEGIN');
      const u = await c.query(`UPDATE mumbai_tasks_4d_v51 SET assignee_email = $2 WHERE task_id = $1 AND LOWER(COALESCE(assignee_email, '')) IN ($3, '') RETURNING task_id`, [t.task_id, o.email, cmd]);
      if (u.rows.length) {
        await c.query(`INSERT INTO samyak_v12169_flag_reroutes (task_id, from_email, from_name, to_email, to_name, rule, rerouted_by) VALUES ($1, $2, $3, $4, $5, $6, $7)
          ON CONFLICT (task_id) DO UPDATE SET from_email = EXCLUDED.from_email, to_email = EXCLUDED.to_email, to_name = EXCLUDED.to_name, rule = EXCLUDED.rule, rerouted_by = EXCLUDED.rerouted_by, rerouted_at = NOW(), undone_at = NULL`,
        [t.task_id, cleanLow(t.assignee_email), cleanStr(t.assignee_name), o.email, cleanStr(o.name), o.rule, cleanStr(opts.actor) || 'v12169-flag-router']);
        out.moved += 1;
      }
      await c.query('COMMIT');
    } catch (e) { await c.query('ROLLBACK').catch(() => null); out.error = cleanStr(e && (e.code || e.message)).slice(0, 80); } finally { c.release(); }
  }
  return out;
}

const RM_ROLE_RE_V12169 = /(center|centre|branch)\s*(head|manager|incharge|in-charge)/i;
/** Adds gate1V12169 { branch, role, portalAccess, reportingManager, joiningDate } — never salary. */
async function decorateGate1V12169(pool, items) {
  const list = Array.isArray(items) ? items : [];
  if (!list.length) return list;
  const m = await memoV12169('v12169-rm-map', 10 * 60000, async () => {
    const r = await pool.query(`/*q:v12169-rm*/ SELECT LOWER(COALESCE(branch_code, '')) AS bc, full_name, role FROM staff_users WHERE is_active AND COALESCE(branch_code, '') <> ''`);
    const map = {};
    for (const x of r.rows || []) if (RM_ROLE_RE_V12169.test(cleanStr(x.role)) && !map[x.bc]) map[x.bc] = cleanStr(x.full_name);
    return map;
  }).catch(() => ({ value: {} }));
  const map = m.value || {};
  return list.map((o) => {
    const hb = cleanStr(o.homeBranch);
    const rm = map[cleanLow(hb)] || '';
    return Object.assign({}, o, { gate1V12169: {
      branch: hb, role: cleanStr(o.role),
      portalAccess: cleanStr(o.email) ? `${cleanStr(o.role) || 'Staff'} login (${cleanStr(o.email)}) · ${hb || 'branch on approval'}` : 'Login e-mail missing',
      reportingManager: rm || (o.branchClass === 'BRAND_OWNED' ? 'Branch Head (set at Gate-2 by HR)' : 'Branch Partner'),
      joiningDate: cleanStr(o.effectiveDate)
    } });
  });
}

/** Pure: SLA for a partner ticket. L1 = Priyanka (24 h), L2 = Girish (48 h; escalated or older than 24 h). */
function partnerTicketSlaV12169(t, nowMs) {
  const created = t && t.created_at ? new Date(t.created_at).getTime() : nowMs;
  const ageH = Math.max(0, Math.round(((nowMs - created) / 3600000) * 10) / 10);
  const escalated = Boolean(t && t.escalated_to_coo) || ageH > 24;
  const level = escalated ? 'L2' : 'L1';
  const owner = level === 'L1' ? 'Priyanka (L1)' : 'Girish (L2)';
  const limit = level === 'L1' ? 24 : 48;
  const state = ageH >= limit ? 'BREACHED' : ageH >= limit * 0.75 ? 'DUE_SOON' : 'ON_TRACK';
  return { level, owner, ageHours: ageH, slaHours: limit, state };
}

// ============================================================================
// P4 — Kanha follow-ups
// ============================================================================
const PORTAL_ORIGIN_V12169 = 'https://portal.samyakinfotech.com';
/** Pure: the follow-up for a resolved helpdesk ticket. */
function followupForTicketV12169(t) {
  const email = cleanLow(t && t.reporter_email);
  if (!email || !email.includes('@')) return null;
  const id = cleanStr(t.ticket_id);
  const note = cleanStr(t.resolution_note).replace(/\s+/g, ' ').slice(0, 400);
  const page = cleanStr(t.page_url);
  const link = /^https:\/\/portal\.samyakinfotech\.com\//.test(page) ? page : `${PORTAL_ORIGIN_V12169}/#/tasks/tickets?ticket=${encodeURIComponent(id)}`;
  return {
    key: `TICKET:${id}`, email, name: cleanStr(t.reporter_name) || email.split('@')[0], sourceType: 'TICKET', sourceRef: id,
    title: `🦚🪈 आपकी बात सुनी गई — ${id} हल हो गया`,
    summary: note || `"${cleanStr(t.title).slice(0, 120)}" — this is now fixed. Please open the screen once and check.`,
    link
  };
}
function followupEmailV12169(f) {
  const subject = `Resolved: ${f.sourceRef} — your reported issue is fixed`;
  const body = `नमस्ते ${f.name} जी,\n\nश्री कान्हा जी 🦚🪈 की ओर से — आपने जो बताया था (${f.sourceRef}) वह अब ठीक कर दिया गया है।\n\nWhat changed: ${f.summary}\n\nOpen the fixed screen: ${f.link}\n\nIf anything still looks wrong, reply on the same ticket and we will look again.\n\n— Samyak Portal`;
  return { subject, body };
}
/** Creates follow-ups (bubble + queued e-mail) for tickets resolved since the cut-over. Idempotent (followup_key). */
async function runFollowupsV12169(pool, opts = {}) {
  await ensureSchemaV12169(pool);
  let since = await settingV12169(pool, 'followups_since', {});
  if (!since.at) { since = { at: new Date().toISOString() }; await putSettingV12169(pool, 'followups_since', since, 'v12169-boot'); }
  const r = await pool.query(`/*q:v12169-resolved*/ SELECT t.ticket_id, t.title, t.reporter_name, t.reporter_email, t.resolution_note, t.page_url, t.resolved_at
      FROM samyak_v1219_tickets t
     WHERE UPPER(COALESCE(t.status, '')) IN ('RESOLVED', 'CLOSED') AND COALESCE(t.resolved_at, t.closed_at, t.updated_at) >= $1::timestamptz
       AND NOT EXISTS (SELECT 1 FROM kanha_proactive_followups f WHERE f.followup_key = 'TICKET:' || t.ticket_id)
     ORDER BY COALESCE(t.resolved_at, t.updated_at) LIMIT 50`, [since.at]).catch(() => ({ rows: [] }));
  const out = { candidates: (r.rows || []).length, created: 0, mailQueued: 0 };
  for (const t of r.rows || []) {
    const f = followupForTicketV12169(t);
    if (!f) continue;
    if (opts.dryRun) { out.created += 1; continue; }
    const ins = await pool.query(`INSERT INTO kanha_proactive_followups (followup_key, recipient_email, recipient_name, source_type, source_ref, title, summary, open_link)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8) ON CONFLICT (followup_key) DO NOTHING RETURNING id`, [f.key, f.email, f.name, f.sourceType, f.sourceRef, f.title, f.summary, f.link]).catch(() => ({ rows: [] }));
    if (!(ins.rows && ins.rows[0])) continue;
    out.created += 1;
    try {
      const m = followupEmailV12169(f);
      const q = await pool.query(`INSERT INTO samyak_v12166_email_outbox (event_key, to_emails, subject, body, open_link, help_link, status, attempts, created_at)
        VALUES ($1, $2, $3, $4, $5, '', 'QUEUED', 0, NOW()) ON CONFLICT DO NOTHING RETURNING id`, [`V12169_FOLLOWUP:${f.key}`, f.email, m.subject, m.body, f.link]);
      if (q.rows && q.rows[0]) { out.mailQueued += 1; await pool.query(`UPDATE kanha_proactive_followups SET email_outbox_id = $2 WHERE id = $1`, [ins.rows[0].id, q.rows[0].id]).catch(() => null); }
    } catch (_e) { /* the bubble still shows; mail stays un-queued */ }
  }
  return out;
}

// ============================================================================
// Kanha KB additions (Unified Help — read by Ask Kanha's SOP matcher)
// ============================================================================
const KB_ADDITIONS_V12169 = Object.freeze([
  { ruleId: 'HELP_GATE1_GATE2_V12169', category: 'HR & Hiring', title: 'Staff Onboarding — Gate-1 (Portal Access) vs Gate-2 (HR / Payroll)', roles: ['ALL'],
    keywords: 'onboarding gate 1 gate-1 gate 2 gate-2 portal access login approve staff new joiner monika meghna priyanka rakesh payroll salary',
    steps: [
      'Gate-1 = Portal Access only: Monika / Meghna (Priyanka for partner centres) check Branch, Role, Portal Access e-mail, Reporting Manager and Joining Date, then Approve (Gate-1). No salary is shown or needed.',
      'Open it from Approvals → "↗ Open onboarding" or Tasks → 🧑‍💼 Onboarding Approvals — it lands directly on Gate-1.',
      'Gate-2 = HR / Payroll: Rakesh (HR) and CMD set salary, shifts and payroll. Gate-2 opens only after Gate-1 is approved.',
      'Monika and Priyanka never see salary or payroll (those screens stay locked for them) — that is expected and is not an error.'
    ] },
  { ruleId: 'HELP_LATE_DUE_FORM_V12169', category: 'Admissions & Fees', title: 'Late Due Form Submission (payment taken earlier, form filed later)', roles: ['ALL'],
    keywords: 'late due form submission late entry due receipt old payment filing window expired backdated due fee',
    steps: [
      'Fill the Due Form with the real payment date and attach the payment proof (UPI screenshot / cash receipt photo).',
      'If the filing window has passed, the form still saves; it goes to Accounts for review instead of being auto-verified.',
      'Never submit the same payment twice (Portal form + sheet) — one entry only; duplicates are rejected automatically.',
      'If the form is refused, raise a ticket from 📸 Issue with the Student ID and amount; Accounts will post it and the ticket gets a follow-up from Kanha.'
    ] }
]);
function installKbAdditionsV12169() {
  try {
    const kb = require('./samyak_v1049_central_automation_tab_unified_help_and_failfast_parity').UNIFIED_HELP_KB_29_V1049;
    if (!Array.isArray(kb)) return 0;
    let n = 0;
    for (const t of KB_ADDITIONS_V12169) if (!kb.some((x) => x && x.ruleId === t.ruleId)) { kb.push(Object.assign({}, t)); n += 1; }
    return n;
  } catch (_e) { return 0; }
}

// ============================================================================
// P6 — placements robots
// ============================================================================
function placementsIndexEnabledV12169(env) { return /^(1|true|yes|on)$/i.test(cleanStr((env || process.env).PLACEMENTS_PUBLIC_INDEX_ENABLED)); }
function placementsRobotsTxtV12169(enabled) {
  return enabled ? 'User-agent: *\nAllow: /\nDisallow: /vault\nDisallow: /api/\n' : 'User-agent: *\nDisallow: /\n';
}

// ============================================================================
// Release run (DRY_RUN rolls back; APPLY commits) — CMD only
// ============================================================================
async function runReleaseV12169(pool, deps, opts = {}) {
  const mode = opts.mode === 'APPLY' ? 'APPLY' : 'DRY_RUN';
  const rep = { version: VER_V12169, mode, steps: [] };
  const c = await pool.connect();
  try {
    await c.query('BEGIN');
    await c.query(`SET LOCAL lock_timeout = '3s'`);
    for (const s of DDL_V12169) await c.query(s);
    rep.steps.push({ step: 'schema', tables: 6 });
    const d = await c.query(`UPDATE samyak_v12149_bolna_desks SET autopilot_enabled = FALSE WHERE autopilot_enabled RETURNING desk_key`).catch(() => ({ rows: [] }));
    rep.steps.push({ step: 'autopilot_off', desks: (d.rows || []).map((x) => x.desk_key) });
    await c.query(`INSERT INTO samyak_v12169_settings (setting_key, value_json, updated_by) VALUES ('bolna_bulk_autopilot', '{"paused":true}'::jsonb, $1) ON CONFLICT (setting_key) DO NOTHING`, [cleanStr(opts.actor)]);
    rep.steps.push({ step: 'bulk_autopilot_paused_setting' });
    if (mode === 'APPLY') { await c.query('COMMIT'); rep.committed = true; } else { await c.query('ROLLBACK'); rep.committed = false; }
  } catch (e) {
    await c.query('ROLLBACK').catch(() => null);
    rep.error = cleanStr(e && (e.code || e.message)).slice(0, 160);
  } finally { c.release(); }
  if (!rep.error) {
    rep.steps.push({ step: 'trainer_flags', ...(await rerouteTrainerFlagsV12169(pool, deps, { dryRun: mode !== 'APPLY', actor: opts.actor }).catch((e) => ({ error: cleanStr(e && e.message).slice(0, 80) }))) });
    memoClearV12169('v12169-');
  }
  return rep;
}

// ============================================================================
// Routes
// ============================================================================
function mountV12169Routes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  installKbAdditionsV12169();
  const need = async (req, res, opts = {}) => {
    res.setHeader('Cache-Control', 'no-store');
    const id = identityV12169(req, deps);
    if (!id) { res.status(401).json({ ok: false, code: 'AUTH_REQUIRED_V12169', error: 'Sign in required.' }); return null; }
    if (opts.noPartner !== false && jvOrPartnerV12169(id)) { res.status(403).json({ ok: false, code: 'PARTNER_ZERO_PAID_V12169', error: 'Not available for partner accounts.' }); return null; }
    if (opts.allow && !opts.allow(id)) { res.status(403).json({ ok: false, code: 'FORBIDDEN_V12169', error: opts.msg || 'Not available for your role.' }); return null; }
    const pool = getPool();
    if (!hasPool(pool)) { res.status(503).json({ ok: false, error: 'Database unavailable.' }); return null; }
    await ensureSchemaV12169(pool);
    return { id, pool };
  };
  const guard = (fn, opts) => async (req, res) => {
    const c = await need(req, res, opts);
    if (!c) return undefined;
    try { return await fn(req, res, c.id, c.pool); } catch (e) {
      console.error('[v12169] route error code:', (e && e.code) || 'n/a', req.method, req.route && req.route.path);
      return res.status(500).json({ ok: false, error: 'Something went wrong — please try again.' });
    }
  };
  const deskOf = (req, id) => {
    const d = cleanStr((req.body && req.body.desk) || (req.query && req.query.desk));
    return studioDesksForV12169(id).includes(d) ? d : '';
  };

  // ---- Studio: agents ----
  app.get('/api/v12169/studio/agents', guard(async (req, res, id, pool) => {
    const desks = studioDesksForV12169(id);
    if (!desks.length) return deny(res, 403, 'STUDIO_NO_DESK_V12169', 'Voice AI Studio is not part of your desk.');
    const counts = await pool.query(`SELECT desk, COUNT(*)::int AS n FROM bolna_taught_qa WHERE active AND desk = ANY($1) GROUP BY 1`, [desks]).catch(() => ({ rows: [] }));
    const byDesk = Object.fromEntries((counts.rows || []).map((x) => [x.desk, num(x.n)]));
    const agents = [];
    for (const d of desks) {
      const meta = STUDIO_AGENTS_V12169[d];
      const pr = await latestPromptV12169(pool, d);
      agents.push({ desk: d, persona: meta.persona, role: meta.role, deskNumber: meta.deskNumber, promptSummary: promptSummaryV12169(pr.prompt) || 'Live prompt not loaded yet — practice uses the Samyak brain pack.',
        promptLoadedAt: pr.at, taughtCount: byDesk[d] || 0, canSync: canSyncDeskV12169(id, d) });
    }
    return res.json({ ok: true, version: VER_V12169, viewer: { name: id.name, isCmd: id.isCmd }, agents, issueTags: ISSUE_TAGS_V12169, neverDials: true,
      bulkAutopilotPaused: await bulkAutopilotPausedV12169(pool) });
  }));

  // ---- Studio: practice turn (text; the browser speaks / listens) ----
  app.post('/api/v12169/studio/practice/turn', guard(async (req, res, id, pool) => {
    const desk = deskOf(req, id);
    if (!desk) return deny(res, 403, 'STUDIO_DESK_FORBIDDEN_V12169', 'This agent is not part of your desk.');
    const text = cleanStr(req.body && req.body.text).slice(0, 1200);
    if (!text) return deny(res, 400, 'TEXT_REQUIRED_V12169', 'Type or say something to the agent.');
    const history = Array.isArray(req.body && req.body.history) ? req.body.history.slice(-12) : [];
    const meta = STUDIO_AGENTS_V12169[desk];
    const [pr, taught] = await Promise.all([latestPromptV12169(pool, desk), activeTaughtV12169(pool, desk, 40)]);
    const hit = taughtMatchV12169(taught, text);
    if (hit) return res.json({ ok: true, desk, persona: meta.persona, reply: cleanStr(hit.ideal_reply), source: 'TAUGHT', taughtId: hit.id, taughtBy: cleanStr(hit.taught_by_name), usedTaught: taught.length, neverDials: true });
    const sys = [`You are ${meta.persona}, Samyak's ${meta.role} voice agent. Reply as you would on a phone call: 1–3 short spoken sentences.`,
      pr.prompt ? `--- Your live Bolna system prompt ---\n${pr.prompt.slice(0, 14000)}` : '', `--- Samyak brain pack ---\n${BRAIN_PACK_V12169}`,
      taught.length ? `--- Approved replies taught by the Samyak team (use them when relevant) ---\n${taughtBlockV12169(taught)}` : ''].filter(Boolean).join('\n\n');
    const g = await geminiTurnV12169({ systemPrompt: sys, history, text }, deps.studioIo || {});
    if (!g.ok) return res.status(503).json({ ok: false, code: 'STUDIO_AI_UNAVAILABLE_V12169', error: 'The practice AI is not reachable right now — please try again in a minute.' });
    return res.json({ ok: true, desk, persona: meta.persona, reply: g.text, source: 'LIVE_PROMPT', provider: g.provider, usedTaught: taught.length, promptLoaded: Boolean(pr.prompt), neverDials: true });
  }));

  // ---- Studio: per-turn feedback ----
  app.post('/api/v12169/studio/feedback', guard(async (req, res, id, pool) => {
    const b = req.body || {};
    const desk = deskOf(req, id);
    if (!desk) return deny(res, 403, 'STUDIO_DESK_FORBIDDEN_V12169', 'This agent is not part of your desk.');
    const verdict = cleanStr(b.verdict).toUpperCase();
    if (!['GOOD', 'NEEDS_FIX'].includes(verdict)) return deny(res, 400, 'BAD_VERDICT_V12169', 'Choose 👍 Good or 👎 Needs Fix.');
    const tag = cleanStr(b.issueTag);
    if (verdict === 'NEEDS_FIX' && tag && !ISSUE_TAGS_V12169.includes(tag)) return deny(res, 400, 'BAD_TAG_V12169', `Issue must be one of ${ISSUE_TAGS_V12169.join(', ')}.`);
    const r = await pool.query(`INSERT INTO bolna_agent_feedback (desk, agent_id, session_id, turn_no, user_text, agent_reply, verdict, issue_tag, note, tester_name, tester_email)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING id, created_at`,
    [desk, agentIdForDeskV12169(desk), cleanStr(b.sessionId).slice(0, 80), Math.max(0, Math.min(999, parseInt(b.turnNo, 10) || 0)), cleanStr(b.userText).slice(0, 1200), cleanStr(b.agentReply).slice(0, 2000),
      verdict, verdict === 'NEEDS_FIX' ? tag : '', cleanStr(b.note).slice(0, 600), id.name, id.email]);
    return res.json({ ok: true, feedbackId: r.rows[0].id, createdAt: r.rows[0].created_at });
  }));

  // ---- Studio: taught Q&A ----
  app.get('/api/v12169/studio/taught', guard(async (req, res, id, pool) => {
    const desk = deskOf(req, id);
    if (!desk) return deny(res, 403, 'STUDIO_DESK_FORBIDDEN_V12169', 'This agent is not part of your desk.');
    const all = cleanStr(req.query.all) === '1';
    const r = await pool.query(`SELECT id, question, ideal_reply, lang, taught_by_name, taught_by_email, active, deleted_by, deleted_at, synced_at, created_at FROM bolna_taught_qa
       WHERE desk = $1 ${all ? '' : 'AND active'} ORDER BY created_at DESC LIMIT 200`, [desk]).catch((e) => {
      // Before the release step creates bolna_taught_qa (42P01) the list is simply empty — never a 500 on the Studio.
      if (e && e.code === '42P01') return { rows: [], notReady: true };
      throw e;
    });
    const showEmail = id.isCmd || id.isSubAdmin;
    return res.json({ ok: true, desk, items: (r.rows || []).map((x) => ({ id: x.id, question: x.question, idealReply: x.ideal_reply, lang: x.lang, taughtByName: x.taught_by_name,
      taughtByEmail: showEmail || cleanLow(x.taught_by_email) === id.email ? x.taught_by_email : '', active: x.active, deletedBy: x.deleted_by, deletedAt: x.deleted_at, syncedAt: x.synced_at, createdAt: x.created_at,
      canDelete: id.isCmd || id.isSubAdmin || cleanLow(x.taught_by_email) === id.email })) });
  }));
  app.post('/api/v12169/studio/taught', guard(async (req, res, id, pool) => {
    const b = req.body || {};
    const desk = deskOf(req, id);
    if (!desk) return deny(res, 403, 'STUDIO_DESK_FORBIDDEN_V12169', 'This agent is not part of your desk.');
    const question = cleanStr(b.question).slice(0, 600);
    const ideal = cleanStr(b.idealReply).slice(0, 1500);
    if (question.length < 3 || ideal.length < 3) return deny(res, 400, 'TAUGHT_TEXT_REQUIRED_V12169', 'Write both the caller line and the better reply.');
    const lang = /[ऀ-ॿ]/.test(ideal) ? 'hi' : (cleanStr(b.lang) === 'hi' ? 'hi' : 'en');
    const r = await pool.query(`INSERT INTO bolna_taught_qa (desk, agent_id, question, ideal_reply, lang, source_feedback_id, taught_by_name, taught_by_email)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id, created_at`, [desk, agentIdForDeskV12169(desk), question, ideal, lang, parseInt(b.feedbackId, 10) || null, id.name, id.email]);
    if (parseInt(b.feedbackId, 10)) await pool.query(`UPDATE bolna_agent_feedback SET taught_qa_id = $1 WHERE id = $2 AND tester_email = $3`, [r.rows[0].id, parseInt(b.feedbackId, 10), id.email]).catch(() => null);
    return res.json({ ok: true, id: r.rows[0].id, createdAt: r.rows[0].created_at, taughtByName: id.name, activeNextTurn: true });
  }));
  const softToggle = (active) => guard(async (req, res, id, pool) => {
    const tid = parseInt(req.params.id, 10);
    if (!tid) return deny(res, 400, 'BAD_ID_V12169', 'Unknown taught reply.');
    const row = (await pool.query(`SELECT id, desk, taught_by_email FROM bolna_taught_qa WHERE id = $1`, [tid])).rows[0];
    if (!row || !studioDesksForV12169(id).includes(row.desk)) return deny(res, 404, 'TAUGHT_NOT_FOUND_V12169', 'Unknown taught reply.');
    if (!(id.isCmd || id.isSubAdmin || cleanLow(row.taught_by_email) === id.email)) return deny(res, 403, 'TAUGHT_OWNER_ONLY_V12169', 'Only the author, Admins or CMD can change this reply.');
    await pool.query(active ? `UPDATE bolna_taught_qa SET active = TRUE, deleted_by = '', deleted_at = NULL WHERE id = $1` : `UPDATE bolna_taught_qa SET active = FALSE, deleted_by = $2, deleted_at = NOW() WHERE id = $1`, active ? [tid] : [tid, id.email]);
    return res.json({ ok: true, id: tid, active });
  });
  app.delete('/api/v12169/studio/taught/:id', softToggle(false));
  app.post('/api/v12169/studio/taught/:id/restore', softToggle(true));

  // ---- Studio: sync to live Bolna agent ----
  app.post('/api/v12169/studio/sync-live', guard(async (req, res, id, pool) => {
    const desk = deskOf(req, id);
    if (!desk) return deny(res, 403, 'STUDIO_DESK_FORBIDDEN_V12169', 'This agent is not part of your desk.');
    if (!canSyncDeskV12169(id, desk)) return deny(res, 403, 'SYNC_DESK_LEAD_ONLY_V12169', 'Only CMD or the desk lead can sync taught replies to the live agent.');
    if (cleanStr(req.body && req.body.confirm) !== 'SYNC') return deny(res, 400, 'CONFIRM_REQUIRED_V12169', 'Confirm with SYNC to update the live agent.');
    const r = await syncTaughtToLiveV12169(pool, desk, id, deps.bolnaIo);
    return res.status(r.status).json(r);
  }));

  // ---- Calling policy (status + CMD switch) ----
  app.get('/api/v12169/bolna/policy', guard(async (req, res, id, pool) => {
    const lock = await pool.query(`SELECT desk, acquired_at, expires_at FROM samyak_v12169_ai_call_locks WHERE user_email = $1 AND expires_at > NOW()`, [id.email]).catch(() => ({ rows: [] }));
    return res.json({ ok: true, bulkAutopilotPaused: await bulkAutopilotPausedV12169(pool), label: 'Bulk & Auto-Pilot paused by CMD', canToggle: id.isCmd, oneAtATime: true, lockMinutes: CALL_LOCK_MINUTES_V12169, myLiveCall: lock.rows[0] || null });
  }));
  app.post('/api/v12169/bolna/policy', guard(async (req, res, id, pool) => {
    if (!id.isCmd) return deny(res, 403, 'BULK_AUTOPILOT_CMD_ONLY_V12169', 'Only CMD can change Bulk & Auto-Pilot.');
    const paused = !(req.body && req.body.paused === false);
    await putSettingV12169(pool, 'bolna_bulk_autopilot', { paused }, id.email);
    memoClearV12169('v12169-bulk-pause');
    return res.json({ ok: true, bulkAutopilotPaused: paused });
  }));

  // ---- Hiring tasks ----
  const canHiring = (id) => Boolean(id.isCmd || id.isSubAdmin || (id.raw && (id.raw.isHiringTeam || id.raw.isHr)));
  app.get('/api/v12169/hiring/tasks', guard(async (req, res, id, pool) => {
    const t = require('./samyak_v12144b_integrity_tasks_engine');
    const v = require('./samyak_v12144_mega_release_engine').resolveViewerV12144(req, deps);
    const store = await t.loadAllTasksV12144b(pool);
    const view = hiringOnlyTaskViewV12169(v, store, t.buildTaskViewV12144b, cleanStr(req.query.filter) || 'TEAM', 'WE');
    return res.json({ ok: true, dept: 'HIRING', ...view });
  }, { allow: canHiring, msg: 'Hiring tasks are for the Hiring team, HR, Admins and CMD.' }));

  // ---- Trainer flags (CMD: preview / apply / undo) ----
  app.get('/api/v12169/flags/trainer-routing', guard(async (req, res, id, pool) => {
    const plan = await rerouteTrainerFlagsV12169(pool, deps, { dryRun: true });
    const done = await pool.query(`SELECT task_id, from_email, to_email, to_name, rule, rerouted_by, rerouted_at, undone_at FROM samyak_v12169_flag_reroutes ORDER BY rerouted_at DESC LIMIT 100`).catch(() => ({ rows: [] }));
    return res.json({ ok: true, pending: plan, rerouted: done.rows || [] });
  }, { allow: (id) => id.isCmd || id.isSubAdmin, msg: 'For CMD and Admins.' }));
  app.post('/api/v12169/flags/trainer-routing/undo/:taskId', guard(async (req, res, id, pool) => {
    if (!id.isCmd) return deny(res, 403, 'CMD_ONLY_V12169', 'CMD only.');
    const r = await pool.query(`SELECT task_id, from_email, to_email FROM samyak_v12169_flag_reroutes WHERE task_id = $1 AND undone_at IS NULL`, [cleanStr(req.params.taskId)]);
    const row = r.rows[0];
    if (!row) return deny(res, 404, 'NOT_FOUND_V12169', 'Nothing to undo.');
    await pool.query(`UPDATE mumbai_tasks_4d_v51 SET assignee_email = $2 WHERE task_id = $1 AND LOWER(assignee_email) = $3`, [row.task_id, row.from_email, row.to_email]);
    await pool.query(`UPDATE samyak_v12169_flag_reroutes SET undone_at = NOW() WHERE task_id = $1`, [row.task_id]);
    return res.json({ ok: true, taskId: row.task_id });
  }));

  // ---- Partner Support queue (Priyanka L1 / Girish L2) ----
  app.get('/api/v12169/partner-support/queue', guard(async (req, res, id, pool) => {
    const r = await pool.query(`/*q:v12169-ptk*/ SELECT ticket_id, partner_branch, category, subject, status, escalated_to_coo, raised_by, assigned_to, created_at, updated_at
       FROM partner_support_tickets WHERE LOWER(COALESCE(status, '')) NOT IN ('closed', 'resolved') ORDER BY created_at ASC LIMIT 200`);
    const now = Date.now();
    const items = (r.rows || []).map((t) => Object.assign({ ticketId: t.ticket_id, branch: t.partner_branch, category: t.category, subject: t.subject, status: t.status, raisedBy: t.raised_by, assignedTo: t.assigned_to, createdAt: t.created_at }, { sla: partnerTicketSlaV12169(t, now) }));
    return res.json({ ok: true, items, ptk: items.filter((x) => /^PTK-/.test(cleanStr(x.ticketId))).map((x) => x.ticketId) });
  }, { allow: (id) => {
    if (id.isCmd || id.isSubAdmin) return true;
    try { const n = require('./samyak_v12144_mega_release_engine').loadNamedEmailsV12144(deps); return (n.PRIYANKA || []).includes(id.email) || (n.GIRISH || []).includes(id.email); } catch (_e) { return false; }
  }, msg: 'Partner Support queue is for Priyanka, Girish, Admins and CMD.', noPartner: false })); // Priyanka is Franchise-Support scoped: the allow-list decides

  // ---- Kanha follow-ups (own only) ----
  app.get('/api/v12169/followups/mine', guard(async (req, res, id, pool) => {
    const r = await pool.query(`SELECT id, title, summary, open_link, source_type, source_ref, created_at FROM kanha_proactive_followups WHERE recipient_email = $1 AND status <> 'DISMISSED' ORDER BY created_at DESC LIMIT 5`, [id.realEmail || id.email]).catch(() => ({ rows: [] })); // never a 5xx from the 5-min poll (e.g. before the release step)
    if ((r.rows || []).length) await pool.query(`UPDATE kanha_proactive_followups SET status = 'SHOWN', shown_at = COALESCE(shown_at, NOW()) WHERE id = ANY($1) AND status = 'PENDING'`, [r.rows.map((x) => x.id)]).catch(() => null);
    return res.json({ ok: true, items: (r.rows || []).map((x) => ({ id: x.id, title: x.title, summary: x.summary, link: x.open_link, sourceType: x.source_type, sourceRef: x.source_ref, createdAt: x.created_at })) });
  }, { noPartner: false }));
  app.post('/api/v12169/followups/:id/dismiss', guard(async (req, res, id, pool) => {
    const r = await pool.query(`UPDATE kanha_proactive_followups SET status = 'DISMISSED', dismissed_at = NOW() WHERE id = $1 AND recipient_email = $2 RETURNING id`, [parseInt(req.params.id, 10) || 0, id.realEmail || id.email]);
    if (!r.rows.length) return deny(res, 404, 'NOT_FOUND_V12169', 'Already dismissed.');
    return res.json({ ok: true });
  }, { noPartner: false }));

  // ---- Status + release run ----
  app.get('/api/v12169/status', guard(async (req, res, id, pool) => res.json({ ok: true, version: VER_V12169, gate: GATE_V12169, studioDesks: studioDesksForV12169(id), studioBlocked: jvOrPartnerV12169(id), canHiringTasks: canHiring(id),
    bulkAutopilotPaused: await bulkAutopilotPausedV12169(pool), schema: { ready: SCHEMA_V12169.done } }), { noPartner: false }));
  app.post('/api/v12169/admin/release/run', guard(async (req, res, id, pool) => {
    if (!id.isCmd) return deny(res, 403, 'CMD_ONLY_V12169', 'CMD only.');
    const b = req.body || {};
    const mode = cleanStr(b.mode).toUpperCase() === 'APPLY' ? 'APPLY' : 'DRY_RUN';
    if (mode === 'APPLY' && cleanStr(b.confirm) !== 'COMMIT') return deny(res, 400, 'CONFIRM_REQUIRED_V12169', 'Type COMMIT to apply.');
    return res.json(await runReleaseV12169(pool, deps, { mode, actor: id.email }));
  }));
}

/** Workers (active revision only): Kanha follow-ups every 2 min, trainer-flag routing every 10 min. */
function startV12169Workers(deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  if (cleanStr(process.env.SAMYAK_V12169_WORKERS) === 'OFF') return null;
  const isLeader = async (pool) => { try { const lock = require('./samyak_v12136_global_truth_lock_engine'); return typeof lock.isActiveRevisionWorkerLeaderV12136 !== 'function' || await lock.isActiveRevisionWorkerLeaderV12136(pool); } catch (_e) { return false; } };
  const running = {};
  const every = (name, ms, fn) => {
    const t = setInterval(async () => {
      const pool = getPool();
      if (!hasPool(pool) || running[name]) return;
      running[name] = true;
      try {
        if (!(await isLeader(pool))) return;
        await ensureSchemaV12169(pool);
        if (!SCHEMA_V12169.done) return;
        await fn(pool);
      } catch (e) { console.error(`[V12169_${name.toUpperCase()}_ERR]`, cleanStr(e && (e.code || e.message)).slice(0, 120)); } finally { running[name] = false; }
    }, ms);
    if (t.unref) t.unref();
    return t;
  };
  return {
    followups: every('followups', 2 * 60000, (p) => runFollowupsV12169(p)),
    trainerFlags: every('trainerflags', 10 * 60000, (p) => rerouteTrainerFlagsV12169(p, deps, { actor: 'v12169-flag-router' }))
  };
}

module.exports = {
  VER_V12169, GATE_V12169, STUDIO_AGENTS_V12169, STUDIO_DESK_KEYS_V12169, ISSUE_TAGS_V12169, CALL_LOCK_MINUTES_V12169, DDL_V12169, KB_ADDITIONS_V12169,
  TAUGHT_BLOCK_START_V12169, TAUGHT_BLOCK_END_V12169, BRAIN_PACK_V12169,
  stripLeadingSqlCommentsV12169, poolCapMsV12169, attachClientErrorHandlerV12169, memoV12169, memoClearV12169,
  ensureSchemaV12169, jvOrPartnerV12169, studioDesksForV12169, canSyncDeskV12169, systemPromptOfV12169, promptSummaryV12169, taughtBlockV12169, withTaughtBlockV12169,
  taughtMatchV12169, geminiTurnV12169, syncTaughtToLiveV12169, bulkAutopilotPausedV12169, acquireCallLockV12169, releaseCallLockV12169, lockMessageV12169,
  mountV12169BolnaPolicy, wrapAutopilotMountedV12169, isHiringTaskV12169, hiringOnlyTaskViewV12169, trainerFlagOwnerV12169, rerouteTrainerFlagsV12169,
  decorateGate1V12169, partnerTicketSlaV12169, followupForTicketV12169, followupEmailV12169, runFollowupsV12169, installKbAdditionsV12169,
  placementsIndexEnabledV12169, placementsRobotsTxtV12169, runReleaseV12169, mountV12169Routes, startV12169Workers
};
