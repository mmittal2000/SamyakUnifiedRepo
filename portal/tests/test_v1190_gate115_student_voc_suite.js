'use strict';
/**
 * ============================================================================
 * GATE 115 — v11.9.0 BRAND-OWNED-ONLY STUDENT WHATSAPP/EMAIL MILESTONE PULSES
 * & CONSOLIDATED MULTI-DIMENSIONAL VoC INTELLIGENCE REGRESSION SUITE
 * ============================================================================
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const v1190 = require('../server/samyak_v1190_brand_owned_student_voc_engine');

const ROOT = path.resolve(__dirname, '..', '..');
const VOC_UI_PATH = path.join(ROOT, 'portal', 'public', 'portal-cdn', 'v260', 'samyak-v1190-student-voc-dashboard.js');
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
  console.log('\n=== GATE 115 (v11.9.0 BRAND-OWNED STUDENT MILESTONE PULSES & CONSOLIDATED VoC) SUITE ===');

  const app = createMiniApp();
  const mockV700 = {
    classifyViewerV700(email, viewAsRole) {
      const em = String(email || '').toLowerCase();
      if (em === 'mmittal2000@gmail.com' && !viewAsRole) return { email: em, role: 'CMD', isCmd: true, isEffectiveCmd: true, allowedBranches: [] };
      if (em === 'shital.shailendraw@gmail.com' || em === 'arpita.johary@gmail.com') return { email: em, role: 'PARTNER', isPartner: true, primaryBranch: 'HR - Gurugram - Sector-14', allowedBranches: ['HR - Gurugram - Sector-14'] };
      if (em === 'branchhead.gopalpura@samyak.in') return { email: em, role: 'BRANCH_HEAD', primaryBranch: 'RJ - Jaipur - Gopalpura', allowedBranches: ['RJ - Jaipur - Gopalpura'] };
      return { email: em, role: 'COUNSELOR', primaryBranch: 'RJ - Jaipur - Gopalpura', allowedBranches: ['RJ - Jaipur - Gopalpura'] };
    }
  };
  v1190.mountV1190StudentVocRoutes(app, { getPool: () => null, samyakV700: mockV700 });

  // 115.1 Strict v11.4.0 Brand-Owned Firewall (HTTP 403 on Arpita's 4 NCR JV Centers & Franchisees; 200 on Brand-Owned)
  const blockedBranches = [
    'HR - Gurugram - Sector-14',
    'DL - Delhi - Dwarka',
    'HR - Gurugram - Badshahpur',
    'UK - Dehradun - Dharampur Chowk',
    'RJ - Udaipur - University Road',
    'GJ - Surat - Franchise Partner'
  ];
  for (const br of blockedBranches) {
    const rBlk = await app.invoke('POST', '/api/v1190/voc/pulse/trigger', {
      branch_code: br,
      milestone_key: 'DAY3_COUNSELOR_CHECKIN',
      enrolment_id: '2604-99999'
    });
    assert.strictEqual(rBlk.status, 403, `Non-Brand-Owned branch "${br}" MUST receive HTTP 403`);
  }

  const rAllow = await app.invoke('POST', '/api/v1190/voc/pulse/trigger', {
    branch_code: 'RJ - Jaipur - Gopalpura',
    milestone_key: 'DAY3_COUNSELOR_CHECKIN',
    enrolment_id: '2604-21674',
    student_name: 'Pooja Leuva',
    counselor_name: 'Karishma Gangwal',
    faculty_name: 'Amit Sir'
  });
  assert.strictEqual(rAllow.status, 200);
  assert.strictEqual(rAllow.json.pulse.sender_entity, 'Samyak IT Solutions Pvt Ltd');
  assert.strictEqual(rAllow.json.pulse.channel_id, 'RETAIL_ADMISSIONS');

  // Batch sweep must skip Arpita/Franchise and dispatch ONLY Brand-Owned
  const rBatch = await app.invoke('POST', '/api/v1190/voc/pulse/batch', {
    email: 'mmittal2000@gmail.com',
    students: [
      { enrolment_id: 'S1', branch_code: 'RJ - Jaipur - Gopalpura', milestone_key: 'WEEK2_FACULTY_FEEDBACK' },
      { enrolment_id: 'S2', branch_code: 'HR - Gurugram - Sector-14', milestone_key: 'WEEK2_FACULTY_FEEDBACK' },
      { enrolment_id: 'S3', branch_code: 'DL - Delhi - Dwarka', milestone_key: 'COMPLETION_NPS' }
    ]
  });
  assert.strictEqual(rBatch.status, 200);
  assert.strictEqual(rBatch.json.sentCount, 1);
  assert.strictEqual(rBatch.json.skippedNonBrandOwnedCount, 2);
  console.log('  [PASS] 115.1 Strict v11.4.0 Brand-Owned Firewall Blocks All 4 Arpita JV & Franchise Centers (403 / Skipped in Batch)');

  // 115.2 Score <= 6/10 -> Auto-Opens Private Recovery Ticket (NEVER Routed to Public GBP Review!)
  const rDetractor = await app.invoke('POST', '/api/v1190/voc/respond', {
    branch_code: 'RJ - Jaipur - Gopalpura',
    enrolment_id: '2604-21674',
    student_name: 'Pooja Leuva',
    counselor_name: 'Karishma Gangwal',
    faculty_name: 'Amit Sir',
    milestone_key: 'WEEK2_FACULTY_FEEDBACK',
    score: 5,
    comment: 'Need more hands-on lab time on SQL joins.'
  });
  assert.strictEqual(rDetractor.status, 200);
  assert.strictEqual(rDetractor.json.routing, 'PRIVATE_RECOVERY_TICKET');
  assert.strictEqual(rDetractor.json.public_review_invited, false, 'Scores <=6 must NEVER invite public review');
  assert.strictEqual(rDetractor.json.gbp_review_url, null, 'Scores <=6 must NEVER receive GBP review URL');
  assert.ok(rDetractor.json.recovery_ticket && rDetractor.json.recovery_ticket.ticket_id.startsWith('REC-'));
  console.log('  [PASS] 115.2 Score <=6/10 Auto-Opens Private Recovery Ticket & Strictly Suppresses Public GBP Review Link');

  // 115.3 Score >= 9/10 -> Voluntary Google Review Invite on Branch's Verified GBP Link
  const rPromoter = await app.invoke('POST', '/api/v1190/voc/respond', {
    branch_code: 'RJ - Jaipur - Malviya Nagar',
    enrolment_id: '2604-22010',
    student_name: 'Rahul Sharma',
    counselor_name: 'Deepshikha Kataria',
    faculty_name: 'Neha Maam',
    milestone_key: 'COMPLETION_NPS',
    score: 10,
    comment: 'Excellent practical training and career counselling.'
  });
  assert.strictEqual(rPromoter.status, 200);
  assert.strictEqual(rPromoter.json.routing, 'VOLUNTARY_GBP_REVIEW');
  assert.strictEqual(rPromoter.json.public_review_invited, true);
  assert.ok(String(rPromoter.json.gbp_review_url).includes('malviya-nagar'), 'Must return branch-verified GBP review URL');
  assert.strictEqual(rPromoter.json.recovery_ticket, null);
  console.log('  [PASS] 115.3 Score >=9/10 Invites Voluntary Google Review on Branch-Verified GBP Link');

  // 115.4 Consolidated Multi-Dimensional VoC Dashboard (Zone, Branch, Counselor, Faculty, Parameter) + Strict RBAC
  const rDashCmd = await app.invoke('GET', '/api/v1190/voc/dashboard?email=mmittal2000@gmail.com');
  assert.strictEqual(rDashCmd.status, 200);
  const rep = rDashCmd.json.report;
  assert.strictEqual(rep.summary.total_responses, 2);
  assert.strictEqual(rep.summary.open_recovery_tickets, 1);
  assert.strictEqual(rep.summary.gbp_invites_sent, 1);
  assert.ok(rep.dimensions.by_zone.length >= 1);
  assert.ok(rep.dimensions.by_branch.length === 2);
  assert.ok(rep.dimensions.by_counselor.length === 2);
  assert.ok(rep.dimensions.by_faculty.length === 2);
  assert.ok(rep.dimensions.by_parameter.length === 2);

  // Branch Head scoped to strictly own Brand-Owned branch (1 response, not 2!)
  const rDashBh = await app.invoke('GET', '/api/v1190/voc/dashboard?email=branchhead.gopalpura@samyak.in&role=BRANCH_HEAD');
  assert.strictEqual(rDashBh.status, 200);
  assert.strictEqual(rDashBh.json.report.summary.total_responses, 1);
  assert.strictEqual(rDashBh.json.report.dimensions.by_branch[0].label, 'RJ - Jaipur - Gopalpura');

  // Partner & Counselor strictly blocked (HTTP 403)
  const rDashPrt = await app.invoke('GET', '/api/v1190/voc/dashboard?email=arpita.johary@gmail.com');
  const rDashCns = await app.invoke('GET', '/api/v1190/voc/dashboard?email=gangwalkarishma59@gmail.com');
  assert.strictEqual(rDashPrt.status, 403, 'Partner must get 403 on Brand-Owned VoC Dashboard');
  assert.strictEqual(rDashCns.status, 403, 'General Counselor must get 403 on Admin/Branch Head VoC Dashboard');
  console.log('  [PASS] 115.4 Multi-Dimensional VoC Dashboard (5 Dimensions), Branch Head Scoping & Partner/Counselor 403 Verified');

  // 115.5 VoC UI Uses v11.3.6 Theme-Aware SVG Charts & Mounted in SSR
  const vocUi = fs.readFileSync(VOC_UI_PATH, 'utf8');
  const ssr = fs.readFileSync(SSR_PATH, 'utf8');
  assert.ok(vocUi.includes('SamyakPictorialChartsV1136') && vocUi.includes('renderDonutRingSvgV1136') && vocUi.includes('renderFunnelBarsSvgV1136'));
  assert.ok(ssr.includes('samyak-v1190-student-voc-dashboard.js?v=11900'));
  console.log('  [PASS] 115.5 Consolidated VoC UI Uses v11.3.6 Theme-Aware SVG Charts & Mounted in SSR');

  console.log('\nALL 5 GATE 115 (v11.9.0 BRAND-OWNED STUDENT VoC & MILESTONE PULSES) CHECKS PASSED!\n');
})().catch((err) => {
  console.error('\n[FAIL] Gate 115 failed:', err);
  process.exit(1);
});
