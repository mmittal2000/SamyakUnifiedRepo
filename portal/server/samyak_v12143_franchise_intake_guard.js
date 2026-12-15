'use strict';
/**
 * v12.1.43 P0 hardening — Franchise intake guard, activity sort & Accounts name resolver.
 *
 *  P0-1  Franchise leads lost: new leads got RAM ids `FB2B-${++nextSeq}` (nextSeq = 10005 + seed rows = 20683)
 *        that collide with the dense FB2B-20000..26858 PK range bulk-loaded on 12-Dec → INSERT failed on
 *        `franchise_b2b_leads_v854_pkey` and `persistLeadToPgV854` swallowed it (`catch (_e) {}`).
 *        Fix: safe next-id from PG MAX, one retry on PK collision, dead-letter table + intake-health signal.
 *  P0-2  Franchise CRM default sort = GREATEST(last_activity_at, updated_at, created_at) DESC.
 *  P0-3  Accounts / Verification / Settlement rows never render "Portal Entry": resolve real student name
 *        from `admissions` (by enrolment id) / payload JSON; dates as DD-MMM-YYYY.
 *
 * Pure helpers are exported for the offline Gate 156 suite (no network, no DB).
 * Never logs raw mobiles / names: mobiles are masked to the last 4 digits.
 */

const DEADLETTER_TABLE_V12143 = 'samyak_franchise_intake_deadletter_v12143';
const INTAKE_SILENCE_HOURS_V12143 = 24;
const FRANCHISE_ACTIVITY_ORDER_SQL_V12143 =
  "GREATEST(COALESCE(last_activity_at, '1970-01-01'::timestamptz), COALESCE(updated_at, '1970-01-01'::timestamptz), COALESCE(created_at, '1970-01-01'::timestamptz)) DESC, lead_id DESC";
const PORTAL_ENTRY_RE_V12143 = /^\s*portal\s*entry\s*$/i;
const MON_V12143 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const cleanStr = (v) => (v == null ? '' : String(v)).trim();
const maskMob = (v) => {
  const d = cleanStr(v).replace(/\D/g, '');
  return d ? `••••••${d.slice(-4)}` : '';
};

// ───────────────────────── P0-1: ids, dead-letter, health ─────────────────────────

/** Highest numeric suffix among `FB2B-<n>` ids (ignores META-B2B-*, FB2B-IVR-*, previews). */
function maxFranchiseSeqFromIdsV12143(ids) {
  let mx = 0;
  for (const id of ids || []) {
    const m = /^FB2B-(\d+)$/i.exec(cleanStr(id));
    if (m) mx = Math.max(mx, Number(m[1]));
  }
  return mx;
}

/** Next sequence that can never collide with any id already known (RAM or PG). */
function safeNextSeqV12143(currentSeq, knownIds) {
  return Math.max(Number(currentSeq) || 0, maxFranchiseSeqFromIdsV12143(knownIds));
}

function isLeadIdPkCollisionV12143(err) {
  if (!err) return false;
  const code = cleanStr(err.code);
  const cons = cleanStr(err.constraint);
  const msg = cleanStr(err.message);
  return code === '23505' && (/_pkey$/i.test(cons) || /lead_id/i.test(cons) || /_pkey/i.test(msg));
}

const DEADLETTER_RING_V12143 = [];
const INTAKE_OK_V12143 = { FB: null, WA: null, MERITTO: null, DIRECT: null };
const INTAKE_ERR_V12143 = { FB: null, WA: null, MERITTO: null, DIRECT: null };

function channelOfPathV12143(path, source) {
  const s = `${cleanStr(path)} ${cleanStr(source)}`.toLowerCase();
  if (/meritto/.test(s)) return 'MERITTO';
  if (/direct-ad-intake|direct franchise ad/.test(s)) return 'DIRECT';
  if (/meta_lead_ads_sheet|meta ads|lead ads|facebook|\bfb\b/.test(s)) return 'FB';
  if (/10777|whatsapp|\bwa\b/.test(s)) return 'WA';
  return 'DIRECT';
}

