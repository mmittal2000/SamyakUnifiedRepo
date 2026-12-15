'use strict';
/**
 * GATE 156 — v12.1.43 final P0 hardening (offline: no network, no DB — mock pools only).
 *  156.1 P0-1 root cause: FB2B id sequence can never collide with PG ids; PK collision retried once with a safe id.
 *  156.2 P0-1 dead-letter: persist / WA / webhook failures are recorded (never swallowed) and surface ok:false.
 *  156.3 P0-1 intake-health: FB / WA silent > 24h or any dead-letter in 24h -> ALERT.
 *  156.4 P0-1 WA 10777 inbound messages create / bump a Franchise CRM lead (source "WhatsApp 10777").
 *  156.5 P0-2 default sort = GREATEST(last_activity_at, updated_at, created_at) DESC (PG + RAM + client).
 *  156.6 P0-2 every write action stamps last_activity_at = NOW() + updated_at = NOW() and pins Row 1; RBAC intact.
 *  156.7 P0-3 Accounts / Verification / Settlement: real "Student Name · Enrolment ID" (+ Course), never
 *        "Portal Entry"; dates DD-MMM-YYYY (server + client).
 */
process.env.DISABLE_EXTERNAL_GAS_SYNC = '1';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const SRV = path.join(__dirname, '..', 'server');
const CDN = path.join(__dirname, '..', 'public', 'portal-cdn', 'v260');
const read = (dir, f) => fs.readFileSync(path.join(dir, f), 'utf8');
let fails = 0;
let passes = 0;
const ok = (cond, label) => { console.log((cond ? 'PASS ' : 'FAIL ') + label); if (cond) passes++; else fails++; };

const G = require(path.join(SRV, 'samyak_v12143_franchise_intake_guard.js'));
const V854_SRC = read(SRV, 'samyak_v854_franchise_meritto_b2b_crm_engine.js');
const V1047_SRC = read(SRV, 'samyak_v1047_locked_hisab_form_rbac_ux_engine.js');
const V12128_SRC = read(SRV, 'samyak_v12128_verticals_pg_expenses_mm_parity_engine.js');
const V930_SRC = read(SRV, 'samyak_v930_franchise_complete_portal_issues_engine.js');
const BOLNA_SRC = read(SRV, 'samyak_v12138_bolna_franchise_engine.js');
const V913_SRC = read(SRV, 'samyak_v913_fee_and_submitted_forms_parity_engine.js');
const V790_SRC = read(SRV, 'samyak_v790_branch_cash_forms_and_accounts_resolution_engine.js');
const V943_SRC = read(SRV, 'samyak_v943_combined_sheets_portal_union_engine.js');
const FRAN_CLIENT = read(CDN, 'samyak-v854-franchise-meritto-b2b.js');
const V700_CLIENT = read(CDN, 'samyak-v700-apple-os.js');

function fnBody(src, header) {
  const i = src.indexOf(header);
  if (i < 0) return '';
  let depth = 0;
  // body starts at the first "{" after the parameter list (skips default params such as `opts = {}`)
  const bodyStart = /^(async\s+)?function/.test(header) ? src.indexOf(') {', i) + 2 : src.indexOf('{', i);
  for (let j = bodyStart; j < src.length; j++) {
    if (src[j] === '{') depth++;
    else if (src[j] === '}') { depth--; if (depth === 0) return src.slice(i, j + 1); }
  }
  return src.slice(i);
}

