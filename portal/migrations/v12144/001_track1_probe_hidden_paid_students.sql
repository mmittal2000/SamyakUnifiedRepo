-- ============================================================================
-- v12.1.44 · TRACK 1 (P0-2) · READ-ONLY PROBE — paid students hidden behind holds
-- Subject: TKT-1053 · Kushal Sharma · 2612-29608 · 8963818002 / 9256782262 ·
--          TSS-AID-1921801 · Vidhyadhar Nagar · 07-Dec-2026 · ₹3,000 paid ·
--          ₹4,000 agreed vs ₹11,500 listed (>15% discount → NON-BLOCKING audit badge)
--
-- 100% read-only: every statement is a SELECT inside a READ ONLY transaction.
-- Run (iMac, Cloud SQL proxy on 127.0.0.1:15432; DB URL from your local scratch file):
--   psql "$SAMYAK_PG_URL" -v ON_ERROR_STOP=1 -f portal/migrations/v12144/001_track1_probe_hidden_paid_students.sql
-- Env var NAMES only — never paste the URL into chat or commit it.
-- ============================================================================
BEGIN TRANSACTION READ ONLY;

\echo '== A1. Kushal — admissions by ID (hyphen/no-hyphen) or either mobile (last 10 digits) =='
SELECT enrollment_id, student_name, branch_code, course_name, status, journey_stage,
       gross_booked_fee, discount_amount, net_payable_fee, total_paid, balance_due,
       admission_date, last_payment_date, source_tab, created_at, updated_at
  FROM admissions
 WHERE UPPER(REPLACE(BTRIM(enrollment_id), '-', '')) = '261229608'
    OR RIGHT(REGEXP_REPLACE(COALESCE(mobile_raw, ''), '\D', '', 'g'), 10) IN ('8963818002', '9256782262')
 ORDER BY created_at;

\echo '== A2. Kushal — submitted forms (by ID, either mobile, or TSS-AID in payload) =='
SELECT form_id, submitted_date, form_type, enrolment_id, student_or_title, branch, amount_rs, mode,
       settled, settlement_status, submitted_by,
       payload_json->>'cmdHoldOldScreenshot'  AS cmd_hold_old_ss,
       payload_json->>'flaggedOldScreenshot'  AS flagged_old_ss,
       payload_json->>'pendingCmdCreditRs'    AS pending_cmd_credit_rs,
       payload_json->>'discountPct'           AS discount_pct,
       created_at
  FROM samyak_submitted_forms_v751
 WHERE UPPER(REPLACE(BTRIM(COALESCE(enrolment_id, '')), '-', '')) LIKE '%261229608%'
    OR payload_json::text ~ '(8963818002|9256782262|TSS-AID-1921801)'
 ORDER BY created_at;

\echo '== A3. Kushal — fee_receipts / payment_audit_log =='
SELECT receipt_no, enrollment_id, receipt_type, payment_mode, amount, receipt_date, entry_source, created_at
  FROM fee_receipts
 WHERE UPPER(REPLACE(BTRIM(enrollment_id), '-', '')) = '261229608'
 ORDER BY created_at;
SELECT enrollment_id, action_type, source_surface, prev_fees_paid, new_fees_paid, delta_paid, receipt_ref, reason, created_at
  FROM payment_audit_log
 WHERE UPPER(REPLACE(BTRIM(enrollment_id), '-', '')) = '261229608'
 ORDER BY created_at;

\echo '== A4. Kushal — dept issues / auto approvals / tickets =='
SELECT issue_id, department, status, branch, enrolment_id, form_id, form_type, amount_rs,
       payload_json->>'constraintCode' AS constraint_code, created_at
  FROM mumbai_dept_issues_v770
 WHERE UPPER(REPLACE(BTRIM(COALESCE(enrolment_id, '')), '-', '')) = '261229608'
    OR payload_json::text ~ '(8963818002|9256782262|TSS-AID-1921801)'
 ORDER BY created_at;
SELECT ticket_id, status, category, urgency, branch, title, LEFT(description, 240) AS description_240,
       resolution_note, created_at, resolved_at
  FROM samyak_v1219_tickets
 WHERE ticket_id = 'TKT-1053' OR title ~* '(kushal|2612-29608)' OR description ~* '(kushal|2612-29608|8963818002)';

\echo '== A5. Kushal — certificates =='
SELECT cert_uid, queue_stage, enrollment_id, full_name, cert_course, branch, updated_at
  FROM mumbai_certificates_v34
 WHERE UPPER(REPLACE(BTRIM(COALESCE(enrollment_id, '')), '-', '')) = '261229608'
    OR search_hay ~ '(8963818002|9256782262)';

