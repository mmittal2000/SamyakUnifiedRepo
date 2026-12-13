'use strict';

/**
 * Gate 109 Regression & Security Suite — Samyak One Portal v11.3.8
 * Zero-Trust Origin Lock, Break-Glass CMD Login & Off-Google DR Backup
 *
 * Verifies:
 *  1. Cloud Run Zero-Trust Origin Lock:
 *     - Fail-open when CF_ORIGIN_SECRET unset (local dev)
 *     - HTTP 403 on missing/wrong X-Samyak-Origin-Key when CF_ORIGIN_SECRET set
 *     - HTTP 200 pass-through on exact X-Samyak-Origin-Key
 *     - GET /health ALWAYS exempt & <100ms even when CF_ORIGIN_SECRET is enforced
 *  2. Break-Glass Emergency CMD Login (POST /api/v1138/auth/break-glass):
 *     - Non-CMD email strictly rejected (403)
 *     - 5 consecutive bad attempts from an IP trigger 1-hour lockout (HTTP 429 + audit log)
 *     - Valid scrypt passphrase + live RFC-6238 TOTP issues 2-hour HttpOnly/Secure/SameSite=Strict cookie
 *     - Cookie verifies cleanly via GET /api/v1138/auth/break-glass/verify & authorizes CMD DR endpoint
 *  3. Off-Google Encrypted PostgreSQL Snapshot Export & Restore Checksum Verification:
 *     - CMD-only RBAC (403 for Counselor/Partner) on GET/POST /api/v1138/admin/dr-status
 *     - AES-256-CBC encrypt + round-trip decrypt + SHA-256 checksum verification (+ tamper detection)
 *     - Real scripts/dr_off_google_backup.sh execution in offline SQL dry-run mode verifies OpenSSL AES-256 checksum
 *  4. Rules registered in portal_rules_registry (v10.9.8) + docs/DR_ORIGIN_LOCK.md & scripts/dr_standup_anywhere.sh verified
 */

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const REPO_ROOT = path.resolve(__dirname, '../..');
const REPO_PORTAL = path.resolve(__dirname, '..');
const v1138 = require(path.join(REPO_PORTAL, 'server/samyak_v1138_zero_trust_breakglass_dr_engine'));
const v1098 = require(path.join(REPO_PORTAL, 'server/samyak_v1098_rules_policy_control_center_engine'));

function makeMiniApp() {
  const routes = { GET: new Map(), POST: new Map() };
  return {
    get(p, h) { routes.GET.set(p, h); },
    post(p, h) { routes.POST.set(p, h); },
    async call(method, p, { query = {}, body = {}, headers = {}, ip = '203.0.113.10' } = {}) {
      const h = routes[method].get(p);
      assert(h, `Route ${method} ${p} not mounted`);
      let statusCode = 200;
      let jsonOut = null;
      const headersOut = {};
      const req = { method, path: p, query, body, headers, ip };
      const res = {
        setHeader(k, v) { headersOut[String(k).toLowerCase()] = v; },
        status(c) { statusCode = c; return this; },
        json(obj) { jsonOut = obj; return this; }
      };
      await h(req, res);
      return { status: statusCode, headers: headersOut, json: jsonOut };
    }
  };
}

function runMiddleware(mw, { method = 'GET', reqPath = '/api/v70/bootstrap', headers = {} } = {}) {
  let calledNext = false;
  let statusCode = 200;
  let jsonOut = null;
  const headersOut = {};
  const t0 = Date.now();
  mw(
    { method, path: reqPath, headers },
    {
      setHeader(k, v) { headersOut[String(k).toLowerCase()] = v; },
      status(c) { statusCode = c; return this; },
      json(obj) { jsonOut = obj; return this; }
    },
    () => { calledNext = true; }
  );
  return { calledNext, status: statusCode, headers: headersOut, json: jsonOut, elapsedMs: Date.now() - t0 };
}