/** Payload copy safe to store: masks phone-like fields, drops tokens, caps size. */
function redactIntakePayloadV12143(payload) {
  let out;
  try {
    out = JSON.parse(JSON.stringify(payload == null ? {} : payload, (k, v) => {
      if (/token|secret|password|authorization|api[_-]?key/i.test(k)) return '[redacted]';
      if (/^(phone|mobile|mobile10|mobile_10|phone_number|from|wa_id|alt_mobile)$/i.test(k) && v != null && typeof v !== 'object') return maskMob(v);
      return v;
    }));
  } catch (_e) {
    out = { unserializable: true };
  }
  const s = JSON.stringify(out);
  return s.length > 8000 ? { truncated: true, head: s.slice(0, 8000) } : out;
}

async function ensureIntakeDeadLetterTableV12143(pool) {
  if (!pool || typeof pool.query !== 'function') return false;
  if (ensureIntakeDeadLetterTableV12143._done) return true;
  try {
    await pool.query(`CREATE TABLE IF NOT EXISTS ${DEADLETTER_TABLE_V12143} (
      id BIGSERIAL PRIMARY KEY,
      channel VARCHAR(16) NOT NULL,
      path VARCHAR(160) NOT NULL,
      stage VARCHAR(60) NOT NULL,
      error TEXT,
      mobile_tail VARCHAR(16),
      payload_json JSONB DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      resolved_at TIMESTAMPTZ
    )`);
    await pool.query(`CREATE INDEX IF NOT EXISTS idx_v12143_intake_dl_created ON ${DEADLETTER_TABLE_V12143} (created_at DESC)`);
    ensureIntakeDeadLetterTableV12143._done = true;
    return true;
  } catch (e) {
    console.error('[V12143_INTAKE_DEADLETTER_TABLE_ERR]', e && e.message);
    return false;
  }
}

/**
 * Never-throw dead-letter: RAM ring (always) + console.error (structured, masked) + PG row (best-effort).
 * Returns the entry so callers/tests can inspect it.
 */
async function recordIntakeDeadLetterV12143(pool, { path, source, stage, error, mobile, payload } = {}) {
  const entry = {
    channel: channelOfPathV12143(path, source),
    path: cleanStr(path).slice(0, 160) || 'unknown',
    stage: cleanStr(stage).slice(0, 60) || 'UNKNOWN',
    error: cleanStr(error && error.message ? error.message : error).slice(0, 1000) || 'unknown error',
    mobileTail: maskMob(mobile),
    payload: redactIntakePayloadV12143(payload),
    at: new Date().toISOString()
  };
  DEADLETTER_RING_V12143.unshift(entry);
  if (DEADLETTER_RING_V12143.length > 200) DEADLETTER_RING_V12143.length = 200;
  INTAKE_ERR_V12143[entry.channel] = entry.at;
  console.error('[V12143_FRANCHISE_INTAKE_DEADLETTER]', JSON.stringify({ channel: entry.channel, path: entry.path, stage: entry.stage, error: entry.error, mobileTail: entry.mobileTail }));
  if (pool && typeof pool.query === 'function') {
    try {
      await ensureIntakeDeadLetterTableV12143(pool);
      await pool.query(
        `INSERT INTO ${DEADLETTER_TABLE_V12143} (channel, path, stage, error, mobile_tail, payload_json) VALUES ($1,$2,$3,$4,$5,$6::jsonb)`,
        [entry.channel, entry.path, entry.stage, entry.error, entry.mobileTail, JSON.stringify(entry.payload)]
      );
    } catch (e2) {
      console.error('[V12143_INTAKE_DEADLETTER_PG_ERR]', e2 && e2.message);
    }
  }
  return entry;
}