(async () => {
  // ── 156.1 ids ──────────────────────────────────────────────────────────────
  ok(G.maxFranchiseSeqFromIdsV12143(['FB2B-19279', 'FB2B-26858', 'META-B2B-91249', 'FB2B-IVR-1', 'FB2B-PREVIEW-1234']) === 26858,
    '156.1 max FB2B seq ignores META-B2B / IVR / PREVIEW ids');
  ok(G.safeNextSeqV12143(20683, ['FB2B-26858']) === 26858 && G.safeNextSeqV12143(30000, ['FB2B-26858']) === 30000,
    '156.1 safe next seq = max(RAM seq 20683, PG max 26858) -> next id FB2B-26859 (no collision)');
  ok(G.isLeadIdPkCollisionV12143({ code: '23505', constraint: 'franchise_b2b_leads_v854_pkey' }) &&
     !G.isLeadIdPkCollisionV12143({ code: '23505', constraint: 'franchise_b2b_leads_v854_mobile_10_key' }),
    '156.1 PK collision detector: lead_id pkey yes, mobile_10 unique no');
  ok(/STATE_V854\.nextSeq = intakeGuardV12143\.safeNextSeqV12143\(/.test(V854_SRC),
    '156.1 v854 PG hydration advances nextSeq past PG MAX(lead_id)');
  const persistBody = fnBody(V854_SRC, 'async function persistLeadToPgV854(');
  ok(persistBody && !/catch \(_e\) \{\}/.test(persistBody) && /isLeadIdPkCollisionV12143/.test(persistBody) && /recordIntakeDeadLetterV12143/.test(persistBody),
    '156.1 persistLeadToPgV854: no silent catch; PK collision retry + dead-letter');

  // ── 156.2 dead-letter via the real exported ingest path + mock pools ────────
  const v854 = require(path.join(SRV, 'samyak_v854_franchise_meritto_b2b_crm_engine.js'));
  const makePool = (insertBehaviour) => {
    const calls = [];
    return {
      calls,
      query: async (sql, params) => {
        const s = String(sql);
        calls.push(s.slice(0, 60));
        if (/INSERT INTO franchise_b2b_leads_v854/.test(s)) return insertBehaviour(params, calls);
        if (/SELECT MAX\(substring\(lead_id/.test(s)) return { rows: [{ mx: 26858 }] };
        if (/INSERT INTO samyak_franchise_intake_deadletter_v12143/.test(s)) { calls.push('DEADLETTER_ROW'); return { rows: [], rowCount: 1 }; }
        return { rows: [], rowCount: 0 };
      }
    };
  };
  let firstId = '';
  let secondId = '';
  let n = 0;
  const poolRetry = makePool((params) => {
    n++;
    if (n === 1) { firstId = params[0]; const e = new Error('duplicate key value violates unique constraint "franchise_b2b_leads_v854_pkey"'); e.code = '23505'; e.constraint = 'franchise_b2b_leads_v854_pkey'; throw e; }
    secondId = params[0];
    return { rows: [], rowCount: 1 };
  });
  const r1 = await v854.ingestExternalFranchiseLeadV854(poolRetry, { full_name: 'Gate156 Investor', phone: '9000015601', city: 'Kota', source: 'Meta Ads' }, { defaultSource: 'Meta Ads Sheet' });
  ok(r1.ok === true && n === 2 && /^FB2B-\d+$/.test(secondId) && Number(secondId.slice(5)) > 26858 && secondId !== firstId,
    `156.2 lead_id PK collision -> retried once with PG-safe id (${firstId} -> ${secondId}), lead saved`);
  const poolFail = makePool(() => { const e = new Error('connection terminated unexpectedly'); e.code = '57P01'; throw e; });
  const ringBefore = G.DEADLETTER_RING_V12143.length;
  const r2 = await v854.ingestExternalFranchiseLeadV854(poolFail, { full_name: 'Gate156 Fail', phone: '9000015602', city: 'Ajmer', source: 'Meta Ads' }, { defaultSource: 'Meta Ads Sheet' });
  const dl = G.DEADLETTER_RING_V12143[0] || {};
  ok(r2.ok === false && r2.status === 'PG_PERSIST_FAILED_DEADLETTERED' && G.DEADLETTER_RING_V12143.length === ringBefore + 1 && poolFail.calls.includes('DEADLETTER_ROW'),
    '156.2 PG failure -> ok:false + dead-letter (RAM ring + PG row), not swallowed');
  ok(dl.mobileTail === '••••••5602' && !JSON.stringify(dl).includes('9000015602') && dl.stage === 'PG_PERSIST',
    '156.2 dead-letter masks the mobile (last 4 only) and records the failing stage');
  const red = G.redactIntakePayloadV12143({ phone: '919000015603', access_token: 'abc', nested: { mobile: '9000015603' }, city: 'Jaipur' });
  ok(red.phone === '••••••5603' && red.access_token === '[redacted]' && red.nested.mobile === '••••••5603' && red.city === 'Jaipur',
    '156.2 dead-letter payload redaction: phones masked, tokens dropped');
  ok(/handleIncomingFranchiseWebhookV854[\s\S]{0,2400}status\(500\)[\s\S]{0,200}deadLettered: true/.test(V854_SRC),
    '156.2 Meritto / direct-ad webhooks return 5xx (sender retries) when persist fails');

  // ── 156.3 intake health ────────────────────────────────────────────────────
  const now = Date.parse('2026-12-15T12:00:00Z');
  const hOk = G.evaluateIntakeHealthV12143({ lastOk: { FB: '2026-12-15T06:00:00Z', WA: '2026-12-15T11:00:00Z' }, errors24h: {}, nowMs: now });
  ok(hOk.ok === true && hOk.status === 'OK' && hOk.alerts.length === 0, '156.3 health OK when FB and WA both landed within 24h');
  const hSilent = G.evaluateIntakeHealthV12143({ lastOk: { FB: '2026-12-13T06:00:00Z', WA: '2026-12-15T11:00:00Z' }, errors24h: {}, nowMs: now });
  ok(hSilent.ok === false && hSilent.alerts.some(a => a.channel === 'FB' && a.code === 'INTAKE_SILENT_24H') && hSilent.channels.FB.status === 'SILENT',
    '156.3 FB intake 0 for > 24h -> INTAKE_SILENT_24H alert');
  const hNever = G.evaluateIntakeHealthV12143({ lastOk: {}, errors24h: {}, nowMs: now });
  ok(hNever.alerts.filter(a => a.code === 'INTAKE_SILENT_24H').length === 2, '156.3 never-seen FB and WA both flagged silent');
  const hErr = G.evaluateIntakeHealthV12143({ lastOk: { FB: '2026-12-15T06:00:00Z', WA: '2026-12-15T11:00:00Z' }, errors24h: { WA: 3 }, nowMs: now });
  ok(hErr.ok === false && hErr.channels.WA.status === 'ERRORS' && hErr.alerts.some(a => a.code === 'INTAKE_ERRORS_24H'), '156.3 dead-letters in 24h -> INTAKE_ERRORS_24H alert');
  const hLive = await G.computeIntakeHealthV12143(null, Date.now());
  ok(hLive.ok === false && hLive.alerts.some(a => a.code === 'INTAKE_ERRORS_24H') && Array.isArray(hLive.recentDeadLetters) && hLive.recentDeadLetters.length >= 1,
    '156.3 live health (no DB) surfaces the recorded dead-letter');
  ok(/app\.get\('\/api\/v12143\/franchise-intake\/health'[\s\S]{0,400}resolveFranchiseB2bAclV854[\s\S]{0,200}status\(403\)/.test(V854_SRC),
    '156.3 GET /api/v12143/franchise-intake/health is Franchise-ACL gated (403 otherwise)');

  // ── 156.4 WA 10777 -> CRM ──────────────────────────────────────────────────
  const waHandler = fnBody(V1047_SRC, "app.post('/api/v1047/whatsapp/meta-franchise-10777'");
  ok(/ingestExternalFranchiseLeadV854\(poolWa,[\s\S]{0,300}source: 'WhatsApp 10777'/.test(waHandler) && /bumpFranchiseLeadActivityPgV12143/.test(waHandler),
    '156.4 real WA inbound message creates (source "WhatsApp 10777") or bumps the Franchise lead');
  ok(waHandler && !/\.catch\(\(\) => \{\}\)/.test(waHandler) && (waHandler.match(/recordIntakeDeadLetterV12143/g) || []).length >= 4,
    '156.4 meta-franchise-10777 handler: zero silent .catch(() => {}); all failures dead-lettered');
  ok(/matched_lead_id = CASE WHEN EXCLUDED\.matched_lead_id LIKE 'WA10777-%'/.test(waHandler),
    '156.4 WA thread re-links matched_lead_id to the real CRM lead');
  ok(/'Lead Stage': cleanStr\(p\.stage \|\| ''\)/.test(V854_SRC), '156.4 re-inquiry never resets a worked lead stage to Untouched');

  // ── 156.5 sort ─────────────────────────────────────────────────────────────
  const SPEC = "GREATEST(COALESCE(last_activity_at, '1970-01-01'::timestamptz), COALESCE(updated_at, '1970-01-01'::timestamptz), COALESCE(created_at, '1970-01-01'::timestamptz)) DESC";
  ok(G.FRANCHISE_ACTIVITY_ORDER_SQL_V12143.startsWith(SPEC), '156.5 locked sort SQL == spec GREATEST(...) DESC');
  ok(/let orderSql = intakeGuardV12143\.FRANCHISE_ACTIVITY_ORDER_SQL_V12143;/.test(V854_SRC), '156.5 v854 /franchise-leads PG default sort uses locked SQL');
  ok(/: `ORDER BY \$\{franGuardV12143\.FRANCHISE_ACTIVITY_ORDER_SQL_V12143\}`/.test(V12128_SRC) && /last_activity_at, updated_at, created_at/.test(V12128_SRC),
    '156.5 v12128 /franchise-leads/pg-page default sort uses locked SQL + returns activity fields');
  ok(/if \(sortBy === 'NEWEST'\) \{[\s\S]{0,200}franchiseActivityKeyV12143/.test(V854_SRC), '156.5 RAM fallback NEWEST mirrors the GREATEST key');
  const leads = [
    { leadId: 'FB2B-1', createdAt: '2026-12-01T05:00:00Z', updatedAt: '2026-12-02T05:00:00Z' },
    { leadId: 'FB2B-2', createdAt: '2026-12-15T05:00:00Z' },
    { leadId: 'FB2B-3', createdAt: '2026-11-01T05:00:00Z', lastActivityAt: '2026-12-15T09:00:00Z' }
  ];
  ok(G.sortByFranchiseActivityV12143(leads).map(l => l.leadId).join(',') === 'FB2B-3,FB2B-2,FB2B-1', '156.5 recently worked (FB2B-3) > newly added (FB2B-2) > stale');
  G.touchLeadActivityV12143(leads[0], new Date('2026-12-15T10:00:00Z'));
  ok(G.sortByFranchiseActivityV12143(leads)[0].leadId === 'FB2B-1', '156.5 touching a stale lead moves it to Row 1');
  // v12.1.46 (Gate 164): default became 🎯 SMART (My Leads First); NEWEST stays selectable.
  ok(/sortBy: '(NEWEST|SMART)',/.test(FRAN_CLIENT) && /Sort: Newly Added \/ Recently Worked First/.test(FRAN_CLIENT), '156.5 client default sort state NEWEST / SMART (Newly Added / Recently Worked kept)');
  ok(/ADD COLUMN IF NOT EXISTS last_activity_at TIMESTAMPTZ/.test(V854_SRC) && /idx_v12143_fran_activity_desc/.test(read(SRV, 'samyak_v12143_franchise_intake_guard.js')),
    '156.5 last_activity_at column + GREATEST expression index ensured idempotently');

  // ── 156.6 write actions ────────────────────────────────────────────────────
  ok(/last_activity_at = CASE WHEN \$49::boolean THEN NOW\(\)/.test(V854_SRC) && /CASE WHEN \$49::boolean THEN NOW\(\) ELSE NULL END/.test(V854_SRC) && /updated_at = NOW\(\),\s*last_activity_at/.test(V854_SRC),
    '156.6 persist (Manual Add / Stage / Note / Call / Follow-up / Owner) sets last_activity_at + updated_at = NOW() atomically');
  ok((V930_SRC.match(/updated_at = NOW\(\), last_activity_at = NOW\(\)/g) || []).length === 3, '156.6 v930 paste-timeline / edit-contact / share-collateral bump activity');
  // v12.1.43 Step 2 adds batch-dial + live-transfer bumps (Gate 157) — call-lead + webhook must still bump.
  ok((BOLNA_SRC.match(/last_activity_at = NOW\(\)/g) || []).length >= 2, '156.6 Bolna AI call + webhook bump activity');
  ok(/if \(\/WHATSAPP\/i\.test\(cleanStr\(body\.purpose\)\)\) \{[\s\S]{0,300}bumpFranchiseLeadActivityPgV12143/.test(V854_SRC), '156.6 WhatsApp click (unmask WHATSAPP) bumps activity');
  ok(/activity: false, path: 'meritto-bulk-import'/.test(V854_SRC) && /activity: false, path: 'meritto-window-pull'/.test(V854_SRC),
    '156.6 background Meritto syncs / bulk imports do NOT fake a work action');
  const pinCalls = (FRAN_CLIENT.match(/pinWorkedLeadRowV12143\(/g) || []).length;
  ok(/function pinWorkedLeadRowV12143\(leadId\)/.test(FRAN_CLIENT) && pinCalls >= 8, `156.6 client pins the worked lead to Row 1 (${pinCalls} call sites incl. definition)`);
  ok(/ST854\.pinLeadIdV12143 && \(?ST854\.sortBy === 'NEWEST'/.test(FRAN_CLIENT), '156.6 pinned lead stays Row 1 after refresh');
  ok(/isAllFranchiseLeadViewer/.test(V12128_SRC) && /FRANCHISE_LEADS_B2B_ONLY/.test(V12128_SRC) && /FRANCHISE_LEADS_BLOCKED_FOR_PARTNER_SUPPORT/.test(V12128_SRC),
    '156.6 Franchise RBAC intact (Dev/Komal/Admin all; Karan/Gautam/Shilpa own + unassigned; Partner Support 403)');

  // ── 156.7 Accounts name + dates ────────────────────────────────────────────
  const formPh = { formId: 'NEW-10791', formType: 'NEW_ADMISSION', enrolmentId: '2612-24861', studentOrTitle: 'Portal Entry · Advanced MS Excel & MIS', payload: { studentName: 'Portal Entry', course: 'Advanced MS Excel & MIS' } };
  const adm = { student_name: 'Asha Verma', course_name: 'Advanced MS Excel & MIS' };
  ok(G.resolveFormStudentNameV12143(formPh, adm) === 'Asha Verma', '156.7 name resolved from admissions (payload placeholder ignored)');
  ok(G.formAccountsLabelV12143(formPh, adm) === 'Asha Verma · 2612-24861 · Advanced MS Excel & MIS', '156.7 label = Student Name · Enrolment ID · Course');
  const noAdm = G.formAccountsLabelV12143(formPh, null);
  ok(!/portal entry/i.test(noAdm) && /^Student 2612-24861/.test(noAdm), `156.7 no admissions row -> "${noAdm}" (never "Portal Entry")`);
  ok(G.formAccountsLabelV12143({ formType: 'EXPENSE', studentOrTitle: 'Portal Entry', formTypeLabel: '🧾 Center Expense' }, null) === '🧾 Center Expense', '156.7 placeholder expense row -> form label, not "Portal Entry"');
  ok(G.fmtDdMmmYyyyV12143('2026-12-15') === '15-Dec-2026' && G.fmtDdMmmYyyyV12143('2026-12-14T19:21:33.276Z') === '15-Dec-2026' &&
     G.fmtDdMmmYyyyV12143('15/12/2026') === '15-Dec-2026' && G.fmtDdMmmYyyyV12143('09-Dec-2026') === '09-Dec-2026',
    '156.7 dates DD-MMM-YYYY (ISO, UTC->IST, DD/MM/YYYY, idempotent)');
  const ramForms = [Object.assign({}, formPh, { payload: Object.assign({}, formPh.payload) }), { formId: 'DUE-1', formType: 'DUE_RECEIPT', enrolmentId: '2612-1', studentOrTitle: 'Riya · Tally', payload: { studentName: 'Riya' } }];
  const healPool = { query: async (sql, params) => ({ rows: (params[0] || []).includes('2612-24861') ? [{ eid: '2612-24861', student_name: 'Asha Verma', course_name: 'Advanced MS Excel & MIS' }] : [] }) };
  const healed = await G.healPortalEntryFormsFromAdmissionsV12143(healPool, ramForms);
  ok(healed === 1 && ramForms[0].studentOrTitle === 'Asha Verma · Advanced MS Excel & MIS' && ramForms[0].payload.studentName === 'Asha Verma' && ramForms[1].studentOrTitle === 'Riya · Tally',
    '156.7 RAM heal: placeholder rows healed from admissions in one batched lookup; real rows untouched');
  ok(!/\|\| stuTitleRaw \|\| 'Portal Entry'\)/.test(V913_SRC) && /SELECT student_name, course_name FROM admissions WHERE UPPER\(enrollment_id\) = UPPER\(\$1\)/.test(V913_SRC) && /portal\\\\s\*entry/.test(V913_SRC),
    '156.7 write path (v913 bridge): resolves admissions name, ON CONFLICT heals stored placeholder');
  ok(/healPortalEntryFormsFromAdmissionsV12143/.test(V790_SRC) && /healPortalEntryFormsFromAdmissionsV12143/.test(V943_SRC) && !/'Portal Entry',\n/.test(V943_SRC.slice(V943_SRC.indexOf('student_name: (shortFt'), V943_SRC.indexOf('student_name: (shortFt') + 400)),
    '156.7 read paths (v790 / v943) heal placeholders before render');
  // client helper evaluated in a sandbox
  const startIdx = V700_CLIENT.indexOf('(function installAccountsLabelV12143()');
  const endIdx = V700_CLIENT.indexOf('})();', startIdx) + 5;
  const sandbox = { window: {} };
  vm.runInNewContext(V700_CLIENT.slice(startIdx, endIdx), sandbox);
  const cl = sandbox.window;
  ok(typeof cl.smykFormLabelV12143 === 'function' && cl.smykFormLabelV12143(formPh) === 'Student 2612-24861 · Advanced MS Excel & MIS' &&
     cl.smykFormLabelV12143(Object.assign({}, formPh, { studentOrTitle: 'Asha Verma · Advanced MS Excel & MIS', payload: { studentName: 'Asha Verma', course: 'Advanced MS Excel & MIS' } })) === 'Asha Verma · 2612-24861 · Advanced MS Excel & MIS',
    '156.7 client label helper: "Student Name · Enrolment ID · Course", placeholder never rendered');
  ok(cl.smykDdMmmYyyyV12143('2026-12-15') === '15-Dec-2026' && cl.smykDdMmmYyyyV12143('2026-12-14T19:21:33.276Z') === '15-Dec-2026', '156.7 client dates DD-MMM-YYYY');
  const tableSites = (V700_CLIENT.match(/smykFormLabelV12143\((f|a|it)\)/g) || []).length;
  ok(tableSites >= 5 && !/<strong>\$\{esc\(f\.studentOrTitle\)\}<\/strong>/.test(V700_CLIENT) && !/\$\{esc790\(f\.studentOrTitle\)\}/.test(V700_CLIENT),
    `156.7 Accounts / Verification / Settlement tables render the resolved label (${tableSites} sites)`);

  // guardrails
  ok(!/SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED\s*=\s*['"]?1/.test(V854_SRC + V1047_SRC + V913_SRC), 'guard: digital receipt pause untouched');

  console.log(`\nGATE 156: ${passes} passed, ${fails} failed`);
  console.log(fails === 0 ? 'GATE 156 PASS' : 'GATE 156 FAIL');
  process.exit(fails === 0 ? 0 : 1);
})().catch(e => { console.error('GATE 156 CRASH', e && e.stack); process.exit(1); });
