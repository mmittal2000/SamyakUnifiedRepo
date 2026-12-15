-- v12.1.49 (Gate 167) — Bolna AI 4-Desk Calling Engine + Option 1 Recorded Click-to-Call.
-- Schema + seed only. NO BEGIN / COMMIT here (the 001_DRYRUN / 001_APPLY wrappers own the transaction)
-- and NO probe / smoke rows (those live only inside the dry-run's rolled-back sub-transaction).
-- Every statement is idempotent (IF NOT EXISTS / OR REPLACE / ON CONFLICT DO NOTHING).

-- ---------------------------------------------------------------------------
-- 1. Per-desk configuration (4 verified Bolna agents)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS samyak_v12149_bolna_desks (
  desk_key           VARCHAR(24) PRIMARY KEY CHECK (desk_key IN ('franchise', 'student_lead', 'student_alumni', 'student_support')),
  persona_name       VARCHAR(40) NOT NULL,
  agent_id           VARCHAR(128) NOT NULL CHECK (agent_id ~ '^[0-9a-f-]{36}$'),
  caller_number      VARCHAR(20) NOT NULL DEFAULT '',
  transfer_target    VARCHAR(20) NOT NULL DEFAULT '',
  scope              VARCHAR(16) NOT NULL CHECK (scope IN ('FRANCHISE', 'BRAND_OWNED', 'ALL')),
  enabled            BOOLEAN NOT NULL DEFAULT FALSE,
  autopilot_enabled  BOOLEAN NOT NULL DEFAULT FALSE,
  daily_cap          INT NOT NULL DEFAULT 50 CHECK (daily_cap BETWEEN 1 AND 2000),
  window_start_ist   VARCHAR(5) NOT NULL DEFAULT '10:00' CHECK (window_start_ist ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  window_end_ist     VARCHAR(5) NOT NULL DEFAULT '19:30' CHECK (window_end_ist ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  updated_by         VARCHAR(160) NOT NULL DEFAULT '',
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT bolna_desks_caller_format CHECK (caller_number = '' OR caller_number ~ '^\+91[6-9][0-9]{9}$'),
  -- Student desks may NEVER dial from the Franchise number or the Franchise WhatsApp 74138.10777.
  CONSTRAINT bolna_desks_student_not_franchise_number CHECK (
    desk_key = 'franchise' OR right(regexp_replace(caller_number, '[^0-9]', '', 'g'), 10) NOT IN ('7965862944', '7413810777')),
  CONSTRAINT bolna_desks_scope_matches CHECK (
    (desk_key = 'franchise' AND scope = 'FRANCHISE') OR (desk_key IN ('student_lead', 'student_alumni') AND scope = 'BRAND_OWNED')
    OR (desk_key = 'student_support' AND scope = 'ALL')),
  CONSTRAINT bolna_desks_window_order CHECK (window_start_ist < window_end_ist)
);

-- Franchise desk keeps the live on/off state of the v12.1.38 config; the three student desks start PAUSED.
INSERT INTO samyak_v12149_bolna_desks (desk_key, persona_name, agent_id, caller_number, transfer_target, scope, enabled, updated_by)
VALUES
  ('franchise', 'Priya', 'e0e8596b-45ea-4456-910c-a44252534161', '+917965862944', '+917413889911', 'FRANCHISE',
     COALESCE((SELECT enabled FROM samyak_v12138_bolna_config WHERE cfg_key = 'DEFAULT'), FALSE), 'SEED_V12149'),
  ('student_lead', 'Riya', '584e8aea-c204-40d0-8eec-6b74ae85d030', '', '', 'BRAND_OWNED', FALSE, 'SEED_V12149'),
  ('student_alumni', 'Meera', '135916e5-251c-4f6c-9a93-ef21958e6574', '', '', 'BRAND_OWNED', FALSE, 'SEED_V12149'),
  ('student_support', 'Ananya', '6562f182-4d19-40b6-8627-9576376bd22b', '', '', 'ALL', FALSE, 'SEED_V12149')
ON CONFLICT (desk_key) DO NOTHING;

-- ---------------------------------------------------------------------------
-- 2. Call log: desk routing + linked entity + AI fields (existing columns kept)
-- ---------------------------------------------------------------------------
ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS desk VARCHAR(24) NOT NULL DEFAULT 'franchise';
ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS agent_id VARCHAR(128) DEFAULT '';
ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS recording_url TEXT DEFAULT '';
ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS transcript TEXT DEFAULT '';
ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS extracted_json JSONB DEFAULT '{}'::jsonb;
ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS duration_sec INT DEFAULT 0;
ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS call_summary TEXT NOT NULL DEFAULT '';
ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS call_status VARCHAR(40) NOT NULL DEFAULT '';
ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS linked_entity_type VARCHAR(32) NOT NULL DEFAULT '';
ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS linked_entity_id VARCHAR(80) NOT NULL DEFAULT '';
ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS ai_tag VARCHAR(60) NOT NULL DEFAULT '';
ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS mood VARCHAR(40) NOT NULL DEFAULT '';
ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS purpose VARCHAR(60) NOT NULL DEFAULT '';
ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS attempt_no INT NOT NULL DEFAULT 1;
ALTER TABLE samyak_v12138_bolna_calls ADD COLUMN IF NOT EXISTS followup_ref VARCHAR(80) NOT NULL DEFAULT '';
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bolna_calls_desk_v12149') THEN
    ALTER TABLE samyak_v12138_bolna_calls ADD CONSTRAINT bolna_calls_desk_v12149
      CHECK (desk IN ('franchise', 'student_lead', 'student_alumni', 'student_support')) NOT VALID;
  END IF;
END $$;
CREATE INDEX IF NOT EXISTS idx_v12149_bolna_calls_desk_day ON samyak_v12138_bolna_calls (desk, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_v12149_bolna_calls_entity ON samyak_v12138_bolna_calls (linked_entity_type, linked_entity_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_v12149_bolna_calls_exec ON samyak_v12138_bolna_calls (bolna_execution_id);
CREATE INDEX IF NOT EXISTS idx_v12149_bolna_calls_mob_desk ON samyak_v12138_bolna_calls (mobile_10, desk, created_at DESC);

ALTER TABLE samyak_v12138_bolna_batches ADD COLUMN IF NOT EXISTS desk VARCHAR(24) NOT NULL DEFAULT 'franchise';

-- ---------------------------------------------------------------------------
-- 3. Talk attribution: the v12.1.46 Bolna trigger only ever speaks for the Franchise desk (Priya),
--    and the retail timeline trigger names the AI agent that actually called (AI Riya / AI Meera).
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.samyak_v12146_bolna_talk()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
DECLARE ts TIMESTAMPTZ; lid TEXT;
BEGIN
  IF COALESCE(NEW.desk, 'franchise') <> 'franchise' THEN RETURN NEW; END IF; -- v12.1.49: student / support desks never touch Franchise leads
  IF UPPER(COALESCE(NEW.status,'')) <> 'COMPLETED' THEN RETURN NEW; END IF;
  IF TG_OP = 'UPDATE' AND UPPER(COALESCE(OLD.status,'')) = 'COMPLETED'
     AND COALESCE(OLD.lead_temperature,'') = COALESCE(NEW.lead_temperature,'')
     AND COALESCE(OLD.summary,'') = COALESCE(NEW.summary,'') THEN RETURN NEW; END IF;
  ts := COALESCE(NEW.updated_at, NOW());
  UPDATE franchise_b2b_leads_v854 f
     SET last_talked_at = ts, last_talked_channel = 'ai_call', last_talked_by = 'AI Priya', last_talked_by_email = '',
         last_talked_summary = LEFT(regexp_replace(COALESCE(NULLIF(NEW.summary,''), NEW.next_action, 'AI call completed'), '\s+', ' ', 'g'), 220),
         last_talked_temp = NULLIF(UPPER(TRIM(COALESCE(NEW.lead_temperature,''))), ''),
         first_response_at = CASE WHEN f.first_response_at IS NULL OR ts < f.first_response_at THEN ts ELSE f.first_response_at END
   WHERE (f.lead_id = NEW.lead_id OR (COALESCE(NEW.lead_id,'') = '' AND f.mobile_10 = NEW.mobile_10))
     AND (f.last_talked_at IS NULL OR ts >= f.last_talked_at)
  RETURNING f.lead_id INTO lid;
  IF lid IS NOT NULL THEN
    INSERT INTO samyak_v12146_talk_events (lead_kind, lead_id, channel, actor_name, outcome, occurred_at, source)
    VALUES ('FRANCHISE', lid, 'ai_call', 'AI Priya', COALESCE(UPPER(NEW.lead_temperature),''), ts, 'bolna');
  END IF;
  RETURN NEW;
END $function$;

CREATE OR REPLACE FUNCTION public.samyak_v12146_retail_timeline_talk()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
DECLARE ch TEXT; who TEXT; ts TIMESTAMPTZ; outc TEXT;
BEGIN
  ch := samyak_v12146_retail_channel(NEW.event_type, NEW.channel);
  IF ch IS NULL THEN RETURN NEW; END IF;
  ts := COALESCE(NEW.created_at, NOW());
  -- v12.1.49: an AI call is credited to the agent that made it ("AI Riya", "AI Meera"); legacy rows stay "AI Priya".
  who := CASE WHEN ch = 'ai_call' THEN CASE WHEN TRIM(COALESCE(NEW.actor_name,'')) ~ '^AI [A-Z][a-z]{1,20}$' THEN TRIM(NEW.actor_name) ELSE 'AI Priya' END
              ELSE LEFT(COALESCE(NULLIF(TRIM(NEW.actor_name),''), 'Team'), 80) END;
  outc := CASE WHEN UPPER(COALESCE(NEW.event_type,'')) IN ('QUICK_OUTCOME_V12146','VISIT_FIXED') THEN UPPER(COALESCE(NEW.meta_json->>'outcome','')) ELSE '' END;
  UPDATE mumbai_leados_leads_v530 l
     SET last_talked_at = ts,
         last_talked_channel = ch,
         last_talked_by = who,
         last_talked_by_email = CASE WHEN ch = 'ai_call' THEN '' ELSE LOWER(COALESCE(NULLIF(TRIM(NEW.actor_email),''), '')) END,
         last_talked_summary = LEFT(regexp_replace(COALESCE(NULLIF(NEW.detail,''), NEW.title, ''), '\s+', ' ', 'g'), 220),
         first_response_at = CASE WHEN ch IN ('call','ai_call','whatsapp') AND (l.first_response_at IS NULL OR ts < l.first_response_at) THEN ts ELSE l.first_response_at END
   WHERE l.lead_id = NEW.lead_id AND (l.last_talked_at IS NULL OR ts >= l.last_talked_at);
  INSERT INTO samyak_v12146_talk_events (lead_kind, lead_id, channel, actor_name, actor_email, outcome, occurred_at, source)
  VALUES ('RETAIL', NEW.lead_id, ch, who, LOWER(COALESCE(NEW.actor_email,'')), COALESCE(outc,''), ts, 'timeline');
  RETURN NEW;
END $function$;

-- ---------------------------------------------------------------------------
-- 4. Option 1 — recorded human click-to-call (provider-agnostic log; recording stays at the provider URL)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS samyak_v12149_human_calls (
  call_id             VARCHAR(40) PRIMARY KEY,
  provider            VARCHAR(20) NOT NULL CHECK (provider IN ('exotel', 'tatatele', 'vobiz')),
  provider_call_id    VARCHAR(120) NOT NULL DEFAULT '',
  ticket_id           VARCHAR(40) NOT NULL DEFAULT '',
  linked_entity_type  VARCHAR(32) NOT NULL DEFAULT '',
  linked_entity_id    VARCHAR(80) NOT NULL DEFAULT '',
  agent_email         VARCHAR(160) NOT NULL,
  agent_mobile_last4  VARCHAR(4) NOT NULL DEFAULT '',
  customer_mobile_10  VARCHAR(10) NOT NULL CHECK (customer_mobile_10 ~ '^[6-9][0-9]{9}$'),
  status              VARCHAR(40) NOT NULL DEFAULT 'REQUESTED',
  duration_sec        INT NOT NULL DEFAULT 0 CHECK (duration_sec >= 0),
  recording_url       TEXT NOT NULL DEFAULT '' CHECK (recording_url = '' OR recording_url ~* '^https://'),
  raw_payload_json    JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_v12149_human_calls_ticket ON samyak_v12149_human_calls (ticket_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_v12149_human_calls_provider_id ON samyak_v12149_human_calls (provider, provider_call_id);

-- 5. Inbound lookup speed: the franchise alt-mobile match was a sequential scan (~23 ms on 8,251 rows).
CREATE INDEX IF NOT EXISTS idx_v12149_fb2b_alt_mobile ON franchise_b2b_leads_v854 (alt_mobile);
