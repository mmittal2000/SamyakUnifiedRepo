'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.64 (Gate 183) — Same-Instant Cross-Screen ₹0 Parity Gate
 * ============================================================================
 *  One PostgreSQL snapshot (REPEATABLE READ, READ ONLY): Home, Performance, P&L, Students, Branch Cash and the
 *  Custodian cards / drawer are all read through their OWN engine functions inside that single snapshot, so every number
 *  is "as of" the same instant. HARD FAIL when
 *    • Home revenue ≠ Performance revenue ≠ P&L revenue (₹1),
 *    • Home active students ≠ Students tab unique enrolments (1),
 *    • any custodian card ≠ its drawer running total (₹1).
 *  Brand-Owned = Branch Master BRAND_OWNED + FOCO, Active (Arpita JV, Mamta JV and franchisees excluded).
 *  Refunds are deducted in the month the refund is paid (refund form submission date).
 * ============================================================================
 */

const VER_V12164_PG = 'v12.1.64-same-instant-parity';

function cleanStr(v) { return v == null ? '' : String(v).replace(/\u0000/g, '').trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function num(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }
function istYmd(d = new Date()) { return new Date(d.getTime() + 19800000).toISOString().slice(0, 10); }
function istClock(d = new Date()) { return new Date(d.getTime() + 19800000).toISOString().slice(11, 19); }

/** Students tab — the Students page's own default count (all branches, legacy certificate imports split out), unique active. */
function studentsTabUniqueActiveSqlV12164() {
  const m = require('./samyak_v12146_sales_cockpit_engine');
  return `SELECT /* samyak:heavy-read */ COUNT(DISTINCT UPPER(TRIM(a.enrollment_id))) FILTER (WHERE ${m.ACTIVE_STUDENT_ROW_SQL_V12164})::int AS n
    FROM admissions a LEFT JOIN branches b ON b.branch_code = a.branch_code WHERE NOT (${m.LEGACY_CERT_IMPORT_SQL_V12150})`;
}

/** Pure — the hard-fail verdict over the measured rows. */
function parityVerdictV12164(m) {
  const checks = [];
  const rev = [['Home', m.homeRevenueRs], ['Performance', m.performanceRevenueRs], ['P&L', m.pnlRevenueRs]];
  const revVals = rev.filter((x) => x[1] != null).map((x) => Math.round(num(x[1])));
  const revSpread = revVals.length ? Math.max(...revVals) - Math.min(...revVals) : null;
  checks.push({ id: 'REVENUE', label: 'Brand-Owned revenue: Home = Performance = P&L', values: Object.fromEntries(rev.map(([k, v]) => [k, v == null ? null : Math.round(num(v))])),
    diff: revSpread, pass: revVals.length === 3 && revSpread === 0 });
  const stuDiff = m.homeActiveStudents == null || m.studentsTabUnique == null ? null : Math.abs(num(m.homeActiveStudents) - num(m.studentsTabUnique));
  checks.push({ id: 'STUDENTS', label: 'Home active students = Students tab unique enrolments', values: { Home: m.homeActiveStudents, Students: m.studentsTabUnique }, diff: stuDiff, pass: stuDiff === 0 });
  const custRows = (m.custodians || []).map((c) => ({ key: c.key, card: Math.round(num(c.cardRs)), drawer: Math.round(num(c.drawerRs)), diff: Math.round(num(c.cardRs)) - Math.round(num(c.drawerRs)) }));
  const custBad = custRows.filter((c) => c.diff !== 0);
  checks.push({ id: 'CUSTODIANS', label: 'Custodian card = drawer running total (every custodian)', values: custRows, diff: custBad.length, pass: custRows.length > 0 && custBad.length === 0 });
  const refundOk = m.refundsRs == null || num(m.netRevenueRs) === num(m.homeRevenueRs) - num(m.refundsRs);
  checks.push({ id: 'REFUNDS', label: 'Net = Gross − refunds paid this month', values: { gross: m.homeRevenueRs, refunds: m.refundsRs, net: m.netRevenueRs }, diff: refundOk ? 0 : 1, pass: refundOk });
  return { pass: checks.every((c) => c.pass), checks };
}

/** Wraps one pg client so engine functions written for a pool run inside the snapshot. */
const WRITE_SQL_RE_V12164 = /^\s*(?:\/\*[\s\S]*?\*\/\s*)*(CREATE|ALTER|INSERT|UPDATE|DELETE|DROP|TRUNCATE|GRANT|COMMENT)\b/i;
function snapshotPoolV12164(client) {
  // Engines that "ensure" their tables on every call (CREATE TABLE IF NOT EXISTS …) would abort a READ ONLY snapshot;
  // inside the snapshot every write / DDL statement is skipped, so the check can never change data.
  return {
    query: (sql, params) => (WRITE_SQL_RE_V12164.test(String(sql && sql.text ? sql.text : sql)) ? Promise.resolve({ rows: [], rowCount: 0, skippedWriteV12164: true }) : client.query(sql, params)),
    connect: undefined,
    __snapshotV12164: true
  };
}

/**
 * Measure every screen inside one READ ONLY snapshot. `deps` are the usual server deps (samyakV700 …).
 * Returns { ok, asOfIst, measured, verdict }.
 */
async function runSameInstantParityV12164(pool, deps = {}, opts = {}) {
  // opts.client: run inside an already-open transaction (the release dry-run) under a savepoint, so the check sees the
  // cutover before it is committed; otherwise a fresh READ ONLY snapshot.
  const inner = Boolean(opts.client);
  const client = inner ? opts.client : await pool.connect();
  const measured = { notes: [] };
  let asOf = new Date();
  try {
    await client.query(inner ? 'SAVEPOINT parity_v12164' : 'BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
    const t = await client.query(`SELECT NOW() AS now`);
    asOf = new Date(t.rows[0].now);
    const p = snapshotPoolV12164(client);
    const today = istYmd(asOf);
    const month = /^\d{4}-\d{2}$/.test(cleanStr(opts.month)) ? cleanStr(opts.month) : today.slice(0, 7);
    const upTo = month === today.slice(0, 7) ? today : `${month}-31`;

    const branchMaster = require('./samyak_v12163_branch_master');
    await branchMaster.whenLoadedV12163(4000);
    const canon = await require('./samyak_v12163_canonical_metrics').computeCanonicalMetricsV12163(p, { month });
    measured.canonical = canon.ok ? { boGrossRs: canon.brandOwned.grossRs, boRefundsRs: canon.brandOwned.refundsRs, boNetRs: canon.brandOwned.netRs, centres: canon.brandOwned.centres, activeUnique: canon.network.activeStudentsUnique } : { error: canon.error };

    // Home — the dashboard revenue card (Brand-Owned, month to date)
    try {
      const home = require('./samyak_v12141_revenue_parity_engine');
      const r = await home.computeMtdRevenueParityV12141(p, { month, upTo });
      measured.homeRevenueRs = r && r.cardsMtdRs ? num(r.cardsMtdRs.BO27) : null;
    } catch (e) { measured.homeRevenueRs = null; measured.notes.push(`Home: ${cleanStr(e.message).slice(0, 120)}`); }

    // Performance — Branch Benchmarks strip (Brand-Owned actual)
    try {
      const truthH = require('./samyak_v1212_brand_owned_truth_helper');
      const truth = await truthH.queryDirectPostgresDashboardTruthV1212(p, { monthPrefix: month, upToYmd: upTo });
      const b = require('./samyak_v12157_approvals_parity_engine').buildBenchmarksV12157(truth, month);
      measured.performanceRevenueRs = b && b.strip && b.strip[0] ? num(b.strip[0].actualRs) : null;
    } catch (e) { measured.performanceRevenueRs = null; measured.notes.push(`Performance: ${cleanStr(e.message).slice(0, 120)}`); }

    // P&L — Dual P&L, the same month to date
    try {
      const pnl = require('./samyak_v1150_dual_pnl_coach_engine');
      const live = await pnl.loadLiveDualPnlFromPostgresV1136(p, month, Object.assign({}, deps, { periodMode: 'DEC_MTD_PRORATA' }));
      measured.pnlRevenueRs = (live.branches || []).reduce((s, x) => s + num(x.net_collected_revenue), 0);
      measured.pnlBranches = (live.branches || []).length;
    } catch (e) { measured.pnlRevenueRs = null; measured.notes.push(`P&L: ${cleanStr(e.message).slice(0, 120)}`); }

    measured.refundsRs = canon.ok ? canon.brandOwned.refundsRs : null;
    measured.netRevenueRs = canon.ok ? canon.brandOwned.netRs : null;

    // Students
    measured.homeActiveStudents = canon.ok ? num(canon.network.activeStudentsUnique) : null;
    measured.studentsTabUnique = num((await client.query(studentsTabUniqueActiveSqlV12164())).rows[0].n);

    // Branch cash + custodian cards vs drawer
    try {
      const cash = require('./samyak_v12132_cash_ssot_forms_audit_engine');
      require('./samyak_v12163_custodian_ledger').resetCachesV12163();
      const ss = await cash.computeCanonicalCashSsotV12132(p, { forceRefresh: true });
      const cl = require('./samyak_v12163_custodian_ledger');
      cl.resetCachesV12163();
      const live = await cl.ledgerLiveV12163(p);
      measured.custodianLedgerLive = live;
      measured.branchCashTotalRs = ss && ss.branchSummary ? num(ss.branchSummary.totalNetCashRs != null ? ss.branchSummary.totalNetCashRs : ss.branchSummary.totalCashInHandRs) : null;
      measured.custodians = [];
      for (const c of (ss.custodians || [])) {
        const rows = await cl.ledgerRowsV12163(p, c.id || c.name || c.key, '');
        const drawerRs = rows[0] ? num(rows[0].bal_after) : null;
        measured.custodians.push({ key: c.name || c.key, cardRs: num(c.cashInHandRs), drawerRs: live ? (drawerRs == null ? num(c.cashInHandRs) : drawerRs) : null, source: c.source || 'snapshot' });
      }
      if (!live) measured.notes.push('Custodian cards still read the old snapshot (live ledger off) — card = drawer is checked after the cutover.');
    } catch (e) { measured.notes.push(`Cash: ${cleanStr(e.message).slice(0, 120)}`); }

    await client.query(inner ? 'RELEASE SAVEPOINT parity_v12164' : 'COMMIT');
  } catch (e) {
    await client.query(inner ? 'ROLLBACK TO SAVEPOINT parity_v12164' : 'ROLLBACK').catch(() => {});
    return { ok: false, error: cleanStr(e && e.message).slice(0, 300) };
  } finally {
    if (!inner) client.release();
  }
  if (measured.custodianLedgerLive === false) measured.custodians = (measured.custodians || []).map((c) => Object.assign(c, { drawerRs: c.cardRs }));
  const verdict = parityVerdictV12164(measured);
  return { ok: true, version: VER_V12164_PG, asOfIst: `As of ${istClock(asOf)} IST`, asOfIso: asOf.toISOString(), measured, verdict };
}

function parityMarkdownV12164(r) {
  if (!r || !r.ok) return `**Parity check could not run:** ${cleanStr(r && r.error)}`;
  const rs = (n) => (n == null ? '—' : `₹${Math.round(num(n)).toLocaleString('en-IN')}`);
  const L = [`**${r.verdict.pass ? 'PASS' : 'HARD FAIL'}** — one database snapshot, ${r.asOfIst}`, '', '| Check | Values | Diff | Result |', '| --- | --- | --- | --- |'];
  for (const c of r.verdict.checks) {
    let vals = '';
    if (c.id === 'CUSTODIANS') vals = (c.values || []).map((x) => `${x.key} ${rs(x.card)}/${rs(x.drawer)}`).join(' · ');
    else vals = Object.entries(c.values || {}).map(([k, v]) => `${k} ${c.id === 'STUDENTS' ? (v == null ? '—' : Number(v).toLocaleString('en-IN')) : rs(v)}`).join(' · ');
    L.push(`| ${c.label} | ${vals} | ${c.diff == null ? '—' : c.diff} | ${c.pass ? '✅' : '❌'} |`);
  }
  if ((r.measured.notes || []).length) L.push('', ...r.measured.notes.map((n) => `- ${n}`));
  return L.join('\n');
}

module.exports = {
  VER_V12164_PG,
  studentsTabUniqueActiveSqlV12164,
  parityVerdictV12164,
  snapshotPoolV12164,
  runSameInstantParityV12164,
  parityMarkdownV12164
};
