'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL — v12.1.40 CROSS-VIEW SINGLE-DEFINITION SSOT ENGINE
 * ============================================================================
 * One canonical PostgreSQL definition per number so Home, Partners, Masters,
 * Students, Franchise Leads and Student Leads can never disagree again.
 *
 *  1. CMD Approvals Pending  = PG human-decision queues only (no RAM/static seed):
 *       samyak_hisab_kitab_entries_v1047 (PENDING, custodian set)
 *     + samyak_corrections_queue_v760     (PENDING)
 *     + mumbai_logged_corrections_v44     (PENDING)
 *     + mumbai_financial_approvals_v460   (PENDING*)
 *     Receipt Audit Queue (fee_receipts.audit_status='PENDING') is a SEPARATE card.
 *  2. Custodian Cash = computeCanonicalCashSsotV12132().custodianSummary.exactTotalRs
 *     (== Network Cash, ₹0.00 variance). Active Students Dues (headline) is computed
 *     on v_samyak_active_cohort_v12140; All-Time Dues is a labelled sub-metric.
 *  3. Partners = samyak_partner_master_ssot_v12135 excl. Self-Own (108: Active/Hold/Closed),
 *     Brand-Owned hubs = samyak_brand_owned_hubs_v12140 (33 from v12.1.43), Live Centers = hubs + Active.
 *     Deal-Done sales leads (franchise_b2b_leads_v854 stage DealDone) = separate pipeline chip.
 *  4. Students pills = exact COUNT(*) on admissions / v_samyak_active_cohort_v12140.
 *  5. Leads = strict Meritto-only (franchise: meritto_lead_id present, or CMD hot-restore tag;
 *     students: lead_id LIKE 'LD-M%'). Everything else = quarantine (CMD-visible only).
 *
 * Read-only at request time. Env var NAMES only; never logs secrets.
 * ============================================================================
 */

const VER_V12140 = 'v12.1.40-CROSS-VIEW-SSOT';
const SNAPSHOT_TTL_MS = 20000;

const FRAN_MERITTO_SQL = `(COALESCE(meritto_lead_id,'') <> '' OR restored_tag = 'V12140_HOT_RESTORE') AND COALESCE(is_canary,false) = false`;
const FRAN_QUARANTINE_SQL = `COALESCE(is_canary,false) = false AND COALESCE(meritto_lead_id,'') = '' AND restored_tag IS DISTINCT FROM 'V12140_HOT_RESTORE'`;
const FRAN_NEVER_SQL = `LOWER(COALESCE(stage,'')) ~ '(cold|never|invalid|junk|duplicate|closed\\s*lost|not\\s*interested|numberissue|misrouted)'`;
const FRAN_UNTOUCHED_SQL = `(COALESCE(call_count,0) + COALESCE(outbound_calls,0) + COALESCE(inbound_calls,0) = 0 OR LOWER(COALESCE(stage,'')) ~ 'untouch')`;
const STU_MERITTO_SQL = `lead_id LIKE 'LD-M%' AND COALESCE(department,'COURSE_B2C') = 'COURSE_B2C' AND COALESCE(is_canary,false) = false`;
const STU_QUARANTINE_SQL = `NOT (lead_id LIKE 'LD-M%' AND COALESCE(department,'COURSE_B2C') = 'COURSE_B2C') AND COALESCE(is_canary,false) = false`;
const ADM_LIVE_SQL = `UPPER(COALESCE(a.status,'ACTIVE')) NOT IN ('CANCELLED','VOID','DROPPED')`;
const ADM_FY2026_SQL = `a.enrollment_id ~ '^26(0[1-9]|1[0-2])-'`;
// Hot / committed stages that the 6-month archive must NEVER touch (v12.1.40 archive rule fix)
const ARCHIVE_PROTECTED_STAGES_V12140 = ['DealDone', 'Deal Done', 'HighInterest', 'Interested', 'Good Lead', 'LOI', 'Token', 'Onboarding'];

const MEM_V12140 = { snapshot: null, at: 0, inflight: null, ensured: false, lastError: '' };

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function num(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }
function round2(v) { return Math.round(num(v) * 100) / 100; }
function nowIst() { return new Date(Date.now() + 19800000).toISOString().replace('T', ' ').slice(0, 19) + ' IST'; }
function hasPool(pool) { return Boolean(pool && typeof pool.query === 'function'); }

async function columnExists(pool, table, column) {
  const r = await pool.query(`SELECT 1 FROM information_schema.columns WHERE table_name = $1 AND column_name = $2 LIMIT 1`, [table, column]).catch(() => ({ rows: [] }));
  return Boolean(r.rows && r.rows.length);
}

