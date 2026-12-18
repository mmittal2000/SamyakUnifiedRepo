'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL — v12.1.41 P0 REVENUE PARITY, DUES HEAL & GATE 151 ENGINE
 * ============================================================================
 * Root cause fixed (14-Dec-2026 17:16 IST, commit d025c99): v735 started passing
 * `recordReceipt` to the v12.1.19 write-through, whose fee_receipts INSERT used
 * audit_status 'ACTIVE' (rejected by fee_receipts_audit_status_check) inside one
 * BEGIN…COMMIT with a swallowed `.catch(() => {})` → aborted transaction → ROLLBACK
 * of the whole student write-through (admissions/audit/outbox) and zero receipts.
 *
 * This module provides:
 *  1. CHECK-valid enum normalisers (payment_mode / audit_status) shared by every writer.
 *  2. An observable failed-receipt-insert counter + quarantine ring (never silent).
 *  3. reconcileV751GapToFeeReceiptsV12141 — idempotent v751 → fee_receipts gap sync by
 *     form ID (replaces the hand-run sync_fee_receipts_v1218 scratch script). One
 *     transaction, one SAVEPOINT per row, deterministic receipt_id, ON CONFLICT DO NOTHING.
 *  4. healMissedPortalWriteThroughV12141 — re-applies Portal NEW/DUE forms whose
 *     write-through never committed (no payment_audit_log row for the form ID).
 *  5. computeMtdRevenueParityV12141 — Gate 151 (₹0 MTD Revenue Parity).
 *
 * Every mutating function accepts `{ dryRun: true }` → runs in a transaction that is
 * ROLLED BACK, returning the exact report it would have committed.
 * Env var NAMES only; never logs secrets or student PII beyond form IDs.
 * ============================================================================
 */

const crypto = require('crypto');

const VER_V12141 = 'v12.1.41-REVENUE-PARITY';
// d025c99 (14-Dec-2026 17:16 IST) — earliest moment Portal write-throughs began rolling back.
const WRITE_THROUGH_BREAK_CUTOFF_V12141 = '2026-12-14T11:30:00Z';
const ALLOWED_PAYMENT_MODES_V12141 = ['CASH', 'ONLINE', 'UPI', 'CARD', 'BY_LOAN', 'CHEQUE'];
// PG advisory-lock keys (transaction-scoped) so only ONE Cloud Run instance runs each step at a time.
const ADVISORY_LOCK_GAP_V12141 = 1214101;
const ADVISORY_LOCK_HEAL_V12141 = 1214102;

const RECEIPT_HEALTH_V12141 = {
  attempted: 0,
  inserted: 0,
  conflictSkipped: 0,
  failed: 0,
  lastFailureAtIst: '',
  quarantine: [] // ring buffer of the last 50 failures (form IDs / error text only)
};

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function num(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }
function nowIst() { return new Date(Date.now() + 19800000).toISOString().replace('T', ' ').slice(0, 19) + ' IST'; }
function todayIstYmd() { return new Date(Date.now() + 19800000).toISOString().slice(0, 10); }
function hasPool(pool) { return Boolean(pool && typeof pool.query === 'function'); }

/** Maps any raw Portal/Sheet payment mode onto the fee_receipts_payment_mode_check enum. */
function normPaymentModeEnumV12141(rawMode) {
  const s = cleanStr(rawMode).toUpperCase();
  if (ALLOWED_PAYMENT_MODES_V12141.includes(s)) return s;
  if (/CASH/.test(s)) return 'CASH';
  if (/CHEQUE|CHQ/.test(s)) return 'CHEQUE';
  if (/CARD|SWIPE|POS/.test(s)) return 'CARD';
  if (/LOAN|EMI|BYLOAN|NBFC/.test(s)) return 'BY_LOAN';
  if (/NEFT|RTGS|IMPS|ICICI|HDFC|IDFC|SBI|BANK|A\/C|TRANSFER|ONLINE|RAZORPAY|NET\s*BANK/.test(s)) return 'ONLINE';
  return 'UPI'; // GPAY / PHONEPE / PAYTM / BHIM / QR / blank-digital
}

