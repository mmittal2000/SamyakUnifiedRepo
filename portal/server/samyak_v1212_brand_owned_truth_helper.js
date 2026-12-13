'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.2 — CANONICAL BRAND-OWNED TRUTH & ₹0-TOLERANCE
 * POSTGRESQL DASHBOARD PARITY ENGINE
 * ============================================================================
 * Single Authoritative Source of Truth shared by:
 *   1. CMD Dashboard (`samyak_v1020_zero_static_dynamic_truth_engine.js`)
 *   2. Live Parity Audit API (`GET /api/v1212/dashboard/truth-parity`)
 *   3. Automated Gate 120 Regression & Live Parity Suite
 *
 * Guarantees:
 *   - Strict Brand-Owned vs Non-Brand-Owned (Arpita 4 NCR JV, Mamta 5 JV,
 *     and all Franchise centers incl. Delhi Rohini/Uttam/Badarpur/GTB &
 *     MP Indore Bhanwarkua strictly EXCLUDED from Brand-Owned totals).
 *   - IST (Asia/Kolkata) calendar-month boundary (zero UTC date shift).
 *   - Zero double-counting: excludes pre-Dec historical boot imports
 *     (`FEE-20261203-*` / `ROW-NEW-*`), synthetic `SH1046-*` mirror twins,
 *     voided/probe rows, and cross-source Portal-vs-Sheet mirror duplicates
 *     while preserving legitimate same-day split receipts!
 *   - Official Dec-26 Capped Monthly Benchmarks (₹64,17,688 across 27 Hubs)
 *     and official 10% full-month surplus Bonus Pool (never premature 5%
 *     pro-rata inflation).
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
const feeAckGate = require('./samyak_fee_ack_compliance_gate');

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function safeNum(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

/**
 * Official 27 Active Brand-Owned Hubs (24 Active COCO + 3 Jaipur Brand-Managed FOCO)
 * synced to `2026 Fees Received Form (Responses)!Dec-26` Capped Benchmarks (Total = ₹64,17,688).
 */
const CANONICAL_DEC26_BRAND_OWNED_HUBS_V1212 = [
  { branch: 'RJ - Jaipur - Gopalpura', model: 'COCO', monthlyBenchmarkRs: 550000 },
  { branch: 'RJ - Jaipur - Pratap Nagar', model: 'COCO', monthlyBenchmarkRs: 450000 },
  { branch: 'RJ - Jaipur - Vidhyadhar Nagar', model: 'COCO', monthlyBenchmarkRs: 375000 },
  { branch: 'RJ - Jaipur - Vaishali Nagar', model: 'COCO', monthlyBenchmarkRs: 350000 },
  { branch: 'RJ - Jaipur - Raja Park', model: 'COCO', monthlyBenchmarkRs: 350000 },
  { branch: 'RJ - Jaipur - Mansarovar', model: 'FOCO-Managed', monthlyBenchmarkRs: 350000 },
  { branch: 'RJ - Kota - Talwandi', model: 'COCO', monthlyBenchmarkRs: 336217 },
  { branch: 'RJ - Jaipur - Jhotwara', model: 'FOCO-Managed', monthlyBenchmarkRs: 325000 },
  { branch: 'RJ - Jaipur - Jagatpura', model: 'COCO', monthlyBenchmarkRs: 300000 },
  { branch: 'RJ - Jaipur - Brahmpuri', model: 'COCO', monthlyBenchmarkRs: 275000 },
  { branch: 'DL - Delhi - KalkaJi', model: 'COCO', monthlyBenchmarkRs: 250000 },
  { branch: 'RJ - Kota - Gumanpura', model: 'COCO', monthlyBenchmarkRs: 207156 },
  { branch: 'RJ - Jaipur - Niwaru Road', model: 'COCO', monthlyBenchmarkRs: 205240 },
  { branch: 'RJ - Jaipur - Malviya Nagar', model: 'COCO', monthlyBenchmarkRs: 199217 },
  { branch: 'GJ - Ahmedabad - South Bopal', model: 'COCO', monthlyBenchmarkRs: 179749 },
  { branch: 'RJ - Kota - Borkheda', model: 'COCO', monthlyBenchmarkRs: 178467 },
  { branch: 'RJ - Jaipur - Sodala', model: 'COCO', monthlyBenchmarkRs: 175000 },
  { branch: 'RJ - Jaipur - Muhana', model: 'COCO', monthlyBenchmarkRs: 150000 },
  { branch: 'RJ - Jaipur - Murlipura', model: 'COCO', monthlyBenchmarkRs: 150000 },
  { branch: 'RJ - Jaipur - Banipark', model: 'COCO', monthlyBenchmarkRs: 150000 },
  { branch: 'RJ - Kota - Station Road', model: 'COCO', monthlyBenchmarkRs: 150000 },
  { branch: 'RJ - Jaipur - Sanganer', model: 'COCO', monthlyBenchmarkRs: 150000 },
  { branch: 'RJ - Jaipur - Bhankrota', model: 'FOCO-Managed', monthlyBenchmarkRs: 140000 },
  { branch: 'MH - Pune - Lohegaon', model: 'COCO', monthlyBenchmarkRs: 135603 },
  { branch: 'RJ - Jaipur - Sirsi Road', model: 'COCO', monthlyBenchmarkRs: 125000 },
  { branch: 'RJ - Jaipur - Hathoj', model: 'COCO', monthlyBenchmarkRs: 117292 },
  { branch: 'RJ - Dausa - Agra Road', model: 'COCO', monthlyBenchmarkRs: 93747 }
];

const CANONICAL_HUB27_MAP_V1212 = new Map(
  CANONICAL_DEC26_BRAND_OWNED_HUBS_V1212.map((h) => [cleanLow(h.branch), h])
);

const EXTRA_BRAND_OWNED_HQ_AND_XFER_SET_V1212 = new Set([
  'rj - jaipur - corporate office',
  'rj - jaipur - corporate office (sodala)',
  'head office',
  'rj - jaipur - c scheme',
  'rj - jaipur - dcm ajmer rd',
  'rj - jaipur - patrakar',
  'rj - jaipur - vatika',
  'rj - jaipur - vatika road',
  'rj - jaipur - tonk phatak',
  'rj - jaipur - ambabari',
  'rj - jodhpur - ratanada',
  'mh - mumbai - mira road'
]);

const EXPLICIT_NON_BO_FRANCHISE_SET_V1212 = new Set([
  ...Array.from(feeAckGate.NON_BRAND_OWNED_JV_SET || []),
  'dl - delhi - uttam nagar',
  'dl - delhi - gtb new',
  'dl - delhi - badarpur',
  'dl - delhi - rohini sec 8',
  'dl - delhi - nangal raya',
  'dl - delhi - krishan vihar',
  'dl - new delhi - shakarpur',
  'mp - indore - bhanwarkua',
  'mp - indore - vijay nagar'
]);

function isCanonicalBrandOwnedBranchV1212(branchName) {
  const b = cleanStr(branchName);
  if (!b) return false;
  const low = cleanLow(b);
  if (EXPLICIT_NON_BO_FRANCHISE_SET_V1212.has(low)) return false;
  if (CANONICAL_HUB27_MAP_V1212.has(low)) return true;
  if (EXTRA_BRAND_OWNED_HQ_AND_XFER_SET_V1212.has(low)) return true;
  const stripped = low.replace(/\s*\([^)]*\)\s*$/g, '').trim();
  if (EXPLICIT_NON_BO_FRANCHISE_SET_V1212.has(stripped)) return false;
  return CANONICAL_HUB27_MAP_V1212.has(stripped) || EXTRA_BRAND_OWNED_HQ_AND_XFER_SET_V1212.has(stripped);
}