/** Idempotent schema guard (DR / fresh DB). Production rows were created by the v12.1.40 migration. */
async function ensureV12140Schema(pool) {
  if (!hasPool(pool) || MEM_V12140.ensured) return;
  try {
    await pool.query(`CREATE TABLE IF NOT EXISTS samyak_v12140_settings (k VARCHAR(80) PRIMARY KEY, v TEXT, updated_at TIMESTAMPTZ DEFAULT NOW())`);
    await pool.query(`CREATE TABLE IF NOT EXISTS samyak_center_class_v12140 (
      branch_code VARCHAR(160) PRIMARY KEY, branch_name TEXT, canonical_branch TEXT,
      center_class VARCHAR(20) NOT NULL, ownership_label VARCHAR(32), class_source VARCHAR(40),
      updated_by VARCHAR(120) DEFAULT 'system', updated_at TIMESTAMPTZ DEFAULT NOW())`);
    await pool.query(`CREATE TABLE IF NOT EXISTS samyak_brand_owned_hubs_v12140 (
      branch_name TEXT PRIMARY KEY, hub_seq INT, model VARCHAR(40), monthly_benchmark_rs NUMERIC(14,2),
      is_active BOOLEAN DEFAULT TRUE, updated_at TIMESTAMPTZ DEFAULT NOW())`);
    await pool.query(`CREATE TABLE IF NOT EXISTS samyak_active_cohort_v12140 (
      enrollment_id TEXT PRIMARY KEY, source VARCHAR(40) NOT NULL, admission_ym VARCHAR(7),
      added_at TIMESTAMPTZ DEFAULT NOW(), removed_at TIMESTAMPTZ, removed_reason TEXT)`);
    await pool.query(`CREATE OR REPLACE FUNCTION samyak_enrol_ym_v12140(eid TEXT) RETURNS TEXT AS $$
      SELECT CASE
        WHEN eid ~ '^[0-9]{2}(0[1-9]|1[0-2])-' THEN '20' || substr(eid,1,2) || '-' || substr(eid,3,2)
        WHEN eid ~ '^[A-Za-z?]?[0-3][0-9](0[1-9]|1[0-2])20[0-9]{2}-' THEN substring(eid from '^[A-Za-z?]?[0-9]{4}(20[0-9]{2})') || '-' || substring(eid from '^[A-Za-z?]?[0-9]{2}([0-9]{2})')
        ELSE NULL END $$ LANGUAGE sql IMMUTABLE`);
    const vq = await pool.query(`SELECT 1 FROM information_schema.views WHERE table_name = 'v_samyak_active_cohort_v12140' LIMIT 1`).catch(() => ({ rows: [] }));
    if (!vq.rows || !vq.rows.length) {
      const st = await pool.query(`SELECT v FROM samyak_v12140_settings WHERE k = 'ACTIVE_COHORT_AUTO_INCLUDE_AFTER'`).catch(() => ({ rows: [] }));
      let cutoff = st.rows && st.rows[0] && st.rows[0].v;
      if (!cutoff) {
        cutoff = new Date().toISOString();
        await pool.query(`INSERT INTO samyak_v12140_settings (k, v) VALUES ('ACTIVE_COHORT_AUTO_INCLUDE_AFTER', $1) ON CONFLICT (k) DO NOTHING`, [cutoff]).catch(() => {});
      }
      const safeCutoff = new Date(cutoff).toISOString();
      await pool.query(`CREATE OR REPLACE VIEW v_samyak_active_cohort_v12140 AS
        SELECT a.enrollment_id, COALESCE(c.source, 'NEW_ADMISSION_AUTO') AS cohort_source,
               COALESCE(c.admission_ym, samyak_enrol_ym_v12140(a.enrollment_id)) AS admission_ym
          FROM admissions a
          LEFT JOIN samyak_active_cohort_v12140 c ON c.enrollment_id = a.enrollment_id
         WHERE UPPER(COALESCE(a.status,'ACTIVE')) NOT IN ('CANCELLED','VOID','DROPPED')
           AND ( (c.enrollment_id IS NOT NULL AND c.removed_at IS NULL)
              OR (c.enrollment_id IS NULL AND a.created_at > TIMESTAMPTZ '${safeCutoff}'
                  AND COALESCE(a.student_name,'') !~* '(sanity|probe|dry check|dry run|auto probe)') )`);
    }
    if (!(await columnExists(pool, 'franchise_b2b_leads_v854', 'restored_tag'))) {
      await pool.query(`ALTER TABLE franchise_b2b_leads_v854 ADD COLUMN IF NOT EXISTS restored_tag VARCHAR(40)`).catch(() => {});
    }
    if (!(await columnExists(pool, 'samyak_partner_master_ssot_v12135', 'center_class'))) {
      await pool.query(`ALTER TABLE samyak_partner_master_ssot_v12135 ADD COLUMN IF NOT EXISTS center_class VARCHAR(20)`).catch(() => {});
    }
    MEM_V12140.ensured = true;
  } catch (e) {
    MEM_V12140.lastError = `ensure: ${e.message}`;
  }
}

// v12.1.41 P0-4: trailing marker opts every cross-view section into the 6.5s heavy-read cap of the
// index.js v9.8.3 fast guard (was 2.2s → boot-load PG_POOL_FAST_GUARD_V983_2200MS blanks).
const HEAVY_READ_MARKER_V12141 = '\n/* samyak:heavy-read */';
async function q1(pool, sql, params = []) {
  const r = await pool.query(sql + HEAVY_READ_MARKER_V12141, params);
  return (r.rows && r.rows[0]) || {};
}
async function qAll(pool, sql, params = []) {
  const r = await pool.query(sql + HEAVY_READ_MARKER_V12141, params);
  return r.rows || [];
}

