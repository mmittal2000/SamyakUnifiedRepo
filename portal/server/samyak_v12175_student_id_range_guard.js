'use strict';
/**
 * v12.1.75 (CMD 18-Dec-2026, "Yes, 2612-5xxxx") — new portal Student IDs live where the Sheet never goes.
 *
 * Problem (live DB, read-only, 18-Dec-2026): the portal minted new admission IDs at random in <YYMM>-21160…28960 and
 * checked only its own memory. The Admissions-2026 Sheet (frozen GAS @352) numbers its rows itself, one after another
 * (2612-25006 on 18-Dec, about +30 a day), so the Sheet was about to hand out numbers the portal had already given
 * to other students (78 portal admissions sit above 2612-25006).
 *
 * 1. mintPortalEnrolIdV12175 — new portal IDs are <YYMM>-5xxxx (50000–59999). Uniqueness is checked against
 *    PostgreSQL admissions + the alias table (samyak_admission_merges_v12173 ghost IDs) + memory, inside one
 *    transaction that holds an advisory lock while the caller's admission insert runs (retry on conflict).
 *    Any DB trouble falls back to a memory-checked 5xxxx ID (never the Sheet range) and the caller's usual insert.
 * 2. Sheet-side collision guard — an inbound Sheet row, or a GAS officialEnrolId answer, that carries an ID already
 *    held by a DIFFERENT student (two of mobile / name / course differ) never overwrites, merges or aliases that
 *    student: one structured SHEET_ID_COLLISION error is logged per pair and the row / answer is skipped.
 *    The same student (at most one field differs) is NOT a collision → v12.1.74g alias behaviour unchanged.
 * 3. Existing IDs never change: the old ranges stay valid everywhere; 5xxxx IDs are never treated as "temporary".
 * No new table, no new write SQL: the only insert is the caller's own admission insert.
 */

const PORTAL_SERIAL_MIN_V12175 = 50000;
const PORTAL_SERIAL_MAX_V12175 = 59999;
const PORTAL_EID_RE_V12175 = /^\d{4}-5\d{4}$/;
const MINT_LOCK_KEY_V12175 = 'samyak_v12175_portal_student_id_mint';
const LOG_CAP_V12175 = 5000;
const LOGGED_V12175 = new Set();
const STATE_V12175 = { minted: 0, mintConflicts: 0, mintFallbacks: 0, collisionsSkipped: 0, lastCollisionAt: '' };

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function normEid(v) { return cleanStr(v).replace(/^ID\s*[:\-]?\s*/i, '').replace(/\s+/g, '').toUpperCase(); }
function mob10(v) { const d = String(v == null ? '' : v).replace(/\D/g, ''); return d.length >= 10 ? d.slice(-10) : ''; }

/** True for an ID minted by the portal from v12.1.75 on (<YYMM>-5xxxx). */
function isPortalMintedEidV12175(eid) { return PORTAL_EID_RE_V12175.test(normEid(eid)); }

/** '2026-12-18' → '2612' (the month prefix the portal already used). */
function ymPrefixV12175(isoDate) {
  const s = cleanStr(isoDate);
  if (/^\d{4}-\d{2}/.test(s)) return s.slice(2, 4) + s.slice(5, 7);
  const d = new Date(Date.now() + 19800000).toISOString();
  return d.slice(2, 4) + d.slice(5, 7);
}

function randomPortalEidV12175(ymPrefix, rnd) {
  const r = typeof rnd === 'function' ? rnd() : Math.random();
  const span = PORTAL_SERIAL_MAX_V12175 - PORTAL_SERIAL_MIN_V12175 + 1;
  const serial = PORTAL_SERIAL_MIN_V12175 + Math.min(span - 1, Math.max(0, Math.floor(r * span)));
  return `${cleanStr(ymPrefix)}-${serial}`;
}

function candidatesV12175(ymPrefix, n, isTakenInMemory, rnd, seen) {
  const out = [];
  for (let i = 0; i < n * 4 && out.length < n; i++) {
    const c = randomPortalEidV12175(ymPrefix, rnd);
    if (seen.has(c)) continue;
    seen.add(c);
    if (typeof isTakenInMemory === 'function' && isTakenInMemory(c)) continue;
    out.push(c);
  }
  return out;
}

