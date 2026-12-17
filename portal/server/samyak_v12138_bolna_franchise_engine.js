/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.38 — BOLNA AI FRANCHISE CALLING & 74138.10777 WEBHOOK
 * Step 2:
 *   - Admin-only config (inside Unified 5-Tab Admin Hub Rules tab)
 *   - 1-Click "AI Call" on Franchise Leads (Dev/Komal/Karan/Gautam/Shilpa/CMD/Admin -> 200; others -> 403)
 *   - Secure Webhook (/api/v12138/bolna/webhook) writing status/duration/summary/transcript/recording
 *     directly into samyak_v12138_bolna_calls + franchise_b2b_leads_v854 timeline
 * ============================================================================ */
'use strict';

const https = require('https');
const crypto = require('crypto');
const truthLockV12136 = require('./samyak_v12136_global_truth_lock_engine');

const CMD_EMAIL_BOLNA = 'mmittal2000@gmail.com';
const FRANCHISE_BDM_EMAILS_V12138 = new Set([
  CMD_EMAIL_BOLNA,
  'monikasain223@gmail.com',
  'smilewithmahak@gmail.com', // v12.1.57 Meghna live login (Sub-Admin parity)
  'meghna@samyakinfotech.com',
  'meghnagupta@samyakinfotech.com',
  'meghna.samyak@gmail.com',
  'rathoredev136@gmail.com',
  'dev@samyakinfotech.com',
  'kanishkakanwar1122@gmail.com',
  'komal@samyakinfotech.com',
  'komalkumawat96728@gmail.com',
  'karansin6563@gmail.com',
  'speedwapen@gmail.com',
  'shilpagoyal511@gmail.com'
]);

function cleanStr(v) { return v == null ? '' : String(v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }

function nowIstStamp() {
  return new Date(Date.now() + 19800000).toISOString().slice(0, 19).replace('T', ' ') + ' IST';
}

function bolnaHttpPostJson(urlStr, token, bodyObj) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const body = JSON.stringify(bodyObj);
    const req = https.request(
      {
        hostname: u.hostname,
        port: u.port || 443,
        path: u.pathname + u.search,
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body)
        },
        timeout: 9000
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const raw = Buffer.concat(chunks).toString('utf8');
          let json = null;
          try { json = JSON.parse(raw); } catch (_e) {}
          resolve({ status: res.statusCode || 0, json, raw });
        });
      }
    );
    req.on('timeout', () => req.destroy(new Error('BOLNA_API_TIMEOUT')));
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

// ============================================================================
// v12.1.43 Bolna Step 2 — pure helpers (exported for offline Gate 157)
// ============================================================================
const BATCH_MANAGER_EMAILS_V12143 = new Set([
  'rathoredev136@gmail.com', 'dev@samyakinfotech.com',
  'kanishkakanwar1122@gmail.com', 'komal@samyakinfotech.com', 'komalkumawat96728@gmail.com'
]);
const KOMAL_EMAILS_V12143 = ['kanishkakanwar1122@gmail.com', 'komal@samyakinfotech.com', 'komalkumawat96728@gmail.com'];
const DEV_ALERT_MOBILE_DEFAULT_V12143 = '7413889911';
const KOMAL_ALERT_MOBILE_FALLBACK_V12143 = '7413850777';
const DEFAULT_BATCH_CALLER_ID_V12143 = '+917965862944';
const KIT_TEMPLATE_DEFAULT_V12143 = 'samyak_franchise_inquiry_ack_v1'; // live approved 10777 template (same one the Meta-sheet bridge uses)
const KIT_BOOKLET_URL_V12143 = 'https://portal.samyakinfotech.com/api/v93/franchise/public-doc/franchise-booklet';
const WA_KIT_SENT_NOTE_V12143 = '✅ WhatsApp Franchise Kit auto-sent from 74138.10777';
const BATCH_STAGGER_MS_V12143 = 1500;
const PRE_TRANSFER_BUDGET_MS_V12143 = 1200; // response budget; WA sends continue in background (8s guard)

/** CMD, Admins / Sub-Admins, Dev Rathore, Komal Rathore only (never Partners). */
function canRunBolnaBatchV12143(actor) {
  const a = actor || {};
  if (!a.email || a.isPartner) return false;
  return Boolean(a.isCmd || a.isAdmin || BATCH_MANAGER_EMAILS_V12143.has(cleanLow(a.email)));
}

function clampBatchOptsV12143(b) {
  const o = b || {};
  const maxCount = Math.min(1000, Math.max(1, parseInt(o.maxCount, 10) || 100));
  const concurrency = Math.min(10, Math.max(1, parseInt(o.concurrency, 10) || 5));
  const skipCalledLast24h = o.skipCalledLast24h === undefined ? true : Boolean(o.skipCalledLast24h);
  const leadIds = Array.isArray(o.leadIds) ? Array.from(new Set(o.leadIds.map(cleanStr).filter(Boolean))).slice(0, 1000) : [];
  return { maxCount, concurrency, skipCalledLast24h, leadIds, useCurrentFilter: Boolean(o.useCurrentFilter) };
}

function istHhmmV12143(nowMs) {
  return new Date((nowMs == null ? Date.now() : nowMs) + 19800000).toISOString().slice(11, 16);
}

/** true when IST clock is inside [start, end] (HH:MM, inclusive start, exclusive end). */
function isWithinIstWindowV12143(startHhmm, endHhmm, nowMs) {
  const t = istHhmmV12143(nowMs);
  const s = /^\d{1,2}:\d{2}$/.test(cleanStr(startHhmm)) ? cleanStr(startHhmm).padStart(5, '0') : '10:00';
  const e = /^\d{1,2}:\d{2}$/.test(cleanStr(endHhmm)) ? cleanStr(endHhmm).padStart(5, '0') : '19:30';
  return t >= s && t < e;
}

/**
 * Dedupe valid 10-digit mobiles, skip recently AI-called mobiles, cap at maxCount.
 * rows: [{ lead_id, mobile_10, investor_name, city }]; recentMobiles: Set of 10-digit mobiles called in 24h.
 */
function selectBatchCandidatesV12143(rows, recentMobiles, opts) {
  const o = opts || {};
  const maxCount = Math.min(1000, Math.max(1, Number(o.maxCount) || 100));
  const recent = recentMobiles instanceof Set ? recentMobiles : new Set(recentMobiles || []);
  const seen = new Set();
  const queue = [];
  const skipped = { invalidMobile: 0, duplicateMobile: 0, calledLast24h: 0, overCap: 0 };
  for (const r of rows || []) {
    const mob = cleanStr(r && r.mobile_10).replace(/\D/g, '').slice(-10);
    if (!/^[6-9]\d{9}$/.test(mob)) { skipped.invalidMobile++; continue; }
    if (seen.has(mob)) { skipped.duplicateMobile++; continue; }
    seen.add(mob);
    if (o.skipCalledLast24h !== false && recent.has(mob)) { skipped.calledLast24h++; continue; }
    if (queue.length >= maxCount) { skipped.overCap++; continue; }
    queue.push({ leadId: cleanStr(r.lead_id), mobile10: mob, investorName: cleanStr(r.investor_name) || 'Franchise Investor', city: cleanStr(r.city) });
  }
  const skippedTotal = skipped.invalidMobile + skipped.duplicateMobile + skipped.calledLast24h;
  return { queue, skipped, skippedTotal };
}

function extractionValueV12143(v) {
  if (v == null) return '';
  if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') return cleanStr(v);
  if (Array.isArray(v)) return v.map(extractionValueV12143).filter(Boolean).join('; ');
  if (typeof v === 'object') {
    if (v.value != null) return extractionValueV12143(v.value);
    if (v.answer != null) return extractionValueV12143(v.answer);
    return cleanStr(JSON.stringify(v));
  }
  return cleanStr(v);
}

/** Merge Bolna `extracted_data` + `custom_extractions` (object or [{key,value}]) into the 5 Franchise fields. */
function parseBolnaExtractionsV12143(body) {
  const b = body || {};
  const flat = {};
  const absorb = (src) => {
    if (!src) return;
    let obj = src;
    if (typeof obj === 'string') { try { obj = JSON.parse(obj); } catch (_e) { return; } }
    if (Array.isArray(obj)) {
      for (const it of obj) {
        if (!it || typeof it !== 'object') continue;
        const k = cleanLow(it.key || it.name || it.field || it.identifier);
        if (k) flat[k.replace(/[\s-]+/g, '_')] = extractionValueV12143(it.value != null ? it.value : it.answer);
      }
      return;
    }
    if (typeof obj === 'object') {
      for (const [k, v] of Object.entries(obj)) {
        if (v && typeof v === 'object' && !Array.isArray(v) && v.value == null && v.answer == null && !/temperature|action|city|space|budget|background|notes/i.test(k)) {
          absorb(v);
          continue;
        }
        flat[cleanLow(k).replace(/[\s-]+/g, '_')] = extractionValueV12143(v);
      }
    }
  };
  absorb(b.extracted_data);
  absorb(b.custom_extractions);
  absorb(b.extractions);
  const pick = (...keys) => { for (const k of keys) { if (flat[k]) return flat[k]; } return ''; };
  let temp = pick('lead_temperature', 'temperature', 'lead_temp').toUpperCase().replace(/[\s-]+/g, '_');
  if (/WRONG|STUDENT/.test(temp)) temp = 'STUDENT_WRONG_NUMBER';
  else if (/HOT/.test(temp)) temp = 'HOT';
  else if (/WARM/.test(temp)) temp = 'WARM';
  else if (/COLD/.test(temp)) temp = 'COLD';
  else temp = temp.slice(0, 40); // v12.1.44: free-text temperatures must fit VARCHAR(40)
  return {
    leadTemperature: temp,
    nextAction: pick('next_action', 'nextaction', 'next_step').slice(0, 500),
    cityAndArea: pick('city_and_area', 'city_area', 'city', 'location').slice(0, 300),
    spaceAndBudget: pick('space_and_budget', 'space_budget', 'budget', 'space').slice(0, 500),
    backgroundAndNotes: pick('background_and_notes', 'background_notes', 'background', 'notes').slice(0, 1500),
    summary: pick('summary')
  };
}

