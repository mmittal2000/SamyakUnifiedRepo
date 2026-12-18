'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL — v12.1.43b P0 DATA INTEGRITY LOCK ENGINE
 * ============================================================================
 * PostgreSQL is the single source of truth. Google Sheets are a 1-way mirror (PG → Sheets outbox).
 *
 *  STEP 1  Sheet → PG reverse overwrites OFF by default (env SAMYAK_SHEET_TO_PG_REVERSE_SYNC=1 re-enables
 *          the pre-v12.1.43b behaviour). Sheet deltas may still INSERT brand-new rows (env
 *          SAMYAK_SHEET_TO_PG_NEW_ROWS=0 stops that too); existing PG rows are never rewritten from a sheet.
 *          The legacy GAS onEdit/onFormSubmit webhook answers HTTP 403 LEGACY_FORM_RETIRED.
 *  STEP 2  Server-side custodian RBAC: CMD / HO Admin / Sub-Admin / Accounts / Audit see every custodian,
 *          a designated custodian sees only their own balance & ledger, everyone else gets custodian
 *          amounts stripped (and HTTP 403 on custodian-only endpoints).
 *  STEP 3  One canonical student fee & course source (v12119 v_canonical_student_fee_ledger + PG forms /
 *          certificates for the course) overlaid on Students Table, Student 360°, Certificates lists.
 *          UI honesty: feeIntegrity = FEE_MISSING (total ≤ 0) | OVERPAID_AUDIT (paid > total) | OK.
 *  STEP 4  Hard write gates (total fee ≤ 0, placeholder name, duplicate receipt / UTR → 400) and a PG
 *          BEFORE UPDATE guard trigger that never lets any writer replace a non-zero fee / real course /
 *          real name with 0 / blank / placeholder (override: SET LOCAL samyak.integrity_override = 'on').
 *  STEP 6  Gate 151 invariants on /api/health/parity and /api/health/revenue-parity.
 *
 * Env var NAMES only; never logs secrets or PII.
 * ============================================================================
 */

const VER_V12143B = 'v12.1.43b-DATA-INTEGRITY-LOCK';

let ledgerV12119 = null;
try { ledgerV12119 = require('./samyak_v12119_canonical_student_fee_ledger_engine'); } catch (_e) { ledgerV12119 = null; }
let capstoneV12116 = null;
try { capstoneV12116 = require('./samyak_v12116_capstone_os_engine'); } catch (_e) { capstoneV12116 = null; }

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function num(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }
function hasPool(pool) { return Boolean(pool && typeof pool.query === 'function'); }

// ---------------------------------------------------------------------------
// Placeholder vocabularies (shared by JS and the PG guard functions)
// ---------------------------------------------------------------------------
const PLACEHOLDER_COURSES_V12143B = [
  '', 'regular', 'imported', 'samyak', 'general', 'course', 'courses', '—', '-', '–', '.', 'professional course',
  'samyak career program', 'n/a', 'na', 'nil', 'none', 'null', 'undefined', 'tbd', 'unknown', 'portal entry', 'other', 'others'
];
const PLACEHOLDER_NAMES_V12143B = [
  '', 'student', 'portal entry', 'unknown', 'na', 'n/a', 'nil', 'none', 'test', 'live admitted student',
  'historical working-log student', 'null', 'undefined', '-', '—', '.', 'new student', 'student name', 'name'
];
const PH_COURSE_SET = new Set(PLACEHOLDER_COURSES_V12143B);
const PH_NAME_SET = new Set(PLACEHOLDER_NAMES_V12143B);

function isPlaceholderCourseV12143b(v) { return PH_COURSE_SET.has(cleanLow(v)); }
function isPlaceholderNameV12143b(v) { return PH_NAME_SET.has(cleanLow(v).replace(/\s+/g, ' ')); }
function firstRealCourseV12143b(...vals) {
  for (const v of vals) { const s = cleanStr(v); if (s && !isPlaceholderCourseV12143b(s)) return s; }
  return '';
}

// ---------------------------------------------------------------------------
// Flags
// ---------------------------------------------------------------------------
function isSheetToPgReverseSyncEnabledV12143b() { return process.env.SAMYAK_SHEET_TO_PG_REVERSE_SYNC === '1'; }
function isSheetToPgNewRowsEnabledV12143b() { return process.env.SAMYAK_SHEET_TO_PG_NEW_ROWS !== '0'; }
function isLegacyFormWebhookEnabledV12143b() { return process.env.SAMYAK_LEGACY_FORM_WEBHOOK === '1'; }
function isIntegrityGuardDisabledV12143b() { return process.env.SAMYAK_INTEGRITY_GUARD_DISABLED === '1'; }

const TELEMETRY_V12143B = {
  startedAt: new Date().toISOString(),
  sheetOverwritesSkipped: 0,
  sheetNewRowsInserted: 0,
  sheetNewRowsSkipped: 0,
  legacyWebhook403: 0,
  legacyRichCertSyncSkipped: 0,
  legacyAdmissionSheetSyncSkipped: 0,
  writeGate400: 0,
  custodian403: 0,
  custodianStripped: 0,
  overlayApplied: 0,
  overlayMiss: 0,
  overlayErrors: 0,
  guard: { ensured: false, at: null, error: '', disabled: false }
};
// v12.1.69: overlay errors are also kept as timestamps (last 1,000) so the table-vs-360 invariant counts only the last
// hour — the since-boot counter alone grew with uptime (54 on a live instance after hours, 0 rows of PG drift) and
// one slow burst failed the invariant until the next restart.
const OVERLAY_ERROR_TS_V12169 = [];
function recordV12143b(key, n = 1) {
  if (typeof TELEMETRY_V12143B[key] === 'number') TELEMETRY_V12143B[key] += n;
  if (key === 'overlayErrors') { for (let i = 0; i < n; i++) OVERLAY_ERROR_TS_V12169.push(Date.now()); if (OVERLAY_ERROR_TS_V12169.length > 1000) OVERLAY_ERROR_TS_V12169.splice(0, OVERLAY_ERROR_TS_V12169.length - 1000); }
}
function overlayErrorsLastHourV12169(now = Date.now()) { return OVERLAY_ERROR_TS_V12169.filter((t) => now - t < 3600000).length; }

function legacyFormRetiredPayloadV12143b(surface) {
  return {
    ok: false,
    code: 'LEGACY_FORM_RETIRED',
    version: VER_V12143B,
    surface: cleanStr(surface),
    whatFailed: 'Legacy Google Form / Sheet ingest into the Portal database is retired.',
    why: 'PostgreSQL is the single source of truth; Google Sheets are a 1-way mirror (PG → Sheets outbox only).',
    howToFix: 'Submit admissions, due fees and certificates through the Samyak Portal forms.'
  };
}

// ---------------------------------------------------------------------------
// STEP 4b — PG guard trigger (catches every writer: sheet syncs, reconcilers, hard-coded fixes)
// ---------------------------------------------------------------------------
const GUARD_FN_VERSION_V12143B = 'v12143b-guard-2-v12172-paid-zero';
const sqlList = (arr) => arr.map((s) => `'${s.replace(/'/g, "''")}'`).join(',');

