'use strict';
/* Gate 183 — v12.1.64: Zero-Drift custodian cutover, same-instant cross-screen check, masters, Flag-Never-Hold rules,
 * Partner royalty engine (Dec-2026 slabs), Student Pulse, lead follow-up deadline.
 *  A. Static wiring + hygiene (mounts, client in boot list + SSR, zero modals, no jargon, GAS / receipt pause untouched,
 *     CMD e-mail never literal, no metadata token for Hisab Kitab, no boot DDL, name-token royalty tier retired).
 *  B. Pure helpers (Last-Row Law, Sheet linking, push order, snapshot targets, royalty slabs + penalties, rules,
 *     Student Pulse, SLA deadline, parity verdict, read-only snapshot wrapper, duplicate fix guard).
 *  C. Migration text.
 *  D. Routes on an in-memory app (no PG): 401 signed out on every /api/v12164 path, Partner / Arpita 403, CMD-only
 *     release run + Sheet push + royalty overrides. */
const fs = require('fs');
const path = require('path');
const http = require('http');
const { execSync } = require('child_process');

process.env.SAMYAK_V12161_BOOT = '0';
process.env.SAMYAK_V12162_BOOT = '0';
process.env.SAMYAK_V12163_BOOT = '0';
const PORTAL = path.join(__dirname, '..');
const REPO = path.join(PORTAL, '..');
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
const NEW_SERVER = ['custodian_cutover', 'parity_gate', 'royalty_engine', 'rules_engine', 'release_engine'].map((n) => `samyak_v12164_${n}.js`);
const CLIENT_JS = path.join(V260, 'samyak-v12164-release.js');
const MIG = path.join(PORTAL, 'migrations', 'v12164', '001_custodian_cutover_masters_rules.sql');
const IST = 19800000;
const istMs = (ymd, hms) => Date.parse(`${ymd}T${hms || '00:00:00'}Z`) - IST;

