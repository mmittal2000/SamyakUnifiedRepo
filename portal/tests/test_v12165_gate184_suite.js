'use strict';
/* Gate 184 — v12.1.65: Gate-1 staff login at 0 s, Ask Kanha partner lock + ticket from chat, live form hints + 2-strike
 * help, practice desks for Meghna / Monika, one approvals hub (Gate-1 / Gate-2 / staff payments / risk labels), CMD rules
 * (fee floor, kit, voucher, MDR, placement, payroll), Pulse HRMS (advances, extra days, exits, DOB sync), hiring R11/R12,
 * ticket triage + Daytime Blocker, 15-min watchdog, theme flash fix, auto-fix boundary script.
 *  A. Static wiring + hygiene.   B. Pure helpers.   C. Migration text.   D. Routes on an in-memory app (no PG). */
const fs = require('fs');
const path = require('path');
const http = require('http');
const { execSync } = require('child_process');

process.env.SAMYAK_V12161_BOOT = '0';
process.env.SAMYAK_V12162_BOOT = '0';
process.env.SAMYAK_V12163_BOOT = '0';
process.env.SAMYAK_V12165_WATCHDOG = 'OFF';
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
const NEW_SERVER = ['release_engine', 'rules_engine', 'staff_access'].map((n) => `samyak_v12165_${n}.js`);
const CLIENT_JS = path.join(V260, 'samyak-v12165-release.js');
const MIG = path.join(PORTAL, 'migrations', 'v12165', '001_staff_access_triage_friction_hrms.sql');

