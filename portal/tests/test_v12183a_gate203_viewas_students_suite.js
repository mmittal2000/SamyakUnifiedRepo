'use strict';
/**
 * Gate 203 — v12.1.83a Partner Support students + hidden-tab notice (pure checks, no DB, no network).
 *   TKT-2026-1246  Priyanka (Franchise support-only) saw 0 students on Students → Counselor Desk: the v12.1.74 privacy
 *                  lock dropped every student record for the whole Franchise team.
 *   TKT-2026-1222  same cause: certificate items lost their student details.
 *   CMD 19-Dec-2026 ("Yes, partner branches"): Partner Support sees students of partner branches only — never
 *                  Brand-Owned, Arpita JV or Mamta's group; other Franchise-team logins keep the 18-Dec lock;
 *                  View-As stays CMD-only.
 *   A  classifier (v700)          B  privacy-lock scrub (v12174)      C  HTTP through the real scrub middleware
 *   D  client hidden-tab notice   E  safety
 * Run: node portal/tests/test_v12183a_gate203_viewas_students_suite.js
 */
process.env.NODE_ENV = 'test';
process.env.SAMYAK_V12148_WORKER = '0';
delete process.env.SAMYAK_V12174_PRIVACY_LOCK; // lock ON (default)
const fs = require('fs');
const path = require('path');
const http = require('http');
const { execFileSync } = require('child_process');
const express = require('../node_modules/express');