const INTEGRITY_GUARD_DDL_V12143B = `
CREATE TABLE IF NOT EXISTS samyak_integrity_blocked_writes_v12143b (
  id BIGSERIAL PRIMARY KEY,
  table_name TEXT NOT NULL,
  row_key TEXT,
  field TEXT NOT NULL,
  old_value TEXT,
  new_value TEXT,
  app_name TEXT,
  blocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_samyak_ibw_v12143b_at ON samyak_integrity_blocked_writes_v12143b (blocked_at DESC);
CREATE TABLE IF NOT EXISTS samyak_integrity_audit_queue_v12143b (
  id BIGSERIAL PRIMARY KEY,
  enrollment_id TEXT NOT NULL,
  anomaly TEXT NOT NULL,
  evidence_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'OPEN',
  created_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_by TEXT,
  resolved_at TIMESTAMPTZ,
  UNIQUE (enrollment_id, anomaly)
);

CREATE OR REPLACE FUNCTION samyak_is_placeholder_course_v12143b(t TEXT) RETURNS BOOLEAN
LANGUAGE sql IMMUTABLE AS $f$ SELECT lower(btrim(coalesce(t, ''))) = ANY (ARRAY[${sqlList(PLACEHOLDER_COURSES_V12143B)}]::text[]) $f$;

CREATE OR REPLACE FUNCTION samyak_is_placeholder_name_v12143b(t TEXT) RETURNS BOOLEAN
LANGUAGE sql IMMUTABLE AS $f$ SELECT regexp_replace(lower(btrim(coalesce(t, ''))), '\\s+', ' ', 'g') = ANY (ARRAY[${sqlList(PLACEHOLDER_NAMES_V12143B)}]::text[]) $f$;

CREATE OR REPLACE FUNCTION samyak_admissions_guard_v12143b() RETURNS trigger
LANGUAGE plpgsql AS $f$
DECLARE
  app TEXT := left(coalesce(current_setting('application_name', true), ''), 60);
BEGIN
  IF coalesce(current_setting('samyak.integrity_override', true), '') = 'on' THEN RETURN NEW; END IF;
  IF upper(coalesce(NEW.status, '')) ~ '(CANCEL|VOID|DROP|REFUND)' THEN RETURN NEW; END IF;
  IF coalesce(OLD.gross_booked_fee, 0) > 0 AND coalesce(NEW.gross_booked_fee, 0) <= 0 THEN
    INSERT INTO samyak_integrity_blocked_writes_v12143b (table_name, row_key, field, old_value, new_value, app_name)
    VALUES ('admissions', OLD.enrollment_id, 'gross_booked_fee', OLD.gross_booked_fee::text, coalesce(NEW.gross_booked_fee::text, 'NULL'), app);
    NEW.gross_booked_fee := OLD.gross_booked_fee;
  END IF;
  IF (coalesce(OLD.gross_booked_fee, 0) - coalesce(OLD.discount_amount, 0)) > 0
     AND (coalesce(NEW.gross_booked_fee, 0) - coalesce(NEW.discount_amount, 0)) <= 0 THEN
    INSERT INTO samyak_integrity_blocked_writes_v12143b (table_name, row_key, field, old_value, new_value, app_name)
    VALUES ('admissions', OLD.enrollment_id, 'discount_amount', coalesce(OLD.discount_amount::text, 'NULL'), coalesce(NEW.discount_amount::text, 'NULL'), app);
    NEW.discount_amount := OLD.discount_amount;
  END IF;
  IF NOT samyak_is_placeholder_course_v12143b(OLD.course_name) AND samyak_is_placeholder_course_v12143b(NEW.course_name) THEN
    INSERT INTO samyak_integrity_blocked_writes_v12143b (table_name, row_key, field, old_value, new_value, app_name)
    VALUES ('admissions', OLD.enrollment_id, 'course_name', OLD.course_name, coalesce(NEW.course_name, 'NULL'), app);
    NEW.course_name := OLD.course_name;
  END IF;
  -- v12.1.72 (Gate 191): paid > 0 → 0 is never an ordinary write. 17-Dec-2026 a stale Sheet→PG migrate-batch upsert
  -- reset fresh admissions to ₹0 paid (Pulse "table/360 mismatch"). Refund / cancel / void and integrity_override pass.
  IF coalesce(OLD.total_paid, 0) > 0 AND coalesce(NEW.total_paid, 0) <= 0 THEN
    INSERT INTO samyak_integrity_blocked_writes_v12143b (table_name, row_key, field, old_value, new_value, app_name)
    VALUES ('admissions', OLD.enrollment_id, 'total_paid', OLD.total_paid::text, coalesce(NEW.total_paid::text, 'NULL'), app);
    NEW.total_paid := OLD.total_paid;
  END IF;
  IF NOT samyak_is_placeholder_name_v12143b(OLD.student_name) AND samyak_is_placeholder_name_v12143b(NEW.student_name) THEN
    INSERT INTO samyak_integrity_blocked_writes_v12143b (table_name, row_key, field, old_value, new_value, app_name)
    VALUES ('admissions', OLD.enrollment_id, 'student_name', '<real>', coalesce(NEW.student_name, 'NULL'), app);
    NEW.student_name := OLD.student_name;
  END IF;
  RETURN NEW;
END
$f$;
COMMENT ON FUNCTION samyak_admissions_guard_v12143b() IS '${GUARD_FN_VERSION_V12143B}';

CREATE OR REPLACE FUNCTION samyak_cert_guard_v12143b() RETURNS trigger
LANGUAGE plpgsql AS $f$
DECLARE
  app TEXT := left(coalesce(current_setting('application_name', true), ''), 60);
BEGIN
  IF coalesce(current_setting('samyak.integrity_override', true), '') = 'on' THEN RETURN NEW; END IF;
  IF NOT samyak_is_placeholder_course_v12143b(OLD.cert_course) AND samyak_is_placeholder_course_v12143b(NEW.cert_course) THEN
    INSERT INTO samyak_integrity_blocked_writes_v12143b (table_name, row_key, field, old_value, new_value, app_name)
    VALUES ('mumbai_certificates_v34', OLD.cert_uid, 'cert_course', OLD.cert_course, coalesce(NEW.cert_course, 'NULL'), app);
    NEW.cert_course := OLD.cert_course;
    IF jsonb_typeof(NEW.row_json) = 'object' THEN
      NEW.row_json := jsonb_set(NEW.row_json, '{certCourse}', to_jsonb(OLD.cert_course), true);
    END IF;
  END IF;
  IF NOT samyak_is_placeholder_name_v12143b(OLD.full_name) AND samyak_is_placeholder_name_v12143b(NEW.full_name) THEN
    INSERT INTO samyak_integrity_blocked_writes_v12143b (table_name, row_key, field, old_value, new_value, app_name)
    VALUES ('mumbai_certificates_v34', OLD.cert_uid, 'full_name', '<real>', coalesce(NEW.full_name, 'NULL'), app);
    NEW.full_name := OLD.full_name;
    IF jsonb_typeof(NEW.row_json) = 'object' THEN
      NEW.row_json := jsonb_set(NEW.row_json, '{fullName}', to_jsonb(OLD.full_name), true);
    END IF;
  END IF;
  IF btrim(coalesce(OLD.enrollment_id, '')) <> '' AND btrim(coalesce(NEW.enrollment_id, '')) = '' THEN
    INSERT INTO samyak_integrity_blocked_writes_v12143b (table_name, row_key, field, old_value, new_value, app_name)
    VALUES ('mumbai_certificates_v34', OLD.cert_uid, 'enrollment_id', OLD.enrollment_id, '', app);
    NEW.enrollment_id := OLD.enrollment_id;
  END IF;
  RETURN NEW;
END
$f$;
COMMENT ON FUNCTION samyak_cert_guard_v12143b() IS '${GUARD_FN_VERSION_V12143B}';
`;

const GUARD_TRIGGERS_V12143B = [
  { name: 'trg_samyak_admissions_guard_v12143b', table: 'admissions', fn: 'samyak_admissions_guard_v12143b' },
  { name: 'trg_samyak_cert_guard_v12143b', table: 'mumbai_certificates_v34', fn: 'samyak_cert_guard_v12143b' }
];

/**
 * Idempotent: creates / refreshes the guard functions and attaches the two BEFORE UPDATE triggers.
 * Runs under a transaction-scoped advisory lock so concurrent Cloud Run instances never race.
 * `client` may be a pool or a client already inside a transaction (dry-run uses BEGIN … ROLLBACK).
 */
async function applyIntegrityGuardDdlV12143b(client) {
  await client.query(`SELECT pg_advisory_xact_lock(hashtext('samyak_integrity_guard_v12143b'))`);
  if (isIntegrityGuardDisabledV12143b()) {
    for (const t of GUARD_TRIGGERS_V12143B) await client.query(`DROP TRIGGER IF EXISTS ${t.name} ON ${t.table}`);
    return { ok: true, disabled: true };
  }
  await client.query(INTEGRITY_GUARD_DDL_V12143B);
  const created = [];
  for (const t of GUARD_TRIGGERS_V12143B) {
    const ex = await client.query(`SELECT 1 FROM pg_trigger WHERE tgname = $1 AND tgrelid = $2::regclass AND NOT tgisinternal`, [t.name, t.table]);
    if (!ex.rows.length) {
      await client.query(`CREATE TRIGGER ${t.name} BEFORE UPDATE ON ${t.table} FOR EACH ROW EXECUTE FUNCTION ${t.fn}()`);
      created.push(t.name);
    }
  }
  await client.query(`DELETE FROM samyak_integrity_blocked_writes_v12143b WHERE blocked_at < NOW() - INTERVAL '45 days'`);
  return { ok: true, created, version: GUARD_FN_VERSION_V12143B };
}

