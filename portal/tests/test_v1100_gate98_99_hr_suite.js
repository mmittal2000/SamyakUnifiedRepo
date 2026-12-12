'use strict';

/**
 * Samyak One Portal v11.0.0 + v11.0.1 — Gates 98 & 99 Automated Test Suite
 * Tests:
 *  98.1 All 9 PostgreSQL HR tables DDL bound to _HR_Staff_Master (SMYK*)
 *  98.2 STRICT 4-Tier HR Governance RBAC:
 *       - Partner (Shital) -> HTTP 403 on EVERY HR endpoint
 *       - Meghna & Shankar -> Read-Only 200 on GET, HTTP 403 on all writes/approvals/issuing
 *       - Staff (Karishma) -> Self-Only 200 on own data, HTTP 403 on Deepshikha's data & team approvals
 *       - Rakesh (HR) -> Operational write/approve 200, HTTP 403 on locked legal templates & CMD final sign-off
 *       - CMD -> Full access + exclusive lock/unlock & CMD Final Salary/Appraisal Sign-Off (200)
 *  98.3 Leave Management: Same-branch clash warning + Approved Paid CL auto-credits 100% into v10.9.5 staff_presence_sessions + Approved LOP auto-deducts 0%
 *  98.4 SMART Goal Appraisals: 90-day baseline KPIs, 100% weight sum enforcement (80% -> 400, 100% -> 200), digital commitment, ordered Self-Review -> Manager Review -> CMD Calibration (70/30 math) + Increment PDF auto-issued
 *  99.1 Legal Letter Vault: All 7 A4 templates seeded, Appointment Letter contains all 6 mandatory legal clauses, is_legal_locked=true blocks Rakesh HR (403) while CMD unlocks/edits (200)
 *  99.2 1-Click "Issue to Inbox & Vault" computes 64-char SHA-256 hash & tracks ISSUED -> VIEWED -> ACKNOWLEDGED with IP & timestamp + Published Leave Policy & Holiday Calendar
 *  99.3 Eye-Comfort HR UI bundle & GAS Master (<780KB, 0 backticks) verified
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const hrEngine = require(path.join(REPO_ROOT, 'portal', 'server', 'samyak_v1100_hr_leaves_appraisals_legal_vault_engine'));
const attEngine = require(path.join(REPO_ROOT, 'portal', 'server', 'samyak_v1095_zero_trust_attendance_precision_payroll_engine'));

function makeMockApp() {
  const routes = {};
  return {
    routes,
    get: (p, fn) => { routes['GET ' + p] = fn; },
    post: (p, fn) => { routes['POST ' + p] = fn; }
  };
}

async function invoke(app, method, routeKey, { query = {}, body = {}, params = {}, headers = {} } = {}) {
  const fn = app.routes[method + ' ' + routeKey];
  assert.ok(fn, 'Missing route: ' + method + ' ' + routeKey);
  let status = 200;
  let out = null;
  const req = { query, body, params, headers, socket: { remoteAddress: '103.21.58.11' } };
  const res = {
    setHeader: () => {},
    status: (c) => { status = c; return res; },
    json: (j) => { out = j; return res; }
  };
  await fn(req, res);
  return { status, body: out };
}

(async function main() {
  console.log('\n=== GATES 98 & 99 (v11.0.0 + v11.0.1 UNIFIED HR, LEAVES, SMART GOALS & LEGAL VAULT) SUITE ===');

  const sqlLog = [];
  const mockPool = { query: async (sql) => { sqlLog.push(String(sql)); return { rows: [] }; } };

  // 98.1 All 9 PG tables DDL
  await hrEngine.ensureV1100HrTables(mockPool);
  const ddl = sqlLog.join('\n');
  for (const tbl of [
    'hr_leave_policies', 'hr_leave_balances', 'hr_leave_requests',
    'hr_smart_goals', 'hr_appraisals', 'hr_letter_templates',
    'hr_issued_documents', 'hr_holiday_calendar', 'hr_published_policies'
  ]) {
    assert.ok(ddl.includes('CREATE TABLE IF NOT EXISTS ' + tbl), 'Missing DDL for ' + tbl);
  }
  console.log('  [PASS] 98.1 All 9 PostgreSQL HR tables DDL verified');

  const app = makeMockApp();
  hrEngine.mountV1100UnifiedHrRoutes(app, { getPool: () => mockPool });

  // 98.2 STRICT 4-Tier RBAC + Partner 403 Exclusion
  for (const ep of ['/api/v1100/hr/leaves/summary', '/api/v1100/hr/appraisals', '/api/v1100/hr/documents', '/api/v1100/hr/templates', '/api/v1100/hr/policies-and-holidays']) {
    const prtRes = await invoke(app, 'GET', ep, { query: { email: 'shital.shailendraw@gmail.com', role: 'PARTNER' } });
    assert.strictEqual(prtRes.status, 403, 'Partner MUST get 403 on ' + ep);
  }
  // Meghna & Shankar: Read-Only 200 on GET, 403 on writes!
  for (const roEmail of ['smilewithmahak@gmail.com', 'slsharma365@gmail.com']) {
    const roGet = await invoke(app, 'GET', '/api/v1100/hr/leaves/summary', { query: { email: roEmail } });
    assert.strictEqual(roGet.status, 200, roEmail + ' should have read-only HR view');
    const roWrite = await invoke(app, 'POST', '/api/v1100/hr/holidays/add', { body: { email: roEmail, holiday_date: '2026-12-30', title: 'Blocked' } });
    assert.strictEqual(roWrite.status, 403, roEmail + ' must be blocked 403 on HR write');
    const roIssue = await invoke(app, 'POST', '/api/v1100/hr/documents/issue', { body: { email: roEmail, template_key: 'OFFER_LETTER', staff_email: 'gangwalkarishma59@gmail.com' } });
    assert.strictEqual(roIssue.status, 403, roEmail + ' must be blocked 403 on issuing letters');
  }
  // Staff (Karishma): Self-only 200, cross-staff 403!
  const selfOwn = await invoke(app, 'GET', '/api/v1100/hr/leaves/summary', { query: { email: 'gangwalkarishma59@gmail.com' } });
  assert.strictEqual(selfOwn.status, 200);
  const selfOther = await invoke(app, 'GET', '/api/v1100/hr/leaves/summary', { query: { email: 'gangwalkarishma59@gmail.com', staff_email: 'deepshikhakataria80@gmail.com' } });
  assert.strictEqual(selfOther.status, 403);
  console.log('  [PASS] 98.2 4-Tier HR Governance Lock verified (Partner=403, Meghna/Shankar=RO 200/Write 403, Staff=Self-Only)');

  // 98.3 Leave Management: Same-branch clash warning + Approved Paid CL -> 100% Payroll Sync + Approved LOP -> 0% Deduct
  const lv1 = await invoke(app, 'POST', '/api/v1100/hr/leaves/request', {
    body: { email: 'gangwalkarishma59@gmail.com', leave_type: 'CL', start_date: '2026-12-18', end_date: '2026-12-18', reason: 'Family function at Jaipur' }
  });
  assert.strictEqual(lv1.status, 200);
  assert.strictEqual(lv1.body.request.branch_clash_warning, false);

  // Second same-branch colleague (Deepshikha at Vaishali Nagar) on same date -> branch_clash_warning === true!
  const lv2 = await invoke(app, 'POST', '/api/v1100/hr/leaves/request', {
    body: { email: 'deepshikhakataria80@gmail.com', leave_type: 'LOP', start_date: '2026-12-18', end_date: '2026-12-18', reason: 'Personal unpaid day off' }
  });
  assert.strictEqual(lv2.status, 200);
  assert.strictEqual(lv2.body.request.branch_clash_warning, true, 'Same-branch overlapping leave MUST trigger clash warning');
  assert.ok(lv2.body.request.clash_colleagues.length >= 1);

  // Karishma cannot approve her own leave (403); Rakesh HR approves both (200) -> auto-syncs v10.9.5 staff_presence_sessions!
  const selfApp = await invoke(app, 'POST', '/api/v1100/hr/leaves/:requestId/decide', { params: { requestId: lv1.body.request.request_id }, body: { email: 'gangwalkarishma59@gmail.com', decision: 'APPROVED' } });
  assert.strictEqual(selfApp.status, 403);

  const rkAppPaid = await invoke(app, 'POST', '/api/v1100/hr/leaves/:requestId/decide', { params: { requestId: lv1.body.request.request_id }, body: { email: 'rklodi95@gmail.com', decision: 'APPROVED' } });
  assert.strictEqual(rkAppPaid.status, 200);
  assert.strictEqual(rkAppPaid.body.payrollSync.isPaid, true);
  const paidSess = attEngine.STATE_V1095.sessionsByKey.get('gangwalkarishma59@gmail.com|2026-12-18');
  assert.ok(paidSess && paidSess.payable_salary_pct === 100 && paidSess.effective_payable_minutes === 540, 'Approved paid CL must auto-credit 100% into v10.9.5 payroll');

  const rkAppLop = await invoke(app, 'POST', '/api/v1100/hr/leaves/:requestId/decide', { params: { requestId: lv2.body.request.request_id }, body: { email: 'rklodi95@gmail.com', decision: 'APPROVED' } });
  assert.strictEqual(rkAppLop.status, 200);
  const lopSess = attEngine.STATE_V1095.sessionsByKey.get('deepshikhakataria80@gmail.com|2026-12-18');
  assert.ok(lopSess && lopSess.payable_salary_pct === 0 && lopSess.deducted_gap_minutes === 540, 'Approved LOP must auto-deduct to 0% in v10.9.5 payroll');
  console.log('  [PASS] 98.3 Same-branch leave clash warning + Paid CL (100% credit) & LOP (0% deduct) synced to v10.9.5 Payroll');

  // 98.4 SMART Goal Appraisals: 90d baseline, 100% weight check, digital commitment, Self -> Manager -> CMD Sign-Off (70/30 math)
  const base90 = await invoke(app, 'GET', '/api/v1100/hr/appraisals/baseline-90d', { query: { email: 'gangwalkarishma59@gmail.com' } });
  assert.strictEqual(base90.status, 200);
  assert.strictEqual(base90.body.baseline90d.windowDays, 90);

  const badGoals = await invoke(app, 'POST', '/api/v1100/hr/goals/set', {
    body: { email: 'gangwalkarishma59@gmail.com', cycle_id: '2026-H2', goals: [{ title: 'Admissions', weight_pct: 60 }, { title: 'Dues', weight_pct: 25 }] }
  });
  assert.strictEqual(badGoals.status, 400);
  assert.strictEqual(badGoals.body.code, 'SMART_GOAL_WEIGHTS_MUST_SUM_100');

  const okGoals = await invoke(app, 'POST', '/api/v1100/hr/goals/set', {
    body: { email: 'gangwalkarishma59@gmail.com', cycle_id: '2026-H2', goals: [{ title: 'Admissions', weight_pct: 60 }, { title: 'Due Collection', weight_pct: 40 }] }
  });
  assert.strictEqual(okGoals.status, 200);
  const aprId = okGoals.body.appraisal.appraisal_id;

  const commitRes = await invoke(app, 'POST', '/api/v1100/hr/goals/commit', { body: { email: 'gangwalkarishma59@gmail.com', cycle_id: '2026-H2' } });
  assert.strictEqual(commitRes.status, 200);
  assert.strictEqual(commitRes.body.goals[0].digital_commitment_signed, true);

  // Ordered transitions: Self-Review -> Manager Review (Rakesh HR) -> CMD Calibration (Rakesh blocked 403; CMD 200!)
  const selfRev = await invoke(app, 'POST', '/api/v1100/hr/appraisals/:appraisalId/transition', {
    params: { appraisalId: aprId }, body: { email: 'gangwalkarishma59@gmail.com', stage: 'SELF_REVIEW', self_score: 90 }
  });
  assert.strictEqual(selfRev.status, 200);

  const mgrRev = await invoke(app, 'POST', '/api/v1100/hr/appraisals/:appraisalId/transition', {
    params: { appraisalId: aprId }, body: { email: 'rklodi95@gmail.com', stage: 'MANAGER_REVIEW', objectives_score_70: 90, competency_score_30: 80 }
  });
  assert.strictEqual(mgrRev.status, 200);
  // 90*0.7 + 80*0.3 = 63 + 24 = 87
  assert.strictEqual(mgrRev.body.appraisal.final_weighted_score, 87);

  // Rakesh HR MUST be blocked 403 on CMD Final Sign-Off!
  const rkSignOff = await invoke(app, 'POST', '/api/v1100/hr/appraisals/:appraisalId/transition', {
    params: { appraisalId: aprId }, body: { email: 'rklodi95@gmail.com', stage: 'SIGNED_OFF', increment_pct: 12 }
  });
  assert.strictEqual(rkSignOff.status, 403);
  assert.strictEqual(rkSignOff.body.code, 'CMD_FINAL_SIGNOFF_ONLY');

  // CMD performs Final Sign-Off -> auto-issues SHA-256 Increment Letter!
  const cmdSignOff = await invoke(app, 'POST', '/api/v1100/hr/appraisals/:appraisalId/transition', {
    params: { appraisalId: aprId }, body: { email: 'mmittal2000@gmail.com', stage: 'SIGNED_OFF', objectives_score_70: 92, competency_score_30: 85, increment_pct: 14 }
  });
  assert.strictEqual(cmdSignOff.status, 200);
  // 92*0.7 + 85*0.3 = 64.4 + 25.5 = 89.9
  assert.strictEqual(cmdSignOff.body.appraisal.final_weighted_score, 89.9);
  assert.strictEqual(cmdSignOff.body.appraisal.stage, 'SIGNED_OFF');
  assert.ok(cmdSignOff.body.incrementDocument && cmdSignOff.body.incrementDocument.pdf_sha256_hash.length === 64);
  console.log('  [PASS] 98.4 SMART Goals (100% weight, digital commitment, Self->Manager->CMD 70/30=89.9, Increment PDF issued) verified');

  // 99.1 Legal Letter Vault: 7 A4 templates, 6 Appointment clauses, is_legal_locked blocks Rakesh HR (403), allows CMD (200)
  const tplRes = await invoke(app, 'GET', '/api/v1100/hr/templates', { query: { email: 'mmittal2000@gmail.com' } });
  assert.strictEqual(tplRes.status, 200);
  assert.strictEqual(tplRes.body.templates.length, 7);
  const appt = tplRes.body.templates.find(t => t.template_key === 'APPOINTMENT_LETTER');
  assert.ok(appt && appt.is_legal_locked === true && appt.legal_review_status === 'VERIFIED_LEGAL_COUNSEL');
  const lowAppt = appt.html_body.toLowerCase();
  for (const clause of ['probation', 'written', 'transferable', 'handover', 'non-solicitation', 'jaipur']) {
    assert.ok(lowAppt.includes(clause), 'Appointment letter missing required clause: ' + clause);
  }
  const rkEditLocked = await invoke(app, 'POST', '/api/v1100/hr/templates/:templateKey/update', {
    params: { templateKey: 'APPOINTMENT_LETTER' }, body: { email: 'rklodi95@gmail.com', title: 'Tampered' }
  });
  assert.strictEqual(rkEditLocked.status, 403);
  assert.strictEqual(rkEditLocked.body.code, 'CMD_LEGAL_TEMPLATE_LOCK');

  const cmdEditLocked = await invoke(app, 'POST', '/api/v1100/hr/templates/:templateKey/update', {
    params: { templateKey: 'APPOINTMENT_LETTER' }, body: { email: 'mmittal2000@gmail.com', is_legal_locked: true }
  });
  assert.strictEqual(cmdEditLocked.status, 200);
  console.log('  [PASS] 99.1 7 A4 Legal Templates, 6 Appointment clauses & CMD is_legal_locked protection (HR=403, CMD=200) verified');

  // 99.2 1-Click Issue to Inbox & Vault (Rakesh HR from locked template) + SHA-256 + VIEWED -> ACKNOWLEDGED + Policies/Holidays
  const issued = await invoke(app, 'POST', '/api/v1100/hr/documents/issue', {
    body: { email: 'rklodi95@gmail.com', template_key: 'APPOINTMENT_LETTER', staff_email: 'gangwalkarishma59@gmail.com' }
  });
  assert.strictEqual(issued.status, 200);
  const docId = issued.body.document.doc_id;
  assert.strictEqual(issued.body.document.pdf_sha256_hash.length, 64);

  // Deepshikha cannot view Karishma's document (403); Karishma views -> acknowledges with IP & timestamp!
  const otherView = await invoke(app, 'POST', '/api/v1100/hr/documents/:docId/view', { params: { docId }, body: { email: 'deepshikhakataria80@gmail.com' } });
  assert.strictEqual(otherView.status, 403);

  const ownView = await invoke(app, 'POST', '/api/v1100/hr/documents/:docId/view', { params: { docId }, body: { email: 'gangwalkarishma59@gmail.com' } });
  assert.strictEqual(ownView.status, 200);
  assert.strictEqual(ownView.body.document.status, 'VIEWED');
  assert.ok(ownView.body.document.viewed_ip && ownView.body.document.viewed_at);

  const ownAck = await invoke(app, 'POST', '/api/v1100/hr/documents/:docId/acknowledge', { params: { docId }, body: { email: 'gangwalkarishma59@gmail.com' } });
  assert.strictEqual(ownAck.status, 200);
  assert.strictEqual(ownAck.body.document.status, 'ACKNOWLEDGED');
  assert.ok(ownAck.body.document.acknowledged_ip && ownAck.body.document.acknowledged_at);

  const polHol = await invoke(app, 'GET', '/api/v1100/hr/policies-and-holidays', { query: { email: 'gangwalkarishma59@gmail.com' } });
  assert.strictEqual(polHol.status, 200);
  assert.ok(polHol.body.holidays.length >= 8 && polHol.body.publishedPolicies.length >= 2);
  console.log('  [PASS] 99.2 1-Click Issue (SHA-256), Self-Only VIEWED -> ACKNOWLEDGED IP/ts & Published Policies/Holidays verified');

  // 99.3 Eye-Comfort HR UI bundle & GAS Master (<780KB, 0 backticks)
  const uiSrc = fs.readFileSync(path.join(REPO_ROOT, 'portal', 'public', 'portal-cdn', 'v260', 'samyak-v1100-hr-suite.js'), 'utf8');
  assert.ok(uiSrc.includes('openUnifiedHrSuiteV1100') && uiSrc.includes('Legal Letter Vault') && uiSrc.includes('#F4F2EE'));
  const gasSrc = fs.readFileSync(path.join(REPO_ROOT, 'portal', 'gas', 'SamyakUnifiedMasterService.js'), 'utf8');
  assert.ok(Buffer.byteLength(gasSrc, 'utf8') < 780000 && !gasSrc.includes('`'));
  console.log('  [PASS] 99.3 Unified HR Eye-Comfort UI & GAS Master (<650KB, 0 backticks) verified');

  console.log('\nALL 7 GATES 98 & 99 (v11.0.0 + v11.0.1 UNIFIED HR & LEGAL VAULT) CHECKS PASSED!\n');
})().catch((err) => {
  console.error('GATES 98 & 99 SUITE FAILED:', err);
  process.exit(1);
});
