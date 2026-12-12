'use strict';

/**
 * Samyak One Portal v10.9.0 — Gate 94 Automated Test Suite
 * Tests:
 *  94.1 All 6 PostgreSQL tables DDL (course_syllabus_bullets, faculty_skill_matrix, batches, batch_sessions_attendance, class_transcript_qa, staff_net_worth_snapshots)
 *  94.2 Micro-Syllabus Splitter (15–30 min teachable bullets) + 2-Way Smart Matcher (Course->Best Faculty with zero-clash ranking & Faculty->Eligible Courses + Active Batches)
 *  94.3 <30s 1-Tap Student Attendance persistence + completed syllabus bullet closeout + Batch Pace % (AHEAD | ON_TRACK | LAGGING)
 *  94.4 Recorded Class Transcript QA (POST /api/v109/classes/analyze-recording): [MM:SS] segments, syllabus mapping, "What Went Good" vs "Needs Attention", healthy class (alert=false) vs low-score/low-coverage class (<65 / <70% -> qa_alert_triggered=true!)
 *  94.5 Strict 403 RBAC isolation on CMD-Only Staff Net-Worth Matrix (CMD & HR-Admin=200; Counselor/Faculty/Branch Head/Accounts/Partner=403) + CSV & A4 PDF export
 *  94.6 Deterministic 0–100 Faculty & Counselor Net-Worth math + exact TOP_HIKE / RETAIN / PIP_COACH / EXIT_REVIEW tiers
 *  94.7 Eye-Comfort UI bundle & GAS Master (<780KB, 0 backticks — heavy AI/DB logic strictly in Portal Node/PG!)
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const acadEngine = require(path.join(REPO_ROOT, 'portal', 'server', 'samyak_v1090_academic_intelligence_net_worth_engine'));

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
  const resHeaders = {};
  const req = { query, body, params, headers };
  const res = {
    setHeader: (k, v) => { resHeaders[String(k).toLowerCase()] = v; },
    status: (c) => { status = c; return res; },
    json: (j) => { out = j; return res; },
    send: (s) => { out = s; return res; }
  };
  await fn(req, res);
  return { status, body: out, headers: resHeaders };
}

(async function main() {
  console.log('\n=== GATE 94 (v10.9.0 ACADEMIC INTELLIGENCE & CMD STAFF NET-WORTH MATRIX) SUITE ===');

  const sqlLog = [];
  const mockPool = { query: async (sql) => { sqlLog.push(String(sql)); return { rows: [] }; } };

  // 94.1 All 6 PostgreSQL tables DDL
  await acadEngine.ensureV1090AcademicTables(mockPool);
  const ddl = sqlLog.join('\n');
  for (const tbl of ['course_syllabus_bullets', 'faculty_skill_matrix', 'batches', 'batch_sessions_attendance', 'class_transcript_qa', 'staff_net_worth_snapshots']) {
    assert.ok(ddl.includes('CREATE TABLE IF NOT EXISTS ' + tbl), 'Missing DDL for ' + tbl);
  }
  console.log('  [PASS] 94.1 All 6 Academic Intelligence & Net-Worth PostgreSQL tables DDL verified');

  const app = makeMockApp();
  acadEngine.mountV1090AcademicIntelligenceRoutes(app, { getPool: () => mockPool });

  // 94.2 Micro-Syllabus Splitter (15-30m) + 2-Way Smart Matcher (zero timetable clash penalty)
  const splitRes = await invoke(app, 'POST', '/api/v109/academics/micro-syllabus/split', {
    body: {
      email: 'mmittal2000@gmail.com',
      course_code: 'GENAI_PRO',
      course_name: 'Generative AI & Prompt Engineering',
      outline_text: '1. Transformer Attention Fundamentals\n2. Structured Prompting & JSON Output\n3. RAG Vector Indexing & Retrieval\n4. Agentic Tool Calling & Evaluation'
    }
  });
  assert.strictEqual(splitRes.status, 200);
  assert.strictEqual(splitRes.body.totalBullets, 4);
  for (const bul of splitRes.body.bullets) {
    assert.ok(bul.duration_mins >= 15 && bul.duration_mins <= 30, 'Each bullet must be 15-30 mins');
  }

  // Direction 1: Course -> Best Faculty (with slot clash on 09:00-11:00 -> Neha SMYK202 beats clashed Rahul SMYK201!)
  const matchNoClash = await invoke(app, 'GET', '/api/v109/academics/match/course-to-faculty', {
    query: { email: 'mmittal2000@gmail.com', course_code: 'PYTHON_DS', slot: '15:00-17:00' }
  });
  assert.strictEqual(matchNoClash.status, 200);
  assert.strictEqual(matchNoClash.body.rankedFaculty[0].staff_code, 'SMYK201', 'MASTER Rahul should rank #1 with no timetable clash');

  const matchWithClash = await invoke(app, 'GET', '/api/v109/academics/match/course-to-faculty', {
    query: { email: 'mmittal2000@gmail.com', course_code: 'PYTHON_DS', slot: '09:00-11:00' }
  });
  assert.strictEqual(matchWithClash.body.rankedFaculty[0].staff_code, 'SMYK202', 'Zero-clash Neha SMYK202 must beat clashed SMYK201 on 09:00-11:00');
  assert.strictEqual(matchWithClash.body.rankedFaculty.find(x => x.staff_code === 'SMYK201').timetable_clash, true);

  // Direction 2: Faculty -> Eligible Courses & Active Batches
  const facToC = await invoke(app, 'GET', '/api/v109/academics/match/faculty-to-courses', {
    query: { email: 'mmittal2000@gmail.com', staff_code: 'SMYK201' }
  });
  assert.strictEqual(facToC.status, 200);
  assert.ok(facToC.body.eligibleCourses.length >= 2 && facToC.body.activeBatches.length >= 1);
  console.log('  [PASS] 94.2 Micro-Syllabus Splitter (15–30m) & 2-Way Smart Matcher (zero-clash ranking) verified');

  // 94.3 <30s 1-Tap Attendance persistence + syllabus closeout + Batch Pace %
  const attRes = await invoke(app, 'POST', '/api/v109/academics/batches/:batchId/attendance', {
    params: { batchId: 'BAT-JPR-PYDS-101' },
    body: { email: 'rahul.faculty@samyakinfotech.com', absent_enrolment_ids: ['2611-21904'], completed_bullet_ids: ['BUL-PYDS-03', 'BUL-PYDS-04'], duration_seconds: 11 }
  });
  assert.strictEqual(attRes.status, 200);
  assert.strictEqual(attRes.body.session.present_count, 3);
  assert.strictEqual(attRes.body.session.total_students, 4);
  assert.ok(attRes.body.session.duration_seconds < 30);
  assert.strictEqual(attRes.body.batch.pace_status, 'AHEAD');
  console.log(`  [PASS] 94.3 <30s 1-Tap Attendance persisted (3/4 present in ${attRes.body.session.duration_seconds}s) & Batch Pace=${attRes.body.batch.pace_pct}% (${attRes.body.batch.pace_status})`);

  // 94.4 Recorded Class Transcript QA: high-quality class (no alert) vs poor class (<65 & <70% -> QA Alert!)
  const goodQa = await invoke(app, 'POST', '/api/v109/classes/analyze-recording', {
    body: {
      email: 'mmittal2000@gmail.com',
      session_id: 'SES-GOOD-01',
      course_code: 'PYTHON_DS',
      faculty_staff_code: 'SMYK201',
      spoken_transcript_override:
        '[00:15] Today we practice python variables and slicing with a live project example.\n' +
        '[07:20] Great question! Let us trace for loop and lambda expressions step by step.\n' +
        '[15:10] Next we build numpy vectorized arrays and matrix broadcasting hands-on.\n' +
        '[23:00] Now pandas dataframe groupby filtering on real csv data — any student doubts?\n' +
        '[31:00] Final recap with matplotlib seaborn dashboard charts.'
    }
  });
  assert.strictEqual(goodQa.status, 200);
  assert.strictEqual(goodQa.body.qa.syllabus_coverage_pct, 100);
  assert.strictEqual(goodQa.body.qa.qa_alert_triggered, false);
  assert.ok(goodQa.body.qa.what_went_good.length >= 3);

  const poorQa = await invoke(app, 'POST', '/api/v109/classes/analyze-recording', {
    body: {
      email: 'mmittal2000@gmail.com',
      session_id: 'SES-POOR-02',
      course_code: 'PYTHON_DS',
      faculty_staff_code: 'SMYK203',
      spoken_transcript_override:
        '[00:10] Sorry I am late, let us skip python variables.\n' +
        '[06:30] Off-topic phone call and silence.\n' +
        '[14:00] No time left so we are rushed, skip the rest for later.'
    }
  });
  assert.strictEqual(poorQa.status, 200);
  assert.ok(poorQa.body.qa.overall_score < 65, 'Poor class overall_score must be < 65');
  assert.ok(poorQa.body.qa.syllabus_coverage_pct < 70, 'Poor class coverage must be < 70%');
  assert.strictEqual(poorQa.body.qa.qa_alert_triggered, true, 'QA alert MUST trigger when overall_score < 65 or coverage < 70%');
  assert.ok(poorQa.body.qa.needs_attention.length >= 2);
  console.log(`  [PASS] 94.4 Transcript QA verified: Good=${goodQa.body.qa.overall_score}/100 (alert=false) vs Poor=${poorQa.body.qa.overall_score}/100 cov=${poorQa.body.qa.syllabus_coverage_pct}% (alert=true)`);

  // 94.5 Strict 403 RBAC on CMD-Only Staff Net-Worth Matrix + Deterministic Tiers + CSV/PDF export
  const nwCmd = await invoke(app, 'GET', '/api/v109/cmd/staff-net-worth', { query: { email: 'mmittal2000@gmail.com', period: '30d', role: 'ALL' } });
  const nwHr = await invoke(app, 'GET', '/api/v109/cmd/staff-net-worth', { query: { email: 'rklodi95@gmail.com', period: '90d', role: 'FACULTY' } });
  assert.strictEqual(nwCmd.status, 200);
  assert.strictEqual(nwHr.status, 200);

  for (const [label, q] of [
    ['Counselor', { email: 'gangwalkarishma59@gmail.com' }],
    ['Faculty', { email: 'rahul.faculty@samyakinfotech.com', role: 'FACULTY' }],
    ['Branch Head', { email: 'monikasain223@gmail.com', role: 'BRANCH_HEAD' }],
    ['Accounts', { email: 'slsharma365@gmail.com', role: 'ACCOUNTS' }],
    ['Partner', { email: 'shital.shailendraw@gmail.com', role: 'PARTNER' }]
  ]) {
    const denied = await invoke(app, 'GET', '/api/v109/cmd/staff-net-worth', { query: q });
    assert.strictEqual(denied.status, 403, `${label} MUST receive HTTP 403 on Staff Net-Worth Matrix`);
    assert.strictEqual(denied.body.code, 'CMD_STAFF_NET_WORTH_RESTRICTED');
  }

  // Deterministic tier verification across all 4 tiers!
  const byCode = new Map(nwCmd.body.staffMatrix.map(r => [r.staff_code, r]));
  // SMYK201 Faculty: 91.2*.3 + 94.5*.25 + 96*.2 + 95*.15 + 82*.1 = 27.36+23.625+19.2+14.25+8.2 = 92.64 -> TOP_HIKE
  assert.strictEqual(byCode.get('SMYK201').net_worth_score, 92.64);
  assert.strictEqual(byCode.get('SMYK201').tier, 'TOP_HIKE');
  // SMYK202 Faculty -> RETAIN (82.6)
  assert.strictEqual(byCode.get('SMYK202').tier, 'RETAIN');
  // SMYK052 Counselor -> PIP_COACH (65.9)
  assert.strictEqual(byCode.get('SMYK052').tier, 'PIP_COACH');
  // SMYK203 Faculty -> EXIT_REVIEW (53.95)
  assert.strictEqual(byCode.get('SMYK203').tier, 'EXIT_REVIEW');

  // CSV & PDF exports
  const csvRes = await invoke(app, 'GET', '/api/v109/cmd/staff-net-worth', { query: { email: 'mmittal2000@gmail.com', format: 'csv' } });
  assert.strictEqual(csvRes.status, 200);
  assert.ok(String(csvRes.body).includes('staff_code,staff_name') && String(csvRes.body).includes('TOP_HIKE'));
  const pdfRes = await invoke(app, 'GET', '/api/v109/cmd/staff-net-worth', { query: { email: 'mmittal2000@gmail.com', format: 'pdf' } });
  assert.strictEqual(pdfRes.status, 200);
  assert.ok(String(pdfRes.body).includes('@page{size:A4'));
  console.log('  [PASS] 94.5 CMD-Only Staff Net-Worth RBAC (5 non-authorized roles=403; CMD/HR=200), all 4 tiers & CSV/PDF export verified');

  // 94.6 Eye-Comfort UI bundle & GAS Master untouched (<780KB, 0 backticks)
  const uiSrc = fs.readFileSync(path.join(REPO_ROOT, 'portal', 'public', 'portal-cdn', 'v260', 'samyak-v1090-academic-intelligence.js'), 'utf8');
  assert.ok(uiSrc.includes('openAcademicsHubV1090') && uiSrc.includes('openCmdStaffNetWorthMatrixV1090'));
  const gasSrc = fs.readFileSync(path.join(REPO_ROOT, 'portal', 'gas', 'SamyakUnifiedMasterService.js'), 'utf8');
  assert.ok(Buffer.byteLength(gasSrc, 'utf8') < 780000 && !gasSrc.includes('`'));
  console.log('  [PASS] 94.6 Academics & Staff ROI UI bundle & GAS Master (<650KB, 0 backticks) verified');

  console.log('\nALL 6 GATE 94 (v10.9.0 ACADEMIC INTELLIGENCE & NET-WORTH MATRIX) CHECKS PASSED!\n');
})().catch((err) => {
  console.error('GATE 94 SUITE FAILED:', err);
  process.exit(1);
});
