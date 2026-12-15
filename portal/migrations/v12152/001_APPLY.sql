-- v12.1.52 / 001 APPLY — CONCURRENTLY: no write lock on live tables. Must run outside a transaction
-- (psql autocommit). Idempotent. No data rows written.
\set ON_ERROR_STOP 1
SET lock_timeout = '5s';
SET statement_timeout = '300s';
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_v12152_mc34_upper_trim_eid ON mumbai_certificates_v34 (UPPER(TRIM(enrollment_id)));
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_v12152_pal_receipt_ref ON payment_audit_log (receipt_ref) WHERE receipt_ref IS NOT NULL;
ANALYZE mumbai_certificates_v34;
ANALYZE payment_audit_log;
SELECT 'APPLIED' AS chk, i.indexrelid::regclass AS idx, i.indisvalid AS valid
  FROM pg_index i WHERE i.indexrelid::regclass::text IN ('idx_v12152_mc34_upper_trim_eid','idx_v12152_pal_receipt_ref');
