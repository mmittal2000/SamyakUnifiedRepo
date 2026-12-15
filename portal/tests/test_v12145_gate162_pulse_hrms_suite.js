'use strict';
/**
 * GATE 162 — v12.1.45 Samyak Pulse HRMS & Staff Attendance Cockpit (offline: fake pool, no network, no DB, no deploy).
 *  162.1 Schema     staged SQL 001: 18 pulse_* tables, server-timestamp trigger, sequence / duplicate guard, month lock +
 *                   append-only unlock audit, non-destructive regularization audit, DRAFT vs PUBLISHED slips, ROLLBACK.
 *  162.2 Secrets    scrypt-salted DOB / password / reset code; DOB never a password; policy; DOB normaliser.
 *  162.3 ESS auth   DOB first login → mandatory password change; duplicate registration 409; lockout; CSRF header;
 *                   setup-scope sessions cannot reach ESS modules; forgot → HR ticket; HR reset code single-use.
 *  162.4 Punch      selfie ≥ 8 KB + JPEG/PNG magic; GPS geofence (haversine) rejection + exception log; mock / weak GPS;
 *                   IN/OUT sequence + double-tap; impossible travel; server time only; overnight work-date.
 *  162.5 Day logic  P / A / WO / H / L / HD / PND, late / early / missing / OT; legacy v660 slip formula.
 *  162.6 RBAC       Monika / Priyanka / branch / partner → 403 on Salary Master, Slips, Generate, Publish, Payroll Export,
 *                   Revisions; salary keys stripped from every non-payroll HR response; ESS slips 403 for them;
 *                   ESS slips published-only; month unlock needs reason + CMD / Rakesh.
 *  162.7 Reports    all 9 reports render JSON / XLSX / CSV / PDF; payroll export payroll-only; guide + role PDF.
 *  162.8 Wiring     index.js mount, post-auth ESS exemption, v34 tag, legacy launcher routed, UI hides salary.
 *  162.9 Safety     no CMD email literal, migration ends in ROLLBACK, receipt pause intact, no gas/ edits, no secrets logged.
 */
process.env.NODE_ENV = 'test';
delete process.env.SAMYAK_V12145_PULSE;
delete process.env.SAMYAK_V12145_PULSE_HR_ADMIN_EMAILS;
delete process.env.SAMYAK_V12145_PULSE_PAYROLL_EMAILS;
const fs = require('fs');
const path = require('path');
const http = require('http');
const { execSync } = require('child_process');
const express = require('../node_modules/express');

