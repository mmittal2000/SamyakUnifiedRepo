'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.68 (Gate 187) — UX Robot, 3 themes, 4 CMD switches, cloud Auto-Fixer control plane, carryovers
 * ============================================================================
 *  Track 3  CMD switches
 *    1. Mail: the shared sender (samyak_v12138 helper) now tries Resend → Zoho SMTP → SendGrid; every outbox (guided
 *       e-mails, CMD Away Mode, Auto-Fixer alerts) sends once a key is on Cloud Run, else stays queued (nothing lost).
 *    2. Auto Lead Hand-Over: a Brand-Owned lead untouched past its SLA moves to the branch's 2nd counsellor, Mon–Sat
 *       10:00–19:30 IST only, once per lead. Bolna desks: Priya (Franchise nurture) + Riya (Student leads) Auto-Pilot ON,
 *       cap 50 / day; Ananya (Inbound support) always answering; Meera (Alumni) manual.
 *    3. WFH (0.5× pay) leave code in Samyak Pulse (Rakesh / CMD approve; payroll counts it as half a day) and Company
 *       Stock / Assets (Operations → Inventory) for Monika, Meghna, Rakesh and Mahip. The private 👑 MM Vault stays CMD-only.
 *    4. Partner royalty: automatic monthly bills, 10th reminder and 15th hold only for billing months ≥ 2026-12
 *       (first due 3-Jan, reminder 10-Jan, hold 15-Jan); earlier months never flag or hold.
 *  Track 4  Auto-Fixer control plane (cloud only): 3-lane firewall (Lane 1 UI / copy / config, Lane 2 safe-window code,
 *           Lane 3 money / RBAC / schema / security = CMD only, P0 alert), hourly Hinglish ticket triage + P0 instant
 *           alert, 2-hour batch queue, safe-window cutover gate (20:20–09:00 and 12:00–16:00 IST), 24×7 circuit breaker
 *           (5xx storm with a healthy database → traffic back to the previous release tag, or an alert when the runtime
 *           may not move traffic). Plain-words status strip in Automation.
 *           Carryovers: plain /wp-login.php (and other WordPress probe paths) → 410 on the portal host; a done task now
 *           resolves its open ticket (TKT-2026-1047 reconciled).
 *  Every /api/v12168/* route is 401 signed out; settings writes are CMD only.
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
const https = require('https');

const VER_V12168 = 'v12.1.68';
const MIG_DIR_V12168 = path.join(__dirname, '..', 'migrations', 'v12168');
const MIG_FILE_V12168 = '001_switches_autofix.sql';
const RELEASE_LOCK_KEY_V12168 = 912168001;
const ROYALTY_START_YM_V12168 = '2026-12';
const ROLLBACK_TAG_DEFAULT_V12168 = 'v12167';
const BOLNA_DAILY_CAP_V12168 = 50;
const HANDOVER_PER_TICK_V12168 = 50;
const CLOUD_RUN_V12168 = Object.freeze({ project: 'samyak-one-portal', region: 'asia-south1', service: 'samyak-portal-v3' });

function cleanStr(v) { return v == null ? '' : String(v).replace(/\u0000/g, '').trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function num(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }
function hasPool(p) { return Boolean(p && typeof p.query === 'function'); }
async function safeRows(pool, sql, params) { try { return (await pool.query(sql, params || [])).rows || []; } catch (_e) { return []; } }
function istParts(ms) {
  const d = new Date(Number(ms == null ? Date.now() : ms) + 19800000);
  return { ymd: d.toISOString().slice(0, 10), ym: d.toISOString().slice(0, 7), dow: d.getUTCDay(), minutes: d.getUTCHours() * 60 + d.getUTCMinutes(), day: d.getUTCDate() };
}
function istLabel(ms) { return `${new Date(Number(ms == null ? Date.now() : ms) + 19800000).toISOString().replace('T', ' ').slice(0, 16)} IST`; }
function readSqlV12168() { return fs.readFileSync(path.join(MIG_DIR_V12168, MIG_FILE_V12168), 'utf8'); }

// ============================================================================
// Pure rules (Gate 187 tests these)
// ============================================================================
/** WordPress / PHP probe paths answered 410 Gone on the portal host (same family the jobs subdomain already purges). */
const WP_PROBE_RE_V12168 = /^\/(?:wp-admin|wp-login|wp-content|wp-includes|wp-json|xmlrpc\.php|wp-cron\.php|wp-signup\.php|wp-trackback\.php|wp-config\.php)(?:\/|$|\.)|\.php$/i;
function isWpProbePathV12168(p) { return WP_PROBE_RE_V12168.test(cleanStr(p).split('?')[0]); }

/** Safe cut-over windows (IST): 20:20–09:00 (overnight) and 12:00–16:00. */
const SAFE_WINDOWS_V12168 = Object.freeze([
  { label: '8:20 PM – 9:00 AM IST', from: 20 * 60 + 20, to: 9 * 60 },
  { label: '12:00 PM – 4:00 PM IST', from: 12 * 60, to: 16 * 60 }
]);
function safeWindowV12168(ms) {
  const m = istParts(ms).minutes;
  for (const w of SAFE_WINDOWS_V12168) {
    const inside = w.from <= w.to ? (m >= w.from && m < w.to) : (m >= w.from || m < w.to);
    if (inside) return { open: true, window: w.label, nextOpen: null };
  }
  // Next opening time today.
  const next = SAFE_WINDOWS_V12168.map((w) => w.from).filter((f) => f > m).sort((a, b) => a - b)[0];
  const hh = (x) => { const h = Math.floor(x / 60); const mm = String(x % 60).padStart(2, '0'); return `${((h + 11) % 12) + 1}:${mm} ${h >= 12 ? 'PM' : 'AM'}`; };
  return { open: false, window: null, nextOpen: next != null ? `${hh(next)} IST` : '8:20 PM IST' };
}

/** Lane rules for a ticket / issue text. Lane 3 always wins (money, access, data shape, security). */
const LANE3_RE_V12168 = /(fee|fees|cash|receipt|refund|salary|payroll|ctc|royalty|ledger|utr|bank|gst|hisab|settle|settlement|amount|₹|rs\.?\s?\d|payment|paid|due|deposit|invoice|loan|emi|discount|concession|login|log in|password|otp|access|permission|role|view[- ]?as|rbac|block(ed)? user|delete|remove (data|entry|student)|merge|duplicate (entry|student|admission)|migration|schema|table|column|security|hack|leak|vault|secret|token|private)/i;
const LANE1_RE_V12168 = /(text|spelling|typo|label|wording|word|colou?r|theme|align|alignment|overlap|clip|cut off|cutoff|button|icon|font|layout|screen|display|showing blank|blank dropdown|dropdown|filter|sort|page size|scroll|popup|pop-up|drawer|close|tab|menu|link|copy|translation|hindi|hinglish|tooltip|badge|count shown|ui|ux)/i;
function classifyLaneV12168(t) {
  const text = [t && t.title, t && t.description, t && t.category].map(cleanStr).join(' \n ');
  const reasons = [];
  const m3 = text.match(LANE3_RE_V12168);
  if (m3 || /^(infra_bills|accounts|finance|security)$/i.test(cleanStr(t && t.category))) {
    reasons.push(m3 ? `mentions “${m3[0]}”` : `category ${cleanStr(t.category)}`);
    return { lane: 3, label: 'Lane 3 — CMD only', reasons };
  }
  const m1 = text.match(LANE1_RE_V12168);
  if (m1) { reasons.push(`looks like a screen / wording issue (“${m1[0]}”)`); return { lane: 1, label: 'Lane 1 — auto-fixable', reasons }; }
  reasons.push('behaviour change — needs a safe-window code fix');
  return { lane: 2, label: 'Lane 2 — safe-window fix', reasons };
}

