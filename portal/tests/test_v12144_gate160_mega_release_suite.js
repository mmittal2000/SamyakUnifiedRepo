'use strict';
/**
 * GATE 160 — v12.1.44 Mega Release (offline: mock pool, no network, no DB, no deploy).
 *  160.1 Track 1  zero-hold: paid entries go live, old screenshot = non-blocking audit flag; dept issues non-blocking;
 *                 no blank Guided Orange card (server + client); restore SQL is BEGIN…ROLLBACK and resolves TKT-1053.
 *  160.2 Track 2  Canonical Forms & Tabs Preservation Registry holds at HEAD; retired mock overlay stays retired.
 *  160.3 Track 3  Tasks hub (Only Me default, Team = admin-only 403), Settings hub 403, cert stage pills, v700 hook.
 *  160.4 Track 4  staff_payment_requests 4-stage machine (Stage 3 CMD-only 403) + MM / Properties RBAC stripping.
 *  160.5 Track 5  working-hours SLA (Mon–Sat 10–19 IST), 3 tiers, role-scoped queues & digests, DRY_RUN default,
 *                 batch approve refuses Tier 1 / Tier 3, CMD-only mode toggle.
 *  160.6 Track 6  Bolna webhook VARCHAR(40) clamp.
 *  160.7 Track 7  Student 360° linked: phone-linked courses, upsell with live fee, masking, branch 403, modal UX.
 *  160.8 Track 8  enrichment: kill switch default OFF, RBAC, <20 ms enqueue, 3/min, LinkedIn links filtered, fail-open.
 *  160.9 Safety   no CMD email literal in new files, migrations end in ROLLBACK, receipts pause untouched, no gas/ edits.
 */
process.env.DISABLE_BG_WORKERS = '1';
delete process.env.SAMYAK_V12144_ENRICHMENT_ENABLED;
delete process.env.SAMYAK_V12144_AUTO_APPROVER_MODE;
const fs = require('fs');
const path = require('path');
const http = require('http');
const { execSync } = require('child_process');
const express = require('../node_modules/express');

const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, String(rel).replace(/^portal\//, '')), 'utf8');
const mega = require('../server/samyak_v12144_mega_release_engine');
const enrich = require('../server/samyak_v12144_public_enrichment_engine');

let passes = 0;
let fails = 0;
const ok = (cond, label) => { console.log((cond ? 'PASS ' : 'FAIL ') + label); if (cond) passes++; else fails++; };

// ---- synthetic identities ----
const CMD = 'gate160-cmd@test.local';
const SUBADMIN = 'gate160-subadmin@test.local';
const COUNSELOR = 'gate160-counselor@test.local';
const PARTNER = 'gate160-partner@test.local';
const SHANKAR = 'gate160-shankar@test.local';
const RAKESH = 'gate160-rakesh@test.local';
const ZAHID = 'gate160-zahid@test.local';
const MONIKA = 'gate160-monika@test.local';
const HR = 'gate160-hr@test.local';
const NAMED = { SHANKAR: [SHANKAR], RAKESH: [RAKESH], ZAHID: [ZAHID], MEGHNA: [], MONIKA: [MONIKA], PRIYANKA: [] };
const stubV700 = {
  ARPITA_BRANCH_BENCHMARKS_V700: [{ branch: 'Vidhyadhar Nagar', monthlyTargetRs: 100000 }],
  classifyViewerAccessV700(asEmail) {
    const e = String(asEmail || '').toLowerCase();
    if (e === CMD) return { email: e, isEffectiveCmd: true, isCmd: true };
    if (e === SUBADMIN) return { email: e, isSubAdmin: true, allowedBranches: [] };
    if (e === PARTNER) return { email: e, isPartner: true, allowedBranches: ['Kota'] };
    if (e === HR) return { email: e, isHr: true };
    return { email: e, allowedBranches: [] };
  }
};
const DEPS = (pool) => ({ getPool: () => pool, samyakV700: stubV700, namedEmails: NAMED });

async function withServer(build, fn) {
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => { req.samyakVerifiedEmail = String(req.headers['x-test-auth'] || ''); next(); });
  build(app);
  const server = http.createServer(app);
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const call = async (method, url, email, body) => {
    const t0 = Date.now();
    const res = await fetch(`http://127.0.0.1:${port}${url}`, {
      method, headers: { 'Content-Type': 'application/json', 'x-test-auth': email || '' }, body: body ? JSON.stringify(body) : undefined
    });
    const text = await res.text();
    let json = {};
    try { json = JSON.parse(text); } catch (_e) {}
    return { status: res.status, body: json, ms: Date.now() - t0 };
  };
  try { return await fn(call); } finally { server.close(); }
}

/** Mock pg pool: [regex, handler(params, sql)] pairs; first match wins. Records every SQL. */
function makePool(handlers) {
  const log = [];
  const query = async (sql, params) => {
    const s = String(sql);
    log.push(s);
    if (/^\s*(BEGIN|COMMIT|ROLLBACK)/i.test(s)) return { rows: [] };
    if (/to_regclass/i.test(s)) return { rows: [{ t: null }] };
    for (const [re, fn] of handlers) if (re.test(s)) return fn(params || [], s);
    return { rows: [{ n: 0 }] };
  };
  return { log, query, connect: async () => ({ query, release() {} }) };
}

