'use strict';
/**
 * Gate 132 (v12.1.13 Final Capstone) — Dead CDN Purge, Universal Click-Outside & Esc,
 * Truly Live Animated 3D Ask Muse (4 Working Skins + Bottom Tabs + 2-Way Voice),
 * Live Role-Scoped /api/v12113/muse/diagnose (5 Scenarios + 403 Firewall), & In-Ticket Mic Dictation
 */
const assert = require('assert');
const fs = require('fs');
const http = require('http');
const path = require('path');
const express = require('express');

const diagnoseEngine = require('../server/samyak_v12113_muse_diagnose_engine');

const ROOT = path.resolve(__dirname, '..', '..');

function reqJson(port, method, urlPath, bodyObj = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const payload = bodyObj ? Buffer.from(JSON.stringify(bodyObj), 'utf8') : null;
    const req = http.request({
      host: '127.0.0.1',
      port,
      method,
      path: urlPath,
      headers: Object.assign(
        payload ? { 'Content-Type': 'application/json', 'Content-Length': String(payload.length) } : {},
        headers
      )
    }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        let json = null;
        try { json = JSON.parse(text); } catch (_e) {}
        resolve({ status: res.statusCode, text, json });
      });
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

(async function runGate132() {
  console.log('=== Gate 132 (v12.1.13 Capstone: Purge, Click-Outside, Live 3D Muse, Diagnose & Mic) ===');

  // 1. Dead CDN Purge & Boot Script Reduction (25 -> 17 eager <script> tags)
  const cdnDir = path.join(ROOT, 'portal/public/portal-cdn/v260');
  const purgedFiles = [
    'franchise-onboarding.v480.css',
    'joyful-ownership.v470.css',
    'samyak-hr-onboarding-v473.css',
    'samyak-v1040-verified-ux-access.css',
    'samyak-v1210-risk-shield-telemetry.js',
    'samyak-v1215-cert-forms-settlement-hisab.js'
  ];
  for (const f of purgedFiles) {
    assert(!fs.existsSync(path.join(cdnDir, f)), `Dead CDN file must be deleted: ${f}`);
  }
  const ssr = fs.readFileSync(path.join(ROOT, 'portal/server/mumbai_v34_hybrid_engine.js'), 'utf8');
  const eagerScripts = [...ssr.matchAll(/<script[^>]+src="([^"]+)"/g)].map((m) => m[1]);
  const lazyMetas = [...ssr.matchAll(/<meta name="samyak-lazy-module"[^>]+>/g)];
  assert(eagerScripts.length <= 18, `Boot eager <script> count must be reduced (<=18), got ${eagerScripts.length}`);
  assert(lazyMetas.length >= 8, `Expected >=8 lazy secondary modules, got ${lazyMetas.length}`);
  assert(!ssr.includes('samyak-v900-buddy-academy-onboarding-pulse.css'), 'Legacy v900 buddy CSS must be unplugged from SSR');
  console.log(`  [PASS] 132.1 Dead CDN Purge verified (6 files deleted, boot <script> 25 -> ${eagerScripts.length}, ${lazyMetas.length} lazy modules)`);

  // 2. Live /api/v12113/muse/diagnose across all 5 scenarios + cross-branch 403 wall
  const fakePool = {
    async query(sql, params) {
      const id = String((params && params[0]) || '').trim();
      if (id !== '2604-21674') return { rows: [] };
      if (/FROM admissions/i.test(sql)) {
        return {
          rows: [{
            enrollment_id: '2604-21674',
            branch_code: 'GJ - Vadodara - Alkapuri',
            student_name: 'Pooja Leuva',
            course_name: 'Full Stack Web Development',
            gross_booked_fee: 26000,
            discount_amount: 2000,
            net_payable_fee: 24000,
            total_paid: 24000,
            balance_due: 0,
            status: 'Active'
          }]
        };
      }
      if (/FROM fee_receipts/i.test(sql)) {
        return { rows: [{ receipt_no: 'RCPT-855', receipt_type: 'NEW', payment_mode: 'UPI', amount: 24000, receipt_date: '2026-04-12', branch_code: 'GJ - Vadodara - Alkapuri' }] };
      }
      if (/FROM mumbai_certificates_v34/i.test(sql)) {
        return { rows: [{ cert_uid: 'SMYK_855_2604-21674', sheet_key: 'SMYK_CERT', row_number: 855, queue_stage: 'BranchApproved', enrollment_id: '2604-21674', full_name: 'Pooja Leuva', cert_course: 'Full Stack Web Development', branch: 'GJ - Vadodara - Alkapuri', branch_canon: 'GJ - Vadodara - Alkapuri', row_json: {} }] };
      }
      return { rows: [] };
    }
  };
  const fakeV700 = {
    classifyViewerAccessV700(email) {
      if (email === 'mmittal2000@gmail.com') return { email, role: 'CMD', isCmd: true, canViewAllBranches: true, allowedBranches: ['ALL'] };
      return { email, role: 'Counselor', isCmd: false, isSubAdmin: false, canViewAllBranches: false, allowedBranches: ['RJ - Jaipur - Pratap Nagar'] };
    }
  };

  const app = express();
  app.use(express.json());
  diagnoseEngine.mountV12113MuseDiagnoseRoutes(app, { getPool: () => fakePool, samyakV700: fakeV700 });
  const srv = await new Promise((r) => { const s = app.listen(0, '127.0.0.1', () => r(s)); });
  const port = srv.address().port;

  try {
    // 5A: Branch Closed/Reopened (CMD gets Studio navigate; Counselor gets 1-tap pre-filled Admins ticket)
    const rBrCmd = await reqJson(port, 'POST', '/api/v12113/muse/diagnose', { email: 'mmittal2000@gmail.com', query: 'Jaipur Bagru branch mark closed or working' });
    assert.strictEqual(rBrCmd.status, 200);
    assert.strictEqual(rBrCmd.json.scenario, 'BRANCH_CLOSED_REOPENED');
    assert.strictEqual(rBrCmd.json.actions[0].type, 'navigate');

    const rBrCns = await reqJson(port, 'POST', '/api/v12113/muse/diagnose', { email: 'rakhi.sharma.samyak@gmail.com', query: 'Jaipur Bagru branch mark closed' });
    assert.strictEqual(rBrCns.status, 200);
    assert.strictEqual(rBrCns.json.actions[0].type, 'ticket');

    // 5B: Due Fee Screenshot in Someone Else's Name / Split Payment
    const rSplit = await reqJson(port, 'POST', '/api/v12113/muse/diagnose', { email: 'rakhi.sharma.samyak@gmail.com', query: 'Due fee screenshot in someone else name father UPI split payment' });
    assert.strictEqual(rSplit.status, 200);
    assert.strictEqual(rSplit.json.scenario, 'DUE_SCREENSHOT_SPLIT_PAYMENT');
    assert(rSplit.json.answer.includes('Razorpay') && rSplit.json.actions[0].subTab === 'DUE_FEE');

    // 5C: Certificate Missing / Status for 2604-21674 (CMD -> 200 BranchApproved ₹0 due; Jaipur Counselor -> 403 Cross-Branch!)
    const rCertCmd = await reqJson(port, 'POST', '/api/v12113/muse/diagnose', { email: 'mmittal2000@gmail.com', query: 'Certificate missing for 2604-21674' });
    assert.strictEqual(rCertCmd.status, 200);
    assert.strictEqual(rCertCmd.json.scenario, 'CERTIFICATE_STATUS');
    assert(rCertCmd.json.answer.includes('Pooja Leuva') && rCertCmd.json.answer.includes('BranchApproved') && rCertCmd.json.liveData.pendingDue === 0);

    const rCert403 = await reqJson(port, 'POST', '/api/v12113/muse/diagnose', { email: 'rakhi.sharma.samyak@gmail.com', query: 'Certificate missing for 2604-21674' });
    assert.strictEqual(rCert403.status, 403, 'Cross-branch counselor lookup MUST return 403');
    assert(!rCert403.text.includes('Pooja Leuva'), '403 response MUST NOT leak student name');

    // 5D: Pending Fee Mismatch
    const rFeeCmd = await reqJson(port, 'POST', '/api/v12113/muse/diagnose', { email: 'mmittal2000@gmail.com', query: 'Pending fee mismatch should be 6000 showing 5000 for 2604-21674' });
    assert.strictEqual(rFeeCmd.status, 200);
    assert.strictEqual(rFeeCmd.json.scenario, 'PENDING_FEE_MISMATCH');
    assert(rFeeCmd.json.answer.includes('24,000') && rFeeCmd.json.actions[0].subTab === 'CORRECTION');

    // 5E: Hiring Manager Missing Opening
    const rHire = await reqJson(port, 'POST', '/api/v12113/muse/diagnose', { email: 'rakhi.sharma.samyak@gmail.com', query: 'Hiring manager missing opening for trainer' });
    assert.strictEqual(rHire.status, 200);
    assert.strictEqual(rHire.json.scenario, 'HIRING_MISSING_OPENING');
    assert(rHire.json.actions.some((a) => a.type === 'ticket'));

    console.log('  [PASS] 132.2 Live /api/v12113/muse/diagnose verified across all 5 scenarios + cross-branch 403 firewall');
  } finally {
    await new Promise((r) => srv.close(r));
  }

  // 3. Source-level checks for Animated 3D Muse, Bottom Tabs, Click-Outside Controller & In-Ticket Mic
  const museJs = fs.readFileSync(path.join(cdnDir, 'samyak_muse_companion_v1080.js'), 'utf8');
  const polishJs = fs.readFileSync(path.join(cdnDir, 'samyak-v12111-subtab-isolation-polish.js'), 'utf8');
  const tktJs = fs.readFileSync(path.join(cdnDir, 'samyak-v1219-helpdesk-tickets.js'), 'utf8');

  assert(!museJs.includes('<img src="/portal-cdn/v260/muse-3d.webp'), 'Static <img> override must be removed so 3D SVG skins animate live');
  assert(museJs.includes('data-muse-bottom-tabs="1"') && museJs.includes('smyk-muse-wave-arm') && museJs.includes('smyk-muse-talk-mouth'), 'Muse must have bottom tabs + live wave/talk animations');
  assert(museJs.includes('/api/v12113/muse/diagnose') && museJs.includes('startMuseVoiceInputV12113'), 'Muse must wire live diagnose API + 2-way voice');
  assert(polishJs.includes('SamyakOverlayControllerV12113') && polishJs.includes('closeOpenOverlaysOnOutsideClickV12113') && polishJs.includes('closeOpenOverlaysOnEscapeV12113'), 'Universal Click-Outside & Esc controller must exist');
  assert(tktJs.includes('smyk1219VoiceMicBtn') && tktJs.includes('🎤 Speak Issue') && tktJs.includes('⏹ Stop Recording') && tktJs.includes('SpeechRecognition') && !tktJs.includes('smyk1219VoiceLangBtn') && !tktJs.includes('🇬🇧'), 'In-ticket 🎤 Speak Issue continuous Hinglish dictation (zero EN/HI toggle) must be wired');
  console.log('  [PASS] 132.3 Live 3D Muse, Bottom Tabs, Universal Click-Outside + Esc & In-Ticket Mic verified');

  console.log('\nGate 132 Node Suite PASSED (3/3 groups).');
})().catch((err) => {
  console.error('Gate 132 FAILED:', err);
  process.exit(1);
});
