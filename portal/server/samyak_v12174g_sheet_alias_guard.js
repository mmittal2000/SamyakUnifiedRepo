'use strict';
/**
 * v12.1.74g P0 (18-Dec-2026) — one student, one Student ID.
 *
 * Root cause (proven on the live DB, read-only): a portal admission is saved under the portal ID (admissions +
 * fee_receipts, e.g. 2612-27770 + receipt NEW_-847886-5294). The outbox then writes the row to the Admissions-2026
 * Sheet; the frozen Apps Script gives the row its own sequential ID (2612-25006) and returns it as officialEnrolId.
 * The portal then tried to rename the admission to that ID (v8.6.0 atomic remap / v10.4.4 ACK) — but
 * fee_receipts.enrollment_id has a foreign key to admissions with no ON UPDATE CASCADE, so the rename failed
 * silently while the forms / outbox / memory copies moved to the Sheet ID. Minutes later the Sheet → PG inbound
 * pull (v8.3.0 ADMISSIONS_2026_INBOUND_DELTA_V855 → v9.1.3 safe upsert) found no admission for the Sheet ID and
 * inserted a second one. 56 of 58 portal admissions in the 48 h to 18-Dec 20:30 IST split this way.
 *
 * Fix (no GAS change — GAS @352 stays frozen):
 *  1. pinPortalIdOnOfficialAckV12174g (asked by the v10.4.4 ACK hook and the v8.6.0 atomic remap) — when the portal admission already has receipts / certificates / files
 *     (the rows that block a rename), the portal ID stays the student's ID everywhere. The Sheet ID is recorded
 *     as an alias in samyak_admission_merges_v12173 (ghost = Sheet ID → keeper = portal ID) and nothing moves.
 *  2. resolveSheetAliasV12174g — an inbound Sheet row with no admission under its own ID never becomes a new
 *     admission when (a) it is already an alias, or (b) a portal admission of the same student exists: same
 *     branch + same 10-digit mobile + same course + compatible name, created in the last 48 h, not cancelled,
 *     and of portal origin (a NEW_- portal receipt or a submitSmartAdmissionEntry outbox row). The Sheet ID is
 *     linked as an alias and logged. A different name or course is a different student and is inserted as before.
 *     48 h: the Sheet copy arrives 3–67 min after the portal form (outbox retry backoff can stretch it to hours),
 *     while a genuine second admission of the same person in the same course and branch within 2 days does not
 *     happen — the window is wide enough for any GAS delay and narrow enough never to swallow a real re-admission.
 *  3. resolveAliasKeeperV12174g — lookup used by the Student ID gate so a Sheet ID typed on a form reaches the
 *     portal admission.
 * Every function fails open to the old behaviour on a DB error (no new crash path); writes are additive only.
 */

const ALIAS_BATCH_V12174G = 'v12174g-sheet-alias';
const TWIN_WINDOW_HOURS_V12174G = 48;
const EID_RE_V12174G = /^\d{4}-\d{4,6}[A-Z]?$/;

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function normEid(v) { return cleanStr(v).replace(/^ID\s*[:\-]?\s*/i, '').replace(/\s+/g, '').toUpperCase(); }
function mob10(v) { const d = String(v == null ? '' : v).replace(/\D/g, ''); return d.length >= 10 ? d.slice(-10) : ''; }
function normCourseKey(v) { return cleanStr(v).toLowerCase().replace(/[^a-z0-9]/g, ''); }

function zeroHold() {
  try { return require('./samyak_v12137_zero_hold_form_lock_engine'); } catch (_e) { return null; }
}

function namesMatchV12174g(a, b) {
  if (!cleanStr(a) || !cleanStr(b)) return false; // cannot prove it is the same student → never link
  const zh = zeroHold();
  if (zh && typeof zh.namesCompatibleV12137 === 'function') return zh.namesCompatibleV12137(a, b);
  return cleanStr(a).toLowerCase().replace(/[^a-z]/g, '') === cleanStr(b).toLowerCase().replace(/[^a-z]/g, '');
}

function coursesMatchV12174g(a, b) {
  const ka = normCourseKey(a);
  const kb = normCourseKey(b);
  if (!ka || !kb) return false;
  if (ka === kb) return true;
  const zh = zeroHold();
  if (zh && typeof zh.resolveOfficialCourseV12137 === 'function') {
    const ra = zh.resolveOfficialCourseV12137(a);
    const rb = zh.resolveOfficialCourseV12137(b);
    return Boolean(ra && rb && ra === rb);
  }
  return false;
}