function isConnectedCompletedCallV12143(status, durationSec) {
  const s = cleanStr(status).toUpperCase().replace(/[\s-]+/g, '_');
  const done = /^(COMPLETED|ENDED|CALL_ENDED|CALL_COMPLETED|CALL_DISCONNECTED|DISCONNECTED)$/.test(s);
  return done && Number(durationSec || 0) >= 15;
}

/** Kit rule: connected (completed/ended & >= 15s), not STUDENT_WRONG_NUMBER, not already sent, valid mobile, has execution id. */
function shouldAutoSendKitV12143({ status, durationSec, leadTemperature, alreadySent, mobile10, executionId } = {}) {
  if (!cleanStr(executionId)) return { send: false, reason: 'NO_EXECUTION_ID' };
  if (alreadySent) return { send: false, reason: 'ALREADY_SENT_FOR_EXECUTION' };
  if (!/^[6-9]\d{9}$/.test(cleanStr(mobile10))) return { send: false, reason: 'NO_VALID_MOBILE' };
  if (cleanStr(leadTemperature).toUpperCase() === 'STUDENT_WRONG_NUMBER') return { send: false, reason: 'STUDENT_WRONG_NUMBER' };
  if (!isConnectedCompletedCallV12143(status, durationSec)) return { send: false, reason: 'NOT_CONNECTED_OR_UNDER_15S' };
  return { send: true, reason: 'CONNECTED_CALL' };
}

function buildKitTemplatePayloadV12143({ to10, investorName, city, refCode, templateName } = {}) {
  return {
    messaging_product: 'whatsapp',
    to: `91${cleanStr(to10).replace(/\D/g, '').slice(-10)}`,
    type: 'template',
    template: {
      name: cleanStr(templateName) || KIT_TEMPLATE_DEFAULT_V12143,
      language: { code: 'en' },
      components: [{
        type: 'body',
        parameters: [
          { type: 'text', text: (cleanStr(investorName) || 'Partner Prospect').slice(0, 60) },
          { type: 'text', text: (cleanStr(city) || 'India').slice(0, 60) },
          { type: 'text', text: cleanStr(refCode).slice(0, 40) || 'AI-CALL' }
        ]
      }]
    }
  };
}

function buildKitDocumentPayloadV12143({ to10, link } = {}) {
  return {
    messaging_product: 'whatsapp',
    to: `91${cleanStr(to10).replace(/\D/g, '').slice(-10)}`,
    type: 'document',
    document: {
      link: cleanStr(link) || KIT_BOOKLET_URL_V12143,
      filename: 'Samyak Official Franchise Booklet.pdf',
      caption: 'Samyak Computer Classes — Official Franchise Kit (164+ Centers). Call 74138.50777 / 74138.10777.'
    }
  };
}

/** Exactly 3 lines for the live-transfer WhatsApp brief. */
function buildPreTransferBriefV12143({ name, mobile10, city, summary, reason } = {}) {
  const mob = cleanStr(mobile10).replace(/\D/g, '').slice(-10);
  const why = cleanStr(summary || reason || 'Caller asked to speak to the Franchise team').replace(/\s+/g, ' ').slice(0, 220);
  return [
    '🔥 LIVE TRANSFER INCOMING — PICK UP NOW!',
    `👤 ${cleanStr(name) || 'Franchise Caller'} (${mob || 'unknown'}) | 📍 ${cleanStr(city) || 'City not captured'}`,
    `💬 ${why}`
  ].join('\n');
}

function withTimeoutV12143(promise, ms, fallbackValue) {
  let t = null;
  return Promise.race([
    Promise.resolve(promise).catch((e) => (typeof fallbackValue === 'function' ? fallbackValue(e) : fallbackValue)),
    new Promise((resolve) => { t = setTimeout(() => resolve(typeof fallbackValue === 'function' ? fallbackValue(new Error('TIMEOUT')) : fallbackValue), ms); })
  ]).finally(() => { if (t) clearTimeout(t); });
}

/**
 * Live 74138.10777 Meta Cloud API sender (same Graph v20.0 endpoint + env names as
 * samyak_v10777_whatsapp_chat_inbox_engine.js reply route). Never logs the token.
 */
async function sendWa10777V12143(payload, { fetchImpl, timeoutMs = 8000 } = {}) {
  const phoneId = cleanStr(process.env.WA_FRANCHISE_10777_PHONE_ID || '');
  const token = cleanStr(process.env.WA_FRANCHISE_10777_ACCESS_TOKEN || '');
  if (!phoneId || !token) return { ok: false, configured: false, error: 'META_10777_NOT_CONFIGURED (WA_FRANCHISE_10777_PHONE_ID / WA_FRANCHISE_10777_ACCESS_TOKEN)' };
  const f = fetchImpl || (typeof fetch === 'function' ? fetch : null);
  if (!f) return { ok: false, configured: true, error: 'fetch unavailable' };
  const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
  try {
    const r = await f(`https://graph.facebook.com/v20.0/${encodeURIComponent(phoneId)}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: ctrl ? ctrl.signal : undefined
    });
    const j = await (r && typeof r.json === 'function' ? r.json().catch(() => ({})) : {});
    if (r && r.ok && j && Array.isArray(j.messages) && j.messages[0]) {
      return { ok: true, configured: true, messageId: cleanStr(j.messages[0].id), httpStatus: r.status };
    }
    const em = j && j.error ? `${cleanStr(j.error.code)} ${cleanStr(j.error.message)}`.trim() : '';
    return { ok: false, configured: true, httpStatus: r ? r.status : 0, error: em || `Meta HTTP ${r ? r.status : 0}` };
  } catch (e) {
    return { ok: false, configured: true, error: cleanStr(e && (e.name === 'AbortError' ? 'Meta send timeout' : e.message)) || 'Meta network error' };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

// ---- Inbound caller context lookup (Bolna pre-call) — pure helpers ----
const INBOUND_LOOKUP_BUDGET_MS_V12143 = 150;
const STUDENT_REDIRECT_NOTE_V12143 = 'Existing student — politely redirect to Student Helpline nine one zero five, one zero six, one zero five.';
const NEW_CALLER_CTX_V12143 = Object.freeze({ caller_type: 'NEW_CALLER', lead_name: '', lead_city: '', notes: 'First-time caller.' });

function timingSafeStrEqV12143(a, b) {
  const sa = Buffer.from(String(a || ''), 'utf8');
  const sb = Buffer.from(String(b || ''), 'utf8');
  if (!sa.length || sa.length !== sb.length) return false;
  return crypto.timingSafeEqual(sa, sb);
}

/** Fail-closed auth: 503 when no secret can be verified, 401 when the Bearer token is missing / wrong, else null. */
function inboundLookupAuthV12143(authHeader, secret) {
  const sec = cleanStr(secret);
  if (!sec) return { status: 503, error: 'Inbound lookup secret cannot be verified yet (503).' };
  const m = /^Bearer\s+(.+)$/i.exec(cleanStr(authHeader));
  if (!m || !timingSafeStrEqV12143(m[1].trim(), sec)) return { status: 401, error: 'Invalid or missing Bearer token (401).' };
  return null;
}

/** Priority: Franchise lead > admitted student > student lead > new caller. */
function buildInboundCallerContextV12143({ fran, adm, lead } = {}) {
  if (fran) {
    return {
      caller_type: 'FRANCHISE_LEAD',
      lead_name: cleanStr(fran.investor_name).slice(0, 120),
      lead_city: cleanStr(fran.city).slice(0, 120),
      stage: cleanStr(fran.stage).slice(0, 60),
      owner: cleanStr(fran.owner_name).slice(0, 120),
      last_summary: cleanStr(fran.last_summary).slice(0, 600),
      notes: cleanStr(fran.notes_summary).slice(0, 600)
    };
  }
  if (adm) return { caller_type: 'STUDENT', lead_name: cleanStr(adm.student_name).slice(0, 120), lead_city: cleanStr(adm.branch_code).slice(0, 140), notes: STUDENT_REDIRECT_NOTE_V12143 };
  if (lead) return { caller_type: 'STUDENT', lead_name: cleanStr(lead.student_name).slice(0, 120), lead_city: cleanStr(lead.branch_canon || lead.city_or_pin).slice(0, 140), notes: STUDENT_REDIRECT_NOTE_V12143 };
  return Object.assign({}, NEW_CALLER_CTX_V12143);
}

/** Three indexed lookups in parallel (franchise mobile_10, admissions mobile_last4 + full digits, LeadOS mobile_10). */
async function lookupInboundCallerV12143(pool, mobile10) {
  const mob = cleanStr(mobile10).replace(/\D/g, '').slice(-10);
  if (!pool || !/^\d{10}$/.test(mob)) return Object.assign({}, NEW_CALLER_CTX_V12143);
  const one = (sql, params) => pool.query(sql, params).then((r) => (r && r.rows && r.rows[0]) || null).catch(() => null);
  const [fran, adm, lead] = await Promise.all([
    one(`SELECT f.investor_name, f.city, f.stage, f.owner_name, f.notes_summary,
            (SELECT b.summary FROM samyak_v12138_bolna_calls b
              WHERE b.mobile_10 = f.mobile_10 AND b.initiated_by = 'BOLNA_WEBHOOK' AND COALESCE(b.summary, '') <> ''
              ORDER BY b.created_at DESC LIMIT 1) AS last_summary
          FROM franchise_b2b_leads_v854 f
         WHERE f.mobile_10 = $1 OR f.alt_mobile = $1
         ORDER BY (f.mobile_10 = $1) DESC, f.updated_at DESC LIMIT 1`, [mob]),
    one(`SELECT student_name, branch_code FROM admissions
          WHERE mobile_last4 = $2 AND right(regexp_replace(COALESCE(mobile_raw, ''), '\\D', '', 'g'), 10) = $1 LIMIT 1`, [mob, mob.slice(-4)]),
    one(`SELECT student_name, branch_canon, city_or_pin FROM mumbai_leados_leads_v530 WHERE mobile_10 = $1 OR alt_mobile_10 = $1 LIMIT 1`, [mob])
  ]);
  return buildInboundCallerContextV12143({ fran, adm, lead });
}

function pickMobileFromJsonRowV12143(obj) {
  if (!obj || typeof obj !== 'object') return '';
  for (const [k, v] of Object.entries(obj)) {
    if (!/mob|phone|whats|contact/i.test(k)) continue;
    const d = cleanStr(v).replace(/\D/g, '').slice(-10);
    if (/^[6-9]\d{9}$/.test(d)) return d;
  }
  return '';
}

let tablesReadyPromiseV12138Bolna = null;
async function ensureBolnaTablesV12138(pool) {
  if (!pool || typeof pool.query !== 'function') return;
  if (!tablesReadyPromiseV12138Bolna) {
    tablesReadyPromiseV12138Bolna = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS samyak_v12138_bolna_config (
          cfg_key VARCHAR(64) PRIMARY KEY,
          enabled BOOLEAN DEFAULT FALSE,
          agent_id VARCHAR(128) DEFAULT '',
          caller_id VARCHAR(32) DEFAULT '7413810777',
          working_start_ist VARCHAR(10) DEFAULT '10:00',
          working_end_ist VARCHAR(10) DEFAULT '19:30',
          webhook_secret VARCHAR(128) DEFAULT '',
          updated_by VARCHAR(160) DEFAULT '',
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS samyak_v12138_bolna_calls (
          call_id VARCHAR(80) PRIMARY KEY,
          lead_id VARCHAR(80) DEFAULT '',
          mobile_10 VARCHAR(20) DEFAULT '',
          investor_name VARCHAR(200) DEFAULT '',
          city VARCHAR(120) DEFAULT '',
          caller_id VARCHAR(32) DEFAULT '7413810777',
          agent_id VARCHAR(128) DEFAULT '',
          initiated_by VARCHAR(160) DEFAULT '',
          status VARCHAR(40) DEFAULT 'QUEUED',
          duration_sec INT DEFAULT 0,
          summary TEXT DEFAULT '',
          transcript TEXT DEFAULT '',
          recording_url TEXT DEFAULT '',
          bolna_execution_id VARCHAR(120) DEFAULT '',
          raw_payload_json JSONB DEFAULT '{}'::jsonb,
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );
        CREATE INDEX IF NOT EXISTS idx_v12138_bolna_calls_lead ON samyak_v12138_bolna_calls (lead_id, created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_v12138_bolna_calls_mob ON samyak_v12138_bolna_calls (mobile_10, created_at DESC);
      `).catch(() => {});
      // v12.1.43 Step 2: extracted fields, WA-kit idempotency, batch link + batches table
      for (const stmt of [
        `ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS batch_id VARCHAR(60) DEFAULT ''`,
        `ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS lead_temperature VARCHAR(40) DEFAULT ''`,
        `ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS next_action TEXT DEFAULT ''`,
        `ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS city_and_area TEXT DEFAULT ''`,
        `ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS space_and_budget TEXT DEFAULT ''`,
        `ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS background_and_notes TEXT DEFAULT ''`,
        `ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS extracted_json JSONB DEFAULT '{}'::jsonb`,
        `ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS wa_kit_status VARCHAR(200) DEFAULT ''`,
        `ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS wa_kit_message_id VARCHAR(120) DEFAULT ''`,
        `ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS wa_kit_sent_at TIMESTAMPTZ`,
        // v12.1.61 (Gate 180): caller attribution + Meta wamid (TEXT; the v12161 boot migration turns every VARCHAR into TEXT)
        `ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS initiated_by_name TEXT NOT NULL DEFAULT ''`,
        `ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS initiated_by_email TEXT NOT NULL DEFAULT ''`,
        `ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS wa_kit_wamid TEXT NOT NULL DEFAULT ''`,
        `ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS purpose TEXT NOT NULL DEFAULT ''`,
        `CREATE INDEX IF NOT EXISTS idx_v12143_bolna_calls_batch ON samyak_v12138_bolna_calls (batch_id)`,
        `CREATE TABLE IF NOT EXISTS samyak_v12138_bolna_batches (
           batch_id VARCHAR(60) PRIMARY KEY,
           status VARCHAR(40) NOT NULL DEFAULT 'QUEUED',
           total INT NOT NULL DEFAULT 0,
           processed INT NOT NULL DEFAULT 0,
           initiated INT NOT NULL DEFAULT 0,
           skipped INT NOT NULL DEFAULT 0,
           failed INT NOT NULL DEFAULT 0,
           concurrency INT NOT NULL DEFAULT 5,
           skip_reasons_json JSONB DEFAULT '{}'::jsonb,
           last_error TEXT DEFAULT '',
           created_by VARCHAR(160) DEFAULT '',
           stop_requested BOOLEAN NOT NULL DEFAULT FALSE,
           created_at TIMESTAMPTZ DEFAULT NOW(),
           updated_at TIMESTAMPTZ DEFAULT NOW()
         )`,
        `CREATE INDEX IF NOT EXISTS idx_v12143_bolna_batches_status ON samyak_v12138_bolna_batches (status, updated_at DESC)`
      ]) {
        await pool.query(stmt).catch((e) => console.error('[V12143_BOLNA_DDL_ERR]', e && e.message));
      }
    })();
  }
  return tablesReadyPromiseV12138Bolna;
}

