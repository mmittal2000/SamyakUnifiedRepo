'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v11.6.0 — GATE 105 IMMUTABLE FINANCIAL LEDGER &
 * 20-PARALLEL-WRITE BURST VERIFICATION SUITE
 * ============================================================================
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ledger = require('../server/samyak_v1160_immutable_financial_ledger_engine');

let passed = 0;
async function test(name, fn) {
  await fn();
  passed += 1;
  console.log(`  [PASS] ${name}`);
}

function makeMiniApp() {
  const routes = { GET: new Map(), POST: new Map() };
  const middlewares = [];
  function match(method, urlPath) {
    for (const [pat, handler] of routes[method].entries()) {
      if (pat === urlPath) return { handler, params: {} };
      if (pat.includes(':')) {
        const ps = pat.split('/'), us = urlPath.split('/');
        if (ps.length === us.length) {
          const params = {};
          let ok = true;
          for (let i = 0; i < ps.length; i++) {
            if (ps[i].startsWith(':')) params[ps[i].slice(1)] = us[i];
            else if (ps[i] !== us[i]) { ok = false; break; }
          }
          if (ok) return { handler, params };
        }
      }
    }
    return null;
  }
  return {
    use(mw) { middlewares.push(mw); },
    get(p, h) { routes.GET.set(p, h); },
    post(p, h) { routes.POST.set(p, h); },
    async call(method, p, opts = {}) {
      const m = match(method, p);
      assert(m, `Route ${method} ${p} not found`);
      let statusCode = 200;
      let payload = null;
      const headers = {};
      const req = { method, path: p, originalUrl: p, params: m.params, query: opts.query || {}, body: opts.body || {}, headers: opts.headers || {} };
      const res = {
        setHeader(k, v) { headers[k.toLowerCase()] = v; },
        status(c) { statusCode = c; return this; },
        json(j) { payload = j; return this; }
      };
      for (const mw of middlewares) mw(req, res, () => {});
      await m.handler(req, res);
      return { status: statusCode, headers, body: payload };
    }
  };
}

