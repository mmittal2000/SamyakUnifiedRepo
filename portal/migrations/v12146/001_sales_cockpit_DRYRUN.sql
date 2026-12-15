-- ============================================================================
-- SAMYAK ONE PORTAL v12.1.46 — Unified Sales & Leads Cockpit (Gate 164)
-- 001: "Who Talked Last" columns + triggers, insert-only talk-event log,
--      smart-sort / smart-view / source-funnel indexes, people_public_enrichment
--      extension, enrichment kill-switch config.
-- DRY RUN: ends with ROLLBACK. Live apply only after CMD replies COMMIT
-- (scratch copy with the last line ROLLBACK; -> COMMIT;, deleted after use).
-- Idempotent: ADD COLUMN IF NOT EXISTS / CREATE INDEX IF NOT EXISTS /
-- CREATE OR REPLACE FUNCTION / DROP TRIGGER IF EXISTS.
-- Never touches updated_at / assigned_at / stage / owner of existing rows; the
-- backfill writes ONLY the new last_talked_* / first_response_at columns.
-- ============================================================================
\set ON_ERROR_STOP on
BEGIN;
SET LOCAL statement_timeout = '180s';
SET LOCAL lock_timeout = '15s';

-- ---------------------------------------------------------------- BEFORE ----
SELECT 'BEFORE' AS phase,
  (SELECT COUNT(*) FROM franchise_b2b_leads_v854) AS franchise_leads,
  (SELECT COUNT(*) FROM mumbai_leados_leads_v530) AS retail_leads,
  (SELECT COUNT(*) FROM mumbai_leados_timeline_v530) AS retail_timeline_rows,
  (SELECT COUNT(*) FROM samyak_v12138_bolna_calls) AS bolna_calls,
  (SELECT COUNT(*) FROM samyak_wa_10777_messages_v1048) AS wa_10777_msgs,
  (SELECT COUNT(*) FROM people_public_enrichment) AS enrichment_rows,
  (SELECT COUNT(*) FROM information_schema.columns WHERE table_name = 'franchise_b2b_leads_v854' AND column_name LIKE 'last_talked%') AS fran_last_talked_cols,
  (SELECT COUNT(*) FROM information_schema.columns WHERE table_name = 'people_public_enrichment') AS ppe_cols,
  (SELECT MAX(updated_at) FROM franchise_b2b_leads_v854) AS fran_max_updated_at,
  (SELECT MAX(updated_at) FROM mumbai_leados_leads_v530) AS retail_max_updated_at;

CREATE TEMP TABLE _v12146_before ON COMMIT DROP AS
  SELECT 'F' AS k, lead_id, updated_at, stage, owner_email FROM franchise_b2b_leads_v854
  UNION ALL
  SELECT 'R', lead_id, updated_at, stage, owner_email FROM mumbai_leados_leads_v530;

-- ------------------------------------------------- A. last_talked columns ----
ALTER TABLE franchise_b2b_leads_v854
  ADD COLUMN IF NOT EXISTS last_talked_by        TEXT,
  ADD COLUMN IF NOT EXISTS last_talked_by_email  TEXT,
  ADD COLUMN IF NOT EXISTS last_talked_at        TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS last_talked_channel   TEXT,
  ADD COLUMN IF NOT EXISTS last_talked_summary   TEXT,
  ADD COLUMN IF NOT EXISTS last_talked_temp      TEXT,
  ADD COLUMN IF NOT EXISTS first_response_at     TIMESTAMPTZ;

