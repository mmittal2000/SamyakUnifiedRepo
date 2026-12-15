-- ============================================================================
-- v12.1.44b · TRACK A · Bank-grade PostgreSQL integrity — DRY RUN (ends in ROLLBACK)
-- ----------------------------------------------------------------------------
--   A1. Blank / placeholder mobiles never share a hash: the GENERATED mobile_hash expression now yields
--       NULL for invalid mobiles (DB-level write-time guard for every writer) + a CHECK constraint.
--       (Live 15-Dec-2026: 16,501 admissions had mobile_raw '0000000000' → one shared SHA-256.)
--   A2. Soft-void duplicate fee_receipts on the SAME key the canonical ledger already dedups
--       (enrolment + NEW/DUE kind + IST date + ₹ amount). Keeper = a row the canonical view counts (never an
--       ADM- placeholder), then VERIFIED, then V751 > V12119 > V12139 > PORTAL_LIVE, then oldest. Rows are never deleted: audit_status → REJECTED, original
--       row archived in samyak_v12136_forensic_quarantine_log. total_paid is never touched.
--   A3. Constraints: idempotency-key uniqueness, a duplicate-receipt soft guard (auto-REJECTED on
--       insert, never an error to the writer), non-negative fee CHECKs, and an atomic
--       admission+receipt function samyak_v12144b_post_receipt_atomic().
--   A4. The 3 auto-resolvable paid > net rows (Amrit ₹8,000 + Gunjan ₹500 sibling reallocation,
--       Anvesha ₹18 rounding absorbed into fee — cash received is never reduced).
-- Run:   psql "$SAMYAK_PG_URL" -v ON_ERROR_STOP=1 -f portal/migrations/v12144b/006_bank_grade_integrity_DRYRUN.sql
-- Apply: change the final ROLLBACK to COMMIT (CMD approval required). Idempotent on re-run.
-- ============================================================================
BEGIN;
SET LOCAL lock_timeout = '10s';
SET LOCAL statement_timeout = '180s';
SELECT pg_advisory_xact_lock(1214401);

-- ---------------------------------------------------------------------------
-- Helpers (pure functions; same scheme as the live hash: sha256 of the last 10 digits)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION samyak_v12144b_valid_mobile10(p TEXT) RETURNS TEXT
LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE
           WHEN m ~ '^[6-9][0-9]{9}$'
            AND m !~ '^([0-9])\1{9}$'
            AND m NOT IN ('9105106105', '7413850777', '7413810777', '9876543210', '9999999999')
           THEN m END
    FROM (SELECT right(regexp_replace(COALESCE(p, ''), '\D', '', 'g'), 10) AS m) x
$$;
CREATE OR REPLACE FUNCTION samyak_v12144b_mobile_hash(p TEXT) RETURNS TEXT
LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE WHEN samyak_v12144b_valid_mobile10(p) IS NULL THEN NULL
              ELSE encode(sha256(convert_to(samyak_v12144b_valid_mobile10(p), 'UTF8')), 'hex') END
$$;

-- ---------------------------------------------------------------------------
-- BEFORE snapshot
-- ---------------------------------------------------------------------------
CREATE TEMP TABLE v12144b_before ON COMMIT DROP AS
SELECT
  (SELECT COUNT(*) FROM admissions) AS admissions_rows,
  (SELECT COALESCE(MAX(n), 0) FROM (SELECT COUNT(*) n FROM admissions WHERE mobile_hash IS NOT NULL GROUP BY mobile_hash) g) AS largest_hash_group,
  (SELECT COUNT(*) FROM admissions WHERE samyak_v12144b_valid_mobile10(mobile_raw) IS NULL AND mobile_hash IS NOT NULL) AS invalid_mobiles_with_hash,
  (SELECT COUNT(*) FROM fee_receipts WHERE audit_status <> 'REJECTED') AS live_receipts,
  (SELECT COALESCE(SUM(amount), 0) FROM fee_receipts WHERE audit_status <> 'REJECTED') AS live_receipts_rs,
  (SELECT COALESCE(SUM(receipts_sum_dedup), 0) FROM v_canonical_student_fee_ledger) AS canonical_receipts_dedup_rs,
  (SELECT COALESCE(SUM(total_paid), 0) FROM admissions) AS total_paid_rs,
  (SELECT COUNT(*) FROM admissions WHERE status <> 'CANCELLED' AND COALESCE(net_payable_fee, 0) > 0 AND total_paid > net_payable_fee) AS paid_gt_net_rows,
  (SELECT COALESCE(SUM(total_paid - net_payable_fee), 0) FROM admissions WHERE status <> 'CANCELLED' AND COALESCE(net_payable_fee, 0) > 0 AND total_paid > net_payable_fee) AS paid_gt_net_rs;