(async () => {
  console.log('\n=== GATE 105 (v11.6.0 IMMUTABLE LEDGER, 1-WAY MIRROR & 20-PARALLEL BURST) SUITE ===');
  const app = makeMiniApp();
  app.use(ledger.createFinancialNoStoreMiddlewareV1160());
  ledger.mountV1160ImmutableFinancialLedgerRoutes(app, { getPool: () => null });

  await test('105.1 PostgreSQL DDL defines financial_ledger_immutable, SHA-256 chain, hot indexes & BEFORE UPDATE/DELETE trigger', async () => {
    const ddlAll = ledger.SCHEMA_DDL_STATEMENTS_V1160.join('\n');
    ['financial_ledger_immutable', 'seq_id BIGSERIAL PRIMARY KEY', 'ledger_txn_id VARCHAR(80) UNIQUE', 'idempotency_key VARCHAR(160) UNIQUE', 'BEFORE UPDATE OR DELETE', 'IMMUTABLE_LEDGER_VIOLATION', 'idx_fli_branch_ts', 'idx_fli_custodian_ts', 'idx_fli_ledger_txn_id', 'financial_sheet_mirror_outbox_v1160'].forEach(tok => {
      assert(ddlAll.includes(tok), `Missing DDL token: ${tok}`);
    });
    const rTrig = await app.call('POST', '/api/v1160/ledger/verify-immutability', { body: { email: 'mmittal2000@gmail.com' } });
    assert.strictEqual(rTrig.status, 200);
    assert.strictEqual(rTrig.body.updateBlocked, true);
    assert.strictEqual(rTrig.body.deleteBlocked, true);
  });

  await test('105.2 ACID commit + 0ms Read-After-Write + Cache-Control: no-store + idempotency_key dedup', async () => {
    const idem = `IDEM-G105-${Date.now()}`;
    const c1 = await app.call('POST', '/api/v1160/ledger/commit', {
      body: { email: 'mmittal2000@gmail.com', entity_type: 'FEE', branch_code: 'RJ - Jaipur - Gopalpura', amount_inr: 4500, direction: 'CREDIT', idempotency_key: idem }
    });
    assert.strictEqual(c1.status, 200);
    assert(c1.headers['cache-control'].includes('no-store'));
    assert(c1.body.ledger_txn_id && c1.body.entry.row_hash.length === 64);
    assert.strictEqual(c1.body.idempotentReplay, false);

    // 0ms Read-after-write
    const raw = await app.call('GET', `/api/v1160/ledger/txn/${c1.body.ledger_txn_id}`);
    assert.strictEqual(raw.status, 200);
    assert(raw.headers['cache-control'].includes('no-store'));
    assert.strictEqual(raw.body.entry.ledger_txn_id, c1.body.ledger_txn_id);
    assert.strictEqual(raw.body.entry.amount_inr, 4500);

    // Replay same idempotency_key -> identical ledger_txn_id, zero duplicate
    const c2 = await app.call('POST', '/api/v1160/ledger/commit', {
      body: { email: 'mmittal2000@gmail.com', entity_type: 'FEE', branch_code: 'RJ - Jaipur - Gopalpura', amount_inr: 4500, direction: 'CREDIT', idempotency_key: idem }
    });
    assert.strictEqual(c2.status, 200);
    assert.strictEqual(c2.body.idempotentReplay, true);
    assert.strictEqual(c2.body.ledger_txn_id, c1.body.ledger_txn_id);
  });

  await test('105.3 Signed REVERSAL + Replacement works for CMD/Accounts & blocks non-authorized roles (403)', async () => {
    const r403 = await app.call('POST', '/api/v1160/ledger/reversal', {
      body: { email: 'counselor@gmail.com', parent_ledger_txn_id: 'LTX-1', amount_inr: 500 }
    });
    assert.strictEqual(r403.status, 403);

    const base = await app.call('POST', '/api/v1160/ledger/commit', {
      body: { email: 'mmittal2000@gmail.com', entity_type: 'EXPENSE', branch_code: 'RJ - Kota - Talwandi', amount_inr: 1200, direction: 'DEBIT', idempotency_key: `IDEM-REVBASE-${Date.now()}` }
    });
    const rev = await app.call('POST', '/api/v1160/ledger/reversal', {
      body: { email: 'mmittal2000@gmail.com', parent_ledger_txn_id: base.body.ledger_txn_id, branch_code: 'RJ - Kota - Talwandi', amount_inr: 1200, reason: 'Corrected bill amount', replacement: { entity_type: 'EXPENSE', amount_inr: 1000, direction: 'DEBIT' } }
    });
    assert.strictEqual(rev.status, 200);
    assert.strictEqual(rev.body.reversal.entry.direction, 'REVERSAL');
    assert.strictEqual(rev.body.reversal.entry.parent_ledger_txn_id, base.body.ledger_txn_id);
    assert.strictEqual(rev.body.replacement.entry.amount_inr, 1000);
  });

  await test('105.4 20-Parallel-Write Burst completes with 0 errors & unbroken SHA-256 hash chain', async () => {
    const burstBranch = 'RJ - Jaipur - BurstTest';
    const ts = Date.now();
    const promises = Array.from({ length: 20 }, (_, i) => app.call('POST', '/api/v1160/ledger/commit', {
      body: {
        email: 'mmittal2000@gmail.com',
        entity_type: i % 2 === 0 ? 'FEE' : 'DUE',
        branch_code: burstBranch,
        amount_inr: 100 + i,
        direction: 'CREDIT',
        idempotency_key: `IDEM-BURST20-${ts}-${i}`
      }
    }));
    const results = await Promise.all(promises);
    assert.strictEqual(results.length, 20);
    assert(results.every(r => r.status === 200 && r.body.ok && !r.body.idempotentReplay), 'One or more parallel writes failed');
    const uniqueTxns = new Set(results.map(r => r.body.ledger_txn_id));
    assert.strictEqual(uniqueTxns.size, 20, 'Expected 20 unique ledger_txn_ids');

    // Verify unbroken SHA-256 hash chain across ALL ramEntries
    const entries = ledger.STATE_V1160.ramEntries;
    for (let i = 1; i < entries.length; i++) {
      assert.strictEqual(entries[i].prev_hash, entries[i - 1].row_hash, `Hash chain broken at index ${i}`);
    }
  });

  await test('105.5 Split-Brain Guard blocks Sheet->PG overwrites (403) + PG Pool & Cloud Run deploy.yml scaling verified', async () => {
    const rBlk = await app.call('POST', '/api/v1160/ledger/sheet-sync-guard', { body: { source: 'GOOGLE_SHEETS_SYNC' } });
    assert.strictEqual(rBlk.status, 403);
    assert.strictEqual(rBlk.body.code, 'SHEET_OVERWRITE_PG_BLOCKED_ONE_WAY_MIRROR');

    const srvIndex = fs.readFileSync(path.join(__dirname, '../server/index.js'), 'utf8');
    assert(srvIndex.includes('PG_POOL_MAX || 25') && srvIndex.includes('idleTimeoutMillis: 30000') && srvIndex.includes('connectionTimeoutMillis: 5000') && srvIndex.includes('statement_timeout: 10000'));

    const deployYml = fs.readFileSync(path.join(__dirname, '../../.github/workflows/deploy.yml'), 'utf8');
    ['--min-instances=1', '--max-instances=20', '--concurrency=80', '--memory=2Gi', '--cpu=2'].forEach(flag => {
      assert(deployYml.includes(flag), `deploy.yml missing Cloud Run scaling flag: ${flag}`);
    });

    const g1 = fs.readFileSync(path.join(__dirname, '../../gas/SamyakUnifiedMasterService_v29_4_permanent_sync.js'));
    const g2 = fs.readFileSync(path.join(__dirname, '../gas/SamyakUnifiedMasterService.js'));
    assert(g1.equals(g2) && g1.length < 780000 && (g1.toString('utf8').match(/`/g) || []).length === 0);
  });

  console.log(`\nALL ${passed} GATE 105 (v11.6.0 IMMUTABLE LEDGER) CHECKS PASSED!\n`);
})().catch(err => {
  console.error('GATE 105 FAILED:', err);
  process.exit(1);
});