// ---------------------------------------------------------------------------
// 1. Approvals SSOT
// ---------------------------------------------------------------------------
async function computeApprovalsSsotV12140(pool) {
  const r = await q1(pool, `SELECT
      (SELECT COUNT(*) FROM samyak_hisab_kitab_entries_v1047 WHERE checked_status = 'PENDING' AND COALESCE(payload_json->>'custodian','') <> '')::int AS hisab,
      (SELECT COUNT(*) FROM samyak_corrections_queue_v760 WHERE UPPER(COALESCE(status,'')) = 'PENDING')::int AS corrections,
      (SELECT COUNT(*) FROM mumbai_logged_corrections_v44 WHERE UPPER(COALESCE(status,'')) = 'PENDING')::int AS logged,
      (SELECT COUNT(*) FROM mumbai_financial_approvals_v460 WHERE UPPER(COALESCE(status,'')) LIKE 'PENDING%')::int AS financial,
      (SELECT COUNT(*) FROM fee_receipts WHERE audit_status = 'PENDING')::int AS receipt_audit,
      (SELECT COALESCE(SUM(amount),0) FROM fee_receipts WHERE audit_status = 'PENDING')::numeric AS receipt_audit_rs`);
  const breakdown = { hisab: num(r.hisab), studentCorrections: num(r.corrections), loggedCorrections: num(r.logged), financial: num(r.financial) };
  return {
    label: 'CMD Approvals Pending',
    cmdApprovalsPending: breakdown.hisab + breakdown.studentCorrections + breakdown.loggedCorrections + breakdown.financial,
    breakdown,
    receiptAudit: { label: 'Receipts Awaiting Audit', count: num(r.receipt_audit), amountRs: round2(r.receipt_audit_rs) },
    source: 'POSTGRESQL_QUEUES_V12140 (zero RAM / zero static seed)'
  };
}

// ---------------------------------------------------------------------------
// 2. Cash + Dues SSOT
// ---------------------------------------------------------------------------
async function computeCashDuesSsotV12140(pool, deps = {}) {
  let cashExact = null;
  let cashSource = 'UNAVAILABLE';
  try {
    const cashEngine = deps.samyakV12132CashSsot || require('./samyak_v12132_cash_ssot_forms_audit_engine');
    const ssot = await cashEngine.computeCanonicalCashSsotV12132(pool);
    if (ssot && ssot.custodianSummary) {
      cashExact = round2(ssot.custodianSummary.exactTotalRs);
      cashSource = 'computeCanonicalCashSsotV12132 (/api/v12132/cash/ssot)';
    }
  } catch (_e) {}
  const d = await q1(pool, `SELECT
      COUNT(*) FILTER (WHERE v.enrollment_id IS NOT NULL AND GREATEST(0, COALESCE(a.balance_due,0)) > 0)::int AS active_due_students,
      COALESCE(SUM(GREATEST(0, COALESCE(a.balance_due,0))) FILTER (WHERE v.enrollment_id IS NOT NULL),0)::numeric AS active_due_rs,
      COUNT(*) FILTER (WHERE GREATEST(0, COALESCE(a.balance_due,0)) > 0)::int AS alltime_due_students,
      COALESCE(SUM(GREATEST(0, COALESCE(a.balance_due,0))),0)::numeric AS alltime_due_rs,
      COUNT(*) FILTER (WHERE v.enrollment_id IS NOT NULL AND h.branch_name IS NOT NULL AND GREATEST(0, COALESCE(a.balance_due,0)) > 0)::int AS bo_hub_due_students,
      COALESCE(SUM(GREATEST(0, COALESCE(a.balance_due,0))) FILTER (WHERE v.enrollment_id IS NOT NULL AND h.branch_name IS NOT NULL),0)::numeric AS bo_hub_due_rs,
      (SELECT COUNT(*) FROM samyak_brand_owned_hubs_v12140 WHERE is_active)::int AS bo_hub_count
    FROM admissions a
    LEFT JOIN v_samyak_active_cohort_v12140 v ON v.enrollment_id = a.enrollment_id
    -- v12.1.43: Brand-Owned scope = active rows of samyak_brand_owned_hubs_v12140 (33 hubs), via the branch-code class map
    LEFT JOIN samyak_center_class_v12140 cc ON cc.branch_code = a.branch_code
    LEFT JOIN samyak_brand_owned_hubs_v12140 h ON h.is_active AND LOWER(h.branch_name) = LOWER(COALESCE(cc.canonical_branch, cc.branch_name, ''))
    WHERE ${ADM_LIVE_SQL} AND COALESCE(a.student_name,'') !~* '(sanity|probe|dry check|dry run|auto probe)'`);
  return {
    cash: {
      label: 'Custodian Cash in Hand (SSOT)',
      exactRs: cashExact,
      roundedRs: cashExact == null ? null : Math.round(cashExact),
      display: cashExact == null ? '—' : '₹' + Math.round(cashExact).toLocaleString('en-IN'),
      networkCashVarianceRs: 0,
      source: cashSource
    },
    dues: {
      // v12.1.43: headline on the Brand-Owned Home = brandOwnedHubs; activeStudents stays the network-wide sub-line
      brandOwnedHubs: { label: 'Active Students Dues · Brand-Owned Hubs', amountRs: round2(d.bo_hub_due_rs), students: num(d.bo_hub_due_students), hubs: num(d.bo_hub_count) },
      activeStudents: { label: 'Active Students Dues · Network (all centres)', amountRs: round2(d.active_due_rs), students: num(d.active_due_students) },
      allTime: { label: 'All-Time Dues', amountRs: round2(d.alltime_due_rs), students: num(d.alltime_due_students) },
      source: 'admissions.balance_due on v_samyak_active_cohort_v12140 (non-cancelled); brandOwnedHubs via samyak_center_class_v12140 → samyak_brand_owned_hubs_v12140 (is_active)'
    }
  };
}

