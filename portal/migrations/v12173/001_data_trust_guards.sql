-- v12.1.73 (Gate 192) — Data trust: stop duplicate money from coming back, keep an audit trail of every correction.
-- ADDITIVE ONLY: two tables, one index, two BEFORE triggers on samyak_submitted_forms_v751. No existing row is changed.
--
-- Why (CMD data-trust audit, 17-Dec-2026):
--   1. 27 code paths insert into samyak_submitted_forms_v751. Sheet re-imports (SH1046-*, DUE-NNNNN, NEW-NNNNN,
--      EXP-NNNN, ADM-<id>) re-created payments and expenses the portal had already recorded → the same money
--      counted twice on Submitted Forms, Hisab and student 360.
--   2. The v10.4.6 Hisab sync re-marked quarantined / voided rows as ACCOUNTED_ON_LIVE_FEES_SHEET_V1046 or UNSETTLED
--      every cycle (230 rows, ₹11.17 L revived since 14-Dec) → records "appear, vanish, appear".
--   A database trigger catches every writer (all revisions, including the rollback revision), like v12.1.43b.
--
-- Override for a deliberate, audited correction:  SET LOCAL samyak.integrity_override = 'on';
-- Run: BEGIN … ROLLBACK first (dry-run), then BEGIN … COMMIT (apply). Idempotent.

SELECT pg_advisory_xact_lock(1217301);