\echo '== BEFORE =='
SELECT * FROM v12144b_before;

-- ===========================================================================
-- A1. Blank / placeholder mobile hashes → NULL, then guard
-- ===========================================================================
\echo '== A1. placeholder mobiles to un-hash (by shape) =='
SELECT regexp_replace(right(regexp_replace(mobile_raw, '\D', '', 'g'), 10), '[0-9]', '9', 'g') AS shape,
       right(regexp_replace(mobile_raw, '\D', '', 'g'), 10) = '0000000000' AS all_zero, COUNT(*)
  FROM admissions
 WHERE samyak_v12144b_valid_mobile10(mobile_raw) IS NULL AND mobile_hash IS NOT NULL
 GROUP BY 1, 2 ORDER BY 3 DESC LIMIT 10;

-- mobile_hash is a GENERATED column (sha256 of all digits) — on PG 15 the expression can only change by
-- drop + re-add. The new expression is the write-time guard for every writer: a placeholder / blank /
-- invalid mobile generates NULL, a valid one hashes its canonical last 10 digits. No view or function
-- depends on the column (checked live); its index is recreated below.
DROP INDEX IF EXISTS idx_adm_mobile_hash;
ALTER TABLE admissions DROP COLUMN mobile_hash;
ALTER TABLE admissions ADD COLUMN mobile_hash TEXT GENERATED ALWAYS AS (
  CASE
    WHEN right(regexp_replace(mobile_raw, '\D', '', 'g'), 10) ~ '^[6-9][0-9]{9}$'
     AND right(regexp_replace(mobile_raw, '\D', '', 'g'), 10) !~ '^([0-9])\1{9}$'
     AND right(regexp_replace(mobile_raw, '\D', '', 'g'), 10) NOT IN ('9105106105', '7413850777', '7413810777', '9876543210', '9999999999')
    THEN encode(digest(right(regexp_replace(mobile_raw, '\D', '', 'g'), 10), 'sha256'), 'hex')
  END
) STORED;
CREATE INDEX IF NOT EXISTS idx_adm_mobile_hash ON admissions (mobile_hash);

ALTER TABLE admissions DROP CONSTRAINT IF EXISTS admissions_mobile_hash_not_placeholder_v12144b;
ALTER TABLE admissions ADD CONSTRAINT admissions_mobile_hash_not_placeholder_v12144b
  CHECK (mobile_hash IS NULL OR mobile_hash NOT IN (
    'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',  -- sha256('')
    '84d9c4b849506b6d8f8075a9000e7e0a254be71060ea889fad3c88395988f4fc'   -- sha256('0000000000')
  )) NOT VALID;
ALTER TABLE admissions VALIDATE CONSTRAINT admissions_mobile_hash_not_placeholder_v12144b;

\echo '== A1 guard self-test: placeholder insert-path must hash to NULL =='
SELECT samyak_v12144b_mobile_hash('0000000000') AS zero_hash, samyak_v12144b_mobile_hash('') AS blank_hash,
       samyak_v12144b_mobile_hash('+91 98290 12345') IS NOT NULL AS real_hashes;

