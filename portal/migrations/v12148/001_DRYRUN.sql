-- v12.1.48 (Gate 166) — DRY RUN. Always ends in ROLLBACK.
-- Every probe row lives inside a SAVEPOINT that is rolled back, and the whole
-- transaction is rolled back at the end. Live apply uses 001_APPLY.sql, which
-- contains no probe / smoke rows at all.
\set ON_ERROR_STOP on
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '120s';

CREATE TEMP TABLE _v12148_before ON COMMIT DROP AS SELECT
  (SELECT COUNT(*) FROM admissions) AS admissions,
  (SELECT COUNT(*) FROM fee_receipts) AS fee_receipts,
  (SELECT COUNT(*) FROM portal_tasks) AS portal_tasks,
  (SELECT COUNT(*) FROM mumbai_certificates_v34) AS certs_v34,
  (SELECT COUNT(*) FROM samyak_v12128_recurring_expenses) AS rexp,
  (SELECT COUNT(*) FROM samyak_submitted_forms_v751) AS forms_v751,
  (SELECT COUNT(*) FROM samyak_v12132_catalysts_incentive) AS catalysts,
  (SELECT COUNT(*) FROM samyak_student_dept_log_v800) AS dept_log,
  (SELECT COUNT(*) FROM v_samyak_active_cohort_v12140) AS active_cohort;
SELECT 'BEFORE' AS phase, * FROM _v12148_before;

\ir 001_desk_intel_core.sql

SELECT 'AFTER' AS phase,
  (SELECT COUNT(*) FROM samyak_v12148_student_pulse) AS pulse_rows,
  (SELECT COUNT(*) FROM samyak_v12148_hub_expense_baseline) AS expense_baseline_rows,
  (SELECT COUNT(*) FROM samyak_v12148_cert_intake) AS cert_intake_rows,
  (SELECT COUNT(*) FROM samyak_v12148_legacy_form_cutover) AS cutover_rows,
  (SELECT COUNT(*) FROM admissions) AS admissions, (SELECT COUNT(*) FROM fee_receipts) AS fee_receipts,
  (SELECT COUNT(*) FROM portal_tasks) AS portal_tasks, (SELECT COUNT(*) FROM mumbai_certificates_v34) AS certs_v34,
  (SELECT COUNT(*) FROM samyak_v12128_recurring_expenses) AS rexp, (SELECT COUNT(*) FROM samyak_submitted_forms_v751) AS forms_v751;

SELECT 'PERSONA_MIX' AS k, persona, COUNT(*) AS n, ROUND(AVG(score)) AS avg_score, MIN(score) AS min, MAX(score) AS max
  FROM samyak_v12148_student_pulse GROUP BY persona ORDER BY persona;
SELECT 'OWNERSHIP_MIX' AS k, ownership_group, persona, COUNT(*) AS n FROM samyak_v12148_student_pulse GROUP BY 2, 3 ORDER BY 2, 3;
SELECT 'FLAG_MIX' AS k, r AS flag, COUNT(*) AS n FROM samyak_v12148_student_pulse, unnest(reasons) r GROUP BY r ORDER BY n DESC;
SELECT 'SIGNAL_COVERAGE' AS k,
  COUNT(*) FILTER (WHERE last_rating IS NOT NULL) AS rated, COUNT(*) FILTER (WHERE last_fb_at IS NOT NULL) AS contacted,
  COUNT(*) FILTER (WHERE ptp_total > 0) AS with_promise, SUM(broken_ptp) AS broken_promises, COUNT(*) FILTER (WHERE overdue_days > 0) AS overdue,
  COUNT(*) FILTER (WHERE absent_flag) AS absence_noted, COUNT(*) FILTER (WHERE negative_flag) AS negative, COUNT(*) FILTER (WHERE attendance_pct IS NOT NULL) AS attendance_feed
  FROM samyak_v12148_student_pulse;
SELECT 'EXPENSE_BASELINE' AS k, branch, category, expected_rs, due_day FROM samyak_v12148_hub_expense_baseline ORDER BY 2, 3;

