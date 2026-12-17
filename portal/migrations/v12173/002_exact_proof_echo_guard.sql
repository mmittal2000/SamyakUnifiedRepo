-- v12.1.73c — CMD business rules (17-Dec-2026): real duplicates are rare; a copy is cancelled only on exact proof.
--   * Receipts: same student, same amount, same date AND the same UTR or the same real receipt number.
--   * Expenses: same branch, same amount, same date AND the same Hisab entry number (HK-YYMMDD-NNNN) or UTR.
--   * Admissions-sheet lumps (ADM-<eid>) are never cancelled automatically.
--   Anything else is stored LIVE with payload.possibleDuplicateOfV12173 = <form id> for a person to review.
-- Also lets samyak_data_fix_audit_v12173 record RESTORE / UNDO actions.
-- Run: BEGIN … ROLLBACK first (dry-run), then BEGIN … COMMIT (apply). Idempotent.

SELECT pg_advisory_xact_lock(1217301);

ALTER TABLE samyak_data_fix_audit_v12173 DROP CONSTRAINT IF EXISTS samyak_data_fix_audit_v12173_action_check;
ALTER TABLE samyak_data_fix_audit_v12173 ADD CONSTRAINT samyak_data_fix_audit_v12173_action_check CHECK (action IN (
  'VOID_DUPLICATE', 'MOVE_TO_STUDENT', 'FLAG_HANDOVER', 'MERGE_ADMISSION', 'PAID_CORRECTION', 'RECEIPT_REJECT', 'RECEIPT_MOVE',
  'RESTORE_FORM', 'RESTORE_RECEIPT', 'UNDO_MERGE', 'UNDO_MOVE', 'UNDO_RECEIPT_MOVE', 'UNDO_PAID'));

CREATE OR REPLACE FUNCTION samyak_v751_echo_guard_v12173() RETURNS trigger
LANGUAGE plpgsql AS $f$
DECLARE
  app    TEXT := left(coalesce(current_setting('application_name', true), ''), 60);
  eid    TEXT := upper(btrim(coalesce(NEW.enrolment_id, '')));
  ymd    TEXT := substring(coalesce(NEW.submitted_date, ''), 1, 10);
  amt    NUMERIC := round(coalesce(NEW.amount_rs, 0));
  ft     TEXT := upper(coalesce(NEW.form_type, ''));
  hk     TEXT := substring(coalesce(NEW.remarks, '') || ' ' || coalesce(NEW.student_or_title, '') FROM 'HK-\d{6}-\d{4}');
  utr    TEXT := nullif(btrim(coalesce(NEW.payload_json->>'utrNo', NEW.payload_json->>'utrOrReceiptNo', substring(coalesce(NEW.remarks, '') FROM 'UTR/Ref:\s*(\w+)'), '')), '');
  rcpt   TEXT := nullif(btrim(coalesce(NEW.payload_json->>'receiptNo', '')), '');
  exact  TEXT;
  loose  TEXT;
