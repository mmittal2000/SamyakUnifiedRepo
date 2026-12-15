-- ============================================================================
-- v12.1.44 · TRACK 1 (P0-2) · RESTORE hidden paid students — DRY RUN (ends in ROLLBACK)
--
-- What it does (inside ONE transaction):
--   1. Old-screenshot CMD holds (DUE forms, credit never applied — no payment_audit_log
--      row with receipt_ref = form_id): credit admissions.total_paid (capped at net payable),
--      insert fee_receipts (ON CONFLICT DO NOTHING), write payment_audit_log
--      (receipt_ref = form_id → the v12.1.41 heal worker treats it as ALREADY_APPLIED),
--      queue the Admissions-2026 1-way PG→Sheets outbox row, and flip the form to
--      LIVE_AUDIT_FLAG_OLD_SCREENSHOT (non-blocking badge, cmdHoldOldScreenshot=false).
--   2. QUEUED_<DEPT>_APPROVAL settlement labels → LIVE_FLAGGED_<DEPT>_REVIEW. v770 dept
--      issues KEEP status PENDING_DEPT_APPROVAL (so they stay in Tasks → Approvals &
--      Discrepancies) but are marked nonBlocking=true. The >15% discount flag is kept as a badge.
--   3. Paid admissions parked ON_HOLD → ACTIVE (visible in Students, 360° Active & All-Time, Fees).
--   4. TKT-2026-1053 → RESOLVED only if Kushal's admission exists; 4b reports the deleted-admission class.
--
-- Review the printed BEFORE/AFTER, then to APPLY: copy this file, change the final
-- ROLLBACK to COMMIT, and run it once (CMD approval required). Idempotent on re-run.
--   psql "$SAMYAK_PG_URL" -v ON_ERROR_STOP=1 -f portal/migrations/v12144/002_track1_restore_hidden_paid_DRYRUN.sql
-- ============================================================================
BEGIN;
SET LOCAL statement_timeout = '120s';
SET LOCAL lock_timeout = '10s';
-- Same advisory lock as the v12.1.41 heal worker: never race it.
SELECT pg_advisory_xact_lock(1214102);

