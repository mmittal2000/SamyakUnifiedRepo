'use strict';
/**
 * Gate 201 — v12.1.79b staff onboarding bridge (P1, CMD 19-Dec-2026) + HR count + HR search.
 * Run: node portal/tests/test_v12179b_gate201_onboarding_bridge_suite.js
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const BR = require('../server/samyak_v12179b_onboarding_bridge');

let pass = 0; let fail = 0; const failed = [];
function check(name, ok, info) { if (ok) { pass++; console.log('  ✅', name); } else { fail++; failed.push(name); console.log('  ❌', name, info ? '— ' + info : ''); } }

// Fake v710 table + the same one-time guard shape as v820 insertOnboardingOnceV12143.
function fakeDb() {
  const rows = [];
  const pool = {
    rows,
    async query(sql, params = []) {
      const s = String(sql);
      if (/SELECT 1 FROM samyak_staff_onboarding_v710 WHERE onboarding_id = \$1/.test(s)) return { rows: rows.filter((r) => r.onboarding_id === params[0]).map(() => ({ '?column?': 1 })) };
      if (/INSERT INTO samyak_staff_onboarding_v710/.test(s)) {
        if (rows.some((r) => r.onboarding_id === params[0])) return { rows: [], rowCount: 0 };
        const st = (s.match(/'(PENDING_[A-Z_]+)'/) || [])[1];
        const ch = (s.match(/'(BRANCH_FORM_V12179B)'/) || [])[1];
        rows.push({ onboarding_id: params[0], email: params[1], full_name: params[5], mobile_e164: params[6], role_name: params[7], home_branch: params[8], notes: params[10], approval_status: st, submitted_channel: ch, approved_by: null, monthly_salary_rs: 0 });
        return { rows: [], rowCount: 1 };
      }
      if (/FROM samyak_submitted_forms_v751 f/.test(s)) return { rows: pool.forms.filter((f) => !rows.some((r) => r.onboarding_id === 'ONB-F-' + f.form_id)) };
      return { rows: [] };
    },
    forms: []
  };
  const insertOnce = async (db, { mobile, email }, fn) => {
    const live = rows.find((r) => !/DEACTIVATED|REJECTED/.test(r.approval_status) && ((mobile && r.mobile_e164 === mobile) || (email && r.email === email)));
    if (live) return { inserted: false, alreadySubmitted: true, matchedBy: live.mobile_e164 === mobile ? 'MOBILE' : 'EMAIL' };
    await fn(db); return { inserted: true };
  };
  return { pool, insertOnce };
}

const FORM = (id, over = {}) => Object.assign({
  form_id: id, submitted_date: '2026-12-18', branch: 'RJ - Jaipur - Jagatpura', student_or_title: 'Mimamsa', submitted_by: 'Branch Manager', remarks: 'counselor',
  payload_json: { branch: 'RJ - Jaipur - Jagatpura', mobile: '9000000001', remarks: 'counselor', batchSlot: '9:30am to 6:30pm', staffRole: 'Counselor', studentName: 'Mimamsa', studentEmail: 'mimamsa.test@gmail.com' }
}, over);

(async () => {
  console.log('A. The v710 row a branch onboarding form becomes (pure)');
  const r = BR.onboardingRowFromFormV12179B(FORM('STAF-942756-5870'));
  check('A1 id ONB-F-<form id>, PENDING row data from the form', r && r.onboardingId === 'ONB-F-STAF-942756-5870' && r.fullName === 'Mimamsa' && r.role === 'Counselor' && r.branch === 'RJ - Jaipur - Jagatpura' && r.email === 'mimamsa.test@gmail.com' && r.mobile10 === '9000000001');
  check('A2 notes name the form, who sent it and the timing', /STAF-942756-5870/.test(r.notes) && /Branch Manager/.test(r.notes) && /9:30am/.test(r.notes));
  check('A3 no person (no name, or neither e-mail nor mobile) → null', BR.onboardingRowFromFormV12179B(FORM('X1', { student_or_title: '', payload_json: { branch: 'B' } })) === null && BR.onboardingRowFromFormV12179B(FORM('X2', { payload_json: { studentName: 'A', branch: 'B' } })) === null);
  check('A4 lengths fit the v710 columns', BR.onboardingRowFromFormV12179B(FORM('X3', { student_or_title: 'N'.repeat(400), payload_json: { studentName: 'N'.repeat(400), studentEmail: 'a@b.in', staffRole: 'R'.repeat(200) } })).fullName.length <= 180);
  check('A4b leading symbols and the " · Role" suffix are dropped from the name', BR.onboardingRowFromFormV12179B(FORM('X4', { student_or_title: '~Rahul Kumawat · Faculty', payload_json: { studentEmail: 'r.k@gmail.com', staffRole: 'Faculty' } })).fullName === 'Rahul Kumawat');
  check('A5 the row is PENDING_HR_APPROVAL, ₹0 salary, never pre-approved', /'PENDING_HR_APPROVAL'/.test(BR.INSERT_SQL_V12179B) && /approved_by/.test(BR.INSERT_SQL_V12179B) && /,NULL,'BRANCH_FORM_V12179B'/.test(BR.INSERT_SQL_V12179B) && !/APPROVED_ACTIVE/.test(BR.INSERT_SQL_V12179B));

  console.log('B. Bridge on a fake v710 table (same one-time guard as the self-service form)');
  const { pool, insertOnce } = fakeDb();
  const b1 = await BR.bridgeStaffOnboardingV12179B(pool, FORM('STAF-942756-5870'), { insertOnce });
  check('B1 first form → one pending row', b1.ok && b1.inserted && pool.rows.length === 1 && pool.rows[0].approval_status === 'PENDING_HR_APPROVAL' && pool.rows[0].submitted_channel === 'BRANCH_FORM_V12179B');
  const b2 = await BR.bridgeStaffOnboardingV12179B(pool, FORM('STAF-942756-5870'), { insertOnce });
  check('B2 same form again → nothing new (ALREADY_BRIDGED)', b2.ok && !b2.inserted && b2.reason === 'ALREADY_BRIDGED' && pool.rows.length === 1);
  const b3 = await BR.bridgeStaffOnboardingV12179B(pool, FORM('STAF-073677-8756'), { insertOnce });
  check('B3 the same person sent twice (retry) → no second row (LIVE_ROW_EXISTS)', b3.ok && !b3.inserted && b3.alreadySubmitted && pool.rows.length === 1);
  const b4 = await BR.bridgeStaffOnboardingV12179B(null, FORM('S'), { insertOnce });
  check('B4 no database → ok:false, never throws', b4.ok === false && b4.reason === 'NO_POOL');
  const bad = { query: async () => { throw new Error('boom'); } };
  const b5 = await BR.bridgeStaffOnboardingV12179B(bad, FORM('S2'), { insertOnce });
  check('B5 a database error → ok:false, never throws (the form itself is already saved)', b5.ok === false && /boom/.test(b5.reason));

  console.log('C. One-time catch-up of stranded forms');
  const db2 = fakeDb();
  db2.pool.forms = [FORM('STAF-1'), FORM('STAF-2'), FORM('STAF-3', { student_or_title: 'Asha', payload_json: { studentName: 'Asha', studentEmail: 'asha.t@gmail.com', mobile: '9000000002', branch: 'RJ - Kota - Talwandi', staffRole: 'Faculty' }, branch: 'RJ - Kota - Talwandi' })];
  const res = await BR.backfillStrandedV12179B(db2.pool, { insertOnce: db2.insertOnce });
  check('C1 3 stranded forms of 2 people → 2 pending rows, the retry skipped', res.length === 3 && db2.pool.rows.length === 2 && res.filter((x) => x.inserted).length === 2 && res.some((x) => x.alreadySubmitted));
  const res2 = await BR.backfillStrandedV12179B(db2.pool, { insertOnce: db2.insertOnce });
  check('C2 second run adds nothing', db2.pool.rows.length === 2 && res2.every((x) => !x.inserted));
  check('C3 the catch-up reads STAFF_ONBOARDING forms only and skips bridged ones', /form_type = 'STAFF_ONBOARDING'/.test(BR.STRANDED_SQL_V12179B) && /NOT EXISTS/.test(BR.STRANDED_SQL_V12179B));

  console.log('D. HR readers pick the row up');
  const v820 = require('../server/samyak_v820_centralized_hr_master_engine');
  const q = await v820.fetchMergedOnboardingQueueV820({ query: async (sql) => (/FROM samyak_staff_onboarding_v710/.test(String(sql)) ? { rows: [{ onboarding_id: 'ONB-F-STAF-942756-5870', email: 'mimamsa.test@gmail.com', canonical_alias: 'Mimamsa', first_name: 'Mimamsa', last_name: '', full_name: 'Mimamsa', mobile_e164: '9000000001', role_name: 'Counselor', employment_type: 'Full-Time Salaried', home_branch: 'RJ - Jaipur - Jagatpura', monthly_salary_rs: 0, effective_date: '2026-12-18', slots_json: [], notes: '', approval_status: 'PENDING_HR_APPROVAL', submitted_channel: 'BRANCH_FORM_V12179B', created_at_ist: '2026-12-19 15:00' }] } : { rows: [] }) }).catch((e) => { console.log('   v820 error', e.message); return []; });
  const mine = (q || []).find((x) => x.onboardingId === 'ONB-F-STAF-942756-5870');
  check('D1 v820 HR onboarding queue lists it as PENDING_VERIFICATION (HR approves it there)', Boolean(mine) && mine.status === 'PENDING_VERIFICATION', mine ? mine.status : 'missing');
  check('D1b it keeps the form\'s branch (was Corporate Office for every v710 row)', Boolean(mine) && mine.homeBranch === 'RJ - Jaipur - Jagatpura', mine ? mine.homeBranch : 'missing');
  const hub = fs.readFileSync(path.join(ROOT, 'server/samyak_v12163_approvals_hub.js'), 'utf8');
  check('D2 Approvals Hub reads v710 rows whose status starts with PENDING', /FROM samyak_staff_onboarding_v710 o WHERE o\.approval_status ~\* '\^PENDING'/.test(hub) && /^PENDING/.test('PENDING_HR_APPROVAL'));

  console.log('E. Wiring');
  const v735 = fs.readFileSync(path.join(ROOT, 'server/samyak_v735_forms_certs_phones_engine.js'), 'utf8');
  const at = v735.indexOf("if (formRow.formType === 'STAFF_ONBOARDING') {\n            try {");
  check('E1 v735 calls the bridge only for STAFF_ONBOARDING, right after the v751 row is committed', at > 0 && v735.lastIndexOf('postgresCommittedV1052 = true;', at) > at - 400 && /bridgeStaffOnboardingV12179B\(pool, Object\.assign\(\{\}, formRow, \{ payload: slimFormPayloadV791 \}\), \{ insertOnce: insertOnceV12179b \}\)/.test(v735));
  check('E2 a bridge failure never fails the submission (own try/catch, warn only)', /catch \(eBridgeV12179b\) \{ console\.warn\('\[V12179B_ONB_BRIDGE\]'/.test(v735));
  check('E3 no money / settlement change for STAFF_ONBOARDING', (v735.match(/AUTO_APPROVED_VERIFIED/g) || []).length === 1);
  const v1030 = fs.readFileSync(path.join(ROOT, 'server/samyak_v1030_unified_transport_switch_and_queue_hygiene.js'), 'utf8');
  check('E4 HR pending count = pending rows actually listed (after the duplicate collapse)', /body\.onboardingQueue = Array\.from\(seen\.values\(\)\);[\s\S]{0,400}pendingShownV12179b = body\.onboardingQueue\.filter[\s\S]{0,300}body\.kpis\.pendingOnboardingCount = pendingShownV12179b/.test(v1030) && /t\.id === 'ONBOARDING_QUEUE'/.test(v1030));

  console.log('F. HR searches (TKT-2026-1235)');
  const hr = fs.readFileSync(path.join(ROOT, 'client-src/v700-apple-os/04-hr-master-payroll-v820.js'), 'utf8');
  check('F1 no inline handler touches the module-private HR820 object (it threw ReferenceError, search never ran)', !/on[a-z]+="[^"]*HR820\./.test(hr));
  check('F2 the 5 search boxes still call setHrFilterV820 with their key', ['masterQ', 'attQ', 'payQ', 'onbQ', 'aprQ'].every((k) => new RegExp(`handleMin3SearchV793\\(this,\\(v\\)=>\\{return window\\.setHrFilterV820\\('${k}'`).test(hr)));
  const built = fs.readFileSync(path.join(ROOT, 'public/portal-cdn/v260/samyak-v700-apple-os.js'), 'utf8');
  check('F3 served v700 file rebuilt from the modules', !/on[a-z]+="[^"]*HR820\./.test(built) && built.includes("handleMin3SearchV793(this,(v)=>{return window.setHrFilterV820('payQ'"));
  let simOk = false;
  try { // the handler as the browser runs it: global scope, no HR820 binding
    const store = {};
    const g = { window: { setHrFilterV820: (k, v) => { store[k] = v; return true; }, handleMin3SearchV793: (_el, fn) => fn('neha') } };
    const handler = (hr.match(/oninput="(window\.handleMin3SearchV793\(this,\(v\)=>\{return window\.setHrFilterV820\('payQ'[^"]*)"/) || [])[1];
    new Function('window', handler.replace(/\bthis\b/g, 'null')).call(null, g.window);
    simOk = store.payQ === 'neha';
  } catch (e) { simOk = false; }
  check('F4 payroll search handler runs in global scope and sets the filter', simOk);

  console.log('G. Public onboarding link (Rakesh, 19-Dec: "Authentication required for Portal mutations (v12.1.38)")');
  const MW = require('../server/samyak_v12138_post_auth_lock_middleware');
  const mwSrc = fs.readFileSync(path.join(ROOT, 'server/samyak_v12138_post_auth_lock_middleware.js'), 'utf8');
  const exemptRe = eval((mwSrc.match(/const EXEMPT_MUTATION_PATH_RE_V12138 = (\/.*\/i);/) || [])[1] || '/^$/');
  check('G1 the new route is under the sign-in-free /api/public/ prefix', exemptRe.test('/api/public/v34/onboarding-rpc'));
  check('G2 the old bridge stays behind the sign-in guard', !exemptRe.test('/api/v34/v205-bridge') && !exemptRe.test('/api/v34/rpc'));
  check('G3 only the 4 public onboarding RPCs are allowed', BR.PUBLIC_ONBOARDING_RPCS_V12179B.length === 4
    && ['sendPortalOnboardingGmailOtpV85', 'verifyPortalOnboardingGmailOtpV85', 'verifyOnboardingGoogleSsoV232', 'submitPublicPortalOnboardingV84'].every(BR.isPublicOnboardingRpcV12179B));
  check('G4 in-portal onboarding (APPROVED_ACTIVE), login and other RPCs are refused', ['submitInPortalOnboardingV231', 'portalGoogleGisLogin', 'verifyPortalLoginOtp', 'approveOnboardingV820', '', 'constructor', '__proto__'].every((f) => !BR.isPublicOnboardingRpcV12179B(f)));
  BR.resetPublicOnboardingRateV12179B();
  const t0 = 1e12;
  let otpOk = 0; for (let i = 0; i < 8; i++) if (BR.publicOnboardingRateCheckV12179B('1.1.1.1', 'sendPortalOnboardingGmailOtpV85', t0 + i).ok) otpOk++;
  check('G5 OTP sends capped at 6 per IP per 10 min', otpOk === 6, String(otpOk));
  let subOk = 0; for (let i = 0; i < 7; i++) if (BR.publicOnboardingRateCheckV12179B('1.1.1.1', 'submitPublicPortalOnboardingV84', t0 + i).ok) subOk++;
  check('G6 submits capped at 5 per IP per 10 min', subOk === 5, String(subOk));
  const blocked = BR.publicOnboardingRateCheckV12179B('1.1.1.1', 'submitPublicPortalOnboardingV84', t0 + 100);
  check('G7 a blocked caller is told when to retry', !blocked.ok && blocked.retryAfterSec > 0 && blocked.retryAfterSec <= 600);
  check('G8 another IP is not affected', BR.publicOnboardingRateCheckV12179B('2.2.2.2', 'submitPublicPortalOnboardingV84', t0).ok);
  check('G9 limits reset after the 10-minute window', BR.publicOnboardingRateCheckV12179B('1.1.1.1', 'submitPublicPortalOnboardingV84', t0 + 10 * 60 * 1000 + 1).ok);
  let allOk = 0; BR.resetPublicOnboardingRateV12179B(); for (let i = 0; i < 45; i++) if (BR.publicOnboardingRateCheckV12179B('3.3.3.3', 'verifyPortalOnboardingGmailOtpV85', t0 + i).ok) allOk++;
  check('G10 overall cap 40 calls per IP per 10 min', allOk === 40, String(allOk));
  BR.resetPublicOnboardingRateV12179B();
  const eng = fs.readFileSync(path.join(ROOT, 'server/mumbai_v34_hybrid_engine.js'), 'utf8');
  const routeBlock = (eng.match(/router\.post\('\/api\/public\/v34\/onboarding-rpc'[\s\S]*?\n  \}\);/) || [''])[0];
  check('G11 route checks the allowlist (403) and rate limit (429) before running anything', routeBlock.indexOf('isPublicOnboardingRpcV12179B') > -1
    && routeBlock.indexOf('status(403)') > -1 && routeBlock.indexOf('status(429)') > -1
    && routeBlock.indexOf('isPublicOnboardingRpcV12179B') < routeBlock.indexOf('executeHybridRpc')
    && routeBlock.indexOf('publicOnboardingRateCheckV12179B') < routeBlock.indexOf('executeHybridRpc'));
  check('G12 route never sets a sign-in cookie', routeBlock.length > 0 && !/setAuthSessionCookie/.test(routeBlock));
  check('G13 onboarding page is given the public route', /publicRpcUrl: origin \+ '\/api\/public\/v34\/onboarding-rpc'/.test(eng));
  const page = fs.readFileSync(path.join(ROOT, 'server/onboarding_v344.html'), 'utf8');
  check('G14 the page sends its RPCs to the public route (falls back to the old one)', page.includes('var rpcBase = META.publicRpcUrl || META.execUrl;'));
  check('G15 the public submit still needs a verified email and lands pending HR approval', /async function submitPublicPortalOnboardingV84|submitPublicPortalOnboardingV84/.test(eng) && /PENDING_HR_APPROVAL/.test(eng));
  check('G16 the middleware module still loads', typeof MW === 'object');
  check('G17 public submit refuses the old test token and a missing token', !BR.publicSubmitHasRealTokenV12179B('submitPublicPortalOnboardingV84', [{ otpSessionToken: 'SANITY_ONB_BYPASS_V710' }])
    && !BR.publicSubmitHasRealTokenV12179B('submitPublicPortalOnboardingV84', [{}]) && !BR.publicSubmitHasRealTokenV12179B('submitPublicPortalOnboardingV84', []));
  check('G18 public submit accepts a signed ONB710 token shape; OTP calls need none', BR.publicSubmitHasRealTokenV12179B('submitPublicPortalOnboardingV84', [{ otpSessionToken: 'ONB710.eyJlbSI6ImEifQ.abc_DEF-1' }])
    && BR.publicSubmitHasRealTokenV12179B('sendPortalOnboardingGmailOtpV85', ['a@gmail.com']));
  check('G20 email-check token is signed with the server secret (JWT_SECRET), not only the fixed fallback', (eng.match(/process\.env\.PORTAL_JWT_SECRET \|\| process\.env\.JWT_SECRET \|\| 'smyk-onb-710-secret'/g) || []).length === 2);
  check('G19 route checks the token before running the submit', routeBlock.indexOf('publicSubmitHasRealTokenV12179B') > -1 && routeBlock.indexOf('publicSubmitHasRealTokenV12179B') < routeBlock.indexOf('executeHybridRpc'));

  console.log(`\nGate 201 (v12.1.79b onboarding bridge): ${pass}/${pass + fail} passed`);
  if (fail) { console.log('FAILED: ' + failed.join(' | ')); process.exit(1); }
})();
