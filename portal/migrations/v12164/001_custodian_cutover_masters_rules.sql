-- ============================================================================
-- v12.1.64 (Gate 183) — custodian cutover, master tables, royalty overrides, flags, lead SLA log
-- Runs ONLY inside the release run transaction (POST /api/v12164/admin/release/run or the local dry-run script):
-- DRY_RUN → ROLLBACK, APPLY (CMD typed COMMIT) → COMMIT. Never at server start.
-- Idempotent. No probe / smoke rows: everything here is real configuration (see memory: smoke rows survive COMMIT).
-- ============================================================================

-- 1. Hisab Kitab push log (Portal → Sheet, one row per portal entry missing from the Sheet at cutover) -------------
CREATE TABLE IF NOT EXISTS samyak_v12164_hisab_push_log (
  push_id BIGSERIAL PRIMARY KEY,
  hk_ref TEXT NOT NULL UNIQUE,
  source_form_id TEXT,
  custodian_key TEXT NOT NULL,
  direction TEXT NOT NULL CHECK (direction IN ('CREDIT', 'DEBIT')),
  amount_rs NUMERIC(14,2) NOT NULL CHECK (amount_rs > 0),
  entry_date DATE NOT NULL,
  for_branch TEXT,
  narration TEXT,
  status TEXT NOT NULL DEFAULT 'PLANNED' CHECK (status IN ('PLANNED', 'CLAIMED', 'PUSHED', 'FAILED_CHECK_SHEET')),
  sheet_row INTEGER,
  sheet_balance_after_rs NUMERIC(14,2),
  attempts INTEGER NOT NULL DEFAULT 0,
  last_error TEXT,
  planned_by TEXT,
  planned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  pushed_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS samyak_v12164_hisab_push_log_status ON samyak_v12164_hisab_push_log (status, custodian_key);

-- 1b. Custodian master: the moment of the cutover. A ledger row keyed in after this moment counts in the balance even
--     when its date is on/before the cutoff date (a 16-Dec entry typed on 17-Dec is not in the opening balance).
ALTER TABLE mumbai_hisab_custodians_v37 ADD COLUMN IF NOT EXISTS cutover_at TIMESTAMPTZ;

-- 2. Branch Master: per-branch cash-in-hand limit (CMD-editable, default ₹25,000) --------------------------------
ALTER TABLE branches ADD COLUMN IF NOT EXISTS cash_limit_inr INTEGER NOT NULL DEFAULT 25000;
DO $chk$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'branches_cash_limit_inr_v12164_chk') THEN
    ALTER TABLE branches ADD CONSTRAINT branches_cash_limit_inr_v12164_chk CHECK (cash_limit_inr BETWEEN 1000 AND 10000000);
  END IF;
END $chk$;

-- 3. Partner royalty: per-Partner overrides (CMD only, enforced in the route) + audit -----------------------------
CREATE TABLE IF NOT EXISTS samyak_v12164_royalty_overrides (
  branch_code TEXT PRIMARY KEY,
  slab_category TEXT CHECK (slab_category IN ('STANDARD_15', 'LITE_7_5')),
  custom_full_rate_pct NUMERIC(5,2) CHECK (custom_full_rate_pct IS NULL OR custom_full_rate_pct BETWEEN 0 AND 50),
  custom_early_rate_pct NUMERIC(5,2) CHECK (custom_early_rate_pct IS NULL OR custom_early_rate_pct BETWEEN 0 AND 50),
  note TEXT,
  updated_by TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS samyak_v12164_royalty_override_audit (
  audit_id BIGSERIAL PRIMARY KEY,
  branch_code TEXT NOT NULL,
  before_json JSONB,
  after_json JSONB,
  changed_by TEXT NOT NULL,
  changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Lead sources: alias → canonical, split by pipeline (Franchise B2B vs Student Retail) -------------------------
CREATE TABLE IF NOT EXISTS samyak_v12164_lead_source_aliases (
  alias_key TEXT PRIMARY KEY,          -- lower-case, letters and digits only
  canonical_source TEXT NOT NULL,
  pipeline TEXT NOT NULL CHECK (pipeline IN ('FRANCHISE', 'STUDENT', 'BOTH')),
  added_by TEXT NOT NULL DEFAULT 'v12164-seed',
  added_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
INSERT INTO samyak_v12164_lead_source_aliases (alias_key, canonical_source, pipeline) VALUES
  ('fb', 'Meta Ads', 'BOTH'), ('facebook', 'Meta Ads', 'BOTH'), ('meta', 'Meta Ads', 'BOTH'), ('metaads', 'Meta Ads', 'BOTH'),
  ('fbads', 'Meta Ads', 'BOTH'), ('instagram', 'Meta Ads', 'BOTH'), ('instagramad', 'Meta Ads', 'BOTH'), ('instagramads', 'Meta Ads', 'BOTH'),
  ('ig', 'Meta Ads', 'BOTH'), ('fbleadform', 'Meta Ads', 'BOTH'),
  ('google', 'Google Ads', 'BOTH'), ('googleads', 'Google Ads', 'BOTH'), ('adwords', 'Google Ads', 'BOTH'),
  ('website', 'Website', 'BOTH'), ('web', 'Website', 'BOTH'),
  ('walkin', 'Walk-in', 'STUDENT'), ('reference', 'Referral', 'BOTH'), ('referral', 'Referral', 'BOTH'),
  ('whatsapp', 'WhatsApp', 'BOTH'), ('wa', 'WhatsApp', 'BOTH'),
  ('ashokfbleads', 'AshokFBLeads', 'FRANCHISE'), ('fiexpo', 'FI Expo', 'FRANCHISE'), ('fse', 'FSE', 'FRANCHISE'),
  ('fadata', 'FA Data', 'FRANCHISE'), ('franchiseapply', 'Franchise Apply', 'FRANCHISE'), ('rockingevents', 'Rocking Events', 'FRANCHISE'),
  ('investorself', 'Investor Self', 'FRANCHISE'), ('linkedinfiexpodl2026', 'LinkedIn FI Expo DL 2026', 'FRANCHISE'),
  ('selfgenerate', 'Self Generate', 'FRANCHISE'), ('franchisecircle', 'Franchise Circle', 'FRANCHISE'),
  ('franchisediscovery', 'Franchise Discovery', 'FRANCHISE')
ON CONFLICT (alias_key) DO NOTHING;

-- 5. Lead follow-up SLA cascade log (one action per lead per step; never repeats) --------------------------------
CREATE TABLE IF NOT EXISTS samyak_v12164_lead_sla_actions (
  action_id BIGSERIAL PRIMARY KEY,
  lead_id TEXT NOT NULL,
  step TEXT NOT NULL CHECK (step IN ('REASSIGN_2ND_COUNSELOR', 'AI_FOLLOW_UP_CALL')),
  branch TEXT,
  from_owner TEXT,
  to_owner TEXT,
  status TEXT NOT NULL DEFAULT 'DONE' CHECK (status IN ('DONE', 'SKIPPED', 'FAILED')),
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (lead_id, step)
);

-- 6. Flags (Flag-Never-Hold) reuse samyak_v12163_audit_flags; index by category for the owner feeds --------------
CREATE INDEX IF NOT EXISTS samyak_v12163_audit_flags_cat_v12164 ON samyak_v12163_audit_flags (category, status, created_at DESC);
