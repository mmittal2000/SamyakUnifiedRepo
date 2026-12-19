-- v12.1.77 — rename the branch label 'RJ - Alwar (Mamta JV)' to 'RJ - Alwar' (name only).
-- CMD decision 18-Dec-2026: "Yes" (Mamta's centres are pure franchise, so the "(Mamta JV)" bracket is wrong).
--
-- NOT APPLIED. Apply only with CMD's yes, after v12.1.77 is live. Separate from 001 on purpose: 001's dry run on live
-- (8 branches + 8 center_class + 5 partner rows, 6 audit rows) stays exactly as checked, and this rename can be run,
-- or left, on its own.
--
-- What changes (label only — no ownership type, status, access, fee, cash, receipt, royalty or settlement row):
--   1. branches.canonical_branch                   'RJ - Alwar (Mamta JV)' -> 'RJ - Alwar'   (1 row on 18-Dec-2026: code ALWAR)
--   2. samyak_center_class_v12140.canonical_branch 'RJ - Alwar (Mamta JV)' -> 'RJ - Alwar'   (1 row: code ALWAR)
--   3. One audit row in samyak_v12163_branch_master_audit (before / after), only when something changes.
-- Lookups: the Branch Master key (keyOf in samyak_v12163_branch_master.js) drops a trailing "(…)", so the old and the
-- new label both resolve to the same centre (key 'rj - alwar'), before and after this runs.
-- Safety: stops (RAISE) if any OTHER row already carries 'RJ - Alwar' or 'RJ - Alwar (…)' (live scan 18-Dec: none).
--
-- Run: BEGIN … ROLLBACK first (dry-run), then BEGIN … COMMIT (apply). Idempotent: a second run changes 0 rows and
-- writes no audit row.

SELECT pg_advisory_xact_lock(1217702);

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM branches
     WHERE COALESCE(canonical_branch, '') <> 'RJ - Alwar (Mamta JV)' AND branch_code <> 'ALWAR'
       AND (canonical_branch ~* '^\s*rj\s*-\s*alwar\s*(\(.*\))?\s*$' OR branch_name ~* '^\s*rj\s*-\s*alwar\s*(\(.*\))?\s*$')
    UNION ALL
    SELECT 1 FROM samyak_center_class_v12140
     WHERE COALESCE(canonical_branch, '') <> 'RJ - Alwar (Mamta JV)' AND branch_code <> 'ALWAR'
       AND (canonical_branch ~* '^\s*rj\s*-\s*alwar\s*(\(.*\))?\s*$' OR branch_name ~* '^\s*rj\s*-\s*alwar\s*(\(.*\))?\s*$')
  ) THEN
    RAISE EXCEPTION 'v12177-002: another centre is already named RJ - Alwar — rename stopped, nothing changed';
  END IF;
END $$;

INSERT INTO samyak_v12163_branch_master_audit (canonical_branch, before_json, after_json, changed_by)
SELECT 'RJ - Alwar',
       jsonb_build_object(
         'branches', (SELECT jsonb_agg(jsonb_build_object('branch_code', b.branch_code, 'canonical_branch', b.canonical_branch))
                        FROM branches b WHERE b.canonical_branch = 'RJ - Alwar (Mamta JV)'),
         'center_class', (SELECT jsonb_agg(jsonb_build_object('branch_code', c.branch_code, 'canonical_branch', c.canonical_branch))
                            FROM samyak_center_class_v12140 c WHERE c.canonical_branch = 'RJ - Alwar (Mamta JV)')),
       jsonb_build_object('canonical_branch', 'RJ - Alwar', 'reason', 'CMD 18-Dec-2026: label rename only (Mamta''s centres are franchise, not JV)'),
       'v12177-migration-002'
 WHERE EXISTS (SELECT 1 FROM branches WHERE canonical_branch = 'RJ - Alwar (Mamta JV)')
    OR EXISTS (SELECT 1 FROM samyak_center_class_v12140 WHERE canonical_branch = 'RJ - Alwar (Mamta JV)');

UPDATE branches
   SET canonical_branch = 'RJ - Alwar',
       master_updated_by = 'v12177-migration-002',
       master_updated_at = NOW()
 WHERE canonical_branch = 'RJ - Alwar (Mamta JV)';

UPDATE samyak_center_class_v12140
   SET canonical_branch = 'RJ - Alwar',
       updated_by = 'v12177-migration-002',
       updated_at = NOW()
 WHERE canonical_branch = 'RJ - Alwar (Mamta JV)';

-- Check (expect 0 / 0, then 1 / 1):
-- SELECT COUNT(*) FROM branches WHERE canonical_branch = 'RJ - Alwar (Mamta JV)';
-- SELECT COUNT(*) FROM samyak_center_class_v12140 WHERE canonical_branch = 'RJ - Alwar (Mamta JV)';
-- SELECT COUNT(*) FROM branches WHERE canonical_branch = 'RJ - Alwar';
-- SELECT COUNT(*) FROM samyak_center_class_v12140 WHERE canonical_branch = 'RJ - Alwar';
-- Undo (same transaction rules): UPDATE both tables SET canonical_branch = 'RJ - Alwar (Mamta JV)' WHERE branch_code = 'ALWAR'.
