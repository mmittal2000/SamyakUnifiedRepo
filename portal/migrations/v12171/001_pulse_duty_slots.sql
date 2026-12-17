-- v12.1.71 (Gate 190) — Samyak Pulse: multi-branch / multi-slot duty schedule.
-- ADDITIVE ONLY: two new tables + one nullable column on pulse_attendance_punches. No existing row is changed.
-- Single-shift employees keep working exactly as before (no slots → legacy shift + home-branch geofence path).
-- Run: BEGIN … ROLLBACK first (dry-run), then BEGIN … COMMIT (apply). Idempotent (IF NOT EXISTS everywhere).

SELECT pg_advisory_xact_lock(1217101);

-- 1. One row per duty slot (employee × date × branch × time window). Same-day windows only (end > start);
--    overnight single shifts stay on pulse_shift_assignments.
CREATE TABLE IF NOT EXISTS pulse_duty_slots (
  slot_id                 TEXT PRIMARY KEY CHECK (slot_id ~ '^DS-[A-Z0-9-]{4,60}$'),
  employee_code           TEXT NOT NULL REFERENCES pulse_employees(employee_code),
  duty_date               DATE NOT NULL,
  branch                  TEXT NOT NULL CHECK (length(btrim(branch)) >= 2),
  shift_id                TEXT REFERENCES pulse_shifts(shift_id),
  start_time              TIME NOT NULL,
  end_time                TIME NOT NULL,
  break_minutes           INTEGER NOT NULL DEFAULT 0 CHECK (break_minutes BETWEEN 0 AND 240),
  scheduled_minutes       INTEGER GENERATED ALWAYS AS (((EXTRACT(EPOCH FROM (end_time - start_time)) / 60)::INTEGER) - break_minutes) STORED,
  status                  TEXT NOT NULL DEFAULT 'SCHEDULED' CHECK (status IN ('SCHEDULED', 'CANCELLED')),
  overlap_override        BOOLEAN NOT NULL DEFAULT FALSE,
  override_reason         TEXT,
  override_by             TEXT,
  override_at             TIMESTAMPTZ,
  travel_minutes_approved INTEGER NOT NULL DEFAULT 0 CHECK (travel_minutes_approved BETWEEN 0 AND 240),
  travel_approved_by      TEXT,
  notes                   TEXT,
  created_by              TEXT NOT NULL,
  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by              TEXT,
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  version                 INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT pulse_duty_slot_window CHECK (end_time > start_time),
  CONSTRAINT pulse_duty_slot_break CHECK (break_minutes < (EXTRACT(EPOCH FROM (end_time - start_time)) / 60)),
  CONSTRAINT pulse_duty_slot_override_audit CHECK (NOT overlap_override OR (COALESCE(btrim(override_reason), '') <> '' AND COALESCE(override_by, '') <> '' AND override_at IS NOT NULL)),
  CONSTRAINT pulse_duty_slot_travel_audit CHECK (travel_minutes_approved = 0 OR COALESCE(travel_approved_by, '') <> '')
);
CREATE INDEX IF NOT EXISTS idx_pulse_duty_slots_emp_date ON pulse_duty_slots (employee_code, duty_date) WHERE status = 'SCHEDULED';
CREATE INDEX IF NOT EXISTS idx_pulse_duty_slots_date ON pulse_duty_slots (duty_date) WHERE status = 'SCHEDULED';
-- exact duplicate (same employee, date, branch, start) can never be scheduled twice
CREATE UNIQUE INDEX IF NOT EXISTS uq_pulse_duty_slot_live ON pulse_duty_slots (employee_code, duty_date, branch, start_time) WHERE status = 'SCHEDULED';

-- 2. Assignment + rescheduling history (append-only, trigger-locked)
CREATE TABLE IF NOT EXISTS pulse_duty_slot_history (
  history_id   BIGSERIAL PRIMARY KEY,
  slot_id      TEXT NOT NULL REFERENCES pulse_duty_slots(slot_id),
  action       TEXT NOT NULL CHECK (action IN ('CREATE', 'RESCHEDULE', 'CANCEL', 'OVERRIDE', 'TRAVEL_APPROVE')),
  before_json  JSONB,
  after_json   JSONB,
  reason       TEXT,
  actor        TEXT NOT NULL,
  at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_pulse_duty_hist_slot ON pulse_duty_slot_history (slot_id, at);

CREATE OR REPLACE FUNCTION pulse_duty_hist_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'PULSE_DUTY_HISTORY_APPEND_ONLY: history rows are never changed or deleted';
END $$;
DROP TRIGGER IF EXISTS trg_pulse_duty_hist_guard ON pulse_duty_slot_history;
CREATE TRIGGER trg_pulse_duty_hist_guard BEFORE UPDATE OR DELETE ON pulse_duty_slot_history
  FOR EACH ROW EXECUTE FUNCTION pulse_duty_hist_guard();

-- 3. Slot link on punches (nullable; legacy punches stay NULL; the existing punch guard never compares this column)
ALTER TABLE pulse_attendance_punches ADD COLUMN IF NOT EXISTS slot_id TEXT REFERENCES pulse_duty_slots(slot_id);
CREATE INDEX IF NOT EXISTS idx_pulse_punch_slot ON pulse_attendance_punches (slot_id) WHERE slot_id IS NOT NULL;

-- 4. Exception reason list widened (superset; every existing row stays valid): a geofence-valid punch at a branch
--    that is not one of the employee's duty slots that day is ACCEPTED but flagged UNASSIGNED_BRANCH for HR review.
ALTER TABLE pulse_geofence_exceptions DROP CONSTRAINT IF EXISTS pulse_geofence_exceptions_reason_check;
ALTER TABLE pulse_geofence_exceptions ADD CONSTRAINT pulse_geofence_exceptions_reason_check CHECK (reason IN (
  'OUTSIDE_GEOFENCE', 'LOW_ACCURACY', 'NO_GPS', 'NO_SELFIE', 'SELFIE_TOO_SMALL', 'MOCK_LOCATION', 'NO_GEOFENCE_CONFIGURED',
  'IMPOSSIBLE_TRAVEL', 'SEQUENCE', 'MONTH_LOCKED', 'INACTIVE_EMPLOYEE', 'UNASSIGNED_BRANCH'));