async function ensureIntegrityGuardV12143b(pool) {
  if (!hasPool(pool) || process.env.NODE_ENV === 'test') return { ok: false, skipped: true };
  let client = null;
  try {
    client = await pool.connect();
    await client.query('BEGIN');
    const out = await applyIntegrityGuardDdlV12143b(client);
    await client.query('COMMIT');
    TELEMETRY_V12143B.guard = { ensured: !out.disabled, at: new Date().toISOString(), error: '', disabled: Boolean(out.disabled), created: out.created || [] };
    return out;
  } catch (err) {
    if (client) await client.query('ROLLBACK').catch(() => {});
    TELEMETRY_V12143B.guard = { ensured: false, at: new Date().toISOString(), error: String(err && err.message || err).slice(0, 160), disabled: false };
    return { ok: false, error: TELEMETRY_V12143B.guard.error };
  } finally {
    if (client) client.release();
  }
}

// ---------------------------------------------------------------------------
// STEP 4a — Admission write gates
// ---------------------------------------------------------------------------
const ADMISSION_FEE_KEYS_V12143B = ['netTotalFeeRs', 'agreedTotalFeeRs', 'totalFeeRs', 'totalCourseFeesRs', 'totalFees', 'netFeeRs', 'netPayableFeeRs', 'grossFeeRs', 'gross_booked_fee', 'total_fee', 'net_fee'];

function pickAdmissionTotalFeeV12143b(obj) {
  const src = obj || {};
  for (const k of ADMISSION_FEE_KEYS_V12143B) {
    if (src[k] !== undefined && src[k] !== null && cleanStr(src[k]) !== '') return { key: k, value: num(String(src[k]).replace(/[₹,\s]/g, '')) };
  }
  return { key: '', value: NaN };
}

/** Pure validation (no PG). Returns { ok:true } or a 400 payload. */
function validateAdmissionWriteV12143b(input, opts = {}) {
  const src = input || {};
  const payload = (src.payload && typeof src.payload === 'object') ? src.payload : {};
  const merged = Object.assign({}, payload, src);
  const fee = pickAdmissionTotalFeeV12143b(merged);
  const requireFee = opts.requireFee !== false;
  if (requireFee && !(fee.value > 0)) {
    return {
      ok: false, status: 400, code: 'ADMISSION_TOTAL_FEE_REQUIRED', version: VER_V12143B,
      whatFailed: 'Total / net course fee must be greater than ₹0.',
      why: 'An admission with ₹0 total fee shows a false "₹0 Due" everywhere and breaks the fee ledger.',
      howToFix: 'Enter the agreed total course fee (after discount) before submitting.'
    };
  }
  // v12.1.65 CMD Constitution: admission fee floor ₹500 (hard stop; everything else stays Flag-Never-Hold).
  if (requireFee && opts.enforceFloor !== false && fee.value > 0 && fee.value < 500) {
    return {
      ok: false, status: 400, code: 'ADMISSION_FEE_BELOW_FLOOR_V12165', version: VER_V12143B,
      whatFailed: `Admission fee kam se kam ₹500 honi chahiye — abhi ₹${Math.round(fee.value).toLocaleString('en-IN')} likha hai.`,
      why: 'CMD rule: no admission below ₹500.',
      howToFix: 'Sahi course fee (discount ke baad) likhiye — ₹500 ya usse zyada.'
    };
  }
  const nameRaw = cleanStr(merged.studentName || merged.student_name || merged.studentOrTitle || merged.fullName || merged.name);
  if (opts.requireName !== false && isPlaceholderNameV12143b(nameRaw)) {
    return {
      ok: false, status: 400, code: 'ADMISSION_STUDENT_NAME_REQUIRED', version: VER_V12143B,
      whatFailed: nameRaw ? `"${nameRaw}" is a placeholder, not a student name.` : 'Student name is blank.',
      why: 'Placeholder names ("Student", "Portal Entry", …) cannot be matched to receipts or certificates.',
      howToFix: 'Enter the student\'s full name exactly as on their ID.'
    };
  }
  return { ok: true, totalFeeRs: fee.value, studentName: nameRaw };
}

function normUtrV12143b(v) {
  const s = cleanStr(v).toUpperCase().replace(/[\s-]+/g, '');
  if (s.length < 10 || /^(NA|NIL|NONE|CASH|NULL|UNDEFINED|0+)$/.test(s)) return '';
  return s;
}

/**
 * Duplicate receipt number / UTR check against canonical fee_receipts (REJECTED rows ignored).
 *  - UTR: only for non-cash modes and references of ≥ 10 characters (UPI / NEFT / IMPS / card refs).
 *  - Receipt no: printed receipt books repeat across branches, so only the same student or same branch collides.
 */
async function findDuplicateReceiptOrUtrV12143b(pool, { receiptNo, utr, enrollmentId, branch, mode } = {}) {
  if (!hasPool(pool)) return null;
  const rno = cleanStr(receiptNo);
  const isCash = /cash/i.test(cleanStr(mode));
  const u = isCash ? '' : normUtrV12143b(utr);
  const eid = cleanStr(enrollmentId).toUpperCase();
  const br = cleanLow(branch);
  if (rno.length >= 4 && (eid || br)) {
    const r = await pool.query(
      `SELECT receipt_no, enrollment_id FROM fee_receipts
        WHERE UPPER(TRIM(receipt_no)) = UPPER($1) AND COALESCE(audit_status,'') <> 'REJECTED'
          AND ((($2)::text <> '' AND UPPER(TRIM(enrollment_id)) = ($2)::text) OR (($3)::text <> '' AND LOWER(TRIM(COALESCE(branch_label,''))) = ($3)::text))
        LIMIT 1`,
      [rno, eid, br]
    ).catch(() => ({ rows: [] }));
    if (r.rows && r.rows.length) return { kind: 'RECEIPT_NO', value: rno, existingReceiptNo: r.rows[0].receipt_no, existingEnrollmentId: r.rows[0].enrollment_id };
  }
  if (u) {
    const r = await pool.query(
      `SELECT receipt_no, enrollment_id FROM fee_receipts
        WHERE UPPER(REGEXP_REPLACE(COALESCE(utr_number,''), '[\\s-]+', '', 'g')) = $1
          AND COALESCE(audit_status,'') <> 'REJECTED'
        LIMIT 1`,
      [u]
    ).catch(() => ({ rows: [] }));
    if (r.rows && r.rows.length) {
      const ex = r.rows[0];
      return { kind: 'UTR', value: u, existingReceiptNo: ex.receipt_no, existingEnrollmentId: ex.enrollment_id, sameStudent: cleanStr(ex.enrollment_id).toUpperCase() === eid };
    }
  }
  return null;
}

function duplicate400PayloadV12143b(dup) {
  return {
    ok: false, status: 400, code: dup.kind === 'UTR' ? 'DUPLICATE_UTR' : 'DUPLICATE_RECEIPT_NO', version: VER_V12143B,
    duplicateOf: dup.existingReceiptNo,
    whatFailed: dup.kind === 'UTR' ? 'This UTR / transaction reference is already recorded on another receipt.' : 'This receipt number already exists.',
    why: 'One payment can only be credited once.',
    howToFix: 'Check the existing receipt in Accounts → Receipt Audit; if this is a genuinely new payment, enter its own UTR.'
  };
}

// Routes whose body creates / edits an admission (verified against the live route table, v12.1.43b).
const ADMISSION_WRITE_ROUTES_V12143B = [
  { re: /^\/api\/v735\/forms\/submit$/, formTypeRe: /^NEW_ADMISSION$/i, kind: 'CREATE' },
  { re: /^\/api\/v735\/forms\/submit$/, formTypeRe: /^DATA_FEE_CORRECTION$/i, kind: 'CORRECTION' },
  { re: /^\/api\/v1215\/forms\/new-admission$/, kind: 'CREATE' }
];

function matchAdmissionWriteRouteV12143b(req) {
  if (!req || req.method !== 'POST') return null;
  const p = cleanStr(req.path);
  const b = req.body || {};
  const ft = cleanStr(b.formType || b.form_type || (b.payload && b.payload.formType));
  for (const r of ADMISSION_WRITE_ROUTES_V12143B) {
    if (!r.re.test(p)) continue;
    if (r.formTypeRe && !r.formTypeRe.test(ft)) continue;
    return r;
  }
  return null;
}