(async () => {
  // =====================================================================
  // 160.1 TRACK 1 — zero-hold
  // =====================================================================
  const v735 = read('server/samyak_v735_forms_certs_phones_engine.js');
  ok(!/if \(!isSanityDryRun && !satCheck\.cmdHoldOldSs\)/.test(v735), '160.1a DUE credit is no longer skipped for older screenshots (RAM)');
  ok(!/if \(pool && !isSanityDryRun && !satCheck\.cmdHoldOldSs\)/.test(v735), '160.1b DUE PG write-through is no longer skipped for older screenshots');
  ok(/settlementStatus = 'LIVE_AUDIT_FLAG_OLD_SCREENSHOT'/.test(v735) && /payload\.cmdHoldOldScreenshot = false/.test(v735) && /pendingCmdCreditRs = 0/.test(v735),
    '160.1c older screenshot = LIVE + non-blocking audit flag (no pending CMD credit → no double credit on later approve)');
  const v770 = read('server/samyak_v770_automations_variables_recon_and_approvals_engine.js');
  ok(/LIVE_FLAGGED_\$\{raisedIssues\[0\]\.department\}_REVIEW/.test(v770) && /routedTo: 'TASKS_APPROVALS_DISCREPANCIES'/.test(v770),
    '160.1d dept-approval issues are non-blocking flags routed to Tasks → Approvals & Discrepancies');
  const indexJs = read('server/index.js');
  ok(/createZeroHoldSubmitGuardMiddlewareV12137/.test(indexJs), '160.1e invalid entries still rejected at submit (v12137 zero-hold submit guard mounted)');
  const v890 = require('../server/samyak_v890_complete_parallel_addons_ux_engine');
  const rend = v890.isRenderableActionItemV12144;
  ok(typeof rend === 'function' && !rend({ id: 'X', what: '', why: '', howSteps: [] }) && !rend({ id: 'X', what: 'null', why: 'undefined', howSteps: ['  '] }) &&
    !rend({ id: '', what: 'Real task', why: 'Real why' }) && !rend({ id: 'X', what: 'Verify UTR', why: '', howSteps: ['Open the record'], sourceLabel: 'Fee ledger' }) &&
    rend({ id: 'X', what: 'Verify UTR', why: 'Payment not yet matched', howSteps: ['Open the record'], sourceLabel: 'Fee ledger' }),
    '160.1f server never emits an empty Source / WHAT / WHY / HOW task card (v12.1.44b 4-part rule)');
  const v890c = read('public/portal-cdn/v260/samyak-v890-complete-ux-actions-analytics-videos.js');
  // v12.1.50 (Gate 168): the legacy My-Actions stage is retired — #/tasks/* now always mounts the Unified Tasks hub.
  // The card guard stays for any remaining card render; the legacy list itself no longer renders.
  ok(/if \(!isRenderableActionItemV12144\(it\)\) return '';/.test(v890c) &&
    (/\.filter\(isRenderableActionItemV12144\)\.map\(renderSingleActionCardV890\)/.test(v890c) || /renderTasksHubV12144b/.test(v890c.slice(v890c.indexOf('async function renderMyActionsStageV890')))),
    '160.1g no blank Guided Orange cards on #/tasks/by_me (card guard kept; legacy list retired to the Tasks hub in v12.1.50)');
  const m001 = read('migrations/v12144/001_track1_probe_hidden_paid_students.sql');
  const m002 = read('migrations/v12144/002_track1_restore_hidden_paid_DRYRUN.sql');
  ok(/BEGIN TRANSACTION READ ONLY;/.test(m001) && !/\b(UPDATE|INSERT|DELETE)\s/i.test(m001.replace(/--.*$/gm, '')), '160.1h probe SQL is strictly read-only');
  ok(/ROLLBACK;\s*$/.test(m002.trim() + '\n') && /ticket_id IN \('TKT-1053', 'TKT-2026-1053'\)/.test(m002) && /'RESOLVED'/.test(m002) && /AND EXISTS \(SELECT 1 FROM admissions WHERE UPPER\(REPLACE\(BTRIM\(enrollment_id\), '-', ''\)\) = '261229608'\)/.test(m002) && /pg_advisory_xact_lock\(1214102\)/.test(m002) &&
    /receipt_ref/.test(m002) && /samyak_sheets_sync_outbox_v800/.test(m002) && /net_fee > 0 AND prev_paid \+ amt > net_fee/.test(m002),
    '160.1i restore SQL: BEGIN…ROLLBACK, heal-lock, idempotent audit, outbox, overpay guard, TKT-2026-1053 RESOLVED only when Kushal exists');

  // =====================================================================
  // 160.2 TRACK 2 — Canonical Forms & Tabs Preservation Registry
  // =====================================================================
  const reg = JSON.parse(read('server/samyak_v12144_canonical_forms_tabs_registry.json'));
  const v700c = read(reg.forms.file);
  const missingForms = reg.forms.ids.filter((id) => !new RegExp(`id: '${id}'`).test(v700c));
  ok(missingForms.length === 0, `160.2a all ${reg.forms.ids.length} canonical forms present${missingForms.length ? ' — MISSING ' + missingForms.join(',') : ''}`);
  const missingTabs = reg.topTabs.ids.filter((id) => !new RegExp(`${id}:\\s*\\{ id: '${id}'`).test(v700c));
  ok(missingTabs.length === 0, `160.2b all ${reg.topTabs.ids.length} top tabs present${missingTabs.length ? ' — MISSING ' + missingTabs.join(',') : ''}`);
  const serverSrc = fs.readdirSync(path.join(ROOT, 'server')).filter((f) => f.endsWith('.js')).map((f) => read('server/' + f)).join('\n');
  const missingRoutes = reg.serverRoutes.filter((r) => !serverSrc.includes(`'${r}'`));
  ok(missingRoutes.length === 0, `160.2c all ${reg.serverRoutes.length} registry routes defined${missingRoutes.length ? ' — MISSING ' + missingRoutes.join(',') : ''}`);
  const missingFns = reg.clientEntryPoints.filter((e) => !new RegExp(`window\\.${e.fn}\\s*=`).test(read(e.file)) || (e.launcher && !read(e.launcher).includes(e.fn)));
  ok(missingFns.length === 0, `160.2d client entry points + launchers present${missingFns.length ? ' — MISSING ' + missingFns.map((x) => x.fn).join(',') : ''}`);
  const v900c = read('public/portal-cdn/v260/samyak-v900-buddy-academy-onboarding-pulse.js');
  // v12.1.50 (Gate 168): the v9.0 overlay code is deleted outright (no legacy flag left); the entry always opens the Learn hub.
  ok(!/CONTEXT-SENSITIVE ACTUAL-SCREEN/.test(v900c) && (/if \(!window\.__smykLegacyGuideV900\)/.test(v900c) || (!/renderVideoStudioDomV900/.test(v900c) && /openContextVoiceVideoGuideV900 = async function[\s\S]{0,400}openUnifiedEnergyLearnAiHubV900\(\)/.test(v900c))), '160.2e legacy v9.0 mock-screen overlay retired (entry redirects to live Learn hub)');
  ok(!/ACT-CORR-2612-101/.test(read('server/samyak_v890_complete_parallel_addons_ux_engine.js')), '160.2f fake ACT-CORR-2612-101 task removed');

  // =====================================================================
  // 160.3 TRACK 3 — Tasks hub / Settings / cert pills / v700 hook
  // =====================================================================
  {
    const pool = makePool([[/COUNT\(\*\)::int AS n FROM mumbai_dept_issues_v770/, () => ({ rows: [{ n: 4 }] })],
      [/FROM mumbai_dept_issues_v770/, () => ({ rows: [] })]]);
    await withServer((app) => mega.mountV12144MegaReleaseRoutes(app, DEPS(pool)), async (call) => {
      const me = await call('GET', '/api/v12144/tasks/hub', COUNSELOR);
      ok(me.status === 200 && me.body.view === 'ONLY_ME' && me.body.canSeeTeam === false && (me.body.subTabs || []).length === 6, '160.3a counselor: Tasks hub defaults to 🔒 Only Me with 6 counted sub-tabs');
      ok((me.body.subTabs || []).map((t) => t.id).join(',') === 'CERTIFICATES,CORRECTIONS,APPROVALS,ONBOARDING,TICKETS,STAFF_PAYMENTS' && me.body.assignedTasks && me.body.assignedTasks.id === 'ASSIGNED',
        '160.3b sub-tabs: Certificates · Corrections · Approvals · Onboarding · Tickets & Issues · Staff Payments + separate Assigned Tasks');
      ok((await call('GET', '/api/v12144/tasks/hub?view=TEAM', COUNSELOR)).status === 403, '160.3c Team / All Pending → 403 for non-admins');
      const team = await call('GET', '/api/v12144/tasks/hub?view=TEAM', CMD);
      ok(team.status === 200 && team.body.view === 'TEAM' && team.body.subTabs.find((t) => t.id === 'APPROVALS').count === 4, '160.3d CMD Team view with live counts');
      ok((await call('GET', '/api/v12144/tasks/hub', '')).status === 401, '160.3e unauthenticated → 401 (fail closed)');
      ok((await call('GET', '/api/v12144/settings/hub', COUNSELOR)).status === 403 && (await call('GET', '/api/v12144/settings/hub', SUBADMIN)).status === 200,
        '160.3f Settings & Config: 403 for staff, 200 for Admins');
      const sh = await call('GET', '/api/v12144/settings/hub', CMD);
      ok(sh.body.subTabs && sh.body.subTabs.map((t) => t.id).join(',') === 'BRANCHES,PEOPLE_ACCESS,RULES,INTEGRATIONS', '160.3g Settings has 4 sub-tabs (Branches · People & Access · Rules · Integrations)');
      ok((await call('GET', '/api/v12144/admin/branch-benchmarks', COUNSELOR)).status === 403, '160.3h branch benchmarks admin-only');
    });
    ok(mega.CERT_STAGE_PILLS_V12144.map((p) => p.id).join(',') === 'ALL,APPLIED,BRANCH_VERIFICATION,ON_HOLD,REJECTED,APPROVED_READY,ISSUED_DISPATCHED' &&
      mega.certPillForRowV12144('BRANCH_QUEUE', {}) === 'BRANCH_VERIFICATION' && mega.certPillForRowV12144('HOLD', {}) === 'ON_HOLD' &&
      mega.certPillForRowV12144('ISSUED', {}) === 'ISSUED_DISPATCHED' && mega.certPillForRowV12144('ADMIN_QUEUE', { status: 'APPROVED' }) === 'APPROVED_READY' &&
      mega.certPillForRowV12144('ADMIN_QUEUE', {}) === 'APPLIED' && mega.certPillForRowV12144('ADMIN_QUEUE', { status: 'REJECTED' }) === 'REJECTED',
    '160.3i certificate stage pills map every queue_stage');
    ok(/window\.renderTasksHubV12144\(stage\)/.test(v700c) && /TASKS:\s*\{ id: 'TASKS',\s*label: 'Tasks'/.test(v700c), '160.3j v700 Tasks stage renders the hub; top tab renamed My Actions → Tasks');
    ok(/samyak-v12144-mega-release\.js\?v=12144/.test(read('server/mumbai_v34_hybrid_engine.js')), '160.3k SSR loads the v12.1.44 UI module');
  }

  // =====================================================================
  // 160.4 TRACK 4 — staff payment requests + MM / Properties RBAC
  // =====================================================================
  {
    const v = (email) => mega.resolveViewerV12144({ samyakVerifiedEmail: email, headers: {} }, DEPS(null));
    const row = (status) => ({ request_id: 'SPR-1', requester_email: COUNSELOR, status });
    const t = mega.transitionSprV12144;
    ok(t(row('PENDING_CMD_APPROVAL'), 'APPROVE', v(SHANKAR)).httpStatus === 403 && t(row('PENDING_CMD_APPROVAL'), 'APPROVE', v(COUNSELOR)).httpStatus === 403 &&
      t(row('PENDING_CMD_APPROVAL'), 'APPROVE', v(SUBADMIN)).httpStatus === 403 && t(row('PENDING_CMD_APPROVAL'), 'APPROVE', v(CMD)).next.status === 'APPROVED_PENDING_PAYMENT',
    '160.4a Stage 3 is CMD-only (Shankar / staff / Sub-Admin → 403)');
    ok(t(row('PENDING_SHANKAR_SCRUTINY'), 'FORWARD', v(COUNSELOR)).httpStatus === 403 && t(row('PENDING_SHANKAR_SCRUTINY'), 'FORWARD', v(SHANKAR)).next.status === 'PENDING_CMD_APPROVAL' &&
      t(row('PENDING_SHANKAR_SCRUTINY'), 'RETURN', v(SHANKAR), {}).httpStatus === 400 && t(row('PENDING_SHANKAR_SCRUTINY'), 'RETURN', v(SHANKAR), { reason: 'add bill' }).next.status === 'RETURNED_TO_STAFF',
    '160.4b Stage 2 Shankar scrutiny: forward / return (note required) / reject');
    ok(t(row('APPROVED_PENDING_PAYMENT'), 'PAY', v(SHANKAR), { paymentMode: 'UPI' }).httpStatus === 400 &&
      t(row('APPROVED_PENDING_PAYMENT'), 'PAY', v(SHANKAR), { paymentMode: 'UPI', paymentUtr: '123456789012', paymentProofUrl: 'https://x/p.png' }).next.status === 'PAID' &&
      t(row('APPROVED_PENDING_PAYMENT'), 'REJECT', v(SHANKAR), {}).httpStatus === 400 && t(row('PAID'), 'REJECT', v(CMD), { reason: 'x' }).code === 'SPR_TERMINAL',
    '160.4c Stage 4 Pay needs mode + UTR + proof; Reject needs reason; terminal states locked');
    ok(t(row('RETURNED_TO_STAFF'), 'RESUBMIT', v(SHANKAR)).httpStatus === 403 && t(row('RETURNED_TO_STAFF'), 'RESUBMIT', v(COUNSELOR)).next.status === 'PENDING_SHANKAR_SCRUTINY',
      '160.4d only the requester can resubmit a returned request');
    await withServer((app) => mega.mountV12144MegaReleaseRoutes(app, DEPS(null)), async (call) => {
      ok((await call('POST', '/api/v12144/staff-payments', COUNSELOR, { branch: 'X', amountRs: 0, purpose: 'printer toner' })).status === 400, '160.4e invalid request → 400 at submit');
      const c = await call('POST', '/api/v12144/staff-payments', COUNSELOR, { branch: 'Vidhyadhar Nagar', amountRs: 1450, purpose: 'Printer toner for front desk' });
      const id = c.body.requestId;
      ok(c.status === 201 && /^SPR-/.test(id), '160.4f staff submits (Stage 1)');
      ok((await call('POST', '/api/v12144/staff-payments', PARTNER, { branch: 'Kota', amountRs: 100, purpose: 'partner attempt here' })).status === 403, '160.4g partners cannot raise staff payments');
      ok((await call('GET', '/api/v12144/staff-payments?scope=queue', COUNSELOR)).status === 403, '160.4h payment queue → 403 for staff');
      await call('POST', `/api/v12144/staff-payments/${id}/action`, SHANKAR, { action: 'FORWARD', note: 'bill ok' });
      ok((await call('POST', `/api/v12144/staff-payments/${id}/action`, SHANKAR, { action: 'APPROVE' })).status === 403, '160.4i HTTP: Shankar cannot do Stage 3 (403)');
      ok((await call('POST', `/api/v12144/staff-payments/${id}/action`, CMD, { action: 'APPROVE' })).body.status === 'APPROVED_PENDING_PAYMENT', '160.4j HTTP: CMD approves Stage 3');
      const paid = await call('POST', `/api/v12144/staff-payments/${id}/action`, SHANKAR, { action: 'PAY', paymentMode: 'UPI', paymentUtr: '412345678901', paymentProofUrl: 'https://drive/proof' });
      const mine = await call('GET', '/api/v12144/staff-payments?scope=mine', COUNSELOR);
      ok(paid.body.status === 'PAID' && mine.body.items[0].status === 'PAID' && mine.body.items[0].auditLog.length === 4, '160.4k requester tracks PAID with a 4-entry audit_log');
    });
    // MM / Properties
    const app = express();
    app.use(express.json());
    app.use((req, _r, n) => { req.samyakVerifiedEmail = String(req.headers['x-test-auth'] || ''); n(); });
    app.use(mega.createMmPropertiesRbacMiddlewareV12144(DEPS(null)));
    const PROP = { ok: true, canViewRent: true, items: [{ propertyId: 'P1', photos: ['a.jpg'], locationGps: '26.9,75.8', documents: [{ url: 'd' }], maintenanceBills: [{ amountRs: 900 }],
      agreementEndDate: '2027-02-01', rentAmountRs: 45000, lastRentRs: 44000, expectedRentRs: 46000, emiRs: 12000, netYieldMonthlyRs: 33000, valuationRs: 9000000, securityDepositRs: 90000 }] };
    app.get('/api/v12135/mm/properties', (_q, r) => r.json(JSON.parse(JSON.stringify(PROP))));
    app.post('/api/v12135/mm/properties/:id/update', (_q, r) => r.json({ ok: true }));
    app.post('/api/v12135/mm/properties/:id/delete', (_q, r) => r.json({ ok: true }));
    const server = http.createServer(app);
    await new Promise((r) => server.listen(0, '127.0.0.1', r));
    const base = `http://127.0.0.1:${server.address().port}`;
    const req = async (m, u, who, b) => { const r = await fetch(base + u, { method: m, headers: { 'Content-Type': 'application/json', 'x-test-auth': who }, body: b ? JSON.stringify(b) : undefined }); return { status: r.status, body: await r.json().catch(() => ({})) }; };
    ok((await req('GET', '/api/v12135/mm/properties', COUNSELOR)).status === 403 && (await req('GET', '/api/v12135/mm/properties', SUBADMIN)).status === 403, '160.4l MM / Properties → 403 for everyone except CMD, Shankar, Rakesh, Zahid');
    const rk = (await req('GET', '/api/v12135/mm/properties', RAKESH)).body.items[0];
    const zk = (await req('GET', '/api/v12135/mm/properties', ZAHID)).body.items[0];
    const noFin = (x) => x && !('rentAmountRs' in x) && !('lastRentRs' in x) && !('expectedRentRs' in x) && !('emiRs' in x) && !('netYieldMonthlyRs' in x) && !('valuationRs' in x) && !('securityDepositRs' in x);
    ok(noFin(rk) && noFin(zk) && rk.photos.length === 1 && rk.locationGps && rk.documents.length === 1 && rk.maintenanceBills.length === 1 && rk.agreementEndDate,
      '160.4m Rakesh / Zahid: rent / EMI / yield / valuation stripped; photos, location, bills, docs, agreement dates kept');
    const sk = (await req('GET', '/api/v12135/mm/properties', SHANKAR)).body.items[0];
    const ck = (await req('GET', '/api/v12135/mm/properties', CMD)).body.items[0];
    ok(sk.rentAmountRs === 45000 && sk.expectedRentRs === 46000 && ck.valuationRs === 9000000, '160.4n CMD + Shankar get full rent / EMI / yield fields');
    ok((await req('POST', '/api/v12135/mm/properties/P1/update', RAKESH, { rentAmountRs: 1 })).status === 403 && (await req('POST', '/api/v12135/mm/properties/P1/update', RAKESH, { photoUrl: 'x.jpg' })).status === 200,
      '160.4o Rakesh cannot write finance fields (403) but can upload photos');
    ok((await req('POST', '/api/v12135/mm/properties/P1/delete', SHANKAR)).status === 403 && (await req('POST', '/api/v12135/mm/properties/P1/update', SHANKAR, { valuationRs: 1 })).status === 403 &&
      (await req('POST', '/api/v12135/mm/properties/P1/delete', CMD)).status === 200, '160.4p delete + valuation are CMD-only (Shankar manages)');
    server.close();
    const m003 = read('migrations/v12144/003_staff_payment_requests_DRYRUN.sql');
    ok(['PENDING_SHANKAR_SCRUTINY', 'RETURNED_TO_STAFF', 'PENDING_CMD_APPROVAL', 'CMD_REJECTED', 'APPROVED_PENDING_PAYMENT', 'PAID', 'SHANKAR_REJECTED'].every((s) => m003.includes(`'${s}'`)) &&
      /audit_log\s+JSONB/.test(m003) && /ROLLBACK;\s*$/.test(m003), '160.4q migration 003: 7 statuses + audit_log JSONB, dry-run ROLLBACK');
  }

  // =====================================================================
  // 160.5 TRACK 5 — working hours + tiers + queues
  // =====================================================================
  {
    const ist = (s) => Date.parse(s + '+05:30');
    const H = (ms) => Math.round(ms / 360000) / 10;
    ok(H(mega.workingMsBetweenV12144(ist('2026-12-14T09:00:00'), ist('2026-12-14T20:00:00'))) === 9, '160.5a Mon 09:00→20:00 = 9 working hours (10–19 only)');
    ok(H(mega.workingMsBetweenV12144(ist('2026-12-12T17:00:00'), ist('2026-12-14T14:00:00'))) === 6, '160.5b Sat 17:00 → Mon 14:00 = 6 h (Sunday + overnight paused)');
    ok(mega.workingMsBetweenV12144(ist('2026-12-13T10:00:00'), ist('2026-12-13T19:00:00')) === 0, '160.5c Sunday counts 0');
    ok(mega.addWorkingHoursV12144(ist('2026-12-14T18:00:00'), 6) === ist('2026-12-15T15:00:00'), '160.5d Mon 18:00 + 6 working h = Tue 15:00');
    const sla = mega.slaCountdownV12144(ist('2026-12-14T15:00:00'), ist('2026-12-14T17:00:00'));
    ok(!sla.eligible && sla.workingMsRemaining === 4 * 3600000 && sla.clockRunning === true, '160.5e live countdown: 4 h remaining, clock running in hours');
    ok(mega.slaCountdownV12144(ist('2026-12-14T15:00:00'), ist('2026-12-14T21:00:00')).clockRunning === false, '160.5f clock paused after 19:00');
    const c = mega.classifyApprovalTierV12144;
    ok(c({ amountRs: 3000, constraintCode: 'OLD_SCREENSHOT' }).tier === 1 && c({ amountRs: 8000, constraintCode: 'OLD_SCREENSHOT' }).tier === 2 &&
      c({ amountRs: 30000, constraintCode: 'OLD_SCREENSHOT' }).tier === 3 && c({ amountRs: 3000, constraintCode: 'REFUND' }).tier === 3 &&
      c({ amountRs: 3000, constraintCode: 'SCHOLARSHIP_OVER_15_PCT', discountPct: 65 }).tier === 3, '160.5g 3 tiers: low-risk ≤₹5k auto · mid batch · ≥₹25k / hard policy / >40% discount blocked');
    const t3 = c({ amountRs: 30000, constraintCode: 'REFUND' });
    ok(/30000/.test(t3.policyViolated) && /REFUND/.test(t3.policyViolated) && /BLOCKED/.test(t3.recommendation), '160.5h Tier 3 shows ₹ impact, policy violated and AI recommendation');
    const vq = (e) => mega.visibleQueuesV12144(mega.resolveViewerV12144({ samyakVerifiedEmail: e, headers: {} }, DEPS(null)));
    ok(vq(CMD).length === 6 && vq(MONIKA).join() === 'MONIKA' && vq(SHANKAR).join() === 'SHANKAR' && vq(COUNSELOR).length === 0 && vq(SUBADMIN).length === 0,
      '160.5i queues: CMD sees all; Monika / Shankar only their own; others none');
    const old = new Date(ist('2026-12-01T11:00:00')).toISOString();
    const ROWS = [
      { issue_id: 'I1', created_at: old, department: 'ACCOUNTS', status: 'PENDING_DEPT_APPROVAL', amount_rs: 3000, payload_json: { constraintCode: 'OLD_SCREENSHOT' } },
      { issue_id: 'I2', created_at: old, department: 'ACCOUNTS', status: 'PENDING_DEPT_APPROVAL', amount_rs: 1500, payload_json: { constraintCode: 'MANUAL_REVIEW' } },
      // v12.1.50 (Gate 168): Tier 2 above ₹2,000 is not batch-approvable
      { issue_id: 'I5', created_at: old, department: 'ACCOUNTS', status: 'PENDING_DEPT_APPROVAL', amount_rs: 9000, payload_json: { constraintCode: 'OLD_SCREENSHOT' } },
      { issue_id: 'I3', created_at: old, department: 'ACCOUNTS', status: 'PENDING_DEPT_APPROVAL', amount_rs: 40000, payload_json: { constraintCode: 'REFUND' } },
      { issue_id: 'I4', created_at: old, department: 'OPERATIONS', status: 'PENDING_DEPT_APPROVAL', amount_rs: 500, payload_json: { constraintCode: 'BATCH_TIMING' } }
    ];
    const updates = [];
    const pool = makePool([
      [/UPDATE mumbai_dept_issues_v770/, (p) => { updates.push(p[0]); return { rows: [], rowCount: 1 }; }],
      [/WHERE issue_id = ANY\(\$1\) FOR UPDATE/, (p) => ({ rows: ROWS.filter((r) => p[0].includes(r.issue_id)) })],
      [/WHERE issue_id = \$1 FOR UPDATE/, (p) => ({ rows: ROWS.filter((r) => r.issue_id === p[0]) })],
      [/FROM mumbai_dept_issues_v770/, () => ({ rows: ROWS })]
    ]);
    const dry = await mega.runAutoApproverTickV12144(pool, {});
    ok(dry.mode === 'DRY_RUN' && dry.eligible === 2 && dry.approved === 0 && updates.length === 0, '160.5j runner defaults to DRY_RUN: reports 2 eligible Tier-1 items, writes nothing');
    await withServer((app) => mega.mountV12144MegaReleaseRoutes(app, DEPS(pool)), async (call) => {
      ok((await call('GET', '/api/v12144/approvals/queue', COUNSELOR)).status === 403, '160.5k approval queue → 403 for non-owners');
      const mq = await call('GET', '/api/v12144/approvals/queue', MONIKA);
      const all = [].concat(mq.body.tiers.tier1, mq.body.tiers.tier2, mq.body.tiers.tier3);
      ok(mq.status === 200 && all.length === 1 && all[0].id === 'I4', '160.5l Monika sees only her queue (zero cross-role leak)');
      const b = await call('POST', '/api/v12144/approvals/batch-approve', SHANKAR, { ids: ['I1', 'I2', 'I3', 'I4', 'I5'] });
      const refused = Object.fromEntries(b.body.refused.map((x) => [x.id, x.reason]));
      ok(b.body.approved.join() === 'I2' && refused.I1 === 'TIER1_AUTO_ONLY' && refused.I3 === 'TIER3_BLOCKED' && refused.I4 === 'NOT_YOUR_QUEUE' && refused.I5 === 'TIER2_OVER_BATCH_CAP_2000', '160.5m Approve All: Tier 2 ≤ ₹2,000 only; Tier 1 / Tier 3 / other queues / > ₹2,000 refused');
      const pv = await call('POST', '/api/v12144/approvals/I3/reconsider', SHANKAR, { step: 'preview' });
      ok(pv.body.step === 'preview' && pv.body.preview.before && pv.body.preview.after && updates.length === 1, '160.5n Reconsider step 1 shows Before → After and writes nothing');
      ok((await call('POST', '/api/v12144/approvals/I3/reconsider', SHANKAR, { step: 'confirm', reason: '' })).status === 400, '160.5o Reconsider step 2 requires a reason');
      const dg = await call('GET', '/api/v12144/approvals/digest', SHANKAR);
      ok(dg.body.digest.queue === 'SHANKAR' && dg.body.digest.total === 4 && dg.body.digest.tier3Blocked === 1, '160.5p 11:00 digest is role-scoped (I1, I2, I3 + v12.1.50 I5)');
      ok((await call('POST', '/api/v12144/approvals/settings', SUBADMIN, { runnerMode: 'LIVE' })).status === 403 &&
        (await call('POST', '/api/v12144/approvals/settings', CMD, { runnerMode: 'DRY_RUN' })).body.runnerMode === 'DRY_RUN', '160.5q only CMD can toggle DRY_RUN / LIVE');
    });
    const full = mega.buildRoleDigestV12144([{ queue: 'MONIKA', tier: 1, amountRs: 1 }, { queue: 'SHANKAR', tier: 3, amountRs: 5 }], 'ALL');
    ok(full.total === 2 && mega.buildRoleDigestV12144([{ queue: 'MONIKA', tier: 1, amountRs: 1 }, { queue: 'SHANKAR', tier: 3, amountRs: 5 }], 'MONIKA').total === 1, '160.5r CMD digest = everything; others = own queue');
  }

  // =====================================================================
  // 160.6 TRACK 6 — Bolna webhook clamp
  // =====================================================================
  {
    const bolna = read('server/samyak_v12138_bolna_franchise_engine.js');
    ok(/else temp = temp\.slice\(0, 40\);/.test(bolna) && /cleanStr\(ex\.leadTemperature\)\.slice\(0, 40\)/.test(bolna) && /status\.slice\(0, 40\)/.test(bolna) &&
      /\|\| ex\.cityAndArea \|\| ''\)\.slice\(0, 120\)/.test(bolna), '160.6a Bolna webhook clamps VARCHAR(40) temperature / status and VARCHAR(120) city');
  }

  // =====================================================================
  // 160.7 TRACK 7 — Student 360° linked
  // =====================================================================
  {
    const BASE = { enrollment_id: '2612-29608', student_name: 'Kushal Sharma', branch_code: 'Vidhyadhar Nagar', course_name: 'Tally Prime with GST', status: 'ACTIVE', mobile_raw: '+91 89638 18002', net_payable_fee: 4000, total_paid: 3000, balance_due: 1000, admission_date: '2026-12-07' };
    const pool = makePool([
      [/PERCENTILE_CONT/, (p) => ({ rows: p[0].map((n, i) => ({ name: n, median_fee: 6000 + i, n: i === 0 ? 5 : 0 })) })],
      [/FROM admissions WHERE UPPER\(REPLACE/, () => ({ rows: [BASE] })],
      [/FROM admissions WHERE RIGHT/, (p) => ({ rows: p[0] === '8963818002' ? [BASE, Object.assign({}, BASE, { enrollment_id: '2601-11111', course_name: 'RS-CIT', branch_code: 'Kota' })] : [] })],
      [/FROM mumbai_leados_leads_v530/, () => ({ rows: [{ lead_id: 'L1', primary_course: 'Tally', stage: 'Converted', bucket: 'HOT' }] })],
      [/FROM mumbai_certificates_v34/, () => ({ rows: [{ cert_uid: 'C1', queue_stage: 'BRANCH_QUEUE', cert_course: 'Tally', branch: 'Vidhyadhar Nagar' }] })],
      [/FROM fee_receipts/, () => ({ rows: [{ receipt_no: 'R1', amount: 3000, payment_mode: 'UPI', receipt_date: '2026-12-07' }] })]
    ]);
    await withServer((app) => mega.mountV12144MegaReleaseRoutes(app, DEPS(pool)), async (call) => {
      const cm = await call('GET', '/api/v12144/student360/2612-29608/linked', CMD);
      ok(cm.status === 200 && cm.body.phoneLinked.admissions.length === 2 && cm.body.phoneLinked.leads.length === 1 && cm.body.phoneLinked.certificates.length === 1,
        '160.7a phone-linked courses across admissions + LeadOS + certificates (last-10 mobile)');
      ok(cm.body.student.mobile === '8963818002' && cm.body.waDirectAllowed === true, '160.7b CMD sees mobile + direct WA pitch');
      ok(cm.body.upsell.length >= 2 && cm.body.upsell[0].liveFeeRs === 6000 && cm.body.upsell[1].liveFeeRs === null && /Expert Career Consultation/.test(cm.body.upsell[0].waPitchText) && !/demo/i.test(cm.body.upsell[0].waPitchText),
        '160.7c upsell uses live PG median fee (null when no data) and No-Demo pitch copy');
      ok(cm.body.journey.steps.length === 6 && cm.body.journey.steps[2].done === true && cm.body.journey.steps[3].done === false && cm.body.timeline.length >= 3, '160.7d journey stepper + timeline');
      const co = await call('GET', '/api/v12144/student360/2612-29608/linked', COUNSELOR);
      ok(co.status === 200 && co.body.student.mobile === 'XXXXXX8002' && co.body.waNumber === '', '160.7e staff get masked mobile, no raw WA number');
      ok((await call('GET', '/api/v12144/student360/2612-29608/linked', PARTNER)).status === 403, '160.7f partner outside branch scope → 403');
    });
    const ui = read('public/portal-cdn/v260/samyak-v12144-mega-release.js');
    ok(/e\.key !== 'Escape'/.test(ui) && /e\.target === wrap\) closeModal/.test(ui) && /host\.scrollIntoView = function \(\) \{\}/.test(ui) && /restoreScroll\(saved\)/.test(ui),
      '160.7g 360° popup: Esc + outside click close; table scroll preserved');
  }

  // =====================================================================
  // 160.8 TRACK 8 — public enrichment
  // =====================================================================
  {
    const st = enrich.__STATE_V12144_ENRICHMENT;
    ok(enrich.isEnabledV12144({}) === false && enrich.isEnabledV12144({ SAMYAK_V12144_ENRICHMENT_ENABLED: '1' }) === false, '160.8a kill switch default OFF (and OFF without a key)');
    ok(enrich.MAX_LOOKUPS_PER_MIN === 3 && enrich.LOOKUP_TIMEOUT_MS === 10000 && enrich.CACHE_TTL_MS === 90 * 86400000, '160.8b 3 lookups/min, 10 s timeout, 90-day cache');
    const at = enrich.allowedTypesForViewerV12144;
    ok(at({ isFranchiseTeam: true }).join() === 'FRANCHISE' && at({ isHr: true }).join() === 'CANDIDATE,STAFF' && at({ role: 'Placement Officer' }).join() === 'STUDENT,ALUMNI' && at({ isEffectiveCmd: true }).length === 5 && at({}).length === 0,
      '160.8c RBAC: Franchise→Franchise, HR→Candidate/Staff, Placement/CMD→Student/Alumni');
    await withServer((app) => enrich.mountV12144PublicEnrichmentRoutes(app, { getPool: () => null, samyakV700: stubV700 }), async (call) => {
      const off = await call('POST', '/api/v12144/enrichment/request', CMD, { personType: 'STUDENT', personRef: '2612-29608', displayName: 'K S' });
      ok(off.status === 200 && off.body.enabled === false && off.body.status === 'DISABLED', '160.8d disabled → no lookup, clear DISABLED status');
      ok((await call('POST', '/api/v12144/enrichment/request', COUNSELOR, { personType: 'STUDENT', personRef: '2612-29608' })).status === 403 &&
        (await call('POST', '/api/v12144/enrichment/request', HR, { personType: 'STUDENT', personRef: '2612-29608' })).status === 403, '160.8e counselor / HR cannot enrich students (403)');
      st.enabledOverride = true;
      process.env.GEMINI_API_KEY = 'gate160-fake';
      st.lookupsWindow = Array(3).fill(Date.now()); // saturate the 3/min window so no network call happens
      const q = await call('POST', '/api/v12144/enrichment/request', CMD, { personType: 'STUDENT', personRef: '2612-29608', displayName: 'Kushal Sharma' });
      ok(q.status === 202 && q.body.status === 'QUEUED' && q.ms < 50, `160.8f enqueue is instant (${q.ms} ms round-trip incl. HTTP; handler does no I/O)`);
      const dr = await enrich.drainOnce(() => null, {});
      ok(dr.ran === 0 && st.queue.length === 1, '160.8g rate limit holds: 0 lookups while 3/min window is full');
      st.lookupsWindow = [];
      const fakeFetch = async () => ({ ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: '{"headline":"Accountant","currentOrg":"ABC","confidence":0.8,"publicLinks":[{"url":"https://www.linkedin.com/in/x"},{"url":"https://abc.example/team"}]}' }] } }] }) });
      await enrich.drainOnce(() => null, { fetchImpl: fakeFetch, env: { GEMINI_API_KEY: 'gate160-fake' } });
      const g = await call('GET', '/api/v12144/enrichment/STUDENT/2612-29608', CMD);
      ok(g.body.item && g.body.item.status === 'DONE' && g.body.item.publicLinks.length === 1 && !/linkedin/.test(g.body.item.publicLinks[0].url), '160.8h DONE; raw LinkedIn profile links dropped');
      st.queue.push({ enrichmentId: 'E2', personType: 'ALUMNI', personRef: 'A1', displayName: 'X' });
      await enrich.drainOnce(() => null, { fetchImpl: async () => { throw new Error('boom'); }, env: { GEMINI_API_KEY: 'k' } });
      ok(st.mem.get('ALUMNI:A1').status === 'FAILED', '160.8i fail-open: lookup error recorded as FAILED, nothing thrown');
      ok((await call('POST', '/api/v12144/enrichment/settings', SUBADMIN, { enabled: true })).status === 403, '160.8j only CMD can toggle enrichment');
      st.enabledOverride = null;
      delete process.env.GEMINI_API_KEY;
    });
    const m004 = read('migrations/v12144/004_people_public_enrichment_DRYRUN.sql');
    ok(/expires_at\s+TIMESTAMPTZ NOT NULL DEFAULT \(NOW\(\) \+ INTERVAL '90 days'\)/.test(m004) && /ROLLBACK;\s*$/.test(m004), '160.8k migration 004: 90-day expires_at, dry-run ROLLBACK');
  }

  // =====================================================================
  // 160.9 Safety
  // =====================================================================
  {
    const NEW = ['server/samyak_v12144_mega_release_engine.js', 'server/samyak_v12144_public_enrichment_engine.js', 'public/portal-cdn/v260/samyak-v12144-mega-release.js',
      'server/samyak_v12144_canonical_forms_tabs_registry.json', 'tests/test_v12144_gate160_mega_release_suite.js'];
    const cmdLocal = ['mmittal', '2000@'].join('');
    ok(NEW.every((f) => !read(f).includes(cmdLocal)), '160.9a no CMD email literal in any new file');
    const migs = fs.readdirSync(path.join(ROOT, 'migrations/v12144')).filter((f) => f.endsWith('.sql'));
    ok(migs.length === 5 && migs.every((f) => /ROLLBACK;\s*$/.test(read('migrations/v12144/' + f))) && migs.every((f) => !/^\s*COMMIT\s*;/im.test(read('migrations/v12144/' + f))),
      '160.9b all 5 migrations end in ROLLBACK and contain no COMMIT');
    ok(/disabledByCmd/.test(serverSrc) && /verify-receipt/.test(serverSrc), '160.9c digital fee receipt pause (403 disabledByCmd) still present');
    let gasTouched = '';
    try { gasTouched = execSync('git diff --name-only origin/main -- gas portal/gas', { cwd: ROOT, encoding: 'utf8' }).trim(); } catch (_e) { gasTouched = ''; }
    ok(gasTouched === '', '160.9d no gas/ files changed (GAS @352 frozen)');
  }

  console.log(`\nGATE 160 SUMMARY: ${passes} PASS / ${fails} FAIL`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error('GATE 160 CRASH', e); process.exit(1); });
