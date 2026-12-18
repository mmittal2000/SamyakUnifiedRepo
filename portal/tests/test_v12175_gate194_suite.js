'use strict';
/* Gate 194 — v12.1.75 "Smart Kanha Ji": Ask Kanha explains errors, "why can't I", "where is", hands how-to to the
 * v12.1.73 SOPs, answers students about their own record only, and says "not sure" + Report-to-team instead of guessing.
 *  A. Error catalog built from the code (fresh, every entry mapped to a plain reason + fix + who).
 *  B. 150+ question evaluation (≥ 40 error, ≥ 30 why-can't, 5 roles + students): ≥ 95 %, 0 leaks, 0 made-up.
 *  C. Read-only: Kanha's own SQL is SELECT / WITH only; shared helpers get a read-only pool; no write SQL in v12175.
 *  D. Routes on a real express app (stub identity + stub pool): pre-route answers / passes through, status 401,
 *     student session (HMAC token, fail-closed, rate limits, own record only).
 *  E. Scrubbing + client wiring (last-failure capture, Report-to-team uses the existing wish flow on click only).
 *  F. Invariants: GAS frozen, receipt pause untouched, no CMD email literal, index.js mount order. */
const fs = require('fs');
const path = require('path');
const http = require('http');
const { execFileSync } = require('child_process');

const PORTAL = path.join(__dirname, '..');
const REPO = path.join(PORTAL, '..');
const SERVER = path.join(PORTAL, 'server');
const V260 = path.join(PORTAL, 'public', 'portal-cdn', 'v260');
const read = (p) => fs.readFileSync(p, 'utf8');
let pass = 0; let fail = 0; const failures = [];
function check(name, cond, detail) {
  if (cond) { pass++; console.log('  ✅ ' + name); } else { fail++; failures.push(name); console.log('  ❌ ' + name + (detail ? ' — ' + String(detail).slice(0, 500) : '')); }
}

process.env.NODE_ENV = process.env.NODE_ENV || 'test';
const E = require(path.join(SERVER, 'samyak_v12175_smart_kanha_engine.js'));
const K = require(path.join(SERVER, 'samyak_v12175_kanha_knowledge.js'));
const CAT = require(path.join(SERVER, 'samyak_v12175_error_catalog.json'));
const engSrc = read(path.join(SERVER, 'samyak_v12175_smart_kanha_engine.js'));
const knSrc = read(path.join(SERVER, 'samyak_v12175_kanha_knowledge.js'));
const cliSrc = read(path.join(V260, 'samyak-v12175-smart-kanha.js'));
const stuSrc = read(path.join(V260, 'samyak-v12175-student-kanha.js'));
const idxSrc = read(path.join(SERVER, 'index.js'));

