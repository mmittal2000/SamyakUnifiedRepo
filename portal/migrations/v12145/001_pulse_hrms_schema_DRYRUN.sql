-- ============================================================================
-- v12.1.45 Samyak Pulse HRMS & Staff Attendance Cockpit — centralized PG schema (Gate 162)
-- DRY RUN: BEGIN … ROLLBACK. Change the final ROLLBACK to COMMIT only after CMD replies COMMIT.
--
-- Employees are keyed by canonical SMYK codes (seeded from mumbai_hr_staff_v660).
-- Guards enforced IN THE DATABASE (not only in the API):
--   • punches: server_ts is always now() (client clocks are never trusted); ESS punches take
--     effective_ts = server_ts; IN/OUT parity per sequence; one accepted row per sequence slot;
--     rows are never deleted or rewritten (only ACCEPTED → VOIDED with a reason);
--   • month-end lock blocks accepted punches, voids, regularization and leave decisions in a
--     locked month; unlock needs an appended audit entry with a reason (append-only log);
--   • regularization audit trail is append-only and the original snapshot is immutable;
--   • salary revisions are insert-only; PUBLISHED salary slips are immutable.
-- Salary tables hold pay data: the API serves them only to CMD / Rakesh / authorised Payroll,
-- and refuses Monika & Priyanka with HTTP 403 (samyak_v12145_pulse_hrms_engine.js).
-- ============================================================================
BEGIN;
SET LOCAL lock_timeout = '10s';
SET LOCAL statement_timeout = '180s';
SELECT pg_advisory_xact_lock(1214501);