function branchCodeFor(stu, v700Ref) {
  if (cleanStr(stu.branchCode)) return cleanStr(stu.branchCode).toUpperCase();
  const human = (v700Ref && typeof v700Ref.humanizeBranchV734 === 'function') ? v700Ref.humanizeBranchV734(stu.b || '') : cleanStr(stu.b);
  if (!human) return '';
  const code = (v700Ref && typeof v700Ref.normBranchCode48V734 === 'function')
    ? v700Ref.normBranchCode48V734(human)
    : human.toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 48);
  return cleanStr(code).toUpperCase();
}

/**
 * v12.1.74i — only the live (traffic-serving) revision writes alias rows. A --no-traffic preview revision runs the
 * same boot healers (v8.6.0 forensic 72 h heal at +350 ms / +4.5 s) against the live DB; on 18-Dec 20:54 IST the
 * quiet v12174 preview (00869-fug) wrote 5 alias rows that way. A follower still keeps the portal ID (no rename),
 * it just leaves the alias row to the live revision. Local / non-Cloud-Run runs are the leader (helper returns true).
 */
async function aliasWriterIsLiveV12174i(pool) {
  try {
    const lock = require('./samyak_v12136_global_truth_lock_engine');
    if (!lock || typeof lock.isActiveRevisionWorkerLeaderV12136 !== 'function') return false;
    return Boolean(await lock.isActiveRevisionWorkerLeaderV12136(pool));
  } catch (_e) {
    return false;
  }
}

async function recordAliasV12174g(pool, ghostId, keeperId, reason) {
  const ghost = normEid(ghostId);
  const keeper = normEid(keeperId);
  if (!pool || !ghost || !keeper || ghost === keeper) return false;
  if (!(await aliasWriterIsLiveV12174i(pool))) return false;
  try {
    const r = await pool.query(
      `INSERT INTO samyak_admission_merges_v12173 (ghost_enrollment_id, keeper_enrollment_id, reason, fix_batch)
       VALUES ($1, $2, $3, $4) ON CONFLICT (ghost_enrollment_id) DO NOTHING`,
      [ghost, keeper, cleanStr(reason).slice(0, 400), ALIAS_BATCH_V12174G]
    );
    return Boolean(r && r.rowCount > 0);
  } catch (_e) {
    return false;
  }
}

/** Keeper ID for an alias / merged ghost ID, or ''. Throws only when the caller asks (strict). */
async function resolveAliasKeeperV12174g(pool, eid, opts = {}) {
  const id = normEid(eid);
  if (!pool || !EID_RE_V12174G.test(id)) return '';
  try {
    const r = await pool.query(
      `SELECT m.keeper_enrollment_id AS keeper FROM samyak_admission_merges_v12173 m
        WHERE m.ghost_enrollment_id = $1
          AND EXISTS (SELECT 1 FROM admissions a WHERE a.enrollment_id = m.keeper_enrollment_id) LIMIT 1`,
      [id]
    );
    return normEid(r && r.rows && r.rows[0] && r.rows[0].keeper);
  } catch (e) {
    if (opts.strict) throw e;
    return '';
  }
}

/** True when the portal admission carries rows that a rename cannot move (receipts, certificates, files). */
async function portalIdIsPinnedV12174g(pool, eid) {
  const id = normEid(eid);
  if (!pool || !id) return false;
  const r = await pool.query(
    `SELECT EXISTS (SELECT 1 FROM admissions WHERE enrollment_id = $1)
        AND (EXISTS (SELECT 1 FROM fee_receipts WHERE enrollment_id = $1)
          OR EXISTS (SELECT 1 FROM certificates WHERE enrollment_id = $1)
          OR EXISTS (SELECT 1 FROM attachment_vault WHERE enrollment_id = $1)) AS pinned`,
    [id]
  );
  return Boolean(r && r.rows && r.rows[0] && r.rows[0].pinned);
}

/**
 * Called when the Sheet answers with its own ID for a portal admission. Returns true when the portal ID must
 * stay (caller then skips the rename / ACK); the Sheet ID is linked as an alias. Fails open (false) on error.
 */
async function pinPortalIdOnOfficialAckV12174g(pool, portalId, sheetId, formId) {
  const pid = normEid(portalId);
  const sid = normEid(sheetId);
  if (!pool || !pid || !sid || pid === sid) return false;
  // v12.1.75: the Sheet's ID already belongs to a DIFFERENT student → never alias / rename / merge (logged once).
  try {
    if (await require('./samyak_v12175_student_id_range_guard').ackIdCollidesV12175(pool, pid, sid, { source: 'GAS_OFFICIAL_ID_ACK', formId })) return true;
  } catch (_eV12175) { /* fail open to the v12.1.74g behaviour */ }
  let pinned = false;
  try { pinned = await portalIdIsPinnedV12174g(pool, pid); } catch (_e) { return false; }
  if (!pinned) return false;
  const added = await recordAliasV12174g(pool, sid, pid, `Sheet ID ${sid} returned for portal admission ${pid}${formId ? ' (form ' + cleanStr(formId) + ')' : ''}; receipts stay on the portal ID`);
  if (added) console.warn('[v12.1.74g PORTAL_ID_KEPT]', JSON.stringify({ portalId: pid, sheetId: sid, formId: cleanStr(formId) }));
  return true; // the ACK hook and the remap both ask; the alias row + log are written once
}

