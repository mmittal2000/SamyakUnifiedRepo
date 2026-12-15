'use strict';
/**
 * ============================================================================
 * v12.1.43 — ONE PAYMENT, ONE VERIFIED RECEIPT (duplicate DUE verification guard)
 * ============================================================================
 * Live bug (15-Dec-2026): the same DUE payment was VERIFIED twice — once from the portal form
 * (v751 reconcile `DUE_-<form>-<rcpt>`) and once from the Fees Sheet row (`DUE-109xx`, v1218
 * webhook) — e.g. 2607-22000 (DUE_-900836-3971 + DUE-10961) and 2609-21049 (DUE_-938344-2940 +
 * DUE-10959). Both writers only checked their own receipt_no, so a second VERIFIED copy of one
 * payment could land, and any consumer summing VERIFIED receipts by a different date could credit
 * it twice.
 *
 * Rule: before a receipt is written as VERIFIED (or a DUE credit is added to admissions.total_paid),
 * look for an EQUIVALENT payment already VERIFIED for the same student:
 *     same normalized enrollment_id · same receipt_type · same rupee amount ·
 *     receipt date within ±WINDOW days · different receipt_no ·
 *     no conflicting identifier (two different non-empty UTRs, or two different paper receipt numbers)
 * If found, the new copy is still stored (audit trail) but as REJECTED with
 * payload {status:'quarantined_duplicate', duplicateOfV12143:<receipt_no>} — every ledger, rollup and
 * parity view already excludes REJECTED. A DUE credit for an already-credited equivalent receipt is
 * skipped (idempotent).
 *
 * Kill switch: SAMYAK_V12143_DUE_DEDUP=0 (falls back to the old receipt_no-only behaviour).
 * Window: SAMYAK_V12143_DUE_DEDUP_WINDOW_DAYS (default 2).
 */

function cleanStr(v) { return String(v == null ? '' : v).trim(); }

function isEnabledV12143() { return String(process.env.SAMYAK_V12143_DUE_DEDUP || '1') !== '0'; }
function windowDaysV12143() {
  const n = Number(process.env.SAMYAK_V12143_DUE_DEDUP_WINDOW_DAYS || 2);
  return Number.isFinite(n) && n >= 0 && n <= 7 ? Math.round(n) : 2;
}

/** Paper receipt number embedded in portal form ids: `DUE_-900836-3971` → `3971`. */
function paperReceiptNoV12143(receiptNo, payload) {
  const p = payload && typeof payload === 'object' ? payload : {};
  const fromPayload = cleanStr(p.manualReceiptNo || p.receiptBookNo || p.paperReceiptNo || p.rcptNo || '');
  if (fromPayload) return fromPayload.replace(/\D/g, '');
  const m = cleanStr(receiptNo).match(/^(?:DUE|NEW|ADM)_-\d+-(\d{2,7})$/i);
  return m ? m[1] : '';
}

function normUtrV12143(v) {
  const s = cleanStr(v).toUpperCase().replace(/[^A-Z0-9]/g, '');
  return s.length >= 6 ? s : '';
}

/**
 * Pure decision: is `existing` the same payment as `incoming`? (amount/type/date already matched in SQL)
 */
function isSamePaymentV12143(incoming, existing) {
  if (!existing) return false;
  if (cleanStr(incoming.receiptNo).toUpperCase() === cleanStr(existing.receipt_no).toUpperCase()) return false;
  const u1 = normUtrV12143(incoming.utr);
  const u2 = normUtrV12143(existing.utr_number);
  if (u1 && u2 && u1 !== u2) return false; // two different bank references = two payments
  const p1 = paperReceiptNoV12143(incoming.receiptNo, incoming.payload);
  const p2 = paperReceiptNoV12143(existing.receipt_no, existing.payload_json);
  if (p1 && p2 && p1 !== p2) return false; // two different paper receipts = two payments
  return true;
}

const STATS_V12143 = { checked: 0, quarantined: 0, creditSkipped: 0, last: [] };

