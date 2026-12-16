'use strict';
/**
 * GATE 157 — v12.1.43 Bolna AI Franchise Engine Step 2 (offline: no network, no DB — mock app/pool/fetch/clock).
 *  157.1 RBAC: bulk AI calling = CMD / Admins / Dev Rathore / Komal Rathore only (403 for BDM reps, Partners, Support).
 *  157.2 POST /api/v12138/bolna/call-batch: config + IST-hours validation, dedupe, 24h skip, immediate { ok, batchId, total, skipped }.
 *  157.3 Async worker: chunks of `concurrency`, 1500ms stagger, stop_requested + working-hours auto-pause, per-call log,
 *        lead timeline + last_activity_at = NOW() (Row-1 pin); batch-status / batch-stop routes.
 *  157.4 Webhook: extracted_data / custom_extractions -> 5 Franchise fields; idempotent WA Franchise Kit per execution_id
 *        (completed & >= 15s & not STUDENT_WRONG_NUMBER); exact Meta error logged; inbound new-number upsert.
 *  157.5 POST /api/v12138/bolna/webhook/pre-transfer: 3-line brief to Dev + Komal via 10777, answers < 2s even if Meta hangs.
 *  157.6 Client: AI Call Selected / Batch buttons (server-gated), confirm modal, live status bar + Stop, drawer audio/badge/fields.
 *  157.7 Preservation: single-lead AI Call, config, calls log, Franchise lead table only, intake guard + v854 wiring intact.
 */
process.env.DISABLE_EXTERNAL_GAS_SYNC = '1';
process.env.BOLNA_API_KEY = 'gate157-fake-key';
process.env.WA_FRANCHISE_10777_PHONE_ID = 'GATE157_FAKE_PHONE_ID';
process.env.WA_FRANCHISE_10777_ACCESS_TOKEN = 'gate157-fake-token';
delete process.env.BOLNA_WEBHOOK_SECRET;
delete process.env.BOLNA_TRANSFER_ALERT_KOMAL_MOBILE;
delete process.env.BOLNA_TRANSFER_ALERT_DEV_MOBILE;

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const SRV = path.join(__dirname, '..', 'server');
const CDN = path.join(__dirname, '..', 'public', 'portal-cdn', 'v260');
const read = (dir, f) => fs.readFileSync(path.join(dir, f), 'utf8');
let fails = 0;
let passes = 0;
const ok = (cond, label) => { console.log((cond ? 'PASS ' : 'FAIL ') + label); if (cond) passes++; else fails++; };

const B = require(path.join(SRV, 'samyak_v12138_bolna_franchise_engine.js'));
const BOLNA_SRC = read(SRV, 'samyak_v12138_bolna_franchise_engine.js');
const CLIENT = read(CDN, 'samyak-v854-franchise-meritto-b2b.js');
const INDEX_SRC = read(SRV, 'index.js');
const V854_SRC = read(SRV, 'samyak_v854_franchise_meritto_b2b_crm_engine.js');

const IN_HOURS_MS = Date.UTC(2026, 11, 15, 6, 30); // 12:00 IST
const OUT_HOURS_MS = Date.UTC(2026, 11, 15, 15, 0); // 20:30 IST

// ---------------------------------------------------------------- mocks
function mockApp() {
  const routes = {};
  const reg = (m) => (p, h) => { routes[`${m} ${p}`] = h; };
  return { routes, get: reg('GET'), post: reg('POST'), put: reg('PUT'), delete: reg('DELETE'), use() {} };
}
const ROLE_EMAILS = {
  cmd: 'cmd-gate157@example.invalid',
  admin: 'admin-gate157@example.invalid',
  dev: 'rathoredev136@gmail.com',
  komal: 'kanishkakanwar1122@gmail.com',
  karan: 'karansin6563@gmail.com',
  partner: 'partner-gate157@example.invalid',
  support: 'pkg70431@gmail.com'
};
const v700 = {
  classifyViewerAccessV700(email) {
    const e = String(email || '').toLowerCase();
    return {
      isEffectiveCmd: e === ROLE_EMAILS.cmd,
      isAdmin: e === ROLE_EMAILS.admin,
      isPartner: e === ROLE_EMAILS.partner,
      isFranchiseSupportOnly: e === ROLE_EMAILS.support,
      canSeeFranchiseB2bLeads: [ROLE_EMAILS.dev, ROLE_EMAILS.komal, ROLE_EMAILS.karan].includes(e),
      displayName: e.split('@')[0]
    };
  }
};