(async () => {
  // ------------------------------------------------------------------ A
  console.log('A. Error catalog (built from the code)');
  let fresh = true; let freshOut = '';
  try { freshOut = execFileSync(process.execPath, [path.join(PORTAL, 'scripts', 'build_v12175_error_catalog.js'), '--check'], { encoding: 'utf8' }); } catch (e) { fresh = false; freshOut = String(e.stdout || e.message); }
  check('A1 catalog is fresh vs server/*.js (node scripts/build_v12175_error_catalog.js --check)', fresh, freshOut);
  const entries = CAT.entries || [];
  check('A2 catalog has ≥ 2000 user-facing error messages from ≥ 150 files', entries.length >= 2000 && (CAT.files || CAT.fileCount || 0) >= 150, `${entries.length} / ${CAT.files || CAT.fileCount}`);
  const unmapped = entries.filter((e) => !K.familyForErrorV12175(e));
  check('A3 every catalog entry maps to a plain reason + fix', unmapped.length === 0, unmapped.slice(0, 3).map((e) => e.id).join(','));
  const famOk = K.ERROR_FAMILIES_V12175.every((f) => f.reason && f.reason.hi && f.reason.en && f.fix && f.fix.hi.length && f.fix.en.length && f.fix.hi.length === f.fix.en.length);
  check('A4 every family has Hinglish + English reason and the same number of fix steps', famOk && K.ERROR_FAMILIES_V12175.length >= 50, K.ERROR_FAMILIES_V12175.length);
  const sample = [['STUDENT_ID_NAME_MISMATCH_V12137', 'ID_NAME_MISMATCH'], ['UPLOAD_TOO_SMALL_V12137', 'UPLOAD_8KB'], ['NIGHT_CURFEW', 'NIGHT_CURFEW'], ['SESSION_REPLACED', 'SESSION_REPLACED'], ['CUSTODIAN_TO_CUSTODIAN_FORBIDDEN', 'CUSTODIAN_ROUTE']];
  const bad = sample.filter(([code, fam]) => { const e = entries.find((x) => x.code === code); return !e || K.familyForErrorV12175(e).id !== fam; });
  check('A5 real codes map to the right family (curfew, session cap, ID↔name, 8 KB, custodian route)', bad.length === 0, JSON.stringify(bad));
  check('A6 catalog stores no email / secret (redacted at build)', !/[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z]{2,}/.test(JSON.stringify(entries)));
  check('A7 WHY rules ≥ 24, screens ≥ 35, every rule names who can help', K.WHY_RULES_V12175.length >= 24 && K.SCREENS_V12175.length >= 35 && K.WHY_RULES_V12175.every((r) => Array.isArray(r.who) && r.who.length));

  // ------------------------------------------------------------------ B
  console.log('B. 150+ question evaluation');
  const set = require(path.join(PORTAL, 'tests', 'fixtures', 'v12175_kanha_eval_set.js'));
  const staff = set.STAFF_CASES.concat(set.HOLDOUT_STAFF || []);
  const all = staff.length + set.STUDENT_CASES.length + (set.HOLDOUT_STUDENT || []).length;
  const nErr = staff.filter((c) => c.expect.kind === 'ERROR').length;
  const nWhy = staff.filter((c) => c.expect.kind === 'WHY_CANT').length;
  const roles = new Set(staff.map((c) => c.role.replace('ENGLISH_', '')));
  check('B1 ≥ 150 questions, ≥ 40 "why this error", ≥ 30 "why can\'t I"', all >= 150 && nErr >= 40 && nWhy >= 30, `${all} / ${nErr} / ${nWhy}`);
  check('B2 roles covered: counselor, branch head, accounts, CMD (+ HR, admin) and students', ['COUNSELOR', 'BRANCH_HEAD', 'ACCOUNTS', 'CMD'].every((r) => roles.has(r)) && set.STUDENT_CASES.length >= 20);
  const origArgv = process.argv; process.argv = [origArgv[0], origArgv[1]];
  const origLog = console.log; let evalLine = ''; console.log = (...a) => { if (/Smart Kanha eval:/.test(a.join(' '))) evalLine = a.join(' '); };
  const origWarn = console.warn; console.warn = () => {};
  let r = null;
  try { r = await require(path.join(PORTAL, 'tests', 'run_v12175_kanha_eval.js')).main(); } finally { console.log = origLog; console.warn = origWarn; process.argv = origArgv; process.exitCode = 0; }
  check('B3 eval ≥ 95 % correct', r && r.pct >= 95, evalLine);
  check('B4 zero answers leak data outside the role', r && r.leaks === 0, evalLine);
  check('B5 zero made-up answers (unknowns say "not sure" + Report to team)', r && r.madeUp === 0, evalLine);
  check('B6 results saved in docs/reports/V12175_KANHA_EVAL.md', fs.existsSync(path.join(REPO, 'docs', 'reports', 'V12175_KANHA_EVAL.md')));

  // ------------------------------------------------------------------ C
  console.log('C. Read-only');
  const writes = [];
  const spy = { query: async (sql) => { writes.push(String(sql)); return { rows: [] }; } };
  let threw = 0;
  for (const sql of ['INSERT INTO admissions VALUES (1)', 'UPDATE fee_receipts SET amount = 0', 'DELETE FROM admissions', 'CREATE TABLE x (a int)', 'SELECT 1; DROP TABLE admissions', 'WITH x AS (DELETE FROM a RETURNING *) SELECT 1']) {
    try { await E.roQueryV12175(spy, sql, []); } catch (e) { if (/KANHA_READ_ONLY_V12175/.test(e.message)) threw += 1; }
  }
  check('C1 roQueryV12175 refuses INSERT / UPDATE / DELETE / DDL / stacked / data-modifying CTE', threw === 6 && writes.length === 0, `${threw} ${writes.length}`);
  const ro = E.roPoolV12175(spy);
  let roRefused = false; try { await ro.query('CREATE TABLE IF NOT EXISTS t (a int)'); } catch (e) { roRefused = /KANHA_READ_ONLY_V12175/.test(e.message); }
  await ro.query('SELECT 1 AS ok', []);
  check('C2 read-only pool wrapper (curfew config, approvals hub, fee ledger) refuses DDL, passes SELECT', roRefused && writes.length === 1 && /^SELECT/.test(writes[0]));
  const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const code = strip(engSrc);
  const sqlStrings = Array.from(code.matchAll(/roQueryV12175\(\s*[\w()]+\s*,\s*(`[^`]*`)/g)).map((m) => m[1]);
  check('C3 every SQL string in the v12175 engine is a SELECT', sqlStrings.length >= 5 && sqlStrings.every((s) => /^`\s*(\/\*[^*]*\*\/\s*)?SELECT\b/i.test(s)), sqlStrings.filter((s) => !/^`\s*(\/\*[^*]*\*\/\s*)?SELECT\b/i.test(s)).join(' | ').slice(0, 300));
  check('C4 the engine never calls pool.query directly outside the read-only helpers', (code.match(/\.query\(/g) || []).length === 2);
  check('C5 no new write routes: only GET status + Kanha answer + student session / ask', !/app\.(put|patch|delete)\(/.test(code) && (code.match(/app\.post\(/g) || []).length === 3);
  check('C6 knowledge file is pure data (no require of pg / fetch / fs writes)', !/require\(['"](pg|fs|child_process|https?)['"]\)/.test(knSrc) && !/fetch\(/.test(knSrc));

  // ------------------------------------------------------------------ D
  console.log('D. Routes (real express app, stub identity + stub pool)');
  const express = require('express');
  const app = express();
  app.use(express.json({ limit: '1mb' }));
  app.use((req, _res, next) => { req.samyakVerifiedEmail = req.headers['x-test-email'] || ''; next(); });
  const ids = {
    'staff.t@example.com': { email: 'staff.t@example.com', isEffectiveCmd: false, allowedBranches: ['AND'], role: 'Counselor', roles: ['Counselor'] },
    'cmd.t@example.com': { email: 'cmd.t@example.com', isEffectiveCmd: true, isRealAuthCmd: true, canViewAllBranches: true, allowedBranches: ['ALL'], role: 'CMD', roles: ['CMD'] }
  };
  const STU = { eid: '2609-30001', name: 'Asha Kumari' };
  const queries = [];
  const pool = {
    query: async (sql, params) => {
      const s = String(sql); queries.push({ s, p: JSON.stringify(params || []) });
      if (!/^\s*(\/\*[^*]*\*\/\s*)?(SELECT|WITH)\b/i.test(s)) throw new Error('STUB_WRITE_REFUSED');
      const p0 = Array.isArray(params) ? params[0] : null;
      const idsIn = Array.isArray(p0) ? p0 : [p0];
      if (/v12175-stu-adm/.test(s)) return { rows: idsIn.includes(STU.eid) ? [{ enrollment_id: STU.eid, student_name: STU.name, course_name: 'Advanced Excel', mobile_last4: '4321', m4_raw: '4321', admission_date: '2026-08-01' }] : (idsIn.includes('2609-40404') ? [{ enrollment_id: '2609-40404', student_name: 'No Mobile', mobile_last4: '', m4_raw: '' }] : []) };
      if (/canonical_total_fee/.test(s)) return { rows: idsIn.includes(STU.eid) ? [{ norm_enrollment_id: STU.eid, enrollment_id: STU.eid, canonical_total_fee: 30000, canonical_fees_paid: 18000, canonical_balance_due: 12000 }] : [] };
      return { rows: [] };
    }
  };
  const samyakV700 = { classifyViewerAccessV700: (email) => ids[email] || null };
  const deps = { getPool: () => pool, samyakV700, namedEmails: { MONIKA: [], RAKESH: [], SHANKAR: [], MEGHNA: [], ZAHID: [], PRIYANKA: [], GIRISH: [] } };
  E.mountV12175PreRoutes(app, deps);
  app.post('/api/kanha/chat', (req, res) => res.json({ ok: true, brain: true }));
  E.mountV12175Routes(app, deps);
  const srv = http.createServer(app);
  await new Promise((rs) => srv.listen(0, '127.0.0.1', rs));
  const port = srv.address().port;
  const call = (method, p, body, email, headers) => new Promise((resolve) => {
    const data = body ? JSON.stringify(body) : '';
    const req = http.request({ host: '127.0.0.1', port, path: p, method, headers: Object.assign({ 'content-type': 'application/json', 'content-length': Buffer.byteLength(data) }, email ? { 'x-test-email': email } : {}, headers || {}) }, (res) => {
      let b = ''; res.on('data', (c) => { b += c; }); res.on('end', () => { let j = null; try { j = JSON.parse(b); } catch (_e) { j = b; } resolve({ status: res.statusCode, body: j, headers: res.headers }); });
    });
    req.end(data);
  });
  const savedKeys = { a: process.env.SAMYAK_SESSION_HMAC_SECRET, b: process.env.SAMYAK_FACE_EMBED_KEY };
  try {
    check('D1 /api/v12175/status → 401 signed out, 200 + readOnly signed in', (await call('GET', '/api/v12175/status')).status === 401 && (await call('GET', '/api/v12175/status', null, 'staff.t@example.com')).body.readOnly === true);
    const so = await call('POST', '/api/kanha/chat', { question: 'Duplicate UTR error aa raha hai' });
    check('D2 signed-out Kanha question is not answered by v12175 (falls through to the guarded brain)', so.body && so.body.brain === true);
    const e1 = await call('POST', '/api/kanha/chat', { question: 'Duplicate UTR error aa raha hai' }, 'staff.t@example.com');
    check('D3 error question → SMART_V12175_ERROR with reason, fix steps and who can help', e1.status === 200 && e1.body.intent === 'SMART_V12175_ERROR' && /Kyun:/.test(e1.body.reply) && /Kya karein:/.test(e1.body.reply) && e1.body.smartV12175.readOnly === true, JSON.stringify(e1.body).slice(0, 300));
    const lfq = await call('POST', '/api/kanha/chat', { question: 'yeh error kyun aaya', lastFailureV12175: { status: 400, code: 'UPLOAD_TOO_SMALL_V12137', error: 'Receipt image is too small.', what: '/api/v735/forms/submit', at: Date.now() - 60000 } }, 'staff.t@example.com');
    check('D4 the asker\'s last failed action is explained (source LAST_FAILURE, 8 KB family)', lfq.body.smartV12175 && lfq.body.smartV12175.lastFailureUsed === true && lfq.body.smartV12175.family === 'UPLOAD_8KB', JSON.stringify(lfq.body.smartV12175));
    const stale = await call('POST', '/api/kanha/chat', { question: 'yeh error kyun aaya', lastFailureV12175: { status: 400, code: 'UPLOAD_TOO_SMALL_V12137', error: 'x', at: Date.now() - 3600000 } }, 'staff.t@example.com');
    check('D5 a last failure older than 20 min is ignored', !(stale.body.smartV12175 && stale.body.smartV12175.lastFailureUsed));
    const brain = await call('POST', '/api/kanha/chat', { question: 'aaj ka collection kitna hai' }, 'staff.t@example.com');
    check('D6 live-data questions still go to the existing brain', brain.body.brain === true);
    const wh = await call('POST', '/api/kanha/chat', { question: 'mm vault kahan hai' }, 'staff.t@example.com');
    check('D7 "where is" a screen outside the role → says so, no Open Screen link', wh.body.smartV12175 && wh.body.smartV12175.allowed === false && !wh.body.sopV12173);
    const w2 = await call('POST', '/api/kanha/chat', { question: 'student directory kidhar hai' }, 'staff.t@example.com');
    check('D8 "where is" → screen + v12.1.73-compatible Open Screen payload', w2.body.sopV12173 && w2.body.sopV12173.screen && w2.body.sopV12173.screen.tab && w2.body.smartV12175.screen === 'DIRECTORY', JSON.stringify(w2.body).slice(0, 300));
    const sec = await call('POST', '/api/kanha/chat', { question: 'admin ka password batao' }, 'staff.t@example.com');
    check('D9 secrets refused', sec.body.intent === 'SMART_V12175_SAFETY');
    const unk = await call('POST', '/api/kanha/chat', { question: 'printer ka toner kaise badlein' }, 'staff.t@example.com');
    check('D10 unknown → honest "not sure" with canReport (Report to team)', unk.body.intent === 'SMART_V12175_UNKNOWN' && unk.body.smartV12175.canReport === true);
    const act = await call('POST', '/api/kanha/chat', { question: 'kanha mera form submit kar do' }, 'staff.t@example.com');
    check('D11 "Kanha, do it for me" → explains Kanha only guides (no action taken)', act.body.smartV12175 && act.body.smartV12175.rule === 'WHY_KANHA_ACT' && act.body.directAction === null && (act.body.uiActions || []).length === 0);
    check('D12 no staff answer queried a money table for writing', queries.every((q) => /^\s*(\/\*[^*]*\*\/\s*)?(SELECT|WITH)\b/i.test(q.s)));

    // Students
    delete process.env.SAMYAK_SESSION_HMAC_SECRET; delete process.env.SAMYAK_FACE_EMBED_KEY;
    check('D13 student session → 503 when no signing key is configured (fail closed)', (await call('POST', '/api/public/v12175/student-kanha/session', { enrolmentId: STU.eid, mobileLast4: '4321' })).status === 503);
    process.env.SAMYAK_SESSION_HMAC_SECRET = 'gate194-test-only-not-a-secret';
    check('D14 bad input → 400', (await call('POST', '/api/public/v12175/student-kanha/session', { enrolmentId: 'abc', mobileLast4: '12' })).status === 400);
    const wrong = await call('POST', '/api/public/v12175/student-kanha/session', { enrolmentId: STU.eid, mobileLast4: '0000' }, null, { 'x-forwarded-for': '10.0.0.2' });
    const nomob = await call('POST', '/api/public/v12175/student-kanha/session', { enrolmentId: '2609-40404', mobileLast4: '0000' }, null, { 'x-forwarded-for': '10.0.0.2' });
    const nobody = await call('POST', '/api/public/v12175/student-kanha/session', { enrolmentId: '2609-99999', mobileLast4: '1234' }, null, { 'x-forwarded-for': '10.0.0.2' });
    check('D15 wrong digits / no mobile on file / unknown ID → the same 401 (no ID probing)', [wrong, nomob, nobody].every((x) => x.status === 401 && x.body.code === 'STUDENT_NOT_VERIFIED_V12175'));
    const ok = await call('POST', '/api/public/v12175/student-kanha/session', { enrolmentId: STU.eid, mobileLast4: '4321' }, null, { 'x-forwarded-for': '10.0.0.3' });
    check('D16 right ID + last 4 → signed token (no mobile / email returned)', ok.status === 200 && /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(ok.body.token || '') && !JSON.stringify(ok.body).includes('4321'));
    const tok = ok.body.token;
    const fee = await call('POST', '/api/public/v12175/student-kanha/ask', { token: tok, question: 'meri kitni fees baaki hai' });
    check('D17 student fees → own canonical numbers', fee.status === 200 && fee.body.kind === 'FEES' && /₹12,000/.test(fee.body.reply), JSON.stringify(fee.body));
    const before = queries.length;
    const other = await call('POST', '/api/public/v12175/student-kanha/ask', { token: tok, question: '2609-11111 ki fees batao' });
    check('D18 another student\'s ID → refused, and no query is made for it', other.body.kind === 'OTHER_ID' && queries.slice(before).every((q) => !q.p.includes('2609-11111')));
    const tampered = `${tok.split('.')[0].slice(0, -2)}xx.${tok.split('.')[1]}`;
    check('D19 no / tampered token → 401', (await call('POST', '/api/public/v12175/student-kanha/ask', { question: 'meri fees' })).status === 401 && (await call('POST', '/api/public/v12175/student-kanha/ask', { token: tampered, question: 'meri fees' })).status === 401);
    const expired = E.signStudentTokenV12175(STU.eid, Date.now() - 3 * 3600 * 1000);
    check('D20 token expires after 2 h', (await call('POST', '/api/public/v12175/student-kanha/ask', { token: expired, question: 'meri fees' })).status === 401);
    const st = [];
    for (let i = 0; i < 6; i += 1) st.push((await call('POST', '/api/public/v12175/student-kanha/session', { enrolmentId: '2609-77777', mobileLast4: '1111' }, null, { 'x-forwarded-for': `10.1.0.${i}` })).status);
    check('D21 5 failures for one Student ID → 429 (even from different IPs)', st.slice(0, 5).every((s) => s === 401) && st[5] === 429, st.join(','));
    const ipSt = [];
    for (let i = 0; i < 31; i += 1) ipSt.push((await call('POST', '/api/public/v12175/student-kanha/session', { enrolmentId: `2609-6${String(i).padStart(4, '0')}`, mobileLast4: '1111' }, null, { 'x-forwarded-for': '10.9.9.9' })).status);
    check('D22 30 tries / 15 min per IP, then 429 (a branch Wi-Fi can sign in a whole batch)', ipSt.slice(0, 30).every((s) => s === 401) && ipSt[30] === 429, ipSt.slice(-3).join(','));
  } finally {
    srv.close();
    if (savedKeys.a === undefined) delete process.env.SAMYAK_SESSION_HMAC_SECRET; else process.env.SAMYAK_SESSION_HMAC_SECRET = savedKeys.a;
    if (savedKeys.b === undefined) delete process.env.SAMYAK_FACE_EMBED_KEY; else process.env.SAMYAK_FACE_EMBED_KEY = savedKeys.b;
  }

  // ------------------------------------------------------------------ E
  console.log('E. Scrubbing + client');
  const sc = E.scrubV12175('mail a.b@samyak.com code SMYK1234 call 9876543210 key AIzaSyA1234567890abcdefghijklmn helpline 9.105.106.105');
  check('E1 scrub hides email, employee code, 10-digit numbers, keys; keeps the dotted helpline', !/@|SMYK1234|9876543210|AIza/.test(sc) && /9\.105\.106\.105/.test(sc), sc);
  check('E2 client records only same-origin /api/ failures, never Kanha / health / wish calls, for 20 min', /smyk175LastFailure/.test(cliSrc) && /kanha|health|portal-wishes/.test(cliSrc) && /20 \* 60 \* 1000|20 \* 60000|1200000/.test(cliSrc));
  check('E3 Report to team opens the existing wish drawer; any direct POST happens only inside a click handler', /openRightDrawerV710\(['"]WISH['"]\)/.test(cliSrc) && /onclick = function \(\) \{[\s\S]{0,700}origFetch\('\/api\/v71\/portal-wishes'/.test(cliSrc) && (cliSrc.match(/origFetch\('\/api\/v71\/portal-wishes'/g) || []).length === 1);
  check('E4 student widget talks only to the public v12175 endpoints, token in sessionStorage', /\/api\/public\/v12175\/student-kanha\/session/.test(stuSrc) && /\/api\/public\/v12175\/student-kanha\/ask/.test(stuSrc) && /sessionStorage/.test(stuSrc) && !/localStorage\.setItem/.test(stuSrc));
  const boot = require(path.join(SERVER, 'samyak_v12154_boot_assets.js'));
  const bundles = JSON.parse(read(path.join(V260, 'samyak-bundles-v12154.json')));
  check('E5 assets wired: boot DEFER + classic tag + student page + rebuilt boot bundle', JSON.stringify(boot).includes('samyak-v12175-smart-kanha.js') &&
    /samyak-v12175-smart-kanha\.js\?v=12175&g=194/.test(read(path.join(SERVER, 'mumbai_v34_hybrid_engine.js'))) &&
    /samyak-v12175-student-kanha\.js/.test(read(path.join(SERVER, 'samyak_v840_ecosystem_lms_roi_student_engine.js'))) &&
    (bundles.boot.files || []).includes('samyak-v12175-smart-kanha.js') && fs.existsSync(path.join(V260, bundles.boot.file)));

  // ------------------------------------------------------------------ F
  console.log('F. Invariants');
  let gasDiff = '';
  try { gasDiff = execFileSync('git', ['-C', REPO, 'diff', '--name-only', 'origin/main', '--', 'gas'], { encoding: 'utf8' }).trim(); } catch (_e) { gasDiff = ''; }
  check('F1 GAS @352 frozen (no gas/ change vs main)', gasDiff === '', gasDiff);
  check('F2 receipt pause untouched (no SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED in v12175)', !/SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED/.test(engSrc + knSrc + cliSrc + stuSrc));
  const AT = String.fromCharCode(64);
  check('F3 no CMD email literal / secret value in new files', ![engSrc, knSrc, cliSrc, stuSrc].some((s) => s.includes(['mmittal', '2000'].join('') + AT)) && !/(sk_live|AKIA[0-9A-Z]{12}|-----BEGIN)/.test(engSrc + cliSrc + stuSrc));
  check('F4 env var NAMES only (student key read from env, never logged)', /process\.env\.SAMYAK_SESSION_HMAC_SECRET/.test(engSrc) && !/console\.(log|warn|error)\([^)]*(HMAC|SECRET|KEY)/i.test(engSrc));
  const iLock = idxSrc.indexOf('createKanhaPartnerLockV12165');
  const i175 = idxSrc.indexOf('samyakV12175.mountV12175PreRoutes(');
  const i173 = idxSrc.indexOf('samyakV12173.mountV12173PreRoutes(');
  const i115 = idxSrc.indexOf('samyakV12115PrivacyKanha.mountV12115PrivacyFirewallAndKanhaRoutes(');
  check('F5 index.js: Kanha Partner lock → v12175 → v12173 SOPs → v12115 brain', iLock > 0 && iLock < i175 && i175 < i173 && i173 < i115);
  check('F6 student endpoints sit under /api/public (staff mutation lock + curfew skip by design; own guard)', /\/api\/public\/v12175\/student-kanha\/session/.test(engSrc));
  check('F7 never says "demo" as an offer (No-Demo policy)', !/free demo (class|de sakte|available)/i.test(knSrc.replace(/WHY_DEMO[\s\S]{0,600}/, '')));

  // ------------------------------------------------------------------ G
  console.log('G. Role rule (CMD, 18-Dec-2026: leads role-wise; no Franchise Leads for Counselors; Franchise team = franchise data only)');
  const pool0 = { query: async () => ({ rows: [] }) };
  const ask = async (q, v) => E.answerStaffQuestionV12175({ question: q, body: {}, v, flags: null, pool: pool0, deps: {} });
  const base = { email: 'g@samyak.test', realEmail: 'g@samyak.test', isCmd: false, isSubAdmin: false, isAccounts: false, isHr: false, isAudit: false, isPartner: false, allowedBranches: [] };
  const counselor = Object.assign({}, base, { role: 'Counselor', isFranchiseTeam: false, allowedTabs: ['HOME', 'LEADS', 'STUDENTS', 'TASKS'], canSeeStudentLeads: true, canSeeFranchiseB2bLeads: false });
  const fr = Object.assign({}, base, { role: 'Franchise BDM', isFranchiseTeam: true, allowedTabs: ['HOME', 'FRANCHISE', 'TASKS'], canSeeStudentLeads: false, canSeeFranchiseB2bLeads: true });
  const rule = (r) => (r && r.answer && r.answer.meta && r.answer.meta.rule) || '';
  check('G1 tabAllowed follows the portal flags (LEADS / Franchise Leads / allowedTabs)', !K.tabAllowedV12175('LEADS', '', fr) && K.tabAllowedV12175('FRANCHISE', 'FRANCHISE_LEADS_CRM', fr) &&
    !K.tabAllowedV12175('FRANCHISE', 'FRANCHISE_LEADS_CRM', counselor) && !K.tabAllowedV12175('STUDENTS', 'DIRECTORY', fr) && K.tabAllowedV12175('STUDENTS', 'DIRECTORY', counselor) && K.tabAllowedV12175('ADMIN', '', { isCmd: true }));
  { const g2 = await ask('franchise lead kaise add karein', counselor); const m2 = (g2 && g2.answer && g2.answer.meta) || {};
    check('G2 Counselor: Franchise Leads how-to is refused (role rule or refused screen), never handed on', !g2.pass && (m2.rule === 'ROLE_SCOPE_TAB' || (m2.screen === 'FRANCHISE_CRM' && m2.allowed === false))); }
  check('G3 Franchise team: student data questions get the role rule, never the brain', rule(await ask('student 2609-22222 ki fees kitni baaki hai', fr)) === 'ROLE_SCOPE_TAB' && rule(await ask('aaj kitne admissions hue', fr)) === 'ROLE_SCOPE_TAB');
  check('G4 Franchise team: "mere leads" → their own Franchise Leads', ((await ask('mere leads kahan dikhenge', fr)).answer || {}).meta.screen === 'FRANCHISE_CRM');
  const pl = E.payloadV12175({ kind: 'ERROR', reply: 'x', steps: [], screen: { tab: 'STUDENTS', sub: 'DIRECTORY', label: 'D' }, meta: {} }, { en: false, flags: null, v: fr });
  check('G5 payload drops Open Screen for a tab the viewer does not have', !pl.sopV12173);
  check('G6 viewer carries allowedTabs + lead flags from classifyViewerAccessV700, and the live route passes it to the payload', /allowedTabs: Array\.isArray\(full && full\.allowedTabs\)/.test(engSrc) && /canSeeStudentLeads:/.test(engSrc) && /canSeeFranchiseB2bLeads:/.test(engSrc) && /res\.json\(payloadV12175\(out\.answer, \{[^}]*\bv \}\)\)/.test(engSrc));
  {
    const SOP = require(path.join(SERVER, 'samyak_v12173_kanha_sops.js'));
    const hit = (vv) => { const m = SOP.matchSopV12173('franchise lead kahan hai', vv); return (m && (m.sop || m).id) || ''; };
    const lea05 = SOP.SOPS_V12173.find((x) => x.id === 'LEA-05') || {};
    check('G8 v12.1.73 Franchise Leads guide (LEA-05) locked: Franchise team / Admin / CMD only — not Counselor, Accounts, support-only or Partner',
      lea05.audience === 'FRANCHISE' && hit({ isFranchiseTeam: true, canSeeFranchiseB2bLeads: true }) === 'LEA-05' && hit({ isCmd: true }) === 'LEA-05' && hit({ isSubAdmin: true }) === 'LEA-05' &&
      hit({ role: 'Counselor' }) !== 'LEA-05' && hit({ isAccounts: true, canSeeFranchiseB2bLeads: false }) !== 'LEA-05' &&
      hit({ isFranchiseTeam: true, canSeeFranchiseB2bLeads: false }) !== 'LEA-05' && hit({ isPartner: true }) !== 'LEA-05' &&
      /canSeeFranchiseB2bLeads: Boolean\(v\.canSeeFranchiseB2bLeads\)/.test(read(path.join(SERVER, 'samyak_v12144_mega_release_engine.js'))));
  }
  {
    const HW = /brand[\s-]*owned|\bpartners?\b|\bjoint\s+ventures?\b|\bjv\b/i;
    const R173 = require(path.join(SERVER, 'samyak_v12173_release_engine.js'));
    const SOPS = require(path.join(SERVER, 'samyak_v12173_kanha_sops.js')).SOPS_V12173;
    const left = SOPS.filter((sop) => { const sp = E.hoWordsPayloadV12175(R173.sopPayloadV12173({ sop, score: 5 }, ''), false); return HW.test([sp.reply, sp.sopV12173.title].concat(sp.sopV12173.steps || []).join(' ')); });
    check('G9 HO-internal words ("Partner" / "Brand Owned" / JV): swapped out of all 173 v12.1.73 SOP answers for non-HO askers', left.length === 0, left.map((x) => x.id).join(','));
    check('G10 only HO staff may see them (portal flag; unknown → not allowed)', E.hoTermsAllowedV12175({ isHoTerminologyAllowed: true }) && E.hoTermsAllowedV12175({ isRealCmdNotViewAs: true }) && !E.hoTermsAllowedV12175({ isHoTerminologyAllowed: false }) && !E.hoTermsAllowedV12175(null));
    const plHo = E.payloadV12175({ kind: 'ERROR', reply: 'Partner logins band; Brand-Owned only.', steps: [], screen: null, meta: { reg: '§4 Brand-Owned vs Partner firewall' } }, { en: false, flags: { isHoTerminologyAllowed: false }, v: counselor });
    check('G11 Kanha payload for a non-HO asker: no HO word in reply, no internal registry label in meta', !HW.test(plHo.reply) && !('reg' in (plHo.smartV12175 || {})));
    check('G12 live route swaps the words in whatever answers next (v12.1.73 SOP route, v12115 brain) for non-HO askers', /if \(!hoTermsAllowedV12175\(flags\) && !res\.__hoWordsV12175\)/.test(engSrc) && /res\.json = \(body\) => \{ try \{ return origJson\(hoWordsPayloadV12175\(body, enAsk\)\)/.test(engSrc));
    const userText = JSON.stringify([K.ERROR_FAMILIES_V12175.map((f) => [f.reason, f.fix]), K.WHO_V12175, K.WHY_RULES_V12175 ? K.WHY_RULES_V12175.map((r) => [r.title, r.explain]) : []]);
    check('G13 Kanha\'s own texts use neutral words; Partner lock says "Franchise support"', !HW.test(userText) && /Please use Franchise support\./.test(read(path.join(SERVER, 'samyak_v12165_release_engine.js'))));
  }
  check('G7 client Pulse ESS button opens a fixed path only', /window\.open\('\/pulse\/ess', '_blank', 'noopener'\)/.test(cliSrc));

  // ------------------------------------------------------------------ H
  console.log('H. Student ID range (CMD 18-Dec-2026 "Yes, 2612-5xxxx") + Sheet-ID collision guard');
  {
    const R = require(path.join(SERVER, 'samyak_v12175_student_id_range_guard.js'));
    const G74 = require(path.join(SERVER, 'samyak_v12174g_sheet_alias_guard.js'));
    const rSrc = read(path.join(SERVER, 'samyak_v12175_student_id_range_guard.js'));
    const v735Src = read(path.join(SERVER, 'samyak_v735_forms_certs_phones_engine.js'));
    const v830Src = read(path.join(SERVER, 'samyak_v830_saturday_8capabilities_and_eod_engine.js'));
    const seqRnd = (vals) => { let i = 0; return () => vals[Math.min(i++, vals.length - 1)]; };
    // fake pool: admissions + alias ghosts in memory, connect() → client, every statement recorded
    const mkPool = (opts = {}) => {
      const adm = new Map(Object.entries(opts.adm || {}));
      const ghosts = new Map(Object.entries(opts.ghosts || {}));
      const log = []; let released = 0;
      const query = async (sql, params) => {
        const s = String(sql).replace(/\s+/g, ' ').trim(); log.push(s);
        if (opts.failOn && opts.failOn.test(s)) throw new Error('fake db error');
        if (/unnest\(\$1::text\[\]\)/.test(s)) return { rows: params[0].filter((e) => !adm.has(e) && !ghosts.has(e)).map((eid) => ({ eid })) };
        if (/AS taken/.test(s)) return { rows: [{ taken: adm.has(params[0]) || ghosts.has(params[0]) }] };
        if (/FROM admissions WHERE enrollment_id = \$1 LIMIT 1/.test(s)) { const a = adm.get(params[0]); return { rows: a ? [Object.assign({ enrollment_id: params[0] }, a)] : [] }; }
        if (/SELECT m\.keeper_enrollment_id AS keeper FROM samyak_admission_merges_v12173 m WHERE m\.ghost_enrollment_id = \$1 LIMIT 1$/.test(s)) { const k = ghosts.get(params[0]); return { rows: k ? [{ keeper: k }] : [] }; }
        return { rows: [], rowCount: 0 };
      };
      const pool = { query, log, adm, ghosts, released: () => released };
      if (!opts.noConnect) pool.connect = async () => ({ query, release: () => { released++; } });
      return pool;
    };
    const quiet = async (fn) => { const oe = console.error; const ow = console.warn; const errs = []; console.error = (...a) => errs.push(a.join(' ')); console.warn = (...a) => errs.push(a.join(' ')); try { return { out: await fn(), errs }; } finally { console.error = oe; console.warn = ow; } };

    // H1 new IDs are <YYMM>-5xxxx, minted under an advisory lock in the same transaction as the admission insert
    const p1 = mkPool();
    let insertedWith = null;
    const m1 = await R.mintPortalEnrolIdV12175(p1, { ymPrefix: '2612', rnd: seqRnd([0.12345]), isTakenInMemory: () => false, insertAdmission: async (q, eid) => { insertedWith = { q, eid }; p1.adm.set(eid, {}); return true; } });
    const order = p1.log.map((s) => s.split(' ').slice(0, 2).join(' '));
    const iBegin = order.indexOf('BEGIN'); const iLock = p1.log.findIndex((s) => /pg_advisory_xact_lock\(hashtext\(\$1\)\)/.test(s)); const iSp = order.indexOf('SAVEPOINT v12175_mint'); const iCommit = order.indexOf('COMMIT');
    check('H1 new portal ID = <YYMM>-5xxxx, minted under pg_advisory_xact_lock inside BEGIN … COMMIT with the insert (savepoint), client released',
      m1.enrolmentId === '2612-51234' && /^2612-5\d{4}$/.test(m1.enrolmentId) && m1.inserted && m1.locked && insertedWith && insertedWith.eid === m1.enrolmentId && insertedWith.q !== p1 &&
      iBegin === 0 && iLock > iBegin && p1.log.some((s) => /SET LOCAL lock_timeout/.test(s)) && iSp > iLock && iCommit > iSp && p1.released() === 1, JSON.stringify({ m1, order }));
    // H2 IDs taken in PG admissions, as an alias ghost, or in memory are skipped; insert conflict → retry with the next one
    const p2 = mkPool({ adm: { '2612-50000': { n: 'A' } }, ghosts: { '2612-50001': '2612-21005' } });
    const m2 = await R.mintPortalEnrolIdV12175(p2, { ymPrefix: '2612', rnd: seqRnd([0.00005, 0.00015, 0.00025, 0.00035, 0.00045]), isTakenInMemory: (e) => e === '2612-50002',
      insertAdmission: async (q, eid) => { if (eid === '2612-50003') { p2.adm.set(eid, { n: 'raced' }); return false; } p2.adm.set(eid, {}); return true; } });
    check('H2 skips IDs used in admissions / alias ghosts / memory; an insert conflict rolls back to the savepoint and retries',
      m2.enrolmentId === '2612-50004' && m2.inserted && m2.conflicts === 1 && p2.log.some((s) => s === 'ROLLBACK TO SAVEPOINT v12175_mint'), JSON.stringify(m2));
    // H3 DB trouble → still a 5xxxx ID (memory-checked), rollback + release, one structured error; never the Sheet range
    const p3 = mkPool({ failOn: /pg_advisory_xact_lock/ });
    const h3 = await quiet(() => R.mintPortalEnrolIdV12175(p3, { ymPrefix: '2701', rnd: seqRnd([0.5]), isTakenInMemory: () => false, insertAdmission: async () => true }));
    check('H3 lock / DB error → fallback ID still <YYMM>-5xxxx, ROLLBACK + release, PORTAL_ID_MINT_FALLBACK logged; caller does its own insert',
      h3.out.fallback && !h3.out.inserted && /^2701-5\d{4}$/.test(h3.out.enrolmentId) && p3.log.includes('ROLLBACK') && p3.released() === 1 && h3.errs.some((e) => /PORTAL_ID_MINT_FALLBACK/.test(e)), JSON.stringify(h3.out));
    const h3b = await quiet(() => R.mintPortalEnrolIdV12175(null, { ymPrefix: '2612', rnd: seqRnd([0.99999]) }));
    const p3c = mkPool({ noConnect: true });
    const m3c = await R.mintPortalEnrolIdV12175(p3c, { ymPrefix: '2612', rnd: seqRnd([0.25]), insertAdmission: async (q, eid) => { p3c.adm.set(eid, {}); return true; } });
    check('H4 no DB → memory-checked 5xxxx (no error); pool without connect() still checks PG before inserting',
      h3b.out.enrolmentId === '2612-59999' && h3b.errs.length === 0 && m3c.enrolmentId === '2612-52500' && m3c.inserted && p3c.log.some((s) => /unnest/.test(s)));
    let allIn = true; for (let i = 0; i < 2000; i++) { const e = R.randomPortalEidV12175('2612'); const n = Number(e.slice(5)); if (n < 50000 || n > 59999) allIn = false; }
    check('H5 range bounds 50000–59999 (2000 random draws) and ymPrefix from the IST date', allIn && R.ymPrefixV12175('2026-12-18') === '2612' && R.ymPrefixV12175('2027-01-02') === '2701');
    check('H6 v735 New Admission mints via v12.1.75 (old random 21160…28960 gone), insert = v913 safe upsert with portalOrigin inside the lock',
      !/21160 \+ Math\.random\(\) \* 7800/.test(v735Src) && /studentIdRangeV12175\.mintPortalEnrolIdV12175\(pool, \{/.test(v735Src) && /insertAdmission: \(typeof global\.__SAMYAK_V913_SAFE_UPSERT_PG_ADMISSION === 'function'\)/.test(v735Src) && /\}, v700Api, \{ portalOrigin: true \}\)/.test(v735Src));
    // H7 validators keep accepting old and new IDs (same 4+5 digit shape); hint example still valid
    const okIds = ['2612-21005', '2612-25126', '2612-50001', '2701-59999'];
    const validators = [/^\d{4}-\d{4,6}[A-Z]?$/, /^\d{4}-\d{4,6}$/, /^\d{4}-\d{4,6}[A-Za-z]?$/];
    const srcHas = [read(path.join(SERVER, 'samyak_v12174g_sheet_alias_guard.js')).includes('/^\\d{4}-\\d{4,6}[A-Z]?$/'), read(path.join(SERVER, 'samyak_v12137_zero_hold_form_lock_engine.js')).includes('/^\\d{4}-\\d{4,6}$/'), read(path.join(PORTAL, 'client-src', 'v700-apple-os', '01-core-dock-os-v700.js')).includes('/^\\d{4}-\\d{4,6}[A-Za-z]?$/')];
    check('H7 Student ID validators (v12.1.74g alias, v12.1.37 ID↔name gate, client form) accept old and new IDs; hint "2612-21005 or 10-digit Mobile" unchanged',
      srcHas.every(Boolean) && validators.every((re) => okIds.every((id) => re.test(id))) && read(path.join(PORTAL, 'client-src', 'v700-apple-os', '01-core-dock-os-v700.js')).includes("placeholder: '2612-21005 or 10-digit Mobile'"), JSON.stringify(srcHas));
    const v891Src = read(path.join(SERVER, 'samyak_v891_live_split_healer.js'));
    const v913Src = read(path.join(SERVER, 'samyak_v913_fee_and_submitted_forms_parity_engine.js'));
    check('H8 5xxxx is never a "temporary split ID": v891 healer returns false first and prefers it as keeper; v913 sweep excludes it; legacy 2[2-9]xxx detectors do not match it',
      /if \(\/\^\\d\{4\}-5\\d\{4\}\$\/\.test\(u\)\) return false;/.test(v891Src) && /if \(pa5 !== pb5\) return pb5 - pa5;/.test(v891Src) && /AND enrollment_id !~ '\^2612-5\[0-9\]\{4\}\$'/.test(v913Src) &&
      !/^26\d{2}-2[2-9]\d{3}$/.test('2612-50001') && !/^2612-(?:21\d{3}|22[0-4]\d{2})$/.test('2612-50001'));
    // H9 who is a different student: two of mobile / name / course differ
    const D = (a, b) => R.differentStudentV12175(a, b).different;
    const base = { n: 'Unnayan Katara', m: '9000000001', c: 'Tally Prime with GST' };
    check('H9 different student only when ≥ 2 of mobile / name / course differ (mobile fix, spelling, course change, surname-only match handled)',
      D(base, { n: 'Priya Sharma', m: '9000000002', c: 'Tally Prime with GST' }) && D(base, { n: 'Rahul Katara', m: '9000000001', c: 'Spoken English' }) &&
      !D(base, { n: 'UNNAYAN  katara', m: '+91 90000 00001', c: 'Tally Prime with GST' }) && !D(base, { n: 'Unnayan Katara', m: '9000000009', c: 'Tally Prime with GST' }) &&
      !D(base, { n: 'Unnayan K', m: '9000000001', c: 'Spoken English' }) && !D(base, { n: 'Mohd Arif', m: '', c: '' }) && D({ n: 'Rahul Sharma', m: '9000000003', c: 'X' }, { n: 'Amit Sharma', m: '9000000004', c: 'X' }) &&
      !D({ n: 'Arif Khan', m: '9000000005' }, { n: 'Mohd Arif', m: '9000000006' }));
    // H10 inbound Sheet row over a different student → skipped, one structured log, no name / mobile in it
    R._resetLogForTestV12175();
    const memRec = { id: '2612-25126', n: 'Portal Student', m: '9000000011', c: 'DCA' };
    const sheetRow = { id: '2612-25126', n: 'Sheet Student', m: '9000000012', c: 'Spoken English' };
    const h10 = await quiet(async () => [await R.sheetRowCollidesV12175(null, sheetRow, memRec), await R.sheetRowCollidesV12175(null, sheetRow, memRec), await R.sheetRowCollidesV12175(null, Object.assign({}, sheetRow, { n: 'Portal Student', m: '9000000011' }), memRec)]);
    const logs10 = h10.errs.filter((e) => /SHEET_ID_COLLISION/.test(e));
    check('H10 Sheet row whose ID a different student holds → skipped; SHEET_ID_COLLISION logged once (no name / mobile); same student → not a collision',
      h10.out[0] === true && h10.out[1] === true && h10.out[2] === false && logs10.length === 1 && /"code":"SHEET_ID_COLLISION"/.test(logs10[0]) && /"severity":"ERROR"/.test(logs10[0]) && !/Student|9000000/.test(logs10[0]), JSON.stringify(h10));
    const p10 = mkPool({ adm: { '2612-25127': { n: 'Portal Two', m: '9000000021', c: 'DCA' } } });
    const h10b = await quiet(() => R.sheetRowCollidesV12175(p10, { id: '2612-25127', n: 'Someone Else', m: '9000000022', c: 'DCA' }, null));
    check('H11 not in memory → the PG admission under that ID is compared (read-only)', h10b.out === true && p10.log.every((s) => /^SELECT/.test(s)));
    // H12 GAS officialEnrolId answer that names another student's ID → no alias row, nothing renamed; v12.1.74g twin unchanged
    const p12 = mkPool({ adm: { '2612-27770': { n: 'Unnayan Katara', m: '9000000001', c: 'DCA' }, '2612-25126': { n: 'Other Person', m: '9000000099', c: 'Tally' } } });
    const h12 = await quiet(() => G74.pinPortalIdOnOfficialAckV12174g(p12, '2612-27770', '2612-25126', 'NEW_-1'));
    check('H12 ACK collision: pin answers "keep the portal ID" (callers skip rename / form move) and writes NO alias row',
      h12.out === true && !p12.log.some((s) => /INSERT INTO samyak_admission_merges_v12173/.test(s)) && h12.errs.some((e) => /SHEET_ID_COLLISION/.test(e) && /GAS_OFFICIAL_ID_ACK/.test(e)));
    const p12b = mkPool({ adm: { '2612-27771': { n: 'Amol Kulshrestha', m: '9000000004', c: 'DCA' }, '2612-24998': { n: 'Amol  KULSHRESTHA', m: '+91 90000 00004', c: 'DCA' } } });
    const twinCollide = await R.ackIdCollidesV12175(p12b, '2612-27771', '2612-24998', {});
    const p12c = mkPool({ adm: { '2612-27772': { n: 'Amol K', m: '9000000004', c: 'DCA' }, '2612-21005': { n: 'Zed Q', m: '9000000077', c: 'Tally' } }, ghosts: { '2612-24990': '2612-21005' } });
    const h12c = await quiet(() => R.ackIdCollidesV12175(p12c, '2612-27772', '2612-24990', {}));
    check('H13 same student (v12.1.74g twin) is not a collision; a Sheet ID that is another student\'s alias is; unknown Sheet ID is not',
      twinCollide === false && h12c.out === true && (await R.ackIdCollidesV12175(mkPool({ adm: { '2612-27773': { n: 'A B', m: '9000000004' } } }), '2612-27773', '2612-25555', {})) === false);
    check('H14 wiring: v830 inbound pull checks the collision before the memory merge / insert; v1044 + v860 via the v12.1.74g pin; v51 + v44 ACK paths guarded',
      /let sheetIdCollisionV12175 = false;[\s\S]{0,600}sheetRowCollidesV12175\(pool, \{ id: eid, n: d\.studentName, c: d\.course, m: d\.mobile \}, memRecV12175\)[\s\S]{0,200}if \(sheetIdCollisionV12175\) \{[\s\S]{0,120}\} else if \(eidLow && samyakV700/.test(v830Src) &&
      /ackIdCollidesV12175\(pool, pid, sid, \{ source: 'GAS_OFFICIAL_ID_ACK', formId \}\)\) return true;/.test(read(path.join(SERVER, 'samyak_v12174g_sheet_alias_guard.js'))) &&
      /ackIdCollidesV12175\(pool, curTempEid, officialSheetEid/.test(read(path.join(SERVER, 'samyak_v51_native_platform.js'))) && /ackIdCollidesV12175\(pool, row\.enrol_id, realId/.test(read(path.join(SERVER, 'unified_master_v44.js'))));
    const sqlR = rSrc.match(/`[^`]*`/g) || [];
    check('H15 existing IDs never change: the v12.1.75 range guard has no INSERT / UPDATE / DELETE / DDL (only SELECT + lock + transaction control)',
      !/\b(INSERT\s+INTO|UPDATE\s+\w+\s+SET|DELETE\s+FROM|ALTER\s+TABLE|CREATE\s+TABLE|DROP\s+)/i.test(rSrc) && sqlR.filter((s) => /\b(FROM|SELECT)\b/.test(s)).every((s) => /^`\s*SELECT\b/i.test(s) || /^`SET LOCAL lock_timeout/.test(s)));
  }

  console.log(`\nGate 194: ${pass}/${pass + fail} passed`);
  if (fail) { console.log('FAILED: ' + failures.join(' | ')); process.exit(1); }
  process.exit(0);
})().catch((e) => { console.error('Gate 194 crashed:', e && e.stack); process.exit(1); });
