-- v12.1.50 (Gate 168) — LIVE APPLY. Same body as 001_DRYRUN.sql without checks: BEGIN → core → summary → COMMIT.
\set ON_ERROR_STOP on
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '120s';

\ir 001_pct_course_cleanup_core.sql

SELECT 'APPLIED' AS phase,
  (SELECT COUNT(*) FROM samyak_v12150_pct_course_cleanup_log) AS cleaned_values,
  (SELECT COUNT(*) FROM samyak_student_dept_updates_v800 WHERE counselor_json ? 'pctCourse'
     AND COALESCE(counselor_json->>'pctCourse','') ~ '[0-9]' AND COALESCE(counselor_json->>'pctCourse','') !~ '^(100|[0-9]{1,2})%$') AS junk_left;
COMMIT;
