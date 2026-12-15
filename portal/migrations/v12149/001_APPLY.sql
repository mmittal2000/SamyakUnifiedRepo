-- v12.1.49 (Gate 167) — LIVE APPLY (run only after CMD replies COMMIT to the dry-run results).
-- Same body as 001_DRYRUN.sql without any test rows: BEGIN → core → read-only summary → COMMIT.
\set ON_ERROR_STOP on
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '120s';

\ir 001_bolna_desks_core.sql

SELECT 'APPLIED' AS phase,
  (SELECT COUNT(*) FROM samyak_v12149_bolna_desks) AS desks,
  (SELECT COUNT(*) FROM samyak_v12149_bolna_desks WHERE enabled) AS desks_on,
  (SELECT COUNT(*) FROM samyak_v12138_bolna_calls) AS bolna_calls,
  (SELECT COUNT(*) FROM samyak_v12149_human_calls) AS human_calls;
SELECT 'DESK' AS k, desk_key, persona_name, left(agent_id, 8) AS agent, caller_number, enabled, autopilot_enabled, daily_cap, window_start_ist, window_end_ist
  FROM samyak_v12149_bolna_desks ORDER BY desk_key;

COMMIT;
