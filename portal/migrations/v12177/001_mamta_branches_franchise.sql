-- v12.1.77 — Mamta's branches are pure franchise (partner), not a JV.
-- CMD decision 18-Dec-2026: "Mamta's is not JV, pure franchise", then "Yes, everywhere".
--
-- NOT APPLIED. Written with the v12.1.77 code change; apply only with CMD's yes, after v12.1.77 is live.
-- The code already reads a stored JV_MAMTA / MAMTA_JV as FRANCHISE, so the portal behaves the same before and after
-- this runs. It only makes the stored classification say what the portal already does.
--
-- What changes (classification only — no fee, cash, receipt, royalty-invoice or settlement row is touched):
--   1. branches.ownership_type        JV_MAMTA -> FRANCHISE   (8 rows on 18-Dec-2026: 5 centres + 3 alias codes)
--      branches.ownership_group stays 'Mamta Owned' — that is Mamta's franchise-owner group, which keeps her wall
--      (her login keeps exactly her centres; Brand-Owned / Arpita staff never gain them).
--   2. samyak_center_class_v12140.center_class   MAMTA_JV -> FRANCHISE (8 rows)
--   3. samyak_partner_master_ssot_v12135.center_class MAMTA_JV -> FRANCHISE (5 rows) and center_type text
--      'Mamta JV (Franchise-Run)' -> 'Franchise (Mamta group)'.
--   4. One audit row per changed canonical centre in samyak_v12163_branch_master_audit.
-- Not changed here: the canonical label 'RJ - Alwar (Mamta JV)' of the legacy ALWAR code — its rename to 'RJ - Alwar'
-- (CMD yes, 18-Dec-2026) is migration 002_rename_rj_alwar_label.sql, kept separate so this file's live dry run stays as
-- checked (lookups ignore the bracket, so either order works); the branches CHECK constraint (still accepts the legacy
-- value; the portal no longer offers it).
--
-- Run: BEGIN … ROLLBACK first (dry-run), then BEGIN … COMMIT (apply). Idempotent.

SELECT pg_advisory_xact_lock(1217701);

INSERT INTO samyak_v12163_branch_master_audit (canonical_branch, before_json, after_json, changed_by)
SELECT COALESCE(NULLIF(TRIM(b.canonical_branch), ''), b.branch_name),
       jsonb_agg(jsonb_build_object('branch_code', b.branch_code, 'ownership_type', b.ownership_type, 'ownership_group', b.ownership_group)),
       jsonb_build_object('ownership_type', 'FRANCHISE', 'reason', 'CMD 18-Dec-2026: Mamta''s branches are pure franchise, not JV'),
       'v12177-migration-001'
  FROM branches b
 WHERE b.ownership_type = 'JV_MAMTA'
 GROUP BY 1;

UPDATE branches
   SET ownership_type = 'FRANCHISE',
       ownership_group = COALESCE(ownership_group, 'Mamta Owned'),
       master_updated_by = 'v12177-migration-001',
       master_updated_at = NOW()
 WHERE ownership_type = 'JV_MAMTA';

UPDATE samyak_center_class_v12140
   SET center_class = 'FRANCHISE'
 WHERE center_class = 'MAMTA_JV';

UPDATE samyak_partner_master_ssot_v12135
   SET center_class = 'FRANCHISE',
       center_type = CASE WHEN center_type ILIKE 'Mamta JV%' THEN 'Franchise (Mamta group)' ELSE center_type END,
       updated_by = 'v12177-migration-001',
       updated_at = NOW()
 WHERE center_class = 'MAMTA_JV';

-- Check (expect 0 / 0 / 0, and 8 branches rows still in the 'Mamta Owned' group):
-- SELECT COUNT(*) FROM branches WHERE ownership_type = 'JV_MAMTA';
-- SELECT COUNT(*) FROM samyak_center_class_v12140 WHERE center_class = 'MAMTA_JV';
-- SELECT COUNT(*) FROM samyak_partner_master_ssot_v12135 WHERE center_class = 'MAMTA_JV';
-- SELECT COUNT(*) FROM branches WHERE ownership_group = 'Mamta Owned';
