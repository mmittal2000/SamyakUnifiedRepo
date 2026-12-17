-- v12.1.73c migration 003: Admissions-sheet lumps (ADM-<eid>) are never hard-deleted.
-- Why: the live v999 24 h healer (v12172 and earlier) deletes every ADM-2612-* lump whose student has any admission form,
-- and the v913 materialiser writes it back, so these amounts appeared and vanished for staff. Batch v12173c restored
-- 10 such lumps and the old healer deleted them again within minutes. CMD rule: no hard deletes.
-- Effect: a DELETE of an ADM-* row becomes a no-op and is logged in samyak_integrity_blocked_writes_v12143b
-- (field 'delete_blocked'). Override: SET LOCAL samyak.integrity_override = 'on'. Rollback: DROP TRIGGER below.
-- Run inside the caller's BEGIN … COMMIT / ROLLBACK.

CREATE OR REPLACE FUNCTION samyak_v751_no_lump_delete_v12173() RETURNS trigger
LANGUAGE plpgsql AS $fn$
BEGIN
  IF coalesce(current_setting('samyak.integrity_override', true), '') = 'on' THEN
    RETURN OLD;
  END IF;
  IF OLD.form_id ~* '^ADM-' THEN
    INSERT INTO samyak_integrity_blocked_writes_v12143b (table_name, row_key, field, old_value, new_value, app_name)
    VALUES ('samyak_submitted_forms_v751', OLD.form_id, 'delete_blocked', coalesce(OLD.settlement_status, 'NULL'), 'DELETE',
            coalesce(current_setting('application_name', true), ''));
    RETURN NULL;
  END IF;
  RETURN OLD;
END
$fn$;

DROP TRIGGER IF EXISTS trg_samyak_v751_no_lump_delete_v12173 ON samyak_submitted_forms_v751;
CREATE TRIGGER trg_samyak_v751_no_lump_delete_v12173
  BEFORE DELETE ON samyak_submitted_forms_v751
  FOR EACH ROW EXECUTE FUNCTION samyak_v751_no_lump_delete_v12173();

COMMENT ON TRIGGER trg_samyak_v751_no_lump_delete_v12173 ON samyak_submitted_forms_v751 IS
  'v12.1.73c: ADM-<eid> lumps are never hard-deleted (logged as delete_blocked); override samyak.integrity_override';

DO $smoke$
DECLARE n INT;
BEGIN
  INSERT INTO samyak_submitted_forms_v751 (form_id, submitted_date, form_type, form_type_label, enrolment_id, student_or_title, branch, amount_rs, mode, settled, settlement_status, payload_json)
  VALUES ('ADM-PROBE-V12173D', '2026-12-18', 'NEW_ADMISSION', 'Admission', 'PROBE-V12173D', 'probe', 'PROBE', 1, 'Cash', TRUE, 'SYNCED_ADMISSIONS_2026', '{}'::jsonb);
  DELETE FROM samyak_submitted_forms_v751 WHERE form_id = 'ADM-PROBE-V12173D';
  SELECT count(*) INTO n FROM samyak_submitted_forms_v751 WHERE form_id = 'ADM-PROBE-V12173D';
  IF n <> 1 THEN RAISE EXCEPTION 'V12173D_SMOKE: lump delete was not blocked'; END IF;
  PERFORM set_config('samyak.integrity_override', 'on', true);
  DELETE FROM samyak_submitted_forms_v751 WHERE form_id = 'ADM-PROBE-V12173D';
  DELETE FROM samyak_integrity_blocked_writes_v12143b WHERE row_key = 'ADM-PROBE-V12173D';
  PERFORM set_config('samyak.integrity_override', 'off', true);
  SELECT count(*) INTO n FROM samyak_submitted_forms_v751 WHERE form_id = 'ADM-PROBE-V12173D';
  IF n <> 0 THEN RAISE EXCEPTION 'V12173D_SMOKE: override delete failed'; END IF;
  RAISE NOTICE 'V12173D_SMOKE ok';
END
$smoke$;