/** Same sanity / dry-run detection as /api/v735/forms/submit (probes never persist). */
function isSanityProbeRequestV12143b(req) {
  const b = (req && req.body) || {};
  const pl = (b.payload && typeof b.payload === 'object') ? b.payload : b;
  const h = (req && req.headers) || {};
  return Boolean(
    pl.sanityDryRun || b.sanityDryRun || b.dryRun === true ||
    cleanStr(h['x-samyak-sanity-dryrun']) === '1' ||
    /SamyakSanitySuite/i.test(cleanStr(h['user-agent'])) ||
    /(sanity|probe|dry\s*check|dry\s*run|auto\s*probe|escalate\s*probe|scan\s*probe)/i.test(cleanStr(pl.studentName || pl.vendorName || ''))
  );
}

/** DATA_FEE_CORRECTION: refuse a correction that would set a fee to ≤ 0 or a course / name to a placeholder. */
function validateCorrectionWriteV12143b(body) {
  const pl = (body && body.payload && typeof body.payload === 'object') ? body.payload : (body || {});
  const field = cleanLow([pl.fieldLabel, pl.correctionType, pl.field].filter(Boolean).join(' '));
  const nv = cleanStr(pl.newValue != null ? pl.newValue : '');
  if (!field || nv === '') return { ok: true };
  if (/(total|net|gross|course)\s*fee|fee\s*(total|amount)|agreed\s*fee/.test(field) && !/discount|refund|cancel/.test(field)) {
    const n = num(nv.replace(/[₹,\s]/g, ''));
    if (!(n > 0)) {
      return { ok: false, status: 400, code: 'CORRECTION_FEE_TO_ZERO_BLOCKED', version: VER_V12143B,
        whatFailed: 'A correction cannot set the total / net fee to ₹0 or blank.', why: 'A ₹0 fee shows a false "₹0 Due" and breaks the ledger.',
        howToFix: 'Enter the correct agreed fee; for a cancellation use the Cancellation / Refund flow.' };
    }
  }
  if (/course/.test(field) && !/fee/.test(field) && isPlaceholderCourseV12143b(nv)) {
    return { ok: false, status: 400, code: 'CORRECTION_PLACEHOLDER_COURSE_BLOCKED', version: VER_V12143B,
      whatFailed: `"${nv}" is a placeholder, not a course.`, why: 'Certificates and fee rules need the real course name.', howToFix: 'Pick the exact course from the 399-course list.' };
  }
  if (/name/.test(field) && !/father|mother|course|branch|counsel|faculty/.test(field) && isPlaceholderNameV12143b(nv)) {
    return { ok: false, status: 400, code: 'CORRECTION_PLACEHOLDER_NAME_BLOCKED', version: VER_V12143B,
      whatFailed: `"${nv}" is a placeholder, not a student name.`, why: 'Names must match receipts and certificates.', howToFix: 'Enter the student\'s full name.' };
  }
  return { ok: true };
}

function createAdmissionWriteGateMiddlewareV12143b(getPool) {
  return async function admissionWriteGateV12143b(req, res, next) {
    if (process.env.SAMYAK_V12143B_WRITE_GATES === '0') return next();
    const route = matchAdmissionWriteRouteV12143b(req);
    if (!route) return next();
    const body = req.body || {};
    if (isSanityProbeRequestV12143b(req)) return next();
    if (route.kind === 'CORRECTION') {
      const cv = validateCorrectionWriteV12143b(body);
      if (!cv.ok) { recordV12143b('writeGate400'); return res.status(400).json(cv); }
      return next();
    }
    const v = validateAdmissionWriteV12143b(body);
    if (!v.ok) { recordV12143b('writeGate400'); return res.status(400).json(v); }
    const payload = (body.payload && typeof body.payload === 'object') ? body.payload : {};
    const pool = typeof getPool === 'function' ? getPool() : null;
    const dup = await findDuplicateReceiptOrUtrV12143b(pool, {
      receiptNo: body.receiptNo || payload.receiptNo || '',
      utr: body.utrNo || body.razorpayPaymentId || payload.utrNo || payload.utrOrReceiptNo || body.utrOrReceiptNo || '',
      enrollmentId: body.enrolmentId || payload.enrolmentId || payload.enrolId || '',
      branch: payload.branch || body.branch || '',
      mode: payload.mode || payload.paymentMode || body.paymentMode || body.mode || ''
    }).catch(() => null);
    if (dup) { recordV12143b('writeGate400'); return res.status(400).json(duplicate400PayloadV12143b(dup)); }
    return next();
  };
}

// ---------------------------------------------------------------------------
// STEP 2 — Server-side custodian RBAC
// ---------------------------------------------------------------------------
function buildCustodianEmailMapV12143b() {
  const m = new Map();
  const src = (capstoneV12116 && capstoneV12116.DESIGNATED_CUSTODIANS_V12116) || {};
  for (const c of Object.values(src)) {
    if (!c || !c.key) continue;
    for (const em of (Array.isArray(c.emails) ? c.emails : [])) m.set(cleanLow(em), { key: cleanStr(c.key).toUpperCase(), name: cleanStr(c.name) });
  }
  return m;
}
const CUSTODIAN_BY_EMAIL_V12143B = buildCustodianEmailMapV12143b();

/** FULL = CMD / HO Admin / Sub-Admin / Accounts / Audit · CUSTODIAN = designated custodian (own only) · NONE. */
function classifyCustodianViewerV12143b(req, samyakV700) {
  const real = cleanLow(req && req.samyakVerifiedEmail);
  if (!real || !real.includes('@')) return { cls: 'NONE', email: '', reason: 'NO_VERIFIED_IDENTITY' };
  const h = (req && req.headers) || {};
  const q = (req && req.query) || {};
  const asEmail = cleanLow((req && req.samyakActorEmail) || h['x-samyak-user'] || real);
  const viewAsRole = cleanStr(q.viewAsRole || q.viewAs || '');
  let v = null;
  try { v = samyakV700 && typeof samyakV700.classifyViewerAccessV700 === 'function' ? samyakV700.classifyViewerAccessV700(asEmail, viewAsRole, real) : null; } catch (_e) { v = null; }
  const email = cleanLow((v && v.email) || asEmail);
  const isPartner = Boolean(v && (v.isPartner || v.isPartnerOrFranchise || v.isFranchise));
  // v12.1.74 Privacy lock (CMD 18-Dec-2026): every custodian's cash only for CMD, Sub-Admins (Monika, Meghna)
  // and Accounts head Shankar. Other Accounts / Audit staff no longer see custodian figures; a custodian sees
  // only their own. SAMYAK_V12174_PRIVACY_LOCK=0 restores the v12.1.43b list below.
  const lockV12174 = require('./samyak_v12174_privacy_lock_engine');
  const full = lockV12174.privacyLockOnV12174()
    ? Boolean(v && !isPartner && lockV12174.isAllCustodianViewerV12174(v))
    : Boolean(v && !isPartner && (v.isEffectiveCmd || v.isAdmin || v.isSubAdmin || v.isAccounts || v.isAudit));
  if (full) return { cls: 'FULL', email };
  const cust = CUSTODIAN_BY_EMAIL_V12143B.get(email) || (lockV12174.privacyLockOnV12174() ? lockV12174.custodianIdentityForEmailV12174(email) : null); // v12.1.74: Hisab-map custodians (Ajit, Ranjeet) too
  if (cust && !isPartner) return { cls: 'CUSTODIAN', email, custodianKey: cust.key, custodianName: cust.name };
  return { cls: 'NONE', email };
}