function mountSamyakV12138BolnaRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : (() => null);
  const samyakV700 = deps.samyakV700 || null;
  // v12.1.43 Step 2 deps (all optional; injectable for the offline Gate 157)
  const samyakV854 = deps.samyakV854 || null;
  const nowMsFn = typeof deps.nowMs === 'function' ? deps.nowMs : (() => Date.now());
  const fetchImpl = typeof deps.fetchImpl === 'function' ? deps.fetchImpl : null;
  const bolnaPost = typeof deps.bolnaPostImpl === 'function' ? deps.bolnaPostImpl : bolnaHttpPostJson;
  const sleepFn = typeof deps.sleep === 'function' ? deps.sleep : ((ms) => new Promise((r) => setTimeout(r, ms)));
  const staggerMs = Number.isFinite(deps.batchStaggerMs) ? deps.batchStaggerMs : BATCH_STAGGER_MS_V12143;
  const batchJobsV12143 = new Map(); // batchId -> Promise (this instance only; stop is via PG stop_requested)
  const lastKnownCfgV12143 = { loaded: false, secret: '' }; // pre-transfer secret check never fails open on a slow PG

  // Transfer-alert recipients: Dev (env override or 7413889911) + Komal (env -> staff access row -> 7413850777).
  const alertMobilesCacheV12143 = { komal: '', at: 0 };
  async function refreshKomalMobileV12143(pool) {
    const envMob = cleanStr(process.env.BOLNA_TRANSFER_ALERT_KOMAL_MOBILE || '').replace(/\D/g, '').slice(-10);
    if (/^[6-9]\d{9}$/.test(envMob)) { alertMobilesCacheV12143.komal = envMob; alertMobilesCacheV12143.at = Date.now(); return envMob; }
    if (pool && Date.now() - alertMobilesCacheV12143.at > 10 * 60 * 1000) {
      alertMobilesCacheV12143.at = Date.now();
      try {
        const pats = KOMAL_EMAILS_V12143.map((e) => `%${e}%`).concat(['%komal rathore%']);
        const r = await pool.query(`SELECT to_jsonb(a) AS j FROM mumbai_portal_access_v52 a WHERE to_jsonb(a)::text ILIKE ANY($1::text[]) LIMIT 10`, [pats]);
        for (const row of r.rows || []) {
          const m = pickMobileFromJsonRowV12143(row.j);
          if (m) { alertMobilesCacheV12143.komal = m; break; }
        }
      } catch (_eKm) {}
    }
    return alertMobilesCacheV12143.komal || KOMAL_ALERT_MOBILE_FALLBACK_V12143;
  }
  function transferAlertRecipientsV12143() {
    const dev = cleanStr(process.env.BOLNA_TRANSFER_ALERT_DEV_MOBILE || DEV_ALERT_MOBILE_DEFAULT_V12143).replace(/\D/g, '').slice(-10);
    const komal = alertMobilesCacheV12143.komal || KOMAL_ALERT_MOBILE_FALLBACK_V12143;
    return Array.from(new Set([dev, komal].filter((m) => /^[6-9]\d{9}$/.test(m))));
  }
  setTimeout(() => {
    const p0 = getPool();
    refreshKomalMobileV12143(p0).catch(() => {});
    if (p0) loadBolnaCfg(p0).catch(() => {});
  }, 15000).unref?.();

  function webhookSecretOkV12143(req, cfg) {
    // v12.1.61: Bolna sends no secret; the v12161 pre-route verifies the execution with the Bolna API instead.
    if (req && req.samyakBolnaVerifiedV12161) return true;
    const expectedSec = cfg && cfg.webhookSecretRaw;
    if (!expectedSec) return true;
    const provided = cleanStr(
      req.headers['x-bolna-webhook-secret'] ||
      req.headers['x-webhook-secret'] ||
      (req.query && req.query.secret) ||
      String(req.headers.authorization || '').replace(/^Bearer\s+/i, '')
    );
    return provided === expectedSec;
  }

  // Dial one lead + log call row + prepend lead timeline + bump last_activity_at (pins to Row 1).
  async function dialAndLogBatchLeadV12143(pool, cfg, apiKey, actor, batchId, ld) {
    const callId = `BLN-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    let status = 'API_ERROR';
    let executionId = '';
    let summary = '';
    try {
      const resp = await bolnaPost('https://api.bolna.ai/call', apiKey, {
        agent_id: cfg.agentId,
        recipient_phone_number: `+91${ld.mobile10}`,
        from_phone_number: `+91${cleanStr(cfg.callerId).replace(/\D/g, '').slice(-10)}`,
        user_data: { lead_id: ld.leadId, investor_name: ld.investorName, city: ld.city, batch_id: batchId, purpose: cleanStr(actor.purpose) }
      });
      if (resp && resp.status >= 200 && resp.status < 300) {
        status = 'INITIATED';
        executionId = cleanStr((resp.json && (resp.json.execution_id || resp.json.call_id || resp.json.id)) || '');
        summary = `Bolna AI batch call initiated from ${cfg.callerId} (${executionId || callId}) · batch ${batchId}.`;
      } else {
        summary = `Bolna API returned HTTP ${resp ? resp.status : 0}: ${cleanStr(resp && resp.raw).slice(0, 140)}`;
      }
    } catch (errB) {
      summary = cleanStr(errB && errB.message) || 'Bolna call request failed';
    }
    await pool.query(
      `INSERT INTO samyak_v12138_bolna_calls
         (call_id, lead_id, mobile_10, investor_name, city, caller_id, agent_id, initiated_by, status, summary, bolna_execution_id, batch_id,
          initiated_by_name, initiated_by_email, purpose, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,NOW(),NOW())`,
      [callId, ld.leadId, ld.mobile10, ld.investorName, ld.city, cfg.callerId, cfg.agentId, actor.email, status, summary, executionId, batchId,
        `${actor.displayName || actor.email}${actor.purpose === 'AI_NURTURE' ? ' (AI Nurture Pool)' : ' (Bulk)'}`, actor.email, cleanStr(actor.purpose)]
    ).catch((e) => console.error('[V12143_BOLNA_BATCH_CALL_LOG_ERR]', e && e.message));
    if (ld.leadId) {
      const ev = { ts: nowIstStamp(), type: 'BOLNA_AI_CALL', actor: `${actor.displayName || actor.email} (AI Batch)`, stage: 'AI Call', callId, batchId, status, note: summary };
      await pool.query(
        `UPDATE franchise_b2b_leads_v854
            SET timeline_json = jsonb_build_array($2::jsonb) || COALESCE(timeline_json, '[]'::jsonb),
                updated_at = NOW(), last_activity_at = NOW()
          WHERE lead_id = $1`,
        [ld.leadId, JSON.stringify(ev)]
      ).catch((e) => console.error('[V12143_BOLNA_BATCH_TIMELINE_ERR]', e && e.message));
    }
    return status;
  }

  async function runBolnaBatchV12143(pool, batchId, queue, cfg, apiKey, actor, concurrency) {
    let initiated = 0;
    let failed = 0;
    let processed = 0;
    let finalStatus = 'COMPLETED';
    let lastError = '';
    await pool.query(`UPDATE samyak_v12138_bolna_batches SET status = 'RUNNING', updated_at = NOW() WHERE batch_id = $1`, [batchId]).catch(() => {});
    for (let i = 0; i < queue.length; i += concurrency) {
      const st = await pool.query(`SELECT stop_requested FROM samyak_v12138_bolna_batches WHERE batch_id = $1`, [batchId]).catch(() => ({ rows: [] }));
      if (st.rows && st.rows[0] && st.rows[0].stop_requested) { finalStatus = 'STOPPED'; break; }
      if (!isWithinIstWindowV12143(cfg.workingStartIst, cfg.workingEndIst, nowMsFn())) { finalStatus = 'PAUSED_OUTSIDE_HOURS'; lastError = `Auto-paused: outside IST working hours ${cfg.workingStartIst}-${cfg.workingEndIst}`; break; }
      const chunk = queue.slice(i, i + concurrency);
      const results = await Promise.all(chunk.map((ld) => dialAndLogBatchLeadV12143(pool, cfg, apiKey, actor, batchId, ld).catch(() => 'API_ERROR')));
      for (const s of results) { processed++; if (s === 'INITIATED') initiated++; else failed++; }
      await pool.query(
        `UPDATE samyak_v12138_bolna_batches SET processed = $2, initiated = $3, failed = $4, updated_at = NOW() WHERE batch_id = $1`,
        [batchId, processed, initiated, failed]
      ).catch(() => {});
      if (i + concurrency < queue.length) await sleepFn(staggerMs);
    }
    await pool.query(
      `UPDATE samyak_v12138_bolna_batches SET status = $2, processed = $3, initiated = $4, failed = $5, last_error = $6, updated_at = NOW() WHERE batch_id = $1`,
      [batchId, finalStatus, processed, initiated, failed, lastError]
    ).catch(() => {});
    await truthLockV12136.bumpGlobalMutationEpochV12136(pool, 'GLOBAL', 'v12143_bolna_batch', actor.email).catch(() => {});
    return { finalStatus, processed, initiated, failed };
  }

  function resolveActor(req) {
    // v12.1.49: verified session identity ONLY (query ?email= / x-samyak-user headers are spoofable on GET routes).
    const email = cleanLow((req && (req.samyakActorEmail || req.samyakVerifiedEmail)) || '');
    const realEmail = cleanLow((req && req.samyakVerifiedEmail) || email);
    const viewAsRole = cleanStr((req.query && req.query.viewAsRole) || (req.body && req.body.viewAsRole) || '');
    let v = null;
    if (samyakV700 && typeof samyakV700.classifyViewerAccessV700 === 'function' && email) {
      try { v = samyakV700.classifyViewerAccessV700(email, viewAsRole, realEmail); } catch (_e) {}
    }
    const isPartner = Boolean(v && v.isPartner);
    const isCmd = Boolean((v && v.isEffectiveCmd) || (realEmail === CMD_EMAIL_BOLNA && (!email || email === CMD_EMAIL_BOLNA)));
    const isAdmin = Boolean(isCmd || (v && (v.isAdmin || v.isSubAdmin)));
    const canFranchiseCall = Boolean(
      !isPartner &&
      !(v && v.isFranchiseSupportOnly) &&
      (isCmd || isAdmin || (v && v.canSeeFranchiseB2bLeads) || FRANCHISE_BDM_EMAILS_V12138.has(email))
    );
    return { email, realEmail, displayName: cleanStr((v && v.displayName) || email), isCmd, isAdmin, isPartner, canFranchiseCall };
  }

  async function loadBolnaCfg(pool) {
    await ensureBolnaTablesV12138(pool);
    const r = pool ? await pool.query(`SELECT * FROM samyak_v12138_bolna_config WHERE cfg_key = 'DEFAULT' LIMIT 1`).catch(() => ({ rows: [] })) : { rows: [] };
    const row = (r.rows && r.rows[0]) || {};
    if (r.rows && r.rows.length) {
      lastKnownCfgV12143.loaded = true;
      lastKnownCfgV12143.secret = cleanStr(process.env.BOLNA_WEBHOOK_SECRET || row.webhook_secret || '');
    }
    return {
      enabled: Boolean(row.enabled),
      agentId: cleanStr(row.agent_id || process.env.BOLNA_AGENT_ID || ''),
      callerId: cleanStr(row.caller_id || '7413810777'),
      workingStartIst: cleanStr(row.working_start_ist || '10:00'),
      workingEndIst: cleanStr(row.working_end_ist || '19:30'),
      webhookSecretRaw: cleanStr(process.env.BOLNA_WEBHOOK_SECRET || row.webhook_secret || ''),
      webhookSecretConfigured: Boolean(cleanStr(process.env.BOLNA_WEBHOOK_SECRET || row.webhook_secret || '')),
      bolnaApiKeyConfigured: Boolean(cleanStr(process.env.BOLNA_API_KEY || '')),
      updatedBy: cleanStr(row.updated_by || ''),
      updatedAt: row.updated_at || null
    };
  }

  // 1. Admin Config (strictly Admin / CMD; 403 for everyone else)
  app.get('/api/v12138/bolna/config', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const a = resolveActor(req);
    if (!a.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    if (!a.isAdmin) return res.status(403).json({ ok: false, error: 'Bolna AI settings are restricted to CMD & Admins.' });
    const cfg = await loadBolnaCfg(getPool());
    const safeCfg = Object.assign({}, cfg);
    delete safeCfg.webhookSecretRaw;
    return res.json({ ok: true, config: safeCfg });
  });

  app.post('/api/v12138/bolna/config', async (req, res) => {
    const a = resolveActor(req);
    if (!a.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    if (!a.isAdmin) return res.status(403).json({ ok: false, error: 'Bolna AI settings are restricted to CMD & Admins.' });
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'DB unavailable' });
    await ensureBolnaTablesV12138(pool);
    const b = req.body || {};
    const prev = await loadBolnaCfg(pool);
    const enabled = b.enabled !== undefined ? Boolean(b.enabled) : prev.enabled;
    const agentId = b.agentId !== undefined ? cleanStr(b.agentId).slice(0, 120) : prev.agentId;
    const callerId = cleanStr(b.callerId || prev.callerId || '7413810777').slice(0, 24) || '7413810777';
    const workingStartIst = cleanStr(b.workingStartIst || prev.workingStartIst || '10:00').slice(0, 10);
    const workingEndIst = cleanStr(b.workingEndIst || prev.workingEndIst || '19:30').slice(0, 10);
    const webhookSecret = cleanStr(b.webhookSecret) ? cleanStr(b.webhookSecret).slice(0, 120) : prev.webhookSecretRaw;

    await pool.query(
      `INSERT INTO samyak_v12138_bolna_config
         (cfg_key, enabled, agent_id, caller_id, working_start_ist, working_end_ist, webhook_secret, updated_by, updated_at)
       VALUES ('DEFAULT',$1,$2,$3,$4,$5,$6,$7,NOW())
       ON CONFLICT (cfg_key) DO UPDATE SET
         enabled = EXCLUDED.enabled,
         agent_id = EXCLUDED.agent_id,
         caller_id = EXCLUDED.caller_id,
         working_start_ist = EXCLUDED.working_start_ist,
         working_end_ist = EXCLUDED.working_end_ist,
         webhook_secret = CASE WHEN EXCLUDED.webhook_secret <> '' THEN EXCLUDED.webhook_secret ELSE samyak_v12138_bolna_config.webhook_secret END,
         updated_by = EXCLUDED.updated_by,
         updated_at = NOW()`,
      [enabled, agentId, callerId, workingStartIst, workingEndIst, webhookSecret, a.email]
    );
    await truthLockV12136.bumpGlobalMutationEpochV12136(pool, 'GLOBAL', 'v12138_bolna_config', a.email).catch(() => {});
    const saved = await loadBolnaCfg(pool);
    delete saved.webhookSecretRaw;
    return res.json({ ok: true, config: saved });
  });

  // 2. List Bolna Call History (Franchise BDM / CMD / Admin ONLY; others 403)
  app.get('/api/v12138/bolna/calls', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const a = resolveActor(req);
    if (!a.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    if (!a.canFranchiseCall) return res.status(403).json({ ok: false, error: 'Bolna Franchise call logs are restricted to Franchise BDM Team, Admins & CMD.' });
    const pool = getPool();
    await ensureBolnaTablesV12138(pool);
    const leadId = cleanStr(req.query.leadId || '');
    const lim = Math.min(100, Math.max(5, parseInt(req.query.limit || '40', 10) || 40));
    const q = pool
      ? await pool.query(
          leadId
            ? `SELECT * FROM samyak_v12138_bolna_calls WHERE lead_id = $1 ORDER BY created_at DESC LIMIT $2`
            : `SELECT * FROM samyak_v12138_bolna_calls ORDER BY created_at DESC LIMIT $1`,
          leadId ? [leadId, lim] : [lim]
        ).catch(() => ({ rows: [] }))
      : { rows: [] };
    return res.json({ ok: true, count: (q.rows || []).length, calls: q.rows || [] });
  });

  // 3. Trigger 1-Click Bolna AI Call on Franchise Lead
  app.post('/api/v12138/bolna/call-lead', async (req, res) => {
    const a = resolveActor(req);
    if (!a.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    if (!a.canFranchiseCall) {
      return res.status(403).json({ ok: false, error: 'Bolna AI calling is strictly restricted to Franchise BDM Team, Admins & CMD.' });
    }
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'DB unavailable' });
    await ensureBolnaTablesV12138(pool);

    const b = req.body || {};
    const leadId = cleanStr(b.leadId || '');
    let leadRow = null;
    if (leadId) {
      const lr = await pool.query(`SELECT lead_id, investor_name, mobile_10, city, timeline_json, call_count FROM franchise_b2b_leads_v854 WHERE lead_id = $1 LIMIT 1`, [leadId]).catch(() => ({ rows: [] }));
      leadRow = (lr.rows && lr.rows[0]) || null;
    }
    const mobile10 = cleanStr((leadRow && leadRow.mobile_10) || b.mobile || b.phone).replace(/\D/g, '').slice(-10);
    if (mobile10.length !== 10) {
      return res.status(400).json({ ok: false, error: 'Valid 10-digit Franchise lead mobile number is required.' });
    }
    const investorName = cleanStr((leadRow && leadRow.investor_name) || b.investorName || 'Franchise Investor');
    const city = cleanStr((leadRow && leadRow.city) || b.city || '');
    const cfg = await loadBolnaCfg(pool);
    const bolnaApiKey = cleanStr(process.env.BOLNA_API_KEY || '');
    const dryRun = Boolean(b.dryRun || b.sanityDryRun);
    const callId = `BLN-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    let status = 'CONFIG_REQUIRED';
    let executionId = '';
    let summary = 'Bolna AI call queued in Portal (configure BOLNA_API_KEY & Agent ID in Admin -> Rules for live dialing from 74138.10777).';

    if (dryRun) {
      status = 'DRY_RUN_VALIDATED';
      summary = 'Dry-run validated Franchise B2B Bolna call trigger on 74138.10777.';
    } else if (cfg.enabled && bolnaApiKey && cfg.agentId) {
      try {
        const resp = await bolnaHttpPostJson('https://api.bolna.ai/call', bolnaApiKey, {
          agent_id: cfg.agentId,
          recipient_phone_number: `+91${mobile10}`,
          from_phone_number: `+91${cfg.callerId.replace(/\D/g, '').slice(-10)}`,
          user_data: { lead_id: leadId || '', investor_name: investorName, city }
        });
        if (resp.status >= 200 && resp.status < 300) {
          status = 'INITIATED';
          executionId = cleanStr((resp.json && (resp.json.execution_id || resp.json.call_id || resp.json.id)) || '');
          summary = `Bolna AI outbound call initiated from 74138.10777 (${executionId || callId}).`;
        } else {
          status = 'API_ERROR';
          summary = `Bolna API returned HTTP ${resp.status}: ${cleanStr(resp.raw).slice(0, 140)}`;
        }
      } catch (errB) {
        status = 'API_ERROR';
        summary = cleanStr(errB && errB.message || 'Bolna call request failed');
      }
    }

    if (!dryRun) {
      await pool.query(
        `INSERT INTO samyak_v12138_bolna_calls
           (call_id, lead_id, mobile_10, investor_name, city, caller_id, agent_id, initiated_by, status, summary, bolna_execution_id,
            initiated_by_name, initiated_by_email, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,NOW(),NOW())`,
        [callId, leadId, mobile10, investorName, city, cfg.callerId, cfg.agentId, a.email, status, summary, executionId, a.displayName || a.email, a.email]
      );
      if (leadRow && leadRow.lead_id) {
        const prevTl = Array.isArray(leadRow.timeline_json) ? leadRow.timeline_json : [];
        const nextTl = [{
          ts: nowIstStamp(),
          type: 'BOLNA_AI_CALL',
          actor: a.displayName || a.email,
          stage: 'AI Call',
          callId,
          status,
          triggeredBy: a.displayName || a.email,
          note: `${summary} · Triggered by: ${a.displayName || a.email}`
        }].concat(prevTl).slice(0, 120);
        await pool.query(
          `UPDATE franchise_b2b_leads_v854 SET timeline_json = $2::jsonb, updated_at = NOW(), last_activity_at = NOW() WHERE lead_id = $1`,
          [leadRow.lead_id, JSON.stringify(nextTl)]
        ).catch(() => {});
      }
      await truthLockV12136.bumpGlobalMutationEpochV12136(pool, 'GLOBAL', 'v12138_bolna_call', a.email).catch(() => {});
    }

    return res.json({
      ok: true,
      dryRun,
      callId,
      leadId: leadRow ? leadRow.lead_id : leadId,
      callerId: cfg.callerId,
      status,
      executionId,
      bolnaConfigured: Boolean(cfg.enabled && bolnaApiKey && cfg.agentId),
      summary
    });
  });

  // 4. Bolna Webhook — completion status, duration, summary, transcript, recording, extracted fields
  //    + v12.1.43: inbound new-number upsert + idempotent auto WhatsApp Franchise Kit (74138.10777)
  app.post('/api/v12138/bolna/webhook', async (req, res) => {
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'DB unavailable' });
    await ensureBolnaTablesV12138(pool);
    const cfg = await loadBolnaCfg(pool);
    if (!webhookSecretOkV12143(req, cfg)) {
      return res.status(401).json({ ok: false, error: 'Invalid Bolna webhook secret (401).' });
    }

    const b = req.body || {};
    const execId = cleanStr(b.execution_id || b.id || b.call_id || b.callId || '');
    const callId = execId ? `BLN-${execId.slice(0, 64)}` : `BLN-WH-${Date.now()}`;
    const userData = (b.context_details && b.context_details.recipient_data) || b.user_data || {};
    const tel = (b.telephony_data && typeof b.telephony_data === 'object') ? b.telephony_data : {};
    let leadId = cleanStr(b.leadId || b.lead_id || userData.lead_id || '');
    const isInbound = /inbound/i.test(cleanStr(tel.call_type || b.call_type || b.direction));
    const mobileRaw = isInbound
      ? (tel.from_number || b.from_number || b.user_number || b.recipient_phone_number || b.mobile || b.phone || userData.mobile)
      : (b.recipient_phone_number || tel.to_number || b.user_number || b.mobile || b.phone || userData.mobile);
    const mobile10 = cleanStr(mobileRaw).replace(/\D/g, '').slice(-10);
    const status = cleanStr(b.status || b.call_status || 'COMPLETED').toUpperCase();
    const durationSec = Math.max(0, Math.round(Number(b.conversation_duration || b.duration_sec || b.duration || tel.duration || 0)));
    const ex = parseBolnaExtractionsV12143(b);
    const summary = cleanStr(b.summary || ex.summary || b.notes || `Bolna AI call ${status} (${durationSec}s)`).slice(0, 2000);
    const transcript = cleanStr(typeof b.transcript === 'string' ? b.transcript : JSON.stringify(b.transcript || '')).slice(0, 12000);
    const recordingUrl = cleanStr(b.recording_url || tel.recording_url || '').slice(0, 500);
    const dryRun = Boolean(b.sanityDryRun || b.dryRun);

    const findLead = async () => {
      if (leadId) {
        const lr = await pool.query(`SELECT lead_id, investor_name, city, mobile_10, timeline_json, call_count FROM franchise_b2b_leads_v854 WHERE lead_id = $1 LIMIT 1`, [leadId]).catch(() => ({ rows: [] }));
        if (lr.rows && lr.rows[0]) return lr.rows[0];
      }
      if (mobile10.length === 10) {
        const mr = await pool.query(`SELECT lead_id, investor_name, city, mobile_10, timeline_json, call_count FROM franchise_b2b_leads_v854 WHERE mobile_10 = $1 OR alt_mobile = $1 ORDER BY updated_at DESC LIMIT 1`, [mobile10]).catch(() => ({ rows: [] }));
        if (mr.rows && mr.rows[0]) return mr.rows[0];
      }
      return null;
    };
    let matchedLead = await findLead();
    let leadUpserted = false;

    // Brand-new inbound number (not STUDENT_WRONG_NUMBER) -> create the Franchise lead (safe ids via v854 ingest).
    if (!dryRun && !matchedLead && /^[6-9]\d{9}$/.test(mobile10) && ex.leadTemperature !== 'STUDENT_WRONG_NUMBER' && durationSec >= 15 &&
        samyakV854 && typeof samyakV854.ingestExternalFranchiseLeadV854 === 'function') {
      try {
        const up = await samyakV854.ingestExternalFranchiseLeadV854(pool, {
          full_name: cleanStr(userData.investor_name || b.caller_name || 'Franchise Investor (AI Call)'),
          phone: mobile10,
          city: ex.cityAndArea,
          source: 'Bolna AI 74138.10777',
          platform: 'AI Voice Call',
          campaign: isInbound ? 'Inbound AI Call +91 74138 10777' : 'Bolna AI Outbound',
          notes: `Bolna AI ${ex.leadTemperature || ''} · ${summary}`.slice(0, 300)
        }, { defaultSource: 'Bolna AI 74138.10777', path: '/api/v12138/bolna/webhook' });
        leadUpserted = Boolean(up && up.ok);
      } catch (eUp) {
        console.error('[V12143_BOLNA_INBOUND_UPSERT_ERR]', eUp && eUp.message);
      }
      matchedLead = await findLead();
    }
    if (matchedLead) leadId = matchedLead.lead_id;

    let kit = { attempted: false, reason: 'DRY_RUN', note: '' };
    let persisted = false;
    let saveError = '';
    if (!dryRun) {
      // v12.1.61 (Gate 180): DB save, Auto-WhatsApp and timeline / task each run in their own try / catch with
      // structured [Bolna Webhook] logs — one failing step can no longer 500 the webhook or block the others.
      try {
        await pool.query(
          `INSERT INTO samyak_v12138_bolna_calls
             (call_id, lead_id, mobile_10, investor_name, city, caller_id, agent_id, initiated_by, status, duration_sec, summary, transcript, recording_url, bolna_execution_id, raw_payload_json,
              lead_temperature, next_action, city_and_area, space_and_budget, background_and_notes, extracted_json, created_at, updated_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,'BOLNA_WEBHOOK',$8,$9,$10,$11,$12,$13,$14::jsonb,$15,$16,$17,$18,$19,$20::jsonb,NOW(),NOW())
           ON CONFLICT (call_id) DO UPDATE SET
             lead_id = CASE WHEN EXCLUDED.lead_id <> '' THEN EXCLUDED.lead_id ELSE samyak_v12138_bolna_calls.lead_id END,
             status = EXCLUDED.status,
             duration_sec = EXCLUDED.duration_sec,
             summary = CASE WHEN EXCLUDED.summary <> '' THEN EXCLUDED.summary ELSE samyak_v12138_bolna_calls.summary END,
             transcript = CASE WHEN EXCLUDED.transcript <> '' THEN EXCLUDED.transcript ELSE samyak_v12138_bolna_calls.transcript END,
             recording_url = CASE WHEN EXCLUDED.recording_url <> '' THEN EXCLUDED.recording_url ELSE samyak_v12138_bolna_calls.recording_url END,
             lead_temperature = CASE WHEN EXCLUDED.lead_temperature <> '' THEN EXCLUDED.lead_temperature ELSE samyak_v12138_bolna_calls.lead_temperature END,
             next_action = CASE WHEN EXCLUDED.next_action <> '' THEN EXCLUDED.next_action ELSE samyak_v12138_bolna_calls.next_action END,
             city_and_area = CASE WHEN EXCLUDED.city_and_area <> '' THEN EXCLUDED.city_and_area ELSE samyak_v12138_bolna_calls.city_and_area END,
             space_and_budget = CASE WHEN EXCLUDED.space_and_budget <> '' THEN EXCLUDED.space_and_budget ELSE samyak_v12138_bolna_calls.space_and_budget END,
             background_and_notes = CASE WHEN EXCLUDED.background_and_notes <> '' THEN EXCLUDED.background_and_notes ELSE samyak_v12138_bolna_calls.background_and_notes END,
             extracted_json = EXCLUDED.extracted_json,
             raw_payload_json = EXCLUDED.raw_payload_json,
             updated_at = NOW()`,
          [
            // v12.1.44: clamp every bounded column (live 500 "value too long for type character varying(40)").
            callId.slice(0, 80), cleanStr(leadId).slice(0, 80), cleanStr(mobile10 || (matchedLead ? matchedLead.mobile_10 : '')).slice(0, 20),
            cleanStr((matchedLead && matchedLead.investor_name) || userData.investor_name || '').slice(0, 200),
            cleanStr((matchedLead && matchedLead.city) || userData.city || ex.cityAndArea || '').slice(0, 120),
            cleanStr(cfg.callerId).slice(0, 32), cleanStr(b.agent_id || cfg.agentId).slice(0, 128),
            status.slice(0, 40), durationSec, summary, transcript, recordingUrl, execId.slice(0, 120), JSON.stringify(b || {}),
            cleanStr(ex.leadTemperature).slice(0, 40), ex.nextAction, ex.cityAndArea, ex.spaceAndBudget, ex.backgroundAndNotes, JSON.stringify(ex)
          ]
        );
        persisted = true;
      } catch (eSave) {
        saveError = cleanStr(eSave && eSave.message).slice(0, 200);
        console.error(`[Bolna Webhook] DB_SAVE_FAILED ${JSON.stringify({ callId, execId: execId.slice(0, 64), error: saveError })}`);
      }

      // Idempotent WhatsApp Franchise Kit (approved Meta template only — delivers outside the 24 h window).
      const kitMobile = mobile10 || cleanStr(matchedLead && matchedLead.mobile_10);
      if (persisted) {
        try {
          // v12.1.61: at most once per lead / mobile per 7 days (v12.1.49 rule was once ever).
          const kitSentBefore = await pool.query(require('./samyak_v12161_release_engine').kitSentRecentlySqlV12161(), [cleanStr(leadId), cleanStr(kitMobile), callId.slice(0, 80)])
            .then((r) => Boolean(r && r.rows && r.rows.length)).catch(() => false);
          const decision = shouldAutoSendKitV12143({ status, durationSec, leadTemperature: ex.leadTemperature, alreadySent: kitSentBefore, mobile10: kitMobile, executionId: execId });
          kit = { attempted: false, reason: decision.reason === 'ALREADY_SENT_FOR_EXECUTION' && kitSentBefore ? 'ALREADY_SENT_LAST_7_DAYS' : decision.reason, note: '' };
          if (decision.send) {
            const claim = await pool.query(
              `UPDATE samyak_v12138_bolna_calls SET wa_kit_status = 'SENDING', updated_at = NOW()
                WHERE call_id = $1 AND COALESCE(wa_kit_status, '') = '' RETURNING call_id`,
              [callId]
            ).catch(() => ({ rowCount: 0, rows: [] }));
            if (!claim || !(claim.rowCount || (claim.rows && claim.rows.length))) {
              kit = { attempted: false, reason: 'ALREADY_SENT_FOR_EXECUTION', note: '' };
            } else {
              const invName = cleanStr((matchedLead && matchedLead.investor_name) || userData.investor_name || 'Partner Prospect');
              const kitCity = cleanStr(ex.cityAndArea || (matchedLead && matchedLead.city) || 'India');
              const tplRes = await sendWa10777V12143(buildKitTemplatePayloadV12143({
                to10: kitMobile, investorName: invName, city: kitCity, refCode: `AI-${execId.slice(-8)}`,
                templateName: cleanStr(process.env.WA_FRANCHISE_10777_KIT_TEMPLATE || KIT_TEMPLATE_DEFAULT_V12143)
              }), { fetchImpl });
              // The booklet PDF is a free-form session message: Meta rejects it (#131047) outside the 24 h window, so it is
              // sent only when explicitly enabled (e.g. once the lead has replied). The template itself always goes.
              const docRes = tplRes.ok && cleanStr(process.env.WA_FRANCHISE_10777_KIT_SEND_BOOKLET_DOC) === '1'
                ? await sendWa10777V12143(buildKitDocumentPayloadV12143({ to10: kitMobile }), { fetchImpl })
                : null;
              const wamid = cleanStr(tplRes.messageId || '');
              const note = tplRes.ok
                ? `${WA_KIT_SENT_NOTE_V12143} (template wamid ${wamid || 'ok'}${docRes ? (docRes.ok ? `; booklet PDF ${docRes.messageId || 'ok'}` : `; booklet PDF not delivered: ${docRes.error}`) : ''})`
                : `❌ WhatsApp Franchise Kit NOT sent from 74138.10777 — Meta: ${tplRes.error}`;
              await pool.query(
                `UPDATE samyak_v12138_bolna_calls SET wa_kit_status = $2, wa_kit_message_id = $3, wa_kit_wamid = $3, wa_kit_sent_at = CASE WHEN $4::boolean THEN NOW() ELSE wa_kit_sent_at END, updated_at = NOW() WHERE call_id = $1`,
                [callId, tplRes.ok ? 'SENT' : `FAILED: ${tplRes.error}`, wamid, Boolean(tplRes.ok)]
              ).catch((e) => console.error(`[Bolna Webhook] WA_KIT_STATUS_SAVE_FAILED ${JSON.stringify({ callId, error: cleanStr(e && e.message).slice(0, 160) })}`));
              kit = { attempted: true, ok: Boolean(tplRes.ok), reason: decision.reason, note, wamid, error: tplRes.ok ? '' : cleanStr(tplRes.error) };
              console.log(`[Bolna Webhook] WA_KIT ${JSON.stringify({ callId, ok: Boolean(tplRes.ok), wamid, error: tplRes.ok ? '' : cleanStr(tplRes.error).slice(0, 160) })}`);
            }
          }
        } catch (eKit) {
          kit = { attempted: false, reason: 'KIT_STEP_FAILED', note: '' };
          console.error(`[Bolna Webhook] WA_KIT_FAILED ${JSON.stringify({ callId, error: cleanStr(eKit && eKit.message).slice(0, 160) })}`);
        }
      }

      if (matchedLead && matchedLead.lead_id) {
        try {
          const prevTl = Array.isArray(matchedLead.timeline_json) ? matchedLead.timeline_json : [];
          const ev = {
            ts: nowIstStamp(),
            type: 'BOLNA_AI_CALL',
            actor: 'Bolna AI (74138.10777)',
            stage: status,
            callId,
            executionId: execId,
            durationSec,
            callDuration: durationSec || undefined,
            recordingUrl,
            leadTemperature: ex.leadTemperature,
            nextAction: ex.nextAction,
            cityAndArea: ex.cityAndArea,
            spaceAndBudget: ex.spaceAndBudget,
            backgroundAndNotes: ex.backgroundAndNotes,
            note: `${summary}${durationSec ? ` · Duration: ${durationSec}s` : ''}${transcript ? ` · Transcript captured (${transcript.length} chars)` : ''}`
          };
          const events = [ev];
          if (kit.attempted) events.unshift({ ts: nowIstStamp(), type: 'WA_KIT_AUTO_SEND', actor: 'Bolna AI → WhatsApp 74138.10777', stage: kit.ok ? 'Kit Sent' : 'Kit Failed', callId, waKitStatus: kit.ok ? 'SENT' : 'FAILED', waKitWamid: kit.wamid || '', waKitError: kit.error || '', note: kit.note });
          const nextTl = events.concat(prevTl).slice(0, 120);
          await pool.query(
            `UPDATE franchise_b2b_leads_v854
                SET timeline_json = $2::jsonb,
                    call_count = COALESCE(call_count, 0) + 1,
                    last_called = $3,
                    updated_at = NOW(),
                    last_activity_at = NOW()
              WHERE lead_id = $1`,
            [matchedLead.lead_id, JSON.stringify(nextTl), nowIstStamp().slice(0, 10)]
          );
        } catch (eTl) {
          console.error(`[Bolna Webhook] TIMELINE_FAILED ${JSON.stringify({ callId, leadId: matchedLead.lead_id, error: cleanStr(eTl && eTl.message).slice(0, 160) })}`);
        }
      }
      await truthLockV12136.bumpGlobalMutationEpochV12136(pool, 'GLOBAL', 'v12138_bolna_webhook', 'bolna_webhook').catch(() => {});
    }

    return res.json({
      ok: Boolean(dryRun || persisted),
      dryRun,
      callId,
      leadId,
      status,
      durationSec,
      leadTemperature: ex.leadTemperature,
      leadUpserted,
      waKit: kit,
      recordingStored: Boolean(recordingUrl),
      transcriptStored: Boolean(transcript),
      timelineUpdated: Boolean(matchedLead && matchedLead.lead_id && !dryRun),
      persisted: dryRun ? false : persisted,
      saveError: saveError || undefined
    });
  });

  // 5. v12.1.43 Pre-Transfer WhatsApp Brief — under /webhook/* (existing Cloudflare WAF skip), always answers < 2s.
  app.post('/api/v12138/bolna/webhook/pre-transfer', async (req, res) => {
    const t0 = Date.now();
    const pool = getPool();
    const b = req.body || {};
    const cfg = await withTimeoutV12143(pool ? loadBolnaCfg(pool) : Promise.resolve(null), 400, null);
    if (!cfg && !lastKnownCfgV12143.loaded && !cleanStr(process.env.BOLNA_WEBHOOK_SECRET || '')) {
      return res.status(503).json({ ok: false, error: 'Bolna config not loaded yet (secret cannot be verified).' });
    }
    const secretCfg = cfg || { webhookSecretRaw: cleanStr(process.env.BOLNA_WEBHOOK_SECRET || '') || lastKnownCfgV12143.secret };
    if (!webhookSecretOkV12143(req, secretCfg)) return res.status(401).json({ ok: false, error: 'Invalid Bolna webhook secret (401).' });

    const ctx = (b.context_details && typeof b.context_details === 'object') ? b.context_details : {};
    const rcp = (ctx.recipient_data && typeof ctx.recipient_data === 'object') ? ctx.recipient_data : {};
    const callSid = cleanStr(b.call_sid || b.callSid || b.execution_id || '');
    let mobile10 = cleanStr(b.user_number || b.from_number || b.recipient_phone_number || rcp.mobile || '').replace(/\D/g, '').slice(-10);
    let name = cleanStr(rcp.investor_name || b.caller_name || '');
    let city = cleanStr(rcp.city || '');
    let leadId = cleanStr(rcp.lead_id || '');

    const lookup = async () => {
      if (!pool) return;
      if (callSid && (!mobile10 || !leadId)) {
        const c = await pool.query(
          `SELECT lead_id, mobile_10, investor_name, city FROM samyak_v12138_bolna_calls WHERE bolna_execution_id = $1 OR call_id = $2 ORDER BY created_at DESC LIMIT 1`,
          [callSid, `BLN-${callSid.slice(0, 64)}`]
        ).catch(() => ({ rows: [] }));
        const r = c.rows && c.rows[0];
        if (r) { mobile10 = mobile10 || cleanStr(r.mobile_10); leadId = leadId || cleanStr(r.lead_id); name = name || cleanStr(r.investor_name); city = city || cleanStr(r.city); }
      }
      if (leadId || mobile10) {
        const l = await pool.query(
          `SELECT lead_id, investor_name, city, mobile_10 FROM franchise_b2b_leads_v854 WHERE lead_id = $1 OR mobile_10 = $2 ORDER BY updated_at DESC LIMIT 1`,
          [leadId || '__none__', mobile10 || '__none__']
        ).catch(() => ({ rows: [] }));
        const r = l.rows && l.rows[0];
        if (r) { leadId = cleanStr(r.lead_id); name = name || cleanStr(r.investor_name); city = city || cleanStr(r.city); mobile10 = mobile10 || cleanStr(r.mobile_10); }
      }
    };
    await withTimeoutV12143(lookup(), 400, null);

    const brief = buildPreTransferBriefV12143({ name, mobile10, city, summary: b.summary, reason: b.reason });
    const recipients = transferAlertRecipientsV12143();
    const remaining = Math.max(200, PRE_TRANSFER_BUDGET_MS_V12143 - (Date.now() - t0));
    const sends = recipients.map((to) => sendWa10777V12143({ messaging_product: 'whatsapp', to: `91${to}`, type: 'text', text: { body: brief } }, { fetchImpl, timeoutMs: 8000 })
      .then((r) => ({ to: `••••••${to.slice(-4)}`, ok: Boolean(r.ok), error: r.ok ? '' : r.error })));
    const results = await withTimeoutV12143(Promise.all(sends), remaining, recipients.map((to) => ({ to: `••••••${to.slice(-4)}`, ok: false, error: 'WA send still pending (non-blocking)' })));

    res.json({ ok: true, event: cleanStr(b.event || 'pre_transfer'), leadId, alerts: results, elapsedMs: Date.now() - t0 });

    // After the response: lead timeline + pin to Row 1 (never delays the live transfer).
    if (pool && leadId && !b.sanityDryRun) {
      const ev = { ts: nowIstStamp(), type: 'BOLNA_LIVE_TRANSFER', actor: 'Bolna AI (74138.10777)', stage: 'Live Transfer', note: `${brief.replace(/\n/g, ' · ')} → ${cleanStr(b.transfer_to) || 'Franchise desk'}` };
      pool.query(
        `UPDATE franchise_b2b_leads_v854 SET timeline_json = jsonb_build_array($2::jsonb) || COALESCE(timeline_json, '[]'::jsonb), updated_at = NOW(), last_activity_at = NOW() WHERE lead_id = $1`,
        [leadId, JSON.stringify(ev)]
      ).catch(() => {});
    }
    refreshKomalMobileV12143(pool).catch(() => {});
  });

  // 5b. v12.1.43 Inbound caller context (Bolna pre-call lookup) — under /webhook/* (Cloudflare WAF skip).
  //     Auth fails CLOSED (Bearer = BOLNA_WEBHOOK_SECRET / cached DB secret; 401 / 503). Data fails OPEN (NEW_CALLER).
  app.get('/api/v12138/bolna/webhook/inbound-lookup', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const pool = getPool();
    const envSec = cleanStr(process.env.BOLNA_WEBHOOK_SECRET || '');
    let secret = envSec;
    if (!secret) {
      const cfg = await withTimeoutV12143(pool ? loadBolnaCfg(pool) : Promise.resolve(null), 100, null);
      secret = cfg ? cfg.webhookSecretRaw : (lastKnownCfgV12143.loaded ? lastKnownCfgV12143.secret : '');
    }
    const authErr = inboundLookupAuthV12143(req.headers && req.headers.authorization, secret);
    if (authErr) return res.status(authErr.status).json({ ok: false, error: authErr.error });
    // v12.1.59 (Gate 178): fallback path keeps the same per-agent isolation as the v12.1.49 desk router.
    const iso = require('./samyak_v12159_release_engine');
    const { agentId, mobile, studentId } = iso.inboundParamsV12159(req);
    const desk = iso.deskForAgentV12159(agentId, null);
    if (!desk) return res.status(200).json(Object.assign({}, iso.UNKNOWN_CTX_V12159));
    const ctx = await withTimeoutV12143(iso.lookupDeskIsolatedV12159(pool, desk, mobile, undefined, { studentId }), INBOUND_LOOKUP_BUDGET_MS_V12143, null);
    return res.status(200).json(ctx || iso.shapeForDeskV12159(desk, iso.UNKNOWN_CTX_V12159));
  });

  // 6. v12.1.43 Background Bulk AI Calling (CMD / Admins / Dev / Komal) — responds immediately, queue runs async.
  app.post('/api/v12138/bolna/call-batch', async (req, res) => {
    const a = resolveActor(req);
    if (!a.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    if (!canRunBolnaBatchV12143(a)) {
      return res.status(403).json({ ok: false, code: 'BOLNA_BATCH_RESTRICTED', error: 'Bulk AI calling is restricted to CMD, Admins, Dev Rathore & Komal Rathore.' });
    }
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'DB unavailable' });
    await ensureBolnaTablesV12138(pool);
    const opts = clampBatchOptsV12143(req.body || {});
    const cfg = await loadBolnaCfg(pool);
    const apiKey = cleanStr(process.env.BOLNA_API_KEY || '');
    if (!cfg.enabled) return res.status(409).json({ ok: false, code: 'BOLNA_DISABLED', error: 'Bolna AI calling is disabled (Admin → Rules → Bolna).' });
    if (!apiKey || !cfg.agentId || !cleanStr(cfg.callerId)) {
      return res.status(409).json({ ok: false, code: 'BOLNA_NOT_CONFIGURED', error: 'Bolna is missing BOLNA_API_KEY, Agent ID or Caller ID.' });
    }
    if (!isWithinIstWindowV12143(cfg.workingStartIst, cfg.workingEndIst, nowMsFn())) {
      return res.status(409).json({ ok: false, code: 'OUTSIDE_WORKING_HOURS', error: `AI calls run only ${cfg.workingStartIst}–${cfg.workingEndIst} IST.` });
    }
    const running = await pool.query(
      `SELECT batch_id FROM samyak_v12138_bolna_batches WHERE status IN ('QUEUED','RUNNING') AND updated_at > NOW() - INTERVAL '3 minutes' LIMIT 1`
    ).catch(() => ({ rows: [] }));
    if (running.rows && running.rows[0]) {
      return res.status(409).json({ ok: false, code: 'BATCH_ALREADY_RUNNING', batchId: running.rows[0].batch_id, error: 'Another AI call batch is already running. Stop it or wait for it to finish.' });
    }

    let rows = [];
    if (opts.leadIds.length) {
      const r = await pool.query(`SELECT lead_id, mobile_10, investor_name, city FROM franchise_b2b_leads_v854 WHERE lead_id = ANY($1::text[])`, [opts.leadIds]).catch(() => ({ rows: [] }));
      const byId = new Map((r.rows || []).map((x) => [x.lead_id, x]));
      rows = opts.leadIds.map((id) => byId.get(id)).filter(Boolean);
    } else if (opts.useCurrentFilter) {
      const f = (req.body && req.body.filter && typeof req.body.filter === 'object') ? req.body.filter : {};
      const conds = [`NOT (LOWER(COALESCE(stage,'')) ~ '(deal\\s*done|won|signed|onboard|invalid|junk|duplicate|not\\s*interested|closed\\s*lost)')`];
      const params = [];
      const add = (v) => { params.push(v); return `$${params.length}`; };
      if (cleanStr(f.stage) && cleanStr(f.stage) !== 'ALL') conds.push(`stage = ANY(${add(cleanStr(f.stage).split(',').map(cleanStr).filter(Boolean))}::text[])`);
      if (cleanStr(f.owner) && cleanStr(f.owner) !== 'ALL') conds.push(cleanLow(f.owner) === 'unassigned' ? `COALESCE(NULLIF(TRIM(owner_name),''),'Unassigned') = 'Unassigned'` : `owner_name = ${add(cleanStr(f.owner))}`);
      if (cleanStr(f.source) && cleanStr(f.source) !== 'ALL') conds.push(`source = ${add(cleanStr(f.source))}`);
      if (cleanStr(f.state) && cleanStr(f.state) !== 'ALL') conds.push(`state = ${add(cleanStr(f.state))}`);
      if (cleanStr(f.q)) { const p = add(`%${cleanStr(f.q)}%`); conds.push(`(investor_name ILIKE ${p} OR city ILIKE ${p} OR lead_id ILIKE ${p} OR mobile_10 LIKE ${p})`); }
      const r = await pool.query(
        `SELECT lead_id, mobile_10, investor_name, city FROM franchise_b2b_leads_v854 WHERE ${conds.join(' AND ')}
          ORDER BY GREATEST(COALESCE(last_activity_at, '1970-01-01'::timestamptz), COALESCE(updated_at, '1970-01-01'::timestamptz), COALESCE(created_at, '1970-01-01'::timestamptz)) DESC, lead_id DESC
          LIMIT 1000`,
        params
      ).catch((e) => { console.error('[V12143_BOLNA_BATCH_FILTER_ERR]', e && e.message); return { rows: [] }; });
      rows = r.rows || [];
    } else {
      return res.status(400).json({ ok: false, error: 'Pass leadIds[] or useCurrentFilter: true.' });
    }

    let recent = new Set();
    if (opts.skipCalledLast24h && rows.length) {
      const mobs = Array.from(new Set(rows.map((x) => cleanStr(x.mobile_10).replace(/\D/g, '').slice(-10)).filter(Boolean)));
      const rc = await pool.query(
        `SELECT DISTINCT mobile_10 FROM samyak_v12138_bolna_calls
          WHERE mobile_10 = ANY($1::text[]) AND UPPER(status) IN ('INITIATED','COMPLETED') AND created_at > NOW() - INTERVAL '24 hours'`,
        [mobs]
      ).catch(() => ({ rows: [] }));
      recent = new Set((rc.rows || []).map((x) => cleanStr(x.mobile_10)));
    }
    const sel = selectBatchCandidatesV12143(rows, recent, { maxCount: opts.maxCount, skipCalledLast24h: opts.skipCalledLast24h });
    if (!sel.queue.length) return res.status(400).json({ ok: false, code: 'NOTHING_TO_CALL', error: 'No callable leads after de-duplication / 24h skip.', skipped: sel.skippedTotal, skipReasons: sel.skipped });

    const batchId = `BBATCH-${new Date(nowMsFn() + 19800000).toISOString().slice(2, 10).replace(/-/g, '')}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    await pool.query(
      `INSERT INTO samyak_v12138_bolna_batches (batch_id, status, total, skipped, concurrency, skip_reasons_json, created_by, created_at, updated_at)
       VALUES ($1,'QUEUED',$2,$3,$4,$5::jsonb,$6,NOW(),NOW())`,
      [batchId, sel.queue.length, sel.skippedTotal, opts.concurrency, JSON.stringify(sel.skipped), a.email]
    );
    const batchActor = Object.assign({}, a, { purpose: cleanStr(req.body && req.body.purpose).toUpperCase() === 'AI_NURTURE' ? 'AI_NURTURE' : '' });
    const job = runBolnaBatchV12143(pool, batchId, sel.queue, cfg, apiKey, batchActor, opts.concurrency)
      .catch(async (e) => {
        console.error('[V12143_BOLNA_BATCH_ERR]', batchId, e && e.message);
        await pool.query(`UPDATE samyak_v12138_bolna_batches SET status = 'FAILED', last_error = $2, updated_at = NOW() WHERE batch_id = $1`, [batchId, cleanStr(e && e.message).slice(0, 500)]).catch(() => {});
      })
      .finally(() => batchJobsV12143.delete(batchId));
    batchJobsV12143.set(batchId, job);
    return res.json({ ok: true, batchId, total: sel.queue.length, skipped: sel.skippedTotal, skipReasons: sel.skipped, concurrency: opts.concurrency, callerId: cfg.callerId });
  });

  app.get('/api/v12138/bolna/batch-status/:batchId', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const a = resolveActor(req);
    if (!a.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    if (!canRunBolnaBatchV12143(a)) return res.status(403).json({ ok: false, code: 'BOLNA_BATCH_RESTRICTED', error: 'Bulk AI calling is restricted to CMD, Admins, Dev Rathore & Komal Rathore.' });
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'DB unavailable' });
    await ensureBolnaTablesV12138(pool);
    const id = cleanStr(req.params.batchId);
    const r = id === 'latest'
      ? await pool.query(`SELECT *, (updated_at < NOW() - INTERVAL '3 minutes') AS stale FROM samyak_v12138_bolna_batches ORDER BY created_at DESC LIMIT 1`).catch(() => ({ rows: [] }))
      : await pool.query(`SELECT *, (updated_at < NOW() - INTERVAL '3 minutes') AS stale FROM samyak_v12138_bolna_batches WHERE batch_id = $1`, [id]).catch(() => ({ rows: [] }));
    const row = r.rows && r.rows[0];
    // v12.1.68: "latest" with no batch yet is not an error (the Tasks bar simply shows nothing).
    if (!row && id === 'latest') return res.json({ ok: true, batch: null });
    if (!row) return res.status(404).json({ ok: false, error: 'Batch not found.' });
    const isLive = ['QUEUED', 'RUNNING'].includes(row.status) && !row.stale;
    return res.json({
      ok: true,
      batch: {
        batchId: row.batch_id,
        status: ['QUEUED', 'RUNNING'].includes(row.status) && row.stale ? 'INTERRUPTED' : row.status,
        running: isLive,
        total: Number(row.total || 0),
        processed: Number(row.processed || 0),
        initiated: Number(row.initiated || 0),
        skipped: Number(row.skipped || 0),
        failed: Number(row.failed || 0),
        concurrency: Number(row.concurrency || 5),
        stopRequested: Boolean(row.stop_requested),
        lastError: cleanStr(row.last_error),
        createdBy: cleanStr(row.created_by),
        createdAt: row.created_at,
        updatedAt: row.updated_at
      }
    });
  });

  app.post('/api/v12138/bolna/batch-stop/:batchId', async (req, res) => {
    const a = resolveActor(req);
    if (!a.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    if (!canRunBolnaBatchV12143(a)) return res.status(403).json({ ok: false, code: 'BOLNA_BATCH_RESTRICTED', error: 'Bulk AI calling is restricted to CMD, Admins, Dev Rathore & Komal Rathore.' });
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'DB unavailable' });
    await ensureBolnaTablesV12138(pool);
    const r = await pool.query(
      `UPDATE samyak_v12138_bolna_batches SET stop_requested = TRUE, updated_at = NOW() WHERE batch_id = $1 RETURNING batch_id, status`,
      [cleanStr(req.params.batchId)]
    ).catch(() => ({ rows: [] }));
    if (!r.rows || !r.rows[0]) return res.status(404).json({ ok: false, error: 'Batch not found.' });
    return res.json({ ok: true, batchId: r.rows[0].batch_id, stopRequested: true, note: 'Batch stops before its next chunk (calls already dialing finish normally).' });
  });

  // Lightweight meta for the batch modal (no secrets): caller id, hours, configured flags.
  app.get('/api/v12138/bolna/batch-meta', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const a = resolveActor(req);
    if (!a.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    if (!canRunBolnaBatchV12143(a)) return res.status(403).json({ ok: false, code: 'BOLNA_BATCH_RESTRICTED', error: 'Bulk AI calling is restricted to CMD, Admins, Dev Rathore & Komal Rathore.' });
    const cfg = await loadBolnaCfg(getPool());
    const raw = cleanStr(cfg.callerId).replace(/\D/g, '').slice(-10);
    return res.json({
      ok: true,
      callerId: raw ? `+91${raw}` : DEFAULT_BATCH_CALLER_ID_V12143,
      enabled: cfg.enabled,
      configured: Boolean(cfg.enabled && cfg.bolnaApiKeyConfigured && cfg.agentId),
      workingStartIst: cfg.workingStartIst,
      workingEndIst: cfg.workingEndIst,
      withinHours: isWithinIstWindowV12143(cfg.workingStartIst, cfg.workingEndIst, nowMsFn()),
      costHint: '~$0.04 / ~₹3.70 per connected min'
    });
  });
}

module.exports = {
  ensureBolnaTablesV12138,
  mountSamyakV12138BolnaRoutes,
  // v12.1.43 Step 2 pure helpers (Gate 157)
  BATCH_MANAGER_EMAILS_V12143,
  WA_KIT_SENT_NOTE_V12143,
  KIT_TEMPLATE_DEFAULT_V12143,
  KIT_BOOKLET_URL_V12143,
  canRunBolnaBatchV12143,
  clampBatchOptsV12143,
  isWithinIstWindowV12143,
  selectBatchCandidatesV12143,
  parseBolnaExtractionsV12143,
  isConnectedCompletedCallV12143,
  shouldAutoSendKitV12143,
  buildKitTemplatePayloadV12143,
  buildKitDocumentPayloadV12143,
  buildPreTransferBriefV12143,
  withTimeoutV12143,
  sendWa10777V12143,
  STUDENT_REDIRECT_NOTE_V12143,
  inboundLookupAuthV12143,
  buildInboundCallerContextV12143,
  lookupInboundCallerV12143
};