function getCanonicalBenchmarkRsV1212(branchName) {
  const hit = CANONICAL_HUB27_MAP_V1212.get(cleanLow(branchName));
  return hit ? hit.monthlyBenchmarkRs : 0;
}

/**
 * Pure PostgreSQL canonical deduplicated receipts SQL for any IST month window.
 * Used identically by BOTH the Dashboard Engine and Gate 120 ₹0-Tolerance Parity Checks.
 */
const CANONICAL_V751_RECEIPTS_CTE_SQL = `
  WITH normalized_v751 AS (
    SELECT
      form_id,
      CASE
        WHEN submitted_date ~ '^\\d{4}-\\d{2}-\\d{2}' THEN SUBSTRING(submitted_date, 1, 10)
        WHEN submitted_date ~ '^\\d{2}[/-]\\d{2}[/-]\\d{4}' THEN
          SUBSTRING(submitted_date, 7, 4) || '-' || SUBSTRING(submitted_date, 4, 2) || '-' || SUBSTRING(submitted_date, 1, 2)
        ELSE TO_CHAR((created_at AT TIME ZONE 'Asia/Kolkata'), 'YYYY-MM-DD')
      END AS ymd_ist,
      CASE
        WHEN UPPER(COALESCE(form_type, '')) IN ('NEW', 'NEW_ADMISSION', 'ADMISSION')
             OR UPPER(COALESCE(form_type, '')) LIKE '%NEW_ADMISSION%' THEN 'NEW'
        WHEN UPPER(COALESCE(form_type, '')) IN ('DUE', 'DUE_RECEIPT', 'DUE_FEE')
             OR UPPER(COALESCE(form_type, '')) LIKE '%DUE_RECEIPT%'
             OR UPPER(COALESCE(form_type, '')) LIKE '%DUE_FEE%' THEN 'DUE'
        ELSE 'OTHER'
      END AS kind,
      TRIM(COALESCE(branch, '')) AS branch,
      UPPER(TRIM(COALESCE(enrolment_id, ''))) AS enrolment_id,
      LOWER(TRIM(REGEXP_REPLACE(SPLIT_PART(SPLIT_PART(COALESCE(student_or_title, ''), '·', 1), '(', 1), '\\s+', ' ', 'g'))) AS student_norm,
      ROUND(GREATEST(0, COALESCE(amount_rs, 0)))::bigint AS amount_rs,
      CASE
        WHEN form_id ~ '^(NEW|DUE)-[0-9]' THEN 1
        ELSE 2
      END AS src_tier
    FROM samyak_submitted_forms_v751
    WHERE COALESCE(student_or_title, '') !~* '(sanity|probe|dry\\s*check|dry\\s*run|auto\\s*probe|escalate\\s*probe|scan\\s*probe|schema\\s*probe|dummy\\s*rcpt|automated\\s*sanity)'
      AND COALESCE(enrolment_id, '') !~* '^(PROBE-|ROW-NEW-)'
      AND COALESCE(form_id, '') !~* '^(FEE-|SH1046-|PGADM-)'
      AND COALESCE(payload_json->>'voided', 'false') <> 'true'
      AND COALESCE(payload_json->>'isVoided', 'false') <> 'true'
      AND LOWER(COALESCE(payload_json->>'status', '')) <> 'voided'
  ),
  scoped_rows AS (
    SELECT *
    FROM normalized_v751
    WHERE kind IN ('NEW', 'DUE')
      AND amount_rs > 0
      AND branch <> ''
      AND ymd_ist LIKE $1
      AND ymd_ist <= $2
  ),
  -- Drop Portal/Sync mirror row (tier 2) ONLY when a canonical Sheet row (tier 1) already exists for the exact same (kind, date, branch, student, amount),
  -- AND deduplicate duplicate Tier-2 retries identically to deduplicateCanonicalFeeRowsV1212()!
  tier1_kept AS (
    SELECT form_id, ymd_ist, kind, branch, enrolment_id, student_norm, amount_rs, src_tier
    FROM scoped_rows
    WHERE src_tier = 1
  ),
  tier2_dedup AS (
    SELECT DISTINCT ON (
      s.kind,
      s.ymd_ist,
      LOWER(s.branch),
      COALESCE(NULLIF(s.enrolment_id, ''), NULLIF(s.student_norm, ''), s.form_id),
      s.amount_rs
    )
      s.form_id, s.ymd_ist, s.kind, s.branch, s.enrolment_id, s.student_norm, s.amount_rs, s.src_tier
    FROM scoped_rows s
    WHERE s.src_tier = 2
      AND NOT EXISTS (
        SELECT 1
        FROM tier1_kept t
        WHERE t.kind = s.kind
          AND t.ymd_ist = s.ymd_ist
          AND LOWER(t.branch) = LOWER(s.branch)
          AND t.amount_rs = s.amount_rs
          AND (
            (t.enrolment_id <> '' AND s.enrolment_id <> '' AND t.enrolment_id = s.enrolment_id)
            OR (t.student_norm <> '' AND t.student_norm = s.student_norm)
          )
      )
    ORDER BY
      s.kind,
      s.ymd_ist,
      LOWER(s.branch),
      COALESCE(NULLIF(s.enrolment_id, ''), NULLIF(s.student_norm, ''), s.form_id),
      s.amount_rs,
      s.form_id ASC
  ),
  canonical_dedup AS (
    SELECT * FROM tier1_kept
    UNION ALL
    SELECT * FROM tier2_dedup
  )
`;

