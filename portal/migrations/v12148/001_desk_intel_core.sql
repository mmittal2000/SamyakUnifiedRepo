-- ============================================================================
-- v12.1.48 (Gate 166) — CORE migration body.
--   Post-Admission 4-Desk Intelligence & Student Satisfaction Pulse,
--   Brand-Owned Recurring Expenses Matrix, Portal-Native Legacy Forms #4–#9
--   & Certificate Application Intake.
--
-- This file holds ONLY the schema + the initial derived-data fill. It has no
-- BEGIN / COMMIT and NO smoke / probe rows: it is included by
--   001_DRYRUN.sql  (BEGIN … checks in rolled-back savepoints … ROLLBACK)
--   001_APPLY.sql   (BEGIN … read-only summary … COMMIT)
-- Existing tables are read-only here, except two additive things:
--   * samyak_v12128_recurring_expenses gets one index (no data change);
--   * nothing else existing is altered.
-- ============================================================================

-- ------------------------------------------------------------ A. helpers ----
-- "k=v · k=v" desk-log text → value of key k (NULL when absent / blank).
CREATE OR REPLACE FUNCTION samyak_v12148_kv(txt TEXT, k TEXT) RETURNS TEXT
LANGUAGE sql IMMUTABLE PARALLEL SAFE AS $$
  SELECT NULLIF(btrim(substring(COALESCE(txt, '') FROM '(?:^|· )' || k || '=([^·]*)')), '')
$$;

-- First 1–5 star rating found in free text ("4★ Good", "given 5star", "Excellent (5★)").
CREATE OR REPLACE FUNCTION samyak_v12148_rating(t TEXT) RETURNS SMALLINT
LANGUAGE sql IMMUTABLE PARALLEL SAFE AS $$
  SELECT NULLIF(substring(COALESCE(t, '') FROM '(?i)([1-5])\s*(?:★|\*|star)'), '')::smallint
$$;

-- Absence / dropout wording in desk notes (English + Hinglish).
CREATE OR REPLACE FUNCTION samyak_v12148_is_absent_text(t TEXT) RETURNS BOOLEAN
LANGUAGE sql IMMUTABLE PARALLEL SAFE AS $$
  SELECT COALESCE(t, '') ~* '(not attend|absent|nahi aa|nhi aa|not coming|discontinu|left the course|band kar|drop ?out|classes? (chhod|chod))'
$$;

-- Negative-sentiment / escalation wording in desk notes.
CREATE OR REPLACE FUNCTION samyak_v12148_is_negative_text(t TEXT) RETURNS BOOLEAN
LANGUAGE sql IMMUTABLE PARALLEL SAFE AS $$
  SELECT COALESCE(t, '') ~* '(not satisf|unsatisf|unhappy|complain|refund|worst|very bad|poor (class|faculty|teach)|faculty (change|not good)|not happy|naraz|gussa|escalat)'
$$;

