'use strict';
/**
 * Gate 130 (P0-SPEED / v12.1.12) — Sub-1.5s Portal Speed Turbocharge & Transparent Octagonal Favicon Suite
 */
const assert = require('assert');
const fs = require('fs');
const http = require('http');
const path = require('path');
const zlib = require('zlib');
const express = require('express');
const compression = require('compression');

const speedEngine = require('../server/samyak_v12112_speed_hot_cache_engine');
const crestFavicons = require('../server/samyak_v651_crest_favicons');

const ROOT = path.resolve(__dirname, '..', '..');

function decodePngCornerAlphas(buf) {
  assert(buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47, 'Valid PNG signature');
  const w = buf.readUInt32BE(16);
  const h = buf.readUInt32BE(20);
  const colorType = buf[25];
  assert.strictEqual(colorType, 6, 'PNG must be RGBA (colorType 6) for corner transparency');
  let off = 8;
  const idat = [];
  while (off < buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.toString('ascii', off + 4, off + 8);
    if (type === 'IDAT') idat.push(buf.subarray(off + 8, off + 8 + len));
    off += 12 + len;
  }
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = w * 4;
  const px = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)];
    const ro = y * (stride + 1) + 1;
    for (let x = 0; x < stride; x++) {
      const b = raw[ro + x];
      const A = x >= 4 ? px[y * stride + x - 4] : 0;
      const B = y > 0 ? px[(y - 1) * stride + x] : 0;
      const C = (x >= 4 && y > 0) ? px[(y - 1) * stride + x - 4] : 0;
      let v = b;
      if (f === 1) v = (b + A) & 255;
      else if (f === 2) v = (b + B) & 255;
      else if (f === 3) v = (b + ((A + B) >> 1)) & 255;
      else if (f === 4) {
        const p = A + B - C;
        const pa = Math.abs(p - A), pb = Math.abs(p - B), pc = Math.abs(p - C);
        v = (b + ((pa <= pb && pa <= pc) ? A : (pb <= pc ? B : C))) & 255;
      }
      px[y * stride + x] = v;
    }
  }
  return [[0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1]].map(([x, y]) => px[(y * w + x) * 4 + 3]);
}

function httpReq(port, method, reqPath, headers = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, method, path: reqPath, headers }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        let buf = Buffer.concat(chunks);
        const enc = String(res.headers['content-encoding'] || '').toLowerCase();
        if (enc === 'br') buf = zlib.brotliDecompressSync(buf);
        else if (enc === 'gzip') buf = zlib.gunzipSync(buf);
        resolve({ status: res.statusCode, headers: res.headers, body: buf.toString('utf8') });
      });
    });
    req.on('error', reject);
    req.end();
  });
}