function recordIntakeSuccessV12143(channelOrPath, source) {
  const ch = INTAKE_OK_V12143[channelOrPath] !== undefined ? channelOrPath : channelOfPathV12143(channelOrPath, source);
  INTAKE_OK_V12143[ch] = new Date().toISOString();
  return ch;
}

/**
 * Pure health evaluation.
 *  lastOk: { FB: iso|null, WA: iso|null, ... }   (latest successful intake per channel)
 *  errors24h: { FB: n, WA: n, ... }               (dead-letters in the last 24h)
 * Flags: FB / WA silent > 24h (or never), any dead-letter in 24h.
 */
function evaluateIntakeHealthV12143({ lastOk = {}, errors24h = {}, nowMs = Date.now(), silenceHours = INTAKE_SILENCE_HOURS_V12143, watched = ['FB', 'WA'] } = {}) {
  const alerts = [];
  const channels = {};
  const limitMs = silenceHours * 3600 * 1000;
  for (const ch of Array.from(new Set([...watched, ...Object.keys(errors24h || {})]))) {
    const ts = lastOk[ch] ? Date.parse(lastOk[ch]) : NaN;
    const silentMs = Number.isFinite(ts) ? Math.max(0, nowMs - ts) : Infinity;
    const errN = Number(errors24h[ch] || 0);
    const silent = watched.includes(ch) && silentMs > limitMs;
    channels[ch] = {
      lastOkAt: Number.isFinite(ts) ? new Date(ts).toISOString() : null,
      silentHours: Number.isFinite(silentMs) ? Math.round(silentMs / 36e5 * 10) / 10 : null,
      errors24h: errN,
      status: errN > 0 ? 'ERRORS' : (silent ? 'SILENT' : 'OK')
    };
    if (silent) alerts.push({ channel: ch, code: 'INTAKE_SILENT_24H', message: `${ch} Franchise intake has had 0 leads for more than ${silenceHours}h.` });
    if (errN > 0) alerts.push({ channel: ch, code: 'INTAKE_ERRORS_24H', message: `${ch} Franchise intake dead-lettered ${errN} payload(s) in the last 24h.` });
  }
  return { ok: alerts.length === 0, status: alerts.length ? 'ALERT' : 'OK', alerts, channels, silenceHours };
}

/** Live health: PG truth (latest FB / WA lead + dead-letters 24h) merged with RAM counters. */
async function computeIntakeHealthV12143(pool, nowMs = Date.now()) {
  const lastOk = Object.assign({}, INTAKE_OK_V12143);
  const errors24h = { FB: 0, WA: 0, MERITTO: 0, DIRECT: 0 };
  for (const e of DEADLETTER_RING_V12143) {
    if (nowMs - Date.parse(e.at) <= 24 * 36e5) errors24h[e.channel] = (errors24h[e.channel] || 0) + 1;
  }
  const newer = (a, b) => (!a ? b : (!b ? a : (Date.parse(a) >= Date.parse(b) ? a : b)));
  if (pool && typeof pool.query === 'function') {
    try {
      const r = await pool.query(
        `SELECT
           MAX(created_at) FILTER (WHERE source ~* '(meta|facebook|fb ads|instagram)') AS fb_last,
           MAX(COALESCE(last_activity_at, created_at)) FILTER (WHERE source ~* '(whatsapp|10777)') AS wa_last
         FROM franchise_b2b_leads_v854`
      );
      const row = (r.rows && r.rows[0]) || {};
      if (row.fb_last) lastOk.FB = newer(lastOk.FB, new Date(row.fb_last).toISOString());
      if (row.wa_last) lastOk.WA = newer(lastOk.WA, new Date(row.wa_last).toISOString());
    } catch (_e) {}
    try {
      const r2 = await pool.query(`SELECT MAX(created_at) AS t FROM samyak_v10777_chat_messages WHERE direction = 'INBOUND'`);
      const t = r2.rows && r2.rows[0] && r2.rows[0].t;
      if (t) lastOk.WA = newer(lastOk.WA, new Date(t).toISOString());
    } catch (_e) {}
    try {
      await ensureIntakeDeadLetterTableV12143(pool);
      const r3 = await pool.query(
        `SELECT channel, COUNT(*)::int AS n FROM ${DEADLETTER_TABLE_V12143}
          WHERE created_at >= NOW() - INTERVAL '24 hours' AND resolved_at IS NULL GROUP BY 1`
      );
      for (const x of r3.rows || []) errors24h[x.channel] = Math.max(errors24h[x.channel] || 0, Number(x.n || 0));
    } catch (_e) {}
  }
  const h = evaluateIntakeHealthV12143({ lastOk, errors24h, nowMs });
  h.recentDeadLetters = DEADLETTER_RING_V12143.slice(0, 10).map(e => ({ channel: e.channel, path: e.path, stage: e.stage, error: e.error, mobileTail: e.mobileTail, at: e.at }));
  return h;
}

