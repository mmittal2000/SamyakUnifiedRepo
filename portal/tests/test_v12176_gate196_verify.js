'use strict';
/* Gate 196 — v12.1.76: "✅ Verify" tab.
 *  A. Audience: one tab for everyone, filtered server-side to the viewer's role and branch (Accounts → Suspense,
 *     counselor → own branch, Arpita after the counselor, CMD only for suspicious items after Arpita).
 *  B. Answers are only recorded (append-only insert); View-As read-only; turn order + lock after the next stage.
 *  C. CMD summary (403 for everyone else), disagreements with the recommendation; compare; duplicate-admission warning.
 *  D. Invariants: no money / ledger / form / admission writes, no hard deletes, GAS frozen, receipt pause untouched,
 *     no secrets / CMD email, assets wired, bundle rebuilt, migration = engine DDL, client wording. */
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

const E = require(path.join(SERVER, 'samyak_v12176_verify_engine.js'));
const engSrc = read(path.join(SERVER, 'samyak_v12176_verify_engine.js'));
const cliSrc = read(path.join(V260, 'samyak-v12176-verify.js'));
const idxSrc = read(path.join(SERVER, 'index.js'));
const migSrc = read(path.join(PORTAL, 'migrations', 'v12176', '001_verify_tab.sql'));

const PEOPLE = {
  'cmd.t@example.com': { role: 'CMD', displayName: 'CMD Test', isEffectiveCmd: true, allowedBranches: ['ALL'] },
  'shankar.t@example.com': { role: 'Accounts', displayName: 'Shankar Sharma', isAccounts: true, allowedBranches: ['ALL'] },
  'arpita.t@example.com': { role: 'Partner', displayName: 'Arpita', isArpita: true, isPartner: true, allowedBranches: ['HR - Gurugram - Sector 14'] },
  'jaipur.t@example.com': { role: 'Counselor', displayName: 'Hansraj Test', allowedBranches: ['RJ - Jaipur - Mansarovar'] },
  'ggn.t@example.com': { role: 'Counselor', displayName: 'Kiran Counselor', allowedBranches: ['HR - Gurugram - Sector 14'] },
  'faculty.t@example.com': { role: 'Faculty', displayName: 'Faculty Test', allowedBranches: ['RJ - Jaipur - Mansarovar'] },
  'hr.t@example.com': { role: 'HR', displayName: 'HR Test', allowedBranches: ['ALL'] }
};
const ITEMS = [
  { item_id: 'SUS-1', batch: 't', source: 'SUSPENSE', kind: 'Same entry twice', branch: 'MP - Mandsaur', branch_group: 'Company', stages: ['ACCOUNTS'], entered_by: 'Someone', student_id: '2612-1', student_name: 'A', amount_rs: 2500, entry_date: '2026-12-10', ref_type: 'FORM', ref_id: 'F-2', dup_of: 'F-1', question_en: 'Same money twice?', question_hi: '', explain: 'x', recommendation: 'YES', confidence: 'Certain', suspicious: false, in_totals: false, snapshot_json: {} },
  { item_id: 'CASE-HANSRAJ', batch: 't', source: 'CASE', kind: 'Possible double entry', branch: 'RJ - Jaipur - Mansarovar', branch_group: 'Company', stages: ['BRANCH'], entered_by: 'Hansraj Test', student_id: '2612-22420', student_name: 'Hansraj', amount_rs: 15000, entry_date: '2026-12-10', ref_type: 'FORM', ref_id: 'NEW_-555762-2245', dup_of: 'NEW-10663', question_en: 'Once or twice?', question_hi: 'Ek baar ya do baar?', explain: 'y', recommendation: 'UNSURE', confidence: '', suspicious: false, in_totals: true, snapshot_json: {} },
  { item_id: 'ARP-1', batch: 't', source: 'ARPITA_JV', kind: 'Removed as a copy', branch: 'HR - Gurugram - Sector 14', branch_group: 'Arpita JV', stages: ['BRANCH', 'ARPITA', 'CMD'], entered_by: 'Kiran Counselor', student_id: '2612-22435', student_name: 'Kiran Chauhan', amount_rs: 2000, entry_date: '2026-12-12', ref_type: 'FORM', ref_id: 'NEW_-603130-5289', dup_of: 'NEW_-387335-3679', question_en: 'Same payment twice?', question_hi: 'Kya ek hi payment hai?', explain: 'z', recommendation: 'YES', confidence: 'Likely', suspicious: true, in_totals: false, snapshot_json: {} },
  { item_id: 'DREG-1', batch: 't', source: 'DOUBLE_REGISTRATION', kind: 'Registered twice', branch: 'RJ - Jaipur - Mansarovar', branch_group: 'Company', stages: ['BRANCH'], entered_by: 'Other Counselor', student_id: '2612-28885', student_name: 'Ajay', amount_rs: 0, entry_date: '2026-12-17', ref_type: 'STUDENT', ref_id: '2612-28885', dup_of: '2612-24957', question_en: 'Same student twice?', question_hi: 'Ek hi student do baar?', explain: 'w', recommendation: 'YES', confidence: 'Certain', suspicious: false, in_totals: null, snapshot_json: {} }
];