const NORM_EID_SQL_V12143 = (col) => `UPPER(BTRIM(REGEXP_REPLACE(REGEXP_REPLACE(COALESCE(${col},''), '^ID\\s*[:\\-]?\\s*', '', 'i'), '\\s+', '', 'g')))`;

/**
 * Find an equivalent VERIFIED receipt (or null). `q` = pool or client.
 * incoming = { enrollmentId, receiptType, amountRs, ymd, receiptNo, utr, payload }
 */
async function findEquivalentVerifiedReceiptV12143(q, incoming) {
  if (!isEnabledV12143() || !q || typeof q.query !== 'function') return null;
  const eid = cleanStr(incoming.enrollmentId);
  const amt = Math.round(Number(incoming.amountRs) || 0);
  const ymd = cleanStr(incoming.ymd).slice(0, 10);
  const rType = cleanStr(incoming.receiptType).toUpperCase() || 'DUE';
  if (!eid || amt <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return null;
  const w = windowDaysV12143();
  // Inside a caller's transaction a failed lookup must never abort it: isolate with a SAVEPOINT.
  const inTx = Boolean(incoming.inTx);
  let r;
  try {
    if (inTx) await q.query('SAVEPOINT v12143_due_dedup');
    r = await q.query(
    `SELECT receipt_no, audit_status, utr_number, payload_json, receipt_date, created_at
       FROM fee_receipts
      WHERE ${NORM_EID_SQL_V12143('enrollment_id')} = ${NORM_EID_SQL_V12143('$1::text')}
        AND UPPER(COALESCE(receipt_type,'')) = $2
        AND ROUND(COALESCE(amount,0)) = $3
        AND UPPER(COALESCE(audit_status,'')) = 'VERIFIED'
        AND UPPER(TRIM(COALESCE(receipt_no,''))) <> UPPER(TRIM($4::text))
        AND COALESCE(receipt_date, (created_at AT TIME ZONE 'Asia/Kolkata')::date) BETWEEN ($5::date - $6::int) AND ($5::date + $6::int)
      ORDER BY created_at ASC
      LIMIT 5`,
    [eid, rType, amt, cleanStr(incoming.receiptNo), ymd, w]
    );
    if (inTx) await q.query('RELEASE SAVEPOINT v12143_due_dedup');
  } catch (e) {
    if (inTx) await q.query('ROLLBACK TO SAVEPOINT v12143_due_dedup').catch(() => {});
    return null; // fail open: behave exactly like before v12.1.43
  }
  STATS_V12143.checked += 1;
  for (const row of r.rows || []) {
    if (isSamePaymentV12143(incoming, row)) return row;
  }
  return null;
}

function quarantinePayloadV12143(payload, dupOfReceiptNo, surface) {
  const base = payload && typeof payload === 'object' ? payload : {};
  return Object.assign({}, base, {
    status: 'quarantined_duplicate',
    duplicateOfV12143: cleanStr(dupOfReceiptNo),
    quarantinedByV12143: cleanStr(surface || 'V12143_DUE_DEDUP'),
    quarantinedAtV12143: new Date().toISOString()
  });
}

function recordDedupV12143(kind, info) {
  STATS_V12143[kind] = (STATS_V12143[kind] || 0) + 1;
  if (kind !== 'checked') {
    STATS_V12143.last.unshift(Object.assign({ at: new Date().toISOString(), kind }, info || {}));
    STATS_V12143.last = STATS_V12143.last.slice(0, 30);
    try { console.warn(`[V12143_DUE_DEDUP] ${kind}`, JSON.stringify(info || {})); } catch (_e) {}
  }
}
function getDedupStatsV12143() { return JSON.parse(JSON.stringify(STATS_V12143)); }

module.exports = {
  isEnabledV12143,
  windowDaysV12143,
  paperReceiptNoV12143,
  normUtrV12143,
  isSamePaymentV12143,
  findEquivalentVerifiedReceiptV12143,
  quarantinePayloadV12143,
  recordDedupV12143,
  getDedupStatsV12143
};