/** Lane for a proposed code change (mirror of portal/scripts/check_auto_fix_boundaries.py). */
const PROTECTED_GLOBS_V12168 = Object.freeze([
  'gas/*', 'AGENTS.md', '.github/*', '*.env', '.env*', '*credentials*.json', '*secret*',
  'portal/server/samyak_v12132_*', 'portal/server/samyak_v12138_post_auth_lock_middleware.js', 'portal/server/samyak_v12133_p0_emergency_engine.js',
  'portal/server/samyak_v1062_security_antipoaching_lock_engine.js', 'portal/server/samyak_v12143b_data_integrity_lock_engine.js',
  'portal/server/samyak_v12164_parity_gate.js', 'portal/server/samyak_v970_mm_private_command_and_assets_engine.js',
  'portal/server/samyak_v12152b_security_lock_engine.js', 'portal/server/unified_master_v44.js', 'portal/server/samyak_v12164_royalty_engine.js',
  'portal/server/samyak_v12163_custodian_ledger.js', 'portal/server/samyak_v1160_immutable_financial_ledger_engine.js',
  'portal/migrations/*', 'portal/Dockerfile', 'Dockerfile', 'cloudbuild*.yaml'
]);
const LANE1_PATH_RE_V12168 = /^portal\/public\/.*\.(css|js|html)$|^docs\//;
function globMatchV12168(file, glob) {
  const re = new RegExp('^' + glob.split('*').map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '$');
  return re.test(file) || re.test(String(file).split('/').pop());
}
function classifyDiffLaneV12168(d) {
  const files = (d && d.files) || [];
  const lines = num(d && d.added) + num(d && d.removed);
  const reasons = [];
  const prot = files.filter((f) => PROTECTED_GLOBS_V12168.some((g) => globMatchV12168(f, g)));
  if (prot.length) reasons.push(`protected files: ${prot.join(', ')}`);
  if ((d && d.dangerous || []).length) reasons.push('adds DROP / DELETE / TRUNCATE');
  if (files.length > 5) reasons.push(`${files.length} files (limit 5)`);
  if (lines > 250) reasons.push(`${lines} lines (limit 250)`);
  if (reasons.length) return { lane: 3, reasons };
  if (files.length && files.every((f) => LANE1_PATH_RE_V12168.test(f)) && lines <= 80) return { lane: 1, reasons: ['screen / copy files only, small'] };
  return { lane: 2, reasons: ['within the boundary — ship only inside a safe window'] };
}

/** One-line Hinglish triage note (what we understood, what happens next). Pure. */
function hinglishTriageNoteV12168(ticket, lane) {
  const id = cleanStr(ticket && ticket.ticketId) || 'Ticket';
  if (lane === 3) return `${id}: Ticket mil gaya ✅ — isme paisa / access / data ka sawaal hai, isliye CMD khud dekhenge. Auto-fix isko touch nahi karega.`;
  if (lane === 1) return `${id}: Ticket mil gaya ✅ — yeh screen / text wala issue hai (Lane 1). Agle 2-ghante ke auto-fix batch mein theek ho jayega.`;
  return `${id}: Ticket mil gaya ✅ — yeh kaam karne ke tareeke ka issue hai (Lane 2). Fix safe window (12–4 PM ya 8:20 PM ke baad) mein live hoga.`;
}