(async () => {
  const express = require('express');
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => { req.samyakVerifiedEmail = req.headers['x-test-email'] || ''; next(); });
  const answers = []; const sqlLog = []; let seq = 0;
  const pool = {
    query: async (sql, params) => {
      const s = String(sql); sqlLog.push(s);
      if (/to_regclass\('public\.samyak_verify_items_v12176'\)/.test(s)) return { rows: [{ i: true, a: true, t: true }] };
      if (/FROM samyak_verify_items_v12176 i/.test(s)) {
        let rows = ITEMS;
        if (/WHERE i\.item_id = \$1/.test(s)) rows = rows.filter((r) => r.item_id === params[0]);
        return { rows: rows.map((r) => {
          const ans = {};
          answers.filter((a) => a.item_id === r.item_id).forEach((a) => { ans[a.stage] = { answer: a.answer, note: a.note, by: a.name, byEmail: a.email, role: a.role, at: a.at }; });
          return Object.assign({}, r, { stages: r.stages.slice(), answers: ans });
        }) };
      }
      if (/INSERT INTO samyak_verify_answers_v12176/.test(s)) { seq += 1; answers.push({ item_id: params[0], stage: params[1], answer: params[2], note: params[3], email: params[4], name: params[5], role: params[6], at: new Date(Date.now() + seq).toISOString() }); return { rows: [], rowCount: 1 }; }
      if (/FROM admissions WHERE enrollment_id = ANY/.test(s)) return { rows: [{ enrollment_id: '2612-28885', student_name: 'Ajay', mobile_last4: '1234', branch_code: 'RJ', course_name: 'Tally', net_payable_fee: 10000, total_paid: 0, status: 'CANCELLED' }, { enrollment_id: '2612-24957', student_name: 'Ajay', mobile_last4: '1234', branch_code: 'RJ', course_name: 'Tally', net_payable_fee: 10000, total_paid: 3000, status: 'ACTIVE' }] };
      if (/FROM samyak_submitted_forms_v751/.test(s)) return { rows: params[0].map((id) => ({ form_id: id, form_type: 'NEW', amount_rs: 15000, dead: id === 'NEW-10663' })) };
      if (/FROM admissions\s+WHERE mobile_last4/.test(s)) return { rows: params[1] === '9876543210' ? [{ enrollment_id: '2612-9', student_name: 'Riya', branch_code: 'RJ', course_name: 'Tally', total_paid: 5000, created_ist: '11:20' }] : [] };
      return { rows: [], rowCount: 0 };
    }
  };
  const samyakV700 = { classifyViewerAccessV700: (asEmail) => { const p = PEOPLE[asEmail]; return p ? Object.assign({ email: asEmail }, p, { allowedBranches: p.allowedBranches.filter((b) => b !== 'ALL') }) : null; } };
  E.mountV12176Routes(app, { getPool: () => pool, samyakV700 });
  const srv = http.createServer(app);
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const port = srv.address().port;
  const call = (method, p, body, email, extra) => new Promise((resolve) => {
    const data = body ? JSON.stringify(body) : '';
    const req = http.request({ host: '127.0.0.1', port, path: p, method, headers: Object.assign({ 'content-type': 'application/json', 'content-length': Buffer.byteLength(data) }, email ? { 'x-test-email': email } : {}, extra || {}) }, (res) => {
      let b = ''; res.on('data', (c) => { b += c; }); res.on('end', () => { let j = null; try { j = JSON.parse(b); } catch (_e) { j = b; } resolve({ status: res.statusCode, body: j, headers: res.headers }); });
    });
    req.end(data);
  });
  const list = async (email, view) => (await call('GET', '/api/v12176/verify/list?view=' + (view || 'pending'), null, email)).body;
  const ids = (b) => (b.items || []).map((x) => x.id).sort().join(',');
  try {
    console.log('A. Audience');
    const routes = [['GET', '/api/v12176/verify/count'], ['GET', '/api/v12176/verify/list'], ['GET', '/api/v12176/verify/compare?id=SUS-1'], ['POST', '/api/v12176/verify/answer'], ['GET', '/api/v12176/verify/summary'], ['GET', '/api/v12176/admission-dup-check?mobile=9876543210']];
    const st = []; for (const [m, p] of routes) st.push((await call(m, p, m === 'POST' ? {} : null)).status);
    check('A1 every /api/v12176/* route → 401 signed out (no-store)', st.every((s) => s === 401), st.join(','));
    const sh = await list('shankar.t@example.com');
    check('A2 Accounts (Shankar) sees exactly the Suspense list, with the recommendation', ids(sh) === 'SUS-1' && sh.items[0].recommendation === 'YES', ids(sh));
    const jp = await list('jaipur.t@example.com');
    check('A3 Jaipur counselor sees only Jaipur BRANCH items, own entry first, no recommendation hint', ids(jp) === 'CASE-HANSRAJ,DREG-1' && jp.items[0].id === 'CASE-HANSRAJ' && jp.items[0].yours === true && jp.items.every((x) => x.recommendation === undefined), JSON.stringify(jp.items && jp.items.map((x) => [x.id, x.yours, x.recommendation])));
    const gg = await list('ggn.t@example.com');
    check('A4 Gurugram counselor sees the Arpita JV item first (counselor stage)', ids(gg) === 'ARP-1' && gg.items[0].myStage === 'BRANCH' && gg.items[0].questionHi);
    check('A5 Arpita sees nothing until the counselor answers', ids(await list('arpita.t@example.com')) === '');
    check('A6 CMD pending list is only CMD-stage items (none yet) — CMD does not get Accounts / branch work', ids(await list('cmd.t@example.com')) === '');
    const fac = await list('faculty.t@example.com'); const hr = await list('hr.t@example.com');
    check('A7 Faculty / HR: empty list with a plain note (tab still opens)', ids(fac) === '' && /Nothing to verify/.test(fac.note) && ids(hr) === '');
    const failPool = { query: async () => { throw new Error('timeout exceeded when trying to connect'); } };
    const app2 = express(); app2.use((req, _res, next) => { req.samyakVerifiedEmail = req.headers['x-test-email'] || ''; next(); });
    E.mountV12176Routes(app2, { getPool: () => failPool, samyakV700 });
    E.clearAllCacheV12176(); const srv2 = http.createServer(app2); await new Promise((r) => srv2.listen(0, '127.0.0.1', r));
    const st2 = await new Promise((resolve) => { http.get({ host: '127.0.0.1', port: srv2.address().port, path: '/api/v12176/verify/count', headers: { 'x-test-email': 'jaipur.t@example.com' } }, (r) => { let b = ''; r.on('data', (c) => { b += c; }); r.on('end', () => resolve([r.statusCode, JSON.parse(b)])); }); });
    srv2.close();
    check('A9 busy database: the pending badge answers 200 ok:false (no 5xx on every screen)', st2[0] === 200 && st2[1].ok === false && st2[1].degraded === true, JSON.stringify(st2));
    check('A8 count endpoint: Jaipur 2, Shankar 1', (await call('GET', '/api/v12176/verify/count', null, 'jaipur.t@example.com')).body.pending === 2 && (await call('GET', '/api/v12176/verify/count', null, 'shankar.t@example.com')).body.pending === 1);

    console.log('B. Answers are only recorded');
    const before = sqlLog.length;
    const va = await call('POST', '/api/v12176/verify/answer', { id: 'CASE-HANSRAJ', answer: 'YES' }, 'cmd.t@example.com', { 'x-samyak-user': 'jaipur.t@example.com' });
    check('B1 View-As → 403 read-only (list still shows the target\'s items, canAnswer false)', va.status === 403 && (await call('GET', '/api/v12176/verify/list', null, 'cmd.t@example.com', { 'x-samyak-user': 'jaipur.t@example.com' })).body.items.every((x) => x.canAnswer === false));
    const nt = await call('POST', '/api/v12176/verify/answer', { id: 'ARP-1', answer: 'YES' }, 'arpita.t@example.com');
    check('B2 not your turn → 409 (Arpita before the counselor)', nt.status === 409 && nt.body.code === 'NOT_YOUR_TURN_V12176');
    const other = await call('POST', '/api/v12176/verify/answer', { id: 'SUS-1', answer: 'YES' }, 'jaipur.t@example.com');
    check('B3 an item outside your list → 404', other.status === 404);
    const bad = await call('POST', '/api/v12176/verify/answer', { id: 'ARP-1', answer: 'MAYBE' }, 'ggn.t@example.com');
    check('B4 answer must be YES / NO → 400', bad.status === 400);
    const a1 = await call('POST', '/api/v12176/verify/answer', { id: 'ARP-1', answer: 'NO', note: 'do alag payment the' }, 'ggn.t@example.com');
    check('B5 counselor answer recorded (recordedOnly: true), stage BRANCH', a1.status === 200 && a1.body.recordedOnly === true && a1.body.stage === 'BRANCH' && answers.length === 1);
    const ar = await list('arpita.t@example.com');
    check('B6 Arpita now sees it, with the counselor\'s answer and note', ids(ar) === 'ARP-1' && ar.items[0].prior.BRANCH.answer === 'NO' && ar.items[0].prior.BRANCH.note === 'do alag payment the' && ar.items[0].suspicious === true);
    const ch = await call('POST', '/api/v12176/verify/answer', { id: 'ARP-1', answer: 'YES' }, 'ggn.t@example.com');
    check('B7 counselor may change the answer until Arpita answers (new row, latest wins)', ch.status === 200 && answers.length === 2);
    await call('POST', '/api/v12176/verify/answer', { id: 'ARP-1', answer: 'NO' }, 'arpita.t@example.com');
    const lk = await call('POST', '/api/v12176/verify/answer', { id: 'ARP-1', answer: 'NO' }, 'ggn.t@example.com');
    check('B8 after Arpita answers, the counselor\'s answer is locked → 409', lk.status === 409 && lk.body.code === 'LOCKED_V12176');
    const cm = await list('cmd.t@example.com');
    check('B9 suspicious JV item reaches CMD only after Arpita', ids(cm) === 'ARP-1' && cm.items[0].myStage === 'CMD');
    const writes = sqlLog.slice(before).filter((s) => /^\s*(INSERT|UPDATE|DELETE|TRUNCATE|ALTER|DROP)/i.test(s));
    check('B10 the only writes are INSERTs into samyak_verify_answers_v12176', writes.length > 0 && writes.every((s) => /^\s*INSERT INTO samyak_verify_answers_v12176 /.test(s)), writes.join(' | '));
    await call('POST', '/api/v12176/verify/answer', { id: 'CASE-HANSRAJ', answer: 'YES' }, 'jaipur.t@example.com');
    await call('POST', '/api/v12176/verify/answer', { id: 'DREG-1', answer: 'NO' }, 'jaipur.t@example.com');
    const jp2 = await list('jaipur.t@example.com'); const jpa = await list('jaipur.t@example.com', 'answered');
    check('B12 count drops to 0 once the counselor has answered everything (waiting-on-Arpita items do not count)', (await call('GET', '/api/v12176/verify/count', null, 'ggn.t@example.com')).body.pending === 0 && (await call('GET', '/api/v12176/verify/count', null, 'jaipur.t@example.com')).body.pending === 0);
    check('B13 locked answers show locked and cannot be answered', (await list('ggn.t@example.com', 'answered')).items.every((x) => x.locked === true && x.canAnswer === false));
    check('B11 answered items move to the Answered view', ids(jp2) === '' && ids(jpa) === 'CASE-HANSRAJ,DREG-1' && jpa.items.every((x) => x.myAnswer));

    console.log('C. Summary · compare · duplicate warning');
    const sAll = [];
    for (const who of ['shankar.t@example.com', 'jaipur.t@example.com', 'arpita.t@example.com', 'faculty.t@example.com']) sAll.push((await call('GET', '/api/v12176/verify/summary', null, who)).status);
    check('C1 summary → 403 for everyone but CMD', sAll.every((s) => s === 403), sAll.join(','));
    const sm = (await call('GET', '/api/v12176/verify/summary', null, 'cmd.t@example.com')).body;
    const dis = (sm.disagreements || []).map((d) => d.id + ':' + d.stage).sort().join(',');
    check('C2 CMD summary: totals, by branch / role / person', sm.ok && sm.totals.items === 4 && sm.byBranch.length === 3 && sm.byRole.some((r) => r.stage === 'ACCOUNTS' && r.pending === 1) && sm.byPerson.some((p) => p.person === 'Hansraj Test' && p.answered === 2), JSON.stringify(sm.totals));
    check('C3 disagreements = answers ≠ recommendation (UNSURE never counts)', dis === 'ARP-1:ARPITA,DREG-1:BRANCH', dis);
    const cp = (await call('GET', '/api/v12176/verify/compare?id=DREG-1', null, 'jaipur.t@example.com')).body;
    check('C4 compare (student pair) returns both entries, mobile last 4 only', cp.ok && cp.entries.length === 2 && cp.entries[0].id === '2612-28885' && JSON.stringify(cp).includes('••••1234') && !/mobile_raw/.test(JSON.stringify(cp)));
    const cf = (await call('GET', '/api/v12176/verify/compare?id=CASE-HANSRAJ', null, 'jaipur.t@example.com')).body;
    check('C5 compare (form pair) shows whether each is counted in totals', cf.ok && cf.entries.length === 2 && JSON.stringify(cf.entries[1]).includes('No (removed'));
    check('C6 compare of an item outside your list → 404', (await call('GET', '/api/v12176/verify/compare?id=SUS-1', null, 'jaipur.t@example.com')).status === 404);
    const dd = (await call('GET', '/api/v12176/admission-dup-check?mobile=%2B91%2098765%2043210&course=Tally', null, 'jaipur.t@example.com')).body;
    const dn = (await call('GET', '/api/v12176/admission-dup-check?mobile=9876543210&course=Excel', null, 'jaipur.t@example.com')).body;
    check('C7 duplicate-admission check: same mobile + course today → match; other course → none', dd.matches.length === 1 && dd.matches[0].id === '2612-9' && dn.matches.length === 0);
  } finally { srv.close(); }

  console.log('D. Invariants');
  const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const code = strip(engSrc);
  const w = (code.match(/(INSERT\s+INTO|UPDATE\s+\w+\s+SET|DELETE\s+FROM|TRUNCATE|ALTER\s+TABLE|DROP\s+TABLE)\s*\w*/gi) || []);
  check('D1 engine writes only samyak_verify_answers_v12176 (no form / admission / fee / cash / ledger write)', w.length === 1 && /samyak_verify_answers_v12176/.test(w[0]), w.join(','));
  check('D2 no hard deletes; answers table append-only by trigger', !/DELETE\s+FROM/i.test(code) && /BEFORE UPDATE OR DELETE ON samyak_verify_answers_v12176/.test(engSrc));
  let gasDiff = '';
  try { gasDiff = execFileSync('git', ['-C', REPO, 'diff', '--name-only', 'origin/main', '--', 'gas'], { encoding: 'utf8' }).trim(); } catch (_e) { gasDiff = ''; }
  check('D3 GAS @352 frozen (no gas/ change vs main)', gasDiff === '', gasDiff);
  check('D4 receipt pause untouched', !/SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED|receipts\/generate/.test(engSrc + cliSrc));
  const AT = String.fromCharCode(64);
  check('D5 no CMD email literal / secret value in new files', ![engSrc, cliSrc].some((s) => s.includes(['mmittal', '2000'].join('') + AT)) && !/(sk_live|AKIA[0-9A-Z]{12}|-----BEGIN)/.test(engSrc + cliSrc));
  check('D6 index.js mounts v12176 routes + boot schema job', /samyakV12176\.mountV12176Routes\(app, \{ getPool: \(\) => pool, samyakV700 \}\)/.test(idxSrc) && /samyakV12176\.startV12176BootJobs\(/.test(idxSrc));
  const boot = require(path.join(SERVER, 'samyak_v12154_boot_assets.js'));
  check('D7 assets wired: boot DEFER + classic HTML', JSON.stringify(boot).includes('samyak-v12176-verify.js') && /samyak-v12176-verify\.js\?v=12176&g=193/.test(read(path.join(SERVER, 'mumbai_v34_hybrid_engine.js'))));
  const bundles = JSON.parse(read(path.join(V260, 'samyak-bundles-v12154.json')));
  check('D8 boot bundle rebuilt with the v12176 client', (bundles.boot.files || []).includes('samyak-v12176-verify.js') && fs.existsSync(path.join(V260, bundles.boot.file)) && read(path.join(V260, bundles.boot.file)).includes('SamyakV12176'));
  const norm = (s) => s.replace(/\s+/g, ' ').trim();
  check('D9 migration file carries the same DDL as the engine', E.SCHEMA_SQL_V12176.every((s) => norm(migSrc).includes(norm(s))));
  check('D10 schema bootstrap: advisory lock + 60 s cool-down after a failure', /pg_advisory_xact_lock\(hashtext\('samyak_verify_schema_v12176'\)\)/.test(engSrc) && /schemaPromiseV12176 = null; \}, 60000/.test(engSrc));
  check('D11 client: answers say "recorded only", Hinglish question for counselors, compare inline, Why toggle', /recorded only/.test(cliSrc) && /it\.myStage === 'BRANCH'/.test(cliSrc) && /\/api\/v12176\/verify\/compare/.test(cliSrc) && /Why \/ Kyun\?/.test(cliSrc));
  check('D12 client: Mobile App Mode → full-screen sheet; summary tab only when server says isCmd', /smyk1214-mobile-mode/.test(cliSrc) && /s176-tab--sheet/.test(cliSrc) && /if \(V\.isCmd \|\| \(r && r\.isCmd\)\) tabs\.push\(\['summary'/.test(cliSrc));
  check('D13 duplicate-admission warning never blocks the submit (no preventDefault / disabled submit)', /only a warning; you can still submit/.test(cliSrc) && !/preventDefault|submit[^\n]{0,40}disabled\s*=\s*true/.test(cliSrc));

  console.log(`\nGate 196: ${pass}/${pass + fail} passed`);
  if (fail) { console.log('FAILED: ' + failures.join(' | ')); process.exit(1); }
  process.exit(0);
})().catch((e) => { console.error('Gate 196 crashed:', e && e.stack); process.exit(1); });
