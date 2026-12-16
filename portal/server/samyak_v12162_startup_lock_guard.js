'use strict';
/**
 * Samyak v12.1.62 — Startup Lock Guard (post-incident 16-Dec-2026 12:41–13:03Z).
 *
 * What went wrong: every booting instance re-ran dozens of `CREATE INDEX IF NOT EXISTS` / `ALTER TABLE … ADD COLUMN
 * IF NOT EXISTS` statements plus the admissions healers. PostgreSQL takes the table lock BEFORE it checks "IF NOT
 * EXISTS", so each statement queued behind live traffic, and every later read / write on that table queued behind it.
 * The v9.8.3 pool wrapper gave up client-side after 5 s, but the statement stayed in the server lock queue. With many
 * instances starting together (autoscaling + tagged revisions) this became a lock convoy: 233 waiting backends,
 * requests hanging to the 300 s Cloud Run timeout.
 *
 * Three guarantees, applied centrally from the single `pool.query` wrapper in index.js (covers every engine):
 *  1. Catalog pre-check: `CREATE [UNIQUE] INDEX [CONCURRENTLY] IF NOT EXISTS <name>` is skipped without touching the
 *     table when pg_indexes already has <name>; `ALTER TABLE <t> ADD COLUMN IF NOT EXISTS …` (every clause) is skipped
 *     when information_schema.columns already has every column. One cached catalog read per process (10-min TTL).
 *  2. Any DDL that still has to run (or any write issued inside a startup job) runs on its own connection with
 *     `lock_timeout = '3s'`, so it can wait at most 3 s for a lock and can never wedge live requests.
 *  3. `withBootLeaderV12162(pool, jobKey, fn)`: pg_try_advisory_lock + a once-per-revision claim. Exactly one instance
 *     per revision runs the job's PostgreSQL writes; every other instance runs it against a read-only pool (in-memory
 *     repairs still happen everywhere, database writes are skipped).
 */
const { AsyncLocalStorage } = require('async_hooks');
const crypto = require('crypto');

const LOCK_TIMEOUT_V12162 = '3s';
const CATALOG_TTL_MS_V12162 = 10 * 60 * 1000;
const CLAIM_WINDOW_V12162 = '15 minutes';
const STARTUP_ALS_V12162 = new AsyncLocalStorage();
const STATS_V12162 = { skippedIndex: 0, skippedColumn: 0, skippedTable: 0, splitBatches: 0, ddlWithLockTimeout: 0, startupWritesWithLockTimeout: 0, lockTimeouts: 0, leaderRuns: 0, followerRuns: 0, catalogLoads: 0, catalogErrors: 0 };
const CATALOG_V12162 = { at: 0, indexes: null, columns: null, pending: null };

