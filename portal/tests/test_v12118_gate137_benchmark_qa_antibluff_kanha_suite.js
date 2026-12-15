'use strict';
/**
 * GATE 137 (v12.1.18) REGRESSION SUITE
 * Covers:
 *  137.1 Slim Below-Menu Green Benchmark Bar API (7-Day Best Peer, Strict Anonymization — Zero Peer Names/Branches/Branch Counts)
 *  137.2 Academic QA Studio (Transcript QA Eval, Micro-Syllabus Tracker & Smart Faculty Match) + Full-Page Workspace (Pages-Not-Popups)
 *  137.3 CMD Staff Net-Worth / ROI Matrix (CMD=200 + CSV Export, Non-CMD & View-As=403)
 *  137.4 Encouraging Staff Coach Pulse + Tunable Benchmarks (GET=200, CMD Write=200, Non-CMD/View-As Write=403)
 *  137.5 Deterministic Anti-Bluff Detector (CMD=200, Non-CMD=403, Persist Action) + 5-Horizon Trends (7d/30d/90d/6m/1y)
 *  137.6 Role "3 Numbers + 3 Actions" Pulse (CMD vs Counselor View-As Privacy Firewall — Zero Branch Counts/HO Jargon) & Kanha Live Hinglish Q&A
 */
const assert = require('assert');
const fs = require('fs');
const http = require('http');
const path = require('path');
const express = require('express');

const samyakV700 = require('../server/samyak_v700_apple_os_engine');
const rulesEng = require('../server/samyak_v1098_rules_policy_control_center_engine');
const acadEng = require('../server/samyak_v1090_academic_intelligence_net_worth_engine');
const coachEng = require('../server/samyak_v1150_dual_pnl_coach_engine');
const trendsEng = require('../server/samyak_v1170_accountability_antibluff_trends_engine');
const brainEng = require('../server/samyak_v1110_samyak_brain_mv_engine');
const kanhaEng = require('../server/samyak_v12115_privacy_firewall_and_kanha_engine');

function reqJson(port, method, reqPath, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const req = http.request({
      hostname: '127.0.0.1',
      port,
      path: reqPath,
      method,
      headers: Object.assign(
        { 'Content-Type': 'application/json' },
        data ? { 'Content-Length': Buffer.byteLength(data) } : {},
        headers
      )
    }, (res) => {
      let buf = '';
      res.on('data', (c) => { buf += c; });
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(buf); } catch (_e) {}
        resolve({ status: res.statusCode, text: buf, json });
      });
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