function mockPool(seed) {
  const st = Object.assign({
    cfg: { cfg_key: 'DEFAULT', enabled: true, agent_id: 'agent-g157', caller_id: '7965862944', working_start_ist: '10:00', working_end_ist: '19:30', webhook_secret: '' },
    leads: [],
    recentMobiles: [],
    batches: {},
    calls: {},
    kitClaims: {},
    leadUpdates: [],
    callInserts: [],
    accessRows: [],
    runningBatch: null,
    stopAfterChunks: null,
    chunkChecks: 0
  }, seed || {});
  const log = [];
  const pool = {
    st,
    log,
    async query(sql, params = []) {
      const s = String(sql).replace(/\s+/g, ' ').trim();
      log.push({ s, params });
      if (/^(CREATE|ALTER)/i.test(s)) return { rows: [], rowCount: 0 };
      if (/FROM samyak_v12138_bolna_config/.test(s)) return { rows: st.cfg ? [st.cfg] : [] };
      if (/FROM mumbai_portal_access_v52/.test(s)) return { rows: st.accessRows };
      if (/FROM samyak_v12138_bolna_batches WHERE status IN/.test(s)) return { rows: st.runningBatch ? [{ batch_id: st.runningBatch }] : [] };
      if (/^INSERT INTO samyak_v12138_bolna_batches/.test(s)) {
        st.batches[params[0]] = { batch_id: params[0], status: 'QUEUED', total: params[1], skipped: params[2], concurrency: params[3], processed: 0, initiated: 0, failed: 0, stop_requested: false, last_error: '', created_by: params[5], created_at: new Date(), updated_at: new Date(), stale: false };
        return { rows: [], rowCount: 1 };
      }
      if (/SELECT stop_requested FROM samyak_v12138_bolna_batches/.test(s)) {
        st.chunkChecks++;
        const b = st.batches[params[0]];
        if (b && st.stopAfterChunks != null && st.chunkChecks > st.stopAfterChunks) b.stop_requested = true;
        return { rows: b ? [{ stop_requested: b.stop_requested }] : [] };
      }
      if (/^UPDATE samyak_v12138_bolna_batches SET status = 'RUNNING'/.test(s)) { st.batches[params[0]].status = 'RUNNING'; return { rowCount: 1, rows: [] }; }
      if (/^UPDATE samyak_v12138_bolna_batches SET processed = \$2/.test(s)) {
        Object.assign(st.batches[params[0]], { processed: params[1], initiated: params[2], failed: params[3] });
        return { rowCount: 1, rows: [] };
      }
      if (/^UPDATE samyak_v12138_bolna_batches SET status = \$2/.test(s)) {
        Object.assign(st.batches[params[0]], { status: params[1], processed: params[2], initiated: params[3], failed: params[4], last_error: params[5] });
        return { rowCount: 1, rows: [] };
      }
      if (/^UPDATE samyak_v12138_bolna_batches SET stop_requested = TRUE/.test(s)) {
        const b = st.batches[params[0]];
        if (!b) return { rows: [], rowCount: 0 };
        b.stop_requested = true;
        return { rows: [{ batch_id: b.batch_id, status: b.status }], rowCount: 1 };
      }
      if (/FROM samyak_v12138_bolna_batches WHERE batch_id = \$1/.test(s)) { const b = st.batches[params[0]]; return { rows: b ? [b] : [] }; }
      if (/FROM samyak_v12138_bolna_batches ORDER BY created_at DESC/.test(s)) { const all = Object.values(st.batches); return { rows: all.slice(-1) }; }
      if (/FROM franchise_b2b_leads_v854 WHERE lead_id = ANY/.test(s)) return { rows: st.leads.filter((l) => params[0].includes(l.lead_id)) };
      if (/FROM franchise_b2b_leads_v854 WHERE NOT/.test(s)) return { rows: st.leads.slice() };
      if (/SELECT DISTINCT mobile_10 FROM samyak_v12138_bolna_calls/.test(s)) return { rows: st.recentMobiles.filter((m) => params[0].includes(m)).map((m) => ({ mobile_10: m })) };
      if (/FROM franchise_b2b_leads_v854 WHERE lead_id = \$1 OR mobile_10 = \$2/.test(s)) {
        return { rows: st.leads.filter((l) => l.lead_id === params[0] || l.mobile_10 === params[1]).slice(0, 1) };
      }
      if (/FROM franchise_b2b_leads_v854 WHERE lead_id = \$1/.test(s)) return { rows: st.leads.filter((l) => l.lead_id === params[0]).slice(0, 1) };
      if (/FROM franchise_b2b_leads_v854 WHERE mobile_10 = \$1/.test(s)) return { rows: st.leads.filter((l) => l.mobile_10 === params[0]).slice(0, 1) };
      if (/FROM samyak_v12138_bolna_calls WHERE bolna_execution_id = \$1/.test(s)) {
        const c = Object.values(st.calls).find((x) => x.bolna_execution_id === params[0] || x.call_id === params[1]);
        return { rows: c ? [c] : [] };
      }
      if (/^INSERT INTO samyak_v12138_bolna_calls/.test(s)) {
        st.callInserts.push({ s, params });
        st.calls[params[0]] = Object.assign(st.calls[params[0]] || {}, { call_id: params[0], lead_id: params[1], mobile_10: params[2] });
        return { rowCount: 1, rows: [] };
      }
      if (/SET wa_kit_status = 'SENDING'/.test(s)) {
        if (st.kitClaims[params[0]]) return { rowCount: 0, rows: [] };
        st.kitClaims[params[0]] = 'SENDING';
        return { rowCount: 1, rows: [{ call_id: params[0] }] };
      }
      if (/SET wa_kit_status = \$2/.test(s)) { st.kitClaims[params[0]] = params[1]; return { rowCount: 1, rows: [] }; }
      if (/^UPDATE franchise_b2b_leads_v854/.test(s)) { st.leadUpdates.push({ s, params }); return { rowCount: 1, rows: [] }; }
      if (/samyak_global_mutation_epoch|bump/i.test(s)) return { rows: [], rowCount: 0 };
      return { rows: [], rowCount: 0 };
    }
  };
  return pool;
}

function mount(pool, extra = {}) {
  const app = mockApp();
  const calls = { bolna: [], sleeps: [], fetches: [], ingests: [] };
  const deps = Object.assign({
    getPool: () => pool,
    samyakV700: v700,
    samyakV854: {
      async ingestExternalFranchiseLeadV854(p, payload, opts) {
        calls.ingests.push({ payload, opts });
        pool.st.leads.push({ lead_id: 'FB2B-99001', mobile_10: payload.phone, investor_name: payload.full_name, city: payload.city, timeline_json: [] });
        return { ok: true, status: 'INSERTED' };
      }
    },
    nowMs: () => IN_HOURS_MS,
    bolnaPostImpl: async (url, key, body) => { calls.bolna.push({ url, keySet: Boolean(key), body }); return { status: 200, json: { execution_id: `EX-${calls.bolna.length}` }, raw: '' }; },
    sleep: async (ms) => { calls.sleeps.push(ms); },
    fetchImpl: async (url, init) => { calls.fetches.push({ url, body: JSON.parse(init.body) }); return { ok: true, status: 200, json: async () => ({ messages: [{ id: `wamid.G157.${calls.fetches.length}` }] }) }; }
  }, extra);
  B.mountSamyakV12138BolnaRoutes(app, deps);
  return { app, calls };
}

function invoke(app, method, route, { email, body, params, query, headers } = {}) {
  return new Promise((resolve, reject) => {
    const h = app.routes[`${method} ${route}`];
    if (!h) return reject(new Error('route missing: ' + route));
    const req = { body: body || {}, params: params || {}, query: query || {}, headers: Object.assign({}, headers || {}), samyakVerifiedEmail: email || '' };
    const res = {
      statusCode: 200,
      headers: {},
      setHeader(k, v) { this.headers[k] = v; },
      status(c) { this.statusCode = c; return this; },
      json(o) { this.body = o; resolve(this); return this; }
    };
    Promise.resolve(h(req, res)).catch(reject);
  });
}

async function waitFor(fn, n = 400) { for (let i = 0; i < n; i++) { if (fn()) return true; await new Promise((r) => setImmediate(r)); } return false; }

function leadsFixture() {
  return [
    { lead_id: 'FB2B-1', mobile_10: '9876500001', investor_name: 'A One', city: 'Jaipur' },
    { lead_id: 'FB2B-2', mobile_10: '9876500002', investor_name: 'B Two', city: 'Ajmer' },
    { lead_id: 'FB2B-3', mobile_10: '9876500001', investor_name: 'A Dup', city: 'Jaipur' }, // duplicate mobile
    { lead_id: 'FB2B-4', mobile_10: '12345', investor_name: 'Bad Mob', city: '' }, // invalid
    { lead_id: 'FB2B-5', mobile_10: '9876500005', investor_name: 'C Five', city: 'Kota' }, // called in 24h
    { lead_id: 'FB2B-6', mobile_10: '9876500006', investor_name: 'D Six', city: 'Udaipur' },
    { lead_id: 'FB2B-7', mobile_10: '9876500007', investor_name: 'E Seven', city: 'Bikaner' },
    { lead_id: 'FB2B-8', mobile_10: '9876500008', investor_name: 'F Eight', city: 'Alwar' }
  ];
}