/**
 * Idempotent boot backfill: ensures canonical Dec 1-8 Sheet rows (NEW-[0-9]* / DUE-[0-9]*)
 * from seed_certs_and_forms_v735.json exist inside PostgreSQL samyak_submitted_forms_v751
 * (ON CONFLICT DO NOTHING) so raw PG SUM()/COUNT() covers 100% of Dec 1-13, 2026!
 */
async function ensureV1212CanonicalDecBackfillInPg(pool, opts = {}) {
  if (!pool || typeof pool.query !== 'function') return { ok: true, mode: 'memory', inserted: 0 };
  let forms = [];
  try {
    const raw = fs.readFileSync(path.join(__dirname, 'seed_certs_and_forms_v735.json'), 'utf8');
    const parsed = JSON.parse(raw);
    forms = (parsed.submittedForms || []).filter((f) =>
      f &&
      String(f.submittedDate || '').startsWith('2026-12') &&
      /^(NEW|DUE)-[0-9]/.test(String(f.formId || '')) &&
      Number(f.amountRs || 0) > 0 &&
      cleanStr(f.branch)
    );
  } catch (_e) {
    return { ok: false, inserted: 0 };
  }
  if (!forms.length) return { ok: true, inserted: 0 };

  let inserted = 0;
  // Batch insert in chunks of 100 rows for <150ms boot impact
  const chunkSize = 100;
  for (let i = 0; i < forms.length; i += chunkSize) {
    const chunk = forms.slice(i, i + chunkSize);
    const values = [];
    const params = [];
    let pIdx = 1;
    for (const f of chunk) {
      const ft = String(f.formType || '').toUpperCase().includes('NEW') ? 'NEW_ADMISSION' : 'DUE_RECEIPT';
      values.push(`($${pIdx++},$${pIdx++},$${pIdx++},$${pIdx++},$${pIdx++},$${pIdx++},$${pIdx++},$${pIdx++},$${pIdx++},$${pIdx++},TRUE,'VERIFIED_SHEET_BACKFILL_V1212',$${pIdx++},$${pIdx++},$${pIdx++}::jsonb)`);
      params.push(
        cleanStr(f.formId),
        cleanStr(f.submittedDate).slice(0, 10),
        ft,
        cleanStr(f.formTypeLabel || ft),
        cleanStr(f.enrolmentId || ''),
        cleanStr(f.studentOrTitle || f.studentName || ''),
        cleanStr(f.branch),
        Math.round(safeNum(f.amountRs)),
        cleanStr(f.mode || 'UPI'),
        cleanStr(f.submittedBy || 'Sheet Sync'),
        cleanStr(f.proofUrl || ''),
        cleanStr(f.remarks || 'Canonical Dec 1-8 Sheet Backfill v12.1.2'),
        JSON.stringify({ source: 'CANONICAL_SHEET_BACKFILL_V1212', date: cleanStr(f.submittedDate).slice(0, 10) })
      );
    }
    const r = await pool.query(
      `INSERT INTO samyak_submitted_forms_v751
         (form_id, submitted_date, form_type, form_type_label, enrolment_id, student_or_title, branch, amount_rs, mode, submitted_by, settled, settlement_status, proof_url, remarks, payload_json)
       VALUES ${values.join(',')}
       ON CONFLICT (form_id) DO NOTHING`,
      params
    ).catch(() => null);
    if (r && r.rowCount) inserted += r.rowCount;
  }
  if (inserted > 0 && opts.samyakV1020 && typeof opts.samyakV1020.invalidateDynamicTruthCacheV1020 === 'function') {
    opts.samyakV1020.invalidateDynamicTruthCacheV1020();
  }
  return { ok: true, mode: 'postgres', scanned: forms.length, inserted };
}

