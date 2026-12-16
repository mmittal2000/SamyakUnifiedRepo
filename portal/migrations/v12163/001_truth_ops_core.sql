-- ============================================================================
-- Samyak One Portal v12.1.63 (Gate 182) — Truth & Ops core
-- Idempotent. Runs inside the caller's transaction (the release engine wraps it in BEGIN … COMMIT, or
-- BEGIN … ROLLBACK for the dry-run). Never run at boot. Every lock waits at most 3 s.
--
--  1. Branch Master: branches.ownership_type / status / canonical_branch (+ audit table)
--  2. Custodians: mumbai_hisab_custodians_v37.is_active (Sarwar, Dev, Ranjeet, F134 → inactive, history kept; F134 by CMD 16-Dec-2026)
--  3. custodian_ledger_v12163 — entry-level custodian Hisab (BAL AFTER computed in SQL, never stored)
--  4. Settlement → custodian credit in the same transaction as the form (trigger never blocks the form)
--  5. Portal Hisab entries (samyak_hisab_kitab_entries_v1047 / samyak_v1215_custodian_hisab_ledger) mirror into the ledger
--  6. Settings, audit flags, release / self-audit reports tables
--  7. Cancelled / Dropped / Refunded students: Pending Due = ₹0 (admissions + v_canonical_student_fee_ledger)
-- The data backfills (Sheet import, settlement sweep, outbox clean-up, 47 corrections) live in 002_backfill.sql.
-- ============================================================================
SET LOCAL lock_timeout = '3s';
SET LOCAL statement_timeout = '180s';

