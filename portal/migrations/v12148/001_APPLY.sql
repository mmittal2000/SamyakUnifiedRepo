-- v12.1.48 (Gate 166) — LIVE APPLY (run only after CMD replies COMMIT to the dry-run results).
-- Same body as 001_DRYRUN.sql, without any probe / smoke rows: BEGIN → core → read-only summary → COMMIT.
\set ON_ERROR_STOP on
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '120s';

\ir 001_desk_intel_core.sql

SELECT 'APPLIED' AS phase,
  (SELECT COUNT(*) FROM samyak_v12148_student_pulse) AS pulse_rows,
  (SELECT COUNT(*) FROM samyak_v12148_hub_expense_baseline) AS expense_baseline_rows,
  (SELECT COUNT(*) FROM samyak_v12148_cert_intake) AS cert_intake_rows,
  (SELECT COUNT(*) FROM samyak_v12148_legacy_form_cutover) AS cutover_rows;
SELECT 'PERSONA_MIX' AS k, persona, COUNT(*) AS n FROM samyak_v12148_student_pulse GROUP BY persona ORDER BY persona;

COMMIT;