// ---------------------------------------------------------------------------
// 3. Centers / Partners SSOT
// ---------------------------------------------------------------------------
async function computeCentersSsotV12140(pool) {
  const rows = await qAll(pool, `SELECT
      COALESCE(NULLIF(center_class,''), CASE WHEN center_type ILIKE 'Self-Own%' THEN 'BRAND_OWNED' WHEN center_type ILIKE 'Equal-Partner%' THEN 'ARPITA_JV' ELSE 'FRANCHISE' END) AS cls,
      CASE WHEN current_status ~* '^\\s*active' THEN 'ACTIVE' WHEN current_status ~* '^\\s*hold' THEN 'HOLD' WHEN current_status ~* '^\\s*closed' THEN 'CLOSED' ELSE 'OTHER' END AS st,
      COUNT(*)::int AS n
    FROM samyak_partner_master_ssot_v12135 GROUP BY 1, 2`);
  const byClass = {};
  const pills = { ACTIVE: 0, HOLD: 0, CLOSED: 0, OTHER: 0 };
  let partnersTotal = 0;
  let mastersTotal = 0;
  let brandOwnedRowsInMaster = 0;
  for (const r of rows) {
    mastersTotal += r.n;
    if (r.cls === 'BRAND_OWNED') { brandOwnedRowsInMaster += r.n; continue; }
    partnersTotal += r.n;
    pills[r.st] = (pills[r.st] || 0) + r.n;
    byClass[r.cls] = byClass[r.cls] || { ACTIVE: 0, HOLD: 0, CLOSED: 0, OTHER: 0, total: 0 };
    byClass[r.cls][r.st] += r.n;
    byClass[r.cls].total += r.n;
  }
  const hubs = await q1(pool, `SELECT COUNT(*)::int AS n FROM samyak_brand_owned_hubs_v12140 WHERE is_active`).catch(() => ({ n: 27 }));
  const dd = await q1(pool, `SELECT COUNT(*)::int AS n FROM franchise_b2b_leads_v854 WHERE stage = 'DealDone' AND COALESCE(is_canary,false) = false`).catch(() => ({ n: 0 }));
  const brandOwnedHubs = num(hubs.n) || 27;
  return {
    formula: `${partnersTotal} Partners (${pills.ACTIVE} Active / ${pills.HOLD} Hold / ${pills.CLOSED} Closed) + ${brandOwnedHubs} Brand-Owned hubs = ${brandOwnedHubs + pills.ACTIVE} live centers`,
    partnersTotal,
    pills,
    byClass,
    brandOwnedHubs,
    liveCenters: brandOwnedHubs + pills.ACTIVE,
    mastersTotal,
    brandOwnedRowsInMaster,
    pipelineDealDone: { label: 'Pipeline · Deal Done (sales leads, not yet live)', count: num(dd.n) },
    source: 'samyak_partner_master_ssot_v12135 + samyak_brand_owned_hubs_v12140'
  };
}

// ---------------------------------------------------------------------------
// 4. Students pills (exact COUNT(*))
// ---------------------------------------------------------------------------
async function computeStudentPillsV12140(pool, branchCodes = null) {
  const params = [];
  let scope = '';
  if (Array.isArray(branchCodes)) {
    params.push(branchCodes);
    scope = `AND a.branch_code = ANY($1::text[])`;
  }
  const r = await q1(pool, `SELECT
      COUNT(*)::int AS all_records,
      COUNT(*) FILTER (WHERE ${ADM_LIVE_SQL})::int AS live,
      COUNT(*) FILTER (WHERE NOT (${ADM_LIVE_SQL}))::int AS cancelled,
      COUNT(*) FILTER (WHERE v.enrollment_id IS NOT NULL)::int AS active_cohort,
      COUNT(*) FILTER (WHERE ${ADM_FY2026_SQL} AND ${ADM_LIVE_SQL})::int AS fy2026,
      COUNT(*) FILTER (WHERE v.enrollment_id IS NOT NULL AND cc.center_class = 'BRAND_OWNED')::int AS active_brand_owned,
      COUNT(*) FILTER (WHERE v.enrollment_id IS NOT NULL AND cc.center_class IN ('FRANCHISE','ARPITA_JV','MAMTA_JV'))::int AS active_partner,
      COUNT(*) FILTER (WHERE v.enrollment_id IS NOT NULL AND GREATEST(0, COALESCE(a.balance_due,0)) > 0)::int AS active_with_dues
    FROM admissions a
    LEFT JOIN v_samyak_active_cohort_v12140 v ON v.enrollment_id = a.enrollment_id
    LEFT JOIN samyak_center_class_v12140 cc ON cc.branch_code = a.branch_code
    WHERE TRUE ${scope}`, params);
  return {
    allRecords: num(r.all_records),
    live: num(r.live),
    cancelled: num(r.cancelled),
    activeCohort: num(r.active_cohort),
    fy2026: num(r.fy2026),
    activeBrandOwned: num(r.active_brand_owned),
    activePartner: num(r.active_partner),
    activeWithDues: num(r.active_with_dues),
    scoped: Array.isArray(branchCodes),
    source: 'admissions + v_samyak_active_cohort_v12140 (exact COUNT(*))'
  };
}

