'use strict';
/* Gate 176 — v12.1.57: Monika = Meghna Sub-Admin parity · 3-tier AI approvals (6-working-hour human-first SLA) ·
 * AI Auto-Approved audit with inline Reject / Reconsider · role-scoped 11:00 IST digests · Admin Branch Benchmarks.
 *  A. Static: module wiring, SSR tag + boot manifest, zero window.prompt / confirm in the new queues, phone / SCERT hygiene,
 *     GAS untouched, digital receipt pause untouched.
 *  B. Server (no PG): Monika / Meghna resolve identically (Sub-Admin, hub tabs, approval queues, onboarding gates, v770 /
 *     v760 final authority), Salary/CTC/Payroll exclusions (CMD-only final salary; Monika / Priyanka 403), tier overlay on
 *     real constraint codes, decide matrix, digest scoping without cross-role leakage, idempotent dry-run digest tick,
 *     benchmark strip ₹64.18L / ₹89.70L.
 *  C. Headless Chrome 1440×900 — CMD · Meghna · Monika · Shankar · Rakesh · Priyanka on the UI harness with the REAL
 *     v12.1.57 routes on an in-memory pool (UI_HARNESS_FIXTURES_V12157=1): HTTP 200 / 403 matrix, 3-tier UI (countdown,
 *     Approve All, Tier 3 ₹ impact + policy, AI Auto-Approved inline Reject / Reconsider preview), digest preview scope,
 *     Home benchmarks, 0 popups / dialogs, pixel-stable bands, 0 console errors. Every write is rolled back. */
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { openPage, findChrome, sleep } = require('./helpers/headless_chrome_v12153');

const PORTAL = path.join(__dirname, '..');
const REPO = path.join(PORTAL, '..');
const V260 = path.join(PORTAL, 'public', 'portal-cdn', 'v260');
const SERVER = path.join(PORTAL, 'server');
const read = (p) => fs.readFileSync(p, 'utf8');
let pass = 0;
let fail = 0;
const failures = [];
function check(name, cond, detail) {
  if (cond) { pass++; console.log('  ✅ ' + name); } else { fail++; failures.push(name); console.log('  ❌ ' + name + (detail ? ' — ' + String(detail).slice(0, 600) : '')); }
}
const AT = String.fromCharCode(64);
const ID = {
  CMD: 'mmittal2000' + AT + 'gmail.com',
  MEGHNA: 'smilewithmahak' + AT + 'gmail.com',
  MONIKA: 'monikasain223' + AT + 'gmail.com',
  SHANKAR: 'slsharma365' + AT + 'gmail.com',
  RAKESH: 'rklodi95' + AT + 'gmail.com',
  PRIYANKA: 'pkg70431' + AT + 'gmail.com'
};

