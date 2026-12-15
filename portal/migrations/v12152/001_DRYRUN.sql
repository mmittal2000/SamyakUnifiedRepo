-- v12.1.52 / 001 DRY RUN — everything rolls back; nothing persists.
\set ON_ERROR_STOP 1
BEGIN;
SET LOCAL lock_timeout = '3s';
SET LOCAL statement_timeout = '60s';
\i 001_perf_indexes_core.sql
\i 001_perf_indexes_core.sql
ANALYZE mumbai_certificates_v34;
ANALYZE payment_audit_log;
SELECT 'CHECK 1 both indexes present' AS chk, (count(*) = 2) AS ok FROM pg_indexes WHERE indexname IN ('idx_v12152_mc34_upper_trim_eid','idx_v12152_pal_receipt_ref');
EXPLAIN (COSTS OFF) SELECT * FROM mumbai_certificates_v34 WHERE UPPER(TRIM(enrollment_id)) = 'X' LIMIT 5;
EXPLAIN (COSTS OFF) SELECT 1 FROM payment_audit_log WHERE receipt_ref = 'X' LIMIT 1;
SELECT 'CHECK 2 row counts unchanged' AS chk, (SELECT count(*) FROM mumbai_certificates_v34) AS certs, (SELECT count(*) FROM payment_audit_log) AS pal;
ROLLBACK;
SELECT 'CHECK 3 nothing persisted' AS chk, (count(*) = 0) AS ok FROM pg_indexes WHERE indexname LIKE 'idx_v12152_%';
