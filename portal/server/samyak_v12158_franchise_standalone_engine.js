'use strict';
/**
 * SAMYAK ONE PORTAL v12.1.58 (Gate 177) — Franchise standalone cutover · canonical lead record · Tasks hygiene
 *
 *  1. Canonical franchise lead resolver (PG SSOT). Every lead-keyed franchise route accepts the FB2B code (any case,
 *     with or without the prefix), the Meritto MID (32-hex) or the 10-digit mobile, resolves it to ONE PostgreSQL row,
 *     rebuilds the in-memory lead from that row (samyakV854.syncLeadFromPgRowV12158) and rewrites the key before the
 *     v854 / v930 / v12146 handler runs. Ends "Franchise lead not found." for leads that exist (multi-instance memory
 *     misses, v12.1.43 id re-assignments) and makes List (PG) === Inline 360° === ↗ New Tab the same person.
 *       GET  /api/v12158/franchise-leads/search?q=        full-DB search (name, mobile, email, city, state, FB2B, MID)
 *       GET  /api/v12158/franchise-leads/:key/record      canonical record + timeline (same SQL row as the list)
 *  2. Meritto Franchise Sync toggle (OFF-ready): GET / PUT /api/v12158/franchise/meritto-sync. OFF → no Meritto call
 *     anywhere (poller, 360 live sync, mobile search fallback); Meritto webhook answers 200 ignored; never a 500.
 *     Table samyak_v12158_settings (created on first write). Env SAMYAK_V12158_MERITTO_SYNC=0 forces OFF.
 *  3. Tickets → Tasks: resolving / closing a ticket closes every mirrored task (portal_tasks + samyak_v1213_tasks);
 *     a 15-minute idempotent sweep closes zombies left by older code paths.
 *  4. Ticket routing: portal tickets go to the owning team (Franchise, Partner Support, Accounts, HR, Audit, Tech/Ops);
 *     CMD only for genuine CMD decisions / escalations.
 *  5. Tasks presentation: plain-English titles (no build tags / env names), Department, P0 / P1 / P2, "Why it's assigned
 *     to you" and a 1-click next action.
 *  6. Approvals history: GET /api/v12158/approvals/history (APPROVED / REJECTED only — never mixed into Pending).
 * Kill switch: SAMYAK_V12158=0 (routes 404 → older behaviour). Never logs values — codes only.
 */

const VER_V12158 = 'v12.1.58';

