-- v12.1.52 / 001 — Zero-behaviour-change performance indexes (Gate 170)
-- Evidence (pg_stat_user_tables + EXPLAIN ANALYZE, 16-Dec-2026):
--   * mumbai_certificates_v34: 60,847 seq scans; Student 360 / data-integrity / desk lookups filter on
--     UPPER(TRIM(enrollment_id)) which no index matched (24 ms seq scan -> 0.2 ms index scan).
--   * payment_audit_log: 48,747 seq scans, 902 index scans; the revenue-parity heal job checks
--     receipt_ref (anti-join + per-form probe) with no index (2.3 ms seq scan -> 0.1 ms index-only scan).
-- Indexes only: no rows, no constraints, no column changes. Plans can only get cheaper.
CREATE INDEX IF NOT EXISTS idx_v12152_mc34_upper_trim_eid ON mumbai_certificates_v34 (UPPER(TRIM(enrollment_id)));
CREATE INDEX IF NOT EXISTS idx_v12152_pal_receipt_ref ON payment_audit_log (receipt_ref) WHERE receipt_ref IS NOT NULL;
