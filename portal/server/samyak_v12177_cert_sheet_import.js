'use strict';
/**
 * v12.1.77 — Certificate applications: 'Smyk Certificate' Sheet → PostgreSQL direct import
 * (TKT-2026-1182 / TKT-2026-1186, 18-Dec-2026).
 *
 * Why: certificate applications that students file through the Google Form land in the
 * 'Smyk Certificate' tab of the Certificates workbook. Two paths used to copy them into
 * `mumbai_certificates_v34`:
 *   1. the 4-minute worker `runIncrementalCanonicalSheetSyncV1218` → GAS `getLiveCanonicalSyncDeltaV335`.
 *      GAS @352 answers that call with `{ success:false, error:'Unauthorized: Invalid token' }`, which the worker
 *      read as "0 certificates, ok" — it never imported anything;
 *   2. the legacy pull `syncRichCertificatesFromUpstream` (GAS `getCertHubData`), which only runs when an admin
 *      browses through the classic GAS session path. Its last run was 16-Dec-2026 09:58 IST (CERTS_META_V34),
 *      so no Sheet row after row 966 (15-Dec) reached PostgreSQL.
 * GAS @352 is frozen, so this module reads the Sheet directly (Sheets API v4, read-only, token from the existing
 * direct-Google helper) and inserts NEW rows through the existing `upsertCanonicalCertificateV1218` path
 * (`fromSheet: true`, no write-through) — the same natural key the Sheet syncs already use:
 * cert_uid = 'SMYK_' + <sheet row> + '_' + <enrolment ID>.
 *
 * Insert-only. An existing PG row is never touched. Extra duplicate guards (skip, never insert):
 *   - the cert_uid already exists;
 *   - the Sheet row number is already held by another SMYK row (enrolment ID edited in the Sheet after import);
 *   - the same enrolment ID + course + Sheet timestamp is already in PG (rows shifted in the Sheet);
 *   - an open (not ISSUED) application already exists for the same enrolment ID + course (e.g. filed in the portal);
 *   - the row was appended by the portal's own write-through (status 'Submitted (PORTAL_V<n>)', e.g. V855 / V1218 — v12.1.79);
 *   - the same enrolment ID + course (case / spaces / punctuation ignored) is already in PG, any stage, within 7 days (v12.1.79);
 *   - look-alikes (v12.1.79; listed as lookRowNumbers for a person, never inserted): the same student has any PG certificate
 *     within 7 days, or an ISSUED certificate whose course contains / is contained in this course ('Banking' ⊂ 'Banking Diploma');
 *   - the row has no enrolment ID (cannot be validated).
 *
 * Switch: SAMYAK_CERT_SHEET_IMPORT_V12177 = off | dryrun (default) | on
 *   off    — nothing runs.
 *   dryrun — every 5 minutes (active-revision leader only) the tail of the Sheet is read and the number of rows that
 *            WOULD be imported is recorded (counts only, no student data) — zero database writes.
 *   on     — the same pass inserts the new rows (max 100 per pass). SAMYAK_SHEET_TO_PG_NEW_ROWS=0 still blocks inserts.
 * Other env: SAMYAK_CERT_SHEET_ID (workbook id; default = the Certificates workbook already referenced in v10.30),
 *            SAMYAK_CERT_SHEET_IMPORT_WINDOW (rows read from the bottom of the tab; default 300, 20–2000).
 * Routes (CMD only, verified cookie identity):
 *   GET  /api/v12177/cert-sheet-import/status
 *   POST /api/v12177/cert-sheet-import/run   { dryRun: true|false }  — a real run needs the switch at `on`.
 */

const CERT_SHEET_ID_DEFAULT_V12177 = '1Uem3NeLxKbRleq9S1HRoTuZVUPL-i_itpgBm97J58v0';
const CERT_TAB_V12177 = 'Smyk Certificate';
const MAX_INSERTS_PER_PASS_V12177 = 100;
const INTERVAL_MS_V12177 = 5 * 60 * 1000;

const STATE_V12177 = { inFlight: false, lastRun: null, runs: 0 };
let bgTimerV12177 = null;

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
// v12.1.79: course text compared without case, spaces or punctuation ('CAP ( Certified … )' = 'cap (certified …)').
function courseKeyV12179(v) { return cleanLow(v).replace(/[^a-z0-9]+/g, ''); }
const SAME_COURSE_DAYS_V12179 = 7;

