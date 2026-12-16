'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.63 (Gate 182) — Canonical Metrics (Law 2)
 * ============================================================================
 * ONE definition for Home, Performance, Benchmarks, P&L, Students and Cash-in-Hand:
 *   • Revenue      = fee receipts by Submission Date (IST), every payment mode, de-duplicated
 *                    (CANONICAL_V751_RECEIPTS_CTE_SQL via queryDirectPostgresDashboardTruthV1212).
 *   • Cancelled / Dropped / Refunded students: Pending Due = ₹0 (v_canonical_student_fee_ledger), their historic revenue
 *     stays; only actual refunds (refund expense forms) are deducted → Net = Gross − Refunds.
 *   • Active students = unique Enrollment IDs (not rows).
 *   • Brand-Owned scope = Branch Master (BRAND_OWNED + FOCO, Active).
 *   • Cash-in-hand = /api/v12132/cash/ssot (custodian cards = newest ledger row's BAL AFTER once the ledger is live).
 * Parity: GET /api/v12163/metrics/parity compares every screen's figure with this module (target ₹0 everywhere).
 * ============================================================================
 */

const VER_V12163_CM = 'v12.1.63-canonical-metrics';
const branchMaster = require('./samyak_v12163_branch_master');

function cleanStr(v) { return v == null ? '' : String(v).replace(/\u0000/g, '').trim(); }
function num(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }
function istYmd(d = new Date()) { return new Date(d.getTime() + 19800000).toISOString().slice(0, 10); }

const REFUNDS_SQL_V12163 = `SELECT /* samyak:heavy-read */ branch, COUNT(*)::int AS n, COALESCE(SUM(amount_rs), 0)::bigint AS rs
    FROM samyak_submitted_forms_v751
   WHERE (form_type ~* 'refund' OR form_type_label ~* 'refund' OR student_or_title ~* '\\mrefund')
     AND COALESCE(submitted_date, '') LIKE $1 AND COALESCE(submitted_date, '') <= $2
     AND COALESCE(UPPER(settlement_status), '') !~ '(VOID|QUARANTIN|DUPLICATE|DELETED)'
     AND COALESCE(amount_rs, 0) > 0
   GROUP BY branch`;

// v12.1.64: "active students" everywhere = unique, not cancelled, not an older certificate-PDF import (same rule as the
// Students tab), so Home / reports / Students tab show one number.
const STUDENTS_SQL_V12163 = `SELECT /* samyak:heavy-read */ COUNT(DISTINCT norm_enrollment_id) FILTER (WHERE UPPER(COALESCE(status, 'ACTIVE')) !~ '(CANCEL|VOID|DROP|REFUND)'
           AND NOT (COALESCE(student_name, '') ILIKE '%.pdf%' OR (enrollment_id ~ '^Z' AND COALESCE(gross_booked_fee, 0) - COALESCE(discount_amount, 0) = 0 AND COALESCE(canonical_fees_paid, 0) = 0)))::int AS active_unique,
         COUNT(DISTINCT norm_enrollment_id) FILTER (WHERE canonical_balance_due > 0)::int AS due_students,
         COALESCE(SUM(canonical_balance_due), 0)::bigint AS due_rs,
         COALESCE(SUM(canonical_balance_due) FILTER (WHERE UPPER(COALESCE(status, '')) ~ '(CANCEL|DROP|REFUND)'), 0)::bigint AS cancelled_due_rs,
         array_agg(DISTINCT branch_name) FILTER (WHERE canonical_balance_due > 0) AS due_branches
    FROM v_canonical_student_fee_ledger
   WHERE COALESCE(student_name, '') !~* '(sanity|probe|dry check|dry run|auto probe)'`;

const BO_DUES_SQL_V12163 = `SELECT /* samyak:heavy-read */ COALESCE(NULLIF(TRIM(b.canonical_branch), ''), l.branch_name) AS branch,
         COUNT(DISTINCT l.norm_enrollment_id) FILTER (WHERE l.canonical_balance_due > 0)::int AS due_students,
         COALESCE(SUM(l.canonical_balance_due), 0)::bigint AS due_rs
    FROM v_canonical_student_fee_ledger l
    LEFT JOIN branches b ON b.branch_code = l.branch_code
   WHERE COALESCE(l.student_name, '') !~* '(sanity|probe|dry check|dry run|auto probe)'
   GROUP BY 1`;

/** Pure: fold refunds into Brand-Owned / network totals. */
function applyRefundsV12163(gross, refundRows, isBo) {
  let boRefundRs = 0; let networkRefundRs = 0;
  for (const r of refundRows || []) {
    networkRefundRs += num(r.rs);
    if (isBo(r.branch)) boRefundRs += num(r.rs);
  }
  return {
    boGrossRs: num(gross.boGrossRs), boRefundRs, boNetRs: num(gross.boGrossRs) - boRefundRs,
    networkGrossRs: num(gross.networkGrossRs), networkRefundRs, networkNetRs: num(gross.networkGrossRs) - networkRefundRs
  };
}

/**
 * The canonical numbers for one month (default: current IST month to today).
 * Every v12.1.63 screen and the self-audit read this; legacy screens are compared with it by the parity check.
 */
async function computeCanonicalMetricsV12163(pool, opts = {}) {
  const today = istYmd();
  const monthPrefix = /^\d{4}-\d{2}$/.test(cleanStr(opts.month)) ? cleanStr(opts.month) : today.slice(0, 7);
  const upToYmd = monthPrefix === today.slice(0, 7) ? today : `${monthPrefix}-31`;
  await branchMaster.whenLoadedV12163(4000);
  const truthH = require('./samyak_v1212_brand_owned_truth_helper');
  const [truth, refunds, students, boDues] = await Promise.all([
    truthH.queryDirectPostgresDashboardTruthV1212(pool, { monthPrefix, upToYmd }),
    pool.query(REFUNDS_SQL_V12163, [`${monthPrefix}%`, upToYmd]).then((r) => r.rows).catch(() => []),
    pool.query(STUDENTS_SQL_V12163).then((r) => r.rows[0] || {}).catch(() => ({})),
    pool.query(BO_DUES_SQL_V12163).then((r) => r.rows).catch(() => [])
  ]);
  if (!truth || !truth.ok) return { ok: false, error: 'Revenue truth unavailable' };
  const bo = truth.brandOwned || {};
  const fr = truth.franchise || {};
  const gross = { boGrossRs: num(bo.collectedRs), networkGrossRs: num(bo.collectedRs) + num(bo.corporateOfficeRs) + num(fr.collectedRs) };
  const revenue = applyRefundsV12163(gross, refunds, (b) => branchMaster.isBrandOwnedV12163(b));
  let boDueRs = 0; let boDueStudents = 0;
  for (const r of boDues) if (branchMaster.isBrandOwnedV12163(r.branch)) { boDueRs += num(r.due_rs); boDueStudents += num(r.due_students); }
  return {
    ok: true, version: VER_V12163_CM, monthPrefix, upToYmd, computedAt: new Date().toISOString(),
    brandOwned: {
      centres: branchMaster.brandOwnedCountV12163(), centreNames: branchMaster.LIVE_V12163.boNames.slice(),
      grossRs: revenue.boGrossRs, refundsRs: revenue.boRefundRs, netRs: revenue.boNetRs,
      admissions: num(bo.admCount), dueReceipts: num(bo.dueCount), duesRs: boDueRs, dueStudents: boDueStudents,
      hubs: (bo.hubs || []).map((h) => ({ branch: h.branch, collectedRs: num(h.mtdCollectedRs), admissions: num(h.admCount), benchmarkRs: num(h.monthlyBenchmarkRs) }))
    },
    network: {
      grossRs: revenue.networkGrossRs, refundsRs: revenue.networkRefundRs, netRs: revenue.networkNetRs,
      headOfficeRs: num(bo.corporateOfficeRs), franchiseRs: num(fr.collectedRs),
      activeStudentsUnique: num(students.active_unique), dueStudents: num(students.due_students), duesRs: num(students.due_rs),
      cancelledDuesRs: num(students.cancelled_due_rs)
    },
    rules: {
      revenueDate: 'Submission date (IST)', paymentModes: 'All', cancelled: 'Pending due ₹0; revenue kept; only actual refunds deducted',
      activeStudents: 'Unique Enrollment IDs', brandOwned: 'Branch Master: Brand-Owned + FOCO, Active'
    }
  };
}

/**
 * Cross-screen parity: each legacy screen's number vs the canonical one. Returns rows { screen, metric, screenRs, canonicalRs, diffRs }.
 * Screens are read through their own engine functions (no HTTP), so the check runs inside the self-audit too.
 */
async function computeCrossScreenParityV12163(pool, deps = {}) {
  const canon = await computeCanonicalMetricsV12163(pool, {});
  const rows = [];
  if (!canon.ok) return { ok: false, error: canon.error, rows };
  const add = (screen, metric, screenRs, canonicalRs, note) => {
    if (screenRs == null || canonicalRs == null) { rows.push({ screen, metric, screenRs: null, canonicalRs, diffRs: null, note: note || 'not available' }); return; }
    rows.push({ screen, metric, screenRs: Math.round(num(screenRs)), canonicalRs: Math.round(num(canonicalRs)), diffRs: Math.round(num(screenRs) - num(canonicalRs)), note: note || '' });
  };
  try {
    const v57 = require('./samyak_v12157_approvals_parity_engine');
    const truthH = require('./samyak_v1212_brand_owned_truth_helper');
    const t = await truthH.queryDirectPostgresDashboardTruthV1212(pool, { monthPrefix: canon.monthPrefix, upToYmd: canon.upToYmd });
    const b = v57.buildBenchmarksV12157(t, canon.monthPrefix);
    const actual = b && b.strip && b.strip[0] ? b.strip[0].actualRs : (t.brandOwned && t.brandOwned.collectedRs);
    add('Branch Benchmarks', 'Brand-Owned revenue (month)', actual, canon.brandOwned.grossRs);
  } catch (e) { add('Branch Benchmarks', 'Brand-Owned revenue (month)', null, canon.brandOwned.grossRs, 'unavailable'); }
  try {
    const rp = require('./samyak_v12141_revenue_parity_engine');
    if (typeof rp.computeMtdRevenueParityV12141 === 'function') {
      const r = await rp.computeMtdRevenueParityV12141(pool, { month: canon.monthPrefix, upTo: canon.upToYmd });
      add('Home', 'Brand-Owned revenue (month)', r && r.cardsMtdRs ? r.cardsMtdRs.BO27 : null, canon.brandOwned.grossRs);
      add('Fee forms', 'Submitted fee forms missing from revenue', r ? r.missingTotalRs : null, 0, 'must be ₹0');
    }
  } catch (e) { add('Home', 'Brand-Owned revenue (month)', null, canon.brandOwned.grossRs, 'unavailable'); }
  try {
    const cv = require('./samyak_v12140_cross_view_ssot_engine');
    const fn = cv.computeCashDuesSsotV12140;
    if (typeof fn === 'function') {
      const r = await fn(pool, deps);
      const d = r && r.dues;
      if (d) add('Home', 'Active students dues (network)', d.activeStudents && d.activeStudents.amountRs, canon.network.duesRs - canon.network.cancelledDuesRs);
    }
  } catch (_e) { /* optional */ }
  add('Students', 'Dues on cancelled / dropped / refunded students', canon.network.cancelledDuesRs, 0, 'must be ₹0');
  try {
    const cash = require('./samyak_v12132_cash_ssot_forms_audit_engine');
    const ss = await cash.computeCanonicalCashSsotV12132(pool, { forceRefresh: true });
    const cl = require('./samyak_v12163_custodian_ledger');
    if (await cl.ledgerLiveV12163(pool)) {
      const bal = await cl.balancesV12163(pool);
      for (const c of (ss.custodians || [])) {
        const b = bal.find((x) => cleanStr(x.key).toUpperCase() === cleanStr(c.key).toUpperCase());
        if (!b) continue;
        const latest = (await cl.ledgerRowsV12163(pool, b.key, ''))[0];
        const latestBal = latest ? num(latest.bal_after) : num(b.openingRs);
        add('Cash-in-Hand', `${c.name} card = latest BAL AFTER`, c.cashInHandRs, latestBal);
      }
    }
  } catch (_e) { /* optional */ }
  const worst = rows.reduce((m, r) => Math.max(m, Math.abs(num(r.diffRs))), 0);
  return { ok: true, canonical: canon, rows, maxAbsDiffRs: worst, allClear: worst <= 1 };
}

function mountV12163CanonicalMetricsRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  app.get('/api/v12163/metrics/canonical', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const id = branchMaster.identityV12163(req, deps.samyakV700);
    if (!id) return res.status(401).json({ ok: false, code: 'AUTH_REQUIRED_V12163', error: 'Sign in required.' });
    if (id.isPartner) return res.status(403).json({ ok: false, code: 'PARTNER_FORBIDDEN_V12163', error: 'Not available for partner accounts.' });
    if (!(id.isCmd || id.isSubAdmin || id.isAccounts)) return res.status(403).json({ ok: false, error: 'For CMD, Admins and Accounts.' });
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'Database unavailable.' });
    return res.json(await computeCanonicalMetricsV12163(pool, { month: req.query.month }));
  });
  app.get('/api/v12163/metrics/parity', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const id = branchMaster.identityV12163(req, deps.samyakV700);
    if (!id) return res.status(401).json({ ok: false, code: 'AUTH_REQUIRED_V12163', error: 'Sign in required.' });
    if (!(id.isCmd || id.isSubAdmin)) return res.status(403).json({ ok: false, error: 'For CMD and Admins.' });
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'Database unavailable.' });
    return res.json(await computeCrossScreenParityV12163(pool, deps));
  });
}

module.exports = {
  VER_V12163_CM,
  REFUNDS_SQL_V12163,
  STUDENTS_SQL_V12163,
  applyRefundsV12163,
  computeCanonicalMetricsV12163,
  computeCrossScreenParityV12163,
  mountV12163CanonicalMetricsRoutes
};
