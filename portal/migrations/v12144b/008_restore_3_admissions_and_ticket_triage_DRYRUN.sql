-- ============================================================================
-- v12.1.44b · TRACK B · Restore 3 deleted paid admissions (₹33,000) + ticket triage (a)/(b) — DRY RUN
-- ----------------------------------------------------------------------------
-- Source of truth for every value below = the stored proofs in samyak_form_attachments_v760
-- (admission form PDF + fee receipt scan + payment screenshot) and the AUDIT/ACCOUNTS dept issue,
-- read 15-Dec-2026 22:00 IST. All three forms were VERIFIED_SQL on 07-Dec and later deleted.
--
--   2612-29608 Kushal Sharma   · RJ Jaipur Vidhyadhar Nagar · Spoken English · listed ₹11,500, agreed ₹4,000
--              (65% discount, AUDIT issue ISS-AUD-8927591 stays open for CMD) · ₹3,000 CASH 07-Dec
--              (receipt 202606-6434) · ₹1,000 due 09-Dec · form NEW_-589142-1021 · TKT-2026-1053
--   2612-24284 Mohit Pramanik  · MP Jabalpur Napier Town (Partner) · Cyber Security & Ethical Hacking (CEH)
--              ₹15,000 full fee · ₹15,000 UPI 07-Dec 14:05 (receipt 1274) · form NEW_-945625-3906
--              ⚠ payment screenshot shows payee "Shivangi Rai" (personal UPI) → receipt FLAGGED for Accounts
--              (ACCOUNTS issue ISS-ACC-4570328 SPLIT_SIBLING_SHARED_UTR stays open)
--   2612-28520 Tarun Singh Nathawat · RJ Jaipur Vaishali Nagar · SAP · listed ₹55,000, agreed ₹25,000
--              (55% discount, AUDIT issue ISS-AUD-3297225 stays open) · ₹15,000 UPI 07-Dec to Samyak IT
--              Solutions Paytm QR (receipt 202609-3505) · ₹10,000 due 07-Jan-2027 · form NEW_-132870-7963
--
-- Sheets: an outbox row is queued as HELD_V12144B_SHEET_CHECK (the v800 drainer ignores it). Release to
-- QUEUED only after the v12.1.44b PG-vs-Sheets diff confirms the student is missing from Admissions-2026.
--
-- Ticket triage (a)/(b) applied here: TKT-2026-1053 (restored), TKT-2026-1062 (Hathoj split admission fixed),
-- TKT-2026-1052 / TKT-2026-1061 (how to approve — answered), TKT-2026-1036 (no Kuchaman form still held).
-- Run:   psql "$SAMYAK_PG_URL" -v ON_ERROR_STOP=1 -f portal/migrations/v12144b/008_restore_3_admissions_and_ticket_triage_DRYRUN.sql
-- Apply: change the final ROLLBACK to COMMIT (CMD approval required). Idempotent on re-run.
-- ============================================================================
BEGIN;
SET LOCAL lock_timeout = '10s';
SELECT pg_advisory_xact_lock(1214102);   -- same lock as the v12.1.41 heal: never races a credit

CREATE TEMP TABLE v12144b_restore (
  enrollment_id TEXT, form_id TEXT, branch_code TEXT, ownership_group TEXT, branch_label TEXT,
  student_name TEXT, mobile_raw TEXT, course_name TEXT, counselor_name TEXT,
  gross NUMERIC, discount NUMERIC, paid NUMERIC, mode TEXT, receipt_status TEXT, settled BOOLEAN,
  pay_date DATE, next_due_date DATE, next_due NUMERIC, issue_id TEXT, note TEXT
) ON COMMIT DROP;
INSERT INTO v12144b_restore VALUES
  ('2612-29608', 'NEW_-589142-1021', 'RJ_JAIPUR_VIDHYADHAR_NAGAR', 'Brand Owned', 'RJ - Jaipur - Vidhyadhar Nagar',
   'Kushal Sharma', '8963818002', 'Spoken English', 'Meenakshi',
   11500, 7500, 3000, 'CASH', 'PENDING', FALSE, DATE '2026-12-07', DATE '2026-12-09', 1000, 'ISS-AUD-8927591',
   'v12.1.44b restore (TKT-2026-1053): fee receipt 202606-6434 ₹3,000 cash 07-Dec; agreed fee ₹4,000 (65% discount — AUDIT issue open)'),
  ('2612-24284', 'NEW_-945625-3906', 'MP_JABALPUR_NAPIER_TOWN', 'Partner', 'MP - Jabalpur - Napier Town',
   'Mohit Pramanik', '7247589481', 'Cyber Security & Ethical Hacking', 'Kajal',
   15000, 0, 15000, 'UPI', 'FLAGGED', TRUE, DATE '2026-12-07', NULL, 0, 'ISS-ACC-4570328',
   'v12.1.44b restore: fee receipt 1274 ₹15,000 UPI 07-Dec 14:05; payee on screenshot is a personal UPI name — Accounts must verify'),
  ('2612-28520', 'NEW_-132870-7963', 'RJ_JAIPUR_VAISHALI_NAGAR', 'Brand Owned', 'RJ - Jaipur - Vaishali Nagar',
   'Tarun Singh Nathawat', '7023251614', 'SAP', NULL,
   55000, 30000, 15000, 'UPI', 'PENDING', TRUE, DATE '2026-12-07', DATE '2027-01-07', 10000, 'ISS-AUD-3297225',
   'v12.1.44b restore: fee receipt 202609-3505 ₹15,000 UPI to Samyak IT Solutions Paytm QR 07-Dec; agreed fee ₹25,000 (55% discount — AUDIT issue open)');

