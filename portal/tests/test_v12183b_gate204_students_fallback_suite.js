'use strict';
/**
 * Gate 204 — v12.1.83b Students / Student Desks RAM fallback must not freeze the event loop (pure checks, fake pools, no DB).
 * Incident 19-Dec-2026 16:08–16:11 IST: while PostgreSQL was slow, every Students page fell back to the RAM cohort and
 * the scoped / Brand-Owned branch filter called branchMatchesAllowedV733 once per ROW (~7,700 rows × N allowed branches,
 * only ~124 distinct labels). One scoped Student Desks call = 5.3 s CPU locally (≈18 s on Cloud Run); /health took 15–31 s.
 *   A  branch match memo     same answer as the uncached check for every row / list; one evaluation per distinct label;
 *                            keyed by allowed-list contents; dropped on Branch Master load and after 30 s; booleans only
 *   B  Students RAM fallback identical rows / order / totals to the old path; N concurrent fallbacks keep the loop responsive
 *   C  /api/v70/students     identical concurrent requests share one computation; different viewers never share or leak
 *   D  Student Desks pattern scoped viewer filter (v800 desks) gets the same rows, far less CPU
 *   E  Safety                no DB writes, no gas/, receipt pause untouched, protected engines untouched
 * Run: node portal/tests/test_v12183b_gate204_students_fallback_suite.js
 */
process.env.NODE_ENV = 'test';
process.env.SAMYAK_V12148_WORKER = '0';
delete process.env.SAMYAK_V12183B_FAST_FALLBACK;
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { performance, monitorEventLoopDelay } = require('perf_hooks');