-- ===========================================================================
-- A2. Soft-void duplicate receipts (same key as v_canonical_student_fee_ledger dedup)
-- ===========================================================================
CREATE TEMP TABLE v12144b_rcpt ON COMMIT DROP AS
SELECT f.receipt_id, f.receipt_no, f.enrollment_id, f.amount, f.branch_label, f.audit_status, f.entry_source,
       CASE WHEN f.receipt_no ~* '^(NEW[-_]|ADM-|SH104[67]-NEW-)' OR UPPER(COALESCE(f.receipt_type, '')) IN ('NEW', 'NEW_ADMISSION', 'ADMISSION') THEN 'NEW' ELSE 'DUE' END AS kind,
       COALESCE(NULLIF(SUBSTRING(COALESCE(f.submitted_date_ist, ''), 1, 10), ''), TO_CHAR(f.receipt_date, 'YYYY-MM-DD'), '') AS ymd,
       ROUND(GREATEST(0, COALESCE(f.amount, 0)))::BIGINT AS amt,
       ROW_NUMBER() OVER (
         PARTITION BY f.enrollment_id,
                      CASE WHEN f.receipt_no ~* '^(NEW[-_]|ADM-|SH104[67]-NEW-)' OR UPPER(COALESCE(f.receipt_type, '')) IN ('NEW', 'NEW_ADMISSION', 'ADMISSION') THEN 'NEW' ELSE 'DUE' END,
                      COALESCE(NULLIF(SUBSTRING(COALESCE(f.submitted_date_ist, ''), 1, 10), ''), TO_CHAR(f.receipt_date, 'YYYY-MM-DD'), ''),
                      ROUND(GREATEST(0, COALESCE(f.amount, 0)))::BIGINT
         ORDER BY ((COALESCE(f.entry_source, '') IN ('V751_CONSOLIDATED', 'PORTAL_CANONICAL_V1218', 'PORTAL_V12119_CANONICAL') OR COALESCE(f.branch_label, '') <> '')
                   AND COALESCE(f.receipt_no, '') !~* '^(FEE-|SH1046-|SH1047-|PGADM-|ADM-)') DESC,
                  (f.audit_status = 'VERIFIED') DESC,
                  CASE f.entry_source WHEN 'V751_CONSOLIDATED' THEN 1 WHEN 'PORTAL_V12119_CANONICAL' THEN 2 WHEN 'PORTAL_V12139_RECONCILED' THEN 3 ELSE 4 END,
                  f.created_at NULLS LAST, f.receipt_no) AS rn,
       FIRST_VALUE(f.receipt_no) OVER (
         PARTITION BY f.enrollment_id,
                      CASE WHEN f.receipt_no ~* '^(NEW[-_]|ADM-|SH104[67]-NEW-)' OR UPPER(COALESCE(f.receipt_type, '')) IN ('NEW', 'NEW_ADMISSION', 'ADMISSION') THEN 'NEW' ELSE 'DUE' END,
                      COALESCE(NULLIF(SUBSTRING(COALESCE(f.submitted_date_ist, ''), 1, 10), ''), TO_CHAR(f.receipt_date, 'YYYY-MM-DD'), ''),
                      ROUND(GREATEST(0, COALESCE(f.amount, 0)))::BIGINT
         ORDER BY ((COALESCE(f.entry_source, '') IN ('V751_CONSOLIDATED', 'PORTAL_CANONICAL_V1218', 'PORTAL_V12119_CANONICAL') OR COALESCE(f.branch_label, '') <> '')
                   AND COALESCE(f.receipt_no, '') !~* '^(FEE-|SH1046-|SH1047-|PGADM-|ADM-)') DESC,
                  (f.audit_status = 'VERIFIED') DESC,
                  CASE f.entry_source WHEN 'V751_CONSOLIDATED' THEN 1 WHEN 'PORTAL_V12119_CANONICAL' THEN 2 WHEN 'PORTAL_V12139_RECONCILED' THEN 3 ELSE 4 END,
                  f.created_at NULLS LAST, f.receipt_no) AS keeper_no
  FROM fee_receipts f
 WHERE COALESCE(f.amount, 0) > 0
   AND COALESCE(UPPER(f.audit_status), '') NOT IN ('VOID', 'VOIDED', 'VOID_DUPLICATE', 'VOID_DUPLICATE_RETRY', 'QUARANTINED_DUPLICATE', 'DUPLICATE', 'CANCELLED', 'REJECTED')
   AND COALESCE(f.payload_json->>'voided', 'false') <> 'true'
   AND COALESCE(f.payload_json->>'isVoided', 'false') <> 'true';

\echo '== A2. duplicate receipts to soft-void (by keeper source) =='
SELECT COUNT(*) AS dup_rows, COUNT(DISTINCT enrollment_id) AS students, COALESCE(SUM(amount), 0) AS dup_rs FROM v12144b_rcpt WHERE rn > 1;
\echo '== A2. Priyanshu 2611-21589 (report example) =='
SELECT receipt_no, amount, audit_status, entry_source, rn, keeper_no FROM v12144b_rcpt WHERE enrollment_id = '2611-21589' ORDER BY rn;

