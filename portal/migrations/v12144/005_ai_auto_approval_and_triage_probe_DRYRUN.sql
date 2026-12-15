-- ============================================================================
-- v12.1.44 · TRACK 5 + TRACK 6 · AI auto-approval ledger (DRY RUN) + open-tickets probe
--
-- A. samyak_v12144_auto_approval_actions — every Tier-1 auto-approval, Tier-2 batch
--    approval and Reject/Reconsider is recorded with a before/after snapshot so the
--    2-step Reconsider modal can roll back atomically (or apply a compensating cure).
-- B. READ-ONLY triage probe of open tickets (TKT-1051+), for the Track 6 table.
-- Ends in ROLLBACK. Engine runner defaults to DRY-RUN (Settings toggle, CMD only).
-- ============================================================================
BEGIN;
SET LOCAL lock_timeout = '10s';

CREATE TABLE IF NOT EXISTS samyak_v12144_auto_approval_actions (
  action_id        TEXT PRIMARY KEY,
  source_table     TEXT NOT NULL,             -- mumbai_dept_issues_v770 | staff_payment_requests | ...
  source_id        TEXT NOT NULL,
  tier             SMALLINT NOT NULL CHECK (tier IN (1, 2, 3)),
  decision         TEXT NOT NULL CHECK (decision IN ('AUTO_APPROVED','BATCH_APPROVED','RECONSIDER_ROLLED_BACK','RECONSIDER_CURED','DRY_RUN')),
  owner_queue      TEXT NOT NULL DEFAULT '',   -- CMD | MEGHNA | MONIKA | SHANKAR | RAKESH | PRIYANKA
  amount_rs        NUMERIC(12,2) NOT NULL DEFAULT 0,
  working_hours_waited NUMERIC(6,2) NOT NULL DEFAULT 0,
  before_json      JSONB NOT NULL DEFAULT '{}'::jsonb,
  after_json       JSONB NOT NULL DEFAULT '{}'::jsonb,
  reversible       BOOLEAN NOT NULL DEFAULT TRUE,
  actor_email      TEXT NOT NULL DEFAULT 'system_v12144_ai_approver',
  reason           TEXT NOT NULL DEFAULT '',
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_v12144_aaa_source ON samyak_v12144_auto_approval_actions (source_table, source_id, created_at DESC);

\echo '== B. Open tickets TKT-1051+ (read-only) =='
SELECT ticket_id, status, category, urgency, branch, LEFT(title, 120) AS title, created_at, sla_due_at
  FROM samyak_v1219_tickets
 WHERE status IN ('OPEN', 'IN_PROGRESS', 'NEW')
   AND COALESCE(NULLIF(REGEXP_REPLACE(ticket_id, '\D', '', 'g'), ''), '0')::int >= 1051
 ORDER BY ticket_id;
SELECT status, COUNT(*) FROM samyak_v1219_tickets GROUP BY 1 ORDER BY 2 DESC;

ROLLBACK;
