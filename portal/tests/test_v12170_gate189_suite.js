'use strict';
/* Gate 189 — v12.1.70: Cash to HO / Bank Deposit false block (origin-token field), 2-layer idempotency (Cash to HO +
 * Custodian debit), /api/v12167 branch-names + snapshot 403 storm back-off, nurture-pool count never 500, one spotlight
 * search in flight, real submitter on the GAS reconcile bridge, Dev's Follow-Up Date quick filters (Franchise R103) +
 * Registration Date presets, lazy-module cache-bust, and the standing security locks.
 *  A. Static wiring.   B. Pure rules.   C. Routes on an in-memory app (fake database) — Bank Deposit submit end-to-end.
 *  D. Security invariants (receipts pause, GAS frozen, MM Vault, no secrets). */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const PORTAL = path.join(__dirname, '..');
const REPO = path.join(PORTAL, '..');
const V260 = path.join(PORTAL, 'public', 'portal-cdn', 'v260');
const SERVER = path.join(PORTAL, 'server');
const read = (p) => fs.readFileSync(p, 'utf8');
let pass = 0; let fail = 0; const failures = [];
function check(name, cond, detail) {
  if (cond) { pass++; console.log('  ✅ ' + name); } else { fail++; failures.push(name); console.log('  ❌ ' + name + (detail ? ' — ' + String(detail).slice(0, 500) : '')); }
}
const AT = String.fromCharCode(64);
const CMD = ['mmittal', '2000', AT, 'gmail.com'].join('');