BEGIN
  IF coalesce(current_setting('samyak.integrity_override', true), '') = 'on' THEN RETURN NEW; END IF;
  IF NEW.form_id !~* '^(SH1046-|ADM-|(DUE|NEW|EXP)-[0-9]+($|-))' THEN RETURN NEW; END IF;
  IF samyak_v751_is_dead_v12173(NEW.settlement_status, NEW.payload_json) OR amt <= 0 THEN RETURN NEW; END IF;
  -- a receipt number must be a real one (not a year such as 2026, not 1–2 characters)
  IF rcpt IS NOT NULL AND (length(regexp_replace(rcpt, '\W', '', 'g')) < 3 OR rcpt ~ '^20\d\d$') THEN rcpt := NULL; END IF;
  IF utr IS NOT NULL AND length(regexp_replace(utr, '\W', '', 'g')) < 6 THEN utr := NULL; END IF;

  IF ft IN ('NEW_ADMISSION', 'NEW', 'DUE_RECEIPT', 'DUE') AND eid <> '' THEN
    SELECT f.form_id INTO loose
      FROM samyak_submitted_forms_v751 f
     WHERE upper(btrim(coalesce(f.enrolment_id, ''))) = eid
       AND (NEW.form_id ~* '^ADM-' OR (substring(coalesce(f.submitted_date, ''), 1, 10) = ymd AND round(coalesce(f.amount_rs, 0)) = amt))
       AND f.form_id <> NEW.form_id
       AND upper(coalesce(f.form_type, '')) IN ('NEW_ADMISSION', 'NEW', 'DUE_RECEIPT', 'DUE')
       AND NOT samyak_v751_is_dead_v12173(f.settlement_status, f.payload_json)
     ORDER BY f.created_at LIMIT 1;
    IF NEW.form_id !~* '^ADM-' AND (utr IS NOT NULL OR rcpt IS NOT NULL) THEN
      SELECT f.form_id INTO exact
        FROM samyak_submitted_forms_v751 f
       WHERE upper(btrim(coalesce(f.enrolment_id, ''))) = eid
         AND substring(coalesce(f.submitted_date, ''), 1, 10) = ymd
         AND round(coalesce(f.amount_rs, 0)) = amt
         AND f.form_id <> NEW.form_id
         AND NOT samyak_v751_is_dead_v12173(f.settlement_status, f.payload_json)
         AND ((utr IS NOT NULL AND btrim(coalesce(f.payload_json->>'utrNo', f.payload_json->>'utrOrReceiptNo', '')) = utr)
           OR (rcpt IS NOT NULL AND btrim(coalesce(f.payload_json->>'receiptNo', '')) = rcpt))
       ORDER BY f.created_at LIMIT 1;
    END IF;
  ELSIF ft IN ('EXPENSE', 'CENTER_EXPENSE', 'CASH_SETTLEMENT') THEN
    SELECT f.form_id INTO exact
      FROM samyak_submitted_forms_v751 f
     WHERE round(coalesce(f.amount_rs, 0)) = amt
       AND lower(btrim(coalesce(f.branch, ''))) = lower(btrim(coalesce(NEW.branch, '')))
       AND substring(coalesce(f.submitted_date, ''), 1, 10) = ymd
       AND f.form_id <> NEW.form_id
       AND NOT samyak_v751_is_dead_v12173(f.settlement_status, f.payload_json)
       AND ((hk IS NOT NULL AND (coalesce(f.remarks, '') || ' ' || coalesce(f.student_or_title, '')) LIKE '%' || hk || '%')
         OR (utr IS NOT NULL AND coalesce(f.remarks, '') LIKE '%UTR/Ref: ' || utr || '%'))
     ORDER BY f.created_at LIMIT 1;
    IF exact IS NULL THEN
      SELECT f.form_id INTO loose
        FROM samyak_submitted_forms_v751 f
       WHERE round(coalesce(f.amount_rs, 0)) = amt
         AND lower(btrim(coalesce(f.branch, ''))) = lower(btrim(coalesce(NEW.branch, '')))
         AND substring(coalesce(f.submitted_date, ''), 1, 10) = ymd
         AND f.form_id <> NEW.form_id
         AND NOT samyak_v751_is_dead_v12173(f.settlement_status, f.payload_json)
       ORDER BY f.created_at LIMIT 1;
    END IF;
  END IF;

  IF exact IS NOT NULL THEN
    INSERT INTO samyak_integrity_blocked_writes_v12143b (table_name, row_key, field, old_value, new_value, app_name)
    VALUES ('samyak_submitted_forms_v751', NEW.form_id, 'echo_insert', exact, coalesce(NEW.settlement_status, 'NULL'), app);
    NEW.settlement_status := 'VOID_DUPLICATE';
    NEW.settled := TRUE;
    NEW.payload_json := coalesce(NEW.payload_json, '{}'::jsonb)
      || jsonb_build_object('voided', true, 'keptFormId', exact, 'voidedBy', 'v12173c-echo-guard-exact');
  ELSIF loose IS NOT NULL THEN
    -- possible copy, but no exact proof: stays live, marked for a person
    INSERT INTO samyak_integrity_blocked_writes_v12143b (table_name, row_key, field, old_value, new_value, app_name)
    VALUES ('samyak_submitted_forms_v751', NEW.form_id, 'echo_flag', loose, coalesce(NEW.settlement_status, 'NULL'), app);
    NEW.payload_json := coalesce(NEW.payload_json, '{}'::jsonb) || jsonb_build_object('possibleDuplicateOfV12173', loose);
  END IF;
  RETURN NEW;