// Custodian-only endpoints (HTTP 403 for NONE). Existing per-route ACLs stay in force for FULL / CUSTODIAN.
const CUSTODIAN_ONLY_PATHS_V12143B = [
  /^\/api\/v12116\/forms\/custodian-balances$/,
  /^\/api\/v1047\/hisab-kitab\/custodian-ledger-30d$/,
  /^\/api\/v1049\/parity\/custodian-verification-queue$/,
  /^\/api\/v12132\/cash\/custodian/,
  /^\/api\/v12116\/forms\/custodian-/,
  // v12.1.74 Privacy lock: custodian routes added after v12.1.43b
  /^\/api\/v12163\/custodians\//,
  /^\/api\/v12164\/custodians\//,
  /^\/api\/v1215\/hisab-kitab\/passbook/
];
// Cash / accounts read surfaces whose custodian amounts are stripped for NONE and filtered for CUSTODIAN.
const CUSTODIAN_STRIP_PATHS_V12143B = [
  /^\/api\/v12132\/cash\//,
  /^\/api\/v88\/branch-cash\//,
  /^\/api\/v79\/branch-cash\//,
  /^\/api\/v76\/cash-settlement\//,
  /^\/api\/v70\/hisab/,
  /^\/api\/v1046\/hisab/,
  /^\/api\/v1047\/hisab-kitab\//,
  /^\/api\/v1215\/hisab-kitab\//,
  /^\/api\/v1049\/parity\//,
  /^\/api\/v12140\/(home\/cash-dues-ssot|cross-view\/ssot)$/,
  /^\/api\/v12116\/forms\//,
  // v12.1.74 Privacy lock: cash / settlement / Hisab read surfaces added after v12.1.43b
  /^\/api\/accounts\/branch-settlements/,
  /^\/api\/v950\/ho-settlements/,
  /^\/api\/v1215\/finance\/settlement/,
  /^\/api\/v12144b\/outbox\/hisab/,
  /^\/api\/v1032\/hisab-baseline/,
  /^\/api\/v12116\/cmd\//,
  /^\/api\/v12163\//,
  /^\/api\/v12164\//,
  /^\/api\/v12174\/one-numbers/
];
// Paths whose own handler already scopes custodians correctly for a designated custodian (pass-through).
const CUSTODIAN_NATIVE_ACL_PATHS_V12143B = [
  /^\/api\/v12132\/cash\/ssot$/,
  /^\/api\/v12116\/forms\/custodian-balances$/,
  /^\/api\/v1047\/hisab-kitab\/custodian-ledger-30d$/,
  /^\/api\/v1215\/hisab-kitab\/passbook/
];
const CUSTODIAN_KEY_RE_V12143B = /custodian/i;
const CASH_BLOCK_KEYS_V12143B = new Set(['cash']); // v12140 cashDues.cash == custodian cash in hand

function stripCustodianDeepV12143b(input, path, depth = 0) {
  if (depth > 12 || input == null || typeof input !== 'object') return input;
  if (Array.isArray(input)) return input.map((x) => stripCustodianDeepV12143b(x, path, depth + 1));
  const out = {};
  const isCashDues = /^\/api\/v12140\//.test(path);
  for (const [k, v] of Object.entries(input)) {
    if (CUSTODIAN_KEY_RE_V12143B.test(k)) continue;
    if (isCashDues && CASH_BLOCK_KEYS_V12143B.has(k) && v && typeof v === 'object' && /custodian/i.test(cleanStr(v.label))) continue;
    out[k] = stripCustodianDeepV12143b(v, path, depth + 1);
  }
  return out;
}

function entryMatchesCustodianV12143b(entry, viewer) {
  if (entry == null) return false;
  const key = cleanLow(viewer.custodianKey);
  const name = cleanLow(viewer.custodianName);
  const em = cleanLow(viewer.email);
  if (typeof entry !== 'object') {
    const s = cleanLow(entry);
    return Boolean(s && (s === key || (name && s === name) || s === em));
  }
  const cands = [entry.key, entry.custodianKey, entry.custodian, entry.name, entry.custodianName, entry.email, entry.custodianEmail]
    .map(cleanLow).filter(Boolean);
  if (cands.some((c) => c === key || (name && c === name) || c === em)) return true;
  const ems = Array.isArray(entry.emails) ? entry.emails.map(cleanLow) : [];
  return ems.includes(em);
}

/** Custodian viewer: custodian collections are reduced to the viewer's own entry; cross-custodian totals dropped. */
function filterCustodianOwnDeepV12143b(input, viewer, depth = 0, underCustodianKey = false) {
  if (depth > 12 || input == null || typeof input !== 'object') return input;
  if (Array.isArray(input)) {
    const arr = underCustodianKey ? input.filter((x) => entryMatchesCustodianV12143b(x, viewer)) : input;
    return arr.map((x) => filterCustodianOwnDeepV12143b(x, viewer, depth + 1, false));
  }
  const out = {};
  for (const [k, v] of Object.entries(input)) {
    const isCustKey = CUSTODIAN_KEY_RE_V12143B.test(k);
    if (isCustKey && (typeof v === 'number' || (typeof v === 'string' && /^₹?[\d,.\s]+$/.test(v)))) {
      // a single scalar under a custodian key: keep only if it is clearly the viewer's own (e.g. ownCustodianBalanceRs)
      if (/own|self|my/i.test(k)) out[k] = v;
      continue;
    }
    if (isCustKey && v && typeof v === 'object' && !Array.isArray(v)) {
      // keyed map { ZAHID: {...}, ANKIT: {...} } or a summary object
      const own = {};
      let isMap = false;
      for (const [ck, cv] of Object.entries(v)) {
        if (cv && typeof cv === 'object' && !Array.isArray(cv)) {
          isMap = true;
          if (cleanLow(ck) === cleanLow(viewer.custodianKey) || cleanLow(ck) === cleanLow(viewer.custodianName) || entryMatchesCustodianV12143b(cv, viewer)) own[ck] = cv;
        } else if (cleanLow(ck) === cleanLow(viewer.custodianKey) || cleanLow(ck) === cleanLow(viewer.custodianName)) {
          own[ck] = cv;
        }
      }
      out[k] = isMap || Object.keys(own).length ? own : {};
      continue;
    }
    out[k] = filterCustodianOwnDeepV12143b(v, viewer, depth + 1, isCustKey && Array.isArray(v));
  }
  return out;
}

function createCustodianRbacMiddlewareV12143b(deps = {}) {
  const samyakV700 = deps.samyakV700 || null;
  return function custodianRbacV12143b(req, res, next) {
    if (process.env.SAMYAK_V12143B_CUSTODIAN_RBAC === '0') return next();
    const p = cleanStr(req.path);
    if (!p.startsWith('/api/')) return next();
    const isOnly = CUSTODIAN_ONLY_PATHS_V12143B.some((re) => re.test(p));
    const isStrip = isOnly || CUSTODIAN_STRIP_PATHS_V12143B.some((re) => re.test(p));
    if (!isStrip) return next();
    const origJson = res.json.bind(res);
    // Identity is evaluated at send time (post-auth cookie identity is set by later middleware).
    res.json = function (payload) {
      let viewer = null;
      try { viewer = classifyCustodianViewerV12143b(req, samyakV700); } catch (_e) { viewer = { cls: 'NONE' }; }
      if (viewer.cls === 'FULL') return origJson(payload);
      if (viewer.cls === 'CUSTODIAN') {
        if (CUSTODIAN_NATIVE_ACL_PATHS_V12143B.some((re) => re.test(p))) return origJson(payload);
        recordV12143b('custodianStripped');
        const filtered = filterCustodianOwnDeepV12143b(payload, viewer);
        if (filtered && typeof filtered === 'object' && !Array.isArray(filtered)) filtered.custodianRbacV12143b = { scope: 'OWN', custodianKey: viewer.custodianKey };
        return origJson(filtered);
      }
      // 403 only on reads: a write the route's own ACL already accepted must never be reported as refused.
      if (isOnly && req.method === 'GET' && res.statusCode < 400) {
        recordV12143b('custodian403');
        res.status(403);
        return origJson({
          ok: false, code: 'CUSTODIAN_RBAC_403', version: VER_V12143B,
          whatFailed: 'Custodian balances and ledgers are restricted.',
          why: 'Only CMD, HO Admins, Accounts and the designated custodian (own balance only) can view custodian cash.',
          howToFix: 'Ask Accounts for your branch cash position.'
        });
      }
      recordV12143b('custodianStripped');
      const stripped = stripCustodianDeepV12143b(payload, p);
      if (stripped && typeof stripped === 'object' && !Array.isArray(stripped)) stripped.custodianRbacV12143b = { scope: 'STRIPPED', hidePanels: true };
      return origJson(stripped);
    };
    return next();
  };
}

// ---------------------------------------------------------------------------
// STEP 3 — Canonical fee & course overlay + UI honesty flags
// ---------------------------------------------------------------------------
function feeIntegrityV12143b(totalFeeRs, paidFeeRs) {
  const t = num(totalFeeRs);
  const p = num(paidFeeRs);
  if (t <= 0) return { feeIntegrity: 'FEE_MISSING', feeIntegrityLabel: '⚠️ Fee Missing', feeClear: false };
  if (p > t) return { feeIntegrity: 'OVERPAID_AUDIT', feeIntegrityLabel: '⚠️ Overpaid / Audit', feeClear: false };
  return { feeIntegrity: 'OK', feeIntegrityLabel: '', feeClear: t - p <= 0 };
}

