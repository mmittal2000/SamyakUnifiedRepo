-- v12.1.50 (Gate 168) — DRY RUN. Always ends in ROLLBACK. No test rows are written.
\set ON_ERROR_STOP on
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '120s';

CREATE TEMP TABLE _v12150_before ON COMMIT DROP AS SELECT
  (SELECT COUNT(*) FROM admissions) AS admissions,
  (SELECT COUNT(*) FROM fee_receipts) AS fee_receipts,
  (SELECT COUNT(*) FROM samyak_student_dept_updates_v800) AS dept_rows,
  (SELECT COUNT(*) FROM samyak_student_dept_updates_v800 WHERE counselor_json ? 'pctCourse'
     AND COALESCE(counselor_json->>'pctCourse','') ~ '[0-9]' AND COALESCE(counselor_json->>'pctCourse','') !~ '^[0-9]{1,3}%$') AS junk_pct,
  (SELECT COUNT(*) FROM samyak_student_dept_updates_v800 WHERE COALESCE(counselor_json->>'pctCourse','') ~ '^(100|[0-9]{1,2})%$') AS good_pct;
SELECT 'BEFORE' AS phase, * FROM _v12150_before;
SELECT 'JUNK' AS k, enrolment_id, counselor_json->>'pctCourse' AS pct FROM samyak_student_dept_updates_v800
 WHERE counselor_json ? 'pctCourse' AND COALESCE(counselor_json->>'pctCourse','') ~ '[0-9]' AND COALESCE(counselor_json->>'pctCourse','') !~ '^[0-9]{1,3}%$' ORDER BY 2;

\ir 001_pct_course_cleanup_core.sql
-- idempotency: a second run must change nothing
\ir 001_pct_course_cleanup_core.sql

DO $$
DECLARE b RECORD; n INT;
BEGIN
  SELECT * INTO b FROM _v12150_before;
  -- CHECK 1: no junk % Course left (dates / times / bare numbers / >100)
  SELECT COUNT(*) INTO n FROM samyak_student_dept_updates_v800 WHERE counselor_json ? 'pctCourse'
     AND COALESCE(counselor_json->>'pctCourse','') ~ '[0-9]' AND COALESCE(counselor_json->>'pctCourse','') !~ '^(100|[0-9]{1,2})%$';
  IF n <> 0 THEN RAISE EXCEPTION 'CHECK 1 FAIL: % junk %% Course values remain', n; END IF;
  RAISE NOTICE 'CHECK 1 OK: 0 junk %% Course values';
  -- CHECK 2: log has exactly one row per cleaned value (second run added none)
  SELECT COUNT(*) INTO n FROM samyak_v12150_pct_course_cleanup_log;
  IF n <> b.junk_pct THEN RAISE EXCEPTION 'CHECK 2 FAIL: log rows % <> junk before %', n, b.junk_pct; END IF;
  RAISE NOTICE 'CHECK 2 OK: % log rows (idempotent)', n;
  -- CHECK 3: valid N%% values untouched; no rows added or removed anywhere
  SELECT COUNT(*) INTO n FROM samyak_student_dept_updates_v800 WHERE COALESCE(counselor_json->>'pctCourse','') ~ '^(100|[0-9]{1,2})%$';
  IF n < b.good_pct THEN RAISE EXCEPTION 'CHECK 3 FAIL: valid %% values dropped % -> %', b.good_pct, n; END IF;
  IF (SELECT COUNT(*) FROM samyak_student_dept_updates_v800) <> b.dept_rows
     OR (SELECT COUNT(*) FROM admissions) <> b.admissions
     OR (SELECT COUNT(*) FROM fee_receipts) <> b.fee_receipts THEN RAISE EXCEPTION 'CHECK 3 FAIL: row counts changed'; END IF;
  RAISE NOTICE 'CHECK 3 OK: valid values kept (% -> %), row counts unchanged', b.good_pct, n;
  -- CHECK 4: function behaviour
  IF samyak_pct_course_clean_v12150('12/29/1899') <> '' OR samyak_pct_course_clean_v12150('1900-01-01') <> ''
     OR samyak_pct_course_clean_v12150('03:26:50') <> '' OR samyak_pct_course_clean_v12150('10') <> '10%'
     OR samyak_pct_course_clean_v12150('150%') <> '' OR samyak_pct_course_clean_v12150('OVER') <> 'OVER'
     OR samyak_pct_course_clean_v12150('45%') <> '45%' THEN RAISE EXCEPTION 'CHECK 4 FAIL: cleaner'; END IF;
  RAISE NOTICE 'CHECK 4 OK: cleaner maps dates/times/>100 to blank, 10 -> 10%%, keeps OVER / 45%%';
END $$;

SELECT 'LOG' AS k, enrolment_id, old_value, new_value FROM samyak_v12150_pct_course_cleanup_log ORDER BY id;
ROLLBACK;
SELECT 'ROLLED_BACK' AS phase, to_regclass('samyak_v12150_pct_course_cleanup_log') AS log_table_after_rollback;