/** fee_receipts_audit_status_check allows PENDING | VERIFIED | FLAGGED | REJECTED only. */
function auditStatusForV12141(settled) { return settled ? 'VERIFIED' : 'PENDING'; }

function deterministicUuidV12141(seed) {
  const h = crypto.createHash('md5').update(String(seed)).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

function recordReceiptOutcomeV12141(outcome, ctx = {}) {
  RECEIPT_HEALTH_V12141.attempted++;
  if (outcome === 'inserted') { RECEIPT_HEALTH_V12141.inserted++; return; }
  if (outcome === 'conflict') { RECEIPT_HEALTH_V12141.conflictSkipped++; return; }
  RECEIPT_HEALTH_V12141.failed++;
  RECEIPT_HEALTH_V12141.lastFailureAtIst = nowIst();
  const entry = {
    atIst: RECEIPT_HEALTH_V12141.lastFailureAtIst,
    surface: cleanStr(ctx.surface),
    receiptNo: cleanStr(ctx.receiptNo),
    error: cleanStr(ctx.error).slice(0, 300),
    retry: 'auto: v12.1.41 reconcile worker (v751 → fee_receipts) every 3 min'
  };
  RECEIPT_HEALTH_V12141.quarantine.unshift(entry);
  if (RECEIPT_HEALTH_V12141.quarantine.length > 50) RECEIPT_HEALTH_V12141.quarantine.length = 50;
  // Structured, grep-able, never silent (no secrets / PII — form ID + PG error text only).
  console.error('[v12.1.41 FEE_RECEIPT_INSERT_FAILED]', JSON.stringify(entry));
}

// v12.1.74g: forms that need a human to fix the Student ID (no admission matches) — logged once, never retried blind.
const MANUAL_REPAIR_V12174G = new Map();
function noteNeedsManualRepairV12174g(r) {
  const fid = cleanStr(r && r.form_id);
  if (!fid || MANUAL_REPAIR_V12174G.has(fid)) return false;
  if (MANUAL_REPAIR_V12174G.size > 500) MANUAL_REPAIR_V12174G.clear();
  const entry = { atIst: nowIst(), formId: fid, amountRs: num(r.amt), ymd: cleanStr(r.ymd), branch: cleanStr(r.branch), reason: 'STUDENT_ID_NOT_IN_ADMISSIONS', action: 'manual repair: set the form to the student\'s real ID' };
  MANUAL_REPAIR_V12174G.set(fid, entry);
  // Form ID + amount only — the Student ID box may hold a phone number, so it is never logged.
  console.warn('[v12.1.74g FEE_RECEIPT_NEEDS_MANUAL_REPAIR]', JSON.stringify(entry));
  return true;
}

function getReceiptWriteHealthV12141() {
  return {
    needsManualRepair: Array.from(MANUAL_REPAIR_V12174G.values()).slice(0, 20),
    attempted: RECEIPT_HEALTH_V12141.attempted,
    inserted: RECEIPT_HEALTH_V12141.inserted,
    conflictSkipped: RECEIPT_HEALTH_V12141.conflictSkipped,
    failed: RECEIPT_HEALTH_V12141.failed,
    lastFailureAtIst: RECEIPT_HEALTH_V12141.lastFailureAtIst,
    quarantine: RECEIPT_HEALTH_V12141.quarantine.slice(0, 20),
    scope: 'per Cloud Run instance since boot'
  };
}

/**
 * Runs fn(client) inside BEGIN … COMMIT (or ROLLBACK when dryRun).
 * When opts.client is an already-open transactional client, fn joins that transaction
 * (the caller owns BEGIN/COMMIT/ROLLBACK — used by the one-shot dry-run/apply backfill script).
 */
async function withTxV12141(pool, dryRun, fn, outerClient = null) {
  if (outerClient && typeof outerClient.query === 'function') return fn(outerClient);
  const useClient = typeof pool.connect === 'function';
  const client = useClient ? await pool.connect() : pool;
  try {
    await client.query('BEGIN');
    const out = await fn(client);
    await client.query(dryRun ? 'ROLLBACK' : 'COMMIT');
    return out;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    if (useClient && typeof client.release === 'function') client.release();
  }
}

// Shared v751 eligibility filter (alias f). Excludes probes, voids, CMD-hold screenshots, dry runs.
const V751_ELIGIBLE_SQL_V12141 = `
      UPPER(TRIM(COALESCE(f.form_type,''))) IN ('NEW_ADMISSION','NEW','ADMISSION','DUE_RECEIPT','DUE','DUE_FEE')
  AND COALESCE(f.amount_rs,0) > 0
  AND COALESCE(f.form_id,'') <> ''
  AND COALESCE(f.form_id,'') !~* '^(FEE-|SH1046-|SH1047-|PGADM-)'
  AND COALESCE(f.enrolment_id,'') !~* '^(PROBE-|ROW-NEW-)'
  AND COALESCE(f.student_or_title,'') !~* '(sanity|probe|dry\\s*check|dry\\s*run|auto\\s*probe|escalate\\s*probe|scan\\s*probe|schema\\s*probe|dummy\\s*rcpt|automated\\s*sanity)'
  AND UPPER(COALESCE(f.settlement_status,'')) NOT IN ('VOID','VOIDED','VOID_DUPLICATE','VOID_DUPLICATE_RETRY','QUARANTINED_DUPLICATE','DUPLICATE','CANCELLED','REJECTED','REVERSED','CMD_HOLD_OLD_SCREENSHOT')
  AND COALESCE(f.payload_json->>'voided','false') <> 'true'
  AND COALESCE(f.payload_json->>'isVoided','false') <> 'true'
  AND COALESCE(f.payload_json->>'cmdHoldOldScreenshot','false') <> 'true'
  AND COALESCE(f.payload_json->>'sanityDryRun','false') <> 'true'
  AND LOWER(COALESCE(f.payload_json->>'status','')) NOT IN ('voided','cancelled','reversed')`;

const V751_YMD_SQL_V12141 = `CASE WHEN COALESCE(f.submitted_date,'') ~ '^\\d{4}-\\d{2}-\\d{2}' THEN SUBSTRING(f.submitted_date,1,10)
             ELSE TO_CHAR(COALESCE(f.created_at, NOW()) AT TIME ZONE 'Asia/Kolkata','YYYY-MM-DD') END`;

function sinceYmdDefaultV12141() {
  // Current month + previous month (covers month-end late entries).
  const d = new Date(Date.now() + 19800000);
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() - 1);
  return d.toISOString().slice(0, 10);
}