function normEidV12143b(v) {
  if (ledgerV12119 && typeof ledgerV12119.normalizeEnrollmentIdV12119 === 'function') return ledgerV12119.normalizeEnrollmentIdV12119(v);
  return cleanStr(v).toUpperCase();
}

/** Batch canonical lookup: Map<normId, { totalFeeRs, paidFeeRs, balanceDueRs, course, studentName, ... }>. */
async function loadCanonicalStudentsV12143b(pool, rawIds, opts = {}) {
  const out = new Map();
  if (!hasPool(pool) || !ledgerV12119) return out;
  const ids = Array.from(new Set((rawIds || []).map(normEidV12143b).filter(Boolean))).slice(0, 600);
  if (!ids.length) return out;
  const led = await ledgerV12119.getCanonicalStudentFeeMapV12119(pool, ids);
  const needCourse = [];
  for (const [k, row] of led.entries()) {
    out.set(k, {
      enrolmentId: row.enrolmentId,
      studentName: row.studentName,
      totalFeeRs: row.totalFeeRs,
      paidFeeRs: row.feesPaidRs,
      balanceDueRs: row.balanceDueRs,
      course: isPlaceholderCourseV12143b(row.course) ? '' : row.course,
      admissionsCourseRaw: row.course,
      canonicalSource: row.canonicalSource || 'v_canonical_student_fee_ledger'
    });
    if (isPlaceholderCourseV12143b(row.course)) needCourse.push(row.enrolmentId || k);
  }
  if (needCourse.length) {
    const fr = await pool.query(
      `SELECT DISTINCT ON (UPPER(TRIM(f.enrolment_id))) UPPER(TRIM(f.enrolment_id)) AS eid, f.payload_json->>'course' AS course
         FROM samyak_submitted_forms_v751 f
        WHERE UPPER(TRIM(f.enrolment_id)) = ANY($1::text[]) AND f.form_type = 'NEW_ADMISSION'
          AND COALESCE(f.payload_json->>'voided','') <> 'true'
          AND LOWER(BTRIM(COALESCE(f.payload_json->>'course',''))) <> ALL (ARRAY[${sqlList(PLACEHOLDER_COURSES_V12143B)}]::text[])
        ORDER BY UPPER(TRIM(f.enrolment_id)), f.submitted_date DESC NULLS LAST`,
      [needCourse.map((x) => cleanStr(x).toUpperCase())]
    ).catch(() => ({ rows: [] }));
    for (const r of fr.rows || []) {
      const hit = out.get(normEidV12143b(r.eid));
      if (hit && !hit.course) { hit.course = cleanStr(r.course); hit.courseSource = 'NEW_ADMISSION_FORM'; }
    }
    const still = needCourse.filter((x) => { const h = out.get(normEidV12143b(x)); return h && !h.course; });
    if (still.length && opts.withCertCourse !== false) {
      const cr = await pool.query(
        `SELECT DISTINCT ON (UPPER(TRIM(enrollment_id))) UPPER(TRIM(enrollment_id)) AS eid,
                COALESCE(NULLIF(row_json->>'verifiedAdmCourse',''), cert_course) AS course
           FROM mumbai_certificates_v34
          WHERE UPPER(TRIM(enrollment_id)) = ANY($1::text[])
            AND LOWER(BTRIM(COALESCE(NULLIF(row_json->>'verifiedAdmCourse',''), cert_course, ''))) <> ALL (ARRAY[${sqlList(PLACEHOLDER_COURSES_V12143B)}]::text[])
          ORDER BY UPPER(TRIM(enrollment_id)), updated_at DESC`,
        [still.map((x) => cleanStr(x).toUpperCase())]
      ).catch(() => ({ rows: [] }));
      for (const r of cr.rows || []) {
        const hit = out.get(normEidV12143b(r.eid));
        if (hit && !hit.course) { hit.course = cleanStr(r.course); hit.courseSource = 'CERTIFICATE_VERIFIED_COURSE'; }
      }
    }
  }
  for (const v of out.values()) {
    if (!v.course) { v.course = '⚠️ Course Missing'; v.courseMissing = true; v.courseSource = 'NONE'; }
    else if (!v.courseSource) v.courseSource = 'ADMISSIONS';
    Object.assign(v, feeIntegrityV12143b(v.totalFeeRs, v.paidFeeRs));
  }
  return out;
}

function eidOfV12143b(o) { return o && (o.enrolmentId || o.enrollmentId || o.enrollment_id || o.enrolment_id || o.studentId || o.id); }

function applyCanonicalToStudentObjV12143b(obj, canon, opts = {}) {
  if (!obj || typeof obj !== 'object') return obj;
  if (!canon) {
    if (obj.totalFeeRs == null && obj.netFeeRs == null) { obj.canonicalSource = 'NOT_IN_PG'; return obj; }
    const t = num(obj.totalFeeRs != null ? obj.totalFeeRs : obj.netFeeRs);
    const p = num(obj.paidFeeRs != null ? obj.paidFeeRs : obj.feesPaidRs);
    Object.assign(obj, feeIntegrityV12143b(t, p), { canonicalSource: 'NOT_IN_PG' });
    return obj;
  }
  obj.totalFeeRs = canon.totalFeeRs;
  obj.paidFeeRs = canon.paidFeeRs;
  if ('feesPaidRs' in obj) obj.feesPaidRs = canon.paidFeeRs;
  if ('netFeeRs' in obj) obj.netFeeRs = canon.totalFeeRs;
  obj.balanceDueRs = canon.balanceDueRs;
  if ('dueRs' in obj) obj.dueRs = canon.balanceDueRs;
  if ('paidPct' in obj) obj.paidPct = canon.totalFeeRs > 0 ? Math.min(100, Math.round((canon.paidFeeRs / canon.totalFeeRs) * 100)) : 0;
  if ('zeroDue' in obj) obj.zeroDue = canon.feeIntegrity === 'OK' && canon.balanceDueRs <= 0;
  if (opts.courseMode === 'IF_PLACEHOLDER') {
    // certificate rows keep their own (official) course title unless it is a placeholder
    if (isPlaceholderCourseV12143b(obj.course) && 'course' in obj) obj.course = canon.course;
    if ('courseName' in obj && isPlaceholderCourseV12143b(obj.courseName)) obj.courseName = canon.course;
  } else {
    obj.course = canon.course;
    if ('courseName' in obj) obj.courseName = canon.course;
  }
  obj.feeIntegrity = canon.feeIntegrity;
  obj.feeIntegrityLabel = canon.feeIntegrityLabel;
  obj.feeClear = canon.feeClear;
  obj.courseMissing = Boolean(canon.courseMissing);
  obj.canonicalSource = canon.canonicalSource;
  return obj;
}

function patchStagesV12143b(stages, canon) {
  if (!Array.isArray(stages) || !canon) return;
  const pct = canon.totalFeeRs > 0 ? Math.min(100, Math.round((canon.paidFeeRs / canon.totalFeeRs) * 100)) : 0;
  for (const s of stages) {
    if (!s || typeof s !== 'object') continue;
    if (s.key === 'FIRST_FEE_VERIFIED') { s.done = canon.paidFeeRs > 0; s.detail = `₹${canon.paidFeeRs.toLocaleString('en-IN')} (${pct}%)`; }
    if (s.key === 'MID_50_FEE_GATE') { s.done = canon.feeIntegrity === 'OK' && pct >= 50; s.detail = canon.feeIntegrity === 'FEE_MISSING' ? '⚠️ Fee Missing' : (pct >= 50 ? '50%+ Fee Cleared' : `${pct}% Paid (<50% Gate)`); }
    if (s.key === 'COMPLETION_100') {
      const zero = canon.feeIntegrity === 'OK' && canon.balanceDueRs <= 0;
      if (!zero) s.done = false;
      s.detail = canon.feeIntegrity !== 'OK' ? canon.feeIntegrityLabel : (canon.balanceDueRs <= 0 ? '₹0 Balance Due' : `₹${canon.balanceDueRs.toLocaleString('en-IN')} Pending`);
    }
  }
}