(async function runGate130() {
  let passed = 0;
  function check(name, fn) {
    fn();
    passed++;
    console.log('  [PASS]', name);
  }

  console.log('=== Gate 130 (P0-SPEED / v12.1.12) Verification Suite ===');

  // 1. Deploy workflow Cloud Run warmth checks
  const deployYml = fs.readFileSync(path.join(ROOT, '.github/workflows/deploy.yml'), 'utf8');
  check('Cloud Run deploy.yml enforces min-instances=1, 2 vCPU, 2Gi RAM, --no-cpu-throttling', () => {
    assert(/--min-instances[=\s]+1\b/.test(deployYml), 'min-instances=1 missing');
    assert(/--cpu[=\s]+2\b/.test(deployYml), 'cpu=2 missing');
    assert(/--memory[=\s]+2Gi\b/.test(deployYml), 'memory=2Gi missing');
    assert(deployYml.includes('--no-cpu-throttling'), '--no-cpu-throttling missing');
  });

  // 2. index.js wiring checks
  const indexJs = fs.readFileSync(path.join(ROOT, 'portal/server/index.js'), 'utf8');
  check('index.js configures compression({ level: 6 }), immutable /portal-cdn/ cache, hot-cache, and boot indexes', () => {
    assert(indexJs.includes('compression({ level: 6 })'), 'compression level 6 missing');
    assert(indexJs.includes('public, max-age=31536000, immutable'), 'immutable /portal-cdn/ Cache-Control missing');
    assert(indexJs.includes('samyakV12112Speed.createV12112HotCacheMiddleware()'), 'hot cache middleware not mounted');
    assert(indexJs.includes('samyakV12112Speed.ensureV12112CompositeIndexes(pool)'), 'boot composite indexes not wired');
  });

  // 3. All 6 hot tables covered by composite indexes
  check('All 14 composite PG indexes cover all 6 canonical/hot tables', () => {
    assert.strictEqual(speedEngine.V12112_COMPOSITE_INDEX_DDL.length, 14, 'Expected 14 composite indexes');
    const joined = speedEngine.V12112_COMPOSITE_INDEX_DDL.join('\n');
    for (const tbl of ['admissions', 'fee_receipts', 'mumbai_leados_leads_v530', 'mumbai_certificates_v34', 'samyak_v1213_tasks', 'samyak_v1219_tickets']) {
      assert(joined.includes(tbl), `Missing index DDL for table ${tbl}`);
    }
  });

  // 4. Live Express Hot Cache HIT / MISS / Role-Isolation / Write-Invalidation test
  const app = express();
  app.use(compression({ level: 6 }));
  app.use(speedEngine.createV12112HotCacheMiddleware());
  speedEngine.mountV12112SpeedStatusRoutes(app);

  let dbReads = 0;
  let versionCounter = 1;
  app.get('/api/v70/students', (req, res) => {
    dbReads++;
    res.setHeader('Cache-Control', 'no-store');
    res.json({ ok: true, user: req.headers['x-samyak-user'] || 'anon', version: versionCounter, filler: 'x'.repeat(2048) });
  });
  app.post('/api/v70/students', (_req, res) => {
    versionCounter++;
    res.json({ ok: true, version: versionCounter });
  });
  app.get('/api/health/parity', (_req, res) => {
    dbReads++;
    res.json({ ok: true, parity: true, version: versionCounter });
  });

  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const port = server.address().port;

  try {
    speedEngine.invalidateHotCacheV12112('test-reset');

    const r1 = await httpReq(port, 'GET', '/api/v70/students?limit=50', { 'x-samyak-user': 'mmittal2000@gmail.com', 'accept-encoding': 'br, gzip' });
    assert.strictEqual(r1.status, 200);
    assert.strictEqual(r1.headers['x-samyak-hot-cache'], 'MISS');
    assert.strictEqual(JSON.parse(r1.body).version, 1);

    const r2 = await httpReq(port, 'GET', '/api/v70/students?limit=50', { 'x-samyak-user': 'mmittal2000@gmail.com', 'accept-encoding': 'br, gzip' });
    assert.strictEqual(r2.status, 200);
    assert.strictEqual(r2.headers['x-samyak-hot-cache'], 'HIT');
    assert.strictEqual(r2.headers['content-encoding'], 'br');
    assert.strictEqual(r2.headers['cache-control'], 'no-store');
    assert.strictEqual(dbReads, 1, 'Warm cache hit must not hit DB');

    // Different user must NOT get CMD cached payload (ZERO cross-role cache bleed)
    const r3 = await httpReq(port, 'GET', '/api/v70/students?limit=50', { 'x-samyak-user': 'rakhi@samyakinfotech.com', 'accept-encoding': 'gzip' });
    assert.strictEqual(r3.status, 200);
    assert.strictEqual(r3.headers['x-samyak-hot-cache'], 'MISS');
    assert.strictEqual(JSON.parse(r3.body).user, 'rakhi@samyakinfotech.com');
    assert.strictEqual(dbReads, 2);

    // Mutating write MUST immediately invalidate cache
    const w1 = await httpReq(port, 'POST', '/api/v70/students', { 'x-samyak-user': 'mmittal2000@gmail.com' });
    assert.strictEqual(w1.status, 200);

    const r4 = await httpReq(port, 'GET', '/api/v70/students?limit=50', { 'x-samyak-user': 'mmittal2000@gmail.com', 'accept-encoding': 'br' });
    assert.strictEqual(r4.status, 200);
    assert.strictEqual(r4.headers['x-samyak-hot-cache'], 'MISS');
    assert.strictEqual(JSON.parse(r4.body).version, 2, 'Write invalidation must immediately reflect fresh version');
    assert.strictEqual(dbReads, 3);

    // /api/health/parity must NEVER be cached
    const p1 = await httpReq(port, 'GET', '/api/health/parity');
    const p2 = await httpReq(port, 'GET', '/api/health/parity');
    assert.strictEqual(p1.headers['x-samyak-hot-cache'], undefined);
    assert.strictEqual(p2.headers['x-samyak-hot-cache'], undefined);
    assert.strictEqual(dbReads, 5);

    // Speed status endpoint works
    const st = await httpReq(port, 'GET', '/api/v12112/speed/status');
    const stJson = JSON.parse(st.body);
    assert.strictEqual(stJson.ok, true);
    assert.strictEqual(stJson.compositeIndexesCount, 14);
    assert(stJson.hotCache.hits >= 1 && stJson.hotCache.invalidations >= 1);

    passed++;
    console.log('  [PASS] Write-invalidated 30s hot cache (HIT, br, role-isolation, instant write-invalidation, parity bypass)');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }

  // 5. Transparent octagonal favicon 4-corner alpha === 0 check across ALL assets & buffers
  check('All favicons (favicon.ico 16/32/48, favicon.png, favicon-32x32.png, apple-touch-icon.png, crest buffers) have 4 transparent corners', () => {
    const publicDir = path.join(ROOT, 'portal/public');
    for (const fname of ['favicon.png', 'favicon-32x32.png', 'apple-touch-icon.png']) {
      const alphas = decodePngCornerAlphas(fs.readFileSync(path.join(publicDir, fname)));
      assert.deepStrictEqual(alphas, [0, 0, 0, 0], `${fname} corners not transparent: ${alphas}`);
    }
    for (const icoBuf of [fs.readFileSync(path.join(publicDir, 'favicon.ico')), crestFavicons.FAV_ICO_BUF]) {
      const cnt = icoBuf.readUInt16LE(4);
      assert(cnt >= 3, 'ICO must have >= 3 frames');
      for (let i = 0; i < cnt; i++) {
        const off = 6 + i * 16;
        const sz = icoBuf.readUInt32LE(off + 8);
        const imgOff = icoBuf.readUInt32LE(off + 12);
        const alphas = decodePngCornerAlphas(icoBuf.subarray(imgOff, imgOff + sz));
        assert.deepStrictEqual(alphas, [0, 0, 0, 0], `ICO frame ${i} corners not transparent: ${alphas}`);
      }
    }
    for (const buf of [crestFavicons.FAV_PNG32_BUF, crestFavicons.FAV_APPLE180_BUF, crestFavicons.FAV_PNG192_BUF]) {
      assert.deepStrictEqual(decodePngCornerAlphas(buf), [0, 0, 0, 0]);
    }
  });

  console.log(`\nGate 130 PASSED (${passed}/5 checks).`);
})().catch((err) => {
  console.error('Gate 130 FAILED:', err);
  process.exit(1);
});