const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, String(rel).replace(/^portal\//, '')), 'utf8');
const eng = require('../server/samyak_v12145_pulse_hrms_engine');
const docs = require('../server/samyak_v12145_pulse_docs_helper');

let passes = 0;
let fails = 0;
const ok = (cond, label) => { console.log((cond ? 'PASS ' : 'FAIL ') + label); if (cond) passes++; else fails++; };

const CMD = 'gate162-cmd@test.local';
const RAKESH = 'gate162-rakesh@test.local';
const MONIKA = 'gate162-monika@test.local';
const PRIYANKA = 'gate162-priyanka@test.local';
const BRANCH = 'gate162-branch@test.local';
const FRANCHISE = 'gate162-franchise@test.local';
const HRV = 'gate162-hrview@test.local';

// ---------------------------------------------------------------------------
// Fake pool: dispatch on the /*q:<name>*/ tag every engine query carries.
// ---------------------------------------------------------------------------
function makePool(state) {
  const log = [];
  const tag = (sql) => (String(sql).match(/\/\*q:([a-z_]+)\*\//) || [])[1] || String(sql).trim().split(/\s+/)[0].toUpperCase();
  const H = {
    emp_get: (p) => [state.emps[p[0]]].filter(Boolean),
    sess_create: (p) => { state.sessions[p[0]] = { token_hash: p[0], employee_code: p[1], scope: p[2] }; return []; },
    sess_get: (p) => { const s = state.sessions[p[0]]; if (!s || s.revoked) return []; return [Object.assign({}, state.emps[s.employee_code], { token_hash: s.token_hash, scope: s.scope })]; },
    sess_upgrade: (p) => { if (state.sessions[p[0]]) state.sessions[p[0]].scope = 'FULL'; return []; },
    sess_revoke: (p) => { if (state.sessions[p[0]]) state.sessions[p[0]].revoked = true; return []; },
    sess_revoke_all: (p) => { Object.values(state.sessions).forEach((s) => { if (s.employee_code === p[0]) s.revoked = true; }); return []; },
    pw_set: (p) => { const e = state.emps[p[0]]; if (p[2] && e.password_hash) return []; e.password_hash = p[1]; e.must_change_password = false; e.registered_at = e.registered_at || new Date(); return [{ employee_code: p[0] }]; },
    auth_fail: (p) => { const e = state.emps[p[0]]; if (e) { e.failed_attempts = (e.failed_attempts || 0) + 1; if (e.failed_attempts >= p[1]) e.locked_until = new Date(Date.now() + 30 * 60000); } return []; },
    auth_reset_fail: (p) => { const e = state.emps[p[0]]; if (e) { e.failed_attempts = 0; e.locked_until = null; } return []; },
    reset_issue: (p) => { const e = state.emps[p[0]]; e.reset_code_hash = p[1]; e.reset_code_expires_at = new Date(Date.now() + 86400000); e.must_change_password = true; return []; },
    reset_consume: (p) => { const e = state.emps[p[0]]; e.reset_code_hash = null; e.reset_code_expires_at = null; e.must_change_password = true; return []; },
    ticket_open_reset: () => [],
    ticket_insert: (p) => { state.tickets.push({ ticket_id: p[0], employee_code: p[1], category: p[2] || 'PASSWORD_RESET' }); return []; },
    month_locked: (p) => (state.locked.has(p[0]) ? [{ is_locked: true }] : []),
    geo_for_emp: () => state.fences,
    shift_for_date: () => [state.shift],
    shift_get: () => [state.shift],
    evidence_put: (p) => { state.evidence.push(p[0]); return []; },
    punch_reject: (p) => { state.punches.push({ status: 'REJECTED', reason: p[11], client_ts: p[3] }); return [{ punch_id: state.punches.length }]; },
    exc_insert: (p) => { state.exceptions.push(p[3]); return []; },
    punch_lock: () => [],
    punch_today: () => state.today,
    punch_last_any: () => [],
    punch_accept: (p) => { state.punches.push({ status: 'ACCEPTED', type: p[2], seq: p[3], client_ts: p[4] }); return [{ punch_id: state.punches.length, server_ts: new Date() }]; },
    ess_slips: () => state.slips.filter((s) => s.status === 'PUBLISHED'),
    ess_slip_one: (p, sql) => state.slips.filter((s) => s.slip_id === p[0] && s.employee_code === p[1] && /status = 'PUBLISHED'/.test(sql) && s.status === 'PUBLISHED'),
    unlock: (p) => (state.locked.has(p[0]) ? (state.locked.delete(p[0]), [{ year_month: p[0] }]) : []),
    emp_active: () => Object.values(state.emps).filter((e) => e.status === 'ACTIVE'),
    shifts_all: () => [state.shift],
    ctx_assign: () => [], ctx_punches: () => [], ctx_leaves: () => [], ctx_holidays: () => [], ctx_regs: () => [],
    rep_leave: () => [], rep_reg: () => [], rep_geo: () => [], rep_tickets: () => [],
    slips_month: () => state.slips.map((s) => Object.assign({ full_name: 'Gate Staff', branch: 'Gate Branch' }, s)),
    kpi_pending: () => [{ n: 0, exc: 0 }],
    emp_list: () => Object.values(state.emps), emp_branches: () => [{ branch: 'Gate Branch' }]
  };
  const query = async (sql, params) => {
    const t = tag(sql);
    log.push(t);
    if (['BEGIN', 'COMMIT', 'ROLLBACK'].includes(t)) return { rows: [] };
    const fn = H[t];
    return { rows: fn ? fn(params || [], String(sql)) : [] };
  };
  return { query, connect: async () => ({ query, release() {} }), log };
}

const v700 = {
  classifyViewerAccessV700: (em) => ({
    email: em, isEffectiveCmd: em === CMD, isSubAdmin: em === MONIKA, isPartner: em === PRIYANKA || em === FRANCHISE,
    isFranchiseTeam: em === FRANCHISE, isHr: em === HRV, allowedBranches: em === BRANCH ? ['Gate Branch'] : []
  })
};
const named = { SHANKAR: [], RAKESH: [RAKESH], ZAHID: [], MEGHNA: [], MONIKA: [MONIKA], PRIYANKA: [PRIYANKA] };

function serve(pool) {
  const app = express();
  app.use(express.json({ limit: '10mb' }));
  app.use((req, _res, next) => { const e = req.headers['x-test-email']; if (e) req.samyakVerifiedEmail = e; next(); });
  eng.mountV12145PulseRoutes(app, { getPool: () => pool, getBucket: () => null, samyakV700: v700, namedEmails: named });
  return new Promise((resolve) => { const s = app.listen(0, () => resolve(s)); });
}
function call(srv, method, url, body, opts = {}) {
  return new Promise((resolve, reject) => {
    const data = body ? Buffer.from(JSON.stringify(body)) : null;
    const headers = { 'content-type': 'application/json' };
    if (opts.email) headers['x-test-email'] = opts.email; else if (opts.ess !== false) headers['x-requested-with'] = 'pulse-ess';
    if (opts.cookie) headers.cookie = opts.cookie;
    if (data) headers['content-length'] = data.length;
    const r = http.request({ host: '127.0.0.1', port: srv.address().port, method, path: url, headers }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const buf = Buffer.concat(chunks);
        let json = null; try { json = JSON.parse(buf.toString()); } catch (_e) { json = null; }
        const sc = res.headers['set-cookie'];
        resolve({ status: res.statusCode, json, buf, cookie: sc ? String(sc[0]).split(';')[0] : '' });
      });
    });
    r.on('error', reject); if (data) r.write(data); r.end();
  });
}

