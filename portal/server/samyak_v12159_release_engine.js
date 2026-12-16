'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.59 (Gate 178)
 *
 *  1. Bolna 4-desk per-agent domain isolation for /api/v12138/bolna/webhook/inbound-lookup (GET + POST).
 *     The agent_id picks ONE domain; every other domain is never queried. Missing / unknown agent → UNKNOWN.
 *       Desk 1 franchise        (Priya)  → franchise_b2b_leads_v854 only.
 *       Desk 2 student_lead     (Riya)   → mumbai_leados_leads_v530, canonical 33 Brand-Owned hubs only.
 *       Desk 3 student_alumni   (Meera)  → admissions (enrolled / alumni), 33 Brand-Owned hubs only.
 *       Desk 4 student_support  (Ananya) → admissions → legacy_students_archive → student leads + open tickets,
 *                                           every branch. NEVER franchise leads.
 *  2. legacy_students_archive (isolated; never joined into students / revenue / dues / attendance / reports):
 *       GET  /api/v12159/legacy-students/search?q=   CMD, Meghna Agarwal, Monika Sain ONLY (403 for everyone else)
 *       POST /api/v12159/legacy-students/import      CMD only; ?dry=1 previews. One-time Dashboard Sheet consolidation
 *                                                     (skips rows already in live admissions — the IMPORTRANGE copies).
 *       Boot one-shot import when SAMYAK_V12159_LEGACY_IMPORT=1 and the archive is empty (advisory-locked).
 *  3. GET /api/v12159/status  → { version, gate, legacyArchive: <viewer may use it> }.
 * ============================================================================
 */

const VER_V12159 = 'v12.1.59';
const GATE_V12159 = 178;
const CMD_EMAIL_V12159 = ['mmittal', '2000', '@', 'gmail.com'].join('');
const DASHBOARD_SHEET_ID_V12159 = '1M8xpCaGDN90vSF2NTfbQuTaYkcMlE5mMgOYZSCbADnI';
const LEGACY_LOCK_KEY_V12159 = 912159;