(async () => {
  // ------------------------------------------------------------------ A. static ----
  console.log('A. Static wiring + hygiene');
  const idx = read(path.join(SERVER, 'index.js'));
  check('A1 index.js mounts v12.1.65 after v12.1.64 (staff loader, Kanha lock, kit / voucher stop, routes)',
    /mountV12165Routes\(app,/.test(idx) && idx.indexOf('mountV12165Routes(app') > idx.indexOf('mountV12164Routes(app') &&
    /createApprovedStaffLoaderMiddlewareV12165/.test(idx) && /createKanhaPartnerLockV12165/.test(idx) && /createKitVoucherGuardV12165/.test(idx));
  check('A2 Kanha lock + kit guard are mounted before the Kanha and forms routes', idx.indexOf('createKanhaPartnerLockV12165') < idx.indexOf('mountV12115PrivacyFirewallAndKanhaRoutes(app')
    && idx.indexOf('createKitVoucherGuardV12165') < idx.indexOf('mountSamyakV12133P0EmergencyRoutes(app'));
  check('A3 every new module exists', NEW_SERVER.every((f) => fs.existsSync(path.join(SERVER, f))) && fs.existsSync(CLIENT_JS) && fs.existsSync(MIG));
  const assets = read(path.join(SERVER, 'samyak_v12154_boot_assets.js'));
  const ssr = read(path.join(SERVER, 'mumbai_v34_hybrid_engine.js'));
  check('A4 client is in the boot bundle list and the SSR page', assets.includes("'/portal-cdn/v260/samyak-v12165-release.js'") && ssr.includes('/portal-cdn/v260/samyak-v12165-release.js'));
  const client = read(CLIENT_JS);
  const clientCode = stripComments(client);
  check('A5 client: zero popups (no alert / confirm / prompt / modal)', !/\b(alert|confirm|prompt)\s*\(/.test(clientCode) && !/modal/i.test(clientCode.replace(/smyk510VoiceModal/g, '')));
  const visible = (clientCode.match(/'[^'\n]{3,}'/g) || []).join(' ');
  check('A6 client: no technical words in visible text (SSOT, release numbers, raw enum keys)', !/SSOT|v12\.\d|LANE_[ABC]|ESCALATED_CMD|PENDING_RAKESH/.test(visible.replace(/'v12\.1\.65'/g, '')));
  check('A7 Legacy simulator label is exact', client.includes('Legacy Internal Simulator — Not linked to Bolna Phone AI or Ask Kanha'));
  check('A8 Ask Kanha: "Log Ticket with This Chat" + warm #FDFBF5 surface', client.includes('Log Ticket with This Chat') && /#FDFBF5/i.test(client));
  const newSrc = NEW_SERVER.map((f) => read(path.join(SERVER, f))).join('\n');
  check('A9 the CMD e-mail is never written as a literal in new server code', !newSrc.includes(CMD));
  check('A10 no boot DDL: new JS never runs CREATE / ALTER (only the migration file does)', !/\b(CREATE|ALTER)\s+(TABLE|INDEX|VIEW)\b/i.test(stripComments(newSrc)));
  let gitGas = ''; let gitReceipts = '';
  try { gitGas = execSync('git status --porcelain -- gas', { cwd: REPO }).toString().trim(); } catch (_e) { gitGas = 'git-error'; }
  try { gitReceipts = execSync('git status --porcelain -- portal/server/samyak_v12132_*', { cwd: REPO, shell: '/bin/bash' }).toString().trim(); } catch (_e) { gitReceipts = ''; }
  check('A11 GAS @352 untouched', gitGas === '', gitGas);
  check('A12 digital fee receipt files untouched (pause stays 403)', gitReceipts === '', gitReceipts);
  const v990 = read(path.join(SERVER, 'samyak_v990_jobs_placement_launchpad_engine.js'));
  const adminFn = (v990.match(/function isPlacementAdminViewerV990[\s\S]{0,1600}?\n}/) || [''])[0];
  check('A13 jobs admin workspace trusts only the cookie identity (no ?email= / header fallback)', /samyakVerifiedEmail/.test(adminFn) && !/req\.query\.email|x-samyak-user/i.test(adminFn));
  const boot = (ssr.match(/<script id="smykThemeBootV712">[\s\S]*?<\/script>/) || [''])[0];
  check('A14 theme boot: one saved choice (falls back to the orb mode, writes it back, sets data-theme-mode, pre-paints)',
    /smyk_theme_mode/.test(boot) && /setItem\('smyk_theme_pref'/.test(boot) && /data-theme-mode/.test(boot) && /#111318/.test(boot));
  const core = read(path.join(PORTAL, 'client-src', 'v700-apple-os', '01-core-dock-os-v700.js'));
  check('A15 both theme switches save both keys', /setItem\('smyk_theme_pref', prefV12165\)/.test(core) && /safeLsSet\('smyk_theme_mode'/.test(core));
  const builtV700 = read(path.join(V260, 'samyak-v700-apple-os.js'));
  check('A16 built v700 bundle carries the theme fix', builtV700.includes('prefV12165'));
  const sanity = read(path.join(PORTAL, 'samyak_sanity_test.py'));
  check('A17 sanity suite reads CMD_EMAIL from the environment', /os\.environ\.get\("CMD_EMAIL"\)/.test(sanity));
  check('A18 auto-fix boundary script exists with the 5-file / 250-line / DROP|DELETE|TRUNCATE rules', (() => {
    // v12.1.68: the rules live in portal/scripts (3 lanes); the root script is a wrapper to it.
    const p = path.join(REPO, 'portal', 'scripts', 'check_auto_fix_boundaries.py');
    if (!fs.existsSync(p)) return false;
    const s = read(p); return /MAX_FILES = 5/.test(s) && /MAX_LINES = 250/.test(s) && /DROP\|DELETE\|TRUNCATE/.test(s);
  })());
  const unified = read(path.join(SERVER, 'unified_master_v44.js'));
  check('A19 login fallback reads approved staff from the database (old broken staff_users columns gone)', /resolveApprovedPortalUserFromDbV12165\(pool, cleanCanon\)/.test(unified) && !/SELECT[^`]*staff_name[^`]*allowed_branches[^`]*FROM staff_users/i.test(unified));
  check('A20 boot sweep keeps Gate-approved staff', /bootSweepKeepEmailsV12165\(pool\)/.test(ssr));
  check('A21 Gate-1 approval activates login on every instance', /activateGate1StaffV12165\(pool, row/.test(read(path.join(SERVER, 'samyak_v12143_admin_pending_onboarding_certs_engine.js'))));

  // ------------------------------------------------------------------ B. pure ----
  console.log('B. Pure helpers');
  const R = require(path.join(SERVER, 'samyak_v12165_rules_engine'));
  const SA = require(path.join(SERVER, 'samyak_v12165_staff_access'));
  const RE = require(path.join(SERVER, 'samyak_v12165_release_engine'));
  check('B1 fee floor ₹500', !R.admissionFeeFloorV12165(499).ok && R.admissionFeeFloorV12165(500).ok);
  const integ = require(path.join(SERVER, 'samyak_v12143b_data_integrity_lock_engine'));
  const w1 = integ.validateAdmissionWriteV12143b({ studentName: 'Ramesh Kumar', netFeeRs: 400 });
  const w2 = integ.validateAdmissionWriteV12143b({ studentName: 'Ramesh Kumar', netFeeRs: 600 });
  check('B2 admission write gate stops below ₹500 (hard), passes ₹600', w1.code === 'ADMISSION_FEE_BELOW_FLOOR_V12165' && w2.ok, JSON.stringify(w1));
  check('B3 kit only at 100% paid', !R.kitIssueAllowedV12165({ netFeeRs: 1000, paidRs: 900 }).ok && R.kitIssueAllowedV12165({ netFeeRs: 1000, paidRs: 1000 }).ok);
  check('B4 certificate / voucher need ₹0 due; only a CMD override with a reason passes',
    !R.certOrVoucherAllowedV12165({ dueRs: 100, kind: 'CERTIFICATE' }).ok && R.certOrVoucherAllowedV12165({ dueRs: 0, kind: 'VOUCHER' }).ok &&
    R.certOrVoucherAllowedV12165({ dueRs: 100, kind: 'VOUCHER', cmdOverride: { by: 'cmd', reason: 'approved by cmd' } }).ok);
  const mdr = R.mdrSettlementV12165({ grossRs: 10000, netBankRs: 9700, dueBeforeRs: 10000 });
  check('B5 MDR: bank credit is net, the card charge is a waiver + expense, due ends at ₹0', mdr.ok && mdr.creditRs === 9700 && mdr.waiverRs === 300 && mdr.expenseRs === 300 && mdr.studentDueAfterRs === 0, JSON.stringify(mdr));
  check('B6 placement needs ₹0 due and ≥ 80% paid', R.placementEligibleV12165({ dueRs: 0, paidRs: 8000, standardFeeRs: 10000 }).eligible && !R.placementEligibleV12165({ dueRs: 0, paidRs: 7900, standardFeeRs: 10000 }).eligible && !R.placementEligibleV12165({ dueRs: 50, paidRs: 9950, standardFeeRs: 10000 }).eligible);
  check('B7 branch transfer: paid stays, due moves', JSON.stringify(R.branchTransferSplitV12165({ fromBranch: 'A', toBranch: 'B', paidRs: 6000, dueRs: 4000 })) === JSON.stringify({ revenueStaysWith: 'A', revenueRs: 6000, dueMovesTo: 'B', dueRs: 4000 }));
  check('B8 receipts are never edited directly (amount → CMD)', R.receiptChangeRouteV12165({ field: 'amount' }).directEdit === false && R.receiptChangeRouteV12165({ field: 'amount' }).approver === 'CMD');
  check('B9 attribution needs all 4 roles', !R.attributionCheckV12165({ addedBy: 'Asha' }).complete && R.attributionCheckV12165({ addedBy: 'Asha', calledBy: 'Ravi', counselledBy: 'Neha', motivatedBy: 'Raj' }).complete);
  check('B10 30-day grace after course end', R.EXTRA_DAYS_GRACE_V12165 === 30);
  check('B11 Partner fee reduction is always Dangerous; green items say Safe', R.riskTagV12165({ ownership: 'PARTNER', category: 'FEE_PAYMENT', title: 'Fee waiver' }).label === 'Dangerous' && R.riskTagV12165({ risk: 'GREEN' }).label === 'Safe' && R.riskTagV12165({ risk: 'AMBER' }).label === 'Look Closer');
  const monMs = Date.parse('2026-12-14T04:30:00Z'); // Mon 10:00 IST
  check('B12 working hours count Mon–Sat 10:00–19:00 IST only', R.workingHoursBetweenV12165(monMs, monMs + 6 * 3600000) === 6 && R.workingHoursBetweenV12165(Date.parse('2026-12-13T04:30:00Z'), Date.parse('2026-12-13T10:30:00Z')) === 0);
  const pd = R.payableDaysV12165([{ code: 'P' }, { code: 'P', late: true }, { code: 'L' }, { code: 'H' }, { isSunday: true }, { isSunday: true, code: 'P', extraDayFlag: true }, { isSunday: true, code: 'P' }, { code: 'WFH' }], { wfhOutputPct: 70 });
  check('B13 payroll: zero paid leave, Sundays off paid, flagged extra day paid, WFH half when output > 60%', pd.leaveUnpaid === 1 && pd.sundaysOff === 3 && pd.extraPaid === 1 && pd.extraUnpaid === 1 && pd.wfhPaid === 0.5, JSON.stringify(pd));
  check('B14 5 lates = 1 day', R.payableDaysV12165(Array.from({ length: 5 }, () => ({ code: 'P', late: true }))).latePenaltyDays === 1);
  const a1 = R.advanceTransitionV12165('PENDING_RAKESH', 'APPROVE', { named: 'RAKESH' });
  const a2 = R.advanceTransitionV12165('PENDING_RAKESH', 'APPROVE', { named: 'SHANKAR' });
  const a3 = R.advanceTransitionV12165('PENDING_CMD', 'APPROVE', { isCmd: true });
  check('B15 staff advance: Rakesh → Shankar → CMD → deducted; wrong person 403', a1.next === 'PENDING_SHANKAR' && a2.http === 403 && a3.next === 'APPROVED_TO_DEDUCT');
  const pulse = require(path.join(SERVER, 'samyak_v12145_pulse_hrms_engine'));
  const slip = pulse.computeConstitutionSlipV12165({ ym: '2026-11', a: { presentNonSun: 24, sundays: 5, holidaysNonSun: 1, lates: 6, sundayWorked: [{ ymd: '2026-11-08', days: 1 }, { ymd: '2026-11-15', days: 1 }] },
    flags: new Set(['SMYK001|2026-11-08']), code: 'SMYK001', baseSalaryRs: 30000, petrolAllowanceRs: 0, incentiveRs: 0, advanceDedRs: 2000, pfEsiDedRs: 0 });
  check('B16 slip: flagged extra day paid on top, unflagged not, advance deducted, no paid leave', slip.payableDays === 30 && slip.extraDaysPaid === 1 && slip.extraDaysUnflagged === 1 && slip.paidLeaveDays === 0 && slip.netPayableRs === 28000, JSON.stringify(slip));
  check('B17 approved staff may log in; revoked / exited never', SA.loginAllowedFromApprovalV12165({ gates: [{ gate: 'GATE1', decision: 'APPROVE' }] }).allowed
    && !SA.loginAllowedFromApprovalV12165({ gates: [{ gate: 'GATE1', decision: 'APPROVE' }], revoked: true }).allowed && !SA.loginAllowedFromApprovalV12165({ gates: [{ gate: 'GATE1', decision: 'APPROVE' }], exited: true }).allowed);
  check('B18 restored status: Gate-2 done → approved; Gate-1 only → waiting for HR', SA.restoredStatusV12165([{ gate: 'GATE1', decision: 'APPROVE' }, { gate: 'GATE2', decision: 'APPROVE' }]) === 'APPROVED_ACTIVE' && SA.restoredStatusV12165([{ gate: 'GATE1', decision: 'APPROVE' }]) === 'PENDING_HR_APPROVAL');
  const vf = R.validateFormV12165('ADMISSION', { studentName: 'Ram', mobile: '12345', netFeeRs: 300 });
  check('B19 form hints are Hinglish and list every issue', !vf.ok && vf.issues.length >= 2 && /chahiye/.test(vf.issues.map((i) => i.message).join(' ')));
  const ht = RE.hiringTicketFromSheetRowV12165({ sheetRow: 2990, branch: 'GJ - Ahmedabad - Maninagar', course: 'PCB Design', status: 'Hired', raisedMs: Date.parse('2026-11-01T05:00:00Z'), closedMs: Date.parse('2026-11-20T05:00:00Z'), recruiter: 'Pooja', hiredName: 'Ravi Shah', studentPhone: '9876543210', studentName: 'Somebody' });
  check('B20 hiring Sheet row → ticket F-<row>, recruiter kept, student phone / name never copied', ht && ht.ticket_id === 'F-2990' && ht.recruiter_name === 'Pooja' && !JSON.stringify(ht).includes('9876543210') && !JSON.stringify(ht).includes('Somebody'));
  check('B21 blank hiring rows are skipped', RE.hiringTicketFromSheetRowV12165({ sheetRow: 5, branch: '', course: '' }) === null);
  const perf = RE.hiringPerformanceV12165([{ recruiter_name: 'Pooja', status: 'Hired', raised_at: '2026-12-01T05:00:00Z', closed_at: '2026-12-02T05:00:00Z' }, { recruiter_name: 'Pooja', status: 'Open', raised_at: '2026-12-01T05:00:00Z', closed_at: null }], '2026-12-02', '2026-12-02');
  check('B22 recruiter daily performance (Date, Team Member, Hired, Closed, %)', perf.length === 1 && perf[0].hired === 1 && perf[0].assignedOpen === 2 && perf[0].performancePct === 50, JSON.stringify(perf));
  const fakePulse = { normalizeDobV12145: (v) => (v === 'bad' ? null : '1999-01-02'), verifySecretV12145: (ymd, h) => h === 'HASH-OK' };
  const plan = RE.dobSyncPlanV12165([{ employeeCode: 'SMYK001', dob: '02/01/1999' }, { employeeCode: 'SMYK002', dob: '' }, { employeeCode: 'SMYK003', dob: 'bad' }, { employeeCode: 'SMYK004', dob: '02/01/1999' }],
    [{ employee_code: 'SMYK001', dob_hash: null }, { employee_code: 'SMYK002', dob_hash: 'x' }, { employee_code: 'SMYK003' }, { employee_code: 'SMYK004', dob_hash: 'HASH-OK' }, { employee_code: 'SMYK009' }], fakePulse);
  check('B23 DOB sync: blank keeps existing, unreadable skipped, already-right untouched', plan.update.length === 1 && plan.blankKept === 1 && plan.invalid === 1 && plan.unchanged === 1 && plan.notInSheet === 1, JSON.stringify(plan));
  check('B24 Daytime Blocker: CMD / Meghna / Monika / Rakesh / Shankar only', RE.canEscalateBlockerV12165({ isCmd: true }) && ['MEGHNA', 'MONIKA', 'RAKESH', 'SHANKAR'].every((n) => RE.canEscalateBlockerV12165({ named: n })) && !RE.canEscalateBlockerV12165({ named: 'PRIYANKA' }) && !RE.canEscalateBlockerV12165({}));
  check('B25 Voice AI desks hidden for partners', RE.voiceDesksForV12165({ isPartner: true }, ['support']).visible === false && RE.voiceDesksForV12165({}, [{ key: 'support' }]).visible === true);
  const v62 = require(path.join(SERVER, 'samyak_v12162_release_engine'));
  const named = require(path.join(SERVER, 'samyak_v12144_mega_release_engine')).loadNamedEmailsV12144({});
  const mon = (named.MONIKA || [])[0]; const meg = (named.MEGHNA || [])[0];
  check('B26 practice desks: CMD, Meghna, Monika get all 4; other Sub-Admins Support only; partners none',
    v62.practiceDesksForV12162({ email: mon, sameIdentity: true, isSubAdmin: true }, null).length === 4 && v62.practiceDesksForV12162({ email: meg, sameIdentity: true, isSubAdmin: true }, null).length === 4 &&
    JSON.stringify(v62.practiceDesksForV12162({ email: 's' + AT + 'x.in', sameIdentity: true, isSubAdmin: true }, null)) === '["support"]' &&
    v62.practiceDesksForV12162({ email: 'p' + AT + 'x.in', sameIdentity: true, isPartner: true }, null).length === 0);
  const hub = require(path.join(SERVER, 'samyak_v12163_approvals_hub'));
  const g1 = hub.fromOnboardingV12163({ onboarding_id: 'ONB-1', full_name: 'Meena Suman', role_name: 'Counselor', home_branch: '', created_at: '2026-12-14T03:00:00Z', gates: [] }, {});
  const g2 = hub.fromOnboardingV12163({ onboarding_id: 'ONB-1', full_name: 'Meena Suman', role_name: 'Counselor', home_branch: 'RJ - Jaipur - Sanganer', created_at: '2026-12-14T03:00:00Z', gates: [{ gate: 'GATE1', decision: 'APPROVE' }] }, {});
  check('B27 onboarding rows: Gate-2 is Rakesh-owned with salary hidden from others', g2.owner === 'RAKESH' && g2.salary === true && /GATE2/.test(g2.key));
  check('B28 onboarding rows carry the exact gate for the forwarding decide call', g1.nativeBody && g1.nativeBody.onboardingId === 'ONB-1' && ['GATE1', 'L1'].includes(g1.nativeBody.gate));
  const spr1 = hub.fromStaffPaymentV12165({ request_id: 'SPR-1', requester_name: 'Asha', amount_rs: 30000, status: 'PENDING_CMD_APPROVAL', created_at: '2026-12-14T03:00:00Z', purpose: 'Projector repair' });
  const spr2 = hub.fromStaffPaymentV12165({ request_id: 'SPR-2', requester_name: 'Asha', amount_rs: 800, status: 'PENDING_SHANKAR_SCRUTINY', created_at: '2026-12-14T03:00:00Z', purpose: 'Tea' });
  check('B29 staff payments: Shankar checks, CMD approves, big amounts red, never auto', spr1.owner === 'CMD' && spr1.risk === 'RED' && spr1.noAuto && spr2.owner === 'SHANKAR' && spr2.category === 'FEE_PAYMENT');
  const monikaView = hub.filterForViewerV12163([g2, spr2], { named: 'MONIKA', isSubAdmin: true }, 'team');
  check('B30 Monika never sees Gate-2 (salary) rows', !monikaView.some((i) => i.salary));
  check('B31 every Sub-Admin owns Ops (Gate-1) rows', hub.ownerKeysForViewerV12163({ isSubAdmin: true, named: '' }).includes('MONIKA') && !hub.ownerKeysForViewerV12163({ isSubAdmin: true, named: 'PRIYANKA' }).includes('MONIKA'));

  // ------------------------------------------------------------------ C. migration ----
  console.log('C. Migration');
  const mig = read(MIG);
  const migCode = mig.replace(/--.*$/gm, '');
  check('C1 idempotent (IF NOT EXISTS everywhere)', !/CREATE TABLE (?!IF NOT EXISTS)/i.test(migCode) && !/CREATE (UNIQUE )?INDEX (?!IF NOT EXISTS)/i.test(migCode) && !/ADD COLUMN (?!IF NOT EXISTS)/i.test(migCode));
  check('C2 no DROP / DELETE / TRUNCATE / UPDATE of student or receipt rows', !/\b(DROP\s+TABLE|DELETE\s+FROM|TRUNCATE)\b/i.test(migCode) && !/UPDATE\s+(admissions|fee_receipts)/i.test(migCode));
  check('C3 ticket triage lanes + statuses + Daytime Blocker columns', /triage_lane/.test(mig) && /triage_status/.test(mig) && /daytime_blocker/.test(mig) && /LANE_B_AUTOFIX/.test(mig) && /AUTO_GUIDED/.test(mig));
  check('C4 new CHECK constraints are NOT VALID (no full-table scan under lock)', (mig.match(/ADD CONSTRAINT/g) || []).length === (mig.match(/NOT VALID/g) || []).length);
  check('C5 no probe / smoke rows (they would survive COMMIT)', !/INSERT INTO/i.test(migCode));
  check('C6 staff advances capped and status-checked', /amount_rs <= 200000/.test(mig) && /APPROVED_TO_DEDUCT/.test(mig));

  // ------------------------------------------------------------------ D. routes ----
  console.log('D. Routes (in-memory, no database)');
  let express = null;
  try { express = require(path.join(PORTAL, 'node_modules', 'express')); } catch (_e) { express = null; }
  if (!express) { check('D0 express available', false); } else {
    const app = express();
    app.use(express.json());
    app.use((req, _res, next) => { const e = req.headers['x-test-email']; if (e) req.samyakVerifiedEmail = String(e); next(); });
    const stubV700 = { classifyViewerAccessV700: (eff) => ({ isPartner: /partner/.test(eff), isArpita: /arpita/.test(eff), isAccounts: /accounts/.test(eff), isSubAdmin: /meghna|monika|subadmin/.test(eff), isHr: /hr\b|rakesh/.test(eff), role: 'staff', displayName: eff.split(AT)[0] }) };
    app.use(RE.createKanhaPartnerLockV12165({ samyakV700: stubV700 }));
    app.use(RE.createKitVoucherGuardV12165({ getPool: () => null, samyakV700: stubV700 }));
    RE.mountV12165Routes(app, { getPool: () => null, samyakV700: stubV700 });
    app.post('/api/kanha/chat', (_req, res) => res.json({ ok: true, reply: 'stub' }));
    app.post('/api/v735/forms/submit', (_req, res) => res.json({ ok: true, stub: true }));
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
    const routes = [['POST', '/api/v12165/validate/ADMISSION'], ['POST', '/api/v12165/friction'], ['GET', '/api/v12165/friction/top'], ['GET', '/api/v12165/kanha/scope'], ['POST', '/api/v12165/kanha/log-ticket'],
      ['GET', '/api/v12165/voice/desks'], ['POST', '/api/v12165/tickets/TKT-2026-1/escalate'], ['POST', '/api/v12165/tickets/TKT-2026-1/triage'], ['GET', '/api/v12165/hiring/performance'],
      ['POST', '/api/v12165/hiring/F-1/joined'], ['PATCH', '/api/v12165/hiring/F-1/recruiter'], ['GET', '/api/v12165/hr/advances'], ['POST', '/api/v12165/hr/advances'], ['POST', '/api/v12165/hr/advances/ADV-1/action'],
      ['POST', '/api/v12165/hr/extra-day'], ['GET', '/api/v12165/settings/festival-holidays'], ['POST', '/api/v12165/settings/festival-holidays'], ['POST', '/api/v12165/hr/staff-exit'], ['POST', '/api/v12165/hr/dob-sync'],
      ['GET', '/api/v12165/rules/student/2612-26420'], ['GET', '/api/v12165/watchdog'], ['POST', '/api/v12165/admin/watchdog/run'], ['POST', '/api/v12165/admin/release/run'], ['GET', '/api/v12165/anything-else']];
    const so = [];
    for (const [m, p] of routes) { const r = await call(m, p, null, m === 'GET' ? null : {}); if (r.status !== 401) so.push(`${m} ${p} → ${r.status}`); }
    check('D1 every /api/v12165 path answers 401 when signed out (incl. unknown paths)', so.length === 0, so.join(' | '));
    const partnerBlocked = routes.filter(([, p]) => !/validate|friction$/.test(p) && !/anything-else/.test(p));
    const pr = [];
    for (const [m, p] of partnerBlocked) { const r = await call(m, p, 'partner' + AT + 'x.in', m === 'GET' ? null : {}); if (r.status !== 403) pr.push(`${m} ${p} → ${r.status}`); }
    check('D2 partners get 403 on the copilot, HR, hiring, tickets, watchdog and release routes', pr.length === 0, pr.join(' | '));
    const pv = await call('POST', '/api/v12165/validate/ADMISSION', 'partner' + AT + 'x.in', { studentName: 'Ram Kumar', mobile: '98' });
    check('D3 live form hints work for everyone who fills forms (partner 200, issues listed)', pv.status === 200 && pv.j.ok === false && pv.j.issues.length > 0);
    const kp = await call('POST', '/api/kanha/chat', 'partner' + AT + 'x.in', { question: 'hi' });
    const ks = await call('POST', '/api/kanha/chat', 'staff' + AT + 'x.in', { question: 'hi' });
    check('D4 Ask Kanha: partner 403, staff passes', kp.status === 403 && ks.status === 200, `${kp.status}/${ks.status}`);
    const sub = 'monika' + AT + 'x.in';
    const rr1 = await call('POST', '/api/v12165/admin/release/run', sub, { mode: 'APPLY', confirm: 'COMMIT' });
    const rr2 = await call('POST', '/api/v12165/admin/release/run', CMD, { mode: 'APPLY' });
    check('D5 release run is CMD only; APPLY needs the typed COMMIT', rr1.status === 403 && (rr2.status === 400 || rr2.status === 503), `${rr1.status}/${rr2.status}`);
    const wd = await call('POST', '/api/v12165/admin/watchdog/run', sub, {});
    check('D6 watchdog "Run now" is CMD only', wd.status === 403);
    const es = await call('POST', '/api/v12165/tickets/TKT-2026-1/escalate', 'counselor' + AT + 'x.in', {});
    check('D7 Daytime Blocker: an ordinary staff login gets 403', es.status === 403);
    const ex = await call('POST', '/api/v12165/hr/staff-exit', 'counselor' + AT + 'x.in', { email: 'a' + AT + 'x.in' });
    check('D8 staff exit: only HR / Sub-Admins / CMD', ex.status === 403);
    const dob = await call('POST', '/api/v12165/hr/dob-sync', sub, { rows: [] });
    check('D9 DOB sync: Rakesh / CMD only (Monika 403)', dob.status === 403);
    const kv = await call('POST', '/api/v735/forms/submit', 'staff' + AT + 'x.in', { formType: 'BOOK_KIT_ISSUE', payload: { enrolmentId: '2612-1' } });
    check('D10 kit / voucher stop never blocks when the database is not reachable (flag, never hold)', kv.status === 200 && kv.j.stub === true);
    srv.close();
  }

  console.log(`\nGate 184: ${pass} passed, ${fail} failed`);
  if (fail) { console.log('FAILED: ' + failures.join(' | ')); process.exitCode = 1; }
  setTimeout(() => process.exit(process.exitCode || 0), 50).unref();
})().catch((e) => { console.log('Gate 184 crashed', e && e.stack); process.exit(1); });
