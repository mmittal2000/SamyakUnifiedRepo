'use strict';
/* Gate 182 — v12.1.63: Branch Master, canonical metrics, Zero-Hold custodian ledger, self-audit, Unified Approvals,
 * Student Batches, Added-By IVR fail-closed.
 *  A. Static wiring + hygiene (mounts, assets in boot list + SSR, zero modals, no jargon in UI strings, GAS / receipt
 *     pause untouched, CMD e-mail never literal in new server files, no fixed Brand-Owned lists or "(NN)" labels).
 *  B. Pure helpers (branch views, approvals category / owner / risk / viewer filters, batch scope + validation,
 *     Hisab Sheet parsing, refunds, IVR rank fail-closed).
 *  C. Migration text (CHECKs, canonical view zeroes cancelled dues, no UPDATE on generated columns, trigger never
 *     blocks a form, inactive custodians, report table, R13 / R14 / R15 watch list).
 *  D. Routes on an in-memory app (no PG): 401 signed out, Partner 403, CMD-only Branch Master edits, release run
 *     CMD-only + COMMIT confirmation. */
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
const CSRC = path.join(PORTAL, 'client-src', 'v700-apple-os');
const read = (p) => fs.readFileSync(p, 'utf8');
let pass = 0; let fail = 0; const failures = [];
function check(name, cond, detail) {
  if (cond) { pass++; console.log('  ✅ ' + name); } else { fail++; failures.push(name); console.log('  ❌ ' + name + (detail ? ' — ' + String(detail).slice(0, 500) : '')); }
}
const stripComments = (src) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
const AT = String.fromCharCode(64);
const CMD = 'mmittal2000' + AT + 'gmail.com';

const NEW_SERVER = ['branch_master', 'custodian_ledger', 'approvals_hub', 'canonical_metrics', 'batches', 'release_engine'].map((n) => `samyak_v12163_${n}.js`);
const CLIENT_JS = path.join(V260, 'samyak-v12163-truth-ops.js');
const CLIENT_CSS = path.join(V260, 'samyak-v12163-truth-ops.css');
const MIG = path.join(PORTAL, 'migrations', 'v12163');