function importModeV12177(env = process.env) {
  const m = cleanLow(env.SAMYAK_CERT_SHEET_IMPORT_V12177);
  if (m === 'on' || m === '1' || m === 'true') return 'on';
  if (m === 'off' || m === '0' || m === 'false') return 'off';
  return 'dryrun';
}
function importWindowV12177(env = process.env) {
  const n = parseInt(env.SAMYAK_CERT_SHEET_IMPORT_WINDOW || '300', 10);
  return Math.min(2000, Math.max(20, Number.isFinite(n) ? n : 300));
}
function certSheetIdV12177(env = process.env) {
  const id = cleanStr(env.SAMYAK_CERT_SHEET_ID);
  return /^[A-Za-z0-9_-]{30,}$/.test(id) ? id : CERT_SHEET_ID_DEFAULT_V12177;
}

const MONTHS_V12177 = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
/** Sheet timestamp (display value) → epoch ms (IST wall clock). 0 when it cannot be read. */
function parseSheetTimestampMsV12177(raw) {
  const s = cleanStr(raw);
  if (!s) return 0;
  let m = s.match(/^(\d{1,2})[-\s]([A-Za-z]{3})[A-Za-z]*[-\s,]+(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
  if (m && MONTHS_V12177[m[2].toLowerCase()] != null) {
    return Date.UTC(+m[3], MONTHS_V12177[m[2].toLowerCase()], +m[1], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0)) - 19800000;
  }
  m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
  if (m) {
    // India locale (dd/MM/yyyy); a first part above 12 can only be a day, a second part above 12 only a day.
    let d = +m[1]; let mo = +m[2];
    if (mo > 12 && d <= 12) { const t = d; d = mo; mo = t; }
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return 0;
    return Date.UTC(+m[3], mo - 1, d, +(m[4] || 0), +(m[5] || 0), +(m[6] || 0)) - 19800000;
  }
  m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return Date.UTC(+m[1], +m[2] - 1, +m[3]) - 19800000;
  return 0;
}

/**
 * One 'Smyk Certificate' row (A..AE display values) → certificate payload for upsertCanonicalCertificateV1218.
 * Column map and cert_uid are identical to GAS getLiveCanonicalSyncDeltaV335 / onEditCanonicalWebhookV335.
 */
function mapSheetRowV12177(r, rowNumber) {
  const c = (i) => cleanStr(Array.isArray(r) && r.length > i ? r[i] : '');
  const eid = c(3).toUpperCase();
  const fullName = c(5);
  if (!eid && !fullName) return { skip: 'BLANK' };
  if (!eid) return { skip: 'NO_ENROLMENT_ID' };
  // v12.1.79: every portal write-through row is marked 'Submitted (PORTAL_V<n>)' (V855 staff form, V1218 sync) — all are already in PG.
  if (/PORTAL_V\d+/i.test(c(30))) return { skip: 'PORTAL_WRITE_THROUGH_ROW' };
  const ts = c(1);
  const submitMs = parseSheetTimestampMsV12177(ts);
  return {
    cert: {
      certUid: 'SMYK_' + rowNumber + '_' + eid,
      sheetKey: 'SMYK',
      sheetName: CERT_TAB_V12177,
      rowNumber,
      timestamp: ts,
      fileName: c(2),
      enrollmentId: eid,
      certCourse: c(4) || c(9),
      fullName,
      startDate: c(6),
      endDate: c(7),
      rawCourse: c(9),
      email: c(10),
      mobile: c(11).replace(/\D/g, '').slice(-10),
      faculty: c(14),
      branch: c(17),
      verifiedBy: c(24),
      whatToDo: c(25),
      checkVal: c(27),
      discrepancy: c(28),
      status: c(30),
      ...(submitMs > 0 ? { submitMs } : {}),
      importedBy: 'SHEET_DIRECT_V12177'
    }
  };
}

/** Reads the bottom `window` rows of 'Smyk Certificate' (A:AE, display values). Read-only. */
async function readCertSheetTailV12177(opts = {}) {
  const env = opts.env || process.env;
  const fetchImpl = opts.fetchImpl || fetch;
  const helper = opts.googleHelper || require('./samyak_v12138_direct_google_mail_helper');
  const t = await helper.getGoogleSaTokenDirectV12138();
  if (!t || !t.ok || !t.token) return { ok: false, error: (t && t.error) || 'NO_GOOGLE_TOKEN' };
  const sheetId = certSheetIdV12177(env);
  const win = importWindowV12177(env);
  const get = async (range) => {
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(sheetId)}/values/${encodeURIComponent(range)}?majorDimension=ROWS&valueRenderOption=FORMATTED_VALUE`;
    const r = await fetchImpl(url, { headers: { Authorization: `Bearer ${t.token}` }, signal: AbortSignal.timeout(20000) }).catch(() => null);
    if (!r || !r.ok) return { ok: false, status: (r && r.status) || 0 };
    const body = await r.json().catch(() => ({}));
    return { ok: true, values: (body && body.values) || [] };
  };
  // Column D (enrolment) through F (name) tells us the last used row; the values API trims trailing blank rows.
  const ids = await get(`'${CERT_TAB_V12177}'!D1:F`);
  if (!ids.ok) return { ok: false, error: `SHEET_HTTP_${ids.status}`, needsShare: ids.status === 403 || ids.status === 404 };
  const lastRow = ids.values.length;
  if (lastRow < 2) return { ok: true, lastRow, rows: [] };
  const startRow = Math.max(2, lastRow - win + 1);
  const tail = await get(`'${CERT_TAB_V12177}'!A${startRow}:AE${lastRow}`);
  if (!tail.ok) return { ok: false, error: `SHEET_HTTP_${tail.status}`, needsShare: tail.status === 403 };
  const rows = tail.values.map((cells, i) => ({ rowNumber: startRow + i, cells }));
  return { ok: true, lastRow, startRow, rows };
}

/**
 * Decides which Sheet rows are new. One light SELECT against mumbai_certificates_v34; never writes.
 * Returns { toInsert: [cert], skipped: { reason: n }, scanned }.
 */
async function planCertSheetImportV12177(pool, sheetRows) {
  const skipped = {};
  const bump = (k) => { skipped[k] = (skipped[k] || 0) + 1; };
  const mapped = [];
  for (const row of sheetRows || []) {
    const m = mapSheetRowV12177(row.cells, row.rowNumber);
    if (m.skip) { if (m.skip !== 'BLANK') bump(m.skip); continue; }
    mapped.push(m.cert);
  }
  if (!mapped.length) return { toInsert: [], skipped, scanned: (sheetRows || []).length };
  const uids = mapped.map((c) => c.certUid);
  const rowNums = mapped.map((c) => c.rowNumber);
  const eids = Array.from(new Set(mapped.map((c) => c.enrollmentId)));
  const ex = await pool.query(
    `/*q:v12177-cert-sheet-import-plan*/ SELECT cert_uid, sheet_key, row_number, UPPER(TRIM(enrollment_id)) AS eid,
            LOWER(TRIM(cert_course)) AS course, queue_stage, COALESCE(row_json->>'timestamp', '') AS ts, submit_ms
       FROM mumbai_certificates_v34
      WHERE cert_uid = ANY($1::text[])
         OR (sheet_key = 'SMYK' AND row_number = ANY($2::int[]))
         OR UPPER(TRIM(enrollment_id)) = ANY($3::text[])`,
    [uids, rowNums, eids]
  );
  const byUid = new Set();
  const smykRowTaken = new Set();
  const sameStamp = new Set();
  const openApp = new Set();
  const recentSameCourse = new Map(); // v12.1.79: eid|course-key → [submit ms] of every PG row, any stage (an ISSUED portal certificate too)
  const byStudent = new Map(); // v12.1.79: eid → [{ ms, courseKey, issued }] for the look-alike guards
  for (const e of (ex && ex.rows) || []) {
    byUid.add(cleanStr(e.cert_uid));
    if (cleanStr(e.sheet_key).toUpperCase() === 'SMYK' && Number(e.row_number) > 0) smykRowTaken.add(Number(e.row_number));
    const k = cleanStr(e.eid) + '|' + cleanLow(e.course);
    if (cleanStr(e.ts)) sameStamp.add(k + '|' + cleanLow(e.ts));
    if (cleanStr(e.queue_stage).toUpperCase() !== 'ISSUED') openApp.add(k);
    const ms = Number(e.submit_ms) || 0;
    if (ms > 0) { const rk = cleanStr(e.eid) + '|' + courseKeyV12179(e.course); if (!recentSameCourse.has(rk)) recentSameCourse.set(rk, []); recentSameCourse.get(rk).push(ms); }
    if (!byStudent.has(cleanStr(e.eid))) byStudent.set(cleanStr(e.eid), []);
    byStudent.get(cleanStr(e.eid)).push({ ms, courseKey: courseKeyV12179(e.course), issued: cleanStr(e.queue_stage).toUpperCase() === 'ISSUED' });
  }
  const toInsert = [];
  const lookRows = [];
  const seenInPass = new Set();
  for (const c of mapped) {
    const k = c.enrollmentId + '|' + cleanLow(c.certCourse);
    if (byUid.has(c.certUid)) { bump('ALREADY_IN_PG'); continue; }
    if (smykRowTaken.has(c.rowNumber)) { bump('ROW_NUMBER_ALREADY_IN_PG'); continue; }
    if (c.timestamp && sameStamp.has(k + '|' + cleanLow(c.timestamp))) { bump('SAME_APPLICATION_IN_PG'); continue; }
    if (openApp.has(k)) { bump('OPEN_APPLICATION_IN_PG'); continue; }
    const cMs = Number(c.submitMs) || 0;
    const near = recentSameCourse.get(c.enrollmentId + '|' + courseKeyV12179(c.certCourse)) || [];
    if (cMs > 0 && near.some((ms) => Math.abs(ms - cMs) <= SAME_COURSE_DAYS_V12179 * 86400000)) { bump('SAME_COURSE_RECENT_IN_PG'); continue; }
    // v12.1.79 look-alikes: not imported, listed by Sheet row number for a person to check (no duplicate is ever created).
    const mine = byStudent.get(c.enrollmentId) || []; const ck = courseKeyV12179(c.certCourse);
    if (cMs > 0 && mine.some((x) => x.ms > 0 && Math.abs(x.ms - cMs) <= SAME_COURSE_DAYS_V12179 * 86400000)) { bump('SAME_STUDENT_RECENT_IN_PG'); lookRows.push(c.rowNumber); continue; }
    if (ck && mine.some((x) => x.issued && x.courseKey && (x.courseKey.includes(ck) || ck.includes(x.courseKey)))) { bump('SIMILAR_COURSE_ISSUED_IN_PG'); lookRows.push(c.rowNumber); continue; }
    if (seenInPass.has(k + '|' + cleanLow(c.timestamp))) { bump('DUPLICATE_IN_SHEET'); continue; }
    seenInPass.add(k + '|' + cleanLow(c.timestamp));
    toInsert.push(c);
  }
  return { toInsert, skipped, lookRows, scanned: (sheetRows || []).length };
}

/**
 * One pass. dryRun (or mode 'dryrun') → counts only, zero writes. Mode 'on' + dryRun false → inserts via upsertCert.
 * The summary never carries student names, phones or e-mails.
 */
async function runCertSheetImportV12177(pool, opts = {}) {
  const env = opts.env || process.env;
  const mode = importModeV12177(env);
  if (mode === 'off') return { ok: true, skipped: true, reason: 'SWITCH_OFF', mode };
  if (!pool || typeof pool.query !== 'function') return { ok: false, error: 'DB_UNAVAILABLE', mode };
  if (STATE_V12177.inFlight) return { ok: true, skipped: true, reason: 'IN_FLIGHT', mode };
  const dryRun = mode !== 'on' || opts.dryRun !== false;
  STATE_V12177.inFlight = true;
  const startedAt = new Date().toISOString();
  let summary;
  try {
    const sheet = opts.sheetRows
      ? { ok: true, rows: opts.sheetRows, lastRow: opts.sheetRows.length ? opts.sheetRows[opts.sheetRows.length - 1].rowNumber : 0 }
      : await readCertSheetTailV12177({ env, fetchImpl: opts.fetchImpl, googleHelper: opts.googleHelper });
    if (!sheet.ok) {
      summary = { ok: false, mode, dryRun, error: sheet.error, needsShare: Boolean(sheet.needsShare) };
    } else {
      const plan = await planCertSheetImportV12177(pool, sheet.rows);
      const out = { ok: true, mode, dryRun, reason: opts.reason || 'MANUAL', sheetLastRow: sheet.lastRow, scanned: plan.scanned, skipped: plan.skipped,
        wouldImport: plan.toInsert.length, imported: 0, blockedBySwitch: 0, failed: 0,
        newRowNumbers: plan.toInsert.map((c) => c.rowNumber).slice(0, 200), lookRowNumbers: (plan.lookRows || []).slice(0, 200) };
      if (!dryRun) {
        if (typeof opts.upsertCert !== 'function') throw new Error('upsertCert missing');
        for (const c of plan.toInsert.slice(0, MAX_INSERTS_PER_PASS_V12177)) {
          try {
            const r = await opts.upsertCert(pool, c, { skipWriteThrough: true, fromSheet: true });
            if (r && r.ok && !r.skipped) out.imported++;
            else if (r && r.skipped === 'SHEET_NEW_ROWS_DISABLED_V12143B') out.blockedBySwitch++;
            else out.failed++;
          } catch (_eIns) { out.failed++; }
        }
      }
      summary = out;
    }
  } catch (err) {
    summary = { ok: false, mode, dryRun, error: String((err && err.message) || err).slice(0, 160) };
  } finally {
    STATE_V12177.inFlight = false;
  }
  summary.startedAt = startedAt;
  summary.finishedAt = new Date().toISOString();
  STATE_V12177.lastRun = summary;
  STATE_V12177.runs++;
  return summary;
}

function publicStatusV12177(env = process.env) {
  const last = STATE_V12177.lastRun;
  return {
    mode: importModeV12177(env),
    window: importWindowV12177(env),
    runs: STATE_V12177.runs,
    lastRun: last ? Object.assign({}, last, { newRowNumbers: undefined }) : null
  };
}

function isCmdRequestV12177(req) {
  const email = cleanLow(req && req.samyakVerifiedEmail);
  if (!email) return false;
  let cmd = cleanLow(process.env.CMD_EMAIL);
  // v12.1.83: cmdEmailV12162 is not exported by the v12162 engine, so this fallback always threw and every
  // CMD-only v12.1.77 / v12.1.79 route answered 403 to CMD on live (no CMD_EMAIL there). Use the exported v12163 helper.
  if (!cmd.includes('@')) { try { cmd = cleanLow(require('./samyak_v12163_branch_master').cmdEmailV12163()); } catch (_e) { cmd = ''; } }
  return Boolean(cmd) && email === cmd;
}

function mountCertSheetImportRoutesV12177(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const upsertCert = deps.upsertCert;

  app.get('/api/v12177/cert-sheet-import/status', (req, res) => {
    res.set('Cache-Control', 'no-store');
    if (!isCmdRequestV12177(req)) return res.status(403).json({ ok: false, error: 'CMD only.' });
    return res.json({ ok: true, ...publicStatusV12177(), lastRun: STATE_V12177.lastRun });
  });

  app.post('/api/v12177/cert-sheet-import/run', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    if (!isCmdRequestV12177(req)) return res.status(403).json({ ok: false, error: 'CMD only.' });
    const wantReal = Boolean(req.body && req.body.dryRun === false);
    if (wantReal && importModeV12177() !== 'on') {
      return res.status(409).json({ ok: false, code: 'CERT_SHEET_IMPORT_NOT_ON', error: 'Set SAMYAK_CERT_SHEET_IMPORT_V12177=on before a real import. A dry run is always allowed.' });
    }
    const out = await runCertSheetImportV12177(getPool(), { dryRun: !wantReal, upsertCert, reason: 'CMD_MANUAL' });
    return res.json(out);
  });

  if (!bgTimerV12177 && importModeV12177() !== 'off' && process.env.DISABLE_BG_WORKERS !== '1' && process.env.NODE_ENV !== 'test') {
    bgTimerV12177 = setInterval(async () => {
      const pool = getPool();
      if (!pool) return;
      try {
        const lock = require('./samyak_v12136_global_truth_lock_engine');
        if (typeof lock.isActiveRevisionWorkerLeaderV12136 === 'function' && !(await lock.isActiveRevisionWorkerLeaderV12136(pool))) return;
      } catch (_eLock) { return; }
      const out = await runCertSheetImportV12177(pool, { upsertCert, reason: 'INTERVAL_5M' }).catch(() => null);
      if (out && !out.skipped) {
        console.log('[v12.1.77 CERT_SHEET_IMPORT]', JSON.stringify({ mode: out.mode, dryRun: out.dryRun, ok: out.ok, error: out.error, sheetLastRow: out.sheetLastRow,
          scanned: out.scanned, wouldImport: out.wouldImport, imported: out.imported, blockedBySwitch: out.blockedBySwitch, failed: out.failed, skipped: out.skipped }));
      }
    }, INTERVAL_MS_V12177);
    if (typeof bgTimerV12177.unref === 'function') bgTimerV12177.unref();
  }
}

module.exports = {
  CERT_SHEET_ID_DEFAULT_V12177,
  CERT_TAB_V12177,
  MAX_INSERTS_PER_PASS_V12177,
  STATE_V12177,
  importModeV12177,
  importWindowV12177,
  certSheetIdV12177,
  parseSheetTimestampMsV12177,
  courseKeyV12179,
  SAME_COURSE_DAYS_V12179,
  mapSheetRowV12177,
  readCertSheetTailV12177,
  planCertSheetImportV12177,
  runCertSheetImportV12177,
  publicStatusV12177,
  isCmdRequestV12177,
  mountCertSheetImportRoutesV12177
};