const OVERLAY_ROUTES_V12143B = [
  { re: /^\/api\/v70\/students$/, kind: 'LIST', listKeys: ['items', 'rows', 'students'] },
  { re: /^\/api\/v12140\/students\/page$/, kind: 'LIST', listKeys: ['items'] },
  { re: /^\/api\/v735\/certificates$/, kind: 'LIST', listKeys: ['items', 'rows', 'certificates'], courseMode: 'IF_PLACEHOLDER' },
  { re: /^\/api\/v1215\/certificates\/student\/[^/]+$/, kind: 'LIST', listKeys: ['certificates'], courseMode: 'IF_PLACEHOLDER' },
  { re: /^\/api\/v83\/student-360\/[^/]+$/, kind: 'ONE', objKey: 'student', stagesKey: 'stages7' },
  { re: /^\/api\/v1215\/student360\/[^/]+\/summary$/, kind: 'ONE', objKey: 'student' }
];

async function overlayPayloadV12143b(pool, route, payload) {
  if (!payload || typeof payload !== 'object' || payload.ok === false) return payload;
  if (route.kind === 'LIST') {
    let list = null;
    for (const k of route.listKeys) if (Array.isArray(payload[k])) { list = payload[k]; break; }
    if (!list || !list.length) return payload;
    const canon = await loadCanonicalStudentsV12143b(pool, list.map(eidOfV12143b), { withCertCourse: true });
    let miss = 0;
    for (const it of list) {
      const c = canon.get(normEidV12143b(eidOfV12143b(it)));
      if (!c) miss++;
      applyCanonicalToStudentObjV12143b(it, c, route);
    }
    recordV12143b('overlayApplied', list.length - miss);
    recordV12143b('overlayMiss', miss);
    payload.canonicalOverlayV12143b = { source: 'v_canonical_student_fee_ledger', applied: list.length - miss, notInPg: miss };
    return payload;
  }
  const obj = payload[route.objKey];
  if (!obj || typeof obj !== 'object') return payload;
  const canon = await loadCanonicalStudentsV12143b(pool, [eidOfV12143b(obj) || ''], { withCertCourse: true });
  const c = canon.get(normEidV12143b(eidOfV12143b(obj)));
  if (!c) recordV12143b('overlayMiss'); else recordV12143b('overlayApplied');
  applyCanonicalToStudentObjV12143b(obj, c);
  if (c && route.stagesKey) patchStagesV12143b(payload[route.stagesKey], c);
  payload.canonicalOverlayV12143b = { source: c ? 'v_canonical_student_fee_ledger' : 'NOT_IN_PG' };
  return payload;
}

function createCanonicalOverlayMiddlewareV12143b(getPool) {
  return function canonicalOverlayV12143b(req, res, next) {
    if (process.env.SAMYAK_V12143B_CANONICAL_OVERLAY === '0' || req.method !== 'GET') return next();
    const p = cleanStr(req.path);
    const route = OVERLAY_ROUTES_V12143B.find((r) => r.re.test(p));
    if (!route) return next();
    const origJson = res.json.bind(res);
    let sent = false;
    res.json = function (payload) {
      if (sent) return res;
      sent = true;
      const pool = typeof getPool === 'function' ? getPool() : null;
      if (!hasPool(pool) || res.statusCode >= 400) return origJson(payload);
      const timeout = new Promise((resolve) => { const t = setTimeout(() => resolve('__TIMEOUT__'), 2500); if (t.unref) t.unref(); });
      Promise.race([overlayPayloadV12143b(pool, route, payload), timeout])
        .then((out) => {
          if (out === '__TIMEOUT__') { recordV12143b('overlayErrors'); return origJson(payload); }
          return origJson(out);
        })
        .catch(() => { recordV12143b('overlayErrors'); origJson(payload); });
      return res;
    };
    return next();
  };
}

// ---------------------------------------------------------------------------
// Certificate canonical course (TKT-1059) — PDF / render never print a placeholder course
// ---------------------------------------------------------------------------
async function resolveCanonicalCertCourseV12143b(pool, { enrollmentId, certCourse, officialCertCourse, rowJson } = {}) {
  const rj = (rowJson && typeof rowJson === 'object') ? rowJson : {};
  const direct = firstRealCourseV12143b(officialCertCourse, certCourse, rj.officialCertCourse, rj.verifiedAdmCourse, rj.certCourse);
  if (direct) return { course: direct, source: 'CERTIFICATE' };
  if (hasPool(pool) && cleanStr(enrollmentId)) {
    const m = await loadCanonicalStudentsV12143b(pool, [enrollmentId], { withCertCourse: true }).catch(() => new Map());
    const c = m.get(normEidV12143b(enrollmentId));
    if (c && !c.courseMissing) return { course: c.course, source: c.courseSource || 'ADMISSIONS' };
  }
  return { course: '', source: 'NONE' };
}

function courseMissing409PayloadV12143b(enrollmentId) {
  return {
    ok: false, code: 'COURSE_NAME_MISSING', version: VER_V12143B, enrolmentId: cleanStr(enrollmentId),
    whatFailed: 'The certificate has no real course name (placeholder such as "Samyak" / "Regular").',
    why: 'A certificate must never print a placeholder course.',
    howToFix: 'Fix the course via Data / Fee Correction (or HO Cert Desk) and download again.'
  };
}

// ---------------------------------------------------------------------------
// STEP 6 — Gate 151 invariants
// ---------------------------------------------------------------------------
const SCOPE_26XX_SQL = `a.enrollment_id ~ '^26[0-9]{2}-[0-9]{5}$' AND UPPER(COALESCE(a.status,'ACTIVE')) NOT IN ('CANCELLED','VOID','DROPPED')`;
const INV_CACHE_V12143B = { at: 0, data: null, inflight: null };

