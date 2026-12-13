'use strict';
/**
 * ============================================================================
 * GATE 111 — v11.3.6 LIVE-DATA REWIRE, THEME-AWARE PICTORIAL CHARTS &
 * v10.8.1 SAMYAK MUSE GLOW-UP REGRESSION SUITE
 * ============================================================================
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const v1150 = require('../server/samyak_v1150_dual_pnl_coach_engine');
const v1098 = require('../server/samyak_v1098_rules_policy_control_center_engine');
const charts = require('../public/portal-cdn/v260/samyak-v1136-pictorial-charts');

function createMiniApp() {
  const routes = [];
  return {
    get(p, fn) { routes.push({ method: 'GET', path: p, fn }); },
    post(p, fn) { routes.push({ method: 'POST', path: p, fn }); },
    async invoke(method, urlStr, body) {
      const u = new URL('http://localhost' + urlStr);
      const query = {};
      for (const [k, v] of u.searchParams.entries()) query[k] = v;
      const route = routes.find((r) => r.method === method && r.path === u.pathname);
      if (!route) return { status: 404, json: null, raw: '' };
      let statusCode = 200;
      let payload = null;
      const res = {
        headers: {},
        setHeader(k, v) { this.headers[k] = v; },
        status(c) { statusCode = c; return this; },
        json(obj) { payload = obj; return this; }
      };
      await route.fn({ query, body: body || {}, headers: {} }, res);
      return { status: statusCode, json: payload, raw: JSON.stringify(payload || {}) };
    }
  };
}

const ROOT = path.resolve(__dirname, '..', '..');
const MUSE_PATH = path.join(ROOT, 'portal', 'public', 'portal-cdn', 'v260', 'samyak_muse_companion_v1080.js');
const PNL_UI_PATH = path.join(ROOT, 'portal', 'public', 'portal-cdn', 'v260', 'samyak-v1150-dual-pnl-coach.js');
const TRENDS_UI_PATH = path.join(ROOT, 'portal', 'public', 'portal-cdn', 'v260', 'samyak-v1170-accountability-trends.js');
const APPLE_OS_PATH = path.join(ROOT, 'portal', 'public', 'portal-cdn', 'v260', 'samyak-v700-apple-os.js');
const CSS_PATH = path.join(ROOT, 'portal', 'public', 'portal-cdn', 'v260', 'samyak-v1130-zen-focus.css');
const SSR_PATH = path.join(ROOT, 'portal', 'server', 'mumbai_v34_hybrid_engine.js');

function createMockLivePgPool() {
  return {
    async query(sql) {
      const q = String(sql || '');
      if (q.includes('FROM financial_ledger_immutable') && q.includes('GROUP BY branch_code')) {
        return {
          rows: [
            {
              branch_code: 'RJ - Jaipur - Gopalpura',
              new_collected_inr: 325000,
              due_collected_inr: 115000,
              expense_inr: 42000,
              txn_count: 14,
              txn_ids: ['LDG-2026-9001', 'LDG-2026-9002']
            },
            {
              branch_code: 'RJ - Jaipur - Malviya Nagar',
              new_collected_inr: 180000,
              due_collected_inr: 70000,
              expense_inr: 35000,
              txn_count: 9,
              txn_ids: ['LDG-2026-9101']
            },
            {
              branch_code: 'HQ - Head Office',
              new_collected_inr: 0,
              due_collected_inr: 0,
              expense_inr: 65000,
              txn_count: 3,
              txn_ids: ['LDG-2026-HQ01']
            }
          ]
        };
      }
      if (q.includes('FROM hr_salary_payroll') && q.includes('GROUP BY branch_code')) {
        return {
          rows: [
            { branch_code: 'RJ - Jaipur - Gopalpura', headcount: 6, branch_payroll_inr: 148000 },
            { branch_code: 'RJ - Jaipur - Malviya Nagar', headcount: 4, branch_payroll_inr: 110000 },
            { branch_code: 'HQ - Head Office', headcount: 3, branch_payroll_inr: 195000 }
          ]
        };
      }
      if (q.includes('FROM financial_ledger_immutable') && q.includes('LOWER(created_by)')) {
        return {
          rows: [
            {
              new_collected_inr: 210000,
              due_collected_inr: 95000,
              prev_collected_inr: 240000,
              txn_count: 11,
              txn_ids: ['LDG-2026-STF1', 'LDG-2026-STF2']
            }
          ]
        };
      }
      if (q.includes('FROM leads_crm')) {
        return {
          rows: [
            { student_name: 'Live PG Student A', course_interest: 'Python Full Stack', updated_at: new Date().toISOString() }
          ]
        };
      }
      return { rows: [] };
    }
  };
}

(async () => {
  console.log('\n=== GATE 111 (v11.3.6 LIVE-DATA REWIRE, PICTORIAL CHARTS & v10.8.1 MUSE) SUITE ===');

  const app = createMiniApp();
  const mockPool = createMockLivePgPool();
  v1150.mountV1150DualPnlCoachRoutes(app, { getPool: () => mockPool, samyakV1098Rules: v1098 });

  // 111.1 Live PG Rewire on CMD Dual-Layer P&L (Exact Rupee Reconciliation + Formula Breakdown + Zero Mock)
  const rPnl = await app.invoke('GET', '/api/v1150/cmd/dual-pnl?email=mmittal2000@gmail.com&allocation_mode=REVENUE_SHARE');
    assert.strictEqual(rPnl.status, 200);
    assert.strictEqual(rPnl.json.ok, true);
    assert.strictEqual(rPnl.json.data_source, 'LIVE_POSTGRES_LEDGER');
    assert.strictEqual(rPnl.json.zeroMockData, true);
    const rep = rPnl.json.report;
    assert.strictEqual(rep.data_source, 'LIVE_POSTGRES_LEDGER');
    assert.strictEqual(rep.zeroMockData, true);
    assert.ok(rep.formula_summary && rep.formula_summary.absolute_formula.includes('NEW + FEE + DUE'));
    const gop = rep.branches.find((b) => b.branch_code === 'RJ - Jaipur - Gopalpura');
    assert.ok(gop, 'Live Gopalpura branch from PG must be present');
    // Gopalpura: NEW 325,000 + DUE 115,000 = 440,000; Direct Exp 42,000 + Payroll 148,000 = 190,000 -> Abs = +250,000 exact!
    assert.strictEqual(gop.net_collected_revenue, 440000);
    assert.strictEqual(gop.new_collected_inr, 325000);
    assert.strictEqual(gop.due_collected_inr, 115000);
    assert.strictEqual(gop.direct_branch_expense, 190000);
    assert.strictEqual(gop.absolute_branch_profit, 250000);
    assert.ok(gop.formula_breakdown && gop.formula_breakdown.sample_txn_ids.includes('LDG-2026-9001'));
    // HQ common cost live = 195,000 (payroll) + 65,000 (expense) = 260,000 exact!
    assert.strictEqual(rep.common_cost_drilldown.total_common_cost_inr, 260000);
    // Ensure old mock total (₹15,75,000 or ₹9,20,000 Gopalpura seed) is NOT served
    assert.notStrictEqual(gop.net_collected_revenue, 920000);
    assert.notStrictEqual(rep.common_cost_drilldown.total_common_cost_inr, 1575000);
    console.log('  [PASS] 111.1 Live PG Dual-Layer P&L Reconciles Exact Rupees (NEW+DUE-EXP-Payroll) With Formula Breakdown & Zero Mock');

    // 111.2 Live PG Rewire on Staff Growth Coach (Zero Seeded Student Names + Zero HQ Common Cost Leakage)
    const rCoach = await app.invoke('GET', '/api/v1150/staff/growth-coach?email=gangwalkarishma59@gmail.com');
    assert.strictEqual(rCoach.status, 200);
    assert.strictEqual(rCoach.json.ok, true);
    assert.strictEqual(rCoach.json.data_source, 'LIVE_POSTGRES_LEDGER');
    assert.strictEqual(rCoach.json.zeroMockData, true);
    const coach = rCoach.json.coach;
    assert.strictEqual(coach.collected_inr, 305000); // 210k NEW + 95k DUE
    assert.ok(coach.formula_breakdown && coach.formula_breakdown.sample_txn_ids.includes('LDG-2026-STF1'));
    const rawCoach = JSON.stringify(coach);
    assert.ok(!rawCoach.includes('Rohan Sharma'), 'Seeded student name Rohan Sharma must NOT appear on live PG route');
    assert.ok(!rawCoach.includes('Ananya Verma'), 'Seeded student name Ananya Verma must NOT appear on live PG route');
    assert.ok(!rawCoach.includes('allocated_common_cost'), 'Zero HQ common cost leakage in Staff Coach');
    assert.ok(rawCoach.includes('Live PG Student A'), 'Live PG leads_crm row must surface in constructive nudges');
    console.log('  [PASS] 111.2 Live PG Staff Growth Coach Serves Real Collections/Leads, Formula Trace & Zero Seeded Names');

    // 111.3 Theme-Aware Pictorial SVG Charts Library (Donut, Area Sparkline, Stacked Bars, Funnel, Formula Drawer)
    const donutSvg = charts.renderDonutRingSvgV1136({ pct: 78, valueLabel: '78%', subLabel: 'Abs Margin' });
    const sparkSvg = charts.renderAreaSparklineSvgV1136({ points: [62, 74, 81, 88], labels: ['W1', 'W2', 'W3', 'W4'] });
    const barsSvg = charts.renderStackedBranchBarsSvgV1136({ items: [{ label: 'Gopalpura', revenue: 440000, direct: 190000, common: 165000 }] });
    const funnelSvg = charts.renderFunnelBarsSvgV1136({ stages: [{ label: 'Pool', value: 500 }, { label: 'Converted', value: 92 }] });
    const formulaHtml = charts.renderFormulaDrawerHtmlV1136({ title: 'Trace', lines: [{ label: 'Abs', value: '440K - 190K' }], txnIds: ['LDG-1'] });
    for (const svg of [donutSvg, sparkSvg, barsSvg, funnelSvg]) {
      assert.ok(svg.includes('<svg') && svg.includes('data-v1136-theme-aware="1"'), 'Chart must render theme-aware SVG');
      assert.ok(svg.includes('var(--text-primary') || svg.includes('var(--border-subtle'), 'Chart must bind to v11.3.2 CSS tokens');
    }
    assert.ok(formulaHtml.includes('smyk1136-formula-drawer') && formulaHtml.includes('LDG-1'));
    console.log('  [PASS] 111.3 Theme-Aware Pictorial SVG Charts (Donut, Sparkline, Stacked Bars, Funnel, Formula Drawer) Verified');

    // 111.4 Charts Mounted Across Key Workspaces + Theme CSS Tokens (Day / Night / Eye-Care)
    const pnlUi = fs.readFileSync(PNL_UI_PATH, 'utf8');
    const trendsUi = fs.readFileSync(TRENDS_UI_PATH, 'utf8');
    const appleOs = fs.readFileSync(APPLE_OS_PATH, 'utf8');
    const css = fs.readFileSync(CSS_PATH, 'utf8');
    const ssr = fs.readFileSync(SSR_PATH, 'utf8');
    assert.ok(ssr.includes('/portal-cdn/v260/samyak-v1136-pictorial-charts.js?v=11360'), 'SSR must load v11.3.6 chart library');
    assert.ok(pnlUi.includes('data-v1136-chart-panel="dual-pnl"') && pnlUi.includes('renderFormulaDrawerHtmlV1136'), 'Dual P&L UI must render charts + formula drawer');
    assert.ok(trendsUi.includes('data-v1136-chart-panel="accountability-trends"'), 'Accountability Trends UI must render donut + sparkline');
    assert.ok(appleOs.includes('data-v1136-chart-panel="leads-funnel"') && appleOs.includes('data-v1136-chart-panel="students-fees-collections"'), 'Leads & Students must render Funnel & Fees charts');
    assert.ok(css.includes('.smyk1136-chart-grid') && css.includes('html[data-theme-mode="night"] .smyk1136-live-badge') && css.includes('html[data-theme-mode="eyecare"] .smyk1136-live-badge'), 'CSS must support Day, Night & Eye-Care');
    console.log('  [PASS] 111.4 Pictorial Charts & Formula Drawers Mounted in Dual P&L, Coach, Trends, Leads & Students');

    // 111.5 Samyak Muse v10.8.1 / v12.1.0 Volumetric 3D Chibi Glow-Up (Clean Unclipped ViewBox + Error Doctor / View-As Preserved)
    const museSrc = fs.readFileSync(MUSE_PATH, 'utf8');
    assert.ok(/data-muse-version="v(10\.8\.1|12\.1\.0)"/.test(museSrc), 'Muse SVG must carry v10.8.1 or v12.1.0 version marker');
    assert.ok(museSrc.includes('viewBox="0 0 128 128"'), 'Muse SVG must use expanded 128x128 safe viewBox');
    assert.ok(museSrc.includes('smykMuse3dTorso_') && museSrc.includes('pawsSvg'), 'Muse must render sculpted plush torso + paws');
    assert.ok(!museSrc.includes('x1="71" y1="100" x2="107"'), 'Legacy clipped corner laptop line must be removed');
    assert.ok(!museSrc.includes('rect x="75" y="82" width="28"'), 'Legacy right-edge clipped laptop rect must be removed');
    assert.ok(museSrc.includes('error_empathy') && museSrc.includes('getRoleContext') && museSrc.includes('viewAsRole'), 'Muse Error Doctor & View-As sync must remain intact');
    console.log('  [PASS] 111.5 Samyak Muse v10.8.1 Volumetric 3D Mascot Verified (Zero Clipped Corner Props, Error Doctor & View-As Intact)');

    console.log('\nALL 5 GATE 111 (v11.3.6 LIVE-DATA, PICTORIAL CHARTS & v10.8.1 MUSE) CHECKS PASSED!\n');
})().catch((err) => {
  console.error('\n[FAIL] Gate 111 failed:', err);
  process.exit(1);
});