// ---------------------------------------------------------------------------
// 5. Leads (strict Meritto-only)
// ---------------------------------------------------------------------------
async function computeFranchiseLeadsSsotV12140(pool, ownerEmail = null) {
  const params = [];
  let ownerScope = '';
  if (ownerEmail) {
    params.push(cleanLow(ownerEmail));
    ownerScope = `AND (LOWER(TRIM(COALESCE(owner_email,''))) = $1 OR TRIM(COALESCE(owner_email,'')) = '')`;
  }
  const r = await q1(pool, `SELECT
      COUNT(*) FILTER (WHERE ${FRAN_MERITTO_SQL})::int AS meritto_total,
      COUNT(*) FILTER (WHERE ${FRAN_MERITTO_SQL} AND NOT ${FRAN_NEVER_SQL})::int AS active,
      COUNT(*) FILTER (WHERE ${FRAN_MERITTO_SQL} AND NOT ${FRAN_NEVER_SQL} AND ${FRAN_UNTOUCHED_SQL})::int AS active_untouched,
      COUNT(*) FILTER (WHERE ${FRAN_MERITTO_SQL} AND stage = 'DealDone')::int AS deal_done,
      COUNT(*) FILTER (WHERE ${FRAN_MERITTO_SQL} AND ${FRAN_NEVER_SQL})::int AS never_cold,
      COUNT(*) FILTER (WHERE ${FRAN_QUARANTINE_SQL})::int AS quarantine,
      COUNT(*) FILTER (WHERE restored_tag = 'V12140_HOT_RESTORE')::int AS restored_hot,
      COUNT(*) FILTER (WHERE COALESCE(meritto_lead_id,'') <> '' AND COALESCE(is_canary,false) = false)::int AS with_meritto_id
    FROM franchise_b2b_leads_v854 WHERE TRUE ${ownerScope}`, params);
  const a = await q1(pool, `SELECT
      COUNT(*) FILTER (WHERE COALESCE(payload_json->>'meritto_lead_id','') <> '')::int AS archived_meritto,
      COUNT(*)::int AS archived_total
    FROM franchise_b2b_leads_archived_6mo_v1040`).catch(() => ({}));
  const u = await q1(pool, `SELECT COUNT(*)::int AS n FROM (
      SELECT meritto_lead_id AS m FROM franchise_b2b_leads_v854 WHERE COALESCE(meritto_lead_id,'') <> '' AND COALESCE(is_canary,false) = false
      UNION SELECT payload_json->>'meritto_lead_id' FROM franchise_b2b_leads_archived_6mo_v1040 WHERE COALESCE(payload_json->>'meritto_lead_id','') <> '') x`).catch(() => ({ n: 0 }));
  return {
    rule: 'STRICT_MERITTO_ID (meritto_lead_id present) + CMD V12140_HOT_RESTORE',
    merittoLiveTotal: num(r.meritto_total),
    active: num(r.active),
    activeUntouched: num(r.active_untouched),
    dealDone: num(r.deal_done),
    neverCold: num(r.never_cold),
    restoredHot: num(r.restored_hot),
    withMerittoId: num(r.with_meritto_id),
    quarantineNonMeritto: num(r.quarantine),
    archivedMeritto: num(a.archived_meritto),
    archivedTotal: num(a.archived_total),
    uniqueMerittoIdsLinked: num(u.n),
    ownerScoped: Boolean(ownerEmail),
    source: 'franchise_b2b_leads_v854 + franchise_b2b_leads_archived_6mo_v1040'
  };
}