/** Royalty: automatic billing / 10th reminder / 15th hold only for months ≥ 2026-12. */
function royaltyEnforcedMonthV12168(ym, startYm) { const y = cleanStr(ym); return /^\d{4}-\d{2}$/.test(y) && y >= (cleanStr(startYm) || ROYALTY_START_YM_V12168); }
function royaltyStepV12168(todayYmd, bill, startYm) {
  if (!royaltyEnforcedMonthV12168(bill && bill.billingYm, startYm)) return 'NONE';
  try { return require('./samyak_v12166_release_engine').royaltyGovernanceStepV12166(todayYmd, bill); } catch (_e) { return 'NONE'; }
}
/** The month to bill today (previous IST month) — only on/after the 1st and only when enforced. */
function billingMonthDueV12168(ms, startYm) {
  const p = istParts(ms);
  const [y, m] = p.ym.split('-').map(Number);
  const prev = m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`;
  return royaltyEnforcedMonthV12168(prev, startYm) ? prev : null;
}

/** WFH day = half pay (same weight as a half day). */
const WFH_CODE_V12168 = 'WFH';
const WFH_PAY_FACTOR_V12168 = 0.5;

/** Daytime hand-over hours: Monday–Saturday, 10:00–19:30 IST. */
function isHandoverHoursV12168(ms) { const p = istParts(ms); return p.dow !== 0 && p.minutes >= 600 && p.minutes < 1170; }
/** Pick the branch's 2nd counsellor: most recent real work in 30 days, never the current owner. Pure. */
function pickSecondCounsellorV12168(current, candidates) {
  const cur = cleanLow(current);
  const list = (candidates || []).filter((c) => cleanStr(c.name) && cleanLow(c.name) !== cur && !/\b(cmd|super ?admin|manish mittal)\b/i.test(cleanStr(c.name)));
  list.sort((a, b) => num(b.talked) - num(a.talked) || num(b.leads) - num(a.leads) || cleanStr(a.name).localeCompare(cleanStr(b.name)));
  return list[0] ? cleanStr(list[0].name) : '';
}

/**
 * Circuit breaker decision from recent 2-minute windows (newest last). A window is BAD when it saw ≥ 30 requests,
 * ≥ 20 % answered 5xx, and the database answered (a database outage is not a code problem — rolling back would not help).
 * Trip after 3 BAD windows in a row. Pure.
 */
function breakerDecisionV12168(windows, opts = {}) {
  const need = Number(opts.consecutive) || 3;
  const minReq = Number(opts.minRequests) || 30;
  const ratio = Number(opts.ratio) || 0.2;
  const ws = (windows || []).slice(-need);
  const bad = (w) => w && num(w.requests) >= minReq && num(w.s5xx) / Math.max(1, num(w.requests)) >= ratio && w.dbOk !== false;
  const allBad = ws.length >= need && ws.every(bad);
  const last = ws[ws.length - 1] || {};
  return {
    trip: allBad,
    reason: allBad ? `${need} windows in a row with ≥ ${Math.round(ratio * 100)}% server errors (last: ${num(last.s5xx)} of ${num(last.requests)})` : '',
    badStreak: (() => { let n = 0; for (let i = (windows || []).length - 1; i >= 0 && bad(windows[i]); i--) n++; return n; })(),
    dbDown: last.dbOk === false
  };
}

/**
 * New Cloud Run traffic for a rollback to `tag`: that tag's revision takes 100 %, every other tag is kept at 0 %
 * (tags are never dropped — the same rule as `--update-tags`, never `--set-tags`). Pure. Returns null when the tag is unknown.
 */
function buildRollbackTrafficV12168(service, tag) {
  const traffic = (service && (service.traffic || [])) || [];
  const target = traffic.find((t) => cleanStr(t.tag) === cleanStr(tag) && cleanStr(t.revision));
  if (!target) return null;
  const out = [];
  let placed = false;
  for (const t of traffic) {
    if (!cleanStr(t.tag)) continue; // untagged entries carry only percent; replaced below
    const e = { type: t.type || 'TRAFFIC_TARGET_ALLOCATION_TYPE_REVISION', revision: t.revision, tag: t.tag, percent: 0 };
    if (cleanStr(t.tag) === cleanStr(tag)) { e.percent = 100; placed = true; }
    out.push(e);
  }
  if (!placed) return null;
  return out;
}

/** The one command CMD runs to add a mail secret (values are typed by CMD, never by us). */
function mailSecretCommandV12168() {
  return 'printf "%s" "<RESEND_API_KEY value>" | gcloud secrets create RESEND_API_KEY --data-file=- --project samyak-one-portal && gcloud run services update samyak-portal-v3 --region asia-south1 --project samyak-one-portal --update-secrets RESEND_API_KEY=RESEND_API_KEY:latest';
}
function mailTransportV12168(env) {
  const e = env || process.env;
  if (cleanStr(e.RESEND_API_KEY)) return 'Resend';
  if (cleanStr(e.ZOHO_SMTP_USER) && cleanStr(e.ZOHO_SMTP_PASS)) return 'Zoho Mail';
  if (cleanStr(e.SENDGRID_API_KEY)) return 'SendGrid';
  return '';
}

/** Company Stock / Assets (all branches + HO godown) — the four named officials, on top of CMD / Sub-Admins / godown verifiers. */
const COMPANY_STOCK_VIEWERS_V12168 = Object.freeze(['mahiprathore444@gmail.com']); // Mahip (Franchise team); Monika / Meghna / Rakesh come from the named-email list
function companyStockViewerEmailsV12168() {
  const out = new Set(COMPANY_STOCK_VIEWERS_V12168);
  try {
    const named = require('./samyak_v12144_mega_release_engine').loadNamedEmailsV12144({});
    for (const k of ['MONIKA', 'MEGHNA', 'RAKESH']) for (const e of named[k] || []) out.add(cleanLow(e));
  } catch (_e) { /* fail closed to the literal list */ }
  return out;
}
function canSeeCompanyStockV12168(v) {
  if (!v || v.isPartner) return false;
  if (v.isCmd || v.isSubAdmin) return true;
  return companyStockViewerEmailsV12168().has(cleanLow(v.realEmail || v.email));
}

// ============================================================================
// Request stats (feeds the circuit breaker) + WordPress probe 410
// ============================================================================
const STATS_V12168 = { buckets: new Map() }; // minute → { requests, s5xx }
function recordResponseV12168(status, ms) {
  const k = Math.floor(Number(ms == null ? Date.now() : ms) / 60000);
  const b = STATS_V12168.buckets.get(k) || { requests: 0, s5xx: 0 };
  b.requests += 1; if (Number(status) >= 500) b.s5xx += 1;
  STATS_V12168.buckets.set(k, b);
  if (STATS_V12168.buckets.size > 30) { const min = k - 20; for (const key of STATS_V12168.buckets.keys()) if (key < min) STATS_V12168.buckets.delete(key); }
}
function windowStatsV12168(fromMs, toMs) {
  let requests = 0; let s5xx = 0;
  for (const [k, b] of STATS_V12168.buckets) { const t = k * 60000; if (t >= fromMs && t < toMs) { requests += b.requests; s5xx += b.s5xx; } }
  return { requests, s5xx };
}
const TASK_WRITE_RE_V12168 = /^\/api\/(?:v12144b\/tasks|v1213\/tasks|v1219\/tasks|v12145\/pulse\/tasks|tasks)(?:\/|$)/i;
let ticketSyncTimerV12168 = null;
function scheduleTicketSyncV12168(getPool) {
  if (ticketSyncTimerV12168) return;
  ticketSyncTimerV12168 = setTimeout(async () => {
    ticketSyncTimerV12168 = null;
    const pool = getPool();
    if (!hasPool(pool) || !(await tableReadyV12168(pool))) return;
    try { await syncDoneTasksToTicketsV12168(pool); } catch (e) { console.error('[V12168_TICKET_SYNC_ERR]', cleanStr(e && e.message).slice(0, 160)); }
  }, 3000);
  if (ticketSyncTimerV12168.unref) ticketSyncTimerV12168.unref();
}
function createEarlyMiddlewareV12168(deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  return function v12168Early(req, res, next) {
    const p = cleanStr(req.path || '');
    if (p && isWpProbePathV12168(p)) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      return res.status(410).send('410 Gone - this resource does not exist on Samyak One Portal.');
    }
    if (p.startsWith('/api/')) {
      res.on('finish', () => {
        recordResponseV12168(res.statusCode);
        // A task marked done anywhere → its open ticket resolves within seconds (not only on the 5-minute sweep).
        if (req.method !== 'GET' && res.statusCode < 300 && TASK_WRITE_RE_V12168.test(p)) scheduleTicketSyncV12168(getPool);
      });
    }
    return next();
  };
}

// ============================================================================
// Settings
// ============================================================================
async function settingV12168(pool, key, dflt) {
  const r = await safeRows(pool, `SELECT value_json FROM samyak_v12168_settings WHERE setting_key = $1`, [key]);
  return r[0] ? r[0].value_json : dflt;
}
async function putSettingV12168(db, key, value, by) {
  await db.query(`INSERT INTO samyak_v12168_settings (setting_key, value_json, updated_by) VALUES ($1, $2::jsonb, $3)
    ON CONFLICT (setting_key) DO UPDATE SET value_json = EXCLUDED.value_json, updated_by = EXCLUDED.updated_by, updated_at = NOW()`, [key, JSON.stringify(value), cleanStr(by) || 'system']);
}
async function tableReadyV12168(pool) { const r = await safeRows(pool, `SELECT to_regclass('samyak_v12168_settings') IS NOT NULL AS ok`); return Boolean(r[0] && r[0].ok); }
async function royaltyStartV12168(pool) { const s = await settingV12168(pool, 'royalty_start', null); return cleanStr(s && s.ym) || ROYALTY_START_YM_V12168; }

// ============================================================================
// Ticket ⇄ task: a done task resolves its open ticket (TKT-2026-1047 carryover)
// ============================================================================
/**
 * Tickets still open where a real linked task is DONE and every other linked task is done / cancelled or is the
 * ticket's own automatic mirror (samyak_v1213_tasks 'TSK-' || ticket_id, which follows the ticket). Linked = portal_tasks
 * by linked_task_id / source_ref, samyak_v1213_tasks by linked_ticket_id / task_id. A REOPENED ticket resolves only when
 * the task was finished after the reopen.
 */
const TICKET_SYNC_SQL_V12168 = `
  WITH t AS (
    SELECT ticket_id, status, linked_task_id, updated_at FROM samyak_v1219_tickets
     WHERE UPPER(COALESCE(status, '')) NOT IN ('RESOLVED', 'CLOSED', 'ARCHIVED')),
  m AS (
    SELECT t.ticket_id, p.task_id, UPPER(COALESCE(p.status, '')) AS st, p.completed_at, p.completed_by, FALSE AS is_mirror
      FROM t JOIN portal_tasks p ON (p.task_id = t.linked_task_id OR (p.source_type = 'TICKET' AND p.source_ref = t.ticket_id))
    UNION
    SELECT t.ticket_id, k.task_id, UPPER(COALESCE(k.status, '')) AS st, COALESCE(k.completed_at, k.updated_at) AS completed_at, NULL::text AS completed_by,
           (k.task_id = 'TSK-' || t.ticket_id) AS is_mirror
      FROM t JOIN samyak_v1213_tasks k ON (k.linked_ticket_id = t.ticket_id OR k.task_id = t.linked_task_id))
  SELECT t.ticket_id, t.status, t.updated_at,
         ARRAY_AGG(m.task_id ORDER BY m.task_id) FILTER (WHERE NOT m.is_mirror) AS task_ids,
         MAX(m.completed_at) FILTER (WHERE NOT m.is_mirror AND m.st IN ('DONE', 'COMPLETED')) AS done_at,
         (ARRAY_AGG(m.completed_by ORDER BY m.completed_at DESC NULLS LAST) FILTER (WHERE m.completed_by IS NOT NULL))[1] AS done_by
    FROM t JOIN m ON m.ticket_id = t.ticket_id
   GROUP BY t.ticket_id, t.status, t.updated_at
  HAVING BOOL_AND(m.st IN ('DONE', 'COMPLETED', 'CANCELLED') OR m.is_mirror)
     AND BOOL_OR(NOT m.is_mirror AND m.st IN ('DONE', 'COMPLETED'))
     AND (UPPER(t.status) <> 'REOPENED' OR MAX(m.completed_at) FILTER (WHERE NOT m.is_mirror) > t.updated_at)
   ORDER BY t.ticket_id`;
async function syncDoneTasksToTicketsV12168(db, opts = {}) {
  const rows = await db.query(TICKET_SYNC_SQL_V12168).then((r) => r.rows || []);
  const done = [];
  for (const r of rows) {
    if (opts.onlyTicketIds && !opts.onlyTicketIds.includes(r.ticket_id)) continue;
    const who = cleanStr(r.done_by) || 'the task owner';
    const note = `Resolved automatically: linked task ${(r.task_ids || []).join(', ')} was marked done${r.done_at ? ` on ${istLabel(new Date(r.done_at).getTime())}` : ''}. Reply on the ticket to reopen it.`;
    if (!opts.dryRun) {
      const u = await db.query(`UPDATE samyak_v1219_tickets SET status = 'RESOLVED', resolved_at = COALESCE(resolved_at, NOW()),
          resolution_note = CASE WHEN COALESCE(resolution_note, '') = '' THEN $2 ELSE resolution_note || E'\\n' || $2 END, updated_at = NOW()
        WHERE ticket_id = $1 AND UPPER(COALESCE(status, '')) NOT IN ('RESOLVED', 'CLOSED', 'ARCHIVED') RETURNING ticket_id`, [r.ticket_id, note]);
      if (!u.rows[0]) continue;
      // The ticket's own mirror task follows it (two-way): close it too.
      await db.query(`UPDATE samyak_v1213_tasks SET status = 'DONE', completed_at = COALESCE(completed_at, NOW()), updated_at = NOW(),
          notes = CASE WHEN COALESCE(notes, '') = '' THEN $2 ELSE notes || E'\\n' || $2 END
        WHERE task_id = 'TSK-' || $1 AND UPPER(COALESCE(status, '')) NOT IN ('DONE', 'CANCELLED')`, [r.ticket_id, 'Closed with its ticket (linked task done).']);
      await db.query(`INSERT INTO samyak_v12168_ticket_sync_audit (ticket_id, task_ids, done_by, done_at, action) VALUES ($1, $2::text[], $3, $4, 'RESOLVED_FROM_TASK')`,
        [r.ticket_id, r.task_ids || [], who, r.done_at || null]);
    }
    done.push({ ticketId: r.ticket_id, previous: r.status, taskIds: r.task_ids || [], doneBy: who === 'the task owner' ? '' : 'staff', doneAt: r.done_at });
  }
  return done;
}

// ============================================================================
// Auto Lead Hand-Over (daytime only)
// ============================================================================
async function runLeadHandoverV12168(pool, opts = {}) {
  const nowMs = Number(opts.nowMs) || Date.now();
  const out = { ran: false, moved: 0, skipped: 0, noSecond: 0, reason: '' };
  const mode = await safeRows(pool, `SELECT value FROM samyak_v12163_settings WHERE key = 'lead_sla_handover_v12166'`);
  if (!mode[0] || cleanStr(mode[0].value).toUpperCase() !== 'AUTO') { out.reason = 'Hand-over is on the board only (CMD switch off).'; return out; }
  if (!isHandoverHoursV12168(nowMs)) { out.reason = 'Outside daytime hours (Mon–Sat 10:00–19:30 IST).'; return out; }
  out.ran = true;
  const v66 = require('./samyak_v12166_release_engine');
  const leads = await safeRows(pool, `/*q:v12168-handover*/ SELECT l.lead_id, l.branch_canon, l.counselor_name, l.created_at
      FROM mumbai_leados_leads_v530 l
     WHERE l.is_brand_owned AND l.last_talked_at IS NULL AND l.created_at >= NOW() - INTERVAL '3 days'
       AND COALESCE(l.stage, '') IN ('New', 'Fresh Enquiry') AND COALESCE(l.custom_fields_json->>'handover_v12168', '') = ''
       AND NOT EXISTS (SELECT 1 FROM samyak_v12168_lead_handovers h WHERE h.lead_id = l.lead_id)
     ORDER BY l.created_at ASC LIMIT 400`);
  const due = leads.filter((l) => { const s = v66.slaPlanV12166({ createdAt: l.created_at, touched: false }, nowMs).state; return s === 'HANDOVER' || s === 'AI_FOLLOW_UP'; }).slice(0, HANDOVER_PER_TICK_V12168);
  if (!due.length) return out;
  const branches = Array.from(new Set(due.map((l) => l.branch_canon).filter(Boolean)));
  const cand = await safeRows(pool, `/*q:v12168-handover-cands*/ SELECT branch_canon, counselor_name AS name, COUNT(*)::int AS leads,
        COUNT(*) FILTER (WHERE last_talked_at > NOW() - INTERVAL '30 days')::int AS talked
      FROM mumbai_leados_leads_v530 WHERE branch_canon = ANY($1::text[]) AND created_at > NOW() - INTERVAL '30 days' AND COALESCE(counselor_name, '') <> ''
     GROUP BY 1, 2`, [branches]);
  const byBranch = new Map();
  for (const c of cand) { if (!byBranch.has(c.branch_canon)) byBranch.set(c.branch_canon, []); byBranch.get(c.branch_canon).push(c); }
  for (const l of due) {
    const to = pickSecondCounsellorV12168(l.counselor_name, byBranch.get(l.branch_canon) || []);
    if (!to) { out.noSecond += 1; continue; }
    if (opts.dryRun) { out.moved += 1; continue; }
    const stamp = JSON.stringify({ from: cleanStr(l.counselor_name), to, at: new Date(nowMs).toISOString(), reason: 'SLA breach (untouched)' });
    const u = await pool.query(`UPDATE mumbai_leados_leads_v530 SET counselor_name = $2,
        custom_fields_json = COALESCE(custom_fields_json, '{}'::jsonb) || jsonb_build_object('handover_v12168', $3::jsonb), updated_at = NOW()
      WHERE lead_id = $1 AND last_talked_at IS NULL AND COALESCE(custom_fields_json->>'handover_v12168', '') = '' RETURNING lead_id`, [l.lead_id, to, stamp]).catch(() => ({ rows: [] }));
    if (!u.rows[0]) { out.skipped += 1; continue; }
    await pool.query(`INSERT INTO samyak_v12168_lead_handovers (lead_id, branch, from_counsellor, to_counsellor, reason) VALUES ($1, $2, $3, $4, 'SLA breach (untouched)') ON CONFLICT (lead_id) DO NOTHING`,
      [l.lead_id, l.branch_canon, cleanStr(l.counselor_name), to]).catch(() => {});
    out.moved += 1;
  }
  if (out.moved && !opts.dryRun) { try { await require('./samyak_v12112_speed_hot_cache_engine').bumpPgMutationEpochV12127(pool, 'v12168-lead-handover', 'system'); } catch (_e) { /* best effort */ } }
  return out;
}

// ============================================================================
// Partner royalty — automatic monthly bills from 2026-12 (governance tick does the 10th / 15th)
// ============================================================================
async function runRoyaltyBillingV12168(pool, opts = {}) {
  const nowMs = Number(opts.nowMs) || Date.now();
  const start = opts.startYm || await royaltyStartV12168(pool);
  const ym = opts.billingYm || billingMonthDueV12168(nowMs, start);
  const out = { billingYm: ym, billed: 0, zero: 0, existing: 0, skipped: '' };
  if (!ym) { out.skipped = `Billing starts with ${start} (first due 3-${start === '2026-12' ? 'Jan-2027' : 'next month'}).`; return out; }
  const ry = require('./samyak_v12164_royalty_engine');
  const truthH = require('./samyak_v1212_brand_owned_truth_helper');
  // v12.1.77: only Arpita's JV centres are skipped (no royalty); Mamta's centres are franchise (royalty on all money received).
  const partners = await safeRows(pool, `SELECT branch_code, branch_name, current_status, center_class, center_type FROM samyak_partner_master_ssot_v12135
     WHERE current_status ~* '^active' AND NOT ${ry.noRoyaltyJvSqlV12177('center_class')}`);
  /* v12177-MR:begin */
  // v12.1.77 (CMD 18-Dec-2026): Mamta's centres are billed only when SAMYAK_V12177_MAMTA_ROYALTY=on. off (default) →
  // not looked at; preview → computed and counted, never saved. Every other partner: decision is always BILL.
  const mr = require('./samyak_v12177_mamta_royalty');
  out.mamtaHeld = 0; out.mamtaPreview = { bills: 0, totalRs: 0 };
  /* v12177-MR:end */
  for (const p of partners) {
    /* v12177-MR:begin */
    const decisionV12177 = mr.billingDecisionV12177(p);
    if (decisionV12177 === 'SKIP') { out.mamtaHeld += 1; continue; }
    /* v12177-MR:end */
    const key = `${p.branch_code}::${ym}`;
    const ex = await safeRows(pool, `SELECT 1 FROM partner_royalty_ledger_v12130 WHERE ledger_key = $1`, [key]);
    if (ex[0]) { out.existing += 1; continue; }
    const g = await safeRows(pool, `${truthH.CANONICAL_V751_RECEIPTS_CTE_SQL} SELECT COALESCE(SUM(amount_rs), 0)::bigint AS rs FROM canonical_dedup WHERE LOWER(TRIM(branch)) = LOWER(TRIM($3))`, [`${ym}%`, `${ym}-31`, p.branch_code]);
    const ov = (await safeRows(pool, `SELECT * FROM samyak_v12164_royalty_overrides WHERE LOWER(branch_code) = LOWER($1)`, [p.branch_code]))[0] || null;
    const c = ry.computeRoyaltyV12164({ month: ym, grossCollectionsRs: g[0] ? g[0].rs : 0, partnerStatus: p.current_status, override: ov, nowMs });
    if (!c.ok) continue;
    if (num(c.grossCollectionsRs) <= 0) { out.zero += 1; continue; }
    /* v12177-MR:begin */
    if (decisionV12177 === 'PREVIEW') { out.mamtaPreview.bills += 1; out.mamtaPreview.totalRs += num(c.totalPayableRs); continue; }
    /* v12177-MR:end */
    if (opts.dryRun) { out.billed += 1; continue; }
    const r = await pool.query(`INSERT INTO partner_royalty_ledger_v12130 (ledger_key, branch_code, branch_name, billing_ym, gross_revenue_rs, net_royalty_base_rs, rate_pct, royalty_amount_rs, gst_rs, sim_charges_rs, total_payable_rs, payment_status, updated_by, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'UNPAID', 'v12168-auto-billing', NOW()) ON CONFLICT (ledger_key) DO NOTHING RETURNING ledger_key`,
      [key, p.branch_code, cleanStr(p.branch_name) || p.branch_code, ym, c.grossCollectionsRs, c.netBaseRs, c.ratePct, c.royaltyRs, c.gstRs, c.simRs, c.totalPayableRs]).catch(() => ({ rows: [] }));
    if (r.rows[0]) out.billed += 1;
  }
  return out;
}

// ============================================================================
// Auto-Fixer control plane: triage, batch, breaker
// ============================================================================
async function awayModeOnV12168(pool) { const r = await safeRows(pool, `SELECT value FROM samyak_v12163_settings WHERE key = 'cmd_away_mode_v12166'`); return Boolean(r[0] && cleanStr(r[0].value).toUpperCase() === 'ON'); }
async function cmdAlertV12168(pool, eventKey, title, what, why, how) {
  try {
    const v66 = require('./samyak_v12166_release_engine');
    const to = [require('./samyak_v12163_branch_master').cmdEmailV12163()].filter(Boolean);
    if (!to.length || typeof v66.queueGuidedEmailV12166 !== 'function') return { queued: false };
    return await v66.queueGuidedEmailV12166(pool, { to, eventKey, title, what, why, how, openHash: '#/automation', helpTopic: 'automation' });
  } catch (_e) { return { queued: false }; }
}

async function runTicketTriageV12168(pool, opts = {}) {
  const out = { triaged: 0, lane1: 0, lane2: 0, lane3: 0, p0: 0 };
  const rows = await safeRows(pool, `SELECT t.ticket_id, t.title, t.description, t.category, t.urgency, t.created_at
      FROM samyak_v1219_tickets t
     WHERE UPPER(COALESCE(t.status, '')) NOT IN ('RESOLVED', 'CLOSED', 'ARCHIVED')
       AND NOT EXISTS (SELECT 1 FROM samyak_v12168_autofix_queue q WHERE q.ticket_id = t.ticket_id)
     ORDER BY t.created_at DESC LIMIT 200`);
  const away = await awayModeOnV12168(pool);
  for (const t of rows) {
    const c = classifyLaneV12168(t);
    const note = hinglishTriageNoteV12168({ ticketId: t.ticket_id }, c.lane);
    const isP0 = c.lane === 3 && /urgent/i.test(cleanStr(t.urgency));
    if (!opts.dryRun) {
      await pool.query(`INSERT INTO samyak_v12168_autofix_queue (ticket_id, lane, reasons, note_hinglish, status) VALUES ($1, $2, $3::text[], $4, $5) ON CONFLICT (ticket_id) DO NOTHING`,
        [t.ticket_id, c.lane, c.reasons, note, c.lane === 3 ? 'CMD_ONLY' : 'QUEUED']).catch(() => {});
      if (isP0 && away) {
        const q = await cmdAlertV12168(pool, `P0-AF-${t.ticket_id}`, `P0 ticket (CMD only): ${t.ticket_id}`, `${cleanStr(t.title).slice(0, 120)}`, 'It is urgent and touches money, access or data, so only you can decide.', 'Open the ticket and approve or reply in one tap.');
        if (q && q.queued) { out.p0 += 1; await pool.query(`UPDATE samyak_v12168_autofix_queue SET p0_alerted_at = NOW() WHERE ticket_id = $1`, [t.ticket_id]).catch(() => {}); }
      }
    }
    out.triaged += 1; out[`lane${c.lane}`] += 1;
  }
  return out;
}

async function runAutoFixBatchV12168(pool, opts = {}) {
  const nowMs = Number(opts.nowMs) || Date.now();
  const q = await safeRows(pool, `SELECT ticket_id, lane FROM samyak_v12168_autofix_queue WHERE status = 'QUEUED' AND lane IN (1, 2) ORDER BY lane, created_at LIMIT 40`);
  if (!q.length) return { batchId: null, tickets: 0 };
  const batchId = `AFB-${istParts(nowMs).ymd.replace(/-/g, '')}-${String(istParts(nowMs).minutes).padStart(4, '0')}`;
  const w = safeWindowV12168(nowMs);
  if (opts.dryRun) return { batchId, tickets: q.length, safeWindow: w };
  await pool.query(`INSERT INTO samyak_v12168_autofix_batches (batch_id, ticket_ids, lanes, status, note) VALUES ($1, $2::text[], $3::int[], 'READY', $4) ON CONFLICT (batch_id) DO NOTHING`,
    [batchId, q.map((x) => x.ticket_id), q.map((x) => x.lane), w.open ? `Safe window open (${w.window}).` : `Waits for the next safe window (${w.nextOpen}).`]);
  await pool.query(`UPDATE samyak_v12168_autofix_queue SET status = 'BATCHED', batch_id = $2, updated_at = NOW() WHERE ticket_id = ANY($1::text[]) AND status = 'QUEUED'`, [q.map((x) => x.ticket_id), batchId]);
  return { batchId, tickets: q.length, safeWindow: w };
}

const BREAKER_V12168 = { windows: [], lastTickAt: 0, permission: null, permissionAt: 0, lastAction: null };
function metadataTokenV12168() {
  return new Promise((resolve) => {
    const req = require('http').get({ host: 'metadata.google.internal', path: '/computeMetadata/v1/instance/service-accounts/default/token', headers: { 'Metadata-Flavor': 'Google' }, timeout: 2500 }, (res) => {
      let b = ''; res.on('data', (c) => { b += c; }); res.on('end', () => { try { resolve(JSON.parse(b).access_token || ''); } catch (_e) { resolve(''); } });
    });
    req.on('error', () => resolve('')); req.on('timeout', () => { req.destroy(); resolve(''); });
  });
}
function runApiV12168(method, pathname, body, token) {
  return new Promise((resolve) => {
    const data = body ? Buffer.from(JSON.stringify(body)) : null;
    const req = https.request({ host: 'run.googleapis.com', path: pathname, method, timeout: 8000, headers: Object.assign({ Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, data ? { 'Content-Length': data.length } : {}) }, (res) => {
      let b = ''; res.on('data', (c) => { b += c; }); res.on('end', () => { let j = null; try { j = JSON.parse(b); } catch (_e) { j = null; } resolve({ status: res.statusCode, json: j }); });
    });
    req.on('error', () => resolve({ status: 0, json: null })); req.on('timeout', () => { req.destroy(); resolve({ status: 0, json: null }); });
    if (data) req.write(data);
    req.end();
  });
}
const SVC_PATH_V12168 = `/v2/projects/${CLOUD_RUN_V12168.project}/locations/${CLOUD_RUN_V12168.region}/services/${CLOUD_RUN_V12168.service}`;
/** Read-only: may this revision move traffic? (testIamPermissions — changes nothing). Cached 30 min. */
async function rollbackPermissionV12168() {
  if (!process.env.K_SERVICE) return { ok: false, why: 'not on Cloud Run' };
  if (BREAKER_V12168.permission && Date.now() - BREAKER_V12168.permissionAt < 30 * 60 * 1000) return BREAKER_V12168.permission;
  const tok = await metadataTokenV12168();
  let p = { ok: false, why: 'no runtime token' };
  if (tok) {
    const r = await runApiV12168('POST', `${SVC_PATH_V12168}:testIamPermissions`, { permissions: ['run.services.update'] }, tok);
    p = r.status === 200 && r.json && (r.json.permissions || []).includes('run.services.update') ? { ok: true, why: '' } : { ok: false, why: r.status === 200 ? 'the runtime account may not move traffic' : `check failed (${r.status})` };
  }
  BREAKER_V12168.permission = p; BREAKER_V12168.permissionAt = Date.now();
  return p;
}
async function performRollbackV12168(tag) {
  const tok = await metadataTokenV12168();
  if (!tok) return { ok: false, why: 'no runtime token' };
  const svc = await runApiV12168('GET', SVC_PATH_V12168, null, tok);
  if (svc.status !== 200 || !svc.json) return { ok: false, why: `read service ${svc.status}` };
  const traffic = buildRollbackTrafficV12168(svc.json, tag);
  if (!traffic) return { ok: false, why: `tag ${tag} not found` };
  const r = await runApiV12168('PATCH', `${SVC_PATH_V12168}?updateMask=traffic`, { traffic }, tok);
  return r.status >= 200 && r.status < 300 ? { ok: true, why: '' } : { ok: false, why: `update ${r.status}` };
}

async function runBreakerTickV12168(pool, opts = {}) {
  const nowMs = Number(opts.nowMs) || Date.now();
  const from = nowMs - 2 * 60000;
  const w = windowStatsV12168(from, nowMs);
  let dbOk = true;
  try { await pool.query('SELECT 1'); } catch (_e) { dbOk = false; }
  BREAKER_V12168.windows.push({ at: nowMs, requests: w.requests, s5xx: w.s5xx, dbOk });
  if (BREAKER_V12168.windows.length > 30) BREAKER_V12168.windows.shift();
  BREAKER_V12168.lastTickAt = nowMs;
  const d = breakerDecisionV12168(BREAKER_V12168.windows);
  const cfg = (await settingV12168(pool, 'breaker', null)) || { mode: 'AUTO', rollbackTag: ROLLBACK_TAG_DEFAULT_V12168 };
  const state = { decision: d, mode: cleanStr(cfg.mode).toUpperCase() || 'AUTO', rollbackTag: cleanStr(cfg.rollbackTag) || ROLLBACK_TAG_DEFAULT_V12168, window: w, dbOk };
  if (!d.trip || cfg.tripped) return state;
  const rev = cleanStr(process.env.K_REVISION) || 'local';
  let action = 'ALERT';
  let result = { ok: false, why: 'alert only' };
  if (state.mode === 'AUTO') {
    const perm = await rollbackPermissionV12168();
    if (perm.ok && !opts.dryRun) { result = await performRollbackV12168(state.rollbackTag); action = result.ok ? 'ROLLED_BACK' : 'ROLLBACK_FAILED'; }
    else result = { ok: false, why: perm.why || 'dry run' };
  }
  if (!opts.dryRun) {
    await pool.query(`INSERT INTO samyak_v12168_breaker_events (revision, state, reason, action, detail) VALUES ($1, 'TRIPPED', $2, $3, $4::jsonb)`, [rev, d.reason, action, JSON.stringify({ window: w, result })]).catch(() => {});
    await putSettingV12168(pool, 'breaker', Object.assign({}, cfg, { tripped: true, trippedAt: new Date(nowMs).toISOString(), trippedRevision: rev, action }), 'circuit-breaker').catch(() => {});
    await cmdAlertV12168(pool, `BREAKER-${rev}-${istParts(nowMs).ymd}`, action === 'ROLLED_BACK' ? `Rolled back to ${state.rollbackTag}` : 'Server errors — please roll back',
      `${rev}: ${d.reason}.`, action === 'ROLLED_BACK' ? 'The circuit breaker moved all traffic to the previous release automatically.' : `Automatic rollback was not possible (${result.why}).`,
      action === 'ROLLED_BACK' ? 'Nothing to do now; check the release report before rolling forward.' : `Run: gcloud run services update-traffic samyak-portal-v3 --region asia-south1 --project samyak-one-portal --to-tags ${state.rollbackTag}=100`);
  }
  BREAKER_V12168.lastAction = { at: nowMs, action, why: result.why };
  return Object.assign(state, { tripped: true, action, result });
}

// ============================================================================
// Status (plain words for the Automation strip)
// ============================================================================
async function autofixStatusV12168(pool) {
  const ready = await tableReadyV12168(pool);
  if (!ready) return { ok: true, ready: false, lines: ['The Auto-Fixer starts after the v12.1.68 release step.'] };
  const [lanes, batch, breakerCfg, robot, ev] = await Promise.all([
    safeRows(pool, `SELECT lane, status, COUNT(*)::int AS n FROM samyak_v12168_autofix_queue GROUP BY 1, 2`),
    safeRows(pool, `SELECT batch_id, array_length(ticket_ids, 1) AS n, status, note, created_at FROM samyak_v12168_autofix_batches ORDER BY created_at DESC LIMIT 1`),
    settingV12168(pool, 'breaker', { mode: 'AUTO', rollbackTag: ROLLBACK_TAG_DEFAULT_V12168 }),
    settingV12168(pool, 'ux_robot_last', null),
    safeRows(pool, `SELECT at, action, reason FROM samyak_v12168_breaker_events ORDER BY at DESC LIMIT 1`)
  ]);
  const count = (lane, st) => lanes.filter((x) => x.lane === lane && (!st || st.includes(x.status))).reduce((s, x) => s + x.n, 0);
  const w = safeWindowV12168(Date.now());
  const perm = await rollbackPermissionV12168();
  const b = breakerCfg || {};
  const lines = [
    `Tickets sorted: ${count(1)} screen / text fixes · ${count(2)} safe-window fixes · ${count(3)} for CMD only.`,
    `Waiting for a fix: ${count(1, ['QUEUED', 'BATCHED']) + count(2, ['QUEUED', 'BATCHED'])}${batch[0] ? ` · last batch ${batch[0].batch_id} (${batch[0].n || 0} tickets)` : ''}.`,
    w.open ? `Safe window is open now (${w.window}).` : `Next safe window: ${w.nextOpen}.`,
    b.tripped ? `Circuit breaker tripped on ${cleanStr(b.trippedRevision)} — ${cleanStr(b.action) === 'ROLLED_BACK' ? 'traffic moved back to ' + cleanStr(b.rollbackTag) : 'CMD was alerted'}.`
      : `Circuit breaker watching: ${cleanStr(b.mode).toUpperCase() === 'AUTO' ? (perm.ok ? 'automatic rollback ready' : 'will alert CMD (automatic rollback needs permission)') : 'alert only'} → ${cleanStr(b.rollbackTag) || ROLLBACK_TAG_DEFAULT_V12168}.`,
    // v12.1.69: plain words for staff — the run date, never a version number (Bible §2.40).
    robot ? `UX Robot: ${robot.green ? 'all green' : `${num(robot.failures)} issues`} on the last check${robot.at ? ' (' + new Date(new Date(robot.at).getTime() + 19800000).toISOString().slice(0, 10).split('-').reverse().join('-') + ')' : ''} · ${num(robot.passed)}/${num(robot.total)} checks passed.` : 'UX Robot: no run recorded yet.',
    `Mail: ${mailTransportV12168() ? 'sending through ' + mailTransportV12168() : 'queued — no mail service key yet'}.`
  ];
  return { ok: true, ready: true, lines, safeWindow: w, breaker: { mode: cleanStr(b.mode) || 'AUTO', tripped: Boolean(b.tripped), rollbackTag: cleanStr(b.rollbackTag) || ROLLBACK_TAG_DEFAULT_V12168, canRollBack: perm.ok, lastEvent: ev[0] || null }, robot: robot || null, mailTransport: mailTransportV12168() || null };
}

// ============================================================================
// Release run (DRY_RUN rolls back; APPLY commits schema first, then data)
// ============================================================================
async function runReleaseV12168(pool, deps, opts = {}) {
  const mode = opts.mode === 'APPLY' ? 'APPLY' : 'DRY_RUN';
  const actor = cleanLow(opts.actor) || 'release';
  const rep = { ok: false, version: VER_V12168, mode, committed: false, steps: {} };
  const t0 = Date.now();
  const client = await pool.connect();
  try {
    if (mode === 'APPLY') {
      const s0 = Date.now();
      await client.query('BEGIN');
      await client.query("SET LOCAL lock_timeout = '3s'");
      await client.query(readSqlV12168());
      await client.query('COMMIT');
      rep.steps.schemaMs = Date.now() - s0;
    }
    await client.query('BEGIN');
    await client.query("SET LOCAL lock_timeout = '3s'");
    await client.query("SET LOCAL statement_timeout = '60s'");
    const lk = await client.query('SELECT pg_try_advisory_xact_lock($1) AS ok', [RELEASE_LOCK_KEY_V12168]);
    if (!lk.rows[0].ok) throw new Error('Another release run is in progress.');
    if (mode === 'DRY_RUN') await client.query(readSqlV12168());
    const d0 = Date.now();
    // 1. Settings (CMD switches).
    await putSettingV12168(client, 'royalty_start', { ym: ROYALTY_START_YM_V12168, firstDue: '2027-01-03', reminder: '2027-01-10', hold: '2027-01-15' }, actor);
    await putSettingV12168(client, 'breaker', { mode: 'AUTO', rollbackTag: cleanStr(opts.rollbackTag) || ROLLBACK_TAG_DEFAULT_V12168 }, actor);
    await putSettingV12168(client, 'wfh', { enabled: true, payFactor: WFH_PAY_FACTOR_V12168, approvers: 'Rakesh (HR) or CMD' }, actor);
    await putSettingV12168(client, 'company_stock_viewers', { names: ['Monika', 'Meghna', 'Rakesh', 'Mahip'] }, actor);
    await client.query(`INSERT INTO samyak_v12163_settings (key, value, updated_by, updated_at) VALUES ('lead_sla_handover_v12166', 'AUTO', $1, NOW())
      ON CONFLICT (key) DO UPDATE SET value = 'AUTO', updated_by = EXCLUDED.updated_by, updated_at = NOW()`, [actor]);
    rep.steps.settings = { leadHandover: 'AUTO (daytime)', royaltyStart: ROYALTY_START_YM_V12168, breaker: 'AUTO', wfh: 'ON' };
    // 2. Bolna desks: Priya + Riya Auto-Pilot ON (cap 50), Ananya always answering, Meera manual.
    const desks = await client.query(`UPDATE samyak_v12149_bolna_desks SET
        enabled = CASE WHEN desk_key IN ('franchise', 'student_lead', 'student_support') THEN TRUE ELSE enabled END,
        autopilot_enabled = CASE WHEN desk_key IN ('franchise', 'student_lead') THEN TRUE ELSE FALSE END,
        daily_cap = CASE WHEN desk_key IN ('franchise', 'student_lead') THEN $2 ELSE daily_cap END,
        updated_by = $1, updated_at = NOW()
      RETURNING desk_key, enabled, autopilot_enabled, daily_cap`, [actor, BOLNA_DAILY_CAP_V12168]).catch((e) => ({ rows: [], err: e.message }));
    rep.steps.bolnaDesks = desks.rows;
    // 3. Done tasks resolve their tickets (TKT-2026-1047 and any other mismatch).
    rep.steps.ticketSync = await syncDoneTasksToTicketsV12168(client, {});
    // 4. Royalty: no hold / reminder on months before the start month.
    const rc = await client.query(`UPDATE samyak_v12166_royalty_governance SET stage = 'CLEARED', updated_at = NOW() WHERE billing_ym < $1 AND stage IN ('FLAGGED', 'HELD') RETURNING branch_code, billing_ym`, [ROYALTY_START_YM_V12168]).catch(() => ({ rows: [] }));
    rep.steps.royaltyPreStartCleared = rc.rows.length;
    // 5. UX Robot result for this release.
    if (opts.robot) { await putSettingV12168(client, 'ux_robot_last', Object.assign({ version: VER_V12168, at: new Date().toISOString() }, opts.robot), actor); rep.steps.robot = opts.robot; }
    rep.steps.dataMs = Date.now() - d0;
    if (mode === 'APPLY') { await client.query('COMMIT'); rep.committed = true; } else await client.query('ROLLBACK');
    rep.ok = true;
  } catch (e) {
    try { await client.query('ROLLBACK'); } catch (_e) { /* none open */ }
    rep.error = cleanStr(e && e.message);
  } finally {
    client.release();
  }
  rep.totalMs = Date.now() - t0;
  if (rep.committed) { try { await require('./samyak_v12112_speed_hot_cache_engine').bumpPgMutationEpochV12127(pool, '/api/v12168/admin/release/run', actor); } catch (_e) { /* best effort */ } }
  return rep;
}

// ============================================================================
// Routes
// ============================================================================
function viewerV12168(req, deps) { try { return require('./samyak_v12144_mega_release_engine').resolveViewerV12144(req, deps); } catch (_e) { return null; } }
function jobKeyOkV12168(req) {
  const want = cleanStr(process.env.SAMYAK_JOB_KEY);
  const got = cleanStr(req.headers && req.headers['x-samyak-job-key']);
  if (!want || !got || want.length !== got.length) return false;
  try { return require('crypto').timingSafeEqual(Buffer.from(want), Buffer.from(got)); } catch (_e) { return false; }
}

function mountV12168Routes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const need = (req, res, opts = {}) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = viewerV12168(req, deps);
    if (!v) { res.status(401).json({ ok: false, code: 'AUTH_REQUIRED_V12168', error: 'Sign in required.' }); return null; }
    if (opts.noPartner && v.isPartner) { res.status(403).json({ ok: false, code: 'PARTNER_FORBIDDEN_V12168', error: 'Not available for partner accounts.' }); return null; }
    if (opts.allow && !opts.allow(v)) { res.status(403).json({ ok: false, code: 'FORBIDDEN_V12168', error: opts.msg || 'Not available for your role.' }); return null; }
    const pool = getPool();
    if (!hasPool(pool)) { res.status(503).json({ ok: false, error: 'Database unavailable.' }); return null; }
    return { v, pool };
  };
  const guard = (fn, opts) => async (req, res) => {
    const c = need(req, res, opts);
    if (!c) return undefined;
    try { return await fn(req, res, c.v, c.pool); } catch (e) { return res.status(500).json({ ok: false, error: `v12.1.68: ${cleanStr(e && e.message).slice(0, 200)}` }); }
  };
  const lead = (v) => Boolean(v.isCmd || v.isSubAdmin);

  app.get('/api/v12168/settings', guard(async (req, res, v, pool) => {
    const desks = await safeRows(pool, `SELECT desk_key, enabled, autopilot_enabled, daily_cap FROM samyak_v12149_bolna_desks ORDER BY desk_key`);
    const ho = await safeRows(pool, `SELECT value FROM samyak_v12163_settings WHERE key = 'lead_sla_handover_v12166'`);
    return res.json({
      ok: true, version: VER_V12168,
      mail: { transport: mailTransportV12168() || null, queuedWhenMissing: true, addSecretCommand: mailTransportV12168() ? null : mailSecretCommandV12168() },
      leadHandover: { mode: cleanStr(ho[0] && ho[0].value) || 'BOARD_ONLY', hours: 'Mon–Sat 10:00–19:30 IST', nowActive: isHandoverHoursV12168(Date.now()) },
      bolnaDesks: desks.map((d) => ({ desk: d.desk_key, enabled: d.enabled, autoPilot: d.autopilot_enabled, dailyCap: d.daily_cap })),
      wfh: await settingV12168(pool, 'wfh', { enabled: false }),
      companyStock: { names: ['Monika', 'Meghna', 'Rakesh', 'Mahip'], vault: 'CMD only' },
      royalty: await settingV12168(pool, 'royalty_start', { ym: ROYALTY_START_YM_V12168 }),
      breaker: await settingV12168(pool, 'breaker', { mode: 'AUTO', rollbackTag: ROLLBACK_TAG_DEFAULT_V12168 })
    });
  }, { noPartner: true, allow: lead, msg: 'For CMD and Admins.' }));

  app.post('/api/v12168/settings', guard(async (req, res, v, pool) => {
    if (!v.isCmd) return res.status(403).json({ ok: false, error: 'Only CMD can change these switches.' });
    const b = req.body || {};
    const key = cleanStr(b.key);
    if (key === 'leadHandover') {
      const val = cleanStr(b.value).toUpperCase() === 'AUTO' ? 'AUTO' : 'BOARD_ONLY';
      await pool.query(`INSERT INTO samyak_v12163_settings (key, value, updated_by, updated_at) VALUES ('lead_sla_handover_v12166', $1, $2, NOW()) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_by = EXCLUDED.updated_by, updated_at = NOW()`, [val, v.email]);
      return res.json({ ok: true, leadHandover: val });
    }
    if (key === 'breakerMode') {
      const cur = await settingV12168(pool, 'breaker', { rollbackTag: ROLLBACK_TAG_DEFAULT_V12168 });
      const m = cleanStr(b.value).toUpperCase() === 'ALERT' ? 'ALERT' : 'AUTO';
      const next = Object.assign({}, cur, { mode: m });
      if (b.reset === true) { delete next.tripped; delete next.trippedAt; delete next.trippedRevision; delete next.action; }
      if (/^v\d{4,6}$/.test(cleanStr(b.rollbackTag))) next.rollbackTag = cleanStr(b.rollbackTag);
      await putSettingV12168(pool, 'breaker', next, v.email);
      return res.json({ ok: true, breaker: next });
    }
    if (key === 'royaltyStart') {
      const ym = cleanStr(b.value);
      if (!/^\d{4}-\d{2}$/.test(ym) || ym < ROYALTY_START_YM_V12168) return res.status(400).json({ ok: false, error: `Royalty enforcement cannot start before ${ROYALTY_START_YM_V12168}.` });
      await putSettingV12168(pool, 'royalty_start', { ym }, v.email);
      return res.json({ ok: true, royaltyStart: ym });
    }
    return res.status(400).json({ ok: false, error: 'Unknown switch.' });
  }, { noPartner: true }));

  app.get('/api/v12168/inventory/access', guard(async (req, res, v) => {
    if (!canSeeCompanyStockV12168(v)) return res.status(403).json({ ok: false, code: 'COMPANY_STOCK_FORBIDDEN_V12168', error: 'Company Stock / Assets is for CMD, Sub-Admins, Rakesh, Mahip and the godown team.' });
    return res.json({ ok: true, scope: 'ALL_BRANCHES_AND_HO_GODOWN', vault: 'CMD only' });
  }));

  app.get('/api/v12168/autofix/status', guard(async (req, res, v, pool) => res.json(await autofixStatusV12168(pool)), { noPartner: true, allow: lead, msg: 'For CMD and Admins.' }));
  app.get('/api/v12168/autofix/cutover-gate', guard(async (req, res, v, pool) => {
    const w = safeWindowV12168(Date.now());
    const robot = await settingV12168(pool, 'ux_robot_last', null);
    const b = await settingV12168(pool, 'breaker', {});
    const allowed = w.open && Boolean(robot && robot.green) && !b.tripped;
    return res.json({ ok: true, allowed, safeWindow: w, robotGreen: Boolean(robot && robot.green), breakerTripped: Boolean(b.tripped), reason: allowed ? 'Cut-over allowed now.' : [!w.open && `outside the safe windows (next ${w.nextOpen})`, !(robot && robot.green) && 'UX Robot is not green', b.tripped && 'circuit breaker tripped'].filter(Boolean).join('; ') });
  }, { noPartner: true, allow: lead }));
  app.post('/api/v12168/autofix/classify', guard(async (req, res) => {
    const b = req.body || {};
    return res.json({ ok: true, ticket: classifyLaneV12168(b), diff: b.files ? classifyDiffLaneV12168(b) : null });
  }, { noPartner: true, allow: lead }));

  // Scheduler-ready jobs: CMD session or X-Samyak-Job-Key (secret SAMYAK_JOB_KEY). The origin key alone is never enough.
  const job = (name, fn) => app.post(`/api/v12168/jobs/${name}`, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    let v = null;
    if (!jobKeyOkV12168(req)) {
      v = viewerV12168(req, deps);
      if (!v) return res.status(401).json({ ok: false, error: 'Sign in required.' });
      if (!v.isCmd) return res.status(403).json({ ok: false, error: 'CMD only.' });
    }
    const pool = getPool(); if (!hasPool(pool)) return res.status(503).json({ ok: false, error: 'Database unavailable.' });
    if (!(await tableReadyV12168(pool))) return res.json({ ok: true, skipped: 'before the v12.1.68 release step' });
    try { return res.json(Object.assign({ ok: true, job: name }, await fn(pool, { dryRun: req.query.dryRun === '1' }))); } catch (e) { return res.status(500).json({ ok: false, error: cleanStr(e && e.message).slice(0, 200) }); }
  });
  job('triage', (p, o) => runTicketTriageV12168(p, o));
  job('autofix-batch', (p, o) => runAutoFixBatchV12168(p, o));
  job('circuit-breaker', (p, o) => runBreakerTickV12168(p, o));
  job('lead-handover', (p, o) => runLeadHandoverV12168(p, o));
  job('ticket-sync', async (p, o) => ({ resolved: await syncDoneTasksToTicketsV12168(p, o) }));
  job('royalty-billing', (p, o) => runRoyaltyBillingV12168(p, o));

  app.post('/api/v12168/admin/release/run', guard(async (req, res, v, pool) => {
    if (!v.isCmd) return res.status(403).json({ ok: false, error: 'CMD only.' });
    const b = req.body || {};
    const mode = cleanStr(b.mode).toUpperCase() === 'APPLY' ? 'APPLY' : 'DRY_RUN';
    if (mode === 'APPLY' && cleanStr(b.confirm) !== 'COMMIT') return res.status(400).json({ ok: false, error: 'Type COMMIT to apply.' });
    return res.json(await runReleaseV12168(pool, deps, { mode, actor: v.email }));
  }, { noPartner: true }));
}

/** Background workers on the active revision only (never on a 0 % preview); each one single-flight. */
function startV12168Workers(deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  if (cleanStr(process.env.SAMYAK_V12168_WORKERS) === 'OFF') return null;
  const isLeader = async (pool) => { try { const lock = require('./samyak_v12136_global_truth_lock_engine'); return typeof lock.isActiveRevisionWorkerLeaderV12136 !== 'function' || await lock.isActiveRevisionWorkerLeaderV12136(pool); } catch (_e) { return false; } };
  const running = {};
  const every = (name, ms, fn) => {
    const t = setInterval(async () => {
      const pool = getPool();
      if (!hasPool(pool) || running[name]) return;
      running[name] = true;
      try {
        if (!(await isLeader(pool)) || !(await tableReadyV12168(pool))) return;
        await fn(pool);
      } catch (e) { console.error(`[V12168_${name.toUpperCase()}_ERR]`, cleanStr(e && e.message).slice(0, 160)); } finally { running[name] = false; }
    }, ms);
    if (t.unref) t.unref();
    return t;
  };
  return {
    breaker: every('breaker', 2 * 60000, (p) => runBreakerTickV12168(p)),
    p0: every('p0', 2 * 60000, (p) => runTicketTriageV12168(p)), // new tickets reach the queue (and P0 alert) within 2 min
    triage: every('triage', 60 * 60000, (p) => runTicketTriageV12168(p)),
    // v12.1.73 (Gate 192): CMD tab → Cloud Auto-Fixer ON/OFF + cadence (30 min … 24 h) persisted in PG (samyak_v12168_settings
    // 'autofix_control'); checked every 15 min on the leader. Default stays ON / 120 min.
    batch: every('batch', 15 * 60000, async (p) => {
      const g = await require('./samyak_v12173_release_engine').autofixGateV12173(p);
      if (!g.run) return;
      await g.mark();
      await runAutoFixBatchV12168(p);
    }),
    handover: every('handover', 10 * 60000, (p) => runLeadHandoverV12168(p)),
    ticketSync: every('ticketsync', 5 * 60000, (p) => syncDoneTasksToTicketsV12168(p)),
    royalty: every('royalty', 6 * 60 * 60000, (p) => runRoyaltyBillingV12168(p))
  };
}

module.exports = {
  VER_V12168,
  ROYALTY_START_YM_V12168,
  ROLLBACK_TAG_DEFAULT_V12168,
  SAFE_WINDOWS_V12168,
  WFH_CODE_V12168,
  WFH_PAY_FACTOR_V12168,
  PROTECTED_GLOBS_V12168,
  isWpProbePathV12168,
  safeWindowV12168,
  classifyLaneV12168,
  classifyDiffLaneV12168,
  hinglishTriageNoteV12168,
  royaltyEnforcedMonthV12168,
  royaltyStepV12168,
  billingMonthDueV12168,
  isHandoverHoursV12168,
  pickSecondCounsellorV12168,
  breakerDecisionV12168,
  buildRollbackTrafficV12168,
  mailSecretCommandV12168,
  mailTransportV12168,
  canSeeCompanyStockV12168,
  companyStockViewerEmailsV12168,
  recordResponseV12168,
  windowStatsV12168,
  createEarlyMiddlewareV12168,
  syncDoneTasksToTicketsV12168,
  TICKET_SYNC_SQL_V12168,
  runLeadHandoverV12168,
  runRoyaltyBillingV12168,
  runTicketTriageV12168,
  runAutoFixBatchV12168,
  runBreakerTickV12168,
  autofixStatusV12168,
  runReleaseV12168,
  mountV12168Routes,
  startV12168Workers
};
