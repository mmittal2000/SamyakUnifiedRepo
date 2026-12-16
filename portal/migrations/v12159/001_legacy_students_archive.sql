-- v12.1.59 (Gate 178): isolated read-only legacy student archive (Dashboard Sheet). Never joined into live
-- students, revenue, dues, attendance or reports. Idempotent.
BEGIN;
CREATE TABLE IF NOT EXISTS legacy_students_archive (
  archive_id BIGSERIAL PRIMARY KEY,
  source_sheet TEXT NOT NULL DEFAULT 'DASHBOARD',
  source_tab TEXT NOT NULL DEFAULT '',
  source_row INTEGER,
  enrolment_id TEXT NOT NULL DEFAULT '',
  student_name TEXT NOT NULL DEFAULT '',
  mobile_10 TEXT NOT NULL DEFAULT '',
  alt_mobile_10 TEXT NOT NULL DEFAULT '',
  branch TEXT NOT NULL DEFAULT '',
  course_name TEXT NOT NULL DEFAULT '',
  admission_date TEXT NOT NULL DEFAULT '',
  total_fee NUMERIC,
  fee_paid NUMERIC,
  balance NUMERIC,
  status TEXT NOT NULL DEFAULT '',
  extra_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  dedup_key TEXT NOT NULL,
  import_batch TEXT NOT NULL DEFAULT '',
  imported_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT legacy_students_archive_dedup_uk UNIQUE (dedup_key));
CREATE INDEX IF NOT EXISTS legacy_students_archive_mobile_idx ON legacy_students_archive (mobile_10);
CREATE INDEX IF NOT EXISTS legacy_students_archive_alt_mobile_idx ON legacy_students_archive (alt_mobile_10) WHERE alt_mobile_10 <> '';
CREATE INDEX IF NOT EXISTS legacy_students_archive_enrol_idx ON legacy_students_archive (UPPER(enrolment_id) text_pattern_ops);
CREATE INDEX IF NOT EXISTS legacy_students_archive_branch_idx ON legacy_students_archive (branch);
CREATE INDEX IF NOT EXISTS legacy_students_archive_name_btree_idx ON legacy_students_archive (LOWER(student_name) text_pattern_ops);
CREATE INDEX IF NOT EXISTS legacy_students_archive_name_trgm_idx ON legacy_students_archive USING gin (LOWER(student_name) gin_trgm_ops);
COMMENT ON TABLE legacy_students_archive IS 'v12.1.59 read-only historical student archive (Dashboard Sheet). Isolated: never joined into students, revenue, dues, attendance or reports.';
COMMIT;