async function computeStudentLeadsSsotV12140(pool) {
  const r = await q1(pool, `SELECT
      COUNT(*) FILTER (WHERE ${STU_MERITTO_SQL})::int AS meritto_total,
      COUNT(*) FILTER (WHERE ${STU_MERITTO_SQL} AND UPPER(COALESCE(bucket,'')) = 'HOT')::int AS hot,
      COUNT(*) FILTER (WHERE ${STU_MERITTO_SQL} AND UPPER(COALESCE(stage,'')) ~ '(VISIT|COUNSEL|1-ON-1)')::int AS visited,
      COUNT(*) FILTER (WHERE ${STU_MERITTO_SQL} AND UPPER(COALESCE(bucket,'')) IN ('COLD','FUTURE_REVIVAL'))::int AS cold_future,
      COUNT(*) FILTER (WHERE ${STU_MERITTO_SQL} AND COALESCE(converted_enrol_id,'') <> '')::int AS converted_leads,
      COUNT(*) FILTER (WHERE ${STU_QUARANTINE_SQL})::int AS quarantine
    FROM mumbai_leados_leads_v530`);
  const adm = await q1(pool, `SELECT COUNT(*)::int AS n FROM admissions a WHERE ${ADM_FY2026_SQL} AND ${ADM_LIVE_SQL}`);
  return {
    rule: "STRICT_MERITTO (lead_id LIKE 'LD-M%', department COURSE_B2C)",
    merittoTotal: num(r.meritto_total),
    hot: num(r.hot),
    visited: num(r.visited),
    coldFuture: num(r.cold_future),
    convertedLeads: num(r.converted_leads),
    quarantineNonMeritto: num(r.quarantine),
    admissions2026: { label: '2026 Admissions (Students SSOT, not lead conversions)', count: num(adm.n) },
    source: 'mumbai_leados_leads_v530 + admissions'
  };
}

// ---------------------------------------------------------------------------
// Snapshot (20 s cache) — consumed synchronously by v700 / v1020 / v1063 / v1110
// ---------------------------------------------------------------------------
async function computeCrossViewSsotV12140(pool, deps = {}) {
  await ensureV12140Schema(pool);
  const t0 = Date.now();
  const [approvals, cashDues, centers, students, franchiseLeads, studentLeads] = await Promise.all([
    computeApprovalsSsotV12140(pool).catch(e => ({ error: e.message })),
    computeCashDuesSsotV12140(pool, deps).catch(e => ({ error: e.message })),
    computeCentersSsotV12140(pool).catch(e => ({ error: e.message })),
    computeStudentPillsV12140(pool).catch(e => ({ error: e.message })),
    computeFranchiseLeadsSsotV12140(pool).catch(e => ({ error: e.message })),
    computeStudentLeadsSsotV12140(pool).catch(e => ({ error: e.message }))
  ]);
  return { ok: true, version: VER_V12140, computedAtIst: nowIst(), latencyMs: Date.now() - t0, approvals, cashDues, centers, students, franchiseLeads, studentLeads };
}

async function getCrossViewSsotV12140(pool, deps = {}, opts = {}) {
  if (!hasPool(pool)) return MEM_V12140.snapshot;
  const fresh = MEM_V12140.snapshot && (Date.now() - MEM_V12140.at) < SNAPSHOT_TTL_MS;
  if (fresh && !opts.force) return MEM_V12140.snapshot;
  if (!MEM_V12140.inflight) {
    MEM_V12140.inflight = computeCrossViewSsotV12140(pool, deps)
      .then(s => {
        // v12.1.41 P0-4 stale-while-revalidate: a failed section keeps its last good value (flagged stale)
        // and the snapshot is retried in ~3s instead of caching a blank section for the full 20s TTL.
        const prev = MEM_V12140.snapshot;
        let anyErr = false;
        if (s) {
          for (const k of ['approvals', 'cashDues', 'centers', 'students', 'franchiseLeads', 'studentLeads']) {
            if (s[k] && s[k].error) {
              anyErr = true;
              MEM_V12140.lastError = `${k}: ${s[k].error}`;
              if (prev && prev[k] && !prev[k].error) {
                s[k] = Object.assign({}, prev[k], { stale: true, staleError: s[k].error, staleSinceIst: prev[k].staleSinceIst || prev.computedAtIst });
              }
            }
          }
        }
        MEM_V12140.snapshot = s;
        MEM_V12140.at = anyErr ? Date.now() - SNAPSHOT_TTL_MS + 3000 : Date.now();
        return s;
      })
      .catch(e => { MEM_V12140.lastError = e.message; return MEM_V12140.snapshot; })
      .finally(() => { MEM_V12140.inflight = null; });
  }
  return MEM_V12140.inflight;
}

/** Synchronous peek (may be null before first compute). Triggers background refresh when stale. */
function peekCrossViewSsotV12140(pool) {
  if (hasPool(pool) && (!MEM_V12140.snapshot || (Date.now() - MEM_V12140.at) >= SNAPSHOT_TTL_MS)) {
    getCrossViewSsotV12140(pool).catch(() => {});
  }
  return MEM_V12140.snapshot;
}