INSERT INTO samyak_v12136_forensic_quarantine_log
  (quarantine_id, table_name, record_id, canonical_kept_id, reason, amount_rs, branch, original_row_json, quarantined_by, quarantined_at)
SELECT 'QV12144B-' || r.receipt_no, 'fee_receipts', r.receipt_no, r.keeper_no,
       'v12.1.44b exact duplicate receipt (same enrolment + kind + IST date + amount as keeper)', r.amount, r.branch_label,
       to_jsonb(f.*), 'system_v12144b_integrity', NOW()
  FROM v12144b_rcpt r JOIN fee_receipts f ON f.receipt_id = r.receipt_id
 WHERE r.rn > 1
   AND NOT EXISTS (SELECT 1 FROM samyak_v12136_forensic_quarantine_log q WHERE q.quarantine_id = 'QV12144B-' || r.receipt_no);

UPDATE fee_receipts f
   SET audit_status = 'REJECTED',
       audit_notes = LEFT(CONCAT_WS(' | ', NULLIF(f.audit_notes, ''), 'V12144B_DUP_VOID keeper=' || r.keeper_no), 1000),
       payload_json = COALESCE(f.payload_json, '{}'::jsonb) || jsonb_build_object('voidedDuplicateV12144b', true, 'keeperReceiptNo', r.keeper_no)
  FROM v12144b_rcpt r
 WHERE f.receipt_id = r.receipt_id AND r.rn > 1;

-- ===========================================================================
-- A3. Constraints + atomic wrapper
-- ===========================================================================
\echo '== A3. idempotency keys still duplicated among live receipts (must be 0 before the unique index) =='
SELECT idempotency_key, COUNT(*) FROM fee_receipts
 WHERE COALESCE(idempotency_key, '') <> '' AND audit_status <> 'REJECTED' GROUP BY 1 HAVING COUNT(*) > 1;
CREATE UNIQUE INDEX IF NOT EXISTS uq_fee_receipts_idem_live_v12144b
  ON fee_receipts (idempotency_key)
  WHERE COALESCE(idempotency_key, '') <> '' AND audit_status <> 'REJECTED';

-- Soft duplicate guard: an exact live duplicate is stored as REJECTED (never an error to the writer).
CREATE OR REPLACE FUNCTION samyak_v12144b_fee_receipt_dup_guard() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  k_kind TEXT := CASE WHEN NEW.receipt_no ~* '^(NEW[-_]|ADM-|SH104[67]-NEW-)' OR UPPER(COALESCE(NEW.receipt_type, '')) IN ('NEW', 'NEW_ADMISSION', 'ADMISSION') THEN 'NEW' ELSE 'DUE' END;
  k_ymd TEXT := COALESCE(NULLIF(SUBSTRING(COALESCE(NEW.submitted_date_ist, ''), 1, 10), ''), TO_CHAR(NEW.receipt_date, 'YYYY-MM-DD'), '');
  keeper TEXT;
BEGIN
  IF COALESCE(current_setting('samyak.integrity_override', true), '') = 'on' THEN RETURN NEW; END IF;
  IF COALESCE(NEW.audit_status, '') = 'REJECTED' THEN RETURN NEW; END IF;
  SELECT f.receipt_no INTO keeper
    FROM fee_receipts f
   WHERE f.enrollment_id = NEW.enrollment_id
     AND f.audit_status <> 'REJECTED'
     AND ROUND(GREATEST(0, COALESCE(f.amount, 0))) = ROUND(GREATEST(0, COALESCE(NEW.amount, 0)))
     AND (CASE WHEN f.receipt_no ~* '^(NEW[-_]|ADM-|SH104[67]-NEW-)' OR UPPER(COALESCE(f.receipt_type, '')) IN ('NEW', 'NEW_ADMISSION', 'ADMISSION') THEN 'NEW' ELSE 'DUE' END) = k_kind
     AND COALESCE(NULLIF(SUBSTRING(COALESCE(f.submitted_date_ist, ''), 1, 10), ''), TO_CHAR(f.receipt_date, 'YYYY-MM-DD'), '') = k_ymd
   LIMIT 1;
  IF keeper IS NOT NULL THEN
    NEW.audit_status := 'REJECTED';
    NEW.audit_notes := LEFT(CONCAT_WS(' | ', NULLIF(NEW.audit_notes, ''), 'V12144B_AUTO_DUP keeper=' || keeper), 1000);
    NEW.payload_json := COALESCE(NEW.payload_json, '{}'::jsonb) || jsonb_build_object('voidedDuplicateV12144b', true, 'keeperReceiptNo', keeper);
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_samyak_v12144b_fee_receipt_dup_guard ON fee_receipts;
CREATE TRIGGER trg_samyak_v12144b_fee_receipt_dup_guard
  BEFORE INSERT ON fee_receipts
  FOR EACH ROW EXECUTE FUNCTION samyak_v12144b_fee_receipt_dup_guard();

