-- ============================================================================
-- v12.1.44b · TRACK C · TickTick-style "My Tasks" tables + TRACK B (c) ticket routing — DRY RUN
-- ----------------------------------------------------------------------------
--   portal_tasks              one task (title, assignee email or role, due date, priority, status, audit_log)
--   portal_task_subtasks      checklist rows under a task (optional assignee & due date)
--   portal_task_dependencies  task_id is blocked by depends_on_task_id (no self-links; cycles refused by the API)
-- Then routes every open ticket from triage class (c) to a 1-line task for its owner role and links it
-- on samyak_v1219_tickets.linked_task_id. Ticket statuses are NOT changed here.
-- Until COMMIT the API keeps tasks in memory (lost on redeploy).
-- Run:   psql "$SAMYAK_PG_URL" -v ON_ERROR_STOP=1 -f portal/migrations/v12144b/007_portal_tasks_ticktick_DRYRUN.sql
-- Apply: change the final ROLLBACK to COMMIT (CMD approval required). Idempotent on re-run.
-- ============================================================================
BEGIN;
SET LOCAL lock_timeout = '10s';

CREATE TABLE IF NOT EXISTS portal_tasks (
  task_id         TEXT PRIMARY KEY,
  title           TEXT NOT NULL CHECK (length(btrim(title)) >= 3),
  description     TEXT NOT NULL DEFAULT '',
  status          TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'IN_PROGRESS', 'DONE', 'CANCELLED')),
  priority        TEXT NOT NULL DEFAULT 'MEDIUM' CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'URGENT')),
  due_date        DATE,
  assignee_email  TEXT,
  assignee_role   TEXT,
  branch          TEXT NOT NULL DEFAULT '',
  created_by      TEXT NOT NULL,
  source_type     TEXT NOT NULL DEFAULT 'MANUAL',
  source_ref      TEXT,
  completed_at    TIMESTAMPTZ,
  completed_by    TEXT,
  audit_log       JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT portal_tasks_has_owner CHECK (COALESCE(assignee_email, '') <> '' OR COALESCE(assignee_role, '') <> ''),
  CONSTRAINT portal_tasks_done_stamp CHECK (status <> 'DONE' OR completed_at IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS idx_portal_tasks_assignee ON portal_tasks (lower(assignee_email), status);
CREATE INDEX IF NOT EXISTS idx_portal_tasks_role ON portal_tasks (assignee_role, status);
CREATE INDEX IF NOT EXISTS idx_portal_tasks_creator ON portal_tasks (lower(created_by), status);
CREATE UNIQUE INDEX IF NOT EXISTS uq_portal_tasks_source ON portal_tasks (source_type, source_ref) WHERE source_ref IS NOT NULL;

CREATE TABLE IF NOT EXISTS portal_task_subtasks (
  subtask_id      TEXT PRIMARY KEY,
  task_id         TEXT NOT NULL REFERENCES portal_tasks (task_id) ON DELETE CASCADE,
  title           TEXT NOT NULL CHECK (length(btrim(title)) >= 1),
  is_done         BOOLEAN NOT NULL DEFAULT FALSE,
  assignee_email  TEXT,
  due_date        DATE,
  sort_order      INTEGER NOT NULL DEFAULT 0,
  created_by      TEXT NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_portal_task_subtasks_task ON portal_task_subtasks (task_id, sort_order);

CREATE TABLE IF NOT EXISTS portal_task_dependencies (
  task_id             TEXT NOT NULL REFERENCES portal_tasks (task_id) ON DELETE CASCADE,
  depends_on_task_id  TEXT NOT NULL REFERENCES portal_tasks (task_id) ON DELETE CASCADE,
  created_by          TEXT NOT NULL,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (task_id, depends_on_task_id),
  CONSTRAINT portal_task_dep_not_self CHECK (task_id <> depends_on_task_id)
);
CREATE INDEX IF NOT EXISTS idx_portal_task_deps_on ON portal_task_dependencies (depends_on_task_id);

-- ---------------------------------------------------------------------------
-- Ticket triage class (c): genuine owner follow-ups → 1-line task each (idempotent on source_ref)
-- ---------------------------------------------------------------------------
CREATE TEMP TABLE v12144b_triage (ticket_id TEXT, role TEXT, priority TEXT, title TEXT) ON COMMIT DROP;
INSERT INTO v12144b_triage VALUES
  ('TKT-2026-1023', 'CMD',      'HIGH',   'Jodhpur Kudi-Bhagtasni says students not showing: PG has 401 ACTIVE students there — View-As the partner login and confirm the Students list loads'),
  ('TKT-2026-1025', 'ACCOUNTS', 'MEDIUM', 'Brand-Owned target amount reported wrong — ask Monika which branch + month, then recheck the target vs MTD revenue card'),
  ('TKT-2026-1029', 'ACCOUNTS', 'URGENT', 'Sanganer forms not reaching Anand / Shankar Hisab sheets — verify the v12.1.44b Hisab outbox dry-run list, then approve LIVE mode'),
  ('TKT-2026-1038', 'ACCOUNTS', 'MEDIUM', 'Fees mismatch "paid 10,000 showing 25,000" — get the enrolment ID from Monika and compare admissions vs receipts'),
  ('TKT-2026-1042', 'CMD',      'LOW',    'Record a short certificate-process tutorial video for counsellors (request from Mahak)'),
  ('TKT-2026-1047', 'ACCOUNTS', 'HIGH',   'Delhi Kalkaji says all cash deposited but pill shows ₹13,000 — match the bank deposit slip against branch cash and settle'),
  ('TKT-2026-1048', 'ACCOUNTS', 'MEDIUM', 'Pune Lohegaon: ₹1,067 paid from own pocket while cash-in-hand is 0 — verify bills and reimburse via Staff Payment Request'),
  ('TKT-2026-1050', 'AUDIT',    'MEDIUM', 'Forms without student name + some double entries (Monika) — get the form IDs and fix via Corrections'),
  ('TKT-2026-1051', 'CMD',      'HIGH',   'Anantpur lead already exists under RJ - Jaipur - Bagru (created 14-Dec by DL - Lata Singh) — decide owner and reassign'),
  ('TKT-2026-1055', 'CMD',      'HIGH',   'Anantpur "lead not showing" — same duplicate-lead ownership case as TKT-2026-1051; reassign or tell the branch'),
  ('TKT-2026-1058', 'ACCOUNTS', 'URGENT', 'Hisab live sync: review the v12.1.44b single outbox dry-run rows for the Hisab sheet, then CMD switches SAMYAK_V12144B_HISAB_OUTBOX_MODE to LIVE'),
  ('TKT-2026-1059', 'AUDIT',    'MEDIUM', 'Course name missing on a certificate PDF — get the certificate ID from Mahak (all 24,703 cert rows have a course)'),
  ('TKT-2026-1060', 'CMD',      'MEDIUM', 'Anantpur: "0 due" filter shows no students though 26 of 38 have zero due — View-As the partner login and check the filter'),
  ('TKT-2026-1063', 'CMD',      'MEDIUM', 'Anantpur: Loan, Books and Request tabs do not open — View-As the partner login; confirm whether partner RBAC hides them by design');

INSERT INTO portal_tasks (task_id, title, description, priority, due_date, assignee_role, branch, created_by, source_type, source_ref, audit_log)
SELECT 'PT-' || replace(x.ticket_id, 'TKT-2026-', 'TKT'), x.title,
       'Routed by v12.1.44b ticket triage (class c: owner follow-up). Ticket: ' || x.ticket_id || ' — ' || COALESCE(t.title, ''),
       x.priority, (NOW() AT TIME ZONE 'Asia/Kolkata')::date + CASE x.priority WHEN 'URGENT' THEN 0 WHEN 'HIGH' THEN 1 ELSE 2 END,
       x.role, COALESCE(t.branch, ''), 'system_v12144b_triage', 'TICKET', x.ticket_id,
       jsonb_build_array(jsonb_build_object('at', NOW(), 'by', 'system_v12144b_triage', 'action', 'CREATED_FROM_TICKET'))
  FROM v12144b_triage x JOIN samyak_v1219_tickets t ON t.ticket_id = x.ticket_id
 WHERE t.status IN ('OPEN', 'REOPENED', 'IN_PROGRESS')
ON CONFLICT (source_type, source_ref) WHERE source_ref IS NOT NULL DO NOTHING;

UPDATE samyak_v1219_tickets t
   SET linked_task_id = p.task_id, updated_at = NOW()
  FROM portal_tasks p
 WHERE p.source_type = 'TICKET' AND p.source_ref = t.ticket_id
   AND COALESCE(t.linked_task_id, '') <> p.task_id;

\echo '== Routed tasks =='
SELECT p.task_id, p.assignee_role, p.priority, p.due_date, left(p.title, 90) AS title FROM portal_tasks p WHERE p.source_type = 'TICKET' ORDER BY p.task_id;

\echo '== Smoke: subtask + dependency + cycle-safe self-link guard =='
INSERT INTO portal_tasks (task_id, title, assignee_role, created_by) VALUES ('PT-DRYRUN-A', 'dry-run task A', 'CMD', 'dryrun@test.local'), ('PT-DRYRUN-B', 'dry-run task B', 'CMD', 'dryrun@test.local');
INSERT INTO portal_task_subtasks (subtask_id, task_id, title, created_by) VALUES ('PST-DRYRUN-1', 'PT-DRYRUN-A', 'dry-run subtask', 'dryrun@test.local');
INSERT INTO portal_task_dependencies (task_id, depends_on_task_id, created_by) VALUES ('PT-DRYRUN-B', 'PT-DRYRUN-A', 'dryrun@test.local');
SAVEPOINT s1;
DO $$ BEGIN
  BEGIN
    INSERT INTO portal_task_dependencies (task_id, depends_on_task_id, created_by) VALUES ('PT-DRYRUN-A', 'PT-DRYRUN-A', 'dryrun@test.local');
    RAISE NOTICE 'GUARD FAILED: self-dependency accepted';
  EXCEPTION WHEN check_violation THEN RAISE NOTICE 'GUARD OK: self-dependency rejected';
  END;
END $$;
ROLLBACK TO SAVEPOINT s1;
SELECT (SELECT COUNT(*) FROM portal_task_subtasks WHERE task_id = 'PT-DRYRUN-A') AS subtasks, (SELECT COUNT(*) FROM portal_task_dependencies WHERE task_id = 'PT-DRYRUN-B') AS deps;
DELETE FROM portal_tasks WHERE task_id IN ('PT-DRYRUN-A', 'PT-DRYRUN-B');  -- cascade removes the smoke subtask/dependency

-- DRY RUN: nothing is written. Change to COMMIT only after CMD review.
ROLLBACK;
