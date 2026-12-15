-- ============================================================================
-- v12.1.44 · TRACK 4 (P1-2) · staff_payment_requests — 4-stage pipeline — DRY RUN
--   Stage 1  Staff submit                    → PENDING_SHANKAR_SCRUTINY
--   Stage 2  Shankar scrutiny                → PENDING_CMD_APPROVAL | RETURNED_TO_STAFF | SHANKAR_REJECTED
--   Stage 3  CMD ONLY (HTTP 403 for others)  → APPROVED_PENDING_PAYMENT | CMD_REJECTED
--   Stage 4  Shankar pay / reject            → PAID (mode + UTR + proof) | SHANKAR_REJECTED (reason)
-- Every transition appends {at, by, from, to, note} to audit_log JSONB.
-- Engine: portal/server/samyak_v12144_mega_release_engine.js (never auto-creates this table;
-- falls back to in-memory store until this migration is COMMITTED).
-- DRY RUN ends in ROLLBACK. To apply: change the last line to COMMIT (CMD approval).
-- ============================================================================
BEGIN;
SET LOCAL lock_timeout = '10s';

CREATE TABLE IF NOT EXISTS staff_payment_requests (
  request_id         TEXT PRIMARY KEY,
  requester_email    TEXT NOT NULL,
  requester_name     TEXT NOT NULL DEFAULT '',
  branch             TEXT NOT NULL DEFAULT '',
  category           TEXT NOT NULL DEFAULT 'OTHER',
  purpose            TEXT NOT NULL,
  amount_rs          NUMERIC(12,2) NOT NULL CHECK (amount_rs > 0 AND amount_rs <= 5000000),
  payee_name         TEXT NOT NULL DEFAULT '',
  payee_upi_or_bank  TEXT NOT NULL DEFAULT '',
  bill_url           TEXT NOT NULL DEFAULT '',
  status             TEXT NOT NULL DEFAULT 'PENDING_SHANKAR_SCRUTINY'
                     CHECK (status IN ('PENDING_SHANKAR_SCRUTINY','RETURNED_TO_STAFF','PENDING_CMD_APPROVAL',
                                       'CMD_REJECTED','APPROVED_PENDING_PAYMENT','PAID','SHANKAR_REJECTED')),
  shankar_note       TEXT NOT NULL DEFAULT '',
  cmd_note           TEXT NOT NULL DEFAULT '',
  payment_mode       TEXT NOT NULL DEFAULT '',
  payment_utr        TEXT NOT NULL DEFAULT '',
  payment_proof_url  TEXT NOT NULL DEFAULT '',
  reject_reason      TEXT NOT NULL DEFAULT '',
  paid_at            TIMESTAMPTZ,
  audit_log          JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT spr_paid_needs_proof CHECK (status <> 'PAID' OR (payment_mode <> '' AND payment_utr <> '' AND payment_proof_url <> '')),
  CONSTRAINT spr_reject_needs_reason CHECK (status NOT IN ('SHANKAR_REJECTED','CMD_REJECTED') OR reject_reason <> '')
);
CREATE INDEX IF NOT EXISTS idx_spr_status_created ON staff_payment_requests (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_spr_requester ON staff_payment_requests (LOWER(requester_email), created_at DESC);

\echo '== smoke: insert + transition inside the dry run =='
INSERT INTO staff_payment_requests (request_id, requester_email, requester_name, branch, category, purpose, amount_rs, audit_log)
VALUES ('SPR-DRYRUN-0001', 'dryrun@test.local', 'Dry Run', 'Vidhyadhar Nagar', 'BRANCH_EXPENSE', 'dry-run smoke row', 1234,
        jsonb_build_array(jsonb_build_object('at', NOW(), 'by', 'dryrun@test.local', 'from', '', 'to', 'PENDING_SHANKAR_SCRUTINY')));
UPDATE staff_payment_requests
   SET status = 'PENDING_CMD_APPROVAL',
       audit_log = audit_log || jsonb_build_array(jsonb_build_object('at', NOW(), 'by', 'shankar', 'from', 'PENDING_SHANKAR_SCRUTINY', 'to', 'PENDING_CMD_APPROVAL'))
 WHERE request_id = 'SPR-DRYRUN-0001';
SELECT request_id, status, jsonb_array_length(audit_log) AS audit_entries FROM staff_payment_requests WHERE request_id = 'SPR-DRYRUN-0001';
\echo '== expected failure guard: PAID without proof must violate spr_paid_needs_proof =='
SAVEPOINT s1;
DO $$ BEGIN
  BEGIN
    UPDATE staff_payment_requests SET status = 'PAID' WHERE request_id = 'SPR-DRYRUN-0001';
    RAISE NOTICE 'GUARD FAILED: PAID accepted without proof';
  EXCEPTION WHEN check_violation THEN
    RAISE NOTICE 'GUARD OK: PAID without mode/UTR/proof rejected';
  END;
END $$;
ROLLBACK TO SAVEPOINT s1;

-- DRY RUN: change to COMMIT only after CMD review (and delete the smoke row first if you do).
ROLLBACK;