-- 1. Audit trail of every v12.1.73+ data correction (void / merge / move / flag / paid fix). Never deleted.
CREATE TABLE IF NOT EXISTS samyak_data_fix_audit_v12173 (
  audit_id     BIGSERIAL PRIMARY KEY,
  fix_batch    TEXT NOT NULL,
  table_name   TEXT NOT NULL,
  record_id    TEXT NOT NULL,
  action       TEXT NOT NULL CHECK (action IN ('VOID_DUPLICATE', 'MOVE_TO_STUDENT', 'FLAG_HANDOVER', 'MERGE_ADMISSION',
                                               'PAID_CORRECTION', 'RECEIPT_REJECT', 'RECEIPT_MOVE')),
  before_json  JSONB NOT NULL,
  change_json  JSONB NOT NULL DEFAULT '{}'::jsonb,
  reason       TEXT NOT NULL,
  decided_by   TEXT NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_samyak_dfa_v12173_record ON samyak_data_fix_audit_v12173 (table_name, record_id);
CREATE INDEX IF NOT EXISTS idx_samyak_dfa_v12173_batch ON samyak_data_fix_audit_v12173 (fix_batch, created_at DESC);

-- 2. Merged duplicate student IDs → the ID that stays. Read by search / student 360 to redirect an old ID.
CREATE TABLE IF NOT EXISTS samyak_admission_merges_v12173 (
  ghost_enrollment_id  TEXT PRIMARY KEY,
  keeper_enrollment_id TEXT NOT NULL,
  reason               TEXT NOT NULL,
  fix_batch            TEXT NOT NULL,
  merged_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (ghost_enrollment_id <> keeper_enrollment_id)
);
CREATE INDEX IF NOT EXISTS idx_samyak_am_v12173_keeper ON samyak_admission_merges_v12173 (keeper_enrollment_id);

-- 3. Lookup index for the echo guard (same student + amount + date).
CREATE INDEX IF NOT EXISTS idx_smyk_sf751_eid_norm ON samyak_submitted_forms_v751 (upper(btrim(coalesce(enrolment_id, ''))));

-- Same blocked-writes log as v12.1.43b (created there; repeated here so this file also runs on a fresh DB).
CREATE TABLE IF NOT EXISTS samyak_integrity_blocked_writes_v12143b (
  id BIGSERIAL PRIMARY KEY,
  table_name TEXT NOT NULL,
  row_key TEXT,
  field TEXT NOT NULL,
  old_value TEXT,
  new_value TEXT,
  app_name TEXT,
  blocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION samyak_v751_is_dead_v12173(st TEXT, payload JSONB) RETURNS BOOLEAN
LANGUAGE sql IMMUTABLE AS $f$
  SELECT upper(coalesce(st, '')) ~ '(VOID|QUARANTIN|CANCEL|REJECT|DELETED)'
$f$;

-- 4. Dead-row guard: a voided / quarantined form never silently becomes live again.
--    The update still runs (other columns change); only settlement_status / settled keep their old values.
CREATE OR REPLACE FUNCTION samyak_v751_dead_row_guard_v12173() RETURNS trigger
LANGUAGE plpgsql AS $f$
DECLARE
  app TEXT := left(coalesce(current_setting('application_name', true), ''), 60);
BEGIN
  IF coalesce(current_setting('samyak.integrity_override', true), '') = 'on' THEN RETURN NEW; END IF;
  IF samyak_v751_is_dead_v12173(OLD.settlement_status, OLD.payload_json)
     AND NOT samyak_v751_is_dead_v12173(NEW.settlement_status, NEW.payload_json) THEN
    INSERT INTO samyak_integrity_blocked_writes_v12143b (table_name, row_key, field, old_value, new_value, app_name)
    VALUES ('samyak_submitted_forms_v751', OLD.form_id, 'settlement_status', OLD.settlement_status, coalesce(NEW.settlement_status, 'NULL'), app);
    NEW.settlement_status := OLD.settlement_status;
    NEW.settled := OLD.settled;
  END IF;
  -- A flagged cash handover (proof pending) is only released by an audited correction.
  IF upper(coalesce(OLD.settlement_status, '')) = 'HANDOVER_PROOF_PENDING'
     AND upper(coalesce(NEW.settlement_status, '')) <> 'HANDOVER_PROOF_PENDING' THEN
    INSERT INTO samyak_integrity_blocked_writes_v12143b (table_name, row_key, field, old_value, new_value, app_name)
    VALUES ('samyak_submitted_forms_v751', OLD.form_id, 'settlement_status', OLD.settlement_status, coalesce(NEW.settlement_status, 'NULL'), app);
    NEW.settlement_status := OLD.settlement_status;
    NEW.settled := OLD.settled;
    NEW.payload_json := OLD.payload_json;
  END IF;
  RETURN NEW;
END
$f$;
COMMENT ON FUNCTION samyak_v751_dead_row_guard_v12173() IS 'v12173-guard-1';

-- 5. Echo guard: a Sheet re-import of a payment / expense the portal already holds is stored, but born void
--    (status VOID_DUPLICATE, payload keptFormId) — never a second live copy. Portal-native forms are never touched.
CREATE OR REPLACE FUNCTION samyak_v751_echo_guard_v12173() RETURNS trigger
LANGUAGE plpgsql AS $f$
DECLARE
  app    TEXT := left(coalesce(current_setting('application_name', true), ''), 60);
  eid    TEXT := upper(btrim(coalesce(NEW.enrolment_id, '')));
  ymd    TEXT := substring(coalesce(NEW.submitted_date, ''), 1, 10);
  amt    NUMERIC := round(coalesce(NEW.amount_rs, 0));
  ft     TEXT := upper(coalesce(NEW.form_type, ''));
  hk     TEXT := substring(coalesce(NEW.remarks, '') FROM 'HK-\d{6}-\d{4}');
  keeper TEXT;
BEGIN
  IF coalesce(current_setting('samyak.integrity_override', true), '') = 'on' THEN RETURN NEW; END IF;
  IF NEW.form_id !~* '^(SH1046-|ADM-|(DUE|NEW|EXP)-[0-9]+($|-))' THEN RETURN NEW; END IF;
  IF samyak_v751_is_dead_v12173(NEW.settlement_status, NEW.payload_json) OR amt <= 0 THEN RETURN NEW; END IF;

  IF ft IN ('NEW_ADMISSION', 'NEW', 'DUE_RECEIPT', 'DUE') AND eid <> '' THEN
    IF NEW.form_id ~* '^ADM-' THEN
      -- Admissions-sheet lump: redundant once the student's real payments cover it.
      SELECT string_agg(f.form_id, '+') INTO keeper
        FROM samyak_submitted_forms_v751 f
       WHERE upper(btrim(coalesce(f.enrolment_id, ''))) = eid
         AND f.form_id <> NEW.form_id AND f.form_id !~* '^ADM-'
         AND upper(coalesce(f.form_type, '')) IN ('NEW_ADMISSION', 'NEW', 'DUE_RECEIPT', 'DUE')
         AND NOT samyak_v751_is_dead_v12173(f.settlement_status, f.payload_json)
      HAVING sum(round(coalesce(f.amount_rs, 0))) >= amt;
    ELSE
      SELECT f.form_id INTO keeper
        FROM samyak_submitted_forms_v751 f
       WHERE upper(btrim(coalesce(f.enrolment_id, ''))) = eid
         AND substring(coalesce(f.submitted_date, ''), 1, 10) = ymd
         AND round(coalesce(f.amount_rs, 0)) = amt
         AND f.form_id <> NEW.form_id
         AND upper(coalesce(f.form_type, '')) IN ('NEW_ADMISSION', 'NEW', 'DUE_RECEIPT', 'DUE')
         AND NOT samyak_v751_is_dead_v12173(f.settlement_status, f.payload_json)
       ORDER BY (f.form_id ~ '^(NEW|DUE)_-[0-9]{6}-[0-9]{4}$') DESC, f.created_at
       LIMIT 1;
    END IF;
  ELSIF ft IN ('EXPENSE', 'CENTER_EXPENSE', 'CASH_SETTLEMENT') AND hk IS NOT NULL THEN
    SELECT f.form_id INTO keeper
      FROM samyak_submitted_forms_v751 f
     WHERE coalesce(f.remarks, '') LIKE '%' || hk || '%'
       AND round(coalesce(f.amount_rs, 0)) = amt
       AND lower(btrim(coalesce(f.branch, ''))) = lower(btrim(coalesce(NEW.branch, '')))
       AND f.form_id <> NEW.form_id
       AND NOT samyak_v751_is_dead_v12173(f.settlement_status, f.payload_json)
     ORDER BY (f.form_id ~ '^(PSET|CSET|EXP)-[0-9]{6}-[0-9]{3}$') DESC, f.created_at
     LIMIT 1;
  END IF;

  IF keeper IS NOT NULL THEN
    INSERT INTO samyak_integrity_blocked_writes_v12143b (table_name, row_key, field, old_value, new_value, app_name)
    VALUES ('samyak_submitted_forms_v751', NEW.form_id, 'echo_insert', keeper, coalesce(NEW.settlement_status, 'NULL'), app);
    NEW.settlement_status := 'VOID_DUPLICATE';
    NEW.settled := TRUE;
    NEW.payload_json := coalesce(NEW.payload_json, '{}'::jsonb)
      || jsonb_build_object('voided', true, 'keptFormId', keeper, 'voidedBy', 'v12173-echo-guard');
  END IF;
  RETURN NEW;
END
$f$;
COMMENT ON FUNCTION samyak_v751_echo_guard_v12173() IS 'v12173-guard-1';

DROP TRIGGER IF EXISTS trg_samyak_v751_dead_row_guard_v12173 ON samyak_submitted_forms_v751;
CREATE TRIGGER trg_samyak_v751_dead_row_guard_v12173
  BEFORE UPDATE OF settlement_status, settled, payload_json ON samyak_submitted_forms_v751
  FOR EACH ROW EXECUTE FUNCTION samyak_v751_dead_row_guard_v12173();

DROP TRIGGER IF EXISTS trg_samyak_v751_echo_guard_v12173 ON samyak_submitted_forms_v751;
CREATE TRIGGER trg_samyak_v751_echo_guard_v12173
  BEFORE INSERT ON samyak_submitted_forms_v751
  FOR EACH ROW EXECUTE FUNCTION samyak_v751_echo_guard_v12173();

-- DRYRUN SMOKE (inside the same transaction; leaves nothing behind on ROLLBACK). On COMMIT the probe rows are
-- removed by the explicit cleanup below — run the cleanup check right after apply.
DO $smoke$
DECLARE r RECORD;
BEGIN
  INSERT INTO samyak_submitted_forms_v751 (form_id, submitted_date, form_type, form_type_label, enrolment_id, student_or_title, branch, amount_rs, mode, settled, settlement_status, payload_json)
  VALUES ('NEW_-000000-0173', '2026-01-01', 'NEW_ADMISSION', 'New Admission', 'PROBE-V12173', 'sanity probe v12173', 'PROBE', 1234, 'Cash', FALSE, 'UNSETTLED', '{"sanityDryRun": true}');
  INSERT INTO samyak_submitted_forms_v751 (form_id, submitted_date, form_type, form_type_label, enrolment_id, student_or_title, branch, amount_rs, mode, settled, settlement_status, payload_json)
  VALUES ('SH1046-NEW-0173', '2026-01-01', 'NEW_ADMISSION', 'New Admission', 'PROBE-V12173', 'sanity probe v12173', 'PROBE', 1234, 'Cash', FALSE, 'UNSETTLED', '{"sanityDryRun": true}');
  SELECT settlement_status INTO r FROM samyak_submitted_forms_v751 WHERE form_id = 'SH1046-NEW-0173';
  IF r.settlement_status <> 'VOID_DUPLICATE' THEN RAISE EXCEPTION 'v12173 smoke: echo guard did not void the echo (got %)', r.settlement_status; END IF;
  UPDATE samyak_submitted_forms_v751 SET settlement_status = 'ACCOUNTED_ON_LIVE_FEES_SHEET_V1046', settled = TRUE WHERE form_id = 'SH1046-NEW-0173';
  SELECT settlement_status INTO r FROM samyak_submitted_forms_v751 WHERE form_id = 'SH1046-NEW-0173';
  IF r.settlement_status <> 'VOID_DUPLICATE' THEN RAISE EXCEPTION 'v12173 smoke: dead-row guard let a void row revive (got %)', r.settlement_status; END IF;
  -- cleanup of probe rows and their log lines (probe-only keys; nothing else matches)
  PERFORM set_config('samyak.integrity_override', 'on', true);
  DELETE FROM samyak_submitted_forms_v751 WHERE form_id IN ('NEW_-000000-0173', 'SH1046-NEW-0173') AND enrolment_id = 'PROBE-V12173';
  DELETE FROM samyak_integrity_blocked_writes_v12143b WHERE row_key IN ('NEW_-000000-0173', 'SH1046-NEW-0173');
  PERFORM set_config('samyak.integrity_override', '', true);
END
$smoke$;