(async () => {
  // ------------------------------------------------------------ 157.1 RBAC
  const can = (role) => B.canRunBolnaBatchV12143({ email: ROLE_EMAILS[role], isCmd: role === 'cmd', isAdmin: role === 'cmd' || role === 'admin', isPartner: role === 'partner' });
  ok(can('cmd') && can('admin') && can('dev') && can('komal'), '157.1a canRunBolnaBatch: CMD, Admin, Dev Rathore, Komal Rathore -> allowed');
  ok(!can('karan') && !can('partner') && !can('support') && !B.canRunBolnaBatchV12143({ email: '' }), '157.1b BDM rep (Karan), Partner, Support, anonymous -> denied');
  {
    const pool = mockPool({ leads: leadsFixture() });
    const { app } = mount(pool);
    const r1 = await invoke(app, 'POST', '/api/v12138/bolna/call-batch', { email: ROLE_EMAILS.karan, body: { leadIds: ['FB2B-1'] } });
    const r2 = await invoke(app, 'POST', '/api/v12138/bolna/call-batch', { email: ROLE_EMAILS.partner, body: { leadIds: ['FB2B-1'] } });
    const r3 = await invoke(app, 'GET', '/api/v12138/bolna/batch-status/:batchId', { email: ROLE_EMAILS.karan, params: { batchId: 'latest' } });
    const r4 = await invoke(app, 'POST', '/api/v12138/bolna/batch-stop/:batchId', { email: ROLE_EMAILS.support, params: { batchId: 'X' } });
    const r5 = await invoke(app, 'GET', '/api/v12138/bolna/batch-meta', { email: ROLE_EMAILS.karan });
    const r6 = await invoke(app, 'POST', '/api/v12138/bolna/call-batch', { email: '', body: {} });
    ok(r1.statusCode === 403 && r2.statusCode === 403 && r3.statusCode === 403 && r4.statusCode === 403 && r5.statusCode === 403 && r6.statusCode === 401,
      '157.1c call-batch / batch-status / batch-stop / batch-meta -> 403 for Karan / Partner / Support, 401 anonymous');
    const r7 = await invoke(app, 'GET', '/api/v12138/bolna/batch-meta', { email: ROLE_EMAILS.komal });
    ok(r7.statusCode === 200 && r7.body.callerId === '+917965862944' && /0\.04/.test(r7.body.costHint) && /3\.70/.test(r7.body.costHint) && !JSON.stringify(r7.body).includes('gate157-fake-key'),
      '157.1d batch-meta (Komal) -> caller +917965862944, cost hint, never leaks BOLNA_API_KEY');
  }

  // ------------------------------------------------------------ 157.2 validation + selection
  const o = B.clampBatchOptsV12143({});
  const o2 = B.clampBatchOptsV12143({ maxCount: 5000, concurrency: 99, skipCalledLast24h: false });
  ok(o.maxCount === 100 && o.concurrency === 5 && o.skipCalledLast24h === true && o2.maxCount === 1000 && o2.concurrency === 10 && o2.skipCalledLast24h === false,
    '157.2a defaults maxCount 100 / concurrency 5 / skip24h true; clamps to 1000 / 10');
  ok(B.isWithinIstWindowV12143('10:00', '19:30', IN_HOURS_MS) && !B.isWithinIstWindowV12143('10:00', '19:30', OUT_HOURS_MS), '157.2b IST working-hours window (12:00 in, 20:30 out)');
  const sel = B.selectBatchCandidatesV12143(leadsFixture(), new Set(['9876500005']), { maxCount: 100, skipCalledLast24h: true });
  ok(sel.queue.length === 5 && sel.skipped.duplicateMobile === 1 && sel.skipped.invalidMobile === 1 && sel.skipped.calledLast24h === 1 && sel.skippedTotal === 3,
    '157.2c dedupe valid 10-digit mobiles + skip AI-called-in-24h (5 queued, 3 skipped)');
  const selNoSkip = B.selectBatchCandidatesV12143(leadsFixture(), new Set(['9876500005']), { maxCount: 2, skipCalledLast24h: false });
  ok(selNoSkip.queue.length === 2 && selNoSkip.skipped.calledLast24h === 0 && selNoSkip.skipped.overCap === 4, '157.2d skipCalledLast24h=false keeps recent mobiles; maxCount caps queue');
  {
    const pDis = mockPool({ leads: leadsFixture() }); pDis.st.cfg.enabled = false;
    const rDis = await invoke(mount(pDis).app, 'POST', '/api/v12138/bolna/call-batch', { email: ROLE_EMAILS.dev, body: { leadIds: ['FB2B-1'] } });
    const pNoAgent = mockPool({ leads: leadsFixture() }); pNoAgent.st.cfg.agent_id = '';
    const savedAgent = process.env.BOLNA_AGENT_ID; delete process.env.BOLNA_AGENT_ID;
    const rNoAgent = await invoke(mount(pNoAgent).app, 'POST', '/api/v12138/bolna/call-batch', { email: ROLE_EMAILS.dev, body: { leadIds: ['FB2B-1'] } });
    if (savedAgent !== undefined) process.env.BOLNA_AGENT_ID = savedAgent;
    const savedKey = process.env.BOLNA_API_KEY; delete process.env.BOLNA_API_KEY;
    const rNoKey = await invoke(mount(mockPool({ leads: leadsFixture() })).app, 'POST', '/api/v12138/bolna/call-batch', { email: ROLE_EMAILS.dev, body: { leadIds: ['FB2B-1'] } });
    process.env.BOLNA_API_KEY = savedKey;
    const rOut = await invoke(mount(mockPool({ leads: leadsFixture() }), { nowMs: () => OUT_HOURS_MS }).app, 'POST', '/api/v12138/bolna/call-batch', { email: ROLE_EMAILS.dev, body: { leadIds: ['FB2B-1'] } });
    const rRun = await invoke(mount(mockPool({ leads: leadsFixture(), runningBatch: 'BBATCH-OLD' })).app, 'POST', '/api/v12138/bolna/call-batch', { email: ROLE_EMAILS.dev, body: { leadIds: ['FB2B-1'] } });
    ok(rDis.statusCode === 409 && rDis.body.code === 'BOLNA_DISABLED', '157.2e Bolna disabled -> 409 BOLNA_DISABLED');
    ok(rNoKey.statusCode === 409 && rNoAgent.statusCode === 409 && rNoKey.body.code === 'BOLNA_NOT_CONFIGURED', '157.2f missing BOLNA_API_KEY / agentId -> 409 BOLNA_NOT_CONFIGURED');
    ok(rOut.statusCode === 409 && rOut.body.code === 'OUTSIDE_WORKING_HOURS', '157.2g outside IST working hours -> 409 OUTSIDE_WORKING_HOURS');
    ok(rRun.statusCode === 409 && rRun.body.code === 'BATCH_ALREADY_RUNNING', '157.2h one live batch at a time -> 409 BATCH_ALREADY_RUNNING');
  }

  // ------------------------------------------------------------ 157.3 async worker
  {
    const pool = mockPool({ leads: leadsFixture(), recentMobiles: ['9876500005'] });
    const { app, calls } = mount(pool);
    const t0 = Date.now();
    const r = await invoke(app, 'POST', '/api/v12138/bolna/call-batch', { email: ROLE_EMAILS.komal, body: { leadIds: leadsFixture().map((l) => l.lead_id), concurrency: 2 } });
    const immediateMs = Date.now() - t0;
    ok(r.statusCode === 200 && r.body.ok === true && /^BBATCH-/.test(r.body.batchId) && r.body.total === 5 && r.body.skipped === 3,
      '157.3a call-batch returns { ok, batchId, total: 5, skipped: 3 } immediately');
    ok(immediateMs < 1000 && calls.bolna.length <= 2, '157.3b response does not wait for dialing (zero HTTP timeout risk)');
    const done = await waitFor(() => ['COMPLETED', 'STOPPED', 'PAUSED_OUTSIDE_HOURS', 'FAILED'].includes((pool.st.batches[r.body.batchId] || {}).status));
    const b = pool.st.batches[r.body.batchId];
    ok(done && b.status === 'COMPLETED' && b.processed === 5 && b.initiated === 5 && b.failed === 0, '157.3c worker dials all 5 -> COMPLETED, initiated 5');
    ok(calls.bolna.length === 5 && calls.bolna.every((c) => c.url === 'https://api.bolna.ai/call' && c.keySet && c.body.agent_id === 'agent-g157' && /^\+91\d{10}$/.test(c.body.recipient_phone_number) && c.body.user_data.batch_id === r.body.batchId),
      '157.3d dials https://api.bolna.ai/call with agent, +91 mobile, lead user_data + batch_id');
    ok(calls.sleeps.length === 2 && calls.sleeps.every((ms) => ms === 1500), '157.3e 3 chunks of concurrency 2 -> 2 staggers of 1500ms');
    ok(pool.st.chunkChecks === 3, '157.3f stop_requested checked before every chunk');
    const batchCallRows = pool.st.callInserts.filter((c) => c.params[11] === r.body.batchId);
    ok(batchCallRows.length === 5 && batchCallRows.every((c) => c.params[8] === 'INITIATED'), '157.3g every dial logged to samyak_v12138_bolna_calls with batch_id + status');
    const tlUpd = pool.st.leadUpdates.filter((u) => /timeline_json = jsonb_build_array/.test(u.s));
    ok(tlUpd.length === 5 && tlUpd.every((u) => /last_activity_at = NOW\(\)/.test(u.s) && /updated_at = NOW\(\)/.test(u.s) && JSON.parse(u.params[1]).type === 'BOLNA_AI_CALL'),
      '157.3h each dial prepends lead timeline + bumps last_activity_at = NOW(), updated_at = NOW() (Row-1 pin)');
    const st = await invoke(app, 'GET', '/api/v12138/bolna/batch-status/:batchId', { email: ROLE_EMAILS.dev, params: { batchId: r.body.batchId } });
    ok(st.body.ok && st.body.batch.total === 5 && st.body.batch.initiated === 5 && st.body.batch.skipped === 3 && st.body.batch.running === false, '157.3i batch-status reports total / initiated / skipped / failed / running');
  }
  {
    const pool = mockPool({ leads: leadsFixture(), stopAfterChunks: 1 });
    const { app, calls } = mount(pool);
    const r = await invoke(app, 'POST', '/api/v12138/bolna/call-batch', { email: ROLE_EMAILS.dev, body: { leadIds: leadsFixture().map((l) => l.lead_id), concurrency: 2, skipCalledLast24h: false } });
    await waitFor(() => ['COMPLETED', 'STOPPED'].includes((pool.st.batches[r.body.batchId] || {}).status));
    ok(pool.st.batches[r.body.batchId].status === 'STOPPED' && calls.bolna.length === 2, '157.3j stop_requested halts before next chunk (only first chunk dialed)');
    const stopR = await invoke(app, 'POST', '/api/v12138/bolna/batch-stop/:batchId', { email: ROLE_EMAILS.cmd, params: { batchId: r.body.batchId } });
    const stop404 = await invoke(app, 'POST', '/api/v12138/bolna/batch-stop/:batchId', { email: ROLE_EMAILS.cmd, params: { batchId: 'NOPE' } });
    ok(stopR.body.ok && stopR.body.stopRequested === true && stop404.statusCode === 404, '157.3k batch-stop sets stop_requested (404 for unknown batch)');
  }
  {
    let t = IN_HOURS_MS;
    const pool = mockPool({ leads: leadsFixture() });
    const { app, calls } = mount(pool, { nowMs: () => t, sleep: async () => { t = OUT_HOURS_MS; } });
    const r = await invoke(app, 'POST', '/api/v12138/bolna/call-batch', { email: ROLE_EMAILS.dev, body: { leadIds: leadsFixture().map((l) => l.lead_id), concurrency: 2, skipCalledLast24h: false } });
    await waitFor(() => ['COMPLETED', 'PAUSED_OUTSIDE_HOURS'].includes((pool.st.batches[r.body.batchId] || {}).status));
    ok(pool.st.batches[r.body.batchId].status === 'PAUSED_OUTSIDE_HOURS' && calls.bolna.length === 2, '157.3l auto-pauses when IST clock passes working_end_ist mid-batch');
  }

  // ------------------------------------------------------------ 157.4 webhook extractions + idempotent kit
  const exA = B.parseBolnaExtractionsV12143({ extracted_data: { lead_temperature: 'Hot', next_action: 'Send kit', city_and_area: 'Jaipur, Vaishali Nagar', space_and_budget: '1000 sqft, 10L', background_and_notes: 'Runs a coaching centre' } });
  const exB = B.parseBolnaExtractionsV12143({ custom_extractions: [{ key: 'lead_temperature', value: 'student / wrong number' }, { key: 'next_action', value: 'None' }] });
  const exC = B.parseBolnaExtractionsV12143({ custom_extractions: { lead_temperature: { value: 'warm' }, city_and_area: { value: 'Kota' } } });
  ok(exA.leadTemperature === 'HOT' && exA.nextAction === 'Send kit' && exA.cityAndArea.includes('Vaishali') && exA.spaceAndBudget.includes('1000') && exA.backgroundAndNotes.includes('coaching'),
    '157.4a extracted_data -> lead_temperature / next_action / city_and_area / space_and_budget / background_and_notes');
  ok(exB.leadTemperature === 'STUDENT_WRONG_NUMBER' && exC.leadTemperature === 'WARM' && exC.cityAndArea === 'Kota', '157.4b custom_extractions (array + {value}) + STUDENT_WRONG_NUMBER normalisation');
  const K = B.shouldAutoSendKitV12143;
  ok(K({ status: 'completed', durationSec: 15, leadTemperature: 'HOT', mobile10: '9876500001', executionId: 'E1' }).send === true &&
     K({ status: 'completed', durationSec: 14, leadTemperature: 'HOT', mobile10: '9876500001', executionId: 'E1' }).send === false &&
     K({ status: 'in-progress', durationSec: 60, leadTemperature: 'HOT', mobile10: '9876500001', executionId: 'E1' }).send === false &&
     K({ status: 'completed', durationSec: 60, leadTemperature: 'STUDENT_WRONG_NUMBER', mobile10: '9876500001', executionId: 'E1' }).send === false &&
     K({ status: 'completed', durationSec: 60, leadTemperature: 'HOT', mobile10: '9876500001', executionId: 'E1', alreadySent: true }).send === false,
    '157.4c kit rule: completed/ended & >= 15s & not STUDENT_WRONG_NUMBER & not already sent');
  {
    const pool = mockPool({ leads: [{ lead_id: 'FB2B-1', mobile_10: '9876500001', investor_name: 'A One', city: 'Jaipur', timeline_json: [] }] });
    const { app, calls } = mount(pool);
    const payload = { execution_id: 'EXEC-777', status: 'completed', conversation_duration: 48, recipient_phone_number: '+919876500001', summary: 'Interested in Jaipur unit', transcript: 'hello', recording_url: 'https://rec.example/1.mp3',
      user_data: { lead_id: 'FB2B-1' }, extracted_data: { lead_temperature: 'HOT', next_action: 'Share kit', city_and_area: 'Jaipur', space_and_budget: '900 sqft', background_and_notes: 'Teacher' } };
    const w1 = await invoke(app, 'POST', '/api/v12138/bolna/webhook', { body: payload });
    const w2 = await invoke(app, 'POST', '/api/v12138/bolna/webhook', { body: payload });
    const kitFetches = calls.fetches.filter((f) => f.body.type === 'template' || f.body.type === 'document');
    ok(w1.body.waKit.attempted === true && w1.body.waKit.ok === true && w2.body.waKit.attempted === false && w2.body.waKit.reason === 'ALREADY_SENT_FOR_EXECUTION' && kitFetches.length === 1, // v12.1.61: template only by default
      '157.4d WA Franchise Kit sent ONCE per execution_id (duplicate webhook -> no second send)');
    const tpl = kitFetches.find((f) => f.body.type === 'template');
    ok(tpl && tpl.body.template.name === 'samyak_franchise_inquiry_ack_v1' && tpl.body.to === '919876500001' && /graph\.facebook\.com\/v20\.0\/GATE157_FAKE_PHONE_ID\/messages/.test(calls.fetches[0].url) &&
       // v12.1.61: the booklet PDF is a free-form session message (#131047 outside the 24 h window) — opt-in only.
       !kitFetches.some((f) => f.body.type === 'document') && /WA_FRANCHISE_10777_KIT_SEND_BOOKLET_DOC/.test(BOLNA_SRC) && /public-doc\/franchise-booklet/.test(BOLNA_SRC),
      '157.4e kit = approved 10777 template samyak_franchise_inquiry_ack_v1 via Graph v20.0 (booklet PDF opt-in, v12.1.61)');
    const ins = pool.st.callInserts[0];
    ok(ins && ins.params[14] === 'HOT' && ins.params[15] === 'Share kit' && ins.params[16] === 'Jaipur' && ins.params[17] === '900 sqft' && ins.params[18] === 'Teacher' && ins.params[11] === 'https://rec.example/1.mp3',
      '157.4f call row stores 5 extracted fields + summary / transcript / recording_url');
    const tlU = pool.st.leadUpdates[0];
    const tl = tlU ? JSON.parse(tlU.params[1]) : [];
    ok(tlU && /last_activity_at = NOW\(\)/.test(tlU.s) && tl[0].type === 'WA_KIT_AUTO_SEND' && tl[0].note.startsWith('✅ WhatsApp Franchise Kit auto-sent from 74138.10777') &&
       tl[1].type === 'BOLNA_AI_CALL' && tl[1].leadTemperature === 'HOT' && tl[1].recordingUrl === 'https://rec.example/1.mp3' && tl[1].spaceAndBudget === '900 sqft',
      '157.4g lead timeline: kit status line + Bolna call w/ recording + 5 fields; last_activity_at bumped');
    // v12.1.43 inbound-lookup READS admissions / LeadOS (caller context); the Bolna engine must never WRITE them.
    ok(!/(INSERT\s+INTO|UPDATE|DELETE\s+FROM)\s+(mumbai_leados_leads_v530|admissions)\b/i.test(BOLNA_SRC) && /UPDATE franchise_b2b_leads_v854/.test(BOLNA_SRC),
      '157.4h Franchise isolation: Bolna engine writes franchise_b2b_leads_v854 only (never student leads / admissions)');
  }
  {
    const pool = mockPool({ leads: [{ lead_id: 'FB2B-1', mobile_10: '9876500001', investor_name: 'A One', city: 'Jaipur', timeline_json: [] }] });
    const { app } = mount(pool, { fetchImpl: async () => ({ ok: false, status: 400, json: async () => ({ error: { code: 132001, message: 'Template name does not exist in the translation' } }) }) });
    const w = await invoke(app, 'POST', '/api/v12138/bolna/webhook', { body: { execution_id: 'EXEC-ERR', status: 'completed', conversation_duration: 30, recipient_phone_number: '9876500001', user_data: { lead_id: 'FB2B-1' }, extracted_data: { lead_temperature: 'WARM' } } });
    const tl = JSON.parse(pool.st.leadUpdates[0].params[1]);
    ok(w.body.waKit.ok === false && tl[0].note.includes('132001 Template name does not exist in the translation') && /^FAILED: /.test(pool.st.kitClaims['BLN-EXEC-ERR']),
      '157.4i Meta failure -> exact Meta error on lead timeline + call row (no silent swallow)');
  }
  {
    const pool = mockPool({ leads: [{ lead_id: 'FB2B-1', mobile_10: '9876500001', investor_name: 'A One', city: 'Jaipur', timeline_json: [] }] });
    const { app, calls } = mount(pool);
    await invoke(app, 'POST', '/api/v12138/bolna/webhook', { body: { execution_id: 'EXEC-S', status: 'completed', conversation_duration: 40, recipient_phone_number: '9876500001', user_data: { lead_id: 'FB2B-1' }, extracted_data: { lead_temperature: 'STUDENT_WRONG_NUMBER' } } });
    await invoke(app, 'POST', '/api/v12138/bolna/webhook', { body: { execution_id: 'EXEC-SHORT', status: 'completed', conversation_duration: 9, recipient_phone_number: '9876500001', user_data: { lead_id: 'FB2B-1' } } });
    ok(calls.fetches.length === 0, '157.4j no kit for STUDENT_WRONG_NUMBER or calls under 15s');
  }
  {
    const pool = mockPool({ leads: [] });
    const { app, calls } = mount(pool);
    const w = await invoke(app, 'POST', '/api/v12138/bolna/webhook', { body: { execution_id: 'EXEC-IN', status: 'completed', conversation_duration: 35, telephony_data: { call_type: 'inbound', from_number: '+919812300099' }, extracted_data: { lead_temperature: 'WARM', city_and_area: 'Bhilwara' } } });
    const pool2 = mockPool({ leads: [] });
    const m2 = mount(pool2);
    await invoke(m2.app, 'POST', '/api/v12138/bolna/webhook', { body: { execution_id: 'EXEC-IN2', status: 'completed', conversation_duration: 35, telephony_data: { call_type: 'inbound', from_number: '+919812300088' }, extracted_data: { lead_temperature: 'STUDENT_WRONG_NUMBER' } } });
    ok(w.body.leadUpserted === true && w.body.leadId === 'FB2B-99001' && calls.ingests[0].payload.phone === '9812300099' && /Bolna AI/.test(calls.ingests[0].payload.source) && m2.calls.ingests.length === 0,
      '157.4k inbound brand-new number -> Franchise lead upserted via v854 ingest (not for STUDENT_WRONG_NUMBER)');
    const secretPool = mockPool({ leads: [] }); secretPool.st.cfg.webhook_secret = 'gate157-secret';
    const ms = mount(secretPool);
    const w401 = await invoke(ms.app, 'POST', '/api/v12138/bolna/webhook', { body: { execution_id: 'X' } });
    const p401 = await invoke(ms.app, 'POST', '/api/v12138/bolna/webhook/pre-transfer', { body: { call_sid: 'X' } });
    ok(w401.statusCode === 401 && p401.statusCode === 401, '157.4l webhook secret still enforced on /webhook and /webhook/pre-transfer');
  }

  // ------------------------------------------------------------ 157.5 pre-transfer
  const brief = B.buildPreTransferBriefV12143({ name: 'A One', mobile10: '9876500001', city: 'Jaipur', summary: 'Wants Master franchise, budget 25L' });
  const bl = brief.split('\n');
  ok(bl.length === 3 && bl[0] === '🔥 LIVE TRANSFER INCOMING — PICK UP NOW!' && bl[1] === '👤 A One (9876500001) | 📍 Jaipur' && bl[2] === '💬 Wants Master franchise, budget 25L',
    '157.5a exact 3-line brief format');
  {
    const pool = mockPool({ leads: [{ lead_id: 'FB2B-1', mobile_10: '9876500001', investor_name: 'A One', city: 'Jaipur', timeline_json: [] }] });
    pool.st.calls['BLN-SID-1'] = { call_id: 'BLN-SID-1', bolna_execution_id: 'SID-1', lead_id: 'FB2B-1', mobile_10: '9876500001', investor_name: 'A One', city: 'Jaipur' };
    const { app, calls } = mount(pool);
    const r = await invoke(app, 'POST', '/api/v12138/bolna/webhook/pre-transfer', { body: { event: 'pre_transfer', reason: 'asked for human', summary: 'Hot investor, Jaipur', transfer_to: '+917413889911', call_sid: 'SID-1' } });
    const tos = calls.fetches.map((f) => f.body.to).sort();
    ok(r.statusCode === 200 && r.body.ok === true && tos.join(',') === '917413850777,917413889911' && calls.fetches.every((f) => f.body.type === 'text' && f.body.text.body.startsWith('🔥 LIVE TRANSFER INCOMING') && f.body.text.body.includes('A One (9876500001) | 📍 Jaipur')),
      '157.5b looks up lead by call_sid; WA text to Dev 7413889911 + Komal (fallback 7413850777) via 10777');
    ok(!JSON.stringify(r.body).includes('7413889911') && !JSON.stringify(r.body).includes('7413850777'), '157.5c response masks alert recipients');
    await new Promise((res) => setImmediate(res));
    ok(pool.st.leadUpdates.some((u) => /BOLNA_LIVE_TRANSFER/.test(u.params[1]) && /last_activity_at = NOW\(\)/.test(u.s)), '157.5d live transfer logged on lead timeline + last_activity_at bumped (after response)');
  }
  {
    const pool = mockPool({ leads: [] });
    const slowPool = Object.assign({}, pool, { query: (sql, p) => (/franchise_b2b_leads_v854|samyak_v12138_bolna_calls WHERE bolna/.test(sql) ? new Promise(() => {}) : pool.query(sql, p)) });
    const { app } = mount(slowPool, { fetchImpl: () => new Promise(() => {}) }); // Meta + PG lookup hang forever
    const t0 = Date.now();
    const r = await invoke(app, 'POST', '/api/v12138/bolna/webhook/pre-transfer', { body: { event: 'pre_transfer', summary: 'x', user_number: '+919876500001', call_sid: 'SID-HANG' } });
    const el = Date.now() - t0;
    ok(r.statusCode === 200 && r.body.ok === true && el < 2000, `157.5e responds 200 { ok: true } in < 2s even when Meta + PG hang (${el}ms)`);
  }
  {
    const base = mockPool({ leads: [] }); base.st.cfg.webhook_secret = 'gate157-secret';
    let hang = true;
    const flaky = Object.assign({}, base, { query: (sql, p) => (hang && /samyak_v12138_bolna_config/.test(sql) ? new Promise(() => {}) : base.query(sql, p)) });
    const { app } = mount(flaky, { fetchImpl: async () => ({ ok: true, status: 200, json: async () => ({ messages: [{ id: 'w' }] }) }) });
    const cold = await invoke(app, 'POST', '/api/v12138/bolna/webhook/pre-transfer', { body: { call_sid: 'S' } });
    hang = false;
    await invoke(app, 'GET', '/api/v12138/bolna/config', { email: ROLE_EMAILS.cmd }); // warms the secret cache
    hang = true;
    const bad = await invoke(app, 'POST', '/api/v12138/bolna/webhook/pre-transfer', { body: { call_sid: 'S' } });
    const good = await invoke(app, 'POST', '/api/v12138/bolna/webhook/pre-transfer', { body: { call_sid: 'S' }, headers: { 'x-bolna-webhook-secret': 'gate157-secret' } });
    ok(cold.statusCode === 503 && bad.statusCode === 401 && good.statusCode === 200, '157.5g slow PG never fails open: 503 before config known, cached secret enforced after');
  }
  ok(/app\.post\('\/api\/v12138\/bolna\/webhook\/pre-transfer'/.test(BOLNA_SRC), '157.5f mounted under /api/v12138/bolna/webhook/* (Cloudflare WAF skip rule covers it)');

  // ------------------------------------------------------------ 157.6 client
  ok(CLIENT.includes('🤖 AI Call Selected (') && CLIENT.includes('🚀 AI Call Batch (up to 1,000)') && /aiBatchButtonsHtmlV12143\(selCnt\)/.test(CLIENT) && /\/api\/v12138\/bolna\/batch-meta/.test(CLIENT),
    '157.6a toolbar: AI Call Selected (N) + AI Call Batch next to Assign / Round-Robin, gated by server batch-meta (403 -> hidden)');
  ok(/\+917965862944/.test(CLIENT) && /~\$0\.04 \/ ~₹3\.70 per connected min/.test(CLIENT) && /<option value="3">3<\/option><option value="5" selected>5 \(default\)<\/option><option value="8">8<\/option>/.test(CLIENT) && /id="smyk12143BatchSkip24h" checked/.test(CLIENT),
    '157.6b confirm modal: count, Caller ID +917965862944, cost, concurrency 3/5(default)/8, skip-24h checked');
  ok(CLIENT.includes('📞 Batch Running: ${n(b.processed)} / ${n(b.total)} · Initiated ${n(b.initiated)} · Skipped ${n(b.skipped)} · Failed ${n(b.failed)}') && CLIENT.includes('⏹ Stop Batch') && /background:#dc2626[^"]*"[^>]*smyk12143StopAiBatch/.test(CLIENT),
    '157.6c live status bar text + red Stop Batch button');
  {
    const start = CLIENT.indexOf('function bolnaTempBadgeV12143');
    const end = CLIENT.indexOf('window.smyk12143BolnaCallDetailsHtml');
    const sb = { esc: (v) => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;') };
    vm.createContext(sb);
    vm.runInContext(CLIENT.slice(start, end) + '\nthis.f = bolnaCallDetailsHtmlV12143;', sb);
    const html = sb.f({ type: 'BOLNA_AI_CALL', leadTemperature: 'HOT', nextAction: 'Visit', cityAndArea: 'Jaipur', spaceAndBudget: '1000 sqft', backgroundAndNotes: '<b>x</b>', recordingUrl: 'https://r/1.mp3' });
    ok(/🔥 HOT/.test(html) && /Next Action/.test(html) && /City &amp; Area|City & Area/.test(html) && /Space & Budget/.test(html) && /Background & Notes/.test(html) && html.includes('&lt;b&gt;x&lt;/b&gt;') && sb.f({ type: 'CALL_DISPOSITION', leadTemperature: 'HOT' }) === '',
      '157.6d drawer: HOT/WARM/COLD badge + 5 extracted fields (escaped), only on Bolna events');
  }
  ok(/\$\{bolnaCallDetailsHtmlV12143\(ev\)\}\s*\$\{ev\.recordingUrl \? `/.test(CLIENT) && /<audio controls preload="none" src="\$\{esc\(ev\.recordingUrl\)\}"/.test(CLIENT),
    '157.6e drawer timeline keeps inline <audio controls src=recording_url> for Bolna calls');

  // ------------------------------------------------------------ 157.7 preservation
  ok(/app\.post\('\/api\/v12138\/bolna\/call-lead'/.test(BOLNA_SRC) && /app\.post\('\/api\/v12138\/bolna\/config'/.test(BOLNA_SRC) && /app\.get\('\/api\/v12138\/bolna\/calls'/.test(BOLNA_SRC) && CLIENT.includes('window.smyk12138TriggerBolnaAiCall'),
    '157.7a single-lead AI Call, config + call log routes and client trigger preserved');
  {
    const pool = mockPool({ leads: [{ lead_id: 'FB2B-1', mobile_10: '9876500001', investor_name: 'A One', city: 'Jaipur', timeline_json: [] }] });
    const { app } = mount(pool);
    const rk = await invoke(app, 'POST', '/api/v12138/bolna/call-lead', { email: ROLE_EMAILS.karan, body: { leadId: 'FB2B-1', dryRun: true } });
    const rp = await invoke(app, 'POST', '/api/v12138/bolna/call-lead', { email: ROLE_EMAILS.partner, body: { leadId: 'FB2B-1', dryRun: true } });
    const rs = await invoke(app, 'POST', '/api/v12138/bolna/call-lead', { email: ROLE_EMAILS.support, body: { leadId: 'FB2B-1', dryRun: true } });
    ok(rk.statusCode === 200 && rk.body.status === 'DRY_RUN_VALIDATED' && rp.statusCode === 403 && rs.statusCode === 403, '157.7b single-lead AI Call RBAC unchanged (BDM rep 200, Partner / Support 403)');
  }
  ok(/mountSamyakV12138BolnaRoutes\(app, \{ getPool: \(\) => pool, samyakV700, samyakV854 \}\)/.test(INDEX_SRC) && /require\('\.\/samyak_v12143_franchise_intake_guard'\)/.test(V854_SRC) && fs.existsSync(path.join(SRV, 'samyak_v12143_franchise_intake_guard.js')),
    '157.7c index.js passes samyakV854 to Bolna; v854 still requires samyak_v12143_franchise_intake_guard');
  ok(!/console\.(log|error)\([^)]*(BOLNA_API_KEY|ACCESS_TOKEN|metaToken|apiKey|token\b)/.test(BOLNA_SRC) && !/process\.env\.SAMYAK_PORTAL_ORIGIN_KEY/.test(BOLNA_SRC), '157.7d no secret is ever logged by the Bolna engine');
  ok(/GREATEST\(COALESCE\(last_activity_at/.test(BOLNA_SRC), '157.7e current-filter batch keeps the recently-worked sort order');

  // ------------------------------------------------------------ 157.8 v12.1.43 UI declutter (More ▾ dropdowns)
  {
    const topFn = CLIENT.slice(CLIENT.indexOf('function topActionBarHtmlV12143'), CLIENT.indexOf('function bucketMoreHtmlV12143'));
    const visible = topFn.slice(topFn.indexOf('return `'));
    const visibleBeforeMenu = visible.slice(0, visible.indexOf("${ddMenuHtmlV12143('smyk854TopMoreDdV12143'"));
    ok(/⚡ 5-Stage Automations &amp; WA Templates/.test(visibleBeforeMenu) && /💬 10777 WA Chat/.test(visibleBeforeMenu) && /➕ Add Franchise Lead/.test(visibleBeforeMenu) && /'More ▾'/.test(visibleBeforeMenu) &&
       !/BDM &amp; Incentive|Territory &amp; Battlecard|Import &amp; Map|Royalty Calc|Workdesk · Meritto/.test(visibleBeforeMenu) && /flex-wrap:nowrap/.test(CLIENT.slice(CLIENT.indexOf('data-v12143-top-bar'), CLIENT.indexOf('data-v12143-top-bar') + 200)),
      '157.8a top bar: only Automations, 10777 WA Chat, + Add Franchise Lead and More ▾ on one line');
    ok(["key: 'WORKDESK'", "key: 'SCORECARD'", "key: 'TERRITORY'", "key: 'MERITTO_SYNC'", "key: 'ROYALTY_R85'"].every(k => topFn.includes(k)) && /if \(acl\.canImportMeritto\) moreItems\.push/.test(topFn) && /launchFranchiseRoyaltyCalcV12127/.test(topFn),
      '157.8b More ▾ holds Workdesk, BDM & Incentive, Territory, Import & Map (ACL-gated) and Royalty Calc (R85) — handlers preserved');
    ok(/viewMode: 'WORKDESK'/.test(CLIENT) && /const activeMore = mode !== 'WORKDESK' \? moreItems\.find\(it => it\.active\) : null/.test(topFn) && /data-v12143-back-workdesk="1"[^>]*onclick="window\.smyk854SetMode\('WORKDESK'\)"/.test(topFn),
      '157.8c Workdesk stays default; a More view highlights More ▾ with its label + 1-click ↩ Workdesk');
    ok(/BUCKET_MORE_IDS_V12143 = \['HOT', 'INTERESTED', 'NURTURE_LATER', 'DEAL_DONE', 'COLD_ARCHIVE'\]/.test(CLIENT) && /buckets\.filter\(\(\[id\]\) => !BUCKET_MORE_IDS_V12143\.includes\(id\)\)/.test(CLIENT) &&
       ["'ALL_ACTIVE', '⚡ Active Pipeline'", "'MINE', '👤 My Bucket'", "'UNTOUCHED', '🆕 Untouched in Active (0-Call)'", "'TODAY_OVERDUE', '⏰ Today & Overdue'", "'ALL_9429', '📚 All Meritto (Live)'", "'QUARANTINE', '⚠️ Non-Meritto Quarantine'"].every(x => CLIENT.includes(x)),
      '157.8d bucket bar: 6 visible pills; Hot / Interested / Average & Later / Deal Done / Cold moved into More ▾');
    const bFn = CLIENT.slice(CLIENT.indexOf('function bucketMoreHtmlV12143'), CLIENT.indexOf('window.smyk854CloseDdV12143 = '));
    ok(/count: cnt/.test(bFn) && /onclick: `window\.smyk854SetBucket\('\$\{id\}'\)`/.test(bFn) && /\$\{act \? `\$\{act\[1\]\} ▾` : 'More ▾'\}/.test(bFn) && /smyk854-bucket-cnt">\$\{Number\(act\[2\]/.test(bFn),
      '157.8e bucket More ▾ keeps live counts + click handlers; active filter shows its label + count on the More pill');
    ok(/document\.addEventListener\('click'/.test(CLIENT) && /e\.key === 'Escape'\) window\.smyk854CloseDdV12143\(\)/.test(CLIENT) && /position:fixed;z-index:100008/.test(CLIENT),
      '157.8f dropdowns close on outside click / Escape; fixed-position menus never clipped');
    // v12.1.46 (Gate 164) bumped the bundle to ?v=12146…&p=164; any build ≥ p=158 satisfies this gate.
    ok(/samyak-v854-franchise-meritto-b2b\.js\?v=121\d\d&b=121\d\d&z=121\d\d&p=(\d+)/.test(read(SRV, 'mumbai_v34_hybrid_engine.js')) && Number(read(SRV, 'mumbai_v34_hybrid_engine.js').match(/samyak-v854-franchise-meritto-b2b\.js\?[^"']*&p=(\d+)/)[1]) >= 158, '157.8g Franchise bundle cache-bust &p≥158');
  }

  // ------------------------------------------------------------ 157.9 Inbound caller context lookup
  {
    const lookupPool = (opts = {}) => {
      const base = mockPool({ leads: [] });
      base.st.cfg.webhook_secret = opts.secret === undefined ? 'gate157-secret' : opts.secret;
      const seen = [];
      return Object.assign({}, base, {
        seen,
        query: (sql, p) => {
          const q = String(sql);
          if (/FROM franchise_b2b_leads_v854/.test(q)) { seen.push(q); if (opts.hang) return new Promise(() => {}); if (opts.fail) return Promise.reject(new Error('db down')); return Promise.resolve({ rows: p[0] === '9811100001' ? [{ investor_name: 'Fran Investor', city: 'Kota', stage: 'Interested', owner_name: 'JP - Dev Rathore', notes_summary: 'Has 1200 sqft', last_summary: 'Asked for ROI sheet' }] : [] }); }
          if (/FROM admissions/.test(q)) { seen.push(q); if (opts.hang) return new Promise(() => {}); if (opts.fail) return Promise.reject(new Error('db down')); return Promise.resolve({ rows: p[0] === '9822200002' && p[1] === '0002' ? [{ student_name: 'Adm Student', branch_code: 'RJ - Jaipur - Mansarovar' }] : [] }); }
          if (/FROM mumbai_leados_leads_v530/.test(q)) { seen.push(q); if (opts.hang) return new Promise(() => {}); if (opts.fail) return Promise.reject(new Error('db down')); return Promise.resolve({ rows: p[0] === '9833300003' ? [{ student_name: 'Lead Student', branch_canon: 'RJ - Ajmer', city_or_pin: '305001' }] : [] }); }
          return base.query(sql, p);
        }
      });
    };
    const R = '/api/v12138/bolna/webhook/inbound-lookup';
    const auth = { authorization: 'Bearer gate157-secret' };
    const p1 = lookupPool();
    const { app } = mount(p1);
    const noAuth = await invoke(app, 'GET', R, { query: { contact_number: '+919811100001' } });
    const badAuth = await invoke(app, 'GET', R, { query: { contact_number: '+919811100001' }, headers: { authorization: 'Bearer wrong' } });
    const qsAuth = await invoke(app, 'GET', R, { query: { contact_number: '+919811100001', secret: 'gate157-secret' } });
    ok(noAuth.statusCode === 401 && badAuth.statusCode === 401 && qsAuth.statusCode === 401 && !p1.seen.length, '157.9a inbound-lookup: missing / wrong Bearer (and ?secret=) -> 401 before any lead query');
    const noSec = await invoke(mount(lookupPool({ secret: '' })).app, 'GET', R, { query: { contact_number: '+919811100001' }, headers: auth });
    ok(noSec.statusCode === 503, '157.9b no verifiable secret -> 503 (fail-closed auth)');
    // v12.1.59 (Gate 178): the v12.1.43 fallback handler now applies the same per-agent domain isolation.
    const PRI = 'e0e8596b-45ea-4456-910c-a44252534161'; const ANA = '6562f182-4d19-40b6-8627-9576376bd22b';
    const fr = await invoke(app, 'GET', R, { query: { contact_number: '+91 98111 00001', agent_id: PRI, execution_id: 'e' }, headers: auth });
    const frA = await invoke(app, 'GET', R, { query: { contact_number: '+91 98111 00001', agent_id: ANA }, headers: auth });
    ok(fr.statusCode === 200 && fr.body.caller_type === 'FRANCHISE_LEAD' && fr.body.lead_name === 'Fran Investor' && fr.body.lead_city === 'Kota' && fr.body.stage === 'Interested' && fr.body.owner === 'JP - Dev Rathore' && !JSON.stringify(frA.body).includes('Fran Investor'),
      '157.9c Priya -> FRANCHISE_LEAD { lead_name, lead_city, stage, owner, notes }; Ananya never sees the franchise lead');
    const st = await invoke(app, 'GET', R, { query: { contact_number: '919822200002', agent_id: ANA }, headers: auth });
    const ld = await invoke(app, 'GET', R, { query: { contact_number: '9833300003', agent_id: ANA }, headers: auth });
    ok(st.body.caller_type === 'ENROLLED_STUDENT' && st.body.student_name === 'Adm Student' && ld.body.caller_type === 'STUDENT_LEAD' && ld.body.student_name === 'Lead Student' && !/7413850777|7413810777/.test(JSON.stringify([st.body, ld.body])),
      '157.9d Ananya: admissions (then student lead) context, never Franchise lines');
    const nw = await invoke(app, 'GET', R, { query: { contact_number: '+919844400004', agent_id: ANA }, headers: auth });
    const noAg = await invoke(app, 'GET', R, { query: { contact_number: '+919811100001' }, headers: auth });
    ok(nw.statusCode === 200 && nw.body.caller_type === 'UNKNOWN' && JSON.stringify(noAg.body) === '{"caller_type":"UNKNOWN"}',
      '157.9e unknown number -> UNKNOWN; missing agent_id -> { caller_type: UNKNOWN } (fail closed)');
    const failR = await invoke(mount(lookupPool({ fail: true })).app, 'GET', R, { query: { contact_number: '+919811100001', agent_id: PRI }, headers: auth });
    const t0 = Date.now();
    const hangR = await invoke(mount(lookupPool({ hang: true })).app, 'GET', R, { query: { contact_number: '+919811100001', agent_id: PRI }, headers: auth });
    const hangMs = Date.now() - t0;
    ok(failR.statusCode === 200 && failR.body.caller_type === 'UNKNOWN' && hangR.statusCode === 200 && hangR.body.caller_type === 'UNKNOWN' && hangMs < 400,
      `157.9f DB error or hang -> HTTP 200 UNKNOWN within the 150ms lookup budget (hang case ${hangMs}ms)`);
    const admSql = p1.seen.find((q) => /FROM admissions/.test(q)) || '';
    ok(/mobile_last4 = \$2/.test(admSql) && /regexp_replace\(COALESCE\((a\.)?mobile_raw, ''\), '\\D', '', 'g'\)/.test(admSql) && /app\.get\('\/api\/v12138\/bolna\/webhook\/inbound-lookup'/.test(BOLNA_SRC),
      '157.9g admissions match uses indexed mobile_last4 + full 10-digit \\D strip; route under /webhook/* (WAF skip)');
    ok(B.inboundLookupAuthV12143('Bearer x', '').status === 503 && B.inboundLookupAuthV12143('', 's').status === 401 && B.inboundLookupAuthV12143('Bearer s', 's') === null, '157.9h pure auth helper: 503 / 401 / pass');
  }

  console.log(`\nGATE 157: ${passes}/${passes + fails} PASS`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error('GATE 157 CRASH', e && e.stack); process.exit(1); });
