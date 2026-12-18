#!/usr/bin/env node
'use strict';
/**
 * v12.1.76 (Gate 196) — Verify evidence DRY RUN (read-only).
 *
 * Classifies every item in samyak_verify_items_v12176 into PROVEN_DUPLICATE / PARTNER_JV / RELEASE / REAL_CONFLICT and
 * lists the money changes settling WOULD make. It never writes: the connection runs with
 * default_transaction_read_only=on, one connection, a 20 s statement timeout, and only SELECTs.
 *
 *   node portal/scripts/v12176_verify_dry_run.js --out /path/outside/repo/report.json
 *        [--svc <cloud-run service json>] [--proxy 127.0.0.1:5433] [--queues]
 *   --queues also counts today's pending Head Office approvals the Partner / JV filter takes off (read-only).
 *
 * DB URL: env DATABASE_URL, or the DATABASE_URL env entry of a Cloud Run service JSON (--svc) re-pointed at a local
 * Cloud SQL proxy (--proxy). The URL is never printed.
 * stdout: counts and ₹ only (no names, phones or e-mails). The report file holds per-item evidence (IDs, branch,
 * amount, evidence codes) and must live outside the repository.
 */
const fs = require('fs');
const path = require('path');
const os = require('os');

const REPO = path.resolve(__dirname, '..', '..');
const E = require(path.join(__dirname, '..', 'server', 'samyak_v12176_verify_evidence_engine.js'));

function arg(name, dflt) { const i = process.argv.indexOf(name); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt; }
function inr(n) { return '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN'); }

function dbUrl() {
  let raw = process.env.DATABASE_URL || '';
  const svc = arg('--svc', '');
  if (svc) {
    const j = JSON.parse(fs.readFileSync(svc, 'utf8'));
    const env = (((j.spec || {}).template || {}).spec || {}).containers[0].env || [];
    const e = env.find((x) => x.name === 'DATABASE_URL');
    raw = e && e.value ? e.value : '';
  }
  if (!raw) throw new Error('DATABASE_URL not set (env or --svc).');
  const u = new URL(raw);
  const proxy = arg('--proxy', '');
  if (proxy) { const [h, p] = proxy.split(':'); u.hostname = h; u.port = p || '5432'; u.searchParams.delete('host'); u.searchParams.set('sslmode', 'disable'); }
  u.searchParams.set('options', '-c default_transaction_read_only=on -c statement_timeout=20000');
  return u.toString();
}