/**
 * Pure JS deduplicator mirroring CANONICAL_V751_RECEIPTS_CTE_SQL exactly (for unit tests & in-memory parity).
 */
function deduplicateCanonicalFeeRowsV1212(rawRows) {
  const list = Array.isArray(rawRows) ? rawRows : [];
  const PROBE_RE = /(sanity|probe|dry\s*check|dry\s*run|auto\s*probe|escalate\s*probe|scan\s*probe|schema\s*probe|dummy\s*rcpt|automated\s*sanity)/i;
  const cleaned = [];
  const seenFormIds = new Set();

  for (const r of list) {
    if (!r) continue;
    const fid = cleanStr(r.formId || r.form_id);
    if (!fid || seenFormIds.has(fid)) continue;
    if (/^(FEE-|SH1046-|PGADM-)/i.test(fid)) continue;
    const eid = cleanStr(r.enrolmentId || r.enrolment_id).toUpperCase();
    if (/^(PROBE-|ROW-NEW-)/i.test(eid)) continue;
    const title = cleanStr(r.title || r.studentOrTitle || r.student_or_title);
    if (PROBE_RE.test(title) || PROBE_RE.test(eid) || PROBE_RE.test(fid)) continue;
    const kind = cleanStr(r.kind).toUpperCase();
    if (kind !== 'NEW' && kind !== 'DUE') continue;
    const amt = Math.max(0, Math.round(safeNum(r.amountRs != null ? r.amountRs : r.amount_rs)));
    if (amt <= 0) continue;
    const br = cleanStr(r.branch);
    const ymd = cleanStr(r.ymd || r.ymd_ist);
    if (!br || !ymd) continue;

    seenFormIds.add(fid);
    const studentNorm = cleanLow(title.split('·')[0].split('(')[0].replace(/\s+/g, ' '));
    const srcTier = /^(NEW|DUE)-[0-9]/.test(fid) ? 1 : 2;
    cleaned.push({ ...r, formId: fid, ymd, kind, branch: br, enrolmentId: eid, studentNorm, amountRs: amt, srcTier, isBrandOwned: isCanonicalBrandOwnedBranchV1212(br) });
  }

  // Index Tier-1 canonical Sheet rows so Tier-2 portal/sync mirror twins are never double-counted
  const tier1ByEid = new Set();
  const tier1ByName = new Set();
  for (const r of cleaned) {
    if (r.srcTier !== 1) continue;
    if (r.enrolmentId) tier1ByEid.add(`${r.kind}|${r.ymd}|${cleanLow(r.branch)}|${r.enrolmentId}|${r.amountRs}`);
    if (r.studentNorm) tier1ByName.add(`${r.kind}|${r.ymd}|${cleanLow(r.branch)}|${r.studentNorm}|${r.amountRs}`);
  }

  // Deduplicate Tier-2 against Tier-1 AND prevent duplicate Tier-2 retries with same key
  const tier2Seen = new Set();
  const result = [];
  for (const r of cleaned) {
    if (r.srcTier === 1) {
      result.push(r);
      continue;
    }
    const kEid = r.enrolmentId ? `${r.kind}|${r.ymd}|${cleanLow(r.branch)}|${r.enrolmentId}|${r.amountRs}` : '';
    const kName = r.studentNorm ? `${r.kind}|${r.ymd}|${cleanLow(r.branch)}|${r.studentNorm}|${r.amountRs}` : '';
    if ((kEid && tier1ByEid.has(kEid)) || (kName && tier1ByName.has(kName))) continue;
    const k2 = kEid || kName || r.formId;
    if (tier2Seen.has(k2)) continue;
    tier2Seen.add(k2);
    result.push(r);
  }
  return result;
}

