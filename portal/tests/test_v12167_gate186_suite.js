'use strict';
/* Gate 186 — v12.1.67: one snapshot on every screen (approvals, MTD revenue, Dec-26 target, custodians, HR roster),
 * click-outside / Esc dismiss, full-page Performance Command Center, Student Pulse, Feedback / GMB desks, plain words,
 * pagination, table controls, Audit Workbench resolved rows, CMD progress bar isolation, REV-P08 + junk row clean-up.
 *  A. Static wiring + hygiene.   B. Pure helpers.   C. Migration text.   D. Routes + overlay on an in-memory app (no PG). */
const fs = require('fs');
const path = require('path');
const http = require('http');

process.env.SAMYAK_V12161_BOOT = '0';
process.env.SAMYAK_V12162_BOOT = '0';
process.env.SAMYAK_V12163_BOOT = '0';
process.env.SAMYAK_V12165_WATCHDOG = 'OFF';
process.env.SAMYAK_V12167_OWNER_SYNC = 'OFF';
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
const ENGINE = path.join(SERVER, 'samyak_v12167_release_engine.js');
const CLIENT_JS = path.join(V260, 'samyak-v12167-release.js');
const MIG = path.join(PORTAL, 'migrations', 'v12167', '001_parity_desks_archive.sql');