\echo '== A3. CHECK pre-flight (each must be 0) =='
SELECT (SELECT COUNT(*) FROM admissions WHERE net_payable_fee < 0) AS neg_net,
       (SELECT COUNT(*) FROM admissions WHERE next_due_amount < 0) AS neg_next_due;
ALTER TABLE admissions DROP CONSTRAINT IF EXISTS admissions_net_payable_nonneg_v12144b;
ALTER TABLE admissions ADD CONSTRAINT admissions_net_payable_nonneg_v12144b CHECK (net_payable_fee IS NULL OR net_payable_fee >= 0) NOT VALID;
ALTER TABLE admissions VALIDATE CONSTRAINT admissions_net_payable_nonneg_v12144b;
ALTER TABLE admissions DROP CONSTRAINT IF EXISTS admissions_next_due_nonneg_v12144b;
ALTER TABLE admissions ADD CONSTRAINT admissions_next_due_nonneg_v12144b CHECK (next_due_amount IS NULL OR next_due_amount >= 0) NOT VALID;
ALTER TABLE admissions VALIDATE CONSTRAINT admissions_next_due_nonneg_v12144b;

-- Atomic receipt + admission credit (one transaction, per-student advisory lock, idempotent).
CREATE OR REPLACE FUNCTION samyak_v12144b_post_receipt_atomic(
  p_receipt_no TEXT, p_enrollment_id TEXT, p_amount NUMERIC, p_payment_mode TEXT, p_receipt_type TEXT,
  p_receipt_date DATE, p_entry_source TEXT, p_actor TEXT, p_idempotency_key TEXT, p_note TEXT
) RETURNS jsonb
LANGUAGE plpgsql AS $$
DECLARE
  a admissions%ROWTYPE;
  new_paid NUMERIC;
BEGIN
  IF COALESCE(p_amount, 0) <= 0 THEN RAISE EXCEPTION 'AMOUNT_MUST_BE_POSITIVE'; END IF;
  PERFORM pg_advisory_xact_lock(hashtext('v12144b-receipt:' || UPPER(BTRIM(p_enrollment_id))));
  IF EXISTS (SELECT 1 FROM fee_receipts WHERE receipt_no = p_receipt_no)
     OR (COALESCE(p_idempotency_key, '') <> '' AND EXISTS (SELECT 1 FROM fee_receipts WHERE idempotency_key = p_idempotency_key AND audit_status <> 'REJECTED')) THEN
    RETURN jsonb_build_object('ok', true, 'duplicate', true, 'receiptNo', p_receipt_no);
  END IF;
  SELECT * INTO a FROM admissions WHERE enrollment_id = p_enrollment_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'ADMISSION_NOT_FOUND %', p_enrollment_id; END IF;
  INSERT INTO fee_receipts (receipt_no, enrollment_id, branch_code, ownership_group, receipt_type, payment_mode, amount,
                            receipt_date, submitted_date_ist, audit_status, audit_notes, entry_source, branch_label, student_name,
                            settled, idempotency_key, collected_by)
  VALUES (p_receipt_no, a.enrollment_id, a.branch_code, a.ownership_group, p_receipt_type, p_payment_mode, p_amount,
          p_receipt_date, TO_CHAR(p_receipt_date, 'YYYY-MM-DD'), CASE WHEN p_payment_mode = 'CASH' THEN 'PENDING' ELSE 'VERIFIED' END,
          p_note, p_entry_source, a.branch_code, a.student_name, p_payment_mode <> 'CASH', NULLIF(p_idempotency_key, ''), p_actor);
  new_paid := COALESCE(a.total_paid, 0) + p_amount;
  UPDATE admissions
     SET total_paid = new_paid,
         last_payment_date = GREATEST(COALESCE(last_payment_date, p_receipt_date), p_receipt_date),
         updated_at = NOW()
   WHERE enrollment_id = a.enrollment_id;
  INSERT INTO payment_audit_log (enrollment_id, norm_enrollment_id, action_type, source_surface, prev_total_fee, prev_fees_paid,
                                 prev_balance_due, new_total_fee, new_fees_paid, new_balance_due, delta_paid, receipt_ref, reason, actor_email)
  VALUES (a.enrollment_id, UPPER(REPLACE(a.enrollment_id, '-', '')), 'V12144B_ATOMIC_RECEIPT_CREDIT', p_entry_source,
          a.net_payable_fee, a.total_paid, a.balance_due, a.net_payable_fee, new_paid, GREATEST(0, COALESCE(a.net_payable_fee, 0) - new_paid),
          p_amount, p_receipt_no, LEFT(COALESCE(p_note, ''), 500), p_actor);
  RETURN jsonb_build_object('ok', true, 'duplicate', false, 'receiptNo', p_receipt_no, 'newPaid', new_paid);
