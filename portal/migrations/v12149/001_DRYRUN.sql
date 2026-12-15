-- v12.1.49 (Gate 167) — DRY RUN. Always ends in ROLLBACK.
-- Test rows live only inside a nested block that raises 'probe_rollback' (undone at once), and the
-- whole transaction is rolled back at the end. Live apply uses 001_APPLY.sql (no test rows at all).
\set ON_ERROR_STOP on
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '120s';

CREATE TEMP TABLE _v12149_before ON COMMIT DROP AS SELECT
  (SELECT COUNT(*) FROM admissions) AS admissions,
  (SELECT COUNT(*) FROM fee_receipts) AS fee_receipts,
  (SELECT COUNT(*) FROM portal_tasks) AS portal_tasks,
  (SELECT COUNT(*) FROM samyak_v1219_tickets) AS tickets,
  (SELECT COUNT(*) FROM samyak_v12138_bolna_calls) AS bolna_calls,
  (SELECT COUNT(*) FROM samyak_v12138_bolna_config) AS bolna_config,
  (SELECT COUNT(*) FROM franchise_b2b_leads_v854) AS franchise_leads,
  (SELECT COUNT(*) FROM mumbai_leados_leads_v530) AS retail_leads,
  (SELECT COUNT(*) FROM samyak_v12146_talk_events) AS talk_events,
  (SELECT COUNT(*) FROM samyak_student_dept_log_v800) AS dept_log;
SELECT 'BEFORE' AS phase, * FROM _v12149_before;

\ir 001_bolna_desks_core.sql
-- idempotency: a second run must be a no-op
\ir 001_bolna_desks_core.sql

SELECT 'AFTER' AS phase,
  (SELECT COUNT(*) FROM admissions) AS admissions, (SELECT COUNT(*) FROM fee_receipts) AS fee_receipts,
  (SELECT COUNT(*) FROM portal_tasks) AS portal_tasks, (SELECT COUNT(*) FROM samyak_v1219_tickets) AS tickets,
  (SELECT COUNT(*) FROM samyak_v12138_bolna_calls) AS bolna_calls, (SELECT COUNT(*) FROM samyak_v12138_bolna_config) AS bolna_config,
  (SELECT COUNT(*) FROM franchise_b2b_leads_v854) AS franchise_leads, (SELECT COUNT(*) FROM mumbai_leados_leads_v530) AS retail_leads,
  (SELECT COUNT(*) FROM samyak_v12146_talk_events) AS talk_events, (SELECT COUNT(*) FROM samyak_student_dept_log_v800) AS dept_log,
  (SELECT COUNT(*) FROM samyak_v12149_bolna_desks) AS desks, (SELECT COUNT(*) FROM samyak_v12149_human_calls) AS human_calls;
SELECT 'DESK' AS k, desk_key, persona_name, agent_id, caller_number, transfer_target, scope, enabled, autopilot_enabled, daily_cap, window_start_ist, window_end_ist
  FROM samyak_v12149_bolna_desks ORDER BY desk_key;

DO $$
DECLARE
  b RECORD; n INT; v TEXT; fl RECORD; rl RECORD; ok_flag BOOLEAN;
