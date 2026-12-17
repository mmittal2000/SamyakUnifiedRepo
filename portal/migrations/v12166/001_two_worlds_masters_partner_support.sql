-- v12.1.66 (Gate 185) — schema step (short locks only; no row rewrites, no deletes).
-- Applied by samyak_v12166_release_engine.runReleaseV12166 in its own transaction before the data step.

-- 1. Branch cleanup: alias map + reversible audit; new status ALIAS_MERGED (old rows already satisfy the new check).
CREATE TABLE IF NOT EXISTS branch_aliases (
  alias_code      TEXT PRIMARY KEY REFERENCES branches(branch_code),
  canonical_code  TEXT NOT NULL REFERENCES branches(branch_code),
  reason          TEXT NOT NULL DEFAULT '',
  created_by      TEXT NOT NULL DEFAULT '',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (alias_code <> canonical_code)
);
CREATE TABLE IF NOT EXISTS branch_classification_audit (
  audit_id     BIGSERIAL PRIMARY KEY,
  branch_code  TEXT NOT NULL,
  bucket       TEXT NOT NULL CHECK (bucket IN ('ALIAS', 'ACTIVE_PARTNER_HO', 'CLOSED_NO_ACTIVITY', 'PARTNER_MASTER_REMOVED', 'MANUAL_EDIT', 'UNDO')),
  before_json  JSONB NOT NULL DEFAULT '{}'::jsonb,
  after_json   JSONB NOT NULL DEFAULT '{}'::jsonb,
  reason       TEXT NOT NULL DEFAULT '',
  actor        TEXT NOT NULL DEFAULT '',
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  undone_at    TIMESTAMPTZ,
  undone_by    TEXT
);
CREATE INDEX IF NOT EXISTS idx_v12166_bca_branch ON branch_classification_audit (branch_code, created_at DESC);
ALTER TABLE branches DROP CONSTRAINT IF EXISTS branches_status_v12163_chk;
ALTER TABLE branches DROP CONSTRAINT IF EXISTS branches_status_v12166_chk;
ALTER TABLE branches ADD CONSTRAINT branches_status_v12166_chk
  CHECK (status IS NULL OR status IN ('ACTIVE', 'HOLD', 'CLOSED', 'ALIAS_MERGED')) NOT VALID;

-- 2. Two worlds: Partner Master never holds a Brand-Owned / FOCO / Head Office row (every Partner screen reads it).
CREATE OR REPLACE FUNCTION samyak_v12166_partner_master_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF UPPER(COALESCE(NEW.center_class, '')) IN ('BRAND_OWNED', 'FOCO', 'HO')
     OR COALESCE(NEW.center_type, '') ~* '(self-own|brand-owned|brand owned|foco|head office)'
     OR COALESCE(NEW.current_status, '') ~* 'brand-owned'
     OR EXISTS (SELECT 1 FROM branches b
                 WHERE (LOWER(b.branch_name) = LOWER(NEW.branch_code) OR b.branch_code = NEW.branch_code)
                   AND b.ownership_type IN ('BRAND_OWNED', 'FOCO', 'HO')) THEN
    RAISE EXCEPTION 'BRAND_OWNED_NOT_A_PARTNER_V12166: % is Brand-Owned / Head Office and cannot be a Partner row', NEW.branch_code
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_v12166_partner_master_guard ON samyak_partner_master_ssot_v12135;
CREATE TRIGGER trg_v12166_partner_master_guard BEFORE INSERT OR UPDATE ON samyak_partner_master_ssot_v12135
  FOR EACH ROW EXECUTE FUNCTION samyak_v12166_partner_master_guard();

-- 3. Masters: 9 expense heads + 5 bank accounts (strict dropdowns; aliases auto-map old spellings).
CREATE TABLE IF NOT EXISTS samyak_v12166_masters (
  kind        TEXT NOT NULL CHECK (kind IN ('EXPENSE_CATEGORY', 'BANK_ACCOUNT')),
  canonical   TEXT NOT NULL,
  aliases     TEXT[] NOT NULL DEFAULT '{}',
  sort_order  INT NOT NULL DEFAULT 0,
  active      BOOLEAN NOT NULL DEFAULT TRUE,
  updated_by  TEXT NOT NULL DEFAULT '',
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (kind, canonical)
);

-- 4. Partner Support tickets: owner task + triage + resolution (2-way with Tasks).
ALTER TABLE partner_support_tickets ADD COLUMN IF NOT EXISTS linked_task_id TEXT NOT NULL DEFAULT '';
ALTER TABLE partner_support_tickets ADD COLUMN IF NOT EXISTS triage_lane TEXT NOT NULL DEFAULT '';
ALTER TABLE partner_support_tickets ADD COLUMN IF NOT EXISTS triage_status TEXT NOT NULL DEFAULT '';
ALTER TABLE partner_support_tickets ADD COLUMN IF NOT EXISTS resolution_note TEXT NOT NULL DEFAULT '';
ALTER TABLE partner_support_tickets ADD COLUMN IF NOT EXISTS resolved_by TEXT NOT NULL DEFAULT '';
ALTER TABLE partner_support_tickets ADD COLUMN IF NOT EXISTS resolved_at TIMESTAMPTZ;

-- 5. Royalty governance: 10th → flag Girish & CMD, 15th → hold Certificates & Support (billed + unpaid only).
CREATE TABLE IF NOT EXISTS samyak_v12166_royalty_governance (
  branch_code    TEXT NOT NULL,
  billing_ym     TEXT NOT NULL,
  stage          TEXT NOT NULL CHECK (stage IN ('FLAGGED', 'HELD', 'OVERRIDDEN', 'CLEARED')),
  payable_rs     NUMERIC(14, 2) NOT NULL DEFAULT 0,
  flagged_at     TIMESTAMPTZ,
  held_at        TIMESTAMPTZ,
  override_by    TEXT,
  override_note  TEXT,
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (branch_code, billing_ym)
);

-- 6. Guided action e-mails (outbox; sent by the watchdog when a mail gateway is configured).
CREATE TABLE IF NOT EXISTS samyak_v12166_email_outbox (
  id          BIGSERIAL PRIMARY KEY,
  event_key   TEXT NOT NULL UNIQUE,
  to_emails   TEXT[] NOT NULL,
  subject     TEXT NOT NULL,
  body        TEXT NOT NULL,
  open_link   TEXT NOT NULL DEFAULT '',
  help_link   TEXT NOT NULL DEFAULT '',
  status      TEXT NOT NULL DEFAULT 'QUEUED' CHECK (status IN ('QUEUED', 'SENT', 'NO_GATEWAY', 'FAILED')),
  attempts    INT NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  sent_at     TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_v12166_outbox_status ON samyak_v12166_email_outbox (status, created_at);