END $$;

-- ===========================================================================
-- A4. The 3 auto-resolvable paid > net_fee rows (/tmp/samyak_pg_sheets_diff_report.md)
-- ===========================================================================
\echo '== A4. BEFORE =='
SELECT enrollment_id, student_name, net_payable_fee, total_paid, balance_due FROM admissions
 WHERE enrollment_id IN ('2609-21385', '2609-21348', '2606-21735', '2606-21758', '2611-21554') ORDER BY 1;

CREATE TEMP TABLE v12144b_realloc (from_eid TEXT, to_eid TEXT, amt NUMERIC, reason TEXT) ON COMMIT DROP;
INSERT INTO v12144b_realloc VALUES
  ('2609-21385', '2609-21348', 8000, 'Amrit Suthar: excess ₹8,000 on Google Sketchup = exact shortfall on same-mobile sibling 3Ds Max'),
  ('2606-21735', '2606-21758', 500,  'Gunjan Shekhawat: excess ₹500 on Adobe Premiere Pro = exact shortfall on same-mobile sibling e-Commerce');

-- Guard: only move while the excess and the sibling shortfall are still exactly equal (idempotent).
DELETE FROM v12144b_realloc r
 WHERE NOT EXISTS (
   SELECT 1 FROM admissions s, admissions t
    WHERE s.enrollment_id = r.from_eid AND t.enrollment_id = r.to_eid
      AND s.total_paid - s.net_payable_fee = r.amt
      AND t.net_payable_fee - t.total_paid = r.amt
      AND s.mobile_hash IS NOT NULL AND s.mobile_hash = t.mobile_hash);

INSERT INTO payment_audit_log (enrollment_id, norm_enrollment_id, action_type, source_surface, prev_total_fee, prev_fees_paid,
                               prev_balance_due, new_total_fee, new_fees_paid, new_balance_due, delta_paid, receipt_ref, reason, actor_email)
SELECT a.enrollment_id, UPPER(REPLACE(a.enrollment_id, '-', '')), 'V12144B_SIBLING_REALLOCATION', 'MIGRATION_006',
       a.net_payable_fee, a.total_paid, a.balance_due, a.net_payable_fee,
       a.total_paid + CASE WHEN a.enrollment_id = r.to_eid THEN r.amt ELSE -r.amt END,
       GREATEST(0, a.net_payable_fee - (a.total_paid + CASE WHEN a.enrollment_id = r.to_eid THEN r.amt ELSE -r.amt END)),
       CASE WHEN a.enrollment_id = r.to_eid THEN r.amt ELSE -r.amt END,
       'V12144B-REALLOC-' || r.from_eid || '>' || r.to_eid, r.reason, 'system_v12144b_integrity'
  FROM v12144b_realloc r JOIN admissions a ON a.enrollment_id IN (r.from_eid, r.to_eid);

UPDATE admissions a
   SET total_paid = a.total_paid + CASE WHEN a.enrollment_id = r.to_eid THEN r.amt ELSE -r.amt END,
       updated_at = NOW()
  FROM v12144b_realloc r
 WHERE a.enrollment_id IN (r.from_eid, r.to_eid);