/**
 * P0-2a: v751 → fee_receipts gap reconcile (idempotent, by form ID).
 * Inserts entry_source 'V751_CONSOLIDATED' (the source every canonical revenue CTE already reads)
 * so dedup tiers / attribution stay byte-identical to the 1,140 historically consolidated rows.
 */
async function reconcileV751GapToFeeReceiptsV12141(pool, opts = {}) {
  const dryRun = Boolean(opts.dryRun);
  const sinceYmd = cleanStr(opts.sinceYmd) || sinceYmdDefaultV12141();
  const report = { ok: true, version: VER_V12141, dryRun, sinceYmd, ranAtIst: nowIst(), gapRows: 0, inserted: 0, conflictSkipped: 0, failed: 0, insertedRs: 0, failures: [], needsManualRepair: 0, manualRepair: [] };
  if (!hasPool(pool)) return Object.assign(report, { ok: false, error: 'no pool' });
  const truth = require('./samyak_v1212_brand_owned_truth_helper');
  const v1218 = require('./samyak_v1218_canonical_ssot_sync_engine'); // lazy: avoids v1218 → v12119 → v12141 cycle at load
  try {
    await withTxV12141(pool, dryRun, async (client) => {
      // v12.1.41c: cluster-wide single runner (min-instances=2 → both instances are revision leaders).
      const lk = (await client.query('SELECT pg_try_advisory_xact_lock($1) AS ok', [ADVISORY_LOCK_GAP_V12141])).rows[0];
      if (!lk || !lk.ok) { report.skippedLocked = true; return; }
      const gap = await client.query(`
        SELECT f.form_id, ${V751_YMD_SQL_V12141} AS ymd, UPPER(TRIM(f.form_type)) AS ft, COALESCE(f.branch,'') AS branch,
               COALESCE(f.enrolment_id,'') AS eid_raw, COALESCE(f.student_or_title,'') AS title,
               ROUND(f.amount_rs)::bigint AS amt, COALESCE(f.mode,'') AS mode, COALESCE(f.submitted_by,'') AS submitted_by,
               COALESCE(f.settled,false) AS settled, COALESCE(f.payload_json,'{}'::jsonb) AS p_json, f.created_at,
               a.enrollment_id AS canon_eid, a.branch_code AS adm_branch_code
          FROM samyak_submitted_forms_v751 f
          LEFT JOIN LATERAL (
            SELECT enrollment_id, branch_code FROM admissions
             WHERE UPPER(BTRIM(REGEXP_REPLACE(COALESCE(enrollment_id,''), '\\s+', '', 'g')))
                 = UPPER(BTRIM(REGEXP_REPLACE(REGEXP_REPLACE(COALESCE(f.enrolment_id,''), '^ID\\s*[:\\-]?\\s*', '', 'i'), '\\s+', '', 'g')))
               AND COALESCE(f.enrolment_id,'') <> ''
             LIMIT 1
          ) a ON TRUE
         WHERE ${V751_ELIGIBLE_SQL_V12141}
           AND ${V751_YMD_SQL_V12141} >= $1
           AND NOT EXISTS (SELECT 1 FROM fee_receipts fr WHERE UPPER(TRIM(fr.receipt_no)) = UPPER(TRIM(f.form_id)))
         ORDER BY f.created_at ASC NULLS LAST
         LIMIT 2000`, [sinceYmd]);
      report.gapRows = gap.rows.length;
      for (const r of gap.rows) {
        // v12.1.74g P0: a form whose Student ID matches no admission can never be written (fee_receipts.enrollment_id
        // is NOT NULL + FK) — it was retried and logged as FEE_RECEIPT_INSERT_FAILED ~950× a day. Mark it for manual
        // repair (once per form per instance) and move on; it is picked up again by itself once its ID is corrected.
        if (!cleanStr(r.canon_eid)) {
          report.needsManualRepair++;
          report.manualRepair.push({ formId: r.form_id, ymd: r.ymd, amt: num(r.amt), branch: cleanStr(r.branch), reason: 'STUDENT_ID_NOT_IN_ADMISSIONS' });
          if (!dryRun) noteNeedsManualRepairV12174g(r);
          continue;
        }
        const br = v1218.normalizeBranchSpellingV1218(r.branch) || r.branch;
        const own = truth.isCanonicalBrandOwnedBranchV1212(br) ? 'Brand Owned' : 'Franchise';
        const pJson = Object.assign({}, r.p_json && typeof r.p_json === 'object' ? r.p_json : {}, {
          rawPaymentMode: cleanStr(r.mode), rawEnrolmentId: cleanStr(r.eid_raw), reconciledByV12141: true
        });
        let settled = Boolean(r.settled);
        // v12.1.43: a VERIFIED form copy of a payment already VERIFIED under another receipt_no (e.g. the Fees
        // Sheet row DUE-109xx) is stored as a REJECTED quarantined duplicate, never a second VERIFIED receipt.
        let auditStatusRowV12143 = auditStatusForV12141(settled);
        if (settled && r.canon_eid && !dryRun) {
          const dupV12143 = await require('./samyak_v12143_due_payment_dedup_guard').findEquivalentVerifiedReceiptV12143(client, {
            enrollmentId: r.canon_eid, receiptType: /^(NEW|ADMISSION)/.test(r.ft) ? 'NEW' : 'DUE', amountRs: num(r.amt), ymd: r.ymd,
            receiptNo: r.form_id, utr: pJson.utrNo || pJson.utrOrReceiptNo || '', payload: pJson, inTx: true
          }).catch(() => null);
          if (dupV12143) {
            const dd = require('./samyak_v12143_due_payment_dedup_guard');
            Object.assign(pJson, dd.quarantinePayloadV12143({}, dupV12143.receipt_no, 'V12141_V751_RECONCILE'));
            auditStatusRowV12143 = 'REJECTED';
            settled = false;
            dd.recordDedupV12143('quarantined', { surface: 'V12141_V751_RECONCILE', receiptNo: r.form_id, duplicateOf: dupV12143.receipt_no, enrollmentId: r.canon_eid, amountRs: num(r.amt) });
          }
        }
        const branchCodes = Array.from(new Set([cleanStr(r.adm_branch_code), v1218.toBranchCodeV1218(br)].filter(Boolean)));
        let done = false;
        let lastErr = '';
        for (const bc of branchCodes) {
          await client.query('SAVEPOINT v12141_rcpt');
          try {
            const ins = await client.query(
              `INSERT INTO fee_receipts (
                 receipt_id, receipt_no, enrollment_id, branch_code, branch_label, ownership_group,
                 receipt_type, payment_mode, amount, utr_number, has_screenshot, collected_by,
                 receipt_date, submitted_date_ist, audit_status, entry_source, student_name, settled, payload_json, created_at)
               VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13::date,$13,$14,'V751_CONSOLIDATED',$15,$16,$17::jsonb,COALESCE($18, NOW()))
               ON CONFLICT DO NOTHING`,
              [
                deterministicUuidV12141(`V751:${cleanStr(r.form_id).toUpperCase()}`), cleanStr(r.form_id), r.canon_eid || null, bc, br, own,
                /^(NEW|ADMISSION)/.test(r.ft) ? 'NEW' : 'DUE', normPaymentModeEnumV12141(r.mode), num(r.amt),
                cleanStr(pJson.utrNo || pJson.utrOrReceiptNo || ''), Boolean(pJson.proofUrl || pJson.screenshotUrl || pJson.paymentScreenshotDataUrl),
                cleanStr(r.submitted_by), r.ymd, auditStatusRowV12143, cleanStr(r.title), settled, JSON.stringify(pJson), r.created_at
              ]
            );
            await client.query('RELEASE SAVEPOINT v12141_rcpt');
            if (ins.rowCount > 0) { report.inserted++; report.insertedRs += num(r.amt); if (!dryRun) recordReceiptOutcomeV12141('inserted'); }
            else { report.conflictSkipped++; if (!dryRun) recordReceiptOutcomeV12141('conflict'); }
            done = true;
            break;
          } catch (eRow) {
            await client.query('ROLLBACK TO SAVEPOINT v12141_rcpt').catch(() => {});
            lastErr = eRow && eRow.message;
          }
        }
        if (!done) {
          report.failed++;
          report.failures.push({ formId: r.form_id, ymd: r.ymd, amt: num(r.amt), error: cleanStr(lastErr).slice(0, 200) });
          if (!dryRun) recordReceiptOutcomeV12141('failed', { surface: 'V12141_V751_RECONCILE', receiptNo: r.form_id, error: lastErr });
        }
      }
    }, opts.client);
  } catch (err) {
    report.ok = false;
    report.error = err && err.message;
  }
  report.failures = report.failures.slice(0, 40);
  report.manualRepair = report.manualRepair.slice(0, 40);
  return report;
}