END
$f$;
COMMENT ON FUNCTION samyak_v751_echo_guard_v12173() IS 'v12173c-guard-exact-proof';

-- DRYRUN SMOKE: a sheet copy with no exact proof stays live (flagged); one with the same UTR is cancelled.
DO $smoke$
DECLARE r RECORD;
BEGIN
  INSERT INTO samyak_submitted_forms_v751 (form_id, submitted_date, form_type, form_type_label, enrolment_id, student_or_title, branch, amount_rs, mode, settled, settlement_status, payload_json)
  VALUES ('NEW_-000000-0174', '2026-01-01', 'NEW_ADMISSION', 'New Admission', 'PROBE-V12173C', 'sanity probe v12173c', 'PROBE', 1234, 'Cash', FALSE, 'UNSETTLED', '{"sanityDryRun": true, "utrNo": "PROBEUTR998877"}');
  INSERT INTO samyak_submitted_forms_v751 (form_id, submitted_date, form_type, form_type_label, enrolment_id, student_or_title, branch, amount_rs, mode, settled, settlement_status, payload_json)
  VALUES ('SH1046-NEW-0174', '2026-01-01', 'NEW_ADMISSION', 'New Admission', 'PROBE-V12173C', 'sanity probe v12173c', 'PROBE', 1234, 'Cash', FALSE, 'UNSETTLED', '{"sanityDryRun": true}');
  SELECT settlement_status, payload_json INTO r FROM samyak_submitted_forms_v751 WHERE form_id = 'SH1046-NEW-0174';
  IF r.settlement_status <> 'UNSETTLED' OR coalesce(r.payload_json->>'possibleDuplicateOfV12173', '') <> 'NEW_-000000-0174' THEN
    RAISE EXCEPTION 'v12173c smoke: loose copy should stay live and flagged (got %, %)', r.settlement_status, r.payload_json; END IF;
  INSERT INTO samyak_submitted_forms_v751 (form_id, submitted_date, form_type, form_type_label, enrolment_id, student_or_title, branch, amount_rs, mode, settled, settlement_status, payload_json)
  VALUES ('SH1046-NEW-0175', '2026-01-01', 'NEW_ADMISSION', 'New Admission', 'PROBE-V12173C', 'sanity probe v12173c', 'PROBE', 1234, 'Cash', FALSE, 'UNSETTLED', '{"sanityDryRun": true, "utrNo": "PROBEUTR998877"}');
  SELECT settlement_status INTO r FROM samyak_submitted_forms_v751 WHERE form_id = 'SH1046-NEW-0175';
  IF r.settlement_status <> 'VOID_DUPLICATE' THEN RAISE EXCEPTION 'v12173c smoke: exact copy (same UTR) should be cancelled (got %)', r.settlement_status; END IF;
  PERFORM set_config('samyak.integrity_override', 'on', true);
  DELETE FROM samyak_submitted_forms_v751 WHERE enrolment_id = 'PROBE-V12173C';
  DELETE FROM samyak_integrity_blocked_writes_v12143b WHERE row_key IN ('SH1046-NEW-0174', 'SH1046-NEW-0175');
  PERFORM set_config('samyak.integrity_override', '', true);
END
$smoke$;