function cleanStr(v) { return v == null ? '' : String(v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function digits(v) { return cleanStr(v).replace(/\D/g, ''); }
function hasPool(p) { return Boolean(p && typeof p.query === 'function'); }
function isEnabledV12158(env = process.env) { return cleanStr(env.SAMYAK_V12158) !== '0'; }

// ---------------------------------------------------------------------------
// 1. Canonical lead key
// ---------------------------------------------------------------------------
function normalizeLeadKeyV12158(raw) {
  let s = cleanStr(raw);
  try { s = decodeURIComponent(s); } catch (_e) { /* keep raw */ }
  s = s.slice(0, 80);
  const out = { raw: s, upper: s.toUpperCase(), code: '', mid: '', mob10: '' };
  if (!s) return out;
  if (/^[0-9a-f]{32}$/i.test(s)) { out.mid = s.toLowerCase(); return out; }
  const m = s.match(/^(?:FB2B[-\s_]?)?0*(\d{3,7})$/i);
  if (m) { out.code = `FB2B-${m[1]}`; return out; }
  const d = digits(s);
  if (!/^(FB2B|META)-/i.test(s) && d.length >= 10 && d.length <= 13) {
    const t = d.length === 12 && d.startsWith('91') ? d.slice(2) : (d.length === 11 && d.startsWith('0') ? d.slice(1) : d.slice(-10));
    if (/^[6-9]\d{9}$/.test(t)) out.mob10 = t;
  }
  return out;
}

const RESOLVE_SQL_V12158 = `/*q:v12158-resolve*/ SELECT * FROM franchise_b2b_leads_v854
   WHERE lead_id = ANY($1::text[])
      OR ($2::text <> '' AND LOWER(COALESCE(meritto_lead_id, '')) = $2)
      OR ($3::text <> '' AND mobile_10 = $3)
   ORDER BY (lead_id = ANY($1::text[])) DESC, ($2::text <> '' AND LOWER(COALESCE(meritto_lead_id, '')) = $2) DESC, updated_at DESC NULLS LAST
   LIMIT 1`;

function keyCandidatesV12158(k) {
  return Array.from(new Set([k.raw, k.upper, k.code].filter(Boolean)));
}

async function resolveCanonicalRowV12158(pool, raw) {
  const k = normalizeLeadKeyV12158(raw);
  if (!k.raw || !hasPool(pool)) return { key: k, row: null };
  const r = await pool.query(RESOLVE_SQL_V12158, [keyCandidatesV12158(k), k.mid, k.mob10]);
  return { key: k, row: (r && r.rows && r.rows[0]) || null };
}

async function resolveManyV12158(pool, keys) {
  const ks = (keys || []).map(normalizeLeadKeyV12158).filter((k) => k.raw);
  if (!ks.length || !hasPool(pool)) return new Map();
  const ids = Array.from(new Set(ks.flatMap(keyCandidatesV12158)));
  const mids = Array.from(new Set(ks.map((k) => k.mid).filter(Boolean)));
  const mobs = Array.from(new Set(ks.map((k) => k.mob10).filter(Boolean)));
  const r = await pool.query(`/*q:v12158-resolve-many*/ SELECT * FROM franchise_b2b_leads_v854
     WHERE lead_id = ANY($1::text[]) OR LOWER(COALESCE(meritto_lead_id, '')) = ANY($2::text[]) OR mobile_10 = ANY($3::text[])`, [ids, mids, mobs]);
  const rows = (r && r.rows) || [];
  const out = new Map();
  for (const k of ks) {
    const cands = keyCandidatesV12158(k);
    const hit = rows.find((x) => cands.includes(x.lead_id)) || (k.mid && rows.find((x) => cleanLow(x.meritto_lead_id) === k.mid)) || (k.mob10 && rows.find((x) => x.mobile_10 === k.mob10)) || null;
    if (hit) out.set(k.raw, hit);
  }
  return out;
}

function maskMobileV12158(m) { const d = digits(m); return d.length >= 4 ? `••••••${d.slice(-4)}` : ''; }

function projectRecordV12158(r, v854) {
  const email = v854 && typeof v854.isStaffOrBrandEmailV12158 === 'function' && v854.isStaffOrBrandEmailV12158(r.email, r.owner_email) ? '' : cleanStr(r.email);
  const iso = (v) => { if (!v) return ''; const d = new Date(v); return Number.isNaN(d.getTime()) ? '' : d.toISOString(); };
  return {
    leadId: r.lead_id,
    merittoLeadId: cleanStr(r.meritto_lead_id),
    investorName: cleanStr(r.investor_name) || 'Franchise Prospect',
    mobileMasked: maskMobileV12158(r.mobile_10),
    email: /^na$/i.test(email) ? '' : email,
    city: cleanStr(r.city), state: cleanStr(r.state), locality: cleanStr(r.locality),
    stage: cleanStr(r.stage), subStage: cleanStr(r.sub_stage),
    source: cleanStr(r.source), medium: cleanStr(r.medium), campaign: cleanStr(r.campaign),
    ownerName: cleanStr(r.owner_name) || 'Unassigned',
    nextFollowUp: cleanStr(r.next_follow_up), lastCalled: cleanStr(r.last_called),
    callCount: Number(r.call_count || 0), notesSummary: cleanStr(r.notes_summary).slice(0, 600),
    budgetSlab: cleanStr(r.budget_slab), spaceReady: cleanStr(r.space_ready), franchiseModel: cleanStr(r.franchise_model),
    lastTalkedBy: cleanStr(r.last_talked_by), lastTalkedAt: iso(r.last_talked_at), lastTalkedSummary: cleanStr(r.last_talked_summary).slice(0, 300),
    createdAt: iso(r.created_at), updatedAt: iso(r.updated_at)
  };
}

function timelineOfV12158(r, max = 300) {
  const tl = Array.isArray(r && r.timeline_json) ? r.timeline_json.slice() : [];
  tl.sort((a, b) => String((b && b.ts) || '').localeCompare(String((a && a.ts) || '')));
  return tl.slice(0, max).map((e) => ({ ts: cleanStr(e && e.ts), type: cleanStr(e && e.type), actor: cleanStr(e && e.actor), stage: cleanStr(e && e.stage), note: cleanStr(e && e.note).slice(0, 1200), nextFollowUp: cleanStr(e && e.nextFollowUp) }));
}

// ---------------------------------------------------------------------------
// 2. Meritto Franchise Sync setting
// ---------------------------------------------------------------------------
const SETTINGS_V12158 = { merittoSyncEnabled: true, updatedBy: '', updatedAt: '', loadedAt: 0, source: 'default' };

function applyMerittoSyncV12158(v854, enabled) {
  const forcedOff = cleanStr(process.env.SAMYAK_V12158_MERITTO_SYNC) === '0';
  const on = forcedOff ? false : enabled !== false;
  SETTINGS_V12158.merittoSyncEnabled = on;
  if (v854 && v854.STATE_V854) v854.STATE_V854.merittoSyncEnabledV12158 = on;
  return on;
}

async function ensureSettingsTableV12158(pool) {
  if (ensureSettingsTableV12158.done || !hasPool(pool)) return;
  await pool.query(`CREATE TABLE IF NOT EXISTS samyak_v12158_settings (
    setting_key TEXT PRIMARY KEY, value_json JSONB NOT NULL DEFAULT '{}'::jsonb, updated_by TEXT, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`);
  ensureSettingsTableV12158.done = true;
}

async function loadSettingsV12158(pool, v854) {
  if (!hasPool(pool)) return applyMerittoSyncV12158(v854, SETTINGS_V12158.merittoSyncEnabled);
  try {
    const r = await pool.query(`SELECT value_json, updated_by, updated_at FROM samyak_v12158_settings WHERE setting_key = 'MERITTO_FRANCHISE_SYNC'`);
    const row = r.rows && r.rows[0];
    if (row) {
      SETTINGS_V12158.updatedBy = cleanStr(row.updated_by);
      SETTINGS_V12158.updatedAt = row.updated_at ? new Date(row.updated_at).toISOString() : '';
      SETTINGS_V12158.source = 'pg';
      applyMerittoSyncV12158(v854, !(row.value_json && row.value_json.enabled === false));
    } else applyMerittoSyncV12158(v854, SETTINGS_V12158.merittoSyncEnabled);
  } catch (e) {
    if (!(e && e.code === '42P01')) console.warn('[v12158] settings load code:', (e && e.code) || 'n/a'); // table appears on first write
    applyMerittoSyncV12158(v854, SETTINGS_V12158.merittoSyncEnabled);
  }
  SETTINGS_V12158.loadedAt = Date.now();
  return SETTINGS_V12158.merittoSyncEnabled;
}

// ---------------------------------------------------------------------------
// 3 + 4. Tickets → Tasks sync and routing
// ---------------------------------------------------------------------------
const TEAM_META_V12158 = {
  FRANCHISE: { label: 'Franchise', role: 'FRANCHISE' },
  PARTNER_SUPPORT: { label: 'Partner Support', role: 'PARTNER_SUPPORT' },
  ACCOUNTS: { label: 'Accounts', role: 'ACCOUNTS' },
  HR: { label: 'HR', role: 'HR' },
  AUDIT: { label: 'Audit', role: 'AUDIT' },
  TECH: { label: 'Tech / Ops', role: 'TECH' },
  ADMIN: { label: 'Ops', role: 'ADMIN' },
  CMD: { label: 'CMD', role: 'CMD' }
};

/** Pure: which team owns this ticket? CMD only for genuine CMD decisions / escalations. */
function classifyTicketTeamV12158(t) {
  const text = `${cleanStr(t && t.title)} ${cleanStr(t && t.description)}`.toLowerCase();
  const url = cleanLow(t && t.pageUrl);
  if (/\b(cmd (approval|decision|sign-?off)|escalat\w*|legal notice|policy exception|salary (hike|increase|revision|decision))\b/.test(text)) return { team: 'CMD', reason: 'Needs a CMD decision' };
  if (/#\/franchise/.test(url) || /\b(franchise|fb2b|meritto|investor|b2b lead|franchise lead)\b/.test(text)) return { team: 'FRANCHISE', reason: 'Franchise CRM / franchise lead' };
  if (/#\/partners?\b/.test(url) || /\b(partner|royalty|view-?as|rbac|welcome kit)\b/.test(text)) return { team: 'PARTNER_SUPPORT', reason: 'Partner branch support' };
  if (/#\/hr\b/.test(url) || /\b(payroll|salary|attendance|leave|onboarding|staff|added by rank|ivr team)\b/.test(text)) return { team: 'HR', reason: 'HR / staff' };
  if (/#\/accounts\b/.test(url) || /(cash|hisab|settle|sattel|expense|\bfees?\b|\bdue\b|receipt|deposit|mismatch|amount|payment|refund|\bbank\b|\butr\b|₹|\b\d+\s?k\b|\brs\.?\s?\d)/.test(text)) return { team: 'ACCOUNTS', reason: 'Money / cash / fees' };
  if (/\b(tutorial|training|video|how to)\b/.test(text)) return { team: 'TECH', reason: 'Training / tutorial request' };
  if (/\b(repeat|duplicate|double entry|dikh rhe)\b/.test(text)) return { team: 'AUDIT', reason: 'Data correction' };
  if (/(not showing|not show|show nahi|show nhi|nahi ho|nhi ho|nahin kar|not working|not open|error|bug|blank|filter|crash|slow)/.test(text)) return { team: 'TECH', reason: 'Portal defect' };
  if (/\b(certificate|certification|audit|correction|complain)\b/.test(text) || /audit/.test(url)) return { team: 'AUDIT', reason: 'Audit / certificates' };
  return { team: 'TECH', reason: 'Portal question' };
}

function teamEmailsV12158(team, deps = {}) {
  const uniq = (a) => Array.from(new Set((a || []).map(cleanLow).filter((x) => x && x.includes('@'))));
  let helpdesk = {}; let named = {}; let roster = [];
  try { helpdesk = deps.helpdesk || require('./samyak_v1219_helpdesk_ticketing_engine'); } catch (_e) { /* ignore */ }
  try { named = (deps.v44 || require('./samyak_v12144_mega_release_engine')).loadNamedEmailsV12144(deps.namedDeps || {}) || {}; } catch (_e) { /* ignore */ }
  try { roster = (deps.v854 || require('./samyak_v854_franchise_meritto_b2b_crm_engine')).ROUND_ROBIN_BDMS_V854 || []; } catch (_e) { /* ignore */ }
  switch (team) {
    case 'FRANCHISE': return uniq(roster.slice(0, 2).map((m) => m.email)); // Dev + Komal (all-leads Franchise admins)
    case 'PARTNER_SUPPORT': return uniq(named.PRIYANKA);
    case 'ACCOUNTS': return uniq(named.SHANKAR);
    case 'HR': return uniq(named.RAKESH);
    case 'AUDIT': return uniq(helpdesk.ADMIN_EMAILS_V1219);
    case 'ADMIN': return uniq(helpdesk.ADMIN_EMAILS_V1219);
    case 'CMD': return uniq([helpdesk.CMD_EMAIL_V1219]);
    default: return uniq(helpdesk.ANKIT_EMAILS_V1219);
  }
}

function routingForTicketV12158(t, deps) {
  const c = classifyTicketTeamV12158(t);
  const emails = teamEmailsV12158(c.team, deps);
  const fallback = teamEmailsV12158('TECH', deps);
  return { team: c.team, reason: c.reason, role: TEAM_META_V12158[c.team].role, assignedToRoles: [TEAM_META_V12158[c.team].role], assignedToEmails: emails.length ? emails : fallback };
}

/** Close every mirrored task of RESOLVED / CLOSED tickets. Idempotent. Returns the closed task ids. */
async function closeZombieTasksV12158(pool, opts = {}) {
  if (!hasPool(pool)) return { closed: [] };
  const only = cleanStr(opts.ticketId);
  const closed = [];
  const note = JSON.stringify([{ at: new Date().toISOString(), by: 'system:v12158-ticket-sync', action: 'AUTO_CLOSED', note: 'Linked ticket is resolved / closed' }]);
  try {
    const a = await pool.query(`UPDATE portal_tasks t
         SET status = 'DONE', completed_at = COALESCE(t.completed_at, NOW()), completed_by = 'system:v12158-ticket-sync',
             audit_log = COALESCE(t.audit_log, '[]'::jsonb) || $1::jsonb, updated_at = NOW()
        FROM samyak_v1219_tickets k
       WHERE t.status NOT IN ('DONE', 'CANCELLED')
         AND k.status IN ('RESOLVED', 'CLOSED')
         AND (t.source_ref = k.ticket_id OR t.task_id = k.linked_task_id)
         AND ($2::text = '' OR k.ticket_id = $2)
       RETURNING t.task_id`, [note, only]);
    for (const x of a.rows || []) closed.push(x.task_id);
  } catch (e) { if (!(e && e.code === '42P01')) console.warn('[v12158] zombie sweep portal_tasks code:', (e && e.code) || 'n/a'); }
  try {
    const b = await pool.query(`UPDATE samyak_v1213_tasks t
         SET status = 'DONE', completed_at = COALESCE(t.completed_at, NOW()), updated_at = NOW()
        FROM samyak_v1219_tickets k
       WHERE COALESCE(t.status, '') NOT IN ('DONE', 'CANCELLED')
         AND k.status IN ('RESOLVED', 'CLOSED')
         AND (t.linked_ticket_id = k.ticket_id OR t.task_id = k.linked_task_id)
         AND ($1::text = '' OR k.ticket_id = $1)
       RETURNING t.task_id`, [only]);
    for (const x of b.rows || []) closed.push(x.task_id);
  } catch (e) { if (!(e && e.code === '42P01')) console.warn('[v12158] zombie sweep v1213 code:', (e && e.code) || 'n/a'); }
  return { closed };
}

/** Re-route an existing ticket's mirrored portal_tasks row to its owning team (no-op when already right). */
async function rerouteTicketTasksV12158(pool, ticketId, role) {
  if (!hasPool(pool) || !ticketId || !role) return 0;
  const r = await pool.query(`UPDATE portal_tasks SET assignee_role = $2, updated_at = NOW(),
        audit_log = COALESCE(audit_log, '[]'::jsonb) || jsonb_build_array(jsonb_build_object('at', NOW(), 'by', 'system:v12158-routing', 'action', 'REROUTED', 'to', $2::text))
      WHERE source_ref = $1 AND status NOT IN ('DONE', 'CANCELLED') AND COALESCE(assignee_role, '') <> $2`, [ticketId, role]).catch(() => ({ rowCount: 0 }));
  return r.rowCount || 0;
}

// ---------------------------------------------------------------------------
// 5. Tasks presentation (plain English)
// ---------------------------------------------------------------------------
function dejargonV12158(text) {
  let s = cleanStr(text);
  if (!s) return '';
  s = s.replace(/Routed by [^.]*?ticket triage \(class [a-z]: [^)]*\)\.?/gi, 'From a help-desk ticket.');
  s = s.replace(/\bSAMYAK_[A-Z0-9_]+\b/g, 'the live-sync setting');
  s = s.replace(/\b[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*_V\d{3,6}[A-Z]?\b/g, '');
  s = s.replace(/\bv\d{1,2}\.\d{1,2}\.\d{1,3}[a-z]?\b/gi, '');
  s = s.replace(/\bdry-?run\b/gi, 'preview').replace(/\boutbox\b/gi, 'sync queue');
  s = s.replace(/\(\s*\)/g, '').replace(/\s{2,}/g, ' ').replace(/\s+([,.;:])/g, '$1').replace(/\bthe the\b/gi, 'the').trim();
  return s.replace(/\s+(to|the|then)$/i, '').trim();
}

const SOURCE_LABELS_V12158 = { TICKET: 'Help-desk ticket', MANUAL: 'Manual', HUB_EXPENSE_V12148: 'Rent & bills', HIRING_V12147: 'Hiring', V12157_RECONSIDER: 'Approval review' };
function departmentOfTaskV12158(t) {
  const role = cleanStr(t.assigneeRole).toUpperCase();
  const src = cleanStr(t.sourceType).toUpperCase();
  if (role === 'ACCOUNTS' || /EXPENSE|HISAB|CASH/.test(src)) return 'Accounts';
  if (role === 'FRANCHISE') return 'Franchise';
  if (role === 'PARTNER_SUPPORT') return 'Partner Support';
  // v12.1.69 (Portal Issues → Hiring R13): Hiring is its own department so the Hiring → Tasks tab can filter on it.
  if (role === 'HIRING' || /HIRING|RECRUIT/.test(src)) return 'Hiring';
  if (role === 'HR' || /PAYROLL/.test(src)) return 'HR';
  if (role === 'AUDIT') return 'Audit';
  return 'Ops';
}
function presentTaskV12158(t, viewer, todayYmd) {
  const pr = cleanStr(t.priority).toUpperCase();
  const due = cleanStr(t.dueDate);
  const overdue = Boolean(due && todayYmd && due < todayYmd && t.status !== 'DONE');
  const bucket = (pr === 'URGENT' || overdue) ? 'P0' : ((pr === 'HIGH' || (due && due === todayYmd)) ? 'P1' : 'P2');
  const dept = departmentOfTaskV12158(t);
  const me = cleanLow(viewer && viewer.email);
  const src = cleanStr(t.sourceType).toUpperCase();
  let why;
  if (t.assigneeEmail && t.assigneeEmail === me) why = 'Assigned to you by name';
  else if (t.assigneeRole) why = `Your team owns this (${dept})`;
  else if (t.createdBy === me) why = 'You created this task';
  else why = 'Visible to you as an admin';
  if (src === 'TICKET' && t.sourceRef) why += ` · from ticket ${t.sourceRef}`;
  let next = { label: '✅ Mark done', action: 'DONE' };
  if (src === 'TICKET' && t.sourceRef) next = { label: '🎫 Open ticket', action: 'OPEN_TICKET', ref: t.sourceRef };
  else if (/EXPENSE/.test(src)) next = { label: '💳 Review payment', action: 'OPEN_ACCOUNTS' };
  else if (/HIRING/.test(src)) next = { label: '🧑‍💼 Open Hiring', action: 'OPEN_HIRING' };
  return {
    displayTitle: dejargonV12158(t.title) || 'Task',
    displayDescription: dejargonV12158(t.description),
    department: dept,
    priorityBucket: bucket,
    priorityLabel: bucket === 'P0' ? 'P0 Urgent' : bucket === 'P1' ? 'P1 Today' : 'P2 Normal',
    sourceLabel: SOURCE_LABELS_V12158[src] || (src ? 'System' : 'Manual'),
    whyAssigned: why,
    nextAction: next
  };
}

// ---------------------------------------------------------------------------
// Viewer
// ---------------------------------------------------------------------------
function classifyViewerV12158(req, deps) {
  const real = cleanLow(req && req.samyakVerifiedEmail);
  if (!real || !real.includes('@')) return null;
  const asEmail = cleanLow(req.headers && req.headers['x-samyak-user']) || real;
  try {
    const v = deps.samyakV700 && deps.samyakV700.classifyViewerAccessV700(asEmail, '', real);
    return v ? Object.assign({}, v, { email: cleanLow(v.email || asEmail), realEmail: real }) : null;
  } catch (_e) { return null; }
}

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
const PARAM_ROUTE_RE_V12158 = /^\/api\/v854\/franchise-leads\/([^/?#]+)\/(360|sync-meritto-live)\/?$/;
const COCKPIT_ROUTE_RE_V12158 = /^\/api\/v12146\/leads\/franchise\/([^/?#]+)\/(touch|precall)\/?$/;
const BODY_ROUTES_V12158 = new Set([
  '/api/v854/franchise-leads/unmask', '/api/v854/franchise-leads/disposition', '/api/v854/franchise-leads/send-proposal',
  '/api/v854/franchise-leads/convert-onboarding', '/api/v854/franchise-leads/reroute-misrouted',
  '/api/v854/franchise-leads/paste-meritto-timeline', '/api/v854/franchise-leads/edit-contact'
]);
const NOT_FOUND_V12158 = (key) => ({ ok: false, code: 'FRANCHISE_LEAD_UNKNOWN_V12158', error: `No franchise lead matches "${cleanStr(key).slice(0, 40)}" (checked FB2B code, Meritto ID and mobile). Search the full list — it may have been archived.` });

/** Mounted BEFORE samyakV854 / samyakV930 / samyakV12146 so their handlers receive the canonical key. */
function mountV12158PreRoutes(app, deps = {}) {
  if (!isEnabledV12158()) return;
  const getPool = deps.getPool || (() => null);
  const v854 = deps.v854;

  app.use(async (req, res, next) => {
    const p = req.path || '';
    if (!p.startsWith('/api/v854/franchise-leads') && !p.startsWith('/api/v12146/leads/franchise/')) return next();
    // Meritto Franchise Sync OFF → Meritto pushes / pulls are answered cleanly (never 500, never a hang).
    if (SETTINGS_V12158.merittoSyncEnabled === false) {
      if (req.method === 'POST' && p === '/api/v854/franchise-leads/webhooks/meritto-b2b') return res.json({ ok: true, ignored: true, reason: 'MERITTO_SYNC_OFF_V12158' });
      if (req.method === 'POST' && p === '/api/v854/franchise-leads/meritto-b2b-sync' && !(req.body && req.body.saveConfigOnly)) {
        return res.json({ ok: false, syncOff: true, code: 'MERITTO_SYNC_OFF_V12158', message: 'Meritto Franchise Sync is OFF (Settings). The portal runs standalone — nothing was pulled.' });
      }
    }
    const pool = getPool();
    if (!hasPool(pool)) return next();
    try {
      let m = p.match(PARAM_ROUTE_RE_V12158) || p.match(COCKPIT_ROUTE_RE_V12158);
      if (m) {
        const seg = m[1];
        const { key, row } = await resolveCanonicalRowV12158(pool, seg);
        if (!row) return res.status(404).json(NOT_FOUND_V12158(key.raw));
        if (v854 && typeof v854.syncLeadFromPgRowV12158 === 'function') v854.syncLeadFromPgRowV12158(row);
        if (row.lead_id !== seg) {
          const q = req.url.indexOf('?');
          const pathPart = q >= 0 ? req.url.slice(0, q) : req.url;
          req.url = pathPart.replace(`/${seg}/`, `/${encodeURIComponent(row.lead_id)}/`) + (q >= 0 ? req.url.slice(q) : '');
        }
        req.samyakCanonicalLeadV12158 = row.lead_id;
        return next();
      }
      if (req.method === 'POST' && BODY_ROUTES_V12158.has(p) && req.body && cleanStr(req.body.leadId)) {
        const { key, row } = await resolveCanonicalRowV12158(pool, req.body.leadId);
        if (!row) return res.status(404).json(NOT_FOUND_V12158(key.raw));
        if (v854 && typeof v854.syncLeadFromPgRowV12158 === 'function') v854.syncLeadFromPgRowV12158(row);
        req.body.leadId = row.lead_id;
        req.samyakCanonicalLeadV12158 = row.lead_id;
        return next();
      }
      if (req.method === 'POST' && p === '/api/v854/franchise-leads/bulk-action' && req.body && Array.isArray(req.body.leadIds) && req.body.leadIds.length) {
        const keys = req.body.leadIds.map(cleanStr).filter(Boolean).slice(0, 500);
        const map = await resolveManyV12158(pool, keys);
        const canon = [];
        for (const k of keys) {
          const row = map.get(normalizeLeadKeyV12158(k).raw);
          if (!row) continue;
          if (v854 && typeof v854.syncLeadFromPgRowV12158 === 'function') v854.syncLeadFromPgRowV12158(row);
          canon.push(row.lead_id);
        }
        req.body.leadIds = Array.from(new Set(canon));
        return next();
      }
    } catch (e) {
      console.warn('[v12158] canonical resolve code:', (e && e.code) || 'n/a', req.method, p.replace(/\/[^/]+\/(360|sync-meritto-live|touch|precall)$/, '/:id/$1'));
    }
    return next();
  });
}

function mountV12158Routes(app, deps = {}) {
  if (!isEnabledV12158()) return;
  const getPool = deps.getPool || (() => null);
  const v854 = deps.v854;
  const v12146 = deps.v12146;
  const v44 = deps.v44;
  const v12157 = deps.v12157;
  const noStore = (res) => res.setHeader('Cache-Control', 'private, no-store');

  async function franchiseScope(req, res, pool) {
    const viewer = classifyViewerV12158(req, deps);
    if (!viewer) { res.status(401).json({ ok: false, code: 'AUTH_REQUIRED_V12158', error: 'Sign in required.' }); return null; }
    const acl = (v854 && v854.resolveFranchiseB2bAclV854(viewer)) || { allowed: false };
    if (!acl.allowed) { res.status(403).json({ ok: false, code: 'NON_FRANCHISE_TEAM_B2B_ISOLATED', error: 'Franchise B2B Leads are restricted to the Franchise Team and CMD.' }); return null; }
    let aliases = [viewer.email];
    try { if (v12146 && v12146.resolveOwnerIdentityV12146) { const id = await v12146.resolveOwnerIdentityV12146(pool, viewer.email, deps); if (id && id.aliases && id.aliases.length) aliases = id.aliases; } } catch (_e) { /* own email only */ }
    return { viewer, acl, aliases: aliases.map(cleanLow) };
  }
  const ownsRow = (S, r) => {
    const oe = cleanLow(r.owner_email); const on = cleanLow(r.owner_name);
    if (!oe && (!on || on === 'unassigned')) return true;
    return S.aliases.includes(oe) || S.aliases.includes(on);
  };

  // Full-DB franchise search (never capped to the loaded UI page).
  app.get('/api/v12158/franchise-leads/search', async (req, res) => {
    noStore(res);
    const pool = getPool();
    if (!hasPool(pool)) return res.status(503).json({ ok: false, error: 'Database unavailable.' });
    const S = await franchiseScope(req, res, pool); if (!S) return;
    const q = cleanStr(req.query.q).slice(0, 80);
    if (q.length < 2) return res.json({ ok: true, version: VER_V12158, q, total: 0, items: [] });
    const k = normalizeLeadKeyV12158(q);
    const qd = digits(q).replace(/^91(?=\d{10}$)/, '').replace(/^0(?=\d{10}$)/, '');
    const mobileOverride = qd.length >= 6;
    const params = [qd.length >= 4 ? `%${qd}%` : null, // v12.1.60: NULL, never a NUL byte (SQLSTATE 22021)
       `%${q.toLowerCase()}%`, k.code || '', k.mid || ''];
    let where = `(mobile_10 LIKE $1 OR COALESCE(alt_mobile,'') LIKE $1 OR LOWER(COALESCE(investor_name,'')) LIKE $2 OR LOWER(COALESCE(email,'')) LIKE $2
      OR LOWER(COALESCE(city,'')) LIKE $2 OR LOWER(COALESCE(state,'')) LIKE $2 OR LOWER(lead_id) LIKE $2 OR LOWER(COALESCE(meritto_lead_id,'')) LIKE $2
      OR ($3 <> '' AND lead_id = $3) OR ($4 <> '' AND LOWER(COALESCE(meritto_lead_id,'')) = $4))`;
    if (!S.acl.canViewAllOwners && !mobileOverride) {
      params.push(S.aliases);
      where += ` AND ((COALESCE(TRIM(owner_email),'') = '' AND LOWER(TRIM(COALESCE(owner_name,''))) IN ('','unassigned')) OR LOWER(TRIM(COALESCE(owner_email,''))) = ANY($5::text[]) OR LOWER(TRIM(COALESCE(owner_name,''))) = ANY($5::text[]))`;
    }
    const limit = Math.min(200, Math.max(1, parseInt(req.query.limit || '50', 10) || 50));
    try {
      const [cnt, rows] = await Promise.all([
        pool.query(`/*q:v12158-search-count*/ SELECT COUNT(*)::int AS n FROM franchise_b2b_leads_v854 WHERE ${where}`, params),
        pool.query(`/*q:v12158-search*/ SELECT * FROM franchise_b2b_leads_v854 WHERE ${where} ORDER BY created_at DESC NULLS LAST, lead_id DESC LIMIT ${limit}`, params)
      ]);
      return res.json({ ok: true, version: VER_V12158, q, mobileOverride, scope: S.acl.canViewAllOwners ? 'ALL' : (mobileOverride ? 'ALL_BY_MOBILE' : 'OWN_AND_UNASSIGNED'),
        total: Number((cnt.rows[0] || {}).n || 0), items: (rows.rows || []).map((r) => projectRecordV12158(r, v854)) });
    } catch (e) {
      console.warn('[v12158] search code:', (e && e.code) || 'n/a');
      return res.status(500).json({ ok: false, error: 'Search failed.' });
    }
  });

  // Canonical record — the SAME row the list shows (↗ New Tab workspace + inline 360° identity).
  app.get('/api/v12158/franchise-leads/:key/record', async (req, res) => {
    noStore(res);
    const pool = getPool();
    if (!hasPool(pool)) return res.status(503).json({ ok: false, error: 'Database unavailable.' });
    const S = await franchiseScope(req, res, pool); if (!S) return;
    try {
      const { key, row } = await resolveCanonicalRowV12158(pool, req.params.key);
      if (!row) return res.status(404).json(NOT_FOUND_V12158(key.raw));
      if (!S.acl.canViewAllOwners && !key.mob10 && !ownsRow(S, row)) return res.status(403).json({ ok: false, code: 'FRANCHISE_OWNER_SCOPE_V12158', error: 'This lead belongs to another franchise BDM. Search by full mobile number to open it.' });
      if (v854 && typeof v854.syncLeadFromPgRowV12158 === 'function') v854.syncLeadFromPgRowV12158(row);
      return res.json({ ok: true, version: VER_V12158, canonicalKey: row.lead_id, resolvedFrom: key.mid ? 'MID' : key.mob10 ? 'MOBILE' : 'LEAD_CODE',
        record: projectRecordV12158(row, v854), timeline: timelineOfV12158(row), canBulkManage: Boolean(S.acl.canBulkManage), viewerEmail: S.viewer.email });
    } catch (e) {
      console.warn('[v12158] record code:', (e && e.code) || 'n/a');
      return res.status(500).json({ ok: false, error: 'Could not load the lead.' });
    }
  });

  // Meritto Franchise Sync toggle (OFF-ready).
  app.get('/api/v12158/franchise/meritto-sync', async (req, res) => {
    noStore(res);
    const pool = getPool();
    const S = await franchiseScope(req, res, pool); if (!S) return;
    if (Date.now() - SETTINGS_V12158.loadedAt > 30000) await loadSettingsV12158(pool, v854);
    return res.json({ ok: true, version: VER_V12158, enabled: SETTINGS_V12158.merittoSyncEnabled, forcedOffByEnv: cleanStr(process.env.SAMYAK_V12158_MERITTO_SYNC) === '0',
      updatedBy: SETTINGS_V12158.updatedBy, updatedAt: SETTINGS_V12158.updatedAt, canToggle: Boolean(S.viewer.isEffectiveCmd || S.acl.canImportMeritto),
      standalone: { intake: ['Website', 'Meta / Facebook webhook', 'Bolna / WhatsApp', 'Manual Add', 'CSV Import'], merittoRequired: false } });
  });
  app.put('/api/v12158/franchise/meritto-sync', async (req, res) => {
    noStore(res);
    const pool = getPool();
    if (!hasPool(pool)) return res.status(503).json({ ok: false, error: 'Database unavailable.' });
    const S = await franchiseScope(req, res, pool); if (!S) return;
    if (!(S.viewer.isEffectiveCmd || S.acl.canImportMeritto)) return res.status(403).json({ ok: false, code: 'MERITTO_TOGGLE_403_V12158', error: 'Only CMD and the Franchise managers can change Meritto sync.' });
    const enabled = req.body && (req.body.enabled === true || req.body.enabled === 'true');
    try {
      await ensureSettingsTableV12158(pool);
      await pool.query(`INSERT INTO samyak_v12158_settings (setting_key, value_json, updated_by, updated_at) VALUES ('MERITTO_FRANCHISE_SYNC', $1::jsonb, $2, NOW())
        ON CONFLICT (setting_key) DO UPDATE SET value_json = EXCLUDED.value_json, updated_by = EXCLUDED.updated_by, updated_at = NOW()`, [JSON.stringify({ enabled }), S.viewer.realEmail || S.viewer.email]);
      await loadSettingsV12158(pool, v854);
      return res.json({ ok: true, enabled: SETTINGS_V12158.merittoSyncEnabled, message: SETTINGS_V12158.merittoSyncEnabled ? 'Meritto Franchise Sync is ON.' : 'Meritto Franchise Sync is OFF — the portal runs standalone.' });
    } catch (e) {
      console.warn('[v12158] toggle code:', (e && e.code) || 'n/a');
      return res.status(500).json({ ok: false, error: 'Could not save the setting.' });
    }
  });

  // Approvals history — decided items only (Pending stays pending-only).
  app.get('/api/v12158/approvals/history', async (req, res) => {
    noStore(res);
    const pool = getPool();
    if (!hasPool(pool)) return res.status(503).json({ ok: false, error: 'Database unavailable.' });
    const viewer = v44 && v44.resolveViewerV12144 ? v44.resolveViewerV12144(req, deps) : null;
    if (!viewer) return res.status(401).json({ ok: false, error: 'Sign in required.' });
    const queues = v12157 && v12157.scopeForViewerV12157 ? (v12157.scopeForViewerV12157(viewer).queues || []) : v44.visibleQueuesV12144(viewer);
    if (!queues.length) return res.status(403).json({ ok: false, code: 'APPROVALS_FORBIDDEN_V12158', error: 'You do not own an approval queue.' });
    try {
      const r = await pool.query(`/*q:v12158-approvals-history*/ SELECT issue_id, created_at, department, status, branch, enrolment_id, amount_rs, raised_by_email, payload_json
          FROM mumbai_dept_issues_v770 WHERE status <> 'PENDING_DEPT_APPROVAL' ORDER BY created_at DESC LIMIT 500`);
      const items = [];
      for (const x of r.rows || []) {
        const queue = v44.queueKeyForDeptV12144(x.department);
        if (!queues.includes(queue)) continue;
        const p = x.payload_json || {};
        const st = cleanStr(x.status).toUpperCase();
        const decision = /REJECT/.test(st) ? 'REJECTED' : (/APPROV/.test(st) ? 'APPROVED' : 'OTHER');
        let it = { id: x.issue_id, title: cleanStr(p.title) || cleanStr(p.constraintCode) || 'Approval', branch: cleanStr(x.branch || p.branch), queue, department: cleanStr(x.department),
          amountRs: Number(x.amount_rs || 0), status: st, decision,
          decidedBy: cleanStr(p.v12157DecidedBy || p.approvedBy || p.decidedBy || p.actedBy || p.v12144DecidedBy),
          decidedAt: cleanStr(p.v12157DecidedAt || p.approvedAtIst || p.decidedAtIst || p.actedAtIst),
          reason: cleanStr(p.v12157Reason || p.rejectReason || p.reason).slice(0, 300), submittedAt: x.created_at };
        try {
          const probe = Object.assign({}, it, { constraintCode: cleanStr(p.constraintCode || p.code), formType: cleanStr(p.formType), detail: cleanStr(p.detail), ownership: cleanStr(p.ownership) });
          if (v12157 && v12157.itemVisibleV12157 && !v12157.itemVisibleV12157(probe, viewer)) continue; // salary / Partner isolation
        } catch (_e) { /* visibility helper unavailable → keep queue scoping only */ }
        if (v12157 && v12157.redactForViewerV12157) it = v12157.redactForViewerV12157(it, viewer);
        items.push(it);
        if (items.length >= 300) break;
      }
      return res.json({ ok: true, version: VER_V12158, counts: { APPROVED: items.filter((i) => i.decision === 'APPROVED').length, REJECTED: items.filter((i) => i.decision === 'REJECTED').length }, items });
    } catch (e) {
      console.warn('[v12158] approvals history code:', (e && e.code) || 'n/a');
      return res.status(500).json({ ok: false, error: 'History unavailable.' });
    }
  });

  // Version probe (signed-out safe; no data).
  app.get('/api/v12158/status', (_req, res) => { noStore(res); res.json({ ok: true, version: VER_V12158, gate: 177, merittoSyncEnabled: SETTINGS_V12158.merittoSyncEnabled }); });
}

let workersStartedV12158 = false;
function startV12158BackgroundWorkers(deps = {}) {
  if (workersStartedV12158 || !isEnabledV12158()) return;
  workersStartedV12158 = true;
  const getPool = deps.getPool || (() => null);
  const tick = async () => {
    const pool = getPool();
    if (!hasPool(pool)) return;
    await loadSettingsV12158(pool, deps.v854).catch(() => {});
    try {
      if (deps.v854 && deps.v854.registerStaffEmailsV12158 && !tick.staffLoaded) {
        const r = await pool.query(`SELECT LOWER(TRIM(email)) AS e FROM staff_users WHERE COALESCE(TRIM(email),'') <> ''`).catch(() => ({ rows: [] }));
        deps.v854.registerStaffEmailsV12158((r.rows || []).map((x) => x.e));
        tick.staffLoaded = true;
      }
    } catch (_e) { /* ignore */ }
  };
  // Writes → active-revision leader only (ACTIVE_REVISION_SEQ lease); previews / v1057-fallback never sweep.
  const sweep = async () => {
    const pool = getPool(); if (!hasPool(pool)) return;
    let leader = false;
    try { leader = typeof deps.isLeader === 'function' ? Boolean(await deps.isLeader()) : false; } catch (_e) { leader = false; }
    if (leader) await closeZombieTasksV12158(pool).catch(() => {});
  };
  setTimeout(() => { tick(); sweep(); }, 8000).unref();
  setInterval(tick, 60 * 1000).unref();
  setInterval(sweep, 15 * 60 * 1000).unref();
}

module.exports = {
  VER_V12158,
  normalizeLeadKeyV12158,
  resolveCanonicalRowV12158,
  resolveManyV12158,
  projectRecordV12158,
  timelineOfV12158,
  SETTINGS_V12158,
  applyMerittoSyncV12158,
  loadSettingsV12158,
  classifyTicketTeamV12158,
  routingForTicketV12158,
  teamEmailsV12158,
  closeZombieTasksV12158,
  rerouteTicketTasksV12158,
  dejargonV12158,
  presentTaskV12158,
  TEAM_META_V12158,
  mountV12158PreRoutes,
  mountV12158Routes,
  startV12158BackgroundWorkers
};
