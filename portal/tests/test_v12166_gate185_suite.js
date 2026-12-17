'use strict';
/* Gate 185 — v12.1.66: two worlds (zero Brand-Owned / FOCO / HO rows in Partner screens), reversible 35-row branch
 * clean-up with audit + undo, 9 expense heads + 5 bank accounts + proof from ₹1, Franchise lead sources / owners /
 * filter close / bulk confirm (R97–R102), Lead → Visit % and Visit → Admission %, lead SLA board, Partner Support
 * tickets → Girish & Priyanka in Approvals, royalty 10th / 15th, Due Desk 3rd promise, guided e-mails, CMD Away Mode.
 *  A. Static wiring + hygiene.   B. Pure helpers.   C. Migration text.   D. Routes on an in-memory app (no PG). */
const fs = require('fs');
const path = require('path');
const http = require('http');

process.env.SAMYAK_V12161_BOOT = '0';
process.env.SAMYAK_V12162_BOOT = '0';
process.env.SAMYAK_V12163_BOOT = '0';
process.env.SAMYAK_V12165_WATCHDOG = 'OFF';
const PORTAL = path.join(__dirname, '..');
const V260 = path.join(PORTAL, 'public', 'portal-cdn', 'v260');
const SERVER = path.join(PORTAL, 'server');
const read = (p) => fs.readFileSync(p, 'utf8');
let pass = 0; let fail = 0; const failures = [];
function check(name, cond, detail) {
  if (cond) { pass++; console.log('  ✅ ' + name); } else { fail++; failures.push(name); console.log('  ❌ ' + name + (detail ? ' — ' + String(detail).slice(0, 500) : '')); }
}
const stripComments = (src) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
const AT = String.fromCharCode(64);
const CMD = 'mmittal2000' + AT + 'gmail.com';
const ENGINE = path.join(SERVER, 'samyak_v12166_release_engine.js');
const CLIENT_JS = path.join(V260, 'samyak-v12166-release.js');
const MIG = path.join(PORTAL, 'migrations', 'v12166', '001_two_worlds_masters_partner_support.sql');
const NINE = ['Mobile Recharge', 'Cleaner / Office Boy Salary', 'Printing / Stationery', 'Utility Items', 'Water', 'Electricity / Internet', 'Reward', 'Fees Refund', 'Conveyance / Travel'];
const FIVE = ['IDFC FIRST Bank', 'ICICI Bank', 'Axis Bank', 'HDFC Bank', 'Razorpay'];

