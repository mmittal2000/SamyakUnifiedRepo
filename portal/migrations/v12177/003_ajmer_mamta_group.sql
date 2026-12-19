-- v12.1.77 / 003 — put 'RJ - Ajmer - Vaishali Nagar' (code RJ_AJMER_VAISHALI_NAGAR) in Mamta's franchise owner group.
-- CMD 19-Dec-2026: "Ajmer as well" + "Yes to moving Ajmer – Vaishali Nagar (by its exact code) into Mamta's franchise group.
-- The old closed "Ajmer" code stays as it is. Do it once the partial-name royalty matcher is fixed to area + city …
-- with the dry run first and the same no-money check."
--
-- APPLIED 19-Dec-2026 12:26 IST, after v12.1.78 (area + city branch identity) went live on 00890-fub.
-- Dry run (BEGIN … ROLLBACK) and the applied run gave the same result:
--   fee_receipts 2,628 / Rs 1,53,68,815 unchanged; v_canonical_student_fee_ledger paid total unchanged;
--   branches with ownership_group 'Mamta Owned' 8 -> 9; samyak_v12163_branch_master_audit +1 row;
--   old code AJMER (Brand Owned, CLOSED) untouched. ownership_type was already FRANCHISE.
-- Exact code only — never by area ('Vaishali Nagar' is also Jaipur, Brand-Owned).
--
-- UNDO (one row back, audited):
--   BEGIN;
--   INSERT INTO samyak_v12163_branch_master_audit (canonical_branch, before_json, after_json, changed_by)
--     SELECT canonical_branch, jsonb_build_object('ownership_group', ownership_group), jsonb_build_object('ownership_group','Brand Owned','reason','undo 003'), 'v12177-ajmer-mamta-group-undo'
--       FROM branches WHERE branch_code = 'RJ_AJMER_VAISHALI_NAGAR' AND ownership_group = 'Mamta Owned';
--   UPDATE branches SET ownership_group = 'Brand Owned', master_updated_by = 'v12177-ajmer-mamta-group-undo', master_updated_at = NOW()
--    WHERE branch_code = 'RJ_AJMER_VAISHALI_NAGAR' AND ownership_group = 'Mamta Owned';
--   COMMIT;
SELECT pg_advisory_xact_lock(1217703);
INSERT INTO samyak_v12163_branch_master_audit (canonical_branch, before_json, after_json, changed_by)
SELECT b.canonical_branch, jsonb_build_object('branch_code', b.branch_code, 'ownership_type', b.ownership_type, 'ownership_group', b.ownership_group),
       jsonb_build_object('ownership_group', 'Mamta Owned', 'reason', 'CMD 19-Dec-2026: Ajmer is Mamta''s franchise centre too'), 'v12177-ajmer-mamta-group'
  FROM branches b WHERE b.branch_code = 'RJ_AJMER_VAISHALI_NAGAR' AND b.ownership_group IS DISTINCT FROM 'Mamta Owned';
UPDATE branches SET ownership_group = 'Mamta Owned', master_updated_by = 'v12177-ajmer-mamta-group', master_updated_at = NOW()
 WHERE branch_code = 'RJ_AJMER_VAISHALI_NAGAR' AND ownership_group IS DISTINCT FROM 'Mamta Owned';