/**
 * P0-2b: heal Portal NEW/DUE forms whose v12.1.19 write-through never committed
 * (no payment_audit_log row carries the form ID). Idempotent via that audit row.
 *  - DUE: total_paid += amount (skipped when it would exceed net payable, or when a Sheet
 *         twin (NEW-/DUE- row, same student + amount, ±3 days) exists — that payment flows
 *         through the Sheet → PG GREATEST lock and must not be added twice).
 *  - NEW: total_paid = GREATEST(total_paid, amount).
 *  - last_payment_date = GREATEST(existing, form date).
 */
async function healMissedPortalWriteThroughV12141(pool, opts = {}) {
  const dryRun = Boolean(opts.dryRun);
  const sinceIso = cleanStr(opts.sinceIso) || WRITE_THROUGH_BREAK_CUTOFF_V12141;
  const minAgeMin = Number.isFinite(Number(opts.minAgeMin)) ? Number(opts.minAgeMin) : 10;
  const report = { ok: true, version: VER_V12141, dryRun, sinceIso, ranAtIst: nowIst(), candidates: 0, healed: 0, healedRs: 0, skipped: [], healedRows: [] };
  if (!hasPool(pool)) return Object.assign(report, { ok: false, error: 'no pool' });
  try {
    await withTxV12141(pool, dryRun, async (client) => {
      // v12.1.41c: cluster-wide single runner — two instances healing the same DUE form would credit it twice.
      const lk = (await client.query('SELECT pg_try_advisory_xact_lock($1) AS ok', [ADVISORY_LOCK_HEAL_V12141])).rows[0];
      if (!lk || !lk.ok) { report.skippedLocked = true; return; }
      const cand = await client.query(`
        SELECT f.form_id, UPPER(TRIM(f.form_type)) AS ft, ${V751_YMD_SQL_V12141} AS ymd, ROUND(f.amount_rs)::bigint AS amt,
               UPPER(BTRIM(REGEXP_REPLACE(REGEXP_REPLACE(COALESCE(f.enrolment_id,''), '^ID\\s*[:\\-]?\\s*', '', 'i'), '\\s+', '', 'g'))) AS norm_eid
          FROM samyak_submitted_forms_v751 f
         WHERE f.form_id ~ '^(NEW|DUE)_-'
           AND f.created_at >= $1::timestamptz
           AND f.created_at <= NOW() - ($2::int * INTERVAL '1 minute')
           AND ${V751_ELIGIBLE_SQL_V12141}
           AND NOT EXISTS (SELECT 1 FROM payment_audit_log p WHERE p.receipt_ref = f.form_id)
         ORDER BY f.created_at ASC
         LIMIT 500`, [sinceIso, minAgeMin]);
      report.candidates = cand.rows.length;
      for (const r of cand.rows) {
        const isDue = /^DUE/.test(r.ft);
        const skip = (reason, extra = {}) => report.skipped.push(Object.assign({ formId: r.form_id, kind: isDue ? 'DUE' : 'NEW', amt: num(r.amt), reason }, extra));
        if (!r.norm_eid) { skip('NO_ENROLMENT_ID'); continue; }
        await client.query('SAVEPOINT v12141_heal');
        try {
          const cur = (await client.query(
            `SELECT enrollment_id,
                    COALESCE(net_payable_fee, GREATEST(0, COALESCE(gross_booked_fee,0) - COALESCE(discount_amount,0)))::numeric AS net_fee,
                    COALESCE(total_paid,0)::numeric AS total_paid, COALESCE(balance_due,0)::numeric AS balance_due
               FROM admissions
              WHERE UPPER(BTRIM(REGEXP_REPLACE(COALESCE(enrollment_id,''), '\\s+', '', 'g'))) = $1
                AND UPPER(COALESCE(status,'ACTIVE')) NOT IN ('CANCELLED','VOID','DROPPED')
              LIMIT 1 FOR UPDATE`, [r.norm_eid])).rows[0];
          if (!cur) { await client.query('RELEASE SAVEPOINT v12141_heal'); skip('NO_ADMISSION_ROW'); continue; }
          // v12.1.41c: re-check under the admissions row lock — a concurrent write-through/heal may have applied it already.
          const applied = (await client.query('SELECT 1 FROM payment_audit_log WHERE receipt_ref = $1 LIMIT 1', [r.form_id])).rows[0];
          if (applied) { await client.query('RELEASE SAVEPOINT v12141_heal'); skip('ALREADY_APPLIED'); continue; }
          const prevPaid = Math.round(num(cur.total_paid));
          const netFee = Math.round(num(cur.net_fee));
          let nextPaid = prevPaid;
          if (isDue) {
            const twin = (await client.query(
              `SELECT 1 FROM samyak_submitted_forms_v751 s
                WHERE s.form_id ~ '^DUE-[0-9]'
                  AND UPPER(BTRIM(REGEXP_REPLACE(REGEXP_REPLACE(COALESCE(s.enrolment_id,''), '^ID\\s*[:\\-]?\\s*', '', 'i'), '\\s+', '', 'g'))) = $1
                  AND ROUND(COALESCE(s.amount_rs,0))::bigint = $2
                  AND SUBSTRING(COALESCE(s.submitted_date,''),1,10) BETWEEN TO_CHAR($3::date - 3, 'YYYY-MM-DD') AND TO_CHAR($3::date + 3, 'YYYY-MM-DD')
                LIMIT 1`, [r.norm_eid, num(r.amt), r.ymd])).rows[0];
            if (twin) { await client.query('RELEASE SAVEPOINT v12141_heal'); skip('SHEET_TWIN_PRESENT'); continue; }
            nextPaid = prevPaid + Math.round(num(r.amt));
            if (netFee > 0 && nextPaid > netFee) { await client.query('RELEASE SAVEPOINT v12141_heal'); skip('WOULD_EXCEED_NET_FEE', { prevPaid, netFee }); continue; }
          } else {
            nextPaid = Math.max(prevPaid, Math.round(num(r.amt)));
          }
          await client.query(
            `UPDATE admissions
                SET total_paid = $2,
                    last_payment_date = GREATEST(COALESCE(last_payment_date, $3::date), $3::date),
                    updated_at = NOW()
              WHERE enrollment_id = $1`, [cur.enrollment_id, nextPaid, r.ymd]);
          const after = (await client.query(
            `SELECT COALESCE(net_payable_fee,0)::numeric AS net_fee, COALESCE(balance_due,0)::numeric AS balance_due FROM admissions WHERE enrollment_id = $1`,
            [cur.enrollment_id])).rows[0] || {};
          await client.query(
            `INSERT INTO payment_audit_log
               (enrollment_id, norm_enrollment_id, action_type, source_surface,
                prev_total_fee, prev_fees_paid, prev_balance_due,
                new_total_fee, new_fees_paid, new_balance_due,
                delta_paid, receipt_ref, reason, actor_email)
             VALUES ($1,$2,$3,'V12141_HEAL_MISSED_WRITETHROUGH',$4,$5,$6,$7,$8,$9,$10,$11,$12,'system_v12141_heal')`,
            [cur.enrollment_id, r.norm_eid, isDue ? 'DUE_FEE' : 'NEW_ADMISSION',
              netFee, prevPaid, Math.round(num(cur.balance_due)),
              Math.round(num(after.net_fee)), nextPaid, Math.round(num(after.balance_due)),
              nextPaid - prevPaid, r.form_id, 'v12.1.41 heal: Portal write-through rolled back (audit_status ACTIVE CHECK violation since d025c99)']);
          await client.query('RELEASE SAVEPOINT v12141_heal');
          report.healed++;
          report.healedRs += nextPaid - prevPaid;
          report.healedRows.push({ formId: r.form_id, kind: isDue ? 'DUE' : 'NEW', enrolmentId: cur.enrollment_id, prevPaid, newPaid: nextPaid, netFee, newDue: Math.round(num(after.balance_due)) });
        } catch (eRow) {
          await client.query('ROLLBACK TO SAVEPOINT v12141_heal').catch(() => {});
          skip('ERROR', { error: cleanStr(eRow && eRow.message).slice(0, 200) });
        }
      }
    }, opts.client);
  } catch (err) {
    report.ok = false;
    report.error = err && err.message;
  }
  return report;
}

