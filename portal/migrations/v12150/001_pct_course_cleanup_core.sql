-- v12.1.50 (Gate 168) — Counselor Desk "% Course" cleanup (core; no BEGIN/COMMIT, no test rows).
-- Google Sheets turned some % Course cells into dates/times ("12/29/1899", "1900-01-01", "03:26:50").
-- Those become blank; a bare number "10" becomes "10%"; anything above 100 becomes blank.
-- Every change is copied first into samyak_v12150_pct_course_cleanup_log (old + new value) so it can be undone.
-- Idempotent: a second run finds nothing left to change.

CREATE TABLE IF NOT EXISTS samyak_v12150_pct_course_cleanup_log (
  id BIGSERIAL PRIMARY KEY,
  enrolment_id VARCHAR(64) NOT NULL,
  old_value TEXT NOT NULL,
  new_value TEXT NOT NULL,
  cleaned_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION samyak_pct_course_clean_v12150(v TEXT) RETURNS TEXT
LANGUAGE sql IMMUTABLE AS $fn$
  SELECT CASE
    WHEN v IS NULL OR btrim(v) = '' THEN ''
    WHEN btrim(v) ~ '(18|19)[0-9]{2}' AND btrim(v) ~ '[/-]' THEN ''
    WHEN btrim(v) ~ '^[0-9]{1,2}:[0-9]{2}(:[0-9]{2})?$' THEN ''
    WHEN btrim(v) ~ '^[0-9]{1,3}(\.[0-9]+)?\s*%?$' THEN
      CASE WHEN substring(btrim(v) FROM '^([0-9]{1,3})')::int <= 100
           THEN substring(btrim(v) FROM '^([0-9]{1,3})') || '%' ELSE '' END
    WHEN btrim(v) ~ '[0-9]' THEN ''
    ELSE btrim(v)
  END
$fn$;

WITH bad AS (
  SELECT enrolment_id, counselor_json->>'pctCourse' AS old_value,
         samyak_pct_course_clean_v12150(counselor_json->>'pctCourse') AS new_value
  FROM samyak_student_dept_updates_v800
  WHERE counselor_json ? 'pctCourse'
    AND COALESCE(counselor_json->>'pctCourse', '') IS DISTINCT FROM samyak_pct_course_clean_v12150(counselor_json->>'pctCourse')
), logged AS (
  INSERT INTO samyak_v12150_pct_course_cleanup_log (enrolment_id, old_value, new_value)
  SELECT enrolment_id, old_value, new_value FROM bad
  RETURNING enrolment_id, new_value
)
UPDATE samyak_student_dept_updates_v800 d
   SET counselor_json = jsonb_set(d.counselor_json, '{pctCourse}', to_jsonb(l.new_value))
  FROM logged l
 WHERE d.enrolment_id = l.enrolment_id;
