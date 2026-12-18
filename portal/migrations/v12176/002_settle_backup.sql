-- v12.1.76 (Gate 196): backup table for the Verify settlement. NOT APPLIED — needs the CMD's explicit yes.
-- Additive only: one new table, no change to any existing table or row.
--
-- The settle route (POST /api/v12176/verify/settle, CMD only) refuses to run unless this table exists AND the server
-- switch SAMYAK_V12176_SETTLE_WRITES=1 is set AND the CMD types the confirm phrase. Before each change it copies the
-- full row here and writes an audit row to samyak_data_fix_audit_v12173 (action VOID_DUPLICATE / RESTORE_FORM), in
-- one transaction with SET LOCAL samyak.integrity_override = 'on' (the v12.1.73 dead-row guard otherwise keeps a
-- held row held). A dry run (the default) does all of it inside BEGIN … ROLLBACK.
--
-- Undo of one batch: for each row of the batch, put row_json->>'settlement_status' back on the form
-- (samyak_submitted_forms_v751) with the same override, and add an audit row with action RESTORE_FORM / UNDO_*.
-- Run: BEGIN … ROLLBACK first (dry run), then BEGIN … COMMIT (apply). Idempotent.
BEGIN;
SELECT pg_advisory_xact_lock(1217601);
CREATE TABLE IF NOT EXISTS samyak_verify_settle_backup_v12176 (
  backup_id   BIGSERIAL PRIMARY KEY,
  batch       TEXT NOT NULL,
  table_name  TEXT NOT NULL,
  record_id   TEXT NOT NULL,
  action      TEXT NOT NULL CHECK (action IN ('VOID_COPY', 'RESTORE_HELD', 'RESTORE_KEEPER', 'MOVE_PAYMENTS_TO_KEEPER', 'CANCEL_STUDENT_COPY')),
  row_json    JSONB NOT NULL,
  decided_by  TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS samyak_verify_settle_backup_batch_v12176 ON samyak_verify_settle_backup_v12176 (batch, created_at);
CREATE INDEX IF NOT EXISTS samyak_verify_settle_backup_record_v12176 ON samyak_verify_settle_backup_v12176 (table_name, record_id);
-- Backups are never edited or deleted.
CREATE OR REPLACE FUNCTION samyak_verify_settle_backup_append_only_v12176() RETURNS trigger LANGUAGE plpgsql AS $f$
   BEGIN RAISE EXCEPTION 'samyak_verify_settle_backup_v12176 is append-only (v12.1.76)'; END $f$;
DO $d$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'samyak_verify_settle_backup_append_only_v12176') THEN
    CREATE TRIGGER samyak_verify_settle_backup_append_only_v12176 BEFORE UPDATE OR DELETE ON samyak_verify_settle_backup_v12176
      FOR EACH ROW EXECUTE FUNCTION samyak_verify_settle_backup_append_only_v12176();
  END IF; END $d$;
COMMIT;
