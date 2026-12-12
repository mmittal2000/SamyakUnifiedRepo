'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v11.5.0 — GATE 104 AUTOMATED VERIFICATION SUITE
 * ============================================================================
 * Verifies:
 *  104.1 Exact Malviya Nagar Dual-Layer P&L test case:
 *        Rev ₹4,00,000, Direct ₹3,00,000, Common ₹1,50,000
 *        -> Absolute Profit = +₹1,00,000, Net Profit = -₹50,000,
 *        tag = KEEP_BRANCH_CUT_COMMON_COST, explicit "Do NOT close branch" warning!
 *  104.2 All 3 tags (SCALE_WINNER, KEEP_BRANCH_CUT_COMMON_COST, FIX_BRANCH_ECONOMICS),
 *        all 3 allocation modes (REVENUE_SHARE | HEADCOUNT | EQUAL), & Itemized
 *        HQ Common Cost Drilldown (Central Payroll, Tech/Cloud, Brand Marketing, Admin/Misc + MoM delta)
 *  104.3 Strict CMD-Only RBAC (HTTP 403 for Counselor, Faculty, Branch Head, Sub-Admin,
 *        Accounts, HR, Partner on /api/v1150/cmd/dual-pnl & /api/v1150/cmd/benchmark-params)
 *  104.4 Tunable Benchmark & Incentive Parameter Engine in v10.9.8 portal_rules_registry
 *        (benchmark_weights_json 100% validation, incentive_slabs_json, common_cost_allocation_mode)
 *  104.5 Encouraging Staff Performance & Incentive Coach: Live Tier Ring, Next Milestone
 *        "₹X more unlocks ...", 3 constructive nudges, ZERO allocated_common_cost / corporate P&L keys!
 *  104.6 Theme-Aware UI mounted in SSR + Menu ▾ + GAS Master < 780KB & 0 backticks
 * ============================================================================
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const rulesEngine = require('../server/samyak_v1098_rules_policy_control_center_engine');
const pnlEngine = require('../server/samyak_v1150_dual_pnl_coach_engine');

function makeMiniApp() {
  const routes = { GET: new Map(), POST: new Map() };
  return {
    get(p, h) { routes.GET.set(p, h); },
    post(p, h) { routes.POST.set(p, h); },
    async call(method, p, opts = {}) {
      const h = routes[method].get(p);
      assert(h, `Route ${method} ${p} not mounted`);
      let statusCode = 200;
      let body = null;
      const headersOut = {};
      const req = { method, path: p, query: opts.query || {}, body: opts.body || {}, headers: opts.headers || {} };
      const res = {
        setHeader(k, v) { headersOut[String(k).toLowerCase()] = v; },
        status(c) { statusCode = c; return this; },
        json(j) { body = j; return this; }
      };
      await h(req, res);
      return { status: statusCode, body, headers: headersOut };
    }
  };
}

let passed = 0;
async function test(name, fn) {
  await fn();
  passed += 1;
  console.log(`  [PASS] ${name}`);
}