function cleanStr(v) { return v == null ? '' : String(v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function compact(v) { return cleanLow(v).replace(/[^a-z0-9]/g, ''); }
function mobile10V12159(v) {
  let d = cleanStr(v).replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  d = d.slice(-10);
  return /^[6-9]\d{9}$/.test(d) ? d : '';
}
function num(v) { const n = Number(String(v == null ? '' : v).replace(/[₹,\s]/g, '')); return Number.isFinite(n) ? n : null; }

// ---------------------------------------------------------------------------
// 1. Bolna 4-desk isolation
// ---------------------------------------------------------------------------
const DESK_AGENT_FALLBACK_V12159 = Object.freeze({
  'e0e8596b-45ea-4456-910c-a44252534161': 'franchise',
  '584e8aea-c204-40d0-8eec-6b74ae85d030': 'student_lead',
  '135916e5-251c-4f6c-9a93-ef21958e6574': 'student_alumni',
  '6562f182-4d19-40b6-8627-9576376bd22b': 'student_support'
});
const DESK_KEYS_V12159 = Object.freeze(['franchise', 'student_lead', 'student_alumni', 'student_support']);
const UNKNOWN_CTX_V12159 = Object.freeze({ caller_type: 'UNKNOWN' });

/** The exact keys each desk may ever receive. Anything else is dropped before the response leaves. */
const DESK_FIELDS_V12159 = Object.freeze({
  franchise: ['caller_type', 'lead_name', 'lead_city', 'stage', 'owner', 'notes'],
  student_lead: ['caller_type', 'student_name', 'course_interest', 'branch_name', 'city'],
  student_alumni: ['caller_type', 'student_name', 'enrolment_id', 'course_name', 'branch_name', 'fee_status', 'certificate_status'],
  student_support: ['caller_type', 'student_name', 'enrolment_id', 'course_name', 'branch_name', 'branch_category', 'fee_status', 'certificate_status', 'open_ticket_summary']
});

/** agent_id → desk key. Configured desk rows first (Settings → Bolna desks), then the hard-coded 4 agents. */
function deskForAgentV12159(agentId, configuredDesks) {
  const a = cleanLow(agentId);
  if (!a) return '';
  for (const d of (Array.isArray(configuredDesks) ? configuredDesks : [])) {
    if (d && DESK_KEYS_V12159.includes(d.desk) && cleanLow(d.agentId) === a) return d.desk;
  }
  return DESK_AGENT_FALLBACK_V12159[a] || '';
}

/** Reads agent_id + caller number from Bolna's query string / JSON body (contact_number is Bolna's primary param). */
function inboundParamsV12159(req) {
  const q = (req && req.query) || {}; const b = (req && req.body) || {};
  const agentId = cleanStr(q.agent_id || b.agent_id || (b.agent && b.agent.id) || (b.context_details && b.context_details.agent_id) || q.agentId || b.agentId || '');
  const raw = q.contact_number || b.contact_number || q.phone || b.phone || q.from || b.from || q.user_number || b.user_number || q.from_number || b.from_number || q.caller || '';
  const mobile = mobile10V12159(raw);
  // v12.1.62 (Gate 181): Ananya's mid-call lookup_student may send a Student ID / enrolment id in contact_number
  // (or student_id / enrolment_id) instead of a mobile — accept either.
  const idRaw = cleanStr(q.student_id || b.student_id || q.enrolment_id || b.enrolment_id || q.enrollment_id || b.enrollment_id || (mobile ? '' : raw));
  return { agentId, mobile, studentId: mobile && !cleanStr(q.student_id || b.student_id || q.enrolment_id || b.enrolment_id || q.enrollment_id || b.enrollment_id) ? '' : studentIdV12162(idRaw) };
}

/** v12.1.62: a plausible Student ID / enrolment id (letters, digits, - and /; at least 3 digits; not a phone number). */
function studentIdV12162(v) {
  const s = cleanStr(v).replace(/\s+/g, '').toUpperCase();
  if (!/^[A-Z0-9][A-Z0-9\-\/]{3,29}$/.test(s)) return '';
  const d = s.replace(/\D/g, '');
  if (d.length < 3) return '';
  if (/^(\+?91)?[6-9]\d{9}$/.test(s.replace(/-/g, ''))) return '';
  return s;
}

function feeStatusV12159(balance) {
  const n = num(balance);
  if (n == null) return '';
  if (n <= 0) return 'Fully paid';
  return `Balance due Rs ${Math.round(n).toLocaleString('en-IN')}`;
}
function branchCategoryV12159(branch, sets) {
  const k = compact(branch);
  if (!k) return 'UNKNOWN';
  const s = sets || {};
  if (s.boHubs && s.boHubs.has(k)) return 'BRAND_OWNED';
  if (s.closed && s.closed.has(k)) return 'CLOSED_BRANCH';
  if (s.partners && s.partners.has(k)) return 'PARTNER_BRANCH';
  return 'UNKNOWN';
}
function branchNameV12159(code, sets) { return (sets && sets.names && sets.names.get(compact(code))) || cleanStr(code); }
function cityOfV12159(branch) { const p = cleanStr(branch).split(/\s+-\s+|_/).map(cleanStr).filter(Boolean); return p.length >= 2 ? p[1] : ''; }

/** Keep only the desk's whitelisted keys; every value a plain string (Bolna flat variables). */
function shapeForDeskV12159(desk, obj) {
  const keys = DESK_FIELDS_V12159[desk];
  if (!keys) return Object.assign({}, UNKNOWN_CTX_V12159);
  const out = {};
  for (const k of keys) out[k] = cleanStr(obj && obj[k]).slice(0, 600);
  if (!out.caller_type) out.caller_type = 'UNKNOWN';
  return out;
}

/** Pure: rows already fetched for ONE desk → that desk's context. Rows from other domains are ignored by construction. */
function buildDeskContextV12159(desk, rows, sets) {
  const r = rows || {};
  if (desk === 'franchise') {
    const f = r.fran;
    if (!f) return shapeForDeskV12159(desk, UNKNOWN_CTX_V12159);
    return shapeForDeskV12159(desk, { caller_type: 'FRANCHISE_LEAD', lead_name: f.investor_name, lead_city: f.city, stage: f.stage, owner: f.owner_name, notes: f.notes_summary });
  }
  if (desk === 'student_lead') {
    const l = (r.leads || []).find((x) => branchCategoryV12159(x.branch_canon, sets) === 'BRAND_OWNED');
    if (!l) return shapeForDeskV12159(desk, UNKNOWN_CTX_V12159);
    const bn = branchNameV12159(l.branch_canon, sets);
    return shapeForDeskV12159(desk, { caller_type: 'STUDENT_LEAD', student_name: l.student_name, course_interest: l.primary_course, branch_name: bn, city: cleanStr(l.city_or_pin) || cityOfV12159(bn) });
  }
  if (desk === 'student_alumni') {
    const a = (r.adms || []).find((x) => branchCategoryV12159(x.branch_code, sets) === 'BRAND_OWNED');
    if (!a) return shapeForDeskV12159(desk, UNKNOWN_CTX_V12159);
    return shapeForDeskV12159(desk, { caller_type: 'ENROLLED_STUDENT', student_name: a.student_name, enrolment_id: a.enrollment_id, course_name: a.course_name,
      branch_name: branchNameV12159(a.branch_code, sets), fee_status: feeStatusV12159(a.balance_rs != null ? a.balance_rs : a.balance_due),
      certificate_status: cleanStr(a.cert_stage) || (a.cert_hold ? 'ON_HOLD' : 'NOT_APPLIED') });
  }
  if (desk === 'student_support') {
    const t = Array.isArray(r.tickets) ? r.tickets : [];
    const ticketSummary = t.length ? t.slice(0, 3).map((x) => `${cleanStr(x.ticket_id)} (${cleanStr(x.status)}): ${cleanStr(x.title).slice(0, 80)}`).join('; ') : 'None';
    const a = (r.adms || [])[0];
    if (a) {
      return shapeForDeskV12159(desk, { caller_type: 'ENROLLED_STUDENT', student_name: a.student_name, enrolment_id: a.enrollment_id, course_name: a.course_name,
        branch_name: branchNameV12159(a.branch_code, sets), branch_category: branchCategoryV12159(a.branch_code, sets),
        fee_status: feeStatusV12159(a.balance_rs != null ? a.balance_rs : a.balance_due), certificate_status: cleanStr(a.cert_stage) || (a.cert_hold ? 'ON_HOLD' : 'NOT_APPLIED'),
        open_ticket_summary: ticketSummary });
    }
    const g = r.legacy;
    if (g) {
      return shapeForDeskV12159(desk, { caller_type: 'LEGACY_STUDENT', student_name: g.student_name, enrolment_id: g.enrolment_id, course_name: g.course_name,
        branch_name: g.branch, branch_category: branchCategoryV12159(g.branch, sets), fee_status: feeStatusV12159(g.balance), certificate_status: '',
        open_ticket_summary: ticketSummary });
    }
    const l = (r.leads || [])[0];
    if (l) {
      return shapeForDeskV12159(desk, { caller_type: 'STUDENT_LEAD', student_name: l.student_name, enrolment_id: '', course_name: l.primary_course,
        branch_name: branchNameV12159(l.branch_canon, sets), branch_category: branchCategoryV12159(l.branch_canon, sets), fee_status: '', certificate_status: '',
        open_ticket_summary: ticketSummary });
    }
    return shapeForDeskV12159(desk, { caller_type: 'UNKNOWN', branch_category: 'UNKNOWN', open_ticket_summary: ticketSummary });
  }
  return Object.assign({}, UNKNOWN_CTX_V12159);
}

const SQL_V12159 = Object.freeze({
  fran: `/*q:v12159-in-fran*/ SELECT investor_name, city, stage, owner_name, notes_summary FROM franchise_b2b_leads_v854
          WHERE mobile_10 = $1 OR alt_mobile = $1 ORDER BY (mobile_10 = $1) DESC, updated_at DESC LIMIT 1`,
  leads: `/*q:v12159-in-lead*/ SELECT student_name, branch_canon, city_or_pin, primary_course FROM mumbai_leados_leads_v530
           WHERE mobile_10 = $1 OR alt_mobile_10 = $1 ORDER BY COALESCE(is_brand_owned, false) DESC, updated_at DESC NULLS LAST LIMIT 5`,
  adms: `/*q:v12159-in-adm*/ SELECT a.enrollment_id, a.student_name, a.course_name, a.branch_code, a.balance_due, p.balance_rs, p.cert_hold,
            (SELECT c.queue_stage FROM mumbai_certificates_v34 c WHERE c.enrollment_id = a.enrollment_id ORDER BY c.submit_ms DESC NULLS LAST LIMIT 1) AS cert_stage
          FROM admissions a LEFT JOIN samyak_v12148_student_pulse p ON p.enrollment_id = a.enrollment_id
         WHERE a.mobile_last4 = $2 AND right(regexp_replace(COALESCE(a.mobile_raw, ''), '\\D', '', 'g'), 10) = $1 AND COALESCE(a.status, '') <> 'CANCELLED'
         ORDER BY a.created_at DESC NULLS LAST LIMIT 5`,
  legacy: `/*q:v12159-in-legacy*/ SELECT student_name, enrolment_id, course_name, branch, balance FROM legacy_students_archive
            WHERE mobile_10 = $1 OR alt_mobile_10 = $1 ORDER BY archive_id DESC LIMIT 1`,
  tickets: `/*q:v12159-in-tkt*/ SELECT ticket_id, title, status FROM samyak_v1219_tickets WHERE status IN ('OPEN', 'IN_PROGRESS', 'REOPENED')
             AND right(regexp_replace(COALESCE(reporter_phone, ''), '\\D', '', 'g'), 10) = $1 ORDER BY created_at DESC LIMIT 3`
,
  // v12.1.62 (Gate 181): Student ID / enrolment id lookups — Desk 4 (student_support) ONLY, never franchise tables.
  admsById: `/*q:v12162-in-adm-id*/ SELECT a.enrollment_id, a.student_name, a.course_name, a.branch_code, a.balance_due, p.balance_rs, p.cert_hold,
            right(regexp_replace(COALESCE(a.mobile_raw, ''), '\\D', '', 'g'), 10) AS mobile_10,
            (SELECT c.queue_stage FROM mumbai_certificates_v34 c WHERE c.enrollment_id = a.enrollment_id ORDER BY c.submit_ms DESC NULLS LAST LIMIT 1) AS cert_stage
          FROM admissions a LEFT JOIN samyak_v12148_student_pulse p ON p.enrollment_id = a.enrollment_id
         WHERE (a.enrollment_id = $1 OR a.enrollment_id = LOWER($1)) AND COALESCE(a.status, '') <> 'CANCELLED'
         ORDER BY a.created_at DESC NULLS LAST LIMIT 1`,
  legacyById: `/*q:v12162-in-legacy-id*/ SELECT student_name, enrolment_id, course_name, branch, balance, mobile_10 FROM legacy_students_archive
            WHERE UPPER(enrolment_id) = $1 ORDER BY archive_id DESC LIMIT 1`
});
/** Which queries each desk is allowed to run. Franchise SQL is reachable ONLY from Desk 1. */
const DESK_QUERIES_V12159 = Object.freeze({
  franchise: ['fran'],
  student_lead: ['leads'],
  student_alumni: ['adms'],
  student_support: ['adms', 'legacy', 'leads', 'tickets']
});

function safeJsonArrayV12159(v) { try { const a = JSON.parse(v); return Array.isArray(a) ? a : []; } catch (_) { return []; } }
/** One-round-trip variant of a desk's allowed queries (inner tags stripped so only the combo tag identifies it). */
function comboSqlV12159(keys) {
  const sub = keys.map((k) => `(SELECT COALESCE(json_agg(x), '[]'::json) FROM (${SQL_V12159[k].replace(/\/\*q:[^*]*\*\/\s*/, '')}) x) AS ${k}`);
  return `/*q:v12159-in-combo*/ SELECT ${sub.join(',\n ')}`;
}
async function lookupDeskIsolatedV12159(pool, desk, mobile10, sets, opts) {
  const allowed = DESK_QUERIES_V12159[desk];
  if (!allowed) return Object.assign({}, UNKNOWN_CTX_V12159);
  const studentId = desk === 'student_support' ? studentIdV12162(opts && opts.studentId) : '';
  if (pool && studentId && !/^\d{10}$/.test(cleanStr(mobile10))) return lookupSupportByStudentIdV12162(pool, studentId, sets);
  if (!pool || !/^\d{10}$/.test(cleanStr(mobile10))) return buildDeskContextV12159(desk, {}, sets);
  const params = { fran: [mobile10], leads: [mobile10], adms: [mobile10, mobile10.slice(-4)], legacy: [mobile10], tickets: [mobile10] };
  const got = {};
  // Multi-query desks (Ananya): one statement = one pooled connection + one round-trip (4 parallel queries cost ~190 ms
  // of connection acquisition on a quiet instance vs < 2 ms of SQL). Falls back to the per-query path on any miss.
  if (allowed.length > 1) {
    const combo = await pool.query(comboSqlV12159(allowed), [mobile10, mobile10.slice(-4)]).then((x) => (x && x.rows && x.rows[0]) || null).catch(() => null);
    if (combo && allowed.every((k) => Object.prototype.hasOwnProperty.call(combo, k))) {
      allowed.forEach((k) => { const v = combo[k]; got[k] = Array.isArray(v) ? v : (typeof v === 'string' ? safeJsonArrayV12159(v) : []); });
    }
  }
  if (!Object.keys(got).length) {
    const many = (k) => pool.query(SQL_V12159[k], params[k]).then((x) => (x && x.rows) || []).catch(() => []);
    const res = await Promise.all(allowed.map(many));
    allowed.forEach((k, i) => { got[k] = res[i]; });
  }
  return buildDeskContextV12159(desk, { fran: (got.fran || [])[0] || null, leads: got.leads || [], adms: got.adms || [], legacy: (got.legacy || [])[0] || null, tickets: got.tickets || [] }, sets);
}

/**
 * v12.1.62 (Gate 181): Ananya (student_support) lookup by Student ID / enrolment id (case-insensitive). Reads admissions,
 * then legacy_students_archive; open tickets are matched through the student's own mobile. No franchise table is touched.
 */
async function lookupSupportByStudentIdV12162(pool, studentId, sets) {
  const one = (k) => pool.query(SQL_V12159[k], [studentId]).then((x) => ((x && x.rows) || [])[0] || null).catch(() => null);
  const adm = await one('admsById');
  const legacy = adm ? null : await one('legacyById');
  const mob = mobile10V12159((adm && adm.mobile_10) || (legacy && legacy.mobile_10) || '');
  const tickets = mob ? await pool.query(SQL_V12159.tickets, [mob]).then((x) => (x && x.rows) || []).catch(() => []) : [];
  return buildDeskContextV12159('student_support', { adms: adm ? [adm] : [], legacy, leads: [], tickets }, sets);
}

// ---------------------------------------------------------------------------
// 2. legacy_students_archive
// ---------------------------------------------------------------------------
const LEGACY_DDL_V12159 = [
  `CREATE TABLE IF NOT EXISTS legacy_students_archive (
     archive_id BIGSERIAL PRIMARY KEY,
     source_sheet TEXT NOT NULL DEFAULT 'DASHBOARD',
     source_tab TEXT NOT NULL DEFAULT '',
     source_row INTEGER,
     enrolment_id TEXT NOT NULL DEFAULT '',
     student_name TEXT NOT NULL DEFAULT '',
     mobile_10 TEXT NOT NULL DEFAULT '',
     alt_mobile_10 TEXT NOT NULL DEFAULT '',
     branch TEXT NOT NULL DEFAULT '',
     course_name TEXT NOT NULL DEFAULT '',
     admission_date TEXT NOT NULL DEFAULT '',
     total_fee NUMERIC,
     fee_paid NUMERIC,
     balance NUMERIC,
     status TEXT NOT NULL DEFAULT '',
     extra_json JSONB NOT NULL DEFAULT '{}'::jsonb,
     dedup_key TEXT NOT NULL,
     import_batch TEXT NOT NULL DEFAULT '',
     imported_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
     CONSTRAINT legacy_students_archive_dedup_uk UNIQUE (dedup_key))`,
  `CREATE INDEX IF NOT EXISTS legacy_students_archive_mobile_idx ON legacy_students_archive (mobile_10)`,
  `CREATE INDEX IF NOT EXISTS legacy_students_archive_alt_mobile_idx ON legacy_students_archive (alt_mobile_10) WHERE alt_mobile_10 <> ''`,
  `CREATE INDEX IF NOT EXISTS legacy_students_archive_enrol_idx ON legacy_students_archive (UPPER(enrolment_id) text_pattern_ops)`,
  `CREATE INDEX IF NOT EXISTS legacy_students_archive_branch_idx ON legacy_students_archive (branch)`,
  `CREATE INDEX IF NOT EXISTS legacy_students_archive_name_btree_idx ON legacy_students_archive (LOWER(student_name) text_pattern_ops)`,
  `CREATE INDEX IF NOT EXISTS legacy_students_archive_name_trgm_idx ON legacy_students_archive USING gin (LOWER(student_name) gin_trgm_ops)`,
  `COMMENT ON TABLE legacy_students_archive IS 'v12.1.59 read-only historical student archive (Dashboard Sheet). Isolated: never joined into students, revenue, dues, attendance or reports.'`
];

async function ensureLegacyTableV12159(pool) {
  if (ensureLegacyTableV12159.done) return;
  for (const s of LEGACY_DDL_V12159) await pool.query(s);
  ensureLegacyTableV12159.done = true;
}

/** CMD, Meghna Agarwal and Monika Sain only. Real (cookie) AND effective (View-As) identity must both qualify. */
function legacyAllowedEmailsV12159() {
  const set = new Set([CMD_EMAIL_V12159]);
  try { const n = require('./samyak_v12144_mega_release_engine').loadNamedEmailsV12144({}); for (const e of ((n && n.MEGHNA) || [])) set.add(cleanLow(e)); } catch (_e) { /* fail-closed */ }
  try { const m = require('./samyak_v12143_admin_pending_onboarding_certs_engine').MONIKA_EMAIL_V12143; if (m) set.add(cleanLow(m)); } catch (_e) { /* fail-closed */ }
  return set;
}
function legacyAccessV12159(req) {
  const real = cleanLow(req && req.samyakVerifiedEmail);
  if (!real || !real.includes('@')) return { ok: false, status: 401 };
  const eff = cleanLow(req.headers && req.headers['x-samyak-user']) || real;
  const allow = legacyAllowedEmailsV12159();
  if (!allow.has(real) || !allow.has(eff)) return { ok: false, status: 403 };
  return { ok: true, email: eff, isCmd: eff === CMD_EMAIL_V12159 };
}

/** Classify a search string: 10-digit mobile, enrolment id, or 3+ char name. */
function classifyLegacyQueryV12159(q) {
  const s = cleanStr(q).slice(0, 80);
  const m = mobile10V12159(s);
  if (m && s.replace(/\D/g, '').length >= 10) return { kind: 'MOBILE', value: m };
  if (/\d/.test(s) && /^[A-Za-z0-9][A-Za-z0-9\-\/ ]{3,}$/.test(s) && s.replace(/\D/g, '').length >= 3) return { kind: 'ENROLMENT', value: s.toUpperCase().replace(/\s+/g, '') };
  if (s.replace(/[^A-Za-z]/g, '').length >= 3) return { kind: 'NAME', value: s.toLowerCase() };
  return { kind: 'NONE', value: '' };
}

async function searchLegacyV12159(pool, q, limit) {
  const c = classifyLegacyQueryV12159(q);
  if (c.kind === 'NONE') return { kind: c.kind, items: [] };
  const lim = Math.max(1, Math.min(50, Number(limit) || 20));
  const cols = `archive_id, enrolment_id, student_name, mobile_10, branch, course_name, admission_date, total_fee, fee_paid, balance, status, source_tab, source_row`;
  let r;
  if (c.kind === 'MOBILE') r = await pool.query(`/*q:v12159-legacy-mob*/ SELECT ${cols} FROM legacy_students_archive WHERE mobile_10 = $1 OR alt_mobile_10 = $1 ORDER BY archive_id DESC LIMIT ${lim}`, [c.value]);
  else if (c.kind === 'ENROLMENT') r = await pool.query(`/*q:v12159-legacy-enrol*/ SELECT ${cols} FROM legacy_students_archive WHERE UPPER(enrolment_id) LIKE $1 ORDER BY enrolment_id LIMIT ${lim}`, [`${c.value.replace(/[%_]/g, '')}%`]);
  else r = await pool.query(`/*q:v12159-legacy-name*/ SELECT ${cols} FROM legacy_students_archive WHERE LOWER(student_name) LIKE $1 ORDER BY (LOWER(student_name) LIKE $2) DESC, student_name LIMIT ${lim}`, [`%${c.value.replace(/[%_]/g, '')}%`, `${c.value.replace(/[%_]/g, '')}%`]);
  const items = (r.rows || []).map((x) => ({
    archiveId: String(x.archive_id), enrolmentId: x.enrolment_id, studentName: x.student_name,
    mobileMasked: x.mobile_10 ? `••••••${x.mobile_10.slice(-4)}` : '', mobile10: x.mobile_10,
    branch: x.branch, courseName: x.course_name, admissionDate: x.admission_date,
    totalFee: x.total_fee == null ? null : Number(x.total_fee), feePaid: x.fee_paid == null ? null : Number(x.fee_paid), balance: x.balance == null ? null : Number(x.balance),
    status: x.status, sourceTab: x.source_tab, sourceRow: x.source_row
  }));
  return { kind: c.kind, items };
}

// ---- Dashboard Sheet consolidation (pure helpers + runner) ----
const HDR_V12159 = Object.freeze({
  enrol: /(enrol+ment|enrol+|enroll|regist|reg\.?|form|roll|student\s*id|admission\s*(no|id))\s*(id|no|number|#)?|^id$/i,
  name: /(student|candidate|full)\s*name|^name$|^student$/i,
  mobile: /mob|phone|contact|whats/i,
  branch: /branch|centre|center|location/i,
  course: /course/i,
  date: /(adm(ission)?|join(ing)?|enrol+ment)\s*date|^date$|timestamp|date of adm/i,
  total: /total\s*fee|course\s*fee|net\s*fee|fee\s*amount|^fees?$|package/i,
  paid: /paid|received|deposit/i,
  balance: /balance|due|pending|remaining/i,
  status: /status/i
});
const LEGACY_TAB_RE_V12159 = /samyak|distance|english|rs-?cit|admission|student/i;

/** Find the header row (within the first 12 rows) with the most recognised columns; needs name + (mobile or enrolment). */
function mapLegacyHeaderV12159(values) {
  let best = null;
  for (let i = 0; i < Math.min(12, (values || []).length); i += 1) {
    const row = (values[i] || []).map(cleanStr);
    const map = {};
    for (const [k, re] of Object.entries(HDR_V12159)) {
      let idx = -1;
      for (let j = 0; j < row.length; j += 1) {
        if (!row[j] || Object.values(map).includes(j)) continue;
        if (k === 'mobile' && /alt|parent|father|guardian|2/i.test(row[j]) && idx >= 0) continue;
        if (k === 'paid' && /balance|due/i.test(row[j])) continue;
        if (re.test(row[j])) { idx = j; break; }
      }
      map[k] = idx;
    }
    const altIdx = row.findIndex((h, j) => j !== map.mobile && /mob|phone|contact|whats/i.test(h) && /alt|parent|father|guardian|2/i.test(h));
    map.altMobile = altIdx;
    const score = Object.values(map).filter((x) => x >= 0).length;
    if (map.name >= 0 && (map.mobile >= 0 || map.enrol >= 0) && (!best || score > best.score)) best = { headerRow: i, map, score, headers: row };
  }
  return best;
}

/** Live admissions → lookup sets used to skip IMPORTRANGE copies of rows the portal already owns. */
function buildLiveIndexV12159(admRows) {
  const ids = new Set(); const mobName = new Set();
  for (const a of admRows || []) {
    const id = cleanStr(a.enrollment_id).toUpperCase().replace(/\s+/g, '');
    if (id) ids.add(id);
    const m = mobile10V12159(a.mobile_raw);
    const n = compact(a.student_name).slice(0, 6);
    if (m && n) mobName.add(`${m}|${n}`);
  }
  return { ids, mobName };
}

function legacyRowFromSheetV12159(tab, rowNo, r, h) {
  const g = (k) => (h.map[k] >= 0 ? cleanStr(r[h.map[k]]) : '');
  const name = g('name').replace(/\s+/g, ' ').slice(0, 160);
  const mob = mobile10V12159(g('mobile'));
  const enrol = g('enrol').toUpperCase().replace(/\s+/g, '').slice(0, 48);
  if (!name || (!mob && !enrol)) return null;
  const extra = {};
  (h.headers || []).forEach((hd, j) => { if (hd && !Object.values(h.map).includes(j) && cleanStr(r[j])) extra[hd.slice(0, 60)] = cleanStr(r[j]).slice(0, 300); });
  let date = g('date');
  if (/^\d{5}(\.\d+)?$/.test(date)) { const d = new Date(Math.round((Number(date) - 25569) * 86400000)); if (!Number.isNaN(d.getTime())) date = d.toISOString().slice(0, 10); }
  return {
    source_tab: tab.slice(0, 80), source_row: rowNo, enrolment_id: enrol, student_name: name, mobile_10: mob,
    alt_mobile_10: mobile10V12159(h.map.altMobile >= 0 ? r[h.map.altMobile] : ''),
    branch: g('branch').slice(0, 120), course_name: g('course').slice(0, 160), admission_date: date.slice(0, 40),
    total_fee: num(g('total')), fee_paid: num(g('paid')), balance: num(g('balance')), status: g('status').slice(0, 60),
    extra_json: extra,
    dedup_key: [compact(tab), enrol || '-', mob || '-', compact(name)].join('|').slice(0, 300)
  };
}

/** Pure: sheet tab values → { rows to insert, skippedLive (IMPORTRANGE copies), skippedDup, skippedBlank }. */
function planLegacyImportV12159(tabs, live) {
  const out = { rows: [], skippedLive: 0, skippedDup: 0, skippedBlank: 0, tabs: [] };
  const seen = new Set();
  for (const t of tabs || []) {
    const h = mapLegacyHeaderV12159(t.values || []);
    if (!h) { out.tabs.push({ tab: t.tab, mapped: false }); continue; }
    let n = 0;
    for (let i = h.headerRow + 1; i < t.values.length; i += 1) {
      const row = legacyRowFromSheetV12159(t.tab, i + 1, t.values[i] || [], h);
      if (!row) { out.skippedBlank += 1; continue; }
      const nameKey = compact(row.student_name).slice(0, 6);
      if ((row.enrolment_id && live.ids.has(row.enrolment_id)) || (row.mobile_10 && live.mobName.has(`${row.mobile_10}|${nameKey}`))) { out.skippedLive += 1; continue; }
      if (seen.has(row.dedup_key)) { out.skippedDup += 1; continue; }
      seen.add(row.dedup_key); out.rows.push(row); n += 1;
    }
    out.tabs.push({ tab: t.tab, mapped: true, headerRow: h.headerRow + 1, columns: Object.fromEntries(Object.entries(h.map).filter(([, v]) => v >= 0).map(([k, v]) => [k, h.headers[v]])), rows: n });
  }
  return out;
}

async function sheetsGetV12159(token, path) {
  const r = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${DASHBOARD_SHEET_ID_V12159}${path}`, { headers: { Authorization: `Bearer ${token}` } });
  let body = null; try { body = await r.json(); } catch (_e) { body = null; }
  return { ok: r.ok, status: r.status, body };
}

async function runLegacyImportV12159(pool, { dry = true, batch = '' } = {}) {
  const started = Date.now();
  const h = require('./samyak_v12138_direct_google_mail_helper');
  const tok = await h.getGoogleSaTokenDirectV12138();
  if (!tok || !tok.ok) return { ok: false, error: 'No service-account token (runs on Cloud Run only).' };
  const meta = await sheetsGetV12159(tok.token, '?fields=sheets.properties(title,gridProperties)');
  if (!meta.ok) return { ok: false, status: meta.status, needsShare: meta.status === 403, error: `Dashboard Sheet not readable (HTTP ${meta.status}).` };
  const titles = ((meta.body && meta.body.sheets) || []).map((s) => s.properties && s.properties.title).filter(Boolean);
  const wanted = titles.filter((t) => LEGACY_TAB_RE_V12159.test(t));
  const tabs = [];
  for (const t of wanted) {
    const v = await sheetsGetV12159(tok.token, `/values/${encodeURIComponent(`'${t.replace(/'/g, "''")}'!A1:AZ`)}?valueRenderOption=UNFORMATTED_VALUE&majorDimension=ROWS`);
    if (v.ok) tabs.push({ tab: t, values: (v.body && v.body.values) || [] });
  }
  const adm = await pool.query(`SELECT enrollment_id, student_name, mobile_raw FROM admissions`);
  const plan = planLegacyImportV12159(tabs, buildLiveIndexV12159(adm.rows || []));
  let inserted = 0;
  if (!dry && plan.rows.length) {
    await ensureLegacyTableV12159(pool);
    const b = batch || `V12159-${new Date().toISOString().slice(0, 16)}`;
    for (let i = 0; i < plan.rows.length; i += 500) {
      const chunk = plan.rows.slice(i, i + 500);
      const vals = []; const params = [];
      chunk.forEach((x, k) => {
        const o = k * 16;
        vals.push(`(${Array.from({ length: 16 }, (_, z) => (z === 14 ? `$${o + z + 1}::jsonb` : `$${o + z + 1}`)).join(',')})`);
        params.push('DASHBOARD', x.source_tab, x.source_row, x.enrolment_id, x.student_name, x.mobile_10, x.alt_mobile_10, x.branch, x.course_name, x.admission_date,
          x.total_fee, x.fee_paid, x.balance, x.status, JSON.stringify(x.extra_json), x.dedup_key);
      });
      const r = await pool.query(`INSERT INTO legacy_students_archive (source_sheet, source_tab, source_row, enrolment_id, student_name, mobile_10, alt_mobile_10, branch, course_name,
          admission_date, total_fee, fee_paid, balance, status, extra_json, dedup_key) VALUES ${vals.join(',')}
          ON CONFLICT (dedup_key) DO NOTHING`, params);
      inserted += r.rowCount || 0;
    }
    await pool.query(`UPDATE legacy_students_archive SET import_batch = $1 WHERE import_batch = ''`, [b]);
  }
  return { ok: true, dry, sheetTabs: titles.length, tabsRead: plan.tabs, candidates: plan.rows.length, inserted, skippedImportrangeLive: plan.skippedLive,
    skippedDuplicateInSheet: plan.skippedDup, skippedBlank: plan.skippedBlank, ms: Date.now() - started };
}

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
function mountV12159Routes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : (() => null);
  const noStore = (res) => res.setHeader('Cache-Control', 'private, no-store');

  app.get('/api/v12159/status', (req, res) => {
    noStore(res);
    const a = legacyAccessV12159(req);
    res.json({ ok: true, version: VER_V12159, gate: GATE_V12159, legacyArchive: Boolean(a.ok) });
  });

  app.get('/api/v12159/legacy-students/search', async (req, res) => {
    noStore(res);
    const a = legacyAccessV12159(req);
    if (!a.ok) return res.status(a.status).json({ ok: false, code: a.status === 401 ? 'AUTH_REQUIRED_V12159' : 'LEGACY_ARCHIVE_403_V12159', error: a.status === 401 ? 'Sign in required.' : 'Legacy archive is limited to CMD, Meghna and Monika.' });
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'Database unavailable.' });
    const t0 = Date.now();
    try {
      const out = await searchLegacyV12159(pool, req.query && req.query.q, req.query && req.query.limit);
      return res.json({ ok: true, version: VER_V12159, readOnly: true, kind: out.kind, items: out.items, queryMs: Date.now() - t0 });
    } catch (e) {
      if (e && e.code === '42P01') return res.json({ ok: true, version: VER_V12159, readOnly: true, kind: 'NONE', items: [], notProvisioned: true, queryMs: Date.now() - t0 });
      console.warn('[v12159] legacy search code:', (e && e.code) || 'n/a');
      return res.status(500).json({ ok: false, error: 'Legacy search failed.' });
    }
  });

  app.post('/api/v12159/legacy-students/import', async (req, res) => {
    noStore(res);
    const a = legacyAccessV12159(req);
    if (!a.ok || !a.isCmd) return res.status(a.status === 401 ? 401 : 403).json({ ok: false, error: 'CMD only.' });
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'Database unavailable.' });
    const dry = !(req.query && String(req.query.dry) === '0') && !(req.body && req.body.dry === false);
    try { return res.json(await runLegacyImportV12159(pool, { dry })); } catch (e) {
      console.warn('[v12159] legacy import code:', (e && e.code) || 'n/a', e && e.message && e.message.slice(0, 120));
      return res.status(500).json({ ok: false, error: 'Import failed.' });
    }
  });
}

/** One-shot boot import (env-gated, advisory-locked, only while the archive is empty). */
function startV12159BootJobs(deps = {}) {
  if (cleanStr(process.env.SAMYAK_V12159_LEGACY_IMPORT) !== '1') return;
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : (() => null);
  setTimeout(async () => {
    const pool = getPool();
    if (!pool) return;
    let client = null;
    try {
      client = await pool.connect();
      const lk = await client.query('SELECT pg_try_advisory_lock($1) AS ok', [LEGACY_LOCK_KEY_V12159]);
      if (!(lk.rows[0] && lk.rows[0].ok)) return;
      await ensureLegacyTableV12159(pool);
      const c = await pool.query('SELECT COUNT(*)::int AS n FROM legacy_students_archive');
      if (c.rows[0].n > 0) { console.log('[v12159] legacy archive already populated:', c.rows[0].n); return; }
      const r = await runLegacyImportV12159(pool, { dry: false });
      console.log('[v12159] legacy import', JSON.stringify(r).slice(0, 1500));
    } catch (e) {
      console.warn('[v12159] legacy boot import code:', (e && e.code) || 'n/a', e && e.message && e.message.slice(0, 160));
    } finally {
      if (client) { try { await client.query('SELECT pg_advisory_unlock($1)', [LEGACY_LOCK_KEY_V12159]); } catch (_e) { /* ignore */ } client.release(); }
    }
  }, 25000).unref?.();
}

module.exports = {
  VER_V12159,
  GATE_V12159,
  DESK_AGENT_FALLBACK_V12159,
  DESK_FIELDS_V12159,
  DESK_QUERIES_V12159,
  UNKNOWN_CTX_V12159,
  SQL_V12159,
  LEGACY_DDL_V12159,
  mobile10V12159,
  deskForAgentV12159,
  inboundParamsV12159,
  shapeForDeskV12159,
  buildDeskContextV12159,
  lookupDeskIsolatedV12159,
  lookupSupportByStudentIdV12162,
  studentIdV12162,
  comboSqlV12159,
  branchCategoryV12159,
  legacyAllowedEmailsV12159,
  legacyAccessV12159,
  classifyLegacyQueryV12159,
  searchLegacyV12159,
  mapLegacyHeaderV12159,
  buildLiveIndexV12159,
  legacyRowFromSheetV12159,
  planLegacyImportV12159,
  runLegacyImportV12159,
  ensureLegacyTableV12159,
  mountV12159Routes,
  startV12159BootJobs
};
