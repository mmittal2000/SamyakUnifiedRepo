-- v12.1.69 (Gate 188) — additive schema (6 new tables; no ALTER on a live table). Idempotent.
-- The engine creates the same tables on first use; the CMD release run (POST /api/v12169/admin/release/run) applies this
-- schema plus the data steps below in one transaction (DRY_RUN rolls back, APPLY commits).

CREATE TABLE IF NOT EXISTS samyak_v12169_settings (
  setting_key TEXT PRIMARY KEY, value_json JSONB NOT NULL DEFAULT '{}'::jsonb, updated_by TEXT NOT NULL DEFAULT '', updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW());

CREATE TABLE IF NOT EXISTS bolna_taught_qa (
  id BIGSERIAL PRIMARY KEY, desk TEXT NOT NULL, agent_id TEXT NOT NULL DEFAULT '', question TEXT NOT NULL, ideal_reply TEXT NOT NULL,
  lang TEXT NOT NULL DEFAULT 'hi', source_feedback_id BIGINT, taught_by_name TEXT NOT NULL DEFAULT '', taught_by_email TEXT NOT NULL DEFAULT '',
  active BOOLEAN NOT NULL DEFAULT TRUE, deleted_by TEXT NOT NULL DEFAULT '', deleted_at TIMESTAMPTZ, synced_at TIMESTAMPTZ, synced_by TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW());

CREATE INDEX IF NOT EXISTS idx_v12169_taught_desk ON bolna_taught_qa (desk, active, created_at DESC);

CREATE TABLE IF NOT EXISTS bolna_agent_feedback (
  id BIGSERIAL PRIMARY KEY, desk TEXT NOT NULL, agent_id TEXT NOT NULL DEFAULT '', session_id TEXT NOT NULL DEFAULT '', turn_no INT NOT NULL DEFAULT 0,
  user_text TEXT NOT NULL DEFAULT '', agent_reply TEXT NOT NULL DEFAULT '', verdict TEXT NOT NULL CHECK (verdict IN ('GOOD', 'NEEDS_FIX')),
  issue_tag TEXT NOT NULL DEFAULT '', note TEXT NOT NULL DEFAULT '', taught_qa_id BIGINT, tester_name TEXT NOT NULL DEFAULT '', tester_email TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW());

CREATE INDEX IF NOT EXISTS idx_v12169_agent_feedback ON bolna_agent_feedback (desk, created_at DESC);

CREATE TABLE IF NOT EXISTS samyak_v12169_ai_call_locks (
  user_email TEXT PRIMARY KEY, user_name TEXT NOT NULL DEFAULT '', desk TEXT NOT NULL DEFAULT '', ref TEXT NOT NULL DEFAULT '',
  acquired_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), expires_at TIMESTAMPTZ NOT NULL);

CREATE TABLE IF NOT EXISTS kanha_proactive_followups (
  id BIGSERIAL PRIMARY KEY, followup_key TEXT NOT NULL UNIQUE, recipient_email TEXT NOT NULL, recipient_name TEXT NOT NULL DEFAULT '',
  source_type TEXT NOT NULL DEFAULT '', source_ref TEXT NOT NULL DEFAULT '', title TEXT NOT NULL DEFAULT '', summary TEXT NOT NULL DEFAULT '',
  open_link TEXT NOT NULL DEFAULT '', email_outbox_id BIGINT, status TEXT NOT NULL DEFAULT 'PENDING', shown_at TIMESTAMPTZ, dismissed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW());

CREATE INDEX IF NOT EXISTS idx_v12169_followups_recipient ON kanha_proactive_followups (recipient_email, status, created_at DESC);

CREATE TABLE IF NOT EXISTS samyak_v12169_flag_reroutes (
  task_id TEXT PRIMARY KEY, from_email TEXT NOT NULL DEFAULT '', from_name TEXT NOT NULL DEFAULT '', to_email TEXT NOT NULL, to_name TEXT NOT NULL DEFAULT '',
  rule TEXT NOT NULL DEFAULT '', rerouted_by TEXT NOT NULL DEFAULT '', rerouted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), undone_at TIMESTAMPTZ);

-- Data steps (release run, same transaction):
--   UPDATE samyak_v12149_bolna_desks SET autopilot_enabled = FALSE WHERE autopilot_enabled;          -- Auto-Pilot OFF by default
--   INSERT INTO samyak_v12169_settings (setting_key, value_json) VALUES ('bolna_bulk_autopilot', '{"paused":true}') ON CONFLICT DO NOTHING;
-- After COMMIT: open FLG-FAC-* trainer flags on the CMD e-mail are re-routed (audited in samyak_v12169_flag_reroutes, undo-able).