/**
 * Inbound Sheet row → portal admission it is a copy of. stu: { id, n (name), b (branch), c (course), m (mobile) }.
 * Returns the keeper (portal) ID when the row must NOT become a new admission, else ''. Never links a different
 * name / course; fails open ('' → old insert behaviour) on any DB error.
 */
async function resolveSheetAliasV12174g(pool, stu, v700Ref, opts = {}) {
  if (!pool || !stu) return '';
  const eid = normEid(stu.id);
  if (!EID_RE_V12174G.test(eid)) return '';
  try {
    const own = await pool.query(`SELECT 1 FROM admissions WHERE enrollment_id = $1 LIMIT 1`, [eid]);
    if (own && own.rows && own.rows.length) return ''; // its own admission exists → nothing new is created anyway
    const keeper = await resolveAliasKeeperV12174g(pool, eid, { strict: true });
    if (keeper) return keeper;
    const m = mob10(stu.m);
    const bCode = branchCodeFor(stu, v700Ref);
    if (m.length !== 10 || !bCode || !cleanStr(stu.c) || !cleanStr(stu.n)) return '';
    const hours = Number(opts.windowHours) > 0 ? Number(opts.windowHours) : TWIN_WINDOW_HOURS_V12174G;
    const r = await pool.query(
      `SELECT a.enrollment_id, a.student_name, a.course_name, a.created_at,
              EXISTS (SELECT 1 FROM fee_receipts fr WHERE fr.enrollment_id = a.enrollment_id) AS has_receipts
         FROM admissions a
        WHERE UPPER(a.branch_code) = $1
          AND RIGHT(REGEXP_REPLACE(COALESCE(a.mobile_raw, ''), '\\D', '', 'g'), 10) = $2
          AND a.enrollment_id <> $3
          AND a.created_at >= NOW() - ($4::int * INTERVAL '1 hour')
          AND UPPER(COALESCE(a.status, '')) NOT LIKE 'CANCEL%'
          AND (EXISTS (SELECT 1 FROM fee_receipts fr WHERE fr.enrollment_id = a.enrollment_id AND fr.receipt_no ~* '^NEW_-')
            OR EXISTS (SELECT 1 FROM samyak_sheets_sync_outbox_v800 o
                        WHERE o.gas_fn_name = 'submitSmartAdmissionEntry'
                          AND UPPER(COALESCE(o.normalized_payload_json->>'enrolId', '')) = a.enrollment_id))
        ORDER BY a.created_at ASC
        LIMIT 20`,
      [bCode, m, eid, hours]
    );
    const cands = ((r && r.rows) || []).filter((x) => namesMatchV12174g(x.student_name, stu.n) && coursesMatchV12174g(x.course_name, stu.c));
    if (!cands.length) return '';
    const pick = cands.find((x) => x.has_receipts) || cands[0];
    const keeperId = normEid(pick.enrollment_id);
    await recordAliasV12174g(pool, eid, keeperId, `Admissions-2026 Sheet row ${eid} is portal admission ${keeperId} (same branch, mobile, course and name within ${hours} h)`);
    console.warn('[v12.1.74g SHEET_ROW_LINKED_NOT_INSERTED]', JSON.stringify({ sheetId: eid, portalId: keeperId, branchCode: bCode, candidates: cands.length }));
    return keeperId;
  } catch (_e) {
    return '';
  }
}

global.__SAMYAK_V12174G_RESOLVE_SHEET_ALIAS = resolveSheetAliasV12174g;
global.__SAMYAK_V12174G_PIN_PORTAL_ID_ON_ACK = pinPortalIdOnOfficialAckV12174g;
global.__SAMYAK_V12174G_ALIAS_KEEPER = resolveAliasKeeperV12174g;

module.exports = {
  ALIAS_BATCH_V12174G,
  TWIN_WINDOW_HOURS_V12174G,
  namesMatchV12174g,
  coursesMatchV12174g,
  recordAliasV12174g,
  resolveAliasKeeperV12174g,
  portalIdIsPinnedV12174g,
  pinPortalIdOnOfficialAckV12174g,
  resolveSheetAliasV12174g
};