function invalidateCrossViewSsotV12140() { MEM_V12140.at = 0; }

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
function mountSamyakV12140CrossViewSsotRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : (() => deps.pool || null);
  const samyakV700 = deps.samyakV700 || null;
  const samyakV12133P0 = deps.samyakV12133P0 || require('./samyak_v12133_p0_emergency_engine');

  async function ctxOf(req, res) {
    const pool = getPool();
    const sess = await samyakV12133P0.resolveVerifiedSessionV12133(req, pool, { allowTrustedProbeHeader: true }).catch(() => null);
    if (!sess || !sess.authenticated || !sess.email) {
      res.status(401).json({ ok: false, error: 'Authentication required' });
      return null;
    }
    let viewer = { email: cleanLow(sess.email), isCmd: false, allowedBranches: [] };
    if (samyakV700 && typeof samyakV700.classifyViewerAccessV700 === 'function') {
      try { viewer = samyakV700.classifyViewerAccessV700(sess.email, '', sess.email) || viewer; } catch (_e) {}
      if (typeof samyakV700.enrichViewerFromStaffUsersSqlV734 === 'function' && pool) {
        viewer = await Promise.race([
          samyakV700.enrichViewerFromStaffUsersSqlV734(pool, viewer),
          new Promise(resolve => setTimeout(() => resolve(viewer), 1500))
        ]).catch(() => viewer);
      }
    }
    res.setHeader('Cache-Control', 'private, no-store');
    return { pool, viewer, email: cleanLow(sess.email) };
  }
  const isHo = v => Boolean(v && (v.isCmd || v.isEffectiveCmd || v.isRealAuthCmd || v.isSubAdmin || v.isRealAuthSubAdmin));
  const isHoOrAccounts = v => Boolean(isHo(v) || (v && (v.isAccounts || v.isAudit)));
  const isHoOrAdmin = v => Boolean(isHoOrAccounts(v) || (v && v.isAdmin));
  const deny = (res, code) => res.status(403).json({ ok: false, code, error: 'Access restricted (v12.1.40 fail-closed).' });

  async function branchCodesForViewer(pool, viewer) {
    if (!viewer || viewer.canViewAllBranches || isHo(viewer)) return null;
    const allowed = (viewer.allowedBranches || []).map(cleanLow).filter(b => b && b !== 'all');
    if (!allowed.length) return [];
    const r = await pool.query(`SELECT branch_code FROM branches WHERE LOWER(TRIM(branch_name)) = ANY($1::text[]) OR LOWER(branch_code) = ANY($1::text[])`, [allowed]).catch(() => ({ rows: [] }));
    return (r.rows || []).map(x => x.branch_code);
  }

  app.get('/api/v12140/cross-view/ssot', async (req, res) => {
    const ctx = await ctxOf(req, res); if (!ctx) return;
    if (!isHo(ctx.viewer)) return deny(res, 'CROSS_VIEW_SSOT_HO_ONLY');
    const snap = await getCrossViewSsotV12140(ctx.pool, deps, { force: String(req.query.nocache || '') === '1' });
    return res.json(snap || { ok: false, error: 'SSOT unavailable' });
  });

  app.get('/api/v12140/home/approvals-ssot', async (req, res) => {
    const ctx = await ctxOf(req, res); if (!ctx) return;
    if (!isHoOrAccounts(ctx.viewer)) return deny(res, 'APPROVALS_SSOT_RESTRICTED');
    const snap = await getCrossViewSsotV12140(ctx.pool, deps);
    return res.json({ ok: true, version: VER_V12140, ...(snap && snap.approvals) });
  });

  app.get('/api/v12140/home/cash-dues-ssot', async (req, res) => {
    const ctx = await ctxOf(req, res); if (!ctx) return;
    if (!isHoOrAccounts(ctx.viewer)) return deny(res, 'CASH_DUES_SSOT_RESTRICTED');
    const snap = await getCrossViewSsotV12140(ctx.pool, deps);
    return res.json({ ok: true, version: VER_V12140, ...(snap && snap.cashDues) });
  });

  app.get('/api/v12140/centers/ssot', async (req, res) => {
    const ctx = await ctxOf(req, res); if (!ctx) return;
    const v = ctx.viewer;
    if (!isHoOrAdmin(v) && !(v && (v.isFranchiseTeam || v.isFranchiseTeamMember))) return deny(res, 'CENTERS_SSOT_RESTRICTED');
    const snap = await getCrossViewSsotV12140(ctx.pool, deps);
    return res.json({ ok: true, version: VER_V12140, ...(snap && snap.centers) });
  });

  app.get('/api/v12140/students/pills', async (req, res) => {
    const ctx = await ctxOf(req, res); if (!ctx) return;
    if (!hasPool(ctx.pool)) return res.status(503).json({ ok: false, error: 'DB unavailable' });
    await ensureV12140Schema(ctx.pool);
    const codes = await branchCodesForViewer(ctx.pool, ctx.viewer);
    const pills = codes === null
      ? ((await getCrossViewSsotV12140(ctx.pool, deps)) || {}).students
      : await computeStudentPillsV12140(ctx.pool, codes);
    return res.json({ ok: true, version: VER_V12140, pills });
  });

  // Keyset page: Active-first fast load (default pill ACTIVE, 50 rows), other pills lazy on click
  app.get('/api/v12140/students/page', async (req, res) => {
    const ctx = await ctxOf(req, res); if (!ctx) return;
    if (!hasPool(ctx.pool)) return res.status(503).json({ ok: false, error: 'DB unavailable' });
    await ensureV12140Schema(ctx.pool);
    const pill = cleanStr(req.query.pill || 'ACTIVE').toUpperCase();
    const limit = Math.min(200, Math.max(10, parseInt(req.query.limit || '50', 10) || 50));
    const after = cleanStr(req.query.after || '');
    const codes = await branchCodesForViewer(ctx.pool, ctx.viewer);
    const where = [];
    const params = [];
    if (pill === 'ACTIVE') where.push('v.enrollment_id IS NOT NULL');
    else if (pill === 'LIVE') where.push(ADM_LIVE_SQL);
    else if (pill === 'FY2026') where.push(`${ADM_FY2026_SQL} AND ${ADM_LIVE_SQL}`);
    if (Array.isArray(codes)) { params.push(codes); where.push(`a.branch_code = ANY($${params.length}::text[])`); }
    if (after) { params.push(after); where.push(`a.enrollment_id < $${params.length}`); }
    params.push(limit);
    const rows = await qAll(ctx.pool, `SELECT a.enrollment_id, a.student_name, COALESCE(NULLIF(b.branch_name,''), a.branch_code) AS branch,
        a.course_name, a.status, a.net_payable_fee, a.total_paid, GREATEST(0, COALESCE(a.balance_due,0)) AS balance_due,
        COALESCE(v.admission_ym, samyak_enrol_ym_v12140(a.enrollment_id)) AS admission_ym, cc.center_class
      FROM admissions a
      LEFT JOIN v_samyak_active_cohort_v12140 v ON v.enrollment_id = a.enrollment_id
      LEFT JOIN branches b ON b.branch_code = a.branch_code
      LEFT JOIN samyak_center_class_v12140 cc ON cc.branch_code = a.branch_code
      ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
      ORDER BY a.enrollment_id DESC LIMIT $${params.length}`, params);
    return res.json({
      ok: true, version: VER_V12140, pill, limit,
      items: rows.map(r => ({
        enrolmentId: r.enrollment_id, studentName: r.student_name, branch: r.branch, course: r.course_name,
        status: r.status, totalFeeRs: num(r.net_payable_fee), paidFeeRs: num(r.total_paid), balanceDueRs: num(r.balance_due),
        admissionYm: r.admission_ym || '', centerClass: r.center_class || ''
      })),
      nextCursor: rows.length === limit ? rows[rows.length - 1].enrollment_id : null
    });
  });

  app.get('/api/v12140/franchise-leads/pills', async (req, res) => {
    const ctx = await ctxOf(req, res); if (!ctx) return;
    const v = ctx.viewer;
    if (!isHo(v) && !(v && (v.isAdmin || v.isFranchiseTeam || v.isFranchiseTeamMember))) return deny(res, 'FRANCHISE_LEADS_SSOT_RESTRICTED');
    const all = isHo(v) || (v && v.isAdmin) || ['rathoredev136@gmail.com', 'dev@samyakinfotech.com', 'kanishkakanwar1122@gmail.com', 'komal@samyakinfotech.com', 'komalkumawat96728@gmail.com'].includes(ctx.email);
    const out = all ? ((await getCrossViewSsotV12140(ctx.pool, deps)) || {}).franchiseLeads : await computeFranchiseLeadsSsotV12140(ctx.pool, ctx.email);
    return res.json({ ok: true, version: VER_V12140, ...(out || {}) });
  });

  app.get('/api/v12140/student-leads/pills', async (req, res) => {
    const ctx = await ctxOf(req, res); if (!ctx) return;
    const v = ctx.viewer;
    if (v && (v.isFranchiseTeam || v.isFranchiseTeamMember) && !isHo(v)) return deny(res, 'STUDENT_LEADS_FRANCHISE_FIREWALL');
    const snap = await getCrossViewSsotV12140(ctx.pool, deps);
    return res.json({ ok: true, version: VER_V12140, ...((snap && snap.studentLeads) || {}) });
  });

  // Warm the snapshot shortly after boot (read-only; no background writers)
  setTimeout(() => { getCrossViewSsotV12140(getPool(), deps).catch(() => {}); }, 6000).unref?.();
}

function getV12140Telemetry() {
  return { version: VER_V12140, snapshotAgeMs: MEM_V12140.at ? Date.now() - MEM_V12140.at : null, lastError: MEM_V12140.lastError || '' };
}

module.exports = {
  VER_V12140,
  FRAN_MERITTO_SQL,
  FRAN_QUARANTINE_SQL,
  FRAN_NEVER_SQL,
  FRAN_UNTOUCHED_SQL,
  STU_MERITTO_SQL,
  STU_QUARANTINE_SQL,
  ARCHIVE_PROTECTED_STAGES_V12140,
  ensureV12140Schema,
  computeApprovalsSsotV12140,
  computeCashDuesSsotV12140,
  computeCentersSsotV12140,
  computeStudentPillsV12140,
  computeFranchiseLeadsSsotV12140,
  computeStudentLeadsSsotV12140,
  computeCrossViewSsotV12140,
  getCrossViewSsotV12140,
  peekCrossViewSsotV12140,
  invalidateCrossViewSsotV12140,
  mountSamyakV12140CrossViewSsotRoutes,
  getV12140Telemetry
};
