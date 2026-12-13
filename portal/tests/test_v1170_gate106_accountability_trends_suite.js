'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v11.7.0 — GATE 106 AUTOMATED VERIFICATION SUITE
 * Staff Task Accountability, Anti-Bluff Detector & Multi-Horizon Trend Engine
 * ============================================================================
 * Verifies:
 *  106.1 PostgreSQL DDL defines `staff_tracked_tasks` & `staff_work_trend_rollups`
 *        with verified proof types (LEDGER_TXN | CALL_RECORDING | SESSION_ATTENDANCE | FORM_ID | NONE)
 *  106.2 Anti-Bluff Signal Engine (`POST /api/v117/trends/recompute`) detects:
 *        - END_OF_SHIFT_DUMP (>60% daily actions in last 20m of shift)
 *        - REPEATED_COPY_PASTE_NOTES (identical/near-identical remarks across >=5 distinct leads in 24h)
 *        - PRESENCE_OUTPUT_MISMATCH (presence >=85%, tasks_on_time <40%, verified < branch median)
 *        - MULTI_PERIOD_DECAY (2+ consecutive declining WEEKLY/MONTHLY scores)
 *  106.3 All 5 Horizons (WEEKLY | MONTHLY | QUARTERLY | HALF_YEARLY | ANNUAL) return
 *        Seriousness Score (0-100), Task On-Time %, Verified Outputs, Trajectory Badge
 *        (RISING | STEADY | SLIPPING | BLUFF_ALERT), Evidence Drawer & SMART Appraisal feed
 *  106.4 Strict RBAC (HTTP 403) blocks general staff & Franchise Partners from Trends,
 *        Recompute & Export while allowing CMD & explicit Manager allowlist
 *  106.5 Staff Self-Only `My Tasks & Daily Streak` returns ONLY personal tasks with ZERO
 *        anti-bluff flags or peer scores (and 403 for Partners)
 *  106.6 CSV & A4 PDF Export + Theme-Aware UI mounted + GAS Master <780KB & 0 backticks
 * ============================================================================
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const engine = require('../server/samyak_v1170_accountability_antibluff_trends_engine');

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
        json(j) { body = j; return this; },
        send(s) { body = s; return this; }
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
  console.log('\n=== GATE 106 (v11.7.0 STAFF ACCOUNTABILITY, ANTI-BLUFF & 5-HORIZON TRENDS) SUITE ===');
  const app = makeMiniApp();
  engine.mountV1170AccountabilityTrendsRoutes(app, { getPool: () => null });

  await test('106.1 PostgreSQL DDL defines staff_tracked_tasks & staff_work_trend_rollups + all 5 Proof Types', async () => {
    const src = fs.readFileSync(path.join(__dirname, '../server/samyak_v1170_accountability_antibluff_trends_engine.js'), 'utf8');
    assert(src.includes('CREATE TABLE IF NOT EXISTS staff_tracked_tasks'));
    assert(src.includes('CREATE TABLE IF NOT EXISTS staff_work_trend_rollups'));
    assert.deepStrictEqual(engine.PROOF_TYPES_V1170, ['LEDGER_TXN', 'CALL_RECORDING', 'SESSION_ATTENDANCE', 'FORM_ID', 'NONE']);
    const st = await app.call('GET', '/api/v117/status');
    assert.strictEqual(st.status, 200);
    assert.deepStrictEqual(st.body.horizons, ['WEEKLY', 'MONTHLY', 'QUARTERLY', 'HALF_YEARLY', 'ANNUAL']);
  });

  await test('106.2 Anti-Bluff Recompute detects END_OF_SHIFT_DUMP, REPEATED_COPY_PASTE_NOTES, PRESENCE_OUTPUT_MISMATCH & MULTI_PERIOD_DECAY', async () => {
    const day = '2026-12-12';
    const shiftEnd = `${day}T18:30:00+05:30`;
    const bluffPayload = {
      email: 'mmittal2000@gmail.com',
      staff_email: 'bluff.tester@samyakinfotech.com',
      staff_name: 'Bluff Signal Test',
      horizon: 'WEEKLY',
      presence_pct: 92,
      branch_median_verified: 6,
      period_scores: [84, 71, 56],
      tasks: [
        { task_id: 'B1', lead_id: 'L1', due_at: `${day}T11:00:00+05:30`, completed_at: `${day}T18:14:00+05:30`, shift_end_at: shiftEnd, status: 'COMPLETED', proof_type: 'NONE', remarks: 'Student did not pick up phone will call tomorrow' },
        { task_id: 'B2', lead_id: 'L2', due_at: `${day}T12:00:00+05:30`, completed_at: `${day}T18:16:00+05:30`, shift_end_at: shiftEnd, status: 'COMPLETED', proof_type: 'NONE', remarks: 'Student did not pick up phone will call tomorrow' },
        { task_id: 'B3', lead_id: 'L3', due_at: `${day}T13:00:00+05:30`, completed_at: `${day}T18:19:00+05:30`, shift_end_at: shiftEnd, status: 'COMPLETED', proof_type: 'NONE', remarks: 'Student did not pick up phone will call tomorrow' },
        { task_id: 'B4', lead_id: 'L4', due_at: `${day}T14:00:00+05:30`, completed_at: `${day}T18:22:00+05:30`, shift_end_at: shiftEnd, status: 'COMPLETED', proof_type: 'NONE', remarks: 'Student did not pick up phone will call tomorrow' },
        { task_id: 'B5', lead_id: 'L5', due_at: `${day}T15:00:00+05:30`, completed_at: `${day}T18:25:00+05:30`, shift_end_at: shiftEnd, status: 'COMPLETED', proof_type: 'NONE', remarks: 'Student did not pick up phone will call tomorrow' },
        { task_id: 'B6', lead_id: 'L6', due_at: `${day}T13:00:00+05:30`, completed_at: `${day}T12:45:00+05:30`, shift_end_at: shiftEnd, status: 'COMPLETED', proof_type: 'CALL_RECORDING', remarks: 'Spoke to parent regarding batch timings' }
      ]
    };

    const r = await app.call('POST', '/api/v117/trends/recompute', { body: bluffPayload });
    assert.strictEqual(r.status, 200);
    const res = r.body.result;
    assert(res.bluff_flags.includes('END_OF_SHIFT_DUMP'), 'Must flag END_OF_SHIFT_DUMP (>60% in last 20m)');
    assert(res.bluff_flags.includes('REPEATED_COPY_PASTE_NOTES'), 'Must flag REPEATED_COPY_PASTE_NOTES (>=5 distinct leads in 24h)');
    assert(res.bluff_flags.includes('PRESENCE_OUTPUT_MISMATCH'), 'Must flag PRESENCE_OUTPUT_MISMATCH');
    assert(res.bluff_flags.includes('MULTI_PERIOD_DECAY'), 'Must flag MULTI_PERIOD_DECAY (2+ consecutive drops)');
    assert.strictEqual(res.trajectory_badge, 'BLUFF_ALERT');
    assert(res.evidence.end_of_shift_dump.pct_in_last_20m > 60);
    assert(res.evidence.repeated_copy_paste_notes.distinct_leads_count >= 5);
  });

  await test('106.3 All 5 Horizons (Weekly | Monthly | Quarterly | 6-Monthly | Annual) Return Valid Scores, Badges & Evidence', async () => {
    for (const hz of ['WEEKLY', 'MONTHLY', 'QUARTERLY', 'HALF_YEARLY', 'ANNUAL']) {
      const r = await app.call('GET', '/api/v117/trends', { query: { email: 'mmittal2000@gmail.com', horizon: hz } });
      assert.strictEqual(r.status, 200, `Horizon ${hz} must return 200`);
      assert.strictEqual(r.body.horizon, hz);
      assert(r.body.rows.length >= 4);
      assert(r.body.smart_appraisal_integration && r.body.smart_appraisal_integration.enabled === true);
      for (const row of r.body.rows) {
        assert(row.seriousness_score >= 0 && row.seriousness_score <= 100);
        assert(['RISING', 'STEADY', 'SLIPPING', 'BLUFF_ALERT'].includes(row.trajectory_badge));
      }
      const trajectories = new Set(r.body.rows.map(x => x.trajectory_badge));
      assert(trajectories.has('RISING') && trajectories.has('BLUFF_ALERT'), `Horizon ${hz} should show RISING & BLUFF_ALERT trajectories`);
    }
  });

  await test('106.4 Strict RBAC (HTTP 403) Blocks General Staff & Partners While Allowing CMD & Explicit Manager Allowlist', async () => {
    // Allowed: CMD + Manager allowlist
    for (const em of ['mmittal2000@gmail.com', 'monikasain223@gmail.com', 'rklodi95@gmail.com']) {
      const ok = await app.call('GET', '/api/v117/trends', { query: { email: em, horizon: 'MONTHLY' } });
      assert.strictEqual(ok.status, 200, `${em} should be authorized for Trends`);
    }
    // Blocked 403: general staff, faculty, franchise team, partners
    for (const u of [
      { email: 'gangwalkarishma59@gmail.com', role: 'COUNSELOR' },
      { email: 'faculty.rajesh@samyakinfotech.com', role: 'FACULTY' },
      { email: 'speedwapen@gmail.com', role: 'FRANCHISE_TEAM' },
      { email: 'arpita.johary@gmail.com', role: 'PARTNER' },
      { email: 'shital.shailendraw@gmail.com', role: 'PARTNER' }
    ]) {
      const r1 = await app.call('GET', '/api/v117/trends', { query: u });
      assert.strictEqual(r1.status, 403, `${u.email} must get 403 on GET /api/v117/trends`);
      const r2 = await app.call('POST', '/api/v117/trends/recompute', { body: u });
      assert.strictEqual(r2.status, 403, `${u.email} must get 403 on POST /api/v117/trends/recompute`);
      const r3 = await app.call('GET', '/api/v117/trends/export', { query: u });
      assert.strictEqual(r3.status, 403, `${u.email} must get 403 on GET /api/v117/trends/export`);
    }
  });

  await test('106.5 Staff Self-Only My Tasks & Daily Streak Exposes Zero Anti-Bluff Flags & Blocks Partners (403)', async () => {
    const rSelf = await app.call('GET', '/api/v117/my-tasks', { query: { email: 'gangwalkarishma59@gmail.com' } });
    assert.strictEqual(rSelf.status, 200);
    const raw = JSON.stringify(rSelf.body);
    ['END_OF_SHIFT_DUMP', 'REPEATED_COPY_PASTE_NOTES', 'PRESENCE_OUTPUT_MISMATCH', 'MULTI_PERIOD_DECAY', 'bluff_flags', 'BLUFF_ALERT'].forEach(k => {
      assert(!raw.includes(k), `My Tasks payload MUST NOT leak ${k}`);
    });
    assert(rSelf.body.my_tasks.daily_streak_days >= 1 && rSelf.body.my_tasks.tasks.length >= 1);

    const rPart = await app.call('GET', '/api/v117/my-tasks', { query: { email: 'arpita.johary@gmail.com', role: 'PARTNER' } });
    assert.strictEqual(rPart.status, 403);
  });

  await test('106.6 CSV & Printable A4 PDF Export + Theme-Aware UI + GAS Master <780KB & 0 Backticks', async () => {
    const rCsv = await app.call('GET', '/api/v117/trends/export', { query: { email: 'mmittal2000@gmail.com', horizon: 'QUARTERLY', format: 'csv' } });
    assert.strictEqual(rCsv.status, 200);
    assert(String(rCsv.body).includes('Seriousness Score') && String(rCsv.body).includes('Anti-Bluff Flags'));

    const rPdf = await app.call('GET', '/api/v117/trends/export', { query: { email: 'mmittal2000@gmail.com', horizon: 'ANNUAL', format: 'pdf_html' } });
    assert.strictEqual(rPdf.status, 200);
    assert(String(rPdf.body).includes('v11.0.0 SMART Goal Appraisals'));

    const uiSrc = fs.readFileSync(path.join(__dirname, '../public/portal-cdn/v260/samyak-v1170-accountability-trends.js'), 'utf8');
    const ssrSrc = fs.readFileSync(path.join(__dirname, '../server/mumbai_v34_hybrid_engine.js'), 'utf8');
    const gasSrc = fs.readFileSync(path.join(__dirname, '../../gas/SamyakUnifiedMasterService_v29_4_permanent_sync.js'), 'utf8');
    assert(uiSrc.includes('var(--bg-card') && uiSrc.includes('openCmdAccountabilityTrendsV1170') && uiSrc.includes('openMyTasksStreakV1170'));
    assert(ssrSrc.includes('samyak-v1170-accountability-trends.js'));
    assert(Buffer.byteLength(gasSrc, 'utf8') < 780 * 1024 && !gasSrc.includes('`'));
  });

  console.log(`\nALL ${passed} GATE 106 (v11.7.0 ACCOUNTABILITY, ANTI-BLUFF & 5-HORIZON TRENDS) CHECKS PASSED!\n`);
})().catch((err) => {
  console.error('GATE 106 SUITE FAILED:', err);
  process.exit(1);
});