\echo '== BEFORE: do the 3 admissions / receipts exist? =='
SELECT r.enrollment_id, r.student_name,
       EXISTS (SELECT 1 FROM admissions a WHERE a.enrollment_id = r.enrollment_id) AS admission_exists,
       EXISTS (SELECT 1 FROM fee_receipts f WHERE f.receipt_no = r.form_id) AS receipt_exists,
       (SELECT COUNT(*) FROM samyak_form_attachments_v760 p WHERE p.form_id = r.form_id) AS stored_proofs
  FROM v12144b_restore r ORDER BY 1;

-- Never restore over an unrelated student who already holds the same mobile + course.
DELETE FROM v12144b_restore r
 WHERE EXISTS (SELECT 1 FROM admissions a
                WHERE right(regexp_replace(a.mobile_raw, '\D', '', 'g'), 10) = r.mobile_raw
                  AND lower(a.course_name) = lower(r.course_name) AND a.status <> 'CANCELLED'
                  AND a.enrollment_id <> r.enrollment_id);

INSERT INTO admissions (enrollment_id, branch_code, ownership_group, student_name, mobile_raw, course_name, counselor_name,
                        gross_booked_fee, discount_amount, total_paid, admission_date, last_payment_date, next_due_date,
                        next_due_amount, journey_stage, has_admission_form, has_fee_undertaking, status, source_tab)
SELECT r.enrollment_id, r.branch_code, r.ownership_group, r.student_name, r.mobile_raw, r.course_name, r.counselor_name,
       r.gross, r.discount, r.paid, r.pay_date, r.pay_date, r.next_due_date, r.next_due,
       CASE WHEN r.gross - r.discount - r.paid > 0 THEN 'FEE_DUE' ELSE 'FEE_CLEARED' END, TRUE, TRUE, 'ACTIVE', 'Samyak'
  FROM v12144b_restore r
ON CONFLICT (enrollment_id) DO NOTHING;

WITH ins AS (
  INSERT INTO fee_receipts (receipt_no, enrollment_id, branch_code, ownership_group, receipt_type, payment_mode, amount,
                            has_screenshot, collected_by, receipt_date, submitted_date_ist, audit_status, audit_notes,
                            entry_source, branch_label, student_name, settled, idempotency_key, payload_json)
  SELECT r.form_id, r.enrollment_id, r.branch_code, r.ownership_group, 'NEW', r.mode, r.paid,
         TRUE, 'system_v12144b_restore', r.pay_date, TO_CHAR(r.pay_date, 'YYYY-MM-DD'), r.receipt_status, r.note,
         'PORTAL_V12144B_RESTORE', r.branch_label, r.student_name, r.settled, 'V12144B-RESTORE-' || r.form_id,
         jsonb_build_object('restoredV12144b', true, 'formId', r.form_id, 'proofFormId', r.form_id, 'deptIssueId', r.issue_id)
    FROM v12144b_restore r
   WHERE EXISTS (SELECT 1 FROM admissions a WHERE a.enrollment_id = r.enrollment_id AND a.source_tab = 'Samyak')
  ON CONFLICT (receipt_no) DO NOTHING
  RETURNING enrollment_id, receipt_no, amount
)
INSERT INTO payment_audit_log (enrollment_id, norm_enrollment_id, action_type, source_surface, prev_total_fee, prev_fees_paid,
                               prev_balance_due, new_total_fee, new_fees_paid, new_balance_due, delta_paid, receipt_ref, reason, actor_email)