-- ---------------------------------------------------------------------------
-- 1. Shifts (overnight aware, configurable rules)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS pulse_shifts (
  shift_id              TEXT PRIMARY KEY CHECK (shift_id ~ '^[A-Z0-9][A-Z0-9_-]{1,39}$'),
  name                  TEXT NOT NULL CHECK (length(btrim(name)) >= 2),
  start_time            TIME NOT NULL,
  end_time              TIME NOT NULL,
  is_overnight          BOOLEAN GENERATED ALWAYS AS (end_time <= start_time) STORED,
  working_minutes       INTEGER NOT NULL CHECK (working_minutes BETWEEN 30 AND 1440),
  break_minutes         INTEGER NOT NULL DEFAULT 0 CHECK (break_minutes BETWEEN 0 AND 240),
  late_grace_min        INTEGER NOT NULL DEFAULT 10 CHECK (late_grace_min BETWEEN 0 AND 180),
  early_grace_min       INTEGER NOT NULL DEFAULT 10 CHECK (early_grace_min BETWEEN 0 AND 180),
  half_day_min_minutes  INTEGER NOT NULL DEFAULT 240 CHECK (half_day_min_minutes >= 0),
  short_hours_min_minutes INTEGER NOT NULL DEFAULT 0 CHECK (short_hours_min_minutes >= 0),
  ot_after_minutes      INTEGER NOT NULL DEFAULT 60 CHECK (ot_after_minutes >= 0),
  weekly_off            TEXT[] NOT NULL DEFAULT ARRAY['SUN']::TEXT[]
                        CHECK (weekly_off <@ ARRAY['MON','TUE','WED','THU','FRI','SAT','SUN']::TEXT[]),
  active                BOOLEAN NOT NULL DEFAULT TRUE,
  created_by            TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- 2. Employees + ESS credentials (DOB is only ever stored as a salted hash)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS pulse_employees (
  employee_code         TEXT PRIMARY KEY CHECK (employee_code ~ '^SMYK[0-9]{3,}$'),
  full_name             TEXT NOT NULL CHECK (length(btrim(full_name)) >= 2),
  email                 TEXT CHECK (email IS NULL OR email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  mobile_masked         TEXT,
  role                  TEXT,
  department            TEXT,
  branch                TEXT NOT NULL DEFAULT '',
  allowed_branches      TEXT[] NOT NULL DEFAULT '{}',
  shift_id              TEXT REFERENCES pulse_shifts(shift_id),
  status                TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE', 'RESIGNED', 'HOLD')),
  separation_date       DATE,
  dob_hash              TEXT CHECK (dob_hash IS NULL OR dob_hash ~ '^scrypt\$'),
  password_hash         TEXT CHECK (password_hash IS NULL OR password_hash ~ '^scrypt\$'),
  must_change_password  BOOLEAN NOT NULL DEFAULT TRUE,
  registered_at         TIMESTAMPTZ,
  password_changed_at   TIMESTAMPTZ,
  failed_attempts       INTEGER NOT NULL DEFAULT 0 CHECK (failed_attempts >= 0),
  locked_until          TIMESTAMPTZ,
  reset_code_hash       TEXT CHECK (reset_code_hash IS NULL OR reset_code_hash ~ '^scrypt\$'),
  reset_code_expires_at TIMESTAMPTZ,
  source                TEXT NOT NULL DEFAULT 'MANUAL',
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT pulse_emp_registered_has_password CHECK (registered_at IS NULL OR password_hash IS NOT NULL),
  CONSTRAINT pulse_emp_separation_status CHECK (separation_date IS NULL OR status IN ('RESIGNED', 'INACTIVE'))
);
CREATE INDEX IF NOT EXISTS idx_pulse_emp_branch ON pulse_employees (branch);
CREATE INDEX IF NOT EXISTS idx_pulse_emp_email ON pulse_employees (lower(email));
CREATE INDEX IF NOT EXISTS idx_pulse_emp_status ON pulse_employees (status);

CREATE TABLE IF NOT EXISTS pulse_ess_sessions (
  token_hash            TEXT PRIMARY KEY CHECK (length(token_hash) = 64),
  employee_code         TEXT NOT NULL REFERENCES pulse_employees(employee_code) ON DELETE CASCADE,
  scope                 TEXT NOT NULL DEFAULT 'FULL' CHECK (scope IN ('FULL', 'CHANGE_PASSWORD_ONLY')),
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at            TIMESTAMPTZ NOT NULL,
  last_seen_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  revoked_at            TIMESTAMPTZ,
  user_agent            TEXT,
  CHECK (expires_at > created_at)
);
CREATE INDEX IF NOT EXISTS idx_pulse_sess_emp ON pulse_ess_sessions (employee_code) WHERE revoked_at IS NULL;

CREATE TABLE IF NOT EXISTS pulse_auth_events (
  event_id              BIGSERIAL PRIMARY KEY,
  employee_code         TEXT,
  event                 TEXT NOT NULL,
  ok                    BOOLEAN NOT NULL,
  detail                TEXT,
  ip_hash               TEXT,
  at                    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_pulse_auth_emp_at ON pulse_auth_events (employee_code, at DESC);

-- ---------------------------------------------------------------------------
-- 3. Shift assignments (effective-date history)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS pulse_shift_assignments (
  assignment_id         BIGSERIAL PRIMARY KEY,
  employee_code         TEXT NOT NULL REFERENCES pulse_employees(employee_code) ON DELETE CASCADE,
  shift_id              TEXT NOT NULL REFERENCES pulse_shifts(shift_id),
  effective_from        DATE NOT NULL,
  effective_to          DATE,
  created_by            TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (effective_to IS NULL OR effective_to >= effective_from),
  UNIQUE (employee_code, effective_from)
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_pulse_shift_assign_open ON pulse_shift_assignments (employee_code) WHERE effective_to IS NULL;

-- ---------------------------------------------------------------------------
-- 4. Geofences (multi-geofence per branch) + exception / spoof log
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS pulse_geofences (
  geofence_id           BIGSERIAL PRIMARY KEY,
  branch                TEXT NOT NULL CHECK (length(btrim(branch)) >= 2),
  label                 TEXT NOT NULL DEFAULT 'MAIN',
  lat                   NUMERIC(9, 6) NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lng                   NUMERIC(9, 6) NOT NULL CHECK (lng BETWEEN -180 AND 180),
  radius_m              INTEGER NOT NULL DEFAULT 100 CHECK (radius_m BETWEEN 20 AND 2000),
  address               TEXT,
  active                BOOLEAN NOT NULL DEFAULT TRUE,
  created_by            TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (branch, label)
);
CREATE INDEX IF NOT EXISTS idx_pulse_geo_branch_active ON pulse_geofences (branch) WHERE active;

-- ---------------------------------------------------------------------------
-- 5. Month-end locks (append-only unlock audit)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS pulse_month_locks (
  year_month            TEXT PRIMARY KEY CHECK (year_month ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  is_locked             BOOLEAN NOT NULL DEFAULT TRUE,
  locked_by             TEXT NOT NULL,
  locked_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  unlock_audit_log      JSONB NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(unlock_audit_log) = 'array')
);

CREATE OR REPLACE FUNCTION pulse_month_is_locked(p_date DATE) RETURNS BOOLEAN
LANGUAGE sql STABLE AS $$
  SELECT COALESCE((SELECT is_locked FROM pulse_month_locks WHERE year_month = to_char(p_date, 'YYYY-MM')), FALSE)
$$;

CREATE OR REPLACE FUNCTION pulse_jsonb_is_prefix(p_old JSONB, p_new JSONB) RETURNS BOOLEAN
LANGUAGE sql IMMUTABLE AS $$
  SELECT jsonb_array_length(COALESCE(p_new, '[]'::jsonb)) >= jsonb_array_length(COALESCE(p_old, '[]'::jsonb))
     AND COALESCE((SELECT jsonb_agg(e ORDER BY i) FROM jsonb_array_elements(COALESCE(p_new, '[]'::jsonb)) WITH ORDINALITY t(e, i)
                    WHERE i <= jsonb_array_length(COALESCE(p_old, '[]'::jsonb))), '[]'::jsonb) = COALESCE(p_old, '[]'::jsonb)
$$;

CREATE OR REPLACE FUNCTION pulse_month_lock_guard() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE v_last JSONB;
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION 'PULSE_MONTH_LOCK_NO_DELETE: month lock rows are permanent (unlock instead)';
  END IF;
  IF NOT pulse_jsonb_is_prefix(OLD.unlock_audit_log, NEW.unlock_audit_log) THEN
    RAISE EXCEPTION 'PULSE_MONTH_LOCK_AUDIT_APPEND_ONLY';
  END IF;
  IF NEW.year_month <> OLD.year_month THEN
    RAISE EXCEPTION 'PULSE_MONTH_LOCK_KEY_IMMUTABLE';
  END IF;
  IF OLD.is_locked AND NOT NEW.is_locked THEN
    IF jsonb_array_length(NEW.unlock_audit_log) <= jsonb_array_length(OLD.unlock_audit_log) THEN
      RAISE EXCEPTION 'PULSE_MONTH_UNLOCK_NEEDS_AUDIT: append an UNLOCK entry with a reason';
    END IF;
    v_last := NEW.unlock_audit_log -> (jsonb_array_length(NEW.unlock_audit_log) - 1);
    IF COALESCE(v_last->>'action', '') <> 'UNLOCK' OR length(btrim(COALESCE(v_last->>'reason', ''))) < 5 OR COALESCE(v_last->>'by', '') = '' THEN
      RAISE EXCEPTION 'PULSE_MONTH_UNLOCK_NEEDS_REASON: last audit entry must be {action:UNLOCK, by, reason(>=5 chars)}';
    END IF;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_pulse_month_lock_guard ON pulse_month_locks;
CREATE TRIGGER trg_pulse_month_lock_guard BEFORE UPDATE OR DELETE ON pulse_month_locks
  FOR EACH ROW EXECUTE FUNCTION pulse_month_lock_guard();

-- ---------------------------------------------------------------------------
-- 6. Attendance punches (server timestamp only; sequence + duplicate guard; non-destructive)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS pulse_attendance_punches (
  punch_id              BIGSERIAL PRIMARY KEY,
  employee_code         TEXT NOT NULL REFERENCES pulse_employees(employee_code),
  work_date             DATE NOT NULL,
  punch_type            TEXT NOT NULL CHECK (punch_type IN ('IN', 'OUT')),
  seq_no                INTEGER CHECK (seq_no IS NULL OR seq_no BETWEEN 1 AND 40),
  status                TEXT NOT NULL CHECK (status IN ('ACCEPTED', 'REJECTED', 'VOIDED')),
  source                TEXT NOT NULL DEFAULT 'ESS' CHECK (source IN ('ESS', 'HR_MANUAL', 'REGULARIZATION')),
  server_ts             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  effective_ts          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  client_ts             TIMESTAMPTZ,
  selfie_ref            TEXT,
  selfie_bytes          INTEGER CHECK (selfie_bytes IS NULL OR selfie_bytes >= 0),
  lat                   NUMERIC(9, 6) CHECK (lat IS NULL OR lat BETWEEN -90 AND 90),
  lng                   NUMERIC(9, 6) CHECK (lng IS NULL OR lng BETWEEN -180 AND 180),
  accuracy_m            NUMERIC(8, 1),
  geofence_id           BIGINT REFERENCES pulse_geofences(geofence_id),
  distance_m            NUMERIC(10, 1),
  geofence_ok           BOOLEAN NOT NULL DEFAULT FALSE,
  exception_reason      TEXT,
  device_info           JSONB,
  created_by            TEXT,
  regularization_id     TEXT,
  void_reason           TEXT,
  voided_by             TEXT,
  voided_at             TIMESTAMPTZ,
  CONSTRAINT pulse_punch_seq_required CHECK (status = 'REJECTED' OR seq_no IS NOT NULL),
  CONSTRAINT pulse_punch_parity CHECK (seq_no IS NULL OR (punch_type = 'IN') = (seq_no % 2 = 1)),
  CONSTRAINT pulse_punch_ess_evidence CHECK (status <> 'ACCEPTED' OR source <> 'ESS' OR (geofence_ok AND selfie_ref IS NOT NULL AND lat IS NOT NULL AND lng IS NOT NULL)),
  CONSTRAINT pulse_punch_rejected_reason CHECK (status <> 'REJECTED' OR COALESCE(exception_reason, '') <> ''),
  CONSTRAINT pulse_punch_void_stamp CHECK (status <> 'VOIDED' OR (void_reason IS NOT NULL AND voided_at IS NOT NULL)),
  CONSTRAINT pulse_punch_manual_reason CHECK (source = 'ESS' OR COALESCE(created_by, '') <> '')
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_pulse_punch_seq_live ON pulse_attendance_punches (employee_code, work_date, seq_no) WHERE status = 'ACCEPTED';
CREATE INDEX IF NOT EXISTS idx_pulse_punch_emp_date ON pulse_attendance_punches (employee_code, work_date);
CREATE INDEX IF NOT EXISTS idx_pulse_punch_date ON pulse_attendance_punches (work_date) WHERE status = 'ACCEPTED';

CREATE OR REPLACE FUNCTION pulse_punch_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION 'PULSE_PUNCH_NO_DELETE: punches are never deleted (void with a reason)';
  END IF;
  IF TG_OP = 'INSERT' THEN
    NEW.server_ts := NOW();                       -- never trust the client clock
    IF NEW.source = 'ESS' THEN NEW.effective_ts := NEW.server_ts; END IF;
    IF NEW.effective_ts IS NULL THEN NEW.effective_ts := NEW.server_ts; END IF;
    IF NEW.status = 'ACCEPTED' AND pulse_month_is_locked(NEW.work_date) THEN
      RAISE EXCEPTION 'PULSE_MONTH_LOCKED: % is locked', to_char(NEW.work_date, 'YYYY-MM');
    END IF;
    RETURN NEW;
  END IF;
  -- UPDATE: only ACCEPTED -> VOIDED (with reason), every evidence column untouched
  IF OLD.status = 'ACCEPTED' AND NEW.status = 'VOIDED'
     AND NEW.employee_code = OLD.employee_code AND NEW.work_date = OLD.work_date AND NEW.punch_type = OLD.punch_type
     AND NEW.seq_no IS NOT DISTINCT FROM OLD.seq_no AND NEW.server_ts = OLD.server_ts AND NEW.effective_ts = OLD.effective_ts
     AND NEW.selfie_ref IS NOT DISTINCT FROM OLD.selfie_ref AND NEW.lat IS NOT DISTINCT FROM OLD.lat AND NEW.lng IS NOT DISTINCT FROM OLD.lng
     AND NEW.source = OLD.source THEN
    IF pulse_month_is_locked(OLD.work_date) THEN
      RAISE EXCEPTION 'PULSE_MONTH_LOCKED: % is locked', to_char(OLD.work_date, 'YYYY-MM');
    END IF;
    NEW.voided_at := COALESCE(NEW.voided_at, NOW());
    RETURN NEW;
  END IF;
  RAISE EXCEPTION 'PULSE_PUNCH_IMMUTABLE: only ACCEPTED -> VOIDED is allowed';
END $$;
DROP TRIGGER IF EXISTS trg_pulse_punch_guard ON pulse_attendance_punches;
CREATE TRIGGER trg_pulse_punch_guard BEFORE INSERT OR UPDATE OR DELETE ON pulse_attendance_punches
  FOR EACH ROW EXECUTE FUNCTION pulse_punch_guard();

CREATE TABLE IF NOT EXISTS pulse_geofence_exceptions (
  exception_id          BIGSERIAL PRIMARY KEY,
  employee_code         TEXT NOT NULL REFERENCES pulse_employees(employee_code),
  punch_id              BIGINT REFERENCES pulse_attendance_punches(punch_id),
  attempted_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  punch_type            TEXT CHECK (punch_type IN ('IN', 'OUT')),
  reason                TEXT NOT NULL CHECK (reason IN ('OUTSIDE_GEOFENCE', 'LOW_ACCURACY', 'NO_GPS', 'NO_SELFIE', 'SELFIE_TOO_SMALL',
                                                         'MOCK_LOCATION', 'NO_GEOFENCE_CONFIGURED', 'IMPOSSIBLE_TRAVEL',
                                                         'SEQUENCE', 'MONTH_LOCKED', 'INACTIVE_EMPLOYEE')),
  lat                   NUMERIC(9, 6),
  lng                   NUMERIC(9, 6),
  accuracy_m            NUMERIC(8, 1),
  nearest_geofence_id   BIGINT REFERENCES pulse_geofences(geofence_id),
  distance_m            NUMERIC(10, 1),
  details               JSONB NOT NULL DEFAULT '{}'::jsonb,
  reviewed_by           TEXT,
  reviewed_at           TIMESTAMPTZ,
  review_note           TEXT
);
CREATE INDEX IF NOT EXISTS idx_pulse_geoexc_at ON pulse_geofence_exceptions (attempted_at DESC);
CREATE INDEX IF NOT EXISTS idx_pulse_geoexc_emp ON pulse_geofence_exceptions (employee_code, attempted_at DESC);

-- Fallback store for selfie / attachment bytes when the GCS vault bucket is unreachable (capped).
CREATE TABLE IF NOT EXISTS pulse_evidence_blobs (
  evidence_ref          TEXT PRIMARY KEY,
  employee_code         TEXT NOT NULL REFERENCES pulse_employees(employee_code),
  mime                  TEXT NOT NULL CHECK (mime IN ('image/jpeg', 'image/png', 'application/pdf')),
  bytes                 BYTEA NOT NULL CHECK (octet_length(bytes) BETWEEN 8192 AND 3145728),
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- 7. Holidays, leaves, leave balances
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS pulse_holidays (
  holiday_id            BIGSERIAL PRIMARY KEY,
  holiday_date          DATE NOT NULL,
  branch                TEXT NOT NULL DEFAULT '',          -- '' = all branches
  name                  TEXT NOT NULL CHECK (length(btrim(name)) >= 2),
  created_by            TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (holiday_date, branch)
);

CREATE TABLE IF NOT EXISTS pulse_leave_balances (
  employee_code         TEXT NOT NULL REFERENCES pulse_employees(employee_code) ON DELETE CASCADE,
  leave_year            INTEGER NOT NULL CHECK (leave_year BETWEEN 2024 AND 2100),
  leave_type            TEXT NOT NULL CHECK (leave_type IN ('CL', 'SL', 'EL', 'CO')),
  entitled_days         NUMERIC(5, 1) NOT NULL DEFAULT 0 CHECK (entitled_days >= 0),
  used_days             NUMERIC(5, 1) NOT NULL DEFAULT 0 CHECK (used_days >= 0),
  updated_by            TEXT,
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (employee_code, leave_year, leave_type),
  CONSTRAINT pulse_leave_bal_not_overdrawn CHECK (used_days <= entitled_days)
);

CREATE TABLE IF NOT EXISTS pulse_leaves (
  leave_id              TEXT PRIMARY KEY,
  employee_code         TEXT NOT NULL REFERENCES pulse_employees(employee_code),
  leave_type            TEXT NOT NULL CHECK (leave_type IN ('CL', 'SL', 'EL', 'CO', 'LWP')),
  from_date             DATE NOT NULL,
  to_date               DATE NOT NULL,
  half_day              BOOLEAN NOT NULL DEFAULT FALSE,
  days                  NUMERIC(4, 1) NOT NULL CHECK (days > 0),
  reason                TEXT NOT NULL CHECK (length(btrim(reason)) >= 3),
  attachment_refs       JSONB NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(attachment_refs) = 'array'),
  status                TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED')),
  decided_by            TEXT,
  decided_at            TIMESTAMPTZ,
  decision_note         TEXT,
  task_id               TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (to_date >= from_date),
  CHECK (NOT half_day OR from_date = to_date),
  CHECK (status = 'PENDING' OR decided_at IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS idx_pulse_leaves_emp ON pulse_leaves (employee_code, from_date DESC);
CREATE INDEX IF NOT EXISTS idx_pulse_leaves_pending ON pulse_leaves (created_at) WHERE status = 'PENDING';

CREATE OR REPLACE FUNCTION pulse_leave_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN RAISE EXCEPTION 'PULSE_LEAVE_NO_DELETE'; END IF;
  IF NEW.employee_code <> OLD.employee_code OR NEW.from_date <> OLD.from_date OR NEW.to_date <> OLD.to_date OR NEW.days <> OLD.days THEN
    RAISE EXCEPTION 'PULSE_LEAVE_KEY_IMMUTABLE';
  END IF;
  IF OLD.status <> 'PENDING' AND NOT (OLD.status = 'APPROVED' AND NEW.status = 'CANCELLED') AND NEW.status <> OLD.status THEN
    RAISE EXCEPTION 'PULSE_LEAVE_DECIDED: % leave cannot change to %', OLD.status, NEW.status;
  END IF;
  IF NEW.status <> OLD.status AND NEW.status IN ('APPROVED', 'CANCELLED') AND (pulse_month_is_locked(NEW.from_date) OR pulse_month_is_locked(NEW.to_date)) THEN
    RAISE EXCEPTION 'PULSE_MONTH_LOCKED: leave falls in a locked month';
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_pulse_leave_guard ON pulse_leaves;
CREATE TRIGGER trg_pulse_leave_guard BEFORE UPDATE OR DELETE ON pulse_leaves FOR EACH ROW EXECUTE FUNCTION pulse_leave_guard();

-- ---------------------------------------------------------------------------
-- 8. Regularizations (original vs requested, append-only audit, month lock)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS pulse_regularizations (
  regularization_id     TEXT PRIMARY KEY,
  employee_code         TEXT NOT NULL REFERENCES pulse_employees(employee_code),
  work_date             DATE NOT NULL,
  original_json         JSONB NOT NULL,
  requested_in          TIME,
  requested_out         TIME,
  reason                TEXT NOT NULL CHECK (length(btrim(reason)) >= 5),
  status                TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED')),
  decided_by            TEXT,
  decided_at            TIMESTAMPTZ,
  decision_note         TEXT,
  audit_log             JSONB NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(audit_log) = 'array'),
  task_id               TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (requested_in IS NOT NULL OR requested_out IS NOT NULL),
  CHECK (status = 'PENDING' OR decided_at IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS idx_pulse_reg_emp ON pulse_regularizations (employee_code, work_date DESC);
CREATE INDEX IF NOT EXISTS idx_pulse_reg_pending ON pulse_regularizations (created_at) WHERE status = 'PENDING';
CREATE UNIQUE INDEX IF NOT EXISTS uq_pulse_reg_one_pending ON pulse_regularizations (employee_code, work_date) WHERE status = 'PENDING';

CREATE OR REPLACE FUNCTION pulse_regularization_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN RAISE EXCEPTION 'PULSE_REG_NO_DELETE: regularizations are never deleted'; END IF;
  IF TG_OP = 'INSERT' THEN
    IF pulse_month_is_locked(NEW.work_date) THEN
      RAISE EXCEPTION 'PULSE_MONTH_LOCKED: % is locked', to_char(NEW.work_date, 'YYYY-MM');
    END IF;
    RETURN NEW;
  END IF;
  IF NEW.original_json <> OLD.original_json OR NEW.employee_code <> OLD.employee_code OR NEW.work_date <> OLD.work_date
     OR NEW.requested_in IS DISTINCT FROM OLD.requested_in OR NEW.requested_out IS DISTINCT FROM OLD.requested_out OR NEW.reason <> OLD.reason THEN
    RAISE EXCEPTION 'PULSE_REG_REQUEST_IMMUTABLE: original snapshot and requested fields never change';
  END IF;
  IF NOT pulse_jsonb_is_prefix(OLD.audit_log, NEW.audit_log) THEN
    RAISE EXCEPTION 'PULSE_REG_AUDIT_APPEND_ONLY';
  END IF;
  IF OLD.status <> 'PENDING' AND NEW.status <> OLD.status THEN
    RAISE EXCEPTION 'PULSE_REG_DECIDED: % regularization is final', OLD.status;
  END IF;
  IF NEW.status <> OLD.status AND pulse_month_is_locked(NEW.work_date) THEN
    RAISE EXCEPTION 'PULSE_MONTH_LOCKED: % is locked', to_char(NEW.work_date, 'YYYY-MM');
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_pulse_regularization_guard ON pulse_regularizations;
CREATE TRIGGER trg_pulse_regularization_guard BEFORE INSERT OR UPDATE OR DELETE ON pulse_regularizations
  FOR EACH ROW EXECUTE FUNCTION pulse_regularization_guard();

-- ---------------------------------------------------------------------------
-- 9. Salary master, revisions (insert-only), slips (DRAFT -> PUBLISHED, published immutable)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS pulse_salary_master (
  employee_code         TEXT PRIMARY KEY REFERENCES pulse_employees(employee_code) ON DELETE CASCADE,
  base_salary_rs        NUMERIC(12, 2) NOT NULL CHECK (base_salary_rs >= 0),
  petrol_allowance_rs   NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (petrol_allowance_rs >= 0),
  pf_esi_ded_rs         NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (pf_esi_ded_rs >= 0),
  mediclaim_active      BOOLEAN NOT NULL DEFAULT FALSE,
  pay_mode              TEXT NOT NULL DEFAULT 'BANK' CHECK (pay_mode IN ('BANK', 'UPI', 'CASH')),
  bank_account_masked   TEXT,
  effective_from        DATE NOT NULL,
  source                TEXT NOT NULL DEFAULT 'MANUAL',
  updated_by            TEXT,
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pulse_salary_revisions (
  revision_id           BIGSERIAL PRIMARY KEY,
  employee_code         TEXT NOT NULL REFERENCES pulse_employees(employee_code),
  old_base_salary_rs    NUMERIC(12, 2),
  new_base_salary_rs    NUMERIC(12, 2) NOT NULL CHECK (new_base_salary_rs >= 0),
  old_json              JSONB,
  new_json              JSONB NOT NULL,
  effective_from        DATE NOT NULL,
  reason                TEXT NOT NULL CHECK (length(btrim(reason)) >= 3),
  revised_by            TEXT NOT NULL,
  revised_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_pulse_salrev_emp ON pulse_salary_revisions (employee_code, revised_at DESC);

CREATE OR REPLACE FUNCTION pulse_insert_only_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'PULSE_INSERT_ONLY: % rows are never updated or deleted', TG_TABLE_NAME;
END $$;
DROP TRIGGER IF EXISTS trg_pulse_salrev_insert_only ON pulse_salary_revisions;
CREATE TRIGGER trg_pulse_salrev_insert_only BEFORE UPDATE OR DELETE ON pulse_salary_revisions
  FOR EACH ROW EXECUTE FUNCTION pulse_insert_only_guard();
DROP TRIGGER IF EXISTS trg_pulse_auth_insert_only ON pulse_auth_events;
CREATE TRIGGER trg_pulse_auth_insert_only BEFORE UPDATE OR DELETE ON pulse_auth_events
  FOR EACH ROW EXECUTE FUNCTION pulse_insert_only_guard();

CREATE TABLE IF NOT EXISTS pulse_salary_slips (
  slip_id               TEXT PRIMARY KEY,
  employee_code         TEXT NOT NULL REFERENCES pulse_employees(employee_code),
  year_month            TEXT NOT NULL CHECK (year_month ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  status                TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'PUBLISHED')),
  month_days            INTEGER NOT NULL CHECK (month_days BETWEEN 28 AND 31),
  present_days          NUMERIC(5, 1) NOT NULL CHECK (present_days >= 0),
  paid_leave_days       NUMERIC(5, 1) NOT NULL DEFAULT 0 CHECK (paid_leave_days >= 0),
  holiday_days          NUMERIC(5, 1) NOT NULL DEFAULT 0 CHECK (holiday_days >= 0),
  paid_offs             NUMERIC(5, 1) NOT NULL DEFAULT 0 CHECK (paid_offs >= 0),
  lates_count           INTEGER NOT NULL DEFAULT 0 CHECK (lates_count >= 0),
  late_penalty_days     NUMERIC(5, 1) NOT NULL DEFAULT 0 CHECK (late_penalty_days >= 0),
  payable_days          NUMERIC(5, 1) NOT NULL CHECK (payable_days >= 0),
  base_salary_rs        NUMERIC(12, 2) NOT NULL CHECK (base_salary_rs >= 0),
  petrol_allowance_rs   NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (petrol_allowance_rs >= 0),
  incentive_rs          NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (incentive_rs >= 0),
  advance_ded_rs        NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (advance_ded_rs >= 0),
  pf_esi_ded_rs         NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (pf_esi_ded_rs >= 0),
  net_payable_rs        NUMERIC(12, 2) NOT NULL,
  calc_json             JSONB NOT NULL DEFAULT '{}'::jsonb,
  generated_by          TEXT NOT NULL,
  generated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  published_by          TEXT,
  published_at          TIMESTAMPTZ,
  UNIQUE (employee_code, year_month),
  CONSTRAINT pulse_slip_published_stamp CHECK (status = 'DRAFT' OR (published_at IS NOT NULL AND COALESCE(published_by, '') <> ''))
);
CREATE INDEX IF NOT EXISTS idx_pulse_slips_ym ON pulse_salary_slips (year_month, status);

CREATE OR REPLACE FUNCTION pulse_slip_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.status = 'PUBLISHED' THEN
    RAISE EXCEPTION 'PULSE_SLIP_PUBLISHED_IMMUTABLE: published slip % cannot change', OLD.slip_id;
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_pulse_slip_guard ON pulse_salary_slips;
CREATE TRIGGER trg_pulse_slip_guard BEFORE UPDATE OR DELETE ON pulse_salary_slips FOR EACH ROW EXECUTE FUNCTION pulse_slip_guard();

-- ---------------------------------------------------------------------------
-- 10. HR Help Desk (own tickets only; replies are append-only)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS pulse_hr_tickets (
  ticket_id             TEXT PRIMARY KEY,
  employee_code         TEXT NOT NULL REFERENCES pulse_employees(employee_code),
  category              TEXT NOT NULL CHECK (category IN ('ATTENDANCE', 'LEAVE', 'SALARY', 'DOCUMENTS', 'PASSWORD_RESET', 'OTHER')),
  subject               TEXT NOT NULL CHECK (length(btrim(subject)) >= 3),
  description           TEXT NOT NULL DEFAULT '',
  status                TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED')),
  replies               JSONB NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(replies) = 'array'),
  assigned_to           TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at           TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_pulse_tickets_emp ON pulse_hr_tickets (employee_code, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_pulse_tickets_open ON pulse_hr_tickets (created_at) WHERE status IN ('OPEN', 'IN_PROGRESS');

CREATE OR REPLACE FUNCTION pulse_ticket_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN RAISE EXCEPTION 'PULSE_TICKET_NO_DELETE'; END IF;
  IF NEW.employee_code <> OLD.employee_code THEN RAISE EXCEPTION 'PULSE_TICKET_OWNER_IMMUTABLE'; END IF;
  IF NOT pulse_jsonb_is_prefix(OLD.replies, NEW.replies) THEN RAISE EXCEPTION 'PULSE_TICKET_REPLIES_APPEND_ONLY'; END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_pulse_ticket_guard ON pulse_hr_tickets;
CREATE TRIGGER trg_pulse_ticket_guard BEFORE UPDATE OR DELETE ON pulse_hr_tickets FOR EACH ROW EXECUTE FUNCTION pulse_ticket_guard();

-- ============================================================================
-- SEEDS (idempotent)
-- ============================================================================
-- S1. Shifts parsed from the staff master's shift_timing ("9:00 AM to 7:30 PM" / "09:30 - 19:30").
--     Multi-slot faculty get no default shift (HR assigns per slot).
WITH raw AS (
  SELECT DISTINCT btrim(shift_timing) AS t FROM mumbai_hr_staff_v660 WHERE emp_code ~ '^SMYK[0-9]{3,}$'
), parsed AS (
  SELECT t,
    CASE
      WHEN t ~* '^\d{1,2}:\d{2}\s*(AM|PM)\s*to\s*\d{1,2}:\d{2}\s*(AM|PM)$' THEN
        to_timestamp(upper(regexp_replace(t, '^(\d{1,2}:\d{2})\s*(AM|PM)\s*to.*$', '\1 \2', 'i')), 'HH12:MI AM')::time
      WHEN t ~ '^\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}$' THEN
        (regexp_replace(t, '^(\d{1,2}:\d{2})\s*-.*$', '\1'))::time
    END AS st,
    CASE
      WHEN t ~* '^\d{1,2}:\d{2}\s*(AM|PM)\s*to\s*\d{1,2}:\d{2}\s*(AM|PM)$' THEN
        to_timestamp(upper(regexp_replace(t, '^.*to\s*(\d{1,2}:\d{2})\s*(AM|PM)$', '\1 \2', 'i')), 'HH12:MI AM')::time
      WHEN t ~ '^\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}$' THEN
        (regexp_replace(t, '^.*-\s*(\d{1,2}:\d{2})$', '\1'))::time
    END AS et
  FROM raw
), shifts AS (
  SELECT DISTINCT ON (st, et) t, st, et,
    'SH-' || to_char(st, 'HH24MI') || '-' || to_char(et, 'HH24MI') AS shift_id,
    (CASE WHEN et > st THEN EXTRACT(EPOCH FROM (et - st)) ELSE EXTRACT(EPOCH FROM (et - st)) + 86400 END / 60)::int AS mins
  FROM parsed WHERE st IS NOT NULL AND et IS NOT NULL AND st <> et
  ORDER BY st, et, t
)
INSERT INTO pulse_shifts (shift_id, name, start_time, end_time, working_minutes, half_day_min_minutes, created_by)
SELECT shift_id, to_char(st, 'HH12:MI AM') || ' – ' || to_char(et, 'HH12:MI AM'), st, et, mins, GREATEST(mins / 2, 30), 'V12145_SEED_V660'
FROM shifts
ON CONFLICT (shift_id) DO NOTHING;

-- S2. Employees (canonical SMYK codes only; DOB is not in PG — HR sets it before first login)
INSERT INTO pulse_employees (employee_code, full_name, email, mobile_masked, role, department, branch, shift_id, status, source)
SELECT DISTINCT ON (s.emp_code)
  s.emp_code,
  COALESCE(NULLIF(btrim(s.full_name), ''), s.emp_code),
  CASE WHEN lower(btrim(s.email)) ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN lower(btrim(s.email)) END,
  s.mobile_masked, s.role, s.department, COALESCE(s.home_branch, ''),
  (SELECT p.shift_id FROM pulse_shifts p
     WHERE p.created_by = 'V12145_SEED_V660'
       AND p.shift_id = 'SH-' || to_char(CASE
             WHEN btrim(s.shift_timing) ~* '^\d{1,2}:\d{2}\s*(AM|PM)\s*to\s*\d{1,2}:\d{2}\s*(AM|PM)$'
               THEN to_timestamp(upper(regexp_replace(btrim(s.shift_timing), '^(\d{1,2}:\d{2})\s*(AM|PM)\s*to.*$', '\1 \2', 'i')), 'HH12:MI AM')::time
             WHEN btrim(s.shift_timing) ~ '^\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}$'
               THEN (regexp_replace(btrim(s.shift_timing), '^(\d{1,2}:\d{2})\s*-.*$', '\1'))::time END, 'HH24MI')
         || '-' || to_char(CASE
             WHEN btrim(s.shift_timing) ~* '^\d{1,2}:\d{2}\s*(AM|PM)\s*to\s*\d{1,2}:\d{2}\s*(AM|PM)$'
               THEN to_timestamp(upper(regexp_replace(btrim(s.shift_timing), '^.*to\s*(\d{1,2}:\d{2})\s*(AM|PM)$', '\1 \2', 'i')), 'HH12:MI AM')::time
             WHEN btrim(s.shift_timing) ~ '^\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}$'
               THEN (regexp_replace(btrim(s.shift_timing), '^.*-\s*(\d{1,2}:\d{2})$', '\1'))::time END, 'HH24MI')),
  CASE WHEN s.status = 'Active' THEN 'ACTIVE' ELSE 'INACTIVE' END,
  'V12145_SEED_V660'
FROM mumbai_hr_staff_v660 s
WHERE s.emp_code ~ '^SMYK[0-9]{3,}$'
ORDER BY s.emp_code, (s.status = 'Active') DESC, s.updated_at DESC NULLS LAST
ON CONFLICT (employee_code) DO NOTHING;

-- S3. Shift assignment history starts 01-Dec-2026 for every seeded employee with a parsed shift
INSERT INTO pulse_shift_assignments (employee_code, shift_id, effective_from, created_by)
SELECT employee_code, shift_id, DATE '2026-12-01', 'V12145_SEED_V660'
FROM pulse_employees WHERE shift_id IS NOT NULL AND source = 'V12145_SEED_V660'
ON CONFLICT (employee_code, effective_from) DO NOTHING;

-- S4. Branch geofences (100 m) from seed_hr_payroll_attendance_v660.json → geofences100m
INSERT INTO pulse_geofences (branch, label, lat, lng, radius_m, address)
VALUES
  ('RJ - Jaipur - Corporate Office', 'CO', 26.890343, 75.770260, 100, 'C-23, 24, 1st Floor, Sundaram Mansion, Bhagwan Marg, Swej Farm Rd, near Vivek Vihar Metro Station, Sodala, Jaipur 302019'),
  ('RJ - Jaipur - Sodala', 'Sodala', 26.890343, 75.770260, 100, '1st Floor, C-24, Bhagwan Marg, Swage Farm Rd, near Vivek Vihar Metro Station, Sodala, Jaipur 302019'),
  ('RJ - Jaipur - Gopalpura', 'Gopalpura', 26.862785, 75.795187, 100, 'Tonk Rd, Puliya, opp. Falhari Kota Kachori, near Gopalpura, New Light Colony, Jaipur 302018'),
  ('RJ - Jaipur - Vaishali Nagar', 'Vaishali', 26.916246, 75.743858, 100, '2nd Floor, 5A-5B, Gautam Marg, RSEB Colony, D-Block, Vaishali Nagar, Jaipur 302021'),
  ('RJ - Jaipur - Malviya Nagar', 'MN', 26.848122, 75.808490, 100, 'A-416, Shivanand Marg, near Satkar Shopping Center, Block-B, Sector 4, Malviya Nagar, Jaipur 302017'),
  ('RJ - Jaipur - Pratap Nagar', 'PN', 26.797319, 75.814655, 100, '80/1, 1st Floor, opp. Bus Stand, above Mukesh Pan Bhandar, Sector 8, Pratap Nagar, Jaipur 302033'),
  ('RJ - Jaipur - Raja Park', 'RP', 26.893222, 75.825314, 100, '301/5, Shanti Path, near Jawahar Nagar Police Thana, Raja Park, Jaipur 302004'),
  ('RJ - Jaipur - Mansarovar', 'Mansarovar', 26.868341, 75.756488, 100, '1st Floor, 71/7, Madhyam Marg, near KV 5, Sector 7, Agarwal Farm, Mansarovar, Jaipur 302020'),
  ('RJ - Jaipur - Vidhyadhar Nagar', 'VDN', 26.960841, 75.779868, 100, 'Galaxy Star Building, F-11, 1st Floor, Sector 2 Rd, Central Spine, Vidyadhar Nagar, Jaipur 302039'),
  ('RJ - Jaipur - Jhotwara', 'Jwara', 26.942887, 75.750562, 100, 'Kanta Chouraha, Kalwar Rd, near Bank of Maharashtra, Agrasen Nagar, Sindhi Colony, Jhotwara, Jaipur 302012'),
  ('RJ - Jaipur - Murlipura', 'MP', 26.970113, 75.759858, 100, 'C-35, near Shani Dev Mandir, Bank Colony, Murlipura Scheme, Murlipura, Jaipur 302039'),
  ('RJ - Jaipur - Jagatpura', 'Jagatpura', 26.799533, 75.857836, 100, 'F-12 & F-12A, 1st Floor, R-Tech Capital High Street Mall, Mahal Rd, near Akshay Patra, Jagatpura, Jaipur 302017'),
  ('RJ - Jaipur - C Scheme', 'C Scheme', 26.914174, 75.809312, 100, 'C-22A, Rajput Sabha Bhavan, Bhagwan Das Rd, near Rajmandir Cinema, C Scheme, Jaipur 302001'),
  ('RJ - Jaipur - Banipark', 'Banipark', 26.932400, 75.791500, 100, 'D13, D14, Jhotwara Rd, near Space Cinema, Sindhi Colony, Bani Park, Jaipur 302016'),
  ('RJ - Jaipur - Sanganer', 'Sanganer', 26.816968, 75.781754, 100, '80, Above Bank of India, Printers Colony, Diggi Malpura Rd, Dada Gurudev Nagar, Sanganer, Jaipur 302029'),
  ('RJ - Jaipur - Patrakar', 'Patrakar', 26.842587, 75.735266, 100, 'Patrakar Colony, Mansarovar, Jaipur 302020'),
  ('RJ - Jaipur - Muhana', 'Muhana', 26.823086, 75.751222, 100, '1st Floor, 1-A, opp. Siyaram Caters, Kesar Chouraha, Iskon Temple / Muhana Mandi Rd, Mansarovar, Jaipur 302020'),
  ('RJ - Jaipur - Niwaru Road', 'Niwaru', 26.948817, 75.744539, 100, '1st Floor, Ved Ji Ka Chouraha, Niwaru Rd, near Shree Krishna Sweets, Ganesh Nagar Vistar, Jhotwara, Jaipur 302012'),
  ('RJ - Jaipur - Sirsi Road', 'Sirsi', 26.913455, 75.743888, 100, 'Sirsi Rd, near Alankar Mahila B.Ed. College, Panchyawala, Jaipur 302034'),
  ('RJ - Jaipur - Bhankrota', 'Bhankrota', 26.870170, 75.693590, 100, 'Shop No. 51-52, Ajmer Rd, Neer Sagar Market, near HDFC Bank, Bhankrota, Jaipur 302026'),
  ('RJ - Jaipur - DCM Ajmer RD', 'DCM', 26.891044, 75.740829, 100, '1st Floor, Sharma Tower, Tagore Nagar Square, Ajmer Rd, near DCM, Jaipur 302021'),
  ('RJ - Jaipur - Brahmpuri', 'Brahmpuri', 26.939612, 75.828766, 100, '1st Floor, Shop No. 21, above Om Collection, near Thandi Pyau, Brahmpuri Khurra, Brahampuri, Jaipur 302002'),
  ('RJ - Jaipur - Hathoj', 'Hathoj', 26.957348, 75.678365, 100, 'Bus Stand, Shop No. S 09-10, Kalu Baba Plaza, Janakpuri Yojna, Kalwar Rd, Hathoj, Jaipur 302044'),
  ('RJ - Jaipur - Vatika Road', 'Vatika', 26.757771, 75.824336, 100, '2nd Floor, Sagar Chambers, Vatika Rd, Shyam Vatika, Chokhi Dhani, Sukhdeopura Nohara, Jaipur 302022'),
  ('RJ - Jaipur - Bagru', 'Bagru', 26.819251, 75.543520, 100, '2nd Floor, S-5, Main Road, near Kotak Mahindra Bank, Adarsh Colony, Bagru, Rajasthan 303007'),
  ('RJ - Jaipur - Chomu', 'Chomu', 27.164092, 75.723275, 100, 'Thana Mode, opp. HDFC Bank, Naya Bajar, Chomu, Rajasthan 303702'),
  ('RJ - Jaipur - Lal Kothi', 'Lal Kothi', 26.887180, 75.802386, 100, 'Lal Kothi, Tonk Road Area, Jaipur 302015'),
  ('RJ - Kota - Talwandi', 'Kota Talwandi', 25.146716, 75.840176, 100, '4-B-1, Commerce College Rd, opp. BMB Chouraha, Sector 4, Talwandi, Kota 324005'),
  ('RJ - Kota - Station Road', 'Kota Station Rd', 25.217937, 75.870165, 100, 'Gayatri Niketan, 135, Station Main Rd, opp. Petrol Pump, Bhimganj Mandi, Kota 324002'),
  ('RJ - Kota - Gumanpura', 'Kota Gumanpura', 25.172931, 75.850528, 100, 'GLS Tower, 1st Floor, Premier Hotel Building Shopping Center, 94, Gumanpura, Kota 324007'),
  ('RJ - Kota - Borkheda', 'Kota Borkheda', 25.184138, 75.871963, 100, '1st Floor, Borkheda Landmark, 80 Feet Link Rd, opp. Saini Market, Gopal Vihar 2, Borkheda, Kota 324001'),
  ('DL - Delhi - KalkaJi', 'Kalkaji', 28.540261, 77.257548, 100, '2nd Floor, Entry From Backside, H-11, near McDonald''s, Block H, Kalkaji, New Delhi 110019'),
  ('RJ - Dausa - Agra Road', 'Dausa', 26.899934, 76.332694, 100, '1st Floor, Agra Rd, opp. Roadways Bus Stand, Agarsen Colony, Dausa, Rajasthan 303303'),
  ('RJ - Ajmer - Vaishali Nagar', 'Ajmer', 26.476042, 74.633311, 100, 'Vaishali Nagar, Ajmer, Rajasthan'),
  ('HR - Gurugram - Sector-14', 'Sec-14', 28.470698, 77.044805, 100, 'Sector 14, Gurugram, Haryana'),
  ('HR - Gurugram - Sector-24', 'Sec-24', 28.491672, 77.093887, 100, 'Sector 24, Gurugram, Haryana'),
  ('HR - Gurugram - Sector-47', 'Sec-47', 28.420048, 77.047361, 100, 'Sector 47, Gurugram, Haryana'),
  ('MP - Indore - Vijay Nagar', 'Vijay Nagar', 22.749770, 75.895447, 100, 'Vijay Nagar, Indore, Madhya Pradesh'),
  ('MP - Indore - Bhawarkua', 'Bhawar Kua', 22.695366, 75.866035, 100, 'Bhawarkua, Indore, Madhya Pradesh')
ON CONFLICT (branch, label) DO NOTHING;
UPDATE pulse_geofences SET created_by = 'V12145_SEED_V660' WHERE created_by IS NULL;

-- S5. Salary master from the staff master's monthly base (pay data; payroll roles only)
INSERT INTO pulse_salary_master (employee_code, base_salary_rs, mediclaim_active, effective_from, source, updated_by)
SELECT DISTINCT ON (s.emp_code) s.emp_code, s.monthly_base_rs, COALESCE(s.mediclaim_active, FALSE), DATE '2026-12-01', 'V12145_SEED_V660', 'V12145_SEED_V660'
FROM mumbai_hr_staff_v660 s
JOIN pulse_employees e ON e.employee_code = s.emp_code
WHERE s.emp_code ~ '^SMYK[0-9]{3,}$' AND COALESCE(s.monthly_base_rs, 0) > 0
ORDER BY s.emp_code, (s.status = 'Active') DESC, s.updated_at DESC NULLS LAST
ON CONFLICT (employee_code) DO NOTHING;

-- ============================================================================
-- SMOKE TEST (inside a savepoint, rolled back): every DB guard must fire
-- ============================================================================
SAVEPOINT pulse_smoke;
DO $$
DECLARE
  v_code TEXT; v_geo BIGINT; v_id BIGINT; v_ts TIMESTAMPTZ; v_ok BOOLEAN; v_msg TEXT; v_results TEXT := '';
BEGIN
  SELECT employee_code INTO v_code FROM pulse_employees WHERE status = 'ACTIVE' ORDER BY employee_code LIMIT 1;
  SELECT geofence_id INTO v_geo FROM pulse_geofences ORDER BY geofence_id LIMIT 1;

  -- server timestamp is forced, client clock ignored
  INSERT INTO pulse_attendance_punches (employee_code, work_date, punch_type, seq_no, status, source, server_ts, effective_ts, client_ts,
                                        selfie_ref, lat, lng, geofence_id, distance_m, geofence_ok)
  VALUES (v_code, DATE '2026-11-03', 'IN', 1, 'ACCEPTED', 'ESS', TIMESTAMPTZ '2020-01-01 00:00+00', TIMESTAMPTZ '2020-01-01 00:00+00',
          TIMESTAMPTZ '2020-01-01 00:00+00', 'gs://smoke/selfie.jpg', 26.89, 75.77, v_geo, 5, TRUE)
  RETURNING punch_id, server_ts INTO v_id, v_ts;
  v_results := v_results || format('server_ts_forced=%s; ', v_ts > NOW() - INTERVAL '1 minute');

  BEGIN  -- duplicate sequence slot
    INSERT INTO pulse_attendance_punches (employee_code, work_date, punch_type, seq_no, status, source, selfie_ref, lat, lng, geofence_ok)
    VALUES (v_code, DATE '2026-11-03', 'IN', 1, 'ACCEPTED', 'ESS', 'gs://smoke/2.jpg', 26.89, 75.77, TRUE);
    v_results := v_results || 'dup_seq_blocked=false; ';
  EXCEPTION WHEN unique_violation THEN v_results := v_results || 'dup_seq_blocked=true; '; END;

  BEGIN  -- parity: an OUT can never take an odd slot
    INSERT INTO pulse_attendance_punches (employee_code, work_date, punch_type, seq_no, status, source, selfie_ref, lat, lng, geofence_ok)
    VALUES (v_code, DATE '2026-11-03', 'OUT', 3, 'ACCEPTED', 'ESS', 'gs://smoke/3.jpg', 26.89, 75.77, TRUE);
    v_results := v_results || 'parity_blocked=false; ';
  EXCEPTION WHEN check_violation THEN v_results := v_results || 'parity_blocked=true; '; END;

  BEGIN  -- ESS punch without geofence / selfie evidence
    INSERT INTO pulse_attendance_punches (employee_code, work_date, punch_type, seq_no, status, source, lat, lng, geofence_ok)
    VALUES (v_code, DATE '2026-11-04', 'IN', 1, 'ACCEPTED', 'ESS', 26.89, 75.77, FALSE);
    v_results := v_results || 'no_evidence_blocked=false; ';
  EXCEPTION WHEN check_violation THEN v_results := v_results || 'no_evidence_blocked=true; '; END;

  BEGIN  -- rewrite blocked
    UPDATE pulse_attendance_punches SET lat = 1 WHERE punch_id = v_id;
    v_results := v_results || 'rewrite_blocked=false; ';
  EXCEPTION WHEN raise_exception THEN v_results := v_results || 'rewrite_blocked=true; '; END;

  BEGIN  -- delete blocked
    DELETE FROM pulse_attendance_punches WHERE punch_id = v_id;
    v_results := v_results || 'delete_blocked=false; ';
  EXCEPTION WHEN raise_exception THEN v_results := v_results || 'delete_blocked=true; '; END;

  -- month lock blocks new accepted punches and voids
  INSERT INTO pulse_month_locks (year_month, locked_by) VALUES ('2026-11', 'smoke');
  BEGIN
    INSERT INTO pulse_attendance_punches (employee_code, work_date, punch_type, seq_no, status, source, selfie_ref, lat, lng, geofence_ok)
    VALUES (v_code, DATE '2026-11-05', 'IN', 1, 'ACCEPTED', 'ESS', 'gs://smoke/4.jpg', 26.89, 75.77, TRUE);
    v_results := v_results || 'locked_punch_blocked=false; ';
  EXCEPTION WHEN raise_exception THEN v_results := v_results || 'locked_punch_blocked=true; '; END;
  BEGIN
    UPDATE pulse_attendance_punches SET status = 'VOIDED', void_reason = 'smoke', voided_by = 'smoke', voided_at = NOW() WHERE punch_id = v_id;
    v_results := v_results || 'locked_void_blocked=false; ';
  EXCEPTION WHEN raise_exception THEN v_results := v_results || 'locked_void_blocked=true; '; END;
  BEGIN
    INSERT INTO pulse_regularizations (regularization_id, employee_code, work_date, original_json, requested_out, reason)
    VALUES ('PR-SMOKE-1', v_code, DATE '2026-11-03', '[]'::jsonb, TIME '18:30', 'forgot punch out');
    v_results := v_results || 'locked_reg_blocked=false; ';
  EXCEPTION WHEN raise_exception THEN v_results := v_results || 'locked_reg_blocked=true; '; END;

  BEGIN  -- unlock without a reason
    UPDATE pulse_month_locks SET is_locked = FALSE WHERE year_month = '2026-11';
    v_results := v_results || 'unlock_needs_reason=false; ';
  EXCEPTION WHEN raise_exception THEN v_results := v_results || 'unlock_needs_reason=true; '; END;
  UPDATE pulse_month_locks SET is_locked = FALSE,
    unlock_audit_log = unlock_audit_log || jsonb_build_array(jsonb_build_object('action', 'UNLOCK', 'by', 'smoke', 'reason', 'smoke test unlock', 'at', NOW()))
  WHERE year_month = '2026-11';
  BEGIN  -- audit log is append-only
    UPDATE pulse_month_locks SET unlock_audit_log = '[]'::jsonb WHERE year_month = '2026-11';
    v_results := v_results || 'unlock_audit_append_only=false; ';
  EXCEPTION WHEN raise_exception THEN v_results := v_results || 'unlock_audit_append_only=true; '; END;

  -- regularization: original snapshot immutable, audit append-only
  INSERT INTO pulse_regularizations (regularization_id, employee_code, work_date, original_json, requested_out, reason, audit_log)
  VALUES ('PR-SMOKE-2', v_code, DATE '2026-11-03', '[{"type":"IN","at":"09:31"}]'::jsonb, TIME '18:30', 'forgot punch out',
          '[{"action":"REQUESTED","by":"smoke"}]'::jsonb);
  BEGIN
    UPDATE pulse_regularizations SET original_json = '[]'::jsonb WHERE regularization_id = 'PR-SMOKE-2';
    v_results := v_results || 'reg_original_immutable=false; ';
  EXCEPTION WHEN raise_exception THEN v_results := v_results || 'reg_original_immutable=true; '; END;
  BEGIN
    UPDATE pulse_regularizations SET audit_log = '[]'::jsonb WHERE regularization_id = 'PR-SMOKE-2';
    v_results := v_results || 'reg_audit_append_only=false; ';
  EXCEPTION WHEN raise_exception THEN v_results := v_results || 'reg_audit_append_only=true; '; END;

  -- published slip immutable; salary revisions insert-only
  INSERT INTO pulse_salary_slips (slip_id, employee_code, year_month, status, month_days, present_days, payable_days, base_salary_rs, net_payable_rs,
                                  generated_by, published_by, published_at)
  VALUES ('PS-SMOKE-1', v_code, '2026-10', 'PUBLISHED', 31, 26, 30, 10000, 9677, 'smoke', 'smoke', NOW());
  BEGIN
    UPDATE pulse_salary_slips SET net_payable_rs = 1 WHERE slip_id = 'PS-SMOKE-1';
    v_results := v_results || 'published_slip_immutable=false; ';
  EXCEPTION WHEN raise_exception THEN v_results := v_results || 'published_slip_immutable=true; '; END;
  INSERT INTO pulse_salary_revisions (employee_code, new_base_salary_rs, new_json, effective_from, reason, revised_by)
  VALUES (v_code, 1, '{}'::jsonb, DATE '2026-12-01', 'smoke test', 'smoke') RETURNING revision_id INTO v_id;
  BEGIN
    DELETE FROM pulse_salary_revisions WHERE revision_id = v_id;
    v_results := v_results || 'salary_revision_insert_only=false; ';
  EXCEPTION WHEN raise_exception THEN v_results := v_results || 'salary_revision_insert_only=true; '; END;

  BEGIN  -- DOB / passwords only as salted hashes
    UPDATE pulse_employees SET dob_hash = '1990-01-01' WHERE employee_code = v_code;
    v_results := v_results || 'plain_dob_blocked=false; ';
  EXCEPTION WHEN check_violation THEN v_results := v_results || 'plain_dob_blocked=true; '; END;

  RAISE NOTICE 'PULSE_SMOKE %', v_results;
END $$;
ROLLBACK TO SAVEPOINT pulse_smoke;

-- ============================================================================
-- SUMMARY
-- ============================================================================
\echo '== Tables (rows) =='
SELECT relname AS table_name, n.cnt AS rows
FROM (VALUES
  ('pulse_employees', (SELECT count(*) FROM pulse_employees)), ('pulse_ess_sessions', (SELECT count(*) FROM pulse_ess_sessions)),
  ('pulse_auth_events', (SELECT count(*) FROM pulse_auth_events)), ('pulse_shifts', (SELECT count(*) FROM pulse_shifts)),
  ('pulse_shift_assignments', (SELECT count(*) FROM pulse_shift_assignments)), ('pulse_geofences', (SELECT count(*) FROM pulse_geofences)),
  ('pulse_attendance_punches', (SELECT count(*) FROM pulse_attendance_punches)), ('pulse_geofence_exceptions', (SELECT count(*) FROM pulse_geofence_exceptions)),
  ('pulse_evidence_blobs', (SELECT count(*) FROM pulse_evidence_blobs)), ('pulse_holidays', (SELECT count(*) FROM pulse_holidays)),
  ('pulse_leave_balances', (SELECT count(*) FROM pulse_leave_balances)), ('pulse_leaves', (SELECT count(*) FROM pulse_leaves)),
  ('pulse_regularizations', (SELECT count(*) FROM pulse_regularizations)), ('pulse_month_locks', (SELECT count(*) FROM pulse_month_locks)),
  ('pulse_salary_master', (SELECT count(*) FROM pulse_salary_master)), ('pulse_salary_revisions', (SELECT count(*) FROM pulse_salary_revisions)),
  ('pulse_salary_slips', (SELECT count(*) FROM pulse_salary_slips)), ('pulse_hr_tickets', (SELECT count(*) FROM pulse_hr_tickets))
) AS n(relname, cnt) ORDER BY 1;

\echo '== Indexes / CHECK constraints / triggers per table =='
SELECT c.relname AS table_name,
  (SELECT count(*) FROM pg_index i WHERE i.indrelid = c.oid) AS indexes,
  (SELECT count(*) FROM pg_constraint k WHERE k.conrelid = c.oid AND k.contype = 'c') AS checks,
  (SELECT count(*) FROM pg_constraint k WHERE k.conrelid = c.oid AND k.contype = 'f') AS foreign_keys,
  (SELECT count(*) FROM pg_trigger t WHERE t.tgrelid = c.oid AND NOT t.tgisinternal) AS triggers
FROM pg_class c JOIN pg_namespace ns ON ns.oid = c.relnamespace
WHERE ns.nspname = 'public' AND c.relkind = 'r' AND c.relname LIKE 'pulse\_%'
ORDER BY 1;

\echo '== Seed detail =='
SELECT
  (SELECT count(*) FROM pulse_employees WHERE status = 'ACTIVE') AS active_employees,
  (SELECT count(*) FROM pulse_employees WHERE shift_id IS NOT NULL) AS employees_with_shift,
  (SELECT count(*) FROM pulse_employees WHERE email IS NOT NULL) AS employees_with_email,
  (SELECT count(*) FROM pulse_employees WHERE dob_hash IS NOT NULL) AS employees_with_dob,
  (SELECT count(DISTINCT branch) FROM pulse_geofences) AS geofenced_branches,
  (SELECT count(*) FROM pulse_employees e WHERE e.status = 'ACTIVE' AND NOT EXISTS (SELECT 1 FROM pulse_geofences g WHERE g.branch = e.branch AND g.active)) AS active_without_branch_geofence,
  (SELECT count(*) FROM pulse_salary_master) AS salary_master_rows;
SELECT shift_id, name, is_overnight, working_minutes, (SELECT count(*) FROM pulse_employees e WHERE e.shift_id = s.shift_id) AS employees
FROM pulse_shifts s ORDER BY employees DESC, shift_id;

-- DRY RUN: nothing is written. Change to COMMIT only after CMD review.
ROLLBACK;