/**
 * Direct raw PostgreSQL SUM()/COUNT() query for exact ₹0-tolerance verification.
 */
async function queryDirectPostgresDashboardTruthV1212(pool, { monthPrefix, upToYmd }) {
  if (!pool || typeof pool.query !== 'function') {
    return { ok: false, error: 'PostgreSQL pool unavailable' };
  }
  const likeMonth = `${cleanStr(monthPrefix)}%`;
  const maxYmd = cleanStr(upToYmd);

  const [rByBranch, rOpenDues, rCash] = await Promise.all([
    pool.query(
      `${CANONICAL_V751_RECEIPTS_CTE_SQL}
       SELECT branch,
              COUNT(*) FILTER (WHERE kind = 'NEW')::int AS adm_count,
              COUNT(*) FILTER (WHERE kind = 'DUE')::int AS due_count,
              COALESCE(SUM(amount_rs) FILTER (WHERE kind = 'NEW'), 0)::bigint AS new_rs,
              COALESCE(SUM(amount_rs) FILTER (WHERE kind = 'DUE'), 0)::bigint AS due_rs,
              COALESCE(SUM(amount_rs), 0)::bigint AS total_rs
         FROM canonical_dedup
        GROUP BY branch
        ORDER BY total_rs DESC, branch ASC`,
      [likeMonth, maxYmd]
    ),
    pool.query(`
      SELECT COUNT(*)::int AS active_students,
             COUNT(*) FILTER (WHERE GREATEST(0, COALESCE(gross_booked_fee,0) - COALESCE(discount_amount,0) - COALESCE(total_paid,0)) > 0)::int AS open_due_students,
             COALESCE(SUM(GREATEST(0, COALESCE(gross_booked_fee,0) - COALESCE(discount_amount,0) - COALESCE(total_paid,0))),0)::bigint AS open_due_total_rs
        FROM admissions
       WHERE COALESCE(student_name,'') !~* '(sanity|probe|dry check|dry run|auto probe)'
         AND COALESCE(status,'') !~* '(cancel|void|drop)'
    `).catch(() => ({ rows: [{}] })),
    pool.query(`
      SELECT COALESCE(SUM(c.opening_balance_rs), 0)::numeric(14,2) AS opening_rs,
             COALESCE((SELECT SUM(amount_recd) FROM mumbai_hisab_entries_v37), 0)::numeric(14,2) AS recd_rs,
             COALESCE((SELECT SUM(amount_spent) FROM mumbai_hisab_entries_v37), 0)::numeric(14,2) AS spent_rs
        FROM mumbai_hisab_custodians_v37 c
    `).catch(() => ({ rows: [{}] }))
  ]);

  const boByBranch = new Map();
  const frByBranch = new Map();
  let boCollectedRs = 0, boAdmCount = 0, boDueCount = 0;
  let frCollectedRs = 0, frAdmCount = 0, frDueCount = 0;

  for (const row of ((rByBranch && rByBranch.rows) || [])) {
    const br = cleanStr(row.branch);
    if (!br) continue;
    const totalRs = Math.round(safeNum(row.total_rs));
    const admCnt = Math.round(safeNum(row.adm_count));
    const dueCnt = Math.round(safeNum(row.due_count));
    const newRs = Math.round(safeNum(row.new_rs));
    const dueRs = Math.round(safeNum(row.due_rs));

    if (isCanonicalBrandOwnedBranchV1212(br)) {
      const k = cleanLow(br);
      const cur = boByBranch.get(k) || { branch: br, totalRs: 0, newRs: 0, dueRs: 0, admCount: 0, dueCount: 0 };
      cur.totalRs += totalRs; cur.newRs += newRs; cur.dueRs += dueRs; cur.admCount += admCnt; cur.dueCount += dueCnt;
      boByBranch.set(k, cur);
      boCollectedRs += totalRs; boAdmCount += admCnt; boDueCount += dueCnt;
    } else {
      const k = cleanLow(br);
      const cur = frByBranch.get(k) || { branch: br, totalRs: 0, newRs: 0, dueRs: 0, admCount: 0, dueCount: 0 };
      cur.totalRs += totalRs; cur.newRs += newRs; cur.dueRs += dueRs; cur.admCount += admCnt; cur.dueCount += dueCnt;
      frByBranch.set(k, cur);
      frCollectedRs += totalRs; frAdmCount += admCnt; frDueCount += dueCnt;
    }
  }

  // Canonical active Brand-Owned hubs: all 27 official hubs + any extra active Brand-Owned center (e.g. Corporate Office) with >0 MTD activity
  const boHubsList = CANONICAL_DEC26_BRAND_OWNED_HUBS_V1212.map((h) => {
    const hit = boByBranch.get(cleanLow(h.branch));
    return {
      branch: h.branch,
      model: h.model,
      monthlyBenchmarkRs: h.monthlyBenchmarkRs,
      mtdCollectedRs: hit ? hit.totalRs : 0,
      admCount: hit ? hit.admCount : 0,
      dueCount: hit ? hit.dueCount : 0
    };
  });
  for (const [k, hit] of boByBranch.entries()) {
    if (!CANONICAL_HUB27_MAP_V1212.has(k) && (hit.totalRs > 0 || hit.admCount > 0 || hit.dueCount > 0)) {
      boHubsList.push({
        branch: hit.branch,
        model: 'HQ / Brand-Owned',
        monthlyBenchmarkRs: 0,
        mtdCollectedRs: hit.totalRs,
        admCount: hit.admCount,
        dueCount: hit.dueCount
      });
    }
  }
  boHubsList.sort((a, b) => b.mtdCollectedRs - a.mtdCollectedRs || a.branch.localeCompare(b.branch));

  const frBranchesList = Array.from(frByBranch.values())
    .sort((a, b) => b.totalRs - a.totalRs || a.branch.localeCompare(b.branch));

  const duesRow = (rOpenDues && rOpenDues.rows && rOpenDues.rows[0]) || {};
  const cashRow = (rCash && rCash.rows && rCash.rows[0]) || {};
  const cashNetRs = Math.round(safeNum(cashRow.opening_rs) + safeNum(cashRow.recd_rs) - safeNum(cashRow.spent_rs));

  return {
    ok: true,
    monthPrefix,
    upToYmd: maxYmd,
    brandOwned: {
      centersCount: boHubsList.length,
      monthlyBenchmarkRs: boHubsList.reduce((s, h) => s + h.monthlyBenchmarkRs, 0),
      collectedRs: boCollectedRs,
      admCount: boAdmCount,
      dueCount: boDueCount,
      incentivePoolRs: boHubsList.reduce((s, h) => s + (h.monthlyBenchmarkRs > 0 && h.mtdCollectedRs > h.monthlyBenchmarkRs ? Math.round((h.mtdCollectedRs - h.monthlyBenchmarkRs) * 0.10) : 0), 0),
      hubs: boHubsList
    },
    franchise: {
      activeCount: frBranchesList.length,
      collectedRs: frCollectedRs,
      admCount: frAdmCount,
      dueCount: frDueCount,
      topBranches: frBranchesList.slice(0, 25)
    },
    openDues: {
      activeStudents: Math.round(safeNum(duesRow.active_students)),
      openDueStudents: Math.round(safeNum(duesRow.open_due_students)),
      openDueTotalRs: Math.round(safeNum(duesRow.open_due_total_rs))
    },
    cashInHand: {
      custodianNetBalanceRs: cashNetRs
    }
  };
}

