'use strict';
/**
 * ============================================================================
 * GATE 112 — v11.1.0 SAMYAK BRAIN (4 PG MATERIALIZED VIEWS, ROLE 3+3 BRIEF,
 * MUSE LIVE ANALYTICS Q&A & LIVE UI SCREENSHOT FIXES) REGRESSION SUITE
 * ============================================================================
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const brain = require('../server/samyak_v1110_samyak_brain_mv_engine');

const ROOT = path.resolve(__dirname, '..', '..');
const APPLE_OS_PATH = path.join(ROOT, 'portal', 'public', 'portal-cdn', 'v260', 'samyak-v700-apple-os.js');
const NAV_PERF_PATH = path.join(ROOT, 'portal', 'public', 'portal-cdn', 'v260', 'samyak-v1137-instant-nav-perf.js');
const V970_UI_PATH = path.join(ROOT, 'portal', 'public', 'portal-cdn', 'v260', 'samyak-v970-muse3d-clean-ui-roles.js');
const V1040_UI_PATH = path.join(ROOT, 'portal', 'public', 'portal-cdn', 'v260', 'samyak-v1040-verified-ux-access.js');
const V1040_SRV_PATH = path.join(ROOT, 'portal', 'server', 'samyak_v1040_verified_issues_access_and_leads_intel_engine.js');
const MUSE_PATH = path.join(ROOT, 'portal', 'public', 'portal-cdn', 'v260', 'samyak_muse_companion_v1080.js');
const BRAIN_UI_PATH = path.join(ROOT, 'portal', 'public', 'portal-cdn', 'v260', 'samyak-v1110-samyak-brain-ui.js');
const SSR_PATH = path.join(ROOT, 'portal', 'server', 'mumbai_v34_hybrid_engine.js');

function createMiniApp() {
  const routes = [];
  return {
    get(p, fn) { routes.push({ method: 'GET', path: p, fn }); },
    post(p, fn) { routes.push({ method: 'POST', path: p, fn }); },
    async invoke(method, urlStr, body) {
      const u = new URL('http://localhost' + urlStr);
      const query = {};
      for (const [k, v] of u.searchParams.entries()) query[k] = v;
      let route = routes.find((r) => r.method === method && r.path === u.pathname);
      const params = {};
      if (!route) {
        route = routes.find((r) => {
          if (r.method !== method || !r.path.includes(':')) return false;
          const rp = r.path.split('/');
          const up = u.pathname.split('/');
          if (rp.length !== up.length) return false;
          for (let i = 0; i < rp.length; i++) {
            if (rp[i].startsWith(':')) params[rp[i].slice(1)] = up[i];
            else if (rp[i] !== up[i]) return false;
          }
          return true;
        });
      }
      if (!route) return { status: 404, json: null };
      let statusCode = 200;
      let payload = null;
      const res = {
        headers: {},
        setHeader(k, v) { this.headers[k] = v; },
        status(c) { statusCode = c; return this; },
        json(obj) { payload = obj; return this; }
      };
      await route.fn({ query, body: body || {}, params, headers: {} }, res);
      return { status: statusCode, json: payload };
    }
  };
}

function createMockBrainPgPool() {
  return {
    async query(sql) {
      const q = String(sql || '');
      if (q.includes('FROM pg_matviews')) {
        return {
          rows: brain.MV_NAMES_V1110.map((n) => ({ matviewname: n, ispopulated: true }))
        };
      }
      if (q.includes('FROM mv_branch_revenue_health')) {
        return {
          rows: [
            { branch_code: 'RJ - Jaipur - Gopalpura', city: 'Jaipur', new_collected_inr: 340000, due_collected_inr: 110000, net_collected_revenue: 450000, direct_expense_inr: 50000, branch_payroll_inr: 140000, net_contribution_inr: 260000, pending_due_inr: 185000, due_aging_count: 6, benchmark_tier: 'SILVER', txn_count: 18 },
            { branch_code: 'RJ - Jaipur - Malviya Nagar', city: 'Jaipur', new_collected_inr: 260000, due_collected_inr: 90000, net_collected_revenue: 350000, direct_expense_inr: 45000, branch_payroll_inr: 120000, net_contribution_inr: 185000, pending_due_inr: 245000, due_aging_count: 9, benchmark_tier: 'SILVER', txn_count: 14 },
            { branch_code: 'MH - Pune - Lohegaon', city: 'Pune', new_collected_inr: 190000, due_collected_inr: 40000, net_collected_revenue: 230000, direct_expense_inr: 30000, branch_payroll_inr: 80000, net_contribution_inr: 120000, pending_due_inr: 42000, due_aging_count: 2, benchmark_tier: 'BRONZE', txn_count: 9 }
          ]
        };
      }
      if (q.includes('FROM mv_lead_conversion_funnel')) {
        return {
          rows: [
            { funnel_key: 'RJ - Jaipur - Gopalpura::gangwalkarishma59@gmail.com', branch_code: 'RJ - Jaipur - Gopalpura', counselor_email: 'gangwalkarishma59@gmail.com', total_leads: 40, hot_leads: 12, visited_leads: 18, converted_leads: 14, conversion_pct: 35.0, avg_response_sla_mins: 8.5, counselor_velocity_7d: 26 },
            { funnel_key: 'RJ - Jaipur - Malviya Nagar::deepshikhakataria80@gmail.com', branch_code: 'RJ - Jaipur - Malviya Nagar', counselor_email: 'deepshikhakataria80@gmail.com', total_leads: 30, hot_leads: 9, visited_leads: 12, converted_leads: 9, conversion_pct: 30.0, avg_response_sla_mins: 10.2, counselor_velocity_7d: 19 },
            { funnel_key: 'MH - Pune - Lohegaon::pune.counselor@samyak.in', branch_code: 'MH - Pune - Lohegaon', counselor_email: 'pune.counselor@samyak.in', total_leads: 20, hot_leads: 4, visited_leads: 6, converted_leads: 4, conversion_pct: 20.0, avg_response_sla_mins: 13.5, counselor_velocity_7d: 11 }
          ]
        };
      }
      if (q.includes('FROM mv_staff_seriousness_360')) {
        return {
          rows: [
            { staff_email: 'bluff.staff@samyak.in', staff_name: 'Bluff Alert Demo', branch_code: 'RJ - Jaipur - Gopalpura', attendance_presence_pct: 92, verified_output_count: 2, tasks_on_time_pct: 30, seriousness_score: 42, anti_bluff_risk_score: 60, trajectory_badge: 'BLUFF_ALERT' },
            { staff_email: 'gangwalkarishma59@gmail.com', staff_name: 'Karishma Gangwal', branch_code: 'RJ - Jaipur - Gopalpura', attendance_presence_pct: 96, verified_output_count: 14, tasks_on_time_pct: 94, seriousness_score: 93, anti_bluff_risk_score: 0, trajectory_badge: 'RISING' }
          ]
        };
      }
      if (q.includes('FROM mv_student_retention_placement')) {
        return {
          rows: [
            { branch_code: 'RJ - Jaipur - Gopalpura', batch_attendance_pct: 89.5, fee_recovery_pct: 91.2, cert_ready_count: 24, cert_pending_count: 3, placement_pipeline_count: 19 },
            { branch_code: 'MH - Pune - Lohegaon', batch_attendance_pct: 84.0, fee_recovery_pct: 88.0, cert_ready_count: 11, cert_pending_count: 2, placement_pipeline_count: 8 }
          ]
        };
      }
      return { rows: [] };
    }
  };
}

(async () => {
  console.log('\n=== GATE 112 (v11.1.0 SAMYAK BRAIN: 4 PG MVs, 3+3 ROLE BRIEF, MUSE Q&A & UI FIXES) SUITE ===');

  const app = createMiniApp();
  const mockPool = createMockBrainPgPool();
  const mockV700 = {
    classifyViewerV700(email, viewAsRole) {
      const em = String(email || '').toLowerCase();
      if (em === 'mmittal2000@gmail.com' && !viewAsRole) {
        return { email: em, role: 'CMD', isCmd: true, isEffectiveCmd: true, allowedBranches: [] };
      }
      if (em === 'shital.shailendraw@gmail.com') {
        return { email: em, role: 'PARTNER', isPartner: true, primaryBranch: 'MH - Pune - Lohegaon', allowedBranches: ['MH - Pune - Lohegaon'] };
      }
      if (em === 'rklodi95@gmail.com') {
        return { email: em, role: 'HR', allowedBranches: [] };
      }
      return { email: em, role: viewAsRole || 'COUNSELOR', primaryBranch: 'RJ - Jaipur - Gopalpura', allowedBranches: ['RJ - Jaipur - Gopalpura'] };
    }
  };
  brain.mountV1110SamyakBrainRoutes(app, { getPool: () => mockPool, samyakV700: mockV700 });

  // 112.1 All 4 PostgreSQL Materialized Views Present, Indexed & Sub-200ms Query Latency
  assert.deepStrictEqual(brain.MV_NAMES_V1110, [
    'mv_branch_revenue_health',
    'mv_lead_conversion_funnel',
    'mv_staff_seriousness_360',
    'mv_student_retention_placement'
  ]);
  for (const mv of brain.MV_DDLS_V1110) {
    assert.ok(mv.ddl.includes('CREATE MATERIALIZED VIEW IF NOT EXISTS'), `${mv.name} must define materialized view DDL`);
    assert.ok(mv.indexes.some((ix) => ix.includes('CREATE UNIQUE INDEX IF NOT EXISTS')), `${mv.name} must define UNIQUE index for CONCURRENTLY refresh`);
  }
  const rStatus = await app.invoke('GET', '/api/v1110/brain/status');
  assert.strictEqual(rStatus.status, 200);
  assert.strictEqual(rStatus.json.livePgMatviewCount, 4);
  assert.ok(rStatus.json.queryMs < 200, `Expected <200ms status latency, got ${rStatus.json.queryMs}ms`);
  console.log(`  [PASS] 112.1 All 4 Materialized Views Defined With Unique Indexes & Sub-200ms Status (${rStatus.json.queryMs}ms)`);

  // 112.2 Strict RBAC Isolation on Materialized Views (mv_staff_seriousness_360 CMD/HR ONLY; Partner Strictly Own Branch)
  const rStaffCmd = await app.invoke('GET', '/api/v1110/brain/mv/mv_staff_seriousness_360?email=mmittal2000@gmail.com');
  const rStaffHr = await app.invoke('GET', '/api/v1110/brain/mv/mv_staff_seriousness_360?email=rklodi95@gmail.com');
  const rStaffCns = await app.invoke('GET', '/api/v1110/brain/mv/mv_staff_seriousness_360?email=gangwalkarishma59@gmail.com');
  const rStaffPrt = await app.invoke('GET', '/api/v1110/brain/mv/mv_staff_seriousness_360?email=shital.shailendraw@gmail.com');
  assert.strictEqual(rStaffCmd.status, 200);
  assert.strictEqual(rStaffHr.status, 200);
  assert.strictEqual(rStaffCns.status, 403, 'Counselor must get 403 on mv_staff_seriousness_360');
  assert.strictEqual(rStaffPrt.status, 403, 'Partner must get 403 on mv_staff_seriousness_360');

  const rRevPrt = await app.invoke('GET', '/api/v1110/brain/mv/mv_branch_revenue_health?email=shital.shailendraw@gmail.com');
  assert.strictEqual(rRevPrt.status, 200);
  assert.strictEqual(rRevPrt.json.rows.length, 1, 'Partner must see strictly own branch only');
  assert.strictEqual(rRevPrt.json.rows[0].branch_code, 'MH - Pune - Lohegaon');
  assert.ok(rRevPrt.json.queryMs < 200);
  console.log('  [PASS] 112.2 Strict MV RBAC Isolation Verified (CMD/HR=200, Counselor/Partner=403 on Staff 360; Partner Own-Branch Only)');

  // 112.3 Role-Tailored "3 Numbers + 3 Actions" Brief Across Personas (Zero Partner/Counselor Leakage)
  const rBriefCmd = await app.invoke('GET', '/api/v1110/brain/role-brief?email=mmittal2000@gmail.com');
  const rBriefPrt = await app.invoke('GET', '/api/v1110/brain/role-brief?email=shital.shailendraw@gmail.com');
  const rBriefCns = await app.invoke('GET', '/api/v1110/brain/role-brief?email=gangwalkarishma59@gmail.com');
  for (const r of [rBriefCmd, rBriefPrt, rBriefCns]) {
    assert.strictEqual(r.status, 200);
    assert.strictEqual(r.json.numbers.length, 3, 'Must return exactly 3 KPI numbers');
    assert.strictEqual(r.json.actions.length, 3, 'Must return exactly 3 1-click actions');
    assert.ok(r.json.queryMs < 200, `Role brief must be <200ms (got ${r.json.queryMs}ms)`);
  }
  const prtStr = JSON.stringify(rBriefPrt.json);
  assert.ok(!prtStr.includes('mv_staff_seriousness_360') && !prtStr.includes('bluff') && !prtStr.includes('Dual-Layer P&L'), 'Zero staff-risk or corporate P&L leakage in Partner brief');
  console.log('  [PASS] 112.3 Role-Tailored "3 Numbers + 3 Actions" Brief Verified Across CMD, Partner & Counselor (<200ms)');

  // 112.4 Muse Live Analytics Q&A (Jaipur Pending Dues + Top 3 Counselors + Strict 403 RBAC Lock)
  const rQaDue = await app.invoke('POST', '/api/v1110/brain/muse-qa', {
    email: 'mmittal2000@gmail.com',
    question: 'Which Jaipur branch has the highest pending dues this week?'
  });
  assert.strictEqual(rQaDue.status, 200);
  assert.ok(rQaDue.json.answer.includes('Malviya Nagar'), 'Must identify Malviya Nagar as highest pending dues in Jaipur');
  assert.ok(Array.isArray(rQaDue.json.drilldowns) && rQaDue.json.drilldowns.length >= 1);

  const rQaTop = await app.invoke('POST', '/api/v1110/brain/muse-qa', {
    email: 'mmittal2000@gmail.com',
    question: 'Top 3 counselors by conversion today?'
  });
  assert.strictEqual(rQaTop.status, 200);
  assert.ok(rQaTop.json.answer.includes('gangwalkarishma59@gmail.com') && rQaTop.json.answer.includes('35%'));

  const rQaBlocked = await app.invoke('POST', '/api/v1110/brain/muse-qa', {
    email: 'gangwalkarishma59@gmail.com',
    question: 'Show me staff anti-bluff risk score and payroll'
  });
  assert.strictEqual(rQaBlocked.status, 403, 'Counselor asking for anti-bluff/payroll via Muse Q&A must receive HTTP 403');
  console.log('  [PASS] 112.4 Muse Live Analytics Q&A Verified (Jaipur Dues, Top 3 Counselors, Drilldowns & 403 Scope Lock)');

  // 112.5 All 3 Live UI Screenshot Fixes + Brain UI & Muse Q&A Wiring Verified in Source
  const appleOs = fs.readFileSync(APPLE_OS_PATH, 'utf8');
  const navPerf = fs.readFileSync(NAV_PERF_PATH, 'utf8');
  const v970Ui = fs.readFileSync(V970_UI_PATH, 'utf8');
  const v1040Ui = fs.readFileSync(V1040_UI_PATH, 'utf8');
  const v1040Srv = fs.readFileSync(V1040_SRV_PATH, 'utf8');
  const museSrc = fs.readFileSync(MUSE_PATH, 'utf8');
  const brainUi = fs.readFileSync(BRAIN_UI_PATH, 'utf8');
  const ssr = fs.readFileSync(SSR_PATH, 'utf8');

  // Fix 0A: Students workspace non-hanging render + 4s fallback + stuck-loading cache bypass
  assert.ok(navPerf.includes('stuckOnLoading') && navPerf.includes('data-v1137-loading="1"'), 'Instant nav must never serve cached stuck loading placeholder');
  assert.ok(appleOs.includes('__v1110Timeout') && appleOs.includes('_from4sFallback'), 'Students workspace must enforce 4s fallback without hanging');
  // Fix 0B: Leads secondary pills routed into More ▾ (<=4 primary pills)
  assert.ok(v970Ui.includes('data-v1110-in-more') && v970Ui.includes('smyk1135-more-popover'), 'Master Q&A & Jobsite Career Leads must route inside Leads More ▾');
  // Fix 0C: Floating bottom-left pill removed + City Not Available excluded
  assert.ok(!v1040Ui.includes("bottom:18px;left:18px;z-index:99990") && v1040Ui.includes('stale.remove()'), 'Bottom-left floating Branch Guided Help pill must be removed');
  assert.ok(v1040Srv.includes('city\\s*not\\s*available') && v1040Ui.includes('city\\s*not\\s*available'), 'City Not Available must be excluded from Top High-Intent Cities');
  // Brain UI + Muse Q&A wired into SSR
  assert.ok(ssr.includes('/portal-cdn/v260/samyak-v1110-samyak-brain-ui.js?v=11100'), 'SSR must load Samyak Brain UI');
  assert.ok(museSrc.includes('/api/v1110/brain/muse-qa') && brainUi.includes('/api/v1110/brain/role-brief'), 'Muse Q&A and Role Brief must be wired');
  console.log('  [PASS] 112.5 All 3 Live Screenshot Fixes (Students 4s Fallback, Leads More ▾, Franchise No-Overlap/No City-N/A) Verified');

  console.log('\nALL 5 GATE 112 (v11.1.0 SAMYAK BRAIN & LIVE UI FIXES) CHECKS PASSED!\n');
})().catch((err) => {
  console.error('\n[FAIL] Gate 112 failed:', err);
  process.exit(1);
});