(async () => {
  console.log('\n=== GATE 137 (v12.1.18 BENCHMARK BAR, ACADEMIC QA, CMD ROI, COACH, ANTI-BLUFF, 5-HORIZON TRENDS & KANHA HINGLISH) ===');

  const app = express();
  app.use(express.json());
  // v12.1.51 (Gate 169): Kanha routes require a verified session. In production the v12.1.33 cookie
  // middleware sets req.samyakVerifiedEmail; this in-process app simulates exactly that via a test header
  // (a ?email= query alone is no longer trusted).
  app.use((req, _res, next) => { const v = req.headers['x-g137-verified-session']; if (v) req.samyakVerifiedEmail = String(v); next(); });
  const deps = {
    getPool: () => null,
    samyakV700,
    samyakV1098Rules: rulesEng,
    samyakV1170Accountability: trendsEng,
    samyakV1110Brain: brainEng,
    samyakV1090Academics: acadEng
  };
  rulesEng.mountV1098RulesControlCenterRoutes(app, deps);
  acadEng.mountV1090AcademicIntelligenceRoutes(app, deps);
  coachEng.mountV1150DualPnlCoachRoutes(app, deps);
  trendsEng.mountV1170AccountabilityTrendsRoutes(app, deps);
  brainEng.mountV1110SamyakBrainRoutes(app, deps);
  kanhaEng.mountV12115PrivacyFirewallAndKanhaRoutes(app, deps);

  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const port = server.address().port;

  try {
    // 137.1 Slim Below-Menu Green Benchmark Bar API & UI Contracts
    const rBench = await reqJson(port, 'GET', '/api/v12118/efficiency-benchmark?email=rakhi.samyakjaipur@gmail.com');
    assert.strictEqual(rBench.status, 200);
    assert.strictEqual(rBench.json.ok, true);
    assert.strictEqual(typeof rBench.json.userScorePct, 'number');
    assert.strictEqual(typeof rBench.json.greenTargetPct, 'number');
    assert.ok(rBench.json.greenTargetPct >= 50 && rBench.json.greenTargetPct <= 100);
    // Strict anonymization: zero peer names, peer branch names, or branch counts
    const benchStr = JSON.stringify(rBench.json);
    assert.ok(!/peerName|peerBranch|Brand-Owned|27 Centers|160/i.test(benchStr), 'Benchmark API must never leak peer names or branch counts');

    const brainUiSrc = fs.readFileSync(path.join(__dirname, '../public/portal-cdn/v260/samyak-v1110-samyak-brain-ui.js'), 'utf8');
    assert.ok(brainUiSrc.includes('smyk12118GreenBenchmarkBar'), 'Green Benchmark Bar DOM ID missing');
    assert.ok(
      (brainUiSrc.includes('smyk12120-morpankh-ptr') && brainUiSrc.includes('smyk12120-green-tick'))
      || (brainUiSrc.includes('▲ You:') && brainUiSrc.includes('🎯 Green:')),
      'Pointer and Green target flag missing'
    );
    console.log('  [PASS] 137.1 Slim Below-Menu Green Benchmark Bar API (Strict Anonymization) & UI Markers Verified');

    // 137.2 Academic QA Studio (Transcript QA, Micro-Syllabus, Faculty Match) + Full-Page Workspace
    const rQaEmpty = await reqJson(port, 'GET', '/api/v1090/academic-qa?email=mmittal2000@gmail.com');
    assert.strictEqual(rQaEmpty.status, 200);
    assert.strictEqual(rQaEmpty.json.emptyState, true, 'Empty state must be true when 0 records exist (zero fake rows)');

    const rQaEval = await reqJson(port, 'POST', '/api/v1090/academic-qa/evaluate?email=mmittal2000@gmail.com', {
      email: 'mmittal2000@gmail.com',
      batch_id: 'BAT-G137-01',
      branch: 'RJ - Jaipur - Gopalpura',
      faculty_name: 'Rahul Sharma',
      course_name: 'Python & Data Science',
      transcript_text: 'Today first we covered Python variables, data types, functions, NumPy arrays and Pandas DataFrames with live practical examples. Any doubts?'
    });
    assert.strictEqual(rQaEval.status, 200);
    assert.strictEqual(rQaEval.json.ok, true);
    assert.ok(Number(rQaEval.json.evaluation.syllabus_coverage_pct) > 0);
    assert.ok(Number(rQaEval.json.evaluation.clarity_score) >= 5);
    assert.ok(String(rQaEval.json.evaluation.faculty_action_tip || '').length > 10);

    const rSyl = await reqJson(port, 'GET', '/api/v1090/micro-syllabus?email=mmittal2000@gmail.com&batch_id=BAT-G137-01&course_name=Python');
    assert.strictEqual(rSyl.status, 200);
    assert.ok(rSyl.json.topics.length >= 4);
    const rSylTick = await reqJson(port, 'POST', '/api/v1090/micro-syllabus?email=mmittal2000@gmail.com', {
      email: 'mmittal2000@gmail.com', batch_id: 'BAT-G137-01', topic_index: 1, status: 'COMPLETED'
    });
    assert.strictEqual(rSylTick.status, 200);
    assert.ok(rSylTick.json.completedTopics >= 1);

    const rMatch = await reqJson(port, 'GET', '/api/v1090/faculty-match?email=mmittal2000@gmail.com&course=Python');
    assert.strictEqual(rMatch.status, 200);
    assert.strictEqual(rMatch.json.ok, true);

    const acadUiSrc = fs.readFileSync(path.join(__dirname, '../public/portal-cdn/v260/samyak-v1090-academic-intelligence.js'), 'utf8');
    assert.ok(acadUiSrc.includes('smyk1090FullPageWorkspace') && !acadUiSrc.includes('position:fixed'), 'Academic QA must render as full-page workspace (Pages-Not-Popups)');
    console.log('  [PASS] 137.2 Academic QA (Transcript Eval, Micro-Syllabus 1-Click Tick, Faculty Match) & Full-Page UI Verified');

    // 137.3 CMD Staff Net-Worth / ROI Matrix Strict 403 Firewall & CSV Export
    const rRoiCmd = await reqJson(port, 'GET', '/api/v1090/cmd-staff-roi?email=mmittal2000@gmail.com');
    assert.strictEqual(rRoiCmd.status, 200);
    assert.strictEqual(rRoiCmd.json.ok, true);
    const rRoiCsv = await reqJson(port, 'GET', '/api/v1090/cmd-staff-roi?email=mmittal2000@gmail.com&format=csv');
    assert.strictEqual(rRoiCsv.status, 200);
    assert.ok(rRoiCsv.text.includes('ROI Multiple (x)'));
    const rRoiCounselor = await reqJson(port, 'GET', '/api/v1090/cmd-staff-roi?email=rakhi.samyakjaipur@gmail.com');
    assert.strictEqual(rRoiCounselor.status, 403, 'Counselor must get 403 on CMD Staff ROI Matrix');
    const rRoiViewAs = await reqJson(port, 'GET', '/api/v1090/cmd-staff-roi?email=mmittal2000@gmail.com&realEmail=mmittal2000@gmail.com&viewAsRole=COUNSELOR');
    assert.strictEqual(rRoiViewAs.status, 403, 'CMD in View As must get 403 on CMD Staff ROI Matrix');
    console.log('  [PASS] 137.3 CMD Staff Net-Worth / ROI Matrix (CMD=200+CSV, Non-CMD=403, View-As=403) Verified');

    // 137.4 Encouraging Staff Coach Pulse + Tunable Benchmarks (RBAC + Live Propagation)
    const rCoach = await reqJson(port, 'GET', '/api/v1150/coach-pulse?email=rakhi.samyakjaipur@gmail.com');
    assert.strictEqual(rCoach.status, 200);
    assert.ok(String(rCoach.json.winLine || '').length > 10 && String(rCoach.json.nextFocusLine || '').length > 10);

    const rBmGet = await reqJson(port, 'GET', '/api/v1098/rules/benchmarks?email=mmittal2000@gmail.com');
    assert.strictEqual(rBmGet.status, 200);
    assert.strictEqual(rBmGet.json.canEdit, true);

    const rBmNonCmd = await reqJson(port, 'POST', '/api/v1098/rules/benchmarks?email=rakhi.samyakjaipur@gmail.com', {
      email: 'rakhi.samyakjaipur@gmail.com', benchmarks: { hot_lead_sla_mins: 20 }
    });
    assert.strictEqual(rBmNonCmd.status, 403, 'Non-CMD counselor must get 403 on benchmark write');

    const rBmViewAs = await reqJson(port, 'POST', '/api/v1098/rules/benchmarks?email=mmittal2000@gmail.com&viewAsRole=COUNSELOR', {
      email: 'mmittal2000@gmail.com', viewAsRole: 'COUNSELOR', benchmarks: { hot_lead_sla_mins: 20 }
    });
    assert.strictEqual(rBmViewAs.status, 403, 'CMD in View As must get 403 on benchmark write');

    const rBmCmdSave = await reqJson(port, 'POST', '/api/v1098/rules/benchmarks?email=mmittal2000@gmail.com', {
      email: 'mmittal2000@gmail.com', benchmarks: { hot_lead_sla_mins: 15, green_efficiency_floor_pct: 82 }
    });
    assert.strictEqual(rBmCmdSave.status, 200);
    assert.strictEqual(rBmCmdSave.json.benchmarks.green_efficiency_floor_pct, 82);
    console.log('  [PASS] 137.4 Encouraging Staff Coach Pulse & Tunable Benchmarks (CMD=200, Non-CMD/View-As=403) Verified');

    // 137.5 Deterministic Anti-Bluff Detector + 5-Horizon Trends (7d/30d/90d/6m/1y)
    const rAbCmd = await reqJson(port, 'GET', '/api/v1170/anti-bluff?email=mmittal2000@gmail.com');
    assert.strictEqual(rAbCmd.status, 200);
    assert.strictEqual(rAbCmd.json.ok, true);
    const rAbCounselor = await reqJson(port, 'GET', '/api/v1170/anti-bluff?email=rakhi.samyakjaipur@gmail.com');
    assert.strictEqual(rAbCounselor.status, 403, 'Counselor must get 403 on Anti-Bluff review desk');
    const rAbAct = await reqJson(port, 'POST', '/api/v1170/anti-bluff/AB-TEST-1/action?email=mmittal2000@gmail.com', {
      email: 'mmittal2000@gmail.com', action: 'MARK_REVIEWED', note: 'Checked with branch head'
    });
    assert.strictEqual(rAbAct.status, 200);
    assert.strictEqual(rAbAct.json.review.action_status, 'MARK_REVIEWED');

    for (const hz of ['7d', '30d', '90d', '6m', '1y']) {
      const rTr = await reqJson(port, 'GET', `/api/v1170/trends?email=mmittal2000@gmail.com&horizon=${hz}`);
      assert.strictEqual(rTr.status, 200);
      assert.strictEqual(rTr.json.horizon, hz);
      assert.ok(Array.isArray(rTr.json.series));
    }
    const trendsUiSrc = fs.readFileSync(path.join(__dirname, '../public/portal-cdn/v260/samyak-v1170-accountability-trends.js'), 'utf8');
    assert.ok(trendsUiSrc.includes('smyk1170FullPageWorkspace') && trendsUiSrc.includes('smyk1170FiveHorizonSvg'), '5-Horizon Trends full-page SVG workspace missing');
    console.log('  [PASS] 137.5 Deterministic Anti-Bluff Detector (RBAC + Actions) & All 5-Horizon Trends (7d–1y) Verified');

    // 137.6 Role "3 Numbers + 3 Actions" Pulse (Zero Privacy Leakage) & Kanha Live Hinglish Q&A
    const rPulseCmd = await reqJson(port, 'GET', '/api/v1110/role-pulse?email=mmittal2000@gmail.com');
    assert.strictEqual(rPulseCmd.status, 200);
    assert.strictEqual(rPulseCmd.json.numbers.length, 3);
    assert.strictEqual(rPulseCmd.json.actions.length, 3);

    const rPulseViewAs = await reqJson(port, 'GET', '/api/v1110/role-pulse?email=mmittal2000@gmail.com&realEmail=mmittal2000@gmail.com&viewAsRole=COUNSELOR');
    assert.strictEqual(rPulseViewAs.status, 200);
    const vaStr = JSON.stringify(rPulseViewAs.json);
    assert.ok(!/\b(27|28|34|93|160)\s*(Hubs?|Centers?|Branches)\b|Brand-Owned|Arpita|\bJV\b/i.test(vaStr), 'View-As Counselor Role Pulse leaked branch count or HO term: ' + vaStr);

    const rPulsePartner = await reqJson(port, 'GET', '/api/v1110/role-pulse?email=shital.shailendraw@gmail.com');
    assert.strictEqual(rPulsePartner.status, 200);
    assert.strictEqual(rPulsePartner.json.unifiedPartnerView, true);
    assert.ok(!/Brand-Owned|Partner Center|\b27\b|\b93\b|\b160\b/i.test(JSON.stringify(rPulsePartner.json)), 'Partner Role Pulse leaked HO jargon or branch count');

    const rKanhaToday = await reqJson(port, 'POST', '/api/v12115/kanha/ask?email=mmittal2000@gmail.com', {
      email: 'mmittal2000@gmail.com', question: 'Aaj kitna collection hua?'
    }, { 'x-g137-verified-session': 'mmittal2000@gmail.com' });
    assert.strictEqual(rKanhaToday.status, 200);
    assert.strictEqual(rKanhaToday.json.language, 'hinglish');
    assert.strictEqual(rKanhaToday.json.intent, 'TODAY_COLLECTION');
    assert.ok(rKanhaToday.json.reply.includes('₹'), 'Kanha reply must include exact ₹ figure');

    const rKanhaVa = await reqJson(port, 'POST', '/api/v12115/kanha/ask?email=mmittal2000@gmail.com&viewAsRole=COUNSELOR', {
      email: 'mmittal2000@gmail.com', realEmail: 'mmittal2000@gmail.com', viewAsRole: 'COUNSELOR', question: 'Is mahine ka collection kitna bacha?'
    }, { 'x-g137-verified-session': 'mmittal2000@gmail.com' });
    // v12.1.51: the same call without a verified session is refused
    const rKanhaAnon = await reqJson(port, 'POST', '/api/v12115/kanha/ask?email=mmittal2000@gmail.com', { question: 'Aaj kitna collection hua?' });
    assert.strictEqual(rKanhaAnon.status, 401, 'Kanha must refuse an unverified ?email= identity');
    assert.strictEqual(rKanhaVa.status, 200);
    assert.ok(!/Brand-Owned|27 Hubs|160 Branches|Arpita/i.test(rKanhaVa.json.reply), 'Kanha View-As reply leaked privacy-restricted text');
    console.log('  [PASS] 137.6 Role "3 Numbers + 3 Actions" (Zero Privacy Leakage) & Kanha Live Hinglish Q&A Verified');

    console.log('\nALL GATE 137 (v12.1.18 CAPSTONE) CHECKS PASSED!\n');
  } finally {
    server.close();
  }
})().catch((err) => {
  console.error('\n[FAIL] Gate 137 failed:', err);
  process.exit(1);
});