/**
 * Gate 151 — ₹0 MTD Revenue Parity.
 * missing = de-duplicated (Tier-1/2/3) MTD revenue present in samyak_submitted_forms_v751 but not in
 * fee_receipts, bucketed exactly like the Live Network Performance cards (BO27 / Franchise / BO outside 27).
 */
async function computeMtdRevenueParityV12141(pool, opts = {}) {
  const truth = require('./samyak_v1212_brand_owned_truth_helper');
  const month = cleanStr(opts.month) || todayIstYmd().slice(0, 7);
  const upTo = cleanStr(opts.upTo) || todayIstYmd();
  const out = { ok: true, gate: 'GATE_151_MTD_REVENUE_PARITY', version: VER_V12141, month, upTo, computedAtIst: nowIst() };
  if (!hasPool(pool)) return Object.assign(out, { ok: false, error: 'no pool' });
  const bucketOf = (br) => (truth.isActive27BrandOwnedHubV12115(br) ? 'BO27' : (truth.isCanonicalBrandOwnedBranchV1212(br) ? 'BO_OUTSIDE_27' : 'FRANCHISE'));
  const canonRaw = (await pool.query(
    `${truth.CANONICAL_V751_RECEIPTS_CTE_SQL} SELECT form_id, ymd_ist, kind, branch, enrolment_id, student_norm, amount_rs FROM scoped_rows`,
    [`${month}%`, upTo])).rows.map(r => ({ formId: r.form_id, ymd: r.ymd_ist, kind: r.kind, branch: r.branch, enrolmentId: r.enrolment_id, title: r.student_norm, amountRs: num(r.amount_rs) }));
  const gapRaw = (await pool.query(`
    SELECT f.form_id, ${V751_YMD_SQL_V12141} AS ymd, UPPER(TRIM(f.form_type)) AS ft, COALESCE(f.branch,'') AS branch,
           COALESCE(f.enrolment_id,'') AS eid, COALESCE(f.student_or_title,'') AS title, ROUND(f.amount_rs)::bigint AS amt
      FROM samyak_submitted_forms_v751 f
     WHERE ${V751_ELIGIBLE_SQL_V12141}
       AND SUBSTRING(${V751_YMD_SQL_V12141},1,7) = $1 AND ${V751_YMD_SQL_V12141} <= $2
       AND NOT EXISTS (SELECT 1 FROM fee_receipts fr WHERE UPPER(TRIM(fr.receipt_no)) = UPPER(TRIM(f.form_id)))
     /* samyak:heavy-read */`, [month, upTo])).rows.map(r => ({ formId: r.form_id, ymd: r.ymd, kind: /^DUE/.test(r.ft) ? 'DUE' : 'NEW', branch: r.branch, enrolmentId: r.eid, title: r.title, amountRs: num(r.amt) }));
  const sum = (rows) => {
    const s = { BO27: 0, FRANCHISE: 0, BO_OUTSIDE_27: 0 };
    for (const r of rows) s[bucketOf(r.branch)] += r.amountRs;
    return s;
  };
  const cards = sum(truth.deduplicateCanonicalFeeRowsV1212(canonRaw));
  const truthAll = sum(truth.deduplicateCanonicalFeeRowsV1212(canonRaw.concat(gapRaw)));
  const missing = { BO27: truthAll.BO27 - cards.BO27, FRANCHISE: truthAll.FRANCHISE - cards.FRANCHISE, BO_OUTSIDE_27: truthAll.BO_OUTSIDE_27 - cards.BO_OUTSIDE_27 };
  const missingTotalRs = missing.BO27 + missing.FRANCHISE + missing.BO_OUTSIDE_27;
  return Object.assign(out, {
    pass: missingTotalRs === 0,
    missingTotalRs,
    missing,
    cardsMtdRs: cards,
    trueMtdRs: truthAll,
    gapFormsUnconsolidated: gapRaw.length,
    receiptWriteHealth: getReceiptWriteHealthV12141(),
    rule: 'missingTotalRs must be 0: every eligible v751 NEW/DUE form (excl. probes/voids/CMD-hold) is in fee_receipts after Tier-1/2/3 dedup'
  });
}

module.exports = {
  VER_V12141,
  WRITE_THROUGH_BREAK_CUTOFF_V12141,
  ALLOWED_PAYMENT_MODES_V12141,
  normPaymentModeEnumV12141,
  auditStatusForV12141,
  deterministicUuidV12141,
  recordReceiptOutcomeV12141,
  getReceiptWriteHealthV12141,
  reconcileV751GapToFeeReceiptsV12141,
  healMissedPortalWriteThroughV12141,
  computeMtdRevenueParityV12141
};