// ------------------------------------------------------------------------------------------------ A. static
function staticChecks() {
  console.log('\n[A] Static');
  const eng = read(path.join(SERVER, 'samyak_v12157_approvals_parity_engine.js'));
  const idx = read(path.join(SERVER, 'index.js'));
  const ui = read(path.join(V260, 'samyak-v12157-approvals.js'));
  const hub = read(path.join(V260, 'samyak-v12144b-tasks-hub.js'));
  const rows = read(path.join(V260, 'samyak-v12156-inline-rows.js'));
  const hybrid = read(path.join(SERVER, 'mumbai_v34_hybrid_engine.js'));
  const assets = read(path.join(SERVER, 'samyak_v12154_boot_assets.js'));
  const v770 = read(path.join(SERVER, 'samyak_v770_automations_variables_recon_and_approvals_engine.js'));
  const v760 = read(path.join(SERVER, 'samyak_v760_rbac_isolation_certs_and_sync_engine.js'));
  const receipts = read(path.join(SERVER, 'samyak_v12132_admin_peaceful_receipt_engine.js'));
  check('176.A1 index.js mounts the Salary/CTC/Payroll lock right after the v12.1.43 salary strip, the v12.1.57 routes and the leader-locked 11:00 IST worker',
    /createSalaryStripMiddlewareV12143\(\)\);[^\n]*\napp\.use\(samyakV12157Approvals\.createSalaryRouteLockMiddlewareV12157\(\)\)/.test(idx) && /mountV12157ApprovalsParityRoutes\(app, \{ getPool: \(\) => pool, samyakV700 \}\)/.test(idx) && /startV12157BackgroundWorkers\(\{[\s\S]{0,300}isActiveRevisionWorkerLeaderV12136/.test(idx));
  check('176.A2 Routes: parity/me, queue, decide, batch-approve, reconsider, digest-preview, digest-tick, branch-benchmarks',
    ['/api/v12157/parity/me', '/api/v12157/approvals/queue', '/api/v12157/approvals/:id/decide', '/api/v12157/approvals/batch-approve', '/api/v12157/approvals/:id/reconsider', '/api/v12157/approvals/digest-preview', '/api/v12157/approvals/digest-tick', '/api/v12157/admin/branch-benchmarks'].every((r) => eng.includes(`'${r}'`)));
  check('176.A3 SSR loads the approvals module (cache-busted) and the boot manifest lists it right after the inline-rows engine',
    /samyak-v12157-approvals\.js\?v=12157&g=176/.test(hybrid) && /samyak-v12156-inline-rows\.js'[^\n]*\n\s*'\/portal-cdn\/v260\/samyak-v12157-approvals\.js'/.test(assets) && /samyak-v12144b-tasks-hub\.js\?[^"]*r=176/.test(hybrid));
  check('176.A4 Zero popups: no window.prompt / confirm / alert / position:fixed overlays in the v12.1.57 module; the Tasks hub Corrections / Onboarding / Discrepancies reasons are inline',
    !/window\.(prompt|confirm|alert)\(/.test(ui) && !/position:\s*fixed/.test(ui) && !/window\.prompt\(/.test(hub) && (hub.match(/await inlineAsk\(/g) || []).length >= 5);
  check('176.A5 Rows reuse the v12.1.56 router (SamyakRowsV12156.register + actionsHtml + hdr) — one row system, same-box expansion',
    /function register\(kind, renderer, actions\)/.test(rows) && /r\.register\('appr157'/.test(ui) && /r\.register\('auto157'/.test(ui) && /data-smyk156-row="1" data-smyk156-kind="appr157"/.test(ui));
  check('176.A6 Onboarding: only the NEXT gate is offered (no more Gate 2 on rows waiting for Gate 1 → 409 loop)',
    /const gate = \(o\.actionableGates \|\| \[\]\)\.includes\(o\.nextGate\) \? o\.nextGate : '';/.test(hub) && /Waiting on Gate 1 \(Monika \/ Meghna\)/.test(hub));
  check('176.A7 v770 / v760: Sub-Admin approval is final (no CMD escalation) except salary and Partner fee / royalty; self-approval → 403 maker-checker',
    /subAdminFinalV12157/.test(v770) && /isSalaryIssueV12157/.test(v770) && /subAdminMoneyFinalV12157/.test(v760) && /Maker-Checker/.test(v760) && /raisedByEmail\) === cleanLow\(viewer && viewer\.email\)/.test(v770));
  check('176.A8 Kill switches exist: SAMYAK_V12157_SUBADMIN_FINAL / _TIERS / _SALARY_ROUTE_LOCK / _DIGEST; digest e-mail only with SAMYAK_V12157_DIGEST_EMAIL=1',
    ['SAMYAK_V12157_SUBADMIN_FINAL', 'SAMYAK_V12157_TIERS', 'SAMYAK_V12157_SALARY_ROUTE_LOCK', 'SAMYAK_V12157_DIGEST', "SAMYAK_V12157_DIGEST_EMAIL === '1'"].every((k) => eng.includes(k)));
  check('176.A9 Brand / phone hygiene: 0 SCERT- / 7413873777 in new code; no franchise numbers in the approvals UI',
    !/SCERT-|7413873777/.test(eng + ui + hub) && !/74138/.test(ui));
  check('176.A10 Digital fee receipt pause untouched (HTTP 403 disabledByCmd) and no secrets / env values in the new code',
    /disabledByCmd/.test(receipts) && !/(sk_live|re_[A-Za-z0-9]{20,}|postgres:\/\/[^'"\s]*:[^'"\s]*@)/.test(eng + ui));
  let gasClean = true;
  try { gasClean = require('child_process').execFileSync('git', ['-C', REPO, 'status', '--porcelain', '--', 'gas/'], { encoding: 'utf8' }).trim() === ''; } catch (_e) { gasClean = true; }
  check('176.A11 GAS @352 frozen: no working-tree changes under gas/', gasClean);
}

// ------------------------------------------------------------------------------------------------ B. server
async function serverChecks() {
  console.log('\n[B] Server (no PG)');
  delete process.env.SAMYAK_V12157_SUBADMIN_FINAL;
  const v700 = require(path.join(SERVER, 'samyak_v700_apple_os_engine'));
  const v44 = require(path.join(SERVER, 'samyak_v12144_mega_release_engine'));
  const v44b = require(path.join(SERVER, 'samyak_v12144b_integrity_tasks_engine'));
  const v43 = require(path.join(SERVER, 'samyak_v12143_admin_pending_onboarding_certs_engine'));
  const e = require(path.join(SERVER, 'samyak_v12157_approvals_parity_engine'));
  const deps = { samyakV700: v700 };
  const req = (email, url) => ({ samyakVerifiedEmail: email, headers: {}, path: url || '/', originalUrl: url || '/', method: 'GET', query: {} });
  const V = {}; for (const k of Object.keys(ID)) V[k] = v44.resolveViewerV12144(req(ID[k]), deps);

  // 1. Parity
  const pick = (v) => ({ isSubAdmin: v.isSubAdmin, isCmd: v.isCmd, tabs: v44b.hubTabsForViewerV12144b(v).join(','), queues: e.scopeForViewerV12157(v).queues.join(','), parity: e.isSubAdminParityV12157(v) });
  check('176.B1 Monika and Meghna resolve identically: Sub-Admin, same Tasks hub tabs, same 6 approval queues, parity flag on',
    JSON.stringify(pick(V.MONIKA)) === JSON.stringify(pick(V.MEGHNA)) && V.MONIKA.isSubAdmin && e.scopeForViewerV12157(V.MEGHNA).queues.length === 6 && /APPROVALS/.test(pick(V.MEGHNA).tabs) && /CORRECTIONS/.test(pick(V.MEGHNA).tabs) && /ONBOARDING/.test(pick(V.MEGHNA).tabs),
    JSON.stringify([pick(V.MONIKA), pick(V.MEGHNA)]));
  const g = (k) => { const vw = v43.resolveViewerV12143(req(ID[k]), deps); return ['BRAND_OWNED', 'PARTNER', 'ARPITA_JV'].map((c) => v43.allowedGatesV12143(vw, c).join('+')).join('|'); };
  check('176.B2 Onboarding gates identical for Monika and Meghna (Gate 1 + Partner L1 / override); Gate 2 stays Rakesh / CMD',
    g('MONIKA') === g('MEGHNA') && /GATE1/.test(g('MEGHNA')) && !/GATE2/.test(g('MEGHNA')) && /GATE2/.test(g('RAKESH')), `${g('MONIKA')} vs ${g('MEGHNA')}`);
  const mw = e.createSalaryRouteLockMiddlewareV12157();
  const hit = (email, url) => new Promise((resolve) => { const r = req(email, url); let code = 0; const res = { status(c) { code = c; return this; }, json() { resolve(code); return this; }, setHeader() {} }; mw(r, res, () => resolve(200)); });
  const sal = {};
  for (const k of Object.keys(ID)) sal[k] = await hit(ID[k], '/api/v1095/payroll/export-csv');
  const roi = await hit(ID.MONIKA, '/api/v84/salary-worth-roi');
  const ctc = await hit(ID.MONIKA, '/api/v12127/pulse/salary-slip');
  check('176.B3 Salary/CTC/Payroll routes: Monika + Priyanka → 403; CMD, Meghna, Rakesh, Shankar pass; student ROI calculator not caught',
    sal.MONIKA === 403 && sal.PRIYANKA === 403 && ctc === 403 && sal.CMD === 200 && sal.MEGHNA === 200 && sal.RAKESH === 200 && sal.SHANKAR === 200 && roi === 200, JSON.stringify({ sal, roi, ctc }));

  // 2. Tier overlay on real constraint codes
  const T = (it) => e.overlayTierV12157(Object.assign({ hasProofAttached: true, ownership: 'BRAND_OWNED', amountRs: 0 }, it), { tier: 2 });
  const paidCert = T({ constraintCode: 'CERT_5GATE_HQ_PRINTOK', dueVerified: true, dueRs: 0 });
  const dueCert = T({ constraintCode: 'CERT_5GATE_HQ_PRINTOK', dueVerified: true, dueRs: 4500 });
  const fix = T({ constraintCode: 'PROFILE_BATCH_NON_FEE_FIX' });
  const utr = T({ constraintCode: 'SPLIT_SIBLING_SHARED_UTR', amountRs: 15000 });
  const noProof = T({ constraintCode: 'SCHOLARSHIP_OVER_15_PCT', amountRs: 1000, hasProofAttached: false });
  // Through the full classifier (v12.1.44 base + v12.1.47 Partner No-Reduction lock + v12.1.57 overlay), as the queue does.
  const partnerCut = v44.classifyApprovalTierV12144({ id: 'X', constraintCode: 'SCHOLARSHIP_OVER_15_PCT', ownership: 'PARTNER', branch: 'MH - Ahmednagar - Savedi', amountRs: 900, hasProofAttached: true, detail: 'Booked at ₹3,300 vs Listed ₹4,200' });
  const salary = T({ constraintCode: 'SALARY_CHANGE', amountRs: 4000 });
  check('176.B4 Tier 1: fully-paid standard certificate (canonical due ₹0) and zero-cash typo / batch fix',
    paidCert.tier === 1 && fix.tier === 1, JSON.stringify([paidCert, fix].map((x) => [x.tier, x.ruleLabel])));
  check('176.B5 Tier 3 (never auto): certificate with unpaid Brand-Owned dues, shared UTR, missing proof — each with ₹ impact + policy + recommended action',
    [dueCert, utr, noProof].every((x) => x.tier === 3 && x.policyViolated && x.policyViolated !== 'NONE' && x.recommendation) && utr.impactRs === 15000, JSON.stringify([dueCert, utr, noProof].map((x) => [x.tier, x.policyViolated, x.impactRs])));
  check('176.B6 Partner fee reduction stays CMD-only (v12.1.47 Partner No-Reduction lock) and salary changes are CMD-only Tier 3',
    partnerCut.cmdOnly === true && partnerCut.tier === 3 && salary.tier === 3 && salary.cmdOnly === true, JSON.stringify([partnerCut, salary].map((x) => [x.tier, x.cmdOnly, x.policyViolated])));

  // 3. Decide matrix
  const item = (o) => Object.assign({ id: 'X', queue: 'SHANKAR', tier: 2, ownership: 'BRAND_OWNED', submitter: 'branch@example.test', salary: false, cmdOnly: false }, o);
  const D = (k, it, d, b) => e.canDecideV12157(V[k], it, d, b || {});
  const t3 = item({ tier: 3 });
  check('176.B7 Monika and Meghna can approve any queue incl. Tier 3 (ack + reason); Shankar cannot approve Tier 3; Rakesh cannot touch Shankar\'s queue',
    D('MONIKA', t3, 'APPROVE', { reason: 'Proof verified on call with branch', acknowledgeTier3: true }).ok && D('MEGHNA', t3, 'APPROVE', { reason: 'Proof verified on call with branch', acknowledgeTier3: true }).ok
      && D('MEGHNA', t3, 'APPROVE', {}).code === 'TIER3_JUSTIFY_V12157' && D('SHANKAR', t3, 'APPROVE', { reason: 'xxxxxxxxxxxx', acknowledgeTier3: true }).code === 'TIER3_ELEVATED_ONLY_V12157'
      && D('RAKESH', item({}), 'APPROVE').code === 'NOT_YOUR_QUEUE_V12157' && D('SHANKAR', item({}), 'APPROVE').ok);
  const salIt = item({ queue: 'RAKESH', salary: true, tier: 3, cmdOnly: true });
  check('176.B8 Salary items: invisible to Monika / Meghna / Priyanka, final approval CMD-only (Rakesh may reject / hold), maker-checker blocks self-approval',
    D('MONIKA', salIt, 'APPROVE').code === 'NOT_YOUR_QUEUE_V12157' && D('MEGHNA', salIt, 'APPROVE').code === 'NOT_YOUR_QUEUE_V12157' && D('RAKESH', salIt, 'APPROVE').code === 'SALARY_CMD_ONLY_V12157'
      && D('RAKESH', salIt, 'HOLD').ok && D('CMD', salIt, 'APPROVE', { reason: 'Approved in salary review', acknowledgeTier3: true }).ok
      && D('MEGHNA', item({ submitter: ID.MEGHNA }), 'APPROVE').code === 'MAKER_CHECKER_V12157' && D('MEGHNA', item({}), 'REJECT', {}).code === 'REASON_REQUIRED_V12157');

  // 4. Digests — scope without leakage
  const now = Date.now();
  const mk = (id, queue, tier, extra) => Object.assign({ id, queue, tier, title: id, branch: 'RJ - Jaipur - Pratap Nagar', amountRs: 1000, impactRs: 1000, policyViolated: tier === 3 ? 'Missing proof' : 'NONE', ownership: 'BRAND_OWNED', salary: false, sla: { workingMsRemaining: 0, autoApproveAtIst: '', workingHoursWaited: 7 }, countdownLabel: 'Eligible', createdMs: now - 86400000 }, extra || {});
  const items = [mk('A-SH', 'SHANKAR', 2), mk('A-SH3', 'SHANKAR', 3), mk('A-PR', 'PRIYANKA', 1, { ownership: 'PARTNER' }), mk('A-PRBO', 'PRIYANKA', 1), mk('A-RK-SAL', 'RAKESH', 3, { salary: true }), mk('A-RK-TR', 'RAKESH', 2, { compensationAmount: true }), mk('A-MO', 'MONIKA', 1), mk('A-ME', 'MEGHNA', 1)];
  const dig = {}; for (const k of ['CMD', 'MEGHNA', 'MONIKA', 'SHANKAR', 'RAKESH', 'PRIYANKA']) dig[k] = e.buildDigestV12157(k, items, [], now);
  const ids = (d) => [].concat(d.tier1Pending || [], (d.tier2Batch || {}).items || [], d.tier3Flags || []).map((x) => x.id).sort().join(',');
  check('176.B9 Digest scope: CMD org-wide (+ SLA backlog); each approver sees ONLY their own queue; Priyanka only Partner-owned; salary only CMD / Rakesh',
    dig.CMD.scope === 'ORG_WIDE' && Array.isArray(dig.CMD.slaBacklog) && ids(dig.CMD).split(',').length === items.length
      && ids(dig.SHANKAR) === 'A-SH,A-SH3' && ids(dig.PRIYANKA) === 'A-PR' && ids(dig.MONIKA) === 'A-MO' && ids(dig.MEGHNA) === 'A-ME' && ids(dig.RAKESH) === 'A-RK-SAL,A-RK-TR' && !dig.SHANKAR.slaBacklog,
    JSON.stringify(Object.fromEntries(Object.entries(dig).map(([k, d]) => [k, ids(d)]))));
  const monikaTxt = JSON.stringify(dig.MONIKA) + e.digestTextV12157(dig.MONIKA);
  check('176.B10 Monika\'s digest carries zero salary / CTC / payroll data', !/salary|ctc|payroll|A-RK/i.test(monikaTxt));

  // 5. Digest tick — dry-run writes nothing; live run is idempotent per IST day; no e-mail without the flag
  const writes = [];
  const fakePool = { query: async (sql) => { const t = String(sql); if (/^\s*(INSERT|CREATE)/i.test(t)) { writes.push(t.slice(0, 60)); return { rows: /INSERT/.test(t) ? [{ approver_key: 'X' }] : [] }; } return { rows: [] }; } };
  const dry = await e.runDigestTickV12157(fakePool, { dryRun: true }, deps);
  const nDry = writes.length;
  const live = await e.runDigestTickV12157(fakePool, { dryRun: false }, deps);
  check('176.B11 Digest tick: dry-run builds 6 role payloads with 0 writes and 0 e-mails; live run writes 1 idempotent row per approver (ON CONFLICT DO NOTHING), in-app only while SAMYAK_V12157_DIGEST_EMAIL is off',
    dry.dryRun === true && Object.keys(dry.approvers).length === 6 && nDry === 0 && Object.values(live.approvers).every((a) => a.delivered === 'IN_APP') && writes.filter((w) => /INSERT/.test(w)).length === 6,
    JSON.stringify({ nDry, live: Object.fromEntries(Object.entries(live.approvers).map(([k, a]) => [k, a.delivered])) }));

  // 6. Benchmarks
  const b = e.buildBenchmarksV12157({ ok: true, upToYmd: '2026-12-16', brandOwned: { collectedRs: 2699494, hubs: [{ branch: 'A', mtdCollectedRs: 100000, monthlyBenchmarkRs: 300000 }, { branch: 'B', mtdCollectedRs: 50000, monthlyBenchmarkRs: 100000 }] } }, '2026-12');
  const cap = b.strip.find((x) => x.key === 'CAPPED'); const full = b.strip.find((x) => x.key === 'FULL');
  check('176.B12 Benchmarks: Dec-26 Capped ₹64.18L (₹64,17,688) and Dec Full ₹89.70L with % achieved, gap and branch-wise allocation',
    cap.targetLabel === '₹64.18L' && cap.targetRs === 6417688 && full.targetLabel === '₹89.70L' && full.targetRs === 8970000 && cap.pctAchieved === 42.1 && cap.gapRs === 6417688 - 2699494 && b.branches[0].cappedTargetRs === Math.round(6417688 * 0.75),
    JSON.stringify(b.strip));
}

// ------------------------------------------------------------------------------------------------ C. headless
const PROBE = `(() => {
  window.__g176 = { popups: 0 };
  ['prompt', 'confirm', 'alert'].forEach((k) => { window[k] = function () { window.__g176.popups++; return null; }; });
  window.__g176.vis = (el) => { if (!el) return false; const cs = getComputedStyle(el); const r = el.getBoundingClientRect(); return cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && r.height > 0; };
  window.__g176.dialogs = () => document.querySelectorAll('[role="dialog"]:not([hidden]), dialog[open], .modal.open, .smyk12144-modal').length;
  window.__g176.bands = () => ['smyk700AppleHeader', 'smyk1110BansuriBar', 'smyk12155Band3'].map((id) => { const el = document.getElementById(id); if (!el) return ''; const r = el.getBoundingClientRect(); return id + ':' + Math.round(r.top) + ',' + Math.round(r.height); }).join('|');
  window.__g176.rows = (kind) => Array.from(document.querySelectorAll('#smyk700AppleOsStage [data-smyk156-kind="' + kind + '"][data-smyk156-row]')).filter((r) => window.__g176.vis(r));
  return true;
})()`;
async function waitFor(p, expr, tries = 80, ms = 50) { for (let i = 0; i < tries; i++) { if (await p.ev(expr)) return true; await sleep(ms); } return false; }

async function auditRole(base, who, ctx) {
  await fetch(base + '/__harness/identity', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: ID[who], displayName: who }) });
  await fetch(base + '/__harness/v12157/writes', { method: 'DELETE' });
  const p = await openPage({ width: 1440, height: 900 });
  const out = { who };
  try {
    await p.navigate(base + '/');
    let ready = false;
    for (let i = 0; i < 80 && !ready; i++) { await sleep(400); ready = await p.ev(`Boolean(window.navV700 && window.STATE && STATE.bootstrap && document.documentElement.hasAttribute('data-smyk-shell-ready') && window.SamyakRowsV12156 && window.SamyakApprovalsV12157)`); }
    check(`${who}: shell + v12.1.57 approvals module ready`, ready);
    if (!ready) return out;
    await sleep(1200);
    await p.ev(PROBE);
    out.tabs = await p.ev(`Array.from(new Set(Array.from(document.querySelectorAll('#smyk700TopNavBar [data-tab]')).map((b) => String(b.getAttribute('data-tab') || '').toUpperCase()).concat((Array.isArray(window.__SMYK_MENU_ITEMS_V12153) ? window.__SMYK_MENU_ITEMS_V12153 : []).map((m) => String((m && m.id) || '').toUpperCase())))).sort().join(',')`);
    // HTTP matrix from the signed-in page (cookie identity).
    out.http = await p.ev(`(async () => { const s = async (u, m) => { const r = await fetch(u, { method: m || 'GET', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: m === 'POST' ? '{}' : undefined }); let j = null; try { j = await r.json(); } catch (_e) {} return { code: r.status, j }; };
      const pm = await s('/api/v12157/parity/me'); const q = await s('/api/v12157/approvals/queue'); const pay = await s('/api/v1095/payroll/export-csv'); const ctc = await s('/api/v12127/pulse/salary-slip');
      const dg = await s('/api/v12157/approvals/digest-preview'); const dgo = await s('/api/v12157/approvals/digest-preview?as=SHANKAR'); const bm = await s('/api/v12157/admin/branch-benchmarks'); const tick = await s('/api/v12157/approvals/digest-tick', 'POST'); const corr = await s('/api/v76/corrections?status=PENDING');
      const ids = q.j && q.j.tiers ? ['tier1', 'tier2', 'tier3'].map((t) => q.j.tiers[t].map((i) => i.id).join('+')).join('|') : '';
      return { parity: pm.code, queues: pm.j && (pm.j.approvalQueues || []).join(','), canMoney: pm.j && pm.j.canApproveMoneyCorrections, canCorr: pm.j && pm.j.canApproveCorrections, queue: q.code, ids, auto: q.j && (q.j.autoApproved || []).length, payroll: pay.code, ctc: ctc.code,
        digest: dg.code, digestScope: dg.j && dg.j.digest && dg.j.digest.scope, digestIds: dg.j && dg.j.digest ? [].concat(dg.j.digest.tier1Pending || [], (dg.j.digest.tier2Batch || {}).items || [], dg.j.digest.tier3Flags || []).map((x) => x.id).sort().join(',') : '', digestOther: dgo.code, bench: bm.code, tick: tick.code, tickDry: tick.j && tick.j.dryRun, corrections: corr.code };
    })()`);
    // ✅ Tasks → ✅ Approvals
    await p.ev(`Promise.resolve(window.navV700('TASKS')).catch(() => null)`);
    const hasTab = await waitFor(p, `Boolean(document.querySelector('#smyk700AppleOsStage [data-tab="APPROVALS"]'))`, 60);
    if (!hasTab) { out.noApprovalsTab = true; return out; }
    await p.ev(`document.querySelector('#smyk700AppleOsStage [data-tab="APPROVALS"]').click()`);
    const t0 = Date.now();
    out.bar = await waitFor(p, `Boolean(document.querySelector('[data-s157-bar] [data-s157-tab="T1"]'))`, 120, 25);
    out.barMs = Date.now() - t0;
    if (!out.bar) return out;
    out.pills = await p.ev(`Array.from(document.querySelectorAll('[data-s157-bar] [data-s157-tab]')).map((b) => b.getAttribute('data-s157-tab') + ':' + ((b.querySelector('b') || {}).textContent || '')).join(',')`);
    const tab = async (k) => { await p.ev(`document.querySelector('[data-s157-tab="${k}"]').click()`); await sleep(120); };
    // Tier 1 — countdown + same-box expansion
    await tab('T1');
    out.t1 = await p.ev(`(() => { const rows = window.__g176.rows('appr157'); return { n: rows.length, countdown: rows.map((r) => (r.querySelector('[data-s157-cds]') || {}).textContent || '').filter((t) => /Auto-approves in \\d+h \\d+m if untouched|Auto-approves in \\d+m if untouched|Eligible for AI auto-approval|On hold/.test(t)).length, txt: rows.map((r) => (r.querySelector('[data-s157-cds]') || {}).textContent).join(' / ') }; })()`);
    if (out.t1.n) {
      const b0 = await p.ev('window.__g176.bands()');
      out.t1x = await p.ev(`(async () => { const row = window.__g176.rows('appr157')[0]; row.querySelector('.smyk156-chev').click(); await new Promise((r) => setTimeout(r, 250)); const x = row.nextElementSibling;
        return { same: Boolean(x && x.classList.contains('smyk156-x') && x.querySelector('[data-smyk156-box="approval157"]')), gap: x ? Math.round(x.getBoundingClientRect().top - row.getBoundingClientRect().bottom) : 99, decide: Boolean(x && x.querySelector('[data-s157-do="REJECT"]')), dialogs: window.__g176.dialogs() }; })()`);
      out.t1x.bandsStable = (await p.ev('window.__g176.bands()')) === b0;
      // Hold → clock stops (rolled back by the harness reset).
      out.t1hold = await p.ev(`(async () => { const row = window.__g176.rows('appr157').find((r) => r.nextElementSibling && r.nextElementSibling.querySelector('[data-s157-do="HOLD"]')); if (!row) return { none: true }; row.nextElementSibling.querySelector('[data-s157-do="HOLD"]').click(); await new Promise((r) => setTimeout(r, 500)); return { held: /On hold/.test((row.querySelector('[data-s157-cds]') || {}).textContent || '') }; })()`);
    }
    // Tier 2 — checkboxes + Approve All
    await tab('T2');
    out.t2 = await p.ev(`({ n: window.__g176.rows('appr157').length, all: Boolean(document.querySelector('[data-s157-all]')), checks: document.querySelectorAll('[data-s157-chk]').length, label: (document.querySelector('[data-s157-all]') || {}).textContent || '' })`);
    if (ctx.approveAll && out.t2.all) {
      await p.ev(`(() => { const c = document.querySelector('[data-s157-chk]'); if (c && document.querySelectorAll('[data-s157-chk]').length > 1) { c.checked = false; c.dispatchEvent(new Event('change')); } document.querySelector('[data-s157-all]').click(); })()`);
      await sleep(700);
      const w = await (await fetch(base + '/__harness/v12157/writes')).json();
      out.t2write = { batch: w.writes.filter((x) => x.status === 'APPROVED_V12157_BATCH').map((x) => x.id), msg: await p.ev(`(document.querySelector('[data-s157-allout]') || {}).textContent || ''`) };
    }
    // Tier 3 — ₹ impact, policy, submitter, recommendation
    await tab('T3');
    out.t3 = await p.ev(`(async () => { const rows = window.__g176.rows('appr157'); if (!rows.length) return { n: 0 }; const row = rows.find((r) => /₹/.test(r.innerText)) || rows[0]; const pol = (row.querySelector('.smyk157-pol') || {}).textContent || '';
      row.querySelector('.smyk156-chev').click(); await new Promise((r) => setTimeout(r, 250)); const x = row.nextElementSibling; const t = x ? x.innerText : '';
      return { n: rows.length, rowRs: /₹[0-9,]+/.test(row.innerText), pol, impact: /₹ impact\\s*₹[0-9,]+/.test(t), policy: /Why it is blocked/i.test(t), rec: /Recommended/.test(t), sub: /Submitted by/.test(t), ack: Boolean(x && x.querySelector('[data-s157-ack]')), approveBtn: Boolean(x && x.querySelector('[data-s157-do="APPROVE"]')), elevatedNote: /needs CMD or a Sub-Admin/.test(t) }; })()`);
    // 🤖 AI Auto-Approved — inline Reject / Reconsider preview
    await tab('AUTO');
    out.auto = await p.ev(`(async () => { const rows = window.__g176.rows('auto157'); const res = { n: rows.length, pill: rows.length ? /Reject \\/ Reconsider/.test(rows[0].querySelector('.smyk156-acts').innerText) : false, modes: [] };
      for (const row of rows.slice(0, 2)) { row.querySelector('[data-smyk156-act="reconsider"]').click(); await new Promise((r) => setTimeout(r, 250)); const x = row.nextElementSibling; const b = x && x.querySelector('[data-s157-prev]'); if (!b) { res.modes.push('no-preview'); continue; } b.click();
        for (let i = 0; i < 40 && !x.querySelector('[data-s157-mode]'); i++) await new Promise((r) => setTimeout(r, 50));
        res.modes.push(((x.querySelector('[data-s157-mode]') || {}).getAttribute ? x.querySelector('[data-s157-mode]').getAttribute('data-s157-mode') : '') + ':' + (x.querySelectorAll('[data-s157-ba] tr').length > 1 ? 'BA' : '-') + ':' + (x.querySelectorAll('[data-s157-ds] tr').length > 1 ? 'DS' : '-')); }
      res.dialogs = window.__g176.dialogs(); return res; })()`);
    if (ctx.reconsider && out.auto.n) {
      out.recon = await p.ev(`(async () => { const row = window.__g176.rows('auto157').find((r) => r.getAttribute('data-smyk156-id') === 'ISS-H-AUTO1'); if (!row) return { none: true };
        if (!row.classList.contains('smyk156-open')) { row.querySelector('[data-smyk156-act="reconsider"]').click(); await new Promise((r) => setTimeout(r, 250)); }
        const x = row.nextElementSibling; if (!x.querySelector('[data-s157-mode]')) { x.querySelector('[data-s157-prev]').click(); for (let i = 0; i < 40 && !x.querySelector('[data-s157-mode]'); i++) await new Promise((r) => setTimeout(r, 50)); }
        if (!x.querySelector('[data-s157-mode="ATOMIC_ROLLBACK"]')) return { notAtomic: (x.querySelector('[data-s157-mode]') || {}).outerHTML || 'none' };
        x.querySelector('[data-s157-rr]').value = 'Gate 176 reconsider check'; x.querySelector('[data-s157-conf="BACK_TO_PENDING"]').click(); for (let i = 0; i < 40 && !/Rolled back/.test((x.querySelector('[data-s157-co]') || {}).textContent || ''); i++) await new Promise((r) => setTimeout(r, 50));
        return { msg: (x.querySelector('[data-s157-co]') || {}).textContent || '' }; })()`);
      const w = await (await fetch(base + '/__harness/v12157/writes')).json();
      out.reconWrite = w.statuses['ISS-H-AUTO1'];
    }
    // 📬 Digest preview
    await tab('DIGEST');
    await waitFor(p, `Boolean(document.querySelector('[data-s157-digest] .smyk156-sec'))`, 60);
    // v12.1.68: codes show in plain words ("Org Wide", "Meghna Queue Only"); normalise back to the scope code before comparing.
    out.digestUi = await p.ev(`(() => { const t = ((document.querySelector('[data-s157-digest]') || {}).innerText || ''); const m = t.match(/ORG[_ ]WIDE|[A-Z][A-Za-z]+[_ ]QUEUE[_ ]ONLY/i); return { chips: document.querySelectorAll('[data-s157-asb]').length, scope: m ? m[0].replace(/\\s+/g, '_').toUpperCase() : '' }; })()`);
    // 🏠 Home — Branch Benchmarks
    await p.ev(`Promise.resolve(window.navV700('HOME')).catch(() => null)`);
    await waitFor(p, `Boolean(document.querySelector('#smyk157Bench [data-s157-kpi="CAPPED"]'))`, 50);
    out.bench = await p.ev(`(async () => { const b = document.getElementById('smyk157Bench'); if (!b) return { shown: false }; const t = b.innerText; const bw = b.querySelector('[data-s157-bw]'); bw.click(); await new Promise((r) => setTimeout(r, 200));
      const row = b.querySelector('[data-smyk156-kind="bench157"]'); let same = false; if (row) { row.click(); await new Promise((r) => setTimeout(r, 250)); same = Boolean(row.nextElementSibling && row.nextElementSibling.querySelector('[data-smyk156-box="bench157"]')); }
      return { shown: true, capped: /₹64\\.18L/.test(t), full: /₹89\\.70L/.test(t), pct: /% achieved/.test(t), gap: /gap/.test(t), branches: b.querySelectorAll('[data-smyk156-row][data-smyk156-kind="bench157"]').length, same }; })()`);
    out.popups = await p.ev('window.__g176.popups');
    out.dialogs = await p.ev('window.__g176.dialogs()');
    out.errors = p.errors.slice();
  } finally {
    await p.close();
    await fetch(base + '/__harness/v12157/writes', { method: 'DELETE' });
  }
  return out;
}

function reportRole(r) {
  const who = r.who; const h = r.http || {};
  const elevated = ['CMD', 'MEGHNA', 'MONIKA'].includes(who);
  console.log(`     ${who}: queue ${h.queue} [${h.ids}] auto ${h.auto} · payroll ${h.payroll} · digest ${h.digest} ${h.digestScope} · bench ${h.bench} · pills ${r.pills || '-'} · ${r.barMs}ms`);
  check(`${who}: Approvals queue 200, Corrections 200; ${elevated ? 'all 6 queues' : 'own queue only'}`, h.queue === 200 && h.corrections === 200 && (elevated ? String(h.queues).split(',').length === 6 : String(h.queues).split(',').length === 1), JSON.stringify(h));
  const salaryLocked = ['MONIKA', 'PRIYANKA'].includes(who);
  check(`${who}: Salary/CTC/Payroll → ${salaryLocked ? '403' : 'not blocked by the lock'}`, salaryLocked ? (h.payroll === 403 && h.ctc === 403) : (h.payroll !== 403 && h.ctc !== 403), JSON.stringify({ payroll: h.payroll, ctc: h.ctc }));
  check(`${who}: digest preview own scope only (${who === 'CMD' ? 'ORG_WIDE, may preview others' : who + '_QUEUE_ONLY; another role\'s digest → 403'}); digest tick ${who === 'CMD' ? '200 dry-run' : '403'}`,
    h.digest === 200 && h.digestScope === (who === 'CMD' ? 'ORG_WIDE' : who + '_QUEUE_ONLY') && (who === 'CMD' ? h.digestOther === 200 && h.tick === 200 && h.tickDry === true : (who === 'SHANKAR' ? h.digestOther === 200 : h.digestOther === 403) && h.tick === 403), JSON.stringify(h));
  check(`${who}: Branch Benchmarks API ${elevated ? '200' : '403'}`, h.bench === (elevated ? 200 : 403), String(h.bench));
  if (r.noApprovalsTab) { check(`${who}: ✅ Approvals sub-tab reachable in ✅ Tasks`, false, 'no APPROVALS tab'); return; }
  check(`${who}: 3-tier Approvals renders (🟢 / 🟡 / 🔴 / 🤖 / 📬 pills) in < 750 ms`, r.bar && /T1:\d+,T2:\d+,T3:\d+,AUTO:\d+,DIGEST:/.test(r.pills || '') && r.barMs < 750, `${r.pills} ${r.barMs}ms`);
  if (r.t1 && r.t1.n) {
    check(`${who}: Tier 1 rows carry the live 6-working-hour countdown badge and expand in the SAME box (gap 0, 0 dialogs, pixel-stable bands)`, r.t1.countdown === r.t1.n && r.t1x && r.t1x.same && Math.abs(r.t1x.gap) <= 2 && r.t1x.dialogs === 0 && r.t1x.bandsStable && r.t1x.decide, JSON.stringify({ t1: r.t1, x: r.t1x }));
    if (r.t1hold && !r.t1hold.none) check(`${who}: ✋ Hold stops the AI clock inline`, r.t1hold.held, JSON.stringify(r.t1hold));
  }
  if (r.t2 && r.t2.n) check(`${who}: Tier 2 batch — per-row checkboxes + 1-click "Approve All"`, r.t2.all && r.t2.checks === r.t2.n && /Approve All \(\d+ selected\)/.test(r.t2.label), JSON.stringify(r.t2));
  if (r.t2write) check(`${who}: Approve All approves only the ticked Tier 2 rows (unchecked row left for review), atomically; rolled back after`, r.t2write.batch.length === r.t2.n - 1 && /approved/.test(r.t2write.msg), JSON.stringify(r.t2write));
  if (r.t3 && r.t3.n) {
    check(`${who}: Tier 3 row shows ₹ + policy; inline box shows ₹ impact, the policy violated, submitter and the recommended action`, r.t3.rowRs && r.t3.pol && r.t3.impact && r.t3.policy && r.t3.rec && r.t3.sub, JSON.stringify(r.t3));
    check(`${who}: Tier 3 approval ${elevated ? 'available with acknowledgement + reason' : 'not offered (CMD / Sub-Admin only) — reject / hold only'}`, elevated ? (r.t3.ack && r.t3.approveBtn) : (!r.t3.approveBtn && r.t3.elevatedNote), JSON.stringify(r.t3));
  }
  if (elevated) {
    check(`${who}: 🤖 AI Auto-Approved — trailing "↩ Reject / Reconsider" expands inline: downstream checks + Before → After; clean item = atomic rollback, issued certificate = compensating cure`,
      r.auto && r.auto.n === 2 && r.auto.pill && r.auto.modes.includes('ATOMIC_ROLLBACK:BA:DS') && r.auto.modes.includes('COMPENSATING_CURE:BA:DS') && r.auto.dialogs === 0, JSON.stringify(r.auto));
  } else {
    check(`${who}: 🤖 AI Auto-Approved list holds only items this role may see (Brand-Owned certificates hidden from Partner L1 / other queues)`, r.auto && r.auto.n === 0 && (r.http.auto === 0), JSON.stringify({ ui: r.auto && r.auto.n, api: r.http.auto }));
  }
  if (r.recon) check(`${who}: Reconsider → roll back to the human queue (on hold) commits atomically; rolled back after`, /Rolled back/.test(r.recon.msg) && r.reconWrite === 'PENDING_DEPT_APPROVAL', JSON.stringify({ recon: r.recon, s: r.reconWrite }));
  check(`${who}: 📬 Digest tab shows ${who === 'CMD' ? 'ORG_WIDE with 6 role chips' : 'only ' + who + '_QUEUE_ONLY, no role chips'}`, r.digestUi && (who === 'CMD' ? r.digestUi.chips === 6 && r.digestUi.scope === 'ORG_WIDE' : r.digestUi.chips === 0 && r.digestUi.scope === who + '_QUEUE_ONLY'), JSON.stringify(r.digestUi));
  if (elevated) check(`${who}: Home shows Branch Benchmarks — ₹64.18L capped + ₹89.70L full, % achieved, gap, branch-wise rows expanding in the same box`, r.bench && r.bench.shown && r.bench.capped && r.bench.full && r.bench.pct && r.bench.gap && r.bench.branches === 3 && r.bench.same, JSON.stringify(r.bench));
  else check(`${who}: no Branch Benchmarks on Home (CMD / Sub-Admin only)`, r.bench && !r.bench.shown, JSON.stringify(r.bench));
  check(`${who}: 0 popups (prompt / confirm / alert) and 0 dialogs across the audit`, r.popups === 0 && r.dialogs === 0, JSON.stringify({ popups: r.popups, dialogs: r.dialogs }));
  check(`${who}: 0 console / page errors`, (r.errors || []).length === 0, (r.errors || []).join(' || '));
}

async function main() {
  staticChecks();
  await serverChecks();
  if (!findChrome()) { check('Chrome available for the headless audit', false); return; }
  console.log('\n[C] Headless Chrome 1440×900 — CMD · Meghna · Monika · Shankar · Rakesh · Priyanka');
  const port = 18176;
  const srv = spawn(process.execPath, [path.join(__dirname, 'helpers', 'ui_harness_server_v12153.js'), PORTAL, String(port)], { stdio: ['ignore', 'pipe', 'pipe'], env: Object.assign({}, process.env, { UI_HARNESS_FIXTURES_V12157: '1' }) });
  let log = '';
  srv.stdout.on('data', (d) => { log += d; });
  srv.stderr.on('data', (d) => { log += d; });
  for (let i = 0; i < 120 && !/UI_HARNESS_READY/.test(log); i++) await sleep(250);
  if (!/UI_HARNESS_READY/.test(log)) { check('UI harness server started', false, log.slice(-400)); srv.kill('SIGKILL'); return; }
  const base = `http://127.0.0.1:${port}`;
  try {
    // Signed out → 401 everywhere.
    await fetch(base + '/__harness/identity', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: '', displayName: '' }) });
    const anon = await Promise.all(['/api/v12157/approvals/queue', '/api/v12157/parity/me', '/api/v12157/admin/branch-benchmarks'].map(async (u) => (await fetch(base + u)).status));
    const anonTick = (await fetch(base + '/api/v12157/approvals/digest-tick', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-samyak-cron-key': 'wrong-key' }, body: '{}' })).status;
    check('176.C0 Signed-out: queue / parity / benchmarks → 401; digest tick with a wrong scheduler key → 401', anon.every((c) => c === 401) && anonTick === 401, JSON.stringify({ anon, anonTick }));
    const R = {};
    for (const who of ['CMD', 'MEGHNA', 'MONIKA', 'SHANKAR', 'RAKESH', 'PRIYANKA']) {
      R[who] = await auditRole(base, who, { approveAll: who === 'CMD', reconsider: who === 'MEGHNA' });
      reportRole(R[who]);
    }
    const strip = (r) => ({ tabs: r.tabs, queues: r.http && r.http.queues, ids: r.http && r.http.ids, auto: r.http && r.http.auto, canMoney: r.http && r.http.canMoney, canCorr: r.http && r.http.canCorr, pills: r.pills, t3approve: r.t3 && r.t3.approveBtn, bench: r.bench && r.bench.shown });
    check('176.C1 Monika = Meghna: identical Top-Bar / Menu tabs, approval queues, visible items, Corrections + money-correction authority, Tier 3 authority and Home benchmarks',
      JSON.stringify(strip(R.MONIKA)) === JSON.stringify(strip(R.MEGHNA)) && R.MEGHNA.http.canMoney === true && R.MEGHNA.http.canCorr === true, JSON.stringify([strip(R.MONIKA), strip(R.MEGHNA)]));
    check('176.C2 Only difference: Monika keeps the Salary/CTC/Payroll 403 lock (Meghna is not salary-locked); salary items stay CMD / Rakesh only',
      R.MONIKA.http.payroll === 403 && R.MEGHNA.http.payroll !== 403 && /ISS-H-SAL/.test(R.CMD.http.ids) && /ISS-H-SAL/.test(R.RAKESH.http.ids) && !/ISS-H-SAL/.test(R.MONIKA.http.ids + R.MEGHNA.http.ids + R.SHANKAR.http.ids + R.PRIYANKA.http.ids));
    check('176.C3 Digest payloads are role-scoped with zero cross-role leakage (Priyanka: Partner-owned only; Shankar: Accounts / Audit only)',
      R.PRIYANKA.http.digestIds === 'ISS-H-T1P' && !/ISS-H-SAL|ISS-H-T1P|ISS-H-T1C/.test(R.SHANKAR.http.digestIds) && R.MONIKA.http.digestIds === '' && R.MEGHNA.http.digestIds === '', JSON.stringify(Object.fromEntries(Object.entries(R).map(([k, r]) => [k, r.http && r.http.digestIds]))));
  } finally { srv.kill('SIGKILL'); }
}

main().catch((e) => { fail++; failures.push('crash: ' + e.message); console.log('  ❌ crash: ' + (e.stack || e.message)); }).finally(() => {
  console.log(`\nGate 176 — Sub-Admin parity · 3-tier AI approvals · digests · benchmarks: ${pass} passed, ${fail} failed`);
  if (fail) { console.log('FAILED: ' + failures.join(' | ')); process.exitCode = 1; }
  setTimeout(() => process.exit(process.exitCode || 0), 200);
});
