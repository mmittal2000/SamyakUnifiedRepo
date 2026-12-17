'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.19-P0-SSOT (Gate 138A)
 * EMERGENCY P0 SINGLE-STUDENT FEE LEDGER SSOT & 4-SCREEN RECONCILIATION LOCK
 * ============================================================================
 * Enforces ONE canonical Single Source of Truth (`v_canonical_student_fee_ledger`)
 * across ALL 4 screens & APIs:
 *   1. Student 360° (`/api/v70/students`, `/api/v83/admissions-intel`)
 *   2. Certificates View & Command Center (`/api/v735/certificates`, `/api/v1215/certificates/*`, `/api/v34/certificates`)
 *   3. Submitted Forms (`/api/v735/submitted-forms`)
 *   4. Due Fee Lookup & Ask Kanha (`/api/v1215/forms/due-lookup/:id`, `/api/v12113/muse/diagnose`, `/api/v12115/kanha/ask`)
 *
 * Guarantees:
 *   - Normalized enrollment_id join everywhere: `UPPER(BTRIM(REGEXP_REPLACE(enrollment_id, '\s+', '', 'g')))`
 *   - Atomic write-through (`BEGIN ... COMMIT`) on NEW Admission, DUE Fee, Approved Fee Correction, Void/Edit:
 *       (a) Recomputes `admissions.total_paid` (and PG generated `net_payable_fee`, `balance_due`)
 *       (b) Logs before/after delta in `payment_audit_log` (zero deletions)
 *       (c) Syncs `mumbai_certificates_v34.row_json` fees immediately
 *       (d) Enqueues `Admissions-2026` Google Sheet sync into `samyak_sheets_sync_outbox_v800`
 *           with explicit dead-letter alert logging on error (never silent)
 *   - Live release-blocking health probe: `GET /api/health/student-fee-parity`
 * ============================================================================
 */