// ───────────────────────── P0-2: last_activity_at sort ─────────────────────────

const toMs = (v) => {
  if (!v) return 0;
  if (v instanceof Date) return v.getTime();
  const s = cleanStr(v).replace(/\s*IST$/i, '+05:30').replace(/^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}(:\d{2})?)/, '$1T$2');
  const t = Date.parse(s);
  return Number.isFinite(t) ? t : 0;
};

/** JS mirror of FRANCHISE_ACTIVITY_ORDER_SQL_V12143 for the RAM path & the client. */
function franchiseActivityKeyV12143(lead) {
  const l = lead || {};
  return Math.max(
    toMs(l.lastActivityAt || l.last_activity_at),
    toMs(l.updatedAt || l.updated_at || l.updatedAtIst),
    toMs(l.createdAt || l.created_at)
  );
}

function sortByFranchiseActivityV12143(leads) {
  return (leads || []).slice().sort((a, b) => {
    const d = franchiseActivityKeyV12143(b) - franchiseActivityKeyV12143(a);
    if (d !== 0) return d;
    return cleanStr(b.leadId || b.lead_id).localeCompare(cleanStr(a.leadId || a.lead_id));
  });
}

/** Stamp an in-memory lead after any write action (PG gets NOW() in the same statement). */
function touchLeadActivityV12143(lead, now = new Date()) {
  if (!lead) return lead;
  const iso = (now instanceof Date ? now : new Date(now)).toISOString();
  lead.lastActivityAt = iso;
  lead.updatedAt = iso;
  return lead;
}

const ensureActivityColumnState = { promise: null };
/** Idempotent: adds last_activity_at + expression index (safe to call from any route, cached). */
function ensureFranchiseActivityColumnV12143(pool) {
  if (!pool || typeof pool.query !== 'function') return Promise.resolve(false);
  if (ensureActivityColumnState.promise) return ensureActivityColumnState.promise;
  ensureActivityColumnState.promise = (async () => {
    try {
      await pool.query(`ALTER TABLE IF EXISTS franchise_b2b_leads_v854 ADD COLUMN IF NOT EXISTS last_activity_at TIMESTAMPTZ`);
      await pool.query(`ALTER TABLE IF EXISTS franchise_b2b_leads_v854 ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW()`);
      await pool.query(
        `CREATE INDEX IF NOT EXISTS idx_v12143_fran_activity_desc ON franchise_b2b_leads_v854
           ((GREATEST(COALESCE(last_activity_at, '1970-01-01'::timestamptz), COALESCE(updated_at, '1970-01-01'::timestamptz), COALESCE(created_at, '1970-01-01'::timestamptz))) DESC, lead_id DESC)`
      );
      return true;
    } catch (e) {
      console.error('[V12143_FRAN_ACTIVITY_COLUMN_ERR]', e && e.message);
      ensureActivityColumnState.promise = null;
      return false;
    }
  })();
  return ensureActivityColumnState.promise;
}