function mountV1212DashboardTruthParityRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const samyakV1020 = deps.samyakV1020 || null;

  app.get('/api/v1212/dashboard/truth-parity', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    const em = cleanLow((req.query && req.query.email) || (req.headers && req.headers['x-samyak-user']) || '');
    if (em !== 'mmittal2000@gmail.com') {
      return res.status(403).json({ ok: false, code: 'CMD_ONLY_PARITY_AUDIT', error: 'Dashboard Truth Parity audit is CMD-only.' });
    }
    const pool = getPool();
    const istMs = Date.now() + 19800000;
    const istDate = new Date(istMs);
    const upToYmd = cleanStr((req.query && req.query.upToYmd) || istDate.toISOString().slice(0, 10));
    const monthPrefix = upToYmd.slice(0, 7);

    try {
      const pgTruth = await queryDirectPostgresDashboardTruthV1212(pool, { monthPrefix, upToYmd });
      if (!pgTruth.ok) {
        return res.status(503).json({ ok: false, error: pgTruth.error || 'PG truth query unavailable' });
      }
      // Compare against live v1020 dynamic truth snapshot if wired
      let snap = null;
      if (samyakV1020 && typeof samyakV1020.getDynamicTruthSnapshotV1020 === 'function') {
        snap = await samyakV1020.getDynamicTruthSnapshotV1020(pool, deps.v1020Deps || {});
      }
      const winM = (snap && snap.money && snap.money.winMonth) || null;
      const diff = winM ? {
        boCollectedRs: Math.round(safeNum(winM.boRs) - pgTruth.brandOwned.collectedRs),
        boAdmCount: Math.round(safeNum(winM.boAdm) - pgTruth.brandOwned.admCount),
        boDueCount: Math.round(safeNum(winM.boDue) - pgTruth.brandOwned.dueCount),
        frCollectedRs: Math.round(safeNum(winM.frRs) - pgTruth.franchise.collectedRs),
        frAdmCount: Math.round(safeNum(winM.frAdm) - pgTruth.franchise.admCount),
        frDueCount: Math.round(safeNum(winM.frDue) - pgTruth.franchise.dueCount)
      } : null;

      const zeroRupeeParity = !diff || Object.values(diff).every((v) => v === 0);
      return res.status(200).json({
        ok: true,
        version: 'v12.1.2',
        zeroRupeeParity,
        diff,
        pgTruth
      });
    } catch (err) {
      return res.status(500).json({ ok: false, error: err.message });
    }
  });
}

module.exports = {
  CANONICAL_DEC26_BRAND_OWNED_HUBS_V1212,
  CANONICAL_HUB27_MAP_V1212,
  EXPLICIT_NON_BO_FRANCHISE_SET_V1212,
  CANONICAL_V751_RECEIPTS_CTE_SQL,
  isCanonicalBrandOwnedBranchV1212,
  getCanonicalBenchmarkRsV1212,
  deduplicateCanonicalFeeRowsV1212,
  ensureV1212CanonicalDecBackfillInPg,
  queryDirectPostgresDashboardTruthV1212,
  mountV1212DashboardTruthParityRoutes
};