/** Candidates not used by any admission and not an alias (ghost) ID. q = pool or client. */
async function freeInDbV12175(q, cands) {
  if (!cands.length) return [];
  const r = await q.query(
    `SELECT c.eid FROM unnest($1::text[]) WITH ORDINALITY AS c(eid, ord)
      WHERE NOT EXISTS (SELECT 1 FROM admissions a WHERE a.enrollment_id = c.eid)
        AND NOT EXISTS (SELECT 1 FROM samyak_admission_merges_v12173 m WHERE m.ghost_enrollment_id = c.eid)
      ORDER BY c.ord`,
    [cands]
  );
  return ((r && r.rows) || []).map((x) => normEid(x.eid)).filter(Boolean);
}

async function idTakenInDbV12175(q, eid) {
  const r = await q.query(
    `SELECT (EXISTS (SELECT 1 FROM admissions WHERE enrollment_id = $1)
          OR EXISTS (SELECT 1 FROM samyak_admission_merges_v12173 WHERE ghost_enrollment_id = $1)) AS taken`,
    [eid]
  );
  return Boolean(r && r.rows && r.rows[0] && r.rows[0].taken);
}

function memoryOnlyPickV12175(ymPrefix, isTakenInMemory, rnd) {
  const seen = new Set();
  const c = candidatesV12175(ymPrefix, 1, isTakenInMemory, rnd, seen);
  return c[0] || randomPortalEidV12175(ymPrefix, rnd);
}

/**
 * Mint a new portal Student ID <YYMM>-5xxxx.
 * opts: { ymPrefix, isTakenInMemory(eid) → bool, insertAdmission(q, eid) → true when the row was inserted
 *         (false when the ID already exists); runs inside the locked transaction, rnd, batch, maxRounds }
 * Returns { enrolmentId, inserted, locked, conflicts, fallback }.
 */
async function mintPortalEnrolIdV12175(pool, opts = {}) {
  const ymPrefix = /^\d{4}$/.test(cleanStr(opts.ymPrefix)) ? cleanStr(opts.ymPrefix) : ymPrefixV12175('');
  const isTakenInMemory = opts.isTakenInMemory;
  const rnd = opts.rnd;
  const batch = Math.max(1, Number(opts.batch) || 12);
  const maxRounds = Math.max(1, Number(opts.maxRounds) || 6);
  const insertAdmission = typeof opts.insertAdmission === 'function' ? opts.insertAdmission : null;
  const out = { enrolmentId: '', inserted: false, locked: false, conflicts: 0, fallback: false };
  const fallback = (reason) => {
    out.enrolmentId = memoryOnlyPickV12175(ymPrefix, isTakenInMemory, rnd);
    out.fallback = true;
    STATE_V12175.mintFallbacks += 1;
    console.error('[v12.1.75 PORTAL_ID_MINT_FALLBACK]', JSON.stringify({ code: 'PORTAL_ID_MINT_FALLBACK', severity: 'ERROR', reason: cleanStr(reason).slice(0, 160), enrolmentId: out.enrolmentId }));
    return out;
  };
  if (!pool || typeof pool.query !== 'function') { // no database (local / test): memory check only, not an error
    out.enrolmentId = memoryOnlyPickV12175(ymPrefix, isTakenInMemory, rnd);
    out.fallback = true;
    return out;
  }

  let client = null;
  if (typeof pool.connect === 'function') {
    try { client = await pool.connect(); } catch (_e) { client = null; }
  }
  const q = client || pool;
  const seen = new Set();
  try {
    if (client) {
      await q.query('BEGIN');
      await q.query(`SET LOCAL lock_timeout = '5s'`);
      await q.query('SELECT pg_advisory_xact_lock(hashtext($1))', [MINT_LOCK_KEY_V12175]);
      out.locked = true;
    }
    for (let round = 0; round < maxRounds; round++) {
      const free = await freeInDbV12175(q, candidatesV12175(ymPrefix, batch, isTakenInMemory, rnd, seen));
      for (const eid of free) {
        if (!insertAdmission) {
          if (client) await q.query('COMMIT');
          out.enrolmentId = eid;
          STATE_V12175.minted += 1;
          return out;
        }
        if (client) await q.query('SAVEPOINT v12175_mint');
        let ok = false;
        try { ok = Boolean(await insertAdmission(q, eid)); } catch (_eIns) { ok = false; }
        if (ok) {
          if (client) { await q.query('RELEASE SAVEPOINT v12175_mint'); await q.query('COMMIT'); }
          out.enrolmentId = eid;
          out.inserted = true;
          STATE_V12175.minted += 1;
          return out;
        }
        if (client) await q.query('ROLLBACK TO SAVEPOINT v12175_mint');
        if (await idTakenInDbV12175(q, eid)) { out.conflicts += 1; STATE_V12175.mintConflicts += 1; continue; } // taken meanwhile → next one
        // The insert failed for another reason: keep this free ID; the caller's usual insert path runs (fail open).
        if (client) await q.query('COMMIT');
        out.enrolmentId = eid;
        STATE_V12175.minted += 1;
        return out;
      }
    }
    throw new Error('no free 5xxxx Student ID after ' + maxRounds + ' rounds');
  } catch (e) {
    if (client) { try { await q.query('ROLLBACK'); } catch (_eRb) { /* ignore */ } }
    out.locked = false;
    out.inserted = false;
    return fallback(e && e.message);
  } finally {
    if (client && typeof client.release === 'function') { try { client.release(); } catch (_eRel) { /* ignore */ } }
  }
}