/** Atomic PG bump for a write action that does not go through persistLeadToPgV854. */
async function bumpFranchiseLeadActivityPgV12143(pool, { leadId, mobile10 } = {}) {
  if (!pool || typeof pool.query !== 'function') return 0;
  const id = cleanStr(leadId);
  const mob = cleanStr(mobile10).replace(/\D/g, '').slice(-10);
  if (!id && mob.length !== 10) return 0;
  try {
    await ensureFranchiseActivityColumnV12143(pool);
    // RAM seed ids can differ from the PG lead_id for the same mobile -> match on either.
    const r = await pool.query(
      `UPDATE franchise_b2b_leads_v854 SET last_activity_at = NOW(), updated_at = NOW()
        WHERE lead_id = $1 OR mobile_10 = $2`,
      [id || '__none__', mob.length === 10 ? mob : '__none__']
    );
    return Number(r && r.rowCount) || 0;
  } catch (e) {
    console.error('[V12143_FRAN_ACTIVITY_BUMP_ERR]', e && e.message);
    return 0;
  }
}

// ───────────────────────── P0-3: Accounts name + dates ─────────────────────────

function isPortalEntryPlaceholderV12143(v) {
  const s = cleanStr(v);
  if (!s) return true;
  const head = s.split('·')[0].trim();
  return PORTAL_ENTRY_RE_V12143.test(head);
}

/** DD-MMM-YYYY (e.g. 15-Dec-2026). Accepts ISO, YYYY-MM-DD, DD/MM/YYYY, DD-MM-YYYY, Date. */
function fmtDdMmmYyyyV12143(v) {
  if (!v) return '';
  if (v instanceof Date && !isNaN(v)) {
    const ist = new Date(v.getTime() + 19800000);
    return `${String(ist.getUTCDate()).padStart(2, '0')}-${MON_V12143[ist.getUTCMonth()]}-${ist.getUTCFullYear()}`;
  }
  const s = cleanStr(v);
  if (/^\d{2}-[A-Za-z]{3}-\d{4}$/.test(s)) return s;
  let m = /^(\d{4})-(\d{2})-(\d{2})(?:$|[T\s])/.exec(s);
  if (m && /T\d{2}:\d{2}/.test(s) && /(Z|[+-]\d{2}:?\d{2})$/.test(s)) {
    const d = new Date(s);
    if (!isNaN(d)) return fmtDdMmmYyyyV12143(d);
  }
  if (m) return `${m[3]}-${MON_V12143[Number(m[2]) - 1] || m[2]}-${m[1]}`;
  m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(s);
  if (m) return `${m[1].padStart(2, '0')}-${MON_V12143[Number(m[2]) - 1] || m[2]}-${m[3]}`;
  return s;
}

/**
 * Real student name for a submitted-form row. Order: admissions (by enrolment id) → payload name →
 * title head → never "Portal Entry" (falls back to "Student <enrolment id>").
 */
function resolveFormStudentNameV12143(form, admission) {
  const f = form || {};
  const p = (f.payload && typeof f.payload === 'object') ? f.payload : ((f.payload_json && typeof f.payload_json === 'object') ? f.payload_json : {});
  const eid = cleanStr(f.enrolmentId || f.enrolment_id || p.enrolmentId);
  const cands = [
    admission && (admission.student_name || admission.studentName || admission.n),
    p.studentName, p.student_name, p.fullName, p.name,
    f.studentName, f.student_name,
    cleanStr(f.studentOrTitle || f.student_or_title).split('·')[0]
  ];
  for (const c of cands) {
    const s = cleanStr(c);
    if (s && !isPortalEntryPlaceholderV12143(s)) return s;
  }
  return eid ? `Student ${eid}` : 'Student (ID pending)';
}

function resolveFormCourseV12143(form, admission) {
  const f = form || {};
  const p = (f.payload && typeof f.payload === 'object') ? f.payload : ((f.payload_json && typeof f.payload_json === 'object') ? f.payload_json : {});
  const parts = cleanStr(f.studentOrTitle || f.student_or_title).split('·').map(x => x.trim());
  return cleanStr((admission && (admission.course_name || admission.courseName || admission.c)) || p.course || p.courseName || parts[1] || '');
}

