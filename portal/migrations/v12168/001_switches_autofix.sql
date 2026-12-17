-- v12.1.68 (Gate 187) — schema step (idempotent; the release APPLY commits it first, before any data change).
-- Small new tables only, plus WFH added to the Pulse leave-type check (constraint swap: NOT VALID, then VALIDATE).

CREATE TABLE IF NOT EXISTS samyak_v12168_settings (
  setting_key TEXT PRIMARY KEY,
  value_json  JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_by  TEXT NOT NULL DEFAULT '',
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-Fixer: one row per ticket (lane 1 UI / copy, lane 2 safe-window code, lane 3 CMD only).
CREATE TABLE IF NOT EXISTS samyak_v12168_autofix_queue (
  ticket_id      TEXT PRIMARY KEY,
  lane           SMALLINT NOT NULL CHECK (lane IN (1, 2, 3)),
  reasons        TEXT[] NOT NULL DEFAULT '{}',
  note_hinglish  TEXT NOT NULL DEFAULT '',
  status         TEXT NOT NULL DEFAULT 'QUEUED',
  batch_id       TEXT,
  p0_alerted_at  TIMESTAMPTZ,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_v12168_autofix_queue_status ON samyak_v12168_autofix_queue (status, lane);

CREATE TABLE IF NOT EXISTS samyak_v12168_autofix_batches (
  batch_id    TEXT PRIMARY KEY,
  ticket_ids  TEXT[] NOT NULL DEFAULT '{}',
  lanes       INT[] NOT NULL DEFAULT '{}',
  status      TEXT NOT NULL DEFAULT 'READY',
  note        TEXT NOT NULL DEFAULT '',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS samyak_v12168_breaker_events (
  id        BIGSERIAL PRIMARY KEY,
  at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  revision  TEXT NOT NULL DEFAULT '',
  state     TEXT NOT NULL,
  reason    TEXT NOT NULL DEFAULT '',
  action    TEXT NOT NULL DEFAULT '',
  detail    JSONB NOT NULL DEFAULT '{}'::jsonb
);

-- A done task resolves its ticket: audit of every automatic resolution.
CREATE TABLE IF NOT EXISTS samyak_v12168_ticket_sync_audit (
  id         BIGSERIAL PRIMARY KEY,
  ticket_id  TEXT NOT NULL,
  task_ids   TEXT[] NOT NULL DEFAULT '{}',
  done_by    TEXT NOT NULL DEFAULT '',
  done_at    TIMESTAMPTZ,
  action     TEXT NOT NULL,
  at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Daytime lead hand-over: once per lead.
CREATE TABLE IF NOT EXISTS samyak_v12168_lead_handovers (
  lead_id          VARCHAR(120) PRIMARY KEY,
  branch           TEXT NOT NULL DEFAULT '',
  from_counsellor  TEXT NOT NULL DEFAULT '',
  to_counsellor    TEXT NOT NULL DEFAULT '',
  reason           TEXT NOT NULL DEFAULT '',
  at               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- WFH (0.5× pay) as a leave type. Balances never hold WFH (no quota), so only pulse_leaves changes.
DO $$
BEGIN
  IF to_regclass('pulse_leaves') IS NOT NULL AND NOT EXISTS (
       SELECT 1 FROM pg_constraint WHERE conname = 'pulse_leaves_leave_type_check' AND pg_get_constraintdef(oid) LIKE '%WFH%') THEN
    ALTER TABLE pulse_leaves DROP CONSTRAINT IF EXISTS pulse_leaves_leave_type_check;
    ALTER TABLE pulse_leaves ADD CONSTRAINT pulse_leaves_leave_type_check CHECK (leave_type = ANY (ARRAY['CL'::text, 'SL'::text, 'EL'::text, 'CO'::text, 'LWP'::text, 'WFH'::text])) NOT VALID;
    ALTER TABLE pulse_leaves VALIDATE CONSTRAINT pulse_leaves_leave_type_check;
  END IF;
END $$;