-- ----------------------------------------- B. Student Satisfaction Pulse ----
CREATE TABLE IF NOT EXISTS samyak_v12148_student_pulse (
  enrollment_id      TEXT PRIMARY KEY,
  branch_code        TEXT NOT NULL DEFAULT '',
  branch_name        TEXT NOT NULL DEFAULT '',
  ownership_group    TEXT NOT NULL DEFAULT '',
  student_name       TEXT NOT NULL DEFAULT '',
  course_name        TEXT NOT NULL DEFAULT '',
  counselor_name     TEXT NOT NULL DEFAULT '',
  faculty_name       TEXT NOT NULL DEFAULT '',
  admission_date     DATE,
  score              SMALLINT NOT NULL CHECK (score BETWEEN 0 AND 100),
  persona            TEXT NOT NULL CHECK (persona IN ('STAR', 'HEALTHY', 'WATCH', 'RISK')),
  fb_pts             SMALLINT NOT NULL CHECK (fb_pts BETWEEN 0 AND 35),
  fee_pts            SMALLINT NOT NULL CHECK (fee_pts BETWEEN 0 AND 30),
  att_pts            SMALLINT NOT NULL CHECK (att_pts BETWEEN 0 AND 20),
  sup_pts            SMALLINT NOT NULL CHECK (sup_pts BETWEEN 0 AND 15),
  last_rating        SMALLINT CHECK (last_rating BETWEEN 1 AND 5),
  last_fb_quote      TEXT NOT NULL DEFAULT '',
  last_fb_by         TEXT NOT NULL DEFAULT '',
  last_fb_desk       TEXT NOT NULL DEFAULT '',
  last_fb_at         TIMESTAMPTZ,
  days_uncontacted   INTEGER NOT NULL DEFAULT 0,
  negative_flag      BOOLEAN NOT NULL DEFAULT FALSE,
  net_fee_rs         NUMERIC(12,2) NOT NULL DEFAULT 0,
  paid_rs            NUMERIC(12,2) NOT NULL DEFAULT 0,
  balance_rs         NUMERIC(12,2) NOT NULL DEFAULT 0,
  paid_pct           NUMERIC(5,1) NOT NULL DEFAULT 0,
  overdue_days       INTEGER NOT NULL DEFAULT 0,
  next_due_date      DATE,
  next_ptp_date      DATE,
  ptp_total          INTEGER NOT NULL DEFAULT 0,
  broken_ptp         INTEGER NOT NULL DEFAULT 0,
  trainer_assigned   BOOLEAN NOT NULL DEFAULT FALSE,
  attendance_pct     NUMERIC(5,1),
  absent_flag        BOOLEAN NOT NULL DEFAULT FALSE,
  open_issues        INTEGER NOT NULL DEFAULT 0,
  audit_flag         TEXT NOT NULL DEFAULT '',
  cert_hold          BOOLEAN NOT NULL DEFAULT FALSE,
  reasons            TEXT[] NOT NULL DEFAULT '{}',
  computed_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_v12148_pulse_branch_persona ON samyak_v12148_student_pulse (branch_name, persona, score);
CREATE INDEX IF NOT EXISTS idx_v12148_pulse_persona_score  ON samyak_v12148_student_pulse (persona, score, enrollment_id);
CREATE INDEX IF NOT EXISTS idx_v12148_pulse_counselor      ON samyak_v12148_student_pulse (lower(counselor_name));
CREATE INDEX IF NOT EXISTS idx_v12148_pulse_owner          ON samyak_v12148_student_pulse (ownership_group, persona);

-- Deterministic 0–100 score. Feedback 35 · Fee 30 · Attendance 20 · Support 15.
-- Returns the number of active students scored. Re-runnable (upsert + prune).
CREATE OR REPLACE FUNCTION samyak_v12148_refresh_student_pulse() RETURNS INTEGER
LANGUAGE plpgsql AS $fn$
DECLARE n INTEGER;
BEGIN
  WITH today AS (SELECT (NOW() AT TIME ZONE 'Asia/Kolkata')::date AS d),
  base AS (
    SELECT a.enrollment_id, a.branch_code, COALESCE(l.branch_name, a.branch_code) AS branch_name,
           COALESCE(a.ownership_group, '') AS ownership_group, COALESCE(a.student_name, '') AS student_name,
           COALESCE(a.course_name, '') AS course_name, COALESCE(a.counselor_name, '') AS counselor_name,
           COALESCE(a.faculty_name, '') AS faculty_name, a.admission_date, a.next_due_date,
           COALESCE(l.canonical_total_fee, a.net_payable_fee, 0) AS net_fee,
           COALESCE(l.canonical_fees_paid, a.total_paid, 0) AS paid,
           GREATEST(COALESCE(l.canonical_balance_due, a.balance_due, 0), 0) AS balance
      FROM v_samyak_active_cohort_v12140 c
      JOIN admissions a ON a.enrollment_id = c.enrollment_id
      LEFT JOIN v_canonical_student_fee_ledger l ON l.enrollment_id = a.enrollment_id
     WHERE COALESCE(a.status, 'ACTIVE') <> 'CANCELLED'
  ),
  desk AS (
    SELECT u.enrolment_id AS eid,
           samyak_v12146_parse_ist(u.feedback_json->>'calledOn') AS fb_at,
           NULLIF(btrim(u.feedback_json->>'expert'), '') AS fb_by,
           btrim(concat_ws(' · ', NULLIF(u.feedback_json->>'overallFb', ''), NULLIF(u.feedback_json->>'classStatus', ''), NULLIF(u.feedback_json->>'comments', ''))) AS fb_text,
           samyak_v12148_rating(u.feedback_json->>'overallFb') AS fb_rating,
           samyak_v12146_parse_ist(u.audit_json->>'lastUpdatedAtIst') AS au_at,
           NULLIF(btrim(u.audit_json->>'auditedBy'), '') AS au_by,
           COALESCE(u.audit_json->>'importantNotes', '') AS au_text,
           COALESCE(u.audit_json->>'auditStatus', '') AS au_status,
           COALESCE(samyak_v12146_parse_ist(u.counselor_json->>'lastCalledOn'), samyak_v12146_parse_ist(u.counselor_json->>'updatedOn')) AS co_at,
           NULLIF(btrim(u.counselor_json->>'dueCalledBy'), '') AS co_by,
           COALESCE(u.counselor_json->>'comments', '') AS co_text,
           COALESCE(u.due_json->>'dueComments', '') AS du_text
      FROM samyak_student_dept_updates_v800 u
  ),
  ptp_raw AS (
    SELECT l.enrolment_id AS eid, l.created_at,
           samyak_v12146_fu_date(samyak_v12148_kv(l.new_value, 'followUpDate')) AS ptp_date,
           COALESCE(samyak_v12148_kv(l.new_value, 'expertConf'), samyak_v12148_kv(l.new_value, 'counselorConf'), '') AS conf
      FROM samyak_student_dept_log_v800 l
     WHERE l.dept IN ('DUE', 'COUNSELOR')
  ),
  ptp AS (
    SELECT DISTINCT ON (eid, ptp_date) eid, ptp_date, (created_at AT TIME ZONE 'Asia/Kolkata')::date AS set_on
      FROM ptp_raw
     WHERE ptp_date IS NOT NULL AND ptp_date >= (created_at AT TIME ZONE 'Asia/Kolkata')::date AND conf !~* '^(paid|cancel)'
     ORDER BY eid, ptp_date, created_at
  ),
  ptp_eval AS (
    SELECT p.eid, p.ptp_date,
           EXISTS (SELECT 1 FROM fee_receipts r
                    WHERE r.enrollment_id = p.eid AND r.amount > 0 AND COALESCE(r.audit_status, '') <> 'REJECTED'
                      AND r.receipt_date BETWEEN p.set_on AND p.ptp_date + 3) AS kept
      FROM ptp p
  ),
  ptp_agg AS (
    SELECT e.eid, COUNT(*) AS ptp_total,
           COUNT(*) FILTER (WHERE NOT e.kept AND e.ptp_date + 3 < (SELECT d FROM today)) AS broken,
           MIN(e.ptp_date) FILTER (WHERE e.ptp_date >= (SELECT d FROM today)) AS next_ptp,
           MAX(e.ptp_date) FILTER (WHERE NOT e.kept AND e.ptp_date + 3 < (SELECT d FROM today)) AS last_broken
      FROM ptp_eval e GROUP BY e.eid
  ),
  issues AS (
    SELECT b.enrollment_id AS eid,
           (SELECT COUNT(*) FROM samyak_corrections_queue_v760 q WHERE q.enrolment_id = b.enrollment_id AND q.status = 'PENDING') AS open_corr,
           EXISTS (SELECT 1 FROM mumbai_certificates_v34 m WHERE m.enrollment_id = b.enrollment_id AND m.queue_stage = 'HOLD') AS cert_hold
      FROM base b
  ),
  sig AS (
    SELECT b.*,
           d.fb_at, d.fb_by, d.fb_text, d.au_at, d.au_by, d.au_text, d.au_status, d.co_at, d.co_by, d.co_text, d.du_text,
           COALESCE(d.fb_rating, samyak_v12148_rating(d.co_text), samyak_v12148_rating(d.au_text)) AS rating,
           GREATEST(d.fb_at, d.au_at, d.co_at) AS last_contact,
           (samyak_v12148_is_negative_text(d.fb_text) OR samyak_v12148_is_negative_text(d.au_text) OR samyak_v12148_is_negative_text(d.co_text)
             OR COALESCE(d.au_status, '') ~* '^(issue found|escalated)') IS TRUE AS negative,
           (samyak_v12148_is_absent_text(d.co_text) OR samyak_v12148_is_absent_text(d.fb_text) OR samyak_v12148_is_absent_text(d.au_text) OR samyak_v12148_is_absent_text(d.du_text)) IS TRUE AS absent,
           CASE WHEN COALESCE(d.au_status, '') ~* '^(issue found|escalated|sendback)' THEN d.au_status ELSE '' END AS audit_flag,
           COALESCE(p.ptp_total, 0) AS ptp_total, COALESCE(p.broken, 0) AS broken, p.next_ptp, p.last_broken,
           COALESCE(i.open_corr, 0) AS open_corr, COALESCE(i.cert_hold, FALSE) AS cert_hold,
           (btrim(b.faculty_name) <> '' AND btrim(b.faculty_name) !~* '^(na|n/a|-|tbd|not assigned|pending)$') AS trainer
      FROM base b
      LEFT JOIN desk d ON d.eid = b.enrollment_id
      LEFT JOIN ptp_agg p ON p.eid = b.enrollment_id
      LEFT JOIN issues i ON i.eid = b.enrollment_id
  ),
  calc AS (
    SELECT s.*,
           CASE WHEN s.net_fee > 0 THEN LEAST(100, ROUND(100.0 * s.paid / s.net_fee, 1)) ELSE 100 END AS paid_pct,
           CASE WHEN s.balance <= 0 THEN 0
                ELSE GREATEST(0,
                       COALESCE((SELECT d FROM today) - s.next_due_date, 0),
                       COALESCE((SELECT d FROM today) - s.last_broken, 0)) END AS overdue,
           GREATEST(0, (SELECT d FROM today) - COALESCE((s.last_contact AT TIME ZONE 'Asia/Kolkata')::date, s.admission_date, (SELECT d FROM today))) AS uncontacted
      FROM sig s
  ),
  pts AS (
    SELECT c.*,
           -- Feedback 35: rating 0–30 (unknown = 15 neutral) + 5 if contacted ≤ 21 days, −10 negative.
           GREATEST(0, LEAST(35,
             (CASE c.rating WHEN 5 THEN 30 WHEN 4 THEN 24 WHEN 3 THEN 14 WHEN 2 THEN 6 WHEN 1 THEN 0 ELSE 15 END)
             + (CASE WHEN c.uncontacted <= 21 AND c.last_contact IS NOT NULL THEN 5 ELSE 0 END)
             - (CASE WHEN c.negative THEN 10 ELSE 0 END))) AS fb,
           -- Fee 30: paid % 0–15 + overdue bucket 0–10 + promise-to-pay 0–5.
           LEAST(30, ROUND(15 * c.paid_pct / 100.0)::int
             + (CASE WHEN c.overdue = 0 THEN 10 WHEN c.overdue <= 15 THEN 7 WHEN c.overdue <= 30 THEN 4 ELSE 0 END)
             + (CASE WHEN c.broken = 0 THEN 5 WHEN c.broken = 1 THEN 2 ELSE 0 END)) AS fee,
           -- Attendance 20: trainer assigned 6 + attendance 0–14 (no feed yet = 10 neutral; absence wording = 0).
           (CASE WHEN c.trainer THEN 6 ELSE 0 END) + (CASE WHEN c.absent THEN 0 ELSE 10 END) AS att,
           -- Support 15: −5 per open correction / certificate hold / audit flag.
           GREATEST(0, 15 - 5 * (COALESCE(c.open_corr, 0) + (CASE WHEN c.cert_hold THEN 1 ELSE 0 END) + (CASE WHEN c.audit_flag <> '' THEN 1 ELSE 0 END))) AS sup
      FROM calc c
  ),
  fin AS (
    SELECT p.*, (p.fb + p.fee + p.att + p.sup) AS total FROM pts p
  ),
  persona AS (
    SELECT f.*,
      CASE
        WHEN f.total < 45 OR (f.rating IS NOT NULL AND f.rating <= 3) OR f.absent OR f.negative OR (f.overdue > 30 AND f.broken >= 1) THEN 'RISK'
        WHEN f.total < 65 OR f.uncontacted >= 21 OR f.broken = 1 OR (f.overdue BETWEEN 1 AND 30) THEN 'WATCH'
        WHEN f.total >= 85 AND COALESCE(f.rating, 0) >= 4 AND f.paid_pct >= 90 THEN 'STAR'
        ELSE 'HEALTHY' END AS persona_v,
      array_remove(ARRAY[
        CASE WHEN f.total < 45 THEN 'SCORE_BELOW_45' END,
        CASE WHEN f.rating IS NOT NULL AND f.rating <= 3 THEN 'LOW_RATING' END,
        CASE WHEN f.absent THEN 'ABSENCE_NOTED' END,
        CASE WHEN f.negative THEN 'NEGATIVE_FEEDBACK' END,
        CASE WHEN f.overdue > 30 AND f.broken >= 1 THEN 'OVERDUE_30_BROKEN_PTP' END,
        CASE WHEN f.uncontacted >= 21 THEN 'UNCONTACTED_21D' END,
        CASE WHEN f.broken >= 1 THEN 'BROKEN_PTP' END,
        CASE WHEN f.overdue BETWEEN 1 AND 30 THEN 'MISSED_INSTALLMENT' END,
        CASE WHEN NOT f.trainer THEN 'TRAINER_UNASSIGNED' END,
        CASE WHEN f.audit_flag <> '' THEN 'AUDIT_FLAG' END,
        CASE WHEN f.cert_hold THEN 'CERT_HOLD' END,
        CASE WHEN f.rating IS NULL THEN 'NEVER_RATED' END
      ], NULL) AS reasons_v
      FROM fin f
  ),
  up AS (
    INSERT INTO samyak_v12148_student_pulse AS t (
      enrollment_id, branch_code, branch_name, ownership_group, student_name, course_name, counselor_name, faculty_name, admission_date,
      score, persona, fb_pts, fee_pts, att_pts, sup_pts, last_rating, last_fb_quote, last_fb_by, last_fb_desk, last_fb_at,
      days_uncontacted, negative_flag, net_fee_rs, paid_rs, balance_rs, paid_pct, overdue_days, next_due_date, next_ptp_date,
      ptp_total, broken_ptp, trainer_assigned, attendance_pct, absent_flag, open_issues, audit_flag, cert_hold, reasons, computed_at)
    SELECT x.enrollment_id, x.branch_code, x.branch_name, x.ownership_group, x.student_name, x.course_name, x.counselor_name, x.faculty_name, x.admission_date,
           x.total, x.persona_v, x.fb, x.fee, x.att, x.sup, x.rating,
           LEFT(COALESCE(CASE WHEN x.fb_at IS NOT NULL AND x.fb_at = x.last_contact THEN x.fb_text
                     WHEN x.au_at IS NOT NULL AND x.au_at = x.last_contact THEN x.au_text
                     ELSE x.co_text END, ''), 240),
           COALESCE(CASE WHEN x.fb_at IS NOT NULL AND x.fb_at = x.last_contact THEN x.fb_by
                         WHEN x.au_at IS NOT NULL AND x.au_at = x.last_contact THEN x.au_by
                         ELSE x.co_by END, ''),
           CASE WHEN x.last_contact IS NULL THEN ''
                WHEN x.fb_at IS NOT DISTINCT FROM x.last_contact THEN 'FEEDBACK' WHEN x.au_at IS NOT DISTINCT FROM x.last_contact THEN 'AUDIT' ELSE 'COUNSELOR' END,
           x.last_contact, x.uncontacted, x.negative, x.net_fee, x.paid, x.balance, x.paid_pct, x.overdue, x.next_due_date, x.next_ptp,
           x.ptp_total, x.broken, x.trainer, NULL, x.absent,
           COALESCE(x.open_corr, 0) + (CASE WHEN x.cert_hold THEN 1 ELSE 0 END) + (CASE WHEN x.audit_flag <> '' THEN 1 ELSE 0 END),
           x.audit_flag, x.cert_hold, x.reasons_v, NOW()
      FROM persona x
    ON CONFLICT (enrollment_id) DO UPDATE SET
      branch_code = EXCLUDED.branch_code, branch_name = EXCLUDED.branch_name, ownership_group = EXCLUDED.ownership_group,
      student_name = EXCLUDED.student_name, course_name = EXCLUDED.course_name, counselor_name = EXCLUDED.counselor_name,
      faculty_name = EXCLUDED.faculty_name, admission_date = EXCLUDED.admission_date, score = EXCLUDED.score, persona = EXCLUDED.persona,
      fb_pts = EXCLUDED.fb_pts, fee_pts = EXCLUDED.fee_pts, att_pts = EXCLUDED.att_pts, sup_pts = EXCLUDED.sup_pts,
      last_rating = EXCLUDED.last_rating, last_fb_quote = EXCLUDED.last_fb_quote, last_fb_by = EXCLUDED.last_fb_by,
      last_fb_desk = EXCLUDED.last_fb_desk, last_fb_at = EXCLUDED.last_fb_at, days_uncontacted = EXCLUDED.days_uncontacted,
      negative_flag = EXCLUDED.negative_flag, net_fee_rs = EXCLUDED.net_fee_rs, paid_rs = EXCLUDED.paid_rs, balance_rs = EXCLUDED.balance_rs,
      paid_pct = EXCLUDED.paid_pct, overdue_days = EXCLUDED.overdue_days, next_due_date = EXCLUDED.next_due_date,
      next_ptp_date = EXCLUDED.next_ptp_date, ptp_total = EXCLUDED.ptp_total, broken_ptp = EXCLUDED.broken_ptp,
      trainer_assigned = EXCLUDED.trainer_assigned, attendance_pct = EXCLUDED.attendance_pct, absent_flag = EXCLUDED.absent_flag,
      open_issues = EXCLUDED.open_issues, audit_flag = EXCLUDED.audit_flag, cert_hold = EXCLUDED.cert_hold,
      reasons = EXCLUDED.reasons, computed_at = EXCLUDED.computed_at
    RETURNING 1
  )
  SELECT COUNT(*) INTO n FROM up;
  -- Students that left the active cohort (cancelled / archived) drop out of the rollup.
  DELETE FROM samyak_v12148_student_pulse t
   WHERE NOT EXISTS (SELECT 1 FROM v_samyak_active_cohort_v12140 c JOIN admissions a ON a.enrollment_id = c.enrollment_id
                      WHERE c.enrollment_id = t.enrollment_id AND COALESCE(a.status, 'ACTIVE') <> 'CANCELLED');
  RETURN n;
END $fn$;

-- ------------------------------------- C. Brand-Owned Recurring Expenses ----
-- Baseline (expected ₹ + due day) per hub × canonical category. Seeded ONLY from
-- amounts already entered in samyak_v12128_recurring_expenses — no invented amounts.
CREATE TABLE IF NOT EXISTS samyak_v12148_hub_expense_baseline (
  branch        TEXT NOT NULL,
  category      TEXT NOT NULL CHECK (category IN ('RENT', 'ELECTRICITY', 'INTERNET', 'SOFTWARE', 'HOUSEKEEPING', 'SECURITY', 'MAINTENANCE')),
  expected_rs   NUMERIC(12,2) NOT NULL CHECK (expected_rs >= 0),
  due_day       SMALLINT NOT NULL DEFAULT 5 CHECK (due_day BETWEEN 1 AND 28),
  updated_by    TEXT NOT NULL DEFAULT '',
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (branch, category)
);
CREATE INDEX IF NOT EXISTS idx_v12148_rexp_month_branch ON samyak_v12128_recurring_expenses (month_ym, branch);

INSERT INTO samyak_v12148_hub_expense_baseline (branch, category, expected_rs, due_day, updated_by)
SELECT DISTINCT ON (r.branch, cat) r.branch, cat, r.agreed_amount_rs,
       LEAST(28, GREATEST(1, COALESCE(NULLIF(substring(r.due_date FROM '^\d{4}-\d{2}-(\d{2})'), '')::int, 5))), 'SEED_V12148_FROM_V12128'
  FROM samyak_v12128_recurring_expenses r
  JOIN samyak_brand_owned_hubs_v12140 h ON lower(h.branch_name) = lower(r.branch) AND h.is_active
  CROSS JOIN LATERAL (SELECT CASE
      WHEN r.category ~* 'rent' THEN 'RENT'
      WHEN r.category ~* 'electric' THEN 'ELECTRICITY'
      WHEN r.category ~* '(internet|broadband|wifi)' THEN 'INTERNET'
      WHEN r.category ~* '(software|subscription|saas)' THEN 'SOFTWARE'
      WHEN r.category ~* 'housekeep' THEN 'HOUSEKEEPING'
      WHEN r.category ~* '(security|guard)' THEN 'SECURITY'
      WHEN r.category ~* '(maint|repair)' THEN 'MAINTENANCE'
      ELSE NULL END AS cat) c
 WHERE c.cat IS NOT NULL AND r.agreed_amount_rs > 0
 ORDER BY r.branch, cat, r.month_ym DESC
ON CONFLICT (branch, category) DO NOTHING;

-- ------------------------------------ D. Certificate Application Intake ----
CREATE TABLE IF NOT EXISTS samyak_v12148_cert_intake (
  intake_id          TEXT PRIMARY KEY,
  enrollment_id      TEXT NOT NULL,
  student_name       TEXT NOT NULL CHECK (length(btrim(student_name)) >= 2),
  course             TEXT NOT NULL CHECK (length(btrim(course)) >= 2),
  branch             TEXT NOT NULL,
  is_brand_owned     BOOLEAN NOT NULL DEFAULT FALSE,
  faculty            TEXT NOT NULL DEFAULT '',
  start_date         DATE,
  end_date           DATE,
  student_email      TEXT NOT NULL DEFAULT '',
  experience_rating  SMALLINT CHECK (experience_rating BETWEEN 1 AND 5),
  status             TEXT NOT NULL DEFAULT 'APPLIED'
                     CHECK (status IN ('APPLIED', 'BRANCH_VERIFICATION', 'ON_HOLD', 'REJECTED', 'APPROVED', 'ISSUED', 'DELIVERED')),
  hold_reason        TEXT NOT NULL DEFAULT '',
  balance_due_rs     NUMERIC(12,2) NOT NULL DEFAULT 0,
  cert_uid           TEXT NOT NULL,
  proof_url          TEXT NOT NULL DEFAULT '',
  remarks            TEXT NOT NULL DEFAULT '',
  submitted_by       TEXT NOT NULL,
  history            JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT cert_intake_dates CHECK (end_date IS NULL OR start_date IS NULL OR end_date >= start_date),
  CONSTRAINT cert_intake_hold_reason CHECK (status NOT IN ('ON_HOLD', 'REJECTED') OR length(btrim(hold_reason)) >= 3)
);
-- One open application per student + course (closed = REJECTED / DELIVERED).
CREATE UNIQUE INDEX IF NOT EXISTS uq_v12148_cert_intake_open
  ON samyak_v12148_cert_intake (upper(btrim(enrollment_id)), lower(btrim(course)))
  WHERE status NOT IN ('REJECTED', 'DELIVERED');
CREATE UNIQUE INDEX IF NOT EXISTS uq_v12148_cert_intake_uid ON samyak_v12148_cert_intake (cert_uid);
CREATE INDEX IF NOT EXISTS idx_v12148_cert_intake_branch ON samyak_v12148_cert_intake (branch, status, created_at DESC);

-- Lifecycle guard: legal transitions only; ISSUED / DELIVERED never move back.
CREATE OR REPLACE FUNCTION samyak_v12148_cert_intake_guard() RETURNS trigger LANGUAGE plpgsql AS $g$
BEGIN
  IF TG_OP = 'UPDATE' AND NEW.status IS DISTINCT FROM OLD.status THEN
    IF NOT (
      (OLD.status = 'APPLIED'             AND NEW.status IN ('BRANCH_VERIFICATION', 'ON_HOLD', 'REJECTED')) OR
      (OLD.status = 'BRANCH_VERIFICATION' AND NEW.status IN ('APPROVED', 'ON_HOLD', 'REJECTED')) OR
      (OLD.status = 'ON_HOLD'             AND NEW.status IN ('BRANCH_VERIFICATION', 'REJECTED')) OR
      (OLD.status = 'APPROVED'            AND NEW.status IN ('ISSUED', 'ON_HOLD')) OR
      (OLD.status = 'ISSUED'              AND NEW.status = 'DELIVERED')
    ) THEN
      RAISE EXCEPTION 'v12148 certificate intake: % -> % is not allowed', OLD.status, NEW.status USING ERRCODE = '42501';
    END IF;
  END IF;
  IF TG_OP = 'UPDATE' AND (NEW.enrollment_id IS DISTINCT FROM OLD.enrollment_id OR NEW.cert_uid IS DISTINCT FROM OLD.cert_uid
                           OR NEW.submitted_by IS DISTINCT FROM OLD.submitted_by OR NEW.created_at IS DISTINCT FROM OLD.created_at) THEN
    RAISE EXCEPTION 'v12148 certificate intake: identity columns are immutable' USING ERRCODE = '42501';
  END IF;
  NEW.updated_at := NOW();
  RETURN NEW;
END $g$;
DROP TRIGGER IF EXISTS trg_v12148_cert_intake_guard ON samyak_v12148_cert_intake;
CREATE TRIGGER trg_v12148_cert_intake_guard BEFORE UPDATE ON samyak_v12148_cert_intake
  FOR EACH ROW EXECUTE FUNCTION samyak_v12148_cert_intake_guard();

-- ------------------------------------- E. Legacy Google Form cutover log ----
CREATE TABLE IF NOT EXISTS samyak_v12148_legacy_form_cutover (
  form_no          SMALLINT PRIMARY KEY,
  form_key         TEXT NOT NULL UNIQUE,
  legacy_name      TEXT NOT NULL,
  portal_form_id   TEXT NOT NULL,
  portal_route     TEXT NOT NULL,
  pg_table         TEXT NOT NULL,
  status           TEXT NOT NULL DEFAULT 'PORTAL_NATIVE' CHECK (status IN ('PORTAL_NATIVE', 'LEGACY_CLOSED')),
  closed_by        TEXT NOT NULL DEFAULT '',
  closed_at        TIMESTAMPTZ,
  note             TEXT NOT NULL DEFAULT '',
  CONSTRAINT cutover_closed_by CHECK (status <> 'LEGACY_CLOSED' OR (closed_at IS NOT NULL AND length(closed_by) > 3))
);
INSERT INTO samyak_v12148_legacy_form_cutover (form_no, form_key, legacy_name, portal_form_id, portal_route, pg_table, note) VALUES
  (4,  'EXPENSES',           'Expenses Form',                    'CENTER_EXPENSE',            '/api/v735/forms/submit',            'samyak_submitted_forms_v751', 'Existing portal form (v7.35)'),
  (5,  'GST_RECEIPTS',       'GST Receipts Form',                'GST_RECEIPT_REQUEST',       '/api/v12148/forms/GST_RECEIPT_REQUEST', 'samyak_submitted_forms_v751', 'New in v12.1.48'),
  (6,  'BRANCH_TRANSFER',    'Student Branch Transfer Form',     'BRANCH_BATCH_TRANSFER',     '/api/v735/forms/submit',            'samyak_submitted_forms_v751', 'Existing portal form (v7.35)'),
  (7,  'CATALYSTS_INCENTIVE','Catalysts Incentive Form',         'CATALYSTS_INCENTIVE',       '/api/v12148/forms/CATALYSTS_INCENTIVE', 'samyak_v12132_catalysts_incentive', 'Same table as v12.1.32 route'),
  (8,  'EXTERNAL_FACULTY',   'External Faculty Payment Form',    'EXTERNAL_FACULTY_PAYMENT',  '/api/v12148/forms/EXTERNAL_FACULTY_PAYMENT', 'samyak_submitted_forms_v751', 'New in v12.1.48'),
  (9,  'CORRECTION',         'Correction Reporting Form',        'DATA_FEE_CORRECTION',       '/api/v735/forms/submit',            'samyak_submitted_forms_v751', 'Existing portal form (v7.35)'),
  (10, 'CERTIFICATE',        'Samyak Certificate Form',          'CERTIFICATE_APPLICATION',   '/api/v12148/certificates/intake',   'samyak_v12148_cert_intake', 'New in v12.1.48 — last legacy Google Form')
ON CONFLICT (form_no) DO NOTHING;

-- ------------------------------------------------- F. initial pulse fill ----
SELECT samyak_v12148_refresh_student_pulse() AS v12148_pulse_rows_scored;