// ------------------------------------------------------------------------------------------------ collision guard
const NAME_STOP_V12175 = new Set(['mr', 'ms', 'mrs', 'miss', 'kumar', 'kumari', 'devi', 'singh', 'bhai', 'ben', 'md', 'mohd', 'mohammad', 'mohammed', 'sri', 'shri', 'smt']);
function nameTokensV12175(raw) {
  return cleanStr(raw).toLowerCase().split('\u00b7')[0].split('(')[0]
    .replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((t) => t.length >= 2 && !NAME_STOP_V12175.has(t));
}
function tokSame(x, y) { return x === y || (x.length >= 4 && y.length >= 4 && (x.startsWith(y.slice(0, 4)) || y.startsWith(x.slice(0, 4)))); }

/** true = same person's name, false = clearly a different name, null = cannot judge. Stricter than "shares a surname". */
function namesSameV12175(a, b) {
  const ta = nameTokensV12175(a);
  const tb = nameTokensV12175(b);
  if (!ta.length || !tb.length) return null;
  const sa = ta.join('');
  const sb = tb.join('');
  if (sa === sb || sa.includes(sb) || sb.includes(sa)) return true;
  if (tb.some((y) => tokSame(ta[0], y)) || ta.some((x) => tokSame(x, tb[0]))) return true;
  return false;
}