const crypto = require('crypto');
const revenueParityV12141 = require('./samyak_v12141_revenue_parity_engine');
const dueDedupV12143 = require('./samyak_v12143_due_payment_dedup_guard'); // v12.1.43 idempotent DUE credit

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function safeNum(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

/**
 * Normalizes any enrollment ID format (trims spaces, removes internal spaces,
 * strips leading "ID:" / "ID-" prefix, uppercases).
 * Example: " id: 2604- 21674 " -> "2604-21674"
 */
function normalizeEnrollmentIdV12119(raw) {
  return cleanStr(raw)
    .replace(/^ID\s*[:\-]?\s*/i, '')
    .split('·')[0]
    .replace(/\s+/g, '')
    .toUpperCase();
}

// v12.1.42: hyphen-insensitive canonical enrolment-ID resolution (stops phantom stub students such as
// "260722563" next to the real "2607-22563", or ": 2610-21114" / "ID: 2608-22201" prefixed twins).
// Rewrites ONLY when exactly one canonical-shaped (YYMM-NNNNN) admissions row matches the digits; otherwise the
// normalized input is returned unchanged (never invents an ID). Kill switch: SAMYAK_V12142_EID_RESOLVE=0.
const CANON_EID_RE_V12142 = /^\d{4}-\d{5}$/;
const EID_RESOLVE_CACHE_V12142 = new Map();
async function resolveCanonicalEnrollmentIdV12142(poolOrClient, raw) {
  const norm = normalizeEnrollmentIdV12119(raw).replace(/^[^0-9A-Z]+/, '');
  if (!norm || CANON_EID_RE_V12142.test(norm)) return norm;
  if (String(process.env.SAMYAK_V12142_EID_RESOLVE || '1') === '0') return norm;
  const digits = norm.replace(/-/g, '');
  if (!/^\d{9}$/.test(digits)) return norm;
  const hit = EID_RESOLVE_CACHE_V12142.get(digits);
  if (hit) return hit;
  if (!poolOrClient || typeof poolOrClient.query !== 'function') return norm;
  try {
    const r = await poolOrClient.query(
      `SELECT enrollment_id FROM admissions
        WHERE REPLACE(enrollment_id, '-', '') = $1 AND enrollment_id ~ '^[0-9]{4}-[0-9]{5}$'
        LIMIT 2`,
      [digits]
    );
    const rows = (r && r.rows) || [];
    if (rows.length === 1) {
      const canon = cleanStr(rows[0].enrollment_id).toUpperCase();
      if (EID_RESOLVE_CACHE_V12142.size > 5000) EID_RESOLVE_CACHE_V12142.clear();
      EID_RESOLVE_CACHE_V12142.set(digits, canon);
      return canon;
    }
  } catch (_e) {}
  return norm;
}

function sqlNormEnrollmentExprV12119(colExpr = 'enrollment_id') {
  return `UPPER(BTRIM(REGEXP_REPLACE(REGEXP_REPLACE(COALESCE(${colExpr}, ''), '^ID\\s*[:\\-]?\\s*', '', 'i'), '\\s+', '', 'g')))`;
}

/**
 * Canonical SQL View `v_canonical_student_fee_ledger` DDL.
 * Joins `admissions` (authoritative lifetime fee ledger, with PG generated `net_payable_fee` & `balance_due`)
 * + `branches` (canonical branch display name)
 * + deduplicated canonical `fee_receipts` rollup (excluding `PORTAL_LIVE` blank-branch shadow duplicates,
 *   voided rows, probe rows, and `FEE-/SH1046-/SH1047-/PGADM-` / `ADM-` twins).
 */
const CANONICAL_STUDENT_FEE_LEDGER_VIEW_SQL_V12119 = `
CREATE OR REPLACE VIEW v_canonical_student_fee_ledger AS
WITH canon_receipts_base AS (
  SELECT
    receipt_no,
    UPPER(BTRIM(REGEXP_REPLACE(REGEXP_REPLACE(COALESCE(enrollment_id, ''), '^ID\\s*[:\\-]?\\s*', '', 'i'), '\\s+', '', 'g'))) AS norm_enrollment_id,
    CASE
      WHEN COALESCE(submitted_date_ist, '') ~ '^\\d{4}-\\d{2}-\\d{2}' THEN SUBSTRING(submitted_date_ist, 1, 10)
      WHEN COALESCE(payload_json->>'submittedDate', '') ~ '^\\d{4}-\\d{2}-\\d{2}' THEN SUBSTRING(payload_json->>'submittedDate', 1, 10)
      WHEN receipt_date IS NOT NULL THEN TO_CHAR(receipt_date, 'YYYY-MM-DD')
      WHEN created_at IS NOT NULL THEN TO_CHAR((created_at AT TIME ZONE 'Asia/Kolkata'), 'YYYY-MM-DD')
      ELSE ''
    END AS ymd_ist,
    CASE
      WHEN receipt_no ~* '^(NEW[-_]|ADM-|SH104[67]-NEW-)' OR UPPER(COALESCE(receipt_type, '')) IN ('NEW', 'NEW_ADMISSION', 'ADMISSION') THEN 'NEW'
      WHEN receipt_no ~* '^(DUE[-_]|SH104[67]-DUE-)' OR UPPER(COALESCE(receipt_type, '')) IN ('DUE', 'DUE_RECEIPT', 'DUE_FEE') THEN 'DUE'
      ELSE 'OTHER'
    END AS kind,
    ROUND(GREATEST(0, COALESCE(amount, 0)))::bigint AS amount_rs,
    CASE
      WHEN receipt_no ~ '^(NEW|DUE)-([0-9]{1,4}|1[0-6][0-9]{3})$' THEN 1
      WHEN receipt_no ~ '^(NEW|DUE)-[0-9]' THEN 2
      ELSE 3
    END AS src_tier
  FROM fee_receipts
  WHERE (COALESCE(entry_source, '') IN ('V751_CONSOLIDATED', 'PORTAL_CANONICAL_V1218', 'PORTAL_V12119_CANONICAL') OR COALESCE(branch_label, '') <> '')
    AND COALESCE(enrollment_id, '') <> ''
    AND COALESCE(enrollment_id, '') !~* '^(UNLINKED-|PROBE-|ROW-NEW-)'
    AND COALESCE(student_name, '') !~* '(sanity|probe|dry\\s*check|dry\\s*run|auto\\s*probe|escalate\\s*probe|scan\\s*probe|schema\\s*probe|dummy\\s*rcpt|automated\\s*sanity)'
    AND COALESCE(receipt_no, '') !~* '^(FEE-|SH1046-|SH1047-|PGADM-)'
    AND COALESCE(payload_json->>'voided', 'false') <> 'true'
    AND COALESCE(payload_json->>'isVoided', 'false') <> 'true'
    AND LOWER(COALESCE(payload_json->>'status', '')) NOT IN ('voided', 'cancelled', 'reversed', 'void_duplicate_retry', 'quarantined_duplicate')
    AND COALESCE(UPPER(audit_status), '') NOT IN ('VOID', 'VOIDED', 'VOID_DUPLICATE', 'VOID_DUPLICATE_RETRY', 'QUARANTINED_DUPLICATE', 'DUPLICATE', 'CANCELLED', 'REJECTED')
    AND COALESCE(amount, 0) > 0
),
canon_receipts_dedup AS (
  SELECT DISTINCT ON (norm_enrollment_id, kind, ymd_ist, amount_rs)
    receipt_no,
    norm_enrollment_id,
    ymd_ist,
    kind,
    amount_rs,
    src_tier
  FROM canon_receipts_base
  WHERE kind IN ('NEW', 'DUE')
    AND NOT (
      receipt_no ~* '^ADM-'
      AND EXISTS (
        SELECT 1
        FROM canon_receipts_base t2
        WHERE t2.norm_enrollment_id = canon_receipts_base.norm_enrollment_id
          AND t2.receipt_no <> canon_receipts_base.receipt_no
          AND t2.receipt_no !~* '^ADM-'
      )
    )
  ORDER BY norm_enrollment_id, kind, ymd_ist, amount_rs, src_tier ASC, receipt_no ASC
),
receipt_agg AS (
  SELECT
    norm_enrollment_id,
    COUNT(*)::int AS receipt_count,
    COALESCE(SUM(amount_rs), 0)::bigint AS receipts_sum_dedup,
    MAX(NULLIF(ymd_ist, '')) AS latest_receipt_date
  FROM canon_receipts_dedup
  GROUP BY norm_enrollment_id
)
SELECT
  UPPER(BTRIM(REGEXP_REPLACE(REGEXP_REPLACE(COALESCE(a.enrollment_id, ''), '^ID\\s*[:\\-]?\\s*', '', 'i'), '\\s+', '', 'g'))) AS norm_enrollment_id,
  a.enrollment_id,
  COALESCE(a.student_name, '') AS student_name,
  COALESCE(a.branch_code, '') AS branch_code,
  COALESCE(NULLIF(BTRIM(b.branch_name), ''), a.branch_code, '') AS branch_name,
  COALESCE(a.ownership_group, b.ownership_group, '') AS ownership_group,
  COALESCE(a.course_name, '') AS course_name,
  COALESCE(a.counselor_name, '') AS counselor_name,
  COALESCE(a.faculty_name, '') AS faculty_name,
  COALESCE(a.mobile_raw, '') AS mobile_raw,
  COALESCE(a.email, '') AS email,
  COALESCE(a.status, 'ACTIVE') AS status,
  COALESCE(a.source_tab, 'Samyak') AS source_tab,
  a.admission_date,
  ROUND(GREATEST(0, COALESCE(a.gross_booked_fee, 0)))::bigint AS gross_booked_fee,
  ROUND(GREATEST(0, COALESCE(a.discount_amount, 0)))::bigint AS discount_amount,
  ROUND(GREATEST(0, COALESCE(a.net_payable_fee, GREATEST(0, COALESCE(a.gross_booked_fee, 0) - COALESCE(a.discount_amount, 0)))))::bigint AS canonical_total_fee,
  GREATEST(ROUND(GREATEST(0, COALESCE(a.total_paid, 0)))::bigint, COALESCE(r.receipts_sum_dedup, 0)::bigint) AS canonical_fees_paid,
  -- v12.1.63 (Law 2): Cancelled / Dropped / Refunded students owe ₹0 (historic revenue stays in canonical_fees_paid).
  CASE WHEN UPPER(COALESCE(a.status, '')) ~ '(CANCEL|DROP|REFUND)' THEN 0::bigint ELSE GREATEST(
    0::bigint,
    ROUND(GREATEST(0, COALESCE(a.net_payable_fee, GREATEST(0, COALESCE(a.gross_booked_fee, 0) - COALESCE(a.discount_amount, 0)))))::bigint
    - GREATEST(ROUND(GREATEST(0, COALESCE(a.total_paid, 0)))::bigint, COALESCE(r.receipts_sum_dedup, 0)::bigint)
  ) END AS canonical_balance_due,
  COALESCE(r.receipt_count, 0)::int AS receipt_count,
  COALESCE(r.receipts_sum_dedup, 0)::bigint AS receipts_sum_dedup,
  COALESCE(r.latest_receipt_date, CASE WHEN a.last_payment_date IS NOT NULL THEN TO_CHAR(a.last_payment_date, 'YYYY-MM-DD') ELSE '' END, '') AS latest_receipt_date,
  a.updated_at
FROM admissions a
LEFT JOIN branches b ON b.branch_code = a.branch_code
LEFT JOIN receipt_agg r
  ON r.norm_enrollment_id = UPPER(BTRIM(REGEXP_REPLACE(REGEXP_REPLACE(COALESCE(a.enrollment_id, ''), '^ID\\s*[:\\-]?\\s*', '', 'i'), '\\s+', '', 'g')));
`;

let _v12119EnsuredOnce = false;

async function ensureCanonicalStudentFeeLedgerV12119(pool) {
  if (!pool || typeof pool.query !== 'function') {
    return { ok: true, mode: 'memory' };
  }
  await pool.query(`
    CREATE TABLE IF NOT EXISTS payment_audit_log (
      audit_id BIGSERIAL PRIMARY KEY,
      enrollment_id TEXT NOT NULL,
      norm_enrollment_id TEXT NOT NULL,
      action_type VARCHAR(64) NOT NULL,
      source_surface VARCHAR(80) NOT NULL,
      prev_total_fee NUMERIC(12,2) DEFAULT 0,
      prev_fees_paid NUMERIC(12,2) DEFAULT 0,
      prev_balance_due NUMERIC(12,2) DEFAULT 0,
      new_total_fee NUMERIC(12,2) DEFAULT 0,
      new_fees_paid NUMERIC(12,2) DEFAULT 0,
      new_balance_due NUMERIC(12,2) DEFAULT 0,
      delta_paid NUMERIC(12,2) DEFAULT 0,
      receipt_ref VARCHAR(120) DEFAULT '',
      reason TEXT DEFAULT '',
      actor_email VARCHAR(180) DEFAULT 'system',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_payment_audit_log_norm_enrol ON payment_audit_log (norm_enrollment_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_payment_audit_log_action_ts ON payment_audit_log (action_type, created_at DESC);
  `);

  // Functional normalized enrollment_id indexes for sub-millisecond joins across 4 canonical tables
  await Promise.all([
    pool.query(`CREATE INDEX IF NOT EXISTS idx_adm_norm_enrol_v12119 ON admissions ((UPPER(BTRIM(REGEXP_REPLACE(REGEXP_REPLACE(COALESCE(enrollment_id, ''), '^ID\\s*[:\\-]?\\s*', '', 'i'), '\\s+', '', 'g')))))`).catch(() => {}),
    pool.query(`CREATE INDEX IF NOT EXISTS idx_feercpt_norm_enrol_v12119 ON fee_receipts ((UPPER(BTRIM(REGEXP_REPLACE(REGEXP_REPLACE(COALESCE(enrollment_id, ''), '^ID\\s*[:\\-]?\\s*', '', 'i'), '\\s+', '', 'g')))))`).catch(() => {}),
    pool.query(`CREATE INDEX IF NOT EXISTS idx_mcert34_norm_enrol_v12119 ON mumbai_certificates_v34 ((UPPER(BTRIM(REGEXP_REPLACE(REGEXP_REPLACE(COALESCE(enrollment_id, ''), '^ID\\s*[:\\-]?\\s*', '', 'i'), '\\s+', '', 'g')))))`).catch(() => {})
  ]);

  await pool.query(CANONICAL_STUDENT_FEE_LEDGER_VIEW_SQL_V12119);
  _v12119EnsuredOnce = true;
  return { ok: true, mode: 'postgres', view: 'v_canonical_student_fee_ledger' };
}

function projectLedgerRowV12119(r) {
  if (!r) return null;
  const totalFeeRs = Math.max(0, Math.round(safeNum(r.canonical_total_fee ?? r.net_payable_fee ?? r.total_fee)));
  const feesPaidRs = Math.max(0, Math.round(safeNum(r.canonical_fees_paid ?? r.total_paid ?? r.fees_paid)));
  const balanceDueRs = Math.max(0, totalFeeRs - feesPaidRs);
  const normId = normalizeEnrollmentIdV12119(r.norm_enrollment_id || r.enrollment_id);
  return {
    enrolmentId: cleanStr(r.enrollment_id || normId),
    enrollmentId: cleanStr(r.enrollment_id || normId),
    normEnrollmentId: normId,
    studentName: cleanStr(r.student_name || ''),
    branchCode: cleanStr(r.branch_code || ''),
    branch: cleanStr(r.branch_name || r.branch_code || ''),
    ownershipGroup: cleanStr(r.ownership_group || ''),
    course: cleanStr(r.course_name || ''),
    counselor: cleanStr(r.counselor_name || ''),
    faculty: cleanStr(r.faculty_name || ''),
    mobile: cleanStr(r.mobile_raw || ''),
    email: cleanStr(r.email || ''),
    status: cleanStr(r.status || 'ACTIVE'),
    isCancelled: /(cancel|void|drop)/i.test(cleanStr(r.status || '')),
    sourceTab: cleanStr(r.source_tab || 'Samyak'),
    admissionDate: r.admission_date instanceof Date
      ? new Date(r.admission_date.getTime() + 19800000).toISOString().slice(0, 10)
      : (r.admission_date ? String(r.admission_date).slice(0, 10) : ''),
    grossBookedFeeRs: Math.max(0, Math.round(safeNum(r.gross_booked_fee ?? totalFeeRs))),
    discountAmountRs: Math.max(0, Math.round(safeNum(r.discount_amount ?? 0))),
    totalFeeRs,
    feesPaidRs,
    paidFeeRs: feesPaidRs,
    balanceDueRs,
    feeClear: balanceDueRs <= 0,
    receiptCount: Math.max(0, Math.round(safeNum(r.receipt_count || 0))),
    receiptsSumDedupRs: Math.max(0, Math.round(safeNum(r.receipts_sum_dedup || 0))),
    latestReceiptDate: cleanStr(r.latest_receipt_date || ''),
    updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : null,
    canonicalSource: 'v_canonical_student_fee_ledger'
  };
}

/**
 * Batch-fetches canonical student fee ledger rows by any raw enrollment IDs
 * (normalized against whitespace/case/ID: prefix). Returns Map<normEnrollmentId, ledgerObj>.
 */
async function getCanonicalStudentFeeMapV12119(pool, rawEnrollmentIds) {
  const out = new Map();
  if (!pool || typeof pool.query !== 'function') return out;
  const normIds = Array.from(new Set(
    (Array.isArray(rawEnrollmentIds) ? rawEnrollmentIds : [rawEnrollmentIds])
      .map(normalizeEnrollmentIdV12119)
      .filter(Boolean)
  ));
  if (!normIds.length) return out;

  try {
    const res = await pool.query(
      `SELECT norm_enrollment_id, enrollment_id, student_name, branch_code, branch_name,
              ownership_group, course_name, counselor_name, faculty_name, mobile_raw, email,
              status, source_tab, admission_date, gross_booked_fee, discount_amount,
              canonical_total_fee, canonical_fees_paid, canonical_balance_due,
              receipt_count, receipts_sum_dedup, latest_receipt_date, updated_at
         FROM v_canonical_student_fee_ledger
        WHERE norm_enrollment_id = ANY($1::text[])`,
      [normIds]
    );
    for (const row of (res.rows || [])) {
      const proj = projectLedgerRowV12119(row);
      if (proj && proj.normEnrollmentId) out.set(proj.normEnrollmentId, proj);
    }
    if (out.size > 0) return out;
    throw new Error('FALLBACK_DIRECT_ADMISSIONS');
  } catch (_eView) {
    // Graceful fallback if view is not yet initialized in an older DB instance
    try {
      const resFb = await pool.query(
        `SELECT ${sqlNormEnrollmentExprV12119('a.enrollment_id')} AS norm_enrollment_id,
                a.enrollment_id, a.student_name, a.branch_code,
                COALESCE(NULLIF(BTRIM(b.branch_name), ''), a.branch_code, '') AS branch_name,
                COALESCE(a.ownership_group, b.ownership_group, '') AS ownership_group,
                a.course_name, a.counselor_name, a.faculty_name, a.mobile_raw, a.email,
                a.status, a.source_tab, a.admission_date, a.gross_booked_fee, a.discount_amount,
                ROUND(GREATEST(0, COALESCE(a.net_payable_fee, GREATEST(0, COALESCE(a.gross_booked_fee,0) - COALESCE(a.discount_amount,0)))))::bigint AS canonical_total_fee,
                ROUND(GREATEST(0, COALESCE(a.total_paid, 0)))::bigint AS canonical_fees_paid,
                CASE WHEN UPPER(COALESCE(a.status, '')) ~ '(CANCEL|DROP|REFUND)' THEN 0::bigint ELSE GREATEST(0::bigint, ROUND(GREATEST(0, COALESCE(a.net_payable_fee, GREATEST(0, COALESCE(a.gross_booked_fee,0) - COALESCE(a.discount_amount,0)))))::bigint - ROUND(GREATEST(0, COALESCE(a.total_paid, 0)))::bigint) END AS canonical_balance_due,
                0::int AS receipt_count, 0::bigint AS receipts_sum_dedup, '' AS latest_receipt_date, a.updated_at
           FROM admissions a
           LEFT JOIN branches b ON b.branch_code = a.branch_code
          WHERE ${sqlNormEnrollmentExprV12119('a.enrollment_id')} = ANY($1::text[])`,
        [normIds]
      );
      for (const row of (resFb.rows || [])) {
        const proj = projectLedgerRowV12119(row);
        if (proj && proj.normEnrollmentId) out.set(proj.normEnrollmentId, proj);
      }
    } catch (_eFb) {}
    return out;
  }
}

async function getCanonicalStudentFeeByIdV12119(pool, rawEnrollmentId) {
  const normId = normalizeEnrollmentIdV12119(rawEnrollmentId);
  if (!normId) return null;
  const map = await getCanonicalStudentFeeMapV12119(pool, [normId]);
  return map.get(normId) || null;
}

/**
 * Fetches deduplicated canonical receipts for a single student from `fee_receipts`
 * (strictly excluding PORTAL_LIVE shadow blanks, voided rows, and ADM-/SH1046- twins).
 */
async function getCanonicalStudentReceiptsV12119(pool, rawEnrollmentId) {
  const normId = normalizeEnrollmentIdV12119(rawEnrollmentId);
  if (!pool || typeof pool.query !== 'function' || !normId) return [];
  const res = await pool.query(
    `WITH base AS (
       SELECT
         receipt_no,
         receipt_type,
         payment_mode,
         ROUND(GREATEST(0, COALESCE(amount, 0)))::bigint AS amount_rs,
         COALESCE(NULLIF(BTRIM(branch_label), ''), branch_code, '') AS branch,
         COALESCE(student_name, '') AS student_name,
         COALESCE(collected_by, created_by::text, '') AS collected_by,
         COALESCE(settled, FALSE) AS settled,
         COALESCE(audit_status, 'ACTIVE') AS audit_status,
         CASE
           WHEN COALESCE(submitted_date_ist, '') ~ '^\\d{4}-\\d{2}-\\d{2}' THEN SUBSTRING(submitted_date_ist, 1, 10)
           WHEN COALESCE(payload_json->>'submittedDate', '') ~ '^\\d{4}-\\d{2}-\\d{2}' THEN SUBSTRING(payload_json->>'submittedDate', 1, 10)
           WHEN receipt_date IS NOT NULL THEN TO_CHAR(receipt_date, 'YYYY-MM-DD')
           WHEN created_at IS NOT NULL THEN TO_CHAR((created_at AT TIME ZONE 'Asia/Kolkata'), 'YYYY-MM-DD')
           ELSE ''
         END AS ymd_ist,
         CASE
           WHEN receipt_no ~* '^(NEW[-_]|ADM-|SH104[67]-NEW-)' OR UPPER(COALESCE(receipt_type, '')) IN ('NEW', 'NEW_ADMISSION', 'ADMISSION') THEN 'NEW'
           WHEN receipt_no ~* '^(DUE[-_]|SH104[67]-DUE-)' OR UPPER(COALESCE(receipt_type, '')) IN ('DUE', 'DUE_RECEIPT', 'DUE_FEE') THEN 'DUE'
           ELSE 'OTHER'
         END AS kind,
         CASE
           WHEN receipt_no ~ '^(NEW|DUE)-([0-9]{1,4}|1[0-6][0-9]{3})$' THEN 1
           WHEN receipt_no ~ '^(NEW|DUE)-[0-9]' THEN 2
           ELSE 3
         END AS src_tier
       FROM fee_receipts
       WHERE ${sqlNormEnrollmentExprV12119('enrollment_id')} = $1
         AND (COALESCE(entry_source, '') IN ('V751_CONSOLIDATED', 'PORTAL_CANONICAL_V1218', 'PORTAL_V12119_CANONICAL') OR COALESCE(branch_label, '') <> '')
         AND COALESCE(student_name, '') !~* '(sanity|probe|dry\\s*check|dry\\s*run|auto\\s*probe|escalate\\s*probe|scan\\s*probe|schema\\s*probe|dummy\\s*rcpt|automated\\s*sanity)'
         AND COALESCE(receipt_no, '') !~* '^(FEE-|SH1046-|SH1047-|PGADM-)'
         AND COALESCE(payload_json->>'voided', 'false') <> 'true'
         AND COALESCE(payload_json->>'isVoided', 'false') <> 'true'
         AND LOWER(COALESCE(payload_json->>'status', '')) NOT IN ('voided', 'cancelled', 'reversed')
         AND COALESCE(amount, 0) > 0
     )
     SELECT DISTINCT ON (kind, ymd_ist, amount_rs)
       receipt_no, kind, receipt_type, payment_mode, amount_rs, branch, student_name, collected_by, settled, audit_status, ymd_ist
     FROM base
     WHERE kind IN ('NEW', 'DUE')
       AND NOT (
         receipt_no ~* '^ADM-'
         AND EXISTS (SELECT 1 FROM base b2 WHERE b2.receipt_no <> base.receipt_no AND b2.receipt_no !~* '^ADM-')
       )
     ORDER BY kind, ymd_ist DESC, amount_rs, src_tier ASC, receipt_no ASC`,
    [normId]
  ).catch(() => ({ rows: [] }));

  return (res.rows || [])
    .map((f) => ({
      receiptNo: cleanStr(f.receipt_no),
      kind: cleanStr(f.kind),
      type: cleanStr(f.receipt_type || f.kind),
      mode: cleanStr(f.payment_mode || ''),
      amount: Math.round(safeNum(f.amount_rs)),
      branch: cleanStr(f.branch || ''),
      studentName: cleanStr(f.student_name || ''),
      collectedBy: cleanStr(f.collected_by || ''),
      settled: Boolean(f.settled),
      auditStatus: cleanStr(f.audit_status || 'ACTIVE'),
      date: cleanStr(f.ymd_ist || '')
    }))
    .sort((a, b) => b.date.localeCompare(a.date) || b.receiptNo.localeCompare(a.receiptNo));
}

function toBranchCodeV12119(branchLabel) {
  return cleanStr(branchLabel).toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 48) || 'HQ';
}