(async () => {
  // ------------------------------------------------------------------ A. static ----
  console.log('A. Static wiring + hygiene');
  const idx = read(path.join(SERVER, 'index.js'));
  const at = (s) => idx.indexOf(s);
  check('A1 parity overlay is mounted after identity, before v1020 (so it runs after it) and after the salary / custodian strips (so they still run last)',
    at('createParityOverlayV12167(') > at('createPostAuthIdentityLockMiddlewareV12138()') &&
    at('createParityOverlayV12167(') > at('createSalaryRouteLockMiddlewareV12157()') &&
    at('createParityOverlayV12167(') > at('createCustodianRbacMiddlewareV12143b(') &&
    at('createParityOverlayV12167(') < at('mountSamyakV1020DynamicTruthEngine(app'));
  check('A2 /api/v12167/* routes mounted right after v12.1.66', at('samyakV12167.mountV12167Routes(app') > at('samyakV12166.mountV12166Routes(app'));
  const hy = read(path.join(SERVER, 'mumbai_v34_hybrid_engine.js'));
  check('A3 client script tag follows v12.1.66', hy.indexOf('samyak-v12167-release.js?v=12167&g=186') > hy.indexOf('samyak-v12166-release.js'));
  const boot = read(path.join(SERVER, 'samyak_v12154_boot_assets.js'));
  check('A4 client is in the deferred boot list', boot.indexOf("'/portal-cdn/v260/samyak-v12167-release.js'") > boot.indexOf("'/portal-cdn/v260/samyak-v12166-release.js'"));
  const man = JSON.parse(read(path.join(V260, 'samyak-bundles-v12154.json')));
  check('A5 boot bundle manifest rebuilt with the v12.1.67 client', JSON.stringify(man).indexOf('samyak-v12167-release.js') >= 0);
  const eng = read(ENGINE); const cli = read(CLIENT_JS);
  const engCode = stripComments(eng); const cliCode = stripComments(cli);
  check('A6 no e-mail address literal in the engine or client', !/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(eng + cli));
  check('A7 no hard delete anywhere in the release (soft-archive only)', !/\bDELETE\s+FROM\b|\bTRUNCATE\b|\bDROP\s+TABLE\b/i.test(engCode + read(MIG)));
  check('A8 receipt pause untouched (engine never enables digital receipts)', !/SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED/.test(engCode));
  check('A9 the client paints server numbers only — no hard-coded rupee amounts or targets', !/6417688|8970000|8220000|2821497/.test(cliCode));
  check('A10 Kanha closes with 0 ms audio stop on dismiss', /stopAllKanhaAudio\(\)/.test(cliCode) && /keydown/.test(cliCode) && /pointerdown/.test(cliCode));
  check('A11 dismiss only presses a real close control (never an action like "Close ticket")', /isX \|\| isLab \|\| isIdc/.test(cliCode) && /\^\(close\|dismiss/.test(cliCode));
  check('A12 Performance Command Center opens as a full page for CMD / Admins (never the counselor incentives popup)', /GROWTH_COACH' && isLead\(\)/.test(cliCode) && /openPerformancePage/.test(cliCode));
  check('A13 Automation and Help & Training open full page', /SHEET_SUNSET: 1, HELP_UNIFIED: 1/.test(cliCode));
  check('A14 approvals list pages of 25 / 50', /\[25, 50\]/.test(cliCode) && /s163-appr \.s163-list/.test(cliCode));
  check('A15 plain-word list carries every phrase in the brief', ['Live Ledger', 'Refresh', 'Sync Sheet', 'Save User', 'Courses & Fees'].every((w) => cli.indexOf("'" + w + "'") >= 0));
  check('A16 table controls: columns, density, resize, newest-first', /s167-colpop/.test(cliCode) && /data-s167-density/.test(cliCode) && /s167-rz/.test(cliCode) && /added date/i.test(cliCode));
  check('A17 Kanha drawer keeps room at the bottom so KPI cards never clip', /#smykKanhaDrawerV2\{padding-bottom/.test(cli));
  check('A18 MM Vault hides the sub-tab bar while open', /s167-mm-open #smyk12111SubTabBar/.test(cli));
  const v700 = read(path.join(V260, 'samyak-v700-apple-os.js'));
  const src01 = read(path.join(PORTAL, 'client-src', 'v700-apple-os', '01-core-dock-os-v700.js'));
  const src04 = read(path.join(PORTAL, 'client-src', 'v700-apple-os', '04-hr-master-payroll-v820.js'));
  check('A19 Audit Workbench: resolved rows show "Resolved" with no buttons (built file and source agree)',
    [v700, src01].every((s) => s.indexOf('✓ Resolved — no action needed') > 0 && s.indexOf('/VERIFIED|HOLD|APPROVED|GENUINE|REJECT/i.test(r.liveVerdict') > 0));
  check('A20 HR payroll + attendance open on Samyak Main Pool (NCR Partner Pool under its own filter) in both copies',
    [v700, src04].every((s) => /payFilter: 'SAMYAK_MAIN'/.test(s) && /attPool: 'SAMYAK_MAIN'/.test(s)));
  const shell = read(path.join(V260, 'samyak-shell-v2.js'));
  check('A21 My Progress says "1 task" / "1 form" and dates never wrap', /nT === 1 \? ' task' : ' tasks'/.test(shell) && /white-space:nowrap/.test(shell));
  const help = read(path.join(SERVER, 'samyak_v1219_helpdesk_ticketing_engine.js'));
  check('A22 new ticket tasks are owned by the first non-CMD assignee', /ownerEmail: \(ticket\.assignedToEmails \|\| \[\]\)\.find\(/.test(help));
  const sub = read(path.join(V260, 'samyak-v12111-subtab-isolation-polish.js'));
  check('A23 a single overflow pill stays inline (no "More (1) ▾")', /if \(overflow\.length > 1\)/.test(sub));
  const v1040 = read(path.join(SERVER, 'samyak_v1040_verified_issues_access_and_leads_intel_engine.js'));
  check('A24 hiring horizons read live hiring tickets by request date (no frozen clock), signed out 401 / partner 403', /source: 'live'/.test(v1040) && /COALESCE\(raised_at, created_at\)/.test(v1040) && /buckets-and-escalate', async \(req, res\) => \{\s*\/\/ v12\.1\.67[^\n]*\n\s*res\.setHeader\('Cache-Control', 'no-store'\);\s*if \(!cleanStr\(req\.samyakVerifiedEmail\)\) return res\.status\(401\)/.test(v1040));
  const v710 = read(path.join(SERVER, 'samyak_v710_spatial_gamified_engine.js'));
  check('A25 region codes (MP-UP, MP-MH) never appear as people in the recruiter table', /isRegionCodeV12167/.test(v710));
  const desks = read(path.join(SERVER, 'samyak_v12155_desks_engine.js'));
  check('A26 Mock Interview / Opted-In / Portfolio counts equal the items listed (one per-row read)', /q:v12155-plc-mocks/.test(desks) && /q:v12155-plc-profiles/.test(desks) && /v12.1.67: per-row read/.test(desks));
  const san = read(path.join(PORTAL, 'samyak_sanity_test.py'));
  check('A27 sanity suite carries no CMD address literal (reads CMD_EMAIL from the environment)', san.toLowerCase().indexOf('mmittal2000' + AT + 'gmail.com') < 0 && /os\.environ\.get\("CMD_EMAIL"/.test(san));

  // ------------------------------------------------------------------ B. pure helpers ----
  console.log('B. Pure helpers');
  const RE = require(ENGINE);
  check('B1 raw enums → Title Case, known acronyms kept', RE.prettyEnumV12167('PENDING_REVIEW') === 'Pending Review' && RE.prettyEnumV12167('CMD_APPROVAL') === 'CMD Approval' && RE.prettyEnumV12167('Hello world') === 'Hello world');
  check('B2 jargon → plain words', RE.dejargonV12167('PG Master Ledger: LIVE · Sync PG') === 'Live Ledger · Refresh' && RE.dejargonV12167('Courses & Fees v23.0') === 'Courses & Fees');
  const idxB = RE.buildBranchNameIndexV12167([{ branch_code: 'AS_GUWAHATI_PALTAN_BAZAAR', branch_name: 'AS - Guwahati - Paltan Bazaar' }, { branch_code: 'x', branch_name: 'someone' + AT + 'x.in' }]);
  check('B3 branch codes and slugs → Branch Master names; e-mails never used as names',
    RE.branchDisplayNameV12167('AS_GUWAHATI_PALTAN_BAZAAR', idxB) === 'AS - Guwahati - Paltan Bazaar' && RE.branchDisplayNameV12167('asguwahatipaltanbazaar', idxB) === 'AS - Guwahati - Paltan Bazaar' && RE.branchDisplayNameV12167('x', idxB) === 'x');
  const sp = RE.studentPulseScoreV12167({ feedbackRating: 5, paidPct: 100, overdueDays: 0, attendancePct: 100, openIssues: 0 });
  check('B4 Student Pulse weights 35 + 30 + 20 + 15 = 100, perfect student = Star', sp.score === 100 && sp.parts.feedback === 35 && sp.parts.fee === 30 && sp.parts.attendance === 20 && sp.parts.support === 15 && sp.persona === 'Star');
  check('B5 personas: Healthy 70–89, Watchlist 50–69, At-Risk < 50 or complaint / 45+ days overdue',
    RE.personaForScoreV12167(75) === 'Healthy' && RE.personaForScoreV12167(55) === 'Watchlist' && RE.personaForScoreV12167(40) === 'At-Risk' && RE.personaForScoreV12167(95, { negativeFlag: true }) === 'At-Risk' && RE.personaForScoreV12167(95, { overdueDays: 50 }) === 'At-Risk');
  check('B6 stored persona codes shown as words', RE.personaLabelV12167('WATCH') === 'Watchlist' && RE.personaLabelV12167('RISK') === 'At-Risk' && RE.personaLabelV12167('STAR') === 'Star');
  const T = { '2026-12': { cappedRs: 6417688, fullRs: 8970000 } };
  const pt = RE.primaryTargetV12167(T, '2026-12', {});
  check('B7 one primary Dec-26 target (Capped by default), Full shown only as Stretch', pt.key === 'CAPPED' && pt.rs === 6417688 && pt.label === 'Dec-26 Target' && pt.stretchRs === 8970000 && pt.short === '₹64.18L');
  check('B8 CMD can switch the primary to Full or the hub sheet sum', RE.primaryTargetV12167(T, '2026-12', { key: 'FULL' }).rs === 8970000 && RE.primaryTargetV12167(T, '2026-12', { key: 'SHEET', sheetRs: 8220000 }).rs === 8220000);
  const cu = RE.canonicalCustodiansV12167([{ key: 'A', name: 'A', balanceRs: 100 }, { key: 'B', name: 'B', balanceRs: 0 }, { key: 'C', name: 'C', balanceRs: 50.5 }, { key: 'D', name: 'D', balanceRs: 0.2 }]);
  check('B9 custodians = people holding cash (₹0 balances left out), exact total', cu.count === 2 && cu.totalRs === 150.5 && cu.ofTotal === 4 && cu.list[0].key === 'A');
  check('B10 ticket owner: Accounts → Shankar; Audit / Tech / Portal → Monika; CMD-only stays with CMD',
    RE.ticketOwnerKeyV12167(['ACCOUNTS'], 'portal') === 'SHANKAR' && RE.ticketOwnerKeyV12167(['AUDIT'], 'portal') === 'MONIKA' && RE.ticketOwnerKeyV12167(['TECH'], 'x') === 'MONIKA' && RE.ticketOwnerKeyV12167(['CMD'], 'portal') === '');
  const roles = new Map([['TKT-1', ['ACCOUNTS']], ['TKT-2', ['CMD']]]);
  check('B11 CMD progress bar: other teams\' ticket tasks never count', RE.isCmdOwnTaskV12167({ linked_ticket_id: 'TKT-1' }, roles) === false && RE.isCmdOwnTaskV12167({ linked_ticket_id: 'TKT-2' }, roles) === true && RE.isCmdOwnTaskV12167({}, roles) === true);
  check('B12 singular / plural', RE.pluralV12167(1, 'task') === '1 task' && RE.pluralV12167(3, 'task') === '3 tasks' && RE.pluralV12167(0, 'task') === '0 tasks');
  const pf = RE.partnerFeeMathV12167({ allTimeGrossRs: 200000, allTimeCollectedRs: 150000, thisMonthCollectedRs: 12000 });
  check('B13 Partner 360: All-Time Gross / Collected / Dues and % from the same base; month kept apart', pf.allTimeDuesRs === 50000 && pf.pctCollected === 75 && pf.thisMonthCollectedRs === 12000);
  check('B14 Partner 360: collected never above gross makes negative dues', RE.partnerFeeMathV12167({ allTimeGrossRs: 100, allTimeCollectedRs: 150 }).allTimeDuesRs === 0);
  const pg = RE.paginateV12167(Array.from({ length: 60 }, (_, i) => i), 3, 25);
  check('B15 pagination 25 / 50', pg.pages === 3 && pg.items.length === 10 && pg.items[0] === 50 && RE.paginateV12167([1, 2], 9, 7).size === 25);
  check('B16 region codes are not people', RE.isRegionCodeV12167('MP-UP') && RE.isRegionCodeV12167('MP-MH') && !RE.isRegionCodeV12167('Avantika'));
  const pr = RE.normalisePayrollRowV12167({ empCode: '', displayEmpCode: 'MARKETING BOY', baseSalaryRs: 0, payrollPool: 'NCR Partner Pool' });
  check('B17 payroll: non-SMYK codes → "Code pending" + role tag, missing rate flagged, NCR pool marked', pr.displayEmpCode === 'Code pending' && pr.roleTagV12167 === 'Marketing Boy' && pr.rateMissingV12167 === true && pr.brandOwnedV12167 === false);
  check('B18 payroll: SMYK codes kept upper-case', RE.normalisePayrollRowV12167({ empCode: 'smyk0101', baseSalaryRs: 9000 }).displayEmpCode === 'SMYK0101');
  const e1 = RE.escalationV12167(Date.now() - 50 * 3600000, 'OPEN'); const e2 = RE.escalationV12167(Date.now() - 2 * 3600000, 'OPEN');
  check('B19 desks: Afroz owns for 48 h, then CMD', e1.level === 'ESCALATED' && e1.owner === 'CMD' && e2.owner === 'Afroz' && e2.hoursLeft === 46 && RE.escalationV12167(0, 'RESOLVED').level === 'RESOLVED');
  check('B20 month label', RE.monthLabelV12167('2026-12') === 'Dec-26' && RE.monthLabelV12167('bad') === 'Month');

  // ------------------------------------------------------------------ C. migration ----
  console.log('C. Migration text');
  const sql = read(MIG);
  check('C1 three new tables only, all IF NOT EXISTS', (sql.match(/CREATE TABLE IF NOT EXISTS/g) || []).length === 3 && !/ALTER TABLE/i.test(sql));
  check('C2 archive audit keeps the full row (zero hard deletes)', /samyak_v12167_archive_audit/.test(sql) && /row_json\s+JSONB NOT NULL/.test(sql) && /UNIQUE \(source_table, source_key\)/.test(sql));
  check('C3 no smoke / probe rows written by the migration', !/INSERT\s+INTO/i.test(sql));
  check('C4 release APPLY commits the schema first, then the data (short locks)', /Schema step not applied/.test(eng) && engCode.indexOf("await client.query(readSqlV12167());\n        await client.query('COMMIT');") > 0);
  check('C5 REV-P08 closed with the CMD note; junk row "15" copied to the archive before it leaves the queue',
    eng.indexOf('Confirmed Brand-Owned by CMD — kept in Branch Master only') > 0 && engCode.indexOf("INSERT INTO samyak_v12167_archive_audit") < engCode.indexOf("triage_status = 'ARCHIVED'"));
  check('C6 DRY_RUN rolls back', /if \(mode === 'APPLY'\) \{ await client\.query\('COMMIT'\); rep\.committed = true; \} else await client\.query\('ROLLBACK'\);/.test(engCode));

  // ------------------------------------------------------------------ D. routes + overlay ----
  console.log('D. Routes + overlay (in-memory, no database)');
  let express = null;
  try { express = require(path.join(PORTAL, 'node_modules', 'express')); } catch (_e) { express = null; }
  if (!express) { check('D0 express available', false); } else {
    const app = express();
    app.use(express.json());
    app.use((req, _res, next) => { const e = req.headers['x-test-email']; if (e) req.samyakVerifiedEmail = String(e); next(); });
    const stubV700 = { classifyViewerAccessV700: (eff) => ({ isPartner: /partner/.test(eff), isAccounts: /accounts/.test(eff), isSubAdmin: /meghna|monika|subadmin/.test(eff), role: 'staff', displayName: eff.split(AT)[0] }) };
    app.use(RE.createParityOverlayV12167({ getPool: () => null, samyakV700: stubV700 }));
    RE.mountV12167Routes(app, { getPool: () => null, samyakV700: stubV700 });
    app.get('/api/v70/bootstrap', (_req, res) => res.json({ ok: true, homeBento: { pendingCmdApprovals: 20 } }));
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
    const routes = [['GET', '/api/v12167/snapshot'], ['GET', '/api/v12167/branch-names'], ['GET', '/api/v12167/live-counts'], ['GET', '/api/v12167/performance'], ['GET', '/api/v12167/student-pulse/summary'],
      ['GET', '/api/v12167/student-pulse/X1'], ['GET', '/api/v12167/desks/feedback'], ['GET', '/api/v12167/desks/gmb'], ['POST', '/api/v12167/desks/GMB/k/resolve'], ['GET', '/api/v12167/hiring/horizons'],
      ['GET', '/api/v12167/settings/primary-target'], ['POST', '/api/v12167/settings/primary-target'], ['GET', '/api/v12167/health'], ['POST', '/api/v12167/admin/release/run']];
    const signedOut = await Promise.all(routes.map(([m, p]) => call(m, p, null, m === 'POST' ? {} : null)));
    check('D1 every /api/v12167/* route is 401 signed out', signedOut.every((r) => r.status === 401), signedOut.map((r, i) => routes[i][1] + '=' + r.status).filter((x) => !/=401$/.test(x)).join(', '));
    const partnerPaths = routes.filter(([, p]) => p !== '/api/v12167/live-counts');
    const asPartner = await Promise.all(partnerPaths.map(([m, p]) => call(m, p, 'partner' + AT + 'x.in', m === 'POST' ? {} : null)));
    check('D2 partner accounts get 403 on money / team / desk data', asPartner.every((r) => r.status === 403), asPartner.map((r, i) => partnerPaths[i][1] + '=' + r.status).filter((x) => !/=403$/.test(x)).join(', '));
    const staff = 'counselor' + AT + 'x.in';
    const perfStaff = await call('GET', '/api/v12167/performance', staff);
    check('D3 Performance Command Center is CMD / Admins only', perfStaff.status === 403);
    const rel = await call('POST', '/api/v12167/admin/release/run', 'meghna' + AT + 'x.in', { mode: 'APPLY', confirm: 'COMMIT' });
    check('D4 release run: no database → 503 before any role can apply (never a silent success)', rel.status === 503 || rel.status === 403);
    const snapStaff = await call('GET', '/api/v12167/snapshot', staff);
    check('D5 signed-in staff without a database get a clear 503 (no made-up numbers)', snapStaff.status === 503 && snapStaff.j.ok === false);
    const bs = await call('GET', '/api/v70/bootstrap', staff);
    check('D6 overlay passes the payload through untouched when the database is not reachable', bs.status === 200 && bs.j.homeBento && bs.j.homeBento.pendingCmdApprovals === 20);
    check('D7 no-store on /api/v12167/* responses', /no-store/.test(String(snapStaff.h['cache-control'] || '')));
    srv.close();
  }

  console.log(`\nGate 186: ${pass} passed, ${fail} failed`);
  if (fail) { console.log('FAILED: ' + failures.join(' | ')); process.exitCode = 1; }
  setTimeout(() => process.exit(process.exitCode || 0), 50).unref();
})().catch((e) => { console.log('Gate 186 crashed', e && e.stack); process.exit(1); });
