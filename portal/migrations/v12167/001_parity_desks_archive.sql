-- v12.1.67 (Gate 186) — schema step (idempotent, harmless on its own; the release APPLY commits it first).
-- No ALTER on hot tables; three small new tables only.

CREATE TABLE IF NOT EXISTS samyak_v12167_settings (
  setting_key TEXT PRIMARY KEY,
  value_json  JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_by  TEXT NOT NULL DEFAULT '',
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Feedback (< 3/5) and GMB (< 4★) desks: first time an item was seen (48 h escalation clock) + resolution.
CREATE TABLE IF NOT EXISTS samyak_v12167_desk_items (
  desk          TEXT NOT NULL,
  item_key      TEXT NOT NULL,
  first_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status        TEXT NOT NULL DEFAULT 'OPEN',
  escalated_to  TEXT,
  escalated_at  TIMESTAMPTZ,
  resolved_by   TEXT,
  resolved_at   TIMESTAMPTZ,
  note          TEXT,
  PRIMARY KEY (desk, item_key)
);

-- Soft-archive audit: the full row as it was, before it left an active queue (zero hard deletes).
CREATE TABLE IF NOT EXISTS samyak_v12167_archive_audit (
  id           BIGSERIAL PRIMARY KEY,
  source_table TEXT NOT NULL,
  source_key   TEXT NOT NULL,
  row_json     JSONB NOT NULL,
  reason       TEXT NOT NULL DEFAULT '',
  archived_by  TEXT NOT NULL DEFAULT '',
  archived_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (source_table, source_key)
);
