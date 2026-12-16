-- v12.1.63 (Gate 182) — step 4 of the data release (after the Hisab Kitab Sheet import).
-- Flag, never hold: release every settlement / entry that was held or never reached a custodian.
SET LOCAL lock_timeout = '3s';

-- 4a. Every branch → custodian settlement credits its custodian (links to the Sheet echo when one exists).
CREATE TEMP TABLE IF NOT EXISTS v12163_sweep_result (form_id TEXT PRIMARY KEY, result TEXT) ON COMMIT DROP;
INSERT INTO v12163_sweep_result (form_id, result)
SELECT form_id, samyak_v12163_post_settlement_credit(form_id)
  FROM samyak_submitted_forms_v751
 WHERE form_id ~ '^(PSET|CSET)-'
 ORDER BY created_at
ON CONFLICT (form_id) DO NOTHING;

-- 4b. Status repair: the Sheet already holds these rows (outbox SYNCED with a row number) but the form still says pending.
UPDATE samyak_submitted_forms_v751 f
   SET settlement_status = 'SHEET_SYNCED_CONFIRMED',
       sheet_sync_status = 'SYNCED',
       sheet_row_num = COALESCE(NULLIF(f.sheet_row_num, 0), o.sheet_row),
       sheet_tab = COALESCE(f.sheet_tab, o.sheet_tab, o.target_tab),
       sheet_synced_at = COALESCE(f.sheet_synced_at, NOW()),
       updated_at = NOW()
  FROM samyak_sheets_sync_outbox_v800 o
 WHERE o.form_id = f.form_id
   AND UPPER(COALESCE(o.sync_status, '')) = 'SYNCED' AND COALESCE(o.sheet_row, 0) > 0
   AND UPPER(COALESCE(f.settlement_status, '')) = 'PENDING_SHEET_SYNC';

-- 4c. A ₹0 settlement has nothing to post: stop retrying it (it was blocking the outbox for 50+ attempts).
UPDATE samyak_sheets_sync_outbox_v800
   SET sync_status = 'SKIPPED_ZERO_AMOUNT_V12163', last_error = 'v12.1.63: ₹0 settlement — nothing to post', updated_at = NOW()
 WHERE form_id ~ '^(PSET|CSET)-' AND COALESCE(amount_rs, 0) = 0
   AND UPPER(COALESCE(sync_status, '')) NOT IN ('SYNCED', 'SKIPPED_ZERO_AMOUNT_V12163', 'VOID_DUPLICATE');
UPDATE samyak_submitted_forms_v751
   SET settlement_status = 'SKIPPED_ZERO_AMOUNT', sheet_sync_status = 'SKIPPED_ZERO_AMOUNT', updated_at = NOW()
 WHERE form_id ~ '^(PSET|CSET)-' AND COALESCE(amount_rs, 0) = 0 AND UPPER(COALESCE(settlement_status, '')) LIKE 'PENDING%';

-- 4d. 8–12 Dec empty-value corrections (old and new value both blank — the change sits only in the reason text).
--     Zero impact (leaderboard credit only) → closed as auto-approved. Everything else → re-opened for its owner:
--     fee / scholarship → Shankar (Accounts); course, name / mobile, cancellation, attribution → Monika (Operations).
CREATE TEMP TABLE IF NOT EXISTS v12163_c47 ON COMMIT DROP AS
SELECT request_id, category, field_label, status AS old_status,
       CASE WHEN field_label ILIKE 'Lead Added By%' THEN 'AUTO'
            WHEN field_label ILIKE 'Fee%' OR category ILIKE '%fee%' OR COALESCE(is_money_mutation::text, '') IN ('true', 't', 'TRUE', 'YES') THEN 'SHANKAR'
            ELSE 'MONIKA' END AS route
  FROM samyak_corrections_queue_v760
 WHERE COALESCE(btrim(new_value), '') = ''
   AND left(COALESCE(timestamp_ist, ''), 10) <= '2026-12-12'
   AND updated_at >= '2026-12-08' AND updated_at < '2026-12-13';

UPDATE samyak_corrections_queue_v760 q
   SET review_remarks = left(COALESCE(q.review_remarks, '') || ' [v12.1.63] Auto-closed: no new value was given and it only moves leaderboard credit (zero impact).', 2000),
       updated_at = NOW()
  FROM v12163_c47 c
 WHERE c.request_id = q.request_id AND c.route = 'AUTO' AND COALESCE(q.review_remarks, '') NOT LIKE '%[v12.1.63]%';

UPDATE samyak_corrections_queue_v760 q
   SET status = 'REOPENED_V12163',
       review_remarks = left(COALESCE(q.review_remarks, '') || ' [v12.1.63] Re-opened for ' || INITCAP(c.route)
                        || ': it was marked ' || c.old_status || ' with no new value, so the change asked for in the reason was never applied.', 2000),
       updated_at = NOW()
  FROM v12163_c47 c
 WHERE c.request_id = q.request_id AND c.route <> 'AUTO' AND COALESCE(q.review_remarks, '') NOT LIKE '%[v12.1.63]%';

INSERT INTO samyak_v12163_approval_events (item_key, category, owner_key, action, actor, note, snapshot_json)
SELECT 'CORR:' || c.request_id, 'CORRECTION', CASE WHEN c.route = 'SHANKAR' THEN 'SHANKAR' ELSE 'MONIKA' END,
       CASE WHEN c.route = 'AUTO' THEN 'AUTO_APPROVED' ELSE 'FLAGGED' END, 'v12163-release',
       CASE WHEN c.route = 'AUTO' THEN 'Zero impact: leaderboard credit only, no value given.' ELSE 'Re-opened: approved earlier with no value; needs the change from the reason applied.' END,
       jsonb_build_object('field', c.field_label, 'oldStatus', c.old_status)
  FROM v12163_c47 c
 WHERE NOT EXISTS (SELECT 1 FROM samyak_v12163_approval_events e WHERE e.item_key = 'CORR:' || c.request_id);