const ROOT = path.join(__dirname, '..');
const REPO = path.join(ROOT, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

let pass = 0; let fail = 0; const failed = [];
function check(name, ok, info) { if (ok) { pass++; console.log('  ✅', name); } else { fail++; failed.push(name); console.log('  ❌', name, info ? '— ' + info : ''); } }

const PRIYANKA = 'priyankajoshi.samyak@gmail.com';
const DEV = 'rathoredev136@gmail.com';
const GIRISH = 'ggoyal75top@gmail.com';
const PADHAR = 'HP - Mandi - Padhar';
const BO = 'RJ - Jaipur - C Scheme';          // Brand-Owned (Branch Master)
const ARPITA = 'DL - Delhi - Dwarka';          // Arpita JV
const MAMTA = 'RJ - Sikar - Piprali Road';     // Mamta's owner group (franchise, own wall)
const UNKNOWN = 'MH - Mumbai - Andheri';       // not in the Branch Master → fail-closed

const stu = (id, name, branch, extra) => Object.assign({ enrolmentId: id, studentName: name, branch }, extra || {});

(async () => {
  const bm = require('../server/samyak_v12163_branch_master');
  await bm.whenLoadedV12163(3000);
  const v7 = require('../server/samyak_v700_apple_os_engine');
  const pl = require('../server/samyak_v12174_privacy_lock_engine');
  const CMD = (() => { try { return bm.cmdEmailV12163(); } catch (_e) { return 'mmittal2000@gmail.com'; } })();
  const cls = (em) => v7.classifyViewerAccessV700(em, '', em);

  // ---------------------------------------------------------------- A
  console.log('A. Classifier (v700)');
  const pri = cls(PRIYANKA);
  const dev = cls(DEV);
  const gir = cls(GIRISH);
  const cmd = cls(CMD);
  const list = pri.partnerStudentBranchesV12183 || [];
  check('A0 Branch Master knows the test centres (Padhar FRANCHISE, C Scheme BO, Dwarka Arpita, Sikar Mamta)',
    bm.ownershipTypeForV12177(PADHAR) === 'FRANCHISE' && bm.isBrandOwnedV12163(BO) && bm.isArpitaJvV12163(ARPITA) && bm.isMamtaGroupV12177(MAMTA));
  check('A1 Priyanka is Franchise support-only and partner-scoped', pri.isFranchiseTeam && pri.isFranchiseSupportOnly && pri.isFranchisePartnerScoped && !pri.canViewAllBranches);
  check('A2 Priyanka canSeePartnerStudentsV12183 with Padhar in her student branches', pri.canSeePartnerStudentsV12183 === true && list.includes(PADHAR), list.length);
  check('A3 her student branches: only Branch Master FRANCHISE, none Brand-Owned / HO / Arpita / Mamta',
    list.length > 50 && list.every((b) => bm.ownershipTypeForV12177(b) === 'FRANCHISE' && !bm.isBrandOwnedOrHoV12163(b) && !bm.isArpitaJvV12163(b) && !bm.isMamtaGroupV12177(b)));
  check('A4 Brand-Owned, Arpita, Mamta and unknown centres are not student branches', ![BO, ARPITA, MAMTA, UNKNOWN].some((b) => list.includes(b)));
  check('A5 Priyanka gets the STUDENTS tab back, Leads stay off', pri.allowedTabs.includes('STUDENTS') && !pri.allowedTabs.includes('LEADS') && pri.canSeeStudentLeads === false);
  check('A6 Dev (Franchise BDM) keeps the 18-Dec lock: no STUDENTS tab, no partner students', !dev.allowedTabs.includes('STUDENTS') && !dev.canSeePartnerStudentsV12183 && (dev.partnerStudentBranchesV12183 || []).length === 0);
  check('A7 Girish (Franchise head) keeps the 18-Dec lock too', !gir.allowedTabs.includes('STUDENTS') && !gir.canSeePartnerStudentsV12183);
  check('A8 partner-scoped branch list no longer carries live Brand-Owned centres (Priyanka, Dev, Girish)',
    [pri, dev, gir].every((v) => v.allowedBranches.length > 50 && !v.allowedBranches.some((b) => bm.isBrandOwnedV12163(b) || bm.isArpitaJvV12163(b))));
  check('A9 CMD unchanged: all branches, Students + Leads, not a partner-support viewer', cmd.canViewAllBranches && cmd.allowedTabs.includes('STUDENTS') && cmd.allowedTabs.includes('LEADS') && !cmd.canSeePartnerStudentsV12183);
  check('A10 helper fail-closed: empty / unknown input → empty list', v7.partnerSupportStudentBranchesV12183([]).length === 0 && v7.partnerSupportStudentBranchesV12183([UNKNOWN, BO, ARPITA, MAMTA]).length === 0 && v7.partnerSupportStudentBranchesV12183([PADHAR, PADHAR]).length === 1);
  // View-As stays CMD-only: Priyanka asking to act as the Padhar partner login stays herself.
  const seed = require('../server/seed_portal_access_and_staff_v445.json');
  const padharLogin = ((seed.users || []).find((u) => /karishma thakur/i.test(u.staffName || '') && /padhar/i.test(JSON.stringify(u.allowedBranches || u.branches || ''))) || {}).email || '';
  const asPadhar = padharLogin ? v7.classifyViewerAccessV700(padharLogin, '', PRIYANKA) : null;
  check('A11 View-As stays CMD-only (Priyanka → Padhar partner login resolves to Priyanka)', Boolean(asPadhar) && asPadhar.email === PRIYANKA && asPadhar.canUseViewAs === false && asPadhar.isPreviewingRole === false);

  // ---------------------------------------------------------------- B
  console.log('B. Privacy-lock scrub (v12174)');
  const sPri = pl.roleScopeForViewerV12174(pri);
  const sDev = pl.roleScopeForViewerV12174(dev);
  check('B1 Priyanka scope: student-scoped, students not dropped, student leads still dropped, HO words still rewritten',
    sPri && sPri.studentScoped === true && sPri.dropStudents === false && sPri.dropStudentLeads === true && sPri.words === true);
  check('B2 Dev scope: dropStudents (18-Dec lock unchanged)', sDev && sDev.dropStudents === true && !sDev.studentScoped);
  check('B3 CMD: full view (no scope)', pl.roleScopeForViewerV12174(cmd) === null);
  const rows = [stu('1', 'Padhar A', PADHAR), stu('2', 'Padhar code', 'HP_MANDI_PADHAR'), stu('3', 'BO', BO), stu('4', 'Arpita', ARPITA), stu('5', 'Mamta', MAMTA), stu('6', 'Unknown', UNKNOWN), stu('7', 'Ajmer VN', 'RJ - Ajmer - Vaishali Nagar')];
  const keptPri = pl.scrubRoleDataV12174({ rows }, sPri, '/api/v80/student-desks').out.rows.map((r) => r.enrolmentId);
  check('B4 Priyanka sees the Padhar rows (label and code)', keptPri.includes('1') && keptPri.includes('2'), keptPri.join(','));
  check('B5 Priyanka sees 0 Brand-Owned / Arpita / Mamta / unknown rows', !['3', '4', '5', '6'].some((x) => keptPri.includes(x)), keptPri.join(','));
  check('B6 area alone never matches (Ajmer Vaishali Nagar is not a partner student branch unless listed)', keptPri.includes('7') === list.includes('RJ - Ajmer - Vaishali Nagar'));
  check('B7 Dev sees 0 student rows', pl.scrubRoleDataV12174({ rows }, sDev, '/api/v80/student-desks').out.rows.length === 0);
  const cert = { certId: 'C-1', enrolmentId: '2612-1', studentName: 'Padhar Student', studentGmail: 'x@y.z', courseName: 'Tally', branch: PADHAR, totalFeeRs: 9000, paidFeeRs: 9000 };
  const certOut = pl.scrubRoleDataV12174({ ok: true, queue: [cert, Object.assign({}, cert, { certId: 'C-2', branch: BO })] }, sPri, '/api/v1215/certificates/queue').out;
  check('B8 certificate item for a partner student keeps its student details for Priyanka (TKT-2026-1222)', certOut.queue.length === 1 && certOut.queue[0].studentName === 'Padhar Student' && certOut.queue[0].enrolmentId === '2612-1' && certOut.queue[0].courseName === 'Tally');
  check('B9 certificate items are still dropped for Dev', pl.scrubRoleDataV12174({ queue: [cert] }, sDev, '/api/v1215/certificates/queue').out.queue.length === 0);
  const leadOut = pl.scrubRoleDataV12174({ leads: [{ leadId: 'L1', name: 'Lead', phone: '9', branch: PADHAR }] }, sPri, '/api/v70/leads').out;
  check('B10 student leads stay dropped for Priyanka', leadOut.leads.length === 0);
  const piece = { fees: [{ enrolmentId: '2612-1', studentName: 'Padhar Student', amountRs: 100 }] };
  check('B11 a branch-less student piece is kept when the answer has no out-of-scope student',
    pl.scrubRoleDataV12174(Object.assign({ students: [stu('1', 'A', PADHAR)] }, piece), sPri, '/api/x').out.fees.length === 1);
  check('B12 …and dropped (fail-closed) when the same answer carried an out-of-scope student',
    pl.scrubRoleDataV12174(Object.assign({ students: [stu('9', 'M', MAMTA)] }, piece), sPri, '/api/x').out.fees.length === 0);
  const oneOut = pl.scrubRoleDataV12174({ ok: true, student: stu('9', 'BO student', BO), fees: piece.fees }, sPri, '/api/v1215/student360/9/summary').out;
  const oneIn = pl.scrubRoleDataV12174({ ok: true, student: stu('1', 'Padhar student', PADHAR), fees: piece.fees }, sPri, '/api/v1215/student360/1/summary').out;
  check('B13 a single Brand-Owned student (360) is refused for Priyanka; a Padhar 360 passes whole',
    oneOut.ok === false && oneOut.code === 'PARTNER_STUDENT_SCOPE_V12183' && !JSON.stringify(oneOut).includes('BO student') && oneIn.student.studentName === 'Padhar student' && oneIn.fees.length === 1);
  const emptyScope = pl.roleScopeForViewerV12174(Object.assign({}, pri, { partnerStudentBranchesV12183: [] }));
  const noFlag = pl.roleScopeForViewerV12174(Object.assign({}, pri, { canSeePartnerStudentsV12183: false }));
  check('B14 fail-closed: empty student branch list (or no flag) → students dropped as before', emptyScope.dropStudents === true && !emptyScope.studentScoped && noFlag.dropStudents === true);
  const words = pl.scrubRoleDataV12174({ rows: [stu('1', 'A', PADHAR, { note: 'Brand-Owned partner centre data' })] }, sPri, '/api/x').out.rows[0].note;
  check('B15 HO-internal words stay hidden from Priyanka', !/brand[\s-]+owned/i.test(words), words);
  const before = JSON.stringify(rows);
  pl.scrubRoleDataV12174({ rows }, sPri, '/api/x');
  check('B16 copy-on-write: the route\'s own object is never changed', JSON.stringify(rows) === before);

  // ---------------------------------------------------------------- C
  console.log('C. HTTP through the real scrub middleware');
  {
    const app = express();
    app.use((req, _res, next) => { req.samyakVerifiedEmail = String(req.headers['x-test-login'] || ''); next(); });
    app.use(pl.createRoleDataScrubMiddlewareV12174({ samyakV700: v7 }));
    app.get('/api/v80/student-desks', (_req, res) => res.json({ ok: true, totalMatched: rows.length, rows }));
    app.get('/api/v1215/certificates/queue', (_req, res) => res.json({ ok: true, queue: [cert] }));
    const srv = await new Promise((r) => { const s = app.listen(0, '127.0.0.1', () => r(s)); });
    const port = srv.address().port;
    const get = (p, who) => new Promise((resolve, reject) => {
      http.get({ host: '127.0.0.1', port, path: p, headers: { 'x-test-login': who } }, (res) => {
        let b = ''; res.on('data', (d) => { b += d; }); res.on('end', () => { try { resolve(JSON.parse(b)); } catch (e) { reject(e); } });
      }).on('error', reject);
    });
    const pDesk = await get('/api/v80/student-desks', PRIYANKA);
    const dDesk = await get('/api/v80/student-desks', DEV);
    const cDesk = await get('/api/v80/student-desks', CMD);
    const pCert = await get('/api/v1215/certificates/queue', PRIYANKA);
    srv.close();
    const pIds = (pDesk.rows || []).map((r) => r.enrolmentId);
    check('C1 Counselor Desk as Priyanka: Padhar rows, no Brand-Owned / Arpita / Mamta rows', pIds.includes('1') && pIds.includes('2') && !['3', '4', '5', '6'].some((x) => pIds.includes(x)), pIds.join(','));
    check('C2 Counselor Desk as Dev: 0 rows', Array.isArray(dDesk.rows) && dDesk.rows.length === 0);
    check('C3 Counselor Desk as CMD: every row', Array.isArray(cDesk.rows) && cDesk.rows.length === rows.length);
    check('C4 certificate queue as Priyanka keeps student details', pCert.queue && pCert.queue.length === 1 && pCert.queue[0].studentName === 'Padhar Student');
  }

  // ---------------------------------------------------------------- D
  console.log('D. Client hidden-tab notice');
  {
    const src = read('client-src/v700-apple-os/01-core-dock-os-v700.js');
    const m = src.match(/\/\/ ==== v12\.1\.83a TAB_GUARD_V12183 BEGIN[^\n]*\n([\s\S]*?)\/\/ ==== v12\.1\.83a TAB_GUARD_V12183 END ====/);
    check('D0 guard block present in the v700 source', Boolean(m));
    const G = m ? new Function(m[1] + '\nreturn { decide: tabGuardDecisionV12183, notice: tabGuardNoticeHtmlV12183 };')() : null;
    const dec = (v, t, s, o) => (G ? G.decide(v, t, s, o) : { blocked: null });
    const menuDev = ['FRANCHISE', 'PARTNERS', 'COURSES_FEES', 'ALUMNI_PLACEMENTS', 'ACADEMIC_QA', 'HELP_UNIFIED'];
    const canon = ['HOME', 'LEADS', 'STUDENTS', 'FRANCHISE', 'ACCOUNTS', 'HR', 'HIRING', 'FACULTY_LMS', 'OPERATIONS', 'INFRA', 'PROJECTS', 'DM', 'TASKS', 'HISAB', 'ADMIN'];
    check('D1 Dev on #/students/counselor_desk → notice', dec(dev, 'STUDENTS', 'COUNSELOR_DESK', { canonicalTabIds: canon, menuIds: menuDev }).blocked === true);
    check('D2 Dev on #/students/default → notice', dec(dev, 'STUDENTS', 'DEFAULT', { canonicalTabIds: canon, menuIds: menuDev }).blocked === true);
    check('D3 Priyanka (Students in allowedTabs) → screen draws', dec(pri, 'STUDENTS', 'COUNSELOR_DESK', { canonicalTabIds: canon, menuIds: menuDev }).blocked === false);
    check('D4 CMD never guarded (also in View-As preview)', dec(cmd, 'ADMIN', 'USERS', { menuIds: [] }).blocked === false && dec(Object.assign({}, dev, { isRealAuthCmd: true }), 'STUDENTS', 'COUNSELOR_DESK', { menuIds: [] }).blocked === false);
    check('D5 fail-open: no viewer / missing / empty allowedTabs', dec(null, 'STUDENTS', '', { menuIds: [] }).blocked === false && dec({}, 'STUDENTS', '', { menuIds: [] }).blocked === false && dec({ allowedTabs: [] }, 'STUDENTS', '', { menuIds: [] }).blocked === false);
    check('D6 fail-open: role menu not computed yet', dec(dev, 'STUDENTS', 'COUNSELOR_DESK', {}).blocked === false);
    check('D7 Home and non-canonical ids (PARTNERS, VOICE_AI, EOD) never guarded', ['HOME', 'PARTNERS', 'VOICE_AI', 'EOD'].every((t) => dec(dev, t, '', { canonicalTabIds: canon, menuIds: [] }).blocked === false));
    check('D8 catalog pages stay reachable (All Forms, Courses & Fees)', ['ALL_FORMS', 'FEES', 'COURSES_FEES'].every((s) => dec(dev, 'STUDENTS', s, { canonicalTabIds: canon, menuIds: [] }).blocked === false));
    check('D9 a page the role\'s own Menu opens stays reachable (Certificates & Placements → Students/Alumni)', dec(dev, 'STUDENTS', 'ALUMNI', { canonicalTabIds: canon, menuIds: menuDev }).blocked === false && dec(dev, 'STUDENTS', 'ALUMNI', { canonicalTabIds: canon, menuIds: [] }).blocked === true);
    check('D10 a whole tab offered by the Menu stays reachable (e.g. Accounts → HR tile)', dec({ allowedTabs: ['HOME', 'ACCOUNTS'] }, 'HR', 'LEAVES', { canonicalTabIds: canon, menuIds: ['HR'] }).blocked === false);
    check('D11 roles whose allowedTabs include the tab are never affected', canon.every((t) => dec(cmd, t, 'X', { canonicalTabIds: canon, menuIds: [] }).blocked === false) && dec(cls(PRIYANKA), 'FRANCHISE', 'X', { canonicalTabIds: canon, menuIds: [] }).blocked === false);
    const html = G ? G.notice('STUDENTS') : '';
    check('D12 notice text + Back to Home button', /Yeh screen aapke role mein nahi hai/.test(html) && /This screen \(students\) is not part of your role/.test(html) && /Need it\? Ask HO \/ CMD\./.test(html) && /data-v12183-tab-guard-home="1"[^>]*navV700\(\\?'HOME\\?'\)/.test(html));
    check('D13 notice escapes the tab id', G ? !/<script/i.test(G.notice('<script>x</script>')) : false);
    check('D14 renderActiveStage checks the guard before any stage renderer (no data calls)', /const runStageRendererInto = async \(targetEl\) => \{\s*\/\/ v12\.1\.83a[^\n]*\n\s*if \(tabGuardForStateV12183\(t, curSub\)\.blocked\) \{\s*targetEl\.innerHTML = tabGuardNoticeHtmlV12183\(t\);\s*return;\s*\}\s*if \(t === 'HOME'\)/.test(src));
    check('D15 boot students prefetch skipped when allowedTabs leaves Students out', /bootTabsV12183\.length && bootTabsV12183\.indexOf\('STUDENTS'\) < 0 && !bootV1058\.isEffectiveCmd && !bootV1058\.isRealAuthCmd\)\) void apiGet\(\s*'\/api\/v70\/students\?/.test(src));
    const built = read('public/portal-cdn/v260/samyak-v700-apple-os.js');
    check('D16 built v700 bundle carries the guard', built.includes('TAB_GUARD_V12183 BEGIN') && built.includes('window.SamyakTabGuardV12183'));
    const nav = read('public/portal-cdn/v260/samyak-v1137-instant-nav-perf.js');
    const sub = read('public/portal-cdn/v260/samyak-v12111-subtab-isolation-polish.js');
    check('D17 idle Students prewarm off and no sub-tab bar on the notice', /t === 'STUDENTS' && !isRealCmdNotViewAs && Array\.isArray\(v\.allowedTabs\) && v\.allowedTabs\.length && v\.allowedTabs\.indexOf\('STUDENTS'\) < 0\) return false;/.test(nav) && sub.includes("if (activePanel.querySelector('[data-v12183-tab-guard]')) return;"));
    const man = JSON.parse(read('public/portal-cdn/v260/samyak-bundles-v12154.json'));
    const bootTxt = (() => { try { return read(path.join('public/portal-cdn/v260', String(man.boot.file))); } catch (_e) { return ''; } })();
    check('D18 boot bundle rebuilt with both client changes', bootTxt.includes('[data-v12183-tab-guard]') && /allowedTabs\.indexOf\("STUDENTS"\)<0/.test(bootTxt));
  }

  // ---------------------------------------------------------------- E
  console.log('E. Safety');
  {
    const BASE = (() => { for (const ref of ['origin/main', 'main']) { try { return execFileSync('git', ['merge-base', 'HEAD', ref], { cwd: REPO, encoding: 'utf8' }).trim(); } catch (_e) { /* next */ } } return ''; })();
    const FILES = ['portal/server/samyak_v700_apple_os_engine.js', 'portal/server/samyak_v12174_privacy_lock_engine.js', 'portal/client-src/v700-apple-os/01-core-dock-os-v700.js', 'portal/public/portal-cdn/v260/samyak-v1137-instant-nav-perf.js', 'portal/public/portal-cdn/v260/samyak-v12111-subtab-isolation-polish.js'];
    const added = (() => { try { return execFileSync('git', ['diff', BASE, '--', ...FILES], { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').filter((l) => l.startsWith('+') && !l.startsWith('+++')).join('\n'); } catch (_e) { return ''; } })();
    check('E1 no DB write added', Boolean(BASE) && !/\b(INSERT INTO|UPDATE\s+[a-z_0-9]+\s+SET|DELETE\s+FROM)\b/i.test(added));
    const names = (() => { try { return execFileSync('git', ['diff', '--name-only', BASE, '--'], { cwd: REPO, encoding: 'utf8' }); } catch (_e) { return ''; } })();
    check('E2 no gas/ file and no money / ledger / Branch Master file changed', !/^(portal\/)?gas\//m.test(names) && !/portal\/server\/(samyak_v800_|samyak_v12119_|samyak_v12143b_|samyak_v12163_|samyak_v12164_|samyak_v670_)/m.test(names));
    check('E3 digital fee receipt pause untouched; View-As rule untouched', !/SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED/.test(added) && !/canUseViewAs\s*=/.test(added));
    check('E4 kill switch kept: SAMYAK_V12174_PRIVACY_LOCK=0 still turns the whole lock off', /function privacyLockOnV12174\(\) \{ return process\.env\.SAMYAK_V12174_PRIVACY_LOCK !== '0'; \}/.test(read('server/samyak_v12174_privacy_lock_engine.js')));
  }

  console.log(`\nGate 203: ${pass} passed, ${fail} failed${fail ? ' — ' + failed.join(' | ') : ''}`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('Gate 203 crashed:', e && e.stack); process.exit(1); });
