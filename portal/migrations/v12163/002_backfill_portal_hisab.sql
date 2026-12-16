-- v12.1.63 (Gate 182) — step 2 of the data release (after 001, before the Hisab Kitab Sheet import).
-- Mirrors every portal-entered custodian Hisab row into custodian_ledger_v12163 (idempotent on entry id).
SET LOCAL lock_timeout = '3s';

SELECT samyak_v12163_mirror_hisab_entry(entry_id, custodian, date_ymd, amount_received_rs, amount_spent_rs, from_to_person,
                                        for_branch, purpose_category, narration, created_at, checked_status)
  FROM samyak_hisab_kitab_entries_v1047
 ORDER BY created_at;

SELECT samyak_v12163_mirror_hisab_entry(entry_id, COALESCE(NULLIF(custodian_key, ''), custodian_id), NULL,
                                        CASE WHEN UPPER(COALESCE(NULLIF(entry_kind, ''), direction, '')) LIKE '%CREDIT%' THEN amount_rs ELSE 0 END,
                                        CASE WHEN UPPER(COALESCE(NULLIF(entry_kind, ''), direction, '')) LIKE '%DEBIT%' THEN amount_rs ELSE 0 END,
                                        NULL, branch, purpose, remarks, created_at, review_status)
  FROM samyak_v1215_custodian_hisab_ledger
 ORDER BY created_at;