(async () => {
  // ------------------------------------------------------------------ A. static ----
  console.log('A. Static wiring + hygiene');
  const idx = read(path.join(SERVER, 'index.js'));
  check('A1 index.js mounts v12.1.64 routes right after v12.1.63', /require\('\.\/samyak_v12164_release_engine'\)/.test(idx) && /mountV12164Routes\(app,/.test(idx)
    && idx.indexOf('mountV12164Routes(app') > idx.indexOf('mountV12163Routes(app'));
  check('A2 every new server module + the Sheet snapshot exist', NEW_SERVER.concat(['hisab_sheet_snapshot_v12164.json']).every((f) => fs.existsSync(path.join(SERVER, f))));
  const assets = read(path.join(SERVER, 'samyak_v12154_boot_assets.js'));
  const ssr = read(path.join(SERVER, 'mumbai_v34_hybrid_engine.js'));
  check('A3 client registered in the boot list and SSR tags', assets.includes('samyak-v12164-release.js') && ssr.includes('samyak-v12164-release.js?v=12164&g=183'));
  let bundleOk = true; let bundleOut = '';
  try { bundleOut = execSync('node scripts/build_boot_bundles_v12154.js --check', { cwd: PORTAL }).toString(); } catch (e) { bundleOk = false; bundleOut = String(e.stdout || e.message); }
  check('A4 committed boot bundles match their sources', bundleOk, bundleOut.slice(-300));
  const cjs = read(CLIENT_JS);
  const cjsCode = stripComments(cjs);
  check('A5 zero modals / alert / confirm / prompt in the new client', !/\b(alert|confirm|prompt)\s*\(|showModal|role=["']dialog|class=["'][^"']*modal/i.test(cjsCode));
  const visible = (cjsCode.replace(/[!=]==\s*'[^'\n]*'|'[^'\n]*'\s*[!=]==|\b[A-Z_]{3,}\s*:/g, '').match(/'[^'\n]*'/g) || [])
    .filter((s) => /[a-z]{3}/i.test(s) && !/^'(\/api|#|s16[34]|data-|GET|POST|PATCH|PUT|Content-Type|application|en-IN|Asia\/)/.test(s));
  const jargon = visible.filter((s) => /\bSSOT\b|v1[0-2]\.\d|BRAND_OWNED|JV_ARPITA|JV_MAMTA|SAMYAK_|ATTENTION|ALL_CLEAR|PLANNED|FAILED_CHECK|parity|cutover|ledger/i.test(s) && !/data-s16|===|\[|\]/.test(s));
  check('A6 no technical jargon in visible client strings', jargon.length === 0, jargon.slice(0, 5).join(' | '));
  check('A7 CMD e-mail never written literally in new server files', NEW_SERVER.every((f) => !read(path.join(SERVER, f)).includes(CMD)));
  let gasDetail = '';
  try { gasDetail = execSync('git status --porcelain -- gas', { cwd: REPO }).toString().trim(); } catch (_e) { gasDetail = ''; }
  check('A8 GAS @352 untouched (no working-tree change under gas/)', gasDetail === '', gasDetail);
  const allNew = NEW_SERVER.map((f) => read(path.join(SERVER, f))).join('\n') + cjs;
  check('A9 receipt pause untouched (no DIGITAL_FEE_RECEIPT_ENABLED=1, no receipt routes)', !/SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED\s*=\s*['"]?1/.test(allNew) && !/verify-receipt|receipts\/generate|receipts\/render/.test(allNew));
  check('A10 no --set-tags / env overwrite in new files', !/--set-tags|--set-env-vars|--set-secrets/.test(allNew));
  const cl = read(path.join(SERVER, 'samyak_v12163_custodian_ledger.js'));
  check('A11 Hisab Kitab is never read with the Compute metadata token', !/getGoogleSaTokenDirectV12138/.test(stripComments(cl)) && /sheetsReadTokenV12164/.test(cl)
    && !/metadata\.google\.internal|computeMetadata/.test(read(path.join(SERVER, 'samyak_v12164_custodian_cutover.js'))));
  const rel = read(path.join(SERVER, 'samyak_v12164_release_engine.js'));
  check('A12 v12.1.64 DDL runs only inside the CMD release run (never at boot; APPLY commits the schema step first)', /readSqlV12164\('001_custodian_cutover_masters_rules\.sql'\)/.test(rel)
    && (rel.match(/readSqlV12164\(/g) || []).length === 3 && /if \(mode === 'APPLY'\) \{[\s\S]{0,400}readSqlV12164/.test(rel) && !/startV12164|setInterval/.test(rel) && !/samyak_v12164_.*Boot/.test(idx));
  const v130 = read(path.join(SERVER, 'samyak_v12130_partner360_meetings_royalty_engine.js'));
  check('A13 royalty tier never guessed from a branch name; mark-paid ignores a body category', /const TIER_7_BRANCH_TOKENS = \[\];/.test(v130)
    && !/isTier7Partner:\s*b\.isTier7Partner/.test(v130) && /computeRoyaltyV12164/.test(v130));
  const v163rel = read(path.join(SERVER, 'samyak_v12163_release_engine.js'));
  check('A14 after the cutover the Reconcile button is a read-only compare', /custodian_cutover_v12164/.test(v163rel) && /compareWithSheetReadOnlyV12164/.test(v163rel) && /SHEET_COMPARE/.test(v163rel));

  // ------------------------------------------------------------------ B. pure ----
  console.log('B. Pure helpers');
  const CC = require(path.join(SERVER, 'samyak_v12164_custodian_cutover'));
  check('B1 Last-Row Law: the last row with an amount wins, even without a date (Ranjeet R20 → R21)',
    CC.lastRowBalanceV12164([{ recd: 100, balance: 55810 }, { spent: 55810, balance: 0 }, { recd: '', spent: '', balance: 999 }]) === 0);
  const sheet = [
    { sheetRow: 10, ymd: '2026-12-14', recd: 0, spent: 11500, branch: 'CO', narration: 'Cash Deposit [HKF-1]', portalRef: 'HKF-1' },
    { sheetRow: 11, ymd: '2026-12-15', recd: 6040, spent: 0, branch: 'RJ - Jaipur - Pratap Nagar', narration: 'x', portalRef: '' },
    { sheetRow: 12, ymd: '2026-12-15', recd: 6040, spent: 0, branch: 'RJ - Jaipur - Sodala', narration: 'y', portalRef: '' }
  ];
  const portal = [
    { hk_ref: 'HKF-1', direction: 'DEBIT', amount_rs: 11500, entry_date: '2026-12-14', for_branch: 'CO' },
    { hk_ref: 'P-2', source_form_id: 'PSET-2', direction: 'CREDIT', amount_rs: 6040, entry_date: '2026-12-16', for_branch: 'RJ - Jaipur - Sodala' },
    { hk_ref: 'P-3', direction: 'CREDIT', amount_rs: 21800, entry_date: '2026-12-16', for_branch: 'RJ - Jaipur - Sanganer' }
  ];
  const L = CC.linkPortalToSheetV12164(portal, sheet);
  check('B2 linking: portal id first, then amount ±2 days preferring the same branch; the rest is missing',
    L.links.find((x) => x.hkRef === 'HKF-1').how === 'PORTAL_ID' && L.links.find((x) => x.hkRef === 'P-2').sheetRow === 12
    && L.missing.length === 1 && L.missing[0].hk_ref === 'P-3' && L.sheetOnly.map((s) => s.sheetRow).join() === '11');
  const rr = CC.reconRowV12164('Anand', { lastRow: 2036, lastRowBalanceRs: 40795, h1BalanceRs: 40795 }, [{ direction: 'CREDIT', amount_rs: 22050 }, { direction: 'DEBIT', amount_rs: 21800 }], 41045);
  check('B3 cutover opening = Sheet last row + missing entries (Anand ₹40,795 + ₹22,050 − ₹21,800 = ₹41,045, diff ₹0)', rr.targetRs === 41045 && rr.diffRs === 0);
  const ord = CC.pushOrderV12164([{ push_id: 1, custodian_key: 'Anand', direction: 'DEBIT', entry_date: '2026-12-16' }, { push_id: 2, custodian_key: 'Anand', direction: 'CREDIT', entry_date: '2026-12-16' }, { push_id: 3, custodian_key: 'Anand', direction: 'CREDIT', entry_date: '2026-12-14' }]);
  check('B4 Sheet push order: credits (oldest first) before debits', ord.map((x) => x.push_id).join() === '3,2,1');
  const gp = CC.gasPayloadV12164({ hk_ref: 'HKF-261216-16981-264', custodian_key: 'Anand', direction: 'DEBIT', amount_rs: 21800, entry_date: '2026-12-16', narration: 'Cash Deposit IDFC Bank 16 dec 26' });
  check('B5 Sheet payload: bank deposit is a bank entry with the portal id', gp.entryType === 'BANK_CDM_DEPOSIT' && gp.entryId === 'HKF-261216-16981-264' && gp.amountRs === 21800 && gp.dateYmd === '2026-12-16');
  const snap = CC.loadSnapshotV12164();
  const exp = { Anand: 40795, Ankit: 34830.5, Zahid: 155890, Shankar: 30806, Rakesh: 47379, Krishna: 281, Sarwar: 238, Ajit: 0, Dev: 0, Ranjeet: 0, F134: 246 };
  const bad = Object.keys(exp).filter((k) => !snap.tabs[k] || snap.tabs[k].lastRowBalanceRs !== exp[k]);
  check('B6 verified Sheet snapshot: 11 tabs at their last-row balances, cutover 16-Dec-2026, checksum kept', bad.length === 0 && snap.cutoverDate === '2026-12-16' && /^[0-9a-f]{16,}$/.test(snap.exportSha256), bad.join(','));
  check('B7 six active custodians, five inactive', CC.ACTIVE_CUSTODIANS_V12164.join() === 'Anand,Ankit,Zahid,Shankar,Rakesh,Krishna' && CC.INACTIVE_CUSTODIANS_V12164.join() === 'Dev,Ajit,Ranjeet,Sarwar,F134');
  const savedTok = [process.env.SAMYAK_SHEETS_OAUTH_REFRESH_TOKEN, process.env.SAMYAK_SHEETS_OAUTH_CLIENT_ID, process.env.SAMYAK_SHEETS_OAUTH_CLIENT_SECRET];
  delete process.env.SAMYAK_SHEETS_OAUTH_REFRESH_TOKEN;
  check('B8 no read-only Sheet sign-in configured → no token (never falls back)', (await CC.sheetsReadTokenV12164()) === '');
  if (savedTok[0] != null) process.env.SAMYAK_SHEETS_OAUTH_REFRESH_TOKEN = savedTok[0];

  const RY = require(path.join(SERVER, 'samyak_v12164_royalty_engine'));
  const base = { month: '2026-11', grossCollectionsRs: 100000, partnerStatus: 'Active 15%' };
  const early = RY.computeRoyaltyV12164(Object.assign({}, base, { paidAtIso: '2026-12-03T18:29:59Z' })); // 3-Dec 23:59:59 IST
  const day4 = RY.computeRoyaltyV12164(Object.assign({}, base, { paidAtIso: '2026-12-03T18:30:00Z' })); // 4-Dec 00:00:00 IST
  check('B9 15% category: paid by the 3rd 23:59:59 IST → 11%; from the 4th → 15%', early.ratePct === 11 && early.royaltyRs === 11000 && day4.ratePct === 15 && day4.penaltyRs === 0);
  const arrear = RY.computeRoyaltyV12164(Object.assign({}, base, { paidAtIso: '2026-12-02T06:00:00Z', isArrear: true }));
  check('B10 the 11% rate never applies to arrears', arrear.ratePct === 15);
  const late2 = RY.computeRoyaltyV12164(Object.assign({}, base, { nowMs: istMs('2027-02-10', '12:00:00') }));
  check('B11 15% category unpaid: +10% per completed month after the 4th', late2.ratePct === 15 && late2.penaltyPct === 20 && late2.penaltyRs === 3000, JSON.stringify([late2.penaltyPct, late2.penaltyRs]));
  const lite = Object.assign({}, base, { partnerStatus: 'Active 7.5%' });
  const l0 = RY.computeRoyaltyV12164(Object.assign({}, lite, { paidAtIso: '2026-12-02T06:00:00Z' }));
  const l5 = RY.computeRoyaltyV12164(Object.assign({}, lite, { nowMs: istMs('2026-12-08', '10:00:00') }));
  const l20 = RY.computeRoyaltyV12164(Object.assign({}, lite, { nowMs: istMs('2026-12-23', '10:00:00') }));
  const l45 = RY.computeRoyaltyV12164(Object.assign({}, lite, { nowMs: istMs('2027-01-18', '10:00:00') }));
  check('B12 7.5% category: flat 7.5% (no 11%) on time; +10% a week for weeks 1–4, then +10% a month',
    l0.ratePct === 7.5 && l0.penaltyPct === 0 && l5.penaltyPct === 10 && l20.penaltyPct === 30 && l45.penaltyPct === 50, JSON.stringify([l0.ratePct, l5.penaltyPct, l20.penaltyPct, l45.penaltyPct]));
  const ded = RY.computeRoyaltyV12164(Object.assign({}, base, { paidAtIso: '2026-12-01T06:00:00Z', deductions: { certChargesPaidRs: 5000, bookChargesPaidRs: 3000, royalty: 9999, sim: 354, prevDues: 10000, gst: 1800 } }));
  check('B13 net base = gross − paid certificate / book charges only (royalty, SIM, old dues, GST never deducted)',
    ded.netBaseRs === 92000 && ded.ignoredDeductions.sort().join() === 'gst,prevDues,royalty,sim');
  check('B14 18% GST on royalty + penalty, ₹354 SIM separate', late2.gstRs === Math.round((15000 + 3000) * 0.18) && late2.totalPayableRs === 15000 + 3000 + late2.gstRs + 354);
  const dec = RY.dueWindowV12164('2026-12');
  check('B15 December royalty is due by 3-Jan-2027', dec.dueY === 2027 && dec.dueM === 1);
  check('B16 hiring only for Active 15%; CMD override can move the category',
    RY.hiringAllowedV12164('Active 15%') && !RY.hiringAllowedV12164('Active 7.5%') && !RY.hiringAllowedV12164('Hold') && !RY.hiringAllowedV12164('Active 15%', { slab_category: 'LITE_7_5' }));
  const ov = RY.computeRoyaltyV12164(Object.assign({}, base, { paidAtIso: '2026-12-01T06:00:00Z', override: { custom_early_rate_pct: 9 } }));
  check('B17 CMD custom rate is used when set', ov.ratePct === 9 && ov.customRate === true);
  check('B18 Partner fee cut or cancellation is always DANGEROUS (Girish → CMD)', RY.partnerFeeChangeRiskV12164({ isPartnerBranch: true, feeBeforeRs: 20000, feeAfterRs: 15000 }).risk === 'DANGEROUS'
    && RY.partnerFeeChangeRiskV12164({ isPartnerBranch: true, feeBeforeRs: 1, feeAfterRs: 1, newStatus: 'CANCELLED' }).route.join() === 'Girish,CMD');

  const RU = require(path.join(SERVER, 'samyak_v12164_rules_engine'));
  check('B19 discount flag only above 15%', RU.discountFlagV12164({ enrollment_id: 'X', gross_booked_fee: 10000, discount_amount: 1500 }) === null
    && RU.discountFlagV12164({ enrollment_id: 'X', gross_booked_fee: 10000, discount_amount: 1510 }).owner === 'SHANKAR+CMD');
  check('B20 every refund flags Shankar + CMD', RU.refundFlagV12164({ form_id: 'R1', amount_rs: 500, submitted_date: '2026-12-10' }).owner === 'SHANKAR+CMD');
  const dup = RU.duplicateFlagV12164([{ enrollment_id: 'B', mobile10: '9000000001', course_name: 'Tally', total_paid: 2000 }, { enrollment_id: 'A', mobile10: '9000000001', course_name: 'Tally', total_paid: 2000 }]);
  check('B21 same phone + course → Monika + CMD, RED when both paid; phone never shown in full', dup.owner === 'MONIKA+CMD' && dup.safety === 'RED' && dup.key === 'DUPLICATE_STUDENT:A+B' && !dup.why.includes('9000000001'));
  check('B22 backdated: flagged from 2 days back, never blocked', RU.backdatedFlagV12164({ form_id: 'F', submitted_date: '2026-12-15', created_ymd: '2026-12-16' }) === null
    && RU.backdatedFlagV12164({ form_id: 'F', submitted_date: '2026-12-13', created_ymd: '2026-12-16' }).category === 'BACKDATED_ENTRY');
  check('B23 cash limit default ₹25,000; RED above twice the limit', RU.cashLimitFlagV12164({ branch: 'X', cashInHandRs: 25000 }, '2026-12-16') === null
    && RU.cashLimitFlagV12164({ branch: 'X', cashInHandRs: 60000 }, '2026-12-16').safety === 'RED');
  const p100 = RU.studentPulseV12164({ feedbackAvg5: 5, overdueDays: 0, attendancePct: 100, openTickets: 0 });
  const pFee = RU.studentPulseV12164({ overdueDays: 45 });
  check('B24 Student Pulse: weights 35/30/20/15, badges, missing parts re-weighted (never guessed)', p100.score === 100 && p100.badge === 'Star'
    && p100.parts.map((x) => x.weight).join() === '35,30,20,15' && pFee.score === 10 && pFee.badge === 'At-Risk' && pFee.reweighted === true
    && RU.studentPulseV12164({}).score === null);
  const mon = '2026-12-14'; // Monday
  check('B25 lead deadline: overnight → 12:00 IST; daytime → 4 working hours; Sunday skipped',
    RU.leadSlaDeadlineMsV12164(istMs(mon, '07:00:00')) === istMs(mon, '12:00:00')
    && RU.leadSlaDeadlineMsV12164(istMs(mon, '10:00:00')) === istMs(mon, '14:00:00')
    && RU.leadSlaDeadlineMsV12164(istMs(mon, '17:00:00')) === istMs('2026-12-15', '11:00:00')
    && RU.leadSlaDeadlineMsV12164(istMs('2026-12-19', '18:00:00')) === istMs('2026-12-21', '12:00:00')
    && RU.leadSlaDeadlineMsV12164(istMs('2026-12-20', '11:00:00')) === istMs('2026-12-21', '12:00:00'));
  const aliases = new Map([['fb', 'Meta'], ['facebookads', 'Meta']]);
  check('B26 lead source aliases map to one name per pipeline', RU.canonicalLeadSourceV12164('Facebook Ads', aliases) === 'Meta' && RU.canonicalLeadSourceV12164('', aliases) === 'Unknown');

  const PG = require(path.join(SERVER, 'samyak_v12164_parity_gate'));
  const okM = { homeRevenueRs: 2821497, performanceRevenueRs: 2821497, pnlRevenueRs: 2821497, homeActiveStudents: 33439, studentsTabUnique: 33439, custodians: [{ key: 'Anand', cardRs: 41045, drawerRs: 41045 }], refundsRs: 65300, netRevenueRs: 2756197 };
  check('B27 same-instant check passes only when every screen agrees', PG.parityVerdictV12164(okM).pass === true);
  check('B28 HARD FAIL on ₹1 revenue drift, 1 student drift, or card ≠ drawer',
    !PG.parityVerdictV12164(Object.assign({}, okM, { pnlRevenueRs: 2821498 })).pass
    && !PG.parityVerdictV12164(Object.assign({}, okM, { studentsTabUnique: 47274 })).pass
    && !PG.parityVerdictV12164(Object.assign({}, okM, { custodians: [{ key: 'Anand', cardRs: 41045, drawerRs: 40795 }] })).pass
    && !PG.parityVerdictV12164(Object.assign({}, okM, { performanceRevenueRs: null })).pass);
  const seen = [];
  const sp = PG.snapshotPoolV12164({ query: async (sql) => { seen.push(sql); return { rows: [{ n: 1 }] }; } });
  const w = await sp.query('CREATE TABLE IF NOT EXISTS x (a int)');
  const w2 = await sp.query('/* c */ INSERT INTO x VALUES (1)');
  await sp.query('SELECT 1');
  check('B29 inside the read-only snapshot every write / DDL is skipped', w.skippedWriteV12164 && w2.skippedWriteV12164 && seen.length === 1 && seen[0] === 'SELECT 1');
  check('B30 Students tab number uses the Students page own rules (legacy imports split, unique, not cancelled)',
    /NOT \(COALESCE\(a\.student_name/.test(PG.studentsTabUniqueActiveSqlV12164()) && /COUNT\(DISTINCT UPPER\(TRIM\(a\.enrollment_id\)\)\)/.test(PG.studentsTabUniqueActiveSqlV12164()));

  const RE = require(path.join(SERVER, 'samyak_v12164_release_engine'));
  check('B31 only the two IDs the Dhule Sakri branch named are cancelled (TKT-2026-1094)',
    RE.DUPLICATE_FIXES_V12164.map((f) => `${f.duplicate}>${f.keep}`).join() === '2612-22169>2612-26420,2612-24916>2612-27783');
  const relSrc = read(path.join(SERVER, 'samyak_v12164_release_engine.js'));
  check('B31b hiring off for 7.5% and Arpita 50:50 JV centres; the Brand-Owned row is never touched',
    /royalty_slab_pct = 7\.5, hiring_enabled = FALSE/.test(relSrc) && /50:50\\\\s\*JV' AND hiring_enabled IS DISTINCT FROM FALSE/.test(relSrc) && !/UPDATE samyak_partner_master_ssot_v12135[^`]*Brand-Owned/.test(relSrc));
  const writes = [];
  const stub = { query: async (sql) => { if (/^\s*(UPDATE|INSERT)/.test(sql)) writes.push(sql); return { rows: /FROM admissions WHERE enrollment_id IN/.test(sql)
    ? [{ enrollment_id: '2612-22169', branch_code: 'B', s: 'a', c: 'k', m: '1', status: 'ACTIVE' }, { enrollment_id: '2612-26420', branch_code: 'B', s: 'DIFFERENT', c: 'k', m: '1', status: 'ACTIVE' }] : [] }; } };
  const fx = await RE.fixDuplicateAdmissionV12164(stub, RE.DUPLICATE_FIXES_V12164[0], 'cmd');
  check('B32 a duplicate is never cancelled when student / course / branch / phone differ (no write)', fx.ok === false && writes.length === 0);
  const canon = read(path.join(SERVER, 'samyak_v12163_canonical_metrics.js'));
  check('B33 Home "active students" uses the same rule as the Students tab', /active_unique[\s\S]{0,40}|ILIKE '%\.pdf%'/.test(canon) && /enrollment_id ~ '\^Z'/.test(canon));

  // ------------------------------------------------------------------ C. migration ----
  console.log('C. Migration text');
  const mig = read(MIG);
  const migCode = mig.replace(/--.*$/gm, '');
  check('C1 no COMMIT / ROLLBACK / BEGIN inside (runs in the release transaction)', !/\b(COMMIT|ROLLBACK|BEGIN)\s*;/i.test(migCode));
  check('C2 push log: one row per entry, no automatic retry state', /hk_ref TEXT NOT NULL UNIQUE/.test(mig) && /'PLANNED', 'CLAIMED', 'PUSHED', 'FAILED_CHECK_SHEET'/.test(mig));
  check('C3 branch cash limit ₹25,000 default with a range CHECK', /cash_limit_inr INTEGER NOT NULL DEFAULT 25000/.test(mig) && /BETWEEN 1000 AND 10000000/.test(mig));
  check('C4 cutover moment column (entries typed later count even if dated earlier)', /ADD COLUMN IF NOT EXISTS cutover_at TIMESTAMPTZ/.test(mig));
  check('C5 royalty overrides: two categories only + audit table', /'STANDARD_15', 'LITE_7_5'/.test(mig) && /samyak_v12164_royalty_override_audit/.test(mig));
  check('C6 no probe / smoke rows (they would survive COMMIT)', !/probe|smoke|dry check|sanity/i.test(migCode.replace(/samyak_v12164_\w+/g, '')));
  check('C7 lead SLA log is one row per lead per step', /UNIQUE ?\(lead_id, step\)/.test(mig));

  // ------------------------------------------------------------------ D. routes ----
  console.log('D. Routes (in-memory, no database)');
  let express = null;
  try { express = require(path.join(PORTAL, 'node_modules', 'express')); } catch (_e) { express = null; }
  if (!express) { check('D0 express available', false); } else {
    const app = express();
    app.use(express.json());
    app.use((req, _res, next) => { const e = req.headers['x-test-email']; if (e) req.samyakVerifiedEmail = String(e); next(); });
    const stubV700 = { classifyViewerAccessV700: (eff) => ({ isPartner: /partner/.test(eff), isArpita: /arpita/.test(eff), isAccounts: /accounts/.test(eff), isSubAdmin: /meghna|monika/.test(eff), role: 'staff', displayName: eff.split(AT)[0] }) };
    RE.mountV12164Routes(app, { getPool: () => null, samyakV700: stubV700 });
    const srv = http.createServer(app);
    await new Promise((r) => srv.listen(0, '127.0.0.1', r));
    const port = srv.address().port;
    const call = (method, p, email, body) => new Promise((resolve) => {
      const data = body ? JSON.stringify(body) : null;
      const req = http.request({ host: '127.0.0.1', port, path: p, method, headers: Object.assign({ 'Content-Type': 'application/json' }, email ? { 'x-test-email': email } : {}, data ? { 'Content-Length': Buffer.byteLength(data) } : {}) }, (res) => {
        let b = ''; res.on('data', (c) => { b += c; }); res.on('end', () => { let j = {}; try { j = JSON.parse(b); } catch (_e) { j = {}; } resolve({ status: res.statusCode, j }); });
      });
      req.on('error', () => resolve({ status: 0, j: {} }));
      if (data) req.write(data);
      req.end();
    });
    const routes = [['GET', '/api/v12164/parity'], ['GET', '/api/v12164/custodians/status'], ['POST', '/api/v12164/admin/release/run'], ['POST', '/api/v12164/admin/hisab/push-missing'],
      ['GET', '/api/v12164/masters/review'], ['GET', '/api/v12164/flags'], ['GET', '/api/v12164/student-pulse/2612-26420'], ['GET', '/api/v12164/leads/sla-preview'],
      ['GET', '/api/v12164/royalty/MH_DHULE_SAKRI'], ['PUT', '/api/v12164/royalty/overrides/MH_DHULE_SAKRI'], ['GET', '/api/v12164/anything-else']];
    const so = [];
    for (const [m, p] of routes) { const r = await call(m, p, null, m === 'GET' ? null : {}); if (r.status !== 401) so.push(`${m} ${p} → ${r.status}`); }
    check('D1 every /api/v12164 path answers 401 when signed out (incl. unknown paths)', so.length === 0, so.join(' | '));
    const pr = [];
    for (const [m, p] of routes.slice(0, 10)) { for (const who of ['partner', 'arpita']) { const r = await call(m, p, who + AT + 'x.in', m === 'GET' ? null : {}); if (r.status !== 403) pr.push(`${who} ${m} ${p} → ${r.status}`); } }
    check('D2 Partners and Arpita JV get 403 on every v12.1.64 route', pr.length === 0, pr.join(' | '));
    const sub = 'monika' + AT + 'x.in';
    const rr1 = await call('POST', '/api/v12164/admin/release/run', sub, { mode: 'APPLY', confirm: 'COMMIT' });
    const rr2 = await call('POST', '/api/v12164/admin/release/run', CMD, { mode: 'APPLY' });
    check('D3 release run is CMD only; APPLY needs the typed COMMIT', rr1.status === 403 && (rr2.status === 400 || rr2.status === 503), `${rr1.status}/${rr2.status}`);
    const pm1 = await call('POST', '/api/v12164/admin/hisab/push-missing', sub, { confirm: 'PUSH' });
    check('D4 adding entries to the Hisab Kitab Sheet is CMD only', pm1.status === 403);
    const ov1 = await call('PUT', '/api/v12164/royalty/overrides/MH_DHULE_SAKRI', sub, { customFullRatePct: 5 });
    const ov2 = await call('PUT', '/api/v12164/royalty/overrides/MH_DHULE_SAKRI', 'accounts' + AT + 'x.in', { customFullRatePct: 5 });
    check('D5 royalty overrides are CMD only (Sub-Admin and Accounts 403)', ov1.status === 403 && ov2.status === 403);
    const mr = await call('GET', '/api/v12164/masters/review', 'accounts' + AT + 'x.in');
    check('D6 masters review is for CMD and Admins (Accounts 403)', mr.status === 403);
    const pa = await call('GET', '/api/v12164/parity', sub);
    check('D7 Sub-Admin (Monika = Meghna) may run the same-moment check (503 without a database)', pa.status === 503);
    srv.close();
  }

  console.log(`\nGate 183: ${pass} passed, ${fail} failed`);
  if (fail) { console.log('FAILED: ' + failures.join(' | ')); process.exitCode = 1; }
  setTimeout(() => process.exit(process.exitCode || 0), 50).unref();
})().catch((e) => { console.log('Gate 183 crashed', e && e.stack); process.exit(1); });
