-- v12.1.65 (Gate 184) — schema step only (idempotent, harmless on its own; no data changes, no smoke probes).
-- APPLY commits this in its own short transaction (lock_timeout 5 s) before the row-lock data step.

-- 2-strike friction tracker: one row per blocked attempt (screen + field + plain message). No personal data.
CREATE TABLE IF NOT EXISTS samyak_v12165_friction_log (
  friction_id BIGSERIAL PRIMARY KEY,
  screen TEXT NOT NULL,
  form_key TEXT NOT NULL DEFAULT '',
  field TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL DEFAULT '',
  user_email TEXT NOT NULL DEFAULT '',
  branch TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT samyak_v12165_friction_screen_len CHECK (length(screen) BETWEEN 1 AND 120)
);
CREATE INDEX IF NOT EXISTS idx_v12165_friction_screen_field ON samyak_v12165_friction_log (screen, field, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_v12165_friction_user ON samyak_v12165_friction_log (lower(user_email), created_at DESC);

-- Staff advances: Rakesh → Shankar → CMD → deducted from the next payroll.
CREATE TABLE IF NOT EXISTS samyak_v12165_staff_advances (
  advance_id TEXT PRIMARY KEY,
  employee_code TEXT NOT NULL DEFAULT '',
  staff_email TEXT NOT NULL DEFAULT '',
  staff_name TEXT NOT NULL DEFAULT '',
  amount_rs NUMERIC(12,2) NOT NULL CHECK (amount_rs > 0 AND amount_rs <= 200000),
  reason TEXT NOT NULL CHECK (length(btrim(reason)) >= 5),
  status TEXT NOT NULL DEFAULT 'PENDING_RAKESH'
    CHECK (status IN ('PENDING_RAKESH', 'PENDING_SHANKAR', 'PENDING_CMD', 'APPROVED_TO_DEDUCT', 'DEDUCTED', 'REJECTED')),
  deduct_month TEXT,
  audit_log JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_by TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_v12165_adv_status ON samyak_v12165_staff_advances (status, created_at);

-- Extra-day flag (CMD / Rakesh): only flagged Sunday / extra work is paid.
CREATE TABLE IF NOT EXISTS samyak_v12165_extra_day_flags (
  employee_code TEXT NOT NULL,
  work_date DATE NOT NULL,
  flagged_by TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (employee_code, work_date)
);

-- Staff Exit register (login revoked at 0 s; leads stay under the exited name for Sub-Admins to reassign).
CREATE TABLE IF NOT EXISTS samyak_v12165_staff_exits (
  email TEXT PRIMARY KEY,
  employee_code TEXT,
  exited_by TEXT NOT NULL,
  reason TEXT NOT NULL DEFAULT '',
  exited_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reinstated_at TIMESTAMPTZ,
  reinstated_by TEXT
);

-- 15-minute auto-heal watchdog runs (summary counts only).
CREATE TABLE IF NOT EXISTS samyak_v12165_watchdog_runs (
  run_id BIGSERIAL PRIMARY KEY,
  ran_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actor TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'OK',
  summary_json JSONB NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX IF NOT EXISTS idx_v12165_watchdog_ran ON samyak_v12165_watchdog_runs (ran_at DESC);

-- Portal Tickets triage lanes + Daytime Blocker escalation (constant defaults: no table rewrite).
ALTER TABLE samyak_v1219_tickets ADD COLUMN IF NOT EXISTS triage_lane VARCHAR(24) NOT NULL DEFAULT 'LANE_A_GUIDE';
ALTER TABLE samyak_v1219_tickets ADD COLUMN IF NOT EXISTS triage_status VARCHAR(24) NOT NULL DEFAULT 'OPEN';
ALTER TABLE samyak_v1219_tickets ADD COLUMN IF NOT EXISTS daytime_blocker BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE samyak_v1219_tickets ADD COLUMN IF NOT EXISTS escalated_by TEXT;
ALTER TABLE samyak_v1219_tickets ADD COLUMN IF NOT EXISTS escalated_at TIMESTAMPTZ;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'samyak_v12165_ticket_triage_lane_chk') THEN
    ALTER TABLE samyak_v1219_tickets ADD CONSTRAINT samyak_v12165_ticket_triage_lane_chk
      CHECK (triage_lane IN ('LANE_A_GUIDE', 'LANE_B_AUTOFIX', 'LANE_C_CMD')) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'samyak_v12165_ticket_triage_status_chk') THEN
    ALTER TABLE samyak_v1219_tickets ADD CONSTRAINT samyak_v12165_ticket_triage_status_chk
      CHECK (triage_status IN ('OPEN', 'AUTO_GUIDED', 'AUTO_FIXED', 'ESCALATED_CMD')) NOT VALID;
  END IF;
END $$;
CREATE INDEX IF NOT EXISTS idx_v12165_tickets_blocker ON samyak_v1219_tickets (daytime_blocker, status) WHERE daytime_blocker;

-- Hiring R11 / R12: recruiter on every hiring request (the Sheet's "Assigned To"), for the per-person dashboard.
ALTER TABLE hiring_tickets ADD COLUMN IF NOT EXISTS recruiter_name TEXT;
CREATE INDEX IF NOT EXISTS idx_v12165_ht_recruiter ON hiring_tickets (lower(recruiter_name), closed_at DESC) WHERE recruiter_name IS NOT NULL;
