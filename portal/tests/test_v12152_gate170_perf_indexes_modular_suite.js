'use strict';
/**
 * ============================================================================
 * GATE 170 — v12.1.52 ZERO-BEHAVIOUR-CHANGE PERFORMANCE, PG INDEXING & MODULARIZATION
 * ============================================================================
 *  170.1  samyak-v700-apple-os.js is built from 13 ordered IIFE modules
 *         (portal/client-src/v700-apple-os) and the served file is byte-identical
 *  170.2  every module parses on its own and is exactly one self-contained IIFE
 *  170.3  SSR still loads the same single v700 script tag (no new tags, no order change)
 *  170.4  migration v12152/001 = indexes only: core IF NOT EXISTS, APPLY CONCURRENTLY outside a
 *         transaction, DRYRUN BEGIN … ROLLBACK, zero row writes anywhere
 *  170.5  each index matches a real query predicate in server code
 *  170.6  optional live PG (G170_PG_URL_FILE): both indexes valid and chosen by the planner
 *  170.7  Bible §2.24 + Registry §28 (2-Week Feature Freeze — cancelled by CMD in v12.1.53)
 *  170.8  optional headless evidence (H170_REPORT, Gate 169 harness format) at 1280 / 1440
 * ============================================================================
 */
process.env.DISABLE_BG_WORKERS = '1';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(p, 'utf8');
const build = require(path.join(ROOT, 'scripts', 'build_v700_apple_os.js'));
const MIG = path.join(ROOT, 'migrations', 'v12152');

let passed = 0;
let failed = 0;
const results = [];
async function check(id, name, fn) {
  try { await fn(); passed += 1; results.push(`  [PASS] ${id} ${name}`); } catch (err) { failed += 1; results.push(`  [FAIL] ${id} ${name}: ${err && err.message}`); }
}
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');