/** "Student Name · Enrolment ID · Course" (missing parts skipped; never "Portal Entry"). */
function formAccountsLabelV12143(form, admission) {
  const f = form || {};
  const isStudentForm = /NEW|ADMISSION|DUE|FEE/i.test(cleanStr(f.formType || f.form_type)) || cleanStr(f.enrolmentId || f.enrolment_id);
  const title = cleanStr(f.studentOrTitle || f.student_or_title);
  if (!isStudentForm && title && !isPortalEntryPlaceholderV12143(title)) return title;
  if (!isStudentForm) {
    const p = (f.payload && typeof f.payload === 'object') ? f.payload : {};
    return cleanStr(p.expenseHead || p.category || p.purpose || f.formTypeLabel || 'Center Expense');
  }
  const name = resolveFormStudentNameV12143(f, admission);
  const eid = cleanStr(f.enrolmentId || f.enrolment_id);
  const crs = resolveFormCourseV12143(f, admission);
  return [name, name.endsWith(eid) ? '' : eid, crs].filter(Boolean).join(' · ');
}

/**
 * Heal RAM forms whose title / payload name is the "Portal Entry" placeholder using one batched
 * `admissions` lookup. Returns number healed. Never throws.
 */
async function healPortalEntryFormsFromAdmissionsV12143(pool, forms) {
  const list = Array.from(forms || []).filter(f => f && (isPortalEntryPlaceholderV12143(f.studentOrTitle) || isPortalEntryPlaceholderV12143(f.payload && f.payload.studentName)) && cleanStr(f.enrolmentId));
  if (!list.length) return 0;
  let byEid = new Map();
  if (pool && typeof pool.query === 'function') {
    try {
      const eids = Array.from(new Set(list.map(f => cleanStr(f.enrolmentId).toUpperCase())));
      const r = await pool.query(
        `SELECT UPPER(enrollment_id) AS eid, student_name, course_name FROM admissions WHERE UPPER(enrollment_id) = ANY($1::text[])`,
        [eids]
      );
      byEid = new Map((r.rows || []).map(x => [x.eid, x]));
    } catch (_e) {}
  }
  let healed = 0;
  for (const f of list) {
    const adm = byEid.get(cleanStr(f.enrolmentId).toUpperCase()) || null;
    const name = resolveFormStudentNameV12143(f, adm);
    if (/^Student /.test(name) && !adm) continue;
    const crs = resolveFormCourseV12143(f, adm);
    f.studentOrTitle = crs ? `${name} · ${crs}` : name;
    f.payload = Object.assign({}, f.payload || {}, { studentName: name });
    healed++;
  }
  return healed;
}

module.exports = {
  DEADLETTER_TABLE_V12143,
  INTAKE_SILENCE_HOURS_V12143,
  FRANCHISE_ACTIVITY_ORDER_SQL_V12143,
  DEADLETTER_RING_V12143,
  maxFranchiseSeqFromIdsV12143,
  safeNextSeqV12143,
  isLeadIdPkCollisionV12143,
  channelOfPathV12143,
  redactIntakePayloadV12143,
  ensureIntakeDeadLetterTableV12143,
  recordIntakeDeadLetterV12143,
  recordIntakeSuccessV12143,
  evaluateIntakeHealthV12143,
  computeIntakeHealthV12143,
  franchiseActivityKeyV12143,
  sortByFranchiseActivityV12143,
  touchLeadActivityV12143,
  ensureFranchiseActivityColumnV12143,
  bumpFranchiseLeadActivityPgV12143,
  isPortalEntryPlaceholderV12143,
  fmtDdMmmYyyyV12143,
  resolveFormStudentNameV12143,
  resolveFormCourseV12143,
  formAccountsLabelV12143,
  healPortalEntryFormsFromAdmissionsV12143
};