ALTER TABLE mumbai_leados_leads_v530
  ADD COLUMN IF NOT EXISTS last_talked_by        TEXT,
  ADD COLUMN IF NOT EXISTS last_talked_by_email  TEXT,
  ADD COLUMN IF NOT EXISTS last_talked_at        TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS last_talked_channel   TEXT,
  ADD COLUMN IF NOT EXISTS last_talked_summary   TEXT,
  ADD COLUMN IF NOT EXISTS last_talked_temp      TEXT,
  ADD COLUMN IF NOT EXISTS first_response_at     TIMESTAMPTZ;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_v12146_fran_talk_channel') THEN
    ALTER TABLE franchise_b2b_leads_v854 ADD CONSTRAINT chk_v12146_fran_talk_channel
      CHECK (last_talked_channel IS NULL OR last_talked_channel IN ('call','whatsapp','note','ai_call'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_v12146_retail_talk_channel') THEN
    ALTER TABLE mumbai_leados_leads_v530 ADD CONSTRAINT chk_v12146_retail_talk_channel
      CHECK (last_talked_channel IS NULL OR last_talked_channel IN ('call','whatsapp','note','ai_call'));
  END IF;
END $$;

-- --------------------------------------- B. insert-only talk-event log ----
CREATE TABLE IF NOT EXISTS samyak_v12146_talk_events (
  event_id     BIGSERIAL PRIMARY KEY,
  lead_kind    TEXT NOT NULL CHECK (lead_kind IN ('FRANCHISE','RETAIL')),
  lead_id      TEXT NOT NULL,
  channel      TEXT NOT NULL CHECK (channel IN ('call','whatsapp','note','ai_call','stage')),
  actor_name   TEXT NOT NULL DEFAULT '',
  actor_email  TEXT NOT NULL DEFAULT '',
  outcome      TEXT NOT NULL DEFAULT '',
  occurred_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  source       TEXT NOT NULL DEFAULT '',
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_v12146_talk_events_at       ON samyak_v12146_talk_events (occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_v12146_talk_events_actor_at ON samyak_v12146_talk_events (LOWER(actor_name), occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_v12146_talk_events_email_at ON samyak_v12146_talk_events (LOWER(actor_email), occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_v12146_talk_events_lead     ON samyak_v12146_talk_events (lead_kind, lead_id, occurred_at DESC);

CREATE OR REPLACE FUNCTION samyak_v12146_talk_events_insert_only() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'samyak_v12146_talk_events is insert-only (% blocked)', TG_OP USING ERRCODE = '42501';
END $$;
DROP TRIGGER IF EXISTS trg_v12146_talk_events_insert_only ON samyak_v12146_talk_events;
CREATE TRIGGER trg_v12146_talk_events_insert_only BEFORE UPDATE OR DELETE ON samyak_v12146_talk_events
  FOR EACH ROW EXECUTE FUNCTION samyak_v12146_talk_events_insert_only();

-- ------------------------------------------------------ C. helper funcs ----
-- Parses timeline "ts" strings ('YYYY-MM-DD HH:MI[:SS] IST', ISO with offset / Z, 'YYYY-MM-DD').
CREATE OR REPLACE FUNCTION samyak_v12146_parse_ist(t TEXT) RETURNS TIMESTAMPTZ LANGUAGE plpgsql STABLE AS $$
DECLARE s TEXT := btrim(COALESCE(t, ''));
DECLARE out_ts TIMESTAMPTZ;
BEGIN
  IF s = '' THEN RETURN NULL; END IF;
  IF s ~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})$' THEN
    out_ts := s::timestamptz;
  ELSIF s ~ '^\d{4}-\d{2}-\d{2}[ T]\d{1,2}:\d{2}' THEN
    out_ts := (substring(s FROM '^(\d{4}-\d{2}-\d{2}[ T]\d{1,2}:\d{2}(?::\d{2})?)')::timestamp AT TIME ZONE 'Asia/Kolkata');
  ELSIF s ~ '^\d{4}-\d{2}-\d{2}$' THEN
    out_ts := (s::date::timestamp AT TIME ZONE 'Asia/Kolkata');
  ELSE
    RETURN NULL;
  END IF;
  IF out_ts > NOW() + INTERVAL '1 day' OR out_ts < TIMESTAMPTZ '2015-01-01' THEN RETURN NULL; END IF;
  RETURN out_ts;
EXCEPTION WHEN others THEN RETURN NULL;
END $$;

-- Follow-up date text ('YYYY-MM-DD[ HH:MI]' or 'DD-Mon-YYYY') → date; NULL when unparseable.
-- Pure SQL + no EXCEPTION block → inlined by the planner (no per-row subtransaction); invalid days clamp to month end.
CREATE OR REPLACE FUNCTION samyak_v12146_fu_date(t TEXT) RETURNS DATE LANGUAGE sql IMMUTABLE PARALLEL SAFE AS $$
  SELECT CASE
    WHEN t ~ '^(20[0-9]{2})-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])' THEN
      make_date(substr(t, 1, 4)::int, substr(t, 6, 2)::int, 1)
        + (LEAST(substr(t, 9, 2)::int, EXTRACT(DAY FROM (make_date(substr(t, 1, 4)::int, substr(t, 6, 2)::int, 1) + INTERVAL '1 month - 1 day'))::int) - 1)
    WHEN t ~* '^(0?[1-9]|[12][0-9]|3[01])-(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)-20[0-9]{2}' THEN
      make_date(substr(split_part(t, '-', 3), 1, 4)::int, (strpos('janfebmaraprmayjunjulaugsepoctnovdec', LOWER(split_part(t, '-', 2))) + 2) / 3, 1)
        + (LEAST(split_part(t, '-', 1)::int, EXTRACT(DAY FROM (make_date(substr(split_part(t, '-', 3), 1, 4)::int, (strpos('janfebmaraprmayjunjulaugsepoctnovdec', LOWER(split_part(t, '-', 2))) + 2) / 3, 1) + INTERVAL '1 month - 1 day'))::int) - 1)
    ELSE NULL END
$$;

-- Franchise timeline event type → talk channel (NULL = not a conversation).
CREATE OR REPLACE FUNCTION samyak_v12146_fran_channel(ev_type TEXT, actor TEXT, note TEXT) RETURNS TEXT LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE
    WHEN UPPER(COALESCE(ev_type,'')) IN ('BOLNA_AI_CALL') THEN 'ai_call'
    WHEN UPPER(COALESCE(ev_type,'')) IN ('OUTBOUND_CALL','INBOUND_CALL','CALL_DISPOSITION','FOLLOWUP_LOG','QUICK_OUTCOME_V12146') THEN 'call'
    WHEN UPPER(COALESCE(ev_type,'')) IN ('WHATSAPP_INBOUND','WHATSAPP_OUTBOUND','COLLATERAL_SHARED','PROPOSAL_SHARED_ZERO_METS') THEN 'whatsapp'
    WHEN UPPER(COALESCE(ev_type,'')) = 'COMMUNICATION_SENT' AND COALESCE(note,'') ~* 'whats' THEN 'whatsapp'
    WHEN UPPER(COALESCE(ev_type,'')) = 'MERITTO_NOTE' AND COALESCE(actor,'') ~* 'whatsapp' THEN 'whatsapp'
    WHEN UPPER(COALESCE(ev_type,'')) IN ('MERITTO_NOTE','HISTORICAL_NOTE','MEETING_LOGGED','STAGE_UPDATE','STAGE_CHANGE','NOTE_ADDED') THEN 'note'
    ELSE NULL END
$$;

-- Retail timeline (event_type, channel) → talk channel.
CREATE OR REPLACE FUNCTION samyak_v12146_retail_channel(ev_type TEXT, ch TEXT) RETURNS TEXT LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE
    WHEN UPPER(COALESCE(ev_type,'')) IN ('LEAD_CREATED','RE_ENQUIRY_MERGED','LEAD_IMPORTED','OWNER_ASSIGNED') THEN NULL
    WHEN UPPER(COALESCE(ch,'')) ~ 'VOICE_AI' OR UPPER(COALESCE(ev_type,'')) ~ 'VOICE_AI' THEN 'ai_call'
    WHEN UPPER(COALESCE(ch,'')) ~ '(PHONE|CALL|IVR|MYOPERATOR)' OR UPPER(COALESCE(ev_type,'')) ~ 'CALL' THEN 'call'
    WHEN UPPER(COALESCE(ch,'')) ~ 'WHATSAPP' OR UPPER(COALESCE(ev_type,'')) ~ 'WHATSAPP' THEN 'whatsapp'
    WHEN UPPER(COALESCE(ev_type,'')) IN ('COUNSELOR_NOTE','STAGE_PROGRESSION','FEE_QUOTED','NOTE_ADDED','QUICK_OUTCOME_V12146','VISIT_FIXED') THEN 'note'
    ELSE NULL END
$$;

-- Actor name → staff email (best effort; 'JP - ' prefixes stripped).
CREATE OR REPLACE FUNCTION samyak_v12146_actor_email(actor TEXT) RETURNS TEXT LANGUAGE sql STABLE AS $$
  SELECT COALESCE((
    SELECT LOWER(su.email) FROM staff_users su
     WHERE COALESCE(su.is_active, TRUE)
       AND LOWER(TRIM(su.full_name)) = LOWER(TRIM(regexp_replace(COALESCE(actor,''), '^[A-Za-z]{1,4}\s*-\s*', '')))
     ORDER BY su.updated_at DESC NULLS LAST LIMIT 1), '')
$$;

-- ------------------------------ D. franchise: timeline → last_talked trigger ----
CREATE OR REPLACE FUNCTION samyak_v12146_fran_last_talk() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE e JSONB; ch TEXT; ts TIMESTAMPTZ; best_ts TIMESTAMPTZ; best JSONB; best_ch TEXT; first_ts TIMESTAMPTZ; outc TEXT;
BEGIN
  -- New leads never disappear: server NOW() + normalised owner e-mail on insert.
  IF TG_OP = 'INSERT' THEN
    NEW.created_at := COALESCE(NEW.created_at, NOW());
    IF COALESCE(TRIM(NEW.owner_email), '') <> '' THEN
      NEW.assigned_at := COALESCE(NEW.assigned_at, NOW());
    END IF;
  END IF;
  IF NEW.owner_email IS NOT NULL THEN NEW.owner_email := LOWER(TRIM(NEW.owner_email)); END IF;

  IF TG_OP = 'INSERT' OR NEW.timeline_json IS DISTINCT FROM OLD.timeline_json THEN
    FOR e IN SELECT x FROM jsonb_array_elements(CASE WHEN jsonb_typeof(NEW.timeline_json) = 'array' THEN NEW.timeline_json ELSE '[]'::jsonb END) x LOOP
      ch := samyak_v12146_fran_channel(e->>'type', e->>'actor', e->>'note');
      IF ch IS NULL THEN CONTINUE; END IF;
      ts := samyak_v12146_parse_ist(e->>'ts');
      IF ts IS NULL THEN CONTINUE; END IF;
      IF best_ts IS NULL OR ts > best_ts THEN best_ts := ts; best := e; best_ch := ch; END IF;
      IF ch IN ('call','ai_call','whatsapp') AND COALESCE(e->>'type','') <> 'WHATSAPP_INBOUND' AND (first_ts IS NULL OR ts < first_ts) THEN first_ts := ts; END IF;
    END LOOP;
    IF best_ts IS NOT NULL AND (NEW.last_talked_at IS NULL OR best_ts > NEW.last_talked_at) THEN
      NEW.last_talked_at      := best_ts;
      NEW.last_talked_channel := best_ch;
      NEW.last_talked_by      := CASE WHEN best_ch = 'ai_call' THEN 'AI Priya'
                                      WHEN COALESCE(best->>'type','') = 'WHATSAPP_INBOUND' THEN 'Lead replied'
                                      ELSE LEFT(COALESCE(NULLIF(TRIM(best->>'actor'),''), 'Team'), 80) END;
      NEW.last_talked_by_email := CASE WHEN best_ch = 'ai_call' THEN '' ELSE samyak_v12146_actor_email(best->>'actor') END;
      NEW.last_talked_summary := LEFT(regexp_replace(COALESCE(best->>'note',''), '\s+', ' ', 'g'), 220);
      IF TG_OP = 'UPDATE' AND (OLD.last_talked_at IS NULL OR best_ts > OLD.last_talked_at) THEN
        outc := CASE WHEN UPPER(COALESCE(best->>'type','')) = 'QUICK_OUTCOME_V12146' THEN UPPER(regexp_replace(COALESCE(best->>'subStage',''), '[^A-Za-z]+', '_', 'g')) ELSE '' END;
        INSERT INTO samyak_v12146_talk_events (lead_kind, lead_id, channel, actor_name, actor_email, outcome, occurred_at, source)
        VALUES ('FRANCHISE', NEW.lead_id, best_ch, NEW.last_talked_by, COALESCE(NEW.last_talked_by_email,''), COALESCE(outc,''), best_ts, 'timeline');
      END IF;
    END IF;
    IF first_ts IS NOT NULL AND (NEW.first_response_at IS NULL OR first_ts < NEW.first_response_at) THEN
      NEW.first_response_at := first_ts;
    END IF;
  END IF;

  IF TG_OP = 'UPDATE' AND NEW.stage = 'DealDone' AND COALESCE(OLD.stage,'') <> 'DealDone' THEN
    INSERT INTO samyak_v12146_talk_events (lead_kind, lead_id, channel, actor_name, actor_email, outcome, occurred_at, source)
    VALUES ('FRANCHISE', NEW.lead_id, 'stage', COALESCE(NULLIF(NEW.owner_name,''),'Team'), COALESCE(NEW.owner_email,''), 'CONVERTED', NOW(), 'stage');
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_v12146_fran_last_talk ON franchise_b2b_leads_v854;
CREATE TRIGGER trg_v12146_fran_last_talk BEFORE INSERT OR UPDATE ON franchise_b2b_leads_v854
  FOR EACH ROW EXECUTE FUNCTION samyak_v12146_fran_last_talk();

-- ------------------------------ E. retail: timeline insert → last_talked ----
CREATE OR REPLACE FUNCTION samyak_v12146_retail_timeline_talk() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE ch TEXT; who TEXT; ts TIMESTAMPTZ; outc TEXT;
BEGIN
  ch := samyak_v12146_retail_channel(NEW.event_type, NEW.channel);
  IF ch IS NULL THEN RETURN NEW; END IF;
  ts := COALESCE(NEW.created_at, NOW());
  who := CASE WHEN ch = 'ai_call' THEN 'AI Priya' ELSE LEFT(COALESCE(NULLIF(TRIM(NEW.actor_name),''), 'Team'), 80) END;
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
END $$;
DROP TRIGGER IF EXISTS trg_v12146_retail_timeline_talk ON mumbai_leados_timeline_v530;
CREATE TRIGGER trg_v12146_retail_timeline_talk AFTER INSERT ON mumbai_leados_timeline_v530
  FOR EACH ROW EXECUTE FUNCTION samyak_v12146_retail_timeline_talk();

CREATE OR REPLACE FUNCTION samyak_v12146_retail_lead_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN NEW.created_at := COALESCE(NEW.created_at, NOW()); END IF;
  IF NEW.owner_email IS NOT NULL THEN NEW.owner_email := LOWER(TRIM(NEW.owner_email)); END IF;
  IF TG_OP = 'UPDATE' AND (COALESCE(NEW.converted_enrol_id,'') <> '' AND COALESCE(OLD.converted_enrol_id,'') = '') THEN
    INSERT INTO samyak_v12146_talk_events (lead_kind, lead_id, channel, actor_name, actor_email, outcome, occurred_at, source)
    VALUES ('RETAIL', NEW.lead_id, 'stage', COALESCE(NULLIF(NEW.counselor_name,''),'Team'), COALESCE(NEW.owner_email,''), 'CONVERTED', NOW(), 'stage');
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_v12146_retail_lead_guard ON mumbai_leados_leads_v530;
CREATE TRIGGER trg_v12146_retail_lead_guard BEFORE INSERT OR UPDATE ON mumbai_leados_leads_v530
  FOR EACH ROW EXECUTE FUNCTION samyak_v12146_retail_lead_guard();

-- --------------------------------------- F. Bolna AI Priya → franchise ----
CREATE OR REPLACE FUNCTION samyak_v12146_bolna_talk() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE ts TIMESTAMPTZ; lid TEXT;
BEGIN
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
END $$;
DROP TRIGGER IF EXISTS trg_v12146_bolna_talk ON samyak_v12138_bolna_calls;
CREATE TRIGGER trg_v12146_bolna_talk AFTER INSERT OR UPDATE ON samyak_v12138_bolna_calls
  FOR EACH ROW EXECUTE FUNCTION samyak_v12146_bolna_talk();

-- ----------------------------------------- G. WhatsApp 10777 → franchise ----
CREATE OR REPLACE FUNCTION samyak_v12146_wa10777_talk() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE ts TIMESTAMPTZ; who TEXT; lid TEXT; inbound BOOLEAN;
BEGIN
  IF COALESCE(NEW.mobile_10,'') = '' THEN RETURN NEW; END IF;
  inbound := UPPER(COALESCE(NEW.direction,'')) IN ('IN','INBOUND','RECEIVED');
  ts := COALESCE(NEW.created_at, NOW());
  who := CASE WHEN inbound THEN 'Lead replied' ELSE LEFT(COALESCE(NULLIF(TRIM(NEW.sender_name),''), 'WhatsApp 10777'), 80) END;
  UPDATE franchise_b2b_leads_v854 f
     SET last_talked_at = ts, last_talked_channel = 'whatsapp', last_talked_by = who,
         last_talked_by_email = CASE WHEN inbound THEN '' ELSE LOWER(COALESCE(NEW.sender_email,'')) END,
         last_talked_summary = LEFT(regexp_replace(COALESCE(NULLIF(NEW.body_text,''), NEW.template_name, NEW.msg_type, ''), '\s+', ' ', 'g'), 220),
         first_response_at = CASE WHEN NOT inbound AND (f.first_response_at IS NULL OR ts < f.first_response_at) THEN ts ELSE f.first_response_at END
   WHERE f.mobile_10 = NEW.mobile_10 AND (f.last_talked_at IS NULL OR ts >= f.last_talked_at)
  RETURNING f.lead_id INTO lid;
  IF lid IS NOT NULL THEN
    INSERT INTO samyak_v12146_talk_events (lead_kind, lead_id, channel, actor_name, actor_email, occurred_at, source)
    VALUES ('FRANCHISE', lid, 'whatsapp', who, CASE WHEN inbound THEN '' ELSE LOWER(COALESCE(NEW.sender_email,'')) END, ts, 'wa10777');
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_v12146_wa10777_talk ON samyak_wa_10777_messages_v1048;
CREATE TRIGGER trg_v12146_wa10777_talk AFTER INSERT ON samyak_wa_10777_messages_v1048
  FOR EACH ROW EXECUTE FUNCTION samyak_v12146_wa10777_talk();

-- ------------------------------------------------- H. backfill (new cols only) ----
-- Franchise: newest conversation per lead from timeline_json (all 8k+ rows; existing columns untouched).
WITH tl AS (
  SELECT f.lead_id, e AS ev, samyak_v12146_fran_channel(e->>'type', e->>'actor', e->>'note') AS ch,
         samyak_v12146_parse_ist(e->>'ts') AS ts
    FROM franchise_b2b_leads_v854 f
    CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(f.timeline_json) = 'array' THEN f.timeline_json ELSE '[]'::jsonb END) e
), best AS (
  SELECT DISTINCT ON (lead_id) lead_id, ev, ch, ts FROM tl WHERE ch IS NOT NULL AND ts IS NOT NULL ORDER BY lead_id, ts DESC
), firsts AS (
  SELECT lead_id, MIN(ts) AS first_ts FROM tl
   WHERE ch IN ('call','ai_call','whatsapp') AND COALESCE(ev->>'type','') <> 'WHATSAPP_INBOUND' AND ts IS NOT NULL GROUP BY lead_id
)
UPDATE franchise_b2b_leads_v854 f
   SET last_talked_at = b.ts,
       last_talked_channel = b.ch,
       last_talked_by = CASE WHEN b.ch = 'ai_call' THEN 'AI Priya' WHEN COALESCE(b.ev->>'type','') = 'WHATSAPP_INBOUND' THEN 'Lead replied'
                             ELSE LEFT(COALESCE(NULLIF(TRIM(b.ev->>'actor'),''), 'Team'), 80) END,
       last_talked_by_email = CASE WHEN b.ch = 'ai_call' THEN '' ELSE samyak_v12146_actor_email(b.ev->>'actor') END,
       last_talked_summary = LEFT(regexp_replace(COALESCE(b.ev->>'note',''), '\s+', ' ', 'g'), 220),
       first_response_at = fr.first_ts
  FROM best b LEFT JOIN firsts fr ON fr.lead_id = b.lead_id
 WHERE f.lead_id = b.lead_id AND f.last_talked_at IS NULL;

-- Franchise: completed Bolna AI calls newer than the timeline value.
UPDATE franchise_b2b_leads_v854 f
   SET last_talked_at = c.ts, last_talked_channel = 'ai_call', last_talked_by = 'AI Priya', last_talked_by_email = '',
       last_talked_summary = LEFT(regexp_replace(COALESCE(NULLIF(c.summary,''), c.next_action, 'AI call completed'), '\s+', ' ', 'g'), 220),
       last_talked_temp = NULLIF(UPPER(TRIM(COALESCE(c.lead_temperature,''))), '')
  FROM (SELECT DISTINCT ON (lead_id) lead_id, COALESCE(updated_at, created_at) AS ts, summary, next_action, lead_temperature
          FROM samyak_v12138_bolna_calls WHERE UPPER(COALESCE(status,'')) = 'COMPLETED' AND COALESCE(lead_id,'') <> ''
         ORDER BY lead_id, COALESCE(updated_at, created_at) DESC) c
 WHERE f.lead_id = c.lead_id AND (f.last_talked_at IS NULL OR c.ts > f.last_talked_at);

-- Retail: newest conversation per lead from mumbai_leados_timeline_v530.
WITH tl AS (
  SELECT t.lead_id, t.created_at AS ts, samyak_v12146_retail_channel(t.event_type, t.channel) AS ch, t.actor_name, t.actor_email, t.detail, t.title
    FROM mumbai_leados_timeline_v530 t WHERE t.created_at IS NOT NULL
), best AS (
  SELECT DISTINCT ON (lead_id) * FROM tl WHERE ch IS NOT NULL ORDER BY lead_id, ts DESC
), firsts AS (
  SELECT lead_id, MIN(ts) AS first_ts FROM tl WHERE ch IN ('call','ai_call','whatsapp') GROUP BY lead_id
)
UPDATE mumbai_leados_leads_v530 l
   SET last_talked_at = b.ts, last_talked_channel = b.ch,
       last_talked_by = CASE WHEN b.ch = 'ai_call' THEN 'AI Priya' ELSE LEFT(COALESCE(NULLIF(TRIM(b.actor_name),''), 'Team'), 80) END,
       last_talked_by_email = CASE WHEN b.ch = 'ai_call' THEN '' ELSE LOWER(COALESCE(b.actor_email,'')) END,
       last_talked_summary = LEFT(regexp_replace(COALESCE(NULLIF(b.detail,''), b.title, ''), '\s+', ' ', 'g'), 220),
       first_response_at = fr.first_ts
  FROM best b LEFT JOIN firsts fr ON fr.lead_id = b.lead_id
 WHERE l.lead_id = b.lead_id AND l.last_talked_at IS NULL;

-- ------------------------------------------------------------ I. indexes ----
CREATE INDEX IF NOT EXISTS idx_v12146_fran_last_talked   ON franchise_b2b_leads_v854 (last_talked_at DESC NULLS LAST);
CREATE INDEX IF NOT EXISTS idx_v12146_fran_smart_recency ON franchise_b2b_leads_v854 ((COALESCE(last_talked_at, updated_at, created_at)) DESC);
CREATE INDEX IF NOT EXISTS idx_v12146_fran_owner_name_low ON franchise_b2b_leads_v854 (LOWER(TRIM(COALESCE(owner_name,''))));
CREATE INDEX IF NOT EXISTS idx_v12146_fran_created_at    ON franchise_b2b_leads_v854 ((COALESCE(assigned_at, created_at)) DESC);
CREATE INDEX IF NOT EXISTS idx_v12146_fran_source_low    ON franchise_b2b_leads_v854 (LOWER(COALESCE(source,'')), created_at);
CREATE INDEX IF NOT EXISTS idx_v12146_retail_last_talked ON mumbai_leados_leads_v530 (last_talked_at DESC NULLS LAST);
CREATE INDEX IF NOT EXISTS idx_v12146_retail_smart_recency ON mumbai_leados_leads_v530 ((COALESCE(last_talked_at, updated_at, created_at)) DESC);
CREATE INDEX IF NOT EXISTS idx_v12146_retail_owner_low   ON mumbai_leados_leads_v530 (LOWER(TRIM(COALESCE(owner_email,''))));
CREATE INDEX IF NOT EXISTS idx_v12146_retail_source_low  ON mumbai_leados_leads_v530 (LOWER(COALESCE(primary_source,'')), created_at);
-- Retail pre-call card: prior admissions by mobile (47k rows; lazy single-card lookup).
CREATE INDEX IF NOT EXISTS idx_v12146_adm_mobile10 ON admissions ((RIGHT(regexp_replace(COALESCE(mobile_raw,''), '\D', '', 'g'), 10)));

-- ------------------------------------- J. people_public_enrichment extension ----
ALTER TABLE people_public_enrichment
  ADD COLUMN IF NOT EXISTS avatar_url          TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS two_line_summary    TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS business_or_role    TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS city_detected       TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS profile_links       JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS icebreaker_hinglish TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS confidence_score    NUMERIC(4,3) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS source_urls         JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS enriched_at         TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS lead_kind           TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS attempts            INT NOT NULL DEFAULT 0;
-- expires_at (90 d) and status already exist (v12.1.44 004).
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_v12146_ppe_conf_score') THEN
    ALTER TABLE people_public_enrichment ADD CONSTRAINT chk_v12146_ppe_conf_score CHECK (confidence_score >= 0 AND confidence_score <= 1);
  END IF;
END $$;
CREATE INDEX IF NOT EXISTS idx_v12146_ppe_queue ON people_public_enrichment (status, requested_at) WHERE status = 'QUEUED';

-- Kill-switch / rate config (single row).
CREATE TABLE IF NOT EXISTS samyak_v12146_enrichment_config (
  config_key        TEXT PRIMARY KEY CHECK (config_key = 'DEFAULT'),
  paused            BOOLEAN NOT NULL DEFAULT FALSE,
  auto_new_franchise BOOLEAN NOT NULL DEFAULT TRUE,
  day_rate_per_min  INT NOT NULL DEFAULT 3 CHECK (day_rate_per_min BETWEEN 2 AND 5),
  night_rate_per_min INT NOT NULL DEFAULT 5 CHECK (night_rate_per_min BETWEEN 1 AND 5),
  timeout_ms        INT NOT NULL DEFAULT 10000 CHECK (timeout_ms BETWEEN 1000 AND 10000),
  cache_days        INT NOT NULL DEFAULT 90 CHECK (cache_days BETWEEN 1 AND 90),
  updated_by        TEXT NOT NULL DEFAULT '',
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  audit_log         JSONB NOT NULL DEFAULT '[]'::jsonb
);
INSERT INTO samyak_v12146_enrichment_config (config_key) VALUES ('DEFAULT') ON CONFLICT (config_key) DO NOTHING;

-- Auto-enqueue (< 20 ms, one INSERT) for NEW franchise B2B leads only. Never touches retail/students.
CREATE OR REPLACE FUNCTION samyak_v12146_enqueue_new_franchise() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF COALESCE(NEW.is_canary, FALSE) THEN RETURN NEW; END IF;
  IF NOT COALESCE((SELECT auto_new_franchise FROM samyak_v12146_enrichment_config WHERE config_key = 'DEFAULT'), FALSE) THEN RETURN NEW; END IF;
  INSERT INTO people_public_enrichment (enrichment_id, person_type, person_ref, display_name, query_hint, status, requested_by, lead_kind)
  VALUES ('ENR-' || md5(random()::text || clock_timestamp()::text), 'FRANCHISE', NEW.lead_id, COALESCE(NEW.investor_name,''),
          LEFT(CONCAT_WS(' ', NULLIF(NEW.city,''), NULLIF(NEW.state,'')), 120), 'QUEUED', 'auto:new-franchise-lead', 'FRANCHISE')
  ON CONFLICT (person_type, person_ref) DO NOTHING;
  RETURN NEW;
EXCEPTION WHEN others THEN RETURN NEW; -- fail-open: lead insert must never fail because of enrichment
END $$;
DROP TRIGGER IF EXISTS trg_v12146_enqueue_new_franchise ON franchise_b2b_leads_v854;
CREATE TRIGGER trg_v12146_enqueue_new_franchise AFTER INSERT ON franchise_b2b_leads_v854
  FOR EACH ROW EXECUTE FUNCTION samyak_v12146_enqueue_new_franchise();

-- ----------------------------------------------------------------- AFTER ----
SELECT 'AFTER' AS phase,
  (SELECT COUNT(*) FROM franchise_b2b_leads_v854) AS franchise_leads,
  (SELECT COUNT(*) FROM franchise_b2b_leads_v854 WHERE last_talked_at IS NOT NULL) AS fran_with_last_talked,
  (SELECT COUNT(*) FROM franchise_b2b_leads_v854 WHERE first_response_at IS NOT NULL) AS fran_with_first_response,
  (SELECT COUNT(*) FROM mumbai_leados_leads_v530) AS retail_leads,
  (SELECT COUNT(*) FROM mumbai_leados_leads_v530 WHERE last_talked_at IS NOT NULL) AS retail_with_last_talked,
  (SELECT COUNT(*) FROM samyak_v12146_talk_events) AS talk_events,
  (SELECT COUNT(*) FROM people_public_enrichment) AS enrichment_rows,
  (SELECT COUNT(*) FROM information_schema.columns WHERE table_name = 'people_public_enrichment') AS ppe_cols,
  (SELECT MAX(updated_at) FROM franchise_b2b_leads_v854) AS fran_max_updated_at,
  (SELECT MAX(updated_at) FROM mumbai_leados_leads_v530) AS retail_max_updated_at;

SELECT 'CHANNEL_MIX' AS phase, 'FRANCHISE' AS kind, last_talked_channel, COUNT(*) FROM franchise_b2b_leads_v854 GROUP BY 3
UNION ALL
SELECT 'CHANNEL_MIX', 'RETAIL', last_talked_channel, COUNT(*) FROM mumbai_leados_leads_v530 GROUP BY 3 ORDER BY 2, 4 DESC;

-- ------------------------------------------------------------- SMOKE ----
DO $$
DECLARE n INT; ok BOOLEAN; v TIMESTAMPTZ; lid TEXT; ch TEXT; who TEXT;
BEGIN
  -- 1. backfill changed ONLY the new columns
  SELECT COUNT(*) INTO n FROM _v12146_before b JOIN franchise_b2b_leads_v854 f ON b.k = 'F' AND f.lead_id = b.lead_id
   WHERE f.updated_at IS DISTINCT FROM b.updated_at OR f.stage IS DISTINCT FROM b.stage;
  RAISE NOTICE 'SALES_SMOKE 1 fran updated_at/stage untouched: % (changed=%)', n = 0, n;
  SELECT COUNT(*) INTO n FROM _v12146_before b JOIN mumbai_leados_leads_v530 l ON b.k = 'R' AND l.lead_id = b.lead_id
   WHERE l.updated_at IS DISTINCT FROM b.updated_at OR l.stage IS DISTINCT FROM b.stage;
  RAISE NOTICE 'SALES_SMOKE 2 retail updated_at/stage untouched: % (changed=%)', n = 0, n;
  -- 3. ts parser
  ok := samyak_v12146_parse_ist('2026-12-15 10:00 IST') = TIMESTAMPTZ '2026-12-15 04:30:00+00'
    AND samyak_v12146_parse_ist('2026-12-15T10:00:00+05:30') = TIMESTAMPTZ '2026-12-15 04:30:00+00'
    AND samyak_v12146_parse_ist('garbage') IS NULL AND samyak_v12146_parse_ist('2099-01-01') IS NULL
    AND samyak_v12146_fu_date('15-Nov-2026') = DATE '2026-11-15' AND samyak_v12146_fu_date('2026-12-16 11:00') = DATE '2026-12-16'
    AND samyak_v12146_fu_date('soon') IS NULL AND samyak_v12146_fu_date('2026-02-30') = DATE '2026-02-28'
    AND samyak_v12146_fu_date('31-Nov-2026') = DATE '2026-11-30';
  RAISE NOTICE 'SALES_SMOKE 3 IST ts parser: %', ok;
  -- 4. channel maps
  ok := samyak_v12146_fran_channel('OUTBOUND_CALL','x','') = 'call' AND samyak_v12146_fran_channel('BOLNA_AI_CALL','x','') = 'ai_call'
    AND samyak_v12146_fran_channel('OWNER_ASSIGNED','x','') IS NULL AND samyak_v12146_fran_channel('MERITTO_NOTE','WhatsApp 10777','') = 'whatsapp'
    AND samyak_v12146_retail_channel('COUNSELOR_NOTE','PHONE_CALL') = 'call' AND samyak_v12146_retail_channel('LEAD_CREATED','Walk-In') IS NULL
    AND samyak_v12146_retail_channel('VOICE_AI_LEAD_CAPTURED','SAMYAK_VOICE_AI_24KHZ') = 'ai_call';
  RAISE NOTICE 'SALES_SMOKE 4 channel maps: %', ok;
  -- 5. live trigger: a new disposition entry on a real lead moves last_talked_* (rolled back)
  SELECT lead_id INTO lid FROM franchise_b2b_leads_v854 WHERE NOT COALESCE(is_canary,FALSE) ORDER BY updated_at DESC LIMIT 1;
  UPDATE franchise_b2b_leads_v854 SET timeline_json = jsonb_build_array(jsonb_build_object('ts', to_char(NOW() AT TIME ZONE 'Asia/Kolkata','YYYY-MM-DD HH24:MI:SS') || ' IST',
        'type','QUICK_OUTCOME_V12146','actor','JP - Gautam Jain','note','smoke','subStage','Visit/Meeting Fixed')) || COALESCE(timeline_json,'[]'::jsonb)
   WHERE lead_id = lid;
  SELECT last_talked_channel, last_talked_by, last_talked_at INTO ch, who, v FROM franchise_b2b_leads_v854 WHERE lead_id = lid;
  RAISE NOTICE 'SALES_SMOKE 5 franchise timeline trigger → last_talked: % (% / %)', ch = 'call' AND who = 'JP - Gautam Jain' AND v > NOW() - INTERVAL '2 minutes', ch, who;
  SELECT COUNT(*) INTO n FROM samyak_v12146_talk_events WHERE lead_id = lid AND outcome = 'VISIT_MEETING_FIXED';
  RAISE NOTICE 'SALES_SMOKE 6 talk event + outcome logged: %', n = 1;
  -- 7. Bolna completed call → AI Priya
  INSERT INTO samyak_v12138_bolna_calls (call_id, lead_id, mobile_10, status, summary, lead_temperature, created_at, updated_at)
  VALUES ('SMOKE-V12146', lid, '', 'COMPLETED', 'smoke AI summary', 'hot', NOW() + INTERVAL '1 second', NOW() + INTERVAL '1 second');
  SELECT last_talked_by, last_talked_temp INTO who, ch FROM franchise_b2b_leads_v854 WHERE lead_id = lid;
  RAISE NOTICE 'SALES_SMOKE 7 Bolna → AI Priya + temp: % (% / %)', who = 'AI Priya' AND ch = 'HOT', who, ch;
  -- 8. insert-only talk log
  BEGIN
    UPDATE samyak_v12146_talk_events SET outcome = 'x' WHERE lead_id = lid;
    RAISE NOTICE 'SALES_SMOKE 8 talk log insert-only: false';
  EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'SALES_SMOKE 8 talk log insert-only: true';
  END;
  -- 9. retail timeline → last_talked
  SELECT lead_id INTO lid FROM mumbai_leados_leads_v530 ORDER BY updated_at DESC LIMIT 1;
  INSERT INTO mumbai_leados_timeline_v530 (event_id, lead_id, mobile_10, event_type, channel, title, detail, meta_json, actor_name, actor_email, created_at_ist, created_at)
  VALUES ('TL-SMOKE-V12146', lid, '', 'COUNSELOR_NOTE', 'PHONE_CALL', 'smoke', 'smoke call', '{}'::jsonb, 'Smoke Counselor', 'smoke@example.invalid', '', NOW() + INTERVAL '2 seconds');
  SELECT last_talked_channel, last_talked_by INTO ch, who FROM mumbai_leados_leads_v530 WHERE lead_id = lid;
  RAISE NOTICE 'SALES_SMOKE 9 retail timeline trigger → last_talked: % (% / %)', ch = 'call' AND who = 'Smoke Counselor', ch, who;
  -- 10. people_public_enrichment extension
  SELECT COUNT(*) INTO n FROM information_schema.columns WHERE table_name = 'people_public_enrichment'
     AND column_name IN ('avatar_url','two_line_summary','business_or_role','city_detected','profile_links','icebreaker_hinglish','confidence_score','source_urls','enriched_at','expires_at','status');
  RAISE NOTICE 'SALES_SMOKE 10 enrichment columns present (11): %', n = 11;
  -- 11. kill-switch row
  SELECT COUNT(*) INTO n FROM samyak_v12146_enrichment_config WHERE config_key = 'DEFAULT' AND NOT paused AND day_rate_per_min BETWEEN 2 AND 5 AND timeout_ms <= 10000 AND cache_days = 90;
  RAISE NOTICE 'SALES_SMOKE 11 kill-switch config row: %', n = 1;
  -- 12. no enrichment rows queued for retail/students by this migration
  SELECT COUNT(*) INTO n FROM people_public_enrichment WHERE person_type IN ('STUDENT','ALUMNI');
  RAISE NOTICE 'SALES_SMOKE 12 zero bulk student enrichment: % (rows=%)', n = 0, n;
  -- 13. indexes
  SELECT COUNT(*) INTO n FROM pg_indexes WHERE indexname LIKE 'idx_v12146_%';
  RAISE NOTICE 'SALES_SMOKE 13 v12146 indexes (>= 15): % (n=%)', n >= 15, n;
  -- 14. triggers
  SELECT COUNT(*) INTO n FROM pg_trigger WHERE NOT tgisinternal AND tgname LIKE 'trg_v12146_%';
  RAISE NOTICE 'SALES_SMOKE 14 v12146 triggers (7): % (n=%)', n = 7, n;
END $$;

ROLLBACK;
