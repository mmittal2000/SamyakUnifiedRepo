-- v12.1.76 (Gate 193): "Verify" tab. Additive only: two new tables, no change to any existing table.
-- samyak_verify_items_v12176: one yes/no question per row (loaded by the release data step).
-- samyak_verify_answers_v12176: append-only answers (UPDATE / DELETE refused by trigger). Answers are only recorded;
-- nothing else changes on Yes / No. The engine runs the same DDL at boot (ensureSchemaV12176); this file is the reviewed copy.
BEGIN;
CREATE TABLE IF NOT EXISTS samyak_verify_items_v12176 (
  item_id TEXT PRIMARY KEY,
  batch TEXT NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('SUSPENSE', 'ARPITA_JV', 'DOUBLE_REGISTRATION', 'CASE')),
  kind TEXT NOT NULL,
  branch TEXT NOT NULL DEFAULT '',
  branch_group TEXT NOT NULL DEFAULT '',
  stages TEXT[] NOT NULL,
  entered_by TEXT NOT NULL DEFAULT '',
  student_id TEXT NOT NULL DEFAULT '',
  student_name TEXT NOT NULL DEFAULT '',
  amount_rs NUMERIC NOT NULL DEFAULT 0,
  entry_date TEXT NOT NULL DEFAULT '',
  ref_type TEXT NOT NULL DEFAULT 'FORM' CHECK (ref_type IN ('FORM', 'STUDENT')),
  ref_id TEXT NOT NULL DEFAULT '',
  dup_of TEXT NOT NULL DEFAULT '',
  question_en TEXT NOT NULL,
  question_hi TEXT NOT NULL DEFAULT '',
  explain TEXT NOT NULL DEFAULT '',
  recommendation TEXT NOT NULL CHECK (recommendation IN ('YES', 'NO', 'UNSURE')),
  confidence TEXT NOT NULL DEFAULT '',
  suspicious BOOLEAN NOT NULL DEFAULT FALSE,
  in_totals BOOLEAN,
  snapshot_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (stages <@ ARRAY['ACCOUNTS', 'BRANCH', 'ARPITA', 'CMD']::text[] AND cardinality(stages) >= 1));
CREATE INDEX IF NOT EXISTS samyak_verify_items_branch_v12176 ON samyak_verify_items_v12176 (branch);
CREATE TABLE IF NOT EXISTS samyak_verify_answers_v12176 (
  answer_id BIGSERIAL PRIMARY KEY,
  item_id TEXT NOT NULL REFERENCES samyak_verify_items_v12176 (item_id),
  stage TEXT NOT NULL CHECK (stage IN ('ACCOUNTS', 'BRANCH', 'ARPITA', 'CMD')),
  answer TEXT NOT NULL CHECK (answer IN ('YES', 'NO')),
  note TEXT NOT NULL DEFAULT '',
  answered_by_email TEXT NOT NULL,
  answered_by_name TEXT NOT NULL DEFAULT '',
  answered_by_role TEXT NOT NULL DEFAULT '',
  answered_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
CREATE INDEX IF NOT EXISTS samyak_verify_answers_item_v12176 ON samyak_verify_answers_v12176 (item_id, stage, answered_at DESC);
CREATE OR REPLACE FUNCTION samyak_verify_answers_append_only_v12176() RETURNS trigger LANGUAGE plpgsql AS $f$
   BEGIN RAISE EXCEPTION 'samyak_verify_answers_v12176 is append-only (v12.1.76): a changed answer is a new row'; END $f$;
DO $d$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'samyak_verify_answers_append_only_v12176') THEN
    CREATE TRIGGER samyak_verify_answers_append_only_v12176 BEFORE UPDATE OR DELETE ON samyak_verify_answers_v12176
      FOR EACH ROW EXECUTE FUNCTION samyak_verify_answers_append_only_v12176();
  END IF; END $d$;
COMMIT;