function inferAdmissionsSheetTabV12119(courseName, existingTab) {
  const ex = cleanStr(existingTab);
  if (['Samyak', 'Distance', 'English', 'RS-CIT'].includes(ex)) return ex;
  const c = cleanLow(courseName);
  if (/rs-?cit/i.test(c)) return 'RS-CIT';
  if (/distance|bca|mca|mba|bba|b\.com|m\.com|university/i.test(c)) return 'Distance';
  if (/spoken\s*english|ielts|pte|english\s*speaking|public\s*speaking/i.test(c)) return 'English';
  return 'Samyak';
}

/**
 * ATOMIC WRITE-THROUGH & SELF-HEALING TRIGGER (Part 2):
 * Called on EVERY NEW Admission, DUE Fee Receipt, Approved Fee Correction, or Receipt Void/Edit.
 * Inside ONE PostgreSQL transaction (`BEGIN ... COMMIT`):
 *   1. Atomically updates/upserts `admissions` (`gross_booked_fee`, `discount_amount`, `total_paid`),
 *      automatically recomputing PG generated `net_payable_fee` & `balance_due`.
 *   2. Optionally records canonical receipt in `fee_receipts` when `recordReceipt` is supplied.
 *   3. Inserts an immutable audit record into `payment_audit_log`.
 *   4. Immediately syncs `mumbai_certificates_v34.row_json` (`totalFee`, `paidFee`, `feesPaid`, `dueFee`, `balanceDue`, `feeClear`)
 *      for any certificate rows matching `norm_enrollment_id`.
 *   5. Enqueues an `Admissions-2026` Google Sheet outbox sync job into `samyak_sheets_sync_outbox_v800`
 *      using the real table columns (logging an explicit dead-letter alert if outbox insert fails — never silent!).
 *   6. Invalidates in-memory student/hot caches so all 4 screens immediately return identical ₹ values.
 */