function sqlTextOf(textOrCfg) { return typeof textOrCfg === 'string' ? textOrCfg : String((textOrCfg && textOrCfg.text) || ''); }
/** Leading block / line comments and whitespace removed (leading query-tag comments must not change the classification). */
function stripLead(sql) { let s = String(sql || ''); for (;;) { const t = s.replace(/^\s+/, '').replace(/^\/\*[\s\S]*?\*\//, '').replace(/^--[^\n]*\n?/, ''); if (t === s) return s; s = t; } }
function unq(id) { return String(id || '').replace(/^"|"$/g, '').toLowerCase(); }
/** True when the text holds more than one statement (a ';' followed by anything but whitespace). */
function isMultiStatement(sql) { return /;\s*\S/.test(String(sql || '').replace(/'(?:[^']|'')*'/g, "''")); }

/** Pure: name of a single `CREATE [UNIQUE] INDEX [CONCURRENTLY] IF NOT EXISTS <name> ON …` statement, else ''. */
function parseCreateIndexIfNotExistsV12162(sql) {
  const s = stripLead(sql);
  if (isMultiStatement(s)) return '';
  const m = /^\s*CREATE\s+(?:UNIQUE\s+)?INDEX\s+(?:CONCURRENTLY\s+)?IF\s+NOT\s+EXISTS\s+("?[A-Za-z_][A-Za-z0-9_$]*"?)\s+ON\b/i.exec(s);
  return m ? unq(m[1]) : '';
}

function splitTopLevelCommas(s) {
  const out = []; let depth = 0; let cur = ''; let inStr = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === "'") inStr = !inStr;
    if (!inStr) { if (ch === '(') depth++; else if (ch === ')') depth--; else if (ch === ',' && depth === 0) { out.push(cur); cur = ''; continue; } }
    cur += ch;
  }
  if (cur.trim()) out.push(cur);
  return out;
}

/** Pure: { table, columns[] } when EVERY clause of a single ALTER TABLE is `ADD COLUMN IF NOT EXISTS <col> …`, else null. */
function parseAddColumnsIfNotExistsV12162(sql) {
  const s = stripLead(sql).replace(/;\s*$/, '');
  if (isMultiStatement(s)) return null;
  const m = /^\s*ALTER\s+TABLE\s+(?:IF\s+EXISTS\s+)?(?:ONLY\s+)?(?:"?public"?\.)?("?[A-Za-z_][A-Za-z0-9_$]*"?)\s+([\s\S]+)$/i.exec(s);
  if (!m) return null;
  const columns = [];
  for (const clause of splitTopLevelCommas(m[2])) {
    const c = /^\s*ADD\s+(?:COLUMN\s+)?IF\s+NOT\s+EXISTS\s+("?[A-Za-z_][A-Za-z0-9_$]*"?)\s+\S/i.exec(clause);
    if (!c) return null;
    columns.push(unq(c[1]));
  }
  return columns.length ? { table: unq(m[1]), columns } : null;
}

/** Pure: table name of a single `CREATE [UNLOGGED] TABLE IF NOT EXISTS <name> (…)`, else ''. */
function parseCreateTableIfNotExistsV12162(sql) {
  const s = stripLead(sql);
  if (isMultiStatement(s)) return '';
  const m = /^\s*CREATE\s+(?:UNLOGGED\s+)?TABLE\s+IF\s+NOT\s+EXISTS\s+(?:"?public"?\.)?("?[A-Za-z_][A-Za-z0-9_$]*"?)\s*\(/i.exec(s);
  return m ? unq(m[1]) : '';
}

/** Split on ';' outside quotes / parentheses. */
function splitStatements(sql) {
  const out = []; let depth = 0; let cur = ''; let inStr = false;
  for (const ch of String(sql || '')) {
    if (ch === "'") inStr = !inStr;
    if (!inStr) { if (ch === '(') depth++; else if (ch === ')') depth--; else if (ch === ';' && depth === 0) { if (cur.trim()) out.push(cur.trim()); cur = ''; continue; } }
    cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/**
 * Pure: the statements of a multi-statement batch when EVERY statement is idempotent IF NOT EXISTS DDL
 * (CREATE TABLE / CREATE INDEX / ALTER TABLE … ADD COLUMN IF NOT EXISTS), else null. Batches with functions,
 * triggers, DO blocks, dollar quoting or any DML are never split.
 */
function splitIdempotentDdlBatchV12162(sql) {
  const s = stripLead(sql);
  if (!isMultiStatement(s) || /\$\$|\$[A-Za-z_]+\$|\bDO\s|\bFUNCTION\b|\bTRIGGER\b|\bPROCEDURE\b/i.test(s)) return null;
  const parts = splitStatements(s).map(stripLead).filter(Boolean);
  if (parts.length < 2) return null;
  for (const p of parts) {
    if (!(parseCreateIndexIfNotExistsV12162(p) || parseAddColumnsIfNotExistsV12162(p) || parseCreateTableIfNotExistsV12162(p))) return null;
  }
  return parts;
}

/** Pure: does this statement take (or may take) a strong table lock? Reads / plain DML return false. */
function isLockingDdlV12162(sql) {
  const s = stripLead(sql);
  if (/^\s*(SELECT|WITH|INSERT|UPDATE|DELETE|SET|SHOW|BEGIN|COMMIT|ROLLBACK)\b/i.test(s) && !isMultiStatement(s)) return false;
  return /\b(CREATE\s+(?:UNIQUE\s+)?INDEX|ALTER\s+TABLE|DROP\s+INDEX|CREATE\s+(?:OR\s+REPLACE\s+)?TRIGGER|DROP\s+TRIGGER|LOCK\s+TABLE|REINDEX|VACUUM\s+FULL|CLUSTER)\b/i.test(s);
}
/** Pure: is this a write (anything that is not a plain read)? */
function isWriteV12162(sql) {
  const s = stripLead(sql);
  if (/^\s*SELECT\b/i.test(s) && !/\bFOR\s+(UPDATE|SHARE|NO\s+KEY\s+UPDATE)\b/i.test(s)) return false;
  if (/^\s*WITH\b/i.test(s) && !/\b(INSERT|UPDATE|DELETE|MERGE)\b/i.test(s)) return false;
  if (/^\s*(SHOW|EXPLAIN)\b/i.test(s)) return false;
  return true;
}

async function loadCatalog(origQuery) {
  if (CATALOG_V12162.indexes && Date.now() - CATALOG_V12162.at < CATALOG_TTL_MS_V12162) return CATALOG_V12162;
  if (!CATALOG_V12162.pending) {
    CATALOG_V12162.pending = (async () => {
      try {
        const [ix, cols] = await Promise.all([
          origQuery(`/*q:v12162-catalog-ix*/ SELECT indexname FROM pg_indexes WHERE schemaname = ANY (current_schemas(false))`),
          origQuery(`/*q:v12162-catalog-cols*/ SELECT table_name, column_name FROM information_schema.columns WHERE table_schema = ANY (current_schemas(false))`)
        ]);
        const indexes = new Set((ix.rows || []).map((r) => String(r.indexname).toLowerCase()));
        const columns = new Map();
        for (const r of cols.rows || []) {
          const t = String(r.table_name).toLowerCase();
          if (!columns.has(t)) columns.set(t, new Set());
          columns.get(t).add(String(r.column_name).toLowerCase());
        }
        CATALOG_V12162.indexes = indexes; CATALOG_V12162.columns = columns; CATALOG_V12162.at = Date.now();
        STATS_V12162.catalogLoads++;
      } catch (_e) { STATS_V12162.catalogErrors++; }
    })().finally(() => { CATALOG_V12162.pending = null; });
  }
  await CATALOG_V12162.pending;
  return CATALOG_V12162;
}

function skippedResult(command) { return { command, rowCount: null, rows: [], fields: [], skippedByV12162: true }; }

async function runWithLockTimeout(pool, textOrCfg, values) {
  const client = await pool.connect();
  let broken = null;
  try {
    await client.query(`SET lock_timeout = '${LOCK_TIMEOUT_V12162}'`);
    return await client.query(textOrCfg, values);
  } catch (e) {
    if (e && e.code === '55P03') STATS_V12162.lockTimeouts++;
    if (e && /terminat|ECONNRESET|EPIPE/i.test(String(e.message || ''))) broken = e;
    throw e;
  } finally {
    if (!broken) await client.query('RESET lock_timeout').catch((e) => { broken = e; });
    client.release(broken || undefined);
  }
}

/**
 * Called by the index.js pool wrapper for every promise-style query.
 * origQuery = the unwrapped pool.query; pool = the pg Pool (for connect()).
 */
async function executeGuardedV12162(origQuery, pool, textOrCfg, values) {
  const sql = sqlTextOf(textOrCfg);
  const startup = STARTUP_ALS_V12162.getStore();
  const ddl = isLockingDdlV12162(sql);
  // A batch made only of idempotent IF NOT EXISTS DDL (e.g. v12136 ensureGlobalEpochTables, v12133 schema columns) is
  // run statement by statement so each one gets the catalog skip; anything else in a batch keeps it as one unit.
  const noParams = values === undefined || (Array.isArray(values) && values.length === 0);
  const parts = ddl && noParams && typeof textOrCfg === 'string' ? splitIdempotentDdlBatchV12162(sql) : null;
  if (parts) {
    STATS_V12162.splitBatches++;
    let last = skippedResult('BATCH');
    for (const part of parts) last = await executeGuardedV12162(origQuery, pool, part);
    return last;
  }
  const tbl = parseCreateTableIfNotExistsV12162(sql);
  if (tbl) {
    const cat = await loadCatalog(origQuery);
    if (cat.columns && cat.columns.has(tbl)) { STATS_V12162.skippedTable++; return skippedResult('CREATE'); }
    const r = await origQuery(textOrCfg, values);
    if (CATALOG_V12162.columns && !CATALOG_V12162.columns.has(tbl)) CATALOG_V12162.columns.set(tbl, new Set());
    return r;
  }
  if (ddl) {
    const ixName = parseCreateIndexIfNotExistsV12162(sql);
    const add = ixName ? null : parseAddColumnsIfNotExistsV12162(sql);
    if (ixName || add) {
      const cat = await loadCatalog(origQuery);
      if (ixName && cat.indexes && cat.indexes.has(ixName)) { STATS_V12162.skippedIndex++; return skippedResult('CREATE'); }
      if (add && cat.columns) {
        const have = cat.columns.get(add.table);
        if (have && add.columns.every((c) => have.has(c))) { STATS_V12162.skippedColumn++; return skippedResult('ALTER'); }
      }
    }
    STATS_V12162.ddlWithLockTimeout++;
    const r = await runWithLockTimeout(pool, textOrCfg, values);
    // Keep the cache honest so the next boot-time repeat of this statement is skipped.
    if (ixName && CATALOG_V12162.indexes) CATALOG_V12162.indexes.add(ixName);
    if (add && CATALOG_V12162.columns) {
      if (!CATALOG_V12162.columns.has(add.table)) CATALOG_V12162.columns.set(add.table, new Set());
      add.columns.forEach((c) => CATALOG_V12162.columns.get(add.table).add(c));
    }
    return r;
  }
  if (startup && isWriteV12162(sql)) {
    STATS_V12162.startupWritesWithLockTimeout++;
    return runWithLockTimeout(pool, textOrCfg, values);
  }
  return origQuery(textOrCfg, values);
}

/** A pool view whose query() only lets plain reads through; writes resolve as skipped. */
function readOnlyPoolV12162(pool) {
  return new Proxy(pool, {
    get(target, prop) {
      if (prop === 'query') {
        return (textOrCfg, values, cb) => {
          const sql = sqlTextOf(textOrCfg);
          if (!isWriteV12162(sql)) return target.query(textOrCfg, values, cb);
          const res = skippedResult('SKIPPED_FOLLOWER');
          const cbFn = typeof values === 'function' ? values : cb;
          if (typeof cbFn === 'function') { setImmediate(() => cbFn(null, res)); return undefined; }
          return Promise.resolve(res);
        };
      }
      if (prop === '__samyakReadOnlyV12162') return true;
      const v = target[prop];
      return typeof v === 'function' ? v.bind(target) : v;
    }
  });
}

function advisoryKeyV12162(jobKey) {
  // Stable signed 32-bit key in a v12162-specific namespace (pg_try_advisory_lock(int, int)).
  return crypto.createHash('sha1').update('samyak-v12162-boot:' + jobKey).digest().readInt32BE(0);
}
const CLAIM_DDL_V12162 = `CREATE TABLE IF NOT EXISTS samyak_v12162_boot_job_claims (
  job_key TEXT NOT NULL, revision TEXT NOT NULL, claimed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), PRIMARY KEY (job_key, revision))`;
let claimTableReady = false;

/**
 * Run fn(poolForJob, { leader }) so that only ONE instance per revision performs the database writes:
 *  - pg_try_advisory_lock(912162, key) on a dedicated connection, held while fn runs (no two instances at once);
 *  - plus a claim row per (job, revision) so instances booting later in the same rollout do not repeat it.
 * Followers get a read-only pool view: their in-memory repairs still run, their PostgreSQL writes are skipped.
 * The leader's writes run with lock_timeout 3 s (startup scope).
 */
async function withBootLeaderV12162(pool, jobKey, fn) {
  if (!pool || typeof pool.connect !== 'function') return fn(pool, { leader: false, reason: 'NO_POOL' });
  const revision = String(process.env.K_REVISION || 'local').slice(0, 120);
  let client = null; let locked = false; let leader = false; let reason = 'LOCK_BUSY';
  const key = advisoryKeyV12162(jobKey);
  try {
    client = await pool.connect();
    await client.query(`SET lock_timeout = '${LOCK_TIMEOUT_V12162}'`);
    const r = await client.query('SELECT pg_try_advisory_lock(912162, $1) AS ok', [key]);
    locked = Boolean(r.rows && r.rows[0] && r.rows[0].ok);
    if (locked) {
      if (!claimTableReady) {
        // Two leaders of different jobs can race on the first CREATE TABLE (pg_type unique violation): the table then exists.
        await client.query(CLAIM_DDL_V12162).catch((e) => { if (!(e && (e.code === '23505' || e.code === '42P07'))) throw e; });
        claimTableReady = true;
      }
      const c = await client.query(`/*q:v12162-boot-claim*/ INSERT INTO samyak_v12162_boot_job_claims (job_key, revision, claimed_at) VALUES ($1, $2, NOW())
          ON CONFLICT (job_key, revision) DO UPDATE SET claimed_at = NOW()
          WHERE samyak_v12162_boot_job_claims.claimed_at < NOW() - INTERVAL '${CLAIM_WINDOW_V12162}' RETURNING 1`, [jobKey, revision]);
      leader = Boolean(c.rows && c.rows.length);
      reason = leader ? 'LEADER' : 'ALREADY_RAN_THIS_REVISION';
    }
  } catch (e) {
    leader = false; reason = 'LEADER_CHECK_FAILED';
    console.warn(`[V12162_BOOT_LEADER] ${jobKey} leader check failed: ${(e && e.code) || ''} ${String((e && e.message) || e).slice(0, 120)}`);
  }
  const done = async () => {
    if (!client) return;
    if (locked) await client.query('SELECT pg_advisory_unlock(912162, $1)', [key]).catch(() => {});
    await client.query('RESET lock_timeout').catch(() => {});
    client.release();
    client = null;
  };
  if (!leader) {
    await done();
    STATS_V12162.followerRuns++;
    return fn(readOnlyPoolV12162(pool), { leader: false, reason });
  }
  STATS_V12162.leaderRuns++;
  console.log(`[V12162_BOOT_LEADER] ${jobKey} leader on ${revision}`);
  try {
    return await STARTUP_ALS_V12162.run({ job: jobKey }, () => fn(pool, { leader: true, reason }));
  } finally { await done(); }
}

/** Run any boot task so that its writes use lock_timeout 3 s (no leader election). */
function runStartupScopeV12162(jobKey, fn) { return STARTUP_ALS_V12162.run({ job: jobKey }, fn); }

module.exports = {
  LOCK_TIMEOUT_V12162, STATS_V12162, CATALOG_V12162,
  parseCreateIndexIfNotExistsV12162, parseAddColumnsIfNotExistsV12162, parseCreateTableIfNotExistsV12162, splitIdempotentDdlBatchV12162, isLockingDdlV12162, isWriteV12162,
  executeGuardedV12162, readOnlyPoolV12162, withBootLeaderV12162, runStartupScopeV12162, advisoryKeyV12162
};