(async () => {
  const capstone = require(path.join(SERVER, 'samyak_v12116_capstone_os_engine.js'));
  const crm = require(path.join(SERVER, 'samyak_v854_franchise_meritto_b2b_crm_engine.js'));
  const cap = read(path.join(SERVER, 'samyak_v12116_capstone_os_engine.js'));
  const v700 = read(path.join(V260, 'samyak-v700-apple-os.js'));
  const v12111 = read(path.join(V260, 'samyak-v12111-subtab-isolation-polish.js'));
  const v12167 = read(path.join(V260, 'samyak-v12167-release.js'));
  const v12168 = read(path.join(V260, 'samyak-v12168-release.js'));
  const v1049 = read(path.join(V260, 'samyak-v1049-automation-and-unified-help.js'));
  const v12161s = read(path.join(SERVER, 'samyak_v12161_release_engine.js'));
  const v12161c = read(path.join(V260, 'samyak-v12161-ux.js'));
  const v800 = read(path.join(SERVER, 'samyak_v800_clean_students_classic_forms_desks_and_factual_sync_engine.js'));
  const v51 = read(path.join(SERVER, 'samyak_v51_native_platform.js'));
  const crmSrc = read(path.join(SERVER, 'samyak_v854_franchise_meritto_b2b_crm_engine.js'));
  const pgPage = read(path.join(SERVER, 'samyak_v12128_verticals_pg_expenses_mm_parity_engine.js'));
  const crmClient = read(path.join(V260, 'samyak-v854-franchise-meritto-b2b.js'));
  const hybrid = read(path.join(SERVER, 'mumbai_v34_hybrid_engine.js'));

  // ------------------------------------------------------------------ A. static ----
  console.log('A. Static wiring');
  check('A1 origin-token answers formOriginToken + originToken + token aliases (the two clients read different names)',
    /formOriginToken: token, originToken: token, token, ttlSeconds/.test(cap));
  check('A2 header ₹ drawer reads formOriginToken first (was originToken only → empty token → every Cash to HO blocked)',
    /tokRes\.formOriginToken \|\| tokRes\.originToken \|\| tokRes\.token/.test(v700) && !/const originToken = \(tokRes && tokRes\.originToken\) \|\| '';/.test(v700));
  check('A3 Forms-tab modal reads formOriginToken (was j.token only)', /j\.formOriginToken \|\| j\.token \|\| j\.originToken/.test(v12111) && !/\(j && j\.ok && j\.token\) \? j\.token : ''/.test(v12111));
  check('A4 Cash to HO accepts the Forms-tab field names amountInr / bankProofRef / note',
    /b\.amountRs \|\| b\.amount \|\| b\.amountInr/.test(cap) && /b\.bankProofRef/.test(cap) && /b\.remarks \|\| b\.note/.test(cap));
  check('A5 both clients send one idempotency key per filled form and clear it after success; the Forms-tab button cannot double tap',
    /st\.idemKeyV12170/.test(v700) && /idempotencyKey: st\.idemKeyV12170/.test(v700) && /st\.idemKeyV12170 = '';/.test(v700)
    && /payload\.idempotencyKey = sBtn\.dataset\.idemV12170/.test(v12111) && /sBtn\.disabled = true/.test(v12111) && /sBtn\.disabled = false/.test(v12111));
  check('A6 Cash to HO: ON CONFLICT (txn_id) DO NOTHING + idempotentDuplicatePrevented (no second debit / Sheet push); custodian debit checks the key before the 10-min twin guard',
    /ON CONFLICT \(txn_id\) DO NOTHING/.test(cap) && /if \(!insHo\.rowCount\)/.test(cap) && /v12\.1\.70 layer 1/.test(cap) && /Idempotency guard \(layer 2\)/.test(cap));
  check('A7 branch-names + snapshot back off after a refused / failed call (v12167 + v12168)',
    /names\.at && Date\.now\(\) - names\.at < \(names\.map \? 10 : 5\) \* 60000/.test(v12167) && /names\.at && Date\.now\(\) - names\.at < \(names\.map \? 10 : 5\) \* 60000/.test(v12168)
    && /snap\.at && Date\.now\(\) - snap\.at < \(snap\.data \? 30000 : 300000\)/.test(v12167));
  check('A8 nurture-pool: heavy-read scans; the badge count answers count:null (never 500) when the scan is slow; the client shows "—"',
    /v12161-nurture-count samyak:heavy-read/.test(v12161s) && /if \(req\.query\.countOnly === '1'\) return res\.json\(\{ ok: true, count: null, partial: true/.test(v12161s) && /r\.count != null/.test(v12161c));
  check('A9 one spotlight search in flight per person (launcher + top search), 350 ms wait, newest text runs after',
    /spotBusyV12170/.test(v1049) && /\}, 350\);/.test(v1049) && /window\._spotBusy760/.test(v700) && /window\._spotLatest760 !== val/.test(v700));
  check('A10 GAS reconcile bridge stamps the real submitter (submitterEmailV12170) — CMD address only as last resort; tasks prefer the creator address',
    /staffEmail: submitterEmailV12170\(p\) \|\|/.test(v800) && /function submitterEmailV12170\(p\)/.test(v800) && /t\.createdByName \|\| cleanStr\(t\.createdByEmail\)\.toLowerCase\(\) \|\|/.test(v51));
  check('A11 follow-up filters on both list routes use the date part + FU_RANGE_V12170 (Yesterday / Last 7 / 15 / 30 / custom)',
    /FU_RANGE_V12170\(followUpFilter, todayYmd/.test(crmSrc) && /LEFT\(NULLIF\(next_follow_up,''\), 10\)/.test(crmSrc) && /FU_RANGE_V12170\(followUpFilterF, todayYmdFilter/.test(pgPage));
  const fuOpts = ['OVERDUE_ONLY', 'TODAY_ONLY', 'YESTERDAY', 'LAST_7_DAYS', 'LAST_15_DAYS', 'LAST_30_DAYS', 'CUSTOM'];
  check('A12 Follow-Up dropdown: Overdue, Today, Yesterday, Last 7 / 15 / 30 days, Custom range (From + To inputs, sent as fuFrom / fuTo)',
    fuOpts.every((o) => crmClient.includes(`<option value="${o}" \${ST854.followUpFilter === '${o}'`)) && /smyk854FuFromIn/.test(crmClient) && /smyk854FuToIn/.test(crmClient) && (crmClient.match(/fuFrom: ST854\.followUpFilter === 'CUSTOM'/g) || []).length === 2);
  const regOpts = ['TODAY', 'YESTERDAY', 'LAST_7_DAYS', 'LAST_30_DAYS', 'THIS_MONTH', 'LAST_MONTH'];
  check('A13 Registration Date filter (Portal Issues › Franchise 17:12): Today, Yesterday, Last 7, Last 30, This Month, Last Month + From / To',
    regOpts.every((o) => crmClient.includes(`<option value="${o}" \${ST854.datePreset === '${o}'`)) && /smyk854DateFromIn/.test(crmClient) && /smyk854DateToIn/.test(crmClient));
  check('A14 lazy Franchise CRM module cache-busted (immutable 1-year cache) → v=12170', /samyak-v854-franchise-meritto-b2b\.js\?v=12170/.test(hybrid));
  let bundleOk = false;
  try { bundleOk = /OK:/.test(execFileSync('node', [path.join(PORTAL, 'scripts', 'build_boot_bundles_v12154.js'), '--check'], { encoding: 'utf8' })); } catch (e) { bundleOk = false; }
  check('A15 boot bundles fresh (client edits rebuilt)', bundleOk);

  // ------------------------------------------------------------------ B. pure rules ----
  console.log('B. Pure rules');
  const idem = capstone.idemTxnIdV12170;
  const a1 = idem('HO-12116-', 'a' + AT + 'x.in', 'ck_abc12345');
  check('B1 idempotency id: same person + key → same id; other person → other id; short / odd key → "" (time id used)',
    a1 && a1 === idem('HO-12116-', 'A' + AT + 'X.in', 'ck_abc12345') && a1 !== idem('HO-12116-', 'b' + AT + 'x.in', 'ck_abc12345')
    && idem('HO-12116-', 'a' + AT + 'x.in', 'short') === '' && idem('HO-12116-', 'a' + AT + 'x.in', 'bad key!!') === '' && /^HO-12116-K[0-9A-F]{12}$/.test(a1));
  const tok = capstone.issuePortalFormOriginTokenV12116('a' + AT + 'x.in');
  check('B2 origin token verifies for its owner only', capstone.verifyPortalFormOriginTokenV12116(tok, 'a' + AT + 'x.in') && !capstone.verifyPortalFormOriginTokenV12116(tok, 'b' + AT + 'x.in') && !capstone.verifyPortalFormOriginTokenV12116('', 'a' + AT + 'x.in'));
  const addDays = (ymd, d) => new Date(Date.parse(ymd + 'T00:00:00Z') + d * 86400000).toISOString().slice(0, 10);
  const R = crm.FU_RANGE_V12170;
  const T = '2026-12-17';
  check('B3 FU window: Yesterday = 16-Dec; Last 7 = 11→17; Last 15 = 03→17; Last 30 = 18-Nov→17-Dec',
    JSON.stringify(R('YESTERDAY', T, addDays)) === JSON.stringify({ from: '2026-12-16', to: '2026-12-16' })
    && JSON.stringify(R('LAST_7_DAYS', T, addDays)) === JSON.stringify({ from: '2026-12-11', to: T })
    && JSON.stringify(R('LAST_15_DAYS', T, addDays)) === JSON.stringify({ from: '2026-12-03', to: T })
    && JSON.stringify(R('LAST_30_DAYS', T, addDays)) === JSON.stringify({ from: '2026-11-18', to: T }));
  check('B4 FU custom: swapped dates fixed, one-sided open range, junk / empty → no filter; ALL / TODAY handled elsewhere → null',
    JSON.stringify(R('CUSTOM', T, addDays, '2026-12-20', '2026-12-01')) === JSON.stringify({ from: '2026-12-01', to: '2026-12-20' })
    && JSON.stringify(R('CUSTOM', T, addDays, '2026-12-05', '')) === JSON.stringify({ from: '2026-12-05', to: '9999-12-31' })
    && R('CUSTOM', T, addDays, 'x', '') === null && R('ALL', T, addDays) === null && R('TODAY_ONLY', T, addDays) === null);

  // ------------------------------------------------------------------ C. routes ----
  console.log('C. Bank Deposit submit on an in-memory app');
  const routes = {};
  const app = { get: (p, fn) => { routes['GET ' + p] = fn; }, post: (p, fn) => { routes['POST ' + p] = fn; }, use: () => {}, put: () => {}, delete: () => {}, patch: () => {} };
  const db = { ho: new Map(), ledger: new Map(), outbox: new Map(), queries: [] };
  const run = async (sql, params = []) => {
    db.queries.push(sql);
    if (/INSERT INTO samyak_v12116_cash_to_ho/.test(sql)) { if (db.ho.has(params[0])) return { rows: [], rowCount: 0 }; db.ho.set(params[0], params); return { rows: [], rowCount: 1 }; }
    if (/INSERT INTO samyak_v1215_custodian_hisab_ledger/.test(sql)) { if (!db.ledger.has(params[0])) db.ledger.set(params[0], params); return { rows: [], rowCount: 1 }; }
    if (/INSERT INTO financial_ledger_outbox/.test(sql)) { if (!db.outbox.has(params[0])) db.outbox.set(params[0], params); return { rows: [], rowCount: 1 }; }
    return { rows: [], rowCount: 0 };
  };
  const pool = { query: run, connect: async () => ({ query: run, release: () => {} }) };
  capstone.mountV12116CapstoneOsRoutes(app, { getPool: () => pool });
  const call = async (key, { headers = {}, body = {}, query = {} } = {}) => {
    const out = { status: 200, body: null };
    const res = { setHeader: () => {}, status(c) { out.status = c; return this; }, json(b) { out.body = b; return this; }, send(b) { out.body = b; return this; } };
    await routes[key]({ headers, body, query, method: key.split(' ')[0] }, res);
    return out;
  };
  const cust = capstone.DESIGNATED_CUSTODIANS_V12116.zahid;
  const em = (cust.emails || [])[0];
  check('C0 a designated custodian address is available to the test (from the module, not typed)', Boolean(em));
  const h = { 'x-samyak-auth-email': em };
  const t1 = await call('GET /api/v12116/forms/origin-token', { headers: h });
  check('C1 origin-token: 200 with formOriginToken === originToken === token', t1.status === 200 && t1.body.formOriginToken && t1.body.formOriginToken === t1.body.originToken && t1.body.token === t1.body.formOriginToken);
  const noTok = await call('POST /api/v12116/forms/cash-to-ho', { headers: h, body: { destination: 'BANK_DEPOSIT', amountRs: 35200, utrOrSlipRef: 'UTR123456' } });
  check('C2 no token → still 403 EXTERNAL_FORM_BYPASS_BLOCKED (the lock itself is kept)', noTok.status === 403 && noTok.body.code === 'EXTERNAL_FORM_BYPASS_BLOCKED');
  // Header ₹ drawer shape (what samyak-v700 now sends)
  const drawerBody = { custodianKey: cust.key, destination: 'BANK_DEPOSIT', amountRs: 35200, utrOrSlipRef: 'UTR998877', proofUrl: 'data:image/jpeg;base64,' + 'A'.repeat(64), remarks: 'Bank Deposit slip', formOriginToken: t1.body.originToken, idempotencyKey: 'ckgate189drawer1' };
  const d1 = await call('POST /api/v12116/forms/cash-to-ho', { headers: h, body: drawerBody });
  check('C3 Bank Deposit ₹35,200 with UTR + slip from the header ₹ drawer → 200 saved (was 403 "Direct/external form submission blocked")',
    d1.status === 200 && d1.body && d1.body.ok === true && db.ho.size === 1, JSON.stringify(d1.body));
  const d2 = await call('POST /api/v12116/forms/cash-to-ho', { headers: h, body: drawerBody });
  check('C4 retry with the same idempotency key → 200 idempotentDuplicatePrevented; still ONE row, ONE ledger debit, ONE Sheet outbox row',
    d2.status === 200 && d2.body.idempotentDuplicatePrevented === true && db.ho.size === 1 && db.ledger.size === 1 && db.outbox.size === 1, JSON.stringify(d2.body));
  // Forms-tab shape (what samyak-v12111 sends: header token, amountInr / bankProofRef / note)
  const t2 = await call('GET /api/v12116/forms/origin-token', { headers: h });
  const f1 = await call('POST /api/v12116/forms/cash-to-ho', { headers: Object.assign({ 'x-samyak-form-origin-token': t2.body.token }, h), body: { email: em, destination: 'BANK_DEPOSIT', amountInr: 1200, bankProofRef: 'SLIP-77', note: 'Forms tab', idempotencyKey: 'fkgate189forms01' } });
  check('C5 Forms-tab Bank Deposit (amountInr / bankProofRef / note + header token) → 200 saved with ₹1,200 and the slip ref',
    f1.status === 200 && f1.body.ok === true && db.ho.size === 2 && Array.from(db.ho.values()).some((p) => Number(p[4]) === 1200 && p[5] === 'SLIP-77'), JSON.stringify(f1.body));
  const bad = await call('POST /api/v12116/forms/cash-to-ho', { headers: h, body: { destination: 'BANK_DEPOSIT', amountRs: 500, formOriginToken: (await call('GET /api/v12116/forms/origin-token', { headers: h })).body.token, idempotencyKey: 'ckgate189noslip1' } });
  check('C6 Bank Deposit without UTR or slip → 400 BANK_SLIP_REQUIRED (rule kept)', bad.status === 400 && bad.body.code === 'BANK_SLIP_REQUIRED');
  const other = await call('POST /api/v12116/forms/cash-to-ho', { headers: { 'x-samyak-auth-email': 'someone' + AT + 'example.in' }, body: { destination: 'BANK_DEPOSIT', amountRs: 500, utrOrSlipRef: 'U1', formOriginToken: capstone.issuePortalFormOriginTokenV12116('someone' + AT + 'example.in') } });
  check('C7 non-custodian with a valid token → 403 CUSTODIAN_ONLY_FORM (custodian lock kept)', other.status === 403 && other.body.code === 'CUSTODIAN_ONLY_FORM');

  // ------------------------------------------------------------------ D. security ----
  console.log('D. Security invariants');
  const rcpt = fs.readdirSync(SERVER).filter((f) => /v12132/.test(f)).map((f) => read(path.join(SERVER, f))).join('\n');
  check('D1 digital fee receipts still paused (disabledByCmd present; flag never forced on)', /disabledByCmd/.test(rcpt) && !/process\.env\.SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED\s*=(?!=)/.test(rcpt) && /SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED \|\| '0'\)\.trim\(\) === '1'/.test(rcpt));
  let gasDiff = 'x';
  try { gasDiff = execFileSync('git', ['-C', REPO, 'diff', '--name-only', 'origin/main', '--', 'gas', 'portal/gas'], { encoding: 'utf8' }).trim(); } catch (e) { gasDiff = 'git-error'; }
  check('D2 GAS @352 frozen — no changes under gas/ or portal/gas/ against origin/main', gasDiff === '', gasDiff);
  const vault = fs.readdirSync(SERVER).filter((f) => /v1040|v970/.test(f)).map((f) => read(path.join(SERVER, f))).join('\n');
  check('D3 MM Vault route still present with a 403 lock', /mm-and-samyak-vaults/.test(vault) && /403/.test(vault));
  const touched = [cap, v700, v12111, v12167, v12168, v1049, v12161s, v12161c, crmClient, pgPage].join('\n');
  check('D4 no secret values in touched files (no API-key / private-key / DSN patterns)', !/(AIza[0-9A-Za-z_-]{20}|BEGIN (RSA |EC )?PRIVATE KEY|postgres(ql)?:\/\/[^\s'"`]+:[^\s'"`]+@)/.test(touched));
  const countAt = (rel) => { try { return execFileSync('git', ['-C', REPO, 'show', 'origin/main:' + rel], { encoding: 'utf8', maxBuffer: 64 << 20 }).split(CMD).length - 1; } catch (e) { return -1; } };
  const clientRel = ['samyak-v12167-release.js', 'samyak-v12168-release.js', 'samyak-v1049-automation-and-unified-help.js', 'samyak-v854-franchise-meritto-b2b.js', 'samyak-v700-apple-os.js', 'samyak-v12111-subtab-isolation-polish.js'];
  const grew = clientRel.filter((f) => read(path.join(V260, f)).split(CMD).length - 1 > countAt('portal/public/portal-cdn/v260/' + f));
  check('D5 no new CMD address literal in any touched client file (pre-existing ones unchanged)', grew.length === 0, grew.join(', '));

  console.log(`\nGate 189: ${pass} passed, ${fail} failed`);
  if (fail) { console.log('FAILED: ' + failures.join(' | ')); process.exitCode = 1; }
  setTimeout(() => process.exit(process.exitCode || 0), 50).unref();
})().catch((e) => { console.log('Gate 189 crashed', e && e.stack); process.exit(1); });