-- --------------------------------------------------------------- checks ----
DO $$
DECLARE n INT; m INT; ok BOOLEAN; t0 TIMESTAMPTZ; ms NUMERIC; b RECORD;
BEGIN
  SELECT * INTO b FROM _v12148_before;
  -- 1. every active student scored exactly once
  SELECT COUNT(*) INTO n FROM samyak_v12148_student_pulse;
  SELECT COUNT(*) INTO m FROM v_samyak_active_cohort_v12140 c JOIN admissions a ON a.enrollment_id = c.enrollment_id WHERE COALESCE(a.status, 'ACTIVE') <> 'CANCELLED';
  RAISE NOTICE 'DI_CHECK 1 active cohort fully scored: % (pulse=% cohort=%)', n = m, n, m;
  -- 2. score = sum of the 4 components and inside 0–100
  SELECT COUNT(*) INTO n FROM samyak_v12148_student_pulse WHERE score <> fb_pts + fee_pts + att_pts + sup_pts OR score NOT BETWEEN 0 AND 100;
  RAISE NOTICE 'DI_CHECK 2 score = 35+30+20+15 components: % (bad=%)', n = 0, n;
  -- 3. persona rules hold
  SELECT COUNT(*) INTO n FROM samyak_v12148_student_pulse WHERE persona = 'STAR' AND NOT (score >= 85 AND last_rating >= 4 AND paid_pct >= 90);
  SELECT COUNT(*) INTO m FROM samyak_v12148_student_pulse WHERE persona <> 'RISK' AND (score < 45 OR last_rating <= 3 OR absent_flag OR negative_flag OR (overdue_days > 30 AND broken_ptp >= 1));
  RAISE NOTICE 'DI_CHECK 3 persona rules (STAR / RISK) consistent: % (bad star=% missed risk=%)', n = 0 AND m = 0, n, m;
  -- 4. 50-row persona page + live COUNT pills under 200 ms
  t0 := clock_timestamp();
  PERFORM enrollment_id FROM samyak_v12148_student_pulse WHERE persona = 'WATCH' ORDER BY score, enrollment_id LIMIT 50;
  PERFORM COUNT(*) FILTER (WHERE persona = 'STAR'), COUNT(*) FILTER (WHERE persona = 'HEALTHY'), COUNT(*) FILTER (WHERE persona = 'WATCH'), COUNT(*) FILTER (WHERE persona = 'RISK') FROM samyak_v12148_student_pulse;
  ms := EXTRACT(EPOCH FROM clock_timestamp() - t0) * 1000;
  RAISE NOTICE 'DI_CHECK 4 page-50 + pills < 200 ms: % (% ms)', ms < 200, round(ms, 1);
  -- 5. desk-log parser + rating parser
  ok := samyak_v12148_kv('expertConf=SoonPay · followUpDate=2026-12-10 · dueComments=Spoke to parent', 'followUpDate') = '2026-12-10'
    AND samyak_v12148_kv('a=1 · b=', 'b') IS NULL AND samyak_v12148_rating('4★ Good') = 4 AND samyak_v12148_rating('given 5star') = 5
    AND samyak_v12148_rating('no rating') IS NULL AND samyak_v12148_is_absent_text('08 NOT ATTEND CLASSES') AND NOT samyak_v12148_is_absent_text('satisfied with class');
  RAISE NOTICE 'DI_CHECK 5 desk-log + rating parsers: %', ok;
  -- 6. refresh is idempotent (same persona mix on a second run)
  CREATE TEMP TABLE _mix1 ON COMMIT DROP AS SELECT persona, COUNT(*) n, SUM(score) s FROM samyak_v12148_student_pulse GROUP BY 1;
  PERFORM samyak_v12148_refresh_student_pulse();
  SELECT COUNT(*) INTO n FROM (SELECT persona, COUNT(*) n, SUM(score) s FROM samyak_v12148_student_pulse GROUP BY 1 EXCEPT SELECT * FROM _mix1) x;
  RAISE NOTICE 'DI_CHECK 6 refresh idempotent: % (diff groups=%)', n = 0, n;
  -- 7. expense baseline holds only amounts already entered in v12128 (nothing invented)
  SELECT COUNT(*) INTO n FROM samyak_v12148_hub_expense_baseline bl
   WHERE NOT EXISTS (SELECT 1 FROM samyak_v12128_recurring_expenses r WHERE lower(r.branch) = lower(bl.branch) AND r.agreed_amount_rs = bl.expected_rs);
  RAISE NOTICE 'DI_CHECK 7 expense baseline seeded only from existing v12128 amounts: % (invented=%)', n = 0, n;
  -- 8. baseline only for the 33 Brand-Owned hubs
  SELECT COUNT(*) INTO n FROM samyak_v12148_hub_expense_baseline bl WHERE NOT EXISTS (SELECT 1 FROM samyak_brand_owned_hubs_v12140 h WHERE lower(h.branch_name) = lower(bl.branch) AND h.is_active);
  SELECT COUNT(*) INTO m FROM samyak_brand_owned_hubs_v12140 WHERE is_active;
  RAISE NOTICE 'DI_CHECK 8 baseline limited to Brand-Owned hubs: % (outside=% hubs=%)', n = 0 AND m = 33, n, m;
  -- 9. legacy cutover registry seeded (#4–#9 + certificate)
  SELECT COUNT(*) INTO n FROM samyak_v12148_legacy_form_cutover WHERE status = 'PORTAL_NATIVE';
  RAISE NOTICE 'DI_CHECK 9 legacy forms #4–#9 + certificate registered: % (n=%)', n = 7, n;
  -- 10. certificate intake lifecycle guard (probe rows inside a rolled-back savepoint)
  BEGIN
    INSERT INTO samyak_v12148_cert_intake (intake_id, enrollment_id, student_name, course, branch, cert_uid, submitted_by)
    VALUES ('DRYRUN-PROBE-1', 'DRYRUN-0001', 'Dry Run', 'Dry Run Course', 'DRYRUN', 'PCI-DRYRUN-PROBE-1', 'dryrun');
    ok := FALSE;
    BEGIN
      UPDATE samyak_v12148_cert_intake SET status = 'ISSUED' WHERE intake_id = 'DRYRUN-PROBE-1';
    EXCEPTION WHEN insufficient_privilege THEN ok := TRUE; END;
    UPDATE samyak_v12148_cert_intake SET status = 'BRANCH_VERIFICATION' WHERE intake_id = 'DRYRUN-PROBE-1';
    UPDATE samyak_v12148_cert_intake SET status = 'APPROVED' WHERE intake_id = 'DRYRUN-PROBE-1';
    UPDATE samyak_v12148_cert_intake SET status = 'ISSUED' WHERE intake_id = 'DRYRUN-PROBE-1';
    BEGIN
      UPDATE samyak_v12148_cert_intake SET status = 'APPLIED' WHERE intake_id = 'DRYRUN-PROBE-1';
      ok := FALSE;
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;
    RAISE NOTICE 'DI_CHECK 10 certificate lifecycle guard (skip + rollback blocked, legal path ok): %', ok;
    -- 11. one open application per student + course
    ok := FALSE;
    BEGIN
      INSERT INTO samyak_v12148_cert_intake (intake_id, enrollment_id, student_name, course, branch, cert_uid, submitted_by)
      VALUES ('DRYRUN-PROBE-2', 'DRYRUN-0001', 'Dry Run', 'Dry Run Course', 'DRYRUN', 'PCI-DRYRUN-PROBE-2', 'dryrun');
    EXCEPTION WHEN unique_violation THEN ok := TRUE; END;
    RAISE NOTICE 'DI_CHECK 11 duplicate open application blocked: %', ok;
    RAISE EXCEPTION 'v12148_probe_rollback' USING ERRCODE = 'P0001';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'v12148_probe_rollback' THEN RAISE; END IF;
  END;
  SELECT COUNT(*) INTO n FROM samyak_v12148_cert_intake;
  RAISE NOTICE 'DI_CHECK 12 probe rows rolled back (0 left): % (n=%)', n = 0, n;
  -- 13. existing tables unchanged
  ok := (SELECT COUNT(*) FROM admissions) = b.admissions AND (SELECT COUNT(*) FROM fee_receipts) = b.fee_receipts
    AND (SELECT COUNT(*) FROM portal_tasks) = b.portal_tasks AND (SELECT COUNT(*) FROM mumbai_certificates_v34) = b.certs_v34
    AND (SELECT COUNT(*) FROM samyak_v12128_recurring_expenses) = b.rexp AND (SELECT COUNT(*) FROM samyak_submitted_forms_v751) = b.forms_v751
    AND (SELECT COUNT(*) FROM samyak_v12132_catalysts_incentive) = b.catalysts AND (SELECT COUNT(*) FROM samyak_student_dept_log_v800) = b.dept_log;
  RAISE NOTICE 'DI_CHECK 13 existing tables unchanged: %', ok;
  -- 14. the APPLY body creates no rows outside the new tables (dry run is the same body)
  SELECT COUNT(*) INTO n FROM pg_trigger WHERE tgname = 'trg_v12148_cert_intake_guard' AND tgenabled = 'O';
  RAISE NOTICE 'DI_CHECK 14 intake guard trigger enabled: %', n = 1;
END $$;

ROLLBACK;