SELECT ins.enrollment_id, UPPER(REPLACE(ins.enrollment_id, '-', '')), 'V12144B_RESTORE_DELETED_ADMISSION', 'MIGRATION_008',
       0, 0, 0, a.net_payable_fee, a.total_paid, a.balance_due, ins.amount, ins.receipt_no,
       'Restored deleted paid admission from stored admission form + fee receipt proofs (v12.1.44b Track B)', 'system_v12144b_restore'
  FROM ins JOIN admissions a ON a.enrollment_id = ins.enrollment_id;

INSERT INTO samyak_sheets_sync_outbox_v800 (sync_id, source_type, form_id, form_type, enrolment_id, student_or_title, branch, amount_rs,
                                            target_workbook, target_tab, gas_fn_name, normalized_payload_json, sync_status, attempts,
                                            last_error, idempotency_key)
SELECT 'V12144B-RESTORE-' || r.form_id, 'V12144B_RESTORE', r.form_id, 'NEW_ADMISSION', r.enrollment_id, r.student_name, r.branch_label, r.paid,
       '2026 Fees Received Form & Admissions-2026', 'NEW -> Admissions-2026 (Samyak/Distance/English/RS-CIT)', 'submitSmartAdmissionEntry',
       jsonb_build_object('formId', r.form_id, 'enrolmentId', r.enrollment_id, 'studentName', r.student_name, 'branch', r.branch_label,
                          'course', r.course_name, 'totalFees', r.gross - r.discount, 'amountRs', r.paid, 'paymentMode', r.mode,
                          'submittedDate', TO_CHAR(r.pay_date, 'YYYY-MM-DD')),
       'HELD_V12144B_SHEET_CHECK', 0, 'Held: release to QUEUED only if the PG-vs-Sheets diff shows this student missing from Admissions-2026',
       'V12144B-RESTORE-' || r.form_id
  FROM v12144b_restore r
 WHERE EXISTS (SELECT 1 FROM admissions a WHERE a.enrollment_id = r.enrollment_id)
   AND NOT EXISTS (SELECT 1 FROM samyak_sheets_sync_outbox_v800 o WHERE o.sync_id = 'V12144B-RESTORE-' || r.form_id);

UPDATE mumbai_form_sync_watchdog_v670 w
   SET sql_master_status = 'RESTORED_V12144B', diagnostic_note = 'v12.1.44b: admission + receipt restored from stored proofs', updated_at = NOW()
  FROM v12144b_restore r
 WHERE w.sub_id = r.form_id AND w.sql_master_status <> 'RESTORED_V12144B';

-- ===========================================================================
-- TKT-2026-1062 · Hathoj: one form (NEW_-261670-6407) produced two enrolment IDs 7 minutes apart on 15-Dec.
-- Keep 2612-24905 (the ID the form points to); move the ₹1,000 receipt onto it; cancel 2612-26630.
-- ===========================================================================
\echo '== TKT-2026-1062 BEFORE =='
SELECT enrollment_id, student_name, total_paid, status FROM admissions WHERE enrollment_id IN ('2612-24905', '2612-26630') ORDER BY 1;
CREATE TEMP TABLE v12144b_split ON COMMIT DROP AS
SELECT 1 AS ok
 WHERE EXISTS (SELECT 1 FROM samyak_submitted_forms_v751 WHERE form_id = 'NEW_-261670-6407' AND enrolment_id = '2612-24905')
   AND (SELECT COUNT(DISTINCT mobile_hash) FROM admissions WHERE enrollment_id IN ('2612-24905', '2612-26630')) = 1
   AND (SELECT COUNT(DISTINCT course_name) FROM admissions WHERE enrollment_id IN ('2612-24905', '2612-26630')) = 1
   AND EXISTS (SELECT 1 FROM admissions WHERE enrollment_id = '2612-26630' AND status <> 'CANCELLED');
INSERT INTO payment_audit_log (enrollment_id, norm_enrollment_id, action_type, source_surface, prev_total_fee, prev_fees_paid,
                               prev_balance_due, new_total_fee, new_fees_paid, new_balance_due, delta_paid, receipt_ref, reason, actor_email)
SELECT a.enrollment_id, UPPER(REPLACE(a.enrollment_id, '-', '')), 'V12144B_SPLIT_ADMISSION_MERGE', 'MIGRATION_008',
       a.net_payable_fee, a.total_paid, a.balance_due, a.net_payable_fee, 0, 0, -a.total_paid, 'NEW_-261670-6407',
       'TKT-2026-1062: duplicate enrolment of 2612-24905 created by the same form; receipt moved, this ID cancelled', 'system_v12144b_triage'
  FROM admissions a, v12144b_split s WHERE a.enrollment_id = '2612-26630';
