'use strict';
/**
 * ============================================================================
 * GATE 170b — v12.1.52b SURGICAL SECURITY LOCK (zero UI change)
 * ============================================================================
 *  170b.1  /health + /health/deep (cache miss AND cache hit): 200, no `allowedEditors`,
 *          no @gmail.com / @samyakinfotech.com, no email-shaped string at all
 *  170b.2  /api/v53/* GET/HEAD: anonymous / spoofed ?email= / Cloudflare origin key alone -> 401
 *          with no PII; verified session or dedicated webhook token -> allowed;
 *          Meta hub.challenge handshake still echoes
 *  170b.3  /api/v970/mm/* + /api/v1/estate/*: anonymous or spoofed ?email= / x-samyak-user owner
 *          -> 401 with no PII; verified owner session still reaches the MM handlers
 *  170b.4  wiring + docs
 *
 * Boots the real server/index.js in a child process with TEST-ONLY secrets
 * (session HMAC, CF origin key, v53 webhook token) — no production secret is read.
 * ============================================================================
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(p, 'utf8');
const lock = require(path.join(ROOT, 'server', 'samyak_v12152b_security_lock_engine.js'));
const OWNER = ['mmittal', '2000@'].join('') + 'gmail.com';
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/;

const T_SESSION = 'g170b-session-hmac-test-only';
const T_CF = 'g170b-cf-origin-test-only';
const T_HOOK = 'g170b-v53-hook-test-only';

let passed = 0;
let failed = 0;
const results = [];
async function check(id, name, fn) {
  try { await fn(); passed += 1; results.push(`  [PASS] ${id} ${name}`); } catch (err) { failed += 1; results.push(`  [FAIL] ${id} ${name}: ${err && err.message}`); }
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function signTestSession(email) {
  const emB64 = Buffer.from(email.toLowerCase(), 'utf8').toString('base64url');
  const expHex = (Date.now() + 3600 * 1000).toString(16);
  const nonce = crypto.randomBytes(8).toString('hex');
  const mac = crypto.createHmac('sha256', T_SESSION).update(`SMYK12133|${emB64}|${expHex}|${nonce}`).digest('hex');
  return `SMYK12133.${emB64}.${expHex}.${nonce}.${mac}`;
}

(async () => {
  console.log('\n=== GATE 170b (v12.1.52b SURGICAL SECURITY LOCK) ===');

  // ---------------------------------------------------------------- unit
  await check('170b.0a', 'scrubber drops people lists, redacts emails, keeps non-email @ labels', async () => {
    const out = lock.sanitizeHealthPayloadV12152b({
      ok: true,
      zeroDriftSheetLockV1013: { allowedEditors: [OWNER, 'x.y@samyakinfotech.com'], lockedTabs: ['A'] },
      deep: { ownerOnlySheetWriteEditor: OWNER, note: `ask ${OWNER} today`, list: [{ updatedBy: OWNER, id: 1 }] },
      liveHumanVoiceV730: { ttsModels: ['Chirp3-HD@1.14x'] }
    });
    const s = JSON.stringify(out);
    assert.ok(!/allowedEditors|ownerOnlySheetWriteEditor|updatedBy/.test(s), s);
    assert.ok(!EMAIL_RE.test(s), s);
    assert.ok(s.includes('Chirp3-HD@1.14x') && s.includes('ask [redacted] today') && s.includes('"lockedTabs":["A"]'), s);
  });
  await check('170b.0b', 'dedicated server keys: CF origin key alone is NOT a server key', async () => {
    const env = { CF_ORIGIN_SECRET: 'cf', SAMYAK_V53_WEBHOOK_TOKEN: 'hook', WEBSITE_BRIDGE_ORIGIN_KEY: 'bridge' };
    assert.strictEqual(lock.isDedicatedServerKeyValidV12152b({ headers: { 'x-samyak-origin-key': 'cf' }, query: {} }, env), false);
    assert.strictEqual(lock.isDedicatedServerKeyValidV12152b({ headers: { 'x-samyak-webhook-token': 'hook' }, query: {} }, env), true);
    assert.strictEqual(lock.isDedicatedServerKeyValidV12152b({ headers: { 'x-samyak-origin-key': 'bridge' }, query: {} }, env), true);
    assert.strictEqual(lock.isDedicatedServerKeyValidV12152b({ headers: {}, query: { token: 'nope' } }, env), false);
  });

  // ---------------------------------------------------------------- boot real server
  const port = 18000 + Math.floor(Math.random() * 900);
  const env = Object.assign({}, process.env, {
    PORT: String(port), DISABLE_BG_WORKERS: '1',
    SAMYAK_SESSION_HMAC_SECRET: T_SESSION, CF_ORIGIN_SECRET: T_CF, SAMYAK_V53_WEBHOOK_TOKEN: T_HOOK
  });
  delete env.DATABASE_URL;
  delete env.WEBSITE_BRIDGE_ORIGIN_KEY;
  const child = spawn(process.execPath, [path.join(ROOT, 'server', 'index.js')], { env, stdio: ['ignore', 'ignore', 'ignore'] });
  const base = `http://127.0.0.1:${port}`;
  const call = async (method, p, headers = {}) => {
    const r = await fetch(base + p, { method, headers: Object.assign({ 'x-samyak-origin-key': T_CF }, headers) });
    const text = method === 'HEAD' ? '' : await r.text();
    return { status: r.status, text };
  };
  let up = false;
  for (let i = 0; i < 120 && !up; i += 1) {
    try { up = (await fetch(`${base}/health`)).status === 200; } catch (_e) {}
    if (!up) await wait(500);
  }

  try {
    await check('170b.boot', 'server/index.js boots with test-only secrets', async () => assert.ok(up, 'server did not answer /health'));

    // ---------------------------------------------------------------- 170b.1
    await check('170b.1', '/health + /health/deep (miss and cached hit): 200, 0 allowedEditors, 0 emails', async () => {
      for (const pass of ['miss', 'hit']) {
        for (const p of ['/health', '/health?nocache=1', '/health/deep']) {
          const r = await call('GET', p, { 'accept-encoding': 'identity' });
          assert.strictEqual(r.status, 200, `${pass} ${p} -> ${r.status}`);
          assert.ok(!r.text.includes('allowedEditors'), `${pass} ${p} allowedEditors`);
          assert.ok(!/@gmail\.com|@samyakinfotech\.com/i.test(r.text), `${pass} ${p} org / gmail address`);
          assert.ok(!EMAIL_RE.test(r.text), `${pass} ${p} email-shaped text`);
          JSON.parse(r.text);
        }
      }
    });

    // ---------------------------------------------------------------- 170b.2
    const v53Reads = ['/api/v53/leados/status', '/api/v53/leados/lead/v1/getMetaData', '/api/v53/leados/lead/v1/timeline/LEAD-1', '/api/v53/leados/lead/v1/timeline?mobile=9999999999', '/api/v53/leados/webhooks/razorpay?contact=9999999999&amount=100'];
    await check('170b.2a', 'v53 GET/HEAD anonymous (CF origin key only) -> 401, no PII', async () => {
      for (const p of v53Reads) {
        const r = await call('GET', p);
        assert.strictEqual(r.status, 401, `GET ${p} -> ${r.status}`);
        assert.ok(r.text.includes('V53_AUTH_REQUIRED_V12152B') && !EMAIL_RE.test(r.text), r.text);
      }
      assert.strictEqual((await call('HEAD', '/api/v53/leados/status')).status, 401);
    });
    await check('170b.2b', 'v53 GET with spoofed ?email= / x-samyak-user owner -> 401', async () => {
      const r1 = await call('GET', `/api/v53/leados/lead/v1/timeline/LEAD-1?email=${encodeURIComponent(OWNER)}&realEmail=${encodeURIComponent(OWNER)}`);
      const r2 = await call('GET', '/api/v53/leados/status', { 'x-samyak-user': OWNER, 'x-samyak-real-user': OWNER });
      assert.strictEqual(r1.status, 401); assert.strictEqual(r2.status, 401);
    });
    await check('170b.2c', 'v53 GET with verified session or dedicated webhook token -> allowed', async () => {
      const cookie = `samyak_sid=${signTestSession(OWNER)}`;
      assert.notStrictEqual((await call('GET', '/api/v53/leados/status', { cookie })).status, 401);
      assert.notStrictEqual((await call('GET', '/api/v53/leados/lead/v1/getMetaData', { 'x-samyak-webhook-token': T_HOOK })).status, 401);
    });
    await check('170b.2d', 'Meta hub.challenge handshake still echoes (no data)', async () => {
      const r = await call('GET', '/api/v53/leados/webhooks/meta?hub.mode=subscribe&hub.challenge=170170');
      assert.strictEqual(r.status, 200); assert.strictEqual(r.text, '170170');
    });

    // ---------------------------------------------------------------- 170b.3
    const mmReads = ['/api/v970/mm/bootstrap', '/api/v970/mm/assets', '/api/v970/mm/access-check', '/api/v970/mm/readonly-audit', '/api/v1/estate/readonly-audit', '/api/v970/mm/assets/bills-ledger', '/api/v970/mm/pa/feeds/mm-executive-pa.ics', '/api/v970/mm/life/bootstrap', '/api/v970/mm/bills/universal', '/api/v970/mm/health/bootstrap', '/api/v970/mm/drive-folders', '/api/v970/mm/life/drive-vault-10folders'];
    await check('170b.3a', 'MM routes anonymous with spoofed owner ?email= -> 401, no PII', async () => {
      for (const p of mmReads) {
        const r = await call('GET', `${p}?email=${encodeURIComponent(OWNER)}&realEmail=${encodeURIComponent(OWNER)}`);
        assert.strictEqual(r.status, 401, `GET ${p} -> ${r.status}`);
        assert.ok(r.text.includes('MM_AUTH_REQUIRED_V12152B') && !EMAIL_RE.test(r.text), `${p}: ${r.text.slice(0, 80)}`);
      }
    });
    await check('170b.3b', 'MM routes anonymous with spoofed owner headers -> 401', async () => {
      for (const p of ['/api/v970/mm/bootstrap', '/api/v970/mm/access-check']) {
        const r = await call('GET', p, { 'x-samyak-user': OWNER, 'x-samyak-real-user': OWNER });
        assert.strictEqual(r.status, 401, `${p} -> ${r.status}`);
      }
      const rp = await fetch(`${base}/api/v970/mm/assets/save`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-samyak-origin-key': T_CF, 'x-samyak-user': OWNER }, body: JSON.stringify({ email: OWNER, asset: {} }) });
      assert.strictEqual(rp.status, 401);
    });
    await check('170b.3c', 'non-owner session cannot reach the vault (403, no PII); owner session reaches the MM handler', async () => {
      const other = await call('GET', `/api/v970/mm/bootstrap?email=${encodeURIComponent(OWNER)}`, { cookie: `samyak_sid=${signTestSession('probe.g170b@example.com')}` });
      assert.ok(other.status === 403 || other.status === 401, `non-owner -> ${other.status}`);
      assert.ok(!other.text.includes(OWNER) && !/assets|healthVault|lifeOsVault/.test(other.text.replace(/"error":"[^"]*"/, '')), other.text.slice(0, 120));
      const own = await call('GET', '/api/v970/mm/access-check', { cookie: `samyak_sid=${signTestSession(OWNER)}` });
      assert.notStrictEqual(own.status, 401, 'owner session must pass the lock');
    });
  } finally {
    try { child.kill('SIGKILL'); } catch (_e) {}
  }

  // ---------------------------------------------------------------- 170b.4
  await check('170b.4a', 'index.js wiring: scrub after fast-health cache, before origin lock; locks after post-auth lock', async () => {
    const idx = read(path.join(ROOT, 'server', 'index.js'));
    const iCache = idx.indexOf('function captureFastHealthV1137');
    const iScrub = idx.indexOf('function scrubHealthPiiV12152b');
    const iOrigin = idx.indexOf('app.use(samyakV1138ZeroTrustDr.createOriginLockMiddlewareV1138');
    assert.ok(iCache > 0 && iScrub > iCache && iOrigin > iScrub, 'scrub middleware order');
    const iPost = idx.indexOf('createPostAuthIdentityLockMiddlewareV12138());');
    assert.ok(iPost > 0 && idx.indexOf('createV53GetAuthLockV12152b()') > iPost && idx.indexOf('createMmIdentityLockV12152b()') > iPost);
    assert.ok(idx.includes('sanitizeHealthPayloadV12152b(buildHealthSnapshotPayloadRawV1137(snap, extra))'));
  });
  await check('170b.4b', 'Bible + Registry document v12.1.52b (feature freeze now cancelled by CMD)', async () => {
    const bible = read(path.join(ROOT, '..', 'docs', 'SAMYAK_PORTAL_BIBLE.md'));
    const reg = read(path.join(ROOT, '..', 'docs', 'VALIDATIONS_AND_RULES_REGISTRY.md'));
    assert.ok(/### 2\.25 `v12\.1\.52b`/.test(bible) && /2-Week Feature Freeze CANCELLED/.test(bible) && !/Feature Freeze Locked/.test(bible) /* v12.1.53: CMD cancelled the freeze permanently (16-Dec-2026) */);
    assert.ok(/## 29\. v12\.1\.52b/.test(reg) && reg.includes('MM_AUTH_REQUIRED_V12152B') && reg.includes('V53_AUTH_REQUIRED_V12152B'));
  });

  console.log(results.join('\n'));
  console.log(`\nGATE 170b: ${passed} passed, ${failed} failed\n`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error('[FAIL] Gate 170b crashed:', e && e.message); process.exit(1); });