-- 1. Branch Master ------------------------------------------------------------
ALTER TABLE branches ADD COLUMN IF NOT EXISTS ownership_type TEXT;
ALTER TABLE branches ADD COLUMN IF NOT EXISTS status TEXT;
ALTER TABLE branches ADD COLUMN IF NOT EXISTS canonical_branch TEXT;
ALTER TABLE branches ADD COLUMN IF NOT EXISTS master_updated_by TEXT;
ALTER TABLE branches ADD COLUMN IF NOT EXISTS master_updated_at TIMESTAMPTZ;
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'branches_ownership_type_v12163_chk') THEN
    ALTER TABLE branches ADD CONSTRAINT branches_ownership_type_v12163_chk
      CHECK (ownership_type IS NULL OR ownership_type IN ('BRAND_OWNED','FOCO','JV_ARPITA','JV_MAMTA','FRANCHISE','HO'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'branches_status_v12163_chk') THEN
    ALTER TABLE branches ADD CONSTRAINT branches_status_v12163_chk
      CHECK (status IS NULL OR status IN ('ACTIVE','HOLD','CLOSED'));
  END IF;
END $$;

-- Same CASE as DERIVE_SQL_V12163 in portal/server/samyak_v12163_branch_master.js. Only fills empty rows, so a
-- re-run never undoes a CMD edit made in Settings → Branch Master.
WITH d AS (
  SELECT b.branch_code,
         COALESCE(NULLIF(TRIM(c.canonical_branch), ''), b.branch_name) AS canonical_branch,
         CASE
           WHEN c.center_class = 'ARPITA_JV' OR b.ownership_group = 'Arpita Owned' THEN 'JV_ARPITA'
           WHEN c.center_class = 'MAMTA_JV' OR b.ownership_group = 'Mamta Owned' THEN 'JV_MAMTA'
           WHEN c.center_class = 'FRANCHISE' OR b.ownership_group = 'Partner' THEN 'FRANCHISE'
           WHEN c.center_class = 'BRAND_OWNED' AND COALESCE(NULLIF(TRIM(c.canonical_branch), ''), b.branch_name) ~* '(head office|corporate office|^hq\y)' THEN 'HO'
           WHEN c.center_class = 'BRAND_OWNED' AND h.model ~* 'FOCO' THEN 'FOCO'
           WHEN c.center_class = 'BRAND_OWNED' THEN 'BRAND_OWNED'
           ELSE NULL
         END AS ownership_type,
         CASE
           WHEN c.center_class = 'BRAND_OWNED' AND COALESCE(NULLIF(TRIM(c.canonical_branch), ''), b.branch_name) ~* '(head office|corporate office|^hq\y)' THEN 'ACTIVE'
           WHEN c.center_class = 'BRAND_OWNED' AND h.branch_name IS NULL THEN 'HOLD'
           WHEN c.center_class = 'BRAND_OWNED' AND h.is_active IS FALSE THEN 'CLOSED'
           WHEN b.is_active IS FALSE THEN 'CLOSED'
           ELSE 'ACTIVE'
         END AS status
    FROM branches b
    LEFT JOIN samyak_center_class_v12140 c ON c.branch_code = b.branch_code
    LEFT JOIN samyak_brand_owned_hubs_v12140 h
           ON LOWER(h.branch_name) = LOWER(COALESCE(NULLIF(TRIM(c.canonical_branch), ''), b.branch_name))
)
UPDATE branches b
   SET ownership_type = COALESCE(b.ownership_type, d.ownership_type),
       status = COALESCE(b.status, d.status),
       canonical_branch = COALESCE(b.canonical_branch, d.canonical_branch)
  FROM d
 WHERE d.branch_code = b.branch_code
   AND (b.ownership_type IS NULL OR b.status IS NULL OR b.canonical_branch IS NULL);

CREATE TABLE IF NOT EXISTS samyak_v12163_branch_master_audit (
  audit_id BIGSERIAL PRIMARY KEY,
  canonical_branch TEXT NOT NULL,
  before_json JSONB,
  after_json JSONB,
  changed_by TEXT NOT NULL,
  changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Custodians ----------------------------------------------------------------
ALTER TABLE mumbai_hisab_custodians_v37 ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE mumbai_hisab_custodians_v37 ADD COLUMN IF NOT EXISTS deactivated_at TIMESTAMPTZ;
UPDATE mumbai_hisab_custodians_v37
   SET is_active = FALSE, deactivated_at = COALESCE(deactivated_at, NOW())
 WHERE LOWER(custodian_key) IN ('sarwar', 'dev', 'ranjeet', 'f134') AND is_active;

-- 3. Live custodian ledger ----------------------------------------------------
CREATE TABLE IF NOT EXISTS custodian_ledger_v12163 (
  ledger_id BIGSERIAL PRIMARY KEY,
  custodian_key TEXT NOT NULL,
  entry_ts TIMESTAMPTZ NOT NULL,
  entry_date DATE NOT NULL,
  direction TEXT NOT NULL CHECK (direction IN ('CREDIT', 'DEBIT')),
  amount_rs NUMERIC(14,2) NOT NULL CHECK (amount_rs > 0),
  from_to TEXT,
  for_branch TEXT,
  category TEXT,
  narration TEXT,
  hk_ref TEXT NOT NULL,
  source_form_id TEXT,
  source TEXT NOT NULL CHECK (source IN ('PORTAL_SETTLEMENT', 'PORTAL_HISAB', 'SHEET_IMPORT', 'REVERSAL')),
  reverses_ledger_id BIGINT REFERENCES custodian_ledger_v12163(ledger_id),
  sheet_tab TEXT,
  sheet_row INTEGER,
  sheet_checked TEXT,
  sheet_pushed_at TIMESTAMPTZ,
  counts_in_balance BOOLEAN NOT NULL DEFAULT TRUE,
  created_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS custodian_ledger_v12163_hk_ref_uq ON custodian_ledger_v12163 (hk_ref);
CREATE UNIQUE INDEX IF NOT EXISTS custodian_ledger_v12163_form_uq ON custodian_ledger_v12163 (source_form_id)
  WHERE source_form_id IS NOT NULL AND reverses_ledger_id IS NULL;
CREATE INDEX IF NOT EXISTS custodian_ledger_v12163_cust_ts ON custodian_ledger_v12163 (LOWER(custodian_key), entry_ts DESC, ledger_id DESC);

-- 4. Settlement → custodian credit ---------------------------------------------
CREATE OR REPLACE FUNCTION samyak_v12163_post_settlement_credit(p_form_id TEXT) RETURNS TEXT
LANGUAGE plpgsql AS $fn$
DECLARE
  f RECORD;
  ch TEXT;
  ck TEXT;
  act BOOLEAN;
  hk TEXT;
  amt NUMERIC(14,2);
  fdate DATE;
  ex_id BIGINT;
  ex_dir TEXT;
  ex_amt NUMERIC(14,2);
  ex_ref TEXT;
  link_id BIGINT;
BEGIN
  SELECT * INTO f FROM samyak_submitted_forms_v751 WHERE form_id = p_form_id;
  IF NOT FOUND THEN RETURN 'NOT_FOUND'; END IF;
  IF f.form_id !~ '^(PSET|CSET)-' THEN RETURN 'NOT_SETTLEMENT'; END IF;
  IF COALESCE(f.student_or_title, '') ~* '(sanity|probe|dry\s*run|dummy)' OR COALESCE(f.payload_json->>'sanityDryRun', 'false') = 'true' THEN
    RETURN 'PROBE_SKIPPED';
  END IF;
  ch := btrim(substring(COALESCE(f.remarks, '') FROM 'To/Channel:\s*([^|\[]+)'));
  IF ch IS NULL OR ch = '' THEN ch := btrim(substring(COALESCE(f.student_or_title, '') FROM '·\s*([^—]+)—')); END IF;
  SELECT custodian_key, COALESCE(is_active, TRUE) INTO ck, act
    FROM mumbai_hisab_custodians_v37
   WHERE LOWER(custodian_key) = LOWER(split_part(btrim(regexp_replace(COALESCE(ch, ''), '\s*\(.*$', '')), ' ', 1))
   LIMIT 1;
  IF ck IS NULL THEN RETURN 'NOT_A_CUSTODIAN'; END IF;          -- bank deposit / Samyak UPI: no custodian cash
  hk := substring(COALESCE(f.remarks, '') || ' ' || COALESCE(f.student_or_title, '') FROM '\[(HK-\d{6}-\d{3,5})\]');
  amt := ROUND(COALESCE(f.amount_rs, 0), 2);
  fdate := CASE WHEN COALESCE(f.submitted_date, '') ~ '^\d{4}-\d{2}-\d{2}' THEN substring(f.submitted_date, 1, 10)::date
                ELSE (f.created_at AT TIME ZONE 'Asia/Kolkata')::date END;

  SELECT ledger_id, direction, amount_rs, hk_ref INTO ex_id, ex_dir, ex_amt, ex_ref
    FROM custodian_ledger_v12163 WHERE source_form_id = f.form_id AND reverses_ledger_id IS NULL LIMIT 1;

  IF UPPER(COALESCE(f.settlement_status, '')) ~ '(VOID|QUARANTIN|DUPLICATE|REJECT|CANCEL|DELETED)'
     OR COALESCE(f.payload_json->>'voided', 'false') = 'true' THEN
    IF ex_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM custodian_ledger_v12163 WHERE reverses_ledger_id = ex_id) THEN
      INSERT INTO custodian_ledger_v12163 (custodian_key, entry_ts, entry_date, direction, amount_rs, from_to, for_branch, category,
                                           narration, hk_ref, source, reverses_ledger_id, created_by)
      VALUES (ck, NOW(), (NOW() AT TIME ZONE 'Asia/Kolkata')::date, CASE WHEN ex_dir = 'CREDIT' THEN 'DEBIT' ELSE 'CREDIT' END, ex_amt,
              f.branch, f.branch, 'Reversal', 'Reversed: ' || f.form_id || ' was voided', ex_ref || ':VOID', 'REVERSAL', ex_id, 'v12163-settlement-credit')
      ON CONFLICT (hk_ref) DO NOTHING;
      RETURN 'REVERSED';
    END IF;
    RETURN 'VOID_SKIPPED';
  END IF;
  IF amt <= 0 THEN RETURN 'ZERO_AMOUNT'; END IF;
  IF ex_id IS NOT NULL THEN RETURN 'ALREADY'; END IF;

  -- Link to the Sheet echo of the same settlement (by its HK reference, its form id, or same custodian + amount ± 2 days).
  SELECT l.ledger_id INTO link_id
    FROM custodian_ledger_v12163 l
   WHERE l.source_form_id IS NULL AND l.direction = 'CREDIT' AND l.reverses_ledger_id IS NULL
     AND LOWER(l.custodian_key) = LOWER(ck)
     AND ((hk IS NOT NULL AND (l.hk_ref = hk OR COALESCE(l.narration, '') ILIKE '%' || hk || '%'))
          OR l.hk_ref = f.form_id OR COALESCE(l.narration, '') ILIKE '%' || f.form_id || '%'
          OR (l.source = 'SHEET_IMPORT' AND l.amount_rs = amt AND ABS(l.entry_date - fdate) <= 2))
   ORDER BY (hk IS NOT NULL AND l.hk_ref = hk) DESC, ABS(l.entry_date - fdate), l.ledger_id
   LIMIT 1;
  IF link_id IS NOT NULL THEN
    UPDATE custodian_ledger_v12163 SET source_form_id = f.form_id WHERE ledger_id = link_id;
    RETURN 'LINKED';
  END IF;

  INSERT INTO custodian_ledger_v12163 (custodian_key, entry_ts, entry_date, direction, amount_rs, from_to, for_branch, category,
                                       narration, hk_ref, source_form_id, source, created_by)
  VALUES (ck, COALESCE(f.created_at, NOW()), fdate, 'CREDIT', amt, f.branch, f.branch, 'Branch cash settlement',
          left(COALESCE(f.remarks, f.student_or_title, ''), 400) || ' [' || f.form_id || ']',
          COALESCE(hk, f.form_id), f.form_id, 'PORTAL_SETTLEMENT', 'v12163-settlement-credit')
  ON CONFLICT (hk_ref) DO NOTHING;
  IF NOT FOUND THEN RETURN 'REF_TAKEN'; END IF;
  RETURN CASE WHEN act THEN 'CREDITED' ELSE 'CREDITED_INACTIVE_CUSTODIAN' END;
END
$fn$;

CREATE OR REPLACE FUNCTION samyak_v12163_settlement_credit_trg() RETURNS TRIGGER
LANGUAGE plpgsql AS $fn$
BEGIN
  BEGIN
    PERFORM samyak_v12163_post_settlement_credit(NEW.form_id);
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'v12163 settlement credit skipped for %: %', NEW.form_id, SQLERRM;   -- flag, never hold
  END;
  RETURN NULL;
END
$fn$;
DROP TRIGGER IF EXISTS trg_v12163_settlement_credit ON samyak_submitted_forms_v751;
CREATE TRIGGER trg_v12163_settlement_credit
  AFTER INSERT OR UPDATE OF settlement_status, amount_rs ON samyak_submitted_forms_v751
  FOR EACH ROW WHEN (NEW.form_id ~ '^(PSET|CSET)-')
  EXECUTE FUNCTION samyak_v12163_settlement_credit_trg();

-- 5. Portal Hisab entries mirror into the ledger --------------------------------
CREATE OR REPLACE FUNCTION samyak_v12163_mirror_hisab_entry(p_entry_id TEXT, p_custodian TEXT, p_ymd TEXT, p_recd NUMERIC, p_spent NUMERIC,
                                                            p_from_to TEXT, p_branch TEXT, p_category TEXT, p_narration TEXT,
                                                            p_ts TIMESTAMPTZ, p_status TEXT) RETURNS TEXT
LANGUAGE plpgsql AS $fn$
DECLARE
  ck TEXT;
  d DATE;
  n INT := 0;
BEGIN
  IF COALESCE(p_entry_id, '') = '' THEN RETURN 'NO_ID'; END IF;
  IF UPPER(COALESCE(p_status, '')) ~ '(VOID|QUARANTIN|REJECT)' OR COALESCE(p_narration, '') ~* '(sanity|probe|dry\s*run|gate145)' THEN RETURN 'SKIPPED'; END IF;
  SELECT custodian_key INTO ck FROM mumbai_hisab_custodians_v37 WHERE LOWER(custodian_key) = LOWER(btrim(p_custodian)) LIMIT 1;
  IF ck IS NULL THEN RETURN 'NOT_A_CUSTODIAN'; END IF;
  d := CASE WHEN COALESCE(p_ymd, '') ~ '^\d{4}-\d{2}-\d{2}' THEN substring(p_ymd, 1, 10)::date ELSE (COALESCE(p_ts, NOW()) AT TIME ZONE 'Asia/Kolkata')::date END;
  IF COALESCE(p_recd, 0) > 0 THEN
    INSERT INTO custodian_ledger_v12163 (custodian_key, entry_ts, entry_date, direction, amount_rs, from_to, for_branch, category, narration, hk_ref, source, created_by)
    VALUES (ck, COALESCE(p_ts, NOW()), d, 'CREDIT', ROUND(p_recd, 2), p_from_to, p_branch, p_category, p_narration,
            CASE WHEN COALESCE(p_spent, 0) > 0 THEN p_entry_id || ':CREDIT' ELSE p_entry_id END, 'PORTAL_HISAB', 'v12163-hisab-mirror')
    ON CONFLICT (hk_ref) DO NOTHING;
    GET DIAGNOSTICS n = ROW_COUNT;
  END IF;
  IF COALESCE(p_spent, 0) > 0 THEN
    INSERT INTO custodian_ledger_v12163 (custodian_key, entry_ts, entry_date, direction, amount_rs, from_to, for_branch, category, narration, hk_ref, source, created_by)
    VALUES (ck, COALESCE(p_ts, NOW()), d, 'DEBIT', ROUND(p_spent, 2), p_from_to, p_branch, p_category, p_narration,
            CASE WHEN COALESCE(p_recd, 0) > 0 THEN p_entry_id || ':DEBIT' ELSE p_entry_id END, 'PORTAL_HISAB', 'v12163-hisab-mirror')
    ON CONFLICT (hk_ref) DO NOTHING;
  END IF;
  RETURN 'OK';
END
$fn$;

CREATE OR REPLACE FUNCTION samyak_v12163_hk1047_trg() RETURNS TRIGGER
LANGUAGE plpgsql AS $fn$
BEGIN
  BEGIN
    PERFORM samyak_v12163_mirror_hisab_entry(NEW.entry_id, NEW.custodian, NEW.date_ymd, NEW.amount_received_rs, NEW.amount_spent_rs,
                                             NEW.from_to_person, NEW.for_branch, NEW.purpose_category, NEW.narration, NEW.created_at, NEW.checked_status);
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'v12163 hisab mirror skipped for %: %', NEW.entry_id, SQLERRM;
  END;
  RETURN NULL;
END
$fn$;
DROP TRIGGER IF EXISTS trg_v12163_hk1047_mirror ON samyak_hisab_kitab_entries_v1047;
CREATE TRIGGER trg_v12163_hk1047_mirror AFTER INSERT ON samyak_hisab_kitab_entries_v1047
  FOR EACH ROW EXECUTE FUNCTION samyak_v12163_hk1047_trg();

CREATE OR REPLACE FUNCTION samyak_v12163_hl1215_trg() RETURNS TRIGGER
LANGUAGE plpgsql AS $fn$
DECLARE dir TEXT;
BEGIN
  BEGIN
    dir := UPPER(COALESCE(NULLIF(NEW.entry_kind, ''), NEW.direction, ''));
    PERFORM samyak_v12163_mirror_hisab_entry(NEW.entry_id, COALESCE(NULLIF(NEW.custodian_key, ''), NEW.custodian_id), NULL,
                                             CASE WHEN dir LIKE '%CREDIT%' THEN NEW.amount_rs ELSE 0 END,
                                             CASE WHEN dir LIKE '%DEBIT%' THEN NEW.amount_rs ELSE 0 END,
                                             NULL, NEW.branch, NEW.purpose, NEW.remarks, NEW.created_at, NEW.review_status);
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'v12163 hisab mirror skipped for %: %', NEW.entry_id, SQLERRM;
  END;
  RETURN NULL;
END
$fn$;
DROP TRIGGER IF EXISTS trg_v12163_hl1215_mirror ON samyak_v1215_custodian_hisab_ledger;
CREATE TRIGGER trg_v12163_hl1215_mirror AFTER INSERT ON samyak_v1215_custodian_hisab_ledger
  FOR EACH ROW EXECUTE FUNCTION samyak_v12163_hl1215_trg();

-- 6. Settings, flags, reports -------------------------------------------------
CREATE TABLE IF NOT EXISTS samyak_v12163_settings (
  key TEXT PRIMARY KEY,
  value TEXT,
  updated_by TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
INSERT INTO samyak_v12163_settings (key, value, updated_by) VALUES ('custodian_ledger_live', 'false', 'v12163-migration')
  ON CONFLICT (key) DO NOTHING;

CREATE TABLE IF NOT EXISTS samyak_v12163_audit_flags (
  flag_id BIGSERIAL PRIMARY KEY,
  flag_key TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL DEFAULT 'AUDIT_FLAG',
  source_table TEXT,
  source_id TEXT,
  branch TEXT,
  amount_rs NUMERIC(14,2),
  why TEXT,
  where_link TEXT,
  how TEXT,
  owner_key TEXT,
  status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'RESOLVED', 'REVERSED')),
  resolved_by TEXT,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS samyak_v12163_audit_flags_open ON samyak_v12163_audit_flags (status, created_at DESC);

CREATE TABLE IF NOT EXISTS portal_release_audit_reports (
  report_id BIGSERIAL PRIMARY KEY,
  release_tag TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('SELF_AUDIT_AM', 'SELF_AUDIT_PM', 'SELF_AUDIT_MANUAL', 'DRY_RUN', 'RELEASE_LIVE')),
  status TEXT NOT NULL CHECK (status IN ('ALL_CLEAR', 'ATTENTION')),
  title TEXT NOT NULL,
  summary_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  markdown TEXT NOT NULL,
  created_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  emailed_at TIMESTAMPTZ,
  email_note TEXT
);
CREATE INDEX IF NOT EXISTS portal_release_audit_reports_recent ON portal_release_audit_reports (created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS portal_release_audit_reports_slot_uq ON portal_release_audit_reports (kind, ((created_at AT TIME ZONE 'Asia/Kolkata')::date))
  WHERE kind IN ('SELF_AUDIT_AM', 'SELF_AUDIT_PM');

-- Owner-scoped Auto-Approved feed + reversals (Unified Approvals Hub)
CREATE TABLE IF NOT EXISTS samyak_v12163_approval_events (
  event_id BIGSERIAL PRIMARY KEY,
  item_key TEXT NOT NULL,
  category TEXT NOT NULL,
  owner_key TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('AUTO_APPROVED', 'APPROVED', 'REJECTED', 'DONE', 'REVERSED', 'FLAGGED')),
  actor TEXT NOT NULL,
  note TEXT,
  snapshot_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS samyak_v12163_approval_events_owner ON samyak_v12163_approval_events (owner_key, created_at DESC);
CREATE INDEX IF NOT EXISTS samyak_v12163_approval_events_item ON samyak_v12163_approval_events (item_key, created_at DESC);

-- 6b. Student batches (Students → Attendance & Batches) -----------------------
CREATE TABLE IF NOT EXISTS student_batches_v12163 (
  batch_id TEXT PRIMARY KEY,
  branch TEXT NOT NULL,
  course_name TEXT NOT NULL,
  faculty_name TEXT,
  slot_label TEXT,
  mode TEXT NOT NULL DEFAULT 'CLASSROOM' CHECK (mode IN ('CLASSROOM', 'ONLINE', 'HYBRID')),
  start_date DATE,
  end_date DATE,
  capacity INTEGER CHECK (capacity IS NULL OR capacity BETWEEN 1 AND 200),
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'PAUSED', 'COMPLETED', 'CANCELLED')),
  students_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  notes TEXT,
  created_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS student_batches_v12163_branch ON student_batches_v12163 (LOWER(branch), status);
INSERT INTO student_batches_v12163 (batch_id, branch, course_name, faculty_name, slot_label, students_json, notes, created_by, created_at, updated_at)
SELECT batch_id, branch_name, course_name, faculty_name, slot_label, COALESCE(students_json, '[]'::jsonb),
       NULLIF(concat_ws(' · ', NULLIF(lab_room, ''), NULLIF(current_module, '')), ''), 'v12163-import', updated_at, updated_at
  FROM mumbai_batches_master_v680
ON CONFLICT (batch_id) DO NOTHING;

-- 7. Cancelled / Dropped / Refunded: Pending Due = ₹0 ----------------------------
-- admissions.balance_due is a GENERATED column (gross − discount − paid) on PostgreSQL 15, so it cannot be set here
-- and money fields are never rewritten to fake a ₹0. The rule lives in the read layer: the canonical view below
-- (also re-created at boot by samyak_v12119_canonical_student_fee_ledger_engine.js with the same CASE) and
-- samyak_v12163_canonical_metrics.js. Historic revenue stays; only actual refunds are deducted.
-- Same view, same columns; only canonical_balance_due is 0 for Cancelled / Dropped / Refunded students.
CREATE OR REPLACE VIEW v_canonical_student_fee_ledger AS
WITH canon_receipts_base AS (
         SELECT fee_receipts.receipt_no,
            upper(btrim(regexp_replace(regexp_replace(COALESCE(fee_receipts.enrollment_id, ''::text), '^ID\s*[:\-]?\s*'::text, ''::text, 'i'::text), '\s+'::text, ''::text, 'g'::text))) AS norm_enrollment_id,
                CASE
                    WHEN ((COALESCE(fee_receipts.submitted_date_ist, ''::character varying))::text ~ '^\d{4}-\d{2}-\d{2}'::text) THEN "substring"((fee_receipts.submitted_date_ist)::text, 1, 10)
                    WHEN (COALESCE((fee_receipts.payload_json ->> 'submittedDate'::text), ''::text) ~ '^\d{4}-\d{2}-\d{2}'::text) THEN "substring"((fee_receipts.payload_json ->> 'submittedDate'::text), 1, 10)
                    WHEN (fee_receipts.receipt_date IS NOT NULL) THEN to_char((fee_receipts.receipt_date)::timestamp with time zone, 'YYYY-MM-DD'::text)
                    WHEN (fee_receipts.created_at IS NOT NULL) THEN to_char((fee_receipts.created_at AT TIME ZONE 'Asia/Kolkata'::text), 'YYYY-MM-DD'::text)
                    ELSE ''::text
                END AS ymd_ist,
                CASE
                    WHEN ((fee_receipts.receipt_no ~* '^(NEW[-_]|ADM-|SH104[67]-NEW-)'::text) OR (upper(COALESCE(fee_receipts.receipt_type, ''::text)) = ANY (ARRAY['NEW'::text, 'NEW_ADMISSION'::text, 'ADMISSION'::text]))) THEN 'NEW'::text
                    WHEN ((fee_receipts.receipt_no ~* '^(DUE[-_]|SH104[67]-DUE-)'::text) OR (upper(COALESCE(fee_receipts.receipt_type, ''::text)) = ANY (ARRAY['DUE'::text, 'DUE_RECEIPT'::text, 'DUE_FEE'::text]))) THEN 'DUE'::text
                    ELSE 'OTHER'::text
                END AS kind,
            (round(GREATEST((0)::numeric, COALESCE(fee_receipts.amount, (0)::numeric))))::bigint AS amount_rs,
                CASE
                    WHEN (fee_receipts.receipt_no ~ '^(NEW|DUE)-([0-9]{1,4}|1[0-6][0-9]{3})$'::text) THEN 1
                    WHEN (fee_receipts.receipt_no ~ '^(NEW|DUE)-[0-9]'::text) THEN 2
                    ELSE 3
                END AS src_tier
           FROM fee_receipts
          WHERE ((((COALESCE(fee_receipts.entry_source, ''::character varying))::text = ANY ((ARRAY['V751_CONSOLIDATED'::character varying, 'PORTAL_CANONICAL_V1218'::character varying, 'PORTAL_V12119_CANONICAL'::character varying])::text[])) OR (COALESCE(fee_receipts.branch_label, ''::text) <> ''::text)) AND (COALESCE(fee_receipts.enrollment_id, ''::text) <> ''::text) AND (COALESCE(fee_receipts.enrollment_id, ''::text) !~* '^(UNLINKED-|PROBE-|ROW-NEW-)'::text) AND (COALESCE(fee_receipts.student_name, ''::text) !~* '(sanity|probe|dry\s*check|dry\s*run|auto\s*probe|escalate\s*probe|scan\s*probe|schema\s*probe|dummy\s*rcpt|automated\s*sanity)'::text) AND (COALESCE(fee_receipts.receipt_no, ''::text) !~* '^(FEE-|SH1046-|SH1047-|PGADM-)'::text) AND (COALESCE((fee_receipts.payload_json ->> 'voided'::text), 'false'::text) <> 'true'::text) AND (COALESCE((fee_receipts.payload_json ->> 'isVoided'::text), 'false'::text) <> 'true'::text) AND (lower(COALESCE((fee_receipts.payload_json ->> 'status'::text), ''::text)) <> ALL (ARRAY['voided'::text, 'cancelled'::text, 'reversed'::text, 'void_duplicate_retry'::text, 'quarantined_duplicate'::text])) AND (COALESCE(upper(fee_receipts.audit_status), ''::text) <> ALL (ARRAY['VOID'::text, 'VOIDED'::text, 'VOID_DUPLICATE'::text, 'VOID_DUPLICATE_RETRY'::text, 'QUARANTINED_DUPLICATE'::text, 'DUPLICATE'::text, 'CANCELLED'::text, 'REJECTED'::text])) AND (COALESCE(fee_receipts.amount, (0)::numeric) > (0)::numeric))
        ), canon_receipts_dedup AS (
         SELECT DISTINCT ON (canon_receipts_base.norm_enrollment_id, canon_receipts_base.kind, canon_receipts_base.ymd_ist, canon_receipts_base.amount_rs) canon_receipts_base.receipt_no,
            canon_receipts_base.norm_enrollment_id,
            canon_receipts_base.ymd_ist,
            canon_receipts_base.kind,
            canon_receipts_base.amount_rs,
            canon_receipts_base.src_tier
           FROM canon_receipts_base
          WHERE ((canon_receipts_base.kind = ANY (ARRAY['NEW'::text, 'DUE'::text])) AND (NOT ((canon_receipts_base.receipt_no ~* '^ADM-'::text) AND (EXISTS ( SELECT 1
                   FROM canon_receipts_base t2
                  WHERE ((t2.norm_enrollment_id = canon_receipts_base.norm_enrollment_id) AND (t2.receipt_no <> canon_receipts_base.receipt_no) AND (t2.receipt_no !~* '^ADM-'::text)))))))
          ORDER BY canon_receipts_base.norm_enrollment_id, canon_receipts_base.kind, canon_receipts_base.ymd_ist, canon_receipts_base.amount_rs, canon_receipts_base.src_tier, canon_receipts_base.receipt_no
        ), receipt_agg AS (
         SELECT canon_receipts_dedup.norm_enrollment_id,
            (count(*))::integer AS receipt_count,
            (COALESCE(sum(canon_receipts_dedup.amount_rs), (0)::numeric))::bigint AS receipts_sum_dedup,
            max(NULLIF(canon_receipts_dedup.ymd_ist, ''::text)) AS latest_receipt_date
           FROM canon_receipts_dedup
          GROUP BY canon_receipts_dedup.norm_enrollment_id
        )
 SELECT upper(btrim(regexp_replace(regexp_replace(COALESCE(a.enrollment_id, ''::text), '^ID\s*[:\-]?\s*'::text, ''::text, 'i'::text), '\s+'::text, ''::text, 'g'::text))) AS norm_enrollment_id,
    a.enrollment_id,
    COALESCE(a.student_name, ''::text) AS student_name,
    COALESCE(a.branch_code, ''::text) AS branch_code,
    COALESCE(NULLIF(btrim(b.branch_name), ''::text), a.branch_code, ''::text) AS branch_name,
    COALESCE(a.ownership_group, b.ownership_group, ''::text) AS ownership_group,
    COALESCE(a.course_name, ''::text) AS course_name,
    COALESCE(a.counselor_name, ''::text) AS counselor_name,
    COALESCE(a.faculty_name, ''::text) AS faculty_name,
    COALESCE(a.mobile_raw, ''::text) AS mobile_raw,
    COALESCE(a.email, ''::text) AS email,
    COALESCE(a.status, 'ACTIVE'::text) AS status,
    COALESCE(a.source_tab, 'Samyak'::text) AS source_tab,
    a.admission_date,
    (round(GREATEST((0)::numeric, COALESCE(a.gross_booked_fee, (0)::numeric))))::bigint AS gross_booked_fee,
    (round(GREATEST((0)::numeric, COALESCE(a.discount_amount, (0)::numeric))))::bigint AS discount_amount,
    (round(GREATEST((0)::numeric, COALESCE(a.net_payable_fee, GREATEST((0)::numeric, (COALESCE(a.gross_booked_fee, (0)::numeric) - COALESCE(a.discount_amount, (0)::numeric)))))))::bigint AS canonical_total_fee,
    GREATEST((round(GREATEST((0)::numeric, COALESCE(a.total_paid, (0)::numeric))))::bigint, COALESCE(r.receipts_sum_dedup, (0)::bigint)) AS canonical_fees_paid,
    CASE WHEN upper(COALESCE(a.status, ''::text)) ~ '(CANCEL|DROP|REFUND)'::text THEN (0)::bigint ELSE GREATEST((0)::bigint, ((round(GREATEST((0)::numeric, COALESCE(a.net_payable_fee, GREATEST((0)::numeric, (COALESCE(a.gross_booked_fee, (0)::numeric) - COALESCE(a.discount_amount, (0)::numeric)))))))::bigint - GREATEST((round(GREATEST((0)::numeric, COALESCE(a.total_paid, (0)::numeric))))::bigint, COALESCE(r.receipts_sum_dedup, (0)::bigint)))) END AS canonical_balance_due,
    COALESCE(r.receipt_count, 0) AS receipt_count,
    COALESCE(r.receipts_sum_dedup, (0)::bigint) AS receipts_sum_dedup,
    COALESCE(r.latest_receipt_date,
        CASE
            WHEN (a.last_payment_date IS NOT NULL) THEN to_char((a.last_payment_date)::timestamp with time zone, 'YYYY-MM-DD'::text)
            ELSE ''::text
        END, ''::text) AS latest_receipt_date,
    a.updated_at
   FROM ((admissions a
     LEFT JOIN branches b ON ((b.branch_code = a.branch_code)))
     LEFT JOIN receipt_agg r ON ((r.norm_enrollment_id = upper(btrim(regexp_replace(regexp_replace(COALESCE(a.enrollment_id, ''::text), '^ID\s*[:\-]?\s*'::text, ''::text, 'i'::text), '\s+'::text, ''::text, 'g'::text))))));