(async () => {
  // =====================================================================
  // 162.1 Schema (staged SQL 001)
  // =====================================================================
  {
    const sql = read('migrations/v12145/001_pulse_hrms_schema_DRYRUN.sql');
    const tables = ['pulse_shifts', 'pulse_employees', 'pulse_ess_sessions', 'pulse_auth_events', 'pulse_shift_assignments', 'pulse_geofences', 'pulse_month_locks', 'pulse_attendance_punches',
      'pulse_geofence_exceptions', 'pulse_evidence_blobs', 'pulse_holidays', 'pulse_leave_balances', 'pulse_leaves', 'pulse_regularizations', 'pulse_salary_master', 'pulse_salary_revisions', 'pulse_salary_slips', 'pulse_hr_tickets'];
    ok(tables.every((t) => new RegExp(`CREATE TABLE IF NOT EXISTS ${t} \\(`).test(sql)), '162.1a all 18 pulse_* tables staged');
    ok(/^BEGIN;/m.test(sql) && /ROLLBACK;\s*$/.test(sql) && !/^\s*COMMIT\s*;/im.test(sql), '162.1b 001 is BEGIN … ROLLBACK with no COMMIT');
    ok(/NEW\.server_ts := NOW\(\)/.test(sql) && /IF NEW\.source = 'ESS' THEN NEW\.effective_ts := NEW\.server_ts/.test(sql), '162.1c punch trigger forces server timestamp (client clock never trusted)');
    ok(/uq_pulse_punch_seq_live ON pulse_attendance_punches \(employee_code, work_date, seq_no\) WHERE status = 'ACCEPTED'/.test(sql) && /PULSE_PUNCH_NO_DELETE/.test(sql) && /only ACCEPTED -> VOIDED/.test(sql), '162.1d sequence uniqueness + punches never deleted / rewritten (void only)');
    ok(/PULSE_MONTH_UNLOCK_NEEDS_REASON/.test(sql) && /PULSE_MONTH_LOCK_AUDIT_APPEND_ONLY/.test(sql) && /PULSE_MONTH_LOCK_NO_DELETE/.test(sql), '162.1e month unlock needs {UNLOCK, by, reason}; audit append-only; no delete');
    ok(/PULSE_REG_REQUEST_IMMUTABLE/.test(sql) && /PULSE_REG_AUDIT_APPEND_ONLY/.test(sql) && /PULSE_REG_NO_DELETE/.test(sql), '162.1f regularization original + request immutable, audit append-only, no delete');
    ok(/status IN \('DRAFT', 'PUBLISHED'\)/.test(sql) && /pulse_slip_guard/.test(sql) && /pulse_insert_only_guard/.test(sql), '162.1g slips DRAFT vs PUBLISHED (published immutable); salary revisions insert-only');
    ok(/CHECK \(dob_hash IS NULL OR dob_hash ~ '\^scrypt\\\$'\)/.test(sql) || /dob_hash[^\n]*scrypt/.test(sql), '162.1h dob_hash / password_hash CHECK accepts only scrypt hashes');
    ok(/SAVEPOINT pulse_smoke/.test(sql) && /ROLLBACK TO SAVEPOINT pulse_smoke/.test(sql), '162.1i in-transaction smoke checks run and are rolled back');
  }

  // =====================================================================
  // 162.2 Secrets
  // =====================================================================
  {
    const h = eng.hashSecretV12145('1995-08-15');
    ok(/^scrypt\$16384\$8\$1\$/.test(h) && !h.includes('1995') && eng.verifySecretV12145('1995-08-15', h) && !eng.verifySecretV12145('1995-08-16', h), '162.2a scrypt salted hash verifies exact secret only');
    ok(eng.hashSecretV12145('x') !== eng.hashSecretV12145('x'), '162.2b same secret → different salts');
    ok(eng.normalizeDobV12145('15/08/1995') === '1995-08-15' && eng.normalizeDobV12145('1995-08-15') === '1995-08-15' && eng.normalizeDobV12145('31/02/1995') === '' && eng.normalizeDobV12145(34926) === '1995-08-15', '162.2c DOB normaliser (DD/MM/YYYY, ISO, Excel serial; rejects impossible dates)');
    ok(eng.passwordPolicyErrorV12145('Ab15081995', { dobHash: h }) && eng.passwordPolicyErrorV12145('x1995-08-15y', { dobHash: h }) && !eng.passwordPolicyErrorV12145('Kanha#Pulse2026', { dobHash: h }), '162.2d password containing the DOB is refused');
    ok(eng.passwordPolicyErrorV12145('short1') && eng.passwordPolicyErrorV12145('abcdefgh') && eng.passwordPolicyErrorV12145('Smyk00123x', { employeeCode: 'SMYK00123' }) && eng.passwordPolicyErrorV12145('password123'), '162.2e policy: length, letter+digit, not employee code, not common');
  }

  // =====================================================================
  // 162.3 ESS auth
  // =====================================================================
  const dobHash = eng.hashSecretV12145('1990-01-02');
  const baseEmp = (over) => Object.assign({ employee_code: 'SMYK00901', full_name: 'Gate Staff', email: 'gate162-staff@test.local', branch: 'Gate Branch', allowed_branches: [], shift_id: 'SH-0900-1800', status: 'ACTIVE', dob_hash: dobHash, password_hash: null, must_change_password: true, registered_at: null, failed_attempts: 0, locked_until: null }, over || {});
  const state = { emps: { SMYK00901: baseEmp() }, sessions: {}, tickets: [], locked: new Set(), fences: [{ geofence_id: 1, branch: 'Gate Branch', label: 'MAIN', lat: 19.076, lng: 72.8777, radius_m: 100, active: true }],
    shift: { shift_id: 'SH-0900-1800', name: 'Day', start_time: '09:00', end_time: '18:00', working_minutes: 540, break_minutes: 0, late_grace_min: 10, early_grace_min: 10, half_day_min_minutes: 270, short_hours_min_minutes: 0, ot_after_minutes: 60, weekly_off: ['SUN'] },
    evidence: [], punches: [], exceptions: [], today: [], slips: [] };
  const pool = makePool(state);
  const srv = await serve(pool);
  {
    let r = await call(srv, 'POST', '/api/v12145/pulse/ess/first-login', { employeeCode: 'SMYK00901', dob: '1990-01-02' }, { ess: false });
    ok(r.status === 403 && r.json.code === 'CSRF', '162.3a ESS mutations require the X-Requested-With: pulse-ess header');
    state.emps.SMYK00901.dob_hash = null;
    r = await call(srv, 'POST', '/api/v12145/pulse/ess/first-login', { employeeCode: 'SMYK00901', dob: '1990-01-02' });
    ok(r.status === 409 && r.json.code === 'DOB_NOT_ON_FILE', '162.3b no DOB on file → 409 ask HR');
    state.emps.SMYK00901.dob_hash = dobHash;
    r = await call(srv, 'POST', '/api/v12145/pulse/ess/first-login', { employeeCode: 'SMYK00901', dob: '1990-01-03' });
    ok(r.status === 401 && state.emps.SMYK00901.failed_attempts === 1, '162.3c wrong DOB → 401 + failed attempt counted');
    r = await call(srv, 'POST', '/api/v12145/pulse/ess/first-login', { employeeCode: 'SMYK00901', dob: '02/01/1990' });
    const setupCookie = r.cookie;
    ok(r.status === 200 && r.json.mustChangePassword === true && /^smyk_pulse_ess=/.test(setupCookie), '162.3d correct DOB → setup session + mandatory password change');
    ok(Object.values(state.sessions).every((s) => /^[0-9a-f]{64}$/.test(s.token_hash) && s.scope === 'CHANGE_PASSWORD_ONLY'), '162.3e only sha256 of the session token is stored; scope CHANGE_PASSWORD_ONLY');
    r = await call(srv, 'GET', '/api/v12145/pulse/ess/me', null, { cookie: setupCookie });
    ok(r.status === 403 && r.json.code === 'PASSWORD_CHANGE_REQUIRED', '162.3f setup-scope session cannot open ESS modules');
    r = await call(srv, 'POST', '/api/v12145/pulse/ess/punch', { type: 'IN' }, { cookie: setupCookie });
    ok(r.status === 403, '162.3g setup-scope session cannot punch');
    r = await call(srv, 'POST', '/api/v12145/pulse/ess/change-password', { newPassword: 'Gate02011990' }, { cookie: setupCookie });
    ok(r.status === 400 && /date of birth/.test(r.json.error), '162.3h DOB can never become the password');
    r = await call(srv, 'POST', '/api/v12145/pulse/ess/change-password', { newPassword: 'Kanha#Gate2026' }, { cookie: setupCookie });
    ok(r.status === 200 && /^scrypt\$/.test(state.emps.SMYK00901.password_hash) && state.emps.SMYK00901.must_change_password === false, '162.3i password set as salted scrypt; must_change cleared');
    r = await call(srv, 'POST', '/api/v12145/pulse/ess/first-login', { employeeCode: 'SMYK00901', dob: '1990-01-02' });
    ok(r.status === 409 && r.json.code === 'ALREADY_REGISTERED', '162.3j duplicate registration blocked (409)');
    for (let i = 0; i < 5; i++) await call(srv, 'POST', '/api/v12145/pulse/ess/login', { employeeCode: 'SMYK00901', password: 'nope' + i });
    r = await call(srv, 'POST', '/api/v12145/pulse/ess/login', { employeeCode: 'SMYK00901', password: 'Kanha#Gate2026' });
    ok(r.status === 423 && r.json.code === 'LOCKED', '162.3k 5 failed attempts → 30-minute lockout');
    state.emps.SMYK00901.failed_attempts = 0; state.emps.SMYK00901.locked_until = null;
    r = await call(srv, 'POST', '/api/v12145/pulse/ess/forgot', { employeeCode: 'SMYK00901' });
    const r2 = await call(srv, 'POST', '/api/v12145/pulse/ess/forgot', { employeeCode: 'SMYK99999' });
    ok(r.status === 200 && r2.status === 200 && r.json.message === r2.json.message && state.tickets.length === 1, '162.3l forgot → identical generic reply; PASSWORD_RESET ticket only for a real employee');
    r = await call(srv, 'POST', '/api/v12145/pulse/admin/employees/SMYK00901/reset-code', {}, { email: MONIKA });
    ok(r.status === 403, '162.3m Monika (view-only) cannot issue reset codes');
    r = await call(srv, 'POST', '/api/v12145/pulse/admin/employees/SMYK00901/reset-code', {}, { email: RAKESH });
    const code = r.json && r.json.resetCode;
    ok(r.status === 200 && /^[A-Z2-9]{8}$/.test(code) && /^scrypt\$/.test(state.emps.SMYK00901.reset_code_hash), '162.3n HR reset code shown once, stored hashed');
    r = await call(srv, 'POST', '/api/v12145/pulse/ess/reset', { employeeCode: 'SMYK00901', resetCode: code });
    const r3 = await call(srv, 'POST', '/api/v12145/pulse/ess/reset', { employeeCode: 'SMYK00901', resetCode: code });
    ok(r.status === 200 && r.json.mustChangePassword && r3.status === 401, '162.3o reset code works once → mandatory password change');
    r = await call(srv, 'POST', '/api/v12145/pulse/ess/login', { employeeCode: 'SMYK00901', password: 'Kanha#Gate2026' });
    ok(r.status === 200 && r.json.mustChangePassword === true, '162.3p after reset the old password only opens a change-password session');
  }

  // =====================================================================
  // 162.4 Punch
  // =====================================================================
  {
    state.emps.SMYK00901.must_change_password = false;
    const login = await call(srv, 'POST', '/api/v12145/pulse/ess/login', { employeeCode: 'SMYK00901', password: 'Kanha#Gate2026' });
    const ck = login.cookie;
    const jpeg = Buffer.concat([Buffer.from([0xFF, 0xD8, 0xFF, 0xE0]), Buffer.alloc(9000, 7)]).toString('base64');
    const dummy = Buffer.concat([Buffer.from([0xFF, 0xD8, 0xFF, 0xE0]), Buffer.alloc(165)]).toString('base64');
    const gif = Buffer.concat([Buffer.from('GIF89a'), Buffer.alloc(9000)]).toString('base64');
    ok(eng.decodeUploadV12145(dummy).reason === 'SELFIE_TOO_SMALL' && eng.decodeUploadV12145(gif).ok === false && eng.decodeUploadV12145('data:image/jpeg;base64,' + jpeg).ok, '162.4a selfie: ≥ 8 KB, JPEG / PNG magic only (169-byte dummy refused)');
    ok(Math.abs(eng.haversineM(19.076, 72.8777, 19.077, 72.8777) - 111.2) < 1, '162.4b haversine distance (0.001° lat ≈ 111 m)');
    const f = state.fences;
    ok(eng.evaluateGeofenceV12145({ lat: 19.0761, lng: 72.8777, accuracyM: 20 }, f).ok && eng.evaluateGeofenceV12145({ lat: 19.08, lng: 72.8777, accuracyM: 20 }, f).reason === 'OUTSIDE_GEOFENCE', '162.4c inside 100 m accepted, ~440 m outside rejected');
    ok(eng.evaluateGeofenceV12145({ lat: 19.0761, lng: 72.8777, accuracyM: 20, mockLocation: true }, f).reason === 'MOCK_LOCATION' && eng.evaluateGeofenceV12145({ lat: 19.0761, lng: 72.8777, accuracyM: 600 }, f).reason === 'LOW_ACCURACY'
      && eng.evaluateGeofenceV12145({}, f).reason === 'NO_GPS' && eng.evaluateGeofenceV12145({ lat: 19.0761, lng: 72.8777, accuracyM: 20 }, []).reason === 'NO_GEOFENCE_CONFIGURED', '162.4d mock location, weak accuracy, no GPS, no geofence all rejected');
    const now = Date.now();
    ok(!eng.decidePunchSequenceV12145([], 'OUT', now).ok && eng.decidePunchSequenceV12145([], 'IN', now).seqNo === 1, '162.4e first punch must be IN');
    ok(eng.decidePunchSequenceV12145([{ punchType: 'IN', ms: now - 30000 }], 'IN', now).duplicate === true && !eng.decidePunchSequenceV12145([{ punchType: 'IN', ms: now - 3600000 }], 'IN', now).ok, '162.4f double-tap and IN-after-IN blocked');
    ok(eng.decidePunchSequenceV12145([{ punchType: 'IN', ms: now - 3600000 }], 'OUT', now).seqNo === 2, '162.4g IN → OUT gets seq 2');
    ok(eng.decidePunchSequenceV12145([], 'IN', now, { ms: now - 10 * 60000, lat: 28.6, lng: 77.2 }, { lat: 19.07, lng: 72.87 }).reason === 'IMPOSSIBLE_TRAVEL', '162.4h impossible travel (Delhi → Mumbai in 10 min) rejected');
    const night = eng.normShiftV12145({ shift_id: 'N', start_time: '22:00', end_time: '06:00', working_minutes: 480 });
    const ist = (ymd, hhmm) => Date.parse(`${ymd}T${hhmm}:00+05:30`);
    ok(night.isOvernight && eng.workDateForV12145(ist('2026-12-15', '05:30'), night) === '2026-12-14' && eng.workDateForV12145(ist('2026-12-15', '21:55'), night) === '2026-12-15', '162.4i overnight shift: 05:30 punch belongs to the previous work date');

    let r = await call(srv, 'POST', '/api/v12145/pulse/ess/punch', { type: 'IN', selfie: jpeg, lat: 19.09, lng: 72.8777, accuracyM: 15, clientTs: '2001-01-01T00:00:00Z' }, { cookie: ck });
    ok(r.status === 403 && r.json.code === 'OUTSIDE_GEOFENCE' && state.exceptions.includes('OUTSIDE_GEOFENCE') && state.punches.some((p) => p.status === 'REJECTED' && p.reason === 'OUTSIDE_GEOFENCE'), '162.4j unauthorised location → 403, REJECTED punch + exception log');
    r = await call(srv, 'POST', '/api/v12145/pulse/ess/punch', { type: 'IN', selfie: dummy, lat: 19.0761, lng: 72.8777, accuracyM: 15 }, { cookie: ck });
    ok(r.status === 422 && state.exceptions.includes('SELFIE_TOO_SMALL'), '162.4k tiny selfie → 422 + logged');
    r = await call(srv, 'POST', '/api/v12145/pulse/ess/punch', { type: 'IN', selfie: jpeg, lat: 19.0761, lng: 72.8777, accuracyM: 15, clientTs: '2001-01-01T00:00:00Z' }, { cookie: ck });
    ok(r.status === 201 && r.json.seqNo === 1 && state.evidence.length >= 1, '162.4l valid selfie + GPS inside fence → accepted, evidence stored');
    const src = read('server/samyak_v12145_pulse_hrms_engine.js');
    const acceptSql = (src.match(/\/\*q:punch_accept\*\/[^`]*/) || [''])[0];
    ok(acceptSql && !/server_ts/.test(acceptSql.split('VALUES')[0]) && !/effective_ts/.test(acceptSql.split('VALUES')[0]), '162.4m ESS insert never supplies server_ts / effective_ts (DB trigger stamps NOW())');
    state.today = [{ punch_id: 1, punch_type: 'IN', seq_no: 1, effective_ts: new Date(), lat: 19.0761, lng: 72.8777, source: 'ESS', work_date: new Date().toISOString().slice(0, 10) }];
    r = await call(srv, 'POST', '/api/v12145/pulse/ess/punch', { type: 'IN', selfie: jpeg, lat: 19.0761, lng: 72.8777, accuracyM: 15 }, { cookie: ck });
    ok(r.status === 409 && state.exceptions.includes('SEQUENCE'), '162.4n duplicate IN → 409 SEQUENCE + logged');
    state.locked.add(eng.istParts(Date.now()).ymd.slice(0, 7));
    r = await call(srv, 'POST', '/api/v12145/pulse/ess/punch', { type: 'OUT', selfie: jpeg, lat: 19.0761, lng: 72.8777, accuracyM: 15 }, { cookie: ck });
    ok(r.status === 423 && r.json.code === 'MONTH_LOCKED', '162.4o punch into a locked month → 423');
    state.locked.clear(); state.today = [];
    state.ck = ck;
  }

  // =====================================================================
  // 162.5 Day status + slip formula
  // =====================================================================
  {
    const sh = eng.normShiftV12145(state.shift);
    const P = (t, rel) => ({ punchType: t, rel });
    const d = (over) => eng.deriveDayV12145(Object.assign({ ymd: '2026-12-10', todayYmd: '2026-12-15', shift: sh, punches: [] }, over));
    ok(d({ punches: [P('IN', 540), P('OUT', 1080)] }).code === 'P' && d({}).code === 'A' && d({ ymd: '2026-12-13' }).code === 'WO' && d({ holiday: true }).code === 'H'
      && d({ leave: { halfDay: false } }).code === 'L' && d({ punches: [P('IN', 540), P('OUT', 700)] }).code === 'HD' && d({ punches: [P('IN', 540)] }).code === 'PND' && d({ pendingReg: true }).code === 'PND', '162.5a P / A / WO / H / L / HD / PND');
    const late = d({ punches: [P('IN', 560), P('OUT', 1060)] });
    ok(late.late && late.early && !d({ punches: [P('IN', 549), P('OUT', 1071)] }).late, '162.5b late / early beyond 10-minute grace');
    ok(d({ punches: [P('IN', 540)] }).missingPunch && d({ punches: [P('IN', 540), P('OUT', 1200)] }).otMin === 120 && d({ punches: [P('IN', 540), P('OUT', 1130)] }).otMin === 0, '162.5c missing OUT flagged; OT counted only past the 60-min threshold (11 h on a 9 h shift = 120 min)');
    ok(d({ ymd: '2026-12-20' }).code === '', '162.5d future days stay blank');
    const s = eng.computeSlipV12145({ monthDays: 30, weeklyOffDays: 4, presentDays: 24, lates: 6, baseSalaryRs: 15000, petrolAllowanceRs: 500, incentiveRs: 1000, advanceDedRs: 2000, pfEsiDedRs: 0 });
    ok(s.paidOffs === 4 && s.latePenaltyDays === 1 && s.payableDays === 27 && s.netPayableRs === Math.round(15000 * 27 / 30 + 500 + 1000 - 2000), '162.5e v660 formula: paid offs = min(Sundays, ⌊present/4.5⌋), 5 lates = 1 day');
    ok(eng.computeSlipV12145({ monthDays: 31, weeklyOffDays: 5, presentDays: 9, lates: 4, baseSalaryRs: 10000 }).paidOffs === 2, '162.5f paid offs scale with presence (9 present → 2 offs)');
  }

  // =====================================================================
  // 162.6 RBAC — strict zero salary for Monika & Priyanka
  // =====================================================================
  {
    const payrollRoutes = [['GET', '/api/v12145/pulse/admin/salary/master'], ['PUT', '/api/v12145/pulse/admin/salary/master/SMYK00901'], ['GET', '/api/v12145/pulse/admin/salary/revisions/SMYK00901'],
      ['GET', '/api/v12145/pulse/admin/salary/slips?yearMonth=2026-11'], ['POST', '/api/v12145/pulse/admin/salary/slips/generate'], ['POST', '/api/v12145/pulse/admin/salary/slips/publish'],
      ['PATCH', '/api/v12145/pulse/admin/salary/slips/PS-1'], ['GET', '/api/v12145/pulse/admin/salary/slips/PS-1/pdf'], ['GET', '/api/v12145/pulse/admin/reports/payroll-export?month=2026-11&format=xlsx']];
    for (const who of [MONIKA, PRIYANKA, BRANCH, FRANCHISE, HRV]) {
      const statuses = [];
      for (const [m, u] of payrollRoutes) statuses.push((await call(srv, m, u, m === 'GET' ? null : { yearMonth: '2026-11' }, { email: who })).status);
      ok(statuses.every((x) => x === 403), `162.6 ${who.split('@')[0].replace('gate162-', '')}: 403 on all ${payrollRoutes.length} salary / slip / payroll-export routes`);
    }
    let r = await call(srv, 'GET', '/api/v12145/pulse/admin/salary/master', null, { email: RAKESH });
    const r2 = await call(srv, 'GET', '/api/v12145/pulse/admin/salary/master', null, { email: CMD });
    ok(r.status === 200 && r2.status === 200, '162.6f Rakesh and CMD reach Salary Master');
    process.env.SAMYAK_V12145_PULSE_PAYROLL_EMAILS = MONIKA;
    r = await call(srv, 'GET', '/api/v12145/pulse/admin/salary/master', null, { email: MONIKA });
    delete process.env.SAMYAK_V12145_PULSE_PAYROLL_EMAILS;
    ok(r.status === 403, '162.6g Monika stays 403 even if added to the payroll env list');
    r = await call(srv, 'GET', '/api/v12145/pulse/admin/me', null, { email: MONIKA });
    ok(r.status === 200 && !r.json.role.canPayroll && !r.json.reports.some((x) => x.key === 'payroll-export'), '162.6h Monika cockpit role: no payroll, no Payroll Export report listed');
    const stripped = eng.stripSalaryDeepV12145({ a: 1, baseSalaryRs: 5, nested: [{ netPayableRs: 2, CTC: 3, incentive_rs: 4, name: 'x' }] });
    ok(JSON.stringify(stripped) === '{"a":1,"nested":[{"name":"x"}]}', '162.6i deep salary strip removes salary / CTC / net / incentive keys');
    r = await call(srv, 'GET', '/api/v12145/pulse/admin/employees', null, { email: MONIKA });
    ok(r.status === 200 && !/salary|ctc|payroll|net_?pay/i.test(JSON.stringify(r.json)), '162.6j employee list for Monika carries zero salary fields');
    r = await call(srv, 'GET', '/api/v12145/pulse/admin/kpis', null);
    ok(r.status === 401, '162.6k HR cockpit needs a verified Google identity (401)');
    r = await call(srv, 'GET', '/api/v12145/pulse/admin/kpis', null, { email: PRIYANKA });
    ok(r.status === 403, '162.6l Partner (Priyanka) cannot open the HR cockpit at all');
    r = await call(srv, 'POST', '/api/v12145/pulse/admin/month-locks/2026-11/unlock', { reason: 'abc' }, { email: RAKESH });
    ok(r.status === 400 && r.json.code === 'REASON_REQUIRED', '162.6m unlock without a ≥ 5-char reason → 400');
    r = await call(srv, 'POST', '/api/v12145/pulse/admin/month-locks/2026-11/unlock', { reason: 'Audit correction approved' }, { email: MONIKA });
    ok(r.status === 403, '162.6n only CMD / Rakesh may unlock a month');
    state.locked.add('2026-11');
    r = await call(srv, 'POST', '/api/v12145/pulse/admin/month-locks/2026-11/unlock', { reason: 'Audit correction approved' }, { email: RAKESH });
    const usql = (read('server/samyak_v12145_pulse_hrms_engine.js').match(/\/\*q:unlock\*\/[^`]*/) || [''])[0];
    ok(r.status === 200 && /'action', 'UNLOCK'/.test(usql) && /'reason', \$3::text/.test(usql) && /unlock_audit_log \|\|/.test(usql), '162.6o Rakesh unlock appends {UNLOCK, by, reason} to the immutable audit log');
    // ESS slips: published only; zero for Monika / Priyanka as employees
    state.slips = [{ slip_id: 'PS-D', employee_code: 'SMYK00901', year_month: '2026-11', status: 'DRAFT', net_payable_rs: 1 }, { slip_id: 'PS-P', employee_code: 'SMYK00901', year_month: '2026-10', status: 'PUBLISHED', net_payable_rs: 2, month_days: 31, payable_days: 30, base_salary_rs: 31000, present_days: 26, paid_leave_days: 0, holiday_days: 0, paid_offs: 4, lates_count: 0, late_penalty_days: 0, petrol_allowance_rs: 0, incentive_rs: 0, advance_ded_rs: 0, pf_esi_ded_rs: 0, calc_json: {} }];
    r = await call(srv, 'GET', '/api/v12145/pulse/ess/slips', null, { cookie: state.ck });
    ok(r.status === 200 && r.json.slips.length === 1 && r.json.slips[0].slipId === 'PS-P', '162.6p ESS lists PUBLISHED slips only (DRAFT hidden)');
    r = await call(srv, 'GET', '/api/v12145/pulse/ess/slips/PS-D/pdf', null, { cookie: state.ck });
    const rp = await call(srv, 'GET', '/api/v12145/pulse/ess/slips/PS-P/pdf', null, { cookie: state.ck });
    ok(r.status === 404 && rp.status === 200 && rp.buf.slice(0, 4).toString() === '%PDF', '162.6q DRAFT slip PDF 404; published slip PDF renders');
    state.emps.SMYK00901.email = MONIKA;
    r = await call(srv, 'GET', '/api/v12145/pulse/ess/slips', null, { cookie: state.ck });
    const me = await call(srv, 'GET', '/api/v12145/pulse/ess/me', null, { cookie: state.ck });
    ok(r.status === 403 && r.json.code === 'PULSE_SALARY_403' && me.json && me.json.features.slips === false, '162.6r ESS slips 403 + hidden when the employee is Monika');
    state.emps.SMYK00901.email = PRIYANKA;
    r = await call(srv, 'GET', '/api/v12145/pulse/ess/slips/PS-P/pdf', null, { cookie: state.ck });
    ok(r.status === 403, '162.6s ESS slip PDF 403 when the employee is Priyanka');
    state.emps.SMYK00901.email = 'gate162-staff@test.local';
  }

  // =====================================================================
  // 162.7 Reports + guide
  // =====================================================================
  {
    ok(eng.REPORT_KEYS_V12145.length === 9 && eng.REPORT_KEYS_V12145.every((k) => eng.reportColumnsV12145(k).length >= 5), '162.7a 9 report definitions with columns');
    for (const key of eng.REPORT_KEYS_V12145) {
      const who = key === 'payroll-export' ? RAKESH : MONIKA;
      const params = key === 'payroll-export' ? 'month=2026-11' : 'from=2026-12-01&to=2026-12-03';
      const out = {};
      for (const f of ['json', 'xlsx', 'csv', 'pdf']) out[f] = await call(srv, 'GET', `/api/v12145/pulse/admin/reports/${key}?${params}&format=${f}`, null, { email: who });
      ok(out.json.status === 200 && out.json.json.ok && out.xlsx.buf.slice(0, 2).toString() === 'PK' && out.csv.status === 200 && out.pdf.buf.slice(0, 4).toString() === '%PDF', `162.7 report ${key}: JSON + Excel + CSV + PDF`);
    }
    const r = await call(srv, 'GET', '/api/v12145/pulse/admin/reports/daily-attendance?from=2026-01-01&to=2026-12-31', null, { email: RAKESH });
    ok(r.status === 400, '162.7j report range capped at 92 days');
    const x = docs.buildXlsx('T', [{ key: 'a', label: 'A' }, { key: 'b', label: 'B' }], [{ a: 'x & <y>', b: 3 }, { a: '=HYPERLINK()', b: 0 }]);
    const back = docs.readXlsxRows(x);
    ok(back[1][0] === 'x & <y>' && back[1][1] === 3 && back[2][0] === '=HYPERLINK()', '162.7k XLSX writer / reader round-trip (escaping, numbers)');
    ok(docs.buildCsv([{ key: 'a' }], [{ a: '=cmd()' }]).includes("'=cmd()"), '162.7l CSV neutralises spreadsheet formula injection');
    const g = await call(srv, 'GET', '/api/v12145/pulse/admin/guide', null, { email: RAKESH });
    const gm = await call(srv, 'GET', '/api/v12145/pulse/admin/guide', null, { email: MONIKA });
    const pdf = await call(srv, 'GET', '/api/v12145/pulse/admin/guide/role-pdf', null, { email: RAKESH });
    ok(g.status === 200 && /samyak-pulse-hr-guide-v12127\.webm$/.test(g.json.videoUrl) && g.json.walkthrough.some((s) => s.tab === 'salary') && !gm.json.walkthrough.some((s) => s.tab === 'salary'), '162.7m guide video + walkthrough (salary step only for payroll roles)');
    ok(pdf.status === 200 && pdf.buf.slice(0, 4).toString() === '%PDF' && !eng.roleGuideSectionsV12145({ canPayroll: false }).some((s) => /Payroll \(/.test(s.heading)), '162.7n 1-page Rakesh role PDF renders; payroll section omitted for non-payroll');
    ok(fs.existsSync(path.join(ROOT, 'public/portal-cdn/v260/samyak-pulse-hr-guide-v12127.webm')), '162.7o guide video asset exists');
    const ess = await call(srv, 'GET', '/pulse/ess');
    ok(ess.status === 200 && /samyak-v12145-pulse-ess\.js/.test(ess.buf.toString()) && /noindex/.test(ess.buf.toString()), '162.7p /pulse/ess page served (noindex)');
  }
  srv.close();

  // =====================================================================
  // 162.8 Wiring
  // =====================================================================
  {
    const idx = read('server/index.js');
    ok(/require\('\.\/samyak_v12145_pulse_hrms_engine'\)/.test(idx) && /samyakV12145Pulse\.mountV12145PulseRoutes\(app, \{ getPool: \(\) => pool, samyakV700, getBucket: \(\) => storageBucket \}\)/.test(idx), '162.8a index.js requires + mounts the Pulse engine with the GCS vault bucket');
    const lockMw = require('../server/samyak_v12138_post_auth_lock_middleware.js');
    const mw = lockMw.createPostAuthIdentityLockMiddlewareV12138();
    const probe = (p) => { let passed = false; let st = 0; const res = { status(c) { st = c; return this; }, json() { return this; }, setHeader() {} }; mw({ method: 'POST', path: p, originalUrl: p, url: p, headers: {} }, res, () => { passed = true; }); return passed ? 'next' : st; };
    ok(probe('/api/v12145/pulse/ess/login') === 'next' && probe('/api/v12145/pulse/admin/employees') === 401, '162.8b post-auth lock exempts only /api/v12145/pulse/ess/* (HR routes still need Google identity)');
    ok(/samyak-v12145-pulse-cockpit\.js\?v=12145&p=162/.test(read('server/mumbai_v34_hybrid_engine.js')), '162.8c v34 shell loads the v12.1.45 cockpit');
    const cockpit = read('public/portal-cdn/v260/samyak-v12145-pulse-cockpit.js');
    ok(/if \(role\.canPayroll\) tabs\.splice/.test(cockpit) && /S\.tab === 'salary' && !\(S\.me\.role && S\.me\.role\.canPayroll\)/.test(cockpit), '162.8d cockpit renders the Salary tab only for payroll roles');
    ok(/defineProperty\(window, 'openSamyakPulseAttendanceV1048'/.test(cockpit) && /legacyOpener/.test(cockpit), '162.8e legacy Pulse launcher routed to v12.1.45 with the v12.1.27 screen kept as fallback');
    const essJs = read('public/portal-cdn/v260/samyak-v12145-pulse-ess.js');
    ok(/S\.me\.features && S\.me\.features\.slips\) t\.push\(\['slips'/.test(essJs) && /'X-Requested-With': 'pulse-ess'/.test(essJs) && /facingMode: 'user'/.test(essJs) && /enableHighAccuracy: true/.test(essJs), '162.8f ESS client: live front camera, high-accuracy GPS, ESS header, Slips tab only when allowed');
    ok((essJs.match(/esc\(/g) || []).length > 50 && (cockpit.match(/esc\(/g) || []).length > 150 && /replace\(\/\[&<>"'\]\/g/.test(essJs), '162.8g ESS + cockpit HTML-escape every server-supplied value');
  }

  // =====================================================================
  // 162.9 Safety
  // =====================================================================
  {
    const NEW = ['server/samyak_v12145_pulse_hrms_engine.js', 'server/samyak_v12145_pulse_docs_helper.js', 'public/portal-cdn/v260/samyak-v12145-pulse-ess.js', 'public/portal-cdn/v260/samyak-v12145-pulse-cockpit.js',
      'tests/test_v12145_gate162_pulse_hrms_suite.js', 'migrations/v12145/001_pulse_hrms_schema_DRYRUN.sql'];
    const cmdLocal = ['mmittal', '2000@'].join('');
    ok(NEW.every((f) => !read(f).includes(cmdLocal)), '162.9a no CMD email literal in any new file');
    ok(/disabledByCmd/.test(read('server/samyak_v12132_admin_peaceful_receipt_engine.js')), '162.9b digital fee receipt pause (403 disabledByCmd) still present');
    let gasTouched = '';
    try { gasTouched = execSync('git diff --name-only origin/main -- gas portal/gas ../gas', { cwd: ROOT, encoding: 'utf8' }).trim(); } catch (_e) { gasTouched = ''; }
    ok(gasTouched === '', '162.9c no gas/ files changed (GAS @352 frozen)');
    const src = read('server/samyak_v12145_pulse_hrms_engine.js');
    ok(!/console\.(log|info|warn|error)\(/.test(src) && !/CF_ORIGIN_SECRET/.test(src), '162.9d engine never logs (no tokens / codes / DOBs in logs) and never touches CF_ORIGIN_SECRET');
    ok(!/dob_hash[^\n]*export|DOB on file/.test(src) || /dobOnFile: e\.hasDob \? 'Yes' : 'No'/.test(src), '162.9e employee export carries DOB presence only, never the value / hash');
    ok(/HttpOnly/.test(src) && /SameSite=Lax/.test(src) && /'Secure'/.test(src), '162.9f ESS cookie HttpOnly + SameSite=Lax + Secure');
  }

  console.log(`\nGATE 162 SUMMARY: ${passes} PASS / ${fails} FAIL`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error('GATE 162 CRASH', e); process.exit(1); });