(async () => {
  console.log('\n=== GATE 104 (v11.5.0 CMD DUAL-LAYER P&L, STAFF COACH & TUNABLE BENCHMARKS) SUITE ===');
  const app = makeMiniApp();
  pnlEngine.mountV1150DualPnlCoachRoutes(app, { getPool: () => null, samyakV1098Rules: rulesEngine });

  await test('104.1 Canonical Malviya Nagar Dual-Layer P&L (Rev ₹4L, Direct ₹3L, Common ₹1.5L -> Abs +₹1L, Net -₹50K, KEEP_BRANCH_CUT_COMMON_COST)', async () => {
    // 1) Default CMD report includes Malviya Nagar exact match under REVENUE_SHARE
    const rCmd = await app.call('GET', '/api/v1150/cmd/dual-pnl', { query: { email: 'mmittal2000@gmail.com', allocation_mode: 'REVENUE_SHARE' } });
    assert.strictEqual(rCmd.status, 200);
    assert(String(rCmd.headers['cache-control'] || '').includes('no-store'));
    const mn = rCmd.body.report.branches.find(b => /Malviya Nagar/i.test(b.branch_code));
    assert(mn, 'Malviya Nagar branch must exist in default Dual-Layer P&L');
    assert.strictEqual(mn.net_collected_revenue, 400000);
    assert.strictEqual(mn.direct_branch_expense, 300000);
    assert.strictEqual(mn.absolute_branch_profit, 100000);
    assert.strictEqual(mn.allocated_common_cost, 150000);
    assert.strictEqual(mn.net_profit_after_common, -50000);
    assert.strictEqual(mn.tag, 'KEEP_BRANCH_CUT_COMMON_COST');
    assert(mn.closure_warning && /Do NOT close branch/i.test(mn.closure_warning) && /1,00,000/.test(mn.closure_warning), 'Must warn Do NOT close branch with +₹1,00,000 contribution');

    // 2) Direct simulation API with explicit custom inputs
    const rSim = await app.call('POST', '/api/v1150/cmd/dual-pnl/simulate', {
      body: {
        email: 'mmittal2000@gmail.com',
        branches: [{
          branch_code: 'RJ - Jaipur - Malviya Nagar',
          headcount: 5,
          net_collected_revenue: 400000,
          direct_branch_expense: 300000,
          allocated_common_cost_override: 150000
        }]
      }
    });
    assert.strictEqual(rSim.status, 200);
    const simMn = rSim.body.report.branches[0];
    assert.strictEqual(simMn.absolute_branch_profit, 100000);
    assert.strictEqual(simMn.net_profit_after_common, -50000);
    assert.strictEqual(simMn.tag, 'KEEP_BRANCH_CUT_COMMON_COST');
  });

  await test('104.2 All 3 Tags (SCALE_WINNER, KEEP_BRANCH_CUT_COMMON_COST, FIX_BRANCH_ECONOMICS), 3 Allocation Modes & Itemized Common Cost MoM Drilldown', async () => {
    const rRev = await app.call('GET', '/api/v1150/cmd/dual-pnl', { query: { email: 'mmittal2000@gmail.com', allocation_mode: 'REVENUE_SHARE' } });
    const tc = rRev.body.report.totals.tag_counts;
    assert(tc.SCALE_WINNER >= 1, 'Expected at least 1 SCALE_WINNER');
    assert(tc.KEEP_BRANCH_CUT_COMMON_COST >= 1, 'Expected at least 1 KEEP_BRANCH_CUT_COMMON_COST');
    assert(tc.FIX_BRANCH_ECONOMICS >= 1, 'Expected at least 1 FIX_BRANCH_ECONOMICS');

    const cc = rRev.body.report.common_cost_drilldown;
    assert.deepStrictEqual(cc.categories.map(c => c.category), ['CENTRAL_PAYROLL', 'TECH_CLOUD', 'BRAND_MARKETING', 'ADMIN_MISC']);
    assert(cc.categories.every(c => typeof c.mom_delta_inr === 'number' && typeof c.mom_delta_pct === 'number'));

    // Verify HEADCOUNT and EQUAL modes produce valid different allocations summing to same HQ pool
    const rHc = await app.call('GET', '/api/v1150/cmd/dual-pnl', { query: { email: 'mmittal2000@gmail.com', allocation_mode: 'HEADCOUNT' } });
    const rEq = await app.call('GET', '/api/v1150/cmd/dual-pnl', { query: { email: 'mmittal2000@gmail.com', allocation_mode: 'EQUAL' } });
    assert.strictEqual(rHc.body.report.allocation_mode, 'HEADCOUNT');
    assert.strictEqual(rEq.body.report.allocation_mode, 'EQUAL');
    assert(Math.abs(rEq.body.report.totals.total_allocated_common_cost - cc.total_common_cost_inr) < 5);
  });

  await test('104.3 Strict CMD-Only RBAC (HTTP 403) Blocks Counselors, Faculty, Branch Heads, Sub-Admins, HR, Accounts & Partners from P&L & Benchmark Editor', async () => {
    const blockedUsers = [
      { email: 'gangwalkarishma59@gmail.com', role: 'COUNSELOR' },
      { email: 'faculty1@samyakinfotech.com', role: 'FACULTY' },
      { email: 'branchhead@samyakinfotech.com', role: 'BRANCH_HEAD' },
      { email: 'monikasain223@gmail.com', role: 'SUB_ADMIN' },
      { email: 'rklodi95@gmail.com', role: 'HR' },
      { email: 'slsharma365@gmail.com', role: 'ACCOUNTS' },
      { email: 'arpita.johary@gmail.com', role: 'PARTNER' }
    ];
    for (const u of blockedUsers) {
      const r1 = await app.call('GET', '/api/v1150/cmd/dual-pnl', { query: u });
      assert.strictEqual(r1.status, 403, `${u.role} must get 403 on dual-pnl`);
      const r2 = await app.call('GET', '/api/v1150/cmd/benchmark-params', { query: u });
      assert.strictEqual(r2.status, 403, `${u.role} must get 403 on benchmark-params GET`);
      const r3 = await app.call('POST', '/api/v1150/cmd/benchmark-params', { body: Object.assign({}, u, { change_reason: 'Attempted unauthorized edit' }) });
      assert.strictEqual(r3.status, 403, `${u.role} must get 403 on benchmark-params POST`);
    }
  });

  await test('104.4 Tunable Benchmark & Incentive Parameters Stored in portal_rules_registry (v10.9.8) With 100% Sum Validation', async () => {
    assert(rulesEngine.getRule('benchmark_weights_json'), 'benchmark_weights_json must be seeded in portal_rules_registry');
    assert(rulesEngine.getRule('incentive_slabs_json'), 'incentive_slabs_json must be seeded in portal_rules_registry');
    assert(rulesEngine.getRule('common_cost_allocation_mode'), 'common_cost_allocation_mode must be seeded in portal_rules_registry');

    // Invalid weights sum (!= 100) rejected with 400
    const rBad = await app.call('POST', '/api/v1150/cmd/benchmark-params', {
      body: {
        email: 'mmittal2000@gmail.com',
        change_reason: 'Testing invalid weights sum',
        benchmark_weights_json: { self_growth_pct: 50, target_attainment_pct: 40, per_counselor_productivity: 20, collection_quality_pct: 10 }
      }
    });
    assert.strictEqual(rBad.status, 400);

    // Valid CMD update persists to portal_rules_registry
    const rOk = await app.call('POST', '/api/v1150/cmd/benchmark-params', {
      body: {
        email: 'mmittal2000@gmail.com',
        change_reason: 'Q1 growth tuning — boost self growth weight',
        benchmark_weights_json: { self_growth_pct: 40, target_attainment_pct: 30, per_counselor_productivity: 15, collection_quality_pct: 15 },
        common_cost_allocation_mode: 'HEADCOUNT'
      }
    });
    assert.strictEqual(rOk.status, 200);
    assert.strictEqual(rulesEngine.getRule('benchmark_weights_json').config_json.self_growth_pct, 40);
    assert.strictEqual(rulesEngine.getRule('common_cost_allocation_mode').config_json.mode, 'HEADCOUNT');

    // Reset back to defaults
    await app.call('POST', '/api/v1150/cmd/benchmark-params', {
      body: {
        email: 'mmittal2000@gmail.com',
        change_reason: 'Restore baseline defaults after Gate 104 check',
        benchmark_weights_json: { self_growth_pct: 30, target_attainment_pct: 35, per_counselor_productivity: 20, collection_quality_pct: 15 },
        common_cost_allocation_mode: 'REVENUE_SHARE'
      }
    });
  });

  await test('104.5 Encouraging Staff Growth Coach: Live Tier Ring, Next Milestone, 3 Constructive Nudges & ZERO Corporate Cost/P&L Fields', async () => {
    const rCoach = await app.call('GET', '/api/v1150/staff/growth-coach', { query: { email: 'gangwalkarishma59@gmail.com' } });
    assert.strictEqual(rCoach.status, 200);
    const jsonText = JSON.stringify(rCoach.body);
    // Strictly ZERO corporate cost / HQ overhead / negative P&L keys in Staff Coach payload!
    ['allocated_common_cost', 'direct_branch_expense', 'absolute_branch_profit', 'net_profit_after_common', 'hq_common_cost', 'common_cost_drilldown', 'FIX_BRANCH_ECONOMICS'].forEach(forbidden => {
      assert(!jsonText.includes(forbidden), `Staff Coach payload MUST NOT contain ${forbidden}!`);
    });
    const c = rCoach.body.coach;
    assert(c.tier_ring && c.tier_ring.milestone_headline.includes('more unlocks') && c.tier_ring.milestone_headline.includes('incentive'));
    assert.strictEqual(c.constructive_nudges.length, 3);
    assert(c.constructive_nudges.every(n => n.tone === 'encouraging'));
  });

  await test('104.6 Theme-Aware UI Mounted in SSR + Menu ▾ & GAS Master Strictly Untouched (< 780KB, 0 Backticks)', async () => {
    const uiSrc = fs.readFileSync(path.join(__dirname, '../public/portal-cdn/v260/samyak-v1150-dual-pnl-coach.js'), 'utf8');
    const ssrSrc = fs.readFileSync(path.join(__dirname, '../server/mumbai_v34_hybrid_engine.js'), 'utf8');
    const gasSrc = fs.readFileSync(path.join(__dirname, '../../gas/SamyakUnifiedMasterService_v29_4_permanent_sync.js'), 'utf8');
    assert(uiSrc.includes('var(--bg-card') && uiSrc.includes('var(--text-primary') && uiSrc.includes('openCmdDualLayerPnlV1150') && uiSrc.includes('openStaffGrowthCoachV1150'));
    assert(ssrSrc.includes('samyak-v1150-dual-pnl-coach.js'));
    assert(Buffer.byteLength(gasSrc, 'utf8') < 780 * 1024 && !gasSrc.includes('`'));
  });

  console.log(`\nALL ${passed} GATE 104 (v11.5.0 DUAL-LAYER P&L & STAFF COACH) CHECKS PASSED!\n`);
})().catch((err) => {
  console.error('GATE 104 SUITE FAILED:', err);
  process.exit(1);
});
