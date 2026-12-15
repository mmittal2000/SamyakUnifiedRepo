-- ============================================================================
-- v12.1.47 — Partner Support 360° · Partner Self-View · Guided Hiring Copilot ·
--            Repeat-Vacancy Retention Guard (Gate 165)
-- Staged migration 001 — DRY RUN (ends in ROLLBACK). CMD replies COMMIT before
-- the copy that ends in COMMIT is applied. Idempotent: IF NOT EXISTS everywhere.
--
--  A. samyak_v12147_partner_fee_lock_events  (insert-only) — Tier-3 royalty-impact alerts
--     samyak_v12147_partner_discount_acks    (insert-only) — pre-submit Listed vs Agreed fee acknowledgements
--  D. hiring_tickets (canonical PG home for hiring requisitions; backfilled from the
--     v6.90 seed (214), v2.74 requisitions and v9.70 custom requests + latest v9.70 status)
--     hiring_retention_events (insert-only), hiring_candidate_pool (deduped by phone / email;
--     backfilled from the 2026 Master Sheet + TalentOS), hiring_sourcing_channels (seeded,
--     search / portal links only — no invented group URLs), hiring_ticket_channel_posts,
--     hiring_ticket_activity (calls / interviews / no-shows / offers for SLA alarms)
--  Server-enforced: posting / sourcing on a FROZEN_PENDING_CMD ticket raises 'RETENTION_FREEZE';
--  an unlock needs unlocked_by + a note of ≥ 5 characters.
-- ============================================================================
\set ON_ERROR_STOP on
BEGIN;
SET LOCAL lock_timeout = '10s';
SET LOCAL statement_timeout = '120s';

-- ---------------------------------------------------------------------------
-- BEFORE summary
-- ---------------------------------------------------------------------------
SELECT 'BEFORE' AS phase,
  (SELECT COUNT(*) FROM samyak_partner_master_ssot_v12135) AS partner_master_rows,
  (SELECT COUNT(*) FROM samyak_partner_master_ssot_v12135 WHERE current_status ILIKE 'active%') AS partners_active,
  (SELECT COUNT(*) FROM samyak_hiring_2026_master_ssot_v12135) AS hiring_master_rows,
  (SELECT COUNT(*) FROM hiring_talentos) AS talentos_rows,
  (SELECT COUNT(*) FROM mumbai_hiring_requisitions_v274) AS req_v274,
  (SELECT COUNT(*) FROM portal_custom_hiring_reqs_v970) AS req_v970,
  (SELECT COUNT(*) FROM portal_hiring_updates_v970) AS upd_v970,
  (SELECT COUNT(*) FROM portal_tasks) AS portal_tasks_rows,
  (SELECT COUNT(*) FROM admissions) AS admissions_rows,
  (SELECT COUNT(*) FROM fee_receipts) AS fee_receipts_rows,
  to_regclass('public.hiring_tickets') IS NOT NULL AS hiring_tickets_exists;
CREATE TEMP TABLE _v12147_before ON COMMIT DROP AS
SELECT (SELECT COUNT(*) FROM samyak_hiring_2026_master_ssot_v12135) AS hm, (SELECT COUNT(*) FROM hiring_talentos) AS ht,
       (SELECT COUNT(*) FROM admissions) AS adm, (SELECT COUNT(*) FROM fee_receipts) AS fr, (SELECT COUNT(*) FROM portal_tasks) AS pt,
       (SELECT COUNT(*) FROM samyak_partner_master_ssot_v12135) AS pm;

