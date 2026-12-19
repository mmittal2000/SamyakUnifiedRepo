-- v12.1.80 — Batch Management (CMD 19-Dec-2026): extend the one batch store + three new tables.
--
-- APPLIED on live 19-Dec-2026 ~12:28 IST with CMD's yes ("Yes, add them"), before v12.1.80 went live: dry run (BEGIN … ROLLBACK)
-- first, then COMMIT, then a second dry run that changed nothing. Checks: student_batches_v12163 16 → 30 columns, 3 rows and their
-- values unchanged (md5), the 3 new tables present, audit UPDATE refused; fee_receipts 2,631 / ₹1,53,90,315, canonical fees paid
-- ₹17,04,24,497 and admissions 47,423 unchanged. The server also runs the same statements at first use (ensureSchemaV12180,
-- CREATE/ADD … IF NOT EXISTS), so a database without this step still works.
--
-- What it does (no fee, receipt, cash, custodian or ledger table is touched):
--   1. student_batches_v12163: ADD COLUMN IF NOT EXISTS batch_code, faculty_email, faculty_staff_code, schedule_pattern,
--      start_time, end_time, meet_url, sessions_target, module_subject, sessions_done, avg_attendance_pct, pace_status,
--      student_status_json, closed_at; plus a unique index on the code among ACTIVE / PAUSED batches.
--      The 3 rows already there (last change 05-Dec-2026) keep every value; new columns start empty / 0.
--   2. samyak_batch_attendance_v12180 — one mark (P / A / L) per batch, student and day; upsert keeps it idempotent.
--   3. samyak_batch_diary_v12180 — one class diary row per batch and day (topic required, homework link optional).
--   4. samyak_batch_audit_v12180 — append-only (a trigger refuses UPDATE / DELETE): who changed what, when, and why.
--
-- Run: first with the last line changed to ROLLBACK (dry-run), then as written (COMMIT). Idempotent: a second run changes nothing.
--
-- UNDO (only if CMD asks; nothing else depends on these yet):
--   DROP TABLE IF EXISTS samyak_batch_diary_v12180, samyak_batch_attendance_v12180;
--   DROP TRIGGER IF EXISTS samyak_batch_audit_v12180_no_change ON samyak_batch_audit_v12180;
--   DROP TABLE IF EXISTS samyak_batch_audit_v12180;  DROP FUNCTION IF EXISTS samyak_batch_audit_v12180_append_only();
--   DROP INDEX IF EXISTS student_batches_v12163_code_active;
--   The added student_batches_v12163 columns can stay (unused by v12.1.79 and older); to remove them:
--   ALTER TABLE student_batches_v12163 DROP COLUMN IF EXISTS batch_code, … (each column listed in step 1).
--   Export the three tables first (\copy … TO …csv) — they hold attendance people typed.

BEGIN;

ALTER TABLE student_batches_v12163 ADD COLUMN IF NOT EXISTS batch_code TEXT;

ALTER TABLE student_batches_v12163 ADD COLUMN IF NOT EXISTS faculty_email TEXT;

ALTER TABLE student_batches_v12163 ADD COLUMN IF NOT EXISTS faculty_staff_code TEXT;

ALTER TABLE student_batches_v12163 ADD COLUMN IF NOT EXISTS schedule_pattern TEXT;

ALTER TABLE student_batches_v12163 ADD COLUMN IF NOT EXISTS start_time TEXT;

ALTER TABLE student_batches_v12163 ADD COLUMN IF NOT EXISTS end_time TEXT;

ALTER TABLE student_batches_v12163 ADD COLUMN IF NOT EXISTS meet_url TEXT;

ALTER TABLE student_batches_v12163 ADD COLUMN IF NOT EXISTS sessions_target INTEGER;

ALTER TABLE student_batches_v12163 ADD COLUMN IF NOT EXISTS module_subject TEXT;

ALTER TABLE student_batches_v12163 ADD COLUMN IF NOT EXISTS sessions_done INTEGER NOT NULL DEFAULT 0;

ALTER TABLE student_batches_v12163 ADD COLUMN IF NOT EXISTS avg_attendance_pct NUMERIC(5,1);

ALTER TABLE student_batches_v12163 ADD COLUMN IF NOT EXISTS pace_status TEXT;

ALTER TABLE student_batches_v12163 ADD COLUMN IF NOT EXISTS student_status_json JSONB NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE student_batches_v12163 ADD COLUMN IF NOT EXISTS closed_at TIMESTAMPTZ;

CREATE UNIQUE INDEX IF NOT EXISTS student_batches_v12163_code_active ON student_batches_v12163 (UPPER(batch_code)) WHERE batch_code IS NOT NULL AND status IN ('ACTIVE', 'PAUSED');

CREATE TABLE IF NOT EXISTS samyak_batch_attendance_v12180 (
  batch_id TEXT NOT NULL, enrollment_id TEXT NOT NULL, att_date DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('P', 'A', 'L')), remark TEXT,
  marked_by TEXT NOT NULL, marked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_by TEXT, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (batch_id, enrollment_id, att_date));

CREATE INDEX IF NOT EXISTS samyak_batch_attendance_v12180_eid ON samyak_batch_attendance_v12180 (enrollment_id, att_date);

CREATE TABLE IF NOT EXISTS samyak_batch_diary_v12180 (
  batch_id TEXT NOT NULL, diary_date DATE NOT NULL, topic TEXT NOT NULL CHECK (length(btrim(topic)) > 0), homework_url TEXT,
  present_count INTEGER NOT NULL DEFAULT 0, absent_count INTEGER NOT NULL DEFAULT 0, late_count INTEGER NOT NULL DEFAULT 0,
  backdated_days INTEGER NOT NULL DEFAULT 0, flagged BOOLEAN NOT NULL DEFAULT FALSE,
  marked_by TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_by TEXT, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (batch_id, diary_date));

CREATE TABLE IF NOT EXISTS samyak_batch_audit_v12180 (
  audit_id BIGSERIAL PRIMARY KEY, batch_id TEXT NOT NULL, enrollment_id TEXT, att_date DATE, action TEXT NOT NULL,
  old_value TEXT, new_value TEXT, reason TEXT, actor_email TEXT NOT NULL, actor_role TEXT, at TIMESTAMPTZ NOT NULL DEFAULT NOW());

CREATE INDEX IF NOT EXISTS samyak_batch_audit_v12180_batch ON samyak_batch_audit_v12180 (batch_id, at DESC);

CREATE OR REPLACE FUNCTION samyak_batch_audit_v12180_append_only() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'samyak_batch_audit_v12180 is append-only'; END $$;

DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'samyak_batch_audit_v12180_no_change') THEN
  CREATE TRIGGER samyak_batch_audit_v12180_no_change BEFORE UPDATE OR DELETE ON samyak_batch_audit_v12180 FOR EACH ROW EXECUTE FUNCTION samyak_batch_audit_v12180_append_only(); END IF; END $$;

COMMIT;