function coursesSameV12175(a, b) {
  if (!cleanStr(a) || !cleanStr(b)) return null;
  try { return Boolean(require('./samyak_v12174g_sheet_alias_guard').coursesMatchV12174g(a, b)); } catch (_e) { /* fall through */ }
  return cleanStr(a).toLowerCase().replace(/[^a-z0-9]/g, '') === cleanStr(b).toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Different student? a / b: { n, m, c }. A different student = at least TWO of mobile / name / course clearly differ
 * (a field missing on either side never counts). One field alone is a correction of the same student (new mobile,
 * name spelling, course change) → never a collision, so the v12.1.74g twin / alias behaviour is unchanged.
 * Returns { different, fields } (fields = which of mobile / name / course differ; never the values).
 */
function differentStudentV12175(a, b) {
  const ma = mob10(a && a.m);
  const mb = mob10(b && b.m);
  const fields = [];
  if (ma && mb && ma !== mb) fields.push('mobile');
  if (namesSameV12175(a && a.n, b && b.n) === false) fields.push('name');
  if (coursesSameV12175(a && a.c, b && b.c) === false) fields.push('course');
  return { different: fields.length >= 2, fields };
}

function logCollisionOnceV12175(info) {
  const key = [info.source, info.sheetId, info.portalId || ''].join('|');
  STATE_V12175.collisionsSkipped += 1;
  STATE_V12175.lastCollisionAt = new Date().toISOString();
  if (LOGGED_V12175.has(key)) return false;
  if (LOGGED_V12175.size >= LOG_CAP_V12175) LOGGED_V12175.clear();
  LOGGED_V12175.add(key);
  console.error('[v12.1.75 SHEET_ID_COLLISION]', JSON.stringify(Object.assign({ code: 'SHEET_ID_COLLISION', severity: 'ERROR', action: 'SKIPPED_NOT_MERGED' }, info)));
  return true;
}

async function admissionIdentityV12175(q, eid) {
  const r = await q.query(
    `SELECT enrollment_id, student_name AS n, mobile_raw AS m, course_name AS c FROM admissions WHERE enrollment_id = $1 LIMIT 1`,
    [eid]
  );
  return (r && r.rows && r.rows[0]) || null;
}

/**
 * Inbound Sheet row stu { id, n, m, c } → true when its ID already belongs to a different student (skip the row).
 * memRec: the portal's in-memory record for that ID ({ n, m, c }); when given, no DB read is needed.
 * Fails open (false → old behaviour) on any error.
 */
async function sheetRowCollidesV12175(pool, stu, memRec, opts = {}) {
  try {
    const sid = normEid(stu && stu.id);
    if (!sid) return false;
    let held = memRec || null;
    if (!held && pool && typeof pool.query === 'function') held = await admissionIdentityV12175(pool, sid);
    if (!held) return false;
    const d = differentStudentV12175({ n: held.n, m: held.m, c: held.c }, { n: stu.n, m: stu.m, c: stu.c });
    if (!d.different) return false;
    logCollisionOnceV12175({ source: cleanStr(opts.source) || 'SHEET_INBOUND_ROW', sheetId: sid, portalId: sid, differs: d.fields, heldBy: memRec ? 'memory' : 'admissions' });
    return true;
  } catch (_e) {
    return false;
  }
}

/**
 * GAS answered officialEnrolId sheetId for portal admission portalId → true when sheetId already belongs to a
 * different student (or is the alias of one): nothing may be renamed, merged or aliased. Fails open (false).
 */
async function ackIdCollidesV12175(pool, portalId, sheetId, ctx = {}) {
  const pid = normEid(portalId);
  const sid = normEid(sheetId);
  if (!pool || typeof pool.query !== 'function' || !pid || !sid || pid === sid) return false;
  try {
    let holder = await admissionIdentityV12175(pool, sid);
    if (!holder) {
      const k = await pool.query(
        `SELECT m.keeper_enrollment_id AS keeper FROM samyak_admission_merges_v12173 m WHERE m.ghost_enrollment_id = $1 LIMIT 1`,
        [sid]
      );
      const keeper = normEid(k && k.rows && k.rows[0] && k.rows[0].keeper);
      if (!keeper || keeper === pid) return false;
      holder = await admissionIdentityV12175(pool, keeper);
      if (!holder) return false;
    }
    const mine = (ctx && ctx.portalStudent) || await admissionIdentityV12175(pool, pid);
    if (!mine) return false;
    const d = differentStudentV12175({ n: mine.n, m: mine.m, c: mine.c }, { n: holder.n, m: holder.m, c: holder.c });
    if (!d.different) return false;
    logCollisionOnceV12175({ source: cleanStr(ctx && ctx.source) || 'GAS_OFFICIAL_ID_ACK', sheetId: sid, portalId: pid, heldBy: normEid(holder.enrollment_id) || sid, formId: cleanStr(ctx && ctx.formId).slice(0, 60), differs: d.fields });
    return true;
  } catch (_e) {
    return false;
  }
}

global.__SAMYAK_V12175_ACK_ID_COLLIDES = ackIdCollidesV12175;
global.__SAMYAK_V12175_SHEET_ROW_COLLIDES = sheetRowCollidesV12175;
global.__SAMYAK_V12175_IS_PORTAL_MINTED_EID = isPortalMintedEidV12175;

module.exports = {
  PORTAL_SERIAL_MIN_V12175,
  PORTAL_SERIAL_MAX_V12175,
  PORTAL_EID_RE_V12175,
  MINT_LOCK_KEY_V12175,
  STATE_V12175,
  isPortalMintedEidV12175,
  ymPrefixV12175,
  randomPortalEidV12175,
  mintPortalEnrolIdV12175,
  namesSameV12175,
  differentStudentV12175,
  sheetRowCollidesV12175,
  ackIdCollidesV12175,
  _resetLogForTestV12175: () => LOGGED_V12175.clear()
};