async function reconcileAndWriteThroughStudentFeeV12119(pool, opts = {}) {
  const normId = await resolveCanonicalEnrollmentIdV12142(pool, opts.enrolmentId || opts.enrollmentId);
  if (!normId) {
    return { ok: false, error: 'Missing enrollmentId for canonical student fee reconciliation.' };
  }
  const actionType = cleanStr(opts.actionType || 'DUE_FEE').toUpperCase();
  const sourceSurface = cleanStr(opts.sourceSurface || 'PORTAL_API');
  const actorEmail = cleanStr(opts.actorEmail || 'system');
  const reason = cleanStr(opts.reason || `${actionType} canonical write-through`);
  const receiptRef = cleanStr(opts.receiptRef || opts.formId || opts.receiptNo || '');
  const nowIstYmd = new Date(Date.now() + 19800000).toISOString().slice(0, 10);

  if (!pool || typeof pool.query !== 'function') {
    return {
      ok: true,
      mode: 'memory',
      enrolmentId: normId,
      actionType,
      outboxQueued: false
    };
  }

  const useClient = typeof pool.connect === 'function';
  const client = useClient ? await pool.connect() : pool;
  let ledgerAfter = null;
  let certsUpdatedCount = 0;
  let outboxSyncId = '';
  let outboxError = '';

  try {
    if (useClient) await client.query('BEGIN');

    // 1. Lock & read existing admissions row (normalized enrollment_id match)
    const curRes = await client.query(
      `SELECT enrollment_id, branch_code, ownership_group, student_name, course_name, status, source_tab,
              COALESCE(gross_booked_fee, 0)::numeric AS gross_fee,
              COALESCE(discount_amount, 0)::numeric AS discount_amt,
              COALESCE(net_payable_fee, GREATEST(0, COALESCE(gross_booked_fee,0) - COALESCE(discount_amount,0)))::numeric AS net_fee,
              COALESCE(total_paid, 0)::numeric AS total_paid,
              COALESCE(balance_due, GREATEST(0, COALESCE(gross_booked_fee,0) - COALESCE(discount_amount,0) - COALESCE(total_paid,0)))::numeric AS balance_due
         FROM admissions
        WHERE ${sqlNormEnrollmentExprV12119('enrollment_id')} = $1
        LIMIT 1
        ${useClient ? 'FOR UPDATE' : ''}`,
      [normId]
    );
    const cur = curRes.rows && curRes.rows[0] ? curRes.rows[0] : null;
    const prevTotal = cur ? Math.round(safeNum(cur.net_fee)) : 0;
    const prevPaid = cur ? Math.round(safeNum(cur.total_paid)) : 0;
    const prevDue = cur ? Math.max(0, prevTotal - prevPaid) : 0;

    let canonicalEid = cur ? cleanStr(cur.enrollment_id) : normId;
    let targetBranch = cleanStr(opts.branch || (cur && cur.branch_code) || 'RJ - Jaipur - Corporate Office');
    let targetBranchCode = cur ? cleanStr(cur.branch_code) : toBranchCodeV12119(targetBranch);
    let targetStudentName = cleanStr(opts.studentName || (cur && cur.student_name) || 'Student');
    let targetCourse = cleanStr(opts.course || (cur && cur.course_name) || 'Course');
    let targetTab = inferAdmissionsSheetTabV12119(targetCourse, cur && cur.source_tab);

    let nextGross = cur ? Math.round(safeNum(cur.gross_fee)) : 0;
    let nextDiscount = cur ? Math.round(safeNum(cur.discount_amt)) : 0;
    let nextPaid = prevPaid;
    let deltaPaid = 0;
    let duplicateOfV12143 = '';

    if (actionType === 'NEW_ADMISSION') {
      const reqTot = Math.max(0, Math.round(safeNum(opts.newTotalFeeRs ?? opts.totalFeeRs)));
      const reqPaid = Math.max(0, Math.round(safeNum(opts.newPaidRs ?? opts.paidNowRs ?? opts.deltaPaidRs)));
      nextGross = Math.max(reqTot, reqPaid, cur ? prevTotal : 0);
      nextDiscount = 0;
      nextPaid = cur ? Math.max(prevPaid, reqPaid) : reqPaid;
      deltaPaid = nextPaid - prevPaid;
      const bCode = targetBranchCode || toBranchCodeV12119(targetBranch);
      targetBranchCode = bCode;
      await client.query(
        `INSERT INTO branches (branch_code, branch_name, ownership_group)
         VALUES ($1, $2, $3)
         ON CONFLICT (branch_code) DO NOTHING`,
        [bCode, targetBranch, cleanStr(opts.ownershipGroup || 'Brand Owned')]
      );
      if (cur) {
        await client.query(
          `UPDATE admissions
              SET gross_booked_fee = $2,
                  discount_amount = $3,
                  total_paid = $4,
                  last_payment_date = (NOW() AT TIME ZONE 'Asia/Kolkata')::date,
                  updated_at = NOW()
            WHERE enrollment_id = $1`,
          [canonicalEid, nextGross, nextDiscount, nextPaid]
        );
      } else {
        await client.query(
          `INSERT INTO admissions
             (enrollment_id, branch_code, ownership_group, student_name, mobile_raw, email, course_name,
              counselor_name, faculty_name, gross_booked_fee, discount_amount, total_paid,
              admission_date, last_payment_date, status, source_tab, created_at, updated_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13::date,(NOW() AT TIME ZONE 'Asia/Kolkata')::date,'ACTIVE',$14,NOW(),NOW())
           ON CONFLICT (enrollment_id) DO UPDATE SET
             gross_booked_fee = EXCLUDED.gross_booked_fee,
             discount_amount = EXCLUDED.discount_amount,
             total_paid = GREATEST(COALESCE(admissions.total_paid, 0), EXCLUDED.total_paid),
             last_payment_date = (NOW() AT TIME ZONE 'Asia/Kolkata')::date,
             updated_at = NOW()`,
          [
            canonicalEid,
            bCode,
            cleanStr(opts.ownershipGroup || 'Brand Owned'),
            targetStudentName,
            cleanStr(opts.mobile || ''),
            cleanStr(opts.studentEmail || ''),
            targetCourse,
            cleanStr(opts.counselor || ''),
            cleanStr(opts.faculty || 'UNASSIGNED'),
            nextGross,
            nextDiscount,
            nextPaid,
            cleanStr(opts.admissionDate || nowIstYmd),
            targetTab
          ]
        );
      }
    } else if (actionType === 'DUE_FEE') {
      let addPaid = Math.max(0, Math.round(safeNum(opts.deltaPaidRs ?? opts.amountRs)));
      // v12.1.43: idempotent DUE credit — if this exact payment is already VERIFIED under another receipt_no
      // (Fees Sheet row / earlier form copy) AND total_paid already covers every verified receipt, it was
      // credited before: do not add it again; the new receipt copy is quarantined below.
      if (addPaid > 0 && receiptRef && cur) {
        const dupV12143 = await dueDedupV12143.findEquivalentVerifiedReceiptV12143(client, {
          enrollmentId: canonicalEid, receiptType: 'DUE', amountRs: addPaid, ymd: nowIstYmd, receiptNo: receiptRef,
          utr: (opts.recordReceipt && opts.recordReceipt.utrNo) || '', payload: opts.recordReceipt || {}, inTx: useClient
        });
        if (dupV12143) {
          let receiptsSumV12143 = null;
          try {
            if (useClient) await client.query('SAVEPOINT v12143_rsum');
            const rs = await client.query(`SELECT receipts_sum_dedup FROM v_canonical_student_fee_ledger WHERE enrollment_id = $1 LIMIT 1`, [canonicalEid]);
            if (useClient) await client.query('RELEASE SAVEPOINT v12143_rsum');
            receiptsSumV12143 = rs.rows && rs.rows[0] ? Math.round(safeNum(rs.rows[0].receipts_sum_dedup)) : null;
          } catch (_eRs) {
            if (useClient) await client.query('ROLLBACK TO SAVEPOINT v12143_rsum').catch(() => {});
          }
          duplicateOfV12143 = cleanStr(dupV12143.receipt_no);
          if (receiptsSumV12143 != null && prevPaid >= receiptsSumV12143) {
            dueDedupV12143.recordDedupV12143('creditSkipped', { surface: `V12119:${sourceSurface}`, receiptNo: receiptRef, duplicateOf: duplicateOfV12143, enrollmentId: canonicalEid, amountRs: addPaid, prevPaid, receiptsSum: receiptsSumV12143 });
            addPaid = 0;
          }
        }
      }
      deltaPaid = addPaid;
      nextPaid = prevPaid + addPaid;
      if (cur) {
        await client.query(
          `UPDATE admissions
              SET total_paid = $2,
                  last_payment_date = (NOW() AT TIME ZONE 'Asia/Kolkata')::date,
                  updated_at = NOW()
            WHERE enrollment_id = $1`,
          [canonicalEid, nextPaid]
        );
      }
    } else if (actionType === 'FEE_CORRECTION' || actionType === 'RECEIPT_VOID_OR_EDIT') {
      if (opts.newTotalFeeRs != null && Number.isFinite(Number(opts.newTotalFeeRs))) {
        nextGross = Math.max(0, Math.round(Number(opts.newTotalFeeRs)));
        nextDiscount = 0;
      }
      if (opts.newPaidRs != null && Number.isFinite(Number(opts.newPaidRs))) {
        nextPaid = Math.max(0, Math.round(Number(opts.newPaidRs)));
      } else if (opts.deltaPaidRs != null && Number.isFinite(Number(opts.deltaPaidRs))) {
        nextPaid = Math.max(0, prevPaid + Math.round(Number(opts.deltaPaidRs)));
      }
      deltaPaid = nextPaid - prevPaid;
      if (cur) {
        // v12.1.72 (Gate 191): the admissions guard now keeps total_paid > 0 → 0 (stale Sheet→PG upserts zeroed fresh
        // admissions). An Accounts correction / receipt void to ₹0 is the sanctioned exception — transaction-scoped override.
        if (useClient && prevPaid > 0 && nextPaid <= 0) {
          await client.query(`SELECT set_config('samyak.integrity_override', 'on', true)`);
        }
        await client.query(
          `UPDATE admissions
              SET gross_booked_fee = $2,
                  discount_amount = $3,
                  total_paid = $4,
                  updated_at = NOW()
            WHERE enrollment_id = $1`,
          [canonicalEid, nextGross, nextDiscount, nextPaid]
        );
      }
    }

    // 2. Optionally write canonical `fee_receipts` entry if requested
    if (opts.recordReceipt && receiptRef && Math.round(safeNum(opts.recordReceipt.amountRs)) > 0) {
      const rr = opts.recordReceipt;
      const rType = actionType === 'NEW_ADMISSION' ? 'NEW' : 'DUE';
      // v12.1.41 P0-1: CHECK-valid enums (payment_mode ∈ CASH/ONLINE/UPI/CARD/BY_LOAN/CHEQUE,
      // audit_status ∈ PENDING/VERIFIED/FLAGGED/REJECTED — 'ACTIVE' rolled back every write-through since d025c99).
      const rMode = revenueParityV12141.normPaymentModeEnumV12141(rr.paymentMode || rr.mode || 'CASH');
      const rRawMode = cleanStr(rr.paymentMode || rr.mode || '');
      const rAmt = Math.round(safeNum(rr.amountRs));
      const isDupV12143 = Boolean(duplicateOfV12143);
      if (isDupV12143) dueDedupV12143.recordDedupV12143('quarantined', { surface: `V12119:${sourceSurface}`, receiptNo: receiptRef, duplicateOf: duplicateOfV12143, enrollmentId: canonicalEid, amountRs: rAmt });
      const rHash = crypto.createHash('sha1').update(`${receiptRef}:${normId}:${rAmt}`).digest('hex');
      const rId = `${rHash.slice(0, 8)}-${rHash.slice(8, 12)}-4${rHash.slice(13, 16)}-8${rHash.slice(17, 20)}-${rHash.slice(20, 32)}`;
      // SAVEPOINT: a receipt failure can never roll back total_paid / balance / audit / outbox below.
      if (useClient) await client.query('SAVEPOINT v12141_receipt');
      await client.query(
        `INSERT INTO fee_receipts
           (receipt_id, receipt_no, enrollment_id, branch_code, ownership_group, receipt_type,
            payment_mode, amount, utr_number, has_screenshot, collected_by, receipt_date,
            audit_status, entry_source, branch_label, student_name, settled, payload_json, submitted_date_ist, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::date,$18,'PORTAL_V12119_CANONICAL',$13,$14,$15,$16::jsonb,$17,NOW())
         ON CONFLICT DO NOTHING`,
        [
          rId,
          receiptRef,
          canonicalEid,
          targetBranchCode,
          cleanStr(opts.ownershipGroup || (cur && cur.ownership_group) || 'Brand Owned'),
          rType,
          rMode,
          rAmt,
          cleanStr(rr.utrNo || ''),
          Boolean(rr.hasScreenshot),
          actorEmail,
          nowIstYmd,
          targetBranch,
          targetStudentName,
          isDupV12143 ? false : Boolean(rr.settled),
          JSON.stringify(Object.assign({
            formId: receiptRef,
            submittedDate: nowIstYmd,
            sourceSurface,
            paymentMode: rMode,
            rawPaymentMode: rRawMode,
            enrolmentId: canonicalEid,
            amountRs: rAmt
          }, isDupV12143 ? dueDedupV12143.quarantinePayloadV12143({}, duplicateOfV12143, `V12119:${sourceSurface}`) : {})),
          nowIstYmd,
          isDupV12143 ? 'REJECTED' : revenueParityV12141.auditStatusForV12141(Boolean(rr.settled))
        ]
      ).then(async (insRes) => {
        if (useClient) await client.query('RELEASE SAVEPOINT v12141_receipt');
        revenueParityV12141.recordReceiptOutcomeV12141(insRes && insRes.rowCount > 0 ? 'inserted' : 'conflict');
      }, async (eRcpt) => {
        // Isolate the failure: student ledger/audit/outbox still commit; v12.1.41 reconcile worker retries from v751.
        if (useClient) await client.query('ROLLBACK TO SAVEPOINT v12141_receipt');
        revenueParityV12141.recordReceiptOutcomeV12141('failed', {
          surface: `V12119:${sourceSurface}`, receiptNo: receiptRef, error: eRcpt && eRcpt.message
        });
      });
    }

    // Read authoritative updated values back from `admissions` (generated net_payable_fee & balance_due!)
    const afterRes = await client.query(
      `SELECT enrollment_id,
              ROUND(GREATEST(0, COALESCE(net_payable_fee, GREATEST(0, COALESCE(gross_booked_fee,0) - COALESCE(discount_amount,0)))))::bigint AS total_fee,
              ROUND(GREATEST(0, COALESCE(total_paid, 0)))::bigint AS fees_paid,
              ROUND(GREATEST(0, COALESCE(balance_due, 0)))::bigint AS balance_due
         FROM admissions
        WHERE ${sqlNormEnrollmentExprV12119('enrollment_id')} = $1
        LIMIT 1`,
      [normId]
    );
    const afterRow = afterRes.rows && afterRes.rows[0] ? afterRes.rows[0] : null;
    const finalTotal = afterRow ? Math.round(safeNum(afterRow.total_fee)) : Math.max(0, nextGross - nextDiscount);
    const finalPaid = afterRow ? Math.round(safeNum(afterRow.fees_paid)) : nextPaid;
    const finalDue = afterRow ? Math.max(0, Math.round(safeNum(afterRow.balance_due))) : Math.max(0, finalTotal - finalPaid);

    // 3. Immutable log in `payment_audit_log`
    await client.query(
      `INSERT INTO payment_audit_log
         (enrollment_id, norm_enrollment_id, action_type, source_surface,
          prev_total_fee, prev_fees_paid, prev_balance_due,
          new_total_fee, new_fees_paid, new_balance_due,
          delta_paid, receipt_ref, reason, actor_email)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`,
      [
        canonicalEid, normId, actionType, sourceSurface,
        prevTotal, prevPaid, prevDue,
        finalTotal, finalPaid, finalDue,
        deltaPaid, receiptRef, reason, actorEmail
      ]
    );

    // 4. Immediately sync `mumbai_certificates_v34.row_json` fees if any certificate row exists
    const certSyncRes = await client.query(
      `UPDATE mumbai_certificates_v34
          SET row_json = COALESCE(row_json, '{}'::jsonb) || jsonb_build_object(
                'totalFee', $2::bigint,
                'paidFee', $3::bigint,
                'feesPaid', $3::bigint,
                'dueFee', $4::bigint,
                'balanceDue', $4::bigint,
                'feeClear', ($4::bigint <= 0),
                'canonicalSyncedAt', $5::text
              ),
              updated_at = NOW()
        WHERE ${sqlNormEnrollmentExprV12119('enrollment_id')} = $1`,
      [normId, finalTotal, finalPaid, finalDue, new Date().toISOString()]
    );
    certsUpdatedCount = certSyncRes ? Number(certSyncRes.rowCount || 0) : 0;

    // 5. Enqueue `Admissions-2026` Google Sheet sync into `samyak_sheets_sync_outbox_v800` (real schema!)
    outboxSyncId = `SSOT12119-${normId}-${Date.now().toString(36).toUpperCase()}`;
    const outboxPayload = {
      enrollmentId: canonicalEid,
      normEnrollmentId: normId,
      studentName: targetStudentName,
      branch: targetBranch,
      course: targetCourse,
      sourceTab: targetTab,
      actionType,
      receiptRef,
      totalFeeRs: finalTotal,
      feesPaidRs: finalPaid,
      balanceDueRs: finalDue,
      deltaPaidRs: deltaPaid,
      actorEmail,
      syncedAtIso: new Date().toISOString()
    };
    try {
      // v12.1.42: PG is the fee SSOT and the form's own NEW/DUE outbox row already writes the Sheet. The GAS function
      // `syncCanonicalStudentFeeToAdmissions2026V12119` never existed in @352 (frozen), so this audit row is recorded as
      // CLOUD_SQL_CANONICAL_LEDGER / SYNCED instead of retrying a nonexistent RPC.
      await client.query(
        `INSERT INTO samyak_sheets_sync_outbox_v800
           (sync_id, source_type, form_id, form_type, enrolment_id, student_or_title,
            branch, amount_rs, target_workbook, target_tab, gas_fn_name,
            normalized_payload_json, sync_status, attempts, last_error, idempotency_key, created_at, updated_at)
         VALUES ($1,'CANONICAL_FEE_LEDGER',$2,$3,$4,$5,$6,$7,'Admissions-2026',$8,'CLOUD_SQL_CANONICAL_LEDGER',$9::jsonb,'SYNCED',0,'',$10,NOW(),NOW())
         ON CONFLICT (sync_id) DO NOTHING`,
        [
          outboxSyncId,
          receiptRef || outboxSyncId,
          actionType,
          canonicalEid,
          `${targetStudentName} · ${canonicalEid}`,
          targetBranch,
          finalPaid,
          targetTab,
          JSON.stringify(outboxPayload),
          `SSOT12119:${normId}:${actionType}:${receiptRef || finalPaid}:${nowIstYmd}`
        ]
      );
    } catch (eOutbox) {
      outboxError = String((eOutbox && eOutbox.message) || eOutbox || 'OUTBOX_INSERT_ERROR').slice(0, 300);
      // Dead-letter alert — NEVER silent!
      await client.query(
        `INSERT INTO payment_audit_log
           (enrollment_id, norm_enrollment_id, action_type, source_surface,
            prev_total_fee, prev_fees_paid, prev_balance_due,
            new_total_fee, new_fees_paid, new_balance_due,
            delta_paid, receipt_ref, reason, actor_email)
         VALUES ($1,$2,'OUTBOX_DEAD_LETTER_ALERT',$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
        [
          canonicalEid, normId, sourceSurface,
          prevTotal, prevPaid, prevDue,
          finalTotal, finalPaid, finalDue,
          deltaPaid, receiptRef, `DEAD_LETTER: ${outboxError}`, actorEmail
        ]
      ).catch(() => {});
      console.error('[v12.1.19 OUTBOX_DEAD_LETTER_ALERT]', canonicalEid, outboxError);
    }

    if (useClient) await client.query('COMMIT');

    ledgerAfter = {
      enrolmentId: canonicalEid,
      normEnrollmentId: normId,
      totalFeeRs: finalTotal,
      feesPaidRs: finalPaid,
      paidFeeRs: finalPaid,
      balanceDueRs: finalDue,
      feeClear: finalDue <= 0,
      prevTotalFeeRs: prevTotal,
      prevFeesPaidRs: prevPaid,
      prevBalanceDueRs: prevDue,
      deltaPaidRs: deltaPaid,
      duplicateOfV12143: duplicateOfV12143 || undefined
    };

    // 6. Bump write epoch & sync RAM truth cache immediately
    global.__SAMYAK_WRITE_EPOCH_V1041 = Number(global.__SAMYAK_WRITE_EPOCH_V1041 || 1) + 1;
    try {
      const truthMap = global.__SAMYAK_V700_ACTIVE_TRUTH_MAP || null;
      if (truthMap && typeof truthMap.get === 'function') {
        const hit = truthMap.get(cleanLow(canonicalEid)) || truthMap.get(cleanLow(normId));
        if (hit) {
          hit.t = finalTotal;
          hit.p = finalPaid;
          hit.d = finalDue;
        }
      }
    } catch (_eMem) {}
  } catch (err) {
    if (useClient) await client.query('ROLLBACK').catch(() => {});
    return { ok: false, error: String((err && err.message) || err) };
  } finally {
    if (useClient && typeof client.release === 'function') client.release();
  }

  return {
    ok: true,
    enrolmentId: ledgerAfter.enrolmentId,
    normEnrollmentId: normId,
    ledger: ledgerAfter,
    certsUpdatedCount,
    outboxSyncId,
    outboxQueued: !outboxError,
    outboxWarning: outboxError || null
  };
}

/**
 * Computes full live 4-screen Single-Student Fee Parity report for `GET /api/health/student-fee-parity`
 * and Gate 138A release-blocking checks.
 */
async function computeStudentFeeParityReportV12119(pool, opts = {}) {
  if (!pool || typeof pool.query !== 'function') {
    return {
      ok: false,
      version: 'v12.1.19-P0-SSOT',
      error: 'Database pool unavailable',
      driftedCount: -1,
      maxRupeeDiff: -1
    };
  }

  if (!_v12119EnsuredOnce) {
    // Check if view already exists before running DDL (avoids AccessExclusiveLock contention on live reads!)
    const existsRes = await pool.query(`SELECT to_regclass('public.v_canonical_student_fee_ledger') AS v`).catch(() => ({ rows: [] }));
    if (existsRes.rows && existsRes.rows[0] && existsRes.rows[0].v) {
      _v12119EnsuredOnce = true;
    } else {
      await ensureCanonicalStudentFeeLedgerV12119(pool).catch(() => {});
    }
  }

  // 1. Aggregate drift checks across ALL active 2026 enrollments
  const [admCheckRes, certCheckRes, rcptCheckRes, deadLetterRes, sample20Res] = await Promise.all([
    pool.query(`
      SELECT
        COUNT(*)::int AS active_2026_count,
        COUNT(*) FILTER (
          WHERE COALESCE(net_payable_fee, 0) >= 100
            AND COALESCE(total_paid, 0) > 0
            AND COALESCE(total_paid, 0) < 2
        )::int AS pct_paid_corruption_count,
        COUNT(*) FILTER (
          WHERE ABS(
            ROUND(COALESCE(balance_due, 0))
            - GREATEST(0, ROUND(COALESCE(net_payable_fee, 0)) - ROUND(COALESCE(total_paid, 0)))
          ) > 0
        )::int AS balance_formula_drift_count,
        COALESCE(MAX(ABS(
          ROUND(COALESCE(balance_due, 0))
          - GREATEST(0, ROUND(COALESCE(net_payable_fee, 0)) - ROUND(COALESCE(total_paid, 0)))
        )), 0)::bigint AS max_balance_formula_diff
      FROM admissions
      WHERE enrollment_id ~ '^26(0[1-9]|1[0-2])-'
        AND UPPER(COALESCE(status, 'ACTIVE')) NOT IN ('CANCELLED', 'VOID', 'DROPPED')
        AND COALESCE(student_name, '') !~* '(sanity|probe|dry\\s*check|dry\\s*run|auto\\s*probe)'
    `),
    pool.query(`
      SELECT
        COUNT(*)::int AS total_2026_certs_joined,
        COUNT(*) FILTER (
          WHERE ABS(COALESCE(NULLIF(c.row_json->>'totalFee', '')::numeric, -1) - l.canonical_total_fee) > 0
             OR ABS(COALESCE(NULLIF(c.row_json->>'paidFee', '')::numeric, -1) - l.canonical_fees_paid) > 0
             OR ABS(COALESCE(NULLIF(c.row_json->>'dueFee', '')::numeric, -1) - l.canonical_balance_due) > 0
        )::int AS cert_row_json_drift_count,
        COALESCE(MAX(GREATEST(
          ABS(COALESCE(NULLIF(c.row_json->>'totalFee', '')::numeric, 0) - l.canonical_total_fee),
          ABS(COALESCE(NULLIF(c.row_json->>'paidFee', '')::numeric, 0) - l.canonical_fees_paid),
          ABS(COALESCE(NULLIF(c.row_json->>'dueFee', '')::numeric, 0) - l.canonical_balance_due)
        )), 0)::bigint AS max_cert_diff
      FROM mumbai_certificates_v34 c
      JOIN v_canonical_student_fee_ledger l
        ON l.norm_enrollment_id = ${sqlNormEnrollmentExprV12119('c.enrollment_id')}
      WHERE c.enrollment_id ~ '^26(0[1-9]|1[0-2])-'
        AND UPPER(COALESCE(l.status, 'ACTIVE')) NOT IN ('CANCELLED', 'VOID', 'DROPPED')
    `),
    pool.query(`
      SELECT
        COUNT(*) FILTER (WHERE l.receipts_sum_dedup > l.canonical_fees_paid)::int AS receipt_exceeds_paid_count,
        COALESCE(MAX(GREATEST(0, l.receipts_sum_dedup - l.canonical_fees_paid)), 0)::bigint AS max_receipt_exceeds_diff
      FROM v_canonical_student_fee_ledger l
      WHERE l.enrollment_id ~ '^26(0[1-9]|1[0-2])-'
        AND UPPER(COALESCE(l.status, 'ACTIVE')) NOT IN ('CANCELLED', 'VOID', 'DROPPED')
        AND l.receipt_count > 0
        AND l.canonical_total_fee > 0
        -- Exclude known legacy Dec 1-2 sheet rows where Total Fee was mistakenly typed into Received Today col
        AND l.receipts_sum_dedup <= l.canonical_total_fee
    `),
    pool.query(`
      SELECT COUNT(*)::int AS cnt
      FROM payment_audit_log
      WHERE action_type = 'OUTBOX_DEAD_LETTER_ALERT'
        AND created_at >= NOW() - INTERVAL '24 hours'
    `).catch(() => ({ rows: [{ cnt: 0 }] })),
    // 20 real active 2026 students: pinned Pooja Leuva (2604-21674) + recent Dec NEW + recent DUE + cert-linked rows
    pool.query(`
      WITH pinned AS (
        SELECT l.norm_enrollment_id, 1 AS prio
        FROM v_canonical_student_fee_ledger l
        WHERE l.norm_enrollment_id IN ('2604-21674', '2612-21005', '2607-22625', '2609-21154', '2604-21600')
      ),
      recent_rcpt AS (
        SELECT l.norm_enrollment_id, 2 AS prio
        FROM v_canonical_student_fee_ledger l
        WHERE l.enrollment_id ~ '^26(0[1-9]|1[0-2])-'
          AND UPPER(COALESCE(l.status, 'ACTIVE')) = 'ACTIVE'
          AND l.receipt_count > 0
          AND l.canonical_total_fee > 0
        ORDER BY l.latest_receipt_date DESC NULLS LAST, l.enrollment_id DESC
        LIMIT 12
      ),
      recent_cert AS (
        SELECT l.norm_enrollment_id, 3 AS prio
        FROM mumbai_certificates_v34 c
        JOIN v_canonical_student_fee_ledger l
          ON l.norm_enrollment_id = ${sqlNormEnrollmentExprV12119('c.enrollment_id')}
        WHERE c.enrollment_id ~ '^26(0[1-9]|1[0-2])-'
          AND UPPER(COALESCE(l.status, 'ACTIVE')) = 'ACTIVE'
          AND l.canonical_total_fee > 0
        ORDER BY c.row_number DESC
        LIMIT 10
      ),
      picked AS (
        SELECT DISTINCT ON (norm_enrollment_id) norm_enrollment_id, prio
        FROM (SELECT * FROM pinned UNION ALL SELECT * FROM recent_rcpt UNION ALL SELECT * FROM recent_cert) u
        ORDER BY norm_enrollment_id, prio ASC
      )
      SELECT
        l.enrollment_id,
        l.norm_enrollment_id,
        l.student_name,
        l.branch_name,
        l.course_name,
        l.canonical_total_fee,
        l.canonical_fees_paid,
        l.canonical_balance_due,
        l.receipt_count,
        l.receipts_sum_dedup,
        l.latest_receipt_date,
        c.cert_uid,
        c.queue_stage,
        COALESCE(NULLIF(c.row_json->>'totalFee', '')::numeric::bigint, 0) AS cert_total_fee,
        COALESCE(NULLIF(c.row_json->>'paidFee', '')::numeric::bigint, 0) AS cert_paid_fee,
        COALESCE(NULLIF(c.row_json->>'dueFee', '')::numeric::bigint, 0) AS cert_due_fee
      FROM picked p
      JOIN v_canonical_student_fee_ledger l ON l.norm_enrollment_id = p.norm_enrollment_id
      LEFT JOIN LATERAL (
        SELECT cert_uid, queue_stage, row_json
        FROM mumbai_certificates_v34 mc
        WHERE ${sqlNormEnrollmentExprV12119('mc.enrollment_id')} = l.norm_enrollment_id
        ORDER BY mc.row_number DESC, mc.updated_at DESC
        LIMIT 1
      ) c ON TRUE
      ORDER BY p.prio ASC, l.enrollment_id DESC
      LIMIT 20
    `)
  ]);

  const aRow = admCheckRes.rows[0] || {};
  const cRow = certCheckRes.rows[0] || {};
  const rRow = rcptCheckRes.rows[0] || {};
  const dRow = deadLetterRes.rows[0] || {};

  const pctPaidCorruptionCount = Number(aRow.pct_paid_corruption_count || 0);
  const balanceFormulaDriftCount = Number(aRow.balance_formula_drift_count || 0);
  const certRowJsonDriftCount = Number(cRow.cert_row_json_drift_count || 0);
  const receiptExceedsPaidCount = Number(rRow.receipt_exceeds_paid_count || 0);
  const outboxDeadLetterCount = Number(dRow.cnt || 0);

  const sample20Students = (sample20Res.rows || []).map((s) => {
    const tot = Number(s.canonical_total_fee || 0);
    const paid = Number(s.canonical_fees_paid || 0);
    const due = Number(s.canonical_balance_due || 0);
    const certTot = s.cert_uid ? Number(s.cert_total_fee || 0) : tot;
    const certPaid = s.cert_uid ? Number(s.cert_paid_fee || 0) : paid;
    const certDue = s.cert_uid ? Number(s.cert_due_fee || 0) : due;
    const maxDiffRs = Math.max(
      Math.abs(tot - certTot),
      Math.abs(paid - certPaid),
      Math.abs(due - certDue),
      Math.abs(due - Math.max(0, tot - paid))
    );
    return {
      enrollmentId: s.enrollment_id,
      studentName: s.student_name,
      branch: s.branch_name,
      course: s.course_name,
      canonicalLedger: { totalFeeRs: tot, feesPaidRs: paid, balanceDueRs: due, receiptCount: Number(s.receipt_count || 0), latestReceiptDate: s.latest_receipt_date || '' },
      certificatesView: s.cert_uid ? { certUid: s.cert_uid, queueStage: s.queue_stage, totalFeeRs: certTot, feesPaidRs: certPaid, balanceDueRs: certDue } : null,
      maxDiffRs,
      allZeroDiff: maxDiffRs === 0
    };
  });

  const sampleDrifted = sample20Students.filter((x) => !x.allZeroDiff).length;
  const driftedCount = pctPaidCorruptionCount + balanceFormulaDriftCount + certRowJsonDriftCount + sampleDrifted;
  const maxRupeeDiff = Math.max(
    Number(aRow.max_balance_formula_diff || 0),
    Number(cRow.max_cert_diff || 0),
    ...sample20Students.map((x) => x.maxDiffRs)
  );

  return {
    ok: driftedCount === 0 && maxRupeeDiff === 0,
    version: 'v12.1.19-P0-SSOT',
    view: 'v_canonical_student_fee_ledger',
    checkedAtIso: new Date().toISOString(),
    active2026Count: Number(aRow.active_2026_count || 0),
    joined2026CertificatesCount: Number(cRow.total_2026_certs_joined || 0),
    driftedCount,
    maxRupeeDiff,
    checks: {
      pctPaidCorruptionCount,
      balanceFormulaDriftCount,
      certRowJsonDriftCount,
      receiptExceedsPaidCount,
      maxReceiptExceedsDiffRs: Number(rRow.max_receipt_exceeds_diff || 0),
      outboxDeadLetterCount,
      sample20DriftedCount: sampleDrifted
    },
    sample20Count: sample20Students.length,
    sample20Students
  };
}

function mountV12119CanonicalStudentFeeLedgerRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const samyakV700 = deps.samyakV700 || null;

  function resolveViewer(req) {
    const email = cleanLow((req.query && req.query.email) || (req.headers && req.headers['x-samyak-user']) || '');
    const realEmail = cleanLow((req.query && req.query.realEmail) || (req.headers && req.headers['x-samyak-real-user']) || email);
    const viewAsRole = cleanStr((req.query && req.query.viewAsRole) || '');
    if (samyakV700 && typeof samyakV700.classifyViewerAccessV700 === 'function') {
      return samyakV700.classifyViewerAccessV700(email, viewAsRole, realEmail);
    }
    return {
      email,
      realEmail,
      role: viewAsRole || (email === 'mmittal2000@gmail.com' ? 'CMD' : 'Staff'),
      isEffectiveCmd: email === 'mmittal2000@gmail.com' && !viewAsRole,
      isSubAdmin: false,
      canViewAllBranches: email === 'mmittal2000@gmail.com' && !viewAsRole,
      allowedBranches: []
    };
  }

  // Release-blocking single-student fee parity health endpoint (CMD / Admin / Sanity Probe)
  // v12.1.23 (Gate 138E): 15s warm TTL cache (bypassed via ?fresh=1) prevents cold/load PG thrash
  let _parityCacheV12123 = { ts: 0, report: null };
  try {
    require('./samyak_v12136_global_truth_lock_engine').registerEpochCacheV12136('v12119_studentFeeParityCache', () => {
      _parityCacheV12123 = { ts: 0, report: null };
    }, ['GLOBAL', 'ADMISSIONS', 'FEES_DUES']);
  } catch (_eReg19) {}
  app.get('/api/health/student-fee-parity', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    const syncKey = cleanStr(req.headers['x-samyak-sync-key'] || req.query.syncKey || '');
    const isSyncKeyValid = syncKey === 'SMYK_RECON_BRIDGE_2026_V282';
    const viewer = resolveViewer(req);
    const isAdminOrCmd = Boolean(
      isSyncKeyValid ||
      viewer.isEffectiveCmd ||
      viewer.isCmd ||
      viewer.isSubAdmin ||
      /\b(cmd|superadmin|sub-?admin|accounts|audit)\b/i.test(cleanLow(viewer.role || ''))
    );
    if (!isAdminOrCmd) {
      return res.status(403).json({
        ok: false,
        code: 'STUDENT_FEE_PARITY_ADMIN_ONLY',
        error: 'Forbidden: /api/health/student-fee-parity is restricted to CMD, Admins, Accounts, and automated sanity checks.'
      });
    }
    const forceFresh = String((req.query && req.query.fresh) || '') === '1';
    if (!forceFresh && _parityCacheV12123.report && (Date.now() - _parityCacheV12123.ts) < 15000) {
      return res.status(200).json(Object.assign({}, _parityCacheV12123.report, { cacheHit: true }));
    }
    const pool = getPool();
    // v12.1.37: never 500 on cold containers — persist last-good report in PG (cross-instance SSOT) and
    // serve it transparently (staleSnapshot flag) if the heavy view query hits the 6.5s pool fast-guard.
    let report = null;
    try {
      report = await computeStudentFeeParityReportV12119(pool);
    } catch (eParity) {
      report = { ok: false, error: cleanStr(eParity && eParity.message) };
    }
    if (report && report.ok) {
      _parityCacheV12123 = { ts: Date.now(), report };
      if (pool && typeof pool.query === 'function') {
        pool.query(
          `INSERT INTO samyak_v12137_parity_snapshots (snapshot_id, report_json, computed_at) VALUES ('student_fee_parity', $1::jsonb, NOW())
           ON CONFLICT (snapshot_id) DO UPDATE SET report_json = EXCLUDED.report_json, computed_at = NOW()`,
          [JSON.stringify(report)]
        ).catch(() => {});
      }
      return res.status(200).json(report);
    }
    if (pool && typeof pool.query === 'function') {
      const snap = await pool.query(
        `SELECT report_json, EXTRACT(EPOCH FROM (NOW() - computed_at))::int AS age_sec FROM samyak_v12137_parity_snapshots WHERE snapshot_id = 'student_fee_parity'`
      ).catch(() => ({ rows: [] }));
      const row = snap.rows && snap.rows[0];
      if (row && row.report_json && Number(row.age_sec) <= 1800) {
        return res.status(200).json(Object.assign({}, row.report_json, { staleSnapshot: true, snapshotAgeSec: Number(row.age_sec), liveError: report && report.error }));
      }
    }
    res.setHeader('Retry-After', '10');
    return res.status(503).json({ ok: false, code: 'PARITY_WARMING_UP', error: (report && report.error) || 'Parity report is warming up, retry shortly.' });
  });

  // v12.1.37 Boot warm-up: prime PG buffers + persist a fresh snapshot shortly after container start
  if (process.env.DISABLE_BG_WORKERS !== '1' && process.env.NODE_ENV !== 'test') {
    const warmV12137 = async (attempt) => {
      const pool = getPool();
      if (!pool || typeof pool.query !== 'function') return;
      await pool.query(`CREATE TABLE IF NOT EXISTS samyak_v12137_parity_snapshots (snapshot_id VARCHAR(60) PRIMARY KEY, report_json JSONB NOT NULL, computed_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`).catch(() => {});
      try {
        const rep = await computeStudentFeeParityReportV12119(pool);
        if (rep && rep.ok) {
          _parityCacheV12123 = { ts: Date.now(), report: rep };
          await pool.query(
            `INSERT INTO samyak_v12137_parity_snapshots (snapshot_id, report_json, computed_at) VALUES ('student_fee_parity', $1::jsonb, NOW())
             ON CONFLICT (snapshot_id) DO UPDATE SET report_json = EXCLUDED.report_json, computed_at = NOW()`,
            [JSON.stringify(rep)]
          ).catch(() => {});
          return;
        }
      } catch (_eWarm) {}
      if (attempt < 4) setTimeout(() => warmV12137(attempt + 1), 12000).unref();
    };
    setTimeout(() => warmV12137(1), 20000).unref();
  }

  // Canonical single-student fee ledger lookup (normalized ID + RBAC branch check)
  app.get('/api/v12119/student-fee-ledger/:enrolmentId', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    const viewer = resolveViewer(req);
    const normId = normalizeEnrollmentIdV12119(req.params && req.params.enrolmentId);
    if (!normId) {
      return res.status(400).json({ ok: false, error: 'Invalid enrollment ID.' });
    }
    const pool = getPool();
    const ledger = await getCanonicalStudentFeeByIdV12119(pool, normId);
    if (!ledger) {
      return res.status(404).json({ ok: false, error: `Student ${normId} not found in canonical ledger.` });
    }
    if (!viewer.canViewAllBranches && Array.isArray(viewer.allowedBranches) && viewer.allowedBranches.length > 0 && samyakV700 && typeof samyakV700.branchMatchesAllowedV733 === 'function') {
      if (!samyakV700.branchMatchesAllowedV733(ledger.branch, viewer.allowedBranches)) {
        return res.status(403).json({ ok: false, code: 'BRANCH_SCOPE_FORBIDDEN', error: 'Forbidden: Student belongs to another branch.' });
      }
    }
    const receipts = await getCanonicalStudentReceiptsV12119(pool, normId);
    return res.status(200).json({ ok: true, ledger, receipts });
  });
}

module.exports = {
  resolveCanonicalEnrollmentIdV12142,
  normalizeEnrollmentIdV12119,
  sqlNormEnrollmentExprV12119,
  CANONICAL_STUDENT_FEE_LEDGER_VIEW_SQL_V12119,
  ensureCanonicalStudentFeeLedgerV12119,
  projectLedgerRowV12119,
  getCanonicalStudentFeeMapV12119,
  getCanonicalStudentFeeByIdV12119,
  getCanonicalStudentReceiptsV12119,
  reconcileAndWriteThroughStudentFeeV12119,
  computeStudentFeeParityReportV12119,
  mountV12119CanonicalStudentFeeLedgerRoutes
};