UPDATE fee_receipts f SET enrollment_id = '2612-24905',
       audit_notes = LEFT(CONCAT_WS(' | ', NULLIF(f.audit_notes, ''), 'V12144B moved from duplicate 2612-26630 (TKT-2026-1062)'), 1000)
  FROM v12144b_split s WHERE f.enrollment_id = '2612-26630' AND f.receipt_no = 'NEW_-261670-6407';
UPDATE admissions a SET status = 'CANCELLED', total_paid = 0, updated_at = NOW()
  FROM v12144b_split s WHERE a.enrollment_id = '2612-26630';
\echo '== TKT-2026-1062 AFTER =='
SELECT a.enrollment_id, a.student_name, a.total_paid, a.status,
       (SELECT COALESCE(SUM(amount), 0) FROM fee_receipts f WHERE f.enrollment_id = a.enrollment_id AND f.audit_status <> 'REJECTED') AS live_receipts_rs
  FROM admissions a WHERE a.enrollment_id IN ('2612-24905', '2612-26630') ORDER BY 1;

-- ===========================================================================
-- Ticket triage (a) already fixed / (b) fixed in this release → RESOLVED with proof
-- ===========================================================================
CREATE TEMP TABLE v12144b_resolve (ticket_id TEXT, note TEXT, guard BOOLEAN) ON COMMIT DROP;
INSERT INTO v12144b_resolve VALUES
  ('TKT-2026-1053', 'v12.1.44b: Kushal Sharma 2612-29608 restored from the stored admission form + fee receipt (Spoken English, ₹3,000 cash paid of ₹4,000, ₹1,000 due). Visible in Students, 360° and Fees. 65% discount stays as a non-blocking AUDIT flag in Tasks → Approvals & Flags.',
   EXISTS (SELECT 1 FROM admissions WHERE enrollment_id = '2612-29608')),
  ('TKT-2026-1062', 'v12.1.44b: Hathoj double admission fixed — form NEW_-261670-6407 created 2612-24905 and 2612-26630 for Govind Singh (same mobile + course). Kept 2612-24905 with the ₹1,000 receipt; 2612-26630 cancelled with an audit row.',
   EXISTS (SELECT 1 FROM admissions WHERE enrollment_id = '2612-26630' AND status = 'CANCELLED')),
  ('TKT-2026-1052', 'v12.1.44 / 44b: approvals now live in ✅ Tasks → Approvals & Flags. Each row has Approve (1 click) and Reject / Reconsider (2 steps with Before → After). Tier 1 items auto-approve after 6 working hours.', TRUE),
  ('TKT-2026-1061', 'v12.1.44 / 44b: Sub-Admin correction gate — open ✅ Tasks → Corrections; every pending correction shows requester, branch, field and ₹ change with Approve / Resolve / Reject (audit-logged).', TRUE),
  ('TKT-2026-1036', 'v12.1.44 zero-hold: no Kuchaman City form is held any more (0 in QUEUED_*_APPROVAL); held forms now post live with a non-blocking review badge. Reopen with the form ID if one is still missing.',
   NOT EXISTS (SELECT 1 FROM samyak_submitted_forms_v751 WHERE branch ~* 'Kuchaman' AND settlement_status LIKE 'QUEUED\_%\_APPROVAL'));

UPDATE samyak_v1219_tickets t
   SET status = 'RESOLVED', resolution_note = r.note, resolved_at = COALESCE(t.resolved_at, NOW()), updated_at = NOW()
  FROM v12144b_resolve r
 WHERE t.ticket_id = r.ticket_id AND r.guard AND t.status IN ('OPEN', 'REOPENED', 'IN_PROGRESS');

-- ---------------------------------------------------------------------------
-- AFTER
-- ---------------------------------------------------------------------------
\echo '== AFTER: restored admissions =='
SELECT a.enrollment_id, a.student_name, a.course_name, a.net_payable_fee, a.total_paid, a.balance_due, a.status,
       (SELECT string_agg(f.receipt_no || ' ₹' || f.amount || ' ' || f.payment_mode || ' ' || f.audit_status, '; ') FROM fee_receipts f WHERE f.enrollment_id = a.enrollment_id) AS receipts
  FROM admissions a WHERE a.enrollment_id IN ('2612-29608', '2612-24284', '2612-28520') ORDER BY 1;
SELECT COUNT(*) AS restored_admissions, COALESCE(SUM(total_paid), 0) AS restored_paid_rs
  FROM admissions WHERE enrollment_id IN ('2612-29608', '2612-24284', '2612-28520');
\echo '== AFTER: tickets =='
SELECT ticket_id, status FROM samyak_v1219_tickets WHERE ticket_id IN (SELECT ticket_id FROM v12144b_resolve) ORDER BY 1;

-- DRY RUN: nothing is written. Change to COMMIT only after CMD review.
ROLLBACK;