-- ---------------------------------------------------------------------------
-- A. Partner No-Reduction lock — event log + discount acknowledgements
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS samyak_v12147_partner_fee_lock_events (
  event_id      BIGSERIAL PRIMARY KEY,
  branch        TEXT NOT NULL DEFAULT '',
  enrolment_id  TEXT NOT NULL DEFAULT '',
  source_route  TEXT NOT NULL DEFAULT '',
  source_ref    TEXT NOT NULL DEFAULT '',
  field_label   TEXT NOT NULL DEFAULT '',
  old_value     TEXT NOT NULL DEFAULT '',
  new_value     TEXT NOT NULL DEFAULT '',
  reduction_kind TEXT NOT NULL CHECK (reduction_kind IN ('NET_FEE','AGREED_FEE','PAID_AMOUNT','DISCOUNT','CANCEL_WIPE','OTHER_DOWNWARD')),
  delta_rs      NUMERIC(14,2) NOT NULL DEFAULT 0,
  decision      TEXT NOT NULL CHECK (decision IN ('BLOCKED_403','ROUTED_TIER3','AUTO_APPROVAL_REFUSED')),
  routed_to     TEXT NOT NULL DEFAULT 'GIRISH_CMD',
  actor_email   TEXT NOT NULL DEFAULT '',
  actor_is_partner BOOLEAN NOT NULL DEFAULT FALSE,
  status        TEXT NOT NULL DEFAULT 'OPEN',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_v12147_fee_lock_branch ON samyak_v12147_partner_fee_lock_events (LOWER(branch), created_at DESC);
CREATE INDEX IF NOT EXISTS idx_v12147_fee_lock_created ON samyak_v12147_partner_fee_lock_events (created_at DESC);

CREATE TABLE IF NOT EXISTS samyak_v12147_partner_discount_acks (
  ack_id        BIGSERIAL PRIMARY KEY,
  branch        TEXT NOT NULL,
  form_type     TEXT NOT NULL DEFAULT '',
  enrolment_id  TEXT NOT NULL DEFAULT '',
  course_name   TEXT NOT NULL DEFAULT '',
  listed_fee_rs NUMERIC(14,2),
  agreed_fee_rs NUMERIC(14,2) NOT NULL CHECK (agreed_fee_rs >= 0),
  discount_pct  NUMERIC(6,2),
  actor_email   TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_v12147_disc_ack_branch ON samyak_v12147_partner_discount_acks (LOWER(branch), created_at DESC);

CREATE OR REPLACE FUNCTION samyak_v12147_insert_only() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION '% is insert-only (v12.1.47)', TG_TABLE_NAME USING ERRCODE = '42501';
END $$;
DROP TRIGGER IF EXISTS trg_v12147_fee_lock_insert_only ON samyak_v12147_partner_fee_lock_events;
CREATE TRIGGER trg_v12147_fee_lock_insert_only BEFORE DELETE ON samyak_v12147_partner_fee_lock_events
  FOR EACH ROW EXECUTE FUNCTION samyak_v12147_insert_only();
-- Only the review status may change (OPEN → REVIEWED / APPROVED_BY_CMD / REJECTED); evidence columns are frozen.
CREATE OR REPLACE FUNCTION samyak_v12147_fee_lock_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF (NEW.branch, NEW.enrolment_id, NEW.source_route, NEW.source_ref, NEW.field_label, NEW.old_value, NEW.new_value,
      NEW.reduction_kind, NEW.delta_rs, NEW.decision, NEW.actor_email, NEW.created_at)
     IS DISTINCT FROM
     (OLD.branch, OLD.enrolment_id, OLD.source_route, OLD.source_ref, OLD.field_label, OLD.old_value, OLD.new_value,
      OLD.reduction_kind, OLD.delta_rs, OLD.decision, OLD.actor_email, OLD.created_at) THEN
    RAISE EXCEPTION 'fee-lock evidence is immutable (v12.1.47)' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_v12147_fee_lock_guard ON samyak_v12147_partner_fee_lock_events;
CREATE TRIGGER trg_v12147_fee_lock_guard BEFORE UPDATE ON samyak_v12147_partner_fee_lock_events
  FOR EACH ROW EXECUTE FUNCTION samyak_v12147_fee_lock_guard();
DROP TRIGGER IF EXISTS trg_v12147_disc_ack_insert_only ON samyak_v12147_partner_discount_acks;
CREATE TRIGGER trg_v12147_disc_ack_insert_only BEFORE UPDATE OR DELETE ON samyak_v12147_partner_discount_acks
  FOR EACH ROW EXECUTE FUNCTION samyak_v12147_insert_only();

-- ---------------------------------------------------------------------------
-- D. Hiring tickets (canonical) + helpers
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION samyak_v12147_role_family(t TEXT) RETURNS TEXT LANGUAGE sql IMMUTABLE PARALLEL SAFE AS $$
  SELECT CASE
    WHEN t ~* '(tele ?call|telecall|calling|caller|ivr|bpo)' THEN 'TELECALLER'
    WHEN t ~* '(couns|cons[eo]l|counc|admission|sales)' THEN 'COUNSELOR'
    WHEN t ~* '(manager|centre head|center head|branch head|incharge|in-charge)' THEN 'CENTER_MANAGER'
    WHEN t ~* '(admin|reception|front ?desk|office exec|back ?office|accountant|data entry)' THEN 'ADMIN'
    ELSE 'FACULTY'
  END
$$;
-- "Exact same role": non-faculty roles compare by family; faculty roles keep the subject
-- (AutoCAD trainer ≠ Spoken English trainer). Mirrored by roleKeyV12147() in the engine.
CREATE OR REPLACE FUNCTION samyak_v12147_role_key(t TEXT) RETURNS TEXT LANGUAGE sql IMMUTABLE PARALLEL SAFE AS $$
  SELECT CASE WHEN samyak_v12147_role_family(t) <> 'FACULTY' THEN samyak_v12147_role_family(t)
    ELSE 'FACULTY:' || COALESCE(NULLIF(LEFT(regexp_replace(regexp_replace(LOWER(COALESCE(t,'')),
           '(trainer|faculty|teacher|tutor|instructor|required|need|for|and|with|&|\(.*\))', ' ', 'g'), '[^a-z0-9]', '', 'g'), 24), ''), 'general') END
$$;
-- 'ST - City - Area' → City
CREATE OR REPLACE FUNCTION samyak_v12147_branch_city(b TEXT) RETURNS TEXT LANGUAGE sql IMMUTABLE PARALLEL SAFE AS $$
  SELECT NULLIF(TRIM(split_part(COALESCE(b,''), ' - ', 2)), '')
$$;

CREATE TABLE IF NOT EXISTS hiring_tickets (
  ticket_id             TEXT PRIMARY KEY,
  source                TEXT NOT NULL DEFAULT 'PORTAL_V12147',
  branch_name           TEXT NOT NULL,
  role_title            TEXT NOT NULL,
  role_family           TEXT NOT NULL DEFAULT 'FACULTY' CHECK (role_family IN ('COUNSELOR','FACULTY','TELECALLER','CENTER_MANAGER','ADMIN')),
  role_key              TEXT NOT NULL DEFAULT '',
  city                  TEXT,
  state_code            TEXT,
  status                TEXT NOT NULL DEFAULT 'Open',
  urgency               TEXT NOT NULL DEFAULT '',
  hiring_mode           TEXT NOT NULL DEFAULT '',
  raised_by             TEXT NOT NULL DEFAULT '',
  raised_by_email       TEXT NOT NULL DEFAULT '',
  raised_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  closed_at             TIMESTAMPTZ,
  notes                 TEXT NOT NULL DEFAULT '',
  hired_candidate_name  TEXT,
  joined_at             DATE,
  exited_at             DATE,
  tenure_days           INT GENERATED ALWAYS AS (CASE WHEN joined_at IS NOT NULL AND exited_at IS NOT NULL THEN (exited_at - joined_at) END) STORED,
  exit_reason           TEXT,
  retention_gate_level  TEXT NOT NULL DEFAULT 'NORMAL' CHECK (retention_gate_level IN ('NORMAL','WARNING','FROZEN_PENDING_CMD')),
  retention_reason      TEXT,
  prior_6m_count        INT NOT NULL DEFAULT 0,
  prior_12m_count       INT NOT NULL DEFAULT 0,
  retention_decision    TEXT CHECK (retention_decision IS NULL OR retention_decision IN ('UNLOCKED','REJECTED','HOLD')),
  retention_unlocked_by TEXT,
  retention_unlocked_at TIMESTAMPTZ,
  retention_unlock_note TEXT,
  offer_status          TEXT NOT NULL DEFAULT '' CHECK (offer_status IN ('','OFFERED','ACCEPTED','AT_RISK','DECLINED','JOINED')),
  joining_date_planned  DATE,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT hiring_tickets_exit_after_join CHECK (exited_at IS NULL OR joined_at IS NULL OR exited_at >= joined_at),
  CONSTRAINT hiring_tickets_unlock_note CHECK (retention_decision IS NULL OR length(btrim(COALESCE(retention_unlock_note,''))) >= 5),
  CONSTRAINT hiring_tickets_unlock_by CHECK (retention_decision IS NULL OR COALESCE(retention_unlocked_by,'') <> '')
);
-- Extend if an earlier build already created the table (idempotent).
ALTER TABLE hiring_tickets ADD COLUMN IF NOT EXISTS retention_gate_level TEXT NOT NULL DEFAULT 'NORMAL';
ALTER TABLE hiring_tickets ADD COLUMN IF NOT EXISTS role_key TEXT NOT NULL DEFAULT '';
ALTER TABLE hiring_tickets ADD COLUMN IF NOT EXISTS retention_unlocked_by TEXT;
ALTER TABLE hiring_tickets ADD COLUMN IF NOT EXISTS retention_unlocked_at TIMESTAMPTZ;
ALTER TABLE hiring_tickets ADD COLUMN IF NOT EXISTS retention_unlock_note TEXT;
CREATE INDEX IF NOT EXISTS idx_v12147_ht_branch_role ON hiring_tickets (LOWER(branch_name), role_key, raised_at DESC);
CREATE INDEX IF NOT EXISTS idx_v12147_ht_status ON hiring_tickets (status, raised_at DESC);
CREATE INDEX IF NOT EXISTS idx_v12147_ht_gate ON hiring_tickets (retention_gate_level) WHERE retention_gate_level <> 'NORMAL';
CREATE INDEX IF NOT EXISTS idx_v12147_ht_city ON hiring_tickets (LOWER(city));

CREATE OR REPLACE FUNCTION samyak_v12147_hiring_ticket_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.role_family := COALESCE(NULLIF(NEW.role_family,''), samyak_v12147_role_family(NEW.role_title));
  NEW.role_key := COALESCE(NULLIF(NEW.role_key,''), samyak_v12147_role_key(NEW.role_title));
  NEW.city := COALESCE(NULLIF(NEW.city,''), samyak_v12147_branch_city(NEW.branch_name));
  NEW.state_code := COALESCE(NULLIF(NEW.state_code,''), NULLIF(UPPER(TRIM(split_part(NEW.branch_name, ' - ', 1))), ''));
  IF TG_OP = 'UPDATE' THEN
    NEW.updated_at := NOW();
    -- A frozen ticket only leaves the freeze through a recorded CMD / HR-Head decision.
    IF OLD.retention_gate_level = 'FROZEN_PENDING_CMD' AND NEW.retention_gate_level <> 'FROZEN_PENDING_CMD'
       AND NEW.retention_decision IS DISTINCT FROM 'UNLOCKED' THEN
      RAISE EXCEPTION 'RETENTION_FREEZE: unlock needs a CMD / HR Head decision (v12.1.47)' USING ERRCODE = '42501';
    END IF;
    IF NEW.retention_decision IS DISTINCT FROM OLD.retention_decision AND NEW.retention_decision IS NOT NULL THEN
      NEW.retention_unlocked_at := NOW();
    END IF;
  ELSE
    NEW.created_at := NOW();
    NEW.updated_at := NOW();
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_v12147_hiring_ticket_guard ON hiring_tickets;
CREATE TRIGGER trg_v12147_hiring_ticket_guard BEFORE INSERT OR UPDATE ON hiring_tickets
  FOR EACH ROW EXECUTE FUNCTION samyak_v12147_hiring_ticket_guard();

CREATE TABLE IF NOT EXISTS hiring_retention_events (
  event_id     BIGSERIAL PRIMARY KEY,
  ticket_id    TEXT NOT NULL REFERENCES hiring_tickets(ticket_id),
  branch_name  TEXT NOT NULL,
  role_family  TEXT NOT NULL,
  event_type   TEXT NOT NULL CHECK (event_type IN ('GATE_EVALUATED','WARNING_EXPLAINED','FROZEN','UNLOCKED','REJECTED','HOLD','HIRE_JOINED','HIRE_EXITED')),
  gate_level   TEXT NOT NULL CHECK (gate_level IN ('NORMAL','WARNING','FROZEN_PENDING_CMD')),
  actor_email  TEXT NOT NULL DEFAULT '',
  note         TEXT NOT NULL DEFAULT '',
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_v12147_hre_ticket ON hiring_retention_events (ticket_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_v12147_hre_branch ON hiring_retention_events (LOWER(branch_name), created_at DESC);
DROP TRIGGER IF EXISTS trg_v12147_hre_insert_only ON hiring_retention_events;
CREATE TRIGGER trg_v12147_hre_insert_only BEFORE UPDATE OR DELETE ON hiring_retention_events
  FOR EACH ROW EXECUTE FUNCTION samyak_v12147_insert_only();

CREATE TABLE IF NOT EXISTS hiring_candidate_pool (
  candidate_id     TEXT PRIMARY KEY,
  full_name        TEXT NOT NULL,
  phone_10         TEXT,
  email            TEXT,
  city             TEXT,
  role_tags        TEXT NOT NULL DEFAULT '',
  skills           TEXT NOT NULL DEFAULT '',
  experience_text  TEXT NOT NULL DEFAULT '',
  source           TEXT NOT NULL CHECK (source IN ('MASTER_2026','TALENTOS','IMPORT_APNA','IMPORT_WORKINDIA','IMPORT_NAUKRI','IMPORT_INDEED','IMPORT_LINKEDIN','IMPORT_OTHER','MANUAL')),
  source_ref       TEXT NOT NULL DEFAULT '',
  status           TEXT NOT NULL DEFAULT '',
  last_contacted_at TIMESTAMPTZ,
  last_contacted_by TEXT,
  imported_by      TEXT NOT NULL DEFAULT '',
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT hcp_phone_shape CHECK (phone_10 IS NULL OR phone_10 ~ '^[6-9][0-9]{9}$'),
  CONSTRAINT hcp_contact CHECK (phone_10 IS NOT NULL OR email IS NOT NULL)
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_v12147_hcp_phone ON hiring_candidate_pool (phone_10) WHERE phone_10 IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uq_v12147_hcp_email ON hiring_candidate_pool (LOWER(email)) WHERE email IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_v12147_hcp_city ON hiring_candidate_pool (LOWER(city));

CREATE TABLE IF NOT EXISTS hiring_sourcing_channels (
  channel_id   TEXT PRIMARY KEY,
  region       TEXT NOT NULL CHECK (region IN ('JAIPUR','RAJASTHAN','GUJARAT','NCR','PAN_INDIA')),
  channel_type TEXT NOT NULL CHECK (channel_type IN ('FB_GROUPS','WA_GROUPS','TELEGRAM','COLLEGES','ITI','JOB_PORTAL','PROFESSIONAL')),
  label        TEXT NOT NULL,
  url_template TEXT NOT NULL CHECK (url_template ~ '^https://'),
  cost_hint    TEXT NOT NULL DEFAULT 'Free',
  sort_ord     INT NOT NULL DEFAULT 100,
  is_active    BOOLEAN NOT NULL DEFAULT TRUE,
  updated_by   TEXT NOT NULL DEFAULT 'seed_v12147',
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS hiring_ticket_channel_posts (
  ticket_id   TEXT NOT NULL REFERENCES hiring_tickets(ticket_id),
  channel_id  TEXT NOT NULL REFERENCES hiring_sourcing_channels(channel_id),
  posted_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  posted_by   TEXT NOT NULL,
  PRIMARY KEY (ticket_id, channel_id)
);

CREATE TABLE IF NOT EXISTS hiring_ticket_activity (
  activity_id  BIGSERIAL PRIMARY KEY,
  ticket_id    TEXT NOT NULL REFERENCES hiring_tickets(ticket_id),
  activity     TEXT NOT NULL CHECK (activity IN ('CALL','WHATSAPP','INTERVIEW_SCHEDULED','INTERVIEW_DONE','NO_SHOW','OFFER','JOINED','NOTE')),
  candidate_id TEXT,
  note         TEXT NOT NULL DEFAULT '',
  actor_email  TEXT NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_v12147_hta_ticket ON hiring_ticket_activity (ticket_id, activity, created_at DESC);

-- Server-enforced freeze: no sourcing / posting / outreach while FROZEN_PENDING_CMD.
CREATE OR REPLACE FUNCTION samyak_v12147_ticket_frozen(p_ticket TEXT) RETURNS BOOLEAN LANGUAGE sql STABLE AS $$
  SELECT COALESCE((SELECT retention_gate_level = 'FROZEN_PENDING_CMD' FROM hiring_tickets WHERE ticket_id = p_ticket), FALSE)
$$;
CREATE OR REPLACE FUNCTION samyak_v12147_posts_freeze_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF samyak_v12147_ticket_frozen(NEW.ticket_id) THEN
    RAISE EXCEPTION 'RETENTION_FREEZE: ticket % is frozen pending CMD / HR Head (v12.1.47)', NEW.ticket_id USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION samyak_v12147_activity_freeze_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.activity IN ('CALL','WHATSAPP','INTERVIEW_SCHEDULED','OFFER') AND samyak_v12147_ticket_frozen(NEW.ticket_id) THEN
    RAISE EXCEPTION 'RETENTION_FREEZE: ticket % is frozen pending CMD / HR Head (v12.1.47)', NEW.ticket_id USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_v12147_posts_freeze ON hiring_ticket_channel_posts;
CREATE TRIGGER trg_v12147_posts_freeze BEFORE INSERT ON hiring_ticket_channel_posts
  FOR EACH ROW EXECUTE FUNCTION samyak_v12147_posts_freeze_guard();
DROP TRIGGER IF EXISTS trg_v12147_activity_freeze ON hiring_ticket_activity;
CREATE TRIGGER trg_v12147_activity_freeze BEFORE INSERT ON hiring_ticket_activity
  FOR EACH ROW EXECUTE FUNCTION samyak_v12147_activity_freeze_guard();

-- ---------------------------------------------------------------------------
-- D. Backfill hiring_tickets
-- ---------------------------------------------------------------------------
CREATE TEMP TABLE _v12147_seed_reqs (req_id TEXT, req_date TEXT, branch TEXT, role TEXT, status TEXT, urgency TEXT, mode TEXT, submitted_by TEXT, matched TEXT, notes TEXT) ON COMMIT DROP;
INSERT INTO _v12147_seed_reqs VALUES
  ('REQU-403781-6247','2026-12-08','MH - Ahmednagar - Savedi','Digital Marketing Trainer','Open','Immediate','External','Ashwini Omprakash Bachha','','Submitted via Portal Request Trainer Form'),
  ('REQU-268787-8942','2026-12-07','RJ - Jaipur - Murlipura','AutoCAD Trainer','Open','Immediate','External','JP - Manisha Swami','','Submitted via Portal Request Trainer Form'),
  ('REQ-261205-556','2026-12-05','MH - Satara - kesarkar peth','Spoken English & Public Speaking','Open','Immediate (Batch Waiting)','Salaried Part Time','STR - Dipali Dilip More','','Spoken English, Grammer and Vocabulary'),
  ('F-3047','2026-12-08','MH - Pune - Chinchwad Station','Data analytics','Open','3 Days is OK','External','AakanshaShinde','',''),
  ('F-3046','2026-12-07','UP - Lucknow - Arjunganj','Spoken Englisj','Open','3 Days is OK','Salaried Part Time','GorakNath','',''),
  ('F-3038','2026-12-03','GJ - Ahmedabad - CG Road','Data Science & Data Analytics (Python, AI, ML, Adv, Excel, Full stack , web technology )','Open','One Week','Not Sure','AnshulGoad','',''),
  ('F-3037','2026-12-02','GJ - Ahmedabad - CG Road','Consoler','Open','One Week','Salaried Full Time','AdarshPatel','',''),
  ('F-3034','2026-11-30','GJ - Ahemdabad - Maninagar','interior design 6 month','Open','3 Days is OK','External','AmishaVadhel','',''),
  ('F-3033','2026-11-28','JK - Kathua - Shivpora Lane','Data Science','Open','This Month','Salaried Full Time','ShivaniSharma','',''),
  ('F-3032','2026-11-28','MH - Satara - kesarkar peth','Advanced Diploma in Data Analytics','Open','3 Days is OK','External','DipaliMore','',''),
  ('F-3028','2026-11-26','GJ - Gandhinagar - Kudasan','Goggke skechup,Vray','Open','3 Days is OK','External','Priyanka','',''),
  ('F-3027','2026-11-26','MH - Ahmednagar - Savedi','3d max','Open','3 Days is OK','External','AshwiniBachha','',''),
  ('F-3019','2026-11-24','RJ - Jaipur - Raja Park','Google sketchup','Open','3 Days is OK','External','LaxmiR','',''),
  ('F-3018','2026-11-24','RJ - Jaipur - Raja Park','Digital marketing Ecommerce','Open','3 Days is OK','Salaried Part Time','LaxmiR','',''),
  ('F-3015','2026-11-23','RJ - Jaipur - Pratap Nagar','Rhino 3d + matrix , 3d max , vray , vastu , googesketcup basically interior diploma','Open','3 Days is OK','Salaried Part Time','Deepika','',''),
  ('F-3014','2026-11-23','RJ - Jaipur - Jagatpura','Autocad, ADID, 3dsmax,','Open','3 Days is OK','Not Sure','SunitaJBharadhiya','',''),
  ('F-3012','2026-11-23','RJ - Jaipur - Vidhyadhar Nagar','CNC','Open','3 Days is OK','External','Nidhi','',''),
  ('F-3010','2026-11-21','DL - Delhi - Badarpur','Counseller','Open','This Month','Salaried Full Time','Zeba','',''),
  ('F-3008','2026-11-21','RJ - Jaipur - Vidhyadhar Nagar','CNC Programing','Open','3 Days is OK','External','SunitaJBharadhiya','',''),
  ('F-2998','2026-11-18','DL - Delhi - Rohini Sec 8','CNC programing','Open','3 Days is OK','Salaried Part Time','MridulaJain','',''),
  ('F-2995','2026-11-17','GJ - Ahmedabad - South Bopal','Advanced Excel ( Online )','Open','3 Days is OK','External','HariomRana','',''),
  ('F-2992','2026-11-16','GJ - Ahmedabad - South Bopal','Spoken English','Open','3 Days is OK','Salaried Part Time','HariomRana','',''),
  ('F-2987','2026-11-14','RJ - Jaipur - Hathoj','spoken eglish','Open','3 Days is OK','Not Sure','KhushiSain','',''),
  ('F-2982','2026-11-12','RJ - Kota - Borkheda','Digital Marketing','Open','3 Days is OK','Salaried Full Time','Krishna','',''),
  ('F-2981','2026-11-12','RJ - Jaipur - Jhotwara','CAD/CAM','Open','One Week','Salaried Part Time','MonikaJhotwara','',''),
  ('F-2976','2026-11-04','RJ - Jaipur - Muhana','Digital Marketing','Open','3 Days is OK','Not Sure','MeenakshiS','',''),
  ('F-2971','2026-11-03','MH - Kolhapur - Rajarampuri','Councellor cum trainer','Open','3 Days is OK','Salaried Full Time','SachiLalwani','',''),
  ('F-2966','2026-11-02','PB - Dhuri - Sherpur Rd','programimg faculty','Open','One Week','Salaried Part Time','GautamJain','',''),
  ('F-2964','2026-11-02','PB - Dhuri - Sherpur Rd','tally faculty','Open','One Week','Salaried Part Time','GautamJain','',''),
  ('F-2962','2026-11-02','RJ - Kota - Talwandi','Digital Marketing','Open','3 Days is OK','Salaried Full Time','Krishna','',''),
  ('F-2961','2026-10-31','GJ - Ahmedabad - South Bopal','SQL','Open','3 Days is OK','External','HariomRana','',''),
  ('F-2950','2026-10-27','GJ - Ahmedabad - South Bopal','CNC programming','Open','One Week','External','MeghnaJoshi','',''),
  ('F-2949','2026-10-27','GJ - Ahmedabad - South Bopal','Data analytics','Open','One Week','External','MeghnaJoshi','',''),
  ('F-2945','2026-10-26','RJ - Jaipur - Bagru','tally+gst','Open','3 Days is OK','Salaried Part Time','ChandraMohanJangid','',''),
  ('F-2925','2026-10-20','TN - Coimbatore - RS Puram','ZBrush, Rhino CAD,3D Matrix','Open','3 Days is OK','External','AshlyArul','',''),
  ('F-2923','2026-10-19','GJ - Ahmedabad - South Bopal','Data Analytics','Open','One Week','External','HariomRana','',''),
  ('F-2907','2026-10-14','RJ - Jaipur - Pratap Nagar','Data Science','Open','3 Days is OK','External','Deepika','',''),
  ('F-2903','2026-10-13','MH - Mumbai - Mira Road','Auto cad','Open','3 Days is OK','External','Asmita','',''),
  ('F-2899','2026-10-12','RJ - Jaipur - Bhankrota','ethical Hacking','Open','3 Days is OK','External','VijayGautam','',''),
  ('F-2890','2026-10-09','TN - Coimbatore - RS Puram','E Commerce','Open','3 Days is OK','External','AshlyArul','',''),
  ('F-2792','2026-09-15','RJ - Jaipur - Brahmpuri','zbrush maya','Open','3 Days is OK','External','Jyoti','',''),
  ('F-2745','2026-09-07','RJ - Jodhpur - Ratanada','3ds max V- Ray','Open','3 Days is OK','External','Aavad','',''),
  ('F-2816','2026-09-21','GJ - Vadodara - Manjalpur','councellor cum(msoffice or spoken)','Hold by Operations','One Week','Salaried Full Time','BadalShah','',''),
  ('F-2723','2026-09-01','MP - Indore - Vijay Nagar','Manual testing','Hold by Operations','3 Days is OK','Not Sure','RupaPal','','dicuss with palak mam'),
  ('F-2641','2026-08-13','MH - Kolhapur - Rajarampuri','Interior designing','Hold by Operations','3 Days is OK','External','SachiLalwani','','as per discuss with girish sir and priynaka man inke forms nhi show hore (addmission form !! and then abhisehk se disucss hua student confirm ni kr raha h'),
  ('F-2508','2026-07-20','MH - Pune - FC Road','Quickbook','Hold by Operations','3 Days is OK','External','BhairaviNavle','','red zone course hai online option diya haii but owner keh rahe hai hold kar do hiring'),
  ('F-2383','2026-07-03','MH - Satara - kesarkar peth','Adsvanced Excel With AI','Hold by Operations','3 Days is OK','External','DipaliMore','',''),
  ('F-2355','2026-07-01','BR - Patna - Kankarbagh','Counsellor','Hold by Operations','3 Days is OK','Salaried Full Time','VipulVyas','','2026-07-13 00:00:00'),
  ('F-2351','2026-07-01','MH - Ahmednagar - Savedi','ADAM 3D','Hold by Operations','3 Days is OK','Salaried Full Time','AshwiniBachha','','online ki baat ho gyi haii'),
  ('F-2349','2026-07-01','JK - Kathua - Shivpora Lane','AUTO CAD','Hold by Operations','This Month','Salaried Part Time','ShivaniSharma','','online ki baat ho gyi haii'),
  ('F-2272','2026-06-22','RJ - Jodhpur - Kudi-Bhagtasni','DIGITAL MARKETTING','Hold by Operations','3 Days is OK','Salaried Part Time','PratibhaJ','',''),
  ('F-2268','2026-06-20','JK - Kathua - Shivpora Lane','ADCA','Hold by Operations','This Month','Salaried Part Time','ShivaniSharma','','online ki baat ho gyi haii'),
  ('F-2199','2026-06-11','HR - Faridabad - Sec7','Sap','Hold by Operations','3 Days is OK','Salaried Part Time','VashnaviRohela','Sakshi','Good'),
  ('F-2157','2026-06-04','JK - Kathua - Shivpora Lane','Cad/Cam','Hold by Operations','3 Days is OK','Salaried Part Time','ShivaniSharma','',''),
  ('F-2146','2026-06-02','GJ - Ahemdabad - Maninagar','SAP MM','Hold by Operations','3 Days is OK','External','AmishaVadhel','Yash/pratik','fistly task handled by anmol she provide twq faculty both has back out now i convinced to the student for online now i am assining task to the avantika ma''am she will handle furtyher'),
  ('F-2142','2026-06-02','DL - Delhi - KalkaJi','PTE','Hold by Operations','One Week','External','VarshaRaheja','','hold by operation'),
  ('F-2138','2026-06-01','MH - Nagpur - Sadar','O level course','Hold by Operations','3 Days is OK','Salaried Part Time','Shafrina','',''),
  ('F-2109','2026-05-28','RJ - Jaipur - Sodala','HR Manager - Staffing','Hold by Operations','3 Days is OK','Salaried Full Time','Rakesh','',''),
  ('F-2075','2026-05-23','DL - Nangloi - Nazafgarh RD','corel draw','Hold by Operations','3 Days is OK','Salaried Part Time','NishaKadyan','','dicuss with palak mam'),
  ('F-1967','2026-05-12','GJ - Ahemdabad - Maninagar','DFAS DIPLOMA IN ADVANCE ACCOUNTING SAP FICO','Hold by Operations','One Week','Salaried Part Time','AmishaVadhel','','dicuss with counsellor he no need within 6months'),
  ('F-1958','2026-05-11','MH - Pune - FC Road','Vedic Maths','Hold by Operations','3 Days is OK','Salaried Part Time','SimranGaikwad','',''),
  ('F-1943','2026-05-07','RJ - Kotpulti - Behror','AUTOCAD','Hold by Operations','3 Days is OK','Salaried Part Time','Rajendra','','hold by opreation admission its not done'),
  ('F-1907','2026-05-01','RJ - Jaipur - Chomu','WEB DEVELOPMENT , FULL STACK,DATA ANALYSIS,DATA SCIENCE','Hold by Operations','3 Days is OK','Salaried Part Time','PriyanshiSharma','',''),
  ('F-1889','2026-04-29','JK - Udhampur - Jamwal Market','consellor','Hold by Operations','3 Days is OK','Salaried Full Time','GautamJain','',''),
  ('F-1888','2026-04-29','JK - Udhampur - Jamwal Market','consellor','Hold by Operations','3 Days is OK','Salaried Full Time','GautamJain','',''),
  ('F-1885','2026-04-29','MH - Pune - Chinchwad Station','External Maeketing activities','Hold by Operations','3 Days is OK','Salaried Full Time','Akanksha','',''),
  ('F-1835','2026-04-23','DL - New Delhi - Kamla Nagar','DIGITAL MARKETTING','Hold by Operations','3 Days is OK','Salaried Full Time','RatiDeol','prem sir','gud'),
  ('F-1814','2026-04-21','DL - Delhi - Shahdara','Counselor','Hold by Operations','3 Days is OK','Salaried Full Time','Stuti','rekha','Location vishwash nagar'),
  ('F-1810','2026-04-21','DL - Delhi - Nangal Raya','Vedic Math','Hold by Operations','One Week','Not Sure','AnuChaudhary','',''),
  ('F-1809','2026-04-21','DL - Delhi - Nangal Raya','Robotics','Hold by Operations','One Week','External','AnuChaudhary','',''),
  ('F-1789','2026-04-18','JK - Kathua - Shivpora Lane','SAP FICO','Hold by Operations','One Week','External','ShivaniSharma','',''),
  ('F-1771','2026-04-16','RJ - Dausa - Agra Road','Counselor','Hold by Operations','3 Days is OK','Salaried Full Time','Meghna','',''),
  ('F-1758','2026-04-14','GJ - Gandhinagar - Kudasan','OET','Hold by Operations','3 Days is OK','External','SonamPadole','',''),
  ('F-1744','2026-04-13','DL - New Delhi - Shakarpur','Digital marketing','Hold by Operations','3 Days is OK','Salaried Part Time','PoojaLaxminagar','Abhijeet','good'),
  ('F-1724','2026-04-10','JK - Kathua - Shivpora Lane','Data SQL and Python','Hold by Operations','One Week','Salaried Part Time','ShivaniSharma','','candidates and data not found and already dicusss with sir in meeting'),
  ('F-1660','2026-04-03','MH - Dhule - Sakri','Digital Marketing','Hold by Operations','3 Days is OK','Salaried Part Time','VipulVyas','','2026-05-09 00:00:00'),
  ('F-1656','2026-04-03','MH - Kolhapur - Rajarampuri','Mobile repairing','Hold by Operations','3 Days is OK','External','SachiLalwani','',''),
  ('F-1613','2026-03-29','MH -Mumbai - Thane','CAP','Hold by Operations','3 Days is OK','External','AmanSharma','','Now No Need Discussed with Jaya Ma''am'),
  ('F-1538','2026-03-18','MH - Mumbai - Ghatkopar','Counselor','Hold by Operations','3 Days is OK','Salaried Full Time','Palak','Anjali Shyam Savita',''),
  ('F-1523','2026-03-17','MH - Ahmednagar - Savedi','SAP Fico','Hold by Operations','3 Days is OK','Salaried Part Time','AshwiniBachha','sakshi','Need External update by branch owner'),
  ('F-1521','2026-03-17','RJ - Jodhpur - Ratanada','PLC scada','Hold by Operations','3 Days is OK','External','IshaBhati','','isha mam se baat hui thi unhone bola ki dono stundnet ne 1000 rs pay kiya ha undono ko hum ne classes bhi di ha 3 classes li ha uske bad dono nhi a rahe or response bhi nahi kar rahe ha'),
  ('F-1516','2026-03-16','RJ - Kota - Gumanpura','Tablue','Hold by Operations','3 Days is OK','Salaried Part Time','Krishna','','Already Training Start'),
  ('F-1515','2026-03-16','RJ - Kota - Talwandi','Power Bi','Hold by Operations','3 Days is OK','Salaried Part Time','Krishna','','Already Training Start'),
  ('F-1495','2026-03-13','MH - Mumbai - Kandivali West','coding and programing faculty','Hold by Operations','3 Days is OK','Salaried Part Time','Ajit','','2026-03-18 00:00:00'),
  ('F-1470','2026-03-11','DL - Delhi - KalkaJi','PLC & SCADA','Hold by Operations','One Week','External','VarshaRaheja','',''),
  ('F-1467','2026-03-11','DL - Delhi - Badarpur','ADCA','Hold by Operations','3 Days is OK','Salaried Part Time','Zeba','faiz','gud'),
  ('F-1444','2026-03-05','GJ - Surat - Mota Varachha','Fashion & Textile design (With AI Preferd)','Hold by Operations','3 Days is OK','External','Dhruvi','','hold from branch'),
  ('F-1371','2026-02-21','MH - Ahmednagar - Savedi','Spoken English','Hold by Operations','3 Days is OK','Salaried Part Time','AshwiniBachha','sanika','join at 24 feb'),
  ('F-1336','2026-02-16','HR - Faridabad - Sec7','Counselor','Hold by Operations','This Month','Salaried Full Time','HemaRathore','','closed'),
  ('F-1319','2026-02-12','MH - Satara - kesarkar peth','Digital Marketing','Hold by Operations','3 Days is OK','Salaried Part Time','ManaliChavan','',''),
  ('F-1257','2026-02-02','HR - Gurugram - Sector-14','adid','Hold by Operations','3 Days is OK','Salaried Part Time','ChanchalRajput','','Hold'),
  ('F-1244','2026-01-31','DL - Delhi - Dwarka','full stack developer','Hold by Operations','3 Days is OK','Salaried Part Time','MeenakshiT','',''),
  ('F-1137','2026-01-20','MH -Mumbai - Thane','Certified Accountant Professional (Tally gst itr)','Hold by Operations','3 Days is OK','External','AmanSharma','',''),
  ('F-1128','2026-01-19','DL - Delhi - Dwarka','interior designning','Hold by Operations','3 Days is OK','Salaried Part Time','MeenakshiT','','As a discuss wid mamta mam hold by operation'),
  ('F-1033','2026-01-06','HR - Gurugram - Sector-14','spoken english','Hold by Operations','3 Days is OK','Salaried Full Time','TulsiJ','',''),
  ('F-974','2025-12-29','MH - Mumbai - Andheri','Counselor','Hold by Operations','3 Days is OK','Salaried Full Time','Sarwar','',''),
  ('F-962','2025-12-26','HR - Gurugram - Sector-14','Solidwork','Hold by Operations','3 Days is OK','Salaried Part Time','TulsiJ','',''),
  ('F-919','2025-12-19','AS - Guwahati - Paltan Bazaar','PERSONALITY DEVELOPMENT','Hold by Operations','3 Days is OK','Salaried Part Time','ShreyaRoy','',''),
  ('F-254','2025-08-22','HR - Gurugram - New Colony','Artcam','Hold by Operations','3 Days is OK','Salaried Part Time','GopalS','',''),
  ('F-155','2025-08-01','MH - Mumbai - Mira Road','CCNA','Hold by Operations','3 Days is OK','Salaried Part Time','ShabnamS','',''),
  ('F-151','2025-07-31','PB - Mohali, Zirakpur - Dhakoli','Autocad, Graphic Designing, PLC','Hold by Operations','3 Days is OK','Salaried Part Time','SonikaZ','',''),
  ('F-3024','2026-11-26','UP - Agra - Khandari','DM','Hold by Accounts','3 Days is OK','Salaried Part Time','ManishaPaliwal','',''),
  ('F-3023','2026-11-26','UP - Agra - Khandari','ARTCAM','Hold by Accounts','3 Days is OK','Salaried Part Time','ManishaPaliwal','',''),
  ('F-3005','2026-11-20','MH - Pune - FC Road','Spoken English','Hold by Accounts','3 Days is OK','Salaried Part Time','Monika','',''),
  ('F-3004','2026-11-20','MH - Pune - FC Road','Tally with GST','Hold by Accounts','3 Days is OK','Salaried Part Time','Monika','',''),
  ('F-2975','2026-11-04','BR - Munger - Pipal Pati Road','Programming languages , Autocad , Data Science','Hold by Accounts','3 Days is OK','Salaried Part Time','Vidit','',''),
  ('F-2880','2026-10-05','MH - Pune - FC Road','SAP MM','Hold by Accounts','3 Days is OK','Salaried Part Time','RaviRamteke','',''),
  ('F-2754','2026-09-08','MP - Indore - Vijay Nagar','Gst','Hold by Accounts','3 Days is OK','Not Sure','RupaPal','',''),
  ('F-2693','2026-08-25','UP - Agra - Khandari','digital marketing, E-Commerce','Hold by Accounts','3 Days is OK','Salaried Part Time','ManishaPaliwal','',''),
  ('F-2636','2026-08-11','HP - Mandi - Padhar','Talley','Hold by Accounts','3 Days is OK','Salaried Part Time','VikkyBharti','',''),
  ('F-2613','2026-08-06','AR - Aalo - Bazoo Gumin','Autocad','Hold by Accounts','This Month','Salaried Full Time','PinakDeka','','dicuss with sir and mam royalty ni aai so work ni start kiya'),
  ('F-2556','2026-07-29','UP - Lucknow - Gomti Nagar','DIGITAL MARKETING','Hold by Accounts','3 Days is OK','Salaried Part Time','VarshaTiwari','',''),
  ('F-2555','2026-07-29','UP - Lucknow - Gomti Nagar','tally+excel +basic computer+ccc','Hold by Accounts','3 Days is OK','Salaried Full Time','VarshaTiwari','shankar','INKI ROYALTI NI THI MAINE ISPE WORK 4 AGUST SE SURU KIYA H AFTER SUCESS MANAGER INSTRACTIONS'),
  ('F-2493','2026-07-18','UP - Agra - Khandari','digital marketing, E- Commerce','Hold by Accounts','3 Days is OK','Salaried Part Time','ManishaPaliwal','',''),
  ('F-2452','2026-07-13','UP - Agra - Khandari','programing , hardware , NETWORKING','Hold by Accounts','3 Days is OK','Salaried Part Time','ManishaPaliwal','',''),
  ('F-2244','2026-06-17','MP - Indore - Bhanwarkua','ETHICAL HACKING','Hold by Accounts','One Week','Salaried Part Time','Pravisha','',''),
  ('F-2232','2026-06-16','MP - Indore - Bhanwarkua','PYTHON, SQL, FRONT END BACKEND , ETHICAL HACKING, DATA SCIENCE, DATA ANALYTICS, MERN STACK, MEAN STACK','Hold by Accounts','One Week','Salaried Full Time','Pravisha','',''),
  ('F-2229','2026-06-16','UP - Lucknow - Krishna Nagar','Graphic designing+Adobe video editing','Hold by Accounts','3 Days is OK','Salaried Part Time','TanishaJoshi','',''),
  ('F-2208','2026-06-14','DL - Delhi - Dwarka Mode','Admission counsellor','Hold by Accounts','3 Days is OK','Salaried Full Time','NehaLamba','',''),
  ('F-2196','2026-06-10','KA - Bangalore - Kengeri','devop with aws','Hold by Accounts','3 Days is OK','Salaried Part Time','RohiniM','',''),
  ('F-2194','2026-06-10','KA - Bangalore - Kengeri','ethical hacking','Hold by Accounts','3 Days is OK','Salaried Part Time','RohiniM','','because of royalty'),
  ('F-2061','2026-05-21','HR - Gurugram - Sector-31','Counsellor And Calling','Hold by Accounts','3 Days is OK','Salaried Full Time','Himanshi','',''),
  ('F-2060','2026-05-21','HR - Gurugram - Sector-31','Basic to Advance computer , ms-Office , Tally GST , Power Bi , SQL','Hold by Accounts','3 Days is OK','Salaried Full Time','Himanshi','','BUDGET 22K'),
  ('F-1974','2026-05-13','JK - Kathua - Shivpora Lane','Data Analytics','Hold by Accounts','One Week','Salaried Full Time','ShivaniSharma','',''),
  ('F-1963','2026-05-11','KA - Bangalore - Kengeri','tally+gst and spoken english','Hold by Accounts','3 Days is OK','Salaried Full Time','RohiniM','',''),
  ('F-1945','2026-05-08','MP - Bhopal - Indrapuri','tellecaller','Hold by Accounts','3 Days is OK','Salaried Full Time','Darshana','aditi negi','gud candidate'),
  ('F-1544','2026-03-18','MH - Satara - kesarkar peth','Faculty / Counselor','Hold by Accounts','3 Days is OK','Salaried Full Time','DipaliMore','',''),
  ('F-1334','2026-02-14','DL - New Delhi - Kamla Nagar','programming','Hold by Accounts','3 Days is OK','Not Sure','Komal','','After 7pm schedule interview- hold by komal maam'),
  ('F-1270','2026-02-04','DL - Delhi - Dwarka Mode','Digital marketing , graphic designing','Hold by Accounts','3 Days is OK','Salaried Part Time','NehaLamba','',''),
  ('F-1023','2026-01-04','HR - Gurugram - Sector-31','Counsellor','Hold by Accounts','3 Days is OK','Salaried Full Time','Himanshi','',''),
  ('F-1003','2026-01-01','RJ - Jaipur - Chomu','SAP-FICO , MM','Hold by Accounts','3 Days is OK','Salaried Part Time','PriyanshiSharma','',''),
  ('F-973','2025-12-29','RJ - Churu - Sardar Shahar','DM, Web, E commerce.....','Hold by Accounts','One Week','Salaried Full Time','Simran','',''),
  ('F-784','2025-11-28','DL - New Delhi - Rohini','Need Counsellor','Hold by Accounts','One Week','Salaried Full Time','AmanSinghla','',''),
  ('F-757','2025-11-26','MH - Mumbai - Ghansoli','Counselling','Hold by Accounts','3 Days is OK','Salaried Full Time','Mukund','',''),
  ('F-735','2025-11-22','UP - Agra - Khandari','programing language and data analytics','Hold by Accounts','3 Days is OK','Salaried Part Time','ManishaPaliwal','','Taken work from Hemlata on 29 Nov , Taken from Pooja 17th DEC'),
  ('F-725','2025-11-21','PB - Mohali, Zirakpur - Dhakoli','Counsellor','Hold by Accounts','3 Days is OK','Salaried Full Time','Ajit','',''),
  ('F-692','2025-11-14','KA - Bangalore - Kengeri','Adobe premie Pro','Hold by Accounts','3 Days is OK','Salaried Part Time','RohiniM','',''),
  ('F-675','2025-11-12','RJ - Jodhpur - Ratanada','SPOKEN ENGLISH','Hold by Accounts','3 Days is OK','Salaried Part Time','Ajit','',''),
  ('F-508','2025-10-16','RJ - Churu - Sardar Shahar','Basic, Tally, Banking, Auto Cad.......','Hold by Accounts','This Month','Salaried Full Time','Simran','','Royalti nhi aai'),
  ('F-472','2025-10-04','RJ - Churu - Sardar Shahar','Graphic Design','Hold by Accounts','3 Days is OK','Salaried Part Time','Simran','',''),
  ('F-3045','2026-12-07','PB - Dhuri - Sherpur Rd','Graphic','Hired','3 Days is OK','Salaried Part Time','Franchise','Diljoot','good candicate'),
  ('F-3044','2026-12-07','GJ - Rajkot - Raval Nagar','autocad','Hired','3 Days is OK','External','DharmikZ','Bansi',''),
  ('F-3043','2026-12-07','RJ - Kota - Talwandi','Counselor','Hired','3 Days is OK','Salaried Full Time','Krishna','suman','Good candidate'),
  ('F-3042','2026-12-05','GJ - Ahemdabad - Maninagar','spoken english','Hired','3 Days is OK','External','AmishaVadhel','giri sir',''),
  ('F-3041','2026-12-04','UP - Lucknow - Gomti Nagar','Tally GST','Hired','3 Days is OK','External','VarshaTiwari','Preeti',''),
  ('F-3039','2026-12-03','BR - Patna - Khazanchi Rd','Spoken','Hired','3 Days is OK','Salaried Part Time','ShaluKumari','Ravi',''),
  ('F-3035','2026-12-01','MH - Pune - Lohegaon','Cloud Computing','Hired','3 Days is OK','External','Krushanalata','Rushikesh',''),
  ('F-3026','2026-11-26','MP - Ujjain - Freeganj','Faculty / Counselor','Hired','3 Days is OK','Salaried Full Time','Yamini','Khushi',''),
  ('F-3022','2026-11-25','UP - Agra - Khandari','Counselor','Hired','3 Days is OK','Salaried Full Time','ManishaPaliwal','taniya',''),
  ('F-3021','2026-11-24','DL - Delhi - Krishan Vihar','Counselor','Hired','3 Days is OK','Salaried Part Time','AshishAggarwal','preeti',''),
  ('F-2996','2026-11-17','MP - Ujjain - Freeganj','Digital Marketing','Hired','3 Days is OK','Salaried Part Time','Yamini','Sumit','He is a good candidate and asking for pay 10k for 1 hour monthly basis branch alresdy has a candidate for digital he will leave the company after dec so after that they will hire sumit'),
  ('F-2983','2026-11-12','JK - Udhampur - Jamwal Market','DIPLOMA IN 3D ANIMATIONS AND MULTIMEDIA','Hired','3 Days is OK','Salaried Part Time','SheetalDevi','',''),
  ('F-2979','2026-11-06','DL - Delhi - GTB New','Data analytics','Hired','3 Days is OK','Salaried Part Time','Rizwana','sania','best trainer'),
  ('F-2973','2026-11-04','GJ - Ahmedabad - Navrangpura','counselor','Hired','3 Days is OK','Salaried Full Time','MeetBhatt','heena',''),
  ('F-2965','2026-11-02','PB - Dhuri - Sherpur Rd','animation +dm faculty','Hired','One Week','Salaried Part Time','GautamJain','Rahul',''),
  ('F-2947','2026-10-27','HR - Gurugram - Sector-56','COUNSELOR CUM FACULTY','Hired','One Week','Salaried Full Time','DevRathore','janvi',''),
  ('F-2946','2026-10-27','MH - Ahmednagar - Savedi','Counsellor','Hired','3 Days is OK','Salaried Part Time','AshwiniBachha','Saloni',''),
  ('F-2734','2026-09-06','MH - Pune - Chinchwad Station','SAP FICO','Hired','3 Days is OK','External','MaitreyeeDeshmukh','',''),
  ('F-2638','2026-08-11','DL - Delhi - Nangal Raya','Graphic Designing','Hired','3 Days is OK','Salaried Part Time','AnuChaudhary','naha','good'),
  ('F-2624','2026-08-08','HR - Gurugram - Manesar','Counsellor - Tele caller','Hired','3 Days is OK','Salaried Full Time','Priyanka','',''),
  ('F-2623','2026-08-08','HR - Gurugram - Manesar','Counsellor','Hired','3 Days is OK','Salaried Full Time','Priyanka','',''),
  ('F-2565','2026-07-31','HR - Gurugram - Sector-66','Digital Marketing','Hired','3 Days is OK','Salaried Part Time','AarzooPanwar','archana','iss timing par faculty nhi mil rahi haii 1 se 2 candidates diye hai but not good knowledge about digital marketing ek aaj hire kiya hai kal visit karengi'),
  ('F-2536','2026-07-27','HR - Gurugram - Sector-66','Spoken English','Hired','3 Days is OK','Salaried Part Time','AarzooPanwar','shreya','good candidate'),
  ('F-2422','2026-07-08','RJ - Ajmer - Vaishali Nagar','data science/ data analytics/all technical language','Hired','3 Days is OK','Salaried Full Time','VinitaJaiswal','',''),
  ('F-2172','2026-06-08','DL - Delhi - Krishan Vihar','E-Commerce','Hired','3 Days is OK','External','AshishAggarwal','tannu','gud'),
  ('F-3031','2026-11-28','MH - Satara - kesarkar peth','UI-UX Designing','Closed','One Week','External','DipaliMore','','programming ki need he only UIUX ki faculty he'),
  ('F-3030','2026-11-28','GJ - Ahmedabad - CG Road','Adv. Python','Closed','3 Days is OK','External','AnshulGoad','',''),
  ('F-3029','2026-11-26','GJ - Ahemdabad - Maninagar','BASIC COMPUTER AND CCCAND TALLY+GST','Closed','3 Days is OK','Salaried Part Time','AmishaVadhel','Manisha',''),
  ('F-3020','2026-11-24','AS - Guwahati - Paltan Bazaar','Ccna','Closed','3 Days is OK','External','DivyanshuDas','','given resumer to the owner'),
  ('F-3017','2026-11-24','BR - Patna - Khazanchi Rd','Diploma in civil','Closed','3 Days is OK','Not Sure','ShaluKumari','',''),
  ('F-3016','2026-11-23','HR - Gurugram - Sector-56','UI-UX Designing','Closed','3 Days is OK','Salaried Part Time','AjayRai','Pawan sir','trainer role best he'),
  ('F-3013','2026-11-23','MP - Mandsaur - BPL Chouraha','abode premeire pro- video editing','Closed','3 Days is OK','Salaried Part Time','TinaDamar','',''),
  ('F-3011','2026-11-21','RJ - Jaipur - Sanganer','accounts','Closed','3 Days is OK','Salaried Part Time','KarishmaGangwal','',''),
  ('F-3009','2026-11-21','DL - Delhi - Krishan Vihar','DIGITAL MARKETING','Closed','3 Days is OK','External','AshishAggarwal','priyansg',''),
  ('F-3007','2026-11-21','UP - Aligarh - Laxmi Bai Marg','Advance diplome Ethical hacking','Closed','3 Days is OK','Salaried Part Time','NehaSingh','',''),
  ('F-3006','2026-11-21','HR - Gurugram - Sector-56','Python','Closed','3 Days is OK','Salaried Part Time','AjayRai','pawan sir','good trainer'),
  ('F-3003','2026-11-20','MP - Jabalpur - Napier Town','tally + gst','Closed','3 Days is OK','Salaried Part Time','KajalRathore','Monika',''),
  ('F-3001','2026-11-19','MH - Pune - Chinchwad Station','BACIS COMPUTER AND ADV EXCEL','Closed','3 Days is OK','External','AakanshaShinde','suraj',''),
  ('F-3000','2026-11-18','BR - Patna - Kankarbagh','AI','Closed','3 Days is OK','Salaried Full Time','Vijaylaxmi','MUHAMMAD EHTESHAM',''),
  ('F-2999','2026-11-18','RJ - Jaipur - DCM Ajmer RD','counsellor','Closed','This Month','Salaried Full Time','Rakesh','',''),
  ('F-2997','2026-11-18','DL - Delhi - Rohini Sec 8','auto cad','Closed','3 Days is OK','Salaried Part Time','MridulaJain','nitesh',''),
  ('F-2993','2026-11-16','MH - Ahmednagar - Savedi','3 D MAX','Closed','3 Days is OK','External','AshwiniBachha','','as per the discuission with counsellor they already have trainer so the task is in no more need'),
  ('F-2991','2026-11-16','DL - Delhi - Rohini Sec 8','Tally GST','Closed','3 Days is OK','Salaried Part Time','ShwetaDubey','dimpy','best candidate'),
  ('F-2990','2026-11-16','RJ - Jaipur - Gopalpura','Z BRUSH','Closed','3 Days is OK','External','Rakhi','',''),
  ('F-2989','2026-11-14','MP - Mandsaur - BPL Chouraha','Spoken english','Closed','3 Days is OK','Salaried Part Time','TinaDamar','',''),
  ('F-2988','2026-11-14','GJ - Vadodara - Raopura','Counselor','Closed','One Week','Salaried Full Time','Franchise','heli','best'),
  ('F-2986','2026-11-13','RJ - Jaipur - Gopalpura','Autocad and Graphic Designing','Closed','3 Days is OK','Salaried Part Time','Rakhi','',''),
  ('F-2985','2026-11-13','RJ - Jaipur - Gopalpura','Tally, Excel, Word, Accounting etc','Closed','3 Days is OK','Salaried Part Time','KhushiY','',''),
  ('F-2984','2026-11-12','DL - Delhi - Krishan Vihar','Spoken English and Digital Marketing','Closed','3 Days is OK','External','AshishAggarwal','rupam','best trainer'),
  ('F-2978','2026-11-06','MH - Pune - FC Road','Autocad civil 3D','Closed','3 Days is OK','Salaried Part Time','Monika','Purushottam',''),
  ('F-3040','2026-12-04','DL - Delhi - Uttam Nagar','na','Wrong form','3 Days is OK','Salaried Full Time','Hiring','',''),
  ('F-3036','2026-12-01','GJ - Ahmedabad - CG Road','Test form by Girish','Wrong form','3 Days is OK','Salaried Full Time','ShilpaGoyal','',''),
  ('F-3025','2026-11-26','UP - Agra - Khandari','COUNSEOR','Wrong form','3 Days is OK','Salaried Full Time','ManishaPaliwal','',''),
  ('F-3002','2026-11-19','DL - Delhi - Krishan Vihar','Digital marketing','Wrong form','3 Days is OK','Salaried Part Time','AshishAggarwal','','good candidate'),
  ('F-2994','2026-11-17','UP - Lucknow - LDA Colony','Faculty / Counselor','Wrong form','3 Days is OK','Salaried Part Time','ShurbiGupta','',''),
  ('F-2980','2026-11-10','BR - Patna - Kankarbagh','Faculty / Counselor','Wrong form','This Month','Salaried Full Time','Vijaylaxmi','',''),
  ('F-2955','2026-10-30','MH - Dhule - Sakri','Faculty / Counselor','Wrong form','3 Days is OK','Not Sure','VaishnaviDattatrayJadhav','',''),
  ('F-2913','2026-10-15','DL - Delhi - Nangal Raya','PCB Design','Wrong form','3 Days is OK','External','AnuChaudhary','',''),
  ('F-2873','2026-10-03','AR - Aalo - Bazoo Gumin','AUTOCAD','Wrong form','One Week','Salaried Full Time','Priyanka','','location is not available at the job portals'),
  ('F-2863','2026-09-30','JK - Udhampur - Jamwal Market','CERTIFIED ACCOUNTS PROFESSIONAL','Wrong form','One Week','Salaried Part Time','SheetalDevi','','already updated to the branch owner there is data issue'),
  ('F-2781','2026-09-12','DL - Delhi - Dashrathpuri','xyz','Wrong form','3 Days is OK','Salaried Full Time','Tulika','',''),
  ('F-2779','2026-09-12','MH - Pune - Chinchwad Station','MS Project','Wrong form','3 Days is OK','External','MaitreyeeDeshmukh','',''),
  ('F-2889','2026-10-09','MH - Dhule - Sakri','Tally+GST','Duplicate','3 Days is OK','Not Sure','VaishnaviDattatrayJadhav','',''),
  ('F-2874','2026-10-03','MH - Pune - Lohegaon','Telecaller(Counsellor)','Duplicate','3 Days is OK','Salaried Full Time','Krushanalata','',''),
  ('F-2872','2026-10-01','GJ - Ahmedabad - Navrangpura','English','Duplicate','3 Days is OK','Salaried Part Time','MeetBhatt','',''),
  ('F-2862','2026-09-30','JK - Udhampur - Jamwal Market','Advance diploma in 3d animation and Multimedia','Duplicate','This Month','Salaried Part Time','SheetalDevi','',''),
  ('F-2839','2026-09-25','RJ - Jaipur - Bagru','digital marketing','Duplicate','3 Days is OK','Salaried Part Time','ChandraMohanJangid','',''),
  ('F-2835','2026-09-24','RJ - Jaipur - Vidhyadhar Nagar','Digital Marketing + E -commerce','Duplicate','3 Days is OK','Not Sure','MeenakshiGupta','',''),
  ('F-2820','2026-09-21','CG - Raipur - Tatibandh','Spoken English','Duplicate','3 Days is OK','Salaried Part Time','AnnuSahu','',''),
  ('F-2818','2026-09-21','MH - Dhule - Sakri','Basic Computer, java , digital marketing, python etc','Duplicate','3 Days is OK','Salaried Full Time','VaishnaviDattatrayJadhav','',''),
  ('F-2817','2026-09-21','MH - Dhule - Sakri','Counselor','Duplicate','3 Days is OK','Salaried Full Time','VaishnaviDattatrayJadhav','',''),
  ('F-2760','2026-09-09','MH - Satara - kesarkar peth','Programming, Digital Marketing or any other course with counsellor','Duplicate','3 Days is OK','Salaried Full Time','DipaliMore','',''),
  ('F-2726','2026-09-01','MH - Kolhapur - Rajarampuri','Advance diploma in ethical hacking','Duplicate','3 Days is OK','Salaried Part Time','SachiLalwani','',''),
  ('F-2671','2026-08-20','MP - Mandsaur - BPL Chouraha','Digital Marketing','Duplicate','3 Days is OK','Salaried Part Time','TinaDamar','','')
;

-- Seed v6.90 (214 requisitions) — branch / role / status exactly as recorded; raised_at = request date (IST noon).
INSERT INTO hiring_tickets (ticket_id, source, branch_name, role_title, role_family, status, urgency, hiring_mode, raised_by, raised_at, notes, hired_candidate_name, closed_at)
SELECT s.req_id, 'SEED_V690', s.branch, COALESCE(NULLIF(s.role,''), 'Unspecified role'), samyak_v12147_role_family(s.role), COALESCE(NULLIF(s.status,''),'Open'),
       s.urgency, s.mode, s.submitted_by,
       COALESCE(to_timestamp(NULLIF(s.req_date,'') || ' 12:00', 'YYYY-MM-DD HH24:MI') AT TIME ZONE 'Asia/Kolkata', NOW()),
       s.notes,
       CASE WHEN s.status ILIKE 'hired' THEN NULLIF(s.matched,'') END,
       NULL
  FROM _v12147_seed_reqs s
 WHERE COALESCE(s.branch,'') <> ''
ON CONFLICT (ticket_id) DO NOTHING;

-- v9.70 custom portal requests (not in the seed)
INSERT INTO hiring_tickets (ticket_id, source, branch_name, role_title, role_family, status, urgency, hiring_mode, raised_by, raised_by_email, raised_at, notes)
SELECT c.req_id, 'PORTAL_V970', c.req_json->>'branch', COALESCE(NULLIF(c.req_json->>'courseOrRole',''),'Unspecified role'),
       samyak_v12147_role_family(c.req_json->>'courseOrRole'), COALESCE(NULLIF(c.req_json->>'status',''),'Open'),
       COALESCE(c.req_json->>'urgency',''), COALESCE(c.req_json->>'hiringMode',''), COALESCE(c.req_json->>'autoOwner',''),
       LOWER(COALESCE(c.req_json->>'requestedByEmail','')), c.created_at, 'Portal Request Trainer Form (v9.70)'
  FROM portal_custom_hiring_reqs_v970 c
 WHERE COALESCE(c.req_json->>'branch','') <> ''
ON CONFLICT (ticket_id) DO NOTHING;

-- v2.74 requisitions
INSERT INTO hiring_tickets (ticket_id, source, branch_name, role_title, role_family, status, urgency, hiring_mode, raised_by, raised_by_email, raised_at, notes)
SELECT r.req_id, 'REQ_V274', r.branch_name, COALESCE(NULLIF(r.course_or_role,''),'Unspecified role'), samyak_v12147_role_family(r.course_or_role),
       COALESCE(NULLIF(r.status,''),'Open'), COALESCE(r.urgency,''), COALESCE(r.hiring_type,''), COALESCE(r.requested_by,''),
       LOWER(COALESCE(r.payload_json->>'submittedByEmail','')), r.created_at, COALESCE(r.payload_json->>'notes','')
  FROM mumbai_hiring_requisitions_v274 r
 WHERE COALESCE(r.branch_name,'') <> ''
ON CONFLICT (ticket_id) DO NOTHING;

-- Latest Hiring Cockpit status (v9.70 overlay) wins; closed / hired get a closed_at.
UPDATE hiring_tickets t
   SET status = u.status,
       closed_at = CASE WHEN u.status ~* '^(closed|hired|wrong form|duplicate)' THEN COALESCE(t.closed_at, u.updated_at) ELSE t.closed_at END,
       hired_candidate_name = CASE WHEN u.status ~* '^hired' THEN COALESCE(NULLIF(u.matched_trainer,''), t.hired_candidate_name) ELSE t.hired_candidate_name END
  FROM (SELECT DISTINCT ON (req_id) req_id, status, matched_trainer, updated_at FROM portal_hiring_updates_v970 WHERE COALESCE(status,'') <> '' ORDER BY req_id, updated_at DESC) u
 WHERE u.req_id = t.ticket_id;
UPDATE hiring_tickets SET closed_at = COALESCE(closed_at, raised_at)
 WHERE closed_at IS NULL AND status ~* '^(closed|hired|wrong form|duplicate)';

-- Prior-vacancy counts per ticket (same branch + role key, earlier tickets; wrong-form / duplicate excluded).
UPDATE hiring_tickets t SET
  prior_6m_count = (SELECT COUNT(*) FROM hiring_tickets p WHERE LOWER(p.branch_name) = LOWER(t.branch_name) AND p.role_key = t.role_key
                      AND p.ticket_id <> t.ticket_id AND p.raised_at < t.raised_at AND p.raised_at >= t.raised_at - INTERVAL '180 days'
                      AND p.status !~* '^(wrong form|duplicate)'),
  prior_12m_count = (SELECT COUNT(*) FROM hiring_tickets p WHERE LOWER(p.branch_name) = LOWER(t.branch_name) AND p.role_key = t.role_key
                      AND p.ticket_id <> t.ticket_id AND p.raised_at < t.raised_at AND p.raised_at >= t.raised_at - INTERVAL '365 days'
                      AND p.status !~* '^(wrong form|duplicate)');

-- ---------------------------------------------------------------------------
-- D. Candidate pool backfill (deduped by 10-digit phone)
-- ---------------------------------------------------------------------------
INSERT INTO hiring_candidate_pool (candidate_id, full_name, phone_10, city, role_tags, skills, source, source_ref, status, last_contacted_by, imported_by)
SELECT DISTINCT ON (ph) 'HCP-M-' || m.candidate_id, INITCAP(TRIM(m.candidate_name)), ph, NULLIF(TRIM(m.location),''),
       TRIM(COALESCE(m.profile,'')), TRIM(COALESCE(m.course,'')), 'MASTER_2026', m.candidate_id, TRIM(COALESCE(m.status,'')),
       NULLIF(TRIM(m.called_by),''), 'seed_v12147'
  FROM (SELECT *, RIGHT(regexp_replace(COALESCE(mobile,''), '\D', '', 'g'), 10) AS ph FROM samyak_hiring_2026_master_ssot_v12135) m
 WHERE m.ph ~ '^[6-9][0-9]{9}$' AND COALESCE(TRIM(m.candidate_name),'') <> ''
 ORDER BY ph, m.sheet_row_num DESC NULLS LAST
ON CONFLICT DO NOTHING;
INSERT INTO hiring_candidate_pool (candidate_id, full_name, phone_10, email, city, role_tags, skills, source, source_ref, status, imported_by)
SELECT 'HCP-T-' || t.candidate_id, INITCAP(TRIM(t.candidate_name)), t.ph, NULLIF(LOWER(TRIM(t.email)),''), samyak_v12147_branch_city(t.target_branch),
       TRIM(COALESCE(t.role_applied,'')), '', 'TALENTOS', t.candidate_id, TRIM(COALESCE(t.pipeline_stage,'')), 'seed_v12147'
  FROM (SELECT *, RIGHT(regexp_replace(COALESCE(mobile_e164,''), '\D', '', 'g'), 10) AS ph FROM hiring_talentos) t
 WHERE t.ph ~ '^[6-9][0-9]{9}$' AND COALESCE(TRIM(t.candidate_name),'') <> ''
ON CONFLICT DO NOTHING;

-- ---------------------------------------------------------------------------
-- E. Sourcing directory seed (search / portal links only; {role} and {city} are filled by the server)
-- ---------------------------------------------------------------------------
INSERT INTO hiring_sourcing_channels (channel_id, region, channel_type, label, url_template, cost_hint, sort_ord) VALUES
  ('PI-APNA',      'PAN_INDIA', 'JOB_PORTAL',  'Apna — post a job',                  'https://apna.co/', 'Free basic', 10),
  ('PI-WORKINDIA', 'PAN_INDIA', 'JOB_PORTAL',  'WorkIndia — employer post',          'https://www.workindia.in/employers/', 'Free / paid', 20),
  ('PI-INDEED',    'PAN_INDIA', 'JOB_PORTAL',  'Indeed — post a job',                'https://employers.indeed.com/', 'Free basic', 30),
  ('PI-NAUKRI',    'PAN_INDIA', 'JOB_PORTAL',  'Naukri — job posting / Resdex',      'https://recruit.naukri.com/', 'Paid', 40),
  ('PI-LINKEDIN',  'PAN_INDIA', 'PROFESSIONAL','LinkedIn — free job post',           'https://www.linkedin.com/talent/post-a-job', 'Free basic', 50),
  ('PI-FB-GROUPS', 'PAN_INDIA', 'FB_GROUPS',   'Facebook groups — "{role} jobs {city}"', 'https://www.facebook.com/search/groups/?q={role}%20jobs%20{city}', 'Free', 60),
  ('PI-TELEGRAM',  'PAN_INDIA', 'TELEGRAM',    'Telegram job channels — search "{city} jobs"', 'https://www.google.com/search?q=site%3At.me+%22{city}%22+jobs', 'Free', 70),
  ('PI-WA-GROUPS', 'PAN_INDIA', 'WA_GROUPS',   'WhatsApp job groups — search "{city} jobs"', 'https://www.google.com/search?q=%22chat.whatsapp.com%22+%22{city}%22+jobs', 'Free', 80),
  ('PI-COLLEGES',  'PAN_INDIA', 'COLLEGES',    'Colleges near {city} (placement cells)', 'https://www.google.com/maps/search/colleges+in+{city}', 'Free', 90),
  ('PI-ITI',       'PAN_INDIA', 'ITI',         'ITIs near {city}',                   'https://www.google.com/maps/search/ITI+in+{city}', 'Free', 100),
  ('JP-FB-GROUPS', 'JAIPUR',    'FB_GROUPS',   'Facebook — "Jobs in Jaipur" groups', 'https://www.facebook.com/search/groups/?q=jobs%20in%20jaipur', 'Free', 11),
  ('JP-COLLEGES',  'JAIPUR',    'COLLEGES',    'Jaipur colleges — placement cells',  'https://www.google.com/maps/search/colleges+in+jaipur', 'Free', 12),
  ('JP-ITI',       'JAIPUR',    'ITI',         'Jaipur ITIs',                        'https://www.google.com/maps/search/ITI+in+jaipur', 'Free', 13),
  ('RJ-FB-GROUPS', 'RAJASTHAN', 'FB_GROUPS',   'Facebook — "Rajasthan jobs" groups', 'https://www.facebook.com/search/groups/?q=rajasthan%20jobs', 'Free', 21),
  ('RJ-TELEGRAM',  'RAJASTHAN', 'TELEGRAM',    'Telegram — Rajasthan job channels',  'https://www.google.com/search?q=site%3At.me+rajasthan+jobs', 'Free', 22),
  ('GJ-FB-GROUPS', 'GUJARAT',   'FB_GROUPS',   'Facebook — "Gujarat jobs" groups',   'https://www.facebook.com/search/groups/?q=gujarat%20jobs', 'Free', 31),
  ('GJ-TELEGRAM',  'GUJARAT',   'TELEGRAM',    'Telegram — Gujarat job channels',    'https://www.google.com/search?q=site%3At.me+gujarat+jobs', 'Free', 32),
  ('NCR-FB-GROUPS','NCR',       'FB_GROUPS',   'Facebook — "Delhi NCR jobs" groups', 'https://www.facebook.com/search/groups/?q=delhi%20ncr%20jobs', 'Free', 41),
  ('NCR-TELEGRAM', 'NCR',       'TELEGRAM',    'Telegram — Delhi NCR job channels',  'https://www.google.com/search?q=site%3At.me+delhi+ncr+jobs', 'Free', 42)
ON CONFLICT (channel_id) DO NOTHING;

-- ---------------------------------------------------------------------------
-- AFTER summary
-- ---------------------------------------------------------------------------
SELECT 'AFTER' AS phase,
  (SELECT COUNT(*) FROM hiring_tickets) AS hiring_tickets,
  (SELECT COUNT(*) FROM hiring_tickets WHERE source = 'SEED_V690') AS from_seed_v690,
  (SELECT COUNT(*) FROM hiring_tickets WHERE source = 'PORTAL_V970') AS from_v970,
  (SELECT COUNT(*) FROM hiring_tickets WHERE source = 'REQ_V274') AS from_v274,
  (SELECT COUNT(*) FROM hiring_tickets WHERE closed_at IS NULL) AS open_tickets,
  (SELECT COUNT(*) FROM hiring_tickets WHERE prior_6m_count >= 1) AS repeat_6m,
  (SELECT COUNT(*) FROM hiring_tickets WHERE prior_12m_count >= 2) AS repeat_3plus_12m,
  (SELECT COUNT(*) FROM hiring_candidate_pool) AS candidate_pool,
  (SELECT COUNT(*) FROM hiring_candidate_pool WHERE source = 'MASTER_2026') AS pool_master,
  (SELECT COUNT(*) FROM hiring_candidate_pool WHERE source = 'TALENTOS') AS pool_talentos,
  (SELECT COUNT(*) FROM hiring_sourcing_channels) AS sourcing_channels,
  (SELECT COUNT(*) FROM portal_tasks) AS portal_tasks_rows,
  (SELECT COUNT(*) FROM admissions) AS admissions_rows,
  (SELECT COUNT(*) FROM fee_receipts) AS fee_receipts_rows;

SELECT 'ROLE_MIX' AS phase, role_family, COUNT(*) AS tickets, COUNT(*) FILTER (WHERE closed_at IS NULL) AS open
  FROM hiring_tickets GROUP BY role_family ORDER BY 3 DESC;

-- ---------------------------------------------------------------------------
-- SMOKE (all inside this transaction; every probe row is removed by the ROLLBACK)
-- ---------------------------------------------------------------------------
DO $$
DECLARE ok BOOLEAN; n INT;
BEGIN
  -- 1 role family mapping
  ok := samyak_v12147_role_family('Tele Caller') = 'TELECALLER' AND samyak_v12147_role_family('consellor') = 'COUNSELOR'
        AND samyak_v12147_role_family('Centre Head') = 'CENTER_MANAGER' AND samyak_v12147_role_family('Receptionist') = 'ADMIN'
        AND samyak_v12147_role_family('AutoCAD Trainer') = 'FACULTY'
        AND samyak_v12147_role_key('AutoCAD Trainer') = 'FACULTY:autocad' AND samyak_v12147_role_key('Counsellor') = 'COUNSELOR'
        AND samyak_v12147_role_key('Spoken English & Public Speaking') = 'FACULTY:spokenenglishpublicspeak';
  RAISE NOTICE 'PH_SMOKE 1 role family map: %', ok;
  -- 2 city parse
  RAISE NOTICE 'PH_SMOKE 2 branch city parse: %', samyak_v12147_branch_city('RJ - Jaipur - Vaishali Nagar') = 'Jaipur';
  -- 3 fee-lock event insert + evidence immutable
  INSERT INTO samyak_v12147_partner_fee_lock_events (branch, field_label, old_value, new_value, reduction_kind, delta_rs, decision, actor_email, actor_is_partner)
  VALUES ('SMOKE - Branch - X', 'Net Fee', '10000', '8000', 'NET_FEE', 2000, 'BLOCKED_403', 'smoke@test.local', TRUE);
  BEGIN
    UPDATE samyak_v12147_partner_fee_lock_events SET delta_rs = 1 WHERE branch = 'SMOKE - Branch - X';
    RAISE NOTICE 'PH_SMOKE 3 fee-lock evidence immutable: %', FALSE;
  EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PH_SMOKE 3 fee-lock evidence immutable: %', TRUE;
  END;
  UPDATE samyak_v12147_partner_fee_lock_events SET status = 'REVIEWED' WHERE branch = 'SMOKE - Branch - X';
  RAISE NOTICE 'PH_SMOKE 4 fee-lock status reviewable: %', (SELECT status = 'REVIEWED' FROM samyak_v12147_partner_fee_lock_events WHERE branch = 'SMOKE - Branch - X');
  -- 5 ticket insert derives family / city / state
  INSERT INTO hiring_tickets (ticket_id, branch_name, role_title, role_family, raised_by) VALUES ('HT-SMOKE-1', 'RJ - Jaipur - Smoke Area', 'Tele Caller', '', 'smoke');
  RAISE NOTICE 'PH_SMOKE 5 ticket derive family/city/state: %', (SELECT role_family = 'TELECALLER' AND city = 'Jaipur' AND state_code = 'RJ' FROM hiring_tickets WHERE ticket_id = 'HT-SMOKE-1');
  -- 6 frozen ticket blocks posting
  UPDATE hiring_tickets SET retention_gate_level = 'FROZEN_PENDING_CMD' WHERE ticket_id = 'HT-SMOKE-1';
  BEGIN
    INSERT INTO hiring_ticket_channel_posts (ticket_id, channel_id, posted_by) VALUES ('HT-SMOKE-1', 'PI-APNA', 'smoke');
    RAISE NOTICE 'PH_SMOKE 6 freeze blocks posting: %', FALSE;
  EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PH_SMOKE 6 freeze blocks posting: %', TRUE;
  END;
  -- 7 frozen ticket blocks outreach call, allows NOTE
  BEGIN
    INSERT INTO hiring_ticket_activity (ticket_id, activity, actor_email) VALUES ('HT-SMOKE-1', 'CALL', 'smoke');
    RAISE NOTICE 'PH_SMOKE 7 freeze blocks calls: %', FALSE;
  EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PH_SMOKE 7 freeze blocks calls: %', TRUE;
  END;
  INSERT INTO hiring_ticket_activity (ticket_id, activity, actor_email, note) VALUES ('HT-SMOKE-1', 'NOTE', 'smoke', 'note allowed');
  -- 8 un-freeze without decision refused
  BEGIN
    UPDATE hiring_tickets SET retention_gate_level = 'NORMAL' WHERE ticket_id = 'HT-SMOKE-1';
    RAISE NOTICE 'PH_SMOKE 8 unfreeze needs decision: %', FALSE;
  EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PH_SMOKE 8 unfreeze needs decision: %', TRUE;
  END;
  -- 9 decision needs a note ≥ 5 chars
  BEGIN
    UPDATE hiring_tickets SET retention_decision = 'UNLOCKED', retention_unlocked_by = 'smoke', retention_unlock_note = 'ok' WHERE ticket_id = 'HT-SMOKE-1';
    RAISE NOTICE 'PH_SMOKE 9 unlock note required: %', FALSE;
  EXCEPTION WHEN check_violation THEN RAISE NOTICE 'PH_SMOKE 9 unlock note required: %', TRUE;
  END;
  -- 10 proper unlock works and stamps unlocked_at
  UPDATE hiring_tickets SET retention_decision = 'UNLOCKED', retention_unlocked_by = 'smoke', retention_unlock_note = 'Approved after exit review',
         retention_gate_level = 'NORMAL' WHERE ticket_id = 'HT-SMOKE-1';
  RAISE NOTICE 'PH_SMOKE 10 unlock with note: %', (SELECT retention_gate_level = 'NORMAL' AND retention_unlocked_at IS NOT NULL FROM hiring_tickets WHERE ticket_id = 'HT-SMOKE-1');
  -- 11 posting allowed after unlock
  INSERT INTO hiring_ticket_channel_posts (ticket_id, channel_id, posted_by) VALUES ('HT-SMOKE-1', 'PI-APNA', 'smoke');
  RAISE NOTICE 'PH_SMOKE 11 posting after unlock: %', (SELECT COUNT(*) = 1 FROM hiring_ticket_channel_posts WHERE ticket_id = 'HT-SMOKE-1');
  -- 12 tenure generated + exit after join
  UPDATE hiring_tickets SET joined_at = DATE '2026-01-01', exited_at = DATE '2026-02-15' WHERE ticket_id = 'HT-SMOKE-1';
  RAISE NOTICE 'PH_SMOKE 12 tenure_days generated: %', (SELECT tenure_days = 45 FROM hiring_tickets WHERE ticket_id = 'HT-SMOKE-1');
  -- 13 retention events insert-only
  INSERT INTO hiring_retention_events (ticket_id, branch_name, role_family, event_type, gate_level, actor_email) VALUES ('HT-SMOKE-1', 'RJ - Jaipur - Smoke Area', 'TELECALLER', 'GATE_EVALUATED', 'NORMAL', 'smoke');
  BEGIN
    DELETE FROM hiring_retention_events WHERE ticket_id = 'HT-SMOKE-1';
    RAISE NOTICE 'PH_SMOKE 13 retention events insert-only: %', FALSE;
  EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PH_SMOKE 13 retention events insert-only: %', TRUE;
  END;
  -- 14 candidate pool dedupe by phone
  SELECT COUNT(*) INTO n FROM (SELECT phone_10 FROM hiring_candidate_pool WHERE phone_10 IS NOT NULL GROUP BY phone_10 HAVING COUNT(*) > 1) d;
  RAISE NOTICE 'PH_SMOKE 14 pool phones unique: %', n = 0;
  -- 15 every backfilled ticket has a branch + family
  SELECT COUNT(*) INTO n FROM hiring_tickets WHERE COALESCE(branch_name,'') = '' OR role_family IS NULL OR role_key = '';
  RAISE NOTICE 'PH_SMOKE 15 tickets complete: %', n = 0;
  -- 16 no existing table lost rows
  RAISE NOTICE 'PH_SMOKE 16 source tables untouched: %', (SELECT b.hm = (SELECT COUNT(*) FROM samyak_hiring_2026_master_ssot_v12135)
     AND b.ht = (SELECT COUNT(*) FROM hiring_talentos) AND b.adm = (SELECT COUNT(*) FROM admissions) AND b.fr = (SELECT COUNT(*) FROM fee_receipts)
     AND b.pt = (SELECT COUNT(*) FROM portal_tasks) AND b.pm = (SELECT COUNT(*) FROM samyak_partner_master_ssot_v12135) FROM _v12147_before b);
END $$;

ROLLBACK;