BEGIN
  SELECT * INTO b FROM _v12149_before;
  -- 1. existing tables untouched
  IF (SELECT COUNT(*) FROM admissions) <> b.admissions OR (SELECT COUNT(*) FROM fee_receipts) <> b.fee_receipts
     OR (SELECT COUNT(*) FROM portal_tasks) <> b.portal_tasks OR (SELECT COUNT(*) FROM samyak_v1219_tickets) <> b.tickets
     OR (SELECT COUNT(*) FROM samyak_v12138_bolna_calls) <> b.bolna_calls OR (SELECT COUNT(*) FROM samyak_v12138_bolna_config) <> b.bolna_config
     OR (SELECT COUNT(*) FROM franchise_b2b_leads_v854) <> b.franchise_leads OR (SELECT COUNT(*) FROM mumbai_leados_leads_v530) <> b.retail_leads
     OR (SELECT COUNT(*) FROM samyak_v12146_talk_events) <> b.talk_events OR (SELECT COUNT(*) FROM samyak_student_dept_log_v800) <> b.dept_log THEN
    RAISE EXCEPTION 'CHECK 1 FAILED: an existing table changed';
  END IF;
  RAISE NOTICE 'CHECK 1 OK: existing tables unchanged';
  -- 2. the four verified agents, scopes and numbers
  SELECT COUNT(*) INTO n FROM samyak_v12149_bolna_desks WHERE
       (desk_key = 'franchise' AND agent_id = 'e0e8596b-45ea-4456-910c-a44252534161' AND caller_number = '+917965862944' AND transfer_target = '+917413889911' AND scope = 'FRANCHISE')
    OR (desk_key = 'student_lead' AND agent_id = '584e8aea-c204-40d0-8eec-6b74ae85d030' AND caller_number = '' AND scope = 'BRAND_OWNED' AND NOT enabled)
    OR (desk_key = 'student_alumni' AND agent_id = '135916e5-251c-4f6c-9a93-ef21958e6574' AND caller_number = '' AND scope = 'BRAND_OWNED' AND NOT enabled)
    OR (desk_key = 'student_support' AND agent_id = '6562f182-4d19-40b6-8627-9576376bd22b' AND caller_number = '' AND scope = 'ALL' AND NOT enabled);
  IF n <> 4 THEN RAISE EXCEPTION 'CHECK 2 FAILED: % of 4 desks seeded as verified', n; END IF;
  IF (SELECT COUNT(*) FROM samyak_v12149_bolna_desks WHERE autopilot_enabled OR daily_cap <> 50 OR window_start_ist <> '10:00' OR window_end_ist <> '19:30') > 0 THEN
    RAISE EXCEPTION 'CHECK 2 FAILED: defaults (autopilot off, cap 50, 10:00-19:30)';
  END IF;
  IF (SELECT enabled FROM samyak_v12149_bolna_desks WHERE desk_key = 'franchise') IS DISTINCT FROM COALESCE((SELECT enabled FROM samyak_v12138_bolna_config WHERE cfg_key = 'DEFAULT'), FALSE) THEN
    RAISE EXCEPTION 'CHECK 2 FAILED: Desk 1 must keep the live Priya on/off state';
  END IF;
  RAISE NOTICE 'CHECK 2 OK: 4 verified desks; Desk 1 keeps live state; student desks start PAUSED; autopilot OFF; cap 50';
  -- 3. existing Bolna call rows default to the franchise desk; new columns present
  IF (SELECT COUNT(*) FROM samyak_v12138_bolna_calls WHERE desk <> 'franchise') <> 0 THEN RAISE EXCEPTION 'CHECK 3 FAILED: legacy rows not franchise'; END IF;
  SELECT COUNT(*) INTO n FROM information_schema.columns WHERE table_name = 'samyak_v12138_bolna_calls'
     AND column_name IN ('desk','agent_id','recording_url','transcript','call_summary','extracted_json','duration_sec','call_status','linked_entity_type','linked_entity_id','created_at','ai_tag','mood','purpose','attempt_no','followup_ref');
  IF n <> 16 THEN RAISE EXCEPTION 'CHECK 3 FAILED: % of 16 call-log columns', n; END IF;
  RAISE NOTICE 'CHECK 3 OK: % legacy call rows tagged franchise; 16 call-log columns present', b.bolna_calls;
  IF to_regclass('idx_v12149_fb2b_alt_mobile') IS NULL THEN RAISE EXCEPTION 'CHECK 3b FAILED: alt-mobile index missing'; END IF;
  RAISE NOTICE 'CHECK 3b OK: franchise alt-mobile index present (inbound lookup)';

  -- 4-8. behaviour probes (rolled back immediately)
  BEGIN
    -- 4. student desks reject the Franchise caller / WA numbers; cap ceiling 2000
    ok_flag := FALSE;
    BEGIN UPDATE samyak_v12149_bolna_desks SET caller_number = '+917965862944' WHERE desk_key = 'student_lead'; EXCEPTION WHEN check_violation THEN ok_flag := TRUE; END;
    IF NOT ok_flag THEN RAISE EXCEPTION 'CHECK 4 FAILED: Franchise caller accepted on Riya'; END IF;
    ok_flag := FALSE;
    BEGIN UPDATE samyak_v12149_bolna_desks SET caller_number = '+917413810777' WHERE desk_key = 'student_support'; EXCEPTION WHEN check_violation THEN ok_flag := TRUE; END;
    IF NOT ok_flag THEN RAISE EXCEPTION 'CHECK 4 FAILED: Franchise WA accepted on Ananya'; END IF;
    ok_flag := FALSE;
    BEGIN UPDATE samyak_v12149_bolna_desks SET daily_cap = 2001 WHERE desk_key = 'franchise'; EXCEPTION WHEN check_violation THEN ok_flag := TRUE; END;
    IF NOT ok_flag THEN RAISE EXCEPTION 'CHECK 4 FAILED: cap 2001 accepted'; END IF;
    UPDATE samyak_v12149_bolna_desks SET daily_cap = 2000, caller_number = '+919123456780' WHERE desk_key = 'student_lead';
    RAISE NOTICE 'CHECK 4 OK: Franchise numbers forbidden on student desks; cap 2000 accepted, 2001 rejected';

    -- 5. a COMPLETED Ananya call never touches a Franchise lead; a Priya call still does (AI Priya)
    SELECT lead_id, mobile_10, last_talked_at INTO fl FROM franchise_b2b_leads_v854 WHERE mobile_10 ~ '^[6-9][0-9]{9}$' ORDER BY updated_at DESC LIMIT 1;
    INSERT INTO samyak_v12138_bolna_calls (call_id, lead_id, mobile_10, status, summary, desk, initiated_by, updated_at)
      VALUES ('BLN-DRYRUN-V12149-SUP', '', fl.mobile_10, 'COMPLETED', 'dry-run support call', 'student_support', 'BOLNA_WEBHOOK', NOW() + INTERVAL '1 hour');
    IF (SELECT last_talked_at FROM franchise_b2b_leads_v854 WHERE lead_id = fl.lead_id) IS DISTINCT FROM fl.last_talked_at THEN
      RAISE EXCEPTION 'CHECK 5 FAILED: support-desk call updated a Franchise lead';
    END IF;
    INSERT INTO samyak_v12138_bolna_calls (call_id, lead_id, mobile_10, status, summary, lead_temperature, desk, initiated_by, updated_at)
      VALUES ('BLN-DRYRUN-V12149-FRAN', fl.lead_id, fl.mobile_10, 'COMPLETED', 'dry-run priya call', 'HOT', 'franchise', 'BOLNA_WEBHOOK', NOW() + INTERVAL '1 hour');
    SELECT last_talked_by INTO v FROM franchise_b2b_leads_v854 WHERE lead_id = fl.lead_id;
    IF v <> 'AI Priya' THEN RAISE EXCEPTION 'CHECK 5 FAILED: Priya call not attributed (%).', v; END IF;
    RAISE NOTICE 'CHECK 5 OK: Ananya call left Franchise lead untouched; Priya call attributed to AI Priya';

    -- 6. retail timeline credits the AI agent that called ("AI Riya"); legacy VOICE_AI rows stay "AI Priya"
    SELECT lead_id, mobile_10 INTO rl FROM mumbai_leados_leads_v530 WHERE is_brand_owned ORDER BY updated_at DESC NULLS LAST LIMIT 1;
    INSERT INTO mumbai_leados_timeline_v530 (event_id, lead_id, mobile_10, event_type, channel, title, detail, recording_url, meta_json, actor_name, actor_email, created_at_ist, created_at)
      VALUES ('TL-DRYRUN-V12149', rl.lead_id, rl.mobile_10, 'VOICE_AI_CALL', 'VOICE_AI', 'AI Riya call', 'dry-run', 'https://example.invalid/r.mp3', '{}'::jsonb, 'AI Riya', '', 'dry-run', NOW() + INTERVAL '1 hour');
    SELECT last_talked_by INTO v FROM mumbai_leados_leads_v530 WHERE lead_id = rl.lead_id;
    IF v <> 'AI Riya' THEN RAISE EXCEPTION 'CHECK 6 FAILED: retail AI call attributed to %', v; END IF;
    INSERT INTO mumbai_leados_timeline_v530 (event_id, lead_id, mobile_10, event_type, channel, title, detail, recording_url, meta_json, actor_name, actor_email, created_at_ist, created_at)
      VALUES ('TL-DRYRUN-V12149-B', rl.lead_id, rl.mobile_10, 'VOICE_AI_CALL', 'VOICE_AI', 'legacy', 'dry-run', '', '{}'::jsonb, 'Voice AI Bot', '', 'dry-run', NOW() + INTERVAL '2 hours');
    SELECT last_talked_by INTO v FROM mumbai_leados_leads_v530 WHERE lead_id = rl.lead_id;
    IF v <> 'AI Priya' THEN RAISE EXCEPTION 'CHECK 6 FAILED: legacy VOICE_AI fallback changed (%)', v; END IF;
    RAISE NOTICE 'CHECK 6 OK: retail AI call credited to AI Riya; legacy VOICE_AI rows still AI Priya';

    -- 7. Option 1 human-call log: https recordings only, valid mobile only
    INSERT INTO samyak_v12149_human_calls (call_id, provider, ticket_id, agent_email, customer_mobile_10, recording_url)
      VALUES ('HC-DRYRUN-V12149', 'exotel', 'TKT-DRYRUN', 'dryrun@test.local', '9876500011', 'https://example.invalid/c.mp3');
    ok_flag := FALSE;
    BEGIN INSERT INTO samyak_v12149_human_calls (call_id, provider, agent_email, customer_mobile_10, recording_url) VALUES ('HC-DRYRUN-V12149-B', 'exotel', 'x', '9876500011', 'http://insecure.invalid/a.mp3');
    EXCEPTION WHEN check_violation THEN ok_flag := TRUE; END;
    IF NOT ok_flag THEN RAISE EXCEPTION 'CHECK 7 FAILED: non-https recording accepted'; END IF;
    RAISE NOTICE 'CHECK 7 OK: human-call log accepts https recordings only';

    -- 8. desk CHECK rejects unknown desks on new rows
    ok_flag := FALSE;
    BEGIN INSERT INTO samyak_v12138_bolna_calls (call_id, desk) VALUES ('BLN-DRYRUN-V12149-BAD', 'marketing'); EXCEPTION WHEN check_violation THEN ok_flag := TRUE; END;
    IF NOT ok_flag THEN RAISE EXCEPTION 'CHECK 8 FAILED: unknown desk accepted'; END IF;
    RAISE NOTICE 'CHECK 8 OK: call-log desk constrained to the 4 desks';

    RAISE EXCEPTION 'probe_rollback';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'probe_rollback' THEN RAISE; END IF;
  END;

  IF (SELECT COUNT(*) FROM samyak_v12138_bolna_calls WHERE call_id LIKE 'BLN-DRYRUN-V12149%') > 0
     OR (SELECT COUNT(*) FROM mumbai_leados_timeline_v530 WHERE event_id LIKE 'TL-DRYRUN-V12149%') > 0
     OR (SELECT COUNT(*) FROM samyak_v12149_human_calls) > 0
     OR (SELECT COUNT(*) FROM samyak_v12146_talk_events) <> b.talk_events THEN
    RAISE EXCEPTION 'CHECK 9 FAILED: test rows survived the probe rollback';
  END IF;
  RAISE NOTICE 'CHECK 9 OK: zero test rows remain';
END $$;

ROLLBACK;