-- ----------------------------------------------------------------------------
-- B. EVERY OTHER paid (> ₹0) student / form hidden behind a hold
-- ----------------------------------------------------------------------------
\echo '== B1. Paid forms withheld by CMD old-screenshot hold (credit never applied) =='
SELECT f.form_id, f.submitted_date, f.form_type, f.enrolment_id, f.student_or_title, f.branch, f.amount_rs,
       f.settlement_status, (p.receipt_ref IS NOT NULL) AS credit_applied
  FROM samyak_submitted_forms_v751 f
  LEFT JOIN LATERAL (SELECT receipt_ref FROM payment_audit_log WHERE receipt_ref = f.form_id LIMIT 1) p ON TRUE
 WHERE COALESCE(f.amount_rs, 0) > 0
   AND (f.payload_json->>'cmdHoldOldScreenshot' = 'true' OR f.settlement_status = 'CMD_HOLD_OLD_SCREENSHOT')
 ORDER BY f.created_at;

\echo '== B2. Paid forms parked under PENDING DEPT APPROVAL (QUEUED_*_APPROVAL / v770 dept issues) =='
SELECT f.form_id, f.submitted_date, f.form_type, f.enrolment_id, f.student_or_title, f.branch, f.amount_rs,
       f.settlement_status, i.issue_id, i.department, i.status AS issue_status,
       i.payload_json->>'constraintCode' AS constraint_code
  FROM samyak_submitted_forms_v751 f
  LEFT JOIN mumbai_dept_issues_v770 i ON i.form_id = f.form_id
 WHERE COALESCE(f.amount_rs, 0) > 0
   AND (f.settlement_status LIKE 'QUEUED\_%\_APPROVAL' OR i.status = 'PENDING_DEPT_APPROVAL')
 ORDER BY f.created_at;

\echo '== B3. Paid NEW_ADMISSION forms with NO live admissions row (invisible in Students / 360 / Fees) =='
SELECT f.form_id, f.submitted_date, f.enrolment_id, f.student_or_title, f.branch, f.amount_rs, f.settlement_status
  FROM samyak_submitted_forms_v751 f
 WHERE f.form_type = 'NEW_ADMISSION'
   AND COALESCE(f.amount_rs, 0) > 0
   AND UPPER(COALESCE(f.settlement_status, '')) NOT IN ('VOID','VOIDED','VOID_DUPLICATE','CANCELLED','REJECTED','DUPLICATE')
   AND NOT EXISTS (
     SELECT 1 FROM admissions a
      WHERE UPPER(REPLACE(BTRIM(a.enrollment_id), '-', '')) = UPPER(REPLACE(BTRIM(COALESCE(f.enrolment_id, '')), '-', '')))
 ORDER BY f.created_at;

\echo '== B4. Admissions with money paid but parked ON_HOLD =='
SELECT enrollment_id, student_name, branch_code, course_name, status, total_paid, balance_due, updated_at
  FROM admissions
 WHERE status = 'ON_HOLD' AND COALESCE(total_paid, 0) > 0
 ORDER BY updated_at DESC;

\echo '== B5. Summary counts =='
SELECT
  (SELECT COUNT(*) FROM samyak_submitted_forms_v751 f WHERE COALESCE(f.amount_rs,0) > 0
      AND (f.payload_json->>'cmdHoldOldScreenshot' = 'true' OR f.settlement_status = 'CMD_HOLD_OLD_SCREENSHOT')
      AND NOT EXISTS (SELECT 1 FROM payment_audit_log p WHERE p.receipt_ref = f.form_id)) AS old_ss_hold_uncredited,
  (SELECT COALESCE(SUM(f.amount_rs),0) FROM samyak_submitted_forms_v751 f WHERE COALESCE(f.amount_rs,0) > 0
      AND (f.payload_json->>'cmdHoldOldScreenshot' = 'true' OR f.settlement_status = 'CMD_HOLD_OLD_SCREENSHOT')
      AND NOT EXISTS (SELECT 1 FROM payment_audit_log p WHERE p.receipt_ref = f.form_id)) AS old_ss_hold_uncredited_rs,
  (SELECT COUNT(*) FROM samyak_submitted_forms_v751 WHERE COALESCE(amount_rs,0) > 0 AND settlement_status LIKE 'QUEUED\_%\_APPROVAL') AS queued_dept_approval,
  (SELECT COUNT(*) FROM admissions WHERE status = 'ON_HOLD' AND COALESCE(total_paid,0) > 0) AS paid_on_hold_admissions;

ROLLBACK;