async function run() {
  console.log('=== Gate 109: v11.3.8 Zero-Trust Origin Lock, Break-Glass CMD Auth & Off-Google DR ===');
  v1138.resetV1138RateLimitsForTest();

  // 1. Origin Lock Middleware: Fail-open when unset, HTTP 403 when set & missing/wrong, /health exempt <100ms
  const mwUnset = v1138.createOriginLockMiddlewareV1138({ getEnv: () => ({}) });
  const rUnset = runMiddleware(mwUnset, { reqPath: '/api/v70/bootstrap' });
  assert.strictEqual(rUnset.calledNext, true, 'Must fail-open when CF_ORIGIN_SECRET is unset (local dev)');

  const secret = 'samyak-test-origin-secret-256bit-key';
  const mwStrict = v1138.createOriginLockMiddlewareV1138({ getEnv: () => ({ CF_ORIGIN_SECRET: secret }) });

  const rMissing = runMiddleware(mwStrict, { reqPath: '/api/v70/bootstrap' });
  assert.strictEqual(rMissing.calledNext, false);
  assert.strictEqual(rMissing.status, 403, 'Missing X-Samyak-Origin-Key MUST return HTTP 403');
  assert.strictEqual(rMissing.json && rMissing.json.code, 'ORIGIN_LOCK_403');

  const rWrong = runMiddleware(mwStrict, { reqPath: '/api/v70/bootstrap', headers: { 'x-samyak-origin-key': 'wrong-key' } });
  assert.strictEqual(rWrong.calledNext, false);
  assert.strictEqual(rWrong.status, 403, 'Wrong X-Samyak-Origin-Key MUST return HTTP 403');

  const rValid = runMiddleware(mwStrict, { reqPath: '/api/v70/bootstrap', headers: { 'x-samyak-origin-key': secret } });
  assert.strictEqual(rValid.calledNext, true, 'Matching X-Samyak-Origin-Key must pass through');

  const rHealth = runMiddleware(mwStrict, { method: 'GET', reqPath: '/health' });
  assert.strictEqual(rHealth.calledNext, true, 'GET /health MUST remain exempt for Cloud Run probes');
  assert(rHealth.elapsedMs < 100, `GET /health origin check must be <100ms (got ${rHealth.elapsedMs}ms)`);
  console.log('  [PASS] 1. Origin Lock verified (403 on missing/wrong key, 200 on valid key, GET /health exempt <100ms)');

  // 2. Break-Glass Emergency CMD Login + 5-Try Brute-Force 1-Hour Lockout + 2-Hour Signed Cookie
  const testPass = 'Samyak#BreakGlass!2026Ultra';
  const testHash = v1138.hashBreakGlassPassphraseScrypt(testPass);
  const testTotpSecret = 'JBSWY3DPEHPK3PXP';
  const envArmed = {
    CF_ORIGIN_SECRET: secret,
    CMD_BREAK_GLASS_HASH: testHash,
    CMD_BREAK_GLASS_TOTP_SECRET: testTotpSecret,
    BACKUP_ENCRYPTION_KEY: 'Samyak-AES256-DR-Key-2026-Strong',
    R2_BUCKET: 'samyak-dr-vault',
    R2_ENDPOINT_URL: 'https://example.r2.cloudflarestorage.com'
  };
  const app = makeMiniApp();
  v1138.mountV1138ZeroTrustDrRoutes(app, () => null, {
    getEnv: () => envArmed,
    samyakV1098Rules: v1098
  });

  // 2a. Non-CMD email blocked with 403
  const rNonCmd = await app.call('POST', '/api/v1138/auth/break-glass', {
    ip: '198.51.100.7',
    body: { email: 'gangwalkarishma59@gmail.com', passphrase: testPass, googleOauthUnreachable: true }
  });
  assert.strictEqual(rNonCmd.status, 403, 'Non-CMD email must receive 403 on Break-Glass');

  // 2b. Brute-force 5 bad tries from attacker IP -> 5th triggers 1-hour 429 lockout + audit log!
  const attackerIp = '198.51.100.99';
  for (let i = 1; i <= 4; i++) {
    const bad = await app.call('POST', '/api/v1138/auth/break-glass', {
      ip: attackerIp,
      body: { email: 'mmittal2000@gmail.com', passphrase: 'wrong-password-' + i, totp: '000000', googleOauthUnreachable: true }
    });
    assert.strictEqual(bad.status, 401, `Bad attempt #${i} must return 401`);
  }
  const fifth = await app.call('POST', '/api/v1138/auth/break-glass', {
    ip: attackerIp,
    body: { email: 'mmittal2000@gmail.com', passphrase: 'wrong-password-5', totp: '000000', googleOauthUnreachable: true }
  });
  assert.strictEqual(fifth.status, 429, '5th failed attempt MUST trigger HTTP 429 lockout');
  assert.strictEqual(fifth.json && fifth.json.locked, true);
  assert(Number(fifth.json.retryAfterSec) >= 3590, 'Lockout must be 1 hour (3600s)');
  assert(v1138.STATE_V1138.auditLogMem.some((a) => a.action === 'CMD_BREAK_GLASS_LOCKOUT_1H' && a.ip === attackerIp), 'Lockout must write audit log');

  // Even valid credentials from locked IP must stay blocked with 429!
  const validTotpNow = v1138.generateTotpCodeV1138(testTotpSecret);
  const sixthLocked = await app.call('POST', '/api/v1138/auth/break-glass', {
    ip: attackerIp,
    body: { email: 'mmittal2000@gmail.com', passphrase: testPass, totp: validTotpNow, googleOauthUnreachable: true }
  });
  assert.strictEqual(sixthLocked.status, 429, 'Locked IP must remain blocked even with valid password');

  // 2c. Valid CMD login from clean IP issues 2-hour signed HttpOnly/Secure/SameSite=Strict cookie
  const goodLogin = await app.call('POST', '/api/v1138/auth/break-glass', {
    ip: '203.0.113.55',
    body: { email: 'mmittal2000@gmail.com', passphrase: testPass, totp: validTotpNow, googleOauthUnreachable: true }
  });
  assert.strictEqual(goodLogin.status, 200, 'Valid CMD Break-Glass login must return 200');
  assert.strictEqual(goodLogin.json.ok, true);
  assert.strictEqual(goodLogin.json.independentOfGoogleOAuth, true);
  assert(goodLogin.json.ttlSec >= 7100 && goodLogin.json.ttlSec <= 7205, 'Cookie TTL must be 2 hours (~7200s)');
  const setCookie = String(goodLogin.headers['set-cookie'] || '');
  assert(setCookie.includes('smyk_bg_cmd_v1138=') && setCookie.includes('HttpOnly') && setCookie.includes('Secure') && setCookie.includes('SameSite=Strict') && setCookie.includes('Max-Age='), 'Must set hardened 2h signed cookie');

  const verifyCookie = await app.call('GET', '/api/v1138/auth/break-glass/verify', {
    headers: { cookie: `smyk_bg_cmd_v1138=${encodeURIComponent(goodLogin.json.sessionToken)}` }
  });
  assert.strictEqual(verifyCookie.status, 200);
  assert.strictEqual(verifyCookie.json.authenticated, true);
  assert.strictEqual(verifyCookie.json.email, 'mmittal2000@gmail.com');
  console.log('  [PASS] 2. Break-Glass CMD Auth verified (5-try 1h IP lockout 429 + audit log + 2h signed cookie independent of Google)');

  // 3. Off-Google Encrypted Backup Checksum Verification & CMD-Only DR Status Endpoint
  const drNonCmd = await app.call('GET', '/api/v1138/admin/dr-status', {
    query: { email: 'gangwalkarishma59@gmail.com', realEmail: 'gangwalkarishma59@gmail.com' }
  });
  assert.strictEqual(drNonCmd.status, 403, 'Non-CMD must get 403 on /api/v1138/admin/dr-status');

  // Break-glass cookie alone authorizes /api/v1138/admin/dr-status!
  const drCmd = await app.call('GET', '/api/v1138/admin/dr-status', {
    headers: { cookie: `smyk_bg_cmd_v1138=${encodeURIComponent(goodLogin.json.sessionToken)}` }
  });
  assert.strictEqual(drCmd.status, 200);
  assert.strictEqual(drCmd.json.cmdVerifiedVia, 'BREAK_GLASS_COOKIE');
  assert.strictEqual(drCmd.json.originLock.enforcedNow, true);
  assert.strictEqual(drCmd.json.breakGlass.armed, true);

  const drVerify = await app.call('POST', '/api/v1138/admin/dr-status', {
    headers: { cookie: `smyk_bg_cmd_v1138=${encodeURIComponent(goodLogin.json.sessionToken)}` },
    body: { action: 'verify_crypto' }
  });
  assert.strictEqual(drVerify.status, 200);
  assert.strictEqual(drVerify.json.checksumVerified, true);
  assert.strictEqual(drVerify.json.cipher, 'aes-256-cbc');

  // Direct AES-256 round-trip + tamper detection check
  const sampleSql = 'CREATE TABLE test_dr(id INT);\nINSERT INTO test_dr VALUES (1),(2),(3);\n';
  const encRes = v1138.encryptAndVerifySnapshotBufferV1138(sampleSql, envArmed.BACKUP_ENCRYPTION_KEY);
  assert.strictEqual(encRes.checksumVerified, true);
  const tampered = Buffer.from(encRes.artifact);
  tampered[tampered.length - 1] ^= 0xff;
  let tamperRejected = false;
  try {
    const decBad = v1138.decryptAndVerifySnapshotBufferV1138(tampered, envArmed.BACKUP_ENCRYPTION_KEY, encRes.plainSha256);
    if (!decBad.checksumMatched) tamperRejected = true;
  } catch (_eTamper) {
    tamperRejected = true;
  }
  assert.strictEqual(tamperRejected, true, 'Tampered encrypted backup must fail decryption/checksum verification');

  // Run real scripts/dr_off_google_backup.sh end-to-end in offline SQL dry-run mode
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'smyk_g109_dr_'));
  try {
    const tmpSql = path.join(tmpDir, 'sample.sql');
    fs.writeFileSync(tmpSql, sampleSql, 'utf8');
    const out = execFileSync('bash', [path.join(REPO_ROOT, 'scripts/dr_off_google_backup.sh')], {
      env: Object.assign({}, process.env, {
        BACKUP_ENCRYPTION_KEY: envArmed.BACKUP_ENCRYPTION_KEY,
        DR_DRY_RUN_SQL_FILE: tmpSql,
        LOCAL_DR_DIR: tmpDir
      }),
      encoding: 'utf8'
    });
    assert(out.includes('Restore checksum VERIFIED 100%'), 'dr_off_google_backup.sh must verify restore checksum');
    const files = fs.readdirSync(tmpDir);
    assert(files.some((f) => f.endsWith('.enc')), 'Encrypted .enc artifact must be created');
    assert(files.some((f) => f.endsWith('.manifest.json')), 'Checksum manifest JSON must be created');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
  console.log('  [PASS] 3. Encrypted AES-256 DR backup, restore checksum verification & dr_off_google_backup.sh verified');

  // 4. Rules registered in portal_rules_registry (v10.9.8) + docs/DR_ORIGIN_LOCK.md & scripts/dr_standup_anywhere.sh
  const seedList = v1098.SEEDED_PORTAL_RULES_V1098 || [];
  const seedKeys = new Set(seedList.map((r) => r.rule_key));
  for (const rk of ['ZERO_TRUST_CF_ORIGIN_LOCK', 'CMD_BREAK_GLASS_AUTH_LOCK', 'OFF_GOOGLE_DR_ENCRYPTED_BACKUP']) {
    assert(seedKeys.has(rk), `Missing required rule in portal_rules_registry: ${rk}`);
    const r = seedList.find((x) => x.rule_key === rk);
    assert.strictEqual(r.is_cmd_locked, true, `Rule ${rk} must have is_cmd_locked: true`);
  }
  const docSrc = fs.readFileSync(path.join(REPO_ROOT, 'docs/DR_ORIGIN_LOCK.md'), 'utf8');
  assert(docSrc.includes('X-Samyak-Origin-Key') && docSrc.includes('Modify Request Header') && docSrc.includes('CF_ORIGIN_SECRET'), 'docs/DR_ORIGIN_LOCK.md must include exact Cloudflare Request Header Transform Rule steps');
  const standupSrc = fs.readFileSync(path.join(REPO_ROOT, 'scripts/dr_standup_anywhere.sh'), 'utf8');
  assert(standupSrc.includes('openssl enc -d -aes-256-cbc') && standupSrc.includes('/health'), 'scripts/dr_standup_anywhere.sh must decrypt, restore & verify /health');
  console.log('  [PASS] 4. All 3 v11.3.8 rules registered in portal_rules_registry (CMD-locked) + DR docs & standup script verified');

  console.log('GATE 109 PASSED: 4/4 checks succeeded (0 failures!)');
}

run().catch((err) => {
  console.error('GATE 109 FAILED:', err && err.stack ? err.stack : err);
  process.exit(1);
});