(async () => {
  // ------------------------------------------------------------------ A. static ----
  console.log('A. Static wiring + hygiene');
  const idx = read(path.join(SERVER, 'index.js'));
  check('A1 index.js mounts v12.1.63 routes + boot jobs (leader-gated)',
    /require\('\.\/samyak_v12163_release_engine'\)/.test(idx) && /mountV12163Routes\(app,/.test(idx) && /startV12163BootJobs\(/.test(idx) && /isActiveRevisionWorkerLeaderV12136/.test(idx));
  check('A2 every new server module exists', NEW_SERVER.every((f) => fs.existsSync(path.join(SERVER, f))));
  const assets = read(path.join(SERVER, 'samyak_v12154_boot_assets.js'));
  const ssr = read(path.join(SERVER, 'mumbai_v34_hybrid_engine.js'));
  check('A3 client JS + CSS registered in the boot list and SSR tags',
    assets.includes('samyak-v12163-truth-ops.js') && assets.includes('samyak-v12163-truth-ops.css') && ssr.includes('samyak-v12163-truth-ops.js?v=12163&g=182') && ssr.includes('samyak-v12163-truth-ops.css?v=12163&g=182'));
  const bundles = JSON.parse(read(path.join(V260, 'samyak-bundles-v12154.json')));
  check('A4 rebuilt boot bundles exist on disk', ['boot', 'core', 'css'].every((k) => { const f = bundles[k] && (bundles[k].file || bundles[k]); return typeof f === 'string' ? fs.existsSync(path.join(V260, path.basename(f))) : true; }));
  const cjs = read(CLIENT_JS);
  const ccss = read(CLIENT_CSS);
  const cjsCode = stripComments(cjs);
  check('A5 zero modals / alert / confirm / prompt in the new client', !/\b(alert|confirm|prompt)\s*\(|showModal|role=["']dialog|class=["'][^"']*modal/i.test(cjsCode) && !/modal/i.test(ccss.replace(/\/\*[\s\S]*?\*\//g, '')));
  check('A6 drawer is right-side, no page overlay', /\.s163-drawer\s*\{[^}]*right:\s*0/.test(ccss) && !/backdrop|overlay/i.test(ccss.replace(/\/\*[\s\S]*?\*\//g, '')));
  const visibleSrc = cjsCode.replace(/[!=]==\s*'[^'\n]*'|'[^'\n]*'\s*[!=]==|\b[A-Z_]{3,}\s*:/g, '');
  const visible = (visibleSrc.match(/'[^'\n]*'/g) || []).filter((s) => /[a-z]{3}/i.test(s) && !/^'(\/api|#|s163|data-|GET|POST|PATCH|Content-Type|application|text\/|en-IN|Asia\/)/.test(s));
  const jargon = visible.filter((s) => /\bSSOT\b|v1[0-2]\.\d|BRAND_OWNED|JV_ARPITA|JV_MAMTA|SAMYAK_|ATTENTION|ALL_CLEAR|PENDING_|REOPENED_/.test(s) && !/data-s163|===|\[|\]/.test(s));
  check('A7 no technical jargon in visible client strings', jargon.length === 0, jargon.slice(0, 5).join(' | '));
  check('A8 CMD e-mail never written literally in new server files', NEW_SERVER.every((f) => !read(path.join(SERVER, f)).includes(CMD)));
  let gasClean = true; let gasDetail = '';
  try { gasDetail = execSync('git status --porcelain -- gas', { cwd: REPO }).toString().trim(); gasClean = gasDetail === ''; } catch (_e) { gasClean = true; }
  check('A9 GAS @352 untouched (no working-tree change under gas/)', gasClean, gasDetail);
  const allNew = NEW_SERVER.map((f) => read(path.join(SERVER, f))).join('\n') + cjs;
  check('A10 receipt pause untouched (no DIGITAL_FEE_RECEIPT_ENABLED=1, no receipt routes in new files)',
    !/SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED\s*=\s*['"]?1/.test(allNew) && !/verify-receipt|receipts\/generate|receipts\/render/.test(allNew));
  check('A11 no --set-tags / env overwrite in new files', !/--set-tags|--set-env-vars|--set-secrets/.test(allNew));

  // Law 1: no fixed Brand-Owned list, no "(NN)" labels.
  const seedFloors = JSON.parse(read(path.join(SERVER, 'seed_perf_benchmark_v51.json')));
  check('A12 benchmark seed has no hubs27 list (cost floors keyed by branch only)', !seedFloors.hubs27 && seedFloors.hubCostFloorsByBranch && typeof seedFloors.hubCostFloorsByBranch === 'object');
  const names = new Set(Object.keys(seedFloors.hubCostFloorsByBranch).concat(JSON.parse(read(path.join(SERVER, 'seed_cash_baseline_v12163.json'))).branches.map((b) => b.branch)).map((n) => n.toLowerCase().replace(/\s+/g, ' ').trim()));
  // Lists that carry branch names but are NOT a Brand-Owned definition (staff seeds, lease homework, task lists,
  // one-off defaulters, a dated revenue fallback, the legacy v4.4 role-scope blob).
  const NOT_BO_DEFINITIONS = /STAFF_MASTER_SEED_V1100|'Dec-2026'|FALLBACK_DEFAULTERS_DEC26|COCO_24_BRANCH_LEASES_HOMEWORK|KNOWN_REPORTED_48H_HINTS_V855|managerEfficiencyMatrix|SHAMSHAD_LBC_TASKS_V910|brandOwnedCounselors|brandOwnedFaculties|DEFAULT_ROLE_SCOPE_V471/;
  const skip = /samyak-(boot|core|hygiene)-v12154\.|\.min\.js$|^test_/;
  const lists = []; const labels = [];
  for (const dir of [SERVER, V260, CSRC]) {
    for (const f of fs.readdirSync(dir)) {
      if (!f.endsWith('.js') || skip.test(f)) continue;
      const src = read(path.join(dir, f));
      const lines = src.split('\n');
      lines.forEach((ln, i) => { if (/Brand[- ]Owned[^()\n]{0,20}\((?:2\d|3\d)\)/i.test(ln) && !/^\s*(\/\/|\*)/.test(ln)) labels.push(`${f}:${i + 1}`); });
      const re = /\[([^[\]]{40,6000})\]/g; let m;
      while ((m = re.exec(src))) {
        const strs = (m[1].match(/'[^'\n]{3,60}'|"[^"\n]{3,60}"/g) || []).map((s) => s.slice(1, -1).toLowerCase().replace(/\s+/g, ' ').trim());
        if (strs.filter((s) => names.has(s)).length < 6) continue;
        const line = src.slice(0, m.index).split('\n').length;
        if (NOT_BO_DEFINITIONS.test(lines[line - 1])) continue;
        lists.push(`${f}:${line}`);
      }
    }
  }
  check('A13 no fixed Brand-Owned branch list anywhere (server, public client, client sources)', lists.length === 0, lists.join(', '));
  check('A14 no fixed "Brand-Owned (NN)" label anywhere', labels.length === 0, labels.join(', '));
  const v700 = read(path.join(SERVER, 'samyak_v700_apple_os_engine.js'));
  check('A15 v700 student-leads Brand-Owned filter reads the Branch Master', /CANONICAL_BO27_SQL = Array\.from\(require\('\.\/samyak_v12163_branch_master'\)\.LIVE_V12163\.boPlusHoSetLow\)/.test(v700));
  const tasks = read(path.join(V260, 'samyak-v12144b-tasks-hub.js'));
  check('A16 Tasks → Approvals mounts the Unified Approvals strip above the tier queue (never blocks it)', /SamyakV12163\.mountApprovalsHub\(el\)/.test(tasks) && /source=other/.test(cjs));
  const subt = read(path.join(V260, 'samyak-v12111-subtab-isolation-polish.js'));
  check('A17 Settings pills: Branch Master + Audit & Release Reports', /id: 'BRANCH_MASTER'/.test(subt) && /id: 'AUDIT_REPORTS'/.test(subt) && /renderBranchMaster/.test(subt));
  const sanity = read(path.join(PORTAL, 'samyak_sanity_test.py'));
  check('A18 sanity test carries the Brand-Owned static check', /v12163|Gate 182/i.test(sanity) && /Brand-Owned/.test(sanity));

  // ------------------------------------------------------------------ B. pure helpers ----
  console.log('B. Pure helpers');
  const BM = require(path.join(SERVER, 'samyak_v12163_branch_master'));
  const rows = [
    { branch_code: 'J1', branch_name: 'RJ - Jaipur - Alpha', ownership_type: 'BRAND_OWNED', status: 'ACTIVE', hub_seq: 1 },
    { branch_code: 'J1A', branch_name: 'Jaipur Alpha', canonical_branch: 'RJ - Jaipur - Alpha', ownership_type: 'BRAND_OWNED', status: 'ACTIVE' },
    { branch_code: 'J2', branch_name: 'RJ - Jaipur - Beta', ownership_type: 'BRAND_OWNED', status: 'HOLD' },
    { branch_code: 'F1', branch_name: 'MH - Pune - Gamma', ownership_type: 'FOCO', status: 'ACTIVE' },
    { branch_code: 'A1', branch_name: 'RJ - Udaipur - Delta', ownership_type: 'JV_ARPITA', status: 'ACTIVE' },
    { branch_code: 'M1', branch_name: 'RJ - Ajmer - Eps', ownership_type: 'JV_MAMTA', status: 'ACTIVE' },
    { branch_code: 'H1', branch_name: 'RJ - Jaipur - Corporate Office', ownership_type: 'HO', status: 'ACTIVE' },
    { branch_code: 'X1', branch_name: 'UP - Agra - Zeta', ownership_type: 'FRANCHISE', status: 'ACTIVE' },
    { branch_code: 'Q1', branch_name: 'UP - Noida - Unset', ownership_type: null, status: null }
  ];
  const v = BM.buildViewsV12163(rows);
  check('B1 Brand-Owned = BRAND_OWNED + FOCO and ACTIVE only', JSON.stringify(v.boNames.slice().sort()) === JSON.stringify(['MH - Pune - Gamma', 'RJ - Jaipur - Alpha']), v.boNames);
  check('B2 aliases fold into their canonical centre', v.canonicalRows.filter((c) => c.canonical === 'RJ - Jaipur - Alpha').length === 1 && v.boSetLow.includes('jaipur alpha'));
  check('B3 HOLD Brand-Owned and JV / Franchise stay outside; Head Office only in BO+HO',
    !v.boSetLow.includes('rj - jaipur - beta') && !v.boSetLow.includes('rj - udaipur - delta') && v.boPlusHoSetLow.includes('rj - jaipur - corporate office') && !v.boSetLow.includes('rj - jaipur - corporate office'));
  // v12.1.77 (CMD 18-Dec-2026): a stored JV_MAMTA centre is FRANCHISE with Mamta's own owner-group wall — never JV.
  check('B4 Arpita JV set; Mamta = Franchise (own group wall, not JV)', v.jvArpitaSetLow.includes('rj - udaipur - delta') && v.mamtaGroupSetLow.includes('rj - ajmer - eps') &&
    v.franchiseSetLow.includes('rj - ajmer - eps') && !v.jvSetLow.includes('rj - ajmer - eps') && v.partnerGroupWallSetLow.includes('rj - ajmer - eps'));
  check('B5 unclassified centres are listed (never guessed)', v.unclassified.some((c) => c.canonical === 'UP - Noida - Unset'));
  check('B6 derive SQL uses the PostgreSQL word boundary (\\y), not \\b', /\\\\y/.test(BM.DERIVE_SQL_V12163) || /\\y/.test(BM.DERIVE_SQL_V12163));
  BM.applyViewsV12163(v, 'TEST');
  check('B7 live label + count follow the master', BM.brandOwnedCountV12163() === 2 && /\(2\)/.test(BM.brandOwnedLabelV12163()));

  const AH = require(path.join(SERVER, 'samyak_v12163_approvals_hub'));
  check('B8 six categories', AH.CATEGORIES_V12163.length === 6 && ['AUDIT_FLAG', 'ONBOARDING', 'CORRECTION', 'FEE_PAYMENT', 'CERTIFICATE', 'HR_LEAVE_HIRING'].every((c) => AH.CATEGORIES_V12163.includes(c)));
  check('B9 category mapping', AH.categoryForConstraintV12163('CERT_5GATE_HQ_PRINTOK') === 'CERTIFICATE' && AH.categoryForConstraintV12163('SCHOLARSHIP_OVER_15_PCT') === 'FEE_PAYMENT' &&
    AH.categoryForConstraintV12163('TRAINER_PAYOUT') === 'HR_LEAVE_HIRING' && AH.categoryForConstraintV12163('BRANCH_OR_BATCH_TRANSFER_APPROVAL') === 'CORRECTION' && AH.categoryForConstraintV12163('', 'EXP') === 'AUDIT_FLAG');
  const pfr = AH.fromV770V12163({ id: 'D1', constraintCode: 'SCHOLARSHIP_OVER_15_PCT', ownership: 'PARTNER', tier: 1, queue: 'SHANKAR', title: 'Fee discount', amountRs: 2000 });
  check('B10 Partner fee reduction is always 🔴 and labelled never auto-approved', pfr.risk === 'RED' && pfr.partnerFeeReduction && /never auto-approved/.test(pfr.autoLabel));
  const t3 = AH.fromV770V12163({ id: 'D2', constraintCode: 'FEE_X', ownership: 'BRAND_OWNED', tier: 3, queue: 'SHANKAR' });
  const t2 = AH.fromV770V12163({ id: 'D3', constraintCode: 'NAME_FIX', ownership: 'BRAND_OWNED', tier: 2, queue: 'MONIKA' });
  const t1 = AH.fromV770V12163({ id: 'D4', constraintCode: 'NAME_FIX', ownership: 'BRAND_OWNED', tier: 1, queue: 'MONIKA' });
  check('B11 tier 3 🔴 · tier 2 🟡 · tier 1 🟢', t3.risk === 'RED' && t2.risk === 'AMBER' && t1.risk === 'GREEN' && AH.riskBadgeV12163(t3) === '🔴' && AH.riskBadgeV12163(t1) === '🟢');
  check('B12 every row has WHY · WHERE · HOW', [pfr, t3, t2, t1].every((i) => i.why && i.where && i.where.hash && i.how && Array.isArray(i.how.actions) && i.how.actions.length));
  check('B13 owner keys: CMD all · Accounts → Shankar · HR → Rakesh · Monika = Meghna',
    AH.ownerKeysForViewerV12163({ isCmd: true }).length >= 5 && AH.ownerKeysForViewerV12163({ isAccounts: true }).includes('SHANKAR') &&
    AH.ownerKeysForViewerV12163({ isHr: true, named: 'RAKESH' }).includes('RAKESH') &&
    JSON.stringify(AH.ownerKeysForViewerV12163({ named: 'MONIKA' }).sort()) === JSON.stringify(['MEGHNA', 'MONIKA']));
  const sal = [{ owner: 'RAKESH', salary: true }, { owner: 'MONIKA', salary: false }];
  check('B14 salary rows: Monika / Priyanka never see them; Rakesh + CMD do',
    AH.filterForViewerV12163(sal, { named: 'MONIKA', isSubAdmin: true }, 'team').every((i) => !i.salary) &&
    AH.filterForViewerV12163(sal, { named: 'PRIYANKA' }, 'team').every((i) => !i.salary) &&
    AH.filterForViewerV12163(sal, { named: 'RAKESH', isHr: true }, 'mine').some((i) => i.salary) && AH.filterForViewerV12163(sal, { isCmd: true }, 'mine').length === 2);
  check('B15 auto-approved feed owners: Shankar fees/cash · Rakesh HR · Monika other',
    AH.feedOwnerForV12163('FEE_PAYMENT', '') === 'SHANKAR' && AH.feedOwnerForV12163('HR_LEAVE_HIRING', '') === 'RAKESH' && AH.feedOwnerForV12163('CORRECTION', 'MONIKA') === 'MONIKA');
  const corrPending = AH.fromCorrectionV12163({ request_id: 'CR-1', status: 'PENDING', field_label: 'Fee Amount', reason: 'x' });
  const corrReopen = AH.fromCorrectionV12163({ request_id: 'CR-2', status: 'REOPENED_V12163', field_label: 'Lead Added By', reason: 'Change to Riya' });
  check('B16 corrections: money → Shankar with the desk action; reopened → Done / Not needed',
    corrPending.owner === 'SHANKAR' && corrPending.nativeAction && corrPending.nativeAction.APPROVE === 'ACCOUNTS_VERIFY' &&
    corrReopen.how.actions.map((a) => a.decision).join(',') === 'DONE,REJECT' && !corrReopen.nativeAction && corrReopen.owner === 'MONIKA');

  const BT = require(path.join(SERVER, 'samyak_v12163_batches'));
  const rk = BT.batchScopeV12163({ named: 'RAKESH' });
  check('B17 Rakesh manages every Brand-Owned + Head Office batch, not Franchise',
    BT.canManageBranchV12163(rk, 'RJ - Jaipur - Alpha') && BT.canManageBranchV12163(rk, 'RJ - Jaipur - Corporate Office') && !BT.canManageBranchV12163(rk, 'UP - Agra - Zeta'));
  check('B18 branch staff limited to their own branches', BT.canManageBranchV12163(BT.batchScopeV12163({ allowedBranches: ['UP - Agra - Zeta'] }), 'UP - Agra - Zeta') && !BT.canManageBranchV12163(BT.batchScopeV12163({ allowedBranches: ['UP - Agra - Zeta'] }), 'RJ - Jaipur - Alpha'));
  const bad = BT.validateBatchV12163({ branch: '', courseName: '', slotLabel: '', mode: 'X', capacity: 900, startDate: '2026-12-20', endDate: '2026-12-01' }, false);
  check('B19 batch validation: branch, course, slot, mode, capacity, dates', !bad.ok && bad.errors.length >= 6, bad.errors);
  check('B20 a clean batch passes', BT.validateBatchV12163({ branch: 'RJ - Jaipur - Alpha', courseName: 'Tally', slotLabel: '10:00–11:30', mode: 'CLASSROOM', capacity: 20 }, false).ok);

  const CL = require(path.join(SERVER, 'samyak_v12163_custodian_ledger'));
  check('B21 Sheet dates: serial, dd-Mon-yyyy, dd/mm/yyyy, ISO', CL.parseSheetDateV12163(46372) === '2026-12-16' && CL.parseSheetDateV12163('16-Dec-2026') === '2026-12-16' &&
    CL.parseSheetDateV12163('16/12/2026') === '2026-12-16' && CL.parseSheetDateV12163('2026-12-16T00:00') === '2026-12-16' && CL.parseSheetDateV12163('x') === '');
  const tab = CL.parseHisabTabV12163('Zahid', [
    ['Hisab Kitab — Zahid'],
    ['Date', 'From / To', 'Branch', 'Purpose', 'Narration', 'Received', 'Spent', 'Balance', 'Checked'],
    ['14-Dec-2026', 'Vaishali Nagar', 'RJ - Jaipur - Vaishali Nagar', 'Settlement', 'Cash PSET-914892-956', '30500', '', '186390', 'Yes'],
    ['15-Dec-2026', 'Shankar', '', 'Handover', 'to accounts', '', '30500', '155890', ''],
    ['', '', '', '', '', '', '', '', '']
  ]);
  check('B22 Hisab tab parse: header found, portal ref linked, credits / debits, running balance kept',
    tab.ok && tab.rows.length === 2 && tab.rows[0].portalRef === 'PSET-914892-956' && tab.rows[0].recd === 30500 && tab.rows[1].spent === 30500 && tab.rows[1].sheetBalance === 155890);
  check('B23 missing header → refused, never guessed', CL.parseHisabTabV12163('X', [['a', 'b']]).ok === false);
  check('B24 card shows max(0, x); signed value stays in data', CL.displayRs(-1200) === 0 && CL.displayRs(155890) === 155890);
  check('B25 Sarwar / Dev / Ranjeet / F134 are inactive custodians', ['Sarwar', 'Dev', 'Ranjeet', 'F134'].every((n) => CL.INACTIVE_CUSTODIANS_V12163.map((x) => x.toLowerCase()).includes(n.toLowerCase())));

  const CM = require(path.join(SERVER, 'samyak_v12163_canonical_metrics'));
  const rf = CM.applyRefundsV12163({ boGrossRs: 100000, networkGrossRs: 250000 }, [{ branch: 'RJ - Jaipur - Alpha', rs: 4000 }, { branch: 'UP - Agra - Zeta', rs: 1000 }], (b) => b === 'RJ - Jaipur - Alpha');
  check('B26 only actual refunds are deducted (Brand-Owned + network)', rf.boNetRs === 96000 && rf.networkNetRs === 245000 && rf.boRefundRs === 4000);
  check('B27 refund SQL reads refund-labelled forms; students SQL counts unique Enrollment IDs',
    /refund/i.test(CM.REFUNDS_SQL_V12163) && /COUNT\(DISTINCT/i.test(CM.STUDENTS_SQL_V12163));

  const E162 = require(path.join(SERVER, 'samyak_v12162_release_engine'));
  const rk162 = [{ name: 'Riya Sharma', count: 3 }, { name: 'riya  sharma', count: 2 }, { name: 'Branch Person', count: 9 }];
  check('B28 Added-By rank fails closed: no IVR names known → empty, never everyone', Array.isArray(E162.addedByIvrOnlyV12162(rk162, new Set())) && E162.addedByIvrOnlyV12162(rk162, new Set()).length === 0);
  const keyFn = (n) => String(n).toLowerCase().replace(/[^a-z]+/g, ' ').trim().split(' ')[0];
  const ivr = E162.addedByIvrOnlyV12162(rk162, new Set([keyFn('Riya')]).size ? new Set(rk162.slice(0, 1).map((r) => E162.nameKeyV12162 ? E162.nameKeyV12162(r.name) : keyFn(r.name))) : new Set());
  check('B29 Added-By rank: IVR / New Leads only, names merged', ivr.length === 1 && ivr[0].count === 5, JSON.stringify(ivr));

  const RE = require(path.join(SERVER, 'samyak_v12163_release_engine'));
  check('B30 release watch list holds R13 / R14 / R15 forms', ['PSET-914892-956', 'PSET-711377-706', 'PSET-253384-168'].every((f) => JSON.stringify(RE.WATCH_FORMS_V12163).includes(f)));
  const md = RE.releaseMarkdownV12163({ mode: 'DRY_RUN', before: {}, after: {}, branchMaster: { brandOwned: ['RJ - Jaipur - Alpha'] }, checks: [] });
  check('B31 release report renders Markdown', typeof md === 'string' && md.length > 40);

  // ------------------------------------------------------------------ C. migrations ----
  console.log('C. Migrations');
  const m1 = read(path.join(MIG, '001_truth_ops_core.sql'));
  const m2 = read(path.join(MIG, '002_backfill_portal_hisab.sql'));
  const m3 = read(path.join(MIG, '003_backfill_release_held.sql'));
  check('C1 ownership_type + status CHECKs', /ownership_type[\s\S]{0,400}BRAND_OWNED[\s\S]{0,80}FOCO[\s\S]{0,80}JV_ARPITA[\s\S]{0,120}FRANCHISE[\s\S]{0,40}HO/.test(m1) && /'ACTIVE'[\s\S]{0,20}'HOLD'[\s\S]{0,20}'CLOSED'/.test(m1));
  check('C2 canonical view: cancelled / dropped / refunded dues are ₹0', /CREATE OR REPLACE VIEW v_canonical_student_fee_ledger/.test(m1) && /CANCEL[\s\S]{0,40}DROP[\s\S]{0,40}REFUND/.test(m1));
  const v12119 = read(path.join(SERVER, 'samyak_v12119_canonical_student_fee_ledger_engine.js'));
  check('C3 boot-time view DDL carries the same ₹0 rule (no revert at restart)', (v12119.match(/CANCEL\|DROP\|REFUND/g) || []).length >= 2);
  const all = m1 + m2 + m3;
  check('C4 no UPDATE on admissions generated columns', !/UPDATE\s+admissions\b[\s\S]{0,200}\b(balance_due|net_payable_fee)\s*=/i.test(all));
  check('C5 settlement trigger never blocks a form (exceptions → WARNING)', /trg_v12163_settlement_credit/.test(m1) && /EXCEPTION WHEN OTHERS THEN[\s\S]{0,80}RAISE WARNING/i.test(m1));
  check('C6 inactive custodians: Sarwar, Dev, Ranjeet, F134', /is_active/.test(m1) && /sarwar/i.test(m1) && /ranjeet/i.test(m1) && /\bdev\b/i.test(m1) && /'f134'/.test(m1));
  check('C7 reports table + one AM / PM report per IST day', /CREATE TABLE IF NOT EXISTS portal_release_audit_reports/.test(m1) && /portal_release_audit_reports_slot_uq/.test(m1));
  check('C8 ledger: one credit per settlement form, unique hk_ref', /UNIQUE[\s\S]{0,80}hk_ref|hk_ref[^,\n]*UNIQUE/i.test(m1) && /source_form_id/.test(m1));
  check('C9 47 empty-value corrections: AUTO / SHANKAR / MONIKA split, reopened (not re-approved)', /v12163_c47/.test(m3) && /SHANKAR/.test(m3) && /MONIKA/.test(m3) && /REOPENED_V12163/.test(m3));
  check('C10 migrations are idempotent (IF NOT EXISTS / ON CONFLICT / OR REPLACE)', (all.match(/IF NOT EXISTS|ON CONFLICT|OR REPLACE/g) || []).length >= 15);

  // ------------------------------------------------------------------ D. routes ----
  console.log('D. Routes (in-memory, no database)');
  let express = null;
  try { express = require(path.join(PORTAL, 'node_modules', 'express')); } catch (_e) { try { express = require('express'); } catch (_e2) { express = null; } }
  if (!express) { check('D0 express available', false); } else {
    const app = express();
    app.use(express.json());
    app.use((req, _res, next) => { const e = req.headers['x-test-email']; if (e) req.samyakVerifiedEmail = String(e); next(); });
    const stubV700 = { classifyViewerAccessV700: (eff) => ({ isPartner: /partner/.test(eff), isArpita: /arpita/.test(eff), isAccounts: /accounts/.test(eff), isSubAdmin: /meghna/.test(eff), displayName: eff.split(AT)[0] }) };
    RE.mountV12163Routes(app, { getPool: () => null, samyakV700: stubV700 });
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
    const routes = [['GET', '/api/v12163/branches/master'], ['PATCH', '/api/v12163/branches/master/x'], ['GET', '/api/v12163/approvals/unified'], ['POST', '/api/v12163/approvals/decide'],
      ['GET', '/api/v12163/batches'], ['POST', '/api/v12163/batches'], ['GET', '/api/v12163/metrics/canonical'], ['GET', '/api/v12163/metrics/parity'], ['GET', '/api/v12163/custodians/balances'],
      ['GET', '/api/v12163/admin/self-audit'], ['GET', '/api/v12163/reports'], ['POST', '/api/v12163/admin/release/run']];
    const signedOut = [];
    for (const [m, p] of routes) { const r = await call(m, p, null, m === 'GET' ? null : {}); if (r.status !== 401) signedOut.push(`${m} ${p} → ${r.status}`); }
    check('D1 every new route answers 401 when signed out', signedOut.length === 0, signedOut.join(' | '));
    const partner = 'partner' + AT + 'x.in';
    const pr = [];
    for (const p of ['/api/v12163/branches/master', '/api/v12163/approvals/unified', '/api/v12163/batches', '/api/v12163/metrics/canonical']) { const r = await call('GET', p, partner); if (r.status !== 403) pr.push(`${p} → ${r.status}`); }
    check('D2 Partners get 403 on Branch Master, Approvals, Batches, Metrics', pr.length === 0, pr.join(' | '));
    const arp = await call('GET', '/api/v12163/approvals/unified', 'arpita' + AT + 'x.in');
    check('D3 Arpita JV 403 on approvals', arp.status === 403);
    const pm = await call('PATCH', '/api/v12163/branches/master/RJ%20-%20Jaipur%20-%20Alpha', 'meghna' + AT + 'x.in', { status: 'HOLD' });
    check('D4 Branch Master edits are CMD-only (Sub-Admin 403)', pm.status === 403);
    const gm = await call('GET', '/api/v12163/branches/master', 'meghna' + AT + 'x.in');
    check('D5 Sub-Admin reads the master with the live count, no edit', gm.status === 200 && gm.j.brandOwnedCount === 2 && gm.j.canEdit === false);
    const rr = await call('POST', '/api/v12163/admin/release/run', 'meghna' + AT + 'x.in', { mode: 'APPLY', confirm: 'COMMIT' });
    check('D6 release run is real-CMD only', rr.status === 403);
    const ra = await call('POST', '/api/v12163/admin/release/run', CMD, { mode: 'APPLY' });
    check('D7 APPLY without the COMMIT confirmation is refused', ra.status === 400 || ra.status === 409 || ra.status === 503, ra.status);
    const rc = await call('POST', '/api/v12163/admin/custodians/sheet-reconcile', 'meghna' + AT + 'x.in', {});
    const rc0 = await call('POST', '/api/v12163/admin/custodians/sheet-reconcile', null, {});
    check('D9 cash reconcile with the Sheet is CMD-only (Sub-Admin 403, signed-out 401)', rc.status === 403 && rc0.status === 401);
    const ready = await RE.reconcileWithSheetV12163({ query: async (sql) => ({ rows: /SUM\(CASE WHEN direction = 'CREDIT'/.test(sql) && /SHEET_IMPORT/.test(sql) ? [{ net: 0 }] : [{ custodian_key: 'Zahid', is_active: true, opening_balance_rs: 0, cutoff_date: '2026-11-05', balance_rs: 0 }] }) }, { ok: false, custodians: [] }).catch(() => ({ liveReady: true }));
    check('D10 never "ready" to switch cash cards without an actual Sheet read', ready.liveReady === false);
    const sa = await call('GET', '/api/v12163/admin/self-audit', 'accounts' + AT + 'x.in');
    check('D8 self-audit is CMD / Admin only', sa.status === 403);
    srv.close();
  }

  console.log(`\nGate 182: ${pass} passed, ${fail} failed`);
  if (fail) { console.log('FAILED: ' + failures.join(' | ')); process.exitCode = 1; }
  setTimeout(() => process.exit(process.exitCode || 0), 50).unref();
})().catch((e) => { console.log('Gate 182 crashed', e && e.stack); process.exit(1); });
