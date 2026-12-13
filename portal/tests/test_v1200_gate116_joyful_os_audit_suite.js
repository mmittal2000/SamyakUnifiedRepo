'use strict';
/**
 * ============================================================================
 * GATE 116 — v12.0.0 JOYFUL STAFF OS (UNIVERSAL ⌘K ACTION LAUNCHER,
 * MY-DAY COCKPIT, 6:30 PM SHIFT-END WRAP-UP & 56-POINT MOBILE BRANCH AUDIT)
 * ============================================================================
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const v1200 = require('../server/samyak_v1200_joyful_os_branch_audit_engine');

const ROOT = path.resolve(__dirname, '..', '..');
const UI_PATH = path.join(ROOT, 'portal', 'public', 'portal-cdn', 'v260', 'samyak-v1200-joyful-os-cmdk-audit.js');
const MUSE_PATH = path.join(ROOT, 'portal', 'public', 'portal-cdn', 'v260', 'samyak_muse_companion_v1080.js');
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
      const route = routes.find((r) => r.method === method && r.path === u.pathname);
      if (!route) return { status: 404, json: null };
      let statusCode = 200;
      let payload = null;
      const res = {
        headers: {},
        setHeader(k, v) { this.headers[k] = v; },
        status(c) { statusCode = c; return this; },
        json(obj) { payload = obj; return this; }
      };
      await route.fn({ query, body: body || {}, headers: {} }, res);
      return { status: statusCode, json: payload };
    }
  };
}

(async () => {
  console.log('\n=== GATE 116 (v12.0.0 JOYFUL STAFF OS: ⌘K LAUNCHER, MY-DAY WRAP-UP & 56-PT BRANCH AUDIT) SUITE ===');

  const app = createMiniApp();
  const mockV700 = {
    classifyViewerV700(email, viewAsRole) {
      const em = String(email || '').toLowerCase();
      if (em === 'mmittal2000@gmail.com' && !viewAsRole) return { email: em, role: 'CMD', isCmd: true, isEffectiveCmd: true, allowedBranches: [] };
      if (em === 'shital.shailendraw@gmail.com') return { email: em, role: 'PARTNER', isPartner: true, primaryBranch: 'MH - Pune - Lohegaon', allowedBranches: ['MH - Pune - Lohegaon'] };
      return { email: em, role: viewAsRole || 'COUNSELOR', primaryBranch: 'RJ - Jaipur - Gopalpura', allowedBranches: ['RJ - Jaipur - Gopalpura'] };
    }
  };
  v1200.mountV1200JoyfulOsRoutes(app, { getPool: () => null, samyakV700: mockV700 });

  // 116.1 Universal ⌘K Action Routing & Strict RBAC Filtering
  const rCmdkCmd = await app.invoke('GET', '/api/v1200/cmdk/catalog?email=mmittal2000@gmail.com');
  const rCmdkCns = await app.invoke('GET', '/api/v1200/cmdk/catalog?email=gangwalkarishma59@gmail.com');
  const rCmdkPrt = await app.invoke('GET', '/api/v1200/cmdk/catalog?email=shital.shailendraw@gmail.com');
  assert.strictEqual(rCmdkCmd.status, 200);
  const cmdIds = rCmdkCmd.json.actions.map((a) => a.id);
  const cnsIds = rCmdkCns.json.actions.map((a) => a.id);
  const prtIds = rCmdkPrt.json.actions.map((a) => a.id);
  for (const mustHave of ['create_batch', 'mark_attendance', 'collect_due', 'new_admission', 'issue_cert', 'voucher_stock', 'asset_inventory', 'branch_audit', 'dual_pnl']) {
    assert.ok(cmdIds.includes(mustHave), `CMD ⌘K must include ${mustHave}`);
  }
  assert.ok(!cnsIds.includes('dual_pnl') && !cnsIds.includes('dr_status') && !cnsIds.includes('voc_dashboard'), 'Counselor ⌘K must strictly exclude CMD-only actions');
  assert.ok(!prtIds.includes('dual_pnl') && !prtIds.includes('accountability_trends') && !prtIds.includes('asset_inventory'), 'Partner ⌘K must strictly exclude CMD/Self-Branch actions');

  const rFuzzy = await app.invoke('GET', '/api/v1200/cmdk/catalog?email=mmittal2000@gmail.com&q=branch+audit');
  assert.strictEqual(rFuzzy.json.actions[0].id, 'branch_audit');
  console.log('  [PASS] 116.1 Universal ⌘K Fuzzy Action Launcher & Strict RBAC Filtering Verified');

  // 116.2 Exact 56-Point Branch Audit Checklist (11 + 6 + 19 + 14 + 6 = 56) + Persistence + Auto-SLA on Every Fail
  const rChk = await app.invoke('GET', '/api/v1200/branch-audit/checklist');
  assert.strictEqual(rChk.status, 200);
  assert.strictEqual(rChk.json.totalPoints, 56);
  const counts = rChk.json.sections.map((s) => `${s.key}:${s.points.length}`);
  assert.deepStrictEqual(counts, ['INFRASTRUCTURE:11', 'DOCUMENTATION:6', 'COUNSELOR:19', 'FACULTY:14', 'STUDENTS:6']);

  // Counselor blocked (403) from submitting official branch audits
  const rAud403 = await app.invoke('POST', '/api/v1200/branch-audit/submit', {
    email: 'gangwalkarishma59@gmail.com',
    branch_code: 'RJ - Jaipur - Gopalpura',
    items: [{ code: 'INF-01', status: 'FAIL' }]
  });
  assert.strictEqual(rAud403.status, 403);

  // CMD submits audit with 2 FAILs (+ camera photo proof) -> must persist 54/56 & auto-create 2 SLA tasks!
  const rAudOk = await app.invoke('POST', '/api/v1200/branch-audit/submit', {
    email: 'mmittal2000@gmail.com',
    branch_code: 'RJ - Jaipur - Gopalpura',
    items: [
      { code: 'INF-04', status: 'FAIL', photo_proof_ref: 'lab_pc_04.jpg', note: '2 PCs need SSD upgrade' },
      { code: 'DOC-01', status: 'FAIL', photo_proof_ref: 'receipt_book.jpg', note: 'Missing duplicate slip copy' }
    ]
  });
  assert.strictEqual(rAudOk.status, 200);
  assert.strictEqual(rAudOk.json.audit.total_points, 56);
  assert.strictEqual(rAudOk.json.audit.passed_count, 54);
  assert.strictEqual(rAudOk.json.audit.failed_count, 2);
  assert.strictEqual(rAudOk.json.audit.auto_sla_tasks_created, 2);
  assert.strictEqual(rAudOk.json.auto_sla_tasks.length, 2);
  assert.strictEqual(rAudOk.json.auto_sla_tasks[0].photo_proof_ref, 'lab_pc_04.jpg');
  console.log('  [PASS] 116.2 56-Point Mobile Branch Audit (11+6+19+14+6) Persists & Auto-Creates SLA Tasks on Every Fail (+403 RBAC)');

  // 116.3 Joyful "My Day" Cockpit, Buried-Gems Surfacer & 6:30 PM Shift-End Wrap-Up
  const rWrap = await app.invoke('POST', '/api/v1200/my-day/wrap-up', {
    email: 'gangwalkarishma59@gmail.com',
    calls_done: 24,
    followups_left: 0,
    collections_today_inr: 45000,
    notes: 'All <15m hot leads called and colored receipts reconciled.'
  });
  assert.strictEqual(rWrap.status, 200);
  assert.ok(rWrap.json.celebration_badge.includes('Inbox Zero Closer'));

  const rMyDay = await app.invoke('GET', '/api/v1200/my-day?email=gangwalkarishma59@gmail.com');
  assert.strictEqual(rMyDay.status, 200);
  assert.strictEqual(rMyDay.json.shift_wrapup.completed_today, true);
  assert.ok(rMyDay.json.buried_gems.some((g) => g.id === 'gem_vouchers'));
  assert.ok(rMyDay.json.data_completeness_pills.length === 3);
  console.log('  [PASS] 116.3 Joyful My-Day Cockpit, Buried Gems, Data-Completeness Pills & 6:30 PM Shift-End Wrap-Up Verified');

  // 116.4 Frontend UI Bundle Mounted in SSR & Muse 6:30 PM Wrap-Up Card Present
  const uiSrc = fs.readFileSync(UI_PATH, 'utf8');
  const museSrc = fs.readFileSync(MUSE_PATH, 'utf8');
  const ssrSrc = fs.readFileSync(SSR_PATH, 'utf8');
  assert.ok(uiSrc.includes('openUniversalCmdkLauncherV1200') && uiSrc.includes('openBranchAudit56StudioV1200') && uiSrc.includes('capture="environment"'));
  assert.ok(museSrc.includes('smyk1200MuseWrapUpCard') && museSrc.includes('openShiftWrapUpModalV1200'));
  assert.ok(ssrSrc.includes('samyak-v1200-joyful-os-cmdk-audit.js?v=12000'));
  console.log('  [PASS] 116.4 Universal ⌘K, Mobile Camera Audit Studio & Muse 6:30 PM Wrap-Up Mounted in SSR');

  console.log('\nALL 4 GATE 116 (v12.0.0 JOYFUL STAFF OS & 56-POINT BRANCH AUDIT) CHECKS PASSED!\n');
})().catch((err) => {
  console.error('\n[FAIL] Gate 116 failed:', err);
  process.exit(1);
});