(async () => {
  // ------------------------------------------------------------------ A. static ----
  console.log('A. Static wiring + hygiene');
  const idx = read(path.join(SERVER, 'index.js'));
  const at = (s) => idx.indexOf(s);
  check('A1 two-world, masters and royalty guards are mounted before every Partner route and before the forms router',
    at('createTwoWorldGuardV12166()') > 0 && at('createMastersSubmitGuardV12166()') > 0 && at('createRoyaltyHoldGuardV12166(') > 0 &&
    ['mountV12128Routes(app', 'mountSamyakV12130Partner360MeetingsRoyaltyEngine(app', 'mountV12147PartnerHiringRoutes(app', 'mountSamyakV1047Routes(app', 'mountV12164Routes(app', 'mountSamyakV12135NightBuildRoutes(app']
      .every((m) => at(m) > at('createRoyaltyHoldGuardV12166(')) && at('createTwoWorldGuardV12166()') > at('createPostAuthIdentityLockMiddlewareV12138()'));
  check('A2 v12.1.66 routes mounted after v12.1.65', at('mountV12166Routes(app') > at('mountV12165Routes(app'));
  check('A3 R100: Partner Support tasks close their ticket; every other task still syncs to the helpdesk ticket',
    /syncPartnerTaskToTicketV12166\(pool, args\)/.test(idx) && /samyakV1219Helpdesk\.syncTaskUpdateToTicketV1219\(args\)/.test(idx) && /\(PTK\|REV\)/.test(idx));
  const r65 = read(path.join(SERVER, 'samyak_v12165_release_engine.js'));
  check('A4 watchdog runs the royalty / e-mail tick and the Franchise Facebook / WhatsApp 4-hour silence check (R91/R92)',
    /runGovernanceTickV12166\(pool/.test(r65) && /FRANCHISE_META_ZERO_4H/.test(r65) && /franchise_b2b_leads_v854/.test(r65));
  check('A5 Daytime Blocker also feeds CMD Away Mode', /onDaytimeBlockerV12166\(pool/.test(r65));
  const bm = read(path.join(SERVER, 'samyak_v12163_branch_master.js'));
  check('A6 Branch Master knows "merged" rows and stops counting Closed / merged rows as "no type yet"',
    /'ALIAS_MERGED'\]\)/.test(bm) && /\['CLOSED', 'ALIAS_MERGED'\]\.includes\(centre\.status\)/.test(bm));
  check('A7 the "branch rows have no type yet" card skips Closed / merged rows', /NOT IN \('CLOSED', 'ALIAS_MERGED'\)/.test(read(path.join(SERVER, 'samyak_v12164_release_engine.js'))));
  const hub = read(path.join(SERVER, 'samyak_v12163_approvals_hub.js'));
  check('A8 Approvals hub lists open Partner Support tickets for Girish & Priyanka and routes the decision to the v12.1.66 resolve route',
    /PARTNER_SUPPORT: 'Girish & Priyanka \(Partner Support\)'/.test(hub) && /fromPartnerTicketV12166/.test(hub) && /kind === 'PST'/.test(hub) && /partner-tickets\/\$\{encodeURIComponent\(id\)\}\/resolve/.test(hub));
  check('A9 Girish is a named owner', /GIRISH: \[\]/.test(read(path.join(SERVER, 'samyak_v12144_mega_release_engine.js'))));
  const r60 = read(path.join(SERVER, 'samyak_v12160_release_engine.js'));
  check('A10 R98/R99: Franchise filter takes the 12 named lead sources; owner list = 5 BDMs + Unassigned; multi-pick only for Dev / Komal / admins',
    /sources: csv\(q\.sources/.test(r60) && /franchiseSourceSqlV12166\(\)/.test(r60) && /FRANCHISE_OWNERS_V12166\.includes/.test(r60) && /canMultiOwner/.test(r60));
  const ck = read(path.join(V260, 'samyak-v12146-sales-cockpit.js'));
  check('A11 R101 every filter panel has a ✕ close; R102 bulk reassign asks for a second tap (inline, no popup)',
    /data-s60-x="1"/.test(ck) && /S\.confirm62/.test(ck) && /tap the green button again to confirm/.test(ck) && /'radio' : 'checkbox'/.test(ck));
  const v700src = read(path.join(PORTAL, 'client-src', 'v700-apple-os', '01-core-dock-os-v700.js'));
  const v700b = read(path.join(V260, 'samyak-v700-apple-os.js'));
  const v735 = read(path.join(SERVER, 'samyak_v735_forms_certs_phones_engine.js'));
  const nineOpts = "options: ['" + NINE.join("', '") + "']";
  const fiveOpts = "options: ['" + FIVE.join("', '") + "']";
  check('A12 Center Expense shows exactly the 9 expense heads (form source, built bundle, server form list, v770 / v790 overrides)',
    [v700src, v700b, v735].every((s) => s.includes(nineOpts)) && !v700b.includes("options: ['Electricity/Internet'") &&
    NINE.every((n) => read(path.join(SERVER, 'samyak_v770_automations_variables_recon_and_approvals_engine.js')).includes(`'${n}'`)) &&
    NINE.every((n) => read(path.join(SERVER, 'samyak_v790_branch_cash_forms_and_accounts_resolution_engine.js')).includes(`'${n}'`)));
  check('A13 Cash Settlement has the 5-bank dropdown everywhere', [v700src, v700b, v735].every((s) => s.includes(fiveOpts) && s.includes("key: 'depositBank'")));
  const ssr = read(path.join(SERVER, 'mumbai_v34_hybrid_engine.js'));
  const assets = read(path.join(SERVER, 'samyak_v12154_boot_assets.js'));
  check('A14 client is on the page and in the boot bundle list', ssr.includes('/portal-cdn/v260/samyak-v12166-release.js?v=12166&g=185') && assets.includes("'/portal-cdn/v260/samyak-v12166-release.js'"));
  const cli = read(CLIENT_JS);
  const cliCode = stripComments(cli);
  check('A15 client: no popups (no alert / confirm / prompt / modal)', !/\b(window\.)?(alert|confirm|prompt)\s*\(/.test(cliCode) && !/modal/i.test(cliCode));
  const visible = (cliCode.match(/'[^'\n]*'/g) || []).filter((s) => /[a-z] [a-z]/i.test(s)).join(' ');
  check('A16 client: no jargon in visible words (no SSOT, version numbers, raw status keys)', !/SSOT|v12\.\d|ALIAS_MERGED|CLOSED_NO_ACTIVITY|BRAND_OWNED|NOT_A_PARTNER/.test(visible), visible.match(/SSOT|v12\.\d|ALIAS_MERGED|CLOSED_NO_ACTIVITY|BRAND_OWNED/));
  const eng = read(ENGINE);
  check('A17 no CMD e-mail literal and no secret values in the new server / client files', ![eng, cli].some((s) => s.includes(CMD)) && !/(RESEND|SENDGRID)_API_KEY\s*[:=]\s*['"][^'"]/.test(eng));
  check('A18 no boot DDL: the engine only runs DDL from the CMD release run', !/^(?!\s*\/\/).*CREATE TABLE/m.test(stripComments(eng).split('function runReleaseV12166')[0]) && !/setImmediate\([^)]*runReleaseV12166|^\s*runReleaseV12166\(/m.test(eng));
  check('A19 release data step never deletes student / branch / receipt rows', !/DELETE\s+FROM\s+(admissions|branches|fee_receipts|financial_ledger_immutable|mumbai_)/i.test(eng) && !/DROP\s+TABLE/i.test(eng));
  check('A20 data step is set-based (one statement per kind, short row locks) and checks Brand-Owned numbers before COMMIT',
    /jsonb_to_recordset\(\$1::jsonb\) AS t\(code text, status text, otype text\)/.test(eng) && /Brand-Owned numbers would move/.test(eng) && /SET LOCAL lock_timeout/.test(eng));

  // ------------------------------------------------------------------ B. pure ----
  console.log('B. Pure helpers');
  const RE = require(ENGINE);
  const BM = require(path.join(SERVER, 'samyak_v12163_branch_master.js'));
  check('B1 masters: 9 expense heads + 5 bank accounts, in CMD order', JSON.stringify(RE.EXPENSE_CATEGORIES_V12166.map((x) => x.name)) === JSON.stringify(NINE) && JSON.stringify(RE.BANK_ACCOUNTS_V12166.map((x) => x.name)) === JSON.stringify(FIVE));
  check('B2 old spellings resolve, unknown heads never guessed',
    RE.canonicalExpenseCategoryV12166('Electricity/Internet') === 'Electricity / Internet' && RE.canonicalExpenseCategoryV12166('Stationery') === 'Printing / Stationery' &&
    RE.canonicalExpenseCategoryV12166('Cleaner/Office Boy Salary') === 'Cleaner / Office Boy Salary' && RE.canonicalExpenseCategoryV12166('Party') === null &&
    RE.canonicalBankV12166('idfc') === 'IDFC FIRST Bank' && RE.canonicalBankV12166('Paytm') === null);
  const img = 'data:image/jpeg;base64,' + 'A'.repeat(64);
  const v = (f, p) => RE.validateMastersSubmitV12166(f, p);
  check('B3 proof from ₹1: no bill number and no photo → 400; bill number or bill photo → ok',
    v('CENTER_EXPENSE', { expenseCategory: 'Water', paidNowRs: '1' }).code === 'PROOF_REQUIRED_FROM_RS1_V12166' &&
    v('CENTER_EXPENSE', { expenseCategory: 'Water', paidNowRs: '1', utrOrReceiptNo: 'B-901' }).ok === true &&
    v('CENTER_EXPENSE', { expenseCategory: 'Water', paidNowRs: '850', billOrSlipDataUrl: img }).ok === true &&
    v('CENTER_EXPENSE', { expenseCategory: 'Water', paidNowRs: '850', billOrSlipDataUrl: 'x' }).ok === false);
  const bad = v('CENTER_EXPENSE', { expenseCategory: 'Party', paidNowRs: '5', utrOrReceiptNo: 'B-1' });
  check('B4 expense head outside the 9 → 400 with a Hinglish message', bad.code === 'EXPENSE_HEAD_NOT_IN_MASTER_V12166' && /chuniye/.test(bad.error));
  check('B5 bank deposit needs one of the 5 banks; custodian handover does not',
    v('CASH_SETTLEMENT', { settlementChannel: 'Bank Cash Deposit Slip', custodianOrBank: 'Official Bank Deposit (CDM / Branch)', paidNowRs: '4000', utrOrReceiptNo: 'S-1' }).code === 'BANK_ACCOUNT_REQUIRED_V12166' &&
    v('CASH_SETTLEMENT', { settlementChannel: 'Bank Cash Deposit Slip', depositBank: 'hdfc', paidNowRs: '4000', utrOrReceiptNo: 'S-1' }).normalized.depositBank === 'HDFC Bank' &&
    v('CASH_SETTLEMENT', { settlementChannel: 'Handover to Authorized Cash Custodian', custodianOrBank: 'Shankar', paidNowRs: '4000', utrOrReceiptNo: 'H-1' }).ok === true);
  check('B6 other forms pass untouched', v('ADMISSION', { studentName: 'x' }).ok === true);
  check('B7 R98: the 12 named Franchise lead sources (+ Other)', RE.FRANCHISE_SOURCES_V12166.length === 12 && RE.franchiseSourceOfV12166('Facebook') === 'FB Ads' &&
    RE.franchiseSourceOfV12166('random blog') === 'Other sources' && /CASE WHEN/.test(RE.franchiseSourceSqlV12166()) && !/\$\d/.test(RE.franchiseSourceSqlV12166()));
  check('B8 R99: owners = 5 BDMs; multi-pick only with view-all / bulk rights',
    RE.ownerFilterPolicyV12166({}).multi === false && RE.ownerFilterPolicyV12166({ canBulkManage: true }).multi === true && RE.ownerFilterPolicyV12166({}).options.length === 5);
  check('B9 conversion: Lead → Visit % and Visit → Admission %', JSON.stringify(RE.conversionMetricsV12166({ leads: 200, visits: 40, admissions: 10, visitAdmissions: 8 })) ===
    JSON.stringify({ leads: 200, visits: 40, admissions: 10, leadToVisitPct: 20, visitToAdmissionPct: 20, leadToAdmissionPct: 5 }) && RE.conversionMetricsV12166({}).leadToVisitPct === 0);
  const ist = (s) => Date.parse(s + '+05:30');
  check('B10 AI calls only 10:00–19:30 IST', RE.isQuietHoursOkV12166(ist('2026-12-17T10:00:00')) && !RE.isQuietHoursOkV12166(ist('2026-12-17T19:30:00')) && !RE.isQuietHoursOkV12166(ist('2026-12-17T08:00:00')));
  check('B11 lead SLA: 4 working hours → 2nd counsellor; 8 → AI follow-up; touched leads never move',
    RE.slaPlanV12166({ createdAt: '2026-12-17T10:00:00+05:30' }, ist('2026-12-17T12:00:00')).state === 'WITHIN_SLA' &&
    RE.slaPlanV12166({ createdAt: '2026-12-17T10:00:00+05:30' }, ist('2026-12-17T14:05:00')).state === 'HANDOVER' &&
    RE.slaPlanV12166({ createdAt: '2026-12-16T10:00:00+05:30' }, ist('2026-12-17T10:30:00')).state === 'AI_FOLLOW_UP' &&
    RE.slaPlanV12166({ createdAt: '2026-12-16T10:00:00+05:30', touched: true }, ist('2026-12-17T18:00:00')).state === 'OK');
  const canon = new Map([['DL_DELHI_PREET_VIHAR', { branch_name: 'Delhi Preet Vihar', status: 'ACTIVE' }]]);
  const plan = RE.planBranchCleanupV12166([
    { branch_code: 'PREETV_DELHI', branch_name: 'Preet Vihar', ownership_type: null, status: 'ACTIVE', last_activity: null },
    { branch_code: 'OLD_X', branch_name: 'Old X', ownership_type: null, status: 'ACTIVE', last_activity: null },
    { branch_code: 'DONE', branch_name: 'Done', ownership_type: 'BRAND_OWNED', status: 'ACTIVE' }
  ], { canon, partnerActive: new Map() });
  const pa = plan.find((p) => p.code === 'PREETV_DELHI'); const pc = plan.find((p) => p.code === 'OLD_X');
  check('B12 branch clean-up: alias → merged into main centre; no activity → Closed keeping its (empty) type; typed rows untouched',
    pa && pa.bucket === 'ALIAS' && pa.after.status === 'ALIAS_MERGED' && pa.aliasOf === 'DL_DELHI_PREET_VIHAR' &&
    pc && pc.bucket === 'CLOSED_NO_ACTIVITY' && pc.after.status === 'CLOSED' && pc.after.ownership_type === null && !plan.some((p) => p.code === 'DONE'), JSON.stringify(plan));
  const isBo = (s) => /jaipur c scheme|^rj_jaipur_c_scheme$/i.test(String(s));
  const tw = RE.twoWorldFilterV12166({ ok: true, partners: [{ branch: 'Jaipur C Scheme' }, { branch: 'Bikaner', center_class: 'FRANCHISE' }, { branch: 'X', center_type: 'Self-Own' }, { branch: 'Y', center_class: 'FOCO' }, { branch: 'Z', center_class: 'HO' }] }, isBo);
  check('B13 two worlds: Brand-Owned / FOCO / HO / Self-Own rows never reach a Partner list', tw.removed === 4 && tw.payload.partners.length === 1 && tw.payload.partners[0].branch === 'Bikaner');
  // v12.1.68 (CMD): enforcement starts with the 2026-12 bill — earlier months never flag or hold (Gate 187 B7 / B8).
  check('B14 royalty: reminder from the 10th, hold from the 15th of the next month; paid or ₹0 never held',
    RE.royaltyGovernanceStepV12166('2027-01-09', { billingYm: '2026-12', payableRs: 5000 }) === 'NONE' &&
    RE.royaltyGovernanceStepV12166('2027-01-10', { billingYm: '2026-12', payableRs: 5000 }) === 'FLAG' &&
    RE.royaltyGovernanceStepV12166('2027-01-15', { billingYm: '2026-12', payableRs: 5000 }) === 'HOLD' &&
    RE.royaltyGovernanceStepV12166('2027-02-20', { billingYm: '2027-01', payableRs: 5000 }) === 'HOLD' &&
    RE.royaltyGovernanceStepV12166('2026-12-15', { billingYm: '2026-11', payableRs: 5000 }) === 'NONE' &&
    RE.royaltyGovernanceStepV12166('2027-01-20', { billingYm: '2026-12', payableRs: 5000, paymentStatus: 'Paid' }) === 'NONE' &&
    RE.royaltyGovernanceStepV12166('2027-01-20', { billingYm: '2026-12', payableRs: 0 }) === 'NONE');
  const r1 = RE.partnerTicketRouteV12166({ category: 'Royalty', subject: 'Please waive the royalty for November' });
  const r2 = RE.partnerTicketRouteV12166({ category: 'Certificates', subject: 'When will certificates for batch 4 come?' });
  const r3 = RE.partnerTicketRouteV12166({ category: 'General', subject: 'Staff logins for new trainer' });
  check('B15 Partner Support routing: money → CMD lane + red; questions → guide lane; never auto-fix for a business question',
    r1.lane === 'LANE_C_CMD' && r1.risk === 'RED' && r1.partnerFeeReduction === true && r2.lane === 'LANE_A_GUIDE' && r2.category === 'CERTIFICATE' && r3.lane !== 'LANE_B_AUTOFIX', JSON.stringify([r1, r2, r3]));
  check('B16 Due Desk: 2 promises free, the 3rd flags', !RE.thirdPtpFlagV12166(2) && RE.thirdPtpFlagV12166(3));
  const ge = RE.guidedEmailV12166({ title: 'Royalty unpaid', what: 'Bikaner owes ₹5,000 for November.', why: 'You lead Partner Support.', openHash: '#/tasks/approvals', helpTopic: 'royalty' });
  check('B17 guided e-mail has "Open directly" + "Show me how" and no jargon', /Open directly: https:\/\//.test(ge.body) && /Show me how: https:\/\//.test(ge.body) && !/SSOT|v12\.\d/.test(ge.body + ge.subject));
  check('B18 Branch Master accepts the merged status', BM.BRANCH_STATUSES_V12163.includes('ALIAS_MERGED'));
  check('B19 Girish / Priyanka / CMD lead Partner Support; others do not', RE.isPartnerSupportLeadV12166({ named: 'GIRISH' }) && RE.isPartnerSupportLeadV12166({ named: 'PRIYANKA' }) &&
    RE.isPartnerSupportLeadV12166({ isCmd: true }) && !RE.isPartnerSupportLeadV12166({ named: 'MONIKA', email: 'x' + AT + 'y.in' }));

  // ------------------------------------------------------------------ C. migration ----
  console.log('C. Migration');
  const mig = read(MIG);
  const migCode = mig.replace(/--.*$/gm, '');
  check('C1 idempotent (IF NOT EXISTS / OR REPLACE everywhere)', !/CREATE TABLE (?!IF NOT EXISTS)/i.test(migCode) && !/CREATE (UNIQUE )?INDEX (?!IF NOT EXISTS)/i.test(migCode) && !/ADD COLUMN (?!IF NOT EXISTS)/i.test(migCode) && !/CREATE FUNCTION/i.test(migCode));
  check('C2 no DROP TABLE / DELETE / TRUNCATE / UPDATE of student, branch or receipt rows', !/\b(DROP\s+TABLE|DELETE\s+FROM|TRUNCATE)\b/i.test(migCode) && !/UPDATE\s+(admissions|fee_receipts|branches)\b/i.test(migCode));
  check('C3 new CHECK constraints are NOT VALID (no full-table scan under lock)', (migCode.match(/ADD CONSTRAINT[^;]*CHECK/gi) || []).length === (migCode.match(/NOT VALID/g) || []).length);
  check('C4 no probe rows (they would survive COMMIT)', !/INSERT INTO/i.test(migCode));
  check('C5 audit + aliases + masters + outbox + royalty tables, merged status, Partner Master guard trigger',
    ['branch_aliases', 'branch_classification_audit', 'samyak_v12166_masters', 'samyak_v12166_email_outbox', 'samyak_v12166_royalty_governance'].every((t) => mig.includes(t)) &&
    /ALIAS_MERGED/.test(mig) && /BRAND_OWNED_NOT_A_PARTNER_V12166/.test(mig) && /trg_v12166_partner_master_guard/.test(mig));
  check('C6 Partner Support tickets get task link + triage columns', ['linked_task_id', 'triage_lane', 'triage_status', 'resolution_note', 'resolved_by', 'resolved_at'].every((c) => mig.includes(c)));

  // ------------------------------------------------------------------ D. routes ----
  console.log('D. Routes (in-memory, no database)');
  let express = null;
  try { express = require(path.join(PORTAL, 'node_modules', 'express')); } catch (_e) { express = null; }
  if (!express) { check('D0 express available', false); } else {
    const app = express();
    app.use(express.json());
    app.use((req, _res, next) => { const e = req.headers['x-test-email']; if (e) req.samyakVerifiedEmail = String(e); next(); });
    const stubV700 = { classifyViewerAccessV700: (eff) => ({ isPartner: /partner/.test(eff), isAccounts: /accounts/.test(eff), isSubAdmin: /meghna|monika|subadmin/.test(eff), role: 'staff', displayName: eff.split(AT)[0] }) };
    app.use(RE.createTwoWorldGuardV12166());
    app.use(RE.createMastersSubmitGuardV12166());
    app.use(RE.createRoyaltyHoldGuardV12166({ getPool: () => null, samyakV700: stubV700 }));
    RE.mountV12166Routes(app, { getPool: () => null, samyakV700: stubV700 });
    app.get('/api/v12128/partners/hub', (_req, res) => res.json({ ok: true, partners: [{ branch: 'Jaipur C Scheme' }, { branch: 'Bikaner', center_class: 'FRANCHISE' }, { branch: 'Kota', center_type: 'Self-Own (Brand-Owned)' }] }));
    app.get('/api/v12130/partners/:b/360', (req, res) => res.json({ ok: true, branch: req.params.b }));
    app.post('/api/v735/forms/submit', (req, res) => res.json({ ok: true, stub: true, payload: (req.body || {}).payload }));
    app.post('/api/v1047/partner-support/tickets', (_req, res) => res.json({ ok: true, stub: true }));
    // Live Branch Master sets (normally loaded from PostgreSQL): one Brand-Owned centre.
    const L = BM.LIVE_V12163; const keep = { boAllSetLow: L.boAllSetLow, nonBoSetLow: L.nonBoSetLow };
    L.boAllSetLow = new Set([BM.keyOfV12163('Jaipur C Scheme')]); L.nonBoSetLow = new Set([BM.keyOfV12163('Bikaner')]);
    const srv = http.createServer(app);
    await new Promise((r) => srv.listen(0, '127.0.0.1', r));
    const port = srv.address().port;
    const call = (method, p, email, body) => new Promise((resolve) => {
      const data = body ? JSON.stringify(body) : null;
      const req = http.request({ host: '127.0.0.1', port, path: p, method, headers: Object.assign({ 'Content-Type': 'application/json' }, email ? { 'x-test-email': email } : {}, data ? { 'Content-Length': Buffer.byteLength(data) } : {}) }, (res) => {
        let b = ''; res.on('data', (c) => { b += c; }); res.on('end', () => { let j = {}; try { j = JSON.parse(b); } catch (_e) { j = {}; } resolve({ status: res.statusCode, j, h: res.headers }); });
      });
      req.on('error', () => resolve({ status: 0, j: {}, h: {} }));
      if (data) req.write(data);
      req.end();
    });
    const routes = [['GET', '/api/v12166/masters'], ['POST', '/api/v12166/validate/CENTER_EXPENSE'], ['GET', '/api/v12166/branches/cleanup'], ['POST', '/api/v12166/branches/audit/1/undo'],
      ['POST', '/api/v12166/branches/X/classify'], ['GET', '/api/v12166/two-world/check'], ['GET', '/api/v12166/sales/conversion'], ['GET', '/api/v12166/sales/sla-board'],
      ['GET', '/api/v12166/partner-tickets'], ['POST', '/api/v12166/partner-tickets/REV-P01/resolve'], ['GET', '/api/v12166/royalty/governance'], ['POST', '/api/v12166/royalty/governance/X/2026-11/override'],
      ['GET', '/api/v12166/settings/away-mode'], ['POST', '/api/v12166/settings/away-mode'], ['GET', '/api/v12166/desks/due/third-ptp'], ['POST', '/api/v12166/admin/release/run'], ['GET', '/api/v12166/anything-else']];
    const so = [];
    for (const [m, p] of routes) { const r = await call(m, p, null, m === 'GET' ? null : {}); if (r.status !== 401) so.push(`${m} ${p} → ${r.status}`); }
    check('D1 every /api/v12166 path answers 401 when signed out (incl. unknown paths)', so.length === 0, so.join(' | '));
    const partnerBlocked = routes.filter(([, p]) => !/masters$|validate|anything-else|sales\/conversion/.test(p));
    const pr = [];
    for (const [m, p] of partnerBlocked) { const r = await call(m, p, 'partner' + AT + 'x.in', m === 'GET' ? null : {}); if (r.status !== 403) pr.push(`${m} ${p} → ${r.status}`); }
    check('D2 partners get 403 on clean-up, tickets, royalty, Away Mode, Due Desk and release routes', pr.length === 0, pr.join(' | '));
    const staff = 'counselor' + AT + 'x.in'; const sub = 'monika' + AT + 'x.in';
    const cmdOnly = [['POST', '/api/v12166/branches/audit/1/undo'], ['POST', '/api/v12166/branches/X/classify'], ['POST', '/api/v12166/royalty/governance/X/2026-11/override'], ['GET', '/api/v12166/settings/away-mode'], ['POST', '/api/v12166/settings/away-mode'], ['POST', '/api/v12166/admin/release/run']];
    const nc = [];
    for (const [m, p] of cmdOnly) { const r = await call(m, p, sub, m === 'GET' ? null : { mode: 'APPLY', confirm: 'COMMIT' }); if (r.status !== 403) nc.push(`${m} ${p} → ${r.status}`); }
    check('D3 undo, re-classify, lift royalty hold, Away Mode and release run are CMD only (Sub-Admin 403)', nc.length === 0, nc.join(' | '));
    const st1 = await call('GET', '/api/v12166/branches/cleanup', staff); const st2 = await call('POST', '/api/v12166/partner-tickets/REV-P01/resolve', staff, { note: 'ok' });
    check('D4 ordinary staff: 403 on branch clean-up and Partner Support decisions', st1.status === 403 && st2.status === 403, `${st1.status}/${st2.status}`);
    const rr = await call('POST', '/api/v12166/admin/release/run', CMD, { mode: 'APPLY' });
    check('D5 CMD release APPLY needs the typed COMMIT (or the database)', rr.status === 400 || rr.status === 503, String(rr.status));
    const ms = await call('GET', '/api/v12166/masters', staff);
    check('D6 masters list: 9 heads + 5 banks for any signed-in staff', ms.status === 200 && ms.j.expenseCategories.length === 9 && ms.j.bankAccounts.length === 5);
    const hubR = await call('GET', '/api/v12128/partners/hub', staff);
    check('D7 Partner list drops Brand-Owned / Self-Own rows (header says how many)', hubR.status === 200 && hubR.j.partners.length === 1 && hubR.j.partners[0].branch === 'Bikaner' && hubR.h['x-samyak-two-world-removed'] === '2', JSON.stringify(hubR.j));
    const p360a = await call('GET', '/api/v12130/partners/' + encodeURIComponent('Jaipur C Scheme') + '/360', staff);
    const p360b = await call('GET', '/api/v12130/partners/Bikaner/360', staff);
    check('D8 Partner 360 of a Brand-Owned centre → 404; a real partner opens', p360a.status === 404 && p360a.j.code === 'NOT_A_PARTNER_CENTRE_V12166' && p360b.status === 200, `${p360a.status}/${p360b.status}`);
    const f1 = await call('POST', '/api/v735/forms/submit', staff, { formType: 'CENTER_EXPENSE', payload: { expenseCategory: 'Party', paidNowRs: '100', utrOrReceiptNo: 'B-1' } });
    const f2 = await call('POST', '/api/v735/forms/submit', staff, { formType: 'CENTER_EXPENSE', payload: { expenseCategory: 'Water', paidNowRs: '100' } });
    const f3 = await call('POST', '/api/v735/forms/submit', staff, { formType: 'CENTER_EXPENSE', payload: { expenseCategory: 'Electricity/Internet', paidNowRs: '100', utrOrReceiptNo: 'B-2' } });
    check('D9 submit: unknown head 400, no proof 400, old spelling saved as the master name', f1.status === 400 && f2.status === 400 && f2.j.code === 'PROOF_REQUIRED_FROM_RS1_V12166' &&
      f3.status === 200 && f3.j.payload.expenseCategory === 'Electricity / Internet', `${f1.status}/${f2.status}/${f3.status} ${JSON.stringify(f3.j)}`);
    const ps = await call('POST', '/api/v1047/partner-support/tickets', 'partner' + AT + 'x.in', { subject: 'hi' });
    check('D10 royalty hold never blocks when the database is not reachable (flag, never hold)', ps.status === 200 && ps.j.stub === true);
    const vd = await call('POST', '/api/v12166/validate/CENTER_EXPENSE', staff, { expenseCategory: 'Water', paidNowRs: '1' });
    check('D11 live check route explains the ₹1 proof rule before submit', vd.status === 200 && vd.j.ok === false && vd.j.code === 'PROOF_REQUIRED_FROM_RS1_V12166', JSON.stringify(vd.j));
    L.boAllSetLow = keep.boAllSetLow; L.nonBoSetLow = keep.nonBoSetLow;
    srv.close();
  }

  console.log(`\nGate 185: ${pass} passed, ${fail} failed`);
  if (fail) { console.log('FAILED: ' + failures.join(' | ')); process.exitCode = 1; }
  setTimeout(() => process.exit(process.exitCode || 0), 50).unref();
})().catch((e) => { console.log('Gate 185 crashed', e && e.stack); process.exit(1); });