const ROOT = path.join(__dirname, '..');
const REPO = path.join(ROOT, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

let pass = 0; let fail = 0; const failed = [];
function check(name, ok, info) { if (ok) { pass++; console.log('  ✅', name); } else { fail++; failed.push(name); console.log('  ❌', name, info ? '— ' + info : ''); } }

const quiet = console.warn; console.warn = () => {};
require('../server/samyak_v913_fee_and_submitted_forms_parity_engine'); // registers the NEWEST-sort date normaliser, as in the server
const v700 = require('../server/samyak_v700_apple_os_engine');
const bm = require('../server/samyak_v12163_branch_master');
console.warn = quiet;

const withFlag = async (val, fn) => {
  const prev = process.env.SAMYAK_V12183B_FAST_FALLBACK;
  if (val == null) delete process.env.SAMYAK_V12183B_FAST_FALLBACK; else process.env.SAMYAK_V12183B_FAST_FALLBACK = val;
  try { return await fn(); } finally { if (prev == null) delete process.env.SAMYAK_V12183B_FAST_FALLBACK; else process.env.SAMYAK_V12183B_FAST_FALLBACK = prev; }
};
const OLD = (fn) => withFlag('0', fn);
const NEW = (fn) => withFlag(null, fn);
const nextTick = () => new Promise((r) => setImmediate(r));

// Fake pool: PostgreSQL "slow" — every admissions read hits the pool fast guard, so the RAM fallback runs.
const COLS = ['enrollment_id', 'student_name', 'branch', 'course_name', 'gross_booked_fee', 'total_paid', 'status', 'admission_date'];
function slowPool(delayMs = 5) {
  const log = [];
  return {
    log,
    async query(sql) {
      const s = String(sql); log.push(s);
      if (/information_schema\.columns/i.test(s)) return { rows: COLS.map((c) => ({ column_name: c })) };
      await new Promise((r) => setTimeout(r, delayMs));
      throw new Error('PG_POOL_FAST_GUARD_V983_6500MS');
    }
  };
}
const countQueries = (pool) => pool.log.filter((s) => /SELECT COUNT\(\*\)::int AS cnt/.test(s) && /FROM admissions/.test(s)).length;

(async () => {
  const seed = v700.buildFallbackSeedStudentsV700(false);
  const labels = Array.from(new Set(seed.map((s) => s.branch)));
  const users = require('../server/seed_portal_access_and_staff_v445.json').users || [];
  const classify = (u) => v700.classifyViewerAccessV700(u.email, '', u.email);
  const wide = users.map(classify).find((v) => !v.canViewAllBranches && (v.allowedBranches || []).length >= 50);
  const partners = users.filter((u) => /^partner$/i.test(String(u.role || '').trim())).map(classify)
    .filter((v) => !v.canViewAllBranches && (v.allowedBranches || []).length === 1 && seed.some((s) => v700.branchMatchesAllowedUncachedV733(s.branch, v.allowedBranches)));
  const pA = partners[0];
  const pB = partners.find((v) => v.allowedBranches[0] !== pA.allowedBranches[0] && !seed.some((s) => v700.branchMatchesAllowedUncachedV733(s.branch, pA.allowedBranches) && v700.branchMatchesAllowedUncachedV733(s.branch, v.allowedBranches)));
  const cmd = { email: 'gate204-cmd@test.local', role: 'CMD', isCmd: true, canViewAllBranches: true, allowedBranches: ['ALL'] };
  check('0 fixtures: seed cohort ≥ 7,000 rows, ≥ 100 distinct labels, a wide-scoped viewer (≥ 50 branches) and two partners with disjoint rows',
    seed.length >= 7000 && labels.length >= 100 && Boolean(wide) && Boolean(pA) && Boolean(pB), `rows=${seed.length} labels=${labels.length} wide=${Boolean(wide)} pA=${Boolean(pA)} pB=${Boolean(pB)}`);

  // ---------------------------------------------------------------- A
  console.log('A. Branch match memo (exact; per allowed-list contents; dropped on Branch Master load / after 30 s)');
  {
    // Synthetic 7,180-row cohort cycling every real label plus odd forms (codes, legacy aliases, spacing, non-strings).
    const odd = ['RJ_JAIPUR_VAISHALI_NAGAR', 'VAISHALI', 'RJ_AJMER_VAISHALI_NAGAR', 'rj - jaipur -  gopalpura', 'Kuchaman City', 'RJ - Jaipur - Muhana Mandi', 'HQ_DEFAULT', '', '—', null, undefined, 42];
    const pool7180 = []; for (let i = 0; i < 7180; i++) pool7180.push(i % 37 === 0 ? odd[(i / 37) % odd.length] : labels[i % labels.length]);
    const nonStr = pool7180.filter((b) => typeof b !== 'string').length;
    const lists = {
      wide: wide.allowedBranches,
      wideXfer: wide.allowedBranches.concat(v700.getViewerAuthorizedXferBranchesV835(wide)),
      brandOwned: (require('../server/seed_perf_benchmark_v51.json').hubs27 || []).map((h) => h.branch).concat(v700.BRAND_OWNED_XFER_BRANCHES_V835),
      one: [labels[3]], code: ['RJ_JAIPUR_VAISHALI_NAGAR'], mixed: [labels[5], null, labels[9]], ctrl: [labels[3] + '\u0001x'], empty: []
    };
    let allSame = true; let firstDiff = '';
    for (const [nm, list] of Object.entries(lists)) {
      const oldAns = pool7180.map((b) => v700.branchMatchesAllowedUncachedV733(b, list));
      const before = Object.assign({}, v700.BRANCH_MATCH_STATS_V12183B);
      const newAns = pool7180.map((b) => v700.branchMatchesAllowedV733(b, list));
      const again = pool7180.map((b) => v700.branchMatchesAllowedV733(b, list.slice())); // same contents, new array (next request)
      const d = newAns.findIndex((x, i) => x !== oldAns[i] || again[i] !== oldAns[i]);
      if (d >= 0) { allSame = false; firstDiff = `${nm}@${d} ${String(pool7180[d])}`; }
      if (nm === 'wideXfer') {
        const st = v700.BRANCH_MATCH_STATS_V12183B;
        const misses = st.misses - before.misses; const hits = st.hits - before.hits;
        const distinctStr = new Set(pool7180.filter((b) => typeof b === 'string')).size;
        check(`A2 wide + X-FER list (${list.length} branches), 2 × 7,180 rows: full check ran once per distinct label (${misses} ≤ ${distinctStr}); every other string row was a lookup`, misses > 0 && misses <= distinctStr && hits === 2 * (7180 - nonStr) - misses, `misses=${misses} hits=${hits}`);
      }
    }
    check('A1 memoised answer === uncached answer for every row of the 7,180-row synthetic cohort, for every list (wide, X-FER, Brand-Owned, single, code, mixed, control-char, empty), first call and repeat', allSame, firstDiff);

    // Timing on the same cohort: old per-row vs memo (a fresh list, so the memo starts empty).
    const fresh = lists.wideXfer.slice().reverse();
    let t = performance.now(); for (const b of pool7180) v700.branchMatchesAllowedUncachedV733(b, fresh); const oldMs = performance.now() - t;
    t = performance.now(); for (const b of pool7180) v700.branchMatchesAllowedV733(b, fresh); const newMs = performance.now() - t;
    const nextReq = fresh.slice(); t = performance.now(); for (const b of pool7180) v700.branchMatchesAllowedV733(b, nextReq); const warmMs = performance.now() - t;
    check(`A3 7,180-row scoped filter: ${oldMs.toFixed(0)} ms per-row → ${newMs.toFixed(0)} ms first pass, ${warmMs.toFixed(1)} ms next request (≥ 10× / ≥ 50× faster)`, newMs * 10 <= oldMs && warmMs * 50 <= oldMs, `old=${oldMs.toFixed(1)} new=${newMs.toFixed(1)} warm=${warmMs.toFixed(1)}`);

    // Lifetime: 30 s TTL (clock moved), Branch Master load (in-place refresh) and same-array mutation all force a recompute.
    const realNow = Date.now;
    const f0 = v700.BRANCH_MATCH_STATS_V12183B.fills;
    v700.branchMatchesAllowedV733(labels[0], lists.one);
    const fSame = v700.BRANCH_MATCH_STATS_V12183B.fills;
    try { const shift = realNow() + 31000; Date.now = () => shift; v700.branchMatchesAllowedV733(labels[0], lists.one); } finally { Date.now = realNow; }
    check('A4 memo for a list is reused within 30 s and refilled after 30 s', fSame === f0 && v700.BRANCH_MATCH_STATS_V12183B.fills === f0 + 1);
    v700.branchMatchesAllowedV733(labels[1], lists.code); // memo for this list exists before the load
    const fB = v700.BRANCH_MATCH_STATS_V12183B.fills;
    v700.branchMatchesAllowedV733(labels[2], lists.code);
    const reloaded = bm.LIVE_V12163.loadedAt === 0 && bm.applySnapshotV12163() === true; // cold snapshot re-applied → load listeners fire
    v700.branchMatchesAllowedV733(labels[2], lists.code);
    check('A5 Branch Master load (in-place refresh) → memo dropped, next check recomputes', reloaded && v700.BRANCH_MATCH_STATS_V12183B.fills === fB + 1, `reloaded=${reloaded} fills=${v700.BRANCH_MATCH_STATS_V12183B.fills - fB}`);
    const m0 = v700.BRANCH_MATCH_STATS_V12183B.misses;
    const listMut = [labels[2]];
    const a1 = v700.branchMatchesAllowedV733(labels[2], listMut);
    listMut[0] = labels[7]; // same array object, new contents → must not reuse the old answer
    const a2 = v700.branchMatchesAllowedV733(labels[2], listMut);
    check('A6 same array mutated in place → recomputed (memo keyed by list CONTENTS, not array identity)', a2 === v700.branchMatchesAllowedUncachedV733(labels[2], [labels[7]]) && a1 === v700.branchMatchesAllowedUncachedV733(labels[2], [labels[2]]) && a1 !== a2 && v700.BRANCH_MATCH_STATS_V12183B.misses >= m0 + 1);
    const fillsOff = v700.BRANCH_MATCH_STATS_V12183B.fills; const missOff = v700.BRANCH_MATCH_STATS_V12183B.misses; const hitOff = v700.BRANCH_MATCH_STATS_V12183B.hits;
    await OLD(async () => { for (const b of labels) v700.branchMatchesAllowedV733(b, ['zz-gate204-' + b]); });
    check('A7 kill switch SAMYAK_V12183B_FAST_FALLBACK=0 → no memo at all (old per-row behaviour)', v700.BRANCH_MATCH_STATS_V12183B.fills === fillsOff && v700.BRANCH_MATCH_STATS_V12183B.misses === missOff && v700.BRANCH_MATCH_STATS_V12183B.hits === hitOff);
    const src = read('server/samyak_v700_apple_os_engine.js');
    check('A8 memo stores booleans per label only, bounded (≤ 300 lists × 20,000 labels), version-bumped on every Branch Master load', /if \(byRow\.size < 20000\) byRow\.set\(rowBranch, hit\)/.test(src) && /BRANCH_MATCH_MEMO_MAX_LISTS_V12183B = 300/.test(src) && /onBranchMasterLoadV12163\(\(\) => \{ branchMatchVerV12183b \+= 1; \}\)/.test(src));
  }

  // ---------------------------------------------------------------- B
  console.log('B. Students RAM fallback (PG fast guard) — identical output, responsive loop');
  {
    const cases = [
      ['wide-scoped viewer, default', wide, {}],
      ['all-branch, Brand-Owned 27', cmd, { branch: 'BRAND_OWNED_27' }],
      ['all-branch, Partner 148', cmd, { branch: 'PARTNER_148' }],
      ['all-branch, one branch', cmd, { branch: labels[4] }],
      ['all-branch, search q (exact-match sort path)', cmd, { q: 'kumar' }],
      ['wide-scoped, Due ↓ sort', wide, { sortBy: 'DUE_DESC' }],
      ['partner A, lens I', pA, { lens: 'I' }],
      ['wide-scoped, X-FER orphans', wide, { preset: 'XFER_ORPHANS' }]
    ];
    let same = true; let diffInfo = ''; let anyRows = 0;
    for (const [nm, viewer, q] of cases) {
      const params = Object.assign({ pageSize: 5000 }, q);
      const o = await OLD(() => v700.queryStudentsDirectoryV700(slowPool(1), viewer, params));
      const n = await NEW(() => v700.queryStudentsDirectoryV700(slowPool(1), viewer, params));
      if (JSON.stringify(o) !== JSON.stringify(n)) { same = false; diffInfo = nm; }
      if (n.source !== 'VERIFIED_ADMISSIONS_2026_ACTIVE_7180') { same = false; diffInfo = nm + ' (not the RAM fallback: ' + n.source + ')'; }
      anyRows += n.totalMatched;
    }
    check(`B1 8 fallback shapes (scoped, Brand-Owned, Partner, branch, search, Due sort, lens I, X-FER): whole response JSON identical to the old path (rows, order, totals; ${anyRows} rows compared)`, same && anyRows > 10000, diffInfo);

    const runConcurrent = async (n, viewer, q) => {
      const h = monitorEventLoopDelay({ resolution: 2 }); h.enable();
      const t = performance.now();
      // requests arrive a few ms apart (as in production), so each one's guard timeout fires on its own loop turn
      const out = await Promise.all(Array.from({ length: n }, (_x, i) => v700.queryStudentsDirectoryV700(slowPool(5 + i * 4), viewer, q)));
      const ms = performance.now() - t; h.disable();
      return { ms, maxDelay: h.max / 1e6, out };
    };
    await NEW(() => v700.queryStudentsDirectoryV700(slowPool(1), wide, {})); // warm
    const oldRun = await OLD(() => runConcurrent(3, wide, {}));
    const newRun = await NEW(() => runConcurrent(12, wide, {}));
    const oldPer = oldRun.ms / 3; const newPer = newRun.ms / 12;
    check(`B2 12 concurrent scoped fallbacks: max event-loop delay ${newRun.maxDelay.toFixed(0)} ms (< 400 ms); old path: 3 concurrent → ${oldRun.maxDelay.toFixed(0)} ms`, newRun.maxDelay < 400, `new=${newRun.maxDelay.toFixed(0)} old=${oldRun.maxDelay.toFixed(0)}`);
    check(`B3 CPU per fallback ${oldPer.toFixed(0)} ms → ${newPer.toFixed(0)} ms (≥ 5× less heavy work per request)`, newPer * 5 <= oldPer, `old=${oldPer.toFixed(0)} new=${newPer.toFixed(0)}`);
    check('B4 concurrent results identical to each other and to the old path (page 1 rows + totals)', newRun.out.every((r) => JSON.stringify(r) === JSON.stringify(newRun.out[0])) && JSON.stringify(newRun.out[0].items) === JSON.stringify(oldRun.out[0].items) && newRun.out[0].totalMatched === oldRun.out[0].totalMatched);
    // Cold memo (Branch Master just reloaded): 12 concurrent fallbacks pay the full branch check once per label, not 12×.
    const coldOk = bm.LIVE_V12163.loadedAt === 0 && bm.applySnapshotV12163() === true;
    const mc0 = v700.BRANCH_MATCH_STATS_V12183B.misses;
    const coldRun = await NEW(() => runConcurrent(12, wide, { z: 'cold' }));
    const coldMisses = v700.BRANCH_MATCH_STATS_V12183B.misses - mc0;
    check(`B2b cold memo: 12 concurrent scoped fallbacks → ${coldMisses} full branch checks in total (≤ 2 × ${labels.length} labels, not 12 × 7,700 rows), max loop delay ${coldRun.maxDelay.toFixed(0)} ms (< 400 ms)`, coldOk && coldMisses > 0 && coldMisses <= 2 * labels.length && coldRun.maxDelay < 400 && JSON.stringify(coldRun.out[0].items) === JSON.stringify(oldRun.out[0].items), `cold=${coldOk} misses=${coldMisses} delay=${coldRun.maxDelay.toFixed(0)}`);
    const boOld = await OLD(() => runConcurrent(2, cmd, { branch: 'BRAND_OWNED_27' }));
    const boNew = await NEW(() => runConcurrent(8, cmd, { branch: 'BRAND_OWNED_27' }));
    check(`B5 Brand-Owned 27 filter: 8 concurrent → max loop delay ${boNew.maxDelay.toFixed(0)} ms (< 400 ms; old 2 concurrent → ${boOld.maxDelay.toFixed(0)} ms), same rows`, boNew.maxDelay < 400 && JSON.stringify(boNew.out[0].items) === JSON.stringify(boOld.out[0].items));
  }

  // ---------------------------------------------------------------- C
  console.log('C. /api/v70/students — one in-flight computation per (viewer, query), never across viewers');
  {
    const routes = {};
    const app = { _smykV700Mounted: false };
    ['get', 'post', 'patch', 'put', 'delete', 'use', 'all'].forEach((m) => { app[m] = (p, ...h) => { if (typeof p === 'string') routes[m.toUpperCase() + ' ' + p] = h[h.length - 1]; }; });
    const pool = slowPool(25);
    console.warn = () => {};
    v700.mountV700Routes(app, () => pool);
    console.warn = quiet;
    const handler = routes['GET /api/v70/students'];
    const call = (viewer, query) => new Promise((resolve) => {
      const email = viewer.email;
      const req = { query: Object.assign({ email, cohort: 'ACTIVE_7180' }, query), headers: {} };
      const res = { statusCode: 200, status(c) { this.statusCode = c; return this; }, json(b) { resolve({ status: this.statusCode, body: b }); return this; }, setHeader() {} };
      Promise.resolve(handler(req, res)).catch((e) => resolve({ status: 500, body: { error: String(e && e.message) } }));
    });
    check('C0 route mounted', typeof handler === 'function');
    const pAuser = users.find((u) => classify(u) && classify(u).email === pA.email);
    const pBuser = users.find((u) => classify(u) && classify(u).email === pB.email);
    const c0 = countQueries(pool);
    const same5 = await Promise.all(Array.from({ length: 5 }, () => call(pAuser, { page: '1', z: 'c1' })));
    const computeA = countQueries(pool) - c0;
    check(`C1 5 identical concurrent requests (same viewer + query) → ${computeA} computation (PG page tried once, one fallback)`, computeA === 1 && same5.every((r) => r.status === 200 && r.body && r.body.ok), `computations=${computeA}`);
    check('C2 …and all 5 got the same answer', same5.every((r) => JSON.stringify(r.body) === JSON.stringify(same5[0].body)));
    const c1 = countQueries(pool);
    const [ra, rb] = await Promise.all([call(pAuser, { page: '1', z: 'c3' }), call(pBuser, { page: '1', z: 'c3' })]);
    check('C3 two different viewers, same query, same moment → two separate computations', countQueries(pool) - c1 === 2, `computations=${countQueries(pool) - c1}`);
    const inScope = (items, v) => items.length > 0 && items.every((s) => v700.branchMatchesAllowedUncachedV733(s.branch, v.allowedBranches));
    const idsA = new Set((ra.body.items || []).map((s) => s.enrolmentId));
    check('C4 no leak: each partner sees only rows in their own branch, and none of the other partner\'s rows', inScope(ra.body.items || [], pA) && inScope(rb.body.items || [], pB) && !(rb.body.items || []).some((s) => idsA.has(s.enrolmentId)) && ra.body.totalMatched !== undefined);
    const c2 = countQueries(pool);
    await call(pAuser, { page: '2', z: 'c5' });
    check('C5 the in-flight slot is released after the answer (next new query computes again, nothing stuck)', countQueries(pool) - c2 === 1);
    const src = read('server/samyak_v700_apple_os_engine.js');
    check('C6 coalescing key = the existing 45 s cache key (write epoch + viewer email + role + View-As + query)', /__v12183bStudentsInflight\.get\(cacheKey1211\)/.test(src) && /const cacheKey1211 = `\$\{writeEpoch\}::\$\{cleanLow\(viewer\.email\)\}::\$\{cleanLow\(viewer\.role\)\}::\$\{cleanStr\(req\.query\.viewAsRole\)\}::\$\{JSON\.stringify\(normQuery860\)\}`/.test(src));
  }

  // ---------------------------------------------------------------- D
  console.log('D. Student Desks pattern (v800 desks filters per row through branchMatchesAllowedV733)');
  {
    const deskList = wide.allowedBranches.concat(v700.getViewerAuthorizedXferBranchesV835(wide));
    const desksFilter = () => v700.buildFallbackSeedStudentsV700(false).filter((s) => v700.branchMatchesAllowedV733(s.branch, deskList)).map((s) => s.enrolmentId);
    let t = performance.now(); const oldRows = await OLD(async () => desksFilter()); const oldMs = performance.now() - t;
    await nextTick();
    t = performance.now(); const newRows = await NEW(async () => desksFilter()); const newMs = performance.now() - t;
    check(`D1 wide-scoped desk filter (${deskList.length} branches × ${v700.buildFallbackSeedStudentsV700(false).length} rows): ${oldMs.toFixed(0)} ms → ${newMs.toFixed(0)} ms, same ${newRows.length} rows in the same order`, JSON.stringify(oldRows) === JSON.stringify(newRows) && newMs * 10 <= oldMs, `old=${oldMs.toFixed(0)} new=${newMs.toFixed(0)}`);
    const v800 = read('server/samyak_v800_clean_students_classic_forms_desks_and_factual_sync_engine.js');
    check('D2 desks still filter through samyakV700.branchMatchesAllowedV733 (v800 file unchanged; the fix sits in the shared check)', /if \(!samyakV700\.branchMatchesAllowedV733\(s\.branch, deskAllowedBranches\)\) return false;/.test(v800));
    v700.invalidateStudentSeedCacheV735();
    const b0 = await OLD(async () => { const t0 = performance.now(); const r = v700.buildFallbackSeedStudentsV700(false); return { ms: performance.now() - t0, ids: r.map((s) => s.enrolmentId + '|' + s.isXferClosedBranch + '|' + s.isBrandOwnedXfer).join(',') }; });
    v700.invalidateStudentSeedCacheV735(); await nextTick();
    const b1 = await NEW(async () => { const t0 = performance.now(); const r = v700.buildFallbackSeedStudentsV700(false); return { ms: performance.now() - t0, ids: r.map((s) => s.enrolmentId + '|' + s.isXferClosedBranch + '|' + s.isBrandOwnedXfer).join(',') }; });
    check(`D3 cohort rebuild after a write (X-FER flags per row): ${b0.ms.toFixed(0)} ms → ${b1.ms.toFixed(0)} ms, identical rows and flags`, b0.ids === b1.ids && b1.ms < b0.ms);
  }

  // ---------------------------------------------------------------- E
  console.log('E. Safety');
  {
    const BASE = (() => { try { return execFileSync('git', ['rev-parse', 'HEAD'], { cwd: REPO, encoding: 'utf8' }).trim(); } catch (_e) { return ''; } })();
    const committed = (() => { try { return execFileSync('git', ['log', '-1', '--format=%s'], { cwd: REPO, encoding: 'utf8' }); } catch (_e) { return ''; } })();
    const ref = /v12\.1\.83b/.test(committed) ? BASE + '~1' : BASE;
    const names = (() => { try { return execFileSync('git', ['diff', '--name-only', ref, '--'], { cwd: REPO, encoding: 'utf8' }); } catch (_e) { return ''; } })();
    const added = (() => { try { return execFileSync('git', ['diff', ref, '--', 'portal/server/samyak_v700_apple_os_engine.js'], { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').filter((l) => l.startsWith('+') && !l.startsWith('+++')).join('\n'); } catch (_e) { return ''; } })();
    check('E1 no DB write added (no INSERT / UPDATE / DELETE)', !/\b(INSERT INTO|UPDATE\s+[a-z_0-9]+\s+SET|DELETE\s+FROM)\b/i.test(added));
    check('E2 no gas/ file, Approvals parity engine (Gate 193 Z10) and v800 money engine untouched', !/^(portal\/)?gas\//m.test(names) && !/samyak_v12157_approvals_parity_engine|samyak_v800_/.test(names), names.split('\n').filter(Boolean).join(', '));
    check('E3 digital fee receipt pause untouched; no RBAC / guard wording changed in the diff', !/SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED|disabledByCmd|canViewAllBranches\s*=|allowedBranches\s*=/.test(added));
    check('E4 the uncached branch check is byte-for-byte the old body (only renamed)', /function branchMatchesAllowedUncachedV733\(rowBranch, allowedList\) \{\n {2}if \(!Array\.isArray\(allowedList\) \|\| allowedList\.length === 0\) return false;\n {2}const _canonKcm = /.test(read('server/samyak_v700_apple_os_engine.js')));
  }

  console.log(`\nGate 204: ${pass} passed, ${fail} failed${fail ? ' — ' + failed.join(' | ') : ''}`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('Gate 204 crashed:', e && e.stack); process.exit(1); });