-- Anvesha Bhatt ₹18 over a ₹1,20,000 fee: the ₹18 is real cash in her receipts → absorb it into the fee (rounding).
INSERT INTO payment_audit_log (enrollment_id, norm_enrollment_id, action_type, source_surface, prev_total_fee, prev_fees_paid,
                               prev_balance_due, new_total_fee, new_fees_paid, new_balance_due, delta_paid, receipt_ref, reason, actor_email)
SELECT enrollment_id, UPPER(REPLACE(enrollment_id, '-', '')), 'V12144B_ROUNDING_FEE_ADJUST', 'MIGRATION_006',
       net_payable_fee, total_paid, balance_due, total_paid, total_paid, 0, 0, 'V12144B-ROUND-2611-21554',
       'Anvesha Bhatt: ₹18 rounding over net fee absorbed into fee (cash received unchanged)', 'system_v12144b_integrity'
  FROM admissions WHERE enrollment_id = '2611-21554' AND total_paid - net_payable_fee = 18;
UPDATE admissions
   SET gross_booked_fee = gross_booked_fee + 18, updated_at = NOW()  -- net_payable_fee / balance_due are generated
 WHERE enrollment_id = '2611-21554' AND total_paid - net_payable_fee = 18;

\echo '== A4. AFTER =='
SELECT enrollment_id, student_name, net_payable_fee, total_paid, balance_due FROM admissions
 WHERE enrollment_id IN ('2609-21385', '2609-21348', '2606-21735', '2606-21758', '2611-21554') ORDER BY 1;

-- ---------------------------------------------------------------------------
-- AFTER snapshot + invariants
-- ---------------------------------------------------------------------------
\echo '== BEFORE vs AFTER =='
SELECT 'before' AS side, b.* FROM v12144b_before b
UNION ALL
SELECT 'after',
  (SELECT COUNT(*) FROM admissions),
  (SELECT COALESCE(MAX(n), 0) FROM (SELECT COUNT(*) n FROM admissions WHERE mobile_hash IS NOT NULL GROUP BY mobile_hash) g),
  (SELECT COUNT(*) FROM admissions WHERE samyak_v12144b_valid_mobile10(mobile_raw) IS NULL AND mobile_hash IS NOT NULL),
  (SELECT COUNT(*) FROM fee_receipts WHERE audit_status <> 'REJECTED'),
  (SELECT COALESCE(SUM(amount), 0) FROM fee_receipts WHERE audit_status <> 'REJECTED'),
  (SELECT COALESCE(SUM(receipts_sum_dedup), 0) FROM v_canonical_student_fee_ledger),
  (SELECT COALESCE(SUM(total_paid), 0) FROM admissions),
  (SELECT COUNT(*) FROM admissions WHERE status <> 'CANCELLED' AND COALESCE(net_payable_fee, 0) > 0 AND total_paid > net_payable_fee),
  (SELECT COALESCE(SUM(total_paid - net_payable_fee), 0) FROM admissions WHERE status <> 'CANCELLED' AND COALESCE(net_payable_fee, 0) > 0 AND total_paid > net_payable_fee);

\echo '== INVARIANTS (all must be true) =='
SELECT
  (SELECT COALESCE(SUM(receipts_sum_dedup), 0) FROM v_canonical_student_fee_ledger) = (SELECT canonical_receipts_dedup_rs FROM v12144b_before) AS canonical_ledger_rs_unchanged,
  (SELECT COALESCE(SUM(total_paid), 0) FROM admissions) = (SELECT total_paid_rs FROM v12144b_before) AS total_paid_rs_unchanged,
  (SELECT COUNT(*) FROM admissions WHERE samyak_v12144b_valid_mobile10(mobile_raw) IS NULL AND mobile_hash IS NOT NULL) = 0 AS zero_placeholder_hashes,
  (SELECT COUNT(*) FROM (SELECT 1 FROM v12144b_rcpt r JOIN fee_receipts f ON f.receipt_id = r.receipt_id
                           WHERE r.rn = 1 AND f.audit_status = 'REJECTED') z) = 0 AS every_keeper_still_live;

-- DRY RUN: nothing is written. Change to COMMIT only after CMD review.
ROLLBACK;