(async () => {
  const out = path.resolve(arg('--out', path.join(os.tmpdir(), `samyak_v12176_verify_dry_run_${Date.now()}.json`)));
  if (out === REPO || out.startsWith(REPO + path.sep)) throw new Error('--out must be outside the repository.');
  const { Pool } = require(path.join(__dirname, '..', 'node_modules', 'pg'));
  const pool = new Pool({ connectionString: dbUrl(), max: 1, idleTimeoutMillis: 2000 });
  try {
    const ro = await pool.query('SHOW default_transaction_read_only');
    if (ro.rows[0].default_transaction_read_only !== 'on') throw new Error('connection is not read-only — refusing');
    const items = (await pool.query(`/*q:v12176-dry samyak:heavy-read*/ SELECT * FROM samyak_verify_items_v12176 ORDER BY item_id`)).rows;
    const ctx = await E.loadEvidenceContextV12176(pool, items);
    const classified = E.classifyAllV12176(items, ctx);
    const sum = E.summarizeV12176(classified);
    const plan = E.settlePlanV12176(classified);
    const bySource = {};
    for (const r of classified) {
      const k = `${r.source} → ${r.category}`;
      const x = bySource[k] || (bySource[k] = { count: 0, amountRs: 0 }); x.count += 1; x.amountRs += r.amountRs;
    }
    const proofCounts = {};
    for (const r of classified) if (r.category === 'PROVEN_DUPLICATE') for (const p of r.proof) proofCounts[p] = (proofCounts[p] || 0) + 1;
    const itemById = new Map(items.map((i) => [i.item_id, i]));
    const report = {
      version: E.VER_V12176E, generatedAt: new Date().toISOString(), readOnly: true, items: items.length,
      summary: sum, bySource, proofCounts, plan: { byAction: plan.byAction, dropped: plan.dropped, changes: plan.changes },
      provenPairs: classified.filter((r) => r.category === 'PROVEN_DUPLICATE').map((r) => {
        const it = itemById.get(r.id);
        return { item: r.id, source: r.source, branch: r.branch, amountRs: r.amountRs, entry: it.ref_id, otherEntry: it.dup_of, refType: it.ref_type, evidence: r.proof, alsoDiffers: r.distinct, changes: r.changes };
      }),
      realConflicts: classified.filter((r) => r.category === 'REAL_CONFLICT').map((r) => {
        const it = itemById.get(r.id);
        return { item: r.id, source: r.source, tab: r.tab, group: r.group, branch: r.branch, amountRs: r.amountRs, entry: it.ref_id, otherEntry: it.dup_of, differs: r.distinct, card: r.card };
      }),
      release: classified.filter((r) => r.category === 'RELEASE').map((r) => ({ item: r.id, source: r.source, amountRs: r.amountRs, differs: r.distinct, changes: r.changes })),
      partner: classified.filter((r) => r.category === 'PARTNER_JV').map((r) => ({ item: r.id, source: r.source, ownership: r.ownership, amountRs: r.amountRs, changes: r.changes }))
    };
    if (process.argv.includes('--queues')) {
      // read-only: today's pending Head Office approvals, and how many the Partner / JV filter takes off
      const PS = require(path.join(__dirname, '..', 'server', 'samyak_v12176_partner_scope.js'));
      const hub = require(path.join(__dirname, '..', 'server', 'samyak_v12163_approvals_hub.js'));
      const pend = await hub.loadPendingV12163(pool, {});
      const off = (pend.items || []).filter((i) => PS.isOffHoQueueItemV12176(i));
      const byOwn = {};
      for (const i of off) { const k = `${PS.branchOwnershipV12176(i.branch)} ${i.category}`; const x = byOwn[k] || (byOwn[k] = { count: 0, amountRs: 0 }); x.count += 1; x.amountRs += Number(i.amountRs) || 0; }
      report.hoQueues = { pending: (pend.items || []).length, offHoQueues: off.length, offRs: off.reduce((a, i) => a + (Number(i.amountRs) || 0), 0), byOwnership: byOwn, errors: pend.errors };
    }
    fs.writeFileSync(out, JSON.stringify(report, null, 1));
    console.log(`v12.1.76 Verify dry run (read-only) — ${items.length} items`);
    for (const c of sum.categories) {
      console.log(`  ${c.key.padEnd(17)} ${String(c.count).padStart(4)}  ${inr(c.amountRs).padStart(13)}   (already settled, nothing to change: ${c.settledAlready})`);
      for (const [k, x] of Object.entries(c.changes)) console.log(`      would ${k.padEnd(24)} ${String(x.count).padStart(4)}  ${inr(x.amountRs).padStart(13)}`);
      if (c.key === 'REAL_CONFLICT') {
        for (const t of Object.values(c.tabs)) console.log(`      tab ${t.label.padEnd(10)} ${String(t.count).padStart(4)}  ${inr(t.amountRs).padStart(13)}`);
        for (const g of Object.values(c.groups)) console.log(`      group ${g.group.padEnd(16)} ${String(g.count).padStart(4)}  ${inr(g.amountRs).padStart(13)}`);
      }
    }
    console.log('  proof used (pairs):', Object.entries(proofCounts).map(([k, n]) => `${k} ${n}`).join(' · ') || 'none');
    console.log('  by source:'); for (const [k, x] of Object.entries(bySource)) console.log(`      ${k.padEnd(40)} ${String(x.count).padStart(4)}  ${inr(x.amountRs).padStart(13)}`);
    console.log('  settle plan (all OFF, needs CMD yes):'); for (const [k, x] of Object.entries(plan.byAction)) console.log(`      ${k.padEnd(24)} ${String(x.count).padStart(4)}  ${inr(x.amountRs).padStart(13)}`);
    if (report.hoQueues) { console.log(`  HO approval queues: ${report.hoQueues.pending} pending; Partner / JV money items taken off: ${report.hoQueues.offHoQueues} (${inr(report.hoQueues.offRs)})`); for (const [k, x] of Object.entries(report.hoQueues.byOwnership)) console.log(`      ${k.padEnd(32)} ${String(x.count).padStart(4)}  ${inr(x.amountRs).padStart(13)}`); }
    console.log(`  report file: ${out}`);
  } finally { await pool.end(); }
})().catch((e) => { console.error('dry run failed:', String(e && e.message).replace(/postgres(ql)?:\/\/\S+/g, '[url]')); process.exit(1); });
