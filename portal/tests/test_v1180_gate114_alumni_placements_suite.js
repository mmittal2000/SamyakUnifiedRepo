'use strict';
/**
 * ============================================================================
 * GATE 114 — v11.8.0 MOBILE-FIRST ALUMNI, CAREER HEALTH CHECK, AI VIRTUAL
 * MOCK INTERVIEWS & PLACEMENTS ON jobs.samyakinfotech.com REGRESSION SUITE
 * ============================================================================
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const v1180 = require('../server/samyak_v1180_alumni_placements_career_buddy_engine');

const ROOT = path.resolve(__dirname, '..', '..');
const HUB_UI_PATH = path.join(ROOT, 'portal', 'public', 'portal-cdn', 'v260', 'samyak-v1180-alumni-placements-hub.js');
const V990_SRV_PATH = path.join(ROOT, 'portal', 'server', 'samyak_v990_jobs_placement_launchpad_engine.js');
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

function createMockPgPool() {
  return {
    async query(sql, params) {
      const q = String(sql || '');
      if (q.includes('FROM samyak_certificates_v751')) {
        const eid = (params && params[0]) || '';
        if (eid === '2604-21674') {
          return {
            rows: [{
              cert_uid: 'SMYK-CERT-2604-21674',
              enrolment_id: '2604-21674',
              student_name: 'Pooja Leuva',
              course: 'Full Stack Web Development',
              branch: 'RJ - Jaipur - Gopalpura',
              stage: 'VERIFIED',
              verify_url: 'https://portal.samyakinfotech.com/verify-certificate/SMYK-CERT-2604-21674'
            }]
          };
        }
        if (eid === '2604-99001') {
          return {
            rows: [{
              cert_uid: 'SMYK-CERT-2604-99001',
              enrolment_id: '2604-99001',
              student_name: 'Partner Student A',
              course: 'CAP Accounting',
              branch: 'MH - Pune - Lohegaon Partner',
              stage: 'VERIFIED',
              verify_url: 'https://portal.samyakinfotech.com/verify-certificate/SMYK-CERT-2604-99001'
            }]
          };
        }
      }
      return { rows: [] };
    }
  };
}

(async () => {
  console.log('\n=== GATE 114 (v11.8.0 ALUMNI, CAREER HEALTH, MOCK INTERVIEWS & PLACEMENTS) SUITE ===');

  const app = createMiniApp();
  const mockPool = createMockPgPool();
  const mockV700 = {
    isBrandOwnedBranchV700(b) {
      return !/partner|lohegaon/i.test(String(b || ''));
    },
    classifyViewerV700(email) {
      const em = String(email || '').toLowerCase();
      if (em === 'mmittal2000@gmail.com') return { email: em, role: 'CMD', isCmd: true, isEffectiveCmd: true, allowedBranches: [] };
      if (em === 'shital.shailendraw@gmail.com') return { email: em, role: 'PARTNER', isPartner: true, primaryBranch: 'MH - Pune - Lohegaon Partner', allowedBranches: ['MH - Pune - Lohegaon Partner'] };
      return { email: em, role: 'COUNSELOR', primaryBranch: 'RJ - Jaipur - Gopalpura', allowedBranches: ['RJ - Jaipur - Gopalpura'] };
    }
  };
  v1180.mountV1180AlumniPlacementsRoutes(app, { getPool: () => mockPool, samyakV700: mockV700 });

  // 114.1 Verified Student & Certificate Linking + Career Health Check
  const rVer = await app.invoke('GET', '/api/v1180/alumni/verify?enrolment_id=2604-21674');
  assert.strictEqual(rVer.status, 200);
  assert.strictEqual(rVer.json.profile.verified, true);
  assert.strictEqual(rVer.json.profile.cert_uid, 'SMYK-CERT-2604-21674');
  assert.strictEqual(rVer.json.profile.ownership_scope, 'BRAND_OWNED');
  assert.ok(rVer.json.career_health.score >= 20 && rVer.json.career_health.score <= 100);
  const rUnver = await app.invoke('GET', '/api/v1180/alumni/verify?enrolment_id=FAKE-ID-000');
  assert.strictEqual(rUnver.status, 404, 'Unverified random student ID must be rejected with 404');
  console.log('  [PASS] 114.1 Verified Student/Certificate Linking & Career Health Check Verified (Unverified ID Blocked 404)');

  // 114.2 1-Tap Placement Drive Apply + Mandatory DPDP Consent Gate + Idempotency + Partner Scope Lock
  const rNoDpdp = await app.invoke('POST', '/api/v1180/alumni/drives/apply', {
    drive_id: 'DRV-2026-FS-01',
    enrolment_id: '2604-21674',
    dpdp_consent: false
  });
  assert.strictEqual(rNoDpdp.status, 400);
  assert.strictEqual(rNoDpdp.json.code, 'DPDP_CONSENT_REQUIRED');

  const rApply1 = await app.invoke('POST', '/api/v1180/alumni/drives/apply', {
    drive_id: 'DRV-2026-FS-01',
    enrolment_id: '2604-21674',
    dpdp_consent: true
  });
  assert.strictEqual(rApply1.status, 200);
  assert.strictEqual(rApply1.json.application.dpdp_consent_verified, true);
  assert.strictEqual(rApply1.json.application.stage, 'APPLIED');

  const rApply2 = await app.invoke('POST', '/api/v1180/alumni/drives/apply', {
    drive_id: 'DRV-2026-FS-01',
    enrolment_id: '2604-21674',
    dpdp_consent: true
  });
  assert.strictEqual(rApply2.status, 200);
  assert.strictEqual(rApply2.json.idempotent, true, 'Repeat 1-tap apply must be idempotent');

  // Partner graduate blocked from BRAND_OWNED_ONLY drive
  const rPrtScopeBlock = await app.invoke('POST', '/api/v1180/alumni/drives/apply', {
    drive_id: 'DRV-2026-DM-04',
    enrolment_id: '2604-99001',
    dpdp_consent: true
  });
  assert.strictEqual(rPrtScopeBlock.status, 403);
  assert.strictEqual(rPrtScopeBlock.json.code, 'SCOPE_ISOLATION_LOCK');
  console.log('  [PASS] 114.2 1-Tap Drive Apply Enforces DPDP Consent (400), Idempotency & Partner/Brand-Owned Scope Lock (403)');

  // 114.3 Tracker Strict RBAC Isolation (Partner sees ZERO Brand-Owned Student Applications)
  const rTrkPrt = await app.invoke('GET', '/api/v1180/alumni/tracker?email=shital.shailendraw@gmail.com');
  assert.strictEqual(rTrkPrt.status, 200);
  assert.strictEqual(rTrkPrt.json.scope, 'PARTNER_OWN_CENTER_ONLY');
  assert.strictEqual(rTrkPrt.json.applications.length, 0, 'Partner must see ZERO Brand-Owned applications');

  const rTrkSelf = await app.invoke('GET', '/api/v1180/alumni/tracker?enrolment_id=2604-21674');
  assert.strictEqual(rTrkSelf.status, 200);
  assert.strictEqual(rTrkSelf.json.applications.length, 1);
  console.log('  [PASS] 114.3 Live Shortlist Tracker Enforces Strict Partner vs. Brand-Owned Isolation (Zero Data Leaks)');

  // 114.4 Alumni Career Buddy AI Mock Interview & Resume/LinkedIn Coach + Brand Legal Compliance
  const rMock = await app.invoke('POST', '/api/v1180/alumni/buddy/mock-interview', {
    enrolment_id: '2604-21674',
    course_completed: 'Full Stack Web Development',
    interview_mode: 'MIXED',
    question_index: 0,
    candidate_answer: 'First I designed the PostgreSQL indexes and REST API pagination, then I verified response latency under 80ms so the project scaled cleanly.'
  });
  assert.strictEqual(rMock.status, 200);
  assert.ok(rMock.json.mock.evaluation && rMock.json.mock.evaluation.score_pct >= 60);
  const rResume = await app.invoke('POST', '/api/v1180/alumni/buddy/resume-coach', {
    student_name: 'Pooja Leuva',
    course_completed: 'Full Stack Web Development',
    cert_uid: 'SMYK-CERT-2604-21674',
    raw_experience: 'Built full-stack billing portal with free demo class and 100% job guarantee'
  });
  assert.strictEqual(rResume.status, 200);
  const combinedText = JSON.stringify({ mock: rMock.json, resume: rResume.json, status: await app.invoke('GET', '/api/v1180/alumni/status') });
  assert.ok(!v1180.FORBIDDEN_PROMISE_RE_V1180.test(combinedText), 'Zero Demo / Trial Class / Guaranteed-Job promises permitted');
  assert.ok(rResume.json.coach.verify_certificate_link.includes('SMYK-CERT-2604-21674'));
  console.log('  [PASS] 114.4 Alumni Career Buddy Mock Interview, Resume Coach & Zero Demo/Job-Guarantee Sanitizer Verified');

  // 114.5 Mobile-First Hub Mounted on jobs.samyakinfotech.com & Portal SSR (44px+ Tap Targets & 3 Themes)
  const hubUi = fs.readFileSync(HUB_UI_PATH, 'utf8');
  const v990Srv = fs.readFileSync(V990_SRV_PATH, 'utf8');
  const ssr = fs.readFileSync(SSR_PATH, 'utf8');
  assert.ok(hubUi.includes('min-height: 44px') && hubUi.includes('data-v1180-theme="night"') && hubUi.includes('data-v1180-theme="eyecare"'), 'Hub UI must support 44px+ tap targets & Day/Night/Eye-Care themes');
  assert.ok(!v1180.FORBIDDEN_PROMISE_RE_V1180.test(hubUi), 'Hub UI must contain zero Demo/Trial/Guaranteed-Job phrases');
  assert.ok(v990Srv.includes("p.startsWith('/api/v1180/alumni/')") && v990Srv.includes('samyak-v1180-alumni-placements-hub.js?v=11800'), 'jobs.samyakinfotech.com subdomain router must allowlist & mount v11.8.0 Hub');
  assert.ok(ssr.includes('samyak-v1180-alumni-placements-hub.js?v=11800'), 'Portal SSR must mount v11.8.0 Hub');
  console.log('  [PASS] 114.5 Mobile-First 44px+ UI, 3 Themes & jobs.samyakinfotech.com Subdomain Mount Verified');

  console.log('\nALL 5 GATE 114 (v11.8.0 ALUMNI, CAREER HEALTH, MOCK INTERVIEWS & PLACEMENTS) CHECKS PASSED!\n');
})().catch((err) => {
  console.error('\n[FAIL] Gate 114 failed:', err);
  process.exit(1);
});