-- ---------------------------------------------------------------------------
-- 1. Old-screenshot holds that never credited
-- ---------------------------------------------------------------------------
CREATE TEMP TABLE v12144_hold ON COMMIT DROP AS
SELECT f.form_id, f.form_type, f.branch, f.mode, f.submitted_date,
       ROUND(COALESCE(f.amount_rs, 0))::bigint AS amt,
       a.enrollment_id, a.student_name, a.branch_code, a.ownership_group,
       ROUND(COALESCE(a.total_paid, 0))::bigint      AS prev_paid,
       ROUND(COALESCE(a.net_payable_fee, 0))::bigint AS net_fee,
       ROUND(COALESCE(a.balance_due, 0))::bigint     AS prev_due,
       COALESCE(NULLIF(SUBSTRING(f.submitted_date, 1, 10), ''), TO_CHAR(f.created_at AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD'))::date AS ymd
  FROM samyak_submitted_forms_v751 f
  JOIN admissions a
    ON UPPER(REPLACE(BTRIM(a.enrollment_id), '-', '')) = UPPER(REPLACE(BTRIM(COALESCE(f.enrolment_id, '')), '-', ''))
 WHERE COALESCE(f.amount_rs, 0) > 0
   AND f.form_type LIKE 'DUE%'
   AND (f.payload_json->>'cmdHoldOldScreenshot' = 'true' OR f.settlement_status = 'CMD_HOLD_OLD_SCREENSHOT')
   AND NOT EXISTS (SELECT 1 FROM payment_audit_log p WHERE p.receipt_ref = f.form_id)
   AND UPPER(COALESCE(a.status, '')) NOT IN ('CANCELLED', 'DROPOUT');

\echo '== 1a. Old-screenshot holds to credit (BEFORE) =='
SELECT form_id, enrollment_id, student_name, amt, prev_paid, net_fee, prev_due,
       CASE WHEN net_fee > 0 AND prev_paid + amt > net_fee THEN 'SKIP_WOULD_EXCEED_NET_FEE' ELSE 'CREDIT' END AS action
  FROM v12144_hold ORDER BY ymd;

DELETE FROM v12144_hold WHERE net_fee > 0 AND prev_paid + amt > net_fee;

UPDATE admissions a
   SET total_paid = COALESCE(a.total_paid, 0) + h.amt,
       last_payment_date = GREATEST(COALESCE(a.last_payment_date, h.ymd), h.ymd),
       updated_at = NOW()
  FROM v12144_hold h
 WHERE a.enrollment_id = h.enrollment_id;

INSERT INTO fee_receipts (receipt_no, enrollment_id, branch_code, ownership_group, receipt_type, payment_mode, amount,
                          utr_number, collected_by, receipt_date, audit_status, audit_notes, entry_source, branch_label,
                          student_name, settled, idempotency_key)
SELECT 'V12144-' || h.form_id, h.enrollment_id, h.branch_code, h.ownership_group, 'DUE',
       CASE WHEN h.mode ~* 'cash' THEN 'CASH' WHEN h.mode ~* '(upi|paytm|phonepe|gpay|google ?pay|qr|bhim)' THEN 'UPI'
            WHEN h.mode ~* 'card' THEN 'CARD' WHEN h.mode ~* 'loan' THEN 'BY_LOAN' WHEN h.mode ~* 'cheque' THEN 'CHEQUE' ELSE 'ONLINE' END,
       h.amt, '', 'system_v12144_zero_hold_restore', h.ymd, 'FLAGGED',
       'v12.1.44 zero-hold: older payment screenshot — credited live, audit badge kept', 'PORTAL_LIVE', h.branch,
       h.student_name, TRUE, 'V12144-RESTORE-' || h.form_id
  FROM v12144_hold h
ON CONFLICT (receipt_no) DO NOTHING;

INSERT INTO payment_audit_log (enrollment_id, norm_enrollment_id, action_type, source_surface,
                               prev_total_fee, prev_fees_paid, prev_balance_due,
                               new_total_fee, new_fees_paid, new_balance_due,
                               delta_paid, receipt_ref, reason, actor_email)
SELECT h.enrollment_id, UPPER(REPLACE(h.enrollment_id, ' ', '')), 'DUE_FEE', 'V12144_ZERO_HOLD_RESTORE',
       h.net_fee, h.prev_paid, h.prev_due,
       ROUND(COALESCE(a.net_payable_fee, 0)), ROUND(COALESCE(a.total_paid, 0)), ROUND(COALESCE(a.balance_due, 0)),
       h.amt, h.form_id,
       'v12.1.44 zero-hold: older-screenshot CMD hold released; credit applied live, audit badge kept (TKT-1053 class)',
       'system_v12144_zero_hold_restore'
  FROM v12144_hold h JOIN admissions a ON a.enrollment_id = h.enrollment_id;

INSERT INTO samyak_sheets_sync_outbox_v800
  (sync_id, source_type, form_id, form_type, enrolment_id, student_or_title, branch, amount_rs,
   target_workbook, target_tab, gas_fn_name, normalized_payload_json, sync_status, attempts, last_error,
   idempotency_key, created_at, updated_at)
SELECT 'V12144-RESTORE-' || h.form_id, 'CANONICAL_FEE_LEDGER', h.form_id, 'DUE_FEE', h.enrollment_id,
       h.student_name || ' · ' || h.enrollment_id, h.branch, h.amt,
       'Admissions-2026', 'Admissions-2026', 'CLOUD_SQL_CANONICAL_LEDGER',
       jsonb_build_object('enrollmentId', h.enrollment_id, 'totalPaid', ROUND(COALESCE(a.total_paid, 0)),
                          'balanceDue', ROUND(COALESCE(a.balance_due, 0)), 'source', 'V12144_ZERO_HOLD_RESTORE'),
       'SYNCED', 0, '', 'V12144-RESTORE-' || h.form_id, NOW(), NOW()
  FROM v12144_hold h JOIN admissions a ON a.enrollment_id = h.enrollment_id
ON CONFLICT (sync_id) DO NOTHING;

UPDATE samyak_submitted_forms_v751 f
   SET settlement_status = 'LIVE_AUDIT_FLAG_OLD_SCREENSHOT',
       payload_json = COALESCE(f.payload_json, '{}'::jsonb)
                      || jsonb_build_object('cmdHoldOldScreenshot', false, 'auditFlagOldScreenshot', true,
                                            'pendingCmdCreditRs', 0, 'approvalAuthority', 'CMD_REVIEW_NON_BLOCKING',
                                            'v12144ZeroHoldRestoredAt', TO_CHAR(NOW() AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD HH24:MI') || ' IST'),
       remarks = COALESCE(NULLIF(f.remarks, ''), '') || ' | [v12.1.44 ZERO-HOLD: credit applied live; audit badge kept]'
 WHERE f.form_id IN (SELECT form_id FROM v12144_hold);

-- Holds whose credit was ALREADY applied (by CMD approve or heal) — just clear the hold label.
UPDATE samyak_submitted_forms_v751 f
   SET settlement_status = 'LIVE_AUDIT_FLAG_OLD_SCREENSHOT',
       payload_json = COALESCE(f.payload_json, '{}'::jsonb)
                      || jsonb_build_object('cmdHoldOldScreenshot', false, 'auditFlagOldScreenshot', true, 'pendingCmdCreditRs', 0)
 WHERE f.settlement_status = 'CMD_HOLD_OLD_SCREENSHOT'
   AND EXISTS (SELECT 1 FROM payment_audit_log p WHERE p.receipt_ref = f.form_id);

-- ---------------------------------------------------------------------------
-- 2. Dept-approval parking → live + non-blocking flag (issues stay in Approvals)
-- ---------------------------------------------------------------------------
\echo '== 2. QUEUED_*_APPROVAL labels to convert =='
SELECT settlement_status, COUNT(*) AS n, SUM(amount_rs) AS rs
  FROM samyak_submitted_forms_v751
 WHERE settlement_status LIKE 'QUEUED\_%\_APPROVAL' AND settlement_status <> 'QUEUED_CMD_APPROVAL'
 GROUP BY 1;

UPDATE samyak_submitted_forms_v751
   SET settlement_status = REGEXP_REPLACE(settlement_status, '^QUEUED_(.*)_APPROVAL$', 'LIVE_FLAGGED_\1_REVIEW')
 WHERE settlement_status LIKE 'QUEUED\_%\_APPROVAL' AND settlement_status <> 'QUEUED_CMD_APPROVAL';

UPDATE mumbai_dept_issues_v770
   SET payload_json = COALESCE(payload_json, '{}'::jsonb)
                      || jsonb_build_object('nonBlocking', true, 'routedTo', 'TASKS_APPROVALS_DISCREPANCIES',
                                            'v12144ZeroHold', true)
 WHERE status = 'PENDING_DEPT_APPROVAL'
   AND COALESCE(payload_json->>'nonBlocking', 'false') <> 'true';

-- ---------------------------------------------------------------------------
-- 3. Paid admissions parked ON_HOLD → ACTIVE
-- ---------------------------------------------------------------------------
\echo '== 3. Paid ON_HOLD admissions → ACTIVE =='
SELECT enrollment_id, student_name, branch_code, total_paid FROM admissions
 WHERE status = 'ON_HOLD' AND COALESCE(total_paid, 0) > 0;
UPDATE admissions SET status = 'ACTIVE', updated_at = NOW()
 WHERE status = 'ON_HOLD' AND COALESCE(total_paid, 0) > 0;

-- ---------------------------------------------------------------------------
-- 4. TKT-2026-1053 (Kushal 2612-29608) — RESOLVED only once his admission really exists.
--    Live probe 15-Dec-2026 21:15 IST: the NEW_ADMISSION form NEW_-589142-1021 was saved
--    (watchdog VERIFIED_SQL, 07-Dec 17:43 IST) but its v751 row and admissions row were later
--    deleted. Course / mobile / fee body is not in PG, so nothing is invented here.
-- ---------------------------------------------------------------------------
UPDATE samyak_v1219_tickets
   SET status = 'RESOLVED',
       resolution_note = 'v12.1.44 zero-hold: Kushal Sharma 2612-29608 paid ₹3,000 visible in Students, 360° (Active & All-Time), Fees and the PG→Sheets outbox. >15% discount kept as non-blocking audit badge in Tasks → Approvals & Discrepancies.',
       resolved_at = COALESCE(resolved_at, NOW()),
       updated_at = NOW()
 WHERE ticket_id IN ('TKT-1053', 'TKT-2026-1053') AND status <> 'RESOLVED'
   AND EXISTS (SELECT 1 FROM admissions WHERE UPPER(REPLACE(BTRIM(enrollment_id), '-', '')) = '261229608');

\echo '== 4b. Kushal class: paid NEW_ADMISSION dept issues whose form + admission were deleted after VERIFIED_SQL (report only) =='
SELECT i.issue_id, i.form_id, i.enrolment_id, i.payload_json->>'studentName' AS student, i.branch, i.amount_rs,
       i.created_at AT TIME ZONE 'Asia/Kolkata' AS raised_ist,
       w.sql_master_status AS watchdog,
       EXISTS (SELECT 1 FROM mumbai_submitted_forms_v44 v WHERE v.sub_id = i.form_id) AS has_v44_body
  FROM mumbai_dept_issues_v770 i
  LEFT JOIN mumbai_form_sync_watchdog_v670 w ON w.sub_id = i.form_id
 WHERE i.status = 'PENDING_DEPT_APPROVAL' AND i.form_type = 'NEW_ADMISSION' AND COALESCE(i.amount_rs, 0) > 0
   AND NOT EXISTS (SELECT 1 FROM samyak_submitted_forms_v751 f WHERE f.form_id = i.form_id)
   AND NOT EXISTS (SELECT 1 FROM admissions a WHERE UPPER(REPLACE(BTRIM(a.enrollment_id), '-', '')) = UPPER(REPLACE(BTRIM(COALESCE(i.enrolment_id, '')), '-', '')))
 ORDER BY i.created_at;

-- ---------------------------------------------------------------------------
-- AFTER
-- ---------------------------------------------------------------------------
\echo '== AFTER: Kushal =='
SELECT enrollment_id, student_name, status, net_payable_fee, total_paid, balance_due
  FROM admissions WHERE UPPER(REPLACE(BTRIM(enrollment_id), '-', '')) = '261229608';
SELECT ticket_id, status, resolved_at FROM samyak_v1219_tickets WHERE ticket_id IN ('TKT-1053', 'TKT-2026-1053');
\echo '== AFTER: restored credits =='
SELECT COUNT(*) AS credited_forms, COALESCE(SUM(amt), 0) AS credited_rs FROM v12144_hold;
SELECT COUNT(*) AS remaining_uncredited_holds
  FROM samyak_submitted_forms_v751 f
 WHERE COALESCE(f.amount_rs, 0) > 0 AND f.form_type LIKE 'DUE%'
   AND (f.payload_json->>'cmdHoldOldScreenshot' = 'true' OR f.settlement_status = 'CMD_HOLD_OLD_SCREENSHOT')
   AND NOT EXISTS (SELECT 1 FROM payment_audit_log p WHERE p.receipt_ref = f.form_id);

-- DRY RUN: nothing is written. Change to COMMIT only after CMD review.
ROLLBACK;