(async () => {
  console.log('\n=== GATE 170 (v12.1.52 ZERO-BEHAVIOUR-CHANGE PERFORMANCE, PG INDEXING & MODULARIZATION) ===');

  // ---------------------------------------------------------------- 170.1
  await check('170.1a', '13 ordered modules exist', async () => {
    const mods = build.listModulesV12152();
    assert.strictEqual(mods.length, 13, mods.join(','));
    assert.ok(mods[0].startsWith('01-core-dock-os') && mods[12].startsWith('13-my-today-guides'));
  });
  await check('170.1b', 'served samyak-v700-apple-os.js == concatenation of the modules (byte-identical)', async () => {
    const { buf } = build.buildV700AppleOsV12152();
    const served = fs.readFileSync(build.OUT);
    assert.strictEqual(served.length, buf.length, `size ${served.length} vs ${buf.length}`);
    assert.strictEqual(sha(served), sha(buf));
  });
  await check('170.1c', 'build script --check mode is wired', async () => {
    const src = read(path.join(ROOT, 'scripts', 'build_v700_apple_os.js'));
    assert.ok(src.includes("process.argv.includes('--check')") && src.includes('Buffer.compare(cur, buf)'));
  });

  // ---------------------------------------------------------------- 170.2
  await check('170.2', 'each module parses alone and is exactly one top-level IIFE', async () => {
    for (const f of build.listModulesV12152()) {
      const code = read(path.join(build.SRC_DIR, f));
      new vm.Script(code, { filename: f }); // throws on syntax error
      const body = code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').trim();
      assert.ok(/^\(function\s*\w*\s*\(\)\s*\{/.test(body), `${f} must start with an IIFE`);
      assert.ok(/\}\)\(\);$/.test(body), `${f} must end with })();`);
      const starts = (code.match(/^\(function\b/gm) || []).length;
      assert.strictEqual(starts, 1, `${f} has ${starts} top-level IIFEs`);
    }
  });

  // ---------------------------------------------------------------- 170.3
  await check('170.3', 'SSR keeps one v700 script tag; no module files are referenced by the page', async () => {
    const srvDir = path.join(ROOT, 'server');
    let tags = 0;
    for (const f of fs.readdirSync(srvDir).filter((x) => x.endsWith('.js'))) {
      const s = read(path.join(srvDir, f));
      tags += (s.match(/samyak-v700-apple-os\.js\?v=/g) || []).length;
      assert.ok(!/client-src\/v700-apple-os/.test(s), `${f} must not serve module sources`);
    }
    assert.ok(tags >= 1, 'v700 script tag present');
    const idx = read(path.join(srvDir, 'index.js'));
    assert.ok(/express\.static\(path\.join\(__dirname, '\.\.', 'public'\)/.test(idx), 'static root stays public/ (client-src not served)');
  });

  // ---------------------------------------------------------------- 170.4
  const core = read(path.join(MIG, '001_perf_indexes_core.sql'));
  const apply = read(path.join(MIG, '001_APPLY.sql'));
  const dry = read(path.join(MIG, '001_DRYRUN.sql'));
  const sqlOnly = (s) => s.replace(/--.*$/gm, '');
  await check('170.4a', 'core = 2 CREATE INDEX IF NOT EXISTS, nothing else', async () => {
    const stmts = sqlOnly(core).split(';').map((x) => x.trim()).filter(Boolean);
    assert.strictEqual(stmts.length, 2);
    for (const s of stmts) assert.ok(/^CREATE INDEX IF NOT EXISTS idx_v12152_/.test(s), s);
  });
  await check('170.4b', 'APPLY uses CONCURRENTLY outside a transaction; no row writes; no smoke rows', async () => {
    const a = sqlOnly(apply);
    assert.strictEqual((a.match(/CREATE INDEX CONCURRENTLY IF NOT EXISTS/g) || []).length, 2);
    assert.ok(!/\bBEGIN\b|\bCOMMIT\b/i.test(a));
    for (const s of [apply, core, dry]) assert.ok(!/\b(INSERT|UPDATE|DELETE|TRUNCATE|DROP|ALTER)\b/i.test(sqlOnly(s)), 'no data / schema writes');
  });
  await check('170.4c', 'DRYRUN = BEGIN … core twice … ROLLBACK + nothing-persisted check', async () => {
    const d = sqlOnly(dry);
    assert.ok(/BEGIN;[\s\S]*\\i 001_perf_indexes_core\.sql[\s\S]*\\i 001_perf_indexes_core\.sql[\s\S]*ROLLBACK;/.test(d));
    assert.ok(/CHECK 3 nothing persisted/.test(d));
  });

  // ---------------------------------------------------------------- 170.5
  await check('170.5', 'index expressions match real query predicates', async () => {
    const srvDir = path.join(ROOT, 'server');
    const all = fs.readdirSync(srvDir).filter((x) => x.endsWith('.js')).map((f) => read(path.join(srvDir, f))).join('\n');
    assert.ok(/FROM mumbai_certificates_v34[^`]*WHERE UPPER\(TRIM\(enrollment_id\)\) = /.test(all), 'cert lookup by UPPER(TRIM(enrollment_id))');
    assert.ok(/ON mumbai_certificates_v34 \(UPPER\(TRIM\(enrollment_id\)\)\)/.test(core));
    const rp = read(path.join(srvDir, 'samyak_v12141_revenue_parity_engine.js'));
    assert.ok(rp.includes('FROM payment_audit_log p WHERE p.receipt_ref = f.form_id') && rp.includes('FROM payment_audit_log WHERE receipt_ref = $1'));
    assert.ok(/ON payment_audit_log \(receipt_ref\) WHERE receipt_ref IS NOT NULL/.test(core));
  });

  // ---------------------------------------------------------------- 170.6 optional live PG
  const pgFile = process.env.G170_PG_URL_FILE;
  if (pgFile && fs.existsSync(pgFile)) {
    const { Pool } = require(path.join(ROOT, 'node_modules', 'pg'));
    const pool = new Pool({ connectionString: read(pgFile).trim(), max: 1 });
    try {
      await check('170.6a', 'live PG: both v12152 indexes exist and are valid', async () => {
        const r = await pool.query("SELECT c.relname, i.indisvalid FROM pg_index i JOIN pg_class c ON c.oid = i.indexrelid WHERE c.relname IN ('idx_v12152_mc34_upper_trim_eid','idx_v12152_pal_receipt_ref')");
        assert.strictEqual(r.rows.length, 2);
        for (const row of r.rows) assert.strictEqual(row.indisvalid, true, row.relname);
      });
      await check('170.6b', 'live PG: planner uses them for the real predicates', async () => {
        const p1 = (await pool.query("EXPLAIN SELECT * FROM mumbai_certificates_v34 WHERE UPPER(TRIM(enrollment_id)) = 'X' LIMIT 5")).rows.map((r) => r['QUERY PLAN']).join('\n');
        const p2 = (await pool.query("EXPLAIN SELECT 1 FROM payment_audit_log WHERE receipt_ref = 'X' LIMIT 1")).rows.map((r) => r['QUERY PLAN']).join('\n');
        assert.ok(p1.includes('idx_v12152_mc34_upper_trim_eid'), p1);
        assert.ok(p2.includes('idx_v12152_pal_receipt_ref'), p2);
      });
    } finally { await pool.end(); }
  } else {
    results.push('  [SKIP] 170.6 live PG index check (set G170_PG_URL_FILE)');
  }

  // ---------------------------------------------------------------- 170.7
  await check('170.7', 'Bible §2.24 + Registry §28 document v12.1.52 (feature freeze now cancelled by CMD)', async () => {
    const bible = read(path.join(ROOT, '..', 'docs', 'SAMYAK_PORTAL_BIBLE.md'));
    const reg = read(path.join(ROOT, '..', 'docs', 'VALIDATIONS_AND_RULES_REGISTRY.md'));
    assert.ok(/### 2\.24 `v12\.1\.52`/.test(bible) && /2-Week Feature Freeze CANCELLED/.test(bible) /* v12.1.53: CMD cancelled the freeze permanently (16-Dec-2026) */);
    assert.ok(/## 28\. v12\.1\.52/.test(reg) && reg.includes('build_v700_apple_os.js --check'));
  });

  // ---------------------------------------------------------------- 170.8 optional headless
  const rep = process.env.H170_REPORT;
  if (rep && fs.existsSync(rep)) {
    const runs = (JSON.parse(read(rep)).runs || []);
    await check('170.8', 'headless 1280 / 1440 (CMD, Counselor, Franchise): ready, 0 JS errors, 0 overflow, launcher fixed', async () => {
      assert.strictEqual(runs.length, 6);
      assert.deepStrictEqual([...new Set(runs.map((r) => r.viewport))].sort(), ['1280x800', '1440x900']);
      for (const r of runs) {
        assert.ok(r.ready, `${r.who} ${r.viewport}`);
        assert.strictEqual((r.errors || []).length, 0, JSON.stringify(r.errors));
        assert.strictEqual(r.load.overflowPx, 0);
        assert.strictEqual(r.load.launcher.position, 'fixed');
        assert.ok(r.drawer.open && r.escape.open === false);
      }
    });
  } else {
    results.push('  [SKIP] 170.8 headless evidence (set H170_REPORT)');
  }

  console.log(results.join('\n'));
  console.log(`\nGATE 170: ${passed} passed, ${failed} failed\n`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error('[FAIL] Gate 170 crashed:', e); process.exit(1); });
