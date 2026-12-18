'use strict';
/**
 * SAMYAK ONE PORTAL — v12.1.37 ZERO-HOLD FORM LOCK ENGINE
 *  1. Canonical Courses SSOT resolver (399 official courses + 178 GAS v23 display names + aliases)
 *  2. Hard submit-time locks (HTTP 400 BEFORE saving):
 *       - DUE / Certificate / student-linked forms: live PG Student ID <-> Name lock
 *       - NEW_ADMISSION: course must resolve against the canonical Courses SSOT
 *       - Any uploaded proof/scan < 8 KB (blank / corrupt) is rejected
 *  3. Zero-hold auto-resolve for outbox edge cases (deterministic unique PG match only)
 *  4. Last-resort email escalation (CMD + Meghna + Monika + Shankar + submitter) — never hidden
 * No per-instance caches beyond immutable seed indexes (built once from files baked in the image).
 */

const truthLockV12136 = require('./samyak_v12136_global_truth_lock_engine');

const VERSION_V12137_ZH = 'v12.1.37-ZERO-HOLD-FORM-LOCK';
const MIN_UPLOAD_BYTES_V12137 = 8192;
const ESCALATION_RECIPIENTS_V12137 = Object.freeze([
  'mmittal2000@gmail.com',
  'meghna@samyakinfotech.com',
  'monikasain223@gmail.com',
  'slsharma365@gmail.com'
]);
const UPLOAD_FIELDS_V12137 = Object.freeze([
  'paymentScreenshotDataUrl', 'billOrSlipDataUrl', 'receiptScanDataUrl', 'proofDataUrl',
  'screenshotDataUrl', 'admissionFormScanDataUrl', 'completionProofDataUrl', 'photoDataUrl',
  'cashSettleSlipDataUrl', 'receiptPhotoDataUrl', 'colouredReceiptDataUrl', 'ssDataUrl'
]);
const STUDENT_LINKED_FORMS_V12137 = new Set([
  'DUE_RECEIPT', 'CERTIFICATE_CCF', 'CERTIFICATE_REQ', 'BRAND_GOVT_EXAM', 'DATA_FEE_CORRECTION',
  'DATA_CORRECTION', 'BRANCH_BATCH_TRANSFER', 'STUDENT_LOAN_NBFC'
]);

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }

// ---------------------------------------------------------------------------
// 1. CANONICAL COURSES SSOT (immutable image seeds — identical on every container)
// ---------------------------------------------------------------------------
const COURSE_STOPWORDS_V12137 = new Set(['and', 'for', 'the', 'of', 'in', 'with', 'course', 'skills', 'program', 'programme']);
function normCourseKeyV12137(raw) {
  return cleanLow(raw)
    .replace(/[\u2014\u2013]/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .split(' ')
    .filter(t => t && !COURSE_STOPWORDS_V12137.has(t))
    .join('');
}
function baseCourseTextV12137(raw) {
  return cleanStr(String(raw || '').split(/[\u2014\u2013(]/)[0]);
}

function safeRequire(p, fallback) {
  try { return require(p); } catch (_e) { return fallback; }
}

const AMBIGUOUS_V12137 = '__AMBIGUOUS_BASE__';
const COURSE_INDEX_V12137 = (() => {
  const idx = new Map();
  const baseIdx = new Map();
  const canonList = [];
  const add = (key, canonical) => {
    const k = normCourseKeyV12137(key);
    if (k && !idx.has(k)) idx.set(k, canonical);
    const bk = normCourseKeyV12137(baseCourseTextV12137(key));
    if (bk && bk.length >= 6 && bk !== k) {
      if (!baseIdx.has(bk)) baseIdx.set(bk, canonical);
      else if (baseIdx.get(bk) !== canonical) baseIdx.set(bk, AMBIGUOUS_V12137);
    }
  };
  const gas = safeRequire('./seed_v12137_gas_canonical_courses.json', { courses: [] });
  for (const c of (gas.courses || [])) {
    if (!c || !c.name) continue;
    canonList.push(c.name);
    add(c.name, c.name);
    for (const a of (c.aliases || [])) add(a, c.name);
  }
  const official = safeRequire('./seed_official_courses_canon_v940.json', { officialCourseNames: [], aliasToOfficial: {} });
  for (const n of (official.officialCourseNames || [])) {
    if (!n) continue;
    if (!idx.has(normCourseKeyV12137(n))) canonList.push(n);
    add(n, idx.get(normCourseKeyV12137(n)) || n);
  }
  for (const [alias, off] of Object.entries(official.aliasToOfficial || {})) {
    add(alias, idx.get(normCourseKeyV12137(off)) || off);
  }
  const fees = safeRequire('./seed_fees_v259.json', { courses: [] });
  for (const c of (fees.courses || [])) {
    if (!c || !c.name || c.isArchived) continue;
    const canon = idx.get(normCourseKeyV12137(c.name)) || c.name;
    for (const n of [c.name, c.rawName, c.shortLabel, c.legacyName, c.code]) if (n) add(n, canon);
  }
  for (const [bk, canon] of baseIdx.entries()) if (!idx.has(bk)) idx.set(bk, canon);
  return { idx, canonList: Array.from(new Set(canonList)).sort((a, b) => a.localeCompare(b)) };
})();

function resolveOfficialCourseV12137(raw) {
  const s = cleanStr(raw);
  if (!s) return null;
  const k = normCourseKeyV12137(s);
  const hit = COURSE_INDEX_V12137.idx.get(k);
  if (hit && hit !== AMBIGUOUS_V12137) return hit;
  if (hit === AMBIGUOUS_V12137) return null;
  const base = normCourseKeyV12137(baseCourseTextV12137(s));
  const bHit = base && base.length >= 3 ? COURSE_INDEX_V12137.idx.get(base) : null;
  return bHit && bHit !== AMBIGUOUS_V12137 ? bHit : null;
}

/** Validation only: true when the name is official (exact, alias, or an official family base even if ambiguous). */
function isOfficialCourseV12137(raw) {
  const s = cleanStr(raw);
  if (!s) return false;
  if (COURSE_INDEX_V12137.idx.has(normCourseKeyV12137(s))) return true;
  const base = normCourseKeyV12137(baseCourseTextV12137(s));
  return Boolean(base && base.length >= 3 && COURSE_INDEX_V12137.idx.has(base));
}

// ---------------------------------------------------------------------------
// 2. STUDENT ID <-> NAME LOCK
// ---------------------------------------------------------------------------
function nameTokensV12137(raw) {
  return cleanLow(String(raw || '').split('\u00b7')[0].split('(')[0])
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter(t => t.length >= 2 && !['mr', 'ms', 'mrs', 'kumar', 'kumari', 'devi', 'singh', 'bhai', 'ben'].includes(t));
}

function namesCompatibleV12137(a, b) {
  const ta = nameTokensV12137(a);
  const tb = nameTokensV12137(b);
  if (!ta.length || !tb.length) return true; // cannot judge -> never false-reject
  const sa = ta.join('');
  const sb = tb.join('');
  if (sa === sb || sa.includes(sb) || sb.includes(sa)) return true;
  for (const x of ta) {
    for (const y of tb) {
      if (x === y) return true;
      if (x.length >= 4 && y.length >= 4 && (x.startsWith(y.slice(0, 4)) || y.startsWith(x.slice(0, 4)))) return true;
    }
  }
  return false;
}

async function lookupAdmissionV12137(pool, enrolId) {
  const eid = cleanStr(enrolId).toUpperCase().replace(/^ID\s*[:\-]?\s*/i, '');
  if (!pool || !eid || !/^\d{4}-\d{4,6}$/.test(eid)) return null;
  const r = await pool.query(
    `SELECT enrollment_id, student_name, mobile_raw, branch_code, course_name, net_payable_fee, total_paid, balance_due, status
       FROM admissions WHERE enrollment_id = $1 LIMIT 1`,
    [eid]
  ).catch(() => ({ rows: [] }));
  return (r.rows && r.rows[0]) || null;
}

async function validateStudentIdNameV12137(pool, enrolId, studentName) {
  const adm = await lookupAdmissionV12137(pool, enrolId);
  if (!adm) return { ok: true, verified: false, reason: 'ID_NOT_IN_PG' };
  if (!cleanStr(studentName)) return { ok: true, verified: true, admission: adm };
  if (namesCompatibleV12137(adm.student_name, studentName)) return { ok: true, verified: true, admission: adm };
  return { ok: false, verified: true, admission: adm, reason: 'ID_NAME_MISMATCH' };
}

// ---------------------------------------------------------------------------
// 2b. v12.1.74g P0 — what was typed in the Student ID box (18-Dec-2026: FEE_RECEIPT_INSERT_FAILED 950× — 3 due
//     forms carried a 10-digit mobile or "2612-21056" typed 4 times; the old gate passed IDs it could not find).
//     A mobile resolves to the one student with that mobile in the form's branch (0 or 2+ → 400, pick the student);
//     a repeated ID collapses to one; a Sheet alias ID reaches its portal admission; a due payment whose ID is not
//     a known student is refused (400) instead of being saved where no receipt can ever be written.
// ---------------------------------------------------------------------------
const STRICT_ID_FORMS_V12174G = new Set(['DUE_RECEIPT']);
const ID_TOKEN_RE_V12174G = /(?<!\d)\d{4}-\d{4,6}[A-Z]?(?![\dA-Z])/gi;

function maskMobileV12174g(m) { const d = String(m || '').replace(/\D/g, ''); return d.length >= 4 ? '******' + d.slice(-4) : ''; }

/** Pure parse: { kind: 'EMPTY' | 'ID' | 'MOBILE' | 'UNCLEAR' | 'OTHER', eid?, mobile? }. */
function parseStudentIdInputV12174g(raw) {
  const s = cleanStr(raw).replace(/^ID\s*[:\-]?\s*/i, '');
  if (!s) return { kind: 'EMPTY' };
  const toks = (s.match(ID_TOKEN_RE_V12174G) || []).map((t) => t.toUpperCase());
  if (toks.length) {
    const uniq = Array.from(new Set(toks));
    const rest = s.replace(ID_TOKEN_RE_V12174G, ' ').replace(/[\s,;|/·•]+/g, '');
    if (uniq.length === 1 && !rest) return { kind: 'ID', eid: uniq[0], collapsed: toks.length > 1 };
    return { kind: 'UNCLEAR', tokens: uniq };
  }
  if (/^[+\d\s()-]+$/.test(s)) {
    const d = s.replace(/\D/g, '');
    if (/^\d{9}$/.test(d) && /^\d+$/.test(s)) return { kind: 'ID', eid: `${d.slice(0, 4)}-${d.slice(4)}`, hyphenAdded: true };
    const m = d.length === 12 && d.startsWith('91') ? d.slice(2) : (d.length === 11 && d.startsWith('0') ? d.slice(1) : d);
    if (/^[6-9]\d{9}$/.test(m)) return { kind: 'MOBILE', mobile: m };
  }
  return { kind: 'OTHER' };
}

/**
 * Turns the Student ID box into one real Student ID. Returns { ok: true, eid, changed } or
 * { ok: false, status: 400, code, error }. Throws on a DB error (the middleware then fails open as before).
 * strict (due payment): an ID that is not a known student (and not a Sheet alias) is refused.
 */
async function normalizeStudentIdInputV12174g(pool, raw, { branch = '', studentName = '', strict = false } = {}) {
  const parsed = parseStudentIdInputV12174g(raw);
  const rawClean = cleanStr(raw);
  const refuse = (code, error, extra = {}) => Object.assign({ ok: false, status: 400, code, error }, extra);
  if (parsed.kind === 'EMPTY') return { ok: true, eid: '', changed: false };
  if (!pool) return { ok: true, eid: rawClean, changed: false };
  if (parsed.kind === 'UNCLEAR') {
    if (!strict) return { ok: true, eid: rawClean, changed: false };
    return refuse('STUDENT_ID_UNCLEAR_V12174G', `The Student ID box has more than one value (${parsed.tokens.slice(0, 3).join(', ')}${parsed.tokens.length > 3 ? ' …' : ''} or extra digits). Please clear it, type ONE Student ID or the student's 10-digit mobile, and click Auto Fetch.`);
  }
  if (parsed.kind === 'MOBILE') {
    const brKey = truthLockV12136.normalizeCanonicalBranchKeyV12136(branch).toUpperCase();
    if (!brKey) return refuse('STUDENT_MOBILE_NEEDS_BRANCH_V12174G', 'A mobile number was typed in the Student ID box. Please select the Branch first, or type the Student ID, then click Auto Fetch.');
    const r = await pool.query(
      `SELECT enrollment_id, student_name, course_name FROM admissions
        WHERE UPPER(branch_code) = $1 AND RIGHT(REGEXP_REPLACE(COALESCE(mobile_raw, ''), '\\D', '', 'g'), 10) = $2
          AND UPPER(COALESCE(status, '')) NOT LIKE 'CANCEL%'
        ORDER BY enrollment_id LIMIT 20`,
      [brKey, parsed.mobile]
    );
    let rows = (r && r.rows) || [];
    if (rows.length > 1 && cleanStr(studentName)) {
      const byName = rows.filter((x) => namesCompatibleV12137(x.student_name, studentName));
      if (byName.length) rows = byName;
    }
    if (rows.length === 1) return { ok: true, eid: cleanStr(rows[0].enrollment_id).toUpperCase(), changed: true, resolvedFrom: 'MOBILE' };
    if (!rows.length) {
      return refuse('STUDENT_MOBILE_NOT_FOUND_V12174G', `No active student in ${cleanStr(branch)} has the mobile ${maskMobileV12174g(parsed.mobile)}. Please type the Student ID (e.g. 2612-21005), or click Auto Fetch and pick the student.`);
    }
    return refuse('STUDENT_MOBILE_MANY_V12174G', `The mobile ${maskMobileV12174g(parsed.mobile)} belongs to ${rows.length} students in ${cleanStr(branch)}: ${rows.slice(0, 6).map((x) => `${x.enrollment_id} (${cleanStr(x.course_name) || 'course'})`).join(', ')}. Please pick the right student's ID.`,
      { candidates: rows.slice(0, 6).map((x) => ({ enrolmentId: x.enrollment_id, course: x.course_name })) });
  }
  if (parsed.kind === 'ID') {
    const hit = await pool.query(`SELECT enrollment_id FROM admissions WHERE enrollment_id = $1 LIMIT 1`, [parsed.eid]);
    if (hit && hit.rows && hit.rows.length) return { ok: true, eid: parsed.eid, changed: parsed.eid !== rawClean };
    const aliasMod = require('./samyak_v12174g_sheet_alias_guard');
    const keeper = await aliasMod.resolveAliasKeeperV12174g(pool, parsed.eid, { strict: true });
    if (keeper) return { ok: true, eid: keeper, changed: true, resolvedFrom: 'ALIAS' };
    if (strict) {
      return refuse('STUDENT_ID_NOT_FOUND_V12174G', `Student ID ${parsed.eid} is not a student in the portal. Please click Auto Fetch / Find Student and pick the student, or type the student's 10-digit mobile.`);
    }
    return { ok: true, eid: parsed.collapsed ? parsed.eid : rawClean, changed: Boolean(parsed.collapsed) };
  }
  if (strict) {
    return refuse('STUDENT_ID_INVALID_V12174G', 'The Student ID box must hold one Student ID (e.g. 2612-21005) or the student\'s 10-digit mobile. Please click Auto Fetch and pick the student.');
  }
  return { ok: true, eid: rawClean, changed: false };
}

/** Deterministic unique PG match by branch + mobile/name (+ balance >= amount). Returns admission or null. */
async function autoResolveStudentIdV12137(pool, { branch, studentName, mobile, amountRs }) {
  if (!pool) return null;
  const brKey = truthLockV12136.normalizeCanonicalBranchKeyV12136(branch).toUpperCase();
  const mob10 = String(mobile || '').replace(/\D/g, '').slice(-10);
  const r = await pool.query(
    `SELECT enrollment_id, student_name, mobile_raw, branch_code, course_name, net_payable_fee, total_paid, balance_due
       FROM admissions
      WHERE status = 'ACTIVE' AND UPPER(branch_code) = $1`,
    [brKey]
  ).catch(() => ({ rows: [] }));
  const rows = r.rows || [];
  let cands = mob10.length === 10 ? rows.filter(x => String(x.mobile_raw || '').replace(/\D/g, '').slice(-10) === mob10) : [];
  if (cands.length > 1 && studentName) cands = cands.filter(x => namesCompatibleV12137(x.student_name, studentName));
  if (!cands.length && studentName) {
    cands = rows.filter(x => nameTokensV12137(x.student_name).join(' ') === nameTokensV12137(studentName).join(' '));
  }
  if (cands.length > 1 && Number(amountRs) > 0) cands = cands.filter(x => Number(x.balance_due || 0) >= Number(amountRs));
  return cands.length === 1 ? cands[0] : null;
}

// ---------------------------------------------------------------------------
// 3. UPLOAD SIZE GUARD
// ---------------------------------------------------------------------------
function dataUrlBytesV12137(dataUrl) {
  const s = cleanStr(dataUrl);
  if (!s) return -1;
  const b64 = s.replace(/^data:[^;,]+;base64,/i, '').replace(/\s+/g, '');
  if (!b64) return 0;
  const pad = b64.endsWith('==') ? 2 : (b64.endsWith('=') ? 1 : 0);
  return Math.floor((b64.length * 3) / 4) - pad;
}

function findUndersizedUploadsV12137(payload) {
  const out = [];
  const p = payload && typeof payload === 'object' ? payload : {};
  for (const f of UPLOAD_FIELDS_V12137) {
    const v = p[f];
    if (typeof v !== 'string' || !v.startsWith('data:')) continue;
    const bytes = dataUrlBytesV12137(v);
    if (bytes >= 0 && bytes < MIN_UPLOAD_BYTES_V12137) out.push({ field: f, bytes });
  }
  return out;
}

// ---------------------------------------------------------------------------
// 4. ESCALATION (TRUE LAST RESORT)
// ---------------------------------------------------------------------------
async function ensureEscalationTableV12137(pool) {
  if (!pool) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS samyak_v12137_form_escalations (
      escalation_id VARCHAR(80) PRIMARY KEY,
      form_id VARCHAR(80) NOT NULL,
      reason TEXT NOT NULL DEFAULT '',
      amount_rs NUMERIC(12,2) DEFAULT 0,
      branch VARCHAR(160) DEFAULT '',
      recipients TEXT DEFAULT '',
      email_sent BOOLEAN DEFAULT FALSE,
      email_gateway VARCHAR(60) DEFAULT '',
      payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`).catch(() => {});
}

async function escalateUnresolvableFormV12137(pool, info = {}) {
  const formId = cleanStr(info.formId);
  if (!formId) return { ok: false };
  await ensureEscalationTableV12137(pool);
  const escId = `ESC12137-${formId}`;
  if (pool) {
    const prior = await pool.query(`SELECT email_sent FROM samyak_v12137_form_escalations WHERE escalation_id = $1`, [escId]).catch(() => ({ rows: [] }));
    if (prior.rows && prior.rows[0] && prior.rows[0].email_sent) return { ok: true, alreadyEscalated: true };
  }
  const recips = Array.from(new Set(ESCALATION_RECIPIENTS_V12137.concat([cleanLow(info.submitterEmail)]).filter(e => /@/.test(e))));
  const amt = Number(info.amountRs || 0);
  const subject = `[Samyak Portal] Form needs review: ${formId} (Rs.${amt.toLocaleString('en-IN')}, ${cleanStr(info.branch)})`;
  const body = [
    'A submitted form could not be auto-resolved and needs a human decision.',
    `Form ID: ${formId}`,
    `Type: ${cleanStr(info.formType)}`,
    `Branch: ${cleanStr(info.branch)}`,
    `Student / Title: ${cleanStr(info.studentOrTitle)}`,
    `Amount: Rs.${amt.toLocaleString('en-IN')}`,
    `Reason: ${cleanStr(info.reason)}`,
    `Submitted by: ${cleanStr(info.submitterEmail)}`,
    '',
    'The entry is NOT hidden: it stays visible in Submitted Forms and retries automatically once corrected.'
  ].join('\n');
  let sent = false;
  let gateway = 'pg-ticket-fallback';
  if (process.env.DISABLE_EXTERNAL_GAS_SYNC !== '1') {
    try {
      const directGoogleMail = require('./samyak_v12138_direct_google_mail_helper');
      const r = await directGoogleMail.sendEscalationAlertDirectV12138(pool, {
        recipients: recips,
        to: recips.join(','),
        subject,
        body,
        formId,
        branch: info.branch,
        amountRs: amt,
        reason: info.reason,
        submitterEmail: info.submitterEmail
      });
      sent = Boolean(r && r.sent);
      gateway = cleanStr((r && r.gateway) || 'pg-ticket-fallback');
    } catch (_e) {}
  }
  if (pool) {
    await pool.query(
      `INSERT INTO samyak_v12137_form_escalations (escalation_id, form_id, reason, amount_rs, branch, recipients, email_sent, email_gateway, payload_json)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb)
       ON CONFLICT (escalation_id) DO UPDATE SET email_sent = samyak_v12137_form_escalations.email_sent OR EXCLUDED.email_sent,
         email_gateway = COALESCE(NULLIF(EXCLUDED.email_gateway,''), samyak_v12137_form_escalations.email_gateway), reason = EXCLUDED.reason`,
      [escId, formId, cleanStr(info.reason).slice(0, 600), amt, cleanStr(info.branch), recips.join(','), sent, gateway, JSON.stringify(info.payload || {})]
    ).catch(() => {});
  }
  return { ok: true, sent, gateway, recipients: recips };
}

// ---------------------------------------------------------------------------
// 5. OUTBOX ZERO-HOLD AUTO-RESOLVE (called by v800 instead of any hold bucket)
// ---------------------------------------------------------------------------
async function autoResolveOutboxValidationV12137(pool, item, errMsg) {
  const msg = cleanStr(errMsg);
  const p = (item && item.normalizedPayload) || {};
  const result = { resolved: false, action: '' };
  if (/belongs to .* not .*Find Student/i.test(msg)) {
    const hit = await autoResolveStudentIdV12137(pool, {
      branch: item.branch || p.branch,
      studentName: p.studentName || cleanStr(item.studentOrTitle).split('\u00b7')[0],
      mobile: p.mobile,
      amountRs: item.amountRs || p.amount
    });
    if (hit) {
      const oldEid = cleanStr(p.enrolId || item.enrolmentId);
      const newEid = hit.enrollment_id;
      const note = `v12.1.37 auto-resolve: Student ID ${oldEid} corrected to ${newEid} (${hit.student_name})`;
      Object.assign(p, { enrolId: newEid, studentId: newEid, enrolmentId: newEid, remarks: `${cleanStr(p.remarks)} | ${note}`.trim(), comments: `${cleanStr(p.comments)} | ${note}`.trim() });
      item.enrolmentId = newEid;
      item.normalizedPayload = p;
      if (pool) {
        await pool.query(`UPDATE fee_receipts SET enrollment_id = $2, audit_notes = $3 WHERE receipt_no = $1`, [item.formId, newEid, note]).catch(() => {});
        await pool.query(`UPDATE samyak_submitted_forms_v751 SET enrolment_id = $2, remarks = $3, updated_at = NOW() WHERE form_id = $1`, [item.formId, newEid, note]).catch(() => {});
      }
      return { resolved: true, action: 'STUDENT_ID_CORRECTED', newEid };
    }
  }
  if (/valid Course Name/i.test(msg)) {
    // v12.1.37c: if the verified flag was ALREADY sent and GAS still rejected the course, the live
    // Apps Script deployment does not honor the flag yet -> do NOT re-queue (tight 1-min loop);
    // fall through to escalation + normal exponential retry backoff instead.
    if (isOfficialCourseV12137(p.course) && p.portalOfficialCourseVerifiedV12137 !== true) {
      p.portalOfficialCourseVerifiedV12137 = true;
      item.normalizedPayload = p;
      return { resolved: true, action: 'COURSE_VERIFIED_OFFICIAL', course: p.course };
    }
  }
  await escalateUnresolvableFormV12137(pool, {
    formId: item.formId, formType: item.formType, branch: item.branch, studentOrTitle: item.studentOrTitle,
    amountRs: item.amountRs, reason: msg, submitterEmail: p.submittedByEmail, payload: { enrolId: p.enrolId, course: p.course, mobile: p.mobile }
  });
  return result;
}

// ---------------------------------------------------------------------------
// 6. SUBMIT-TIME GUARD MIDDLEWARE (mounted before /api/v735/forms/submit)
// ---------------------------------------------------------------------------
function createZeroHoldSubmitGuardMiddlewareV12137(getPoolFn) {
  const getPool = typeof getPoolFn === 'function' ? getPoolFn : () => null;
  return async function zeroHoldSubmitGuardV12137(req, res, next) {
    if (req.method !== 'POST' || req.path !== '/api/v735/forms/submit') return next();
    try {
      const body = req.body || {};
      const payload = body.payload && typeof body.payload === 'object' ? body.payload : body;
      const formType = cleanStr(body.formType || payload.formType).toUpperCase();
      const tiny = findUndersizedUploadsV12137(payload);
      if (tiny.length) {
        return res.status(400).json({
          ok: false, code: 'UPLOAD_TOO_SMALL_V12137', fields: tiny,
          error: `The attached file looks blank or corrupt (${tiny.map(t => `${t.field}: ${t.bytes} bytes`).join(', ')}). Please re-take a clear photo or attach the PDF again (minimum 8 KB).`
        });
      }
      const pool = getPool();
      if (formType === 'NEW_ADMISSION' || formType === 'ADMISSION') {
        const rawCourse = cleanStr(payload.course || payload.courseName);
        if (rawCourse) {
          if (!isOfficialCourseV12137(rawCourse)) {
            return res.status(400).json({
              ok: false, code: 'UNLISTED_COURSE_V12137', course: rawCourse,
              error: `"${rawCourse}" is not in the official Samyak Courses list. Please pick the course from the searchable dropdown.`
            });
          }
          payload.portalOfficialCourseVerifiedV12137 = true;
        }
      }
      if (STUDENT_LINKED_FORMS_V12137.has(formType)) {
        let eid = cleanStr(payload.enrolmentId || payload.studentId || payload.enrolId);
        const nm = cleanStr(payload.studentName || cleanStr(payload.studentOrTitle).split('\u00b7')[0]);
        if (eid && pool) {
          // v12.1.74g P0: mobile → the student's ID, repeated ID → one ID, alias → portal ID, unknown ID on a due payment → 400.
          let norm = null;
          try {
            const dryRunV12174g = Boolean(payload.sanityDryRun || body.sanityDryRun || String((req.headers && req.headers['x-samyak-sanity-dryrun']) || '') === '1');
            norm = await normalizeStudentIdInputV12174g(pool, eid, { branch: payload.branch, studentName: nm, strict: STRICT_ID_FORMS_V12174G.has(formType) && !dryRunV12174g });
          } catch (_eNorm) {
            norm = null; // DB error → old behaviour (never a new outage path)
          }
          if (norm && !norm.ok) {
            return res.status(norm.status || 400).json(Object.assign({ ok: false, code: norm.code, error: norm.error }, norm.candidates ? { candidates: norm.candidates } : {}));
          }
          if (norm && norm.ok && norm.eid && norm.eid !== eid) {
            for (const k of ['enrolmentId', 'studentId', 'enrolId']) {
              if (k === 'enrolmentId' || cleanStr(payload[k])) payload[k] = norm.eid;
              if (body !== payload && cleanStr(body[k])) body[k] = norm.eid;
            }
            payload.studentIdResolvedV12174g = norm.resolvedFrom || 'NORMALIZED';
            eid = norm.eid;
          }
        }
        if (eid) {
          const chk = await validateStudentIdNameV12137(pool, eid, nm);
          if (!chk.ok) {
            return res.status(400).json({
              ok: false, code: 'STUDENT_ID_NAME_MISMATCH_V12137', enrolmentId: eid, enteredName: nm,
              error: `Student ID ${eid} belongs to "${chk.admission.student_name}", not "${nm}". Please click Find Student and select the right student.`
            });
          }
        }
      }
      return next();
    } catch (_e) {
      return next();
    }
  };
}

// ---------------------------------------------------------------------------
// 7. ROUTES
// ---------------------------------------------------------------------------
function registerV12137ZeroHoldRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  app.get('/api/v12137/courses/canonical', (req, res) => {
    res.setHeader('Cache-Control', 'public, max-age=300');
    return res.json({ ok: true, version: VERSION_V12137_ZH, count: COURSE_INDEX_V12137.canonList.length, courses: COURSE_INDEX_V12137.canonList });
  });
  app.get('/api/v12137/forms/zero-hold/status', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const pool = getPool();
    let holds = 0; let escal = 0;
    if (pool) {
      holds = Number(((await pool.query(`SELECT COUNT(*)::int AS n FROM samyak_sheets_sync_outbox_v800 WHERE UPPER(COALESCE(sync_status,'')) LIKE '%HOLD%'`).catch(() => ({ rows: [{ n: 0 }] }))).rows[0] || {}).n || 0);
      await ensureEscalationTableV12137(pool);
      escal = Number(((await pool.query(`SELECT COUNT(*)::int AS n FROM samyak_v12137_form_escalations WHERE created_at >= NOW() - INTERVAL '30 days'`).catch(() => ({ rows: [{ n: 0 }] }))).rows[0] || {}).n || 0);
    }
    return res.json({ ok: true, version: VERSION_V12137_ZH, validationHoldCount: holds, escalations30d: escal, minUploadBytes: MIN_UPLOAD_BYTES_V12137, canonicalCourseCount: COURSE_INDEX_V12137.canonList.length });
  });
}

module.exports = {
  VERSION_V12137_ZH,
  MIN_UPLOAD_BYTES_V12137,
  normCourseKeyV12137,
  resolveOfficialCourseV12137,
  isOfficialCourseV12137,
  namesCompatibleV12137,
  validateStudentIdNameV12137,
  parseStudentIdInputV12174g,
  normalizeStudentIdInputV12174g,
  autoResolveStudentIdV12137,
  dataUrlBytesV12137,
  findUndersizedUploadsV12137,
  escalateUnresolvableFormV12137,
  autoResolveOutboxValidationV12137,
  createZeroHoldSubmitGuardMiddlewareV12137,
  registerV12137ZeroHoldRoutes,
  COURSE_INDEX_V12137
};