async function computeIntegrityInvariantsV12143b(pool, opts = {}) {
  if (!hasPool(pool)) return { ok: false, error: 'DB unavailable', version: VER_V12143B };
  if (!opts.force && INV_CACHE_V12143B.data && Date.now() - INV_CACHE_V12143B.at < 60000) return INV_CACHE_V12143B.data;
  if (INV_CACHE_V12143B.inflight) return INV_CACHE_V12143B.inflight;
  INV_CACHE_V12143B.inflight = (async () => {
    const phN = `LOWER(BTRIM(COALESCE(a.student_name,''))) = ANY (ARRAY[${sqlList(PLACEHOLDER_NAMES_V12143B)}]::text[])`;
    const phC = `LOWER(BTRIM(COALESCE(a.course_name,''))) = ANY (ARRAY[${sqlList(PLACEHOLDER_COURSES_V12143B)}]::text[])`;
    const r = await pool.query(`SELECT
        COUNT(*) FILTER (WHERE ${SCOPE_26XX_SQL} AND COALESCE(a.net_payable_fee,0) <= 0)::int AS active_zero_fee,
        COUNT(*) FILTER (WHERE ${SCOPE_26XX_SQL} AND a.net_payable_fee > 0 AND COALESCE(a.total_paid,0) > a.net_payable_fee)::int AS paid_gt_net,
        COUNT(*) FILTER (WHERE ${SCOPE_26XX_SQL} AND ${phN})::int AS placeholder_name,
        COUNT(*) FILTER (WHERE ${SCOPE_26XX_SQL} AND ${phC})::int AS placeholder_course_26xx,
        COUNT(*) FILTER (WHERE NOT (a.enrollment_id ~ '^26[0-9]{2}-[0-9]{5}$') AND UPPER(COALESCE(a.status,'ACTIVE')) NOT IN ('CANCELLED','VOID','DROPPED') AND COALESCE(a.net_payable_fee,0) <= 0)::int AS legacy_zero_fee
      FROM admissions a`);
    const row = (r.rows && r.rows[0]) || {};
    // Table vs 360 drift: both surfaces now read the v12119 ledger view; any PG-level drift between the view and
    // admissions, plus overlay misses (rows served from RAM because PG had no canonical row), is a mismatch.
    let viewDrift = 0;
    try {
      const d = await pool.query(`SELECT COUNT(*)::int AS n FROM v_canonical_student_fee_ledger l
          JOIN admissions a ON a.enrollment_id = l.enrollment_id
         WHERE ${SCOPE_26XX_SQL}
           AND (ROUND(COALESCE(l.canonical_total_fee,0)) <> ROUND(GREATEST(0, COALESCE(a.net_payable_fee,0)))
             OR ROUND(COALESCE(l.canonical_fees_paid,0)) <> ROUND(GREATEST(0, COALESCE(a.total_paid,0))))`);
      viewDrift = num(d.rows && d.rows[0] && d.rows[0].n);
    } catch (_e) { viewDrift = -1; }
    let auditQueued = 0;
    try {
      const q = await pool.query(`SELECT COUNT(*)::int AS n FROM samyak_integrity_audit_queue_v12143b WHERE status = 'OPEN'`);
      auditQueued = num(q.rows && q.rows[0] && q.rows[0].n);
    } catch (_e) { auditQueued = 0; }
    let blocked24h = 0;
    try {
      const b = await pool.query(`SELECT COUNT(*)::int AS n FROM samyak_integrity_blocked_writes_v12143b WHERE blocked_at > NOW() - INTERVAL '24 hours'`);
      blocked24h = num(b.rows && b.rows[0] && b.rows[0].n);
    } catch (_e) { blocked24h = 0; }
    const invariants = {
      active_zero_fee_count: num(row.active_zero_fee),
      table_vs_360_mismatch_count: Math.max(0, viewDrift) + overlayErrorsLastHourV12169(),
      paid_gt_net_anomaly_count: num(row.paid_gt_net),
      placeholder_portal_entry_count: num(row.placeholder_name),
      sheet_to_pg_reverse_sync_enabled: isSheetToPgReverseSyncEnabledV12143b()
    };
    const pass = invariants.active_zero_fee_count === 0
      && invariants.table_vs_360_mismatch_count === 0
      && invariants.paid_gt_net_anomaly_count === 0
      && invariants.placeholder_portal_entry_count === 0
      && invariants.sheet_to_pg_reverse_sync_enabled === false;
    const data = {
      ok: true,
      version: VER_V12143B,
      scope: 'FY-2026 enrolment IDs (^26MM-NNNNN), non-cancelled',
      pass,
      invariants,
      informational: {
        legacy_zero_fee_count_non_26xx: num(row.legacy_zero_fee),
        placeholder_course_count_26xx: num(row.placeholder_course_26xx),
        integrity_audit_queue_open: auditQueued,
        guard_blocked_writes_24h: blocked24h,
        view_drift_rows: viewDrift,
        sheet_to_pg_new_rows_enabled: isSheetToPgNewRowsEnabledV12143b(),
        legacy_form_webhook_enabled: isLegacyFormWebhookEnabledV12143b(),
        guard: TELEMETRY_V12143B.guard,
        overlay: { applied: TELEMETRY_V12143B.overlayApplied, notInPg: TELEMETRY_V12143B.overlayMiss, errors: TELEMETRY_V12143B.overlayErrors, errorsLastHour: overlayErrorsLastHourV12169() }
      },
      computedAt: new Date().toISOString()
    };
    INV_CACHE_V12143B.data = data;
    INV_CACHE_V12143B.at = Date.now();
    return data;
  })().finally(() => { INV_CACHE_V12143B.inflight = null; });
  return INV_CACHE_V12143B.inflight;
}

/** Adds `integrityLockV12143b` to the parity / revenue-parity JSON (never flips the legacy `ok`). */
function createParityInvariantsMiddlewareV12143b(getPool) {
  return function parityInvariantsV12143b(req, res, next) {
    const p = cleanStr(req.path);
    if (req.method !== 'GET' || (p !== '/api/health/parity' && p !== '/api/health/revenue-parity')) return next();
    const origJson = res.json.bind(res);
    let sent = false;
    res.json = function (payload) {
      if (sent) return res;
      sent = true;
      const pool = typeof getPool === 'function' ? getPool() : null;
      if (!payload || typeof payload !== 'object' || !hasPool(pool)) return origJson(payload);
      const timeout = new Promise((resolve) => { const t = setTimeout(() => resolve(null), 4000); if (t.unref) t.unref(); });
      Promise.race([computeIntegrityInvariantsV12143b(pool), timeout])
        .then((inv) => origJson(Object.assign({}, payload, { integrityLockV12143b: inv || { ok: false, error: 'TIMEOUT', version: VER_V12143B } })))
        .catch(() => origJson(payload));
      return res;
    };
    return next();
  };
}

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
function mountV12143bDataIntegrityLockRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const samyakV700 = deps.samyakV700 || null;

  app.get('/api/v12143b/integrity/status', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const viewer = classifyCustodianViewerV12143b(req, samyakV700);
    if (viewer.cls !== 'FULL') return res.status(403).json({ ok: false, code: 'INTEGRITY_STATUS_ADMIN_ONLY' });
    const pool = getPool();
    const inv = await computeIntegrityInvariantsV12143b(pool, { force: String(req.query.nocache || '') === '1' }).catch((e) => ({ ok: false, error: String(e && e.message || e).slice(0, 160) }));
    return res.json({
      ok: true,
      version: VER_V12143B,
      flags: {
        SAMYAK_SHEET_TO_PG_REVERSE_SYNC: isSheetToPgReverseSyncEnabledV12143b(),
        SAMYAK_SHEET_TO_PG_NEW_ROWS: isSheetToPgNewRowsEnabledV12143b(),
        SAMYAK_LEGACY_FORM_WEBHOOK: isLegacyFormWebhookEnabledV12143b(),
        SAMYAK_INTEGRITY_GUARD_DISABLED: isIntegrityGuardDisabledV12143b()
      },
      telemetry: TELEMETRY_V12143B,
      invariants: inv
    });
  });

  app.get('/api/v12143b/integrity/student/:enrolmentId', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const viewer = classifyCustodianViewerV12143b(req, samyakV700);
    if (viewer.cls !== 'FULL') return res.status(403).json({ ok: false, code: 'INTEGRITY_STATUS_ADMIN_ONLY' });
    const pool = getPool();
    const eid = cleanStr(req.params.enrolmentId).toUpperCase();
    const m = await loadCanonicalStudentsV12143b(pool, [eid], { withCertCourse: true }).catch(() => new Map());
    const c = m.get(normEidV12143b(eid)) || null;
    return res.status(c ? 200 : 404).json({ ok: Boolean(c), version: VER_V12143B, enrolmentId: eid, canonical: c });
  });

  setImmediate(() => {
    const pool = getPool();
    if (hasPool(pool) && process.env.DISABLE_BG_WORKERS !== '1') {
      ensureIntegrityGuardV12143b(pool).then((r) => {
        if (r && r.ok) console.log(`[v12.1.43b] integrity guard ${r.disabled ? 'DISABLED by env' : 'ready'} ${(r.created || []).length ? '(created ' + r.created.join(',') + ')' : ''}`);
        else if (r && r.error) console.warn('[v12.1.43b] integrity guard not ensured:', r.error);
      }).catch(() => {});
    }
  });
}

module.exports = {
  VER_V12143B,
  PLACEHOLDER_COURSES_V12143B,
  PLACEHOLDER_NAMES_V12143B,
  isPlaceholderCourseV12143b,
  isPlaceholderNameV12143b,
  firstRealCourseV12143b,
  isSheetToPgReverseSyncEnabledV12143b,
  isSheetToPgNewRowsEnabledV12143b,
  isLegacyFormWebhookEnabledV12143b,
  legacyFormRetiredPayloadV12143b,
  recordV12143b,
  overlayErrorsLastHourV12169,
  TELEMETRY_V12143B,
  INTEGRITY_GUARD_DDL_V12143B,
  applyIntegrityGuardDdlV12143b,
  ensureIntegrityGuardV12143b,
  validateAdmissionWriteV12143b,
  findDuplicateReceiptOrUtrV12143b,
  duplicate400PayloadV12143b,
  matchAdmissionWriteRouteV12143b,
  validateCorrectionWriteV12143b,
  isSanityProbeRequestV12143b,
  createAdmissionWriteGateMiddlewareV12143b,
  classifyCustodianViewerV12143b,
  stripCustodianDeepV12143b,
  filterCustodianOwnDeepV12143b,
  createCustodianRbacMiddlewareV12143b,
  feeIntegrityV12143b,
  loadCanonicalStudentsV12143b,
  applyCanonicalToStudentObjV12143b,
  overlayPayloadV12143b,
  createCanonicalOverlayMiddlewareV12143b,
  resolveCanonicalCertCourseV12143b,
  courseMissing409PayloadV12143b,
  computeIntegrityInvariantsV12143b,
  createParityInvariantsMiddlewareV12143b,
  mountV12143bDataIntegrityLockRoutes
};
